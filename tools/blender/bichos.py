# Moradores-bicho: cabeça e cauda esculpidas para o esqueleto do herói (src/38-bichos.js junta tudo às roupas do jogo).
# Cada bicho vira um modelo 'bicho_<nome>' com as partes bi_<nome> (cabeça e pescoço) e ca_<nome> (cauda).
from escultura import *
from human import SH, EL, WR, HIPJ, KNEE, mir

PAPEIS = dict(bp1='#d8743a', bp2='#fff2e0', bp3='#3a2620', borelha='#e8a08c', bbico='#e8a030', bchifre='#a07a52', olho='#fbf7ee', iris='#6a4a24', pupila='#0c0a10', brilho='#ffffff', nariz='#241a1c', boca='#3c1a1a')
CZ = 1.805


def novo(n):
    m = Model('bicho_' + n, PAPEIS); b = m.bone
    b('root', None, (0, 0, 0)); b('hips', 'root', (0, 0, 1.02)); b('chest', 'hips', (0, 0, 1.19)); b('head', 'chest', (0, 0.015, 1.60))
    for s, sx in (('L', 1), ('R', -1)):
        b('arm.' + s, 'chest', mir(SH, sx)); b('fore.' + s, 'arm.' + s, mir(EL, sx)); b('hand.' + s, 'fore.' + s, mir(WR, sx)); b('leg.' + s, 'hips', mir(HIPJ, sx)); b('shin.' + s, 'leg.' + s, mir(KNEE, sx))
    b('cape', 'chest', (0, 0.11, 1.55)); b('cauda', 'hips', (0, 0.10, 1.03)); return m


def cranio(e, r=(.160, .148, .142), pesc=.060, papo='bp2'):
    e.E('bp1', 'head', (0, 0, CZ), r); e.C('bp1', 'chest', (0, .020, 1.50), (0, .012, 1.70), pesc * 1.15, pesc, .05)
    if papo: e.RF(papo, lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) - pesc * .8, P[..., 1] + pesc * .30), P[..., 2] - 1.69))
def focinho(e, w, l, h, z, role='bp2', y=-.105, bo=1.0, k=.035):   # focinho com queixo e bochechas
    e.E(role, 'head', (0, y - l * .5, z), (w, l * .5 + .045, h), k); e.E(role, 'head', (w * .52, y - l * .42, z - h * .22), (w * .62 * bo, l * .4 + .035, h * .72), .02, mi=1); e.E(role, 'head', (0, y - l * .30, z - h * .80), (w * .60, l * .35 + .03, h * .42), .02)
def orelha(e, a, b, ra, rb, ch=.42, inn=.62, role='bp1', dentro='borelha', meio=None):   # orelha achatada com concha
    pts = [a, meio, b] if meio else [a, b]; rs = [ra, (ra + rb) * .62, rb] if meio else [ra, rb]; sc = (1, ch, 1)
    e.T(role, 'head', pts, rs, .022, 1, sc)
    def f(P):
        A = P.copy(); A[..., 0] = np.abs(A[..., 0]); d = np.min([cap(A, pts[i], pts[i + 1], rs[i] * inn, rs[i + 1] * inn, (1, 30, 1)) for i in range(len(pts) - 1)], 0)
        t = np.clip((A[..., 2] - a[2]) / (b[2] - a[2] + 1e-6), 0, 1); return np.maximum(d, A[..., 1] - (a[1] + (b[1] - a[1]) * t) + .004)
    e.RF(dentro, f); e.D(lambda P: .011 * sst(.004, -.016, f(P)))
def redonda(e, c, r, dentro='borelha', role='bp1'):
    e.E(role, 'head', c, (r, r * .42, r), .02, mi=1); f = lambda P: np.maximum(ell(P * V3(1, 0, 1) + V3(0, c[1], 0), c, (r * .62,) * 3), P[..., 1] - c[1] + .004)
    g = lambda P: np.minimum(f(P), f(P * V3(-1, 1, 1))); e.RF(dentro, g); e.D(lambda P: .010 * sst(.004, -.016, g(P)))
