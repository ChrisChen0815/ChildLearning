import bpy
import math
import os
from mathutils import Vector

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets", "models"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_input(bsdf, candidate_names, value):
    for name in candidate_names:
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = value
            return


def make_mat(name, rgba, roughness=0.5, metallic=0.0, coat=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    set_input(bsdf, ["Base Color"], rgba)
    set_input(bsdf, ["Roughness"], roughness)
    set_input(bsdf, ["Metallic"], metallic)
    if alpha < 1.0:
        set_input(bsdf, ["Alpha"], alpha)
        mat.blend_method = 'BLEND'
    if coat > 0:
        set_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
        set_input(bsdf, ["Coat Roughness", "Clearcoat Roughness"], 0.1)
    if emission is not None and emission_strength > 0:
        set_input(bsdf, ["Emission Color", "Emission"], emission)
        set_input(bsdf, ["Emission Strength"], emission_strength)
    return mat


def make_empty(name, loc=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.location = loc
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def finalize_obj(obj, mat, subsurf=1, bevel=0.0, parent=None):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    if bevel > 0 and obj.type == 'MESH':
        b = obj.modifiers.new(name="Bevel", type='BEVEL')
        b.width = bevel
        b.segments = 3
    if subsurf > 0 and obj.type == 'MESH':
        s = obj.modifiers.new(name="Subsurf", type='SUBSURF')
        s.levels = subsurf
        s.render_levels = subsurf
    if parent is not None:
        obj.parent = parent
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()
    return obj


def add_box(name, loc, scale, mat, rot=(0, 0, 0), bevel=0.04, subsurf=1, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    return finalize_obj(obj, mat, subsurf=subsurf, bevel=bevel, parent=parent)


def add_sphere(name, loc, scale, mat, rot=(0, 0, 0), subsurf=1, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    return finalize_obj(obj, mat, subsurf=subsurf, parent=parent)


def add_cylinder(name, loc, radius, depth, mat, rot=(0, 0, 0), vertices=16, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    return finalize_obj(obj, mat, subsurf=0, parent=parent)


def add_torus(name, loc, major_r, minor_r, mat, rot=(0, 0, 0), major_seg=36, minor_seg=14, parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_r, minor_radius=minor_r,
        major_segments=major_seg, minor_segments=minor_seg,
        location=loc, rotation=rot
    )
    obj = bpy.context.active_object
    obj.name = name
    return finalize_obj(obj, mat, subsurf=0, parent=parent)


def export_glb(filename):
    bpy.ops.object.select_all(action='SELECT')
    filepath = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )
    print(f"[OK] Exported: {filepath}")


# ==============================================================================
# 5. 夢幻摩天輪 (ferris_wheel.glb)
#    雙側 A 字支柱 + 雙環輻條轉輪 + 8 個可獨立保持水平的彩色圓潤座艙
# ==============================================================================
def build_ferris_wheel():
    clear_scene()

    m_base = make_mat("Ferris_Base", (0.94, 0.95, 0.97, 1.0), roughness=0.55)
    m_frame = make_mat("Ferris_FrameBlue", (0.22, 0.56, 0.88, 1.0), roughness=0.32, metallic=0.5)
    m_rim = make_mat("Ferris_RimWhite", (0.98, 0.98, 1.0, 1.0), roughness=0.28, coat=0.4)
    m_gold = make_mat("Ferris_Gold", (0.98, 0.76, 0.16, 1.0), roughness=0.22, metallic=0.88)
    m_bulb = make_mat("Ferris_Bulb", (1.0, 0.92, 0.45, 1.0), roughness=0.15, emission=(1.0, 0.86, 0.35, 1.0), emission_strength=3.0)
    m_glass = make_mat("Ferris_Glass", (0.72, 0.92, 1.0, 1.0), roughness=0.08, coat=1.0, alpha=0.5)

    cabin_palette = [
        (1.0, 0.42, 0.52, 1.0),  # 草莓粉
        (1.0, 0.76, 0.22, 1.0),  # 太陽黃
        (0.32, 0.84, 0.62, 1.0), # 薄荷綠
        (0.38, 0.72, 1.0, 1.0),  # 天空藍
        (0.76, 0.48, 0.98, 1.0), # 夢幻紫
        (1.0, 0.58, 0.28, 1.0),  # 甜橙橘
        (1.0, 0.52, 0.78, 1.0),  # 桃紅
        (0.28, 0.82, 0.88, 1.0), # 水藍
    ]

    hub_z = 5.8
    wheel_r = 4.2

    # 1. 靜態底座、登車月台與雙側 A 字支柱
    support_root = make_empty("FerrisWheel_Support")
    add_box("FerrisPlatform", (0, 0, 0.18), (5.4, 3.6, 0.36), m_base, bevel=0.06, parent=support_root)
    add_box("FerrisBoardingStep", (0, -1.65, 0.36), (2.4, 0.9, 0.32), m_gold, bevel=0.04, parent=support_root)

    for sy in [-1.15, 1.15]:
        for sx in [-2.1, 2.1]:
            p_bot = Vector((sx, sy, 0.30))
            p_top = Vector((0.0, sy, hub_z))
            vec = p_top - p_bot
            mid = (p_bot + p_top) * 0.5
            quat = vec.normalized().to_track_quat('Z', 'Y')
            add_cylinder(
                f"FerrisLeg_{sy}_{sx}", mid, 0.15, vec.length, m_frame,
                rot=quat.to_euler(), vertices=16, parent=support_root
            )
        add_sphere(f"HubCap_{sy}", (0, sy * 1.12, hub_z), (0.36, 0.20, 0.36), m_gold, subsurf=1, parent=support_root)

    add_cylinder("CenterAxle", (0, 0, hub_z), 0.20, 2.6, m_gold, rot=(math.pi / 2, 0, 0), vertices=24, parent=support_root)

    # 2. 旋轉大輪盤樞紐（匯出 GLB 後為繞 Z 軸旋轉）
    wheel_pivot = make_empty("FerrisWheel_Wheel", loc=(0, 0, hub_z))

    # 前後雙外環 + 內環 + 發光燈泡裝飾
    for sy in [-0.55, 0.55]:
        add_torus(f"OuterRim_{sy}", (0, sy, 0), wheel_r, 0.10, m_rim, rot=(math.pi / 2, 0, 0), major_seg=48, parent=wheel_pivot)
        add_torus(f"InnerRim_{sy}", (0, sy, 0), wheel_r * 0.55, 0.06, m_gold, rot=(math.pi / 2, 0, 0), major_seg=36, parent=wheel_pivot)

        # 8 根輻條與外環霓虹燈泡
        for i in range(8):
            ang = (i / 8.0) * math.pi * 2.0
            sx_mid = math.cos(ang) * (wheel_r * 0.5)
            sz_mid = math.sin(ang) * (wheel_r * 0.5)
            add_cylinder(
                f"Spoke_{sy}_{i}", (sx_mid, sy, sz_mid), 0.055, wheel_r, m_rim,
                rot=(0, math.pi / 2 - ang, 0), vertices=12, parent=wheel_pivot
            )
            bx = math.cos(ang + math.pi / 8.0) * (wheel_r + 0.12)
            bz = math.sin(ang + math.pi / 8.0) * (wheel_r + 0.12)
            add_sphere(f"WheelBulb_{sy}_{i}", (bx, sy, bz), (0.10, 0.10, 0.10), m_bulb, subsurf=0, parent=wheel_pivot)

    # 3. 8 個吊掛座艙（Three.js 讓每個座艙反向旋轉以保持水平）
    for c in range(8):
        ang = (c / 8.0) * math.pi * 2.0
        cx = math.cos(ang) * wheel_r
        cz = math.sin(ang) * wheel_r

        add_cylinder(f"CabinBar_{c}", (cx, 0, cz), 0.05, 1.1, m_gold, rot=(math.pi / 2, 0, 0), vertices=12, parent=wheel_pivot)

        cabin_pivot = make_empty(f"FerrisWheel_Cabin_{c}", loc=(cx, 0, cz), parent=wheel_pivot)
        c_mat = make_mat(f"CabinMat_{c}", cabin_palette[c], roughness=0.25, coat=0.7)

        add_cylinder(f"CabinHanger_{c}", (0, 0, -0.32), 0.045, 0.64, m_gold, vertices=12, parent=cabin_pivot)
        add_sphere(f"CabinRoof_{c}", (0, 0, -0.62), (0.56, 0.48, 0.22), c_mat, subsurf=1, parent=cabin_pivot)
        add_cylinder(f"CabinGlass_{c}", (0, 0, -0.92), 0.46, 0.48, m_glass, vertices=24, parent=cabin_pivot)
        add_sphere(f"CabinBody_{c}", (0, 0, -1.24), (0.54, 0.46, 0.36), c_mat, subsurf=1, parent=cabin_pivot)

    export_glb("ferris_wheel.glb")


if __name__ == "__main__":
    build_ferris_wheel()
