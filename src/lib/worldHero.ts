/* =====================================================================
   Specialized hero "portfolio" canvas renderers for the 4 new worlds:
   - thread:  raised satin stitch + French knot i-dot (with deterministic jitter)
   - neon:    single-tube neon script + electrode caps + hot cooling head + hum
   - plane:   airshow cotton-wool smoke puffs with cool underside & wind drift
   - lantern: ~460 breathing fireflies that lock onto the curve & flee cursor
   ===================================================================== */

import { PORTFOLIO_STROKES, type Point, type TimedStroke } from './inkMath';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(hex: string, target: [number, number, number], amt: number): string {
  const [r, g, b] = hexToRgb(hex);
  const mr = Math.round(r + (target[0] - r) * amt);
  const mg = Math.round(g + (target[1] - g) * amt);
  const mb = Math.round(b + (target[2] - b) * amt);
  return `rgb(${mr},${mg},${mb})`;
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

interface SatinSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
  cost: number;
  jitterLen: number;
  jitterAng: number;
}

function buildSatinSamples(stroke: TimedStroke, step: number): SatinSample[] {
  const { pts, cumCost } = stroke;
  const out: SatinSample[] = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    const seg = Math.hypot(dx, dy);
    acc += seg;
    if (acc >= step || i === pts.length - 1) {
      acc = 0;
      const len = seg || 1;
      const tx = dx / len;
      const ty = dy / len;
      const idx = out.length;
      out.push({
        x: pts[i][0],
        y: pts[i][1],
        nx: -ty,
        ny: tx,
        cost: cumCost[i],
        jitterLen: (hash(idx * 1.7) - 0.5) * 2.4,
        jitterAng: (hash(idx * 3.1) - 0.5) * ((10 * Math.PI) / 180),
      });
    }
  }
  return out;
}

const SATIN_CACHE = {
  main: buildSatinSamples(PORTFOLIO_STROKES.main, 2.2),
  cross: buildSatinSamples(PORTFOLIO_STROKES.cross, 2.2),
  swoosh: buildSatinSamples(PORTFOLIO_STROKES.swoosh, 2.2),
};

