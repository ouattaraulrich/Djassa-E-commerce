"""Boîte à outils : matériaux, textures et géométrie de base. Avant = -Y, sol = z 0, objets d'environ 2 unités."""
import bpy, os, math
import numpy as np
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'out', 'tex')
os.makedirs(TEX, exist_ok=True)


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


# ---------- textures (toutes répétables) ----------
def save_img(name, rgb, data=False):
    img = bpy.data.images.get(name)
    if img: return img
    h, w, _ = rgb.shape
    img = bpy.data.images.new(name, w, h)
    if data: img.colorspace_settings.name = 'Non-Color'
    img.pixels.foreach_set(np.dstack([rgb, np.ones((h, w))]).astype(np.float32).ravel())
    img.filepath_raw = os.path.join(TEX, name + '.png'); img.file_format = 'PNG'; img.save(); img.pack()
    return img


def to_normal(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.dstack([-dx, -dy, np.ones_like(h)])
    return n / np.linalg.norm(n, axis=2, keepdims=True) * .5 + .5


def leather_tex(size=512, cells=34):
    rng = np.random.default_rng(3); j = rng.random((cells, cells, 2))
    yy, xx = np.mgrid[0:size, 0:size] / size * cells
    d = []
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            cy, cx = np.floor(yy).astype(int) + oy, np.floor(xx).astype(int) + ox
            p = j[cy % cells, cx % cells]
            d.append(np.hypot(cy + p[..., 0] - yy, cx + p[..., 1] - xx))
    d = np.sort(np.stack(d), 0)
    return save_img('leather', to_normal(np.clip((d[1] - d[0]) * 2.2, 0, 1) ** .6, 1.1), True)


def weave_tex(size=256, n=32):
    yy, xx = np.mgrid[0:size, 0:size] / size * n
    a = np.abs(np.sin(xx * np.pi)); b = np.abs(np.sin(yy * np.pi))
    over = (np.floor(xx) + np.floor(yy)) % 2
    return save_img('weave', to_normal(np.where(over, a ** .5, b ** .5), .9), True)


def plaid_tex(size=512):
    """Carreaux du grand cabas de marché, en niveaux clairs pour rester teintables."""
    t = np.arange(size) / size
    def bands(t):
        v = np.zeros_like(t)
        for c, w, k in ((.18, .11, .62), (.42, .035, .9), (.5, .035, .9), (.58, .035, .9), (.82, .11, .62)):
            v = np.maximum(v, (np.abs(t - c) < w) * k)
        return v
    a, b = bands(t)[None, :], bands(t)[:, None]
    v = 1 - .5 * a - .5 * b
    v = v * (.93 + .07 * ((np.arange(size)[None, :] // 4 + np.arange(size)[:, None] // 4) % 2))
    return save_img('plaid', np.dstack([v, v ** 1.15, v ** 1.1]))


def wood_tex(size=512):
    yy, xx = np.mgrid[0:size, 0:size] / size * 2 * np.pi
    r = np.sin(xx * 14 + 1.6 * np.sin(yy) + .7 * np.sin(2 * yy + xx)) * .5 + .5
    f = np.random.default_rng(5).random((1, size)).repeat(size, 0)
    v = .78 + .13 * r + .09 * f
    return save_img('wood', np.dstack([v, v * .96, v * .9]))


# ---------- matériaux ----------
def mat(name, color='#ffffff', rough=.5, metal=0., coat=0., normal=None, nstr=1., tex=None, trans=0., emit=0., alpha=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs
    i['Base Color'].default_value = lin(color); i['Roughness'].default_value = rough; i['Metallic'].default_value = metal
    i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .08
    i['Transmission Weight'].default_value = trans; i['Alpha'].default_value = alpha
    if alpha < 1: m.surface_render_method = 'BLENDED'
    if emit: i['Emission Color'].default_value = lin(color); i['Emission Strength'].default_value = emit
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = tex
        x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'
        x.inputs[0].default_value = 1; x.inputs[7].default_value = lin(color)
        nt.links.new(t.outputs[0], x.inputs[6]); nt.links.new(x.outputs[2], i['Base Color'])
    if normal:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = normal
        n = nt.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value = nstr
        nt.links.new(t.outputs[0], n.inputs[1]); nt.links.new(n.outputs[0], i['Normal'])
    return m


def tint(m, color):
    for n in m.node_tree.nodes:
        if n.type == 'MIX': n.inputs[7].default_value = lin(color); return
    next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = lin(color)


# ---------- géométrie ----------
def mesh(name, verts, faces, m, uvs=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.materials.append(m)
    if uvs is not None:
        l = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li, u in zip(p.loop_indices, uvs[p.index]): l.data[li].uv = u
    me.validate(); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth()
    return o


def rings(name, R, m, uvscale=1., closed=False, caps=True, smooth_angle=None):
    """Peau tendue sur une suite d'anneaux de points (liste de tableaux N x 3)."""
    R = [np.asarray(r, float) for r in R]; n = len(R[0]); k = len(R)
    faces, uvs = [], []
    per = np.r_[0, np.cumsum(np.linalg.norm(np.roll(R[k // 2], -1, 0) - R[k // 2], axis=1))]
    per = per * max(1, round(per[-1] * uvscale)) / per[-1]
    hs = np.r_[0, np.cumsum([np.linalg.norm(R[(i + 1) % k] - R[i], axis=1).max() for i in range(k)])] * uvscale
    for i in range(k if closed else k - 1):
        a, b = i * n, ((i + 1) % k) * n
        for j in range(n):
            q = (j + 1) % n
            faces.append((a + j, a + q, b + q, b + j))
            uvs.append(((per[j], hs[i]), (per[j + 1], hs[i]), (per[j + 1], hs[i + 1]), (per[j], hs[i + 1])))
    if caps and not closed:
        for s in (0, k - 1):
            faces.append(tuple(range(s * n, s * n + n))); uvs.append([(p[0] * uvscale, p[1] * uvscale) for p in R[s]])
    o = mesh(name, np.vstack(R), faces, m, uvs)
    if smooth_angle: sharp(o, smooth_angle)
    return o


def sharp(o, deg=35):
    me = o.data; ang = math.radians(deg)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me)
    for e in bm.edges: e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > ang)
    bm.to_mesh(me); bm.free(); return o


def sup(a, b, e=2., n=64):
    t = np.arange(n) / n * 2 * np.pi; c, s = np.cos(t), np.sin(t)
    return np.c_[a * np.sign(c) * np.abs(c) ** (2 / e), b * np.sign(s) * np.abs(s) ** (2 / e)]


def loft(name, secs, m, n=96, uvscale=1., **k):
    """secs : (z, demi-largeur, demi-profondeur, exposant)."""
    return rings(name, [np.c_[sup(a, b, e, n), np.full(n, z)] for z, a, b, e in secs], m, uvscale, **k)


def rloft(name, h, a, b, e, r, m, z0=0., taper=None, n=96, steps=8, **k):
    """Volume aux arêtes arrondies de rayon r ; taper(t) module la section."""
    S = []
    f = taper or (lambda t: (1, 1))
    q = np.linspace(0, np.pi / 2, steps)
    zs = [(r * (1 - math.sin(x)), r * (1 - math.cos(x))) for x in q[::-1]]
    for z, i in zs: S.append((z, i))
    for t in np.linspace(0, 1, 14)[1:-1]: S.append((r + t * (h - 2 * r), 0))
    for z, i in zs[::-1]: S.append((h - z, i))
    out = []
    for z, i in S:
        fa, fb = f(z / h); out.append((z0 + z, a * fa - i, b * fb - i, e))
    return loft(name, out, m, n, **k)


def lathe(name, prof, m, n=96, uvscale=1., **k):
    """prof : (rayon, z)."""
    return loft(name, [(z, max(r, 1e-4), max(r, 1e-4), 2) for r, z in prof], m, n, uvscale, **k)


def smooth_path(P, n=60, closed=False):
    """Catmull-Rom."""
    P = np.asarray(P, float); k = len(P); out = []
    segs = k if closed else k - 1; per = max(2, n // segs)
    for i in range(segs):
        g = (lambda j: P[j % k]) if closed else (lambda j: P[min(max(j, 0), k - 1)])
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.arange(per) / per:
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return np.array(out)


def sweep(name, path, w, h, m, B=(1, 0, 0), e=2., n=20, closed=False, uvscale=1., **k):
    """Profil balayé le long d'un chemin plan ; w selon B, h perpendiculaire. w et h peuvent varier."""
    P = np.asarray(path, float); K = len(P); B = np.asarray(B, float) / np.linalg.norm(B)
    T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.cross(T, B); N /= np.linalg.norm(N, axis=1, keepdims=True)
    w = np.broadcast_to(w, K); h = np.broadcast_to(h, K); R = []
    for i in range(K):
        s = sup(w[i], h[i], e, n); R.append(P[i] + s[:, :1] * B + s[:, 1:] * N[i])
    return rings(name, R, m, uvscale, closed=closed, **k)


def tube(name, path, r, m, B=(0, 1, 0), **k): return sweep(name, path, r, r, m, B, **k)


def circle(r, n=64, axis='z', c=(0, 0, 0), ry=None):
    t = np.arange(n) / n * 2 * np.pi; a, b, z = r * np.cos(t), (ry or r) * np.sin(t), 0 * t
    return np.array({'z': [a, b, z], 'y': [a, z, b], 'x': [z, a, b]}[axis]).T + np.array(c)


def star_pts(R, r=None):
    r = r or R * .45; t = np.pi / 2 + np.arange(10) * np.pi / 5
    q = np.where(np.arange(10) % 2, r, R); return np.c_[q * np.cos(t), q * np.sin(t)]


def star(name, R, th, m, loc=(0, 0, 0), hole=.58, rot=0., bev=.012):
    """Étoile évidée du logo, dans le plan XZ, face à -Y."""
    o_, i_ = star_pts(R), star_pts(R) * hole; V = []
    for y in (-th / 2, th / 2):
        for s in (o_, i_): V += [(x, y, z) for x, z in s]
    F = []
    for j in range(10):
        q = (j + 1) % 10
        F += [(j, q, 10 + q, 10 + j), (20 + j, 30 + j, 30 + q, 20 + q), (j, 20 + j, 20 + q, q), (10 + j, 10 + q, 30 + q, 30 + j)]
    o = mesh(name, V, F, m, smooth=False); o.location = loc; o.rotation_euler = (0, rot, 0)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'
    return o


def put(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    if not hasattr(scale, '__len__'): scale = (scale,) * 3
    o.data.transform(Matrix.LocRotScale(Vector(loc), __import__('mathutils').Euler(rot), Vector(scale))); return o


def ball(name, r, loc, m, n=24, sc=(1, 1, 1)):
    t = np.linspace(-np.pi / 2, np.pi / 2, n // 2)
    return put(lathe(name, [(r * math.cos(a), r * math.sin(a)) for a in t], m, n), loc, (0, 0, 0), sc)


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.modifiers:
            o.data = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear()
        o.data.transform(o.matrix_basis); o.matrix_basis = Matrix()
        if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
    objs[0].name = name; return objs[0]
