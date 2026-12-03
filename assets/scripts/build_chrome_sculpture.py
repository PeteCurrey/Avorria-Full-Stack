"""Build the new Avorria Living Form — Liquid Chrome Sculpture (Creative Rebuild 003).

Creates:
  - LivingFormChrome: Continuous swept, twisting, variable-thickness liquid-chrome
    ribbon sculpture with 3 glTF morph targets (Growth, Experiences, Intelligence).
  - GalleryPlinth: Minimal matte architectural plinth grounding the sculpture.

Preserves assets/blend/living_form.blend untouched.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/build_chrome_sculpture.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def catmull_rom(pts, t):
    """Evaluate closed/clamped Catmull-Rom spline at t in [0, 1]."""
    n = len(pts) - 1
    scaled = max(0.0, min(n - 1e-6, t * n))
    idx = int(scaled)
    u = scaled - idx

    p0 = pts[max(0, idx - 1)]
    p1 = pts[idx]
    p2 = pts[min(n, idx + 1)]
    p3 = pts[min(n, idx + 2)]

    u2 = u * u
    u3 = u2 * u
    return 0.5 * (
        (2.0 * p1)
        + (-p0 + p2) * u
        + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
        + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3
    )


def build_sculpture_positions(mode="basis", stations=68, profile_pts=24):
    """Generate vertex positions for Basis or a morph target with identical topology."""
    if mode == "basis":
        ctrl = [
            Vector((-0.26, 0.04, 0.02)),
            Vector((0.28, -0.10, 0.24)),
            Vector((0.62, 0.14, 0.68)),
            Vector((0.22, 0.28, 1.08)),
            Vector((-0.34, -0.06, 1.32)),
            Vector((-0.44, -0.22, 1.82)),
            Vector((-0.14, 0.06, 2.24)),
        ]
        twist_total = math.radians(155)
        width_scale = 1.0
    elif mode == "growth":
        # Outward & upward expansion
        ctrl = [
            Vector((-0.24, 0.04, 0.02)),
            Vector((0.42, -0.14, 0.28)),
            Vector((0.86, 0.18, 0.78)),
            Vector((0.38, 0.34, 1.24)),
            Vector((-0.26, -0.08, 1.56)),
            Vector((-0.58, -0.26, 2.08)),
            Vector((-0.22, 0.12, 2.52)),
        ]
        twist_total = math.radians(175)
        width_scale = 1.08
    elif mode == "experiences":
        # Sweeping horizontal spatial wave
        ctrl = [
            Vector((-0.34, 0.08, 0.02)),
            Vector((0.36, -0.28, 0.26)),
            Vector((0.78, 0.24, 0.64)),
            Vector((0.18, 0.44, 1.02)),
            Vector((-0.52, -0.18, 1.28)),
            Vector((-0.62, -0.32, 1.72)),
            Vector((-0.06, 0.22, 2.10)),
        ]
        twist_total = math.radians(210)
        width_scale = 1.15
    else:  # intelligence
        # Coiled, balanced architectural equilibrium
        ctrl = [
            Vector((-0.18, 0.02, 0.02)),
            Vector((0.22, -0.08, 0.32)),
            Vector((0.46, 0.12, 0.76)),
            Vector((0.12, 0.20, 1.18)),
            Vector((-0.24, -0.05, 1.48)),
            Vector((-0.28, -0.14, 1.92)),
            Vector((-0.02, 0.02, 2.28)),
        ]
        twist_total = math.radians(130)
        width_scale = 0.88

    centers = [catmull_rom(ctrl, i / stations) for i in range(stations + 1)]
    tangents = []
    for i in range(stations + 1):
        if i == 0:
            t_vec = (centers[1] - centers[0]).normalized()
        elif i == stations:
            t_vec = (centers[i] - centers[i - 1]).normalized()
        else:
            t_vec = (centers[i + 1] - centers[i - 1]).normalized()
        tangents.append(t_vec)

    # Parallel transport frame
    normals = []
    ref = Vector((0.0, 1.0, 0.0))
    n0 = (ref - tangents[0] * ref.dot(tangents[0])).normalized()
    normals.append(n0)
    for i in range(1, stations + 1):
        prev_t = tangents[i - 1]
        cur_t = tangents[i]
        axis = prev_t.cross(cur_t)
        if axis.length > 1e-6:
            angle = prev_t.angle(cur_t)
            rot = Matrix.Rotation(angle, 3, axis.normalized())
            normals.append((rot @ normals[-1]).normalized())
        else:
            normals.append(normals[-1])

    positions = []
    for i in range(stations + 1):
        u = i / stations
        c = centers[i]
        t_vec = tangents[i]
        n_vec = normals[i]
        b_vec = t_vec.cross(n_vec).normalized()

        # Organic variable width & thickness (sleek sculptural fold)
        env = math.sin(u * math.pi)
        w = (0.14 + 0.34 * (env ** 0.75)) * width_scale
        d = 0.055 + 0.095 * math.sin(u * math.pi * 0.92)
        # Taper smoothly at base & tip
        end_taper = min(1.0, math.sin(u * math.pi) * 2.6 + 0.14)
        w *= end_taper
        d *= end_taper

        ang_twist = u * twist_total
        cos_tw, sin_tw = math.cos(ang_twist), math.sin(ang_twist)
        rx = n_vec * cos_tw + b_vec * sin_tw
        ry = -n_vec * sin_tw + b_vec * cos_tw

        for j in range(profile_pts):
            phi = (2.0 * math.pi * j) / profile_pts
            # Flattened super-ellipse cross-section for liquid-metal ribbon feel
            cp = math.cos(phi)
            sp = math.sin(phi)
            px = math.copysign(abs(cp) ** 0.85, cp) * w
            py = math.copysign(abs(sp) ** 1.15, sp) * d
            positions.append(c + rx * px + ry * py)

    # Start cap center & end cap center
    positions.append(centers[0] - tangents[0] * 0.03)
    positions.append(centers[-1] + tangents[-1] * 0.04)
    return positions


def create_chrome_sculpture(mat_chrome):
    stations = 68
    profile_pts = 24
    basis_pos = build_sculpture_positions("basis", stations, profile_pts)

    mesh = bpy.data.meshes.new("LivingFormChromeMesh")
    obj = bpy.data.objects.new("LivingFormChrome", mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    bm_verts = [bm.verts.new(p) for p in basis_pos]

    for i in range(stations):
        r0 = i * profile_pts
        r1 = (i + 1) * profile_pts
        for j in range(profile_pts):
            jn = (j + 1) % profile_pts
            bm.faces.new((bm_verts[r0 + j], bm_verts[r0 + jn], bm_verts[r1 + jn], bm_verts[r1 + j]))

    start_cap_idx = (stations + 1) * profile_pts
    end_cap_idx = start_cap_idx + 1
    for j in range(profile_pts):
        jn = (j + 1) % profile_pts
        bm.faces.new((bm_verts[start_cap_idx], bm_verts[jn], bm_verts[j]))
        r_last = stations * profile_pts
        bm.faces.new((bm_verts[end_cap_idx], bm_verts[r_last + j], bm_verts[r_last + jn]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj.data.materials.append(mat_chrome)

    # Add glTF Morph Targets (Shape Keys)
    obj.shape_key_add(name="Basis", from_mix=False)
    for key_name, mode in [("Growth", "growth"), ("Experiences", "experiences"), ("Intelligence", "intelligence")]:
        sk = obj.shape_key_add(name=key_name, from_mix=False)
        target_pos = build_sculpture_positions(mode, stations, profile_pts)
        for idx, co in enumerate(target_pos):
            sk.data[idx].co = co

    return obj


def create_plinth(mat_plinth):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, -0.34))
    plinth = bpy.context.active_object
    plinth.name = "GalleryPlinth"
    plinth.scale = (0.96, 0.78, 0.68)
    bpy.ops.object.transform_apply(scale=True)

    bev = plinth.modifiers.new(name="Bevel", type="BEVEL")
    bev.width = 0.012
    bev.segments = 2
    bev.limit_method = "ANGLE"
    bev.angle_limit = math.radians(30)

    plinth.data.materials.append(mat_plinth)
    return plinth


def setup_gallery_preview():
    bpy.ops.object.camera_add(location=(0.2, -5.2, 1.35))
    cam = bpy.context.active_object
    cam.name = "GalleryCamera"
    direction = Vector((0.0, 0.0, 0.92)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 45
    bpy.context.scene.camera = cam

    # Studio window lights for chrome reflections
    bpy.ops.object.light_add(type="AREA", location=(4.2, -1.8, 3.2))
    l1 = bpy.context.active_object
    l1.data.energy = 320
    l1.data.size = 4.5

    bpy.ops.object.light_add(type="AREA", location=(-4.0, -2.5, 2.4))
    l2 = bpy.context.active_object
    l2.data.energy = 180
    l2.data.size = 3.5

    world = bpy.data.worlds.new("ChromeGalleryWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.95, 0.96, 0.98, 1.0)
    bg.inputs["Strength"].default_value = 1.0


def main():
    clear_scene()

    mat_chrome = bpy.data.materials.new("AvorriaLiquidChrome")
    mat_chrome.use_nodes = True
    bsdf = mat_chrome.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.94, 0.95, 0.97, 1.0)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = 0.055
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.35
        bsdf.inputs["Coat Roughness"].default_value = 0.03

    mat_plinth = bpy.data.materials.new("AvorriaGalleryPlinth")
    mat_plinth.use_nodes = True
    pbsdf = mat_plinth.node_tree.nodes["Principled BSDF"]
    pbsdf.inputs["Base Color"].default_value = (0.045, 0.055, 0.085, 1.0)
    pbsdf.inputs["Metallic"].default_value = 0.15
    pbsdf.inputs["Roughness"].default_value = 0.58

    create_chrome_sculpture(mat_chrome)
    create_plinth(mat_plinth)
    setup_gallery_preview()

    os.makedirs("assets/blend", exist_ok=True)
    blend_path = os.path.abspath("assets/blend/living_form_chrome.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[avorria] Saved new Chrome Living Form master -> {blend_path}")


if __name__ == "__main__":
    main()
