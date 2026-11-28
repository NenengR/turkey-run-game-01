// Synthesized farmyard sounds for Gobble Getaway.
// No audio files are shipped: every sound is built live with WebAudio oscillators.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return true;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol || 0.25, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, cutoff) {
  if (!ctx || !master) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff || 900;
  const gain = ctx.createGain();
  gain.gain.value = vol || 0.3;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

// Gus's signature gobble: three fast descending clucks.
export function gobble() {
  tone(340, 0.09, 'square', 0.22, 180);
  tone(300, 0.09, 'square', 0.22, 160, 0.1);
  tone(260, 0.14, 'square', 0.24, 120, 0.2);
}

export function flap() {
  noiseBurst(0.12, 0.22, 1400);
  tone(220, 0.1, 'triangle', 0.12, 330);
}

export function pickup() {
  tone(660, 0.07, 'sine', 0.22, 660);
  tone(990, 0.1, 'sine', 0.22, 990, 0.07);
}

export function thud() {
  noiseBurst(0.18, 0.4, 320);
  tone(120, 0.22, 'sine', 0.35, 55);
}

export function alarm() {
  tone(520, 0.12, 'sawtooth', 0.16, 520);
  tone(520, 0.12, 'sawtooth', 0.16, 520, 0.16);
}

export function dashWhoosh() {
  noiseBurst(0.2, 0.25, 2600);
}

export function fanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.25, n, i * 0.13));
}

export function caughtJingle() {
  const notes = [392, 370, 349, 311];
  notes.forEach((n, i) => tone(n, 0.3, 'sawtooth', 0.16, n * 0.94, i * 0.22));
}

export function click() {
  tone(880, 0.05, 'sine', 0.18, 880);
}
