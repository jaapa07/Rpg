# Monstros esculpidos, parte 2: bípedes (mortos-vivos, gigantes, golens, ursos...)
from bipede import *


def caixa(c, h, r=.02, rot=None):   # caixa de cantos arredondados
    c, h = V3(*c), V3(*h); M = np.array(Euler(rot).to_matrix()) if rot else None
    def f(P): q = P - c; q = q @ M if rot else q; d = np.abs(q) - h + r; return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - r
    e = V3(1, 1, 1) * np.linalg.norm(h) if rot else h; return f, c - e, c + e
def Bx(s, role, bone, c, h, r=.02, rot=None, k=.01, mi=0): f, lo, hi = caixa(c, h, r, rot); return s.F(role, bone, f, lo, hi, k, mi)
def segura(mc, dy=0): return (-mc[0] - .004, mc[1] - .012 + dy, mc[2] - .01)
def lamina(m, bone, h, d, L, w, role='steel', cabo='couro2', guarda='gold', curva=0., part='body', th=.007):   # espada na mão: h = punho, d = direção
    d = V3(*d) / np.linalg.norm(d); h = V3(*h); rot = tuple(Vector((0, 0, 1)).rotation_difference(Vector(d)).to_euler()); n = 7; V, F = [], []
    for i in range(n):
        t = i / (n - 1); q = w * (1 - .15 * t) if t < .8 else w * .85 * (1 - (t - .8) / .2) + .001; o = curva * t * t; V += [(0, -q + o, .06 + L * t), (th, o, .06 + L * t), (0, q + o, .06 + L * t), (-th, o, .06 + L * t)]
    for i in range(n - 1):
        for j in range(4): a, b = i * 4 + j, i * 4 + (j + 1) % 4; F.append((a, b, b + 4, a + 4))
    F.append((3, 2, 1, 0)); m.add(part, role, bone, (V, F), loc=tuple(h), rot=rot, smooth=False); tubo(m, cabo, bone, [tuple(h - d * .055), tuple(h + d * .05)], .011, 7, part); bola(m, guarda, bone, tuple(h - d * .065), .018, part, seg=8)
    u = V3(*(Euler(rot).to_matrix() @ Vector((0, 1, 0)))); tubo(m, guarda, bone, [tuple(h + d * .055 - u * w * 2.6), tuple(h + d * .048), tuple(h + d * .055 + u * w * 2.6)], [.007, .011, .007], 6, part)
def tiras(m, bone, z, rx, ry, L, cores, n=10, y0=0., part='body', w=None, irr=.3):   # saiote/barra em tiras
    w = w or TAU * max(rx, ry) / n * .62
    for i in range(n): a = TAU * i / n; l = L * (1 + irr * math.sin(i * 2.7)); m.add(part, cores[i % len(cores)], bone, dois(([(-w, 0, 0), (w, 0, 0), (w * 1.1, -.03, -l * .6), (w * .1, -.045, -l), (-w * 1.1, -.03, -l * .65)], [(0, 4, 3, 2, 1)])), loc=(math.cos(a) * rx, math.sin(a) * ry + y0, z), rot=(0, 0, a + math.pi / 2))


def cranio(s, c, k=1.0, role='bone', bone='head'):   # caveira com órbitas, nariz e dentes
    x, y, z = c; E = lambda dx, dy, dz, r, kk=.02, mi=0: s.E(role, bone, (x + dx * k, y + dy * k, z + dz * k), tuple(q * k for q in r), kk * k, mi=mi)
    E(0, .02, .035, (.108, .128, .105)); E(0, -.070, -.035, (.066, .055, .060), .04); E(.058, -.075, -.018, (.030, .030, .020), .02, 1); E(0, -.095, .040, (.075, .025, .020), .02)
    s.T(role, bone, [(x + .072 * k, y - .01 * k, z - .055 * k), (x + .056 * k, y - .055 * k, z - .125 * k), (x, y - .098 * k, z - .135 * k)], [.018 * k, .020 * k, .022 * k], .015, 1)
    s.X((x + .042 * k, y - .118 * k, z + .008 * k), (.029 * k, .045 * k, .026 * k), .008, (0, .2, 0), 1).X((x, y - .125 * k, z - .038 * k), (.012 * k, .03 * k, .020 * k), .006).X((x, y - .02 * k, z - .10 * k), (.050 * k, .058 * k, .035 * k), .01)
    for q in (1, -1): s.R('boca', (x + q * .042 * k, y - .090 * k, z + .008 * k), (.030 * k, .040 * k, .028 * k))
    s.R('boca', (x, y - .105 * k, z - .038 * k), (.013 * k, .028 * k, .021 * k)); D = []
    for i in range(7): a = (i - 3) * .30; D.append((x + math.sin(a) * .050 * k, y - .070 * k - math.cos(a) * .040 * k, z - .078 * k))
    dentes(s.m, 'dente', bone, D, .022 * k, .0085 * k); dentes(s.m, 'dente', bone, [(p[0] * .97, p[1] + .004 * k, z - .118 * k) for p in D], .017 * k, .0075 * k, True)
    for q in (1, -1): bola(s.m, 'glow', bone, (x + q * .042 * k, y - .085 * k, z + .008 * k), .014 * k, 'eyes', seg=8)
def costelas(m, z0, z1, rx, ry, n=6, y=0., bone='chest'):
    tubo(m, 'bone', bone, [(0, y + ry * .75, z0 - .16), (0, y + ry * .95, (z0 + z1) / 2), (0, y + ry * .55, z1 + .07)], .020, 7); tubo(m, 'bone', bone, [(0, y - ry * .92, z1 - .01), (0, y - ry, (z0 + z1) / 2 + .02)], [.016, .012], 6)
    for i in range(8): z = lerp(z0 - .16, z1 + .07, i / 7); bola(m, 'bone', bone, (0, y + ry * .80 * math.sin(math.pi * (.35 + .4 * i / 7)), z), (.030, .024, .015), seg=7, rings=4)
    for i in range(n):
        t = i / (n - 1); z = lerp(z1, z0, t); k = math.sin(math.pi * (.32 + .45 * t)); ab = 0 if i < n - 2 else .55
        tubo(m, 'bone', bone, [(math.sin(a) * rx * k, y + math.cos(a) * ry * (1 if a < 1.6 else 1.0), z - .055 * math.sin(a * .5) * (1 + t * .4)) for a in [q / 7 * (math.pi - ab) for q in range(8)]], [.011] * 7 + [.008], 6, mi=1)
def ossos(m, ra=.017, rl=.021):   # braços e pernas de osso, mãos e pés
    J = m.J; an = (J['kn'][0], J['kn'][1] + .03, .06)
    def osso(b, p, q, r): p, q = V3(*p), V3(*q); tubo(m, 'bone', b, [tuple(p), tuple(p * .8 + q * .2), tuple(p * .2 + q * .8), tuple(q)], [r * 1.5, r * .8, r * .8, r * 1.4], 7, mi=1); bola(m, 'bone', b, tuple(p), r * 1.75, mi=1, seg=7, rings=5); bola(m, 'bone', b, tuple(q), r * 1.5, mi=1, seg=7, rings=5)
    osso('arm.L', J['arm'], J['el'], ra); [osso('fore.L', V3(*J['el']) + V3(o, 0, 0), V3(*J['wr']) + V3(o, 0, 0), ra * .62) for o in (-.012, .012)]; osso('leg.L', J['leg'], J['kn'], rl); osso('shin.L', J['kn'], an, rl * .9)
    w = V3(*J['wr']); d = w - V3(*J['el']); d /= np.linalg.norm(d)
    for i in range(4): y = (i - 1.5) * .017; a = w + d * .015 + V3(0, y, 0); b = a + d * .045; c = b + d * .02 + V3(-.025, 0, -.005); tubo(m, 'bone', 'fore.L', [tuple(a), tuple(b), tuple(c), tuple(c + V3(-.018, 0, -.014))], [.008, .0075, .0065, .003], 5, mi=1)
    for i in range(4): x = an[0] + (i - 1.5) * .018; tubo(m, 'bone', 'shin.L', [(an[0], an[1], .05), (x * 1.02, an[1] - .06, .028), (x * 1.06, an[1] - .115, .010)], [.013, .010, .004], 5, mi=1)
    bola(m, 'bone', 'shin.L', (an[0], an[1] + .025, .025), (.022, .03, .024), mi=1, seg=7, rings=5); m.mc = tuple(w + d * .06); return m.mc
def bacia(m, z, r=.10): s = Esc(m); s.E('bone', 'hips', (0, 0, z), (r, r * .62, r * .55)).E('bone', 'hips', (r * .72, .012, z + r * .32), (r * .48, r * .40, r * .42), .02, mi=1).X((0, -.02, z + r * .55), (r * .62, r * .62, r * .55), .01).X((r * .42, -.03, z - r * .30), (r * .24, r * .9, r * .22), .008, mi=1).X((0, 0, z - r * .60), (r * .3, r, r * .4), .01); s.fim(500)


