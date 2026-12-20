export type Point = [number, number];
export interface Vec2 {
  x: number;
  y: number;
}
export interface TimedStroke {
  pts: Point[];
  cumCost: number[];
  totalCost: number;
}
export interface TextLineInfo {
  midY: number;
  left: number;
  right: number;
  height: number;
  len: number;
  chars: { el: HTMLSpanElement; cx: number }[];
}

export const NIB_ANGLE = -Math.PI / 4;

export function catmullRom(pts: Point[], sampleStep = 1): Point[] {
  if (pts.length < 2) return pts.slice();
  const out: Point[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(4, Math.ceil(dist / sampleStep));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function buildTimedStroke(rawPts: Point[], sampleStep = 1.0): TimedStroke {
  const pts = catmullRom(rawPts, sampleStep);
  const cumCost: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    const len = Math.hypot(dx, dy);
    let turn = 0;
    if (i >= 2) {
      const px = pts[i - 1][0] - pts[i - 2][0];
      const py = pts[i - 1][1] - pts[i - 2][1];
      const pl = Math.hypot(px, py);
      if (pl > 0.001 && len > 0.001) {
        const dot = Math.max(-1, Math.min(1, (px * dx + py * dy) / (pl * len)));
        turn = Math.acos(dot);
      }
    }
    total += len * (1 + turn * 9);
    cumCost.push(total);
  }
  return { pts, cumCost, totalCost: Math.max(1, total) };
}

export const PORTFOLIO_RAW: Record<'main' | 'cross' | 'dot' | 'swoosh', Point[]> = {
  main: [
    [14,212],[40,190],[62,140],[72,116],[69,170],[64,232],[59,284],[66,236],[71,176],[76,146],
    [96,122],[122,119],[137,142],[131,176],[107,197],[80,192],[98,202],[130,200],[160,178],[180,126],
    [160,121],[148,150],[154,189],[178,203],[202,189],[208,152],[196,124],[181,122],[195,131],[222,124],
    [240,106],[246,126],[263,117],[268,146],[266,200],[284,196],[302,166],[316,96],[322,44],[316,108],
    [313,170],[319,198],[340,202],[358,182],[376,128],[394,62],[392,38],[378,42],[371,84],[369,152],
    [366,222],[360,282],[374,270],[381,236],[386,206],[404,199],[426,182],[446,124],[426,122],[414,150],
    [419,189],[442,203],[465,189],[470,152],[459,124],[445,122],[459,131],[486,124],[506,96],[526,56],
    [528,36],[515,36],[505,66],[502,126],[502,182],[510,200],[530,200],[548,180],[560,148],[566,120],
    [564,162],[566,196],[584,203],[604,186],[622,124],[602,121],[590,150],[595,189],[618,203],[641,189],
    [646,152],[635,124],[621,122],[636,130],[668,124],[700,112],
  ],
  cross: [[296,96],[318,92],[343,90]],
  dot: [[563,85],[566,90],[569,95]],
  swoosh: [[700,112],[726,140],[724,180],[706,224],[640,248],[480,258],[300,256],[150,250],[70,244]],
};

export const PORTFOLIO_STROKES = {
  main: buildTimedStroke(PORTFOLIO_RAW.main, 0.55),
  cross: buildTimedStroke(PORTFOLIO_RAW.cross, 0.55),
  dot: buildTimedStroke(PORTFOLIO_RAW.dot, 0.45),
  swoosh: buildTimedStroke(PORTFOLIO_RAW.swoosh, 0.6),
};

export function drawNibSegment(
  ctx: CanvasRenderingContext2D,
  a: Point,
  b: Point,
  nibSize: number,
  color: string,
  scale: number
): void {
  const half = nibSize * 0.5 * scale;
  const nx = Math.cos(NIB_ANGLE) * half;
  const ny = Math.sin(NIB_ANGLE) * half;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ex = len > 0.001 ? (dx / len) * 0.45 * scale : 0;
  const ey = len > 0.001 ? (dy / len) * 0.45 * scale : 0;
  const ax = a[0] - ex;
  const ay = a[1] - ey;
  const bx = b[0] + ex;
  const by = b[1] + ey;

  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, 1.0 * scale);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + nx, ay + ny);
  ctx.lineTo(bx + nx, by + ny);
  ctx.lineTo(bx - nx, by - ny);
  ctx.lineTo(ax - nx, ay - ny);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = Math.max(1.0, 1.6 * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
}

