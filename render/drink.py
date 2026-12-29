"""The cold coffee that builds as you scroll.

usage: drink.py <outdir> <res> <samples> [u,u,...]
  u runs 0..5, one unit per page section. Without a list it renders every frame plus the coaster.
"""
import bpy, bmesh, math, os, random, sys
from mathutils import Matrix, Vector, noise

out, res, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ONLY = [float(v) for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
PER_SECTION = 48
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
rnd = random.Random(11)


def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def span(u, a, b):
    t = clamp((u - a) / (b - a)); return t * t * (3 - 2 * t)


# ---------- materials
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree


def principled(name, color, rough=.4, coat=0, metal=0, sss=0):
    m, nt = new_mat(name); b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Metallic'].default_value = metal
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Scale'].default_value = .1
    return m


def clear(name, edge, face, tint=(1, 1, 1), rough=.02, body=(1, 1, 1), milky=0.0):
    """Thin see-through shell: transparent face on, reflective towards the edges. Keeps a true alpha."""
    m, nt = new_mat(name)
    nt.nodes.remove(nt.nodes['Principled BSDF'])
    outn = nt.nodes['Material Output']
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (*tint, 1)
    gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = rough
    gl.inputs['Color'].default_value = (.95, .97, 1, 1)
    first = tr.outputs[0]
    if milky:
        df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (*body, 1)
        ms = nt.nodes.new('ShaderNodeMixShader'); ms.inputs[0].default_value = milky
        nt.links.new(tr.outputs[0], ms.inputs[1]); nt.links.new(df.outputs[0], ms.inputs[2])
        first = ms.outputs[0]
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = .05; mr.inputs['From Max'].default_value = 1
    mr.inputs['To Min'].default_value = face; mr.inputs['To Max'].default_value = edge
    nt.links.new(lw.outputs['Facing'], mr.inputs['Value'])
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(mr.outputs[0], mx.inputs[0])
    nt.links.new(first, mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], outn.inputs['Surface'])
    return m


def liquid_mat():
    """Black coffee -> milk curling down through it -> one even latte. Driven by three values."""
    m, nt = new_mat('liquid'); b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .14
    b.inputs['Coat Weight'].default_value = .2
    b.inputs['Coat Roughness'].default_value = .04
    b.inputs['Specular IOR Level'].default_value = .12

    def val(name, v):
        n = nt.nodes.new('ShaderNodeValue'); n.name = name; n.outputs[0].default_value = v; return n.outputs[0]

    def math_n(op, a, c=0.0):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, c)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    def mix(fac, a, c):
        n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
        for i, v in ((0, fac), (6, a), (7, c)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            elif isinstance(v, tuple): n.inputs[i].default_value = (*v, 1)
            else: nt.links.new(v, n.inputs[i])
        return n.outputs[2]

    front, blend, swirl = val('front', 9), val('blend', 0), val('swirl', 0)
    co = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
    off = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(swirl, off.inputs['Z'])
    add = nt.nodes.new('ShaderNodeVectorMath'); add.operation = 'ADD'
    nt.links.new(co, add.inputs[0]); nt.links.new(off.outputs[0], add.inputs[1])
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.2, 2.2, .8)
    nt.links.new(add.outputs[0], mp.inputs[0])

    def noise_n(scale, dist):
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 4; n.inputs['Distortion'].default_value = dist
        nt.links.new(mp.outputs[0], n.inputs['Vector']); return n.outputs['Fac']

    big, fine = noise_n(.9, 2.6), noise_n(2.6, 1.4)
    z = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co, z.inputs[0])
    # height above the ragged milk front, so long tongues of milk reach down first
    d = math_n('ADD', math_n('SUBTRACT', z.outputs['Z'], front),
               math_n('ADD', math_n('MULTIPLY', math_n('SUBTRACT', big, .5), 3.4),
                      math_n('MULTIPLY', math_n('SUBTRACT', fine, .5), .9)))
    milk = nt.nodes.new('ShaderNodeMapRange'); milk.interpolation_type = 'SMOOTHSTEP'
    milk.inputs['From Min'].default_value = -.28; milk.inputs['From Max'].default_value = .42
    nt.links.new(d, milk.inputs['Value'])
    coffee = mix(math_n('MULTIPLY', math_n('SUBTRACT', fine, .3), 1.6), (.022, .004, .001), (.075, .015, .002))
    cloudy = mix(milk.outputs[0], coffee, mix(big, (.55, .33, .17), (.86, .70, .50)))
    latte = mix(fine, (.40, .185, .062), (.52, .27, .105))
    colour = mix(blend, cloudy, latte)
    # light bleeds through the thin sides of a glass of coffee
    lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    rim = math_n('MULTIPLY', math_n('POWER', lw.outputs['Facing'], 3), .55)
    colour = mix(rim, colour, mix(blend, (.42, .10, .006), (.70, .36, .11)))
    nt.links.new(colour, b.inputs['Base Color'])
    return m


