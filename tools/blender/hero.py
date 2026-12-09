# Herói/NPC chibi riggado: corpo, 8 penteados, 34 chapéus, 11 armas, escudo, capa e 8 animações
import math
from eam import Model, g_lathe, g_extrude, g_crystal, g_torus, TAU
from common import *

HC = (0.0, 0.0, 1.42)          # centro da cabeça
HR = (0.44, 0.40, 0.41)        # raios da cabeça

ROLES = {
    'skin': '#ffe0c8', 'hair': '#3a2a22', 'eye': '#3a5a9a', 'white': '#ffffff', 'dark': '#2a1e2e', 'blush': '#ff9aa8',
    'body': '#d9b77a', 'trim': '#7a5a34', 'legs': '#6a5040', 'boots': '#5a3a2a', 'armor': '#c8d0dc', 'cape': '#2f7a45',
    'scarf': '#c83a4a', 'apron': '#d8c8a8', 'capeEq': '#8a3a6a', 'weapon': '#dfe8f0', 'metal': '#c9cfd8', 'wood': '#8a5a32',
    'grip': '#5a3a22', 'gold': '#e8c04a', 'shield': '#b8c4d0', 'beard': '#f0f0f0', 'runes': '#8fe8ff', 'string': '#f4f4f4',
    'page': '#f4ecd8', 'glow': '#fff4b0',
}


def head_surf(x, z, out=0.0):
    """ponto na frente da cabeça (y<0) e rotação para alinhar com a normal."""
    cx, cy, cz = HC; rx, ry, rz = HR
    u = (x / rx) ** 2 + ((z - cz) / rz) ** 2
    y = -ry * math.sqrt(max(0.0, 1 - u))
    nx, ny, nz = x / rx ** 2, y / ry ** 2, (z - cz) / rz ** 2
    L = math.sqrt(nx * nx + ny * ny + nz * nz); nx, ny, nz = nx / L, ny / L, nz / L
    p = (x + nx * out, y + ny * out, z + nz * out)
    rot = (-math.asin(max(-1, min(1, nz))), 0, math.atan2(nx, -ny))
    return p, rot


def hair_cap(k=1.09, front_cut=True, low=-0.25, spikes=0, ridge=0.0):
    def fn(x, y, z):
        f = smooth(-0.05, -0.45, y) * smooth(0.42, 0.12, z) if front_cut else 0
        h2 = smooth(low, low - 0.3, z)
        r = k - f * 0.3 - h2 * 0.3
        a = math.atan2(y, x)
        if ridge: r += ridge * max(0, math.sin(a * 7)) * smooth(-0.2, 0.3, z)
        if spikes and z > -0.1:
            r += spikes * max(0, math.cos(a * 5)) ** 3 * smooth(-0.1, 0.6, z) * (1 + max(0, y))
        return (HC[0] + x * HR[0] * r, HC[1] + y * HR[1] * r, HC[2] + z * HR[2] * r)
    return deform_sphere(fn, 20, 12)