def olhos(m, e, x, z, r, az=.30, up=60, lo=58, roll=0., pup='r', ir=.98, sink=.42, lid='bp1', part=None, cil='bp3'):
    c = (x, e.fy(x, z) + r * sink, z); M = Euler((0, 0, az)).to_matrix(); A = lambda role, g, rot=(0, 0, az), s=r: m.add(part, role, 'head', g, loc=c, rot=rot, scale=s, mirror=True)
    A('olho', g_sphere(16, 10)); A('iris', calota(1.025, ir, ir, 16)); a = ir * .60; A('pupila', calota(1.045, *((a, a) if pup == 'r' else (a * .45, ir * .90)), 14))
    for (u, w, q) in ((-.36, .40, .20), (.30, -.36, .11)):
        d = M @ Vector((u, -math.sqrt(1 - u * u - w * w), w)); bola(m, 'brilho', 'head', tuple(c[i] + d[i] * r * 1.0 for i in range(3)), r * q, part, 1, 8, 5)
    Q = tuple((M @ Euler((0, roll, 0)).to_matrix()).to_euler())
    A(lid, palp(1.13, 165, up, 14), Q); A(lid, palp(1.11, -165, -lo, 14), Q); A(cil, palp(1.155, up + 13, up - 2, 14, 2), Q)
def nariz(m, e, z, r=(.024, .016, .017), part=None, role='nariz'): y = e.fy(0, z); bola(m, role, 'head', (0, y + r[1] * .25, z), r, part, 0, 12, 8); bola(m, 'brilho', 'head', (-r[0] * .35, y - r[1] * .55, z + r[2] * .55), r[2] * .20, part, 0, 6, 4)
def sorriso(e, z, w, h=.012, zn=None):   # boca em "w": risca do nariz e dois arcos
    f = lambda x: z + h * (abs(x) / w) ** 1.6 + h * .55 * max(0, 1 - abs(x) / (w * .38)) ** 1.4; P = [w * (k / 9 - 1) for k in range(19)]; pt = 'bi_' + e.m.name[6:]
    tubo(e.m, 'boca', 'head', [(x, e.fy(x, f(x)) + .0004, f(x)) for x in P], [.0027 * (.35 + .65 * (1 - (abs(x) / w) ** 3)) for x in P], 6, pt)
    if zn: Z = [f(0) + (zn - f(0)) * k / 4 for k in range(5)]; tubo(e.m, 'boca', 'head', [(0, e.fy(0, q) + .0004, q) for q in Z], .0020, 5, pt)
def bigode(m, e, z, part, n=3, L=.11, x=.050, cor='bp2'):
    for i in range(n): a = (i - (n - 1) / 2) * .24; y = e.fy(x, z - i * .010); tubo(m, cor, 'head', [(x, y, z - i * .010), (x + L * .5, y + .004, z - i * .010 - a * L * .35 + .004), (x + L, y + .030, z - i * .010 - a * L * .9 - .006)], [.0017, .0013, .0005], 4, part, 1)
def bochecha(e, n=34, L=.050, r=.013, role='bp2', z=1.755):   # tufos de pelo nas bochechas
    e.tufo(role, lambda c, q: abs(c[0]) > .098 and abs(c[2] - z) < .050 and -.075 < c[1] < .05, lambda c: (np.sign(c[0]) * .62, .35, -.75), L, r, n, .15)
