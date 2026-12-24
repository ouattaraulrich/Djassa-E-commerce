"""Les 12 objets de la maison. Chaque fonction renvoie un objet unique ; le matériau « Main » prend la couleur choisie."""
from kit import *

GOLD = dict(color='#d9a441', rough=.2, metal=1.)
STEEL = dict(color='#c9ccd2', rough=.22, metal=1.)


def leather(c, name='Main', s=.55): return mat(name, c, .42, normal=leather_tex(), nstr=s, coat=.08)


def sac_etoile(c):
    L, G, S = leather(c), mat('Gold', **GOLD), mat('Stitch', '#f2c9d0', .7); H = 1.42
    wa = lambda t: 1 - .16 * t; wb = lambda t: 1 - .5 * t ** 1.4 + .1 * math.sin(math.pi * t)
    P = [rloft('body', H, 1.02, .44, 5, .1, L, taper=lambda t: (wa(t), wb(t)), n=128, uvscale=1.6)]
    y = lambda z: -.44 * wb(z / H) - .022
    path = smooth_path([(0, .24, H - .22), (0, .22, H - .02), (0, .1, H + .035), (0, -.1, H + .035), (0, y(H - .06) - .01, H - .05)] +
                       [(0, y(z), z) for z in (H - .25, H - .45, H - .65, H - .85)], 110)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; u = np.clip((d - d[-1] + .5) / .5, 0, 1)
    w = .87 * (1 - u ** 3.2) ** (1 / 2.4) + .02
    P.append(sweep('flap', path, w, .024, L, e=7, n=40, uvscale=1.6))
    # surpiqûres
    f = [i for i in range(len(path)) if path[i][1] < -.2]; edge = []
    for sg in (-1, 1):
        pts = np.array([(sg * (w[i] - .055), path[i][1] - .024, path[i][2] + .055 * u[i] ** 5) for i in f if w[i] > .075] + [(0, path[-1][1] - .024, path[-1][2] + .055)])
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
        for q in np.arange(round(s[-1] / .058)) * s[-1] / round(s[-1] / .058) + .012:
            a, b = (np.array([np.interp(q + o, s, pts[:, k]) for k in range(3)]) for o in (0, .034)); edge.append((a, b))
    for a, b in edge:
        o = put(ball('st', 1, (0, 0, 0), S, 8), scale=(np.linalg.norm(b - a) / 2, .009, .009))
        o.matrix_basis = Matrix.Translation(Vector((a + b) / 2)) @ Vector(b - a).to_track_quat('X', 'Y').to_matrix().to_4x4(); P.append(o)
    P.append(star('star', .27, .05, G, (0, y(.86) - .045, .87), rot=0))
    P[-1].rotation_euler = (-.1, 0, 0)
    # poignée
    arch = [(.5 * math.cos(t), 0, H - .02 + .66 * math.sin(t) ** .8) for t in np.linspace(.0, math.pi, 48)]
    P.append(tube('handle', arch, .052, L, uvscale=1.6))
    for sx in (-1, 1):
        P.append(tube('ring', circle(.085, 40, 'x', (sx * .5, 0, H + .05)), .02, G, B=(1, 0, 0), closed=True))
        P.append(put(rloft('tab', .1, .1, .075, 4, .02, G), (sx * .5, 0, H + .0)))
        P.append(tube('side', circle(.1, 40, 'y', (sx * .93, 0, H - .1)), .022, G, B=(0, 1, 0), closed=True))
    return join(P, 'sac-etoile')


