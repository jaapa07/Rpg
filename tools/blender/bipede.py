# Bípedes dos monstros: esqueleto com cotovelos e joelhos, passada, golpe, braços, pernas e mãos
from escultura import *


def humano_mov(m, k=1.0):   # joelhos e cotovelos para os bípedes: caminhar com peso e golpe amplo
    Z = (0, 0, 0); m.anims = []
    m.anim('idle', 44, {'chest': [(0, (3, 0, 0)), (22, (6, 2, 0)), (44, (3, 0, 0))], 'head': [(0, (-3, 0, 0)), (14, (-5, 9, 2)), (30, (-4, -9, -2)), (44, (-3, 0, 0))], 'arm.L': [(0, (-4, 0, 5)), (22, (3, 0, 9)), (44, (-4, 0, 5))], 'arm.R': [(0, (3, 0, -5)), (22, (-4, 0, -9)), (44, (3, 0, -5))], 'fore.L': [(0, (-22, 0, 0)), (22, (-28, 0, 0)), (44, (-22, 0, 0))], 'fore.R': [(0, (-28, 0, 0)), (22, (-20, 0, 0)), (44, (-28, 0, 0))],
                        'hips': [(0, Z, Z), (22, Z, (0, 0, -.012)), (44, Z, Z)], 'leg.L': [(0, (-4, 0, 0)), (22, (-8, 0, 0)), (44, (-4, 0, 0))], 'leg.R': [(0, (-4, 0, 0)), (22, (-8, 0, 0)), (44, (-4, 0, 0))], 'shin.L': [(0, (8, 0, 0)), (22, (15, 0, 0)), (44, (8, 0, 0))], 'shin.R': [(0, (8, 0, 0)), (22, (15, 0, 0)), (44, (8, 0, 0))]})
    K = {}; N = 18
    for sd, ph in (('L', 0), ('R', N // 2)):
        F = [round(i * N / 8) for i in range(9)]; T = lambda f: TAU * (f + ph) / N
        K['leg.' + sd] = [(f, (-30 * k * math.cos(T(f)) - 6, 0, 0)) for f in F]; K['shin.' + sd] = [(f, (10 + 46 * k * max(0., math.sin(T(f))), 0, 0)) for f in F]; K['arm.' + sd] = [(f, (26 * k * math.cos(T(f)), 0, 6 if sd == 'L' else -6)) for f in F]; K['fore.' + sd] = [(f, (-30 + 14 * math.cos(T(f)), 0, 0)) for f in F]
    K.update({'chest': [(0, (8, 7, 0)), (N // 2, (8, -7, 0)), (N, (8, 7, 0))], 'head': [(0, (-6, -6, 0)), (N // 2, (-6, 6, 0)), (N, (-6, -6, 0))], 'hips': [(0, (0, 0, 2), (0, 0, 0)), (N // 4, Z, (0, 0, .03)), (N // 2, (0, 0, -2), (0, 0, 0)), (3 * N // 4, Z, (0, 0, .03)), (N, (0, 0, 2), (0, 0, 0))]}); m.anim('move', N, K)
    m.anim('attack', 15, {'arm.R': [(0, (3, 0, -5)), (5, (-150, 0, -24)), (8, (-42, 0, 14)), (15, (3, 0, -5))], 'fore.R': [(0, (-28, 0, 0)), (5, (-62, 0, 0)), (8, (-8, 0, 0)), (15, (-28, 0, 0))], 'arm.L': [(0, (-4, 0, 5)), (5, (-34, 0, 22)), (8, (24, 0, 14)), (15, (-4, 0, 5))], 'fore.L': [(0, (-22, 0, 0)), (5, (-55, 0, 0)), (15, (-22, 0, 0))],
                          'chest': [(0, (3, 0, 0)), (5, (-10, -24, 0)), (8, (20, 20, 0)), (15, (3, 0, 0))], 'head': [(0, (-3, 0, 0)), (5, (4, 18, 0)), (8, (-14, -12, 0)), (15, (-3, 0, 0))], 'hips': [(0, Z, Z), (5, Z, (0, .05, -.02)), (8, Z, (0, -.16, -.03)), (15, Z, Z)], 'leg.L': [(0, (-4, 0, 0)), (8, (-34, 0, 0)), (15, (-4, 0, 0))], 'shin.L': [(0, (8, 0, 0)), (8, (30, 0, 0)), (15, (8, 0, 0))], 'leg.R': [(0, (-4, 0, 0)), (8, (20, 0, 0)), (15, (-4, 0, 0))], 'shin.R': [(0, (8, 0, 0)), (8, (12, 0, 0)), (15, (8, 0, 0))]}, loop=False)
def plan_h(name, hip, chest, head, arm, el, wr, leg, kn, k=1.0):   # bípede com cotovelos e joelhos
    m = Model(name, R0); b = m.bone; b('root', None, (0, 0, 0)); b('hips', 'root', (0, 0, hip)); b('chest', 'hips', (0, 0, chest)); b('head', 'chest', head)
    for s, x in (('L', 1), ('R', -1)): b('arm.' + s, 'chest', (arm[0] * x, *arm[1:])); b('fore.' + s, 'arm.' + s, (el[0] * x, *el[1:])); b('leg.' + s, 'hips', (leg[0] * x, *leg[1:])); b('shin.' + s, 'leg.' + s, (kn[0] * x, *kn[1:]))
    humano_mov(m, k); m.J = dict(hip=hip, arm=arm, el=el, wr=wr, leg=leg, kn=kn); return m
def mao(s, role, r, dedos=3, garra='garra', fecha=True):   # mão na ponta do braço
    w = V3(*s.m.J['wr']); e = V3(*s.m.J['el']); d = (w - e) / np.linalg.norm(w - e); c = w + d * r * .9; s.E(role, 'fore.L', tuple(c), (r * .75, r * 1.0, r * 1.05), .015, mi=1)
    for i in range(dedos): y = (i - (dedos - 1) / 2) * r * .62; a = c + V3(r * .15, y, -r * .6); b = a + d * r * .95 + V3(-r * .25, 0, 0); f = b + V3(-r * .55, 0, -r * .35) if fecha else b + d * r * .8; s.T(role, 'fore.L', [tuple(a), tuple(b), tuple(f)], [r * .32, r * .28, r * .22], .008, mi=1); garra and pont(s.m, garra, 'fore.L', tuple(f), tuple(f + V3(-r * .25, -r * .1, -r * .6)), r * .18, n=5, mi=1, st=2)
    a = c + V3(-r * .2, -r * .75, r * .1); s.C(role, 'fore.L', tuple(a), tuple(a + V3(-r * .25, -r * .45, -r * .75)), r * .33, r * .22, .01, mi=1); s.mc = tuple(c); return tuple(c)
def membros(s, role, ra, rl, rp=None, pe=.10, musc=1.0, k=.03):
    J = s.m.J; s.C(role, 'arm.L', J['arm'], J['el'], ra * 1.15 * musc, ra * .82, k, mi=1); s.C(role, 'fore.L', J['el'], J['wr'], ra * .92, ra * .60, .02, mi=1); s.E(role, 'fore.L', tuple(V3(*J['el']) * .7 + V3(*J['wr']) * .3), (ra * 1.0 * musc,) * 3, .02, mi=1)
    an = (J['kn'][0] * 1.04, J['kn'][1] + .03, .075); s.C(role, 'leg.L', J['leg'], J['kn'], rl * 1.25 * musc, rl * .85, k, mi=1); s.C(role, 'shin.L', J['kn'], an, rl * .88, rl * .55, .02, mi=1); s.E(role, 'shin.L', (J['kn'][0] * 1.02, J['kn'][1] + rl * .45, J['kn'][2] * .72), (rl * .75, rl * .8, rl * 1.4), .02, mi=1)
    if rp: s.C(rp, 'shin.L', (an[0], an[1], .045), (an[0] * 1.06, an[1] - pe, .030), rl * .66, rl * .62, .02, mi=1, sc=(1.1, 1, .8))
    return an
