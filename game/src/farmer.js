function mat(THREE, color, rough, metal) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.85, metalness: metal ?? 0 });
}
function plaidTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#b03028"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,220,150,.5)";
  for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 10, 128); g.fillRect(0, i * 32, 128, 10); }
  g.fillStyle = "rgba(40,60,120,.45)";
  for (let i = 0; i < 4; i++) { g.fillRect(i * 32 + 16, 0, 5, 128); g.fillRect(0, i * 32 + 16, 128, 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function buildFarmer(THREE, opts) {
  const grp = new THREE.Group();
  const parts = {};
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(sx * 0.24, 1.0, 0); grp.add(leg);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.95, 8), mat(THREE, 0x2e4a7a, 0.9));
    thigh.position.y = -0.48; thigh.castShadow = true; leg.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.36), mat(THREE, 0x3a2415, 0.8));
    boot.position.set(0, -0.98, 0.06); leg.add(boot);
    legs.push(leg);
  }
  parts.legs = legs;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.95, 0.44), new THREE.MeshStandardMaterial({ map: plaidTexture(THREE), roughness: 0.9 }));
  torso.position.y = 1.55; torso.castShadow = true; grp.add(torso); parts.torso = torso;
  const armL = new THREE.Group(); armL.position.set(-0.48, 1.92, 0); grp.add(armL);
  const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.78, 8), mat(THREE, 0xb03028, 0.9));
  armLMesh.position.y = -0.36; armL.add(armLMesh);
  const lantern = new THREE.Group(); lantern.position.set(0, -0.78, 0.1); armL.add(lantern);
  const lampGlass = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffc35a, emissive: 0xff9a1e, emissiveIntensity: 2.2 }));
  lantern.add(lampGlass);
  const lampCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.07, 8), mat(THREE, 0x333333, 0.5, 0.6));
  lampCap.position.y = 0.13; lantern.add(lampCap);
  parts.lantern = lantern;
  if (opts && opts.withLight) {
    const pl = new THREE.PointLight(0xffa63a, 12, 9, 1.8); pl.position.copy(lantern.position); armL.add(pl); parts.lanternLight = pl;
  }
  const armR = new THREE.Group(); armR.position.set(0.48, 1.92, 0); armR.rotation.z = -2.25; grp.add(armR); parts.armKnife = armR;
  const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.78, 8), mat(THREE, 0xb03028, 0.9));
  armRMesh.position.y = -0.36; armR.add(armRMesh);
  const knife = new THREE.Group(); knife.position.set(0, -0.78, 0); armR.add(knife); parts.knife = knife;
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.07), mat(THREE, 0x4a2c14, 0.8));
  knife.add(handle);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.78, 0.24), new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.12, metalness: 1, emissive: 0x93a7bd, emissiveIntensity: 0.45 }));
  blade.position.set(0, -0.5, 0.04); blade.rotation.x = 0.25; knife.add(blade);
  const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  bladeEdge.position.set(0, -0.5, 0.17); bladeEdge.rotation.x = 0.25; knife.add(bladeEdge);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), mat(THREE, 0xe8b088, 0.75));
  head.position.y = 2.28; grp.add(head);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.05, 16), mat(THREE, 0xd8b25a, 0.9));
  brim.position.y = 2.44; grp.add(brim);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(THREE, 0xe0bc62, 0.9));
  dome.position.y = 2.46; grp.add(dome);
  grp.userData.parts = parts;
  return grp;
}
export function animateFarmer(grp, t, state) {
  const p = grp.userData.parts;
  const catching = state && state.status === "caught";
  const sw = Math.sin(t * 11) * (catching ? 0.3 : 0.6);
  p.legs[0].rotation.x = sw; p.legs[1].rotation.x = -sw;
  p.armKnife.rotation.z = catching ? -2.9 + Math.sin(t * 4) * 0.2 : -2.25 + Math.sin(t * 11) * 0.12;
  grp.position.y = Math.abs(Math.sin(t * 11)) * 0.07;
  if (catching) grp.rotation.x = 0.18;
}
