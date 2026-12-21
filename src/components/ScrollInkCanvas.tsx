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
  maskPath?: SVGPathElement;
  visGroup?: SVGGElement;
  visMain?: SVGPathElement;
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
          if (p.visMain) p.visMain.setAttribute('stroke', p.color);
          else p.el.setAttribute('stroke', p.color);
        } else if (clamped === 0) {
          p.color = null;
        }
        if (p.maskPath && p.visGroup) {
          p.visGroup.style.opacity = clamped > 0.002 ? '1' : '0';
          p.maskPath.style.strokeDashoffset = String(p.len * (1 - clamped));
        } else {
          p.el.style.opacity = clamped > 0.002 ? '1' : '0';
          p.el.style.strokeDashoffset = String(p.len * (1 - clamped));
          p.el.classList.toggle('is-wet', clamped > 0 && clamped < 1);
        }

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
      // Reset stale SVG dimensions first so switching from a taller theme never inflates scrollHeight!
      svg.style.height = '0px';
      svg.style.width = '0px';
      svg.setAttribute('height', '0');
      svg.setAttribute('width', '0');
      svg.innerHTML = '';

      const footer = document.querySelector('footer');
      const footerBot = footer ? Math.ceil(footer.getBoundingClientRect().bottom + window.scrollY) : 0;
      const docH = Math.max(
        footerBot,
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const docW = document.documentElement.clientWidth;
      svg.setAttribute('viewBox', `0 0 ${docW} ${docH}`);
      svg.setAttribute('width', String(docW));
      svg.setAttribute('height', String(docH));
      svg.style.width = `${docW}px`;
      svg.style.height = `${docH}px`;

      const curTheme = themeRef.current;
      const useMasked = curTheme === 'thread' || curTheme === 'plane' || curTheme === 'lantern';
      const defs = useMasked ? document.createElementNS(SVG_NS, 'defs') : null;
      if (defs) svg.appendChild(defs);
      let maskSeq = 0;

      pieces = [];
      sealedMap = new Map();
      let cursor: Vec2 = { x: docW * 0.25, y: 120 };

      const createPath = (kind: 'ink' | 'thread', d: string, width: number) => {
        const el = document.createElementNS(SVG_NS, 'path');
        el.setAttribute('d', d);
        el.setAttribute('fill', 'none');
        el.setAttribute('stroke-linecap', 'round');
        el.setAttribute('stroke-linejoin', 'round');

        if (!useMasked || !defs) {
          el.setAttribute('stroke', inkRef.current);
          el.setAttribute('stroke-width', String(width));
          svg.appendChild(el);
          const len = Math.max(1, el.getTotalLength());
          el.style.strokeDasharray = String(len);
          el.style.strokeDashoffset = String(len);
          el.style.opacity = '0';
          return { el, len, maskPath: undefined, visGroup: undefined, visMain: undefined };
        }

        // Hidden geometry path for getPointAtLength
        el.setAttribute('stroke', 'transparent');
        svg.appendChild(el);
        const len = Math.max(1, el.getTotalLength());

        // Growing SVG reveal mask so real dashes/stitches/dots never get overridden!
        const mid = `ink-m-${maskSeq++}`;
        const mask = document.createElementNS(SVG_NS, 'mask');
        mask.setAttribute('id', mid);
        mask.setAttribute('maskUnits', 'userSpaceOnUse');
        mask.setAttribute('x', '0');
        mask.setAttribute('y', '0');
        mask.setAttribute('width', String(docW));
        mask.setAttribute('height', String(docH));
        const maskPath = document.createElementNS(SVG_NS, 'path');
        maskPath.setAttribute('d', d);
        maskPath.setAttribute('fill', 'none');
        maskPath.setAttribute('stroke', '#fff');
        maskPath.setAttribute('stroke-width', String(width + 14));
        maskPath.setAttribute('stroke-linecap', 'round');
        maskPath.setAttribute('stroke-linejoin', 'round');
        maskPath.style.strokeDasharray = String(len);
        maskPath.style.strokeDashoffset = String(len);
        mask.appendChild(maskPath);
        defs.appendChild(mask);

        const visGroup = document.createElementNS(SVG_NS, 'g');
        visGroup.setAttribute('mask', `url(#${mid})`);
        visGroup.style.opacity = '0';
        const visMain = document.createElementNS(SVG_NS, 'path');
        visMain.setAttribute('d', d);
        visMain.setAttribute('fill', 'none');
        visMain.setAttribute('stroke', inkRef.current);
        visMain.setAttribute('stroke-linecap', 'round');
        visMain.setAttribute('stroke-linejoin', 'round');

        if (curTheme === 'thread') {
          const isBasting = kind === 'thread';
          const dash = isBasting ? '13 8' : '9 6';
          const sw = isBasting ? 2.4 : 3.2;

          // 1. Cloth contact shadow
          const sh = document.createElementNS(SVG_NS, 'path');
          sh.setAttribute('d', d);
          sh.setAttribute('fill', 'none');
          sh.setAttribute('stroke', 'rgba(40,25,10,0.28)');
          sh.setAttribute('stroke-width', String(sw + 0.6));
          sh.setAttribute('stroke-linecap', 'round');
          sh.setAttribute('stroke-dasharray', dash);
          sh.setAttribute('transform', 'translate(0.9, 1.5)');
          visGroup.appendChild(sh);

          // 2. Main twisted embroidery thread
          visMain.setAttribute('stroke-width', String(sw));
          visMain.setAttribute('stroke-dasharray', dash);
          if (isBasting) visMain.setAttribute('opacity', '0.84');
          visGroup.appendChild(visMain);

          // 3. Glossy floss highlight sheen
          const hi = document.createElementNS(SVG_NS, 'path');
          hi.setAttribute('d', d);
          hi.setAttribute('fill', 'none');
          hi.setAttribute('stroke', 'rgba(255,255,255,0.44)');
          hi.setAttribute('stroke-width', '0.95');
          hi.setAttribute('stroke-linecap', 'round');
          hi.setAttribute('stroke-dasharray', dash);
          hi.setAttribute('transform', 'translate(-0.45, -0.55)');
          visGroup.appendChild(hi);
        } else if (curTheme === 'plane') {
          visMain.setAttribute('stroke-width', String(kind === 'thread' ? 3.2 : 3.5));
          visMain.setAttribute('stroke-dasharray', '0.1 11');
          visGroup.appendChild(visMain);
        } else {
          // lantern golden dust dots + faint glow backing
          const glow = document.createElementNS(SVG_NS, 'path');
          glow.setAttribute('d', d);
          glow.setAttribute('fill', 'none');
          glow.setAttribute('stroke', inkRef.current);
          glow.setAttribute('stroke-width', '7');
          glow.setAttribute('stroke-linecap', 'round');
          glow.setAttribute('stroke-dasharray', '0.1 9');
          glow.setAttribute('opacity', '0.18');
          visGroup.appendChild(glow);
          visMain.setAttribute('stroke-width', '2.6');
          visMain.setAttribute('stroke-dasharray', '0.1 9');
          visGroup.appendChild(visMain);
        }

        svg.appendChild(visGroup);
        return { el, len, maskPath, visGroup, visMain };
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
          const obj = createPath(kind, d, width);
          const startPt = obj.el.getPointAtLength(0);
          const endPt = obj.el.getPointAtLength(obj.len);
          const dy = Math.max(0, endPt.y - startPt.y);
          const mostlyDown = dy > Math.abs(endPt.x - startPt.x) * 0.9 && dy > 40;
          const budget = mostlyDown ? dy * 0.72 + 10 : obj.len * 0.08 + dy * 0.6;
          pieces.push({
            kind,
            el: obj.el,
            maskPath: obj.maskPath,
            visGroup: obj.visGroup,
            visMain: obj.visMain,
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
