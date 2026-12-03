---
name: blender-production
description: >-
  Manages Blender 4.5 LTS asset production on Intel macOS (8 GB RAM).
  Use when creating, auditing, exporting (.glb/.gltf), or rendering WebP previews for 3D assets.
---

# Blender Production (Blender 4.5.17 LTS — Intel macOS)

Use this skill when working with `.blend` master files, `.glb`/`.gltf` exports, WebP previews, textures, or Blender Python (`bpy`) scripts in `assets/`.

## Verified Environment

- **Executable:** `/Applications/Blender.app/Contents/MacOS/Blender` (`Blender 4.5.17 LTS`, Python `3.11.15`)
- **Hardware:** Intel `x86_64` Mac, `8 GB` RAM, `AMD Radeon Pro 5300` (4 GB VRAM, Metal 3).
- **Local vs Cloud:** Use Blender locally for modelling, Python scripting, `.glb` export, and lightweight `BLENDER_WORKBENCH` / low-sample `BLENDER_EEVEE_NEXT` `.webp` previews. Offload heavy Cycles renders or complex simulations to cloud rendering. Do not use Unreal Engine.

## Pipeline Commands

1. Store master `.blend` files in `assets/blend/`.
2. Audit geometry, materials, and texture budgets:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/<name>.blend \
     --python assets/scripts/audit_asset.py
   ```
3. Export Draco-compressed `.glb` (with WebP textures) to `public/models/` (or `assets/exports/`):
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/<name>.blend \
     --python assets/scripts/export_glb.py -- --out public/models/<name>.glb
   ```
4. Render a lightweight `.webp` preview to `assets/previews/`:
   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/<name>.blend \
     --python assets/scripts/render_webp_preview.py -- --out assets/previews/<name>.webp
   ```
