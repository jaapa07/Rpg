#!/usr/bin/env python3
"""Coloca um personagem pronto (.glb com textura, sem esqueleto) no esqueleto do jogo.

uso: python3 tools/prontos/prontos.py <heroi> <modelo.glb> [pasta-de-conferencia]
Gera src/36-pronto-<heroi>.js. Passos: vira o modelo de frente, tira arma/bainha/sobras, calcula os pesos (Blender),
leva o corpo para a pose de repouso do jogo e grava malha + texturas compactadas. Os pontos do corpo de cada modelo ficam em CONF.
"""
import sys, json, struct, io, base64, gzip, re, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
CONF = {
  'via': dict(eixo='x', giro=25, centro=(.06, 0), esc=1.93, dy=.0, torso=(.008, .02),
    j={'arm.L': (.105, .765, -.015), 'fore.L': (.162, .61, -.022), 'hand.L': (.168, .49, -.035), 'arm.R': (-.080, .765, 0), 'fore.R': (-.125, .61, 0), 'hand.R': (-.155, .49, .010),
       'leg.L': (.055, .49, 0), 'shin.L': (.095, .29, -.022), 'pe.L': (.113, .08, -.077), 'leg.R': (-.048, .49, .020), 'shin.R': (-.100, .29, .020), 'pe.R': (-.150, .08, .033)},
    cabeca=9, pe={'L': -14, 'R': 38}),
  'cav': dict(eixo='z', giro=0, centro=(0, 0), esc=1.93, dy=.0, torso=(-.020, .03),
    j={'arm.L': (.078, .775, .035), 'fore.L': (.130, .652, .037), 'hand.L': (.150, .51, .05), 'arm.R': (-.115, .775, 0), 'fore.R': (-.145, .64, -.01), 'hand.R': (-.160, .50, 0),
       'leg.L': (.020, .49, .035), 'shin.L': (.115, .30, .03), 'pe.L': (.165, .09, 0), 'leg.R': (-.075, .49, .035), 'shin.R': (-.075, .29, .035), 'pe.R': (-.075, .09, -.005)},
    cabeca=7, pe={'L': -30, 'R': 18}),
  'mag': dict(eixo='z', giro=0, centro=(0, 0), esc=1.92, dy=.0, torso=(-.003, .045), murcha=(.82, .72), espelha='R', fosco=165, metal=.35,
    j={'arm.L': (.070, .765, .02), 'fore.L': (.110, .65, .02), 'hand.L': (.135, .535, .055), 'arm.R': (-.070, .765, .02), 'fore.R': (-.125, .665, .015), 'hand.R': (-.137, .735, .09),
       'leg.L': (.030, .49, .04), 'shin.L': (-.010, .27, -.05), 'pe.L': (-.040, .08, -.12), 'leg.R': (-.035, .49, .07), 'shin.R': (0, .25, .10), 'pe.R': (.055, .08, .135)},
    cabeca=6, pe={'L': 0, 'R': -12}),
  'gua': dict(eixo='z', giro=0, centro=(0, 0), esc=1.93, dy=.0, torso=(-.014, .025), murcha=(.86, .9), punho=.052, espelha='L',
    j={'arm.L': (.082, .775, 0), 'fore.L': (.110, .66, -.008), 'hand.L': (.145, .515, .008), 'arm.R': (-.108, .775, .015), 'fore.R': (-.148, .667, .035), 'hand.R': (-.232, .640, .122),
       'leg.L': (.035, .49, .025), 'shin.L': (.060, .32, .0), 'pe.L': (.085, .09, -.035), 'leg.R': (-.065, .49, .035), 'shin.R': (-.100, .32, .065), 'pe.R': (-.165, .09, .055)},
    cabeca=5, pe={'L': -27, 'R': 28}),
  'arq': dict(eixo='z', giro=0, centro=(0, 0), esc=1.93, dy=.0, torso=(-.075, .02), murcha=(.85, .8),
    j={'arm.L': (-.005, .775, -.02), 'fore.L': (.038, .64, -.028), 'hand.L': (.068, .515, -.010), 'arm.R': (-.145, .775, 0), 'fore.R': (-.178, .635, 0), 'hand.R': (-.195, .50, .035),
       'leg.L': (-.040, .49, 0), 'shin.L': (-.035, .31, -.08), 'pe.L': (-.045, .09, -.13), 'leg.R': (-.110, .49, .055), 'shin.R': (-.095, .32, .10), 'pe.R': (-.095, .09, .155)},
    cabeca=4, fosco=130, pe={'L': 0, 'R': 0}),
}

