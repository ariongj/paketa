"""The packs in the catalogue, each built the way it is folded, turned or sewn. Every function returns its objects, standing on z = 0."""
import math, random
from pack import *

T = 0.06    # board thickness, cm


# ---------------------------------------------------------------- folded board
def gable(front, side, roof, w=17, d=12, h=11, rh=6.5, edge='white', handle=True):
    pf, ps, pr = paper(edge, front, rough=0.42), paper(edge, side, rough=0.42), paper(edge, roof, rough=0.42); inn = paper(edge)
    o = [box(w, d, h, inn, front=pf, back=pf, left=ps, right=ps)]
    L, a = math.hypot(d / 2, rh), math.degrees(math.atan2(d / 2, rh))
    for rz in (0, 180):
        s = sheet([(-w / 2, 0), (w / 2, 0), (w / 2, L), (-w / 2, L)], T, pr, inn, inn); move(s, rx=-a); move(s, y=-d / 2, z=h); o.append(move(s, rz=rz))
    for sx in (-1, 1):
        s = sheet([(-d / 2, 0), (d / 2, 0), (0, rh)], T, ps, inn, inn, rect=(-d / 2, -h, d / 2, rh)); o.append(move(s, x=sx * (w / 2 - 0.5), z=h, rz=90 * sx))
    if handle:
        hw, hh = w * 0.6, 4.6
        o.append(move(sheet(rrect(hw, hh, 1.5, -hw / 2, 0), T * 2.4, pr, pr, inn, holes=[rrect(hw * 0.62, 1.9, 0.9, -hw * 0.31, 1.3)]), z=h + rh - 0.3))
    return o


def tray(w, d, h, outside, inside, side=None, t=T, floor=True):
    o = [move(sheet([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], t, outside, inside, inside), y=-d / 2),
         move(sheet([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], t, outside, inside, inside), y=d / 2, rz=180)]
    for sx in (-1, 1): o.append(move(sheet([(-d / 2, 0), (d / 2, 0), (d / 2, h), (-d / 2, h)], t, side or outside, inside, inside), x=sx * w / 2, rz=90 * sx))
    if floor: o.append(box(w - t, d - t, t, inside))
    return o


def mailer(top, inside, side, w=26, d=19, h=8, opened=112, edge='white', core='white'):
    """E-flute mailer with its lid hinged at the back; opened = 0 is closed."""
    t = 0.18; pt, pi, ps = paper(edge, top, rough=0.45), paper(edge, inside, rough=0.5), paper(edge, side, rough=0.45); c = paper(core); plainside = paper(edge)
    o = tray(w, d, h, ps, plainside, ps, t)
    lid = [sheet([(-w / 2, 0), (w / 2, 0), (w / 2, d), (-w / 2, d)], t, pi, pt, c)]
    if opened > 5: f = sheet([(-w / 2 + .3, 0), (w / 2 - .3, 0), (w / 2 - 1.2, h * .92), (-w / 2 + 1.2, h * .92)], t, paper(edge), ps, c); lid.append(move(move(f, rx=88), z=d))
    for sx in (-1, 1) if opened > 5 else ():      # closed, the flaps are tucked inside
        e = sheet([(-h * .8, 1.5), (0, 0), (0, d), (-h * .8, d - 2.2)], t, plainside, plainside, c); lid.append(move(move(e, rz=90), x=sx * (w / 2 - .25)))
    group(lid, rx=90 - opened); group(lid, y=d / 2, z=h)
    return o + lid


def sleeve(l, d, h, top, side, x=0):
    """A printed band open at both ends, running along x."""
    pt, ps, i = paper('white', top, rough=0.4), paper('white', side, rough=0.4), paper('white')
    a, b, e = l / 2, d / 2, h
    v = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, -b, e), (a, -b, e), (a, b, e), (-a, b, e)]
    o = mesh(v, [(0, 1, 5, 4), (4, 5, 6, 7), (2, 3, 7, 6), (3, 2, 1, 0)], [ps, pt, i], [0, 1, 0, 2], [[(0, 0), (1, 0), (1, 1), (0, 1)]] * 4)
    m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = T * S; m.offset = 1; return [move(o, x=x)]


def octagon_box(w=33, h=4.4, cut=7):
    a, c = w / 2, w / 2 - cut
    ring = [(-c, -a), (c, -a), (a, -c), (a, c), (c, a), (-c, a), (-a, c), (-a, -c)]
    v = [(x, y, 0) for x, y in ring] + [(x, y, h) for x, y in ring]
    top, side, base = paper('kraft', 'pizza-top', rough=0.6), paper('kraft', 'pizza-side', rough=0.6), paper('kraft')
    fs = [tuple(range(8, 16)), tuple(reversed(range(8)))]; uv = [[((x + a) / w, (y + a) / w) for x, y in ring], [(0, 0)] * 8]; idx = [0, 2]
    for k in range(8):
        q = (k + 1) % 8; fs.append((k, q, q + 8, k + 8)); uv.append([(0, 0), (1, 0), (1, 1), (0, 1)]); idx.append(1 if k % 2 == 0 else 2)
    return [bevel(mesh(v, fs, [top, side, base], idx, uv), 0.12)]


