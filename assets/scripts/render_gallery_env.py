"""Render a 360-degree equirectangular architectural gallery environment map in Blender.

Used by Three.js <Environment files="/env/gallery_env.png" /> so the liquid-chrome
Living Form reflects photorealistic window mullions, daylight sky, gallery walls,
and dark architectural contrast beams with zero runtime raytracing cost.

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/render_gallery_env.py
"""

import math
import os
import bpy


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)


def make_mat(name, color, roughness=0.5, metallic=0.0, emission=None, emission_strength=0.0):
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


def main():
    clear_scene()
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 512
    scene.render.image_settings.file_format = "PNG"

    # Panoramic equirectangular camera at sculpture height
    bpy.ops.object.camera_add(location=(0, 0, 1.2), rotation=(math.radians(90), 0, 0))
    cam = bpy.context.active_object
    cam.data.type = "PANO"
    cam.data.panorama_type = "EQUIRECTANGULAR"
    scene.camera = cam

    # World: crisp daylight sky gradient
    world = bpy.data.worlds.new("GalleryEnvWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.88, 0.92, 0.97, 1.0)
    bg.inputs["Strength"].default_value = 1.6

    mat_wall = make_mat("EnvWhiteWall", (0.82, 0.85, 0.89), roughness=0.75)
    mat_floor = make_mat("EnvFloor", (0.28, 0.32, 0.38), roughness=0.22, metallic=0.15)
    mat_ceiling = make_mat("EnvCeiling", (0.16, 0.20, 0.28), roughness=0.65)
    mat_mullion = make_mat("EnvDarkMullion", (0.02, 0.03, 0.06), roughness=0.35, metallic=0.6)
    mat_window = make_mat(
        "EnvDaylightWindow",
        (1.0, 1.0, 1.0),
        emission=(0.96, 0.98, 1.0),
        emission_strength=4.5,
    )
    mat_warm = make_mat(
        "EnvWarmBounce",
        (1.0, 0.95, 0.88),
        emission=(1.0, 0.93, 0.84),
        emission_strength=2.0,
    )
    mat_blue = make_mat(
        "EnvElectricRim",
        (0.0, 0.32, 1.0),
        emission=(0.05, 0.38, 1.0),
        emission_strength=1.8,
    )

    # Gallery floor & ceiling
    bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(mat_floor)

    bpy.ops.mesh.primitive_plane_add(size=18, location=(0, 0, 4.4), rotation=(math.pi, 0, 0))
    bpy.context.active_object.data.materials.append(mat_ceiling)

    # Rear floating white gallery wall
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 4.2, 2.2))
    rear = bpy.context.active_object
    rear.scale = (7.2, 0.2, 4.0)
    rear.data.materials.append(mat_wall)

    # Front soft studio bounce behind camera
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -6.0, 2.2))
    front = bpy.context.active_object
    front.scale = (10.0, 0.2, 4.2)
    front.data.materials.append(mat_wall)

    # Right-side tall architectural daylight windows + dark mullions
    for idx in range(-3, 4):
        y_pos = idx * 1.4
        bpy.ops.mesh.primitive_plane_add(size=1, location=(6.2, y_pos, 2.2), rotation=(0, -math.pi / 2, 0))
        win = bpy.context.active_object
        win.scale = (4.0, 1.15, 1.0)
        win.data.materials.append(mat_window)

        bpy.ops.mesh.primitive_cube_add(size=1, location=(5.9, y_pos + 0.68, 2.2))
        mul = bpy.context.active_object
        mul.scale = (0.14, 0.12, 4.4)
        mul.data.materials.append(mat_mullion)

    # Left-side architectural dark slats + subtle warm & electric-blue accent strips
    for idx in range(-3, 4):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-5.8, idx * 1.3, 2.2))
        slat = bpy.context.active_object
        slat.scale = (0.18, 0.25, 4.4)
        slat.data.materials.append(mat_mullion)

    bpy.ops.mesh.primitive_plane_add(size=1, location=(-5.6, -2.0, 1.8), rotation=(0, math.pi / 2, 0))
    warm = bpy.context.active_object
    warm.scale = (2.5, 2.0, 1.0)
    warm.data.materials.append(mat_warm)

    bpy.ops.mesh.primitive_plane_add(size=1, location=(-5.6, 2.8, 1.5), rotation=(0, math.pi / 2, 0))
    blue = bpy.context.active_object
    blue.scale = (2.2, 1.6, 1.0)
    blue.data.materials.append(mat_blue)

    out_path = os.path.abspath("public/env/gallery_env.png")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print(f"[avorria] Rendered 360 gallery env -> {out_path}")


if __name__ == "__main__":
    main()