def cabas_adjame(c):
    M = mat('Main', c, .55, normal=weave_tex(), nstr=.35, tex=plaid_tex()); L = mat('Trim', '#3a0619', .45, normal=leather_tex(), nstr=.4)
    G = mat('Gold', **GOLD); H = 1.65
    sec = [(0, .86, .36, 7), (.0, .9, .4, 7), (.03, .93, .42, 7)] + [(z, .93 + .05 * math.sin(z * 1.9), .42 - .1 * z / H + .03 * math.sin(z * 2), 7) for z in np.linspace(.08, H, 16)]
    a, b = sec[-1][1:3]
    sec += [(H, a - .025, b - .025, 7), (H - .5, a - .03, b - .03, 7), (.1, .86, .34, 7)]
    P = [loft('body', sec, M, 128, .9, caps=True, smooth_angle=50)]
    P.append(rings('rim', [np.c_[sup(a + o, b + o, 7, 128), np.full(128, z)] for z, o in ((H - .1, .012), (H + .012, .012), (H + .012, -.035), (H - .1, -.035))], L, 1.6, closed=True, smooth_angle=40))
    P.append(rloft('base', .2, .952, .442, 7, .03, L, z0=-.006, uvscale=1.6))
    for sy in (-1, 1):
        yb = sy * (b + .035)
        path = smooth_path([(-.42, yb, .95), (-.42, yb, 1.4), (-.41, yb, H + .1), (-.36, yb * .9, H + .5), (-.18, yb * .75, H + .78), (0, yb * .7, H + .85),
                            (.18, yb * .75, H + .78), (.36, yb * .9, H + .5), (.41, yb, H + .1), (.42, yb, 1.4), (.42, yb, .95)], 90)
        P.append(sweep('strap', path, .016, .055, L, B=(0, 1, 0), e=5, uvscale=1.6))
        for sx in (-1, 1): P.append(ball('rivet', .03, (sx * .42, yb + sy * .015, 1.05), G, 16, (1, .5, 1)))
    P.append(star('star', .15, .03, G, (0, -b - .055, 1.32)))
    return join(P, 'cabas-adjame')


def montre_lagune(c):
    L = leather(c, s=.4); S = mat('Steel', **STEEL); D = mat('Dial', '#0b3c49', .3, coat=.6); G = mat('Gold', **GOLD); Gl = mat('Glass', '#ffffff', .02, alpha=.04)
    P = []; cz = 1.0
    # bracelet refermé
    t = np.linspace(0, 2 * np.pi, 120, endpoint=False)
    loop = np.c_[0 * t, .62 + .62 * np.cos(t) * -1, cz + .92 * np.sin(t)]
    w = .3 - .05 * (1 - np.cos(t)) / 2
    P.append(sweep('strap', loop, w, .045, L, e=6, n=32, closed=True, uvscale=2))
    face = lambda o: put(o, (0, 0, cz), (math.pi / 2, 0, 0))   # z local -> -y
    P.append(face(lathe('case', [(0, -.1), (.42, -.1), (.55, -.08), (.6, -.02), (.6, .1), (.575, .14), (.55, .15), (.5, .15), (.49, .1)], S, 128, caps=False, smooth_angle=28)))
    P.append(face(lathe('bezel', [(.555, .13), (.56, .165), (.545, .185), (.515, .185), (.5, .16), (.5, .12)], G, 128, caps=False, smooth_angle=40)))
    P.append(face(lathe('dial', [(0, .11), (.5, .11), (.5, .118), (0, .118)], D, 96, smooth_angle=30)))
    P.append(face(lathe('glass', [(0, .175), (.5, .172), (.5, .18), (.3, .186), (0, .19)], Gl, 64, caps=False)))
    fy = -.122
    for i in range(1, 12):
        a = i * math.pi / 6; r = .41; l = .055 if i % 3 else .08
        o = rloft('idx', .014, .012 if i % 3 else .018, l, 6, .003, G, n=16, steps=3)
        P.append(put(o, (r * math.sin(a), fy, cz + r * math.cos(a)), (math.pi / 2, 0, 0) if False else (math.pi / 2, a, 0)))
    P.append(star('star', .075, .014, G, (0, fy - .005, cz + .4), bev=.003))
    for a, l, ww, dy in ((-1.02, .25, .017, -.012), (.98, .36, .012, -.022)):
        o = rloft('hand', .008, ww, l / 2, 5, .002, G, n=16, steps=3); put(o, (0, l / 2 - .05, 0)); P.append(put(o, (0, fy + dy, cz), (math.pi / 2, a, 0)))
    P.append(put(lathe('hub', [(.03, 0), (.03, .02), (.02, .028), (0, .028)], G, 24), (0, fy - .02, cz), (math.pi / 2, 0, 0)))
    P.append(put(lathe('crown', [(.05, 0), (.06, .01), (.06, .08), (.05, .09), (0, .09)], G, 32), (.6, -.03, cz), (0, math.pi / 2, 0)))
    for sz in (-1, 1): P.append(put(rloft('lug', .16, .3, .07, 5, .03, S), (0, .06, cz + sz * .58 - .08)))
    return join(P, 'montre-lagune')


