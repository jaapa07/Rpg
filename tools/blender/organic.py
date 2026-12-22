# Etapa automática dos monstros: funde as peças simples do corpo numa pele contínua (remalha por voxels),
# suaviza as emendas, acrescenta irregularidades naturais e calcula pesos suaves entre os ossos.
import math
import bpy
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

SKIN = {'c1', 'c1d', 'c1l', 'c2', 'c2d', 'skin_a', 'skin_ph', 'skin_q', 'wood', 'leaf'}
SKIP = {'mob_automaton', 'mob_crystal', 'mob_ghost', 'mob_wisp', 'mob_jelly', 'mob_mimic', 'mob_knight', 'mob_eye', 'mob_skeleton'}
ROUGH = {'mob_golem': 0.030, 'mob_gargoyle': 0.014, 'mob_stump': 0.016, 'mob_giant': 0.012, 'mob_elemental': 0.02, 'mob_scarecrow': 0.008}   # rocha/madeira: relevo forte


def comps(P, faces):
    """componentes conexos (cada peça original) formados pelas faces dadas"""
    par = {}
    def f(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    for i in faces:
        F = P['F'][i]
        for v in F[1:]: par[f(v)] = f(F[0])
    out = {}
    for i in faces: out.setdefault(f(P['F'][i][0]), []).append(i)
    return list(out.values())


def refine(m, tris=2300):
    if m.name in SKIP or 'body' not in m.parts: return
    P = m.parts['body']; V = [Vector(v) for v in P['V']]; nm = [r[0] for r in m.roles]
    zs = [v.z for v in V]; H = max(max(zs) - min(zs), max(v.y for v in V) - min(v.y for v in V)); vox = H * 0.0155
    fuse, keep = [], [i for i in range(len(P['F'])) if nm[P['fr'][i]] not in SKIN]
    for C in comps(P, [i for i in range(len(P['F'])) if nm[P['fr'][i]] in SKIN]):
        vol = area = 0.0; edges = {}
        for i in C:
            F = P['F'][i]; a = V[F[0]]
            for k in range(1, len(F) - 1): b, c = V[F[k]], V[F[k + 1]]; vol += a.dot(b.cross(c)) / 6; area += (b - a).cross(c - a).length / 2
            for k in range(len(F)): e = tuple(sorted((F[k], F[(k + 1) % len(F)]))); edges[e] = edges.get(e, 0) + 1
        closed = all(n == 2 for n in edges.values()); r = 3 * abs(vol) / max(area, 1e-9)
        (fuse if closed and r > 1.9 * vox else keep).extend(C)       # peças finas (asas, antenas) ficam como estão
    if len(fuse) < 40: return
    used = sorted({v for i in fuse for v in P['F'][i]}); ix = {v: k for k, v in enumerate(used)}
    OV = [V[v] for v in used]; OF = [tuple(ix[v] for v in P['F'][i]) for i in fuse]; OR = [P['fr'][i] for i in fuse]
    me = bpy.data.meshes.new('o'); me.from_pydata([tuple(v) for v in OV], [], OF); ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = vox
    hard = m.name in ROUGH; md = ob.modifiers.new('s', 'SMOOTH'); md.factor = 0.5; md.iterations = 2 if hard else 7
    bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    amp = ROUGH.get(m.name, 0.0045) * H; fq = (5.0 if hard else 3.2) / H; NV = []
    for v in e.vertices:
        p = v.co * fq; d = noise.fractal(p, 0.9, 2.0, 3) if not hard else noise.fractal(p, 0.7, 2.1, 4) - 0.35 * abs(noise.noise(p * 0.7)); NV.append(tuple(v.co + v.normal * amp * d))
    NF = [tuple(p.vertices) for p in e.polygons]; bpy.data.objects.remove(ob)
    me = bpy.data.meshes.new('d'); me.from_pydata(NV, [], NF); ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob); nt = sum(len(f) - 2 for f in NF)
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1.0, tris / nt); bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    NV = [v.co.copy() for v in e.vertices]; NF = [tuple(p.vertices) for p in e.polygons]; bpy.data.objects.remove(ob)
    bv = BVHTree.FromPolygons(OV, OF); by = {}
    for k, v in enumerate(used): by.setdefault(P['vb'][v], []).append(OV[k])
    trees = {}
    for bi, pts in by.items():
        t = KDTree(len(pts))
        for i, p in enumerate(pts): t.insert(p, i)
        t.balance(); trees[bi] = t
    # distância ao osso medida até a superfície das peças daquele osso
    fb = {}
    for F in OF: fb.setdefault(P['vb'][used[F[0]]], []).append(F)
    surf = {b: BVHTree.FromPolygons(OV, fs) for b, fs in fb.items()}; W = []; R = H * 0.05
    for v in NV:
        ds = sorted((s.find_nearest(v)[3], b) for b, s in surf.items()); d1, b1 = ds[0]
        if len(ds) > 1: d2, b2 = ds[1]; t = max(0.0, 1 - (d2 - d1) / R); W.append((b1, b2, 0.5 * t * t * (3 - 2 * t)))
        else: W.append((b1, b1, 0.0))
    # peças mantidas
    ku = sorted({v for i in keep for v in P['F'][i]}); kx = {v: k for k, v in enumerate(ku)}; Q = {'V': [P['V'][v] for v in ku], 'vb': [(P['vb'][v], P['vb'][v], 0.0) for v in ku], 'F': [tuple(kx[v] for v in P['F'][i]) for i in keep], 'fr': [P['fr'][i] for i in keep], 'fs': [P['fs'][i] for i in keep]}
    o = len(Q['V']); Q['V'] += [tuple(v) for v in NV]; Q['vb'] += W
    for F in NF:
        c = sum((NV[i] for i in F), Vector()) / len(F); Q['F'].append(tuple(i + o for i in F)); Q['fr'].append(OR[bv.find_nearest(c)[2]]); Q['fs'].append(True)
    m.parts['body'] = Q
