'use client';
import type * as THREE from 'three'; // types only — runtime three is dynamic-imported
import Image from 'next/image';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { CharacterPose, POSES, type Pose as FlatPose } from './Character';

export type NexusPose =
  | 'idle' | 'wave' | 'walk' | 'thinking' | 'inspect' | 'typing' | 'celebrate';

type Props = {
  pose: NexusPose;
  /** flat artwork shown as placeholder + fallback */
  fallbackPose?: FlatPose;
  className?: string;
  /** 1 = travelling right, -1 = left (world mode) */
  facing?: 1 | -1;
  /** live scroll-speed feed for the walk cycle (world mode) */
  speedRef?: MutableRefObject<number>;
  interactive?: boolean;
  hint?: string;
  label?: string;
};

const FLAT_FOR: Record<NexusPose, FlatPose> = {
  idle: 'side', wave: 'wave', walk: 'walk', thinking: 'confused',
  inspect: 'inspect', typing: 'keyboard', celebrate: 'shy',
};

/* Joint-space pose targets. Sign conventions (arm/leg hang along -Y):
   shoulder/elbow/hip rotation.x negative = swing forward,
   knee rotation.x positive = bend back,
   shoulder rotation.z positive = right arm out/up, negative = left arm out/up. */
type Joints = Record<string, number>;
const BASE: Joints = {
  shLx: 0.05, shLz: -0.16, shRx: 0.05, shRz: 0.16,
  elLx: -0.28, elRx: -0.28, wrLx: 0, wrRx: 0, wrLz: 0, wrRz: 0,
  hipLx: 0, hipRx: 0, hipLz: -0.07, hipRz: 0.07, kneeLx: 0.07, kneeRx: 0.07,
  torsoX: 0.02, torsoZ: 0, headX: 0, headZ: 0, rootY: 0, rootZ: 0,
};

function poseTarget(pose: NexusPose, t: number, walkPhase: number): Joints {
  const j: Joints = { ...BASE };
  // idle breathing always present
  const breathe = Math.sin(t * 1.7);
  j.rootY += breathe * 0.012;
  j.shLz += breathe * 0.02;
  j.shRz -= breathe * 0.02;
  j.torsoX += breathe * 0.012;

  switch (pose) {
    case 'wave': {
      j.shRz = 2.5; j.shRx = -0.25; j.elRx = -0.3;
      j.wrRz = Math.sin(t * 7.5) * 0.55;
      j.elRx += Math.sin(t * 7.5) * 0.14;
      j.shLx = -0.15; j.elLx = -0.55;
      j.headZ = 0.09; j.torsoZ = -0.04;
      j.rootY += Math.abs(Math.sin(t * 3.75)) * 0.03;
      break;
    }
    case 'walk': {
      const s = Math.sin(walkPhase);
      const c = Math.cos(walkPhase);
      j.hipLx = -s * 0.62; j.hipRx = s * 0.62;
      j.kneeLx = Math.max(0, -c) * 0.95 + 0.08;
      j.kneeRx = Math.max(0, c) * 0.95 + 0.08;
      j.shLx = s * 0.55; j.shRx = -s * 0.55;
      j.elLx = -0.55 - Math.max(0, s) * 0.3;
      j.elRx = -0.55 - Math.max(0, -s) * 0.3;
      j.rootY += Math.abs(Math.cos(walkPhase)) * 0.075;
      j.torsoX = 0.12; j.torsoZ = s * 0.045;
      j.headX = -0.06; j.headZ = -s * 0.03;
      break;
    }
    case 'thinking': {
      j.shRx = -0.5; j.shRz = 0.42; j.elRx = -2.35; j.wrRx = -0.4;
      j.shLx = -0.75; j.shLz = -0.55; j.elLx = -1.55;
      j.headZ = 0.16 + Math.sin(t * 0.9) * 0.03;
      j.headX = 0.2; j.torsoX = 0.08;
      j.hipLz = -0.1; j.hipRz = 0.05; j.kneeRx = 0.16;
      break;
    }
    case 'inspect': {
      j.shRx = -1.8 + Math.sin(t * 1.3) * 0.08; j.shRz = 0.3; j.elRx = -0.3;
      j.wrRx = -0.5 + Math.sin(t * 1.3) * 0.12;
      j.shLx = -0.45; j.elLx = -0.95;
      j.headX = -0.14; j.headZ = -0.06; j.torsoX = 0.07;
      break;
    }
    case 'typing': {
      const tap = Math.sin(t * 11);
      j.shLx = -0.88; j.shRx = -0.88;
      j.shLz = 0.14; j.shRz = -0.14;
      j.elLx = -0.72 + tap * 0.13;
      j.elRx = -0.72 - tap * 0.13;
      j.wrLx = -0.35 + tap * 0.22;
      j.wrRx = -0.35 - tap * 0.22;
      j.headX = 0.24; j.torsoX = 0.13;
      j.rootY += Math.abs(Math.sin(t * 5.5)) * 0.012;
      break;
    }
    case 'celebrate': {
      const w = Math.sin(t * 8);
      j.shLz = -2.55; j.shRz = 2.55;
      j.elLx = -0.35 + w * 0.18; j.elRx = -0.35 - w * 0.18;
      j.wrLz = w * 0.4; j.wrRz = -w * 0.4;
      j.headX = -0.12; j.torsoX = -0.04;
      j.hipLx = -0.35; j.hipRx = -0.2; j.kneeLx = 0.65; j.kneeRx = 0.5;
      break;
    }
    default:
      break;
  }
  return j;
}