def casque_zouglou(c):
    M = mat('Main', c, .38, coat=.25); S = mat('Steel', **STEEL); K = leather('#241018', 'Cushion', .5); G = mat('Gold', **GOLD)
    P = []; cz = .62
    arch = lambda R, z0, a0, k=60: [(R * math.cos(t), 0, z0 + R * 1.12 * math.sin(t)) for t in np.linspace(a0, math.pi - a0, k)]
    n = 60; s = np.linspace(-1, 1, n)
    P.append(sweep('band', arch(.86, .95, .12, n), .15 - .05 * np.abs(s) ** 3, .035, M, B=(0, 1, 0), e=4, n=28))
    P.append(sweep('pad', arch(.8, .95, .55, 40), .125, .045 * (1 - np.linspace(-1, 1, 40) ** 8) + .004, K, B=(0, 1, 0), e=3, n=28, uvscale=2))
    for sx in (-1, 1):
        P.append(tube('arm', smooth_path([(sx * .86, 0, 1.12), (sx * .885, 0, .95), (sx * .9, 0, .75), (sx * .9, 0, cz)], 24), .028, S))
        q = lambda o: put(o, (sx * .72, 0, cz), (0, sx * math.pi / 2, sx * .06))
        e = 2.5
        P.append(q(loft('cup', [(0, .42, .35, e), (.02, .44, .37, e), (.1, .45, .38, e), (.17, .43, .36, e), (.215, .38, .31, e), (.23, .33, .26, e)], M, 96)))
        P.append(q(loft('plate', [(.225, .33, .26, e), (.24, .325, .255, e), (.245, .31, .24, e)], G, 96, smooth_angle=30)))
        P.append(q(loft('cush', [(-.16, .2, .14, e), (-.185, .27, .2, e), (-.185, .33, .26, e), (-.15, .39, .32, e), (-.08, .415, .345, e), (.01, .4, .33, e)], K, 96, 2, caps=False)))
        P.append(q(loft('mesh', [(-.11, .24, .18, e), (-.105, .23, .17, e)], mat('Dark', '#1a0a12', .8), 64)))
        o = star('star', .15, .02, M, bev=.004); put(o, (0, 0, 0), (0, 0, sx * math.pi / 2)); P.append(put(o, (sx * .97, 0, cz)))
    o = join(P, 'casque-zouglou'); z = min(v.co.z for v in o.data.vertices); return put(o, (0, 0, -z))


def enceinte_maquis(c):
    M = mat('Main', c, .28, coat=.6); D = mat('Dark', '#1c1016', .55); G = mat('Gold', **GOLD); R = mat('Rubber', '#0f0a0d', .7)
    H = 1.95; d = .5
    P = [rloft('body', H, .62, d, 7, .07, M, z0=.06, n=128)]
    P.append(rloft('foot', .07, .5, .4, 7, .01, G))
    fr = lambda o, z: put(o, (0, -d - .014, z), (math.pi / 2, 0, 0))
    def driver(z, r):
        P.append(fr(lathe('ring', [(r * 1.12, -.02), (r * 1.12, .025), (r * 1.08, .04), (r * 1.0, .04), (r * .98, .0)], G, 96, caps=False, smooth_angle=35), z))
        P.append(fr(lathe('surr', [(r * 1.0, .0), (r * .97, .03), (r * .9, .045), (r * .82, .03), (r * .79, .0)], R, 96, caps=False), z))
        P.append(fr(lathe('cone', [(r * .8, .005), (r * .55, -.0), (r * .3, -.0), (r * .29, .012), (r * .24, .04), (r * .13, .058), (0, .064)], D, 96, caps=False, smooth_angle=50), z))
    driver(.68, .42); driver(1.4, .2)
    P.append(star('star', .1, .03, G, (0, -d - .012, 1.79), bev=.004))
    P.append(put(lathe('knob', [(.13, 0), (.13, .06), (.12, .075), (0, .075)], G, 64, smooth_angle=35), (0, -.05, H + .058)))
    return join(P, 'enceinte-maquis')


