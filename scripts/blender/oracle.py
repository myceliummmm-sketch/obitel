# Оракул «Обители»: фигура в капюшоне с чёрной пустотой вместо лица, пелерина, ряса с планкой, рукава-колокола.
# Правая рука поднята ладонью вверх (над ней приложение рисует карты/огонёк), левая висит. Всё процедурно (bmesh-лофты),
# рисованный вид: тун-рампа + плетение ткани + тушь Freestyle. Повторяет лист oracle-3d/7-A и позу 11-E-waiting.
# Запуск: /Applications/Blender.app/Contents/MacOS/Blender -b -P oracle.py -- <out_dir> [кадров=60] [px=720]
#   → oracle-01.png … oracle-NN.png (RGBA 3:4, петля покоя: дыхание, лёгкое покачивание, ладонь «плывёт»; 12 fps)
#   -- <out_dir> still [px=900] → front.png и hand.png
# Кадры → cwebp -q 72 -alpha_q 90 → oracle-NN.webp
import bpy, bmesh, math, sys, os, random
import numpy as np
from math import sin, cos, pi, sqrt, radians, exp, atan2
from mathutils import Vector, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-oracle')
STILL = len(argv) > 1 and argv[1] == 'still'
NFR = 60 if STILL or len(argv) < 2 else int(argv[1])
PX = int(argv[2]) if len(argv) > 2 else (900 if STILL else 720)
os.makedirs(OUT, exist_ok=True)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ───────────────────────── математика ─────────────────────────
def lerp(a, b, t): return a + (b - a) * t
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def sstep(a, b, x):
    t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def gauss(x, c, w): return exp(-((x - c) / w) ** 2)
def hx(h):
    h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
def sup(c, s, a, b, n):
    """радиус суперэллипса в направлении (c, s)"""
    return ((abs(c) / a) ** n + (abs(s) / b) ** n + 1e-12) ** (-1.0 / n)
def curve(x, pts):
    """гладкая кривая через точки (x, y): Catmull-Rom по x"""
    if x <= pts[0][0]: return pts[0][1]
    if x >= pts[-1][0]: return pts[-1][1]
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]; x1, y1 = pts[i + 1]
        if x0 <= x <= x1:
            h = x1 - x0; t = (x - x0) / h
            m0 = (y1 - pts[i - 1][1]) / (x1 - pts[i - 1][0]) if i > 0 else (y1 - y0) / h
            m1 = (pts[i + 2][1] - y0) / (pts[i + 2][0] - x0) if i + 2 < len(pts) else (y1 - y0) / h
            t2, t3 = t * t, t * t * t
            return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1
def spline(ctrl, m=240):
    P = [Vector(c) for c in ctrl]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    nseg = len(P) - 3; pts = []
    for k in range(m + 1):
        u = k / m * nseg; i = min(int(u), nseg - 1); t = u - i
        p0, p1, p2, p3 = P[i:i + 4]
        pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return pts
def resample(pts, n):
    d = [0.0]
    for a, b in zip(pts, pts[1:]): d.append(d[-1] + (b - a).length)
    out = []; j = 0
    for k in range(n):
        s = d[-1] * k / (n - 1)
        while j < len(d) - 2 and d[j + 1] < s: j += 1
        t = (s - d[j]) / max(d[j + 1] - d[j], 1e-9)
        out.append(pts[j].lerp(pts[j + 1], clamp(t)))
    return out

# ───────────────────────── сетки ─────────────────────────
def add_loft(bm, rings, closed=True, cap0=False, cap1=False, inner=None):
    """Лофт колец в bmesh. Нормали наружу: проверка по среднему кольцу (или по точке inner)."""
    vr = [[bm.verts.new(p) for p in ring] for ring in rings]
    n = len(rings[0]); faces = []
    for a, b in zip(vr, vr[1:]):
        for i in (range(n) if closed else range(n - 1)):
            j = (i + 1) % n
            faces.append(bm.faces.new((a[i], a[j], b[j], b[i])))
    k = len(rings) // 2
    cen = inner if inner is not None else sum((Vector(p) for p in rings[k]), Vector()) / n
    tf = faces[min(k * (n if closed else n - 1), len(faces) - 1)]
    tf.normal_update()
    flip = tf.normal.dot(tf.calc_center_median() - cen) < 0
    for ring, on, first in ((vr[0], cap0, True), (vr[-1], cap1, False)):
        if not on: continue
        c = bm.verts.new(sum((v.co for v in ring), Vector()) / n)
        for i in range(n):
            j = (i + 1) % n
            faces.append(bm.faces.new((c, ring[j], ring[i]) if first else (c, ring[i], ring[j])))
    if flip: bmesh.ops.reverse_faces(bm, faces=faces)
    return vr

def finish(bm, name, mat, marks=(), sub=0, lump=0.0, creases=()):
    if lump:
        for v in bm.verts:
            v.co += noise.noise_vector(v.co * 5.0 + Vector((3.1, 1.7, 0.4))) * lump
    if creases:
        cl = bm.edges.layers.crease.verify()
        for a, b in creases:
            e = bm.edges.get((a, b))
            if e: e[cl] = 1.0
    bm.verts.index_update()
    mk = {tuple(sorted((a.index, b.index))) for a, b in marks}
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    if mk:
        for e in me.edges:
            if tuple(sorted(e.vertices)) in mk: e.use_freestyle_mark = True
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    me.materials.append(mat)
    if sub:
        m = ob.modifiers.new('sub', 'SUBSURF'); m.levels = m.render_levels = sub
    return ob