export default function NexusCharacter3D({
  pose, fallbackPose, className = '', facing = 1, speedRef,
  interactive = true, hint, label = 'Interactive 3D NEXUS character — drag to rotate, tap to say hi',
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const poseRef = useRef(pose);
  const facingRef = useRef(facing);
  poseRef.current = pose;
  facingRef.current = facing;
  const flat = fallbackPose ?? FLAT_FOR[pose];

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup: (() => void) | null = null;

    // --- fallback gates: reduced motion, no WebGL, low-power device ---
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowPower =
      (navigator.hardwareConcurrency ?? 8) <= 2 ||
      (nav.deviceMemory ?? 8) <= 2 ||
      window.innerWidth < 340;
    let webgl = false;
    try {
      const probe = document.createElement('canvas');
      webgl = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
    } catch { webgl = false; }
    if (reduced || lowPower || !webgl) {
      setFallback(true);
      return;
    }

    (async () => {
      try {
        const [THREE, { buildNexus }, { RoomEnvironment }] = await Promise.all([
          import('three'),
          import('./nexus3d/model'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
        ]);
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        const dprCap = window.innerWidth < 820 ? 1.5 : 2;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = 'nexus3d-canvas';
        renderer.domElement.setAttribute('aria-hidden', 'true');
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        scene.environmentIntensity = 0.5;

        const camera = new THREE.PerspectiveCamera(30, 0.72, 0.1, 60);
        camera.position.set(0, 1.8, 7.7);
        camera.lookAt(0, 1.6, 0);

        /* studio lighting: warm key, aurora rim, crimson accent, cyan fill */
        const key = new THREE.DirectionalLight(0xfff1dd, 3.2);
        key.position.set(3.2, 5.2, 4.2);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -2.2; key.shadow.camera.right = 2.2;
        key.shadow.camera.top = 3.6; key.shadow.camera.bottom = -0.4;
        key.shadow.radius = 6;
        key.shadow.bias = -0.0004;
        scene.add(key);
        const rim = new THREE.DirectionalLight(0x39c95a, 2.4);
        rim.position.set(-4, 3.4, -3.6);
        scene.add(rim);
        const accent = new THREE.PointLight(0xa31c1b, 6, 9, 2);
        accent.position.set(3.4, 0.7, -2.2);
        scene.add(accent);
        const fill = new THREE.PointLight(0x35e0ff, 4.5, 10, 2);
        fill.position.set(-2.4, 1.6, 3.4);
        scene.add(fill);
        scene.add(new THREE.AmbientLight(0x2a3542, 0.7));

        const rig = buildNexus();
        scene.add(rig.root);

        // real shadow catcher (gradient disc in model adds contact softness)
        const catcher = new THREE.Mesh(
          new THREE.PlaneGeometry(5, 5),
          new THREE.ShadowMaterial({ opacity: 0.34 }),
        );
        catcher.rotation.x = -Math.PI / 2;
        catcher.position.y = 0.001;
        catcher.receiveShadow = true;
        scene.add(catcher);

        /* hologram props: magnifier (inspect) + keyboard (typing) */
        const holoMat = new THREE.MeshStandardMaterial({
          color: 0x06222b, emissive: 0x35e0ff, emissiveIntensity: 2,
          transparent: true, opacity: 0, roughness: 0.4, depthWrite: false,
        });
        const magnifier = new THREE.Group();
        const magRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 10, 40), holoMat);
        magnifier.add(magRing);
        const magGlass = new THREE.Mesh(
          new THREE.CircleGeometry(0.22, 32),
          new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
        );
        magnifier.add(magGlass);
        const magHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), holoMat);
        magHandle.position.set(0.16, -0.3, 0);
        magHandle.rotation.z = 0.6;
        magnifier.add(magHandle);
        magnifier.position.set(0, -0.42, 0.14);
        magnifier.rotation.x = -0.4;
        rig.wristR.add(magnifier);

        const kbCanvas = document.createElement('canvas');
        kbCanvas.width = 512; kbCanvas.height = 200;
        const kx = kbCanvas.getContext('2d')!;
        kx.strokeStyle = 'rgba(90,225,255,0.9)'; kx.lineWidth = 3;
        kx.strokeRect(6, 6, 500, 188);
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 12; col++) {
            kx.fillStyle = `rgba(53,224,255,${0.14 + ((row * 12 + col) % 5) * 0.09})`;
            kx.fillRect(22 + col * 40, 22 + row * 42, 30, 30);
          }
        }
        const kbTex = new THREE.CanvasTexture(kbCanvas);
        const kbMat = new THREE.MeshBasicMaterial({
          map: kbTex, transparent: true, opacity: 0,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
        });
        const keyboard = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.45), kbMat);
        keyboard.position.set(0, 0.28, 0.82);
        keyboard.rotation.x = -0.62;
        rig.torso.add(keyboard);

        /* ambient particles */
        const pCount = 90;
        const pPos = rig.particles.geometry.attributes.position as THREE.BufferAttribute;
        const pSeed = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) {
          pSeed[i * 3] = Math.random() * Math.PI * 2;
          pSeed[i * 3 + 1] = 0.55 + Math.random() * 0.95;
          pSeed[i * 3 + 2] = Math.random();
        }
        /* burst particles */
        const bCount = 70;
        const bPos = rig.burst.geometry.attributes.position as THREE.BufferAttribute;
        const bVel = new Float32Array(bCount * 3);
        let burstLife = 0;
        const fireBurst = () => {
          burstLife = 1;
          for (let i = 0; i < bCount; i++) {
            bPos.setXYZ(i, 0, 2.35, 0.3);
            const a = Math.random() * Math.PI * 2;
            const up = 0.6 + Math.random() * 1.7;
            const out = 0.35 + Math.random() * 1.15;
            bVel[i * 3] = Math.cos(a) * out;
            bVel[i * 3 + 1] = up;
            bVel[i * 3 + 2] = Math.sin(a) * out * 0.6 + 0.35;
          }
          bPos.needsUpdate = true;
        };

        /* interaction state */
        const look = { x: 0, y: 0, tx: 0, ty: 0 };
        const orbit = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0, dragging: false, lastDrag: -10 };
        let downAt = 0; let downX = 0; let downY = 0; let lastX = 0; let lastY = 0;
        let overrideUntil = 0; let heartsUntil = 0;
        let jumpY = 0; let jumpV = 0;
        const clockStart = performance.now();
        const now = () => (performance.now() - clockStart) / 1000;

        const onPointerDown = (e: PointerEvent) => {
          if (!interactive) return;
          orbit.dragging = true;
          downAt = performance.now(); downX = lastX = e.clientX; downY = lastY = e.clientY;
          orbit.vyaw = 0; orbit.vpitch = 0;
          host.setPointerCapture?.(e.pointerId);
        };
        const onPointerMove = (e: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          look.tx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
          look.ty = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
          if (!orbit.dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX; lastY = e.clientY;
          orbit.yaw = THREE.MathUtils.clamp(orbit.yaw + dx * 0.008, -1.15, 1.15);
          orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + dy * 0.004, -0.22, 0.42);
          orbit.vyaw = dx * 0.008;
          orbit.vpitch = dy * 0.004;
          orbit.lastDrag = now();
        };
        const onPointerUp = (e: PointerEvent) => {
          if (!orbit.dragging) return;
          orbit.dragging = false;
          orbit.lastDrag = now();
          const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
          if (dist < 9 && performance.now() - downAt < 380) {
            // tap: wave + jump + hearts + spark burst
            overrideUntil = now() + 1.9;
            heartsUntil = now() + 1.35;
            if (jumpY <= 0.001) jumpV = 2.9;
            fireBurst();
          }
        };
        const onPointerLeave = () => { look.tx = 0; look.ty = 0; };
        if (interactive) {
          host.addEventListener('pointerdown', onPointerDown);
          host.addEventListener('pointermove', onPointerMove);
          host.addEventListener('pointerup', onPointerUp);
          host.addEventListener('pointercancel', onPointerUp);
          host.addEventListener('pointerleave', onPointerLeave);
        }

        /* sizing + visibility */
        const resize = () => {
          const w = host.clientWidth || 200;
          const h = host.clientHeight || 280;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(host);
        let visible = true;
        const io = new IntersectionObserver(
          (entries) => { visible = entries[0]?.isIntersecting ?? true; },
          { threshold: 0.02 },
        );
        io.observe(host);
        const onVis = () => { /* loop checks document.hidden */ };
        document.addEventListener('visibilitychange', onVis);

        /* animation */
        const joints: Joints = { ...BASE };
        let walkPhase = 0;
        let blinkAt = 2.2;
        let raf = 0;
        let prev = performance.now();
        let firstFrame = true;

        const apply = (j: Joints) => {
          rig.shoulderL.rotation.set(j.shLx, 0, j.shLz);
          rig.shoulderR.rotation.set(j.shRx, 0, j.shRz);
          rig.elbowL.rotation.x = j.elLx;
          rig.elbowR.rotation.x = j.elRx;
          rig.wristL.rotation.set(j.wrLx, 0, j.wrLz);
          rig.wristR.rotation.set(j.wrRx, 0, j.wrRz);
          rig.hipL.rotation.set(j.hipLx, 0, j.hipLz);
          rig.hipR.rotation.set(j.hipRx, 0, j.hipRz);
          rig.kneeL.rotation.x = j.kneeLx;
          rig.kneeR.rotation.x = j.kneeRx;
          rig.torso.rotation.set(j.torsoX, 0, j.torsoZ);
          rig.root.rotation.z = j.rootZ;
        };

        const frame = () => {
          raf = requestAnimationFrame(frame);
          const tNow = performance.now();
          const dt = Math.min(0.05, (tNow - prev) / 1000);
          prev = tNow;
          if ((!visible || document.hidden) && !firstFrame) return;
          const t = now();

          const activePose: NexusPose = t < overrideUntil ? 'celebrate' : poseRef.current;
          const speed = THREE.MathUtils.clamp(speedRef?.current ?? 0.55, 0, 2.2);
          if (activePose === 'walk') walkPhase += dt * (4.2 + speed * 5.2);

          const target = poseTarget(activePose, t, walkPhase);
          const rate = activePose === 'walk' ? 16 : 7.5;
          const k = 1 - Math.exp(-dt * rate);
          for (const key of Object.keys(joints)) {
            joints[key] += (target[key] - joints[key]) * k;
          }
          apply(joints);

          // jump physics (celebrate hops; tap launches)
          if (activePose === 'celebrate' && jumpY <= 0.001 && jumpV <= 0) jumpV = 2.55;
          if (jumpV !== 0 || jumpY > 0) {
            jumpY += jumpV * dt;
            jumpV -= 7.6 * dt;
            if (jumpY <= 0) { jumpY = 0; jumpV = 0; }
          }
          rig.root.position.y = joints.rootY + jumpY;

          // facing + drag orbit with inertia, easing home after a pause
          if (!orbit.dragging) {
            orbit.yaw = THREE.MathUtils.clamp(orbit.yaw + orbit.vyaw, -1.15, 1.15);
            orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + orbit.vpitch, -0.22, 0.42);
            orbit.vyaw *= Math.exp(-dt * 3.2);
            orbit.vpitch *= Math.exp(-dt * 3.2);
            if (t - orbit.lastDrag > 2.6) {
              const home = 1 - Math.exp(-dt * 1.6);
              orbit.yaw += (0 - orbit.yaw) * home;
              orbit.pitch += (0 - orbit.pitch) * home;
            }
          }
          const baseYaw = activePose === 'walk' ? facingRef.current * 0.62 : facingRef.current === -1 ? -0.35 : 0.12;
          rig.root.rotation.y += ((baseYaw + orbit.yaw) - rig.root.rotation.y) * (1 - Math.exp(-dt * 6));
          rig.root.rotation.x = orbit.pitch * 0.55;

          // head + eyes follow pointer
          look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 5));
          look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 5));
          rig.head.rotation.y = look.x * 0.55;
          rig.head.rotation.x = joints.headX + look.y * 0.3;
          rig.head.rotation.z = joints.headZ - look.x * 0.06;
          const eyeShift = look.x * 0.045;
          rig.eyeL.position.x = -0.21 + eyeShift;
          rig.eyeR.position.x = 0.21 + eyeShift;

          // blink
          if (t > blinkAt) blinkAt = t + 2.3 + Math.random() * 2.4;
          const blinkPhase = blinkAt - t;
          const eyeScaleY = blinkPhase > 2.14 && blinkPhase < 2.3
            ? Math.max(0.1, Math.abs(blinkPhase - 2.22) / 0.08)
            : 1;
          const hearts = t < heartsUntil;
          rig.eyeL.scale.y = eyeScaleY;
          rig.eyeR.scale.y = eyeScaleY;
          rig.eyeL.visible = rig.eyeR.visible = !hearts;
          const glowPulse = 0.68 + Math.sin(t * 2.4) * 0.1;
          (rig.glowL.material as THREE.SpriteMaterial).opacity = hearts ? 0.15 : glowPulse;
          (rig.glowR.material as THREE.SpriteMaterial).opacity = hearts ? 0.15 : glowPulse;
          for (const heart of [rig.heartL, rig.heartR]) {
            const m = heart.material as THREE.SpriteMaterial;
            const targetScale = hearts ? 0.3 + Math.sin(t * 10) * 0.035 : 0.001;
            const s = heart.scale.x + (targetScale - heart.scale.x) * (1 - Math.exp(-dt * 14));
            heart.scale.set(s, s, 1);
            m.opacity += ((hearts ? 1 : 0) - m.opacity) * (1 - Math.exp(-dt * 12));
          }

          // hologram props fade per pose
          const magTarget = activePose === 'inspect' ? 0.95 : 0;
          holoMat.opacity += (magTarget - holoMat.opacity) * (1 - Math.exp(-dt * 8));
          (magGlass.material as THREE.MeshBasicMaterial).opacity = holoMat.opacity * 0.16;
          magnifier.visible = holoMat.opacity > 0.02;
          magnifier.rotation.z = Math.sin(t * 1.3) * 0.14;
          const kbTarget = activePose === 'typing' ? 0.9 : 0;
          kbMat.opacity += (kbTarget - kbMat.opacity) * (1 - Math.exp(-dt * 8));
          keyboard.visible = kbMat.opacity > 0.02;
          keyboard.position.y = 0.28 + Math.sin(t * 2.1) * 0.015;

          // rings + shards + ambient particles
          rig.rings.rotation.y = t * 0.45;
          rig.rings.children.forEach((child, i) => {
            if (child.userData.orbit !== undefined) {
              const a = child.userData.orbit + t * 0.8;
              child.position.x = Math.cos(a) * 0.92;
              child.position.z = Math.sin(a) * 0.66;
              child.position.y = 0.16 + Math.sin(t * 2 + i) * 0.07;
              child.rotation.y = t * 2 + i;
            }
          });
          for (let i = 0; i < pCount; i++) {
            const ang = pSeed[i * 3] + t * 0.14;
            const rad = pSeed[i * 3 + 1];
            const yy = ((pSeed[i * 3 + 2] + t * 0.045) % 1) * 3.1;
            pPos.setXYZ(i, Math.cos(ang) * rad, yy, Math.sin(ang) * rad * 0.7);
          }
          pPos.needsUpdate = true;

          // burst
          if (burstLife > 0) {
            burstLife = Math.max(0, burstLife - dt * 0.85);
            for (let i = 0; i < bCount; i++) {
              bVel[i * 3 + 1] -= 3.4 * dt;
              bPos.setXYZ(
                i,
                bPos.getX(i) + bVel[i * 3] * dt,
                Math.max(0.05, bPos.getY(i) + bVel[i * 3 + 1] * dt),
                bPos.getZ(i) + bVel[i * 3 + 2] * dt,
              );
            }
            bPos.needsUpdate = true;
          }
          (rig.burst.material as THREE.PointsMaterial).opacity = burstLife * 0.95;

          // gentle camera breathing / lean toward cursor
          camera.position.x = look.x * 0.22;
          camera.position.y = 1.8 - look.y * 0.14;
          camera.lookAt(0, 1.6, 0);

          renderer.render(scene, camera);
          if (firstFrame) {
            firstFrame = false;
            if (!disposed) setReady(true);
          }
        };
        raf = requestAnimationFrame(frame);

        cleanup = () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          io.disconnect();
          document.removeEventListener('visibilitychange', onVis);
          if (interactive) {
            host.removeEventListener('pointerdown', onPointerDown);
            host.removeEventListener('pointermove', onPointerMove);
            host.removeEventListener('pointerup', onPointerUp);
            host.removeEventListener('pointercancel', onPointerUp);
            host.removeEventListener('pointerleave', onPointerLeave);
          }
          rig.disposables.forEach((d) => d.dispose());
          holoMat.dispose(); kbMat.dispose(); kbTex.dispose();
          magRing.geometry.dispose(); magGlass.geometry.dispose(); magHandle.geometry.dispose();
          (magGlass.material as THREE.Material).dispose();
          keyboard.geometry.dispose();
          catcher.geometry.dispose();
          (catcher.material as THREE.Material).dispose();
          envTex.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
        if (disposed) cleanup();
      } catch {
        if (!disposed) setFallback(true);
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
    // scene is built once; pose/facing flow through refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fallback) {
    return <CharacterPose pose={flat} className={className} sizes="(max-width: 820px) 40vw, 240px" />;
  }

  return (
    <div
      ref={hostRef}
      className={`nexus3d ${ready ? 'ready' : ''} ${className}`}
      role="img"
      aria-label={label}
      title={interactive ? 'Drag to rotate · tap NEXUS' : undefined}
    >
      {!ready && (
        <Image
          className="nexus3d-placeholder"
          src={POSES[flat].src}
          alt=""
          width={POSES[flat].w}
          height={POSES[flat].h}
          sizes="(max-width: 820px) 40vw, 240px"
          priority={flat === 'wave'}
        />
      )}
      {hint && <span className="nexus3d-hint mono">{hint}</span>}
    </div>
  );
}
