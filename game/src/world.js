import { LANES } from "./config.js";
import { createRng } from "./random.js";
import { buildObstacle, buildCorn, glowSprite } from "./hazards.js";

function mat(THREE, color, rough, metal) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.9, metalness: metal ?? 0 });
}
function signTexture(THREE, text, bg, fg) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.font = "bold 52px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function groundTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#8a6f42"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(60,40,16,.35)";
  for (let i = 0; i < 26; i++) g.fillRect(Math.random() * 230, Math.random() * 250, 22 + Math.random() * 26, 5 + Math.random() * 7);
  g.fillStyle = "rgba(255,240,200,.22)";
  for (let i = 0; i < 70; i++) g.fillRect(Math.random() * 250, Math.random() * 250, 18, 3);
  g.fillStyle = "rgba(230,220,200,.5)";
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * 250, Math.random() * 250, 1.6, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(70,50,20,.4)"; g.fillRect(0, 0, 10, 256); g.fillRect(246, 0, 10, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 40); return t;
}
function fieldTexture(THREE) {
  // Mowed stripes + speckle — a field with a pattern stops reading as a flat plane.
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#cfc4a8"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(90,70,30,.28)";
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 32, 256);
  g.fillStyle = "rgba(70,55,20,.3)";
  for (let i = 0; i < 500; i++) g.fillRect(Math.random() * 254, Math.random() * 254, 2.4, 2.4);
  g.fillStyle = "rgba(255,246,215,.35)";
  for (let i = 0; i < 260; i++) g.fillRect(Math.random() * 254, Math.random() * 254, 2, 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 40); return t;
}
function pumpkinTexture(THREE) {
  // Vertical ribs — a ribbed pumpkin stops reading as an orange ball.
  const c = document.createElement("canvas"); c.width = 128; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 64);
  g.fillStyle = "rgba(96,36,0,.6)";
  for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 5, 64);
  g.fillStyle = "rgba(255,220,170,.25)";
  for (let x = 8; x < 128; x += 16) g.fillRect(x, 0, 3, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeSign(THREE, text, bg, fg, w) {
  const grp = new THREE.Group();
  const tex = signTexture(THREE, text, bg, fg);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(w || 5, (w || 5) * 0.25), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.08, emissiveMap: tex }));
  board.position.y = 2.6; grp.add(board);
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), mat(THREE, 0x5a3a20, 0.85));
    post.position.set(sx * (w || 5) * 0.42, 1.3, -0.05); grp.add(post);
  }
  return grp;
}
function makeBuilding(THREE, color, sign, signBg) {
  const grp = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(7, 4.2, 5), mat(THREE, color, 0.9));
  walls.position.y = 2.1; walls.castShadow = true; grp.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2, 4), mat(THREE, 0x6e2a1e, 0.9));
  roof.position.y = 5.2; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.72; grp.add(roof);
  for (const wx of [-1.8, 1.8]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1), new THREE.MeshStandardMaterial({ color: 0xffc35a, emissive: 0xff9a1e, emissiveIntensity: 1.1 }));
    win.position.set(wx, 2.2, 2.53); grp.add(win);
  }
  const s = makeSign(THREE, sign, signBg, "#fff2d0", 6); s.position.set(0, 1.1, 2.6); grp.add(s);
  return grp;
}
export function buildWorld(THREE, scene, seed) {
  const rng = createRng(seed || 1234);
  const world = { pools: {}, pickupsPool: [], signs: [], bulbs: [] };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 400), new THREE.MeshStandardMaterial({ map: groundTexture(THREE), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -160; ground.receiveShadow = true; scene.add(ground); world.ground = ground;
  const fieldTex = fieldTexture(THREE);
  for (const sx of [-1, 1]) {
    const field = new THREE.Mesh(new THREE.PlaneGeometry(60, 400), new THREE.MeshStandardMaterial({ map: fieldTex, color: sx < 0 ? 0x8a9a48 : 0xa88a58, roughness: 1 }));
    field.rotation.x = -Math.PI / 2; field.position.set(sx * 38, -0.02, -160); scene.add(field);
  }
  // Distant hill ring on the horizon — the world must not end in a flat line.
  const hills = new THREE.Group();
  const hillMat = mat(THREE, 0x6a5136, 1);
  for (let i = 0; i < 7; i++) {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(20 + (i % 3) * 9, 11 + (i % 4) * 3.5, 7), hillMat);
    hill.position.set(-95 + i * 31, 0, -138 - (i % 2) * 16);
    hills.add(hill);
  }
  scene.add(hills); world.hills = hills;
  const barn = makeBuilding(THREE, 0xa02820, "PARDON FARMS", "#7a1e14"); barn.position.set(-11, 0, -28); barn.rotation.y = 0.5; scene.add(barn); world.barn = barn;
  const kitchen = makeBuilding(THREE, 0x5a4a68, "JED'S KITCHEN", "#2c2438"); kitchen.position.set(11.5, 0, -95); kitchen.rotation.y = -0.45; scene.add(kitchen); world.kitchen = kitchen;
  const distSign = makeSign(THREE, "FREEDOM GATE 500m", "#243018", "#ffe9a8", 6.5);
  distSign.position.set(6.5, 0, -55); distSign.rotation.y = -0.25; scene.add(distSign); world.distSign = distSign;
  // Freedom gate arch
  const gate = new THREE.Group();
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 0.4), mat(THREE, 0x7a5230, 0.85));
    post.position.set(sx * 4.2, 2.6, 0); gate.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.5, 0.5), mat(THREE, 0x7a5230, 0.85));
  beam.position.y = 5.1; gate.add(beam);
  const gateSign = makeSign(THREE, "FREEDOM GATE", "#243018", "#ffe9a8", 7); gateSign.position.y = 2.6; gate.add(gateSign);
  gate.position.z = -400; scene.add(gate); world.gate = gate;
  // Instanced props
  function scatter(geo, material, count, place, colors) {
    const mesh = new THREE.InstancedMesh(geo, material, count);
    const m = new THREE.Matrix4(); const col = new THREE.Color();
    for (let i = 0; i < count; i++) {
      place(m, i);
      mesh.setMatrixAt(i, m);
      if (colors) { col.setHex(colors[Math.floor(rng.next() * colors.length)]); mesh.setColorAt(i, col); }
    }
    mesh.instanceMatrix.needsUpdate = true; scene.add(mesh); return mesh;
  }
  const dummyPos = [];
  world.fences = scatter(new THREE.BoxGeometry(0.12, 1, 0.12), mat(THREE, 0x8a6138, 0.9), 60, (m, i) => {
    const side = i % 2 ? 1 : -1; const z = -Math.floor(i / 2) * 13 - 4;
    m.makeTranslation(side * 5.2, 0.5, z); dummyPos.push(z);
  });
  // Trees: bare cones read as placeholders, so every tree is trunk + a faceted
  // foliage blob (plus a smaller crown blob) in autumn colors.
  const treeSpots = [];
  world.treeTrunks = scatter(new THREE.CylinderGeometry(0.13, 0.2, 1.3, 7), mat(THREE, 0x6e4525, 0.95), 44, (m, i) => {
    const side = i % 2 ? 1 : -1; const x = side * rng.range(7, 15); const z = rng.range(-190, 5); const s = rng.range(0.85, 1.5);
    treeSpots.push({ x, z, s });
    m.makeScale(s, s, s); m.setPosition(x, 0.65 * s, z);
  });
  const foliageMat = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true });
  // Forked limbs: two angled branches per trunk, entering the canopy.
  world.treeLimbs = scatter(new THREE.CylinderGeometry(0.045, 0.075, 1.15, 5), mat(THREE, 0x5d3a1e, 0.95), 88, (m, i) => {
    const t = treeSpots[Math.floor(i / 2)]; const dir = i % 2 ? 1 : -1;
    m.makeRotationZ(dir * 0.55); m.scale(new THREE.Vector3(t.s, t.s, t.s));
    m.setPosition(t.x + dir * 0.3 * t.s, 1.62 * t.s, t.z);
  });
  // Canopy = five comparable clusters with irregular offsets and overhang —
  // no single dominant blob, so the silhouette reads as a foliage mass.
  const CLUSTERS = [
    { dx: -0.52, dy: 2.02, s: 1.0, colors: [0xe07b24, 0xa52a12, 0xd8a022, 0x6f8f2f] },
    { dx: 0.54, dy: 2.18, s: 1.08, colors: [0xc9520c, 0xf07d18, 0xa52a12, 0xd8a022] },
    { dx: 0.02, dy: 2.58, s: 0.94, colors: [0xf2c12e, 0xe07b24, 0xc96a1a, 0x9aa52e] },
    { dx: -0.2, dy: 1.74, s: 0.9, colors: [0x8a3c0e, 0xc9520c, 0x5d7a24, 0xb85c14] },
    { dx: 0.68, dy: 1.8, s: 0.86, colors: [0xd8a022, 0xa52a12, 0xe07b24, 0x6f8f2f] },
  ];
  world.treeClusters = CLUSTERS.map((cl, ci) => scatter(new THREE.IcosahedronGeometry(0.62, 0), foliageMat, 44, (m, i) => {
    const t = treeSpots[i];
    m.makeRotationY(i * (1.31 + ci * 0.7) + ci * 2.1);
    m.scale(new THREE.Vector3(t.s * cl.s, t.s * cl.s * 0.92, t.s * cl.s));
    m.setPosition(t.x + cl.dx * t.s, cl.dy * t.s, t.z + ((i + ci) % 3 - 1) * 0.12);
  }, cl.colors));
  // Corn is composed, not coned: stalk + golden cob + two green leaves per plant.
  const cornSpots = [];
  world.cornStalks = scatter(new THREE.CylinderGeometry(0.035, 0.05, 1.6, 5), mat(THREE, 0x7a9a2e, 0.95), 60, (m, i) => {
    const side = i % 2 ? 1 : -1; const x = side * rng.range(5.6, 7.4); const z = rng.range(-190, 5);
    cornSpots.push({ x, z });
    m.makeTranslation(x, 0.8, z);
  });
  world.cornCobs = scatter(new THREE.ConeGeometry(0.09, 0.42, 6), mat(THREE, 0xffffff, 0.8), 60, (m, i) => {
    const p = cornSpots[i]; m.makeTranslation(p.x + 0.1, 1.05, p.z);
  }, [0xe0b93a, 0xc9a227, 0xf2c12e]);
  world.cornLeaves = scatter(new THREE.ConeGeometry(0.09, 0.85, 4), mat(THREE, 0x5d8a34, 0.95), 60, (m, i) => {
    const p = cornSpots[i]; const dir = i % 2 ? 1 : -1;
    m.makeRotationZ(dir * 0.7); m.setPosition(p.x + dir * 0.22, 0.75, p.z);
  });
  world.stalks = world.cornStalks;
  const pumpkinSpots = [];
  const pumpkinMat = new THREE.MeshStandardMaterial({ map: pumpkinTexture(THREE), roughness: 0.8 });
  world.pumpkins = scatter(new THREE.SphereGeometry(0.42, 14, 10), pumpkinMat, 36, (m, i) => {
    const side = i % 2 ? 1 : -1; const x = side * rng.range(5.4, 10.5); const z = rng.range(-180, 2);
    pumpkinSpots.push({ x, z });
    m.makeScale(1.32, 0.88, 1.32); m.setPosition(x, 0.36, z);
  }, [0xe06a12, 0xf07d18, 0xd8620c]);
  world.pumpkinStems = scatter(new THREE.CylinderGeometry(0.055, 0.075, 0.3, 6), mat(THREE, 0x3f6128, 0.95), 36, (m, i) => {
    const p = pumpkinSpots[i]; m.makeTranslation(p.x, 0.8, p.z);
  });
  const chickenSpots = [];
  world.chickens = scatter(new THREE.SphereGeometry(0.22, 8, 6), mat(THREE, 0xffffff, 0.9), 24, (m, i) => {
    const side = i % 2 ? 1 : -1; const x = side * rng.range(5.5, 9); const z = rng.range(-150, 0);
    chickenSpots.push({ x, z });
    m.makeScale(1, 0.9, 1.25); m.setPosition(x, 0.28, z);
  }, [0xffffff, 0xf0e0c0, 0xd8c8a8]);
  world.chickenHeads = scatter(new THREE.SphereGeometry(0.11, 8, 6), mat(THREE, 0xffffff, 0.9), 24, (m, i) => {
    const p = chickenSpots[i]; m.makeTranslation(p.x, 0.52, p.z - 0.2);
  }, [0xffffff, 0xf0e0c0, 0xd8c8a8]);
  // String bulbs for night
  const bulbGeo = new THREE.SphereGeometry(0.07, 6, 6);
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffc35a, emissive: 0xffa62a, emissiveIntensity: 1.6 });
  world.bulbMesh = new THREE.InstancedMesh(bulbGeo, bulbMat, 40);
  {
    const m = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1; const z = -Math.floor(i / 2) * 18 - 10;
      m.makeTranslation(side * 4.6, 3.1 + Math.sin(i) * 0.15, z);
      world.bulbMesh.setMatrixAt(i, m);
    }
    world.bulbMesh.instanceMatrix.needsUpdate = true; scene.add(world.bulbMesh);
  }
  // Obstacle pools
  for (const type of ["oven", "knifegate", "haybale", "fence"]) {
    world.pools[type] = [];
    for (let i = 0; i < 6; i++) {
      const mesh = buildObstacle(THREE, type); mesh.visible = false; scene.add(mesh);
      world.pools[type].push(mesh);
    }
  }
  for (let i = 0; i < 24; i++) {
    const mesh = buildCorn(THREE, false); mesh.visible = false; scene.add(mesh);
    world.pickupsPool.push({ mesh, golden: false });
    const gmesh = buildCorn(THREE, true); gmesh.visible = false; scene.add(gmesh);
    world.pickupsPool.push({ mesh: gmesh, golden: true });
  }
  world.glow = glowSprite(THREE, 0xff8c2e, 5); world.glow.position.set(9, 6, -60); scene.add(world.glow);
  return world;
}
export function syncWorld(world, sim, obstacles, pickups, playerZ) {
  for (const type in world.pools) for (const mesh of world.pools[type]) mesh.visible = false;
  const used = {};
  for (const o of obstacles || []) {
    const rel = o.z - sim.distance;
    if (rel < -4 || rel > 55 || o.done && rel < -1) continue;
    const idx = used[o.type] || 0; used[o.type] = idx + 1;
    const pool = world.pools[o.type];
    if (!pool || idx >= pool.length) continue;
    const mesh = pool[idx];
    mesh.visible = !o.done;
    mesh.position.set(LANES[o.lane], 0, playerZ - rel);
  }
  let ci = 0;
  for (const p of pickups || []) {
    const rel = p.z - sim.distance;
    if (rel < -3 || rel > 55 || p.taken) continue;
    while (ci < world.pickupsPool.length && world.pickupsPool[ci].golden !== (p.kind === "golden")) ci++;
    if (ci >= world.pickupsPool.length) break;
    const entry = world.pickupsPool[ci]; ci++;
    entry.mesh.visible = true;
    entry.mesh.position.set(LANES[p.lane], (p.y || 0) + 0.25, playerZ - rel);
    entry.mesh.rotation.y += 0.04;
  }
  for (let i = ci; i < world.pickupsPool.length; i++) world.pickupsPool[i].mesh.visible = false;
  // Buildings belong to their zone: the barn must not haunt the kitchen shots.
  if (world.barn) world.barn.position.z = sim.phase === 1 ? -28 : -175;
  if (world.kitchen) world.kitchen.position.z = sim.phase === 3 ? -34 : sim.phase === 2 ? -120 : -175;
  if (world.distSign) world.distSign.position.z = sim.phase === 2 ? -55 : -175;
  if (world.ground) world.ground.position.z = playerZ - 160 + (sim.distance % 6.4);
  if (world.gate) {
    const gateRel = 2400 - sim.distance;
    world.gate.visible = gateRel > -5 && gateRel < 120;
    world.gate.position.z = playerZ - gateRel;
  }
}
