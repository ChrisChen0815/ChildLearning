"""
Hierarchical High-Subdivision glTF 2.0 (.glb) Compiler for Amusement Park Rides
Outputs real binary .glb files into assets/models/:
  1. assets/models/ferris_wheel.glb  (exact hierarchy: FerrisWheel_Support, FerrisWheel_Wheel, FerrisWheel_Cabin_0..7)
  2. assets/models/pirate_ship.glb   (exact hierarchy: Pirate_Support, Pirate_Pivot, Pirate_Seat)
  3. assets/models/bumper_arena.glb  (circular neon bumper arena)
  4. assets/models/bumper_car.glb    (detailed bumper car mesh)
  5. assets/models/roller_coaster.glb (closed 3D track + ties + support pillars + Car_0..2)
Also writes assets/data/rides_glb_b64.js for offline file:/// support.
"""

import os
import sys
import json
import math
import struct
import base64
import numpy as np

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)
from compile_glb_models import (
    gen_uv_sphere, gen_rounded_box, gen_torus, gen_cylinder,
    apply_transform, blender_to_gltf_yup
)

OUT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets", "models"))
DATA_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets", "data"))
os.makedirs(OUT_DIR, exist_ok=True)


def srgb_to_lin(c):
    c = float(c)
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def align_z_to_vec_euler(vec):
    """Returns XYZ Euler angles that rotate local +Z to align with 3D vector `vec`."""
    v = np.array(vec, dtype=np.float64)
    v /= max(np.linalg.norm(v), 1e-9)
    z = np.array([0.0, 0.0, 1.0])
    axis = np.cross(z, v)
    s = np.linalg.norm(axis)
    c = float(np.dot(z, v))
    if s < 1e-8:
        return (0.0, 0.0, 0.0) if c > 0 else (math.pi, 0.0, 0.0)
    axis /= s
    angle = math.atan2(s, c)
    # Axis-angle to rotation matrix -> XYZ Euler
    x, y, zc = axis
    C = 1.0 - c
    R = np.array([
        [x*x*C + c,   x*y*C - zc*s, x*zc*C + y*s],
        [y*x*C + zc*s, y*y*C + c,   y*zc*C - x*s],
        [zc*x*C - y*s, zc*y*C + x*s, zc*zc*C + c]
    ])
    sy = math.sqrt(R[0, 0]**2 + R[1, 0]**2)
    if sy > 1e-6:
        rx = math.atan2(R[2, 1], R[2, 2])
        ry = math.atan2(-R[2, 0], sy)
        rz = math.atan2(R[1, 0], R[0, 0])
    else:
        rx = math.atan2(-R[1, 2], R[1, 1])
        ry = math.atan2(-R[2, 0], sy)
        rz = 0.0
    return (rx, ry, rz)


