import { neon } from '@neondatabase/serverless';

const ALLOWED_CATEGORIES = new Set(['oss', 'companies', 'countries', 'startups', 'quests']);
const ALLOWED_ID_RE = /^[a-z0-9_-]{1,64}$/i;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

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

export async function GET(): Promise<Response> {
  const sql = getSql();
  if (!sql) return json({ error: 'DATABASE_URL not configured' }, 503);

  try {
    const [statsRows, customRows] = await Promise.all([
      sql`SELECT id, hearts, checks FROM dream_stats`,
      sql`SELECT id, category, title, note, accent, tilt FROM custom_dreams ORDER BY created_at DESC LIMIT 40`,
    ]);

    const hearts: Record<string, number> = {};
    const checks: Record<string, number> = {};
    for (const r of statsRows) {
      hearts[String(r.id)] = Number(r.hearts) || 0;
      checks[String(r.id)] = Number(r.checks) || 0;
    }

    const customDreams = customRows.map((r) => ({
      id: String(r.id),
      category: String(r.category),
      status: 'dream',
      tag: `${String(r.category).toUpperCase()} · PINNED`,
      title: String(r.title),
      note: String(r.note),
      year: 'PINNED',
      tilt: Number(r.tilt) || 0,
      stamp: 'PINNED',
      accent: String(r.accent),
      swatch: `linear-gradient(135deg, #1b1e29, ${String(r.accent)})`,
      custom: true,
    }));

    return json({ hearts, checks, customDreams });
  } catch (err) {
    console.error('GET /api/dreams failed:', err);
    return json({ error: 'Database read failed' }, 500);
  }
}

export async function POST(req: Request): Promise<Response> {
  const sql = getSql();
  if (!sql) return json({ error: 'DATABASE_URL not configured' }, 503);

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action ?? '');

    if (action === 'heart' || action === 'check') {
      const id = String(body.id ?? '').trim();
      if (!ALLOWED_ID_RE.test(id)) return json({ error: 'Invalid dream id' }, 400);

      if (action === 'heart') {
        const rows = await sql`
          INSERT INTO dream_stats (id, hearts, checks, updated_at)
          VALUES (${id}, 1, 0, NOW())
          ON CONFLICT (id) DO UPDATE
            SET hearts = dream_stats.hearts + 1, updated_at = NOW()
          RETURNING id, hearts, checks
        `;
        return json({ id, hearts: Number(rows[0].hearts), checks: Number(rows[0].checks) });
      }

      const delta = body.checked === false ? -1 : 1;
      const rows = await sql`
        INSERT INTO dream_stats (id, hearts, checks, updated_at)
        VALUES (${id}, 0, ${delta > 0 ? 1 : 0}, NOW())
        ON CONFLICT (id) DO UPDATE
          SET checks = GREATEST(0, dream_stats.checks + ${delta}), updated_at = NOW()
        RETURNING id, hearts, checks
      `;
      return json({ id, hearts: Number(rows[0].hearts), checks: Number(rows[0].checks) });
    }

    if (action === 'add_dream') {
      const title = String(body.title ?? '').trim().slice(0, 60);
      const note = String(body.note ?? '').trim().slice(0, 120) || 'Pinned by a visitor — rooting for this one.';
      const category = String(body.category ?? 'quests');
      const accent = HEX_RE.test(String(body.accent ?? '')) ? String(body.accent) : '#7a4f9e';
      const rawTilt = Number(body.tilt);
      const tilt = Number.isFinite(rawTilt) ? Math.max(-4, Math.min(4, rawTilt)) : 0;

      if (!title) return json({ error: 'Title is required' }, 400);
      if (!ALLOWED_CATEGORIES.has(category)) return json({ error: 'Invalid category' }, 400);

      const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      await sql`
        INSERT INTO custom_dreams (id, category, title, note, accent, tilt)
        VALUES (${id}, ${category}, ${title}, ${note}, ${accent}, ${tilt})
      `;
      await sql`
        INSERT INTO dream_stats (id, hearts, checks, updated_at)
        VALUES (${id}, 1, 0, NOW())
        ON CONFLICT (id) DO NOTHING
      `;

      return json({
        dream: {
          id,
          category,
          status: 'dream',
          tag: `${category.toUpperCase()} · PINNED`,
          title,
          note,
          year: 'PINNED',
          tilt,
          stamp: 'PINNED',
          accent,
          swatch: `linear-gradient(135deg, #1b1e29, ${accent})`,
          custom: true,
        },
      }, 201);
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (err) {
    console.error('POST /api/dreams failed:', err);
    return json({ error: 'Database write failed' }, 500);
  }
}
