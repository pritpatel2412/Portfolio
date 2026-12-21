import { useEffect, useRef } from 'react';
import { WORLD_ORDER, WORLDS } from '../data/themes';
import { useInk } from '../context/InkContext';

export function FountainPen() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const { registerPenRefs, theme } = useInk();
  const cfg = WORLDS[theme];

  useEffect(() => {
    // Preload all 8 world tool PNGs so switching themes swaps objects in 0ms
    WORLD_ORDER.forEach((id) => {
      const pre = new Image();
      pre.src = WORLDS[id].toolSrc;
    });
  }, []);

  useEffect(() => {
    registerPenRefs(wrapRef.current, imgRef.current, dropRef.current);
    return () => registerPenRefs(null, null, null);
  }, [registerPenRefs]);

  return (
    <>
      <div id="pen-wrap" className={`tool-wrap--${theme}`} ref={wrapRef} aria-hidden="true">
        <img
          id="pen-img"
          ref={imgRef}
          src={cfg.toolSrc}
          alt={cfg.toolAlt}
          draggable={false}
        />
      </div>
      <div id="ink-drop" ref={dropRef} aria-hidden="true" />
    </>
  );
}
