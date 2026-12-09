# Avorria.com: standing rules for Claude Code

- The approved design is `reference/prototype/` (index.html and about.html). The full brief is in `HANDOFF.md`; read it before writing any code.
- This is a **faithful port**, not a redesign. Match the prototype's copy, timings, easing, colours, fonts and interactions exactly. If you think something should change, ask first.
- The visuals come from **files**: pre-rendered films (movement.mp4, journey.mp4), photos, and real coastline data for the three.js map. **Never** redraw the watch, monolith, city or map in SVG, CSS or canvas. Never use placeholder art. If a file is missing, stop and say which one.
- Dark blue theme throughout (`--bg #05080D`), with no light sections. Accents are electric blue `#3D7BFF` and electric green `#62F0A8`, used sparingly. Cormorant Garamond 300 and Manrope 300/400, never bold.
- GSAP ScrollTrigger with `scrub` and Lenis for all scroll motion. Never IntersectionObserver for scroll-driven animation.
- No fabricated statistics or testimonials, and no hardcoded fallback data.
- Completion means Playwright screenshot pairs (prototype vs build) as described in HANDOFF.md section 7, using `channel: 'chrome'` so H.264 plays, plus the production URL. Localhost alone isn't evidence.
