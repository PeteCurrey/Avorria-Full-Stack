"use client";

import { ContactShadows, MeshReflectorMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import type { UniverseRuntimeState } from "@/lib/chapters";

interface ChromeGalleryProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
}

const WHITE_WALL = new THREE.Color("#f3f5f8");
const DARK_WALL = new THREE.Color("#0f1936");
const WHITE_FLOOR = new THREE.Color("#e8ecf2");
const DARK_FLOOR = new THREE.Color("#080e21");
const WHITE_FOG = new THREE.Color("#f4f6f9");
const DARK_FOG = new THREE.Color("#0b132b");

/**
 * Full-room architectural gallery inspired by contemporary exhibition spaces:
 * - Polished reflective floor (MeshReflectorMaterial + ContactShadows)
 * - Floating white exhibition wall with recessed floor light cove
 * - Tall right-side daylight window wall with dark steel mullions
 * - Left architectural slatted wall & ceiling structure
 */
export function ChromeGallery({ runtimeRef }: ChromeGalleryProps) {
  const wallMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorMatRef = useRef<{ color: THREE.Color } | null>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const intelLightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    const { progress, previewDiscipline } = runtimeRef.current;
    const effective =
      previewDiscipline === 3 ? 0.8 : previewDiscipline ? 0.0 : progress;
    const intelFactor = Math.max(0, 1 - Math.abs(effective - 0.8) / 0.2);
    const isDark = intelFactor > 0.45;
    const damp = Math.min(1, delta * 4);

    if (wallMatRef.current) {
      wallMatRef.current.color.lerp(isDark ? DARK_WALL : WHITE_WALL, damp);
    }
    if (floorMatRef.current?.color) {
      floorMatRef.current.color.lerp(isDark ? DARK_FLOOR : WHITE_FLOOR, damp);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(isDark ? DARK_FOG : WHITE_FOG, damp);
    }
    if (intelLightRef.current) {
      intelLightRef.current.intensity = THREE.MathUtils.lerp(
        intelLightRef.current.intensity,
        intelFactor * 4.0,
        damp
      );
    }
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={["#f4f6f9", 9, 26]} />

      <group position={[0, -0.68, 0]}>
        {/* Polished reflective architectural gallery floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[32, 32]} />
          <MeshReflectorMaterial
            ref={floorMatRef as never}
            blur={[280, 70]}
            resolution={512}
            mixBlur={1}
            mixStrength={0.45}
            roughness={0.34}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#e8ecf2"
            metalness={0.18}
            mirror={0.35}
          />
        </mesh>

        {/* Soft contact shadow grounding plinth & sculpture */}
        <ContactShadows
          position={[0, 0.005, 0]}
          opacity={0.36}
          scale={8}
          blur={2.4}
          far={3.8}
          resolution={256}
          color="#0b132b"
        />

        {/* Monumental floating white exhibition wall */}
        <mesh position={[0, 2.55, -3.4]}>
          <boxGeometry args={[6.8, 4.9, 0.18]} />
          <meshStandardMaterial
            ref={wallMatRef}
            color="#f3f5f8"
            roughness={0.85}
            metalness={0.02}
          />
        </mesh>

        {/* Recessed architectural floor light cove beneath floating wall */}
        <mesh position={[0, 0.06, -3.32]}>
          <boxGeometry args={[6.6, 0.04, 0.06]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Tall daylight opening beside the floating wall */}
        <mesh position={[4.1, 2.5, -3.45]}>
          <planeGeometry args={[1.2, 5.2]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Right-side floor-to-ceiling window wall & dark steel mullions */}
        <group position={[6.2, 2.5, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0, -0.05]}>
            <planeGeometry args={[14, 5.4]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          {[-4.5, -3.0, -1.5, 0, 1.5, 3.0, 4.5].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <boxGeometry args={[0.07, 5.4, 0.1]} />
              <meshStandardMaterial color="#1c2541" roughness={0.45} metalness={0.5} />
            </mesh>
          ))}
        </group>

        {/* Gallery ceiling plane */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5.1, 0]}>
          <planeGeometry args={[28, 28]} />
          <meshStandardMaterial color="#eef1f6" roughness={0.85} />
        </mesh>

        {/* Restrained electric-blue architectural uplight for Intelligent Systems */}
        <pointLight
          ref={intelLightRef}
          position={[0, 0.45, -1.8]}
          color="#0052ff"
          intensity={0}
          distance={8}
        />
      </group>
    </>
  );
}
