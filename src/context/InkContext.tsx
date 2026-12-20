import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { INK_PALETTE, POINTS } from '../data/portfolio';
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
  soundRef: React.MutableRefObject<boolean>;
  dipActiveRef: React.MutableRefObject<boolean>;
  bottleImgRef: React.MutableRefObject<HTMLImageElement | null>;
  bottleRippleRef: React.MutableRefObject<SVGEllipseElement | null>;
  triggerBottleDip: () => void;
  registerPenRefs: (
    wrap: HTMLDivElement | null,
    img: HTMLImageElement | null,
    drop: HTMLDivElement | null
  ) => void;
}

const InkContext = createContext<InkContextValue | null>(null);

function loadInitialInkIndex(): number {
  try {
    const raw = localStorage.getItem('ink_portfolio_color_idx');
    if (raw !== null) {
      const idx = parseInt(raw, 10);
      if (!Number.isNaN(idx) && idx >= 0 && idx < INK_PALETTE.length) return idx;
    }
  } catch {
    // Ignore storage errors
  }
  return 0;
}

export function InkProvider({ children }: { children: React.ReactNode }) {
  const [inkIndex, setInkIndex] = useState<number>(loadInitialInkIndex);
  const [navVisible, setNavVisible] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [penCapped, setPenCapped] = useState(false);
  const [notesMode, setNotesMode] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ink = INK_PALETTE[inkIndex].hex;
  const inkName = INK_PALETTE[inkIndex].name;
  const inkRef = useRef(ink);
  inkRef.current = ink;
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
    document.documentElement.style.setProperty('--ink', ink);
    try {
      localStorage.setItem('ink_portfolio_color_idx', String(inkIndex));
    } catch {
      // Ignore storage errors
    }
  }, [ink, inkIndex]);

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

  const triggerBottleDip = useCallback(() => {
    if (reducedMotion || penCapped || !bottleImgRef.current) {
      setInkIndex((prev) => (prev + 1) % INK_PALETTE.length);
      playBottleDip(soundRef.current);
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
      nextIdx: (inkIndex + 1) % INK_PALETTE.length,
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
    let cachedW = 175;
    let cachedH = 177;

    const refreshPenSize = () => {
      const img = penImgRef.current;
      if (!img) return;
      cachedW = img.offsetWidth || 175;
      cachedH = img.offsetHeight || cachedW * (POINTS.pen.height / POINTS.pen.width);
    };
    window.addEventListener('resize', refreshPenSize);

    const tick = (now: number) => {
      const ps = penStateRef.current;
      const dip = dipAnimRef.current;
      const ripple = bottleRippleRef.current;
      const drop = inkDropRef.current;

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
            playBottleDip(soundRef.current);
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
        ps.x += (ps.tx - ps.x) * 0.55;
        ps.y += (ps.ty - ps.y) * 0.55;
        ps.lift += (ps.tlift - ps.lift) * 0.24;

        const vx = ps.tx - ps.prevTx;
        ps.prevTx = ps.tx;
        const targetTilt = Math.max(-9, Math.min(9, vx * 0.35));
        ps.tilt += (targetTilt - ps.tilt) * 0.25;

        const moved = Math.abs(ps.x - lastX) > 0.08 || Math.abs(ps.y - lastY) > 0.08 || Math.abs(ps.tilt - lastTilt) > 0.08;
        const liftChanged = Math.abs(ps.lift - lastLift) > 0.008;
        const visNow = ps.visible && !cappedRef.current;

        if (moved || liftChanged) {
          if (cachedW <= 0) refreshPenSize();
          const tipX = (POINTS.pen.nibTip.x / POINTS.pen.width) * cachedW;
          const tipY = (POINTS.pen.nibTip.y / POINTS.pen.height) * cachedH;
          const liftPx = ps.lift * 12;
          const scale = 1 + ps.lift * 0.04;
          wrap.style.transformOrigin = `${tipX.toFixed(1)}px ${tipY.toFixed(1)}px`;
          wrap.style.transform = `translate3d(${(ps.x - tipX).toFixed(2)}px,${(ps.y - tipY - liftPx).toFixed(2)}px,0) rotate(${ps.tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          lastX = ps.x;
          lastY = ps.y;
          lastTilt = ps.tilt;
        }
        if (liftChanged) {
          const sx = 2 + ps.lift * 9;
          const sy = 4 + ps.lift * 15;
          const blur = 3 + ps.lift * 12;
          const alpha = 0.34 - ps.lift * 0.16;
          img.style.filter = `drop-shadow(${sx.toFixed(1)}px ${sy.toFixed(1)}px ${blur.toFixed(1)}px rgba(22,22,26,${alpha.toFixed(2)}))`;
          lastLift = ps.lift;
        }
        if (visNow !== lastVis) {
          wrap.classList.toggle('is-visible', visNow);
          lastVis = visNow;
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', refreshPenSize);
    };
  }, [reducedMotion]);

  return (
    <InkContext.Provider
      value={{
        inkIndex,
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
        soundRef,
        dipActiveRef,
        bottleImgRef,
        bottleRippleRef,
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