def scoop(fries=34, seed=3):
    """Fries scoop: an oval cup, low at the front and high at the back."""
    n, m = 72, 10; v, f, uv, idx = [], [], [], []
    for j in range(m + 1):
        for k in range(n + 1):
            a = 2 * math.pi * k / n; c = math.sin(a - math.pi / 2)      # -1 at the front, +1 at the back
            top = 8.6 + 2.6 * (c * 0.5 + 0.5) ** 1.5 - 1.5 * max(0, -c) ** 2; q = j / m; z = q * top; r = 0.72 + 0.28 * z / 11
            v.append((5.4 * r * math.cos(a - math.pi / 2), 2.6 * r * math.sin(a - math.pi / 2), z))
    for j in range(m):
        for k in range(n):
            b = j * (n + 1) + k; f.append((b, b + 1, b + n + 2, b + n + 1))
            uv.append([(((k + i) / n + 0.5) % 1.0 if not (k + i == n // 2 and i) else 1.0, ((j + e) / m) * (8.6 / 11) + 0.02) for i, e in ((0, 0), (1, 0), (1, 1), (0, 1))])
    o = mesh(v, f, [paper('white', 'fries', rough=0.45), paper('white')], None, uv, smooth=True); s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = 0.07 * S; s.material_offset = 1; s.offset = -1
    out, r = [o], random.Random(seed); fr = plain('#edb64a', 0.5, bump=0.5, scale=30, sss=0.15)
    for i in range(fries):
        L = r.uniform(7, 9.5); a = r.uniform(-1, 1); b = r.uniform(-1, 1)
        s = box(0.85, 0.85, L, fr, bev=0.12); move(s, rx=r.uniform(-9, 9), ry=a * 13 + r.uniform(-4, 4)); out.append(move(s, x=a * 3.5, y=b * 1.2 + 0.4, z=r.uniform(3.0, 5.2) + b * .7, rz=r.uniform(-20, 20)))
    return out


def cup(art='cupwrap', lid='white', h=11, r0=2.9, r1=4.1, turn=0):
    o = [lathe([(r0, 0), (r1, h)], [paper('white', art, rough=0.45, extend='REPEAT')], u0=0.25), lathe([(0, 0.05), (r0, 0)], [paper('white')])]
    p = plain(HEX.get(lid, lid), 0.35, coat=0.2)
    o.append(lathe([(r1 + .05, h - .35), (r1 + .28, h - .25), (r1 + .28, h + .25), (r1 - .1, h + .45), (r1 - .25, h + 1.3), (r1 - .55, h + 1.45), (r1 - .75, h + 1.1), (0, h + 1.05)], [p]))
    return group(o, rz=turn)


def carrier():
    k, inn = paper('kraft', 'carrier'), paper('kraft'); w, d, h = 21, 19, 6.5
    o = tray(w, d, h, k, inn, inn, 0.14)
    circle = lambda x, y, r: [(x + r * math.cos(2 * math.pi * i / 40), y + r * math.sin(2 * math.pi * i / 40)) for i in range(40)]
    top = sheet([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], 0.14, inn, inn, inn, holes=[circle(x, y, 3.6) for x in (-5.1, 5.1) for y in (-4.7, 4.7)]); o.append(move(top, rx=-90, z=h))
    o.append(move(sheet([(-7.5, 0), (7.5, 0), (7.5, 9)] + rrect(15, 14, 4, -7.5, 5)[7 * 0:14] + [(-7.5, 9)], 0.3, inn, inn, inn, holes=[rrect(7, 2.4, 1.1, -3.5, 14.8)]), z=h - 0.2))
    for i, (x, y) in enumerate([(-5.1, -4.7), (5.1, -4.7), (-5.1, 4.7), (5.1, 4.7)]): o += group(cup(['cupwrap', 'cupwrap-b'][(i + i // 2) % 2], h=11.5), x=x, y=y, z=0.3)
    return o


def wedge(x=0):
    """Sandwich wedge: triangular sides, the window on the long face shows the cut side of the sandwich."""
    a, w = 12.4, 7.4; ps, pf, inn = paper('white', 'wedge-side', rough=0.45), paper('white', 'wedge-front', rough=0.45), paper('white')
    o = []
    for sx in (-1, 1):
        s = sheet([(-a / 2, 0), (a / 2, 0), (a / 2, a)], T, ps, inn, inn, rect=(-a / 2, 0, a / 2, a)) if sx > 0 else sheet([(-a / 2, 0), (a / 2, 0), (-a / 2, a)], T, ps, inn, inn, rect=(-a / 2, 0, a / 2, a))
        o.append(move(s, x=sx * w / 2, rz=90 * sx))
    L = a * math.sqrt(2)
    o.append(move(move(sheet([(-w / 2, 0), (w / 2, 0), (w / 2, L), (-w / 2, L)], T, pf, inn, inn, holes=[rrect(w - 1.8, L - 5.2, 0.8, -w / 2 + .9, 3.9)]), rx=-45), y=-a / 2))
    o.append(move(sheet([(-w / 2, 0), (w / 2, 0), (w / 2, a), (-w / 2, a)], T, paper('white', None), inn, inn), y=a / 2, rz=180)); o.append(box(w, a, T, inn))
    k = 0.93; tri = [(-a / 2 * k + .5, .15), (a / 2 * k, .15), (a / 2 * k, a * k)]
    layers = [('#e9c58d', 1.25, 1.0), ('#5f9e3c', .22, 1.02), ('#c63a26', .5, .99), ('#f3cf62', .22, 1.01), ('#e7a59b', .4, 1.0), ('#e9c58d', 1.25, 1.0)]; X = -w / 2 + .35
    for rep in range(2):
        for c, t, sc in layers:
            X += t / 2; q = plain(c, 0.7, bump=0.5, scale=70 if t > 1 else 25); s = sheet([(p[0] * sc, p[1] * sc) for p in tri], t * .92, q, q, q); o.append(move(s, x=X, rz=90)); X += t / 2 - (0.65 if t > 1 and rep == 0 and c == layers[-1][0] and X > -1 else 0)
    return group(o, x=x)


def donut(x=0, y=0, z=0, icing='#4a261c', seed=1, tilt=0):
    dough, ice = plain('#d99a52', 0.6, bump=0.35, scale=45, sss=0.1), plain(icing, 0.18, coat=0.6); r = random.Random(seed)
    o = [torus(3.1, 1.5, dough), move(torus(3.1, 1.53, ice), z=0.14)]
    o[1].data.materials.clear(); o[1].data.materials.append(ice)
    cut = bpy.context.object.data
    for p in reversed([v for v in cut.vertices]): pass
    b = o[1].modifiers.new('cut', 'MASK') if False else None
    # icing covers the upper half with a wavy edge
    for v in cut.vertices:
        c = v.co / S; a = math.atan2(c.y, c.x); lim = 0.05 + 0.32 * math.sin(a * 7 + seed) + 0.2 * math.sin(a * 11)
        if c.z < lim: rr = math.hypot(c.x, c.y); k = 1.40 / max(0.01, math.hypot(rr - 3.1, c.z)); nr = 3.1 + (rr - 3.1) * k; v.co = Vector((nr * math.cos(a), nr * math.sin(a), c.z * k)) * S
    cols = [plain(HEX[c], 0.35) for c in ('pink', 'butter', 'white', 'sky')]
    for i in range(80):
        a, p = r.uniform(0, 6.283), math.radians(r.uniform(35, 145)); R, q = 3.1 + 1.56 * math.cos(p), 0.14 + 1.56 * math.sin(p)
        s = box(0.62, 0.17, 0.17, cols[i % 4], bev=0.06); move(s, z=-0.05, rz=r.uniform(0, 180)); move(s, ry=90 - math.degrees(p)); o.append(move(s, x=R, z=q)); move(s, rz=math.degrees(a))
    return group(group(o, rx=tilt), x=x, y=y, z=z)


def donut_holder(icing='#4a261c', seed=1):
    pf, inn = paper('white', 'donut', rough=0.45), paper('white'); w = 11
    wave = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / 24, 6.0 - 1.4 * math.sin(math.pi * i / 24)) for i in range(25)]
    o = [move(sheet(wave, T, pf, inn, inn, rect=(-w / 2, 0, w / 2, 7)), y=-2), move(sheet([(-w / 2, 0), (w / 2, 0), (w / 2, 7), (-w / 2, 7)], T, inn, pf, inn), y=2), box(w, 4, T, inn)]
    for sx in (-1, 1): o.append(move(sheet([(-2, 0), (2, 0), (2, 7), (-2, 6)] if sx > 0 else [(-2, 0), (2, 0), (2, 6), (-2, 7)], T, paper('sky'), inn, inn), x=sx * w / 2, rz=90 * sx))
    return o + donut(z=5.1, icing=icing, seed=seed, tilt=90)


def macaron(c, x=0, y=0, z=0, ry=90):
    m, f = plain(c, 0.6, bump=0.15, scale=60, sss=0.1), plain('#f7efe0', 0.5); o = []
    for s in (1, -1):
        q = lathe([(0, 1.25), (1.0, 1.2), (1.75, .95), (2.1, .55), (2.15, .4), (2.05, .32), (2.18, .2), (0, .18)], [m]); move(q, rx=0 if s > 0 else 180); o.append(q)
    o.append(lathe([(0, -.2), (1.95, -.2), (2.0, 0), (1.95, .2), (0, .2)], [f])); return group(group(o, ry=ry), x=x, y=y, z=z)


def macaron_box():
    w, inn = 24, paper('white'); o = tray(w, 5.8, 4.6, paper('green', rough=0.45), inn, None, T); cols = ['#ef9fa4', '#9fd0b5', '#f4cf6e', '#c8a5dc', '#e98a5b', '#a5785a']
    for i in range(10): o += macaron(cols[i % 6], x=-10.4 + i * 2.32, z=2.7)
    return o + sleeve(9, 6.0, 5.6, 'macaron-sleeve', 'macaron-sleeve', x=2.6)


def burger(x=0, y=0, z=0, r=4.6):
    bun, patty, let, ch, tom = plain('#c9813a', 0.4, bump=0.15, scale=20, sss=0.1, coat=0.15), plain('#4a2a1c', 0.7, bump=1.0, scale=26), plain('#6aa53e', 0.5, sss=0.2), plain('#f5b52e', 0.35, sss=0.1), plain('#c8321f', 0.3)
    o = [lathe([(0, 0), (r * .92, 0), (r, .5), (r, 1.3), (r * .9, 1.6), (0, 1.6)], [bun]), move(displace(lathe([(0, 0), (r * 1.02, 0), (r * 1.06, .7), (r * .98, 1.4), (0, 1.45)], [patty]), .35, 1.2), z=1.7)]
    lf = lathe([(0, .2)] + [(r * k, .2) for k in (.4, .7, .9, 1.0, 1.12)], [let], seg=140)
    for v in lf.data.vertices:
        c = v.co / S; a, q = math.atan2(c.y, c.x), math.hypot(c.x, c.y) / r
        if q > .85: v.co.z += S * (.32 * math.sin(a * 13) + .2 * math.sin(a * 21 + 1)) * (q - .8) * 3
    m = lf.modifiers.new('t', 'SOLIDIFY'); m.thickness = .08 * S; o.append(move(lf, z=3.5))
    o.append(move(box(r * 1.66, r * 1.66, .22, ch, bev=.08), z=3.25, rz=22)); o.append(lathe([(0, 3.9), (r * .8, 3.9), (r * .84, 4.15), (r * .8, 4.4), (0, 4.4)], [tom]))
    top = ball(r * 1.02, bun, sz=.78); [setattr(v.co, 'z', max(v.co.z, 0)) for v in top.data.vertices]; o.append(move(top, z=4.4)); seeds = plain('#f3e3bd', .5); rr = random.Random(4)
    for i in range(46):
        a, p = rr.uniform(0, 6.283), rr.uniform(.05, .95); o.append(ball(.16, seeds, r * 1.02 * p * math.cos(a), r * 1.02 * p * math.sin(a), 4.42 + r * 1.02 * .78 * math.sqrt(1 - p * p), 1.5, .8, .6, seg=10))
    return group(o, x=x, y=y, z=z)


def street_tray():
    w, d, h = 27, 18, 7; inn = paper('white'); side = paper('white', 'tray-side', rough=0.45); o = tray(w, d, h, side, inn, paper('ink'), T)
    end = [(-9, 0), (9, 0), (9, 7), (2.2, 19), (-2.2, 19), (-9, 7)]
    for sx in (-1, 1): o.append(move(sheet(end, T * 2, paper('white', 'tray-end', rough=0.45), paper('ink'), inn, rect=(-9, 0, 9, 19)), x=sx * (w / 2 + .08), rz=90 * sx))
    o.append(move(box(w + .2, 3.2, .5, paper('butter')), z=18.2)); return o + burger(-6.4, -.5, .1, 4.9) + group(scoop(30), x=6.6, y=0.6, z=.1)


def hotdog_box():
    w, d, h = 23, 8, 5; inn = paper('white'); o = tray(w, d, h, paper('white', 'hotdog-side', rough=.45), inn, paper('red'), T); lid = sheet([(-w / 2, 0), (w / 2, 0), (w / 2, d), (-w / 2, d)], T, inn, paper('white', 'hotdog-top', rough=.45), inn)
    move(lid, rx=-18); o.append(move(lid, y=d / 2, z=h)); bun, saus, mus = plain('#cd8a42', .45, bump=.2, scale=18, sss=.1, coat=.1), plain('#a8412a', .22, coat=.5, bump=.1, scale=30), plain('#f0b41f', .25, coat=.3)
    for s in (-1, 1): o.append(ball(2.1, bun, 0, s * 1.5, 3.4, 4.5, .95, 1.05, seg=56))
    o.append(tube([(-10.3, 0, 4.9), (-6, .15, 5.15), (0, -.1, 5.2), (6, .15, 5.15), (10.3, 0, 4.9)], 1.3, saus)); o.append(tube([(-8.6 + i * .78, .62 * (-1) ** i, 6.5 - abs(i - 11) * .012) for i in range(23)], .27, mus)); return o


def nigiri(x, y, z):
    rice, sal = plain('#f7f4ea', .55, bump=1.0, scale=16, sss=.3), plain('#f0703a', .28, coat=.4, sss=.25); o = [move(displace(box(4.6, 2.3, 1.9, rice, bev=.7), .15, .5), z=0)]
    n = 24; v = [(-2.75 + 5.5 * i / n, sy * 1.28, 2.42 - .55 * abs(2 * i / n - 1) ** 2.2 + .05 * math.sin(i * 1.7)) for i in range(n + 1) for sy in (-1, 1)]; f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    s = mesh(v, f, [sal], smooth=True); q = s.modifiers.new('t', 'SOLIDIFY'); q.thickness = .5 * S; b = s.modifiers.new('b', 'BEVEL'); b.width = .15 * S; b.segments = 3; o.append(s); white = plain('#fbd3b8', .4)
    for i in range(5): o.append(tube([(-2 + i * .95, -1.2, 2.40 - .55 * abs((-2 + i * .95) / 2.75) ** 2.2), (-1.6 + i * .95, 0, 2.47 - .55 * abs((-1.6 + i * .95) / 2.75) ** 2.2), (-2 + i * .95, 1.2, 2.40 - .55 * abs((-2 + i * .95) / 2.75) ** 2.2)], .06, white))
    return group(o, x=x, y=y, z=z)


def sushi_box():
    inn = paper('ink', rough=.5); o = tray(24, 10, 4, paper('ink', rough=.5), inn, None, T)
    for i in range(4): o += group(nigiri(0, 0, 0), rz=90, x=-10.5 + i * 2.85, y=0, z=.35)
    return o + sleeve(11, 10.2, 4.3, 'sushi-sleeve', 'sushi-side', x=6.0)


def lidded(top, side, foil_top=None, foil_side=None, w=15, d=15, h=8, base='white', lid_h=5, handle=None):
    pt = paper(base, top, foil=foil_top, rough=.5); ps = paper(base, side, foil=foil_side, rough=.5)
    return [box(w, d, h - .2, paper('cream')), move(box(w + .35, d + .35, lid_h, paper(base), front=ps, back=ps, left=ps, right=ps, top=pt), z=h - lid_h + .1)]


def cake_box():
    f, s = paper('white', 'cake-front', rough=.45), paper('white', 'cake-side', rough=.45); w = 26; o = [box(w, w, 19, paper('white'), front=f, back=f, left=s, right=s, top=s)]
    o.append(move(sheet(rrect(15, 7.5, 3, -7.5, 0), T * 3, paper('red'), paper('red'), paper('white'), holes=[rrect(8.6, 2.5, 1.2, -4.3, 2.9)]), z=19)); return o


def family_box():
    f, s, tp = paper('white', 'family-front', rough=.45), paper('white', 'family-side', rough=.45), paper('white', 'family-top', rough=.45); o = [box(31, 16, 14, paper('white'), front=f, back=f, left=s, right=s, top=tp)]
    o.append(tube([(-8, 0, 13.9), (-7.4, 0, 17.2), (-4, 0, 18.8), (4, 0, 18.8), (7.4, 0, 17.2), (8, 0, 13.9)], 0, paper('butter'), flat=(.16, 2.4))); return o


def drawer_chocolate(pull=9):
    top, side = paper('white', 'choc-top', foil=None, rough=.4), paper('plum', rough=.4); w = 19; inn = paper('butter', rough=.6)
    lab = paper('plum', None, foil='choc-top-foil', rough=.4)
    a = w / 2; v = [(-a, -a, 0), (a, -a, 0), (a, a, 0), (-a, a, 0), (-a, -a, 3.8), (a, -a, 3.8), (a, a, 3.8), (-a, a, 3.8)]
    s = mesh(v, [(4, 5, 6, 7), (1, 2, 6, 5), (3, 0, 4, 7), (3, 2, 1, 0)], [side, top], [1, 0, 0, 0], [[(0, 0), (1, 0), (1, 1), (0, 1)]] * 4); m = s.modifiers.new('t', 'SOLIDIFY'); m.thickness = .22 * S; m.offset = -1
    band = sheet([(-a, 0), (a, 0), (a, 5.2), (-a, 5.2)], .03, lab, lab, lab, rect=(-a, -6.9, a, 12.1)); move(band, rx=-90); o = [s, move(band, z=3.83, y=-2.6)]
    t = tray(w - .7, w - .7, 3.1, side, inn, None, .2); group(t, y=-pull, z=.25); o += t; r = random.Random(2); cols = ['#4b2616', '#6b3a20', '#2f1810', '#f0dfc4']
    for i in range(5):
        for j in range(5):
            x, y = -7.1 + i * 3.55, -7.1 + j * 3.55 - pull
            o.append(lathe([(1.65, 0), (1.72, .5), (1.6, .9)], [plain('#c9a24a', .3, metal=1)], seg=28)); move(o[-1], x=x, y=y, z=.45); c = plain(cols[(i * 2 + j) % 4], .28, coat=.35, bump=.1, scale=30); k = ball(1.42, c, x, y, 1.75, seg=28); o.append(k)
            if (i + j) % 3 == 0: o.append(tube([(x - 1, y - .3, 2.9), (x - .4, y + .4, 3.12), (x + .2, y - .4, 3.15), (x + .9, y + .3, 2.92)], .09, plain('#f3e4cc', .4)))
    return o


def tea_box(k):
    f, s, tp = (paper('white', f'tea-{k}{q}', rough=.45) for q in ('', '-side', '-top')); return [box(11, 6.5, 11, paper('white'), front=f, back=f, left=s, right=s, top=tp)]


def pharma(k, blister=False):
    s = 'pharma-side' + ('-b' if k == 'b' else ''); f, e = paper('white', f'pharma-{k}', rough=.35, coat=.1), paper('white', s, rough=.35, coat=.1); return [box(11, 2.2, 6, paper('white'), front=f, back=f, top=e, bottom=e)]


def blister(c='#d23517'):
    al = plain('#c9ccd0', .32, metal=1, bump=.12, scale=80); o = [box(10.4, 5.2, .06, al, bev=.02)]; pl, cap, cap2 = glass(), plain(c, .25, coat=.4), plain('#fbfaf7', .25, coat=.4)
    for i in range(5):
        for j in range(2):
            x, y = -4 + i * 2, -1.25 + j * 2.5
            for q, m in ((-.32, cap), (.32, cap2)): o.append(ball(.42, m, x, y + q, .42, 1, 1.6, 1, seg=20))
            o.append(ball(.62, pl, x, y, .1, 1, 1.55, .95, seg=20))
    return o


def cream_tube():
    """Squeeze tube standing on its cap: round at the shoulder, flat at the crimp."""
    n, m = 72, 24; v, f, uv = [], [], []; H0, H = 2.2, 15.2; body = paper('#dfe8e0', 'tube', rough=.3, coat=.25, grain=.05, extend='REPEAT')
    for j in range(m + 1):
        q = j / m; k = q ** 1.6
        for i in range(n + 1): a = 2 * math.pi * i / n - math.pi; rx, ry = 2.15 * (1 - k) + 3.35 * k, 2.15 * (1 - k) + .07 * k; v.append((rx * math.sin(a), -ry * math.cos(a), H0 + q * (H - H0)))
    for j in range(m):
        for i in range(n): b = j * (n + 1) + i; f.append((b, b + 1, b + n + 2, b + n + 1)); uv.append([((i + e) / n, (j + g) / m) for e, g in ((0, 0), (1, 0), (1, 1), (0, 1))])
    return [mesh(v, f, [body], None, uv, smooth=True), move(box(6.75, .16, 1.1, plain('#dfe8e0', .3), bev=.03), z=H - .1), lathe([(0, 0), (1.9, 0), (1.95, .1), (1.95, 2.0), (1.8, 2.15), (2.1, 2.25)], [plain('#fbfaf7', .3, coat=.3)])]


# ---------------------------------------------------------------- bottles, jars, rolls
def wine(label=True, h=30):
    g = plain('#0f1b14', .06, coat=1.0); o = [lathe([(0, 0), (3.5, 0), (3.75, .4), (3.75, 18.5), (3.6, 20), (2.6, 22.2), (1.6, 23.8), (1.42, 25), (1.42, 29.2), (1.55, 29.3), (1.55, 30), (0, 30)], [g])]
    o.append(lathe([(1.47, 24.6), (1.5, 24.7), (1.5, 29.15), (1.62, 29.25), (1.62, 30.05), (1.5, 30.15), (0, 30.15)], [plain('#5b2333', .3, metal=.7)])); lab = paper('#f1ebdd', 'wine', foil='wine-foil', rough=.8, grain=1.6); return o + [wrap(3.75, 5.2, 11, 138, lab)]


def jar(art, jam='#8e1420', lid='#d23517'):
    g = glass(); o = [lathe([(0, 0), (3.6, 0), (4.0, .45), (4.05, 1.2), (4.05, 7.2), (3.9, 7.9), (3.5, 8.4), (3.45, 9.2)], [g]), lathe([(0, .25), (3.45, .25), (3.85, .65), (3.88, 7.0), (3.7, 7.6), (0, 7.62)], [plain(jam, .12, coat=.4, bump=.25, scale=14, sss=.25)])]
    o.append(lathe([(3.72, 8.3), (3.85, 8.35), (3.85, 9.55), (3.7, 9.75), (3.4, 9.7), (3.3, 9.6), (0, 9.6)], [plain(HEX.get(lid, lid), .3, metal=.35, coat=.5)])); return o + [wrap(4.05, 1.0, 5.6, 112, paper('white', art, rough=.5))]


def oil(h=26):
    g = plain('#2b3a12', .05, coat=1.0); o = [lathe([(0, 0), (3.0, 0), (3.3, .4), (3.3, 16.5), (3.05, 18), (1.9, 19.8), (1.35, 21), (1.3, 24)], [g]), lathe([(1.45, 22.4), (1.5, 22.5), (1.5, 26), (1.35, 26.2), (0, 26.2)], [plain('#191817', .35)])]
    return o + [wrap(3.3, 2.0, 13, 140, paper('#ece4cd', 'oil', rough=.75, grain=1.4))]


def pump():
    b, p = plain('#f7f4ee', .28, coat=.35), plain('#191817', .3, coat=.2); o = [lathe([(0, 0), (3.2, 0), (3.5, .35), (3.5, 14.2), (3.3, 15.1), (1.6, 15.8), (1.5, 16.6)], [b]), lathe([(1.75, 16.2), (1.8, 16.3), (1.8, 17.8), (1.6, 18), (.75, 18.1), (.7, 19.6), (0, 19.6)], [p])]
    o += [move(box(2.4, 1.7, 1.0, p, bev=.3), z=19.4), tube([(0, 0, 19.95), (0, -2.2, 20.0), (0, -3.4, 19.8), (0, -3.7, 19.3)], .36, p)]; group(o[2:], rz=-52); return o + [wrap(3.5, 2.0, 11, 212, paper('white', 'shampoo', rough=.3, coat=.3, grain=.05))]


def decal(art, rough=.3):
    m = bpy.data.materials.new('decal'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(ART, art + '.png'), check_existing=True); t.extension = 'CLIP'; l.new(t.outputs[0], b.inputs['Base Color']); l.new(t.outputs[1], b.inputs['Alpha']); return m


def perfume():
    g = glass('#ffffff'); o = [bevel(box(7.6, 3.2, 9.6, g, bev=0), .5, 5), move(bevel(box(6.7, 2.3, 6.4, glass('#f0b48e', density=2.2), bev=0), .3, 4), z=.75)]; k = plain('#191817', .25, coat=.5)
    o += [lathe([(1.0, 9.5), (1.0, 10.6)], [plain('#c9a24a', .25, metal=1)]), move(bevel(box(2.7, 2.7, 3.2, k, bev=0), .25, 4), z=10.4)]; s = mesh([(-3.1, 0, 0), (3.1, 0, 0), (3.1, 0, 6.2), (-3.1, 0, 6.2)], [(0, 1, 2, 3)], [decal('clear')], None, [[(0, 0), (1, 0), (1, 1), (0, 1)]]); s.visible_transmission = False; s.visible_glossy = False; s.visible_shadow = False; return o + [move(s, y=-1.72, z=1.5)]


def pillow(pts, t, r, mat, holes=()):
    """An outline blown up to `t` cm thick with rounded edges of radius `r` (jugs)."""
    cu = bpy.data.curves.new('pillow', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = max(0, t / 2 - r) * S; cu.bevel_depth = r * S; cu.bevel_resolution = 8; cu.offset = -r * S
    for ring in (pts, *holes):
        sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(ring) - 1); sp.resolution_u = 10
        for p, (x, y) in zip(sp.bezier_points, ring): p.co = (x * S, y * S, 0); p.handle_left_type = p.handle_right_type = 'AUTO'
        sp.use_cyclic_u = True
    o = bpy.data.objects.new('pillow', cu); bpy.context.collection.objects.link(o); cu.materials.append(mat); return move(o, rx=90)


def jug(c='butter'):
    m = plain(HEX.get(c, c), .32, coat=.15, sss=.05); body = [(-7.4, .5), (0, .1), (7.4, .5), (8.2, 4), (8.2, 13), (7.9, 18), (6.0, 23), (1, 25.2), (-4.4, 25.4), (-7.0, 22.5), (-8.2, 16), (-8.2, 4)]
    o = [pillow(body, 9, 2.6, m, holes=[[(4.2, 13.6), (6.0, 15.2), (5.2, 19), (2.6, 21.2), (.9, 20.4), (1.8, 16.6)]])]; o.append(move(lathe([(0, 0), (2.0, 0), (2.05, .1), (2.05, 1.1), (2.5, 1.2), (2.5, 3.9), (2.3, 4.2), (0, 4.2)], [plain('#d23517', .35, coat=.2)]), x=-4, z=24.6))
    return o + [move(sheet(rrect(11.4, 11.6, 1.2, -5.7, 0), .02, paper('white', 'detergent', rough=.25, coat=.4, grain=.05)), y=-4.56, z=1.7, x=-.4)]


def _path_patch(path, s0, s1, z0, h, mat, off=.02, n=24, uv=None):
    """Upright strip that follows a floor path between two lengths."""
    L = [0]
    for a, b in zip(path, path[1:]): L.append(L[-1] + math.dist(a, b))

    def at(s):
        for i in range(len(L) - 1):
            if s <= L[i + 1] or i == len(L) - 2:
                q = (s - L[i]) / (L[i + 1] - L[i]); a, b = path[i], path[i + 1]; d = math.dist(a, b); nx, ny = (b[1] - a[1]) / d, -(b[0] - a[0]) / d; return a[0] + (b[0] - a[0]) * q + nx * off, a[1] + (b[1] - a[1]) * q + ny * off
    s1 = min(s1, L[-1]); v = [(*at(s0 + (s1 - s0) * i / n), z0 + j * h) for i in range(n + 1) for j in (0, 1)]; f = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    return mesh(v, f, [mat], None, [[(i / n, 0), ((i + 1) / n, 0), ((i + 1) / n, 1), (i / n, 1)] for i in range(n)], smooth=True), L[-1]


def roll(arts, lw, lh, R=8.5, gap=.5, tail=26, core=3.8, tone='#f4efe2', gloss=.35):
    """A roll of labels standing on its side edge, the loose end running out to the right."""
    H = lh + 1.2; back = plain(tone, .45); mats = [paper('white', a, rough=gloss, grain=.1) for a in arts]
    side = bpy.data.materials.new('side'); side.use_nodes = True; n, l = side.node_tree.nodes, side.node_tree.links; tc = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.wave_type = 'RINGS'; w.rings_direction = 'Z'; w.inputs['Scale'].default_value = 26; w.inputs['Distortion'].default_value = .4
    r = n.new('ShaderNodeMapRange'); r.inputs[3].default_value = .72; r.inputs[4].default_value = .92; l.new(tc.outputs['Object'], w.inputs[0]); l.new(w.outputs[1], r.inputs[0]); c = n.new('ShaderNodeCombineColor'); [l.new(r.outputs[0], c.inputs[i]) for i in range(3)]; l.new(c.outputs[0], n['Principled BSDF'].inputs['Base Color'])
    o = [lathe([(core, 0), (R, 0)], [side], smooth=False), lathe([(R, 0), (R, H)], [back]), lathe([(R, H), (core, H)], [side], smooth=False), lathe([(core, H), (core - .35, H), (core - .35, 0), (core, 0)], [paper('kraft')], smooth=False)]
    arc = 360 * (lw / (2 * math.pi * R)); step = 360 * ((lw + gap) / (2 * math.pi * R)); k = 0; a = 28
    while a > -190: o.append(wrap(R, .6, lh, arc, mats[k % len(mats)], a0=a - arc / 2 - 28, seg=30)); a -= step; k += 1
    if tail:   # leaves the roll at the right, tangentially, and waves away
        pts = [(R * math.cos(math.radians(q)), R * math.sin(math.radians(q))) for q in range(-60, 1, 6)]; x, y, h = R, 0, 90
        for i in range(60): h += 2.4 * math.sin(i / 8.5) - .9; x += tail / 60 * math.cos(math.radians(h)); y += tail / 60 * math.sin(math.radians(h)); pts.append((x, y))
    return o


def ribbon(arts, lw, lh, path, tone='#f4efe2', gap=.5, gloss=.35):
    back = plain(tone, .45); mats = [paper('white', a, rough=gloss, grain=.1) for a in arts]; strip, L = _path_patch(path, 0, 1e9, 0, lh + 1.2, back, off=0, n=160); m = strip.modifiers.new('t', 'SOLIDIFY'); m.thickness = .03 * S; o = [strip]; s, k = gap, 0
    while s + lw < L: o.append(_path_patch(path, s, s + lw, .6, lh, mats[k % len(mats)], off=.05)[0]); s += lw + gap; k += 1
    return o


def yogurt(art, cap='#fbfaf7'):
    b = paper('white', art, rough=.22, coat=.5, grain=.03, extend='REPEAT'); prof = [(2.75, 0), (3.1, .35), (3.15, 2.5), (2.95, 6), (3.15, 9), (3.15, 11.5), (2.7, 13.8), (1.95, 15.6), (1.85, 16.2)]
    P = []
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]): P += [(r0 + (r1 - r0) * (3 * q * q - 2 * q ** 3), z0 + (z1 - z0) * q) for q in (i / 8 for i in range(8))]
    P.append(prof[-1]); return [lathe(P, [b], u0=.25 - .5), lathe([(0, .02), (2.75, 0)], [b]), lathe([(1.95, 16.0), (2.15, 16.1), (2.15, 17.9), (2.0, 18.1), (0, 18.1)], [plain(cap, .35, coat=.2)])]


def wipes_pack():
    W, D, H = 24, 13, 5.2; hz = lambda x, y: H * (max(0, 1 - abs(2 * x / W) ** 3.2) ** .55) * (max(0, 1 - abs(2 * y / D) ** 4) ** .5) + .06 * noise.noise(Vector((x * .5, y * .5, 1))) * (1 - abs(2 * x / W))
    n, m = 90, 50; fm = plain('white'); art = paper('cobalt', 'wipes-pack', rough=.22, coat=.5, grain=.05); v, f, uv = [], [], []
    for j in range(m + 1):
        for i in range(n + 1): x, y = -W / 2 + W * i / n, -D / 2 + D * j / m; z = hz(x, y); c = .16 * math.sin(y * 9) * max(0, abs(2 * x / W) - .86) * 6; v.append((x, y, max(z, .06) + c * .4 + .1))
    for j in range(m):
        for i in range(n): b = j * (n + 1) + i; f.append((b, b + 1, b + n + 2, b + n + 1)); uv.append([((i + e) / n, (j + g) / m) for e, g in ((0, 0), (1, 0), (1, 1), (0, 1))])
    o = [mesh(v, f, [art], None, uv, smooth=True), box(W - 1.6, D - .8, .2, paper('cobalt'))]; lw, lh = 12.4, 6.7; q = rrect(lw, lh, 1.2, -lw / 2, -lh / 2, 5); N, M = 40, 24; v2, f2, u2, on = [], [], [], {}
    for j in range(M + 1):
        for i in range(N + 1): x, y = -lw / 2 + lw * i / N, -lh / 2 + lh * j / M; v2.append((x, y, hz(x, y) + .16))
    rr = 1.2
    for j in range(M):
        for i in range(N):
            cx, cy = abs(-lw / 2 + lw * (i + .5) / N), abs(-lh / 2 + lh * (j + .5) / M)
            if cx > lw / 2 - rr and cy > lh / 2 - rr and math.hypot(cx - lw / 2 + rr, cy - lh / 2 + rr) > rr: continue
            b = j * (N + 1) + i; f2.append((b, b + 1, b + N + 2, b + N + 1)); u2.append([((i + e) / N, (j + g) / M) for e, g in ((0, 0), (1, 0), (1, 1), (0, 1))])
    return o + [mesh(v2, f2, [paper('white', 'wipes', rough=.3, coat=.3, grain=.05)], None, u2, smooth=True)]


# ---------------------------------------------------------------- bags
def bag(front, W=24, H=32, D=10, color='white', side=None, handle='rope', hcol='white', rough=.5, foil=None, up=True, coat=0.0, inside='white', extend='CLIP'):
    pf = paper(color, front, foil=foil, rough=rough, coat=coat); ps = paper(color, side, rough=rough, coat=coat) if side else paper(color, rough=rough, coat=coat); inn = paper(inside, rough=.8); g = D / 2; N, M = 40, 48; o = []
    sm = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, (x - a) / (b - a))))

    def prof(y): s = g * .30 * sm(g * .6, H, y) ** 1.1; return math.sqrt(g * g - s * s), s

    def pz(x, y, sd): ex, ey = 1 - (2 * x / W) ** 2, math.sin(math.pi * min(1, max(0, y / H))); return prof(y)[0] + .012 * W * ex * ey ** .8 + .22 * noise.noise(Vector((x * .12, y * .08, sd))) * ex * ey
    for sg, sd in ((-1, 1.0), (1, 9.0)):
        v = [(x, sg * pz(x, y, sd), y) for y in (H * j / M for j in range(M + 1)) for x in (-W / 2 + W * i / N for i in range(N + 1))]; f, uv = [], []
        for j in range(M):
            for i in range(N):
                b = j * (N + 1) + i; q = [(i / N, j / M), ((i + 1) / N, j / M), ((i + 1) / N, (j + 1) / M), (i / N, (j + 1) / M)]
                if sg < 0: f.append((b, b + 1, b + N + 2, b + N + 1)); uv.append(q)
                else: f.append((b, b + N + 1, b + N + 2, b + 1)); uv.append([(1 - a, c) for a, c in (q[0], q[3], q[2], q[1])])
        s = mesh(v, f, [pf, inn], None, uv, smooth=True); m = s.modifiers.new('t', 'SOLIDIFY'); m.thickness = .045 * S; m.offset = -1; m.material_offset = 1; m.material_offset_rim = 1; o.append(s)
    for sx in (-1, 1):
        for half in (-1, 1):
            v, f, uv = [], [], []
            for j in range(M + 1):
                y = H * j / M; d, s = prof(y)
                for i in range(7): u = i / 6; v.append((sx * (W / 2 - s * u + .06 * math.sin(math.pi * u)), half * d * (1 - u), y))
            for j in range(M):
                for i in range(6):
                    b = j * 7 + i; q = [(b, b + 1, b + 8, b + 7)][0]; w = [((.5 + half * sx * .5 * (1 - (i + e) / 6)), (j + k) / M) for e, k in ((0, 0), (1, 0), (1, 1), (0, 1))]
                    if half * sx > 0: q, w = q[::-1], w[::-1]
                    f.append(q); uv.append(w)
            s = mesh(v, f, [ps, inn], None, uv); m = s.modifiers.new('t', 'SOLIDIFY'); m.thickness = .045 * S; m.offset = -1; m.material_offset = 1; o.append(s)
    o.append(box(W - .1, D - .1, .1, ps, bev=0)); a = W * .19 + .4; hz = H - 2.6 if handle in ('rope', 'ribbon') else H - 3
    cm = {'rope': plain(HEX.get(hcol, hcol), .85, bump=.0, sheen=.4), 'ribbon': plain(HEX.get(hcol, hcol), .3, sheen=.8), 'twisted': paper(hcol if hcol == 'kraft' else hcol, rough=.85), 'flat': paper(hcol, rough=.8)}[handle]; L = {'rope': 12.5, 'ribbon': 12, 'twisted': 8, 'flat': 7.5}[handle]
    for sg in (-1, 1):
        out = sg * (pz(a, hz, 1.0 if sg < 0 else 9.0)); inside_h = handle in ('twisted', 'flat'); y0 = out - sg * .3 if inside_h else out + sg * .28; yt = y0 + sg * 1.0
        path = [(-a, out - sg * .4, hz), (-a, y0, hz + .3), (-a, y0, H + L * .3), (-a * .82, yt, H + L * .84), (0, yt + sg * .2, H + L), (a * .82, yt, H + L * .84), (a, y0, H + L * .3), (a, y0, hz + .3), (a, out - sg * .4, hz)] if not inside_h else [(-a, y0, hz), (-a, y0, H + L * .35), (-a * .84, yt, H + L * .86), (0, yt, H + L), (a * .84, yt, H + L * .86), (a, y0, H + L * .35), (a, y0, hz)]
        if handle == 'rope':    # three strands twisted round each other
            cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(path) - 1)
            for p, c in zip(sp.bezier_points, path): p.co = Vector(c); p.handle_left_type = p.handle_right_type = 'AUTO'
            sp.resolution_u = 40; t = bpy.data.objects.new('p', cu); bpy.context.collection.objects.link(t); me = t.to_mesh(); P = [v.co.copy() for v in me.vertices]; bpy.data.objects.remove(t)
            for ph in range(3):
                q, ln, last = [], 0, Vector((0, 1, 0))
                for i, c in enumerate(P):
                    tn = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); ln += (c - P[i - 1]).length if i else 0; u = tn.cross(Vector((1, 0, .001))); u = u.normalized() if u.length > .05 else last; last = u; w = tn.cross(u); an = ln * 4.6 + ph * 2.0944; q.append(tuple(c + (u * math.cos(an) + w * math.sin(an)) * .19))
                o.append(tube(q, .2, cm, smooth=False, res=5))
        elif handle == 'twisted': o.append(tube(path, .24, cm))
        else: o.append(tube(path, 0, cm, flat=(1.5 if handle == 'ribbon' else 1.7, .05)))
        if not inside_h:
            for sx in (-1, 1): o.append(move(lathe([(0, .0), (.42, 0), (.46, .06)], [plain('#8f8b84' if color != 'ink' else '#2b2a29', .5)], seg=24), rx=90 * (1 if sg < 0 else -1), x=sx * a, y=out + sg * .02, z=hz))
    return o