class HierarchicalGLBBuilder:
    def __init__(self):
        self.materials = []
        self.mat_map = {}
        self.meshes = []   # list of (name, verts_f32, norms_f32, idx_u32, mat_idx)
        self.nodes = []    # list of dict: {name, translation?, children?, mesh?}

    def make_mat(self, name, rgba, roughness=0.5, metallic=0.0, coat=0.0, emission=None, emission_strength=0.0, alpha=1.0):
        if name in self.mat_map:
            return self.mat_map[name]
        lin_rgba = [srgb_to_lin(rgba[0]), srgb_to_lin(rgba[1]), srgb_to_lin(rgba[2]), float(alpha)]
        mat_def = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": lin_rgba,
                "roughnessFactor": float(roughness),
                "metallicFactor": float(metallic),
            }
        }
        if alpha < 1.0:
            mat_def["alphaMode"] = "BLEND"
        exts = {}
        if coat > 0:
            exts["KHR_materials_clearcoat"] = {
                "clearcoatFactor": float(coat),
                "clearcoatRoughnessFactor": 0.1
            }
        if emission is not None and emission_strength > 0:
            mat_def["emissiveFactor"] = [
                min(1.0, srgb_to_lin(emission[0])),
                min(1.0, srgb_to_lin(emission[1])),
                min(1.0, srgb_to_lin(emission[2]))
            ]
            exts["KHR_materials_emissive_strength"] = {"emissiveStrength": float(emission_strength)}
        if exts:
            mat_def["extensions"] = exts
        idx = len(self.materials)
        self.materials.append(mat_def)
        self.mat_map[name] = idx
        return idx

    def make_empty(self, name, loc=(0, 0, 0), parent=None):
        gx, gy, gz = float(loc[0]), float(loc[2]), float(-loc[1])
        node = {"name": name, "children": [], "_is_root": parent is None}
        if abs(gx) > 1e-6 or abs(gy) > 1e-6 or abs(gz) > 1e-6:
            node["translation"] = [gx, gy, gz]
        node_idx = len(self.nodes)
        self.nodes.append(node)
        if parent is not None:
            self.nodes[parent]["children"].append(node_idx)
        return node_idx

    def _attach_mesh_node(self, name, gv, gn, idx, mat_idx, parent=None):
        mesh_idx = len(self.meshes)
        self.meshes.append((name, gv.astype(np.float32), gn.astype(np.float32), idx.astype(np.uint32), mat_idx))
        node = {"name": name, "mesh": mesh_idx, "_is_root": parent is None}
        node_idx = len(self.nodes)
        self.nodes.append(node)
        if parent is not None:
            self.nodes[parent]["children"].append(node_idx)
        return node_idx

    def add_box(self, name, loc, scale, mat, rot=(0, 0, 0), bevel=0.04, subsurf=1, parent=None):
        v, n, idx = gen_rounded_box(scale, bevel=bevel, segs=5 if subsurf else 3)
        gv, gn = apply_transform(v, n, loc, (1.0, 1.0, 1.0), rot)
        return self._attach_mesh_node(name, gv, gn, idx, mat, parent)

    def add_sphere(self, name, loc, scale, mat, rot=(0, 0, 0), subsurf=1, parent=None):
        u_s = 36 if subsurf >= 1 else 18
        v_s = 24 if subsurf >= 1 else 12
        v, n, idx = gen_uv_sphere(u_s, v_s)
        gv, gn = apply_transform(v, n, loc, scale, rot)
        return self._attach_mesh_node(name, gv, gn, idx, mat, parent)

    def add_cylinder(self, name, loc, radius, depth, mat, rot=(0, 0, 0), vertices=20, parent=None):
        v, n, idx = gen_cylinder(radius, depth, r_seg=max(16, vertices))
        gv, gn = apply_transform(v, n, loc, (1.0, 1.0, 1.0), rot)
        return self._attach_mesh_node(name, gv, gn, idx, mat, parent)

    def add_torus(self, name, loc, major_r, minor_r, mat, rot=(0, 0, 0), major_seg=48, minor_seg=16, parent=None):
        v, n, idx = gen_torus(major_r, minor_r, major_seg, minor_seg)
        gv, gn = apply_transform(v, n, loc, (1.0, 1.0, 1.0), rot)
        return self._attach_mesh_node(name, gv, gn, idx, mat, parent)

    def export_glb(self, filepath):
        bin_chunks = bytearray()
        buffer_views = []
        accessors = []
        gltf_meshes = []

        def pad4(b):
            rem = len(b) % 4
            if rem:
                b.extend(b'\x00' * (4 - rem))

        for name, v, n, idx, mat_idx in self.meshes:
            pos_b = v.tobytes()
            pos_off = len(bin_chunks)
            bin_chunks.extend(pos_b)
            pad4(bin_chunks)
            bv_pos = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": pos_off, "byteLength": len(pos_b), "target": 34962})
            acc_pos = len(accessors)
            accessors.append({
                "bufferView": bv_pos, "componentType": 5126, "count": len(v), "type": "VEC3",
                "min": v.min(axis=0).tolist(), "max": v.max(axis=0).tolist()
            })

            nrm_b = n.tobytes()
            nrm_off = len(bin_chunks)
            bin_chunks.extend(nrm_b)
            pad4(bin_chunks)
            bv_nrm = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": nrm_off, "byteLength": len(nrm_b), "target": 34962})
            acc_nrm = len(accessors)
            accessors.append({"bufferView": bv_nrm, "componentType": 5126, "count": len(n), "type": "VEC3"})

            idx_b = idx.tobytes()
            idx_off = len(bin_chunks)
            bin_chunks.extend(idx_b)
            pad4(bin_chunks)
            bv_idx = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": idx_off, "byteLength": len(idx_b), "target": 34963})
            acc_idx = len(accessors)
            accessors.append({"bufferView": bv_idx, "componentType": 5125, "count": len(idx), "type": "SCALAR"})

            gltf_meshes.append({
                "name": name,
                "primitives": [{
                    "attributes": {"POSITION": acc_pos, "NORMAL": acc_nrm},
                    "indices": acc_idx, "material": mat_idx, "mode": 4
                }]
            })

        clean_nodes = []
        root_indices = []
        for i, nd in enumerate(self.nodes):
            c_nd = {"name": nd["name"]}
            if "translation" in nd:
                c_nd["translation"] = nd["translation"]
            if "mesh" in nd:
                c_nd["mesh"] = nd["mesh"]
            if nd.get("children"):
                c_nd["children"] = nd["children"]
            if nd.get("_is_root"):
                root_indices.append(i)
            clean_nodes.append(c_nd)

        gltf_dict = {
            "asset": {"version": "2.0", "generator": "WonderKids Hierarchical Ride GLB Compiler"},
            "extensionsUsed": ["KHR_materials_clearcoat", "KHR_materials_emissive_strength"],
            "scene": 0,
            "scenes": [{"name": "Scene", "nodes": root_indices}],
            "nodes": clean_nodes,
            "meshes": gltf_meshes,
            "materials": self.materials,
            "buffers": [{"byteLength": len(bin_chunks)}],
            "bufferViews": buffer_views,
            "accessors": accessors
        }

        json_bytes = json.dumps(gltf_dict, separators=(',', ':')).encode('utf-8')
        while len(json_bytes) % 4 != 0:
            json_bytes += b' '

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
        with open(filepath, "wb") as f:
            f.write(struct.pack("<III", 0x46546C67, 2, total_len))
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack("<II", len(bin_chunks), 0x004E4942))
            f.write(bin_chunks)
        print(f"[OK] Exported Ride GLB: {filepath} ({total_len:,} bytes, {len(self.meshes)} meshes)")
        return filepath


