import { useCallback, useEffect, useRef, useState } from 'react';
import { WORLD_ORDER, WORLDS, type WorldTheme } from '../data/themes';
import { useInk } from '../context/InkContext';

interface PortalState {
  id: WorldTheme;
  x: number;
  y: number;
  phase: 'expand' | 'fade';
}

const TILE_BG: Record<WorldTheme, React.CSSProperties> = {
  notebook: {
    background: 'radial-gradient(rgba(27,37,96,0.22) 1px, transparent 1.2px), #f6f2e9',
    backgroundSize: '8px 8px, 100% 100%',
  },
  thread: {
    background:
      'repeating-linear-gradient(0deg,rgba(120,100,70,0.14) 0 1px,transparent 1px 3px), repeating-linear-gradient(90deg,rgba(120,100,70,0.14) 0 1px,transparent 1px 3px), #ece3d0',
  },
  neon: {
    background:
      'linear-gradient(rgba(255,45,149,0.12) 1px,transparent 1px), linear-gradient(90deg,rgba(255,255,255,0.06) 1px,transparent 1px), #161014',
    backgroundSize: '10px 8px, 10px 8px, 100% 100%',
  },
  plane: {
    background: 'radial-gradient(circle at 80% 22%, #f5bc42 0 7px, transparent 8px), #3a7ca5',
  },
  lantern: {
    background: 'radial-gradient(circle at 50% 56%, rgba(255,196,107,0.55) 0%, transparent 68%), #070b14',
  },
  blueprint: {
    background:
      'linear-gradient(rgba(247,251,255,0.18) 1px,transparent 1px), linear-gradient(90deg,rgba(247,251,255,0.18) 1px,transparent 1px), #0e4472',
    backgroundSize: '9px 9px, 9px 9px, 100% 100%',
  },
  chalkboard: {
    background: 'radial-gradient(rgba(243,241,231,0.15) 1px, transparent 1.2px), #16261f',
    backgroundSize: '9px 9px, 100% 100%',
  },
  dossier: {
    background: 'repeating-linear-gradient(transparent, transparent 6px, rgba(60,44,22,0.16) 7px), #ece1c6',
  },
};

export function WorldSwitcher() {
  const { theme, setTheme, reducedMotion } = useInk();
  const [open, setOpen] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [portal, setPortal] = useState<PortalState | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  // Click-outside closes compact dock cleanly (zero blocking backdrop!)
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dockRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [open]);

  const launchWorld = useCallback(
    (next: WorldTheme, originX: number, originY: number) => {
      if (next === theme) {
        setOpen(false);
        return;
      }
      if (reducedMotion) {
        setTheme(next);
        setOpen(false);
        return;
      }
      clearTimers();
      setOpen(false);
      setHoverIdx(null);
      setPortal({ id: next, x: originX, y: originY, phase: 'expand' });
      timersRef.current.push(
        window.setTimeout(() => {
          setTheme(next);
          setPortal((prev) => (prev ? { ...prev, phase: 'fade' } : null));
        }, 280)
      );
      timersRef.current.push(
        window.setTimeout(() => {
          setPortal(null);
        }, 620)
      );
    },
    [theme, setTheme, reducedMotion]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const next = WORLD_ORDER[(WORLD_ORDER.indexOf(theme) + 1) % WORLD_ORDER.length];
        const r = triggerRef.current?.getBoundingClientRect();
        launchWorld(next, r ? r.left + r.width / 2 : 90, r ? r.top + r.height / 2 : window.innerHeight - 36);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [theme, open, launchWorld]);

  const cur = WORLDS[theme];

  return (
    <>
      {portal && (
        <div
          className={`world-portal world-portal--${portal.phase}`}
          aria-hidden="true"
          style={
            {
              '--px': `${Math.round(portal.x)}px`,
              '--py': `${Math.round(portal.y)}px`,
              '--pbg': WORLDS[portal.id].swatchBg,
              '--pacc': WORLDS[portal.id].swatchDot,
            } as React.CSSProperties
          }
        >
          <span className="world-portal-label" style={{ color: WORLDS[portal.id].swatchDot }}>
            {WORLDS[portal.id].label}
          </span>
        </div>
      )}

      <div className="world-switcher">
        {open && (
          <div
            ref={dockRef}
            className="world-dock"
            role="menu"
            aria-label="Choose portfolio world"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {WORLD_ORDER.map((id, idx) => {
              const cfg = WORLDS[id];
              const active = theme === id;
              const dist = hoverIdx === null ? 9 : Math.abs(hoverIdx - idx);
              const dockScale = dist === 0 ? 1.46 : dist === 1 ? 1.2 : dist === 2 ? 1.06 : 1;
              const dockLift = dist === 0 ? -12 : dist === 1 ? -5 : dist === 2 ? -1 : 0;
              return (
                <button
                  key={id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  aria-label={cfg.label}
                  className={`world-tile${active ? ' is-active' : ''}${dist === 0 ? ' is-hot' : ''}`}
                  style={
                    {
                      '--d-delay': `${idx * 26}ms`,
                      '--w-acc': cfg.swatchDot,
                      transform: `translateY(${dockLift}px) scale(${dockScale})`,
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => setHoverIdx(idx)}
                  onFocus={() => setHoverIdx(idx)}
                  onBlur={() => setHoverIdx(null)}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    launchWorld(id, r.left + r.width / 2, r.top + r.height / 2);
                  }}
                >
                  <span className="world-tile-face" style={TILE_BG[id]}>
                    <img className="world-tile-tool" src={cfg.toolSrc} alt="" draggable={false} />
                  </span>
                  {dist === 0 && (
                    <span className="world-tile-tip">
                      <i style={{ background: cfg.swatchDot }} />
                      {cfg.shortLabel}
                    </span>
                  )}
                  {active && <span className="world-tile-dot" style={{ background: cfg.swatchDot }} />}
                </button>
              );
            })}
          </div>
        )}

        <button
          ref={triggerRef}
          type="button"
          className={`desk-pill world-trigger${open ? ' is-on' : ''}`}
          onClick={() => {
            setOpen((v) => !v);
            setHoverIdx(null);
          }}
          aria-expanded={open}
          title="Switch world theme (press T to cycle)"
        >
          <span
            className="world-swatch world-swatch--sm"
            style={{
              background: cur.swatchBg,
              borderColor: cur.swatchDot,
            }}
          >
            <i style={{ background: cur.swatchDot }} />
          </span>
          <span>{cur.shortLabel}</span>
        </button>
      </div>
    </>
  );
}
