// ===== Jornada: Guilda dos Caçadores (procurados), Mirantes do continente, Maestria do bestiário e painel de progresso =====
// Tudo fica em p.jr (salvo junto com o personagem). Tecla G abre a Jornada.

const FIELD_MAPS = MAP_ORDER.filter((id) => { const d = MAPS[id]; return d && !d.town && !d.dungeon && !d.endless && !d.trial && !d.arena && d.lv && d.lv !== '—'; });
const mapRange = (id) => { const s = String(MAPS[id].lv).split(/[–-]/).map((x) => parseInt(x)); return [s[0] || 1, s[1] || s[0] || 1]; };
const GUILD_RANKS = [['E', 0, '#9a9a9a'], ['D', 3, '#7be38f'], ['C', 8, '#5ab8ff'], ['B', 15, '#b07cff'], ['A', 25, '#ffb43b'], ['S', 40, '#ff5a7a']];
const MASTER_N = 50, MASTER_BOSS = 3;
const EPITHETS = ['Cicatriz', 'Dente-de-Ferro', 'Olho-Rubro', 'Casca-Grossa', 'Pé-Ligeiro', 'Rabo-de-Brasa', 'Uivo-Longo', 'Garra-Negra', 'Velho Rancoroso', 'Sombra Faminta', 'Rei do Atalho', 'Chifre-Torto', 'Meia-Noite', 'Barriga-Funda', 'Espinho', 'Trovão Pequeno', 'Ladrão de Mel', 'Pesadelo das Hortas', 'Mordida Fria', 'Coração de Pedra', 'Sem-Medo', 'Língua-Afiada', 'Fumaça', 'Andarilho Torto'];

// lore dos mirantes (um por mapa de campo)
const MIRANTE_LORE = {
  prado: 'Daqui se vê a Vila Aurora inteira. Dizem que as primeiras flores do prado nasceram onde a fundadora da vila deixou cair suas sementes ao fugir de uma tempestade.',
  campos: 'Os Campos Dourados alimentam três cidades. Na colheita, os camponeses deixam um feixe de trigo para os coelhos — "para que deixem o resto em paz".',
  pomar: 'As árvores do Pomar Encantado dão frutos fora de época. Os mais velhos juram que é porque alguém, há muito tempo, plantou uma estrela caída aqui.',
  colinas: 'As colinas escondem tocas de goblins ligadas por túneis. Eles não constroem: só "pegam emprestado" e esquecem de devolver.',
  cervos: 'Os cervos deste bosque nunca fogem de crianças. Um velho tratado entre caçadores e druidas proíbe a caça aqui desde antes dos mapas.',
  bosque: 'As árvores do Bosque Sussurrante conversam entre si pelo vento. Quem fica quieto por muito tempo começa a entender palavras soltas.',
  lagoa: 'A Lagoa Espelhada reflete o céu de amanhã. Os pescadores olham a água antes de decidir se vão sair de barco.',
  mangue: 'No mangue, as raízes guardam barcos inteiros. Cada maré traz algo novo — e leva algo de volta.',
  praia: 'Os corais da praia mudam de cor conforme o humor do mar. Vermelho é dia de ficar em casa.',
  outonal: 'No Bosque Outonal é sempre outono. Um mago tentou parar o tempo para não perder a estação favorita, e conseguiu… só aqui.',
  savana: 'A terra vermelha da savana guarda pegadas de bichos que ninguém nunca viu vivos. São grandes demais para caber em qualquer bestiário.',
  fungos: 'Os cogumelos gigantes brilham à noite e se comunicam por debaixo da terra. Uma colônia aqui é mais velha que qualquer reino.',
  arquipelago: 'Algumas "ilhas" do arquipélago são tartarugas dormindo. Os mapas da região precisam ser refeitos a cada século.',
  selva: 'A Selva Esmeralda cresce tão rápido que as trilhas somem em uma semana. Os guias marcam o caminho com fitas que as aves roubam.',
  recife: 'O Recife Cintilante acende quando as medusas dançam. Marinheiros usam o brilho como farol nas noites sem lua.',
  oasis: 'O oásis muda de lugar a cada tempestade de areia. Só os escaravelhos sabem onde ele vai aparecer.',
  planalto: 'As pedras do planalto foram empilhadas por golens antigos, que ainda acordam para conferir se ninguém mexeu na ordem.',
  pantano: 'O Pântano Sombrio engoliu uma cidade inteira. Em noites calmas, ainda se ouve o sino da torre debaixo do lodo.',
  sal: 'O Deserto de Sal já foi um mar. Os peixes que não conseguiram ir embora viraram pedra — e alguns ainda piscam.',
  dunas: 'As Dunas de Âmbar cantam quando o vento muda. Os nômades afinam seus instrumentos por esse som.',
  estepe: 'Na Estepe Ventosa o vento nunca para. Os grifos usam as correntes para cruzar o continente sem bater as asas.',
  canion: 'As paredes do Cânion Escarlate guardam desenhos de um povo que domava escorpiões. Nenhum deles sobreviveu para explicar como.',
  brejo: 'O Brejo dos Lamentos tem esse nome por causa dos sapos. Ou pelo menos é o que todos preferem acreditar.',
  sakura: 'As cerejeiras florescem o ano todo porque uma raposa de nove caudas prometeu ao bosque uma primavera sem fim.',
  naufragios: 'Cada navio na Costa dos Naufrágios tem um capitão que ainda não aceitou ter afundado.',
  vale: 'A névoa do vale esconde caminhos que só existem enquanto ninguém olha diretamente para eles.',
  tempestade: 'Os raios da Planície Tempestuosa caem sempre nos mesmos pontos. Ferreiros vêm de longe buscar o metal fundido ali.',
  tundra: 'Os lobos da tundra uivam em coro para avisar as aldeias da nevasca. Ninguém sabe quem os ensinou.',
  jade: 'As montanhas de jade foram esculpidas por monges que levaram mil anos para terminar uma única escada.',
  abissal: 'Do alto, o Recife Abissal parece um buraco sem fundo. Lá embaixo, dizem, há luzes que não vêm do sol.',
  pico: 'Do Pico Nevado dá para ver três reinos e meio. O meio reino é disputado até hoje.',
  vulcao: 'As Terras Vulcânicas são quentes demais para neve e frias demais para lava parar de correr. Nada aqui fica quieto.',
  petrificada: 'As árvores da Floresta Petrificada viraram pedra num só dia. Os elementais da terra fingem não saber o porquê.',
  geleira: 'A Geleira Eterna guarda criaturas presas no gelo há milênios. Algumas parecem estar só esperando o degelo.',
  gigantes: 'As pegadas na Terra dos Gigantes formam lagos. Os gigantes de hoje são os netos pequenos dos de antigamente.',
  ruinas: 'As Ruínas Sombrias foram a capital de um rei que trocou sua sombra por poder. A sombra ficou; o rei, não.',
  lunar: 'O Bosque Lunar só é visível de verdade em noites de lua cheia. Nas outras, você anda por ele sem perceber.',
  jardim: 'O Jardim Suspenso flutua sobre nuvens presas por raízes. Ninguém sabe quem o plantou, só quem cuida: a Guardiã.',
  cristalPantano: 'No Pântano Cristalino, a lama vira cristal ao luar. Os olhos que brilham na água não são reflexos.',
  cume: 'O Cume Celestial toca o céu. Os anjos daqui não descem: quem quiser falar com eles tem que subir.',
  fiorde: 'O Fiorde Congelado é a porta do norte. Quem atravessa sem permissão dos ursos polares volta a nado.',
  ruinasCelestes: 'As Ruínas Celestes caíram do céu numa guerra antiga. Ainda há portas abertas para lugar nenhum.',
  estelar: 'No Abismo Estelar as estrelas estão perto o bastante para tocar. Elas são mais quentes, e mais tristes, do que parecem.',
};

