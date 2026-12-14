# Ключ Обители и дверь маяка: сцена, модели и анимация.
# Запуск: /Applications/Blender.app/Contents/MacOS/Blender -b -P key-door.py -- <out_dir> idle|act|"1,28"
# Рядом: backdrop.webp (арт room-ktoya-3-02-lock без створки), leaf.webp (створка), inside.webp (комната маяка, Nano Banana с рефами двери и маяка).
# Кадры → assets/art/room-ktoya-key3d-iNN.webp (ожидание) и -aNN.webp (действие), webp q68.
import bpy, bmesh, math, sys, os
from mathutils import Matrix, Quaternion, Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(HERE, 'out')
WHICH = argv[1] if len(argv) > 1 else '1'
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
PX = 0.01                       # 1 px арта = 0.01 м
W, H = 7.2, 12.9                # кадр арта 720×1290
LX, LB = 1.5, H - 10.48         # створка: x 1.5…7.2, низ над порогом
K = Vector((3.6, H - 5.92, 0))  # скважина (круглая часть)

def mat_emit(name, img_path, strength=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(img_path); tex.interpolation = 'Linear'
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = strength
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tex.outputs['Color'], em.inputs['Color'])
    nt.links.new(tex.outputs['Alpha'], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    m.blend_method = 'CLIP'; m.shadow_method = 'NONE'
    return m, em

def plane(name, x0, y0, x1, y1, z=0.0):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new();
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob

# --- стена с проёмом (арт без створки) и свет за дверью
bd = plane('backdrop', 0, 0, W, H)
mb, _ = mat_emit('backdrop', os.path.join(HERE, 'backdrop.webp')); bd.data.materials.append(mb)
# немного «продолжаем» стену за края кадра, чтобы при повороте камеры не было пустоты
for nm, xs, ys in (('wallL', (-6, 0), (-3, H + 4)), ('wallR', (W, W + 6), (-3, H + 4)), ('wallT', (0, W), (H, H + 4)), ('wallB', (0, W), (-3, 0))):
    p = plane(nm, xs[0], ys[0], xs[1], ys[1])
    mw = bpy.data.materials.new(nm); mw.use_nodes = True
    bs = mw.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (0.03, 0.035, 0.06, 1); bs.inputs['Roughness'].default_value = 1
    p.data.materials.append(mw)

glow = plane('glow_unused', 0, 0, 0.001, 0.001, z=-50)
mg = bpy.data.materials.new('glow'); mg.use_nodes = True; nt = mg.node_tree; nt.nodes.clear()
em_g = nt.nodes.new('ShaderNodeEmission'); em_g.inputs['Strength'].default_value = 1.0
tcn = nt.nodes.new('ShaderNodeTexCoord'); vm = nt.nodes.new('ShaderNodeVectorMath'); vm.operation = 'SUBTRACT'; vm.inputs[1].default_value = (0.34, 0.55, 0)
vs = nt.nodes.new('ShaderNodeVectorMath'); vs.operation = 'MULTIPLY'; vs.inputs[1].default_value = (2.2, 1.6, 1)
gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
cr = nt.nodes.new('ShaderNodeValToRGB'); el = cr.color_ramp.elements
el[0].position = 0.0; el[0].color = (0.32, 0.14, 0.05, 1); el[1].position = 0.85; el[1].color = (1.0, 0.86, 0.62, 1)
mid = el.new(0.45); mid.color = (0.95, 0.55, 0.22, 1)
nt.links.new(tcn.outputs['Generated'], vm.inputs[0]); nt.links.new(vm.outputs[0], vs.inputs[0]); nt.links.new(vs.outputs[0], gr.inputs['Vector'])
nt.links.new(gr.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], em_g.inputs['Color'])
o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em_g.outputs[0], o.inputs['Surface']); glow.data.materials.append(mg)
IH = 15.0; IW = IH * 1024 / 1835
inside = plane('inside', W / 2 - IW / 2 - 0.6, LB - 1.2, W / 2 + IW / 2 - 0.6, LB - 1.2 + IH, z=-5)
mi, em_in = mat_emit('inside', os.path.join(HERE, 'inside.webp'), 0.8)
inside.data.materials.append(mi)
# пол за порогом — та же картинка (нижняя треть), уходит от порога к дальней стене
fl2 = plane('floor_tex', W / 2 - IW / 2 - 0.6, LB - 0.02, W / 2 + IW / 2 - 0.6, LB - 0.02)
for i, (x, z) in enumerate(((W / 2 - IW / 2 - 0.6, 0), (W / 2 + IW / 2 - 0.6, 0), (W / 2 + IW / 2 - 0.6, -5), (W / 2 - IW / 2 - 0.6, -5))):
    fl2.data.vertices[i].co = (x, LB - 0.02, z)
