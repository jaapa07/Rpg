# Monstros esculpidos, parte 3: plantas, insetos, alados, espíritos, aquáticos e chefes flutuantes
from bipede import *


def perna(m, role, bone, pts, r, part='body', garra=True, mi=1):   # perna articulada de inseto: engrossa no meio de cada gomo
    P, Rr = [], []; n = len(pts) - 1
    for i in range(n):
        a, b = V3(*pts[i]), V3(*pts[i + 1]); k = 1 - .45 * i / max(1, n - 1)
        for t, q in ((0, .62), (.28, 1.), (.75, .82), (.97, .55)): P.append(tuple(a + (b - a) * t)); Rr.append(r * k * q)
    P.append(tuple(pts[-1])); Rr.append(r * .10 if garra else r * .4); tubo(m, role, bone, P, Rr, 7, part, mi)
def folha(m, role, bone, p, az, inc, L, w, curva=.25, n=6, part='body', mi=0): m.add(part, role, bone, pena(L, w, curva, n), loc=p, rot=(0, -inc, az), mirror=bool(mi))
def asa_chata(m, bone, raiz, O, c1, c2, barr=.03, part='body'):   # asa de borboleta: contorno O (x, z), borda na cor c2
    r = V3(*raiz); n = len(O); K = (1., .80, .45, .0)
    ring = lambda k: [tuple(r + V3(x * k, barr * math.sin(k * math.pi) - .02 * k, z * k)) for x, z in O]
    for i in range(3): V = ring(K[i]) + ring(K[i + 1]); m.add(part, c2 if i == 0 else c1, bone, dois((V, [(j, j + 1, n + j + 1, n + j) for j in range(n - 1)])), mirror=True)
    for j in range(1, n - 1, 2): x, z = O[j]; tubo(m, c2, bone, [tuple(r), tuple(r + V3(x * .5, .03 - .01, z * .5)), tuple(r + V3(x * .9, .0, z * .9))], [.007, .005, .002], 4, part, 1)
def mancha(m, s, role, bone, p, c, r, part='body', e=.10):   # disco colado na pele: p = ponto por fora, c = centro do corpo
    p, c = V3(*p), V3(*c); L = c + (p - c) * np.linspace(1.6, 0, 700)[:, None]; d = s.campo(L); i = int(np.argmax(d < 0)); q = L[i]; h = 1e-3; g = V3(*[float(s.campo((q + V3(*o))[None])[0] - s.campo((q - V3(*o))[None])[0]) for o in ((h, 0, 0), (0, h, 0), (0, 0, h))]); g /= np.linalg.norm(g) + 1e-9
    m.add(part, role, bone, g_sphere(12, 5), loc=tuple(q - g * r * e * .3), rot=tuple(Vector((0, 0, 1)).rotation_difference(Vector(g)).to_euler()), scale=(r, r, r * e))
def anel(m, role, bone, c, r, t, rot=(0, 0, 0), sc=(1, 1, 1), part='body', mi=0, seg=20): m.add(part, role, bone, g_torus(r, t, seg, 6), loc=c, rot=rot, scale=sc, mirror=bool(mi))
def pinca(m, bone, a, c, k, role='c1', ponta='c1d'):   # braço e pinça com dois dedos dentados; a = ombro, c = centro da palma
    s = Esc(m); a, c = V3(*a), V3(*c); el = (a + c) / 2 + V3(.05 * k / .1, .02, .05 * k / .1); s.C(role, bone, tuple(a), tuple(el), k * .36, k * .44, .02, mi=1).C(role, bone, tuple(el), tuple(c), k * .40, k * .50, .02, mi=1).E(role, bone, tuple(c), (k * .78, k * 1.05, k * .66), .02, (0, 0, -.2), 1)
    for sg, w, L in ((1, .42, 1.0), (-1, .30, .8)): p = c + V3(sg * k * .42, -k * .75, 0); q = p + V3(sg * k * .30, -k * .75 * L, k * .05); e = q + V3(-sg * k * .42, -k * .72 * L, 0); s.T(ponta, bone, [tuple(p), tuple(q), tuple(e)], [k * w, k * w * .72, k * .06], .015, 1)
    s.D(lambda P: .05 * k * wob(P, 5 / k)); s.fim(900)
    for i in range(3): p = c + V3(k * (.44 - .03 * i), -k * (1.05 + .32 * i), 0); pont(m, 'dente', bone, tuple(p), tuple(p + V3(-k * .28, 0, 0)), k * .10, n=4, mi=1, st=2)
def rosto(m, s, bone, c, k, role, iris='#4a8ac8', lid=None, boca='red'):   # cabeça humana pequena
    x, y, z = c; E = lambda d, r, kk=.02, mi=0: s.E(role, bone, (x + d[0] * k, y + d[1] * k, z + d[2] * k), tuple(q * k for q in r), kk, mi=mi)
    E((0, 0, .02), (.092, .108, .108)); E((0, -.030, -.055), (.062, .066, .062), .03); E((0, -.062, -.098), (.024, .024, .018), .02); E((0, -.112, -.018), (.011, .016, .014), .012); E((0, -.100, .008), (.008, .014, .026), .012); E((.045, -.070, -.030), (.024, .024, .020), .02, 1); E((.093, .005, -.005), (.012, .022, .028), .01, 1)
    s.R(boca, (x, y - .098 * k, z - .064 * k), (.021 * k, .024 * k, .0070 * k)); s.olhos = lambda: (olho(m, bone, (x + .036 * k, .40, z + .012 * k), .0185 * k, .28, 0, s=s, lid=role, up=40, lo=40), cor(m, 'iris', iris), tubo(m, 'dark', bone, [(x + .016 * k, s.fy(x + .016 * k, z + .040 * k) - .001, z + .038 * k), (x + .036 * k, s.fy(x + .036 * k, z + .045 * k) - .001, z + .046 * k), (x + .062 * k, s.fy(x + .062 * k, z + .036 * k) - .001, z + .035 * k)], [.002 * k, .0035 * k, .001 * k], 4, mi=1))


def mob_blob():
    m = plan_blob('mob_blob'); s = Esc(m, True); s.E('c1', 'body', (0, 0, .20), (.47, .46, .23)).E('c1', 'body', (0, 0, .33), (.37, .36, .30), .10).C('c1', 'body', (0, .01, .50), (.03, .05, .76), .17, .020, .12)
    for i in range(9): a = i * TAU / 9 + .3; s.E('c1', 'body', (.45 * math.cos(a), .44 * math.sin(a), .035), (.085 + .03 * math.sin(i * 2.3), .085, .05), .06)
    s.boca([(-.13, .275), (-.06, .240), (.06, .240), (.13, .275)], .021); s.D(lambda P: .006 * wob(P, 9)); s.RF('c1l', lambda P: np.minimum(np.linalg.norm((P - V3(-.16, -.27, .53)) / V3(1.2, 1, .7), axis=-1) - .052, np.linalg.norm(P - V3(-.235, -.27, .44), axis=-1) - .022)); s.fim(2200)
    olho(m, 'body', (.135, .30, .405), .068, .33, .08, s=s, up=48, lo=52); cor(m, 'iris', '#3a5a8a'); bola(m, 'tongue', 'body', (.02, s.fy(.02, .24) + .010, .232), (.045, .022, .016))
    for (x, y, z, r) in ((.30, -.25, .22, .024), (-.36, -.18, .20, .030), (.22, -.23, .56, .018), (-.05, -.24, .60, .014)): bola(m, 'c1l', 'body', (x, y - .035, z), r, seg=8)
    crown(m, 'body', 0, 0, .62, .16); return m


def mob_jelly():
    m = plan_blob('mob_jelly'); m.bone('t', 'body', (0, 0, .55)); s = Esc(m); an = lambda P: np.arctan2(P[..., 1], P[..., 0])
    s.E('c1', 'body', (0, 0, .64), (.42, .42, .37)).X((0, 0, .44), (.37, .37, .26), .03).D(lambda P: .016 * np.cos(an(P) * 10) * sst(.80, .50, P[..., 2])); s.RF('c1l', lambda P: .012 - np.abs(np.sin(an(P) * 5)) * np.hypot(P[..., 0], P[..., 1]) * .12 + .2 * np.maximum(0, P[..., 2] - .93) + .3 * np.maximum(0, .66 - P[..., 2])); s.fim(2400)
    bola(m, 'c2', 'body', (0, 0, .70), (.20, .20, .16))
    for i in range(12): a = TAU * i / 12; r = .33 + .03 * (i % 2); tubo(m, 'c2' if i % 2 else 'c1l', 't', [(math.cos(a + .25 * math.sin(k * 1.6 + i)) * r * (1 - .04 * k), math.sin(a + .25 * math.sin(k * 1.6 + i)) * r * (1 - .04 * k), .58 - .090 * k) for k in range(7)], [.024, .021, .018, .015, .012, .009, .002], 5)
    for i in range(4): a = TAU * i / 4 + .4; tubo(m, 'c2', 't', [(math.cos(a + .3 * k) * (.10 + .02 * (k % 2)), math.sin(a + .3 * k) * (.10 + .02 * (k % 2)), .60 - .085 * k) for k in range(6)], [.050, .058, .046, .052, .034, .006], 6)
    olho(m, 'body', (.13, .28, .735), .056, .34, .08, s=s, up=42, lo=48); cor(m, 'iris', '#5a3a9a'); m.anims = [a for a in m.anims if a[0] != 'idle']
    m.anim('idle', 32, {'body': [(0, (0, 0, 0), (0, 0, .10), (1, 1, 1)), (16, (0, 0, 0), (0, 0, .20), (1.08, 1.08, .90)), (32, (0, 0, 0), (0, 0, .10), (1, 1, 1))], 't': [(0, (0, 0, 0), None, (1, 1, 1)), (16, (0, 0, 0), None, (.85, .85, 1.15)), (32, (0, 0, 0), None, (1, 1, 1))]}); return m


def mob_sprout():
    m = plan_plant('mob_sprout', .3, leaves=(.05, .62)); s = Esc(m); s.E('c1', 'head', (0, 0, .33), (.235, .215, .225)).C('c1', 'head', (0, 0, .45), (0, 0, .60), .13, .050, .07)
    for i, (x, y) in enumerate(((.12, -.04), (-.12, -.04), (.02, .12))): s.T('c1', 'stem', [(x * .8, y * .8, .20), (x * 1.1, y * 1.1 - .01, .09), (x * 1.3, y * 1.4 - .05, .022)], [.070, .048, .020], .04)
    s.T('c1', 'head', [(.19, 0, .34), (.29, -.03, .27), (.31, -.08, .18)], [.045, .032, .010], .03, 1); s.D(lambda P: -.007 * np.exp(-((np.mod(P[..., 2] + .012 * np.sin(P[..., 0] * 22), .070) - .035) / .007) ** 2) + .003 * wob(P, 25)); s.boca([(-.065, .262), (-.02, .245), (.03, .243), (.070, .268)], .012); s.R('c1l', (0, -.16, .30), (.13, .12, .12)); s.fim(2300)
    olho(m, 'head', (.082, .34, .365), .040, .36, .05, s=s, up=36, lo=44); cor(m, 'iris', '#6a4a1a')
    for sg, b in ((1, 'leaf.L'), (-1, 'leaf.R')):
        for (a, i, L) in ((0, .55, .33), (.9, .75, .26), (-.8, .35, .24)): folha(m, 'leaf', b, (0, 0, .58), a if sg > 0 else math.pi - a, i, L, .085, .45, 7)
    for i in range(6): a = TAU * i / 6; folha(m, 'pink', 'head', (0, 0, .655), a, .5, .085, .032, .2, 4)
    bola(m, 'gold', 'head', (0, 0, .665), .028); tubo(m, 'leaf', 'head', [(0, 0, .57), (0, 0, .66)], [.026, .018], 6); [tubo(m, 'c1d', 'head', [(q * .20, .05, .30 - .05 * i), (q * .27, .07, .26 - .06 * i)], [.007, .001], 4) for q in (1, -1) for i in range(3)]; crown(m, 'head', 0, 0, .52, .12); return m


