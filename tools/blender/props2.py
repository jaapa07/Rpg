# Cenário 3D (parte 2): mais árvores, vegetação rasteira, objetos de vila e pontos de atividade
# (baús, ervas, minérios, fogueira). Mesma convenção de props.py: z para cima, frente = -y.
import math, random
from eam import Model, g_lathe, g_extrude, g_crystal, g_torus, g_tube, g_box, TAU
from common import *
from props import ROLES as R0, blob, static as _static, P, trunk, g_cyl

ROLES = dict(R0)
ROLES.update({'bark': '#f0ece0', 'bark2': '#3a3a3a', 'cloth': '#e85a5a', 'cloth2': '#fff4e0', 'ring': '#e0b888', 'moss': '#6a9a3a',
              'ore': '#ffd04a', 'flower2': '#fff27a', 'grass': '#5aa84a', 'grass2': '#8ad06a', 'petal': '#ffc8dc', 'rope': '#c8a878',
              'tent': '#d8c8a0', 'tent2': '#a8885a', 'fruit2': '#ffb43b', 'pad': '#4a9a4a'})


def static(name):
    m = Model(name, ROLES)
    m.bone('root', None, (0, 0, 0))
    return m


def ring_pts(n, r, z=0.0, jitter=0.0, seed=0):
    rnd = random.Random(seed)
    return [(math.cos(TAU * i / n) * r * (1 + rnd.uniform(-jitter, jitter)), math.sin(TAU * i / n) * r * (1 + rnd.uniform(-jitter, jitter)), z) for i in range(n)]


# ---------------- árvores ----------------
def tree_oak():
    m = static('prop_oak')
    trunk(m, 1.6, 0.27, 0.16, 'wood')
    for a, z, L in ((0.3, 1.2, 0.9), (2.4, 1.35, 0.8), (4.3, 1.1, 0.75)):
        P(m, 'wood', g_tube([(0, 0, z), (math.cos(a) * L * 0.5, math.sin(a) * L * 0.5, z + 0.35), (math.cos(a) * L, math.sin(a) * L, z + 0.55)], [0.11, 0.08, 0.05], 7))
    cl = [((0, 0, 2.2), 1.05, 'leaf3'), ((0.75, 0.25, 1.95), 0.72, 'leaf'), ((-0.7, -0.3, 1.9), 0.7, 'leaf'), ((0.2, -0.75, 2.0), 0.66, 'leaf2'),
          ((-0.25, 0.7, 2.05), 0.68, 'leaf3'), ((0.1, 0.05, 2.85), 0.75, 'leaf2'), ((0.55, -0.2, 2.6), 0.5, 'leaf'), ((-0.5, 0.25, 2.65), 0.5, 'leaf2')]
    for i, (loc, r, role) in enumerate(cl):
        P(m, role, blob(r, r, r * 0.78, 0.14, 40 + i, 12, 8), loc=loc)
    for i, (x, y, z) in enumerate(((0.8, -0.55, 2.0), (-0.75, -0.4, 2.2), (0.3, 0.85, 2.3), (-0.2, -0.85, 2.4))):
        P(m, 'fruit2', ('sphere', {'seg': 7, 'rings': 5}), loc=(x, y, z), scale=0.09, part='fruit')
    return m


def tree_birch():
    m = static('prop_birch')
    rnd = random.Random(7)
    pts = [(0, 0, -0.1), (0.05, 0, 1.0), (-0.04, 0.03, 2.0), (0.06, 0, 3.0)]
    P(m, 'bark', g_tube(pts, [0.15, 0.12, 0.1, 0.07], 8))
    for i in range(9):
        z = 0.25 + i * 0.3; a = rnd.uniform(0, TAU); r = 0.13 - i * 0.006
        P(m, 'bark2', g_box(0.12, 0.03, 0.04), loc=(math.cos(a) * r, math.sin(a) * r, z), rot=(0, 0, a + math.pi / 2), smooth=False)
    for i, (x, y, z, r) in enumerate(((0, 0, 2.9, 0.62), (0.35, 0.15, 2.45, 0.5), (-0.32, -0.12, 2.5, 0.5), (0.1, -0.3, 3.3, 0.42), (-0.1, 0.3, 2.2, 0.42), (0.05, 0.05, 3.6, 0.3))):
        P(m, ('leaf2', 'leaf', 'leaf3')[i % 3], blob(r, r, r * 1.15, 0.16, 60 + i, 10, 7), loc=(x, y, z))
    return m


