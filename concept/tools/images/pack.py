"""Building blocks for the product pictures: papers, foils, folded board, bottles, rolls and a photo studio. Sizes in cm."""
import math, os, random
import bpy
from mathutils import Matrix, Vector, noise

S = 0.1                                       # 1 Blender unit = 10 cm
ART = os.environ.get('ART', 'art')
HEX = dict(red='#d23517', ink='#191817', paper='#f6f3ed', butter='#f2c14b', pink='#f2b9b0', green='#1d4b39', sky='#aed0e6', cobalt='#2846c4', mint='#bfe0cf',
           plum='#5b2333', orange='#ec6a2c', cream='#f3e7d0', white='#fbfaf7', kraft='#c0935c', grey='#c9c8c6')


def rgb(c):
    c = HEX.get(c, c).lstrip('#')
    return tuple(((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in (int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- materials
def _img(name):
    return bpy.data.images.load(os.path.join(ART, name + '.png'), check_existing=True)


def paper(color='white', art=None, foil=None, foil_color='#e2b04a', emboss=None, gloss=None, rough=0.55, coat=0.0, grain=0.5, metal=0.0, extend='CLIP', uvmap=None):
    """Board or paper: base colour, printed `art` (PNG with alpha) on top, optional masks for hot foil, embossing and spot UV."""
    m = bpy.data.materials.new('paper'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.12
    b.inputs['Specular IOR Level'].default_value = 0.4
    uv = n.new('ShaderNodeUVMap')

    def tex(name):
        t = n.new('ShaderNodeTexImage'); t.image = _img(name); t.extension = extend; t.interpolation = 'Cubic'; l.new(uv.outputs[0], t.inputs[0]); return t

    def mix(fac, a, bb):
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'
        l.new(fac, x.inputs[0]) if not isinstance(fac, (int, float)) else setattr(x.inputs[0], 'default_value', fac)
        for s, v in ((6, a), (7, bb)):
            l.new(v, x.inputs[s]) if hasattr(v, 'links') else setattr(x.inputs[s], 'default_value', v)
        return x.outputs[2]

    def mixf(fac, a, bb):
        x = n.new('ShaderNodeMix'); x.data_type = 'FLOAT'; l.new(fac, x.inputs[0])
        for s, v in ((2, a), (3, bb)):
            l.new(v, x.inputs[s]) if hasattr(v, 'links') else setattr(x.inputs[s], 'default_value', v)
        return x.outputs[0]

    obj = n.new('ShaderNodeTexCoord')
    col = rgb(color)
    kraft = color == 'kraft'
    fib = n.new('ShaderNodeTexNoise'); fib.inputs['Scale'].default_value = 90; fib.inputs['Detail'].default_value = 6; l.new(obj.outputs['Object'], fib.inputs[0])
    if kraft:   # fibres and flecks
        st = n.new('ShaderNodeMapping'); st.inputs['Scale'].default_value = (1, 9, 9); l.new(obj.outputs['Object'], st.inputs[0])
        f2 = n.new('ShaderNodeTexNoise'); f2.inputs['Scale'].default_value = 22; f2.inputs['Detail'].default_value = 8; l.new(st.outputs[0], f2.inputs[0])
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0.35; r.inputs[2].default_value = 0.7; l.new(f2.outputs[0], r.inputs[0])
        col = mix(r.outputs[0], tuple(c * 0.86 for c in col[:3]) + (1,), tuple(min(1, c * 1.1) for c in col[:3]) + (1,))
    rough_s = metal_s = None
    if art:
        a = tex(art); col = mix(a.outputs['Alpha'], col, a.outputs['Color'])
    if foil:
        f = tex(foil); col = mix(f.outputs['Alpha'], col, rgb(foil_color)); metal_s = f.outputs['Alpha']; rough_s = mixf(f.outputs['Alpha'], rough, 0.22)
    if gloss:
        q = tex(gloss); rough_s = mixf(q.outputs['Alpha'], rough, 0.06); l.new(q.outputs['Alpha'], b.inputs['Coat Weight'])
    l.new(col, b.inputs['Base Color']) if hasattr(col, 'links') else setattr(b.inputs['Base Color'], 'default_value', col)
    if metal_s: l.new(metal_s, b.inputs['Metallic'])
    if rough_s: l.new(rough_s, b.inputs['Roughness'])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.10 * grain * (2 if kraft else 1); bump.inputs['Distance'].default_value = 0.004
    l.new(fib.outputs[0], bump.inputs['Height']); last = bump
    for mask, h in ((emboss, 0.035), (foil, -0.006), (gloss, 0.008)):
        if mask:
            e = tex(mask); k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = 1.0 if mask == emboss else 0.6; k.inputs['Distance'].default_value = abs(h); k.invert = h < 0
            l.new(e.outputs['Alpha'], k.inputs['Height']); l.new(last.outputs[0], k.inputs['Normal']); last = k
    l.new(last.outputs[0], b.inputs['Normal'])
    return m


def plain(color, rough=0.4, metal=0.0, coat=0.0, trans=0.0, ior=1.45, sss=0.0, bump=0.0, scale=40, sheen=0.0, alpha=1.0):
    m = bpy.data.materials.new('plain'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    for k, v in {'Base Color': rgb(color), 'Roughness': rough, 'Metallic': metal, 'Coat Weight': coat, 'Coat Roughness': 0.06, 'Transmission Weight': trans, 'IOR': ior, 'Subsurface Weight': sss, 'Sheen Weight': sheen, 'Alpha': alpha}.items():
        b.inputs[k].default_value = v
    if sss: b.inputs['Subsurface Radius'].default_value = (0.05, 0.03, 0.02)
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 5
        c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs[0])
        k = n.new('ShaderNodeBump'); k.inputs['Strength'].default_value = bump; k.inputs['Distance'].default_value = 0.02; l.new(t.outputs[0], k.inputs['Height']); l.new(k.outputs[0], b.inputs['Normal'])
    return m


def glass(color='#f4f8f6', rough=0.02, density=0.0):
    m = plain(color, rough=rough, trans=1.0, ior=1.47)
    if density:
        n, l = m.node_tree.nodes, m.node_tree.links; v = n.new('ShaderNodeVolumeAbsorption'); v.inputs[0].default_value = rgb(color); v.inputs[1].default_value = density
        l.new(v.outputs[0], n['Material Output'].inputs['Volume'])
    return m


# ---------------------------------------------------------------- geometry
def _obj(name, mesh, mats=()):
    o = bpy.data.objects.new(name, mesh); bpy.context.collection.objects.link(o)
    for m in mats: mesh.materials.append(m)
    return o


def mesh(verts, faces, mats, idx=None, uvs=None, smooth=False, name='mesh'):
    me = bpy.data.meshes.new(name); me.from_pydata([Vector(v) * S for v in verts], [], faces); me.update()
    o = _obj(name, me, mats)
    if idx: me.polygons.foreach_set('material_index', idx)
    if uvs:
        lay = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for k, li in enumerate(p.loop_indices): lay.data[li].uv = uvs[p.index][k]
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o


def bevel(o, w=0.05, seg=2):
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = w * S; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = 0.6; b.harden_normals = False
    return o


def move(o, x=0, y=0, z=0, rz=0, rx=0, ry=0):
    """Rotate about the object's own origin (degrees, z last), then place it (cm)."""
    o.matrix_world = Matrix.Translation(Vector((x, y, z)) * S) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ o.matrix_world
    return o


def group(objs, **k):
    for o in objs: move(o, **k)
    return objs


FACE = {'front': ((0, 1, 5, 4)), 'right': ((1, 2, 6, 5)), 'back': ((2, 3, 7, 6)), 'left': ((3, 0, 4, 7)), 'top': ((4, 5, 6, 7)), 'bottom': ((3, 2, 1, 0))}


def box(w, d, h, base=None, bev=0.06, taper=1.0, **faces):
    """Closed box standing on z = 0, centred in x and y. Named faces take a material; `taper` scales the bottom."""
    base = base or paper('white')
    a, b, c, e = w / 2 * taper, d / 2 * taper, w / 2, d / 2
    v = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-c, -e, h), (c, -e, h), (c, e, h), (-c, e, h)]
    mats, idx, fs = [base], [], []
    for k, f in FACE.items():
        fs.append(f)
        if faces.get(k): mats.append(faces[k]); idx.append(len(mats) - 1)
        else: idx.append(0)
    o = mesh(v, fs, mats, idx, [[(0, 0), (1, 0), (1, 1), (0, 1)]] * 6, name='box')
    return bevel(o, bev)


def sheet(pts, t=0.05, front=None, back=None, edge=None, holes=(), rect=None, curve=None):
    """Flat board cut to an outline in the x–z plane, facing -y, `t` cm thick. `rect` = (x0, z0, x1, z1) mapped onto the artwork."""
    front = front or paper('white'); back = back or front; edge = edge or back
    cu = bpy.data.curves.new('sheet', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = t / 2 * S
    for ring in (pts, *holes):
        sp = cu.splines.new('POLY'); sp.points.add(len(ring) - 1)
        for p, (x, y) in zip(sp.points, ring): p.co = (x * S, y * S, 0, 1)
        sp.use_cyclic_u = True
    tmp = bpy.data.objects.new('tmp', cu); bpy.context.collection.objects.link(tmp)
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(tmp)
    me.transform(Matrix.Rotation(math.radians(90), 4, 'X')); me.materials.clear()
    o = _obj('sheet', me, (front, back, edge))
    xs = [p[0] for p in pts]; zs = [p[1] for p in pts]; x0, z0, x1, z1 = rect or (min(xs), min(zs), max(xs), max(zs))
    lay = me.uv_layers.new(name='UVMap') if not me.uv_layers else me.uv_layers[0]; lay.name = 'UVMap'
    for p in me.polygons:
        p.material_index = 0 if p.normal.y < -0.5 else 1 if p.normal.y > 0.5 else 2
        p.use_smooth = False
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co / S; u = (c.x - x0) / (x1 - x0); lay.data[li].uv = (1 - u if p.material_index == 1 else u, (c.z - z0) / (z1 - z0))
    return o


def rrect(w, h, r=0.5, x=0, y=0, n=6):
    out = []
    for cx, cy, a in ((x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180), (x + w - r, y + r, 270)):
        out += [(cx + r * math.cos(math.radians(a + 90 * k / n)), cy + r * math.sin(math.radians(a + 90 * k / n))) for k in range(n + 1)]
    return out


def lathe(profile, mats, seg=96, split=None, u0=0.0, squash=1.0, name='lathe', smooth=True):
    """Turn a profile [(r, z)…]. `split` = list of (z limit, material index) from the bottom up."""
    v, f, uv, idx = [], [], [], []
    zmin, zmax = min(p[1] for p in profile), max(p[1] for p in profile); zmax = max(zmax, zmin + 1e-6)
    for r, z in profile:
        for k in range(seg): a = 2 * math.pi * k / seg - math.pi / 2; v.append((r * math.cos(a), r * squash * math.sin(a), z))
    for j in range(len(profile) - 1):
        for k in range(seg):
            q = (k + 1) % seg; f.append((j * seg + k, j * seg + q, (j + 1) * seg + q, (j + 1) * seg + k))
            va, vb = ((profile[j + i][1] - zmin) / (zmax - zmin) for i in (0, 1)); uv.append([(k / seg + u0, va), ((k + 1) / seg + u0, va), ((k + 1) / seg + u0, vb), (k / seg + u0, vb)])
            zc = (profile[j][1] + profile[j + 1][1]) / 2; mi = 0
            for lim, m in split or (): mi = m if zc > lim else mi
            idx.append(mi)
    o = mesh(v, f, mats, idx, uv, smooth=smooth, name=name)
    return o


def wrap(r, z0, h, arc, mat, squash=1.0, gap=0.03, seg=48, a0=0.0, edge=0.0):
    """A label lying on a cylinder: `arc` degrees wide, centred on the front (-y)."""
    v, f, uv = [], [], []
    for j in range(2):
        for k in range(seg + 1):
            a = math.radians(-90 + a0 - arc / 2 + arc * k / seg); v.append(((r + gap) * math.cos(a), (r + gap) * squash * math.sin(a), z0 + j * h))
    for k in range(seg):
        f.append((k, k + 1, seg + 2 + k, seg + 1 + k)); uv.append([(k / seg, 0), ((k + 1) / seg, 0), ((k + 1) / seg, 1), (k / seg, 1)])
    o = mesh(v, f, [mat], None, uv, smooth=True, name='label'); m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = 0.015 * S; m.offset = 1
    return o


def tube(points, r, mat, cyclic=False, res=8, smooth=True, flat=None):
    """Rope, handle or wire through points (cm); `flat` = (w, t) gives a flat strip instead of a round section."""
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.resolution_u = 12
    sp = cu.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        sp.bezier_points.add(len(points) - 1)
        for p, c in zip(sp.bezier_points, points): p.co = Vector(c) * S; p.handle_left_type = p.handle_right_type = 'AUTO'
    else:
        sp.points.add(len(points) - 1)
        for p, c in zip(sp.points, points): p.co = (*(Vector(c) * S), 1)
    sp.use_cyclic_u = cyclic
    if flat:
        prof = bpy.data.curves.new('prof', 'CURVE'); prof.dimensions = '2D'; ps = prof.splines.new('POLY'); w, t = flat; ring = [(-w / 2, -t / 2), (w / 2, -t / 2), (w / 2, t / 2), (-w / 2, t / 2)]
        ps.points.add(3)
        for p, (x, y) in zip(ps.points, ring): p.co = (x * S, y * S, 0, 1)
        ps.use_cyclic_u = True; po = bpy.data.objects.new('prof', prof); bpy.context.collection.objects.link(po); po.hide_render = True
        cu.bevel_mode = 'OBJECT'; cu.bevel_object = po
    else: cu.bevel_depth = r * S; cu.bevel_resolution = res
    cu.use_fill_caps = True; sp.use_smooth = not flat
    o = bpy.data.objects.new('tube', cu); bpy.context.collection.objects.link(o); cu.materials.append(mat); return o


def ball(r, mat, x=0, y=0, z=0, sx=1, sy=1, sz=1, seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r * S); o = bpy.context.object
    o.data.materials.append(mat); bpy.ops.object.shade_smooth(); o.matrix_world = Matrix.Diagonal((sx, sy, sz, 1)); return move(o, x, y, z)


def torus(R, r, mat, x=0, y=0, z=0):
    bpy.ops.mesh.primitive_torus_add(major_radius=R * S, minor_radius=r * S, major_segments=72, minor_segments=32); o = bpy.context.object
    o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return move(o, x, y, z)


def displace(o, strength, size, seed=0):
    t = bpy.data.textures.new('d', 'CLOUDS'); t.noise_scale = size * S; m = o.modifiers.new('d', 'DISPLACE'); m.texture = t; m.strength = strength * S; m.mid_level = 0.5; m.texture_coords = 'GLOBAL' if seed else 'LOCAL'
    return o


# ---------------------------------------------------------------- studio
def studio(bg='#e9e6e1', key=1.0, size=60, soft=26, angle=-42, fill=0.55, ambient=1.0):
    """Seamless backdrop, a large soft key light from the left, a weaker fill and a strip behind for the edges."""
    sc = bpy.context.scene
    m = plain(bg, rough=0.9); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.15
    W, R = 420, 60; prof = [(-260, 0), (130, 0)] + [(130 + R * math.sin(math.radians(a)), R - R * math.cos(math.radians(a))) for a in range(6, 91, 6)] + [(130 + R, 320)]
    v = [(x, y, z) for y, z in prof for x in (-W, W)]; f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    mesh(v, f, [m], smooth=True, name='backdrop')

    def area(x, y, z, sx, sy, e, target=(0, 0, 8), color=(1, 1, 1)):
        d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy, d.color = sx * S, sy * S, e, color
        o = bpy.data.objects.new('a', d); bpy.context.collection.objects.link(o); p = Vector((x, y, z)) * S; o.location = p; o.rotation_euler = (Vector(target) * S - p).to_track_quat('-Z', 'Y').to_euler(); return o
    a = math.radians(angle - 90); D = 95 * size / 60
    area(D * math.cos(a) * 1.0, D * math.sin(a), 88 * size / 60, soft * 1.5, soft * 1.5, 620 * key * (size / 60) ** 2, color=(1, 0.965, 0.92))
    area(D * 1.1, -D * 0.5, 45, 90, 90, 230 * fill * key * (size / 60) ** 2, color=(0.93, 0.96, 1))
    area(-D * 0.5, D * 0.95, 95, 100, 40, 260 * key * (size / 60) ** 2)
    area(0, 70 * size / 60, 150 * size / 60, 260 * size / 60, 60 * size / 60, 420 * key * (size / 60) ** 2, target=(0, 190, 60))     # evens out the backdrop
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; bgn = n['Background']; bgn.inputs[0].default_value = (0.92, 0.95, 1, 1); bgn.inputs[1].default_value = 0.7 * ambient
    # what shiny things see: soft bright and dark bands, like the flags and softboxes round a product table
    tc, wv, rp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexWave'), n.new('ShaderNodeMapRange'); wv.inputs['Scale'].default_value = .62; wv.inputs['Distortion'].default_value = 1.2; wv.bands_direction = 'DIAGONAL'; l.new(tc.outputs['Generated'], wv.inputs[0]); rp.inputs[3].default_value = .12; rp.inputs[4].default_value = 1.7; l.new(wv.outputs[1], rp.inputs[0])
    b2, mx, lp = n.new('ShaderNodeBackground'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeLightPath'); b2.inputs[0].default_value = (1, .98, .95, 1); l.new(rp.outputs[0], b2.inputs[1]); l.new(lp.outputs['Is Glossy Ray'], mx.inputs[0]); l.new(bgn.outputs[0], mx.inputs[1]); l.new(b2.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n['World Output'].inputs[0])


def camera(target=(0, 0, 8), dist=78, az=32, el=24, lens=70, shift=(0, 0), fstop=None):
    sc = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_end = 200; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    a, e = math.radians(az - 90), math.radians(el); t = Vector(target); p = t + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * dist
    o.location = p * S; o.rotation_euler = ((t - p)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    if fstop: c.dof.use_dof = True; c.dof.focus_distance = dist * S; c.dof.aperture_fstop = fstop
    return o


def render(path, w=1200, h=1200, samples=96, exposure=0.22):
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.05; cy.adaptive_min_samples = 16; cy.diffuse_bounces = 3; cy.glossy_bounces = 4
    cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 8; cy.transmission_bounces = 10; cy.transparent_max_bounces = 12; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.image_settings.file_format = 'PNG'; r.filepath = path; r.use_persistent_data = False
    for v in ('Khronos PBR Neutral', 'AgX', 'Standard'):
        try: sc.view_settings.view_transform = v; break
        except TypeError: pass
    sc.view_settings.exposure = exposure
    bpy.ops.render.render(write_still=True)
