# Ferramentas de escultura dos monstros: corpo por campos de distância (uma pele contínua), pintura com bordas
# limpas, pesos suaves, olhos com pálpebras, bocas, dentes, chifres, tufos de pelo e asas. Frente = -y, z para cima.
import math, random
import numpy as np
from mathutils import Euler, Vector
from eam import Model, g_lathe, g_extrude, g_crystal, g_torus, g_tube, g_sphere, TAU
from common import *
from monsters import ROLES as R0, crown, plan_blob, plan_biped, plan_flyer, plan_float, plan_multileg, plan_plant, plan_chain
from human import ell, cap, su, ss, sculpt, wob, sst
R0.update(olho='#e9e2d2', iris='#c88a2a', pupila='#0c0a10', brilho='#ffffff', dente='#efe6cf', chifre='#4a3c34', garra='#2e2622', boca='#5a1e26', nariz='#241a1c',
          couro='#6e4a2e', couro2='#4a3020', ferro='#8e98a4', musgo='#5e8a3a', pele='#c8a070', palha='#d8b45a', membrana='#7a4a5a', corda='#b89a68')
V3 = lambda *a: np.array(a, float)
def esp(p, on=True): return (-p[0], p[1], p[2]) if on else p
def par(b):   # osso do outro lado
    for a, c in (('.L', '.R'), ('.fl', '.fr'), ('.bl', '.br')):
        if b.endswith(a): return b[:-len(a)] + c
    return b


