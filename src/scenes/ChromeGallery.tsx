"use client";

import { ContactShadows, MeshReflectorMaterial, useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { UniverseRuntimeState } from "@/lib/chapters";

interface ChromeGalleryProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
}

const WORLD_PATH = "/models/chicago_world.glb";
const DAY_FOG = new THREE.Color("#e9eef5");
const DUSK_FOG = new THREE.Color("#0b132b");
const DAY_BG = new THREE.Color("#f3f6fa");
const DUSK_BG = new THREE.Color("#0b132b");

/**
 * Loads the textured Blender-authored Skyscraper Penthouse + Chicago Skyline
 * (chicago_world.glb), configures seamless RepeatWrapping on all PBR maps,
 * animates Chicago River water ripples, and illuminates skyline windows in Intelligence Space.
 */
export function ChromeGallery({ runtimeRef }: ChromeGalleryProps) {
  const { scene } = useGLTF(WORLD_PATH);
  const { scene: threeScene } = useThree();
  const fogRef = useRef<THREE.Fog>(null);
  const floorMatRef = useRef<{ color: THREE.Color } | null>(null);
  const bgColor = useMemo(() => new THREE.Color("#f3f6fa"), []);

  const { worldClone, facadeMats, riverNormal } = useMemo(() => {
    const c = scene.clone(true);
    const fMats = new Set<THREE.MeshStandardMaterial>();
    let rNormal: THREE.Texture | null = null;

    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        const mat = obj.material;
        [mat.map, mat.roughnessMap, mat.emissiveMap, mat.normalMap, mat.bumpMap].forEach((tex) => {
          if (tex) {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.needsUpdate = true;
          }
        });
        if (mat.name.includes("ChicagoGlassTower") || mat.name.includes("ChicagoObsidianTower")) {
          mat.envMapIntensity = 1.35;
          fMats.add(mat);
        }
        if (mat.name.includes("ChicagoRiver") && mat.normalMap) {
          rNormal = mat.normalMap;
          mat.envMapIntensity = 1.4;
        }
      }
    });

    return {
      worldClone: c,
      facadeMats: Array.from(fMats),
      riverNormal: rNormal as THREE.Texture | null,
    };
  }, [scene]);

  useEffect(() => {
    threeScene.background = bgColor;
    return () => {
      threeScene.background = null;
      worldClone.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });
    };
  }, [threeScene, bgColor, worldClone]);

  useFrame((_, delta) => {
    const { progress, previewDiscipline } = runtimeRef.current;
    const effective =
      previewDiscipline === 3 ? 0.78 : previewDiscipline ? 0.0 : progress;
    const intelFactor = Math.max(0, 1 - Math.abs(effective - 0.76) / 0.22);
    const isDark = intelFactor > 0.4;
    const damp = Math.min(1, delta * 3.5);

    bgColor.lerp(isDark ? DUSK_BG : DAY_BG, damp);
    if (fogRef.current) {
      fogRef.current.color.lerp(isDark ? DUSK_FOG : DAY_FOG, damp);
    }
    if (floorMatRef.current?.color) {
      floorMatRef.current.color.lerp(
        isDark ? new THREE.Color("#0d152e") : new THREE.Color("#eaedf2"),
        damp
      );
    }

    // Animate Chicago River ripples
    if (riverNormal) {
      riverNormal.offset.y += delta * 0.04;
    }

    // Illuminate skyline windows during Intelligence Space dusk
    const targetEmissive = 0.14 + intelFactor * 1.35;
    for (const mat of facadeMats) {
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        targetEmissive,
        damp
      );
    }
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={["#e9eef5", 22, 125]} />

      <group position={[0, -0.68, 0]}>
        <primitive object={worldClone} />

        {/* Polished reflective penthouse gallery floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.8]}>
          <planeGeometry args={[12.5, 10.2]} />
          <MeshReflectorMaterial
            ref={floorMatRef as never}
            blur={[260, 70]}
            resolution={512}
            mixBlur={1}
            mixStrength={0.42}
            roughness={0.32}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#eaedf2"
            metalness={0.18}
            mirror={0.35}
          />
        </mesh>

        {/* Soft contact shadow grounding the Living Form plinth */}
        <ContactShadows
          position={[0.85, 0.008, 0]}
          opacity={0.38}
          scale={6}
          blur={2.2}
          far={3.5}
          resolution={256}
          color="#0b132b"
        />
      </group>
    </>
  );
}

useGLTF.preload(WORLD_PATH);