def build_hero():
    m = Model('hero', ROLES)
    for r in ('weapon',): m.role(r, flat=False)
    b = m.bone
    b('root', None, (0, 0, 0)); b('hips', 'root', (0, 0, 0.55)); b('chest', 'hips', (0, 0, 0.74)); b('head', 'chest', (0, 0, 1.0))
    for s, sx in (('L', 1), ('R', -1)):
        b('arm.' + s, 'chest', (0.24 * sx, 0, 0.95)); b('fore.' + s, 'arm.' + s, (0.29 * sx, 0, 0.77)); b('hand.' + s, 'fore.' + s, (0.32 * sx, -0.02, 0.59))
        b('leg.' + s, 'hips', (0.1 * sx, 0, 0.53)); b('shin.' + s, 'leg.' + s, (0.1 * sx, 0, 0.3))
    b('cape', 'chest', (0, 0.15, 0.98))

    # ---------- corpo ----------
    A = m.add
    A('body', 'skin', 'head', ('sphere', {'seg': 22, 'rings': 14}), loc=HC, scale=HR)
    A('body', 'skin', 'head', ('cyl', {'r1': 0.075, 'r2': 0.075, 'h': 0.12, 'seg': 10}), loc=(0, 0, 0.97))
    A('body', 'skin', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=(0.43, 0.02, 1.36), scale=(0.05, 0.07, 0.085), mirror=True)
    # olhos grandes estilo anime
    for sx in (1, -1):
        p, rot = head_surf(0.155 * sx, 1.36, 0.0)
        A('body', 'white', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=p, rot=rot, scale=(0.085, 0.02, 0.105))
        p, rot = head_surf(0.155 * sx, 1.35, 0.012)
        A('body', 'eye', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=p, rot=rot, scale=(0.07, 0.02, 0.092))
        p, rot = head_surf(0.155 * sx, 1.33, 0.022)
        A('body', 'dark', 'head', ('sphere', {'seg': 10, 'rings': 6}), loc=p, rot=rot, scale=(0.04, 0.015, 0.055))
        p, rot = head_surf(0.155 * sx - 0.025, 1.39, 0.03)
        A('body', 'white', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=p, rot=rot, scale=(0.022, 0.012, 0.026))
        p, rot = head_surf(0.155 * sx + 0.025, 1.31, 0.03)
        A('body', 'white', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=p, rot=rot, scale=(0.011, 0.01, 0.013))
        # cílio superior
        pts = []
        for i in range(7):
            t = i / 6; x = 0.155 * sx + (t - 0.5) * 0.19; z = 1.445 + math.sin(t * math.pi) * 0.025 - (0.012 if (t - 0.5) * sx > 0.3 else 0)
            p, _ = head_surf(x, z, 0.018); pts.append(p)
        A('body', 'dark', 'head', ('tube', {'path': pts, 'radii': [0.008, 0.014, 0.017, 0.017, 0.016, 0.014, 0.01], 'seg': 6}))
        # bochecha
        p, rot = head_surf(0.25 * sx, 1.265, 0.004)
        A('body', 'blush', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=p, rot=rot, scale=(0.055, 0.01, 0.028))
    p, rot = head_surf(0, 1.235, 0.004)
    A('body', 'dark', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=p, rot=rot, scale=(0.03, 0.01, 0.014))
    # tronco (túnica)
    A('body', 'body', 'chest', g_lathe([(0.19, 0.68), (0.215, 0.76), (0.21, 0.88), (0.2, 0.95), (0.13, 1.03)], 16), scale=(1, 0.82, 1))
    A('body', 'body', 'hips', g_lathe([(0.2, 0.46), (0.215, 0.52), (0.2, 0.62), (0.19, 0.7)], 16), scale=(1, 0.82, 1))
    A('body', 'trim', 'hips', ('torus', {'R': 0.2, 'r': 0.028, 'seg': 18, 'sseg': 6}), loc=(0, 0, 0.6), scale=(1.03, 0.85, 1))
    A('body', 'gold', 'hips', ('box', {'sx': 0.07, 'sy': 0.02, 'sz': 0.05}), loc=(0, -0.175, 0.6))
    A('body', 'trim', 'chest', ('torus', {'R': 0.14, 'r': 0.03, 'seg': 16, 'sseg': 6}), loc=(0, 0, 1.0), scale=(1, 0.85, 1))
    # braços
    for sx, s in ((1, 'L'), (-1, 'R')):
        A('body', 'body', 'arm.' + s, ('sphere', {'seg': 10, 'rings': 7}), loc=(0.235 * sx, 0, 0.94), scale=0.085)
        A('body', 'body', 'arm.' + s, ('tube', {'path': [(0.245 * sx, 0, 0.93), (0.29 * sx, 0, 0.77)], 'radii': [0.068, 0.062], 'seg': 10}))
        A('body', 'body', 'fore.' + s, ('tube', {'path': [(0.29 * sx, 0, 0.78), (0.315 * sx, -0.01, 0.645)], 'radii': [0.06, 0.056], 'seg': 10}))
        A('body', 'trim', 'fore.' + s, ('torus', {'R': 0.058, 'r': 0.018, 'seg': 12, 'sseg': 5}), loc=(0.315 * sx, -0.01, 0.645))
        A('body', 'skin', 'hand.' + s, ('sphere', {'seg': 10, 'rings': 7}), loc=(0.322 * sx, -0.02, 0.585), scale=(0.062, 0.062, 0.07))
        # pernas e botas
        A('body', 'legs', 'leg.' + s, ('tube', {'path': [(0.1 * sx, 0, 0.55), (0.1 * sx, 0, 0.29)], 'radii': [0.085, 0.072], 'seg': 10}))
        A('body', 'legs', 'shin.' + s, ('tube', {'path': [(0.1 * sx, 0, 0.31), (0.1 * sx, 0, 0.14)], 'radii': [0.07, 0.065], 'seg': 10}))
        A('body', 'boots', 'shin.' + s, g_lathe([(0.075, 0.07), (0.08, 0.2), (0.088, 0.22), (0.075, 0.23)], 10), loc=(0.1 * sx, 0, 0))
        A('body', 'boots', 'shin.' + s, ('sphere', {'seg': 12, 'rings': 8}), loc=(0.1 * sx, -0.045, 0.065), scale=(0.085, 0.13, 0.07))
    # ---------- extras de roupa ----------
    A('robe', 'body', 'hips', g_lathe([(0.355, 0.1), (0.3, 0.3), (0.235, 0.5), (0.205, 0.62)], 18, cap_top=False, cap_bot=False), scale=(1, 0.85, 1))
    A('robe', 'trim', 'hips', ('torus', {'R': 0.35, 'r': 0.03, 'seg': 22, 'sseg': 6}), loc=(0, 0, 0.11), scale=(1, 0.85, 1))
    A('robe', 'trim', 'hips', ('box', {'sx': 0.035, 'sy': 0.02, 'sz': 0.5}), loc=(0, -0.235, 0.37), rot=(-0.25, 0, 0))
    A('armor', 'armor', 'arm.L', dome(0.13, 0.1, 1.4, 12, 4), loc=(0.25, 0, 0.94), rot=(0, 0.5, 0), mirror=True)
    A('armor', 'armor', 'chest', g_lathe([(0.205, 0.74), (0.228, 0.82), (0.222, 0.92), (0.16, 0.99)], 16, cap_top=False, cap_bot=False), scale=(1, 0.85, 1))
    A('armor', 'gold', 'chest', ('torus', {'R': 0.22, 'r': 0.016, 'seg': 18, 'sseg': 5}), loc=(0, 0, 0.75), scale=(1, 0.85, 1))
    A('emblem', 'trim', 'chest', g_extrude([(0, 0.07), (0.05, 0), (0, -0.07), (-0.05, 0)], 0.02), loc=(0, -0.2, 0.86))
    A('stars', 'trim', 'hips', ('sphere', {'seg': 6, 'rings': 4}), loc=(0.12, -0.26, 0.3), scale=0.025)
    A('stars', 'trim', 'hips', ('sphere', {'seg': 6, 'rings': 4}), loc=(-0.1, -0.3, 0.2), scale=0.025)
    A('stars', 'trim', 'hips', ('sphere', {'seg': 6, 'rings': 4}), loc=(0.02, -0.22, 0.42), scale=0.022)
    A('runes', 'runes', 'chest', ('box', {'sx': 0.12, 'sy': 0.02, 'sz': 0.02}), loc=(0, -0.2, 0.88))
    A('runes', 'runes', 'chest', ('box', {'sx': 0.02, 'sy': 0.02, 'sz': 0.12}), loc=(0, -0.2, 0.86))
    A('apron', 'apron', 'hips', g_extrude([(-0.13, 0.82), (0.13, 0.82), (0.16, 0.4), (-0.16, 0.4)], 0.02), loc=(0, -0.195, 0), rot=(0.08, 0, 0))
    A('scarf', 'scarf', 'chest', ('torus', {'R': 0.15, 'r': 0.05, 'seg': 16, 'sseg': 7}), loc=(0, 0, 1.0), scale=(1, 0.9, 1))
    A('scarf', 'scarf', 'chest', ('tube', {'path': [(0.09, -0.14, 0.98), (0.13, -0.2, 0.85), (0.15, -0.19, 0.74)], 'radii': [0.045, 0.04, 0.03], 'seg': 6}), scale=(1, 1, 1))
    A('beard', 'beard', 'head', deform_sphere(lambda x, y, z: (x * 0.3, -0.3 + y * 0.12, 1.16 + z * 0.22 - max(0, -z) * 0.08), 12, 8))
    # capa da classe (bone cape balança)
    cape = g_extrude([(-0.2, 0.0), (0.2, 0.0), (0.3, -0.85), (0.0, -0.9), (-0.3, -0.85)], 0.03)
    A('cape', 'cape', 'cape', cape, loc=(0, 0.2, 0.98), rot=(-0.12, 0, 0))
    A('capeEq', 'capeEq', 'cape', g_extrude([(-0.21, 0.0), (0.21, 0.0), (0.33, -0.9), (0.12, -0.96), (0, -0.9), (-0.12, -0.96), (-0.33, -0.9)], 0.035), loc=(0, 0.22, 0.99), rot=(-0.12, 0, 0))
    A('capeEq', 'gold', 'chest', ('sphere', {'seg': 8, 'rings': 6}), loc=(0.13, -0.12, 0.98), scale=0.04, mirror=True)

    # ---------- cabelos ----------
    def bangs(part, n=5, spread=0.26, length=0.17, z0=1.73):
        for i in range(n):
            t = (i / (n - 1) - 0.5) * 2
            x = t * spread
            p0, _ = head_surf(x * 0.9, z0, 0.02)
            p1, _ = head_surf(x, z0 - length * 0.55, 0.045)
            p2, _ = head_surf(x * 1.08 + 0.015 * t, z0 - length, 0.03)
            A(part, 'hair', 'head', ('tube', {'path': [p0, p1, p2], 'radii': [0.07, 0.055, 0.0], 'seg': 8}))
        for sx in (1, -1):
            p0, _ = head_surf(0.36 * sx, 1.55, 0.04); p1, _ = head_surf(0.4 * sx, 1.36, 0.04)
            A(part, 'hair', 'head', ('tube', {'path': [p0, p1, (0.41 * sx, -0.13, 1.18)], 'radii': [0.07, 0.06, 0.0], 'seg': 7}))
    A('hair0', 'hair', 'head', hair_cap(ridge=0.04)); bangs('hair0')
    A('hair1', 'hair', 'head', hair_cap(spikes=0.35)); bangs('hair1', 6, 0.28, 0.2)
    A('hair2', 'hair', 'head', hair_cap(low=-0.9, ridge=0.03)); bangs('hair2')
    A('hair2x', 'hair', 'head', ellipsoid(0.43, 0.26, 0.42, 16, 10), loc=(0, 0.13, 1.2))
    for sx in (1, -1):
        A('hair2x', 'hair', 'head', ('tube', {'path': [(0.38 * sx, -0.08, 1.4), (0.42 * sx, -0.06, 1.1), (0.36 * sx, -0.02, 0.9)], 'radii': [0.09, 0.08, 0.02], 'seg': 8}))
    A('hair3', 'hair', 'head', hair_cap(ridge=0.04)); bangs('hair3')
    A('hair3x', 'hair', 'head', ('tube', {'path': bez((0.38, 0.12, 1.62), (0.66, 0.16, 1.45), (0.5, 0.2, 0.95), 6), 'radii': [0.1, 0.13, 0.13, 0.11, 0.08, 0.05, 0.0], 'seg': 9}))
    A('hair3x', 'scarf', 'head', ('torus', {'R': 0.08, 'r': 0.03, 'seg': 10, 'sseg': 5}), loc=(0.43, 0.13, 1.6), rot=(0, 1.2, 0))
    A('hair4', 'hair', 'head', hair_cap(low=-0.55, ridge=0.03)); bangs('hair4')
    for sx in (1, -1):
        A('hair4x', 'hair', 'head', ('tube', {'path': bez((0.36 * sx, 0.1, 1.4), (0.62 * sx, 0.12, 1.15), (0.46 * sx, 0.18, 0.72), 6), 'radii': [0.09, 0.12, 0.12, 0.1, 0.08, 0.05, 0.0], 'seg': 9}))
        A('hair4x', 'scarf', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=(0.39 * sx, 0.1, 1.4), scale=0.06)
    A('hair5', 'hair', 'head', hair_cap(ridge=0.03)); bangs('hair5')
    A('hair5', 'hair', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=(0, 0.08, 1.9), scale=(0.16, 0.16, 0.14))
    A('hair6', 'hair', 'head', hair_cap(ridge=0.03)); bangs('hair6')
    A('hair6', 'hair', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=(0.3, 0.04, 1.8), scale=0.13, mirror=True)
    A('hair7', 'hair', 'head', hair_cap(ridge=0.03)); bangs('hair7')
    for i, (x, h, lean) in enumerate(((-0.06, 0.3, -0.3), (0.04, 0.38, 0.1), (0.12, 0.26, 0.5))):
        A('hair7', 'hair', 'head', ('tube', {'path': bez((x, -0.05, 1.8), (x + lean * 0.1, -0.02, 1.8 + h * 0.6), (x + lean * 0.3, 0.1, 1.8 + h), 5), 'radii': [0.07, 0.06, 0.05, 0.035, 0.02, 0.0], 'seg': 7}))

    hats(m)
    weapons(m)
    anims(m)
    return m


