# Флакон «Духи чувств» (эпизод 2): гранёное стекло, переливчатая жидкость семи цветов, золотое горлышко и груша-распылитель.
# Повторяет 2D-арт assets/art/room-act2-flacon.webp. Полный оборот, петля.
# Запуск: /Applications/Blender.app/Contents/MacOS/Blender -b -P flacon.py -- <out_dir> [кадров=60] [px=440]
# Кадры → assets/art/room-emo-flacon3d-NN.webp (cwebp -q 62), в приложении — Spin в src/screens/Emo.tsx.
import bpy, bmesh, math, sys, os

def inp(b, *names):
    """вход шейдера: имена разные в Blender 3.6 и 4.x"""
    for n in names:
        if n in b.inputs: return b.inputs[n]
    raise KeyError(names)
TW, EC = ('Transmission Weight', 'Transmission'), ('Emission Color', 'Emission')
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-flacon')
N = int(argv[1]) if len(argv) > 1 else 60
PX = int(argv[2]) if len(argv) > 2 else 440
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
root = bpy.data.objects.new('root', None); sc.collection.objects.link(root)

def link(ob): sc.collection.objects.link(ob); ob.parent = root; return ob

def mat_principled(name, color, metal=0.0, rough=0.4, trans=0.0, ior=1.45, emit=None, es=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    inp(b, *TW).default_value = trans; b.inputs['IOR'].default_value = ior
    if emit: inp(b, *EC).default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m, b

def lathe8(name, prof, sx=1.0, sy=0.72, cap_top=True, cap_bot=True):
    """Гранёное тело: восьмиугольные кольца (h, r) по профилю"""
    bm = bmesh.new(); rings = []
    for h, r in prof:
        ring = [bm.verts.new((r * sx * math.cos(a), r * sy * math.sin(a), h)) for a in [(i + 0.5) / 8 * 2 * math.pi for i in range(8)]]
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(8): bm.faces.new((a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]))
    if cap_bot: bm.faces.new(list(reversed(rings[0])))
    if cap_top: bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); return link(ob)

# --- стекло: узко у дна, широкие «плечи», скос к горлышку
PROF = [(0.0, 0.78), (0.08, 0.86), (0.75, 1.0), (1.18, 1.0), (1.42, 0.72), (1.55, 0.34), (1.6, 0.3)]
glass = lathe8('glass', PROF)
mg, _ = mat_principled('glass', (0.92, 0.94, 1.0), rough=0.04, trans=1.0, ior=1.5)
glass.data.materials.append(mg)
bev = glass.modifiers.new('bev', 'BEVEL'); bev.width = 0.025; bev.segments = 2
# тонкая внутренняя стенка — даёт толщину стеклу
inner = lathe8('glass_in', [(h + 0.07, r * 0.9) for h, r in PROF[:-2]] + [(1.5, 0.26)], cap_top=False)
inner.data.materials.append(mg)

# --- жидкость семи цветов: перелив по диагонали, мягкое свечение изнутри
liq = lathe8('liquid', [(0.1, 0.74), (0.75, 0.86), (1.02, 0.86)], sx=1.0, sy=0.72)
ml = bpy.data.materials.new('liquid'); ml.use_nodes = True; nt = ml.node_tree
bsdf = nt.nodes['Principled BSDF']
tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
add = nt.nodes.new('ShaderNodeMath'); add.operation = 'ADD'
mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 0.42
off = nt.nodes.new('ShaderNodeMath'); off.operation = 'ADD'; off.inputs[1].default_value = 0.5
noise = nt.nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 2.2
nadd = nt.nodes.new('ShaderNodeMath'); nadd.operation = 'MULTIPLY_ADD'; nadd.inputs[1].default_value = 0.25
ramp = nt.nodes.new('ShaderNodeValToRGB'); el = ramp.color_ramp.elements
COLS = ['#f2c94c', '#9bd37a', '#3bb6c6', '#5b84dc', '#a274d8', '#f3a6c8', '#f08c3a']
def hx(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
el[0].position = 0.0; el[0].color = (*hx(COLS[0]), 1); el[1].position = 1.0; el[1].color = (*hx(COLS[-1]), 1)
for i, c in enumerate(COLS[1:-1], 1): e = el.new(i / (len(COLS) - 1)); e.color = (*hx(c), 1)
nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(tc.outputs['Object'], noise.inputs['Vector'])
nt.links.new(sep.outputs['X'], add.inputs[0]); nt.links.new(sep.outputs['Z'], add.inputs[1])
nt.links.new(add.outputs[0], mul.inputs[0]); nt.links.new(mul.outputs[0], off.inputs[0])
nt.links.new(noise.outputs['Fac'], nadd.inputs[0]); nt.links.new(off.outputs[0], nadd.inputs[2])
nt.links.new(nadd.outputs[0], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color']); nt.links.new(ramp.outputs['Color'], inp(bsdf, *EC))
bsdf.inputs['Emission Strength'].default_value = 0.3; bsdf.inputs['Roughness'].default_value = 0.15
inp(bsdf, *TW).default_value = 0.35; bsdf.inputs['Alpha'].default_value = 0.9
liq.data.materials.append(ml)
liq.modifiers.new('sub', 'SUBSURF').levels = 1

# --- золото: воротник, колпачок, навершие
gold, _ = mat_principled('gold', (0.83, 0.62, 0.32), metal=1.0, rough=0.28)
def cyl(name, r, d, z, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=(0, 0, z))
    ob = bpy.context.active_object; ob.parent = root; ob.data.materials.append(gold)
    m = ob.modifiers.new('bev', 'BEVEL'); m.width = 0.02; m.segments = 3; bpy.ops.object.shade_smooth(); return ob
cyl('collar', 0.34, 0.14, 1.66)
cyl('cap', 0.27, 0.46, 1.96)
cyl('ring', 0.3, 0.05, 1.76)
cyl('stem', 0.08, 0.14, 2.24, 16)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, location=(0, 0, 2.36)); fin = bpy.context.active_object
fin.parent = root; fin.scale = (1, 1, 1.35); fin.data.materials.append(gold); bpy.ops.object.shade_smooth()
# трубка в стекле
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.02, depth=1.45, location=(0.05, 0, 0.9))
tube_in = bpy.context.active_object; tube_in.parent = root; tube_in.data.materials.append(mg)