def tree_willow():
    m = static('prop_willow')
    P(m, 'wood2', g_tube([(0, 0, -0.1), (0.1, 0, 0.8), (-0.05, 0.05, 1.6), (0.0, 0, 2.2)], [0.3, 0.22, 0.17, 0.12], 9))
    P(m, 'leaf3', dome(1.5, 0.9, math.pi * 0.55, 16, 6), loc=(0, 0, 1.95))
    P(m, 'leaf', blob(0.9, 0.9, 0.55, 0.12, 71, 12, 7), loc=(0, 0, 2.55))
    for i in range(16):
        a = TAU * i / 16 + 0.1; r = 1.35 + (i % 3) * 0.08; L = 1.2 + (i % 4) * 0.25
        x, y = math.cos(a) * r, math.sin(a) * r
        P(m, 'leaf2' if i % 2 else 'leaf', g_tube([(x, y, 2.15), (x * 1.06, y * 1.06, 2.15 - L * 0.5), (x * 1.04, y * 1.04, 2.15 - L)], [0.11, 0.08, 0.03], 5))
    return m


def tree_blossom():
    m = static('prop_blossom')
    P(m, 'wood2', g_tube([(0, 0, -0.1), (0.15, 0, 0.6), (-0.1, 0.1, 1.2), (0.2, -0.05, 1.7)], [0.22, 0.17, 0.14, 0.1], 9))
    for a, L in ((0.5, 0.9), (2.6, 0.85), (4.4, 0.8)):
        P(m, 'wood2', g_tube([(0.1, 0, 1.4), (math.cos(a) * L * 0.6, math.sin(a) * L * 0.6, 1.75), (math.cos(a) * L, math.sin(a) * L, 1.95)], [0.08, 0.06, 0.04], 6))
    cl = [((0, 0, 2.15), 0.95, 'leaf'), ((0.85, 0.35, 1.95), 0.62, 'leaf2'), ((-0.8, -0.2, 2.0), 0.62, 'leaf3'), ((0.1, -0.8, 1.95), 0.58, 'leaf2'),
          ((-0.2, 0.8, 2.05), 0.58, 'leaf'), ((0.25, 0.1, 2.7), 0.6, 'leaf3')]
    for i, (loc, r, role) in enumerate(cl):
        P(m, role, blob(r * 1.05, r * 1.05, r * 0.7, 0.15, 80 + i, 12, 8), loc=loc)
    rnd = random.Random(3)
    for i in range(10):
        a = rnd.uniform(0, TAU); r = rnd.uniform(0.6, 1.6)
        P(m, 'petal', ellipsoid(0.07, 0.05, 0.012, 6, 4), loc=(math.cos(a) * r, math.sin(a) * r, 0.03), rot=(0, 0, a), part='petals')
    return m


# ---------------- vegetação rasteira (sem colisão) ----------------
def flowers():
    m = static('prop_flowers')
    rnd = random.Random(11)
    for i in range(5):
        a = TAU * i / 5 + rnd.uniform(-0.3, 0.3); r = rnd.uniform(0.12, 0.38); h = rnd.uniform(0.25, 0.42)
        x, y = math.cos(a) * r, math.sin(a) * r
        P(m, 'grass', g_tube([(x, y, 0), (x * 1.1, y * 1.1, h)], [0.018, 0.014], 3), smooth=False)
        role = 'flower' if i % 2 else 'flower2'
        P(m, role, g_extrude(star2d(5, 0.1, 0.05), 0.025), loc=(x, y, h + 0.01), rot=(math.pi / 2, 0, a), smooth=False)
        P(m, 'gold', g_box(0.045, 0.045, 0.03), loc=(x, y, h + 0.03), smooth=False)
        P(m, 'grass2', g_extrude(leaf2d(0.06, 0.16, 4), 0.01), loc=(x, y, h * 0.3), rot=(0.9, 0, a), smooth=False)
    return m