def mob_bug():
    L = ((.22, -.12), (.26, .04), (.22, .2)); m = plan_multileg('mob_bug', bz=.22, legs=L); s = Esc(m); s.E('c1', 'body', (0, .08, .19), (.335, .385, .265)).X((0, .08, .0), (.6, .6, .155), .015).X((0, .40, .40), (.012, .50, .30), .012); s.D(lambda P: -.004 * np.exp(-((np.mod(np.abs(P[..., 0]), .075) - .037) / .006) ** 2) * (P[..., 2] > .2)); s.fim(1700)
    b = Esc(m); b.E('dark', 'body', (0, .07, .155), (.29, .34, .065)).E('dark', 'body', (0, -.255, .215), (.205, .115, .125), .02).E('dark', 'body', (0, -.375, .205), (.118, .085, .085), .015).C('dark', 'body', (.045, -.43, .175), (.020, -.485, .155), .022, .010, .01, mi=1); b.R('c1d', (.13, -.30, .285), (.055, .06, .05), 1); b.fim(1200)
    for (x, y, r) in ((.13, -.04, .056), (.21, .15, .060), (.09, .26, .050)): z = s.fz(x, y); n = V3(x / .335 ** 2, (y - .08) / .385 ** 2, (z - .19) / .265 ** 2); n /= np.linalg.norm(n); m.add('sem_scarab', 'dark', 'body', g_sphere(10, 5), loc=(x, y, z), rot=tuple(Vector((0, 0, 1)).rotation_difference(Vector(n)).to_euler()), scale=(r, r, .010), mirror=True)
    tubo(m, 'dark', 'body', [(.05, -.43, .265), (.10, -.49, .345), (.17, -.50, .395), (.21, -.47, .40)], [.011, .009, .010, .018], 5, mi=1); olho(m, 'body', (.078, .35, .235), .034, .65, 0, s=b, lid=None); cor(m, 'iris', '#30140c')
    for i, (x, y) in enumerate(L): dy = (-.12, .02, .15)[i]; perna(m, 'dark', 'leg%d.L' % i, [(x * .6, y, .15), (x * 1.35, y + dy * .4, .235), (x * 1.75, y + dy, .075), (x * 2.0, y + dy * 1.3, .004)], .030)
    pont(m, 'gold', 'body', (0, -.40, .27), (0, -.50, .47), .034, (0, -.04, 0), n=8, part='opt_scarab', st=6); [pont(m, 'gold', 'body', (0, -.46, .40), (q * .055, -.51, .47), .014, n=5, part='opt_scarab') for q in (1, -1)]; anel(m, 'gold', 'body', (0, .08, .165), .345, .016, sc=(1, 1.15, 1), part='opt_scarab'); crown(m, 'body', 0, .05, .43, .12); return m


def mob_mushroom():
    m = plan_plant('mob_mushroom', .4); an = lambda P: np.arctan2(P[..., 1], P[..., 0]); s = Esc(m); s.E('cloth', 'stem', (0, 0, .17), (.235, .220, .170)).C('cloth', 'stem', (0, 0, .17), (0, .02, .52), .195, .125, .08).E('cloth', 'root', (.105, -.055, .035), (.070, .105, .045), .03, mi=1).C('cloth', 'stem', (.18, -.02, .24), (.265, -.07, .165), .040, .030, .03, mi=1)
    s.D(lambda P: .003 * np.sin(an(P) * 16) * sst(.10, .3, P[..., 2])); s.boca([(-.055, .142), (-.015, .126), (.02, .126), (.058, .144)], .011); s.fim(1500); olho(m, 'stem', (.078, .34, .228), .040, .34, .05, s=s, lid='cloth', up=34, lo=42, roll=.12); cor(m, 'iris', '#7a3a2a')
    anel(m, 'cloth', 'stem', (0, .02, .40), .155, .020, sc=(1, 1, .5)); c = Esc(m); c.E('c1', 'head', (0, .02, .53), (.395, .385, .305)).X((0, .02, .35), (.38, .37, .165), .03).D(lambda P: .010 * wob(P, 7) + .006 * np.sin(an(P) * 34) * (P[..., 2] < .49) * (np.hypot(P[..., 0], P[..., 1]) < .35)); sp = [(.20, -.30), (-.22, -.24), (.0, -.10), (.33, .06), (-.31, .12), (.06, .25), (-.06, -.38), (.36, -.20), (-.38, -.12), (-.16, .32), (.22, .28)]
    rr = [.075, .065, .080, .060, .068, .070, .038, .036, .040, .044, .048]; c.RF('c1d', lambda P: np.maximum(P[..., 2] - .492, np.hypot(P[..., 0], P[..., 1]) - .355)); c.fim(2300); [mancha(m, c, 'c2', 'head', (x, y, .56 + .33 * math.sqrt(max(0, 1 - (x / .455) ** 2 - (y / .445) ** 2))), (0, 0, .50), r * .92, e=.24) for (x, y), r in zip(sp, rr)]
    q = Esc(m); q.C('cloth', 'root', (.24, .12, 0), (.25, .12, .10), .030, .022).E('c1', 'root', (.25, .12, .115), (.075, .075, .050), .005); q.fim(260); crown(m, 'head', 0, 0, .79, .13); return m


def mob_bird():
    m = plan_flyer('mob_bird', bz=.5, wing=(.17, .70), head=(0, -.08, .84)); s = Esc(m); s.E('c1', 'body', (0, .02, .60), (.195, .205, .265), rot=(-.25, 0, 0)).E('c1', 'body', (0, -.06, .70), (.165, .150, .15), .08).C('c1', 'head', (0, -.05, .78), (0, -.09, .92), .125, .110, .06).E('c1', 'head', (0, -.10, .955), (.135, .135, .118), .04).E('c1', 'head', (0, -.185, .995), (.105, .040, .030), .03)
    s.R('c2', (0, -.20, .60), (.150, .17, .235)).R('c2', (.055, -.215, .950), (.072, .060, .072), 1); s.tufo('c1', lambda p, n: p[2] < .80 and p[2] > .42 and n[1] > -.3, (0, .35, -1), .12, .045, 46, .10).tufo('c2', lambda p, n: n[1] < -.4 and p[2] < .76, (0, -.05, -1), .085, .034, 26, .10).tufo('c1', lambda p, n: p[2] > .84 and p[1] > -.10, (0, .6, -.7), .075, .030, 22, .10); s.fim(1900)
    for (part, L, dz, r) in (('sem_gull', .095, -.075, .036), ('opt_gull', .190, -.040, .034)): pont(m, 'orange', 'head', (0, -.205, .945), (0, -.215 - L, .945 + dz), r, (0, -.012, .028), n=9, part=part, st=6, pw=.75); pont(m, 'orange', 'head', (0, -.200, .920), (0, -.205 - L * .72, .920 + dz * .45), r * .62, n=7, part=part)
    [folha(m, 'c1d', 'head', (q * .085, -.115, 1.035), math.pi / 2 - q * .55, 1.15, .135 - .02 * j, .028, .1, 4, 'sem_gull') for q in (1, -1) for j in range(2)]
    asap(m, 'wing.L', (.13, .02, .72), .62, ('c1', 'c1d', 'c2'), inc=.18, w=.060); [folha(m, 'c1d' if i % 2 else 'c1', 'body', (0, .16, .43), math.pi / 2 + (i - 3) * .17, -.35 - .03 * abs(i - 3), .30, .045, .1, 5) for i in range(7)]
    for q in (0,):
        s2 = Esc(m); s2.C('c1', 'body', (.085, -.02, .42), (.095, -.05, .32), .075, .038, .02, mi=1); s2.fim(300); tubo(m, 'orange', 'body', [(.095, -.05, .33), (.095, -.035, .235)], [.022, .018], 7, mi=1)
        for a in (-.5, 0, .5, math.pi): e = (.095 + .085 * math.sin(a), -.04 - .085 * math.cos(a), .205); tubo(m, 'orange', 'body', [(.095, -.035, .235), ((.095 + e[0]) / 2, (-.035 + e[1]) / 2, .236), e], [.017, .014, .011], 6, mi=1); pont(m, 'garra', 'body', e, (e[0] + .02 * math.sin(a), e[1] - .03 * math.cos(a), .165), .011, (0, 0, .012), n=5, mi=1)
    olho(m, 'head', (.060, .36, .965), .036, .38, 0, s=s, up=26, lo=44, roll=-.2, sclera='gold', ir=.95); cor(m, 'iris', '#f0b020'); crown(m, 'head', 0, -.09, 1.055, .11); return m


def mob_bat():
    m = plan_flyer('mob_bat', bz=.6, wing=(.15, .7), head=(0, 0, .8)); s = Esc(m); s.E('c1', 'body', (0, .02, .64), (.150, .135, .185)).E('c1', 'body', (0, -.04, .82), (.145, .135, .125), .05).E('c1', 'body', (0, -.155, .785), (.062, .050, .045), .03).E('c1', 'body', (0, -.115, .735), (.045, .045, .024), .015).E('c1', 'body', (0, -.180, .815), (.034, .018, .026), .015)
    for j in range(2): s.X((.013, -.202, .800), (.006, .014, .007), .003, mi=1)
    s.boca([(-.045, .752), (0, .760), (.045, .752)], .008); s.R('c1l', (0, -.10, .62), (.095, .10, .13)); s.tufo('c1l', lambda p, n: n[1] < -.3 and .56 < p[2] < .74, (0, -.1, -1), .075, .030, 20).tufo('c1', lambda p, n: p[2] < .82 and n[1] > -.3, (0, .1, -1), .08, .032, 34); s.fim(1700)
    for (r, role, y) in ((1., 'c1', 0), (.72, 'membrana', -.016)): m.add('body', role, 'body', g_lathe([(.060 * r, 0), (.078 * r, .06 * r), (.050 * r, .15 * r), (.002, .235 * r)], 10), loc=(.088, -.02 + y, .895), rot=(-.12, .34, 0), scale=(1, .34, 1), mirror=True)
    asa(m, 'wing.L', (.10, .02, .72), [(.60, -.02, .96), (.74, .03, .70), (.54, .06, .48), (.33, .07, .44)], 'c1d', 'c1', (.09, .06, .53), r=.017); [pont(m, 'dente', 'body', (.022, -.170, .762), (.024, -.172, .705), .009, mi=1, n=6)]
    tubo(m, 'c1d', 'body', [(.05, .02, .49), (.055, -.01, .42)], [.022, .013], 6, mi=1); garras(m, 'body', (.055, -.015, .415), .016, .030, .006); olho(m, 'body', (.060, .34, .850), .029, .42, 0, s=s, up=24, lo=40, roll=-.3, pup='v'); cor(m, 'iris', '#ffb020'); crown(m, 'body', 0, 0, .92, .11); return m


