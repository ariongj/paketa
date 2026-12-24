"""The packs where they are used: five wide settings with real surfaces and window light.
   python places.py <regex> [--preview] [--out folder]   also writes places.json: where every pack is in the picture (percent), for the site's points."""
import argparse, json, os, re, time
import bpy
from bpy_extras.object_utils import world_to_camera_view
from pack import *
from packs import *
from scenes import BAGS, carton_cosm, pastry

W, H = 1920, 1200
SC, SPOTS = {}, []


def box_toy(): f, s = paper('white', 'toy-front', rough=.4), paper('white', 'toy-side', rough=.4); return [box(24, 9, 17, paper('white'), front=f, back=f, left=s, right=s, top=paper('red'))]


def place(name):
    def deco(fn): SC[name] = fn; return fn
    return deco


def at(product, objs, z=None, x=0, y=0, rz=0, h=.55, dx=0, **k):
    """Put a pack down and remember it: `h` = how high on the pack its point sits (share of its height)."""
    group(objs, x=x, y=y, z=z or 0, rz=rz, **k); bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]; lo, hi = [min(p[i] for p in pts) for i in range(3)], [max(p[i] for p in pts) for i in range(3)]
    if product: SPOTS.append((product, Vector(((lo[0] + hi[0]) / 2 + dx * S, lo[1], lo[2] + (hi[2] - lo[2]) * h))))
    return objs


