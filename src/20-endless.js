// ===== Fenda Infinita: masmorra sem fim para o fim de jogo (a partir do nível 60) =====
// Cada andar sobe o nível dos monstros; a cada 5 andares, um chefe. O recorde fica salvo e libera atalhos.
const FENDA_MIN_LV = 60;
const FENDA_BIOMES = ['cripta', 'cristal', 'magma', 'abismo', 'fungica', 'navio', 'temploJade', 'fortaleza', 'observatorio', 'templo', 'mina', 'piramide', 'toca'];
const Endless = {
  lvOf(floor) { return FENDA_MIN_LV + (floor - 1) * 2; },
  pool(floor) {
    const L = Math.min(this.lvOf(floor), 99), r = mulberry32(9100 + floor * 7);
    const all = Object.keys(MONSTERS).filter((id) => { const m = MONSTERS[id]; return !m.boss && m.lv >= L - 12 && m.lv <= L; });
    const out = []; while (out.length < 4 && all.length) out.push(all.splice(Math.floor(r() * all.length), 1)[0]);
    return out;
  },
  def(floor, town) {
    const b = FENDA_BIOMES[(floor - 1) % FENDA_BIOMES.length], id = 'fenda' + floor, L = this.lvOf(floor);
    MAPS[id] = Object.assign({}, BIOMES[b], { id, n: `Fenda Infinita — Andar ${floor}`, dungeon: 'fenda', endless: true, floor, lv: `${L}${L > 99 ? ' (+)' : ''}`, size: 76, seed: 7000 + floor * 31, portals: [{ to: town, side: 'S' }], spawns: spawnCounts(this.pool(floor), 84), boss: null, biome: b, music: 'fenda' });
    return id;
  },
  // monstros mais fortes conforme o andar (acima do nível original deles)
  mobOpts(id) {
    const f = G.fenda ? G.fenda.floor : 1, L = this.lvOf(f), d = MONSTERS[id], dl = Math.max(0, L - d.lv);
    return { hpMul: (1 + 0.09 * dl) * (1 + f * 0.012) * (d.boss ? 0.8 : 1), atkMul: (1 + 0.05 * dl) * (1 + f * 0.006), hitAdd: Math.round(dl * 1.5), expMul: 1 + 0.08 * dl + f * 0.01, lv: Math.max(d.lv, Math.min(99, L)) };
  },
  talk() {
    const p = G.p;
    if (p.baseLv < FENDA_MIN_LV) return UI.dialog('Guardiã da Fenda', `Sinto a Fenda pulsar sob a cidade... mas ela devoraria você agora. Volte quando chegar ao <b>nível ${FENDA_MIN_LV}</b> (você está no ${p.baseLv}).`, [{ t: 'Entendi' }]);
    const cp = p.fendaMax >= 5 ? Math.floor(p.fendaMax / 5) * 5 + 1 : 1;
    const btn = [{ t: 'Entrar no andar 1', f: () => this.enter(1) }];
    if (cp > 1) btn.unshift({ t: `Continuar do andar ${cp}`, f: () => this.enter(cp) });
    btn.push({ t: 'Depois' });
    UI.dialog('Guardiã da Fenda', `A <b>Fenda Infinita</b> não tem fundo. Cada andar é mais perigoso que o anterior, e a cada <b>5 andares</b> um chefe guarda a passagem. Derrote os monstros do andar para descer.<br><br>Recompensas: zeny, EXP e chance de <b>equipamentos únicos</b> (garantidos nos andares de chefe). Depois do nível 99, a EXP vira <b>Nível Lenda</b>.<br><br>Seu recorde: <b>andar ${p.fendaMax || 0}</b>. Você pode recomeçar de 5 em 5 andares já vencidos.`, btn);
  },
  enter(floor) {
    const town = G.map.def.endless ? (G.fenda && G.fenda.town) || G.p.save : G.map.id;
    G.fenda = { floor, kills: 0, need: 0, town, boss: null, cleared: false };
    const id = this.def(floor, town);
    Audio.fx('portal'); G.fx.pillar(G.hero.pos, '#b07cff', 4, 0.6);
    G.loadMap(id);
    const total = MAPS[id].spawns.reduce((a, s) => a + s[1], 0);
    G.fenda.need = Math.max(12, Math.round(total * 0.6));
    UI.log(`🌀 Fenda Infinita — andar ${floor}: derrote ${G.fenda.need} monstros${floor % 5 === 0 ? ' e o chefe que aparecerá' : ''}.`, 'boss');
    Ev.emit('fenda', floor);
  },
  onKill(mob) {
    const F = G.fenda; if (!F || !G.map.def.endless) return;
    if (F.boss && mob === F.boss) { this.clear(); return; }
    F.kills++;
    if (F.kills >= F.need && !F.cleared && !F.boss) {
      if (F.floor % 5 === 0) this.spawnBoss(); else this.clear();
    }
    UI.dirty = true;
  },
  spawnBoss() {
    const F = G.fenda, L = Math.min(99, this.lvOf(F.floor)), r = mulberry32(F.floor * 13);
    const list = ALL_BOSSES.filter((id) => MONSTERS[id].lv <= L + 5).sort((a, b) => MONSTERS[b].lv - MONSTERS[a].lv).slice(0, 8);
    const id = list[Math.floor(r() * list.length)] || 'devorador';
    const s = G.map.randomSpawn(G.hero.pos, 12);
    F.boss = G.spawnMob(id, s.x, s.z, false);
    UI.banner('⚠ ' + MONSTERS[id].n, `Guardião do andar ${F.floor}`); UI.log(`⚠ ${MONSTERS[id].n} guarda a passagem do andar ${F.floor}!`, 'boss'); Audio.fx('boss');
  },
  clear() {
    const F = G.fenda, p = G.p; if (F.cleared) return; F.cleared = true;
    const first = F.floor > p.fendaMax; p.fendaMax = Math.max(p.fendaMax, F.floor);
    const z = Math.round(350 * F.floor * (1 + F.floor * 0.04)) * (F.floor % 5 === 0 ? 3 : 1);
    p.zeny += z;
    G.gainExp(Math.round(expNeed(Math.min(98, p.baseLv)) * (F.floor % 5 === 0 ? 0.25 : 0.08)), Math.round(jobNeed(Math.min(p.jobLv, 60), CLASSES[p.cls].tier) * 0.1));
    let loot = '';
    if (F.floor % 5 === 0 || Math.random() < 0.18) {
      const L = Math.min(99, this.lvOf(F.floor)) + 6;
      const uq = Object.keys(ITEMS).filter((id) => ITEMS[id].unique && (ITEMS[id].lv || 1) <= L);
      if (uq.length) { const id = uq[Math.floor(Math.random() * uq.length)]; addItem(p, id, 1); loot = ` e <b>${ITEMS[id].n}</b>`; UI.log(`🎁 Baú da Fenda: ${ITEMS[id].n}!`, 'rare'); }
    }
    Audio.fx('levelup'); G.fx.levelUp(G.hero.pos, '#b07cff');
    Ev.emit('fenda', F.floor);
    G.save();
    UI.dialog(`Andar ${F.floor} concluído!`, `Você ganhou <b>${fmt(z)} zeny</b>${loot}.${first ? `<br>🏅 Novo recorde: <b>andar ${F.floor}</b>!` : ''}<br><br>Descer mais fundo?`, [
      { t: `Descer ao andar ${F.floor + 1}`, f: () => this.enter(F.floor + 1) },
      { t: 'Voltar à cidade', f: () => { G.fenda = null; G.loadMap(F.town || p.save); } },
      { t: 'Ficar aqui' },
    ]);
  },
  tracker() { const F = G.fenda; if (!F || !G.map || !G.map.def.endless) return ''; return `<div class="fendatr">🌀 Andar ${F.floor}: ${F.cleared ? '<b>concluído</b>' : F.boss ? '<b>derrote o chefe!</b>' : `<b>${Math.min(F.kills, F.need)}/${F.need}</b>`}</div>`; },
};
Ev.on('kill', (mob) => Endless.onKill(mob));
Ev.on('map', (id, d) => { if (!d.endless) G.fenda = null; });