def mob_moth():
    m = plan_flyer('mob_moth', bz=.6, wing=(.08, .7), head=(0, -.05, .85)); s = Esc(m); s.E('cloth', 'body', (0, .02, .72), (.095, .095, .115)).C('cloth', 'body', (0, .05, .64), (0, .09, .36), .082, .030, .03).E('cloth', 'head', (0, -.035, .875), (.080, .078, .072), .02); s.D(lambda P: -.008 * np.exp(-((np.mod(P[..., 2], .055) - .027) / .008) ** 2) * (P[..., 2] < .60)); s.RF('c2', lambda P: np.maximum(np.abs(np.mod(P[..., 2], .055) - .027) - .009, P[..., 2] - .60))
    s.tufo('cloth', lambda p, n: .66 < p[2] < .84, lambda p: (p[0] * 4, p[1] * 3, -1), .07, .030, 40, .3).tufo('c2', lambda p, n: .78 < p[2] < .84, lambda p: (p[0] * 6, p[1] * 6, -.5), .06, .026, 18, .3); s.fim(1200)
    asa_chata(m, 'wing.L', (.06, .03, .76), [(.02, .05), (.12, .24), (.30, .36), (.47, .38), (.55, .31), (.50, .17), (.44, .04), (.28, -.03), (.03, -.05)], 'c1', 'c2'); asa_chata(m, 'wing.L', (.05, .06, .70), [(.05, .02), (.26, .02), (.40, -.06), (.43, -.20), (.36, -.33), (.27, -.31), (.25, -.44), (.17, -.36), (.03, -.10)], 'c1', 'c2')
    for (x, z, r) in ((.36, .98, .062), (.29, .52, .050)): bola(m, 'c2', 'wing.L', (x, .036, z), (r, .020, r), mi=1); bola(m, 'c1l', 'wing.L', (x, .036, z), (r * .66, .025, r * .66), mi=1); bola(m, 'dark', 'wing.L', (x, .036, z), (r * .34, .030, r * .34), mi=1)
    tubo(m, 'c2', 'head', [(.03, -.08, .93), (.075, -.12, 1.03), (.15, -.12, 1.10)], [.008, .007, .003], 5, mi=1); [pont(m, 'c2', 'head', (.045 + .02 * i, -.10 - .004 * i, .965 + .025 * i), (.045 + .02 * i + q * .030, -.13, .985 + .025 * i - q * .012), .005, n=4, mi=1, st=1) for i in range(5) for q in (1, -1)]
    olho(m, 'head', (.050, .25, .885), .036, .75, 0, s=s, lid=None, ir=1.1); cor(m, 'iris', '#5a2030'); [perna(m, 'c2d', 'body', [(.05, -.05, .70 - .05 * i), (.12, -.13, .66 - .06 * i), (.09, -.15, .56 - .06 * i)], .012) for i in range(3)]; return m


def mob_stump():
    m = plan_plant('mob_stump', .55, leaves=(.3, .5)); an = lambda P: np.arctan2(P[..., 1], P[..., 0]); s = Esc(m); s.C('c1', 'stem', (0, 0, .12), (0, 0, .52), .285, .250, .05).X((0, 0, .86), (.6, .6, .24), .012).X((0, 0, -.16), (.5, .5, .16), .02)
    for i in range(6): a = i * TAU / 6 + .5; s.T('c1', 'root', [(.22 * math.cos(a), .22 * math.sin(a), .13), (.36 * math.cos(a + .1), .36 * math.sin(a + .1), .055), (.50 * math.cos(a + .25 * (-1) ** i), .50 * math.sin(a + .25 * (-1) ** i), .018)], [.090, .052, .012], .05)
    s.D(lambda P: .013 * np.sin(an(P) * 13 + 3 * np.sin(P[..., 2] * 9)) * (P[..., 2] < .60) + .006 * wob(P, 22)); s.X((.105, -.265, .43), (.058, .08, .048), .014, (0, -.35, 0), 1).X((0, -.275, .255), (.135, .10, .060), .014); s.R('boca', (.105, -.20, .43), (.062, .07, .052), 1).R('boca', (0, -.20, .255), (.142, .085, .065)); f = lambda P: np.hypot(P[..., 0], P[..., 1]); s.RF('c1l', lambda P: np.maximum(.603 - P[..., 2], f(P) - .238)).RF('c1d', lambda P: np.maximum(.603 - P[..., 2], np.maximum(np.abs(np.mod(f(P), .058) - .029) - .006, f(P) - .225))); s.E('c1', 'stem', (0, -.285, .365), (.030, .035, .040), .03).E('c1', 'stem', (.10, -.262, .490), (.075, .035, .020), .02, (0, .30, 0), 1); s.fim(3600)
    for i in range(6): x = (i - 2.5) * .040; pont(m, 'wood', 'stem', (x, -.268, .312 - abs(x) * .2), (x * .95, -.275, .255), .016, n=4, st=2)
    for i in range(5): x = (i - 2) * .042; pont(m, 'wood', 'stem', (x, -.275, .198 + abs(x) * .2), (x, -.282, .245), .015, n=4, st=2)
    bola(m, 'glow', 'stem', (.105, -.215, .43), .028, 'eyes', 1)
    for sg, b in ((1, 'leaf.L'), (-1, 'leaf.R')):
        q = lambda x, y, z: (sg * x, y, z); tubo(m, 'c1', b, [q(.24, 0, .42), q(.36, -.02, .50), q(.44, -.06, .47), q(.54, -.13, .56)], [.062, .050, .044, .032], 9); [pont(m, 'c1', b, q(.53, -.125, .55), q(.60 + .05 * i, -.20 + .05 * i, .68 - .07 * i), .020, (0, 0, .015), n=6) for i in range(3)]; pont(m, 'c1', b, q(.40, -.04, .49), q(.46, .06, .63), .022, n=6)
        for i in range(8): folha(m, 'c2', b, q(.45 + .02 * (i % 3), .05 - .02 * (i % 2), .62), i * .8, .5, .10, .036, .3, 5)
    for i in range(12): folha(m, 'c2', 'head', (.10, .10, .60), i * TAU / 12 * 1.6, .35 + .5 * (i % 3) / 2, .16 - .02 * (i % 3), .045, .4, 5)
    for (x, y, z, r) in ((-.12, .10, .60, .06), (-.19, .05, .60, .04)): tubo(m, 'cloth', 'head', [(x, y, z), (x, y, z + r)], r * .28, 6); m.add('body', 'red', 'head', dome(r, r * .8, math.pi / 2, 10, 3), loc=(x, y, z + r * .8))
    crown(m, 'stem', 0, 0, .60, .16); return m


def mob_crab():
    L = ((.3, -.02), (.32, .1), (.28, .2)); m = plan_multileg('mob_crab', bz=.25, legs=L, claws=(.27, -.13, .28)); s = Esc(m); s.E('c1', 'body', (0, .04, .305), (.355, .255, .130)).E('c1', 'body', (.17, -.02, .325), (.17, .17, .105), .05, mi=1).E('c1', 'body', (0, -.13, .245), (.20, .10, .065), .03)
    rg = random.Random(5); B = [(rg.uniform(-.27, .27), rg.uniform(-.14, .22)) for _ in range(20)]; s.D(lambda P: -.011 * np.max([np.exp(-((P[..., 0] - x) ** 2 + (P[..., 1] - y) ** 2) / .0007) for x, y in B], 0) * (P[..., 2] > .30) + .003 * wob(P, 26)); s.R('c2', (0, .02, .12), (.36, .30, .13)); s.fim(2300)
    [pont(m, 'c1d', 'body', (.33 * math.cos(a), .04 + .235 * math.sin(a), .315), (.40 * math.cos(a), .04 + .29 * math.sin(a), .335), .022, n=5, mi=1) for a in (-.55, -.25, .05, .35)]; [tubo(m, 'c1d', 'body', [(.02 + .03 * i, -.215, .255), (.025 + .03 * i, -.240, .215), (.015 + .02 * i, -.235, .185)], [.018, .016, .006], 5, mi=1) for i in range(2)]
    tubo(m, 'c1', 'body', [(.085, -.17, .36), (.10, -.20, .43), (.105, -.205, .475)], [.024, .018, .024], 7, mi=1); olho(m, 'body', (.105, -.208, .505), .042, .25, .05, up=30, lo=45, pup='h'); cor(m, 'iris', '#30302a'); pinca(m, 'claw.L', (.27, -.10, .27), (.385, -.30, .31), .125)
    for i, (x, y) in enumerate(L): dy = (-.03, .05, .14)[i]; perna(m, 'c1', 'leg%d.L' % i, [(x * .85, y, .265), (x * 1.45, y + dy, .345), (x * 1.75, y + dy * 1.5, .16), (x * 1.70, y + dy * 1.8, .0)], .040)
    crown(m, 'body', 0, .05, .42, .12); return m


def mob_scorpion():
    L = ((.22, -.05), (.25, .08), (.22, .2)); m = plan_multileg('mob_scorpion', bz=.22, legs=L, claws=(.15, -.22, .24), tail=(0, .28, .27)); s = Esc(m); s.E('c1', 'body', (0, -.20, .245), (.165, .165, .085)); [s.E('c1', 'body', (0, -.06 + .085 * i, .25), (.205 - .014 * i, .070, .092 - .004 * i), .008) for i in range(5)]
    s.C('c1', 'body', (.045, -.33, .235), (.03, -.40, .215), .036, .018, .01, mi=1); s.R('c2', (0, .05, .14), (.22, .45, .07)); s.D(lambda P: .003 * wob(P, 35)); s.fim(1900); t = Esc(m); Q = [(0, .33, .27), (0, .43, .33), (0, .515, .43), (0, .545, .55), (0, .505, .66), (0, .42, .745)]
    for i, p in enumerate(Q): t.E('c1', 'tail', p, (.075 - .006 * i, .068 - .003 * i, .064 - .003 * i), .010, (.35 + i * .42, 0, 0))
    t.E('c1d', 'tail', (0, .325, .785), (.054, .068, .054), .010); t.fim(1300); pont(m, 'c2', 'tail', (0, .285, .800), (0, .175, .690), .030, (0, -.015, .035), n=8, st=6)
    pinca(m, 'claw.L', (.13, -.25, .235), (.275, -.44, .27), .095); [bola(m, 'dark', 'body', (.022 + .05 * i, -.265 - .035 * (i == 0) - .02, .325 - .035 * i), .020 - .006 * i, 'eyes', 1, 8) for i in range(3)]; [bola(m, 'glow', 'body', (.026, -.312, .334), .008, 'eyes', 1, 6)]
    for i, (x, y) in enumerate(L): dy = (-.06, .05, .16)[i]; perna(m, 'c1d', 'leg%d.L' % i, [(x * .7, y, .235), (x * 1.55, y + dy, .335), (x * 2.0, y + dy * 1.4, .15), (x * 2.2, y + dy * 1.6, .0)], .030)
    crown(m, 'body', 0, -.10, .325, .10); return m


def mob_spider():
    L = ((.2, -.12), (.24, -.03), (.24, .07), (.2, .16)); m = plan_multileg('mob_spider', bz=.3, legs=L); s = Esc(m); s.E('c1', 'body', (0, .20, .39), (.235, .285, .210)).E('c1', 'body', (0, -.12, .305), (.150, .155, .100), .03).E('c1', 'body', (0, -.215, .325), (.095, .075, .075), .03); s.D(lambda P: .004 * wob(P, 26))
    s.RF('c2', lambda P: np.maximum(np.minimum(np.abs(P[..., 0]) + .55 * np.abs(P[..., 1] - .11) - .062, np.abs(P[..., 0]) + .55 * np.abs(P[..., 1] - .28) - .075), .45 - P[..., 2])).RF('c1d', lambda P: np.maximum(np.maximum(np.abs(np.mod(P[..., 1] + np.abs(P[..., 0]) * .7, .13) - .065) - .022, .03 - P[..., 1]), np.abs(P[..., 0]) * -1 + .10))
    s.tufo('c1d', lambda p, n: p[1] > .02 and n[2] > -.3 and abs(p[0]) > .09, lambda p: (p[0] * 2, 1, .1), .065, .016, 46, .7).tufo('c1', lambda p, n: -.24 < p[1] < 0 and n[2] > 0, (0, .7, .2), .045, .013, 22, .7); s.fim(2300)
    ch = Esc(m); ch.C('c1d', 'body', (.042, -.265, .300), (.050, -.300, .205), .040, .030, .01, mi=1).C('c1d', 'body', (.105, -.23, .28), (.135, -.36, .26), .024, .020, .01, mi=1); ch.fim(500); pont(m, 'garra', 'body', (.050, -.300, .200), (.022, -.310, .120), .018, (.012, -.01, 0), n=7, mi=1, st=5)
    for (x, z, r) in ((.032, .345, .027), (.080, .355, .019), (.040, .392, .015), (.085, .392, .012)): y = s.fy(x, z); bola(m, 'glow' if r > .015 else 'dark', 'body', (x, y + r * .2, z), r, 'eyes', 1, 9)
    for i, (x, y) in enumerate(L):
        dy = (-.24, -.09, .09, .26)[i]; P = [(x * .55, y, .31), (x * 1.55, y + dy * .55, .56), (x * 2.35, y + dy, .30), (x * 2.75, y + dy * 1.3, .0)]; perna(m, 'c1d', 'leg%d.L' % i, P, .037)
        for j in range(4): a = V3(*P[1]) * (1 - j / 4) + V3(*P[2]) * (j / 4); pont(m, 'c1', 'leg%d.L' % i, tuple(a), tuple(a + V3(.035, 0, .040)), .0055, n=3, mi=1, st=1)
        a = (V3(*P[1]) + V3(*P[2])) / 2; bola(m, 'c2', 'leg%d.L' % i, P[1], .030, mi=1, seg=8, rings=5)
    crown(m, 'body', 0, .15, .575, .12); return m


