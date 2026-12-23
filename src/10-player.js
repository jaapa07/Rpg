// ===== Estado do personagem, atributos derivados, inventário e fórmulas de combate =====
const EQUIP_SLOTS = ['weapon', 'shield', 'head', 'armor', 'garment', 'shoes', 'acc1', 'acc2'];
const slotFor = (it) => it.type === 'acc' ? 'acc' : it.type;
function newPlayer(name, look) {
  return {
    v: 2, name, cls: 'aprendiz', baseLv: 1, jobLv: 1, exp: 0, jexp: 0,
    st: { for: 5, agi: 5, vit: 5, int: 5, des: 5, sor: 5 }, statPts: 18, skillPts: 0,
    hp: 60, sp: 15, zeny: 500, skills: {}, inv: [], storage: [], equip: Object.fromEntries(EQUIP_SLOTS.map((s) => [s, null])),
    hotbar: [null, null, null, null, null, null, null, { kind: 'item', id: 'pocaoVermelha' }, { kind: 'item', id: 'asaRetorno' }],
    look, map: 'vila', x: 32, z: 38, save: 'vila', visited: ['vila'], quests: [], kills: {}, cards: {}, bossTimers: {}, playTime: 0, pet: null, pets: [],
    origin: 'campones', diff: 'normal', talents: [], story: { ch: 0, step: 0, prog: 0, light: 0, shadow: 0, choices: [] }, storyFx: [],
    opts: { autoLoot: true, music: true, sfx: true, showNames: true },
    tut: { step: 0, done: false, n: 0 }, ach: {}, title: null, cnt: {}, legend: 0, legendExp: 0, fendaMax: 0,
  };
}
// migra saves antigos
function migratePlayer(p) {
  p.bossTimers=p.bossTimers||{};p.equip = p.equip || {}; p.inv = p.inv || []; p.visited = p.visited || ['vila']; p.skills = p.skills || {}; p.hotbar = p.hotbar || []; p.kills = p.kills || {}; p.quests = p.quests || []; p.opts = p.opts || {};
  for (const s of EQUIP_SLOTS) if (!(s in p.equip)) p.equip[s] = null;
  if (p.equip.acc) { p.equip.acc1 = p.equip.acc; delete p.equip.acc; }
  p.talents = p.talents || []; p.storyFx = p.storyFx || []; p.diff = p.diff || 'normal'; p.origin = p.origin || null; p.story = p.story || { ch: 0, step: 0, prog: 0, light: 0, shadow: 0, choices: [] };
  if (!p.tut) p.tut = { step: 0, done: p.baseLv > 3, n: 0 };
  p.ach = p.ach || {}; p.cnt = p.cnt || {}; p.legend = p.legend || 0; p.legendExp = p.legendExp || 0; p.fendaMax = p.fendaMax || 0; if (p.title && !(typeof TITLES !== 'undefined' && TITLES[p.title])) p.title = null;
  p.storage = p.storage || []; p.cards = p.cards || {}; p.save = p.save || 'vila'; p.pets = p.pets || [];
  const okItem = (e) => e && ITEMS[e.id];
  p.inv = p.inv.filter(okItem); p.storage = p.storage.filter(okItem);
  for (const s of EQUIP_SLOTS) if (p.equip[s] && !okItem(p.equip[s])) p.equip[s] = null;
  if (!Object.hasOwn(MAPS,p.map)) { p.map = 'vila'; p.x = 32; p.z = 38; }
  p.visited = p.visited.filter((m) => MAPS[m]);
  if (!CLASSES[p.cls]) p.cls = 'aprendiz';
  for (const k in p.skills) if (!SKILLS[k]) delete p.skills[k];
  p.hotbar = p.hotbar.map((h) => h && ((h.kind === 'item' && ITEMS[h.id]) || (h.kind === 'skill' && SKILLS[h.id])) ? h : null);
  p.v = 2; return p;
}
function starterKit(p) {
  addItem(p, 'pocaoVermelha', 15); addItem(p, 'macaVerde', 10); addItem(p, 'asaRetorno', 3); addItem(p, 'ervaVerde', 3);
  const w = addItem(p, 'w_adaga_0', 1), a = addItem(p, 'a_leve_0', 1), b = addItem(p, 'b_0', 1);
  p.equip.weapon = w; p.equip.armor = a; p.equip.shoes = b;
  removeInv(p, w); removeInv(p, a); removeInv(p, b);
}
const isStack = (id) => { const t = ITEMS[id].type; return t === 'use' || t === 'etc' || t === 'essence' || t === 'ore'; };
function addItem(p, id, qty = 1, list = p.inv) {
  if (!ITEMS[id]) return null;
  if (isStack(id)) {
    let e = list.find((e) => e.id === id);
    if (e) e.qty += qty; else { e = { id, qty }; list.push(e); }
    return e;
  }
  let last = null;
  for (let i = 0; i < qty; i++) { last = { id, uid: uid(), ref: 0, ess: [] }; list.push(last); }
  return last;
}
function removeInv(p, entry, qty, list = p.inv) {
  const i = list.indexOf(entry); if (i < 0) return;
  if (entry.qty != null && qty != null && entry.qty > qty) entry.qty -= qty; else list.splice(i, 1);
}
function countItem(p, id) { const e = p.inv.find((e) => e.id === id); return e ? e.qty || 1 : 0; }
function takeItem(p, id, n) { const e = p.inv.find((e) => e.id === id); if (!e || (e.qty || 1) < n) return false; removeInv(p, e, n); return true; }
function itemName(e) {
  const it = ITEMS[e.id]; let n = it.n;
  if (e.ref) n = `+${e.ref} ` + n;
  if (it.slots != null && !isStack(e.id) && it.slots > 0) n += ` [${it.slots}]`;
  return n;
}

