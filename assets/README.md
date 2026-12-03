# Avorria Asset Production Workflow (Blender 4.5 LTS — Intel macOS)

This directory defines the lightweight 3D asset production pipeline for Avorria on an **Intel Mac (`x86_64`) with 8 GB RAM**.

## Directory Structure

```text
assets/
├── blend/          # Master .blend source files (never shipped to web)
├── exports/        # Production .glb / .gltf exports (Draco / meshopt / KTX2-ready)
├── previews/       # Lightweight .webp preview renders & turntables
├── textures/       # Optimised source & packed textures (max 1K–2K)
├── animations/     # Lightweight baked action / glTF animation assets
└── scripts/        # Blender Python (bpy) automation scripts
```

## Hardware & Stability Rules (8 GB RAM / Intel macOS)

- **Never assume GPU capabilities without testing.** On Intel Macs with integrated/older GPUs, keep Blender viewport in **Solid** or lightweight **Material Preview** mode; avoid leaving Cycles viewport rendering active.
- **Avoid heavy local rendering.** Use Eevee (with low shadow/sample counts) or Workbench for quick `.webp` previews. Offload high-resolution Cycles renders or turntable sequences to cloud rendering.
- **Close heavy apps** (multiple browsers, Docker, local builds) while running Blender.
- **Texture budget:** Keep hero textures `<= 2048x2048` and secondary/prop textures `<= 1024x1024` (or `512x512`). Prefer `.webp` for 2D previews/UI textures and compressed glTF textures.
- **Geometry budget:** Target `< 30k–50k` triangles per hero web scene, apply modifiers non-destructively only at export, and strip unused datablocks before saving.

## Blender Python (`bpy`) Automation

Run scripts headlessly from the terminal (no UI overhead) once Blender 4.5 LTS is installed at `/Applications/Blender.app`:

```bash
# Export a .blend file to production .glb
/Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/example.blend \
  --python assets/scripts/export_glb.py -- --out assets/exports/example.glb

# Render a lightweight .webp preview (Workbench / Eevee)
/Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/example.blend \
  --python assets/scripts/render_webp_preview.py -- --out assets/previews/example.webp

# Audit polygon count, materials, and texture sizes
/Applications/Blender.app/Contents/MacOS/Blender --background assets/blend/example.blend \
  --python assets/scripts/audit_asset.py
```

## Cloud Rendering

For heavy lighting bakes, high-res stills, or multi-frame Cycles sequences, package the `.blend` file with packed external data (`File -> External Data -> Pack Resources`) and render on a cloud render farm rather than locally.
