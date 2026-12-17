"""
Direct High-Subdivision glTF 2.0 (.glb) Compiler for scripts/build_assets.py
Executes the exact geometry, transformations, bevels, NURBS organic tubes,
and PBR materials defined in scripts/build_assets.py using NumPy, outputting:
  - assets/models/guga.glb
  - assets/models/mailbox.glb
  - assets/data/guga_glb_b64.js (offline file:/// fallback mirror)
"""

import os
import json
import math
import struct
import base64
import numpy as np

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets", "models"))
DATA_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets", "data"))
os.makedirs(OUT_DIR, exist_ok=True)


def euler_xyz_matrix(rx, ry, rz):
    """Blender default XYZ Euler rotation matrix (R = Rz @ Ry @ Rx)."""
    cx, sx = math.cos(rx), math.sin(rx)
    cy, sy = math.cos(ry), math.sin(ry)
    cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float64)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float64)
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float64)
    return Rz @ Ry @ Rx


def blender_to_gltf_yup(verts, norms):
    """Blender Z-up (-Y forward) -> glTF Y-up (+Z forward): (x, y, z) -> (x, z, -y)."""
    v_out = np.empty_like(verts, dtype=np.float32)
    v_out[:, 0] = verts[:, 0]
    v_out[:, 1] = verts[:, 2]
    v_out[:, 2] = -verts[:, 1]

    n_out = np.empty_like(norms, dtype=np.float32)
    n_out[:, 0] = norms[:, 0]
    n_out[:, 1] = norms[:, 2]
    n_out[:, 2] = -norms[:, 1]
    lens = np.linalg.norm(n_out, axis=1, keepdims=True)
    n_out = n_out / np.maximum(lens, 1e-8)
    return v_out, n_out


def apply_transform(verts, norms, loc, scale, rot):
    S = np.array(scale, dtype=np.float64)
    R = euler_xyz_matrix(*rot)
    T = np.array(loc, dtype=np.float64)

    v = (verts * S) @ R.T + T
    # Normal matrix = R @ diag(1/S)
    invS = 1.0 / np.where(np.abs(S) < 1e-8, 1e-8, S)
    n = (norms * invS) @ R.T
    lens = np.linalg.norm(n, axis=1, keepdims=True)
    n = n / np.maximum(lens, 1e-8)
    return blender_to_gltf_yup(v, n)


def gen_uv_sphere(u_seg=64, v_seg=40):
    u = np.linspace(0, 2 * math.pi, u_seg + 1)
    v = np.linspace(0, math.pi, v_seg + 1)
    uu, vv = np.meshgrid(u, v)
    x = np.sin(vv) * np.cos(uu)
    y = np.sin(vv) * np.sin(uu)
    z = np.cos(vv)
    verts = np.stack([x, y, z], axis=-1).reshape(-1, 3)
    norms = verts.copy()

    indices = []
    cols = u_seg + 1
    for j in range(v_seg):
        for i in range(u_seg):
            a = j * cols + i
            b = a + 1
            c = (j + 1) * cols + i
            d = c + 1
            if j != 0:
                indices.extend([a, c, b])
            if j != v_seg - 1:
                indices.extend([b, c, d])
    return verts, norms, np.array(indices, dtype=np.uint32)


