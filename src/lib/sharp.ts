/**
 * AVORRIA — sharpness helpers.
 *
 * Rule 4 of the sharpness contract lives here: every canvas in the build
 * gets its backing store sized to the true device pixel ratio (capped at
 * 2, which is where the returns stop and the cost does not), and every
 * WebGL context is created with multisampling on.
 *
 * The directive this build is based on capped DPR at 1.75 with
 * `antialias: false`. On a retina panel that is visibly soft — it is the
 * single biggest source of blur in the original. Both are corrected.
 */

/** Device pixel ratio, clamped to a range worth paying for. */
export function crispDpr(max = 2): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, max);
}

/**
 * Size a 2D canvas so one CSS pixel maps to one device pixel.
 * Returns the ratio actually applied.
 */
export function sizeCanvas(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
  max = 2,
): number {
  const dpr = crispDpr(max);
  const w = Math.round(cssWidth * dpr);
  const h = Math.round(cssHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Keep upscaled draws from going soft if one ever slips through.
    ctx.imageSmoothingQuality = "high";
  }
  return dpr;
}

/** Settings every WebGLRenderer in this build is constructed with. */
export const RENDERER_SETTINGS = {
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
  // Needed so the particle field can be sampled for the loupe.
  preserveDrawingBuffer: false,
  stencil: false,
} as const;

/** Snap a value to whole device pixels so text never lands on a half-pixel. */
export function snapToPixel(value: number, dpr = crispDpr()): number {
  return Math.round(value * dpr) / dpr;
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Normalised progress of x across [a,b]. */
export const span = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