// itens da guilda
U('tonicoCacador', 'Tônico do Caçador', 3000, { food: { expPct: 15, dropPct: 10 }, dur: 1200 }, { t: 'potion', c: '#ff8a3a' }, '+15% de EXP e +10% de chance de drop por 20 minutos.');
U('tomoAtributo', 'Tomo do Veterano', 20000, { tomo: true }, { t: 'scroll', c: '#ffd04a' }, 'Lições da Guilda dos Caçadores. Ao usar, ganha +1 ponto de atributo permanente.');
if (MONSTERS.raposaCelestial) {
  MOUNTS.raposaGuilda = { n: 'Raposa Celestial da Guilda', mob: 'raposaCelestial', spd: 60, sc: 1.75, glow: true };
  U('apito_raposaGuilda', 'Apito: Raposa Celestial', 50000, { mount: 'raposaGuilda' }, { t: 'wing', c: '#fff0c0' }, 'Ensina a montaria Raposa Celestial da Guilda (+60% de movimento). Exclusiva do rank S da Guilda dos Caçadores.');
}
Object.assign(TITLES, {
  cacadorRecompensas: { n: 'Caçador(a) de Recompensas', d: '+4% de drop e +6% de zeny', fx: { dropPct: 4, zenyPct: 6 } },
  lendaGuilda: { n: 'Lenda da Guilda', d: '+5% de ATQ, ATQ mágico e EXP', fx: { atkPct: 5, matkPct: 5, expPct: 5 } },
  cartografo: { n: 'Cartógrafo(a)', d: '+6% de movimento e +6% de EXP', fx: { moveSpd: 6, expPct: 6 } },
  mestreCaca: { n: 'Mestre da Caça', d: '+3% de crítico e +3% de ATQ', fx: { crit: 3, atkPct: 3 } },
  viajante: { n: 'Viajante Incansável', d: '+4% de HP, SP e EXP', fx: { maxHpPct: 4, maxSpPct: 4, expPct: 4 } },
  lendaAurora: { n: 'Lenda de Aurora', d: '+5 em todos os atributos e +5% de ATQ e ATQ mágico', fx: { for: 5, agi: 5, vit: 5, int: 5, des: 5, sor: 5, atkPct: 5, matkPct: 5 } },
});

