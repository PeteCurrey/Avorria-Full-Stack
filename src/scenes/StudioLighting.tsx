"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Procedural studio lighting using Lightformers so chrome and glass materials
 * render with crisp architectural reflections without external HDRI network fetches.
 */
export function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 4]} intensity={1.35} color="#ffffff" />
      <directionalLight position={[-4, -2, -3]} intensity={0.65} color="#dbeafe" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffffff"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#f8f9fa"
          position={[-5, 1, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#0052ff"
          position={[5, -1, -3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[5, 3, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.9}
          color="#0b132b"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
        />
      </Environment>
    </>
  );
}
