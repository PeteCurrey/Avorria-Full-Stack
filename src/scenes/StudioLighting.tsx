"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Full-surround procedural white-gallery studio lighting so metallic chrome
 * and frosted glass surfaces reflect crisp architectural luminance rather than black void.
 */
export function StudioLighting() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#d8e2ef", 0.9]} />
      <directionalLight position={[4, 6, 5]} intensity={1.45} color="#ffffff" />
      <directionalLight position={[-5, 2, -4]} intensity={0.85} color="#dbeafe" />

      <Environment resolution={256} frames={1}>
        {/* Gallery ceiling & surrounding softboxes */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffffff"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[16, 16, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#f8f9fa"
          position={[0, 0, 6]}
          rotation={[0, Math.PI, 0]}
          scale={[14, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#f1f5f9"
          position={[-6, 1, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[14, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#e2e8f0"
          position={[6, 1, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[14, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#0052ff"
          position={[4, -2, -5]}
          rotation={[0, 0, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#e2e8f0"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[14, 14, 1]}
        />
      </Environment>
    </>
  );
}
