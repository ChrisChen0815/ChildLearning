import bpy
import math
import os

# 輸出路徑：專案內的 assets/models/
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


def make_mat(name, rgba, roughness=0.5, metallic=0.0, coat=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    set_input(bsdf, ["Base Color"], rgba)
    set_input(bsdf, ["Roughness"], roughness)
    set_input(bsdf, ["Metallic"], metallic)
    if coat > 0:
        set_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
        set_input(bsdf, ["Coat Roughness", "Clearcoat Roughness"], 0.1)
    if emission is not None and emission_strength > 0:
        set_input(bsdf, ["Emission Color", "Emission"], emission)
        set_input(bsdf, ["Emission Strength"], emission_strength)
    return mat


def finalize_obj(obj, mat, subsurf=2, bevel=0.0, smooth=True):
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
    if smooth:
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.shade_smooth()
    return obj


def add_sphere(name, loc, scale, mat, rot=(0, 0, 0), subsurf=2):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    return finalize_obj(obj, mat, subsurf=subsurf)


def add_box(name, loc, scale, mat, rot=(0, 0, 0), bevel=0.08, subsurf=1):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    return finalize_obj(obj, mat, subsurf=subsurf, bevel=bevel)


def add_nurbs_tube(name, points_with_radius, mat, bevel_depth=0.1, resolution=14):
    """用 NURBS 曲線建立流線有機體（適合自然髮束、翹尾巴與企鵝翅膀）"""
    curve_data = bpy.data.curves.new(name=name, type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = resolution
    curve_data.bevel_depth = bevel_depth
    curve_data.bevel_resolution = 6
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new('NURBS')
    spline.points.add(len(points_with_radius) - 1)
    for idx, (x, y, z, r) in enumerate(points_with_radius):
        spline.points[idx].co = (x, y, z, 1.0)
        spline.points[idx].radius = r
    spline.use_endpoint_u = True

    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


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


# =========================================================
# 1. 建立高精細公仔版「咕嘎 (guga.glb)」
#    Blender 座標：Z 軸朝上，-Y 朝向正面（匯出 GLB 後自動對應 Three.js +Z）
# =========================================================
def build_guga():
    clear_scene()

    # 材質表（公仔絲絨消光 + 金屬項圈 + 亮澤眼睛）
    m_suit = make_mat("Guga_Suit", (0.11, 0.12, 0.14, 1.0), roughness=0.58, metallic=0.05)
    m_belly = make_mat("Guga_Belly", (0.96, 0.96, 0.98, 1.0), roughness=0.65)
    m_skin = make_mat("Guga_Skin", (1.0, 0.84, 0.78, 1.0), roughness=0.52)
    m_blush = make_mat("Guga_Blush", (1.0, 0.45, 0.48, 1.0), roughness=0.65)
    m_hair = make_mat("Guga_Hair", (0.14, 0.11, 0.12, 1.0), roughness=0.42)
    m_beak = make_mat("Guga_BeakFoot", (0.98, 0.68, 0.12, 1.0), roughness=0.35, coat=0.3)
    m_metal = make_mat("Guga_CollarMetal", (0.68, 0.72, 0.76, 1.0), roughness=0.22, metallic=0.88)
    m_dark_metal = make_mat("Guga_CollarDark", (0.18, 0.20, 0.23, 1.0), roughness=0.35, metallic=0.75)
    m_red_led = make_mat("Guga_RedLED", (1.0, 0.15, 0.2, 1.0), roughness=0.2, emission=(1.0, 0.12, 0.18, 1.0), emission_strength=2.5)
    m_eye_iris = make_mat("Guga_EyeIris", (0.16, 0.26, 0.40, 1.0), roughness=0.12, coat=0.9)
    m_eye_pupil = make_mat("Guga_EyePupil", (0.04, 0.06, 0.10, 1.0), roughness=0.08, coat=1.0)
    m_white = make_mat("Guga_White", (1.0, 1.0, 1.0, 1.0), roughness=0.15, coat=0.6)
    m_mouth = make_mat("Guga_Mouth", (0.85, 0.30, 0.32, 1.0), roughness=0.35)

    # 1. 圓潤企鵝身體與雪白肚皮
    add_sphere("Body", (0, 0, 0.82), (0.62, 0.58, 0.76), m_suit)
    add_sphere("Belly", (0, -0.34, 0.78), (0.46, 0.32, 0.62), m_belly)

    # 2. 流線微翹企鵝尾巴（NURBS 漸細有機曲線）
    add_nurbs_tube(
        "Tail",
        [
            (0.0, 0.28, 0.42, 1.8),
            (0.0, 0.62, 0.30, 1.25),
            (0.0, 0.96, 0.18, 0.65),
            (0.0, 1.22, 0.14, 0.15),
        ],
        m_suit,
        bevel_depth=0.18,
    )

    # 3. 高舉歡呼的流線雙翅
    for side, tag in [(-1, "L"), (1, "R")]:
        add_nurbs_tube(
            f"Wing_{tag}",
            [
                (side * 0.48, -0.02, 1.12, 1.15),
                (side * 0.78, -0.04, 1.28, 1.05),
                (side * 1.05, -0.05, 1.52, 0.72),
                (side * 1.18, -0.05, 1.66, 0.18),
            ],
            m_suit,
            bevel_depth=0.15,
        )

    # 4. 黃色三趾小腳丫（腳底貼齊 Z=0）
    for side, tag in [(-1, "L"), (1, "R")]:
        for t_idx, angle in enumerate([-0.32, 0.0, 0.32]):
            tx = side * 0.26 + math.sin(angle) * 0.09
            add_sphere(
                f"Foot_{tag}_{t_idx}",
                (tx, -0.14 - abs(math.cos(angle)) * 0.06, 0.07),
                (0.065, 0.16, 0.065),
                m_beak,
                rot=(0, 0, -angle),
                subsurf=1,
            )

    # 5. 科技感金屬項圈（頸環 + 正面斜向銀色扣環 + 背面控制盒與紅燈）
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.47, minor_radius=0.058, major_segments=36, minor_segments=16, location=(0, -0.02, 1.44)
    )
    finalize_obj(bpy.context.active_object, m_dark_metal, subsurf=1)

    # 頸環上的金屬節塊裝飾
    for i in range(10):
        ang = (i / 10.0) * math.pi * 2
        add_box(
            f"CollarSeg_{i}",
            (math.cos(ang) * 0.49, math.sin(ang) * 0.49 - 0.02, 1.44),
            (0.11, 0.08, 0.11),
            m_metal,
            rot=(0, 0, ang),
            bevel=0.015,
            subsurf=0,
        )

    # 正面大銀色斜向迴紋針扣環
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.13,
        minor_radius=0.026,
        major_segments=28,
        minor_segments=12,
        location=(0.06, -0.52, 1.37),
        rotation=(math.radians(80), math.radians(-28), 0),
    )
    buckle = bpy.context.active_object
    buckle.name = "CollarBuckle"
    buckle.scale = (0.75, 1.38, 1.0)
    finalize_obj(buckle, m_metal, subsurf=1)

    # 背面科技控制盒 + 紅色發光條
    add_box("CollarBackBox", (0, 0.48, 1.44), (0.30, 0.12, 0.17), m_metal, bevel=0.02, subsurf=0)
    add_box("CollarRedLED", (0.14, 0.51, 1.45), (0.09, 0.05, 0.045), m_red_led, bevel=0.005, subsurf=0)

    # 6. 頭部、圓潤臉蛋與立體五官
    head_z = 1.98
    add_sphere("Face", (0, -0.08, head_z - 0.04), (0.52, 0.48, 0.48), m_skin)

    # 企鵝連身兜帽（向後包裹頭部）
    add_sphere("HoodOuter", (0, 0.06, head_z + 0.06), (0.64, 0.62, 0.62), m_suit)
    # 臉頰兩側兜帽包邊
    for side, tag in [(-1, "L"), (1, "R")]:
        add_nurbs_tube(
            f"HoodRim_{tag}",
            [
                (side * 0.05, -0.35, head_z + 0.56, 1.0),
                (side * 0.46, -0.28, head_z + 0.34, 1.1),
                (side * 0.58, -0.18, head_z - 0.08, 1.15),
                (side * 0.44, -0.22, head_z - 0.42, 0.9),
            ],
            m_suit,
            bevel_depth=0.09,
        )

    # 兜帽頂端：企鵝黃色小嘴與黑白眼睛
    add_sphere("PenguinBeak", (0, -0.45, head_z + 0.46), (0.16, 0.22, 0.09), m_beak, rot=(0.25, 0, 0))
    for side, tag in [(-1, "L"), (1, "R")]:
        add_sphere(
            f"HoodEyeWhite_{tag}",
            (side * 0.22, -0.34, head_z + 0.56),
            (0.085, 0.055, 0.095),
            m_white,
            rot=(0.55, side * -0.28, 0),
            subsurf=1,
        )
        add_sphere(
            f"HoodEyePupil_{tag}",
            (side * 0.225, -0.38, head_z + 0.58),
            (0.05, 0.035, 0.058),
            m_suit,
            rot=(0.55, side * -0.28, 0),
            subsurf=1,
        )

    # 立體 3D 漸層大眼（眼白 + 藍灰虹膜 + 瞳孔 + 雙高光點）
    for side, tag in [(-1, "L"), (1, "R")]:
        ex = side * 0.19
        ey = -0.50
        ez = head_z - 0.07
        add_sphere(f"EyeBase_{tag}", (ex, ey, ez), (0.115, 0.055, 0.13), m_white, subsurf=1)
        add_sphere(f"EyeIris_{tag}", (ex, ey - 0.035, ez - 0.005), (0.092, 0.04, 0.11), m_eye_iris, subsurf=1)
        add_sphere(f"EyePupil_{tag}", (ex, ey - 0.055, ez - 0.005), (0.05, 0.025, 0.062), m_eye_pupil, subsurf=1)
        add_sphere(f"EyeSparkleBig_{tag}", (ex - 0.032, ey - 0.068, ez + 0.042), (0.028, 0.015, 0.028), m_white, subsurf=1)
        add_sphere(f"EyeSparkleSmall_{tag}", (ex + 0.03, ey - 0.066, ez - 0.04), (0.015, 0.012, 0.015), m_white, subsurf=1)
        # 粉紅圓潤腮紅
        add_sphere(f"Blush_{tag}", (side * 0.30, -0.45, head_z - 0.18), (0.085, 0.03, 0.048), m_blush, subsurf=1)

    # 開心微笑小嘴巴
    add_sphere("Mouth", (0, -0.52, head_z - 0.24), (0.085, 0.045, 0.065), m_mouth, subsurf=1)

    # 7. 多束立體微彎齊瀏海 + 兩側短髮絲（告別條紋圓柱！）
    bang_x_list = [-0.26, -0.17, -0.085, 0.0, 0.085, 0.17, 0.26]
    for i, bx in enumerate(bang_x_list):
        curve_y = -0.46 + (bx * bx) * 0.6
        add_nurbs_tube(
            f"Bang_{i}",
            [
                (bx * 0.85, curve_y + 0.10, head_z + 0.42, 0.85),
                (bx, curve_y - 0.04, head_z + 0.24, 1.05),
                (bx * 1.02, curve_y - 0.06, head_z + 0.06, 0.65),
            ],
            m_hair,
            bevel_depth=0.068,
            resolution=10,
        )

    # 兩側自然下垂短髮束
    for side, tag in [(-1, "L"), (1, "R")]:
        for layer, (dy, dz, r_scale) in enumerate([(-0.34, 0.0, 1.0), (-0.22, -0.05, 0.95)]):
            add_nurbs_tube(
                f"SideHair_{tag}_{layer}",
                [
                    (side * 0.34, dy + 0.05, head_z + 0.34, 0.9 * r_scale),
                    (side * 0.48, dy - 0.02, head_z + 0.05 + dz, 1.1 * r_scale),
                    (side * 0.50, dy - 0.06, head_z - 0.28 + dz, 0.85 * r_scale),
                    (side * 0.43, dy - 0.04, head_z - 0.44 + dz, 0.25 * r_scale),
                ],
                m_hair,
                bevel_depth=0.085,
                resolution=10,
            )

    # 右側（正面視角左側）雙銀色髮夾
    add_box("HairClip_1", (-0.36, -0.42, head_z + 0.22), (0.16, 0.03, 0.035), m_metal, rot=(0, -0.35, 0.35), bevel=0.006, subsurf=0)
    add_box("HairClip_2", (-0.38, -0.40, head_z + 0.15), (0.14, 0.03, 0.032), m_metal, rot=(0, -0.55, 0.35), bevel=0.006, subsurf=0)

    export_glb("guga.glb")


