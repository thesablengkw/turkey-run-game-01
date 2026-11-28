// textures.js — generated canvas textures carrying real high-frequency
// detail (feather barbs, wood grain, plaid, hay strands, panel lines,
// speckled dirt). All procedural, zero external assets, deterministic.
import * as THREE from 'three';

function canvasTex(size, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  return t;
}
// tiny deterministic LCG so textures are identical on every run
function lcg(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

export function groundTexture() {
  return canvasTex(512, (x, S) => {
    const rnd = lcg(1234);
    x.fillStyle = '#8a6a38'; x.fillRect(0, 0, S, S);
    // large tonal patches (dirt / dry grass / shadow soil)
    const patches = ['#7a5a2e', '#9a7a44', '#6e4f26', '#a5854e', '#5f4525', '#93703c'];
    for (let i = 0; i < 46; i++) {
      x.fillStyle = patches[i % patches.length];
      x.globalAlpha = 0.55;
      const w = 40 + rnd() * 130, h = 30 + rnd() * 90;
      x.fillRect(rnd() * S, rnd() * S, w, h);
    }
    x.globalAlpha = 1;
    // grass strokes
    for (let i = 0; i < 900; i++) {
      const gx = rnd() * S, gy = rnd() * S, len = 5 + rnd() * 11;
      x.strokeStyle = rnd() < 0.5 ? '#5d7030' : '#7d9040';
      x.lineWidth = 2;
      x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (rnd() - 0.5) * 5, gy - len); x.stroke();
    }
    // stones + dark/light speckle (the edge-density workhorse)
    for (let i = 0; i < 1500; i++) {
      const v = rnd();
      x.fillStyle = v < 0.4 ? '#4a3418' : v < 0.7 ? '#c8a86a' : v < 0.88 ? '#6b4e28' : '#e0c88f';
      const r = 1.5 + rnd() * 4.5;
      x.beginPath(); x.arc(rnd() * S, rnd() * S, r, 0, Math.PI * 2); x.fill();
    }
    // furrow lines
    x.strokeStyle = 'rgba(52,36,14,.55)'; x.lineWidth = 5;
    for (let i = 0; i < S; i += 64) { x.beginPath(); x.moveTo(0, i); x.lineTo(S, i + 14); x.stroke(); }
  }, 9, 150);
}

export function trackTexture() {
  return canvasTex(512, (x, S) => {
    const rnd = lcg(777);
    x.fillStyle = '#a37c46'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 30; i++) {
      x.fillStyle = i % 2 ? '#96703c' : '#b08a52'; x.globalAlpha = 0.6;
      x.fillRect(rnd() * S, rnd() * S, 60 + rnd() * 150, 26 + rnd() * 60);
    }
    x.globalAlpha = 1;
    // cross-ruts: bold dark/light band pairs across the running direction
    for (let i = 0; i < S; i += 62) {
      x.fillStyle = '#5f421e'; x.fillRect(0, i, S, 9);
      x.fillStyle = '#d9b878'; x.fillRect(0, i + 9, S, 5);
    }
    // wheel-worn longitudinal streaks
    for (let i = 0; i < 260; i++) {
      x.strokeStyle = rnd() < 0.5 ? 'rgba(70,48,20,.6)' : 'rgba(226,198,140,.55)';
      x.lineWidth = 2 + rnd() * 3;
      const sx = rnd() * S, sy = rnd() * S;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (rnd() - 0.5) * 8, sy + 22 + rnd() * 42); x.stroke();
    }
    for (let i = 0; i < 1100; i++) {
      const v = rnd();
      x.fillStyle = v < 0.45 ? '#503818' : v < 0.75 ? '#dcbc7e' : '#7a5a2c';
      x.beginPath(); x.arc(rnd() * S, rnd() * S, 1.5 + rnd() * 4, 0, Math.PI * 2); x.fill();
    }
  }, 1, 170);
}

export function featherTexture(base = '#7a5532', dark = '#4a2f16', light = '#b08a58') {
  return canvasTex(256, (x, S) => {
    x.fillStyle = base; x.fillRect(0, 0, S, S);
    // overlapping barb arcs, row by row — strong alternating value bands
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 7; col++) {
        const cx = col * 40 + (row % 2) * 20 - 8, cy = row * 30 + 12;
        x.strokeStyle = dark; x.lineWidth = 7;
        x.beginPath(); x.arc(cx, cy, 21, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
        x.strokeStyle = light; x.lineWidth = 3;
        x.beginPath(); x.arc(cx, cy - 3, 21, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
      }
    }
    const rnd = lcg(42);
    for (let i = 0; i < 320; i++) { // fine barb ticks
      x.strokeStyle = rnd() < 0.5 ? dark : light; x.lineWidth = 1.6;
      const sx = rnd() * S, sy = rnd() * S;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 6, sy + 4); x.stroke();
    }
  }, 2, 2);
}

