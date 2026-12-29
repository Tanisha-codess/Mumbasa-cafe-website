"""Layered bagel. usage: scene.py <job> <outdir> <res> <samples>"""
import bpy, math, random, sys, os
from mathutils import Vector, noise, Matrix
job, out, res, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
rnd = random.Random(7)

# ---------- node helpers
def mat(name, sss=0.0, radius=(1,.4,.2), scale=.1, rough=.5, coat=0, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = radius
    b.inputs['Subsurface Scale'].default_value = scale
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .15
    b.inputs['Specular IOR Level'].default_value = spec
    m.displacement_method = 'BUMP'
    return m, nt, b
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n
def noise_n(nt, co, scale, detail=6, rough=.6, dist=0):
    n = N(nt, 'ShaderNodeTexNoise', Scale=scale, Detail=detail, Roughness=rough, Distortion=dist)
    nt.links.new(co, n.inputs['Vector']); return n.outputs['Fac']
def ramp(nt, fac, stops):
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for el, (p, c) in zip(e, stops):
        el.position = p; el.color = (*c, 1) if len(c) == 3 else c
    nt.links.new(fac, r.inputs['Fac']); return r.outputs['Color']
def math_n(nt, op, a, b):
    m = nt.nodes.new('ShaderNodeMath'); m.operation = op
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)): m.inputs[i].default_value = v
        else: nt.links.new(v, m.inputs[i])
    return m.outputs[0]
def mix(nt, fac, a, b, mode='MIX'):
    m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode
    for idx, v in ((0, fac), (6, a), (7, b)):
        if isinstance(v, (int, float)): m.inputs[idx].default_value = v
        elif isinstance(v, tuple): m.inputs[idx].default_value = (*v, 1)
        else: nt.links.new(v, m.inputs[idx])
    return m.outputs[2]
def bump(nt, b, h, strength=.4, dist=.03):
    n = N(nt, 'ShaderNodeBump', Strength=strength, Distance=dist)
    nt.links.new(h, n.inputs['Height']); nt.links.new(n.outputs[0], b.inputs['Normal'])
def obj_co(nt): return nt.nodes.new('ShaderNodeTexCoord').outputs['Object']

# ---------- mesh helpers
def mesh(name, verts, faces, m, smooth=True, sub=0, fix=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    me.materials.append(m)
    if fix:
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def revolve(name, prof, m, seg=220, fn=None):
    n = len(prof); V = []; F = []
    for i in range(seg):
        a = 2*math.pi*i/seg
        for j, (r, z) in enumerate(prof):
            v = Vector((r*math.cos(a), r*math.sin(a), z))
            V.append(fn(v, a, r, z) if fn else v)
    for i in range(seg):
        for j in range(n):
            F.append((i*n+j, ((i+1) % seg)*n+j, ((i+1) % seg)*n+(j+1) % n, i*n+(j+1) % n))
    return mesh(name, V, F, m)
def resample(pts, n):
    P = [Vector((*p, 0)) for p in pts]; P.append(P[0])
    L = [0]
    for a, b in zip(P, P[1:]): L.append(L[-1]+(b-a).length)
    o = []; k = 0
    for i in range(n):
        t = L[-1]*i/n
        while L[k+1] < t: k += 1
        q = P[k].lerp(P[k+1], (t-L[k])/(L[k+1]-L[k])); o.append((q.x, q.y))
    return o
def fbm(v, s, o=3): return noise.fractal(v*s, 1.0, 2.0, o, noise_basis='PERLIN_ORIGINAL')

R0, R1 = .30, 1.22
# ---------- bread
def crust_mat(name, seeds=False):
    m, nt, b = mat(name, sss=.12, radius=(.6,.25,.08), scale=.08, rough=.42, coat=.12)
    co = obj_co(nt)
    big = noise_n(nt, co, 2.2, 5); fine = noise_n(nt, co, 38, 5, .7)
    geo = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co, geo.inputs[0])
    z = geo.outputs['Z']
    if seeds: t = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', z, 1.05), math_n(nt, 'MULTIPLY', big, .62))
    else:     t = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', z, -.95), math_n(nt, 'MULTIPLY', big, .62))
    c = ramp(nt, t, [(.10,(.74,.42,.15)),(.34,(.60,.26,.06)),(.60,(.42,.135,.02)),(.9,(.22,.055,.008))])
    c = mix(nt, .35, c, ramp(nt, fine, [(.3,(.55,.5,.45)),(.7,(1,1,1))]), 'MULTIPLY')
    nt.links.new(c, b.inputs['Base Color'])
    vor = N(nt, 'ShaderNodeTexVoronoi', Scale=16); nt.links.new(co, vor.inputs['Vector'])
    bl = ramp(nt, vor.outputs['Distance'], [(.0,(0,0,0)),(.18,(1,1,1))])
    h = math_n(nt, 'ADD', math_n(nt,'MULTIPLY',fine,.5), math_n(nt,'MULTIPLY',bl,.12))
    bump(nt, b, h, .32, .025)
    return m