def topete(e, n=12, L=.055, r=.014, role='bp1'): e.tufo(role, lambda c, q: abs(c[0]) < .042 and c[2] > CZ + .118 and c[1] < .03, lambda c: (c[0] * 6, -.45, .75), L, r, n, .1)
def cauda(m, n, pts, rs, role='bp1', ponta=None, aneis=None, tufo=None, tris=900):
    e = Esc(m); e.T(role, 'cauda', pts, rs, .03); P1 = V3(*pts[-1])
    if ponta: e.RF(ponta[0], lambda P: np.linalg.norm(P - P1, axis=-1) - ponta[1] + .012 * np.sin(P[..., 0] * 90) * np.sin(P[..., 2] * 70 + 1))
    if aneis: e.RF(aneis[0], lambda P: (np.sin(np.linalg.norm(P - V3(*pts[0]), axis=-1) * TAU / aneis[1]) - .15) * -.02)
    if tufo: e.tufo(role, lambda c, q: c[1] > pts[1][1], lambda c: V3(*pts[-1]) - V3(*pts[-2]) + V3(0, 0, .02), tufo[0], tufo[1], tufo[2], .35)
    e.fim(tris, None, 'ca_' + n)
FOFA = [(0, .10, 1.03), (0, .24, .93), (0, .40, .86), (0, .55, .92), (0, .62, 1.05)]


def raposa(m, p, lobo=False):
    e = Esc(m); cranio(e, (.158, .146, .138)); e.E('bp1', 'head', (.075, -.040, 1.765), (.092, .085, .066), .04, mi=1)
    focinho(e, .046 if not lobo else .054, .105 if not lobo else .115, .036 if not lobo else .044, 1.752); e.C('bp1', 'head', (0, -.10, 1.795), (0, -.190, 1.773), .036, .021, .03)
    orelha(e, (.092, .010, 1.905), (.140, .016, 2.075 if not lobo else 2.045), .058, .010, meio=(.118, .010, 1.985)); e.RF('bp3', lambda P: np.maximum(2.025 + (0 if not lobo else -.01) + .006 * np.sin(P[..., 0] * 160) - P[..., 2], -.0 * P[..., 1]))
    e.R('bp2', (.105, -.075, 1.735), (.075, .120, .052), 1, (0, -.35, 0)); e.R('bp2', (.050, -.125, 1.873), (.026, .05, .014), 1, (0, .25, 0))
    if lobo: e.RF('bp3', lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) - .020 - .25 * np.maximum(P[..., 2] - 1.80, 0), 1.800 - P[..., 2]), P[..., 1] - .05))
    olhos(m, e, .066, 1.812, .034, .34, 52 if lobo else 58, 56, -.14 if lobo else -.10, part=p); nariz(m, e, 1.775, part=p); sorriso(e, 1.732, .036, .010, 1.762); bochecha(e, 40, .060); topete(e); e.fim(2900, .0046, p)
    cauda(m, p[3:], FOFA, [.030, .072, .100, .085, .018], ponta=('bp2', .17), tufo=(.07, .022, 46))
def lobo(m, p): raposa(m, p, True)
def urso(m, p):
    e = Esc(m); cranio(e, (.176, .156, .150), .078, None); e.E('bp1', 'head', (.085, -.03, 1.750), (.095, .095, .075), .04, mi=1); focinho(e, .066, .080, .050, 1.752, bo=1.05)
    redonda(e, (.125, .010, 1.930), .056); olhos(m, e, .064, 1.826, .029, .26, 56, 60, .06, part=p); nariz(m, e, 1.785, (.031, .020, .021), p); sorriso(e, 1.732, .044, .011, 1.768)
    e.tufo('bp1', lambda c, q: abs(c[0]) > .11 and abs(c[2] - 1.75) < .06, lambda c: (np.sign(c[0]) * .6, .3, -.8), .042, .014, 34, .15); topete(e, 14, .045); e.fim(2700, .0050, p)
    cauda(m, p[3:], [(0, .13, 1.0), (0, .20, 1.0)], [.045, .045], tris=200)
