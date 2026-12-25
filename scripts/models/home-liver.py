"""Renders the homepage liver, apps/web/public/home/liver.webp, with Cycles.

The shape is the liver-3d model (BodyParts3D, CC BY 4.0) with the gaps between
its segments closed; the tissue colour, texture and light are made here. The
vessels and ducts are left out because the model cuts them off square.

Needs Python 3.13. From scripts/models, after `bun install`:

  bun unpack.mjs <liver-3d>/public/models/liver.glb /tmp/liver.glb
  python3.13 -m pip install bpy==5.3.1 pillow
  python3.13 home-liver.py model=/tmp/liver.glb out=../../apps/web/public/home/liver.webp

A full render takes about ten minutes on four cores. Pass w=900 s=24 for a
quick look.
"""

import bpy, sys, math, os
from mathutils import Vector
from PIL import Image

A = dict(a.split("=") for a in sys.argv[1:])
W = int(A.get("w", 2200))
S = int(A.get("s", 56))
OUT = A["out"]
AZ = float(A.get("az", -12))
EL = float(A.get("el", -14))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=A["model"])
s = bpy.context.scene
O = bpy.data.objects
for o in list(O):
    if o.type != "MESH" or o.name in (
        "hepatic-veins",
        "portal",
        "artery",
        "biliary",
        "cystic",
    ):
        bpy.data.objects.remove(o)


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
L = O["liver"]
v = 0.016
d = 0.05
# close the gaps between the Couinaud segments: a dilate, then an erode
mod(L, "WELD", merge_threshold=0.0005)
mod(L, "DISPLACE", strength=d, mid_level=0)
mod(L, "REMESH", mode="VOXEL", voxel_size=v)
mod(L, "SMOOTH", iterations=12, factor=0.5)
mod(L, "DISPLACE", strength=-d * 0.95, mid_level=0)
mod(L, "REMESH", mode="VOXEL", voxel_size=v)
mod(L, "SMOOTH", iterations=30, factor=0.5)
mod(L, "SUBSURF", levels=1)
for n in ("gallbladder",):
    mod(O[n], "SUBSURF", levels=2)
for o in O:
    act(o)
    bpy.ops.object.shade_smooth()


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


L.data.materials.append(
    mat(
        "liver",
        [(0.085, 0.011, 0.012), (0.165, 0.021, 0.018), (0.27, 0.045, 0.032)],
        0.42,
        0.35,
        (1, 0.22, 0.12),
        1.5,
        0.13,
        52,
    )
)
O["gallbladder"].data.materials.append(
    mat(
        "gb",
        [(0.075, 0.11, 0.03), (0.16, 0.18, 0.05), (0.32, 0.27, 0.1)],
        0.35,
        0.5,
        (1, 0.7, 0.3),
        3,
        0.2,
    )
)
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
D = 11.6
t = Vector((0, 0, -0.02))
cam.location = (
    t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * D
)
cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
s.render.engine = "CYCLES"
c = s.cycles
c.samples = S
c.use_denoising = True
c.max_bounces = 6
c.use_adaptive_sampling = True
s.render.resolution_x = W
s.render.resolution_y = round(W * 0.8)
s.render.film_transparent = True
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"
s.view_settings.exposure = 0
s.render.image_settings.file_format = "PNG"
s.render.image_settings.color_mode = "RGBA"
PNG = os.path.splitext(OUT)[0] + ".render.png"
s.render.filepath = os.path.abspath(PNG)
bpy.ops.render.render(write_still=True)
im = Image.open(PNG)
im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
if im.width > 2000:
    im = im.resize((2000, round(im.height * 2000 / im.width)), Image.LANCZOS)
im.save(OUT, quality=90, alpha_quality=95, method=6)
os.remove(PNG)
