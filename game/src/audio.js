let ctx = null;
let master = null;
function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.22; master.connect(ctx.destination);
    return true;
  } catch (e) { return false; }
}
export function initAudio() { ensure(); }
function tone(freq, dur, type, vol, slideTo) {
  if (!ensure()) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type || "square"; o.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.5, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + dur);
}
function noise(dur, freq, vol) {
  if (!ensure()) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 900;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol || 0.4, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(); src.stop(ctx.currentTime + dur);
}
export const sfx = {
  gobble() { tone(620, 0.09, "square", 0.5, 380); setTimeout(() => tone(540, 0.09, "square", 0.45, 320), 90); setTimeout(() => tone(700, 0.12, "square", 0.4, 300), 180); },
  thud() { tone(120, 0.18, "sine", 0.8, 55); noise(0.12, 300, 0.3); },
  whoosh() { noise(0.22, 1400, 0.35); },
  hiss() { noise(0.5, 3200, 0.18); },
  chime() { tone(880, 0.16, "sine", 0.5); setTimeout(() => tone(1320, 0.24, "sine", 0.5), 110); },
  coin() { tone(980, 0.07, "sine", 0.3, 1400); },
  sting() { tone(220, 0.5, "sawtooth", 0.55, 110); setTimeout(() => tone(165, 0.6, "sawtooth", 0.5, 82), 160); },
  jump() { tone(300, 0.14, "sine", 0.3, 620); },
};
let bassTimer = null;
export function startBassline() {
  if (bassTimer || !ensure()) return;
  const notes = [110, 110, 131, 98];
  let i = 0;
  bassTimer = setInterval(() => { tone(notes[i % notes.length], 0.22, "triangle", 0.28); i++; }, 260);
}
export function stopBassline() { if (bassTimer) { clearInterval(bassTimer); bassTimer = null; } }