def crumb_mat():
    m, nt, b = mat('crumb', sss=.18, radius=(.7,.35,.15), scale=.06, rough=.58, spec=.4)
    co = obj_co(nt)
    big = noise_n(nt, co, 1.7, 3, .5); mid = noise_n(nt, co, 7, 5, .55); fine = noise_n(nt, co, 34, 5, .6)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co, sep.inputs[0])
    x, y = sep.outputs[0], sep.outputs[1]
    rad = math_n(nt,'SQRT',math_n(nt,'ADD',math_n(nt,'MULTIPLY',x,x),math_n(nt,'MULTIPLY',y,y)),0)
    rim = math_n(nt,'POWER',math_n(nt,'DIVIDE',math_n(nt,'ABSOLUTE',math_n(nt,'SUBTRACT',rad,.76),0),.46),3)
    toast = math_n(nt,'ADD',math_n(nt,'ADD',math_n(nt,'MULTIPLY',big,.55),math_n(nt,'MULTIPLY',mid,.40)),math_n(nt,'MULTIPLY',rim,.13))
    c = ramp(nt, toast, [(.34,(.84,.47,.13)),(.42,(.74,.34,.07)),(.50,(.58,.205,.03)),(.58,(.38,.105,.012)),(.70,(.18,.04,.005))])
    c = mix(nt, .55, c, ramp(nt, fine, [(.34,(.62,.48,.36)),(.55,(1,1,1))]), 'MULTIPLY')
    def pores(scale, lo, hi):                    # open crumb: scattered round holes
        v = N(nt,'ShaderNodeTexVoronoi',Scale=scale); w = N(nt,'ShaderNodeVectorMath'); w.operation='ADD'
        nt.links.new(co, w.inputs[0]); w.inputs[1].default_value=(scale,1.7,0); nt.links.new(w.outputs[0], v.inputs['Vector'])
        k = math_n(nt,'ADD',v.outputs['Distance'],math_n(nt,'MULTIPLY',math_n(nt,'SUBTRACT',mid,.5),.55))
        return ramp(nt, k, [(lo,(0,0,0)),(hi,(1,1,1))])
    p1, p2 = pores(9, .13, .25), pores(21, .14, .27)
    c = mix(nt, .75, c, mix(nt, p1, (.42,.20,.075), (1,1,1)), 'MULTIPLY')
    c = mix(nt, .6, c, mix(nt, p2, (.50,.27,.12), (1,1,1)), 'MULTIPLY')
    nt.links.new(c, b.inputs['Base Color'])
    h = math_n(nt,'ADD',math_n(nt,'ADD',math_n(nt,'MULTIPLY',p1,.8),math_n(nt,'MULTIPLY',p2,.4)),math_n(nt,'ADD',math_n(nt,'MULTIPLY',fine,.4),math_n(nt,'MULTIPLY',mid,.5)))
    bump(nt, b, h, .8, .045)
    return m
crust = crust_mat('crust'); crustT = crust_mat('crustT', True); crumb = crumb_mat()

