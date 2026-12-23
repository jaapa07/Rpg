// ===== Conquistas e títulos =====
// Cada título escolhido dá um pequeno bônus permanente (só um título ativo por vez).
const TITLES = {
  cacador: { n: 'Caçador(a)', d: '+3% de ATQ', fx: { atkPct: 3 } },
  exterminador: { n: 'Exterminador(a)', d: '+5% de ATQ e +3% de ATQ mágico', fx: { atkPct: 5, matkPct: 3 } },
  imparavel: { n: 'Imparável', d: '+6% de ATQ e ATQ mágico', fx: { atkPct: 6, matkPct: 6 } },
  carrasco: { n: 'Carrasco de Chefes', d: '+5% de HP máximo e +5 DEF', fx: { maxHpPct: 5, def: 5 } },
  lendaViva: { n: 'Lenda Viva', d: '+3 em todos os atributos', fx: { for: 3, agi: 3, vit: 3, int: 3, des: 3, sor: 3 } },
  heroi: { n: 'Herói(na) de Aurora', d: '+5% de HP e SP máximos', fx: { maxHpPct: 5, maxSpPct: 5 } },
  andarilho: { n: 'Andarilho(a)', d: '+8% de velocidade de movimento', fx: { moveSpd: 8 } },
  desbravador: { n: 'Desbravador(a)', d: '+10% de velocidade de movimento e +5% de EXP', fx: { moveSpd: 10, expPct: 5 } },
  ferreiro: { n: 'Mão de Ferro', d: '+4 ATQ e +4 DEF', fx: { atk: 4, def: 4 } },
  mestreForja: { n: 'Mestre da Forja', d: '+10 ATQ e +3% de crítico', fx: { atk: 10, crit: 3 } },
  amigoFeras: { n: 'Amigo(a) das Feras', d: 'Bônus do mascote +25%', fx: { petPct: 25 } },
  colecionador: { n: 'Colecionador(a)', d: '+5% de chance de drop', fx: { dropPct: 5 } },
  magnata: { n: 'Magnata', d: '+10% de zeny e 5% de desconto', fx: { zenyPct: 10, discount: 5 } },
  coracao: { n: 'Coração de Aurora', d: '+8% de HP máximo e +10% de cura das poções', fx: { maxHpPct: 8, potionPct: 10 } },
  ambicao: { n: 'Coroa da Ambição', d: '+6% de ATQ e +6% de ATQ mágico', fx: { atkPct: 6, matkPct: 6 } },
  equilibrio: { n: 'Voz do Equilíbrio', d: '+4% de ATQ, ATQ mágico e HP', fx: { atkPct: 4, matkPct: 4, maxHpPct: 4 } },
  inabalavel: { n: 'Inabalável', d: '+10% de resistência a todos os elementos', fx: { resistAll: 10 } },
  fendeiro: { n: 'Explorador(a) da Fenda', d: '+5% de ATQ e +5% de HP', fx: { atkPct: 5, maxHpPct: 5 } },
  senhorFenda: { n: 'Senhor(a) da Fenda', d: '+8% de ATQ, ATQ mágico e HP', fx: { atkPct: 8, matkPct: 8, maxHpPct: 8 } },
  imortal: { n: 'Imortal', d: '+15 DEF e +15 DEF mágica', fx: { def: 15, mdef: 15 } },
  aprendizDedicado: { n: 'Aprendiz Dedicado(a)', d: '+3% de EXP', fx: { expPct: 3 } },
};
const bossesKilled = (p) => Object.keys(p.kills).filter((id) => MONSTERS[id] && MONSTERS[id].boss && p.kills[id] > 0);
const ALL_BOSSES = Object.keys(MONSTERS).filter((id) => MONSTERS[id].boss);
const storyEnd = (p) => { const s = p.story, last = STORY.length - 1; if (s.ch < STORY.length) return null; const c = STORY[last].choices[s.choices[last]]; return c ? (c.side || 'neutro') : 'neutro'; };
// [id, nome, descrição, categoria, progresso(p) → [atual, meta], recompensa]
const ACH = [
  ['primeiroPasso', 'Primeiros passos', 'Conclua o tutorial.', 'Jornada', (p) => [p.tut.done && p.tut.n >= 1 ? 1 : 0, 1], { zeny: 500, title: 'aprendizDedicado' }],
  ['nv10', 'Aventureiro(a)', 'Chegue ao nível de base 10.', 'Jornada', (p) => [p.baseLv, 10], { items: [['pocaoLaranja', 10]] }],
  ['nv30', 'Veterano(a)', 'Chegue ao nível de base 30.', 'Jornada', (p) => [p.baseLv, 30], { zeny: 5000 }],
  ['nv50', 'Campeão(ã)', 'Chegue ao nível de base 50.', 'Jornada', (p) => [p.baseLv, 50], { zeny: 20000, items: [['pocaoBranca', 10]] }],
  ['nv99', 'Herói(na) de Aurora', 'Chegue ao nível de base 99.', 'Jornada', (p) => [p.baseLv, 99], { zeny: 200000, title: 'heroi' }],
  ['classe1', 'Uma nova vocação', 'Escolha sua primeira classe.', 'Jornada', (p) => [CLASSES[p.cls].tier >= 1 ? 1 : 0, 1], { items: [['pocaoAzul', 5]] }],
  ['classe2', 'Mestre do ofício', 'Torne-se uma classe avançada.', 'Jornada', (p) => [CLASSES[p.cls].tier >= 2 ? 1 : 0, 1], { zeny: 30000 }],
  ['talento3', 'Estilo próprio', 'Escolha 3 talentos.', 'Jornada', (p) => [p.talents.length, 3], { items: [['elixirMana', 3]] }],
  ['lenda1', 'Além do limite', 'Alcance o Nível Lenda 1.', 'Jornada', (p) => [p.legend, 1], { zeny: 100000 }],
  ['lenda25', 'Mito', 'Alcance o Nível Lenda 25.', 'Jornada', (p) => [p.legend, 25], { title: 'imortal' }],
  ['pesadelo50', 'Inabalável', 'Chegue ao nível 50 na dificuldade Pesadelo.', 'Jornada', (p) => [p.diff === 'pesadelo' ? p.baseLv : 0, 50], { title: 'inabalavel' }],
  ['kill1', 'Primeira vitória', 'Derrote um monstro.', 'Combate', (p) => [p.cnt.kills || 0, 1], { items: [['pocaoVermelha', 5]] }],
  ['kill100', 'Caçador(a)', 'Derrote 100 monstros.', 'Combate', (p) => [p.cnt.kills || 0, 100], { title: 'cacador' }],
  ['kill1000', 'Exterminador(a)', 'Derrote 1.000 monstros.', 'Combate', (p) => [p.cnt.kills || 0, 1000], { title: 'exterminador' }],
  ['kill10000', 'Imparável', 'Derrote 10.000 monstros.', 'Combate', (p) => [p.cnt.kills || 0, 10000], { title: 'imparavel' }],
  ['gotinhas', 'Mar de gelatina', 'Derrote 50 Gotinhas.', 'Combate', (p) => [p.kills.gotinha || 0, 50], { items: [['docinhoGelatina', 3]] }],
  ['elite1', 'Brilho dourado', 'Derrote um monstro elite.', 'Combate', (p) => [p.cnt.elites || 0, 1], { zeny: 2000 }],
  ['elite50', 'Caça ao ouro', 'Derrote 50 monstros elite.', 'Combate', (p) => [p.cnt.elites || 0, 50], { zeny: 50000 }],
  ['chefe1', 'Matador(a) de gigantes', 'Derrote um chefe.', 'Combate', (p) => [bossesKilled(p).length, 1], { items: [['oridecon', 3]] }],
  ['chefe10', 'Carrasco de Chefes', 'Derrote 10 chefes diferentes.', 'Combate', (p) => [bossesKilled(p).length, 10], { title: 'carrasco' }],
  ['chefeTodos', 'Lenda Viva', `Derrote todos os ${ALL_BOSSES.length} chefes.`, 'Combate', (p) => [bossesKilled(p).length, ALL_BOSSES.length], { title: 'lendaViva' }],
  ['morte1', 'Faz parte', 'Desmaie pela primeira vez.', 'Combate', (p) => [p.cnt.deaths || 0, 1], { items: [['pocaoVermelha', 10]] }],
  ['mapas10', 'Turista', 'Visite 10 mapas.', 'Exploração', (p) => [p.visited.length, 10], { items: [['asaRetorno', 5]] }],
  ['mapas40', 'Andarilho(a)', 'Visite 40 mapas.', 'Exploração', (p) => [p.visited.length, 40], { title: 'andarilho' }],
  ['mapasTodos', 'Desbravador(a)', 'Visite todos os mapas do continente.', 'Exploração', (p) => [MAP_ORDER.filter((m) => p.visited.includes(m)).length, MAP_ORDER.length], { title: 'desbravador' }],
  ['masmorra1', 'Para as profundezas', 'Entre numa masmorra.', 'Exploração', (p) => [DUNGEONS.filter((d) => p.visited.some((v) => MAPS[v] && MAPS[v].dungeon === d[0])).length, 1], { items: [['asaVento', 5]] }],
  ['masmorraTodas', 'Espeleólogo(a)', 'Entre em todas as masmorras.', 'Exploração', (p) => [DUNGEONS.filter((d) => p.visited.some((v) => MAPS[v] && MAPS[v].dungeon === d[0])).length, DUNGEONS.length], { zeny: 80000 }],
  ['fenda10', 'Explorador(a) da Fenda', 'Chegue ao andar 10 da Fenda Infinita.', 'Exploração', (p) => [p.fendaMax, 10], { title: 'fendeiro' }],
  ['fenda25', 'Abismo adentro', 'Chegue ao andar 25 da Fenda Infinita.', 'Exploração', (p) => [p.fendaMax, 25], { zeny: 300000 }],
  ['fenda50', 'Senhor(a) da Fenda', 'Chegue ao andar 50 da Fenda Infinita.', 'Exploração', (p) => [p.fendaMax, 50], { title: 'senhorFenda' }],
  ['refino7', 'Mão firme', 'Refine um equipamento até +7.', 'Ofícios', (p) => [p.cnt.maxRef || 0, 7], { title: 'ferreiro' }],
  ['refino10', 'Obra-prima', 'Refine um equipamento até +10.', 'Ofícios', (p) => [p.cnt.maxRef || 0, 10], { title: 'mestreForja' }],
  ['forja1', 'Faíscas', 'Forje um item.', 'Ofícios', (p) => [p.cnt.forges || 0, 1], { items: [['oridecon', 2]] }],
  ['forja25', 'Bigorna incansável', 'Forje 25 itens.', 'Ofícios', (p) => [p.cnt.forges || 0, 25], { zeny: 40000 }],
  ['pet1', 'Novo amigo', 'Domestique um mascote.', 'Coleção', (p) => [p.pets.length, 1], { zeny: 1000 }],
  ['petTodos', 'Amigo(a) das Feras', `Domestique todos os ${Object.keys(PETS).length} mascotes.`, 'Coleção', (p) => [p.pets.filter((x) => PETS[x]).length, Object.keys(PETS).length], { title: 'amigoFeras' }],
  ['ess1', 'Brilho raro', 'Encontre uma essência.', 'Coleção', (p) => [Object.keys(p.cards).length, 1], { zeny: 2000 }],
  ['ess30', 'Colecionador(a)', 'Encontre 30 essências diferentes.', 'Coleção', (p) => [Object.keys(p.cards).length, 30], { title: 'colecionador' }],
  ['rico', 'Bolsos cheios', 'Junte 100.000 zeny.', 'Coleção', (p) => [Math.min(p.zeny, 1e5), 1e5], { items: [['pergaminhoProtecao', 1]] }],
  ['milionario', 'Magnata', 'Junte 1.000.000 de zeny.', 'Coleção', (p) => [Math.min(p.zeny, 1e6), 1e6], { title: 'magnata' }],
  ['historia1', 'Era uma vez', 'Conclua o primeiro capítulo da história.', 'História', (p) => [p.story.ch, 1], { items: [['pocaoLaranja', 5]] }],
  ['historia6', 'No meio do caminho', 'Conclua 6 capítulos da história.', 'História', (p) => [p.story.ch, 6], { zeny: 20000 }],
  ['finalCoracao', 'Coração de Aurora', 'Termine a história pelo caminho do Coração.', 'História', (p) => [storyEnd(p) === 'luz' ? 1 : 0, 1], { title: 'coracao' }],
  ['finalAmbicao', 'Coroa da Ambição', 'Termine a história pelo caminho da Ambição.', 'História', (p) => [storyEnd(p) === 'sombra' ? 1 : 0, 1], { title: 'ambicao' }],
  ['finalNeutro', 'Voz do Equilíbrio', 'Termine a história pelo caminho neutro.', 'História', (p) => [storyEnd(p) === 'neutro' ? 1 : 0, 1], { title: 'equilibrio' }],
];
const Achievements = {
  check() {
    const p = G.p; if (!p || !G.running) return;
    for (const [id, n, , , prog, rw] of ACH) {
      if (p.ach[id]) continue;
      const [cur, need] = prog(p); if (cur < need) continue;
      p.ach[id] = Math.max(1, Math.round(p.playTime)); // 0 contaria como não conquistada
      if (rw.zeny) p.zeny += rw.zeny;
      for (const [it, q] of rw.items || []) if (ITEMS[it]) addItem(p, it, q);
      const rtxt = [rw.zeny ? `${fmt(rw.zeny)} z` : '', ...(rw.items || []).filter(([it]) => ITEMS[it]).map(([it, q]) => `${q}× ${ITEMS[it].n}`), rw.title ? `título "${TITLES[rw.title].n}"` : ''].filter(Boolean).join(', ');
      UI.log(`🏆 Conquista: ${n}!${rtxt ? ' Recompensa: ' + rtxt + '.' : ''}`, 'rare');
      UI.banner('🏆 ' + n, rw.title ? `Novo título: ${TITLES[rw.title].n} (escolha na janela H)` : 'Conquista desbloqueada');
      Audio.fx('job'); UI.dirty = true;
    }
  },
  titles(p) { const t = ACH.filter((a) => p.ach[a[0]] && a[5].title).map((a) => a[5].title); return [...new Set(t)]; },
  setTitle(id) { const p = G.p; p.title = p.title === id ? null : id; G.recalc(); UI.dirty = true; G.save(); },
};
['kill', 'level', 'joblevel', 'map', 'pet', 'refine', 'forge', 'talent', 'die', 'story', 'legend', 'fenda', 'tutorial'].forEach((ev) => Ev.on(ev, () => Achievements.check()));
Ev.on('tick', () => { Achievements._t = (Achievements._t || 0) + 1; if (Achievements._t % 300 === 0) Achievements.check(); });
// janela de conquistas (tecla H)
UI.r_achievements = function () {
  const p = G.p, w = this.win('achievements', 'Conquistas e títulos', 560), b = w.querySelector('.wb');
  const done = ACH.filter((a) => p.ach[a[0]]).length, tl = Achievements.titles(p);
  const cats = [...new Set(ACH.map((a) => a[3]))];
  b.innerHTML = `<div class="small"><b>${done}/${ACH.length}</b> conquistas. Escolha um <b>título</b> para exibir junto ao nome e ganhar o bônus dele.</div>
    <div class="skh">Títulos (${tl.length}/${Object.keys(TITLES).length})</div>
    <div class="titles">${tl.length ? tl.map((t) => `<button class="mini ${p.title === t ? 'on' : ''}" data-t="${t}" title="${TITLES[t].d}"><b>${TITLES[t].n}</b><small>${TITLES[t].d}</small></button>`).join('') : '<span class="m small">Desbloqueie conquistas para ganhar títulos.</span>'}</div>
    <div class="scroll achlist">${cats.map((c) => `<div class="skh">${c}</div>` + ACH.filter((a) => a[3] === c).map(([id, n, d, , prog, rw]) => {
      const [cur, need] = prog(p), ok = !!p.ach[id], pct = Math.min(100, Math.floor(cur / need * 100));
      return `<div class="achrow ${ok ? 'ok' : ''}"><div class="ai">${ok ? '🏆' : '🔒'}</div><div class="an"><b>${n}</b> <span class="small m">${d}</span>${ok ? '' : `<div class="abar"><div style="width:${pct}%"></div><span>${fmt(Math.min(cur, need))}/${fmt(need)}</span></div>`}</div><div class="ar small">${rw.title ? '🎖 ' + TITLES[rw.title].n : rw.zeny ? fmt(rw.zeny) + ' z' : rw.items ? rw.items.map(([it, q]) => `${q}× ${ITEMS[it] ? ITEMS[it].n : it}`).join(', ') : ''}</div></div>`;
    }).join('')).join('')}</div>`;
  b.querySelectorAll('button[data-t]').forEach((x) => (x.onclick = () => { Achievements.setTitle(x.dataset.t); this.render('achievements'); }));
};