def mob_snail():
    m = plan_chain('mob_snail', 3, start=(0, .25, .08), step=(0, -.22, 0), wave='pitch', amp=6); s = Esc(m, True); s.C('c2', 's0', (0, .48, .025), (0, .20, .065), .020, .105, .05).C('c2', 's1', (0, .20, .065), (0, -.18, .080), .110, .100, .04).T('c2', 's2', [(0, -.18, .080), (0, -.31, .15), (0, -.40, .265)], [.100, .085, .070], .04).E('c2', 's2', (0, -.425, .275), (.080, .080, .070), .03).C('c2', 's2', (.045, -.485, .235), (.055, -.525, .205), .018, .013, .01, mi=1)
    s.E('c2', 's1', (0, .05, .015), (.165, .42, .028), .03).D(lambda P: .005 * wob(P, 26) + .006 * np.sin(P[..., 1] * 60) * (P[..., 2] < .04)); s.boca([(-.034, .232), (0, .226), (.034, .232)], .006); s.fim(1900); P, Rr = [], []; N = 38
    for i in range(N): t = i / (N - 1); a = -1.95 + t * 15.5; q = .245 * math.exp(-t * 1.85); P.append((.012 + .115 * sst(.25, 1, t), .12 + q * math.cos(a), .385 + q * math.sin(a))); Rr.append(q * .44 * (1 + .04 * math.sin(i * 2.4)) + .004)
    tubo(m, 'c1', 's0', P, Rr, 10, mi=1); bola(m, 'c1d', 's0', (0, .12, .385), (.060, .185, .185), seg=16, rings=10); bola(m, 'c1', 's0', (0, .115, .175), (.115, .15, .085))
    tubo(m, 'c2', 's2', [(.035, -.43, .32), (.075, -.47, .43), (.090, -.485, .50)], [.020, .015, .020], 7, mi=1); olho(m, 's2', (.092, -.490, .525), .034, .15, .05, lid='c2', up=40, lo=46); cor(m, 'iris', '#3a2a1a')
    for i in range(7): a = -.35 + i * .52; m.add('opt_crystal', 'glow' if i % 2 else 'c1l', 's0', g_crystal(6, .15 + .05 * (i % 3), .036, .06), loc=(.03 * (-1) ** i, .12 + .30 * math.cos(a), .385 + .30 * math.sin(a)), rot=(a - math.pi / 2, .2 * (-1) ** i, 0), smooth=False)
    return m


def demonio(name, garg):   # diabrete e gárgula
    m = plan_flyer(name, bz=.55, wing=(.14, .78) if not garg else (.18, .85), head=(0, 0, .9) if not garg else (0, -.05, .97)); s = Esc(m); k = 1.25 if garg else 1.; H = .955 if not garg else 1.035; hy = 0 if not garg else -.08
    s.E('c1', 'body', (0, 0, .70), (.125 * k, .100 * k, .115 * k)).E('c1', 'body', (0, -.015, .57), (.110 * k, .100 * k, .100 * k), .06).C('c1', 'head', (0, 0, .78), (0, hy, H - .05), .055 * k, .055 * k, .03).E('c1', 'body', (.055 * k, -.070 * k, .725), (.055 * k, .035 * k, .040 * k), .02, mi=1)
    s.E('c1', 'head', (0, hy - .01, H), (.125, .120, .108)).E('c1', 'head', (0, hy - .075, H - .055), (.085, .070, .050), .03).E('c1', 'head', (0, hy - .105, H + .032), (.095, .035, .022), .02).E('c1', 'head', (0, hy - .135, H - .008), (.018, .030, .022), .015).E('c1', 'head', (.062, hy - .080, H - .022), (.035, .035, .025), .02, mi=1)
    s.T('c1', 'body', [(.125 * k, 0, .765), (.215 * k, .02, .62), (.205 * k, -.105 * k, .525)], [.044 * k, .036 * k, .026 * k], .03, 1); s.T('c1', 'body', [(.065 * k, -.01, .53), (.125 * k, -.105 * k, .42), (.105 * k, -.02, .285)], [.060 * k, .042 * k, .028 * k], .03, 1); s.C('c1', 'body', (.105 * k, -.02, .275), (.110 * k, -.105 * k, .245), .034 * k, .026 * k, .02, mi=1); s.E('c1', 'body', (.205 * k, -.125 * k, .505), (.030 * k, .034 * k, .036 * k), .015, mi=1)
    s.boca([(-.070, H - .058), (-.035, H - .082), (.035, H - .082), (.070, H - .058)], .010); s.D(lambda P: (.006 if garg else .002) * wob(P, 28)); garg or s.R('c1l', (0, -.09, .60), (.075, .06, .12)); s.fim(2600)
    garras(m, 'body', (.110 * k, -.125 * k, .240), .022 * k, .040, .009); [pont(m, 'garra', 'body', (.205 * k + .018 * i, -.145 * k, .485), (.200 * k + .022 * i, -.175 * k, .435), .009, n=5, mi=1) for i in (-1, 0, 1)]; dentes(m, 'dente', 'head', [(x, s.fy(x, H - .082) + .012, H - .070) for x in (-.044, -.015, .015, .044)], .026, .008); [pont(m, 'dente', 'head', (q * .055, s.fy(q * .05, H - .075) + .010, H - .080), (q * .058, s.fy(q * .05, H - .075) - .004, H - .035), .010, n=5) for q in (1, -1)]
    if garg: pont(m, 'c1d', 'head', (.075, hy + .01, H + .075), (.150, hy + .19, H + .165), .034, (.03, .01, .055), n=8, mi=1, st=7, pw=.8); pont(m, 'c1d', 'head', (.045, hy - .06, H + .085), (.060, hy - .04, H + .165), .018, n=6, mi=1); [pont(m, 'c1d', 'body', (0, .09 + .01 * i, .80 - .075 * i), (0, .175 + .012 * i, .83 - .080 * i), .024, n=5) for i in range(5)]
    else: pont(m, 'c2', 'head', (.065, hy - .02, H + .080), (.105, hy - .06, H + .245), .030, (.040, .035, 0), n=8, mi=1, st=7, pw=.8)
    m.add('body', 'c1', 'head', g_lathe([(.018, 0), (.034, .05), (.022, .11), (.001, .185)], 8), loc=(.108, hy, H + .005), rot=(-.25, 1.15, 0), scale=(1, .4, 1), mirror=True)
    asa(m, 'wing.L', (.09 * k, .09, .77), [(.50 * k, .13, 1.03 + .06 * garg), (.60 * k, .18, .80), (.47 * k, .20, .60), (.28 * k, .18, .54)], 'c1d', 'c1', (.06, .10, .60), r=.018 * k); q = bez((0, .07, .53), (0, .38, .34), (.14, .40, .62), 8); tubo(m, 'c1', 'body', q, [.032, .028, .024, .020, .017, .015, .012, .010, .008], 7); m.add('body', 'c2' if not garg else 'c1d', 'body', g_lathe([(.002, -.02), (.042, 0), (.022, .05), (.001, .10)], 4), loc=q[-1], rot=(0, .2, 0), scale=(1, .35, 1))
    if garg: olho(m, 'head', (.046, .30, H + .002), .025, .32, 0, s=s, up=20, lo=30, roll=-.3, glow=True)
    else: olho(m, 'head', (.047, .35, H + .002), .029, .32, 0, s=s, up=24, lo=40, roll=-.32, pup='v', sclera='gold'); cor(m, 'iris', '#e84a18')
    return m
def mob_imp(): return demonio('mob_imp', False)
def mob_gargoyle(): return demonio('mob_gargoyle', True)


def saia(s, role, bone, z0, z1, r0, r1, n=9, am=.05, pw=1.6, y=0., k=.02, esp_=.8):   # saia/manto com pregas: r0 em cima (z1), r1 embaixo (z0)
    f = lambda P: (np.hypot(P[..., 0], (P[..., 1] - y) / esp_) - (r0 + (r1 - r0) * np.clip((z1 - P[..., 2]) / (z1 - z0), 0, 1) ** pw) * (1 + am * np.clip((z1 - P[..., 2]) / (z1 - z0), 0, 1) * np.sin(np.arctan2(P[..., 1] - y, P[..., 0]) * n + 1.5 * np.sin(P[..., 2] * 4)))) * .8
    R = max(r0, r1) * 1.12; return s.F(role, bone, lambda P: np.maximum(np.maximum(f(P), P[..., 2] - z1), z0 + .02 * np.sin(np.arctan2(P[..., 1] - y, P[..., 0]) * n * 1.0) - P[..., 2]), (-R, y - R, z0 - .03), (R, y + R, z1 + .02), k)


def mob_angel():
    m = plan_flyer('mob_angel', bz=.55, wing=(.10, .85), head=(0, 0, 1.0)); cor(m, 'skin_a', '#ffe0c8'); s = Esc(m); s.C('skin_a', 'head', (0, 0, .94), (0, -.005, 1.03), .038, .038, .02); rosto(m, s, 'head', (0, -.015, 1.115), 1.12, 'skin_a', '#4a90d8', boca='pink'); s.T('skin_a', 'body', [(.150, 0, .885), (.205, .01, .745), (.115, -.150, .720)], [.040, .032, .022], .02, 1).E('skin_a', 'body', (.085, -.165, .735), (.036, .026, .030), .012, mi=1); s.fim(2000)
    v = Esc(m); v.E('c2', 'body', (0, 0, .865), (.120, .085, .110)); saia(v, 'c2', 'body', .22, .86, .100, .250, 9, .07, y=.01, k=.05); v.E('c2', 'body', (.140, .0, .885), (.062, .058, .056), .02, mi=1); v.RF('gold', lambda P: np.abs(P[..., 2] - .775) - .018).RF('gold', lambda P: P[..., 2] - .262).RF('gold', lambda P: np.maximum(np.abs(P[..., 0]) - .016, np.maximum(P[..., 1], .775 - P[..., 2]))); v.fim(1900)
    h = Esc(m); h.E('c1', 'head', (0, .022, 1.150), (.122, .128, .125)).E('c1', 'head', (0, .08, 1.02), (.110, .070, .16), .05).X((0, -.135, 1.105), (.085, .105, .115), .012).D(lambda P: .007 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 17 + 14 * P[..., 2])); h.fim(1300); [tubo(m, 'c1', 'head', [(.030 + .025 * i, -.105 + .015 * i, 1.225), (.080 + .016 * i, -.115 + .02 * i, 1.165), (.102 + .008 * i, -.075 + .03 * i, 1.05), (.115, -.055 + .035 * i, .93 + .02 * i)], [.018, .024, .022, .003], 6, mi=1) for i in range(3)]
    s.olhos(); anel(m, 'gold', 'head', (0, .03, 1.385), .135, .013, rot=(.2, 0, 0), seg=26); anel(m, 'glow', 'head', (0, .03, 1.385), .112, .005, rot=(.2, 0, 0), seg=22); asap(m, 'wing.L', (.06, .10, .87), .60, ('white', 'white', 'c1l'), inc=.55, abre=(-1.2, .55), w=.058); [bola(m, 'skin_a', 'body', (.045, -.01, .205), (.026, .050, .026), mi=1)]; return m