function drawSatinStroke(
  ctx: CanvasRenderingContext2D,
  samples: SatinSample[],
  totalCost: number,
  progress: number,
  stitchLen: number,
  color: string,
  sx: number,
  sy: number
) {
  if (progress <= 0) return;
  const maxCost = totalCost * Math.min(1, progress);
  const altColor = mixHex(color, [255, 255, 255], 0.12);
  const hiColor = mixHex(color, [255, 255, 255], 0.42);
  ctx.lineCap = 'round';

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (s.cost > maxCost) break;
    const ca = Math.cos(s.jitterAng);
    const sa = Math.sin(s.jitterAng);
    const nx = s.nx * ca - s.ny * sa;
    const ny = s.nx * sa + s.ny * ca;
    const half = (stitchLen + s.jitterLen) * 0.5;
    const ax = (s.x - nx * half) * sx;
    const ay = (s.y - ny * half) * sy;
    const bx = (s.x + nx * half) * sx;
    const by = (s.y + ny * half) * sy;

    // 1. Cloth contact shadow
    ctx.strokeStyle = 'rgba(40,25,10,0.34)';
    ctx.lineWidth = Math.max(1.2, 2.5 * sx);
    ctx.beginPath();
    ctx.moveTo(ax + 0.8 * sx, ay + 1.4 * sy);
    ctx.lineTo(bx + 0.8 * sx, by + 1.4 * sy);
    ctx.stroke();

    // 2. Twisted floss thread (alternating shade)
    ctx.strokeStyle = i % 2 === 0 ? color : altColor;
    ctx.lineWidth = Math.max(1.1, 2.25 * sx);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();

    // 3. Satin sheen highlight
    ctx.globalAlpha = 0.58;
    ctx.strokeStyle = hiColor;
    ctx.lineWidth = Math.max(0.5, 0.85 * sx);
    ctx.beginPath();
    ctx.moveTo(ax - 0.5 * sx, ay - 0.5 * sy);
    ctx.lineTo(bx - 0.5 * sx, by - 0.5 * sy);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export function drawSatinWord(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prog: { main: number; cross: number; dot: number; swoosh: number },
  colors: { main: string; cross: string; dot: string; swoosh: string }
): void {
  ctx.clearRect(0, 0, w, h);
  const sx = w / 760;
  const sy = h / 300;
  drawSatinStroke(ctx, SATIN_CACHE.main, PORTFOLIO_STROKES.main.totalCost, prog.main, 11.5, colors.main, sx, sy);
  drawSatinStroke(ctx, SATIN_CACHE.cross, PORTFOLIO_STROKES.cross.totalCost, prog.cross, 9, colors.cross, sx, sy);
  drawSatinStroke(ctx, SATIN_CACHE.swoosh, PORTFOLIO_STROKES.swoosh.totalCost, prog.swoosh, 5.2, colors.swoosh, sx, sy);

  // French knot for the dot of the "i"
  if (prog.dot > 0) {
    const cx = 566 * sx;
    const cy = 90 * sy;
    const hi = mixHex(colors.dot, [255, 255, 255], 0.45);
    const rings = [2, 4, 6];
    const shown = Math.ceil(Math.min(1, prog.dot) * rings.length);
    for (let i = 0; i < shown; i++) {
      const r = rings[i] * sx;
      ctx.strokeStyle = 'rgba(40,25,10,0.34)';
      ctx.lineWidth = Math.max(1.2, 2.8 * sx);
      ctx.beginPath();
      ctx.arc(cx + 0.8 * sx, cy + 1.4 * sy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = i % 2 === 0 ? colors.dot : mixHex(colors.dot, [255, 255, 255], 0.14);
      ctx.lineWidth = Math.max(1.1, 2.5 * sx);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.arc(cx - 1.2 * sx, cy - 1.2 * sy, Math.max(1, 1.8 * sx), 0, Math.PI * 2);
    ctx.fill();
  }
}

/* --------------------- NEON TUBE RENDERER --------------------- */

function drawElectrodeCap(
  ctx: CanvasRenderingContext2D,
  pt: Point,
  dir: Point,
  sx: number,
  sy: number
) {
  const ang = Math.atan2(dir[1], dir[0]);
  ctx.save();
  ctx.translate(pt[0] * sx, pt[1] * sy);
  ctx.rotate(ang);
  ctx.fillStyle = '#151218';
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = Math.max(0.8, 1 * sx);
  const rw = 13 * sx;
  const rh = 8.5 * sy;
  ctx.beginPath();
  ctx.roundRect(-rw * 0.5, -rh * 0.5, rw, rh, 2.5 * sx);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, 1.6 * sx), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function strokeSlice(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  endIdx: number,
  sx: number,
  sy: number,
  startIdx = 0
) {
  if (endIdx <= startIdx) return;
  ctx.beginPath();
  ctx.moveTo(pts[startIdx][0] * sx, pts[startIdx][1] * sy);
  for (let i = startIdx + 1; i <= endIdx; i++) {
    ctx.lineTo(pts[i][0] * sx, pts[i][1] * sy);
  }
  ctx.stroke();
}

function drawNeonTube(
  ctx: CanvasRenderingContext2D,
  stroke: TimedStroke,
  progress: number,
  color: string,
  sx: number,
  sy: number,
  hum: number
) {
  const { pts, cumCost, totalCost } = stroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Unlit dark glass under-tube
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = Math.max(2, 9 * sx);
  strokeSlice(ctx, pts, pts.length - 1, sx, sy);

  ctx.save();
  ctx.translate(-1.5 * sx, -1.5 * sy);
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = Math.max(0.8, 1.4 * sx);
  strokeSlice(ctx, pts, pts.length - 1, sx, sy);
  ctx.restore();

  // Electrode caps at both ends
  const last = pts.length - 1;
  drawElectrodeCap(ctx, pts[0], [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], sx, sy);
  drawElectrodeCap(ctx, pts[last], [pts[last][0] - pts[last - 1][0], pts[last][1] - pts[last - 1][1]], sx, sy);

  if (progress <= 0.001) return;
  const targetCost = totalCost * Math.min(1, progress);
  let endIdx = 1;
  for (let i = 1; i < pts.length; i++) {
    if (cumCost[i] >= targetCost) {
      endIdx = i;
      break;
    }
    endIdx = i;
  }

  const coreColor = mixHex(color, [255, 255, 255], 0.72);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba(color, 0.055 * hum);
  ctx.lineWidth = Math.max(6, 30 * sx);
  strokeSlice(ctx, pts, endIdx, sx, sy);

  ctx.strokeStyle = rgba(color, 0.1 * hum);
  ctx.lineWidth = Math.max(4.5, 20 * sx);
  strokeSlice(ctx, pts, endIdx, sx, sy);

  ctx.strokeStyle = rgba(color, 0.2 * hum);
  ctx.lineWidth = Math.max(3, 13 * sx);
  strokeSlice(ctx, pts, endIdx, sx, sy);
  ctx.restore();

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, 8 * sx);
  strokeSlice(ctx, pts, endIdx, sx, sy);

  ctx.strokeStyle = coreColor;
  ctx.lineWidth = Math.max(1, 3 * sx);
  strokeSlice(ctx, pts, endIdx, sx, sy);

  // White-hot cooling head behind active flame
  if (progress < 0.999 && endIdx > 2) {
    const tailStart = Math.max(0, endIdx - 70);
    ctx.strokeStyle = 'rgba(255,155,70,0.65)';
    ctx.lineWidth = Math.max(2, 9.5 * sx);
    strokeSlice(ctx, pts, endIdx, sx, sy, tailStart);
    const hotStart = Math.max(0, endIdx - 28);
    ctx.strokeStyle = 'rgb(255,236,200)';
    ctx.lineWidth = Math.max(2.2, 10.5 * sx);
    strokeSlice(ctx, pts, endIdx, sx, sy, hotStart);
  }
}

export function drawNeonWord(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prog: { main: number; cross: number; dot: number; swoosh: number },
  colors: { main: string; cross: string; dot: string; swoosh: string },
  timeSec: number
): void {
  ctx.clearRect(0, 0, w, h);
  const sx = w / 760;
  const sy = h / 300;
  const hum = 0.97 + 0.03 * Math.sin(timeSec * Math.PI * 6);
  drawNeonTube(ctx, PORTFOLIO_STROKES.main, prog.main, colors.main, sx, sy, hum);
  drawNeonTube(ctx, PORTFOLIO_STROKES.cross, prog.cross, colors.cross, sx, sy, hum);
  drawNeonTube(ctx, PORTFOLIO_STROKES.dot, prog.dot, colors.dot, sx, sy, hum);
  drawNeonTube(ctx, PORTFOLIO_STROKES.swoosh, prog.swoosh, colors.swoosh, sx, sy, hum);
}

/* --------------------- PAPER PLANE SMOKE RENDERER --------------------- */

interface SmokeSample {
  x: number;
  y: number;
  cost: number;
  r: number;
}

function buildSmokeSamples(stroke: TimedStroke, step: number, baseR: number, randR: number): SmokeSample[] {
  const { pts, cumCost } = stroke;
  const out: SmokeSample[] = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc >= step || i === pts.length - 1) {
      acc = 0;
      out.push({
        x: pts[i][0],
        y: pts[i][1],
        cost: cumCost[i],
        r: baseR + hash(out.length * 2.71) * randR,
      });
    }
  }
  return out;
}

