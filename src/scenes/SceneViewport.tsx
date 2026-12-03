"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useState, type ReactNode } from "react";
import { WEBGL_BUDGET } from "@/lib/webgl";

interface SceneViewportProps {
  children: ReactNode;
  className?: string;
  frameloop?: "always" | "demand" | "never";
}

/**
 * Isolated client-side R3F viewport with conservative DPR and context-loss handling.
 */
export function SceneViewport({
  children,
  className = "h-full w-full",
  frameloop = "demand",
}: SceneViewportProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface text-xs text-charcoal/70">
        3D viewport paused to preserve graphics memory.
      </div>
    );
  }

  return (
    <div className={className}>
      <Canvas
        dpr={WEBGL_BUDGET.dpr}
        frameloop={frameloop}
        gl={{ antialias: true, powerPreference: "default" }}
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
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