function addFx(acc, fx, mult = 1) {
  for (const k in fx) {
    const v = fx[k];
    if (typeof v === 'object') { acc[k] = acc[k] || {}; for (const kk in v) acc[k][kk] = (acc[k][kk] || 0) + v[kk] * mult; }
    else if (typeof v === 'number') acc[k] = (acc[k] || 0) + v * mult;
  }
}
const refineAtk = (t) => 2 + Math.floor(t * 0.9);
function calcStats(p, buffs = [], status = {}) {
  const cls = CLASSES[p.cls], b = {};
  for (const slot of EQUIP_SLOTS) {
    const e = p.equip[slot]; if (!e) continue; const it = ITEMS[e.id];
    if (it.bonus) addFx(b, it.bonus);
    if (it.resist) addFx(b, { resist: it.resist });
    for (const es of e.ess || []) if (ITEMS[es]) addFx(b, ITEMS[es].fx);
  }
  if (typeof conjuntoFx !== 'undefined') for (const f of conjuntoFx(p)) addFx(b, f);
  for (const sid in p.skills) { const sk = SKILLS[sid], lv = p.skills[sid]; if (sk && sk.type === 'passive' && lv > 0) addFx(b, sk.passive(lv)); }
  if (p.origin && ORIGINS[p.origin]) addFx(b, ORIGINS[p.origin].fx);
  for (const t of p.talents || []) if (TALENTS[t]) addFx(b, TALENTS[t].fx);
  for (const f of p.storyFx || []) addFx(b, f);
  if (p.pet && PETS[p.pet]) addFx(b, PETS[p.pet].bonus, 1 + (b.petPct || 0) / 100);
  if (p.title && typeof TITLES !== 'undefined' && TITLES[p.title]) addFx(b, TITLES[p.title].fx);
  if (p.legend) { const L = Math.min(200, p.legend); addFx(b, { atkPct: L * 0.4, matkPct: L * 0.4, maxHpPct: L * 0.4, def: L * 0.3, mdef: L * 0.3 }); }
  let welemBuff = null;
  for (const bf of buffs) { addFx(b, bf.fx); if (bf.welem) welemBuff = bf.welem; }
  const D = { bonus: b };
  for (const s of STATS) D[s] = p.st[s] + (b[s] || 0);
  const w = p.equip.weapon ? ITEMS[p.equip.weapon.id] : null;
  D.wtype = w ? w.wtype : 'punho';
  D.welem = welemBuff || (w && w.elem ? w.elem : 'neutro');
  const wref = p.equip.weapon ? p.equip.weapon.ref : 0, wt = w ? w.tier || 0 : 0;
  const watk = w ? w.atk + wref * refineAtk(wt) + (wref > 7 ? (wref - 7) * refineAtk(wt) : 0) : 0;
  const ranged = isRangedW(D.wtype);
  const main = ranged ? D.des : D.for, sec = ranged ? D.for : D.des;
  const mast = 1 + ((b.wmast && b.wmast[D.wtype]) || 0) / 100;
  D.atk = Math.floor((main + Math.pow(Math.floor(main / 10), 2) + Math.floor(sec / 5) + Math.floor(D.sor / 5) + p.baseLv / 4 + watk * (1 + main / 200) + (b.atk || 0)) * (1 + (b.atkPct || 0) / 100) * mast * (ranged ? 0.92 : 1.08));
  const wmatk = w && w.matk ? w.matk + wref * refineAtk(wt) : 0;
  D.matk = Math.floor((D.int * 1.2 + Math.pow(Math.floor(D.int / 7), 2) + p.baseLv / 4 + wmatk * (1 + D.int / 200) + (b.matk || 0)) * (1 + (b.matkPct || 0) / 100));
  let def = 0, mdef = 0;
  for (const slot of ['armor', 'head', 'shield', 'garment', 'shoes']) { const e = p.equip[slot]; if (!e) continue; const it = ITEMS[e.id]; def += (it.def || 0) + e.ref * (slot === 'armor' ? 1.5 : 1); mdef += it.mdef || 0; }
  D.def = Math.floor(def + (b.def || 0));
  D.vitDef = Math.floor(D.vit * 0.5 + p.baseLv * 0.2);
  D.mdef = Math.floor(mdef + D.int / 2 + (b.mdef || 0));
  // corpo a corpo ganha precisão com FOR (arcos já dependem de DES para dano e precisão)
  D.hit = Math.floor(p.baseLv + D.des + D.sor / 3 + 10 + (ranged ? 0 : D.for / 4) + (b.hit || 0)) - (status.cego ? 25 : 0);
  D.flee = Math.floor(p.baseLv + D.agi + D.sor / 5 + 10 + (b.flee || 0)) - (status.cego ? 15 : 0);
  D.crit = Math.round((1 + D.sor * 0.3 + (b.crit || 0)) * 10) / 10;
  D.aspd = Math.min(5, cls.aspd * WEAPON_ASPD[D.wtype] * (p.equip.shield ? 0.95 : 1) * (1 + D.agi * 0.012 + D.des * 0.003) * (1 + (b.aspdPct || 0) / 100));
  D.maxHp = Math.floor(((40 + cls.hp * p.baseLv + cls.hp * p.baseLv * p.baseLv * 0.06) * (1 + D.vit / 100) + (b.maxHp || 0)) * (1 + (b.maxHpPct || 0) / 100));
  D.maxSp = Math.floor(((12 + cls.sp * p.baseLv * 1.2) * (1 + D.int / 100) + (b.maxSp || 0)) * (1 + (b.maxSpPct || 0) / 100));
  D.range = ranged ? (D.wtype === 'pistola' ? 6.5 : 7) + (b.range || 0) : D.wtype === 'lanca' ? 2.2 : D.wtype === 'chicote' ? 2.6 : 1.6;
  D.moveSpd = 4.3 * Math.max(0.4, 1 + (b.moveSpd || 0) / 100) * (status.lento ? 0.6 : 1);
  D.castMul = Math.max(0.15, (1 - D.des / 150) * (1 - (b.castPct || 0) / 100));
  D.hpRegen = (D.maxHp * 0.012 + D.vit * 0.3 + 1) * (1 + (b.hpRegenPct || 0) / 100);
  D.spRegen = (D.maxSp * 0.02 + D.int * 0.25 + 1) * (1 + (b.spRegenPct || 0) / 100);
  D.race = b.race || {}; D.resist = b.resist || {}; D.raceRes = b.raceRes || {}; D.elemDmg = b.elemDmg || {};
  D.resistAll = b.resistAll || 0; D.double = b.double || 0; D.sizeFix = !!b.sizeFix; D.poisonChance = b.poisonChance || 0;
  D.dropPct = b.dropPct || 0; D.zenyPct = b.zenyPct || 0; D.discount = Math.min(30, b.discount || 0); D.sellPct = b.sellPct || 0;
  D.statusRes = Math.min(80, D.vit * 0.6 + D.sor * 0.2);
  D.expPct = b.expPct || 0; D.potionPct = b.potionPct || 0;
  const DF = DIFFICULTY[p.diff] || DIFFICULTY.normal; D.diffDmg = DF.mobDmg; D.diffExp = DF.exp; D.diffDrop = DF.drop;
  return D;
}

