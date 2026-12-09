"use client";

/**
 * AVORRIA — the breakthrough.
 *
 * The visual argument of the About page, in one unbroken camera move:
 * we start inside the penthouse gallery, walk to the curtain wall,
 * break the glass, and fly out over Chicago.
 *
 * The world is the one already in this repo — chicago_world.glb, built in
 * Blender by assets/scripts/build_chicago_world.py. Its three zones line
 * up with the three acts:
 *
 *   Zone A  penthouse gallery      three.js  z = +4 .. -5.6
 *   Zone B  curtain wall portal    three.js  z = -5.6   (open flight bay)
 *   Zone C  Chicago loop and river three.js  z = -12 .. -115
 *
 * The glass itself is not in the model: the bay is deliberately open, so
 * the pane and its shards are generated here and exploded on scroll.
 *
 * SHARPNESS CONTRACT
 * No post-processing, no depth-of-field, no bloom. Depth is value, fog and
 * occlusion. The renderer takes devicePixelRatio up to 2 with MSAA on,
 * per RENDERER_SETTINGS in lib/sharp.ts.
 */

import { useGLTF, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { clamp, span } from "@/lib/sharp";

const WORLD_PATH = "/models/chicago_world.glb";
const ENV_PATH = "/env/gallery_env.jpg";

/** Shared, mutable scroll state. Written by the DOM, read by the frame loop. */
export interface BreakthroughRuntime {
  /** 0..1 along the whole act. */
  p: number;
  /** Pointer, -1..1. The cursor is the light. */
  px: number;
  py: number;
}

/* ------------------------------------------------------------------ */
/* Nocturne grade                                                      */
/* ------------------------------------------------------------------ */

const NIGHT = new THREE.Color("#05080d");
const FOG = new THREE.Color("#070c14");
const SIGNAL = new THREE.Color("#9fc2ff");
const SIGNAL_DEEP = new THREE.Color("#3d7bff");
const BRASS = new THREE.Color("#d8a58c");

/** Tracks in the glass pane: where the crack starts, where it lets go. */
const CRACK_AT = 0.3;
const BURST_AT = 0.4;
const THROUGH_AT = 0.52;

/** Piecewise-linear keyframes. Keys must be ascending. */
function track(p: number, keys: readonly (readonly [number, number])[]): number {
  const first = keys[0]!;
  if (p <= first[0]) return first[1];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!;
    const b = keys[i]!;
    if (p <= b[0]) {
      const t = (p - a[0]) / Math.max(1e-6, b[0] - a[0]);
      // Smooth each segment so the camera never changes speed abruptly.
      const e = t * t * (3 - 2 * t);
      return a[1] + (b[1] - a[1]) * e;
    }
  }
  return keys[keys.length - 1]![1];
}

/* ------------------------------------------------------------------ */
/* The pane                                                           */
/* ------------------------------------------------------------------ */

/** The open flight bay in the curtain wall, in world units. */
const PANE = { x: 0, y: 2.35, z: -5.58, w: 4.3, h: 3.8 };

interface Shard {
  geometry: THREE.BufferGeometry;
  /** The shard's own outline. At rest these meet and read as the crack web. */
  edges: THREE.BufferGeometry;
  /** Centroid, in pane space. */
  cx: number;
  cy: number;
  /** Outward unit direction. */
  dx: number;
  dy: number;
  speed: number;
  spin: number;
  axis: THREE.Vector3;
}

/**
 * A radial fan of shards: a ring of narrow triangles at the impact point,
 * then a ring of quads out to the mullions. Each shard's geometry is
 * centred on its own centroid so it tumbles about itself.
 */