def hat_ring(z=1.72, r=0.47, ry=0.43):
    return dict(loc=(0, 0.02, z), scale=(r, ry, 1))


def hats(m):
    A = m.add
    R = m.role
    def H(n): return 'hat_' + n
    T = (0, 0.02, 1.62)   # base do chapéu (sobre o cabelo)
    # bandana
    R('h_red', '#d83a3a'); R('h_white', '#f4f4f4')
    A(H('bandana'), 'h_red', 'head', hair_cap(k=1.15, low=0.1), loc=(0, 0, 0))
    for i in range(-2, 3):
        p, rot = head_surf(i * 0.1, 1.68, 0.06)
        A(H('bandana'), 'h_white', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=p, rot=rot, scale=(0.025, 0.01, 0.025))
    A(H('bandana'), 'h_red', 'head', ('tube', {'path': [(0.3, 0.32, 1.5), (0.42, 0.42, 1.35), (0.46, 0.45, 1.22)], 'radii': [0.05, 0.04, 0.0], 'seg': 6}))
    # laço
    R('h_pink', '#ff6fa8'); R('h_pink2', '#ff9ac4')
    A(H('laco'), 'h_pink', 'head', ('sphere', {'seg': 10, 'rings': 7}), loc=(0.14, 0.04, 1.9), rot=(0, -0.5, 0.2), scale=(0.13, 0.05, 0.085), mirror=True)
    A(H('laco'), 'h_pink2', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=(0, 0.04, 1.88), scale=0.055)
    # chapéu de palha
    R('h_straw', '#f0d27a')
    A(H('palha'), 'h_straw', 'head', disk(0.64, 0.035, 26), loc=(0, 0.02, 1.7))
    A(H('palha'), 'h_straw', 'head', dome(0.4, 0.3, math.pi / 2, 18), loc=(0, 0.02, 1.7))
    A(H('palha'), 'h_red', 'head', g_lathe([(0.405, 0.0), (0.39, 0.08)], 18, False, False), loc=(0, 0.02, 1.71))
    # bruxo
    R('h_purple', '#5a3a9a'); R('h_gold', '#ffd36b')
    A(H('bruxo'), 'h_purple', 'head', disk(0.66, 0.035, 26), loc=(0, 0.02, 1.7))
    A(H('bruxo'), 'h_purple', 'head', ('tube', {'path': [(0, 0.02, 1.7), (0, 0.04, 2.0), (0.04, 0.12, 2.25), (0.16, 0.3, 2.38)], 'radii': [0.4, 0.26, 0.12, 0.0], 'seg': 16}))
    A(H('bruxo'), 'h_gold', 'head', g_lathe([(0.39, 0.0), (0.355, 0.07)], 18, False, False), loc=(0, 0.02, 1.73))
    A(H('bruxo'), 'h_gold', 'head', ('box', {'sx': 0.1, 'sy': 0.03, 'sz': 0.08}), loc=(0, -0.37, 1.77))
    # elmo
    R('h_steel', '#b8c4d0'); R('h_steel2', '#8a98a8')
    A(H('elmo'), 'h_steel', 'head', hair_cap(k=1.2, low=-0.05))
    A(H('elmo'), 'h_steel2', 'head', ('box', {'sx': 0.07, 'sy': 0.75, 'sz': 0.12}), loc=(0, 0.02, 1.9))
    A(H('elmo'), 'h_red', 'head', ('tube', {'path': [(0, -0.1, 1.95), (0, 0.15, 2.1), (0, 0.45, 1.95)], 'radii': [0.04, 0.07, 0.0], 'seg': 7}))
    # coroa de flores
    for i in range(9):
        a = math.pi * (0.1 + 0.8 * i / 8)
        x, y = math.cos(a) * 0.45, -math.sin(a) * 0.42
        c = ['h_pink2', 'h_yellow', 'h_white', 'h_lilac'][i % 4]
        R('h_yellow', '#fff27a'); R('h_lilac', '#c59bff'); R('h_orange', '#ffb43b')
        A(H('flores'), c, 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=(x, y + 0.02, 1.72 + math.sin(a) * 0.04), scale=(0.07, 0.07, 0.05))
        A(H('flores'), 'h_orange', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=(x * 1.05, y * 1.05 + 0.02, 1.75), scale=0.025)
    # orelhas de raposa / gato / urso
    R('h_fox', '#ff8a3a'); R('h_cream', '#fff0dc'); R('h_cat', '#3a3a4a'); R('h_bear', '#8a5a3a'); R('h_tan', '#d8a078')
    for name, c1, c2 in (('raposa', 'h_fox', 'h_cream'), ('gato', 'h_cat', 'h_pink2')):
        ear = g_lathe([(0.11, 0), (0.0, 0.26)], 4)
        A(H(name), c1, 'head', g_lathe([(0.13, 0), (0.0, 0.32)], 4), loc=(0.25, 0.02, 1.76), rot=(0, 0.4, math.pi / 4), scale=(1, 0.55, 1), mirror=True)
        A(H(name), c2, 'head', g_lathe([(0.075, 0), (0.0, 0.22)], 4), loc=(0.252, -0.04, 1.79), rot=(0, 0.4, math.pi / 4), scale=(1, 0.4, 1), mirror=True)
    A(H('urso'), 'h_bear', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=(0.27, 0.03, 1.82), scale=(0.12, 0.07, 0.12), mirror=True)
    A(H('urso'), 'h_tan', 'head', ('sphere', {'seg': 10, 'rings': 6}), loc=(0.27, -0.02, 1.82), scale=(0.07, 0.04, 0.07), mirror=True)
    # coroa
    R('h_crown', '#ffd34a'); R('h_blue', '#4fb0ff'); R('h_ruby', '#ff5a7a'); R('h_emerald', '#5ad67a')
    A(H('coroa'), 'h_crown', 'head', g_lathe([(0.25, 0), (0.27, 0.08)], 16, False, False), loc=(0, 0.02, 1.82))
    for i in range(5):
        a = TAU * i / 5 - math.pi / 2
        A(H('coroa'), 'h_crown', 'head', ('cyl', {'r1': 0.055, 'r2': 0.0, 'h': 0.16, 'seg': 4}), loc=(math.cos(a) * 0.26, math.sin(a) * 0.26 + 0.02, 1.88))
        A(H('coroa'), 'h_crown', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=(math.cos(a) * 0.26, math.sin(a) * 0.26 + 0.02, 2.05), scale=0.025)
    A(H('coroa'), 'h_blue', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=(0, -0.255, 1.86), scale=0.04)
    A(H('coroa'), 'h_ruby', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=(0.16, -0.2, 1.86), scale=0.028)
    A(H('coroa'), 'h_emerald', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=(-0.16, -0.2, 1.86), scale=0.028)
    # pirata / capitão (tricórnio)
    R('h_black', '#2a2a3a')
    for name in ('pirata', 'capitao'):
        A(H(name), 'h_black', 'head', dome(0.4, 0.32, math.pi / 2, 18), loc=(0, 0.02, 1.68))
        A(H(name), 'h_black', 'head', deform_sphere(lambda x, y, z: (x * 0.7, y * 0.5, z * 0.03 + 0.12 * (x * x) * 3 + 0.08 * max(0, y)), 20, 8), loc=(0, 0.02, 1.72))
        A(H(name), 'h_gold', 'head', g_lathe([(0.405, 0.0), (0.39, 0.05)], 18, False, False), loc=(0, 0.02, 1.7))
        A(H(name), 'h_white', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=(0, -0.36, 1.86), scale=(0.06, 0.02, 0.06))
    A(H('capitao'), 'h_red', 'head', ('tube', {'path': bez((0.25, 0.05, 1.85), (0.5, 0.05, 2.15), (0.55, 0.2, 1.95), 5), 'radii': [0.03, 0.07, 0.07, 0.05, 0.03, 0.0], 'seg': 6}))
    # gorro
    A(H('gorro'), 'h_red', 'head', hair_cap(k=1.14, low=0.05))
    A(H('gorro'), 'h_white', 'head', ('torus', {'R': 0.45, 'r': 0.06, 'seg': 22, 'sseg': 7}), loc=(0, 0.02, 1.6), scale=(1, 0.93, 1))
    A(H('gorro'), 'h_white', 'head', ('sphere', {'seg': 10, 'rings': 7}), loc=(0, 0.05, 1.95), scale=0.09)
    # chifres
    R('h_horn', '#3a2a4a'); R('h_bone', '#f0e0c0')
    A(H('chifres'), 'h_horn', 'head', ('tube', {'path': bez((0.2, 0.0, 1.78), (0.5, 0.0, 1.85), (0.45, 0.05, 2.15), 6), 'radii': taper(7, 0.07, 0.0), 'seg': 8}), mirror=True)
    # tiara de gelo
    R('h_ice', '#bff3ff')
    for i, h in enumerate((0.12, 0.18, 0.28, 0.18, 0.12)):
        x = (i - 2) * 0.1
        p, rot = head_surf(x, 1.7, 0.05)
        A(H('tiaraGelo'), 'h_ice', 'head', g_crystal(4, h, 0.035, 0.03), loc=p, rot=(rot[0] - 0.3, 0, rot[2]))
    A(H('tiaraGelo'), 'h_ice', 'head', g_torus(0.46, 0.02, 22, 5, math.pi), loc=(0, 0.02, 1.68), rot=(0, 0, math.pi), scale=(1, 0.93, 1))
    A(H('tiaraGelo'), 'h_blue', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=(0, -0.43, 1.72), scale=0.035)
    # capuz
    R('h_hood', '#6a5a4a')
    A(H('capuz'), 'h_hood', 'head', hair_cap(k=1.22, low=-0.6))
    A(H('capuz'), 'h_hood', 'chest', g_lathe([(0.24, 0.85), (0.3, 1.02)], 16, False, False), scale=(1, 0.85, 1))
    # cogumelo
    R('h_shroom', '#e0563f'); R('h_spot', '#fff3dc')
    A(H('cogumelo'), 'h_shroom', 'head', dome(0.62, 0.4, math.pi * 0.62, 20), loc=(0, 0.02, 1.66))
    for (x, y, z, s) in ((0.2, -0.3, 1.93, 0.07), (-0.25, -0.25, 1.88, 0.06), (0.0, -0.1, 2.05, 0.06), (0.35, 0.1, 1.9, 0.05), (-0.3, 0.2, 1.92, 0.06)):
        A(H('cogumelo'), 'h_spot', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=(x, y, z), scale=(s, s, s * 0.5))
    # boina
    R('h_beret', '#c83a4a'); R('h_beret2', '#8a2a3a')
    A(H('boina'), 'h_beret', 'head', ('sphere', {'seg': 18, 'rings': 10}), loc=(0.05, 0.05, 1.82), rot=(0.1, -0.2, 0), scale=(0.5, 0.46, 0.14))
    A(H('boina'), 'h_beret2', 'head', ('torus', {'R': 0.4, 'r': 0.03, 'seg': 20, 'sseg': 5}), loc=(0, 0.02, 1.74), scale=(1, 0.95, 1))
    A(H('boina'), 'h_beret2', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=(0.07, 0.05, 1.97), scale=0.035)
    # folhas
    R('h_leaf', '#5ab84a'); R('h_leaf2', '#7ad06a')
    for i in range(11):
        a = TAU * i / 11
        A(H('folhas'), 'h_leaf' if i % 2 else 'h_leaf2', 'head', g_extrude(leaf2d(0.1, 0.2), 0.015), loc=(math.cos(a) * 0.44, math.sin(a) * 0.41 + 0.02, 1.68), rot=(0.4, 0, a + math.pi / 2))
    # óculos de aviador
    R('h_strap', '#5a3a2a'); R('h_brass', '#c8902a'); R('h_lens', '#9be6ff')
    A(H('oculos'), 'h_strap', 'head', ('torus', {'R': 0.455, 'r': 0.025, 'seg': 22, 'sseg': 5}), loc=(0, 0.0, 1.66), rot=(-0.15, 0, 0), scale=(1, 0.93, 1))
    for sx in (1, -1):
        p, rot = head_surf(0.14 * sx, 1.67, 0.03)
        A(H('oculos'), 'h_brass', 'head', ('cyl', {'r1': 0.09, 'r2': 0.08, 'h': 0.07, 'seg': 12}), loc=p, rot=(rot[0] + math.pi / 2 + 0.3, 0, rot[2]))
        p2, _ = head_surf(0.14 * sx, 1.69, 0.1)
        A(H('oculos'), 'h_lens', 'head', ('sphere', {'seg': 10, 'rings': 6}), loc=p2, rot=(rot[0] + 0.3, 0, rot[2]), scale=(0.065, 0.02, 0.065))
    # cartola
    A(H('cartola'), 'h_black', 'head', disk(0.55, 0.035, 22), loc=(0, 0.02, 1.76))
    A(H('cartola'), 'h_black', 'head', ('cyl', {'r1': 0.3, 'r2': 0.32, 'h': 0.48, 'seg': 18}), loc=(0, 0.02, 1.76))
    A(H('cartola'), 'h_red', 'head', g_lathe([(0.305, 0.0), (0.31, 0.08)], 18, False, False), loc=(0, 0.02, 1.8))
    # penacho / bardo
    R('h_band', '#c8a050'); R('h_feather', '#f0e0c0')
    feather = lambda part, col, base: A(part, col, 'head', g_extrude(leaf2d(0.16, 0.6), 0.02), loc=base, rot=(0.5, 0, -0.5))
    A(H('penacho'), 'h_band', 'head', ('torus', {'R': 0.45, 'r': 0.035, 'seg': 22, 'sseg': 6}), loc=(0, 0.02, 1.68), scale=(1, 0.93, 1))
    feather(H('penacho'), 'h_feather', (0.3, 0.1, 1.78))
    R('h_bard', '#8a3a6a'); R('h_bard2', '#a84a8a')
    A(H('bardo'), 'h_bard', 'head', ('sphere', {'seg': 18, 'rings': 8}), loc=(0, 0.02, 1.74), rot=(0.12, 0, 0), scale=(0.6, 0.5, 0.05))
    A(H('bardo'), 'h_bard2', 'head', dome(0.37, 0.24, math.pi / 2, 18), loc=(0, 0.02, 1.74), rot=(0.12, 0, 0))
    feather(H('bardo'), 'h_crown', (0.2, 0.1, 1.85))
    # alado
    R('h_wing', '#ffffff'); R('h_silver', '#d8dce8'); R('h_gold2', '#ffd04a')
    A(H('alado'), 'h_silver', 'head', hair_cap(k=1.17, low=0.0))
    A(H('alado'), 'h_gold2', 'head', ('torus', {'R': 0.48, 'r': 0.03, 'seg': 22, 'sseg': 5}), loc=(0, 0.02, 1.6), scale=(1, 0.93, 1))
    wing = [(0, 0), (0.12, 0.05), (0.26, 0.2), (0.32, 0.38), (0.2, 0.28), (0.22, 0.36), (0.1, 0.22), (0.1, 0.3), (0.0, 0.15)]
    A(H('alado'), 'h_wing', 'head', g_extrude(wing, 0.025), loc=(0.44, 0.02, 1.62), rot=(0, 0, math.pi / 2 - 0.3), mirror=False)
    A(H('alado'), 'h_wing', 'head', g_extrude([(-x, z) for (x, z) in reversed(wing)], 0.025), loc=(-0.44, 0.02, 1.62), rot=(0, 0, -math.pi / 2 + 0.3))
    # unicórnio
    R('h_unicorn', '#fff0ff'); R('h_unicorn2', '#c8a8ff')
    p, rot = head_surf(0, 1.68, 0.02)
    A(H('unicornio'), 'h_unicorn', 'head', ('tube', {'path': [p, (0, -0.48, 1.88), (0, -0.52, 2.08)], 'radii': [0.07, 0.04, 0.0], 'seg': 8}))
    for i in range(3):
        A(H('unicornio'), 'h_unicorn2', 'head', ('torus', {'R': 0.055 - i * 0.012, 'r': 0.01, 'seg': 10, 'sseg': 4}), loc=(0, -0.43 - i * 0.03, 1.76 + i * 0.09), rot=(0.4, 0, 0))
    # caveira
    R('h_skull', '#f0ead8')
    A(H('caveira'), 'h_skull', 'head', hair_cap(k=1.16, low=0.1))
    for sx in (1, -1):
        p, rot = head_surf(0.13 * sx, 1.73, 0.08)
        A(H('caveira'), 'dark', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=p, rot=rot, scale=(0.07, 0.02, 0.06))
    # auréola
    A(H('aureola'), 'glow', 'head', ('torus', {'R': 0.26, 'r': 0.03, 'seg': 24, 'sseg': 6}), loc=(0, 0.04, 2.08), rot=(0.15, 0, 0))
    # coroa solar
    A(H('coroaSolar'), 'h_orange', 'head', g_lathe([(0.45, 0), (0.43, 0.09)], 22, False, False), loc=(0, 0.02, 1.68), scale=(1, 0.93, 1))
    for i in range(7):
        a = math.pi * (0.15 + 0.7 * i / 6)
        A(H('coroaSolar'), 'h_gold2', 'head', ('cyl', {'r1': 0.045, 'r2': 0.0, 'h': 0.2 + (0.1 if i == 3 else 0), 'seg': 4}), loc=(math.cos(a) * 0.42, -math.sin(a) * 0.4 + 0.02, 1.76), rot=(-0.5 * math.sin(a) * -1, 0.5 * math.cos(a), 0))
    A(H('coroaSolar'), 'h_ruby', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=(0, -0.44, 1.72), scale=0.045)
    # elmo de dragão
    R('h_dragon', '#c83a2a')
    A(H('elmoDragao'), 'h_dragon', 'head', hair_cap(k=1.2, low=-0.05))
    A(H('elmoDragao'), 'h_bone', 'head', ('tube', {'path': bez((0.25, 0.08, 1.86), (0.55, 0.15, 1.9), (0.48, 0.3, 2.2), 6), 'radii': taper(7, 0.07, 0.0), 'seg': 8}), mirror=True)
    A(H('elmoDragao'), 'h_orange', 'head', ('torus', {'R': 0.48, 'r': 0.03, 'seg': 22, 'sseg': 5}), loc=(0, 0.02, 1.58), scale=(1, 0.93, 1))
    # sakura (flor na lateral)
    R('h_sakura', '#ffb3d0')
    for i in range(5):
        a = TAU * i / 5
        A(H('sakura'), 'h_sakura', 'head', ('sphere', {'seg': 8, 'rings': 5}), loc=(0.4 + math.cos(a) * 0.06, -0.12, 1.72 + math.sin(a) * 0.06), rot=(0, 0, 0), scale=(0.05, 0.02, 0.04))
    A(H('sakura'), 'h_gold2', 'head', ('sphere', {'seg': 6, 'rings': 4}), loc=(0.4, -0.14, 1.72), scale=0.025)
    # faixa
    R('h_cloth', '#e8e8f0')
    A(H('faixa'), 'h_cloth', 'head', ('torus', {'R': 0.455, 'r': 0.04, 'seg': 22, 'sseg': 6}), loc=(0, 0.0, 1.62), rot=(-0.12, 0, 0), scale=(1, 0.93, 0.9))
    p, rot = head_surf(0, 1.6, 0.06)
    A(H('faixa'), 'h_red', 'head', ('sphere', {'seg': 8, 'rings': 6}), loc=p, rot=rot, scale=(0.05, 0.02, 0.05))
    for sx in (1, -1):
        A(H('faixa'), 'h_cloth', 'head', ('tube', {'path': [(0.03 * sx, 0.42, 1.65), (0.1 * sx, 0.5, 1.45), (0.12 * sx, 0.48, 1.3)], 'radii': [0.035, 0.03, 0.0], 'seg': 5}))
    # cervo (galhada)
    R('h_antler', '#8a6a4a')
    A(H('cervo'), 'h_antler', 'head', ('tube', {'path': bez((0.15, 0.02, 1.8), (0.3, 0.0, 2.0), (0.38, 0.05, 2.25), 5), 'radii': taper(6, 0.04, 0.01), 'seg': 6}), mirror=True)
    A(H('cervo'), 'h_antler', 'head', ('tube', {'path': [(0.27, 0.0, 1.98), (0.4, -0.02, 2.05), (0.5, 0.0, 2.08)], 'radii': [0.03, 0.025, 0.008], 'seg': 6}), mirror=True)
    A(H('cervo'), 'h_antler', 'head', ('tube', {'path': [(0.33, 0.02, 2.12), (0.28, 0.0, 2.22), (0.24, 0.0, 2.3)], 'radii': [0.025, 0.02, 0.006], 'seg': 6}), mirror=True)
    # kitsune (máscara de lado)
    A(H('kitsune'), 'h_white', 'head', ('sphere', {'seg': 12, 'rings': 8}), loc=(0.3, -0.28, 1.68), rot=(0, 0, 0.6), scale=(0.15, 0.06, 0.17))
    A(H('kitsune'), 'h_white', 'head', g_lathe([(0.06, 0), (0.0, 0.14)], 4), loc=(0.22, -0.26, 1.8), rot=(0, -0.3, 0.6), scale=(1, 0.5, 1))
    A(H('kitsune'), 'h_white', 'head', g_lathe([(0.06, 0), (0.0, 0.14)], 4), loc=(0.4, -0.2, 1.8), rot=(0, 0.3, 0.6), scale=(1, 0.5, 1))
    A(H('kitsune'), 'h_red', 'head', ('box', {'sx': 0.08, 'sy': 0.02, 'sz': 0.015}), loc=(0.26, -0.36, 1.72), rot=(0, 0.3, 0.6))
    A(H('kitsune'), 'h_red', 'head', ('box', {'sx': 0.08, 'sy': 0.02, 'sz': 0.015}), loc=(0.37, -0.29, 1.72), rot=(0, -0.3, 0.6))
    # estelar
    R('h_star', '#fff4b0'); R('h_violet', '#6a4ad8')
    A(H('estelar'), 'h_violet', 'head', g_lathe([(0.45, 0), (0.44, 0.08)], 22, False, False), loc=(0, 0.02, 1.68), scale=(1, 0.93, 1))
    for i, h in enumerate((0.12, 0.2, 0.3, 0.2, 0.12)):
        x = (i - 2) * 0.13
        A(H('estelar'), 'h_violet', 'head', ('cyl', {'r1': 0.015, 'r2': 0.015, 'h': h, 'seg': 5}), loc=(x, -0.3, 1.74))
        A(H('estelar'), 'h_star', 'head', g_extrude(star2d(5, 0.07, 0.03), 0.03), loc=(x, -0.3, 1.74 + h + 0.03))


