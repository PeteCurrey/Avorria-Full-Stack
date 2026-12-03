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

const MODEL_PATH = "/models/living_form.glb";

/**
 * Renders The Living Form from Blender-exported GLB and drives three coherent
 * spatial transformations across scroll progress without per-frame allocations.
 */
export function LivingFormModel({ runtimeRef, reducedMotion }: LivingFormModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera } = useThree();

  const rootRef = useRef<THREE.Group>(null);

  const parts = useMemo(() => {
    const cloned = scene.clone(true);
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        obj.material.envMapIntensity = 1.45;
      }
    });
    return {
      cloned,
      core: cloned.getObjectByName("CoreMonolith") ?? null,
      spine: cloned.getObjectByName("IntelligenceSpine") ?? null,
      ribbon1: cloned.getObjectByName("ExperienceRibbon_1") ?? null,
      ribbon2: cloned.getObjectByName("ExperienceRibbon_2") ?? null,
      vec1: cloned.getObjectByName("GrowthVector_1") ?? null,
      vec2: cloned.getObjectByName("GrowthVector_2") ?? null,
      vec3: cloned.getObjectByName("GrowthVector_3") ?? null,
      datum: cloned.getObjectByName("DatumMarker") ?? null,
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      parts.cloned.traverse((obj) => {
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
  }, [parts]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const { progress, pointerX, pointerY, previewDiscipline, hoverDiscipline } =
      runtimeRef.current;
    const damp = reducedMotion ? 1 : Math.min(1, delta * 4.5);

    const previewTargetProgress =
      previewDiscipline === 1
        ? 0.3
        : previewDiscipline === 2
          ? 0.56
          : previewDiscipline === 3
            ? 0.8
            : null;
    const activeProgress = previewTargetProgress ?? progress;

    // Subtle pointer parallax + continuous architectural rotation
    const hoverRotBias = hoverDiscipline ? (hoverDiscipline - 2) * 0.18 : 0;
    const targetRotY =
      activeProgress * Math.PI * 1.45 +
      hoverRotBias +
      (reducedMotion ? 0 : pointerX * 0.28);
    const targetRotX =
      (reducedMotion ? 0 : pointerY * 0.14) + Math.sin(activeProgress * Math.PI) * 0.12;
    root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, damp);
    root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetRotX, damp);

    // Transformation 1: Digital Growth (peaks around progress ~0.30)
    const growthPhase = Math.max(
      Math.max(0, 1 - Math.abs(activeProgress - 0.3) / 0.24),
      hoverDiscipline === 1 && !previewDiscipline ? 0.35 : 0
    );
    // Transformation 2: Digital Experiences (peaks around progress ~0.56)
    const expPhase = Math.max(
      Math.max(0, 1 - Math.abs(activeProgress - 0.56) / 0.24),
      hoverDiscipline === 2 && !previewDiscipline ? 0.35 : 0
    );
    // Transformation 3: Intelligent Systems (peaks around progress ~0.80)
    const intelPhase = Math.max(
      Math.max(0, 1 - Math.abs(activeProgress - 0.8) / 0.22),
      hoverDiscipline === 3 && !previewDiscipline ? 0.35 : 0
    );

    if (parts.vec1) {
      parts.vec1.position.x = THREE.MathUtils.lerp(parts.vec1.position.x, 0.58 + growthPhase * 0.34, damp);
      parts.vec1.rotation.z = THREE.MathUtils.lerp(parts.vec1.rotation.z, growthPhase * 0.25, damp);
    }
    if (parts.vec2) {
      const a2 = (125 * Math.PI) / 180;
      const r2 = 0.64 + growthPhase * 0.36;
      parts.vec2.position.x = THREE.MathUtils.lerp(parts.vec2.position.x, Math.cos(a2) * r2, damp);
      parts.vec2.position.y = THREE.MathUtils.lerp(parts.vec2.position.y, Math.sin(a2) * r2, damp);
    }
    if (parts.vec3) {
      const a3 = (248 * Math.PI) / 180;
      const r3 = 0.54 + growthPhase * 0.32;
      parts.vec3.position.x = THREE.MathUtils.lerp(parts.vec3.position.x, Math.cos(a3) * r3, damp);
      parts.vec3.position.y = THREE.MathUtils.lerp(parts.vec3.position.y, Math.sin(a3) * r3, damp);
    }

    if (parts.ribbon1) {
      parts.ribbon1.position.z = THREE.MathUtils.lerp(parts.ribbon1.position.z, -0.18 + expPhase * 0.28, damp);
      parts.ribbon1.rotation.z = THREE.MathUtils.lerp(parts.ribbon1.rotation.z, expPhase * 0.45, damp);
    }
    if (parts.ribbon2) {
      parts.ribbon2.position.z = THREE.MathUtils.lerp(parts.ribbon2.position.z, 0.22 - expPhase * 0.28, damp);
      parts.ribbon2.rotation.z = THREE.MathUtils.lerp(parts.ribbon2.rotation.z, Math.PI - expPhase * 0.45, damp);
    }

    if (parts.core) {
      parts.core.scale.z = THREE.MathUtils.lerp(parts.core.scale.z, 1 + intelPhase * 0.16, damp);
    }
    if (parts.spine && parts.spine instanceof THREE.Mesh) {
      const mat = parts.spine.material;
      if (mat instanceof THREE.MeshStandardMaterial) {
        const pulse = reducedMotion ? 1.4 : 1.4 + intelPhase * (1.8 + Math.sin(state.clock.elapsedTime * 2) * 0.3);
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, pulse, damp);
      }
    }
    if (parts.datum) {
      const orbit = activeProgress * Math.PI * 2;
      const r = 0.8 + growthPhase * 0.24;
      parts.datum.position.x = THREE.MathUtils.lerp(parts.datum.position.x, Math.cos(orbit) * r, damp);
      parts.datum.position.y = THREE.MathUtils.lerp(parts.datum.position.y, Math.sin(orbit) * r * 0.6, damp);
    }

    // Subtle camera framing shift across chapters
    const targetCamZ = 4.6 - expPhase * 0.45 + Math.max(0, activeProgress - 0.85) * 2.2;
    const targetCamY = 0.25 + growthPhase * 0.35 - intelPhase * 0.2;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, damp);
    camera.lookAt(0, 0, 0);
  });

  return (
    <group>
      <group ref={rootRef} rotation={[0.22, -0.48, 0.06]} scale={0.92}>
        <primitive object={parts.cloned} />
      </group>
      {/* Subtle architectural datum ring grounding the sculpture in the gallery */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.26, 0]}>
        <ringGeometry args={[1.18, 1.195, 64]} />
        <meshBasicMaterial color="#0052ff" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
