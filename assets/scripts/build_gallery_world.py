"""Build the Avorria Architectural Gallery World (gallery_world.glb).

Models a deep, contemporary exhibition hall inspired by international architectural galleries:
  - Floating exhibition wall with recessed base reveal
  - Right-side floor-to-ceiling curtain wall (vertical mullions + horizontal transoms)
  - Distant exterior skyline/horizon silhouettes outside the curtain wall
  - Recessed left-background gallery portal & warm architectural niche
  - Coffered ceiling with minimalist track-light rails & spot canisters
  - Subtle floor expansion-joint grid lines

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/build_gallery_world.py
"""

import math
import os
import bpy
from mathutils import Vector


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def make_mat(name, color, roughness=0.75, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, loc, scale, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(mat)
    return obj


def main():
    clear_scene()

    mat_plaster = make_mat("GalleryWhitePlaster", (0.94, 0.95, 0.97), roughness=0.82)
    mat_ceiling = make_mat("GalleryCeilingMat", (0.90, 0.92, 0.95), roughness=0.78)
    mat_steel = make_mat("GalleryDarkSteel", (0.07, 0.10, 0.17), roughness=0.38, metallic=0.65)
    mat_skyline = make_mat("ExteriorSkyline", (0.80, 0.84, 0.90), roughness=0.9)
    mat_cove = make_mat(
        "GalleryLightCove",
        (1.0, 1.0, 1.0),
        emission=(0.96, 0.98, 1.0),
        emission_strength=2.2,
    )
    mat_warm_niche = make_mat(
        "GalleryWarmNiche",
        (1.0, 0.96, 0.90),
        emission=(1.0, 0.95, 0.88),
        emission_strength=1.4,
    )
    mat_joint = make_mat("FloorJointLine", (0.76, 0.80, 0.86), roughness=0.6)

    # All coordinates relative to floor at Z = 0 (exported Y-up -> Three.js Y = -0.68)
    # 1. Floating monumental exhibition wall behind sculpture (Y = 3.6)
    add_box("ExhibitionWall", (0.3, 3.6, 2.35), (6.4, 0.24, 4.5), mat_plaster)
    add_box("ExhibitionWallCove", (0.3, 3.55, 0.06), (6.2, 0.12, 0.05), mat_cove)

    # 2. Rear perimeter wall & distant left gallery portal (Y = 8.2)
    add_box("RearRightWall", (4.4, 8.2, 2.5), (5.0, 0.3, 5.0), mat_plaster)
    add_box("RearLeftPortalWall", (-5.6, 8.2, 2.5), (4.0, 0.3, 5.0), mat_plaster)
    add_box("RearPortalHeader", (-1.8, 8.2, 4.3), (3.8, 0.3, 1.4), mat_plaster)

    # Recessed warm-lit gallery alcove behind left portal (Y = 11.4)
    add_box("AlcoveBackWall", (-2.4, 11.4, 2.5), (6.0, 0.25, 5.0), mat_plaster)
    add_box("AlcoveWarmStrip", (-2.4, 11.2, 3.8), (3.2, 0.08, 0.08), mat_warm_niche)
    add_box("AlcovePedestal", (-2.4, 10.2, 0.45), (0.9, 0.9, 0.9), mat_steel)

    # 3. Right-side floor-to-ceiling curtain wall (X = 6.2)
    for idx in range(-3, 5):
        y_pos = idx * 2.1
        add_box(f"CurtainMullion_{idx}", (6.2, y_pos, 2.5), (0.12, 0.10, 5.0), mat_steel)
    # Horizontal transoms
    add_box("CurtainTransomLow", (6.2, 1.0, 0.95), (0.08, 16.0, 0.07), mat_steel)
    add_box("CurtainTransomHigh", (6.2, 1.0, 3.65), (0.08, 16.0, 0.07), mat_steel)

    # Exterior terrace parapet & subtle architectural skyline silhouettes (X = 9.5 .. 16)
    add_box("ExteriorParapet", (8.2, 1.0, 0.45), (0.18, 18.0, 0.9), mat_plaster)
    skyline_blocks = [
        (13.5, -2.5, 4.5, 2.2, 2.4, 9.0),
        (15.0, 1.8, 6.0, 2.6, 2.8, 12.0),
        (14.0, 5.8, 3.8, 2.0, 2.2, 7.6),
    ]
    for idx, (x, y, z, sx, sy, sz) in enumerate(skyline_blocks):
        add_box(f"SkylineBlock_{idx}", (x, y, z), (sx, sy, sz), mat_skyline)

    # 4. Architectural ceiling & minimalist track-light rails (Z = 4.9)
    add_box("GalleryCeiling", (-0.5, 2.0, 5.05), (16.0, 18.0, 0.2), mat_ceiling)
    for x_rail in (-2.2, 0.3, 2.8):
        add_box(f"TrackRail_{x_rail}", (x_rail, 1.8, 4.92), (0.045, 11.0, 0.04), mat_steel)
        for y_spot in (-1.2, 1.6, 4.4):
            bpy.ops.mesh.primitive_cylinder_add(
                vertices=16,
                radius=0.042,
                depth=0.14,
                location=(x_rail, y_spot, 4.82),
                rotation=(math.radians(22), 0, 0),
            )
            spot = bpy.context.active_object
            spot.name = f"TrackSpot_{x_rail}_{y_spot}"
            spot.data.materials.append(mat_steel)

    # 5. Subtle floor expansion-joint lines for architectural scale
    for x_j in (-3.0, 0.0, 3.0):
        add_box(f"FloorJointX_{x_j}", (x_j, 2.0, 0.002), (0.012, 16.0, 0.004), mat_joint)
    for y_j in (-2.0, 1.0, 4.0, 7.0):
        add_box(f"FloorJointY_{y_j}", (-0.5, y_j, 0.002), (14.0, 0.012, 0.004), mat_joint)

    os.makedirs("assets/blend", exist_ok=True)
    blend_path = os.path.abspath("assets/blend/gallery_world.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print(f"[avorria] Saved gallery world -> {blend_path}")


if __name__ == "__main__":
    main()
