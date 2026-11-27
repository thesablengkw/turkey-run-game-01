import { PHASES } from "./config.js";
import { glowSprite } from "./hazards.js";

export function setupRenderer(THREE, canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  return renderer;
}
export function createLighting(THREE, scene) {
  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0xd8b878, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe0b0, 2.5);
  sun.position.set(6, 12, -6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -8;
  sun.shadow.camera.far = 45;
  scene.add(sun); scene.add(sun.target);
  const rim = new THREE.DirectionalLight(0xff9a5a, 0); rim.position.set(0, 4, -14); scene.add(rim);
  const ovenLight = new THREE.PointLight(0xff6a12, 0, 12, 1.7); scene.add(ovenLight);
  const rig = { hemi, sun, rim, ovenLight, phase: 1, blend: 1 };
  scene.fog = new THREE.Fog(PHASES[0].fog, 28, 85);
  scene.background = new THREE.Color(PHASES[0].sky);
  return rig;
}
const RIGS = [
  null,
  { sky: 0x8ec9ee, fog: 0xa8d0e8, hemi: 0.95, hemiSky: 0xbfe3ff, sun: 2.5, sunColor: 0xffe0b0, sunY: 12, rim: 0, oven: 0 },
  { sky: 0xcc6a3a, fog: 0xb07048, hemi: 0.55, hemiSky: 0xffb080, sun: 1.9, sunColor: 0xff8c3a, sunY: 4.5, rim: 0.9, oven: 4 },
  { sky: 0x1c2340, fog: 0x232038, hemi: 0.28, hemiSky: 0x5a6ab0, sun: 0.35, sunColor: 0x8aa0ff, sunY: 9, rim: 0.5, oven: 18 },
];
export function updateLighting(THREE, scene, rig, phase, dt, focusPos, ovenPos) {
  const target = RIGS[phase] || RIGS[1];
  const k = Math.min(1, (dt || 0.016) * 1.1);
  const lerpC = (cur, hex) => cur.lerp(new THREE.Color(hex), k);
  if (scene.background && scene.background.isColor) lerpC(scene.background, target.sky);
  if (scene.fog) lerpC(scene.fog.color, target.fog);
  rig.hemi.intensity += (target.hemi - rig.hemi.intensity) * k;
  lerpC(rig.hemi.color, target.hemiSky);
  rig.sun.intensity += (target.sun - rig.sun.intensity) * k;
  lerpC(rig.sun.color, target.sunColor);
  rig.sun.position.y += (target.sunY - rig.sun.position.y) * k;
  rig.rim.intensity += (target.rim - rig.rim.intensity) * k;
  rig.ovenLight.intensity += (target.oven - rig.ovenLight.intensity) * k;
  if (focusPos) {
    rig.sun.position.x = focusPos.x + 6; rig.sun.position.z = focusPos.z - 6;
    rig.sun.target.position.copy(focusPos);
  }
  if (ovenPos) rig.ovenLight.position.set(ovenPos.x, 1.2, ovenPos.z + 1);
  rig.phase = phase;
  return rig;
}
export { glowSprite };