class Esc:
    def __init__(s, m, floor=False): s.m = m; s.P = []; s.K = []; s.pt = []; s.ds = []; s.tf = []; s.floor = floor
    # --- peças do corpo
    def _add(s, role, bone, fn, box, k, mi, cut=False):
        for q in ((0, 1) if mi else (0,)):
            f = fn if not q else (lambda P, fn=fn: fn(P * V3(-1, 1, 1))); lo, hi = box
            if q: lo, hi = V3(-hi[0], lo[1], lo[2]), V3(-lo[0], hi[1], hi[2])
            (s.K if cut else s.P).append((role, par(bone) if q else bone, f, k, lo, hi))
        return s
    def _ell(s, c, r, rot):
        c, r = V3(*c), V3(*((r,) * 3 if isinstance(r, (int, float)) else r))
        if rot: M = np.array(Euler(rot).to_matrix()); f = lambda P: ell((P - c) @ M, (0, 0, 0), r)
        else: f = lambda P: ell(P, c, r)
        q = r.max() if rot else r; return f, (c - q, c + q)
    def E(s, role, bone, c, r, k=.04, rot=None, mi=0): f, b = s._ell(c, r, rot); return s._add(role, bone, f, b, k, mi)
    def C(s, role, bone, a, b, ra, rb=None, k=.03, mi=0, sc=(1, 1, 1)):
        rb = ra if rb is None else rb; A, B = V3(*a), V3(*b); q = max(ra, rb) * max(sc); return s._add(role, bone, lambda P: cap(P, a, b, ra, rb, sc), (np.minimum(A, B) - q, np.maximum(A, B) + q), k, mi)
    def T(s, role, bone, pts, rs, k=.03, mi=0, sc=(1, 1, 1)):
        for i in range(len(pts) - 1): s.C(role, bone if isinstance(bone, str) else bone[min(i, len(bone) - 1)], pts[i], pts[i + 1], rs[i] if not isinstance(rs, (int, float)) else rs, rs[i + 1] if not isinstance(rs, (int, float)) else rs, k, mi, sc)
        return s
    def X(s, c, r, k=.02, rot=None, mi=0): f, b = s._ell(c, r, rot); return s._add('', '', f, b, k, mi, True)
    def F(s, role, bone, fn, lo, hi, k=.03, mi=0): return s._add(role, bone, fn, (V3(*lo), V3(*hi)), k, mi)
    # --- pintura e relevo
    def R(s, role, c, r, mi=0, rot=None):
        f, _ = s._ell(c, r, rot); s.pt.append((role, f)); return s.R(role, esp(c), r, 0, rot and (rot[0], -rot[1], -rot[2])) if mi else s
    def RF(s, role, fn): s.pt.append((role, fn)); return s
    def D(s, fn): s.ds.append(fn); return s
    def boca(s, pts, r=.014, role='boca', deep=1.0):   # fenda com interior escuro; pts = (x, z)
        Q = [(x, s.fy(x, z) + r * .2, z) for x, z in pts]; f = lambda P: np.min([cap(P, Q[i], Q[i + 1], r, r, (1, 1.6 * deep, 1)) for i in range(len(Q) - 1)], 0)
        s.K.append(('', '', f, .008, V3(0, 0, 0), V3(0, 0, 0))); s.pt.append((role, lambda P: f(P) - r * .22)); return s
    # --- avaliação
    def base(s, P):
        d = None
        for (_, _, f, k, _, _) in s.P: q = f(P); d = q if d is None else su(d, q, k)
        for (_, _, f, k, _, _) in s.K: d = ss(d, f(P), k)
        return d
    def campo(s, P):
        d = s.base(P)
        for f in s.ds: d = d + f(P)
        return np.maximum(d, -P[..., 2]) if s.floor else d
    def fy(s, x, z, y0=-1.6, y1=.6, back=False):
        ys = np.linspace(y0, y1, 1400) if not back else np.linspace(1.6, -.6, 1400); d = s.base(np.stack([np.full(1400, x), ys, np.full(1400, z)], -1)); i = int(np.argmax(d < 0)); return float(ys[i]) if d[i] < 0 else 0.0
    def fz(s, x, y, z0=2.4): zs = np.linspace(z0, 0, 1600); d = s.base(np.stack([np.full(1600, x), np.full(1600, y), zs], -1)); i = int(np.argmax(d < 0)); return float(zs[i]) if d[i] < 0 else 0.0
    def tufo(s, role, sel, dr, L, r, n, bend=.18): s.tf.append((role, sel, dr, L, r * .62, int(n * 1.3), bend)); return s
    def pesos(s, V, R):
        by = {}
        for (_, b, f, _, _, _) in s.P: q = f(V); by[b] = np.minimum(by[b], q) if b in by else q
        bs = list(by); D = np.stack([by[b] for b in bs], -1); o = np.argsort(D, 1); W = []
        for i in range(len(V)):
            a = o[i, 0]
            if len(bs) > 1: c = o[i, 1]; t = max(0., 1 - (D[i, c] - D[i, a]) / R); W.append((bs[a], bs[c], .5 * t * t * (3 - 2 * t)))
            else: W.append((bs[a], bs[a], 0.))
        return W
    def fim(s, tris=3000, vox=None, part='body', R=None):
        lo = np.min([p[4] for p in s.P], 0) - .05; hi = np.max([p[5] for p in s.P], 0) + .05; H = (hi - lo).max(); vox = vox or H / 118
        V, F = sculpt(s.campo, lo, hi, vox, tris); F = [t for f in F for t in ([f] if len(f) == 3 else [(f[0], f[j], f[j + 1]) for j in range(1, len(f) - 1)])]
        roles = []; [roles.append(p[0]) for p in s.P if p[0] not in roles]
        def campos(V): return np.stack([np.min([p[2](V) for p in s.P if p[0] == r], 0) for r in roles], -1)
        if len(roles) > 1:
            for i in range(1, len(roles)): V, F = corta(V, F, (lambda G: G[:, i] - np.min(np.delete(G, i, 1), 1))(campos(V)))
        ctr = lambda: V[np.array(F)].mean(1); lab = None
        for (r, f) in s.pt: V, F = corta(V, F, f(V))
        lab = [roles[i] for i in np.argmin(campos(ctr()), 1)]
        for (r, f) in s.pt:
            for i in np.nonzero(f(ctr()) < 0)[0]: lab[i] = r
        W = s.pesos(V, R or H * .07); s.V, s.F = V, F
        for r in dict.fromkeys(lab): s.m.role(r)
        for r in dict.fromkeys(lab): pass
        P = s.m.parts.setdefault(part, {'V': [], 'F': [], 'vb': [], 'fr': [], 'fs': []}); o = len(P['V']); P['V'] += [tuple(map(float, v)) for v in V]; P['vb'] += [(s.m.bidx[a], s.m.bidx[b], float(w)) for a, b, w in W]
        for f, r in zip(F, lab): P['F'].append(tuple(int(i) + o for i in f)); P['fr'].append(s.m.ridx[r]); P['fs'].append(True)
        if s.tf:
            A = np.array(F); n = np.cross(V[A[:, 1]] - V[A[:, 0]], V[A[:, 2]] - V[A[:, 0]]); ar = np.linalg.norm(n, axis=1); n /= ar[:, None] + 1e-12; c = V[A].mean(1); rg = random.Random(7)
            for (role, sel, dr, L, r, cnt, bend) in s.tf:
                ok = [i for i in range(len(F)) if ar[i] > 1e-7 and sel(c[i], n[i])]
                if not ok: continue
                pk = []   # espalha: escolhe o ponto mais distante dos já escolhidos
                cand = rg.sample(ok, min(len(ok), cnt * 6)); pk = [cand[0]]; dd = np.linalg.norm(c[cand] - c[cand[0]], axis=1)
                while len(pk) < min(cnt, len(cand)): j = int(np.argmax(dd)); pk.append(cand[j]); dd = np.minimum(dd, np.linalg.norm(c[cand] - c[cand[j]], axis=1))
                for i in pk:
                    d = V3(*(dr(c[i]) if callable(dr) else dr)); d = d / np.linalg.norm(d); g = n[i] * bend + d; g /= np.linalg.norm(g); q = L * rg.uniform(.75, 1.2); sd = np.cross(g, n[i]); sd /= np.linalg.norm(sd) + 1e-9
                    up = np.cross(sd, g); a = c[i] - n[i] * r * .7; mdl = a + g * q * .5 + n[i] * r * .5; e = a + g * q + d * q * .12 - n[i] * r * .3
                    VV = [a - sd * r, a + sd * r, a + up * r * 1.3, mdl - sd * r * .75, mdl + sd * r * .75, mdl + up * r * .9, e]; FF = [(0, 2, 5, 3), (2, 1, 4, 5), (1, 0, 3, 4), (3, 5, 6), (5, 4, 6), (4, 3, 6)]
                    if np.dot(np.cross(VV[2] - VV[0], VV[5] - VV[0]), n[i]) < 0: FF = [f[::-1] for f in FF]
                    s.m.mesh(part, role, VV, FF, [W[F[i][0]]] * 7)
        return s