const SMOKE_CACHE = {
  main: buildSmokeSamples(PORTFOLIO_STROKES.main, 2.0, 6.8, 3.6),
  cross: buildSmokeSamples(PORTFOLIO_STROKES.cross, 2.0, 5.4, 2.4),
  swoosh: buildSmokeSamples(PORTFOLIO_STROKES.swoosh, 2.2, 4.0, 2.0),
};

let smokeWhiteSprite: HTMLCanvasElement | null = null;
let smokeShadowSprite: HTMLCanvasElement | null = null;

function ensureSmokeSprites() {
  if (smokeWhiteSprite && smokeShadowSprite) return;
  const make = (r: number, g: number, b: number, a: number) => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const cx = c.getContext('2d')!;
    const grad = cx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, `rgba(${r},${g},${b},${a})`);
    grad.addColorStop(0.55, `rgba(${r},${g},${b},${a * 0.55})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    cx.fillStyle = grad;
    cx.fillRect(0, 0, 64, 64);
    return c;
  };
  smokeWhiteSprite = make(255, 253, 248, 0.92);
  smokeShadowSprite = make(190, 214, 230, 0.36);
}

export function drawSmokeWord(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prog: { main: number; cross: number; dot: number; swoosh: number },
  timeSec: number
): void {
  ensureSmokeSprites();
  ctx.clearRect(0, 0, w, h);
  const sx = w / 760;
  const sy = h / 300;
  const drift = Math.sin(timeSec * 0.85) * 2 * sx;

  const drawList = (list: SmokeSample[], totalCost: number, p: number) => {
    if (p <= 0) return;
    const maxCost = totalCost * Math.min(1, p);
    // Underside shadow pass first for layered cotton depth
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (s.cost > maxCost) break;
      const billow = p >= 0.999 ? 1.0 : 0.88 + 0.12 * Math.min(1, (maxCost - s.cost) / 140);
      const d = s.r * 2.15 * billow * sx;
      ctx.drawImage(smokeShadowSprite!, s.x * sx + drift + 1.5 * sx - d * 0.5, s.y * sy + 2.2 * sy - d * 0.5, d, d);
    }
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (s.cost > maxCost) break;
      const billow = p >= 0.999 ? 1.0 : 0.88 + 0.12 * Math.min(1, (maxCost - s.cost) / 140);
      const d = s.r * 2.1 * billow * sx;
      ctx.drawImage(smokeWhiteSprite!, s.x * sx + drift - d * 0.5, s.y * sy - d * 0.5, d, d);
    }
  };

  drawList(SMOKE_CACHE.main, PORTFOLIO_STROKES.main.totalCost, prog.main);
  drawList(SMOKE_CACHE.cross, PORTFOLIO_STROKES.cross.totalCost, prog.cross);
  drawList(SMOKE_CACHE.swoosh, PORTFOLIO_STROKES.swoosh.totalCost, prog.swoosh);

  if (prog.dot > 0) {
    const d = 19 * Math.min(1, prog.dot * 1.4) * sx;
    const cx = 566 * sx + drift;
    const cy = 90 * sy;
    ctx.drawImage(smokeShadowSprite!, cx + 1.5 * sx - d * 0.5, cy + 2.2 * sy - d * 0.5, d, d);
    ctx.drawImage(smokeWhiteSprite!, cx - d * 0.5, cy - d * 0.5, d, d);
  }
}

/* --------------------- LANTERN FIREFLY RENDERER --------------------- */

export interface Firefly {
  part: 'main' | 'cross' | 'dot' | 'swoosh';
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wx: number;
  wy: number;
  cost: number;
  size: number;
  phase: number;
  speed: number;
  locked: boolean;
  flare: number;
}

export function createFireflies(): Firefly[] {
  const flies: Firefly[] = [];
  const samplePart = (part: 'main' | 'cross' | 'swoosh', stroke: TimedStroke, step: number) => {
    let acc = 0;
    const { pts, cumCost } = stroke;
    for (let i = 1; i < pts.length; i++) {
      acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc >= step || i === pts.length - 1) {
        acc = 0;
        const idx = flies.length;
        const wx = hash(idx * 1.13) * 760;
        const wy = hash(idx * 2.37) * 300;
        flies.push({
          part,
          hx: pts[i][0],
          hy: pts[i][1],
          x: wx,
          y: wy,
          vx: 0,
          vy: 0,
          wx,
          wy,
          cost: cumCost[i],
          size: 1.7 + hash(idx * 3.7) * 1.15,
          phase: hash(idx * 5.1) * Math.PI * 2,
          speed: 0.8 + hash(idx * 6.3) * 0.9,
          locked: false,
          flare: 0,
        });
      }
    }
  };
  samplePart('main', PORTFOLIO_STROKES.main, 5.4);
  samplePart('cross', PORTFOLIO_STROKES.cross, 6);
  samplePart('swoosh', PORTFOLIO_STROKES.swoosh, 7.2);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const r = k === 0 ? 0 : 4.5 + hash(k * 9.3) * 2;
    const hx = 566 + Math.cos(a) * r;
    const hy = 90 + Math.sin(a) * r;
    flies.push({
      part: 'dot',
      hx,
      hy,
      x: hash(k * 4.1) * 760,
      y: hash(k * 7.2) * 300,
      vx: 0,
      vy: 0,
      wx: hash(k * 4.1) * 760,
      wy: hash(k * 7.2) * 300,
      cost: (k / 8) * PORTFOLIO_STROKES.dot.totalCost,
      size: 2.0,
      phase: k * 0.8,
      speed: 1.1,
      locked: false,
      flare: 0,
    });
  }
  return flies;
}

const spriteCache = new Map<string, HTMLCanvasElement>();

export function getGlowSprite(hex: string): HTMLCanvasElement {
  const existing = spriteCache.get(hex);
  if (existing) return existing;
  const [r, g, b] = hexToRgb(hex);
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const cx = c.getContext('2d')!;
  const grad = cx.createRadialGradient(24, 24, 1, 24, 24, 23);
  grad.addColorStop(0, `rgba(255,252,240,1)`);
  grad.addColorStop(0.2, `rgba(${r},${g},${b},0.85)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},0.22)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  cx.fillStyle = grad;
  cx.fillRect(0, 0, 48, 48);
  spriteCache.set(hex, c);
  return c;
}

