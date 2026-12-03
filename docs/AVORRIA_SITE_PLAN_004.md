# Avorria — Complete Website Architecture & Implementation Plan (Directive 004)

## 1. Complete Sitemap

- `/` — **Lobby** (Immersive Chrome Gallery + Living Form + complete commercial journey)
- `/capabilities` — **Capabilities Overview** (Interconnected discipline system)
  - `/capabilities/digital-growth` — Digital Growth
  - `/capabilities/digital-experiences` — Digital Experiences
  - `/capabilities/intelligent-systems` — Intelligent Systems
- `/work` — **Selected Work** (Editorial showcase with explicitly labelled Avorria concept projects & reusable templates)
- `/experiments` — **Experiments** (Live working 3D, interface, and AI demonstrations)
- `/intelligence` — **Intelligence** (Practical business AI applications & operational systems)
- `/about` — **About** (Studio philosophy, standards, and engineering culture)
- `/start-a-project` — **Start a Project** (Full commercial project-intake journey)
- `/sitemap.xml` (`src/app/sitemap.ts`) & `/robots.txt` (`src/app/robots.ts`)

---

## 2. Page-by-Page Content & Visual Direction

| Route | Visual Environment | Primary Focus |
| :--- | :--- | :--- |
| `/` | White Gallery (`#FFFFFF`), Material Lab (`#F8F9FA`), Intelligence Space (`#0B132B`) | Living Form arrival, 3 disciplines, Avorria intro, concept demonstrations, 5-step process, why Avorria, CTA |
| `/capabilities` | White Gallery + discipline-tinted architectural bands | How Growth, Experiences, and Intelligence reinforce one another |
| `/capabilities/digital-growth` | Material Laboratory (`#F8F9FA`) | SEO, paid acquisition, CRO, analytics, commercial strategy |
| `/capabilities/digital-experiences` | Pure White Studio (`#FFFFFF`) | Web strategy, Next.js/React engineering, WebGL, e-commerce, digital products |
| `/capabilities/intelligent-systems` | Intelligence Space (`#0B132B`) | AI strategy, workflow automation, RAG/knowledge systems, custom AI apps |
| `/work` | Editorial White (`#FFFFFF`) | Large-scale architectural project frames; explicitly labelled Avorria concept studies |
| `/experiments` | High-contrast Gallery (`#F8F9FA` / `#0B132B`) | Live interactive WebGL, motion, and AI workflow demonstrations |
| `/intelligence` | Intelligence Space (`#0B132B` + `#FFFFFF` sections) | Practical business operations, customer experience, data processing, decision support |
| `/about` | Editorial White (`#FFFFFF`) | Studio ethos, craft standards, engineering discipline |
| `/start-a-project` | Clean Architectural Intake (`#FFFFFF` / `#F8F9FA`) | Commercial scope, objectives, challenges, budget range, timescale |

---

## 3. Shared Design & Signature Visual System

- **Palette:** `#FFFFFF` (Primary), `#F8F9FA` (Material Lab), `#0B132B` (Navy/Intelligence), `#1C2541` (Charcoal), `#0052FF` (Electric Blue), `#FF5A1F` (Restrained Orange).
- **Typography:** `Work Sans` (`200` Extra Light display, `300` Light body, `400` Regular UI).
- **Signature Motifs:** Hairline `1px` architectural rules, `01`–`05` index telemetry, sharp square/minimal-radius framing, and Living Form materials/lighting motifs without repeating the full 3D canvas on every page.

---

## 4. Component Architecture

- `src/components/SiteHeader.tsx` — Unified navigation (`Capabilities`, `Work`, `Experiments`, `Intelligence`, `About`, `Start a Project`) + optional Lobby chapter telemetry.
- `src/components/SiteFooter.tsx` — Structured multi-column studio footer with sitemap links and commercial positioning.
- `src/components/ProcessSection.tsx` — Sticky editorial `01 Discover` → `05 Evolve` section.
- `src/components/LobbyCommercialSections.tsx` — Post-gallery editorial sections for `/` (Introduction, Demonstrations, How We Work, Why Avorria, Final CTA).
- `src/components/EnquiryPanel.tsx` — Quick accessible slide-over brief drawer (retained for instant conversion from `/`), complemented by `/start-a-project`.
- `src/scenes/` — Isolated lazy-loaded 3D (`LivingFormDynamic`, `LivingFormCanvas`, `LivingFormModel`, `ChromeGallery`, `StudioLighting`, `LivingFormFallback`).

---

## 5. SEO & Structured Data Architecture

- Unique `Metadata` (`title`, `description`, `openGraph`) per route.
- JSON-LD `Organization` & `ProfessionalService` schema on `/`.
- Semantic `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>` landmarks and single `<h1>` per page.
- `src/app/sitemap.ts` and `src/app/robots.ts`.

---

## 6. Staged Implementation Sequence

- **Stage 1:** Complete Lobby Homepage (`/`) + `SiteHeader` / `SiteFooter` / `sitemap.ts` / `robots.ts` + JSON-LD.
- **Stage 2:** `/capabilities` overview + `/capabilities/digital-growth`, `/capabilities/digital-experiences`, `/capabilities/intelligent-systems`.
- **Stage 3:** `/work` + `/experiments` (with live interactive demonstrations).
- **Stage 4:** `/intelligence` + `/about`.
- **Stage 5:** `/start-a-project` full commercial intake journey.
- **Stage 6:** Full-site responsive, accessibility, SEO, and performance QA.
