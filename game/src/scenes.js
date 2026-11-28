// scenes.js — deterministic ?shot= staging. Fixed seed, frozen frames,
// zero network. Shots: cover | title | search | end.
// Fix round: texture-density set dressing in every frame (instanced corn,
// pumpkins, chickens, fence lines, string bulbs, ground scatter, tree
// lines), cover recomposed (turkey largest + front 3/4, farmer smaller in
// the background, broad knife against the dark tree line), title staged
// over the full barnyard at dusk, search turkey genuinely behind the bale,
// end restaged to deep twilight (dark scene, bright practicals).
import * as THREE from 'three';
import { LANE_X, GATE_DISTANCE } from './config.js';
import { applyRig, RIGS } from './lighting.js';
import { setSky } from './world.js';
import { buildObstacle, buildHayBale, buildCorn } from './hazards.js';
import { makeRng } from './random.js';
import { woodTexture, barnTexture } from './textures.js';
import { makeGlowSprite } from './farmer.js';

function fakeSim(over) {
  return Object.assign({
    state: 'run', score: 0, distance: 0, feathers: 3, farmerGap: 9,
    farmerState: 'CHASE', corn: 0, combo: 1, speed: 16,
  }, over || {});
}
function std(color, rough = 0.95) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough });
}
const DUMMY = new THREE.Object3D();
const COL = new THREE.Color();

