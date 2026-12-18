// audio.js — every sound is synthesised with WebAudio: card snaps, bites,
// venom hisses, and the little fanfare when a rival keeper bows out.

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (Factory) audioCtx = new Factory();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, startIn, length, type, gainPeak, slideTo) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const start = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak || 0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

function noiseBurst(startIn, length, gainPeak, filterFreq) {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const start = ctx.currentTime + startIn;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * length));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 1200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak || 0.1, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

export function sfxClick() { tone(660, 0, 0.07, 'triangle', 0.06); }
export function sfxDrawCard() { noiseBurst(0, 0.12, 0.05, 2400); }
export function sfxPlayCard() { noiseBurst(0, 0.09, 0.09, 1800); tone(392, 0.02, 0.1, 'triangle', 0.07, 587); }
export function sfxBite(big) {
  noiseBurst(0, 0.16, big ? 0.2 : 0.12, 700);
  tone(big ? 140 : 190, 0, 0.22, 'sawtooth', 0.1, 60);
}
export function sfxHurt() { tone(220, 0, 0.25, 'square', 0.07, 110); }
export function sfxGuard() { tone(523, 0, 0.14, 'triangle', 0.08); tone(784, 0.07, 0.16, 'triangle', 0.07); }
export function sfxVenom() { noiseBurst(0, 0.3, 0.06, 3400); }
export function sfxCombo() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.16, 'triangle', 0.09)); }
export function sfxDraft() { [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.08, 0.2, 'sine', 0.09)); }
export function sfxWinFanfare() {
  [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.34, 'triangle', 0.11));
  noiseBurst(0.5, 0.4, 0.04, 3000);
}
export function sfxLoseSting() { [330, 262, 196, 131].forEach((f, i) => tone(f, i * 0.18, 0.4, 'sine', 0.1)); }
