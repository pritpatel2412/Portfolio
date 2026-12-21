import { useInk } from '../context/InkContext';
import { WorldSwitcher } from './WorldSwitcher';
import { VinylDeck } from './VinylDeck';

export function DeskToolbar() {
  const { soundEnabled, toggleSound } = useInk();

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
        className="desk-pill"
        onClick={() => window.dispatchEvent(new Event('open-notebook-index'))}
        title="Open Table of Contents (Ctrl/⌘ + K)"
      >
        <span>index ⌘K</span>
      </button>

      <VinylDeck />
    </div>
  );
}
