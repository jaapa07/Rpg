# Cenário 3D: árvores, arbustos, pedras, cristais, casas, postes, fonte etc. (malhas estáticas)
import math, random
from eam import Model, g_lathe, g_extrude, g_crystal, g_torus, g_tube, g_box, TAU
from common import *

ROLES = {'wood': '#8a5a32', 'wood2': '#5a3a22', 'leaf': '#5ab84a', 'leaf2': '#7ad06a', 'leaf3': '#3f9a42', 'snow': '#f4f8ff', 'rock': '#9a9a9a', 'rock2': '#7a7a80',
         'crystal': '#7fe0ff', 'crystal2': '#c8f4ff', 'cap': '#e0563f', 'spot': '#fff3dc', 'stem': '#f4ecd8', 'coral': '#ff7a8a', 'pillar': '#d8b880', 'pillar2': '#b89868',
         'glow': '#8fe8ff', 'fire': '#ffb43b', 'metal': '#4a4a5a', 'lampglow': '#fff2b0', 'wall': '#f4e8d0', 'roof': '#d8604a', 'roof2': '#b84a3a', 'window': '#9be6ff',
         'door': '#6a4a2a', 'chim': '#a87a5a', 'water': '#5ac8ff', 'stone': '#c8c8d8', 'stone2': '#a8a8b8', 'cactus': '#5aa85a', 'flower': '#ff8ab8', 'fruit': '#ff5a5a',
         'palm': '#b8875a', 'frond': '#4aa84a', 'coco': '#6a4a2a', 'dead': '#3a2a3a', 'gold': '#ffd04a'}


def noise3(x, y, z, seed=0):
    return (math.sin(x * 3.1 + seed) * math.cos(y * 2.7 + seed * 1.3) + math.sin(z * 3.7 + seed * 0.7) * math.cos(x * 2.3 + y * 1.9)) * 0.5


def blob(rx, ry, rz, amp=0.12, seed=0, seg=12, rings=8):
    def f(x, y, z):
        k = 1 + amp * noise3(x, y, z, seed)
        return (x * rx * k, y * ry * k, z * rz * k)
    return deform_sphere(f, seg, rings)


def static(name):
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0))
    return m


def P(m, role, geo, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, part='body'):
    m.add(part, role, 'root', geo, loc=loc, rot=rot, scale=scale, smooth=smooth)


def trunk(m, h=1.4, r0=0.2, r1=0.11, role='wood', bend=0.0):
    P(m, role, g_tube([(0, 0, -0.1), (0.0, 0.0, 0.15), (bend * 0.5, 0, h * 0.55), (bend, 0, h)], [r0 * 1.35, r0, (r0 + r1) / 2, r1], 9))
    for a in (0.4, 2.4, 4.3):
        P(m, role, g_tube([(math.cos(a) * r0 * 0.5, math.sin(a) * r0 * 0.5, 0.18), (math.cos(a) * r0 * 1.6, math.sin(a) * r0 * 1.6, -0.02)], [r0 * 0.45, r0 * 0.2], 6))


def tree_round():
    m = static('prop_round')
    trunk(m, 1.45, 0.17, 0.1)
    P(m, 'wood', g_tube([(0, 0, 0.95), (0.35, 0.1, 1.35)], [0.07, 0.04], 6))
    P(m, 'leaf3', blob(1.0, 1.0, 0.82, 0.1, 1, 14, 9), loc=(0, 0, 1.75))
    P(m, 'leaf', blob(0.72, 0.72, 0.6, 0.12, 2, 12, 8), loc=(0.48, 0.2, 1.48))
    P(m, 'leaf', blob(0.66, 0.66, 0.56, 0.12, 3, 12, 8), loc=(-0.42, -0.28, 1.5))
    P(m, 'leaf2', blob(0.62, 0.62, 0.5, 0.1, 4, 12, 8), loc=(0.1, -0.15, 2.35))
    P(m, 'leaf2', blob(0.45, 0.45, 0.38, 0.1, 5, 10, 7), loc=(-0.3, 0.35, 2.12))
    for (x, y, z) in ((0.55, -0.6, 1.75), (-0.62, 0.3, 1.95), (0.2, 0.75, 1.65)):
        P(m, 'fruit', ('sphere', {'seg': 8, 'rings': 6}), loc=(x, y, z), scale=0.1, part='fruit')
    return m