def weapons(m):
    A = m.add
    R = m.role
    hb = 'hand.R'
    hp = (-0.322, -0.02, 0.585)   # mão direita
    up = (1.05, 0, 0)          # inclina a arma para a frente/cima

    def W(n): return 'w_' + n

    def at(loc, extra=(0, 0, 0)):
        return dict(loc=hp, rot=(up[0] + extra[0], extra[1], extra[2]))
    # espada
    sword = [(-0.035, 0.12), (0.035, 0.12), (0.035, 0.82), (0.0, 0.92), (-0.035, 0.82)]
    A(W('espada'), 'weapon', hb, g_extrude(sword, 0.018), **at(0), smooth=False)
    A(W('espada'), 'gold', hb, ('box', {'sx': 0.2, 'sy': 0.05, 'sz': 0.04}), loc=hp, rot=up, scale=1)
    A(W('espada'), 'grip', hb, ('cyl', {'r1': 0.022, 'r2': 0.022, 'h': 0.2, 'seg': 6}), loc=hp, rot=(up[0] + math.pi, 0, 0))
    # nota: as peças acima são posicionadas em relação à mão e giradas para a frente
    # adaga
    A(W('adaga'), 'weapon', hb, g_extrude([(-0.03, 0.06), (0.03, 0.06), (0.0, 0.38)], 0.015), loc=hp, rot=up, smooth=False)
    A(W('adaga'), 'gold', hb, ('box', {'sx': 0.12, 'sy': 0.04, 'sz': 0.03}), loc=hp, rot=up)
    A(W('adaga'), 'grip', hb, ('cyl', {'r1': 0.02, 'r2': 0.02, 'h': 0.1, 'seg': 6}), loc=hp, rot=(up[0] + math.pi, 0, 0))
    # cajado (vertical)
    st = (0.15, 0, 0)
    A(W('cajado'), 'wood', hb, ('cyl', {'r1': 0.028, 'r2': 0.032, 'h': 1.45, 'seg': 7}), loc=(hp[0], hp[1] - 0.02, hp[2] - 0.55), rot=st)
    A(W('cajado'), 'weapon', hb, ('sphere', {'seg': 12, 'rings': 8}), loc=(hp[0], hp[1] - 0.15, hp[2] + 0.95), scale=0.1)
    A(W('cajado'), 'wood', hb, ('torus', {'R': 0.1, 'r': 0.02, 'seg': 12, 'sseg': 5}), loc=(hp[0], hp[1] - 0.15, hp[2] + 0.95), rot=(math.pi / 2, 0, 0))
    # maça
    A(W('maca'), 'grip', hb, ('cyl', {'r1': 0.025, 'r2': 0.03, 'h': 0.5, 'seg': 7}), loc=hp, rot=up)
    mx = (hp[0], hp[1] - math.sin(up[0]) * 0.55, hp[2] + math.cos(up[0]) * 0.55)
    A(W('maca'), 'weapon', hb, ('sphere', {'seg': 10, 'rings': 7}), loc=mx, scale=0.1)
    for i in range(6):
        a = TAU * i / 6
        A(W('maca'), 'weapon', hb, ('cyl', {'r1': 0.04, 'r2': 0.0, 'h': 0.08, 'seg': 4}), loc=(mx[0] + math.cos(a) * 0.08, mx[1], mx[2] + math.sin(a) * 0.08), rot=(0, math.pi / 2 - a, 0))
    # lança
    A(W('lanca'), 'wood', hb, ('cyl', {'r1': 0.025, 'r2': 0.025, 'h': 1.7, 'seg': 7}), loc=(hp[0], hp[1] + 0.25, hp[2] - 0.45), rot=(0.55, 0, 0))
    tipb = (hp[0], hp[1] + 0.25 - math.sin(0.55) * 1.7, hp[2] - 0.45 + math.cos(0.55) * 1.7)
    A(W('lanca'), 'weapon', hb, g_crystal(4, 0.3, 0.06, 0.08), loc=tipb, rot=(0.55, 0, 0), smooth=False)
    A(W('lanca'), 'h_red', hb, ('sphere', {'seg': 6, 'rings': 4}), loc=(tipb[0], tipb[1] + 0.05, tipb[2] - 0.06), scale=(0.05, 0.03, 0.08))
    # machado
    A(W('machado'), 'grip', hb, ('cyl', {'r1': 0.025, 'r2': 0.028, 'h': 0.8, 'seg': 7}), loc=(hp[0], hp[1] + 0.05, hp[2] - 0.1), rot=up)
    ax = [(0.0, 0.0), (0.24, -0.08), (0.3, 0.08), (0.26, 0.24), (0.0, 0.16)]
    A(W('machado'), 'weapon', hb, g_extrude(ax, 0.03), loc=(hp[0], hp[1] - math.sin(up[0]) * 0.5 + 0.05, hp[2] + math.cos(up[0]) * 0.5 - 0.1), rot=(up[0], 0, math.pi / 2), smooth=False)
    # soqueira (nas duas mãos)
    for sx, hb2 in ((-1, 'hand.R'), (1, 'hand.L')):
        A(W('soqueira'), 'weapon', hb2, ('sphere', {'seg': 10, 'rings': 7}), loc=(0.322 * sx, -0.05, 0.585), scale=(0.08, 0.07, 0.075))
        for i in range(3):
            A(W('soqueira'), 'metal', hb2, ('sphere', {'seg': 6, 'rings': 4}), loc=(0.322 * sx + (i - 1) * 0.035, -0.11, 0.6), scale=0.025)
    # instrumento (alaúde)
    A(W('instrumento'), 'weapon', hb, ('sphere', {'seg': 14, 'rings': 9}), loc=(-0.2, -0.24, 0.72), rot=(0, 0, 0.9), scale=(0.15, 0.06, 0.19))
    A(W('instrumento'), 'dark', hb, ('cyl', {'r1': 0.045, 'r2': 0.045, 'h': 0.01, 'seg': 10}), loc=(-0.2, -0.3, 0.72), rot=(math.pi / 2, 0, 0))
    A(W('instrumento'), 'grip', hb, ('box', {'sx': 0.05, 'sy': 0.03, 'sz': 0.45}), loc=(-0.0, -0.26, 0.95), rot=(0, -0.9, 0))
    A(W('instrumento'), 'grip', hb, ('box', {'sx': 0.09, 'sy': 0.04, 'sz': 0.1}), loc=(0.17, -0.26, 1.12), rot=(0, -0.9, 0))
    # livro
    A(W('livro'), 'weapon', hb, ('box', {'sx': 0.26, 'sy': 0.08, 'sz': 0.32}), loc=(hp[0] - 0.05, hp[1] - 0.12, hp[2] + 0.05), rot=(0.3, 0, 0.3))
    A(W('livro'), 'page', hb, ('box', {'sx': 0.22, 'sy': 0.07, 'sz': 0.3}), loc=(hp[0] - 0.035, hp[1] - 0.125, hp[2] + 0.05), rot=(0.3, 0, 0.3))
    A(W('livro'), 'gold', hb, ('sphere', {'seg': 8, 'rings': 5}), loc=(hp[0] - 0.08, hp[1] - 0.18, hp[2] + 0.04), scale=(0.05, 0.02, 0.05), rot=(0.3, 0, 0.3))
    # katar
    A(W('katar'), 'grip', hb, ('box', {'sx': 0.1, 'sy': 0.08, 'sz': 0.06}), loc=(hp[0], hp[1] - 0.06, hp[2]))
    A(W('katar'), 'weapon', hb, g_extrude([(-0.04, 0.0), (0.04, 0.0), (0.015, 0.36), (0.0, 0.42), (-0.015, 0.36)], 0.02), loc=(hp[0], hp[1] - 0.08, hp[2]), rot=(math.pi / 2 - 0.15, 0, 0), smooth=False)
    # pistola (cano para a frente)
    A(W('pistola'), 'grip', hb, ('box', {'sx': 0.05, 'sy': 0.07, 'sz': 0.16}), loc=(hp[0], hp[1] - 0.02, hp[2] - 0.02), rot=(0.25, 0, 0))
    A(W('pistola'), 'weapon', hb, ('box', {'sx': 0.06, 'sy': 0.3, 'sz': 0.075}), loc=(hp[0], hp[1] - 0.14, hp[2] + 0.08))
    A(W('pistola'), 'metal', hb, ('cyl', {'r1': 0.022, 'r2': 0.022, 'h': 0.12, 'seg': 8}), loc=(hp[0], hp[1] - 0.3, hp[2] + 0.09), rot=(math.pi / 2, 0, 0))
    A(W('pistola'), 'gold', hb, ('torus', {'R': 0.035, 'r': 0.008, 'seg': 10, 'sseg': 4}), loc=(hp[0], hp[1] - 0.06, hp[2] + 0.0), rot=(0, math.pi / 2, 0))
    A(W('pistola'), 'gold', hb, ('box', {'sx': 0.065, 'sy': 0.03, 'sz': 0.08}), loc=(hp[0], hp[1] - 0.02, hp[2] + 0.08))
    # chicote (cabo na mão, tira caindo em curva)
    A(W('chicote'), 'grip', hb, ('cyl', {'r1': 0.024, 'r2': 0.028, 'h': 0.22, 'seg': 7}), loc=hp, rot=up)
    wp = []
    for i in range(14):
        t = i / 13
        wp.append((hp[0] + 0.06 * math.sin(t * 5.0), hp[1] - 0.2 - 0.35 * t, hp[2] + 0.14 - 0.75 * t * t + 0.12 * math.sin(t * 3.1)))
    A(W('chicote'), 'weapon', hb, ('tube', {'path': wp, 'radii': [0.022] + [0.022 - 0.014 * i / 12 for i in range(12)] + [0.006], 'seg': 5}))
    A(W('chicote'), 'gold', hb, ('sphere', {'seg': 6, 'rings': 4}), loc=(hp[0], hp[1] - 0.02, hp[2] - 0.08), scale=0.03)
    # arco (mão esquerda, vertical)
    hl = (0.322, -0.02, 0.585)
    pts = [(hl[0], hl[1] - 0.12 * math.cos(t * math.pi / 2) * 0 - 0.1 * (1 - t * t), hl[2] + t * 0.62) for t in [i / 6 - 1 for i in range(13)]]
    pts = [(hl[0], hl[1] - 0.16 * (1 - (t) ** 2), hl[2] + t * 0.62) for t in [i / 6 - 1 for i in range(13)]]
    A(W('arco'), 'weapon', 'hand.L', ('tube', {'path': pts, 'radii': [0.012] + [0.028] * 11 + [0.012], 'seg': 6}))
    A(W('arco'), 'string', 'hand.L', ('cyl', {'r1': 0.006, 'r2': 0.006, 'h': 1.24, 'seg': 4}), loc=(hl[0], hl[1] + 0.0, hl[2] - 0.62))
    # escudo (antebraço esquerdo)
    sh = [(-0.16, 0.18), (0.16, 0.18), (0.17, -0.02), (0.0, -0.22), (-0.17, -0.02)]
    for (pc, pts, dep, dy) in (('shield', sh, 0.05, 0), ('gold', [(-0.02, 0.15), (0.02, 0.15), (0.02, -0.18), (-0.02, -0.18)], 0.03, -0.03), ('gold', [(-0.13, 0.02), (0.13, 0.02), (0.13, -0.02), (-0.13, -0.02)], 0.03, -0.03)):
        A('shield', pc, 'fore.L', g_extrude(pts, dep), loc=(0.4 + dy * 0.3, -0.1 + dy, 0.68), rot=(0, 0, 0.55), scale=(1.1, 1, 1.15))


