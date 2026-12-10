// ===== Cenário vivo: vento nas árvores e na grama, borboletas 3D e bandos de pássaros =====
// Tudo procedural (sem arquivos externos), no mesmo estilo toon dos modelos do Blender.
const Wind = { t: { value: 0 }, str: { value: 1 } };
// ---- vento: desloca os vértices pela altura (a base fica parada, a copa balança) ----
const WIND_GLSL = (base, k) => `
  #ifdef USE_INSTANCING
    vec3 wip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
  #else
    vec3 wip = vec3(0.0);
  #endif
  float wh = max(0.0, position.y - ${base.toFixed(3)});
  float ww = wh * wh * ${k.toFixed(4)} * windStr;
  float wph = windT * 1.6 + wip.x * 0.31 + wip.z * 0.23;
  float gust = 0.75 + 0.25 * sin(windT * 0.37 + wip.x * 0.05);
  transformed.x += (sin(wph) + 0.35 * sin(wph * 2.7 + 1.3)) * ww * gust;
  transformed.z += (cos(wph * 0.83) * 0.6 + 0.25 * sin(wph * 3.1)) * ww * gust;
`;
function windify(mat, base, k, key, outline) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.windT = Wind.t; sh.uniforms.windStr = Wind.str;
    if (outline) sh.uniforms.olw = mat.userData.olw;
    sh.vertexShader = 'uniform float windT;\nuniform float windStr;\n' + (outline ? 'uniform float olw;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>',
      (outline ? 'vec3 transformed = vec3( position ) + normal * olw;' : '#include <begin_vertex>') + WIND_GLSL(base, k));
  };
  mat.customProgramCacheKey = () => 'wind_' + key + (outline ? '_ol' : '');
  return mat;
}
// sombra que balança junto (senão a sombra fica parada embaixo da copa que se mexe)
function windDepth(base, k, key) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  return windify(m, base, k, key + '_depth', false);
}
const WIND_KIND = {
  tree: { base: 0.8, k: 0.018, names: ['prop_oak', 'prop_round', 'prop_pine', 'prop_birch', 'prop_willow', 'prop_palm', 'prop_blossom', 'prop_tall'] },
  shrub: { base: 0.15, k: 0.12, names: ['prop_bush', 'prop_reeds', 'prop_cactus'] },
};
WIND_KIND.shrub.names = WIND_KIND.shrub.names.filter((n) => n !== 'prop_cactus'); // cacto não balança
Object.assign(M3D, {
  windMat(kind) {
    this._wm = this._wm || {};
    if (!this._wm[kind]) {
      const W = WIND_KIND[kind], m = windify(this.toon(), W.base, W.k, kind, false);
      const ol = this.outlineMat(0.028); windify(ol, W.base, W.k, kind, true); m.userData.ol = ol;
      m.userData.depth = windDepth(W.base, W.k, kind);
      this._wm[kind] = m;
    }
    return this._wm[kind];
  },
});
// grama, flores e samambaias (material de cobertura) também balançam
{
  const _cm = M3D.coverMat;
  M3D.coverMat = function () { const first = !this._cm; const m = _cm.call(this); if (first) windify(m, 0.03, 0.25, 'cover', false); return m; };
}
{
  let kindOf = null; // montado no primeiro uso (outros arquivos podem acrescentar modelos ao vento)
  const _pa = propAdd;
  propAdd = function (B, name, colors, x, y, z, s, ry, parts = ['body'], sy) {
    if (!kindOf) { kindOf = {}; for (const k in WIND_KIND) for (const n of WIND_KIND[k].names) kindOf[n] = k; }
    const kind = kindOf[name];
    if (!kind || !M3D.has(name)) return _pa.apply(this, arguments);
    B.add(M3D.staticGeo(name, parts, colors), M3D.windMat(kind), x, y, z, s, sy || s, s, ry);
    return true;
  };
  // as instâncias do cenário usam a sombra que balança
  const _build = Batcher.prototype.build;
  Batcher.prototype.build = function (group, shadows) {
    const before = group.children.length; _build.call(this, group, shadows);
    for (let i = before; i < group.children.length; i++) { const o = group.children[i]; if (o.isInstancedMesh && o.material && o.material.userData && o.material.userData.depth) o.customDepthMaterial = o.material.userData.depth; }
  };
}

