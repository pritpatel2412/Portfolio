import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ICONS,
  MAIL_HREF,
  ME,
  OSS,
  OSS_STATS,
  PROJECTS,
  SKILLS,
  STEPS,
} from '../data/portfolio';
import { useInk } from '../context/InkContext';
import { WORLDS } from '../data/themes';
import { playCapClick, playNibScratch } from '../lib/inkAudio';
import {
  createFireflies,
  drawFireflyWord,
  drawNeonWord,
  drawSatinWord,
  drawSmokeWord,
  type Firefly,
} from '../lib/worldHero';
import {
  PORTFOLIO_RAW,
  PORTFOLIO_STROKES,
  arcLiftPoint,
  cursivePenOnLine,
  docRect,
  drawNibSegment,
  drawTimedStroke,
  makeHeartD,
  makeThreadD,
  makeTickD,
  makeUnderlineD,
  makeWobblyLoopD,
  measureTextLines,
  sampleStrokeAtProgress,
  smoothPathFromPts,
  transformSvgPath,
  type Point,
  type TextLineInfo,
} from '../lib/inkMath';
import { InkBottle } from '../components/InkBottle';
import { PlaneSkyBackdrop } from '../components/WorldFX';
import { WriteText } from '../components/WriteText';
import { WorkCard } from '../components/WorkCard';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

const SVG_NS = 'http://www.w3.org/2000/svg';

interface DoodleStroke {
  color: string;
  pts: Point[];
}