def corta(V, F, g):   # divide os triângulos na linha g = 0: bordas de cor lisas
    g = np.where(np.abs(g) < 1e-4, 1e-4, g); V = [tuple(v) for v in V]; new = {}; O = []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in new: t = g[a] / (g[a] - g[b]); t = min(.97, max(.03, t)); new[k] = len(V); V.append(tuple(V[a][i] + (V[b][i] - V[a][i]) * t for i in range(3)))
        return new[k]
    for f in F:
        S = [g[i] < 0 for i in f]
        if all(S) or not any(S): O.append(tuple(f)); continue
        i = next(j for j in range(3) if S[j] != S[(j + 1) % 3] and S[j] != S[(j + 2) % 3]); a, b, c = f[i], f[(i + 1) % 3], f[(i + 2) % 3]; p, q = mid(a, b), mid(a, c); O += [(a, p, q), (p, b, c), (p, c, q)]
    return np.array(V), O


# ------------------------------------------------------------------ peças prontas
def calota(R, au, av=None, seg=12, rings=2):   # calota esférica virada para -y; au/av = abertura horizontal/vertical
    av = av or au; V, F = [(0, -R, 0)], []
    for i in range(1, rings + 1):
        for j in range(seg): t = TAU * j / seg; u, v = au * i / rings * math.cos(t), av * i / rings * math.sin(t); d = math.hypot(u, v); q = math.sin(d) / d; V.append((R * u * q, -R * math.cos(d), R * v * q))
    for j in range(seg): F.append((0, 1 + j, 1 + (j + 1) % seg))
    for i in range(rings - 1):
        for j in range(seg): a, b = 1 + i * seg + j, 1 + i * seg + (j + 1) % seg; F.append((a, a + seg, b + seg, b))
    return V, F
