// lighting.js — three mood rigs: Barnyard Day, Harvest Dusk (cover), Kitchen Night,
// plus a warm Dawn rig for the escaped ending. Cross-faded by phase.
import * as THREE from 'three';
export const RIGS = [
  { sky: 0x8ec9ee, horizon: 0xf6e3b0, fog: 0xcfe4ef, fogNear: 40, fogFar: 130, sun: 0xfff1cf, sunI: 2.6, sunPos: [18, 30, -12], hemiSky: 0xbfe3ff, hemiGround: 0xd9b45c, hemiI: 0.95, amb: 0.35, exposure: 1.05 },
  { sky: 0x53356e, horizon: 0xff9a3d, fog: 0x9a5f6e, fogNear: 34, fogFar: 115, sun: 0xff8c3a, sunI: 2.9, sunPos: [-14, 9, -30], hemiSky: 0x8a6ab8, hemiGround: 0x7a4a26, hemiI: 0.6, amb: 0.3, exposure: 1.15 },
  { sky: 0x141a38, horizon: 0x3a2a55, fog: 0x1c2140, fogNear: 26, fogFar: 95, sun: 0x8fa8ff, sunI: 0.7, sunPos: [10, 22, -8], hemiSky: 0x35407a, hemiGround: 0x1c1410, hemiI: 0.5, amb: 0.28, exposure: 1.1 },
  { sky: 0x7fb6d9, horizon: 0xffd9a0, fog: 0xd8e2d9, fogNear: 40, fogFar: 140, sun: 0xffe3ae, sunI: 2.7, sunPos: [12, 16, -34], hemiSky: 0xcfe8ff, hemiGround: 0x9ab87a, hemiI: 0.9, amb: 0.36, exposure: 1.12 },
];
export function buildLighting(scene) {
  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0xd9b45c, 0.9);
  const sun = new THREE.DirectionalLight(0xfff1cf, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -20;
  sun.shadow.camera.far = 90;
  const amb = new THREE.AmbientLight(0xffffff, 0.35);
  const ovenLight = new THREE.PointLight(0xff7a1e, 0, 16, 1.6); // practical, moved to nearest oven
  scene.add(hemi, sun, sun.target, amb, ovenLight);
  scene.fog = new THREE.Fog(0xcfe4ef, 40, 130);
  return { hemi, sun, amb, ovenLight, current: -1 };
}
const _a = new THREE.Color(), _b = new THREE.Color();
function lerpColor(target, hexA, hexB, t) {
  _a.setHex(hexA); _b.setHex(hexB); target.copy(_a).lerp(_b, t);
}
export function applyRig(L, scene, renderer, rigIndex, blend = 0) {
  const A = RIGS[rigIndex], B = RIGS[Math.min(RIGS.length - 1, rigIndex + 1)];
  const mix = (ka, kb) => ka + (kb - ka) * blend;
  lerpColor(scene.fog.color, A.fog, B.fog, blend);
  scene.fog.near = mix(A.fogNear, B.fogNear); scene.fog.far = mix(A.fogFar, B.fogFar);
  if (scene.background && scene.background.isColor) lerpColor(scene.background, A.sky, B.sky, blend);
  lerpColor(L.sun.color, A.sun, B.sun, blend);
  L.sun.intensity = mix(A.sunI, B.sunI);
  L.sun.position.set(mix(A.sunPos[0], B.sunPos[0]), mix(A.sunPos[1], B.sunPos[1]), mix(A.sunPos[2], B.sunPos[2]));
  lerpColor(L.hemi.color, A.hemiSky, B.hemiSky, blend);
  lerpColor(L.hemi.groundColor, A.hemiGround, B.hemiGround, blend);
  L.hemi.intensity = mix(A.hemiI, B.hemiI);
  L.amb.intensity = mix(A.amb, B.amb);
  renderer.toneMappingExposure = mix(A.exposure, B.exposure);
  L.current = rigIndex;
}
export function skyGradientTexture(topHex, horizonHex) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d');
  const grad = x.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#' + topHex.toString(16).padStart(6, '0'));
  grad.addColorStop(0.72, '#' + horizonHex.toString(16).padStart(6, '0'));
  grad.addColorStop(1, '#' + horizonHex.toString(16).padStart(6, '0'));
  x.fillStyle = grad; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
