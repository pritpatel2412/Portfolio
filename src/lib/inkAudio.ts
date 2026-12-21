/* =====================================================================
   Pure Web Audio API micro-sound engine (zero external audio files).
   Distinct synthesized acoustic feel per world theme.
   Muted by default until user enables sound from the desk toolbar.
   ===================================================================== */

import type { WorldTheme } from '../data/themes';

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;
let lastScratchAt = 0;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (!noiseBuf && ctx) {
    const len = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuf = buf;
  }
  return ctx;
}

export function playNibScratch(enabled: boolean, theme: WorldTheme = 'notebook'): void {
  if (!enabled) return;
  const nowMs = performance.now();
  const minGap = theme === 'blueprint' ? 75 : theme === 'dossier' ? 110 : theme === 'neon' ? 60 : theme === 'lantern' ? 120 : 95;
  if (nowMs - lastScratchAt < minGap) return;
  lastScratchAt = nowMs;

  const ac = ensureCtx();
  if (!ac || !noiseBuf) return;
  const now = ac.currentTime;

  if (theme === 'thread') {
    // Crisp linen needle pull-through pop
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(1900 + Math.random() * 600, now);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.024, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    src.connect(f).connect(g).connect(ac.destination);
    src.start(now, Math.random() * 0.25, 0.06);
    return;
  }

  if (theme === 'neon') {
    // Soft gas-torch hiss + glass buzz
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(3200 + Math.random() * 700, now);
    f.Q.setValueAtTime(2.4, now);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.015, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);
    src.connect(f).connect(g).connect(ac.destination);
    src.start(now, Math.random() * 0.2, 0.065);
    return;
  }

  if (theme === 'plane') {
    // Airy paper glide breeze
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(920 + Math.random() * 350, now);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.016, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    src.connect(f).connect(g).connect(ac.destination);
    src.start(now, Math.random() * 0.2, 0.12);
    return;
  }

  if (theme === 'lantern') {
    // Delicate firefly shimmer chime
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    const notes = [880, 1046.5, 1174.6, 1318.5, 1568];
    osc.frequency.setValueAtTime(notes[Math.floor(Math.random() * notes.length)], now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.012, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    return;
  }

  if (theme === 'blueprint') {
    // Crisp CAD plotter servo micro-tick
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180 + Math.random() * 260, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.024);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.014, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.032);
    return;
  }

  if (theme === 'dossier') {
    // Vintage mechanical typewriter key clack
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1400 + Math.random() * 450, now);
    f.Q.setValueAtTime(1.8, now);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.036, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    src.connect(f).connect(g).connect(ac.destination);
    src.start(now, Math.random() * 0.25, 0.042);
    return;
  }

  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';

  if (theme === 'chalkboard') {
    // Soft powdery chalk-on-slate rasp
    filter.frequency.setValueAtTime(1500 + Math.random() * 650, now);
    filter.Q.setValueAtTime(1.4, now);
  } else {
    // Crisp fountain-pen nib on cotton paper
    filter.frequency.setValueAtTime(2200 + Math.random() * 900, now);
    filter.Q.setValueAtTime(3.2, now);
  }

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(theme === 'chalkboard' ? 0.028 : 0.022, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);

  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(now, Math.random() * 0.25, 0.095);
}

export function playBottleDip(enabled: boolean, theme: WorldTheme = 'notebook'): void {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const now = ac.currentTime;

  if (theme === 'dossier') {
    // Classic typewriter carriage-return bell DING!
    const bell = ac.createOscillator();
    const g = ac.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(2480, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
    bell.connect(g).connect(ac.destination);
    bell.start(now);
    bell.stop(now + 0.55);
    return;
  }

  if (theme === 'blueprint') {
    // Brass drafting dial double-click
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.04, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.1);
    return;
  }

  // Delicate glass rim clink + ink plip
  const osc = ac.createOscillator();
  const g1 = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1680, now);
  osc.frequency.exponentialRampToValueAtTime(1420, now + 0.22);
  g1.gain.setValueAtTime(0.0001, now);
  g1.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
  g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
  osc.connect(g1).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.28);

  const plip = ac.createOscillator();
  const g2 = ac.createGain();
  plip.type = 'sine';
  plip.frequency.setValueAtTime(380, now + 0.14);
  plip.frequency.exponentialRampToValueAtTime(760, now + 0.23);
  g2.gain.setValueAtTime(0.0001, now + 0.14);
  g2.gain.exponentialRampToValueAtTime(0.05, now + 0.155);
  g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  plip.connect(g2).connect(ac.destination);
  plip.start(now + 0.14);
  plip.stop(now + 0.3);
}

export function playWaxStamp(enabled: boolean, theme: WorldTheme = 'notebook'): void {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const now = ac.currentTime;

  // Heavy rubber stamp slam for dossier, warm wax thud for notebook
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = theme === 'dossier' ? 'sawtooth' : 'triangle';
  osc.frequency.setValueAtTime(theme === 'dossier' ? 165 : 135, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(theme === 'dossier' ? 0.11 : 0.14, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

export function playPageTurn(enabled: boolean): void {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac || !noiseBuf) return;
  const now = ac.currentTime;

  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(620, now);
  filter.frequency.exponentialRampToValueAtTime(1650, now + 0.22);
  filter.frequency.exponentialRampToValueAtTime(520, now + 0.4);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(now, 0, 0.42);
}

export function playCapClick(enabled: boolean): void {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.04, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}