def anims(m):
    L, R = '.L', '.R'
    # parado (respiração)
    m.anim('idle', 48, {
        'chest': [(0, (0, 0, 0)), (24, (3, 0, 0)), (48, (0, 0, 0))],
        'head': [(0, (0, 0, 0)), (24, (-3, 0, 2)), (48, (0, 0, 0))],
        'arm.L': [(0, (0, 0, 6)), (24, (2, 0, 9)), (48, (0, 0, 6))],
        'arm.R': [(0, (0, 0, -6)), (24, (2, 0, -9)), (48, (0, 0, -6))],
        'fore.L': [(0, (-10, 0, 0)), (24, (-14, 0, 0)), (48, (-10, 0, 0))],
        'fore.R': [(0, (-10, 0, 0)), (24, (-14, 0, 0)), (48, (-10, 0, 0))],
        'root': [(0, (0, 0, 0), (0, 0, 0)), (24, (0, 0, 0), (0, 0, -0.012)), (48, (0, 0, 0), (0, 0, 0))],
        'cape': [(0, (4, 0, 0)), (24, (7, 0, 0)), (48, (4, 0, 0))],
    })
    # andar
    m.anim('walk', 16, {
        'leg.L': [(0, (-30, 0, 0)), (8, (28, 0, 0)), (16, (-30, 0, 0))],
        'leg.R': [(0, (28, 0, 0)), (8, (-30, 0, 0)), (16, (28, 0, 0))],
        'shin.L': [(0, (8, 0, 0)), (4, (4, 0, 0)), (8, (20, 0, 0)), (12, (55, 0, 0)), (16, (8, 0, 0))],
        'shin.R': [(0, (20, 0, 0)), (4, (55, 0, 0)), (8, (8, 0, 0)), (12, (4, 0, 0)), (16, (20, 0, 0))],
        'arm.L': [(0, (30, 0, 8)), (8, (-30, 0, 8)), (16, (30, 0, 8))],
        'arm.R': [(0, (-30, 0, -8)), (8, (30, 0, -8)), (16, (-30, 0, -8))],
        'fore.L': [(0, (-10, 0, 0)), (8, (-35, 0, 0)), (16, (-10, 0, 0))],
        'fore.R': [(0, (-35, 0, 0)), (8, (-10, 0, 0)), (16, (-35, 0, 0))],
        'chest': [(0, (5, 7, 0)), (8, (5, -7, 0)), (16, (5, 7, 0))],
        'head': [(0, (-3, -5, 0)), (8, (-3, 5, 0)), (16, (-3, -5, 0))],
        'root': [(0, (0, 0, 0), (0, 0, 0)), (4, (0, 0, 0), (0, 0, 0.06)), (8, (0, 0, 0), (0, 0, 0)), (12, (0, 0, 0), (0, 0, 0.06)), (16, (0, 0, 0), (0, 0, 0))],
        'cape': [(0, (18, 0, 0)), (4, (25, 0, 0)), (8, (18, 0, 0)), (12, (25, 0, 0)), (16, (18, 0, 0))],
    })
    # ataque corpo a corpo (golpe de cima para baixo)
    m.anim('attack', 12, {
        'arm.R': [(0, (0, 0, -8)), (3, (-165, 0, -25)), (6, (-35, 0, 15)), (12, (0, 0, -8))],
        'fore.R': [(0, (-10, 0, 0)), (3, (-45, 0, 0)), (6, (-5, 0, 0)), (12, (-10, 0, 0))],
        'hand.R': [(0, (0, 0, 0)), (3, (-20, 0, 0)), (6, (20, 0, 0)), (12, (0, 0, 0))],
        'arm.L': [(0, (0, 0, 6)), (3, (20, 0, 25)), (6, (-20, 0, 15)), (12, (0, 0, 6))],
        'chest': [(0, (0, 0, 0)), (3, (-8, -25, 0)), (6, (14, 22, 0)), (12, (0, 0, 0))],
        'leg.L': [(0, (0, 0, 0)), (4, (-25, 0, 0)), (9, (-25, 0, 0)), (12, (0, 0, 0))],
        'leg.R': [(0, (0, 0, 0)), (4, (18, 0, 0)), (9, (18, 0, 0)), (12, (0, 0, 0))],
        'shin.R': [(0, (0, 0, 0)), (4, (15, 0, 0)), (9, (15, 0, 0)), (12, (0, 0, 0))],
        'root': [(0, (0, 0, 0), (0, 0, 0)), (6, (0, 0, 0), (0, -0.12, -0.04)), (12, (0, 0, 0), (0, 0, 0))],
    }, loop=False)
    # tiro com arco
    m.anim('shoot', 14, {
        'arm.L': [(0, (0, 0, 6)), (3, (-88, 0, 0)), (11, (-88, 0, 0)), (14, (0, 0, 6))],
        'fore.L': [(0, (-10, 0, 0)), (3, (0, 0, 0)), (11, (0, 0, 0)), (14, (-10, 0, 0))],
        'hand.L': [(0, (0, 0, 0)), (3, (88, 0, 0)), (11, (88, 0, 0)), (14, (0, 0, 0))],
        'arm.R': [(0, (0, 0, -6)), (3, (-85, 0, 0)), (7, (-85, 20, -10)), (9, (-85, 20, -10)), (10, (-70, 0, -40)), (14, (0, 0, -6))],
        'fore.R': [(0, (-10, 0, 0)), (3, (-20, 0, 0)), (7, (-20, 0, 120)), (9, (-20, 0, 125)), (10, (-10, 0, 20)), (14, (-10, 0, 0))],
        'chest': [(0, (0, 0, 0)), (3, (0, 25, 0)), (11, (0, 25, 0)), (14, (0, 0, 0))],
        'head': [(0, (0, 0, 0)), (3, (0, -22, 0)), (11, (0, -22, 0)), (14, (0, 0, 0))],
    }, loop=False)
    # conjurar magia
    m.anim('cast', 16, {
        'arm.L': [(0, (0, 0, 6)), (5, (-130, 0, 25)), (9, (-130, 0, 25)), (11, (-80, 0, 10)), (16, (0, 0, 6))],
        'arm.R': [(0, (0, 0, -6)), (5, (-130, 0, -25)), (9, (-130, 0, -25)), (11, (-80, 0, -10)), (16, (0, 0, -6))],
        'fore.L': [(0, (-10, 0, 0)), (5, (-25, 0, 0)), (11, (-5, 0, 0)), (16, (-10, 0, 0))],
        'fore.R': [(0, (-10, 0, 0)), (5, (-25, 0, 0)), (11, (-5, 0, 0)), (16, (-10, 0, 0))],
        'chest': [(0, (0, 0, 0)), (5, (-10, 0, 0)), (9, (-10, 0, 0)), (11, (12, 0, 0)), (16, (0, 0, 0))],
        'head': [(0, (0, 0, 0)), (5, (-12, 0, 0)), (11, (5, 0, 0)), (16, (0, 0, 0))],
        'root': [(0, (0, 0, 0), (0, 0, 0)), (7, (0, 0, 0), (0, 0, 0.08)), (11, (0, 0, 0), (0, 0, 0)), (16, (0, 0, 0), (0, 0, 0))],
        'cape': [(0, (4, 0, 0)), (7, (20, 0, 0)), (11, (30, 0, 0)), (16, (4, 0, 0))],
    }, loop=False)
    # levar dano
    m.anim('hit', 8, {
        'chest': [(0, (0, 0, 0)), (2, (-18, 0, 0)), (8, (0, 0, 0))],
        'head': [(0, (0, 0, 0)), (2, (-12, 0, 0)), (8, (0, 0, 0))],
        'arm.L': [(0, (0, 0, 6)), (2, (-20, 0, 30)), (8, (0, 0, 6))],
        'arm.R': [(0, (0, 0, -6)), (2, (-20, 0, -30)), (8, (0, 0, -6))],
        'root': [(0, (0, 0, 0), (0, 0, 0)), (2, (0, 0, 0), (0, 0.08, 0)), (8, (0, 0, 0), (0, 0, 0))],
    }, loop=False)
    # morrer (cai de costas)
    m.anim('die', 20, {
        'root': [(0, (0, 0, 0), (0, 0, 0)), (6, (-20, 0, 0), (0, 0.1, 0.1)), (14, (-88, 0, 0), (0, 0.3, 0.14)), (17, (-82, 0, 0), (0, 0.3, 0.17)), (20, (-88, 0, 0), (0, 0.3, 0.14))],
        'arm.L': [(0, (0, 0, 6)), (14, (-40, 0, 70)), (20, (-30, 0, 75))],
        'arm.R': [(0, (0, 0, -6)), (14, (-40, 0, -70)), (20, (-30, 0, -75))],
        'leg.L': [(0, (0, 0, 0)), (14, (-15, 0, 10)), (20, (-10, 0, 12))],
        'leg.R': [(0, (0, 0, 0)), (14, (-25, 0, -8)), (20, (-20, 0, -10))],
        'shin.R': [(0, (0, 0, 0)), (14, (30, 0, 0)), (20, (25, 0, 0))],
        'head': [(0, (0, 0, 0)), (14, (10, 0, 20)), (20, (5, 0, 25))],
    }, loop=False)
    # sentar
    m.anim('sit', 8, {
        'root': [(0, (0, 0, 0), (0, 0, -0.36)), (8, (0, 0, 0), (0, 0, -0.36))],
        'leg.L': [(0, (-80, 0, 10)), (8, (-80, 0, 10))],
        'leg.R': [(0, (-80, 0, -10)), (8, (-80, 0, -10))],
        'shin.L': [(0, (35, 0, 0)), (8, (35, 0, 0))],
        'shin.R': [(0, (35, 0, 0)), (8, (35, 0, 0))],
        'arm.L': [(0, (-25, 0, 12)), (8, (-25, 0, 12))],
        'arm.R': [(0, (-25, 0, -12)), (8, (-25, 0, -12))],
        'fore.L': [(0, (-40, 0, 0)), (8, (-40, 0, 0))],
        'fore.R': [(0, (-40, 0, 0)), (8, (-40, 0, 0))],
        'chest': [(0, (6, 0, 0)), (8, (6, 0, 0))],
        'head': [(0, (-6, 0, 5)), (8, (-6, 0, 5))],
        'cape': [(0, (-5, 0, 0)), (8, (-5, 0, 0))],
    })