def mob_skeleton():
    m = plan_h('mob_skeleton', .72, .92, (0, .005, 1.22), (.155, .01, 1.155), (.205, .025, .90), (.215, -.04, .68), (.075, 0, .70), (.085, -.02, .385)); s = Esc(m); cranio(s, (0, -.01, 1.335), 1.02); s.fim(1500)
    costelas(m, .93, 1.13, .125, .085); bacia(m, .73); mc = ossos(m); tubo(m, 'bone', 'chest', [(.01, -.07, 1.145), (.09, -.045, 1.165), (.155, .01, 1.160)], [.011, .010, .013], 6, mi=1); tubo(m, 'bone', 'chest', [(0, .06, 1.12), (0, .035, 1.20), (0, .01, 1.27)], .019, 7)
    e = Esc(m); e.E('bone', 'chest', (.085, .080, 1.085), (.045, .012, .065), .01, (0, .35, 0), 1); e.fim(220)
    tiras(m, 'hips', .755, .105, .070, .21, ('c2d', 'c2', 'couro2'), 9); m.add('body', 'couro2', 'hips', g_torus(.106, .013, 18, 6), loc=(0, 0, .765), scale=(1, .68, 1)); h = segura(mc); lamina(m, 'fore.R', h, (.05, -.92, .40), .50, .020, 'steel', part='sem_bow_hat')
    tubo(m, 'wood', 'fore.L', [(mc[0], mc[1] - .02 + .16 * t * t - .02 * (abs(t) > .9), mc[2] + t * .40) for t in [i / 6 - 1 for i in range(13)]], [.005 + .010 * math.sin(math.pi * (.08 + .84 * i / 12)) for i in range(13)], 7, 'opt_bow'); tubo(m, 'corda', 'fore.L', [(mc[0], mc[1] + .13, mc[2] - .39), (mc[0], mc[1] + .13, mc[2] + .39)], .0025, 4, 'opt_bow')
    for i in range(4): x = -.05 + i * .025; tubo(m, 'wood', 'chest', [(x, .12, .90), (x + .06, .13, 1.27)], .005, 4, 'opt_bow'); m.add('opt_bow', 'red', 'chest', dois(([(-.014, 0, 0), (.014, 0, 0), (.014, 0, .06), (-.014, 0, .06)], [(0, 1, 2, 3)])), loc=(x + .055, .13, 1.23), rot=(0, .16, 0))
    q = Esc(m); q.C('couro', 'chest', (-.02, .115, .88), (.03, .125, 1.12), .045, .050); q.fim(200, part='opt_bow')
    sh = Esc(m); c = (mc[0] + .03, mc[1] - .035, mc[2] + .10); sh.F('steel', 'fore.L', lambda P: np.maximum(np.abs(np.linalg.norm(P - V3(c[0] - .22, c[1] + .10, c[2]), axis=-1) - .285) - .009, np.maximum(np.abs(P[..., 2] - c[2]) - .20, np.maximum(np.abs(P[..., 1] - c[1]) * 1.0 + np.maximum(0, c[2] - .02 - P[..., 2]) * .75 - .135, .02 - P[..., 0]))), (c[0] - .15, c[1] - .16, c[2] - .22), (c[0] + .08, c[1] + .16, c[2] + .22), .002); sh.RF('c2', lambda P: np.maximum(np.maximum(np.abs(P[..., 2] - c[2]) - .15, np.abs(P[..., 1] - c[1]) + np.maximum(0, c[2] - .02 - P[..., 2]) * .75 - .10), -1)); sh.fim(500, part='opt_shield'); bola(m, 'gold', 'fore.L', (c[0] + .066, c[1], c[2]), (.022, .034, .034), 'opt_shield')
    z = 1.42; v = Esc(m); v.C('c2', 'head', (0, 0, z), (0, .03, z + .16), .118, .070, .03).C('c2', 'head', (0, .03, z + .16), (.03, .11, z + .27), .070, .012, .03).X((0, 0, z - .10), (.3, .3, .11), .004).D(lambda P: .006 * np.sin(P[..., 2] * 70 + 5 * P[..., 0])); v.fim(600, part='opt_hat')
    b = Esc(m); b.F('c2d', 'head', lambda P: np.maximum(np.abs(P[..., 2] - z - .010 + .25 * (np.hypot(P[..., 0], P[..., 1]) - .1) ** 1 * .3 - .018 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 3)) - .009, np.hypot(P[..., 0], P[..., 1]) - .225), (-.24, -.24, z - .08), (.24, .24, z + .07)); b.fim(500, part='opt_hat'); m.add('opt_hat', 'gold', 'head', g_torus(.120, .012, 20, 6), loc=(0, .002, z + .022))
    tubo(m, 'wood', 'fore.R', [(h[0], h[1], h[2] - .55), h, (h[0], h[1] - .02, h[2] + .55)], .012, 6, 'opt_hat'); bola(m, 'glow', 'fore.R', (h[0], h[1] - .02, h[2] + .60), .042, 'opt_hat', seg=8, sm=False)
    for a in range(3): t = TAU * a / 3; pont(m, 'wood', 'fore.R', (h[0] + .01 * math.cos(t), h[1] - .02 + .01 * math.sin(t), h[2] + .53), (h[0] + .035 * math.cos(t), h[1] - .02 + .035 * math.sin(t), h[2] + .67), .010, (.03 * math.cos(t), .03 * math.sin(t), 0), n=5, part='opt_hat')
    crown(m, 'head', 0, .01, 1.42, .105); return m


def malha_armadura(m, s, k=1.0):   # couraça, ombreiras, braçadeiras e grevas de metal sobre os membros
    J = m.J; z = J['arm'][2]
    for i in range(3): m.add('body', 'steel', 'arm.L', dome(.098 - .010 * i, .082, 1.45, 14, 4), loc=(J['arm'][0] + .012 + .022 * i, .005, z - .010 - .040 * i), rot=(0, .55 + .22 * i, 0), scale=(1, 1.08, 1), mirror=True); m.add('body', 'gold', 'arm.L', g_torus(.0965 - .010 * i, .0045, 16, 4), loc=(J['arm'][0] + .012 + .022 * i + math.sin(.55 + .22 * i) * .01, .005, z - .002 - .040 * i), rot=(0, .55 + .22 * i, 0), scale=(1, 1.08, 1), mirror=True)
    e, w = V3(*J['el']), V3(*J['wr']); tubo(m, 'steel', 'fore.L', [tuple(e * .85 + w * .15), tuple(e * .5 + w * .5), tuple(w)], [.062, .056, .046], 12, mi=1); bola(m, 'steel', 'fore.L', tuple(e + V3(0, .012, 0)), (.052, .056, .052), mi=1)
    kn, an = V3(*J['kn']), V3(J['kn'][0] * 1.04, J['kn'][1] + .03, .10); tubo(m, 'steel', 'shin.L', [tuple(kn * .92 + an * .08), tuple(kn * .6 + an * .4), tuple(an)], [.070, .074, .055], 12, mi=1); bola(m, 'steel', 'shin.L', tuple(kn + V3(0, -.030, .012)), (.058, .045, .060), mi=1); pont(m, 'gold', 'shin.L', tuple(kn + V3(0, -.07, .01)), tuple(kn + V3(.005, -.10, .07)), .016, n=5, mi=1)
    for i in range(3): bola(m, 'steel', 'shin.L', (an[0] * 1.03, an[1] - .02 - .035 * i, .050 - .008 * i), (.050 - .004 * i, .040, .044 - .007 * i), mi=1)


