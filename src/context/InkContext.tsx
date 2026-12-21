import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { POINTS } from '../data/portfolio';
import { WORLD_ORDER, WORLDS, type WorldTheme } from '../data/themes';
import { arcLiftPoint, easeInOut } from '../lib/inkMath';
import { playBottleDip, playCapClick } from '../lib/inkAudio';

export interface PenState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  lift: number;
  tlift: number;
  tilt: number;
  visible: boolean;
  prevTx: number;
}

interface DipAnim {
  started: number;
  startPt: { x: number; y: number };
  returnPt: { x: number; y: number };
  mouthX: number;
  mouthY: number;
  nextIdx: number;
  switched: boolean;
}

interface InkContextValue {
  theme: WorldTheme;
  setTheme: (t: WorldTheme) => void;
  cycleTheme: () => void;
  inkIndex: number;
  ink: string;
  inkName: string;
  reducedMotion: boolean;
  navVisible: boolean;
  setNavVisible: (v: boolean) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  penCapped: boolean;
  togglePenCap: () => void;
  notesMode: boolean;
  toggleNotesMode: () => void;
  penStateRef: React.MutableRefObject<PenState>;
  inkRef: React.MutableRefObject<string>;
  themeRef: React.MutableRefObject<WorldTheme>;
  soundRef: React.MutableRefObject<boolean>;
  dipActiveRef: React.MutableRefObject<boolean>;
  switchPulseRef: React.MutableRefObject<number>;
  bottleImgRef: React.MutableRefObject<HTMLImageElement | null>;
  bottleRippleRef: React.MutableRefObject<SVGEllipseElement | null>;
  setInkByIndex: (idx: number) => void;
  triggerBottleDip: () => void;
  registerPenRefs: (
    wrap: HTMLDivElement | null,
    img: HTMLImageElement | null,
    drop: HTMLDivElement | null
  ) => void;
}

const InkContext = createContext<InkContextValue | null>(null);

function loadInitialTheme(): WorldTheme {
  try {
    const raw = localStorage.getItem('ink_portfolio_theme') as WorldTheme | null;
    if (raw && WORLD_ORDER.includes(raw)) return raw;
  } catch {
    // Ignore storage errors
  }
  return 'notebook';
}

function loadInitialInkIndex(): number {
  try {
    const raw = localStorage.getItem('ink_portfolio_color_idx');
    if (raw !== null) {
      const idx = parseInt(raw, 10);
      if (!Number.isNaN(idx) && idx >= 0 && idx < 4) return idx;
    }
  } catch {
    // Ignore storage errors
  }
  return 0;
}

