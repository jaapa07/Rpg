// ===== Personagens prontos com textura (tools/prontos): vestem o esqueleto do jogo e usam as mesmas animações =====
// O personagem inteiro (corpo, cabelo e traje) vem do modelo pronto; arma, escudo, aljava e chapéu continuam sendo as peças do jogo.
const Pronto = {
  geos: {}, tex: {}, itens: window.PRONTOS || {},
  tem(k) { return !!k && Object.hasOwn(this.itens, k); },
  textura(k, n) {
    const id = k + n; if (this.tex[id]) return this.tex[id];
    const t = new THREE.Texture(), im = new Image(); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (n === 'cor') t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = this.itens[k][n]; return (this.tex[id] = t);
  },
  geo(k, lo) {
    const id = k + lo; if (this.geos[id]) return this.geos[id];
    const d = this.itens[k], b = (s) => M3D.buf(s), g = new THREE.BufferGeometry(), base = this.geos[k + 0] || (lo ? this.geo(k, 0) : null);
    if (base) { for (const a in base.attributes) g.setAttribute(a, base.attributes[a]); g.boundingSphere = base.boundingSphere; } else {
      const p = new Int16Array(b(d.p)), pos = new Float32Array(p.length); for (let i = 0; i < p.length; i++) pos[i] = p[i] * d.ps;
      const w = new Uint8Array(b(d.w)), sw = new Float32Array(w.length); for (let i = 0; i < w.length; i++) sw[i] = w[i] / 255;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b(d.o)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b(d.uv)), 2, true));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(new Uint8Array(b(d.b))), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6;
    }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b(lo ? d['l' + lo] : d.i)), 1)); return (this.geos[id] = g);
  },
  material(k) {
    const map = this.textura(k, 'cor'), side = THREE.DoubleSide;
    if (!REAL) return new THREE.MeshToonMaterial({ map, side, gradientMap: M3D.grad() });
    if (Real.nv() < 2) return new THREE.MeshLambertMaterial({ map, side });
    const mr = this.textura(k, 'mr'); return new THREE.MeshStandardMaterial({ map, side, normalMap: this.textura(k, 'nor'), roughnessMap: mr, metalnessMap: mr, roughness: 1, metalness: 0.35 });
  },
  vestir(inst, k) {
    const mat = this.material(k), m = new THREE.SkinnedMesh(this.geo(k, M3D.lod('hero')), mat); m.bind(inst.mesh.skeleton, new THREE.Matrix4()); m.castShadow = m.receiveShadow = !GFX_LOW; inst.root.add(m); inst.pronto = m;
    const d = inst.dispose; inst.dispose = () => { d.call(inst); mat.dispose(); };
  },
  // os chapéus foram feitos para a cabeça maior do boneco antigo: desce e ajusta só os pontos presos à cabeça
  chapeu: { cav: { e: 1.13, x: 0.03, d: -0.035 }, gua: { e: 1.1, x: -0.025, d: -0.045 }, arq: { e: 1.08, x: 0, d: -0.035 } },
  ajustaChapeu(g, desce, k) {
    const c = this.chapeu[k] || { e: 1.02, x: 0, d: 0 }; desce += c.d;
    if (g.userData.chapeuOk) return; g.userData.chapeuOk = true;
    const p = g.attributes.position, b = g.attributes.skinIndex, w = g.attributes.skinWeight, H = M3D.def('hero').d.bones.findIndex((x) => x[0] === 'head'); if (!p || !b) return;
    for (let i = 0; i < p.count; i++) { if (b.getX(i) !== H || (w && w.getX(i) < 0.5)) continue; p.setXYZ(i, p.getX(i) * c.e + c.x, p.getY(i) - desce, p.getZ(i) * c.e); }
    p.needsUpdate = true;
  },
  peca: /^(w_|shield|hat_|aljava)/,
};
{ // cor de dano e transparência também valem para o modelo pronto
  const _a = TintProxy.prototype.apply; TintProxy.prototype.apply = function (inst, extra) {
    _a.call(this, inst, extra); const m = inst.pronto && inst.pronto.material; if (!m) return; m.color.copy(inst.mat.color); m.opacity = inst.mat.opacity; if (m.transparent !== inst.mat.transparent) { m.transparent = inst.mat.transparent; m.needsUpdate = true; }
  };
  // a Arqueira já traz a própria aljava
  const _i = M3D.instance; M3D.instance = function (n, parts, colors, o = {}) {
    const k = n === 'hero' && colors && colors._pronto; if (!k) return _i.apply(this, arguments);
    const r = _i.call(this, n, parts.filter((p) => Pronto.peca.test(p) && !(k === 'arq' && p.startsWith('aljava'))), colors, o); if (parts.some((p) => p.startsWith('hat_'))) Pronto.ajustaChapeu(r.geo || r.mesh.geometry, parts.includes('hat_laco') || parts.includes('hat_capuz') ? 0.03 : 0.065, k); Pronto.vestir(r, k); return r;
  };
  for (const k in Pronto.itens) for (const n of ['cor', 'nor', 'mr']) Pronto.textura(k, n); // deixa as imagens decodificadas antes do primeiro uso
}
