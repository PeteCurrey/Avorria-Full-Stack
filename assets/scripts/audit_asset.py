"""Audit a .blend file for web 3D budgets (triangles, materials, textures, animations).

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background input.blend \
    --python assets/scripts/audit_asset.py
"""

import bpy


def main():
    depsgraph = bpy.context.evaluated_depsgraph_get()
    total_tris = 0
    mesh_count = 0

    for obj in bpy.context.scene.objects:
        if obj.type == "MESH":
            mesh_count += 1
            eval_obj = obj.evaluated_get(depsgraph)
            mesh = eval_obj.to_mesh()
            mesh.calc_loop_triangles()
            tris = len(mesh.loop_triangles)
            total_tris += tris
            eval_obj.to_mesh_clear()
            print(f"  Mesh: {obj.name} -> {tris} tris")

    print(f"[avorria] Meshes: {mesh_count}, Total Triangles: {total_tris}")
    if total_tris > 50000:
        print("[avorria] WARNING: Triangle count exceeds 50k web budget.")

    print(f"[avorria] Materials: {len(bpy.data.materials)}")
    for img in bpy.data.images:
        w, h = img.size[0], img.size[1]
        if w > 0 or h > 0:
            flag = " [OVERSIZED > 2048]" if max(w, h) > 2048 else ""
            print(f"  Image: {img.name} ({w}x{h}){flag}")

    print(f"[avorria] Actions (Animations): {len(bpy.data.actions)}")
    for act in bpy.data.actions:
        f_start, f_end = act.frame_range
        print(f"  Action: {act.name} (frames {f_start:.0f}-{f_end:.0f})")


if __name__ == "__main__":
    main()
