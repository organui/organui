"""Renders the homepage's organs, apps/web/public/home/<organ>.webp, with Cycles.

The shapes, views and base colours are the organ components' own; the wet
tissue texture and the light are made here.

Needs Python 3.13. From scripts/models, after `bun install` here and at the root:

  bun home-organs.ts /tmp/organs [organ ...]
  python3.13 -m pip install bpy==5.3.1 pillow
  python3.13 home-organs.py in=/tmp/organs org=<organ> out=../../apps/web/public/home

A render takes up to two minutes on four cores. Pass w=400 for a quick look.

The brain, heart, kidneys, liver and lungs on the site were rendered separately,
with the coloured segments of their models joined into one surface.
"""

import bpy, sys, math, json, os
from mathutils import Vector
from PIL import Image

A = dict(a.split("=") for a in sys.argv[1:])
W = int(A.get("w", 1200))
S = int(A.get("s", 16))
ORG = A["org"]
M = json.load(open(A["in"] + "/organs.json"))[ORG]
if ORG == "tonsils":
    # The see-through muscles around them reach far outside the picture.
    M["hidden"] = M["translucent"]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=A["in"] + "/" + ORG + ".glb")
s = bpy.context.scene
O = bpy.data.objects


def act(o):
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def mod(o, t, **k):
    act(o)
    m = o.modifiers.new("m", t)
    for a, b in k.items():
        setattr(m, a, b)
    bpy.ops.object.modifier_apply(modifier=m.name)


for o in list(O):
    act(o)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.data.materials.clear()