def compile_ferris_wheel():
    b = HierarchicalGLBBuilder()
    m_base = b.make_mat("Ferris_Base", (0.94, 0.95, 0.97, 1.0), roughness=0.55)
    m_frame = b.make_mat("Ferris_FrameBlue", (0.22, 0.56, 0.88, 1.0), roughness=0.32, metallic=0.5)
    m_rim = b.make_mat("Ferris_RimWhite", (0.98, 0.98, 1.0, 1.0), roughness=0.28, coat=0.4)
    m_gold = b.make_mat("Ferris_Gold", (0.98, 0.76, 0.16, 1.0), roughness=0.22, metallic=0.88)
    m_bulb = b.make_mat("Ferris_Bulb", (1.0, 0.92, 0.45, 1.0), roughness=0.15, emission=(1.0, 0.86, 0.35, 1.0), emission_strength=3.0)
    m_glass = b.make_mat("Ferris_Glass", (0.78, 0.94, 1.0, 1.0), roughness=0.08, coat=0.4, alpha=0.16)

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

    support_root = b.make_empty("FerrisWheel_Support")
    b.add_box("FerrisPlatform", (0, 0, 0.18), (5.4, 3.6, 0.36), m_base, bevel=0.06, parent=support_root)
    b.add_box("FerrisBoardingStep", (0, -1.65, 0.36), (2.4, 0.9, 0.32), m_gold, bevel=0.04, parent=support_root)

    for sy in [-1.15, 1.15]:
        for sx in [-2.1, 2.1]:
            p_bot = np.array([sx, sy, 0.30])
            p_top = np.array([0.0, sy, hub_z])
            vec = p_top - p_bot
            mid = (p_bot + p_top) * 0.5
            rot = align_z_to_vec_euler(vec)
            b.add_cylinder(
                f"FerrisLeg_{sy}_{sx}", mid.tolist(), 0.15, float(np.linalg.norm(vec)), m_frame,
                rot=rot, vertices=18, parent=support_root
            )
        b.add_sphere(f"HubCap_{sy}", (0, sy * 1.12, hub_z), (0.36, 0.20, 0.36), m_gold, subsurf=1, parent=support_root)

    b.add_cylinder("CenterAxle", (0, 0, hub_z), 0.20, 2.6, m_gold, rot=(math.pi / 2, 0, 0), vertices=24, parent=support_root)

    wheel_pivot = b.make_empty("FerrisWheel_Wheel", loc=(0, 0, hub_z))

    for sy in [-0.55, 0.55]:
        b.add_torus(f"OuterRim_{sy}", (0, sy, 0), wheel_r, 0.10, m_rim, rot=(math.pi / 2, 0, 0), major_seg=48, parent=wheel_pivot)
        b.add_torus(f"InnerRim_{sy}", (0, sy, 0), wheel_r * 0.55, 0.06, m_gold, rot=(math.pi / 2, 0, 0), major_seg=36, parent=wheel_pivot)

        for i in range(8):
            ang = (i / 8.0) * math.pi * 2.0
            sx_mid = math.cos(ang) * (wheel_r * 0.5)
            sz_mid = math.sin(ang) * (wheel_r * 0.5)
            b.add_cylinder(
                f"Spoke_{sy}_{i}", (sx_mid, sy, sz_mid), 0.055, wheel_r, m_rim,
                rot=(0, math.pi / 2 - ang, 0), vertices=14, parent=wheel_pivot
            )
            bx = math.cos(ang + math.pi / 8.0) * (wheel_r + 0.12)
            bz = math.sin(ang + math.pi / 8.0) * (wheel_r + 0.12)
            b.add_sphere(f"WheelBulb_{sy}_{i}", (bx, sy, bz), (0.10, 0.10, 0.10), m_bulb, subsurf=0, parent=wheel_pivot)

    for c in range(8):
        ang = (c / 8.0) * math.pi * 2.0
        cx = math.cos(ang) * wheel_r
        cz = math.sin(ang) * wheel_r

        b.add_cylinder(f"CabinBar_{c}", (cx, 0, cz), 0.05, 1.1, m_gold, rot=(math.pi / 2, 0, 0), vertices=14, parent=wheel_pivot)

        cabin_pivot = b.make_empty(f"FerrisWheel_Cabin_{c}", loc=(cx, 0, cz), parent=wheel_pivot)
        c_mat = b.make_mat(f"CabinMat_{c}", cabin_palette[c], roughness=0.25, coat=0.7)

        b.add_cylinder(f"CabinHanger_{c}", (0, 0, -0.28), 0.045, 0.56, m_gold, vertices=14, parent=cabin_pivot)
        b.add_sphere(f"CabinRoof_{c}", (0, 0, -0.54), (0.58, 0.50, 0.20), c_mat, subsurf=1, parent=cabin_pivot)
        for pa in [0.25, 0.75, 1.25, 1.75]:
            px = math.cos(pa * math.pi) * 0.42
            py = math.sin(pa * math.pi) * 0.36
            b.add_cylinder(f"CabinPost_{c}_{pa}", (px, py, -0.92), 0.028, 0.64, m_gold, vertices=10, parent=cabin_pivot)
        b.add_cylinder(f"CabinGlass_{c}", (0, 0, -0.92), 0.44, 0.52, m_glass, vertices=24, parent=cabin_pivot)
        b.add_sphere(f"CabinBody_{c}", (0, 0, -1.30), (0.56, 0.48, 0.32), c_mat, subsurf=1, parent=cabin_pivot)
        b.make_empty(f"FerrisWheel_Seat_{c}", loc=(0, 0, -1.14), parent=cabin_pivot)

    return b.export_glb(os.path.join(OUT_DIR, "ferris_wheel.glb"))


