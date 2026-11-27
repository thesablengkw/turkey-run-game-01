function mat(THREE, color, rough, metal) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.85, metalness: metal ?? 0 });
}
function featherTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#7a5532"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(50,30,15,.55)"; g.lineWidth = 2;
  for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(8 + i * 6, 128); g.quadraticCurveTo(20 + i * 5, 64, 8 + i * 6, 6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildTurkey(THREE) {
  const grp = new THREE.Group();
  const parts = {};
  const bronze = new THREE.MeshStandardMaterial({ map: featherTexture(THREE), roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 16), bronze);
  body.scale.set(0.95, 0.9, 1.35); body.position.y = 0.78; body.castShadow = true; grp.add(body); parts.body = body;
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), mat(THREE, 0xefe4cc, 0.9));
  breast.position.set(0, 0.72, 0.48); breast.scale.set(0.9, 1, 0.7); grp.add(breast);
  const tail = new THREE.Group(); tail.position.set(0, 0.95, -0.72); grp.add(tail); parts.tail = tail;
  for (let i = 0; i < 7; i++) {
    const ang = -1.1 + i * (2.2 / 6);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.85, 8), mat(THREE, i % 2 ? 0x8a6238 : 0x6e4525, 0.9));
    cone.scale.z = 0.28; cone.position.set(Math.sin(ang) * 0.42, Math.cos(ang) * 0.34, -0.08);
    cone.rotation.z = -ang; cone.rotation.x = -0.5; tail.add(cone);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(THREE, 0xf5e6c4, 0.9));
    tip.position.set(Math.sin(ang) * 0.78, Math.cos(ang) * 0.62, -0.2); tail.add(tip);
  }
  const neckLow = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.42, 10), mat(THREE, 0x5a7a9a, 0.8));
  neckLow.position.set(0, 1.2, 0.62); neckLow.rotation.x = 0.5; grp.add(neckLow);
  const neckUp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.36, 10), mat(THREE, 0x6a8aaa, 0.8));
  neckUp.position.set(0, 1.48, 0.78); grp.add(neckUp);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), mat(THREE, 0x7a9ab5, 0.75));
  head.position.set(0, 1.72, 0.84); grp.add(head); parts.head = head;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 8), mat(THREE, 0xff8c1a, 0.6));
  beak.rotation.x = Math.PI / 2; beak.position.set(0, 1.7, 1.12); grp.add(beak);
  const snood = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), mat(THREE, 0xc8352b, 0.7));
  snood.scale.y = 2.4; snood.position.set(0.05, 1.56, 1.02); grp.add(snood);
  const wattle = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mat(THREE, 0xc8352b, 0.7));
  wattle.scale.y = 1.9; wattle.position.set(-0.04, 1.5, 0.94); grp.add(wattle);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(THREE, 0x14100c, 0.3));
    eye.position.set(sx * 0.15, 1.78, 0.98); grp.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(sx * 0.16, 1.8, 1.01); grp.add(glint);
  }
  const wings = [];
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), mat(THREE, 0x6e4525, 0.9));
    wing.scale.set(0.18, 0.7, 1.05); wing.position.set(sx * 0.58, 0.85, 0); grp.add(wing); wings.push(wing);
  }
  parts.wings = wings;
  const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 16), mat(THREE, 0xff6a1e, 0.7));
  bandana.rotation.x = Math.PI / 2.4; bandana.position.set(0, 1.34, 0.7); grp.add(bandana);
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(sx * 0.22, 0.42, 0.05); grp.add(leg);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 6), mat(THREE, 0xd8a03a, 0.7));
    shin.position.y = -0.2; leg.add(shin);
    for (let tI = 0; tI < 3; tI++) {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.22), mat(THREE, 0xd8a03a, 0.7));
      toe.position.set((tI - 1) * 0.07, -0.42, 0.09); toe.rotation.y = (tI - 1) * 0.4; leg.add(toe);
    }
    legs.push(leg);
  }
  parts.legs = legs;
  grp.userData.parts = parts;
  return grp;
}
export function animateTurkey(grp, t, state) {
  const p = grp.userData.parts;
  const run = state && state.status === "running";
  const speedN = run ? 1 : 0.25;
  const sw = Math.sin(t * 13 * speedN) * (run ? 0.65 : 0.12);
  p.legs[0].rotation.x = sw; p.legs[1].rotation.x = -sw;
  const flap = state && !state.grounded ? 1.4 : 0.35;
  p.wings[0].rotation.z = 0.25 + Math.sin(t * 11) * flap * 0.45;
  p.wings[1].rotation.z = -0.25 - Math.sin(t * 11) * flap * 0.45;
  p.tail.rotation.x = Math.sin(t * 6.5) * 0.1;
  p.tail.rotation.y = Math.sin(t * 3.2) * 0.08;
  const duck = state && state.ducking;
  grp.scale.y = duck ? 0.62 : 1;
  grp.position.y = state ? state.y : 0;
  if (state) grp.rotation.z = THREE_LERP(state.x - state.targetX);
  function THREE_LERP(v) { return Math.max(-0.35, Math.min(0.35, -v * 0.22)); }
  if (state && state.grounded) grp.scale.x = 1 + Math.abs(Math.sin(t * 13)) * 0.03;
}
