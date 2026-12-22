# 55 tipos de monstro em 3D: planos de corpo (bolha, bípede, quadrúpede, voador, flutuante,
# multipernas, serpente, planta) + peças específicas de cada espécie e animações idle/move/attack.
import math
from eam import Model, g_lathe, g_extrude, g_crystal, g_torus, g_tube, TAU
from common import *

ROLES = {'c1': '#8a8a8a', 'c1d': '#606060', 'c1l': '#b0b0b0', 'c2': '#ffffff', 'c2d': '#c8c8c8', 'white': '#ffffff', 'dark': '#2a1e2e',
         'blush': '#ff9aa8', 'gold': '#ffd04a', 'red': '#d83a3a', 'bone': '#f0ead8', 'wood': '#8a5a32', 'steel': '#c8d0d8', 'glow': '#fff4b0',
         'pink': '#ff9ac4', 'leaf': '#5ab84a', 'black': '#2a2a3a', 'orange': '#ff9a3a', 'cloth': '#e8dcc0', 'tongue': '#ff6a8a'}


# ------------------------------------------------------------------ atalhos de peças
def SP(m, role, bone, loc, sc, part='body', seg=14, rings=10, rot=(0, 0, 0), mirror=False):
    if isinstance(sc, (int, float)): sc = (sc, sc, sc)
    m.add(part, role, bone, ('sphere', {'seg': seg, 'rings': rings}), loc=loc, scale=sc, rot=rot, mirror=mirror)


def TB(m, role, bone, path, radii, part='body', seg=8, mirror=False):
    m.add(part, role, bone, ('tube', {'path': path, 'radii': radii, 'seg': seg}), mirror=mirror)


def CN(m, role, bone, loc, r, h, rot=(0, 0, 0), part='body', seg=8, r2=0.0, mirror=False):
    m.add(part, role, bone, ('cyl', {'r1': r, 'r2': r2, 'h': h, 'seg': seg}), loc=loc, rot=rot, mirror=mirror)


def EX(m, role, bone, pts, depth, loc, rot=(0, 0, 0), part='body', scale=(1, 1, 1), mirror=False, smooth=True):
    m.add(part, role, bone, g_extrude(pts, depth), loc=loc, rot=rot, scale=scale, mirror=mirror, smooth=smooth)


def eyes(m, bone, x, y, z, s=0.09, style='cute', part='eyes', iris='dark'):
    """olhos simétricos na frente (y negativo)."""
    s *= 0.8
    if style == 'dot':
        SP(m, 'dark', bone, (x, y, z), (s * 0.6, s * 0.4, s * 0.75), part, 10, 6, mirror=True)
        SP(m, 'white', bone, (x - s * 0.2, y - s * 0.25, z + s * 0.25), s * 0.18, part, 6, 4, mirror=True)
        return
    if style == 'glow':
        SP(m, 'glow', bone, (x, y, z), (s * 0.8, s * 0.35, s * 0.55), part, 10, 6, mirror=True)
        return
    SP(m, 'white', bone, (x, y, z), (s, s * 0.45, s * 1.15), part, 12, 8, mirror=True)
    SP(m, iris, bone, (x, y - s * 0.25, z - s * 0.1), (s * 0.7, s * 0.35, s * 0.85), part, 10, 6, mirror=True)
    SP(m, 'white', bone, (x - s * 0.25, y - s * 0.5, z + s * 0.3), s * 0.22, part, 6, 4, mirror=True)
    if style == 'angry':
        TB(m, 'dark', bone, [(x - s * 1.1, y - s * 0.2, z + s * 1.25), (x + s * 0.9, y - s * 0.3, z + s * 0.85)], [s * 0.2, s * 0.2], part, 5, mirror=True)


def mouth(m, bone, y, z, w=0.06, role='dark', x=0.0):
    SP(m, role, bone, (x, y, z), (w, w * 0.3, w * 0.35), 'body', 8, 5)


def blush(m, bone, x, y, z, s=0.06):
    SP(m, 'blush', bone, (x, y, z), (s, s * 0.25, s * 0.5), 'body', 8, 5, mirror=True)


def crown(m, bone, x, y, z, r=0.2):
    m.add('crown', 'gold', bone, g_lathe([(r, 0), (r * 1.06, r * 0.4)], 14, False, False), loc=(x, y, z))
    for i in range(5):
        a = TAU * i / 5 - math.pi / 2
        CN(m, 'gold', bone, (x + math.cos(a) * r, y + math.sin(a) * r, z + r * 0.35), r * 0.24, r * 0.7, part='crown', seg=4)
    SP(m, 'red', bone, (x, y - r * 1.02, z + r * 0.22), r * 0.16, 'crown', 8, 5)


def spikes(m, role, bone, pts, h=0.12, r=0.05, part='body', rot_fn=None):
    for (x, y, z) in pts:
        CN(m, role, bone, (x, y, z), r, h, part=part, seg=5)


# ------------------------------------------------------------------ planos de corpo
def plan_blob(name, h=0.9):
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 0, 0.0))
    m.anim('idle', 36, {'body': [(0, (0, 0, 0), None, (1, 1, 1)), (18, (0, 0, 0), None, (1.06, 1.06, 0.92)), (36, (0, 0, 0), None, (1, 1, 1))]})
    m.anim('move', 14, {'body': [(0, (0, 0, 0), (0, 0, 0), (1.12, 1.12, 0.82)), (4, (-8, 0, 0), (0, 0, 0.25), (0.9, 0.9, 1.18)), (9, (5, 0, 0), (0, 0, 0.05), (1, 1, 1)), (14, (0, 0, 0), (0, 0, 0), (1.12, 1.12, 0.82))]})
    m.anim('attack', 12, {'body': [(0, (0, 0, 0), (0, 0, 0), (1, 1, 1)), (3, (-10, 0, 0), (0, 0.05, 0), (1.15, 1.15, 0.8)), (6, (18, 0, 0), (0, -0.35, 0.15), (0.85, 0.85, 1.25)), (12, (0, 0, 0), (0, 0, 0), (1, 1, 1))]}, loop=False)
    return m


def plan_biped(name, hip=0.45, chest=0.65, head=0.95, arm=(0.28, 0.85), leg=0.12):
    m = Model(name, ROLES)
    b = m.bone
    b('root', None, (0, 0, 0)); b('hips', 'root', (0, 0, hip)); b('chest', 'hips', (0, 0, chest)); b('head', 'chest', (0, 0, head))
    for s, sx in (('L', 1), ('R', -1)):
        b('arm.' + s, 'chest', (arm[0] * sx, 0, arm[1])); b('leg.' + s, 'hips', (leg * sx, 0, hip))
    m.anim('idle', 40, {'chest': [(0, (0, 0, 0)), (20, (4, 0, 0)), (40, (0, 0, 0))], 'head': [(0, (0, 0, 0)), (20, (-4, 0, 3)), (40, (0, 0, 0))],
                        'arm.L': [(0, (0, 0, 8)), (20, (4, 0, 12)), (40, (0, 0, 8))], 'arm.R': [(0, (0, 0, -8)), (20, (4, 0, -12)), (40, (0, 0, -8))],
                        'root': [(0, (0, 0, 0), (0, 0, 0)), (20, (0, 0, 0), (0, 0, -0.015)), (40, (0, 0, 0), (0, 0, 0))]})
    m.anim('move', 16, {'leg.L': [(0, (-30, 0, 0)), (8, (28, 0, 0)), (16, (-30, 0, 0))], 'leg.R': [(0, (28, 0, 0)), (8, (-30, 0, 0)), (16, (28, 0, 0))],
                        'arm.L': [(0, (28, 0, 8)), (8, (-28, 0, 8)), (16, (28, 0, 8))], 'arm.R': [(0, (-28, 0, -8)), (8, (28, 0, -8)), (16, (-28, 0, -8))],
                        'chest': [(0, (6, 6, 0)), (8, (6, -6, 0)), (16, (6, 6, 0))],
                        'root': [(0, (0, 0, 0), (0, 0, 0)), (4, (0, 0, 0), (0, 0, 0.05)), (8, (0, 0, 0), (0, 0, 0)), (12, (0, 0, 0), (0, 0, 0.05)), (16, (0, 0, 0), (0, 0, 0))]})
    m.anim('attack', 12, {'arm.R': [(0, (0, 0, -8)), (4, (-160, 0, -20)), (7, (-30, 0, 15)), (12, (0, 0, -8))],
                          'arm.L': [(0, (0, 0, 8)), (4, (-40, 0, 25)), (7, (10, 0, 15)), (12, (0, 0, 8))],
                          'chest': [(0, (0, 0, 0)), (4, (-10, -20, 0)), (7, (16, 18, 0)), (12, (0, 0, 0))],
                          'root': [(0, (0, 0, 0), (0, 0, 0)), (7, (0, 0, 0), (0, -0.15, 0)), (12, (0, 0, 0), (0, 0, 0))]}, loop=False)
    return m


def plan_quad(name, bz=0.45, blen=0.7, head=(0, -0.4, 0.62), legx=0.17, tail=(0, 0.38, 0.55)):
    m = Model(name, ROLES)
    b = m.bone
    b('root', None, (0, 0, 0)); b('body', 'root', (0, 0, bz)); b('head', 'body', head); b('tail', 'body', tail)
    fy, by = -blen * 0.32, blen * 0.32
    for n, x, y in (('fl', legx, fy), ('fr', -legx, fy), ('bl', legx, by), ('br', -legx, by)):
        b('leg.' + n, 'body', (x, y, bz))
    m.anim('idle', 40, {'body': [(0, (0, 0, 0), None, (1, 1, 1)), (20, (0, 0, 0), None, (1.03, 1.03, 1.04)), (40, (0, 0, 0), None, (1, 1, 1))],
                        'head': [(0, (0, 0, 0)), (14, (-6, 8, 0)), (28, (-3, -8, 0)), (40, (0, 0, 0))],
                        'tail': [(0, (0, 0, 0)), (10, (0, 20, 0)), (20, (0, 0, 0)), (30, (0, -20, 0)), (40, (0, 0, 0))]})
    m.anim('move', 12, {'leg.fl': [(0, (-32, 0, 0)), (6, (30, 0, 0)), (12, (-32, 0, 0))], 'leg.br': [(0, (-32, 0, 0)), (6, (30, 0, 0)), (12, (-32, 0, 0))],
                        'leg.fr': [(0, (30, 0, 0)), (6, (-32, 0, 0)), (12, (30, 0, 0))], 'leg.bl': [(0, (30, 0, 0)), (6, (-32, 0, 0)), (12, (30, 0, 0))],
                        'body': [(0, (0, 0, 0), (0, 0, 0)), (3, (-4, 0, 0), (0, 0, 0.06)), (6, (0, 0, 0), (0, 0, 0)), (9, (4, 0, 0), (0, 0, 0.06)), (12, (0, 0, 0), (0, 0, 0))],
                        'head': [(0, (0, 0, 0)), (3, (-6, 0, 0)), (6, (0, 0, 0)), (9, (-6, 0, 0)), (12, (0, 0, 0))],
                        'tail': [(0, (-20, 15, 0)), (6, (-20, -15, 0)), (12, (-20, 15, 0))]})
    m.anim('attack', 12, {'body': [(0, (0, 0, 0), (0, 0, 0)), (4, (-10, 0, 0), (0, 0.1, 0)), (7, (12, 0, 0), (0, -0.3, 0.05)), (12, (0, 0, 0), (0, 0, 0))],
                          'head': [(0, (0, 0, 0)), (4, (-20, 0, 0)), (7, (25, 0, 0)), (12, (0, 0, 0))],
                          'leg.fl': [(0, (0, 0, 0)), (4, (-30, 0, 0)), (7, (-50, 0, 0)), (12, (0, 0, 0))], 'leg.fr': [(0, (0, 0, 0)), (4, (-30, 0, 0)), (7, (-50, 0, 0)), (12, (0, 0, 0))]}, loop=False)
    return m


def plan_flyer(name, bz=0.6, wing=(0.2, 0.7), head=(0, -0.15, 0.85)):
    m = Model(name, ROLES)
    b = m.bone
    b('root', None, (0, 0, 0)); b('body', 'root', (0, 0, bz)); b('head', 'body', head)
    b('wing.L', 'body', (wing[0], 0, wing[1])); b('wing.R', 'body', (-wing[0], 0, wing[1]))
    m.anim('idle', 12, {'wing.L': [(0, (0, 0, 30)), (6, (0, 0, -35)), (12, (0, 0, 30))], 'wing.R': [(0, (0, 0, -30)), (6, (0, 0, 35)), (12, (0, 0, -30))],
                        'body': [(0, (0, 0, 0), (0, 0, 0)), (6, (0, 0, 0), (0, 0, 0.05)), (12, (0, 0, 0), (0, 0, 0))]})
    m.anim('move', 8, {'wing.L': [(0, (0, 0, 45)), (4, (0, 0, -45)), (8, (0, 0, 45))], 'wing.R': [(0, (0, 0, -45)), (4, (0, 0, 45)), (8, (0, 0, -45))],
                       'body': [(0, (14, 0, 0), (0, 0, 0)), (4, (14, 0, 0), (0, 0, 0.06)), (8, (14, 0, 0), (0, 0, 0))]})
    m.anim('attack', 12, {'body': [(0, (0, 0, 0), (0, 0, 0)), (4, (-15, 0, 0), (0, 0.1, 0.1)), (7, (30, 0, 0), (0, -0.4, -0.15)), (12, (0, 0, 0), (0, 0, 0))],
                          'wing.L': [(0, (0, 0, 30)), (4, (0, 0, 70)), (7, (0, 0, -40)), (12, (0, 0, 30))], 'wing.R': [(0, (0, 0, -30)), (4, (0, 0, -70)), (7, (0, 0, 40)), (12, (0, 0, -30))]}, loop=False)
    return m