// ---- Fórmulas de dano ----
function physDamage(D, mob, mult = 1, elem = null, opts = {}) {
  const md = mob.def;
  const critChance = opts.noCrit ? 0 : D.crit + (opts.critBonus || 0);
  const crit = Math.random() * 100 < critChance;
  if (!crit && !opts.sure) {
    const chance = clamp(80 + D.hit - md.flee, 5, 100);
    if (Math.random() * 100 >= chance) return { miss: true, dmg: 0 };
  }
  let dmg = D.atk * rand(0.9, 1.1) * mult;
  if (!D.sizeFix) dmg *= WEAPON_SIZE[D.wtype][md.size];
  const el = elem || D.welem;
  dmg *= elemMod(el, md.elem);
  dmg *= 1 + ((D.race[md.race] || 0) + (D.elemDmg[md.elem] || 0)) / 100;
  if (crit) dmg *= 1.4; else dmg *= 100 / (100 + md.def);
  return { dmg: Math.max(1, Math.round(dmg)), crit, elem: el };
}
function magicDamage(D, mob, mult = 1, elem = 'neutro') {
  const md = mob.def;
  let dmg = D.matk * rand(0.92, 1.08) * mult * elemMod(elem, md.elem);
  dmg *= 1 + ((D.race[md.race] || 0) + (D.elemDmg[md.elem] || 0)) / 100;
  dmg *= 100 / (100 + md.mdef);
  return { dmg: Math.max(1, Math.round(dmg)), crit: false, elem };
}
function mobDamage(mob, D, magic = false) {
  const md = mob.def;
  if (!magic) {
    const chance = clamp(80 + md.hit + (mob.hitAdd || 0) - D.flee, 5, 95);
    if (Math.random() * 100 >= chance) return { miss: true, dmg: 0 };
  }
  let dmg = rand(md.atk[0], md.atk[1]) * (mob.atkMul || 1) * (mob.enraged ? 1.25 : 1) * (mob.elite ? 1.5 : 1) * (D.diffDmg || 1);
  if (magic) dmg = dmg * 1.05 * 100 / (100 + D.mdef);
  else dmg = dmg * 120 / (120 + D.def * 2) - D.vitDef;
  const atkElem = magic && md.caster ? md.caster : md.elem;
  dmg *= 1 - clamp((D.resist[atkElem] || 0) + D.resistAll, 0, 80) / 100;
  dmg *= 1 - clamp(D.raceRes[md.race] || 0, 0, 60) / 100;
  return { dmg: Math.max(1, Math.round(dmg)), elem: atkElem };
}