# =========================================================
# 2. 建立童話木頭郵筒 (mailbox.glb) 取代兩根陽春圓柱
# =========================================================
def build_mailbox():
    clear_scene()

    m_wood = make_mat("Mail_Wood", (0.48, 0.28, 0.15, 1.0), roughness=0.78)
    m_wood_dark = make_mat("Mail_WoodDark", (0.30, 0.17, 0.09, 1.0), roughness=0.82)
    m_cream = make_mat("Mail_Body", (0.94, 0.72, 0.58, 1.0), roughness=0.45, coat=0.2)
    m_red = make_mat("Mail_FlagRed", (0.95, 0.24, 0.28, 1.0), roughness=0.35, coat=0.4)
    m_gold = make_mat("Mail_Brass", (0.92, 0.72, 0.22, 1.0), roughness=0.25, metallic=0.85)
    m_cap = make_mat("Mush_Cap", (0.98, 0.42, 0.52, 1.0), roughness=0.4, coat=0.3)
    m_stem = make_mat("Mush_Stem", (0.96, 0.94, 0.88, 1.0), roughness=0.7)

    # 木頭支撐柱 + 底座橫樑
    add_box("Post", (0, 0, 0.75), (0.24, 0.24, 1.5), m_wood, bevel=0.035, subsurf=1)
    add_box("PostBase", (0, 0, 0.08), (0.42, 0.42, 0.16), m_wood_dark, bevel=0.04, subsurf=1)
    add_box("Shelf", (0, 0, 1.48), (0.68, 0.92, 0.10), m_wood_dark, bevel=0.02, subsurf=1)

    # 圓拱形郵筒主體（底部方箱 + 頂部半圓筒）
    add_box("BoxLower", (0, 0, 1.72), (0.62, 0.86, 0.42), m_cream, bevel=0.03, subsurf=1)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.31, depth=0.86, location=(0, 0, 1.93), rotation=(math.pi / 2, 0, 0))
    finalize_obj(bpy.context.active_object, m_cream, subsurf=1)

    # 正面信件投遞門框、投信口與黃銅把手
    add_box("FrontRim", (0, -0.44, 1.82), (0.52, 0.05, 0.52), m_wood_dark, bevel=0.02, subsurf=1)
    add_box("MailSlot", (0, -0.47, 1.92), (0.34, 0.04, 0.07), m_wood, bevel=0.01, subsurf=0)
    add_sphere("HandleKnob", (0, -0.49, 1.72), (0.045, 0.045, 0.045), m_gold, subsurf=1)

    # 右側紅色小信旗（桿子 + 小旗面 + 軸承鈕）
    add_sphere("FlagPivot", (0.33, -0.10, 1.78), (0.05, 0.05, 0.05), m_gold, subsurf=1)
    add_box("FlagRod", (0.36, -0.10, 2.02), (0.035, 0.035, 0.48), m_red, bevel=0.008, subsurf=0)
    add_box("FlagTip", (0.36, -0.22, 2.20), (0.035, 0.22, 0.14), m_red, bevel=0.01, subsurf=0)

    # 郵筒腳邊的小蘑菇點綴
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.06, depth=0.18, location=(0.28, -0.22, 0.09))
    finalize_obj(bpy.context.active_object, m_stem, subsurf=1)
    add_sphere("MushCap", (0.28, -0.22, 0.20), (0.14, 0.14, 0.09), m_cap, subsurf=2)

    export_glb("mailbox.glb")


if __name__ == "__main__":
    build_guga()
    build_mailbox()