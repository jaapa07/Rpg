// ===== Moradores-bicho: cabeça, patas e cauda de animal (tools/blender/bichos.py) com as roupas, chapéus e animações do jogo =====
// c: pelo, claro, marca · i: íris · t: tamanho [largura, altura]
const BICHOS = {
  raposa: { c: ['#e07a34', '#fff3e2', '#3a2420'], i: '#4a8a3a', t: [0.93, 0.90] },
  urso: { c: ['#7a4e30', '#d8b48a', '#2e1c14'], i: '#5a3418', t: [1.14, 0.98] },
  coruja: { c: ['#9a7a58', '#f4ead8', '#4a3424'], i: '#f0a020', t: [0.98, 0.93] },
  coelho: { c: ['#f4e6d8', '#ffffff', '#8a5a5a'], i: '#c8507a', t: [0.90, 0.86] },
  cervo: { c: ['#b87a48', '#fff0dc', '#3e281c'], i: '#5a3a1e', t: [0.96, 0.97] },
  guaxinim: { c: ['#8f8d92', '#f4f2ee', '#2c2a30'], i: '#7a5a2a', t: [0.94, 0.86] },
  gato: { c: ['#33303e', '#d8d0e4', '#14121a'], i: '#b07cff', t: [0.92, 0.91] },
  passaro: { c: ['#f6c638', '#fff6dc', '#c8603a'], i: '#3a5a9a', t: [0.90, 0.87], o: '#f08a50' },
  capivara: { c: ['#9c6e42', '#c89a68', '#4a3222'], i: '#3a2414', t: [1.04, 0.88] },
  lontra: { c: ['#6e4a34', '#e8d2b4', '#2e1e16'], i: '#3a2414', t: [0.97, 0.92] },
  porco: { c: ['#f0aaa0', '#f7c4b8', '#9a5a5a'], i: '#4a6a9a', t: [1.06, 0.87], o: '#e07a84' },
  tigre: { c: ['#ee8c2c', '#fff4e4', '#241a1c'], i: '#d8a020', t: [1.04, 0.99] },
  esquilo: { c: ['#b8562c', '#fff0dc', '#4a2418'], i: '#4a2a14', t: [0.90, 0.85] },
  lobo: { c: ['#7e8a9c', '#eef2f6', '#363e4c'], i: '#e8b030', t: [1.0, 0.98] },
};
const CHAPEU_BICHO = { laco: [1.2, 0.012], bandana: [1.16, 0], tiaraGelo: [1.18, -0.02], estelar: [1.2, -0.05], flores: [1.2, -0.02], oculos: [1.24, -0.01], palha: [1.22, 0.01], bardo: [1.22, 0.01], bruxo: [1.26, 0.02] }; // [escala, sobe]
Object.assign(RL_HERO, { bp1: 27, bp2: 27, bp3: 27, borelha: 24, bbico: 0, bchifre: 9 });
const Bichos = {
  // junta as partes dos bichos ao modelo do herói (mesmo esqueleto, mais um osso para a cauda)
  juntar(D) {
    D.bichos = true; const s = D.d.ps, H = D.d.bones;
    for (const k in BICHOS) {
      const B = M3D.def('bicho_' + k); if (!B) continue;
      if (!H.some((b) => b[0] === 'cauda')) H.push(B.d.bones.find((b) => b[0] === 'cauda'));
      const mapa = B.d.roles.map(([r, c]) => { if (!(r in D.roleIdx)) { D.roleIdx[r] = D.d.roles.length; D.d.roles.push([r, c]); } return D.roleIdx[r]; }), q = B.d.ps / s;
      for (const pn in B.parts) { const P = B.parts[pn]; D.parts[pn] = Object.assign({}, P, { pos: pn.startsWith('bi_') ? this.cresce(P.pos, q, s) : P.pos.map((v) => Math.round(v * q)), role: P.role.map((r) => mapa[r]) }); }
      delete M3D.defs['bicho_' + k];
    }
    // patas: as mãos do corpo comum, na cor do pelo
    const C = D.parts.body, mao = H.map(([n]) => /^(hand|fore)/.test(n)), novo = new Int32Array(C.n).fill(-1), v = [];
    for (let i = 0; i < C.n; i++) if (mao[C.bone[i]]) { novo[i] = v.length; v.push(i); }
    const pega = (a, n) => { if (!a) return null; const r = new a.constructor(v.length * n); v.forEach((o, i) => { for (let j = 0; j < n; j++) r[i * n + j] = a[o * n + j]; }); return r; };
    const lista = (a) => { if (!a) return null; const r = []; for (let i = 0; i < a.length; i += 3) { const x = novo[a[i]], y = novo[a[i + 1]], z = novo[a[i + 2]]; if (x >= 0 && y >= 0 && z >= 0) r.push(x, y, z); } return new Uint16Array(r); };
    D.parts.patas = { n: v.length, pos: pega(C.pos, 3), nrm: pega(C.nrm, 3), bone: pega(C.bone, 1), role: new Uint8Array(v.length).fill(D.roleIdx.bp1), idx: lista(C.idx), l1: lista(C.l1), l2: lista(C.l2), ao: pega(C.ao, 1), b2: pega(C.b2, 1), w2: pega(C.w2, 1) };
  },
  // cabeça 20% maior, crescendo a partir do pescoço
  F: 1.20, y0: 1.61,
  cresce(p, q, s) {
    const r = new Float32Array(p.length); // (as orelhas da coelha passam do limite de 16 bits)
    for (let i = 0; i < p.length; i += 3) { const y = p[i + 1] * q * s, t = clamp((y - 1.60) / 0.09, 0, 1), f = 1 + (this.F - 1) * t * t * (3 - 2 * t); r[i] = Math.round(p[i] * q * f); r[i + 1] = Math.round((y > this.y0 ? this.y0 + (y - this.y0) * f : y) / s); r[i + 2] = Math.round(p[i + 2] * q * f); }
    return r;
  },
  tem(k) { return !!BICHOS[k] && !!M3D.def('hero').parts['bi_' + k]; },
  // a cabeça de bicho é mais larga que a humana: aumenta o chapéu em volta do topo
  chapeu(g, D, parts, k) {
    if (g.userData.chapeuOk) return; g.userData.chapeuOk = true;
    const p = g.attributes.position; let o = 0;
    for (const n of parts) { const P = D.parts[n]; if (!P) continue; const [e, sobe] = CHAPEU_BICHO[n.slice(4)] || [1.3, 0.02], F = this.F, y0 = this.y0; if (n.startsWith('hat_')) for (let i = o; i < o + P.n; i++) p.setXYZ(i, p.getX(i) * e * F, y0 + (1.86 + (p.getY(i) - 1.86) * e + sobe - y0) * F, p.getZ(i) * e * F); o += P.n; }
    p.needsUpdate = true;
  },
};
{
  const _d = M3D.def; M3D.def = function (n) { const D = _d.call(this, n); if (n === 'hero' && D && !D.bichos) Bichos.juntar(D); return D; };
  const _i = M3D.instance; M3D.instance = function (n, parts, colors, o) {
    const k = n === 'hero' && colors && colors._bicho; if (!k || !Bichos.tem(k)) return _i.apply(this, arguments);
    const B = BICHOS[k], D = M3D.def('hero'), P = parts.filter((p) => p !== 'body' && p !== 'beard' && !/^hair/.test(p)); P.push('patas', 'bi_' + k); if (!parts.some((p) => /^(cape|tr_capa)/.test(p))) P.push('ca_' + k);
    Object.assign(colors, { bp1: B.c[0], bp2: B.c[1], bp3: B.c[2], skin: B.c[0], iris: B.i }); if (B.o) colors.borelha = B.o;
    const r = _i.call(this, n, P, colors, o); Bichos.chapeu(r.geo, D, P, k); r.root.scale.set(B.t[0], B.t[1], B.t[0]);
    const cauda = r.mesh.skeleton.bones[D.d.bones.findIndex((b) => b[0] === 'cauda')], u = r.update; let t = Math.random() * 9;
    r.update = function (dt) { u.call(this, dt); t += dt; cauda.rotation.set(Math.sin(t * 1.3) * 0.06, Math.sin(t * 2.1) * 0.22 + Math.sin(t * 0.7) * 0.10, 0); }; return r;
  };
}
