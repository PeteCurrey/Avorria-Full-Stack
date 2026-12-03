---
name: threejs-engineering
description: >-
  Implements lightweight Three.js, @react-three/fiber, and @react-three/drei scenes in Next.js/React.
  Use when building 3D canvases, loading .glb assets, managing disposal, or integrating R3F with React.
---

# Three.js & React Three Fiber Engineering

Use this skill when writing or reviewing `three`, `@react-three/fiber`, or `@react-three/drei` code in Avorria.

## Stack & Separation of Concerns

- **Stack:** Next.js 15 App Router, React 19, TypeScript (`strict`), `@react-three/fiber@^9`, `@react-three/drei@^10`, `three`.
- **Modular architecture:** Keep 3D scenes and reusable 3D primitives in `src/scenes/` separate from ordinary UI components in `src/components/`.
- **SSR & Lazy Loading:** Isolate `<Canvas>` in `'use client'` components and load heavy 3D canvases via `next/dynamic(..., { ssr: false })` so server-rendered SEO content is never blocked.

## Runtime & Memory Rules

1. **Conservative Canvas defaults:** Cap `dpr={[1, 1.5]}` (critical on 5K Retina displays), use `gl={{ antialias: true, powerPreference: 'default' }}`, and use `frameloop="demand"` when scenes are static between interactions.
2. **Asset loading:** Load Draco-compressed `.glb` models from `public/models/` via `useGLTF` inside `<Suspense>` with a clean static/WebP fallback.
3. **Disposal & zero-allocation frames:** Never allocate `new THREE.Vector3()`, geometries, or materials inside `useFrame`. Dispose imperatively created GPU resources on unmount.
4. **Reduced motion & mobile:** Provide responsive mobile alternatives and respect `prefers-reduced-motion: reduce`.
