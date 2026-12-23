# Equipamentos que aparecem no personagem: armaduras (pesada, leve, mística) em três níveis, calçados, escudos,
# capas, armas de nível alto e os acessórios dos conjuntos. Recebe as ferramentas de human.py em `k`.
import math
import numpy as np
from types import SimpleNamespace
TAU = math.tau
ROLES = dict(eqm='#b8c4d0', eqt='#d6b45a', eql='#8a5a34', eqc='#5a4a8a', eqp='#e8e0d0', gema='#7fe0ff', shm='#b8c4d0', shl='#6a4a30')


def equip(loc):
    k = SimpleNamespace(**loc); geo, put, sculpt = k.geo, k.put, k.sculpt; su, ss, ell, cap, sst, s1 = k.su, k.ss, k.ell, k.cap, k.sst, k.s1
    tube, torus, sph, dome, ext = k.g_tube, k.g_torus, k.g_sphere, k.dome, k.g_extrude; one, w_top, w_leg, w_skirt = k.w_one, k.w_top, k.w_leg, k.w_skirt
    EL, WR, mir, lerp = k.EL, k.WR, k.mir, k.lerp; W1, HIP = one('chest'), one('hips')
    def two(g): F = list(g[1]); return g[0], F + [f[::-1] for f in F]
    def front(x, z, off=0.0, back=False):      # superfície do tronco na frente (ou atrás)
        ys = np.linspace(-0.26, 0.0, 261) if not back else np.linspace(0.30, 0.0, 301); P = np.stack([np.full(len(ys), x), ys, np.full(len(ys), z)], -1); return float(ys[np.argmax(k.torso(P, off) < 0)])
    def strap(part, role, pts, w=0.022, t=0.006, wf=W1, off=0.014):   # tira colada no tronco: pontos (x, z, atrás?)
        V, F = [], []
        P = [(x, front(x, z, off, b), z) for (x, z, b) in pts]
        for i, p in enumerate(P):
            a = np.array(P[min(i + 1, len(P) - 1)]) - np.array(P[max(i - 1, 0)]); a /= np.linalg.norm(a); n = np.array((p[0] * .7, p[1], 0)); n /= np.linalg.norm(n) + 1e-9; s = np.cross(a, n)
            for (u, h) in ((-1, 0), (-1, 1), (1, 1), (1, 0)): V.append(tuple(np.array(p) + s * w * u + n * t * h))
        for i in range(len(P) - 1):
            for j in range(4): a, b = i * 4 + j, i * 4 + (j + 1) % 4; F += [(a, b, b + 4, a + 4), (a + 4, b + 4, b, a)]
        put(part, role, V, F, wf, False)
    def gem(part, c, r, w, rot=(0, 0, 0), sc=(1, .6, 1.25)):
        geo(part, 'gema', sph(10, 6), w, c, rot, (r * sc[0], r * sc[1], r * sc[2]), False); geo(part, 'eqt', torus(r * 1.12, r * .24, 14, 5), w, c, (math.pi / 2 + rot[0], 0, rot[2]), (1, sc[2], 1))
    def spike(part, role, a, b, r, w, n=7): m = tuple((a[i] + b[i]) / 2 for i in range(3)); geo(part, role, tube([a, m, b], [r, r * .62, r * .04], n), w)
    def lame(part, role, sx, c, r, th, h=.86, sz=1.0, sy=1.02, edge='eqt', w=None):   # lâmina de ombreira
        L = '.L' if sx > 0 else '.R'; w = w or one('arm' + L); geo(part, role, two(dome(r, r * h, 1.35, 16, 4)), w, (c[0] * sx, c[1], c[2]), (0, th * sx, 0), (1, sy, sz))
        if edge:
            q = r * h * math.cos(1.35) * sz; geo(part, edge, torus(r * math.sin(1.35), .0042, 18, 4), w, ((c[0] + math.sin(th) * q) * sx, c[1], c[2] + math.cos(th) * q), (0, th * sx, 0), (1, sy, 1))
    def bracer(part, role, edge, a=1.215, b=1.075, g=0.0):
        for sx in (1, -1):
            w = one('fore' + ('.L' if sx > 0 else '.R')); x = lambda z: lerp(.300, .272, (z - 1.075) / .14); y = lambda z: lerp(-.004, .016, (z - 1.075) / .14)
            put(part, role, *tube([(x(a) * sx, y(a), a), (x(b) * sx, y(b), b)], [.062 + g, .054 + g], 16), w)
            for z, r in ((a + .004, .0645), (b - .002, .0565)): geo(part, edge, torus(r + g, .0048, 16, 5), w, (x(z) * sx, y(z), z), (0, -.2 * sx, 0))
    def tasset(part, role, n=3, x0=.098, wd=.075, edge=None):
        for sx in (1, -1):
            for i in range(n):
                c, rt = ((x0 + .006 * i) * sx, -.114 - .016 * i, 1.055 - .05 * i), (-.22, 0, .62 * sx); geo(part, role, k.deform_sphere(lambda x, y, zz: (wd * x, .016 * y, .036 * np.sign(zz) * abs(zz) ** .6), 12, 6), w_skirt(.6), c, rt)
    P2 = lambda P: np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)

    # ---------------- armadura pesada ----------------
    def f_cour(P):
        A = P2(P); z = P[..., 2]; d = k.torso(P, .015); d = su(d, cap(P, (0, -.105, 1.50), (0, -.110, 1.24), .016, .014), .03); d = np.maximum(d, 1.160 + .05 * np.abs(P[..., 0]) / .15 - z); d = np.maximum(d, z - 1.545)
        d = ss(d, ell(P, (0, -.02, 1.60), (.095, .10, .085)), .008); d = ss(d, ell(A, (.205, .012, 1.475), (.062, .15, .085)), .01); return d - .004 * np.exp(-((z - 1.30) / .010) ** 2) * (P[..., 1] < 0)
    V, F = sculpt(f_cour, (-.22, -.19, 1.14), (.22, .18, 1.58), .0085, 1700); put('eqCour', 'eqm', V, F, W1); put('eqCour', 'eqt', *k.ring(1.172, .149, .118, .016, .07, 24), W1)
    strap('eqP1', 'eql', [(-.12, 1.50, 0), (-.06, 1.42, 0), (0, 1.34, 0), (.07, 1.27, 0), (.125, 1.21, 0)], .015, .007, off=.022)
    for sx in (1, -1): lame('eqP1', 'eqm', sx, (.198, .012, 1.500), .086, .46)
    bracer('eqP1', 'eql', 'eqm'); tasset('eqP1', 'eql', 2)
    for sx in (1, -1):
        for i in range(4): lame('eqP2', 'eqm', sx, (.198 + .017 * i, .012, 1.514 - .030 * i), .094 - .006 * i, .40 + .16 * i, sz=1 if not i else .72, edge='eqt' if i in (0, 3) else None)
    bracer('eqP2', 'eqm', 'eqt'); tasset('eqP2', 'eqm')
    for sx in (1, -1):     # nível 3: ombreiras largas com crista, gorjal, aletas e gema
        w = one('arm' + ('.L' if sx > 0 else '.R'))
        for i in range(4): lame('eqP3', 'eqm', sx, (.206 + .020 * i, .012, 1.528 - .034 * i), .112 - .008 * i, .36 + .17 * i, sz=1 if not i else .74, sy=1.06)
        ar = [(.150 + .030 * i, .012, 1.600 + .036 * math.sin(i / 5 * math.pi) - .012 * i) for i in range(6)]
        V = [(x * sx, y + t, z + h) for (x, y, z) in ar for (t, h) in ((-.007, -.03), (.007, -.03), (0, .030 + .010 * (x > .2)))]; F = []
        for i in range(5):
            for j in range(3): a, b = i * 3 + j, i * 3 + (j + 1) % 3; F += [(a, b, b + 3, a + 3), (a + 3, b + 3, b, a)]
        put('eqP3', 'eqt', V, F, w, False); gem('eqP3', (.245 * sx, -.092, 1.515), .017, w, (0, 0, .5 * sx))
    bracer('eqP3', 'eqm', 'eqt', g=.003); tasset('eqP3', 'eqm', 3, .100, .080); tasset('eqP3', 'eqt', 1, .100, .050)
    for sx in (1, -1):
        w = one('fore' + ('.L' if sx > 0 else '.R'))
        for i in range(3): spike('eqP3', 'eqt', ((.340 - .010 * i) * sx, .02, 1.10 + .045 * i), ((.392 - .012 * i) * sx, .045, 1.15 + .045 * i), .011, w, 5)
    geo('eqP3', 'eqm', two(tube([(0, .014, 1.545), (0, .012, 1.605)], [.112, .098], 24)), W1); geo('eqP3', 'eqt', torus(.098, .006, 24, 5), W1, (0, .012, 1.606)); y = front(0, 1.41, .034)
    gem('eqP3', (0, y, 1.41), .024, W1)
    for sx in (1, -1): geo('eqP3', 'eqt', tube([(.022 * sx, y + .004, 1.425), (.07 * sx, front(.07 * sx, 1.455, .020), 1.455), (.125 * sx, front(.125 * sx, 1.440, .018), 1.440)], [.008, .007, .002], 6), W1)

    # ---------------- armadura leve (couro) ----------------
    def f_cole(P):
        A = P2(P); z = P[..., 2]; d = k.torso(P, .012); r = .176 + .03 * sst(1.02, .86, z); sk = np.maximum(np.maximum((np.sqrt(P[..., 0] ** 2 + (P[..., 1] / .84) ** 2) - r) * .85, z - 1.05), .93 - z); d = su(d, sk, .03)
        d = np.maximum(np.maximum(d, z - 1.535), .935 - z); d = ss(d, ell(P, (0, -.075, 1.585), (.070, .10, .125)), .008); d = ss(d, ell(A, (.212, .012, 1.470), (.064, .15, .095)), .01)
        th = np.arctan2(P[..., 1], P[..., 0]); return d + .0022 * np.abs(np.sin(th * 14)) * (z < 1.36) - .004 * np.exp(-((z - .945) / .010) ** 2)
    V, F = sculpt(f_cole, (-.24, -.22, .92), (.24, .22, 1.56), .0085, 2300); put('eqCole', 'eql', V, F, w_top)
    put('eqCole', 'eqt', *k.ring(1.072, .165, .130, .040, .06, 26), HIP); y = front(0, 1.10, .034); geo('eqCole', 'eqm', torus(.024, .005, 14, 6), HIP, (0, -.142, 1.092), (math.pi / 2, 0, 0), (1.2, 1, 1))
    for i in range(4): geo('eqCole', 'eqm', sph(8, 5), W1, (0, front(0, 1.40 - i * .065, .014), 1.40 - i * .065), scale=(.010, .006, .010))
    strap('eqL1', 'eqt', [(.13, 1.50, 0), (.075, 1.42, 0), (.01, 1.33, 0), (-.06, 1.25, 0), (-.12, 1.17, 0)], .014, .007, off=.017); geo('eqL1', 'eqm', torus(.018, .004, 12, 5), W1, (.01, front(.01, 1.33, .027), 1.33), (math.pi / 2, 0, 0)); bracer('eqL1', 'eql', 'eqt')
    for sx in (1, -1):
        for i in range(3): lame('eqL2', 'eql', sx, (.194 + .020 * i, .012, 1.500 - .034 * i), .088 - .004 * i, .46 + .16 * i, sz=1 if not i else .7, edge='eqt')
        for i in range(5): a = -1.1 + i * .55; geo('eqL2', 'eqm', sph(7, 4), one('arm' + ('.L' if sx > 0 else '.R')), ((.262 + .012 * math.cos(a)) * sx, .012 + .070 * math.sin(a), 1.520 - .010 * abs(a)), scale=(.008,) * 3)
    bracer('eqL2', 'eql', 'eqm'); strap('eqL2', 'eqt', [(.13, 1.50, 0), (.075, 1.42, 0), (.01, 1.33, 0), (-.06, 1.25, 0), (-.12, 1.17, 0)], .012, .007, off=.017); strap('eqL2', 'eqt', [(-.13, 1.50, 0), (-.075, 1.42, 0), (-.01, 1.33, 0), (.06, 1.25, 0), (.12, 1.17, 0)], .012, .009, off=.017)
    tasset('eqL2', 'eql', 3, .104, .070)
    for sx in (1, -1):     # nível 3: escamas nos ombros e no saiote, gema no peito
        w = one('arm' + ('.L' if sx > 0 else '.R'))
        for r0 in range(4):
            for i in range(6): a = -1.25 + i * .5 + .25 * (r0 % 2); ri = .100 - .003 * r0; geo('eqL3', 'eqm', dome(.030, .012, 1.35, 6, 2), w, ((.196 + .019 * r0 + ri * .62 * math.cos(a) + .012) * sx, .012 + ri * math.sin(a), 1.548 - .036 * r0 - .012 * a * a), (0, (.75 + .12 * r0) * sx, a * .5 * sx), (1.25, 1, 1), False)
        lame('eqL3', 'eql', sx, (.194, .012, 1.498), .090, .46, edge=None); lame('eqL3', 'eql', sx, (.232, .012, 1.430), .084, .72, sz=.8, edge='eqt')
        for r0 in range(3):
            for i in range(5): a = lerp(-1.25, .75, i / 4); rr = .200 + .010 * r0; geo('eqL3', 'eqm', dome(.034, .010, 1.35, 6, 2), w_skirt(.6), (math.cos(a) * rr * sx, math.sin(a) * rr * .86, 1.02 - .042 * r0), (math.pi / 2, 0, math.atan2(math.cos(a) * sx, -math.sin(a))), (1, 1.25, 1), False)
    bracer('eqL3', 'eql', 'eqt', g=.003); strap('eqL3', 'eqt', [(.13, 1.50, 0), (.07, 1.44, 0), (0, 1.385, 0)], .012, .007, off=.017); strap('eqL3', 'eqt', [(-.13, 1.50, 0), (-.07, 1.44, 0), (0, 1.385, 0)], .012, .007, off=.017); gem('eqL3', (0, front(0, 1.375, .030), 1.375), .022, W1)

    # ---------------- veste mística (usada com o manto longo) ----------------
    def sky(z): pr = k.prof; j = next((q for q in range(len(pr) - 1) if pr[q + 1][0] <= z + 1e-6), len(pr) - 2); return lerp(pr[j][2], pr[j + 1][2], (pr[j][0] - z) / (pr[j][0] - pr[j + 1][0]))
    def panel(part, hw, z1, back=False, z0=1.47, role='eqc'):
        s = 1 if back else -1; V, F = [], []; R, C = 15, 7; ed = []
        for i in range(R):
            z = lerp(z0, z1, i / (R - 1)); q = 0 if z > 1.07 else 1
            for j in range(C):
                t = j / (C - 1) * 2 - 1; x = t * hw * (1 + .25 * s1(1.05, .5, z)); y = front(x, z, .017, back) if not q else s * (sky(z) * (1.08 + .02 * math.sin(t * 5)) + .012) * math.sqrt(max(.1, 1 - (x / .34) ** 2)) + .012 * (1.075 - z)
                if .765 < z < .91 and abs(y) < .217: y = s * .217 * math.sqrt(max(.1, 1 - (x / .30) ** 2))   # passa por fora da barra da túnica
                V.append((x, y, z - .035 * (1 - abs(t)) * (i == R - 1)))
        for i in range(R - 1):
            for j in range(C - 1): a = i * C + j; F.append((a, a + C, a + C + 1, a + 1) if not back else (a, a + 1, a + C + 1, a + C)); ed.append(j in (0, C - 2) or i == R - 2)
        w = lambda v: W1(v) if v[2] > 1.15 else HIP(v) if v[2] > 1.03 else w_skirt(.55)(v); f2 = lambda n: F_[n] + [f[::-1] for f in F_[n]]; F_ = {0: [f for f, e in zip(F, ed) if not e], 1: [f for f, e in zip(F, ed) if e]}
        put(part, role, V, f2(0), w); put(part, 'eqt', V, f2(1), w)
    def sash(part, gema=False):
        put(part, 'eqt', *k.ring(1.066, .166, .132, .060, .06, 26, wv=.004), HIP); geo(part, 'eqt', sph(12, 7), HIP, (0, -.146, 1.095), scale=(.030, .014, .026))
        if gema: gem(part, (0, -.160, 1.095), .017, HIP)
    panel('eqM1', .070, .62); sash('eqM1')
    def capelet(part, role, rx, ry, zb, n=44, tr='eqt', z0=1.572):
        V, F = [], []; R = 9
        for i in range(R):
            t = i / (R - 1); q = math.sin(t * math.pi / 2) ** .8
            for j in range(n): a = TAU * j / n; f = 1 + .035 * t * math.sin(a * 11); V.append((math.cos(a) * lerp(.092, rx, q) * f, math.sin(a) * lerp(.090, ry, q) * f + .010, z0 - (z0 - zb) * t ** 1.7 - .030 * t * abs(math.sin(a)) ** 2 * (rx - .26) * 8))
        for i in range(R - 1):
            for j in range(n): F.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
        w = lambda v: ('chest', 'arm' + ('.L' if v[0] > 0 else '.R'), .75 * s1(.13, .27, abs(v[0]))); b = [f for i, f in enumerate(F) if i // n == R - 2]; a = [f for i, f in enumerate(F) if i // n < R - 2]
        put(part, role, V, a + [f[::-1] for f in a], w); put(part, tr, V, b + [f[::-1] for f in b], w)
    panel('eqM2', .075, .42); sash('eqM2', True); capelet('eqM2', 'eqc', .292, .192, 1.345)
    panel('eqM3', .080, .26); panel('eqM3', .090, .26, True); sash('eqM3', True); capelet('eqM3', 'eqc', .318, .212, 1.315); capelet('eqM3', 'eqt', .215, .150, 1.470, 32, 'eqc', 1.584)
    V, F = [], []; n = 22       # gola alta aberta na frente
    for i in range(5):
        t = i / 4
        for j in range(n): a = lerp(-.62, math.pi + .62, j / (n - 1)); q = math.sin((j / (n - 1)) * math.pi); V.append((math.cos(a) * (.098 + .055 * t), math.sin(a) * (.098 + .055 * t) + .016, 1.560 + (.05 + .115 * q) * t))
    for i in range(4):
        for j in range(n - 1): a = i * n + j; F.append((a, a + 1, a + n + 1, a + n))
    put('eqM3', 'eqc', V, F, W1); put('eqM3', 'eqt', V, [f[::-1] for f in F], W1); gem('eqM3', (0, front(0, 1.50, .045) - .010, 1.500), .020, W1)
    for sx in (1, -1): gem('eqM3', (.205 * sx, -.085, 1.500), .014, one('arm' + ('.L' if sx > 0 else '.R')), (0, 0, .4 * sx))

    # ---------------- calçados ----------------
    def shin(part, role, prs, seg=16, both=False):     # tubo em volta da canela: (z, raio)
        for sx in (1, -1):
            c = lambda z: (lerp(.112, .106, (z - .15) / .35) * sx, lerp(.020, .013, (z - .15) / .35), z); g = tube([c(z) for z, r in prs], [r for z, r in prs], seg); F = [f for f in g[1] if len(f) == 4]; put(part, role, g[0], F + ([f[::-1] for f in F] if both else []), w_leg)
    for z in (.36, .27, .18): shin('eqB1', 'shm' if z == .27 else 'shl', [(z - .012, .076 if z > .3 else .070 if z > .2 else .062), (z + .012, .078 if z > .3 else .072 if z > .2 else .064)], 14)
    shin('eqB1', 'shl', [(.40, .078), (.46, .086), (.462, .080)], 16, True)
    shin('eqB2', 'shl', [(.40, .081), (.42, .092), (.50, .102), (.505, .094)], 18, True); shin('eqB2', 'shm', [(.404, .088), (.416, .094)], 18, True)
    for z in (.32, .21): shin('eqB2', 'shm', [(z - .010, .078 if z > .3 else .068), (z + .010, .080 if z > .3 else .070)], 14)
    for sx in (1, -1):
        for z in (.32, .21): geo('eqB2', 'eqt', torus(.014, .0035, 10, 5), w_leg, ((.182 if z > .3 else .176) * sx, .014, z), (0, math.pi / 2, 0))
    shin('eqB3', 'shm', [(.15, .066), (.19, .070), (.36, .088), (.52, .086)], 18, True); shin('eqB3', 'eqt', [(.515, .087), (.535, .092), (.537, .084)], 18, True); shin('eqB3', 'eqt', [(.150, .068), (.168, .072)], 18)
    for sx in (1, -1):
        geo('eqB3', 'shm', sph(14, 8), w_leg, (.106 * sx, -.050, .545), scale=(.054, .038, .062)); spike('eqB3', 'eqt', (.106 * sx, -.080, .550), (.110 * sx, -.105, .640), .018, w_leg); spike('eqB3', 'eqt', (.110 * sx, -.062, .20), (.107 * sx, -.090, .48), .012, w_leg, 6)
        spike('eqB3', 'eqt', (.178 * sx, .030, .44), (.232 * sx, .085, .53), .014, w_leg, 5); spike('eqB3', 'eqt', (.176 * sx, .032, .36), (.218 * sx, .080, .42), .011, w_leg, 5)

    def f_sab(P):      # biqueira de lâminas sobre o pé
        d = su(cap(P, (.112, .030, .058), (.118, -.085, .040), .047, .043), ell(P, (.119, -.115, .036), (.044, .052, .034)), .02); d = su(d, cap(P, (.112, .020, .10), (.112, .020, .18), .058, .058), .03)
        z = P[..., 2]; return np.maximum(np.maximum(d - .0085 - .0025 * np.abs(np.sin(P[..., 1] * 95)), .024 - z), z - .165)
    V, F = sculpt(f_sab, (.03, -.20, .0), (.20, .13, .19), .0075, 620); F = [tuple(f) for f in F]; put('eqB3', 'shm', V, F, w_leg); put('eqB3', 'shm', V * np.array((-1, 1, 1)), [f[::-1] for f in F], w_leg)

    # ---------------- escudos ----------------
    fo = one('fore.L'); c = np.array((EL[0] + WR[0], EL[1] + WR[1], EL[2] + WR[2])) / 2; X = lambda y, z, off=0.0: (c[0] + .088 - 1.1 * (y * y + z * z) + off, c[1] - .01 + y, c[2] + z)
    def disc(part, R, role, back='wood', rings=6, n=24):
        V = [X(0, 0)]; F = []
        for i in range(1, rings + 1):
            for j in range(n): a = TAU * j / n; V.append(X(math.cos(a) * R * i / rings, math.sin(a) * R * i / rings))
        for j in range(n): F.append((0, 1 + j, 1 + (j + 1) % n))
        for i in range(rings - 1):
            for j in range(n): a, b = 1 + i * n + j, 1 + i * n + (j + 1) % n; F.append((a, a + n, b + n, b))
        put(part, role, V, F, fo); put(part, back, [(x - .010, y, z) for (x, y, z) in V], [f[::-1] for f in F], fo)
        put(part, 'metal', *tube([X(math.cos(TAU * j / n) * R, math.sin(TAU * j / n) * R) for j in range(n + 1)], [.0085] * (n + 1), 6), fo)
    disc('shield1', .165, 'shield'); geo('shield1', 'metal', sph(14, 8), fo, X(0, 0, .002), scale=(.028, .050, .050))
    for j in range(8): a = TAU * j / 8 + .2; geo('shield1', 'metal', sph(7, 4), fo, X(math.cos(a) * .125, math.sin(a) * .125, .003), scale=(.007, .011, .011))
    def eg(u, v, off=0.0): hw = (.150 + .075 * math.sin(min(1, v / .55) * math.pi / 2)) if v < .45 else .223 * max(0, 1 - ((v - .45) / .56) ** 1.7); y = u * hw; return (c[0] + .096 - 1.25 * y * y - .16 * (v - .45) ** 2 + off, c[1] - .01 + y, c[2] + .27 - v * .66 + .045 * abs(u) ** 2 * (v < .12) * (1 - v / .12) + .030 * (1 - abs(u)) * (v == 0))
    N, M = 13, 15; V = [eg(j / (N - 1) * 2 - 1, i / (M - 1)) for i in range(M) for j in range(N)]; F = [(i * N + j, (i + 1) * N + j, (i + 1) * N + j + 1, i * N + j + 1) for i in range(M - 1) for j in range(N - 1)]
    put('shield3', 'shield', V, F, fo); put('shield3', 'metal', [(x - .012, y, z) for (x, y, z) in V], [f[::-1] for f in F], fo)
    rim = [eg(j / 6 - 1, 0) for j in range(13)] + [eg(1, i / 14) for i in range(1, 15)] + [eg(-1, 1 - i / 14) for i in range(1, 15)]; put('shield3', 'eqt', *tube(rim, [.0115] * len(rim), 7), fo)
    q = [eg(u * .66, .10 + .72 * v, .002) for (u, v) in ((-1, 0), (0, -.02), (1, 0), (1, .5), (0, 1), (-1, .5), (-1, 0))]; put('shield3', 'eqt', *tube(q, [.006] * 7, 6), fo)
    p0 = eg(0, .38, .016); geo('shield3', 'gema', sph(12, 7), fo, p0, scale=(.020, .030, .042), smooth=False); geo('shield3', 'eqt', torus(.036, .007, 16, 6), fo, p0, (0, math.pi / 2, 0), (1.25, 1, 1))
    for s in (1, -1):
        for i in range(3): spike('shield3', 'eqt', eg(.16 * s, .36 + .03 * i, .012), eg((.78 - .14 * i) * s, .20 + .11 * i, .014), .013, fo, 6)
        spike('shield3', 'eqt', eg(.86 * s, .02, .0), tuple(np.array(eg(.98 * s, .0, .0)) + np.array((.01, .012 * s, .075))), .014, fo, 6)

    # ---------------- capas: curta de viagem e gola real de pele ----------------
    k.cloak('capeS', 'capeEq', .86, .80, 'eql')
    def f_pelo(P):
        th = np.arctan2(P[..., 1] - .012, P[..., 0]); r = np.sqrt(P[..., 0] ** 2 + ((P[..., 1] - .012) * 1.10) ** 2); zc = 1.575 - .045 * np.abs(np.cos(th)) ** 2 + .012 * np.sin(th); d = np.sqrt(((r - .128) * .80) ** 2 + (P[..., 2] - zc) ** 2) - .040
        return np.maximum(d + .0075 * np.sin(th * 24 + P[..., 2] * 60) * np.cos(P[..., 2] * 85 + th * 5), .035 - (P[..., 1] + .155))
    V, F = sculpt(f_pelo, (-.24, -.20, 1.46), (.24, .22, 1.67), .0085, 1500); put('eqGola', 'eqp', V, F, W1)
    for sx in (1, -1): gem('eqGola', (.062 * sx, -.128, 1.535), .017, W1, (0, 0, -.3 * sx))
    geo('eqGola', 'eqt', tube([(-.062, -.135, 1.532), (0, -.150, 1.505), (.062, -.135, 1.532)], [.0055] * 3, 6), W1)

    # ---------------- acessórios dos conjuntos ----------------
    # Lobo do Norte: pele nos ombros, dentes no peito e pele nas botas
    for sx in (1, -1):
        def f_om(P): return ell(P, (.212, .012, 1.512), (.092, .098, .064)) * .9 + .008 * np.sin(P[..., 1] * 95 + P[..., 0] * 40) * np.cos(P[..., 2] * 80 + P[..., 0] * 70)
        V, F = sculpt(f_om, (.10, -.11, 1.43), (.33, .13, 1.60), .009, 700); F = [tuple(f) for f in F]; put('setLobo', 'eqp', V * np.array((sx, 1, 1)), F if sx > 0 else [f[::-1] for f in F], one('arm' + ('.L' if sx > 0 else '.R')))
        def f_bp(P): r = np.sqrt((P[..., 0] - .107) ** 2 + (P[..., 1] - .013) ** 2); th = np.arctan2(P[..., 1] - .013, P[..., 0] - .107); return np.sqrt((r - .070) ** 2 + ((P[..., 2] - .455) * .62) ** 2) - .024 + .0055 * np.sin(th * 15 + P[..., 2] * 50)
        V, F = sculpt(f_bp, (.004, -.12, .39), (.22, .14, .52), .008, 560); F = [tuple(f) for f in F]; put('setLoboB', 'eqp', V * np.array((sx, 1, 1)), F if sx > 0 else [f[::-1] for f in F], w_leg)
    for i in range(7): t = i / 3 - 1; z = 1.470 - .055 * (1 - t * t); x = .095 * t; y = front(x, z, .024); spike('setLobo', 'bone', (x, y, z), (x, y - .006, z - .036 - .012 * (1 - abs(t))), .0075, W1, 6)
    geo('setLobo', 'eql', tube([(.095 * (i / 3 - 1) * 1.05, front(.095 * (i / 3 - 1), 1.472, .024), 1.472 - .055 * (1 - (i / 3 - 1) ** 2)) for i in range(7)], [.004] * 7, 5), W1)
    # Escama Rubra: espinhos nos ombros, antebraços e costas
    for sx in (1, -1):
        w = one('arm' + ('.L' if sx > 0 else '.R'))
        for (a, b, r) in (((.200, .012, 1.600), (.262, .030, 1.760), .026), ((.250, .012, 1.570), (.352, .030, 1.680), .022), ((.284, .012, 1.520), (.385, .030, 1.575), .018), ((.215, .085, 1.560), (.275, .175, 1.660), .020)): spike('setDragao', 'bone', (a[0] * sx, a[1], a[2]), (b[0] * sx, b[1], b[2]), r, w, 8)
    for i in range(4): z = 1.50 - i * .095; y = front(0, z, .015, True); spike('setDragao', 'bone', (0, y - .01, z), (0, y + .085 - .012 * i, z + .055), .020 - .002 * i, W1, 7)
    # Sombra da Noite: lenço que cobre o pescoço, tiras rasgadas e adagas na cintura
    for i, (z, r, t) in enumerate(((1.580, .100, .032), (1.622, .090, .028))): g = torus(r, t, 28, 8); put('setSombra', 'eqc', [(x * (1 + .04 * math.sin(4 * math.atan2(y, x) + i)), y * 1.02 + .010, zz + z + .30 * y * .5) for (x, y, zz) in g[0]], g[1], W1)
    for (x0, dx, L) in ((-.05, -.05, .42), (.045, .03, .50), (.0, -.005, .34)):
        V, F = [], []
        for i in range(8): t = i / 7; w0 = .034 * (1 - .75 * t ** 2); V += [(x0 + dx * t - w0, .125 + .075 * t + .010 * math.sin(t * 7 + x0 * 90), 1.60 - L * t), (x0 + dx * t + w0, .125 + .075 * t + .012 * math.sin(t * 6 + x0 * 60), 1.60 - L * t - .02 * t)]
        for i in range(7): a = i * 2; F += [(a, a + 1, a + 3, a + 2), (a + 2, a + 3, a + 1, a)]
        put('setSombra', 'eqc', V, F, lambda v: ('chest', 'cape', s1(1.5, 1.2, v[2])))
    for sx in (1, -1):
        a, b = np.array((.135 * sx, .100, 1.10)), np.array((.205 * sx, .115, .93)); geo('setSombra', 'eql', tube([tuple(a), tuple(b)], [.017, .009], 8), HIP); u = (a - b) / np.linalg.norm(a - b); geo('setSombra', 'grip', tube([tuple(a), tuple(a + u * .075)], [.010, .011], 8), HIP); geo('setSombra', 'eqt', sph(8, 5), HIP, tuple(a + u * .082), scale=(.014,) * 3); geo('setSombra', 'eqt', torus(.018, .005, 10, 5), HIP, tuple(a), (.2, .4 * sx, 0))
    # Véu da Lua: meia-lua atrás dos ombros e pingentes
    arc = [(math.cos(a) * .200, .155, 1.560 + math.sin(a) * .200) for a in [lerp(-.75, math.pi + .75, i / 20) for i in range(21)]]; geo('setLua', 'eqt', tube(arc, [.002 + .021 * math.sin(i / 20 * math.pi) for i in range(21)], 7), W1)
    for i in (4, 7, 10, 13, 16): geo('setLua', 'gema', sph(8, 5), W1, (arc[i][0] * 1.17, .155, 1.560 + (arc[i][2] - 1.560) * 1.17), scale=(.013, .009, .016), smooth=False)
    # Sentinela: louro no peito
    for sx in (1, -1):
        for i in range(5): a = -.9 + i * .42; y = front(.045 * sx, 1.40, .030); geo('setSent', 'eqt', k.deform_sphere(lambda x, yy, z: (.009 * x, .004 * yy, .020 * z), 7, 5), W1, (.052 * math.cos(a) * sx, y, 1.395 + .052 * math.sin(a)), (0, (.5 - a) * sx, 0))
    # Aurora: asas de cristal
    for sx in (1, -1):
        for i in range(6):
            a = lerp(1.25, -.55, i / 5); L = (.30, .44, .52, .48, .38, .27)[i]; o = np.array((.055 * sx, .175, 1.40 - .018 * i)); d = np.array((math.cos(a) * sx, .28 + .03 * i, math.sin(a))); d /= np.linalg.norm(d); n = np.array((-math.sin(a) * sx, 0, math.cos(a))); m1 = o + d * L * .42; wd = .040 - .003 * i; th = np.cross(d, n) * .010
            V = [tuple(o), tuple(m1 + n * wd), tuple(m1 + th), tuple(m1 - n * wd), tuple(m1 - th), tuple(o + d * L)]; F = [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)]; put('setAurora', 'gema', V, F + [f[::-1] for f in F], W1, False)
        geo('setAurora', 'eqt', sph(12, 7), W1, (.055 * sx, .172, 1.385), scale=(.030, .022, .060))

    # ---------------- armas de nível alto ----------------
    from mathutils import Euler, Vector
    G = (-.309, -.028, .912); R = one('hand.R'); up = (1.50, 0, 0); blade = k.blade
    def at(z, rot, x=0, y=0): v = Euler(rot).to_matrix() @ Vector((x, y, z)); return tuple(G[i] + v[i] for i in range(3))
    def P(part, role, g, z=0, rot=up, x=0, y=0, sm=True, sc=(1, 1, 1)): geo(part, role, g, R, at(z, rot, x, y), rot, sc, sm)
    def grip(part, a, b, r=.0125, rot=up):
        P(part, 'grip', tube([(0, 0, a), (0, 0, b)], [r, r], 10), 0, rot)
        for i in range(int((b - a) / .022)): P(part, 'eqt', torus(r, .0026, 9, 4), a + .011 + i * .022, rot)
    def wing(part, x0, z0, x1, z1, r, rot=up, z=0, role='eqt'):
        for s in (1, -1): P(part, role, tube([(x0 * s, 0, z0), ((x0 + x1) / 2 * s, 0, (z0 * .7 + z1 * .3)), (x1 * s, 0, z1)], [r, r * .75, r * .08], 7), z, rot)
    def jew(part, z, r, rot=up, y=0): P(part, 'gema', sph(10, 6), z, rot, 0, y, False, (r, r, r * 1.25))
    P('w_espada3', 'weapon', blade([(.030, .085), (.040, .14), (.029, .26), (.033, .62), (.027, .86)], .008, 1.04), sm=False); P('w_espada3', 'gema', tube([(0, 0, .12), (0, 0, .74)], [.0098, .004], 5), sc=(1, 1.02, 1)); grip('w_espada3', -.115, .058, .0135)
    wing('w_espada3', .012, .070, .150, .165, .017); wing('w_espada3', .012, .060, .105, .035, .012); jew('w_espada3', .078, .023); P('w_espada3', 'eqt', torus(.027, .006, 14, 6), .078, (up[0] + math.pi / 2, 0, 0)); P('w_espada3', 'eqt', sph(10, 7), -.128, sc=(.022, .022, .026))
    P('w_adaga3', 'weapon', blade([(.018, .06), (.030, .10), (.017, .18), (.022, .26)], .006, .41), sm=False); P('w_adaga3', 'gema', tube([(0, 0, .08), (0, 0, .28)], [.0075, .003], 5)); grip('w_adaga3', -.065, .046, .012); wing('w_adaga3', .008, .054, .075, .110, .012); jew('w_adaga3', .060, .015); P('w_adaga3', 'eqt', sph(9, 6), -.074, sc=(.017, .017, .017))
    st = (.16, 0, 0); P('w_cajado3', 'wood', tube([(0, 0, -.90 + i * .17) for i in range(11)], [.015 + .002 * math.sin(i * 2.1) for i in range(11)], 9), 0, st)
    for s in (1, -1): P('w_cajado3', 'eqt', tube([(math.sin(t) * .115 * s, 0, .955 - math.cos(t) * .115 + .02 * t) for t in [i * .36 for i in range(8)]], [.017, .016, .015, .014, .012, .009, .006, .001], 7), 0, st)
    P('w_cajado3', 'weapon', blade([(.004, -.10), (.050, -.02), (.044, .035)], .044, .120), .965, st, sm=False)
    for i in range(3): a = TAU * i / 3; P('w_cajado3', 'gema', blade([(.002, -.022), (.012, 0)], .012, .026), .985 + .05 * math.sin(a), st, .150 * math.cos(a), .150 * math.sin(a), False)
    for z in (.80, .74, .12, -.12, -.84): P('w_cajado3', 'eqt', torus(.021, .006, 14, 6), z, st)
    grip('w_cajado3', -.10, .10, .0180, st)
    ln = (.42, 0, 0); P('w_lanca3', 'wood', tube([(0, 0, -.74), (0, 0, 1.0)], [.0145, .0145], 10), 0, ln); P('w_lanca3', 'weapon', blade([(.014, 1.03), (.056, 1.13), (.036, 1.22), (.044, 1.30)], .011, 1.56), 0, ln, sm=False); P('w_lanca3', 'gema', tube([(0, 0, 1.08), (0, 0, 1.36)], [.0125, .004], 5), 0, ln)
    wing('w_lanca3', .010, 1.01, .135, 1.15, .017, ln, 0, 'weapon'); wing('w_lanca3', .010, .985, .080, .925, .011, ln); jew('w_lanca3', 1.005, .022, ln)
    for z in (.94, .90, -.30, .30): P('w_lanca3', 'eqt', torus(.0175, .005, 12, 5), z, ln)
    P('w_lanca3', 'eqt', tube([(0, 0, -.72), (0, 0, -.86)], [.018, .001], 7), 0, ln); grip('w_lanca3', -.10, .10, .0155, ln)
    P('w_machado3', 'wood', tube([(0, 0, -.24), (0, 0, .66)], [.0155, .0155], 10)); grip('w_machado3', -.21, .02, .0155); pf = [(.0, .44), (.06, .45), (.13, .40), (.185, .315), (.215, .40), (.228, .52), (.215, .64), (.185, .725), (.13, .64), (.06, .59), (0, .60)]
    for s in (1, -1):
        for (q, th, rl) in ((1.0, .009, 'weapon'), (.74, .020, 'eqt')): pp = [(x * q * s * (1 if s > 0 else .72), .52 + (z - .52) * (q if q == 1 else .72)) for (x, z) in pf]; P('w_machado3', rl, ext(pp[::-1] if s > 0 else pp, th), 0, up, sm=False)
    jew('w_machado3', .52, .030); P('w_machado3', 'weapon', blade([(.016, .64), (.022, .70)], .010, .83), sm=False); P('w_machado3', 'eqt', sph(9, 6), -.255, sc=(.022, .022, .022))
    P('w_maca3', 'wood', tube([(0, 0, -.14), (0, 0, .42)], [.0145, .0145], 10)); grip('w_maca3', -.13, .05, .0145); P('w_maca3', 'eqt', sph(9, 6), -.150, sc=(.021, .021, .021)); P('w_maca3', 'weapon', sph(12, 8), .49, sc=(.052, .052, .070)); jew('w_maca3', .585, .026)
    for z in (.41, .425, .56): P('w_maca3', 'eqt', torus(.024 if z < .5 else .030, .007, 14, 6), z)
    for i in range(6): a = TAU * i / 6; pr = [(.03, -.075), (.066, -.060), (.100, .012), (.070, .055), (.03, .070)]; V = [(math.cos(a) * x - math.sin(a) * t, math.sin(a) * x + math.cos(a) * t, z + .49) for t in (-.005, .005) for (x, z) in pr]; P('w_maca3', 'weapon', (V, [(4, 3, 2, 1, 0), (5, 6, 7, 8, 9)] + [(j, j + 1, j + 6, j + 5) for j in range(4)]), sm=False)
    L = one('hand.L'); C = (.309, -.030, .912); pts, rad = [], []
    for i in range(25): t = i / 12 - 1; q = abs(t); pts.append((C[0], C[1] - .018 + .25 * q ** 2 - .34 * max(0, q - .70) ** 1.2 * 1.3, C[2] + t * .72)); rad.append(lerp(.0185, .008, q ** 1.3))
    geo('w_arco3', 'weapon', tube(pts, rad, 8), L); a, b = pts[1], pts[-2]; geo('w_arco3', 'string', tube([a, b], [.0020, .0020], 4), L)
    for z in range(6): geo('w_arco3', 'grip', torus(.0190, .004, 10, 4), L, (C[0], C[1] - .018, C[2] - .042 + z * .016))
    for s in (1, -1):
        for (i0, l) in ((4, .11), (7, .085)): q = pts[12 + s * i0]; geo('w_arco3', 'eqt', tube([q, (q[0], q[1] - .030, q[2] + s * l * .5), (q[0], q[1] - .062, q[2] + s * l)], [.013, .009, .001], 6), L)
        q = pts[12 + s * 4]; geo('w_arco3', 'gema', sph(8, 5), L, (q[0], q[1] - .012, q[2]), scale=(.015, .013, .020), smooth=False)