def ler(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); B = f[28 + n:]
    def acc(i):
        a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0); c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(B, {5126: '<f4', 5123: '<u2', 5125: '<u4'}[a['componentType']], a['count'] * c, o).reshape(-1, c)
    p = j['meshes'][0]['primitives'][0]; A = p['attributes']; m = j['materials'][p['material']]
    def img(t): i = j['images'][j['textures'][t['index']]['source']]; bv = j['bufferViews'][i['bufferView']]; o = bv.get('byteOffset', 0); return Image.open(io.BytesIO(B[o:o + bv['byteLength']])).convert('RGB')
    q = m['pbrMetallicRoughness']
    return acc(A['POSITION']).astype(float), acc(A['NORMAL']).astype(float), acc(A['TEXCOORD_0']).astype(float), acc(p['indices']).reshape(-1, 3).astype(int), img(q['baseColorTexture']), img(m['normalTexture']), img(q['metallicRoughnessTexture'])

def s1(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def girar(P, g): a = np.radians(g); return np.stack([P[:, 0] * np.cos(a) + P[:, 2] * np.sin(a), P[:, 1], -P[:, 0] * np.sin(a) + P[:, 2] * np.cos(a)], 1)
def alinhar(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)

def limpar_via(c, C):
    """triângulos a tirar (espada, bainha, trancinha) e os da capa; c = centros, C = cores 0-255"""
    x, y, z = c.T; r, g, b = C.T; azul = (b > r + 6) & (b >= g + 6)
    G, T = np.array((-.150, .465, .045)), np.array((-.252, .205, .325)); u = (T - G) / np.linalg.norm(T - G); t = (c - G) @ u; d = np.linalg.norm(c - G - t[:, None] * u, axis=1)
    pele = (r > 190) & (r > b + 45); ouro = (r > g + 12) & (g > b + 25)
    esp = (t > .005) & (d < .055) & ~pele & (x < -.135) & (z > .035)
    marrom = r > b + 22
    bai = ~azul & (x < -.045) & (x > -.21) & (y < .57) & (z < -.043) | marrom & ~pele & (x < -.045) & (y > .27) & (y < .47) & (z < .0) & (x > -.16) | marrom & ~pele & (x < -.04) & (x > -.118) & (y > .43) & (y < .575) & (z < -.022)
    tra = ~azul & (x > .078) & (y > .765) & (y < .91) & (z < .03) | ~azul & ~pele & (x > .058) & (y > .79) & (y < .872) & (z < .035) | ~azul & (np.max(C, 1) < 125) & (abs(r - b) < 26) & (z < -.045) & (x > .10) & (y > .69) & (y <= .765)
    capa = azul | (z < -.045) & (y > .2) & (y < .74) & (abs(r - b) < 40) & (np.min(C, 1) > 95) | (x > .172) & (y < .74) & (y > .2) & (abs(r - b) < 45) & (r < 215)
    lasca = (y < .020) & ((x < 0) & (z < -.004) | (x > 0) & (z < -.108))   # restos da sombra do chão atrás do calcanhar
    return dict(fora=esp | bai | tra | lasca, capa=capa)

def seg_(c, a, b): a, b = np.array(a), np.array(b); u = (b - a) / np.linalg.norm(b - a); t = (c - a) @ u; return t, np.linalg.norm(c - a - t[:, None] * u, axis=1), np.linalg.norm(b - a)
def perna(c, K, l): r = [seg_(c, K['j'][p + l], K['j'][q + l]) for p, q in (('leg.', 'shin.'), ('shin.', 'pe.'))]; return np.minimum(r[0][1], r[1][1])

def limpar_cav(c, C):
    x, y, z = c.T; r, g, b = C.T
    t, d, _ = seg_(c, (-.155, .445, .035), (-.145, .03, .15)); esp = (t > 0) & (d < .05) & (x < -.118) | (t > -.02) & (t < .05) & (d < .065) & (r > g + 15) & (r > 85) & (z > .02) & (x < -.095)
    placa = (x < -.18) & (y < .53) & (y > .2) & (z < -.03) | (x < -.12) & (y < .53) & (y > .3) & (z < -.0) & (C.min(1) > 88)
    n = .78 * x + .63 * z; _, da, _ = seg_(c, (.137, .655, .037), (.155, .50, .05)); esc = (n > .155) & (x > .07) & (y > .43) & (y < .72) & ~((da < .043) & (n < .172))
    chapa = (x > .05) & (y > .53) & (y < .63) & (z < .01) & (abs(r - b) < 40) & (C.min(1) > 60)
    verm = (r > 100) & (r > 2.2 * g); capa = verm & (y < .62) & (z < -.035) | verm & (y < .43) & ~((x > .03) & (z > .0) & (y > .29)) | (r > 100) & (x < -.125) & (y < .22) & (z < .06) & (y > .12) | verm & (x > .105) & (y < .55) & (z < .0)
    gola = (y > .775) & (y < .888) & (C.min(1) > 95) & (abs(r - b) < 45)
    return dict(fora=esp | placa | esc | chapa, capa=capa, gola=gola)

def limpar_mag(c, C):
    x, y, z = c.T; r, g, b = C.T; K = CONF['mag']; pele = (r > 180) & (r > b + 40) & (g > 110)
    t, d, L = seg_(c, (-.137, .75, .10), (-.105, .58, .088)); caj = (x < -.10) & (y > .776) & (z > .05) & ~pele | (x < -.10) & (y > .80) & (z > .05) | (x < -.070) & (y > .87) & (y < .94) & (z > .045) | (t > .015) & (t < L) & (d < .02) & ~pele
    cab = (r > 75) & (r > 1.9 * b) & (r > 1.7 * g) & (y > .68) & (z < .09) & ~pele & ((y > .83) | (z < 0)) | (y > .69) & (z < -.075) & (z < -.03 - (.86 - y) * .5) | (y > .87) & (z < .05)
    lr, ll = np.where(y < .6, perna(c, K, 'R'), 9), perna(c, K, 'L')
    capa = (z < np.where(x > .08, np.maximum(-.180, -.015 - (.75 - y) * .36), -.015 - (.75 - y) * .36)) & (y < .78) & (y > .04) & ~cab & (ll > .05)
    saia = (y < .585) & (y > .06) & ~capa & (lr > .055) & (ll > .05) & ~((x > .105) & (y > .47) & (z > .02) & (z < .09))
    return dict(fora=caj, capa=capa, saia=saia, cab=cab, pintar=[((y > .738) & (y < .812) & (abs(x) < .062) & (z > .045) & (b < r * 1.15) & (g > 45), (82, 44, 128)), ((y > .30) & (y < .575) & (abs(x) < .10) & ~saia & ~capa | pele & (y > .36) & (y < .57) & (abs(x) < .10), (58, 28, 32))])

def limpar_gua(c, C):
    x, y, z = c.T; r, g, b = C.T; K = CONF['gua']
    _, d, _ = seg_(c, (-.262, 1, .145), (-.270, .03, .132)); lanca = (d < .045) & ((y > .668) | (y < .600)) & (x < -.20)
    verm = (r > 70) & (g < r * .42) & (b < r * .5); _, db, _ = seg_(c, K['j']['fore.L'], (.152, .47, .012)); entulho = (x > .10) & (y > .37) & (y < .61) & (z < .0) & (db > .035) & ~((r > 90) & (g < r * .2)) & ((b > 40) | (g > 45))
    cab = verm & (y > .64) & ((z < -.045 - (.78 - y) * .35) | (y > .80) & (z < -.01) | (y > .915)) | (y > .96)
    faixa = (abs(x + .012) < .055) & (z > .07) & (y > .27) & (y < .60)
    lr, ll = perna(c, K, 'R'), perna(c, K, 'L')
    capa = verm & (y < .80) & ~cab & ~faixa & ((z < -.03) | (y < .60) & (z < .0) | (x < -.165) & (y < .45) & (y > .13) | (x > .135) & (y < .45)) | (y < .33) & (x > .145) & (y > .10) & (ll > .05) | (x < -.185) & (y < .43) & (y > .14) & (lr > .05)
    saia = ~capa & (faixa | (y > .40) & (y < .60) & (np.minimum(lr, ll) > .052) & (db > .045) & (x < .125))
    return dict(fora=lanca | entulho, capa=capa, saia=saia, cab=cab, pintar=[((y > .755) & (y < .826) & (abs(x + .014) < .05) & (z > .03) & (r > 110) & (r < 215) & (g > r * .33) & (g < r * .66) & (b < r * .62), (112, 22, 32))])

def limpar_arq(c, C):
    x, y, z = c.T; r, g, b = C.T; K = CONF['arq']; pele = (r > 185) & (b > 100) & (r > b + 25); verde = (g > r * 1.08) & (g > b * 1.2); loiro = (r > 175) & (g > 115) & (b < g * .72)
    pts = [(.100, .695, .078), (.113, .61, .062), (.092, .55, .045), (.074, .48, .02), (.050, .385, -.004)]; d = np.min([seg_dist(c, p, q) for p, q in zip(pts, pts[1:])], axis=0); _, db, _ = seg_(c, K['j']['fore.L'], (.080, .455, 0)); arco = (d < .034) & ~pele & (x > .03) & (y < .72) & ~verde & ((db > .034) | (z > .035) | (y < .50) & (db > .024) & (r > b * 1.7)) & ~(loiro & (y > .67))
    capa = verde & (y < .67) & ((z < -.055 - (.66 - y) * .45) | (x > .045) & (z < -.045) | (y < .42)) | (y < .40) & (x > .03)
    lr, ll = perna(c, K, 'R'), perna(c, K, 'L'); capa |= (y < .56) & (y > .1) & (z < -.105 - (.56 - y) * .15) & (ll > .06); da = np.minimum(seg_(c, K['j']['fore.L'], (.08, .455, 0))[1], seg_(c, K['j']['fore.R'], (-.198, .45, .05))[1])
    saia = ~capa & ~pele & verde & (y < .59) & (y > .43) & (da > .036)
    aljava = (z < -.05) & (y > .64) & ~verde & ~loiro & (r < 170) & ((x < -.10) | (z < -.075)) | (x < -.150) & (y > .79) & (z < -.02) & ~verde
    return dict(fora=arco, capa=capa, saia=saia, gola=aljava | loiro & (y < .835) & (y > .64) | verde & (y > .80) & (y < .88) & (z < .06), pintar=[(pele & (y > .725) & (y < .828) & (abs(x + .07) < .062) & (z > .025), (70, 92, 46))])

def seg_dist(c, a, b): a, b = np.array(a), np.array(b); t = np.clip((c - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(c - a - t[:, None] * (b - a), axis=1)

def main():
    nome, arq = sys.argv[1:3]; K = CONF[nome]; P, N, UV, I, cor, nor, mr = ler(arq)
    g = lambda V: girar((np.stack([-V[:, 2], V[:, 1], V[:, 0]], 1) if K['eixo'] == 'x' else V) - np.array((K['centro'][0] if V is P else 0, 0, 0)), K['giro'])
    P, N = g(P), g(N); tx = np.asarray(cor); S = tx.shape[0] - 1
    am = np.zeros((len(I), 3)); pesos = [(1 / 3, 1 / 3, 1 / 3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6)]
    for w in pesos: q = (UV[I] * np.array(w)[None, :, None]).sum(1); am += tx[np.clip((q[:, 1] * S).astype(int), 0, S), np.clip((q[:, 0] * S).astype(int), 0, S)] / len(pesos)
    L_ = globals()['limpar_' + nome](P[I].mean(1), am); nada = np.zeros(len(I), bool); fora, capa = L_['fora'], L_['capa']; saia, cab, gola = (L_.get(q, nada) for q in ('saia', 'cab', 'gola'))
    # pontas soltas: some pedacinho desconectado depois da limpeza
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    k, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel()
    def ilhas(sel):
        F = inv[I[sel]]; e = np.concatenate([F[:, :2], F[:, 1:]]); _, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(k),) * 2), directed=False); q = l[F[:, 0]]; n = np.bincount(q); return q, n
    ok = ~fora; q, n = ilhas(ok); idx = np.where(ok)[0]; ok[idx[n[q] < 120]] = False; print('triângulos', len(I), '->', ok.sum())
    # triângulos claros cercados de capa por todos os lados também são capa
    claro = (nome == 'via') & (am.min(1) > 90) & ~((am[:, 0] > 190) & (am[:, 0] > am[:, 2] + 45))
    for _ in range(4):
        t = np.zeros(len(k)); u = np.zeros(len(k)); np.add.at(t, inv[I[ok]].ravel(), 1); np.add.at(u, inv[I[ok]].ravel(), np.repeat(capa[ok], 3).astype(float))
        fr = (u / np.maximum(t, 1))[inv[I]]; capa = capa | ok & claro & (fr.min(1) > .2) & (fr.mean(1) > .5)
    # manchas que o gerador deixou no forro da capa: pinta na cor da capa
    if nome == 'via':
        luz = am @ (.3, .6, .1); mancha = ok & capa & ~(am[:, 2] > am[:, 0] + 9); base = np.median(am[ok & capa & (am[:, 2] > am[:, 0] + 12)], axis=0); M = Image.new('L', cor.size, 0); D = ImageDraw.Draw(M)
        for t in I[ok & capa]: D.polygon([tuple(UV[i] * S) for i in t], fill=255, outline=255)
        a = np.asarray(cor).astype(float); ruim = (a[..., 2] - a[..., 0] < 9) & (a.max(-1) > 75) | (a @ np.array((.3, .6, .1)) > 125); M = Image.fromarray(((np.asarray(M) > 0) & ruim).astype(np.uint8) * 255); m = np.asarray(M.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5)))[..., None] / 255; l = (a @ np.array((.3, .6, .1)))[..., None]; a = a * (1 - m) + m * base * np.clip(l / max(1, luz[mancha].mean()) if mancha.any() else 1, .7, 1.25); cor = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    # decote e coxa cobertos: troca a pele dessas áreas por tecido, guardando o sombreado
    for sel, c_ in L_.get('pintar', []):
        M = Image.new('L', cor.size, 0); D = ImageDraw.Draw(M)
        for t in I[sel & ok]: D.polygon([tuple(UV[i] * S) for i in t], fill=255, outline=255)
        a = np.asarray(cor).astype(float); claro_ = (a[..., 0] > 95) & (a[..., 0] > a[..., 2] + 12) & (a[..., 1] > 50); m = np.asarray(Image.fromarray(((np.asarray(M) > 0) & claro_).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)))[..., None] / 255
        l = (a @ np.array((.3, .6, .1)))[..., None]; md = l[(m > .5)].mean() if (m > .5).any() else 1; cor = Image.fromarray((a * (1 - m) + m * np.array(c_) * ((l / md).clip(.3, 2) ** .35)).clip(0, 255).astype(np.uint8))
    I, capa, saia, cab, gola = I[ok], capa[ok], saia[ok], cab[ok], gola[ok]; vs = np.unique(I); mp = -np.ones(len(P), int); mp[vs] = range(len(vs)); I = mp[I]; P, N, UV = P[vs], N[vs], UV[vs]; k, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel()
    vn = np.zeros(len(k)); np.add.at(vn, inv[I].ravel(), 1)
    def vert(sel): v = np.zeros(len(k)); np.add.at(v, inv[I].ravel(), np.repeat(sel, 3)); return v / vn > .5
    vcapa, vsaia, vcab, vgola = (vert(q) for q in (capa, saia, cab, gola)); vsolto = vcapa | vsaia | vcab
    if 'murcha' in K:   # roupa e cabelo ao vento: menos volume para trás e para os lados
        k = k.copy(); v = vsolto & (k[:, 2] < 0); k[v, 2] *= K['murcha'][1]; v = vsaia | vcapa; k[v, 0] = K['torso'][0] + (k[v, 0] - K['torso'][0]) * (1 - (1 - K['murcha'][0]) * s1(.62, .35, k[v, 1])); P = k[inv]
    # esqueleto do jogo
    s = open(os.path.join(RAIZ, 'src/22-modeldata.js')).read(); h = json.loads(gzip.decompress(base64.b64decode(re.search(r"MODEL_GZ = '([^']+)'", s)[1])))['hero']; ossos = [b[0] for b in h['bones']]; W = []
    for b in h['bones']: W.append(np.array(b[2:5]) + (W[b[1]] if b[1] >= 0 else 0))
    W = dict(zip(ossos, W)); J = {a: np.array(b) for a, b in K['j'].items()}; e = K['esc']; to = lambda q: (q - np.array((K['torso'][0], 0, K['torso'][1]))) * e + np.array((0, K['dy'], 0))
    # pesos: Blender (calor) no corpo sem a capa
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    Bl = lambda q: (q[0], -q[2], q[1])
    corpo = np.where(~vsolto[inv[I]].all(1))[0]; F = inv[I[corpo]]; u2 = np.unique(F); m2 = -np.ones(len(k), int); m2[u2] = range(len(u2)); F = [f for f in m2[F].tolist() if len(set(f)) == 3]
    me = bpy.data.meshes.new('m'); me.from_pydata([Bl(k[i] * 10) for i in u2], [], F); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob)
    ar = bpy.data.objects.new('a', bpy.data.armatures.new('a')); bpy.context.collection.objects.link(ar); bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode='EDIT')
    c0 = K['torso'][0]; seg = {'hips': ((c0, .60, .02), (c0, .50, .02)), 'chest': ((c0, .62, .02), (c0, .80, .01)), 'head': ((c0, .845, .01), (c0, .97, .02))}
    for l in 'LR':
        seg['arm.' + l] = (J['arm.' + l], J['fore.' + l]); seg['fore.' + l] = (J['fore.' + l], J['hand.' + l]); seg['hand.' + l] = (J['hand.' + l], J['hand.' + l] + (J['hand.' + l] - J['fore.' + l]) * .45); seg['leg.' + l] = (J['leg.' + l], J['shin.' + l]); seg['shin.' + l] = (J['shin.' + l], J['pe.' + l]); seg['pe.' + l] = (J['pe.' + l], J['pe.' + l] + np.array((.03 if l == 'L' else -.05, -.05, .05)))
    for b, (p, q) in seg.items(): x = ar.data.edit_bones.new(b); x.head = Bl(np.array(p) * 10); x.tail = Bl(np.array(q) * 10)
    bpy.ops.object.mode_set(mode='OBJECT'); ob.select_set(True); ar.select_set(True); bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    nb = list(seg); w0 = np.zeros((len(k), len(nb))); gi = {g.index: nb.index(g.name) for g in ob.vertex_groups if g.name in nb}
    for v in ob.data.vertices:
        for q in v.groups: w0[u2[v.index], gi[q.group]] = q.weight
    # sem peso (falha do calor): copia do vizinho mais próximo que tem
    from scipy.spatial import cKDTree
    tem = w0.sum(1) > .01; falta = ~tem & ~vsolto; print('sem peso:', falta.sum(), 'de', (~vsolto).sum()); base_ok = tem & ~vsolto
    if falta.any(): w0[falta] = w0[np.where(base_ok)[0][cKDTree(k[base_ok]).query(k[falta])[1]]]
    x, y, z = k.T; ix = nb.index
    for l, sg in (('L', 1), ('R', -1)):   # cada lado só obedece aos ossos do seu lado; cabeça não puxa braço
        o = 'R' if l == 'L' else 'L'; lado = sg * (x - c0) > .02
        for b in ('arm.', 'fore.', 'hand.', 'leg.', 'shin.', 'pe.'): w0[lado & ((y > .58) | (K['j']['shin.L'][0] > K['j']['shin.R'][0] + .05)), ix(b + o)] = 0
    if nome != 'via':   # mão e antebraço não se misturam com a roupa encostada neles
        for l in 'LR':
            o_ = J['hand.' + l] + (J['hand.' + l] - J['fore.' + l]) * .4; d_ = np.minimum(seg_(k, J['fore.' + l], o_)[1], 9); t_, _, L_o = seg_(k, J['fore.' + l], o_); g_ = K.get('punho', .036); per = (t_ > (.015 if g_ < .04 else -.015)) & (t_ < L_o + .02) & (d_ < g_); lon = (d_ > g_ + .019) | (t_ > L_o + .03) | (t_ < -.03 - (g_ - .036))
            w0[np.ix_(lon, [ix('fore.' + l), ix('hand.' + l)])] = 0; w0[np.ix_(per, [ix(b) for b in ('hips', 'chest', 'leg.L', 'leg.R', 'shin.L', 'shin.R')])] = 0; nu = per & (w0.sum(1) < .05); w0[nu, ix('fore.' + l)] = 1
            if g_ > .04: q = per & (t_ > .02); w0[q, ix('arm.' + l)] = 0; nu = per & (w0.sum(1) < .05); w0[nu, ix('fore.' + l)] = 1
        nu = (w0.sum(1) < .02) & ~vsolto; w0[nu, ix('hips')] = (y[nu] < .62); w0[nu, ix('chest')] = (y[nu] >= .62)
    w0[y < .80, ix('head')] = 0; hd = s1(.835, .865, y) * ~vcapa * ~vgola; w0[vgola, :] = 0; w0[vgola, ix('chest')] = 1; w0 *= (1 - hd)[:, None]; w0[:, ix('head')] += hd
    # capa e capuz: presos ao peito, com a parte de baixo no osso da capa
    bones = nb + ['cape']; w = np.hstack([w0, np.zeros((len(k), 1))]); cq = s1(.78, .60, y); w[vcapa] = 0; w[vcapa, bones.index('cape')] = cq[vcapa]; w[vcapa, bones.index('chest')] = 1 - cq[vcapa]
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    # saia no quadril, cabelo comprido na cabeça (as pontas seguem as costas); 'wu' desfaz a pose, 'w' anima
    w[vsaia] = 0; w[vsaia, ix('hips')] = 1; w[vcab] = 0; w[vcab, ix('head')] = 1
    # suaviza a passagem entre vizinhos
    E = np.concatenate([inv[I][:, [0, 1]], inv[I][:, [1, 2]], inv[I][:, [2, 0]]]); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(k),) * 2).tocsr(); A.data[:] = 1; gr = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(2): n_ = (A @ w) / gr[:, None]; w = np.where(vcapa[:, None], w, .5 * w + .5 * n_)
    wu = w.copy(); q = .75 * s1(.57, .25, y) * vsaia; e_ = s1(-.07, .07, x - c0); w *= 1 - q[:, None]; w[:, ix('leg.L')] += q * e_; w[:, ix('leg.R')] += q * (1 - e_)
    q = .6 * s1(.85, .74, y) * vcab; w *= 1 - q[:, None]; w[:, ix('chest')] += q
    # leva cada parte para a pose de repouso do jogo
    T = {}; I3 = np.eye(3); t0 = to(np.zeros(3))
    for b in ('hips', 'chest', 'head', 'cape'): T[b] = (I3 * e, t0)
    ca = np.radians(-K['cabeca']); Rx = np.array([[1, 0, 0], [0, np.cos(ca), -np.sin(ca)], [0, np.sin(ca), np.cos(ca)]]); pv = np.array((K['torso'][0], .845, .0)); T['head'] = (Rx * e, to(pv) - Rx @ pv * e)   # ergue o queixo
    alvo = dict(W)
    for l, sg in (('L', 1), ('R', -1)): alvo['pe.' + l] = np.array((sg * .118, .08 * e, -.01))
    def segm(a, b): d, D_ = J[b] - J[a], alvo[b] - alvo[a]; u = d / np.linalg.norm(d); est = np.linalg.norm(D_) / (np.linalg.norm(d) * e); M = alinhar(d, D_) @ (I3 + (est - 1) * np.outer(u, u)) * e; return M, alvo[a] - M @ J[a]
    for l in 'LR':
        T['arm.' + l] = segm('arm.' + l, 'fore.' + l); T['fore.' + l] = segm('fore.' + l, 'hand.' + l); M = alinhar(J['hand.' + l] - J['fore.' + l], alvo['hand.' + l] - alvo['fore.' + l]) * e; T['hand.' + l] = (M, alvo['hand.' + l] - M @ J['hand.' + l])
        T['leg.' + l] = segm('leg.' + l, 'shin.' + l); T['shin.' + l] = segm('shin.' + l, 'pe.' + l); M = girar(I3, K['pe'][l]).T * e; T['pe.' + l] = (M, alvo['pe.' + l] - M @ J['pe.' + l])
    Ms = np.stack([T[b][0] for b in bones]); ts = np.stack([T[b][1] for b in bones]); wv = w[inv]; M = np.einsum('ij,jkl->ikl', wu[inv], Ms); Q = np.einsum('ikl,il->ik', M, P) + wu[inv] @ ts
    Nn = np.einsum('ikl,il->ik', np.linalg.inv(M).transpose(0, 2, 1), N); Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9); Q[:, 1] -= max(0, Q[:, 1].min()) if Q[:, 1].min() > 0 else Q[:, 1].min(); print('altura', Q[:, 1].max().round(3), 'x', Q[:, 0].min().round(3), Q[:, 0].max().round(3))
    # partes que vieram coladas (mão na roupa, bota na saia) viram uma pele esticada ao desfazer a pose: solta
    if nome != 'via':
        ar_ = lambda V: np.linalg.norm(V[I] - V[I[:, [1, 2, 0]]], axis=2); d0, d1 = ar_(P) * e, ar_(Q); est = ((d1 / np.maximum(d0, .004) > 2.3) & (d1 > .05)).any(1); print('membranas soltas:', est.sum(), Q[I[est]].mean(1).round(2)[:30].tolist()); I = I[~est]
        a_ = wv[:, [ix(b) for b in ('fore.L', 'fore.R', 'hand.L', 'hand.R')]].sum(1)[I]; b_ = wv[:, [bones.index(b) for b in ('hips', 'leg.L', 'leg.R', 'cape')]].sum(1)[I]; col = (a_.max(1) > .55) & (b_.max(1) > .55); print('coladas no braço:', col.sum()); I = I[~col]
        q = np.asarray(mr).copy(); q[..., 1] = np.maximum(q[..., 1], K.get('fosco', 90)); q[..., 2] = (q[..., 2] * K.get('metal', 1)).astype(np.uint8); mr = Image.fromarray(q)
    if nome != 'via':
        gr_ = lambda *q: wv[:, [bones.index(b) for b in q]].sum(1)[I].max(1); pe_, cp_, qd = gr_('shin.L', 'shin.R', 'pe.L', 'pe.R'), gr_('cape'), gr_('hips'); baixo = Q[I][:, :, 1].mean(1) < 1.05
        sv = vsaia[inv][I]; cv = vcapa[inv][I]; ponte = baixo & (sv.any(1) & cv.any(1) if vsaia.any() else False) | (pe_ > .5) & ((cp_ > .45) | (qd > .45)); a_ = .7; Rc = np.array([[1, 0, 0], [0, np.cos(a_), -np.sin(a_)], [0, np.sin(a_), np.cos(a_)]]); pc = np.array((0, 1.55, -.11)); Q2 = Q + wv[:, [bones.index('cape')]] * ((Q - pc) @ Rc.T + pc - Q)
        ponte |= (Q[I][:, :, 1].mean(1) < 1.0) & (ar_(Q2) / np.maximum(ar_(Q), .01) > 1.6).any(1)
        for l in 'LR' if nome != 'mag' else '':   # o mesmo com o braço erguido
            a_ = -1.6; Rc = np.array([[1, 0, 0], [0, np.cos(a_), -np.sin(a_)], [0, np.sin(a_), np.cos(a_)]]); pc = alvo['arm.' + l]; Q2 = Q + wv[:, [ix(b + l) for b in ('arm.', 'fore.', 'hand.')]].sum(1, keepdims=True) * ((Q - pc) @ Rc.T + pc - Q); ponte |= (Q[I][:, :, 1].mean(1) < 1.16) & (ar_(Q2) / np.maximum(ar_(Q), .01) > 1.7).any(1)
        print('pontes:', ponte.sum()); I = I[~ponte]
        F = inv[I]; e_ = np.concatenate([F[:, :2], F[:, 1:]]); _, l = connected_components(coo_matrix((np.ones(len(e_)), (e_[:, 0], e_[:, 1])), shape=(len(k),) * 2), directed=False); n = np.bincount(l[F[:, 0]], minlength=len(k)); I = I[n[l[F[:, 0]]] >= 40]
        # rosto: normais suaves, como em desenho, para a luz não quebrar no nariz e no queixo
        tr_ = tx[np.clip((UV[I].mean(1)[:, 1] * S).astype(int), 0, S), np.clip((UV[I].mean(1)[:, 0] * S).astype(int), 0, S)].astype(int); pl = (tr_[:, 0] > 175) & (tr_[:, 0] > tr_[:, 2] + 35) & (tr_[:, 1] > 105)
        if nome == 'gua': pl = (tr_[:, 0] > 95) & (tr_[:, 1] > tr_[:, 0] * .36) & (tr_[:, 0] > tr_[:, 2] + 25)
        rs = np.zeros(len(Q), bool); rs[I[pl | (Q[I][:, :, 2].mean(1) > .1)]] = True; rs &= (wv[:, ix('head')] > .5) & (Q[:, 2] > .02) & (Q[:, 1] < 1.80)
        esf = Q - np.array((0, 1.66, -.12)); esf[:, 1] *= .5; esf /= np.linalg.norm(esf, axis=1, keepdims=True); Nn[rs] = .2 * Nn[rs] + .8 * esf[rs]; Nn /= np.linalg.norm(Nn, axis=1, keepdims=True)
    if K.get('espelha'):   # o braço que segurava a arma veio danificado: usa o outro, espelhado (a pose de repouso é simétrica)
        B = lambda l: wv[:, [ix(b + l) for b in ('arm.', 'fore.', 'hand.')]].sum(1); ru = K['espelha']; bo = 'L' if ru == 'R' else 'R'; I = I[B(ru)[I].mean(1) < .5]; F = I[B(bo)[I].mean(1) > .38]; u_ = np.unique(F); m_ = -np.ones(len(Q), int); m_[u_] = np.arange(len(u_)) + len(Q)
        tr = [bones.index(b[:-1] + {'L': 'R', 'R': 'L'}[b[-1]]) if b[-2:] in ('.L', '.R') else i for i, b in enumerate(bones)]; fl = np.array((-1, 1, 1)); Q = np.vstack([Q, Q[u_] * fl]); Nn = np.vstack([Nn, Nn[u_] * fl]); UV = np.vstack([UV, UV[u_]]); wv = np.vstack([wv, wv[u_][:, tr]]); I = np.vstack([I, m_[F][:, ::-1]])
    # 4 ossos por vértice, índices do jogo (o pé acompanha a canela)
    G = np.zeros((len(Q), len(ossos)))
    for i, b in enumerate(bones): G[:, ossos.index(b.replace('pe.', 'shin.'))] += wv[:, i]
    o4 = np.argsort(-G, 1)[:, :4]; w4 = np.take_along_axis(G, o4, 1); w4 /= w4.sum(1, keepdims=True); wb = np.round(w4 * 255).astype(int); wb[:, 0] += 255 - wb.sum(1)
    import meshoptimizer
    VP = Q.astype(np.float32); ii = I.astype(np.uint32).ravel()
    def lod(r, er):
        if r >= 1: return ii
        d = np.zeros(len(ii), np.uint32); c = meshoptimizer.simplify(d, np.ascontiguousarray(ii), np.ascontiguousarray(VP), target_index_count=int(len(ii) * r) // 3 * 3, target_error=er); return d[:c]
    L1, L2 = lod(min(1, 12900 / len(I)), .01), lod(min(1, 5150 / len(I)), .03); b64 = lambda a: base64.b64encode(a.tobytes()).decode(); ps = float(np.abs(Q).max() / 32000)
    def web(im, t, q): f = io.BytesIO(); im.resize((t, t), Image.LANCZOS).save(f, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
    d = dict(n=len(Q), ps=ps, p=b64(np.round(Q / ps).astype('<i2')), o=b64(np.round(Nn * 127).astype('i1')), uv=b64(np.round(UV.clip(0, 1) * 65535).astype('<u2')), b=b64(o4.astype('u1')), w=b64(wb.astype('u1')), i=b64(ii.astype('<u2')), l1=b64(L1.astype('<u2')), l2=b64(L2.astype('<u2')), cor=web(cor, 1024, 88), nor=web(nor, 1024, 82), mr=web(mr, 512, 75))
    s = '// Gerado por tools/prontos/prontos.py — não editar à mão.\n(window.PRONTOS = window.PRONTOS || {}).%s = %s;\n' % (nome, json.dumps(d, separators=(',', ':'))); open(os.path.join(RAIZ, 'src/36-pronto-%s.js' % nome), 'w').write(s); print('triângulos', len(ii) // 3, len(L1) // 3, len(L2) // 3, 'arquivo', len(s) // 1024, 'KB', {k_: len(d[k_]) // 1024 for k_ in ('cor', 'nor', 'mr')})
    if len(sys.argv) > 3:
        sys.path.insert(0, sys.argv[3]); from orto import tela
        a = np.asarray(cor); q = UV[I].mean(1); C = a[(q[:, 1] * S).astype(int).clip(0, S), (q[:, 0] * S).astype(int).clip(0, S)]
        L = [tela(Q / 2, I, C, ax, sg) for ax, sg in ((0, 1), (2, 1), (0, -1), (2, -1))]; o = Image.new('RGB', (L[0].width * 3, L[0].height)); [o.paste(v, (i_ * v.width, 0)) for i_, v in enumerate(L)]; o.save(sys.argv[3] + '/rep-%s.png' % nome)
main()
