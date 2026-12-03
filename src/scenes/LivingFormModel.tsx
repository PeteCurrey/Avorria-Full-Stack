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

// Continuous Catmull-Rom flight path: Penthouse Gallery -> Curtain Wall Breakout -> Chicago Overflight
const CAM_SPLINE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.35, 1.12, 5.15), // 00 Arrival inside penthouse
  new THREE.Vector3(-0.15, 1.32, 1.55), // 01 Digital Growth: gliding past Living Form
  new THREE.Vector3(0.0, 2.05, -9.5),   // 02 Digital Experiences: skyscraper breakout
  new THREE.Vector3(-2.4, 5.8, -28.0),  // 03 Intelligent Systems: Chicago Loop overflight
  new THREE.Vector3(3.8, 10.2, -46.0),  // 04 Digital Horizon: high-altitude skyline vista
]);

const LOOK_SPLINE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.65, 0.92, 0.0),    // 00 Focus on Living Form + skyline beyond
  new THREE.Vector3(0.25, 0.85, -8.0),   // 01 Looking through open curtain wall
  new THREE.Vector3(-0.4, -1.2, -32.0),  // 02 Looking down Chicago River canyon
  new THREE.Vector3(0.8, -3.5, -64.0),   // 03 Surveying Loop towers
  new THREE.Vector3(-1.0, 1.5, -96.0),   // 04 Wide Chicago skyline & horizon panorama
]);

const TEMP_CAM = new THREE.Vector3();
const TEMP_LOOK = new THREE.Vector3();

/**
 * Renders the liquid-chrome Living Form inside the skyscraper penthouse
 * and drives the continuous scroll-linked fly-through out over Chicago.
 */
export function LivingFormModel({ runtimeRef, reducedMotion }: LivingFormModelProps) {
  const { scene } = useGLTF(MODEL_PATH);
  const { camera, size } = useThree();
  const rootRef = useRef<THREE.Group>(null);

  const { cloned, sculptureMesh } = useMemo(() => {
    const c = scene.clone(true);
    let chromeMesh: THREE.Mesh | null = null;

    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.name === "LivingFormChrome") {
        chromeMesh = obj;
        if (obj.material instanceof THREE.MeshStandardMaterial) {
          obj.material.metalness = 1.0;
          obj.material.roughness = 0.038;
          obj.material.envMapIntensity = 1.25;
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

    // Morph target progress (scroll or interactive discipline preview in 00)
    const previewMorphProgress =
      previewDiscipline === 1
        ? 0.28
        : previewDiscipline === 2
          ? 0.54
          : previewDiscipline === 3
            ? 0.78
            : null;
    const morphProgress = previewMorphProgress ?? progress;

    const growthPhase = Math.max(
      Math.max(0, 1 - Math.abs(morphProgress - 0.28) / 0.22),
      hoverDiscipline === 1 && !previewDiscipline ? 0.45 : 0
    );
    const expPhase = Math.max(
      Math.max(0, 1 - Math.abs(morphProgress - 0.54) / 0.22),
      hoverDiscipline === 2 && !previewDiscipline ? 0.45 : 0
    );
    const intelPhase = Math.max(
      Math.max(0, 1 - Math.abs(morphProgress - 0.78) / 0.2),
      hoverDiscipline === 3 && !previewDiscipline ? 0.45 : 0
    );

    if (sculptureMesh?.morphTargetInfluences && sculptureMesh.morphTargetInfluences.length >= 3) {
      const inf = sculptureMesh.morphTargetInfluences;
      inf[0] = THREE.MathUtils.lerp(inf[0] ?? 0, growthPhase, damp);
      inf[1] = THREE.MathUtils.lerp(inf[1] ?? 0, expPhase, damp);
      inf[2] = THREE.MathUtils.lerp(inf[2] ?? 0, intelPhase, damp);
    }

    // Sculpture subtle rotation inside the penthouse gallery
    const hoverBias = hoverDiscipline ? (hoverDiscipline - 2) * 0.18 : 0;
    const idleBreath = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.45) * 0.03;
    const targetRotY =
      -0.25 +
      morphProgress * Math.PI * 0.85 +
      hoverBias +
      (reducedMotion ? 0 : pointerX * 0.2) +
      idleBreath;
    root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, damp);

    // Camera flight spline: stay inside gallery during 00 previews, fly out over Chicago on scroll
    const flightT = THREE.MathUtils.clamp(
      previewDiscipline ? 0.06 : progress,
      0,
      1
    );
    CAM_SPLINE.getPointAt(flightT, TEMP_CAM);
    LOOK_SPLINE.getPointAt(flightT, TEMP_LOOK);

    // Center Living Form on mobile opening viewport
    const isMobile = size.width < 1024;
    if (isMobile && flightT < 0.15) {
      TEMP_CAM.x += 0.85;
    }

    const ptrX = reducedMotion ? 0 : pointerX * 0.55;
    const ptrY = reducedMotion ? 0 : pointerY * 0.28;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, TEMP_CAM.x + ptrX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, TEMP_CAM.y + ptrY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, TEMP_CAM.z, damp);
    camera.lookAt(TEMP_LOOK.x + ptrX * 0.35, TEMP_LOOK.y + ptrY * 0.25, TEMP_LOOK.z);
  });

  return (
    <group ref={rootRef} position={[0.85, 0, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