PORES = [(rnd.uniform(0, 2*math.pi), rnd.uniform(R0+.06, R1-.07), rnd.choice([.016,.02,.026,.034,.046,.06]), rnd.uniform(.6,1.1)) for _ in range(230)]
PXY = [(r*math.cos(a), r*math.sin(a), s, d) for a, r, s, d in PORES]
def crumb_disp(v):
    z = .018*fbm(v, 5, 4) + .012*fbm(v, 17, 3)
    for x, y, s, d in PXY:
        q = ((v.x-x)**2+((v.y-y)*1.35)**2)/(s*s)
        if q < 5: z -= s*.95*d*math.exp(-q*1.1)
    return z
def bread(name, top):
    H = .64 if top else .62
    outer = []
    for i in range(41):                       # outer wall to underside to hole
        t = math.pi*i/40; cx = (R0+R1)/2; rx = (R1-R0)/2
        p = 2.5
        c, s = math.cos(t), math.sin(t)
        outer.append((cx+rx*math.copysign(abs(c)**(2/p), c)*(1.0+.07*s), -H*abs(s)**(2/p)))
    prof = resample(outer, 90)
    face_n = 100
    k = max(range(len(prof)), key=lambda i: (-prof[i][0]) if prof[i][1] > -.02 else -9)
    # build manually: wall (from R1 round to R0) then face (R0 back to R1)
    wall = [outer[0]]
    acc = resample(outer, 110)
    wall = [p for p in acc if p[1] < -.004]
    face = [(R0+(R1-R0)*i/face_n, 0) for i in range(face_n+1)]
    prof = wall+face
    fcount = len(face); wn = len(wall)
    def fn(v, a, r, z):
        w = Vector((math.cos(a), math.sin(a), 0))
        lump = 1+.022*fbm(w+Vector((3 if top else 0, 0, 0)), 1.6, 2)
        v = Vector((v.x*lump, v.y*lump, v.z))
        if z == 0:
            e = min((r-R0)/.05, (R1-r)/.05, 1); e = max(e, 0)
            v.z += crumb_disp(v)*e - .022*(1-e)**2
            if r < R0+.12:                    # ragged hole
                j = 1+.16*fbm(w*1.0, 2.2, 3)*(1-(r-R0)/.12); v.x *= j; v.y *= j
        else:
            d = .014*fbm(v, 3.2, 3)+.004*fbm(v, 14, 2); v += (v-Vector((w.x*.76, w.y*.76, -.2))).normalized()*d
            if r < R0+.12:
                j = 1+.16*fbm(w+Vector((0,0,z*1.3)), 2.2, 3)*(1-min(1,max(0,(r-R0)/.12))); v.x *= j; v.y *= j
        if top: v.z = -v.z
        return v
    o = revolve(name, prof, crustT if top else crust, 420, fn)
    o.data.materials.append(crumb); n = len(prof)
    for i, p in enumerate(o.data.polygons):
        if i % n >= wn: p.material_index = 1
    return o