def coelho(m, p):
    e = Esc(m); cranio(e, (.152, .142, .140)); e.E('bp1', 'head', (.075, -.050, 1.755), (.080, .080, .062), .04, mi=1); focinho(e, .046, .052, .034, 1.756, bo=1.15)
    orelha(e, (.062, .020, 1.915), (.098, .055, 2.265), .034, .020, .50, .60, meio=(.092, .030, 2.095)); olhos(m, e, .072, 1.815, .037, .42, 62, 60, .04, part=p)
    nariz(m, e, 1.778, (.014, .010, .010), p, 'borelha'); sorriso(e, 1.744, .026, .008, 1.772); e.R('borelha', (.103, -.10, 1.752), (.024, .06, .015), 1); bochecha(e, 24, .036, .012); topete(e, 14, .060); e.fim(2700, .0048, p)
    e = Esc(m); e.E('bp2', 'cauda', (0, .185, 1.0), .068); e.tufo('bp2', lambda c, q: c[1] > .15, lambda c: c - V3(0, .185, 1.0), .035, .018, 30, .5); e.fim(260, None, 'ca_' + p[3:])
def coruja(m, p):
    e = Esc(m); cranio(e, (.178, .150, .152), .085, None); e.E('bp2', 'head', (.066, -.085, 1.815), (.088, .072, .094), .02, mi=1)
    e.T('bp1', 'head', [(.030, -.125, 1.865), (.095, -.100, 1.925), (.165, -.045, 2.010)], [.022, .030, .007], .025, 1, (1, .8, 1))
    e.RF('bp3', lambda P: np.maximum(np.abs(ell(P * V3(1, 0, 1), (.066, 0, 1.815), (.092, 1, .098))) - .0045, P[..., 1] + .05)); e.RF('bp3', lambda P: np.maximum(np.abs(ell(P * V3(-1, 0, 1), (.066, 0, 1.815), (.092, 1, .098))) - .0045, P[..., 1] + .05))
    e.RF('bp2', lambda P: np.maximum(.55 - np.sin(P[..., 0] * 105) * np.sin(P[..., 2] * 88 + P[..., 1] * 40), np.maximum(P[..., 1] * -1 - .02, 1.60 - P[..., 2])) * .02)
    olhos(m, e, .068, 1.822, .047, .22, 60, 66, -.12, ir=1.02, part=p); y = e.fy(0, 1.795); m.add(p, 'bbico', 'head', ('tube', {'path': [(0, y + .02, 1.808), (0, y - .030, 1.795), (0, y - .042, 1.765), (0, y - .030, 1.738)], 'radii': [.022, .020, .013, .002], 'seg': 10}))
    e.tufo('bp1', lambda c, q: c[2] < 1.72 and c[2] > 1.62, lambda c: (c[0] * 2, c[1] * 2, -1), .055, .020, 46, .25); e.tufo('bp1', lambda c, q: c[1] > .03 and c[2] > 1.72, lambda c: (c[0] * 2, .4, -1), .050, .020, 40, .2); e.fim(2700, .0050, p)
    penas(m, p, 'bp1', 'bp3', .30)
def penas(m, p, a, b, L):   # cauda de penas em leque
    for i in range(7): t = (i - 3) / 3; m.add('ca_' + p[3:], a if i % 2 else b, 'cauda', pena(L * (1 - .12 * abs(t)), .036), loc=(t * .05, .12, 1.0 - abs(t) * .004), rot=(0, .85, math.pi / 2 - t * .42))