def mob_knight():
    m = plan_h('mob_knight', .70, .90, (0, 0, 1.17), (.185, .005, 1.095), (.245, .02, .87), (.250, -.055, .66), (.085, 0, .68), (.098, -.02, .385), .9); s = Esc(m, True); s.E('c1d', 'chest', (0, 0, .98), (.16, .115, .17)).E('c1d', 'hips', (0, 0, .74), (.135, .10, .12), .05).C('c1d', 'head', (0, 0, 1.12), (0, 0, 1.24), .06, .06); membros(s, 'c1d', .044, .058, 'c1d', .10); mc = mao(s, 'steel', .038, 4, None); s.fim(1500)
    c = Esc(m); c.E('steel', 'chest', (0, .005, 1.02), (.185, .135, .175)).E('steel', 'chest', (.07, -.085, 1.055), (.080, .055, .075), .03, mi=1).E('steel', 'chest', (0, 0, .86), (.145, .112, .08), .05).X((0, 0, 1.26), (.095, .095, .13), .01).X((.215, .005, 1.10), (.06, .14, .10), .01, mi=1); c.D(lambda P: -.006 * np.exp(-(P[..., 0] / .012) ** 2) * (P[..., 1] < 0) + .004 * np.exp(-((P[..., 2] - .90) / .008) ** 2)); c.RF('gold', lambda P: np.abs(P[..., 2] - 1.165 + .25 * np.abs(P[..., 0]) * 0) - .010).RF('c1', lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) + .55 * np.abs(P[..., 2] - 1.03) - .050, P[..., 1]), -1)); c.fim(1500)
    malha_armadura(m, s)
    for i in range(3): m.add('body', 'steel', 'hips', dois(g_lathe([(.150 + .010 * i, .015 - .045 * i), (.166 + .012 * i, -.045 - .045 * i)], 18, False, False)), loc=(0, 0, .80), scale=(1, .80, 1))
    m.add('body', 'couro2', 'hips', g_torus(.150, .016, 20, 6), loc=(0, 0, .812), scale=(1, .80, 1)); tiras(m, 'hips', .67, .178, .142, .20, ('c2', 'c2d'), 10, irr=.18)
    H = 1.305; e = Esc(m); e.E('steel', 'head', (0, 0, H), (.108, .122, .128)).E('steel', 'head', (0, -.045, H - .055), (.080, .095, .080), .03).D(lambda P: -.010 * np.exp(-(P[..., 0] / .010) ** 2) * (P[..., 2] > H - .02)); e.X((0, 0, H - .19), (.2, .2, .07), .01); e.X((0, -.13, H + .012), (.088, .06, .0125), .004); [e.X((q * .028, -.145, H - .055 - .022 * i), (.013, .04, .005), .002) for i in range(3) for q in (1, -1)]
    e.R('boca', (0, -.105, H + .012), (.092, .045, .0145)).RF('gold', lambda P: np.maximum(np.abs(P[..., 2] - H - .040 - .10 * np.abs(P[..., 0])) - .007, P[..., 1] + .02)); e.fim(1600); [bola(m, 'glow', 'head', (q * .038, -.092, H + .012), (.017, .012, .009), 'eyes', seg=8) for q in (1, -1)]
    for i in range(9): t = i / 8; pont(m, 'red', 'head', (0, -.055 + .16 * t, H + .125 - .055 * t * t), (0, .05 + .24 * t, H + .235 - .21 * t), .024, (0, .01, .035), n=6)
    for sx in (1, -1): pont(m, 'garra', 'head', (sx * .10, .0, H + .05), (sx * .20, .04, H + .24), .026, (sx * .05, 0, -.02), n=7, part='opt_dark', st=5)
    V, F = [], []; n = 13
    for i in range(9):
        t = i / 8
        for j in range(n): u = j / (n - 1) * 2 - 1; V.append((u * (.155 + .13 * t), .125 + .11 * t - .05 * u * u + .018 * t * math.sin(u * 9), 1.15 - .93 * t - .03 * t * math.sin(u * 14)))
    for i in range(8):
        for j in range(n - 1): a = i * n + j; F.append((a, a + 1, a + n + 1, a + n))
    m.add('body', 'c2', 'chest', dois((V, F))); h = segura(mc); lamina(m, 'fore.R', h, (.03, -.92, .42), .62, .027, 'steel', guarda='gold', part='sem_spear'); tubo(m, 'wood', 'fore.R', [(h[0], h[1] + .4, h[2] - .22), (h[0], h[1] - .75, h[2] + .42)], .014, 7, 'opt_spear'); pont(m, 'steel', 'fore.R', (h[0], h[1] - .72, h[2] + .40), (h[0], h[1] - .95, h[2] + .53), .032, n=4, part='opt_spear', st=2)
    crown(m, 'head', 0, 0, H + .09, .115); return m


def faixas(P, f=1.0, w=.034):   # relevo de ataduras: faixas inclinadas que se sobrepõem
    q = P[..., 2] + .16 * P[..., 0] + .05 * np.sin(P[..., 0] * 9 + P[..., 1] * 7); u = np.mod(q, w) / w; return -.0075 * u * f, u
def mob_mummy(farao=False):
    m = plan_h('mob_pharaoh' if farao else 'mob_mummy', .66, .86, (0, 0, 1.12), (.165, .005, 1.055), (.225, .01, .84), (.225, -.115, .665), (.080, 0, .64), (.092, -.02, .365), .75); s = Esc(m, True); R = 'c1' if not farao else 'pele'
    s.E(R, 'chest', (0, 0, .965), (.150, .100, .150)).E(R, 'hips', (0, 0, .74), (.118, .092, .13), .07).C(R, 'head', (0, 0, 1.08), (0, -.01, 1.17), .055, .055, .03)
    s.E(R, 'head', (0, 0, 1.265), (.098, .112, .118)).E(R, 'head', (0, -.050, 1.205), (.066, .062, .060), .03).E(R, 'head', (0, -.105, 1.250), (.014, .025, .028), .02).E(R, 'head', (0, -.085, 1.292), (.070, .030, .018), .02); membros(s, R, .038, .052, R, .10); mc = mao(s, R, .034, 4, None)
    if not farao:
        s.X((0, -.135, 1.262), (.082, .050, .022), .008); s.R('boca', (0, -.112, 1.262), (.090, .040, .0245)); s.D(lambda P: faixas(P)[0]); s.RF('c1d', lambda P: (faixas(P)[1] - .11) * .03); s.fim(4200, vox=.0092); [bola(m, 'glow', 'eyes' and 'head', (q * .036, -.086, 1.262), (.017, .012, .013), 'eyes', seg=8) for q in (1, -1)]
        for (b, p, d) in (('fore.L', (mc[0], mc[1] + .05, mc[2] + .02), (.03, .02, -.24)), ('fore.R', (-mc[0], mc[1] + .06, mc[2] + .02), (-.05, .03, -.19)), ('head', (.05, .10, 1.30), (.05, .10, -.24)), ('hips', (-.10, .05, .72), (-.06, .06, -.30)), ('chest', (.09, .08, 1.02), (.05, .07, -.20))):
            V = []; n = 6
            for i in range(n): t = i / (n - 1); c = V3(*p) + V3(*d) * t + V3(.02 * math.sin(t * 6), .02 * math.sin(t * 5 + 1), 0); V += [tuple(c - V3(.017, .004, 0)), tuple(c + V3(.017, .004, 0))]
            m.add('body', 'c1', b, dois((V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n - 1)])))
        g = Esc(m); g.E('gold', 'chest', (0, -.105, 1.00), (.040, .020, .050)).E('gold', 'chest', (0, -.108, 1.055), (.022, .014, .018), .01); g.fim(300, part='opt_scarab'); [pont(m, 'gold', 'chest', (.03, -.10, 1.00 + z), (.085, -.092, 1.00 + z * 2.2), .008, n=5, mi=1, part='opt_scarab') for z in (-.03, 0, .03)]; crown(m, 'head', 0, 0, 1.345, .095); return m
    cor(m, 'pele', '#b07c4a'); cor(m, 'iris', '#ffd04a'); s.E('pele', 'head', (0, -.100, 1.200), (.030, .018, .016), .01); s.boca([(-.024, 1.196), (.024, 1.196)], .003); s.fim(3000)
    olho(m, 'head', (.036, .42, 1.266), .0195, .28, 0, s=s, up=34, lo=36, lid='pele'); [tubo(m, 'pupila', 'head', [(.015, s.fy(.015, 1.283) - .001, 1.284), (.045, s.fy(.045, 1.286) - .001, 1.290), (.078, s.fy(.078, 1.276) - .001, 1.272)], [.003, .0045, .002], 5, mi=1)]
    n = Esc(m); n.E('c1', 'head', (0, .025, 1.285), (.135, .130, .130)).C('c1', 'head', (.115, .01, 1.26), (.135, -.045, 1.02), .040, .034, .03, mi=1, sc=(1.4, 1, 1)).C('c1', 'head', (0, .09, 1.20), (0, .12, .98), .075, .030, .05).X((0, -.10, 1.225), (.092, .115, .105), .012).X((0, 0, 1.02), (.085, .09, .15), .02).D(lambda P: -.004 * np.sin(P[..., 2] * 120 + np.abs(P[..., 0]) * 30)); n.RF('c2', lambda P: np.sin(P[..., 2] * 120 + np.abs(P[..., 0]) * 30) * .004); n.fim(1900)
    m.add('body', 'gold', 'head', g_torus(.103, .012, 22, 6, math.pi), loc=(0, .010, 1.325), rot=(-.25, 0, math.pi), scale=(1, 1.12, 1)); tubo(m, 'gold', 'head', [(0, -.105, 1.335), (0, -.140, 1.375), (0, -.125, 1.425), (0, -.155, 1.440)], [.014, .017, .015, .006], 7); tubo(m, 'c2', 'head', [(0, -.105, 1.158), (0, -.125, 1.10), (0, -.135, 1.05)], [.012, .013, .017], 7)
    for i, (r, z, c) in enumerate(((.115, 1.105, 'gold'), (.145, 1.080, 'c2'), (.170, 1.050, 'gold'), (.182, 1.022, 'red'))): m.add('body', c, 'chest', g_torus(r * .92, .014, 26, 6), loc=(0, 0, z), rot=(.12, 0, 0), scale=(1, .72, 1))
    k = Esc(m); k.E('cloth', 'hips', (0, 0, .73), (.140, .112, .07)).F('cloth', 'hips', lambda P: np.maximum(np.maximum(np.hypot(P[..., 0], P[..., 1] / .85) - (.150 + .22 * (.74 - P[..., 2])) + .007 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 26), P[..., 2] - .74), .46 - P[..., 2]), (-.24, -.22, .45), (.24, .22, .75), .02).X((0, 0, .44), (.18, .16, .12), .01); k.RF('gold', lambda P: np.maximum(np.abs(P[..., 0]) - .040, P[..., 1])).RF('c2', lambda P: np.maximum(np.abs(P[..., 0]) - .022, P[..., 1])).RF('gold', lambda P: np.abs(P[..., 2] - .755) - .022); k.fim(1700)
    [m.add('body', 'gold', b, g_torus(.047, .011, 14, 6), loc=p, rot=(.5 if b[0] == 'f' else 0, 0, 0), mirror=True) for b, p in (('fore.L', (.226, -.085, .710)), ('arm.L', (.198, .008, .955)), ('shin.L', (.097, .005, .13)))]
    h = (mc[0] + .004, mc[1] - .012, mc[2]); tubo(m, 'gold', 'fore.L', [(h[0], h[1], .01), h, (h[0], h[1], 1.25), (h[0], h[1] - .05, 1.33), (h[0], h[1] - .11, 1.31), (h[0], h[1] - .12, 1.25)], [.013, .013, .014, .018, .016, .006], 8); [m.add('body', 'c2', 'fore.L', g_torus(.015, .007, 10, 5), loc=(h[0], h[1], z)) for z in (.40, .85, 1.0, 1.15)]; bola(m, 'glow', 'fore.L', (h[0], h[1] - .055, 1.275), .024, seg=8, sm=False)
    crown(m, 'head', 0, 0, 1.37, .10); return m
