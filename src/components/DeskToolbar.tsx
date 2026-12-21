import { useEffect } from 'react';
import { useInk } from '../context/InkContext';
import { WorldSwitcher } from './WorldSwitcher';

export function DeskToolbar() {
  const {
    soundEnabled,
    toggleSound,
    penCapped,
    togglePenCap,
    notesMode,
    toggleNotesMode,
  } = useInk();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        toggleNotesMode();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleNotesMode]);

  return (
    <div className="desk-toolbar" role="toolbar" aria-label="Notebook desk controls">
      <WorldSwitcher />

      <button
        type="button"
        className={`desk-pill${soundEnabled ? ' is-on' : ''}`}
        onClick={toggleSound}
        aria-pressed={soundEnabled}
        title="Toggle subtle synthesized writing & stamp sounds"
      >
        <span className="desk-dot" />
        <span>{soundEnabled ? 'sound on' : 'sound off'}</span>
      </button>

      <button
        type="button"
        className={`desk-pill${penCapped ? ' is-on' : ''}`}
        onClick={togglePenCap}
        aria-pressed={penCapped}
        title="Park or show the active drawing tool"
      >
        <span>{penCapped ? 'show tool' : 'park tool'}</span>
      </button>

      <button
        type="button"
        className={`desk-pill desk-pill--notes${notesMode ? ' is-on' : ''}`}
        onClick={toggleNotesMode}
        aria-pressed={notesMode}
        title="Toggle handwritten margin annotations (press N)"
      >
        <span>{notesMode ? 'notes on ✎' : 'notes [N]'}</span>
      </button>

      <button
        type="button"
        className="desk-pill"
        onClick={() => window.dispatchEvent(new Event('open-notebook-index'))}
        title="Open Table of Contents (Ctrl/⌘ + K)"
      >
        <span>index ⌘K</span>
      </button>
    </div>
  );
}
