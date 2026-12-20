import { useEffect, useRef } from 'react';
import { useInk } from '../context/InkContext';

export function InkBottle({ floating = false }: { floating?: boolean }) {
  const { ink, inkName, triggerBottleDip, bottleImgRef, bottleRippleRef } = useInk();
  const localImgRef = useRef<HTMLImageElement | null>(null);
  const localRippleRef = useRef<SVGEllipseElement | null>(null);

  useEffect(() => {
    bottleImgRef.current = localImgRef.current;
    bottleRippleRef.current = localRippleRef.current;
    return () => {
      if (bottleImgRef.current === localImgRef.current) bottleImgRef.current = null;
      if (bottleRippleRef.current === localRippleRef.current) bottleRippleRef.current = null;
    };
  }, [bottleImgRef, bottleRippleRef]);

  return (
    <div className={`bottle-station${floating ? ' bottle-station--floating' : ''}`}>
      <button
        className="bottle-btn"
        id="bottle-btn"
        type="button"
        onClick={triggerBottleDip}
        aria-label="Dip the pen in the ink bottle to change ink colour"
      >
        <img ref={localImgRef} src="/assets/props/bottle.png" alt="" draggable={false} />
        <svg className="bottle-mouth-svg" viewBox="0 0 318 375" aria-hidden="true">
          <ellipse id="bottle-ink-pool" cx="155.9" cy="82.1" rx="46" ry="13.5" fill={ink} opacity="0.88" />
          <ellipse
            id="bottle-ripple"
            ref={localRippleRef}
            cx="155.9"
            cy="82.1"
            rx="6"
            ry="2"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2"
            opacity="0"
          />
        </svg>
      </button>
      {!floating && (
        <span className="bottle-note">
          <span className="bottle-swatch" style={{ background: ink }} />
          <span>dip me · {inkName}</span>
        </span>
      )}
    </div>
  );
}
