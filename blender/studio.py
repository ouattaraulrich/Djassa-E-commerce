"""blender -b -P studio.py -- export|shots|scene <ids|all> [draft|final]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from products import CATALOG

args = sys.argv[sys.argv.index('--') + 1:]
MODE, IDS, DRAFT = args[0], args[1], (args[2:] or ['final'])[0] == 'draft'
OUT = os.path.join(HERE, 'out'); S = None


def reset():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
    S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True


def setup(w, h, samples):
    S.render.engine = 'BLENDER_EEVEE'; S.eevee.taa_render_samples = samples; S.eevee.use_raytracing = True
    k = .4 if DRAFT else 1
    S.render.resolution_x, S.render.resolution_y = int(w * k), int(h * k); S.render.use_persistent_data = True
    S.view_settings.view_transform = 'Khronos PBR Neutral'
    S.render.image_settings.file_format = 'WEBP'; S.render.image_settings.quality = 86


def world(color, s):
    b = S.world.node_tree.nodes['Background']; b.inputs[0].default_value = lin(color); b.inputs[1].default_value = s


def light(kind, loc, target, energy, size=1., color='#ffffff'):
    d = bpy.data.lights.new('l', kind); d.energy = energy; d.color = lin(color)[:3]
    if kind == 'SUN': d.angle = size
    elif kind == 'AREA': d.size = size
    else: d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o


def camera(loc, target, lens=85, fstop=None):
    d = bpy.data.cameras.new('c'); d.lens = lens; o = bpy.data.objects.new('c', d); S.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    if fstop: d.dof.use_dof = True; d.dof.focus_distance = (Vector(target) - Vector(loc)).length; d.dof.aperture_fstop = fstop
    return o


def cyclo(color, az=0, rough=.9):
    """Fond de studio courbe, tourné vers la caméra."""
    p = smooth_path([(0, -14, 0), (0, 1.5, 0), (0, 4.5, .35), (0, 7.2, 1.6), (0, 9.2, 4.2), (0, 10, 8), (0, 10.2, 20)], 160)
    V = [(x, q[1], q[2]) for q in p for x in (-30, 30)]
    o = mesh('cyclo', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(p) - 1)], mat('cyclo', color, rough))
    o.rotation_euler = (0, 0, az); return o


def block(size, loc, m, bev=.02):
    x, y, z = (s / 2 for s in size)
    o = mesh('blk', [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)],
             [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, smooth=False)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; o.location = (loc[0], loc[1], loc[2] + z); return o


def glow(c, k, e):
    """Halo sous le dôme de la lampe : l'ampoule est un volume plein, la lumière part donc d'autour d'elle."""
    for a in (.5, 2.6, 4.7): light('POINT', (c[0] + .45 * k * math.cos(a), c[1] + .45 * k * math.sin(a), c[2]), (0, 0, 0), e, .1, '#ffb867')


def render(name):
    S.render.filepath = os.path.join(OUT, 'draft' if DRAFT else 'final', name + '.webp'); bpy.ops.render.render(write_still=True); print('RENDERED', name, flush=True)


def export(i):
    reset(); fn, cols, *_ = CATALOG[i]; o = fn(cols[0])
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, i + '.glb'), use_selection=True, export_yup=True, export_image_format='WEBP')
    print('EXPORTED', i, len(o.data.polygons), flush=True)


def shots(i):
    reset(); fn, cols, bg, (az, el), (dx, dy, dz, dist) = CATALOG[i]; o = fn(cols[0]); setup(960, 1200, 16 if DRAFT else 64)
    main = next(m for m in o.data.materials if m.name.startswith('Main'))
    bb = np.array([v.co[:] for v in o.data.vertices]); lo, hi = bb.min(0), bb.max(0); ctr = (lo + hi) / 2; rad = np.linalg.norm(hi - lo) / 2
    A, E_ = math.radians(az), math.radians(el)
    dirv = np.array([math.sin(A) * math.cos(E_), -math.cos(A) * math.cos(E_), math.sin(E_)])
    cy = cyclo(bg, A); world('#ffffff', .45)
    R = Matrix.Rotation(A, 3, 'Z'); rot = lambda *p: R @ Vector(p)
    light('SUN', rot(5, -4.2, 6), (0, 0, 0), 3.1, .025, '#fff1de')            # soleil franc d'Abidjan
    light('AREA', rot(-5, -3, 3.5), ctr, 130, 4); light('AREA', rot(1.5, 3, 5), ctr, 90, 2.5)
    if i == 'lampe-ebrie': glow((0, 0, 1.3), 1., 14)
    fit = rad / math.sin(math.atan(18 / 85)) * 1.32
    tgt = ctr + np.array([0, 0, rad * .06]); cam = camera(ctr + dirv * fit, tgt)
    if DRAFT: render(i + '-1'); return
    for k, c in enumerate(cols): tint(main, c); render(f'{i}-{k + 1}')
    tint(main, cols[0])
    camera(ctr + np.array(rot(math.sin(1.0) * fit * .95, -math.cos(1.0) * fit * .95, fit * .3)), tgt); render(i + '-profil')
    t = np.array([dx, dy, dz]); B = A * .9
    camera(t + np.array([math.sin(B), -math.cos(B), .16]) * dist * 6.4, t, 85, 4); render(i + '-detail')