def plan_float(name, bz=0.5, arms=None):
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 0, bz))
    keys_i = {'body': [(0, (0, 0, -4), (0, 0, 0)), (20, (0, 0, 4), (0, 0, 0.08)), (40, (0, 0, -4), (0, 0, 0))]}
    keys_m = {'body': [(0, (14, 0, -4), (0, 0, 0)), (10, (14, 0, 4), (0, 0, 0.06)), (20, (14, 0, -4), (0, 0, 0))]}
    keys_a = {'body': [(0, (0, 0, 0), (0, 0, 0), (1, 1, 1)), (4, (-12, 0, 0), (0, 0.1, 0.05), (1.05, 1.05, 1.05)), (7, (20, 0, 0), (0, -0.35, 0), (1.15, 1.15, 1.15)), (12, (0, 0, 0), (0, 0, 0), (1, 1, 1))]}
    if arms:
        for s, sx in (('L', 1), ('R', -1)):
            m.bone('arm.' + s, 'body', (arms[0] * sx, 0, arms[1]))
        keys_i['arm.L'] = [(0, (0, 0, 20)), (20, (-10, 0, 30)), (40, (0, 0, 20))]; keys_i['arm.R'] = [(0, (0, 0, -20)), (20, (-10, 0, -30)), (40, (0, 0, -20))]
        keys_a['arm.L'] = [(0, (0, 0, 20)), (4, (-120, 0, 30)), (7, (-60, 0, 10)), (12, (0, 0, 20))]; keys_a['arm.R'] = [(0, (0, 0, -20)), (4, (-120, 0, -30)), (7, (-60, 0, -10)), (12, (0, 0, -20))]
    m.anim('idle', 40, keys_i); m.anim('move', 20, keys_m); m.anim('attack', 12, keys_a, loop=False)
    return m


def plan_multileg(name, bz=0.35, legs=((0.2, -0.15), (0.24, 0.0), (0.2, 0.15)), claws=None, tail=None):
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 0, bz))
    ki, km = {'body': [(0, (0, 0, 0), (0, 0, 0)), (16, (0, 0, 0), (0, 0, 0.02)), (32, (0, 0, 0), (0, 0, 0))]}, {'body': [(0, (0, 0, 0), (0, 0, 0)), (4, (0, 0, 3), (0, 0, 0.03)), (8, (0, 0, 0), (0, 0, 0)), (12, (0, 0, -3), (0, 0, 0.03)), (16, (0, 0, 0), (0, 0, 0))]}
    ka = {'body': [(0, (0, 0, 0), (0, 0, 0)), (4, (-10, 0, 0), (0, 0.08, 0)), (7, (10, 0, 0), (0, -0.25, 0)), (12, (0, 0, 0), (0, 0, 0))]}
    for i, (x, y) in enumerate(legs):
        for s, sx in (('L', 1), ('R', -1)):
            bn = 'leg%d.%s' % (i, s)
            m.bone(bn, 'body', (x * sx, y, bz))
            ph = ((i % 2) * 8 + (0 if s == 'L' else 8)) % 16
            km[bn] = [(f, (0, 18 * math.sin(TAU * (f + ph) / 16), max(0.0, 22 * math.cos(TAU * (f + ph) / 16)) * sx)) for f in (0, 4, 8, 12, 16)]
    if claws:
        for s, sx in (('L', 1), ('R', -1)):
            m.bone('claw.' + s, 'body', (claws[0] * sx, claws[1], claws[2]))
        ki['claw.L'] = [(0, (0, 0, 0)), (16, (-10, 8, 0)), (32, (0, 0, 0))]; ki['claw.R'] = [(0, (0, 0, 0)), (16, (-10, -8, 0)), (32, (0, 0, 0))]
        ka['claw.L'] = [(0, (0, 0, 0)), (4, (-40, -25, 0)), (7, (10, 15, 0)), (12, (0, 0, 0))]; ka['claw.R'] = [(0, (0, 0, 0)), (4, (-40, 25, 0)), (7, (10, -15, 0)), (12, (0, 0, 0))]
    if tail:
        m.bone('tail', 'body', tail)
        ki['tail'] = [(0, (0, 0, 0)), (16, (-8, 0, 0)), (32, (0, 0, 0))]
        ka['tail'] = [(0, (0, 0, 0)), (4, (25, 0, 0)), (7, (-55, 0, 0)), (12, (0, 0, 0))]
    m.anim('idle', 32, ki); m.anim('move', 16, km); m.anim('attack', 12, ka, loop=False)
    return m


def plan_plant(name, head=0.6, leaves=None):
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0)); m.bone('stem', 'root', (0, 0, 0.05)); m.bone('head', 'stem', (0, 0, head))
    ki = {'stem': [(0, (0, 0, -5), None, (1, 1, 1)), (20, (0, 0, 5), None, (1.03, 1.03, 0.97)), (40, (0, 0, -5), None, (1, 1, 1))], 'head': [(0, (0, 0, 4)), (20, (0, 0, -4)), (40, (0, 0, 4))]}
    km = {'root': [(0, (0, 0, 0), (0, 0, 0), (1.1, 1.1, 0.85)), (4, (0, 0, 0), (0, 0, 0.22), (0.92, 0.92, 1.12)), (8, (0, 0, 0), (0, 0, 0), (1.1, 1.1, 0.85))]}
    ka = {'stem': [(0, (0, 0, 0)), (4, (-18, 0, 0)), (7, (25, 0, 0)), (12, (0, 0, 0))], 'head': [(0, (0, 0, 0)), (4, (-10, 0, 0)), (7, (20, 0, 0)), (12, (0, 0, 0))]}
    if leaves:
        for s, sx in (('L', 1), ('R', -1)):
            m.bone('leaf.' + s, 'stem', (leaves[0] * sx, 0, leaves[1]))
        ki['leaf.L'] = [(0, (0, 0, 0)), (20, (0, 0, 15)), (40, (0, 0, 0))]; ki['leaf.R'] = [(0, (0, 0, 0)), (20, (0, 0, -15)), (40, (0, 0, 0))]
        km['leaf.L'] = [(0, (0, 0, 0)), (4, (0, 0, 35)), (8, (0, 0, 0))]; km['leaf.R'] = [(0, (0, 0, 0)), (4, (0, 0, -35)), (8, (0, 0, 0))]
        ka['leaf.L'] = [(0, (0, 0, 0)), (4, (-60, 0, 30)), (7, (-20, 0, 10)), (12, (0, 0, 0))]; ka['leaf.R'] = [(0, (0, 0, 0)), (4, (-60, 0, -30)), (7, (-20, 0, -10)), (12, (0, 0, 0))]
    m.anim('idle', 40, ki); m.anim('move', 8, km); m.anim('attack', 12, ka, loop=False)
    return m


