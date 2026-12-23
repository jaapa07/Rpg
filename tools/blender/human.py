# Herói/NPC de proporção adulta: corpo esculpido por campos de distância (SDF), roupa com dobras,
# cabelo em mechas e pesos suaves nas juntas. Chapéus e armas vêm de hero.py, reposicionados.
import math, random
import numpy as np
import bpy
from skimage.measure import marching_cubes
from eam import Model, g_lathe, g_extrude, g_tube, g_torus, g_sphere, TAU
from common import *
from hero import ROLES as R0, hats, weapons, anims as old_anims

ROLES = dict(R0); ROLES['blush'] = '#b8665c'; ROLES.update(eyeD='#1f3260', eyeL='#7fa8ee')
from equip import equip, ROLES as EQR
from herois import ROLES as HER
ROLES.update(HER); ROLES.update(EQR); ROLES.setdefault('bone', '#e8dcc0')
HDZ = -0.034; HS = 1.15; HP = (0.0, 0.01, 1.655)                       # escala e pivô da cabeça
SH, EL, WR = (0.180, 0.012, 1.500), (0.262, 0.02, 1.262), (0.312, -0.012, 1.035)   # ombro, cotovelo, punho
HAND = (0.322, -0.03, 0.915)
HIPJ, KNEE, ANK = (0.092, 0, 0.98), (0.106, -0.004, 0.53), (0.112, 0.012, 0.1)


