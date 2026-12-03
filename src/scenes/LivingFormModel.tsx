"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { UniverseRuntimeState } from "@/lib/chapters";

interface LivingFormModelProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
  reducedMotion: boolean;
}

const MODEL_PATH = "/models/living_form_chrome.glb";
const DESKTOP_LOOK_AT = new THREE.Vector3(-1.05, 0.92, 0);
const MOBILE_LOOK_AT = new THREE.Vector3(0, 0.92, 0);

/**
 * Renders the liquid-chrome Living Form sculpture with glTF morph targets
 * (Growth, Experiences, Intelligence) and choreographed camera/cursor movement.
 */
export function LivingFormModel({ runtimeRef, reducedMotion }: LivingFormModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera, size } = useThree();
  const rootRef = useRef<THREE.Group>(null);

  const { cloned, sculptureMesh } = useMemo(() => {
    const c = scene.clone(true);
    let chromeMesh: THREE.Mesh | null = null;

    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.name === "LivingFormChrome") {
          chromeMesh = obj;
          if (obj.material instanceof THREE.MeshStandardMaterial) {
            obj.material.metalness = 1.0;
            obj.material.roughness = 0.04;
            obj.material.envMapIntensity = 1.15;
          }
        }
      }
    });

    return { cloned: c, sculptureMesh: chromeMesh as THREE.Mesh | null };
  }, [scene]);

  useEffect(() => {
    return () => {
      cloned.traverse((obj) => {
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
  }, [cloned]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const { progress, pointerX, pointerY, previewDiscipline, hoverDiscipline } =
      runtimeRef.current;
    const damp = reducedMotion ? 1 : Math.min(1, delta * 3.8);

    const previewProgress =
      previewDiscipline === 1
        ? 0.28
        : previewDiscipline === 2
          ? 0.54
          : previewDiscipline === 3
            ? 0.78
            : null;
    const activeProgress = previewProgress ?? progress;

    // Three coherent morph-target phases (Growth, Experiences, Intelligence)
    const growthPhase = Math.max(
      Math.max(0, 1 - Math.abs(activeProgress - 0.28) / 0.22),
      hoverDiscipline === 1 && !previewDiscipline ? 0.4 : 0
    );
    const expPhase = Math.max(
      Math.max(0, 1 - Math.abs(activeProgress - 0.54) / 0.22),
      hoverDiscipline === 2 && !previewDiscipline ? 0.4 : 0
    );
    const intelPhase = Math.max(
      Math.max(0, 1 - Math.abs(activeProgress - 0.78) / 0.2),
      hoverDiscipline === 3 && !previewDiscipline ? 0.4 : 0
    );

    if (sculptureMesh?.morphTargetInfluences) {
      const inf = sculptureMesh.morphTargetInfluences;
      if (inf.length >= 3) {
        inf[0] = THREE.MathUtils.lerp(inf[0] ?? 0, growthPhase, damp);
        inf[1] = THREE.MathUtils.lerp(inf[1] ?? 0, expPhase, damp);
        inf[2] = THREE.MathUtils.lerp(inf[2] ?? 0, intelPhase, damp);
      }
    }

    // Subtle sculptural rotation + cursor parallax (stationary when cursor rests)
    const hoverBias = hoverDiscipline ? (hoverDiscipline - 2) * 0.16 : 0;
    const idleBreath = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.03;
    const targetRotY =
      -0.25 +
      activeProgress * Math.PI * 1.15 +
      hoverBias +
      (reducedMotion ? 0 : pointerX * 0.22) +
      idleBreath;
    root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, damp);

    // Choreographed camera perspective across chapters + pointer exploration
    const horizonPull = Math.max(0, activeProgress - 0.86) / 0.14;
    const baseCamX =
      0.35 + growthPhase * 1.25 - expPhase * 1.45 + intelPhase * 0.15 - horizonPull * 0.35;
    const baseCamY =
      1.05 + growthPhase * 0.3 - expPhase * 0.12 + intelPhase * 0.22 + horizonPull * 0.05;
    const baseCamZ =
      5.35 - growthPhase * 0.35 - expPhase * 1.1 - intelPhase * 1.25 + horizonPull * 0.9;

    const ptrX = reducedMotion ? 0 : pointerX * 0.45;
    const ptrY = reducedMotion ? 0 : pointerY * 0.22;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, baseCamX + ptrX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, baseCamY + ptrY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseCamZ, damp);
    camera.lookAt(size.width >= 1024 ? DESKTOP_LOOK_AT : MOBILE_LOOK_AT);
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