def compile_pirate_ship():
    b = HierarchicalGLBBuilder()
    m_base = b.make_mat("Pirate_Base", (0.92, 0.90, 0.86, 1.0), roughness=0.65)
    m_steel = b.make_mat("Pirate_Steel", (0.76, 0.82, 0.88, 1.0), roughness=0.28, metallic=0.68)
    m_gold = b.make_mat("Pirate_Gold", (0.96, 0.74, 0.18, 1.0), roughness=0.22, metallic=0.86)
    m_wood = b.make_mat("Pirate_Wood", (0.48, 0.26, 0.13, 1.0), roughness=0.68)
    m_trim = b.make_mat("Pirate_Red", (0.88, 0.22, 0.26, 1.0), roughness=0.35, coat=0.4)

    sup = b.make_empty("Pirate_Support")
    b.add_box("PiratePlatform", (0, 0, 0.15), (4.8, 3.6, 0.30), m_base, bevel=0.05, parent=sup)

    pivot_z = 5.4
    for sy in [-1.35, 1.35]:
        for sx in [-2.0, 2.0]:
            p_bot = np.array([sx, sy, 0.25])
            p_top = np.array([0.0, sy, pivot_z])
            vec = p_top - p_bot
            mid = (p_bot + p_top) * 0.5
            b.add_cylinder(
                f"PirateLeg_{sy}_{sx}", mid.tolist(), 0.14, float(np.linalg.norm(vec)), m_steel,
                rot=align_z_to_vec_euler(vec), vertices=18, parent=sup
            )
    b.add_cylinder("PirateTopAxle", (0, 0, pivot_z), 0.18, 3.1, m_gold, rot=(math.pi / 2, 0, 0), vertices=20, parent=sup)

    piv = b.make_empty("Pirate_Pivot", loc=(0, 0, pivot_z))
    for sy in [-0.85, 0.85]:
        b.add_cylinder(f"HangerArm_{sy}", (0, sy, -1.9), 0.08, 3.8, m_steel, vertices=14, parent=piv)

    # Curved boat hull & golden prow spires
    b.add_sphere("BoatHull", (0, 0, -3.85), (2.25, 0.92, 0.58), m_wood, subsurf=1, parent=piv)
    b.add_box("BoatDeck", (0, 0, -3.55), (3.4, 1.35, 0.18), m_trim, bevel=0.04, parent=piv)
    for s in [-1, 1]:
        b.add_sphere(f"BoatProw_{s}", (s * 2.1, 0, -3.30), (0.55, 0.42, 0.42), m_gold, rot=(0, s * -0.5, 0), subsurf=1, parent=piv)

    b.make_empty("Pirate_Seat", loc=(0, 0, -3.45), parent=piv)
    return b.export_glb(os.path.join(OUT_DIR, "pirate_ship.glb"))


