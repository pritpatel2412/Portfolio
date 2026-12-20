import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useInk } from '../context/InkContext';
import { playPageTurn } from '../lib/inkAudio';

export function PageTurnOverlay() {
  const { pathname } = useLocation();
  const { soundEnabled, reducedMotion } = useInk();
  const prevPath = useRef(pathname);
  const [turning, setTurning] = useState(false);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (reducedMotion) return;

    playPageTurn(soundEnabled);
    setTurning(true);
    const timer = window.setTimeout(() => setTurning(false), 360);
    return () => window.clearTimeout(timer);
  }, [pathname, soundEnabled, reducedMotion]);

  if (!turning) return null;

  return (
    <div className="page-turn-overlay" aria-hidden="true">
      <div className="page-turn-sheet" />
    </div>
  );
}
