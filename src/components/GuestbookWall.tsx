import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInk } from '../context/InkContext';
import { WORLDS, type WorldTheme } from '../data/themes';
import { playCapClick, playNibScratch, playWaxStamp } from '../lib/inkAudio';
import {
  downloadCapsuleCard,
  drawSignatureStroke,
  loadGuestbook,
  renderSignature,
  saveGuestbook,
  stickyPaperForTool,
  type GuestbookEntry,
  type SigStroke,
} from '../lib/signatureTool';

function inkOnBg(hex: string): string {
  const m = hex.replace('#', '');
  if (m.length !== 6) return '#fffdf8';
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? '#151218' : '#fffdf8';
}

const TOOL_SHORT: Record<WorldTheme, string> = {
  notebook: 'fountain pen',
  thread: 'embroidery needle',
  neon: 'neon torch',
  plane: 'skywriting plane',
  lantern: 'firefly lantern',
  blueprint: 'CAD stylus',
  chalkboard: 'slate chalk',
  dossier: 'red pencil',
};

interface Spark {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

/** Pinned sticky note with 3D hover tilt, glossy glare, live tool-tracked replay & global heart stamp! */
function SignedStickyCard({
  entry,
  isNew,
  onHeart,
  onDelete,
}: {
  entry: GuestbookEntry;
  isNew: boolean;
  onHeart: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const { soundRef, reducedMotion } = useInk();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [replaying, setReplaying] = useState(false);
  const [ghostTool, setGhostTool] = useState<{ x: number; y: number; tilt: number } | null>(null);
  const [popHeart, setPopHeart] = useState(false);

  const paper = stickyPaperForTool(entry.tool);
  const toolCfg = WORLDS[entry.tool];
  const tipX = toolCfg.defaultPoints.nibTip.x / toolCfg.defaultPoints.width;
  const tipY = toolCfg.defaultPoints.nibTip.y / toolCfg.defaultPoints.height;
  const toolW = entry.tool === 'lantern' ? 30 : entry.tool === 'plane' ? 36 : 62;

  const drawFull = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    renderSignature(ctx, entry.strokes, entry.tool, c.width, c.height, true);
  }, [entry.strokes, entry.tool]);

  useEffect(() => {
    drawFull();
  }, [drawFull]);