# ───────────────────────── материалы ─────────────────────────
def toon_mat(name, stops, grain=0.06, brush=0.2, var=0.10, tint=0.4, nail=False, streak=(1.0, 1.0, 0.3), weave=0.0, folds=0.0):
    """Рисованный материал: Diffuse → Shader to RGB → ступенчатая рампа, кромки ступеней рвёт шум-«мазок»."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    def N(t, **kw):
        n = nt.nodes.new(t)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    L = nt.links.new
    def math_(op, a, b=None):
        n = N('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    def mix(mode, fac, a, b):
        n = N('ShaderNodeMixRGB', blend_type=mode)
        for i, v in zip((0, 1, 2), (fac, a, b)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            elif isinstance(v, tuple): n.inputs[i].default_value = (*v, 1)
            else: L(v, n.inputs[i])
        return n.outputs[0]
    tc = N('ShaderNodeTexCoord')
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = streak; L(tc.outputs['Object'], mp.inputs['Vector'])
    nb = N('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value = 11; nb.inputs['Detail'].default_value = 3
    L(mp.outputs[0], nb.inputs['Vector'])
    ng = N('ShaderNodeTexNoise'); ng.inputs['Scale'].default_value = 260; ng.inputs['Detail'].default_value = 1
    L(tc.outputs['Object'], ng.inputs['Vector'])
    nv = N('ShaderNodeTexNoise'); nv.inputs['Scale'].default_value = 2.6; nv.inputs['Detail'].default_value = 2
    L(tc.outputs['Object'], nv.inputs['Vector'])
    diff = N('ShaderNodeBsdfDiffuse'); diff.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N('ShaderNodeShaderToRGB'); L(diff.outputs[0], s2r.inputs[0])
    bw = N('ShaderNodeRGBToBW'); L(s2r.outputs[0], bw.inputs[0])
    lum = math_('MULTIPLY', bw.outputs[0], 0.85)
    lum = math_('ADD', lum, math_('MULTIPLY', math_('SUBTRACT', nb.outputs['Fac'], 0.5), brush))
    def nz(scale, st, detail=1):
        m_ = N('ShaderNodeMapping'); m_.inputs['Scale'].default_value = st; L(tc.outputs['Object'], m_.inputs['Vector'])
        n_ = N('ShaderNodeTexNoise'); n_.inputs['Scale'].default_value = scale; n_.inputs['Detail'].default_value = detail
        L(m_.outputs[0], n_.inputs['Vector']); return n_.outputs['Fac']
    if folds:      # «нарисованные» складки: вертикальные мазки света и тени
        lum = math_('ADD', lum, math_('MULTIPLY', math_('SUBTRACT', nz(5.0, (1, 1, 0.10), 2), 0.5), folds))
    ramp = N('ShaderNodeValToRGB'); el = ramp.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*hx(stops[0][1]), 1)
    el[1].position, el[1].color = stops[-1][0], (*hx(stops[-1][1]), 1)
    for p, c in stops[1:-1]:
        e = el.new(p); e.color = (*hx(c), 1)
    L(lum, ramp.inputs['Fac'])
    col = ramp.outputs['Color']
    # тёплые/холодные пятна, как на живописи
    vf = math_('MULTIPLY', math_('SUBTRACT', nv.outputs['Fac'], 0.5), 2.0)
    warm = mix('MIX', math_('ADD', math_('MULTIPLY', vf, 1.0), 0.5), (1 - var, 1 - var * 0.3, 1 + var * 0.6), (1 + var, 1.0, 1 - var))
    col = mix('MULTIPLY', 1.0, col, warm)
    gr = math_('ADD', math_('MULTIPLY', math_('SUBTRACT', ng.outputs['Fac'], 0.5), grain * 2), 1.0)
    if weave:      # грубое плетение: нити основы и утка
        wv = math_('SUBTRACT', math_('ADD', nz(250, (1, 1, 0.12)), nz(250, (0.12, 0.12, 1))), 1.0)
        gr = math_('ADD', gr, math_('MULTIPLY', wv, weave))
    vm = N('ShaderNodeVectorMath', operation='SCALE'); L(col, vm.inputs[0]); L(gr, vm.inputs['Scale']); col = vm.outputs[0]
    # оттенок света (тёплый огонёк над ладонью, холодный контур)
    inv = math_('DIVIDE', 1.0, math_('MAXIMUM', bw.outputs[0], 0.04))
    ch = N('ShaderNodeVectorMath', operation='SCALE'); L(s2r.outputs[0], ch.inputs[0]); L(inv, ch.inputs['Scale'])
    col = mix('MULTIPLY', 1.0, col, mix('MIX', tint, (1, 1, 1), ch.outputs[0]))
    if nail:
        vc = N('ShaderNodeVertexColor', layer_name='nail')
        col = mix('MIX', math_('MULTIPLY', vc.outputs['Color'], 0.55), col, mix('MULTIPLY', 1.0, col, (1.12, 1.02, 1.0)))
    geo = N('ShaderNodeNewGeometry')
    col = mix('MIX', geo.outputs['Backfacing'], col, mix('MULTIPLY', 1.0, col, (0.42, 0.40, 0.40)))
    em = N('ShaderNodeEmission'); L(col, em.inputs[0])
    out = N('ShaderNodeOutputMaterial'); L(em.outputs[0], out.inputs[0])
    return m

CLOTH = toon_mat('wool', [(0.0, '#17120f'), (0.10, '#211b17'), (0.18, '#2a2420'), (0.31, '#342c26'),
                          (0.40, '#40372f'), (0.56, '#4a4038'), (0.68, '#574c41'), (0.92, '#6a5d4f')], brush=0.26, var=0.14, weave=0.55, folds=0.34)
SKIN = toon_mat('skin', [(0.0, '#7d5a4b'), (0.10, '#97705d'), (0.18, '#b68b74'), (0.32, '#c9a188'),
                         (0.40, '#d9b59b'), (0.56, '#e2c3a8'), (0.70, '#ecd2ba'), (0.95, '#f6e3cf')],
                grain=0.02, brush=0.10, var=0.04, tint=0.5, nail=True, streak=(1, 1, 1))
VOID = bpy.data.materials.new('void'); VOID.use_nodes = True
_nt = VOID.node_tree; _nt.nodes.clear()
_e = _nt.nodes.new('ShaderNodeEmission'); _e.inputs[0].default_value = (0, 0, 0, 1); _e.inputs[1].default_value = 0.0
_o = _nt.nodes.new('ShaderNodeOutputMaterial'); _nt.links.new(_e.outputs[0], _o.inputs[0])

# ───────────────────────── ряса: лофт по вертикали ─────────────────────────
def robe_a(z): return curve(z, [(0.15, 0.285), (0.63, 0.252), (0.87, 0.232), (1.02, 0.218), (1.25, 0.203), (1.40, 0.198), (1.50, 0.185), (1.57, 0.10)][::1])
def robe_b(z): return curve(z, [(0.15, 0.255), (0.63, 0.228), (1.29, 0.175), (1.50, 0.125), (1.57, 0.08)])
PANEL_HW = lambda z: 0.118 + 0.012 * (1.3 - z)
def robe_r(th, z):
    c, s = cos(th), sin(th)
    r = sup(c, s, robe_a(z), robe_b(z), 2.4)
    amp = 0.004 + 0.018 * sstep(1.30, 0.45, z)
    f = 0.6 * sin(9 * th + 0.5 + 0.8 * sin(z * 3.0)) + 0.4 * sin(14 * th + 2.1 + 0.5 * z) + 0.5 * sin(5 * th + 4.0 + z)
    if s < 0: amp *= lerp(0.45, 1.0, sstep(0.10, 0.20, abs(r * c)))      # центральная планка ровнее
    return r + amp * f
def robe_pt(th, z, off=0.0):
    r = robe_r(th, z) + off
    return Vector((r * cos(th), r * sin(th), z))

def build_robe():
    NZ, NT = 64, 120
    zs = [curve(i / NZ, [(0, 1.57), (0.08, 1.50), (1.0, 0.15)]) for i in range(NZ + 1)]
    bm = bmesh.new()
    add_loft(bm, [[robe_pt(2 * pi * j / NT, z) for j in range(NT)] for z in zs], cap0=True)
    robe = finish(bm, 'robe', CLOTH, sub=1, lump=0.003)
    # планка спереди: полоса по той же поверхности, вынесена на 7 мм; её края рисует Freestyle (border)
    bm = bmesh.new(); rows = []
    pz = [lerp(1.33, 0.15, i / 44) for i in range(45)]
    for z in pz:
        def edge(sign):
            lo, hi = (-pi / 2, -0.15) if sign > 0 else (-pi + 0.15, -pi / 2)
            for _ in range(30):
                mid = (lo + hi) / 2
                if robe_r(mid, z) * cos(mid) < sign * PANEL_HW(z): lo = mid
                else: hi = mid
            return (lo + hi) / 2
        t0, t1 = edge(-1), edge(1)
        rows.append([robe_pt(lerp(t0, t1, k / 20), z, 0.008) for k in range(21)])
    add_loft(bm, rows, closed=False, inner=Vector((0, 0.3, 0.8)))
    panel = finish(bm, 'panel', CLOTH, sub=1)
    return robe, panel

# ───────────────────────── пелерина: лофт от горловины к подолу ─────────────────────────
def capelet_pt(th, t):
    c, s = cos(th), sin(th)
    ws = (c * c) ** 0.8; front = s < 0
    rn = sup(c, s, 0.115, 0.085 if front else 0.095, 2.0)
    rh = sup(c, s, 0.372, 0.240 if front else 0.235, 2.15)
    zh = lerp(1.235 if front else 1.26, 1.335, ws)
    # профиль: на плече — круглый купол, спереди/сзади — пологий выпуклый скат
    q = pi / 2 * t
    fr = lerp(1 - (1 - t) ** 1.6, 0.25 * t + 0.75 * sin(q), ws)
    zf = lerp(t, 0.25 * t + 0.75 * (1 - cos(q)), ws)
    r = lerp(rn, rh, fr); z = 1.61 - (1.61 - zh) * zf
    # провисающие складки-«качели» между плечами
    pf = atan2(c, -s) if front else atan2(c, s)
    env = abs(s) ** 1.2 * sin(pi * clamp(t)) ** 0.7
    ph = 2 * pi * 2.7 * (t + 0.30 * pf * pf + (0.10 if front else -0.06) * pf) + 0.6
    sw = sin(ph) + 0.35 * sin(2 * ph + 1.0)                      # несимметричная волна: острый гребень, пологий скат
    d = (0.019 if front else 0.010) * sw * env
    # фестоны по подолу (на плечах сильнее)
    d += (0.012 * sin(9 * th + 0.7) + 0.006 * sin(17 * th + 2.0)) * t ** 3 * (0.25 + 0.75 * ws)
    z += 0.005 * cos(9 * th + 0.7) * t ** 3 * (0.25 + 0.75 * ws) - 0.3 * d * (1 - t)
    r += d
    return Vector((r * c, r * s - 0.01 * (1 - t), z))

def build_capelet():
    NT, NR = 144, 34
    bm = bmesh.new()
    vr = add_loft(bm, [[capelet_pt(2 * pi * j / NT, i / NR) for j in range(NT)] for i in range(NR + 1)])
    marks = [(vr[-3][j], vr[-3][(j + 1) % NT]) for j in range(NT)]      # строчка подгиба
    return finish(bm, 'capelet', CLOTH, marks=marks, sub=1, lump=0.003)

# ───────────────────────── капюшон: кольца вокруг оси «вперёд-назад» ─────────────────────────
HX0, HZ0, HYB = -0.004, 1.70, 0.12
def hood_O(phi):
    c, s = cos(phi), sin(phi)
    return sup(c, s, 0.088, 0.165 if s > 0 else 0.176, 1.6 + (0.2 if s > 0 else 0.45) * s)
def hood_S(phi):
    c, s = cos(phi), sin(phi)
    r = sup(c, s, 0.165, 0.25, 2.0) if s >= 0 else sup(c, s, 0.165, 0.19, 2.2)
    return r + 0.016 * gauss(phi, pi / 2, radians(11))
def hood_yb(z):
    d = max(1.86 - z, -0.03); return -0.24 + 0.15 * d + 0.42 * d * d

def build_hood():
    NP, NW, WM = 112, 40, 0.55
    phis = [-pi / 2 + 2 * pi * j / NP for j in range(NP)]
    def pt(phi, r, y, shear=1.0):
        zl = r * sin(phi)
        x = HX0 + r * cos(phi) + 0.022 * sstep(0.10, 0.26, zl) * shear
        return Vector((x, y, HZ0 + zl))
    rings = []
    # отворот кромки: внутренняя полоса → губа → наружу
    for dr, dy in ((0.006, 0.020), (0.014, 0.006), (0.022, 0.0), (0.030, -0.003), (0.036, 0.006)):
        rings.append([pt(p, hood_O(p) + dr, hood_yb(HZ0 + hood_O(p) * sin(p)) + dy, 0.3) for p in phis])
    for i in range(1, NW):
        w = i / NW; ring = []
        for p in phis:
            o, S = hood_O(p) + 0.036, hood_S(p)
            top = max(0.0, sin(p)) ** 2
            if w < WM:
                x = w / WM; e = lerp(sin(pi / 2 * x) ** 0.85, x ** 1.15, top); r = lerp(o, S, e)
            else:
                x = (w - WM) / (1 - WM); r = S * max(1 - x * x, 0.0) ** 0.5
            # мягкие складки-лучи от проёма по бокам и шов-гребень сзади
            r *= 1 + 0.010 * sin(7 * p + 0.6) * sin(pi * w) * (1 - top) + 0.006 * sin(3 * p + 2.0) * sin(pi * w)
            y = lerp(hood_yb(HZ0 + hood_O(p) * sin(p)) + 0.006, HYB, w)
            ring.append(pt(p, r, y, lerp(0.3, 1.0, sstep(0.0, 0.3, w))))
        rings.append(ring)
    bm = bmesh.new()
    add_loft(bm, rings, cap1=True)
    hood = finish(bm, 'hood', CLOTH, sub=1, lump=0.0025)
    # пустота: чёрная чаша сразу за внутренней полосой
    bm = bmesh.new(); vr = []
    for k, dr, dy in ((1.0, 0.010, 0.012), (1.0, 0.004, 0.022)):      # плоская заглушка сразу за кромкой: за ней ничего не видно
        vr.append([pt(p, hood_O(p) * k + dr, hood_yb(HZ0 + hood_O(p) * sin(p)) + dy, 0.3) for p in phis])
    add_loft(bm, vr, cap1=True)
    void = finish(bm, 'void', VOID)
    return hood, void

# ───────────────────────── рукава: труба-колокол вдоль руки ─────────────────────────
DOWN = Vector((0, 0, -1))
def sweep_rings(path, B0, shape, n=72, grav=None):
    m = len(path)
    T = [(path[min(i + 1, m - 1)] - path[max(i - 1, 0)]).normalized() for i in range(m)]
    B = (B0 - T[0] * B0.dot(T[0])).normalized(); rings = []
    for i in range(m):
        if i > 0:
            B = T[i - 1].rotation_difference(T[i]) @ B
            B = (B - T[i] * B.dot(T[i])).normalized()
        S = T[i].cross(B); t = i / (m - 1); ring = []
        Be = B
        if grav:      # ткань со стороны «мешка» тянет вниз, а не вбок
            Be = B * (1 - 0.7 * grav(t)) + DOWN * (grav(t) * (1 - max(0.0, B.dot(DOWN))))
        for j in range(n):
            side, up, along = shape(t, 2 * pi * j / n, j, i, m)
            ring.append(path[i] + S * side - (B if up > 0 else Be) * up + T[i] * along)
        rings.append(ring)
    return rings

# поза: правая рука фигуры (−X) поднята, левая (+X) висит
R_SHOULDER, R_ELBOW, R_WRIST = Vector((-0.225, 0.0, 1.47)), Vector((-0.276, -0.01, 1.165)), Vector((-0.135, -0.21, 1.105))
L_SHOULDER, L_WRIST = Vector((0.228, 0.0, 1.47)), Vector((0.334, -0.085, 0.852))
R_ARM = (R_WRIST - R_ELBOW).normalized()
L_ARM = Vector((0.04, -0.06, -1.0)).normalized()

def build_sleeves():
    n = 72
    # ── поднятая рука: спина плеча рукава становится свисающим «мешком» под предплечьем
    ctrl = [R_SHOULDER, (-0.255, 0.012, 1.34), (-0.280, 0.014, 1.235), (-0.280, -0.002, 1.180),
            R_ELBOW.lerp(R_WRIST, 0.42) + Vector((0, 0, -0.004)), R_ELBOW.lerp(R_WRIST, 0.84)]
    path = resample(spline(ctrl), 74)
    jag = [random.uniform(-1, 1) for _ in range(n)]
    jag = [0.55 * jag[j] + 0.45 * jag[(j * 5 + 2) % n] for j in range(n)]
    for j in (7, 22, 23, 31, 40, 41, 52): jag[j] += 1.6               # лоскуты подлиннее
    def shapeR(t, al, j, i, m):
        ca, sa = cos(al), sin(al)
        rs = curve(t, [(0, 0.082), (0.45, 0.084), (0.62, 0.080), (1, 0.066)])
        rt = curve(t, [(0, 0.090), (0.40, 0.080), (0.56, 0.052), (1, 0.046)])
        rb = curve(t, [(0, 0.085), (0.38, 0.100), (0.50, 0.150), (0.60, 0.250), (1, 0.290)])
        k0 = lerp(0.55, 1.0, sstep(0.0, 0.2, t))      # плечо рукава прячется под пелериной
        rs *= k0; rt *= k0; rb *= k0
        up = rt * ca if ca > 0 else rb * ca
        hang = sstep(0.0, 1.0, -ca)
        side = rs * sa * (1 - 0.42 * hang * sstep(0.42, 0.66, t))
        # складки: гофра свисающего полотна + морщины в сгибе локтя
        fold = 0.010 * sin(2 * pi * (4.5 * t + 0.9 * ca) + 0.8) * hang * sstep(0.40, 0.62, t) * (1 - 0.5 * sstep(0.9, 1.0, t))
        fold += 0.007 * sin(2 * pi * 9 * t) * gauss(t, 0.54, 0.09) * max(ca, 0)
        side += fold * (1 if sa >= 0 else -1)
        up += 0.5 * fold * ca
        along = -0.03 * hang * t ** 4
        if i >= m - 3: along += (0.016, 0.008, 0.003)[m - 1 - i] * jag[j] * (0.45 + 0.55 * hang)   # рваный край
        return side, up, along
    Bf = Vector((-R_ARM.x, -R_ARM.y, 0)).normalized()
    ringsR = sweep_rings(path, Bf, shapeR, n, grav=lambda t: curve(t, [(0, 0.0), (0.2, 0.3), (0.42, 0.85), (0.6, 0.85), (1, 0.0)]))
    bm = bmesh.new(); vr = add_loft(bm, ringsR, cap0=True)
    hem = [(vr[-1][j], vr[-1][(j + 1) % n]) for j in range(n)] + [(vr[-2][j], vr[-2][(j + 1) % n]) for j in range(n)]
    sleeveR = finish(bm, 'sleeveR', CLOTH, sub=1, lump=0.003, creases=hem)
    # ── висящая рука: рука у переднего края широкого колокола, сзади подол длиннее
    ctrl = [L_SHOULDER, (0.296, -0.03, 1.245), (0.320, -0.062, 1.014), L_WRIST + Vector((-0.003, 0.0, 0.03))]
    path = resample(spline(ctrl), 60)
    def shapeL(t, al, j, i, m):
        ca, sa = cos(al), sin(al)
        rs = curve(t, [(0, 0.070), (0.40, 0.070), (0.75, 0.084), (1, 0.090)])
        rt = curve(t, [(0, 0.080), (0.5, 0.070), (1, 0.062)])
        rb = curve(t, [(0, 0.080), (0.5, 0.130), (1, 0.185)])
        k = lerp(0.55, 1.0, sstep(0.0, 0.2, t)) + 0.045 * sin(5 * al + 1.0) * sstep(0.1, 0.6, t) + 0.025 * sin(8 * al + 3.0) * sstep(0.3, 0.9, t)
        k += 0.03 * sin(2 * pi * 8 * t) * gauss(t, 0.5, 0.12) * max(ca, 0)
        up = (rt * ca if ca > 0 else rb * ca) * k
        return rs * sa * k, up, t * t * (0.050 * (-ca) + 0.020 * sa)
    ringsL = sweep_rings(path, Vector((0, 1, 0)), shapeL, n)
    bm = bmesh.new(); vr = add_loft(bm, ringsL, cap0=True)
    marks = [(vr[-4][j], vr[-4][(j + 1) % n]) for j in range(n)]          # строчка подгиба
    sleeveL = finish(bm, 'sleeveL', CLOTH, marks=marks, sub=1, lump=0.003)
    return sleeveR, sleeveL

# ───────────────────────── кисти ─────────────────────────
FINGERS = {  # имя: (v пясти, длины фаланг, радиус у основания)
    'index': (0.0270, (0.044, 0.026, 0.021), 0.0084),
    'middle': (0.0085, (0.048, 0.030, 0.022), 0.0086),
    'ring': (-0.0095, (0.045, 0.028, 0.021), 0.0081),
    'pinky': (-0.0270, (0.035, 0.020, 0.019), 0.0072),
}
def knuckle_u(v): return 0.101 - 10.0 * (v - 0.008) ** 2

def finger_shell(bm, W, org, d0, flex, lens, angs, rfun, seg=20, start=-0.014, nail=True, flat=0.90):
    """Палец: ось гнётся в суставах (углы angs к ладони), сечение — эллипс с утолщениями суставов и подушечками."""
    d0 = d0.normalized(); flex = (flex - d0 * flex.dot(d0)).normalized(); lat = d0.cross(flex)
    L = sum(lens); joints = (0.0, lens[0], lens[0] + lens[1]); mids = (lens[0] / 2, lens[0] + lens[1] / 2, L - lens[2] * 0.45)
    ds = 0.0012; s = start; p = org + d0 * start; rings = []; info = []
    tipl = rfun(L) * 1.25
    while True:
        A = sum(radians(a) * sstep(jn - 0.008, jn + 0.008, s) for a, jn in zip(angs, joints))
        d = d0 * cos(A) + flex * sin(A); nrm = flex * cos(A) - d0 * sin(A)
        a = rfun(s)
        kn = sum(g * gauss(s, jn, 0.0055) for g, jn in zip((0.02, 0.075, 0.055), joints))
        pad = sum(g * gauss(s, mm, 0.008) for g, mm in zip((0.10, 0.10, 0.14), mids))
        x = (s - (L - tipl)) / tipl; k = 1.0 if x <= 0 else max(1 - x * x, 0.0) ** 0.5
        aw, bd, bp = a * (1 + kn) * k, a * flat * (1 + 1.3 * kn) * k, a * flat * (1 + pad - 0.5 * kn) * k
        ring = []
        for j in range(seg):
            b = 2 * pi * j / seg; cb, sb = cos(b), sin(b)
            ring.append(W(p + lat * aw * cb - nrm * ((bd if sb > 0 else bp) * sb)))
        rings.append(ring); info.append(s)
        if x >= 0.985: break
        step = ds if x < 0.6 else ds * 0.4
        s += step; p = p + d * step
    vr = add_loft(bm, rings, cap1=True)
    marks = []
    if nail:   # ноготь: маска цветом + контур тушью
        col = bm.loops.layers.color.verify()
        s0, s1 = L - lens[2] * 0.60, L - tipl * 0.30
        js = [j for j in range(seg) if sin(2 * pi * j / seg) > 0.52]
        ii = [i for i, s_ in enumerate(info) if s0 <= s_ <= s1]
        if ii and js:
            nv = {vr[i][j] for i in ii for j in js}
            for v in nv:
                for l in v.link_loops:
                    if all(vv in nv for vv in l.face.verts): l[col] = (1, 1, 1, 1)
            j0, j1 = min(js), max(js)
            for i in ii[:-1]:
                marks += [(vr[i][j0], vr[i + 1][j0]), (vr[i][j1], vr[i + 1][j1])]
            marks += [(vr[ii[0]][j], vr[ii[0]][j + 1]) for j in range(j0, j1)]
    return marks

def build_hand(name, wrist, f, n, right, pose, arm_dir):
    """Локальные оси кисти: u — к пальцам, v — к большому пальцу, w — к тыльной стороне."""
    U = f.normalized(); Nn = (n - U * n.dot(U)).normalized(); Wd = -Nn
    Vt = U.cross(Nn) if right else Nn.cross(U)
    def W(l): return wrist + U * l.x + Vt * l.y + Wd * l.z
    bm = bmesh.new(); col = bm.loops.layers.color.verify(); marks = []
    # ── ладонь: лофт от запястья к дуге пястных суставов (+ перепонка 12 мм)
    NF, NB = 30, 36; rings = []
    for i in range(NF + 1):
        fr = i / NF; ring = []
        hv = curve(fr, [(0, 0.0265), (0.25, 0.034), (0.55, 0.0385), (1, 0.0385)])
        hd = curve(fr, [(0, 0.0165), (0.4, 0.0135), (0.85, 0.0100), (1, 0.0085)])
        hp = curve(fr, [(0, 0.0165), (0.4, 0.0150), (0.85, 0.0110), (1, 0.0085)])
        edge = 1.0 if fr < 0.86 else max(1 - ((fr - 0.86) / 0.14) ** 2, 0.0) ** 0.5
        cv = curve(fr, [(0, 0.0), (0.5, 0.001), (1, 0.0)])
        e0 = 1.0 if fr > 0.14 else 0.4 + 0.6 * max(1 - ((0.14 - fr) / 0.14) ** 2, 0.0) ** 0.5   # начало ладони утоплено в запястье
        hv *= e0; edge *= e0
        for j in range(NB):
            b = 2 * pi * j / NB; cb, sb = cos(b), sin(b)
            v = cv + hv * (1 if cb >= 0 else -1) * abs(cb) ** (2 / 2.7)
            if sb >= 0:
                w = hd * abs(sb) ** (2 / 2.7)
                w += 0.0028 * sum(gauss(v, FINGERS[k][0], 0.0065) for k in FINGERS) * gauss(fr, 0.84, 0.07)   # костяшки
                w += 0.0012 * sum(gauss(v, FINGERS[k][0], 0.004) for k in FINGERS) * sstep(0.25, 0.6, fr) * sstep(0.9, 0.7, fr)  # сухожилия
            else:
                w = -hp * abs(sb) ** (2 / 2.7)
                w -= 0.0075 * gauss(v, 0.022, 0.015) * gauss(fr, 0.30, 0.24)      # тенар
                w -= 0.0040 * gauss(v, -0.026, 0.013) * gauss(fr, 0.33, 0.30)     # гипотенар
                w -= 0.0022 * gauss(fr, 0.80, 0.09) * (1 - 0.5 * gauss(v, 0.0, 0.01))   # подушечки под пальцами
                w += 0.0030 * gauss(v, 0.002, 0.016) * gauss(fr, 0.50, 0.20)      # впадина ладони
            u = -0.016 + fr * (knuckle_u(v) + 0.012 + 0.016)
            ring.append(W(Vector((u, v, w * edge))))
        rings.append(ring)
    vr = add_loft(bm, rings, cap0=True, cap1=True)
    # ── пальцы
    for k, (v0, lens, r0) in FINGERS.items():
        sp, angs = pose[k]
        org = Vector((knuckle_u(v0), v0, 0.0008))
        d0 = Vector((cos(radians(sp)), sin(radians(sp)), 0))
        Lf = sum(lens)
        marks += finger_shell(bm, W, org, d0, Vector((0, 0, -1)), lens, angs,
                              lambda s, r0=r0, Lf=Lf: r0 * (1 - 0.20 * clamp(s / Lf)))
    # ── большой палец: толстая пясть (тенар) → две фаланги
    td, tflex, tang = pose['thumb']
    tl = (0.044, 0.032, 0.027)
    tr = lambda s: curve(s, [(-0.02, 0.0140), (0.0, 0.0150), (0.022, 0.0142), (0.044, 0.0106), (0.062, 0.0092), (0.076, 0.0094), (0.103, 0.0082)])
    marks += finger_shell(bm, W, Vector((0.010, 0.020, -0.006)), Vector(td), Vector(tflex), tl, tang, tr, seg=22, start=-0.010, flat=0.86)
    # ── запястье и предплечье (уходит в рукав)
    A = arm_dir.normalized(); Vp = (Vt - A * Vt.dot(A)).normalized(); Wp = A.cross(Vp)
    if Wp.dot(Wd) < 0: Wp = -Wp
    rings = []
    for i in range(27):
        back = lerp(-0.022, 0.21, i / 26)
        k = max(1 - (back / 0.024) ** 2, 0.04) ** 0.5 if back < 0 else 1.0
        hv = k * curve(back, [(-0.012, 0.0262), (0.02, 0.0255), (0.08, 0.030), (0.21, 0.038)])
        hw = k * curve(back, [(-0.012, 0.0165), (0.02, 0.0175), (0.08, 0.024), (0.21, 0.032)])
        c = wrist - A * back
        rings.append([c + Vp * hv * cos(b) + Wp * hw * sin(b) for b in (2 * pi * j / 24 for j in range(24))])
    add_loft(bm, rings, cap0=True, cap1=True)
    return finish(bm, name, SKIN, marks=marks)

def build_hands():
    # поднятая (правая): раскрыта, ладонь вверх и чуть к зрителю, пальцы с лёгким естественным изгибом
    fR = Vector((0.92, -0.38, 0.10)).normalized()
    nR = Vector((0.0, -0.45, 1.0))
    def thumb(a, e, bend):
        a, e = radians(a), radians(e)
        return ((cos(a) * cos(e), sin(a) * cos(e), -sin(e)), (0.25, -0.70, -0.66), bend)
    poseR = {'index': (9, (6, 14, 9)), 'middle': (2, (9, 17, 10)), 'ring': (-5, (12, 20, 11)), 'pinky': (-14, (15, 23, 12)),
             'thumb': thumb(24, 34, (0, 8, 10))}
    handR = build_hand('handR', R_WRIST, fR, nR, True, poseR, R_ARM)
    # висящая (левая): тыльной стороной к зрителю, расслабленный изгиб, нарастающий к мизинцу
    fL = Vector((-0.03, -0.10, -1.0)).normalized()
    nL = Vector((-0.50, 0.86, 0.0))
    poseL = {'index': (6, (18, 28, 16)), 'middle': (0.5, (27, 38, 20)), 'ring': (-4, (34, 44, 24)), 'pinky': (-10, (40, 50, 26)),
             'thumb': thumb(24, 24, (0, 12, 20))}
    handL = build_hand('handL', L_WRIST, fL, nL, False, poseL, L_ARM)
    palm = R_WRIST + fR * 0.075 + nR.normalized() * 0.075
    return handR, handL, palm, fR

# ───────────────────────── сборка сцены ─────────────────────────
build_robe(); build_capelet(); build_hood(); build_sleeves()
handR, handL, PALM, HAND_U = build_hands()

def sun(name, to_light, color, strength, angle=20, shadow=True):
    l = bpy.data.lights.new(name, 'SUN'); l.color = color; l.energy = strength; l.angle = radians(angle)
    l.use_shadow = shadow; l.use_contact_shadow = shadow; l.shadow_cascade_max_distance = 8.0; l.shadow_soft_size = 0.2
    ob = bpy.data.objects.new(name, l); sc.collection.objects.link(ob)
    ob.rotation_euler = (-Vector(to_light)).to_track_quat('-Z', 'Y').to_euler(); return ob
sun('key', (-0.55, -0.70, 0.62), (1.0, 0.90, 0.76), 1.15, 24)
sun('fill', (0.85, -0.50, 0.10), (0.62, 0.74, 1.0), 0.22, 60, shadow=False)
sun('rim', (0.65, 0.70, 0.45), (0.75, 0.85, 1.0), 0.55, 30)
pl = bpy.data.lights.new('ember', 'POINT'); pl.color = (1.0, 0.60, 0.28); pl.energy = 0.55; pl.shadow_soft_size = 0.02
pl.use_contact_shadow = True
po = bpy.data.objects.new('ember', pl); sc.collection.objects.link(po); po.location = PALM
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.50, 0.48, 0.47, 1); bg.inputs['Strength'].default_value = 0.26

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36.0; cam.clip_start = 0.1; cam.clip_end = 50
def set_cam(target, az, dist, cam_z, frame_h):
    t = Vector(target); a = radians(az)
    co.location = (t.x + dist * sin(a), t.y - dist * cos(a), cam_z)
    d = t - co.location
    co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.lens = 36.0 * d.length / frame_h
HC = R_WRIST + HAND_U * 0.06
CAMS = {   # кадр: от макушки капюшона до середины бедра, опущенная кисть целиком
    'front': ((0.0, 0.0, 1.315), 0, 5.2, 1.42, 1.39),
    'hand': ((HC.x, HC.y, HC.z - 0.03), -8, 3.0, 1.45, 0.56),
}

sc.render.engine = 'BLENDER_EEVEE'
ee = sc.eevee
ee.taa_render_samples = 48; ee.use_gtao = True; ee.gtao_distance = 0.25; ee.gtao_factor = 1.3
ee.use_soft_shadows = True; ee.shadow_cube_size = '1024'; ee.shadow_cascade_size = '2048'; ee.light_threshold = 0.002
sc.render.film_transparent = True
sc.render.resolution_x = PX; sc.render.resolution_y = PX * 4 // 3; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'

# тушь: Freestyle — силуэт, свободные края, отмеченные рёбра
sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 1.0
vl = sc.view_layers[0]; vl.use_freestyle = True
fs = vl.freestyle_settings; fs.use_smoothness = True; fs.crease_angle = radians(125)
for _l in list(fs.linesets): fs.linesets.remove(_l)
ls = fs.linesets.new('ink')
ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True; ls.select_edge_mark = True
ls.select_contour = False; ls.select_external_contour = False
st = ls.linestyle or bpy.data.linestyles.new('ink'); ls.linestyle = st; st.color = hx('#120d0a'); st.thickness = 3.5 * PX / 900; st.thickness_position = 'CENTER'
st.caps = 'ROUND'; st.use_chaining = True
tm = st.thickness_modifiers.new('taper', 'ALONG_STROKE'); tm.mapping = 'CURVE'; tm.blend = 'MULTIPLY'
cv = tm.curve.curves[0]; cv.points[0].location = (0.0, 0.35); cv.points[1].location = (1.0, 0.45); cv.points.new(0.25, 1.0); cv.points.new(0.75, 1.0)
tm.curve.update()

# ───────────────────────── петля покоя: одно гладкое поле смещений на все детали ─────────────────────────
OBS = [(o, np.array([v.co[:] for v in o.data.vertices], dtype=np.float64)) for o in sc.objects if o.type == 'MESH']
def sst(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def pose(ph):
    """ph = 2π·кадр/N; всё — синусы одного периода, поэтому петля бесшовная"""
    br, sw, sl, fl, fg = sin(ph), sin(ph - 0.9), sin(ph - 1.5), sin(ph - 0.6), sin(ph - 1.7)
    for o, B in OBS:
        P = B.copy(); x, y, z = B[:, 0], B[:, 1], B[:, 2]
        wz = np.exp(-((z - 1.36) / 0.22) ** 2)                      # дыхание: грудь и пелерина
        P[:, 0] *= 1 + 0.011 * br * wz; P[:, 1] *= 1 + 0.018 * br * wz
        P[:, 2] += 0.0035 * br * sst(1.05, 1.45, z)
        wh = sst(1.50, 1.86, z)                                     # капюшон чуть клонится
        P[:, 0] += 0.0035 * sw * wh; P[:, 1] += 0.002 * sw * wh
        ws = sst(0.16, 0.26, np.abs(x)) * sst(1.40, 0.95, z)        # рукава покачиваются
        P[:, 0] += 0.0035 * sl * ws * np.sign(x); P[:, 1] += 0.004 * sin(ph - 2.2) * ws
        if o.name in ('handR', 'sleeveR'):                          # ладонь плывёт вверх-вниз, пальцы едва шевелятся
            d = np.sqrt(((B - np.array(HC)) ** 2).sum(1))
            P[:, 2] += 0.0045 * fl * sst(0.34, 0.13, d)
            if o.name == 'handR':
                u = (B - np.array(R_WRIST)) @ np.array(HAND_U)
                P[:, 2] += 0.0035 * fg * sst(0.085, 0.19, u) ** 1.5
        o.data.vertices.foreach_set('co', P.ravel()); o.data.update()
    po.location = (PALM.x, PALM.y, PALM.z + 0.0045 * fl)

def render(path):
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('RENDERED', path)
    if os.environ.get('ORACLE_PREVIEW'):      # отладка: тот же кадр на сером фоне, как у референсов
        im = bpy.data.images.load(path); wI, hI = im.size
        a = np.empty(wI * hI * 4, dtype=np.float32); im.pixels.foreach_get(a); a = a.reshape(-1, 4)
        g = 0.56; a[:, :3] = a[:, :3] * a[:, 3:4] + g * (1 - a[:, 3:4]); a[:, 3] = 1.0
        o = bpy.data.images.new('prev', wI, hI); o.pixels.foreach_set(a.ravel())
        o.filepath_raw = os.path.join(os.path.dirname(path), 'prev_' + os.path.basename(path)); o.file_format = 'PNG'; o.save()

import time
if STILL:
    pose(0.0)
    for v in ('front', 'hand'):
        set_cam(*CAMS[v]); render(os.path.join(OUT, v + '.png'))
else:
    set_cam(*CAMS['front'])
    only = [int(k) for k in os.environ['ORACLE_ONLY'].split(',')] if os.environ.get('ORACLE_ONLY') else range(1, NFR + 1)
    t0 = time.time()
    for f in only:
        pose(2 * pi * f / NFR)
        render(os.path.join(OUT, 'oracle-%02d.png' % f))
    print('SEC_PER_FRAME %.2f' % ((time.time() - t0) / len(only)))