def mob_bee():
    m = plan_flyer('mob_bee', bz=.6, wing=(.08, .82), head=(0, -.15, .8)); s = Esc(m); s.E('c1', 'body', (0, -.03, .73), (.150, .145, .140)).E('c1', 'body', (0, .19, .645), (.165, .225, .155), .02, (-.35, 0, 0)).E('c2', 'head', (0, -.205, .775), (.125, .095, .110), .01); u = lambda P: P[..., 1] * .94 - P[..., 2] * .34
    s.D(lambda P: -.008 * np.exp(-((np.mod(u(P) + .02, .072) - .036) / .010) ** 2) * (P[..., 1] > .10)); s.RF('c2', lambda P: np.maximum(np.mod(u(P) + .02, .144) - .072, .10 - P[..., 1])); s.tufo('c1l', lambda p, n: -.16 < p[1] < .08 and p[2] > .62, lambda p: (p[0] * 5, .6, (p[2] - .73) * 5), .060, .024, 70, .6); s.fim(2100)
    pont(m, 'garra', 'body', (0, .385, .575), (0, .515, .505), .026, (0, 0, .01), n=7); bola(m, 'pupila', 'head', (.080, -.225, .800), (.055, .060, .078), 'eyes', 1, 12, 8, (0, .2, 0)); bola(m, 'brilho', 'head', (.092, -.283, .830), (.011, .006, .014), 'eyes', 1, 6, 4); tubo(m, 'c2', 'head', [(.030, -.275, .855), (.055, -.32, .945), (.10, -.39, .975)], [.010, .008, .011], 6, mi=1); [pont(m, 'c2d', 'head', (.030, -.285, .695), (.010, -.315, .660), .015, n=5, mi=1)]
    for (p, az, inc, L, w) in (((.06, .0, .85), .25, .35, .44, .095), ((.05, .05, .83), .75, .20, .32, .075)): folha(m, 'white', 'wing.L', p, az, inc, L, w, .05, 7, mi=1); [tubo(m, 'c1d', 'wing.L', [p, tuple(V3(*p) + V3(math.cos(az + q) * math.cos(inc), math.sin(az + q) * math.cos(inc), math.sin(inc)) * L * .75 + V3(0, 0, .008))], [.006, .001], 4, mi=1) for q in (-.10, .10)]
    [perna(m, 'c2', 'body', [(.07, -.09 + .07 * i, .64), (.16, -.12 + .09 * i, .58), (.13, -.10 + .10 * i, .46)], .017) for i in range(3)]; crown(m, 'head', 0, -.18, .90, .11); return m


def mob_ghost():
    m = plan_float('mob_ghost', bz=.45, arms=(.20, .62)); s = Esc(m); s.E('c1', 'body', (0, 0, .70), (.225, .215, .230)).E('c1', 'body', (0, .0, .52), (.235, .180, .18), .08); saia(s, 'c1', 'body', .14, .60, .205, .300, 8, .15, 1.2, k=.06, esp_=.85); s.X((0, -.01, .10), (.235, .19, .26), .02)
    s.T('c1', 'arm.L', [(.19, -.02, .60), (.30, -.10, .56), (.335, -.24, .52)], [.075, .070, .085], .04, 1).X((.342, -.335, .505), (.062, .085, .062), .01, mi=1).X((0, -.235, .70), (.140, .110, .165), .03); s.C('c1', 'body', (0, .06, .88), (0, .17, .95), .09, .015, .05); s.D(lambda P: .009 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 11 + P[..., 2] * 6) * sst(.62, .30, P[..., 2]) + .004 * wob(P, 13)); s.RF('dark', lambda P: np.linalg.norm((P - V3(0, -.215, .70)) / V3(.140, .125, .165), axis=-1) * .14 - .143); s.fim(3000)
    f = Esc(m); f.E('c2', 'body', (0, -.075, .715), (.098, .080, .118)).E('c2', 'body', (0, -.115, .645), (.060, .045, .050), .03).X((.040, -.160, .728), (.027, .040, .033), .01, mi=1).X((0, -.160, .648), (.026, .040, .036), .01).X((0, -.165, .688), (.010, .020, .014), .005); f.R('boca', (.040, -.135, .728), (.031, .036, .037), 1).R('boca', (0, -.135, .648), (.030, .036, .040)); f.fim(900); bola(m, 'glow', 'body', (.040, -.132, .728), .014, 'eyes', 1, 8)
    for i in range(4): a = V3(.312 + .020 * i, -.265, .50); tubo(m, 'c2', 'arm.L', [tuple(a), tuple(a + V3(.004, -.050, .005)), tuple(a + V3(.004, -.085, -.025)), tuple(a + V3(0, -.095, -.065))], [.011, .010, .008, .002], 5, mi=1)
    h = (-.342, -.345, .47); tubo(m, 'ferro', 'arm.R', [(h[0], h[1], h[2] + .03), (h[0], h[1], h[2] - .05)], .006, 5, 'opt_lure'); m.add('opt_lure', 'ferro', 'arm.R', g_lathe([(.055, 0), (.045, .02), (.008, .055)], 8), loc=(h[0], h[1], h[2] - .10)); bola(m, 'glow', 'arm.R', (h[0], h[1], h[2] - .145), (.036, .036, .045), 'opt_lure'); [tubo(m, 'ferro', 'arm.R', [(h[0] + .044 * math.cos(a), h[1] + .044 * math.sin(a), h[2] - .10), (h[0] + .044 * math.cos(a), h[1] + .044 * math.sin(a), h[2] - .19)], .005, 4, 'opt_lure') for a in (.8, 2.4, 3.9, 5.5)]; m.add('opt_lure', 'ferro', 'arm.R', disk(.055, .014, 10), loc=(h[0], h[1], h[2] - .195))
    return m


def mob_wisp():
    m = plan_float('mob_wisp', bz=.4); s = Esc(m); tw = lambda P: np.arctan2(P[..., 1], P[..., 0]) - P[..., 2] * 5; s.E('c1', 'body', (0, 0, .32), (.215, .205, .205)).T('c1', 'body', [(0, .02, .42), (.045, .05, .60), (-.03, .07, .74), (.03, .05, .86)], [.155, .100, .050, .004], .06)
    for i in range(7): a = i * TAU / 7; r = .17; s.T('c1', 'body', [(r * math.cos(a), r * math.sin(a), .34), (1.35 * r * math.cos(a + .35), 1.35 * r * math.sin(a + .35), .47 + .05 * (i % 3)), (1.15 * r * math.cos(a + .8), 1.15 * r * math.sin(a + .8), .60 + .07 * (i % 3))], [.080, .046, .003], .05)
    s.D(lambda P: .010 * np.sin(tw(P) * 5)); s.RF('c1l', lambda P: .02 * np.sin(tw(P) * 5) + .014 + .10 * np.maximum(0, P[..., 2] - .50)); s.fim(2400); bola(m, 'c2', 'body', (.062, s.fy(.062, .345) + .012, .345), (.040, .018, .052), 'eyes', 1); bola(m, 'dark', 'body', (.060, s.fy(.062, .345) - .002, .340), (.020, .010, .030), 'eyes', 1); bola(m, 'dark', 'body', (0, s.fy(0, .265) + .006, .265), (.032, .012, .017), 'eyes')
    for i in range(6): a = i * 1.9; m.add('body', 'c2', 'body', g_crystal(4, .055, .014, .02), loc=(.29 * math.cos(a), .29 * math.sin(a), .22 + .085 * i), smooth=False)
    return m


def mob_eye():
    m = plan_float('mob_eye', bz=.5); s = Esc(m); s.E('c1', 'body', (0, .02, .60), (.315, .300, .310)).X((0, -.27, .60), (.225, .200, .200), .03); s.T('c1', 'body', [(-.235, -.20, .60), (-.12, -.265, .755), (.12, -.265, .755), (.235, -.20, .60)], [.030, .050, .050, .030], .03).T('c1', 'body', [(-.235, -.20, .60), (-.12, -.265, .440), (.12, -.265, .440), (.235, -.20, .60)], [.030, .042, .042, .030], .03); s.D(lambda P: .010 * wob(P, 13) + .004 * wob(P, 34)); s.R('c1d', (0, .22, .72), (.26, .16, .24)); s.fim(2500)
    R = .235; c = (0, -.075, .60); m.add('body', 'olho', 'body', g_sphere(24, 16), loc=c, scale=R); m.add('body', 'c2', 'body', calota(R * 1.012, .56, .56, 24, 3), loc=c); m.add('body', 'c2d', 'body', calota(R * 1.016, .33, .33, 20, 2), loc=c); m.add('body', 'pupila', 'body', calota(R * 1.026, .12, .29, 16, 2), loc=c); bola(m, 'brilho', 'body', (-.055, -.295, .680), (.022, .012, .022)); rg = random.Random(3)
    for i in range(14): a = TAU * i / 14 + rg.uniform(-.1, .1); q = lambda d, da: (c[0] + R * 1.004 * math.sin(d) * math.cos(a + da), c[1] - R * 1.004 * math.cos(d), c[2] + R * 1.004 * math.sin(d) * math.sin(a + da)); tubo(m, 'red', 'body', [q(1.15, 0), q(.95, .07 * (-1) ** i), q(.78, -.05), q(.64, .05)], [.0045, .0038, .0028, .0008], 4)
    for i in range(9): a = TAU * i / 9; P = bez((math.cos(a) * .24, .13, .60 + math.sin(a) * .24), (math.cos(a) * .50, .22, .60 + math.sin(a) * .46), (math.cos(a + .5) * .58, .06 + .1 * (i % 2), .60 + math.sin(a + .5) * .53), 7); tubo(m, 'c1', 'body', P, [.050, .046, .040, .033, .026, .019, .012, .003], 7); [bola(m, 'c1l', 'body', (P[j][0], P[j][1] - .030 + .003 * j, P[j][2]), .013 - .001 * j, seg=6, rings=4) for j in (2, 3, 4, 5)]
    for i in range(7): x = (i - 3) * .058; pont(m, 'dark', 'body', (x, -.285 + abs(x) * .3, .785 - abs(x) * .55), (x * 1.3, -.335 + abs(x) * .3, .85 - abs(x) * .55), .008, n=4)
    return m


