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
  'via': dict(giro=25, centro=(.06, 0), esc=1.93, dy=.0, torso=(.008, .02),
    j={'arm.L': (.105, .765, -.015), 'fore.L': (.162, .61, -.022), 'hand.L': (.168, .49, -.035), 'arm.R': (-.080, .765, 0), 'fore.R': (-.125, .61, 0), 'hand.R': (-.155, .49, .010),
       'leg.L': (.055, .49, 0), 'shin.L': (.095, .29, -.022), 'pe.L': (.113, .08, -.077), 'leg.R': (-.048, .49, .020), 'shin.R': (-.100, .29, .020), 'pe.R': (-.150, .08, .033)},
    cabeca=9, pe={'L': -14, 'R': 38}),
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
    return esp | bai | tra | lasca, capa

def main():
    nome, arq = sys.argv[1:3]; K = CONF[nome]; P, N, UV, I, cor, nor, mr = ler(arq)
    g = lambda V: girar(np.stack([-V[:, 2], V[:, 1], V[:, 0]], 1) - np.array((K['centro'][0] if V is P else 0, 0, 0)), K['giro'])
    P, N = g(P), g(N); tx = np.asarray(cor); S = tx.shape[0] - 1
    am = np.zeros((len(I), 3)); pesos = [(1 / 3, 1 / 3, 1 / 3), (.6, .2, .2), (.2, .6, .2), (.2, .2, .6)]
    for w in pesos: q = (UV[I] * np.array(w)[None, :, None]).sum(1); am += tx[np.clip((q[:, 1] * S).astype(int), 0, S), np.clip((q[:, 0] * S).astype(int), 0, S)] / len(pesos)
    fora, capa = globals()['limpar_' + nome](P[I].mean(1), am)
    # pontas soltas: some pedacinho desconectado depois da limpeza
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    k, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel()
    def ilhas(sel):
        F = inv[I[sel]]; e = np.concatenate([F[:, :2], F[:, 1:]]); _, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(k),) * 2), directed=False); q = l[F[:, 0]]; n = np.bincount(q); return q, n
    ok = ~fora; q, n = ilhas(ok); idx = np.where(ok)[0]; ok[idx[n[q] < 120]] = False; print('triângulos', len(I), '->', ok.sum())
    # triângulos claros cercados de capa por todos os lados também são capa
    claro = (am.min(1) > 90) & ~((am[:, 0] > 190) & (am[:, 0] > am[:, 2] + 45))
    for _ in range(4):
        t = np.zeros(len(k)); u = np.zeros(len(k)); np.add.at(t, inv[I[ok]].ravel(), 1); np.add.at(u, inv[I[ok]].ravel(), np.repeat(capa[ok], 3).astype(float))
        fr = (u / np.maximum(t, 1))[inv[I]]; capa = capa | ok & claro & (fr.min(1) > .2) & (fr.mean(1) > .5)
    # manchas que o gerador deixou no forro da capa: pinta na cor da capa
    luz = am @ (.3, .6, .1); mancha = ok & capa & ~(am[:, 2] > am[:, 0] + 9); base = np.median(am[ok & capa & (am[:, 2] > am[:, 0] + 12)], axis=0); M = Image.new('L', cor.size, 0); D = ImageDraw.Draw(M)
    for t in I[ok & capa]: D.polygon([tuple(UV[i] * S) for i in t], fill=255, outline=255)
    a = np.asarray(cor).astype(float); ruim = (a[..., 2] - a[..., 0] < 9) & (a.max(-1) > 75) | (a @ np.array((.3, .6, .1)) > 125); M = Image.fromarray(((np.asarray(M) > 0) & ruim).astype(np.uint8) * 255); m = np.asarray(M.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5)))[..., None] / 255; l = (a @ np.array((.3, .6, .1)))[..., None]; a = a * (1 - m) + m * base * np.clip(l / max(1, luz[mancha].mean()) if mancha.any() else 1, .7, 1.25); cor = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    I, capa = I[ok], capa[ok]; vs = np.unique(I); mp = -np.ones(len(P), int); mp[vs] = range(len(vs)); I = mp[I]; P, N, UV = P[vs], N[vs], UV[vs]; k, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel()
    vc = np.zeros(len(k)); vn = np.zeros(len(k)); np.add.at(vc, inv[I].ravel(), np.repeat(capa, 3)); np.add.at(vn, inv[I].ravel(), 1); vcapa = vc / vn > .5
    # esqueleto do jogo
    s = open(os.path.join(RAIZ, 'src/22-modeldata.js')).read(); h = json.loads(gzip.decompress(base64.b64decode(re.search(r"MODEL_GZ = '([^']+)'", s)[1])))['hero']; ossos = [b[0] for b in h['bones']]; W = []
    for b in h['bones']: W.append(np.array(b[2:5]) + (W[b[1]] if b[1] >= 0 else 0))
    W = dict(zip(ossos, W)); J = {a: np.array(b) for a, b in K['j'].items()}; e = K['esc']; to = lambda q: (q - np.array((K['torso'][0], 0, K['torso'][1]))) * e + np.array((0, K['dy'], 0))
    # pesos: Blender (calor) no corpo sem a capa
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    Bl = lambda q: (q[0], -q[2], q[1])
    corpo = np.where(~vcapa[inv[I]].all(1))[0]; F = inv[I[corpo]]; u2 = np.unique(F); m2 = -np.ones(len(k), int); m2[u2] = range(len(u2)); F = [f for f in m2[F].tolist() if len(set(f)) == 3]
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
    tem = w0.sum(1) > .01; falta = ~tem & ~vcapa; print('sem peso:', falta.sum(), 'de', (~vcapa).sum()); base_ok = tem & ~vcapa
    if falta.any(): w0[falta] = w0[np.where(base_ok)[0][cKDTree(k[base_ok]).query(k[falta])[1]]]
    x, y, z = k.T; ix = nb.index
    for l, sg in (('L', 1), ('R', -1)):   # cada lado só obedece aos ossos do seu lado; cabeça não puxa braço
        o = 'R' if l == 'L' else 'L'; lado = sg * (x - c0) > .02
        for b in ('arm.', 'fore.', 'hand.', 'leg.', 'shin.', 'pe.'): w0[lado, ix(b + o)] = 0
    w0[y < .80, ix('head')] = 0; hd = s1(.835, .865, y) * ~vcapa; w0 *= (1 - hd)[:, None]; w0[:, ix('head')] += hd
    # capa e capuz: presos ao peito, com a parte de baixo no osso da capa
    bones = nb + ['cape']; w = np.hstack([w0, np.zeros((len(k), 1))]); cq = s1(.78, .60, y); w[vcapa] = 0; w[vcapa, bones.index('cape')] = cq[vcapa]; w[vcapa, bones.index('chest')] = 1 - cq[vcapa]
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    # suaviza a passagem entre vizinhos
    E = np.concatenate([inv[I][:, [0, 1]], inv[I][:, [1, 2]], inv[I][:, [2, 0]]]); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(k),) * 2).tocsr(); A.data[:] = 1; gr = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for _ in range(2): n_ = (A @ w) / gr[:, None]; w = np.where(vcapa[:, None], w, .5 * w + .5 * n_)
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
    Ms = np.stack([T[b][0] for b in bones]); ts = np.stack([T[b][1] for b in bones]); wv = w[inv]; M = np.einsum('ij,jkl->ikl', wv, Ms); Q = np.einsum('ikl,il->ik', M, P) + wv @ ts
    Nn = np.einsum('ikl,il->ik', np.linalg.inv(M).transpose(0, 2, 1), N); Nn /= np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-9); Q[:, 1] -= max(0, Q[:, 1].min()) if Q[:, 1].min() > 0 else Q[:, 1].min(); print('altura', Q[:, 1].max().round(3), 'x', Q[:, 0].min().round(3), Q[:, 0].max().round(3))
    # 4 ossos por vértice, índices do jogo (o pé acompanha a canela)
    G = np.zeros((len(Q), len(ossos)))
    for i, b in enumerate(bones): G[:, ossos.index(b.replace('pe.', 'shin.'))] += wv[:, i]
    o4 = np.argsort(-G, 1)[:, :4]; w4 = np.take_along_axis(G, o4, 1); w4 /= w4.sum(1, keepdims=True); wb = np.round(w4 * 255).astype(int); wb[:, 0] += 255 - wb.sum(1)
    import meshoptimizer
    VP = Q.astype(np.float32); ii = I.astype(np.uint32).ravel()
    def lod(r, er): d = np.zeros(len(ii), np.uint32); c = meshoptimizer.simplify(d, np.ascontiguousarray(ii), np.ascontiguousarray(VP), target_index_count=int(len(ii) * r) // 3 * 3, target_error=er); return d[:c]
    L1, L2 = lod(.55, .01), lod(.22, .03); b64 = lambda a: base64.b64encode(a.tobytes()).decode(); ps = float(np.abs(Q).max() / 32000)
    def web(im, t, q): f = io.BytesIO(); im.resize((t, t), Image.LANCZOS).save(f, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
    d = dict(n=len(Q), ps=ps, p=b64(np.round(Q / ps).astype('<i2')), o=b64(np.round(Nn * 127).astype('i1')), uv=b64(np.round(UV.clip(0, 1) * 65535).astype('<u2')), b=b64(o4.astype('u1')), w=b64(wb.astype('u1')), i=b64(ii.astype('<u2')), l1=b64(L1.astype('<u2')), l2=b64(L2.astype('<u2')), cor=web(cor, 1024, 88), nor=web(nor, 1024, 82), mr=web(mr, 512, 75))
    s = '// Gerado por tools/prontos/prontos.py — não editar à mão.\n(window.PRONTOS = window.PRONTOS || {}).%s = %s;\n' % (nome, json.dumps(d, separators=(',', ':'))); open(os.path.join(RAIZ, 'src/36-pronto-%s.js' % nome), 'w').write(s); print('triângulos', len(ii) // 3, len(L1) // 3, len(L2) // 3, 'arquivo', len(s) // 1024, 'KB', {k_: len(d[k_]) // 1024 for k_ in ('cor', 'nor', 'mr')})
    if len(sys.argv) > 3:
        sys.path.insert(0, sys.argv[3]); from orto import tela
        a = np.asarray(cor); q = UV[I].mean(1); C = a[(q[:, 1] * S).astype(int).clip(0, S), (q[:, 0] * S).astype(int).clip(0, S)]
        L = [tela(Q / 2, I, C, ax, sg) for ax, sg in ((0, 1), (2, 1), (0, -1))]; o = Image.new('RGB', (L[0].width * 3, L[0].height)); [o.paste(v, (i_ * v.width, 0)) for i_, v in enumerate(L)]; o.save(sys.argv[3] + '/rep.png')
main()
