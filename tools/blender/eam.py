# Ecos de Aurora — biblioteca de modelagem procedural para o Blender (bpy)
# Cria malhas, esqueleto (armature) com pesos rígidos, animações por keyframes
# e exporta para o formato compacto EAM (lido por src/23-models3d.js).
#
# Uso: pip install bpy  →  python tools/blender/build.py
import bpy, bmesh, math, struct, base64, json
from mathutils import Vector, Matrix, Euler, Quaternion

TAU = math.tau


def clear_scene():
    for coll in (bpy.data.objects, bpy.data.meshes, bpy.data.armatures, bpy.data.actions, bpy.data.materials):
        for x in list(coll):
            coll.remove(x)


# ------------------------------------------------------------------ geometria
# Cada gerador devolve (verts, faces) em coordenadas locais.

def g_sphere(seg=16, rings=10):
    V, F = [(0, 0, 1)], []
    for r in range(1, rings):
        th = math.pi * r / rings
        for s in range(seg):
            ph = TAU * s / seg
            V.append((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))
    V.append((0, 0, -1))
    for s in range(seg):
        F.append((0, 1 + s, 1 + (s + 1) % seg))
    for r in range(rings - 2):
        a, b = 1 + r * seg, 1 + (r + 1) * seg
        for s in range(seg):
            F.append((a + s, b + s, b + (s + 1) % seg, a + (s + 1) % seg))
    last = len(V) - 1, 1 + (rings - 2) * seg
    for s in range(seg):
        F.append((last[1] + (s + 1) % seg, last[1] + s, last[0]))
    return V, F


def g_lathe(profile, seg=16, cap_top=True, cap_bot=True):
    """profile: lista de (raio, z) de baixo para cima."""
    V, F = [], []
    n = len(profile)
    for (r, z) in profile:
        for s in range(seg):
            ph = TAU * s / seg
            V.append((r * math.cos(ph), r * math.sin(ph), z))
    for i in range(n - 1):
        a, b = i * seg, (i + 1) * seg
        for s in range(seg):
            F.append((a + s, a + (s + 1) % seg, b + (s + 1) % seg, b + s))
    if cap_bot and profile[0][0] > 1e-4:
        V.append((0, 0, profile[0][1])); c = len(V) - 1
        for s in range(seg):
            F.append(((s + 1) % seg, s, c))
    if cap_top and profile[-1][0] > 1e-4:
        V.append((0, 0, profile[-1][1])); c = len(V) - 1
        o = (n - 1) * seg
        for s in range(seg):
            F.append((o + s, o + (s + 1) % seg, c))
    return V, F


def g_cyl(r1=1, r2=1, h=1, seg=12):
    return g_lathe([(r1, 0), (r2, h)], seg)


def g_box(sx=1, sy=1, sz=1):
    x, y, z = sx / 2, sy / 2, sz / 2
    V = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return V, F