def mob_elemental():
    m = plan_float('mob_elemental', bz=.3, arms=(.25, .88)); s = Esc(m); an = lambda P: np.arctan2(P[..., 1], P[..., 0]) - P[..., 2] * 6; s.E('c1', 'body', (0, .0, .84), (.215, .145, .150)).E('c1', 'body', (.09, -.085, .875), (.095, .060, .065), .04, mi=1).E('c1', 'body', (0, 0, .68), (.140, .110, .13), .07).T('c1', 'body', [(0, 0, .62), (.05, .04, .44), (-.04, .02, .27), (.05, -.03, .10)], [.150, .125, .080, .006], .06)
    s.C('c1', 'body', (0, 0, .95), (0, -.02, 1.06), .062, .062, .04).E('c1', 'body', (0, -.03, 1.115), (.105, .110, .115), .02).E('c1', 'body', (0, -.105, 1.075), (.060, .040, .045), .03).E('c1', 'body', (0, -.115, 1.145), (.078, .028, .018), .02); s.E('c1', 'arm.L', (.245, 0, .905), (.095, .090, .085), .03, mi=1).T('c1', 'arm.L', [(.26, 0, .88), (.355, .02, .72), (.375, -.13, .585)], [.068, .055, .050], .03, 1).E('c1', 'arm.L', (.378, -.165, .555), (.062, .068, .068), .02, mi=1); [s.C('c1', 'arm.L', (.345 + .032 * i, -.205, .535), (.340 + .034 * i, -.235, .470), .020, .014, .012, mi=1) for i in range(3)]
    s.D(lambda P: .010 * np.sin(an(P) * 4) * sst(.70, .45, P[..., 2]) + .008 * wob(P, 12)); s.X((.043, -.150, 1.115), (.028, .034, .015), .008, (0, .25, 0), 1); s.RF('c2', lambda P: (np.abs(wob(P, 6.5, 2.2)) - .075) * .05 + .02 * (P[..., 2] > 1.02)).RF('c1l', lambda P: np.maximum(.014 + .02 * np.sin(an(P) * 4), P[..., 2] - .62)); s.R('dark', (.043, -.135, 1.115), (.032, .030, .019), 1); s.fim(3200); bola(m, 'glow', 'body', (.043, -.122, 1.115), (.020, .012, .011), 'eyes', 1)
    for i in range(9): a = (i - 4) * .30; pont(m, 'c2', 'body', (math.sin(a) * .085, .01 + .02 * (i % 2), 1.185 - .035 * abs(a)), (math.sin(a) * .21, .08 + .06 * (i % 2), 1.335 - .09 * abs(a)), .030, (.0, -.02, 0), n=6)
    m.add('body', 'c2', 'body', g_crystal(6, .11, .045, .04), loc=(0, -.145, .775), rot=(.1, 0, 0), smooth=False); [pont(m, 'c2', 'arm.L', (.265 + .035 * i, .01, .96 - .02 * i), (.31 + .06 * i, .06, 1.08 - .05 * i), .024, n=5, mi=1) for i in range(3)]; [m.add('body', 'c1l', 'body', g_crystal(4, .07, .02, .025), loc=(.30 * math.cos(a), .30 * math.sin(a), .22 + .06 * i), smooth=False) for i, a in enumerate((.3, 2.2, 4.0, 5.4))]; return m


def mob_crystal():
    m = plan_float('mob_crystal', bz=.4); A = lambda role, h, r, t, loc, rot=(0, 0, 0), n=6: m.add('body', role, 'body', g_crystal(n, h, r, t), loc=loc, rot=rot, smooth=False); A('c1', .98, .215, .34, (0, .02, .17)); rg = random.Random(8)
    for i in range(9):
        a = TAU * i / 9 + .2; h = rg.uniform(.30, .62); h *= .55 if math.sin(a) < -.6 else 1; A('c1l' if i % 3 == 0 else 'c1' if i % 2 else 'c1d', h, .055 + .05 * h, h * .4, (.15 * math.cos(a), .15 * math.sin(a) + .02, .30), (-.62 * math.sin(a), .62 * math.cos(a), 0), 5 + i % 2)
    for i in range(6): a = TAU * i / 6 + .5; A('c1d', .24, .055, .12, (.10 * math.cos(a), .10 * math.sin(a), .33), (math.pi - .5 * math.sin(a) * -1, .5 * math.cos(a) * -1, 0), 5)
    s = Esc(m); s.E('c1d', 'body', (0, -.135, .555), (.145, .125, .125)).E('c1d', 'body', (0, -.195, .615), (.125, .035, .024), .02).E('c1d', 'body', (0, -.200, .490), (.070, .030, .030), .02).X((.055, -.225, .570), (.036, .040, .020), .008, (0, .25, 0), 1).X((0, -.230, .500), (.045, .030, .010), .006); s.R('dark', (.055, -.20, .570), (.042, .035, .026), 1).R('dark', (0, -.20, .500), (.050, .035, .014)); s.fim(700); bola(m, 'glow', 'body', (.055, -.188, .570), (.024, .012, .014), 'eyes', 1)
    [m.add('body', 'c2' if i % 2 else 'c1l', 'body', g_crystal(5, .12, .030, .05), loc=(.40 * math.cos(a), .34 * math.sin(a), .38 + .12 * (i % 3)), rot=(.3, .3 * i, 0), smooth=False) for i, a in enumerate((.2, 1.4, 2.7, 3.9, 5.2))]; return m


def mob_queen():
    m = plan_float('mob_queen', bz=.2, arms=(.150, 1.04)); cor(m, 'skin_q', '#e8f8ff'); s = Esc(m); s.C('skin_q', 'body', (0, 0, 1.05), (0, -.005, 1.16), .038, .036, .02).E('skin_q', 'body', (0, -.02, 1.045), (.115, .070, .055), .04); rosto(m, s, 'body', (0, -.015, 1.245), 1.05, 'skin_q', '#38b0e8', boca='c1d'); s.T('skin_q', 'arm.L', [(.150, 0, 1.050), (.225, .01, .885), (.300, -.105, .775)], [.036, .030, .022], .02, 1).E('skin_q', 'arm.L', (.312, -.130, .760), (.022, .030, .032), .012, mi=1); s.fim(2100)
    v = Esc(m); v.E('c1', 'body', (0, 0, .935), (.115, .085, .115)).E('c1', 'body', (.048, -.060, .985), (.052, .045, .046), .02, mi=1); saia(v, 'c1', 'body', .0, .88, .085, .440, 11, .07, 1.7, k=.05, esp_=.92); v.RF('c1l', lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) - .03 - .26 * np.maximum(0, .86 - P[..., 2]), P[..., 2] - .86), P[..., 1])).RF('c2', lambda P: P[..., 2] - .045).RF('c2', lambda P: np.abs(P[..., 2] - .855) - .016); v.fim(2600)
    for i in range(13): a = math.pi * (i / 12) ; r = .15; m.add('body', 'c2' if i % 2 else 'c1l', 'body', g_crystal(4, .17 + .10 * abs(math.cos(a)), .024, .10), loc=(r * math.cos(a), .02 + r * .55 * math.sin(a), 1.06), rot=(-.55 * math.sin(a), .75 * math.cos(a), 0), smooth=False)
    h = Esc(m); h.E('c1l', 'body', (0, .025, 1.275), (.115, .122, .118)).T('c1l', 'body', [(0, .10, 1.24), (.03, .15, 1.02), (-.02, .17, .80), (.02, .20, .60)], [.100, .085, .060, .008], .05).X((0, -.135, 1.225), (.083, .110, .112), .010).D(lambda P: .007 * np.sin(np.arctan2(P[..., 1] - .05, P[..., 0]) * 15 + 9 * P[..., 2])); h.fim(1400); s.olhos()
    for i in range(9): a = (i - 4) * .36; hh = .26 - .035 * abs(i - 4); m.add('body', 'c2', 'body', g_crystal(5, hh, .022, hh * .6), loc=(.105 * math.sin(a), .02 - .105 * math.cos(a), 1.335), rot=(.12 * math.cos(a), .22 * math.sin(a), 0), smooth=False)
    anel(m, 'c1l', 'body', (0, .02, 1.345), .106, .012, seg=22); tubo(m, 'c2', 'arm.R', [(-.318, -.15, .06), (-.318, -.15, .76), (-.318, -.15, 1.18)], [.010, .014, .015], 7); m.add('body', 'glow', 'arm.R', g_crystal(6, .22, .050, .11), loc=(-.318, -.15, 1.19), smooth=False); [m.add('body', 'c2', 'arm.R', g_crystal(4, .16, .020, .10), loc=(-.318 + .03 * math.cos(a), -.15 + .03 * math.sin(a), 1.16), rot=(-.6 * math.sin(a), .6 * math.cos(a), 0), smooth=False) for a in (0, 1.57, 3.14, 4.71)]
    [m.add('body', 'c2', 'body', g_crystal(5, .20 + .06 * (i % 2), .040, .12), loc=(.42 * math.cos(TAU * i / 9), .39 * math.sin(TAU * i / 9), -.01), rot=(-.35 * math.sin(TAU * i / 9), .35 * math.cos(TAU * i / 9), 0), smooth=False) for i in range(9)]; return m


def mob_lord():
    m = plan_float('mob_lord', bz=.2, arms=(.24, 1.14)); s = Esc(m); s.E('c1', 'body', (0, .01, 1.09), (.215, .150, .155)); saia(s, 'c1', 'body', .0, 1.06, .170, .430, 10, .10, 1.5, k=.06, esp_=.88); s.E('c1', 'body', (0, .0, 1.315), (.150, .165, .170), .05).C('c1', 'body', (0, .06, 1.42), (0, .14, 1.46), .08, .02, .04).X((0, -.150, 1.300), (.098, .125, .128), .02); s.T('c1', 'arm.L', [(.23, 0, 1.13), (.355, .02, .945), (.405, -.140, .800)], [.085, .078, .105], .04, 1).X((.415, -.205, .765), (.080, .085, .080), .012, mi=1)
    s.D(lambda P: .010 * np.sin(np.arctan2(P[..., 1], P[..., 0]) * 13 + P[..., 2] * 3) * sst(1.0, .5, P[..., 2]) + .003 * wob(P, 20)); s.RF('dark', lambda P: np.linalg.norm((P - V3(0, -.130, 1.300)) / V3(.098, .130, .128), axis=-1) * .11 - .112).RF('c2', lambda P: P[..., 2] - .055).RF('c2', lambda P: np.maximum(np.abs(np.abs(P[..., 0]) - .075 - .06 * np.maximum(0, 1.0 - P[..., 2])) - .012, np.maximum(P[..., 1], P[..., 2] - 1.12))); s.fim(3600)
    g = Esc(m); q = (0, -.025, 1.315); g.E('bone', 'body', q, (.082, .085, .092)).E('bone', 'body', (0, -.075, 1.262), (.050, .036, .040), .03).X((.034, -.108, 1.318), (.024, .034, .021), .006, (0, .3, 0), 1).X((0, -.115, 1.280), (.010, .020, .015), .004); g.R('boca', (.034, -.090, 1.318), (.029, .032, .026), 1); g.fim(700); dentes(m, 'dente', 'body', [(x, -.105 + abs(x) * .4, 1.242) for x in (-.032, -.016, 0, .016, .032)], .020, .007); bola(m, 'glow', 'body', (.034, -.084, 1.318), .014, 'eyes', 1, 8)
    pont(m, 'chifre', 'body', (.105, .01, 1.410), (.215, -.02, 1.725), .044, (.110, .035, -.035), n=9, mi=1, st=9, pw=.8)
    for i in range(3): m.add('body', 'c1d' if i else 'steel', 'arm.L', dome(.130 - .012 * i, .090, 1.45, 14, 3), loc=(.245 + .035 * i, .0, 1.150 - .050 * i), rot=(0, .55 + .2 * i, 0), scale=(1, 1.05, 1), mirror=True); pont(m, 'steel', 'arm.L', (.245 + .055 * i, .0, 1.225 - .055 * i), (.300 + .080 * i, .0, 1.360 - .065 * i), .026, n=6, mi=1)
    for i in range(4): a = V3(.385 + .018 * i, -.185, .775); tubo(m, 'bone', 'arm.L', [tuple(a), tuple(a + V3(.004, -.050, -.010)), tuple(a + V3(-.004, -.062, -.055)), tuple(a + V3(-.010, -.035, -.085))], [.012, .011, .009, .003], 5, mi=1)
    x, y = .400, -.232; tubo(m, 'wood', 'arm.L', [(x, y, .02), (x, y, .50), (x + .01, y, 1.05), (x, y, 1.58)], [.013, .017, .017, .015], 7); n = 10; V, F = [], []
    for i in range(n): t = i / (n - 1); a = t * 1.75; w = .075 * (1 - t) ** .7 + .001; c = V3(x, y + .02 - .46 * math.sin(a) * .92, 1.555 + .10 - .10 * math.cos(a) - .30 * t * t); V += [tuple(c + V3(0, 0, w * .6)), tuple(c + V3(.012 * (1 - t), 0, 0)), tuple(c - V3(0, 0, w)), tuple(c - V3(.012 * (1 - t), 0, 0))]
    for i in range(n - 1): F += [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for j in range(4)]
    m.add('body', 'steel', 'arm.L', dois((V, F)), smooth=False); bola(m, 'glow', 'arm.L', (x, y, 1.565), .030, seg=8, sm=False); bola(m, 'gold', 'body', (0, -.150, 1.115), (.036, .018, .036)); bola(m, 'glow', 'body', (0, -.164, 1.115), (.018, .012, .018)); return m