def passaro(m, p):
    e = Esc(m); cranio(e, (.158, .148, .150), .072); e.E('bp1', 'head', (.075, -.035, 1.765), (.085, .090, .075), .04, mi=1); e.R('borelha', (.112, -.09, 1.772), (.028, .06, .021), 1); e.RF('bp3', lambda P: np.maximum(np.maximum(1.900 + .5 * np.abs(P[..., 0]) - P[..., 2], np.abs(P[..., 0]) - .06), P[..., 1] - .10))
    olhos(m, e, .073, 1.822, .036, .42, 64, 62, .04, part=p); y = e.fy(0, 1.790); bk = lambda z, dz, L, r: m.add(p, 'bbico', 'head', ('tube', {'path': [(0, y + .03, z), (0, y - L * .45, z + dz * .3), (0, y - L, z + dz)], 'radii': [r, r * .72, .002], 'seg': 10})); bk(1.793, -.014, .078, .028); bk(1.772, -.002, .056, .020)
    e.tufo('bp3', lambda c, q: abs(c[0]) < .035 and c[2] > CZ + .125 and -.09 < c[1] < .05, lambda c: (c[0] * 4, .55, .8), .105, .018, 11, .1); e.tufo('bp2', lambda c, q: 1.60 < c[2] < 1.70 and c[1] < -.0, lambda c: (c[0] * 2, -.4, -1), .040, .017, 26, .25); e.fim(2500, .0050, p)
    penas(m, p, 'bp1', 'bp3', .34)
def cervo(m, p):
    e = Esc(m); cranio(e, (.138, .140, .134)); e.E('bp1', 'head', (0, -.075, 1.790), (.080, .085, .070), .05); focinho(e, .048, .110, .040, 1.745, k=.045); e.C('bp1', 'head', (0, -.10, 1.795), (0, -.185, 1.768), .042, .026, .035)
    orelha(e, (.110, .015, 1.865), (.255, .030, 1.925), .032, .008, .5, .62, meio=(.185, .015, 1.900)); olhos(m, e, .074, 1.812, .035, .52, 58, 60, -.05, part=p); nariz(m, e, 1.766, (.024, .014, .016), p); sorriso(e, 1.728, .030, .008, 1.754)
    for (q, r) in (([(.050, .010, 1.915), (.085, .035, 2.010), (.135, .040, 2.095), (.135, .015, 2.205)], [.015, .013, .010, .003]), ([(.088, .035, 2.015), (.080, -.010, 2.075), (.082, -.028, 2.125)], [.010, .008, .002]), ([(.130, .040, 2.085), (.180, .035, 2.125), (.205, .020, 2.180)], [.010, .008, .002])): tubo(m, 'bchifre', 'head', q, r, 8, p, 1)
    for (x, y, z, r) in ((.045, -.10, 1.880, .010), (.022, -.10, 1.905, .008), (.075, -.07, 1.890, .008), (.055, .06, 1.915, .011), (.095, .05, 1.875, .010), (.030, .10, 1.885, .011), (.075, .10, 1.83, .010)): e.R('bp2', (x, y, z), (r, .05, r), 1)
    e.R('bp2', (.074, -.10, 1.812), (.050, .06, .047), 1); topete(e, 12, .05); e.fim(2600, .0046, p)
    cauda(m, p[3:], [(0, .12, 1.02), (0, .20, 1.03), (0, .25, 1.08)], [.030, .038, .008], ponta=('bp2', .06), tris=240)
def guaxinim(m, p):
    e = Esc(m); cranio(e, (.166, .146, .138)); e.E('bp1', 'head', (.080, -.035, 1.760), (.090, .085, .066), .04, mi=1); focinho(e, .044, .085, .035, 1.752); redonda(e, (.118, .008, 1.918), .048)
    e.R('bp2', (.055, -.12, 1.862), (.075, .08, .022), 1, (0, .30, 0)); e.R('bp3', (.080, -.11, 1.806), (.076, .10, .040), 1, (0, .38, 0)); e.RF('bp3', lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) - .013, 1.79 - P[..., 2]), P[..., 1] + .02))
    olhos(m, e, .064, 1.812, .031, .32, 58, 58, -.04, lid='bp3', part=p); nariz(m, e, 1.775, part=p); sorriso(e, 1.732, .032, .010, 1.762); bochecha(e, 40, .055); topete(e); e.fim(2900, .0046, p)
    cauda(m, p[3:], FOFA, [.030, .062, .078, .072, .030], aneis=('bp3', .125), tufo=(.05, .020, 36))