glass = clear('glass', edge=.8, face=.006)
ice = clear('ice', edge=.95, face=.16, rough=.08, body=(.90, .66, .40), milky=.34)
dome = clear('dome', edge=.8, face=.05, rough=.05)
liquid = liquid_mat()
milk_m = principled('milk', (.88, .80, .66), rough=.18, sss=.4)
foam_m = principled('foam', (.72, .50, .30), rough=.55, sss=.3)
steel = principled('steel', (.66, .63, .58), rough=.24, metal=1)
orange = principled('orange', (.82, .30, .012), rough=.28, coat=.5)
white = principled('white', (.85, .80, .72), rough=.3, coat=.4)
bean = principled('bean', (.055, .019, .006), rough=.32, coat=.3)


# ---------- meshes
def link(o):
    sc.collection.objects.link(o); return o


def mesh(name, V, F, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.materials.append(m)
    for p in me.polygons: p.use_smooth = smooth
    return link(bpy.data.objects.new(name, me))


def revolve(name, prof, m, seg=96, fn=None):
    n = len(prof); V = []; F = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in prof:
            v = Vector((r * math.cos(a), r * math.sin(a), z))
            V.append(fn(v, a, r, z) if fn else v)
    for i in range(seg):
        for j in range(n - 1):
            F.append((i * n + j, ((i + 1) % seg) * n + j, ((i + 1) % seg) * n + j + 1, i * n + j + 1))
    return mesh(name, V, F, m)


H, R0, R1 = 2.6, .60, .82            # glass height, radius at foot and at lip
def radius(z): return R0 + (R1 - R0) * z / H


# the glass: outer wall, rounded lip, inner wall, thick base
prof = [(.001, 0), (R0 - .05, 0), (R0, .05)]
prof += [(radius(H * i / 20), H * i / 20) for i in range(1, 21)]
prof += [(R1 - .008, H + .03), (R1 - .028, H + .03), (R1 - .04, H)]
prof += [(radius(z) - .04, z) for z in [H - (H - .2) * i / 20 for i in range(1, 21)]]
prof += [(radius(.14) - .1, .14), (.001, .14)]
revolve('glass', prof, glass, 160)
# a heavy foot reads as real glass
revolve('foot', [(.001, .015), (R0 - .08, .015), (R0 - .03, .05), (radius(.13) - .045, .13), (.001, .13)], clear('foot', .9, .12))


class Changing:
    """An object rebuilt every frame."""
    o = None

    def set(self, o):
        if self.o:
            me = self.o.data; bpy.data.objects.remove(self.o); bpy.data.meshes.remove(me)
        self.o = o


body, stream, foam = Changing(), Changing(), Changing()


def build_liquid(level, wave):
    ri = lambda z: radius(z) - .085
    P = [(.001, .145), (ri(.145) - .06, .145)]
    P += [(ri(z), z) for z in [.2 + (level - .24) * i / 40 for i in range(41)]]
    P += [(ri(level) * f, level) for f in (.995, .93, .8, .6, .4, .2)] + [(.001, level)]

    def fn(v, a, r, z):
        if z >= level - .001:
            v.z += wave * noise.noise(Vector((v.x * 3.1, v.y * 3.1, level * 7))) * (1 - (r / R1) ** 4)
        return v
    body.set(revolve('body', P, liquid, 128, fn))


def build_stream(top, bottom, x, width, wob):
    V = []; F = []; n, seg = 60, 20
    for i in range(n + 1):
        t = i / n; z = top + (bottom - top) * t
        w = width * (1.25 - .45 * t) * (1 + .12 * math.sin(t * 17 + wob * 9))
        cx = x + .035 * math.sin(t * 6 + wob * 5) * t
        if t > .96: w *= max(.25, (1 - t) / .04)
        for j in range(seg):
            a = 2 * math.pi * j / seg
            V.append(Vector((cx + w * math.cos(a), -.12 + w * math.sin(a), z)))
    for i in range(n):
        for j in range(seg):
            F.append((i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j))
    stream.set(mesh('stream', V, F, milk_m))


def cube(size, seed):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=size)
    me = bpy.data.meshes.new('ice'); bm.to_mesh(me); bm.free()
    me.materials.append(ice)
    o = link(bpy.data.objects.new('ice', me))
    bev = o.modifiers.new('b', 'BEVEL'); bev.width = size * .2; bev.segments = 4
    tex = bpy.data.textures.new('t%d' % seed, 'CLOUDS'); tex.noise_scale = .35
    sub = o.modifiers.new('s', 'SUBSURF'); sub.subdivision_type = 'SIMPLE'; sub.levels = sub.render_levels = 2
    d = o.modifiers.new('d', 'DISPLACE'); d.texture = tex; d.strength = .035; d.mid_level = .5
    for p in me.polygons: p.use_smooth = True
    return o


