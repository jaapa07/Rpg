# Os cinco heróis de Aurora (Viajante, Cavaleiro, Maga, Guardiã e Arqueira): trajes completos e cabelos em mechas largas.
# Esculpidos a partir das artes conceituais do projeto. Recebe as ferramentas de human.py em `loc`.
# Partes: tr_<herói> tronco · pe_<herói> pernas e botas · tr_capa capa com barra · tr_<herói>c enfeites da cabeça
import math, random
import numpy as np
from types import SimpleNamespace
TAU = math.tau
ROLES = dict(couro='#6a4026', forro='#2b282b', prata='#aab1bd', ouro='#cf9a3e', pano2='#efe9dc', pelo='#f4efe6', fio='#b87434')


def herois(loc):
    k = SimpleNamespace(**loc); m, geo, put, sculpt = k.m, k.geo, k.put, k.sculpt; su, ss, ell, cap, sst, s1, wob = k.su, k.ss, k.ell, k.cap, k.sst, k.s1, k.wob
    tube, torus, sph, one, lerp = k.g_tube, k.g_torus, k.g_sphere, k.w_one, k.lerp; w_top, w_leg, w_skirt, w_hand = k.w_top, k.w_leg, k.w_skirt, k.w_hand
    SH, EL, WR, KNEE = (np.array(q, float) for q in (k.SH, k.EL, k.WR, k.KNEE)); CH, HIP, HD = one('chest'), one('hips'), one('head'); R = random.Random(11); U = R.uniform
    nz = lambda v: np.array(v, float) / (np.linalg.norm(v) + 1e-9)

    # ---------------------------------------------------------------- ferramentas
    def dois(part, role, V, F, w, esp=.004, smooth=True):       # superfície com frente e verso
        put(part, role, V, F, w, smooth); C = np.mean(np.array(V), 0); put(part, role, [(x - (x - C[0]) * esp * 4, y - (y - C[1]) * esp * 4, z) for (x, y, z) in V], [f[::-1] for f in F], w, smooth)
    def lado(part, role, V, F, w, both=True, smooth=True):       # peça do lado esquerdo + espelho
        put(part, role, V, F, w, smooth)
        if both: put(part, role, [(-x, y, z) for (x, y, z) in V], [f[::-1] for f in F], w, smooth)
    def pele(fn, a, z, off=0.0):       # ponto da superfície na direção a (0 = frente) e altura z
        fn = getattr(fn, 'tr', fn)
        r = np.linspace(.46, .01, 226); d = np.array((math.sin(a), -math.cos(a))); f = lambda rr: fn(np.stack([d[0] * rr, d[1] * rr + .008, np.full(len(rr), z)], -1)); v = f(r); i = int(np.argmax(v < 0))
        if v[i] >= 0: return np.array((d[0] * .1, d[1] * .1, z))
        r2 = np.linspace(r[max(0, i - 1)], r[i], 9); q = r2[int(np.argmax(f(r2) < 0))] + off; return np.array((d[0] * q, d[1] * q + .008, z))
    def suave(pts, n):       # curva pelos pontos dados
        P = np.array(pts, float); N = len(P) - 1; o = []
        for i in range(n):
            t = i / (n - 1) * N; j = min(N - 1, int(t)); u = t - j; a, b, c, d = P[max(0, j - 1)], P[j], P[j + 1], P[min(N, j + 2)]
            o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
        return o
    def linha(part, role, fn, pts, r=.0035, off=.001, n=0, w=w_top, sm=True):
        q = suave(pts, n or len(pts) * 4) if sm else pts; put(part, role, *tube([tuple(pele(fn, a, z, off)) for (a, z) in q], [r] * len(q), 4), w)
    def tira(part, role, fn, pts, w=.018, t=.007, off=0.0, n=0, wf=w_top, borda=None, fecha=False):
        q = suave(pts, n or len(pts) * 4); P = [pele(fn, a, z, off) for (a, z) in q]; V, F, N = [], [], len(P); E1, E2 = [], []
        for i, p in enumerate(P):
            tg = nz(P[min(N - 1, i + 1)] - P[max(0, i - 1)]) if not fecha else nz(P[(i + 1) % (N - 1)] - P[(i - 1) % (N - 1)]); nn = nz((p[0], p[1] - .008, 0)); s = nz(np.cross(tg, nn))
            for (u, h) in ((-1, -.3), (-.92, 1), (.92, 1), (1, -.3)): V.append(tuple(p + s * w * u + nn * t * h))
            E1.append(tuple(p + s * w * .82 + nn * t)); E2.append(tuple(p - s * w * .82 + nn * t))
        for i in range(N - 1):
            for j in range(4): a, b = i * 4 + j, i * 4 + (j + 1) % 4; F.append((a, b, b + 4, a + 4))
        F2 = F + [(3, 2, 1, 0), (4 * N - 4, 4 * N - 3, 4 * N - 2, 4 * N - 1)]; vol = 0
        for f in F: vol += np.dot(V[f[0]], np.cross(V[f[1]], V[f[2]]))
        put(part, role, V, F2 if vol > 0 else [f[::-1] for f in F2], wf, False)
        if borda: put(part, borda, *tube(E1, [.0024] * N, 4), wf); put(part, borda, *tube(E2, [.0024] * N, 4), wf)
    def fivela(part, fn, a, z, w=.024, h=.022, off=.010, wf=w_top, giro=0.0, role='ouro'):
        p = pele(fn, a, z, off); n = nz((p[0], p[1] - .008, 0)); t = nz(np.cross((0, 0, 1), n)); up = np.array((0, 0, 1.)); c, s = math.cos(giro), math.sin(giro); t, up = t * c + up * s, up * c - t * s
        q = [(-w, -h), (w, -h), (w, h), (-w, h), (-w, -h), (0, -h)]; put(part, role, *tube([tuple(p + t * x + up * y) for (x, y) in q], [.0046] * 6, 6), wf); put(part, role, *tube([tuple(p + t * -w * .1 + n * .003), tuple(p + t * w * 1.1 + n * .004)], [.003, .002], 5), wf)
    def joia(part, c, n, r=.014, wf=CH, role='gema', aro='ouro', alt=1.35):       # pedra lapidada com aro
        n = nz(n); t = nz(np.cross((0, 0, 1), n)); up = np.cross(n, t); c = np.array(c); V = [tuple(c + n * r * .62)]
        for (q, h) in ((.55, .5), (1, 0)): V += [tuple(c + (t * math.cos(TAU * i / 8) + up * math.sin(TAU * i / 8) * alt) * r * q + n * r * h) for i in range(8)]
        F = [(0, 1 + i, 1 + (i + 1) % 8) for i in range(8)] + [(1 + i, 9 + i, 9 + (i + 1) % 8, 1 + (i + 1) % 8) for i in range(8)]; put(part, role, V, F, wf, False)
        if aro: put(part, aro, *tube([tuple(c + (t * math.cos(TAU * i / 12) + up * math.sin(TAU * i / 12) * alt) * r * 1.12) for i in range(13)], [r * .24] * 13, 5), wf)
    def placa(part, role, A, B, fr, Rr, am, wf, borda='ouro', nt=8, na=10, bojo=0.0, rb=.0042, esp=.006, both=True, sc=1.0, cr=0.0):
        """placa curva em volta do eixo A→B, virada para fr; Rr(t) raio, am(t) meia abertura; pontas pela forma de am; cr = vinco central"""
        A, B = np.array(A, float), np.array(B, float); d = B - A; ax = nz(d); f = nz(np.array(fr, float) - ax * np.dot(fr, ax)); s = np.cross(ax, f)
        def G(t, u, o=0.0): a = u * am(t); r = Rr(t) + bojo * math.sin(math.pi * t) * math.cos(u * 1.3) + cr * max(0, 1 - abs(u) * 2.2) + o; return A + d * t + f * math.cos(a) * r + s * math.sin(a) * r * sc
        V, F = [], []
        for o in (0.0, -esp): V += [tuple(G(i / nt, j / na * 2 - 1, o)) for i in range(nt + 1) for j in range(na + 1)]
        M = (nt + 1) * (na + 1); W = na + 1
        for i in range(nt):
            for j in range(na): a = i * W + j; F += [(a, a + 1, a + W + 1, a + W), (M + a, M + a + W, M + a + W + 1, M + a + 1)]
        e = [(0, j) for j in range(na)] + [(i, na) for i in range(nt)] + [(nt, j) for j in range(na, 0, -1)] + [(i, 0) for i in range(nt, 0, -1)]; e.append(e[0])
        for (p, q) in zip(e, e[1:]): a, b = p[0] * W + p[1], q[0] * W + q[1]; F.append((a, M + a, M + b, b))
        a = np.array(G(.5, 0)) - (A + d * .5); q = F[(nt // 2) * na * 2 + (na // 2) * 2]; nn = np.cross(np.array(V[q[1]]) - V[q[0]], np.array(V[q[2]]) - V[q[0]])
        if np.dot(nn, a) < 0: F = [x[::-1] for x in F]
        lado(part, role, V, F, wf, both)
        if borda: lado(part, borda, *tube([tuple(G(p / nt, q / na * 2 - 1, -esp * .2)) for (p, q) in e], [rb] * len(e), 4), wf, both)
    def pelos(part, pts, nrm, r=.018, L=.034, n=3, w=w_top, role='pelo'):       # gola e barra de pele: tufos curtos sobre um cordão
        put(part, role, *tube([tuple(p) for p in pts], [r * .72] * len(pts), 7), w)
        for i in range(len(pts) - 1):
            for q in range(n):
                p = np.array(pts[i]) * (1 - q / n) + np.array(pts[i + 1]) * (q / n); d = nz(np.array(nrm[i]) + np.array((U(-.8, .8), U(-.8, .8), U(-.9, .5)))); e = d + np.array((U(-.3, .3), U(-.3, .3), -.55)); g = tube([tuple(p + d * r * .2), tuple(p + d * L * .5), tuple(p + d * L * .5 + e * L * .5)], [r * .62, r * .46, .0008], 5); put(part, role, *g, w)
    def anel(c, d, r, rt, n=16, sc=(1, 1)):       # aro em volta de um membro
        d = nz(d); a = nz(np.cross(d, (0, 1, .01))); b = np.cross(d, a); return tube([tuple(np.array(c) + (a * math.cos(TAU * i / n) * sc[0] + b * math.sin(TAU * i / n) * sc[1]) * r) for i in range(n + 1)], [rt] * (n + 1), 6)
    def cano(A, B, rs, n=16, t0=0.0, t1=1.0): A, B = np.array(A, float), np.array(B, float); N = len(rs) - 1; return tube([tuple(A + (B - A) * lerp(t0, t1, i / N)) for i in range(N + 1)], rs, n)
    def folha3(L, w, th=.3, n=6):       # folha/pena/mecha em pé: ponta fina, meio largo
        pass

    # ---------------------------------------------------------------- campos: tronco feminino e barra de roupa
    def torsoF(P, o=0.0):
        A = P.copy(); A[..., 0] = np.abs(A[..., 0])
        d = su(ell(P, (0, 0.012, 1.40), (0.150 + o, 0.098 + o, 0.160 + o)), ell(A, (0.058, -0.056, 1.425), (0.062 + o, 0.055 + o, 0.056 + o)), 0.045)
        d = su(d, cap(P, (-0.125, 0.014, 1.500), (0.125, 0.014, 1.500), 0.050 + o, 0.050 + o), 0.05); d = su(d, cap(A, (0.03, 0.022, 1.560), (0.15, 0.014, 1.508), 0.036 + o, 0.036 + o), 0.04); d = su(d, cap(P, (0, 0.02, 1.52), (0, 0.016, 1.585), 0.078 + o, 0.058 + o), 0.04)
        d = su(d, ell(P, (0, 0.004, 1.19), (0.106 + o, 0.080 + o, 0.15 + o)), 0.06); return su(d, ell(P, (0, 0.010, 1.02), (0.154 + o, 0.118 + o, 0.12 + o)), 0.06)
    def roupa(tr, o=.003, mangas=1, ra=(.060, .050, .043), barra=0, abre=0.0, gola=1.60, fl=.055, corte=None, punho=0):
        """barra = altura da barra da saia (0 = termina no quadril) · mangas: 0 sem · 1 longas · abre = fenda na frente"""
        def f(P, so=False):
            A = P.copy(); A[..., 0] = np.abs(A[..., 0]); z = P[..., 2]; th = np.arctan2(P[..., 1], P[..., 0]); d = tr(P, o)
            if barra:
                q = sst(1.03, barra, z); r = 0.166 + fl * q + .010 * q * np.sin(th * 9 + .9 * np.sin(th * 2)); sk = np.maximum(np.maximum((np.sqrt(P[..., 0] ** 2 + (P[..., 1] / .84) ** 2) - r) * .85, z - 1.04), barra - z); d = su(d, sk, .035)
            if mangas and not so:
                arm = su(cap(A, SH, EL, ra[0], ra[1]), cap(A, EL, (WR[0] - .004, WR[1], WR[2] + .02), ra[1] + .002, ra[2]), .015); ax = (A - EL) @ nz(WR - SH); arm = np.maximum(arm, (A - (EL + (WR - EL) * punho)) @ nz(WR - EL)) if punho else arm; d = su(d, arm + .0045 * np.sin(ax * 135 + 5 * P[..., 1] / .05) * np.exp(-(ax / .10) ** 2), .028)
            d = d + .0032 * wob(P, 17) + .004 * np.sin(z * 95 + th * 2) * np.exp(-((z - 1.135) / .045) ** 2)
            if abre: d = np.maximum(d, -np.maximum(np.maximum(np.abs(P[..., 0]) - .006 - abre * np.clip(.975 - z, 0, 1), z - .975), P[..., 1] + .02))
            if corte is not None: d = np.maximum(d, corte(P))
            return np.maximum(np.maximum(d, z - gola), (barra or .97) - z)
        f.tr = lambda P: f(P, True); return f
    def tronco(part, role, f, tris=4600, lo=(-.39, -.24, .74), hi=(.39, .26, 1.63), vox=.0095, w=w_top): V, F = sculpt(f, lo, hi, vox, tris); put(part, role, V, F, w)
    def cintura(part, f, z=1.085, w=.026, role='couro', borda=None): tira(part, role, f, [(i / 24 * TAU, z) for i in range(25)], w, .010, .001, 49, HIP, borda, True)
    def manga(part, role, borda, r=(.050, .070, .077, .082), t=(-.12, .62), n=18):       # manga curta por cima
        lado(part, role, *cano(SH, EL, r, n, t[0], t[1]), w_top); p = SH + (EL - SH) * t[1]; lado(part, borda, *anel(p, EL - SH, r[-1], .0052, 18), w_top)
    def luva(part, role, dedos=True):
        f0 = k.f_hand; f = (lambda P: np.maximum(f0(P) - .0055, P[..., 2] - 1.05)) if dedos else (lambda P: np.maximum(np.maximum(f0(P) - .0055, P[..., 2] - 1.05), .924 - P[..., 2]))
        V, F = sculpt(f, (.26, -.11, .84), (.375, .045, 1.07), .0042, 900); lado(part, role, V, F, w_hand)
    def braco(part, role, t0=.30, t1=1.02, r=(.060, .058, .051), wf=None): lado(part, role, *cano(EL, WR, r, 18, t0, t1), lambda v: (('fore.L' if v[0] > 0 else 'fore.R'),) * 2 + (0.0,))
    W_F = lambda v: (('fore.L' if v[0] > 0 else 'fore.R'),) * 2 + (0.0,); W_S = lambda v: (('shin.L' if v[0] > 0 else 'shin.R'),) * 2 + (0.0,); W_C = lambda v: (('leg.L' if v[0] > 0 else 'leg.R'),) * 2 + (0.0,)
    W_O = lambda v: ('chest', 'arm.L' if v[0] > 0 else 'arm.R', .25 + .6 * s1(.14, .25, abs(v[0])))
    def eixob(t): return EL + (WR - EL) * t
    def aro_b(part, role, t, r, rt=.0045): lado(part, role, *anel(eixob(t), WR - EL, r, rt), W_F)
    def bota(part, role, topo=.455, o=.0, tris=1700, biqueira=None, sola='forro', salto=.012):
        fb, fl = k.f_boot, k.f_leg
        def f(P):
            z = P[..., 2]; d = fb(P) - o
            if topo > .455: d = np.minimum(d, np.maximum(np.maximum(su(fl(P), cap(P, KNEE, (.112, .016, .25), .064, .050), .03) - .009 - o, .40 - z), z - topo))
            return d
        V, F = sculpt(f, (.0, -.20, 0.0), (.22, .14, topo + .03), .0088, tris); lado(part, role, V, F, w_leg)
        V, F = sculpt(lambda P: k.f_sole(P) - .001, (.04, -.19, -.01), (.19, .1, .05), .0075, 300); lado(part, sola, V, F, w_leg)
        lado(part, sola, *([(x * .046 + .113, y * .040 + .030, z * salto + .002) for (x, y, z) in ((-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0), (-1, -1, 2), (1, -1, 2), (1, 1, 2), (-1, 1, 2))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]), w_leg, True, False)
        if biqueira:
            V, F = sculpt(lambda P: np.maximum(np.maximum(fb(P) - o - .0045, P[..., 1] + .098 + .5 * np.abs(P[..., 0] - .118)), .018 - P[..., 2]), (.05, -.20, 0.0), (.19, -.05, .12), .0065, 420); lado(part, biqueira, V, F, w_leg)
    def fperna(P): return k.f_boot(P)
    LG = lambda z: np.array((np.interp(z, (.1, .53, .98), (.112, .106, .092)), np.interp(z, (.1, .2, .36, .53, .95), (.016, .018, .022, -.002, .004)), z))       # centro da perna
    def aro_p(part, role, z, r, rt=.0055, tilt=0.0): c = LG(z); lado(part, role, *anel(c, (0, tilt, 1), r, rt, 18), w_leg)
    def corr_p(part, role, z, r, h=.012, t=.006, fiv=True):       # correia com fivela na perna
        c = LG(z); g = k.g_lathe([(r, -h), (r + t, -h * .8), (r + t, h * .8), (r, h)], 20, False, False); lado(part, role, [(x + c[0], y + c[1], zz + z) for (x, y, zz) in g[0]], g[1], w_leg)
        if fiv: q = [(-.013, -h * 1.3), (.013, -h * 1.3), (.013, h * 1.3), (-.013, h * 1.3), (-.013, -h * 1.3)]; b = .55; lado(part, 'ouro', *tube([(c[0] + math.sin(b) * (r + t + .001) + math.cos(b) * x, c[1] - math.cos(b) * (r + t + .001) + math.sin(b) * x, z + y) for (x, y) in q], [.0032] * 5, 5), w_leg)
    def calca(part, role, bufa=0.0, o=0.0, tris=1700, zb=.18):
        f0 = k.f_leg; V, F = sculpt(lambda P: np.maximum(f0(P) - o - bufa * np.exp(-((P[..., 2] - .60) / .10) ** 2), zb - P[..., 2]), (-.03, -.15, .18), (.23, .16, 1.08), .0098, tris); lado(part, role, V, F, w_leg)
    def joelho(part, role, tam=1.0, borda='ouro'):       # joelheira em bico, com asa em V por baixo
        c = LG(.53); placa(part, role, (c[0], c[1], .50 + .105 * tam), (c[0], c[1], .50 - .055 * tam), (.12, -1, 0), lambda t: .071 + .010 * math.sin(math.pi * t), lambda t: .06 + 1.02 * math.sin(math.pi * min(1, .12 + t * .80)) ** .8, W_S, borda, 8, 10, .010, .0046, cr=.008)
        placa(part, borda, (c[0], c[1], .492), (c[0], c[1] + .002, .400), (.12, -1, 0), lambda t: .080 - .004 * t, lambda t: 1.35 * (1 - t) ** .7 + .03, W_S, None, 6, 12, .004, esp=.007, cr=.006)
    def manto(part, role, borda, zb=1.36, gap=.35, sx=.285, sy=.170, n=40, rows=9, dob=.03, alto=1.585, w=None):       # capinha de ombros
        V, F = [], []
        for i in range(rows):
            t = i / (rows - 1); q = math.sin(t * math.pi / 2)
            for j in range(n + 1):
                a = lerp(gap, TAU - gap, j / n); f = 1 + dob * t * math.sin(a * 9 + 1); rx, ry = lerp(.080, sx, q ** .9), lerp(.078, sy, q); z = alto - (alto - zb) * (1 - math.cos(t * math.pi / 2)) ** .85 - .012 * t * math.cos(a) + .008 * t * math.sin(a * 9 + 1); V.append((math.sin(a) * rx * f, -math.cos(a) * ry * f + .012, z))
        N = n + 1; F = [(i * N + j, (i + 1) * N + j, (i + 1) * N + j + 1, i * N + j + 1) for i in range(rows - 1) for j in range(n)]
        w = w or (lambda v: ('chest', 'arm.L' if v[0] > 0 else 'arm.R', .62 * s1(.12, .27, abs(v[0])))); dois(part, role, V, F, w)
        e = [V[i * N] for i in range(rows)] + [V[(rows - 1) * N + j] for j in range(1, n + 1)] + [V[i * N + n] for i in range(rows - 2, -1, -1)]; put(part, borda, *tube(e, [.0048] * len(e), 6), w)
        return V
    def saia(part, role, borda, zt=1.075, zb=.22, gap=.40, r0=(.156, .124), r1=(.36, .31), n=48, rows=14, preg=.05, w=None, gapb=None, rb=.0055, off=0.0, pt=0.0, forro=None):       # saia aberta na frente
        V = []; gb = gap if gapb is None else gapb
        for i in range(rows):
            t = i / (rows - 1); g = lerp(gap, gb, t)
            for j in range(n + 1): a = lerp(g, TAU - g, j / n); f = 1 + t * preg * math.sin(a * 11 + math.sin(a * 2)); q = t ** .9; z = lerp(zt, zb, t) - pt * t ** 3 * max(0, math.cos(a)) ** 2 + .01 * t * math.sin(a * 11); V.append((math.sin(a) * (lerp(r0[0], r1[0], q) + off) * f, -math.cos(a) * (lerp(r0[1], r1[1], q) + off) * f + .010 * (1 - t) + .02 * t, z))
        N = n + 1; F = [(i * N + j, (i + 1) * N + j, (i + 1) * N + j + 1, i * N + j + 1) for i in range(rows - 1) for j in range(n)]; w = w or w_skirt(.55)
        put(part, role, V, F, w); put(part, forro or role, [(x * .982, y * .982, z) for (x, y, z) in V], [f[::-1] for f in F], w)
        if borda:
            e = ([V[i * N] for i in range(rows)] if gap > .02 else []) + [V[(rows - 1) * N + j] for j in range(n + 1)] + ([V[i * N + n] for i in range(rows - 2, -1, -1)] if gap > .02 else []); put(part, borda, *tube(e, [rb] * len(e), 6), w)
        return V, N
    def painel(part, role, borda, pts, y0, y1, w, back=False, n=10):       # pano que pende na frente: pts = [(meia largura, z)]
        s = -1 if not back else 1; V = []; M = 7; R_ = len(pts)
        for i, (hw, z) in enumerate(pts):
            t = i / (R_ - 1)
            for j in range(M): u = j / (M - 1) * 2 - 1; V.append((u * hw, s * (lerp(y0, y1, t) - .012 * u * u) + .006 * math.sin(u * 5) * t, z - (.075 * (1 - abs(u)) if i == R_ - 1 else 0)))
        F = [(i * M + j, i * M + j + 1, (i + 1) * M + j + 1, (i + 1) * M + j) for i in range(R_ - 1) for j in range(M - 1)]; F = F if back else [f[::-1] for f in F]; dois(part, role, V, F, w)
        e = [V[i * M] for i in range(R_)] + [V[(R_ - 1) * M + j] for j in range(1, M)] + [V[i * M + M - 1] for i in range(R_ - 2, -1, -1)]; put(part, borda, *tube(e, [.0042] * len(e), 5), w)
    def ombreira(part, role, borda='ouro', n=3, tam=1.0, both=True, sx=1):
        for i in range(n):
            A = np.array((.128 + .034 * i, .012, 1.532 - .024 * i)); B = A + np.array((.088, 0, -.050)) * (1.15 if i == 0 else 1); S = np.array((sx, 1, 1)); r = (.066 + .009 * i) * tam
            placa(part, role, A * S, B * S, (.45 * sx, 0, 1), lambda t: r + .012 * t, lambda t: 1.75 - .25 * t, W_O, borda, 5, 14, .012, .0046, both=both, sc=1.0)
    def capa(part, zb=.27, larg=1.12, Rr=15, Cc=31):
        V = []
        for i in range(Rr):
            q = i / (Rr - 1); z = 1.572 - (1.572 - zb) * q ** .92
            for j in range(Cc):
                t = j / (Cc - 1) * 2 - 1; a = t * lerp(1.75, 1.22, s1(0, .5, q)); rx, ry = lerp(.100, .212, s1(0, .13, q)) + .115 * q * larg, lerp(.096, .176, s1(0, .11, q)) + .14 * q; f_ = 1 + s1(.06, .7, q) * (.075 * math.sin(t * 17 + 1.3 * math.sin(t * 3)) + .030 * math.sin(t * 7 + 1)); V.append((math.sin(a) * rx * f_, math.cos(a) * ry * f_ + .012 + .035 * q, z + (.012 * math.sin(t * 17) - .05 * (1 - abs(t))) * q))
        F = [(i * Cc + j, i * Cc + j + 1, (i + 1) * Cc + j + 1, (i + 1) * Cc + j) for i in range(Rr - 1) for j in range(Cc - 1)]; w = lambda v: ('chest', 'cape', s1(1.53, 1.22, v[2]) * s1(-.02, .09, v[1]))
        put(part, 'cape', V, F, w); put(part, 'cape', [(x * .985, y - .005 if y > 0 else y, z) for (x, y, z) in V], [f[::-1] for f in F], w)
        e = [V[i * Cc] for i in range(1, Rr)] + [V[(Rr - 1) * Cc + j] for j in range(1, Cc)] + [V[i * Cc + Cc - 1] for i in range(Rr - 2, 0, -1)]; put(part, 'ouro', *tube(e, [.0058] * len(e), 5), w)
        for h in (.055,):       # filete paralelo à barra
            i = Rr - 2; e = [tuple(np.array(V[i * Cc + j]) * (1 - h * 0) + np.array((0, .004, 0))) for j in range(1, Cc - 1)]; put(part, 'ouro', *tube(e, [.0030] * len(e), 4), w)
    capa('tr_capa')

    # ================================================================ 1 · Viajante espadachim
    p = 'tr_via'; f = roupa(k.torso, .003, 1, (.058, .056, .045), .800, .21, punho=.42); tronco(p, 'body', f)
    for s in (1, -1): linha(p, 'fio', f, [(.42 * s, 1.52), (.42 * s, 1.34), (.40 * s, 1.14)], .0034); linha(p, 'fio', f, [(.50 * s, 1.05), (.58 * s, .92), (.62 * s, .806)], .0034); linha(p, 'fio', f, [(s * .09, .965), (s * .15, .90), (s * .23, .806)], .0044, .003)
    linha(p, 'fio', f, [(lerp(.23, TAU - .23, i / 28), .806) for i in range(29)], .0052, .002, 57); tira(p, 'forro', f, [(0, 1.55), (0, 1.35), (0, 1.12)], .013, .004, .0)
    for z in (1.18, 1.25): q = pele(f, 0, z, .004); geo(p, 'ouro', sph(8, 6), CH, tuple(q), scale=(.006, .004, .006))
    manga(p, 'body', 'fio'); lado(p, 'forro', *cano(SH, EL, (.079, .080), 18, .60, .74), w_top); lado(p, 'fio', *anel(SH + (EL - SH) * .74, EL - SH, .080, .0036, 18), w_top)
    tira(p, 'couro', f, [(-.95, 1.50), (-.45, 1.42), (.05, 1.33), (.60, 1.23), (.95, 1.16)], .017, .008, .003, borda='fio'); tira(p, 'couro', f, [(.95, 1.50), (.45, 1.42), (-.05, 1.33), (-.60, 1.23), (-.95, 1.16)], .017, .008, .002, borda='fio'); fivela(p, f, .16, 1.365, .020, .018, .014, giro=-.5)
    cintura(p, f, 1.085, .026, borda='fio'); fivela(p, f, 0, 1.085, .030, .026, .015, HIP); tira(p, 'couro', f, [(1.5, 1.06), (.9, 1.035), (.3, 1.02), (-.4, 1.005), (-1.0, .985), (-1.7, .97)], .015, .008, .004); fivela(p, f, -.75, .993, .017, .016, .014, giro=.1)
    lado(p, 'couro', *k.deform_sphere(lambda x, y, z: (.150 + .034 * np.sign(x) * abs(x) ** .5, -.040 + .034 * np.sign(y) * abs(y) ** .6, 1.010 + .044 * np.sign(z) * abs(z) ** .55), 12, 8), HIP)
    braco(p, 'couro', .34, .98, (.056, .055, .049)); [aro_b(p, 'couro', t, r, .007) for (t, r) in ((.34, .056), (.62, .056), (.95, .050))]; [aro_b(p, 'fio', t, r, .003) for (t, r) in ((.40, .0575), (.89, .0525))]
    for t in (.52, .78): q = eixob(t); lado(p, 'ouro', *tube([tuple(q + np.array((x, -.058, y))) for (x, y) in ((-.012, -.012), (.012, -.012), (.012, .012), (-.012, .012), (-.012, -.012))], [.003] * 5, 5), W_F)
    luva(p, 'forro', False)
    # lenço alto de várias voltas
    for i, (z, r, t, inc) in enumerate(((1.520, .150, .034, .30), (1.555, .122, .036, .22), (1.592, .100, .031, .12))):
        n = 28; P = [(math.sin(a) * r * 1.10, -math.cos(a) * r * .98 + .012, z - inc * r * max(0, math.cos(a)) * .9 + .007 * math.sin(a * 5 + i * 2)) for a in (TAU * j / n for j in range(n + 1))]; put(p, 'scarf', *tube(P, [t * (1 + .14 * math.sin(j * .9 + i)) for j in range(n)] + [t * (1 + .14 * math.sin(i))], 9), CH)
        for q in (-.4, .5): put(p, 'scarf', *tube([(x * (1 + .16 * t / r * 1.6), (y - .012) * (1 + .16 * t / r * 1.6) + .012, zz + q * t * 1.1) for (x, y, zz) in P], [t * .34] * (n + 1), 5), CH)
    p = 'pe_via'; calca(p, 'legs', .016, .004); bota(p, 'boots', .455, .003)
    for (z, r, h) in ((.455, .086, .040), ): c = LG(z); g = k.g_lathe([(.070, -h), (r + .008, -h * 1.15), (r + .013, h * .7), (r, h), (.066, h * .8)], 20, False, False); lado(p, 'couro', [(x + c[0], y + c[1], zz + z) for (x, y, zz) in g[0]], g[1], w_leg); aro_p(p, 'fio', z - h * 1.15, r + .009, .0036)
    corr_p(p, 'couro', .335, .072); corr_p(p, 'couro', .245, .064); corr_p(p, 'couro', .165, .058, .015)

    # ================================================================ 2 · Cavaleiro da Aurora
    p = 'tr_cav'; f = roupa(k.torso, .006, 1, (.056, .050, .043), .770, .23, fl=.075); f0 = lambda P: np.maximum(f(P), np.where(np.abs(P[..., 0]) > .205, 1.0, -1.0)); tronco(p, 'body', f0, 4200, (-.27, -.25, .74), (.27, .27, 1.63))
    g = roupa(k.torso, .001, 1, (.058, .052, .044), punho=.35); g0 = lambda P: np.maximum(g(P), .185 - np.abs(P[..., 0])); V, F = sculpt(lambda P: np.maximum(g0(P), -P[..., 0]), (.17, -.12, .98), (.40, .12, 1.60), .0098, 1100); lado(p, 'forro', V, F, w_top)
    manga(p, 'body', 'ouro', (.052, .073, .081, .087), (-.14, .66))
    tira(p, 'pano2', f, [(0, 1.52), (0, 1.35), (0, 1.12)], .009, .005, .0); [linha(p, 'ouro', f, [(.34 * s, 1.50), (.36 * s, 1.32), (.34 * s, 1.13)], .0036) for s in (1, -1)]
    for s in (1, -1): linha(p, 'ouro', f, [(.62 * s, 1.03), (.62 * s, .92), (.60 * s, .80)], .0036); linha(p, 'ouro', f, [(.30 * s, .84), (.42 * s, .87), (.40 * s, .82), (.52 * s, .83), (.50 * s, .87)], .0028)
    P = [pele(f, lerp(.25, TAU - .25, i / 34), .778, .002) for i in range(35)]; pelos(p, P, [(q[0], q[1], -.03) for q in P], .015, .030, 2); [pelos(p, [pele(f, s * lerp(.10, .33, i / 5), lerp(.965, .778, i / 5), .003) for i in range(6)], [(0, -1, 0)] * 6, .009, .018, 2) for s in (1, -1)]
    tira(p, 'couro', f, [(-1.0, 1.50), (-.5, 1.43), (0, 1.35), (.55, 1.26), (1.0, 1.18), (1.5, 1.12)], .020, .008, .003, borda='ouro'); fivela(p, f, -.42, 1.415, .022, .020, .014, giro=-.45)
    cintura(p, f, 1.085, .030, borda='ouro'); q = pele(f, 0, 1.085, .014); geo(p, 'ouro', torus(.034, .0085, 20, 7), HIP, tuple(q), (math.pi / 2, 0, 0)); geo(p, 'forro', sph(14, 8), HIP, tuple(q), scale=(.032, .008, .032)); geo(p, 'ouro', k.g_extrude(k.star2d(4, .028, .010), .008), HIP, tuple(q + (0, -.009, 0)), smooth=False)
    tira(p, 'couro', f, [(-1.5, 1.05), (-.8, 1.03), (-.1, 1.00), (.6, .97), (1.3, .95)], .016, .008, .004); fivela(p, f, .55, .973, .018, .017, .015, giro=-.1)
    # gola de couro preta e pele branca em volta do pescoço
    put(p, 'forro', *tube([(0, .016, 1.545), (0, .014, 1.600), (0, .010, 1.625)], [.086, .074, .072], 22), CH); put(p, 'ouro', *anel((0, .010, 1.625), (0, 0, 1), .072, .004, 22), CH)
    P = [(math.sin(a) * .135, -math.cos(a) * .118 + .020, 1.555 + .030 * (1 - math.cos(a)) * .5 - .055 * max(0, math.cos(a)) ** 3) for a in (lerp(.22, TAU - .22, i / 30) for i in range(31))]; pelos(p, P, [(q[0], q[1], .05) for q in P], .036, .054, 4, CH)
    ombreira(p, 'forro', 'ouro', 3, 1.14, False, -1); placa(p, 'ouro', (-.150, .012, 1.54), (-.235, .012, 1.50), (-.5, -.55, 1), lambda t: .094, lambda t: .34 * math.sin(math.pi * (.15 + t * .8)), W_O, None, 5, 5, .012, both=False)
    braco(p, 'forro', .22, 1.02, (.060, .058, .049)); placa(p, 'ouro', eixob(.20), eixob(.62), (1, -.35, .2), lambda t: .064 + .010 * (1 - t), lambda t: 1.15 * (1 - .75 * t) + .05, W_F, None, 6, 8, .004, cr=.006); placa(p, 'ouro', eixob(.62), eixob(1.0), (1, -.35, .2), lambda t: .062 - .004 * t, lambda t: 1.25 * (1 - .7 * t) + .05, W_F, None, 6, 8, .004, cr=.006)
    [aro_b(p, 'ouro', t, r, .005) for (t, r) in ((.24, .061), (1.0, .051))]; n = 14; c = eixob(.14); ax = nz(WR - EL); a0 = nz(np.cross(ax, (0, 1, .01))); b0 = np.cross(ax, a0); P = [c + (a0 * math.cos(TAU * i / n) + b0 * math.sin(TAU * i / n)) * .060 for i in range(n + 1)]
    for s in (1, -1): S = np.array((s, 1, 1)); pelos(p, [q * S for q in P], [(q - c) * S for q in P], .013, .026, 2, W_F)
    luva(p, 'forro')
    p = 'pe_cav'; calca(p, 'legs', .004, .002); bota(p, 'forro', .455, .003, biqueira='ouro'); joelho(p, 'forro', 1.05)
    placa(p, 'ouro', LG(.235), LG(.120), (.15, -1, 0), lambda t: .068, lambda t: 1.5 * (1 - t) ** .8 + .06, W_S, None, 6, 12, .006, cr=.010); aro_p(p, 'ouro', .238, .066, .006); aro_p(p, 'ouro', .330, .071, .0036); placa(p, 'ouro', (.116, -.03, .10), (.119, -.10, .085), (0, 0, 1), lambda t: .030, lambda t: 1.0, W_S, None, 3, 8, .0, esp=.012)

    # ================================================================ 3 · Maga arcana
    p = 'tr_mag'; f = roupa(torsoF, .003, 1, (.052, .046, .040), punho=.08); tronco(p, 'body', f, 4200, (-.39, -.22, .95), (.39, .22, 1.63))
    c0 = roupa(torsoF, .0065, 0); fc = lambda P: np.maximum(np.maximum(c0(P), P[..., 2] - 1.355 + .16 * np.abs(P[..., 0])), 1.09 - P[..., 2]); tronco(p, 'forro', fc, 1700, (-.20, -.18, 1.07), (.20, .18, 1.38))
    linha(p, 'ouro', c0, [(a, 1.352 - .16 * abs(math.sin(a)) * .15) for a in (lerp(-1.4, 1.4, i / 14) for i in range(15))], .0040, .001, 30)
    for s in (1, -1): linha(p, 'ouro', c0, [(.12 * s, 1.34), (.30 * s, 1.24), (.20 * s, 1.12)], .0030); linha(p, 'ouro', c0, [(.70 * s, 1.33), (.62 * s, 1.22), (.70 * s, 1.12)], .0030); linha(p, 'ouro', f, [(.02 * s, 1.36), (.30 * s, 1.46), (.62 * s, 1.52)], .0034)
    q = pele(c0, 0, 1.30, .004); joia(p, q, (0, -1, .1), .013)
    put(p, 'body', *tube([(0, .018, 1.540), (0, .014, 1.600), (0, .008, 1.632)], [.080, .066, .068], 22), CH); put(p, 'ouro', *anel((0, .008, 1.632), (0, 0, 1), .068, .0038, 22), CH)
    manto(p, 'body', 'ouro', 1.385, .30, .275, .162, alto=1.590); joia(p, (0, -.100, 1.548), (0, -1, .3), .016); [put(p, 'ouro', *tube([(.014 * s, -.100, 1.548), (.040 * s, -.090, 1.560), (.056 * s, -.072, 1.572)], [.0055, .004, .003], 6), CH) for s in (1, -1)]
    lado(p, 'body', *cano(SH, EL, (.056, .070, .084, .098), 18, .05, .95), w_top); lado(p, 'ouro', *anel(SH + (EL - SH) * .95, EL - SH, .098, .0045, 20), w_top); lado(p, 'forro', *cano(EL, WR, (.050, .050, .045), 16, -.06, .60), W_F)
    placa(p, 'prata', eixob(.42), eixob(1.04), (1, -.4, .1), lambda t: .055 - .004 * t + .012 * (1 - t) ** 3, lambda t: 2.7, W_F, 'ouro', 6, 16, 0, .0040); joia(p, eixob(.70) + np.array((.046, -.030, 0)), (1, -.6, .1), .008, W_F)
    joia(p, eixob(.70) * np.array((-1, 1, 1)) + np.array((-.046, -.030, 0)), (-1, -.6, .1), .008, W_F)
    cintura(p, c0, 1.085, .024, borda='ouro'); q = pele(c0, 0, 1.085, .014); joia(p, q, (0, -1, 0), .024, HIP); [placa(p, 'couro', (.118 * s, -.012, 1.115), (.142 * s, -.018, .995), (s, -.55, 0), lambda t: .062, lambda t: .52 * (1 - .15 * t), HIP, 'ouro', 5, 6, .010, .0038, both=False) for s in (1, -1)]
    saia(p, 'body', 'ouro', 1.070, .735, 0.0, (.150, .118), (.200, .172), 48, 7, .04, off=0.0, rb=.004)
    V, N = saia(p, 'body', 'ouro', 1.075, .235, .42, (.157, .126), (.385, .345), 48, 14, .055, gapb=.62, rb=.0065, forro='body'); saia(p, 'pano2', 'ouro', 1.060, .330, .26, (.150, .119), (.300, .270), 40, 9, .04, gapb=.44, rb=.0045, forro='body')
    for s in (0, 1):       # arabescos dourados na barra
        for i in range(5):
            c = [np.array(V[r * N + (j if not s else N - 1 - j)]) for (r, j) in ((12, 2 + i * 4), (11, 3 + i * 4), (11, 5 + i * 4), (12, 5 + i * 4), (12, 3 + i * 4))]; c = suave([q * np.array((1.012, 1.012, 1)) for q in c], 14); put(p, 'ouro', *tube([tuple(q) for q in c], [.0034] * 14, 4), w_skirt(.55))
    for s in (1, -1): painel_x = .075 * s; q = [(painel_x, -.165, 1.03), (painel_x * 1.15, -.205, .86), (painel_x * 1.35, -.245, .68)]; put(p, 'fio', *tube(q, [.010, .010, .010], 6), w_skirt(.5)); joia(p, (painel_x * 1.36, -.256, .655), (0, -1, .2), .015, w_skirt(.5))
    p = 'pe_mag'; calca(p, 'legs', 0, -.006, 1500); bota(p, 'boots', .455, -.002, biqueira='ouro', salto=.016); c = LG(.47)
    placa(p, 'ouro', (c[0], c[1], .545), (c[0], c[1], .375), (.1, -1, 0), lambda t: .069, lambda t: .10 + 1.0 * (1 - t) ** 1.6, W_S, None, 8, 10, .004, cr=.007); lado(p, 'ouro', *anel(LG(.455), (0, 0, 1), .073, .006, 18), W_S); joia(p, (c[0] + .006, c[1] - .080, .485), (.1, -1, 0), .012, W_S); joia(p, (-c[0] - .006, c[1] - .080, .485), (-.1, -1, 0), .012, W_S)
    placa(p, 'ouro', LG(.215), LG(.125), (.1, -1, 0), lambda t: .062, lambda t: .08 + 1.3 * (1 - t) ** 1.2, W_S, None, 6, 10, .005, cr=.008); aro_p(p, 'ouro', .216, .061, .005)
    p = 'tr_magc'; H2 = lambda v: v
    def cab(role, g, w=HD): put(p, role, g[0], g[1], w, True, True)
    for (dx, dz, r, rl) in ((0, 0, .020, 'body'), (.020, .016, .016, 'gema'), (-.006, .026, .015, 'body')):       # flor no cabelo e brincos
        c = np.array((.098 + dx * .3, -.052 - dx, 1.884 + dz)); n = nz((.75, -.6, .25)); t = nz(np.cross((0, 0, 1), n)); up = np.cross(n, t)
        for i in range(5): a = TAU * i / 5; d = t * math.cos(a) + up * math.sin(a); e = -t * math.sin(a) + up * math.cos(a); V = [c + n * .003, c + d * r * .55 + e * r * .42 + n * .006, c + d * r * 1.1 + n * .002, c + d * r * .55 - e * r * .42 + n * .006]; put(p, rl, [tuple(q) for q in V], [(0, 1, 2, 3), (3, 2, 1, 0)], HD, False, True)
        put(p, 'ouro', [tuple(np.array(q) * .005 + c + n * .006) for q in sph(6, 4)[0]], sph(6, 4)[1], HD, True, True)
    for q in ('tr_magc', 'tr_guac', 'tr_arqc'):
        p = q
        for s in (1, -1): cab('ouro', tube([(.112 * s, -.004, 1.752), (.114 * s, -.004, 1.735)], [.0024, .0024], 5)); V, F = sph(8, 6); put(p, 'gema' if q != 'tr_magc' else 'ouro', [(x * .0062 + .114 * s, y * .0062 - .004, z * .013 + 1.722) for (x, y, z) in V], F, HD, False, True)

    # ================================================================ 4 · Guardiã lanceira
    p = 'tr_gua'; f = roupa(torsoF, .001, 1, (.054, .049, .043), punho=.20); tronco(p, 'forro', f, 3400, (-.39, -.22, .95), (.39, .22, 1.63))
    pl = lambda P: torsoF(P, .015); A_ = lambda P: np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    fp = lambda P: np.maximum(np.maximum(np.maximum(pl(P), 1.292 - .05 * np.exp(-(P[..., 0] / .05) ** 2) + .25 * np.maximum(0, np.abs(P[..., 0]) - .07) - P[..., 2]), P[..., 2] - 1.525), -ell(A_(P), (.215, .012, 1.47), (.070, .16, .092))); fp2 = lambda P: ss(fp(P), ell(P, (0, -.05, 1.565), (.075, .11, .075)), .006); tronco(p, 'armor', fp2, 2600, (-.21, -.18, 1.21), (.21, .18, 1.56), .0085, CH)
    linha(p, 'ouro', pl, [(a, 1.298 - .05 * math.exp(-(math.sin(a) * .13 / .05) ** 2) + .25 * max(0, abs(math.sin(a)) * .145 - .07)) for a in (lerp(-math.pi, math.pi, i / 32) for i in range(33))], .0058, .0, 65, CH); linha(p, 'ouro', pl, [(-.55, 1.512), (-.28, 1.476), (0, 1.452), (.28, 1.476), (.55, 1.512)], .0050, .001, 0, CH)
    for s in (1, -1): linha(p, 'ouro', pl, [(.06 * s, 1.44), (.36 * s, 1.47), (.66 * s, 1.43), (.70 * s, 1.36)], .0036, .001, 0, CH)
    ab = lambda P: np.maximum(np.maximum(torsoF(P, .009), np.abs(P[..., 0]) - .052 - .10 * np.abs(P[..., 2] - 1.20)), np.maximum(1.09 - P[..., 2], P[..., 1])); V, F = sculpt(ab, (-.10, -.15, 1.08), (.10, .01, 1.32), .0075, 700); put(p, 'armor', V, F, w_top); [linha(p, 'ouro', lambda P: torsoF(P, .009), [(.62 * s, 1.29), (.50 * s, 1.20), (.56 * s, 1.11)], .0042) for s in (1, -1)]
    put(p, 'body', *tube([(0, .018, 1.530), (0, .014, 1.585)], [.092, .074], 22), CH); put(p, 'armor', *tube([(0, .014, 1.575), (0, .006, 1.632)], [.074, .078], 22), CH); [put(p, 'ouro', *anel((0, y, z), (0, 0, 1), r, .0045, 22), CH) for (y, z, r) in ((.006, 1.632, .078), (.014, 1.577, .076))]; joia(p, (0, -.098, 1.545), (0, -1, .4), .016)
    ombreira(p, 'armor', 'ouro', 3, 1.16); lado(p, 'body', *cano(SH, EL, (.062, .066, .060), 16, .10, .80), w_top)
    [joia(p, (.205 * s, -.076, 1.535), (s * .5, -.9, .6), .015, W_O, 'ouro') for s in (1, -1)]; placa(p, 'armor', SH + (EL - SH) * .55, SH + (EL - SH) * .98, (1, -.3, .3), lambda t: .064, lambda t: 2.4, w_top, 'ouro', 4, 14, .004)
    placa(p, 'armor', eixob(.06), eixob(.60), (1, -.35, .2), lambda t: .062 + .016 * (1 - t) ** 2, lambda t: 2.6 - .2 * t, W_F, 'ouro', 6, 16, .0, .005); placa(p, 'armor', eixob(.55), eixob(1.06), (1, -.35, .2), lambda t: .060 - .004 * math.sin(math.pi * t) + .010 * t * t, lambda t: 2.7, W_F, 'ouro', 6, 16, .0, .005); luva(p, 'couro')
    cintura(p, f, 1.095, .028, borda='ouro'); q = pele(f, 0, 1.095, .015); joia(p, q, (0, -1, 0), .026, HIP, 'ouro')
    for i in range(3):       # saiote em lâminas, dos lados
        placa(p, 'armor', (.052, .004, 1.075 - .068 * i), (.066, .004, .975 - .072 * i), (1, -.30, 0), lambda t: .115 + .016 * i + .020 * t, lambda t: 1.02 - .06 * i, w_skirt(.55), 'ouro', 4, 12, .004, .0046)
        placa(p, 'armor', (.052, .004, 1.075 - .068 * i), (.066, .010, .985 - .070 * i), (.55, 1, 0), lambda t: .118 + .012 * i + .016 * t, lambda t: .62, w_skirt(.55), 'ouro', 4, 7, .004, .0042)
    painel(p, 'cape', 'ouro', [(.052, 1.075), (.060, .98), (.066, .86), (.074, .72), (.082, .58)], .134, .205, w_skirt(.45)); painel(p, 'cape', 'ouro', [(.052, 1.075), (.070, .90), (.085, .66)], .148, .225, w_skirt(.45), True)
    for s in (1, -1): q = suave([(.012 * s, -.208, .60), (.040 * s, -.206, .64), (.050 * s, -.206, .59), (.028 * s, -.210, .57), (.010 * s, -.212, .54)], 14); put(p, 'ouro', *tube([tuple(x) for x in q], [.0030] * 14, 4), w_skirt(.45))
    p = 'pe_gua'; calca(p, 'forro', 0, 0, 1500); bota(p, 'armor', .455, .004, biqueira='ouro'); joelho(p, 'armor', 1.22)
    c = LG(.36); placa(p, 'armor', (c[0], c[1] - .002, .455), (c[0] + .002, c[1] - .004, .165), (.1, -1, 0), lambda t: .090 - .022 * t ** 1.5, lambda t: 2.2 - .2 * t, W_S, 'ouro', 8, 14, .004, .0048, cr=.010)
    for s in (.55, -.55): placa(p, 'ouro', (c[0], c[1] - .004, .44), (c[0] + .002, c[1] - .004, .20), (.1 + s, -1, 0), lambda t: .0925 - .020 * t ** 1.5, lambda t: .05 + .05 * math.sin(math.pi * t), W_S, None, 6, 2, .004)
    placa(p, 'ouro', LG(.200), LG(.110), (.1, -1, 0), lambda t: .073, lambda t: 1.6 * (1 - t) ** .7 + .08, W_S, None, 6, 12, .006, cr=.010); [placa(p, 'armor', (.115, y, .088 - .012 * i), (.118, y - .040, .074 - .012 * i), (0, 0, 1), lambda t: .040 - .003 * i, lambda t: 1.25, W_S, 'ouro', 3, 8, .0, .0034, esp=.010) for i, y in enumerate((-.022, -.058))]

    # ================================================================ 5 · Arqueira florestal
    p = 'tr_arq'; f = roupa(torsoF, .001, 0); tronco(p, 'couro', f, 3000, (-.22, -.20, .95), (.22, .20, 1.63))
    V, F = sculpt(lambda P: np.maximum(cap(P, SH, EL, .046, .040), cap(P, SH, EL, .2, .2) * 0 + .20 - P[..., 0]), (.18, -.06, 1.20), (.32, .08, 1.56), .009, 420)
    lado(p, 'skin', *cano(SH, EL, (.046, .044, .041), 16, .25, 1.02), w_top); lado(p, 'skin', *cano(EL, WR, (.041, .041, .038), 16, -.04, .5), W_F); manga(p, 'body', 'ouro', (.050, .068, .078, .086), (-.12, .60))
    c0 = lambda P: torsoF(P, .004)
    for s in (1, -1): linha(p, 'ouro', c0, [(.05 * s, 1.40), (.30 * s, 1.47), (.62 * s, 1.52)], .0038); linha(p, 'ouro', c0, [(.62 * s, 1.34), (.52 * s, 1.22), (.56 * s, 1.12)], .0030); tira(p, 'body', c0, [(.02 * s, 1.385), (.26 * s, 1.455), (.58 * s, 1.515)], .013, .005, .0)
    for i in range(6): z = 1.345 - i * .038; [put(p, 'ouro', *tube([tuple(pele(c0, .085 * s, z, .003)), tuple(pele(c0, -.085 * s, z - .026, .004))], [.0024] * 2, 5), w_top) for s in (1, -1)]
    tira(p, 'forro', c0, [(-1.0, 1.50), (-.5, 1.42), (0, 1.33), (.5, 1.25), (1.0, 1.17)], .015, .008, .002); joia(p, pele(c0, -.1, 1.352, .012), (0, -1, 0), .012, CH, 'ouro')
    cintura(p, c0, 1.110, .024, borda='fio'); fivela(p, c0, .22, 1.110, .026, .024, .015, HIP); tira(p, 'couro', c0, [(1.6, 1.055), (.9, 1.040), (.2, 1.015), (-.5, 1.02), (-1.2, 1.045), (-1.9, 1.06)], .017, .009, .012); fivela(p, c0, .55, 1.028, .020, .018, .023, giro=.1)
    lado(p, 'couro', *k.deform_sphere(lambda x, y, z: (.158 + .032 * np.sign(x) * abs(x) ** .5, -.030 + .036 * np.sign(y) * abs(y) ** .6, 1.000 + .042 * np.sign(z) * abs(z) ** .55), 12, 8), HIP)
    saia(p, 'body', 'ouro', 1.085, .800, .32, (.152, .122), (.232, .200), 40, 8, .04, gapb=.80, rb=.0048, pt=-.07)
    manto(p, 'cape', 'ouro', 1.395, .16, .262, .158, alto=1.585, dob=.05); joia(p, (0, -.108, 1.532), (0, -1, .3), .017)
    for i, (z, r, t) in enumerate(((1.555, .112, .030), (1.592, .094, .026))): n = 34; P = [(math.sin(a) * r * 1.08, -math.cos(a) * r + .014, z - .035 * max(0, math.cos(a)) + .006 * math.sin(a * 6 + i)) for a in (TAU * j / n for j in range(n + 1))]; put(p, 'cape', *tube(P, [t] * (n + 1), 8), CH)
    q = [(math.sin(a) * .115, .075 + math.cos(a) * .06, 1.53) for a in ()]
    c = SH + (EL - SH) * .82; lado(p, 'couro', *cano(SH, EL, (.0475, .0475), 14, .76, .90), w_top)
    braco(p, 'couro', .28, 1.0, (.056, .054, .046)); [aro_b(p, 'body', t, r, .007) for (t, r) in ((.28, .056),)]; [aro_b(p, 'fio', t, r, .0036) for (t, r) in ((.33, .057), (.98, .048))]
    for t in (.50, .74): aro_b(p, 'forro', t, .0565 - .006 * t, .006); q = eixob(t); lado(p, 'ouro', *tube([tuple(q + np.array((x, -.057, y))) for (x, y) in ((-.012, -.012), (.012, -.012), (.012, .012), (-.012, .012), (-.012, -.012))], [.003] * 5, 5), W_F)
    luva(p, 'forro', False)
    p = 'pe_arq'; fl = k.f_leg; V, F = sculpt(lambda P: np.maximum(fl(P) - .004, .835 - P[..., 2]), (-.03, -.13, .82), (.21, .14, 1.08), .0098, 700); lado(p, 'forro', V, F, w_leg); V, F = sculpt(lambda P: np.maximum(np.maximum(cap(P, (.080, .004, .95), KNEE, .074, .056), .66 - P[..., 2]), P[..., 2] - .86), (-.02, -.12, .64), (.2, .13, .88), .010, 420); lado(p, 'skin', V, F, w_leg)
    bota(p, 'boots', .735, -.001, 2300, salto=.016); aro_p(p, 'couro', .735, .076, .0085); corr_p(p, 'couro', .665, .076, .013); corr_p(p, 'couro', .335, .070); corr_p(p, 'couro', .195, .060, .013)
    c = LG(.53); placa(p, 'prata', (c[0], c[1], .625), (c[0], c[1], .425), (.15, -1, 0), lambda t: .073 + .006 * math.sin(math.pi * t), lambda t: .05 + .95 * math.sin(math.pi * min(1, .08 + t * .86)) ** .9, W_S, 'ouro', 8, 10, .010, .0040, cr=.010); placa(p, 'couro', (c[0], c[1], .435), (c[0], c[1] + .006, .365), (.1, -1, 0), lambda t: .084, lambda t: 2.2 * (1 - .3 * t), W_S, 'fio', 4, 14, .0, .0034)
    p = 'tr_arqc'
    for s in (1, -1):       # folhinhas presas na trança
        for (a, L) in ((.3, .040), (-.5, .034), (1.1, .030)): c = np.array((.112 * s, -.020, 1.872)); d = nz((.25 * s, math.cos(a) * -.7, math.sin(a))); e = nz(np.cross(d, (s, 0, 0))); V = [c, c + d * L * .5 + e * L * .24 + (.006 * s, 0, 0), c + d * L, c + d * L * .5 - e * L * .24 + (.006 * s, 0, 0)]; put(p, 'cape', [tuple(q) for q in V], [(0, 1, 2, 3), (3, 2, 1, 0)], HD, False, True)

    # ================================================================ cabelos em mechas largas
    SC, SR, scalp = k.SC, k.SR, k.scalp; WL = lambda v: ('head', 'chest', s1(1.60, 1.38, v[2]))
    def mecha(part, d, L, w, g0, g1, n=8, folga=1.05, esp=.36, solta=0.0, onda=0.0, wf=HD, fora=1.0, ini=.62, pw=1.7):
        """mecha: sai do couro em d na direção g0 e termina em g1; larga no meio, ponta fina; folga = distância do crânio"""
        d = nz(d); p = scalp(d, 1.0); g0, g1 = nz(g0), nz(g1); P = [p.copy()]; fz = U(0, 6)
        for i in range(1, n):
            t = i / (n - 1); g = nz(g0 * (1 - t) + g1 * t); p = p + g * L / (n - 1) + np.array((math.cos(t * 9 + fz), 0, 0)) * onda * L / n; q = (p - SC) / SR; r = np.linalg.norm(q); mn = lerp(folga, folga + solta, t)
            if p[2] > 1.725 and r < mn: p = SC + q / r * mn * SR
            if p[2] <= 1.725:       # abaixo da nuca: contorna pescoço, ombros e costas
                y = p[1] - .02; ry = lerp(.085, .165, s1(1.66, 1.50, p[2])) * fora; rx = lerp(.095, .150, s1(1.66, 1.50, p[2])) * fora; rr = math.hypot(p[0] / rx, y / ry)
                if rr < 1: p = np.array((p[0] / max(rr, .35), .02 + y / max(rr, .35), p[2]))
            P.append(p.copy())
        V, F = [], []; SEC = ((-1, -.10), (-.62, .55), (0, 1.0), (.62, .55), (1, -.10), (0, -.42))
        for i, q in enumerate(P):
            t = i / (n - 1); r = w * (ini + (1 - ini) * math.sin(min(1, t / .42) * math.pi / 2)) * max(.02, 1 - t ** pw * 1.0) ** .8 if t > 0 else w * ini; tg = nz(P[min(n - 1, i + 1)] - P[max(0, i - 1)]); nn = (q - SC) / SR ** 2
            if q[2] < 1.74: nn = np.array((q[0], q[1] - .02, .0))
            nn = nz(nn - tg * (nn @ tg)); b = np.cross(tg, nn)
            for (u, h) in SEC: V.append(tuple(q + b * u * r + nn * (h * r * esp - u * u * r * r / .22)))
        S = len(SEC); V.append(tuple(P[-1] + nz(P[-1] - P[-2]) * w * .25))
        for i in range(n - 1):
            for s in range(S): a, b = i * S + s, i * S + (s + 1) % S; F.append((a, b, b + S, a + S))
        F += [((n - 1) * S + s, (n - 1) * S + (s + 1) % S, n * S) for s in range(S)]; put(part, 'hair', V, F, wf, True, True)
    def limpa(*ps):
        for q in ps: m.parts.pop(q, None)
    dv = lambda az, el: np.array((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))       # az 0 = testa, el 90° = topo
    def franja(part, L=.105, lado_=1, meio=0.0, w=.024, n=7, abre=.30, el=.92, amp=.95, solta=.05):
        for i in range(n):
            u = i / (n - 1) * 2 - 1; s = 1 if u >= meio else -1; e = abs(u - meio); d = dv(u * amp, el - .12 * abs(u)); mecha(part, d, 1.42 * L * (.86 + .45 * e) * U(.92, 1.08), w * 1.25 * U(.9, 1.1), (u * .5 + s * abre * .5, -.75, -.1), (s * abre * (1 - e * .9) + lado_ * .06, .10 + .25 * e, -1), 9, 1.09, solta=solta + U(0, .03), pw=2.2)
    # curto e repicado (Viajante)
    limpa('hair0', 'hair1', 'hair2', 'hair2x'); k.capm('hair0', 1.04)
    for (el, c, L, w, so) in ((1.32, 6, .135, .050, .10), (.95, 10, .140, .049, .13), (.52, 11, .120, .044, .15), (.10, 11, .095, .037, .14), (-.22, 9, .070, .031, .10)):
        for i in range(c):
            a = TAU * (i + .5 * (c % 2)) / c + U(-.12, .12); fz = math.cos(a)
            if fz > .45 and el < 1.2: continue
            if fz > .02 and el < .3: continue
            mecha('hair0', dv(a, el), L * U(.88, 1.15), w * U(.9, 1.1), (math.sin(a) * .8, -math.cos(a) * .8, -.15), (math.sin(a) * .62 + U(-.35, .35), -math.cos(a) * .55 + .08, -.85 + U(-.2, .25)), 8, 1.09, .40, solta=so, pw=2.1)
    franja('hair0', .100, 1, .18, .024, 7, .34); [mecha('hair0', dv(U(-2, 2), 1.45), .070, .012, (U(-.5, .5), .1, 1), (U(-1, 1), .4, .2), 6, 1.04, solta=.5) for _ in range(3)]
    for s in (1, -1): mecha('hair0', dv(1.22 * s, .42), .125, .026, (s * .2, -.10, -1), (s * .12, -.18, -1), 7, 1.05, solta=.06); mecha('hair0', dv(1.5 * s, .40), .110, .030, (s * .3, .1, -1), (s * .45, .25, -.8), 7, 1.07, solta=.14)
    # espetado (Cavaleiro): pontas grandes que sobem e abrem para trás
    k.capm('hair1', 1.04)
    for (el, c, L, w, up) in ((1.35, 5, .150, .048, 1.0), (1.0, 9, .155, .052, .72), (.62, 11, .150, .050, .36), (.24, 11, .125, .044, .0), (-.06, 10, .095, .036, -.45), (-.32, 8, .070, .030, -.8)):
        for i in range(c):
            a = TAU * (i + .5 * (c % 2)) / c + U(-.10, .10); fz = math.cos(a)
            if fz > .40 and el < 1.2: continue
            if fz > -.05 and el < .4: continue
            mecha('hair1', dv(a, el), L * U(.85, 1.18), w * U(.9, 1.1), (math.sin(a) * .8, -math.cos(a) * .7 + .15, up * .9 + .2), (math.sin(a) + U(-.25, .25), -math.cos(a) * .75 + .25, up * .55 - .28 + U(-.2, .2)), 8, 1.07, .42, solta=.40, pw=1.9)
    for (el, c) in ((.30, 7), (.0, 7)):       # nuca
        for i in range(c): a = math.pi + lerp(-1.15, 1.15, i / (c - 1)) + U(-.08, .08); mecha('hair1', dv(a, el), U(.120, .145), .040, (math.sin(a) * .7, .6, -.3), (math.sin(a) * .5, .45, -1), 8, 1.10, .42, solta=.16, pw=2)
    franja('hair1', .115, 1, -.05, .025, 6, .55, 1.02, .85, .10)
    for s in (1, -1): mecha('hair1', dv(.78 * s, .85), .120, .028, (s * .8, -.4, .5), (s * .9, -.1, -.5), 8, 1.07, solta=.35); mecha('hair1', dv(1.18 * s, .45), .125, .026, (s * .2, -.1, -1), (s * .15, -.1, -1), 7, 1.05, solta=.05); mecha('hair1', dv(1.45 * s, .45), .115, .036, (s, 0, -.2), (s * .9, .3, -.45), 7, 1.06, solta=.35); mecha('hair1', dv(.25 * s, 1.15), .130, .030, (s * .3, -.4, 1), (s * .8, -.1, .5), 7, 1.05, solta=.5)
    # longo e ondulado (Maga)
    k.capm('hair2', 1.05)
    for (el, c, L) in ((1.35, 7, .20), (.85, 13, .19), (.40, 14, .16)):
        for i in range(c):
            a = TAU * i / c + U(-.06, .06)
            if math.cos(a) > .40: continue
            mecha('hair2', dv(a, el), L * U(.9, 1.1), .046, (math.sin(a), -math.cos(a) + .1, -.2), (math.sin(a) * .1, .05, -1), 8, 1.08, solta=.06, pw=3)
    for r in range(2):
        for i in range(9 - r): a = lerp(1.75, TAU - 1.75, (i + .5 * r) / 8); mecha('hair2x', dv(a, .10 + .30 * r), U(.52, .62) - .05 * r, .060, (math.sin(a) * .2, .1, -1), (math.sin(a) * .22 + U(-.12, .12), .10, -1), 15, 1.10 + .05 * r, .34, .05, .22, WL, 1.10 + .10 * r, .8, 3.2)
    for s in (1, -1):
        for (a, el, L, w) in ((1.05, .75, .40, .037), (1.30, .55, .47, .041), (1.60, .45, .50, .048)): mecha('hair2x', dv(a * s, el), L * U(.95, 1.05), w, (s * .5, -.15, -1), (s * .10, -.05, -1), 14, 1.09, .36, .05, .20, WL, 1.05, .7, 3)
    franja('hair2', .110, 1, .02, .024, 6, .75, 1.05, .82, .07)
    # tranças altas (Guardiã)
    def rolo(part, pts, r, wf=HD, n=0, nos=True):       # dread: cordão com gomos
        q = suave(pts, n or len(pts) * 5); N = len(q); put(part, 'hair', *tube([tuple(x) for x in q], [r * (1 - .35 * (i / (N - 1)) ** 2) * (1 + (.13 if i % 2 else -.07) * nos) * (1 if i < N - 1 else .3) for i in range(N)], 6), wf, True, True)
    k.capm('hair8', 1.03); NO = np.array((0, .105, 1.968))
    for i in range(19):
        a = TAU * i / 19; el = lerp(.02, .62, max(0, math.cos(a))) ; q0 = dv(a, el); pts = []
        for t in (0, .2, .4, .6, .8, 1): v = nz(q0) * (1 - t) + nz((NO - SC) / SR) * t; pts.append(scalp(nz(v), 1.055 + .05 * math.sin(math.pi * t)))
        rolo('hair8', pts, .0135)
    for i in range(3): rolo('hair8', [NO + np.array((math.sin(a) * .038, -math.cos(a) * .034, .012 * i - .01)) for a in (TAU * j / 10 for j in range(11))], .0135, n=24)
    for i in range(20):
        a = lerp(-1.9, 1.9, i / 19) + U(-.1, .1); L = U(.42, .56); x, y = math.sin(a), math.cos(a) * .8 + .35; b = np.array((x * .025, .110 + y * .02, 1.975)); f_ = U(.85, 1.15)
        rolo('hair8x', [b, b + (x * .055 * f_, y * .050 + .02, .030), b + (x * .100 * f_, y * .085 + .03, -.045), b + (x * .115 * f_, y * .075 + .035, -.16), b + (x * .115 * f_, y * .062 + .045, -.30), b + (x * .105 * f_, y * .06 + .055, -L)], U(.0115, .0145), WL, 26)
        if i % 4 == 1: c = b + (x * .115 * f_, y * .064 + .045, -.28); put('hair8x', 'ouro', *anel(c, (0, 0, 1), .0135, .004, 8), WL, True, True)
    for s in (1, -1):
        rolo('hair8', [scalp(dv(.42 * s, .80), 1.05), scalp(dv(.72 * s, .52), 1.13), scalp(dv(1.0 * s, .15), 1.13), (.122 * s, -.045, 1.755), (.118 * s, -.050, 1.690)], .0105); rolo('hair8', [scalp(dv(.80 * s, .75), 1.05), scalp(dv(1.1 * s, .40), 1.13), (.128 * s, -.018, 1.80), (.126 * s, -.020, 1.70), (.120 * s, -.030, 1.640)], .0110)
    # trança em coroa e trança solta (Arqueira)
    def tranca(part, pts, r, voltas, wf=HD, fim=.55, n=60):
        q = suave(pts, n); C3 = np.array((0, .02, 0))
        for s in range(3):
            P = []
            for i, x in enumerate(q):
                t = i / (n - 1); tg = nz(q[min(n - 1, i + 1)] - q[max(0, i - 1)]); o = x - SC if x[2] > 1.70 else np.array((x[0], x[1] - .02, 0)); o = nz(o - tg * (o @ tg)); b = np.cross(tg, o); a = TAU * (t * voltas + s / 3); rr = r * lerp(1, fim, t); P.append(tuple(x + b * math.cos(a) * rr * .80 + o * math.sin(2 * a) * rr * .38))
            put(part, 'hair', *tube(P, [r * .62 * lerp(1, fim, i / (n - 1)) for i in range(n)], 6), wf, True, True)
    k.capm('hair9', 1.045)
    for (el, c) in ((1.30, 7), (.80, 13), (.35, 13), (-.02, 9)):
        for i in range(c):
            a = TAU * i / c; T = np.array((.05, .135, 1.735)); s0 = scalp(dv(a, el))
            if math.cos(a) > .35 or (math.cos(a) > -.1 and el < .2): continue
            mecha('hair9', dv(a, el), np.linalg.norm(T - s0) * .95 + .02, .036, nz(T - s0) + np.array((0, .5, .1)), T - s0, 8, 1.06, .34, .02, pw=4)
    tranca('hair9', [scalp(dv(a, .62 + .10 * math.cos(a)), 1.12) for a in (lerp(-2.7, 2.7, i / 14) for i in range(15))], .017, 9, fim=1, n=120)
    franja('hair9', .115, 1, -.10, .023, 7, .60, .98, .90, .06)
    for s in (1, -1): mecha('hair9', dv(1.08 * s, .55), .215, .020, (s * .5, -.2, -1), (-s * .02, -.12, -1), 11, 1.08, solta=.03, onda=.10, pw=2.4); mecha('hair9', dv(1.32 * s, .40), .160, .017, (s * .3, -.1, -1), (s * .10, -.02, -1), 9, 1.08, solta=.04, onda=.10)
    tranca('hair9x', [(.045, .135, 1.745), (.105, .100, 1.690), (.142, .010, 1.625), (.140, -.085, 1.560), (.118, -.150, 1.480), (.105, -.172, 1.390), (.100, -.170, 1.300)], .026, 7, WL, .62, 84); put('hair9x', 'couro', *anel((.100, -.170, 1.300), (0, 0, 1), .016, .006, 10), WL, True, True)
    for i in range(5): a = TAU * i / 5; put('hair9x', 'hair', *tube([(.100, -.170, 1.300), (.100 + .014 * math.cos(a), -.170 + .012 * math.sin(a), 1.270), (.100 + .010 * math.cos(a + 1), -.170 + .010 * math.sin(a + 1), 1.215)], [.010, .010, .001], 5), WL, True, True)
