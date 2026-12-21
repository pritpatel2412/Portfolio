import { useCallback, useEffect, useRef, useState } from 'react';
import { TRACKS } from '../data/playlist';
import { useInk } from '../context/InkContext';
import { readAudioBars, setLofiVolume, startLofiTrack, stopLofi } from '../lib/lofiEngine';
import { playCapClick } from '../lib/inkAudio';

const DECK_TAG: Record<string, string> = {
  notebook: 'SIDE A · 33⅓',
  thread: 'SEWING FM · A',
  neon: 'JUKEBOX · CH',
  plane: 'FLIGHT DECK',
  lantern: 'BRASS PHONO',
  blueprint: 'CH-01 · 33.3',
  chalkboard: 'SLATE TAPE',
  dossier: 'EVIDENCE · A',
};

const RING_R = 57;
const RING_C = 2 * Math.PI * RING_R;

function inkForHex(hex: string): string {
  const m = hex.replace('#', '');
  if (m.length !== 6) return '#fffdf8';
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? '#151218' : '#fffdf8';
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function VinylDeck() {
  const { theme, soundRef } = useInk();
  const [open, setOpen] = useState(false);
  const [crateOpen, setCrateOpen] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [bars, setBars] = useState<number[]>(() => Array(14).fill(0.08));
  const [usingFallback, setUsingFallback] = useState(false);

  const deckRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const binsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const wiredRef = useRef(false);

  const track = TRACKS[trackIdx];
  const hasStream = Boolean(track.previewUrl);
  const effectiveVol = muted ? 0 : volume;
  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;

  // Wire <audio> -> Web Audio AnalyserNode once for real beat-reactive FFT bars
  const ensureAnalyser = useCallback(() => {
    const el = audioRef.current;
    if (!el || wiredRef.current) {
      if (ctxRef.current?.state === 'suspended') {
        void ctxRef.current.resume().catch(() => undefined);
      }
      return;
    }
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaElementSource(el);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.76;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      binsRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      wiredRef.current = true;
      if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    } catch {
      // Native <audio> still plays cleanly if Web Audio init fails
    }
  }, []);

  // Click-outside minimizes compact deck (music keeps spinning!)
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (deckRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [open]);

  // Keep native audio volume & offline synth volume synced
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = effectiveVol;
    setLofiVolume(effectiveVol);
  }, [effectiveVol]);

  // Unified playback controller: ONE ▶ / ⏸ controls the actual track
  useEffect(() => {
    const el = audioRef.current;
    if (!playing) {
      el?.pause();
      stopLofi();
      return;
    }

    if (hasStream && el && track.previewUrl) {
      stopLofi();
      setUsingFallback(false);
      ensureAnalyser();
      if (el.getAttribute('data-track-id') !== String(track.id)) {
        el.src = track.previewUrl;
        el.setAttribute('data-track-id', String(track.id));
        el.currentTime = 0;
        setCurrentTime(0);
      }
      el.volume = effectiveVol;
      el.play().catch(() => {
        setUsingFallback(true);
        startLofiTrack(track, effectiveVol);
      });
    } else {
      setUsingFallback(true);
      startLofiTrack(track, effectiveVol);
    }
  }, [playing, track, hasStream, ensureAnalyser]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      stopLofi();
    };
  }, []);

  // Live FFT beat visualizer + subtle reactive world glow (--beat)
  useEffect(() => {
    if (!playing) {
      setBars(Array(14).fill(0.08));
      document.documentElement.style.setProperty('--beat', '0');
      document.documentElement.removeAttribute('data-music-on');
      return;
    }
    document.documentElement.setAttribute('data-music-on', 'true');
    let raf = 0;
    const tick = () => {
      let next: number[];
      const analyser = analyserRef.current;
      const bins = binsRef.current;
      if (!usingFallback && analyser && bins) {
        analyser.getByteFrequencyData(bins);
        next = Array.from({ length: 14 }, (_, i) => {
          const idx = Math.min(bins.length - 1, Math.floor(i * 1.45));
          return Math.max(0.08, Math.min(1, (bins[idx] / 255) * 1.2));
        });
      } else {
        const fft = readAudioBars(14);
        next = fft.map((v, i) => Math.max(0.1, Math.min(1, v * 1.35 + (i % 3 === 0 ? 0.06 : 0.02))));
      }
      const energy = next.reduce((a, b) => a + b, 0) / next.length;
      document.documentElement.style.setProperty('--beat', energy.toFixed(2));
      setBars(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, usingFallback]);

  const changeTrack = useCallback(
    (nextIdx: number, autoPlay = true) => {
      const idx = ((nextIdx % TRACKS.length) + TRACKS.length) % TRACKS.length;
      setSwapping(true);
      playCapClick(soundRef.current);
      window.setTimeout(() => {
        setTrackIdx(idx);
        setCurrentTime(0);
        if (autoPlay) setPlaying(true);
        setSwapping(false);
      }, 170);
    },
    [soundRef]
  );

  // Hotkey M toggles music play/pause, Esc minimizes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setPlaying((v) => !v);
        setOpen(true);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const onSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const targetSec = frac * (duration || 30);
    setCurrentTime(targetSec);
    if (audioRef.current) audioRef.current.currentTime = targetSec;
  };

  const numLabel = String(track.id).padStart(2, '0');
  const onColor = inkForHex(track.color);
  // Tonearm physically tracks inward from outer groove (11deg) to run-out groove (24deg)
  const armDeg = playing ? 11 + progress * 13 : -29;

  return (
    <div className="vinyl-root">
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        preload="none"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => changeTrack(trackIdx + 1, true)}
      />

      {open && (
        <div
          ref={deckRef}
          className={`vinyl-deck vinyl-deck--${theme}${playing ? ' is-playing' : ''}${crateOpen ? ' is-crate-open' : ''}`}
          role="dialog"
          aria-label="Late-night coding soundtrack deck"
          style={{ '--rec-col': track.color } as React.CSSProperties}
        >
          {/* Ultra-compact horizontal hi-fi console */}
          <div className="vinyl-top">
            {/* LEFT: Machined platter + circular progress ring + spinning LP + tracking tonearm */}
            <div className="vinyl-stage">
              <div className="vinyl-aura" aria-hidden="true" />
              <svg className="vinyl-progress-ring" viewBox="0 0 124 124" aria-hidden="true">
                <circle className="ring-track" cx="62" cy="62" r={RING_R} />
                <circle
                  className="ring-fill"
                  cx="62"
                  cy="62"
                  r={RING_R}
                  style={{
                    stroke: track.color,
                    strokeDasharray: RING_C,
                    strokeDashoffset: RING_C * (1 - progress),
                  }}
                />
              </svg>

              <div className={`vinyl-platter${swapping ? ' is-swapping' : ''}`}>
                <img
                  className={`vinyl-disc${playing ? ' is-spinning' : ''}`}
                  src="/assets/props/vinyl.png"
                  alt=""
                  draggable={false}
                />
                <span className={`vinyl-sheen${playing ? ' is-spinning' : ''}`} aria-hidden="true" />
                <span
                  className={`vinyl-label${playing ? ' is-spinning' : ''}`}
                  style={{ background: track.color, color: onColor }}
                >
                  {track.coverUrl ? (
                    <img className="vinyl-label-img" src={track.coverUrl} alt="" draggable={false} />
                  ) : (
                    <b style={{ color: onColor }}>{numLabel}</b>
                  )}
                </span>
                <span className="vinyl-spindle" />
              </div>

              {/* Physically tracking brass S-tonearm synced to track progress */}
              <svg
                className="vinyl-arm"
                viewBox="0 0 56 104"
                style={{ transform: `rotate(${armDeg.toFixed(1)}deg)` }}
                aria-hidden="true"
              >
                <circle cx="42" cy="15" r="8.5" fill="#231f1b" stroke="#d4af37" strokeWidth="1.8" />
                <circle cx="42" cy="15" r="3" fill="#e5c86b" />
                <path
                  d="M42 15 Q38 42 36 58 T23 82"
                  fill="none"
                  stroke="#e3cf9d"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <rect
                  x="16"
                  y="78"
                  width="10"
                  height="14"
                  rx="2"
                  transform="rotate(28 21 85)"
                  fill="#19181d"
                  stroke="#d4af37"
                  strokeWidth="1.1"
                />
              </svg>
              <span className={`vinyl-strobe${playing ? ' is-on' : ''}`} aria-hidden="true" />
            </div>

            {/* RIGHT: Sleek hi-fi console */}
            <div className="vinyl-console">
              <div className="vinyl-head">
                <span className="vinyl-tag">
                  <i className={`vinyl-led${playing ? ' is-on' : ''}`} />
                  {DECK_TAG[theme] ?? 'SIDE A · 33⅓'}
                </span>
                <div className="vinyl-head-btns">
                  <button
                    type="button"
                    className={`vinyl-chip-btn${crateOpen ? ' is-active' : ''}`}
                    onClick={() => setCrateOpen((v) => !v)}
                    aria-expanded={crateOpen}
                    title="Toggle 10-track crate"
                  >
                    {crateOpen ? '×' : '≡'} {numLabel}/10
                  </button>
                  <button
                    type="button"
                    className="vinyl-icon-btn"
                    onClick={() => setOpen(false)}
                    aria-label="Minimize deck"
                  >
                    −
                  </button>
                </div>
              </div>

              <div className="vinyl-now">
                <div className="vinyl-title">{track.title}</div>
                <div className="vinyl-artist">{track.artist}</div>
              </div>

              {/* Symmetrical mirrored FFT spectrum */}
              <div className="vinyl-eq" aria-hidden="true">
                {bars.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${Math.round(3 + h * 15)}px`,
                      background: track.color,
                    }}
                  />
                ))}
              </div>

              {/* Ultra-slim clickable seek bar */}
              <div className="vinyl-scrub">
                <div
                  className="vinyl-bar"
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek track position"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration || 30)}
                  aria-valuenow={Math.round(currentTime)}
                  onClick={onSeekClick}
                >
                  <div
                    className="vinyl-bar-fill"
                    style={{ width: `${(progress * 100).toFixed(2)}%`, background: track.color }}
                  />
                </div>
                <div className="vinyl-times">
                  <span>{fmtTime(currentTime)}</span>
                  {track.spotifyId && (
                    <a
                      className="vinyl-spot"
                      href={`https://open.spotify.com/track/${track.spotifyId}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Spotify ↗
                    </a>
                  )}
                  <span>{fmtTime(duration)}</span>
                </div>
              </div>

              {/* Tactile transport + micro volume */}
              <div className="vinyl-transport">
                <button
                  type="button"
                  className="vinyl-step"
                  onClick={() => changeTrack(trackIdx - 1)}
                  aria-label="Previous track"
                >
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
                    <rect x="2" y="3" width="2" height="10" rx="0.6" />
                    <path d="M13 3L5.5 8 13 13V3z" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="vinyl-play"
                  style={{ background: track.color, color: onColor }}
                  onClick={() => {
                    playCapClick(soundRef.current);
                    setPlaying((v) => !v);
                  }}
                  aria-label={playing ? 'Lift needle and pause' : 'Drop needle and play'}
                >
                  {playing ? (
                    <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
                      <rect x="3.5" y="2.5" width="3" height="11" rx="0.9" />
                      <rect x="9.5" y="2.5" width="3" height="11" rx="0.9" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
                      <path d="M4.2 2.6L13.2 8 4.2 13.4V2.6z" />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  className="vinyl-step"
                  onClick={() => changeTrack(trackIdx + 1)}
                  aria-label="Next track"
                >
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
                    <rect x="12" y="3" width="2" height="10" rx="0.6" />
                    <path d="M3 3l7.5 5L3 13V3z" />
                  </svg>
                </button>

                <div className="vinyl-vol">
                  <button
                    type="button"
                    className="vinyl-mute"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Unmute' : 'Mute'}
                  >
                    {muted || volume === 0 ? '✕' : '♪'}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={effectiveVol}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVolume(v);
                      if (v > 0 && muted) setMuted(false);
                    }}
                    aria-label="Volume"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Silky CSS grid accordion crate (collapsed by default for ultra-compact deck!) */}
          <div className="vinyl-crate-wrap" aria-hidden={!crateOpen}>
            <div className="vinyl-crate" role="listbox" aria-label="Top 10 tracks">
              {TRACKS.map((tr, i) => {
                const active = i === trackIdx;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={`vinyl-row${active ? ' is-active' : ''}`}
                    onClick={() => changeTrack(i, true)}
                  >
                    <span className="vinyl-row-art">
                      {tr.coverUrl ? (
                        <img src={tr.coverUrl} alt="" loading="lazy" draggable={false} />
                      ) : (
                        <i style={{ background: tr.color }} />
                      )}
                    </span>
                    <span className="vinyl-row-meta">
                      <b>{tr.title}</b>
                      <small>{tr.artist}</small>
                    </span>
                    {active && playing ? (
                      <span className="vinyl-row-eq" style={{ color: tr.color }} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : (
                      <span className="vinyl-row-num" style={{ color: active ? tr.color : undefined }}>
                        {String(tr.id).padStart(2, '0')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        className={`desk-pill vinyl-trigger${playing ? ' is-on is-playing' : ''}${open ? ' is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        title="Open pocket turntable (press M to play/pause)"
      >
        <img
          className={`vinyl-mini-disc${playing ? ' is-spinning' : ''}`}
          src="/assets/props/vinyl.png"
          alt=""
          draggable={false}
        />
        <span>{numLabel}/10</span>
        <span className="vinyl-mini-eq" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </div>
  );
}
