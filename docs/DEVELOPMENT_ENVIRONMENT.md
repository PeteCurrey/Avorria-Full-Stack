# Avorria Development Environment

## Verified Machine Specifications

| Component | Verified Value |
| :--- | :--- |
| **OS** | macOS `26.7.3` (Build `25G342`) |
| **Architecture** | `x86_64` (Intel Mac) |
| **System Memory** | `8 GB` (`8,589,934,592` bytes) |
| **GPU** | `AMD Radeon Pro 5300` (PCIe x16, `4 GB` VRAM, Metal 3) |
| **Display** | Built-In Retina 5K LCD (`5120 x 2880`) |
| **Disk Space** | `466 GiB` total, `349 GiB` available (`22%` used) |

## Installed Software & Versions

| Tool | Version | Path |
| :--- | :--- | :--- |
| **Node.js** | `v26.13.1` | `/Users/petercurrey/.nvm/versions/node/v26.13.1/bin/node` |
| **npm** | `11.20.0` | `/Users/petercurrey/.nvm/versions/node/v26.13.1/bin/npm` |
| **pnpm** | `12.26.0` | `/Users/petercurrey/.nvm/versions/node/v26.13.1/bin/pnpm` |
| **Python 3 (System)** | `3.9.6` | `/usr/bin/python3` |
| **Git** | `2.50.1 (Apple Git-155)` | `/usr/bin/git` |
| **Blender** | `4.5.17 LTS` (`x86-64-v2`, Python `3.11.15`) | `/Applications/Blender.app/Contents/MacOS/Blender` |
| **Google Chrome** | `158.0.8127.107` | `/Applications/Google Chrome.app` |

## Package Dependencies

Core stack managed via `pnpm` in `package.json`:

- **Framework:** `next` (`15.x` App Router), `react` (`19.x`), `react-dom` (`19.x`)
- **Language & Styling:** `typescript` (`5.x`, strict mode), `tailwindcss` (`4.x`), `@tailwindcss/postcss`
- **3D & WebGL:** `three`, `@types/three`, `@react-three/fiber` (`9.x`), `@react-three/drei` (`10.x`)
- **Motion:** `motion` (`12.x`), `gsap` (`3.x`, including `ScrollTrigger`)

## Known Compatibility & Hardware Limitations

- **8 GB System RAM & 4 GB VRAM:** Running Blender UI, Next.js dev server, and Chrome DevTools simultaneously can cause memory pressure. Prefer headless Blender CLI runs (`--background`) and close unused heavy applications during WebGL QA.
- **5K Retina Display (`5120 x 2880`):** Native `devicePixelRatio` is `2`, which quadruples fragment shader load. `<Canvas>` is capped at `dpr={[1, 1.5]}` via `WEBGL_BUDGET`.
- **No Local Heavy Rendering:** Cycles path tracing and fluid/physics simulations should be offloaded to cloud rendering rather than run locally.
- **Node.js `v26.13.1`:** Newer than typical LTS (`20`/`22`). All project dependencies are verified against `v26.13.1` via `tsc`, `eslint`, and `next build`.
