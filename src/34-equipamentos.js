// ===== Equipamentos visíveis: o que está vestido aparece no personagem · conjuntos com bônus · vitrine 3D =====
// Peças modeladas em tools/blender/equip.py. Estilo da armadura: P pesada · L leve · M mística. Nível visual: 1, 2 ou 3.
const EQ_GRAU = (t) => (t < 3 ? 1 : t < 6 ? 2 : 3);
const EQ_BORDA = ['', '#a8804c', '#d6b45a', '#ffd97a'];
const EQ_GEMA = ['#ffb45a', '#ffb45a', '#8fd0ff', '#8fd0ff', '#bfe0ff', '#6fe8ff', '#c08aff', '#4aa8ff', '#ff5a3a', '#ffe27a'];
Object.assign(RL_HERO, { eqm: 21, eqt: 21, eql: 26, eqc: 20, eqp: 27, gema: 22, shm: 21, shl: 26, bone: 23 });
Object.assign(RL_WEAP, { w_arco3: 9, w_cajado3: 22 }); M3D.GLOW.gema = 1.7;

// ---------- conjuntos ----------
// v: aparência das peças · b2/b3: bônus com 2 ou 3 peças vestidas
const CONJUNTOS = {
  lobo: { n: 'Lobo do Norte', lv: 14, tier: 1, loja: ['vila', 'porto'], chefes: ['javaliAnciao', 'cervoAnciao', 'reiUrso'], b2: { agi: 2, flee: 8 }, b3: { atkPct: 5, hpRegenPct: 30 },
    v: { k: 'L', g: 1, c: '#7a5c44', m: '#aab4c0', t: '#5a4030', x: ['setLobo'], xb: ['setLoboB'], pele: '#d8d4cc', gem: '#8fd0ff', bg: 1, cg: 3, capa: '#5f6a7c' },
    p: [['Gibão do Lobo do Norte', { mdef: 2, bonus: { agi: 1, vit: 1 } }], ['Botas do Lobo do Norte', { bonus: { moveSpd: 4, flee: 3 } }], ['Manto do Lobo do Norte', { bonus: { maxHp: 80 }, resist: { agua: 10 } }]] },
  sentinela: { n: 'Sentinela de Prata', lv: 32, tier: 4, loja: ['porto', 'floco'], chefes: ['tartarugaAncestral', 'reiEsqueleto'], b2: { vit: 3, def: 6 }, b3: { maxHpPct: 8, hit: 10 },
    v: { k: 'P', g: 2, c: '#dfe6f2', t: '#e0b84a', x: ['setSent'], gem: '#5a9aff', bg: 3, cg: 2, capa: '#2f58b8' },
    p: [['Couraça da Sentinela', { mdef: 5, bonus: { vit: 2 } }], ['Grevas da Sentinela', { bonus: { maxHp: 150 } }], ['Capa da Sentinela', { mdef: 4, bonus: { vit: 1 } }]] },
  lua: { n: 'Véu da Lua', lv: 44, tier: 5, loja: ['aldeia', 'floco'], chefes: ['kitsune', 'polvo'], b2: { int: 4, maxSpPct: 6 }, b3: { matkPct: 7, castPct: 6 },
    v: { k: 'M', g: 2, c: '#2f3f86', m: '#5a6cc4', t: '#e8ecf8', x: ['setLua'], gem: '#bfe8ff', bg: 2, cg: 1, capa: '#8f9fe0' },
    p: [['Manto do Véu da Lua', { mdef: 20, bonus: { int: 3 } }], ['Botas do Véu da Lua', { bonus: { spRegenPct: 15, moveSpd: 4 } }], ['Capa do Véu da Lua', { mdef: 8, bonus: { int: 1, flee: 8 } }]] },
  dragao: { n: 'Escama Rubra', lv: 62, tier: 7, chefes: ['dragao', 'dragaoJade', 'titaMagma'], b2: { for: 5, resist: { fogo: 15 } }, b3: { atkPct: 9, maxHpPct: 6 },
    v: { k: 'P', g: 3, c: '#b8382a', t: '#3a2a2c', x: ['setDragao'], osso: '#e8d8b8', gem: '#ff8a2a', bg: 3, cg: 2, capa: '#5a1a1c' },
    p: [['Armadura da Escama Rubra', { mdef: 10, bonus: { for: 3, vit: 2 } }], ['Grevas da Escama Rubra', { bonus: { for: 2, maxHp: 300 } }], ['Capa da Escama Rubra', { mdef: 6, bonus: { for: 1 }, resist: { fogo: 10 } }]] },
  sombra: { n: 'Sombra da Noite', lv: 74, tier: 8, chefes: ['capitaoFantasma', 'lich', 'senhorSombras'], b2: { agi: 6, crit: 8 }, b3: { aspdPct: 7, atkPct: 6 },
    v: { k: 'L', g: 3, c: '#2c2836', m: '#6a5a8a', t: '#8a4ad0', x: ['setSombra'], pano: '#5a2a8a', gem: '#c06aff', bg: 2, cg: 1, capa: '#241c34' },
    p: [['Colete da Sombra da Noite', { mdef: 14, bonus: { agi: 4, flee: 15 } }], ['Botas da Sombra da Noite', { bonus: { agi: 2, moveSpd: 8 } }], ['Capa da Sombra da Noite', { mdef: 8, bonus: { flee: 20, crit: 4 } }]] },
  aurora: { n: 'Guarda da Aurora', lv: 90, tier: 9, chefes: ['fenix', 'reiGigante', 'grandeOlho', 'serafimCaido', 'devorador'], b2: { for: 4, agi: 4, vit: 4, int: 4, des: 4, sor: 4 }, b3: { atkPct: 8, matkPct: 8, maxHpPct: 8 },
    v: { k: 'P', g: 3, c: '#f4f1ea', t: '#ffd35a', x: ['setAurora'], gem: '#5affd8', bg: 3, cg: 3, capa: '#2aa89a', pele: '#ffffff' },
    p: [['Armadura da Aurora', { mdef: 28, bonus: { vit: 4, int: 4 } }], ['Grevas da Aurora', { bonus: { agi: 3, moveSpd: 10 } }], ['Capa da Aurora', { mdef: 16, bonus: { hpRegenPct: 30, spRegenPct: 30 } }]] },
};
for (const k in CONJUNTOS) {
  const S = CONJUNTOS[k], T = S.tier, V = S.v, est = { P: 1, L: 0.78, M: 0.58 }[V.k]; S.ids = [];
  [['armor', DEF_T[T] * est * 1.08, 1], ['shoes', DEF_T[T] * 0.32, 0.55], ['garment', DEF_T[T] * 0.32, 0.55]].forEach(([type, def, pr], i) => {
    const id = `cj_${k}_${type}`, ic = type === 'armor' ? 'armor' : type === 'shoes' ? 'boots' : 'cape'; S.ids.push(id);
    defItem(id, Object.assign({ n: S.p[i][0], type, def: Math.round(def), lv: S.lv, tier: T, slots: 1, unique: true, set: k, price: S.loja ? Math.round(aPrice(T) * pr * 1.7) : 0, icon: { t: ic, c: type === 'garment' ? V.capa : V.c } }, S.p[i][1]));
  });
  for (const t of S.loja || []) SHOPS[t].extra.push(...S.ids);
  for (const b of S.chefes) if (MONSTERS[b]) S.ids.forEach((id) => MONSTERS[b].drops.push([id, S.loja ? 0.12 : 0.16]));
}
function conjuntoN(p, k) { return CONJUNTOS[k].ids.filter((id) => EQUIP_SLOTS.some((s) => p.equip[s] && p.equip[s].id === id)).length; }
function conjuntoFx(p) { const o = []; for (const k in CONJUNTOS) { const n = conjuntoN(p, k); if (n > 1) o.push(CONJUNTOS[k].b2); if (n > 2) o.push(CONJUNTOS[k].b3); } return o; }