def lunettes_cocody(c):
    M = mat('Main', c, .12, coat=.8); L = mat('Lens', '#2a0a18', .05, coat=1., alpha=.86); G = mat('Gold', **GOLD); P = []
    a, b, x0, z0 = .5, .4, .6, .52
    for sx in (-1, 1):
        s = sup(a, b, 2.7, 96); s[:, 1] += .055 * sx * s[:, 0] / a; s[:, 1] *= 1 - .08 * sx * s[:, 0] / a
        y = lambda x: .1 * (x / 1.1) ** 2
        ring = np.array([(sx * x0 + p[0], y(sx * x0 + p[0]), z0 + p[1]) for p in s])
        P.append(sweep('rim', ring, .06, .075, M, B=(0, 1, 0), e=3.2, n=20, closed=True))
        V = [(sx * x0, y(sx * x0) - .03, z0)] + [tuple(r) for r in ring]
        k = len(ring); P.append(mesh('lens', V, [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)], L))
        tem = smooth_path([(sx * 1.11, .1, z0 + .13), (sx * 1.15, .2, z0 + .13), (sx * 1.14, .8, z0 + .13), (sx * 1.1, 1.4, z0 + .1), (sx * 1.07, 1.75, z0 - .06), (sx * 1.05, 1.98, z0 - .3)], 50)
        P.append(sweep('temple', tem, .032, np.interp(np.linspace(0, 1, len(tem)), [0, .3, 1], [.105, .06, .05]), M, B=(1, 0, 0), e=4))
        P.append(star('star', .05, .02, G, (sx * 1.06, .02, z0 + .16), bev=.003))
    P.append(sweep('bridge', smooth_path([(-.14, 0, z0 + .1), (-.06, -.01, z0 + .16), (.06, -.01, z0 + .16), (.14, 0, z0 + .1)], 20), .055, .06, M, B=(0, 1, 0), e=3))
    o = join(P, 'lunettes-cocody'); z = min(v.co.z for v in o.data.vertices); return put(o, (0, -.75, -z), scale=(.92, .92, .92))


def tabouret_baoule(c):
    W = mat('Main', c, .48, tex=wood_tex(), coat=.12); G = mat('Gold', **GOLD); P = []
    seat = np.array([(x, 0, 1.22 + .36 * abs(x) ** 2.2) for x in np.linspace(-1, 1, 50)])
    u = np.linspace(-1, 1, 50)
    P.append(sweep('seat', seat, .5 - .06 * np.abs(u) ** 6, .075 - .03 * np.abs(u) ** 10, W, B=(0, 1, 0), e=6, n=40, uvscale=.6))
    P.append(rloft('base', .15, .8, .46, 6, .05, W, uvscale=.6))
    P.append(lathe('core', [(.2, .14), (.23, .2), (.19, .34), (.27, .5), (.32, .68), (.27, .86), (.19, 1.0), (.23, 1.14), (.22, 1.22)], W, 64, .6))
    for z in (.34, 1.0): P.append(tube('band', circle(.2, 48, 'z', (0, 0, z)), .024, G, B=(0, 0, 1), closed=True))
    for sx in (-1, 1):
        for sy in (-1, 1):
            leg = smooth_path([(sx * .6, sy * .3, .1), (sx * .5, sy * .3, .4), (sx * .46, sy * .3, .7), (sx * .54, sy * .3, 1.0), (sx * .66, sy * .3, 1.36)], 30)
            P.append(sweep('leg', leg, .075, .08, W, B=(0, 1, 0), e=4, uvscale=.6))
    return join(P, 'tabouret-baoule')


def lampe_ebrie(c):
    M = mat('Main', c, .3, coat=.5); O = mat('Glow', '#ffd9a3', .4, emit=2.6); G = mat('Gold', **GOLD); P = []
    P.append(lathe('base', [(0, 0), (.5, 0), (.53, .02), (.53, .07), (.49, .11), (.3, .2), (.17, .38), (.12, .62), (.12, .95), (.15, 1.15), (.2, 1.24), (.2, 1.28), (0, 1.28)], M, 128))
    P.append(tube('ring', circle(.205, 64, 'z', (0, 0, 1.26)), .022, G, B=(0, 0, 1), closed=True))
    P.append(ball('bulb', .24, (0, 0, 1.42), O, 48))
    out = [(.86 * math.cos(t), 1.32 + .62 * math.sin(t) ** .9) for t in np.linspace(0, math.pi / 2, 30)]
    inn = [(r * .965, z - .02) for r, z in out[::-1]]; inn[-1] = (.83, 1.32)
    P.append(lathe('shade', [(.845, 1.31)] + out + inn, M, 128, caps=False))
    P.append(ball('tip', .05, (0, 0, 1.96), G, 24))
    return join(P, 'lampe-ebrie')


