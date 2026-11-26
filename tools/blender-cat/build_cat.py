"""Build an original chibi pink cat in Blender and render two transparent loops:
walk (16 frames) and lick (24 frames). Run: python3 build_cat.py [test]"""
import bpy, math, sys, os
from mathutils import Vector, Quaternion

OUT = os.path.join(os.path.dirname(__file__), 'frames')
TEST = len(sys.argv) > 1 and sys.argv[1] == 'test'
os.makedirs(OUT, exist_ok=True)

def lin(hex_):
    h = hex_.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1,)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, hex_, rough=0.55, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(hex_)
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = lin(hex_)
        b.inputs['Emission Strength'].default_value = emit
    return m

PINK = mat('pink', '#ffaed8', 0.6, 0.12)
LIGHT = mat('light', '#ffe0f0', 0.6, 0.12)
DARK = mat('dark', '#ff7ab8', 0.6, 0.1)
EYE = mat('eye', '#24112f', 0.25)
WHITE = mat('white', '#ffffff', 0.4, 0.4)
NOSE = mat('nose', '#ff4f93', 0.4, 0.2)
TONGUE = mat('tongue', '#ff5c8f', 0.4, 0.2)
BLUSH = mat('blush', '#ff6aa8', 0.8, 0.3)

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    sc.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o

def sphere(name, loc, scale, m, parent, seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    o.parent = parent
    o.location = loc
    return o

def cone(name, loc, rot, r, depth, m, parent):
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=r, radius2=0.03, depth=depth, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    o.parent = parent
    o.location = loc
    o.rotation_euler = rot
    return o

def capsule(name, length, r, m, parent):
    """leg hanging down from parent origin"""
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=length, location=(0, 0, 0))
    c = bpy.context.object
    c.name = name
    c.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    c.parent = parent
    c.location = (0, 0, -length / 2)
    return c

root = empty('cat')

# body
body_grp = empty('body_grp', (0, 0, 0.95), root)
sphere('body', (0, 0, 0), (1.08, 0.6, 0.55), PINK, body_grp)
sphere('belly', (0.15, -0.18, -0.12), (0.75, 0.45, 0.38), LIGHT, body_grp)

# legs: hips hang under the body
LEG = 0.78
legs = {}
for key, x, y in [('FN', 0.62, -0.3), ('FF', 0.62, 0.3), ('BN', -0.62, -0.3), ('BF', -0.62, 0.3)]:
    hip = empty(f'hip_{key}', (x, y, 0.86), root)
    capsule(f'leg_{key}', LEG, 0.16, PINK, hip)
    sphere(f'paw_{key}', (0.05, 0, -LEG), (0.21, 0.19, 0.13), LIGHT, hip, 28)
    legs[key] = hip

# tail: one smooth bezier curve (points updated per frame)
tail_curve = bpy.data.curves.new('tail', 'CURVE')
tail_curve.dimensions = '3D'
tail_curve.bevel_depth = 0.1
tail_curve.bevel_resolution = 6
tail_curve.use_fill_caps = True
tail_curve.resolution_u = 16
spl = tail_curve.splines.new('BEZIER')
spl.bezier_points.add(3)
tail = bpy.data.objects.new('tail', tail_curve)
sc.collection.objects.link(tail)
tail.parent = root
tail.data.materials.append(PINK)
# taper: thick at the base, rounder tip
for i, bp in enumerate(spl.bezier_points):
    bp.radius = [1.05, 1.0, 0.95, 0.9][i]
    bp.handle_left_type = bp.handle_right_type = 'AUTO'

def set_tail(t, amp=9):
    base = Vector((-0.98, 0, 1.12))
    a = math.radians(amp)
    pts = [
        base,
        base + Vector((-0.42, 0.0, 0.32 + 0.04 * math.sin(t))),
        base + Vector((-0.55 + 0.12 * math.sin(t + 0.8), 0.06 * math.sin(t), 0.85)),
        base + Vector((-0.38 + 0.22 * math.sin(t + 1.6), 0.1 * math.sin(t + 0.5), 1.22 + 0.05 * math.cos(t))),
    ]
    for bp, pt in zip(spl.bezier_points, pts):
        bp.co = pt
        bp.handle_left_type = bp.handle_right_type = 'AUTO'

