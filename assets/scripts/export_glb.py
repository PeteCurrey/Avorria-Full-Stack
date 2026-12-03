"""Blender 4.5 LTS headless GLB export script for Avorria web assets.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background input.blend \
    --python assets/scripts/export_glb.py -- --out assets/exports/output.glb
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
    parser = argparse.ArgumentParser(description="Export .blend to optimised .glb")
    parser.add_argument("--out", required=True, help="Output .glb file path")
    parser.add_argument(
        "--draco",
        action="store_true",
        default=True,
        help="Enable Draco mesh compression (default: True)",
    )
    parser.add_argument(
        "--no-draco",
        action="store_false",
        dest="draco",
        help="Disable Draco mesh compression",
    )
    parser.add_argument(
        "--animations",
        action="store_true",
        default=True,
        help="Export lightweight baked animations (default: True)",
    )
    return parser.parse_args(argv)


def main():
    args = parse_args()
    out_path = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="WEBP",
        export_animations=args.animations,
        export_frame_range=True,
        export_optimize_animation_size=True,
        export_draco_mesh_compression_enable=args.draco,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )
    print(f"[avorria] Exported GLB -> {out_path}")


if __name__ == "__main__":
    main()
