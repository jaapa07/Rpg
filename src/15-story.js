// ===== História principal: "A Canção da Aurora" — capítulos com escolhas (Coração × Ambição) =====
// Cada capítulo tem um objetivo; ao concluir, volte a uma Cronista (em qualquer cidade) e escolha seu caminho.
// obj.k: kill (derrotar N monstros), boss (derrotar um chefe), collect (levar N itens), visit (chegar a um mapa)
const STORY = [
  { t: 'O Eco no Prado', lv: 1, obj: { k: 'kill', id: 'gotinha', n: 10 }, where: 'prado',
    intro: 'Desde a última lua, o chão do Prado das Flores treme e as Gotinhas andam agitadas. À noite, alguns juram ouvir uma <b>canção</b> vinda debaixo da terra. Pode acalmá-las para mim?',
    done: 'As Gotinhas se acalmaram... mas dentro de uma delas havia um <b>fragmento de cristal que cantarola</b>. Isto é antigo. O que fazemos com ele?',
    choices: [
      { t: 'Mostrar à vila e pedir ajuda aos anciões', side: 'luz', r: { fx: { vit: 1 }, items: [['pocaoVermelha', 10]] }, d: '+1 VIT permanente e 10 Poções Vermelhas' },
      { t: 'Guardar segredo e vender as gelatinas', side: 'sombra', r: { zeny: 1200, items: [['asaVento', 5]] }, d: '1.200 zeny e 5 Penas do Vento' },
    ] },
  { t: 'O Espantalho que Despertou', lv: 6, obj: { k: 'boss', id: 'espantalhoRei' }, where: 'pomar',
    intro: 'O fragmento brilhou ao passar pelo <b>Pomar Encantado</b>, ao sul. Dizem que um espantalho enorme começou a andar sozinho por lá. Investigue!',
    done: 'O Espantalho Gigante caiu, e um <b>sininho de palha</b> rolou do chapéu dele. O pomareiro jura que era o amuleto da sorte da família.',
    choices: [
      { t: 'Devolver o sininho ao pomareiro', side: 'luz', r: { fx: { expPct: 3 }, items: [['macaVerde', 30]] }, d: '+3% de EXP permanente e 30 maçãs' },
      { t: 'Ficar com o sininho', side: 'sombra', r: { items: [['sininhoEspantalho', 1]] }, d: 'Acessório Sininho de Palha (+2 SOR, +5% drop)' },
    ] },
  { t: 'Esporos da Febre', lv: 12, obj: { k: 'collect', id: 'loot_cogumelo_0', n: 8 }, where: 'bosque',
    intro: 'Uma febre estranha se espalha pela vila — quem dorme sonha com a mesma melodia. Preciso de <b>8 Esporos Brilhantes</b> dos Cogumelos Saltitantes do Bosque Sussurrante.',
    done: 'Com os esporos posso fazer duas coisas: um remédio para os doentes... ou um tônico concentrado só para você.',
    choices: [
      { t: 'Fazer o remédio para todos', side: 'luz', r: { fx: { maxHpPct: 5 } }, d: '+5% de HP máximo permanente' },
      { t: 'Ficar com o tônico', side: 'sombra', r: { fx: { for: 2 } }, d: '+2 FOR permanente' },
    ] },
  { t: 'A Coroa Goblin', lv: 18, obj: { k: 'boss', id: 'reiGoblin' }, where: 'colinas',
    intro: 'Os goblins das Colinas Verdes roubaram um segundo fragmento cantante e o puseram na coroa do <b>Rei Goblin</b>. Recupere-o.',
    done: 'Derrotado, o Rei Goblin implora: "Sem o tesouro, meu povo passa fome!". O baú dele está cheio de moedas.',
    choices: [
      { t: 'Poupar o tesouro e propor uma trégua', side: 'luz', r: { fx: { flee: 5 }, items: [['cartola', 1]] }, d: '+5 esquiva permanente e uma Cartola Elegante' },
      { t: 'Levar o tesouro inteiro', side: 'sombra', r: { zeny: 6000, items: [['oridecon', 5]] }, d: '6.000 zeny e 5 Pedras de Refino' },
    ] },
  { t: 'A Tartaruga Ancestral', lv: 26, obj: { k: 'boss', id: 'tartarugaAncestral' }, where: 'arquipelago',
    intro: 'Os dois fragmentos apontam para o mar, a oeste. No <b>Arquipélago das Tartarugas</b> vive uma tartaruga tão antiga que carrega uma ilha nas costas.',
    done: 'A Tartaruga Ancestral, cansada, revela que guardava o fragmento para que ninguém o usasse. No casco há uma <b>pérola</b> enorme.',
    choices: [
      { t: 'Deixar a pérola e agradecer à guardiã', side: 'luz', r: { fx: { mdef: 6, resist: { agua: 8 } } }, d: '+6 DEF mágica e +8% resistência a Água' },
      { t: 'Arrancar a pérola', side: 'sombra', r: { fx: { crit: 3 }, zeny: 3000 }, d: '+3% de crítico permanente e 3.000 zeny' },
    ] },
  { t: 'A Colmeia Órfã', lv: 34, obj: { k: 'boss', id: 'rainhaVespa' }, where: 'selva',
    intro: 'A <b>Rainha Vespa</b> da Selva Esmeralda engoliu um fragmento e ficou furiosa. Seus enxames atacam viajantes.',
    done: 'Sem a rainha, as larvas da colmeia ficaram sozinhas. O mel real dela vale uma fortuna... e é um poderoso fortificante.',
    choices: [
      { t: 'Proteger a colmeia até a nova rainha nascer', side: 'luz', r: { fx: { agi: 2 }, items: [['mel', 15]] }, d: '+2 AGI permanente e 15 Potes de Mel' },
      { t: 'Coletar o mel real', side: 'sombra', r: { fx: { atkPct: 4 } }, d: '+4% de ATQ permanente' },
    ] },
  { t: 'Pétalas Vermelhas', lv: 44, obj: { k: 'kill', id: 'raposaSakura', n: 20 }, where: 'sakura',
    intro: 'Os fragmentos reunidos cantam mais alto perto da <b>Floresta das Cerejeiras</b>, a leste. As raposas de lá estão possuídas por chamas. Acalme 20 delas.',
    done: 'As raposas levaram você a um santuário onde uma <b>máscara</b> de raposa repousa. Os aldeões deixam oferendas ali há séculos.',
    choices: [
      { t: 'Deixar uma oferenda no santuário', side: 'luz', r: { fx: { sor: 3 }, items: [['bolinhoSakura', 1]] }, d: '+3 SOR permanente e um Bolinho de Sakura' },
      { t: 'Levar as oferendas', side: 'sombra', r: { zeny: 15000, items: [['flordeSakura', 1]] }, d: '15.000 zeny e o chapéu Flor de Sakura' },
    ] },
  { t: 'A Kitsune de Nove Caudas', lv: 52, obj: { k: 'boss', id: 'kitsune' }, where: 'sakura',
    intro: 'A dona da máscara despertou: a <b>Kitsune Ancestral</b>. Ela diz que só entrega o fragmento a quem a vencer.',
    done: '"Você é digno(a)", diz a Kitsune. "Posso ser selada para sempre... ou emprestar meu fogo a você, se aceitar um pacto."',
    choices: [
      { t: 'Selar a Kitsune em paz', side: 'luz', r: { fx: { matkPct: 5, maxSpPct: 5 } }, d: '+5% ATQ mágico e +5% SP permanentes' },
      { t: 'Aceitar o pacto de fogo', side: 'sombra', r: { fx: { atkPct: 5, elemDmg: { fogo: 10 } } }, d: '+5% ATQ e +10% de dano contra monstros de Fogo' },
    ] },
  { t: 'O Navio que Não Afunda', lv: 60, obj: { k: 'boss', id: 'capitaoFantasma' }, where: 'naufragios',
    intro: 'Na <b>Costa dos Naufrágios</b>, um navio fantasma aparece toda noite. O capitão roubou um fragmento para tentar desfazer a própria maldição.',
    done: 'Derrotado, o Capitão Fantasma suplica: "Liberte minha tripulação!". O porão está cheio de ouro amaldiçoado.',
    choices: [
      { t: 'Libertar a tripulação', side: 'luz', r: { fx: { maxHpPct: 8 } }, d: '+8% de HP máximo permanente' },
      { t: 'Ficar com o ouro amaldiçoado', side: 'sombra', r: { zeny: 40000, fx: { zenyPct: 10 } }, d: '40.000 zeny e +10% de zeny permanente' },
    ] },
  { t: 'Engrenagens de Jade', lv: 68, obj: { k: 'collect', id: 'loot_sentinelaJade_0', n: 10 }, where: 'jade',
    intro: 'Nas <b>Montanhas de Jade</b>, autômatos antigos guardam o caminho para o próximo fragmento. Traga 10 Engrenagens das Sentinelas para eu estudar.',
    done: 'Descobri: os autômatos foram feitos para PROTEGER a Canção. Posso consertá-los... ou usar as engrenagens para forjar algo para você.',
    choices: [
      { t: 'Consertar os guardiões de jade', side: 'luz', r: { fx: { def: 10, resistAll: 3 } }, d: '+10 DEF e +3% resistência elemental' },
      { t: 'Forjar uma arma com as engrenagens', side: 'sombra', r: { items: [['oridecon', 8], ['pergaminhoProtecao', 2]], fx: { atk: 15 } }, d: '+15 ATQ permanente, 8 Pedras de Refino e 2 Pergaminhos de Proteção' },
    ] },
  { t: 'O Senhor das Sombras', lv: 78, obj: { k: 'boss', id: 'senhorSombras' }, where: 'ruinas',
    intro: 'Todos os fragmentos, menos um, estão com você. O último está com o <b>Senhor das Sombras</b>, nas Ruínas Sombrias. Ele quer a Canção para apagar a aurora.',
    done: 'O Senhor das Sombras cai, e a alma dele flutua, frágil. Ela ainda guarda um poder imenso.',
    choices: [
      { t: 'Purificar a alma dele', side: 'luz', r: { fx: { for: 3, agi: 3, vit: 3, int: 3, des: 3, sor: 3 } }, d: '+3 em todos os atributos' },
      { t: 'Absorver o poder sombrio', side: 'sombra', r: { fx: { atkPct: 8, matkPct: 8 } }, d: '+8% ATQ e +8% ATQ mágico' },
    ] },
  { t: 'A Canção da Aurora', lv: 90, obj: { k: 'boss', id: 'devorador' }, where: 'estelar',
    intro: 'Os fragmentos se unem e a Canção revela a verdade: ela prende o <b>Devorador de Estrelas</b>, que agora acorda no Observatório Estelar, no Abismo Estelar. É o fim da jornada.',
    done: 'O Devorador se desfaz em poeira de estrelas. A Canção da Aurora está completa em suas mãos. O que você fará com ela?',
    choices: [
      { t: 'Restaurar a aurora para todos', side: 'luz', need: { luz: 6 }, r: { fx: { for: 5, agi: 5, vit: 5, int: 5, des: 5, sor: 5, maxHpPct: 10 }, items: [['aureola', 1]] }, d: 'Final da Luz: +5 em tudo, +10% HP e a Auréola' },
      { t: 'Governar o continente', side: 'sombra', need: { sombra: 6 }, r: { fx: { atkPct: 12, matkPct: 12, crit: 5 }, items: [['chifresSombrios', 1]] }, d: 'Final da Sombra: +12% ATQ e ATQ mágico, +5% crítico e Chifres Sombrios' },
      { t: 'Partir para além do horizonte', side: null, r: { fx: { expPct: 20, dropPct: 15, moveSpd: 10 }, items: [['coroaEstelar', 1]] }, d: 'Final do Viajante: +20% EXP, +15% drop, +10% movimento e a Coroa Estelar' },
    ] },
];
const SIDE_N = { luz: 'Coração', sombra: 'Ambição' };
const Story = {
  get s() { return G.p.story; },
  cur() { return STORY[this.s.ch]; },
  objText(c, prog) {
    const o = c.obj, m = MAPS[destinations[STORY.indexOf(c)]?.[0]||c.where]?.n||'';
    if (o.k === 'kill') return `Derrote ${o.n}× ${MONSTERS[o.id].n} (${Math.min(prog, o.n)}/${o.n}) — ${m}`;
    if (o.k === 'boss') return `Derrote ${MONSTERS[o.id].n} (Nv. ${MONSTERS[o.id].lv}) — ${m}`;
    if (o.k === 'collect') return `Leve ${o.n}× ${ITEMS[o.id].n} à Cronista (${Math.min(countItem(G.p, o.id), o.n)}/${o.n}) — ${m}`;
    if (o.k === 'visit') return `Chegue a ${MAPS[o.id].n}`;
    return '';
  },
  isDone() {
    const c = this.cur(), s = this.s; if (!c) return false;
    if (c.obj.k === 'collect') return countItem(G.p, c.obj.id) >= c.obj.n;
    if (c.obj.k === 'kill') return s.prog >= c.obj.n;
    return s.prog >= 1;
  },
  tracker() {
    const c = this.cur(), s = this.s; if (!c) return null;
    if (s.st === 'active') return this.isDone() && c.obj.k !== 'collect' ? `Capítulo ${s.ch + 1}: volte a uma Cronista` : `Capítulo ${s.ch + 1}: ${this.objText(c, s.prog)}`;
    return G.p.baseLv >= c.lv ? `Capítulo ${s.ch + 1}: fale com a Cronista em uma cidade` : `Capítulo ${s.ch + 1} no nível ${c.lv}`;
  },
  onKill(id) {
    const c = this.cur(), s = this.s; if (!c || s.st !== 'active') return;
    if ((c.obj.k === 'kill' || c.obj.k === 'boss') && c.obj.id === id) {
      if(this.isDone())return; s.prog++;
      if (this.isDone()) { UI.log(`📖 Capítulo "${c.t}" concluído! Volte a uma Cronista em qualquer cidade.`, 'boss'); UI.banner('Capítulo concluído!', 'Fale com a Cronista para decidir'); Audio.fx('levelup'); }
      UI.dirty = true;
    }
  },
  onVisit(id) {
    const c = this.cur(), s = this.s; if (!c || s.st !== 'active') return;
    if (c.obj.k === 'visit' && c.obj.id === id) { s.prog = 1; UI.log(`📖 Você chegou a ${MAPS[id].n}. Volte à Cronista.`, 'boss'); }
  },
  talk() {
    const p = G.p, s = this.s, c = this.cur();
    const bar = `<div class="small m">Coração <b class="g">${s.light}</b> · Ambição <b class="r">${s.shadow}</b> — capítulo ${Math.min(s.ch + 1, STORY.length)}/${STORY.length}</div>`;
    if (!c) {
      const end = s.choices[STORY.length - 1];
      return UI.dialog('Cronista Aurélia', `A Canção da Aurora está completa. Você escolheu: <b>${end != null ? STORY[STORY.length - 1].choices[end].t : '—'}</b>. Ainda há monstros pelo mundo, chefes para desafiar e essências para colecionar. Obrigada por escrever esta história comigo!${bar}`, [{ t: 'Até mais!' }]);
    }
    if (s.st !== 'active') {
      if (p.baseLv < c.lv) return UI.dialog('Cronista Aurélia', `O próximo capítulo, <b>"${c.t}"</b>, começa quando você chegar ao <b>nível ${c.lv}</b>. Continue treinando!${bar}`, [{ t: 'Certo' }]);
      return UI.dialog(`Capítulo ${s.ch + 1} — ${c.t}`, `${c.intro}<br><br><b>Objetivo:</b> ${this.objText(c, 0)}${bar}`, [{ t: 'Aceitar', f: () => { s.st = 'active'; s.prog = 0; UI.log(`📖 Capítulo ${s.ch + 1}: ${c.t} — ${this.objText(c, 0)}`, 'sys'); UI.dirty = true; } }, { t: 'Depois' }]);
    }
    if (!this.isDone()) return UI.dialog(`Capítulo ${s.ch + 1} — ${c.t}`, `Ainda falta: <b>${this.objText(c, s.prog)}</b>.${bar}`, [{ t: 'Já vou' }]);
    this.showChoices();
  },
  showChoices() {
    const s = this.s, c = this.cur();
    const ok = (ch) => !ch.need || Object.entries(ch.need).every(([k, v]) => (k === 'luz' ? s.light : s.shadow) >= v);
    const list = c.choices.map((ch, i) => ({ ch, i })).filter(({ ch }) => ok(ch));
    const locked = c.choices.filter((ch) => !ok(ch));
    const html = `${c.done}<br><br>${list.map(({ ch }) => `<div class="schoice"><b>${ch.t}</b>${ch.side ? ` <span class="${ch.side === 'luz' ? 'g' : 'r'} small">(${SIDE_N[ch.side]})</span>` : ''}<br><span class="small m">${ch.d}</span></div>`).join('')}${locked.map((ch) => `<div class="schoice locked"><b>${ch.t}</b> <span class="small">— exige ${Object.entries(ch.need).map(([k, v]) => `${v} de ${SIDE_N[k]}`).join(', ')}</span></div>`).join('')}<div class="small m">Coração ${s.light} · Ambição ${s.shadow}</div>`;
    UI.dialog(`Capítulo ${s.ch + 1} — ${c.t}`, html, list.map(({ ch, i }) => ({ t: ch.t, f: () => this.choose(i) })));
  },
  choose(i) {
    const p = G.p, s = this.s, c = this.cur(), ch = c.choices[i], r = ch.r || {};
    if (c.obj.k === 'collect' && !takeItem(p, c.obj.id, c.obj.n)) { UI.log('Você não tem mais os itens necessários.', 'warn'); return; }
    if (ch.side === 'luz') s.light++; else if (ch.side === 'sombra') s.shadow++;
    if (r.fx) p.storyFx.push(r.fx);
    if (r.zeny) p.zeny += r.zeny;
    for (const [id, q] of r.items || []) addItem(p, id, q);
    s.choices[s.ch] = i; s.ch++; s.st = 'offer'; s.prog = 0;
    G.gainExp(Math.round(expNeed(Math.max(1, Math.min(p.baseLv, c.lv + 6))) * 0.6), Math.round(jobNeed(Math.min(p.jobLv, 40), CLASSES[p.cls].tier) * 0.5));
    G.recalc(); G.fx.levelUp(G.hero.pos, ch.side === 'sombra' ? '#b07cff' : '#ffd36b'); Audio.fx('levelup');
    UI.log(`📖 Você escolheu: ${ch.t}. Recompensa: ${ch.d}.`, 'lvl');
    UI.banner(c.t, s.ch >= STORY.length ? 'Fim da história — obrigado por jogar!' : `Próximo capítulo no nível ${STORY[s.ch].lv}`);
    Ev.emit('story', s.ch, ch);
    UI.dirty = true; G.save();
  },
};