# ---------------------------------------------------------------- campos de distância
def ell(P, c, r):
    q = (P - np.array(c)) / np.array(r); k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q / np.array(r), axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(P, a, b, ra, rb, sc=(1, 1, 1)):
    s = np.array(sc); a = np.array(a) / s; b = np.array(b) / s; Q = P / s; d = b - a
    t = np.clip(((Q - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(Q - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def su(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ss(a, b, k): return -su(-a, b, k)       # subtrai b de a
def sst(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def wob(P, f, s=0.0):
    x, y, z = P[..., 0] * f, P[..., 1] * f, P[..., 2] * f
    return (np.sin(x * 1.3 + 2 * np.sin(z * 0.9 + s)) * np.cos(y * 1.1 + 1.7 * np.sin(x * 0.7 + s)) + np.sin(z * 1.6 + 1.5 * np.sin(y + s * 2))) * 0.5
def sculpt(fn, lo, hi, vox, tris):
    ax = [np.arange(lo[i], hi[i] + vox, vox) for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    V, F, _, _ = marching_cubes(fn(P).astype(np.float32), 0.0, spacing=(vox,) * 3); V = V + np.array(lo)
    me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], F[:, ::1].tolist()); ob = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(ob)
    if len(F) > tris: md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = tris / len(F)
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    V = np.array([v.co[:] for v in e.vertices]); F = [tuple(p.vertices) for p in e.polygons]; bpy.data.objects.remove(ob)
    # orienta as faces para fora
    a = np.array([f[:3] for f in F]); vol = np.einsum('ij,ij->i', V[a[:, 0]], np.cross(V[a[:, 1]], V[a[:, 2]])).sum()
    if vol < 0: F = [f[::-1] for f in F]
    return V, F


# ---------------------------------------------------------------- pesos
def s1(a, b, x): t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def along(v, J, A, r):
    d = np.array(J) - np.array(A); d /= np.linalg.norm(d); return s1(-r, r, float((np.array(v) - np.array(J)) @ d))
def mir(p, s): return (p[0] * s, p[1], p[2])
def w_top(v):
    s = 1 if v[0] >= 0 else -1; L = '.L' if s > 0 else '.R'; x = abs(v[0]); a = mir(v, s)
    lim = 0.135 + 0.055 * s1(1.42, 1.25, v[2])                # onde começa a manga
    if x > lim and v[2] > 0.97 and (a - np.array((0.2, 0, 1.2)))[0] > -0.04 and not (v[2] < 1.2 and x < 0.205):
        t = along(a, EL, SH, 0.05)
        if t > 0: return ('arm' + L, 'fore' + L, t)
        return ('chest', 'arm' + L, s1(lim, lim + 0.075, x))
    if v[2] > 1.05: return ('hips', 'chest', s1(1.1, 1.28, v[2]))
    return ('hips', 'leg' + L, s1(1.0, 0.8, v[2]) * 0.62 * s1(0.0, 0.05, x))
def w_leg(v):
    s = 1 if v[0] >= 0 else -1; L = '.L' if s > 0 else '.R'; t = s1(0.60, 0.46, v[2])
    return ('leg' + L, 'shin' + L, t) if v[2] < 0.75 else ('hips', 'leg' + L, s1(1.06, 0.9, v[2]))
def w_hand(v): L = '.L' if v[0] > 0 else '.R'; return ('fore' + L, 'hand' + L, s1(1.045, 0.99, v[2]))
def w_neck(v): return ('chest', 'head', s1(1.55, 1.64, v[2]))
def w_skirt(k=0.5): return lambda v: ('hips', ('leg.L' if v[0] > 0 else 'leg.R'), s1(1.0, 0.6, v[2]) * k * s1(0, 0.09, abs(v[0])))
def w_one(b): return lambda v: (b, b, 0.0)
def headsp(V): return [tuple(HP[i] + (v[i] - HP[i]) * HS + (HDZ if i == 2 else 0) for i in range(3)) for v in V]


def build_human():
    random.seed(5); m = Model('hero', ROLES); b = m.bone
    b('root', None, (0, 0, 0)); b('hips', 'root', (0, 0, 1.02)); b('chest', 'hips', (0, 0, 1.19)); b('head', 'chest', (0, 0.015, 1.60))
    for s, sx in (('L', 1), ('R', -1)):
        b('arm.' + s, 'chest', mir(SH, sx)); b('fore.' + s, 'arm.' + s, mir(EL, sx)); b('hand.' + s, 'fore.' + s, mir(WR, sx))
        b('leg.' + s, 'hips', mir(HIPJ, sx)); b('shin.' + s, 'leg.' + s, mir(KNEE, sx))
    b('cape', 'chest', (0, 0.11, 1.55))
    def put(part, role, V, F, w, smooth=True, hs=False):
        W = [w(v) for v in V]; m.mesh(part, role, headsp(V) if hs else V, F, W, smooth)
    def geo(part, role, g, w, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, hs=False, both=False):
        from mathutils import Matrix, Euler, Vector
        M = Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1)); V = [tuple(M @ Vector(v)) for v in g[0]]
        put(part, role, V, g[1], w, smooth, hs)
        if both: put(part, role, [(-x, y, z) for (x, y, z) in V], [f[::-1] for f in g[1]], w, smooth, hs)

    # ---------------- cabeça ----------------
    def f_head(P):   # rosto de anime: bochecha lisa, queixo fino, nariz pequeno e órbita rasa para os olhos grandes
        A = P.copy(); A[..., 0] = np.abs(A[..., 0])
        d = su(ell(P, (0, 0.018, 1.838), (0.108, 0.126, 0.115)), ell(P, (0, -0.024, 1.768), (0.083, 0.088, 0.100)), 0.045)
        d = su(d, ell(A, (0.026, -0.040, 1.703), (0.036, 0.052, 0.034)), 0.045); d = su(d, ell(P, (0, -0.086, 1.678), (0.020, 0.022, 0.020)), 0.040)
        d = su(d, ell(A, (0.043, -0.062, 1.748), (0.036, 0.044, 0.042)), 0.035); d = su(d, cap(A, (0.0, -0.106, 1.836), (0.055, -0.088, 1.838), 0.010, 0.010), 0.03)
        d = ss(d, ell(A, (0.043, -0.139, 1.797), (0.036, 0.034, 0.029)), 0.022)
        d = su(d, cap(P, (0, -0.108, 1.806), (0, -0.1235, 1.766), 0.0045, 0.0062), 0.016); d = su(d, ell(P, (0, -0.124, 1.763), (0.0085, 0.0085, 0.0060)), 0.010)
        d = su(d, ell(P, (0, -0.100, 1.718), (0.026, 0.012, 0.014)), 0.018)
        e = ell(A, (0.110, 0.014, 1.782), (0.010, 0.022, 0.033)); e = ss(e, ell(A, (0.120, 0.008, 1.786), (0.008, 0.013, 0.021)), 0.006); d = su(d, e, 0.008)
        d = su(d, cap(P, (0, 0.022, 1.74), (0, 0.016, 1.50), 0.047, 0.056), 0.03); return su(d, cap(A, (0.03, -0.01, 1.70), (0.012, -0.036, 1.55), 0.012, 0.011), 0.02)
    V, F = sculpt(f_head, (-0.14, -0.17, 1.50), (0.14, 0.165, 1.97), 0.0040, 5600)
    def hv(v): return tuple(HP[i] + (v[i] - HP[i]) * (1 + (HS - 1) * s1(1.56, 1.66, v[2])) + (HDZ * s1(1.52, 1.66, v[2]) if i == 2 else 0) for i in range(3))
    m.mesh('body', 'skin', [hv(v) for v in V], F, [w_neck(v) for v in V])
    H = w_one('head')
    def surf(x, z):      # y da pele na frente do rosto
        ys = np.linspace(-0.165, -0.04, 501); P = np.stack([np.full(501, abs(x)), ys, np.full(501, z)], -1); return float(ys[np.argmax(f_head(P) < 0)])
    # olhos em camadas curvas sobre a órbita: branco, íris com sombra e luz, pupila, brilhos, cílios e sobrancelha
    EC, EW, HU, HL = (0.0425, 1.797), 0.0270, 0.0212, 0.0180
    up_ = lambda u: HU * max(0, 1 - abs(u + .10) ** 2.6 / 1.28) ** .8 * (1 if abs(u) < 1 else 0) + .0035 * u
    lo_ = lambda u: -HL * max(0, 1 - abs(u - .05) ** 2.4 / 1.12) ** .75 + .0035 * u
    def fita(role, us, f0, f1, off, sx, n=1, cu=0.0):      # faixa entre as curvas f0 e f1 (coordenadas do olho)
        V, F = [], []
        for u in us:
            for j in range(n + 1): t = j / n; x = EC[0] + u * EW; z = EC[1] + lerp(f0(u), f1(u), t); V.append((x * sx, surf(x, z) - off - cu * (1 - (2 * t - 1) ** 2), z))
        for i in range(len(us) - 1):
            for j in range(n): a = i * (n + 1) + j; q = (a, a + n + 1, a + n + 2, a + 1); F.append(q if sx > 0 else q[::-1])
        put('body', role, V, F, H, hs=True)
    def disco(role, c, r, off, sx, a0=0.0, a1=TAU, n=22, corta=True, r0=0.0):
        V, F = [], []
        for k in (0, 1):
            for i in range(n + 1):
                a = a0 + (a1 - a0) * i / n; q = r0 if k == 0 else 1; u = c[0] + math.cos(a) * r[0] * q; w = c[1] + math.sin(a) * r[1] * q; ue = max(-.98, min(.98, u / EW))
                if corta: w = max(lo_(ue), min(up_(ue), w))
                x = EC[0] + u; z = EC[1] + w; V.append((x * sx, surf(x, z) - off, z))
        for i in range(n): q = (i, n + 1 + i, n + 2 + i, i + 1); F.append(q if sx > 0 else q[::-1])
        put('body', role, V, F, H, hs=True)
    US = [i / 9 - 1 for i in range(19)]
    for sx in (1, -1):
        fita('white', US, lo_, up_, .0016, sx, 6)
        ic, ir = (-.0012, -.0004), (.0158, .0205)
        disco('dark', ic, ir, .0026, sx); disco('eye', ic, (.0142, .0188), .0032, sx); disco('eyeD', ic, (.0142, .0188), .0037, sx, .12, math.pi - .12)
        disco('eyeL', (ic[0], ic[1] - .0012), (.0112, .0150), .0040, sx, math.pi + .35, TAU - .35, r0=.52)
        disco('dark', (ic[0], ic[1] + .0008), (.0062, .0088), .0044, sx)
        disco('white', (ic[0] - .0052 * sx, ic[1] + .0082), (.0042, .0050), .0050, sx, corta=False, n=10); disco('white', (ic[0] + .0060 * sx, ic[1] - .0088), (.0021, .0026), .0050, sx, corta=False, n=8)
        UL = [-1.02 + i * .115 for i in range(20)]; bs = lambda u: up_(min(.999, max(-.999, u))) + (0 if u < 1 else (u - 1) * .022); fita('dark', UL, lambda u: bs(u) - .0012, lambda u: bs(u) + .0046 * max(0, min(1, (u + 1.05) * 2.2)) * max(0, min(1, (1.17 - u) * 3.2)) + .0002, .0052, sx, 2, .0012)
        fita('dark', [.30 + i * .1 for i in range(8)], lambda u: lo_(min(.99, u)) - .0012, lambda u: lo_(min(.99, u)) + .0004, .0040, sx)
        fita('blush', US[2:-1], lambda u: up_(u) + .0078, lambda u: up_(u) + .0088, .0012, sx)
        bz = lambda u: .0350 + .0052 * (1 - (u - .25) ** 2) - .0010 * u; esp = lambda u: .0040 * max(.12, 1 - max(0, (u + .55) / 1.75) ** 1.6)
        fita('hair', [-1.0 + i * .13 for i in range(18)], lambda u: bz(u) - esp(u) * .5, lambda u: bz(u) + esp(u) * .5, .0022, sx, 3, .0022)
    # boca pequena: uma linha com leve sombra no lábio de baixo
    T9 = [i / 8 - 1 for i in range(17)]; mz = lambda t: 1.7185 + 0.0022 * t * t
    def lip(h, r, w=0.030, dip=0.0, off=0.0):
        pts = []
        for t in T9:
            z = mz(t) + h * (1 - t * t) - dip * math.exp(-(t / .2) ** 2); pts.append((t * w, surf(t * w, z) + off, z))
        return g_tube(pts, [r * (0.22 + 0.78 * (1 - abs(t) ** 2.2)) for t in T9], 6)
    geo('body', 'blush', lip(0.0016, 0.0017, .0165, dip=0.0006), H, hs=True); geo('body', 'blush', lip(-0.0030, 0.0027, .0125), H, hs=True)
    geo('body', 'dark', lip(0.0, 0.0011, 0.0185, off=-0.0010), H, hs=True)

    # ---------------- túnica ----------------
    def torso(P, o=0.0):
        A = P.copy(); A[..., 0] = np.abs(A[..., 0])
        d = su(ell(P, (0, 0.012, 1.40), (0.160 + o, 0.106 + o, 0.165 + o)), ell(A, (0.066, -0.052, 1.435), (0.072 + o, 0.052 + o, 0.062 + o)), 0.05)
        d = su(d, cap(P, (-0.125, 0.014, 1.500), (0.125, 0.014, 1.500), 0.056 + o, 0.056 + o), 0.05); d = su(d, cap(A, (0.03, 0.022, 1.565), (0.15, 0.014, 1.512), 0.040 + o, 0.040 + o), 0.04); d = su(d, cap(P, (0, 0.02, 1.52), (0, 0.016, 1.585), 0.085 + o, 0.062 + o), 0.04)
        d = su(d, ell(P, (0, 0.002, 1.17), (0.126 + o, 0.092 + o, 0.15 + o)), 0.07); return su(d, ell(P, (0, 0.008, 1.03), (0.150 + o, 0.112 + o, 0.12 + o)), 0.06)
    def f_tunic(P):
        A = P.copy(); A[..., 0] = np.abs(A[..., 0]); z = P[..., 2]; th = np.arctan2(P[..., 1], P[..., 0])
        d = torso(P); k = sst(1.02, 0.80, z); r = 0.168 + 0.055 * k + 0.0085 * k * np.sin(th * 11 + 0.8 * np.sin(th * 2))
        sk = np.maximum(np.maximum((np.sqrt(P[..., 0] ** 2 + (P[..., 1] / 0.84) ** 2) - r) * 0.85, z - 1.04), 0.79 - z); d = su(d, sk, 0.035)
        arm = su(cap(A, SH, EL, 0.060, 0.050), cap(A, EL, (WR[0] - 0.004, WR[1], WR[2] + 0.02), 0.052, 0.043), 0.015)
        ax = (A - np.array(EL)) @ (np.array(WR) - np.array(SH)) / np.linalg.norm(np.array(WR) - np.array(SH))
        arm = arm + 0.0042 * np.sin(ax * 135 + 5 * P[..., 1] / 0.05) * np.exp(-(ax / 0.10) ** 2) ; d = su(d, arm, 0.028)
        d = d + 0.0032 * wob(P, 17) + 0.0045 * np.sin(z * 95 + th * 2.0) * np.exp(-((z - 1.135) / 0.05) ** 2)
        d = np.maximum(d, -ell(P, (0, -0.03, 1.635), (0.075, 0.085, 0.075))); return np.maximum(d, 0.795 - z)
    V, F = sculpt(f_tunic, (-0.39, -0.21, 0.78), (0.39, 0.23, 1.63), 0.0095, 5000); put('roupa', 'body', V, F, w_top)
    def f_hem(P): z = P[..., 2]; return np.maximum(np.maximum(f_tunic(P) - 0.0055, z - 0.838), 0.788 - z)
    V, F = sculpt(f_hem, (-0.27, -0.24, 0.77), (0.27, 0.26, 0.85), 0.0095, 700); put('roupa', 'trim', V, F, w_top)
    # cinto, fivela, bolsa, alça e gola
    def ring(z, rx, ry, h, t, n=30, tilt=0.0, wv=0.0):
        g = g_lathe([(1, 0), (1 + t, 0.15), (1 + t, 0.85), (1, 1)], n, False, False)
        return [(x * rx, y * ry + 0.004, z + zz * h + tilt * y * ry + wv * math.sin(3 * math.atan2(y, x))) for (x, y, zz) in g[0]], g[1]
    put('roupa', 'trim', *ring(1.075, 0.149, 0.114, 0.046, 0.075), w_one('hips')); put('roupa', 'grip', *ring(1.062, 0.150, 0.115, 0.008, 0.06), w_one('hips'))
    geo('roupa', 'gold', g_torus(0.022, 0.0048, 14, 6), w_one('hips'), (0, -0.126, 1.098), (math.pi / 2, 0, 0), (1.2, 1, 1)); geo('roupa', 'metal', ([(-.003, 0, -.02), (.003, 0, -.02), (.003, 0, .02), (-.003, 0, .02), (-.003, -.006, -.02), (.003, -.006, -.02), (.003, -.006, .02), (-.003, -.006, .02)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]), w_one('hips'), (0, -0.128, 1.098), smooth=False)
    geo('roupa', 'grip', deform_sphere(lambda x, y, z: (0.036 * np.sign(x) * abs(x) ** .5, 0.024 * np.sign(y) * abs(y) ** .6, 0.042 * np.sign(z) * abs(z) ** .55), 14, 10), w_one('hips'), (0.128, -0.082, 1.045), (0, 0, 0.75)); geo('roupa', 'gold', g_sphere(8, 6), w_one('hips'), (0.147, -0.103, 1.050), scale=(.006, .006, .006))
    put('roupa', 'trim', *ring(1.568, 0.076, 0.080, 0.036, 0.13, 24, 0.34), w_one('chest'))
    for i in range(4):   # cadarço do peito
        z = 1.505 - i * 0.026
        for s in (1, -1): geo('roupa', 'trim', g_tube([(-0.014 * s, -0.112 + i * -0.0035, z), (0.014 * s, -0.112 + i * -0.0035, z - 0.02)], [0.0028] * 2, 5), w_one('chest'), (0, 0.0, 0))
    for sx in (1, -1):
        L = '.L' if sx > 0 else '.R'; g = g_tube([(0.303 * sx, -0.007, 1.075), (0.3125 * sx, -0.0125, 1.030)], [0.0505, 0.0495], 16); put('roupa', 'trim', *g, w_one('fore' + L))
        g = g_tube([(0.300 * sx, -0.006, 1.088), (0.302 * sx, -0.007, 1.076)], [0.053, 0.053], 16); put('roupa', 'grip', *g, w_one('fore' + L))
    # ---------------- mãos ----------------
    def f_hand(P):
        d = su(cap(P, WR, (0.318, -0.02, 0.985), 0.027, 0.028, (1, 1, 1)), ell(P, (0.323, -0.024, 0.957), (0.021, 0.041, 0.043)), 0.018)
        for i, (dy, l) in enumerate(((-0.054, 0.92), (-0.0335, 1.0), (-0.0125, 0.96), (0.0075, 0.82))):
            a = (0.327, dy, 0.928); k = (0.331, dy * 0.98 - 0.0005, 0.928 - 0.034 * l); t = (0.304, dy * 0.95 - 0.001, 0.928 - 0.044 * l)
            d = su(d, su(cap(P, a, k, 0.0115, 0.0102), cap(P, k, t, 0.0102, 0.0085), 0.004), 0.006)
        return su(d, su(cap(P, (0.312, -0.052, 0.972), (0.300, -0.074, 0.945), 0.0135, 0.0112), cap(P, (0.300, -0.074, 0.945), (0.297, -0.076, 0.918), 0.0112, 0.009), 0.004), 0.012)
    V, F = sculpt(f_hand, (0.26, -0.105, 0.85), (0.365, 0.04, 1.06), 0.0036, 1000); put('body', 'skin', V, F, w_hand); put('body', 'skin', V * np.array((-1, 1, 1)), [f[::-1] for f in F], w_hand)
    # ---------------- calça e botas ----------------
    def f_leg(P):
        d = su(cap(P, (0.080, 0.004, 0.95), KNEE, 0.080, 0.061), cap(P, KNEE, (0.112, 0.016, 0.20), 0.061, 0.034), 0.03); d = su(d, ell(P, (0.110, 0.028, 0.40), (0.040, 0.040, 0.10)), 0.03)
        z = P[..., 2]; return np.maximum(d + 0.0035 * wob(P, 20, 1.0) + 0.0036 * np.sin(z * 105 + 6 * P[..., 0] / 0.06) * (np.exp(-((z - 0.54) / 0.06) ** 2) + np.exp(-((z - 0.90) / 0.05) ** 2)), -P[..., 0] - 0.002)
    V, F = sculpt(f_leg, (-0.02, -0.13, 0.18), (0.21, 0.14, 1.08), 0.0095, 1900); put('pernas', 'legs', V, F, w_leg); put('pernas', 'legs', V * np.array((-1, 1, 1)), [f[::-1] for f in F], w_leg)
    def f_boot(P):
        z = P[..., 2]; d = cap(P, (0.109, 0.014, 0.45), (0.112, 0.020, 0.13), 0.068, 0.049); d = su(d, ell(P, (0.110, 0.030, 0.36), (0.060, 0.062, 0.10)), 0.03)
        f = su(cap(P, (0.112, 0.030, 0.058), (0.118, -0.085, 0.040), 0.047, 0.043), ell(P, (0.119, -0.115, 0.036), (0.044, 0.052, 0.034)), 0.02); d = su(d, f, 0.035)
        d = d + 0.0032 * np.sin(z * 120 + 9 * P[..., 1] / 0.06) * np.exp(-((z - 0.17) / 0.06) ** 2) + 0.002 * wob(P, 22, 3.0); return np.maximum(np.maximum(d, 0.012 - z), z - 0.455)
    V, F = sculpt(f_boot, (0.03, -0.19, 0.0), (0.20, 0.12, 0.48), 0.0085, 1500); put('botas', 'boots', V, F, w_leg); put('botas', 'boots', V * np.array((-1, 1, 1)), [f[::-1] for f in F], w_leg)
    def f_sole(P): return np.maximum(np.maximum(su(cap(P, (0.112, 0.032, 0.02), (0.118, -0.085, 0.02), 0.052, 0.049), ell(P, (0.119, -0.115, 0.02), (0.049, 0.058, 0.05)), 0.02), P[..., 2] - 0.022 - 0.014 * sst(-0.01, 0.0, P[..., 1])), -P[..., 2])
    V, F = sculpt(f_sole, (0.04, -0.19, -0.01), (0.19, 0.1, 0.05), 0.007, 420); put('botas', 'grip', V, F, w_leg); put('botas', 'grip', V * np.array((-1, 1, 1)), [f[::-1] for f in F], w_leg)
    for sx in (1, -1):
        L = w_leg
        for (z, r, h, rl) in ((0.415, 0.068, 0.045, 'trim'), (0.155, 0.057, 0.018, 'trim')):
            g = g_lathe([(r, 0), (r + 0.010, 0.2 * h), (r + 0.011, 0.8 * h), (r, h)], 20, False, False); geo('botas', rl, g, L, (0.110 * sx, 0.019, z))
        geo('botas', 'metal', g_torus(0.011, 0.003, 10, 5), L, (0.172 * sx, 0.012, 0.164), (0, math.pi / 2, 0))

    # ---------------- roupas das classes ----------------
    # manto longo com pregas
    n = 56; prof = [(1.075, 0.158, 0.126), (0.98, 0.172, 0.142), (0.80, 0.208, 0.176), (0.55, 0.252, 0.215), (0.30, 0.292, 0.252), (0.10, 0.318, 0.276)]
    def skirt(off, z1=0.10, cut=None):
        V, F = [], []; rows = 15
        for i in range(rows):
            z = 1.075 - (1.075 - z1) * i / (rows - 1); k = (1.075 - z) / 0.975; j = next(q for q in range(len(prof) - 1) if prof[q + 1][0] <= z + 1e-6); t = (prof[j][0] - z) / (prof[j][0] - prof[j + 1][0])
            rx, ry = lerp(prof[j][1], prof[j + 1][1], t) + off, lerp(prof[j][2], prof[j + 1][2], t) + off
            for s in range(n): a = TAU * s / n; p = 1 + k * (0.055 * math.sin(a * 9 + math.sin(a * 2) * 1.2 + k) + 0.025 * math.sin(a * 17 + 2)); V.append((math.cos(a) * rx * p, math.sin(a) * ry * p + 0.012 * k, z + 0.010 * k * math.sin(a * 9 + 1)))
        for i in range(rows - 1):
            for s in range(n): F.append((i * n + s, (i + 1) * n + s, (i + 1) * n + (s + 1) % n, i * n + (s + 1) % n))
        return V, F
    V, F = skirt(0.0); put('robe', 'body', V, F, w_skirt(0.55)); put('robe', 'body', [(x * 0.985, y * 0.985, z) for (x, y, z) in V], [f[::-1] for f in F], w_skirt(0.55))
    N = len(V); rows = 15; band = [f for i, f in enumerate(F) if i // n == rows - 2]; V2 = [(x * 1.012, y * 1.012, z - 0.004) for (x, y, z) in V]; put('robe', 'trim', V2, band, w_skirt(0.55))
    fr = [f for i, f in enumerate(F) if (i % n) in (41, 42)]; put('robe', 'trim', [(x * 1.014, y * 1.014, z) for (x, y, z) in V], fr, w_skirt(0.55))
    for sx in (1, -1):  # mangas largas do manto
        L = '.L' if sx > 0 else '.R'; g = g_tube([mir(EL, sx), (0.288 * sx, 0.012, 1.15), (0.312 * sx, 0.012, 1.02)], [0.056, 0.072, 0.098], 18); F2 = [f for f in g[1] if len(f) == 4]; put('robe', 'body', g[0], F2 + [f[::-1] for f in F2], w_one('fore' + L)); g = g_tube([(0.3105 * sx, 0.012, 1.032), (0.313 * sx, 0.012, 1.015)], [0.097, 0.101], 18); F2 = [f for f in g[1] if len(f) == 4]; put('robe', 'trim', g[0], F2 + [f[::-1] for f in F2], w_one('fore' + L))
    # armadura: peitoral, ombreiras em lâminas, saiote, braçais e grevas
    def f_plate(P):
        A = P.copy(); A[..., 0] = np.abs(A[..., 0]); z = P[..., 2]; d = torso(P, 0.013); d = su(d, cap(P, (0, -0.105, 1.50), (0, -0.108, 1.24), 0.016, 0.012), 0.03); d = np.maximum(d, 1.165 + 0.05 * np.abs(P[..., 0]) / 0.15 - z)
        d = np.maximum(d, z - 1.545); d = ss(d, ell(P, (0, -0.02, 1.60), (0.095, 0.10, 0.085)), 0.008); return ss(d, ell(A, (0.205, 0.012, 1.475), (0.062, 0.15, 0.085)), 0.01)
    V, F = sculpt(f_plate, (-0.22, -0.18, 1.14), (0.22, 0.18, 1.58), 0.0085, 2300); put('armor', 'armor', V, F, w_one('chest'))
    put('armor', 'gold', *ring(1.176, 0.147, 0.116, 0.016, 0.07), w_one('chest'))
    for sx in (1, -1):
        L = '.L' if sx > 0 else '.R'
        for k in range(4):
            r = 0.092 - 0.006 * k; g = dome(r, r * 0.86, 1.35, 18, 5); F2 = [f for f in g[1]]; th = (0.40 + 0.16 * k) * sx; c = ((0.196 + 0.017 * k) * sx, 0.012, 1.512 - 0.030 * k); geo('armor', 'armor' if k else 'armor', (g[0], F2 + [f[::-1] for f in F2]), w_one('arm' + L), c, (0, th, 0), (1, 1.02, 1 if not k else 0.72))
            geo('armor', 'gold' if k == 0 else 'metal', g_torus(r * math.sin(1.35), 0.0042, 22, 5), w_one('arm' + L), (c[0] + math.sin(th) * r * .86 * math.cos(1.35) * (1 if not k else .72), 0.012, c[2] + math.cos(th) * r * .86 * math.cos(1.35) * (1 if not k else .72)), (0, th, 0), (1, 1.02, 1))
        g = g_tube([(0.272 * sx, 0.016, 1.215), (0.300 * sx, -0.004, 1.075)], [0.062, 0.054], 18); put('armor', 'armor', *g, w_one('fore' + L)); g = g_tube([(0.271 * sx, 0.016, 1.222), (0.274 * sx, 0.015, 1.208)], [0.0655, 0.0655], 18); put('armor', 'gold', *g, w_one('fore' + L))
        g = g_tube([(0.106 * sx, 0.012, 0.50), (0.109 * sx, 0.018, 0.36), (0.111 * sx, 0.018, 0.17)], [0.079, 0.081, 0.062], 18); put('armor', 'armor', *g, w_one('shin' + L)); geo('armor', 'armor', g_sphere(14, 8), w_leg, (0.106 * sx, -0.046, 0.535), scale=(0.048, 0.034, 0.055))
        for k in range(3): z = 1.055 - 0.05 * k; geo('armor', 'armor', deform_sphere(lambda x, y, zz: (0.075 * x, 0.016 * y, 0.036 * np.sign(zz) * abs(zz) ** .6), 14, 8), w_skirt(0.6), ((0.098 + 0.006 * k) * sx, -0.112 - 0.016 * k, z), (-0.22, 0, 0.62 * sx))
    W1 = w_one('chest')
    geo('emblem', 'trim', g_extrude([(0, 0.045), (0.03, 0.01), (0.022, -0.03), (0, -0.05), (-0.022, -0.03), (-0.03, 0.01)], 0.010), W1, (0, -0.128, 1.40), (0.05, 0, 0)); geo('emblem', 'gold', g_sphere(12, 8), W1, (0, -0.137, 1.402), scale=(0.013, 0.007, 0.016))
    for (x, z, r) in ((0.10, 0.55, .016), (-0.12, 0.40, .018), (0.03, 0.70, .013), (-0.05, 0.62, .010), (0.15, 0.32, .014)): geo('stars', 'gold', g_extrude(star2d(5, r, r * .42), 0.006), w_skirt(.55), (x, -0.205 - (0.75 - z) * 0.14 + abs(x) * .28, z), (-0.13, 0, x * 1.2))
    geo('runes', 'runes', g_torus(0.034, 0.0035, 24, 5), W1, (0, -0.124, 1.40), (math.pi / 2, 0, 0)); geo('runes', 'runes', g_extrude(star2d(3, 0.032, 0.013), 0.005), W1, (0, -0.123, 1.40))
    for sx in (1, -1): geo('runes', 'runes', g_tube([(0.05 * sx, -0.118, 1.46), (0.095 * sx, -0.108, 1.43), (0.11 * sx, -0.10, 1.35)], [0.0032] * 3, 5), W1)
    # avental de couro
    def apron():
        V, F = [], []; R, Cc = 12, 9
        for i in range(R):
            z = 1.44 - 0.80 * i / (R - 1); hw = lerp(0.085, 0.145, s1(1.36, 1.14, z)) + 0.03 * s1(1.0, 0.65, z)
            for j in range(Cc): t = j / (Cc - 1) * 2 - 1; y = -(0.116 + 0.018 * s1(1.3, 1.44, z) + 0.062 * s1(1.08, 0.70, z)) * math.sqrt(max(0.1, 1 - (t * 0.72) ** 2)) - 0.012; V.append((t * hw, y - 0.005 * math.sin(t * 6 + 1) * s1(1.0, .7, z), z))
        for i in range(R - 1):
            for j in range(Cc - 1): a = i * Cc + j; F.append((a, a + Cc, a + Cc + 1, a + 1))
        return V, F + [f[::-1] for f in F]
    put('apron', 'apron', *apron(), lambda v: ('chest', 'hips', 1 - s1(1.1, 1.28, v[2])) if v[2] > 1.05 else w_skirt(.55)(v))
    for sx in (1, -1): geo('apron', 'grip', g_tube([(0.075 * sx, -0.135, 1.435), (0.088 * sx, -0.075, 1.575), (0.07 * sx, 0.05, 1.60)], [0.009] * 3, 6), W1)
    # cachecol
    geo('scarf', 'scarf', deform_sphere(lambda x, y, z: (0, 0, 0), 4, 3), W1)
    for k, (z, r, t) in enumerate(((1.575, 0.094, 0.030), (1.612, 0.083, 0.027))):
        g = g_torus(r, t, 34, 10); g = ([(x * (1 + 0.03 * math.sin(5 * math.atan2(y, x) + k)), y * 1.02 + 0.012, zz + 0.35 * y * .5 + 0.005 * math.sin(7 * math.atan2(y, x) + z * 60)) for (x, y, zz) in g[0]], g[1]); geo('scarf', 'scarf', g, W1, (0, 0, z))
    geo('scarf', 'scarf', deform_sphere(lambda x, y, z: (0.045 * x * (1 + .15 * math.sin(z * 5)), 0.014 * y + 0.006 * math.sin(x * 7), 0.15 * z), 14, 12), W1, (0.055, -0.142, 1.43), (0.08, 0.10, 0.15))
    # barba
    def f_beard(P):
        A = P.copy(); A[..., 0] = np.abs(A[..., 0]); d = su(ell(P, (0, -0.088, 1.655), (0.052, 0.036, 0.065)), ell(A, (0.056, -0.040, 1.705), (0.030, 0.048, 0.055)), 0.03); d = su(d, cap(A, (0.0, -0.127, 1.737), (0.034, -0.108, 1.722), 0.007, 0.005), 0.008); d = ss(d, ell(P, (0, -0.135, 1.7195), (0.022, 0.03, 0.0085)), 0.006)
        return d + 0.0045 * np.sin(np.arctan2(P[..., 0], -P[..., 1] - 0.02) * 26 + P[..., 2] * 40)
    V, F = sculpt(f_beard, (-0.11, -0.15, 1.56), (0.11, 0.05, 1.77), 0.0045, 1500); put('beard', 'beard', V, F, H, hs=True)
    # capas com dobras
    def cloak(part, role, wid, zb, trim=None):
        V, F = [], []; R, Cc = 16, 25
        for i in range(R):
            k = i / (R - 1); z = 1.565 - (1.565 - zb) * k ** 0.92; hw = lerp(0.60, wid, s1(0, .6, k))
            for j in range(Cc):
                t = j / (Cc - 1) * 2 - 1; a = t * lerp(1.95, 1.18, s1(0, .55, k)); rx, ry = lerp(0.105, 0.205, s1(0, .14, k)) + 0.10 * k * wid, lerp(0.100, 0.172, s1(0, .11, k)) + 0.13 * k; f = 1 + 0.085 * s1(.08, .7, k) * math.sin(t * 15 + 1.3 * math.sin(t * 3)) + .03 * k * math.sin(t * 29); V.append((math.sin(a) * rx * f, math.cos(a) * ry * f + 0.012 + 0.03 * k, z + (0.012 * math.sin(t * 15) + 0.03 * abs(t)) * k))
        for i in range(R - 1):
            for j in range(Cc - 1): a = i * Cc + j; F.append((a, a + 1, a + Cc + 1, a + Cc))
        w = lambda v: ('chest', 'cape', s1(1.53, 1.22, v[2]) * s1(-0.02, 0.09, v[1]))
        put(part, role, V, F, w); put(part, role, [(x * .985, y - 0.006 if y > 0 else y, z) for (x, y, z) in V], [f[::-1] for f in F], w)
        if trim: put(part, trim, [(x * 1.006, y + 0.004, z - .002) for (x, y, z) in V], [f for i, f in enumerate(F) if i // (Cc - 1) == R - 2 or i % (Cc - 1) in (0, Cc - 2)], w)
        geo(part, role, (lambda g: ([(x * 1.0, y * .95 + 0.014, zz + .16 * y) for (x, y, zz) in g[0]], g[1]))(g_torus(0.094, 0.020, 30, 8)), W1, (0, 0, 1.572))
        for sx in (1, -1): geo(part, 'gold', g_sphere(12, 8), W1, (0.075 * sx, -0.083, 1.548), scale=(0.016, 0.009, 0.016))
        geo(part, 'gold', g_tube([(-0.075, -0.09, 1.546), (-0.04, -0.112, 1.528), (0.04, -0.112, 1.528), (0.075, -0.09, 1.546)], [0.004] * 4, 5), W1)
    cloak('cape', 'cape', 1.0, 0.42); cloak('capeEq', 'capeEq', 1.12, 0.26, 'eqt')

    # ---------------- cabelo em mechas ----------------
    SC, SR = np.array((0, 0.018, 1.838)), np.array((0.110, 0.131, 0.119))
    def scalp(d, k=1.0): return SC + SR * d / np.linalg.norm(d) * k
    def capm(part, k=1.045, line=0.0, low=1.715):
        V, F = g_sphere(36, 22); out = []
        for (x, y, z) in V:
            front = s1(-0.15, -0.75, y); lim = lerp(-0.72, 0.40 + line, front); lim = lerp(lim, -0.10, s1(.25, .85, abs(x)) * s1(0.55, -0.2, y) * (1 - s1(-.6, -.9, y))); d = np.array((x, y, z)); kk = k + 0.018 * math.sin(math.atan2(y, x) * 23) * (1 - z * z) - 0.17 * s1(lim + 0.05, lim - 0.10, z); out.append(tuple(scalp(d, kk)))
        put(part, 'hair', out, F, H, hs=True)
    def lock(part, d, L, w=0.017, lift=1.10, comb=(0, 0, -1), curl=0.0, end=0.0, n=7, grav=0.9, up=0.0, flat=0.45):
        d = np.array(d, float); d /= np.linalg.norm(d); p = scalp(d, 1.01); P = [p.copy()]; comb = np.array(comb, float); ph = random.random() * 6
        for i in range(1, n):
            t = i / (n - 1); nrm = (p - SC) / SR ** 2; nrm /= np.linalg.norm(nrm); g = comb + np.array((0, 0, -grav * t)) + nrm * up * (1 - t * .5); 
            if up <= 0: g = g - nrm * min(0, g @ nrm) - nrm * max(0, (g @ nrm)) * .6
            g = g / (np.linalg.norm(g) + 1e-6); p = p + g * L / (n - 1) + np.array((math.sin(t * 7 + ph), math.cos(t * 6 + ph), 0)) * curl * L / n
            q = (p - SC) / SR; r = np.linalg.norm(q); mn = lerp(1.035, lift, math.sin(min(1, t * 1.15) * math.pi))
            if p[2] > 1.70 and (r < mn or up <= 0): p = SC + q / r * (mn if r < mn else lerp(r, mn, .75)) * SR
            if p[2] < 1.72 and p[1] > -0.03: rr = math.hypot(p[0] / 0.098, (p[1] - 0.02) / 0.098); 
            if p[2] < 1.72 and p[1] > -0.03 and rr < 1: p[0] /= max(rr, .3); p[1] = 0.02 + (p[1] - 0.02) / max(rr, .3)
            P.append(p.copy())
        rad = [w * (0.55 + 0.45 * math.sin(min(1, (i / (n - 1)) * 1.8) * math.pi / 2)) * (1 - (i / (n - 1)) ** 2.4 * (1 - end)) for i in range(n)]; rad[-1] = max(rad[-1], 0.0006)
        # seção achatada contra a cabeça
        V, F, S = [], [], 6
        for i, q in enumerate(P):
            tg = P[min(n - 1, i + 1)] - P[max(0, i - 1)]; tg = tg / (np.linalg.norm(tg) + 1e-9); nn = (q - SC) / SR ** 2; nn = nn - tg * (nn @ tg); nn /= np.linalg.norm(nn) + 1e-9; bb = np.cross(tg, nn)
            for s in range(S): a = TAU * s / S; V.append(tuple(q + bb * math.cos(a) * rad[i] + nn * math.sin(a) * rad[i] * flat))
        for i in range(n - 1):
            for s in range(S): a, b2 = i * S + s, i * S + (s + 1) % S; F.append((a, a + S, b2 + S, b2))
        put(part, 'hair', V, F, H, hs=True)
    U = random.uniform
    def fringe(part, L=0.085, side=1, n=11, w=0.016, z=0.62):
        for i in range(n): t = (i / (n - 1) - .5) * 2; lock(part, (t * .72, -0.80, z + .12 * (1 - abs(t)) + U(-.04, .04)), L * U(.8, 1.15) * (1 + .35 * abs(t)), w, 1.12, (side * .55 + t * .6, -.35, -.55), .10, n=6, grav=.9)
    def sides(part, L=0.075, n=8):
        for sx in (1, -1):
            for i in range(n): a = lerp(-0.62, 0.95, i / (n - 1)); lock(part, (math.cos(a) * sx, math.sin(a), 0.28 + U(-.1, .12)), L * U(.85, 1.15), 0.017, 1.09, (0, .28, -1), .06, n=6)
    def crown(part, L=0.12, rows=((.86, 9), (.62, 14), (.32, 16)), back=True, **k):
        for (z, c) in rows:
            for i in range(c):
                a = TAU * i / c + U(-.1, .1); y = math.sin(a)
                if z < .6 and y < -.25: continue
                q = math.sqrt(1 - z * z); lock(part, (math.cos(a) * q, y * q, z), L * U(.85, 1.2), U(.016, .021), 1.11, (math.cos(a) * .9, y * .9 + .15, -.25), .06, **k)
    def nape(part, L, n=12, w=.018, zz=-.05, curl=.05, grav=1.0, lift=1.08):
        for r in range(2):
            for i in range(n): a = lerp(.12, math.pi - .12, i / (n - 1)); lock(part, (math.cos(a), math.sin(a), zz + .25 * r + U(-.05, .05)), L * U(.88, 1.1), w, lift, (math.cos(a) * .05, .03, -1), curl, n=8, grav=grav)
    # curto
    capm('hair0'); crown('hair0', .115); sides('hair0'); nape('hair0', .085); fringe('hair0')
    # espetado
    capm('hair1')
    for (z, c, L) in ((.95, 6, .12), (.75, 12, .125), (.45, 15, .115), (.1, 13, .09)):
        for i in range(c):
            a = TAU * i / c + U(-.15, .15); q = math.sqrt(1 - z * z); y = math.sin(a)
            if y < -.45 and z < .4: continue
            lock('hair1', (math.cos(a) * q, y * q, z), L * U(.8, 1.25), U(.020, .026), 1.05, (math.cos(a) * .4, y * .4 + .25, .35), .05, up=1.3, grav=.1, n=5, flat=.6)
    fringe('hair1', .08, -1, 9, .018); sides('hair1', .06)
    # longo
    capm('hair2'); crown('hair2', .17); fringe('hair2', .10, 1, 9); nape('hair2x', .42, 15, .024, -.02, .07, lift=1.10)
    for sx in (1, -1):
        for i in range(6): lock('hair2x', (sx, lerp(-.55, .5, i / 5), .35), .36 * U(.9, 1.1), .021, 1.12, (sx * .08, -.02, -1), .06, n=9)
    # rabo de cavalo
    def pulled(part, tgt, L=.17):
        capm(part, 1.05)
        for (z, c) in ((.75, 10), (.45, 15), (.12, 14)):
            for i in range(c):
                a = TAU * i / c; q = math.sqrt(1 - z * z); d = np.array((math.cos(a) * q, math.sin(a) * q, z))
                if d[1] < -.35 and z < .3: continue
                s = scalp(d); T = np.array(tgt(d)); g = T - s; lock(part, d, min(np.linalg.norm(g) * 1.1, L * 1.4), .018, 1.065, tuple(g / np.linalg.norm(g)), .02, grav=0, n=7, flat=.35, end=.5)
    def tail(part, P0, dr, L, w, n=9, c=9, grav=.8):
        for i in range(c):
            a = TAU * i / c; p = np.array(P0) + np.array((math.cos(a), 0, math.sin(a))) * .012; P = [p]; v = np.array(dr, float) + np.array((math.cos(a) * .16, U(-.05, .05), math.sin(a) * .12))
            for k in range(n - 1): v = v + np.array((0, 0, -grav / n * 1.7)); p = p + v / np.linalg.norm(v) * L * U(.95, 1.05) / n; p = p.copy(); P.append(p)
            put(part, 'hair', *g_tube([tuple(q) for q in P], [w * (.6 + .5 * math.sin(min(1, k / (n - 1) * 1.6 + .15) * math.pi * .62)) * (1 - (k / (n - 1)) ** 3) + .0008 for k in range(n)], 6), H, hs=True)
    pulled('hair3', lambda d: (0, .165, 1.875)); fringe('hair3', .10, 1, 8, .014); tail('hair3x', (0, .160, 1.88), (0, 1, .35), .40, .021)
    geo('hair3x', 'scarf', g_torus(.022, .009, 16, 7), H, (0, .163, 1.88), (1.2, 0, 0), hs=True)
    # tranças
    pulled('hair4', lambda d: (.125 if d[0] > 0 else -.125, .06, 1.75)); fringe('hair4', .09, -1, 9, .014)
    for sx in (1, -1):
        for k in range(12):
            t = k / 11; p = (0.118 * sx - .012 * sx * t, .045 - .215 * s1(.15, .85, t), 1.745 - .32 * t); r = .021 * (1 - .45 * t)
            for q in (1, -1): geo('hair4x', 'hair', g_sphere(8, 6), H, (p[0] + q * r * .45, p[1] - .004 * q, p[2] + (0 if q > 0 else .012)), (0, q * .65, 0), (r * .8, r * .72, r * 1.35), hs=True)
        geo('hair4x', 'scarf', g_torus(.011, .006, 12, 6), H, (0.106 * sx, -.170, 1.425), hs=True); geo('hair4x', 'hair', g_lathe([(.010, 0), (.017, -.02), (.001, -.06)][::-1], 8), H, (0.106 * sx, -.171, 1.425), hs=True)
    # coques
    def bun(part, c, r):
        for k in range(9):
            a = k * 2.4; ax = np.array((math.cos(a), math.sin(a * 1.3), math.sin(a))); g = g_torus(r * .62, r * .40, 16, 7); geo(part, 'hair', g, H, c, (a, a * 1.7, a * .6), hs=True)
    pulled('hair5', lambda d: (0, .06, 1.965)); fringe('hair5', .085, 1, 8, .013); bun('hair5', (0, .075, 1.968), .045); geo('hair5', 'scarf', g_torus(.034, .008, 18, 6), H, (0, .066, 1.944), (-.4, 0, 0), hs=True)
    pulled('hair6', lambda d: (.08 if d[0] > 0 else -.08, .045, 1.95)); fringe('hair6', .09, -1, 9, .014)
    for sx in (1, -1): bun('hair6', (.083 * sx, .045, 1.945), .036)
    # moicano
    capm('hair7', 1.012, -.02)
    for i in range(17):
        t = i / 16; a = lerp(.80, 2.6, t); 
        for sx in (-1, 0, 1): lock('hair7', (sx * .13, -math.cos(a) if a < math.pi else 1, math.sin(a) if a < 2.9 else .2), (.10 + .055 * math.sin(t * math.pi)) * U(.9, 1.1), .021, 1.0, (sx * .05, .32, .3), .03, up=2.2, grav=0, n=5, flat=.7)

    # ---------------- chapéus e armas (reaproveitados e ajustados às novas medidas) ----------------
    t = Model('tmp', m_roles(m)); t.bones = m.bones; t.bidx = m.bidx; hats(t); weapons(t)
    BIG = {'hat_palha': 1.16, 'hat_bruxo': 1.16, 'hat_cogumelo': 1.08, 'hat_bardo': 1.12, 'hat_cartola': 1.08, 'hat_pirata': 1.1, 'hat_capitao': 1.1, 'hat_boina': 1.1}
    om, hr, hl = (0.302, -0.005, 0.71), (-0.322, -0.02, 0.585), (0.322, -0.02, 0.585); WS = {'w_livro': .82, 'w_instrumento': 1.0, 'w_arco': 1.18, 'w_cajado': 1.2, 'w_lanca': 1.18, 'w_soqueira': .62, 'w_pistola': .82, 'w_chicote': 1.05}
    fm = tuple((EL[i] + WR[i]) / 2 for i in range(3))
    equip({**globals(), **locals()}); from herois import herois; herois({**globals(), **locals()})
    arms(m, geo, put)
    for pn, P in t.parts.items():
        if pn in NEW: continue
        V = []
        for v, bi in zip(P['V'], P['vb']):
            bn = m.bones[bi][0]
            if pn.startswith('hat_'):
                if bn == 'chest': V.append((v[0] * .47, v[1] * .52 + .014, 1.535 + (v[2] - .85) * .55)); continue
                if pn[4:] in ('bandana', 'elmo', 'gorro', 'capuz', 'caveira', 'alado', 'elmoDragao'):
                    V.append(headsp([(v[0] / .44 * .110 * 1.13, .018 + v[1] / .40 * .131 * 1.12, 1.838 + (v[2] - 1.42) / .41 * .119 * 1.13)])[0]); continue
                g = BIG.get(pn, 1.03); V.append(headsp([(v[0] * .272 * g, .018 + (v[1] - .02) * .325 * g, 1.893 + (v[2] - 1.70) * .305 * (g if g > 1.1 else 1))])[0])
            elif pn == 'shield': V.append(tuple(fm[i] + (v[i] - om[i]) * 1.22 + (.012 if i == 0 else 0) for i in range(3)))
            else:
                h, H2 = (hl, HAND) if bn.endswith('.L') else (hr, mir(HAND, -1)); k = WS.get(pn, 1.12); V.append(tuple(H2[i] + (v[i] - h[i]) * k for i in range(3)))
        Q = m.parts.setdefault(pn, {'V': [], 'F': [], 'vb': [], 'fr': [], 'fs': []}); Q['V'] = V; Q['F'] = P['F']; Q['vb'] = P['vb']; Q['fs'] = P['fs']; Q['fr'] = [m.ridx[m.role(t.roles[r][0], t.roles[r][1])] for r in P['fr']]
    print({k: sum(len(f) - 2 for f in v['F']) for k, v in m.parts.items() if k[:3] in ('tr_', 'pe_', 'hai', 'bod')}); anims2(m); return m


NEW = {'w_espada', 'w_adaga', 'w_cajado', 'w_lanca', 'w_machado', 'w_maca', 'w_arco', 'shield'}
def blade(prof, th, tip):      # lâmina de seção losangular com vinco central
    V, F = [], []
    for (w, z) in prof: V += [(-w, 0, z), (0, -th, z), (w, 0, z), (0, th, z)]
    V.append((0, 0, tip)); n = len(prof)
    for i in range(n - 1):
        for s in range(4): a, b = i * 4 + s, i * 4 + (s + 1) % 4; F.append((a, b, b + 4, a + 4))
    for s in range(4): F.append(((n - 1) * 4 + s, (n - 1) * 4 + (s + 1) % 4, n * 4))
    return V, F
def arms(m, geo, put):
    G = (-0.309, -0.028, 0.912); R = w_one('hand.R'); up = (1.50, 0, 0)
    from mathutils import Euler, Vector
    def at(z, rot, x=0, y=0): v = Euler(rot).to_matrix() @ Vector((x, y, z)); return tuple(G[i] + v[i] for i in range(3))
    def P(part, role, g, z=0, rot=up, x=0, y=0, sm=True, sc=(1, 1, 1)): geo(part, role, g, R, at(z, rot, x, y), rot, sc, sm)
    def grip(part, a, b, r=0.0125, rot=up, role='grip'):
        P(part, role, g_tube([(0, 0, a), (0, 0, b)], [r, r], 10), 0, rot)
        for i in range(int((b - a) / 0.014)): P(part, role, g_torus(r, 0.0026, 10, 4), a + 0.007 + i * 0.014, rot)
    # espada
    P('w_espada', 'weapon', blade([(.021, .075), (.026, .10), (.0245, .5), (.021, .80)], .0055, .93), sm=False); P('w_espada', 'metal', g_tube([(0, 0, .08), (0, 0, .62)], [.0062, .003], 6), sc=(1, 1.02, 1)); grip('w_espada', -.085, .062)
    P('w_espada', 'gold', g_tube([(-.105, 0, .092), (-.06, 0, .070), (0, 0, .066), (.06, 0, .070), (.105, 0, .092)], [.007, .0095, .013, .0095, .007], 8)); P('w_espada', 'gold', g_sphere(12, 8), -.103, sc=(.021, .021, .021))
    for sx in (1, -1): P('w_espada', 'gold', g_sphere(8, 6), .095, x=.107 * sx, sc=(.011, .011, .011))
    # adaga
    P('w_adaga', 'weapon', blade([(.013, .06), (.019, .09), (.016, .22)], .0045, .33), sm=False); grip('w_adaga', -.06, .05, .0115); P('w_adaga', 'gold', g_tube([(-.045, 0, .046), (0, 0, .054), (.045, 0, .066)], [.006, .010, .006], 8)); P('w_adaga', 'gold', g_sphere(10, 7), -.068, sc=(.016, .016, .013))
    # cajado retorcido com cristal preso por garras
    st = (0.16, 0, 0); pts = [(.006 * math.sin(i * 1.3), .006 * math.cos(i * 1.7), -.90 + i * .115) for i in range(16)]; P('w_cajado', 'wood', g_tube(pts, [.015 + .003 * math.sin(i * 2.1) + .0035 * (i > 12) for i in range(16)], 9), 0, st)
    for k in range(4): a = TAU * k / 4 + .4; c, s = math.cos(a), math.sin(a); P('w_cajado', 'wood', g_tube([(c * .010, s * .010, .80), (c * .058, s * .058, .87), (c * .066, s * .066, .96), (c * .030, s * .030, 1.06), (c * .034, s * .034, 1.10)], [.012, .012, .010, .007, .001], 7), 0, st)
    P('w_cajado', 'weapon', blade([(.004, -.10), (.042, -.02), (.036, .035)], .036, .105), .945, st, sm=False); P('w_cajado', 'weapon', blade([(.004, -.07), (.020, -.02), (.016, .02)], .05, .07), .945, st, sm=False)
    for z in (.78, .10, -.10, -.86): P('w_cajado', 'gold', g_torus(.0185, .0045, 14, 6), z, st)
    grip('w_cajado', -.09, .09, .0175, st)
    # lança
    ln = (0.42, 0, 0); P('w_lanca', 'wood', g_tube([(0, 0, -.72), (0, 0, 1.02)], [.0135, .0135], 10), 0, ln); P('w_lanca', 'weapon', blade([(.012, 1.03), (.040, 1.11), (.030, 1.24)], .0085, 1.42), 0, ln, sm=False); P('w_lanca', 'gold', g_tube([(0, 0, .96), (0, 0, 1.05)], [.0185, .0155], 12), 0, ln); P('w_lanca', 'metal', g_tube([(0, 0, -.70), (0, 0, -.82)], [.016, .001], 8), 0, ln)
    for k in range(9): a = TAU * k / 9; c, s = math.cos(a), math.sin(a); P('w_lanca', 'h_red', g_tube([(c * .014, s * .014, .955), (c * .034, s * .034, .90), (c * .030, s * .030, .82)], [.008, .010, .002], 5), 0, ln)
    grip('w_lanca', -.08, .08, .0145, ln)
    # machado de guerra
    P('w_machado', 'wood', g_tube([(0, 0, -.20), (0, .004, .20), (0, 0, .62)], [.0145, .0135, .0145], 10)); grip('w_machado', -.17, .02, .0145); P('w_machado', 'gold', g_sphere(10, 7), -.21, sc=(.020, .020, .016))
    for (k, th) in ((1.0, .008), (.80, .017)): P('w_machado', 'weapon' if k == 1 else 'metal', g_extrude([(0, .455), (.07 * k, .44), (.165 * k, .37), (.195 * k, .44), (.203 * k, .52), (.190 * k, .60), (.155 * k, .665), (.07 * k, .585), (0, .575)][::-1], th), 0, up, sm=False)
    P('w_machado', 'metal', g_tube([(0, 0, .44), (0, 0, .60)], [.0205, .0205], 10)); P('w_machado', 'metal', g_tube([(-.015, 0, .52), (-.10, 0, .505)], [.021, .001], 6)); P('w_machado', 'metal', g_tube([(0, 0, .60), (0, 0, .69)], [.013, .001], 6))
    # maça de aletas
    P('w_maca', 'wood', g_tube([(0, 0, -.12), (0, 0, .40)], [.013, .0135], 10)); grip('w_maca', -.12, .04, .0135); P('w_maca', 'gold', g_sphere(10, 7), -.13, sc=(.019, .019, .017)); P('w_maca', 'weapon', g_sphere(14, 10), .455, sc=(.036, .036, .062)); P('w_maca', 'gold', g_torus(.018, .006, 14, 6), .385); P('w_maca', 'gold', g_torus(.018, .006, 14, 6), .522); P('w_maca', 'metal', g_tube([(0, 0, .51), (0, 0, .57)], [.014, .001], 8))
    for k in range(7):
        a = TAU * k / 7; pr = [(.02, -.065), (.048, -.045), (.070, .005), (.052, .045), (.02, .062)]; V = [(math.cos(a) * x - math.sin(a) * t, math.sin(a) * x + math.cos(a) * t, z + .455) for t in (-.004, .004) for (x, z) in pr]; F = [(4, 3, 2, 1, 0), (5, 6, 7, 8, 9)] + [(i, i + 1, i + 6, i + 5) for i in range(4)]; P('w_maca', 'weapon', (V, F), sm=False)
    # arco recurvo na mão esquerda e aljava nas costas
    L = w_one('hand.L'); C = (.309, -.030, .912); pts = []; rad = []
    for i in range(25): t = i / 12 - 1; q = abs(t); pts.append((C[0], C[1] - .018 + .22 * q ** 2.0 - .13 * max(0, q - .72) ** 1.2 * 2.2, C[2] + t * .66)); rad.append(lerp(.0155, .0065, q ** 1.3))
    geo('w_arco', 'weapon', g_tube(pts, rad, 8), L); a, b = pts[1], pts[-2]; geo('w_arco', 'string', g_tube([a, b], [.0018, .0018], 4), L)
    for z in range(9): geo('w_arco', 'grip', g_torus(.0165, .0035, 10, 4), L, (C[0], C[1] - .018, C[2] - .045 + z * .011))
    for i in (6, 18): geo('w_arco', 'gold', g_torus(rad[i], .003, 10, 5), L, pts[i])
    for (al, sob) in (('aljava', np.zeros(3)), ('aljavaC', np.array((0, .088, .035)))):   # por cima da capa na versão C
        q0, q1 = np.array((.10, .150, 1.17)) + sob, np.array((-.12, .170, 1.60)) + sob; ch = w_one('chest'); d = q1 - q0; geo(al, 'grip', g_tube([tuple(q0), tuple(q0 + d * .5), tuple(q1)], [.036, .042, .046], 14), ch); geo(al, 'gold', g_tube([tuple(q1 - d * .05), tuple(q1)], [.049, .049], 14), ch)
        if al == 'aljava': geo(al, 'grip', g_tube([tuple(q1 - d * .1), (-.150, .05, 1.565), (-.115, -.095, 1.48), (.02, -.142, 1.36), (.13, -.09, 1.22), (.135, .06, 1.17), tuple(q0 + d * .1)], [.010] * 7, 6), ch)
        for k in range(6):
            o = np.array((math.cos(k * 2.4) * .024, .0, math.sin(k * 2.4) * .024)); e = q1 + d * (.24 + .05 * (k % 3)) + o; geo(al, 'wood', g_tube([tuple(q1 - d * .1 + o), tuple(e)], [.0035] * 2, 5), ch); u = d / np.linalg.norm(d)
            for w in range(3): a = w * 2.094; n = np.cross(u, (math.cos(a), math.sin(a), .2)); n = n / np.linalg.norm(n) * .016; A0 = [e - u * .075, e - u * .06 + n, e - u * .012 + n, e]; geo(al, 'h_red' if k % 2 else 'white', ([tuple(x) for x in A0], [(0, 1, 2, 3), (3, 2, 1, 0)]), ch, smooth=False)
    # escudo abaulado com aro, cruz e umbo
    fo = w_one('fore.L'); c = np.array((EL[0] + WR[0], EL[1] + WR[1], EL[2] + WR[2])) / 2; N, M = 13, 17
    def sp(u, v, off=0.0): hw = .185 * (1.0 if v < .35 else math.sqrt(max(0, 1 - ((v - .35) / .66) ** 1.9))); y = u * hw; return (c[0] + .088 - 1.5 * y * y - .10 * (v - .4) ** 2 + off, c[1] - .01 + y, c[2] + .20 - v * .50 + (.018 * (1 - u * u) if v == 0 else 0))
    V = [sp(j / (N - 1) * 2 - 1, i / (M - 1)) for i in range(M) for j in range(N)]; F = [(i * N + j, (i + 1) * N + j, (i + 1) * N + j + 1, i * N + j + 1) for i in range(M - 1) for j in range(N - 1)]
    put('shield', 'shield', V, F, fo); put('shield', 'wood', [(x - .010, y, z) for (x, y, z) in V], [f[::-1] for f in F], fo)
    rim = [sp(j / 6 - 1, 0) for j in range(13)] + [sp(1, i / 16) for i in range(1, 17)] + [sp(-1, 1 - i / 16) for i in range(1, 17)]; put('shield', 'metal', *g_tube(rim, [.0095] * len(rim), 7), fo)
    for g in ([sp(0, .04 + i * .11, .003) for i in range(9)], [sp(-.95 + i * .19, .33, .003) for i in range(11)]): g = g_tube(g, [.011] * len(g), 6); put('shield', 'gold', *g, fo)
    geo('shield', 'gold', g_sphere(14, 8), fo, sp(0, .33, .004), scale=(.026, .046, .046))
    for (u, v) in ((-.75, .08), (.75, .08), (-.8, .55), (.8, .55)): geo('shield', 'metal', g_sphere(8, 6), fo, sp(u, v, .002), scale=(.008, .012, .012))


def m_roles(m): return {n: c for (n, c) in m.roles}


def anims2(m):
    old_anims(m)
    A = {a[0]: a for a in m.anims}
    # parado: peso numa perna, ombros soltos
    k = A['idle'][4]
    k.update({'hips': [(0, (0, 0, 0)), (24, (0, 2, 0)), (48, (0, 0, 0))], 'arm.L': [(0, (4, 0, -7)), (24, (6, 0, -5)), (48, (4, 0, -7))], 'arm.R': [(0, (2, 0, 7)), (24, (4, 0, 5)), (48, (2, 0, 7))], 'fore.L': [(0, (-16, 0, 0)), (24, (-19, 0, 0)), (48, (-16, 0, 0))], 'fore.R': [(0, (-20, 0, 0)), (24, (-23, 0, 0)), (48, (-20, 0, 0))],
              'leg.L': [(0, (-4, 0, 5)), (48, (-4, 0, 5))], 'shin.L': [(0, (8, 0, 0)), (48, (8, 0, 0))], 'leg.R': [(0, (3, 0, -4)), (48, (3, 0, -4))], 'cape': [(0, (2, 0, 0)), (24, (5, 0, 0)), (48, (2, 0, 0))], 'chest': [(0, (1, 0, 0)), (24, (3, 0, 0)), (48, (1, 0, 0))]})
    # corrida leve
    k = A['walk'][4]
    k.update({'leg.L': [(0, (-38, 0, 0)), (4, (-8, 0, 0)), (8, (30, 0, 0)), (12, (-14, 0, 0)), (16, (-38, 0, 0))], 'leg.R': [(0, (30, 0, 0)), (4, (-14, 0, 0)), (8, (-38, 0, 0)), (12, (-8, 0, 0)), (16, (30, 0, 0))],
              'shin.L': [(0, (14, 0, 0)), (4, (16, 0, 0)), (8, (28, 0, 0)), (12, (82, 0, 0)), (16, (14, 0, 0))], 'shin.R': [(0, (28, 0, 0)), (4, (82, 0, 0)), (8, (14, 0, 0)), (12, (16, 0, 0)), (16, (28, 0, 0))],
              'arm.L': [(0, (34, 0, 2)), (8, (-26, 0, -4)), (16, (34, 0, 2))], 'arm.R': [(0, (-26, 0, 4)), (8, (34, 0, -2)), (16, (-26, 0, 4))], 'fore.L': [(0, (-48, 0, 0)), (8, (-70, 0, 0)), (16, (-48, 0, 0))], 'fore.R': [(0, (-60, 0, 0)), (8, (-42, 0, 0)), (16, (-60, 0, 0))],
              'chest': [(0, (9, 0, 8)), (8, (9, 0, -8)), (16, (9, 0, 8))], 'head': [(0, (-6, 0, -7)), (8, (-6, 0, 7)), (16, (-6, 0, -7))], 'cape': [(0, (20, 0, 0)), (4, (28, 0, 0)), (8, (20, 0, 0)), (12, (28, 0, 0)), (16, (20, 0, 0))]})
    k = A['sit'][4]
    k.update({'root': [(0, (0, 0, 0), (0, 0.1, -0.81)), (8, (0, 0, 0), (0, 0.1, -0.81))], 'leg.L': [(0, (-108, 0, 12)), (8, (-108, 0, 12))], 'leg.R': [(0, (-84, 0, -14)), (8, (-84, 0, -14))], 'shin.L': [(0, (100, 0, 0)), (8, (100, 0, 0))], 'shin.R': [(0, (10, 0, 0)), (8, (10, 0, 0))], 'arm.L': [(0, (-48, 0, 6)), (8, (-48, 0, 6))], 'arm.R': [(0, (32, 0, -14)), (8, (32, 0, -14))], 'fore.L': [(0, (-22, 0, 0)), (8, (-22, 0, 0))], 'fore.R': [(0, (-6, 0, 0)), (8, (-6, 0, 0))], 'chest': [(0, (10, 0, 0)), (8, (10, 0, 0))]})