const Journey = {
  D() {
    const p = G.p; const j = p.jr || (p.jr = {});
    j.b = j.b || []; j.bDone = j.bDone || 0; j.ins = j.ins || 0; j.marcos = j.marcos || []; j.tomos = j.tomos || 0; j.rank = j.rank || 0;
    return j;
  },
  rankOf(n) { let r = 0; GUILD_RANKS.forEach(([, need], i) => { if (n >= need) r = i; }); return r; },
  // ---------- procurados ----------
  genBounty(excl) {
    const p = G.p, L = p.baseLv, used = new Set(excl);
    let cand = FIELD_MAPS.filter((id) => { const [lo, hi] = mapRange(id); return lo <= L + 3 && hi >= L - 3 && !used.has(id); });
    if (cand.length < 2) cand = FIELD_MAPS.filter((id) => !used.has(id)).sort((a, b) => Math.abs(mapRange(a)[0] - L) - Math.abs(mapRange(b)[0] - L)).slice(0, 4);
    const map = cand[Math.floor(Math.random() * cand.length)];
    const mobs = (MAPS[map].spawns || []).map((s) => s[0]).filter((id) => MONSTERS[id] && !MONSTERS[id].boss);
    if (!mobs.length) return null;
    const mob = mobs[Math.floor(Math.random() * mobs.length)];
    return { map, mob, ep: EPITHETS[Math.floor(Math.random() * EPITHETS.length)], done: false };
  },
  fill() {
    const j = this.D(); j.b = j.b.filter((b) => !b.done && MAPS[b.map] && MONSTERS[b.mob]);
    for (let i = 0; i < 6 && j.b.length < 3; i++) { const b = this.genBounty(j.b.map((x) => x.map)); if (b) j.b.push(b); }
  },
  bname(b) { return `${MONSTERS[b.mob].n} "${b.ep}"`; },
  spawnBounties(id) {
    const j = this.D();
    for (const b of j.b) {
      if (b.done || b.map !== id) continue;
      G.after(1.5, () => {
        if (!G.map || G.map.id !== id || b.done || G.mobs.some((m) => m.bounty === b && !m.dead)) return;
        const s = G.map.randomSpawn(G.hero.pos, 14), m = makeMob(G.scene, b.mob, s.x, s.z, { elite: true, hpMul: 2.2, atkMul: 1.35, expMul: 4 });
        m.bounty = b; m.bountyName = this.bname(b); G.mobs.push(m); m.update(0, G.map, G.now);
        if (m.aura && m.aura.material) m.aura.material.color.set('#ff3a4a');
        UI.banner('☠ Procurado avistado!', `${this.bname(b)} está em ${MAPS[id].n}`); Audio.fx('boss');
        UI.log(`☠ O procurado <b>${this.bname(b)}</b> está neste mapa (marcado em vermelho no minimapa).`, 'boss');
      });
    }
  },
  onBountyKill(m) {
    const p = G.p, j = this.D(), b = m.bounty; if (!b || b.done) return; b.done = true;
    const L = MONSTERS[b.mob].lv, z = 250 * L + 2000, ins = 2 + (j.rank >= 3 ? 1 : 0);
    p.zeny += z; j.ins += ins; j.bDone++;
    G.gainExp(Math.round(expNeed(Math.min(98, p.baseLv)) * 0.08), Math.round(jobNeed(Math.min(p.jobLv, 60), CLASSES[p.cls].tier) * 0.08));
    let extra = '';
    const uq = Object.keys(ITEMS).filter((id) => ITEMS[id].unique && (ITEMS[id].lv || 1) <= p.baseLv + 5);
    if (uq.length && Math.random() < 0.3) { const id = uq[Math.floor(Math.random() * uq.length)]; addItem(p, id, 1); extra = `, ✨ ${ITEMS[id].n}`; }
    else { addItem(p, 'oridecon', 2); extra = ', Oridecon ×2'; }
    UI.banner('☠ Procurado derrotado!', `+${fmt(z)} zeny, +${ins} insígnias${extra}`); Audio.fx('levelup'); G.fx.levelUp(m.pos, '#ff5a7a');
    UI.log(`☠ Recompensa por ${this.bname(b)}: +${fmt(z)} zeny, +${ins} 🎖️ insígnias, EXP${extra}. Volte à Capitã Brisa para novos cartazes.`, 'boss');
    const nr = this.rankOf(j.bDone);
    if (nr > j.rank) {
      j.rank = nr; const [r, , c] = GUILD_RANKS[nr], bz = 5000 * (nr + 1) * (nr + 1);
      p.zeny += bz; j.ins += nr * 2;
      UI.banner(`🎖️ Rank ${r} na Guilda!`, `+${fmt(bz)} zeny e +${nr * 2} insígnias`); Audio.fx('job');
      UI.log(`🎖️ <b style="color:${c}">Rank ${r}</b> na Guilda dos Caçadores! Bônus permanente de zeny: +${nr * 2}%.`, 'boss');
      G.recalc();
    }
    Achievements.check(); G.save(); UI.dirty = true;
  },
  SHOP: [['tonicoCacador', 1, 3], ['pergaminhoProtecao', 1, 10], ['elixirVida', 3, 4], ['oridecon', 5, 3], ['tomoAtributo', 1, 15], ['__unique', 1, 25], ['apito_raposaGuilda', 1, 60, 5]],
  shop() {
    const j = this.D(), list = this.SHOP.filter(([id]) => id === '__unique' || ITEMS[id]);
    const html = `<div class="small">Insígnias: <b>${j.ins}</b> 🎖️ — ganhe derrotando procurados.${j.tomos >= 10 ? '' : ` Tomos comprados: ${j.tomos}/10.`}</div><div class="list">${list.map(([id, q, c, rk], i) => {
      const nm = id === '__unique' ? 'Equipamento único surpresa' : ITEMS[id].n + (q > 1 ? ' ×' + q : ''), lock = rk && j.rank < rk ? ` (rank ${GUILD_RANKS[rk][0]})` : id === 'tomoAtributo' && j.tomos >= 10 ? ' (esgotado)' : '';
      return `<div class="row" style="display:flex;justify-content:space-between;align-items:center;margin:3px 0">${id === '__unique' ? '🎁 ' : `<img src="${itemIcon(id)}" style="width:22px;height:22px;vertical-align:middle"> `}${nm}<button class="mini" data-gi="${i}" ${j.ins < c || lock ? 'disabled' : ''}>${c} 🎖️${lock}</button></div>`;
    }).join('')}</div>`;
    UI.dialog('🎖️ Loja da Guilda', html, [{ t: 'Fechar' }]);
    document.querySelectorAll('#dialog [data-gi]').forEach((x) => (x.onclick = () => {
      const [id, q, c, rk] = list[+x.dataset.gi]; if (j.ins < c || (rk && j.rank < rk)) return;
      if (id === 'tomoAtributo' && j.tomos >= 10) return;
      let got = id;
      if (id === '__unique') { const uq = Object.keys(ITEMS).filter((k) => ITEMS[k].unique && (ITEMS[k].lv || 1) <= G.p.baseLv + 5); got = uq[Math.floor(Math.random() * uq.length)] || 'tonicoCacador'; }
      if (id === 'tomoAtributo') j.tomos++;
      j.ins -= c; addItem(G.p, got, q); Audio.fx('pickup'); UI.log(`🎖️ Trocou ${c} insígnias por ${ITEMS[got].n}${q > 1 ? ' ×' + q : ''}.`, 'rare'); UI.dirty = true; G.save(); this.shop();
    }));
  },
  guildTalk() {
    this.fill(); const j = this.D(), [r, , c] = GUILD_RANKS[j.rank], nx = GUILD_RANKS[j.rank + 1];
    const list = j.b.map((b) => { const [lo, hi] = mapRange(b.map); return `<div style="margin:6px 0;padding:6px 8px;border:1px solid rgba(255,90,122,.45);border-radius:8px;background:rgba(80,10,20,.25)">☠ <b>${this.bname(b)}</b><br><span class="small">Visto em <b>${MAPS[b.map].n}</b> (nv ${lo}–${hi}) · Nv. ${MONSTERS[b.mob].lv} · muito mais forte que o normal</span></div>`; }).join('');
    UI.dialog('Capitã Brisa — Guilda dos Caçadores', `Bem-vindo(a) à Guilda! Monstros que ficaram fortes demais ganham <b>cartazes de procurado</b>. Vá até o mapa indicado: o procurado aparece quando você chega (marcado em vermelho no minimapa).<br><br>
      Seu rank: <b style="color:${c};font-size:18px">${r}</b> · Procurados derrotados: <b>${j.bDone}</b>${nx ? ` · próximo rank (${nx[0]}) em ${nx[1] - j.bDone}` : ' · rank máximo!'} · 🎖️ <b>${j.ins}</b><br>${list}`, [
      { t: '🎖️ Loja da Guilda', f: () => this.shop() },
      { t: '🔄 Trocar cartazes (1.000z)', f: () => { const p = G.p; if (p.zeny < 1000) return UI.log('Zeny insuficiente.', 'warn'); p.zeny -= 1000; j.b = []; this.fill(); UI.dirty = true; this.guildTalk(); } },
      { t: 'Até logo' }]);
  },
  // ---------- mirantes ----------
  spawnMirante(id, d) {
    if (!FIELD_MAPS.includes(id)) return;
    const j = this.D(), map = G.map, r = mulberry32((d.seed || 1) * 13 + 4242), found = j.marcos.includes(id);
    let best = null, bh = -1e9;
    for (let i = 0; i < 70; i++) {
      const k = map.spawnTiles[Math.floor(r() * map.spawnTiles.length)]; const x = (k % map.W) + 0.5, z = ((k / map.W) | 0) + 0.5;
      if (map.block[k] || (map.portals && map.portals.some((q) => Math.hypot(q.x - x, q.z - z) < 7)) || Act.nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 4)) continue;
      if (x < 4 || z < 4 || x > map.W - 4 || z > map.H - 4) continue;
      const h = map.heightAt(x, z) + r() * 0.5; if (h > bh) { bh = h; best = { x, z }; }
    }
    if (!best) return;
    const y = map.heightAt(best.x, best.z), grp = new THREE.Group(); grp.position.set(best.x, y, best.z);
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 2.0, 6), new THREE.MeshLambertMaterial({ color: '#8a8aa0' })); stone.position.y = 1.0; stone.castShadow = true; grp.add(stone);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.25, 8), new THREE.MeshLambertMaterial({ color: '#6a6a80' })); base.position.y = 0.12; grp.add(base);
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.38), new THREE.MeshBasicMaterial({ color: found ? '#ffd04a' : '#7fe0ff' })); crystal.position.y = 2.55; grp.add(crystal);
    let beam = null;
    if (!found) { beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 26, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 15; grp.add(beam); }
    map.group.add(grp);
    const n = { kind: 'marco', x: best.x, z: best.z, ready: !found, back: Infinity, obj: grp, crystal, beam, y };
    Act.nodes.push(n); map.block[map.ti(Math.floor(best.x), Math.floor(best.z))] = 1;
    this.marco = n;
  },
  discover(n) {
    const p = G.p, j = this.D(), id = G.map.id; if (j.marcos.includes(id)) return;
    j.marcos.push(id); n.ready = false;
    if (n.beam) { n.obj.remove(n.beam); n.beam.geometry.dispose(); n.beam.material.dispose(); n.beam = null; }
    n.crystal.material.color.set('#ffd04a');
    const [lo] = mapRange(id), z = 120 * lo + 300;
    p.zeny += z; G.gainExp(Math.round(expNeed(Math.min(98, p.baseLv)) * 0.05), Math.round(jobNeed(Math.min(p.jobLv, 60), CLASSES[p.cls].tier) * 0.05));
    G.fx.levelUp({ x: n.x, y: n.y, z: n.z }, '#7fe0ff'); Audio.fx('levelup'); G.hero.act && G.hero.act('cast');
    const tot = FIELD_MAPS.length, k = j.marcos.length, bon = Math.floor(k / 5);
    UI.dialog(`🗿 Mirante: ${G.map.def.n}`, `<i>${MIRANTE_LORE[id] || 'Daqui se vê a região inteira. O vento traz histórias de lugares que você ainda não conhece.'}</i><br><br>+${fmt(z)} zeny e EXP<br><span class="small">Mirantes descobertos: <b>${k}/${tot}</b> · Bênção dos Mirantes: <b>+${bon}% de EXP</b> (+1% a cada 5)</span>`, [{ t: 'Continuar' }]);
    if (k % 5 === 0) G.recalc();
    Achievements.check(); G.save(); UI.dirty = true;
  },
  // ---------- maestria ----------
  mastered(p, id) { const m = MONSTERS[id]; return m && (p.kills[id] || 0) >= (m.boss ? MASTER_BOSS : MASTER_N); },
  masteredCount(p) { return Object.keys(p.kills).filter((id) => this.mastered(p, id)).length; },
  // ---------- progresso ----------
  cats(p) {
    const a = p.act || {}, j = p.jr || {}, chestMaps = MAP_ORDER.filter((id) => { const d = MAPS[id]; return d && !d.town && !d.endless && !d.trial && !d.arena; }).length;
    const achAll = ACH.filter((x) => !x[0].startsWith('jornada')), pets = typeof PETS !== 'undefined' ? Object.keys(PETS).length : 1;
    return [
      ['📖', 'História', p.story.ch, STORY.length, 'Fale com a Cronista em qualquer cidade.'],
      ['⭐', 'Nível de base', Math.min(p.baseLv, BASE_MAX), BASE_MAX, 'Derrote monstros do seu nível e faça as diárias.'],
      ['🧙', 'Classe', CLASSES[p.cls].tier, 3, 'Mestre Orion muda sua classe; a Provação libera a Transcendente.'],
      ['🗺️', 'Mapas visitados', MAP_ORDER.filter((m) => p.visited.includes(m)).length, MAP_ORDER.length, 'Use a Guia dos Portais e explore as masmorras.'],
      ['🗿', 'Mirantes', (j.marcos || []).length, FIELD_MAPS.length, 'Procure o feixe de luz azul em cada mapa de campo.'],
      ['👑', 'Chefes', bossesKilled(p).length, ALL_BOSSES.length, 'Os chefes aparecem no minimapa em rosa.'],
      ['📚', 'Bestiário', Object.keys(p.kills).filter((id) => MONSTERS[id] && p.kills[id]).length, MOB_COUNT, 'Derrote ao menos um de cada espécie.'],
      ['🎯', 'Maestria', this.masteredCount(p), MOB_COUNT, `Derrote ${MASTER_N} de uma espécie (${MASTER_BOSS} de um chefe) para dominá-la: +10% de dano contra ela.`],
      ['☠', 'Procurados', Math.min(j.bDone || 0, 40), 40, 'Cartazes com a Capitã Brisa, na cidade.'],
      ['🎁', 'Baús escondidos', Math.min((a.chests || []).length, chestMaps), chestMaps, 'Cada mapa de campo e andar de masmorra tem um.'],
      ['🐟', 'Peixes', FISH.filter((f) => f[3] > 0 && (a.fish || {})[f[0]]).length, FISH.length - 1, 'Vara com o Pescador Davi; cada região tem peixes próprios.'],
      ['🐾', 'Mascotes', p.pets.filter((x) => typeof PETS === 'undefined' || PETS[x]).length, pets, 'Use o item de domar no monstro certo (veja a janela P).'],
      ['🏆', 'Conquistas', achAll.filter((x) => p.ach[x[0]]).length, achAll.length, 'Veja a lista na janela H.'],
    ];
  },
  pct(p) { const c = this.cats(p); return c.reduce((s, x) => s + Math.min(1, x[2] / x[3]), 0) / c.length * 100; },
  next(p) {
    const out = [], L = p.baseLv, j = this.D();
    const st = Story.tracker && Story.tracker(); if (st) out.push(['📖', st]);
    const bb = j.b.filter((b) => !b.done); if (bb.length) out.push(['☠', `Procurado: ${this.bname(bb[0])} em ${MAPS[bb[0].map].n}`]); else out.push(['☠', 'Pegue cartazes de procurado com a Capitã Brisa.']);
    const mir = FIELD_MAPS.filter((id) => !j.marcos.includes(id)).sort((a, b) => Math.abs(mapRange(a)[0] - L) - Math.abs(mapRange(b)[0] - L))[0];
    if (mir) out.push(['🗿', `Mirante ainda não descoberto: ${MAPS[mir].n} (nv ${MAPS[mir].lv})`]);
    const bk = new Set(bossesKilled(p)), boss = ALL_BOSSES.filter((b) => !bk.has(b) && MONSTERS[b].lv <= L + 5).sort((a, b) => MONSTERS[b].lv - MONSTERS[a].lv)[0];
    if (boss) { const where = MAP_ORDER.find((m) => MAPS[m].boss === boss); out.push(['👑', `Chefe ao seu alcance: ${MONSTERS[boss].n} (Nv. ${MONSTERS[boss].lv})${where ? ' — ' + MAPS[where].n : ''}`]); }
    const sp = Object.values(MONSTERS).filter((m) => !m.boss && !p.kills[m.id] && Math.abs(m.lv - L) <= 6).sort((a, b) => Math.abs(a.lv - L) - Math.abs(b.lv - L))[0];
    if (sp) { const where = FIELD_MAPS.find((m) => (MAPS[m].spawns || []).some((s) => s[0] === sp.id)); out.push(['📚', `Espécie nova perto do seu nível: ${sp.n} (Nv. ${sp.lv})${where ? ' — ' + MAPS[where].n : ''}`]); }
    const ms = Object.keys(p.kills).filter((id) => MONSTERS[id] && !MONSTERS[id].boss && !this.mastered(p, id)).sort((a, b) => p.kills[b] - p.kills[a])[0];
    if (ms) out.push(['🎯', `Quase dominado: ${MONSTERS[ms].n} (${p.kills[ms]}/${MASTER_N})`]);
    return out;
  },
  tab: 'progresso',
};