def g_torus(R=1, r=0.2, seg=20, sseg=8, arc=TAU):
    V, F = [], []
    full = abs(arc - TAU) < 1e-6
    n = seg if full else seg + 1
    for i in range(n):
        a = arc * i / seg
        for j in range(sseg):
            b = TAU * j / sseg
            V.append(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
    for i in range(seg):
        i2 = (i + 1) % n
        for j in range(sseg):
            F.append((i * sseg + j, i2 * sseg + j, i2 * sseg + (j + 1) % sseg, i * sseg + (j + 1) % sseg))
    return V, F


def g_extrude(pts, depth=0.1):
    """polígono 2D (x, z) extrudado em y (espessura). Bom para lâminas, orelhas, asas."""
    area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    if area < 0: pts = list(reversed(pts))
    n = len(pts); d = depth / 2
    V = [(x, -d, z) for (x, z) in pts] + [(x, d, z) for (x, z) in pts]
    F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        F.append((i, n + i, n + j, j))
    return V, F


def g_tube(path, radii, seg=8):
    """tubo ao longo de pontos 3D com raios variáveis (chifres, caudas, galhos)."""
    V, F = [], []
    P = [Vector(p) for p in path]
    up = Vector((0, 0, 1))
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        a = up if abs(t.dot(up)) < 0.95 else Vector((1, 0, 0))
        u = t.cross(a).normalized(); v = t.cross(u).normalized()
        r = radii[i]
        for s in range(seg):
            ph = TAU * s / seg
            V.append(tuple(p + (u * math.cos(ph) + v * math.sin(ph)) * r))
    for i in range(len(P) - 1):
        for s in range(seg):
            F.append((i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s))
    if radii[0] > 1e-4:
        V.append(tuple(P[0])); c = len(V) - 1
        for s in range(seg): F.append(((s + 1) % seg, s, c))
    if radii[-1] > 1e-4:
        V.append(tuple(P[-1])); c = len(V) - 1; o = (len(P) - 1) * seg
        for s in range(seg): F.append((o + s, o + (s + 1) % seg, c))
    return V, F


def g_crystal(sides=6, h=1, r=0.3, tip=0.35):
    return g_lathe([(0, 0), (r, tip), (r, h - tip), (0, h)], sides)


GEN = {'sphere': g_sphere, 'lathe': g_lathe, 'cyl': g_cyl, 'box': g_box, 'torus': g_torus,
       'extrude': g_extrude, 'tube': g_tube, 'crystal': g_crystal}


# ------------------------------------------------------------------ modelo
class Model:
    """Um modelo = armature + partes (malhas alternáveis) + papéis de cor + animações."""

    def __init__(self, name, roles=None):
        self.name = name
        self.bones = []          # (nome, pai, cabeça xyz)
        self.bidx = {}
        self.parts = {}          # parte -> {'V':[], 'F':[], 'vb':[], 'fr':[], 'fs':[]}
        self.roles = []          # (nome, cor padrão)
        self.ridx = {}
        self.anims = []          # (nome, fps, frames, loop, keys)
        self.flat_roles = set()
        for r, c in (roles or {}).items():
            self.role(r, c)

    # --- esqueleto
    def bone(self, name, parent, head):
        self.bidx[name] = len(self.bones)
        self.bones.append((name, parent, tuple(head)))
        return name

    def role(self, name, color='#ffffff', flat=False):
        if name not in self.ridx:
            self.ridx[name] = len(self.roles)
            self.roles.append((name, color))
        if flat: self.flat_roles.add(name)
        return name

    # --- peças
    def add(self, part, role, bone, geo, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, mirror=False, **kw):
        """adiciona uma peça à parte; geo = ('sphere', {...}) ou (verts, faces). mirror=True duplica em -x."""
        if isinstance(geo, tuple) and isinstance(geo[0], str):
            V, F = GEN[geo[0]](**(geo[1] if len(geo) > 1 else {}))
        else:
            V, F = geo
        self.role(role)
        if len(V) == 8 and len(F) == 6: smooth = False   # caixas: faces planas
        if isinstance(scale, (int, float)): scale = (scale, scale, scale)
        M = Matrix.Translation(loc) @ Euler(rot, 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
        flip = M.to_3x3().determinant() < 0
        sides = [(1, bone)]
        if mirror:
            b2 = bone.replace('.L', '.R') if bone.endswith('.L') else bone.replace('.R', '.L') if bone.endswith('.R') else bone[:-1] + 'r' if bone.endswith(('.fl', '.bl')) else bone
            sides.append((-1, b2))
        for sx, bn in sides:
            P = self.parts.setdefault(part, {'V': [], 'F': [], 'vb': [], 'fr': [], 'fs': []})
            o = len(P['V'])
            for v in V:
                w = M @ Vector(v)
                P['V'].append((w.x * sx, w.y, w.z))
                P['vb'].append(self.bidx[bn])
            for f in F:
                f2 = tuple(i + o for i in f)
                if (sx < 0) != flip: f2 = tuple(reversed(f2))
                # remove faces degeneradas
                if len(set(f2)) < 3: continue
                P['F'].append(f2); P['fr'].append(self.ridx[role]); P['fs'].append(smooth and role not in self.flat_roles)
        return self

    def mesh(self, part, role, V, F, weights, smooth=True):
        """malha pronta com pesos suaves: weights = (osso1, osso2, peso2) por vértice."""
        self.role(role); P = self.parts.setdefault(part, {'V': [], 'F': [], 'vb': [], 'fr': [], 'fs': []}); o = len(P['V'])
        P['V'] += [tuple(map(float, v)) for v in V]
        P['vb'] += [(self.bidx[a], self.bidx[b], float(w)) for (a, b, w) in weights]
        for f in F: P['F'].append(tuple(int(i) + o for i in f)); P['fr'].append(self.ridx[role]); P['fs'].append(smooth)

    # --- animação: keys = {bone: [(frame, (rx,ry,rz) graus, (lx,ly,lz) opcional, escala opcional)]}
    def anim(self, name, frames, keys, fps=24, loop=True):
        self.anims.append((name, fps, frames, loop, keys))

    # --------------------------------------------------------------- Blender
    def build_blender(self):
        """cria os objetos reais no Blender: armature, malhas com grupos de vértices e ações."""
        arm_data = bpy.data.armatures.new(self.name + '_rig')
        arm = bpy.data.objects.new(self.name + '_rig', arm_data)
        bpy.context.scene.collection.objects.link(arm)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode='EDIT')
        for (n, p, h) in self.bones:
            eb = arm_data.edit_bones.new(n)
            eb.head = h; eb.tail = (h[0], h[1], h[2] + 0.1); eb.roll = 0
            if p: eb.parent = arm_data.edit_bones[p]; eb.use_connect = False
        bpy.ops.object.mode_set(mode='OBJECT')
        mats = []
        for (rn, col) in self.roles:
            m = bpy.data.materials.get(self.name + ':' + rn) or bpy.data.materials.new(self.name + ':' + rn)
            c = hex_rgb(col); m.diffuse_color = (*c, 1)
            mats.append(m)
        self.objs = {}
        for pn, P in self.parts.items():
            me = bpy.data.meshes.new(self.name + ':' + pn)
            me.from_pydata(P['V'], [], P['F'])
            for m in mats: me.materials.append(m)
            for i, poly in enumerate(me.polygons):
                poly.material_index = P['fr'][i]; poly.use_smooth = P['fs'][i]
            me.validate(); me.update()
            ob = bpy.data.objects.new(self.name + ':' + pn, me)
            bpy.context.scene.collection.objects.link(ob)
            groups = [ob.vertex_groups.new(name=b[0]) for b in self.bones]
            for vi, bi in enumerate(P['vb']):
                if vi >= len(me.vertices): continue
                if isinstance(bi, tuple):
                    groups[bi[0]].add([vi], 1.0 - bi[2], 'REPLACE'); groups[bi[1]].add([vi], bi[2], 'ADD')
                else: groups[bi].add([vi], 1.0, 'REPLACE')
            mod = ob.modifiers.new('rig', 'ARMATURE'); mod.object = arm
            ob.parent = arm
            self.objs[pn] = ob
        self.arm = arm
        # ações
        arm.animation_data_create()
        self.actions = {}
        for (an, fps, frames, loop, keys) in self.anims:
            act = bpy.data.actions.new(self.name + '|' + an)
            set_action(arm, act)
            for pb in arm.pose.bones:
                pb.rotation_mode = 'XYZ'
            for bn, kl in keys.items():
                pb = arm.pose.bones[bn]
                for k in kl:
                    f, r = k[0], k[1]
                    pb.rotation_euler = Euler([math.radians(a) for a in r], 'XYZ')
                    pb.keyframe_insert('rotation_euler', frame=f)
                    if len(k) > 2 and k[2] is not None:
                        pb.location = bone_loc(k[2]); pb.keyframe_insert('location', frame=f)
                    if len(k) > 3 and k[3] is not None:
                        s = k[3] if isinstance(k[3], (tuple, list)) else (k[3],) * 3
                        pb.scale = bone_scale(s); pb.keyframe_insert('scale', frame=f)
            self.actions[an] = act
            for pb in arm.pose.bones:
                pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
        arm.animation_data.action = None
        return arm

    # --------------------------------------------------------------- exportação
    def export(self, sample_fps=15):
        arm = self.arm
        C = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))  # z-up(Blender) -> y-up(three)
        Ci = C.inverted()
        out = {'v': 1, 'name': self.name}
        if getattr(self, 'altura', 0): out['h'] = self.altura
        # ossos (posição local de repouso, eixos alinhados ao mundo)
        heads = {n: C @ Vector(h) for (n, p, h) in self.bones}
        bl = []
        for (n, p, h) in self.bones:
            hp = heads[n] - (heads[p] if p else Vector((0, 0, 0)))
            bl.append([n, self.bidx[p] if p else -1, r4(hp.x), r4(hp.y), r4(hp.z)])
        out['bones'] = bl
        out['roles'] = [[n, c] for (n, c) in self.roles]
        # malhas: avaliadas (pose de repouso), normais por canto
        arm.data.pose_position = 'REST'
        bpy.context.view_layer.update()
        parts = {}
        allv = []
        dg = bpy.context.evaluated_depsgraph_get()
        for pn, ob in self.objs.items():
            ob.modifiers['rig'].show_viewport = False
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        for pn, ob in self.objs.items():
            P = self.parts[pn]
            me = ob.evaluated_get(dg).to_mesh()
            me.calc_loop_triangles()
            cn = me.corner_normals
            key = {}; pos = []; nrm = []; bon = []; rol = []; idx = []
            for tri in me.loop_triangles:
                r = me.polygons[tri.polygon_index].material_index
                for li in tri.loops:
                    vi = me.loops[li].vertex_index
                    n = cn[li].vector
                    v = C @ me.vertices[vi].co; nn = (C.to_3x3() @ n).normalized()
                    k = (vi, round(nn.x, 2), round(nn.y, 2), round(nn.z, 2), r)
                    if k not in key:
                        key[k] = len(pos); pos.append(v); nrm.append(nn); bon.append(P['vb'][vi]); rol.append(r)
                    idx.append(key[k])
            ob.evaluated_get(dg).to_mesh_clear()
            if self.name == 'hero' and pn[:3] in ('tr_', 'pe_') or pn in ('hair8', 'hair8x', 'hair9', 'hair9x'):   # trajes: tira triângulos que não mudam a forma
                import meshoptimizer, numpy as np
                VP = np.array([tuple(v) for v in pos], np.float32); I = np.array(idx, np.uint32); d = np.zeros(len(I), np.uint32); c = meshoptimizer.simplify(d, I, VP, target_index_count=int(len(I) * .60) // 3 * 3, target_error=0.0014); idx = d[:c].tolist()
                us = sorted(set(idx)); mp = {v: i for i, v in enumerate(us)}; idx = [mp[i] for i in idx]; pos, nrm, bon, rol = ([q[i] for i in us] for q in (pos, nrm, bon, rol))
            parts[pn] = (pos, nrm, bon, rol, idx)
            allv += pos
        ext = max(max(abs(c) for c in v) for v in allv) if allv else 1
        sc = ext / 32000
        out['ps'] = sc
        # oclusão ambiente assada por vértice (raios curtos contra o corpo e a própria peça)
        from mathutils.bvhtree import BVHTree
        dirs = []
        for i in range(26):
            zc = 1 - (i + 0.5) / 26; q = math.sqrt(1 - zc * zc); t = i * 2.399963; dirs.append(Vector((q * math.cos(t), q * math.sin(t), zc)))
        base = parts.get('body')
        if 'roupa' in parts:   # herói: a roupa comum também faz sombra (menos nos trajes, que a substituem)
            tv, ti = [], []
            for q in ('body', 'roupa', 'pernas', 'botas'): o = len(tv); tv += parts[q][0]; ti += [o + k for k in parts[q][4]]
            vest = (tv, 0, 0, 0, ti)
        else: vest = base
        corpo = base; dist = ext * 0.085; aos = {}
        den = self.name == 'hero' or self.name.startswith('bicho_') or self.name.startswith('mob_')
        for pn, (pos, nrm, bon, rol, idx) in parts.items():
            if not den: continue
            tv = [tuple(v) for v in pos]; ti = [tuple(idx[i:i + 3]) for i in range(0, len(idx), 3)]
            base = corpo if pn[:3] in ('tr_', 'pe_') else vest
            if base and pn != 'body': o = len(tv); tv += [tuple(v) for v in base[0]]; ti += [tuple(o + k for k in base[4][i:i + 3]) for i in range(0, len(base[4]), 3)]
            bv = BVHTree.FromPolygons(tv, ti); a = bytearray(); seen = {}
            for v, n in zip(pos, nrm):
                q = n.to_track_quat('Z', 'Y').to_matrix(); occ = 0.0; og = v + n * ext * (0.0045 if pn[:3] == 'tr_' else 0.0016)
                for d in dirs:
                    h = bv.ray_cast(og, q @ d, dist)
                    if h[0] is not None: occ += (1 - h[3] / dist) * (0.35 + d.z)
                a.append(max(0, min(255, round(255 * (1 - min(1.0, occ / (20.0 if pn[:3] == 'tr_' else 13.0))) ** 1.15))))
            aos[pn] = b64(bytes(a))
        out['parts'] = {}
        for pn, (pos, nrm, bon, rol, idx) in parts.items():
            out['parts'][pn] = {
                'n': len(pos), **({'ao': aos[pn]} if den else {}),
                'p': b64(struct.pack('<%dh' % (len(pos) * 3), *[round(c / sc) for v in pos for c in v])),
                'o': b64(struct.pack('<%db' % (len(nrm) * 3), *[max(-127, min(127, round(c * 127))) for v in nrm for c in v])),
                'b': b64(bytes(b[0] if isinstance(b, tuple) else b for b in bon)), 'r': b64(bytes(rol)),
                'i': b64(struct.pack('<%dH' % len(idx), *idx)),
            }
            if self.name == 'hero' or self.name.startswith('bicho_'):   # versões leves (qualidade Média e Baixa): só outra lista de triângulos sobre os mesmos vértices
                import meshoptimizer, numpy as np
                VP = np.array([tuple(v) for v in pos], np.float32); I = np.array(idx, np.uint32).reshape(-1, 3); up = VP[I][:, :, 1].mean(1) > 1.60
                for kn, (rb, rh) in (('l1', (0.34, 0.50)), ('l2', (0.12, 0.24))):
                    o = []
                    for sel, r in ((I[~up], rb), (I[up], rh)):
                        if not len(sel): continue
                        src = np.ascontiguousarray(sel.reshape(-1)); d = np.zeros(len(src), np.uint32)
                        c = meshoptimizer.simplify(d, src, VP, target_index_count=max(36, int(len(src) * r) // 3 * 3), target_error=0.04 if kn == 'l1' else 0.09); o.append(d[:c])
                    q = np.concatenate(o); out['parts'][pn][kn] = b64(struct.pack('<%dH' % len(q), *q.tolist()))
            elif self.name.startswith('mob_') and len(idx) > 900:   # monstros: uma versão leve para as qualidades Média e Baixa
                import meshoptimizer, numpy as np
                VP = np.array([tuple(v) for v in pos], np.float32); I = np.array(idx, np.uint32); d = np.zeros(len(I), np.uint32); c = meshoptimizer.simplify(d, I, VP, target_index_count=int(len(I) * .42) // 3 * 3, target_error=0.03); out['parts'][pn]['l1'] = b64(struct.pack('<%dH' % c, *d[:c].tolist()))
            if any(isinstance(b, tuple) for b in bon):   # segundo osso (juntas suaves)
                out['parts'][pn]['b2'] = b64(bytes(b[1] if isinstance(b, tuple) else b for b in bon))
                out['parts'][pn]['w2'] = b64(bytes(round(b[2] * 255) if isinstance(b, tuple) else 0 for b in bon))
        # animações amostradas
        arm.data.pose_position = 'POSE'
        out['anims'] = {}
        sc_ = bpy.context.scene
        for (an, fps, frames, loop, keys) in self.anims:
            for pb in arm.pose.bones:
                pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
            set_action(arm, self.actions[an])
            n = max(2, round(frames / fps * sample_fps) + 1)
            animated = set(keys.keys())
            data = {}
            for i in range(n):
                f = i / (n - 1) * frames
                sc_.frame_set(int(math.floor(f)), subframe=f - math.floor(f))
                W = {}
                for (bn, p, h) in self.bones:
                    pb = arm.pose.bones[bn]; rest = arm.data.bones[bn].matrix_local
                    L = pb.matrix.to_3x3() @ rest.to_3x3().inverted()
                    M = Matrix.Translation(pb.head) @ L.to_4x4()
                    W[bn] = C @ M @ Ci
                for (bn, p, h) in self.bones:
                    if bn not in animated: continue
                    Lm = (W[p].inverted() @ W[bn]) if p else W[bn]
                    t, q, s = Lm.decompose()
                    d = data.setdefault(bn, {'p': [], 'q': [], 's': []})
                    d['p'] += [t.x, t.y, t.z]; d['q'] += [q.x, q.y, q.z, q.w]; d['s'] += [s.x, s.y, s.z]
            tracks = []
            for bn, d in data.items():
                bi = self.bidx[bn]
                rest = Vector(bl[bi][2:5])
                p = d['p']
                if any(abs(p[j * 3 + a] - rest[a]) > 1e-4 for j in range(n) for a in range(3)):
                    tracks.append([bi, 'p', b64(struct.pack('<%dh' % len(p), *[round(c / sc) for c in p]))])
                q = d['q']
                # continuidade do quaternion
                for j in range(1, n):
                    if sum(q[j * 4 + a] * q[(j - 1) * 4 + a] for a in range(4)) < 0:
                        for a in range(4): q[j * 4 + a] = -q[j * 4 + a]
                if any(abs(q[j * 4 + a] - (1 if a == 3 else 0)) > 1e-4 for j in range(n) for a in range(4)):
                    tracks.append([bi, 'q', b64(struct.pack('<%dh' % len(q), *[round(c * 32767) for c in q]))])
                s = d['s']
                if any(abs(c - 1) > 1e-4 for c in s):
                    tracks.append([bi, 's', b64(struct.pack('<%dh' % len(s), *[round(c * 4096) for c in s]))])
            out['anims'][an] = {'n': n, 'd': frames / fps, 'loop': loop, 't': tracks}
        arm.animation_data.action = None
        sc_.frame_set(0)
        return out


def set_action(ob, act):
    ad = ob.animation_data
    ad.action = act
    if act is not None and hasattr(ad, 'action_slot') and len(act.slots):
        ad.action_slot = act.slots[0]


def bone_loc(l):
    # bones apontam para +Z: local x = X, local y = Z, local z = -Y
    return (l[0], l[2], -l[1])


def bone_scale(s):
    return (s[0], s[2], s[1])


def r4(x): return round(x, 4)


def b64(b): return base64.b64encode(b).decode('ascii')


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def tri_wave(t, period):
    return math.sin(TAU * t / period)