def mob_pharaoh(): return mob_mummy(True)


def mob_pirate():
    m = plan_h('mob_pirate', .70, .90, (0, 0, 1.17), (.170, .005, 1.10), (.230, .02, .87), (.235, -.06, .67), (.085, 0, .68), (.098, -.02, .385)); s = Esc(m, True)
    s.E('white', 'chest', (0, 0, 1.00), (.152, .108, .160)).E('white', 'hips', (0, -.005, .80), (.130, .105, .10), .07).C('c1', 'head', (0, 0, 1.13), (0, -.01, 1.22), .052, .052, .03); membros(s, 'c1', .042, .056, 'black', .11); mc = mao(s, 'c1', .036, 4, 'garra')
    H = 1.300; s.E('c1', 'head', (0, 0, H), (.096, .110, .112)).E('c1', 'head', (0, -.055, H - .058), (.064, .060, .056), .03).E('c1', 'head', (0, -.080, H + .032), (.074, .030, .018), .02).T('c1', 'head', [(0, -.105, H + .010), (0, -.140, H - .022), (0, -.120, H - .036)], [.012, .019, .012], .02).E('c1', 'head', (.055, -.075, H - .018), (.028, .028, .020), .02, mi=1); s.X((.085, -.085, H - .055), (.030, .040, .030), .02, mi=1)
    s.RF('c2', lambda P: np.maximum(np.abs(np.mod(P[..., 2], .075) - .037) - .019, np.maximum(np.abs(P[..., 2] - .96) - .17, np.abs(P[..., 0]) - .155))).RF('c2d', lambda P: np.maximum(np.maximum(P[..., 2] - .765, .46 - P[..., 2]), np.abs(P[..., 0]) - .175)); s.boca([(-.034, H - .070), (0, H - .076), (.034, H - .068)], .006); s.fim(3400)
    casaco = Esc(m); casaco.E('c2d', 'chest', (0, .012, 1.00), (.178, .128, .175)).F('c2d', 'hips', lambda P: np.maximum(np.maximum(np.hypot(P[..., 0], P[..., 1] / .82) - (.155 + .20 * (.90 - P[..., 2])) + .006 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 9), P[..., 2] - .90), .42 - P[..., 2]), (-.27, -.24, .41), (.27, .24, .91), .04).X((0, -.10, .95), (.090, .17, .62), .01).X((0, 0, 1.20), (.085, .10, .10), .01).X((.215, .005, 1.10), (.045, .10, .08), .01, mi=1).X((0, .0, .55), (.17, .145, .33), .01); casaco.RF('gold', lambda P: np.maximum(np.abs(np.abs(P[..., 0]) - .100 - .0 * P[..., 2]) - .012, P[..., 1])); casaco.fim(1300)
    for i in range(3): m.add('body', 'c2d', 'fore.L', g_torus(.050 + .004 * i, .013, 14, 6), loc=(.2335, -.035 + .004 * i, .735 + .02 * i), rot=(.35, 0, 0), mirror=True)
    m.add('body', 'couro2', 'hips', g_torus(.134, .018, 20, 6), loc=(0, -.003, .800), scale=(1, .80, 1)); bola(m, 'gold', 'hips', (0, -.120, .800), (.030, .012, .026)); tubo(m, 'couro2', 'chest', [(.13, -.09, 1.10), (.05, -.132, 1.00), (-.05, -.130, .90), (-.12, -.09, .82)], .014, 6)
    hh = Esc(m); z = H + .062; an = lambda P: np.arctan2(P[..., 1], P[..., 0]); hh.E('black', 'head', (0, .005, z + .02), (.108, .118, .085)); hh.F('black', 'head', lambda P: np.maximum(np.abs(P[..., 2] - z - .012 - np.maximum(0, np.hypot(P[..., 0], P[..., 1]) - .10) * (.62 - .55 * np.cos(3 * (an(P) + math.pi / 2)))) * .75 - .0085, np.hypot(P[..., 0], P[..., 1]) - .205 + .022 * np.cos(3 * (an(P) + math.pi / 2))), (-.24, -.24, z - .03), (.24, .24, z + .16), .008).X((0, 0, z - .08), (.099, .113, .085), .006); hh.RF('gold', lambda P: .180 - .022 * np.cos(3 * (an(P) + math.pi / 2)) - np.hypot(P[..., 0], P[..., 1]) + 0 * P[..., 2]); hh.fim(1200)
    pont(m, 'red', 'head', (.10, .06, z + .06), (.17, .25, z + .16), .022, (.02, .02, .07), n=6); bola(m, 'black', 'head', (.040, -.098, H + .008), (.027, .012, .024)); tubo(m, 'black', 'head', [(.060, -.092, H + .020), (.099, -.01, H + .035)], .004, 4); tubo(m, 'black', 'head', [(.020, -.108, H + .020), (-.055, -.085, H + .055), (-.095, -.02, H + .068)], .004, 4)
    olho(m, 'head', (-.040, .40, H + .006), .0195, -.35, 0, s=s, up=26, lo=36, mi=0, roll=.25); cor(m, 'iris', '#c8f0a0')
    for i in range(9): a = (i - 4) * .27; x = math.sin(a) * .070; pont(m, 'c1d', 'head', (x, s.fy(x, H - .092) + .006, H - .092), (x * 1.25, s.fy(x, H - .092) - .020, H - .20 + .05 * abs(a)), .015, n=5)
    h = segura(mc); lamina(m, 'fore.R', h, (.03, -.90, .45), .50, .024, 'steel', curva=-.09); g = Esc(m); g.F('c1l', 'hips', lambda P: np.maximum(np.maximum(np.hypot(P[..., 0], P[..., 1]) - (.17 + .06 * np.sin(P[..., 2] * 11)) * (.35 + P[..., 2] * 1.3) - .018 * np.sin(an(P) * 7 + P[..., 2] * 14), P[..., 2] - .62), .02 - P[..., 2]), (-.32, -.32, 0), (.32, .32, .64)); g.fim(900, part='opt_ghost'); return m