def place(i, loc, rz=0, s=1., color=None):
    o = CATALOG[i][0](color or CATALOG[i][1][0]); o.location = loc; o.rotation_euler = (0, 0, math.radians(rz)); o.scale = (s,) * 3; return o


def scene(n):
    reset(); setup(1920, 1200, 16 if DRAFT else 96)
    if n == 'grand-marche':
        bis = mat('b', '#8e1238', .9); cyclo('#a3183f'); world('#ffd9df', .45)
        light('SUN', (6, -4, 6), (0, 0, 0), 4.2, .02, '#fff0dc'); light('AREA', (-6, -5, 4), (0, 0, 1), 160, 5)
        block((3.2, 2.2, .7), (-2.3, .6, 0), bis); block((2.4, 2, 1.6), (.7, 1.2, 0), bis); block((2.6, 2, .35), (3.1, .2, 0), bis)
        place('cabas-adjame', (-2.7, .4, .7), 12); place('canari-korhogo', (.7, 1.1, 1.6), 0, .95); place('tabouret-baoule', (3.2, .2, .35), -20, .95)
        place('sac-etoile', (.55, -1.0, 0), 10, .85, '#f2c9d0'); place('sandales-plateau', (-1.3, -1.6, 0), 24, .62, '#f5a51b')
        camera((-.8, -13.5, 2.9), (.15, 0, 1.62), 62)
    if n == 'lagune':
        cyclo('#7fbdb8'); world('#dff5f2', .6); light('SUN', (6, -2, 4.2), (0, 0, 0), 3.8, .02, '#fff0d8'); light('AREA', (-6, -4, 5), (0, 0, 1), 200, 5)
        w = mat('eau', '#0b5257', .04, coat=1.); nt = w.node_tree
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.5; no.inputs['Detail'].default_value = 1.
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .22; co = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(co.outputs['Object'], no.inputs['Vector']); nt.links.new(no.outputs[0], bu.inputs['Height'])
        nt.links.new(bu.outputs[0], next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Normal'])
        block((60, 17, .1), (0, -6.3, -.06), w, .001); st = mat('p', '#d9e6e4', .85)
        block((2.2, 1.8, .55), (-2.4, .1, 0), st); block((1.7, 1.6, 1.05), (.2, .7, 0), st); block((2.1, 1.7, .3), (2.6, 0, 0), st)
        place('casque-zouglou', (-2.4, .1, .55), 18, 1.05); place('montre-lagune', (.2, .4, 1.05), -6, .8); place('enceinte-maquis', (2.6, .1, .3), -22, 1.0)
        camera((-1, -13, 2.3), (.05, 0, 1.4), 66)
    if n == 'nuit-treichville':
        cyclo('#5a1450'); world('#b48ad8', .3); ink = mat('i', '#7a1c62', .6); light('AREA', (6, -1, 4), (0, 0, 1), 1100, 2.5, '#ff7d9c'); light('AREA', (-6, -6, 5), (0, 0, 1), 700, 4, '#b9a8ff'); light('AREA', (0, 5, 6), (0, 3, 3), 500, 5, '#c23a8a')
        block((2.6, 2, .5), (-1.7, .4, 0), ink); block((2.0, 1.8, 1.0), (1.1, .9, 0), ink)
        place('lampe-ebrie', (-1.7, .4, .5), 0, 1.15); glow((-1.7, .4, 2.0), 1.15, 60)
        place('collier-akan', (1.1, .9, 1.0), -14, 1.0); place('flacon-bissap', (.35, -1.1, 0), -14, .72); place('lunettes-cocody', (2.55, -.9, 0), -24, .75, '#f5a51b')
        camera((-.6, -13, 2.2), (.35, 0, 1.5), 66)
    if n == 'atelier':   # gros plan éditorial, matière et étoile
        cyclo('#f2c9d0'); world('#ffffff', .5); light('SUN', (5, -2.2, 3.6), (0, 0, 0), 4, .02, '#fff0dc'); light('AREA', (-5, -4, 4), (0, 0, 1), 130, 4)
        place('sac-etoile', (0, 0, 0), 0, 1.); camera((-2.4, -4.6, 1.5), (.35, -.2, 1.02), 80, 5.6)
    render(n)


ids = {'export': CATALOG, 'shots': CATALOG, 'scene': ['grand-marche', 'lagune', 'nuit-treichville', 'atelier']}[MODE]
for i in (ids if IDS == 'all' else IDS.split(',')): globals()[MODE](i)