def plan_chain(name, n=5, start=(0, 0.3, 0.2), step=(0, -0.12, 0.08), wave='yaw', amp=14):
    """corrente de ossos (serpente, minhoca, peixe): onda ao longo do corpo."""
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0))
    p = list(start); prev = 'root'
    for i in range(n):
        m.bone('s%d' % i, prev, tuple(p)); prev = 's%d' % i
        p = [p[k] + step[k] for k in range(3)]
    ax = 1 if wave == 'yaw' else 0
    def wavek(period, amp, ph_step):
        K = {}
        for i in range(n):
            frames = []
            for f in range(0, period + 1, period // 4):
                a = amp * math.sin(TAU * (f / period) + i * ph_step)
                r = [0, 0, 0]; r[ax] = a
                frames.append((f, tuple(r)))
            K['s%d' % i] = frames
        return K
    m.anim('idle', 40, wavek(40, amp * 0.5, 0.9))
    m.anim('move', 16, wavek(16, amp, 1.1))
    ka = {'s%d' % (n - 1): [(0, (0, 0, 0)), (4, (-30, 0, 0)), (7, (35, 0, 0)), (12, (0, 0, 0))], 's%d' % (n - 2): [(0, (0, 0, 0)), (4, (-20, 0, 0)), (7, (20, 0, 0)), (12, (0, 0, 0))],
          'root': [(0, (0, 0, 0), (0, 0, 0)), (7, (0, 0, 0), (0, -0.2, 0)), (12, (0, 0, 0), (0, 0, 0))]}
    m.anim('attack', 12, ka, loop=False)
    return m


# ------------------------------------------------------------------ espécies
def mob_blob():
    m = plan_blob('mob_blob')
    m.add('body', 'c1', 'body', g_lathe([(0.0, 0.0), (0.42, 0.02), (0.5, 0.18), (0.46, 0.42), (0.32, 0.64), (0.12, 0.76), (0.0, 0.78)], 18))
    SP(m, 'white', 'body', (-0.18, -0.3, 0.58), (0.09, 0.04, 0.06), rot=(0, 0, 0.5))
    eyes(m, 'body', 0.14, -0.43, 0.38, 0.075); blush(m, 'body', 0.26, -0.39, 0.28); mouth(m, 'body', -0.47, 0.28, 0.04)
    crown(m, 'body', 0, 0, 0.7, 0.18)
    return m


def mob_jelly():
    m = plan_blob('mob_jelly')
    m.bone('t', 'body', (0, 0, 0.55))
    m.add('body', 'c1', 'body', dome(0.42, 0.42, math.pi / 2, 18), loc=(0, 0, 0.6))
    m.add('body', 'c1', 'body', disk(0.42, 0.04, 18), loc=(0, 0, 0.58))
    for i in range(8):
        a = TAU * i / 8
        TB(m, 'c2', 't', [(math.cos(a) * 0.28, math.sin(a) * 0.28, 0.6), (math.cos(a) * 0.32, math.sin(a) * 0.32, 0.35), (math.cos(a) * 0.27, math.sin(a) * 0.27, 0.12)], [0.05, 0.04, 0.0], seg=6)
    eyes(m, 'body', 0.13, -0.37, 0.8, 0.07); mouth(m, 'body', -0.41, 0.7, 0.04)
    m.anims = [a for a in m.anims if a[0] != 'idle']
    m.anim('idle', 32, {'body': [(0, (0, 0, 0), (0, 0, 0.1), (1, 1, 1)), (16, (0, 0, 0), (0, 0, 0.2), (1.08, 1.08, 0.9)), (32, (0, 0, 0), (0, 0, 0.1), (1, 1, 1))],
                        't': [(0, (0, 0, 0), None, (1, 1, 1)), (16, (0, 0, 0), None, (0.85, 0.85, 1.15)), (32, (0, 0, 0), None, (1, 1, 1))]})
    return m


def mob_sprout():
    m = plan_plant('mob_sprout', 0.3, leaves=(0.05, 0.62))
    SP(m, 'c1', 'head', (0, 0, 0.32), (0.3, 0.28, 0.3), seg=16)
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        EX(m, 'leaf', 'leaf.' + s, leaf2d(0.18, 0.32), 0.02, (0.05 * sx, 0, 0.6), rot=(0, 0.5 * sx, -0.7 * sx))
    SP(m, 'pink', 'head', (0, 0.02, 0.66), 0.05)
    CN(m, 'leaf', 'stem', (0, 0, 0.58), 0.025, 0.08)
    SP(m, 'c1d', 'stem', (0.1, 0, 0.05), (0.08, 0.1, 0.06), mirror=True)
    eyes(m, 'head', 0.1, -0.26, 0.36, 0.06); blush(m, 'head', 0.19, -0.23, 0.28, 0.045); mouth(m, 'head', -0.29, 0.27, 0.03)
    crown(m, 'head', 0, 0, 0.55, 0.13)
    return m


def mob_bunny():
    m = plan_quad('mob_bunny', bz=0.3, blen=0.4, head=(0, -0.12, 0.5), legx=0.12, tail=(0, 0.25, 0.32))
    SP(m, 'c1', 'body', (0, 0.05, 0.3), (0.26, 0.3, 0.25), seg=16)
    SP(m, 'c1', 'head', (0, -0.15, 0.6), (0.24, 0.21, 0.21), seg=16)
    for sx, s in ((1, 'L'), (-1, 'R')):
        TB(m, 'c1', 'head', [(0.09 * sx, -0.1, 0.74), (0.12 * sx, -0.06, 0.95), (0.11 * sx, -0.04, 1.12)], [0.065, 0.075, 0.02], seg=8)
        TB(m, 'pink', 'head', [(0.09 * sx, -0.14, 0.78), (0.12 * sx, -0.115, 0.95), (0.11 * sx, -0.095, 1.08)], [0.03, 0.04, 0.0], seg=6)
    SP(m, 'pink', 'tail', (0, 0.32, 0.32), 0.08)
    for n, x, y in (('fl', 0.1, -0.12), ('fr', -0.1, -0.12), ('bl', 0.14, 0.18), ('br', -0.14, 0.18)):
        SP(m, 'c1', 'leg.' + n, (x, y - 0.03, 0.06), (0.07, 0.11, 0.06))
    eyes(m, 'head', 0.09, -0.33, 0.62, 0.055); blush(m, 'head', 0.16, -0.3, 0.54, 0.04)
    SP(m, 'pink', 'head', (0, -0.36, 0.56), (0.025, 0.015, 0.02))
    crown(m, 'head', 0, -0.1, 0.78, 0.12)
    return m


def mob_bug():
    m = plan_multileg('mob_bug', bz=0.22, legs=((0.22, -0.12), (0.26, 0.04), (0.22, 0.2)))
    m.add('body', 'c1', 'body', dome(0.36, 0.3, math.pi / 2, 18), loc=(0, 0.06, 0.16), scale=(1, 1.15, 1))
    for (x, y) in ((0.15, -0.05), (0.2, 0.18), (0.08, 0.3)):
        SP(m, 'dark', 'body', (x, y, 0.38 - y * 0.2), (0.07, 0.07, 0.04), mirror=True)
    SP(m, 'dark', 'body', (0, -0.3, 0.22), (0.18, 0.12, 0.13))
    TB(m, 'dark', 'body', [(0.06, -0.36, 0.3), (0.12, -0.42, 0.45), (0.15, -0.4, 0.5)], [0.012, 0.012, 0.012], seg=4, mirror=True)
    SP(m, 'dark', 'body', (0.15, -0.4, 0.5), 0.03, mirror=True)
    eyes(m, 'body', 0.07, -0.41, 0.26, 0.04, 'cute', iris='dark')
    for i, (x, y) in enumerate(((0.22, -0.12), (0.26, 0.04), (0.22, 0.2))):
        for s, sx in (('L', 1), ('R', -1)):
            TB(m, 'dark', 'leg%d.%s' % (i, s), [(x * 0.6 * sx, y, 0.2), (x * sx, y, 0.18), (x * 1.2 * sx, y, 0.0)], [0.02, 0.018, 0.012], seg=4)
    crown(m, 'body', 0, 0.05, 0.42, 0.12)
    return m


def mob_mushroom():
    m = plan_plant('mob_mushroom', 0.4)
    m.add('body', 'cloth', 'stem', g_lathe([(0.2, 0.0), (0.22, 0.1), (0.2, 0.3), (0.17, 0.45)], 14))
    m.add('body', 'c1', 'head', dome(0.46, 0.38, math.pi * 0.6, 20), loc=(0, 0, 0.38))
    m.add('body', 'c1d', 'head', disk(0.4, 0.02, 20), loc=(0, 0, 0.34))
    for (x, y, z, s) in ((0.2, -0.28, 0.6, 0.07), (-0.24, -0.22, 0.58, 0.06), (0.0, -0.1, 0.74, 0.07), (0.3, 0.15, 0.6, 0.06), (-0.28, 0.18, 0.62, 0.06), (0.05, 0.3, 0.66, 0.06)):
        SP(m, 'c2', 'head', (x, y, z), (s, s, s * 0.5))
    eyes(m, 'stem', 0.07, -0.2, 0.24, 0.05); blush(m, 'stem', 0.13, -0.19, 0.17, 0.035); mouth(m, 'stem', -0.21, 0.16, 0.03)
    for sx in (1, -1):
        SP(m, 'cloth', 'root', (0.1 * sx, -0.04, 0.03), (0.07, 0.1, 0.04))
    crown(m, 'head', 0, 0, 0.74, 0.13)
    return m


def quad_legs(m, role, x, fy, by, top, r=0.06, foot=None):
    for n, lx, ly in (('fl', x, fy), ('fr', -x, fy), ('bl', x, by), ('br', -x, by)):
        TB(m, role, 'leg.' + n, [(lx, ly, top), (lx, ly, 0.04)], [r, r * 0.85], seg=8)
        if foot: SP(m, foot, 'leg.' + n, (lx, ly - 0.02, 0.04), (r * 1.1, r * 1.4, r * 0.7))


def mob_beast():
    m = plan_quad('mob_beast', bz=0.42, blen=0.62, head=(0, -0.3, 0.58), legx=0.13, tail=(0, 0.3, 0.5))
    SP(m, 'c1', 'body', (0, 0, 0.45), (0.2, 0.36, 0.19), seg=16)
    SP(m, 'c2', 'body', (0, -0.12, 0.38), (0.13, 0.2, 0.12))
    SP(m, 'c1', 'head', (0, -0.38, 0.65), (0.19, 0.18, 0.17), seg=16)
    SP(m, 'c2', 'head', (0, -0.53, 0.6), (0.09, 0.1, 0.07))
    SP(m, 'dark', 'head', (0, -0.62, 0.62), 0.028)
    for sx in (1, -1):
        m.add('body', 'c1', 'head', g_lathe([(0.07, 0), (0.0, 0.17)], 4), loc=(0.11 * sx, -0.34, 0.78), rot=(0, 0.2 * sx, math.pi / 4), scale=(1, 0.5, 1))
    TB(m, 'c1', 'tail', bez((0, 0.32, 0.5), (0, 0.55, 0.55), (0, 0.6, 0.75), 5), [0.06, 0.09, 0.1, 0.09, 0.07, 0.0], seg=8)
    SP(m, 'c2', 'tail', (0, 0.6, 0.74), 0.06)
    quad_legs(m, 'c1', 0.13, -0.2, 0.2, 0.42, 0.055, 'c1d')
    eyes(m, 'head', 0.08, -0.52, 0.7, 0.045)
    crown(m, 'head', 0, -0.36, 0.8, 0.11)
    m.add('opt_tails', 'c1', 'tail', ('tube', {'path': bez((0, 0.32, 0.5), (0.3, 0.5, 0.6), (0.35, 0.55, 0.85), 5), 'radii': [0.05, 0.08, 0.09, 0.08, 0.06, 0.0], 'seg': 8}), mirror=True)
    return m


def mob_cat():
    m = plan_quad('mob_cat', bz=0.32, blen=0.5, head=(0, -0.2, 0.55), legx=0.11, tail=(0, 0.25, 0.4))
    SP(m, 'c1', 'body', (0, 0.05, 0.34), (0.18, 0.28, 0.17), seg=16)
    SP(m, 'c2', 'body', (0, -0.1, 0.3), (0.12, 0.12, 0.12))
    SP(m, 'c1', 'head', (0, -0.25, 0.65), (0.23, 0.2, 0.19), seg=16)
    for sx in (1, -1):
        m.add('body', 'c1', 'head', g_lathe([(0.08, 0), (0.0, 0.17)], 4), loc=(0.13 * sx, -0.22, 0.79), rot=(0, 0.3 * sx, math.pi / 4), scale=(1, 0.5, 1))
        m.add('body', 'pink', 'head', g_lathe([(0.045, 0), (0.0, 0.11)], 4), loc=(0.13 * sx, -0.25, 0.81), rot=(0, 0.3 * sx, math.pi / 4), scale=(1, 0.4, 1))
        TB(m, 'dark', 'head', [(0.1 * sx, -0.42, 0.6), (0.25 * sx, -0.45, 0.62)], [0.006, 0.006], seg=4)
    TB(m, 'c1', 'tail', bez((0, 0.28, 0.38), (0, 0.5, 0.4), (0, 0.45, 0.75), 6), [0.05] * 6 + [0.03], seg=7)
    SP(m, 'pink', 'head', (0, -0.44, 0.62), (0.025, 0.015, 0.018))
    quad_legs(m, 'c1', 0.11, -0.12, 0.18, 0.3, 0.05, 'c2')
    eyes(m, 'head', 0.09, -0.4, 0.68, 0.055)
    SP(m, 'pink', 'head', (0.14, -0.3, 0.8), 0.04, part='opt_flower')
    for i in range(3):
        a = (i - 1) * 0.6
        m.add('opt_tails', 'c1', 'tail', ('tube', {'path': bez((0, 0.28, 0.38), (math.sin(a) * 0.4, 0.55, 0.45), (math.sin(a) * 0.5, 0.55, 0.8), 5), 'radii': [0.05, 0.09, 0.1, 0.09, 0.06, 0.0], 'seg': 8}))
        SP(m, 'glow', 'tail', (math.sin(a) * 0.5, 0.55, 0.78), 0.06, part='opt_tails')
    crown(m, 'head', 0, -0.22, 0.82, 0.12)
    return m


def mob_bird():
    m = plan_flyer('mob_bird', bz=0.5, wing=(0.25, 0.65), head=(0, -0.05, 0.85))
    SP(m, 'c1', 'body', (0, 0, 0.62), (0.3, 0.28, 0.33), seg=16)
    SP(m, 'c2', 'body', (0, -0.15, 0.56), (0.2, 0.15, 0.22))
    SP(m, 'c1', 'head', (0, -0.05, 0.95), (0.24, 0.22, 0.2), seg=16)
    for sx in (1, -1):
        m.add('body', 'c1', 'head', g_lathe([(0.06, 0), (0.0, 0.14)], 4), loc=(0.15 * sx, -0.05, 1.08), rot=(0, 0.3 * sx, 0))
    m.add('body', 'orange', 'head', g_lathe([(0.05, 0), (0.0, 0.1)], 6), loc=(0, -0.24, 0.92), rot=(-1.7, 0, 0))
    for sx, s in ((1, 'L'), (-1, 'R')):
        EX(m, 'c1d', 'wing.' + s, [(0, 0.15), (0.35, 0.1), (0.48, -0.05), (0.32, -0.12), (0.0, -0.1)], 0.04, (0.22 * sx, 0.05, 0.65), rot=(math.pi / 2, 0, 0), scale=(sx, 1, 1))
        SP(m, 'orange', 'body', (0.1 * sx, -0.05, 0.3), (0.05, 0.08, 0.04))
    EX(m, 'c1d', 'body', [(-0.12, 0), (0.12, 0), (0.0, 0.22)], 0.04, (0, 0.27, 0.48), rot=(math.pi / 2 + 0.6, 0, 0))
    eyes(m, 'head', 0.09, -0.21, 0.98, 0.07)
    crown(m, 'head', 0, -0.05, 1.1, 0.12)
    return m


def mob_bat():
    m = plan_flyer('mob_bat', bz=0.6, wing=(0.15, 0.7), head=(0, 0, 0.8))
    SP(m, 'c1', 'body', (0, 0, 0.7), (0.24, 0.22, 0.24), seg=16)
    for sx in (1, -1):
        m.add('body', 'c1', 'body', g_lathe([(0.08, 0), (0.0, 0.2)], 4), loc=(0.12 * sx, 0, 0.86), rot=(0, 0.35 * sx, math.pi / 4), scale=(1, 0.5, 1))
    for sx, s in ((1, 'L'), (-1, 'R')):
        EX(m, 'c1d', 'wing.' + s, [(0, 0.12), (0.25, 0.2), (0.55, 0.12), (0.48, -0.05), (0.38, 0.02), (0.28, -0.1), (0.15, -0.02), (0.0, -0.1)], 0.03, (0.15 * sx, 0.02, 0.7), scale=(sx, 1, 1))
    eyes(m, 'body', 0.08, -0.2, 0.74, 0.055, 'angry')
    SP(m, 'white', 'body', (0.04, -0.21, 0.6), (0.015, 0.01, 0.03), mirror=True)
    crown(m, 'body', 0, 0, 0.92, 0.11)
    return m


def mob_moth():
    m = plan_flyer('mob_moth', bz=0.6, wing=(0.08, 0.7), head=(0, -0.05, 0.85))
    SP(m, 'cloth', 'body', (0, 0.05, 0.6), (0.11, 0.11, 0.25))
    SP(m, 'cloth', 'head', (0, -0.05, 0.88), 0.11)
    for sx in (1, -1):
        TB(m, 'c2', 'head', [(0.04 * sx, -0.08, 0.96), (0.1 * sx, -0.12, 1.08), (0.16 * sx, -0.08, 1.12)], [0.01, 0.01, 0.01], seg=4)
    for sx, s in ((1, 'L'), (-1, 'R')):
        EX(m, 'c1', 'wing.' + s, [(0, 0.05), (0.2, 0.32), (0.42, 0.3), (0.45, 0.05), (0.3, -0.1), (0.38, -0.3), (0.2, -0.32), (0.0, -0.1)], 0.02, (0.08 * sx, 0.04, 0.72), scale=(sx, 1, 1))
        SP(m, 'c2', 'wing.' + s, (0.27 * sx, 0.05, 0.86), (0.07, 0.025, 0.07))
        SP(m, 'c2', 'wing.' + s, (0.22 * sx, 0.05, 0.5), (0.05, 0.025, 0.05))
    eyes(m, 'head', 0.05, -0.13, 0.9, 0.04, 'dot')
    return m


def mob_stump():
    m = plan_plant('mob_stump', 0.55, leaves=(0.3, 0.5))
    m.add('body', 'c1', 'stem', g_lathe([(0.36, 0.0), (0.3, 0.1), (0.28, 0.5), (0.3, 0.62)], 14))
    m.add('body', 'c1l', 'stem', disk(0.29, 0.02, 14), loc=(0, 0, 0.62))
    m.add('body', 'c1d', 'stem', g_torus(0.17, 0.015, 14, 4), loc=(0, 0, 0.64))
    for sx, s in ((1, 'L'), (-1, 'R')):
        TB(m, 'c1', 'leaf.' + s, [(0.28 * sx, 0, 0.45), (0.45 * sx, 0, 0.58), (0.55 * sx, 0, 0.72)], [0.06, 0.05, 0.03], seg=6)
        SP(m, 'c2', 'leaf.' + s, (0.57 * sx, 0, 0.76), 0.09)
    SP(m, 'c2', 'head', (0.1, 0.05, 0.68), 0.09)
    eyes(m, 'stem', 0.1, -0.29, 0.38, 0.06); mouth(m, 'stem', -0.3, 0.25, 0.05)
    for a in (0.3, 2.0, 3.8, 5.2):
        TB(m, 'c1d', 'root', [(math.cos(a) * 0.3, math.sin(a) * 0.3, 0.06), (math.cos(a) * 0.5, math.sin(a) * 0.5, 0.0)], [0.06, 0.02], seg=6)
    crown(m, 'stem', 0, 0, 0.66, 0.16)
    return m


def mob_crab():
    m = plan_multileg('mob_crab', bz=0.25, legs=((0.3, -0.02), (0.32, 0.1), (0.28, 0.2)), claws=(0.3, -0.2, 0.3))
    SP(m, 'c1', 'body', (0, 0.05, 0.3), (0.36, 0.26, 0.16), seg=18)
    for sx in (1, -1):
        TB(m, 'c1', 'body', [(0.08 * sx, -0.12, 0.38), (0.1 * sx, -0.14, 0.52)], [0.02, 0.02], seg=5)
        SP(m, 'white', 'body', (0.1 * sx, -0.14, 0.55), 0.05); SP(m, 'dark', 'body', (0.1 * sx, -0.18, 0.56), 0.025)
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'claw.' + s, [(0.25 * sx, -0.12, 0.3), (0.35 * sx, -0.25, 0.32)], [0.04, 0.05], seg=6)
        SP(m, 'c1', 'claw.' + s, (0.38 * sx, -0.32, 0.34), (0.11, 0.09, 0.08))
        m.add('body', 'c1d', 'claw.' + s, g_lathe([(0.04, 0), (0.0, 0.12)], 5), loc=(0.42 * sx, -0.38, 0.34), rot=(-1.4, 0, 0.3 * sx))
    mouth(m, 'body', -0.2, 0.26, 0.04)
    for i, (x, y) in enumerate(((0.3, -0.02), (0.32, 0.1), (0.28, 0.2))):
        for s, sx in (('L', 1), ('R', -1)):
            TB(m, 'c1d', 'leg%d.%s' % (i, s), [(x * 0.8 * sx, y, 0.26), (x * 1.2 * sx, y, 0.22), (x * 1.35 * sx, y, 0.0)], [0.025, 0.022, 0.012], seg=5)
    crown(m, 'body', 0, 0.05, 0.42, 0.12)
    return m