# ---------- cream cheese
def cream():
    m, nt, b = mat('cream', sss=.55, radius=(1,.85,.65), scale=.10, rough=.5, spec=.35, coat=0)
    co = obj_co(nt); f = noise_n(nt, co, 6, 4); g = noise_n(nt, co, 60, 3)
    nt.links.new(ramp(nt, f, [(.3,(.80,.72,.58)),(.7,(.87,.81,.69))]), b.inputs['Base Color'])
    bump(nt, b, math_n(nt,'ADD',math_n(nt,'MULTIPLY',f,1),math_n(nt,'MULTIPLY',g,.12)), .22, .05)
    prof = []; r0, r1 = .37, 1.17
    for i in range(70):
        t = i/69; prof.append((r0+(r1-r0)*t, 1))
    for i in range(1, 24): prof.append((r1-(r1-r0)*i/24, 0))
    def fn(v, a, r, z):
        w = Vector((math.cos(a), math.sin(a), 0))
        ro = 1+.075*fbm(w, 2.6, 3)+.012*fbm(w, 6, 2); ri = 1+.25*fbm(w+Vector((5,0,0)), 1.8, 2)
        t = (r-r0)/(r1-r0); rr = r0*ri*(1-t)+r1*ro*t
        e = min(1, min(t, 1-t)/.13); dome = math.sqrt(max(0, 1-(1-e)**2))
        x, y = rr*w.x, rr*w.y
        if z == 0: return Vector((x, y, -.03))
        # knife swirls
        s = math.sin((rr*15 + 2.2*math.sin(a*1.0+.6) + 3*fbm(Vector((x,y,0)), 1.1, 2)))
        h = .105+.030*s*e+.05*fbm(Vector((x,y,2)), 2.1, 3)+.055*math.exp(-((t-.86)/.09)**2)*(1+.8*fbm(w, 3, 2))
        return Vector((x, y, max(.012, h)*dome-.01))
    o = revolve('cream', prof, m, 360, fn)
    # herb / pepper flecks
    fm, _, fb = mat('fleck', rough=.7); fb.inputs['Base Color'].default_value = (.07,.09,.03,1)
    for _ in range(46):
        a, r = rnd.uniform(0, 6.283), rnd.uniform(.45, 1.08)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rnd.uniform(.004,.010), location=(r*math.cos(a), r*math.sin(a), .5))
        q = bpy.context.object; q.scale = (1.8,.8,.5); q.rotation_euler = (0,0,a*3); q.data.materials.append(fm)
        hit = o.ray_cast(Vector((q.location.x,q.location.y,1)), Vector((0,0,-1)))
        q.location.z = hit[1].z+.001 if hit[0] else -.2
        q.parent = o
    return o
# ---------- salmon: folded ribbons
def salmon():
    m, nt, b = mat('salmon', sss=.5, radius=(1,.28,.12), scale=.12, rough=.30, coat=.35, spec=.55)
    uv = nt.nodes.new('ShaderNodeUVMap').outputs[0]
    mp = N(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1,1,1); nt.links.new(uv, mp.inputs[0])
    w = N(nt, 'ShaderNodeTexWave', Scale=1.9, Distortion=3.2, Detail=3); w.inputs['Detail Scale'].default_value = .9
    w.bands_direction = 'DIAGONAL'; nt.links.new(mp.outputs[0], w.inputs['Vector'])
    f = noise_n(nt, uv, 5, 5)
    base = ramp(nt, f, [(.3,(.80,.125,.022)),(.7,(.88,.215,.05))])
    fat = ramp(nt, w.outputs['Fac'], [(.90,(0,0,0)),(1,(1,1,1))])
    nt.links.new(mix(nt, math_n(nt,'MULTIPLY',fat,.62), base, (.95,.55,.30)), b.inputs['Base Color'])
    bump(nt, b, math_n(nt,'ADD',math_n(nt,'MULTIPLY',w.outputs['Fac'],.4),f), .22, .03)
    root = bpy.data.objects.new('salmon', None); sc.collection.objects.link(root)
    def smax(a, b, k=.09): 
        h = max(k-abs(a-b), 0)/k; return max(a, b)+h*h*k*.25
    def ribbon(cx, cy, ang, L, W, folds, amp, z0, seed, tilt=0):
        nu, nv = 120, 40; V = []; F = []; UV = []
        for i in range(nu+1):
            u = i/nu
            for j in range(nv+1):
                v = j/nv-.5
                wd = W*(1-.55*abs(2*u-1)**3)            # tapered, leaf-like ends
                ph = u*folds*2*math.pi+seed+v*1.1
                env = math.sin(math.pi*u)**.6
                x = (u-.5)*L + .10*math.sin(ph+1.3)*env
                z = z0 + amp*env*(.5+.5*math.sin(ph))*(.75+.5*(v+.5)) + .035*noise.noise(Vector((u*2+seed, v*1.6, 0)))
                y = v*wd + .06*math.sin(u*3+seed)
                p = Matrix.Rotation(ang, 3, 'Z') @ Vector((x, y, z+tilt*v)) + Vector((cx, cy, 0))
                r = math.hypot(p.x, p.y)
                d = max(0, r-1.02); p.z -= 1.5*d*d/(d+.10)
                p.z = smax(p.z, .11 if r < 1.1 else .11-(r-1.1)*2.2)
                V.append(p); UV.append((u*L*1.6+seed, v*W*1.6))
        for i in range(nu):
            for j in range(nv):
                a = i*(nv+1)+j; F.append((a, a+nv+1, a+nv+2, a+1))
        o = mesh('rib', V, F, m, fix=False); ul = o.data.uv_layers.new()
        for l in o.data.loops: ul.data[l.index].uv = UV[l.vertex_index]
        q = o.modifiers.new('m','SMOOTH'); q.iterations = 6; q.factor = .5
        q = o.modifiers.new('t','SOLIDIFY'); q.thickness = .030; q.offset = 1
        q = o.modifiers.new('s','SUBSURF'); q.levels = q.render_levels = 1
        o.parent = root; return o
    for a in range(6):
        t = a/6*6.283+.5
        ribbon(.70*math.cos(t), .70*math.sin(t), t+1.571+.30*math.sin(a*2.1), 1.15, .78, 1.0+.2*(a%3), .13, .13+.02*(a%2), a*1.7, .12)
    ribbon(-.30, -.50, .25, 1.25, .66, 1.5, .24, .20, 2.2, .20)
    ribbon(.46, -.40, -.35, 1.1, .62, 1.4, .24, .21, 4.1, .18)
    ribbon(.05, .30, -.2, 1.2, .66, 1.4, .22, .21, 5.2, .16)
    ribbon(.05, -.12, .9, 1.0, .6, 1.2, .26, .25, 3.4, .2)
    return root