# ---------------------------------------------------------------- surfaces
def _mat(name, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    return m, n, l, b


def _node(n, kind, inputs=(), **attrs):
    x = n.new('ShaderNode' + kind)
    for k, v in attrs.items(): setattr(x, k, v)
    for k, v in dict(inputs).items(): x.inputs[k].default_value = v
    return x


def _ramp(n, l, src, a, b, lo=.3, hi=.7):
    r = _node(n, 'ValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = lo, hi; e[0].color, e[1].color = rgb(a), rgb(b); l.new(src, r.inputs[0]); return r.outputs[0]


def _mix(n, l, f, a, b, mode='MIX'):
    x = _node(n, 'Mix'); x.data_type = 'RGBA'; x.blend_type = mode
    for i, v in ((0, f), (6, a), (7, b)):
        if hasattr(v, 'links'): l.new(v, x.inputs[i])
        else: x.inputs[i].default_value = v
    return x.outputs[2]


def _bump(n, l, b, *layers):
    last = None
    for h, strength, dist in layers:
        k = _node(n, 'Bump', {'Strength': strength, 'Distance': dist}); l.new(h, k.inputs['Height'])
        if last: l.new(last.outputs[0], k.inputs['Normal'])
        last = k
    l.new(last.outputs[0], b.inputs['Normal'])


def wood(light='#c79a6b', dark='#9a6a40', plank=13, length=170, rough=.42, seams=True):
    m, n, l, b = _mat('wood', rough); tc = _node(n, 'TexCoord')
    br = _node(n, 'TexBrick', {'Scale': 1.0, 'Mortar Size': .006 if seams else 0, 'Mortar Smooth': .3, 'Bias': 0, 'Brick Width': length * S, 'Row Height': plank * S, 'Color1': (.82, .82, .82, 1), 'Color2': (1, 1, 1, 1), 'Mortar': (.25, .2, .16, 1)}); br.offset = .37; l.new(tc.outputs['Object'], br.inputs['Vector'])
    # each plank gets its own piece of grain
    add = _node(n, 'VectorMath', operation='ADD'); sc = _node(n, 'VectorMath', operation='SCALE'); sc.inputs['Scale'].default_value = 37; l.new(br.outputs['Color'], sc.inputs[0]); l.new(tc.outputs['Object'], add.inputs[0]); l.new(sc.outputs[0], add.inputs[1])
    mp = _node(n, 'Mapping', {'Scale': (.10, 1.5, 1.5)}); l.new(add.outputs[0], mp.inputs[0]); g = _node(n, 'TexNoise', {'Scale': 2.6, 'Detail': 9, 'Roughness': .62, 'Distortion': 1.4}); l.new(mp.outputs[0], g.inputs['Vector'])
    fm = _node(n, 'Mapping', {'Scale': (.5, 26, 26)}); l.new(add.outputs[0], fm.inputs[0]); f = _node(n, 'TexNoise', {'Scale': 1.6, 'Detail': 4}); l.new(fm.outputs[0], f.inputs['Vector'])
    c = _ramp(n, l, g.outputs[0], dark, light, .36, .62); c = _mix(n, l, .35, c, _ramp(n, l, f.outputs[0], '#8d8d8d', '#ffffff', .3, .6), 'MULTIPLY'); c = _mix(n, l, .8, c, br.outputs['Color'], 'MULTIPLY'); l.new(c, b.inputs['Base Color'])
    b.inputs['Specular IOR Level'].default_value = .35; _bump(n, l, b, (f.outputs[0], .12, .01), (g.outputs[0], .10, .02), (br.outputs['Fac'], .5 if seams else 0, -.012))
    return m


def tiles(a='#efe7d8', b2='#e3d8c4', grout='#cfc6b6', w=10, h=10, offset=0.0, rough=.12):
    m, n, l, b = _mat('tiles', rough); tc = _node(n, 'TexCoord'); mp = _node(n, 'Mapping'); mp.inputs['Rotation'].default_value = (math.radians(-90), 0, 0); l.new(tc.outputs['Object'], mp.inputs[0])
    br = _node(n, 'TexBrick', {'Scale': 1.0, 'Mortar Size': .022, 'Mortar Smooth': .35, 'Bias': 0, 'Brick Width': w * S, 'Row Height': h * S, 'Color1': rgb(a), 'Color2': rgb(b2), 'Mortar': rgb(grout)}); br.offset = offset; l.new(mp.outputs[0], br.inputs['Vector'])
    no = _node(n, 'TexNoise', {'Scale': 1.3, 'Detail': 3}); l.new(tc.outputs['Object'], no.inputs['Vector']); c = _mix(n, l, .25, br.outputs['Color'], _ramp(n, l, no.outputs[0], '#c9bda6', '#ffffff', .3, .65), 'MULTIPLY'); l.new(c, b.inputs['Base Color'])
    r = _node(n, 'MapRange', {3: rough, 4: .85}); l.new(br.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], b.inputs['Roughness']); _bump(n, l, b, (no.outputs[0], .35, .05), (br.outputs['Fac'], .8, -.03))
    return m


def plaster(c='#e6dccd', c2='#d9ccb8', rough=.9):
    m, n, l, b = _mat('plaster', rough); tc = _node(n, 'TexCoord'); a = _node(n, 'TexNoise', {'Scale': .55, 'Detail': 6, 'Roughness': .65}); f = _node(n, 'TexNoise', {'Scale': 14, 'Detail': 5}); [l.new(tc.outputs['Object'], q.inputs['Vector']) for q in (a, f)]
    l.new(_ramp(n, l, a.outputs[0], c2, c, .32, .66), b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = .2; _bump(n, l, b, (a.outputs[0], .25, .08), (f.outputs[0], .16, .01)); return m


def stone(base='#ece7df', chip=('#b9a48b', '#8d8a84', '#d8b7a0'), rough=.28):
    """Terrazzo: chips of three stones in a pale ground."""
    m, n, l, b = _mat('stone', rough); tc = _node(n, 'TexCoord'); c = rgb(base)
    for i, (k, sc) in enumerate(zip(chip, (5.5, 9, 14))):
        mp = _node(n, 'Mapping', {'Location': (i * 3.1, i * 1.7, i * .9)}); l.new(tc.outputs['Object'], mp.inputs[0]); v = _node(n, 'TexVoronoi', {'Scale': sc * .55, 'Randomness': 1}); l.new(mp.outputs[0], v.inputs['Vector']); r = _node(n, 'ValToRGB'); e = r.color_ramp; e.interpolation = 'CONSTANT'; e.elements[0].color = (1, 1, 1, 1); e.elements[1].position = .20 + .02 * i; e.elements[1].color = (0, 0, 0, 1); l.new(v.outputs['Distance'], r.inputs[0]); c = _mix(n, l, r.outputs[0], c, rgb(k))
    l.new(c, b.inputs['Base Color']); b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .15; return m


def cloth(c='#e9e4da', c2=None, stripe=0):
    m, n, l, b = _mat('cloth', .95); tc = _node(n, 'TexCoord'); w = _node(n, 'TexNoise', {'Scale': 60, 'Detail': 2}); l.new(tc.outputs['Object'], w.inputs['Vector']); b.inputs['Sheen Weight'].default_value = .4; b.inputs['Base Color'].default_value = rgb(c); _bump(n, l, b, (w.outputs[0], .7, .03)); return m


# ---------------------------------------------------------------- things that belong there
def room(c, y=-330):
    """What a mirror sees: a plain wall behind the camera that takes no light away."""
    o = wall(plain(c, .9), y, -100, 900, 700); o.visible_shadow = o.visible_diffuse = False; return o


def slab(w, d, h, m, z=0, y=0, x=0, bev=.25): return [move(box(w, d, h, m, bev=bev), x=x, y=y, z=z)]
def wall(m, y=40, z=-60, w=420, h=320): return move(mesh([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [(0, 1, 2, 3)], [m]), y=y, z=z)


def leaf(L, w, mat, bend=.3):
    n = 10; v, f = [], []
    for i in range(n + 1):
        t = i / n; r = w * math.sin(math.pi * min(1, t * 1.02)) ** .8 * (1 - .35 * t); z = L * t; y = bend * L * t * t
        v += [(-r, y + .12 * r, z), (0, y, z), (r, y + .12 * r, z)]
    for i in range(n): a = 3 * i; f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    return mesh(v, f, [mat], smooth=True)


def plant(r0=6, h=12, leaves=16, L=24, seed=1, pot='#d9cfc0', green='#3d5a3a', w=3.0):
    q = random.Random(seed); m = plain(green, .45, sss=.08, coat=.08, bump=.05, scale=6); p = plain(pot, .75, bump=.12, scale=9)
    o = [lathe([(0, 0), (r0 * .74, 0), (r0 * .8, .4), (r0, h - .4), (r0, h), (r0 - .6, h), (r0 - .8, h - 1.4)], [p]), move(lathe([(0, 0), (r0 - .8, 0)], [plain('#3b2c22', .95, bump=.6, scale=20)]), z=h - 1.4)]
    for i in range(leaves): s = q.uniform(.65, 1.1); o.append(move(leaf(L * s, w * s, m, q.uniform(.25, .9)), rx=q.uniform(-4, 8), rz=360 * i / leaves + q.uniform(-16, 16), z=h - 1.6))
    return o


def vase(h=17, r=5.2, c='#cdbca4', stems=9, seed=3, tone='#b89a6c'):
    q = random.Random(seed); o = [lathe([(0, 0), (r * .6, 0), (r, h * .32), (r * .92, h * .55), (r * .36, h * .82), (r * .42, h), (r * .32, h), (r * .28, h * .84)], [plain(c, .7, bump=.15, scale=8)])]; m = plain(tone, .9)
    for i in range(stems):
        a, s = 360 * i / stems + q.uniform(-20, 20), q.uniform(5, 13); hh = h + q.uniform(14, 27); x, y = s * math.cos(math.radians(a)), s * math.sin(math.radians(a)); o.append(tube([(0, 0, h * .5), (x * .25, y * .25, h + 4), (x * .7, y * .7, (h + hh) / 2), (x, y, hh)], .09, m, res=2))
        for k in range(11): t = k / 11; o.append(ball(.34 * (1 - .4 * t), m, x * (.82 + .2 * t) + q.uniform(-.5, .5), y * (.82 + .2 * t) + q.uniform(-.5, .5), hh - 5 + 6 * t, sz=2.1, seg=10))
    return o


def towels(n=3, w=26, d=17, c=('#efe9de', '#d9b9a4', '#efe9de')):
    o = []
    for i in range(n): b = bevel(box(w - i * .6, d, 4.2, cloth(c[i % len(c)]), bev=0), 1.9, 6); o.append(move(displace(b, .35, 9, 1) or b, z=i * 4.0))
    return o


def mug(c='#efe8dc', coffee=True, saucer=True):
    m = plain(c, .3, coat=.4, bump=.04, scale=6); o = [lathe([(0, .5), (2.6, .5), (3.6, 2.2), (4.0, 6.4), (3.75, 6.4), (3.4, 2.4), (2.4, 1.0), (0, 1.0)], [m]), tube([(3.75, 0, 5.4), (5.6, 0, 5.2), (5.9, 0, 3.6), (4.6, 0, 2.3), (3.6, 0, 2.2)], .38, m)]
    if coffee: o.append(lathe([(0, 5.5), (3.75, 5.5)], [plain('#2e160b', .12)])); o.append(lathe([(3.1, 5.51), (3.78, 5.52)], [plain('#8a5a33', .3)]))
    if saucer: o.append(lathe([(0, 0), (4, 0), (7.4, 1.0), (7.3, 1.2), (4, .45), (0, .45)], [m]))
    return o


def bread(L=20, r=4.2, seed=1):
    m, n, l, b = _mat('crust', .75); tc = _node(n, 'TexCoord'); no = _node(n, 'TexNoise', {'Scale': 1.6, 'Detail': 8, 'Roughness': .7}); l.new(tc.outputs['Object'], no.inputs['Vector']); l.new(_ramp(n, l, no.outputs[0], '#7a3f18', '#d9a05c', .35, .68), b.inputs['Base Color']); _bump(n, l, b, (no.outputs[0], .6, .12))
    o = ball(r, m, sx=L / 2 / r, sy=1.0, sz=.72, z=r * .68); return [o]


def frame_window(x=-150, y=-95, rot=52, sun=5.2, elev=33, azim=-52, soft=1.6, warm=(1, .90, .76)):
    """Sunlight through a window with bars: the bars stay out of the picture, their soft shadow falls on wall and table."""
    d = bpy.data.lights.new('sun', 'SUN'); d.energy = sun; d.angle = math.radians(soft); d.color = warm; o = bpy.data.objects.new('sun', d); bpy.context.collection.objects.link(o)
    a, e = math.radians(azim - 90), math.radians(elev); v = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); return v


def bars(v, center=(0, 38, 30), dist=230, panes=(3, 3), pane=(34, 38), bar=4, big=520):
    """The window itself, `dist` cm from `center` toward the sun, facing it."""
    pw, ph = pane; nx, ny = panes; w, h = nx * pw + (nx + 1) * bar, ny * ph + (ny + 1) * bar; holes = [[(-w / 2 + bar + i * (pw + bar), -h / 2 + bar + j * (ph + bar)), (-w / 2 + bar + i * (pw + bar) + pw, -h / 2 + bar + j * (ph + bar)), (-w / 2 + bar + i * (pw + bar) + pw, -h / 2 + bar + j * (ph + bar) + ph), (-w / 2 + bar + i * (pw + bar), -h / 2 + bar + j * (ph + bar) + ph)] for i in range(nx) for j in range(ny)]
    o = sheet([(-big, -big), (big, -big), (big, big), (-big, big)], .5, plain('#999999'), holes=holes); q = v.to_track_quat('-Y', 'Z').to_matrix().to_4x4(); o.matrix_world = Matrix.Translation(Vector(center) * S + v * dist * S) @ q; o.visible_camera = False; o.visible_diffuse = o.visible_glossy = o.visible_transmission = False; return o


def soft(x, y, z, w, h, e, target=(0, 0, 14), color=(1, 1, 1), shiny=True):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy, d.color = w * S, h * S, e, color; o = bpy.data.objects.new('a', d); bpy.context.collection.objects.link(o); p = Vector((x, y, z)) * S; o.location = p; o.rotation_euler = (Vector(target) * S - p).to_track_quat('-Z', 'Y').to_euler(); o.visible_glossy = shiny; return o


def world(strength=.32, color=(.90, .94, 1)):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = strength


# ---------------------------------------------------------------- the five settings
def mirror(r=17, x=0, y=33, z=34): return [move(o, rx=90, x=x, y=y, z=z) for o in (lathe([(0, 0), (r, 0), (r, .4)], [plain('#dfe4e6', .02, metal=1)], seg=160, smooth=False), torus(r, .55, plain('#b08d57', .28, metal=1)))]


def basket(w=36, d=24, h=21):
    m = wood('#b98d5e', '#8c6238', plank=300, seams=False, rough=.7); o = [box(w - 2, d - 2, 1, m, taper=1)]
    for k in range(7): z = 1.2 + k * 2.9; q = 1 + .10 * z / h; o.append(tube([(x * q, y * q, z) for x, y in rrect(w - 2, d - 2, 5, -(w - 2) / 2, -(d - 2) / 2, 3)], 1.25, m, cyclic=True))
    return o + [move(bevel(box(w - 5, d - 5, 7, cloth('#efe9de'), bev=0), 2.8, 6), z=h - 7, rz=2), move(bevel(box(w * .5, d - 8, 5, cloth('#9db7ab'), bev=0), 2.2, 6), z=h - 1.5, x=-4, rz=-9)]


def soap(c='#d9b48f'): return [bevel(box(8, 5.4, 2.6, plain(c, .5, sss=.25), bev=0), 1.0, 5)]
def turned(art):
    """The same artwork upside down: a closed lid is read from the other side than an open one."""
    out = os.path.join(ART, art + '-turned.png')
    if not os.path.exists(out): from PIL import Image; Image.open(os.path.join(ART, art + '.png')).rotate(180).save(out)
    return art + '-turned'


def shut(k, w, d, h, core='kraft'): return mailer(turned(f'mailer-top-{k}'), 'mailer-inside-red', f'mailer-side-{k}', w, d, h, 0, edge='ink' if k == 'dark' else 'white', core=core)
def tag_rail(w, y, z): return [move(box(w, .35, 3.2, plain('#fbfaf7', .35), bev=.05), y=y, z=z)] + [move(box(6.5, .1, 2.4, paper(c), bev=.02), x=x, y=y - .25, z=z + .4) for x, c in ((-52, 'butter'), (-27, 'white'), (-3, 'white'), (21, 'butter'), (46, 'white'))]


@place('ushqim')
def _():
    slab(420, 135, 6, wood(), z=-6, y=-28); wall(tiles(), y=39); slab(118, 18, 3, wood('#a9794c', '#7b5030', plank=20), z=41, y=30, x=34)
    at('p-qese-kraft', BAGS['kraft'](), x=-44, y=17, rz=-9, h=.4)
    group(octagon_box(), x=-10, y=14, rz=4); group(octagon_box(), x=-10, y=14, z=4.45, rz=-5); at('p-kuti-pice', octagon_box(), x=-10, y=14, z=8.9, rz=8, h=.5, dx=4)
    at('p-kuti-takeaway', gable('take-front', 'take-side', 'take-roof'), x=-31, y=-12, rz=10, h=.62)
    at('p-mbajtese-patatesh', scoop(), x=-11.5, y=-14, rz=-4, h=.3)
    at('p-mbajtese-gotash', carrier(), x=22, y=10, rz=-10, h=.8)
    at('p-kuti-embelsirash', pastry(), x=40, y=-8, rz=16, h=.55)
    at('p-mbajtese-donuti', donut_holder('#e98d96', 5), x=12, y=-17, rz=-8, h=.3)
    group(slab(38, 22, 1.8, wood('#8a5a36', '#5e3a20', plank=40, seams=False), bev=.5), x=62, y=17, rz=-8); group(bread(25, 5), x=57, y=15, z=1.8, rz=14); group(bread(21, 4.6, 2), x=69, y=20, z=1.8, rz=-24)
    for i, x in enumerate((-14, -4, 6)): group(cup(['cupwrap', 'cupwrap-b', 'cupwrap'][i], h=11.5, turn=40 * i), x=x, y=30, z=44)
    group(plant(5.5, 11, 18, 19, 4), x=46, y=30, z=44); group(mug(coffee=False, saucer=False), x=24, y=29, z=44, rz=40)
    v = frame_window(elev=30, azim=-50); bars(v, (-4, 38, 30)); world(.42); soft(-150, -110, 110, 150, 120, 2600, (0, 5, 10), (1, .97, .93)); camera((1, 4, 19.5), 198, -4, 13, lens=58, fstop=2.8)


@place('raft')
def _():
    board = wood('#d2ab7c', '#a97d50', plank=26); wall(plaster('#8fa596', '#7d9485'), y=24); slab(420, 90, 4, board, z=-4, y=-18); slab(420, 28, 3, board, z=43, y=10); tag_rail(420, -4.4, 43)
    at('p-qese-blerjesh', BAGS['shop'](), x=-42, y=8, rz=-6, h=.42)
    at('p-kuti-lodrash', box_toy(), x=6, y=10, rz=5, h=.55); group(box_toy(), x=33, y=12, rz=-3)
    at('p-kuti-mailer', shut('dark', 26, 19, 8), x=45, y=-11, rz=-12, h=.5)
    at('p-kuti-cokollate', drawer_chocolate(6), x=-6, y=-13, rz=8, h=.6)
    for i, x in enumerate((-52, -39.5, -27)): at('p-kuti-caji' if i == 1 else None, tea_box('ab'[i % 2]), x=x, y=5 + i % 2 * .4, z=46, rz=(-2, 1.5, -1)[i], h=.5)
    for i, x in enumerate((-13, -3.6, 5.8)): at('p-etiketa-ushqimore' if i == 1 else None, jar('jam-b' if i % 2 else 'jam-a', *(('#3a1030', '#5b2333') if i % 2 else ())), x=x, y=4, z=46, rz=(3, -4, 2)[i], h=.45)
    for i, x in enumerate((17, 24.6, 32.2)): at('p-shrink-sleeve' if i == 1 else None, yogurt('yogurt-b' if i % 2 else 'yogurt-a', '#d23517' if i % 2 else '#fbfaf7'), x=x, y=4, z=46, rz=(5, -8, 9)[i], h=.5)
    for i, x in enumerate((43, 52)): at('p-etiketa-vaj' if i == 0 else None, oil(), x=x, y=5, z=46, rz=(5, -7)[i], h=.4)
    v = frame_window(sun=3.6, elev=38, azim=-40, soft=3, warm=(1, .94, .85)); bars(v, (0, 20, 40), pane=(50, 60), panes=(3, 2), bar=5); world(.5); soft(-90, -170, 120, 180, 100, 3600, (0, 5, 30), (1, .97, .93)); soft(110, -160, 60, 120, 120, 1500, (0, 0, 20)); camera((0, 4, 31), 222, 3, 6, lens=58, fstop=2.8)


@place('banjo')
def _():
    slab(420, 100, 6, stone(), z=-6, y=-14); wall(plaster('#e3bfae', '#d5ab98'), y=34); mirror(17, 16, 33, 34); room('#e6cdbf')
    group(towels(3), x=-46, y=14, rz=8); at(None, soap(), x=-46, y=13, z=12.2, rz=-14)
    group(vase(19, 5.6), x=-23, y=20)
    at('p-kuti-kozmetike', carton_cosm(), x=-13, y=2, rz=-10, h=.5); group(cream_tube(), x=-5, y=-5, rz=10)
    at('p-etiketa-kozmetike', pump(), x=7, y=5, rz=-4, h=.4)
    group([lathe([(0, 0), (10.6, 0), (11, .5), (11, 1.5), (10.5, 1.5), (10.4, .7), (0, .7)], [plain('#b08d57', .3, metal=1)], seg=128)], x=25, y=-1); at('p-etiketa-transparente', perfume(), x=25, y=-1, z=.75, rz=-14, h=.5)
    at('p-qese-luksoze', BAGS['lux'](), x=46, y=14, rz=-12, h=.42)
    at('p-kuti-dhurate', shut('sky', 20, 15, 6), x=-32, y=-11, rz=16, h=.5)
    v = frame_window(elev=34, azim=-56, sun=4.6); bars(v, (0, 33, 26), pane=(26, 34)); world(.46); soft(-140, -110, 100, 150, 120, 2300, (0, 5, 10), (1, .97, .94), shiny=False); camera((2, 4, 18), 178, -3, 10, lens=58, fstop=2.4)


@place('lavanderi')
def _():
    slab(420, 100, 5, wood('#dcc3a0', '#b7966c'), z=-5, y=-14); wall(tiles('#8fae9f', '#7d9f8f', '#d9ddd4', 7, 15, .5, .1), y=34); slab(420, 17, 2.6, wood('#dcc3a0', '#b7966c', plank=20), z=45, y=25)
    at('p-etiketa-detergjent', jug(), x=-14, y=6, rz=-8, h=.35); group(jug('sky'), x=7, y=14, rz=-3)
    group(basket(), x=-47, y=12, rz=7)
    at('p-etiketa-letra-lagura', group(wipes_pack(), rx=27, z=3.1), x=17, y=-13, rz=-7, h=.55); group([lathe([(0, 0), (2.7, 0), (3.1, .5), (3.1, 19.5), (2.7, 20), (0, 20)], [cloth('#d9b9a4')])], ry=90, x=7, y=-5.6, z=3.1, rz=-7)
    at('p-etiketa-kozmetike', pump(), x=26, y=8, rz=-6, h=.4)
    at('p-kuti-mailer', shut('red', 28, 20, 13), x=47, y=8, rz=-12, h=.5)
    group(towels(2, 24, 15, ('#efe9de', '#c7d3ca')), x=-24, y=-15, rz=-7); group(soap('#e6ddc8'), x=-22, y=-15, z=8.2, rz=20)
    group(towels(4, 27, 15, ('#efe9de', '#d9b9a4', '#efe9de', '#c7d3ca')), x=-32, y=24, z=47.6); group(plant(5, 10, 18, 17, 9, '#efe8dc'), x=18, y=25, z=47.6)
    v = frame_window(elev=32, azim=-54, sun=4.4); bars(v, (0, 33, 28)); world(.5); soft(-150, -110, 100, 150, 120, 2500, (0, 5, 12), (1, .98, .95)); camera((1, 4, 19), 190, -3, 14, lens=58, fstop=2.8)


@place('tavoline')
def _():
    slab(420, 300, 5, wood('#d9bf9c', '#bb9b74', plank=34, length=400), z=-5, y=20)
    at('p-katalog', open_book('cata-l', 'cata-r'), x=0, y=6, rz=-7, h=.9, dx=8); at(None, book('cata-cover'), x=-40, y=17, rz=13)
    at('p-dosje', folder(), x=43, y=13, rz=9, h=1, dx=-6)
    group(notebook('note-cover-b', band='red'), x=-32, y=-19, rz=-16); at('p-blloqe', notebook('note-cover'), x=-29, y=-21, z=1.55, rz=7, h=1)
    p = plain('#191817', .3, coat=.3); q = lathe([(0, 0), (.12, .3), (.42, 1.6), (.45, 1.7), (.45, 13.4), (.3, 13.9), (0, 14)], [p]); move(move(q, rx=90), x=-15.5, y=-14, z=.46, rz=-24)
    at('p-kartevizita', cards('card-a', 22, 'red', color='ink'), x=13, y=-20, rz=13, h=1); at(None, cards('card-b', 9, 'red'), x=24.5, y=-23, rz=-12)
    at('p-fletepalosje', zfold(), x=-9, y=34, rz=5, h=.5)
    group(mug(), x=42, y=-19, rz=-30); group(plant(6.5, 11, 20, 24, 6, '#d9cfc0'), x=-60, y=44); group([move(sheet(rrect(32, 22, 1.6, -16, -11), 1.5, plain('#b9bcc1', .34, metal=.85, bump=.03, scale=90)), rx=-90, z=.8)], x=24, y=41, rz=-6)
    v = frame_window(x=0, elev=36, azim=-62, sun=5.4); bars(v, (0, 0, 0), pane=(36, 44)); world(.5); soft(-150, -90, 130, 150, 120, 2500, (0, 5, 0), (1, .98, .95)); camera((1, 7, 2), 190, 0, 44, lens=58, fstop=4)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('match', nargs='?', default='.'); ap.add_argument('--preview', action='store_true'); ap.add_argument('--out', default='renders'); ap.add_argument('--samples', type=int, default=110); a = ap.parse_args()
    f = os.path.join(a.out, 'places.json'); spots = json.load(open(f)) if os.path.exists(f) else {}
    for name, fn in SC.items():
        if not re.search(a.match, name): continue
        t = time.time(); reset(); SPOTS.clear(); fn(); bpy.context.view_layer.update(); k = .4 if a.preview else 1; sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = W, H
        spots[name] = [[p, *(round(100 * c, 2) for c in (lambda q: (q.x, 1 - q.y))(world_to_camera_view(sc, sc.camera, v)))] for p, v in SPOTS]
        path = os.path.abspath(os.path.join(a.out, 'vend', name + '.png')); os.makedirs(os.path.dirname(path), exist_ok=True); render(path, int(W * k), int(H * k), 28 if a.preview else a.samples, exposure=.1)
        json.dump(spots, open(f, 'w'), indent=1); print(f'OK {name} {time.time() - t:.0f}s', spots[name], flush=True)
