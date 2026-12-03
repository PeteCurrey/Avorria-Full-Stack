"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Architectural gallery reflection rig for mirror-polished chrome.
 * Combines bright daylight window mullions with dark structural contrast bands
 * so liquid-chrome surfaces exhibit crisp, high-contrast reflections.
 */
export function StudioLighting() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#cbd5e1", 0.75]} />
      <directionalLight position={[5, 7, 5]} intensity={1.3} color="#ffffff" />
      <directionalLight position={[-4, 3, -3]} intensity={0.6} color="#dbeafe" />

      <Environment resolution={256} frames={1}>
        {/* Overhead gallery skylight */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffffff"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 14, 1]}
        />
        {/* Dark structural ceiling beams for chrome contrast */}
        <Lightformer
          form="rect"
          intensity={0.15}
          color="#0b132b"
          position={[-3, 6.5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[2.2, 12, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.15}
          color="#0b132b"
          position={[3, 6.5, -2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[2.2, 12, 1]}
        />

        {/* Right-side tall architectural window mullions */}
        {[-3.6, -1.2, 1.2, 3.6].map((zPos) => (
          <Lightformer
            key={zPos}
            form="rect"
            intensity={4.2}
            color="#f8fafc"
            position={[7.5, 1.8, zPos]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[1.8, 8.5, 1]}
          />
        ))}

        {/* Left-side gallery wall soft bounce */}
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#f1f5f9"
          position={[-7.5, 1.5, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[14, 8, 1]}
        />

        {/* Front gallery daylight fill */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#ffffff"
          position={[0, 2, 8]}
          rotation={[0, Math.PI, 0]}
          scale={[12, 6, 1]}
        />

        {/* Dark architectural horizon band for crisp chrome mid-tones */}
        <Lightformer
          form="rect"
          intensity={0.2}
          color="#0b132b"
          position={[0, -1.2, -7]}
          rotation={[0, 0, 0]}
          scale={[18, 3, 1]}
        />

        {/* Restrained warm daylight & electric-blue accent reflections */}
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#fff7ed"
          position={[5, -0.5, 4]}
          rotation={[0, -Math.PI / 1.4, 0]}
          scale={[4, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#0052ff"
          position={[-5, 0.5, -5]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[5, 4, 1]}
        />
      </Environment>
    </>
  );
}