# ---------------------------------------------------------------- promotional print
def cards(front, n, edge='red', w=8.5, d=5.5, t=.075, seed=1, color='white'):
    r = random.Random(seed); m, e = paper('white' if color == 'white' else color, front, rough=.6), paper(edge, rough=.6); o = []
    for i in range(n): c = box(w, d, t, e, bev=.01, top=m, bottom=m); o.append(move(c, x=r.uniform(-.05, .05), y=r.uniform(-.05, .05), z=i * (t + .006), rz=r.uniform(-.7, .7)))
    return o


def zfold():
    o, x, a = [], 0, 0; w, h = 9.9, 21; ang = [38, -38, 38]; X, Y = -w * 1.5 * math.cos(math.radians(38)), 0
    for i in range(3):
        q = math.radians(ang[i]); s = sheet([(0, 0), (w, 0), (w, h), (0, h)], .035, paper('white', f'leaf-{i + 1}', rough=.35, coat=.15), paper('white', f'leaf-{3 - i}', rough=.35)); o.append(move(s, x=X, y=Y, rz=ang[i])); X += w * math.cos(q); Y += w * math.sin(q)
    return o


def book(cover, w=21, d=27, t=1.1):
    pg = paper('#fbf9f4', rough=.8); c = paper('white', cover, rough=.35, coat=.2); return [move(box(w - .3, d - .4, t - .1, pg, bev=.02), z=.05, x=-.1), move(box(w, d, .05, c, bev=.01, top=c), z=t - .02), box(w, d, .05, paper('white'), bev=.01), move(box(.08, d, t, paper('red'), bev=.02), x=-w / 2)]


