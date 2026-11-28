// audio.js — all sound is synthesised with WebAudio: no audio files, so the
// game stays fully offline. Gobble, thud, whoosh, coin chime, oven hiss,
// catch sting and a tiny two-note run loop.

export function createAudio() {
  let ctx = null;
  let master = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch { return false; }
  }
  function tone(freq, dur, type = 'square', vol = 0.2, slideTo = null, delay = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol = 0.15, freq = 900, delay = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start(t0);
  }
  return {
    ensure,
    jump() { tone(320, 0.16, 'square', 0.12, 640); },
    land() { noise(0.07, 0.1, 300); },
    whoosh() { noise(0.18, 0.16, 1400); },
    duck() { noise(0.14, 0.12, 700); },
    coin() { tone(880, 0.09, 'sine', 0.16); tone(1318, 0.14, 'sine', 0.14, null, 0.07); },
    golden() { [660, 880, 1100, 1470].forEach((f, i) => tone(f, 0.12, 'triangle', 0.15, null, i * 0.06)); },
    shieldUp() { tone(520, 0.2, 'triangle', 0.16, 780); },
    shieldBlock() { tone(220, 0.2, 'sawtooth', 0.18, 110); noise(0.15, 0.14, 500); },
    stumble() { tone(160, 0.25, 'sawtooth', 0.22, 70); noise(0.2, 0.2, 240); },
    gobble() { for (let i = 0; i < 4; i++) tone(420 + Math.random() * 120, 0.07, 'square', 0.1, 300, i * 0.075); },
    hiss() { noise(0.4, 0.06, 3200); },
    sting() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.32, 'sawtooth', 0.16, null, i * 0.24)); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, null, i * 0.13)); },
  };
}
