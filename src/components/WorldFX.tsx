import { useEffect, useRef, useState } from 'react';
import { WORLD_PROPS, WORLDS } from '../data/themes';
import { useInk } from '../context/InkContext';
import { playCapClick } from '../lib/inkAudio';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  col: string;
}

interface RopeNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
}

export function PlaneSkyBackdrop() {
  const cloudPathWide =
    'M26 78 C12 78 4 68 8 56 C10 47 19 42 28 43 C32 28 47 18 64 20 C76 22 86 29 90 38 C98 30 112 28 124 34 C135 20 158 20 168 35 C180 34 194 42 195 55 C206 58 212 70 202 78 Z';
  const cloudPathSoft =
    'M20 62 C9 62 3 53 7 44 C10 37 17 34 25 35 C29 21 43 12 58 14 C71 16 80 25 83 34 C93 30 107 32 114 41 C124 38 138 44 139 54 C146 57 148 62 138 62 Z';
  const sunRays = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const x1 = 90 + Math.cos(a) * 52;
    const y1 = 90 + Math.sin(a) * 52;
    const x2 = 90 + Math.cos(a) * 76;
    const y2 = 90 + Math.sin(a) * 76;
    return <line key={i} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={x2.toFixed(1)} y2={y2.toFixed(1)} />;
  });
  return (
    <div className="plane-sky-backdrop" aria-hidden="true">
      {/* Layered cut-paper mustard sunburst */}
      <div className="paper-sun-wrap">
        <svg className="paper-sun-svg" viewBox="0 0 180 180">
          <g className="paper-sun-rays" stroke="#e4a022" strokeWidth="14" strokeLinecap="round">
            {sunRays}
          </g>
          <circle cx="93" cy="94" r="54" fill="rgba(22,42,68,0.16)" />
          <circle cx="90" cy="90" r="54" fill="#e9a326" />
          <circle cx="90" cy="90" r="43" fill="#f5bc42" />
          <circle cx="88" cy="87" r="30" fill="#ffd978" />
        </svg>
      </div>

      {/* Multi-layer scalloped cut-paper clouds */}
      <svg className="paper-cloud paper-cloud--1" viewBox="0 0 212 86">
        <path d={cloudPathWide} transform="translate(4 5)" fill="rgba(22,42,68,0.18)" />
        <path d={cloudPathWide} fill="#fffdf8" />
        <path d="M22 68 Q106 76 196 68 L200 78 L26 78 Z" fill="#e6f0f6" opacity="0.72" />
      </svg>
      <svg className="paper-cloud paper-cloud--2" viewBox="0 0 152 68">
        <path d={cloudPathSoft} transform="translate(3 4)" fill="rgba(22,42,68,0.16)" />
        <path d={cloudPathSoft} fill="#fdfaf2" />
        <path d="M18 54 Q78 60 136 54 L138 62 L20 62 Z" fill="#dce8f1" opacity="0.68" />
      </svg>
      <svg className="paper-cloud paper-cloud--3" viewBox="0 0 212 86">
        <path d={cloudPathWide} transform="translate(3 4)" fill="rgba(22,42,68,0.14)" />
        <path d={cloudPathWide} fill="#fffdf8" />
      </svg>
      <svg className="paper-cloud paper-cloud--4" viewBox="0 0 152 68">
        <path d={cloudPathSoft} transform="translate(3 4)" fill="rgba(22,42,68,0.15)" />
        <path d={cloudPathSoft} fill="#fffdf8" />
      </svg>

      {/* Scalloped cut-paper bottom horizon edge */}
      <svg className="plane-sky-edge" viewBox="0 0 1440 72" preserveAspectRatio="none">
        <path
          d="M0 72 L0 44 C38 44 58 20 96 20 C134 20 154 44 192 44 C228 44 252 14 294 14 C336 14 360 46 398 46 C432 46 456 24 494 24 C532 24 556 48 594 48 C634 48 660 18 704 18 C748 18 776 46 816 46 C856 46 882 22 924 22 C966 22 992 48 1034 48 C1074 48 1102 16 1146 16 C1190 16 1218 44 1258 44 C1298 44 1324 24 1364 24 C1400 24 1420 40 1440 40 L1440 72 Z"
          fill="#f4efe6"
        />
        <path
          d="M0 44 C38 44 58 20 96 20 C134 20 154 44 192 44 C228 44 252 14 294 14 C336 14 360 46 398 46 C432 46 456 24 494 24 C532 24 556 48 594 48 C634 48 660 18 704 18 C748 18 776 46 816 46 C856 46 882 22 924 22 C966 22 992 48 1034 48 C1074 48 1102 16 1146 16 C1190 16 1218 44 1258 44 C1298 44 1324 24 1364 24 C1400 24 1420 40 1440 40"
          fill="none"
          stroke="rgba(22,42,68,0.12)"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

/**
 * Per-world living animation & physics layer:
 *  - thread:     16-node Verlet dangling thread tail pinned to needle eye
 *  - neon:       flickering torch flame + gravity sparks + wall light + arcing transformer
 *  - plane:      mustard paper sun + 3 parallax scalloped cloud layers
 *  - lantern:    starfield + pine silhouettes + drifting mist + Euler pendulum brass lantern + matchbox
 *  - blueprint:  sliding CAD T-square hairlines & rotating compass reticle
 *  - chalkboard: falling chalk-dust particle emitter + wooden chalk tray
 *  - dossier:    punch-hole rail + interactive CONFIDENTIAL/DECLASSIFIED stamp toggle
 */
export function WorldFX() {
  const { theme, ink, inkRef, penStateRef, penCapped, reducedMotion, soundRef, switchPulseRef } = useInk();
  const [declassified, setDeclassified] = useState(false);
  const [matchRattle, setMatchRattle] = useState(false);
  const matchFlareRef = useRef(0);

  // Blueprint refs
  const hRuleRef = useRef<HTMLDivElement>(null);
  const vRuleRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);

  // Shared FX canvases
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const threadCanvasRef = useRef<HTMLCanvasElement>(null);
  const neonCanvasRef = useRef<HTMLCanvasElement>(null);
  const arcSvgRef = useRef<SVGPathElement>(null);
  const xfmrImgRef = useRef<HTMLImageElement>(null);
  const lanternCanvasRef = useRef<HTMLCanvasElement>(null);
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const lanternWrapRef = useRef<HTMLDivElement>(null);
  const lanternImgRef = useRef<HTMLImageElement>(null);
  const lanternGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-declassified', String(declassified));
  }, [declassified]);

  /* ---------------- BLUEPRINT T-SQUARE ---------------- */
  useEffect(() => {
    if (theme !== 'blueprint' || reducedMotion) return;
    let raf = 0;
    let lastX = -999;
    let lastY = -999;
    let angle = 0;

    const tick = () => {
      const ps = penStateRef.current;
      const hr = hRuleRef.current;
      const vr = vRuleRef.current;
      const ret = reticleRef.current;
      if (ps.visible && !penCapped) {
        const speed = Math.hypot(ps.x - lastX, ps.y - lastY);
        if (speed > 0.12) {
          angle = (angle + Math.min(8, speed * 0.4)) % 360;
          if (hr) hr.style.transform = `translate3d(0, ${ps.y.toFixed(1)}px, 0)`;
          if (vr) vr.style.transform = `translate3d(${ps.x.toFixed(1)}px, 0, 0)`;
          if (ret) ret.style.transform = `translate3d(${(ps.x - 22).toFixed(1)}px, ${(ps.y - 22).toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
          lastX = ps.x;
          lastY = ps.y;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [theme, penCapped, reducedMotion, penStateRef]);

  /* ---------------- CHALKBOARD DUST ---------------- */
  useEffect(() => {
    if (theme !== 'chalkboard' || reducedMotion) return;
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: DustParticle[] = [];
    let raf = 0;
    let prevX = -999;
    let prevY = -999;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      const ps = penStateRef.current;
      if (ps.visible && !penCapped && ps.tlift < 0.5) {
        const dist = Math.hypot(ps.x - prevX, ps.y - prevY);
        if (dist > 1.8 && prevX > -500 && particles.length < 110) {
          const count = Math.min(3, Math.ceil(dist / 8));
          for (let i = 0; i < count; i++) {
            particles.push({
              x: ps.x + (Math.random() - 0.5) * 6,
              y: ps.y + (Math.random() - 0.5) * 5,
              vx: (Math.random() - 0.5) * 0.9,
              vy: 0.4 + Math.random() * 1.4,
              r: 0.8 + Math.random() * 1.8,
              life: 0,
              maxLife: 28 + Math.random() * 28,
            });
          }
        }
      }
      prevX = ps.x;
      prevY = ps.y;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (particles.length > 0) {
        ctx.fillStyle = inkRef.current;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += 1;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.03;
          p.vx *= 0.97;
          ctx.globalAlpha = (1 - p.life / p.maxLife) * 0.65;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, penCapped, reducedMotion, inkRef, penStateRef]);

  /* ---------------- THREAD: 16-NODE VERLET ROPE ---------------- */
  useEffect(() => {
    if (theme !== 'thread' || reducedMotion) return;
    const canvas = threadCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const N = 16;
    const segLen = 7.2;
    const nodes: RopeNode[] = Array.from({ length: N }, (_, i) => ({
      x: 400 + i * 3,
      y: 200 + i * segLen,
      ox: 400 + i * 3,
      oy: 200 + i * segLen,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const nd = WORLD_PROPS.thread.needle;

    const tick = () => {
      const ps = penStateRef.current;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (ps.visible && !penCapped) {
        const vw = window.innerWidth;
        const tw =
          vw <= 640
            ? WORLDS.thread.toolWidth.phone
            : vw <= 1024
              ? WORLDS.thread.toolWidth.tablet
              : WORLDS.thread.toolWidth.desktop;
        const th = tw * (nd.height / nd.width);
        const tipX = (nd.nibTip.x / nd.width) * tw;
        const tipY = (nd.nibTip.y / nd.height) * th;
        const eyeX = (nd.eye.x / nd.width) * tw;
        const eyeY = (nd.eye.y / nd.height) * th;
        const dx = eyeX - tipX;
        const dy = eyeY - tipY;
        const rad = (ps.tilt * Math.PI) / 180;
        const liftPx = ps.tlift < 0.25 ? 2 : ps.lift * 12;
        const anchorX = ps.x + dx * Math.cos(rad) - dy * Math.sin(rad);
        const anchorY = ps.y - liftPx + dx * Math.sin(rad) + dy * Math.cos(rad);

        // Pin node 0 to needle eye
        nodes[0].x = anchorX;
        nodes[0].y = anchorY;
        nodes[0].ox = anchorX;
        nodes[0].oy = anchorY;

        // If jumped far (e.g. theme swap / scroll jump), re-seat gently
        if (Math.hypot(nodes[1].x - anchorX, nodes[1].y - anchorY) > 160) {
          for (let i = 1; i < N; i++) {
            nodes[i].x = anchorX + i * 2.2;
            nodes[i].y = anchorY + i * segLen;
            nodes[i].ox = nodes[i].x;
            nodes[i].oy = nodes[i].y;
          }
        }

        // Verlet integrate with gentle gravity & air drag
        for (let i = 1; i < N; i++) {
          const n = nodes[i];
          const vx = (n.x - n.ox) * 0.92;
          const vy = (n.y - n.oy) * 0.92;
          n.ox = n.x;
          n.oy = n.y;
          n.x += vx + 0.08;
          n.y += vy + 0.42;
        }

        // 3 constraint relaxation passes
        for (let k = 0; k < 3; k++) {
          nodes[0].x = anchorX;
          nodes[0].y = anchorY;
          for (let i = 0; i < N - 1; i++) {
            const a = nodes[i];
            const b = nodes[i + 1];
            const rx = b.x - a.x;
            const ry = b.y - a.y;
            const d = Math.hypot(rx, ry) || 0.001;
            const diff = (d - segLen) / d;
            if (i === 0) {
              b.x -= rx * diff;
              b.y -= ry * diff;
            } else {
              a.x += rx * diff * 0.5;
              a.y += ry * diff * 0.5;
              b.x -= rx * diff * 0.5;
              b.y -= ry * diff * 0.5;
            }
          }
        }

        // Soft linen shadow
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(nodes[0].x + 1.5, nodes[0].y + 2.5);
        for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x + 1.5, nodes[i].y + 2.5);
        ctx.strokeStyle = 'rgba(40,25,10,0.22)';
        ctx.lineWidth = 3.0;
        ctx.stroke();

        // Thread body
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.strokeStyle = inkRef.current;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Sheen highlight
        ctx.beginPath();
        ctx.moveTo(nodes[0].x - 0.6, nodes[0].y - 0.6);
        for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x - 0.6, nodes[i].y - 0.6);
        ctx.strokeStyle = 'rgba(255,255,255,0.38)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, penCapped, reducedMotion, inkRef, penStateRef]);

  /* ---------------- NEON: FLAME + SPARKS + WALL LIGHT + TRANSFORMER ARC ---------------- */
  useEffect(() => {
    if (theme !== 'neon' || reducedMotion) return;
    const canvas = neonCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparks: Spark[] = [];
    let raf = 0;
    let nextArcAt = performance.now() + 1800;
    let arcOffAt = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const torchMeta = WORLD_PROPS.neon.torch;
    const baseDx = torchMeta.nibTip.x - torchMeta.rear.x;
    const baseDy = torchMeta.nibTip.y - torchMeta.rear.y;
    const baseLen = Math.hypot(baseDx, baseDy) || 1;
    const dirX = baseDx / baseLen;
    const dirY = baseDy / baseLen;

    const tick = (now: number) => {
      const ps = penStateRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);

      // Periodic blue-white arc across transformer ceramic terminals
      if (arcSvgRef.current) {
        if (now > nextArcAt) {
          const t = WORLD_PROPS.neon.transformer.terminals;
          const x1 = t[0].x;
          const y1 = t[0].y;
          const x2 = t[1].x;
          const y2 = t[1].y;
          let d = `M ${x1} ${y1}`;
          for (let i = 1; i <= 5; i++) {
            const p = i / 6;
            const mx = x1 + (x2 - x1) * p;
            const my = y1 + (y2 - y1) * p + (Math.random() - 0.5) * 26 - Math.sin(p * Math.PI) * 14;
            d += ` L ${mx.toFixed(1)} ${my.toFixed(1)}`;
          }
          d += ` L ${x2} ${y2}`;
          arcSvgRef.current.setAttribute('d', d);
          arcSvgRef.current.style.opacity = '1';
          arcOffAt = now + 130;
          nextArcAt = now + 2600 + Math.random() * 3400;
        } else if (arcOffAt && now > arcOffAt) {
          arcSvgRef.current.style.opacity = '0';
          arcOffAt = 0;
        }
      }

      if (ps.visible && !penCapped) {
        const writing = ps.tlift < 0.35;
        const gasHex = inkRef.current;
        const sinceSwitch = (now - switchPulseRef.current) / 1000;
        const rad = (ps.tilt * Math.PI) / 180;
        const fx = dirX * Math.cos(rad) - dirY * Math.sin(rad);
        const fy = dirX * Math.sin(rad) + dirY * Math.cos(rad);
        const tipX = ps.x;
        const tipY = ps.y - ps.lift * 12;

        // 1. Dynamic radial light washing the brick wall around the flame!
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g1 = ctx.createRadialGradient(tipX, tipY, 4, tipX, tipY, writing ? 360 : 210);
        g1.addColorStop(0, `${gasHex}${writing ? '38' : '22'}`);
        g1.addColorStop(1, `${gasHex}00`);
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(tipX, tipY, writing ? 360 : 210, 0, Math.PI * 2);
        ctx.fill();

        const g2 = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, writing ? 115 : 58);
        g2.addColorStop(0, `rgba(255,244,225,${writing ? 0.32 : 0.16})`);
        g2.addColorStop(1, 'rgba(255,244,225,0)');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(tipX, tipY, writing ? 115 : 58, 0, Math.PI * 2);
        ctx.fill();

        // 2. Three-layer flickering teardrop flame pointing along nozzle axis!
        const flLen = (writing ? 32 : 13) * (0.88 + Math.random() * 0.24);
        const flWid = (writing ? 9 : 4.5) * (0.9 + Math.random() * 0.2);
        const ang = Math.atan2(fy, fx);
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.rotate(ang);
        const drawDrop = (len: number, wid: number, col: string) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
          ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
          ctx.fill();
        };
        drawDrop(flLen, flWid, sinceSwitch < 0.45 ? gasHex : 'rgba(255,140,40,0.88)');
        drawDrop(flLen * 0.72, flWid * 0.65, 'rgba(255,240,175,0.92)');
        drawDrop(flLen * 0.42, flWid * 0.4, 'rgba(111,183,255,0.95)');
        ctx.restore();

        // 3. Emit hot sparks while writing
        if (writing && sparks.length < 75) {
          for (let i = 0; i < 2; i++) {
            sparks.push({
              x: tipX,
              y: tipY,
              vx: (Math.random() - 0.5) * 1.8,
              vy: -0.6 - Math.random() * 1.4,
              life: 0,
              maxLife: 24 + Math.random() * 18,
              col: i === 0 ? '#ffb566' : gasHex,
            });
          }
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life++;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.06;
          ctx.globalAlpha = 1 - sp.life / sp.maxLife;
          ctx.fillStyle = sp.col;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, penCapped, reducedMotion, inkRef, penStateRef, switchPulseRef]);

  /* ---------------- LANTERN: TWINKLING STARS ---------------- */
  useEffect(() => {
    if (theme !== 'lantern') return;
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.85,
      r: 0.45 + Math.random() * 1.05,
      phase: Math.random() * Math.PI * 2,
      spd: 0.0008 + Math.random() * 0.0018,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf = 0;
    const tick = (now: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);
      ctx.fillStyle = '#fff9eb';
      stars.forEach((s) => {
        const a = reducedMotion ? 0.65 : 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(now * s.spd + s.phase));
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(s.x * vw, s.y * vh, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!reducedMotion) raf = requestAnimationFrame(tick);
    };
    tick(0);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, reducedMotion]);

  /* ---------------- LANTERN: WISP + CHAIN + EULER PENDULUM + WORLD LIGHT ---------------- */
  useEffect(() => {
    if (theme !== 'lantern' || reducedMotion) return;
    const canvas = lanternCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let theta = 0;
    let omega = 0;
    let prevWx = penStateRef.current.x;
    let prevVx = 0;
    const sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const lanMeta = WORLD_PROPS.lantern.lantern;
    let raf = 0;

    const tick = (now: number) => {
      const ps = penStateRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);

      const showLantern = ps.visible && !penCapped;
      const wrap = lanternWrapRef.current;
      if (wrap) wrap.style.opacity = showLantern ? '1' : '0';

      if (showLantern) {
        const L = vw <= 640 ? 58 : vw <= 1024 ? 72 : 86;
        const lanW = vw <= 640 ? 56 : vw <= 1024 ? 66 : 78;
        const lanH = lanW * (lanMeta.height / lanMeta.width);
        const wx = ps.x;
        const wy = ps.y;
        const vx = wx - prevWx;
        const ax = Math.max(-28, Math.min(28, vx - prevVx));
        prevWx = wx;
        prevVx = vx;

        // Semi-implicit Euler pendulum around the carrying ring!
        const alphaAng = -(0.52 / L) * Math.sin(theta) * 4.5 - 0.055 * omega - (ax / L) * Math.cos(theta) * 0.8;
        omega += alphaAng;
        theta = Math.max(-0.68, Math.min(0.68, theta + omega));

        const ringX = wx + Math.sin(theta) * L;
        const ringY = wy + Math.cos(theta) * L;

        // Position brass lantern so measured ring sits dead on chain end
        const pivX = (lanMeta.ring.x / lanMeta.width) * lanW;
        const pivY = (lanMeta.ring.y / lanMeta.height) * lanH;
        const deg = (-theta * 180) / Math.PI;
        if (wrap) {
          wrap.style.width = `${lanW}px`;
          wrap.style.height = `${lanH}px`;
          wrap.style.transformOrigin = `${pivX.toFixed(1)}px ${pivY.toFixed(1)}px`;
          wrap.style.transform = `translate3d(${(ringX - pivX).toFixed(1)}px, ${(ringY - pivY).toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg)`;
        }

        // Globe light position rotated with lantern
        const gxLocal = (lanMeta.globe.cx / lanMeta.width) * lanW - pivX;
        const gyLocal = (lanMeta.globe.cy / lanMeta.height) * lanH - pivY;
        const rad = (-theta);
        const lightX = ringX + gxLocal * Math.cos(rad) - gyLocal * Math.sin(rad);
        const lightY = ringY + gxLocal * Math.sin(rad) + gyLocal * Math.cos(rad);
        const col = inkRef.current;

        // Matchbox relight flicker
        const sinceMatch = (now - matchFlareRef.current) / 1000;
        const matchDip =
          sinceMatch >= 0 && sinceMatch < 0.75 ? 0.55 + 0.45 * Math.abs(Math.sin(sinceMatch * 18)) : 1;
        const flicker = (0.96 + 0.04 * Math.sin(now * 0.031)) * matchDip;

        if (lanternGlowRef.current) {
          lanternGlowRef.current.style.background = `radial-gradient(circle, rgba(255,250,235,0.92) 0%, ${col}cc 38%, transparent 72%)`;
          lanternGlowRef.current.style.opacity = String(flicker);
        }

        // Brass chain connecting wisp -> lantern ring
        ctx.strokeStyle = 'rgba(196,158,98,0.72)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(ringX, ringY);
        ctx.stroke();

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // World lantern light wash
        const pageR = Math.max(240, vh * 0.44);
        const gWorld = ctx.createRadialGradient(lightX, lightY, 6, lightX, lightY, pageR);
        gWorld.addColorStop(0, `${col}${ps.tlift < 0.4 ? '2e' : '22'}`);
        gWorld.addColorStop(1, `${col}00`);
        ctx.fillStyle = gWorld;
        ctx.beginPath();
        ctx.arc(lightX, lightY, pageR, 0, Math.PI * 2);
        ctx.fill();

        // Tight bloom on lantern glass
        const gLan = ctx.createRadialGradient(lightX, lightY, 2, lightX, lightY, 120 * flicker);
        gLan.addColorStop(0, `${col}66`);
        gLan.addColorStop(1, `${col}00`);
        ctx.fillStyle = gLan;
        ctx.beginPath();
        ctx.arc(lightX, lightY, 120 * flicker, 0, Math.PI * 2);
        ctx.fill();

        // Wisp orb
        const wr = ps.tlift < 0.4 ? 18 : 11;
        const gWisp = ctx.createRadialGradient(wx, wy, 1, wx, wy, wr);
        gWisp.addColorStop(0, 'rgba(255,255,244,0.98)');
        gWisp.addColorStop(0.35, `${col}cc`);
        gWisp.addColorStop(1, `${col}00`);
        ctx.fillStyle = gWisp;
        ctx.beginPath();
        ctx.arc(wx, wy, wr, 0, Math.PI * 2);
        ctx.fill();

        // Sparkle trail while writing
        if (ps.tlift < 0.45 && sparks.length < 70) {
          sparks.push({
            x: wx + (Math.random() - 0.5) * 8,
            y: wy + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.55,
            vy: -0.35 - Math.random() * 0.65,
            life: 0,
            maxLife: 45 + Math.random() * 35,
            col,
          });
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.life++;
          if (sp.life >= sp.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx;
          sp.y += sp.vy;
          ctx.globalAlpha = (1 - sp.life / sp.maxLife) * 0.85;
          ctx.fillStyle = sp.col;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, penCapped, reducedMotion, inkRef, penStateRef]);

  const strikeMatch = () => {
    matchFlareRef.current = performance.now();
    setMatchRattle(true);
    playCapClick(soundRef.current);
    window.setTimeout(() => setMatchRattle(false), 420);
  };

  if (theme === 'thread') {
    return (
      <div className="world-fx world-fx--thread" aria-hidden="true">
        <canvas className="world-fx-canvas" ref={threadCanvasRef} />
      </div>
    );
  }

  if (theme === 'neon') {
    const xf = WORLD_PROPS.neon.transformer;
    return (
      <div className="world-fx world-fx--neon" aria-hidden="true">
        <canvas className="world-fx-canvas" ref={neonCanvasRef} />
        <div className="neon-transformer-wrap">
          <img ref={xfmrImgRef} src="/assets/props/transformer.png" alt="" draggable={false} />
          <svg className="neon-arc-svg" viewBox={`0 0 ${xf.width} ${xf.height}`}>
            <path ref={arcSvgRef} fill="none" stroke="#c8ecff" strokeWidth="3.5" strokeLinecap="round" opacity="0" />
          </svg>
        </div>
      </div>
    );
  }

  if (theme === 'plane') {
    // Rendered inside Hero directly via <PlaneSkyBackdrop /> so clouds/sun/edge sit inside the blue sky.
    return null;
  }

  if (theme === 'lantern') {
    const lan = WORLD_PROPS.lantern.lantern;
    return (
      <div className="world-fx world-fx--lantern">
        <canvas className="star-canvas" ref={starCanvasRef} aria-hidden="true" />
        <div className="mist-blob mist-blob--1" aria-hidden="true" />
        <div className="mist-blob mist-blob--2" aria-hidden="true" />
        <svg className="pine-silhouettes" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 160 L0 120 L30 70 L55 110 L90 52 L120 105 L165 65 L205 118 L245 55 L290 112 L340 60 L385 108 L440 72 L490 118 L545 50 L595 108 L650 75 L705 120 L760 55 L810 112 L860 66 L915 114 L965 52 L1020 106 L1075 68 L1130 116 L1190 58 L1245 108 L1305 64 L1360 112 L1410 68 L1440 106 L1440 160 Z"
            fill="#070a12"
            opacity="0.72"
          />
          <path
            d="M0 160 L0 132 L45 86 L82 126 L130 74 L172 124 L230 82 L278 132 L332 76 L378 128 L435 88 L485 130 L555 72 L610 126 L680 90 L735 134 L800 78 L860 128 L930 86 L995 130 L1060 76 L1125 128 L1195 88 L1260 130 L1325 80 L1385 126 L1440 94 L1440 160 Z"
            fill="#03050a"
            opacity="0.95"
          />
        </svg>
        <canvas className="world-fx-canvas world-fx-canvas--lantern" ref={lanternCanvasRef} aria-hidden="true" />
        <div className="lantern-rig" ref={lanternWrapRef} aria-hidden="true">
          <div
            className="lantern-globe-glow"
            ref={lanternGlowRef}
            style={{
              left: `${((lan.globe.cx - lan.globe.rx) / lan.width) * 100}%`,
              top: `${((lan.globe.cy - lan.globe.ry) / lan.height) * 100}%`,
              width: `${((lan.globe.rx * 2) / lan.width) * 100}%`,
              height: `${((lan.globe.ry * 2) / lan.height) * 100}%`,
            }}
          />
          <img ref={lanternImgRef} src="/assets/props/lantern.png" alt="" draggable={false} />
        </div>
        <button
          type="button"
          className={`matchbox-btn${matchRattle ? ' is-rattling' : ''}`}
          onClick={strikeMatch}
          aria-label="Strike the matchbox to relight the brass lantern"
          title="Strike a match to flare the lantern"
        >
          <img src="/assets/props/matchbox.png" alt="" draggable={false} />
          <span className="matchbox-note" style={{ color: ink }}>
            light me
          </span>
        </button>
      </div>
    );
  }

  if (theme === 'blueprint') {
    return (
      <div className="world-fx world-fx--blueprint" aria-hidden="true">
        <div className="bp-sheet-frame" />
        <div className="bp-rule-h" ref={hRuleRef} />
        <div className="bp-rule-v" ref={vRuleRef} />
        <div className="bp-reticle" ref={reticleRef} />
        <div className="bp-titleblock">
          <div className="bp-tb-row">
            <span className="bp-tb-k">PROJECT</span>
            <span className="bp-tb-v">PRIT PATEL · PORTFOLIO</span>
          </div>
          <div className="bp-tb-grid">
            <div>
              <span className="bp-tb-k">DWG NO.</span>
              <span className="bp-tb-v">PP-2026-01</span>
            </div>
            <div>
              <span className="bp-tb-k">SCALE</span>
              <span className="bp-tb-v">1:1</span>
            </div>
            <div>
              <span className="bp-tb-k">REV</span>
              <span className="bp-tb-v">B</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'chalkboard') {
    return (
      <div className="world-fx world-fx--chalkboard" aria-hidden="true">
        <canvas className="chalk-dust-canvas" ref={dustCanvasRef} />
        <div className="chalk-tray" />
      </div>
    );
  }

  if (theme === 'dossier') {
    return (
      <div className="world-fx world-fx--dossier">
        <div className="dossier-holes" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <button
          type="button"
          className={`dossier-stamp-toggle${declassified ? ' is-open' : ''}`}
          onClick={() => setDeclassified((v) => !v)}
          title="Toggle declassified view"
        >
          {declassified ? 'DECLASSIFIED ✓' : 'CONFIDENTIAL'}
        </button>
      </div>
    );
  }

  return null;
}
