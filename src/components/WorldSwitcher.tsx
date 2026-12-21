import { useEffect, useState } from 'react';
import { WORLD_ORDER, WORLDS } from '../data/themes';
import { useInk } from '../context/InkContext';

export function WorldSwitcher() {
  const { theme, setTheme, cycleTheme } = useInk();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        cycleTheme();
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cycleTheme, open]);

  const cur = WORLDS[theme];

  return (
    <div className="world-switcher">
      {open && (
        <div className="world-popover world-popover--grid" role="menu" aria-label="Choose portfolio world">
          {WORLD_ORDER.map((id) => {
            const cfg = WORLDS[id];
            const active = theme === id;
            return (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={`world-option${active ? ' is-active' : ''}`}
                onClick={() => {
                  setTheme(id);
                  setOpen(false);
                }}
              >
                <span
                  className="world-swatch"
                  style={{
                    background: cfg.swatchBg,
                    borderColor: cfg.swatchDot,
                  }}
                >
                  <i style={{ background: cfg.swatchDot }} />
                </span>
                <span className="world-option-label">{cfg.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className={`desk-pill world-trigger${open ? ' is-on' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title="Switch world theme & drawing tool (press T to cycle)"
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
  );
}