export function HomePage() {
  const { theme, themeRef, ink, inkRef, soundRef, reducedMotion, penStateRef, dipActiveRef, penCapped, togglePenCap, setNavVisible } = useInk();
  const [introDone, setIntroDone] = useState(reducedMotion);
  const [hasDoodle, setHasDoodle] = useState(false);

  const introDoneRef = useRef(reducedMotion);
  const heroRef = useRef<HTMLElement>(null);
  const pCanvasRef = useRef<HTMLCanvasElement>(null);
  const dCanvasRef = useRef<HTMLCanvasElement>(null);
  const greetingCharsRef = useRef<HTMLSpanElement[]>([]);
  const greetingLinesRef = useRef<TextLineInfo[]>([]);
  const strokeProgRef = useRef({ main: 0, cross: 0, dot: 0, swoosh: 0 });
  const strokeColorsRef = useRef({ main: inkRef.current, cross: inkRef.current, dot: inkRef.current, swoosh: inkRef.current });
  const heroHoverRef = useRef(false);
  const heroDrawRef = useRef(false);
  const heroPointerRef = useRef({ x: 0, y: 0 });
  const canvasPointerRef = useRef({ x: 0, y: 0, active: false });
  const firefliesRef = useRef<Firefly[] | null>(null);
  const doodlesRef = useRef<DoodleStroke[]>([]);
  const activeDoodleRef = useRef<DoodleStroke | null>(null);
  const worldCfg = WORLDS[theme];

  const renderPortfolioWord = useCallback((timeSec = performance.now() / 1000) => {
    const canvas = pCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const pr = strokeProgRef.current;
    const sc = strokeColorsRef.current;
    const curT = themeRef.current;
    if (curT === 'thread') {
      drawSatinWord(ctx, w, h, pr, sc);
      return;
    }
    if (curT === 'neon') {
      drawNeonWord(ctx, w, h, pr, sc, timeSec);
      return;
    }
    if (curT === 'plane') {
      drawSmokeWord(ctx, w, h, pr, timeSec);
      return;
    }
    if (curT === 'lantern') {
      if (!firefliesRef.current) firefliesRef.current = createFireflies();
      drawFireflyWord(ctx, w, h, firefliesRef.current, pr, sc.main, canvasPointerRef.current, timeSec, reducedMotion);
      return;
    }
    ctx.clearRect(0, 0, w, h);
    const sx = w / 760;
    const sy = h / 300;
    drawTimedStroke(ctx, PORTFOLIO_STROKES.main, pr.main, 13, sc.main, sx, sy, true);
    drawTimedStroke(ctx, PORTFOLIO_STROKES.cross, pr.cross, 10, sc.cross, sx, sy, true);
    drawTimedStroke(ctx, PORTFOLIO_STROKES.dot, pr.dot, 10, sc.dot, sx, sy, false);
    drawTimedStroke(ctx, PORTFOLIO_STROKES.swoosh, pr.swoosh, 5, sc.swoosh, sx, sy, true);
  }, [reducedMotion, themeRef]);

  const redrawDoodles = useCallback(() => {
    const canvas = dCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, w, h);
    doodlesRef.current.forEach((st) => {
      if (st.pts.length < 2) return;
      for (let i = 1; i < st.pts.length; i++) {
        drawNibSegment(
          ctx,
          [st.pts[i - 1][0] * w, st.pts[i - 1][1] * h],
          [st.pts[i][0] * w, st.pts[i][1] * h],
          8,
          st.color,
          dpr
        );
      }
    });
  }, []);

  const canvasPtToViewport = useCallback((pt: Point) => {
    const canvas = pCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const r = canvas.getBoundingClientRect();
    return {
      x: r.left + (pt[0] / 760) * r.width,
      y: r.top + (pt[1] / 300) * r.height,
    };
  }, []);

  const revealHeroUI = useCallback(
    (immediate = false) => {
      setNavVisible(true);
      const ids = ['hero-headline', 'hero-subline', 'hero-actions', 'hero-hint'];
      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (immediate) el.classList.add('is-in');
        else window.setTimeout(() => el.classList.add('is-in'), (i + 1) * 140);
      });
    },
    [setNavVisible]
  );

  const finishIntroInstantly = useCallback(() => {
    if (introDoneRef.current) return;
    introDoneRef.current = true;
    setIntroDone(true);
    greetingCharsRef.current.forEach((c) => c.classList.add('is-written'));
    strokeProgRef.current = { main: 1, cross: 1, dot: 1, swoosh: 1 };
    const cur = inkRef.current;
    strokeColorsRef.current = { main: cur, cross: cur, dot: cur, swoosh: cur };
    renderPortfolioWord();
    revealHeroUI(true);
    if (!reducedMotion) penStateRef.current.visible = true;
  }, [inkRef, penStateRef, reducedMotion, renderPortfolioWord, revealHeroUI]);

  // Intro animation & canvas sizing
  useEffect(() => {
    const resizeAll = () => {
      const pCanvas = pCanvasRef.current;
      const dCanvas = dCanvasRef.current;
      const hero = heroRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (pCanvas) {
        const r = pCanvas.getBoundingClientRect();
        pCanvas.width = Math.max(1, Math.round(r.width * dpr));
        pCanvas.height = Math.max(1, Math.round(r.height * dpr));
        renderPortfolioWord();
      }
      if (dCanvas && hero) {
        const r = hero.getBoundingClientRect();
        dCanvas.width = Math.max(1, Math.round(r.width * dpr));
        dCanvas.height = Math.max(1, Math.round(r.height * dpr));
        redrawDoodles();
      }
      greetingLinesRef.current = measureTextLines(greetingCharsRef.current);
    };

    let raf = 0;
    let startedAt = 0;
    let cancelled = false;

    const begin = () => {
      if (cancelled) return;
      resizeAll();
      const skipIntro =
        reducedMotion ||
        window.location.hash.length > 0 ||
        (window as unknown as { __INK_INTRO_SEEN?: boolean }).__INK_INTRO_SEEN === true;
      if (skipIntro) {
        (window as unknown as { __INK_INTRO_SEEN?: boolean }).__INK_INTRO_SEEN = true;
        introDoneRef.current = true;
        setIntroDone(true);
        greetingCharsRef.current.forEach((c) => c.classList.add('is-written'));
        strokeProgRef.current = { main: 1, cross: 1, dot: 1, swoosh: 1 };
        const cur = inkRef.current;
        strokeColorsRef.current = { main: cur, cross: cur, dot: cur, swoosh: cur };
        renderPortfolioWord();
        revealHeroUI(true);
        return;
      }
      (window as unknown as { __INK_INTRO_SEEN?: boolean }).__INK_INTRO_SEEN = true;

      const tickIntro = (now: number) => {
        if (cancelled || introDoneRef.current) return;
        if (!startedAt) startedAt = now;
        const t = (now - startedAt) / 1000;
        const ps = penStateRef.current;
        ps.visible = true;
        const curInk = inkRef.current;

        const gLine = greetingLinesRef.current[0];
        const gStart = gLine
          ? { x: gLine.left - window.scrollX, y: gLine.midY - window.scrollY }
          : { x: window.innerWidth * 0.42, y: window.innerHeight * 0.25 };
        const gEnd = gLine
          ? { x: gLine.right - window.scrollX, y: gLine.midY - window.scrollY }
          : { x: window.innerWidth * 0.58, y: window.innerHeight * 0.25 };
        const entry = { x: window.innerWidth + 110, y: Math.max(40, gStart.y - 60) };
        const mainStart = canvasPtToViewport(PORTFOLIO_RAW.main[0]);
        const mainEnd = canvasPtToViewport(PORTFOLIO_RAW.main[PORTFOLIO_RAW.main.length - 1]);
        const crossStart = canvasPtToViewport(PORTFOLIO_RAW.cross[0]);
        const crossEnd = canvasPtToViewport(PORTFOLIO_RAW.cross[PORTFOLIO_RAW.cross.length - 1]);
        const dotStart = canvasPtToViewport(PORTFOLIO_RAW.dot[0]);
        const dotEnd = canvasPtToViewport(PORTFOLIO_RAW.dot[PORTFOLIO_RAW.dot.length - 1]);
        const swooshStart = canvasPtToViewport(PORTFOLIO_RAW.swoosh[0]);
        const swooshEnd = canvasPtToViewport(PORTFOLIO_RAW.swoosh[PORTFOLIO_RAW.swoosh.length - 1]);

        if (t < 0.7) {
          const pt = arcLiftPoint(entry, gStart, t / 0.7, 24);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
        } else if (t < 1.8) {
          const p = (t - 0.7) / 1.1;
          if (gLine) {
            const docPt = cursivePenOnLine(gLine, p);
            ps.tx = docPt.x - window.scrollX;
            ps.ty = docPt.y - window.scrollY;
            gLine.chars.forEach((c) => {
              if (docPt.x >= c.cx - 2) c.el.classList.add('is-written');
            });
          }
          ps.tlift = 0;
        } else if (t < 2.25) {
          greetingCharsRef.current.forEach((c) => c.classList.add('is-written'));
          const pt = arcLiftPoint(gEnd, mainStart, (t - 1.8) / 0.45, 28);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
        } else if (t < 5.55) {
          const p = (t - 2.25) / 3.3;
          strokeProgRef.current.main = p;
          strokeColorsRef.current.main = curInk;
          renderPortfolioWord();
          const pt = canvasPtToViewport(sampleStrokeAtProgress(PORTFOLIO_STROKES.main, p));
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 0;
        } else if (t < 5.75) {
          strokeProgRef.current.main = 1;
          renderPortfolioWord();
          const pt = arcLiftPoint(mainEnd, crossStart, (t - 5.55) / 0.2, 28);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
        } else if (t < 6.1) {
          const p = (t - 5.75) / 0.35;
          strokeProgRef.current.cross = p;
          strokeColorsRef.current.cross = curInk;
          renderPortfolioWord();
          const pt = canvasPtToViewport(sampleStrokeAtProgress(PORTFOLIO_STROKES.cross, p));
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 0;
        } else if (t < 6.28) {
          strokeProgRef.current.cross = 1;
          renderPortfolioWord();
          const pt = arcLiftPoint(crossEnd, dotStart, (t - 6.1) / 0.18, 24);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
        } else if (t < 6.4) {
          const p = (t - 6.28) / 0.12;
          strokeProgRef.current.dot = p;
          strokeColorsRef.current.dot = curInk;
          renderPortfolioWord();
          const pt = canvasPtToViewport(sampleStrokeAtProgress(PORTFOLIO_STROKES.dot, p));
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 0;
        } else if (t < 6.62) {
          strokeProgRef.current.dot = 1;
          renderPortfolioWord();
          const pt = arcLiftPoint(dotEnd, swooshStart, (t - 6.4) / 0.22, 24);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
        } else if (t < 7.62) {
          const p = (t - 6.62) / 1.0;
          strokeProgRef.current.swoosh = p;
          strokeColorsRef.current.swoosh = curInk;
          renderPortfolioWord();
          const pt = canvasPtToViewport(sampleStrokeAtProgress(PORTFOLIO_STROKES.swoosh, p));
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 0;
        } else {
          strokeProgRef.current.swoosh = 1;
          renderPortfolioWord();
          ps.tx = swooshEnd.x;
          ps.ty = swooshEnd.y;
          ps.tlift = 1;
          introDoneRef.current = true;
          setIntroDone(true);
          revealHeroUI(false);
          return;
        }
        raf = requestAnimationFrame(tickIntro);
      };
      raf = requestAnimationFrame(tickIntro);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(begin));
    } else {
      begin();
    }

    const onScroll = () => {
      if (!introDoneRef.current && window.scrollY > 12) finishIntroInstantly();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeAll, 150);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [canvasPtToViewport, finishIntroInstantly, inkRef, penStateRef, reducedMotion, redrawDoodles, renderPortfolioWord, revealHeroUI]);

  // Hero mouse doodle & hover handlers
  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    heroHoverRef.current = true;
    heroPointerRef.current = { x: e.clientX, y: e.clientY };
    const pRect = pCanvasRef.current?.getBoundingClientRect();
    if (pRect) {
      canvasPointerRef.current = {
        x: ((e.clientX - pRect.left) / pRect.width) * 760,
        y: ((e.clientY - pRect.top) / pRect.height) * 300,
        active: true,
      };
    }
  };
  const handlePointerLeave = () => {
    heroHoverRef.current = false;
    heroDrawRef.current = false;
    activeDoodleRef.current = null;
    canvasPointerRef.current.active = false;
  };
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (
      e.pointerType === 'touch' ||
      e.button !== 0 ||
      Boolean((e.target as HTMLElement).closest('a, button, input, textarea, select')) ||
      !introDoneRef.current ||
      dipActiveRef.current
    )
      return;
    const r = heroRef.current?.getBoundingClientRect();
    if (!r) return;
    heroDrawRef.current = true;
    heroPointerRef.current = { x: e.clientX, y: e.clientY };
    const stroke: DoodleStroke = {
      color: inkRef.current,
      pts: [[(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]],
    };
    activeDoodleRef.current = stroke;
    doodlesRef.current.push(stroke);
    setHasDoodle(true);
    try {
      heroRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture error
    }
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    heroHoverRef.current = true;
    heroPointerRef.current = { x: e.clientX, y: e.clientY };
    const pRect = pCanvasRef.current?.getBoundingClientRect();
    if (pRect) {
      canvasPointerRef.current = {
        x: ((e.clientX - pRect.left) / pRect.width) * 760,
        y: ((e.clientY - pRect.top) / pRect.height) * 300,
        active: true,
      };
    }
    if (window.scrollY < 40 && introDoneRef.current && !dipActiveRef.current) {
      const ps = penStateRef.current;
      ps.visible = true;
      ps.tx = e.clientX;
      ps.ty = e.clientY;
      ps.tlift = heroDrawRef.current ? 0 : 1;
    }
    const stroke = activeDoodleRef.current;
    const hero = heroRef.current;
    const dCanvas = dCanvasRef.current;
    if (!heroDrawRef.current || !stroke || !hero || !dCanvas) return;
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const prev = stroke.pts[stroke.pts.length - 1];
    if (Math.hypot((nx - prev[0]) * r.width, (ny - prev[1]) * r.height) < 1.5) return;
    stroke.pts.push([nx, ny]);
    const ctx = dCanvas.getContext('2d');
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      drawNibSegment(
        ctx,
        [prev[0] * dCanvas.width, prev[1] * dCanvas.height],
        [nx * dCanvas.width, ny * dCanvas.height],
        8,
        stroke.color,
        dpr
      );
      playNibScratch(soundRef.current, themeRef.current);
    }
  };
  const endDraw = () => {
    heroDrawRef.current = false;
    activeDoodleRef.current = null;
  };
  // Re-color the hero "portfolio" canvas live whenever world theme or ink changes
  useEffect(() => {
    if (!introDoneRef.current) return;
    strokeColorsRef.current = { main: ink, cross: ink, dot: ink, swoosh: ink };
    renderPortfolioWord();
  }, [theme, ink, renderPortfolioWord]);

  // Ambient hero canvas loop for living worlds (neon hum, plane smoke drift, lantern fireflies)
  useEffect(() => {
    if (reducedMotion || (theme !== 'neon' && theme !== 'plane' && theme !== 'lantern')) return;
    let raf = 0;
    const tick = (now: number) => {
      if (window.scrollY < window.innerHeight * 1.15) {
        renderPortfolioWord(now / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [theme, reducedMotion, renderPortfolioWord]);

  const triggerPowerSurge = () => {
    if (theme !== 'neon') return;
    document.documentElement.setAttribute('data-surge', 'true');
    playCapClick(soundRef.current);
    window.setTimeout(() => document.documentElement.removeAttribute('data-surge'), 680);
  };
  const clearDoodles = () => {
    doodlesRef.current = [];
    const c = dCanvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setHasDoodle(false);
  };

  // Scroll ink timeline builder (identical to portfolio/index.html)
  const buildHomeTimeline = useCallback((b: TimelineBuilder) => {
    const pCanvas = pCanvasRef.current;
    if (!pCanvas) return;
    const pRect = docRect(pCanvas);
    const swLast = PORTFOLIO_RAW.swoosh[PORTFOLIO_RAW.swoosh.length - 1];
    b.setCursor({
      x: pRect.left + (swLast[0] / 760) * pRect.width,
      y: pRect.top + (swLast[1] / 300) * pRect.height,
    });

    // 1. ABOUT
    const aboutH = document.getElementById('about-heading');
    if (aboutH) {
      const chars = (aboutH as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.pushInk('thread', makeThreadD(b.cursor, { x: first.left - 8, y: first.midY }, 11), 2.4);
      b.pushWrite(aboutH, { group: 'about' });
    }

    // 2. PROCESS (route around right margin of About text/pills)
    const aboutGrid = document.querySelector('.about-grid');
    const procH = document.getElementById('process-heading');
    if (aboutGrid && procH) {
      const agr = docRect(aboutGrid);
      const pChars = (procH as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const pFirst = measureTextLines(pChars)[0];
      if (pFirst) {
        b.pushInk(
          'thread',
          smoothPathFromPts([
            [b.cursor.x, b.cursor.y],
            [Math.min(b.docW - 60, agr.right + 44), b.cursor.y + 32],
            [Math.min(b.docW - 70, agr.right + 28), agr.bottom + 46],
            [pFirst.left - 10, pFirst.midY],
          ]),
          2.4
        );
      }
      b.pushWrite(procH, { group: 'process' });
    }

    STEPS.forEach((step, idx) => {
      const numEl = document.getElementById(`step-num-${idx}`);
      const titleEl = document.getElementById(`step-title-${idx}`);
      const iconBox = document.getElementById(`step-icon-${idx}`);
      if (!numEl || !titleEl || !iconBox) return;
      const nr = docRect(numEl);
      const rad = Math.min(nr.width, nr.height) * 0.56;
      b.pushInk('thread', makeThreadD(b.cursor, { x: nr.cx - rad * 0.3, y: nr.cy - rad * 0.95 }, 31 + idx * 17), 2.3);
      b.pushInk('ink', makeWobblyLoopD(nr.cx, nr.cy, rad, rad * 0.95, 1.12, 41 + idx * 9), 2.6);

      const tChars = (titleEl as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const tl = measureTextLines(tChars)[0];
      if (tl) b.pushMove({ x: tl.left, y: tl.midY });
      b.pushWrite(titleEl, { revealId: `step-line-${idx}` });

      const ir = docRect(iconBox);
      const sx = ir.width / 70;
      const sy = ir.height / 60;
      ICONS[step.icon].forEach((rawPath) => {
        const transformed = transformSvgPath(rawPath, ir.left, ir.top, sx, sy);
        const tmp = document.createElementNS(SVG_NS, 'path');
        tmp.setAttribute('d', transformed);
        b.svg.appendChild(tmp);
        const st = tmp.getPointAtLength(0);
        b.svg.removeChild(tmp);
        b.pushMove({ x: st.x, y: st.y });
        b.pushInk('ink', transformed, 2.4);
      });
    });

    // 3. OPEN SOURCE
    const ossH = document.getElementById('oss-heading');
    if (ossH) {
      const oChars = (ossH as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const oFirst = measureTextLines(oChars)[0];
      if (oFirst) b.pushInk('thread', makeThreadD(b.cursor, { x: oFirst.left - 10, y: oFirst.midY }, 67), 2.4);
      const ossRes = b.pushWrite(ossH, { group: 'oss' });
      const last = ossRes.lines[ossRes.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.45 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 5), 2.6);
      }
    }
    const t = themeRef.current;
    OSS.forEach((_, idx) => {
      const slot = document.getElementById(`oss-tick-${idx}`);
      if (!slot) return;
      const sr = docRect(slot);
      b.pushMove({ x: sr.cx - 6, y: sr.cy });
      const ossMark =
        t === 'plane'
          ? `M ${sr.cx - 5} ${sr.cy - 5} L ${sr.cx + 5} ${sr.cy + 5} M ${sr.cx + 5} ${sr.cy - 5} L ${sr.cx - 5} ${sr.cy + 5}`
          : t === 'blueprint'
            ? `M ${sr.cx - 6} ${sr.cy} L ${sr.cx + 6} ${sr.cy} M ${sr.cx} ${sr.cy - 6} L ${sr.cx} ${sr.cy + 6}`
            : t === 'lantern'
              ? `M ${sr.cx} ${sr.cy - 7} L ${sr.cx} ${sr.cy + 7} M ${sr.cx - 7} ${sr.cy} L ${sr.cx + 7} ${sr.cy}`
              : t === 'neon'
                ? `M ${sr.cx} ${sr.cy - 6} L ${sr.cx + 6} ${sr.cy} L ${sr.cx} ${sr.cy + 6} L ${sr.cx - 6} ${sr.cy} Z`
                : t === 'thread'
                  ? `M ${sr.cx - 5} ${sr.cy - 5} L ${sr.cx + 5} ${sr.cy + 5} M ${sr.cx - 5} ${sr.cy + 5} L ${sr.cx + 5} ${sr.cy - 5}`
                  : makeTickD(sr.cx, sr.cy, 15);
      b.pushInk('ink', ossMark, t === 'blueprint' ? 1.8 : 2.5, { revealId: `oss-row-${idx}` });
    });

    // 4. WORK
    const workH = document.getElementById('work-heading');
    if (workH) {
      const wChars = (workH as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const wFirst = measureTextLines(wChars)[0];
      if (wFirst) b.pushInk('thread', makeThreadD(b.cursor, { x: wFirst.left - 10, y: wFirst.midY }, 89), 2.4);
      const wRes = b.pushWrite(workH, { group: 'work' });
      const wLast = wRes.lines[wRes.lines.length - 1];
      if (wLast) {
        b.pushMove({ x: wLast.left, y: wLast.midY + wLast.height * 0.48 });
        b.pushInk('ink', makeUnderlineD(wLast.left, wLast.right, wLast.midY + wLast.height * 0.5, 8), 2.6);
      }
    }
    PROJECTS.forEach((_, idx) => {
      const card = document.getElementById(`work-card-${idx}`);
      if (!card) return;
      const cr = docRect(card);
      if (t === 'plane') {
        // Plane already pins every postcard with pin.png — no redundant tick mark!
        b.pushMove({ x: cr.cx, y: cr.top }, { cardIdx: idx });
        return;
      }
      if (t === 'neon') {
        // Bend a crisp rounded neon glass frame around each dark steel project card
        const p = 5;
        const r = 10;
        const x0 = cr.left - p;
        const y0 = cr.top - p;
        const x1 = cr.right + p;
        const y1 = cr.bottom + p;
        const frameD = `M ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} L ${x0 + r} ${y1} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0}`;
        b.pushMove({ x: x0 + r, y: y0 });
        b.pushInk('ink', frameD, 2.4, { cardIdx: idx });
        return;
      }
      if (t === 'lantern') {
        // Tiny 4-point star sparkle lights the corner of the brass-framed card
        const sx = cr.right - 6;
        const sy = cr.top - 6;
        b.pushMove({ x: sx, y: sy });
        b.pushInk(
          'ink',
          `M ${sx} ${sy - 11} L ${sx} ${sy + 11} M ${sx - 11} ${sy} L ${sx + 11} ${sy} M ${sx - 5} ${sy - 5} L ${sx + 5} ${sy + 5} M ${sx + 5} ${sy - 5} L ${sx - 5} ${sy + 5}`,
          2.0,
          { cardIdx: idx }
        );
        return;
      }
      if (t === 'blueprint') {
        // Precision CAD corner L-bracket registration mark (not a checkmark)
        const bx = cr.right + 5;
        const by = cr.top - 5;
        b.pushMove({ x: bx - 18, y: by });
        b.pushInk('ink', `M ${bx - 18} ${by} L ${bx} ${by} L ${bx} ${by + 18}`, 1.8, { cardIdx: idx });
        return;
      }
      const tx = cr.right - 10;
      const ty = cr.top - 10;
      b.pushMove({ x: tx - 8, y: ty });
      b.pushInk('ink', makeTickD(tx, ty, 18), 2.8, { cardIdx: idx });
    });

    // 5. CONTACT
    const contactH = document.getElementById('contact-heading');
    const cBtn = document.getElementById('contact-btn');
    if (contactH && cBtn) {
      const cChars = (contactH as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const cFirst = measureTextLines(cChars)[0];
      if (cFirst) b.pushInk('thread', makeThreadD(b.cursor, { x: cFirst.left - 10, y: cFirst.midY }, 113), 2.4);
      const cRes = b.pushWrite(contactH, { group: 'contact' });
      const br = docRect(cBtn);
      const arrowPts: Point[] = [
        [cRes.end.x + 4, cRes.end.y + 4],
        [Math.max(cRes.end.x + 14, br.cx + 76), (cRes.end.y + br.top) * 0.5],
        [br.cx + 6, br.top - 12],
      ];
      b.pushMove({ x: arrowPts[0][0], y: arrowPts[0][1] });
      b.pushInk('ink', smoothPathFromPts(arrowPts), 2.4);
      const [ahx, ahy] = arrowPts[2];
      b.pushInk('ink', `M ${ahx - 8} ${ahy - 9} L ${ahx} ${ahy} L ${ahx + 9} ${ahy - 7}`, 2.4);

      b.pushMove({ x: br.cx - br.width * 0.1, y: br.cy - br.height * 0.85 });
      b.pushInk('ink', makeWobblyLoopD(br.cx, br.cy, br.width * 0.62, br.height * 0.92, 1.12, 99), 2.7);

      const isNarrow = b.docW <= 680;
      const hx = isNarrow ? br.cx - 40 : br.right + 62;
      const hy = isNarrow ? br.bottom + 46 : br.cy + 2;
      b.pushMove({ x: hx, y: hy + 8 });
      b.pushInk('ink', makeHeartD(hx, hy, 15), 2.6, { isHeart: true });
    }
  }, [themeRef]);

  const shouldYieldPen = useCallback(
    () => heroDrawRef.current || (window.scrollY < 40 && heroHoverRef.current),
    []
  );
  const restPoint = useCallback(
    () => canvasPtToViewport(PORTFOLIO_RAW.swoosh[PORTFOLIO_RAW.swoosh.length - 1]),
    [canvasPtToViewport]
  );

  return (
    <>
      <PageSEO
        title="Prit Patel — AI Product Builder & Full-Stack Engineer"
        description="Interactive fountain-pen portfolio of Prit Patel (CHARUSAT 9.71 GPA, StayChat AI intern). Blip, SearchMind API, RedForge, CodeGuard, Kyren, KemLang & 20 merged external OSS PRs."
        path="/"
      />
      <ScrollInkCanvas
        build={buildHomeTimeline}
        penActive={introDone}
        shouldYieldPen={shouldYieldPen}
        restPoint={restPoint}
      />

      <main id="top">
        {/* 1. HERO */}
        <section
          className="hero"
          id="hero"
          ref={heroRef}
          aria-label="Introduction"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
        >
          {theme === 'plane' && <PlaneSkyBackdrop />}
          <canvas id="doodle-canvas" ref={dCanvasRef} aria-hidden="true" />
          <button
            type="button"
            className={`prop-cap-btn${penCapped ? ' is-capped' : ''}`}
            onClick={theme === 'chalkboard' || theme === 'thread' ? clearDoodles : togglePenCap}
            title={
              theme === 'chalkboard'
                ? 'Swipe the felt eraser to wipe chalk doodles'
                : theme === 'thread'
                  ? 'Snip thread doodles with the brass stork scissors'
                  : penCapped
                    ? 'Click to uncap the pen'
                    : 'Click to park the drawing tool'
            }
            aria-label={
              theme === 'chalkboard'
                ? 'Erase chalk doodles'
                : theme === 'thread'
                  ? 'Snip thread doodles'
                  : penCapped
                    ? 'Uncap pen'
                    : 'Park tool'
            }
          >
            <img
              className="prop-cap"
              src={
                theme === 'chalkboard'
                  ? '/assets/props/eraser.png'
                  : theme === 'thread'
                    ? '/assets/props/scissors.png'
                    : '/assets/props/cap.png'
              }
              alt=""
              draggable={false}
            />
            <span className="prop-cap-tip">
              {theme === 'chalkboard' ? 'wipe board' : theme === 'thread' ? 'snip ✂' : penCapped ? 'show tool' : 'cap pen'}
            </span>
          </button>

          <div className="hero-inner">
            <WriteText
              as="p"
              id="hero-greeting"
              className="hero-greeting"
              text={`hi, i'm ${ME.name}`}
              onCharsReady={(c) => {
                greetingCharsRef.current = c;
              }}
            />
            <div className="hero-word-wrap">
              <canvas id="portfolio-canvas" ref={pCanvasRef} role="img" aria-label="portfolio, handwritten" />
            </div>
            <h1 className="hero-headline reveal-item" id="hero-headline">
              {ME.headlineLead}
              <em>{ME.headlineItalic}</em>
              {ME.headlineTrail}
            </h1>
            <p className="hero-subline reveal-item" id="hero-subline">
              {ME.subline}
            </p>
            <div className="hero-actions reveal-item" id="hero-actions">
              <a className="btn btn-solid" href="#work">
                See my work
              </a>
              <Link className="btn btn-ghost" to="/contact">
                Let&apos;s talk ↗
              </Link>
            </div>
          </div>

          <p className="hero-hint reveal-item" id="hero-hint">
            <span className="hint-mouse">{worldCfg.heroHintMouse}</span>
            <span className="hint-touch">{worldCfg.heroHintTouch}</span>
          </p>

          <InkBottle />

          <button
            className={`clear-doodle${hasDoodle ? ' is-visible' : ''}`}
            id="clear-doodle"
            type="button"
            onClick={clearDoodles}
          >
            clear ✕
          </button>
        </section>

        {/* 2. ABOUT */}
        <section className="band" id="about" aria-labelledby="about-heading">
          <div className="about-grid">
            <p className="kicker reveal-item" data-reveal-group="about">
              ABOUT ME
            </p>
            <WriteText id="about-heading" className="write-target about-heading" text={ME.aboutHeading} />
            <p className="about-text reveal-item" id="about-text" data-reveal-group="about">
              {ME.about}
            </p>
            <ul className="skills reveal-item" id="skills-list" data-reveal-group="about">
              {SKILLS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. PROCESS */}
        <section className="band" id="process" aria-labelledby="process-heading">
          <div className="process-head">
            <p className="kicker reveal-item" data-reveal-group="process">
              HOW I BUILD
            </p>
            <WriteText id="process-heading" className="write-target process-heading" text={worldCfg.processHeading} />
          </div>
          <div className="steps">
            {STEPS.map((step, idx) => (
              <div className="step" key={step.title}>
                <div className="step-num" id={`step-num-${idx}`}>
                  {idx + 1}
                </div>
                <div>
                  <WriteText as="h3" id={`step-title-${idx}`} className="write-target step-title" text={step.title} />
                  <p className="step-line reveal-item" id={`step-line-${idx}`}>
                    {step.line}
                  </p>
                </div>
                <div className="step-icon-box" id={`step-icon-${idx}`} aria-hidden="true" />
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <Link className="section-link" to="/process">
              Explore my full process &amp; build journey ↗
            </Link>
          </div>
        </section>

        {/* 4. OPEN SOURCE CONTRIBUTIONS */}
        <section className="band" id="open-source" aria-labelledby="oss-heading">
          <div className="oss-head">
            <p className="kicker reveal-item" data-reveal-group="oss">
              OPEN SOURCE CONTRIBUTIONS
            </p>
            <WriteText id="oss-heading" className="write-target oss-heading" text="Fixing code people actually run." />
            <p className="oss-lead reveal-item" data-reveal-group="oss">
              Reading unfamiliar codebases, reproducing real bugs, and shipping tested upstream fixes — mostly across AI agents, graph memory, and auth boundaries.
            </p>
          </div>
          <div className="oss-stats reveal-item" data-reveal-group="oss">
            {OSS_STATS.map((st) => (
              <div key={st.label}>
                <div className="oss-stat-val">
                  {st.val}
                  {st.em && <em>{st.em}</em>}
                </div>
                <div className="oss-stat-lbl">{st.label}</div>
              </div>
            ))}
          </div>
          <div className="oss-list">
            {OSS.map((item, idx) => (
              <a
                key={item.url}
                className="oss-row reveal-item"
                id={`oss-row-${idx}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="oss-tick-slot" id={`oss-tick-${idx}`} aria-hidden="true" />
                <span className="oss-repo">{item.repo}</span>
                <span className="oss-stars">{item.stars}</span>
                <span className="oss-desc">{item.desc}</span>
                <span className="oss-pr">{item.badge} ↗</span>
              </a>
            ))}
          </div>
          <div style={{ marginTop: '24px' }}>
            <Link className="section-link" to="/experience">
              See full work experience &amp; OSS timeline ↗
            </Link>
          </div>
        </section>

        {/* 5. WORK */}
        <section className="band" id="work" aria-labelledby="work-heading">
          <div className="work-head">
            <div>
              <p className="kicker reveal-item" data-reveal-group="work">
                SELECTED WORK
              </p>
              <WriteText id="work-heading" className="write-target work-heading" text="Things I've made." />
            </div>
            <Link className="section-link" to="/projects">
              Explore all projects ↗
            </Link>
          </div>
          <div className="work-grid">
            {PROJECTS.map((project, idx) => (
              <WorkCard key={project.id} project={project} index={idx} />
            ))}
          </div>
        </section>

        {/* 6. CONTACT */}
        <section className="band contact" id="contact" aria-labelledby="contact-heading">
          <p className="kicker reveal-item" data-reveal-group="contact">
            CONTACT
          </p>
          <WriteText
            id="contact-heading"
            className="write-target contact-heading"
            text={worldCfg.contactHeading}
          />
          <div className="contact-cta-row">
            <Link className="btn btn-solid btn-lg" id="contact-btn" to="/contact">
              say hi to {ME.name} ↗
            </Link>
            {theme === 'plane' && (
              <div className="airmail-envelope" aria-hidden="true">
                <div className="airmail-flap" />
                <img id="wax-seal" className="airmail-stamp" src={worldCfg.sealSrc} alt="" draggable={false} />
              </div>
            )}
            {theme === 'neon' && (
              <button
                type="button"
                className="neon-surge-btn"
                onClick={triggerPowerSurge}
                aria-label="Press red button to send a power surge through the neon tubes"
                title="Trigger power surge"
              >
                <img id="wax-seal" src={worldCfg.sealSrc} alt="" draggable={false} />
              </button>
            )}
            {theme !== 'plane' && theme !== 'neon' && theme !== 'blueprint' && theme !== 'chalkboard' && (
              <img
                id="wax-seal"
                className={`seal-prop seal-prop--${theme}`}
                src={worldCfg.sealSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
              />
            )}
          </div>
          <div className="contact-links reveal-item" data-reveal-group="contact">
            <a href={MAIL_HREF}>{ME.email}</a>
            <a href={ME.whatsapp} target="_blank" rel="noopener noreferrer">
              whatsapp
            </a>
            <a href={ME.instagram} target="_blank" rel="noopener noreferrer">
              {ME.instagramHandle}
            </a>
            <a href={ME.linkedin} target="_blank" rel="noopener noreferrer">
              linkedin
            </a>
            <Link to="/resume">résumé</Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
