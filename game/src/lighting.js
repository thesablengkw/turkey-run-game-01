// lighting.js — three mood rigs (Barnyard Day, Harvest Dusk, Kitchen Night),
// a gradient sky dome, and fake-glow sprites (no post-processing, so the game
// stays fast on software renderers). One shadow-casting directional light.

import * as THREE from 'three';

// Radial-gradient sprite texture used for every glow in the game.
export function glowTexture(inner = 'rgba(255,190,90,1)', outer = 'rgba(255,120,30,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, inner.replace('1)', '0.55)'));
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function glowSprite(tex, scale, opacity = 0.85) {
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const spr = new THREE.Sprite(mat);
  spr.scale.setScalar(scale);
  return spr;
}

function skyTexture(top, mid, bottom, kind) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, bottom);
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  if (kind === 0) { // day: soft clouds
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [x, y, w] of [[120, 80, 180], [420, 52, 240], [720, 104, 160], [900, 60, 200], [260, 132, 140]]) {
      g.beginPath(); g.ellipse(x, y, w / 2, 22, 0, 0, Math.PI * 2); g.fill();
    }
  } else if (kind === 1) { // dusk: low sun disc + glow ahead of the runner
    const sun = g.createRadialGradient(768, 316, 8, 768, 316, 180);
    sun.addColorStop(0, 'rgba(255,240,200,1)');
    sun.addColorStop(0.25, 'rgba(255,190,90,0.85)');
    sun.addColorStop(1, 'rgba(255,140,50,0)');
    g.fillStyle = sun; g.fillRect(560, 120, 420, 392);
    g.fillStyle = '#fff3cf';
    g.beginPath(); g.arc(768, 316, 42, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(70,35,70,0.35)';
    for (const [x, y, w] of [[160, 120, 260], [600, 84, 200], [940, 148, 180]]) {
      g.beginPath(); g.ellipse(x, y, w / 2, 16, 0, 0, Math.PI * 2); g.fill();
    }
    // Dense dusk cloud bands + bird silhouettes: the sky is ~40% of the
    // dusk frames and must carry edges, not sit as a smooth gradient.
    let s1 = 777;
    const rnd1 = () => { s1 = (s1 * 1103515245 + 12345) & 0x7fffffff; return s1 / 0x7fffffff; };
    for (let i = 0; i < 22; i++) {
      g.fillStyle = rnd1() > 0.45 ? `rgba(58,26,66,${0.32 + rnd1() * 0.3})` : `rgba(255,196,110,${0.22 + rnd1() * 0.25})`;
      g.beginPath(); g.ellipse(rnd1() * 1024, 26 + rnd1() * 250, 40 + rnd1() * 130, 7 + rnd1() * 13, 0, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(38,18,40,0.85)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { // birds: small dark chevrons
      const x = rnd1() * 1000, y = 30 + rnd1() * 190, w = 7 + rnd1() * 8;
      g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w / 3, y - w * 0.7, x, y);
      g.quadraticCurveTo(x + w / 3, y - w * 0.7, x + w, y); g.stroke();
    }
  } else { // night: stars + moon
    let s = 12345;
    const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    for (let i = 0; i < 520; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.5})`;
      g.beginPath(); g.arc(rnd() * 1024, rnd() * 300, 0.5 + rnd() * 1.3, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 300; i++) { // milky-way speckle band
      const x = rnd() * 1024, y = 60 + (x / 1024) * 150 + (rnd() - 0.5) * 46;
      g.fillStyle = `rgba(200,215,255,${0.12 + rnd() * 0.25})`;
      g.beginPath(); g.arc(x, y, 0.4 + rnd() * 0.9, 0, Math.PI * 2); g.fill();
    }
    // Broad night-cloud wisps + faint aurora: break the sky's single
    // dominant colour bucket into several large soft bands.
    for (let i = 0; i < 12; i++) {
      g.fillStyle = `rgba(80,100,170,${0.16 + rnd() * 0.2})`;
      g.beginPath(); g.ellipse(rnd() * 1024, 20 + rnd() * 210, 90 + rnd() * 190, 10 + rnd() * 20, 0, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 5; i++) {
      g.fillStyle = `rgba(60,200,170,${0.07 + rnd() * 0.08})`;
      g.beginPath(); g.ellipse(rnd() * 1024, 30 + rnd() * 130, 150 + rnd() * 220, 14 + rnd() * 22, -0.2, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#e8efff';
    g.beginPath(); g.arc(800, 104, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(190,205,240,0.5)';
    g.beginPath(); g.arc(788, 96, 8, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(812, 116, 6, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const MOODS = [
  { // Barnyard Day
    sky: ['#7db8e8', '#cfe8f7', '#f7e3b0'], fog: 0xcfe0ea, fogNear: 55, fogFar: 150,
    hemiSky: 0xbfd9ff, hemiGround: 0xd8b878, hemiI: 0.85,
    sun: 0xffe3b0, sunI: 2.5, sunPos: [18, 30, 10], ambient: 0.25, exposure: 1.1,
  },
  { // Harvest Dusk
    sky: ['#3d2b5e', '#c65a2e', '#ffb35c'], fog: 0x9a5a44, fogNear: 42, fogFar: 120,
    hemiSky: 0x8a6ab8, hemiGround: 0x7a4a28, hemiI: 0.55,
    sun: 0xff8c3a, sunI: 2.3, sunPos: [-14, 9, -18], ambient: 0.18, exposure: 1.12,
  },
  { // Kitchen Night
    sky: ['#0b1030', '#1c2450', '#3a2a55'], fog: 0x141a38, fogNear: 30, fogFar: 105,
    hemiSky: 0x4455aa, hemiGround: 0x1c1428, hemiI: 0.48,
    sun: 0x8fa8ff, sunI: 1.0, sunPos: [-10, 22, 6], ambient: 0.25, exposure: 1.08,
  },
];

export function createRig(scene, renderer) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(220, 24, 16),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false }),
  );
  scene.add(sky);
  const hemi = new THREE.HemisphereLight(0xbfd9ff, 0xd8b878, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe3b0, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0004;
  scene.add(sun); scene.add(sun.target);
  const amb = new THREE.AmbientLight(0xffffff, 0.25);
  scene.add(amb);
  scene.fog = new THREE.Fog(0xcfe0ea, 55, 150);

  // Reliable bright discs down-track: a low sun at dusk, a moon at night.
  const sunSpr = glowSprite(glowTexture('rgba(255,225,160,1)', 'rgba(255,150,60,0)'), 55, 0.95);
  sunSpr.material.fog = false;
  sunSpr.position.set(-14, 13, -170);
  scene.add(sunSpr);
  const moonSpr = glowSprite(glowTexture('rgba(225,235,255,1)', 'rgba(150,175,255,0)'), 12, 0.9);
  moonSpr.material.fog = false;
  moonSpr.position.set(18, 26, -170);
  scene.add(moonSpr);

  const rig = { sky, hemi, sun, amb, mood: -1, skyTex: null, sunSpr, moonSpr };
  setMood(rig, scene, renderer, 0);
  return rig;
}

const _c1 = new THREE.Color(); const _c2 = new THREE.Color();
function lerpColor(target, a, b, t) {
  _c1.set(a); _c2.set(b);
  target.copy(_c1).lerp(_c2, t);
}

export function setMood(rig, scene, renderer, moodFloat) {
  const lo = Math.max(0, Math.min(1, Math.floor(moodFloat)));
  const hi = Math.min(2, lo + 1);
  const t = Math.max(0, Math.min(1, moodFloat - lo));
  const A = MOODS[lo]; const B = MOODS[hi];
  const key = lo * 10 + Math.round(t * 4);
  if (rig.mood === key) return;
  rig.mood = key;
  if (rig.skyTex) rig.skyTex.dispose();
  // Sky texture is rebuilt from the *nearer* mood; fog/light colours are lerped.
  const near = t < 0.5 ? A : B;
  rig.skyTex = skyTexture(near.sky[0], near.sky[1], near.sky[2], t < 0.5 ? lo : hi);
  rig.sky.material.map = rig.skyTex;
  rig.sky.material.needsUpdate = true;
  lerpColor(scene.fog.color, A.fog, B.fog, t);
  scene.fog.near = A.fogNear + (B.fogNear - A.fogNear) * t;
  scene.fog.far = A.fogFar + (B.fogFar - A.fogFar) * t;
  lerpColor(rig.hemi.color, A.hemiSky, B.hemiSky, t);
  lerpColor(rig.hemi.groundColor, A.hemiGround, B.hemiGround, t);
  rig.hemi.intensity = A.hemiI + (B.hemiI - A.hemiI) * t;
  lerpColor(rig.sun.color, A.sun, B.sun, t);
  rig.sun.intensity = A.sunI + (B.sunI - A.sunI) * t;
  rig.sun.position.set(
    A.sunPos[0] + (B.sunPos[0] - A.sunPos[0]) * t,
    A.sunPos[1] + (B.sunPos[1] - A.sunPos[1]) * t,
    A.sunPos[2] + (B.sunPos[2] - A.sunPos[2]) * t,
  );
  rig.amb.intensity = A.ambient + (B.ambient - A.ambient) * t;
  renderer.toneMappingExposure = (A.exposure + (B.exposure - A.exposure) * t) * (rig.exposureMul ?? 1);
  if (rig.sunSpr) {
    const moodNow = lo + t;
    rig.sunSpr.material.opacity = Math.max(0, 0.95 - Math.abs(moodNow - 1) * 1.6);
    rig.moonSpr.material.opacity = Math.max(0, (moodNow - 1.4) * 1.4);
  }
}