def mat(name, cols, rough, sss, rad, scale, bump, cell=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    T = m.node_tree
    N = T.nodes
    K = T.links
    b = N["Principled BSDF"]

    def n(t, **k):
        x = N.new(t)
        for a, c in k.items():
            if a in x.inputs:
                x.inputs[a].default_value = c
            else:
                setattr(x, a, c)
        return x

    co = n("ShaderNodeTexCoord").outputs["Object"]
    big = n(
        "ShaderNodeTexNoise", Scale=scale, Detail=8.0, Roughness=0.62, Distortion=0.6
    )
    K.new(co, big.inputs["Vector"])
    r = n("ShaderNodeValToRGB")
    K.new(big.outputs["Fac"], r.inputs[0])
    e = r.color_ramp.elements
    e[0].position = 0.3
    e[1].position = 0.72
    e[0].color = (*cols[0], 1)
    e[1].color = (*cols[2], 1)
    x = e.new(0.5)
    x.color = (*cols[1], 1)
    col = r.outputs[0]
    fine = n("ShaderNodeTexNoise", Scale=26.0, Detail=6.0, Roughness=0.65)
    K.new(co, fine.inputs["Vector"])
    h = fine.outputs["Fac"]
    if cell:
        warp = n("ShaderNodeVectorMath", operation="MULTIPLY_ADD")
        K.new(fine.outputs["Color"], warp.inputs[0])
        warp.inputs[1].default_value = (0.02,) * 3
        K.new(co, warp.inputs[2])
        vo = n("ShaderNodeTexVoronoi", Scale=cell, feature="DISTANCE_TO_EDGE")
        K.new(warp.outputs[0], vo.inputs["Vector"])
        mr = n("ShaderNodeMapRange")
        mr.inputs[2].default_value = 0.28
        K.new(vo.outputs["Distance"], mr.inputs[0])
        mx = n("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY")
        mx.inputs[0].default_value = 1
        g = n("ShaderNodeMapRange")
        g.inputs[3].default_value = 0.7
        g.inputs[4].default_value = 1.08
        K.new(mr.outputs[0], g.inputs[0])
        K.new(col, mx.inputs[6])
        K.new(g.outputs[0], mx.inputs[7])
        col = mx.outputs[2]
        ad = n("ShaderNodeMath", operation="MULTIPLY_ADD")
        K.new(mr.outputs[0], ad.inputs[0])
        ad.inputs[1].default_value = 0.22
        K.new(h, ad.inputs[2])
        h = ad.outputs[0]
    K.new(col, b.inputs["Base Color"])
    bp = n("ShaderNodeBump", Strength=bump, Distance=0.012)
    K.new(h, bp.inputs["Height"])
    med = n("ShaderNodeTexNoise", Scale=3.2, Detail=4.0, Roughness=0.5)
    K.new(co, med.inputs["Vector"])
    b2 = n("ShaderNodeBump", Strength=0.35, Distance=0.05)
    K.new(med.outputs["Fac"], b2.inputs["Height"])
    K.new(b2.outputs[0], bp.inputs["Normal"])
    K.new(bp.outputs[0], b.inputs["Normal"])
    # the capsule is a smoother wet film over the tissue
    b3 = n("ShaderNodeBump", Strength=bump * 0.38, Distance=0.012)
    K.new(h, b3.inputs["Height"])
    K.new(b2.outputs[0], b3.inputs["Normal"])
    K.new(b3.outputs[0], b.inputs["Coat Normal"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Radius"].default_value = rad
    b.inputs["Subsurface Scale"].default_value = 0.09
    b.inputs["Coat Weight"].default_value = 0.9
    b.inputs["Coat IOR"].default_value = 1.38
    rr = n("ShaderNodeMapRange")
    rr.inputs[1].default_value = 0.3
    rr.inputs[2].default_value = 0.7
    rr.inputs[3].default_value = 0.05
    rr.inputs[4].default_value = 0.17
    K.new(big.outputs["Fac"], rr.inputs[0])
    K.new(rr.outputs[0], b.inputs["Coat Roughness"])
    return m


def lin(h):
    r = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in r]


C = {}


def tissue(h, tr):
    if (h, tr) in C:
        return C[h, tr]
    c = lin(h)
    g = sum(c) / 3
    c = [min(1, max(0, g + (v - g) * 1.18)) for v in c]
    m = mat(
        h,
        [tuple(v * k for v in c) for k in (0.4, 0.68, 1.05)],
        0.4,
        0.4,
        (1, 0.35, 0.24),
        1.8,
        0.13,
    )
    if tr:
        m.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.22
    C[h, tr] = m
    return m


for o in list(O):
    if o.type != "MESH":
        continue
    if o.name.split(".")[0] in M["hidden"]:
        bpy.data.objects.remove(o)
        continue
    act(o)
    mod(o, "WELD", merge_threshold=0.0004)
    act(o)
    bpy.ops.object.shade_smooth()
    n = o.name.split(".")[0]
    o.data.materials.append(
        tissue(M["colors"].get(n, "#c98d7a"), n in M["translucent"])
    )
x, y, z = M["direction"]
AZ = math.degrees(math.atan2(x, z)) + float(A.get("daz", -10))
EL = math.degrees(math.atan2(y, math.hypot(x, z))) + float(A.get("del", 3))
P = [
    o.matrix_world @ Vector(c)
    for o in O
    if o.type == "MESH" and (not M["frame"] or o.name.split(".")[0] in M["frame"])
    for c in o.bound_box
]
LO = Vector([min(p[i] for p in P) for i in range(3)])
HI = Vector([max(p[i] for p in P) for i in range(3)])
k = float(A.get("fit", 3.7)) / (max(HI - LO))
for o in list(O):
    if o.type == "MESH":
        o.location = -(LO + HI) / 2 * k
        o.scale = (k, k, k)
w = bpy.data.worlds.new("w")
s.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.87, 1, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.22


def area(loc, size, sy, e, c=(1, 1, 1), t=(0, 0, 0)):
    l = bpy.data.lights.new("a", "AREA")
    l.shape = "RECTANGLE"
    l.size = size
    l.size_y = sy
    l.energy = e
    l.color = c
    o = bpy.data.objects.new("a", l)
    o.location = loc
    o.rotation_euler = (Vector(t) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    s.collection.objects.link(o)


area((-3.2, -4.4, 5), 2.4, 1, 300, (1, 0.96, 0.9))
area((5, -2.5, 2.5), 1.2, 4, 170, (0.86, 0.93, 1))
area((1, 3, 5.5), 5, 1.2, 45, (1, 0.95, 0.9))
area((-1, -5, -4), 5, 2, 75, (1, 0.9, 0.85))
area((-1.2, -6, 1.8), 0.5, 1.4, 38)
area((-6, -1.5, 1), 0.7, 3.4, 60, (0.88, 0.94, 1))
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
s.collection.objects.link(cam)
s.camera = cam
cam.data.lens = 85
a, e = math.radians(AZ), math.radians(EL)
D = 11
t = Vector((0, 0, -0.02))
cam.location = (
    t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * D
)
cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
s.render.engine = "CYCLES"
c = s.cycles
c.samples = S
c.use_denoising = True
c.max_bounces = 5
c.transparent_max_bounces = 16
c.use_adaptive_sampling = True
s.render.resolution_x = W
s.render.resolution_y = W
s.render.film_transparent = True
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.view_settings.exposure = float(A.get("ex", 0))
s.render.image_settings.file_format = "PNG"
s.render.image_settings.color_mode = "RGBA"
PNG = f'{A["in"]}/{ORG}.png'
s.render.filepath = PNG
bpy.ops.render.render(write_still=True)
image = Image.open(PNG)
image = image.crop(image.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox())
image.save(os.path.join(A["out"], ORG + ".webp"), quality=82, method=6)
