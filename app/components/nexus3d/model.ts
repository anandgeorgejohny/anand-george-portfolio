/* Procedural 3D NEXUS / DigiNexAI character, built from primitives.
   Reference: chibi robot — glossy black finned helmet, headphone ear cups,
   dark visor with glowing cyan crescent eyes, black hoodie with glowing N
   emblem, cargo pants, chunky sneakers, backpack.
   This module is only ever loaded via dynamic import (three stays out of
   the initial bundle). */
import * as THREE from 'three';

export interface NexusRig {
  root: THREE.Group;          // whole character (yaw / jump / bob applied here)
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  heartL: THREE.Sprite;
  heartR: THREE.Sprite;
  glowL: THREE.Sprite;
  glowR: THREE.Sprite;
  shoulderL: THREE.Group;
  shoulderR: THREE.Group;
  elbowL: THREE.Group;
  elbowR: THREE.Group;
  wristL: THREE.Group;
  wristR: THREE.Group;
  hipL: THREE.Group;
  hipR: THREE.Group;
  kneeL: THREE.Group;
  kneeR: THREE.Group;
  rings: THREE.Group;         // hologram rings at feet
  particles: THREE.Points;
  burst: THREE.Points;
  disposables: { dispose: () => void }[];
}

const CYAN = 0x35e0ff;
const AURORA = 0x39c95a;
const CRIMSON = 0xa31c1b;

/* ---------- canvas textures ---------- */
function nEmblemTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.clearRect(0, 0, 256, 256);
  // plate
  x.fillStyle = 'rgba(10,16,20,0.92)';
  x.strokeStyle = 'rgba(120,230,255,0.95)';
  x.lineWidth = 7;
  const r = 34;
  x.beginPath();
  x.roundRect(28, 28, 200, 200, r);
  x.fill(); x.stroke();
  x.strokeStyle = 'rgba(120,230,255,0.35)';
  x.lineWidth = 3;
  x.beginPath(); x.roundRect(44, 44, 168, 168, 24); x.stroke();
  // geometric N
  x.strokeStyle = '#c9f6ff';
  x.lineWidth = 26;
  x.lineCap = 'square';
  x.shadowColor = '#35e0ff'; x.shadowBlur = 18;
  x.beginPath();
  x.moveTo(82, 182); x.lineTo(82, 74); x.lineTo(174, 182); x.lineTo(174, 74);
  x.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function glowTexture(inner = 'rgba(140,240,255,1)', outer = 'rgba(53,224,255,0)'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, 'rgba(53,224,255,0.55)');
  g.addColorStop(1, outer);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function heartTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  x.fillStyle = '#ff7ab8';
  x.shadowColor = '#ff4d9d'; x.shadowBlur = 16;
  x.beginPath();
  x.moveTo(64, 108);
  x.bezierCurveTo(8, 66, 22, 18, 50, 22);
  x.bezierCurveTo(60, 24, 64, 32, 64, 40);
  x.bezierCurveTo(64, 32, 68, 24, 78, 22);
  x.bezierCurveTo(106, 18, 120, 66, 64, 108);
  x.fill();
  return new THREE.CanvasTexture(c);
}

function shadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 126);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.34)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- helpers ---------- */
function roundedBox(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  // cheap rounded box: scaled sphere-ish via BoxGeometry + bevel look from materials;
  // use a subdivided box displaced toward sphere for soft corners
  const geo = new THREE.BoxGeometry(w, h, d, 4, 4, 4);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const half = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const clamped = new THREE.Vector3(
      THREE.MathUtils.clamp(v.x, -half.x, half.x),
      THREE.MathUtils.clamp(v.y, -half.y, half.y),
      THREE.MathUtils.clamp(v.z, -half.z, half.z),
    );
    const dir = v.clone().sub(clamped);
    if (dir.lengthSq() > 0) {
      dir.normalize().multiplyScalar(r);
      v.copy(clamped).add(dir);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildNexus(): NexusRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(t: T): T => { disposables.push(t); return t; };

  /* materials */
  const helmetMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x14181d, roughness: 0.32, metalness: 0.55,
    clearcoat: 1, clearcoatRoughness: 0.22, envMapIntensity: 1.15,
  }));
  const armorMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x1b2129, roughness: 0.42, metalness: 0.6,
    clearcoat: 0.7, clearcoatRoughness: 0.35, envMapIntensity: 0.9,
  }));
  const visorMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x05090d, roughness: 0.08, metalness: 0.2,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.6,
  }));
  const fabricMat = track(new THREE.MeshStandardMaterial({
    color: 0x17181a, roughness: 0.94, metalness: 0.02, envMapIntensity: 0.35,
  }));
  const fabricDark = track(new THREE.MeshStandardMaterial({
    color: 0x101114, roughness: 0.97, metalness: 0.02, envMapIntensity: 0.3,
  }));
  const rubberMat = track(new THREE.MeshStandardMaterial({
    color: 0x0c0d0f, roughness: 0.85, metalness: 0.05,
  }));
  const soleMat = track(new THREE.MeshStandardMaterial({
    color: 0xd8d5cc, roughness: 0.6, metalness: 0.05,
  }));
  const metalMat = track(new THREE.MeshStandardMaterial({
    color: 0x8b95a1, roughness: 0.3, metalness: 0.95, envMapIntensity: 1.2,
  }));
  const eyeMat = track(new THREE.MeshStandardMaterial({
    color: 0x06222b, emissive: CYAN, emissiveIntensity: 3.4, roughness: 0.4,
  }));
  const cyanStripMat = track(new THREE.MeshStandardMaterial({
    color: 0x06222b, emissive: CYAN, emissiveIntensity: 2.2, roughness: 0.4,
  }));
  const greenStripMat = track(new THREE.MeshStandardMaterial({
    color: 0x0a2412, emissive: AURORA, emissiveIntensity: 1.6, roughness: 0.4,
  }));

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    track(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = false;
    return m;
  };

  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 1.02;
  root.add(hips);

  /* ---------- legs ---------- */
  const buildLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(0.21 * side, 0.02, 0);
    hips.add(hip);
    // baggy cargo thigh
    const thigh = mesh(new THREE.CapsuleGeometry(0.175, 0.3, 6, 14), fabricDark, 0, -0.24, 0);
    thigh.scale.set(1, 1, 0.92);
    hip.add(thigh);
    // cargo pocket + flap
    const pocket = mesh(roundedBox(0.1, 0.24, 0.24, 0.035), fabricMat, 0.17 * side, -0.3, 0.01);
    hip.add(pocket);
    const flap = mesh(roundedBox(0.11, 0.08, 0.25, 0.03), armorMat, 0.175 * side, -0.17, 0.01);
    hip.add(flap);
    // strap
    const strap = mesh(new THREE.TorusGeometry(0.185, 0.028, 8, 24), rubberMat, 0, -0.42, 0);
    strap.rotation.x = Math.PI / 2;
    strap.scale.set(1, 0.92, 1);
    hip.add(strap);

    const knee = new THREE.Group();
    knee.position.y = -0.48;
    hip.add(knee);
    // knee pad
    const pad = mesh(new THREE.SphereGeometry(0.155, 20, 14), armorMat, 0, -0.02, 0.11);
    pad.scale.set(1.05, 1.18, 0.6);
    knee.add(pad);
    const shin = mesh(new THREE.CapsuleGeometry(0.145, 0.26, 6, 14), fabricDark, 0, -0.22, 0);
    knee.add(shin);
    // cuff
    const cuff = mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.1, 18), fabricMat, 0, -0.42, 0);
    knee.add(cuff);
    // chunky sneaker
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.52, 0.05);
    knee.add(shoe);
    const sole = mesh(roundedBox(0.24, 0.09, 0.46, 0.04), soleMat, 0, -0.045, 0.03);
    shoe.add(sole);
    const soleStripe = mesh(roundedBox(0.245, 0.03, 0.46, 0.012), greenStripMat, 0, -0.075, 0.03);
    shoe.add(soleStripe);
    const upper = mesh(roundedBox(0.22, 0.17, 0.42, 0.07), rubberMat, 0, 0.06, 0.02);
    shoe.add(upper);
    const toe = mesh(new THREE.SphereGeometry(0.115, 18, 12), armorMat, 0, 0.03, 0.21);
    toe.scale.set(0.95, 0.7, 1);
    shoe.add(toe);
    const collar = mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.13, 16), fabricMat, 0, 0.16, -0.05);
    shoe.add(collar);
    // laces
    for (let i = 0; i < 3; i++) {
      const lace = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 6), soleMat, 0, 0.12 - i * 0.035, 0.1 + i * 0.055);
      lace.rotation.z = Math.PI / 2;
      lace.rotation.y = i % 2 ? 0.35 : -0.35;
      shoe.add(lace);
    }
    return { hip, knee };
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // pelvis / belt
  const pelvis = mesh(roundedBox(0.56, 0.3, 0.42, 0.1), fabricDark, 0, 0.08, 0);
  hips.add(pelvis);
  const belt = mesh(roundedBox(0.58, 0.11, 0.44, 0.045), rubberMat, 0, 0.2, 0);
  hips.add(belt);
  const buckle = mesh(roundedBox(0.16, 0.09, 0.04, 0.015), metalMat, 0, 0.2, 0.22);
  hips.add(buckle);

  /* ---------- torso (hoodie) ---------- */
  const torso = new THREE.Group();
  torso.position.y = 0.22;
  hips.add(torso);
  const chest = mesh(new THREE.CapsuleGeometry(0.42, 0.42, 8, 22), fabricMat, 0, 0.34, 0);
  chest.scale.set(1.08, 1, 0.82);
  torso.add(chest);
  // ribbed hem
  const hem = mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.13, 24), fabricDark, 0, 0.02, 0);
  hem.scale.set(1.05, 1, 0.8);
  torso.add(hem);
  // zipper
  const zip = mesh(new THREE.BoxGeometry(0.035, 0.66, 0.02), metalMat, 0, 0.36, 0.345);
  torso.add(zip);
  const zipPull = mesh(roundedBox(0.05, 0.1, 0.025, 0.01), metalMat, 0.02, 0.08, 0.36);
  torso.add(zipPull);
  // kangaroo pockets
  for (const s of [-1, 1]) {
    const pk = mesh(roundedBox(0.24, 0.2, 0.07, 0.03), fabricDark, 0.22 * s, 0.14, 0.29);
    pk.rotation.z = -0.18 * s;
    pk.rotation.y = 0.25 * s;
    torso.add(pk);
  }
  // drawstrings
  for (const s of [-1, 1]) {
    const ds = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.3, 6), soleMat, 0.13 * s, 0.52, 0.35);
    ds.rotation.z = 0.16 * s;
    torso.add(ds);
    const tip = mesh(new THREE.CapsuleGeometry(0.025, 0.04, 4, 8), metalMat, 0.155 * s, 0.36, 0.36);
    torso.add(tip);
  }
  // hood resting behind neck
  const hood = mesh(new THREE.TorusGeometry(0.33, 0.15, 12, 24), fabricDark, 0, 0.74, -0.15);
  hood.rotation.x = Math.PI / 2.4;
  hood.scale.set(1.2, 1.05, 1);
  torso.add(hood);
  // chest armor plate under open hoodie
  const plate = mesh(roundedBox(0.47, 0.52, 0.1, 0.05), armorMat, 0, 0.42, 0.3);
  plate.rotation.x = -0.06;
  torso.add(plate);
  // glowing N emblem
  const emblemTex = track(nEmblemTexture());
  const emblemMat = track(new THREE.MeshStandardMaterial({
    map: emblemTex, transparent: true, emissive: 0xffffff, emissiveMap: emblemTex,
    emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.3,
  }));
  const emblem = new THREE.Mesh(track(new THREE.PlaneGeometry(0.43, 0.43)), emblemMat);
  emblem.position.set(0, 0.44, 0.362);
  emblem.rotation.x = -0.06;
  torso.add(emblem);
  // small N on left chest of hoodie
  const emblemSmall = new THREE.Mesh(track(new THREE.PlaneGeometry(0.11, 0.11)), emblemMat);
  emblemSmall.position.set(0.3, 0.56, 0.315);
  emblemSmall.rotation.y = 0.5;
  torso.add(emblemSmall);

  /* ---------- backpack ---------- */
  const pack = new THREE.Group();
  pack.position.set(0, 0.38, -0.42);
  torso.add(pack);
  const packBody = mesh(roundedBox(0.58, 0.72, 0.3, 0.1), fabricDark, 0, 0, 0);
  pack.add(packBody);
  const packPocket = mesh(roundedBox(0.42, 0.34, 0.1, 0.05), fabricMat, 0, -0.12, -0.17);
  pack.add(packPocket);
  const packStrip = mesh(new THREE.BoxGeometry(0.44, 0.035, 0.02), cyanStripMat, 0, 0.18, -0.16);
  pack.add(packStrip);
  const packEmblem = new THREE.Mesh(track(new THREE.PlaneGeometry(0.2, 0.2)), emblemMat);
  packEmblem.position.set(0, -0.12, -0.225);
  packEmblem.rotation.y = Math.PI;
  pack.add(packEmblem);
  for (const s of [-1, 1]) {
    const strapTop = mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 20, Math.PI), rubberMat, 0.3 * s, 0.62, -0.08);
    strapTop.rotation.y = Math.PI / 2;
    strapTop.rotation.z = 0.25;
    torso.add(strapTop);
  }

  /* ---------- arms ---------- */
  const buildArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.47 * side, 0.62, 0);
    torso.add(shoulder);
    const padBall = mesh(new THREE.SphereGeometry(0.19, 20, 14), fabricMat, 0.03 * side, 0.02, 0);
    shoulder.add(padBall);
    const upper = mesh(new THREE.CapsuleGeometry(0.135, 0.26, 6, 14), fabricMat, 0.02 * side, -0.22, 0);
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.set(0.03 * side, -0.44, 0);
    shoulder.add(elbow);
    const elbowPad = mesh(new THREE.SphereGeometry(0.11, 16, 12), armorMat, 0, 0, -0.05);
    elbow.add(elbowPad);
    const fore = mesh(new THREE.CapsuleGeometry(0.115, 0.24, 6, 14), fabricDark, 0, -0.2, 0);
    elbow.add(fore);
    const cuffRing = mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), cyanStripMat, 0, -0.36, 0);
    cuffRing.rotation.x = Math.PI / 2;
    elbow.add(cuffRing);
    const wrist = new THREE.Group();
    wrist.position.y = -0.42;
    elbow.add(wrist);
    // articulated robot hand: palm + fingers
    const palm = mesh(roundedBox(0.16, 0.17, 0.07, 0.03), armorMat, 0, -0.08, 0);
    wrist.add(palm);
    const knuckle = mesh(roundedBox(0.17, 0.05, 0.08, 0.02), metalMat, 0, -0.17, 0);
    wrist.add(knuckle);
    for (let i = 0; i < 4; i++) {
      const fx = -0.06 + i * 0.04;
      const finger = new THREE.Group();
      finger.position.set(fx, -0.19, 0);
      wrist.add(finger);
      const seg1 = mesh(new THREE.CapsuleGeometry(0.017, 0.05, 4, 8), armorMat, 0, -0.04, 0);
      finger.add(seg1);
      const seg2 = mesh(new THREE.CapsuleGeometry(0.015, 0.04, 4, 8), metalMat, 0, -0.105, 0.012);
      seg2.rotation.x = 0.35;
      finger.add(seg2);
      finger.rotation.x = 0.28; // relaxed curl
    }
    const thumb = mesh(new THREE.CapsuleGeometry(0.02, 0.07, 4, 8), armorMat, -0.1 * side, -0.1, 0.03);
    thumb.rotation.z = 0.7 * side;
    wrist.add(thumb);
    return { shoulder, elbow, wrist };
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);

  /* ---------- head / helmet ---------- */
  const head = new THREE.Group();
  head.position.y = 0.84;
  head.scale.setScalar(1.1); // larger chibi head proportion, like the reference
  torso.add(head);
  const neck = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 16), armorMat, 0, -0.08, 0);
  head.add(neck);
  const neckGlow = mesh(new THREE.TorusGeometry(0.17, 0.02, 8, 24), cyanStripMat, 0, -0.02, 0);
  neckGlow.rotation.x = Math.PI / 2;
  head.add(neckGlow);

  const helmet = mesh(new THREE.SphereGeometry(0.62, 40, 30), helmetMat, 0, 0.42, 0);
  helmet.scale.set(1, 0.94, 0.96);
  head.add(helmet);
  // jaw / chin guard
  const jaw = mesh(new THREE.SphereGeometry(0.5, 32, 20), armorMat, 0, 0.1, 0.1);
  jaw.scale.set(0.92, 0.62, 0.88);
  head.add(jaw);
  // crown ridge
  const ridge = mesh(new THREE.TorusGeometry(0.6, 0.035, 8, 40, Math.PI * 0.9), armorMat, 0, 0.44, 0);
  ridge.rotation.z = Math.PI * 0.05;
  ridge.rotation.y = Math.PI / 2;
  ridge.scale.set(1, 1, 0.96);
  head.add(ridge);

  // visor: partial sphere shell across the face
  const visor = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.585, 40, 24, Math.PI * 0.5 - 0.98, 1.96, Math.PI * 0.34, Math.PI * 0.34)),
    visorMat,
  );
  visor.position.set(0, 0.42, 0.035);
  visor.scale.set(1, 0.94, 0.96);
  head.add(visor);
  // visor brow line (cyan circuit)
  const brow = mesh(new THREE.TorusGeometry(0.56, 0.012, 6, 40, 1.7), cyanStripMat, 0, 0.62, 0.1);
  brow.rotation.x = Math.PI / 2.25;
  brow.rotation.z = Math.PI / 2 - 0.85;
  head.add(brow);

  // crescent eyes (happy arc like the reference)
  const eyeGeo = track(new THREE.TorusGeometry(0.128, 0.043, 12, 28, Math.PI * 0.95));
  const mkEye = (side: 1 | -1) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(0.23 * side, 0.42, 0.545);
    eye.rotation.z = Math.PI * 0.04;
    eye.rotation.y = 0.32 * side;
    head.add(eye);
    return eye;
  };
  const eyeL = mkEye(-1);
  const eyeR = mkEye(1);

  const glowTex = track(glowTexture());
  const mkGlow = (side: 1 | -1) => {
    const mat = track(new THREE.SpriteMaterial({
      map: glowTex, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    const s = new THREE.Sprite(mat);
    s.position.set(0.23 * side, 0.46, 0.58);
    s.scale.set(0.6, 0.45, 1);
    head.add(s);
    return s;
  };
  const glowL = mkGlow(-1);
  const glowR = mkGlow(1);

  const heartTex = track(heartTexture());
  const mkHeart = (side: 1 | -1) => {
    const mat = track(new THREE.SpriteMaterial({
      map: heartTex, transparent: true, opacity: 0, depthWrite: false,
    }));
    const s = new THREE.Sprite(mat);
    s.position.set(0.23 * side, 0.46, 0.6);
    s.scale.set(0.001, 0.001, 1);
    head.add(s);
    return s;
  };
  const heartL = mkHeart(-1);
  const heartR = mkHeart(1);

  // forehead N badge
  const forehead = new THREE.Mesh(track(new THREE.PlaneGeometry(0.2, 0.2)), emblemMat);
  forehead.position.set(0, 0.82, 0.5);
  forehead.rotation.x = -0.42;
  head.add(forehead);

  // fin ears (bat-like blades) via extruded shape
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(0.04, 0.55, 0.15, 0.95);
  finShape.quadraticCurveTo(0.21, 0.52, 0.31, 0.06);
  finShape.quadraticCurveTo(0.14, -0.04, 0, 0);
  const finGeo = track(new THREE.ExtrudeGeometry(finShape, {
    depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2,
  }));
  for (const s of [-1, 1]) {
    const fin = new THREE.Mesh(finGeo, helmetMat);
    fin.castShadow = true;
    fin.position.set(0.42 * s, 0.72, -0.06);
    fin.rotation.z = -0.34 * s;
    fin.rotation.y = 0.5 * s;
    if (s < 0) fin.scale.x = -1;
    head.add(fin);
    const finEdge = mesh(new THREE.BoxGeometry(0.02, 0.7, 0.02), cyanStripMat, 0.57 * s, 1.14, -0.02);
    finEdge.rotation.z = -0.3 * s;
    head.add(finEdge);
  }

  // headphones: band + ear cups with cyan rings
  const band = mesh(new THREE.TorusGeometry(0.67, 0.06, 10, 40, Math.PI), armorMat, 0, 0.46, 0);
  band.scale.set(1, 1.02, 1);
  head.add(band);
  for (const s of [-1, 1]) {
    const cup = mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.18, 28), helmetMat, 0.66 * s, 0.42, 0);
    cup.rotation.z = Math.PI / 2;
    head.add(cup);
    const cushion = mesh(new THREE.TorusGeometry(0.18, 0.05, 10, 28), rubberMat, 0.6 * s, 0.42, 0);
    cushion.rotation.y = Math.PI / 2;
    head.add(cushion);
    const ring = mesh(new THREE.TorusGeometry(0.218, 0.02, 8, 32), cyanStripMat, 0.748 * s, 0.42, 0);
    ring.rotation.y = Math.PI / 2;
    head.add(ring);
    const hub = mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), metalMat, 0.755 * s, 0.42, 0);
    hub.rotation.z = Math.PI / 2;
    head.add(hub);
  }
  // mic boom
  const micArm = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), armorMat, 0.55, 0.18, 0.28);
  micArm.rotation.z = 1.15;
  micArm.rotation.x = -0.5;
  head.add(micArm);
  const micTip = mesh(new THREE.CapsuleGeometry(0.035, 0.05, 4, 10), rubberMat, 0.38, 0.1, 0.42);
  micTip.rotation.z = 1.2;
  head.add(micTip);
  const micGlow = mesh(new THREE.SphereGeometry(0.018, 10, 8), cyanStripMat, 0.35, 0.09, 0.45);
  head.add(micGlow);

  /* ---------- ground: soft shadow disc + hologram rings + particles ---------- */
  const shadowTex = track(shadowTexture());
  const shadowMat = track(new THREE.MeshBasicMaterial({
    map: shadowTex, transparent: true, depthWrite: false,
  }));
  const shadowDisc = new THREE.Mesh(track(new THREE.PlaneGeometry(2.3, 1.5)), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.005;
  root.add(shadowDisc);

  const rings = new THREE.Group();
  rings.position.y = 0.02;
  root.add(rings);
  const ringDefs = [
    { r: 0.78, tube: 0.012, mat: cyanStripMat, tilt: 0 },
    { r: 0.95, tube: 0.008, mat: greenStripMat, tilt: 0.06 },
    { r: 0.62, tube: 0.007, mat: cyanStripMat, tilt: -0.05 },
  ];
  for (const d of ringDefs) {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(d.r, d.tube, 8, 72)), d.mat);
    ring.rotation.x = Math.PI / 2 + d.tilt;
    ring.scale.set(1, 0.72, 1);
    rings.add(ring);
  }
  // orbiting hologram shards
  for (let i = 0; i < 5; i++) {
    const shard = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.045)),
      i % 2 ? greenStripMat : cyanStripMat,
    );
    const a = (i / 5) * Math.PI * 2;
    shard.position.set(Math.cos(a) * 0.92, 0.12 + (i % 3) * 0.1, Math.sin(a) * 0.66);
    shard.userData.orbit = a;
    rings.add(shard);
  }

  const mkPoints = (count: number, color: number, size: number, opacity: number) => {
    const geo = track(new THREE.BufferGeometry());
    const arr = new Float32Array(count * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const mat = track(new THREE.PointsMaterial({
      color, size, transparent: true, opacity, map: glowTex,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    }));
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return pts;
  };
  const particles = mkPoints(90, CYAN, 0.045, 0.55);
  root.add(particles);
  const burst = mkPoints(70, 0xffb3d9, 0.07, 0);
  root.add(burst);

  // crimson accent chip on shoulder (brand signal colour, used sparingly)
  const chip = mesh(roundedBox(0.09, 0.05, 0.03, 0.012),
    track(new THREE.MeshStandardMaterial({ color: 0x2a0505, emissive: CRIMSON, emissiveIntensity: 1.1, roughness: 0.4 })),
    -0.52, 0.72, 0.12);
  torso.add(chip);

  return {
    root, hips, torso, head, eyeL, eyeR, heartL, heartR, glowL, glowR,
    shoulderL: armL.shoulder, shoulderR: armR.shoulder,
    elbowL: armL.elbow, elbowR: armR.elbow,
    wristL: armL.wrist, wristR: armR.wrist,
    hipL: legL.hip, hipR: legR.hip, kneeL: legL.knee, kneeR: legR.knee,
    rings, particles, burst, disposables,
  };
}