def gato(m, p):
    e = Esc(m); cranio(e, (.160, .144, .134)); e.E('bp1', 'head', (.080, -.045, 1.760), (.080, .080, .058), .04, mi=1); focinho(e, .036, .040, .027, 1.752, bo=1.25)
    orelha(e, (.092, .010, 1.895), (.130, .014, 2.035), .054, .009); olhos(m, e, .066, 1.808, .038, .32, 58, 60, -.16, 'v', part=p, cil='bp2'); nariz(m, e, 1.770, (.013, .009, .009), p, 'borelha'); sorriso(e, 1.740, .028, .009, 1.764); bigode(m, e, 1.752, p); bochecha(e, 22, .034, .011, 'bp1'); topete(e, 10, .04); e.fim(2700, .0046, p)
    cauda(m, p[3:], [(0, .11, 1.02), (0, .24, .88), (0, .38, .82), (0, .50, .92), (0, .52, 1.08), (.03, .47, 1.20)], [.026, .027, .027, .027, .026, .018], ponta=('bp2', .06))
def tigre(m, p):
    e = Esc(m); cranio(e, (.170, .150, .144), .070); e.E('bp1', 'head', (.085, -.035, 1.755), (.088, .088, .068), .04, mi=1); focinho(e, .054, .068, .040, 1.752, bo=1.15); redonda(e, (.122, .008, 1.925), .046, 'bp2')
    e.R('bp2', (.066, -.13, 1.860), (.036, .06, .020), 1, (0, .2, 0)); e.R('bp2', (.120, -.07, 1.735), (.060, .10, .042), 1)
    def lis(P):
        x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; w = .35 * np.sin(x * 40 + 1); t = np.where(z > 1.86, np.abs(((z + x * .55 - 1.862) / .030 + w) % 1 - .5) - .20 - np.maximum(x - .075, 0) * 5 * (y < 0), 1.)
        l = np.where((x > .115) & (z > 1.66) & (z <= 1.86), np.abs(((z - y * .25) / .038) % 1 - .5) - .20 + np.maximum(.145 - x, 0) * 5 * (y < 0), 1.); return np.maximum(np.minimum(t, l) * .02, np.where(z < 1.64, .02, -.02))
    e.RF('bp3', lis); olhos(m, e, .066, 1.816, .031, .30, 52, 56, -.16, part=p); nariz(m, e, 1.782, (.023, .013, .015), p, 'borelha'); sorriso(e, 1.734, .040, .011, 1.770); bigode(m, e, 1.750, p, x=.064); bochecha(e, 44, .055, .014); e.fim(3300, .0046, p)
    cauda(m, p[3:], [(0, .11, 1.02), (0, .24, .86), (0, .40, .80), (0, .54, .88), (0, .58, 1.04)], [.030, .031, .031, .032, .030], aneis=('bp3', .10), ponta=('bp3', .06))
def esquilo(m, p):
    e = Esc(m); cranio(e, (.150, .142, .136)); e.E('bp2', 'head', (.075, -.050, 1.745), (.078, .078, .056), .04, mi=1); focinho(e, .038, .052, .030, 1.760, bo=1.1); orelha(e, (.088, .012, 1.905), (.108, .015, 1.990), .040, .014)
    e.R('bp2', (.070, -.11, 1.818), (.053, .06, .050), 1); olhos(m, e, .070, 1.815, .037, .42, 62, 62, .02, part=p); nariz(m, e, 1.780, (.015, .010, .011), p); sorriso(e, 1.744, .024, .008, 1.772); m.add(p, 'olho', 'head', g_sphere(8, 6), loc=(.008, e.fy(0, 1.738) + .004, 1.733), scale=(.0075, .005, .012), mirror=True)
    e.tufo('bp1', lambda c, q: c[2] > 1.975, lambda c: (c[0] * 2, .1, 1), .060, .011, 16, .05); topete(e, 14, .055); e.fim(2600, .0046, p)
    cauda(m, p[3:], [(0, .11, 1.02), (0, .24, .98), (0, .36, 1.10), (0, .38, 1.32), (0, .36, 1.52), (0, .47, 1.62)], [.034, .070, .096, .110, .096, .040], ponta=('bp2', .12), tufo=(.07, .024, 60))