export function drawFireflyWord(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  flies: Firefly[],
  prog: { main: number; cross: number; dot: number; swoosh: number },
  color: string,
  pointer: { x: number; y: number; active: boolean },
  timeSec: number,
  reduced: boolean
): void {
  ctx.clearRect(0, 0, w, h);
  const sx = w / 760;
  const sy = h / 300;
  const sprite = getGlowSprite(color);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0; i < flies.length; i++) {
    const f = flies[i];
    const maxCost = PORTFOLIO_STROKES[f.part].totalCost * Math.min(1, prog[f.part]);
    const shouldLock = prog[f.part] >= 0.999 || f.cost <= maxCost;

    if (shouldLock && !f.locked) {
      f.locked = true;
      f.flare = reduced ? 0 : 1;
    } else if (!shouldLock) {
      f.locked = false;
    }

    if (reduced) {
      const br = 0.85;
      const d = f.size * 6.5 * sx;
      ctx.globalAlpha = br * 0.72;
      ctx.drawImage(sprite, f.hx * sx - d * 0.5, f.hy * sy - d * 0.5, d, d);
      continue;
    }

    if (f.locked) {
      const wobbleX = Math.sin(timeSec * 1.1 + f.phase) * 1.6;
      const wobbleY = Math.cos(timeSec * 0.9 + f.phase) * 1.6;
      const tx = f.hx + wobbleX;
      const ty = f.hy + wobbleY;

      let k = 0.24;
      if (pointer.active) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 80 && dist > 0.1) {
          const push = ((80 - dist) / 80) * 6.5;
          f.vx += (dx / dist) * push;
          f.vy += (dy / dist) * push;
          k = 0.08;
        }
      }
      f.vx = (f.vx + (tx - f.x) * k) * 0.78;
      f.vy = (f.vy + (ty - f.y) * k) * 0.78;
      f.x += f.vx;
      f.y += f.vy;
      if (f.flare > 0) f.flare = Math.max(0, f.flare - 0.045);

      const breathe = 0.58 + 0.42 * Math.sin(timeSec * f.speed + f.phase);
      const bright = Math.min(1, breathe + f.flare * 0.9);
      const d = f.size * (7.2 + f.flare * 3.5) * sx;
      ctx.globalAlpha = bright * 0.88;
      ctx.drawImage(sprite, f.x * sx - d * 0.5, f.y * sy - d * 0.5, d, d);
    } else {
      const wx = f.wx + Math.sin(timeSec * 0.45 + f.phase) * 26;
      const wy = f.wy + Math.cos(timeSec * 0.35 + f.phase) * 18;
      f.x += (wx - f.x) * 0.05;
      f.y += (wy - f.y) * 0.05;
      const d = f.size * 5.2 * sx;
      ctx.globalAlpha = 0.22;
      ctx.drawImage(sprite, f.x * sx - d * 0.5, f.y * sy - d * 0.5, d, d);
    }
  }

  ctx.restore();
}