def mob_scorpion():
    m = plan_multileg('mob_scorpion', bz=0.22, legs=((0.22, -0.05), (0.25, 0.08), (0.22, 0.2)), claws=(0.2, -0.25, 0.25), tail=(0, 0.25, 0.3))
    SP(m, 'c1', 'body', (0, 0.0, 0.26), (0.22, 0.32, 0.12), seg=16)
    for i in range(3):
        SP(m, 'c1d', 'body', (0, 0.12 - i * 0.12, 0.34), (0.2, 0.05, 0.03))
    TB(m, 'c1', 'tail', bez((0, 0.3, 0.3), (0, 0.6, 0.6), (0, 0.35, 0.85), 7), [0.08, 0.075, 0.07, 0.065, 0.06, 0.055, 0.05, 0.05], seg=8)
    m.add('body', 'c2', 'tail', g_lathe([(0.06, 0), (0.0, 0.18)], 6), loc=(0, 0.33, 0.86), rot=(-2.3, 0, 0))
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'claw.' + s, [(0.12 * sx, -0.2, 0.26), (0.24 * sx, -0.35, 0.28)], [0.04, 0.045], seg=6)
        SP(m, 'c1', 'claw.' + s, (0.26 * sx, -0.44, 0.29), (0.09, 0.11, 0.06))
    eyes(m, 'body', 0.06, -0.3, 0.32, 0.04, 'dot')
    for i, (x, y) in enumerate(((0.22, -0.05), (0.25, 0.08), (0.22, 0.2))):
        for s, sx in (('L', 1), ('R', -1)):
            TB(m, 'c1d', 'leg%d.%s' % (i, s), [(x * 0.7 * sx, y, 0.24), (x * 1.2 * sx, y, 0.2), (x * 1.4 * sx, y, 0.0)], [0.022, 0.02, 0.01], seg=5)
    crown(m, 'body', 0, -0.05, 0.36, 0.11)
    return m


def mob_spider():
    legs = ((0.2, -0.12), (0.24, -0.03), (0.24, 0.07), (0.2, 0.16))
    m = plan_multileg('mob_spider', bz=0.3, legs=legs)
    SP(m, 'c1', 'body', (0, 0.15, 0.36), (0.26, 0.3, 0.22), seg=16)
    SP(m, 'c1', 'body', (0, -0.17, 0.3), (0.16, 0.15, 0.13))
    EX(m, 'c2', 'body', [(0, 0.08), (0.06, 0), (0, -0.08), (-0.06, 0)], 0.02, (0, 0.15, 0.585), rot=(math.pi / 2, 0, 0))
    eyes(m, 'body', 0.06, -0.3, 0.33, 0.04, 'glow')
    SP(m, 'glow', 'body', (0.03, -0.29, 0.38), 0.02, mirror=True)
    for i, (x, y) in enumerate(legs):
        for s, sx in (('L', 1), ('R', -1)):
            TB(m, 'c1d', 'leg%d.%s' % (i, s), [(x * 0.6 * sx, y, 0.32), (x * 1.5 * sx, y * 1.4, 0.5), (x * 2.0 * sx, y * 1.6, 0.0)], [0.03, 0.025, 0.012], seg=5)
    crown(m, 'body', 0, 0.12, 0.56, 0.12)
    return m


def mob_turtle():
    m = plan_quad('mob_turtle', bz=0.25, blen=0.6, head=(0, -0.35, 0.28), legx=0.24, tail=(0, 0.35, 0.2))
    m.add('body', 'c1', 'body', dome(0.42, 0.34, math.pi / 2, 16, 6), loc=(0, 0.02, 0.16), scale=(1, 1.15, 1))
    for (x, y) in ((0, 0.02), (0.18, -0.12), (-0.18, -0.12), (0.18, 0.18), (-0.18, 0.18)):
        SP(m, 'c1d', 'body', (x, y, 0.42 - (abs(x) + abs(y - 0.02)) * 0.4), (0.1, 0.1, 0.03), seg=6, rings=4)
    m.add('body', 'c2', 'body', g_torus(0.42, 0.04, 20, 5), loc=(0, 0.02, 0.17), scale=(1, 1.15, 1))
    SP(m, 'c2', 'head', (0, -0.48, 0.3), (0.14, 0.15, 0.12), seg=14)
    quad_legs(m, 'c2', 0.26, -0.2, 0.25, 0.17, 0.07)
    CN(m, 'c2', 'tail', (0, 0.48, 0.15), 0.04, 0.1, rot=(-1.6, 0, 0))
    eyes(m, 'head', 0.06, -0.6, 0.34, 0.04)
    crown(m, 'body', 0, 0.02, 0.48, 0.12)
    return m


def mob_snail():
    m = plan_chain('mob_snail', 3, start=(0, 0.25, 0.08), step=(0, -0.22, 0.0), wave='pitch', amp=6)
    m.add('body', 'c2', 's0', g_tube([(0, 0.3, 0.08), (0, 0.0, 0.08), (0, -0.25, 0.1), (0, -0.4, 0.22)], [0.1, 0.12, 0.11, 0.09], 10))
    m.add('body', 'c1', 's0', g_torus(0.2, 0.12, 18, 9), loc=(0, 0.1, 0.36), rot=(0, math.pi / 2, 0))
    SP(m, 'c1', 's0', (0, 0.1, 0.36), (0.12, 0.15, 0.15))
    m.add('body', 'c1d', 's0', g_torus(0.1, 0.03, 14, 5), loc=(0.11, 0.1, 0.36), rot=(0, math.pi / 2, 0))
    for sx in (1, -1):
        TB(m, 'c2', 's2', [(0.04 * sx, -0.42, 0.28), (0.08 * sx, -0.45, 0.45)], [0.02, 0.015], seg=5)
        SP(m, 'white', 's2', (0.08 * sx, -0.46, 0.47), 0.04); SP(m, 'dark', 's2', (0.08 * sx, -0.49, 0.47), 0.02)
    blush(m, 's2', 0.08, -0.48, 0.22, 0.03); mouth(m, 's2', -0.49, 0.2, 0.025)
    return m


def mob_lizard():
    m = plan_quad('mob_lizard', bz=0.22, blen=0.6, head=(0, -0.35, 0.3), legx=0.18, tail=(0, 0.32, 0.22))
    SP(m, 'c1', 'body', (0, 0, 0.24), (0.17, 0.36, 0.13), seg=16)
    SP(m, 'c2', 'body', (0, -0.02, 0.17), (0.12, 0.28, 0.07))
    SP(m, 'c1', 'head', (0, -0.45, 0.3), (0.15, 0.17, 0.11), seg=14)
    TB(m, 'c1', 'tail', bez((0, 0.3, 0.23), (0, 0.6, 0.18), (0.15, 0.8, 0.12), 6), taper(7, 0.11, 0.0), seg=8)
    for i in range(5):
        CN(m, 'c2', 'body', (0, -0.2 + i * 0.1, 0.35), 0.03, 0.06, seg=4)
    quad_legs(m, 'c1', 0.2, -0.18, 0.18, 0.2, 0.04, 'c1d')
    eyes(m, 'head', 0.08, -0.54, 0.36, 0.045)
    SP(m, 'glow', 'tail', (0.15, 0.82, 0.14), 0.06, part='opt_tail')
    crown(m, 'head', 0, -0.42, 0.42, 0.1)
    return m


def mob_frog():
    m = plan_quad('mob_frog', bz=0.25, blen=0.4, head=(0, -0.1, 0.45), legx=0.2, tail=(0, 0.2, 0.25))
    SP(m, 'c1', 'body', (0, 0, 0.3), (0.32, 0.3, 0.26), seg=18)
    SP(m, 'c2', 'body', (0, -0.12, 0.26), (0.24, 0.2, 0.18))
    for sx in (1, -1):
        SP(m, 'c1', 'head', (0.15 * sx, -0.12, 0.55), 0.11)
        SP(m, 'white', 'head', (0.15 * sx, -0.18, 0.58), (0.075, 0.05, 0.075)); SP(m, 'dark', 'head', (0.15 * sx, -0.22, 0.58), (0.04, 0.03, 0.045))
    TB(m, 'dark', 'head', [(0.14, -0.29, 0.34), (0.0, -0.31, 0.3), (-0.14, -0.29, 0.34)], [0.01, 0.01, 0.01], seg=4)
    blush(m, 'head', 0.2, -0.26, 0.36, 0.05)
    for n, x, y in (('fl', 0.15, -0.18), ('fr', -0.15, -0.18)):
        TB(m, 'c1', 'leg.' + n, [(x, y, 0.2), (x * 1.2, y - 0.05, 0.03)], [0.05, 0.04], seg=6); SP(m, 'c1', 'leg.' + n, (x * 1.25, y - 0.08, 0.02), (0.06, 0.07, 0.02))
    for n, x, y in (('bl', 0.25, 0.1), ('br', -0.25, 0.1)):
        SP(m, 'c1', 'leg.' + n, (x, y, 0.15), (0.1, 0.16, 0.1)); SP(m, 'c1', 'leg.' + n, (x * 1.1, y - 0.08, 0.02), (0.07, 0.1, 0.02))
    crown(m, 'head', 0, -0.1, 0.62, 0.13)
    return m


def mob_boar():
    m = plan_quad('mob_boar', bz=0.4, blen=0.7, head=(0, -0.35, 0.45), legx=0.15, tail=(0, 0.38, 0.5))
    SP(m, 'c1', 'body', (0, 0.02, 0.45), (0.27, 0.42, 0.26), seg=16)
    SP(m, 'c1', 'head', (0, -0.42, 0.45), (0.2, 0.22, 0.18), seg=14)
    m.add('body', 'pink', 'head', ('cyl', {'r1': 0.08, 'r2': 0.08, 'h': 0.08, 'seg': 12}), loc=(0, -0.62, 0.4), rot=(math.pi / 2, 0, 0))
    SP(m, 'dark', 'head', (0.03, -0.7, 0.41), 0.015, mirror=True)
    for sx in (1, -1):
        m.add('body', 'c2', 'head', ('tube', {'path': [(0.09 * sx, -0.58, 0.34), (0.13 * sx, -0.66, 0.4), (0.12 * sx, -0.66, 0.5)], 'radii': [0.03, 0.022, 0.0], 'seg': 6}))
        m.add('body', 'c1d', 'head', g_lathe([(0.06, 0), (0.0, 0.12)], 4), loc=(0.13 * sx, -0.35, 0.6), rot=(0.3, 0.3 * sx, 0), scale=(1, 0.5, 1))
    for i in range(6):
        CN(m, 'c1d', 'body', (0, -0.25 + i * 0.1, 0.66 - abs(i - 2) * 0.02), 0.04, 0.1, seg=4)
    quad_legs(m, 'c1d', 0.15, -0.22, 0.25, 0.35, 0.06, 'dark')
    TB(m, 'c1', 'tail', [(0, 0.42, 0.5), (0.04, 0.5, 0.48), (0, 0.52, 0.42)], [0.02, 0.02, 0.0], seg=5)
    eyes(m, 'head', 0.09, -0.58, 0.52, 0.04, 'angry')
    crown(m, 'head', 0, -0.4, 0.62, 0.12)
    return m


def mob_deer():
    m = plan_quad('mob_deer', bz=0.55, blen=0.6, head=(0, -0.3, 0.85), legx=0.12, tail=(0, 0.3, 0.65))
    SP(m, 'c1', 'body', (0, 0, 0.6), (0.18, 0.34, 0.18), seg=16)
    for (x, y) in ((0.1, -0.05), (-0.08, 0.1), (0.12, 0.15), (-0.1, -0.12)):
        SP(m, 'white', 'body', (x * 1.6, y, 0.72), 0.03)
    TB(m, 'c1', 'head', [(0, -0.25, 0.65), (0, -0.33, 0.85)], [0.08, 0.07], seg=8)
    SP(m, 'c1', 'head', (0, -0.38, 0.92), (0.12, 0.16, 0.11), seg=14)
    SP(m, 'dark', 'head', (0, -0.53, 0.9), 0.025)
    for sx in (1, -1):
        m.add('body', 'c1', 'head', g_lathe([(0.05, 0), (0.0, 0.14)], 4), loc=(0.1 * sx, -0.33, 0.98), rot=(0, 1.2 * sx, 0), scale=(1, 0.5, 1))
        TB(m, 'c2', 'head', bez((0.05 * sx, -0.36, 1.0), (0.2 * sx, -0.3, 1.15), (0.22 * sx, -0.32, 1.32), 4), [0.025, 0.022, 0.02, 0.015, 0.008], seg=5)
        TB(m, 'c2', 'head', [(0.15 * sx, -0.32, 1.12), (0.28 * sx, -0.34, 1.2)], [0.018, 0.008], seg=5)
    quad_legs(m, 'c1', 0.12, -0.2, 0.2, 0.55, 0.04, 'dark')
    SP(m, 'white', 'tail', (0, 0.34, 0.66), 0.06)
    eyes(m, 'head', 0.06, -0.47, 0.96, 0.04)
    crown(m, 'head', 0, -0.36, 1.05, 0.1)
    SP(m, 'glow', 'head', (0, -0.36, 1.3), 0.06, part='opt_glow')
    return m