# head
head = empty('head', (1.12, 0, 1.5), root)
H = sphere('headball', (0, 0, 0), (0.66, 0.7, 0.58), PINK, head)
sphere('muzzle', (0.5, 0, -0.16), (0.24, 0.3, 0.17), LIGHT, head)
for side, y in [('L', 0.36), ('R', -0.36)]:
    sgn = 1 if y > 0 else -1
    cone(f'ear{side}', (0.02, y, 0.5), (sgn * -0.38, -0.12, 0), 0.24, 0.48, PINK, head)
    cone(f'earin{side}', (0.1, y * 0.95, 0.48), (sgn * -0.38, -0.12, 0), 0.14, 0.34, DARK, head)
eyes = []
for side, y in [('L', 0.21), ('R', -0.2)]:
    e = sphere(f'eye{side}', (0.58, y, 0.07), (0.07, 0.1, 0.14), EYE, head, 28)
    sphere(f'shine{side}', (0.63, y - 0.03, 0.13), (0.03, 0.04, 0.045), WHITE, head, 16)
    eyes.append(e)
shines = [o for o in head.children if o.name.startswith('shine')]
sphere('nose', (0.68, 0, -0.08), (0.05, 0.08, 0.05), NOSE, head, 20)
for y in (0.4, -0.4):
    sphere('blush', (0.5, y, -0.12), (0.05, 0.13, 0.07), BLUSH, head, 20)
tongue = sphere('tongue', (0.66, 0, -0.27), (0.07, 0.09, 0.11), TONGUE, head, 20)
# bow on the near ear
bow = empty('bow', (0.15, -0.42, 0.52), head)
bow.rotation_euler = (0.5, 0, 0.3)
sphere('bowL', (0, -0.14, 0), (0.07, 0.16, 0.11), WHITE, bow, 24)
sphere('bowR', (0, 0.14, 0), (0.07, 0.16, 0.11), WHITE, bow, 24)
sphere('bowC', (0.02, 0, 0), (0.07, 0.07, 0.07), DARK, bow, 20)

# ground shadow


# camera (side view), lights, render settings
cam_data = bpy.data.cameras.new('cam')
cam_data.type = 'ORTHO'
cam_data.ortho_scale = 4.6
cam = bpy.data.objects.new('cam', cam_data)
sc.collection.objects.link(cam)
cam.location = (0.15, -12, 1.2)
cam.rotation_euler = (math.radians(90), 0, 0)
sc.camera = cam

sun = bpy.data.lights.new('sun', 'SUN')
sun.energy = 3.2
sun.angle = math.radians(25)
so = bpy.data.objects.new('sun', sun)
sc.collection.objects.link(so)
so.rotation_euler = (math.radians(50), math.radians(-25), math.radians(-35))
world = bpy.data.worlds.new('w')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = lin('#f3d8ff')
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9

r = sc.render
r.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 24
sc.cycles.use_denoising = True
r.film_transparent = True
r.resolution_x = 360
r.resolution_y = 300
r.resolution_percentage = 100
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
r.use_freestyle = True
r.line_thickness_mode = 'ABSOLUTE'
r.line_thickness = 2.4
vl = sc.view_layers[0]
vl.use_freestyle = True
ls = vl.freestyle_settings.linesets[0] if vl.freestyle_settings.linesets else vl.freestyle_settings.linesets.new('lines')
ls.select_by_visibility = True
ls.select_by_edge_types = True
ls.select_silhouette = True
ls.select_border = True
ls.select_crease = False
if ls.linestyle is None:
    ls.linestyle = bpy.data.linestyles.new('ink')
ls.linestyle.color = (0.09, 0.02, 0.13)
ls.linestyle.thickness = 2.4

# ── poses ──────────────────────────────────────────────
HEAD_YAW = math.radians(-78)  # face turned toward the camera
def key_all(f):
    for o in [root, body_grp, head, tongue, *legs.values(), *eyes, *shines]:
        o.keyframe_insert('location', frame=f)
        o.keyframe_insert('scale', frame=f)
        if o.rotation_mode == 'QUATERNION':
            o.keyframe_insert('rotation_quaternion', frame=f)
        else:
            o.keyframe_insert('rotation_euler', frame=f)

