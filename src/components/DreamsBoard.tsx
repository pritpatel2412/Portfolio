import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DREAM_CATEGORIES,
  INITIAL_DREAMS,
  loadDreamsState,
  saveDreamsState,
  type DreamCategory,
  type DreamItem,
  type DreamsPersistedState,
} from '../data/dreams';
import { useInk } from '../context/InkContext';
import { playCapClick, playWaxStamp } from '../lib/inkAudio';

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  color: string;
  glyph: string;
}

interface YarnSegment {
  id: string;
  cat: DreamCategory;
  d: string;
  color: string;
}

interface DreamsBoardProps {
  mode: 'drawer' | 'page';
}

const BOARD_TITLE: Record<string, { kicker: string; title: string }> = {
  notebook: { kicker: 'CORKBOARD · PRESS D ANYWHERE', title: 'Dreams & Bucket List' },
  thread: { kicker: 'PINNED TO LINEN · [D]', title: 'Next Patterns & Stitches' },
  neon: { kicker: 'BACK-ALLEY WALL · [D]', title: 'Signs Still To Light' },
  plane: { kicker: 'FLIGHT LOG · [D]', title: 'Destinations & Flight Plan' },
  lantern: { kicker: 'CONSTELLATION MAP · [D]', title: 'Stars I Am Chasing' },
  blueprint: { kicker: 'SPEC SHEET · REV. NEXT [D]', title: 'Roadmap & Open Specs' },
  chalkboard: { kicker: 'BOARD 02 · [D]', title: 'Problems Worth Solving' },
  dossier: { kicker: 'CASE FILE · NEXT CHAPTER [D]', title: 'Evidence & Ambitions' },
};

