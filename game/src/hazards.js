function mat(THREE, color, rough, metal) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.85, metalness: metal ?? 0 });
}
export function glowSprite(THREE, color, scale) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,.95)"); grad.addColorStop(0.35, "rgba(255,180,80,.55)"); grad.addColorStop(1, "rgba(255,120,20,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spr.scale.setScalar(scale || 2.4);
  return spr;
}
function ovenSignTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#571f08"; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = "#ffb03a"; g.lineWidth = 4; g.strokeRect(4, 4, 248, 56);
  g.fillStyle = "#ffd9a0"; g.font = "bold 34px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("HOT OVEN", 128, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildOven(THREE) {
  const grp = new THREE.Group();
  const steel = mat(THREE, 0x484f5b, 0.35, 0.8);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.7, 1.1), steel);
  body.position.y = 0.95; body.castShadow = true; grp.add(body);
  // Legs — an oven stands on feet, a box floats.
  for (const lx of [-0.78, 0.78]) for (const lz of [-0.42, 0.42]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.36, 8), mat(THREE, 0x22252b, 0.4, 0.7));
    leg.position.set(lx, 0.18, lz); grp.add(leg);
  }
  // Side vent pipes + a kettle on top — kitchen props, not box dressing.
  for (const vx of [-1.02, 1.02]) {
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), mat(THREE, 0x39404a, 0.4, 0.75));
    vent.position.set(vx, 1.25, -0.1); grp.add(vent);
    const ventCap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 8), mat(THREE, 0x22252b, 0.45, 0.7));
    ventCap.position.set(vx, 1.72, -0.1); grp.add(ventCap);
  }
  const kettle = new THREE.Group(); kettle.position.set(-0.5, 1.98, 0.05); grp.add(kettle);
  const kettleBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 9), mat(THREE, 0x2e3238, 0.3, 0.85));
  kettleBody.scale.y = 0.82; kettle.add(kettleBody);
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 7), mat(THREE, 0x2e3238, 0.3, 0.85));
  spout.position.set(0.2, 0.08, 0); spout.rotation.z = -0.8; kettle.add(spout);
  const kettleHandle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 6, 12, Math.PI), mat(THREE, 0x191c20, 0.4, 0.7));
  kettleHandle.position.y = 0.14; kettle.add(kettleHandle);
  // Chimney stack + cap on top.
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.85, 10), mat(THREE, 0x33373f, 0.4, 0.75));
  chimney.position.set(0.55, 2.2, -0.15); grp.add(chimney);
  const chimneyCap = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 10), mat(THREE, 0x22252b, 0.45, 0.7));
  chimneyCap.position.set(0.55, 2.72, -0.15); grp.add(chimneyCap);
  // Protruding door with a lighter steel frame, a glowing window, and visible flames inside.
  const doorPlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.3, 0.06), mat(THREE, 0x78818e, 0.28, 0.85));
  doorPlate.position.set(0, 0.92, 0.55); grp.add(doorPlate);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 0.1), mat(THREE, 0x59616c, 0.3, 0.85));
  door.position.set(0, 0.92, 0.58); grp.add(door);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.9, 0.06), mat(THREE, 0x14161a, 0.4, 0.7));
  frame.position.set(0, 0.92, 0.64); grp.add(frame);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.74), new THREE.MeshStandardMaterial({ color: 0xff5a08, emissive: 0xff4400, emissiveIntensity: 2.6 }));
  inner.position.set(0, 0.92, 0.68); grp.add(inner);
  for (const fx of [-0.28, 0.05, 0.34]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 7), new THREE.MeshStandardMaterial({ color: 0xffc22e, emissive: 0xff8c00, emissiveIntensity: 2.4 }));
    flame.position.set(fx, 0.82, 0.7); grp.add(flame);
  }
  // Chrome handle bar across the door.
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.2, metalness: 1 }));
  handle.rotation.z = Math.PI / 2; handle.position.set(0, 1.42, 0.72); grp.add(handle);
  for (const hx of [-0.6, 0.6]) {
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.14), mat(THREE, 0x22252b, 0.4, 0.7));
    mount.position.set(hx, 1.42, 0.65); grp.add(mount);
  }
  // "HOT OVEN" nameplate above the door so the hazard names itself in screenshots.
  const signTex = ovenSignTexture(THREE);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.35, roughness: 0.7 }));
  sign.position.set(0, 1.62, 0.57); grp.add(sign);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 1.15), mat(THREE, 0x565d68, 0.3, 0.85));
  top.position.y = 1.86; grp.add(top);
  for (let i = 0; i < 2; i++) {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x331a08, emissive: 0xff3300, emissiveIntensity: 0.9 }));
    burner.position.set(-0.45 + i * 0.9, 1.94, 0.1); grp.add(burner);
  }
  const glow = glowSprite(THREE, 0xff7a22, 3.2); glow.position.set(0, 0.95, 0.95); grp.add(glow);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), new THREE.MeshBasicMaterial({ color: 0xff6a12, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.03, 0.9); grp.add(pool);
  return grp;
}
export function buildKnifeGate(THREE) {
  const grp = new THREE.Group();
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.1, 0.16), mat(THREE, 0x5a3a20, 0.8));
    post.position.set(sx * 1.05, 1.05, 0); post.castShadow = true; grp.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.1, 0.1), mat(THREE, 0x5a3a20, 0.8));
  beam.position.y = 2.02; grp.add(beam);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.34, 0.035), new THREE.MeshStandardMaterial({ color: 0xeef3f8, roughness: 0.15, metalness: 1 }));
  blade.position.y = 1.78; grp.add(blade);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  edge.position.y = 1.6; grp.add(edge);
  const glint = glowSprite(THREE, 0xdff2ff, 1.1); glint.position.set(0.5, 1.8, 0.2); grp.add(glint);
  return grp;
}
function spiralTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#d8a83e"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(130,85,20,.7)"; g.lineWidth = 3;
  for (let r = 8; r < 70; r += 9) { g.beginPath(); g.arc(64, 64, r, 0, Math.PI * 2); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function buildHayBale(THREE) {
  const grp = new THREE.Group();
  const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 16), new THREE.MeshStandardMaterial({ map: spiralTexture(THREE), roughness: 0.95 }));
  bale.rotation.z = Math.PI / 2; bale.position.y = 0.62; bale.castShadow = true; grp.add(bale);
  return grp;
}
export function buildFence(THREE) {
  const grp = new THREE.Group();
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), mat(THREE, 0x7a5230, 0.85));
    post.position.set(sx * 0.85, 0.52, 0); grp.add(post);
  }
  for (const y of [0.42, 0.82]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.11, 0.07), mat(THREE, 0x8a6138, 0.85));
    rail.position.y = y; grp.add(rail);
  }
  return grp;
}
export function buildCorn(THREE, golden) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 8), new THREE.MeshStandardMaterial({ color: golden ? 0xffd94a : 0xf2c12e, emissive: golden ? 0xaa7700 : 0x553f00, emissiveIntensity: golden ? 1.2 : 0.35, roughness: 0.6 }));
  body.position.y = 0.3; grp.add(body);
  const husk = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 8), mat(THREE, 0x4a7a2e, 0.9));
  husk.position.y = 0.1; husk.rotation.x = Math.PI; grp.add(husk);
  if (golden) { const g2 = glowSprite(THREE, 0xffd94a, 1.2); g2.position.y = 0.35; grp.add(g2); }
  return grp;
}
export function buildObstacle(THREE, type) {
  if (type === "oven") return buildOven(THREE);
  if (type === "knifegate") return buildKnifeGate(THREE);
  if (type === "haybale") return buildHayBale(THREE);
  return buildFence(THREE);
}
