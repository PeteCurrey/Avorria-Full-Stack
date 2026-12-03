"""Build The Living Form — Avorria's signature architectural 3D sculpture (Refinement 002).

Creates three interlocking, named geometric assemblies for R3F transformation:
  1. CoreMonolith + IntelligenceSpine (Intelligent Systems)
  2. ExperienceRibbon_1 + ExperienceRibbon_2 (Digital Experiences)
  3. GrowthVector_1..3 + DatumMarker (Digital Growth)

Refinement 002 improvements:
  - Higher radial/vertical resolution on CoreMonolith (32 rings) and ExperienceRibbon (56 steps)
  - Smooth shading + Bevel + WeightedNormal (keep_sharp=True) for silhouette continuity
  - Brighter brushed-chrome and satin-anodized navy PBR tuning for architectural studio lighting

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/build_living_form.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Euler, Vector


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def make_material(
    name,
    base_color,
    metallic=0.0,
    roughness=0.4,
    transmission=0.0,
    coat=0.0,
    emission=None,
    emission_strength=0.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def apply_smooth_with_weighted_bevel(obj, bevel_width=0.012, bevel_segments=2):
    for poly in obj.data.polygons:
        poly.use_smooth = True

    bevel = obj.modifiers.new(name="Bevel", type="BEVEL")
    bevel.width = bevel_width
    bevel.segments = bevel_segments
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = math.radians(32)
    bevel.harden_normals = True

    wn = obj.modifiers.new(name="WeightedNormal", type="WEIGHTED_NORMAL")
    wn.keep_sharp = True


def create_core_monolith(mat_navy, mat_blue):
    """Smoothly twisted architectural hexagonal prism core + glowing precision spine."""
    mesh = bpy.data.meshes.new("CoreMonolithMesh")
    obj = bpy.data.objects.new("CoreMonolith", mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    rings = 32
    height = 2.2
    sides = 6
    ring_verts = []
    for i in range(rings + 1):
        t = i / rings
        z = (t - 0.5) * height
        twist = t * math.radians(55)
        scale = 0.34 * (1.0 - 0.24 * abs(t - 0.5) * 2.0)
        verts = []
        for s in range(sides):
            ang = twist + (2.0 * math.pi * s) / sides
            x = math.cos(ang) * scale
            y = math.sin(ang) * scale * 0.78
            verts.append(bm.verts.new((x, y, z)))
        if i > 0:
            prev = ring_verts[-1]
            for s in range(sides):
                s_next = (s + 1) % sides
                bm.faces.new((prev[s], prev[s_next], verts[s_next], verts[s]))
        else:
            bm.faces.new(list(reversed(verts)))
        ring_verts.append(verts)
        if i == rings:
            bm.faces.new(verts)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj.data.materials.append(mat_navy)
    apply_smooth_with_weighted_bevel(obj, bevel_width=0.014, bevel_segments=3)

    # Precision electric-blue core datum spine
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.135, depth=1.65, location=(0, 0, 0))
    spine = bpy.context.active_object
    spine.name = "IntelligenceSpine"
    for poly in spine.data.polygons:
        poly.use_smooth = True
    spine.data.materials.append(mat_blue)
    return obj, spine


def create_experience_ribbon(mat_glass):
    """Two high-continuity cantilevered architectural curved blades wrapping the core."""
    ribbons = []
    for idx, (z_off, rot_z, tilt_x) in enumerate([(-0.18, 0.0, 0.28), (0.22, math.pi, -0.24)]):
        mesh = bpy.data.meshes.new(f"ExperienceRibbonMesh_{idx}")
        obj = bpy.data.objects.new(f"ExperienceRibbon_{idx + 1}", mesh)
        bpy.context.collection.objects.link(obj)

        bm = bmesh.new()
        steps = 56
        arc_span = math.radians(215)
        r_inner = 0.62
        r_outer = 0.88
        thickness = 0.045

        top_in, top_out, bot_in, bot_out = [], [], [], []
        for i in range(steps + 1):
            t = i / steps
            ang = -arc_span * 0.5 + t * arc_span
            z_wave = math.sin(t * math.pi) * 0.42 - 0.12
            cos_a, sin_a = math.cos(ang), math.sin(ang)

            top_in.append(bm.verts.new((cos_a * r_inner, sin_a * r_inner, z_wave + thickness * 0.5)))
            top_out.append(bm.verts.new((cos_a * r_outer, sin_a * r_outer, z_wave + thickness * 0.5)))
            bot_in.append(bm.verts.new((cos_a * r_inner, sin_a * r_inner, z_wave - thickness * 0.5)))
            bot_out.append(bm.verts.new((cos_a * r_outer, sin_a * r_outer, z_wave - thickness * 0.5)))

        for i in range(steps):
            bm.faces.new((top_in[i], top_out[i], top_out[i + 1], top_in[i + 1]))
            bm.faces.new((bot_out[i], bot_in[i], bot_in[i + 1], bot_out[i + 1]))
            bm.faces.new((top_out[i], bot_out[i], bot_out[i + 1], top_out[i + 1]))
            bm.faces.new((bot_in[i], top_in[i], top_in[i + 1], bot_in[i + 1]))

        bm.faces.new((top_in[0], bot_in[0], bot_out[0], top_out[0]))
        bm.faces.new((top_out[-1], bot_out[-1], bot_in[-1], top_in[-1]))

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()

        obj.location = (0, 0, z_off)
        obj.rotation_euler = Euler((tilt_x, 0.12 if idx == 0 else -0.12, rot_z), "XYZ")
        obj.data.materials.append(mat_glass)
        apply_smooth_with_weighted_bevel(obj, bevel_width=0.008, bevel_segments=2)
        ribbons.append(obj)
    return ribbons


def create_growth_vectors(mat_chrome, mat_orange):
    """Three asymmetric brushed-chrome architectural fins + restrained orange datum pin."""
    fins = []
    configs = [
        (0.0, 0.58, 0.95, 0.04, 0.42),
        (math.radians(125), 0.64, 1.12, 0.035, -0.25),
        (math.radians(248), 0.54, 0.82, 0.035, 0.15),
    ]
    for idx, (angle, radius, height, thick, z_shift) in enumerate(configs):
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        fin = bpy.context.active_object
        fin.name = f"GrowthVector_{idx + 1}"
        fin.scale = (0.28, thick, height)
        bpy.ops.object.transform_apply(scale=True)

        bm = bmesh.new()
        bm.from_mesh(fin.data)
        for v in bm.verts:
            if v.co.z > 0:
                v.co.x *= 0.62
                v.co.z += 0.12 if v.co.x > 0 else -0.08
        bm.to_mesh(fin.data)
        bm.free()

        fin.location = (math.cos(angle) * radius, math.sin(angle) * radius, z_shift)
        fin.rotation_euler = Euler((0.08, -0.12, angle), "XYZ")
        fin.data.materials.append(mat_chrome)
        apply_smooth_with_weighted_bevel(fin, bevel_width=0.006, bevel_segments=2)
        fins.append(fin)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=0.055, location=(0.76, 0.14, 0.62))
    datum = bpy.context.active_object
    datum.name = "DatumMarker"
    for poly in datum.data.polygons:
        poly.use_smooth = True
    datum.data.materials.append(mat_orange)
    return fins, datum


def setup_studio_lighting_and_camera():
    bpy.ops.object.camera_add(location=(3.5, -3.7, 1.5))
    cam = bpy.context.active_object
    cam.name = "StudioCamera"
    direction = Vector((0, 0, 0.05)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 45
    bpy.context.scene.camera = cam

    bpy.ops.object.light_add(type="AREA", location=(3.8, -2.8, 4.2))
    key = bpy.context.active_object
    key.name = "GalleryKeyLight"
    key.data.energy = 210
    key.data.size = 3.5

    bpy.ops.object.light_add(type="AREA", location=(-3.4, 3.0, 2.8))
    rim = bpy.context.active_object
    rim.name = "GalleryRimLight"
    rim.data.energy = 150
    rim.data.size = 3.0

    world = bpy.data.worlds.new("GalleryWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.97, 0.98, 0.99, 1.0)
    bg.inputs["Strength"].default_value = 0.95


def main():
    clear_scene()

    mat_navy = make_material(
        "AvorriaNavyAnodized",
        (0.055, 0.095, 0.215),
        metallic=0.68,
        roughness=0.26,
        coat=0.25,
    )
    mat_blue = make_material(
        "AvorriaElectricCore",
        (0.0, 0.322, 1.0),
        metallic=0.2,
        roughness=0.18,
        emission=(0.0, 0.322, 1.0),
        emission_strength=1.6,
    )
    mat_glass = make_material(
        "AvorriaSatinGlass",
        (0.97, 0.98, 0.99),
        metallic=0.04,
        roughness=0.12,
        transmission=0.45,
        coat=0.3,
    )
    mat_chrome = make_material(
        "AvorriaBrushedChrome",
        (0.90, 0.92, 0.95),
        metallic=0.92,
        roughness=0.16,
    )
    mat_orange = make_material(
        "AvorriaDatumOrange",
        (1.0, 0.353, 0.122),
        metallic=0.15,
        roughness=0.22,
    )

    create_core_monolith(mat_navy, mat_blue)
    create_experience_ribbon(mat_glass)
    create_growth_vectors(mat_chrome, mat_orange)
    setup_studio_lighting_and_camera()

    os.makedirs("assets/blend", exist_ok=True)
    blend_path = os.path.abspath("assets/blend/living_form.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[avorria] Saved refined Living Form master -> {blend_path}")


if __name__ == "__main__":
    main()