def tree_tall():
    m = static('prop_tall')
    trunk(m, 2.4, 0.22, 0.12, 'wood2')
    for i, (z, r) in enumerate(((2.0, 1.05), (2.75, 0.9), (3.4, 0.68), (3.95, 0.42))):
        P(m, 'leaf' if i % 2 else 'leaf3', blob(r, r, r * 0.72, 0.13, 10 + i, 12, 8), loc=(0.05 * (i % 2), 0, z))
    return m


def tree_pine():
    m = static('prop_pine')
    P(m, 'wood2', g_cyl(0.14, 0.1, 0.9, 8))
    for i in range(4):
        z = 0.5 + i * 0.62; r = 1.15 - i * 0.24
        prof = [(r, 0), (r * 0.92, 0.12), (r * 0.35, 0.75), (0.0, 0.95)]
        P(m, 'leaf3', g_lathe(prof, 12), loc=(0, 0, z), rot=(0, 0, i * 0.4))
        P(m, 'snow', g_lathe([(r * 0.62, 0.0), (r * 0.3, 0.45), (0.0, 0.6)], 12), loc=(0, 0, z + 0.4), rot=(0, 0, i * 0.4))
    return m


def g_cyl(r1, r2, h, seg):
    return g_lathe([(r1, 0), (r2, h)], seg)


def tree_palm():
    m = static('prop_palm')
    pts = [(math.sin(t * 1.2) * 0.45 * t, 0, t * 2.8) for t in [i / 7 for i in range(8)]]
    P(m, 'palm', g_tube(pts, [0.17, 0.16, 0.15, 0.14, 0.13, 0.12, 0.11, 0.1], 8))
    for i in range(1, 7):
        P(m, 'wood', g_torus(0.15 - i * 0.008, 0.025, 10, 4), loc=pts[i])
    top = pts[-1]
    for i in range(7):
        a = TAU * i / 7
        path = [(top[0], top[1], top[2]), (top[0] + math.cos(a) * 0.7, top[1] + math.sin(a) * 0.7, top[2] + 0.25), (top[0] + math.cos(a) * 1.3, top[1] + math.sin(a) * 1.3, top[2] - 0.25)]
        P(m, 'frond', g_tube(path, [0.12, 0.1, 0.0], 4), scale=(1, 1, 1))
        P(m, 'frond', g_extrude(leaf2d(0.42, 1.35), 0.02), loc=top, rot=(math.pi / 2 - 0.2, 0, a - math.pi / 2))
    for (dx, dy) in ((0.1, 0.08), (-0.1, 0.06), (0.0, -0.12)):
        P(m, 'coco', ('sphere', {'seg': 8, 'rings': 6}), loc=(top[0] + dx, top[1] + dy, top[2] - 0.12), scale=0.11)
    return m


def tree_dead():
    m = static('prop_deadtree')
    P(m, 'dead', g_tube(bez((0, 0, -0.1), (0.15, 0, 1.0), (-0.1, 0.05, 2.1), 6), taper(7, 0.22, 0.05), 8))
    for i, a in enumerate((0.3, 2.4, 4.4, 1.3)):
        z = 0.9 + i * 0.32
        P(m, 'dead', g_tube(bez((0.05, 0, z), (math.cos(a) * 0.5, math.sin(a) * 0.5, z + 0.25), (math.cos(a) * 0.85, math.sin(a) * 0.85, z + 0.65), 4), taper(5, 0.07, 0.0), 6))
    return m