export function InkProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<WorldTheme>(loadInitialTheme);
  const [inkIndex, setInkIndex] = useState<number>(loadInitialInkIndex);
  const [navVisible, setNavVisible] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [penCapped, setPenCapped] = useState(false);
  const [notesMode, setNotesMode] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const worldCfg = WORLDS[theme];
  const safeIdx = inkIndex % worldCfg.palette.length;
  const ink = worldCfg.palette[safeIdx].hex;
  const inkName = worldCfg.palette[safeIdx].name;

  const inkRef = useRef(ink);
  inkRef.current = ink;
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const cappedRef = useRef(penCapped);
  cappedRef.current = penCapped;

  const penWrapRef = useRef<HTMLDivElement | null>(null);
  const penImgRef = useRef<HTMLImageElement | null>(null);
  const inkDropRef = useRef<HTMLDivElement | null>(null);
  const bottleImgRef = useRef<HTMLImageElement | null>(null);
  const bottleRippleRef = useRef<SVGEllipseElement | null>(null);
  const dipAnimRef = useRef<DipAnim | null>(null);
  const dipActiveRef = useRef(false);
  const switchPulseRef = useRef(0);

  const penStateRef = useRef<PenState>({
    x: typeof window !== 'undefined' ? window.innerWidth + 140 : 1200,
    y: 120,
    tx: typeof window !== 'undefined' ? window.innerWidth + 140 : 1200,
    ty: 120,
    lift: 1,
    tlift: 1,
    tilt: 0,
    visible: false,
    prevTx: typeof window !== 'undefined' ? window.innerWidth + 140 : 1200,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ink_portfolio_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--ink', ink);
    try {
      localStorage.setItem('ink_portfolio_color_idx', String(inkIndex));
    } catch {
      // Ignore storage errors
    }
  }, [ink, inkIndex]);

  const setTheme = useCallback((next: WorldTheme) => {
    setThemeState(next);
    setInkIndex(0);
    playCapClick(soundRef.current);
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = WORLD_ORDER[(WORLD_ORDER.indexOf(prev) + 1) % WORLD_ORDER.length];
      playCapClick(soundRef.current);
      return next;
    });
    setInkIndex(0);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playCapClick(true);
      return next;
    });
  }, []);

  const togglePenCap = useCallback(() => {
    setPenCapped((prev) => {
      playCapClick(soundRef.current);
      return !prev;
    });
  }, []);

  const toggleNotesMode = useCallback(() => {
    setNotesMode((prev) => {
      playCapClick(soundRef.current);
      return !prev;
    });
  }, []);

  const registerPenRefs = useCallback(
    (wrap: HTMLDivElement | null, img: HTMLImageElement | null, drop: HTMLDivElement | null) => {
      penWrapRef.current = wrap;
      penImgRef.current = img;
      inkDropRef.current = drop;
    },
    []
  );

  const setInkByIndex = useCallback((idx: number) => {
    const palLen = WORLDS[themeRef.current].palette.length;
    setInkIndex(((idx % palLen) + palLen) % palLen);
    switchPulseRef.current = performance.now();
    playBottleDip(soundRef.current, themeRef.current);
  }, []);

  const triggerBottleDip = useCallback(() => {
    const curT = themeRef.current;
    const palLen = WORLDS[curT].palette.length;
    if (reducedMotion || penCapped || curT === 'thread' || curT === 'neon' || curT === 'plane' || curT === 'lantern' || !bottleImgRef.current) {
      setInkIndex((prev) => (prev + 1) % palLen);
      switchPulseRef.current = performance.now();
      playBottleDip(soundRef.current, curT);
      return;
    }
    if (dipAnimRef.current) return;
    const br = bottleImgRef.current.getBoundingClientRect();
    const mouthX = br.left + (POINTS.bottle.mouth.cx / POINTS.bottle.width) * br.width;
    const mouthY = br.top + (POINTS.bottle.mouth.cy / POINTS.bottle.height) * br.height;
    const ps = penStateRef.current;

    dipActiveRef.current = true;
    dipAnimRef.current = {
      started: performance.now(),
      startPt: { x: ps.x, y: ps.y },
      returnPt: { x: ps.tx, y: ps.ty },
      mouthX,
      mouthY,
      nextIdx: (inkIndex + 1) % palLen,
      switched: false,
    };
  }, [inkIndex, penCapped, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    let lastX = -9999;
    let lastY = -9999;
    let lastLift = -1;
    let lastTilt = -999;
    let lastVis = false;
    let lastTheme: WorldTheme = themeRef.current;
    let planeAngle = 56;
    let planeBank = 0;
    let planeVx = 0;
    let planeVy = 0;
    let prevPosX = penStateRef.current.x;
    let prevPosY = penStateRef.current.y;

    const tick = (now: number) => {
      const ps = penStateRef.current;
      const dip = dipAnimRef.current;
      const ripple = bottleRippleRef.current;
      const drop = inkDropRef.current;
      const curTheme = themeRef.current;
      const pts = WORLDS[curTheme].defaultPoints;

      if (dip) {
        const t = (now - dip.started) / 1000;
        const { startPt, returnPt, mouthX, mouthY, nextIdx } = dip;

        if (t < 0.36) {
          const pt = arcLiftPoint(startPt, { x: mouthX, y: mouthY - 26 }, t / 0.36, 40);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
          ps.visible = true;
        } else if (t < 0.56) {
          const p = (t - 0.36) / 0.2;
          ps.tx = mouthX;
          ps.ty = mouthY - 26 + 34 * easeInOut(p);
          ps.tlift = 1 - p * 0.8;
        } else if (t < 0.72) {
          if (!dip.switched) {
            dip.switched = true;
            setInkIndex(nextIdx);
            playBottleDip(soundRef.current, curTheme);
          }
          const rp = (t - 0.56) / 0.36;
          if (ripple) {
            ripple.setAttribute('rx', String(6 + rp * 40));
            ripple.setAttribute('ry', String(2 + rp * 11));
            ripple.setAttribute('opacity', String(Math.max(0, 0.8 * (1 - rp))));
          }
          ps.tx = mouthX;
          ps.ty = mouthY + 8;
          ps.tlift = 0.15;
        } else if (t < 0.94) {
          const p = (t - 0.72) / 0.22;
          const rp = Math.min(1, (t - 0.56) / 0.36);
          if (ripple) {
            ripple.setAttribute('rx', String(6 + rp * 40));
            ripple.setAttribute('ry', String(2 + rp * 11));
            ripple.setAttribute('opacity', String(Math.max(0, 0.8 * (1 - rp))));
          }
          ps.tx = mouthX;
          ps.ty = mouthY + 8 - 34 * easeInOut(p);
          ps.tlift = 0.15 + p * 0.85;
          if (drop) {
            drop.style.background = inkRef.current;
            drop.style.opacity = String(Math.max(0, 1 - p * 1.1));
            drop.style.transform = `translate3d(${mouthX - 4.5}px,${ps.ty + 6 + p * 26}px,0)`;
          }
        } else if (t < 1.32) {
          if (ripple) ripple.setAttribute('opacity', '0');
          if (drop) drop.style.opacity = '0';
          const pt = arcLiftPoint({ x: mouthX, y: mouthY - 26 }, returnPt, (t - 0.94) / 0.38, 36);
          ps.tx = pt.x;
          ps.ty = pt.y;
          ps.tlift = 1;
        } else {
          if (ripple) ripple.setAttribute('opacity', '0');
          if (drop) drop.style.opacity = '0';
          dipAnimRef.current = null;
          dipActiveRef.current = false;
        }
      }

      const wrap = penWrapRef.current;
      const img = penImgRef.current;
      if (wrap && img) {
        const posLerp = curTheme === 'plane' ? 0.22 : 0.55;
        ps.x += (ps.tx - ps.x) * posLerp;
        ps.y += (ps.ty - ps.y) * posLerp;
        ps.lift += (ps.tlift - ps.lift) * (curTheme === 'plane' ? 0.14 : 0.24);

        const vx = ps.tx - ps.prevTx;
        ps.prevTx = ps.tx;
        const targetTilt = Math.max(-9, Math.min(9, vx * 0.35));
        ps.tilt += (targetTilt - ps.tilt) * 0.25;

        const themeChanged = curTheme !== lastTheme;
        const moved =
          themeChanged ||
          Math.abs(ps.x - lastX) > 0.08 ||
          Math.abs(ps.y - lastY) > 0.08 ||
          Math.abs(ps.tilt - lastTilt) > 0.08;
        const liftChanged = themeChanged || Math.abs(ps.lift - lastLift) > 0.008;
        const isDark = curTheme === 'blueprint' || curTheme === 'chalkboard' || curTheme === 'neon' || curTheme === 'lantern';
        const visNow = ps.visible && !cappedRef.current && curTheme !== 'lantern';

        if (curTheme === 'plane') {
          if (themeChanged) {
            planeVx = 0;
            planeVy = 0;
            prevPosX = ps.x;
            prevPosY = ps.y;
          }
          const rawDx = ps.x - prevPosX;
          const rawDy = ps.y - prevPosY;
          prevPosX = ps.x;
          prevPosY = ps.y;

          // Low-pass filter velocity so glider ignores micro-jitters & mouse noise
          planeVx = planeVx * 0.78 + rawDx * 0.22;
          planeVy = planeVy * 0.78 + rawDy * 0.22;
          const spd = Math.hypot(planeVx, planeVy);

          // Hold poised angle when gliding slowly or resting — never spin on tiny deltas
          let targetAngle = planeAngle;
          if (spd > 1.6) {
            targetAngle = (Math.atan2(planeVy, planeVx) * 180) / Math.PI + 90;
          }
          const diff = ((targetAngle - planeAngle + 540) % 360) - 180;
          planeAngle += diff * 0.095;

          // Gentle aerodynamic roll capped at ±16 deg (never collapses plane horizontally)
          const targetBank = Math.max(-16, Math.min(16, diff * 0.6));
          planeBank += (targetBank - planeBank) * 0.1;

          const vw = window.innerWidth;
          const tw =
            vw <= 640
              ? WORLDS.plane.toolWidth.phone
              : vw <= 1024
                ? WORLDS.plane.toolWidth.tablet
                : WORLDS.plane.toolWidth.desktop;
          const th = tw * (pts.height / pts.width);
          const tipX = (pts.nibTip.x / pts.width) * tw;
          const tipY = (pts.nibTip.y / pts.height) * th;

          // Continuous calm air-float (zero abrupt on/off snap)
          const glideBob = Math.sin(now * 0.0024) * 2.2;
          const liftScale = 1 + ps.lift * 0.08;
          const sincePulse = (now - switchPulseRef.current) / 1000;
          const refoldX =
            sincePulse >= 0 && sincePulse < 0.48
              ? Math.max(0.22, Math.abs(Math.cos((sincePulse / 0.48) * Math.PI)))
              : 1;
          const liftPx = ps.lift * 12 + glideBob;
          wrap.style.transformOrigin = `${tipX.toFixed(1)}px ${tipY.toFixed(1)}px`;
          wrap.style.transform = `translate3d(${(ps.x - tipX).toFixed(2)}px,${(ps.y - tipY - liftPx).toFixed(2)}px,0) perspective(900px) rotate(${planeAngle.toFixed(2)}deg) rotateY(${planeBank.toFixed(2)}deg) scale(${(liftScale * refoldX).toFixed(3)}, ${liftScale.toFixed(3)})`;
          const bright = 0.96 + (planeBank / 16) * 0.05;
          const sx = 6 + ps.lift * 12;
          const sy = 8 + ps.lift * 14;
          const blur = 3 + ps.lift * 6;
          const alpha = 0.24 - ps.lift * 0.09;
          img.style.filter = `brightness(${bright.toFixed(2)}) drop-shadow(${sx.toFixed(1)}px ${sy.toFixed(1)}px ${blur.toFixed(1)}px rgba(20,30,52,${alpha.toFixed(2)}))`;
          lastTheme = curTheme;
          lastX = ps.x;
          lastY = ps.y;
        } else if (moved || liftChanged) {
          prevPosX = ps.x;
          prevPosY = ps.y;
          const vw = window.innerWidth;
          const tw =
            vw <= 640
              ? WORLDS[curTheme].toolWidth.phone
              : vw <= 1024
                ? WORLDS[curTheme].toolWidth.tablet
                : WORLDS[curTheme].toolWidth.desktop;
          const th = tw * (pts.height / pts.width);
          const tipX = (pts.nibTip.x / pts.width) * tw;
          const tipY = (pts.nibTip.y / pts.height) * th;
          const isSewingDive = curTheme === 'thread' && ps.tlift < 0.25;
          const diveFactor = isSewingDive ? 0.5 + 0.5 * Math.sin(now * 0.022) : 1;
          const liftPx = isSewingDive ? diveFactor * 4 : ps.lift * 12;
          const scale = isSewingDive ? 0.90 + diveFactor * 0.08 : 1 + ps.lift * 0.04;
          wrap.style.transformOrigin = `${tipX.toFixed(1)}px ${tipY.toFixed(1)}px`;
          wrap.style.transform = `translate3d(${(ps.x - tipX).toFixed(2)}px,${(ps.y - tipY - liftPx).toFixed(2)}px,0) rotate(${ps.tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          lastX = ps.x;
          lastY = ps.y;
          lastTilt = ps.tilt;
          lastTheme = curTheme;
        }
        if (curTheme !== 'plane' && liftChanged) {
          const sx = 2 + ps.lift * 9;
          const sy = 4 + ps.lift * 15;
          const blur = 3 + ps.lift * 12;
          const alpha = (isDark ? 0.56 : 0.34) - ps.lift * (isDark ? 0.2 : 0.16);
          const warm = curTheme === 'neon' && ps.tlift < 0.35 ? ' drop-shadow(-4px 6px 14px rgba(255,160,80,0.45))' : '';
          img.style.filter = `drop-shadow(${sx.toFixed(1)}px ${sy.toFixed(1)}px ${blur.toFixed(1)}px rgba(0,0,0,${alpha.toFixed(2)}))${warm}`;
          lastLift = ps.lift;
        }
        if (visNow !== lastVis || wrap.classList.contains('is-visible') !== visNow) {
          wrap.classList.toggle('is-visible', visNow);
          lastVis = visNow;
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  return (
    <InkContext.Provider
      value={{
        theme,
        setTheme,
        cycleTheme,
        inkIndex: safeIdx,
        ink,
        inkName,
        reducedMotion,
        navVisible,
        setNavVisible,
        soundEnabled,
        toggleSound,
        penCapped,
        togglePenCap,
        notesMode,
        toggleNotesMode,
        penStateRef,
        inkRef,
        themeRef,
        soundRef,
        dipActiveRef,
        switchPulseRef,
        bottleImgRef,
        bottleRippleRef,
        setInkByIndex,
        triggerBottleDip,
        registerPenRefs,
      }}
    >
      {children}
    </InkContext.Provider>
  );
}

export function useInk(): InkContextValue {
  const ctx = useContext(InkContext);
  if (!ctx) throw new Error('useInk must be used inside InkProvider');
  return ctx;
}
