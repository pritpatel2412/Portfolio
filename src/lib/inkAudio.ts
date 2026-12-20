/* =====================================================================
   Pure Web Audio API micro-sound engine (zero external audio files).
   Muted by default until user enables sound from the desk toolbar.
   ===================================================================== */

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

export function playNibScratch(enabled: boolean): void {
  if (!enabled) return;
  const nowMs = performance.now();
  if (nowMs - lastScratchAt < 95) return;
  lastScratchAt = nowMs;

  const ac = ensureCtx();
  if (!ac || !noiseBuf) return;
  const now = ac.currentTime;

  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2200 + Math.random() * 900, now);
  filter.Q.setValueAtTime(3.2, now);

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.022, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(now, Math.random() * 0.25, 0.09);
}

export function playBottleDip(enabled: boolean): void {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const now = ac.currentTime;

  // Delicate glass rim clink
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

  // Soft ink plip drop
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

export function playWaxStamp(enabled: boolean): void {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const now = ac.currentTime;

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(135, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.14, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.24);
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