def compile_bumper_arena():
    b = HierarchicalGLBBuilder()
    m_floor = b.make_mat("Arena_Floor", (0.20, 0.26, 0.34, 1.0), roughness=0.24, coat=0.85)
    m_neon = b.make_mat("Arena_Neon", (0.05, 0.85, 0.92, 1.0), roughness=0.2, emission=(0.05, 0.75, 0.95, 1.0), emission_strength=2.2)
    m_post = b.make_mat("Arena_Post", (0.98, 0.76, 0.18, 1.0), roughness=0.25, metallic=0.8)

    root = b.make_empty("BumperArena_Root")
    arena_r = 4.8
    b.add_cylinder("ArenaFloor", (0, 0, 0.12), arena_r, 0.24, m_floor, vertices=48, parent=root)
    b.add_torus("ArenaNeonWall", (0, 0, 0.42), arena_r - 0.15, 0.20, m_neon, major_seg=48, parent=root)
    for i in range(12):
        a = (i / 12.0) * math.pi * 2.0
        b.add_sphere(f"WallOrb_{i}", (math.cos(a) * (arena_r - 0.15), math.sin(a) * (arena_r - 0.15), 0.68), (0.14, 0.14, 0.14), m_post, subsurf=0, parent=root)
    return b.export_glb(os.path.join(OUT_DIR, "bumper_arena.glb"))


