# Avorria Creative Production Workflow

## 1. Blender-to-GLB Workflow (Blender 4.5.17 LTS)

1. **Master Scenes:** Store `.blend` master files in `assets/blend/` (e.g., `assets/blend/living_form.blend` generated via `assets/scripts/build_living_form.py`). Use smooth shading, angle-limited bevels, and `WeightedNormal` (`keep_sharp=True`) for clean architectural silhouettes without excessive subdivision.
2. **Pre-Export Audit:** Run `assets/scripts/audit_asset.py` headlessly to verify triangle counts, material count, and texture dimensions:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/<name>.blend \
     --python assets/scripts/audit_asset.py
   ```
3. **Production GLB Export:** Run `assets/scripts/export_glb.py` to export `.glb` to `public/models/` (use `--no-draco` for compact `< 200 KB` models to avoid external WASM decoder fetches):
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/<name>.blend \
     --python assets/scripts/export_glb.py -- --out public/models/<name>.glb --no-draco
   ```
4. **Lightweight Previews:** Render `.webp` previews using `BLENDER_WORKBENCH` or low-sample `BLENDER_EEVEE_NEXT` via `assets/scripts/render_webp_preview.py`:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/<name>.blend \
     --python assets/scripts/render_webp_preview.py -- --out assets/previews/<name>.webp
   ```
5. **Cloud Rendering:** Offload high-resolution Cycles renders, multi-frame sequences, or heavy lighting bakes to cloud rendering with packed external data.

## 2. Asset Optimisation Standards

- **Geometry:** `< 50,000` triangles per hero web scene; `< 50` active draw calls (prefer `< 25` via merging/instancing).
- **Textures:** `<= 2048x2048` for hero assets, `<= 1024x1024` or `512x512` for secondary props; WebP/KTX2 compression.
- **Animations:** Bake only required keyframes; strip unused actions and empty datablocks before export.

## 3. Three.js & React Three Fiber Standards

- Isolate `<Canvas>` inside `'use client'` modules in `src/scenes/`.
- Lazy-load 3D scenes with `next/dynamic(..., { ssr: false })` so server-rendered SEO content renders immediately.
- Use `SceneViewport` defaults: `dpr={[1, 1.5]}`, `frameloop="demand"` when static, and `webglcontextlost` recovery.
- Never allocate vectors, geometries, or materials inside `useFrame`; dispose imperative resources on unmount.

## 4. Animation Workflow (`motion` + `gsap`)

- **`motion` (`motion/react`):** Declarative UI transitions, mount/unmount, and micro-interactions.
- **`gsap` + `ScrollTrigger`:** Imperative scroll choreography and 3D camera/timeline synchronisation.
- Wrap all GSAP setups in `gsap.context()` and revert on unmount.
- Gate animations with `prefers-reduced-motion` (`usePrefersReducedMotion` / `gsap.matchMedia()`).

## 5. Performance Requirements

- White-first palette (`#FFFFFF`, `#F8F9FA`, `#0B132B`, `#1C2541`, `#0052FF`, `#FF5A1F`) and `Work Sans` lightweight typography.
- No generic AI gradients, neural-network meshes, excessive particles, or heavy multi-pass post-processing.
- Verify LCP, CLS, console errors, and memory stability via Chrome DevTools MCP (`avorria-visual-qa`).