def palp(R, f0, f1, seg=12, st=4, th=.10):   # pálpebra: varre de f0 a f1 (0 = frente, 90 = cima)
    V, F = [], []
    for i in range(st + 2):
        f = math.radians(f0 + (f1 - f0) * min(i, st) / st); r = R * (1 - th) if i > st else R
        for j in range(seg + 1): t = math.pi * j / seg; V.append((r * math.cos(t), -r * math.sin(t) * math.cos(f), r * math.sin(t) * math.sin(f)))
    for i in range(st + 1):
        for j in range(seg): a = i * (seg + 1) + j; q = (a, a + 1, a + seg + 2, a + seg + 1); F.append(q if f0 > f1 else q[::-1])
    return V, F
def olho(m, bone, c, r, az=.45, el=0., lid='c1', up=38, lo=42, roll=0., pup='r', part='eyes', mi=1, ir=.80, s=None, sclera='olho', glow=False):
    if s is not None: c = (c[0], s.fy(c[0], c[2]) + r * c[1], c[2])    # c = (x, quanto afunda, z)
    rot = (el, 0, az); M = Euler(rot).to_matrix(); A = lambda role, g, sm=True: m.add(part, role, bone, g, loc=c, rot=rot, scale=r, mirror=bool(mi), smooth=sm)
    A('glow' if glow else sclera, g_sphere(14, 9))
    if not glow: A('iris', calota(1.025, ir, ir)); a = ir * .52; A('pupila', calota(1.05, *(dict(r=(a, a), v=(a * .42, ir * .92), h=(ir * .85, a * .5))[pup]), 10)); q = M @ Vector((-.34 if az >= 0 else .34, -.94, .42)); m.add(part, 'brilho', bone, g_sphere(6, 4), loc=tuple(c[i] + q[i] * r for i in range(3)), scale=r * .15, mirror=bool(mi))
    if lid:
        Q = (M @ Euler((0, roll, 0)).to_matrix()).to_euler()
        for g in (palp(1.11, 165, up), palp(1.09, -165, -lo)): m.add(part, lid, bone, g, loc=c, rot=tuple(Q), scale=r, mirror=bool(mi))
def pont(m, role, bone, a, b, r, bend=(0, 0, 0), n=6, part='body', mi=0, st=3, pw=1.0):   # garra, dente, chifre: afina de a até b
    P = [tuple(a[i] + (b[i] - a[i]) * t + bend[i] * 4 * t * (1 - t) for i in range(3)) for t in [j / st for j in range(st + 1)]]; m.add(part, role, bone, ('tube', {'path': P, 'radii': [r * (1 - j / st) ** pw + r * .03 for j in range(st + 1)], 'seg': n}), mirror=bool(mi))
def tubo(m, role, bone, pts, rs, n=8, part='body', mi=0): m.add(part, role, bone, ('tube', {'path': pts, 'radii': [rs] * len(pts) if isinstance(rs, (int, float)) else rs, 'seg': n}), mirror=bool(mi))
def bola(m, role, bone, c, r, part='body', mi=0, seg=10, rings=6, rot=(0, 0, 0), sm=True): m.add(part, role, bone, ('sphere', {'seg': seg, 'rings': rings}), loc=c, rot=rot, scale=r, mirror=bool(mi), smooth=sm)
def dentes(m, role, bone, pts, h, r, up=False, part='body'):   # fila de dentes: pts = (x, y, z)
    for i, p in enumerate(pts): q = h * (1 + .25 * math.sin(i * 2.4)); pont(m, role, bone, p, (p[0] * .97, p[1] * .985, p[2] + (q if up else -q)), r, n=5, part=part, st=2)