def mob_flytrap():
    m = plan_plant('mob_flytrap', .6, leaves=(.05, .1)); m.bone('jaw', 'head', (0, .10, .62)); s = Esc(m); s.T('leaf', 'stem', [(0, .02, .02), (.05, .05, .20), (.02, .08, .40), (0, .06, .60)], [.075, .055, .050, .058], .03).E('leaf', 'root', (0, .02, .02), (.12, .12, .05), .04); s.D(lambda P: .004 * np.sin(np.arctan2(P[..., 1] - .05, P[..., 0]) * 9)); s.fim(700); [pont(m, 'garra', 'stem', (.05 * math.cos(i * 2.1) + .03, .06 + .05 * math.sin(i * 2.1), .14 + .075 * i), (.12 * math.cos(i * 2.1) + .03, .06 + .12 * math.sin(i * 2.1), .165 + .075 * i), .016, n=5) for i in range(6)]
    h = Esc(m); h.E('c1', 'head', (0, -.08, .665), (.285, .340, .215)).X((0, -.10, .515), (.40, .50, .150), .010).X((0, -.11, .645), (.225, .285, .115), .02).D(lambda P: .006 * wob(P, 14) - .006 * np.exp(-((np.mod(P[..., 0], .09) - .045) / .010) ** 2) * (P[..., 2] > .7)); h.RF('c2', lambda P: np.linalg.norm((P - V3(0, -.11, .645)) / V3(.225, .285, .115), axis=-1) * .15 - .160); vs = [(.12, -.12), (-.15, -.02), (.05, .04), (-.05, -.22), (.18, .06)]; h.RF('c2', lambda P: np.maximum(np.min([np.hypot(P[..., 0] - x, P[..., 1] - y) - .034 for x, y in vs], 0), .75 - P[..., 2])); h.fim(1900)
    j = Esc(m); j.E('c1', 'jaw', (0, -.08, .600), (.270, .325, .170)).X((0, -.08, .745), (.40, .50, .135), .010).X((0, -.10, .625), (.215, .270, .105), .02).D(lambda P: .006 * wob(P, 14)); j.RF('c2', lambda P: np.linalg.norm((P - V3(0, -.10, .625)) / V3(.215, .270, .105), axis=-1) * .15 - .160); j.fim(1300)
    for i in range(11): a = math.pi * (-.05 + 1.10 * i / 10); x, y = math.cos(a), -math.sin(a); pont(m, 'dente', 'head', (x * .262, -.08 + y * .315, .672), (x * .285, -.08 + y * .345, .575), .021, n=6); i < 10 and pont(m, 'dente', 'jaw', (math.cos(a + .17) * .245, -.08 - math.sin(a + .17) * .298, .605), (math.cos(a + .17) * .262, -.08 - math.sin(a + .17) * .322, .690), .018, n=6)
    tubo(m, 'tongue', 'jaw', [(0, .04, .575), (0, -.14, .600), (.01, -.30, .605), (.02, -.42, .555)], [.050, .048, .036, .010], 8); olho(m, 'head', (.105, .30, .775), .038, .30, .30, s=h, up=22, lo=40, roll=-.3, pup='v'); cor(m, 'iris', '#ffd020')
    for i in range(10): a = TAU * i / 10; folha(m, 'leaf', 'head', (.10 * math.cos(a), .10 + .05 * math.sin(a), .62), a, .1 if i % 2 else -.35, .25, .055, .5, 6)
    for sg, b in ((1, 'leaf.L'), (-1, 'leaf.R')):
        for (a, i, L) in ((-.35, .55, .42), (.55, .40, .36), (-1.1, .30, .30)): folha(m, 'leaf', b, (0, .02, .05), a if sg > 0 else math.pi - a, i, L, .090, .55, 7)
    m.anims = [a for a in m.anims if a[0] != 'attack']; m.anim('attack', 12, {'stem': [(0, (0, 0, 0)), (4, (-18, 0, 0)), (7, (25, 0, 0)), (12, (0, 0, 0))], 'jaw': [(0, (12, 0, 0)), (4, (48, 0, 0)), (7, (0, 0, 0)), (12, (12, 0, 0))]}, loop=False)
    for a in m.anims:
        if a[0] == 'idle': a[4]['jaw'] = [(0, (10, 0, 0)), (20, (26, 0, 0)), (40, (10, 0, 0))]
    return m


def mob_mimic():
    m = plan_blob('mob_mimic'); m.bone('lid', 'body', (0, .22, .40)); s = Esc(m); from monstros2 import Bx
    Bx(s, 'c1', 'body', (0, 0, .215), (.300, .220, .185), .02); s.X((0, -.01, .42), (.262, .185, .30), .008); tab = lambda P: np.exp(-((np.mod(P[..., 2], .088) - .044) / .005) ** 2); s.D(lambda P: .008 * tab(P) * (np.abs(P[..., 2] - .21) < .17) + .003 * np.sin(P[..., 0] * 60 + 6 * np.sin(P[..., 2] * 20))); s.RF('boca', lambda P: np.maximum(np.maximum(np.abs(P[..., 0]) - .268, np.abs(P[..., 1] + .0) - .188), .14 - P[..., 2])); s.fim(2000)
    t = Esc(m); t.F('c1', 'lid', lambda P: np.maximum(np.maximum(np.hypot(P[..., 1], np.maximum(0, P[..., 2] - .40) * 1.35) - .222, np.abs(P[..., 0]) - .300), .405 - P[..., 2]), (-.32, -.24, .39), (.32, .24, .58)).X((0, 0, .38), (.265, .19, .12), .01); t.D(lambda P: .007 * np.exp(-((np.mod(np.arctan2(P[..., 2] - .40, P[..., 1]), .52) - .26) / .035) ** 2)); t.RF('boca', lambda P: np.maximum(np.linalg.norm((P - V3(0, 0, .38)) / V3(.265, .19, .12), axis=-1) * .15 - .156, -1)); t.fim(1500)
    for x in (-.215, .215): m.add('body', 'ferro', 'body', ('box', {'sx': .055, 'sy': .462, 'sz': .372}), loc=(x, 0, .215)) if 0 else [tubo(m, 'ferro', 'body', [(x, sy * .232, .045), (x, sy * .232, .385)], [.026, .026], 4) for sy in (1, -1)]; tubo(m, 'ferro', 'lid', [(x, .230 * math.cos(a), .41 + .172 * math.sin(a)) for a in [math.pi * i / 10 for i in range(11)]], .024, 4); [bola(m, 'gold', 'body', (x, -.252, z), .013, seg=7, rings=4) for z in (.09, .21, .33)]
    for z, b in ((.055, 'body'), (.375, 'body'), (.425, 'lid')): tubo(m, 'gold', b, [(-.305, -.225, z), (.305, -.225, z)], .021, 4); [tubo(m, 'gold', b, [(q * .305, -.225, z), (q * .305, .225, z)], .021, 4) for q in (1, -1)]
    lk = Esc(m); lk.E('gold', 'lid', (0, -.248, .440), (.060, .022, .068)).X((0, -.272, .450), (.013, .02, .014), .003).X((0, -.272, .428), (.007, .02, .022), .003); lk.fim(300)
    for i in range(9): x = -.232 + i * .058; pont(m, 'dente', 'body', (x, -.205, .375), (x * .99, -.225, .470 + .02 * (i % 2)), .023, n=6); i < 8 and pont(m, 'dente', 'lid', (x + .029, -.205, .425), (x + .029, -.228, .335 - .02 * (i % 2)), .021, n=6)
    for i in range(3): [pont(m, 'dente', 'body', (q * .270, -.12 + .10 * i, .375), (q * .278, -.12 + .10 * i, .455), .020, n=6) for q in (1, -1)]
    tubo(m, 'tongue', 'body', [(.02, .08, .33), (.04, -.12, .395), (.07, -.27, .400), (.09, -.36, .300), (.08, -.40, .180), (.12, -.45, .130)], [.070, .072, .066, .056, .042, .008], 9); [bola(m, 'gold', 'body', (-.18 + .06 * i, .05 - .04 * (i % 3), .33), (.028, .028, .008), seg=9, rings=4, rot=(.3 * i, .2, 0)) for i in range(6)]
    olho(m, 'lid', (.115, -.150, .560), .056, .20, .05, up=20, lo=40, roll=-.3, pup='v', sclera='gold'); cor(m, 'iris', '#d82818'); [bola(m, 'garra', 'body', (x, y, .025), (.045, .055, .035), seg=8) for x in (-.25, .25) for y in (-.18, .18)]
    for a in m.anims:
        if a[0] == 'idle': a[4]['lid'] = [(0, (-14, 0, 0)), (18, (-30, 0, 0)), (36, (-14, 0, 0))]
        if a[0] == 'attack': a[4]['lid'] = [(0, (-14, 0, 0)), (3, (-62, 0, 0)), (6, (-4, 0, 0)), (12, (-14, 0, 0))]
        if a[0] == 'move': a[4]['lid'] = [(0, (-10, 0, 0)), (4, (-42, 0, 0)), (9, (-6, 0, 0)), (14, (-10, 0, 0))]
    return m


def mob_snake():
    m = plan_chain('mob_snake', 5, start=(0, .1, .12), step=(0, -.08, .14), wave='yaw', amp=12); s = Esc(m, True); P, Rr = [], []; N = 26
    for i in range(N): t = i / (N - 1); a = .6 + t * 12.2; r = .30 - .115 * sst(.35, 1, t); P.append((r * math.cos(a), .10 + r * .95 * math.sin(a), .035 + .055 * min(1, t * 4) * .8 + .175 * sst(.45, .95, t))); Rr.append(.012 + .078 * min(1, t * 3.2))
    P[-1] = (.03, .20, .28); s.T('c1', 'root', P, Rr, .012); Q = [(.03, .20, .28), (0, .14, .40), (0, .05, .52), (0, -.03, .66), (0, -.10, .80), (0, -.18, .915)]; s.T('c1', ['root', 's0', 's1', 's2', 's3'], Q, [.090, .088, .082, .078, .070, .064], .03)
    s.F('c1', 's3', lambda P: np.linalg.norm((P - V3(0, -.045 + 0, .77)) / V3(.205, .048, .185), axis=-1) * .048 - .048 if 0 else (np.linalg.norm((P - V3(0, -.055, .765)) / V3(.200, .042, .180), axis=-1) - 1) * .042, (-.21, -.11, .58), (.21, .0, .95), .04)
    s.E('c1', 's4', (0, -.235, .945), (.092, .110, .062), .03).C('c1', 's4', (0, -.27, .940), (0, -.375, .915), .064, .042, .03, sc=(1.1, 1, .8)).C('c1', 's4', (0, -.22, .895), (0, -.350, .875), .048, .030, .008, sc=(1.2, 1, .6)); s.RF('c2', lambda p: np.maximum(np.maximum(np.abs(p[..., 0]) - .062, p[..., 1] - (.10 - (p[..., 2] - .40) * .50)), np.maximum(.36 - p[..., 2], p[..., 2] - .90))); s.D(lambda p: .005 * np.exp(-((np.mod(p[..., 2], .040) - .020) / .005) ** 2) * (np.abs(p[..., 0]) < .062) * (p[..., 1] < .05) * (p[..., 2] > .36) * (p[..., 2] < .88))
    ang = lambda p: np.arctan2(p[..., 1] - .10, p[..., 0]); s.RF('c1d', lambda p: np.maximum(np.abs(np.mod(ang(p), .52) - .26) - .075, p[..., 2] - .33)).RF('c2', lambda p: np.maximum(np.minimum(np.abs(np.hypot(np.abs(p[..., 0]) - .085, p[..., 2] - .80) - .034) - .011, 9), -.045 - p[..., 1])); s.fim(4200, vox=.0088)
    tubo(m, 'red', 's4', [(0, -.40, .900), (0, -.47, .892), (0, -.50, .895)], [.008, .007, .006], 5); [tubo(m, 'red', 's4', [(0, -.50, .895), (q * .020, -.545, .905)], [.006, .001], 4) for q in (1, -1)]; pont(m, 'dente', 's4', (.026, -.375, .905), (.028, -.372, .850), .008, mi=1, n=6); olho(m, 's4', (.062, .35, .962), .024, .85, 0, s=s, up=22, lo=36, roll=-.25, pup='v'); cor(m, 'iris', '#f0c020'); crown(m, 's4', 0, -.22, .995, .09); return m