# ice: (angle round the glass, height once settled, distance from centre as a share of the wall, size, arrives at)
ICE = [(-1.75, .52, .60, .46, .46), (-.55, .92, .66, .44, .55), (-2.65, 1.18, .66, .45, .64),
       (-1.35, 1.42, .50, .47, .73), (.90, 1.36, .60, .43, .82), (-2.05, 1.66, .46, .40, .91)]
cubes = []
for k, (a, z, f, s, t) in enumerate(ICE):
    o = cube(s, k)
    cubes.append((o, a, z, f, t, Vector((rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), rnd.uniform(0, 3)))))

# shaker lid
lid = link(bpy.data.objects.new('lid', None))
for o in (
    revolve('collar', [(R1 - .06, H - .07), (R1 + .035, H - .06), (R1 + .045, H + .09), (R1 + .01, H + .12)], steel, 128),
    revolve('shoulder', [(R1 + .01, H + .12), (R1 - .05, H + .24), (.56, H + .44), (.34, H + .52), (.32, H + .56)], steel, 128),
    revolve('cap', [(.34, H + .54), (.335, H + .80), (.30, H + .85), (.001, H + .86)], steel, 128),
):
    o.parent = lid

# straw: white with the orange of the logo
straw = link(bpy.data.objects.new('straw', None))
for i in range(20):
    z0, z1 = .25 + i * .145, .25 + (i + 1) * .145
    s = revolve('s', [(.075, z0), (.075, z1)], orange if i % 2 else white, 32)
    s.parent = straw

# two coffee beans resting against the foot of the finished glass
beans = []
for x, y, rz in ((.86, -.42, .5), (1.04, -.16, -.7)):
    def fn(v, a, r, z):
        v = Vector((v.x, v.y * .72, v.z * .62))
        if v.z > 0: v.z -= .035 * math.exp(-((v.y + .02 * math.sin(v.x * 25)) / .022) ** 2)
        return v
    b = revolve('bean', [(math.sin(math.pi * i / 24) * .14 + .0005, -math.cos(math.pi * i / 24) * .14) for i in range(25)], bean, 48, fn)
    b.location = (x, y, .075); b.rotation_euler.z = rz; beans.append(b)

# ---------- camera and light
cam = link(bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))); sc.camera = cam
cam.data.lens = 85


def look(elev, dist=10.6, target=(0, 0, 1.56)):
    e = math.radians(elev); t = Vector(target)
    cam.location = t + Vector((0, -dist * math.cos(e), dist * math.sin(e)))
    cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler()


def area(loc, size, energy, col, size_y=None):
    l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = energy; l.color = col
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = link(bpy.data.objects.new('l', l)); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.3)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


area((-3.6, -2.8, 4.8), 2.2, 300, (1, .93, .84))
area((4.4, -2.6, 2.2), .5, 90, (1, .97, .93), 4)      # long strip: the highlight down the glass
area((-4.6, -.6, 1.6), .35, 60, (1, .96, .92), 3.5)
area((1.6, 4.2, 3.4), 2.5, 260, (1, .88, .74))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, .95, .88, 1); bg.inputs[1].default_value = .45

sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
sc.cycles.device = 'GPU'; sc.cycles.samples = spp
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 10; sc.cycles.transparent_max_bounces = 48
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.resolution_x = sc.render.resolution_y = res
sc.render.use_persistent_data = True


def hide(o, hidden):
    for q in [o, *o.children_recursive]: q.hide_render = hidden


