import { useEffect, useRef } from 'react';
import { useInk } from '../context/InkContext';
import { playNibScratch, playWaxStamp } from '../lib/inkAudio';
import { arcLiftPoint, cursivePenOnLine, measureTextLines, type TextLineInfo, type Vec2 } from '../lib/inkMath';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface InkPieceHooks {
  group?: string;
  revealId?: string;
  cardIdx?: number;
  isHeart?: boolean;
  sealId?: string;
}

interface InkPathPiece extends InkPieceHooks {
  kind: 'ink' | 'thread';
  el: SVGPathElement;
  len: number;
  startY: number;
  budget: number;
  vStart: number;
  vEnd: number;
  color: string | null;
  lastProg: number;
  revealEl: HTMLElement | null;
  cardEl: HTMLElement | null;
  sealEl: HTMLElement | null;
}

interface MovePiece extends InkPieceHooks {
  kind: 'move';
  from: Vec2;
  to: Vec2;
  len: number;
  startY: number;
  budget: number;
  vStart: number;
  vEnd: number;
  lastProg: number;
  revealEl: HTMLElement | null;
  cardEl: HTMLElement | null;
}

interface WritePiece extends InkPieceHooks {
  kind: 'write';
  el: HTMLElement;
  lines: TextLineInfo[];
  len: number;
  startY: number;
  budget: number;
  vStart: number;
  vEnd: number;
  color: string | null;
  lastProg: number;
  groupEls: HTMLElement[];
  revealEl: HTMLElement | null;
}

export type InkPiece = InkPathPiece | MovePiece | WritePiece;

export interface TimelineBuilder {
  docW: number;
  docH: number;
  svg: SVGSVGElement;
  cursor: Vec2;
  setCursor: (pt: Vec2) => void;
  pushInk: (kind: 'ink' | 'thread', d: string, width?: number, hooks?: InkPieceHooks) => void;
  pushMove: (to: Vec2, hooks?: InkPieceHooks) => void;
  pushWrite: (el: HTMLElement | null, hooks?: InkPieceHooks) => { end: Vec2; lines: TextLineInfo[] };
}

interface ScrollInkCanvasProps {
  build: (b: TimelineBuilder) => void;
  rebuildKey?: string | number;
  penActive?: boolean;
  shouldYieldPen?: () => boolean;
  restPoint?: () => Vec2 | null;
  autoDrawAtTop?: boolean;
}