def gen_rounded_box(scale, bevel=0.08, segs=6):
    """Generates a smooth beveled box in world-scale dimensions then normalizes back if needed."""
    sx, sy, sz = scale
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    r = min(bevel, hx * 0.48, hy * 0.48, hz * 0.48)
    ix, iy, iz = max(0.0, hx - r), max(0.0, hy - r), max(0.0, hz - r)

    # Start from a dense cube grid projected onto unit sphere, then offset octants by (ix, iy, iz)
    n = segs * 2
    t = np.linspace(-1.0, 1.0, n + 1)
    faces = [
        # (u_axis, v_axis, w_axis, w_sign) keeping outward CCW winding
        (0, 1, 2, 1),   # +Z
        (1, 0, 2, -1),  # -Z
        (1, 2, 0, 1),   # +X
        (2, 1, 0, -1),  # -X
        (2, 0, 1, 1),   # +Y
        (0, 2, 1, -1),  # -Y
    ]
    all_v = []
    all_n = []
    all_idx = []
    offset = 0
    uu, vv = np.meshgrid(t, t, indexing='ij')

    for ua, va, wa, ws in faces:
        pts = np.zeros((n + 1, n + 1, 3), dtype=np.float64)
        pts[:, :, ua] = uu
        pts[:, :, va] = vv
        pts[:, :, wa] = ws

        # Normalize to unit sphere for smooth bevel normal
        norms = pts / np.linalg.norm(pts, axis=-1, keepdims=True)
        verts = np.empty_like(norms)
        verts[:, :, 0] = np.sign(pts[:, :, 0]) * ix + norms[:, :, 0] * r
        verts[:, :, 1] = np.sign(pts[:, :, 1]) * iy + norms[:, :, 1] * r
        verts[:, :, 2] = np.sign(pts[:, :, 2]) * iz + norms[:, :, 2] * r

        all_v.append(verts.reshape(-1, 3))
        all_n.append(norms.reshape(-1, 3))

        cols = n + 1
        for i in range(n):
            for j in range(n):
                a = offset + i * cols + j
                b = a + cols
                c = a + 1
                d = b + 1
                all_idx.extend([a, b, c, c, b, d])
        offset += (n + 1) * (n + 1)

    return np.vstack(all_v), np.vstack(all_n), np.array(all_idx, dtype=np.uint32)


def gen_torus(major_r, minor_r, maj_seg=48, min_seg=24):
    u = np.linspace(0, 2 * math.pi, maj_seg + 1)
    v = np.linspace(0, 2 * math.pi, min_seg + 1)
    uu, vv = np.meshgrid(u, v, indexing='ij')

    cx = major_r * np.cos(uu)
    cy = major_r * np.sin(uu)
    nx = np.cos(vv) * np.cos(uu)
    ny = np.cos(vv) * np.sin(uu)
    nz = np.sin(vv)

    vx = cx + minor_r * nx
    vy = cy + minor_r * ny
    vz = minor_r * nz

    verts = np.stack([vx, vy, vz], axis=-1).reshape(-1, 3)
    norms = np.stack([nx, ny, nz], axis=-1).reshape(-1, 3)

    indices = []
    cols = min_seg + 1
    for i in range(maj_seg):
        for j in range(min_seg):
            a = i * cols + j
            b = (i + 1) * cols + j
            c = a + 1
            d = b + 1
            indices.extend([a, b, c, c, b, d])
    return verts, norms, np.array(indices, dtype=np.uint32)


def gen_cylinder(radius, depth, r_seg=40):
    hz = depth * 0.5
    ang = np.linspace(0, 2 * math.pi, r_seg + 1)
    ca, sa = np.cos(ang), np.sin(ang)

    verts = []
    norms = []
    indices = []

    # Side wall
    for z in [-hz, hz]:
        for i in range(r_seg + 1):
            verts.append([radius * ca[i], radius * sa[i], z])
            norms.append([ca[i], sa[i], 0.0])
    for i in range(r_seg):
        a = i
        b = i + 1
        c = (r_seg + 1) + i
        d = c + 1
        indices.extend([a, b, c, b, d, c])

    # Top & Bottom caps
    for z, nz, flip in [(hz, 1.0, False), (-hz, -1.0, True)]:
        center_idx = len(verts)
        verts.append([0.0, 0.0, z])
        norms.append([0.0, 0.0, nz])
        ring_start = len(verts)
        for i in range(r_seg + 1):
            verts.append([radius * ca[i], radius * sa[i], z])
            norms.append([0.0, 0.0, nz])
        for i in range(r_seg):
            if not flip:
                indices.extend([center_idx, ring_start + i, ring_start + i + 1])
            else:
                indices.extend([center_idx, ring_start + i + 1, ring_start + i])

    return np.array(verts, dtype=np.float64), np.array(norms, dtype=np.float64), np.array(indices, dtype=np.uint32)


