/* =====================================================================
   8-WORLD SIGNATURE TOOL ENGINE (Canvas 2D — zero dependencies)
   Renders strokes authentically as whichever world tool created them:
   - notebook:   velocity-sensitive italic fountain-pen nib + ink pools
   - thread:     raised satin/running embroidery stitches + entry pinpricks
   - neon:       multi-pass additive glowing glass tube + white-hot core
   - plane:      layered cotton-wool skywriting smoke puffs + underside shadow
   - lantern:    glowing golden firefly stardust trail + radial halo blooms
   - blueprint:  crisp CAD vector lines + vertex crosshair registration marks
   - chalkboard: grainy dusty chalk strokes on slate
   - dossier:    dry textured wax/editor pencil tooth
   ===================================================================== */

import type { WorldTheme } from '../data/themes';
import { drawNibSegment } from './inkMath';

export interface SigPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  t: number; // relative ms since stroke start
}

export interface SigStroke {
  color: string;
  pts: SigPoint[];
}

export interface GuestbookEntry {
  id: string;
  name: string;
  note: string;
  tool: WorldTheme;
  color: string;
  createdAt: string;
  tilt: number;
  strokes: SigStroke[];
  hearts?: number;
  creator?: boolean;
}

export const GUESTBOOK_STORAGE_KEY = 'ink_portfolio_guestbook_v1';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [27, 37, 96];
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Deterministic sticky-note background per tool so time-capsule notes keep their origin vibe. */
export function stickyPaperForTool(tool: WorldTheme): { bg: string; fg: string; muted: string; border: string; dark: boolean } {
  switch (tool) {
    case 'neon':
      return { bg: '#16111c', fg: '#f8f2fa', muted: '#a99ab3', border: 'rgba(255,255,255,0.18)', dark: true };
    case 'lantern':
      return { bg: '#0c1524', fg: '#fff4de', muted: '#99a3b5', border: 'rgba(176,141,87,0.46)', dark: true };
    case 'blueprint':
      return { bg: '#0e4472', fg: '#f5fbff', muted: '#a9d0ec', border: 'rgba(235,246,255,0.45)', dark: true };
    case 'chalkboard':
      return { bg: '#1c3027', fg: '#f3f1e7', muted: '#b2c4ba', border: 'rgba(243,241,231,0.3)', dark: true };
    case 'plane':
      return { bg: '#3a7ca5', fg: '#fffdf8', muted: '#dcebf5', border: 'rgba(31,42,68,0.45)', dark: true };
    case 'thread':
      return { bg: '#f4ecda', fg: '#2a2420', muted: '#7a6f61', border: 'rgba(184,50,47,0.45)', dark: false };
    case 'dossier':
      return { bg: '#f1e6c9', fg: '#1f1b17', muted: '#6b6052', border: 'rgba(42,36,30,0.3)', dark: false };
    default:
      return { bg: '#fdf6d8', fg: '#1b1d24', muted: '#6c675d', border: 'rgba(27,37,96,0.16)', dark: false };
  }
}