def open_book(left, right, w=21, d=27):
    o = []
    for sx, art in ((-1, left), (1, right)):
        n = 40; hz = lambda u: 1.5 * (math.sin(min(1, u * 3.2) * math.pi / 2) * (1 - u) ** 1.15) + .25 * (1 - u) + .06; v, f, uv = [], [], []
        for i in range(n + 1):
            u = i / n
            for y in (-d / 2, d / 2): v.append((sx * u * w, y, hz(u)))
        for i in range(n):
            q = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)][0]; g = lambda u: (1 - u) if sx < 0 else u; w4 = [(g(i / n), 0), (g((i + 1) / n), 0), (g((i + 1) / n), 1), (g(i / n), 1)]
            if sx < 0: q, w4 = q[::-1], w4[::-1]
            f.append(q); uv.append(w4)
        for k in range(5):
            if k == 0: o.append(mesh(v, f, [paper('white', art, rough=.4, coat=.1)], None, uv, smooth=True))
            else: o.append(mesh([(a, b, max(.03, c - k * .1 * (1 - abs(a) / w * .6))) for a, b, c in v], f, [paper('#f5f2ea')], None, uv, smooth=True))
    return o


def folder():
    """Open presentation folder: two leaves, a pocket on the right with an A4 sheet and a card in it."""
    w, h = 22, 31; k = paper('ink', rough=.5); o = [move(box(w, h, .06, k, bev=.01), x=w / 2 + .1), move(box(w, h, .06, k, bev=.01), x=-w / 2 - .1)]
    o.append(move(box(20, 28, .05, paper('white'), bev=.01, top=paper('white', 'sheet-a4', rough=.7)), z=.08, x=w / 2 + .3, y=1.6, rz=-1.2))
    p = sheet([(0, 0), (w, 0), (w, 11), (0, 8)], .05, paper('white', 'folder-in', rough=.5)); move(p, rx=-90); o.append(move(p, x=.1, y=-h / 2, z=.2)); return o + group(cards('card-b', 1, 'white'), x=8, y=-10.4, z=.26, rz=2)


def notebook(cover, w=15, d=21, t=1.5, band='ink'):
    r = [(x, y) for x, y in rrect(w, d, .9, -w / 2, -d / 2)]; pg = paper('#fbf9f3', rough=.8); c = paper('white', cover, rough=.55); o = []
    for zz, tt, m in ((0, .1, c), (.1, t - .2, pg), (t - .1, .1, c)):
        s = sheet(r if m is c else [(x * .985, y * .985) for x, y in r], tt, m, m, m if m is pg else c); move(s, rx=-90); o.append(move(s, z=zz + tt / 2))
    if band: o.append(move(box(.7, d + .12, t + .12, plain(HEX[band], .7), bev=.05), x=w / 2 - 1.7, z=-.02))
    return o


def swatch(w=16, d=10, t=.12, **k):
    color = k.pop('color', 'paper'); m = paper(color, **k); return [box(w, d, t, paper(color), bev=.015, top=m)]
