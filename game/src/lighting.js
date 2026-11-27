import { PHASES } from "./config.js";
import { glowSprite } from "./hazards.js";

export function setupRenderer(THREE, canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  return renderer;
}
function cloudTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 64;
  const g = c.getContext("2d");
  for (const [x, y, r] of [[34, 40, 20], [62, 32, 26], [92, 40, 18]]) {
    const grad = g.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,.85)"); grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  return new THREE.CanvasTexture(c);
}
export function createLighting(THREE, scene) {
  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0xd8b878, 0.95); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe0b0, 2.5);
  sun.position.set(6, 12, -6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -8;
  sun.shadow.camera.far = 45;
  scene.add(sun); scene.add(sun.target);
  const rim = new THREE.DirectionalLight(0xff9a5a, 0); rim.position.set(0, 4, -14); scene.add(rim);
  const ovenLight = new THREE.PointLight(0xff6a12, 0, 12, 1.7); scene.add(ovenLight);
  // Hero light: a warm camera-side fill that rides with the turkey so the star
  // of the poster never falls into silhouette, in any phase.
  const heroLight = new THREE.PointLight(0xffd9a8, 7, 13, 1.6);
  heroLight.position.set(0, 3.4, 4.2); scene.add(heroLight);
  // Gradient sky dome (top/horizon uniforms lerped per phase) + sun/moon disc + clouds.
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x3f8fd2) },
      horizonColor: { value: new THREE.Color(0xcfe8f5) },
    },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 topColor; uniform vec3 horizonColor; varying vec3 vP;" +
      "void main(){ float h = clamp(normalize(vP).y * 1.6 + 0.12, 0.0, 1.0); gl_FragColor = vec4(mix(horizonColor, topColor, pow(h, 0.75)), 1.0); }",
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 14), skyMat);
  scene.add(skyDome);
  const sunSprite = glowSprite(THREE, 0xffdf9a, 26); sunSprite.material.fog = false; sunSprite.position.set(28, 30, -165); scene.add(sunSprite);
  const cloudTex = cloudTexture(THREE);
  const clouds = [];
  const cloudMat = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.75, depthWrite: false, fog: false });
  for (let i = 0; i < 6; i++) {
    const cl = new THREE.Sprite(cloudMat);
    cl.scale.set(52, 15, 1);
    cl.position.set(-90 + i * 36, 30 + (i % 3) * 7, -150 - (i % 2) * 22);
    scene.add(cl); clouds.push(cl);
  }
  const rig = { hemi, sun, rim, ovenLight, heroLight, skyMat, sunSprite, cloudMat, phase: 1, blend: 1 };
  scene.fog = new THREE.Fog(PHASES[0].fog, 30, 145);
  scene.background = new THREE.Color(PHASES[0].sky);
  return rig;
}
const RIGS = [
  null,
  { sky: 0x8ec9ee, fog: 0xa8d0e8, hemi: 0.95, hemiSky: 0xbfe3ff, sun: 2.5, sunColor: 0xffe0b0, sunY: 12, rim: 0.25, oven: 0, hero: 7, top: 0x3f8fd2, horizon: 0xcfe8f5, disc: 0xffdf9a, discPos: [28, 30, -165], discScale: 26, cloud: 0.75, cloudTint: 0xffffff },
  { sky: 0xcc6a3a, fog: 0xb07048, hemi: 0.62, hemiSky: 0xffb080, sun: 2.0, sunColor: 0xff8c3a, sunY: 4.5, rim: 1.35, oven: 5, hero: 8, top: 0x4a3260, horizon: 0xff9a4a, disc: 0xff9a3a, discPos: [10, 9, -168], discScale: 34, cloud: 0.45, cloudTint: 0xffc9a0 },
  { sky: 0x1c2340, fog: 0x2c2a4a, hemi: 0.52, hemiSky: 0x7183c4, sun: 0.6, sunColor: 0x8aa0ff, sunY: 9, rim: 0.9, oven: 20, hero: 17, top: 0x0a0e24, horizon: 0x33305e, disc: 0xdfe8ff, discPos: [-34, 38, -165], discScale: 13, cloud: 0.12, cloudTint: 0x555a78 },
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
  if (rig.heroLight) {
    rig.heroLight.intensity += (target.hero - rig.heroLight.intensity) * k;
    if (focusPos) rig.heroLight.position.set(focusPos.x, focusPos.y + 3.4, focusPos.z + 4.2);
  }
  if (rig.skyMat) {
    lerpC(rig.skyMat.uniforms.topColor.value, target.top);
    lerpC(rig.skyMat.uniforms.horizonColor.value, target.horizon);
  }
  if (rig.sunSprite) {
    lerpC(rig.sunSprite.material.color, target.disc);
    const dp = target.discPos;
    rig.sunSprite.position.x += (dp[0] - rig.sunSprite.position.x) * k;
    rig.sunSprite.position.y += (dp[1] - rig.sunSprite.position.y) * k;
    rig.sunSprite.position.z += (dp[2] - rig.sunSprite.position.z) * k;
    const s = rig.sunSprite.scale.x + (target.discScale - rig.sunSprite.scale.x) * k;
    rig.sunSprite.scale.set(s, s, 1);
  }
  if (rig.cloudMat) { rig.cloudMat.opacity += (target.cloud - rig.cloudMat.opacity) * k; lerpC(rig.cloudMat.color, target.cloudTint); }
  if (focusPos) {
    rig.sun.position.x = focusPos.x + 6; rig.sun.position.z = focusPos.z - 6;
    rig.sun.target.position.copy(focusPos);
  }
  if (ovenPos) rig.ovenLight.position.set(ovenPos.x, 1.2, ovenPos.z + 1);
  rig.phase = phase;
  return rig;
}
export { glowSprite };