def dois(g): V, F = list(g[0]), list(g[1]); n = len(V); return V + V, F + [tuple(i + n for i in f[::-1]) for f in F]
def cor(m, role, c): m.role(role); m.roles[m.ridx[role]] = (role, c)
def garras(m, bone, c, w, L, r=.012, n=3, role='garra', mi=1, dz=-.6):   # garras na ponta da pata
    for i in range(n): x = c[0] + (i - (n - 1) / 2) * w; pont(m, role, bone, (x, c[1], c[2]), (x * 1.01, c[1] - L, c[2] + L * dz), r, (0, 0, L * .22), n=5, mi=mi, st=2)
def asa(m, bone, raiz, dedos, membrana, osso, corpo, mi=1, r=.018, barr=.02, part='body'):
    """asa de membrana: raiz (ombro), dedos = [pontas], corpo = ponto onde a membrana prende no tronco. O 1º dedo sai do punho."""
    raiz, corpo = V3(*raiz), V3(*corpo); D = [V3(*d) for d in dedos]; pu = raiz + (D[0] - raiz) * .46 + V3(0, -.02, .10 * np.linalg.norm(D[0] - raiz)); tubo(m, osso, bone, [tuple(raiz), tuple((raiz + pu) / 2 + V3(0, 0, -.01)), tuple(pu)], [r * 1.5, r * 1.1, r], 7, part, mi)
    for d in D: q = (pu + d) / 2 + V3(0, 0, .035 * np.linalg.norm(d - pu) * 2); tubo(m, osso, bone, [tuple(pu), tuple(q), tuple(d)], [r * .85, r * .55, r * .12], 5, part, mi)
    pont(m, 'garra', bone, tuple(pu), tuple(pu + V3(.01, -.05, .05)), r * .8, n=5, mi=mi, st=2)
    B = [*D, corpo]; V, F = [], []; NR, NC = 5, 5
    for k in range(len(B) - 1):
        a, b = B[k], B[k + 1]; o = len(V); pa = pu; pb = pu if k < len(B) - 2 else raiz
        for i in range(NR):
            t = i / (NR - 1)
            for j in range(NC):
                u = j / (NC - 1); f = 1 - (.24 if i == NR - 1 else .24 * t * t) * math.sin(u * math.pi); L = (pa + (a - pa) * t + V3(0, 0, .035 * np.linalg.norm(a - pa) * 8 * t * (1 - t) * .5)) * (1 - u) + (pb + (b - pb) * t + V3(0, 0, .035 * np.linalg.norm(b - pb) * 8 * t * (1 - t) * .5 * (k < len(B) - 2))) * u
                c = pa * (1 - u) + pb * u; p = c + (L - c) * f + V3(0, barr, -barr) * math.sin(u * math.pi) * math.sin(t * math.pi) * 1.4; V.append(tuple(p))
        for i in range(NR - 1):
            for j in range(NC - 1): q = o + i * NC + j; F.append((q, q + 1, q + NC + 1, q + NC))
    m.add(part, membrana, bone, dois((V, F)), mirror=bool(mi))
def pena(L, w, curva=.12, n=4):   # pena ao longo de +x
    V, F = [(0, 0, 0)], []
    for i in range(1, n): t = i / n; q = w * math.sin(min(1, t * 1.25) * math.pi / 2) * (1 - .25 * t); z = -curva * L * t * t; V += [(L * t, q, z - w * .12), (L * t, 0, z + w * .12), (L * t, -q, z - w * .12)]
    V.append((L, 0, -curva * L)); F += [(0, 2, 1), (0, 3, 2)]
    for i in range(n - 2): a = 1 + i * 3; F += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    a = 1 + (n - 2) * 3; e = len(V) - 1; F += [(a, a + 1, e), (a + 1, a + 2, e)]; return dois((V, F))