def mob_giant():
    m = plan_h('mob_giant', .66, .95, (0, -.13, 1.36), (.300, .0, 1.285), (.430, .03, .975), (.445, -.10, .660), (.130, 0, .64), (.160, -.05, .360), .8); s = Esc(m, True)
    s.E('c1', 'chest', (0, .02, 1.15), (.290, .205, .240)).E('c1', 'chest', (.120, -.135, 1.215), (.125, .070, .085), .05, mi=1).E('c1', 'chest', (0, -.055, .905), (.250, .220, .200), .10).E('c1', 'hips', (0, .01, .69), (.215, .170, .14), .08).E('c1', 'chest', (.17, .06, 1.33), (.13, .10, .09), .06, mi=1).C('c1', 'head', (0, -.03, 1.33), (0, -.14, 1.40), .115, .100, .06)
    H = 1.475; s.E('c1', 'head', (0, -.165, H), (.118, .128, .118)).E('c1', 'head', (0, -.235, H - .070), (.100, .075, .062), .04).E('c1', 'head', (0, -.270, H - .092), (.070, .050, .034), .02).E('c1', 'head', (0, -.262, H + .030), (.092, .034, .022), .02).E('c1', 'head', (0, -.300, H - .018), (.034, .032, .026), .02).E('c1', 'head', (.020, -.302, H - .028), (.018, .020, .015), .01, mi=1).E('c1', 'head', (.120, -.140, H - .005), (.020, .040, .045), .02, mi=1).E('c1', 'head', (.065, -.245, H - .018), (.034, .034, .026), .03, mi=1)
    membros(s, 'c1', .088, .105, 'c1', .15, 1.15, .06); mc = mao(s, 'c1', .078); s.boca([(-.075, H - .070), (-.03, H - .062), (.03, H - .062), (.075, H - .070)], .009); s.X((0, -.285, .870), (.016, .03, .020), .012); s.R('c1d', (0, .20, 1.15), (.20, .12, .32)).D(lambda P: .005 * wob(P, 17) + .0025 * wob(P, 47)); s.fim(3900)
    pont(m, 'dente', 'head', (.050, -.305, H - .080), (.064, -.330, H + .008), .017, mi=1, n=6); [dentes(m, 'dente', 'head', [(x, -.310, H - .076)], .024, .009, True) for x in (-.022, .0, .022)]
    k = Esc(m); k.E('c2', 'hips', (0, -.01, .675), (.232, .195, .085)).D(lambda P: .008 * wob(P, 20)); k.fim(500); tiras(m, 'hips', .66, .215, .180, .27, ('c2', 'c2d', 'couro'), 11, irr=.25); m.add('body', 'couro2', 'hips', g_torus(.225, .024, 22, 6), loc=(0, -.012, .730), scale=(1, .86, 1)); g = Esc(m); cranio(g, (0, -.230, .725), .52, bone='hips'); g.fim(500); m.parts['body']['F'] and None
    tubo(m, 'couro2', 'chest', [(.24, -.13, 1.30), (.10, -.225, 1.14), (-.08, -.265, .95), (-.20, -.20, .80)], .022, 6); [pont(m, 'dente', 'chest', (.10 - .06 * i, -.235 - .012 * i, 1.12 - .066 * i), (.09 - .06 * i, -.265 - .012 * i, 1.04 - .066 * i), .014, n=5) for i in range(4)]
    for bn, p, r in (('fore.L', (.440, -.045, .800), .082), ('fore.L', (.443, -.070, .740), .076)): m.add('body', 'couro', bn, g_torus(r, .018, 16, 6), loc=p, rot=(.4, 0, 0), mirror=True)
    olho(m, 'head', (.048, .42, H + .006), .0225, .30, -.05, s=s, up=14, lo=30, roll=-.30); cor(m, 'iris', '#d86a1a'); olho(m, 'head', (0, .30, H + .026), .050, 0, -.05, s=s, up=36, lo=40, mi=0, part='opt_cyclops')
    h = segura(mc); q = Esc(m); q.C('wood', 'fore.R', (h[0], h[1] + .16, h[2] - .05), (h[0], h[1] - .12, h[2] + .05), .028, .034).C('wood', 'fore.R', (h[0], h[1] - .12, h[2] + .05), (h[0], h[1] - .56, h[2] + .25), .038, .090, .03).D(lambda P: .007 * wob(P, 26)); q.fim(500, part='opt_club')
    for i in range(9): a = i * 2.4; t = .35 + .6 * i / 8; c = V3(h[0], h[1] - .12 - .44 * t, h[2] + .05 + .20 * t); d = V3(math.cos(a), .3 * math.sin(a), math.sin(a)); pont(m, 'ferro', 'fore.R', tuple(c + d * .06), tuple(c + d * .15), .020, n=5, part='opt_club')
    pont(m, 'bone', 'head', (.080, -.13, H + .085), (.215, -.20, H + .235), .034, (.055, .02, -.035), n=8, mi=1, part='opt_horn', st=6, pw=.8); crown(m, 'head', 0, -.150, H + .085, .110); return m


def mob_golem():
    m = plan_h('mob_golem', .56, .76, (0, -.06, 1.20), (.340, 0, 1.12), (.450, .01, .80), (.470, -.05, .46), (.155, 0, .54), (.170, -.02, .30), .65); s = Esc(m, True); rg = random.Random(9); J = lambda a: (rg.uniform(-a, a), rg.uniform(-a, a), rg.uniform(-a, a))
    Bx(s, 'c1', 'chest', (0, .01, 1.02), (.300, .185, .175), .05, (.06, 0, .03)); Bx(s, 'c1', 'chest', (.16, -.09, 1.09), (.135, .110, .105), .04, (.1, .12, .15), .006, 1); Bx(s, 'c1', 'chest', (0, .03, 1.18), (.20, .14, .08), .04, J(.12)); Bx(s, 'c1d', 'chest', (0, 0, .82), (.170, .130, .085), .04, J(.1)); Bx(s, 'c1', 'hips', (0, 0, .64), (.200, .145, .090), .04, J(.08))
    Bx(s, 'c1', 'head', (0, -.09, 1.33), (.115, .110, .105), .035, (.05, 0, .04)); Bx(s, 'c1', 'head', (0, -.165, 1.385), (.120, .045, .032), .015, (.15, 0, 0)); Bx(s, 'c1', 'head', (0, -.150, 1.260), (.085, .065, .040), .02, (-.1, 0, 0))
    for sx, L in ((1, '.L'), (-1, '.R')):
        Bx(s, 'c1', 'arm' + L, (.385 * sx, 0, 1.16), (.135, .145, .120), .04, (J(.2)[0], .30 * sx, J(.2)[2])); Bx(s, 'c1d', 'arm' + L, (.430 * sx, .01, .95), (.085, .090, .115), .035, J(.15)); Bx(s, 'c1', 'fore' + L, (.465 * sx, -.02, .70), (.120, .125, .150), .04, J(.16)); Bx(s, 'c1', 'fore' + L, (.475 * sx, -.05, .47), (.125, .135, .100), .04, J(.14))
        for i in range(3): Bx(s, 'c1d', 'fore' + L, ((.415 + .055 * i) * sx, -.15, .43), (.028, .055, .048), .015, J(.15), .004)
        Bx(s, 'c1d', 'leg' + L, (.160 * sx, 0, .44), (.095, .100, .110), .035, J(.12)); Bx(s, 'c1', 'shin' + L, (.170 * sx, -.02, .24), (.115, .120, .120), .04, J(.12)); Bx(s, 'c1', 'shin' + L, (.172 * sx, -.055, .07), (.125, .155, .072), .03, J(.05))
    def rach(P): q = wob(P, 5.5, 1.3); return np.abs(q) - .055      # veios de luz
    s.D(lambda P: .013 * wob(P, 13) + .006 * wob(P, 34, 2) + .016 * (rach(P) < 0)); s.RF('c2', lambda P: rach(P) * .05 + .0008); s.RF('musgo', lambda P: .10 - (wob(P, 7, 4) * .5 + sst(.95, 1.35, P[..., 2]) * .8 - .62) * .2 - .10 - .0 + (P[..., 1] < -.12) * .1); s.fim(5200, vox=.0125)
    for (x, y, z, a, h, r) in ((.26, .06, 1.24, .5, .26, .050), (.34, .02, 1.22, .8, .18, .038), (.19, .09, 1.23, .2, .17, .036), (-.29, .05, 1.23, -.55, .30, .054), (-.21, .09, 1.24, -.2, .15, .034)): m.add('body', 'c2', 'chest', g_crystal(6, h, r, h * .4), loc=(x, y, z), rot=(.25, a, 0), smooth=False)
    m.add('body', 'c2', 'chest', g_crystal(6, .13, .052, .055), loc=(0, -.17, .955), rot=(.5, 0, 0), smooth=False); [bola(m, 'glow', 'head', (q * .048, -.196, 1.332), (.026, .014, .013), 'eyes', seg=8) for q in (1, -1)]; crown(m, 'head', 0, -.08, 1.42, .13); return m