def mob_bear():
    m = plan_biped('mob_bear', hip=0.35, chest=0.55, head=0.9, arm=(0.32, 0.82), leg=0.16)
    SP(m, 'c1', 'hips', (0, 0, 0.42), (0.32, 0.28, 0.3), seg=16)
    SP(m, 'c1', 'chest', (0, 0, 0.72), (0.3, 0.26, 0.24), seg=16)
    SP(m, 'c2', 'chest', (0, -0.16, 0.55), (0.22, 0.12, 0.25))
    SP(m, 'c1', 'head', (0, -0.02, 1.08), (0.25, 0.22, 0.21), seg=16)
    SP(m, 'c2', 'head', (0, -0.2, 1.02), (0.11, 0.08, 0.08))
    SP(m, 'dark', 'head', (0, -0.27, 1.05), (0.04, 0.025, 0.03))
    for sx in (1, -1):
        SP(m, 'c1', 'head', (0.2 * sx, 0.0, 1.27), (0.08, 0.05, 0.08)); SP(m, 'c2', 'head', (0.2 * sx, -0.03, 1.27), (0.045, 0.03, 0.045))
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'arm.' + s, [(0.32 * sx, 0, 0.8), (0.38 * sx, -0.05, 0.5)], [0.09, 0.08], seg=8)
        SP(m, 'c1', 'arm.' + s, (0.38 * sx, -0.06, 0.46), 0.08)
        TB(m, 'c1', 'leg.' + s, [(0.16 * sx, 0, 0.3), (0.17 * sx, 0, 0.06)], [0.1, 0.09], seg=8)
        SP(m, 'c1d', 'leg.' + s, (0.17 * sx, -0.06, 0.05), (0.1, 0.13, 0.06))
    eyes(m, 'head', 0.1, -0.19, 1.13, 0.045, 'cute')
    m.add('opt_angry', 'dark', 'head', ('tube', {'path': [(0.04, -0.21, 1.19), (0.15, -0.19, 1.22)], 'radii': [0.012, 0.012], 'seg': 4}), mirror=True)
    m.add('opt_pot', 'gold', 'arm.L', ('cyl', {'r1': 0.08, 'r2': 0.09, 'h': 0.14, 'seg': 10}), loc=(0.38, -0.14, 0.4))
    crown(m, 'head', 0, 0, 1.27, 0.14)
    return m


def mob_monkey():
    m = plan_biped('mob_monkey', hip=0.3, chest=0.45, head=0.72, arm=(0.2, 0.62), leg=0.1)
    SP(m, 'c1', 'hips', (0, 0, 0.36), (0.2, 0.18, 0.18), seg=14)
    SP(m, 'c1', 'chest', (0, 0, 0.55), (0.19, 0.16, 0.16), seg=14)
    SP(m, 'c2', 'chest', (0, -0.1, 0.5), (0.13, 0.08, 0.15))
    SP(m, 'c1', 'head', (0, 0, 0.88), (0.22, 0.2, 0.2), seg=16)
    SP(m, 'c2', 'head', (0, -0.14, 0.85), (0.15, 0.08, 0.13))
    for sx in (1, -1):
        SP(m, 'c2', 'head', (0.22 * sx, 0, 0.9), (0.06, 0.04, 0.07)); SP(m, 'c1', 'head', (0.24 * sx, 0.01, 0.9), (0.04, 0.03, 0.05))
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'arm.' + s, [(0.2 * sx, 0, 0.6), (0.3 * sx, -0.05, 0.25)], [0.05, 0.045], seg=7)
        SP(m, 'c2', 'arm.' + s, (0.31 * sx, -0.06, 0.22), 0.05)
        TB(m, 'c1', 'leg.' + s, [(0.1 * sx, 0, 0.3), (0.12 * sx, -0.02, 0.05)], [0.06, 0.05], seg=7)
        SP(m, 'c2', 'leg.' + s, (0.12 * sx, -0.06, 0.03), (0.06, 0.09, 0.04))
    TB(m, 'c1', 'hips', bez((0, 0.15, 0.3), (0, 0.5, 0.2), (0.1, 0.45, 0.6), 6), [0.035] * 6 + [0.02], seg=6)
    eyes(m, 'head', 0.07, -0.19, 0.9, 0.045); mouth(m, 'head', -0.22, 0.8, 0.04)
    m.add('opt_banana', 'gold', 'arm.L', ('tube', {'path': bez((0.3, -0.1, 0.22), (0.36, -0.15, 0.32), (0.34, -0.1, 0.42), 4), 'radii': [0.02, 0.035, 0.035, 0.03, 0.01], 'seg': 6}))
    crown(m, 'head', 0, 0, 1.06, 0.12)
    return m


def humanoid_limbs(m, body, skin, arm_r=0.06, leg_r=0.07, hand=None, foot=None, arm=(0.28, 0.85), hip=0.45, leg=0.12, reach=0.45):
    for sx, s in ((1, 'L'), (-1, 'R')):
        TB(m, body, 'arm.' + s, [(arm[0] * sx, 0, arm[1]), (arm[0] * 1.15 * sx, -0.03, arm[1] - reach)], [arm_r, arm_r * 0.9], seg=8)
        SP(m, hand or skin, 'arm.' + s, (arm[0] * 1.17 * sx, -0.04, arm[1] - reach - 0.03), arm_r * 1.1)
        TB(m, body, 'leg.' + s, [(leg * sx, 0, hip), (leg * sx, 0, 0.08)], [leg_r, leg_r * 0.9], seg=8)
        SP(m, foot or body, 'leg.' + s, (leg * sx, -0.04, 0.06), (leg_r * 1.15, leg_r * 1.6, leg_r * 0.8))


def mob_goblin():
    m = plan_biped('mob_goblin', hip=0.32, chest=0.48, head=0.75, arm=(0.22, 0.65), leg=0.1)
    m.add('body', 'c2', 'hips', g_lathe([(0.2, 0.22), (0.2, 0.42)], 12))
    SP(m, 'c2', 'chest', (0, 0, 0.55), (0.19, 0.16, 0.18), seg=14)
    SP(m, 'c1', 'head', (0, 0, 0.9), (0.22, 0.2, 0.2), seg=16)
    for sx in (1, -1):
        m.add('body', 'c1', 'head', g_lathe([(0.07, 0), (0.0, 0.3)], 6), loc=(0.2 * sx, 0.02, 0.92), rot=(0, 1.4 * sx, 0), scale=(1, 0.45, 1))
    SP(m, 'c1d', 'head', (0, -0.21, 0.86), (0.05, 0.06, 0.06))
    m.add('body', 'white', 'head', g_lathe([(0.02, 0), (0.0, 0.05)], 4), loc=(0.06, -0.17, 0.78), mirror=True)
    humanoid_limbs(m, 'c1', 'c1', 0.045, 0.055, arm=(0.22, 0.65), hip=0.32, leg=0.1, reach=0.33)
    m.add('body', 'wood', 'arm.R', ('cyl', {'r1': 0.03, 'r2': 0.05, 'h': 0.45, 'seg': 7}), loc=(-0.26, -0.06, 0.26), rot=(1.0, 0, 0))
    m.add('opt_pick', 'steel', 'arm.R', g_torus(0.16, 0.025, 10, 5, math.pi * 0.7), loc=(-0.26, -0.45, 0.48), rot=(0, math.pi / 2, 0))
    eyes(m, 'head', 0.08, -0.18, 0.93, 0.05, 'angry', iris='red')
    crown(m, 'head', 0, 0, 1.06, 0.13)
    return m


def mob_skeleton():
    m = plan_biped('mob_skeleton', hip=0.45, chest=0.62, head=0.95, arm=(0.2, 0.82), leg=0.1)
    m.add('body', 'bone', 'chest', g_lathe([(0.04, 0.5), (0.05, 0.9)], 6))
    for i in range(4):
        m.add('body', 'bone', 'chest', g_torus(0.13 - abs(i - 1) * 0.015, 0.02, 14, 4), loc=(0, 0.0, 0.62 + i * 0.07), scale=(1, 0.8, 1))
    m.add('body', 'bone', 'hips', g_torus(0.12, 0.035, 12, 5), loc=(0, 0, 0.47), scale=(1, 0.8, 1))
    SP(m, 'bone', 'head', (0, 0, 1.08), (0.2, 0.19, 0.18), seg=16)
    SP(m, 'bone', 'head', (0, -0.08, 0.94), (0.12, 0.1, 0.06))
    for sx in (1, -1):
        SP(m, 'dark', 'head', (0.075 * sx, -0.16, 1.08), (0.05, 0.03, 0.055))
    for i in range(4):
        CN(m, 'white', 'head', (-0.045 + i * 0.03, -0.17, 0.92), 0.012, 0.03, seg=4)
    humanoid_limbs(m, 'bone', 'bone', 0.025, 0.03, arm=(0.2, 0.82), hip=0.45, leg=0.1, reach=0.4)
    eyes(m, 'head', 0.075, -0.18, 1.08, 0.03, 'glow')
    m.add('opt_bow', 'wood', 'arm.L', ('tube', {'path': [(0.26, -0.05 - 0.12 * (1 - t * t), 0.42 + t * 0.35) for t in [i / 4 - 1 for i in range(9)]], 'radii': [0.02] * 9, 'seg': 5}))
    m.add('opt_shield', 'steel', 'arm.L', g_extrude([(-0.13, 0.15), (0.13, 0.15), (0.14, -0.02), (0, -0.18), (-0.14, -0.02)], 0.04), loc=(0.3, -0.08, 0.5), rot=(0, 0, 0.5))
    m.add('opt_hat', 'c2', 'head', ('tube', {'path': [(0, 0, 1.2), (0, 0.04, 1.5), (0.05, 0.14, 1.65)], 'radii': [0.24, 0.12, 0.0], 'seg': 12}))
    m.add('opt_hat', 'c2', 'head', disk(0.36, 0.03, 18), loc=(0, 0, 1.2))
    m.add('body', 'steel', 'arm.R', g_extrude([(-0.025, 0.05), (0.025, 0.05), (0.02, 0.5), (0.0, 0.56), (-0.02, 0.5)], 0.015), loc=(-0.24, -0.05, 0.4), rot=(1.1, 0, 0), smooth=False)
    crown(m, 'head', 0, 0, 1.22, 0.13)
    return m


def mob_knight():
    m = plan_biped('mob_knight', hip=0.45, chest=0.62, head=0.98, arm=(0.27, 0.85), leg=0.12)
    m.add('body', 'steel', 'chest', g_lathe([(0.2, 0.55), (0.24, 0.7), (0.23, 0.85), (0.14, 0.96)], 14))
    m.add('body', 'steel', 'hips', g_lathe([(0.22, 0.35), (0.2, 0.55)], 14))
    m.add('body', 'c2', 'chest', g_extrude([(-0.24, 0.0), (0.24, 0.0), (0.3, -0.7), (-0.3, -0.7)], 0.03), loc=(0, 0.2, 0.92), rot=(-0.1, 0, 0))
    SP(m, 'steel', 'head', (0, 0, 1.12), (0.2, 0.2, 0.21), seg=16)
    m.add('body', 'dark', 'head', ('box', {'sx': 0.26, 'sy': 0.05, 'sz': 0.04}), loc=(0, -0.19, 1.12))
    m.add('body', 'red', 'head', ('tube', {'path': [(0, -0.05, 1.3), (0, 0.1, 1.42), (0, 0.3, 1.3)], 'radii': [0.04, 0.06, 0.0], 'seg': 6}))
    for sx in (1, -1):
        m.add('body', 'steel', 'arm.' + ('L' if sx > 0 else 'R'), dome(0.12, 0.1, 1.4, 10, 4), loc=(0.27 * sx, 0, 0.86), rot=(0, 0.6 * sx, 0))
    humanoid_limbs(m, 'steel', 'c1d', 0.06, 0.07, arm=(0.27, 0.85), hip=0.45, leg=0.12, reach=0.4)
    m.add('body', 'c1', 'arm.R', g_extrude([(-0.035, 0.08), (0.035, 0.08), (0.035, 0.7), (0.0, 0.8), (-0.035, 0.7)], 0.02), loc=(-0.32, -0.05, 0.42), rot=(0.9, 0, 0), smooth=False)
    m.add('body', 'gold', 'arm.R', ('box', {'sx': 0.18, 'sy': 0.05, 'sz': 0.04}), loc=(-0.32, -0.12, 0.48), rot=(0.9, 0, 0))
    eyes(m, 'head', 0.06, -0.22, 1.12, 0.03, 'glow')
    m.add('opt_spear', 'wood', 'arm.R', ('cyl', {'r1': 0.025, 'r2': 0.025, 'h': 1.4, 'seg': 6}), loc=(-0.32, 0.2, 0.1), rot=(0.4, 0, 0))
    crown(m, 'head', 0, 0, 1.3, 0.13)
    return m


def mob_mummy():
    m = plan_biped('mob_mummy', hip=0.45, chest=0.62, head=0.95, arm=(0.24, 0.85), leg=0.1)
    m.add('body', 'c1', 'chest', g_lathe([(0.18, 0.5), (0.2, 0.7), (0.19, 0.85), (0.12, 0.95)], 14))
    m.add('body', 'c1', 'hips', g_lathe([(0.18, 0.35), (0.18, 0.55)], 14))
    for i in range(6):
        m.add('body', 'c1d', 'chest' if i > 2 else 'hips', g_torus(0.19, 0.018, 14, 4), loc=(0, 0, 0.4 + i * 0.1), rot=(0.15 * (1 if i % 2 else -1), 0, 0))
    SP(m, 'c1', 'head', (0, 0, 1.1), (0.2, 0.19, 0.2), seg=16)
    for i in range(3):
        m.add('body', 'c1d', 'head', g_torus(0.2, 0.018, 16, 4), loc=(0, 0, 1.02 + i * 0.09), rot=(0.2 * (1 if i % 2 else -1), 0, 0))
    m.add('body', 'dark', 'head', ('box', {'sx': 0.24, 'sy': 0.05, 'sz': 0.06}), loc=(0, -0.17, 1.12))
    humanoid_limbs(m, 'c1', 'c1', 0.05, 0.06, arm=(0.24, 0.85), hip=0.45, leg=0.1, reach=0.4)
    eyes(m, 'head', 0.06, -0.2, 1.12, 0.035, 'glow')
    m.add('opt_scarab', 'gold', 'chest', ('sphere', {'seg': 8, 'rings': 5}), loc=(0, -0.2, 0.8), scale=(0.06, 0.03, 0.05))
    crown(m, 'head', 0, 0, 1.27, 0.13)
    return m


def mob_pharaoh():
    m = mob_mummy()
    m.name = 'mob_pharaoh'
    m.parts.pop('eyes', None)
    m.add('body', 'gold', 'head', dome(0.25, 0.25, math.pi * 0.55, 16), loc=(0, 0.02, 1.07))
    for sx in (1, -1):
        m.add('body', 'gold', 'head', g_extrude([(-0.08, 0.1), (0.08, 0.1), (0.1, -0.3), (-0.06, -0.3)], 0.06), loc=(0.2 * sx, 0.02, 1.0), rot=(0, 0, 0.2 * sx))
    m.add('body', 'c2', 'head', ('box', {'sx': 0.08, 'sy': 0.02, 'sz': 0.45}), loc=(0.23, -0.0, 0.96))
    SP(m, 'skin_ph', 'head', (0, -0.17, 1.08), (0.15, 0.04, 0.15))
    m.role('skin_ph', '#c8a070')
    eyes(m, 'head', 0.065, -0.21, 1.1, 0.04, 'cute')
    m.add('body', 'gold', 'arm.L', ('cyl', {'r1': 0.02, 'r2': 0.02, 'h': 1.0, 'seg': 6}), loc=(0.29, -0.08, 0.0))
    SP(m, 'c2', 'arm.L', (0.29, -0.08, 1.05), 0.06)
    return m