def canari_korhogo(c):
    M = mat('Main', c, .62, normal=leather_tex(), nstr=.18); G = mat('Gold', **GOLD); P = []
    k = [(0, .02), (.3, 0), (.36, .02), (.52, .15), (.78, .45), (.9, .8), (.84, 1.13), (.62, 1.38), (.4, 1.52), (.33, 1.64), (.35, 1.78), (.47, 1.92), (.49, 1.95), (.46, 1.955), (.33, 1.8), (.28, 1.64), (.34, 1.5), (.5, 1.35), (.6, 1.1)]
    p = smooth_path([(r, 0, z) for r, z in k], 150); prof = [(max(q[0], .001), q[2]) for q in p]
    P.append(lathe('pot', prof, M, 128, 2, caps=False))
    R = lambda z: np.interp(z, [q[2] for q in k_out], [q[0] for q in k_out])
    k_out = p[:int(np.argmax(p[:, 2]))]
    for z in (1.2, .98):
        P.append(tube('cord', circle(R(z) + .004, 128, 'z', (0, 0, z)), .016, M, B=(0, 0, 1), closed=True, n=10))
    for i in range(36):
        a = i * math.pi / 18
        for z, s in ((1.09, .03),) + (((.86, .024),) if i % 2 else ((.9, .024),)):
            P.append(ball('dot', s, (R(z) * math.cos(a), R(z) * math.sin(a), z), M, 12))
    P.append(tube('gold', circle(.335, 96, 'z', (0, 0, 1.64)), .02, G, B=(0, 0, 1), closed=True))
    return join(P, 'canari-korhogo')


def collier_akan(c):
    M = mat('Main', c, .1, coat=.7); G = mat('Gold', **GOLD); B = mat('Bust', '#f4e9ec', .85); P = []
    k = smooth_path([(.78, 0, 0), (.8, 0, .04), (.72, 0, .4), (.52, 0, .75), (.36, 0, 1.05), (.3, 0, 1.4), (.3, 0, 1.7), (.27, 0, 1.76), (0, 0, 1.77)], 80)
    P.append(lathe('bust', [(q[0], q[2]) for q in k], B, 96)); R = lambda z: np.interp(z, k[:, 2], k[:, 0])
    for row, (z0, dz, n, r) in enumerate(((1.0, .1, 40, .036), (.82, .16, 40, .046), (.62, .23, 44, .055))):
        for i in range(n):
            a = i / n * 2 * math.pi; z = z0 + dz * math.sin(a); rad = R(z) + r * .75
            P.append(ball('b', r, (rad * math.cos(a), rad * math.sin(a), z), G if (i + row) % 4 else M, 14, (1, 1, 1)))
    z = .62 - .23 - .2; P.append(star('pend', .15, .045, G, (0, -R(z) - .05, z + .03), bev=.008)); P[-1].rotation_euler = (-.22, 0, 0)
    return join(P, 'collier-akan')


def sandales_plateau(c):
    M = leather(c); S = mat('Sole', '#f1dfe2', .7); F = leather('#c98f6b', 'Footbed', .35); G = mat('Gold', **GOLD); P = []
    out = smooth_path([(0, -1.0, 0), (.24, -.9, 0), (.38, -.6, 0), (.36, -.25, 0), (.27, .15, 0), (.29, .6, 0), (.2, .9, 0), (0, 1.0, 0), (-.2, .9, 0), (-.28, .6, 0), (-.27, .15, 0), (-.32, -.25, 0), (-.33, -.6, 0), (-.2, -.9, 0)], 98, True)
    for sx in (-1, 1):
        lift = lambda y: .1 * np.clip((y + .1) / 1.1, 0, 1) ** 1.5
        def lay(s, z, tilt=1.): return np.c_[out[:, 0] * s * sx, out[:, 1] * (1 - (1 - s) * .4), z + tilt * lift(out[:, 1])]
        pl = [rings('sole', [lay(.95, 0, 0), lay(1, .02, 0), lay(1.0, .1, .6), lay(1.0, .17), lay(.97, .2), lay(.9, .2)], S, smooth_angle=40),
              rings('bed', [lay(.93, .19), lay(.93, .215), lay(.9, .225), lay(.5, .218)], F, 1.6)]
        def strap(y0, half, h):
            t = np.linspace(0, math.pi, 50); a = np.interp(y0, [-1, -.6, 0], [.3, .38, .33])
            path = np.c_[a * np.cos(t), np.full(50, y0), .1 + h * np.sin(t) ** .75]
            return sweep('strap', path, half, .022, M, B=(0, 1, 0), e=7, n=36, uvscale=1.6)
        pl += [strap(-.48, .26, .36)]
        for sy in (-1, 1): pl.append(tube('pipe', [(p[0], -.48 + sy * .255, p[2]) for p in np.c_[.375 * np.cos(np.linspace(0, math.pi, 50)), np.zeros(50), .1 + .37 * np.sin(np.linspace(0, math.pi, 50)) ** .75]], .018, M))
        s = star('star', .13, .035, G, bev=.007); s.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'X')); put(s, (0, -.48, .495)); pl.append(s)
        for o in pl: o.data.transform(Matrix.Translation((sx * .47, 0, 0)) @ Matrix.Rotation(sx * -.12, 4, 'Z')); P.append(o)
    return join(P, 'sandales-plateau')