def mob_automaton():
    m = plan_h('mob_automaton', .60, .80, (0, 0, 1.15), (.250, 0, 1.06), (.325, .01, .81), (.330, -.05, .56), (.110, 0, .58), (.120, -.02, .33), .8); s = Esc(m)
    Bx(s, 'c1', 'chest', (0, 0, .985), (.200, .140, .145), .055, None, .02); s.E('c1', 'chest', (0, -.03, 1.00), (.185, .150, .125), .04); Bx(s, 'c1d', 'chest', (0, 0, .80), (.115, .090, .060), .03); Bx(s, 'c1', 'hips', (0, 0, .665), (.145, .110, .065), .035); s.E('c1', 'head', (0, 0, 1.255), (.120, .122, .105)); Bx(s, 'c1', 'head', (0, -.02, 1.215), (.100, .110, .065), .03, None, .02); s.X((0, -.135, 1.250), (.092, .045, .024), .008); s.R('pupila', (0, -.115, 1.250), (.098, .040, .027))
    for L, p in (('arm.L', (.265, 0, 1.085)), ): s.E('c1', L, p, (.090, .100, .082), .01, (0, .4, 0), 1)
    s.C('c1', 'fore.L', (.327, -.005, .755), (.331, -.045, .60), .062, .070, .01, mi=1).C('c1', 'shin.L', (.121, -.015, .30), (.124, .0, .12), .062, .078, .01, mi=1); Bx(s, 'c1d', 'shin.L', (.125, -.04, .045), (.072, .115, .044), .025, None, .01, 1); Bx(s, 'c1', 'leg.L', (.113, 0, .50), (.058, .062, .060), .025, None, .01, 1)
    s.X((0, -.185, 1.00), (.062, .060, .062), .006); s.D(lambda P: .004 * (np.abs(np.mod(P[..., 2], .118) - .059) < .0035) + .004 * (np.abs(np.abs(P[..., 0]) - .105) < .0035) * (np.abs(P[..., 2] - 1.0) < .11)); s.RF('gold', lambda P: np.maximum(np.abs(np.hypot(P[..., 0], P[..., 2] - 1.00) - .074) - .012, P[..., 1] + .08)); s.RF('c2', lambda P: np.maximum(np.abs(np.abs(P[..., 0]) - .150) - .009, np.maximum(np.abs(P[..., 2] - 1.0) - .085, P[..., 1]))); s.fim(4200)
    bola(m, 'glow', 'chest', (0, -.135, 1.00), (.050, .030, .050), seg=14, rings=8); m.add('body', 'gold', 'chest', g_torus(.034, .006, 16, 5), loc=(0, -.166, 1.00), rot=(math.pi / 2, 0, 0)); [bola(m, 'glow', 'head', (q * .044, -.102, 1.250), (.022, .012, .013), 'eyes', seg=8) for q in (1, -1)]
    for a, b, bn in (((.275, .005, 1.03), (.322, .01, .82), 'arm.L'), ((.112, 0, .46), (.119, -.015, .34), 'leg.L')): tubo(m, 'ferro', bn, [a, b], .032, 9, mi=1); [m.add('body', 'gold', bn, g_torus(.034, .008, 12, 5), loc=tuple(a[i] + (b[i] - a[i]) * t for i in range(3)), rot=(0, .2, 0), mirror=True) for t in (.25, .5, .75)]
    for p, b, r in (((.325, .008, .800), 'fore.L', .050), ((.120, -.018, .335), 'shin.L', .052)): m.add('body', 'ferro', b, ('cyl', {'r1': r, 'r2': r, 'h': .11, 'seg': 14}), loc=(p[0] - .055, p[1], p[2]), rot=(0, math.pi / 2, 0), mirror=True); bola(m, 'gold', b, (p[0] + .056, p[1], p[2]), (.010, .022, .022), mi=1, seg=8, rings=4)
    for i in range(3): a = -.045 + .045 * i; tubo(m, 'ferro', 'fore.L', [(.332 + a * .3, -.05 + a, .55), (.340 + a * .3, -.075 + a, .485), (.310, -.085 + a, .445)], [.017, .015, .007], 6, mi=1)
    tubo(m, 'ferro', 'fore.L', [(.300, -.09, .56), (.275, -.12, .51), (.285, -.125, .465)], [.016, .014, .007], 6, mi=1)
    tubo(m, 'gold', 'head', [(0, -.09, 1.345), (0, 0, 1.385), (0, .10, 1.335)], [.010, .018, .010], 7); [pont(m, 'gold', 'head', (.118, .0, 1.27), (.170, .045, 1.42), .020, (.02, 0, 0), n=6, mi=1)]; bola(m, 'gold', 'head', (.120, -.005, 1.245), (.014, .034, .034), mi=1); tubo(m, 'ferro', 'chest', [(.10, .13, 1.00), (.10, .185, 1.08), (.10, .185, 1.24)], [.026, .026, .030], 9, mi=1); bola(m, 'glow', 'chest', (.10, .185, 1.25), (.022, .022, .010), mi=1)
    for i in range(16): a = TAU * i / 16; bola(m, 'gold', 'chest', (math.copysign(.172, math.cos(a)) * min(1, abs(math.cos(a)) * 1.4), -.158 + .030 * abs(math.cos(a)) ** 2, 1.00 + .125 * math.sin(a)), .0085, seg=6, rings=4)
    return m


def mob_yeti():
    m = plan_h('mob_yeti', .44, .66, (0, -.14, .90), (.235, -.01, .855), (.345, .01, .590), (.350, -.09, .305), (.115, .01, .42), (.140, -.045, .235), .8); s = Esc(m, True)
    s.E('c1', 'chest', (0, .01, .76), (.250, .185, .190)).E('c1', 'chest', (0, .06, .88), (.18, .14, .12), .07).E('c1', 'hips', (0, .0, .52), (.200, .165, .165), .09).E('c1', 'head', (0, -.125, .985), (.128, .125, .130), .05); s.E('c2', 'head', (0, -.205, .960), (.078, .058, .085), .02).E('c2', 'head', (0, -.250, .915), (.062, .044, .040), .03).E('c2', 'head', (0, -.232, 1.000), (.072, .030, .018), .02).E('c2', 'head', (0, -.268, .950), (.022, .020, .016), .015)
    membros(s, 'c1', .078, .088, 'c2', .12, 1.15, .06); mc = mao(s, 'c2', .062); s.E('c2', 'chest', (.075, -.150, .795), (.085, .040, .062), .03, mi=1); s.boca([(-.046, .910), (0, .918), (.046, .910)], .010); s.D(lambda P: .006 * wob(P, 22) * (P[..., 1] > -.18)); s.fim(3400)
    dn = lambda p: (.25 * np.sign(p[0]), .1, -1); s.tf = []; a = Esc(m); a.V = None
    for (sel, L, r, n, d) in ((lambda p, q: p[2] > .86 and p[1] > -.17 and q[2] > -.3, .10, .034, 46, lambda p: (p[0] * 3, .55, -.55)), (lambda p, q: abs(p[0]) > .22 and p[2] > .36, .12, .034, 64, dn), (lambda p, q: .40 < p[2] < .86 and abs(p[0]) < .24 and not (q[1] < -.6 and p[2] > .72), .13, .040, 80, dn), (lambda p, q: p[2] < .36 and p[2] > .10 and abs(p[0]) < .24, .09, .030, 34, dn)): peludo(m, s, 'c1', sel, d, L, r, n)
    pont(m, 'chifre', 'head', (.085, -.10, 1.075), (.175, -.17, 1.185), .032, (.06, .02, -.02), n=8, mi=1, st=6, pw=.8); pont(m, 'dente', 'head', (.032, -.285, .905), (.038, -.300, .958), .012, mi=1, n=6); [dentes(m, 'dente', 'head', [(x, -.284, .925)], .016, .006) for x in (-.014, .014)]
    olho(m, 'head', (.034, .40, .980), .0190, .25, 0, s=s, up=22, lo=34, lid='c2', roll=-.2); cor(m, 'iris', '#8fe8ff'); crown(m, 'head', 0, -.11, 1.085, .11); return m
def peludo(m, s, role, sel, dr, L, r, n, bend=.22):   # tufos sobre um corpo já esculpido
    F = np.array(s.F); V = s.V; W = s.pesos(V, .12); N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); ar = np.linalg.norm(N, axis=1); N /= ar[:, None] + 1e-12; c = V[F].mean(1); rg = random.Random(n); ok = [i for i in range(len(F)) if ar[i] > 1e-7 and sel(c[i], N[i])]
    if not ok: return
    cd = rg.sample(ok, min(len(ok), n * 6)); pk = [cd[0]]; dd = np.linalg.norm(c[cd] - c[cd[0]], axis=1)
    while len(pk) < min(n, len(cd)): j = int(np.argmax(dd)); pk.append(cd[j]); dd = np.minimum(dd, np.linalg.norm(c[cd] - c[cd[j]], axis=1))
    for i in pk:
        d = V3(*(dr(c[i]) if callable(dr) else dr)); d = d / np.linalg.norm(d); g = d + N[i] * bend; g -= N[i] * min(0, g @ N[i]); g /= np.linalg.norm(g); q = L * rg.uniform(.7, 1.25); sd = np.cross(g, N[i]); sd /= np.linalg.norm(sd) + 1e-9; a = c[i] - N[i] * r * .15; w = a + g * q * .45 + N[i] * r * .32; e = a + g * q + d * q * .1
        m.mesh('body', role, [a - sd * r * .7, a + N[i] * r * .35, a + sd * r * .7, w - sd * r * .75, w + N[i] * r * .3, w + sd * r * .75, e], [(1, 4, 3, 0), (2, 5, 4, 1), (4, 6, 3), (5, 6, 4), (3, 5, 2, 0), (6, 5, 3)], [W[F[i][0]]] * 7)


