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
export function buildOven(THREE) {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.7, 1.1), mat(THREE, 0x2c2f36, 0.35, 0.8));
  body.position.y = 0.85; body.castShadow = true; grp.add(body);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 0.08), mat(THREE, 0x111318, 0.4, 0.7));
  frame.position.set(0, 0.82, 0.57); grp.add(frame);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.9), new THREE.MeshStandardMaterial({ color: 0xff5a08, emissive: 0xff4400, emissiveIntensity: 2.6 }));
  inner.position.set(0, 0.82, 0.62); grp.add(inner);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 1.15), mat(THREE, 0x454a55, 0.3, 0.85));
  top.position.y = 1.76; grp.add(top);
  for (let i = 0; i < 2; i++) {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x331a08, emissive: 0xff3300, emissiveIntensity: 0.9 }));
    burner.position.set(-0.45 + i * 0.9, 1.84, 0); grp.add(burner);
  }
  const glow = glowSprite(THREE, 0xff7a22, 3.2); glow.position.set(0, 0.9, 0.9); grp.add(glow);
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
