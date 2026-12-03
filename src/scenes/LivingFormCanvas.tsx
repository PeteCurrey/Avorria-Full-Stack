"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useState, type MutableRefObject } from "react";
import type { UniverseRuntimeState } from "@/lib/chapters";
import { WEBGL_BUDGET } from "@/lib/webgl";
import { LivingFormModel } from "./LivingFormModel";
import { StudioLighting } from "./StudioLighting";

interface LivingFormCanvasProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
  reducedMotion: boolean;
}

export function LivingFormFallback() {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      aria-label="Avorria Living Form architectural sculpture preview"
    >
      <div className="relative h-56 w-56 border border-navy/15">
        <div className="absolute inset-6 border border-electric/40" />
        <div className="absolute top-1/2 left-1/2 h-24 w-px -translate-x-1/2 -translate-y-1/2 bg-navy/40" />
        <div className="absolute top-6 right-6 h-2 w-2 rounded-full bg-accent" />
      </div>
    </div>
  );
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