def mob_bear():
    m = plan_h('mob_bear', .50, .78, (0, -.05, 1.08), (.195, -.01, 1.00), (.290, .0, .760), (.300, -.09, .545), (.120, .0, .46), (.140, -.045, .260), .75); s = Esc(m, True)
    s.E('c1', 'chest', (0, .01, .90), (.215, .175, .195)).E('c1', 'hips', (0, -.01, .60), (.225, .195, .220), .10).E('c1', 'chest', (0, .02, 1.05), (.140, .125, .10), .07); H = 1.215; s.E('c1', 'head', (0, -.05, H), (.128, .130, .118), .05).C('c2', 'head', (0, -.14, H - .025), (0, -.245, H - .045), .060, .043, .025, sc=(1.1, 1, .9)).E('c1', 'head', (.080, -.095, H - .030), (.055, .06, .060), .03, mi=1).E('c2', 'jaw' if 0 else 'head', (0, -.185, H - .085), (.042, .060, .024), .012)
    s.E('c1', 'head', (.098, -.020, H + .108), (.044, .022, .044), .02, mi=1).X((.100, -.052, H + .108), (.027, .022, .028), .008, mi=1); s.R('c2', (.100, -.040, H + .108), (.030, .022, .031), 1); membros(s, 'c1', .078, .092, 'c1d', .11, 1.1, .06); mc = mao(s, 'c1d', .062, 4); s.R('c2', (0, -.19, .66), (.140, .10, .190)).boca([(-.036, H - .072), (0, H - .066), (.036, H - .072)], .006); s.D(lambda P: .004 * wob(P, 26)); s.fim(3300)
    dn = lambda p: (.3 * np.sign(p[0]), .15, -1); peludo(m, s, 'c1', lambda p, q: abs(p[0]) > .09 and H - .12 < p[2] < H + .02 and p[1] > -.12, dn, .075, .026, 26); peludo(m, s, 'c1', lambda p, q: abs(p[0]) > .20 and .58 < p[2] < 1.02, dn, .075, .028, 40); peludo(m, s, 'c1', lambda p, q: p[2] > .45 and abs(p[0]) < .24 and q[1] > -.2 and p[2] < 1.12, dn, .085, .032, 50); peludo(m, s, 'c1', lambda p, q: q[1] < -.2 and .80 < p[2] < 1.04 and abs(p[0]) < .16, (0, -.1, -1), .085, .028, 24)
    bola(m, 'nariz', 'head', (0, -.285, H - .022), (.030, .020, .021)); olho(m, 'head', (.052, .35, H + .022), .0195, .42, 0, s=s, up=40, lo=46); cor(m, 'iris', '#5a3018')
    m.add('opt_angry', 'c1d', 'head', palp(1.20, 165, 12), loc=(.052, s.fy(.052, H + .022) + .0068, H + .022), rot=(0, -.45, .42), scale=.0205, mirror=True); pont(m, 'dente', 'head', (.026, -.232, H - .062), (.028, -.236, H - .108), .010, mi=1, n=6, part='opt_angry')
    c = (mc[0] - .05, mc[1] - .085, mc[2] - .04); q = Esc(m); q.E('orange', 'fore.L', c, (.078, .078, .080)).C('orange', 'fore.L', (c[0], c[1], c[2] + .06), (c[0], c[1], c[2] + .085), .050, .055, .01).X((c[0], c[1], c[2] + .13), (.043, .043, .05), .006); q.RF('gold', lambda P: c[2] + .045 + .022 * np.sin(np.arctan2(P[..., 1] - c[1], P[..., 0] - c[0]) * 5) - P[..., 2]); q.fim(500, part='opt_pot'); crown(m, 'head', 0, -.04, H + .100, .115); return m


def mob_monkey():
    m = plan_h('mob_monkey', .36, .54, (0, -.06, .76), (.130, 0, .690), (.215, .03, .475), (.225, -.06, .270), (.080, 0, .345), (.125, -.055, .195)); s = Esc(m, True); H = .885
    s.E('c1', 'chest', (0, .0, .625), (.125, .105, .125)).E('c1', 'hips', (0, .005, .43), (.115, .105, .115), .07).C('c1', 'head', (0, 0, .73), (0, -.04, .82), .062, .062, .04).E('c1', 'head', (0, -.03, H + .012), (.112, .112, .108), .03)
    s.E('c2', 'head', (0, -.110, H - .038), (.062, .055, .046), .025).E('c2', 'head', (.036, -.100, H + .014), (.040, .034, .040), .02, mi=1).E('c2', 'head', (0, -.120, H + .044), (.060, .024, .014), .015).E('c2', 'head', (.120, -.015, H + .005), (.020, .036, .044), .012, mi=1).X((.132, -.040, H + .005), (.012, .020, .026), .006, mi=1); s.X((.010, -.170, H - .012), (.005, .012, .006), .003, mi=1)
    membros(s, 'c1', .040, .048, 'c2', .10, 1.05); mc = mao(s, 'c2', .036, 4, None, True); s.boca([(-.046, H - .052), (-.02, H - .062), (.02, H - .062), (.046, H - .052)], .0055); s.R('c2', (0, -.115, .53), (.078, .06, .125)); s.fim(3000)
    m.bone('rabo', 'hips', (0, .10, .38)); m.bone('rabo2', 'rabo', (0, .30, .30)); tubo(m, 'c1', 'rabo', bez((0, .08, .38), (0, .22, .26), (.02, .33, .33), 5), .024, 8); tubo(m, 'c1', 'rabo2', bez((.02, .33, .33), (.05, .47, .48), (.02, .36, .66), 6) + [(.0, .29, .66), (.0, .27, .60)], [.024, .024, .023, .022, .021, .020, .019, .016, .008], 8)
    for a in m.anims: n = a[2]; a[4]['rabo'] = [(0, (0, -8, 0)), (n // 2, (4, 12, 0)), (n, (0, -8, 0))]; a[4]['rabo2'] = [(0, (0, 10, 0)), (n // 2, (0, -16, 0)), (n, (0, 10, 0))]
    dn = lambda p: (.3 * np.sign(p[0]), .2, -1); peludo(m, s, 'c1', lambda p, q: abs(p[0]) > .085 and H - .10 < p[2] < H and p[1] > -.09, dn, .055, .018, 18); peludo(m, s, 'c1', lambda p, q: .36 < p[2] < .74 and q[1] > -.3, dn, .055, .019, 46); peludo(m, s, 'c1', lambda p, q: p[2] > H + .08, (0, .5, .8), .065, .018, 12, .4)
    olho(m, 'head', (.038, .32, H + .016), .0225, .26, 0, s=s, up=46, lo=50, lid='c2'); cor(m, 'iris', '#7a4218'); m.add('opt_angry', 'c1d', 'head', palp(1.20, 165, 10), loc=(.038, s.fy(.038, H + .016) + .0072, H + .016), rot=(0, -.45, .26), scale=.0235, mirror=True); pont(m, 'dente', 'head', (.026, -.160, H - .050), (.028, -.166, H - .088), .008, mi=1, n=6, part='opt_angry')
    c = (mc[0], mc[1] - .03, mc[2]); [tubo(m, 'gold', 'fore.L', bez((c[0], c[1] + .01, c[2] - .03), (c[0] + .02 + .03 * k, c[1] - .09, c[2] + .02), (c[0] + .02 * k, c[1] - .10, c[2] + .13), 5), [.010, .020, .024, .022, .016, .005], 7, 'opt_banana') for k in (-1, 0, 1)]; crown(m, 'head', 0, -.02, H + .100, .098); return m


def mob_scarecrow():
    m = plan_biped('mob_scarecrow', hip=.5, chest=.65, head=1.02, arm=(.15, .92), leg=0.0); m.roles, m.ridx = [], {}; [m.role(r, c) for r, c in R0.items()]
    q = Esc(m); q.T('wood', 'hips', [(.01, 0, 0), (-.008, .0, .30), (0, 0, .62)], [.036, .030, .032]).C('wood', 'chest', (0, .01, .6), (0, .01, 1.05), .03, .028).D(lambda P: .004 * wob(P, 40)); q.fim(400); [tubo(m, 'wood', 'hips', [(0, 0, .02), (.10 * math.cos(a), .10 * math.sin(a), .0)], [.022, .008], 6) for a in (.4, 2.4, 4.4)]; tubo(m, 'wood', 'arm.L', [(0, .01, .925), (.30, .0, .93), (.60, .0, .955)], [.024, .021, .015], 7, mi=1)
    s = Esc(m); dob = lambda P: .010 * wob(P, 12) + .005 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 9 + P[..., 2] * 8); s.E('c1', 'chest', (0, 0, .82), (.165, .115, .175)).F('c1', 'chest', lambda P: np.maximum(np.maximum(np.hypot(P[..., 0], P[..., 1] / .78) - (.150 + .20 * (.80 - P[..., 2])), P[..., 2] - .80), .44 + .035 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 7) - P[..., 2]), (-.25, -.21, .40), (.25, .21, .82), .05).C('c1', 'arm.L', (.12, 0, .925), (.42, -.005, .925), .072, .085, .05, mi=1).X((0, 0, .38), (.17, .14, .12), .02).X((.49, 0, .925), (.06, .065, .065), .01, mi=1); s.D(dob); s.pt.append(('c2', lambda P: np.maximum(np.maximum(np.abs(P[..., 0] - .07) - .040, np.abs(P[..., 2] - .74) - .042), P[..., 1]))); s.pt.append(('red', lambda P: np.maximum(np.maximum(np.abs(P[..., 0] + .09) - .032, np.abs(P[..., 2] - .60) - .036), P[..., 1]))); s.fim(2300)
    m.add('body', 'corda', 'chest', g_torus(.150, .013, 22, 6), loc=(0, 0, .705), scale=(1, .78, 1)); tubo(m, 'corda', 'chest', [(.03, -.120, .70), (.045, -.145, .62), (.03, -.15, .55)], [.010, .009, .006], 5); H = 1.155
    h = Esc(m); h.E('cloth', 'head', (0, -.01, H), (.128, .125, .132)).C('cloth', 'head', (0, 0, H - .10), (0, 0, H - .18), .060, .082, .03).X((0, 0, H - .22), (.06, .06, .05), .01).D(lambda P: .006 * wob(P, 18) - .005 * np.exp(-((P[..., 0] - .012 * np.sin(P[..., 2] * 30)) / .005) ** 2) * -1); h.X((.047, -.135, H + .022), (.025, .035, .028), .006, (0, .3, 0), 1); h.R('boca', (.047, -.115, H + .022), (.026, .030, .029), 1, (0, .3, 0)); h.boca([(-.070, H - .035), (-.035, H - .062), (0, H - .058), (.035, H - .064), (.070, H - .035)], .007); h.fim(1700)
    m.add('body', 'corda', 'head', g_torus(.066, .012, 16, 6), loc=(0, 0, H - .125)); [tubo(m, 'pupila', 'head', [(x, h.fy(x, H - .035) - .004, H - .030 - .02), (x + .004, h.fy(x, H - .06) - .008, H - .082)], .0035, 4) for x in (-.05, -.025, 0, .025, .05)]; [bola(m, 'glow', 'head', (q_ * .047, -.095, H + .022), .011, seg=8) for q_ in (1, -1)]; pont(m, 'orange', 'head', (0, -.125, H - .008), (.01, -.235, H - .03), .022, (0, 0, .01), n=7)
    rg = random.Random(4)
    def palha(b, c, d, n, L, ab): [pont(m, 'palha', b, tuple(V3(*c) + V3(rg.uniform(-.03, .03), rg.uniform(-.03, .03), rg.uniform(-.02, .02))), tuple(V3(*c) + (V3(*d) + V3(rg.uniform(-ab, ab), rg.uniform(-ab, ab), rg.uniform(-ab, ab))) * L * rg.uniform(.7, 1.2)), .006, n=3, st=1) for _ in range(n)]
    for q_, b in ((1, 'arm.L'), (-1, 'arm.R')): palha(b, (q_ * .46, 0, .925), (q_, 0, -.25), 16, .17, .55)
    palha('chest', (0, 0, .46), (0, 0, -1), 22, .17, .8); palha('head', (0, 0, H - .14), (0, 0, -1), 16, .12, 1.1); palha('head', (.09, .02, H + .08), (1, 0, -.6), 8, .13, .6); palha('head', (-.09, .02, H + .08), (-1, 0, -.6), 8, .13, .6)
    z = H + .118; an = lambda P: np.arctan2(P[..., 1], P[..., 0]); c = Esc(m); c.F('c2', 'head', lambda P: np.maximum(np.abs(P[..., 2] - z + .30 * np.maximum(0, np.hypot(P[..., 0], P[..., 1]) - .12) - .022 * np.sin(an(P) * 2 + .6)) * .9 - .010, np.hypot(P[..., 0], P[..., 1]) - .270 + .012 * np.sin(an(P) * 11)), (-.30, -.30, z - .09), (.30, .30, z + .06)).C('c2', 'head', (0, 0, z), (.01, .02, z + .15), .125, .070, .02).C('c2', 'head', (.01, .02, z + .15), (.07, .08, z + .24), .070, .014, .03).X((0, 0, z - .08), (.116, .116, .10), .008).D(lambda P: .004 * wob(P, 26)); c.RF('c2d', lambda P: np.abs(P[..., 2] - z - .038) - .017); c.fim(1700)
    [pont(m, 'garra', 'arm.L', (.56, 0, .95), (.66, -.06 + .06 * i, .93 + .03 * (i == 1)), .010, (.0, 0, .03), n=5, mi=1) for i in range(3)]
    m.anims = [a for a in m.anims if a[0] != 'move']; m.anim('move', 12, {'root': [(0, (0, 0, 0), (0, 0, 0)), (6, (0, 0, 0), (0, 0, .18)), (12, (0, 0, 0), (0, 0, 0))], 'chest': [(0, (0, 0, -7)), (6, (6, 0, 7)), (12, (0, 0, -7))], 'head': [(0, (8, 0, 8)), (6, (-8, 0, -8)), (12, (8, 0, 8))], 'arm.L': [(0, (0, 0, -10)), (6, (0, 0, 16)), (12, (0, 0, -10))], 'arm.R': [(0, (0, 0, 10)), (6, (0, 0, -16)), (12, (0, 0, 10))]}); crown(m, 'head', 0, 0, H + .20, .10); return m