export function ScrollInkCanvas({
  build,
  rebuildKey,
  penActive = true,
  shouldYieldPen,
  restPoint,
  autoDrawAtTop = false,
}: ScrollInkCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { theme, themeRef, inkRef, soundRef, penStateRef, dipActiveRef, reducedMotion } = useInk();
  const buildRef = useRef(build);
  buildRef.current = build;
  const penActiveRef = useRef(penActive);
  penActiveRef.current = penActive;
  const yieldRef = useRef(shouldYieldPen);
  yieldRef.current = shouldYieldPen;
  const restRef = useRef(restPoint);
  restRef.current = restPoint;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    let pieces: InkPiece[] = [];
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let virtualEnd = 1000;
    let sealedMap = new Map<string, boolean>();
    let raf = 0;
    let destroyed = false;

    const applyPiece = (p: InkPiece, prog: number, colorNow: string) => {
      const clamped = Math.max(0, Math.min(1, prog));
      // Dirty check: skip untouched pieces (huge speedup on scroll & page switch!)
      if (Math.abs(clamped - p.lastProg) < 0.0008) return;
      p.lastProg = clamped;
      if (p.kind === 'move') {
        if (p.cardEl) p.cardEl.classList.toggle('is-in', clamped > 0.12);
        if (p.revealEl) p.revealEl.classList.toggle('is-in', clamped > 0.12);
        return;
      }

      if (p.kind === 'ink' || p.kind === 'thread') {
        if (clamped > 0 && !p.color) {
          p.color = colorNow;
          p.el.setAttribute('stroke', p.color);
        } else if (clamped === 0) {
          p.color = null;
        }
        p.el.style.opacity = clamped > 0.002 ? '1' : '0';
        p.el.style.strokeDashoffset = String(p.len * (1 - clamped));
        p.el.classList.toggle('is-wet', clamped > 0 && clamped < 1);

        if (p.revealEl) p.revealEl.classList.toggle('is-in', clamped > 0.15);
        if (p.cardEl) p.cardEl.classList.toggle('is-in', clamped > 0.15);
        if (p.isHeart && p.sealEl) {
          const sid = p.sealId ?? 'wax-seal';
          const shouldStamp = clamped >= 0.92;
          if (shouldStamp !== Boolean(sealedMap.get(sid))) {
            sealedMap.set(sid, shouldStamp);
            p.sealEl.classList.toggle('is-stamped', shouldStamp);
            if (shouldStamp) playWaxStamp(soundRef.current, themeRef.current);
          }
        }
      } else if (p.kind === 'write') {
        if (clamped > 0 && !p.color) {
          p.color = colorNow;
          p.el.style.color = p.color;
        } else if (clamped === 0) {
          p.color = null;
        }
        let walked = 0;
        const targetDist = clamped * p.len;
        p.lines.forEach((line) => {
          const localDist = Math.max(0, Math.min(line.len, targetDist - walked));
          const xLimit = line.left + localDist;
          line.chars.forEach((ch) => {
            const on = localDist > 0 && (clamped >= 0.999 || xLimit >= ch.cx - 2);
            if (on !== ch.el.classList.contains('is-written')) {
              ch.el.classList.toggle('is-written', on);
            }
          });
          walked += line.len;
        });
        if (p.groupEls.length) {
          const show = clamped >= 0.35;
          p.groupEls.forEach((el) => el.classList.toggle('is-in', show));
        }
        if (p.revealEl) p.revealEl.classList.toggle('is-in', clamped >= 0.25);
      }
    };

    const getPenPos = (p: InkPiece, clamped: number) => {
      if (p.kind === 'move') {
        const pt = arcLiftPoint(p.from, p.to, clamped, 14);
        return { x: pt.x - window.scrollX, y: pt.y - window.scrollY, lift: 1 };
      }
      if (p.kind !== 'write') {
        const pt = p.el.getPointAtLength(p.len * Math.max(0, Math.min(1, clamped)));
        return { x: pt.x - window.scrollX, y: pt.y - window.scrollY, lift: 0 };
      }
      const targetDist = clamped * p.len;
      let walked = 0;
      for (const line of p.lines) {
        if (targetDist <= walked + line.len) {
          const docPt = cursivePenOnLine(line, (targetDist - walked) / line.len);
          return { x: docPt.x - window.scrollX, y: docPt.y - window.scrollY, lift: 0 };
        }
        walked += line.len;
      }
      const last = p.lines[p.lines.length - 1];
      return { x: last.right - window.scrollX, y: last.midY - window.scrollY, lift: 0 };
    };

    const rebuild = () => {
      if (destroyed) return;
      const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const docW = document.documentElement.clientWidth;
      svg.setAttribute('viewBox', `0 0 ${docW} ${docH}`);
      svg.setAttribute('width', String(docW));
      svg.setAttribute('height', String(docH));
      svg.style.width = `${docW}px`;
      svg.style.height = `${docH}px`;
      svg.innerHTML = '';

      pieces = [];
      sealedMap = new Map();
      let cursor: Vec2 = { x: docW * 0.25, y: 120 };

      const createPath = (d: string, width: number) => {
        const el = document.createElementNS(SVG_NS, 'path');
        el.setAttribute('d', d);
        el.setAttribute('fill', 'none');
        el.setAttribute('stroke', inkRef.current);
        el.setAttribute('stroke-width', String(width));
        el.setAttribute('stroke-linecap', 'round');
        el.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(el);
        const len = Math.max(1, el.getTotalLength());
        el.style.strokeDasharray = String(len);
        el.style.strokeDashoffset = String(len);
        el.style.opacity = '0';
        return { el, len };
      };

      const builder: TimelineBuilder = {
        docW,
        docH,
        svg,
        get cursor() {
          return cursor;
        },
        setCursor(pt) {
          cursor = { ...pt };
        },
        pushInk(kind, d, width = 2.6, hooks = {}) {
          if (!d) return;
          const obj = createPath(d, width);
          const startPt = obj.el.getPointAtLength(0);
          const endPt = obj.el.getPointAtLength(obj.len);
          const dy = Math.max(0, endPt.y - startPt.y);
          const mostlyDown = dy > Math.abs(endPt.x - startPt.x) * 0.9 && dy > 40;
          const budget = mostlyDown ? dy * 0.72 + 10 : obj.len * 0.08 + dy * 0.6;
          pieces.push({
            kind,
            el: obj.el,
            len: obj.len,
            startY: startPt.y,
            budget: Math.max(12, budget),
            vStart: 0,
            vEnd: 0,
            color: null,
            lastProg: -1,
            revealEl: hooks.revealId ? document.getElementById(hooks.revealId) : null,
            cardEl: typeof hooks.cardIdx === 'number' ? document.getElementById(`work-card-${hooks.cardIdx}`) : null,
            sealEl: hooks.isHeart ? document.getElementById(hooks.sealId ?? 'wax-seal') : null,
            ...hooks,
          });
          cursor = { x: endPt.x, y: endPt.y };
        },
        pushMove(to, hooks = {}) {
          const len = Math.hypot(to.x - cursor.x, to.y - cursor.y);
          pieces.push({
            kind: 'move',
            from: { ...cursor },
            to: { ...to },
            len,
            startY: Math.min(cursor.y, to.y),
            budget: Math.min(12, len * 0.06),
            vStart: 0,
            vEnd: 0,
            lastProg: -1,
            revealEl: hooks.revealId ? document.getElementById(hooks.revealId) : null,
            cardEl: typeof hooks.cardIdx === 'number' ? document.getElementById(`work-card-${hooks.cardIdx}`) : null,
            ...hooks,
          });
          cursor = { ...to };
        },
        pushWrite(el, hooks = {}) {
          if (!el) return { end: cursor, lines: [] };
          const chars =
            (el as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ??
            Array.from(el.querySelectorAll<HTMLSpanElement>('.write-char'));
          const lines = measureTextLines(chars);
          if (!lines.length) return { end: cursor, lines: [] };
          const totalLen = lines.reduce((sum, l) => sum + l.len, 0);
          const first = lines[0];
          const last = lines[lines.length - 1];
          pieces.push({
            kind: 'write',
            el,
            lines,
            len: totalLen,
            startY: first.midY,
            budget: Math.max(24, totalLen * 0.17),
            vStart: 0,
            vEnd: 0,
            color: null,
            lastProg: -1,
            groupEls: hooks.group
              ? Array.from(document.querySelectorAll<HTMLElement>(`[data-reveal-group="${hooks.group}"]`))
              : [],
            revealEl: hooks.revealId ? document.getElementById(hooks.revealId) : null,
            ...hooks,
          });
          cursor = { x: last.right, y: last.midY };
          return { end: cursor, lines };
        },
      };

      buildRef.current(builder);

      const lastEndY = cursor.y;
      let prevEnd = 0;
      pieces.forEach((p) => {
        const anchorY = Math.max(0, p.startY - 40);
        const compressed = Math.max(
          6,
          Math.min(p.budget * 0.65, p.kind === 'move' ? 8 : p.kind === 'thread' ? p.budget * 0.72 : 42)
        );
        p.vStart = Math.max(prevEnd, anchorY);
        if (p.vStart > anchorY + 180) p.vStart = anchorY + 180;
        p.budget = Math.max(6, compressed);
        p.vEnd = p.vStart + p.budget;
        prevEnd = p.vEnd;
      });
      for (let i = 1; i < pieces.length; i++) {
        if (pieces[i].vStart < pieces[i - 1].vEnd) {
          pieces[i].vStart = pieces[i - 1].vEnd;
          pieces[i].vEnd = pieces[i].vStart + Math.min(pieces[i].budget, 32);
        }
      }
      if (pieces.length) {
        const firstV = pieces[0].vStart;
        const rawSpan = Math.max(1, pieces[pieces.length - 1].vEnd - firstV);
        const maxSpan = Math.max(1, lastEndY + 120 - firstV);
        if (rawSpan > maxSpan) {
          const k = maxSpan / rawSpan;
          pieces.forEach((p) => {
            p.vStart = firstV + (p.vStart - firstV) * k;
            p.vEnd = firstV + (p.vEnd - firstV) * k;
            p.budget = Math.max(1, p.vEnd - p.vStart);
          });
        }
        virtualEnd = pieces[pieces.length - 1].vEnd;
      }

      if (reducedMotion) {
        pieces.forEach((p) => applyPiece(p, 1, inkRef.current));
        document.querySelectorAll('.reveal-item, .work-card').forEach((el) => el.classList.add('is-in'));
        document.querySelectorAll('.wax-seal, #wax-seal').forEach((el) => el.classList.add('is-stamped'));
      }
    };

    const tick = () => {
      if (destroyed) return;
      if (!reducedMotion && pieces.length) {
        const sy = window.scrollY;
        const vh = window.innerHeight;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

        if (!autoDrawAtTop && sy < 2) {
          scrollTarget = 0;
        } else {
          const tail = virtualEnd - (maxScroll - 20 - sy) * 2.5;
          scrollTarget = Math.max(sy + vh * 0.62, tail);
        }

        scrollCurrent += (scrollTarget - scrollCurrent) * 0.28;
        if (Math.abs(scrollTarget - scrollCurrent) < 0.35) scrollCurrent = scrollTarget;

        let active: InkPiece | null = null;
        let activeProg = 0;
        let lastFinished: InkPiece | null = null;
        const colorNow = inkRef.current;

        for (let i = 0; i < pieces.length; i++) {
          const p = pieces[i];
          const prog =
            scrollCurrent <= p.vStart
              ? 0
              : scrollCurrent >= p.vEnd
                ? 1
                : (scrollCurrent - p.vStart) / Math.max(1, p.budget);
          applyPiece(p, prog, colorNow);
          if (prog > 0 && prog < 1) {
            active = p;
            activeProg = prog;
          } else if (prog >= 1) {
            lastFinished = p;
          }
        }

        if (penActiveRef.current && !dipActiveRef.current && !(yieldRef.current && yieldRef.current())) {
          const ps = penStateRef.current;
          if (!autoDrawAtTop && sy < 2 && restRef.current) {
            const rp = restRef.current();
            if (rp) {
              ps.visible = true;
              ps.tx = rp.x;
              ps.ty = rp.y;
              ps.tlift = 1;
            }
          } else if (active) {
            const pos = getPenPos(active, activeProg);
            ps.visible = true;
            ps.tx = pos.x;
            ps.ty = pos.y;
            ps.tlift = pos.lift;
            if (pos.lift === 0) playNibScratch(soundRef.current, themeRef.current);
          } else if (lastFinished) {
            const pos = getPenPos(lastFinished, 1);
            ps.visible = true;
            ps.tx = pos.x;
            ps.ty = pos.y;
            ps.tlift = 1;
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const startAfterFonts = () => {
      rebuild();
      if (!reducedMotion) raf = requestAnimationFrame(tick);
    };

    let themeTimer: number | null = null;
    const onFontsLoaded = () => {
      if (!destroyed) rebuild();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        themeTimer = window.setTimeout(() => {
          requestAnimationFrame(startAfterFonts);
        }, 120);
      });
      document.fonts.addEventListener?.('loadingdone', onFontsLoaded);
    } else {
      startAfterFonts();
    }

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuild, 150);
    };
    window.addEventListener('resize', onResize);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      if (themeTimer) window.clearTimeout(themeTimer);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      document.fonts?.removeEventListener?.('loadingdone', onFontsLoaded);
    };
  }, [rebuildKey, theme, reducedMotion, autoDrawAtTop, inkRef, themeRef, soundRef, penStateRef, dipActiveRef]);

  return <svg ref={svgRef} className="ink-layer" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" />;
}