def eval_clamped_bspline(ctrl_pts, num_samples=56):
    """Evaluates clamped uniform B-spline matching Blender NURBS with use_endpoint_u=True."""
    P = np.array(ctrl_pts, dtype=np.float64)
    n = len(P)
    deg = min(3, n - 1)
    # Clamped knot vector
    knots = [0.0] * (deg + 1)
    internal = n - deg - 1
    for i in range(1, internal + 1):
        knots.append(i / (internal + 1))
    knots.extend([1.0] * (deg + 1))
    knots = np.array(knots, dtype=np.float64)

    def de_boor(t):
        if t >= 1.0 - 1e-9:
            return P[-1].copy()
        if t <= 1e-9:
            return P[0].copy()
        # Find knot span k such that knots[k] <= t < knots[k+1]
        k = deg
        for idx in range(deg, n):
            if knots[idx] <= t < knots[idx + 1]:
                k = idx
                break
        d = [P[j + k - deg].copy() for j in range(0, deg + 1)]
        for r in range(1, deg + 1):
            for j in range(deg, r - 1, -1):
                denom = knots[j + 1 + k - r] - knots[j + k - deg]
                alpha = (t - knots[j + k - deg]) / denom if denom > 1e-12 else 0.0
                d[j] = (1.0 - alpha) * d[j - 1] + alpha * d[j]
        return d[deg]

    ts = np.linspace(0.0, 1.0, num_samples)
    return np.array([de_boor(t) for t in ts], dtype=np.float64)