def mob_penguin():
    m = plan_biped('mob_penguin', hip=.16, chest=.32, head=.66, arm=(.165, .56), leg=.085); m.roles, m.ridx = [], {}; [m.role(r, c) for r, c in R0.items()]; s = Esc(m, True); H = .775
    s.E('c1', 'chest', (0, .015, .36), (.195, .180, .265)).E('c1', 'hips', (0, .03, .17), (.160, .150, .12), .06).C('c1', 'chest', (0, 0, .58), (0, -.02, .72), .105, .092, .06).E('c1', 'head', (0, -.03, H), (.098, .108, .092), .03).E('c1', 'hips', (0, .19, .075), (.060, .075, .035), .04, (.5, 0, 0)).C('c1', 'leg.L', (.080, .0, .15), (.085, -.03, .045), .062, .036, .05, mi=1)
    s.R('c2', (0, -.16, .34), (.148, .15, .270)).R('c2', (0, -.12, .60), (.085, .08, .10)).R('gold', (.092, -.045, H - .025), (.020, .040, .048), 1).R('white', (0, -.125, H - .055), (.060, .035, .030)); s.fim(2700)
    for z, r in ((0, .024), (-.016, .017)): pont(m, 'pupila' if z == 0 else 'orange', 'head', (0, -.115, H - .008 + z), (0, -.225, H - .040 + z * .3), r, (0, 0, .014), n=8, st=5)
    a = Esc(m); a.C('c1', 'arm.L', (.170, .0, .565), (.265, .01, .40), .040, .046, .02, mi=1, sc=(.42, 1, 1)).C('c1', 'arm.L', (.265, .01, .40), (.300, .02, .250), .044, .020, .02, mi=1, sc=(.42, 1, 1)); a.pt.append(('c2', lambda P: np.abs(P[..., 0]) - (.170 + .60 * (.565 - P[..., 2]) - .06 * sst(.42, .25, P[..., 2]) * 0 - .010))) if 0 else None; a.fim(700)
    for i in (-1, 0, 1): tubo(m, 'orange', 'leg.L', [(.085, -.05, .035), (.085 + .030 * i, -.13, .022), (.085 + .042 * i, -.185, .012)], [.024, .020, .010], 7, mi=1); pont(m, 'garra', 'leg.L', (.085 + .042 * i, -.18, .016), (.085 + .046 * i, -.212, .004), .008, n=5, mi=1, st=2)
    m.add('body', 'orange', 'leg.L', dois(([(.07, -.05, .03), (.10, -.05, .03), (.127, -.175, .012), (.085, -.160, .012), (.043, -.175, .012)], [(0, 1, 2, 3, 4)])), mirror=True); olho(m, 'head', (.058, .40, H + .014), .0195, .80, 0, s=s, up=48, lo=50); cor(m, 'iris', '#8a3a1a')
    [pont(m, 'gold', 'head', (.045, -.075, H + .062), (.13, .06 + .02 * i, H + .10 - .03 * i), .007, (.01, 0, .03), n=4, mi=1) for i in range(3)]; m.add('opt_snow', 'red', 'chest', g_torus(.115, .034, 20, 7), loc=(0, -.012, .655), rot=(.1, 0, 0)); tubo(m, 'red', 'chest', [(.05, -.13, .64), (.065, -.185, .54), (.06, -.20, .44)], [.026, .030, .026], 7, 'opt_snow')
    for an in m.anims:
        if an[0] == 'move': n = an[2]; an[4]['chest'] = [(0, (3, 0, 10)), (n // 2, (3, 0, -10)), (n, (3, 0, 10))]; an[4]['leg.L'] = [(0, (-16, 0, 0)), (n // 2, (16, 0, 0)), (n, (-16, 0, 0))]; an[4]['leg.R'] = [(0, (16, 0, 0)), (n // 2, (-16, 0, 0)), (n, (16, 0, 0))]; an[4]['arm.L'] = [(0, (0, 0, 22)), (n // 2, (0, 0, 34)), (n, (0, 0, 22))]; an[4]['arm.R'] = [(0, (0, 0, -34)), (n // 2, (0, 0, -22)), (n, (0, 0, -34))]
    crown(m, 'head', 0, -.02, H + .075, .085); return m


NOVOS = {f.__name__: f for f in (mob_skeleton, mob_knight, mob_mummy, mob_pharaoh, mob_pirate, mob_giant, mob_golem, mob_automaton, mob_yeti, mob_bear, mob_monkey, mob_scarecrow, mob_penguin)}
