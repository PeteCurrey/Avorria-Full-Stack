"""Generate crisp architectural PBR texture maps for the Skyscraper-to-Chicago world.

Outputs lightweight 512x512 / 1024x1024 JPEG textures to public/textures/ using
Blender's built-in Python + numpy (zero external package dependencies).

Usage:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python assets/scripts/generate_pbr_textures.py
"""

import os
import bpy
import numpy as np

OUT_DIR = os.path.abspath("public/textures")
os.makedirs(OUT_DIR, exist_ok=True)


def save_rgb(filename, arr_rgb):
    """Save (H, W, 3) float32 [0..1] array as JPEG via bpy.data.images."""
    h, w, _ = arr_rgb.shape
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(arr_rgb, 0.0, 1.0)
    img = bpy.data.images.new(filename, width=w, height=h, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = os.path.join(OUT_DIR, filename)
    img.file_format = "JPEG"
    bpy.context.scene.render.image_settings.quality = 88
    img.save_render(img.filepath_raw)
    bpy.data.images.remove(img)
    print(f"[avorria] Saved texture -> {filename} ({w}x{h})")


def make_facade_glass(w=512, h=512):
    rng = np.random.default_rng(101)
    cols, rows = 16, 24
    cw, rh = w // cols, h // rows

    albedo = np.zeros((h, w, 3), dtype=np.float32)
    rough = np.ones((h, w, 3), dtype=np.float32) * 0.14
    emissive = np.zeros((h, w, 3), dtype=np.float32)

    for r in range(rows):
        for c in range(cols):
            y0, y1 = r * rh, (r + 1) * rh
            x0, x1 = c * cw, (c + 1) * cw
            # Subtle per-pane sky/interior tint variation
            tint = rng.uniform(0.58, 0.84)
            blue_shift = rng.uniform(0.04, 0.12)
            albedo[y0:y1, x0:x1] = [tint - 0.06, tint, min(1.0, tint + blue_shift)]
            rough[y0:y1, x0:x1] = rng.uniform(0.08, 0.18)

            # Lit interior office windows for dusk/Intelligence Space
            if rng.random() < 0.32:
                warm = rng.random() < 0.65
                emissive[y0:y1, x0:x1] = np.array(
                    [0.95, 0.90, 0.78] if warm else [0.55, 0.78, 1.0],
                    dtype=np.float32,
                ) * float(rng.uniform(0.45, 0.95))

            # Dark steel mullions & floor spandrel bands
            albedo[y0:y0 + 3, x0:x1] = [0.10, 0.13, 0.19]
            albedo[y0:y1, x0:x0 + 2] = [0.10, 0.13, 0.19]
            rough[y0:y0 + 3, x0:x1] = 0.45
            rough[y0:y1, x0:x0 + 2] = 0.45
            emissive[y0:y0 + 3, x0:x1] = 0.0
            emissive[y0:y1, x0:x0 + 2] = 0.0

    save_rgb("facade_glass_albedo.jpg", albedo)
    save_rgb("facade_glass_roughness.jpg", rough)
    save_rgb("facade_glass_emissive.jpg", emissive)


def make_facade_stone(w=512, h=512):
    rng = np.random.default_rng(202)
    cols, rows = 12, 20
    cw, rh = w // cols, h // rows

    noise = rng.normal(0.0, 0.025, (h, w, 1)).astype(np.float32)
    albedo = np.ones((h, w, 3), dtype=np.float32) * np.array([0.88, 0.90, 0.93], dtype=np.float32) + noise
    bump = np.ones((h, w, 3), dtype=np.float32) * 0.75

    for r in range(rows):
        for c in range(cols):
            y0, y1 = r * rh + 4, (r + 1) * rh - 3
            x0, x1 = c * cw + 5, (c + 1) * cw - 5
            if y1 > y0 and x1 > x0:
                shade = rng.uniform(0.22, 0.36)
                albedo[y0:y1, x0:x1] = [shade, shade + 0.04, shade + 0.10]
                bump[y0:y1, x0:x1] = 0.25

    save_rgb("facade_stone_albedo.jpg", albedo)
    save_rgb("facade_stone_bump.jpg", bump)


def make_facade_dark(w=512, h=512):
    rng = np.random.default_rng(303)
    cols, rows = 16, 24
    cw, rh = w // cols, h // rows

    albedo = np.ones((h, w, 3), dtype=np.float32) * np.array([0.09, 0.12, 0.19], dtype=np.float32)
    emissive = np.zeros((h, w, 3), dtype=np.float32)

    for r in range(rows):
        for c in range(cols):
            y0, y1 = r * rh + 2, (r + 1) * rh - 1
            x0, x1 = c * cw + 2, (c + 1) * cw - 1
            if y1 > y0 and x1 > x0:
                albedo[y0:y1, x0:x1] = rng.uniform(0.11, 0.20) * np.array([0.75, 0.85, 1.05], dtype=np.float32)
                if rng.random() < 0.28:
                    emissive[y0:y1, x0:x1] = [0.55, 0.76, 1.0] if rng.random() < 0.45 else [0.95, 0.88, 0.72]

    save_rgb("facade_dark_albedo.jpg", albedo)
    save_rgb("facade_dark_emissive.jpg", emissive)


def make_city_ground(w=1024, h=1024):
    rng = np.random.default_rng(404)
    albedo = np.ones((h, w, 3), dtype=np.float32) * np.array([0.78, 0.82, 0.87], dtype=np.float32)
    # Fine urban block variation
    grid_step = 32
    for y in range(0, h, grid_step):
        for x in range(0, w, grid_step):
            tone = rng.uniform(0.72, 0.84)
            albedo[y:y + grid_step, x:x + grid_step] = [tone - 0.02, tone, tone + 0.03]
        # Avenue & street lines
        albedo[y:y + 4, :] = [0.55, 0.60, 0.68]
    for x in range(0, w, grid_step):
        albedo[:, x:x + 4] = [0.55, 0.60, 0.68]

    # Subtle urban asphalt/concrete grain
    albedo += rng.normal(0.0, 0.018, (h, w, 1)).astype(np.float32)
    save_rgb("chicago_ground_albedo.jpg", albedo)


def make_water_normal(w=512, h=512):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u = xx / w * 2.0 * np.pi
    v = yy / h * 2.0 * np.pi
    dx = (
        np.cos(u * 6.0 + v * 3.0) * 0.25
        + np.cos(u * 13.0 - v * 7.0) * 0.15
        + np.cos(u * 23.0 + v * 11.0) * 0.08
    )
    dy = (
        np.sin(v * 8.0 + u * 2.0) * 0.25
        + np.sin(v * 15.0 - u * 5.0) * 0.15
        + np.sin(v * 27.0 + u * 9.0) * 0.08
    )
    nx = 0.5 + dx * 0.35
    ny = 0.5 + dy * 0.35
    nz = np.ones_like(nx) * 0.92
    normal = np.stack([nx, ny, nz], axis=-1)
    save_rgb("water_normal.jpg", normal)


def make_terrazzo_floor(w=512, h=512):
    rng = np.random.default_rng(505)
    albedo = np.ones((h, w, 3), dtype=np.float32) * np.array([0.91, 0.93, 0.95], dtype=np.float32)
    rough = np.ones((h, w, 3), dtype=np.float32) * 0.28
    # Subtle stone flecks
    for _ in range(1800):
        y = int(rng.integers(0, h - 3))
        x = int(rng.integers(0, w - 3))
        s = int(rng.integers(1, 3))
        shade = rng.uniform(0.75, 0.88)
        albedo[y:y + s, x:x + s] = shade
        rough[y:y + s, x:x + s] = rng.uniform(0.22, 0.38)
    # Crisp architectural slab joint
    albedo[0:2, :] = 0.78
    albedo[:, 0:2] = 0.78
    save_rgb("floor_terrazzo_albedo.jpg", albedo)
    save_rgb("floor_terrazzo_roughness.jpg", rough)


def main():
    make_facade_glass()
    make_facade_stone()
    make_facade_dark()
    make_city_ground()
    make_water_normal()
    make_terrazzo_floor()


if __name__ == "__main__":
    main()
