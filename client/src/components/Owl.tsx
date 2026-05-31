import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { HeadPose } from "../hooks/useFaceTracking";

interface Props {
  pose: HeadPose;
  focusScore: number;
  idle: boolean;
}

export default function Owl({ pose, focusScore, idle }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ pose, focusScore, idle });
  stateRef.current = { pose, focusScore, idle };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const W = mount.clientWidth || 360;
    const H = mount.clientHeight || 360;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
    camera.position.set(0, 0.1, 2.6);

    // Ambient & Point lights
    scene.add(new THREE.AmbientLight(0xfff0f8, 1.0));

    const key = new THREE.PointLight(0xffffff, 1.6, 12);
    key.position.set(1.5, 2, 2.5);
    scene.add(key);

    const fill = new THREE.PointLight(0xffb0d0, 0.7, 10);
    fill.position.set(-2, -1, 1.5);
    scene.add(fill);

    // ── Materials ──────────────────────────────────────
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf088b8, // pink
      roughness: 0.45,
      metalness: 0.05,
    });
    const chestMat = new THREE.MeshStandardMaterial({
      color: 0xffd4e8, // light pink-cream
      roughness: 0.5,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: 0x0f1322, // Solid dark iris
      roughness: 0.3,
    });
    const catchlightMat = new THREE.MeshBasicMaterial({
      color: 0xffffff, // Unlit pure white reflection dot
    });
    const beakMat = new THREE.MeshStandardMaterial({
      color: 0xff9f43,
      roughness: 0.4,
    });
    const glassesMat = new THREE.MeshStandardMaterial({
      color: 0xffcc44, // gold glasses
      roughness: 0.15,
      metalness: 0.9,
    });

    // ── Geometry helpers ───────────────────────────────
    const sphere = (r: number, w = 16, h = 12) =>
      new THREE.SphereGeometry(r, w, h);
    const cone = (r: number, ht: number, s = 8) =>
      new THREE.ConeGeometry(r, ht, s);
    const box = (w: number, h: number, d: number) =>
      new THREE.BoxGeometry(w, h, d);
    const torus = (r: number, tube: number, rs = 10, ts = 32) =>
      new THREE.TorusGeometry(r, tube, rs, ts);

    // ── Body ───────────────────────────────────────────
    const body = new THREE.Mesh(sphere(0.38), bodyMat);
    body.scale.set(1, 1.35, 0.9);
    body.position.y = -0.42;

    const chest = new THREE.Mesh(sphere(0.28), chestMat);
    chest.scale.set(0.9, 1.5, 0.5);
    chest.position.set(0, -0.25, 0.22);

    // ── Wings ──────────────────────────────────────────
    const makeWing = (side: number) => {
      const g = new THREE.BufferGeometry();
      const v = new Float32Array([
        0,
        0,
        0,
        side * 0.55,
        0.1,
        -0.05,
        side * 0.45,
        -0.55,
        0.05,
        0,
        0,
        0,
        side * 0.45,
        -0.55,
        0.05,
        0,
        -0.6,
        0.05,
      ]);
      g.setAttribute("position", new THREE.BufferAttribute(v, 3));
      g.computeVertexNormals();
      const w = new THREE.Mesh(g, bodyMat);
      w.position.set(side * 0.32, -0.25, 0);
      return w;
    };

    // ── Head group ─────────────────────────────────────
    const headGroup = new THREE.Group();
    const head = new THREE.Mesh(sphere(0.42, 20, 16), bodyMat);

    const stripe = new THREE.Mesh(sphere(0.35), chestMat);
    stripe.scale.set(0.8, 0.6, 0.4);
    stripe.position.set(0, 0.1, 0.28);

    // ── Eye Setup (Only Dark Iris + Reflection) ────────
    const makeEye = (side: number) => {
      // Shrunk radius by 30% (from 0.085 down to 0.06)
      const iris = new THREE.Mesh(sphere(0.06), irisMat);
      iris.position.set(side * 0.19, 0.08, 0.405);

      // Adjusted catchlight point radius to scale with the new iris size
      const hl = new THREE.Mesh(sphere(0.018), catchlightMat);
      hl.position.set(
        iris.position.x + 0.016,
        iris.position.y + 0.016,
        iris.position.z + 0.018,
      );

      return { iris, hl };
    };

    const leftEye = makeEye(-1);
    const rightEye = makeEye(1);

    // Beak
    const beak = new THREE.Mesh(cone(0.07, 0.14, 6), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.02, 0.46);

    // Ear tufts
    const makeTuft = (side: number) => {
      const t = new THREE.Mesh(cone(0.08, 0.22, 5), bodyMat);
      t.position.set(side * 0.22, 0.47, 0.08);
      t.rotation.z = side * -0.3;
      t.rotation.x = -0.15;
      return t;
    };

    // Raised Eyebrows (Bumped Y up to 0.26 to sit perfectly clear of the glasses)
    const makeBrow = (side: number) => {
      const b = new THREE.Mesh(box(0.18, 0.04, 0.05), bodyMat);
      b.position.set(side * 0.19, 0.26, 0.41);
      b.rotation.z = -side * 0.12;
      return b;
    };

    // Gold glasses (Moved out along the Z axis to 0.44 so they don't clip into the head)
    const makeLens = (side: number) => {
      const ring = new THREE.Mesh(torus(0.155, 0.016), glassesMat);
      ring.position.set(side * 0.19, 0.08, 0.44);
      return ring;
    };
    const bridge = new THREE.Mesh(box(0.08, 0.016, 0.016), glassesMat);
    bridge.position.set(0, 0.08, 0.44);

    headGroup.add(
      head,
      stripe,
      leftEye.iris,
      leftEye.hl,
      rightEye.iris,
      rightEye.hl,
      beak,
      makeTuft(-1),
      makeTuft(1),
      makeBrow(-1),
      makeBrow(1),
      makeLens(-1),
      makeLens(1),
      bridge,
    );
    headGroup.position.y = 0.28;

    const makeFoot = (side: number) => {
      const f = new THREE.Mesh(box(0.12, 0.06, 0.18), bodyMat);
      f.position.set(side * 0.16, -0.82, 0.08);
      return f;
    };

    const owl = new THREE.Group();
    owl.add(
      body,
      chest,
      makeWing(-1),
      makeWing(1),
      headGroup,
      makeFoot(-1),
      makeFoot(1),
    );
    owl.position.y = -0.05;
    scene.add(owl);

    // ── Animation loop ─────────────────────────────────
    let animId: number;
    let t = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.016;

      const { pose, idle } = stateRef.current;

      headGroup.rotation.y += (pose.yaw - headGroup.rotation.y) * 0.1;
      headGroup.rotation.x += (pose.pitch * 0.7 - headGroup.rotation.x) * 0.1;
      headGroup.rotation.z += (pose.roll * 0.5 - headGroup.rotation.z) * 0.1;

      owl.rotation.y += (pose.yaw * 0.15 - owl.rotation.y) * 0.06;

      if (idle) {
        const breathe = Math.sin(t * 0.8) * 0.012;
        owl.scale.y = 1 + breathe;
        headGroup.rotation.y += Math.sin(t * 0.3) * 0.002;
      }

      // Blink handling
      const blinkPhase = (t % 4) / 4;
      if (blinkPhase > 0.97) {
        const blink = Math.sin(((blinkPhase - 0.97) / 0.03) * Math.PI);
        [leftEye.iris, rightEye.iris, leftEye.hl, rightEye.hl].forEach((m) => {
          m.scale.y = Math.max(0.05, 1 - blink * 0.95);
        });
      } else {
        [leftEye.iris, rightEye.iris, leftEye.hl, rightEye.hl].forEach((m) => {
          m.scale.y = 1;
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const W2 = mount.clientWidth;
      const H2 = mount.clientHeight;
      camera.aspect = W2 / H2;
      camera.updateProjectionMatrix();
      renderer.setSize(W2, H2);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