def asap(m, bone, raiz, L, cores=('c1', 'c1d', 'c2'), inc=0., abre=(-1.35, .30), n=9, w=.045, mi=1, part='body', dobra=.42):
    """asa de penas: braço e três camadas de penas abertas em leque. inc = inclinação para cima."""
    raiz = V3(*raiz); ci, si = math.cos(inc), math.sin(inc); at = lambda t: raiz + V3(ci * L * dobra * t, -.02 * math.sin(t * 3), si * L * dobra * t + .05 * L * math.sin(t * math.pi))
    tubo(m, cores[0], bone, [tuple(at(t)) for t in (0, .35, .7, 1)], [w * .9, w * .85, w * .7, w * .35], 8, part, mi)
    for cam, (cor, k, l, z) in enumerate(((cores[1], n, 1., 0), (cores[0], n - 1, .62, .012), (cores[2], n - 2, .36, .022))):
        for i in range(k):
            t = i / (k - 1); an = lerp(abre[0], abre[1], t ** 1.25); p = at(.08 + .92 * t) + V3(0, .01, z); c = l * L * lerp(.42, .66, t)
            m.add(part, cor, bone, pena(c, w * (1.05 if cam == 0 else 1.15)), loc=tuple(p), rot=(0, -inc * (.4 + .6 * t), -an if False else -an), mirror=bool(mi))