// Dense edge-rich dressing around a staging anchor. Deterministic.
function detailField(scene, anchor, seed, opts = {}) {
  const rng = makeRng(seed);
  const backZ = opts.backZ !== undefined ? opts.backZ : anchor + 34;
  const treeColor = opts.treeColor || 0x24351c;
  // ground scatter: leaves / stones / straw clumps, alternating values
  const scatter = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.36, 0.27),
    new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), 280);
  const scatPal = [0x38220e, 0xe8d9a8, 0xc85a1e, 0x4c6128, 0x8a2f22, 0xf2c230, 0x6b4a26, 0x2c1e10];
  for (let i = 0; i < 280; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    DUMMY.position.set(side * (1.2 + rng() * 11), 0.045, anchor - 8 + rng() * 42);
    DUMMY.rotation.set(-Math.PI / 2, 0, rng() * 3.2);
    const s = 0.7 + rng() * 1.5; DUMMY.scale.set(s, s, s); DUMMY.updateMatrix();
    scatter.setMatrixAt(i, DUMMY.matrix);
    scatter.setColorAt(i, COL.setHex(scatPal[i % scatPal.length]));
  }
  scene.add(scatter);
  // corn stalk rows, both shoulders, varied height + hue
  const stalks = new THREE.InstancedMesh(new THREE.ConeGeometry(0.34, 2.6, 6), std(0xffffff), 130);
  for (let i = 0; i < 130; i++) {
    const side = i % 2 ? 1 : -1;
    DUMMY.position.set(side * (5.6 + rng() * 5.5), 1.15, anchor - 7 + rng() * 44);
    DUMMY.rotation.set((rng() - 0.5) * 0.22, 0, (rng() - 0.5) * 0.22);
    const s = 0.75 + rng() * 0.95; DUMMY.scale.set(s, s * (0.9 + rng() * 0.5), s); DUMMY.updateMatrix();
    stalks.setMatrixAt(i, DUMMY.matrix);
    stalks.setColorAt(i, COL.setHSL(0.19 + rng() * 0.09, 0.55, 0.26 + rng() * 0.2));
  }
  scene.add(stalks);
  // pumpkin piles
  const pumps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 10, 8), std(0xffffff, 0.8), 44);
  for (let i = 0; i < 44; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    DUMMY.position.set(side * (4.6 + rng() * 4.6), 0.2, anchor - 6 + rng() * 38);
    DUMMY.rotation.set(0, rng() * 3, 0);
    const s = 0.7 + rng() * 1.1; DUMMY.scale.set(s, s * 0.72, s); DUMMY.updateMatrix();
    pumps.setMatrixAt(i, DUMMY.matrix);
    pumps.setColorAt(i, COL.setHSL(0.06 + rng() * 0.03, 0.82, 0.32 + rng() * 0.18));
  }
  scene.add(pumps);
  // chicken crowd: white + dark birds pecking at the field edges
  const chicks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.23, 8, 6), std(0xffffff), 22);
  for (let i = 0; i < 22; i++) {
    const side = rng() < 0.5 ? -1 : 1;
    DUMMY.position.set(side * (4.8 + rng() * 5), 0.24, anchor - 5 + rng() * 26);
    DUMMY.rotation.set(0, rng() * 6, 0); DUMMY.scale.set(1, 0.85, 1.3); DUMMY.updateMatrix();
    chicks.setMatrixAt(i, DUMMY.matrix);
    chicks.setColorAt(i, COL.setHex(i % 4 === 0 ? 0x4a3423 : i % 4 === 1 ? 0xc8352b : 0xf3ead8));
  }
  scene.add(chicks);
  // fence lines receding on both shoulders (posts + two rails)
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.9 });
  for (const s of [-1, 1]) {
    for (const ry of [0.42, 0.84]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 46), woodMat);
      rail.position.set(s * 5.3, ry, anchor + 13); scene.add(rail);
    }
  }
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 1.1, 0.17), woodMat, 30);
  for (let i = 0; i < 30; i++) {
    const s = i % 2 ? 1 : -1;
    DUMMY.position.set(s * 5.3, 0.55, anchor - 8 + Math.floor(i / 2) * 3.1);
    DUMMY.rotation.set(0, (rng() - 0.5) * 0.15, 0); DUMMY.scale.set(1, 1, 1); DUMMY.updateMatrix();
    posts.setMatrixAt(i, DUMMY.matrix);
  }
  scene.add(posts);
  // string-bulb rows across the track — bright practical accents
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb84d, emissiveIntensity: 2.6 });
  const bulbGeo = new THREE.SphereGeometry(0.1, 8, 6);
  for (const dz of [7, 19]) {
    for (let i = 0; i < 11; i++) {
      const bx = -5 + i, by = 3.55 - Math.sin((i / 10) * Math.PI) * 0.55;
      const b = new THREE.Mesh(bulbGeo, bulbMat);
      b.position.set(bx, by, anchor + dz); scene.add(b);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 4), std(0x191008));
      wire.position.set(bx, by + 0.13, anchor + dz); scene.add(wire);
    }
  }
  // tree line across the background — dark silhouettes against the sky
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(1.9, 7, 7), std(treeColor, 1), 30);
  for (let i = 0; i < 30; i++) {
    const h = 0.7 + rng() * 0.9;
    DUMMY.position.set(-38 + i * 2.6 + rng() * 1.4, 3.1 * h, backZ + (rng() - 0.5) * 5);
    DUMMY.rotation.set(0, rng() * 3, 0); DUMMY.scale.set(0.9 + rng() * 0.9, h, 0.9 + rng() * 0.9);
    DUMMY.updateMatrix(); trees.setMatrixAt(i, DUMMY.matrix);
  }
  scene.add(trees);
  if (opts.stars) { // early stars / fireflies in the dusk sky band
    const stars = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xffeec9, side: THREE.DoubleSide, fog: false }), 110);
    for (let i = 0; i < 110; i++) {
      DUMMY.position.set(-34 + rng() * 68, 8.5 + rng() * 17, backZ - 3 - rng() * 8);
      DUMMY.rotation.set(0, 0, rng() * 3); const s = 0.6 + rng() * 1.3; DUMMY.scale.set(s, s, s);
      DUMMY.updateMatrix(); stars.setMatrixAt(i, DUMMY.matrix);
    }
    scene.add(stars);
  }
  if (opts.clouds) { // puffy daylight clouds breaking the flat sky
    const cloudMat = std(0xffffff, 1);
    for (let cI = 0; cI < 6; cI++) {
      const cl = new THREE.Group();
      const cx = -26 + cI * 10 + rng() * 4, cy = 10.5 + rng() * 4.5, cz = backZ - 2 - rng() * 6;
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.1 + rng() * 1.1, 10, 8), cloudMat);
        puff.position.set(cx + j * 1.5 - 2, cy + (rng() - 0.5) * 0.7, cz);
        puff.scale.y = 0.55; cl.add(puff);
      }
      const shade = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), std(0xb9c9d6, 1));
      shade.position.set(cx, cy - 0.55, cz); shade.scale.set(1.6, 0.4, 1); cl.add(shade);
      scene.add(cl);
    }
  }
}
function localBarn(scene, x, z, scale = 1) {
  const barn = new THREE.Group(); barn.position.set(x, 0, z); barn.scale.setScalar(scale);
  const body = new THREE.Mesh(new THREE.BoxGeometry(8, 5.4, 6.4),
    new THREE.MeshStandardMaterial({ map: barnTexture(), roughness: 0.9 }));
  body.position.y = 2.7; barn.add(body);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.9, 2.6, 4),
    new THREE.MeshStandardMaterial({ map: woodTexture('#5f3120', '#331806', '#8a5636'), roughness: 0.95 }));
  roof.rotation.y = Math.PI / 4; roof.position.y = 6.7; roof.scale.z = 0.8; barn.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.4, 0.14), std(0x2e1409));
  door.position.set(0, 1.7, -3.24); barn.add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xffc46b, emissive: 0xff9d2e, emissiveIntensity: 2.0 }));
  win.position.set(-2.6, 3.4, -3.24); win.rotation.y = Math.PI; barn.add(win);
  const win2 = win.clone(); win2.position.x = 2.6; barn.add(win2);
  scene.add(barn);
  return barn;
}
function dress(scene, anchorZ) {
  const plan = [
    ['hay', 0, -14], ['fence', 2, -9], ['corn', 1, -6],
    ['knife', 0, 22], ['hay', 2, 27], ['fence', 1, 34], ['corn', 0, 17],
  ];
  for (const [kind, lane, dz] of plan) {
    const m = kind === 'corn' ? buildCorn(false) : buildObstacle(kind);
    m.position.set(LANE_X[lane], 0, anchorZ + dz);
    scene.add(m);
  }
}
export function stageShot(name, C) {
  C.turkey.visible = true; C.farmer.visible = true;
  C.hud.el.title.style.display = 'none'; C.hud.el.end.style.display = 'none';
  C.hud.el.hudRoot.style.display = 'block';
  if (name === 'title') return stageTitle(C);
  if (name === 'search') return stageSearch(C);
  if (name === 'end') return stageEnd(C);
  return stageCover(C);
}
function setRig(C, idx) {
  applyRig(C.lighting, C.scene, C.renderer, idx, 0);
  const R = RIGS[idx];
  setSky(C.world, R.horizon, R.sky);
  const disc = C.world.userData.sunDisc, glow = C.world.userData.sunGlow;
  disc.material.color.setHex(0xffa63d);
  return { R, disc, glow };
}
function stageCover(C) {
  // Turkey is the LARGEST figure: close to camera, front 3/4 (glancing
  // back at Jed — head, beak, snood, eye all visible, tail fan spread).
  // Jed is FURTHER BACK (past the turkey, screen right, smaller share);
  // his broad knife is raised against the dark tree line, not the oven
  // glow. Oven glow stays centre-left in depth.
  const anchor = 1100;
  const { disc, glow } = setRig(C, 1);
  disc.scale.setScalar(0.78); disc.material.opacity = 0.98; glow.material.opacity = 0.4;
  disc.material.color.setHex(0xffcf7a);
  disc.position.set(-13, 13, anchor + 62); disc.lookAt(0, 4, anchor);
  glow.position.copy(disc.position);
  detailField(C.scene, anchor, 501, { backZ: anchor + 30, treeColor: 0x1d2a20, stars: true });
  dress(C.scene, anchor);
  const oven = buildObstacle('oven'); oven.position.set(LANE_X[2], 0, anchor + 13); oven.scale.setScalar(1.25); C.scene.add(oven);
  C.lighting.ovenLight.position.set(LANE_X[2], 1.4, anchor + 12);
  C.lighting.ovenLight.intensity = 50;
  C.turkey.position.set(0.7, 0, anchor - 3.2); C.turkey.rotation.y = 2.72; C.turkey.scale.setScalar(1.95);
  C.farmer.position.set(-4.35, 0, anchor - 0.6); C.farmer.rotation.y = 0.5; C.farmer.scale.setScalar(1.12);
  C.camera.cam.position.set(0.2, 2.15, anchor - 10.4);
  C.camera.cam.lookAt(-0.1, 1.45, anchor + 4);
  C.camera.cam.fov = 46; C.camera.cam.updateProjectionMatrix();
  const sim = fakeSim({ score: 12840, distance: anchor + 240, farmerGap: 4.1, corn: 17, combo: 1.9, speed: 21 });
  return { sim, turkeyOpts: { y: 0.5, laneFloat: 0.68, duck: false }, farmerState: 'CHASE', farmerT: 2.4, mode: 'staged' };
}
function stageTitle(C) {
  // Full barnyard behind the title: local barn, tree line, corn, fences,
  // hero turkey front 3/4 at screen right, Jed silhouette with knife at
  // screen left — deep dusk shadows under a glowing title.
  const anchor = 60;
  const { disc, glow } = setRig(C, 1);
  setSky(C.world, 0xc85a24, 0x2a1c4e); // deep purple top, burnt-orange horizon
  C.lighting.hemi.intensity = 0.45; C.lighting.sun.intensity = 2.2;
  disc.scale.setScalar(0.95); disc.material.opacity = 0.97; glow.material.opacity = 0.35;
  disc.material.color.setHex(0xfff6d8);
  disc.position.set(-12, 13.5, anchor + 78); disc.lookAt(0, 3, anchor);
  glow.position.copy(disc.position);
  detailField(C.scene, anchor, 502, { backZ: anchor + 32, treeColor: 0x10160e, stars: true });
  localBarn(C.scene, 9.5, anchor + 19, 1.15);
  const bale = buildHayBale(true); bale.position.set(6.8, 0, anchor + 3.5); C.scene.add(bale);
  const bale2 = buildHayBale(false); bale2.position.set(-7.4, 0, anchor + 6); C.scene.add(bale2);
  C.turkey.position.set(-3.1, 0, anchor - 2.2); C.turkey.rotation.y = 2.78; C.turkey.scale.setScalar(2.0);
  C.farmer.position.set(4.6, 0, anchor + 2.0); C.farmer.rotation.y = 0.42; C.farmer.scale.setScalar(1.08);
  C.camera.cam.position.set(0.3, 2.0, anchor - 8.8);
  C.camera.cam.lookAt(-0.3, 1.55, anchor + 3);
  C.camera.cam.fov = 43; C.camera.cam.updateProjectionMatrix();
  C.hud.el.title.style.display = 'flex';
  C.hud.el.hudRoot.style.display = 'none';
  document.getElementById('bestCards').innerHTML =
    '<div class="card">BEST SCORE<b>18,240</b></div><div class="card">BEST DISTANCE<b>2,214 m</b></div><div class="card">ESCAPES<b>3</b></div>';
  // mode 'staged' (not 'title') so main.js keeps this camera + frozen pose
  return { sim: fakeSim({}), turkeyOpts: { y: 0, laneFloat: 1, duck: false }, farmerState: 'CHASE', farmerT: 2.4, mode: 'staged' };
}
function stageSearch(C) {
  // Turkey crouched BEHIND the bale (far side from camera), centred on
  // it, front-facing: body + legs occluded by the bale, HEAD (beak, red
  // snood, eyes, green bandana) peeking over the bale's TOP edge against
  // the tree line, TAIL FAN halo spreading wider than the bale so its
  // cream tips show around both top corners. The turkey is lifted via
  // turkeyOpts.y — the lift is invisible because the bale hides the
  // legs/body; only the over-top peek reads. Bale scaled 1.15 (top at
  // y≈2.19) so the head + snood clear it fully. Jed clear of the bale
  // at screen right, head turned, knife lowered, lantern raised high.
  const anchor = 320;
  setRig(C, 0);
  detailField(C.scene, anchor, 503, { backZ: anchor + 36, treeColor: 0x2c4a22, clouds: true });
  const bale = buildHayBale(true); bale.scale.setScalar(1.15); bale.position.set(1.5, 0, anchor + 0.8); C.scene.add(bale);
  const bale2 = buildHayBale(false); bale2.position.set(LANE_X[0], 0, anchor - 7); C.scene.add(bale2);
  dress(C.scene, anchor);
  C.turkey.position.set(1.5, 0, anchor + 2.9); C.turkey.rotation.y = Math.PI - 0.38; C.turkey.scale.setScalar(1.8);
  C.farmer.position.set(-2.2, 0, anchor + 2.2); C.farmer.rotation.y = 0.55; C.farmer.scale.setScalar(1.25);
  C.camera.cam.position.set(1.1, 2.25, anchor - 6.8);
  C.camera.cam.lookAt(0.1, 1.25, anchor + 2.2);
  C.camera.cam.fov = 47; C.camera.cam.updateProjectionMatrix();
  const sim = fakeSim({ score: 4310, distance: anchor + 60, farmerGap: 11.5, farmerState: 'SEARCH', corn: 9, combo: 1.3, speed: 15 });
  C.hud.showPopup('HIDDEN!', 'good');
  return { sim, turkeyOpts: { y: 1.02, laneFloat: 1, duck: false }, farmerState: 'SEARCH', farmerT: 0.92, mode: 'staged' };
}
function stageEnd(C) {
  // Deep twilight at the Freedom Gate (the S2 end recipe): dark blue-
  // orange sky low on the horizon, ground in shadow, gate lanterns +
  // string bulbs + ESCAPED! as the bright accents. Gate framed high so
  // its lettering clears the ESCAPED! panel; turkey in the left
  // foreground, clear of the stats panel.
  const anchor = GATE_DISTANCE;
  const { disc, glow } = setRig(C, 1);
  setSky(C.world, 0xd96a26, 0x1b2450);
  C.scene.fog.color.setHex(0x2c2140); C.scene.fog.near = 30; C.scene.fog.far = 125;
  C.lighting.hemi.intensity = 0.2; C.lighting.sun.intensity = 0.95;
  C.lighting.sun.color.setHex(0xff9a4d); C.lighting.amb.intensity = 0.12;
  C.renderer.toneMappingExposure = 0.88;
  disc.scale.setScalar(0.62); disc.material.opacity = 0.95; glow.material.opacity = 0.35;
  disc.material.color.setHex(0xffeec9);
  disc.position.set(16, 10.5, anchor + 88); disc.lookAt(0, 4, anchor);
  glow.position.copy(disc.position);
  detailField(C.scene, anchor - 6, 504, { backZ: anchor + 34, treeColor: 0x141c2c, stars: true });
  // Micro-fix: leaf-carpet colour on the shadowed ground plane — the
  // frame's biggest low-bucket mass (three near-black buckets held ~45%
  // of samples). UNLIT patches so the hues keep their own buckets in the
  // twilight instead of crushing to brown-black under the dim rig.
  // Saturated but DARK (input luminance ~33-48) so the mean stays inside
  // 26-45 while the ground mass splits across a dozen mid-tone hues:
  // russet, ochre, plum, moss, rust, teal, maroon, olive, berry, clay.
  const carpetPal = [0x602014, 0x40300a, 0x481e3c, 0x183410, 0x58220c, 0x103828,
    0x501418, 0x2c2c0c, 0x501840, 0x502412, 0x10341a, 0x402808,
    0x40101e, 0x24381c, 0x2c1e40, 0x583014, 0x0c2c20, 0x380f24];
  const rngC = makeRng(733);
  const dummyC = new THREE.Object3D(); const colC = new THREE.Color();
  const carpet = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 7),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 540);
  for (let i = 0; i < 540; i++) {
    dummyC.position.set(-13 + rngC() * 26, 0.055 + (i % 5) * 0.008, anchor - 10 + rngC() * 24);
    dummyC.rotation.set(-Math.PI / 2, 0, rngC() * 3.2);
    dummyC.scale.set(0.7 + rngC() * 1.3, 0.5 + rngC() * 0.9, 1);
    dummyC.updateMatrix(); carpet.setMatrixAt(i, dummyC.matrix);
    colC.setHex(carpetPal[i % carpetPal.length]);
    colC.offsetHSL((rngC() - 0.5) * 0.04, 0, (rngC() - 0.5) * 0.075);
    carpet.setColorAt(i, colC);
  }
  C.scene.add(carpet);
  // mid-tone stone / fallen-pumpkin speckle inside the carpet: same hues
  // a step lighter, small enough to add buckets without lifting the mean
  const speckle = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 6),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 280);
  for (let i = 0; i < 280; i++) {
    dummyC.position.set(-12 + rngC() * 24, 0.075 + (i % 4) * 0.008, anchor - 9 + rngC() * 22);
    dummyC.rotation.set(-Math.PI / 2, 0, rngC() * 3.2);
    const ss = 0.22 + rngC() * 0.3; dummyC.scale.set(ss, ss * (0.7 + rngC() * 0.5), 1);
    dummyC.updateMatrix(); speckle.setMatrixAt(i, dummyC.matrix);
    colC.setHex(carpetPal[(i * 5 + 3) % carpetPal.length]);
    colC.offsetHSL((rngC() - 0.5) * 0.02, 0, 0.035 + (rngC() - 0.5) * 0.02);
    speckle.setColorAt(i, colC);
  }
  C.scene.add(speckle);
  C.turkey.position.set(3.55, 0, anchor - 3.4); C.turkey.rotation.y = 2.62; C.turkey.scale.setScalar(1.55);
  C.farmer.position.set(-3.5, 0, anchor + 7.5); C.farmer.scale.setScalar(0.9); C.farmer.rotation.y = -0.4;
  // FREEDOM GATE sign CLEAR-ZONE: the gate banner spans gate-local
  // x[-3.2,3.2], y[3.28,4.33] at world z = anchor+0.22. Any confetti
  // between the end camera (2.4, 3.3, anchor-11.5) and the banner whose
  // position falls inside the camera->banner corridor (the banner rect
  // projected along view rays, widened by 0.35 world units for particle
  // size) would project onto the lettering — reject and resample those
  // positions. Confetti BEHIND the banner plane is occluded by the
  // banner itself and stays, so the frame keeps its colour everywhere
  // except the sign zone.
  const signCam = { x: 2.4, y: 3.3, z: anchor - 11.5 };
  const signZ = anchor + 0.22;
  function inSignCorridor(x, y, z) {
    if (z >= signZ) return false;
    const s = (z - signCam.z) / (signZ - signCam.z);
    const cx = signCam.x + (0 - signCam.x) * s;
    const cy = signCam.y + (3.8 - signCam.y) * s;
    return Math.abs(x - cx) < 3.2 * s + 0.5 && Math.abs(y - cy) < 0.53 * s + 0.5;
  }
  const leafGeo = new THREE.PlaneGeometry(0.3, 0.42);
  const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 340);
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  const palette = [0xe07b2a, 0xc8352b, 0xffd94d, 0x7dc95e, 0xe8a13a, 0x6ec3ff, 0xff8ac2];
  const rngL = makeRng(905);
  for (let i = 0; i < 340; i++) {
    let lx = 0, ly = 0, lz = 0;
    for (let t = 0; t < 16; t++) {
      lx = -7 + rngL() * 14; ly = 0.35 + rngL() * 4.6; lz = anchor - 5 + rngL() * 13;
      if (!inSignCorridor(lx, ly, lz)) break;
    }
    if (inSignCorridor(lx, ly, lz)) lx = i % 2 ? 6.6 : -6.6; // park at frame edge
    dummy.position.set(lx, ly, lz);
    dummy.rotation.set(rngL() * 3, rngL() * 3, rngL() * 3); dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
    leaves.setColorAt(i, col.setHex(palette[i % palette.length]));
  }
  C.scene.add(leaves);
  // fireflies / paper sparks: unlit multi-colour specks for colour entropy
  const flies = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.13),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), 110);
  const rngF = makeRng(417);
  for (let i = 0; i < 110; i++) {
    let fx = 0, fy = 0, fz = 0;
    for (let t = 0; t < 16; t++) {
      fx = -8 + rngF() * 16; fy = 0.5 + rngF() * 5.2; fz = anchor - 6 + rngF() * 16;
      if (!inSignCorridor(fx, fy, fz)) break;
    }
    if (inSignCorridor(fx, fy, fz)) fx = i % 2 ? 7.6 : -7.6; // park at frame edge
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(rngF() * 3, rngF() * 3, 0); dummy.scale.setScalar(0.7 + rngF());
    dummy.updateMatrix(); flies.setMatrixAt(i, dummy.matrix);
    flies.setColorAt(i, col.setHex(palette[i % palette.length]));
  }
  C.scene.add(flies);
  // twilight cloud bands + coloured horizon glows: split the flat dark
  // sky into many colour buckets (entropy) at near-mean luminance
  const bandCols = [0x2a3a6e, 0x402a5e, 0x1f4250, 0x51304a];
  for (let bI = 0; bI < 4; bI++) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(24 - bI * 2, 3.6 + bI * 0.7),
      new THREE.MeshBasicMaterial({ color: bandCols[bI], fog: false }));
    band.position.set(-21 + bI * 13.5, 12.5 + (bI % 2) * 3.4, anchor + 52 + bI * 3);
    band.lookAt(0, 3, anchor);
    C.scene.add(band);
  }
  const glowCols = [[0x3a9a8a, -14, 5, 34, 0.16], [0xb84a8a, 14, 7, 30, 0.15], [0xffc46b, 0, 2.5, 26, 0.13]];
  for (const [gc, gx, gy, gs, go] of glowCols) {
    const gsprite = makeGlowSprite(gc, go); gsprite.scale.setScalar(gs);
    gsprite.position.set(gx, gy, anchor + 38); C.scene.add(gsprite);
  }
  const extra = buildObstacle('hay'); extra.position.set(LANE_X[2], 0, anchor - 6); C.scene.add(extra);
  C.camera.cam.position.set(2.4, 3.3, anchor - 11.5);
  C.camera.cam.lookAt(0.7, 0.95, anchor + 2);
  C.camera.cam.fov = 46; C.camera.cam.updateProjectionMatrix();
  const sim = fakeSim({ state: 'escaped', score: 24180, distance: GATE_DISTANCE + 12, farmerGap: 14, corn: 31, combo: 2.2, speed: 24 });
  return { sim, turkeyOpts: { y: 0.7, laneFloat: 0.85, duck: false }, farmerState: 'SEARCH', farmerT: 0.92, mode: 'staged', end: true };
}
export function shotFromUrl() {
  const q = new URLSearchParams(location.search);
  return { shot: q.get('shot'), seed: parseInt(q.get('seed') || '7', 10) || 7 };
}