def grass():
    m = static('prop_grass')
    rnd = random.Random(5)
    for i in range(9):
        a = TAU * i / 9 + rnd.uniform(-0.2, 0.2); r = rnd.uniform(0.0, 0.2); h = rnd.uniform(0.35, 0.65); lean = rnd.uniform(0.15, 0.4)
        x, y = math.cos(a) * r, math.sin(a) * r
        P(m, 'grass' if i % 3 else 'grass2', g_tube([(x, y, -0.02), (x + math.cos(a) * lean * 0.3, y + math.sin(a) * lean * 0.3, h * 0.55), (x + math.cos(a) * lean, y + math.sin(a) * lean, h)], [0.045, 0.03, 0.0], 3), smooth=False)
    return m


def fern():
    m = static('prop_fern')
    for i in range(6):
        a = TAU * i / 6
        pts = bez((0, 0, 0.02), (math.cos(a) * 0.35, math.sin(a) * 0.35, 0.55), (math.cos(a) * 0.75, math.sin(a) * 0.75, 0.2), 5)
        P(m, 'leaf3' if i % 2 else 'leaf', g_tube(pts, [0.02, 0.06, 0.08, 0.07, 0.05, 0.0], 3), smooth=False)
        for k in (2, 4):
            x, y, z = pts[k]
            P(m, 'leaf2', g_extrude(leaf2d(0.1, 0.3, 4), 0.015), loc=(x, y, z), rot=(1.2, 0, a + math.pi / 2), smooth=False)
    return m


def shrooms():
    m = static('prop_shrooms')
    for i, (x, y, s) in enumerate(((0, 0, 1.0), (0.22, 0.12, 0.7), (-0.18, 0.16, 0.55), (0.08, -0.2, 0.45))):
        P(m, 'stem', g_lathe([(0.05 * s, 0), (0.045 * s, 0.22 * s), (0.04 * s, 0.26 * s)], 8), loc=(x, y, 0))
        P(m, 'cap', dome(0.16 * s, 0.12 * s, math.pi / 2, 10, 4, open_bottom=False), loc=(x, y, 0.24 * s))
        P(m, 'spot', ('sphere', {'seg': 5, 'rings': 3}), loc=(x + 0.06 * s, y - 0.05 * s, 0.32 * s), scale=0.025 * s)
    return m


def log():
    m = static('prop_log')
    P(m, 'wood', g_tube([(-1.0, 0, 0.26), (0, 0.02, 0.27), (1.0, 0, 0.25)], [0.27, 0.28, 0.26], 10), smooth=True)
    for sx in (-1, 1):
        P(m, 'ring', g_lathe([(0.24, 0), (0.24, 0.02), (0, 0.02)], 10), loc=(sx * 1.0, 0, 0.26), rot=(0, sx * math.pi / 2, 0))
    P(m, 'moss', blob(0.5, 0.22, 0.12, 0.2, 90, 10, 6), loc=(0.2, 0, 0.5))
    P(m, 'wood', g_tube([(0.3, 0.1, 0.45), (0.45, 0.3, 0.75)], [0.06, 0.03], 5))
    P(m, 'cap', dome(0.1, 0.07, math.pi / 2, 8, 3, open_bottom=False), loc=(-0.5, -0.25, 0.45))
    return m