// ---- seres do ambiente ----
const LIFE_BUTTERFLY = new Set(['town', 'campo', 'dourado', 'colinas', 'lagoa', 'bosque', 'selva', 'jardim', 'pomar', 'cervos', 'sakura', 'planalto', 'vale', 'oasis', 'celeste', 'lunar', 'mangue']);
const LIFE_NO_BIRDS = new Set(['recife', 'abissal', 'naufragios', 'fungos', 'vulcao', 'sombrio', 'celeste', 'tempestade']);
const LIFE_WIND = { tempestade: 2.4, pico: 1.6, tundra: 1.4, praia: 1.3, arquipelago: 1.3, estepe: 1.5, planalto: 1.3, geleira: 1.4, savana: 1.2, recife: 0.5, abissal: 0.4, naufragios: 0.5, fungos: 0.3 };
const Life = {
  bf: [], birds: [], nextFlock: 6, group: null, mats: null,
  matsGet() {
    if (this.mats) return this.mats;
    const wing = new THREE.PlaneGeometry(0.22, 0.17); wing.translate(0.11, 0, 0);
    const bw = new THREE.BoxGeometry(0.9, 0.04, 0.26); bw.translate(0.45, 0, 0);
    const bb = new THREE.BoxGeometry(0.18, 0.12, 0.5);
    this.mats = { wing, bw, bb, bird: new THREE.MeshToonMaterial({ color: '#3a3040', gradientMap: M3D.grad() }) };
    return this.mats;
  },
  clear() {
    if (this.group && this.group.parent) this.group.parent.remove(this.group);
    if (this.group) this.group.traverse((o) => { if (o.material && o.material !== (this.mats && this.mats.bird)) o.material.dispose(); });
    this.group = null; this.bf = []; this.birds = [];
  },
  build(map) {
    this.clear(); const d = map.def;
    Wind.str.value = d.dungeon ? 0.25 : LIFE_WIND[d.biome] || 1;
    if (!VIS3D || !G.scene) return;
    this.group = new THREE.Group(); G.scene.add(this.group); this.map = map;
    const M = this.matsGet(), low = GFX_LOW || (typeof TouchUI !== 'undefined' && TouchUI.quality === 'baixa');
    if (LIFE_BUTTERFLY.has(d.biome) && !d.dungeon) {
      const cols = ['#ff8fb8', '#fff27a', '#9be6ff', '#ffb43b', '#c59bff', '#ffffff'];
      for (let i = 0; i < (low ? 5 : 12); i++) {
        const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: pick(cols), side: THREE.DoubleSide });
        const L = new THREE.Mesh(M.wing, mat), R = new THREE.Mesh(M.wing, mat); R.scale.x = -1;
        g.add(L, R); this.group.add(g);
        this.bf.push({ g, L, R, ph: Math.random() * 100, x: 0, z: 0, y: 0, tx: 0, tz: 0, t: 0, sp: 0.8 + Math.random() * 0.6, init: false });
      }
    }
    this.birdsOk = !d.dungeon && !LIFE_NO_BIRDS.has(d.biome); this.nextFlock = 4 + Math.random() * 8;
  },
  spawnFlock(h) {
    const M = this.matsGet(), n = 3 + Math.floor(Math.random() * 4), a = Math.random() * TAU, dir = { x: Math.cos(a), z: Math.sin(a) };
    const sx = h.x - dir.x * 40, sz = h.z - dir.z * 40 + (Math.random() - 0.5) * 16, y = h.y + 11 + Math.random() * 4;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(), body = new THREE.Mesh(M.bb, M.bird), L = new THREE.Mesh(M.bw, M.bird), R = new THREE.Mesh(M.bw, M.bird); R.scale.x = -1;
      body.castShadow = L.castShadow = R.castShadow = true; g.add(body, L, R);
      const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
      const off = { x: -dir.x * row * 1.6 + -dir.z * side * row * 1.4, z: -dir.z * row * 1.6 + dir.x * side * row * 1.4 };
      g.position.set(sx + off.x, y + Math.random() * 0.6, sz + off.z); g.rotation.y = Math.atan2(dir.x, dir.z);
      this.group.add(g); this.birds.push({ g, L, R, dir, ph: Math.random() * 6, life: 0 });
    }
    if (Math.random() < 0.5 && typeof Audio !== 'undefined' && Audio.fx) try { Audio.fx('chirp'); } catch (e) { }
  },
  update(t, dt) {
    if (!this.group || !G.hero) return;
    const h = G.hero.pos, map = this.map;
    for (const b of this.bf) {
      if (!b.init || Math.hypot(b.x - h.x, b.z - h.z) > 18) { b.x = h.x + (Math.random() - 0.5) * 22; b.z = h.z + (Math.random() - 0.5) * 22; b.tx = b.x; b.tz = b.z; b.init = true; }
      b.t -= dt; if (b.t <= 0 || Math.hypot(b.tx - b.x, b.tz - b.z) < 0.3) { b.tx = b.x + (Math.random() - 0.5) * 6; b.tz = b.z + (Math.random() - 0.5) * 6; b.t = 2 + Math.random() * 3; }
      const dx = b.tx - b.x, dz = b.tz - b.z, dd = Math.hypot(dx, dz) || 1;
      b.x += dx / dd * b.sp * dt; b.z += dz / dd * b.sp * dt;
      const gy = map.heightAt(b.x, b.z); b.y += ((gy + 0.7 + Math.sin(t * 1.3 + b.ph) * 0.35) - b.y) * Math.min(1, dt * 3);
      b.g.position.set(b.x, b.y + Math.sin(t * 9 + b.ph) * 0.04, b.z); b.g.rotation.y = Math.atan2(dx, dz) + Math.PI / 2;
      const f = Math.sin(t * 22 + b.ph) * 1.1; b.L.rotation.z = f; b.R.rotation.z = -f;
    }
    if (this.birdsOk) { this.nextFlock -= dt; if (this.nextFlock <= 0) { this.spawnFlock(h); this.nextFlock = 18 + Math.random() * 22; } }
    for (const b of this.birds.slice()) {
      b.life += dt; b.g.position.x += b.dir.x * 6 * dt; b.g.position.z += b.dir.z * 6 * dt; b.g.position.y += Math.sin(t * 1.5 + b.ph) * 0.3 * dt;
      const glide = Math.sin(t * 0.8 + b.ph) > 0.3, f = glide ? 0.1 : Math.sin(t * 11 + b.ph) * 0.55; b.L.rotation.z = f; b.R.rotation.z = -f;
      if (b.life > 15) { this.group.remove(b.g); this.birds.splice(this.birds.indexOf(b), 1); }
    }
  },
};
{
  const _upd = GameMap.prototype.update;
  GameMap.prototype.update = function (t, dt, focus) { Wind.t.value = t; _upd.apply(this, arguments); if (G.map === this) Life.update(t, dt); };
  const _load = G.loadMap;
  G.loadMap = function () { const r = _load.apply(this, arguments); const go = () => { if (this.map) Life.build(this.map); }; if (r && r.then) r.then(go); else go(); return r; };
}
// pio de passarinho (síntese simples)
if (typeof Audio !== 'undefined' && Audio.fx) {
  const _fx = Audio.fx.bind(Audio);
  Audio.fx = function (name, a) {
    if (name !== 'chirp') return _fx(name, a);
    try {
      const ac = Audio.ctx; if (!ac || !Audio.sfx) return;
      const out = Audio.sfx;
      for (let i = 0; i < 2; i++) {
        const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * 0.16;
        o.type = 'sine'; o.frequency.setValueAtTime(2400, t0); o.frequency.exponentialRampToValueAtTime(3600, t0 + 0.06); o.frequency.exponentialRampToValueAtTime(2800, t0 + 0.1);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
        o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.14);
      }
    } catch (e) { }
  };
}