for i, c in enumerate([(0, 0), (1, 0), (1, 0.2), (0, 0.2)]): fl2.data.uv_layers[0].data[i].uv = c
mfl, em_fl = mat_emit('floor_tex', os.path.join(HERE, 'inside.webp'), 0.7)
fl2.data.materials.append(mfl)
# пол за порогом, чтобы проём не висел в воздухе
floor_in = plane('floor_in', LX - 0.5, LB - 0.02, W + 2, LB - 0.02, 0)
floor_in.data.vertices[2].co.z = -6; floor_in.data.vertices[3].co.z = -6
floor_in.data.vertices[0].co = (LX, LB, 0); floor_in.data.vertices[1].co = (W, LB, 0); floor_in.data.vertices[2].co = (W, LB, -6); floor_in.data.vertices[3].co = (LX, LB, -6)
mf = bpy.data.materials.new('floor'); mf.use_nodes = True
bs = mf.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (0.10, 0.06, 0.035, 1); bs.inputs['Roughness'].default_value = 0.9
bs.inputs['Emission'].default_value = (0.5, 0.28, 0.11, 1); bs.inputs['Emission Strength'].default_value = 0.55
floor_in.data.materials.append(mf); floor_in.hide_render = True

# --- петля и створка (арт створки + торец из тёмного дерева)
hinge = bpy.data.objects.new('hinge', None); sc.collection.objects.link(hinge); hinge.location = (W, 0, 0)
leaf = plane('leaf', LX - W, LB, 0, H)                       # локально от петли
ml, em_leaf = mat_emit('leaf', os.path.join(HERE, 'leaf.webp'))
leaf.data.materials.append(ml)
edge = bpy.data.materials.new('edge'); edge.use_nodes = True
bs = edge.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (0.13, 0.08, 0.05, 1); bs.inputs['Roughness'].default_value = 0.8
leaf.data.materials.append(edge)
sol = leaf.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = 0.28; sol.offset = -1; sol.material_offset_rim = 1; sol.material_offset = 0
leaf.parent = hinge

# --- ключ: ось стержня — локальная Z (+Z к бородке… к кольцу), бородка вниз (−Y), плоскость кольца — YZ
def add(ob_list, ob): ob_list.append(ob); return ob
parts = []
def cyl(r, z0, z1, verts=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=z1 - z0, location=(0, 0, (z0 + z1) / 2))
    return add(parts, bpy.context.object)
S = 0.82
# кольцо-ушко: овал с отверстием-восьмёркой
bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.56, depth=0.15, location=(0, 0, 2.78), rotation=(0, math.pi / 2, 0))
bow = bpy.context.object; bow.scale = (0.86, 1, 1)  # после поворота: X объекта → вдоль Z мира
bpy.ops.object.transform_apply(scale=True, rotation=True)
for yy in (-0.2, 0.2):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.235, depth=1, location=(0, yy, 2.8), rotation=(0, math.pi / 2, 0))
    cut = bpy.context.object
    bo = bow.modifiers.new('cut', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'
    bpy.context.view_layer.objects.active = bow; bpy.ops.object.modifier_apply(modifier=bo.name)
    bpy.data.objects.remove(cut)
bv = bow.modifiers.new('bev', 'BEVEL'); bv.width = 0.035; bv.segments = 3
parts.append(bow)
cyl(0.11, 2.05, 2.36)          # шейка
cyl(0.175, 1.98, 2.07); cyl(0.15, 1.86, 1.98); cyl(0.175, 1.78, 1.86)   # воротник
cyl(0.118, -1.32, 1.8)         # стержень
cyl(0.165, 0.02, 0.14)         # кольцо у бородки (упирается в накладку)
# бородка с вырезами
bm = bmesh.new()
def box(x0, x1, y0, y1, z0, z1):
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)) @ Matrix.Diagonal((x1 - x0, y1 - y0, z1 - z0, 1)))
box(-0.06, 0.06, -0.62, -0.05, -1.30, -0.98)
box(-0.06, 0.06, -0.40, -0.05, -0.98, -0.88)   # перемычка (вырез снаружи)
box(-0.06, 0.06, -0.62, -0.05, -0.88, -0.70)
box(-0.06, 0.06, -0.40, -0.05, -0.70, -0.60)
box(-0.06, 0.06, -0.62, -0.05, -0.60, -0.42)
me = bpy.data.meshes.new('bit'); bm.to_mesh(me); bm.free()
bit = bpy.data.objects.new('bit', me); sc.collection.objects.link(bit)
bb = bit.modifiers.new('bev', 'BEVEL'); bb.width = 0.015; bb.segments = 2
parts.append(bit)
for p in parts:
    for m in p.modifiers:
        bpy.context.view_layer.objects.active = p; bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