def cactus():
    m = static('prop_cactus')
    P(m, 'cactus', g_lathe([(0.24, 0), (0.26, 0.2), (0.25, 1.6), (0.2, 1.8), (0.0, 1.9)], 10))
    P(m, 'cactus', g_tube([(0.2, 0, 0.7), (0.45, 0, 0.75), (0.48, 0, 1.25)], [0.13, 0.13, 0.11], 8))
    P(m, 'cactus', g_tube([(-0.2, 0, 0.95), (-0.38, 0, 1.0), (-0.4, 0, 1.4)], [0.11, 0.11, 0.09], 8))
    P(m, 'flower', ('sphere', {'seg': 8, 'rings': 6}), loc=(0, 0, 1.92), scale=(0.12, 0.12, 0.08), part='flower')
    return m


def bigshroom():
    m = static('prop_bigshroom')
    P(m, 'stem', g_lathe([(0.3, 0), (0.24, 0.3), (0.2, 1.2), (0.24, 1.55)], 12))
    P(m, 'cap', dome(1.1, 0.62, math.pi * 0.58, 18, 6), loc=(0, 0, 1.45))
    P(m, 'stem', disk(0.95, 0.03, 18), loc=(0, 0, 1.42))
    for (x, y, z, s) in ((0.45, 0.2, 1.95, 0.16), (-0.35, -0.4, 1.9, 0.14), (0.0, 0.0, 2.07, 0.13), (-0.55, 0.35, 1.8, 0.12), (0.55, -0.5, 1.75, 0.11)):
        P(m, 'spot', ('sphere', {'seg': 8, 'rings': 5}), loc=(x, y, z), scale=(s, s, s * 0.45))
    return m


def coral():
    m = static('prop_coral')
    rnd = random.Random(4)
    for i in range(6):
        a = TAU * i / 6 + rnd.random()
        h = 0.7 + rnd.random() * 0.8
        P(m, 'coral', g_tube(bez((math.cos(a) * 0.1, math.sin(a) * 0.1, -0.05), (math.cos(a) * 0.35, math.sin(a) * 0.35, h * 0.5), (math.cos(a) * 0.4, math.sin(a) * 0.4, h), 4), taper(5, 0.09, 0.03), 6))
        P(m, 'coral', ('sphere', {'seg': 6, 'rings': 4}), loc=(math.cos(a) * 0.4, math.sin(a) * 0.4, h), scale=0.05)
    return m


def rock():
    m = static('prop_rock')
    P(m, 'rock', blob(0.85, 0.72, 0.6, 0.22, 7, 9, 6), loc=(0, 0, 0.25), smooth=False)
    P(m, 'rock2', blob(0.42, 0.4, 0.32, 0.25, 8, 8, 5), loc=(0.6, 0.35, 0.1), smooth=False)
    P(m, 'rock2', blob(0.22, 0.2, 0.16, 0.25, 9, 7, 5), loc=(-0.55, -0.4, 0.05), smooth=False)
    return m


def crystal():
    m = static('prop_crystal')
    P(m, 'crystal', g_crystal(6, 1.7, 0.26, 0.3), loc=(0, 0, 0), smooth=False)
    for i, (a, h, t) in enumerate(((0.3, 1.0, 0.45), (2.2, 0.8, 0.5), (4.1, 1.1, 0.4), (5.3, 0.6, 0.6))):
        P(m, 'crystal2' if i % 2 else 'crystal', g_crystal(5, h, 0.15, 0.18), loc=(math.cos(a) * 0.22, math.sin(a) * 0.22, 0), rot=(-t * math.sin(a), t * math.cos(a), 0), smooth=False)
    P(m, 'rock2', blob(0.45, 0.45, 0.15, 0.2, 3, 8, 5), loc=(0, 0, 0.0), smooth=False)
    return m