  const handleReplay = () => {
    const c = canvasRef.current;
    if (!c || entry.strokes.length === 0) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    if (reducedMotion) {
      drawFull();
      return;
    }
    setReplaying(true);
    playCapClick(soundRef.current);

    const flat: { strokeIdx: number; ptIdx: number }[] = [];
    entry.strokes.forEach((st, sIdx) => {
      st.pts.forEach((_, pIdx) => {
        if (pIdx > 0) flat.push({ strokeIdx: sIdx, ptIdx: pIdx + 1 });
      });
    });

    let cursor = 0;
    let prevX = 0;
    const step = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      const speed = Math.max(1, Math.ceil(flat.length / 48));
      cursor = Math.min(flat.length, cursor + speed);
      const target = flat[cursor - 1];
      if (target) {
        for (let i = 0; i < target.strokeIdx; i++) {
          drawSignatureStroke(ctx, entry.strokes[i], entry.tool, c.width, c.height, undefined, i * 97);
        }
        const curStroke = entry.strokes[target.strokeIdx];
        drawSignatureStroke(ctx, curStroke, entry.tool, c.width, c.height, target.ptIdx, target.strokeIdx * 97);
        const pt = curStroke.pts[Math.min(curStroke.pts.length - 1, target.ptIdx - 1)];
        const vx = (pt.x - prevX) * 100;
        prevX = pt.x;
        setGhostTool({ x: pt.x * 100, y: pt.y * 100, tilt: Math.max(-14, Math.min(14, vx * 1.4)) });
      }
      if (cursor < flat.length) {
        requestAnimationFrame(step);
      } else {
        setGhostTool(null);
        setReplaying(false);
      }
    };
    requestAnimationFrame(step);
  };

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - py) * 8).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };
  const onLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  const hearts = entry.hearts ?? 0;

  return (
    <article
      className={`capsule-card capsule-card--${entry.tool}${isNew ? ' is-slam-in' : ''}`}
      style={{
        background: paper.bg,
        color: paper.fg,
        borderColor: paper.border,
        '--c-tilt': `${entry.tilt}deg`,
        '--c-col': entry.color,
      } as React.CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span className="polaroid-glare" aria-hidden="true" />

      {entry.tool === 'plane' || entry.tool === 'dossier' ? (
        <img className="capsule-pin-img" src="/assets/props/pin.png" alt="" aria-hidden="true" draggable={false} />
      ) : entry.tool === 'notebook' ? (
        <span className="capsule-tape" aria-hidden="true" />
      ) : (
        <span className="capsule-pin-dot" style={{ background: entry.color }} aria-hidden="true" />
      )}

      <div className="capsule-card-head">
        <span className="capsule-tool-badge" style={{ color: paper.muted }}>
          <i style={{ background: entry.color }} />
          {TOOL_SHORT[entry.tool]}
        </span>
        <span className="capsule-date" style={{ color: paper.muted }}>{entry.createdAt}</span>
      </div>

      <button
        type="button"
        className="capsule-sig-btn"
        onClick={handleReplay}
        title="Click to replay this signature live with its original tool!"
        aria-label={`Replay ${entry.name}'s signature`}
      >
        <canvas ref={canvasRef} width={340} height={130} />
        {/* Real miniature world tool flies across the signature during replay! */}
        {ghostTool && (
          <img
            className="capsule-replay-tool"
            src={toolCfg.toolSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              width: `${toolW}px`,
              left: `${ghostTool.x}%`,
              top: `${ghostTool.y}%`,
              transform: `translate(${-tipX * 100}%, ${-tipY * 100}%) rotate(${ghostTool.tilt}deg)`,
            }}
          />
        )}
        <span className="capsule-replay-chip">{replaying ? 'drawing…' : 'replay ↻'}</span>
      </button>

      <p className="capsule-note">{entry.note}</p>

      <div className="capsule-card-foot">
        <span className="capsule-author" style={{ color: paper.dark ? entry.color : paper.fg }}>
          — {entry.name}
          {entry.creator && <em className="capsule-creator-tag">creator</em>}
        </span>
        <div className="capsule-card-btns">
          <button
            type="button"
            className={`capsule-heart-btn${popHeart ? ' is-pop' : ''}`}
            onClick={() => {
              playWaxStamp(soundRef.current, entry.tool);
              setPopHeart(true);
              window.setTimeout(() => setPopHeart(false), 360);
              onHeart(entry.id);
            }}
            title="Stamp a heart on this note"
            aria-label={`Heart ${entry.name}'s note (${hearts})`}
          >
            ♥{hearts > 0 ? ` ${hearts}` : ''}
          </button>
          <button
            type="button"
            onClick={() => downloadCapsuleCard(entry)}
            title="Download as PNG sticker"
            aria-label="Download capsule sticker PNG"
          >
            ↓ png
          </button>
          {onDelete && !entry.creator && (
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              title="Remove local note"
              aria-label="Remove note"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function GuestbookWall() {
  const { theme, ink, soundRef, reducedMotion } = useInk();
  const cfg = WORLDS[theme];
  const paper = stickyPaperForTool(theme);

  const [entries, setEntries] = useState<GuestbookEntry[]>(() => loadGuestbook());
  const [syncMode, setSyncMode] = useState<'connecting' | 'live' | 'local'>('connecting');
  const [toolFilter, setToolFilter] = useState<'all' | WorldTheme>('all');
  const [strokes, setStrokes] = useState<SigStroke[]>([]);
  const [activeColor, setActiveColor] = useState(ink);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false, down: false, tilt: 0 });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const padRef = useRef<HTMLCanvasElement>(null);
  const padWrapRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SigStroke | null>(null);
  const strokeStartRef = useRef(0);
  const prevXRef = useRef(0);
  const sparkSeq = useRef(0);

  useEffect(() => {
    setActiveColor(cfg.palette[0].hex);
  }, [theme, cfg.palette]);

  useEffect(() => {
    saveGuestbook(entries);
  }, [entries]);

  // Hydrate shared signatures from Neon Postgres API (fallback seamlessly to localStorage)
  useEffect(() => {
    let active = true;
    fetch('/api/guestbook', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error('offline');
        return (await r.json()) as { entries: GuestbookEntry[] };
      })
      .then((data) => {
        if (!active) return;
        setSyncMode('live');
        if (Array.isArray(data.entries) && data.entries.length > 0) {
          setEntries(data.entries);
        }
      })
      .catch(() => {
        if (active) setSyncMode('local');
      });
    return () => {
      active = false;
    };
  }, []);

  const usedTools = useMemo(() => {
    const s = new Set<WorldTheme>();
    for (const e of entries) s.add(e.tool);
    return Array.from(s);
  }, [entries]);

  const visibleEntries = useMemo(
    () => (toolFilter === 'all' ? entries : entries.filter((e) => e.tool === toolFilter)),
    [entries, toolFilter]
  );

  const redrawPad = useCallback(
    (list: SigStroke[]) => {
      const c = padRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      renderSignature(ctx, list, theme, c.width, c.height, true);
    },
    [theme]
  );

  useEffect(() => {
    redrawPad(strokes);
  }, [strokes, redrawPad]);

  const normPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = padRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
      px: e.clientX - r.left,
      py: e.clientY - r.top,
    };
  };

  const emitSpark = (x: number, y: number, color: string) => {
    if (reducedMotion || (theme !== 'neon' && theme !== 'lantern' && theme !== 'chalkboard')) return;
    const id = ++sparkSeq.current;
    const sp: Spark = {
      id,
      x,
      y,
      dx: (Math.random() - 0.5) * 40,
      dy: (Math.random() - 0.8) * 36,
      color: theme === 'chalkboard' ? '#f3f1e7' : color,
    };
    setSparks((prev) => [...prev.slice(-18), sp]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== id));
    }, 520);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = normPoint(e);
    strokeStartRef.current = performance.now();
    prevXRef.current = pt.px;
    drawingRef.current = { color: activeColor, pts: [{ x: pt.x, y: pt.y, t: 0 }] };
    setCursor({ x: pt.px, y: pt.py, visible: e.pointerType !== 'touch', down: true, tilt: 0 });
    playNibScratch(soundRef.current, theme);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = normPoint(e);
    const vx = pt.px - prevXRef.current;
    prevXRef.current = pt.px;
    const tilt = Math.max(-12, Math.min(12, vx * 0.75));
    setCursor({ x: pt.px, y: pt.py, visible: e.pointerType !== 'touch', down: !!drawingRef.current, tilt });

    const st = drawingRef.current;
    if (!st) return;
    const last = st.pts[st.pts.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.004) return;
    st.pts.push({ x: pt.x, y: pt.y, t: Math.round(performance.now() - strokeStartRef.current) });

    const c = padRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      renderSignature(ctx, strokes, theme, c.width, c.height, false);
      drawSignatureStroke(ctx, st, theme, c.width, c.height, undefined, strokes.length * 97);
    }
    playNibScratch(soundRef.current, theme);
    if (Math.abs(vx) > 2.4) emitSpark(pt.px, pt.py, activeColor);
  };

  const finishStroke = () => {
    const st = drawingRef.current;
    drawingRef.current = null;
    setCursor((prev) => ({ ...prev, down: false, tilt: 0 }));
    if (st && st.pts.length >= 2) {
      setStrokes((prev) => [...prev, st]);
    }
  };

  const handleReplayPad = () => {
    const c = padRef.current;
    if (!c || strokes.length === 0) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    if (reducedMotion) {
      redrawPad(strokes);
      return;
    }
    const flat: { sIdx: number; pIdx: number }[] = [];
    strokes.forEach((st, sIdx) => st.pts.forEach((_, pIdx) => pIdx > 0 && flat.push({ sIdx, pIdx: pIdx + 1 })));
    let i = 0;
    const tick = () => {
      i = Math.min(flat.length, i + Math.max(1, Math.ceil(flat.length / 40)));
      const cur = flat[i - 1];
      ctx.clearRect(0, 0, c.width, c.height);
      if (cur) {
        for (let k = 0; k < cur.sIdx; k++) {
          drawSignatureStroke(ctx, strokes[k], theme, c.width, c.height, undefined, k * 97);
        }
        drawSignatureStroke(ctx, strokes[cur.sIdx], theme, c.width, c.height, cur.pIdx, cur.sIdx * 97);
      }
      if (i < flat.length) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const handleHeartEntry = (id: string) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, hearts: (item.hearts ?? 0) + 1 } : item))
    );
    fetch('/api/guestbook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'heart', id }),
    })
      .then(async (r) => (r.ok ? ((await r.json()) as { id: string; hearts: number }) : null))
      .then((res) => {
        if (!res) return;
        setSyncMode('live');
        setEntries((prev) =>
          prev.map((item) => (item.id === res.id ? { ...item, hearts: Math.max(item.hearts ?? 0, res.hearts) } : item))
        );
      })
      .catch(() => {});
  };

  const handlePinNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (strokes.length === 0) {
      setStatusMsg('Doodle your signature above first!');
      return;
    }
    if (submitting) return;
    setSubmitting(true);

    const cleanNote = note.trim() || 'Signed with love from the desk.';
    const cleanName = name.trim() || 'anonymous visitor';
    const d = new Date();
    const createdAt = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const tilt = Number(((Math.random() - 0.5) * 4.8).toFixed(1));

    let savedEntry: GuestbookEntry | null = null;
    try {
      const r = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, note: cleanNote, tool: theme, color: activeColor, tilt, strokes }),
      });
      if (r.ok) {
        const data = (await r.json()) as { entry: GuestbookEntry };
        savedEntry = data.entry;
        setSyncMode('live');
      }
    } catch {
      // Fall back gracefully to local entry
    }

    const entry: GuestbookEntry = savedEntry ?? {
      id: `cap-${Date.now()}`,
      name: cleanName,
      note: cleanNote,
      tool: theme,
      color: activeColor,
      createdAt,
      tilt,
      strokes,
      hearts: 0,
    };

    playWaxStamp(soundRef.current, theme);
    setEntries((prev) => [entry, ...prev]);
    setLastAddedId(entry.id);
    window.setTimeout(() => setLastAddedId((id) => (id === entry.id ? null : id)), 800);
    setStrokes([]);
    setNote('');
    setName('');
    setToolFilter('all');
    setSubmitting(false);
    setStatusMsg(
      savedEntry
        ? 'Pinned globally to the wall! Everyone visiting will see your signature.'
        : 'Pinned locally! Click your signature anytime to replay it.'
    );
    window.setTimeout(() => setStatusMsg(null), 3600);
  };

  const tipRatioX = cfg.defaultPoints.nibTip.x / cfg.defaultPoints.width;
  const tipRatioY = cfg.defaultPoints.nibTip.y / cfg.defaultPoints.height;
  const toolPreviewSize = theme === 'lantern' ? 42 : theme === 'plane' ? 48 : 88;

  return (
    <div className="guestbook-wrap">
      <form
        className={`signer-card signer-card--${theme}`}
        onSubmit={handlePinNote}
        style={{
          background: paper.bg,
          color: paper.fg,
          borderColor: paper.border,
          '--s-col': activeColor,
        } as React.CSSProperties}
      >
        <div className="signer-head">
          <div>
            <span className="signer-kicker" style={{ color: paper.muted }}>
              ACTIVE TOOL · {TOOL_SHORT[theme].toUpperCase()}
            </span>
            <h2 className="signer-title">Sign the sticky note</h2>
          </div>

          <div className="signer-swatches" role="group" aria-label="Tool color palette">
            {cfg.palette.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                className={`signer-swatch${activeColor === sw.hex ? ' is-active' : ''}`}
                style={{ background: sw.hex }}
                onClick={() => {
                  playCapClick(soundRef.current);
                  setActiveColor(sw.hex);
                }}
                aria-label={`Use ${sw.name} color`}
                title={sw.name}
              />
            ))}
          </div>
        </div>

        <div className={`signer-pad-wrap signer-pad-wrap--${theme}`} ref={padWrapRef}>
          <canvas
            ref={padRef}
            width={520}
            height={196}
            className="signer-canvas"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            onPointerLeave={() => {
              finishStroke();
              setCursor((prev) => ({ ...prev, visible: false }));
            }}
            aria-label={`Signature canvas using ${TOOL_SHORT[theme]}`}
          />

          {strokes.length === 0 && (
            <span className="signer-placeholder" style={{ color: paper.muted }} aria-hidden="true">
              doodle your signature here with the {TOOL_SHORT[theme]}…
            </span>
          )}

          <span className="signer-baseline" style={{ borderColor: paper.border }} aria-hidden="true" />

          {sparks.map((s) => (
            <i
              key={s.id}
              className="signer-spark"
              style={{
                left: `${s.x}px`,
                top: `${s.y}px`,
                background: s.color,
                '--dx': `${s.dx}px`,
                '--dy': `${s.dy}px`,
              } as React.CSSProperties}
              aria-hidden="true"
            />
          ))}

          {cursor.visible && (
            <img
              className={`signer-live-tool${cursor.down ? ' is-down' : ''}`}
              src={cfg.toolSrc}
              alt=""
              aria-hidden="true"
              draggable={false}
              style={{
                width: `${toolPreviewSize}px`,
                left: `${cursor.x}px`,
                top: `${cursor.y}px`,
                transform: `translate(${-tipRatioX * 100}%, ${-tipRatioY * 100}%) rotate(${cursor.tilt}deg)`,
              }}
            />
          )}
        </div>

        <div className="signer-tools">
          <button
            type="button"
            onClick={() => setStrokes((prev) => prev.slice(0, -1))}
            disabled={strokes.length === 0}
          >
            undo ↩
          </button>
          <button type="button" onClick={handleReplayPad} disabled={strokes.length === 0}>
            replay ↻
          </button>
          <button type="button" onClick={() => setStrokes([])} disabled={strokes.length === 0}>
            clear ✕
          </button>
          <span className="signer-hint" style={{ color: paper.muted }}>
            Switch worlds in the dock to mix tools!
          </span>
        </div>

        <div className="signer-fields">
          <input
            type="text"
            maxLength={90}
            placeholder="Leave a 1-line note for the time capsule…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="One-line note"
          />
          <div className="signer-submit-row">
            <input
              type="text"
              maxLength={28}
              placeholder="Your name / @handle"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Your name or handle"
            />
            <button
              type="submit"
              className="signer-pin-btn"
              disabled={submitting}
              style={{ background: activeColor, color: inkOnBg(activeColor) }}
            >
              {submitting ? 'pinning…' : 'pin to wall'}
            </button>
          </div>
        </div>

        {statusMsg && <p className="signer-status">{statusMsg}</p>}
      </form>

      <div className="capsule-wall-section">
        <div className="capsule-wall-head">
          <div>
            <span className="kicker" style={{ marginBottom: 4 }}>
              TIME CAPSULE WALL{' '}
              <span className={`sync-badge is-${syncMode}`}>
                <i />
                {syncMode === 'live' ? 'live DB' : syncMode === 'connecting' ? 'syncing' : 'local'}
              </span>
            </span>
            <p className="capsule-wall-sub">
              {entries.length} {entries.length === 1 ? 'note' : 'notes'} pinned · click any signature to watch its original tool draw it back live.
            </p>
          </div>

          {usedTools.length > 1 && (
            <div className="capsule-filters">
              <button
                type="button"
                className={`capsule-filter${toolFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => setToolFilter('all')}
              >
                All ({entries.length})
              </button>
              {usedTools.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`capsule-filter${toolFilter === t ? ' is-active' : ''}`}
                  onClick={() => setToolFilter(t)}
                >
                  {TOOL_SHORT[t]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="capsule-grid">
          {visibleEntries.map((entry) => (
            <SignedStickyCard
              key={entry.id}
              entry={entry}
              isNew={entry.id === lastAddedId}
              onHeart={handleHeartEntry}
              onDelete={syncMode === 'live' ? undefined : (id) => setEntries((prev) => prev.filter((item) => item.id !== id))}
            />
          ))}

          <div className="capsule-ghost-slot" aria-hidden="true">
            <span>your signature goes here</span>
            <small>
              {syncMode === 'live'
                ? 'synced globally on Neon Postgres'
                : 'saved locally on this browser'}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