key = bpy.context.object; key.name = 'key'
key.scale = (S, S, S); bpy.ops.object.transform_apply(scale=True)
for f in key.data.polygons: f.use_smooth = True
key.data.use_auto_smooth = True; key.data.auto_smooth_angle = math.radians(40)
mk = bpy.data.materials.new('brass'); mk.use_nodes = True
bs = mk.node_tree.nodes['Principled BSDF']
bs.inputs['Base Color'].default_value = (0.62, 0.43, 0.17, 1); bs.inputs['Metallic'].default_value = 1.0; bs.inputs['Roughness'].default_value = 0.34
key.data.materials.append(mk)
kc = bpy.data.collections.new('KeyCol'); sc.collection.children.link(kc)
sc.collection.objects.unlink(key); kc.objects.link(key)
key.parent = hinge
key.rotation_mode = 'QUATERNION'

# --- свет: свеча слева снизу, холодный контр справа, мягкий тёплый фронт для латуни
def light(name, kind, loc, color, energy, size=1.0, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, kind); ld.color = color; ld.energy = energy
    if kind == 'AREA': ld.size = size
    else: ld.shadow_soft_size = size
    ob = bpy.data.objects.new(name, ld); sc.collection.objects.link(ob); ob.location = loc; ob.rotation_euler = rot; return ob
light('candle', 'POINT', (0.4, 2.8, 3.0), (1.0, 0.62, 0.3), 900, 0.6)
light('rim', 'AREA', (9.5, 11.5, 4.0), (0.55, 0.65, 1.0), 900, 4, (math.radians(-35), math.radians(55), 0))
light('front', 'AREA', (4.5, 9.0, 9.0), (1.0, 0.86, 0.66), 500, 6, (math.radians(-12), math.radians(8), 0))
behind = light('behind', 'POINT', (3.0, 7.0, -2.5), (1.0, 0.8, 0.5), 0, 3)

wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True
wd.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.025, 0.05, 1)
wd.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0

# --- камера
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 50; cam_d.sensor_fit = 'VERTICAL'; cam_d.sensor_height = 36; cam_d.clip_start = 0.1
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
D0 = (H / 2) / math.tan(math.atan(18 / 50))
tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt)
cam.rotation_mode = 'QUATERNION'

# --- рендер
sc.render.engine = 'BLENDER_EEVEE'
sc.eevee.taa_render_samples = 48
sc.eevee.use_bloom = True; sc.eevee.bloom_threshold = 1.2; sc.eevee.bloom_intensity = 0.06; sc.eevee.bloom_radius = 5
sc.eevee.use_ssr = True; sc.eevee.use_gtao = True
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.resolution_x, sc.render.resolution_y = 450, 806
sc.render.fps = 24
sc.render.image_settings.file_format = 'PNG'
# контур только у ключа — как обводка в артах
sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 0.9
vl = sc.view_layers[0]; fs = vl.freestyle_settings
ls = fs.linesets[0] if fs.linesets else fs.linesets.new('ls')
ls.select_by_collection = True; ls.collection = kc
if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('ink')
ls.linestyle.color = (0.16, 0.09, 0.03); ls.linestyle.alpha = 0.85

# ===== анимация =====
def kq(q, f): key.rotation_quaternion = q; key.keyframe_insert('rotation_quaternion', frame=f)
def kl(v, f): key.location = Vector(v) - hinge.location; key.keyframe_insert('location', frame=f)
def ck(loc, t, f):
    cam.location = loc; cam.keyframe_insert('location', frame=f)
    fw = (Vector(t) - Vector(loc)).normalized(); rt = fw.cross(Vector((0, 1, 0))).normalized(); up = rt.cross(fw)
    cam.rotation_quaternion = Matrix((rt, up, -fw)).transposed().to_quaternion(); cam.keyframe_insert('rotation_quaternion', frame=f)