# ---------- cucumber slices
def cuke_slice(loc, rot, seed, R=.47):
    m, nt, b = mat('cuke%d'%seed, sss=.45, radius=(.5,.8,.25), scale=.10, rough=.22, coat=.4)
    co = obj_co(nt); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(co, sep.inputs[0])
    x, y = sep.outputs[0], sep.outputs[1]
    rr = math_n(nt,'SQRT', math_n(nt,'ADD',math_n(nt,'MULTIPLY',x,x),math_n(nt,'MULTIPLY',y,y)),0)
    rn = math_n(nt,'DIVIDE',rr,R)
    ang = math_n(nt,'ARCTAN2',y,x)
    f = noise_n(nt, co, 7, 5)
    rn2 = math_n(nt,'ADD',rn,math_n(nt,'MULTIPLY',math_n(nt,'SUBTRACT',f,.5),.09))
    c = ramp(nt, rn2, [(.0,(.52,.62,.22)),(.40,(.44,.58,.16)),(.62,(.60,.71,.30)),(.86,(.42,.60,.14)),(.93,(.10,.25,.025)),(.97,(.012,.05,.005))])
    # seeds: 3 lobes of radial teardrops
    lobes = math_n(nt,'ABSOLUTE',math_n(nt,'SINE',math_n(nt,'MULTIPLY',ang,1.5),0),0)
    sd = math_n(nt,'POWER',math_n(nt,'ABSOLUTE',math_n(nt,'SINE',math_n(nt,'ADD',math_n(nt,'MULTIPLY',ang,10.5),math_n(nt,'MULTIPLY',f,1.2)),0),0),3)
    band = math_n(nt,'SUBTRACT',1,math_n(nt,'MULTIPLY',math_n(nt,'ABSOLUTE',math_n(nt,'SUBTRACT',rn,.42),0),6))
    sm = nt.nodes.new('ShaderNodeClamp'); nt.links.new(math_n(nt,'MULTIPLY',math_n(nt,'MULTIPLY',sd,band),lobes), sm.inputs[0])
    c = mix(nt, math_n(nt,'MULTIPLY',sm.outputs[0],.8), c, (.90,.91,.66))
    nt.links.new(c, b.inputs['Base Color'])
    bump(nt, b, math_n(nt,'ADD',f,math_n(nt,'MULTIPLY',sm.outputs[0],.6)), .25, .03)
    T = .062; prof = [(.0001, T/2)]
    prof += [(R*.965*i/24, T/2) for i in range(1, 25)]+[(R*.99, T*.38),(R, T*.18),(R, -T*.18),(R*.99,-T*.38)]
    prof += [(R*.965*i/24, -T/2) for i in range(24, 0, -1)]+[(.0001,-T/2)]
    def fn(v, a, r, z):
        k = 1+.018*math.sin(3*a+seed)+.008*math.sin(11*a)
        return Vector((v.x*k, v.y*k, v.z+.05*(v.x*v.x-v.y*v.y)/(R*R)*.5))
    o = revolve('cuke', prof, m, 120, fn); o.location = loc; o.rotation_euler = rot; return o