function makeShards(): Shard[] {
  const N = 13;
  const R1 = 0.34;
  const R2 = 1.02;
  const jitter = [0, 0.16, -0.11, 0.08, -0.18, 0.13, -0.05, 0.19, -0.14, 0.06, -0.09, 0.15, -0.07];
  const shards: Shard[] = [];

  const at = (i: number, r: number): [number, number] => {
    const a = (((i % N) + (jitter[i % N] ?? 0)) / N) * Math.PI * 2;
    return [Math.cos(a) * r * (PANE.w / 2), Math.sin(a) * r * (PANE.h / 2)];
  };

  for (let i = 0; i < N; i++) {
    const a0 = at(i, R1);
    const a1 = at(i + 1, R1);
    const b0 = at(i, R2);
    const b1 = at(i + 1, R2);

    const polys: Array<{ pts: Array<[number, number]>; speed: number; spin: number }> = [
      { pts: [[0, 0], a0, a1], speed: 1.55, spin: 1 },
      { pts: [a0, b0, b1, a1], speed: 1, spin: -1 },
    ];

    polys.forEach((poly, j) => {
      const cx = poly.pts.reduce((s, q) => s + q[0], 0) / poly.pts.length;
      const cy = poly.pts.reduce((s, q) => s + q[1], 0) / poly.pts.length;

      // Fan-triangulate the polygon about its first point.
      const verts: number[] = [];
      for (let k = 1; k < poly.pts.length - 1; k++) {
        const p0 = poly.pts[0]!;
        const p1 = poly.pts[k]!;
        const p2 = poly.pts[k + 1]!;
        verts.push(p0[0] - cx, p0[1] - cy, 0);
        verts.push(p1[0] - cx, p1[1] - cy, 0);
        verts.push(p2[0] - cx, p2[1] - cy, 0);
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      geometry.computeVertexNormals();

      // Coplanar interior edges are dropped, so this is the outline only.
      const edges = new THREE.EdgesGeometry(geometry, 1);

      const len = Math.max(1e-4, Math.hypot(cx, cy));
      shards.push({
        geometry,
        edges,
        cx,
        cy,
        dx: cx / len,
        dy: cy / len,
        speed: poly.speed * (0.78 + ((i * 7 + j * 3) % 5) * 0.11),
        spin: poly.spin * (0.9 + ((i * 5) % 4) * 0.4),
        axis: new THREE.Vector3(
          Math.sin(i * 1.7) * 0.6,
          Math.cos(i * 2.3) * 0.6,
          1,
        ).normalize(),
      });
    });
  }

  return shards;
}

/* ------------------------------------------------------------------ */

interface BreakthroughWorldProps {
  runtimeRef: RefObject<BreakthroughRuntime>;
}

export function BreakthroughWorld({ runtimeRef }: BreakthroughWorldProps) {
  const { scene: world } = useGLTF(WORLD_PATH);
  const env = useTexture(ENV_PATH);
  const { scene, camera } = useThree();

  const fogRef = useRef<THREE.Fog>(null);
  const paneRef = useRef<THREE.Group>(null);
  const flashRef = useRef<THREE.PointLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const coveRef = useRef<THREE.PointLight>(null);
  const roomRef = useRef<THREE.PointLight>(null);

  /* ---- grade the world for night ---- */
  const { graded, windows, beacons } = useMemo(() => {
    const clone = world.clone(true);
    const windowMats: THREE.MeshStandardMaterial[] = [];
    const beaconMats: THREE.MeshStandardMaterial[] = [];

    clone.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((raw) => {
        if (!(raw instanceof THREE.MeshStandardMaterial)) return;
        const mat = raw.clone();
        [mat.map, mat.roughnessMap, mat.emissiveMap, mat.normalMap, mat.bumpMap].forEach((tex) => {
          if (tex) {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.needsUpdate = true;
          }
        });

        const name = mat.name;

        if (name.includes("Plaster")) {
          // Penthouse stone, read at night: ivory pulled a long way down.
          mat.color.setHex(0x1b2230);
          mat.roughness = 0.9;
        } else if (name.includes("Steel")) {
          mat.color.setHex(0x0a0f17);
          mat.metalness = 0.85;
          mat.roughness = 0.3;
        } else if (name.includes("GlassTower") || name.includes("ObsidianTower")) {
          mat.color.setHex(0x111926);
          mat.metalness = 0.8;
          mat.roughness = 0.18;
          mat.envMapIntensity = 1.2;
          mat.emissive.copy(SIGNAL).multiplyScalar(0.9);
          mat.emissiveIntensity = 0.2;
          windowMats.push(mat);
        } else if (name.includes("AlabasterTower")) {
          mat.color.setHex(0x1d2634);
          mat.roughness = 0.62;
          mat.emissive.copy(SIGNAL).multiplyScalar(0.55);
          mat.emissiveIntensity = 0.14;
          windowMats.push(mat);
        } else if (name.includes("River")) {
          mat.color.setHex(0x060d1a);
          mat.metalness = 0.7;
          mat.roughness = 0.1;
          mat.envMapIntensity = 1.5;
        } else if (name.includes("Ground")) {
          mat.color.setHex(0x0b111b);
          mat.roughness = 0.95;
        } else if (name.includes("DataArtery")) {
          mat.color.copy(SIGNAL_DEEP);
          mat.emissive.copy(SIGNAL_DEEP);
          mat.emissiveIntensity = 2.4;
        } else if (name.includes("Beacon")) {
          mat.color.copy(BRASS);
          mat.emissive.copy(BRASS);
          mat.emissiveIntensity = 2.6;
          beaconMats.push(mat);
        } else if (name.includes("Cove")) {
          mat.emissive.set("#dde8ff");
          mat.emissiveIntensity = 1.6;
        }

        if (Array.isArray(obj.material)) {
          const i = obj.material.indexOf(raw);
          if (i >= 0) obj.material[i] = mat;
        } else {
          obj.material = mat;
        }
      });
    });

    return { graded: clone, windows: windowMats, beacons: beaconMats };
  }, [world]);

  /* ---- shards and crack lines ---- */
  const shards = useMemo(makeShards, []);

  const shardRefs = useRef<Array<THREE.Mesh | null>>([]);
  /** One material for every outline, so the web lights as a single act. */
  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color("#dde8ff"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  /* ---- environment ---- */
  useEffect(() => {
    env.mapping = THREE.EquirectangularReflectionMapping;
    env.colorSpace = THREE.SRGBColorSpace;
    scene.environment = env;
    scene.environmentIntensity = 0.32;
    scene.background = NIGHT;
    return () => {
      scene.environment = null;
      scene.background = null;
    };
  }, [env, scene]);

  useEffect(
    () => () => {
      edgeMaterial.dispose();
      shards.forEach((s) => {
        s.geometry.dispose();
        s.edges.dispose();
      });
      graded.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose?.());
        }
      });
    },
    [edgeMaterial, graded, shards],
  );

  /* ---- the camera move ---- */
  const look = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const p = clamp(rt.p);
    const damp = Math.min(1, delta * 4);

    /* Camera: one continuous dolly, penthouse to open sky. */
    const z = track(p, [
      [0, 4.3],
      [0.22, 0.4],
      [CRACK_AT, -2.1],
      [BURST_AT, -3.5],
      [0.46, -4.4],
      [THROUGH_AT, -7.2],
      [0.6, -13],
      [0.82, -46],
      [1, -64],
    ]);
    const y = track(p, [
      [0, 1.85],
      [0.3, 2.05],
      [0.52, 2.3],
      [0.72, 4.6],
      [0.88, 8.4],
      [1, 12.2],
    ]);
    const x = track(p, [
      [0, 0],
      [0.52, 0],
      [0.78, -2.6],
      [1, -4.2],
    ]);

    // The cursor is the light, and it nudges the frame — never more than a
    // breath, so the camera stays heavy.
    camera.position.set(x + rt.px * 0.34, y + rt.py * 0.22, z);

    look.set(
      x * 0.5 + rt.px * 0.9,
      track(p, [
        [0, 2.2],
        [0.5, 2.5],
        [0.78, 2.4],
        [1, 0.4],
      ]) + rt.py * 0.5,
      z - 14,
    );
    camera.lookAt(look);

    const cam = camera as THREE.PerspectiveCamera;
    const fov = track(p, [
      [0, 42],
      [BURST_AT, 44],
      [THROUGH_AT, 68],
      [0.62, 54],
      [1, 50],
    ]);
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    /* Fog tightens inside, opens up over the city. */
    if (fogRef.current) {
      fogRef.current.near = track(p, [[0, 6], [0.5, 10], [1, 26]]);
      fogRef.current.far = track(p, [[0, 48], [0.5, 90], [1, 210]]);
    }

    /* The pane: present, cracked, then gone. */
    if (paneRef.current) {
      paneRef.current.visible = p < THROUGH_AT + 0.14;
    }

    /* Shards: translate and tumble outward. Nothing is scaled up. */
    const k = span(p, BURST_AT, THROUGH_AT + 0.1);
    edgeMaterial.opacity =
      Math.min(span(p, CRACK_AT, BURST_AT), 1) * (1 - span(k, 0.62, 1));
    const ke = k * k * (3 - 2 * k);
    shards.forEach((s, i) => {
      const mesh = shardRefs.current[i];
      if (!mesh) return;
      const reach = ke * s.speed;
      mesh.position.set(
        s.cx + s.dx * reach * 5.2,
        s.cy + s.dy * reach * 3.6 - reach * reach * 1.4,
        reach * 3.4,
      );
      mesh.setRotationFromAxisAngle(s.axis, s.spin * reach * 2.4);
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = clamp(0.2 + span(p, 0.1, CRACK_AT) * 0.22) * (1 - span(k, 0.5, 1));
      mat.emissiveIntensity =
        0.06 + span(p, CRACK_AT, BURST_AT) * 0.55 * (1 - span(k, 0.5, 1));
      mesh.visible = mat.opacity > 0.01;
    });

    /* One hard flash at the moment of impact. No bloom: a real light. */
    if (flashRef.current) {
      const flash = clamp(1 - Math.abs(p - BURST_AT) / 0.035);
      flashRef.current.intensity = flash * flash * 90;
    }

    /* The city lights come up as we clear the wall. */
    const lit = span(p, THROUGH_AT - 0.08, 0.78);
    windows.forEach((mat, i) => {
      const target = 0.18 + lit * (1.15 + ((i % 3) * 0.22));
      mat.emissiveIntensity += (target - mat.emissiveIntensity) * damp;
    });
    beacons.forEach((mat) => {
      mat.emissiveIntensity = 2.2 + Math.sin(performance.now() / 620) * 0.9 * lit;
    });

    /* The gallery's own light: on while we are inside it, gone once the
       wall is behind us. */
    const inside = 1 - span(p, CRACK_AT, THROUGH_AT);
    if (coveRef.current) coveRef.current.intensity = 26 * inside;
    if (roomRef.current) roomRef.current.intensity = 15 * inside;

    if (sunRef.current) {
      tmp.set(rt.px * 14, 9 + rt.py * 5, z + 12);
      sunRef.current.position.lerp(tmp, damp);
    }
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={[FOG.getHex(), 8, 60]} />

      <ambientLight intensity={0.26} color="#27405f" />
      <hemisphereLight args={["#1a2c47", "#05080d", 0.5]} />
      <directionalLight
        ref={sunRef}
        intensity={0.85}
        color="#cfe0ff"
        position={[4, 10, 6]}
      />
      {/* Penthouse practicals — the light cove on the right wall and a
          low fill over the floor. */}
      <pointLight ref={coveRef} position={[5.2, 2.6, 0.4]} color="#dde8ff" intensity={26} distance={22} decay={1.7} />
      <pointLight ref={roomRef} position={[-1.6, 3.4, 2.6]} color="#9fc2ff" intensity={15} distance={18} decay={1.8} />

      <pointLight ref={flashRef} position={[PANE.x, PANE.y, PANE.z + 0.6]} color="#dde8ff" intensity={0} distance={34} />

      <primitive object={graded} />

      {/* The pane the model deliberately leaves out. */}
      <group ref={paneRef} position={[PANE.x, PANE.y, PANE.z]}>
        {shards.map((s, i) => (
          <mesh
            key={i}
            ref={(el) => {
              shardRefs.current[i] = el;
            }}
            geometry={s.geometry}
            position={[s.cx, s.cy, 0]}
          >
            <meshStandardMaterial
              color="#060b13"
              metalness={0.95}
              roughness={0.06}
              emissive={SIGNAL}
              emissiveIntensity={0.06}
              envMapIntensity={0.14}
              transparent
              opacity={0.16}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
            <lineSegments geometry={s.edges} material={edgeMaterial} />
          </mesh>
        ))}
      </group>
    </>
  );
}

useGLTF.preload(WORLD_PATH);
