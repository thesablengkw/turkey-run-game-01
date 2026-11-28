// audio.js — WebAudio synthesized SFX only. No audio files, nothing loads.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
  return ctx;
}
function tone(freqA, freqB, dur, type, gain, when = 0) {
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freqA, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + dur);
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, gain, freq) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  gobble() { tone(420, 180, 0.16, 'square', 0.12); tone(520, 220, 0.14, 'square', 0.1, 0.12); },
  whoosh() { noise(0.18, 0.16, 1200); },
  thud() { tone(120, 45, 0.22, 'sine', 0.3); noise(0.1, 0.12, 300); },
  hiss() { noise(0.4, 0.1, 3200); },
  corn() { tone(880, 1320, 0.09, 'triangle', 0.14); },
  sting() { tone(660, 660, 0.12, 'sawtooth', 0.14); tone(495, 495, 0.2, 'sawtooth', 0.14, 0.12); },
  spotted() { tone(990, 990, 0.09, 'square', 0.13); tone(990, 990, 0.12, 'square', 0.13, 0.13); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.16, i * 0.13)); },
};
