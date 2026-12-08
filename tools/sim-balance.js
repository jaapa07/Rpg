// Simulação de equilíbrio: node tools/sim-balance.js [guerreiro|arqueiro|mago]
// Simulação de equilíbrio: para cada nível, um personagem "típico" contra os monstros da sua faixa.
(function(){const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = path.join(__dirname, '..', 'src');
const ctx = { console, Math, JSON, Object, Array, Date, Number, String, Set, Map, window: {}, document: undefined };
vm.createContext(ctx);
for (const f of ['01-util.js', '02-core.js', '03-classes.js', '04-items.js', '05-monsters.js', '06-maps.js', '10-player.js'])
  vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
const { MONSTERS, MAPS, ITEMS, CLASSES, expNeed, statCost, calcStats, physDamage, magicDamage, mobDamage, newPlayer, MATERIALS } = ctx;
const N = 400; // amostras por média
// monstros que existem em mapas (não chefes), com o nível do mapa
const inMaps = new Set(); for (const id in MAPS) for (const [m] of MAPS[id].spawns) inMaps.add(m);
const mobs = [...inMaps].map((id) => MONSTERS[id]).filter((m) => m && !m.boss);
const BUILDS = {
  guerreiro: { path: ['guardiao', 'cavaleiroRunico'], w: 'espada', prio: { for: 3, vit: 2, agi: 2, des: 1 }, shield: true },
  arqueiro: { path: ['patrulheiro', 'atiradorElite'], w: 'arco', prio: { des: 3, agi: 2, vit: 1, for: 0.4 } },
  mago: { path: ['arcanista', 'arquimago'], w: 'cajado', prio: { int: 3, des: 2, vit: 1 }, magic: true },
};
function bestGen(type, L, extra = () => true) {
  let best = null;
  for (const id in ITEMS) { const it = ITEMS[id]; if (it.type !== type || !it.gen || it.elem || (it.lv || 1) > L || !extra(it)) continue; if (!best || (it.tier || 0) > (ITEMS[best].tier || 0)) best = id; }
  return best;
}
function player(L, B) {
  const p = newPlayer('Sim', {});
  p.baseLv = L; p.cls = L < 10 ? 'aprendiz' : L < 45 ? B.path[0] : B.path[1];
  p.jobLv = Math.min(CLASSES[p.cls].maxJob, L < 10 ? L : L < 45 ? Math.round((L - 9) * 1.15) : Math.round((L - 44) * 1.3));
  let pts = 18; for (let l = 2; l <= L; l++) pts += Math.floor(l / 5) + 3;
  const tot = Object.values(B.prio).reduce((a, b) => a + b, 0);
  // gasta pontos seguindo as proporções da build
  for (let guard = 0; guard < 2000; guard++) {
    let pick = null, low = 1e9;
    for (const s in B.prio) { if (!B.prio[s]) continue; const ratio = p.st[s] / B.prio[s]; if (p.st[s] < 99 && ratio < low && statCost(p.st[s]) <= pts) { low = ratio; pick = s; } }
    if (!pick) break; pts -= statCost(p.st[pick]); p.st[pick]++;
  }
  const ref = L < 20 ? 2 : L < 50 ? 4 : 6;
  const eq = (slot, id) => { if (id) p.equip[slot] = { id, ref, ess: [] }; };
  eq('weapon', bestGen('weapon', L, (it) => it.wtype === B.w));
  eq('armor', bestGen('armor', L)); eq('shoes', bestGen('shoes', L)); eq('garment', bestGen('garment', L));
  if (B.shield) eq('shield', bestGen('shield', L));
  // passivas principais da linhagem no nível ~máximo proporcional
  for (const c of [p.cls]) for (const sid of (CLASSES[c].skills || [])) { const sk = ctx.SKILLS[sid]; if (sk && sk.type === 'passive') p.skills[sid] = Math.min(sk.max, Math.ceil(p.jobLv / 5)); }
  return p;
}
function fight(L, B) {
  const p = player(L, B), D = calcStats(p);
  const set = mobs.filter((m) => m.lv >= L - 3 && m.lv <= L + 2);
  if (!set.length) return null;
  let ttk = 0, taken = 0, xp = 0, cnt = 0;
  for (const md of set) {
    const mob = { def: md, elite: false, enraged: false };
    let dmg = 0;
    for (let i = 0; i < N; i++) { const r = B.magic ? ['fogo','agua','vento','terra'].map((e) => magicDamage(D, mob, 1.6, e)).sort((a, b) => b.dmg - a.dmg)[0] : physDamage(D, mob); dmg += r.miss ? 0 : r.dmg; }
    dmg /= N;
    const dps = B.magic ? dmg / Math.max(0.6, 1.4 * D.castMul + 0.35) : dmg * D.aspd;
    const t = md.hp / Math.max(1, dps);
    let md2 = 0; for (let i = 0; i < N; i++) { const r = mobDamage(mob, D, false); md2 += r.miss ? 0 : r.dmg; } md2 /= N;
    const mobDps = md2 / (md.aspd || 1.6);
    let mul = 1; const diff = L - md.lv; if (diff > 15) mul = 0.4; else if (diff > 10) mul = 0.7; else if (diff < -5) mul = 1.15;
    ttk += t; taken += mobDps * (B.magic ? t * 0.5 : t); xp += md.exp * mul; cnt++;
  }
  ttk /= cnt; taken /= cnt; xp /= cnt;
  const kills = expNeed(L) / xp, minutes = kills * (ttk + 4) / 60;
  return { L, cls: p.cls, atk: B.magic ? D.matk : D.atk, hp: D.maxHp, ttk, takenPct: taken / D.maxHp * 100, kills, minutes };
}
if (require.main !== module) { module.exports = { BUILDS, player, mobs, calcStats, ctx, fight }; return; }
const only = process.argv[2];
for (const [bn, B] of Object.entries(BUILDS)) {
  if (only && only !== bn) continue;
  console.log(`\n== ${bn} ==   L  classe            ATQ    HP    TTK(s)  dano/kill%HP  kills/nível  min/nível`);
  let total = 0;
  for (let L = 1; L <= 98; L++) {
    const r = fight(L, B); if (!r) continue; total += r.minutes;
    if (L % 4 === 1 || L > 90) console.log(`   ${String(L).padStart(3)}  ${r.cls.padEnd(16)} ${String(r.atk).padStart(5)} ${String(r.hp).padStart(6)}  ${r.ttk.toFixed(1).padStart(6)}  ${r.takenPct.toFixed(1).padStart(10)}  ${r.kills.toFixed(0).padStart(10)}  ${r.minutes.toFixed(1).padStart(8)}`);
  }
  console.log(`   total até 99 ≈ ${(total / 60).toFixed(1)} h de combate`);
}
})();