def compile_bumper_car():
    b = HierarchicalGLBBuilder()
    m_rubber = b.make_mat("Bumper_Rubber", (0.12, 0.14, 0.18, 1.0), roughness=0.85)
    m_body = b.make_mat("Bumper_Body", (0.98, 0.28, 0.36, 1.0), roughness=0.18, coat=1.0)
    m_light = b.make_mat("Bumper_Light", (1.0, 0.95, 0.55, 1.0), roughness=0.15, emission=(1.0, 0.9, 0.35, 1.0), emission_strength=2.5)
    m_pole = b.make_mat("Bumper_Pole", (0.82, 0.85, 0.88, 1.0), roughness=0.22, metallic=0.85)

    root = b.make_empty("BumperCar_Root")
    b.add_torus("RubberRing", (0, 0, 0.22), 0.58, 0.16, m_rubber, major_seg=32, parent=root)
    b.add_sphere("CarShell", (0, 0, 0.42), (0.52, 0.65, 0.32), m_body, subsurf=1, parent=root)
    for sx in [-0.24, 0.24]:
        b.add_sphere(f"Headlight_{sx}", (sx, -0.58, 0.42), (0.09, 0.08, 0.09), m_light, subsurf=0, parent=root)
    b.add_cylinder("SparkAntenna", (0, 0.48, 1.15), 0.025, 1.45, m_pole, vertices=10, parent=root)
    b.make_empty("BumperCar_Seat", loc=(0, 0.05, 0.46), parent=root)
    return b.export_glb(os.path.join(OUT_DIR, "bumper_car.glb"))


def catmull_rom_closed(pts, samples=160):
    """Evaluates a closed centripetal/standard Catmull-Rom spline matching THREE.CatmullRomCurve3."""
    P = [np.array(p, dtype=np.float64) for p in pts]
    n = len(P)
    out = []
    for s in range(samples):
        u = (s / float(samples)) * n
        i = int(math.floor(u)) % n
        t = u - math.floor(u)
        p0 = P[(i - 1) % n]
        p1 = P[i]
        p2 = P[(i + 1) % n]
        p3 = P[(i + 2) % n]
        t2 = t * t
        t3 = t2 * t
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return out