def pose(u):
    look(34 - 20 * span(u, 0, .75))
    landed = 0
    for o, a, z, f, t, spin in cubes:
        fall = clamp((u - (t - .3)) / .3)          # 0 above the frame, 1 landed
        hide(o, u < t - .3)
        landed += fall >= 1
        stir = 1.1 * span(u, 3.0, 3.9)             # the shake turns the ice over
        aa = a + stir * (1.4 - z / 2)
        zz = z + .30 * span(u, 1.5, 2.3) + .10 * math.sin(stir * 5 + a)
        r = radius(zz) - .048 - o.dimensions.x / 2 * (1.15 - f * .25)
        o.location = (r * math.cos(aa), r * math.sin(aa), zz + (1 - fall * fall) * 3.6)
        o.rotation_euler = spin * ((1 - fall) * 2 + stir * .25 + .3) + Vector((0, 0, aa))
    level = 1.22 + .07 * landed + .62 * span(u, 1.3, 2.15)
    # the surface jumps as things hit it
    wave = .02 + .09 * max(math.sin(math.pi * clamp((u - .45) / .65)), math.sin(math.pi * clamp((u - 1.3) / 1.1)),
                           math.sin(math.pi * clamp((u - 3.1) / 1.1)))
    build_liquid(level, wave)
    n = liquid.node_tree.nodes
    n['front'].outputs[0].default_value = 3.7 - 4.3 * span(u, 1.3, 3.1) if u > 1.3 else 9
    n['blend'].outputs[0].default_value = span(u, 2.7, 3.7)
    n['swirl'].outputs[0].default_value = u * .55

    if 1.12 < u < 2.3:
        head = 4.9 - (4.9 - level) * span(u, 1.12, 1.34)      # the pour arrives
        tail = 4.9 - (4.9 - level) * span(u, 2.02, 2.3)       # and tails off
        build_stream(tail, head - .01, .1, .075, u)
    else:
        stream.set(None)

    on = span(u, 2.85, 3.2); off = span(u, 3.85, 4.12)
    hide(lid, not (2.85 < u < 4.12))
    lid.location.z = (1 - on) * 2.6 + off * 2.6

    drop = span(u, 4.02, 4.42)
    hide(straw, u < 4.02)
    straw.location = (.02 + .22, .06, (1 - drop) * 3.2 - .05)
    straw.rotation_euler = (math.radians(-4), math.radians(9), 0)
    for i, b in enumerate(beans):
        hide(b, u < 4.3 + i * .12)

    froth = span(u, 3.55, 4.3)
    if froth > 0:
        r = radius(level) - .09
        P = [(r, level - .03), (r, level + .10 * froth), (r * .86, level + .15 * froth), (r * .5, level + .17 * froth), (.001, level + .19 * froth)]
        foam.set(revolve('foam', P, foam_m, 96, lambda v, a, rr, z: v + Vector((0, 0, .022 * noise.noise(v * 9) if z > level else 0))))
    else:
        foam.set(None)


def shot(name):
    sc.render.filepath = os.path.join(out, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('SHOT', name, flush=True)


if ONLY:
    for u in ONLY:
        pose(u); shot('u%.2f' % u)
else:
    for f in range(5 * PER_SECTION + 1):
        pose(f / PER_SECTION); shot('%03d' % f)

# ---------- the coaster, with the glass's shadow on it
pose(5.0)
for o in list(sc.collection.objects):
    if o.type == 'MESH': o.visible_camera = False
wood = principled('coaster', (.33, .17, .07), rough=.62)
nt = wood.node_tree
co = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']
mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.6, 7, 1); nt.links.new(co, mp.inputs[0])
grain = nt.nodes.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 1.6; grain.inputs['Detail'].default_value = 6
grain.inputs['Distortion'].default_value = 1.2; nt.links.new(mp.outputs[0], grain.inputs['Vector'])
rp = nt.nodes.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
e[0].position, e[0].color = .35, (.19, .085, .03, 1); e[1].position, e[1].color = .68, (.47, .26, .11, 1)
nt.links.new(grain.outputs['Fac'], rp.inputs[0]); nt.links.new(rp.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
saucer = revolve('saucer', [(.001, -.16), (1.55, -.16), (1.66, -.12), (1.68, -.05), (1.62, -.005), (1.50, -.012), (.001, -.012)], wood, 160)
# wider lens, same camera: the page shows this image 85/60 times larger than the glass frames
cam.data.lens = 60
shot('coaster')
