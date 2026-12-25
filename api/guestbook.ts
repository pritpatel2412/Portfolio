import { neon } from '@neondatabase/serverless';

const ALLOWED_TOOLS = new Set([
  'notebook',
  'thread',
  'neon',
  'plane',
  'lantern',
  'blueprint',
  'chalkboard',
  'dossier',
]);
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const ALLOWED_ID_RE = /^[a-z0-9_-]{1,64}$/i;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

interface RawStroke {
  color?: unknown;
  pts?: unknown;
}

function sanitizeStrokes(raw: unknown): { color: string; pts: { x: number; y: number; t: number }[] }[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 40) return null;
  const out: { color: string; pts: { x: number; y: number; t: number }[] }[] = [];
  let totalPts = 0;

  for (const s of raw as RawStroke[]) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.pts)) return null;
    const color = HEX_RE.test(String(s.color ?? '')) ? String(s.color) : '#1b2560';
    if (s.pts.length < 2 || s.pts.length > 600) continue;
    const pts: { x: number; y: number; t: number }[] = [];
    for (const p of s.pts as { x?: unknown; y?: unknown; t?: unknown }[]) {
      const x = Number(p?.x);
      const y = Number(p?.y);
      const t = Number(p?.t);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      pts.push({
        x: Number(Math.max(0, Math.min(1, x)).toFixed(4)),
        y: Number(Math.max(0, Math.min(1, y)).toFixed(4)),
        t: Number.isFinite(t) ? Math.max(0, Math.min(60000, Math.round(t))) : 0,
      });
      totalPts++;
      if (totalPts > 2400) break;
    }
    if (pts.length >= 2) out.push({ color, pts });
    if (totalPts > 2400) break;
  }

  return out.length > 0 ? out : null;
}

export async function GET(): Promise<Response> {
  const sql = getSql();
  if (!sql) return json({ error: 'DATABASE_URL not configured' }, 503);

  try {
    const rows = await sql`
      SELECT id, name, note, tool, color, created_label, tilt, strokes, hearts, creator
      FROM guestbook_entries
      ORDER BY creator DESC, created_at DESC
      LIMIT 60
    `;

    const entries = rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      note: String(r.note),
      tool: String(r.tool),
      color: String(r.color),
      createdAt: String(r.created_label),
      tilt: Number(r.tilt) || 0,
      strokes: r.strokes,
      hearts: Number(r.hearts) || 0,
      creator: Boolean(r.creator),
    }));

    return json({ entries });
  } catch (err) {
    console.error('GET /api/guestbook failed:', err);
    return json({ error: 'Database read failed' }, 500);
  }
}

export async function POST(req: Request): Promise<Response> {
  const sql = getSql();
  if (!sql) return json({ error: 'DATABASE_URL not configured' }, 503);

  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Heart reaction on an existing guestbook sticky note
    if (body.action === 'heart') {
      const id = String(body.id ?? '').trim();
      if (!ALLOWED_ID_RE.test(id)) return json({ error: 'Invalid entry id' }, 400);
      const rows = await sql`
        UPDATE guestbook_entries
        SET hearts = hearts + 1
        WHERE id = ${id}
        RETURNING id, hearts
      `;
      if (!rows.length) return json({ error: 'Not found' }, 404);
      return json({ id, hearts: Number(rows[0].hearts) });
    }

    const name = String(body.name ?? '').trim().slice(0, 32) || 'anonymous visitor';
    const note = String(body.note ?? '').trim().slice(0, 100) || 'Signed from the studio desk.';
    const tool = String(body.tool ?? 'notebook');
    const color = HEX_RE.test(String(body.color ?? '')) ? String(body.color) : '#1b2560';
    const rawTilt = Number(body.tilt);
    const tilt = Number.isFinite(rawTilt) ? Math.max(-4, Math.min(4, rawTilt)) : 0;

    if (!ALLOWED_TOOLS.has(tool)) return json({ error: 'Invalid tool' }, 400);
    const strokes = sanitizeStrokes(body.strokes);
    if (!strokes) return json({ error: 'Signature strokes required' }, 400);

    const id = `cap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const createdAt = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    await sql`
      INSERT INTO guestbook_entries (id, name, note, tool, color, created_label, tilt, strokes, hearts, creator)
      VALUES (${id}, ${name}, ${note}, ${tool}, ${color}, ${createdAt}, ${tilt}, ${JSON.stringify(strokes)}::jsonb, 0, FALSE)
    `;

    return json({
      entry: { id, name, note, tool, color, createdAt, tilt, strokes, hearts: 0, creator: false },
    }, 201);
  } catch (err) {
    console.error('POST /api/guestbook failed:', err);
    return json({ error: 'Database write failed' }, 500);
  }
}
