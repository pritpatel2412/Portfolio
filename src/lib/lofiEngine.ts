/* =====================================================================
   Compact pure Web Audio API lo-fi Rhodes + vinyl crackle engine.
   Zero external audio files — feeds a live AnalyserNode for real-time
   turntable FFT visualizer bars and reactive world glow!
   ===================================================================== */

import type { SoundtrackTrack } from '../data/playlist';

let ac: AudioContext | null = null;
let masterGain: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let crackleSrc: AudioBufferSourceNode | null = null;
let loopTimer: number | null = null;
let chordStep = 0;

function midiToFreq(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function ensureAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ac) {
    ac = new Ctor();
    masterGain = ac.createGain();
    masterGain.gain.value = 0.24;
    analyser = ac.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.8;
    masterGain.connect(analyser);
    analyser.connect(ac.destination);
  }
  if (ac.state === 'suspended') {
    ac.resume().catch(() => {});
  }
  return ac;
}

function playWarmChord(ctx: AudioContext, notes: number[], durSec: number) {
  if (!masterGain) return;
  const now = ctx.currentTime;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(1050, now);
  lp.frequency.exponentialRampToValueAtTime(480, now + durSec);
  lp.Q.value = 0.9;
  lp.connect(masterGain);

  notes.forEach((m, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = i === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(midiToFreq(m), now);
    // Tiny analog tape detune
    osc.detune.setValueAtTime((Math.random() - 0.5) * 6, now);

    const amp = i === 0 ? 0.14 : 0.085;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(amp, now + 0.045 + i * 0.015);
    g.gain.exponentialRampToValueAtTime(amp * 0.55, now + durSec * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    osc.connect(g).connect(lp);
    osc.start(now);
    osc.stop(now + durSec + 0.05);
  });

  // Soft muted sub kick on downbeat
  const kick = ctx.createOscillator();
  const kg = ctx.createGain();
  kick.type = 'sine';
  kick.frequency.setValueAtTime(112, now);
  kick.frequency.exponentialRampToValueAtTime(44, now + 0.16);
  kg.gain.setValueAtTime(0.0001, now);
  kg.gain.exponentialRampToValueAtTime(0.22, now + 0.008);
  kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  kick.connect(kg).connect(masterGain);
  kick.start(now);
  kick.stop(now + 0.26);
}

function startCrackle(ctx: AudioContext) {
  if (crackleSrc || !masterGain) return;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    // Delicate warm vinyl dust pops
    d[i] = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.28 : (Math.random() * 2 - 1) * 0.004;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const g = ctx.createGain();
  g.gain.value = 0.28;
  src.connect(g).connect(masterGain);
  src.start();
  crackleSrc = src;
}

export function startLofiTrack(track: SoundtrackTrack, volume = 0.7): void {
  stopLofi();
  const ctx = ensureAudio();
  if (!ctx || !masterGain) return;
  masterGain.gain.setTargetAtTime(volume * 0.34, ctx.currentTime, 0.05);
  startCrackle(ctx);

  const beatMs = (60 / track.bpm) * 1000 * 2.5;
  const fire = () => {
    const chord = track.chords[chordStep % track.chords.length];
    chordStep++;
    playWarmChord(ctx, chord, beatMs / 1000 + 0.25);
  };
  fire();
  loopTimer = window.setInterval(fire, beatMs);
}

export function setLofiVolume(volume: number): void {
  if (ac && masterGain) {
    masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.34, ac.currentTime, 0.05);
  }
}

export function stopLofi(): void {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  if (crackleSrc) {
    try {
      crackleSrc.stop();
      crackleSrc.disconnect();
    } catch {
      // already stopped
    }
    crackleSrc = null;
  }
}

export function readAudioBars(count = 12): number[] {
  if (!analyser) return Array(count).fill(0);
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.min(data.length - 1, Math.floor((i / count) * (data.length * 0.65)));
    out.push(data[idx] / 255);
  }
  return out;
}