# --- груша: шнур дугой от колпачка вниз вправо, сетчатая груша, кисточка
cloth, cb = mat_principled('cloth', (0.2, 0.15, 0.1), rough=0.85)
cv = bpy.data.curves.new('cord', 'CURVE'); cv.dimensions = '3D'; cv.bevel_depth = 0.045; cv.bevel_resolution = 4
sp = cv.splines.new('BEZIER'); sp.bezier_points.add(2)
pts = [((0.26, 0, 2.05), (0.6, 0, 2.5)), ((1.35, 0, 2.15), (1.55, 0, 1.6)), ((1.38, 0, 0.95), (1.3, 0, 0.75))]
for bp, (co, hr) in zip(sp.bezier_points, pts):
    bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
cord = bpy.data.objects.new('cord', cv); link(cord); cord.data.materials.append(cloth)
cyl('cuff', 0.08, 0.16, 0.0).location = (1.36, 0, 0.88)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=0.42, location=(1.33, 0, 0.42))
bulb = bpy.context.active_object; bulb.parent = root; bulb.scale = (0.92, 0.92, 1.12); bpy.ops.object.shade_smooth()
mb = bpy.data.materials.new('bulb'); mb.use_nodes = True; nt = mb.node_tree; b2 = nt.nodes['Principled BSDF']
b2.inputs['Roughness'].default_value = 0.9
wave = nt.nodes.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = 9; wave.bands_direction = 'DIAGONAL'
wave2 = nt.nodes.new('ShaderNodeTexWave'); wave2.inputs['Scale'].default_value = 9; wave2.bands_direction = 'DIAGONAL'
wave2.inputs['Detail'].default_value = 0
mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 2)
tc2 = nt.nodes.new('ShaderNodeTexCoord')
nt.links.new(tc2.outputs['Object'], wave.inputs['Vector']); nt.links.new(tc2.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], wave2.inputs['Vector'])
mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
nt.links.new(wave.outputs['Fac'], mx.inputs[0]); nt.links.new(wave2.outputs['Fac'], mx.inputs[1])
cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.05, 0.035, 0.02, 1); cr.color_ramp.elements[1].color = (0.3, 0.22, 0.13, 1)
nt.links.new(mx.outputs[0], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b2.inputs['Base Color'])
bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6
nt.links.new(mx.outputs[0], bump.inputs['Height']); nt.links.new(bump.outputs[0], b2.inputs['Normal'])
bulb.data.materials.append(mb)
# кисточка: пучок тонких нитей
bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.16, radius2=0.03, depth=0.5, location=(1.3, 0, -0.18), rotation=(math.pi, 0, 0))
tas = bpy.context.active_object; tas.parent = root; tas.data.materials.append(cloth); bpy.ops.object.shade_smooth()
mt = tas.data.materials[0]

# --- центр вращения — горлышко; всё чуть уменьшить, чтобы груша не вылезала за кадр
for ob in list(root.children): ob.location.x -= 0.25
root.location = (0, 0, -1.0)

# --- свет: тёплый ключевой, холодный контровой, сиреневый снизу (как свечение в приложении)
def area(name, loc, color, power, size):
    l = bpy.data.lights.new(name, 'AREA'); l.color = color; l.energy = power; l.size = size
    ob = bpy.data.objects.new(name, l); sc.collection.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector((0, 0, 0.4)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return ob
area('key', (-3.2, -4.0, 3.6), (1.0, 0.86, 0.68), 900, 2.5)
area('rim', (3.4, 3.0, 2.8), (0.7, 0.8, 1.0), 700, 2.0)
area('fill', (2.5, -3.5, -0.8), (0.82, 0.68, 1.0), 260, 3.0)
area('top', (0, -1.0, 5.0), (1.0, 0.95, 0.9), 220, 2.0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.08, 0.06, 0.1, 1); bg.inputs['Strength'].default_value = 0.8

# --- камера
cam = bpy.data.cameras.new('cam'); cam.lens = 88
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -10.5, 1.6)
co.rotation_euler = (Vector((0, 0, 0.25)) - co.location).to_track_quat('-Z', 'Y').to_euler()

# --- оборот: полный круг за N кадров, петля без шва
root.rotation_mode = 'XYZ'
sc.frame_start, sc.frame_end = 1, N
for f in (1, N + 1):
    root.rotation_euler = (0, 0, 2 * math.pi * (f - 1) / N); root.keyframe_insert('rotation_euler', frame=f)
for fc in root.animation_data.action.fcurves:
    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

# --- рендер
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
try:
    pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception: pass
sc.cycles.samples = int(os.environ.get('SPP', '40')); sc.cycles.use_denoising = True
sc.cycles.max_bounces = 12; sc.cycles.transmission_bounces = 12; sc.cycles.transparent_max_bounces = 12
sc.render.film_transparent = True; sc.cycles.film_transparent_glass = False
sc.render.resolution_x = PX; sc.render.resolution_y = PX
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError: sc.view_settings.view_transform = 'Filmic'; sc.view_settings.look = 'Medium High Contrast'
sc.render.filepath = os.path.join(OUT, 'f')
bpy.ops.render.render(animation=True)
