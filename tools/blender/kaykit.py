# Converte modelos do KayKit Forest Nature Pack (Kay Lousberg, CC0) para o formato do jogo.
# A textura do pacote é uma paleta: cada face aponta para uma cor. Aqui cada face vira um "papel de cor"
# do jogo (leaf/leaf2/leaf3, wood/wood2, rock/rock2), assim cada região recolore os modelos como faz com os nossos.
import os, colorsys
from PIL import Image
from eam import Model
from props import ROLES

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'kaykit_forest')
_tex = None


def tex():
    global _tex
    if _tex is None: _tex = Image.open(os.path.join(DIR, 'forest_texture.png')).convert('RGB')
    return _tex


def sample(u, v):
    t = tex(); w, h = t.size
    x = min(w - 1, max(0, int((u % 1.0) * w))); y = min(h - 1, max(0, int((1 - (v % 1.0)) * h)))
    return t.getpixel((x, y))


def classify(rgb):
    r, g, b = [c / 255 for c in rgb]
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    if ss < 0.18: return 'rock' if ll > 0.5 else 'rock2'            # cinza
    deg = hh * 360
    if 60 < deg < 170: return 'leaf2' if ll > 0.5 else 'leaf' if ll > 0.36 else 'leaf3'   # verde
    return 'wood' if ll > 0.38 else 'wood2'                         # laranja/marrom


def read_obj(name):
    V, T, faces = [], [], []
    for line in open(os.path.join(DIR, name + '.obj')):
        sp = line.split()
        if not sp: continue
        if sp[0] == 'v': x, y, z = map(float, sp[1:4]); V.append((x, -z, y))   # y-up (OBJ) -> z-up (Blender)
        elif sp[0] == 'vt': T.append(tuple(map(float, sp[1:3])))
        elif sp[0] == 'f':
            vi, ti = [], []
            for c in sp[1:]:
                k = c.split('/'); vi.append(int(k[0]) - 1); ti.append(int(k[1]) - 1 if len(k) > 1 and k[1] else None)
            faces.append((vi, ti))
    return V, T, faces


# nome no jogo, arquivo, altura final, largura máxima, faces lisas?
KK = [
    ('kk_tree1a', 'Tree_1_A', 3.5, 3.2), ('kk_tree1b', 'Tree_1_B', 4.0, 3.4),
    ('kk_tree2a', 'Tree_2_A', 3.7, 2.6), ('kk_tree2b', 'Tree_2_B', 4.3, 3.0), ('kk_tree2c', 'Tree_2_C', 4.8, 3.4),
    ('kk_tree3a', 'Tree_3_A', 3.0, 3.0), ('kk_tree3b', 'Tree_3_B', 3.6, 3.4),
    ('kk_tree4a', 'Tree_4_A', 4.2, 2.0), ('kk_tree4b', 'Tree_4_B', 5.0, 2.2),
    ('kk_bare1a', 'Tree_Bare_1_A', 2.6, 1.6), ('kk_bare1b', 'Tree_Bare_1_B', 3.0, 2.0),
    ('kk_bare2a', 'Tree_Bare_2_A', 3.2, 1.4), ('kk_bare2b', 'Tree_Bare_2_B', 4.0, 1.6),
    ('kk_bush1', 'Bush_1_C', 0.8, 1.3), ('kk_bush2', 'Bush_2_B', 0.85, 1.0), ('kk_bush3', 'Bush_3_B', 0.75, 1.6),
    ('kk_bush4', 'Bush_4_B', 0.75, 1.1), ('kk_bush5', 'Bush_4_D', 0.75, 1.7),
    ('kk_rock1', 'Rock_1_D', 0.9, 0.9), ('kk_rock2', 'Rock_1_G', 1.3, 1.3), ('kk_rock3', 'Rock_2_C', 1.0, 1.0),
    ('kk_rock4', 'Rock_2_D', 1.3, 1.3), ('kk_rock5', 'Rock_3_E', 1.1, 1.1), ('kk_rock6', 'Rock_3_G', 1.5, 1.5),
]


def build(name, file, height, maxw):
    V, T, faces = read_obj(file)
    z1 = max(v[2] for v in V)   # o zero do pacote já é o chão (raízes e pedras ficam um pouco enterradas)
    w = max(max(v[0] for v in V) - min(v[0] for v in V), max(v[1] for v in V) - min(v[1] for v in V))
    k = min(height / z1, maxw / w)
    m = Model(name, ROLES); m.bone('root', None, (0, 0, 0))
    Vs = [(x * k, y * k, z * k) for (x, y, z) in V]
    groups = {}
    for vi, ti in faces:
        cols = [sample(*T[t]) for t in ti if t is not None and t < len(T)]
        rgb = tuple(sum(c[i] for c in cols) // max(1, len(cols)) for i in range(3)) if cols else (128, 128, 128)
        groups.setdefault(classify(rgb), []).append(vi)
    for role, fl in groups.items():
        used = sorted({i for f in fl for i in f}); remap = {o: n for n, o in enumerate(used)}
        geo = ([Vs[i] for i in used], [tuple(remap[i] for i in f) for f in fl])
        m.add('body', role, 'root', geo, smooth=not role.startswith('rock'))
    return m


def all_kaykit():
    out = []
    for name, file, h, w in KK:
        out.append((name, lambda name=name, file=file, h=h, w=w: build(name, file, h, w)))
    return out