def stump():
    m = static('prop_stump')
    P(m, 'wood', g_lathe([(0.42, 0), (0.36, 0.12), (0.33, 0.45), (0.33, 0.5)], 11))
    P(m, 'ring', disk(0.31, 0.02, 11), loc=(0, 0, 0.5))
    for a in (0.3, 2.2, 4.2):
        P(m, 'wood', g_tube([(math.cos(a) * 0.25, math.sin(a) * 0.25, 0.15), (math.cos(a) * 0.62, math.sin(a) * 0.62, -0.03)], [0.1, 0.04], 6))
    P(m, 'moss', blob(0.2, 0.2, 0.06, 0.2, 91, 8, 5), loc=(0.1, 0.05, 0.53))
    return m


def reeds():
    m = static('prop_reeds')
    rnd = random.Random(9)
    for i in range(8):
        a = rnd.uniform(0, TAU); r = rnd.uniform(0, 0.3); h = rnd.uniform(0.7, 1.2)
        x, y = math.cos(a) * r, math.sin(a) * r
        P(m, 'grass', g_tube([(x, y, -0.05), (x + 0.04, y, h)], [0.025, 0.012], 4))
        if i % 2 == 0:
            P(m, 'wood', g_lathe([(0.0, 0), (0.045, 0.02), (0.045, 0.2), (0.0, 0.23)], 6), loc=(x + 0.04, y, h - 0.25))
        else:
            P(m, 'grass2', g_tube([(x, y, 0.05), (x + math.cos(a) * 0.3, y + math.sin(a) * 0.3, h * 0.6)], [0.03, 0.0], 3), smooth=False)
    return m


def lily():
    m = static('prop_lily')
    for i, (x, y, r) in enumerate(((0, 0, 0.42), (0.6, 0.3, 0.3), (-0.4, 0.5, 0.26))):
        P(m, 'pad', g_lathe([(r, 0), (r, 0.025)], 14), loc=(x, y, 0))
    for k in range(6):
        b = TAU * k / 6
        P(m, 'petal', ellipsoid(0.09, 0.04, 0.03, 6, 4), loc=(math.cos(b) * 0.06, math.sin(b) * 0.06, 0.07), rot=(0.5, 0, b))
    P(m, 'gold', ('sphere', {'seg': 6, 'rings': 4}), loc=(0, 0, 0.08), scale=0.04)
    return m


# ---------------- vila ----------------
def well():
    m = static('prop_well')
    P(m, 'stone2', g_lathe([(0.85, 0), (0.85, 0.75), (0.7, 0.75), (0.7, 0.1), (0, 0.1)], 12), smooth=False)
    P(m, 'water', disk(0.7, 0.02, 12), loc=(0, 0, 0.35))
    for sx in (-1, 1):
        P(m, 'wood', g_box(0.14, 0.14, 1.9), loc=(sx * 0.75, 0, 0.95))
    P(m, 'wood', g_tube([(-0.75, 0, 1.55), (0.75, 0, 1.55)], [0.05, 0.05], 6))
    P(m, 'rope', g_tube([(0, 0, 1.55), (0, 0, 1.0)], [0.015, 0.015], 4))
    P(m, 'wood', g_lathe([(0.12, 0), (0.15, 0.22), (0.16, 0.24)], 8, cap_top=False), loc=(0, 0, 0.78))
    for sx in (-1, 1):
        P(m, 'roof', g_box(1.05, 1.5, 0.08), loc=(sx * 0.42, 0, 2.05), rot=(0, sx * 0.62, 0))
    P(m, 'roof2', g_box(0.14, 1.55, 0.14), loc=(0, 0, 2.38))
    return m


def windmill():
    m = static('prop_windmill')
    P(m, 'wall', g_lathe([(1.4, 0), (1.25, 2.0), (1.0, 4.2), (0.98, 4.3)], 10), smooth=False)
    P(m, 'stone2', g_lathe([(1.5, 0), (1.5, 0.3), (0.0, 0.3)], 10), smooth=False)
    P(m, 'roof', g_lathe([(1.18, 0), (0.0, 1.5)], 10), loc=(0, 0, 4.2), smooth=False)
    P(m, 'door', g_box(0.7, 0.1, 1.2), loc=(0, -1.38, 0.7))
    P(m, 'window', g_box(0.45, 0.08, 0.45), loc=(0, -1.18, 2.6))
    P(m, 'wood', g_lathe([(0.18, 0), (0.18, 0.5), (0, 0.55)], 8), loc=(0, -1.0, 4.4), rot=(math.pi / 2, 0, 0))
    return m


