"""Build the textured Avorria Skyscraper-to-Chicago Fly-Through World (chicago_world.glb).

Applies world-scale architectural UVs and real PBR texture maps from public/textures/
(glass facades, limestone facades, dark steel diagrid, street grid, water normal).

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/build_chicago_world.py
"""

import math
import os
import random
import bpy
import bmesh

TEX_DIR = os.path.abspath("public/textures")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.images):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def load_tex(filename, non_color=False):
    path = os.path.join(TEX_DIR, filename)
    img = bpy.data.images.load(path, check_existing=True)
    if non_color:
        img.colorspace_settings.name = "Non-Color"
    return img


def make_pbr_mat(
    name,
    base_color=(1.0, 1.0, 1.0),
    roughness=0.5,
    metallic=0.0,
    albedo_tex=None,
    rough_tex=None,
    bump_tex=None,
    normal_tex=None,
    emissive_tex=None,
    emissive_color=None,
    emissive_strength=0.0,
):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

    if albedo_tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = load_tex(albedo_tex)
        nt.links.new(n.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = load_tex(rough_tex, non_color=True)
        nt.links.new(n.outputs["Color"], bsdf.inputs["Roughness"])

    if bump_tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = load_tex(bump_tex, non_color=True)
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.25
        nt.links.new(n.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    if normal_tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = load_tex(normal_tex, non_color=True)
        norm = nt.nodes.new("ShaderNodeNormalMap")
        norm.inputs["Strength"].default_value = 0.65
        nt.links.new(n.outputs["Color"], norm.inputs["Color"])
        nt.links.new(norm.outputs["Normal"], bsdf.inputs["Normal"])

    if emissive_tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = load_tex(emissive_tex)
        nt.links.new(n.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emissive_strength
    elif emissive_color is not None:
        bsdf.inputs["Emission Color"].default_value = (*emissive_color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emissive_strength

    return mat


def apply_box_uvs(obj, scale_meters=7.0):
    """Assign world-scale box-projected UVs so architectural floors never stretch."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    uv_layer = bm.loops.layers.uv.verify()
    mw = obj.matrix_world

    for face in bm.faces:
        n = (mw.to_3x3() @ face.normal).normalized()
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = mw @ loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x / scale_meters, co.y / scale_meters
            elif ax >= ay:
                u, v = co.y / scale_meters, co.z / scale_meters
            else:
                u, v = co.x / scale_meters, co.z / scale_meters
            loop[uv_layer].uv = (u, v)

    bm.to_mesh(obj.data)
    bm.free()


def add_box(name, loc, scale, mat, rot_z=0.0, uv_scale=7.0):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=(0, 0, rot_z))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    apply_box_uvs(obj, scale_meters=uv_scale)
    obj.data.materials.append(mat)
    return obj


def main():
    clear_scene()
    rng = random.Random(42)

    mat_plaster = make_pbr_mat("PenthousePlaster", (0.95, 0.96, 0.98), roughness=0.82)
    mat_steel = make_pbr_mat("DarkAnodizedSteel", (0.06, 0.09, 0.16), roughness=0.35, metallic=0.7)

    mat_glass_tower = make_pbr_mat(
        "ChicagoGlassTower",
        roughness=0.14,
        metallic=0.72,
        albedo_tex="facade_glass_albedo.jpg",
        rough_tex="facade_glass_roughness.jpg",
        emissive_tex="facade_glass_emissive.jpg",
        emissive_strength=0.15,
    )
    mat_stone_tower = make_pbr_mat(
        "ChicagoAlabasterTower",
        roughness=0.58,
        metallic=0.1,
        albedo_tex="facade_stone_albedo.jpg",
        bump_tex="facade_stone_bump.jpg",
    )
    mat_dark_tower = make_pbr_mat(
        "ChicagoObsidianTower",
        roughness=0.28,
        metallic=0.62,
        albedo_tex="facade_dark_albedo.jpg",
        emissive_tex="facade_dark_emissive.jpg",
        emissive_strength=0.18,
    )
    mat_river = make_pbr_mat(
        "ChicagoRiver",
        base_color=(0.06, 0.15, 0.28),
        roughness=0.12,
        metallic=0.55,
        normal_tex="water_normal.jpg",
    )
    mat_ground = make_pbr_mat(
        "ChicagoGround",
        roughness=0.88,
        albedo_tex="chicago_ground_albedo.jpg",
    )
    mat_cove = make_pbr_mat(
        "GalleryLightCove",
        (1.0, 1.0, 1.0),
        emissive_color=(0.96, 0.98, 1.0),
        emissive_strength=2.0,
    )
    mat_data_line = make_pbr_mat(
        "ChicagoDataArtery",
        (0.0, 0.32, 1.0),
        emissive_color=(0.0, 0.35, 1.0),
        emissive_strength=1.8,
    )
    mat_beacon = make_pbr_mat(
        "AviationBeacon",
        (1.0, 0.35, 0.12),
        emissive_color=(1.0, 0.35, 0.12),
        emissive_strength=2.5,
    )

    # =========================================================
    # ZONE A: SKYSCRAPER PENTHOUSE GALLERY (Z = 0, Y = -4 .. +5.8)
    # =========================================================
    add_box("PenthouseCeiling", (0.0, 0.8, 4.8), (13.0, 10.6, 0.2), mat_plaster)
    for x_rail in (-2.4, 0.0, 2.4):
        add_box(f"PenthouseRail_{x_rail}", (x_rail, 0.8, 4.66), (0.05, 9.8, 0.05), mat_steel)

    add_box("PenthouseLeftWall", (-5.8, 0.8, 2.3), (0.24, 10.4, 4.8), mat_plaster)
    add_box("PenthouseRightWall", (5.8, 0.8, 2.3), (0.24, 10.4, 4.8), mat_plaster)
    add_box("PenthouseRightCove", (5.65, 0.8, 0.04), (0.08, 10.0, 0.04), mat_cove)

    for x_mul in (-5.2, -3.7, -2.2, 2.2, 3.7, 5.2):
        add_box(f"CurtainMullion_{x_mul}", (x_mul, 5.6, 2.35), (0.14, 0.18, 4.9), mat_steel)
    add_box("CurtainHeader", (0.0, 5.6, 4.45), (11.6, 0.20, 0.45), mat_steel)
    add_box("CurtainSillLeft", (-3.9, 5.6, 0.25), (3.4, 0.20, 0.50), mat_steel)
    add_box("CurtainSillRight", (3.9, 5.6, 0.25), (3.4, 0.20, 0.50), mat_steel)

    # =========================================================
    # ZONE B: TEXTURED ARCHITECTURAL CHICAGO SKYLINE
    # =========================================================
    city_z = -18.0
    add_box("ChicagoBasePlane", (0.0, 58.0, city_z - 0.5), (180.0, 140.0, 1.0), mat_ground, uv_scale=28.0)

    add_box("ChicagoRiverChannel", (-2.0, 44.0, city_z + 0.08), (6.5, 110.0, 0.16), mat_river, rot_z=math.radians(-14), uv_scale=8.0)
    add_box("ChicagoRiverEdgeL", (-5.3, 44.0, city_z + 0.18), (0.18, 110.0, 0.12), mat_data_line, rot_z=math.radians(-14))
    add_box("ChicagoRiverEdgeR", (1.3, 44.0, city_z + 0.18), (0.18, 110.0, 0.12), mat_data_line, rot_z=math.radians(-14))

    # 1. Willis Tower inspired bundled-tube stepped landmark
    willis_x, willis_y = -11.5, 48.0
    tubes = [
        (0, 0, 26.0), (1.8, 0, 21.0), (-1.8, 0, 21.0),
        (0, 1.8, 17.5), (0, -1.8, 17.5),
        (1.8, 1.8, 13.0), (-1.8, -1.8, 13.0),
    ]
    for idx, (dx, dy, h) in enumerate(tubes):
        add_box(f"WillisTube_{idx}", (willis_x + dx, willis_y + dy, city_z + h * 0.5), (1.75, 1.75, h), mat_dark_tower, uv_scale=7.5)
    for s_idx, sx in enumerate((-0.6, 0.6)):
        add_box(f"WillisSpire_{s_idx}", (willis_x + sx, willis_y, city_z + 29.0), (0.14, 0.14, 6.0), mat_steel)
        add_box(f"WillisBeacon_{s_idx}", (willis_x + sx, willis_y, city_z + 32.1), (0.22, 0.22, 0.22), mat_beacon)

    # 2. 875 N Michigan (John Hancock) inspired tapered tower
    hancock_x, hancock_y = 14.5, 56.0
    for tier, (w, h_bot, h_top) in enumerate([(4.6, 0.0, 7.5), (4.0, 7.5, 15.0), (3.4, 15.0, 22.5)]):
        h = h_top - h_bot
        add_box(f"HancockTier_{tier}", (hancock_x, hancock_y, city_z + h_bot + h * 0.5), (w, w * 0.82, h), mat_dark_tower, uv_scale=7.5)
    for s_idx, sx in enumerate((-0.9, 0.9)):
        add_box(f"HancockSpire_{s_idx}", (hancock_x + sx, hancock_y, city_z + 25.0), (0.14, 0.14, 5.0), mat_steel)

    # 3. Riverfront & Loop landmarks
    landmarks = [
        ("TrumpInspiredA", 5.8, 34.0, 3.6, 2.8, 21.5, mat_glass_tower),
        ("TrumpInspiredB", 7.0, 34.4, 2.2, 2.2, 15.0, mat_glass_tower),
        ("AonInspired", 19.0, 38.0, 4.4, 3.8, 20.0, mat_stone_tower),
        ("PrudentialInspired", 11.5, 28.0, 3.4, 3.2, 16.5, mat_glass_tower),
        ("RiverNorthA", -15.5, 28.0, 3.8, 3.4, 16.0, mat_stone_tower),
        ("RiverNorthB", -7.5, 32.0, 3.0, 3.0, 15.5, mat_glass_tower),
        ("LakefrontTowerA", 23.0, 62.0, 4.0, 3.6, 18.0, mat_glass_tower),
        ("LoopCoreA", -4.5, 64.0, 4.2, 4.2, 19.5, mat_stone_tower),
        ("LoopCoreB", 4.5, 70.0, 3.8, 3.8, 17.5, mat_dark_tower),
    ]
    for name, x, y, sx, sy, h, mat in landmarks:
        add_box(name, (x, y, city_z + h * 0.5), (sx, sy, h), mat, uv_scale=7.5)

    # 4. Marina City inspired twin cylindrical towers
    for m_idx, mx in enumerate((-1.2, 2.2)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1.25, depth=13.5, location=(mx, 26.0, city_z + 6.75))
        cyl = bpy.context.active_object
        cyl.name = f"MarinaTower_{m_idx}"
        apply_box_uvs(cyl, scale_meters=7.0)
        cyl.data.materials.append(mat_stone_tower)

    # 5. Architectural city grid fill
    mats_cycle = [mat_stone_tower, mat_glass_tower, mat_dark_tower]
    for idx in range(64):
        gx = rng.uniform(-48.0, 48.0)
        gy = rng.uniform(16.0, 96.0)
        if abs(gx) < 3.5 and gy < 24.0:
            continue
        if abs(gx + 2.0 - (gy - 44.0) * 0.25) < 4.5:
            continue
        w = rng.uniform(2.0, 4.2)
        d = rng.uniform(2.0, 4.2)
        h = rng.uniform(4.5, 14.5) * (1.0 if gy < 75.0 else 0.7)
        mat = mats_cycle[idx % len(mats_cycle)]
        add_box(f"CityBlock_{idx}", (gx, gy, city_z + h * 0.5), (w, d, h), mat, uv_scale=7.5)

    os.makedirs("assets/blend", exist_ok=True)
    blend_path = os.path.abspath("assets/blend/chicago_world.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[avorria] Saved textured Chicago world -> {blend_path}")


if __name__ == "__main__":
    main()