// ---------- integração ----------
Ev.on('map', (id, d) => {
  if (!G.p) return;
  Journey.marco = null; Journey.D();
  Journey.spawnMirante(id, d);
  Journey.spawnBounties(id);
  if (d.town && !G.p.jr.seenGuild) { G.p.jr.seenGuild = true; G.after(2, () => UI.log('🎖️ Novidade na cidade: a <b>Capitã Brisa</b> da Guilda dos Caçadores tem cartazes de procurado. E aperte <b>G</b> para ver sua Jornada.', 'boss')); }
});
Ev.on('kill', (m) => { if (m.bounty) Journey.onBountyKill(m); });
{
  // nome dos procurados
  const desc = Object.getOwnPropertyDescriptor(MobEntity.prototype, 'name');
  Object.defineProperty(MobEntity.prototype, 'name', { configurable: true, get() { return this.bountyName ? '☠ ' + this.bountyName : desc.get.call(this); } });
  // procurado não renasce como monstro comum
  const _km = G.killMob; G.killMob = function (m) { const n = this.respawnQ.length; const r = _km.apply(this, arguments); if (m.bounty && this.respawnQ.length > n) this.respawnQ.pop(); return r; };
  // maestria: +10% de dano contra espécies dominadas
  const _dd = G.dealDamage;
  G.dealDamage = function (mob, r, byPlayer) { if (byPlayer && r && !r.miss && r.dmg > 0 && this.p && Journey.mastered(this.p, mob.id)) r.dmg = Math.round(r.dmg * 1.1); return _dd.apply(this, arguments); };
  const _kmm = G.killMob; G.killMob = function (m) {
    const was = this.p && Journey.mastered(this.p, m.id); const r = _kmm.apply(this, arguments);
    if (this.p && !was && Journey.mastered(this.p, m.id)) { UI.log(`🎯 Espécie dominada: <b>${m.def.n}</b>! Você causa +10% de dano contra ela.`, 'rare'); UI.float(m.pos.clone().setY(m.pos.y + 2), '🎯 Dominado!', 'crit'); Achievements.check(); }
    return r;
  };
  // mirante: interação (F)
  const _ga = Act.gather; Act.gather = function (n) { if (n.kind === 'marco') return Journey.discover(n); return _ga.apply(this, arguments); };
  // bônus permanentes: Bênção dos Mirantes (+1% EXP a cada 5) e rank da guilda (+2% zeny por rank)
  const _cs = calcStats;
  calcStats = function (p, buffs, ...rest) {
    const j = p && p.jr; if (j) { const e = Math.floor((j.marcos || []).length / 5), z = (j.rank || 0) * 2; if (e || z) buffs = (buffs || []).concat([{ fx: { expPct: e, zenyPct: z } }]); }
    return _cs.call(this, p, buffs, ...rest);
  };
  // tomo do veterano
  const _use = G.useItem;
  G.useItem = function (e) { const it = ITEMS[e.id]; if (it && it.tomo) { removeInv(this.p, e, 1); this.p.statPts += 1; UI.log('📘 Tomo do Veterano: +1 ponto de atributo!', 'rare'); Audio.fx('levelup'); UI.dirty = true; this.save(); return; } return _use.apply(this, arguments); };
  // cristal do mirante gira
  const _up = G.update;
  G.update = function (dt) { _up.apply(this, arguments); const n = Journey.marco; if (n && n.crystal && this.running) { n.crystal.rotation.y += dt * 1.6; n.crystal.position.y = 2.55 + Math.sin(this.now * 2) * 0.12; } };
  // minimapa: procurado e mirante
  const _mm = UI.drawMinimap;
  UI.drawMinimap = function () {
    _mm.apply(this, arguments); const map = G.map; if (!map) return;
    const c = $('#minimap'), ctx = c.getContext('2d'), k = c.width / map.W;
    const n = Journey.marco; if (n && n.ready) { ctx.save(); ctx.translate(n.x * k, n.z * k); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#7fe0ff'; ctx.strokeStyle = '#fff'; ctx.fillRect(-3.5, -3.5, 7, 7); ctx.strokeRect(-3.5, -3.5, 7, 7); ctx.restore(); }
    for (const m of G.mobs) if (m.bounty && !m.dead) { ctx.strokeStyle = '#ff3a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m.pos.x * k, m.pos.z * k, 6 + Math.sin(G.now * 6) * 1.5, 0, TAU); ctx.stroke(); ctx.fillStyle = '#ff3a4a'; ctx.fillRect(m.pos.x * k - 2.5, m.pos.z * k - 2.5, 5, 5); }
  };
  // rastreador: procurado neste mapa
  const _tr = Endless.tracker;
  Endless.tracker = function () {
    let s = _tr.call(this); const p = G.p; if (!p || !p.jr || !G.map) return s;
    const b = p.jr.b.find((x) => !x.done && x.map === G.map.id); if (b) s += `<div class="small" style="color:#ff8a9a">☠ Procurado aqui: <b>${Journey.bname(b)}</b></div>`;
    return s;
  };
}
// NPC da guilda nas cidades
{
  const _sp = G.spawnNpcs;
  G.spawnNpcs = function () {
    _sp.apply(this, arguments);
    const cx = this.map.W / 2, cz = this.map.H / 2;
    const n = { id: 'guilda', n: 'Capitã Brisa', x: cx + 16.5, z: cz - 11.5, look: { bicho: 'lobo', outfit: OUTFITS.cacador ? 'cacador' : 'aprendiz', hair: '#2a2a3a', hairStyle: 3, skin: '#d8a078', weapon: 'arco', weaponColor: '#8a3a2a' } };
    if (!OUTFITS[n.look.outfit]) n.look.outfit = 'aprendiz';
    const ent = makeHero(this.scene, n.look, true); ent.pos.set(n.x, 0, n.z);
    this.map.block[this.map.ti(Math.floor(n.x), Math.floor(n.z))] = 1;
    this.npcs.push({ ...n, ent });
  };
  const _npc = UI.openNpc;
  UI.openNpc = function (n) { if (n.id === 'guilda') return Journey.guildTalk(); return _npc.apply(this, arguments); };
}

// ---------- janela da Jornada (G) ----------
UI.r_jornada = function () {
  const p = G.p, j = Journey.D(), w = this.win('jornada', '🧭 Jornada', 520), b = w.querySelector('.wb'), T = Journey.tab;
  const tabs = [['progresso', '📊 Progresso'], ['proximo', '🧭 Próximos passos'], ['guilda', '☠ Guilda'], ['mirantes', '🗿 Mirantes']];
  let h = `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${T === k ? 'on' : ''}" data-jt="${k}">${n}</button>`).join('')}</div>`;
  const bar = (v, c = '#7be38f') => `<div class="abar" style="height:9px;background:rgba(255,255,255,.12);border-radius:5px;overflow:hidden;margin-top:2px"><div style="height:100%;width:${Math.min(100, v)}%;background:${c}"></div></div>`;
  if (T === 'progresso') {
    const tot = Journey.pct(p);
    h += `<div style="text-align:center;margin:4px 0 8px"><div style="font-size:28px;font-weight:bold;color:#ffd76b">${tot.toFixed(1)}%</div><div class="small m">do jogo completo · tempo de jogo ${Math.floor(p.playTime / 3600)}h ${Math.floor(p.playTime / 60) % 60}min</div>${bar(tot, 'linear-gradient(90deg,#ffd76b,#ff8a3a)')}</div>
      <div class="small m" style="margin-bottom:6px">Marcos: 25% · 50% · 75% · 100% dão prêmios e títulos (veja Conquistas, categoria Jornada+).</div>
      <div class="scroll" style="max-height:52vh">${Journey.cats(p).map(([ic, n, cur, need, tip]) => { const v = Math.min(100, cur / need * 100); return `<div style="margin:5px 0" title="${tip}"><div style="display:flex;justify-content:space-between"><span>${ic} ${n}</span><span class="small">${fmt(Math.min(cur, need))}/${fmt(need)} ${v >= 100 ? '✅' : ''}</span></div>${bar(v, v >= 100 ? '#ffd04a' : '#7be38f')}<div class="small m">${tip}</div></div>`; }).join('')}</div>`;
  } else if (T === 'proximo') {
    h += `<div class="small m">Sugestões pensadas para o seu nível (${p.baseLv}).</div>` + Journey.next(p).map(([ic, t]) => `<div style="margin:7px 0;padding:6px 8px;background:rgba(255,255,255,.06);border-radius:8px">${ic} ${t}</div>`).join('')
      + `<div class="small m" style="margin-top:8px">Bônus permanentes da Jornada: <b>+${Math.floor(j.marcos.length / 5)}% EXP</b> (mirantes) · <b>+${j.rank * 2}% zeny</b> (rank da guilda) · <b>+10% de dano</b> contra ${Journey.masteredCount(p)} espécies dominadas.</div>`;
  } else if (T === 'guilda') {
    const [r, , c] = GUILD_RANKS[j.rank];
    h += `<div>Rank <b style="color:${c};font-size:18px">${r}</b> · Procurados: <b>${j.bDone}</b> · 🎖️ ${j.ins}</div><div style="display:flex;gap:4px;margin:6px 0">${GUILD_RANKS.map(([rr, need, cc], i) => `<div style="flex:1;text-align:center;padding:3px;border-radius:6px;border:1px solid ${cc};${i <= j.rank ? `background:${cc}33` : 'opacity:.5'}"><b style="color:${cc}">${rr}</b><div class="small">${need}</div></div>`).join('')}</div>`
      + (j.b.length ? j.b.map((x) => `<div style="margin:5px 0">${x.done ? '✅' : '☠'} <b>${Journey.bname(x)}</b> <span class="small m">— ${MAPS[x.map].n}</span></div>`).join('') : '<div class="small m">Fale com a Capitã Brisa em qualquer cidade para pegar cartazes.</div>')
      + `<div class="small m" style="margin-top:6px">Cada rank dá +2% de zeny permanente. Loja da guilda: Tônico do Caçador, Tomo do Veterano (+1 atributo), equipamentos únicos e, no rank S, a Raposa Celestial.</div>`;
  } else {
    h += `<div class="small">Descobertos: <b>${j.marcos.length}/${FIELD_MAPS.length}</b> · cada 5 dão +1% de EXP permanente. Procure o <b style="color:#7fe0ff">feixe de luz azul</b> (◆ no minimapa) e aperte F.</div><div class="scroll" style="max-height:55vh;display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-top:6px">`
      + FIELD_MAPS.slice().sort((a, b2) => mapRange(a)[0] - mapRange(b2)[0]).map((id) => { const ok = j.marcos.includes(id); return `<div class="small" style="padding:4px 6px;border-radius:6px;background:rgba(255,255,255,${ok ? '.1' : '.03'})" title="${ok ? (MIRANTE_LORE[id] || '').replace(/"/g, '') : ''}">${ok ? '🗿' : '◇'} ${p.visited.includes(id) || ok ? MAPS[id].n : '???'} <span class="m">nv ${MAPS[id].lv}</span></div>`; }).join('') + '</div>';
  }
  b.innerHTML = h;
  b.querySelectorAll('[data-jt]').forEach((x) => (x.onclick = () => { Journey.tab = x.dataset.jt; this.render('jornada'); }));
};
{
  const menu = document.getElementById('menu');
  const mb = document.createElement('button'); mb.title = 'Jornada (G)'; mb.innerHTML = '<b>🧭</b>G'; mb.onclick = () => { Audio.init(); UI.toggle('jornada'); };
  menu.insertBefore(mb, menu.querySelector('[data-open="achievements"]'));
  window.addEventListener('keydown', (e) => {
    if (!G.running || G.paused || !G.p) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey) UI.toggle('jornada');
  });
}

