"""Build The Living Form — Avorria's signature architectural 3D sculpture.

Creates three interlocking, named geometric assemblies for R3F transformation:
  1. CoreMonolith (Intelligent Systems)
  2. ExperienceRibbon (Digital Experiences)
  3. GrowthVectors + DatumMarker (Digital Growth)

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/build_living_form.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def make_material(name, base_color, metallic=0.0, roughness=0.4, transmission=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.25 if transmission > 0 else 0.0
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_bevel(obj, width=0.015, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(30)


def create_core_monolith(mat_navy, mat_blue):
    """Twisted architectural hexagonal prism core + glowing precision spine."""
    mesh = bpy.data.meshes.new("CoreMonolithMesh")
    obj = bpy.data.objects.new("CoreMonolith", mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    rings = 14
    height = 2.2
    sides = 6
    for i in range(rings + 1):
        t = i / rings
        z = (t - 0.5) * height
        twist = t * math.radians(55)
        scale = 0.34 * (1.0 - 0.28 * abs(t - 0.5) * 2.0)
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
        if i == 0:
            ring_verts = [verts]
            bm.faces.new(list(reversed(verts)))
        else:
            ring_verts.append(verts)
        if i == rings:
            bm.faces.new(verts)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj.data.materials.append(mat_navy)
    add_bevel(obj, width=0.012, segments=2)

    # Precision electric-blue core datum ring
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.14, depth=1.65, location=(0, 0, 0))
    spine = bpy.context.active_object
    spine.name = "IntelligenceSpine"
    spine.data.materials.append(mat_blue)
    return obj, spine


def create_experience_ribbon(mat_glass):
    """Two cantilevered architectural curved blades wrapping the core."""
    ribbons = []
    for idx, (z_off, rot_z, tilt_x) in enumerate([(-0.18, 0.0, 0.28), (0.22, math.pi, -0.24)]):
        mesh = bpy.data.meshes.new(f"ExperienceRibbonMesh_{idx}")
        obj = bpy.data.objects.new(f"ExperienceRibbon_{idx + 1}", mesh)
        bpy.context.collection.objects.link(obj)

        bm = bmesh.new()
        steps = 28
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
        add_bevel(obj, width=0.008, segments=2)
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

        # Taper top edge slightly via bmesh for architectural silhouette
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
        add_bevel(fin, width=0.006, segments=2)
        fins.append(fin)

    # Restrained orange precision datum sphere
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.055, location=(0.76, 0.14, 0.62))
    datum = bpy.context.active_object
    datum.name = "DatumMarker"
    datum.data.materials.append(mat_orange)
    return fins, datum


def setup_studio_lighting_and_camera():
    bpy.ops.object.camera_add(location=(3.2, -3.4, 1.4))
    cam = bpy.context.active_object
    cam.name = "StudioCamera"
    direction = Vector((0, 0, 0.05)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 45
    bpy.context.scene.camera = cam

    # White-gallery studio key & rim lights
    bpy.ops.object.light_add(type="AREA", location=(3.5, -2.5, 4.0))
    key = bpy.context.active_object
    key.name = "GalleryKeyLight"
    key.data.energy = 180
    key.data.size = 3.0

    bpy.ops.object.light_add(type="AREA", location=(-3.2, 2.8, 2.5))
    rim = bpy.context.active_object
    rim.name = "GalleryRimLight"
    rim.data.energy = 120
    rim.data.size = 2.5

    world = bpy.data.worlds.new("GalleryWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.97, 0.98, 0.99, 1.0)
    bg.inputs["Strength"].default_value = 0.85


def main():
    clear_scene()

    mat_navy = make_material("AvorriaNavyAnodized", (0.043, 0.075, 0.169), metallic=0.72, roughness=0.32)
    mat_blue = make_material(
        "AvorriaElectricCore",
        (0.0, 0.322, 1.0),
        metallic=0.2,
        roughness=0.2,
        emission=(0.0, 0.322, 1.0),
        emission_strength=1.4,
    )
    mat_glass = make_material("AvorriaSatinGlass", (0.96, 0.97, 0.98), metallic=0.05, roughness=0.14, transmission=0.45)
    mat_chrome = make_material("AvorriaBrushedChrome", (0.86, 0.88, 0.91), metallic=0.94, roughness=0.18)
    mat_orange = make_material("AvorriaDatumOrange", (1.0, 0.353, 0.122), metallic=0.15, roughness=0.25)

    create_core_monolith(mat_navy, mat_blue)
    create_experience_ribbon(mat_glass)
    create_growth_vectors(mat_chrome, mat_orange)
    setup_studio_lighting_and_camera()

    os.makedirs("assets/blend", exist_ok=True)
    blend_path = os.path.abspath("assets/blend/living_form.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[avorria] Saved Living Form master -> {blend_path}")


if __name__ == "__main__":
    main()
