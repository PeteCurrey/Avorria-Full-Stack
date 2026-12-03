/**
 * Hardware-aware WebGL defaults for Avorria.
 * Capped DPR protects 8 GB / 4 GB VRAM systems on high-DPI Retina displays.
 */
export const WEBGL_BUDGET = {
  dpr: [1, 1.5] as [number, number],
  maxTriangles: 50_000,
  maxDrawCalls: 50,
  maxTextureSize: 2048,
} as const;

export function supportsWebGL2(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGL2RenderingContext && canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}
