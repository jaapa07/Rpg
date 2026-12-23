// ===== Modelos 3D feitos no Blender (tools/blender): decodificação, esqueleto, animações, toon + contorno =====
let VIS3D = true, MODEL_DATA = null;
try { VIS3D = localStorage.getItem('ecosAurora.vis') !== '2d'; } catch (e) { }
const M3D = {
  defs: {}, geos: {}, _grad: null, statics: {},
  GLOW: { glow: 1.7, fire: 1.8, lampglow: 1.7, crystal: 1.2, crystal2: 1.3, window: 1.15 },
  // geometria estática do cenário (cache permanente) + material toon compartilhado com contorno
  staticGeo(name, parts, colors) { const k = name + parts.join() + JSON.stringify(colors || {}); return this.statics[k] || (this.statics[k] = this.geometry(name, parts, colors)); },
  coverMat() { if (!this._cm) { this._cm = this.toon(); this._cm.userData.noShadow = true; } return this._cm; },
  propMat() { if (!this._pm) { this._pm = this.toon(); this._pm.userData.ol = this.outlineMat(0.028); } return this._pm; },
  has(name) { return VIS3D && !!MODEL_DATA && !!MODEL_DATA[name]; },
  buf(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; },
  def(name) {
    if (this.defs[name]) return this.defs[name];
    const d = MODEL_DATA[name]; if (!d) return null;
    const parts = {};
    for (const pn in d.parts) {
      const p = d.parts[pn];
      parts[pn] = { n: p.n, pos: new Int16Array(this.buf(p.p)), nrm: new Int8Array(this.buf(p.o)), bone: new Uint8Array(this.buf(p.b)), role: new Uint8Array(this.buf(p.r)), idx: new Uint16Array(this.buf(p.i)), l1: p.l1 ? new Uint16Array(this.buf(p.l1)) : null, l2: p.l2 ? new Uint16Array(this.buf(p.l2)) : null, ao: p.ao ? new Uint8Array(this.buf(p.ao)) : null, b2: p.b2 ? new Uint8Array(this.buf(p.b2)) : null, w2: p.w2 ? new Uint8Array(this.buf(p.w2)) : null };
    }
    const bname = (n) => n.replace(/[.\s]/g, '_');
    const clips = {};
    for (const an in d.anims) {
      const a = d.anims[an], n = a.n, times = new Float32Array(n);
      for (let i = 0; i < n; i++) times[i] = (i * a.d) / (n - 1);
      const tracks = a.t.map(([bi, k, data]) => {
        const arr = new Int16Array(this.buf(data)), nm = bname(d.bones[bi][0]);
        if (k === 'q') return new THREE.QuaternionKeyframeTrack(nm + '.quaternion', times, Float32Array.from(arr, (v) => v / 32767));
        if (k === 'p') return new THREE.VectorKeyframeTrack(nm + '.position', times, Float32Array.from(arr, (v) => v * d.ps));
        return new THREE.VectorKeyframeTrack(nm + '.scale', times, Float32Array.from(arr, (v) => v / 4096));
      });
      const clip = new THREE.AnimationClip(an, a.d, tracks); clip.loopy = a.loop; clips[an] = clip;
    }
    const roleIdx = {}; d.roles.forEach((r, i) => { roleIdx[r[0]] = i; });
    // altura do modelo (para normalizar a escala dos monstros)
    let minY = 1e9, maxY = -1e9, maxR = 0;
    for (const pn in parts) { const P = parts[pn]; for (let i = 0; i < P.n; i++) { const y = P.pos[i * 3 + 1] * d.ps; if (y < minY) minY = y; if (y > maxY) maxY = y; maxR = Math.max(maxR, Math.abs(P.pos[i * 3] * d.ps), Math.abs(P.pos[i * 3 + 2] * d.ps)); } }
    return (this.defs[name] = { d, parts, clips, roleIdx, bname, height: d.h || maxY - Math.min(0, minY), radius: maxR });
  },
  // detalhe reduzido do personagem em aparelhos mais fracos (listas de triângulos geradas junto com o modelo)
  lod(name) { if (name.startsWith('mob_')) return typeof TouchUI !== 'undefined' && (TouchUI.quality === 'baixa' || TouchUI.quality === 'media') ? 1 : 0; if (name !== 'hero') return 0; const q = typeof TouchUI !== 'undefined' && TouchUI.quality; return q === 'baixa' ? 2 : q === 'media' || this.npc ? 1 : 0; },
  idxOf(D, p, lo) { const P = D.parts[p]; return (lo && P['l' + lo]) || P.idx; },
  // Monta uma geometria única (partes visíveis) com cor por vértice, para 1 chamada de desenho + contorno
  geometry(name, partList, colors) {
    const D = this.def(name); const ck = colors ? Object.keys(colors).sort().map((k) => k + colors[k]).join() : '';
    const lo = this.lod(name), key = name + (lo ? '~' + lo : '') + '|' + partList.join() + '|' + ck;
    if (this.geos[key]) { this.geos[key].users++; return this.geos[key].geo; }
    const pal = D.d.roles.map(([r, c]) => new THREE.Color((colors && colors[r]) || c));
    const glow = D.d.roles.map(([r]) => M3D.GLOW[r] || 1);
    const face = name === 'hero' && colors && colors._face ? heroFace(colors._face) : null;
    if (colors && colors._brilho) glow[D.roleIdx.weapon] = 1 + +colors._brilho; // refino alto ou elemento: a arma brilha
    let nv = 0, ni = 0; const use = partList.filter((p) => D.parts[p]);
    for (const p of use) { nv += D.parts[p].n; ni += this.idxOf(D, p, lo).length; }
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let o = 0, oi = 0; const s = D.d.ps;
    for (const p of use) {
      const P = D.parts[p];
      for (let i = 0; i < P.n; i++) {
        const k = (o + i) * 3;
        pos[k] = P.pos[i * 3] * s; pos[k + 1] = P.pos[i * 3 + 1] * s; pos[k + 2] = P.pos[i * 3 + 2] * s;
        nrm[k] = P.nrm[i * 3] / 127; nrm[k + 1] = P.nrm[i * 3 + 1] / 127; nrm[k + 2] = P.nrm[i * 3 + 2] / 127;
        const c = pal[P.role[i]], gl = glow[P.role[i]] * (P.ao && glow[P.role[i]] === 1 ? 0.30 + 0.70 * P.ao[i] / 255 : 1); col[k] = c.r * gl; col[k + 1] = c.g * gl; col[k + 2] = c.b * gl;
        if (face && (p === 'body' || p === 'beard') && pos[k + 1] > 1.58) face(pos, col, k, D.d.roles[P.role[i]][0]);
        si[(o + i) * 4] = P.bone[i]; sw[(o + i) * 4] = 1;
        if (P.b2) { const w = P.w2[i] / 255; si[(o + i) * 4 + 1] = P.b2[i]; sw[(o + i) * 4 + 1] = w; sw[(o + i) * 4] = 1 - w; }
      }
      const ix = this.idxOf(D, p, lo); for (let i = 0; i < ix.length; i++) idx[oi + i] = ix[i] + o;
      o += P.n; oi += ix.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6;
    this.geos[key] = { geo: g, users: 1 }; g.userData.key = key;
    return g;
  },
  release(g) { const e = this.geos[g.userData.key]; if (e && --e.users <= 0) { e.geo.dispose(); delete this.geos[g.userData.key]; } },
  grad() {
    if (this._grad) return this._grad;
    const d = new Uint8Array([110, 110, 120, 255, 190, 190, 196, 255, 255, 255, 255, 255]);
    const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return (this._grad = t);
  },
  toon(opts = {}) { return new THREE.MeshToonMaterial(Object.assign({ vertexColors: true, gradientMap: this.grad() }, opts)); },
  // contorno "casco invertido": largura como uniform (um único programa de shader para todos)
  outlineMat(w, color = '#2a1e2e') {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
    const u = { value: w }; m.userData.olw = u;
    m.onBeforeCompile = (sh) => { sh.uniforms.olw = u; sh.vertexShader = 'uniform float olw;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position ) + normal * olw;'); };
    m.customProgramCacheKey = () => 'outline3d';
    return m;
  },
  // Instância animável: grupo raiz com malha esfolada + contorno + mixer de animações
  instance(name, partList, colors, opts = {}) {
    const D = this.def(name), d = D.d;
    const bones = d.bones.map(([n, , x, y, z]) => { const b = new THREE.Bone(); b.name = D.bname(n); b.position.set(x, y, z); return b; });
    const roots = [];
    d.bones.forEach(([, p], i) => { if (p >= 0) bones[p].add(bones[i]); else roots.push(bones[i]); });
    const inv = bones.map(() => new THREE.Matrix4());
    const wp = d.bones.map(() => new THREE.Vector3());
    d.bones.forEach(([, p, x, y, z], i) => { wp[i].set(x, y, z); if (p >= 0) wp[i].add(wp[p]); inv[i].makeTranslation(-wp[i].x, -wp[i].y, -wp[i].z); });
    const skel = new THREE.Skeleton(bones, inv);
    const geo = this.geometry(name, partList, colors);
    const mat = this.toon(opts.mat || {});
    const mesh = new THREE.SkinnedMesh(geo, mat);
    roots.forEach((b) => mesh.add(b));
    mesh.bind(skel, new THREE.Matrix4());
    mesh.castShadow = !GFX_LOW; mesh.receiveShadow = false; mesh.frustumCulled = true;
    const root = new THREE.Group(); root.add(mesh);
    let outline = null;
    if (!GFX_LOW && opts.outline !== 0) {
      outline = new THREE.SkinnedMesh(geo, this.outlineMat(opts.outline || 0.02));
      outline.bind(skel, new THREE.Matrix4()); outline.frustumCulled = true; root.add(outline);
    }
    const mixer = new THREE.AnimationMixer(mesh);
    const inst = {
      root, mesh, outline, mixer, mat, geo, D, cur: null, curName: '', base: '', baseSpeed: 1, oneshot: false,
      _go(an, fade, speed, once) {
        const clip = D.clips[an]; if (!clip) return false;
        const a = mixer.clipAction(clip); a.reset(); a.timeScale = speed; a.setEffectiveWeight(1);
        if (once || !clip.loopy) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
        a.play();
        if (this.cur && this.cur !== a) { if (fade > 0) this.cur.crossFadeTo(a, fade, false); else this.cur.stop(); }
        this.cur = a; this.curName = an; return true;
      },
      // laço base (parado/andar/sentar/morrer) com transição suave
      loop(an, speed = 1, fade = 0.18) {
        this.baseSpeed = speed;
        if (this.oneshot) { this.base = an; return; }
        if (this.curName === an) { this.cur.timeScale = speed; return; }
        this.base = an; this._go(an, fade, speed, false);
      },
      // ação única (ataque, magia, dano); ao terminar volta ao laço base
      play(an, speed = 1) { if (this._go(an, 0.07, speed, true)) this.oneshot = true; },
      update(dt) {
        mixer.update(dt);
        if (this.oneshot && this.cur && (this.cur.time >= this.cur.getClip().duration - 0.09 || !this.cur.isRunning())) {
          this.oneshot = false; if (this.base) this._go(this.base, 0.12, this.baseSpeed, false);
        }
      },
      dispose() { mixer.stopAllAction(); mixer.uncacheRoot(mesh); M3D.release(geo); mat.dispose(); if (outline) outline.material.dispose(); }
    };
    return inst;
  },
};

