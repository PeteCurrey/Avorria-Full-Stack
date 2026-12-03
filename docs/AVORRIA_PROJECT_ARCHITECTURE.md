# Avorria Project Architecture

## Folder Structure

```text
.
├── .agents/skills/        # Six Avorria Antigravity workspace skills
├── assets/                # Blender source & offline production pipeline (not bundled)
│   ├── animations/        # Lightweight baked animation assets
│   ├── blend/             # Master .blend scenes
│   ├── exports/           # Staging .glb/.gltf exports
│   ├── previews/          # Lightweight .webp preview renders
│   ├── scripts/           # Blender Python (bpy) automation scripts
│   └── textures/          # Source & optimised textures
├── docs/                  # Environment, workflow, and architecture documentation
├── public/
│   ├── media/             # Optimised WebP/AVIF images and video assets
│   └── models/            # Production Draco-compressed .glb files served to Three.js
└── src/
    ├── animations/        # Shared Motion & GSAP presets, eases, and timeline helpers
    ├── app/               # Next.js 15 App Router routes, layouts, and global styles
    ├── components/        # Ordinary UI & editorial components (decoupled from 3D)
    ├── hooks/             # Reusable React hooks (e.g., usePrefersReducedMotion)
    ├── lib/               # Pure utilities and WebGL budget/capability helpers
    ├── scenes/            # Client-side Three.js / R3F scenes and 3D primitives
    └── styles/            # Design tokens (Avorria white-first palette)
```

## Architectural Decisions

1. **Next.js 15 App Router + React 19:** Enables server-rendered editorial/SEO content by default while isolating interactive WebGL canvases into explicit `'use client'` boundaries.
2. **Strict Separation of UI, Fallback, and 3D:** Ordinary UI lives in `src/components/`, the lightweight fallback lives in `src/scenes/LivingFormFallback.tsx`, and Three.js/R3F scenes (`src/scenes/LivingFormCanvas.tsx`) are loaded asynchronously via `next/dynamic(..., { ssr: false })` in `src/scenes/LivingFormDynamic.tsx`, keeping initial First Load JS at `195 kB`.
3. **Unified 3D Transformation & Interactive Previews:** `UniverseRuntimeState` (`src/lib/chapters.ts`) drives *The Living Form* across both GSAP `ScrollTrigger` chapters (`00`–`04`) and interactive opening-gallery discipline previews (`Digital Growth`, `Digital Experiences`, `Intelligent Systems`) inside a single `useFrame` loop.
4. **Tailwind CSS v4 + CSS Design Tokens:** Brand colors (`#FFFFFF`, `#F8F9FA`, `#0B132B`, `#1C2541`, `#0052FF`, `#FF5A1F`) are defined once in `src/styles/tokens.css` and mapped into Tailwind v4 via `@theme inline` in `src/app/globals.css`.
5. **Dual-Engine Animation Discipline:** `motion` handles declarative React UI transitions; `gsap` + `ScrollTrigger` handles scroll choreography. No duplicate animation libraries are installed.
6. **Hardware-Conscious Defaults:** `WEBGL_BUDGET` (`src/lib/webgl.ts`) enforces `dpr={[1, 1.5]}` and budget ceilings suitable for 8 GB RAM / 4 GB VRAM systems.

## Future Expansion Considerations

- **Section-by-Section 3D Worlds:** Each major scroll chapter can mount a dedicated scene module under `src/scenes/<chapter>/` behind a `Suspense` + static fallback boundary.
- **Asset Versioning:** Keep `.blend` sources in `assets/blend/` and only copy audited, Draco-compressed `.glb` files into `public/models/`.
- **Automated Visual QA:** Pair Playwright or Chrome DevTools MCP (`avorria-visual-qa`) with `pnpm build` before each creative milestone.