def gen_closed_tube_gltf(curve_pts_three, radius=0.09, radial_seg=10):
    """Generates vertices, normals, indices directly in glTF Y-up space for a closed 3D rail tube."""
    n = len(curve_pts_three)
    verts = []
    norms = []
    up = np.array([0.0, 1.0, 0.0])
    for i in range(n):
        p_prev = curve_pts_three[(i - 1) % n]
        p_curr = curve_pts_three[i]
        p_next = curve_pts_three[(i + 1) % n]
        tan = p_next - p_prev
        tan /= max(np.linalg.norm(tan), 1e-8)
        right = np.cross(tan, up)
        if np.linalg.norm(right) < 1e-6:
            right = np.array([1.0, 0.0, 0.0])
        else:
            right /= np.linalg.norm(right)
        bnorm = np.cross(right, tan)
        bnorm /= max(np.linalg.norm(bnorm), 1e-8)
        for j in range(radial_seg):
            ang = (j / float(radial_seg)) * math.pi * 2.0
            nrm = math.cos(ang) * right + math.sin(ang) * bnorm
            verts.append(p_curr + nrm * radius)
            norms.append(nrm)

    indices = []
    for i in range(n):
        ni = (i + 1) % n
        for j in range(radial_seg):
            nj = (j + 1) % radial_seg
            a = i * radial_seg + j
            b_idx = ni * radial_seg + j
            c = ni * radial_seg + nj
            d = i * radial_seg + nj
            indices.extend([a, b_idx, c, a, c, d])
    return np.array(verts, dtype=np.float32), np.array(norms, dtype=np.float32), np.array(indices, dtype=np.uint32)