export function DreamsBoard({ mode }: DreamsBoardProps) {
  const { theme, ink, soundRef, reducedMotion } = useInk();
  const [open, setOpen] = useState(mode === 'page');
  const [filter, setFilter] = useState<'all' | DreamCategory>('all');
  const [state, setState] = useState<DreamsPersistedState>(() => loadDreamsState());
  const [syncMode, setSyncMode] = useState<'connecting' | 'live' | 'local'>('connecting');
  const [yarns, setYarns] = useState<YarnSegment[]>([]);
  const [pluckedCat, setPluckedCat] = useState<DreamCategory | null>(null);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);
  const [slammedId, setSlammedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newCat, setNewCat] = useState<DreamCategory>('quests');
  const [dragging, setDragging] = useState<{
    id: string;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  } | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const burstSeq = useRef(0);

  useEffect(() => {
    saveDreamsState(state);
  }, [state]);

  // Hydrate shared hearts & community dreams from Neon Postgres API (graceful localStorage fallback)
  useEffect(() => {
    if (mode === 'drawer' && !open) return;
    let active = true;
    fetch('/api/dreams', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) throw new Error('offline');
        return (await r.json()) as {
          hearts: Record<string, number>;
          checks: Record<string, number>;
          customDreams: DreamItem[];
        };
      })
      .then((data) => {
        if (!active) return;
        setSyncMode('live');
        setState((prev) => {
          const seen = new Set<string>();
          const mergedCustom: DreamItem[] = [];
          for (const item of [...(data.customDreams ?? []), ...prev.customDreams]) {
            if (seen.has(item.id)) continue;
            seen.add(item.id);
            mergedCustom.push(item);
          }
          const mergedHearts: Record<string, number> = { ...prev.hearts };
          for (const [k, v] of Object.entries(data.hearts ?? {})) {
            mergedHearts[k] = Math.max(mergedHearts[k] ?? 0, Number(v) || 0);
          }
          return { ...prev, hearts: mergedHearts, customDreams: mergedCustom };
        });
      })
      .catch(() => {
        if (active) setSyncMode('local');
      });
    return () => {
      active = false;
    };
  }, [mode, open]);

  // Global secret D key + custom open event (drawer mode only)
  useEffect(() => {
    if (mode !== 'drawer') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        playCapClick(soundRef.current);
        setOpen((v) => !v);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    const onCustom = () => {
      playCapClick(soundRef.current);
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-dreams-board', onCustom);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-dreams-board', onCustom);
    };
  }, [mode, open, soundRef]);

  useEffect(() => {
    if (mode !== 'drawer' || !open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mode, open]);

  const allDreams = useMemo<DreamItem[]>(
    () => [...state.customDreams, ...INITIAL_DREAMS],
    [state.customDreams]
  );

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allDreams.length };
    for (const d of allDreams) counts[d.category] = (counts[d.category] ?? 0) + 1;
    return counts;
  }, [allDreams]);

  const visibleDreams = useMemo(
    () => (filter === 'all' ? allDreams : allDreams.filter((d) => d.category === filter)),
    [allDreams, filter]
  );

  const stats = useMemo(() => {
    const doneCount = allDreams.filter(
      (d) => d.status === 'done' || state.checkedIds.includes(d.id)
    ).length;
    const totalHearts = Object.values(state.hearts).reduce((a, b) => a + b, 0);
    return {
      done: doneCount,
      total: allDreams.length,
      hearts: totalHearts,
      pct: allDreams.length ? doneCount / allDreams.length : 0,
    };
  }, [allDreams, state.checkedIds, state.hearts]);

  const computeYarns = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const gr = grid.getBoundingClientRect();
    if (gr.width === 0) return;

    const byCat = new Map<DreamCategory, { id: string; x: number; y: number; color: string }[]>();
    for (const item of visibleDreams) {
      const btn = pinRefs.current[item.id];
      if (!btn) continue;
      const r = btn.getBoundingClientRect();
      const pt = {
        id: item.id,
        x: r.left - gr.left + r.width * 0.5,
        y: r.top - gr.top + r.height * 0.42,
        color: item.accent,
      };
      const arr = byCat.get(item.category) ?? [];
      arr.push(pt);
      byCat.set(item.category, arr);
    }

    const next: YarnSegment[] = [];
    byCat.forEach((pts, cat) => {
      if (filter === 'all' && pts.length < 2) return;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        if (dist > 780) continue;
        const mx = (a.x + b.x) * 0.5;
        const droop = Math.min(54, 18 + dist * 0.085);
        const my = (a.y + b.y) * 0.5 + droop;
        next.push({
          id: `${cat}-${a.id}-${b.id}`,
          cat,
          d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
          color: theme === 'neon' || theme === 'lantern' ? a.color : theme === 'blueprint' ? '#5ce1e6' : '#c93a2e',
        });
      }
    });
    setYarns(next);
  }, [visibleDreams, filter, theme]);

  useEffect(() => {
    if (mode === 'drawer' && !open) return;
    const id = requestAnimationFrame(computeYarns);
    const t = window.setTimeout(computeYarns, 180);
    const ro = new ResizeObserver(computeYarns);
    if (gridRef.current) ro.observe(gridRef.current);
    window.addEventListener('resize', computeYarns);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(t);
      ro.disconnect();
      window.removeEventListener('resize', computeYarns);
    };
  }, [mode, open, computeYarns, state.offsets]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const dx = Math.max(-68, Math.min(68, dragging.baseX + (e.clientX - dragging.startX)));
      const dy = Math.max(-44, Math.min(44, dragging.baseY + (e.clientY - dragging.startY)));
      setState((prev) => ({
        ...prev,
        offsets: { ...prev.offsets, [dragging.id]: { x: Math.round(dx), y: Math.round(dy) } },
      }));
    };
    const onUp = () => setDragging(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging]);

  const spawnBurst = (btn: HTMLButtonElement | null, color: string, kind: 'heart' | 'check') => {
    if (reducedMotion || !btn || !boardRef.current) return;
    const br = btn.getBoundingClientRect();
    const root = boardRef.current.getBoundingClientRect();
    const cx = br.left - root.left + br.width * 0.5;
    const cy = br.top - root.top + br.height * 0.5;
    const glyphs = kind === 'heart' ? ['♥', '✦', '♥', '•', '♥', '✦', '•', '♥'] : ['✓', '✦', '•', '✓', '✦', '•'];
    const particles: BurstParticle[] = glyphs.map((glyph, i) => {
      const ang = (i / glyphs.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 46 + Math.random() * 48;
      return {
        id: ++burstSeq.current,
        x: cx,
        y: cy,
        dx: Math.cos(ang) * spd,
        dy: Math.sin(ang) * spd - 16,
        rot: (Math.random() - 0.5) * 58,
        color: i % 2 === 0 ? color : '#ff5a36',
        glyph,
      };
    });
    setBursts((prev) => [...prev, ...particles]);
    window.setTimeout(() => {
      const ids = new Set(particles.map((p) => p.id));
      setBursts((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 780);
  };

  const handlePinStamp = (item: DreamItem) => {
    playWaxStamp(soundRef.current, theme);
    setSlammedId(item.id);
    setPluckedCat(item.category);
    window.setTimeout(() => setSlammedId((id) => (id === item.id ? null : id)), 420);
    window.setTimeout(() => setPluckedCat((c) => (c === item.category ? null : c)), 620);
    spawnBurst(pinRefs.current[item.id], item.accent, 'heart');

    // Optimistic increment
    setState((prev) => ({
      ...prev,
      hearts: { ...prev.hearts, [item.id]: (prev.hearts[item.id] ?? 0) + 1 },
      heartedIds: prev.heartedIds.includes(item.id)
        ? prev.heartedIds
        : [...prev.heartedIds, item.id],
    }));

    // Sync globally to Neon Postgres
    fetch('/api/dreams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'heart', id: item.id }),
    })
      .then(async (r) => (r.ok ? ((await r.json()) as { id: string; hearts: number }) : null))
      .then((res) => {
        if (!res) return;
        setSyncMode('live');
        setState((prev) => ({
          ...prev,
          hearts: { ...prev.hearts, [res.id]: Math.max(prev.hearts[res.id] ?? 0, res.hearts) },
        }));
      })
      .catch(() => {});
  };

  const handleToggleCheck = (item: DreamItem, btn: HTMLButtonElement) => {
    playCapClick(soundRef.current);
    const already = state.checkedIds.includes(item.id);
    if (!already) spawnBurst(btn, item.accent, 'check');
    setState((prev) => ({
      ...prev,
      checkedIds: already
        ? prev.checkedIds.filter((id) => id !== item.id)
        : [...prev.checkedIds, item.id],
    }));

    fetch('/api/dreams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'check', id: item.id, checked: !already }),
    }).catch(() => {});
  };

  const handleAddDream = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const catMeta = DREAM_CATEGORIES.find((c) => c.id === newCat) ?? DREAM_CATEGORIES[5];
    const tilt = Number(((Math.random() - 0.5) * 4.4).toFixed(1));
    const localNote = newNote.trim() || 'Added to the pinboard — rooting for this one.';

    playWaxStamp(soundRef.current, theme);
    setNewTitle('');
    setNewNote('');
    setAdding(false);
    setFilter('all');

    let created: DreamItem | null = null;
    try {
      const r = await fetch('/api/dreams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add_dream', category: newCat, title, note: localNote, accent: catMeta.color, tilt }),
      });
      if (r.ok) {
        const data = (await r.json()) as { dream: DreamItem };
        created = data.dream;
        setSyncMode('live');
      }
    } catch {
      // Fallback locally below
    }

    const finalDream: DreamItem = created ?? {
      id: `custom-${Date.now()}`,
      category: newCat,
      status: 'dream',
      tag: `${catMeta.short.toUpperCase()} · PINNED`,
      title,
      note: localNote,
      year: 'PINNED',
      tilt,
      stamp: 'PINNED',
      accent: catMeta.color,
      swatch: `linear-gradient(135deg, #1b1e29, ${catMeta.color})`,
      custom: true,
    };

    setState((prev) => ({
      ...prev,
      customDreams: [finalDream, ...prev.customDreams],
      hearts: { ...prev.hearts, [finalDream.id]: 1 },
      heartedIds: [...prev.heartedIds, finalDream.id],
    }));
  };

  // GPU-only 3D polaroid tilt + glare sheen on pointer hover
  const onCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || dragging || e.pointerType === 'touch') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };
  const onCardPointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const resetLayout = () => {
    playCapClick(soundRef.current);
    setState((prev) => ({ ...prev, offsets: {} }));
  };

  if (mode === 'drawer' && !open) return null;

  const meta = BOARD_TITLE[theme] ?? BOARD_TITLE.notebook;
  const ringR = 16;
  const ringC = 2 * Math.PI * ringR;
  const hasOffsets = Object.keys(state.offsets).length > 0;

  const content = (
    <div
      ref={boardRef}
      className={`dreams-board dreams-board--${theme}${mode === 'drawer' ? ' is-drawer' : ' is-page'}`}
      role={mode === 'drawer' ? 'dialog' : 'region'}
      aria-modal={mode === 'drawer' ? true : undefined}
      aria-label="Dreams and Bucket List interactive pinboard"
    >
      {/* Decorative brass corner thumbtacks for corkboard depth */}
      <span className="board-tack board-tack--tl" aria-hidden="true" />
      <span className="board-tack board-tack--tr" aria-hidden="true" />
      <span className="board-tack board-tack--bl" aria-hidden="true" />
      <span className="board-tack board-tack--br" aria-hidden="true" />

      <div className="pin-burst-layer" aria-hidden="true">
        {bursts.map((p) => (
          <span
            key={p.id}
            className="pin-burst-p"
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              color: p.color,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
            } as React.CSSProperties}
          >
            {p.glyph}
          </span>
        ))}
      </div>

      <div className="dreams-head">
        <div className="dreams-head-left">
          <div className="dreams-ring-wrap" title={`${stats.done} of ${stats.total} completed or checked`}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle className="dreams-ring-bg" cx="20" cy="20" r={ringR} />
              <circle
                className="dreams-ring-fg"
                cx="20"
                cy="20"
                r={ringR}
                style={{
                  stroke: ink,
                  strokeDasharray: ringC,
                  strokeDashoffset: ringC * (1 - stats.pct),
                }}
              />
            </svg>
            <span>{stats.done}/{stats.total}</span>
          </div>
          <div>
            <p className="dreams-kicker">
              {meta.kicker}{' '}
              <span className={`sync-badge is-${syncMode}`}>
                <i />
                {syncMode === 'live' ? 'live DB' : syncMode === 'connecting' ? 'syncing' : 'local'}
              </span>
            </p>
            <h2 className="dreams-title">{meta.title}</h2>
          </div>
        </div>

        <div className="dreams-head-actions">
          <span key={stats.hearts} className="dreams-stat-pill is-pop" title="Total shared hearts across visitors">
            ♥ {stats.hearts}
          </span>
          <button type="button" className="dreams-action-btn" onClick={() => setAdding((v) => !v)}>
            {adding ? 'cancel' : '+ pin an idea'}
          </button>
          {hasOffsets && (
            <button type="button" className="dreams-action-btn" onClick={resetLayout} title="Snap polaroids back">
              reset pins
            </button>
          )}
          <Link
            to="/guestbook"
            className="dreams-action-btn is-accent"
            onClick={() => {
              if (mode === 'drawer') setOpen(false);
            }}
          >
            sign wall ✎
          </Link>
          {mode === 'drawer' ? (
            <button
              type="button"
              className="dreams-close-btn"
              onClick={() => setOpen(false)}
              aria-label="Close dreams pinboard"
            >
              esc ✕
            </button>
          ) : (
            <Link to="/" className="dreams-close-btn">
              home ↗
            </Link>
          )}
        </div>
      </div>

      <div className="dreams-filters" role="tablist" aria-label="Filter dream pins">
        {DREAM_CATEGORIES.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`dreams-filter${active ? ' is-active' : ''}`}
              style={active ? ({ '--cat-col': cat.color } as React.CSSProperties) : undefined}
              onClick={() => {
                playCapClick(soundRef.current);
                setFilter(cat.id);
              }}
            >
              <i style={{ background: cat.color }} />
              {cat.label}
              <span className="dreams-filter-count">{catCounts[cat.id] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {adding && (
        <form className="dreams-composer" onSubmit={handleAddDream}>
          <input
            type="text"
            maxLength={60}
            required
            placeholder="Suggest a dream, city, or 3 AM side-quest…"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <input
            type="text"
            maxLength={120}
            placeholder="Short 1-line note (optional)"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
          />
          <select value={newCat} onChange={(e) => setNewCat(e.target.value as DreamCategory)} aria-label="Category">
            {DREAM_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <button type="submit" className="dreams-composer-submit">
            pin it
          </button>
        </form>
      )}

      <p className="dreams-hint">
        Click any <b>red push pin</b> to stamp a global heart · hover for 3D tilt · drag cards to stretch the yarn · double-click to snap back.
      </p>

      <div className="dreams-wall" ref={gridRef}>
        <svg className="dreams-yarn-svg" aria-hidden="true">
          {yarns.map((y) => (
            <path
              key={y.id}
              d={y.d}
              stroke={y.color}
              className={`dreams-yarn-path${pluckedCat === y.cat ? ' is-plucked' : ''}`}
            />
          ))}
        </svg>

        <div className="dreams-grid">
          {visibleDreams.map((item, idx) => {
            const heartCount = state.hearts[item.id] ?? 0;
            const hearted = state.heartedIds.includes(item.id) || heartCount > 0;
            const checked = item.status === 'done' || state.checkedIds.includes(item.id);
            const off = state.offsets[item.id] ?? { x: 0, y: 0 };
            const isSlammed = slammedId === item.id;
            const isDragged = dragging?.id === item.id;

            return (
              <article
                key={item.id}
                className={`polaroid${checked ? ' is-checked' : ''}${isSlammed ? ' is-slammed' : ''}${isDragged ? ' is-dragging' : ''}`}
                style={{
                  '--p-tilt': `${item.tilt}deg`,
                  '--p-x': `${off.x}px`,
                  '--p-y': `${off.y}px`,
                  '--p-delay': `${Math.min(idx * 30, 340)}ms`,
                  '--p-acc': item.accent,
                } as React.CSSProperties}
                onPointerMove={onCardPointerMove}
                onPointerLeave={onCardPointerLeave}
                onDoubleClick={() => {
                  if (off.x || off.y) {
                    setState((prev) => {
                      const next = { ...prev.offsets };
                      delete next[item.id];
                      return { ...prev, offsets: next };
                    });
                  }
                }}
              >
                <span className="polaroid-glare" aria-hidden="true" />

                <button
                  ref={(el) => {
                    pinRefs.current[item.id] = el;
                  }}
                  type="button"
                  className={`polaroid-pin${isSlammed ? ' is-slam' : ''}${hearted ? ' is-hearted' : ''}`}
                  onClick={() => handlePinStamp(item)}
                  aria-label={`Stamp heart on ${item.title} (${heartCount} hearts)`}
                  title="Click push pin to stamp a heart!"
                >
                  <img src="/assets/props/pin.png" alt="" draggable={false} />
                </button>

                <div
                  className="polaroid-frame"
                  style={{ background: item.image ? undefined : item.swatch }}
                  onPointerDown={(e) => {
                    if (window.matchMedia('(pointer: coarse)').matches) return;
                    if ((e.target as HTMLElement).closest('button')) return;
                    setDragging({
                      id: item.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      baseX: off.x,
                      baseY: off.y,
                    });
                  }}
                >
                  {item.image ? (
                    <img src={item.image} alt="" loading="lazy" draggable={false} />
                  ) : (
                    <div className="polaroid-swatch-art" aria-hidden="true">
                      <span>{item.year}</span>
                    </div>
                  )}

                  <span className={`polaroid-status is-${item.status}`}>
                    {item.status === 'done' ? 'SHIPPED' : item.status === 'active' ? 'IN FLIGHT' : 'BUCKET'}
                  </span>

                  {hearted && heartCount > 0 && (
                    <span key={heartCount} className="polaroid-ink-stamp" aria-hidden="true">
                      ♥ {heartCount}
                    </span>
                  )}
                </div>

                <div className="polaroid-body">
                  <div className="polaroid-meta">
                    <span className="polaroid-tag" style={{ color: item.accent }}>{item.tag}</span>
                    <button
                      type="button"
                      className={`polaroid-check${checked ? ' is-on' : ''}`}
                      onClick={(e) => handleToggleCheck(item, e.currentTarget)}
                      aria-label={checked ? `Uncheck ${item.title}` : `Check off ${item.title}`}
                      aria-pressed={checked}
                      title={item.status === 'done' ? 'Already achieved!' : 'Co-check this goal'}
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M4 10.5 L8.2 14.8 L16.2 5.6" />
                      </svg>
                    </button>
                  </div>
                  <h3 className="polaroid-title">{item.title}</h3>
                  <p className="polaroid-note">{item.note}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="dreams-foot">
        <span>
          {syncMode === 'live'
            ? 'Synced globally via Neon Postgres · press '
            : 'Saved locally in your browser · press '}
          <b>D</b> anytime to toggle
        </span>
        {mode === 'drawer' && (
          <Link to="/now" onClick={() => setOpen(false)}>
            open full /now wall ↗
          </Link>
        )}
      </div>
    </div>
  );

  if (mode === 'page') return content;

  return (
    <div
      className="dreams-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      {content}
    </div>
  );
}