def cucumber():
    root = bpy.data.objects.new('cucumber', None); sc.collection.objects.link(root)
    for i, (l, r) in enumerate([((-.50,-.56,.52),(.20,-.07,.4)),((.50,-.50,.63),(.17,.08,1.9)),((.02,.46,.60),(-.04,.03,3.1))]):
        cuke_slice(l, r, i).parent = root
    return root
# ---------- onion rings
def onion():
    m, nt, b = mat('onion', sss=.55, radius=(.9,.5,.8), scale=.08, rough=.2, coat=.5)
    b.inputs['Transmission Weight'].default_value = .25
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'skin'
    f = noise_n(nt, obj_co(nt), 9, 4)
    k = math_n(nt,'ADD',at.outputs['Fac'],math_n(nt,'MULTIPLY',math_n(nt,'SUBTRACT',f,.5),.35))
    nt.links.new(ramp(nt, k, [(.12,(.82,.68,.76)),(.45,(.62,.26,.46)),(.72,(.30,.025,.15)),(1,(.16,.008,.07))]), b.inputs['Base Color'])
    root = bpy.data.objects.new('onion', None); sc.collection.objects.link(root)
    def ring(loc, rot, R, seed):
        prof = [(R+.024*math.copysign(abs(math.cos(t))**.7, math.cos(t)), .034*math.copysign(abs(math.sin(t))**.7, math.sin(t))) for t in [2*math.pi*i/20 for i in range(20)]]
        def fn(v, a, r, z):
            q = 1+.05*math.sin(2*a+seed)+.02*math.sin(5*a+seed*2)
            return Vector((v.x*q, v.y*q, v.z+.035*math.sin(2*a+seed*1.3)))
        o = revolve('ring', prof, m, 160, fn)
        at = o.data.attributes.new('skin','FLOAT','POINT')
        for i in range(len(o.data.vertices)):
            at.data[i].value = max(0, (prof[i % 20][0]-R)/.024)
        o.location = loc; o.rotation_euler = rot; o.parent = root
    ring((-.36,-.44,.655),(.18,-.05,0), .43, 1.0); ring((-.35,-.43,.675),(.16,-.04,0), .30, 2.2)
    ring((.42,-.38,.76),(.15,.07,0), .41, 3.1); ring((.05,.36,.75),(-.03,.02,0), .42, 4.4)
    ring((.06,-.12,.80),(.08,.02,0), .33, 5.0)
    return root
