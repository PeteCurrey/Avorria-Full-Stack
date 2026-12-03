"""Render a lightweight WebP preview image from a .blend file.

Uses Workbench or Eevee with conservative settings suitable for 8 GB Intel Macs.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background input.blend \
    --python assets/scripts/render_webp_preview.py -- --out assets/previews/output.webp
"""

import argparse
import os
import sys
import bpy


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser(description="Render lightweight WebP preview")
    parser.add_argument("--out", required=True, help="Output .webp file path")
    parser.add_argument("--width", type=int, default=1280, help="Render width (default: 1280)")
    parser.add_argument("--height", type=int, default=720, help="Render height (default: 720)")
    parser.add_argument(
        "--engine",
        choices=["BLENDER_EEVEE_NEXT", "BLENDER_WORKBENCH"],
        default="BLENDER_WORKBENCH",
        help="Lightweight render engine (default: BLENDER_WORKBENCH)",
    )
    return parser.parse_args(argv)


def main():
    args = parse_args()
    out_path = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    scene = bpy.context.scene
    scene.render.engine = args.engine
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 82
    scene.render.filepath = out_path

    if args.engine == "BLENDER_EEVEE_NEXT" and hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 16

    bpy.ops.render.render(write_still=True)
    print(f"[avorria] Rendered WebP preview -> {out_path}")


if __name__ == "__main__":
    main()
