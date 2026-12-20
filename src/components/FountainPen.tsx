import { useEffect, useRef } from 'react';
import { useInk } from '../context/InkContext';

export function FountainPen() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const { registerPenRefs } = useInk();

  useEffect(() => {
    registerPenRefs(wrapRef.current, imgRef.current, dropRef.current);
    return () => registerPenRefs(null, null, null);
  }, [registerPenRefs]);

  return (
    <>
      <div id="pen-wrap" ref={wrapRef} aria-hidden="true">
        <img id="pen-img" ref={imgRef} src="/assets/props/pen.png" alt="" draggable={false} />
      </div>
      <div id="ink-drop" ref={dropRef} aria-hidden="true" />
    </>
  );
}