def gen_nurbs_tube(points_with_radius, bevel_depth=0.1, u_samples=56, rad_segs=28):
    """Generates smooth organic NURBS tube with spherical caps and parallel-transport frames."""
    sampled = eval_clamped_bspline(points_with_radius, num_samples=u_samples)
    centers = sampled[:, :3]
    radii = np.maximum(sampled[:, 3] * bevel_depth, 1e-4)

    # Compute tangents
    tangents = np.zeros_like(centers)
    tangents[0] = centers[1] - centers[0]
    tangents[-1] = centers[-1] - centers[-2]
    tangents[1:-1] = centers[2:] - centers[:-2]
    tangents /= np.maximum(np.linalg.norm(tangents, axis=1, keepdims=True), 1e-9)

    # Parallel transport frame
    t0 = tangents[0]
    up = np.array([0.0, 0.0, 1.0]) if abs(t0[2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    n0 = np.cross(t0, up)
    n0 /= np.linalg.norm(n0)
    normals_frame = [n0]
    binormals_frame = [np.cross(t0, n0)]

    for i in range(1, u_samples):
        prev_n = normals_frame[-1]
        ti = tangents[i]
        ni = prev_n - np.dot(prev_n, ti) * ti
        norm_ni = np.linalg.norm(ni)
        if norm_ni < 1e-7:
            ni = normals_frame[-1]
        else:
            ni /= norm_ni
        normals_frame.append(ni)
        binormals_frame.append(np.cross(ti, ni))

    ang = np.linspace(0, 2 * math.pi, rad_segs + 1)
    ca, sa = np.cos(ang), np.sin(ang)

    verts = []
    norms = []
    indices = []

    # Add start cap rings + tube rings + end cap rings
    cap_rings = 5
    rings = []

    # Start hemisphere cap
    for c in range(cap_rings, 0, -1):
        phi = (c / cap_rings) * (math.pi * 0.5)
        c_center = centers[0] - tangents[0] * (radii[0] * math.sin(phi))
        c_rad = radii[0] * math.cos(phi)
        rings.append((c_center, c_rad, normals_frame[0], binormals_frame[0], -tangents[0] * math.sin(phi), math.cos(phi)))

    # Main tube
    for i in range(u_samples):
        rings.append((centers[i], radii[i], normals_frame[i], binormals_frame[i], np.zeros(3), 1.0))

    # End hemisphere cap
    for c in range(1, cap_rings + 1):
        phi = (c / cap_rings) * (math.pi * 0.5)
        c_center = centers[-1] + tangents[-1] * (radii[-1] * math.sin(phi))
        c_rad = radii[-1] * math.cos(phi)
        rings.append((c_center, c_rad, normals_frame[-1], binormals_frame[-1], tangents[-1] * math.sin(phi), math.cos(phi)))

    for center, rad, nf, bf, axial_n, radial_scale in rings:
        for j in range(rad_segs + 1):
            radial_dir = ca[j] * nf + sa[j] * bf
            v = center + rad * radial_dir
            n = radial_dir * radial_scale + axial_n
            n_len = np.linalg.norm(n)
            verts.append(v)
            norms.append(n / (n_len if n_len > 1e-8 else 1.0))

    total_rings = len(rings)
    cols = rad_segs + 1
    for i in range(total_rings - 1):
        for j in range(rad_segs):
            a = i * cols + j
            b = a + 1
            c = (i + 1) * cols + j
            d = c + 1
            indices.extend([a, b, c, b, d, c])

    return np.array(verts, dtype=np.float64), np.array(norms, dtype=np.float64), np.array(indices, dtype=np.uint32)


class GLBBuilder:
    def __init__(self):
        self.materials = []
        self.mat_map = {}
        self.meshes = []

    def make_mat(self, name, rgba, roughness=0.5, metallic=0.0, coat=0.0, emission=None, emission_strength=0.0):
        if name in self.mat_map:
            return self.mat_map[name]
        def srgb_to_lin(c):
            return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        lin_rgba = [srgb_to_lin(float(rgba[0])), srgb_to_lin(float(rgba[1])), srgb_to_lin(float(rgba[2])), float(rgba[3])]
        mat_def = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": lin_rgba,
                "roughnessFactor": float(roughness),
                "metallicFactor": float(metallic),
            }
        }
        exts = {}
        if coat > 0:
            exts["KHR_materials_clearcoat"] = {
                "clearcoatFactor": float(coat),
                "clearcoatRoughnessFactor": 0.1
            }
        if emission is not None and emission_strength > 0:
            mat_def["emissiveFactor"] = [
                min(1.0, float(emission[0])),
                min(1.0, float(emission[1])),
                min(1.0, float(emission[2]))
            ]
            exts["KHR_materials_emissive_strength"] = {
                "emissiveStrength": float(emission_strength)
            }
        if exts:
            mat_def["extensions"] = exts

        idx = len(self.materials)
        self.materials.append(mat_def)
        self.mat_map[name] = idx
        return idx

    def add_mesh_raw(self, name, gltf_verts, gltf_norms, indices, mat_idx):
        self.meshes.append((name, gltf_verts.astype(np.float32), gltf_norms.astype(np.float32), indices.astype(np.uint32), mat_idx))

    def add_sphere(self, name, loc, scale, mat, rot=(0, 0, 0), subsurf=2):
        u_seg = 56 if subsurf >= 2 else 36
        v_seg = 36 if subsurf >= 2 else 24
        v, n, idx = gen_uv_sphere(u_seg, v_seg)
        gv, gn = apply_transform(v, n, loc, scale, rot)
        self.add_mesh_raw(name, gv, gn, idx, mat)

    def add_box(self, name, loc, scale, mat, rot=(0, 0, 0), bevel=0.08, subsurf=1):
        segs = 6 if subsurf >= 1 else 4
        v, n, idx = gen_rounded_box(scale, bevel=bevel, segs=segs)
        gv, gn = apply_transform(v, n, loc, (1.0, 1.0, 1.0), rot)
        self.add_mesh_raw(name, gv, gn, idx, mat)

    def add_torus(self, name, major_r, minor_r, loc, mat, rot=(0, 0, 0), scale=(1, 1, 1)):
        v, n, idx = gen_torus(major_r, minor_r, 48, 24)
        gv, gn = apply_transform(v, n, loc, scale, rot)
        self.add_mesh_raw(name, gv, gn, idx, mat)

    def add_cylinder(self, name, radius, depth, loc, mat, rot=(0, 0, 0)):
        v, n, idx = gen_cylinder(radius, depth, 40)
        gv, gn = apply_transform(v, n, loc, (1.0, 1.0, 1.0), rot)
        self.add_mesh_raw(name, gv, gn, idx, mat)

    def add_nurbs_tube(self, name, points_with_radius, mat, bevel_depth=0.1, resolution=14):
        v, n, idx = gen_nurbs_tube(points_with_radius, bevel_depth=bevel_depth, u_samples=max(40, resolution * 4), rad_segs=26)
        gv, gn = blender_to_gltf_yup(v, n)
        self.add_mesh_raw(name, gv, gn, idx, mat)

    def export_glb(self, filepath):
        bin_chunks = bytearray()
        buffer_views = []
        accessors = []
        gltf_meshes = []
        nodes = []

        def pad4(b):
            rem = len(b) % 4
            if rem:
                b.extend(b'\x00' * (4 - rem))

        for name, v, n, idx, mat_idx in self.meshes:
            # Positions
            pos_bytes = v.tobytes()
            pos_offset = len(bin_chunks)
            bin_chunks.extend(pos_bytes)
            pad4(bin_chunks)
            bv_pos = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": pos_offset, "byteLength": len(pos_bytes), "target": 34962})
            acc_pos = len(accessors)
            accessors.append({
                "bufferView": bv_pos,
                "componentType": 5126,
                "count": len(v),
                "type": "VEC3",
                "min": v.min(axis=0).tolist(),
                "max": v.max(axis=0).tolist()
            })

            # Normals
            nrm_bytes = n.tobytes()
            nrm_offset = len(bin_chunks)
            bin_chunks.extend(nrm_bytes)
            pad4(bin_chunks)
            bv_nrm = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": nrm_offset, "byteLength": len(nrm_bytes), "target": 34962})
            acc_nrm = len(accessors)
            accessors.append({
                "bufferView": bv_nrm,
                "componentType": 5126,
                "count": len(n),
                "type": "VEC3"
            })

            # Indices
            idx_bytes = idx.tobytes()
            idx_offset = len(bin_chunks)
            bin_chunks.extend(idx_bytes)
            pad4(bin_chunks)
            bv_idx = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": idx_offset, "byteLength": len(idx_bytes), "target": 34963})
            acc_idx = len(accessors)
            accessors.append({
                "bufferView": bv_idx,
                "componentType": 5125,
                "count": len(idx),
                "type": "SCALAR"
            })

            mesh_id = len(gltf_meshes)
            gltf_meshes.append({
                "name": name,
                "primitives": [{
                    "attributes": {"POSITION": acc_pos, "NORMAL": acc_nrm},
                    "indices": acc_idx,
                    "material": mat_idx,
                    "mode": 4
                }]
            })
            nodes.append({"name": name, "mesh": mesh_id})

        gltf_dict = {
            "asset": {"version": "2.0", "generator": "WonderKids High-Subdiv GLB Compiler"},
            "extensionsUsed": ["KHR_materials_clearcoat", "KHR_materials_emissive_strength"],
            "scene": 0,
            "scenes": [{"name": "Scene", "nodes": list(range(len(nodes)))}],
            "nodes": nodes,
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
        print(f"[OK] Exported solid GLB: {filepath} ({total_len:,} bytes, {len(self.meshes)} meshes)")


def build_guga_glb():
    b = GLBBuilder()
    m_suit = b.make_mat("Guga_Suit", (0.11, 0.12, 0.14, 1.0), roughness=0.58, metallic=0.05)
    m_belly = b.make_mat("Guga_Belly", (0.96, 0.96, 0.98, 1.0), roughness=0.65)
    m_skin = b.make_mat("Guga_Skin", (1.0, 0.84, 0.78, 1.0), roughness=0.52)
    m_blush = b.make_mat("Guga_Blush", (1.0, 0.45, 0.48, 1.0), roughness=0.65)
    m_hair = b.make_mat("Guga_Hair", (0.14, 0.11, 0.12, 1.0), roughness=0.42)
    m_beak = b.make_mat("Guga_BeakFoot", (0.98, 0.68, 0.12, 1.0), roughness=0.35, coat=0.3)
    m_metal = b.make_mat("Guga_CollarMetal", (0.68, 0.72, 0.76, 1.0), roughness=0.22, metallic=0.88)
    m_dark_metal = b.make_mat("Guga_CollarDark", (0.18, 0.20, 0.23, 1.0), roughness=0.35, metallic=0.75)
    m_red_led = b.make_mat("Guga_RedLED", (1.0, 0.15, 0.2, 1.0), roughness=0.2, emission=(1.0, 0.12, 0.18, 1.0), emission_strength=2.5)
    m_eye_iris = b.make_mat("Guga_EyeIris", (0.16, 0.26, 0.40, 1.0), roughness=0.12, coat=0.9)
    m_eye_pupil = b.make_mat("Guga_EyePupil", (0.04, 0.06, 0.10, 1.0), roughness=0.08, coat=1.0)
    m_white = b.make_mat("Guga_White", (1.0, 1.0, 1.0, 1.0), roughness=0.15, coat=0.6)
    m_mouth = b.make_mat("Guga_Mouth", (0.85, 0.30, 0.32, 1.0), roughness=0.35)

    # 1. Body & Belly
    b.add_sphere("Body", (0, 0, 0.82), (0.62, 0.58, 0.76), m_suit)
    b.add_sphere("Belly", (0, -0.34, 0.78), (0.46, 0.32, 0.62), m_belly)

    # 2. Tail
    b.add_nurbs_tube("Tail", [
        (0.0, 0.28, 0.42, 1.8),
        (0.0, 0.62, 0.30, 1.25),
        (0.0, 0.96, 0.18, 0.65),
        (0.0, 1.22, 0.14, 0.15),
    ], m_suit, bevel_depth=0.18)

    # 3. Wings
    for side, tag in [(-1, "L"), (1, "R")]:
        b.add_nurbs_tube(f"Wing_{tag}", [
            (side * 0.48, -0.02, 1.12, 1.15),
            (side * 0.78, -0.04, 1.28, 1.05),
            (side * 1.05, -0.05, 1.52, 0.72),
            (side * 1.18, -0.05, 1.66, 0.18),
        ], m_suit, bevel_depth=0.15)

    # 4. Feet
    for side, tag in [(-1, "L"), (1, "R")]:
        for t_idx, angle in enumerate([-0.32, 0.0, 0.32]):
            tx = side * 0.26 + math.sin(angle) * 0.09
            b.add_sphere(
                f"Foot_{tag}_{t_idx}",
                (tx, -0.14 - abs(math.cos(angle)) * 0.06, 0.07),
                (0.065, 0.16, 0.065),
                m_beak,
                rot=(0, 0, -angle),
                subsurf=1
            )

    # 5. Collar
    b.add_torus("CollarRing", 0.47, 0.058, (0, -0.02, 1.44), m_dark_metal)
    for i in range(10):
        ang = (i / 10.0) * math.pi * 2
        b.add_box(
            f"CollarSeg_{i}",
            (math.cos(ang) * 0.49, math.sin(ang) * 0.49 - 0.02, 1.44),
            (0.11, 0.08, 0.11),
            m_metal,
            rot=(0, 0, ang),
            bevel=0.015,
            subsurf=0
        )
    b.add_torus(
        "CollarBuckle", 0.13, 0.026,
        (0.06, -0.52, 1.37),
        m_metal,
        rot=(math.radians(80), math.radians(-28), 0),
        scale=(0.75, 1.38, 1.0)
    )
    b.add_box("CollarBackBox", (0, 0.48, 1.44), (0.30, 0.12, 0.17), m_metal, bevel=0.02, subsurf=0)
    b.add_box("CollarRedLED", (0.14, 0.51, 1.45), (0.09, 0.05, 0.045), m_red_led, bevel=0.005, subsurf=0)

    # 6. Head, Face & Hood (Face positioned cleanly forward so eyes & smile shine crisply!)
    head_z = 1.98
    b.add_sphere("Face", (0, -0.11, head_z - 0.04), (0.52, 0.49, 0.48), m_skin)
    b.add_sphere("HoodOuter", (0, 0.08, head_z + 0.06), (0.64, 0.61, 0.62), m_suit)

    for side, tag in [(-1, "L"), (1, "R")]:
        b.add_nurbs_tube(f"HoodRim_{tag}", [
            (side * 0.05, -0.35, head_z + 0.56, 1.0),
            (side * 0.46, -0.28, head_z + 0.34, 1.1),
            (side * 0.58, -0.18, head_z - 0.08, 1.15),
            (side * 0.44, -0.22, head_z - 0.42, 0.9),
        ], m_suit, bevel_depth=0.09)

    b.add_sphere("PenguinBeak", (0, -0.46, head_z + 0.46), (0.16, 0.22, 0.09), m_beak, rot=(0.25, 0, 0))
    for side, tag in [(-1, "L"), (1, "R")]:
        b.add_sphere(f"HoodEyeWhite_{tag}", (side * 0.22, -0.35, head_z + 0.56), (0.085, 0.055, 0.095), m_white, rot=(0.55, side * -0.28, 0), subsurf=1)
        b.add_sphere(f"HoodEyePupil_{tag}", (side * 0.225, -0.39, head_z + 0.58), (0.05, 0.035, 0.058), m_suit, rot=(0.55, side * -0.28, 0), subsurf=1)

    # 3D Anime Eyes, Sparkles, Blush & Smile
    for side, tag in [(-1, "L"), (1, "R")]:
        ex = side * 0.19
        ey = -0.54
        ez = head_z - 0.07
        b.add_sphere(f"EyeBase_{tag}", (ex, ey, ez), (0.115, 0.055, 0.13), m_white, subsurf=1)
        b.add_sphere(f"EyeIris_{tag}", (ex, ey - 0.035, ez - 0.005), (0.092, 0.04, 0.11), m_eye_iris, subsurf=1)
        b.add_sphere(f"EyePupil_{tag}", (ex, ey - 0.055, ez - 0.005), (0.05, 0.025, 0.062), m_eye_pupil, subsurf=1)
        b.add_sphere(f"EyeSparkleBig_{tag}", (ex - 0.032, ey - 0.068, ez + 0.042), (0.028, 0.015, 0.028), m_white, subsurf=1)
        b.add_sphere(f"EyeSparkleSmall_{tag}", (ex + 0.03, ey - 0.066, ez - 0.04), (0.015, 0.012, 0.015), m_white, subsurf=1)
        b.add_sphere(f"Blush_{tag}", (side * 0.30, -0.49, head_z - 0.18), (0.085, 0.035, 0.048), m_blush, subsurf=1)

    b.add_sphere("Mouth", (0, -0.56, head_z - 0.24), (0.085, 0.045, 0.065), m_mouth, subsurf=1)

    # 7. Bangs, Side Hair & Silver Hairclips
    bang_x_list = [-0.26, -0.17, -0.085, 0.0, 0.085, 0.17, 0.26]
    for i, bx in enumerate(bang_x_list):
        curve_y = -0.49 + (bx * bx) * 0.6
        b.add_nurbs_tube(f"Bang_{i}", [
            (bx * 0.85, curve_y + 0.10, head_z + 0.42, 0.85),
            (bx, curve_y - 0.04, head_z + 0.24, 1.05),
            (bx * 1.02, curve_y - 0.06, head_z + 0.06, 0.65),
        ], m_hair, bevel_depth=0.068, resolution=10)

    for side, tag in [(-1, "L"), (1, "R")]:
        for layer, (dy, dz, r_scale) in enumerate([(-0.36, 0.0, 1.0), (-0.24, -0.05, 0.95)]):
            b.add_nurbs_tube(f"SideHair_{tag}_{layer}", [
                (side * 0.34, dy + 0.05, head_z + 0.34, 0.9 * r_scale),
                (side * 0.48, dy - 0.02, head_z + 0.05 + dz, 1.1 * r_scale),
                (side * 0.50, dy - 0.06, head_z - 0.28 + dz, 0.85 * r_scale),
                (side * 0.43, dy - 0.04, head_z - 0.44 + dz, 0.25 * r_scale),
            ], m_hair, bevel_depth=0.085, resolution=10)

    b.add_box("HairClip_1", (-0.36, -0.45, head_z + 0.22), (0.16, 0.03, 0.035), m_metal, rot=(0, -0.35, 0.35), bevel=0.006, subsurf=0)
    b.add_box("HairClip_2", (-0.38, -0.43, head_z + 0.15), (0.14, 0.03, 0.032), m_metal, rot=(0, -0.55, 0.35), bevel=0.006, subsurf=0)

    guga_path = os.path.join(OUT_DIR, "guga.glb")
    b.export_glb(guga_path)
    return guga_path


def build_mailbox_glb():
    b = GLBBuilder()
    m_wood = b.make_mat("Mail_Wood", (0.48, 0.28, 0.15, 1.0), roughness=0.78)
    m_wood_dark = b.make_mat("Mail_WoodDark", (0.30, 0.17, 0.09, 1.0), roughness=0.82)
    m_cream = b.make_mat("Mail_Body", (0.94, 0.72, 0.58, 1.0), roughness=0.45, coat=0.2)
    m_red = b.make_mat("Mail_FlagRed", (0.95, 0.24, 0.28, 1.0), roughness=0.35, coat=0.4)
    m_gold = b.make_mat("Mail_Brass", (0.92, 0.72, 0.22, 1.0), roughness=0.25, metallic=0.85)
    m_cap = b.make_mat("Mush_Cap", (0.98, 0.42, 0.52, 1.0), roughness=0.4, coat=0.3)
    m_stem = b.make_mat("Mush_Stem", (0.96, 0.94, 0.88, 1.0), roughness=0.7)

    b.add_box("Post", (0, 0, 0.75), (0.24, 0.24, 1.5), m_wood, bevel=0.035, subsurf=1)
    b.add_box("PostBase", (0, 0, 0.08), (0.42, 0.42, 0.16), m_wood_dark, bevel=0.04, subsurf=1)
    b.add_box("Shelf", (0, 0, 1.48), (0.68, 0.92, 0.10), m_wood_dark, bevel=0.02, subsurf=1)

    b.add_box("BoxLower", (0, 0, 1.72), (0.62, 0.86, 0.42), m_cream, bevel=0.03, subsurf=1)
    b.add_cylinder("BoxArch", 0.31, 0.86, (0, 0, 1.93), m_cream, rot=(math.pi / 2, 0, 0))

    b.add_box("FrontRim", (0, -0.44, 1.82), (0.52, 0.05, 0.52), m_wood_dark, bevel=0.02, subsurf=1)
    b.add_box("MailSlot", (0, -0.47, 1.92), (0.34, 0.04, 0.07), m_wood, bevel=0.01, subsurf=0)
    b.add_sphere("HandleKnob", (0, -0.49, 1.72), (0.045, 0.045, 0.045), m_gold, subsurf=1)

    b.add_sphere("FlagPivot", (0.33, -0.10, 1.78), (0.05, 0.05, 0.05), m_gold, subsurf=1)
    b.add_box("FlagRod", (0.36, -0.10, 2.02), (0.035, 0.035, 0.48), m_red, bevel=0.008, subsurf=0)
    b.add_box("FlagTip", (0.36, -0.22, 2.20), (0.035, 0.22, 0.14), m_red, bevel=0.01, subsurf=0)

    b.add_cylinder("MushStem", 0.06, 0.18, (0.28, -0.22, 0.09), m_stem)
    b.add_sphere("MushCap", (0.28, -0.22, 0.20), (0.14, 0.14, 0.09), m_cap, subsurf=2)

    mail_path = os.path.join(OUT_DIR, "mailbox.glb")
    b.export_glb(mail_path)
    return mail_path


if __name__ == "__main__":
    g_path = build_guga_glb()
    m_path = build_mailbox_glb()

    # Mirror both solid GLBs into assets/data/guga_glb_b64.js for file:/// CORS-free loading
    with open(g_path, "rb") as f:
        g_b64 = base64.b64encode(f.read()).decode("ascii")
    with open(m_path, "rb") as f:
        m_b64 = base64.b64encode(f.read()).decode("ascii")

    b64_js_path = os.path.join(DATA_DIR, "guga_glb_b64.js")
    with open(b64_js_path, "w", encoding="utf-8") as f:
        f.write(f'window.GUGA_GLB_B64 = "{g_b64}";\n')
        f.write(f'window.MAILBOX_GLB_B64 = "{m_b64}";\n')
    print(f"[OK] Updated offline GLB mirror: {b64_js_path}")