def mob_pirate():
    m = plan_biped('mob_pirate', hip=0.45, chest=0.62, head=0.95, arm=(0.25, 0.85), leg=0.11)
    m.add('body', 'white', 'chest', g_lathe([(0.19, 0.5), (0.21, 0.7), (0.2, 0.85), (0.13, 0.95)], 14))
    for i in range(4):
        m.add('body', 'c2', 'chest', g_torus(0.205, 0.02, 14, 4), loc=(0, 0, 0.56 + i * 0.09), scale=(1, 0.95, 1))
    m.add('body', 'c2', 'hips', g_lathe([(0.2, 0.35), (0.2, 0.55)], 14))
    SP(m, 'c1', 'head', (0, 0, 1.1), (0.2, 0.19, 0.19), seg=16)
    m.add('body', 'black', 'head', dome(0.24, 0.16, math.pi / 2, 14), loc=(0, 0, 1.18))
    m.add('body', 'black', 'head', deform_sphere(lambda x, y, z: (x * 0.34, y * 0.26, z * 0.02 + 0.08 * x * x * 4), 16, 6), loc=(0, 0, 1.2))
    SP(m, 'white', 'head', (0, -0.23, 1.28), (0.04, 0.01, 0.04))
    m.add('body', 'black', 'head', ('box', {'sx': 0.12, 'sy': 0.02, 'sz': 0.09}), loc=(0.07, -0.19, 1.12))
    humanoid_limbs(m, 'c1', 'c1', 0.05, 0.06, hand='c1', foot='black', arm=(0.25, 0.85), hip=0.45, leg=0.11, reach=0.4)
    m.add('body', 'steel', 'arm.R', g_extrude([(-0.02, 0.05), (0.02, 0.05), (0.06, 0.45), (0.0, 0.55), (-0.02, 0.45)], 0.015), loc=(-0.3, -0.05, 0.42), rot=(0.9, 0, 0), smooth=False)
    eyes(m, 'head', -0.07, -0.18, 1.12, 0.045)
    m.add('opt_ghost', 'c1l', 'hips', g_lathe([(0.24, 0.0), (0.22, 0.35)], 12, False, False))
    return m


def mob_giant():
    m = plan_biped('mob_giant', hip=0.5, chest=0.75, head=1.25, arm=(0.4, 1.1), leg=0.17)
    SP(m, 'c1', 'chest', (0, 0, 0.95), (0.42, 0.32, 0.36), seg=16)
    SP(m, 'c1', 'hips', (0, 0, 0.6), (0.32, 0.26, 0.22), seg=14)
    m.add('body', 'c2', 'hips', g_lathe([(0.34, 0.42), (0.36, 0.62)], 14))
    SP(m, 'c1', 'head', (0, -0.08, 1.38), (0.22, 0.2, 0.2), seg=16)
    SP(m, 'c1d', 'head', (0, -0.27, 1.35), (0.05, 0.05, 0.05))
    for sx in (1, -1):
        m.add('body', 'white', 'head', g_lathe([(0.025, 0), (0.0, 0.08)], 4), loc=(0.08 * sx, -0.24, 1.22))
    humanoid_limbs(m, 'c1', 'c1', 0.1, 0.11, arm=(0.4, 1.1), hip=0.5, leg=0.17, reach=0.6)
    eyes(m, 'head', 0.08, -0.25, 1.42, 0.05, 'angry')
    m.add('opt_cyclops', 'white', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=(0, -0.24, 1.42), scale=(0.09, 0.04, 0.09))
    m.add('opt_cyclops', 'dark', 'head', ('sphere', {'seg': 10, 'rings': 6}), loc=(0, -0.27, 1.42), scale=(0.05, 0.03, 0.05))
    m.add('opt_club', 'wood', 'arm.R', ('cyl', {'r1': 0.05, 'r2': 0.12, 'h': 0.8, 'seg': 8}), loc=(-0.48, -0.1, 0.45), rot=(1.0, 0, 0))
    m.add('opt_horn', 'bone', 'head', g_lathe([(0.04, 0), (0.0, 0.16)], 6), loc=(0.12, -0.05, 1.52), rot=(0, 0.4, 0), mirror=True)
    crown(m, 'head', 0, -0.08, 1.55, 0.15)
    return m


def mob_golem():
    m = plan_biped('mob_golem', hip=0.45, chest=0.65, head=1.15, arm=(0.42, 1.0), leg=0.17)
    m.add('body', 'c1', 'chest', ('box', {'sx': 0.7, 'sy': 0.45, 'sz': 0.5}), loc=(0, 0, 0.88))
    m.add('body', 'c1d', 'hips', ('box', {'sx': 0.5, 'sy': 0.36, 'sz': 0.25}), loc=(0, 0, 0.55))
    m.add('body', 'c1', 'head', ('box', {'sx': 0.34, 'sy': 0.3, 'sz': 0.28}), loc=(0, -0.02, 1.25))
    m.add('body', 'c2', 'chest', g_crystal(4, 0.25, 0.08, 0.1), loc=(0, -0.24, 0.78), smooth=False)
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        m.add('body', 'c1', 'arm.' + s, ('box', {'sx': 0.22, 'sy': 0.22, 'sz': 0.5}), loc=(0.48 * sx, 0, 0.75))
        m.add('body', 'c1d', 'arm.' + s, ('box', {'sx': 0.24, 'sy': 0.24, 'sz': 0.2}), loc=(0.5 * sx, -0.02, 0.42))
        m.add('body', 'c1', 'leg.' + s, ('box', {'sx': 0.22, 'sy': 0.24, 'sz': 0.45}), loc=(0.17 * sx, 0, 0.22))
        m.add('body', 'c2', 'chest', g_crystal(4, 0.25, 0.06, 0.08), loc=(0.3 * sx, 0.0, 1.1), rot=(0, 0.4 * sx, 0), smooth=False)
    eyes(m, 'head', 0.07, -0.17, 1.27, 0.05, 'glow')
    crown(m, 'head', 0, -0.02, 1.38, 0.15)
    return m


def mob_automaton():
    m = plan_biped('mob_automaton', hip=0.45, chest=0.62, head=1.0, arm=(0.3, 0.88), leg=0.13)
    m.add('body', 'c1', 'chest', ('box', {'sx': 0.46, 'sy': 0.34, 'sz': 0.42}), loc=(0, 0, 0.78))
    m.add('body', 'c1d', 'hips', ('box', {'sx': 0.36, 'sy': 0.28, 'sz': 0.2}), loc=(0, 0, 0.5))
    m.add('body', 'c1', 'head', ('box', {'sx': 0.34, 'sy': 0.3, 'sz': 0.26}), loc=(0, 0, 1.15))
    m.add('body', 'c2', 'chest', ('cyl', {'r1': 0.08, 'r2': 0.08, 'h': 0.03, 'seg': 14}), loc=(0, -0.17, 0.8), rot=(math.pi / 2, 0, 0))
    m.add('body', 'steel', 'head', ('cyl', {'r1': 0.012, 'r2': 0.012, 'h': 0.15, 'seg': 5}), loc=(0, 0, 1.28))
    SP(m, 'c2', 'head', (0, 0, 1.45), 0.04)
    m.add('body', 'dark', 'head', ('box', {'sx': 0.26, 'sy': 0.04, 'sz': 0.1}), loc=(0, -0.15, 1.16))
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        TB(m, 'steel', 'arm.' + s, [(0.3 * sx, 0, 0.88), (0.34 * sx, 0, 0.5)], [0.05, 0.05], seg=6)
        m.add('body', 'c1', 'arm.' + s, ('box', {'sx': 0.12, 'sy': 0.12, 'sz': 0.12}), loc=(0.35 * sx, 0, 0.45))
        TB(m, 'steel', 'leg.' + s, [(0.13 * sx, 0, 0.45), (0.13 * sx, 0, 0.1)], [0.05, 0.05], seg=6)
        m.add('body', 'c1d', 'leg.' + s, ('box', {'sx': 0.14, 'sy': 0.2, 'sz': 0.1}), loc=(0.13 * sx, -0.03, 0.05))
    eyes(m, 'head', 0.07, -0.18, 1.16, 0.04, 'glow')
    return m


def mob_yeti():
    m = plan_biped('mob_yeti', hip=0.35, chest=0.5, head=0.85, arm=(0.36, 0.72), leg=0.15)
    SP(m, 'c1', 'chest', (0, 0, 0.6), (0.4, 0.34, 0.45), seg=18)
    SP(m, 'c2', 'chest', (0, -0.25, 0.68), (0.22, 0.1, 0.18))
    for sx in (1, -1):
        m.add('body', 'c1', 'chest', g_lathe([(0.06, 0), (0.0, 0.18)], 5), loc=(0.2 * sx, 0.0, 1.0), rot=(0, 0.5 * sx, 0))
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'arm.' + s, [(0.36 * sx, 0, 0.72), (0.45 * sx, -0.05, 0.35)], [0.11, 0.1], seg=8)
        TB(m, 'c1', 'leg.' + s, [(0.15 * sx, 0, 0.3), (0.16 * sx, 0, 0.06)], [0.1, 0.1], seg=8)
    eyes(m, 'chest', 0.08, -0.33, 0.72, 0.05); blush(m, 'chest', 0.15, -0.31, 0.63, 0.04); mouth(m, 'chest', -0.34, 0.6, 0.04)
    crown(m, 'chest', 0, 0, 1.03, 0.14)
    return m


def mob_imp():
    m = plan_flyer('mob_imp', bz=0.55, wing=(0.14, 0.75), head=(0, 0, 0.9))
    SP(m, 'c1', 'body', (0, 0, 0.62), (0.18, 0.16, 0.2), seg=14)
    SP(m, 'c1', 'head', (0, 0, 0.92), (0.22, 0.2, 0.2), seg=16)
    for sx in (1, -1):
        m.add('body', 'c2', 'head', g_lathe([(0.04, 0), (0.0, 0.15)], 6), loc=(0.12 * sx, 0, 1.08), rot=(0, 0.4 * sx, 0))
        s = 'L' if sx > 0 else 'R'
        EX(m, 'c1d', 'wing.' + s, [(0, 0.1), (0.2, 0.22), (0.35, 0.15), (0.28, 0.02), (0.18, 0.05), (0.0, -0.08)], 0.025, (0.12 * sx, 0.12, 0.72), scale=(sx, 1, 1))
        TB(m, 'c1', 'body', [(0.08 * sx, 0, 0.48), (0.1 * sx, -0.02, 0.3)], [0.04, 0.035], seg=6)
    TB(m, 'c1', 'body', bez((0, 0.15, 0.5), (0, 0.4, 0.4), (0.1, 0.4, 0.65), 5), [0.025] * 5 + [0.0], seg=5)
    m.add('body', 'c1', 'body', g_lathe([(0.05, 0), (0.0, 0.08)], 3), loc=(0.1, 0.42, 0.66))
    eyes(m, 'head', 0.08, -0.18, 0.95, 0.05, 'angry', iris='gold'); mouth(m, 'head', -0.19, 0.84, 0.04)
    return m


def mob_gargoyle():
    m = plan_flyer('mob_gargoyle', bz=0.55, wing=(0.2, 0.85), head=(0, -0.05, 0.95))
    SP(m, 'c1', 'body', (0, 0, 0.68), (0.25, 0.22, 0.27), seg=16)
    SP(m, 'c1', 'head', (0, -0.05, 1.0), (0.2, 0.18, 0.17), seg=14)
    for sx in (1, -1):
        m.add('body', 'c1', 'head', g_lathe([(0.07, 0), (0.0, 0.2)], 4), loc=(0.13 * sx, 0, 1.12), rot=(0, 0.4 * sx, math.pi / 4), scale=(1, 0.5, 1))
        s = 'L' if sx > 0 else 'R'
        EX(m, 'c1d', 'wing.' + s, [(0, 0.15), (0.3, 0.35), (0.55, 0.3), (0.5, 0.0), (0.38, 0.1), (0.3, -0.1), (0.15, 0.0), (0.0, -0.1)], 0.03, (0.18 * sx, 0.12, 0.8), scale=(sx, 1, 1))
        TB(m, 'c1', 'body', [(0.12 * sx, 0, 0.5), (0.14 * sx, -0.05, 0.25)], [0.06, 0.05], seg=6)
        SP(m, 'c1d', 'body', (0.14 * sx, -0.09, 0.23), (0.06, 0.08, 0.04))
    eyes(m, 'head', 0.07, -0.19, 1.02, 0.04, 'glow')
    return m


def mob_angel():
    m = plan_flyer('mob_angel', bz=0.55, wing=(0.12, 0.85), head=(0, 0, 1.0))
    m.add('body', 'c2', 'body', g_lathe([(0.25, 0.2), (0.2, 0.5), (0.15, 0.85), (0.1, 0.92)], 14))
    SP(m, 'skin_a', 'head', (0, 0, 1.08), (0.2, 0.19, 0.19), seg=16)
    m.role('skin_a', '#ffe0c8')
    m.add('body', 'c1', 'head', dome(0.215, 0.2, math.pi * 0.62, 16), loc=(0, 0.02, 1.08))
    m.add('body', 'gold', 'head', g_torus(0.14, 0.02, 18, 5), loc=(0, 0.03, 1.38), rot=(0.2, 0, 0))
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        EX(m, 'white', 'wing.' + s, [(0, 0.1), (0.2, 0.35), (0.45, 0.45), (0.5, 0.25), (0.42, 0.05), (0.3, -0.12), (0.15, -0.15), (0.0, -0.05)], 0.03, (0.1 * sx, 0.12, 0.8), scale=(sx, 1, 1))
        TB(m, 'skin_a', 'body', [(0.12 * sx, 0, 0.82), (0.2 * sx, -0.05, 0.58)], [0.035, 0.03], seg=6)
    eyes(m, 'head', 0.07, -0.17, 1.07, 0.045); blush(m, 'head', 0.12, -0.16, 1.0, 0.035)
    return m