def capivara(m, p):
    e = Esc(m); cranio(e, (.146, .150, .134), .076, None); e.E('bp1', 'head', (0, -.105, 1.772), (.092, .115, .082), .05); e.E('bp1', 'head', (0, -.175, 1.758), (.074, .058, .070), .035); redonda(e, (.105, .040, 1.918), .030)
    e.R('bp3', (0, -.235, 1.785), (.060, .035, .034)); olhos(m, e, .092, 1.838, .025, .75, 40, 58, .02, ir=1.05, part=p); e.R('boca', (.020, -.235, 1.795), (.0075, .03, .0055), 1, (0, .4, 0)); sorriso(e, 1.722, .044, .012, 1.765)
    e.tufo('bp1', lambda c, q: c[2] > 1.86 and c[1] > -.05 or c[1] > .06, lambda c: (c[0], .8, -.25 + .5 * (c[2] > 1.9)), .036, .012, 60, .25); e.fim(2600, .0048, p)
def lontra(m, p):
    e = Esc(m); cranio(e, (.160, .144, .128), .080); e.E('bp2', 'head', (.075, -.055, 1.745), (.082, .080, .058), .04, mi=1); focinho(e, .056, .050, .038, 1.762, bo=1.25); redonda(e, (.142, .020, 1.865), .027)
    olhos(m, e, .068, 1.826, .028, .34, 60, 60, .04, ir=1.08, part=p); nariz(m, e, 1.795, (.028, .016, .018), p); sorriso(e, 1.744, .040, .010, 1.780); bigode(m, e, 1.768, p, 4, .10, .066); topete(e, 12, .045); e.fim(2600, .0048, p)
    cauda(m, p[3:], [(0, .10, 1.00), (0, .22, .82), (0, .34, .66), (0, .50, .58), (0, .66, .60)], [.055, .052, .044, .032, .010])
def porco(m, p):
    e = Esc(m); cranio(e, (.164, .148, .144), .074, None); e.E('bp1', 'head', (.080, -.045, 1.750), (.088, .088, .072), .04, mi=1); e.C('bp2', 'head', (0, -.12, 1.778), (0, -.190, 1.780), .050, .047, .02, sc=(1, 1, .82))
    e.D(lambda P: .05 * np.maximum(-.212 - P[..., 1], 0) / .02); orelha(e, (.092, .000, 1.900), (.165, -.060, 1.945), .046, .012, .45, .6, meio=(.135, -.020, 1.955)); olhos(m, e, .072, 1.830, .032, .34, 60, 60, .06, part=p)
    e.R('boca', (.018, -.225, 1.782), (.0085, .03, .013), 1); sorriso(e, 1.722, .040, .013); e.R('borelha', (.112, -.10, 1.760), (.028, .06, .019), 1); e.fim(2500, .0048, p)
    m.add('ca_' + p[3:], 'bp1', 'cauda', ('tube', {'path': [(.024 * math.cos(t * TAU * 1.6), .13 + .10 * t, 1.01 + .024 * math.sin(t * TAU * 1.6)) for t in [i / 16 for i in range(17)]], 'radii': [.012 * (1 - .5 * i / 16) for i in range(17)], 'seg': 6}))


LISTA = [raposa, urso, coruja, coelho, cervo, guaxinim, gato, passaro, capivara, lontra, porco, tigre, esquilo, lobo]
def todos_bichos():
    def faz(f):
        def g(): m = novo(f.__name__); f(m, 'bi_' + f.__name__); return m
        return g
    return [('bicho_' + f.__name__, faz(f)) for f in LISTA]