// Proxy de material (cor/opacidade) compatível com o código que usava sprites
class TintProxy {
  constructor() { this.color = new THREE.Color(1, 1, 1); this.opacity = 1; }
  apply(inst, extra) {
    inst.mat.color.copy(this.color); if (extra) inst.mat.color.multiply(extra);
    const tr = this.opacity < 0.999;
    if (inst.mat.transparent !== tr) { inst.mat.transparent = tr; inst.mat.needsUpdate = true; if (inst.outline) { inst.outline.material.transparent = tr; inst.outline.material.needsUpdate = true; } }
    inst.mat.opacity = this.opacity; if (inst.outline) { inst.outline.material.opacity = this.opacity; inst.outline.visible = this.opacity > 0.25; }
  }
}
function angLerp(a, b, t) { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * t; }

// ---------------- Rostos ----------------
// Todos os rostos saem do mesmo modelo: cada um empurra um pouco queixo, bochecha, olhos, nariz, boca e sobrancelhas.
// jw maxilar · ck bochecha · ch queixo · es tamanho do olho · et canto do olho · nw largura do nariz · nl comprimento do nariz · mw largura da boca · bh altura da sobrancelha
const FACES = [
  { n: 'Suave', jw: -0.05, ch: -0.003, es: 0.06 },
  { n: 'Marcante', jw: 0.10, ck: -0.003, ch: 0.006, es: -0.08, et: 0.001, nw: 0.10, nl: 0.004, mw: 0.10, bh: -0.0015 },
  { n: 'Redondo', jw: 0.09, ck: 0.007, ch: -0.006, es: 0.10, et: 0, nw: 0.15, nl: -0.004, mw: -0.06, bh: 0.002 },
  { n: 'Fino', jw: -0.13, ck: -0.004, ch: 0.007, es: 0.02, et: 0.003, nw: -0.16, nl: 0.003, mw: -0.04, bh: 0.001 },
  { n: 'Jovem', jw: -0.04, ck: 0.005, ch: -0.008, es: 0.20, et: 0.001, nw: -0.12, nl: -0.006, mw: -0.10, bh: 0.004 },
  { n: 'Forte', jw: 0.13, ck: 0.001, ch: 0.005, es: -0.12, et: -0.001, nw: 0.26, nl: 0.002, mw: 0.16, bh: -0.003 },
  { n: 'Delicado', jw: -0.10, ck: 0.003, ch: -0.002, es: 0.14, et: 0.004, nw: -0.20, nl: -0.003, mw: -0.08, bh: 0.003 },
  { n: 'Vivido', jw: 0.03, ck: -0.006, ch: 0.004, es: -0.04, et: -0.003, nw: 0.14, nl: 0.007, mw: 0.06, bh: 0 },
];
// sm sorriso · s2 sorriso só de um lado · bt sobrancelha (+ aberta, − franzida) · b2 uma sobrancelha erguida · fe olho apertado
const EXPRS = [
  { n: 'Simpático', sm: 0.0035, bt: 0.0005 }, { n: 'Alegre', sm: 0.0095, bt: 0.001, up: 0.003, fe: 0.10 },
  { n: 'Determinado', sm: -0.002, bt: -0.013, up: -0.001, fe: 0.14 }, { n: 'Travesso', sm: 0.002, s2: 0.0075, b2: 0.007, bt: -0.003, fe: 0.05 },
];
function lookHash(o) { let h = 7; for (const c of [o.outfit, o.hair, o.hairStyle, o.skin, o.hat].join()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h ^ (h >>> 9); }
function heroFace(id) {
  const [a, b] = id.split('.').map(Number), F = Object.assign({ jw: 0, ck: 0, ch: 0, es: 0, et: 0, nw: 0, nl: 0, mw: 0, bh: 0 }, FACES[a] || FACES[0]), X = Object.assign({ sm: 0, s2: 0, bt: 0, b2: 0, up: 0, fe: 0 }, EXPRS[b] || EXPRS[0]);
  const ga = (d, s) => Math.exp(-(d * d) / (s * s)), st = (p, q, v) => { const t = clamp((v - p) / (q - p), 0, 1); return t * t * (3 - 2 * t); };
  return (P, C, k, role) => {
    const S = 1.15 / 1.10, x = P[k] / S, y = 1.621 + (P[k + 1] - 1.621) / S, z = -0.01 + (P[k + 2] + 0.01) / S, ax = Math.abs(x), sx = x < 0 ? -1 : 1, fr = st(0.02, 0.08, z); if (z < -0.06) return; let X1 = x, Y1 = y, Z1 = z;
    if (role === 'skin') { // rubor nas bochechas e na ponta do nariz
      const r = Math.min(1, 0.55 * ga(ax - 0.060, 0.026) * ga(y - 1.736, 0.022) * fr + 0.30 * ga(x, 0.014) * ga(y - 1.744, 0.014) * st(0.12, 0.14, z)); C[k + 1] *= 1 - 0.34 * r; C[k + 2] *= 1 - 0.38 * r;
    }
    const low = st(1.60, 1.64, y);
    X1 += x * F.jw * ga(y - 1.668, 0.05) * low * st(-0.06, 0.02, z);
    { const c = F.ck * ga(ax - 0.062, 0.034) * ga(y - 1.735, 0.032) * fr; X1 += sx * c; Z1 += c * 0.6; }
    Y1 -= F.ch * (1 - st(1.640, 1.685, y)) * low * fr;
    { const dx = ax - 0.0467, dy = y - 1.7772, w = 1 - st(0.040, 0.058, Math.hypot(dx, dy * 1.15)); if (w > 0 && z > 0.05) { X1 += sx * dx * F.es * w; Y1 += (dy * (F.es - X.fe) + F.et * dx / 0.03) * w; } }
    { const w = (1 - st(0.018, 0.032, ax)) * st(1.715, 1.735, y) * (1 - st(1.775, 1.80, y)) * st(0.09, 0.12, z); X1 += x * F.nw * w; Z1 += F.nl * w * 0.8; Y1 -= F.nl * w * 0.7; }
    { const w = ga(y - 1.692, 0.017) * (1 - st(0.045, 0.065, ax)) * st(0.06, 0.09, z), u = Math.min(1.4, ax / 0.034), s = X.sm + (x > 0 ? X.s2 : 0); X1 += x * (F.mw + s * 9) * w; Y1 += s * (u * u - 0.25) * w; Z1 -= Math.max(0, s) * 0.5 * u * u * w; }
    { const w = st(1.802, 1.810, y) * (1 - st(1.826, 1.845, y)) * (1 - st(0.08, 0.10, ax)) * st(0.05, 0.08, z); Y1 += (F.bh + X.up + X.bt * (1 - ax / 0.045) + (x < 0 ? X.b2 : 0)) * w * (role === 'hair' ? 1 : 0.4); }
    P[k] = X1 * S; P[k + 1] = 1.621 + (Y1 - 1.621) * S; P[k + 2] = -0.01 + (Z1 + 0.01) * S;
  };
}

// ---------------- Herói / NPC 3D ----------------
const HERO_WCOL = { espada: '#dfe8f0', adaga: '#dfe8f0', cajado: '#7fe0ff', arco: '#a8703a', maca: '#b8c4d0', lanca: '#dfe8f0', machado: '#c8d0d8', soqueira: '#c8d0d8', instrumento: '#d8a04a', livro: '#6a3aa8', katar: '#dfe8f0', pistola: '#4a4a58', chicote: '#6a3a1a' };
const HAT_COVER = new Set(['bandana', 'palha', 'bruxo', 'elmo', 'gorro', 'capuz', 'caveira', 'alado', 'elmoDragao', 'cartola', 'cogumelo', 'pirata', 'capitao', 'boina']);
class Hero3D {
  constructor(scene, look, isNpc = false) {
    this.scene = scene; this.pos = new THREE.Vector3(); this.isNpc = isNpc; this.is3d = true;
    this.root = new THREE.Group(); this.sprite = this.root; scene.add(this.root);
    this.mat = new TintProxy();
    this.shadow = makeShadow(1.0); this.shadow.material.opacity = 0.6; scene.add(this.shadow);
    this.h = 2.1; this.yaw = 0; this.tyaw = 0; this.view = 'front';
    this.walkT = 0; this.atkT = 0; this.moving = false; this.sitting = false; this.dead = false; this.flash = 0; this.wasDead = false;
    this.setLook(look);
  }
  setLook(o) {
    const key = JSON.stringify(o); if (key === this.lookKey) return; this.lookKey = key;
    const out = OUTFITS[o.outfit] || OUTFITS.aprendiz, D = M3D.def('hero');
    const hs = o.hairStyle || 0, cover = HAT_COVER.has(o.hat), T = typeof trajeDe === 'function' ? trajeDe(o, out) : null, E = o.eq || {}, vA = !T || !!(E.armor && !E.armor.z), vB = !T || !!(E.shoes && !E.shoes.z);
    const parts = ['body', ...(vA ? ['roupa'] : ['tr_' + T]), ...(vB ? ['pernas', 'botas'] : ['pe_' + T]), cover ? 'hair' + ([1, 5, 6, 7, 9].includes(hs) ? 0 : hs === 8 ? 3 : hs) : 'hair' + hs]; { const hx = 'hair' + (cover && hs === 8 ? 3 : hs) + 'x'; if (D.parts[hx]) parts.push(hx); }
    if (T && !cover && !vA) parts.push('tr_' + T + 'c');
    if (vA) { if (out.robe) parts.push('robe'); if (out.armor) parts.push('armor'); if (out.scarf) parts.push('scarf'); if (out.apron) parts.push('apron');
    if (out.emblem) parts.push('emblem'); if (out.stars) parts.push('stars'); if (out.runes) parts.push('runes'); }
    if (o.capeC) parts.push('capeEq'); else if (out.cape) parts.push(vA ? 'cape' : 'tr_capa');
    if (o.beard) parts.push('beard');
    if (o.hat && D.parts['hat_' + o.hat]) parts.push('hat_' + o.hat);
    if (o.weapon && D.parts['w_' + o.weapon]) parts.push('w_' + o.weapon);
    if (o.shieldC) parts.push('shield');
    const colors = { skin: o.skin || '#ffe0c8', hair: o.hair || '#3a2a22', eye: o.eye || '#3a5a9a', eyeD: shade(o.eye || '#3a5a9a', -0.55), eyeL: shade(o.eye || '#3a5a9a', 0.42), body: out.body, trim: out.trim, legs: out.legs, boots: out.boots };
    if (out.armor) colors.armor = out.armor; if (out.cape) colors.cape = out.cape; if (out.scarf) colors.scarf = out.scarf; if (out.runes) colors.runes = out.runes;
    if (o.capeC) colors.capeEq = o.capeC; if (o.shieldC) colors.shield = o.shieldC;
    if (o.weapon) colors.weapon = o.weaponColor || HERO_WCOL[o.weapon] || '#dfe8f0';
    if (o.hairStyle === 3 || o.hairStyle === 4) colors.scarf = colors.scarf || out.trim;
    if (T) { const c = {}; trajeCores(T, out, c); if (!vA) Object.assign(colors, c); else for (const k of ['ouro', 'fio', 'couro', 'forro', 'gema']) colors[k] = c[k]; }
    if (o.eq) vestir(o.eq, parts, colors, out, o);
    const hh = this.isNpc && o.face == null ? lookHash(o) : 0; colors._face = (o.face != null ? o.face : hh % FACES.length) + '.' + (o.expr != null ? o.expr : [0, 1, 0, 2, 1, 3, 0][(hh >>> 4) % 7]);
    { const c = new THREE.Color(colors.skin), l = c.r * 0.3 + c.g * 0.6 + c.b * 0.1; colors.blush = '#' + c.multiply(new THREE.Color(0.74, 0.30 + 0.16 * (1 - l), 0.33 + 0.16 * (1 - l))).getHexString(); }
    if (typeof Pronto !== 'undefined' && o.outfit && o.outfit.startsWith('h_') && Pronto.tem(o.outfit.slice(2))) colors._pronto = o.outfit.slice(2);
    if (o.bicho) colors._bicho = o.bicho;
    const prev = this.inst;
    M3D.npc = this.isNpc; this.inst = M3D.instance('hero', parts, colors, { outline: 0.022 }); M3D.npc = false;
    this.root.add(this.inst.root);
    if (prev) { this.root.remove(prev.root); prev.dispose(); }
    this.weapon = o.weapon;
    this.inst.loop(this.dead ? 'die' : this.sitting ? 'sit' : 'idle', 1, 0);
  }
  face(dx, dz) { if (Math.abs(dx) + Math.abs(dz) < 1e-4) return; this.tyaw = Math.atan2(dx, dz); }
  act(kind) {
    this.atkT = 0.3;
    const k = kind || (this.weapon === 'arco' ? 'shoot' : 'attack');
    this.inst.play(k, k === 'cast' ? 1.4 : 1.15);
  }
  hurt() { if (!this.inst.oneshot && !this.dead) this.inst.play('hit', 1.2); }
  update(dt, map) {
    if (this.atkT > 0) this.atkT -= dt;
    const I = this.inst;
    if (this.dead) I.loop('die', 1, 0.1);
    else if (this.sitting) I.loop('sit', 1, 0.25);
    else if (this.moving) I.loop('walk', 1.15, 0.12);
    else I.loop('idle', 1, 0.2);
    I.update(dt);
    this.yaw = angLerp(this.yaw, this.tyaw, Math.min(1, dt * 12));
    this.root.rotation.y = this.yaw;
    const y = map.heightAt(this.pos.x, this.pos.z);
    this.root.position.set(this.pos.x, y, this.pos.z);
    this.shadow.position.set(this.pos.x, y + 0.04, this.pos.z);
    if (this.flash > 0) { this.flash -= dt; this.mat.color.setRGB(1, 0.45, 0.45); } else this.mat.color.setRGB(1, 1, 1);
    this.mat.apply(I);
    this.pos.y = y;
  }
  dispose() { this.scene.remove(this.root); this.scene.remove(this.shadow); this.inst.dispose(); this.shadow.material.dispose(); }
}

// ---------------- Monstro 3D ----------------
function mobModelName(def) { return 'mob_' + def.sprite.t; }
class Mob3D extends MobEntity {
  constructor(scene, id, x, z, opts = {}) {
    super(scene, id, x, z, opts);
    scene.remove(this.sprite); this.mat.dispose(); this.is3d = true;
    const d = this.def, s = d.sprite, name = mobModelName(d), D = M3D.def(name);
    const c = s.c, c2 = s.c2 || '#ffffff';
    const colors = { c1: c, c1d: shade(c, -0.3), c1l: shade(c, 0.25), c2: c2, c2d: shade(c2, -0.3) };
    const parts = ['body']; if (s.crown && D.parts.crown) parts.push('crown');
    if (D.parts.eyes && !(s.cyclops && D.parts.opt_cyclops)) parts.push('eyes');
    for (const pn in D.parts) if (pn.startsWith('opt_') && s[pn.slice(4)]) parts.push(pn); else if (pn.startsWith('sem_') && !pn.slice(4).split('_').some((q) => s[q])) parts.push(pn);
    if (s.glow) colors.glow = s.glow;
    const k0 = this.h / Math.max(0.3, D.height);
    this.inst = M3D.instance(name, parts, colors, { outline: 0.028 / k0, mat: s.t === 'jelly' || s.t === 'ghost' || s.t === 'wisp' ? { transparent: true, opacity: 0.85 } : {} });
    this.root = new THREE.Group(); this.root.add(this.inst.root); this.sprite = this.root; scene.add(this.root);
    // escala: altura do modelo = altura do sprite antigo
    this.k = this.h / Math.max(0.3, D.height); this.inst.root.scale.setScalar(this.k);
    this.mat = new TintProxy(); this.baseOpacity = this.inst.mat.transparent ? this.inst.mat.opacity : 1; this.mat.opacity = this.baseOpacity;
    this.yaw = rand(0, TAU); this.dir = this.yaw; this.lastX = x; this.lastZ = z;
    this.inst.loop('idle', 0.8 + Math.random() * 0.4, 0); this.inst.mixer.update(Math.random() * 2);
  }
  update(dt, map, now) {
    this.t += dt;
    const d = this.def, y = map.heightAt(this.pos.x, this.pos.z);
    this.pos.y = y;
    const mvx = this.pos.x - this.lastX, mvz = this.pos.z - this.lastZ; this.lastX = this.pos.x; this.lastZ = this.pos.z;
    const moving = this.moving && !this.dead;
    if (Math.abs(mvx) + Math.abs(mvz) > 1e-4) this.dir = Math.atan2(mvx, mvz);
    if (this.atkAnim > 0 && typeof G !== 'undefined' && G.hero && !this.pet) this.dir = Math.atan2(G.hero.pos.x - this.pos.x, G.hero.pos.z - this.pos.z);
    const I = this.inst;
    // Longe da câmera (além da névoa): esconde o modelo e não anima
    const H = typeof G !== 'undefined' && G.hero, far = H && G.scene && G.scene.fog ? G.scene.fog.far + 6 : 1e9;
    const vis = !H || (this.pos.x - H.pos.x) ** 2 + (this.pos.z - H.pos.z) ** 2 < far * far;
    this.root.visible = vis; if (this.shadow) this.shadow.visible = vis; if (this.aura) this.aura.visible = vis;
    if (!vis && !this.dead) { this.root.position.set(this.pos.x, y, this.pos.z); return; }
    if (!this.dead) {
      I.loop(moving ? 'move' : 'idle', moving ? Math.max(0.7, d.spd / 2.4) : 1, 0.15);
      if (this.atkAnim > 0 && !this.atkPlayed) { I.play('attack', 1.3); this.atkPlayed = true; }
      if (this.atkAnim <= 0) this.atkPlayed = false;
    }
    if (this.atkAnim > 0) this.atkAnim -= dt;
    if (!this.dead || this.deadT < 0.3) I.update(dt * (now < (this.status.congelado || 0) || now < this.stunUntil ? 0.1 : 1));
    this.yaw = angLerp(this.yaw, this.dir, Math.min(1, dt * 8));
    let yo = d.fly ? 0.55 + Math.sin(this.t * 3 + this.ph) * 0.12 : 0;
    this.root.rotation.set(0, this.yaw, 0);
    if (this.dead) {
      this.deadT += dt; const k = Math.min(1, this.deadT / 0.45);
      this.root.rotation.z = k * 1.3 * (this.ph > 5 ? 1 : -1); yo += Math.sin(k * Math.PI) * 0.3 - k * 0.1;
      this.mat.opacity = Math.max(0, this.baseOpacity * (1 - Math.max(0, this.deadT - 0.35) / 0.55)); this.shadow.material.opacity = this.mat.opacity;
    }
    this.root.position.set(this.pos.x, y + yo, this.pos.z);
    this.shadow.position.set(this.pos.x, y + 0.04, this.pos.z);
    if (this.aura) { this.aura.position.set(this.pos.x, y + 0.06, this.pos.z); this.aura.rotation.z = this.t; this.aura.material.opacity = this.dead ? 0 : 0.45 + Math.sin(this.t * 4) * 0.2; }
    if (this.flash > 0) { this.flash -= dt; this.mat.color.setRGB(1.6, 0.6, 0.6); }
    else if (now < (this.status.congelado || 0)) this.mat.color.setRGB(0.55, 0.85, 1.2);
    else if (now < this.stunUntil) this.mat.color.setRGB(0.75, 0.75, 1);
    else if (this.dot && now < this.dot.until) this.mat.color.set(this.dot.tint);
    else if (now < this.slowUntil) this.mat.color.setRGB(0.7, 0.9, 1);
    else if (this.enraged) this.mat.color.setRGB(1.2, 0.7, 0.7);
    else if (this.tint) this.mat.color.set(this.tint);
    else this.mat.color.setRGB(1, 1, 1);
    this.mat.apply(I);
    if (this.showHpT > 0) this.showHpT -= dt;
  }
  dispose() { this.scene.remove(this.root); this.scene.remove(this.shadow); this.inst.dispose(); this.shadow.material.dispose(); if (this.aura) { this.scene.remove(this.aura); this.aura.geometry.dispose(); this.aura.material.dispose(); } }
}

// Fábricas: usam 3D quando o modelo existe e a opção visual está ligada
function makeHero(scene, look, isNpc) { return M3D.has('hero') ? new Hero3D(scene, look, isNpc) : new HeroEntity(scene, look, isNpc); }
function makeMob(scene, id, x, z, opts) { return M3D.has(mobModelName(MONSTERS[id])) ? new Mob3D(scene, id, x, z, opts) : new MobEntity(scene, id, x, z, opts); }
HeroEntity.prototype.act = function () { this.atkT = 0.3; };
HeroEntity.prototype.hurt = function () { };

// ---------------- Cenário 3D (substitui as formas primitivas quando o modelo do Blender existe) ----------------
const COVER = new Set(['prop_grass', 'prop_flowers', 'prop_fern', 'prop_shrooms', 'prop_reeds', 'prop_lily']);
function propAdd(B, name, colors, x, y, z, s, ry, parts = ['body'], sy) {
  if (!M3D.has(name)) return false;
  B.add(M3D.staticGeo(name, parts, colors), COVER.has(name) ? M3D.coverMat() : M3D.propMat(), x, y, z, s, sy || s, s, ry);
  return true;
}
function propLight(map, o, y, color, chance, inten = 1.4, h = 1.5) {
  if (map.lights.length < 6 && o.c > chance) { const pl = new THREE.PointLight(color, inten, 9, 1.6); pl.position.set(o.x, y + h, o.z); map.group.add(pl); map.lights.push(pl); }
}
const frac = (v) => v - Math.floor(v);
const SWAMPY = ['pantano', 'brejo', 'mangue', 'cristalPantano', 'lagoa'];
const PINKY = ['sakura', 'jardim'];
const PROP3D = {
  // variações de árvore: carvalho, bétula, salgueiro e cerejeira conforme o bioma
  _variant(B, o, y, s, ry, d, leafs, kind) {
    const h = frac(o.c * 9.73 + o.x * 0.13), b = d.biome || '';
    const l = leafs[Math.floor(o.c * leafs.length)], col = { leaf: l, leaf2: shade(l, 0.14), leaf3: shade(l, -0.1) };
    if (PINKY.includes(b) && kind === 'round') return propAdd(B, 'prop_blossom', col, o.x, y - 0.05, o.z, s, ry, h < 0.6 ? ['body', 'petals'] : ['body']);
    if (SWAMPY.includes(b) && h < 0.35) return propAdd(B, 'prop_willow', col, o.x, y - 0.05, o.z, s * 1.05, ry);
    if (h < 0.3) return propAdd(B, 'prop_oak', Object.assign(col, { fruit2: d.fruit ? '#ff5a5a' : '#ffb43b' }), o.x, y - 0.05, o.z, s * (kind === 'tall' ? 1.1 : 0.95), ry, (d.fruit || o.c > 0.8) ? ['body', 'fruit'] : ['body']);
    if (h < 0.44 && kind === 'round' && !['savana', 'dourado', 'celeste', 'outonal'].includes(b)) return propAdd(B, 'prop_birch', col, o.x, y - 0.05, o.z, s, ry);
    return null;
  },
  round(B, o, y, s, ry, d) { const v = PROP3D._variant(B, o, y, s, ry, d, d.leaf || ['#5ab84a', '#6cc85a', '#4aa84a', '#7ad06a'], 'round'); if (v !== null) return v; const lp = d.leaf || ['#5ab84a', '#6cc85a', '#4aa84a', '#7ad06a'], l = lp[Math.floor(o.c * lp.length)]; return propAdd(B, 'prop_round', { leaf: l, leaf2: shade(l, 0.14), leaf3: shade(l, -0.1) }, o.x, y - 0.05, o.z, s, ry, d.fruit && o.c > 0.7 ? ['body', 'fruit'] : ['body']); },
  tall(B, o, y, s, ry, d) { const v = PROP3D._variant(B, o, y, s, ry, d, d.leaf2 || d.leaf || ['#2f7a3a', '#3a8a42', '#28683a'], 'tall'); if (v !== null) return v; const lp = d.leaf2 || d.leaf || ['#2f7a3a', '#3a8a42', '#28683a'], l = lp[Math.floor(o.c * lp.length)]; return propAdd(B, 'prop_tall', { leaf: l, leaf3: shade(l, -0.12) }, o.x, y - 0.05, o.z, s * 0.9, ry); },
  palm(B, o, y, s, ry) { return propAdd(B, 'prop_palm', null, o.x, y - 0.05, o.z, s, ry); },
  cactus(B, o, y, s, ry) { return propAdd(B, 'prop_cactus', null, o.x, y - 0.05, o.z, s, ry, o.c > 0.5 ? ['body', 'flower'] : ['body']); },
  pine(B, o, y, s, ry) { return propAdd(B, 'prop_pine', null, o.x, y - 0.05, o.z, s * 0.85, ry); },
  crystal(B, o, y, s, ry, d, map) { const cp = d.crystalC || ['#7fe0ff', '#c59bff', '#ff9ad6', '#9bffd0'], cc = cp[Math.floor(o.c * cp.length)]; if (!propAdd(B, 'prop_crystal', { crystal: cc, crystal2: shade(cc, 0.3), rock2: d.rockC || (d.cave ? '#6a6a8a' : '#8a8a8a') }, o.x, y - 0.05, o.z, s * 0.9, ry)) return false; propLight(map, o, y, cc, 0.75); return true; },
  deadtree(B, o, y, s, ry, d) { return propAdd(B, 'prop_deadtree', { dead: d.deadC || '#3a2a3a' }, o.x, y - 0.05, o.z, s, ry); },
  rock(B, o, y, s, ry, d) { const rc = d.rockC || (d.cave ? '#6a6a8a' : '#9a9a9a'); return propAdd(B, 'prop_rock', { rock: rc, rock2: shade(rc, -0.12) }, o.x, y - 0.1, o.z, s * 0.9, ry); },
  pillar(B, o, y, s, ry, d) { const pc = d.pillarC || '#d8b880'; return propAdd(B, 'prop_pillar', { pillar: pc, pillar2: shade(pc, -0.12) }, o.x, y - 0.1, o.z, 1, ry, o.c < 0.5 ? ['body', 'rubble'] : ['body'], (1.2 + o.c * 2) * s / 2.0); },
  bigshroom(B, o, y, s, ry, d) { const sc = d.shroomC || ['#e0563f', '#c59bff', '#5ac8c8', '#ffb43b']; return propAdd(B, 'prop_bigshroom', { cap: sc[Math.floor(o.c * sc.length)] }, o.x, y - 0.05, o.z, s, ry); },
  coral(B, o, y, s, ry) { return propAdd(B, 'prop_coral', { coral: ['#ff7a8a', '#ffb05a', '#c59bff', '#5ae0c8'][Math.floor(o.c * 4)] }, o.x, y - 0.05, o.z, s, ry); },
  obelisk(B, o, y, s, ry, d) { const oc = d.pillarC || '#8a7a9a'; return propAdd(B, 'prop_obelisk', { pillar: oc, pillar2: shade(oc, -0.15), glow: d.glow || '#8fe8ff' }, o.x, y - 0.1, o.z, s, ry); },
  bush(B, o, y, s, ry, d) { const lp = d.leaf || ['#5ab84a', '#6cc85a'], l = lp[Math.floor(o.c * lp.length)]; return propAdd(B, 'prop_bush', { leaf: l, leaf2: shade(l, 0.14), leaf3: shade(l, -0.1) }, o.x, y - 0.05, o.z, s, ry, o.c > 0.75 ? ['body', 'fruit'] : ['body']); },
  torch(B, o, y, s, ry, d, map) { if (!propAdd(B, 'prop_torch', null, o.x, y - 0.05, o.z, 1, ry)) return false; propLight(map, o, y, '#ff9a4a', 0.6, 1.3, 1.8); return true; },
  lamp(B, o, y) { return propAdd(B, 'prop_lamp', null, o.x, y, o.z, 1, 0); },
  // vegetação rasteira
  grass(B, o, y, s, ry, d) { const g = d.pal.grass || d.pal.g2; return propAdd(B, 'prop_grass', { grass: shade(g, -0.08), grass2: shade(d.pal.g1, 0.08) }, o.x, y - 0.03, o.z, s, ry); },
  flowers(B, o, y, s, ry, d) { const fl = d.pal.flowers || ['#ff8fb8', '#fff27a', '#ffffff', '#c59bff'], i = Math.floor(o.c * fl.length); return propAdd(B, 'prop_flowers', { flower: fl[i], flower2: fl[(i + 1) % fl.length], grass: shade(d.pal.g2, -0.1), grass2: d.pal.g1 }, o.x, y - 0.02, o.z, s, ry); },
  fern(B, o, y, s, ry, d) { const l = (d.leaf2 || d.leaf || ['#3f9a42'])[0]; return propAdd(B, 'prop_fern', { leaf: l, leaf2: shade(l, 0.15), leaf3: shade(l, -0.1) }, o.x, y - 0.03, o.z, s * 0.9, ry); },
  shrooms(B, o, y, s, ry, d) { const sc = d.shroomC || ['#e0563f', '#c59bff', '#ffb43b']; return propAdd(B, 'prop_shrooms', { cap: sc[Math.floor(o.c * sc.length)] }, o.x, y - 0.02, o.z, s, ry); },
  log(B, o, y, s, ry) { return propAdd(B, 'prop_log', null, o.x, y - 0.06, o.z, s * 0.9, ry); },
  stump(B, o, y, s, ry) { return propAdd(B, 'prop_stump', null, o.x, y - 0.04, o.z, s, ry); },
  reeds(B, o, y, s, ry, d) { return propAdd(B, 'prop_reeds', { grass: shade((d.pal.grass || d.pal.g2), -0.1), grass2: d.pal.g1 }, o.x, y - 0.05, o.z, s, ry); },
  lily(B, o, y, s, ry, d, map) { return propAdd(B, 'prop_lily', { petal: o.c > 0.5 ? '#ffc8dc' : '#ffffff' }, o.x, map.waterLevel + 0.03, o.z, s, ry, o.c > 0.35 ? ['body'] : ['body']); },
  // vila
  stall(B, o, y, s, ry) { const cl = ['#e85a5a', '#5a8ae8', '#6ac86a'][Math.floor(o.c * 3)]; return propAdd(B, 'prop_stall', { cloth: cl }, o.x, y, o.z, 1, o.rot); },
  barrels(B, o, y) { return propAdd(B, 'prop_barrels', null, o.x, y, o.z, 1, o.rot); },
  bench(B, o, y) { return propAdd(B, 'prop_bench', null, o.x, y, o.z, 1, o.rot); },
  fence(B, o, y) { return propAdd(B, 'prop_fence', null, o.x, y, o.z, 1, o.rot); },
  sign(B, o, y) { return propAdd(B, 'prop_sign', null, o.x, y, o.z, 1, o.rot); },
  well(B, o, y) { return propAdd(B, 'prop_well', null, o.x, y, o.z, 1, o.rot); },
  tent(B, o, y) { return propAdd(B, 'prop_tent', null, o.x, y, o.z, 1, o.rot); },
  statue(B, o, y) { return propAdd(B, 'prop_statue', null, o.x, y, o.z, 1, o.rot); },
  campfire(B, o, y, s, ry, d, map) { if (!propAdd(B, 'prop_campfire', null, o.x, y, o.z, 1, 0)) return false; const pl = new THREE.PointLight('#ff9a4a', 1.4, 9, 1.6); pl.position.set(o.x, y + 1, o.z); map.group.add(pl); map.lights.push(pl); map.updaters.push((t) => { pl.intensity = 1.2 + Math.sin(t * 13) * 0.15 + Math.sin(t * 7.3) * 0.1; }); return true; },
  windmill(B, o, y, s, ry, d, map) {
    if (!propAdd(B, 'prop_windmill', null, o.x, y, o.z, 1, o.rot)) return false;
    const geo = M3D.staticGeo('prop_blades', ['body'], {}), bl = new THREE.Mesh(geo, M3D.propMat()); bl.castShadow = true;
    const g = new THREE.Group(); g.position.set(o.x, y, o.z); g.rotation.y = o.rot; const piv = new THREE.Group(); piv.position.set(0, 4.4, 1.55); piv.add(bl); g.add(piv); map.group.add(g);
    map.updaters.push((t) => { piv.rotation.z = t * 0.6; }); return true;
  },
  house(B, o, y, s, ry, d, map) {
    if (!M3D.has('prop_house')) return false;
    const geo = M3D.staticGeo('prop_house', d.snowRoof ? ['body', 'snowroof'] : ['body'], { wall: d.wallC || '#f4e8d0', roof: o.c, roof2: shade(o.c, -0.2) });
    const g = new THREE.Group(); g.position.set(o.x + 0.5, y, o.z + 0.5); g.rotation.y = o.rot;
    const mesh = new THREE.Mesh(geo, M3D.propMat()); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
    if (!GFX_LOW && TouchUI.quality === 'alta' && M3D.propMat().userData.ol) g.add(new THREE.Mesh(geo, M3D.propMat().userData.ol));
    map.group.add(g); return true;
  },
};

// Descompacta os modelos (gzip) antes do jogo começar; sem suporte, cai no visual 2D
M3D.ready = (async () => {
  try {
    if (typeof MODEL_GZ === 'undefined' || typeof DecompressionStream === 'undefined') throw new Error('sem suporte');
    const bin = Uint8Array.from(atob(MODEL_GZ), (c) => c.charCodeAt(0));
    const txt = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    MODEL_DATA = JSON.parse(txt);
  } catch (e) { console.warn('Modelos 3D indisponíveis:', e.message); MODEL_DATA = {}; }
  M3D.loaded = true;
})();
{ const _start = G.start; G.start = function (p) { if (!M3D.loaded) { M3D.ready.then(() => _start.call(G, p)); return; } return _start.call(G, p); }; }