def windmill_blades():
    m = static('prop_blades')
    P(m, 'wood2', ('sphere', {'seg': 8, 'rings': 6}), scale=0.22)
    for i in range(4):
        a = TAU * i / 4
        c, s = math.cos(a), math.sin(a)
        P(m, 'wood', g_box(0.1, 0.06, 2.4), loc=(c * 1.2, 0, s * 1.2), rot=(0, -a + math.pi / 2, 0))
        P(m, 'cloth2', g_box(0.6, 0.03, 1.8), loc=(c * 1.45 - s * 0.32, -0.02, s * 1.45 + c * 0.32), rot=(0, -a + math.pi / 2, 0))
    return m


def stall():
    m = static('prop_stall')
    for sx in (-1, 1):
        for sy in (-1, 1):
            P(m, 'wood', g_box(0.12, 0.12, 2.2), loc=(sx * 1.1, sy * 0.6, 1.1))
    P(m, 'wood', g_box(2.3, 1.0, 0.9), loc=(0, -0.2, 0.45))
    P(m, 'wood2', g_box(2.4, 1.1, 0.08), loc=(0, -0.2, 0.92))
    for i in range(6):
        x = -1.15 + 2.3 * (i + 0.5) / 6
        P(m, 'cloth' if i % 2 else 'cloth2', g_box(2.3 / 6 + 0.01, 1.7, 0.06), loc=(x, -0.15, 2.3), rot=(0.25, 0, 0))
    for i in range(6):
        x = -1.15 + 2.3 * (i + 0.5) / 6
        P(m, 'cloth' if i % 2 else 'cloth2', g_extrude([(-0.19, 0), (0.19, 0), (0, -0.22)], 0.04), loc=(x, -1.0, 2.1))
    for i, (x, role) in enumerate(((-0.75, 'fruit'), (-0.3, 'fruit2'), (0.2, 'leaf'), (0.7, 'flower'))):
        for k in range(4):
            P(m, role, ('sphere', {'seg': 7, 'rings': 5}), loc=(x + (k % 2) * 0.14 - 0.07, -0.45 + (k // 2) * 0.14, 1.03), scale=0.08)
    P(m, 'wood2', g_box(0.5, 0.4, 0.35), loc=(1.5, -0.6, 0.18))
    return m


def barrels():
    m = static('prop_barrels')
    for i, (x, y) in enumerate(((0, 0), (0.62, 0.1))):
        P(m, 'wood', g_lathe([(0.26, 0), (0.31, 0.35), (0.26, 0.7)], 12), loc=(x, y, 0))
        for z in (0.1, 0.6):
            P(m, 'metal', g_lathe([(0.28, 0), (0.3, 0.05), (0.28, 0.06)], 12, cap_top=False, cap_bot=False), loc=(x, y, z))
        P(m, 'wood2', disk(0.25, 0.02, 12), loc=(x, y, 0.7))
    P(m, 'wood2', g_box(0.55, 0.55, 0.5), loc=(0.25, -0.55, 0.25), smooth=False)
    P(m, 'wood', g_box(0.58, 0.08, 0.06), loc=(0.25, -0.84, 0.25), rot=(0, 0.7, 0))
    return m


def sign():
    m = static('prop_sign')
    P(m, 'wood2', g_box(0.12, 0.12, 1.8), loc=(0, 0, 0.9))
    P(m, 'wood', g_extrude([(-0.1, -0.16), (0.6, -0.16), (0.75, 0), (0.6, 0.16), (-0.1, 0.16)], 0.06), loc=(0.05, -0.08, 1.5))
    P(m, 'wood', g_extrude([(0.1, -0.15), (-0.55, -0.15), (-0.7, 0), (-0.55, 0.15), (0.1, 0.15)], 0.06), loc=(-0.05, 0.08, 1.15), rot=(0, 0, 0.5))
    return m


def bench():
    m = static('prop_bench')
    P(m, 'wood', g_box(1.6, 0.45, 0.08), loc=(0, 0, 0.45))
    P(m, 'wood', g_box(1.6, 0.06, 0.35), loc=(0, 0.22, 0.75), rot=(-0.2, 0, 0))
    for sx in (-0.65, 0.65):
        P(m, 'metal', g_box(0.08, 0.45, 0.45), loc=(sx, 0, 0.22))
    return m


def fence():
    m = static('prop_fence')
    for x in (-1.0, 0.0, 1.0):
        P(m, 'wood', g_box(0.13, 0.13, 0.95), loc=(x, 0, 0.47))
        P(m, 'wood', g_lathe([(0.09, 0), (0.0, 0.12)], 4), loc=(x, 0, 0.95), rot=(0, 0, math.pi / 4), smooth=False)
    for z in (0.4, 0.72):
        P(m, 'wood2', g_box(2.1, 0.06, 0.1), loc=(0, -0.02, z))
    return m


def statue():
    m = static('prop_statue')
    P(m, 'stone2', g_lathe([(1.0, 0), (1.0, 0.3), (0.8, 0.35), (0.75, 1.2), (0.9, 1.25), (0.9, 1.4), (0, 1.4)], 8), smooth=False)
    S = 'stone'
    P(m, S, g_lathe([(0.32, 0), (0.36, 0.6), (0.3, 1.0), (0.2, 1.1)], 10), loc=(0, 0, 1.4))
    P(m, S, ('sphere', {'seg': 12, 'rings': 8}), loc=(0, 0, 2.7), scale=0.32)
    P(m, S, g_lathe([(0.42, 0), (0.18, 0.9)], 10), loc=(0, 0, 1.4))
    P(m, S, g_tube([(0.25, 0, 2.3), (0.45, -0.05, 2.7), (0.5, -0.1, 3.0)], [0.09, 0.08, 0.07], 6))
    P(m, S, g_tube([(-0.25, 0, 2.3), (-0.4, -0.1, 2.0)], [0.09, 0.08], 6))
    P(m, 'gold', g_box(0.08, 0.04, 1.1), loc=(0.5, -0.1, 3.55))
    P(m, 'gold', g_box(0.4, 0.06, 0.07), loc=(0.5, -0.1, 3.02))
    P(m, 'cloth', g_extrude([(-0.35, 0), (0.35, 0), (0.45, -1.0), (-0.45, -1.0)], 0.04), loc=(0, 0.3, 2.45), rot=(0.15, 0, 0))
    return m


def tent():
    m = static('prop_tent')
    P(m, 'tent', g_extrude([(-1.2, 0), (1.2, 0), (0, 1.5)], 2.2), loc=(0, 0, 0), rot=(0, 0, math.pi / 2))
    P(m, 'tent2', g_extrude([(-0.4, 0), (0.4, 0), (0, 0.9)], 0.04), loc=(0, -1.12, 0.0))
    P(m, 'wood2', g_box(0.08, 0.08, 1.7), loc=(0, -1.15, 0.8))
    P(m, 'cloth', g_extrude([(0, 0), (0.4, -0.12), (0, -0.25)], 0.02), loc=(0.02, -1.15, 1.6))
    return m


def campfire():
    m = static('prop_campfire')
    for i in range(8):
        a = TAU * i / 8
        P(m, 'rock', blob(0.16, 0.13, 0.11, 0.2, 100 + i, 7, 5), loc=(math.cos(a) * 0.5, math.sin(a) * 0.5, 0.06))
    for a in (0.3, 1.9, 3.5, 5.0):
        P(m, 'wood', g_tube([(math.cos(a) * 0.4, math.sin(a) * 0.4, 0.05), (0, 0, 0.35)], [0.06, 0.04], 6))
    P(m, 'fire', g_lathe([(0.22, 0), (0.24, 0.12), (0.12, 0.45), (0.0, 0.7)], 8), loc=(0, 0, 0.05))
    P(m, 'flower2', g_lathe([(0.12, 0), (0.12, 0.1), (0.05, 0.3), (0.0, 0.42)], 8), loc=(0, 0, 0.06))
    return m


# ---------------- pontos de atividade ----------------
def chest():
    m = static('prop_chest')
    P(m, 'wood', g_box(0.9, 0.6, 0.45), loc=(0, 0, 0.23), smooth=False)
    for sx in (-0.4, 0.4):
        P(m, 'gold', g_box(0.08, 0.64, 0.48), loc=(sx, 0, 0.23), smooth=False)
    P(m, 'gold', g_box(0.16, 0.06, 0.2), loc=(0, -0.32, 0.4), smooth=False)
    lid = g_lathe([(0.3, 0), (0.3, 0.92)], 10)
    P(m, 'wood2', lid, loc=(-0.46, 0, 0.45), rot=(0, math.pi / 2, 0), scale=(1, 1, 1), part='lid')
    P(m, 'gold', g_box(0.08, 0.64, 0.33), loc=(0.4, 0, 0.6), part='lid')
    P(m, 'gold', g_box(0.08, 0.64, 0.33), loc=(-0.4, 0, 0.6), part='lid')
    # tampa aberta (inclinada para trás) e brilho do tesouro
    P(m, 'wood2', lid, loc=(-0.46, 0.3, 0.5), rot=(-1.9, math.pi / 2, 0), part='lidopen')
    P(m, 'gold', ('sphere', {'seg': 8, 'rings': 6}), loc=(0, 0, 0.42), scale=(0.36, 0.22, 0.1), part='lidopen')
    return m


def herb():
    m = static('prop_herb')
    for i in range(6):
        a = TAU * i / 6
        P(m, 'leaf', g_extrude(leaf2d(0.18, 0.45, 6), 0.02), loc=(math.cos(a) * 0.05, math.sin(a) * 0.05, 0), rot=(0.55, 0, a + math.pi / 2))
    for i in range(3):
        a = TAU * i / 3 + 0.4
        x, y = math.cos(a) * 0.12, math.sin(a) * 0.12
        P(m, 'grass', g_tube([(0, 0, 0), (x, y, 0.5)], [0.02, 0.015], 4))
        P(m, 'glow', ('sphere', {'seg': 8, 'rings': 6}), loc=(x, y, 0.55), scale=0.08)
    return m


def ore():
    m = static('prop_ore')
    P(m, 'rock', blob(0.55, 0.48, 0.42, 0.22, 120, 10, 7), loc=(0, 0, 0.3), smooth=False)
    P(m, 'rock2', blob(0.3, 0.28, 0.25, 0.2, 121, 8, 5), loc=(0.45, 0.2, 0.15), smooth=False)
    for i, (x, y, z, a) in enumerate(((0.2, -0.3, 0.5, 0.4), (-0.3, -0.2, 0.55, -0.5), (0.05, 0.1, 0.7, 0.1), (0.5, -0.05, 0.3, 0.9))):
        P(m, 'ore', g_crystal(5, 0.45 - i * 0.05, 0.08, 0.1), loc=(x, y, z - 0.1), rot=(a * 0.6, a, 0), smooth=False)
    return m


def all_props2():
    fns = [tree_oak, tree_birch, tree_willow, tree_blossom, flowers, grass, fern, shrooms, log, stump, reeds, lily,
           well, windmill, windmill_blades, stall, barrels, sign, bench, fence, statue, tent, campfire, chest, herb, ore]
    out = []
    for f in fns:
        def mk(f=f):
            m = f()
            m.anims = []
            return m
        out.append((f().name, mk))
    return out
