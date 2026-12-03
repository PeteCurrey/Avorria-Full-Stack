"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useState, type MutableRefObject } from "react";
import type { UniverseRuntimeState } from "@/lib/chapters";
import { WEBGL_BUDGET } from "@/lib/webgl";
import { LivingFormFallback } from "./LivingFormFallback";
import { LivingFormModel } from "./LivingFormModel";
import { StudioLighting } from "./StudioLighting";

interface LivingFormCanvasProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
  reducedMotion: boolean;
}

export default function LivingFormCanvas({
  runtimeRef,
  reducedMotion,
}: LivingFormCanvasProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return <LivingFormFallback />;
  }

  return (
    <Canvas
      dpr={WEBGL_BUDGET.dpr}
      camera={{ position: [0, 0.25, 4.6], fov: 36, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            setContextLost(true);
          },
          { once: true }
        );
      }}
    >
      <StudioLighting />
      <Suspense fallback={null}>
        <LivingFormModel runtimeRef={runtimeRef} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}