// ---------- conquistas ----------
{
  const J = (p) => p.jr || {};
  ACH.push(
    ['procurado1', 'Cartaz arrancado', 'Derrote um procurado da Guilda.', 'Jornada+', (p) => [J(p).bDone || 0, 1], { zeny: 3000 }],
    ['guildaC', 'Caçador(a) de Recompensas', 'Alcance o rank C na Guilda dos Caçadores.', 'Jornada+', (p) => [J(p).bDone || 0, 8], { title: 'cacadorRecompensas' }],
    ['guildaS', 'Lenda da Guilda', 'Alcance o rank S na Guilda dos Caçadores.', 'Jornada+', (p) => [J(p).bDone || 0, 40], { title: 'lendaGuilda' }],
    ['mirante5', 'Vista bonita', 'Descubra 5 mirantes.', 'Jornada+', (p) => [(J(p).marcos || []).length, 5], { items: [['asaVento', 5]] }],
    ['mirante20', 'Olhos do continente', 'Descubra 20 mirantes.', 'Jornada+', (p) => [(J(p).marcos || []).length, 20], { zeny: 40000 }],
    ['miranteTodos', 'Cartógrafo(a)', `Descubra todos os ${FIELD_MAPS.length} mirantes.`, 'Jornada+', (p) => [(J(p).marcos || []).length, FIELD_MAPS.length], { title: 'cartografo' }],
    ['maestria10', 'Mestre da Caça', 'Domine 10 espécies de monstros.', 'Jornada+', (p) => [Journey.masteredCount(p), 10], { title: 'mestreCaca' }],
    ['maestria50', 'Enciclopédia viva', 'Domine 50 espécies de monstros.', 'Jornada+', (p) => [Journey.masteredCount(p), 50], { zeny: 100000 }],
    ['jornada25', 'Um quarto do caminho', 'Complete 25% da Jornada.', 'Jornada+', (p) => [Math.floor(Journey.pct(p)), 25], { items: [['pergaminhoProtecao', 1]] }],
    ['jornada50', 'Viajante Incansável', 'Complete 50% da Jornada.', 'Jornada+', (p) => [Math.floor(Journey.pct(p)), 50], { title: 'viajante' }],
    ['jornada75', 'Quase lá', 'Complete 75% da Jornada.', 'Jornada+', (p) => [Math.floor(Journey.pct(p)), 75], { zeny: 500000 }],
    ['jornada100', 'Lenda de Aurora', 'Complete 100% da Jornada.', 'Jornada+', (p) => [Math.floor(Journey.pct(p)), 100], { title: 'lendaAurora' }],
  );
}
