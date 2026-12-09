# Avorria.com: build handoff

**Target:** the approved prototype "Avorria Final Direction", included in `reference/prototype/`. The homepage is `index.html` and the about page is `about.html`.

**Job:** port the prototype faithfully to production in Next.js. This is a port, not a redesign.

---

## 1. Why the first attempt went flat and 2D

The prototype's visuals are **not drawn in code**. They come from three sources:

| What you see | What it actually is |
|---|---|
| Watch hero: cogs turning, case opening, layers separating | A **photoreal pre-rendered film** (`movement.mp4`, 27 s, rendered in Higgsfield). Scroll position sets `video.currentTime`, so scrolling scrubs the film frame by frame. The steel-blue look is a **CSS grade** applied over the rose-gold render. |
| About page: glass monolith shatters, camera flies over Chicago | A second pre-rendered film (`journey.mp4`, 41 s), scrubbed by scroll in the same way. |
| Dot map of North America and Europe, the light arc between Chicago and London, the capability shapes | **three.js** particles built from **real coastline data** (`reference/coastline-land.b64.txt`) |
| Watch section (it assembles on scroll) | A real photo (`dial-face.jpg`) with SVG/CSS layers animated by scroll |

If you redraw any of these with SVG, CSS shapes or a canvas, the result is the flat 2D look we are replacing. **Use the films and the photos. Never recreate them.**

---

## 2. Non-negotiable rules

1. `reference/prototype/index.html` and `about.html` are the spec. Match the following exactly:
   - copy
   - section order
   - scroll lengths and progress ranges
   - easing and colours
   - fonts and spacing
   - interactions
   
   If something in the prototype seems wrong, ask. Do not "improve" it.
2. Never draw, illustrate or approximate the watch, the monolith, the city or the map. Any visual that comes from a file must come from that file.
3. **No placeholder art.** If a media file is missing, stop and say which file. Never substitute a drawn stand-in.
4. The theme is dark blue throughout, with no light sections. Electric blue `#3D7BFF` and electric green `#62F0A8` are occasional accents only.
5. Fonts:
   - Cormorant Garamond 300 / 300 italic for display type
   - Manrope 300/400 for body
   - Never bold
6. Standing build rules:
   - no fabricated statistics or testimonials
   - no hardcoded fallback data
   - affiliate links carry `rel="sponsored"`
   - completion claims need evidence from the production URL, not localhost only

---

## 3. Stack

- Next.js (App Router, TypeScript), deployed on Vercel
- GSAP 3.12 + ScrollTrigger with `scrub` for scroll animation. Never use IntersectionObserver for scroll-driven animation.
- Lenis smooth scroll, wired to `ScrollTrigger.update` as in the prototype
- three.js as an npm module. The prototype uses the r128 global from a CDN; port it to imports.
- Supabase for the contact form. Store submissions in a table and do not fake success.
- Each canvas or film section is a client component. Lazy-load three.js below the hero.

---

## 4. Media: files and how to prepare them

| File | Location in the prototype | Used by |
|---|---|---|
| `movement.mp4` (10.9 MB, 27 s) | **not included, see below** | Homepage hero |
| `poster.jpg` | `assets/` | Hero first frame / LCP image |
| `journey.mp4` (23.7 MB, 41 s, 720p) | `assets/` | About page film |
| `journey-poster.jpg` | `assets/` | About page first frame |
| `dial-face.jpg` | root | Watch section |
| `img/*.jpg` | `img/` | Capabilities, work showcase, cities |
| coastline data | `reference/coastline-land.b64.txt` | Particle map (base64, int16 lon/lat pairs × 10) |

> **`movement.mp4` is not in this package.** The export tool caps files at 4 MB, so Pete will supply it separately. It goes in `public/media/movement.mp4`. Build everything else and do not fake the hero while you wait.

### Make the scrubbing smooth (important)

Long-GOP H.264 stutters when scrubbed, especially in Safari. Prepare the films with `scripts/prepare-media.sh`, which builds two versions:

- **Hero (`movement`):** an image sequence: WebP frames at 24 fps over 0 to 13.4 s, about 320 frames, desktop 1920 px and mobile 960 px wide. Draw it to a `<canvas>` frame by frame from scroll progress (the approach Apple uses on product pages). Preload the first 30 frames, then stream the rest.
- **About film (`journey`):** an all-intra MP4 (every frame a keyframe) at 1080p and 720p, scrubbed through `currentTime`, as the prototype does.

Always show the poster until the first frame has drawn.

---

## 5. Homepage, section by section

All values come from the prototype. `p` is the section's scroll progress from 0 to 1.

### 5.1 Hero: the movement (`#movement`)