def flacon_bissap(c):
    J = mat('Main', c, .1, coat=1.); Gl = mat('Glass', '#ffffff', .02, alpha=.06); G = mat('Gold', **GOLD); P = []
    P.append(rloft('glass', 1.35, .62, .34, 5, .09, Gl, n=96)); P.append(rloft('juice', 1.0, .53, .255, 5, .07, J, z0=.13, n=96))
    P.append(lathe('neck', [(.2, 1.33), (.2, 1.42), (.17, 1.45), (.17, 1.5)], G, 64, smooth_angle=35))
    P.append(rloft('cap', .5, .27, .27, 3.2, .06, G, z0=1.48, n=64)); P.append(star('star', .2, .03, G, (0, -.355, .68), bev=.006))
    return join(P, 'flacon-bissap')


# id : (fonction, couleurs (la 1re est celle par défaut), fond du studio, (azimut, élévation) de la caméra, visée du détail (x, y, z, distance))
CATALOG = {
    'sac-etoile': (sac_etoile, ['#8e1238', '#f2c9d0', '#0e5a5e'], '#f2c9d0', (-28, 9), (0, -.4, .85, .4)),
    'cabas-adjame': (cabas_adjame, ['#d81e4a', '#1f5fbf', '#f5a51b'], '#8e1238', (-30, 10), (.3, -.4, 1.35, .45)),
    'montre-lagune': (montre_lagune, ['#0e5a5e', '#8e1238', '#2b1a17'], '#a9d2cf', (-24, 6), (0, -.1, 1.0, .5)),
    'casque-zouglou': (casque_zouglou, ['#f5a51b', '#8e1238', '#f3eef0'], '#f3cf86', (-32, 8), (-.85, -.1, .75, .45)),
    'enceinte-maquis': (enceinte_maquis, ['#0e5a5e', '#8e1238', '#f3eef0'], '#d9e6e4', (-26, 7), (0, -.5, 1.3, .45)),
    'lunettes-cocody': (lunettes_cocody, ['#8e1238', '#f5a51b', '#2b1a17'], '#e7a9b6', (-26, 16), (-.7, -.7, .55, .4)),
    'tabouret-baoule': (tabouret_baoule, ['#c98b52', '#5a2c1c', '#8e1238'], '#e9e4e6', (-32, 14), (-.4, -.3, 1.1, .45)),
    'lampe-ebrie': (lampe_ebrie, ['#8e1238', '#0e5a5e', '#f3eef0'], '#5c0b26', (-20, 3), (.25, -.3, 1.4, .45)),
    'canari-korhogo': (canari_korhogo, ['#b9502f', '#f3e4dc', '#1f2f3a'], '#f1d5c6', (-20, 9), (.2, -.6, 1.25, .45)),
    'collier-akan': (collier_akan, ['#8e1238', '#0e5a5e', '#1f5fbf'], '#0e5a5e', (-18, 7), (0, -.6, .7, .45)),
    'sandales-plateau': (sandales_plateau, ['#8e1238', '#f5a51b', '#0e5a5e'], '#f5b63f', (-38, 34), (-.45, -.5, .4, .4)),
    'flacon-bissap': (flacon_bissap, ['#a10f3f', '#e08a1b', '#1b7a72'], '#f0b9c4', (-24, 6), (0, -.3, .85, .45)),
}