def compile_roller_coaster():
    b = HierarchicalGLBBuilder()
    m_rail = b.make_mat("Coaster_RailRed", (0.94, 0.24, 0.30, 1.0), roughness=0.25, metallic=0.62, coat=0.5)
    m_spine = b.make_mat("Coaster_SpineGold", (0.98, 0.76, 0.18, 1.0), roughness=0.26, metallic=0.75)
    m_tie = b.make_mat("Coaster_TieWhite", (0.97, 0.98, 1.0, 1.0), roughness=0.45)
    m_pillar = b.make_mat("Coaster_PillarBlue", (0.32, 0.64, 0.92, 1.0), roughness=0.35, metallic=0.48)
    m_base = b.make_mat("Coaster_Base", (0.92, 0.94, 0.96, 1.0), roughness=0.6)
    m_light = b.make_mat("Coaster_Headlight", (1.0, 0.95, 0.55, 1.0), roughness=0.15, emission=(1.0, 0.90, 0.35, 1.0), emission_strength=2.8)

    # Exact Three.js Y-up control points (compact East-side loop: X in [-4.5, 4.6], Z in [-5.0, 4.8], Y up to 6.2)
    ctrl_three = [
        (-3.6, 0.95,  4.2),
        ( 1.2, 2.85,  4.8),
        ( 4.6, 6.20,  2.2),
        ( 4.4, 2.35, -2.6),
        ( 1.0, 4.65, -5.0),
        (-3.2, 1.90, -4.2),
        (-4.5, 2.95, -0.4),
        (-4.2, 1.20,  2.2),
    ]
    samples = catmull_rom_closed(ctrl_three, samples=144)
    root = b.make_empty("Coaster_TrackRoot")

    # Station boarding deck at (-3.6, 0, 4.2) in Three.js -> Blender (-3.6, -4.2, 0)
    b.add_box("CoasterStationDeck", (-3.6, -4.2, 0.22), (2.6, 2.2, 0.44), m_base, bevel=0.05, parent=root)

    # Dual offset rails + lower spine rail directly in glTF Y-up space
    left_pts, right_pts, spine_pts = [], [], []
    up = np.array([0.0, 1.0, 0.0])
    n = len(samples)
    for i in range(n):
        p = samples[i]
        tan = samples[(i + 1) % n] - samples[(i - 1) % n]
        tan /= max(np.linalg.norm(tan), 1e-8)
        right = np.cross(tan, up)
        right /= max(np.linalg.norm(right), 1e-8)
        left_pts.append(p - right * 0.34)
        right_pts.append(p + right * 0.34)
        spine_pts.append(p + np.array([0.0, -0.18, 0.0]))

    for rname, rpts, rrad, rmat in [
        ("RailLeft", left_pts, 0.065, m_rail),
        ("RailRight", right_pts, 0.065, m_rail),
        ("RailSpine", spine_pts, 0.085, m_spine),
    ]:
        gv, gn, idx = gen_closed_tube_gltf(rpts, radius=rrad, radial_seg=10)
        b._attach_mesh_node(rname, gv, gn, idx, rmat, parent=root)

    # Cross ties & support pillars (convert Three.js (tx, ty, tz) -> Blender (tx, -tz, ty))
    for i in range(0, n, 3):
        p = samples[i]
        tan = samples[(i + 1) % n] - samples[(i - 1) % n]
        yaw_bl = math.atan2(tan[0], tan[2])
        tx, ty, tz = float(p[0]), float(p[1]), float(p[2])
        b.add_box(f"CoasterTie_{i}", (tx, -tz, ty - 0.06), (0.82, 0.18, 0.08), m_tie, rot=(0, 0, yaw_bl), bevel=0.015, subsurf=0, parent=root)

        if i % 12 == 0:
            h = max(0.4, ty - 0.16)
            b.add_cylinder(f"CoasterPillar_{i}", (tx, -tz, h * 0.5), 0.11, h, m_pillar, vertices=14, parent=root)
            b.add_cylinder(f"CoasterFoot_{i}", (tx, -tz, 0.10), 0.28, 0.20, m_base, vertices=14, parent=root)

    # 3 streamlined train cars (each as its own movable empty node at origin so Three.js drives position/lookAt)
    car_colors = [
        ("LeadYellow", (1.0, 0.82, 0.16, 1.0)),
        ("MidCoral",   (1.0, 0.34, 0.42, 1.0)),
        ("TailBlue",   (0.24, 0.68, 1.0, 1.0)),
    ]
    for idx_c, (cname, rgba) in enumerate(car_colors):
        c_mat = b.make_mat(f"CoasterCar_{cname}", rgba, roughness=0.18, coat=1.0)
        car_node = b.make_empty(f"Coaster_Car_{idx_c}")
        # Car oriented so Three.js +Z is forward (Blender -Y is forward)
        b.add_box(f"CarBody_{idx_c}", (0, 0, 0.28), (0.82, 1.18, 0.44), c_mat, bevel=0.08, subsurf=1, parent=car_node)
        b.add_sphere(f"CarNose_{idx_c}", (0, -0.56, 0.26), (0.40, 0.42, 0.24), c_mat, subsurf=1, parent=car_node)
        if idx_c == 0:
            for sx in [-0.22, 0.22]:
                b.add_sphere(f"CarLight_{sx}", (sx, -0.90, 0.28), (0.08, 0.08, 0.08), m_light, subsurf=0, parent=car_node)
            b.make_empty("Coaster_Seat", loc=(0, 0.05, 0.40), parent=car_node)

    return b.export_glb(os.path.join(OUT_DIR, "roller_coaster.glb"))


if __name__ == "__main__":
    p_ferris = compile_ferris_wheel()
    p_coaster = compile_roller_coaster()
    p_pirate = compile_pirate_ship()
    p_arena = compile_bumper_arena()
    p_car = compile_bumper_car()

    # Mirror into assets/data/rides_glb_b64.js for offline file:/// support
    mapping = {
        "FERRIS_GLB_B64": p_ferris,
        "COASTER_GLB_B64": p_coaster,
        "PIRATE_GLB_B64": p_pirate,
        "ARENA_GLB_B64": p_arena,
        "CAR_GLB_B64": p_car,
    }
    b64_path = os.path.join(DATA_DIR, "rides_glb_b64.js")
    with open(b64_path, "w", encoding="utf-8") as f:
        for k, path in mapping.items():
            with open(path, "rb") as rf:
                enc = base64.b64encode(rf.read()).decode("ascii")
            f.write(f'window.{k} = "{enc}";\n')
    print(f"[OK] Exported offline rides bundle: {b64_path}")