| Element | Behaviour |
|---|---|
| Section | `height: 560vh`, a sticky full-viewport stage, `margin-bottom: -100svh` so the next section sits under the stage's last screen |
| Film | Covers 0 to 13.4 s of the film over `p` 0 to 0.90. The frame is smoothed with a lerp of 0.12. |
| Grade | `filter: grayscale(.82) contrast(1.12) brightness(.86)`, plus an overlay `#2357E8` with `mix-blend-mode: color` at `opacity: .38`, a vignette and faint scanlines |
| Bezel | SVG: 120 ticks with numerals every 5. It rotates `p × 540°`, draws in over `p` 0 to 0.14, and a green dot sits at 12 o'clock. |
| Cursor | A radial electric-blue glow follows the pointer and gets brighter with scroll speed. The media layer has slight parallax (26 × 18 px). |
| Captions | Four captions, at `p` ranges [0, .20], [.24, .50], [.54, .79] and [.82, .92]. They fade with a 30 px rise and a blur of up to 6 px. |
| Layers | In caption 3 the five layers (Interface, Growth, Engineering, AI systems, Care) light up in turn across `p` 0.56 to 0.78. |
| HUD | Top right: "Movement running" with a green dot, the current layer, and a `T+ 00.00 s` film clock |
| Chapter rail | On the right: The movement / The case opens / Every layer / The escapement / The world. Clicking scrolls to that chapter. |
| Flashes | Screen-blend flashes at `p` 0.535 and 0.815 |
| Iris | Over `p` 0.90 to 1.0 a circular mask closes from the viewport diagonal to 0. The bezel rides the iris edge. The media scales up and rotates by −8°. The particle map is revealed underneath. Use `mask-image: radial-gradient`, because `clip-path` with blend modes left artefacts. |
| Hand-over | The map headline fades in over `p` 0.965 to 1.0 |

### 5.2 Map hero (`#top`)

- A three.js particle map of North America and Europe built from the coastline data, with live sun daylight shading
- Particle cities at Chicago and London with jewel markers, live times and the arc of light between them
- A magnifier loupe on hover
- Headline: "Built here. *Running everywhere.*"
- When you scroll on, the particles break apart and become the capability shapes

### 5.3 Remaining homepage sections

These follow the prototype exactly:

| Section | Content |
|---|---|
| `#manifesto` | Statement whose words light up as you scroll |
| `#cap` | Capabilities as particle shapes |
| `#handoff` | The watch, built from `dial-face.jpg`, that assembles on scroll, with the studio hours |
| `#how` | How we work |
| `#work` | Client showcase. The project names are placeholders: ask Pete for the real case studies. |
| `#contact` | Brief form, connected to Supabase |

### 5.4 About page (`about.html`)

- **Film:** `#film` is `900vh`, with `journey.mp4` mapped across all of `p`.
  - Nine captions and a seven-chapter rail, with the ranges given in the prototype
  - A Play/Pause button: playing drives the scroll; touching the wheel or the page stops playback
  - A cursor glow, a gradient progress bar, and a wash into the page background at the end
- **Sections:** who we are, what we do, where we are (live times), how we work, the people, and a call to action

---

## 6. Performance and accessibility

- LCP under 2.5 s: the poster image is the LCP element, so preload it.
- 60 fps while scrolling. Change only `transform`, `opacity` and the CSS variables. Pause three.js rendering when it is off screen.
- `prefers-reduced-motion`:
  - no scrubbing; show the poster and the captions as plain stacked text
  - the map renders static
  - Lenis is off
- On phones: the rail and HUD are hidden, the captions sit at the bottom, and the films use the 960 px or 720p versions.
- Images: use `next/image` for photos, but use plain `<canvas>` and `<video>` for the films.

---

## 7. Acceptance: prove it matches

1. Run the prototype with `npx serve reference/prototype` alongside the Next build.
2. Write a Playwright script that screenshots **both** of them at 1440×900 and 390×844, at these scroll points:
   - `#movement` at `p` = 0, 0.35, 0.65, 0.95 and 1.0
   - the map hero, `#cap`, `#handoff` and `#work`
   - the about film at `p` = 0.25 and 0.75
3. Compare the screenshots in pairs. They must read as the same page.
4. Use `channel: 'chrome'` in Playwright. Its bundled Chromium cannot play H.264, so videos show blank and look broken when they aren't.
5. There must be no console errors and nothing must stay on its placeholder. Show the screenshot pairs, then the production URL.

---

## 8. Build order

1. Scaffold the app with fonts, tokens, Lenis and GSAP. Build the hero with the image-sequence canvas, the grade, the bezel, the captions and the iris. **Stop and show screenshots against the prototype.**
2. Port the three.js map hero and the capability morph.
3. Build the manifesto, the watch section, how we work, work and contact.
4. Build the about page with the journey film.
5. Run the performance and reduced-motion pass, then deploy to Vercel and collect the evidence from section 7.
