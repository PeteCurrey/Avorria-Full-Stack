---
name: avorria-visual-qa
description: >-
  Performs visual, accessibility, and runtime performance QA on Avorria web pages using Chrome DevTools MCP.
  Use when verifying rendered 3D scenes, animations, layout stability, console errors, or Core Web Vitals.
---

# Avorria Visual QA

Use this skill when verifying rendered pages, WebGL canvases, animations, and performance in a live browser.

## Available Tooling

- Use the installed **Chrome DevTools** MCP skills (`chrome-devtools`, `a11y-debugging`, `debug-optimize-lcp`, `memory-leak-debugging`) with Google Chrome (`158.x` verified).
- Do not invent unavailable browser or Blender MCP integrations.

## QA Checklist

1. **Art-direction conformance:** Confirm white-first palette (`#FFFFFF`, `#F8F9FA`, `#0B132B`, `#1C2541`, `#0052FF`, `#FF5A1F`), `Work Sans` typography, and absence of generic AI gradients/blobs.
2. **Console & WebGL health:** Zero uncaught exceptions, zero hydration mismatches, and zero `WebGLRenderer: Context Lost` errors.
3. **Memory & frame pacing:** Close unrelated heavy apps during QA; verify JS heap stays stable across navigation (no leaked geometries, textures, or GSAP contexts).
4. **Performance & accessibility:** Verify `<Canvas>` is lazy-loaded, does not block SSR/LCP, respects `dpr={[1, 1.5]}`, and renders cleanly on mobile and under `prefers-reduced-motion: reduce`.