def mob_bee():
    m = plan_flyer('mob_bee', bz=0.6, wing=(0.1, 0.85), head=(0, -0.15, 0.8))
    SP(m, 'c1', 'body', (0, 0.12, 0.66), (0.2, 0.26, 0.2), seg=16)
    for i in range(2):
        m.add('body', 'c2', 'body', g_torus(0.19, 0.04, 16, 5), loc=(0, 0.05 + i * 0.13, 0.66), rot=(math.pi / 2, 0, 0), scale=(1, 1, 1.0 - i * 0.12))
    m.add('body', 'dark', 'body', g_lathe([(0.05, 0), (0.0, 0.12)], 6), loc=(0, 0.37, 0.62), rot=(-1.7, 0, 0))
    SP(m, 'c1', 'head', (0, -0.18, 0.78), (0.16, 0.15, 0.15), seg=14)
    for sx in (1, -1):
        TB(m, 'dark', 'head', [(0.05 * sx, -0.22, 0.9), (0.1 * sx, -0.28, 1.02)], [0.01, 0.01], seg=4)
        SP(m, 'dark', 'head', (0.1 * sx, -0.28, 1.03), 0.025)
        s = 'L' if sx > 0 else 'R'
        m.add('body', 'white', 'wing.' + s, ('sphere', {'seg': 10, 'rings': 6}), loc=(0.2 * sx, 0.08, 0.92), rot=(0, 0.6 * sx, 0), scale=(0.18, 0.02, 0.1))
    eyes(m, 'head', 0.07, -0.31, 0.8, 0.045)
    crown(m, 'head', 0, -0.18, 0.92, 0.11)
    return m


def mob_float_ghost(name, tail=True):
    m = plan_float(name, bz=0.4, arms=(0.25, 0.6))
    m.add('body', 'c1', 'body', g_lathe([(0.0, 0.05), (0.18, 0.1), (0.3, 0.3), (0.32, 0.6), (0.24, 0.85), (0.0, 0.95)], 16))
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        SP(m, 'c1', 'arm.' + s, (0.32 * sx, -0.05, 0.5), (0.08, 0.07, 0.12))
    eyes(m, 'body', 0.1, -0.27, 0.62, 0.07, 'dot'); mouth(m, 'body', -0.29, 0.48, 0.04)
    m.add('opt_lure', 'glow', 'arm.L', ('sphere', {'seg': 8, 'rings': 6}), loc=(0.4, -0.08, 0.45), scale=0.06)
    return m


def mob_ghost():
    m = mob_float_ghost('mob_ghost')
    SP(m, 'c2', 'arm.L', (0.42, -0.1, 0.4), (0.05, 0.05, 0.08))
    return m


def mob_wisp():
    m = plan_float('mob_wisp', bz=0.4)
    m.add('body', 'c1', 'body', g_lathe([(0.0, 0.1), (0.2, 0.2), (0.24, 0.35), (0.14, 0.6), (0.04, 0.8), (0.0, 0.85)], 14))
    m.add('body', 'c2', 'body', g_lathe([(0.0, 0.14), (0.12, 0.22), (0.13, 0.32), (0.06, 0.5), (0.0, 0.55)], 12), scale=(1, 1, 1))
    eyes(m, 'body', 0.06, -0.2, 0.32, 0.04, 'dot')
    return m


def mob_eye():
    m = plan_float('mob_eye', bz=0.5)
    SP(m, 'c1', 'body', (0, 0, 0.6), 0.32, seg=18, rings=12)
    SP(m, 'white', 'body', (0, -0.2, 0.6), (0.22, 0.16, 0.22))
    SP(m, 'c2', 'body', (0, -0.31, 0.6), (0.12, 0.07, 0.12))
    SP(m, 'dark', 'body', (0, -0.36, 0.6), (0.06, 0.04, 0.08))
    SP(m, 'white', 'body', (-0.04, -0.38, 0.64), 0.02)
    for i in range(7):
        a = TAU * i / 7
        TB(m, 'c1d', 'body', bez((math.cos(a) * 0.28, 0.08, 0.6 + math.sin(a) * 0.28), (math.cos(a) * 0.5, 0.2, 0.6 + math.sin(a) * 0.5), (math.cos(a + 0.4) * 0.6, 0.3, 0.6 + math.sin(a + 0.4) * 0.6), 4), [0.04, 0.035, 0.03, 0.02, 0.0], seg=5)
    return m


def mob_elemental():
    m = plan_float('mob_elemental', bz=0.3, arms=(0.32, 0.75))
    m.add('body', 'c1', 'body', g_lathe([(0.0, 0.1), (0.12, 0.2), (0.22, 0.5), (0.26, 0.75), (0.2, 0.9), (0.0, 0.95)], 14))
    SP(m, 'c1', 'body', (0, 0, 1.08), (0.2, 0.18, 0.19), seg=14)
    SP(m, 'c2', 'body', (0, -0.2, 0.7), 0.07)
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        SP(m, 'c1l', 'arm.' + s, (0.38 * sx, -0.05, 0.68), 0.1)
        SP(m, 'c2', 'arm.' + s, (0.4 * sx, -0.08, 0.66), 0.05)
    for i in range(5):
        a = (i - 2) * 0.3
        CN(m, 'c2', 'body', (math.sin(a) * 0.14, 0.02, 1.22), 0.03, 0.12, rot=(0, a, 0), seg=4)
    eyes(m, 'body', 0.07, -0.17, 1.1, 0.045, 'glow')
    return m


def mob_crystal():
    m = plan_float('mob_crystal', bz=0.4)
    m.add('body', 'c1', 'body', g_crystal(6, 1.0, 0.24, 0.32), loc=(0, 0, 0.15), smooth=False)
    for sx in (1, -1):
        m.add('body', 'c1l', 'body', g_crystal(5, 0.55, 0.12, 0.16), loc=(0.3 * sx, 0.02, 0.3), rot=(0, 0.35 * sx, 0), smooth=False)
    eyes(m, 'body', 0.07, -0.24, 0.66, 0.05, 'dot')
    return m


def mob_queen():
    m = plan_float('mob_queen', bz=0.2, arms=(0.22, 0.95))
    m.add('body', 'c1', 'body', g_lathe([(0.45, 0.0), (0.38, 0.25), (0.25, 0.55), (0.16, 0.8), (0.18, 0.95), (0.1, 1.02)], 18))
    for i in range(6):
        a = TAU * i / 6
        m.add('body', 'c2', 'body', g_crystal(4, 0.22, 0.05, 0.07), loc=(math.cos(a) * 0.42, math.sin(a) * 0.42, 0.0), smooth=False)
    SP(m, 'skin_q', 'body', (0, 0, 1.18), (0.18, 0.17, 0.18), seg=16)
    m.role('skin_q', '#e8f8ff')
    m.add('body', 'c1l', 'body', dome(0.195, 0.18, math.pi * 0.6, 16), loc=(0, 0.02, 1.18))
    for i, h in enumerate((0.14, 0.2, 0.28, 0.2, 0.14)):
        m.add('body', 'c2', 'body', g_crystal(4, h, 0.035, 0.03), loc=((i - 2) * 0.07, -0.08, 1.32), smooth=False)
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'arm.' + s, [(0.22 * sx, 0, 0.95), (0.3 * sx, -0.05, 0.62)], [0.04, 0.035], seg=6)
    m.add('body', 'c2', 'arm.R', ('cyl', {'r1': 0.018, 'r2': 0.018, 'h': 1.1, 'seg': 6}), loc=(-0.32, -0.08, 0.1))
    m.add('body', 'c2', 'arm.R', g_crystal(4, 0.22, 0.06, 0.08), loc=(-0.32, -0.08, 1.2), smooth=False)
    eyes(m, 'body', 0.065, -0.16, 1.17, 0.04)
    return m


def mob_lord():
    m = plan_float('mob_lord', bz=0.2, arms=(0.3, 1.0))
    m.add('body', 'c1', 'body', g_lathe([(0.5, 0.0), (0.42, 0.3), (0.32, 0.7), (0.3, 1.0), (0.24, 1.25), (0.0, 1.45)], 18))
    m.add('body', 'dark', 'body', ('sphere', {'seg': 14, 'rings': 8}), loc=(0, -0.13, 1.12), scale=(0.18, 0.14, 0.18))
    for sx in (1, -1):
        m.add('body', 'c1d', 'body', ('tube', {'path': bez((0.18 * sx, 0, 1.3), (0.45 * sx, 0, 1.4), (0.38 * sx, 0.05, 1.7), 5), 'radii': taper(6, 0.06, 0.0), 'seg': 7}))
        s = 'L' if sx > 0 else 'R'
        TB(m, 'c1', 'arm.' + s, [(0.3 * sx, 0, 1.0), (0.42 * sx, -0.1, 0.6)], [0.09, 0.07], seg=8)
    m.add('body', 'steel', 'arm.L', ('cyl', {'r1': 0.025, 'r2': 0.025, 'h': 1.5, 'seg': 6}), loc=(0.44, -0.12, 0.0))
    m.add('body', 'steel', 'arm.L', g_torus(0.25, 0.03, 12, 5, math.pi * 0.6), loc=(0.44, -0.37, 1.5), rot=(0, math.pi / 2, 0))
    eyes(m, 'body', 0.06, -0.26, 1.12, 0.05, 'glow')
    return m


def mob_scarecrow():
    m = plan_biped('mob_scarecrow', hip=0.5, chest=0.65, head=1.0, arm=(0.15, 0.88), leg=0.0)
    m.add('body', 'wood', 'hips', ('cyl', {'r1': 0.04, 'r2': 0.04, 'h': 0.6, 'seg': 6}), loc=(0, 0, 0.0))
    m.add('body', 'c1', 'chest', g_lathe([(0.24, 0.45), (0.2, 0.7), (0.2, 0.85), (0.12, 0.95)], 12))
    SP(m, 'cloth', 'head', (0, 0, 1.12), (0.2, 0.19, 0.19), seg=14)
    m.add('body', 'c2', 'head', disk(0.36, 0.03, 16), loc=(0, 0, 1.22))
    m.add('body', 'c2', 'head', g_lathe([(0.17, 0), (0.06, 0.25)], 12), loc=(0, 0, 1.22))
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        m.add('body', 'wood', 'arm.' + s, ('cyl', {'r1': 0.03, 'r2': 0.03, 'h': 0.4, 'seg': 6}), loc=(0.15 * sx, 0, 0.88), rot=(0, math.pi / 2 * sx, 0))
        SP(m, 'c1', 'arm.' + s, (0.3 * sx, 0, 0.88), (0.12, 0.08, 0.08))
        for k in range(3):
            CN(m, 'gold', 'arm.' + s, (0.56 * sx, 0, 0.86 + (k - 1) * 0.04), 0.012, 0.1, rot=(0, (math.pi / 2 + (k - 1) * 0.3) * sx, 0), seg=4)
        TB(m, 'dark', 'head', [(0.04 * sx, -0.18, 1.18), (0.1 * sx, -0.18, 1.12)], [0.012, 0.012], seg=4)
        TB(m, 'dark', 'head', [(0.1 * sx, -0.18, 1.18), (0.04 * sx, -0.18, 1.12)], [0.012, 0.012], seg=4)
    m.add('body', 'red', 'chest', ('box', {'sx': 0.08, 'sy': 0.02, 'sz': 0.08}), loc=(0.08, -0.2, 0.7))
    mouth(m, 'head', -0.18, 1.04, 0.05)
    m.anims = [a for a in m.anims if a[0] != 'move']
    m.anim('move', 12, {'root': [(0, (0, 0, 0), (0, 0, 0)), (6, (0, 0, 0), (0, 0, 0.18)), (12, (0, 0, 0), (0, 0, 0))], 'chest': [(0, (0, 0, -6)), (6, (0, 0, 6)), (12, (0, 0, -6))]})
    crown(m, 'head', 0, 0, 1.44, 0.12)
    return m


def mob_flytrap():
    m = plan_plant('mob_flytrap', 0.6, leaves=(0.05, 0.1))
    m.bone('jaw', 'head', (0, 0.0, 0.62))
    TB(m, 'leaf', 'stem', bez((0, 0, 0.05), (0.06, 0, 0.35), (0, 0, 0.6), 5), [0.06, 0.055, 0.05, 0.05, 0.05, 0.05], seg=7)
    m.add('body', 'c1', 'head', dome(0.3, 0.2, math.pi / 2, 16), loc=(0, -0.05, 0.66), scale=(1, 1.2, 1))
    m.add('body', 'c1', 'jaw', dome(0.3, 0.16, math.pi / 2, 16), loc=(0, -0.05, 0.64), rot=(math.pi, 0, 0), scale=(1, 1.2, 1))
    m.add('body', 'c2', 'jaw', disk(0.27, 0.02, 16), loc=(0, -0.05, 0.62), scale=(1, 1.2, 1))
    for i in range(7):
        a = math.pi * (0.1 + 0.8 * i / 6)
        m.add('body', 'white', 'head', g_lathe([(0.025, 0), (0.0, 0.07)], 4), loc=(math.cos(a) * 0.27, -0.05 - math.sin(a) * 0.32, 0.6), rot=(math.pi, 0, 0))
    for i in range(5):
        a = math.pi * (-0.2 + 1.4 * i / 4)
        CN(m, 'c2', 'head', (math.cos(a) * 0.15, -0.05 + math.sin(a) * 0.15, 0.82), 0.025, 0.09, seg=4)
    for sx, s in ((1, 'L'), (-1, 'R')):
        EX(m, 'leaf', 'leaf.' + s, leaf2d(0.18, 0.38), 0.02, (0.05 * sx, 0, 0.08), rot=(0.2, 0.0, -1.2 * sx))
    eyes(m, 'head', 0.1, -0.32, 0.76, 0.05, 'angry')
    m.anims = [a for a in m.anims if a[0] != 'attack']
    m.anim('attack', 12, {'stem': [(0, (0, 0, 0)), (4, (-18, 0, 0)), (7, (25, 0, 0)), (12, (0, 0, 0))], 'jaw': [(0, (0, 0, 0)), (4, (35, 0, 0)), (7, (0, 0, 0)), (12, (0, 0, 0))]}, loop=False)
    for a in m.anims:
        if a[0] == 'idle': a[4]['jaw'] = [(0, (0, 0, 0)), (20, (12, 0, 0)), (40, (0, 0, 0))]
    return m


