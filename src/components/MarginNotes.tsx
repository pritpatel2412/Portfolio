import { useLocation } from 'react-router-dom';
import { useInk } from '../context/InkContext';

interface NoteSpot {
  text: string;
  sub: string;
  top: string;
  left?: string;
  right?: string;
  rot: string;
  color: 'red' | 'blue';
}

const NOTES_BY_ROUTE: Record<string, NoteSpot[]> = {
  '/': [
    { text: 'real italic nib!', sub: 'drawn live on <canvas>', top: '28%', right: '5%', rot: '3deg', color: 'red' },
    { text: 'click bottle ↓', sub: 'cycles 4 real ink hues', top: '68%', right: '14%', rot: '-3deg', color: 'blue' },
    { text: '9.71 GPA · 100 Maths', sub: 'CHARUSAT B.Tech CSE', top: '124%', right: '6%', rot: '2.5deg', color: 'red' },
    { text: '20 PRs merged!', sub: '95k+ combined repo ★', top: '53%', left: '3%', rot: '-3.5deg', color: 'red' },
  ],
  '/projects': [
    { text: 'zero demo cards', sub: 'every link is live', top: '28%', right: '5%', rot: '2.5deg', color: 'red' },
    { text: 'Blip: 204ms → 6ms', sub: 'native Windows OCR win', top: '56%', left: '2%', rot: '-3deg', color: 'blue' },
  ],
  '/process': [
    { text: 'paper first!', sub: 'diagrams before code', top: '34%', right: '4%', rot: '3deg', color: 'red' },
    { text: 'DPDP + UIDAI', sub: 'real prod guardrails', top: '64%', left: '2%', rot: '-2.5deg', color: 'blue' },
  ],
  '/experience': [
    { text: 'StayChat AI', sub: 'deterministic Python layer', top: '30%', right: '4%', rot: '2deg', color: 'red' },
    { text: '14/14 CI green', sub: 'MoviePilot #7996 auth fix', top: '70%', left: '2%', rot: '-3deg', color: 'blue' },
  ],
  '/resume': [
    { text: '1 crisp page', sub: 'PDF + Drive mirrored', top: '22%', right: '2%', rot: '3deg', color: 'red' },
  ],
  '/contact': [
    { text: 'replies in ~24h', sub: 'WhatsApp is fastest!', top: '24%', right: '5%', rot: '2.5deg', color: 'red' },
  ],
};

export function MarginNotes() {
  const { notesMode } = useInk();
  const { pathname } = useLocation();

  if (!notesMode) return null;

  const key = pathname.startsWith('/projects/') ? '/projects' : pathname;
  const spots = NOTES_BY_ROUTE[key] ?? NOTES_BY_ROUTE['/'];

  return (
    <div className="margin-notes-layer" aria-hidden="true">
      <div className="margin-banner">margin notes · press N to hide</div>
      {spots.map((s) => (
        <div
          key={s.text}
          className={`margin-callout margin-callout--${s.color}`}
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            transform: `rotate(${s.rot})`,
          }}
        >
          <span className="margin-callout-text">{s.text}</span>
          <span className="margin-callout-sub">{s.sub}</span>
        </div>
      ))}
    </div>
  );
}