def mob_worm():
    m = plan_chain('mob_worm', 5, start=(0, .35, .12), step=(0, -.15, .03), wave='pitch', amp=10); s = Esc(m, True); Q = [(0, .52, .05), (0, .38, .115), (0, .20, .150), (0, .03, .185), (0, -.14, .250), (0, -.30, .345), (0, -.42, .375)]; s.T('c1', ['s0', 's0', 's1', 's2', 's3', 's4'], Q, [.045, .115, .140, .150, .158, .168, .165], .03)
    u = lambda P: P[..., 1] + .35 * (P[..., 2] - .2) * (P[..., 1] < 0) * -1; s.X((0, -.590, .385), (.118, .16, .118), .02); s.D(lambda P: .015 * np.exp(-((np.mod(u(P), .085) - .042) / .013) ** 2) + .003 * wob(P, 20)); s.RF('c1l', lambda P: np.maximum(np.mod(u(P), .17) - .085, .10 - P[..., 2] * 1.2 + P[..., 1] * 0)).RF('c2', lambda P: np.linalg.norm((P - V3(0, -.545, .385)) / V3(.135, .10, .135), axis=-1) * .12 - .122).RF('boca', lambda P: np.linalg.norm((P - V3(0, -.590, .385)) / V3(.112, .20, .112), axis=-1) * .12 - .120); s.fim(3000)
    for (r, y, n, L, z0) in ((.120, -.525, 13, .062, 0), (.090, -.480, 9, .045, .2)): [pont(m, 'dente', 's4', (r * math.cos(a), y, .385 + r * math.sin(a)), ((r - L * .95) * math.cos(a), y - .050, .385 + (r - L * .95) * math.sin(a)), .016, n=5, st=2) for a in [z0 + TAU * i / n for i in range(n)]]
    for i in range(5): [pont(m, 'c1d', 's%d' % min(3, i), (q * .125, .32 - .13 * i, .155 + .030 * i), (q * .215, .35 - .13 * i, .195 + .030 * i), .020, n=5) for q in (1, -1)]
    for (x, z, r) in ((.075, .505, .025), (.125, .465, .018), (.035, .530, .015)): bola(m, 'glow' if r > .02 else 'dark', 's4', (x, s.fy(x, z) + r * .3 if s.fy(x, z) else -.40, z), r, 'eyes', 1, 8)
    return m


def mob_fish():
    m = plan_chain('mob_fish', 3, start=(0, .3, .5), step=(0, -.2, 0), wave='yaw', amp=14); s = Esc(m); s.E('c1', 's1', (0, -.03, .50), (.135, .30, .200)).C('c1', 's0', (0, .16, .50), (0, .36, .505), .110, .042, .08, sc=(.6, 1, 1.1)).E('c1', 's2', (0, -.28, .490), (.110, .150, .135), .06).E('c1', 's2', (0, -.375, .435), (.070, .070, .045), .03)
    s.boca([(-.080, .432), (-.04, .452), (.04, .452), (.080, .432)], .013); s.R('c2', (0, -.12, .335), (.14, .38, .115)); s.RF('c1d', lambda P: np.maximum(np.abs(np.mod(P[..., 1] + .02 * np.sin(P[..., 2] * 18), .13) - .065) - .020, np.maximum(.53 - P[..., 2], -.14 - P[..., 1]))); s.D(lambda P: .007 * np.exp(-((P[..., 1] + .165 + 1.6 * (P[..., 2] - .47) ** 2) / .010) ** 2) * (np.abs(P[..., 0]) > .05)); s.fim(2500)
    def nad(role, bone, pts, x=0., part='body', mi=0, incl=0.):   # nadadeira com raios: pts = [(base (y,z), ponta (y,z))]
        V = []; n = len(pts)
        for i, (a, b) in enumerate(pts):
            for t in (0, .5, 1): k = 1 - (.12 * (i % 2)) * t; V.append((x + incl * t, a[0] + (b[0] - a[0]) * t * k, a[1] + (b[1] - a[1]) * t * k))
        m.add(part, role, bone, dois((V, [(i * 3 + j, i * 3 + 3 + j, i * 3 + 4 + j, i * 3 + 1 + j) for i in range(n - 1) for j in (0, 1)])), mirror=bool(mi)); [tubo(m, 'c1', bone, [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]], [.009, .006, .001], 4, part, mi) for i in range(0, n, 2)]
    fan = lambda c, r0, r1, a0, a1, n: [((c[0] + r0 * math.cos(a), c[1] + r0 * math.sin(a)), (c[0] + r1(i / (n - 1)) * math.cos(a), c[1] + r1(i / (n - 1)) * math.sin(a))) for i, a in enumerate([a0 + (a1 - a0) * i / (n - 1) for i in range(n)])]
    nad('c1d', 's0', fan((.33, .505), .03, lambda t: .20 + .14 * abs(2 * t - 1) ** 1.5, -1.05, 1.05, 11)); nad('c1d', 's1', [((-.17 + .042 * i, .685 - .010 * abs(i - 3)), (-.09 + .050 * i, .80 + .075 * math.sin((i + 1) / 10 * math.pi))) for i in range(9)], part='sem_fin'); nad('c1d', 's1', [((-.17 + .042 * i, .685 - .010 * abs(i - 3)), (-.06 + .040 * i, .72 + .22 * math.sin((9 - i) / 9.5 * math.pi * .5))) for i in range(9)], part='opt_fin'); nad('c1d', 's1', [((.02 + .04 * i, .33 + .025 * i), (.10 + .045 * i, .23 + .04 * i)) for i in range(5)])
    nad('c1d', 's1', [((-.15, .47 - .016 * i), (.02 - .006 * i, .50 - .050 * i)) for i in range(6)], .115, mi=1, incl=.105); nad('c1d', 's1', [((-.10 + .02 * i, .325), (-.03 + .04 * i, .215 + .015 * i)) for i in range(4)], .05, mi=1, incl=.05)
    olho(m, 's2', (.082, .30, .540), .037, 1.05, 0, s=s, up=60, lo=60, ir=.95); cor(m, 'iris', '#e0b030'); Z = [(x, s.fy(x, .478 - 2.6 * x * x) + .004) for x in (-.070, -.045, -.022, 0, .022, .045, .070)]; dentes(m, 'dente', 's2', [(x, y, .458 - 2.6 * x * x) for x, y in Z], .040, .010, part='opt_teeth'); dentes(m, 'dente', 's2', [(x * .92 + .008, y - .004, .434 - 2.6 * x * x) for x, y in Z[:-1]], .034, .009, True, 'opt_teeth')
    tubo(m, 'c1d', 's2', [(0, -.28, .62), (0, -.36, .76), (0, -.50, .79), (0, -.58, .70)], [.014, .011, .009, .008], 6, 'opt_lure'); bola(m, 'glow', 's2', (0, -.585, .675), .038, 'opt_lure'); return m


def mob_octopus():
    from monsters import mob_octopus as velho; o = velho(); m = Model('mob_octopus', R0); m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 0, .35)); s = Esc(m, True); s.E('c1', 'body', (0, .12, .76), (.265, .285, .285), rot=(-.25, 0, 0)).E('c1', 'body', (0, -.03, .48), (.235, .215, .165), .10).E('c1', 'body', (.135, -.135, .565), (.075, .075, .075), .04, mi=1)
    A = [TAU * i / 8 + math.pi / 8 for i in range(8)]
    for i, a in enumerate(A):
        m.bone('t%d' % i, 'body', (math.cos(a) * .2, math.sin(a) * .2, .35)); sg = (-1) ** i; pos = lambda r, d, z: (math.cos(a + d * sg) * r, math.sin(a + d * sg) * r, z); s.T('c1', ['body', 't%d' % i], [pos(.12, 0, .42), pos(.25, 0, .30), pos(.37, .05, .125), pos(.50, .20, .050), pos(.60, .42, .040), pos(.60, .66, .055)], [.105, .085, .064, .048, .036, .026], .03)
        for j, (r, d, z) in enumerate(((.31, .025, .20), (.36, .045, .135))): p = pos(r, d, z); q = V3(math.cos(a + d * sg), math.sin(a + d * sg), .55) * (.050 - .009 * j); tubo(m, 'c2', 't%d' % i, [p, pos(r, d + .01, z)], .001, 3) if 0 else [bola(m, 'c2', 't%d' % i, (p[0] + q[0] * .55 - math.sin(a) * e * .026, p[1] + q[1] * .55 + math.cos(a) * e * .026, p[2] + q[2] * .85), .016 - .002 * j, seg=6, rings=4) for e in (1, -1)]
    rg = random.Random(6); B = [V3(rg.uniform(-.25, .25), rg.uniform(-.16, .38), rg.uniform(.55, 1.04)) for _ in range(40)]; s.D(lambda P: -.008 * np.max([np.exp(-(np.linalg.norm(P - b, axis=-1) / .022) ** 2) for b in B], 0) * (P[..., 2] > .5) + .004 * wob(P, 18)); None; s.C('c1', 'body', (.17, .02, .45), (.255, -.09, .43), .040, .034, .02); s.fim(4600, vox=.0112); [mancha(m, s, 'c2', 'body', p, (0, .10, .74), r) for p, r in (((.12, -.16, .92), .050), ((-.13, -.15, .95), .042), ((.0, -.05, 1.06), .038), ((-.03, -.20, .82), .028), ((.26, .06, .86), .042), ((-.27, .05, .80), .048), ((.05, .36, .92), .05), ((-.14, .33, .86), .04))]
    olho(m, 'body', (.150, .35, .590), .054, .52, .05, s=s, up=22, lo=42, roll=-.22, pup='h'); cor(m, 'iris', '#f0b030'); m.anims = o.anims; return m


NOVOS = {f.__name__: f for f in (mob_blob, mob_jelly, mob_sprout, mob_bug, mob_mushroom, mob_bird, mob_bat, mob_moth, mob_stump, mob_crab, mob_scorpion, mob_spider, mob_snail, mob_imp, mob_gargoyle, mob_angel, mob_bee, mob_ghost, mob_wisp, mob_eye, mob_elemental, mob_crystal, mob_queen, mob_lord, mob_flytrap, mob_mimic, mob_snake, mob_worm, mob_fish, mob_octopus)}
