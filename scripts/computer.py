"""Rebuild public/computer.glb with blender -b -t 4 --factory-startup -P scripts/computer.py."""

from collections import defaultdict
from math import sin, cos, pi
from pathlib import Path
import sys

import bpy
from mathutils import Vector

folder = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(folder))
from peripherals import peripherals

# Model in browser coordinates (+Y up, +Z toward the visitor). Batch by finish.
parts = defaultdict(lambda: ([], []))


def loft(material, rings, closed=True):
    vertices, faces = parts[material]
    n = len(rings[0])
    start = len(vertices)
    for k, ring in enumerate(rings):
        base = len(vertices)
        vertices.extend((x, -z, y) for x, y, z in ring)
        if k:
            for i in range(n):
                a, b = base + i, base + (i + 1) % n
                faces.append((a - n, b - n, b, a))
    if closed:
        faces.extend(
            [tuple(reversed(range(start, start + n))), tuple(range(base, base + n))]
        )


def profile(w, h, r, z, center=0, steps=4):
    for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(steps + 1):
            angle = (k + i / steps) * pi / 2
            yield (
                sx * (w / 2 - r) + r * cos(angle),
                center + sy * (h / 2 - r) + r * sin(angle),
                z,
            )


def box(name, material, x, y, z, width, height, depth, bevel=0.01, yaw=0):
    r = min(bevel, min(width, height, depth) * 0.48)
    rings = []
    for side in (-1, 1):
        for t in (0.999, 0.3, 0) if side < 0 else (0, 0.3, 0.999):
            v = r * t
            dz = side * (depth / 2 - r + (1 - (1 - t) ** 2) ** 0.5 * r)
            if not r:
                ring = [
                    (a * width / 2, b * height / 2, dz)
                    for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))
                ]
            else:
                ring = profile(
                    width - 2 * v,
                    height - 2 * v,
                    r - v,
                    dz,
                    steps=2 if width < 0.65 else 4,
                )
            rings.append(
                [
                    (
                        x + a * cos(yaw) + c * sin(yaw),
                        y + b,
                        z + c * cos(yaw) - a * sin(yaw),
                    )
                    for a, b, c in ring
                ]
            )
            if not r:
                break
    loft(material, rings)


def tube(name, material, points, radius):
    path = list(map(Vector, points))
    normal = Vector((0, 1, 0))
    rings = []
    for i, point in enumerate(path):
        direction = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized()
        if abs(direction.dot(normal)) > 0.999:
            normal = direction.orthogonal()
        lateral = direction.cross(normal).normalized()
        normal = lateral.cross(direction)
        rings.append(
            [
                point + radius * (normal * cos(k * pi / 4) + lateral * sin(k * pi / 4))
                for k in range(8)
            ]
        )
    loft(material, rings)


# Radiused front lip, then a sloping recess down to the glass.
loft(
    "ivory",
    [
        list(profile(*p, steps=10))
        for p in [
            (2, 1.81, 0.065, -0.16, 1.455),
            (2, 1.81, 0.065, -0.029, 1.455),
            (1.987, 1.797, 0.06, -0.008, 1.455),
            (1.95, 1.76, 0.05, 0, 1.455),
            (1.71, 1.355, 0.045, 0, 1.54),
            (1.69, 1.335, 0.042, -0.005, 1.54),
            (1.54, 1.195, 0.078, -0.102, 1.54),
            (1.52, 1.175, 0.09, -0.109, 1.54),
        ]
    ],
    False,
)
box("glass surround", "black", 0, 1.54, -0.135, 1.62, 1.26, 0.054, 0.022)
box("case", "cream", 0, 1.31, -1.01, 1.99, 2.095, 1.69, 0.06)
box("seam", "shadow", 0, 1.30, -0.162, 1.966, 2.06, 0.02, 0.006)
box("chin", "ivory", 0, 0.402, -0.081, 2, 0.284, 0.162, 0.024)
box("drive", "black", 0.405, 0.55, -0.008, 0.765, 0.055, 0.021, 0.009)
box("eject", "gray", 0.69, 0.508, 0.003, 0.155, 0.04, 0.031, 0.009)
box("lamp", "led", 0.832, 0.55, 0, 0.033, 0.033, 0.024, 0.012)
box("base", "shadow", 0, 0.14, -0.94, 1.85, 0.252, 1.73, 0.02)
for i in range(56):
    box("fin", "cream", -0.903 + i * 0.0328, 0.142, -0.071, 0.018, 0.23, 0.053, 0.003)
for side in (-1, 1):
    for i in range(47):
        box("fin", "cream", side * 0.93, 0.142, -0.1 - i * 0.036, 0.045, 0.23, 0.02, 0)
    box("rail", "ivory", side * 0.697, 2.367, -0.99, 0.53, 0.048, 1.53, 0.022)
    for i in range(35):
        box(
            "vent",
            "shadow",
            side * 0.697,
            2.392,
            -0.35 - i * 0.037,
            0.394,
            0.006,
            0.013,
            0,
        )
peripherals(box, tube)

palette = dict(
    ivory="f6e8cd",
    cream="dacbad",
    shadow="625746",
    black="171524",
    gray="aa9d86",
    blue="3874ca",
    metal="c6c6bf",
    led="93ff62",
)
bpy.ops.object.select_all(
    action=next(
        i.identifier
        for i in bpy.ops.object.select_all.get_rna_type()
        .properties["action"]
        .enum_items
        if i.name == "Deselect"
    )
)
for name, (vertices, faces) in parts.items():
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=1.04)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.select_set(True)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = [
        ((v / 255 + 0.055) / 1.055) ** 2.4 for v in bytes.fromhex(palette[name])
    ] + [1]
    shader.inputs["Roughness"].default_value = 0.57
    mesh.materials.append(mat)

bpy.ops.export_scene.gltf(
    filepath=str(folder.parent / "public/computer.glb"), use_selection=True
)