def eyes_open(v):
    for e in eyes:
        e.scale = (0.07, 0.1, 0.14 * v)
    for s in shines:
        s.scale = (0.03 * (v > 0.5), 0.04 * (v > 0.5), 0.045 * (v > 0.5))

def neutral():
    body_grp.location = (0, 0, 0.95)
    body_grp.rotation_euler = (0, 0, 0)
    head.location = (1.12, 0, 1.5)
    head.rotation_euler = (0, 0, HEAD_YAW)
    tongue.scale = (0.0001, 0.0001, 0.0001)
    eyes_open(1)
    for k, h in legs.items():
        h.rotation_mode = 'XYZ'
        h.rotation_euler = (0, 0, 0)
        h.location.z = 0.86

WALK_N = 16
STRIDE_AMP = math.radians(26)

def pose_walk(f):
    neutral()
    p = 2 * math.pi * f / WALK_N
    for k, ph in [('FN', 0), ('BF', 0), ('FF', math.pi), ('BN', math.pi)]:
        th = STRIDE_AMP * math.sin(p + ph)
        legs[k].rotation_euler = (0, th, 0)
        legs[k].location.z = 0.86 + 0.09 * max(0, -math.cos(p + ph))
    body_grp.location.z = 0.95 + 0.035 * math.cos(2 * p)
    body_grp.rotation_euler = (0, math.radians(1.5) * math.sin(p), 0)
    head.location.z = 1.5 + 0.03 * math.cos(2 * p + 0.6)
    head.rotation_euler = (math.radians(3) * math.sin(p), math.radians(2) * math.cos(2 * p), HEAD_YAW)
    set_tail(p, 10)

LICK_N = 24
MOUTH = None

def pose_lick(f):
    neutral()
    t = f / LICK_N
    # raise the near front paw toward the mouth
    up = min(1, max(0, (t - 0.0) / 0.22)) if t < 0.8 else max(0, 1 - (t - 0.8) / 0.2)
    up = up * up * (3 - 2 * up)
    h = legs['FN']
    h.rotation_mode = 'QUATERNION'
    target = Vector((0.86, -0.45, 0.32)).normalized()
    q_up = Vector((0, 0, -1)).rotation_difference(target)
    bob = 0.12 * math.sin(2 * math.pi * t * 4) * (1 if 0.25 < t < 0.78 else 0)
    q = Quaternion().slerp(q_up, up)
    h.rotation_quaternion = q @ Quaternion((1, 0, 0), bob)
    h.location.z = 0.86
    # head tilts down and closes eyes while licking
    head.rotation_euler = (math.radians(-6) * up, math.radians(12) * up, HEAD_YAW + math.radians(10) * up)
    head.location.z = 1.5 - 0.05 * up
    licking = 0.25 < t < 0.78
    eyes_open(0.12 if licking else 1)
    s = (0.0001,) * 3
    if licking:
        flick = 0.75 + 0.35 * abs(math.sin(2 * math.pi * t * 4))
        s = (0.07, 0.09, 0.11 * flick)
    tongue.scale = s
    body_grp.location.z = 0.95 - 0.02 * up
    body_grp.rotation_euler = (0, math.radians(-3) * up, 0)
    set_tail(2 * math.pi * t, 7)

def render(seq, n, pose):
    for f in range(n):
        pose(f)
        sc.frame_set(1)
        r.filepath = os.path.join(OUT, f'{seq}_{f:02d}.png')
        bpy.ops.render.render(write_still=True)
        print('rendered', seq, f, flush=True)

if TEST:
    pose_walk(3)
    r.filepath = os.path.join(OUT, 'test_walk.png')
    bpy.ops.render.render(write_still=True)
    pose_lick(12)
    r.filepath = os.path.join(OUT, 'test_lick.png')
    bpy.ops.render.render(write_still=True)
    print('stride px per cycle at render res:', 4 * LEG * math.sin(STRIDE_AMP) * r.resolution_x / cam_data.ortho_scale)
else:
    render('walk', WALK_N, pose_walk)
    render('lick', LICK_N, pose_lick)
