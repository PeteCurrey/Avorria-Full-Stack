---
name: motion-engineering
description: >-
  Implements performant UI and scroll animations using motion and gsap in Next.js/React.
  Use when building transitions, ScrollTrigger timelines, layout animations, or reduced-motion support.
---

# Motion Engineering (`motion` & `gsap`)

Use this skill when implementing UI transitions with `motion` (`motion/react`) or choreographed scroll/timeline sequences with `gsap` and `ScrollTrigger`.

## Guidelines

1. **No duplicate animation libraries:** Use `motion` for declarative React mount/unmount, layout, and micro-interactions; use `gsap` + `ScrollTrigger` for imperative scroll choreography and coordinating 3D camera/scene timelines.
2. **Modular organisation:** Place shared motion presets, eases, and timeline helpers in `src/animations/`.
3. **GPU-composited properties only:** Animate `transform` and `opacity`; avoid animating layout-triggering properties (`width`, `height`, `top`, `left`) or heavy full-screen blurs.
4. **Strict cleanup:** Always wrap GSAP/ScrollTrigger setup in `gsap.context()` inside `useEffect`/`useLayoutEffect` and call `ctx.revert()` on unmount to prevent memory leaks.
5. **Accessibility:** Gate all motion with `prefers-reduced-motion` (`useReducedMotion()` in `motion`, `gsap.matchMedia()` in GSAP).
