---
name: webgl-optimisation
description: >-
  Optimises WebGL/Three.js scenes for low-memory Intel Macs and integrated GPUs.
  Use when profiling frame rates, reducing draw calls, compressing textures/meshes, or debugging WebGL context loss.
---

# WebGL Optimisation

Use this skill when auditing or optimising Three.js / React Three Fiber performance, memory usage, and GPU load.

## Hardware & Browser Targets

- Verified dev target: Intel `x86_64` Mac, `8 GB` system RAM, `AMD Radeon Pro 5300` (4 GB VRAM), 5K Retina display.
- **Never assume GPU capabilities without testing.** Provide graceful degradation if WebGL2 is unavailable and handle `webglcontextlost` cleanly.

## Budgets & Techniques

- **Pixel ratio:** Cap `dpr={[1, 1.5]}` to avoid rendering 5K/4K full-resolution WebGL framebuffers.
- **Draw calls:** Keep active draw calls `< 50` (ideally `< 25`) via mesh merging and `InstancedMesh`.
- **Geometry & textures:** Keep hero scenes `< 50,000` triangles; cap textures at `2048px` (prefer `1024px` or `512px`) using WebP/Draco.
- **Lighting & post-processing:** Avoid expensive multi-pass `EffectComposer` chains; prefer baked lighting, matcaps, or lightweight studio/environment lighting.
- **Visibility:** Pause or use `frameloop="demand"` when canvases are off-screen (`IntersectionObserver`) or when the tab is hidden.
