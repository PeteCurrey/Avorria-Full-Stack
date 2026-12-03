"use client";

import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { UniverseRuntimeState } from "@/lib/chapters";

interface ChromeGalleryProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
}

const WHITE_WALL = new THREE.Color("#f4f6f9");
const DARK_WALL = new THREE.Color("#0f1936");
const WHITE_FLOOR = new THREE.Color("#eef1f5");
const DARK_FLOOR = new THREE.Color("#080e21");

/**
 * Lightweight architectural gallery environment:
 * floating rear exhibition wall, right-side window mullions, polished floor,
 * and soft contact shadows grounding the plinth and chrome sculpture.
 */
export function ChromeGallery({ runtimeRef }: ChromeGalleryProps) {
  const wallMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const intelLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const { progress, previewDiscipline } = runtimeRef.current;
    const effective =
      previewDiscipline === 3 ? 0.8 : previewDiscipline ? 0.0 : progress;
    const intelFactor = Math.max(0, 1 - Math.abs(effective - 0.8) / 0.2);
    const damp = Math.min(1, delta * 4);

    if (wallMatRef.current) {
      wallMatRef.current.color.lerp(
        intelFactor > 0.45 ? DARK_WALL : WHITE_WALL,
        damp
      );
    }
    if (floorMatRef.current) {
      floorMatRef.current.color.lerp(
        intelFactor > 0.45 ? DARK_FLOOR : WHITE_FLOOR,
        damp
      );
    }
    if (intelLightRef.current) {
      intelLightRef.current.intensity = THREE.MathUtils.lerp(
        intelLightRef.current.intensity,
        intelFactor * 3.5,
        damp
      );
    }
  });

  return (
    <group position={[0, -0.68, 0]}>
      {/* Polished architectural gallery floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial
          ref={floorMatRef}
          color="#eef1f5"
          roughness={0.26}
          metalness={0.14}
        />
      </mesh>

      {/* Soft contact shadow grounding plinth & sculpture */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.34}
        scale={7}
        blur={2.2}
        far={3.5}
        resolution={256}
        color="#0b132b"
      />

      {/* Monumental floating gallery backdrop wall */}
      <mesh position={[0, 2.5, -3.2]}>
        <boxGeometry args={[6.4, 4.8, 0.14]} />
        <meshStandardMaterial
          ref={wallMatRef}
          color="#f4f6f9"
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle architectural window mullions on the right */}
      <group position={[4.8, 2.4, -1.2]} rotation={[0, -0.35, 0]}>
        {[-1.6, 0, 1.6].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.045, 5.2, 0.08]} />
            <meshStandardMaterial color="#1c2541" roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Restrained electric-blue architectural uplight for Intelligent Systems */}
      <pointLight
        ref={intelLightRef}
        position={[0, 0.4, -1.6]}
        color="#0052ff"
        intensity={0}
        distance={7}
      />
    </group>
  );
}