// ---------- aparência ----------
const EQ_UNICOS = { // armaduras e calçados únicos que já existiam
  couracaGlacial: { k: 'P', g: 3, gem: '#7fe0ff', t: '#7fb8e0' }, mantoSombras: { k: 'M', g: 3, gem: '#a86aff', t: '#8a6ab8' }, armaduraTita: { k: 'P', g: 3, gem: '#ffb43b', t: '#4a3a3a' }, vesteSerafim: { k: 'M', g: 3, gem: '#ffe27a' },
  armaduraJade: { k: 'P', g: 3, gem: '#d8ffe8' }, vesteEstelar: { k: 'M', g: 3, gem: '#ffd0ff', t: '#e8e0ff' }, botasVento: { g: 2 }, botasNavio: { g: 2 }, botasTempestade: { g: 3 }, botasAbismo: { g: 3 },
  escudoTartaruga: { g: 1 }, escudoConcha: { g: 1 }, escudoDragao: { g: 3, gem: '#ff6a5a' }, escudoGigante: { g: 3, gem: '#ffb43b' }, capaFenix: { g: 3, pele: '#ffd8a0', gem: '#ff6a2a' }, capaGrifo: { g: 3, pele: '#fff6e0' }, capaKraken: { g: 2 }, capaCervo: { g: 1 },
};
const EQ_W3 = new Set(['espada', 'adaga', 'cajado', 'lanca', 'machado', 'maca', 'arco']);
function pecaVis(id) {
  const it = ITEMS[id], T = it.tier || 0, g = EQ_GRAU(T), c = it.icon.c, S = it.set ? CONJUNTOS[it.set].v : null, U = EQ_UNICOS[id] || {}, r = { c, g, gem: EQ_GEMA[T], t: EQ_BORDA[g] };
  if (it.type === 'armor') {
    if (S) return { k: S.k, g: S.g, c: S.c, m: S.m || S.c, t: S.t, gem: S.gem, x: S.x, pano: S.pano, pele: S.pele, osso: S.osso };
    const mm = MATERIALS[T].c; return Object.assign(r, { k: id.startsWith('a_leve') ? 'L' : id.startsWith('a_mistica') ? 'M' : 'P', m: mm }, id.startsWith('a_leve') ? { c: mistura('#7a5230', mm, 0.10 + 0.03 * T) } : null, U);
  }
  if (it.type === 'shoes') return S ? { g: S.bg, c: S.m || S.c, t: S.t, x: S.xb, pele: S.pele, couro: S.k === 'P' ? null : S.c } : Object.assign(r, U);
  if (it.type === 'garment') return S ? { g: S.cg, c: S.capa, gem: S.gem, pele: S.pele, t: S.t } : Object.assign(r, { pele: '#f0ebe0' }, U);
  if (it.type === 'weapon') return { g: T >= 6 || (it.unique && it.lv >= 50) ? 3 : 1, gem: it.elem ? ELEM[it.elem].c : it.unique ? c : EQ_GEMA[T], el: !!it.elem };
  return Object.assign(r, U);
}
function mistura(a, b, k) { const A = hexToRgb(a), B = hexToRgb(b); return '#' + [0, 1, 2].map((i) => clamp(Math.round(A[i] * (1 - k) + B[i] * k), 0, 255).toString(16).padStart(2, '0')).join(''); }
function eqLook(equip) { const o = {}; for (const s of ['armor', 'shoes', 'garment', 'shield', 'weapon']) { const e = equip[s]; if (e && ITEMS[e.id]) { o[s] = pecaVis(e.id); if ((s === 'armor' || s === 'shoes') && !ITEMS[e.id].tier && !ITEMS[e.id].unique && !ITEMS[e.id].set) o[s].z = 1; if (s === 'weapon') o.weapon.b = (e.ref >= 10 ? 0.9 : e.ref >= 7 ? 0.45 : 0) + (o.weapon.el ? 0.25 : 0); } } return o; }
// troca as peças padrão da classe pelas do equipamento (chamado por Hero3D.setLook)
function vestir(E, parts, colors, out, o) {
  const tira = (...n) => { for (const x of n) { const i = parts.indexOf(x); if (i >= 0) parts.splice(i, 1); } }, D = M3D.def('hero'), poe = (...n) => { for (const x of n) if (x && D.parts[x] && !parts.includes(x)) parts.push(x); };
  const tj = out.tj && parts.some((x) => /^(tr|pe)_/.test(x)), a = tj && E.armor && E.armor.z ? null : E.armor, b = tj && E.shoes && E.shoes.z ? null : E.shoes, g = E.garment, s = E.shield, w = E.weapon; let borda = '#d6b45a', gem = null;
  if (a) {
    tira('armor', 'emblem', 'runes', 'apron'); borda = a.t; gem = a.gem; colors.eqt = a.t; colors.eqm = a.m || a.c; if (a.osso) colors.bone = a.osso; if (a.pele) colors.eqp = a.pele;
    if (a.k === 'P') { poe('eqCour', 'eqP' + a.g); colors.eqm = a.c; colors.eql = '#7a5230'; }
    else if (a.k === 'L') { poe('eqCole', 'eqL' + a.g); colors.eql = a.c; }
    else { poe('robe', 'eqM' + a.g); colors.body = a.c; colors.eqc = a.x ? a.m : shade(a.c, a.g > 1 ? -0.30 : 0.25); colors.eql = '#7a5230'; colors.trim = a.t; }
    if (a.pano) colors.eqc = a.pano; if (a.g > 1 || a.x) tira('scarf'); poe(...(a.x || []));
  }
  if (b) { poe('eqB' + b.g, ...(b.x || [])); colors.shm = b.c; colors.shl = b.couro || mistura('#6a4a30', b.c, 0.22); colors.boots = b.couro ? shade(b.couro, -0.25) : mistura('#4a3222', b.c, b.g < 3 ? 0.25 : 0.12); if (b.pele) colors.eqp = b.pele; }
  if (g) { tira('cape', 'capeEq', 'tr_capa'); colors.capeEq = g.c; poe(g.g === 1 ? 'capeS' : 'capeEq'); if (g.g === 3 && !(a && a.k === 'M' && a.g === 3)) { poe('eqGola'); colors.eqp = g.pele || '#f0ebe0'; } if (g.gem) gem = gem || g.gem; }
  if (s && o.shieldC) { tira('shield'); poe(s.g === 1 ? 'shield1' : s.g === 3 ? 'shield3' : 'shield'); gem = gem || s.gem; }
  if (w && o.weapon) { if (w.g === 3 && EQ_W3.has(o.weapon)) { tira('w_' + o.weapon); poe('w_' + o.weapon + '3'); gem = (!(a && a.x) && w.gem) || gem; } if (w.b) colors._brilho = String(w.b); }
  if (o.weapon === 'arco') poe(parts.some((x) => ['cape', 'capeEq', 'capeS', 'tr_capa'].includes(x)) ? 'aljavaC' : 'aljava');
  colors.eqt = colors.eqt || borda; colors.gema = gem || colors.gema || '#7fe0ff'; colors.eql = colors.eql || '#7a5230';
}
{ const _h = G.heroLook; G.heroLook = function () { const o = _h.call(this); o.eq = eqLook(this.p.equip); return o; }; }
// alguns moradores também vestem as peças novas
const NPC_EQ = { arena: ['cj_aurora_armor', 'cj_sentinela_shoes'], guilda: ['cj_lobo_armor', 'cj_lobo_shoes', 'cj_lobo_garment'], fenda: ['mantoSombras'], ferreiro: ['a_leve_1'], portais: ['a_mistica_5'] };
function npcLook(n) { const L = NPC_EQ[n.id]; if (!L) return n.look; const q = {}; for (const id of L) q[ITEMS[id].type] = { id }; const eq = eqLook(q); if (n.id === 'arena') eq.armor.x = null; return Object.assign({}, n.look, { eq, capeC: q.garment ? '#fff' : n.look.capeC }); }