export function drawTimedStroke(
  ctx: CanvasRenderingContext2D,
  stroke: TimedStroke,
  progress: number,
  nibSize: number,
  color: string,
  sx: number,
  sy: number,
  blobs: boolean
): Point | null {
  if (progress <= 0) return null;
  const targetCost = stroke.totalCost * Math.min(1, progress);
  const { pts, cumCost } = stroke;
  let lastPt: Point = [pts[0][0] * sx, pts[0][1] * sy];

  if (blobs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lastPt[0], lastPt[1], nibSize * 0.32 * sx, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 1; i < pts.length; i++) {
    if (cumCost[i - 1] > targetCost) break;
    const a: Point = [pts[i - 1][0] * sx, pts[i - 1][1] * sy];
    let b: Point = [pts[i][0] * sx, pts[i][1] * sy];
    if (cumCost[i] > targetCost && cumCost[i] > cumCost[i - 1]) {
      const frac = (targetCost - cumCost[i - 1]) / (cumCost[i] - cumCost[i - 1]);
      b = [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
    }
    drawNibSegment(ctx, a, b, nibSize, color, sx);
    lastPt = b;
  }

  if (blobs && progress >= 0.999) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lastPt[0], lastPt[1], nibSize * 0.22 * sx, 0, Math.PI * 2);
    ctx.fill();
  }
  return lastPt;
}

export function sampleStrokeAtProgress(stroke: TimedStroke, p: number): Point {
  const targetCost = stroke.totalCost * Math.max(0, Math.min(1, p));
  const { pts, cumCost } = stroke;
  for (let i = 1; i < pts.length; i++) {
    if (cumCost[i] >= targetCost) {
      const frac = cumCost[i] > cumCost[i - 1] ? (targetCost - cumCost[i - 1]) / (cumCost[i] - cumCost[i - 1]) : 0;
      return [
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * frac,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * frac,
      ];
    }
  }
  return pts[pts.length - 1];
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function arcLiftPoint(a: Vec2, b: Vec2, t: number, arc = 28): Vec2 {
  const e = easeInOut(t);
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e - Math.sin(t * Math.PI) * arc,
  };
}

export function docRect(el: Element) {
  const r = el.getBoundingClientRect();
  return {
    left: r.left + window.scrollX,
    top: r.top + window.scrollY,
    right: r.right + window.scrollX,
    bottom: r.bottom + window.scrollY,
    width: r.width,
    height: r.height,
    cx: r.left + window.scrollX + r.width * 0.5,
    cy: r.top + window.scrollY + r.height * 0.5,
  };
}

export function measureTextLines(chars: HTMLSpanElement[]): TextLineInfo[] {
  const lines: TextLineInfo[] = [];
  chars.forEach((sp) => {
    const r = sp.getBoundingClientRect();
    const midY = r.top + window.scrollY + r.height * 0.5;
    let line = lines.find((l) => Math.abs(l.midY - midY) < r.height * 0.55);
    if (!line) {
      line = {
        midY,
        left: r.left + window.scrollX,
        right: r.right + window.scrollX,
        height: r.height,
        len: 1,
        chars: [],
      };
      lines.push(line);
    }
    line.left = Math.min(line.left, r.left + window.scrollX);
    line.right = Math.max(line.right, r.right + window.scrollX);
    line.chars.push({ el: sp, cx: r.left + window.scrollX + r.width * 0.5 });
  });
  lines.sort((a, b) => a.midY - b.midY);
  lines.forEach((l) => {
    l.len = Math.max(1, l.right - l.left);
    l.chars.sort((a, b) => a.cx - b.cx);
  });
  return lines;
}

export function cursivePenOnLine(line: TextLineInfo, frac: number): Vec2 {
  const d = frac * line.len;
  const r = line.height * 0.13;
  const theta = d / (1.15 * Math.max(1, r));
  return {
    x: line.left + d - 0.45 * r * Math.sin(theta),
    y: line.midY + r * Math.cos(theta) - 0.3 * r,
  };
}

