"use client";

import { Environment } from "@react-three/drei";
import { Suspense } from "react";

/**
 * Uses the Blender Cycles-rendered 360 equirectangular gallery environment
 * (/env/gallery_env.jpg) so mirror-chrome reflects real architectural windows,
 * mullions, ceiling, and floor bounce with zero runtime raytracing cost.
 */
export function StudioLighting() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#cbd5e1", 0.65]} />
      <directionalLight position={[5, 7, 5]} intensity={1.15} color="#ffffff" />
      <directionalLight position={[-4, 3, -3]} intensity={0.45} color="#dbeafe" />
      <Suspense fallback={null}>
        <Environment files="/env/gallery_env.jpg" resolution={512} />
      </Suspense>
    </>
  );
}
