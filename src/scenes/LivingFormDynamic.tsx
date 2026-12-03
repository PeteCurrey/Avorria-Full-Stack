"use client";

import dynamic from "next/dynamic";
import type { MutableRefObject } from "react";
import type { UniverseRuntimeState } from "@/lib/chapters";
import { LivingFormFallback } from "./LivingFormFallback";

const LazyLivingFormCanvas = dynamic(() => import("./LivingFormCanvas"), {
  ssr: false,
  loading: () => <LivingFormFallback />,
});

interface LivingFormDynamicProps {
  runtimeRef: MutableRefObject<UniverseRuntimeState>;
  reducedMotion: boolean;
}

export function LivingFormDynamic({
  runtimeRef,
  reducedMotion,
}: LivingFormDynamicProps) {
  return <LazyLivingFormCanvas runtimeRef={runtimeRef} reducedMotion={reducedMotion} />;
}