def topbun():
    o = bread('top', True); m, nt, b = mat('seed', sss=.25, radius=(.6,.4,.2), scale=.03, rough=.4)
    oi = nt.nodes.new('ShaderNodeObjectInfo')
    nt.links.new(ramp(nt, oi.outputs['Random'], [(0,(.86,.66,.36)),(.55,(.92,.78,.52)),(.85,(.74,.46,.18)),(1,(.10,.07,.05))]), b.inputs['Base Color'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1)
    s0 = bpy.context.object; s0.data.materials.append(m)
    for v in s0.data.vertices:
        t = (v.co.y+1)/2; k = .45+.75*math.sin(math.pi*min(1, t*.62+.05)); v.co.x *= k; v.co.z *= k
    for p in s0.data.polygons: p.use_smooth = True
    me = s0.data; bpy.data.objects.remove(s0)
    placed = []; tries = 0
    while len(placed) < 330 and tries < 9000:
        tries += 1
        a, r = rnd.uniform(0, 6.283), rnd.gauss(.76, .24)
        if not .36 < r < 1.2: continue
        ok, p, n, _ = o.ray_cast(Vector((r*math.cos(a), r*math.sin(a), 3)), Vector((0,0,-1)))
        if not ok or n.z < .25 or any((p-q).length < .05 for q in placed): continue
        placed.append(p.copy()); s = bpy.data.objects.new('seed', me); sc.collection.objects.link(s)
        s.scale = (.019*rnd.uniform(.85,1.15), .033*rnd.uniform(.85,1.15), .011)
        q = n.to_track_quat('Z','Y'); s.rotation_mode = 'QUATERNION'
        s.rotation_quaternion = q @ Matrix.Rotation(rnd.uniform(0,6.28),3,'Z').to_quaternion()
        s.location = p+n*.004; s.parent = o
    o.location = (0, 0, .60); o.rotation_euler = (.045, -.035, .5); return o
def plate():
    m, nt, b = mat('plate', rough=.38, coat=.25)
    f = noise_n(nt, obj_co(nt), 30, 6); nt.links.new(ramp(nt, f, [(.3,(.36,.33,.30)),(.7,(.45,.42,.385))]), b.inputs['Base Color'])
    P = [(.001,0),(1.35,0),(1.6,.03),(1.95,.15),(2.12,.21),(2.16,.20),(2.14,.17),(1.95,.08),(1.6,-.05),(1.3,-.08),(.001,-.08)]
    o = revolve('plate', P, m, 160, lambda v,a,r,z: v); s = o.modifiers.new('s','SUBSURF'); s.levels = s.render_levels = 2
    o.location = (0,0,-.50); return o

# ---------- camera, light, render
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 85
def look(elev, dist=9.4, target=(0,0,.16), roll=0):
    e = math.radians(elev); t = Vector(target)
    cam.location = t+Vector((0, -dist*math.cos(e), dist*math.sin(e)))
    cam.rotation_mode = 'QUATERNION'
    cam.rotation_quaternion = (t-cam.location).to_track_quat('-Z','Y') @ Matrix.Rotation(math.radians(roll),3,'Z').to_quaternion()
rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
def area(loc, size, e, col):
    l = bpy.data.lights.new('l','AREA'); l.size = size; l.energy = e; l.color = col
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
area((-3.6,-2.6,5.2), 2.0, 430, (1,.94,.86)); area((4.5,-3.5,2.4), 4, 70, (1,.96,.92)); area((1.5,4.5,3.2), 2.5, 260, (1,.93,.84))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (1,.97,.93,1); w.node_tree.nodes['Background'].inputs[1].default_value = .26
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
sc.cycles.device = 'GPU'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 8; sc.render.film_transparent = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = .98
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.resolution_x = sc.render.resolution_y = res; sc.render.use_persistent_data = True
def shot(name): sc.render.filepath = os.path.join(out, name+'.png'); bpy.ops.render.render(write_still=True); print('SHOT', name, flush=True)
def vis(o, on, cam_only=None):
    for q in [o, *o.children_recursive]:
        q.hide_render = not on
        if cam_only is not None: q.visible_camera = cam_only

ELEV = 27
if job == 'test':
    L = [bread('base', False), cream(), salmon(), cucumber(), onion(), topbun()]
    look(ELEV)
    n = int(sys.argv[5]) if len(sys.argv) > 5 else 6
    for i, o in enumerate(L): vis(o, i < n)
    shot('test%d' % n)
elif job == 'layers':          # stack_k = everything up to k ; part_k = k alone, falling
    L = [bread('base', False), cream(), salmon(), cucumber(), onion(), topbun()]
    look(ELEV)
    for k in map(int, sys.argv[5].split(',')):
        for i, o in enumerate(L): vis(o, i <= k)
        shot('stack_%d' % k)
        if k:
            for i, o in enumerate(L): vis(o, i == k)
            shot('part_%d' % k)
elif job == 'spin':            # hero: face-on, settling into the working angle
    o = bread('base', False); a, bb, n = map(int, sys.argv[5].split(','))
    for f in range(a, bb):
        t = f/(n-1); look(ELEV+(52-ELEV)*(1-t)); o.rotation_euler = (0, 0, -1.5*(1-t)); shot('spin_%03d' % f)
elif job == 'plate':
    o = plate(); o.location.z = -.60
    for q in [bread('base', False), topbun()]: vis(q, True, False)
    cam.data.lens = 60; look(ELEV); shot('plate')