export function woodTexture(base = '#8a6238', dark = '#5a3c1c', light = '#b08a52') {
  return canvasTex(256, (x, S) => {
    const rnd = lcg(99);
    x.fillStyle = base; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 46; i++) { // long grain streaks
      x.strokeStyle = rnd() < 0.55 ? dark : light;
      x.lineWidth = 1.5 + rnd() * 3.5; x.globalAlpha = 0.75;
      const sx = rnd() * S;
      x.beginPath(); x.moveTo(sx, 0);
      x.bezierCurveTo(sx + 6, S * 0.33, sx - 6, S * 0.66, sx + 3, S); x.stroke();
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 7; i++) { // knots
      const kx = rnd() * S, ky = rnd() * S;
      x.strokeStyle = dark; x.lineWidth = 3;
      x.beginPath(); x.arc(kx, ky, 4 + rnd() * 5, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.arc(kx, ky, 9 + rnd() * 6, 0, Math.PI * 2); x.stroke();
    }
    // plank separations
    x.fillStyle = 'rgba(30,18,6,.8)';
    for (let i = 0; i < S; i += 64) x.fillRect(i, 0, 4, S);
  }, 1, 1);
}

export function plaidTexture() {
  return canvasTex(128, (x, S) => {
    x.fillStyle = '#8e241c'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#5f130d'; // deep shadow bands
    for (let i = 0; i < S; i += 32) { x.fillRect(i + 14, 0, 7, S); x.fillRect(0, i + 14, S, 7); }
    x.fillStyle = 'rgba(255,224,150,.92)'; // bright cream checks
    for (let i = 0; i < S; i += 32) { x.fillRect(i, 0, 6, S); x.fillRect(0, i, S, 6); }
    x.fillStyle = 'rgba(255,150,60,.8)';
    for (let i = 0; i < S; i += 32) { x.fillRect(i + 7, 0, 2.5, S); x.fillRect(0, i + 7, S, 2.5); }
    const rnd = lcg(7);
    x.fillStyle = 'rgba(40,8,4,.35)'; // weave noise
    for (let i = 0; i < 260; i++) x.fillRect(rnd() * S, rnd() * S, 3, 3);
  }, 2, 2);
}

export function hayTextureRich() {
  return canvasTex(256, (x, S) => {
    const rnd = lcg(31);
    x.fillStyle = '#c8932e'; x.fillRect(0, 0, S, S);
    // spiral strands, much darker than the old wash
    for (let r = 8; r < 190; r += 8) {
      x.strokeStyle = r % 24 === 8 ? '#7a5410' : '#a87c1e'; x.lineWidth = 4;
      x.beginPath(); x.arc(S / 2, S / 2, r, 0, Math.PI * 2); x.stroke();
    }
    // loose strand strokes in every direction
    for (let i = 0; i < 700; i++) {
      const v = rnd();
      x.strokeStyle = v < 0.4 ? '#6e4c0e' : v < 0.75 ? '#eec25e' : '#8a5f14';
      x.lineWidth = 1.6 + rnd() * 1.6;
      const sx = rnd() * S, sy = rnd() * S, a = rnd() * Math.PI;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a) * 15, sy + Math.sin(a) * 15); x.stroke();
    }
  }, 2, 1);
}

export function steelTexture() {
  return canvasTex(256, (x, S) => {
    const rnd = lcg(55);
    x.fillStyle = '#565b63'; x.fillRect(0, 0, S, S);
    x.fillStyle = '#454a51'; x.fillRect(0, 0, S, S / 2);
    x.fillStyle = '#62676f'; x.fillRect(0, S / 2, S, S / 2);
    // panel lines
    x.strokeStyle = '#22252b'; x.lineWidth = 5;
    x.strokeRect(10, 10, S - 20, S / 2 - 20); x.strokeRect(10, S / 2 + 10, S - 20, S / 2 - 20);
    x.beginPath(); x.moveTo(S / 2, 0); x.lineTo(S / 2, S); x.stroke();
    // rivets — bright dots on dark steel
    x.fillStyle = '#c9ced6';
    for (const px of [26, S / 2 - 16, S / 2 + 16, S - 26]) for (const py of [26, S / 2 - 26, S / 2 + 26, S - 26]) {
      x.beginPath(); x.arc(px, py, 6, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#2c2f36'; x.beginPath(); x.arc(px + 2, py + 2, 2.4, 0, Math.PI * 2); x.fill(); x.fillStyle = '#c9ced6';
    }
    // scuffs / rust speckle
    for (let i = 0; i < 380; i++) {
      x.fillStyle = rnd() < 0.6 ? 'rgba(30,26,22,.5)' : 'rgba(190,110,50,.45)';
      x.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 5, 2 + rnd() * 3);
    }
  }, 1, 1);
}

export function barnTexture() {
  return canvasTex(256, (x, S) => {
    const rnd = lcg(64);
    x.fillStyle = '#93302a'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 42) { // vertical boards: dark seams + light edge
      x.fillStyle = '#5f1a12'; x.fillRect(i, 0, 5, S);
      x.fillStyle = '#c05a48'; x.fillRect(i + 5, 0, 3, S);
      x.fillStyle = i % 84 ? '#8a2a22' : '#a03830'; x.fillRect(i + 8, 0, 34, S);
    }
    for (let i = 0; i < 200; i++) { // grain + nail heads
      x.strokeStyle = rnd() < 0.5 ? 'rgba(70,18,10,.55)' : 'rgba(230,140,110,.4)';
      x.lineWidth = 1.6;
      const sx = rnd() * S, sy = rnd() * S;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 2, sy + 16 + rnd() * 22); x.stroke();
    }
    x.fillStyle = '#2c0d08';
    for (let i = 21; i < S; i += 42) for (let j = 24; j < S; j += 80) { x.beginPath(); x.arc(i, j, 3, 0, Math.PI * 2); x.fill(); }
  }, 2, 1);
}
