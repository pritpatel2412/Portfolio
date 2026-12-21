import { useEffect, useRef, useState } from 'react';
import { WORLD_PROPS, WORLDS } from '../data/themes';
import { useInk } from '../context/InkContext';

/**
 * Bottom-right interactive colour switcher prop tailored to every world:
 *  - notebook/blueprint/chalkboard/dossier: glass ink bottle (bottle.png)
 *  - thread: wooden thread spool tinted live on a 2D canvas (spool.png)
 *  - neon: teal gas cylinder that shakes & puffs white gas (cylinder.png)
 *  - plane: 4-sheet coloured paper fan with 4 clickable sheet hit-zones (stack.png)
 *  - lantern: clear glass firefly jar with 14 blinking fireflies inside (jar.png)
 */
export function InkBottle({ floating = false }: { floating?: boolean }) {
  const { ink, inkName, theme, triggerBottleDip, setInkByIndex, bottleImgRef, bottleRippleRef, switchPulseRef } =
    useInk();
  const localImgRef = useRef<HTMLImageElement | null>(null);
  const localRippleRef = useRef<SVGEllipseElement | null>(null);
  const spoolCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const jarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shake, setShake] = useState(false);

  const dipLabel = WORLDS[theme].dipLabel;

  useEffect(() => {
    bottleImgRef.current = localImgRef.current;
    bottleRippleRef.current = localRippleRef.current;
    return () => {
      if (bottleImgRef.current === localImgRef.current) bottleImgRef.current = null;
      if (bottleRippleRef.current === localRippleRef.current) bottleRippleRef.current = null;
    };
  }, [bottleImgRef, bottleRippleRef, theme]);

  // Live 2D-canvas tint for wooden spool thread rectangle (multiply + destination-in)
  useEffect(() => {
    if (theme !== 'thread') return;
    const canvas = spoolCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height, threadRect } = WORLD_PROPS.thread.spool;
    canvas.width = width;
    canvas.height = height;
    const img = new Image();
    img.src = '/assets/props/spool.png';
    img.onload = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      // Tint only the wound thread band with multiply so wooden flanges stay natural!
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const ox = off.getContext('2d')!;
      ox.drawImage(img, 0, 0, width, height);
      ox.globalCompositeOperation = 'source-atop';
      ox.fillStyle = ink;
      ox.fillRect(threadRect.x, threadRect.y, threadRect.w, threadRect.h);
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.88;
      ctx.drawImage(off, 0, 0);
      ctx.restore();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(img, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
    };
  }, [theme, ink]);

  // Live 14 fireflies wandering inside the glass jar!
  useEffect(() => {
    if (theme !== 'lantern') return;
    const canvas = jarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height, interior } = WORLD_PROPS.lantern.jar;
    canvas.width = width;
    canvas.height = height;

    const flies = Array.from({ length: 14 }, (_, i) => ({
      x: interior.x + interior.w * (0.15 + Math.random() * 0.7),
      y: interior.y + interior.h * (0.15 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 0.9,
      vy: (Math.random() - 0.5) * 0.9,
      phase: i * 0.65,
      burst: 0,
    }));

    let lastPulse = switchPulseRef.current;
    let raf = 0;
    const tick = (now: number) => {
      if (switchPulseRef.current !== lastPulse) {
        lastPulse = switchPulseRef.current;
        flies.forEach((f) => {
          f.vx = (Math.random() - 0.5) * 7.5;
          f.vy = (Math.random() - 0.5) * 7.5;
          f.burst = 1;
        });
      }
      ctx.clearRect(0, 0, width, height);
      // Faint inner glow wash
      const cx = interior.x + interior.w * 0.5;
      const cy = interior.y + interior.h * 0.55;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, interior.w * 0.58);
      g.addColorStop(0, `${ink}44`);
      g.addColorStop(1, `${ink}00`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      flies.forEach((f) => {
        f.x += f.vx;
        f.y += f.vy;
        f.vx *= 0.96;
        f.vy *= 0.96;
        f.vx += Math.sin(now * 0.0014 + f.phase) * 0.06;
        f.vy += Math.cos(now * 0.0011 + f.phase) * 0.05;
        if (f.x < interior.x + 12) f.vx += 0.35;
        if (f.x > interior.x + interior.w - 12) f.vx -= 0.35;
        if (f.y < interior.y + 12) f.vy += 0.35;
        if (f.y > interior.y + interior.h - 12) f.vy -= 0.35;
        const br = 0.45 + 0.55 * Math.sin(now * 0.0032 + f.phase);
        const r = 10 + f.burst * 8;
        f.burst *= 0.93;
        const fg = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r);
        fg.addColorStop(0, `rgba(255,252,240,${(0.95 * br).toFixed(2)})`);
        fg.addColorStop(0.35, `${ink}cc`);
        fg.addColorStop(1, `${ink}00`);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [theme, ink, switchPulseRef]);

  const handleClick = () => {
    if (theme === 'neon') {
      setShake(true);
      window.setTimeout(() => setShake(false), 380);
    }
    triggerBottleDip();
  };

  if (theme === 'thread') {
    return (
      <div className={`bottle-station${floating ? ' bottle-station--floating' : ''}`}>
        <button
          className="bottle-btn prop-switch-btn"
          id="bottle-btn"
          type="button"
          onClick={handleClick}
          aria-label="Pick a thread colour from the wooden spool"
        >
          <canvas ref={spoolCanvasRef} className="spool-canvas" />
        </button>
        {!floating && (
          <span className="bottle-note">
            <span className="bottle-swatch" style={{ background: ink }} />
            <span>{dipLabel} · {inkName}</span>
          </span>
        )}
      </div>
    );
  }

  if (theme === 'neon') {
    return (
      <div className={`bottle-station${floating ? ' bottle-station--floating' : ''}`}>
        <button
          className={`bottle-btn prop-switch-btn${shake ? ' is-shaking' : ''}`}
          id="bottle-btn"
          type="button"
          onClick={handleClick}
          aria-label="Turn the gas cylinder valve to change neon colour"
        >
          <img className="prop-cylinder" src="/assets/props/cylinder.png" alt="" draggable={false} />
        </button>
        {!floating && (
          <span className="bottle-note">
            <span className="bottle-swatch" style={{ background: ink, boxShadow: `0 0 8px ${ink}` }} />
            <span>{dipLabel} · {inkName}</span>
          </span>
        )}
      </div>
    );
  }

  if (theme === 'plane') {
    const stack = WORLD_PROPS.plane.stack;
    // Order matching WORLDS.plane.palette: tomato(0), teal(1), mustard(2), cream(3)
    const sheetToIdx: Record<string, number> = { tomato: 0, teal: 1, mustard: 2, cream: 3 };
    return (
      <div className={`bottle-station bottle-station--fan${floating ? ' bottle-station--floating' : ''}`}>
        <div className="paper-fan-wrap">
          <img className="prop-stack" src="/assets/props/stack.png" alt="" draggable={false} />
          {stack.sheets.map((s) => (
            <button
              key={s.id}
              type="button"
              className="fan-hit"
              aria-label={`${s.id} paper sheet`}
              style={{
                left: `${(s.x / stack.width) * 100}%`,
                top: `${(s.y / stack.height) * 100}%`,
              }}
              onClick={() => setInkByIndex(sheetToIdx[s.id] ?? 0)}
            />
          ))}
        </div>
        {!floating && (
          <span className="bottle-note">
            <span className="bottle-swatch" style={{ background: ink }} />
            <span>{dipLabel} · {inkName}</span>
          </span>
        )}
      </div>
    );
  }

  if (theme === 'lantern') {
    return (
      <div className={`bottle-station${floating ? ' bottle-station--floating' : ''}`}>
        <button
          className="bottle-btn prop-switch-btn"
          id="bottle-btn"
          type="button"
          onClick={handleClick}
          aria-label="Open the firefly jar to change the lantern light colour"
        >
          <div className="jar-wrap">
            <canvas ref={jarCanvasRef} className="jar-canvas" aria-hidden="true" />
            <img className="prop-jar" src="/assets/props/jar.png" alt="" draggable={false} />
          </div>
        </button>
        {!floating && (
          <span className="bottle-note">
            <span className="bottle-swatch" style={{ background: ink, boxShadow: `0 0 8px ${ink}` }} />
            <span>{dipLabel} · {inkName}</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`bottle-station${floating ? ' bottle-station--floating' : ''}`}>
      <button
        className="bottle-btn"
        id="bottle-btn"
        type="button"
        onClick={handleClick}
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
          <span>{dipLabel} · {inkName}</span>
        </span>
      )}
    </div>
  );
}