export function smoothPathFromPts(pts: Point[]): string {
  const sm = catmullRom(pts, 10);
  if (!sm.length) return '';
  let d = `M ${sm[0][0].toFixed(1)} ${sm[0][1].toFixed(1)}`;
  for (let i = 1; i < sm.length; i++) {
    d += ` L ${sm[i][0].toFixed(1)} ${sm[i][1].toFixed(1)}`;
  }
  return d;
}

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function makeThreadD(a: Vec2, b: Vec2, seed: number): string {
  const rnd = seeded(seed);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const pts: Point[] = [[a.x, a.y]];
  if (dist > 140) {
    const dir = rnd() > 0.5 ? 1 : -1;
    const sway1 = dir * Math.min(68, Math.max(22, Math.abs(dx) * 0.25 + 26));
    const sway2 = -dir * Math.min(60, Math.max(18, Math.abs(dx) * 0.18 + 20));
    const p1: Point = [a.x + dx * 0.28 + sway1, a.y + dy * 0.28];
    const mid: Point = [a.x + dx * 0.52 + sway1 * 0.2, a.y + dy * 0.52];
    const p3: Point = [a.x + dx * 0.78 + sway2, a.y + dy * 0.78];
    pts.push(p1);
    if (dist > 290) {
      const lr = Math.min(26, Math.max(16, dist * 0.04));
      pts.push([mid[0] - lr, mid[1] - lr * 0.2]);
      pts.push([mid[0] + lr * 0.35, mid[1] - lr * 0.9]);
      pts.push([mid[0] + lr * 0.95, mid[1] + lr * 0.15]);
      pts.push([mid[0] - lr * 0.15, mid[1] + lr * 0.85]);
    } else {
      pts.push(mid);
    }
    pts.push(p3);
    if (dy > 60) {
      pts.push([b.x - 26, b.y - 6]);
    }
  }
  pts.push([b.x, b.y]);
  return smoothPathFromPts(pts);
}

export function makeWobblyLoopD(cx: number, cy: number, rx: number, ry: number, turns = 1.12, seed = 7): string {
  const rnd = seeded(seed);
  const steps = 42;
  const pts: Point[] = [];
  const startAngle = -Math.PI * 0.55;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = startAngle + t * Math.PI * 2 * turns;
    const wob = 1 + Math.sin(ang * 3 + seed) * 0.032 + (rnd() - 0.5) * 0.025;
    pts.push([cx + Math.cos(ang) * rx * wob, cy + Math.sin(ang) * ry * wob]);
  }
  return smoothPathFromPts(pts);
}

export function makeUnderlineD(left: number, right: number, y: number, seed = 3): string {
  const w = right - left;
  return smoothPathFromPts([
    [left - 2, y + 3],
    [left + w * 0.28, y + (seed % 2 ? -2 : 2)],
    [left + w * 0.62, y + 4],
    [right + 6, y - 1],
  ]);
}

export function makeTickD(x: number, y: number, s = 16): string {
  return smoothPathFromPts([
    [x - s * 0.55, y - s * 0.05],
    [x - s * 0.15, y + s * 0.42],
    [x + s * 0.65, y - s * 0.52],
  ]);
}

export function makeHeartD(cx: number, cy: number, s = 16): string {
  return (
    `M ${cx} ${cy + s * 0.55}` +
    ` C ${cx - s * 1.1} ${cy - s * 0.05}, ${cx - s * 0.85} ${cy - s * 1.05}, ${cx} ${cy - s * 0.32}` +
    ` C ${cx + s * 0.85} ${cy - s * 1.05}, ${cx + s * 1.1} ${cy - s * 0.05}, ${cx} ${cy + s * 0.55}`
  );
}

export function transformSvgPath(d: string, ox: number, oy: number, scaleX: number, scaleY: number): string {
  return d.replace(/([A-Za-z])([^A-Za-z]*)/g, (_, cmd: string, numsStr: string) => {
    const raw = numsStr.trim();
    if (!raw) return cmd;
    const nums = (raw.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (cmd === 'A') {
      for (let i = 0; i < nums.length; i += 7) {
        nums[i] = +(nums[i] * scaleX).toFixed(2);
        nums[i + 1] = +(nums[i + 1] * scaleY).toFixed(2);
        nums[i + 5] = +(ox + nums[i + 5] * scaleX).toFixed(2);
        nums[i + 6] = +(oy + nums[i + 6] * scaleY).toFixed(2);
      }
    } else {
      for (let i = 0; i < nums.length; i += 2) {
        nums[i] = +(ox + nums[i] * scaleX).toFixed(2);
        if (i + 1 < nums.length) nums[i + 1] = +(oy + nums[i + 1] * scaleY).toFixed(2);
      }
    }
    return `${cmd} ${nums.join(' ')}`;
  });
}