export function drawSignatureStroke(
  ctx: CanvasRenderingContext2D,
  stroke: SigStroke,
  tool: WorldTheme,
  w: number,
  h: number,
  maxPts?: number,
  strokeSeed = 0
): void {
  const limit = maxPts === undefined ? stroke.pts.length : Math.min(stroke.pts.length, maxPts);
  if (limit < 2) return;
  const pts = stroke.pts;
  const col = stroke.color;
  const scale = Math.max(0.65, w / 340);

  if (tool === 'notebook') {
    for (let i = 1; i < limit; i++) {
      const a: [number, number] = [pts[i - 1].x * w, pts[i - 1].y * h];
      const b: [number, number] = [pts[i].x * w, pts[i].y * h];
      const dt = Math.max(8, pts[i].t - pts[i - 1].t);
      const speed = Math.hypot(b[0] - a[0], b[1] - a[1]) / dt;
      const nib = Math.max(2.6, Math.min(7.5, 6.2 - speed * 2.2)) * scale;
      drawNibSegment(ctx, a, b, nib, col, 1);
    }
    // Pooling ink start & end blobs
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(pts[0].x * w, pts[0].y * h, 2.3 * scale, 0, Math.PI * 2);
    ctx.fill();
    const last = pts[limit - 1];
    ctx.beginPath();
    ctx.arc(last.x * w, last.y * h, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (tool === 'thread') {
    let acc = 0;
    let stitchIdx = 0;
    ctx.lineCap = 'round';
    for (let i = 1; i < limit; i++) {
      const ax = pts[i - 1].x * w;
      const ay = pts[i - 1].y * h;
      const bx = pts[i].x * w;
      const by = pts[i].y * h;
      const seg = Math.hypot(bx - ax, by - ay);
      acc += seg;
      if (acc >= 6.2 * scale || i === limit - 1) {
        const ang = Math.atan2(by - ay, bx - ax);
        const len = Math.max(3.5, 5.2 * scale);
        const sx = bx - Math.cos(ang) * len;
        const sy = by - Math.sin(ang) * len;
        // Shadow under floss
        ctx.strokeStyle = 'rgba(40,25,10,0.28)';
        ctx.lineWidth = 3.2 * scale;
        ctx.beginPath();
        ctx.moveTo(sx + 0.8 * scale, sy + 1.2 * scale);
        ctx.lineTo(bx + 0.8 * scale, by + 1.2 * scale);
        ctx.stroke();
        // Alternating floss thread
        ctx.strokeStyle = stitchIdx % 2 === 0 ? col : rgba(col, 0.82);
        ctx.lineWidth = 2.6 * scale;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(bx, by);
        ctx.stroke();
        // Needle entry pinprick dot
        ctx.fillStyle = 'rgba(40,25,10,0.34)';
        ctx.beginPath();
        ctx.arc(bx, by, 1.0 * scale, 0, Math.PI * 2);
        ctx.fill();
        acc = 0;
        stitchIdx++;
      }
    }
    return;
  }

  if (tool === 'neon') {
    const buildPath = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x * w, pts[0].y * h);
      for (let i = 1; i < limit; i++) {
        ctx.lineTo(pts[i].x * w, pts[i].y * h);
      }
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    buildPath();
    ctx.strokeStyle = rgba(col, 0.16);
    ctx.lineWidth = 14 * scale;
    ctx.stroke();
    buildPath();
    ctx.strokeStyle = rgba(col, 0.34);
    ctx.lineWidth = 7.8 * scale;
    ctx.stroke();
    ctx.restore();
    buildPath();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.6 * scale;
    ctx.stroke();
    buildPath();
    ctx.strokeStyle = 'rgba(255,252,248,0.92)';
    ctx.lineWidth = 1.45 * scale;
    ctx.stroke();
    // Electrode dot at start
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(pts[0].x * w, pts[0].y * h, 2.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (tool === 'plane') {
    let acc = 0;
    for (let i = 0; i < limit; i++) {
      const x = pts[i].x * w;
      const y = pts[i].y * h;
      if (i > 0) acc += Math.hypot(x - pts[i - 1].x * w, y - pts[i - 1].y * h);
      if (i === 0 || acc >= 3.8 * scale) {
        acc = 0;
        const r = (5.2 + hash(i * 2.1 + strokeSeed) * 3.0) * scale;
        // Cool sky underside shadow
        ctx.fillStyle = 'rgba(18, 48, 72, 0.16)';
        ctx.beginPath();
        ctx.arc(x + 1.4 * scale, y + 2.0 * scale, r, 0, Math.PI * 2);
        ctx.fill();
        // Billowy cotton-smoke puff
        const grad = ctx.createRadialGradient(x, y, 0.5, x, y, r);
        grad.addColorStop(0, 'rgba(255,253,248,0.94)');
        grad.addColorStop(0.6, 'rgba(255,253,248,0.68)');
        grad.addColorStop(1, 'rgba(255,253,248,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  if (tool === 'lantern') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < limit; i++) {
      const x = pts[i].x * w;
      const y = pts[i].y * h;
      const r = (5.5 + hash(i * 3.17 + strokeSeed) * 4.5) * scale;
      const grad = ctx.createRadialGradient(x, y, 0.3, x, y, r);
      grad.addColorStop(0, 'rgba(255,252,238,0.96)');
      grad.addColorStop(0.32, rgba(col, 0.72));
      grad.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (i % 5 === 0) {
        const ex = x + (hash(i * 9.3 + strokeSeed) - 0.5) * 14 * scale;
        const ey = y - (2 + hash(i * 5.7 + strokeSeed) * 8) * scale;
        ctx.fillStyle = rgba(col, 0.65);
        ctx.beginPath();
        ctx.arc(ex, ey, 1.3 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (tool === 'blueprint') {
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.0 * scale;
    ctx.beginPath();
    ctx.moveTo(pts[0].x * w, pts[0].y * h);
    for (let i = 1; i < limit; i++) {
      ctx.lineTo(pts[i].x * w, pts[i].y * h);
    }
    ctx.stroke();
    // Technical crosshair markers at start & every 12th point
    ctx.strokeStyle = rgba(col, 0.68);
    ctx.lineWidth = 1.0 * scale;
    for (let i = 0; i < limit; i += 12) {
      const x = pts[i].x * w;
      const y = pts[i].y * h;
      const d = 4.2 * scale;
      ctx.beginPath();
      ctx.moveTo(x - d, y);
      ctx.lineTo(x + d, y);
      ctx.moveTo(x, y - d);
      ctx.lineTo(x, y + d);
      ctx.stroke();
    }
    return;
  }

  if (tool === 'chalkboard') {
    // Grainy chalk stick texture via deterministic stipple particles along path
    ctx.fillStyle = col;
    for (let i = 1; i < limit; i++) {
      const ax = pts[i - 1].x * w;
      const ay = pts[i - 1].y * h;
      const bx = pts[i].x * w;
      const by = pts[i].y * h;
      const dist = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(1, Math.ceil(dist / (1.8 * scale)));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = ax + (bx - ax) * u;
        const py = ay + (by - ay) * u;
        for (let d = 0; d < 4; d++) {
          const seed = i * 31 + s * 7 + d * 13 + strokeSeed;
          const ox = (hash(seed) - 0.5) * 4.8 * scale;
          const oy = (hash(seed + 1.9) - 0.5) * 4.8 * scale;
          ctx.globalAlpha = 0.25 + hash(seed + 3.7) * 0.65;
          ctx.fillRect(px + ox, py + oy, 1.55 * scale, 1.55 * scale);
        }
      }
    }
    ctx.globalAlpha = 1;
    return;
  }

  // dossier: dry red/carbon editor pencil with toothy dual pass
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rgba(col, 0.85);
  ctx.lineWidth = 2.6 * scale;
  ctx.beginPath();
  ctx.moveTo(pts[0].x * w, pts[0].y * h);
  for (let i = 1; i < limit; i++) ctx.lineTo(pts[i].x * w, pts[i].y * h);
  ctx.stroke();

  ctx.strokeStyle = rgba(col, 0.36);
  ctx.lineWidth = 4.4 * scale;
  ctx.beginPath();
  for (let i = 1; i < limit; i += 2) {
    const jx = (hash(i * 4.3 + strokeSeed) - 0.5) * 1.8 * scale;
    const jy = (hash(i * 7.1 + strokeSeed) - 0.5) * 1.8 * scale;
    ctx.moveTo(pts[i - 1].x * w + jx, pts[i - 1].y * h + jy);
    ctx.lineTo(pts[i].x * w - jx, pts[i].y * h - jy);
  }
  ctx.stroke();
}

export function renderSignature(
  ctx: CanvasRenderingContext2D,
  strokes: SigStroke[],
  tool: WorldTheme,
  w: number,
  h: number,
  clear = true
): void {
  if (clear) ctx.clearRect(0, 0, w, h);
  strokes.forEach((st, idx) => drawSignatureStroke(ctx, st, tool, w, h, undefined, idx * 97));
}

export function loadGuestbook(): GuestbookEntry[] {
  try {
    const raw = localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (!raw) return [CREATOR_ENTRY];
    const parsed = JSON.parse(raw) as GuestbookEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [CREATOR_ENTRY];
    return parsed;
  } catch {
    return [CREATOR_ENTRY];
  }
}

export function saveGuestbook(entries: GuestbookEntry[]): void {
  try {
    localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(entries.slice(0, 36)));
  } catch {
    // Ignore storage quota errors
  }
}

/** Generate smooth Catmull-Rom cursive signature for "prit" (creator's own starter note). */
function buildPritSeedStrokes(): SigStroke[] {
  const smooth = (coords: [number, number][], startT: number, stepMs: number): SigStroke => {
    const out: SigPoint[] = [];
    const n = coords.length;
    if (n < 2) return { color: '#1b2560', pts: [] };
    let idx = 0;
    for (let i = 0; i < n - 1; i++) {
      const p0 = coords[Math.max(0, i - 1)];
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const p3 = coords[Math.min(n - 1, i + 2)];
      const segs = 5;
      for (let s = 0; s < segs; s++) {
        const u = s / segs;
        const u2 = u * u;
        const u3 = u2 * u;
        const x =
          0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * u +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3);
        const y =
          0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * u +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);
        out.push({ x, y, t: startT + idx * stepMs });
        idx++;
      }
    }
    out.push({ x: coords[n - 1][0], y: coords[n - 1][1], t: startT + idx * stepMs });
    return { color: '#1b2560', pts: out };
  };

  return [
    // p stem + rounded bowl
    smooth(
      [
        [0.21, 0.56], [0.24, 0.42], [0.22, 0.62], [0.19, 0.84], [0.22, 0.60],
        [0.26, 0.40], [0.33, 0.37], [0.35, 0.47], [0.29, 0.56], [0.23, 0.55],
      ],
      0,
      9
    ),
    // r + i + t flowing cursive join
    smooth(
      [
        [0.29, 0.55], [0.36, 0.51], [0.40, 0.41], [0.42, 0.53], [0.46, 0.43],
        [0.50, 0.46], [0.52, 0.56], [0.56, 0.44], [0.57, 0.56], [0.62, 0.51],
        [0.67, 0.24], [0.65, 0.54], [0.71, 0.58], [0.79, 0.49],
      ],
      280,
      8
    ),
    // t crossbar swoosh
    smooth(
      [
        [0.59, 0.37], [0.67, 0.34], [0.76, 0.33],
      ],
      680,
      12
    ),
    // i dot
    {
      color: '#1b2560',
      pts: [
        { x: 0.565, y: 0.30, t: 740 },
        { x: 0.572, y: 0.325, t: 760 },
      ],
    },
  ];
}

export const CREATOR_ENTRY: GuestbookEntry = {
  id: 'creator-prit-001',
  name: 'prit patel',
  note: 'First note in the time capsule — pick any world tool, doodle your signature & pin a line.',
  tool: 'notebook',
  color: '#1b2560',
  createdAt: 'Dec 2026',
  tilt: -1.6,
  strokes: buildPritSeedStrokes(),
  creator: true,
};

/** Render a downloadable PNG keepsake card of a signed time-capsule sticky note. */
export function downloadCapsuleCard(entry: GuestbookEntry): void {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 460;
  const ctx = c.getContext('2d');
  if (!ctx) return;

  const paper = stickyPaperForTool(entry.tool);
  ctx.fillStyle = paper.bg;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle border frame
  ctx.strokeStyle = paper.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);

  // Header metadata
  ctx.fillStyle = paper.muted;
  ctx.font = '700 18px monospace';
  ctx.fillText(`TIME CAPSULE · ${entry.tool.toUpperCase()}`, 48, 66);
  ctx.textAlign = 'right';
  ctx.fillText(entry.createdAt.toUpperCase(), c.width - 48, 66);
  ctx.textAlign = 'left';

  // Signature area
  ctx.save();
  ctx.translate(48, 92);
  renderSignature(ctx, entry.strokes, entry.tool, c.width - 96, 210, false);
  ctx.restore();

  // Divider line
  ctx.strokeStyle = paper.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 326);
  ctx.lineTo(c.width - 48, 326);
  ctx.stroke();

  // 1-line note
  ctx.fillStyle = paper.fg;
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText(entry.note.slice(0, 56), 48, 372);
  if (entry.note.length > 56) {
    ctx.fillText(entry.note.slice(56, 110), 48, 404);
  }
  ctx.fillStyle = entry.color;
  ctx.font = '700 18px monospace';
  ctx.fillText(`— ${entry.name}`, 48, 426);

  const a = document.createElement('a');
  a.download = `pritfolio-capsule-${entry.id.slice(-6)}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}