def pillar():
    m = static('prop_pillar')
    P(m, 'pillar2', g_box(0.9, 0.9, 0.25), loc=(0, 0, 0.1))
    P(m, 'pillar', g_lathe([(0.34, 0.2), (0.3, 0.35), (0.28, 2.0), (0.32, 2.15), (0.0, 2.15)], 12, cap_top=True))
    for i in range(12):
        a = TAU * i / 12
        P(m, 'pillar2', g_box(0.03, 0.03, 1.6), loc=(math.cos(a) * 0.29, math.sin(a) * 0.29, 1.15))
    P(m, 'pillar2', g_box(0.6, 0.5, 0.35), loc=(0.75, 0.3, 0.15), rot=(0.1, 0.05, 0.4), part='rubble')
    return m


def obelisk():
    m = static('prop_obelisk')
    P(m, 'pillar2', g_box(0.95, 0.95, 0.3), loc=(0, 0, 0.1))
    P(m, 'pillar', g_lathe([(0.42, 0.25), (0.3, 3.1), (0.0, 3.4)], 4), rot=(0, 0, math.pi / 4), smooth=False)
    P(m, 'glow', g_crystal(4, 0.5, 0.18, 0.25), loc=(0, 0, 3.55), smooth=False)
    for z in (0.9, 1.6, 2.3):
        P(m, 'glow', g_box(0.12, 0.02, 0.12), loc=(0, -0.4 + z * 0.04, z), rot=(0.04, 0, 0))
    return m


def bush():
    m = static('prop_bush')
    P(m, 'leaf3', blob(0.7, 0.62, 0.5, 0.15, 21, 12, 8), loc=(0, 0, 0.32))
    P(m, 'leaf', blob(0.45, 0.42, 0.36, 0.15, 22, 10, 7), loc=(0.42, 0.2, 0.28))
    P(m, 'leaf2', blob(0.38, 0.36, 0.3, 0.15, 23, 10, 7), loc=(-0.3, -0.3, 0.35))
    for (x, y, z) in ((0.3, -0.5, 0.5), (-0.45, 0.25, 0.55), (0.1, 0.2, 0.78), (0.6, 0.1, 0.5)):
        P(m, 'fruit', ('sphere', {'seg': 6, 'rings': 4}), loc=(x, y, z), scale=0.07, part='fruit')
    return m


def torch():
    m = static('prop_torch')
    P(m, 'wood2', g_lathe([(0.07, 0), (0.06, 1.4), (0.13, 1.55), (0.11, 1.62)], 8))
    P(m, 'fire', g_lathe([(0.12, 0), (0.14, 0.12), (0.06, 0.35), (0.0, 0.45)], 8), loc=(0, 0, 1.55))
    return m


def lamp():
    m = static('prop_lamp')
    P(m, 'metal', g_lathe([(0.16, 0), (0.12, 0.15), (0.06, 0.25), (0.05, 2.0), (0.09, 2.05)], 8))
    P(m, 'metal', g_lathe([(0.05, 0), (0.24, 0.02), (0.22, 0.08), (0.08, 0.22), (0.0, 0.26)], 6), loc=(0, 0, 2.42))
    P(m, 'lampglow', ('sphere', {'seg': 10, 'rings': 7}), loc=(0, 0, 2.26), scale=(0.19, 0.19, 0.2))
    return m