# ------------------------------------------------------------------ quadrúpede com joelhos e mandíbula
def plan_q(name, bz, x, fy, by, neck, head, jaw, tail, tail2, amp=30, ritmo=14, kz=.5):
    m = Model(name, R0); b = m.bone; b('root', None, (0, 0, 0)); b('body', 'root', (0, 0, bz)); b('neck', 'body', neck); b('head', 'neck', head); b('jaw', 'head', jaw); b('tail', 'body', tail); b('tail2', 'tail', tail2)
    for n, sx, y in (('fl', 1, fy), ('fr', -1, fy), ('bl', 1, by), ('br', -1, by)): b('leg.' + n, 'body', (x * sx, y, bz)); b('sh.' + n, 'leg.' + n, (x * sx, y + (.015 if n[0] == 'f' else -.05 * bz / .4), bz * kz))
    Z = (0, 0, 0); q, h = ritmo // 4, ritmo // 2
    m.anim('idle', 48, {'body': [(0, Z, None, (1, 1, 1)), (24, Z, None, (1.025, 1.015, 1.03)), (48, Z, None, (1, 1, 1))], 'neck': [(0, Z), (14, (3, 8, 0)), (30, (-3, -9, 0)), (48, Z)], 'head': [(0, Z), (12, (-4, 6, 3)), (26, (3, -8, -3)), (40, (2, 0, 0)), (48, Z)], 'jaw': [(0, Z), (22, (5, 0, 0)), (30, Z), (48, Z)],
                        'tail': [(0, Z), (12, (4, 14, 0)), (24, Z), (36, (4, -14, 0)), (48, Z)], 'tail2': [(0, (0, -8, 0)), (12, (0, 12, 0)), (24, (0, 8, 0)), (36, (0, -12, 0)), (48, (0, -8, 0))]})
    K = {}
    for n, ph in (('fl', 0), ('br', 0), ('fr', h), ('bl', h)):
        L, S = [], []; back = n[0] == 'b'
        for f in range(0, ritmo + 1, max(1, ritmo // 8)): t = TAU * (f + ph) / ritmo; L.append((f, (-amp * math.cos(t), 0, 0))); u = max(0., math.sin(t)); S.append((f, ((-1 if back else 1) * -(8 + 48 * u) * (1 if not back else -1) * (1 if back else -1) * (-1 if back else 1), 0, 0)))
        K['leg.' + n] = L; K['sh.' + n] = S
    K.update({'body': [(0, (3, 0, 0), (0, 0, 0)), (q, (-2, 0, 0), (0, 0, .035)), (h, (3, 0, 0), (0, 0, 0)), (h + q, (-2, 0, 0), (0, 0, .035)), (ritmo, (3, 0, 0), (0, 0, 0))], 'neck': [(0, (4, 0, 0)), (q, (-4, 0, 0)), (h, (4, 0, 0)), (h + q, (-4, 0, 0)), (ritmo, (4, 0, 0))], 'tail': [(0, (-10, 9, 0)), (h, (-10, -9, 0)), (ritmo, (-10, 9, 0))], 'tail2': [(0, (0, -12, 0)), (h, (0, 12, 0)), (ritmo, (0, -12, 0))]})
    m.anim('move', ritmo, K)
    m.anim('attack', 14, {'body': [(0, Z, Z), (4, (-9, 0, 0), (0, .10, -.02)), (7, (9, 0, 0), (0, -.32, .05)), (14, Z, Z)], 'neck': [(0, Z), (4, (-18, 0, 0)), (7, (20, 0, 0)), (14, Z)], 'head': [(0, Z), (4, (-14, 0, 0)), (7, (10, 0, 8)), (14, Z)], 'jaw': [(0, Z), (4, (34, 0, 0)), (6, (38, 0, 0)), (8, (2, 0, 0)), (14, Z)],
                          'leg.fl': [(0, Z), (4, (-24, 0, 0)), (7, (-44, 0, 0)), (14, Z)], 'leg.fr': [(0, Z), (4, (-24, 0, 0)), (7, (-40, 0, 0)), (14, Z)], 'sh.fl': [(0, Z), (4, (40, 0, 0)), (7, (8, 0, 0)), (14, Z)], 'sh.fr': [(0, Z), (4, (40, 0, 0)), (7, (8, 0, 0)), (14, Z)], 'leg.bl': [(0, Z), (7, (28, 0, 0)), (14, Z)], 'leg.br': [(0, Z), (7, (28, 0, 0)), (14, Z)]}, loop=False)
    return m
def pernas(s, role, x, fy, by, top, r, pe='pata', rp=None, kz=.5, sh=1.0, k=.05):
    """quatro patas com ombro, coxa, canela e pé; pe = 'pata' (dedos e garras) ou 'casco'"""
    m = s.m; rp = rp or role; kn = top * kz; bk = .05 * top / .4
    s.E(role, 'leg.fl', (x * .92, fy, top * .98), (r * 1.25 * sh, r * 1.9 * sh, r * 2.1 * sh), k, mi=1); s.C(role, 'leg.fl', (x, fy, top * .85), (x * 1.02, fy + .015, kn), r * 1.02, r * .78, k, mi=1); s.C(role, 'sh.fl', (x * 1.02, fy + .015, kn), (x * 1.03, fy, top * .14), r * .76, r * .58, .02, mi=1)
    s.E(role, 'leg.bl', (x * .90, by, top * .95), (r * 1.35 * sh, r * 2.3 * sh, r * 2.3 * sh), k, mi=1); s.C(role, 'leg.bl', (x, by, top * .82), (x * 1.04, by - bk, kn), r * 1.35, r * .88, k, mi=1); s.C(role, 'sh.bl', (x * 1.04, by - bk, kn), (x * 1.06, by + bk * 1.2, top * .30), r * .80, r * .56, .02, mi=1); s.C(role, 'sh.bl', (x * 1.06, by + bk * 1.2, top * .30), (x * 1.06, by + bk * .5, top * .12), r * .56, r * .54, .015, mi=1)
    for bn, y in (('sh.fl', fy), ('sh.bl', by + bk * .5)):
        X = x * 1.05
        if pe == 'casco': s.C(rp, bn, (X, y, top * .12), (X, y - r * .35, r * .42), r * .70, r * .92, .012, mi=1); s.X((X, y - r * 1.4, 0), (r * .10, r * 1.1, r * 1.0), .006, mi=1)
        else:
            s.E(rp, bn, (X, y - r * .45, r * .62), (r * 1.05, r * 1.45, r * .68), .025, mi=1)
            for i in (-1, 0, 1): s.E(rp, bn, (X + i * r * .60, y - r * 1.45, r * .42), (r * .40, r * .62, r * .44), .014, mi=1)
            garras(m, bn, (X, y - r * 1.85, r * .42), r * .60, r * .75, r * .20)