// ---------- vitrine: personagem em 3D na ficha e na dica dos itens ----------
const Vitrine = {
  vagas: [], n: 0,
  look(cv) {
    const L = G.heroLook(), id = cv.dataset.eq; if (!id || !ITEMS[id]) return L; const it = ITEMS[id], q = Object.assign({}, G.p.equip, { [it.type]: { id, ref: +cv.dataset.ref || 0 } });
    if (it.set && !cv.dataset.so) for (const x of CONJUNTOS[it.set].ids) q[ITEMS[x].type] = { id: x };
    if (it.type === 'weapon') { L.weapon = it.wtype; L.weaponColor = it.icon.c; if (TWO_HANDED.includes(it.wtype)) L.shieldC = null; } if (it.type === 'shield') { L.shieldC = it.icon.c; if (TWO_HANDED.includes(L.weapon)) L.weapon = null; }
    if (it.type === 'garment' || q.garment) L.capeC = ITEMS[q.garment.id].icon.c; if (it.type === 'head') L.hat = it.hat; L.eq = eqLook(q); return L;
  },
  draw(dt) {
    this.t = (this.t || 0) + dt; if (++this.n % 3) return false;
    const cvs = [...document.querySelectorAll('canvas.eqprev')].filter((c) => c.offsetParent || c.getClientRects().length).slice(0, 2);
    if (!cvs.length) { if (this.vagas.length && this.t > 1.5) { this.vagas.forEach((v) => v && v.dispose()); this.vagas = []; } return false; }
    const st = Math.min(0.1, this.t); this.t = 0; if (!VIS3D || !M3D.loaded) { for (const c of cvs) if (!c.dataset.ok) { c.dataset.ok = '1'; const x = c.getContext('2d'); x.save(); x.scale(c.width / 100, c.width / 100); drawHero(x, this.look(c), 'front', 0); x.restore(); } return false; }
    const r = G.renderer; if (!this.s) { const s = this.s = new THREE.Scene(), hl = new THREE.HemisphereLight('#dfeaff', '#a08870', REAL ? 1.25 : 0.7), a = new THREE.DirectionalLight('#ffe6c4', REAL ? 2.9 : 0.6), b = new THREE.DirectionalLight('#8fc0ff', REAL ? 1.6 : 0.2); a.position.set(2, 3, 4); b.position.set(-3, 2, -3); s.add(hl, a, b); s.background = new THREE.Color('#4d6f8c'); this.c = new THREE.PerspectiveCamera(26, 1, 0.1, 50); this.v = new THREE.Vector2(); this.a = 0.4; }
    this.a += st * 0.8; const pr = r.getPixelRatio(), B = r.getDrawingBufferSize(this.v).clone(), sz = r.getSize(this.v).clone(), tm = r.toneMapping, oe = r.outputEncoding, ex = r.toneMappingExposure, au = r.shadowMap.autoUpdate;
    if (REAL) { r.toneMapping = THREE.ACESFilmicToneMapping; r.outputEncoding = THREE.sRGBEncoding; r.toneMappingExposure = 0.95; } r.shadowMap.autoUpdate = false; r.setRenderTarget(null); r.setScissorTest(true);
    cvs.forEach((cv, i) => {
      let h = this.vagas[i]; if (!h) { h = this.vagas[i] = new Hero3D(this.s, this.look(cv), false); h.shadow.visible = false; } else h.setLook(this.look(cv));
      this.vagas.forEach((v, j) => v && (v.root.visible = i === j)); h.shadow.visible = false; h.yaw = h.tyaw = this.a; h.update(st, { heightAt: () => 0 });
      const e = Math.min(1, B.y / cv.height, B.x / cv.width), w = Math.floor(cv.width * e), hh = Math.floor(cv.height * e), T = ITEMS[cv.dataset.eq] ? ITEMS[cv.dataset.eq].type : '', F = T === 'shoes' ? [0.45, 2.9] : T === 'head' ? [1.72, 2.5] : [1.0, 5.3];
      this.c.aspect = w / hh; this.c.position.set(0, F[0] + 0.2, F[1]); this.c.lookAt(0, F[0], 0); this.c.updateProjectionMatrix(); r.setViewport(0, 0, w / pr, hh / pr); r.setScissor(0, 0, w / pr, hh / pr); r.render(this.s, this.c);
      const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(r.domElement, 0, B.y - hh, w, hh, 0, 0, cv.width, cv.height); cv.dataset.ok = '1';
    });
    r.setScissorTest(false); r.setViewport(0, 0, sz.x, sz.y); r.setScissor(0, 0, sz.x, sz.y); r.toneMapping = tm; r.outputEncoding = oe; r.toneMappingExposure = ex; r.shadowMap.autoUpdate = au; return true;
  },
};
{
  const _t = UI.itemTip; UI.itemTip = function (e) {
    let h = _t.call(this, e); const it = ITEMS[e.id]; if (!G.p) return h;
    if (it.set) {
      const S = CONJUNTOS[it.set], n = conjuntoN(G.p, it.set), l = (k, f) => `<span class="${n >= k ? 'g' : 'm'}">${k} peças: ${describeFx(f)}</span>`;
      h += `<br><b class="uq">Conjunto ${S.n} (${n}/3)</b><br>${S.ids.map((id) => `<span class="${EQUIP_SLOTS.some((s) => G.p.equip[s] && G.p.equip[s].id === id) ? 'g' : 'm'}">${ITEMS[id].n}</span>`).join('<br>')}<br>${l(2, S.b2)}<br>${l(3, S.b3)}`;
      h += `<br><span class="m">${S.loja ? `Lojas: ${S.loja.map((t) => MAPS[t].n).join(', ')}. ` : ''}Chefes: ${S.chefes.map((b) => MONSTERS[b].n).join(', ')}.</span>`;
    }
    if (['armor', 'shoes', 'garment', 'shield', 'weapon', 'head'].includes(it.type) && G.map) h = `<div class="tipeq"><canvas class="eqprev" width="220" height="300" data-eq="${e.id}" data-ref="${e.ref || 0}"></canvas><div>${h}</div></div>`;
    return h;
  };
}