# позы ключа (мир). Вставлен: ось Z к зрителю, бородка вниз = единичный поворот.
M_idle = Matrix(((0, 1, 0), (0, 0, 1), (1, 0, 0)))    # кольцо вверх, бородка влево, лицом к зрителю (как в арте)
Q_IDLE = (Euler((math.radians(-24), math.radians(18), 0)).to_matrix() @ M_idle).to_quaternion()
Q_IN = Quaternion()
Q_TURN = Quaternion((0, 0, 1), math.radians(-90))
P_IDLE = Vector((K.x + 0.2, K.y + 2.1, 4.2))

FRONT = (Vector((W / 2, H / 2, D0)), Vector((W / 2, H / 2, 0)))
if WHICH in ('idle',) or WHICH.startswith('i'):
    # петля ожидания: 1…24, ключ парит и чуть покачивается
    sc.frame_start, sc.frame_end = 1, 24
    for f in range(1, 25):
        t = (f - 1) / 24 * 2 * math.pi
        kl(P_IDLE + Vector((0, 0.13 * math.sin(t), 0)), f)
        kq(Quaternion((0, 0, 1), math.radians(4 * math.sin(t + 0.8))) @ Q_IDLE, f)
    ck(*FRONT, 1)
else:
    sc.frame_start, sc.frame_end = 1, 96
    A = Vector((K.x, K.y, 1.25))                     # у скважины, кончик у накладки
    kl(P_IDLE, 1); kq(Q_IDLE, 1)
    kl(A, 20); kq(Q_IN, 18)
    kl(K, 29); kq(Q_IN, 29)
    kq(Q_IN, 35); kq(Q_TURN, 50)
    hinge.rotation_euler = (0, 0, 0); hinge.keyframe_insert('rotation_euler', frame=56)
    hinge.rotation_euler = (0, math.radians(-4), 0); hinge.keyframe_insert('rotation_euler', frame=60)   # щелчок — створка поддаётся
    hinge.rotation_euler = (0, math.radians(-82), 0); hinge.keyframe_insert('rotation_euler', frame=92)
    # камера: фронт → три четверти справа у скважины → в проём, к свету
    ck(*FRONT, 1)
    ang, el, dist = math.radians(30), math.radians(9), 10.5
    side = Vector((K.x + dist * math.sin(ang) * math.cos(el), K.y + dist * math.sin(el), dist * math.cos(ang) * math.cos(el)))
    ck(side, Vector((K.x - 0.3, K.y - 0.3, 0)), 22)
    ck(side + Vector((-0.4, 0, -0.6)), Vector((K.x - 0.3, K.y - 0.3, 0)), 54)
    ck(Vector((W / 2 + 3.2, H / 2 + 0.6, 15.5)), Vector((W / 2 - 0.6, H / 2 - 0.2, 0)), 80)
    ck(Vector((W / 2 + 1.6, H / 2 + 0.3, 11.0)), Vector((W / 2 - 1.4, H / 2 - 0.2, -3)), 96)
    # свет из-за двери нарастает, к концу — почти белый кадр
    for f, e, s, x in ((56, 0, 0.7, 0.0), (68, 400, 1.0, 0.0), (86, 900, 1.15, 0.05), (96, 2500, 2.0, 1.0)):
        behind.data.energy = e; behind.data.keyframe_insert('energy', frame=f)
        em_g.inputs['Strength'].default_value = s; em_g.inputs['Strength'].keyframe_insert('default_value', frame=f)
        for emx in (em_in, em_fl): emx.inputs['Strength'].default_value = s * 0.9; emx.inputs['Strength'].keyframe_insert('default_value', frame=f)
        sc.view_settings.exposure = x; sc.view_settings.keyframe_insert('exposure', frame=f)
    em_leaf.inputs['Strength'].default_value = 1.0; em_leaf.inputs['Strength'].keyframe_insert('default_value', frame=58)
    em_leaf.inputs['Strength'].default_value = 0.5; em_leaf.inputs['Strength'].keyframe_insert('default_value', frame=88)

# плавность: ease in/out по умолчанию (BEZIER) — оставляем; кольцо ожидания — линейно
if WHICH.startswith('i'):
    for ob in (key,):
        for fc in ob.animation_data.action.fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'scene-' + ('idle' if WHICH.startswith('i') else 'act') + '.blend'))
frames = list(range(sc.frame_start, sc.frame_end + 1)) if WHICH in ('idle', 'act', 'all') else [int(x) for x in WHICH.lstrip('i').split(',')]
for f in frames:
    sc.frame_set(f)
    sc.render.filepath = os.path.join(OUT, f'{f:03d}.png')
    bpy.ops.render.render(write_still=True)
print('DONE', len(frames))