def mob_mimic():
    m = plan_blob('mob_mimic')
    m.bone('lid', 'body', (0, 0.22, 0.42))
    m.add('body', 'c1', 'body', ('box', {'sx': 0.6, 'sy': 0.44, 'sz': 0.36}), loc=(0, 0, 0.22))
    m.add('body', 'gold', 'body', ('box', {'sx': 0.62, 'sy': 0.46, 'sz': 0.05}), loc=(0, 0, 0.1))
    m.add('body', 'c1', 'lid', deform_sphere(lambda x, y, z: (x * 0.3, y * 0.22, max(0, z) * 0.14), 16, 8), loc=(0, 0, 0.42))
    m.add('body', 'gold', 'lid', ('box', {'sx': 0.62, 'sy': 0.46, 'sz': 0.04}), loc=(0, 0, 0.42))
    m.add('body', 'gold', 'lid', ('box', {'sx': 0.1, 'sy': 0.04, 'sz': 0.12}), loc=(0, -0.24, 0.42))
    for i in range(6):
        m.add('body', 'white', 'body', g_lathe([(0.03, 0), (0.0, 0.07)], 4), loc=(-0.24 + i * 0.096, -0.21, 0.4))
        m.add('body', 'white', 'lid', g_lathe([(0.03, 0), (0.0, 0.07)], 4), loc=(-0.2 + i * 0.08, -0.21, 0.44), rot=(math.pi, 0, 0))
    m.add('body', 'tongue', 'body', ('sphere', {'seg': 10, 'rings': 6}), loc=(0.08, -0.25, 0.32), scale=(0.08, 0.12, 0.03), rot=(0.4, 0, 0))
    eyes(m, 'lid', 0.12, -0.2, 0.52, 0.045, 'angry', iris='red')
    for a in m.anims:
        if a[0] == 'idle': a[4]['lid'] = [(0, (0, 0, 0)), (18, (-12, 0, 0)), (36, (0, 0, 0))]
        if a[0] == 'attack': a[4]['lid'] = [(0, (0, 0, 0)), (3, (-45, 0, 0)), (6, (0, 0, 0)), (12, (0, 0, 0))]
        if a[0] == 'move': a[4]['lid'] = [(0, (0, 0, 0)), (4, (-25, 0, 0)), (9, (0, 0, 0)), (14, (0, 0, 0))]
    return m


def mob_penguin():
    m = plan_biped('mob_penguin', hip=0.2, chest=0.4, head=0.75, arm=(0.24, 0.6), leg=0.1)
    m.add('body', 'c1', 'chest', g_lathe([(0.0, 0.08), (0.28, 0.15), (0.3, 0.4), (0.26, 0.65), (0.2, 0.82), (0.0, 0.95)], 16))
    SP(m, 'c2', 'chest', (0, -0.12, 0.42), (0.22, 0.16, 0.3))
    SP(m, 'white', 'chest', (0, -0.16, 0.72), (0.18, 0.1, 0.13))
    m.add('body', 'orange', 'chest', g_lathe([(0.045, 0), (0.0, 0.1)], 6), loc=(0, -0.24, 0.68), rot=(-1.6, 0, 0))
    for sx in (1, -1):
        s = 'L' if sx > 0 else 'R'
        EX(m, 'c1', 'arm.' + s, leaf2d(0.12, 0.35), 0.04, (0.26 * sx, 0.0, 0.62), rot=(0, 0.3 * sx + math.pi, 0))
        SP(m, 'orange', 'leg.' + s, (0.1 * sx, -0.08, 0.04), (0.07, 0.11, 0.03))
    eyes(m, 'chest', 0.07, -0.21, 0.76, 0.04); blush(m, 'chest', 0.13, -0.19, 0.67, 0.035)
    m.add('opt_snow', 'red', 'chest', g_torus(0.17, 0.04, 14, 5), loc=(0, 0, 0.6), scale=(1, 1, 1))
    return m


def mob_dragon():
    m = plan_quad('mob_dragon', bz=0.45, blen=0.7, head=(0, -0.3, 0.75), legx=0.17, tail=(0, 0.35, 0.45))
    m.bone('wing.L', 'body', (0.15, 0.0, 0.62)); m.bone('wing.R', 'body', (-0.15, 0.0, 0.62))
    SP(m, 'c1', 'body', (0, 0, 0.5), (0.24, 0.38, 0.23), seg=16)
    SP(m, 'c2', 'body', (0, -0.12, 0.42), (0.17, 0.25, 0.15))
    TB(m, 'c1', 'head', [(0, -0.28, 0.6), (0, -0.36, 0.82)], [0.1, 0.09], seg=8)
    SP(m, 'c1', 'head', (0, -0.44, 0.9), (0.15, 0.2, 0.13), seg=14)
    SP(m, 'c1', 'head', (0, -0.6, 0.86), (0.1, 0.1, 0.08))
    for sx in (1, -1):
        m.add('body', 'c2', 'head', ('tube', {'path': bez((0.08 * sx, -0.36, 0.98), (0.15 * sx, -0.25, 1.1), (0.14 * sx, -0.15, 1.2), 4), 'radii': [0.04, 0.035, 0.025, 0.015, 0.0], 'seg': 6}))
        s = 'L' if sx > 0 else 'R'
        EX(m, 'c1d', 'wing.' + s, [(0, 0.0), (0.25, 0.25), (0.6, 0.35), (0.55, 0.05), (0.42, 0.12), (0.35, -0.08), (0.2, 0.0), (0.05, -0.15)], 0.03, (0.15 * sx, 0.05, 0.62), rot=(0.2, 0, 0), scale=(sx, 1, 1))
    TB(m, 'c1', 'tail', bez((0, 0.35, 0.45), (0, 0.7, 0.35), (0.2, 0.9, 0.2), 6), taper(7, 0.13, 0.0), seg=8)
    for i in range(6):
        CN(m, 'c2', 'body', (0, -0.22 + i * 0.1, 0.71 - abs(i - 2.5) * 0.02), 0.035, 0.08, seg=4)
    quad_legs(m, 'c1', 0.17, -0.22, 0.22, 0.4, 0.07, 'c1d')
    eyes(m, 'head', 0.08, -0.58, 0.96, 0.045, 'angry', iris='gold')
    for a in m.anims:
        if a[0] in ('idle', 'move'):
            sp = 1 if a[0] == 'idle' else 2
            a[4]['wing.L'] = [(0, (0, 0, 10)), (a[2] // 2, (0, 0, 10 + 20 * sp)), (a[2], (0, 0, 10))]
            a[4]['wing.R'] = [(0, (0, 0, -10)), (a[2] // 2, (0, 0, -10 - 20 * sp)), (a[2], (0, 0, -10))]
    return m


def mob_snake():
    m = plan_chain('mob_snake', 5, start=(0, 0.1, 0.12), step=(0, -0.08, 0.14), wave='yaw', amp=12)
    m.add('body', 'c1', 'root', g_torus(0.25, 0.1, 18, 8), loc=(0, 0.1, 0.1), scale=(1, 0.9, 1))
    m.add('body', 'c1', 'root', g_torus(0.15, 0.09, 16, 8), loc=(0, 0.1, 0.24), scale=(1, 0.9, 1))
    pts = [(0, 0.1 - i * 0.08, 0.3 + i * 0.14) for i in range(5)]
    for i in range(4):
        TB(m, 'c1', 's%d' % i, [pts[i], pts[i + 1]], [0.09 - i * 0.005, 0.085 - i * 0.005], seg=10)
        SP(m, 'c2', 's%d' % i, ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2 - 0.06, (pts[i][2] + pts[i + 1][2]) / 2), (0.06, 0.03, 0.08))
    SP(m, 'c1', 's4', (0, -0.28, 0.9), (0.15, 0.18, 0.11), seg=14)
    m.add('body', 'red', 's4', ('tube', {'path': [(0, -0.43, 0.85), (0, -0.52, 0.84), (0.03, -0.57, 0.85)], 'radii': [0.012, 0.012, 0.0], 'seg': 4}), mirror=True)
    eyes(m, 's4', 0.07, -0.4, 0.95, 0.04)
    crown(m, 's4', 0, -0.26, 1.0, 0.1)
    return m


def mob_worm():
    m = plan_chain('mob_worm', 5, start=(0, 0.35, 0.12), step=(0, -0.15, 0.03), wave='pitch', amp=10)
    for i in range(5):
        SP(m, 'c1' if i % 2 else 'c1l', 's%d' % i, (0, 0.35 - i * 0.15, 0.14 + i * 0.04), (0.13 + i * 0.01, 0.12, 0.13 + i * 0.01))
    SP(m, 'c1', 's4', (0, -0.38, 0.38), 0.19, seg=14)
    m.add('body', 'c2', 's4', g_torus(0.1, 0.03, 12, 5), loc=(0, -0.56, 0.38), rot=(math.pi / 2, 0, 0))
    SP(m, 'dark', 's4', (0, -0.55, 0.38), (0.08, 0.02, 0.08))
    eyes(m, 's4', 0.11, -0.47, 0.5, 0.04, 'dot')
    return m


def mob_fish():
    m = plan_chain('mob_fish', 3, start=(0, 0.3, 0.5), step=(0, -0.2, 0.0), wave='yaw', amp=14)
    SP(m, 'c1', 's1', (0, -0.05, 0.5), (0.2, 0.4, 0.25), seg=16)
    SP(m, 'c2', 's1', (0, -0.1, 0.42), (0.14, 0.3, 0.14))
    EX(m, 'c1d', 's0', [(-0.0, 0), (0.18, 0.2), (-0.18, 0.2)], 0.03, (0, 0.38, 0.5), rot=(math.pi / 2, 0, math.pi / 2))
    EX(m, 'c1d', 's1', [(0, 0), (0.08, 0.2), (-0.12, 0.05)], 0.03, (0, 0.0, 0.72), rot=(0, 0, math.pi / 2))
    for sx in (1, -1):
        EX(m, 'c1d', 's1', leaf2d(0.08, 0.16), 0.02, (0.16 * sx, -0.15, 0.42), rot=(0.6, 0, -1.2 * sx))
    eyes(m, 's2', 0.12, -0.32, 0.56, 0.05, 'cute')
    return m


def mob_octopus():
    m = Model('mob_octopus', ROLES)
    m.bone('root', None, (0, 0, 0)); m.bone('body', 'root', (0, 0, 0.35))
    for i in range(8):
        a = TAU * i / 8 + math.pi / 8
        m.bone('t%d' % i, 'body', (math.cos(a) * 0.2, math.sin(a) * 0.2, 0.35))
        TB(m, 'c1', 't%d' % i, bez((math.cos(a) * 0.2, math.sin(a) * 0.2, 0.38), (math.cos(a) * 0.45, math.sin(a) * 0.45, 0.25), (math.cos(a + 0.4) * 0.62, math.sin(a + 0.4) * 0.62, 0.05), 5), taper(6, 0.08, 0.015), seg=7)
    SP(m, 'c1', 'body', (0, 0.05, 0.68), (0.34, 0.32, 0.38), seg=18)
    for (x, z) in ((0.15, 0.88), (-0.12, 0.92), (0.0, 1.0)):
        SP(m, 'c2', 'body', (x, -0.18, z), (0.05, 0.03, 0.05))
    eyes(m, 'body', 0.12, -0.27, 0.62, 0.065, 'angry'); mouth(m, 'body', -0.3, 0.48, 0.05)
    ki, km, ka = {'body': [(0, (0, 0, 0), (0, 0, 0)), (20, (0, 0, 0), (0, 0, 0.04)), (40, (0, 0, 0), (0, 0, 0))]}, {'body': [(0, (10, 0, 0), (0, 0, 0)), (8, (10, 0, 0), (0, 0, 0.08)), (16, (10, 0, 0), (0, 0, 0))]}, {'body': [(0, (0, 0, 0), (0, 0, 0)), (4, (-12, 0, 0), (0, 0.1, 0.1)), (7, (15, 0, 0), (0, -0.3, 0)), (12, (0, 0, 0), (0, 0, 0))]}
    for i in range(8):
        ph = i * 5
        ki['t%d' % i] = [(0, (0, 0, 8 * math.sin(ph))), (20, (0, 0, -8 * math.sin(ph))), (40, (0, 0, 8 * math.sin(ph)))]
        km['t%d' % i] = [(0, (0, 0, 0)), (8, (0, 0, 20 if i % 2 else -20)), (16, (0, 0, 0))]
        a = TAU * i / 8
        ka['t%d' % i] = [(0, (0, 0, 0)), (4, (-30 * math.sin(a), 0, 30 * math.cos(a))), (7, (20 * math.sin(a), 0, -20 * math.cos(a))), (12, (0, 0, 0))]
    m.anim('idle', 40, ki); m.anim('move', 16, km); m.anim('attack', 12, ka, loop=False)
    return m


def all_monsters():
    fns = [mob_blob, mob_jelly, mob_sprout, mob_bunny, mob_bug, mob_mushroom, mob_beast, mob_cat, mob_bird, mob_bat, mob_moth, mob_stump, mob_crab,
           mob_scorpion, mob_spider, mob_turtle, mob_snail, mob_lizard, mob_frog, mob_boar, mob_deer, mob_bear, mob_monkey, mob_goblin, mob_skeleton,
           mob_knight, mob_mummy, mob_pharaoh, mob_pirate, mob_giant, mob_golem, mob_automaton, mob_yeti, mob_imp, mob_gargoyle, mob_angel, mob_bee,
           mob_ghost, mob_wisp, mob_eye, mob_elemental, mob_crystal, mob_queen, mob_lord, mob_scarecrow, mob_flytrap, mob_mimic, mob_penguin,
           mob_dragon, mob_snake, mob_worm, mob_fish, mob_octopus]
    return [(f.__name__, f) for f in fns]