def house():
    m = static('prop_house')
    W, D, H = 4.4, 4.0, 2.6
    P(m, 'wall', g_box(W, D, H), loc=(0, 0, H / 2))
    P(m, 'stone2', g_box(W + 0.1, D + 0.1, 0.35), loc=(0, 0, 0.12))
    for sx in (-1, 1):
        for sy in (-1, 1):
            P(m, 'wood', g_box(0.24, 0.24, H), loc=(sx * W / 2, sy * D / 2, H / 2))
    for z in (H - 0.12,):
        P(m, 'wood', g_box(W + 0.05, 0.2, 0.2), loc=(0, -D / 2, z)); P(m, 'wood', g_box(W + 0.05, 0.2, 0.2), loc=(0, D / 2, z))
    # telhado de duas águas com beiral
    rw, rh, ov = W / 2 + 0.45, 1.9, 0.45
    roof = [(-rw, 0), (rw, 0), (0, rh)]
    P(m, 'wall', g_extrude([(-W / 2, 0), (W / 2, 0), (0, rh - 0.25)], D - 0.05), loc=(0, 0, H), rot=(0, 0, 0))
    for sx in (-1, 1):
        ang = math.atan2(rh, rw)
        L = math.hypot(rw, rh)
        P(m, 'roof', g_box(L, D + ov * 2, 0.16), loc=(sx * rw / 2, 0, H + rh / 2 + 0.05), rot=(0, sx * ang, 0))
    P(m, 'roof2', g_box(0.3, D + ov * 2 + 0.02, 0.22), loc=(0, 0, H + rh + 0.05))
    # porta e janelas (frente = -y)
    P(m, 'door', g_box(0.95, 0.12, 1.6), loc=(0, -D / 2 - 0.02, 0.95))
    P(m, 'gold', ('sphere', {'seg': 6, 'rings': 4}), loc=(0.3, -D / 2 - 0.1, 0.95), scale=0.05)
    P(m, 'wood', g_box(1.25, 0.18, 0.12), loc=(0, -D / 2 - 0.03, 1.8))
    for sx in (-1.4, 1.4):
        P(m, 'window', g_box(0.72, 0.08, 0.72), loc=(sx, -D / 2 - 0.02, 1.45))
        P(m, 'wood', g_box(0.85, 0.12, 0.08), loc=(sx, -D / 2 - 0.04, 1.06))
        P(m, 'wood', g_box(0.06, 0.1, 0.72), loc=(sx, -D / 2 - 0.05, 1.45))
        P(m, 'leaf', blob(0.38, 0.14, 0.14, 0.15, 31, 8, 6), loc=(sx, -D / 2 - 0.12, 1.0))
        P(m, 'flower', ('sphere', {'seg': 6, 'rings': 4}), loc=(sx + 0.15, -D / 2 - 0.2, 1.1), scale=0.06)
        P(m, 'flower', ('sphere', {'seg': 6, 'rings': 4}), loc=(sx - 0.18, -D / 2 - 0.2, 1.08), scale=0.06)
    P(m, 'chim', g_box(0.5, 0.5, 1.5), loc=(1.2, 0.6, H + 1.1))
    P(m, 'stone2', g_box(0.6, 0.6, 0.12), loc=(1.2, 0.6, H + 1.86))
    P(m, 'snow', g_box(L * 0.98, D + ov * 2, 0.08), loc=(rw / 2, 0, H + rh / 2 + 0.16), rot=(0, math.atan2(rh, rw), 0), part='snowroof')
    P(m, 'snow', g_box(L * 0.98, D + ov * 2, 0.08), loc=(-rw / 2, 0, H + rh / 2 + 0.16), rot=(0, -math.atan2(rh, rw), 0), part='snowroof')
    return m


def fountain():
    m = static('prop_fountain')
    P(m, 'stone2', g_lathe([(2.25, 0), (2.25, 0.5), (1.95, 0.55), (1.95, 0.3), (0.0, 0.3)], 16), smooth=False)
    P(m, 'water', disk(1.95, 0.05, 20), loc=(0, 0, 0.42))
    P(m, 'stone', g_lathe([(0.35, 0.3), (0.25, 0.6), (0.22, 1.3), (0.9, 1.4), (0.9, 1.55), (0.3, 1.6), (0.0, 1.6)], 14))
    P(m, 'water', disk(0.8, 0.03, 16), loc=(0, 0, 1.55))
    return m


def all_props():
    fns = [tree_round, tree_tall, tree_pine, tree_palm, tree_dead, cactus, bigshroom, coral, rock, crystal, pillar, obelisk, bush, torch, lamp, house, fountain]
    out = []
    for f in fns:
        def mk(f=f):
            m = f()
            m.anims = []
            return m
        out.append((f().name, mk))
    return out
