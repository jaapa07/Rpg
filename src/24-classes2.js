// ===== Classes novas (Espadachim, Invocador e suas avançadas) e o 4º nível: Classes Transcendentes =====
// Mecânicas novas de habilidade: invocações (aliados que lutam), zonas persistentes, raios em cadeia,
// teleporte-corte (blink), transformações (avatar) e escudos que absorvem dano.
const TRANS_BASE_LV = 70, TRANS_JOB_LV = 50;
const CLASS_GIFT = {};

// ---------- Classes ----------
Object.assign(CLASSES, {
  espadachim: { n: 'Espadachim', tier: 1, hp: 10, sp: 4, aspd: 1.06, maxJob: 50, color: '#c83a3a', color2: '#f0e0c0', next: ['samurai', 'ninja'],
    weapons: ['punho', 'adaga', 'espada', 'katar'], skills: ['corteRapido', 'laminaVento', 'posturaLamina', 'reflexos', 'passoRelampago', 'iaijutsu'],
    desc: 'Lâmina leve e veloz: cortes rápidos, teleportes-relâmpago e o golpe de saque. Atributos: AGI, FOR, DES.' },
  invocador: { n: 'Invocador', tier: 1, hp: 7, sp: 8, aspd: 0.82, maxJob: 50, color: '#2aa8a0', color2: '#c8f0ff', next: ['xama', 'conjurador'],
    weapons: ['punho', 'adaga', 'cajado', 'livro'], skills: ['espiritoLobo', 'orbeEspiritual', 'eloEspiritual', 'correnteEspiritual', 'totemVida', 'invocarGolem'],
    desc: 'Chama lobos espirituais, golens e totens para lutar ao seu lado. Atributos: INT, DES, VIT.' },
  samurai: { n: 'Samurai', tier: 2, hp: 15, sp: 5, aspd: 1.0, maxJob: 70, color: '#8a1a2a', color2: '#ffd04a', parent: 'espadachim', next: [],
    weapons: ['punho', 'adaga', 'espada'], skills: ['corteLua', 'tempestadeSakura', 'zanshin', 'kenjutsu', 'issen'],
    desc: 'Espadachim de honra: cortes em meia-lua, tempestades de pétalas cortantes e o golpe único Issen.' },
  ninja: { n: 'Ninja', tier: 2, hp: 11, sp: 5, aspd: 1.15, maxJob: 70, color: '#2a2a3a', color2: '#8affd0', parent: 'espadachim', next: [],
    weapons: ['punho', 'adaga', 'espada', 'katar'], skills: ['shuriken', 'clonesSombra', 'bombaFumaca', 'kunaiExplosiva', 'ninjutsu'],
    desc: 'Mestre(a) do disfarce: shurikens, clones de sombra que lutam com você e bombas de fumaça.' },
  xama: { n: 'Xamã', tier: 2, hp: 11, sp: 11, aspd: 0.86, maxJob: 70, color: '#5a7a2a', color2: '#ffb43b', parent: 'invocador', next: [],
    weapons: ['punho', 'maca', 'cajado', 'livro'], skills: ['raioAncestral', 'espiritoUrso', 'bencaoAncestral', 'almaFloresta', 'totemTempestade'],
    desc: 'Fala com os espíritos da natureza: raios em cadeia, um urso ancestral e totens de tempestade.' },
  conjurador: { n: 'Conjurador', tier: 2, hp: 8, sp: 13, aspd: 0.8, maxJob: 70, color: '#3a3aa8', color2: '#ff8a3a', parent: 'invocador', next: [],
    weapons: ['punho', 'adaga', 'cajado', 'livro'], skills: ['elementalFogo', 'elementalGelo', 'pactoElemental', 'detonacao', 'fenix'],
    desc: 'Invoca elementais de fogo e gelo, detona as próprias criaturas e chama a Fênix.' },
  // --- Transcendentes (4º nível) ---
  senhorRunas: { n: 'Senhor das Runas', tier: 3, hp: 20, sp: 5, aspd: 0.98, maxJob: 50, color: '#1a3a8a', color2: '#bff8ff', parent: 'cavaleiroRunico', next: [], weapons: ['punho', 'adaga', 'espada', 'maca', 'lanca'], skills: ['lancaCeleste', 'egideRunica', 'avatarRunico'], desc: 'O Cavaleiro Rúnico transcendido: lanças celestes, a Égide que absorve golpes e o Avatar Rúnico.' },
  magoAstral: { n: 'Mago Astral', tier: 3, hp: 7, sp: 16, aspd: 0.82, maxJob: 50, color: '#2a1a6a', color2: '#ffe0ff', parent: 'arquimago', next: [], weapons: ['punho', 'adaga', 'cajado'], skills: ['chuvaEstelar', 'paradaTempo', 'singularidade'], desc: 'Dobra o céu: chuva de estrelas que não para, o tempo congelado e a Singularidade.' },
  arqueiroDivino: { n: 'Arqueiro Divino', tier: 3, hp: 12, sp: 6, aspd: 1.12, maxJob: 50, color: '#2a7a4a', color2: '#fff0a0', parent: 'atiradorElite', next: [], weapons: ['punho', 'adaga', 'arco'], skills: ['flechaCorrente', 'chuvaCeleste', 'olhoFalcao'], desc: 'Flechas que saltam de inimigo em inimigo e uma chuva celeste que cobre o campo.' },
  santo: { n: 'Santo', tier: 3, hp: 13, sp: 13, aspd: 0.92, maxJob: 50, color: '#fffaf0', color2: '#ffd04a', parent: 'sumoSacerdote', next: [], weapons: ['punho', 'maca', 'cajado'], skills: ['campoSagrado', 'anjoGuardiao', 'graca'], desc: 'Campos sagrados que curam e queimam, um Anjo Guardião ao seu lado e a Graça que protege.' },
  ceifador: { n: 'Ceifador', tier: 3, hp: 12, sp: 6, aspd: 1.2, maxJob: 50, color: '#1a0a1a', color2: '#ff2a5a', parent: 'sombra', next: [], weapons: ['punho', 'adaga', 'espada', 'katar', 'arco'], skills: ['marcaMorte', 'dancaSombras', 'formaSombria'], desc: 'A sombra transcendida: a Marca da Morte, a Dança das Sombras e a Forma Sombria.' },
  engenheiro: { n: 'Engenheiro-Mestre', tier: 3, hp: 16, sp: 7, aspd: 0.96, maxJob: 50, color: '#6a4a1a', color2: '#ffd04a', parent: 'artifice', next: [], weapons: ['punho', 'adaga', 'espada', 'machado', 'maca', 'lanca'], skills: ['torreta', 'golemAco', 'canhaoOrbital'], desc: 'Constrói torretas e golens de aço e chama o Canhão Orbital.' },
  cruzado: { n: 'Cruzado Celestial', tier: 3, hp: 21, sp: 7, aspd: 0.92, maxJob: 50, color: '#ffffff', color2: '#ffb43b', parent: 'paladino', next: [], weapons: ['punho', 'adaga', 'espada', 'maca', 'lanca'], skills: ['juramento', 'martirio', 'avatarLuz'], desc: 'O escudo vivo da luz: Juramento que absorve dano, Martírio e o Avatar da Luz.' },
  lich: { n: 'Lich', tier: 3, hp: 9, sp: 16, aspd: 0.82, maxJob: 50, color: '#1a1a2a', color2: '#8affb0', parent: 'necromante', next: [], weapons: ['punho', 'adaga', 'cajado', 'livro'], skills: ['exercitoMortos', 'pragaSombria', 'formaLich'], desc: 'Comanda um exército de esqueletos, espalha a Praga e assume a Forma de Lich.' },
  reiFeras: { n: 'Rei das Feras', tier: 3, hp: 15, sp: 7, aspd: 1.08, maxJob: 50, color: '#4a6a2a', color2: '#ffb43b', parent: 'domador', next: [], weapons: ['punho', 'adaga', 'arco'], skills: ['matilha', 'ursoAncestral2', 'rugido'], desc: 'Lidera uma matilha de lobos e um urso colossal. O Rugido atordoa tudo ao redor.' },
  mestreChi: { n: 'Grão-Mestre do Chi', tier: 3, hp: 18, sp: 8, aspd: 1.05, maxJob: 50, color: '#ff9a2a', color2: '#ffffff', parent: 'monge', next: [], weapons: ['punho', 'maca', 'soqueira'], skills: ['cemPunhos', 'dragaoChi', 'despertar'], desc: 'Cem punhos num piscar, o Dragão de Chi e o Despertar que liberta o corpo.' },
  maestro: { n: 'Maestro', tier: 3, hp: 12, sp: 10, aspd: 1.08, maxJob: 50, color: '#a82a6a', color2: '#ffe08a', parent: 'trovador', next: [], weapons: ['punho', 'adaga', 'arco', 'instrumento'], skills: ['orquestra', 'notaFinal', 'hinoHerois'], desc: 'Rege uma orquestra que fere inimigos, notas que saltam entre eles e o Hino dos Heróis.' },
  homunculista: { n: 'Criador de Homúnculos', tier: 3, hp: 15, sp: 10, aspd: 0.95, maxJob: 50, color: '#2a7a5a', color2: '#ffe04a', parent: 'alquimista', next: [], weapons: ['punho', 'adaga', 'espada', 'machado', 'maca', 'livro'], skills: ['homunculo', 'pantanoAcido', 'pedraFilosofal'], desc: 'Cria um homúnculo que luta por você, alaga o chão de ácido e usa a Pedra Filosofal.' },
  shogun: { n: 'Shogun', tier: 3, hp: 18, sp: 6, aspd: 1.05, maxJob: 50, color: '#6a0a1a', color2: '#ffe08a', parent: 'samurai', next: [], weapons: ['punho', 'adaga', 'espada'], skills: ['milCortes', 'laminaDragao', 'espiritoBushido'], desc: 'Mil cortes num instante, a Lâmina do Dragão que atravessa tudo e o Espírito Bushido.' },
  mestreNinja: { n: 'Mestre Ninja', tier: 3, hp: 13, sp: 6, aspd: 1.2, maxJob: 50, color: '#1a1a2a', color2: '#4affb0', parent: 'ninja', next: [], weapons: ['punho', 'adaga', 'espada', 'katar'], skills: ['exercitoClones', 'espiralTrovao', 'passoKage'], desc: 'Um exército de clones, a Espiral do Trovão e o Passo Kage que corta tudo no caminho.' },
  grandeXama: { n: 'Grande Xamã', tier: 3, hp: 14, sp: 13, aspd: 0.9, maxJob: 50, color: '#3a5a1a', color2: '#8affd0', parent: 'xama', next: [], weapons: ['punho', 'maca', 'cajado', 'livro'], skills: ['espiritosAncestrais', 'tempestadeAncestral', 'avatarNatureza'], desc: 'Espíritos ancestrais lutam ao seu lado e a própria natureza vira tempestade.' },
  arquiconjurador: { n: 'Arquiconjurador', tier: 3, hp: 10, sp: 16, aspd: 0.82, maxJob: 50, color: '#1a1a6a', color2: '#ffb43b', parent: 'conjurador', next: [], weapons: ['punho', 'adaga', 'cajado', 'livro'], skills: ['dragaoElemental', 'tempestadeElemental', 'portalPrimordial'], desc: 'Invoca um dragão elemental e abre o Portal Primordial.' },
});
CLASSES.aprendiz.next.push('espadachim', 'invocador');
const TRANS_OF = { cavaleiroRunico: 'senhorRunas', arquimago: 'magoAstral', atiradorElite: 'arqueiroDivino', sumoSacerdote: 'santo', sombra: 'ceifador', artifice: 'engenheiro', paladino: 'cruzado', necromante: 'lich', domador: 'reiFeras', monge: 'mestreChi', trovador: 'maestro', alquimista: 'homunculista', samurai: 'shogun', ninja: 'mestreNinja', xama: 'grandeXama', conjurador: 'arquiconjurador' };
for (const k in TRANS_OF) CLASSES[k].next = [TRANS_OF[k]];
for (const id in CLASSES) CLASSES[id].id = id;

// ---------- Visual (roupas) ----------
Object.assign(OUTFITS, {
  espadachim: { body: '#c83a3a', trim: '#f0e0c0', legs: '#3a2a2a', boots: '#2a1a1a', scarf: '#f0e0c0' },
  invocador: { body: '#2aa8a0', trim: '#c8f0ff', legs: '#1a5a5a', boots: '#2a3a3a', robe: true, runes: '#c8f0ff' },
  samurai: { body: '#8a1a2a', trim: '#ffd04a', legs: '#2a2a3a', boots: '#1a1a1a', armor: '#3a3a4a', scarf: '#ffd04a' },
  ninja: { body: '#2a2a3a', trim: '#8affd0', legs: '#1a1a28', boots: '#0a0a14', scarf: '#2a2a3a', armor: '#3a3a4a' },
  xama: { body: '#5a7a2a', trim: '#ffb43b', legs: '#4a3a2a', boots: '#3a2a1a', robe: true, runes: '#ffb43b', cape: '#8a5a2a' },
  conjurador: { body: '#3a3aa8', trim: '#ff8a3a', legs: '#2a2a6a', boots: '#1a1a3a', robe: true, stars: true, runes: '#ff8a3a' },
  senhorRunas: { body: '#1a3a8a', trim: '#bff8ff', legs: '#2a3a5a', boots: '#1a1a2a', armor: '#f0f8ff', runes: '#bff8ff', cape: '#1a2a6a' },
  magoAstral: { body: '#2a1a6a', trim: '#ffe0ff', legs: '#1a0a4a', boots: '#0a0a1a', robe: true, emblem: true, stars: true, runes: '#ffe0ff' },
  arqueiroDivino: { body: '#2a7a4a', trim: '#fff0a0', legs: '#3a2a1a', boots: '#2a1a0a', cape: '#fff0a0', armor: '#d8c080', stars: true },
  santo: { body: '#fffaf0', trim: '#ffd04a', legs: '#f0e8d8', boots: '#d8b87a', robe: true, emblem: true, stars: true, cape: '#ffd04a' },
  ceifador: { body: '#1a0a1a', trim: '#ff2a5a', legs: '#0a0a10', boots: '#000000', scarf: '#ff2a5a', armor: '#2a1a2a', cape: '#1a0a1a', runes: '#ff2a5a' },
  engenheiro: { body: '#6a4a1a', trim: '#ffd04a', legs: '#3a2a1a', boots: '#2a1a0a', armor: '#c8b090', apron: true, runes: '#ffd04a' },
  cruzado: { body: '#ffffff', trim: '#ffb43b', legs: '#d8d8e8', boots: '#8a8a9a', armor: '#fff0b0', emblem: true, cape: '#2a4ad8', runes: '#ffe08a' },
  lich: { body: '#1a1a2a', trim: '#8affb0', legs: '#0a0a14', boots: '#000000', robe: true, runes: '#8affb0', stars: true, cape: '#2a1a3a' },
  reiFeras: { body: '#4a6a2a', trim: '#ffb43b', legs: '#4a3a1a', boots: '#2a1a0a', armor: '#a07a4a', scarf: '#ffb43b', cape: '#6a3a1a' },
  mestreChi: { body: '#ff9a2a', trim: '#ffffff', legs: '#8a2a1a', boots: '#4a2a1a', scarf: '#ffffff', runes: '#ffe08a' },
  maestro: { body: '#a82a6a', trim: '#ffe08a', legs: '#3a1a2a', boots: '#1a0a1a', cape: '#5a0a3a', stars: true, emblem: true },
  homunculista: { body: '#2a7a5a', trim: '#ffe04a', legs: '#2a3a2a', boots: '#1a1a0a', robe: true, apron: true, runes: '#ffe04a' },
  shogun: { body: '#6a0a1a', trim: '#ffe08a', legs: '#1a1a2a', boots: '#0a0a0a', armor: '#2a2a3a', cape: '#6a0a1a', runes: '#ffe08a' },
  mestreNinja: { body: '#1a1a2a', trim: '#4affb0', legs: '#0a0a14', boots: '#000000', scarf: '#c82a3a', armor: '#2a2a3a', runes: '#4affb0' },
  grandeXama: { body: '#3a5a1a', trim: '#8affd0', legs: '#3a2a1a', boots: '#2a1a0a', robe: true, runes: '#8affd0', cape: '#5a3a1a', stars: true },
  arquiconjurador: { body: '#1a1a6a', trim: '#ffb43b', legs: '#0a0a3a', boots: '#000010', robe: true, emblem: true, stars: true, runes: '#ffb43b', cape: '#3a1a6a' },
});

// ---------- Habilidades ----------
// campos novos: summon {mob|clone, n, dur, mult, magic, elem, range, aspd, scale, tint, spd}
//               zone {R, dur, every, mult, magic, elem, heal, status, color, follow, totem}
//               chain (saltos), blink (corta em linha e teleporta), transform (cor da aura), absorb (escudo)
const sp = (a, b) => (l) => Math.round(a + b * l);
Object.assign(SKILLS, {
  // --- Espadachim ---
  corteRapido: { n: 'Corte Rápido', max: 10, type: 'melee', sp: sp(6, 1), cast: () => 0, cd: 0.4, icon: 'slash', hits: () => 2, mult: (l) => 0.9 + 0.15 * l, desc: (l) => `Dois cortes rápidos de ${pct(0.9 + 0.15 * l)} cada.` },
  laminaVento: { n: 'Lâmina de Vento', max: 10, type: 'line', elem: 'vento', sp: sp(12, 2), cast: () => 0.2, cd: 1.2, icon: 'wind', mult: (l) => 1.5 + 0.3 * l, length: 7, desc: (l) => `Corta o ar: onda de Vento em linha com ${pct(1.5 + 0.3 * l)} de dano.` },
  posturaLamina: { n: 'Postura da Lâmina', max: 10, type: 'buff', sp: sp(18, 2), cast: () => 0, cd: 5, icon: 'fury', dur: (l) => 40 + l * 6, buff: (l) => ({ aspdPct: l * 2, crit: l, hit: l * 2 }), desc: (l) => `Por ${40 + l * 6}s: +${l * 2}% velocidade de ataque, +${l}% crítico e +${l * 2} precisão.` },
  reflexos: { n: 'Reflexos', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ flee: l * 3, wmast: { espada: l * 3, katar: l * 2 }, agi: Math.ceil(l / 3) }), desc: (l) => `+${l * 3} esquiva, +${l * 3}% de dano com espadas e +${l * 2}% com katares.` },
  passoRelampago: { n: 'Passo Relâmpago', max: 10, type: 'dash', blink: 6, sp: sp(14, 2), cast: () => 0, cd: 2.2, icon: 'dash', range: (l) => 7 + l * 0.2, mult: (l) => 1.6 + 0.3 * l, desc: (l) => `Atravessa o alvo como um relâmpago, ferindo todos no caminho com ${pct(1.6 + 0.3 * l)}.` },
  iaijutsu: { n: 'Iaijutsu', max: 10, type: 'melee', sp: sp(20, 3), cast: () => 0.4, cd: 2.5, icon: 'slash', mult: (l) => 3 + 0.55 * l, critBonus: 40, req: 15, desc: (l) => `Golpe de saque de ${pct(3 + 0.55 * l)} com +40% de chance de crítico.` },
  // --- Invocador ---
  espiritoLobo: { n: 'Espírito Lobo', max: 10, type: 'buff', sp: sp(16, 3), cast: () => 0.6, cd: 4, icon: 'wind', summon: { mob: 'loboCinza', n: (l) => (l >= 6 ? 2 : 1), dur: (l) => 40 + l * 5, mult: (l) => 0.5 + 0.08 * l, magic: true, elem: 'fantasma', tint: '#a8e8ff', scale: 1.1 }, desc: (l) => `Invoca ${l >= 6 ? 2 : 1} lobo(s) espiritual(is) por ${40 + l * 5}s. Cada mordida causa ${pct(0.5 + 0.08 * l)} do seu ATQ mágico.` },
  orbeEspiritual: { n: 'Orbe Espiritual', max: 10, type: 'bolt', elem: 'fantasma', magic: true, sp: sp(8, 2), cast: (l) => 0.5, cd: 0.6, icon: 'star', hits: () => 1, mult: (l) => 1.4 + 0.25 * l, range: 9, desc: (l) => `Orbe de energia espiritual: ${pct(1.4 + 0.25 * l)} de dano Fantasma.` },
  eloEspiritual: { n: 'Elo Espiritual', max: 10, type: 'passive', icon: 'bless', passive: (l) => ({ summonPct: l * 6, int: Math.ceil(l / 2), maxSpPct: l * 2 }), desc: (l) => `Suas invocações causam +${l * 6}% de dano. +${Math.ceil(l / 2)} INT e +${l * 2}% SP máximo.` },
  correnteEspiritual: { n: 'Corrente Espiritual', max: 10, type: 'bolt', elem: 'fantasma', magic: true, chain: (l) => 2 + Math.floor(l / 3), sp: sp(16, 2), cast: (l) => 0.7, cd: 1.2, icon: 'bolt', hits: () => 1, mult: (l) => 1.3 + 0.22 * l, range: 9, desc: (l) => `Raio espiritual que salta entre ${3 + Math.floor(l / 3)} inimigos (${pct(1.3 + 0.22 * l)}, −12% a cada salto).` },
  totemVida: { n: 'Totem da Vida', max: 10, type: 'aoeSelf', sp: sp(22, 3), cast: () => 0.5, cd: 8, icon: 'heal', radius: () => 4, zone: { R: () => 4, dur: (l) => 12 + l, every: 1, heal: (l, p) => Math.round(8 + l * 4 + p.baseLv * 0.8 + p.st.int * 0.5), color: '#9bffb0', totem: true }, desc: (l) => `Planta um totem que cura ${'~'}${8 + l * 4} + nível + INT/2 de HP por segundo na área, por ${12 + l}s.` },
  invocarGolem: { n: 'Invocar Golem', max: 10, type: 'buff', sp: sp(30, 4), cast: () => 1, cd: 10, icon: 'quake', req: 20, summon: { mob: 'golemPedra', n: () => 1, dur: (l) => 45 + l * 5, mult: (l) => 1.2 + 0.2 * l, magic: false, elem: 'terra', scale: 1.0, aspd: 1.6, guard: (l) => l * 2 }, desc: (l) => `Um golem de pedra luta por ${45 + l * 5}s (${pct(1.2 + 0.2 * l)} do seu ATQ) e reduz em ${l * 2}% o dano que você recebe.` },
  // --- Samurai ---
  corteLua: { n: 'Corte da Lua', max: 10, type: 'aoeSelf', sp: sp(20, 2), cast: () => 0, cd: 1.6, icon: 'slash', radius: () => 3.2, mult: (l) => 1.8 + 0.4 * l, hits: () => 1, desc: (l) => `Corte em meia-lua ao redor: ${pct(1.8 + 0.4 * l)}.` },
  tempestadeSakura: { n: 'Tempestade de Sakura', max: 10, type: 'aoeTarget', physical: true, sp: sp(30, 3), cast: () => 0.4, cd: 4, icon: 'wind', radius: () => 3.6, range: 8, hits: () => 1, mult: (l) => 0.6 + 0.12 * l, zone: { R: () => 3.6, dur: (l) => 6 + l * 0.4, every: 0.5, mult: (l) => 0.6 + 0.12 * l, color: '#ffb0d0', petals: true }, desc: (l) => `Pétalas cortantes giram na área por ${(6 + l * 0.4).toFixed(1)}s: ${pct(0.6 + 0.12 * l)} a cada meio segundo.` },
  zanshin: { n: 'Zanshin', max: 10, type: 'buff', sp: sp(25, 2), cast: () => 0, cd: 6, icon: 'eye', dur: (l) => 40 + l * 6, buff: (l) => ({ atkPct: l * 3, def: l * 3, crit: l }), desc: (l) => `Por ${40 + l * 6}s: +${l * 3}% ATQ, +${l * 3} DEF e +${l}% crítico.` },
  kenjutsu: { n: 'Kenjutsu', max: 10, type: 'passive', icon: 'slash', passive: (l) => ({ wmast: { espada: l * 5 }, atk: l * 5, hit: l * 2 }), desc: (l) => `+${l * 5}% de dano com espadas, +${l * 5} ATQ e +${l * 2} precisão.` },
  issen: { n: 'Issen', max: 10, type: 'dash', blink: 9, sp: sp(50, 6), cast: () => 0.5, cd: 6, icon: 'dash', range: () => 9, mult: (l) => 5 + 1.1 * l, req: 25, desc: (l) => `O golpe único: atravessa tudo em linha com ${pct(5 + 1.1 * l)} de dano.` },
  // --- Ninja ---
  shuriken: { n: 'Shuriken', max: 10, type: 'ranged', physical: true, sp: sp(8, 1), cast: () => 0, cd: 0.5, icon: 'star', hits: (l) => 1 + Math.floor(l / 3), mult: (l) => 1 + 0.15 * l, nobow: true, range: 8, desc: (l) => `Arremessa ${1 + Math.floor(l / 3)} shuriken(s) de ${pct(1 + 0.15 * l)}.` },
  clonesSombra: { n: 'Clones de Sombra', max: 10, type: 'buff', sp: sp(30, 3), cast: () => 0.3, cd: 10, icon: 'shadow', summon: { clone: true, n: (l) => (l >= 7 ? 2 : 1), dur: (l) => 25 + l * 3, mult: (l) => 0.35 + 0.05 * l, magic: false, tint: '#3a2a5a' }, desc: (l) => `Cria ${l >= 7 ? 2 : 1} clone(s) seu(s) por ${25 + l * 3}s que atacam com ${pct(0.35 + 0.05 * l)} do seu ATQ.` },
  bombaFumaca: { n: 'Bomba de Fumaça', max: 10, type: 'aoeSelf', sp: sp(20, 2), cast: () => 0, cd: 8, icon: 'shadow', radius: () => 3.6, mult: (l) => 0.8 + 0.15 * l, hits: () => 1, status: ['cego', (l) => 30 + l * 5], smoke: true, desc: (l) => `Explode fumaça (${pct(0.8 + 0.15 * l)}), cega inimigos e deixa você invisível por alguns segundos.` },
  kunaiExplosiva: { n: 'Kunai Explosiva', max: 10, type: 'aoeTarget', physical: true, elem: 'fogo', sp: sp(20, 3), cast: () => 0.2, cd: 1.5, icon: 'fire', radius: () => 2.8, mult: (l) => 2 + 0.4 * l, hits: () => 1, range: 8, status: ['queimadura', () => 25], desc: (l) => `Kunai com selo de fogo: explosão de ${pct(2 + 0.4 * l)}.` },
  ninjutsu: { n: 'Ninjutsu', max: 10, type: 'passive', icon: 'dagger', passive: (l) => ({ wmast: { katar: l * 4, adaga: l * 4 }, crit: l, flee: l * 2, moveSpd: l * 1.5 }), desc: (l) => `+${l * 4}% de dano com katares e adagas, +${l}% crítico, +${l * 2} esquiva e +${l * 1.5}% velocidade.` },
  // --- Xamã ---
  raioAncestral: { n: 'Raio Ancestral', max: 10, type: 'bolt', elem: 'vento', magic: true, chain: (l) => 3 + Math.floor(l / 3), sp: sp(22, 3), cast: (l) => 0.8, cd: 1, icon: 'bolt', hits: () => 1, mult: (l) => 1.8 + 0.35 * l, range: 10, status: ['atordoado', () => 12], desc: (l) => `Raio que salta entre ${4 + Math.floor(l / 3)} inimigos (${pct(1.8 + 0.35 * l)}) e pode atordoar.` },
  espiritoUrso: { n: 'Espírito Urso', max: 10, type: 'buff', sp: sp(35, 4), cast: () => 1, cd: 8, icon: 'quake', summon: { mob: 'ursoPardo', n: () => 1, dur: (l) => 50 + l * 5, mult: (l) => 1.4 + 0.22 * l, magic: true, elem: 'terra', tint: '#c8ffb0', scale: 1.2, aspd: 1.4, guard: (l) => l }, desc: (l) => `Um urso ancestral luta por ${50 + l * 5}s (${pct(1.4 + 0.22 * l)} do ATQ mágico) e reduz ${l}% do dano que você recebe.` },
  bencaoAncestral: { n: 'Bênção Ancestral', max: 10, type: 'buff', sp: sp(30, 3), cast: () => 0.5, cd: 8, icon: 'bless', dur: (l) => 50 + l * 6, buff: (l) => ({ matkPct: l * 3, maxHpPct: l * 2, hpRegenPct: l * 20, summonPct: l * 4 }), desc: (l) => `Por ${50 + l * 6}s: +${l * 3}% ATQ mágico, +${l * 2}% HP, regeneração e +${l * 4}% de dano das invocações.` },
  almaFloresta: { n: 'Alma da Floresta', max: 10, type: 'passive', icon: 'heal', passive: (l) => ({ summonPct: l * 5, int: l, vit: Math.ceil(l / 2), resist: { vento: l * 2, terra: l * 2 } }), desc: (l) => `+${l * 5}% de dano das invocações, +${l} INT, +${Math.ceil(l / 2)} VIT e resistência a Vento e Terra.` },
  totemTempestade: { n: 'Totem da Tempestade', max: 10, type: 'aoeTarget', elem: 'vento', magic: true, sp: sp(50, 5), cast: () => 1, cd: 10, icon: 'bolt', radius: () => 4.5, range: 9, hits: () => 1, mult: (l) => 1 + 0.2 * l, req: 20, zone: { R: () => 4.5, dur: (l) => 10 + l, every: 0.8, mult: (l) => 1 + 0.2 * l, magic: true, elem: 'vento', color: '#9be6ff', totem: true, bolts: true }, desc: (l) => `Totem que chama raios na área por ${10 + l}s (${pct(1 + 0.2 * l)} por raio).` },
  // --- Conjurador ---
  elementalFogo: { n: 'Elemental de Fogo', max: 10, type: 'buff', sp: sp(28, 3), cast: () => 0.8, cd: 6, icon: 'fire', summon: { mob: 'fatuoChama', n: () => 1, dur: (l) => 45 + l * 5, mult: (l) => 1 + 0.18 * l, magic: true, elem: 'fogo', range: 6, scale: 1.3, aspd: 1.2 }, desc: (l) => `Invoca um elemental de fogo que dispara bolas de fogo (${pct(1 + 0.18 * l)}) por ${45 + l * 5}s.` },
  elementalGelo: { n: 'Elemental de Gelo', max: 10, type: 'buff', sp: sp(28, 3), cast: () => 0.8, cd: 6, icon: 'ice', summon: { mob: 'elementalAgua', n: () => 1, dur: (l) => 45 + l * 5, mult: (l) => 0.9 + 0.16 * l, magic: true, elem: 'agua', range: 6, scale: 1.0, aspd: 1.3, status: ['congelado', 12] }, desc: (l) => `Invoca um elemental de gelo (${pct(0.9 + 0.16 * l)}) que pode congelar inimigos, por ${45 + l * 5}s.` },
  pactoElemental: { n: 'Pacto Elemental', max: 10, type: 'passive', icon: 'star', passive: (l) => ({ summonPct: l * 6, matk: l * 6, castPct: l }), desc: (l) => `+${l * 6}% de dano das invocações, +${l * 6} ATQ mágico e −${l}% de tempo de conjuração.` },
  detonacao: { n: 'Detonação', max: 10, type: 'aoeSelf', elem: 'fogo', magic: true, sp: sp(20, 3), cast: () => 0.3, cd: 3, icon: 'fire', radius: () => 3.5, mult: (l) => 2.5 + 0.5 * l, hits: () => 1, detonate: true, desc: (l) => `Todas as suas invocações explodem, causando ${pct(2.5 + 0.5 * l)} ao redor de cada uma (sem invocações, explode ao seu redor com metade do dano).` },
  fenix: { n: 'Fênix', max: 10, type: 'buff', sp: sp(70, 7), cast: () => 1.6, cd: 20, icon: 'fire', req: 25, summon: { mob: 'papagaio', n: () => 1, dur: (l) => 30 + l * 3, mult: (l) => 2.2 + 0.4 * l, magic: true, elem: 'fogo', range: 7, scale: 1.8, aspd: 0.9, tint: '#ff7a2a', glow: true, aoe: 2.2 }, desc: (l) => `A Fênix desce por ${30 + l * 3}s e cospe chamas em área (${pct(2.2 + 0.4 * l)}).` },
  // ======== Transcendentes ========
  lancaCeleste: { n: 'Lança Celeste', max: 10, type: 'line', elem: 'sagrado', sp: sp(40, 4), cast: () => 0.5, cd: 2, icon: 'pierce', mult: (l) => 4 + 0.8 * l, length: 10, desc: (l) => `Lança de luz que atravessa 10 metros: ${pct(4 + 0.8 * l)}.` },
  egideRunica: { n: 'Égide Rúnica', max: 10, type: 'buff', sp: sp(40, 4), cast: () => 0, cd: 15, icon: 'shield', dur: () => 20, buff: (l) => ({ def: l * 5 }), absorb: (l, p) => Math.round(G.D.maxHp * (0.15 + 0.025 * l)), desc: (l) => `Escudo de runas que absorve ${Math.round((0.15 + 0.025 * l) * 100)}% do seu HP máximo em dano (20s).` },
  avatarRunico: { n: 'Avatar Rúnico', max: 10, type: 'buff', sp: sp(80, 6), cast: () => 1, cd: 60, icon: 'fury', dur: (l) => 20 + l * 2, transform: '#8fe8ff', buff: (l) => ({ atkPct: 20 + l * 3, def: 30 + l * 5, aspdPct: 10 + l, maxHpPct: 10 + l * 2 }), desc: (l) => `Torna-se um gigante de runas por ${20 + l * 2}s: +${20 + l * 3}% ATQ, +${30 + l * 5} DEF, +${10 + l}% vel. de ataque e +${10 + l * 2}% HP.` },
  chuvaEstelar: { n: 'Chuva Estelar', max: 10, type: 'aoeTarget', elem: 'neutro', magic: true, vis: 'meteor', sp: sp(60, 6), cast: (l) => 1.8, cd: 8, icon: 'meteor', radius: () => 5, range: 10, hits: () => 1, mult: (l) => 1.5 + 0.3 * l, zone: { R: () => 5, dur: (l) => 6 + l * 0.4, every: 0.7, mult: (l) => 1.2 + 0.25 * l, magic: true, elem: 'neutro', color: '#ffe0ff', meteors: true }, desc: (l) => `Estrelas caem sem parar na área por ${(6 + l * 0.4).toFixed(1)}s (${pct(1.2 + 0.25 * l)} cada).` },
  paradaTempo: { n: 'Parada do Tempo', max: 10, type: 'aoeSelf', elem: 'fantasma', magic: true, sp: sp(70, 5), cast: () => 0.5, cd: 30, icon: 'eye', radius: () => 7, mult: (l) => 1 + 0.2 * l, hits: () => 1, stun: 4, timeStop: true, desc: (l) => `Congela o tempo num raio de 7 metros: ${pct(1 + 0.2 * l)} e os inimigos ficam parados por 4s (chefes por menos).` },
  singularidade: { n: 'Singularidade', max: 10, type: 'aoeTarget', elem: 'fantasma', magic: true, sp: sp(110, 10), cast: (l) => 3, cd: 14, icon: 'shadow', radius: () => 5.5, mult: (l) => 2.2 + 0.5 * l, hits: () => 5, range: 10, pull: true, desc: (l) => `Abre uma singularidade que puxa e esmaga: 5 golpes de ${pct(2.2 + 0.5 * l)}.` },
  flechaCorrente: { n: 'Flecha em Corrente', max: 10, type: 'ranged', bow: true, chain: (l) => 3 + Math.floor(l / 2), sp: sp(25, 3), cast: () => 0.3, cd: 0.8, icon: 'arrow', hits: () => 1, mult: (l) => 2.4 + 0.45 * l, desc: (l) => `Flecha que ricocheteia em ${4 + Math.floor(l / 2)} inimigos (${pct(2.4 + 0.45 * l)}).` },
  chuvaCeleste: { n: 'Chuva Celeste', max: 10, type: 'aoeTarget', bow: true, physical: true, elem: 'sagrado', vis: 'arrows', sp: sp(55, 5), cast: () => 0.8, cd: 9, icon: 'rain', radius: () => 5, hits: () => 1, mult: (l) => 1.2 + 0.25 * l, zone: { R: () => 5, dur: (l) => 6 + l * 0.4, every: 0.5, mult: (l) => 1 + 0.2 * l, elem: 'sagrado', color: '#fff0a0', arrows: true }, desc: (l) => `Flechas de luz caem na área por ${(6 + l * 0.4).toFixed(1)}s (${pct(1 + 0.2 * l)} a cada meio segundo).` },
  olhoFalcao: { n: 'Olho do Falcão', max: 10, type: 'buff', sp: sp(60, 4), cast: () => 0.5, cd: 50, icon: 'eye', dur: (l) => 25 + l * 2, transform: '#fff0a0', buff: (l) => ({ atkPct: 15 + l * 3, crit: 10 + l * 2, range: 2, aspdPct: 10 + l * 1.5 }), desc: (l) => `Por ${25 + l * 2}s: +${15 + l * 3}% ATQ, +${10 + l * 2}% crítico, +2 alcance e vel. de ataque.` },
  campoSagrado: { n: 'Campo Sagrado', max: 10, type: 'aoeSelf', elem: 'sagrado', magic: true, sp: sp(50, 5), cast: () => 1, cd: 12, icon: 'holy', radius: () => 5, mult: (l) => 0.8 + 0.18 * l, hits: () => 1, zone: { R: () => 5, dur: (l) => 12 + l, every: 1, mult: (l) => 0.8 + 0.18 * l, magic: true, elem: 'sagrado', heal: (l, p) => Math.round(G.D.maxHp * (0.02 + 0.004 * l)), color: '#ffe27a' }, desc: (l) => `Campo de luz por ${12 + l}s: cura ${(2 + 0.4 * l).toFixed(1)}% do HP por segundo e fere inimigos (${pct(0.8 + 0.18 * l)}).` },
  anjoGuardiao: { n: 'Anjo Guardião', max: 10, type: 'buff', sp: sp(70, 6), cast: () => 1.5, cd: 20, icon: 'holy', summon: { mob: 'querubim', n: () => 1, dur: (l) => 40 + l * 4, mult: (l) => 1.6 + 0.3 * l, magic: true, elem: 'sagrado', range: 6, scale: 1.2, aspd: 1.2, heal: (l) => 0.01 + l * 0.002, guard: (l) => 5 + l }, desc: (l) => `Um anjo protege você por ${40 + l * 4}s: dispara luz (${pct(1.6 + 0.3 * l)}), cura ${(1 + l * 0.2).toFixed(1)}% do HP a cada golpe e reduz ${5 + l}% do dano recebido.` },
  graca: { n: 'Graça', max: 10, type: 'buff', sp: sp(60, 4), cast: () => 0.5, cd: 20, icon: 'bless', dur: () => 25, buff: (l) => ({ resistAll: 5 + l, mdef: l * 4 }), absorb: (l) => Math.round(G.D.maxHp * (0.2 + 0.03 * l)), desc: (l) => `Escudo de luz que absorve ${Math.round((0.2 + 0.03 * l) * 100)}% do HP máximo e dá +${5 + l}% de resistência por 25s.` },
  marcaMorte: { n: 'Marca da Morte', max: 10, type: 'melee', elem: 'sombrio', sp: sp(40, 4), cast: () => 0, cd: 2, icon: 'shadow', mult: (l) => 6 + 1.2 * l, critBonus: 50, execute: 0.25, desc: (l) => `Golpe de ${pct(6 + 1.2 * l)} com +50% de crítico. Dano triplo contra alvos com menos de 25% de HP.` },
  dancaSombras: { n: 'Dança das Sombras', max: 10, type: 'dash', blink: 8, elem: 'sombrio', sp: sp(35, 4), cast: () => 0, cd: 3, icon: 'dash', range: () => 8, mult: (l) => 3 + 0.6 * l, hiddenBonus: 1.5, desc: (l) => `Atravessa as sombras cortando tudo na linha (${pct(3 + 0.6 * l)}, +50% se estiver invisível).` },
  formaSombria: { n: 'Forma Sombria', max: 10, type: 'buff', sp: sp(60, 4), cast: () => 0, cd: 50, icon: 'shadow', dur: (l) => 20 + l * 2, transform: '#ff2a5a', buff: (l) => ({ atkPct: 15 + l * 3, crit: 15 + l * 2, aspdPct: 15 + l * 2, flee: 20 + l * 3 }), desc: (l) => `Por ${20 + l * 2}s: +${15 + l * 3}% ATQ, +${15 + l * 2}% crítico, vel. de ataque e esquiva.` },
  torreta: { n: 'Torreta', max: 10, type: 'buff', sp: sp(40, 4), cast: () => 1, cd: 8, icon: 'hammer', summon: { mob: 'sentinelaJade', n: (l) => (l >= 6 ? 2 : 1), dur: (l) => 40 + l * 4, mult: (l) => 1.2 + 0.22 * l, magic: false, range: 7, scale: 0.9, aspd: 0.7, still: true, bullet: true }, desc: (l) => `Monta ${l >= 6 ? 2 : 1} torreta(s) que disparam rápido (${pct(1.2 + 0.22 * l)} do ATQ) por ${40 + l * 4}s.` },
  golemAco: { n: 'Golem de Aço', max: 10, type: 'buff', sp: sp(60, 6), cast: () => 1.5, cd: 20, icon: 'quake', summon: { mob: 'golemDourado', n: () => 1, dur: (l) => 50 + l * 5, mult: (l) => 2.4 + 0.4 * l, magic: false, scale: 1.3, aspd: 1.5, guard: (l) => 8 + l, slam: true }, desc: (l) => `Golem de aço (${pct(2.4 + 0.4 * l)} em área) que reduz ${8 + l}% do dano que você recebe, por ${50 + l * 5}s.` },
  canhaoOrbital: { n: 'Canhão Orbital', max: 10, type: 'aoeTarget', elem: 'fogo', physical: true, vis: 'meteor', sp: sp(90, 8), cast: (l) => 2.5, cd: 12, icon: 'meteor', radius: () => 5.5, mult: (l) => 6 + 1.3 * l, hits: () => 1, range: 11, desc: (l) => `Disparo orbital devastador: ${pct(6 + 1.3 * l)} numa área enorme.` },
  juramento: { n: 'Juramento', max: 10, type: 'buff', sp: sp(45, 4), cast: () => 0, cd: 15, icon: 'shield', dur: () => 25, buff: (l) => ({ def: l * 6, raceRes: { demonio: l * 2, morto: l * 2 } }), absorb: (l) => Math.round(G.D.maxHp * (0.25 + 0.03 * l)), desc: (l) => `Juramento sagrado: escudo que absorve ${Math.round((0.25 + 0.03 * l) * 100)}% do HP máximo por 25s.` },
  martirio: { n: 'Martírio', max: 10, type: 'aoeSelf', elem: 'sagrado', sp: sp(60, 5), cast: () => 0.6, cd: 5, icon: 'holy', radius: () => 5, mult: (l) => 3.5 + 0.7 * l, hits: () => 2, hpScale: true, desc: (l) => `Explosão de luz: 2 golpes de ${pct(3.5 + 0.7 * l)} que ficam mais fortes quanto mais HP máximo você tem.` },
  avatarLuz: { n: 'Avatar da Luz', max: 10, type: 'buff', sp: sp(80, 6), cast: () => 1, cd: 60, icon: 'holy', dur: (l) => 20 + l * 2, transform: '#ffe27a', welem: 'sagrado', buff: (l) => ({ atkPct: 15 + l * 3, def: 40 + l * 5, resistAll: 10 + l, hpRegenPct: 100 + l * 20 }), desc: (l) => `Por ${20 + l * 2}s: arma Sagrada, +${15 + l * 3}% ATQ, +${40 + l * 5} DEF e +${10 + l}% resistência.` },
  exercitoMortos: { n: 'Exército dos Mortos', max: 10, type: 'buff', sp: sp(60, 6), cast: () => 1.2, cd: 15, icon: 'shadow', summon: { mob: 'esqueletoSoldado', n: (l) => 2 + Math.floor(l / 4), dur: (l) => 35 + l * 4, mult: (l) => 0.9 + 0.16 * l, magic: true, elem: 'sombrio', tint: '#a8ffc8', scale: 1 }, desc: (l) => `Levanta ${2 + Math.floor(l / 4)} esqueletos guerreiros por ${35 + l * 4}s (${pct(0.9 + 0.16 * l)} do ATQ mágico cada).` },
  pragaSombria: { n: 'Praga Sombria', max: 10, type: 'aoeTarget', elem: 'sombrio', magic: true, sp: sp(50, 5), cast: (l) => 1.2, cd: 8, icon: 'poison', radius: () => 4.5, range: 10, hits: () => 1, mult: (l) => 1 + 0.2 * l, zone: { R: () => 4.5, dur: (l) => 8 + l * 0.6, every: 0.8, mult: (l) => 1 + 0.2 * l, magic: true, elem: 'sombrio', color: '#8a5cff', status: ['veneno', 15], lifesteal: 0.05 }, desc: (l) => `Névoa da praga por ${(8 + l * 0.6).toFixed(1)}s: ${pct(1 + 0.2 * l)} por pulso, envenena e drena vida.` },
  formaLich: { n: 'Forma de Lich', max: 10, type: 'buff', sp: sp(80, 6), cast: () => 1, cd: 60, icon: 'shadow', dur: (l) => 25 + l * 2, transform: '#8affb0', buff: (l) => ({ matkPct: 25 + l * 4, castPct: 15 + l, spRegenPct: 100 + l * 20, summonPct: 20 + l * 3 }), desc: (l) => `Por ${25 + l * 2}s: +${25 + l * 4}% ATQ mágico, −${15 + l}% conjuração e invocações mais fortes.` },
  matilha: { n: 'Matilha', max: 10, type: 'buff', sp: sp(50, 5), cast: () => 0.8, cd: 15, icon: 'wind', summon: { mob: 'loboLunar', n: (l) => 2 + Math.floor(l / 5), dur: (l) => 40 + l * 4, mult: (l) => 1 + 0.2 * l, magic: false, scale: 1, aspd: 0.9 }, desc: (l) => `Chama ${2 + Math.floor(l / 5)} lobos lunares por ${40 + l * 4}s (${pct(1 + 0.2 * l)} do ATQ cada).` },
  ursoAncestral2: { n: 'Urso Colossal', max: 10, type: 'buff', sp: sp(60, 6), cast: () => 1, cd: 20, icon: 'quake', summon: { mob: 'ursoPolar', n: () => 1, dur: (l) => 45 + l * 5, mult: (l) => 2.2 + 0.4 * l, magic: false, scale: 1.6, aspd: 1.4, guard: (l) => 6 + l, slam: true }, desc: (l) => `Um urso colossal luta por ${45 + l * 5}s (${pct(2.2 + 0.4 * l)} em área) e reduz ${6 + l}% do dano recebido.` },
  rugido: { n: 'Rugido do Rei', max: 10, type: 'aoeSelf', sp: sp(45, 4), cast: () => 0, cd: 12, icon: 'fury', radius: () => 6, mult: (l) => 2 + 0.4 * l, hits: () => 1, stun: 2.5, roar: true, desc: (l) => `Rugido que atordoa tudo num raio de 6 metros (${pct(2 + 0.4 * l)}) e fortalece suas feras por 20s.` },
  cemPunhos: { n: 'Cem Punhos', max: 10, type: 'melee', sp: sp(40, 4), cast: () => 0, cd: 1.5, icon: 'fury', hits: () => 8, mult: (l) => 0.9 + 0.18 * l, desc: (l) => `8 socos num piscar de olhos, ${pct(0.9 + 0.18 * l)} cada.` },
  dragaoChi: { n: 'Dragão de Chi', max: 10, type: 'line', elem: 'sagrado', sp: sp(60, 5), cast: () => 0.6, cd: 4, icon: 'bless', mult: (l) => 5 + 1 * l, length: 11, desc: (l) => `Um dragão de energia avança 11 metros: ${pct(5 + l)}.` },
  despertar: { n: 'Despertar', max: 10, type: 'buff', sp: sp(70, 5), cast: () => 0, cd: 60, icon: 'fury', dur: (l) => 20 + l * 2, transform: '#ffd04a', buff: (l) => ({ atkPct: 20 + l * 4, aspdPct: 20 + l * 2, moveSpd: 20, crit: 10 + l }), desc: (l) => `Por ${20 + l * 2}s: +${20 + l * 4}% ATQ, +${20 + l * 2}% vel. de ataque, +20% velocidade e +${10 + l}% crítico.` },
  orquestra: { n: 'Orquestra', max: 10, type: 'aoeSelf', elem: 'vento', magic: true, sp: sp(50, 5), cast: () => 0.6, cd: 12, icon: 'star', radius: () => 5, mult: (l) => 0.8 + 0.18 * l, hits: () => 1, zone: { R: () => 5, dur: (l) => 12 + l, every: 1, mult: (l) => 0.8 + 0.18 * l, magic: true, elem: 'vento', color: '#ff9ad6', follow: true, notes: true, buff: (l) => ({ atkPct: l * 2, matkPct: l * 2, aspdPct: l }) }, desc: (l) => `Uma orquestra toca à sua volta por ${12 + l}s: notas ferem inimigos (${pct(0.8 + 0.18 * l)}) e você ganha +${l * 2}% ATQ/ATQ mágico.` },
  notaFinal: { n: 'Nota Final', max: 10, type: 'bolt', elem: 'fantasma', magic: true, chain: (l) => 4 + Math.floor(l / 2), sp: sp(35, 4), cast: (l) => 0.5, cd: 1.2, icon: 'star', hits: () => 1, mult: (l) => 2.4 + 0.45 * l, range: 10, desc: (l) => `Uma nota que salta entre ${5 + Math.floor(l / 2)} inimigos (${pct(2.4 + 0.45 * l)}).` },
  hinoHerois: { n: 'Hino dos Heróis', max: 10, type: 'buff', sp: sp(70, 5), cast: () => 1, cd: 45, icon: 'star', dur: (l) => 40 + l * 4, transform: '#ff9ad6', buff: (l) => ({ atkPct: 10 + l * 2, matkPct: 10 + l * 2, aspdPct: 10 + l, maxHpPct: 10 + l, moveSpd: 15 }), desc: (l) => `Por ${40 + l * 4}s: +${10 + l * 2}% ATQ e ATQ mágico, +${10 + l}% vel. de ataque e HP, +15% velocidade.` },
  homunculo: { n: 'Homúnculo', max: 10, type: 'buff', sp: sp(50, 5), cast: () => 1.2, cd: 12, icon: 'poison', summon: { mob: 'diabrete', n: () => 1, dur: (l) => 60 + l * 6, mult: (l) => 1.8 + 0.35 * l, magic: false, elem: 'veneno', tint: '#a8ffb0', scale: 1.1, aspd: 1, status: ['veneno', 25] }, desc: (l) => `Um homúnculo luta por ${60 + l * 6}s (${pct(1.8 + 0.35 * l)} com veneno).` },
  pantanoAcido: { n: 'Pântano Ácido', max: 10, type: 'aoeTarget', elem: 'veneno', physical: true, sp: sp(50, 5), cast: () => 0.8, cd: 8, icon: 'rain', radius: () => 4.5, range: 9, hits: () => 1, mult: (l) => 1 + 0.2 * l, zone: { R: () => 4.5, dur: (l) => 8 + l * 0.6, every: 0.7, mult: (l) => 1 + 0.2 * l, elem: 'veneno', color: '#b0ff4a', status: ['lento', 40], bubbles: true }, desc: (l) => `Alaga a área de ácido por ${(8 + l * 0.6).toFixed(1)}s: ${pct(1 + 0.2 * l)} por pulso e lentidão.` },
  pedraFilosofal: { n: 'Pedra Filosofal', max: 10, type: 'buff', sp: sp(70, 5), cast: () => 0.5, cd: 60, icon: 'star', dur: (l) => 30 + l * 3, transform: '#ffe04a', buff: (l) => ({ atkPct: 15 + l * 3, matkPct: 15 + l * 3, maxHpPct: 15 + l * 2, hpRegenPct: 150, potionPct: 50 }), desc: (l) => `Por ${30 + l * 3}s: +${15 + l * 3}% ATQ e ATQ mágico, +${15 + l * 2}% HP e poções +50%.` },
  milCortes: { n: 'Mil Cortes', max: 10, type: 'aoeSelf', sp: sp(50, 5), cast: () => 0.2, cd: 3, icon: 'slash', radius: () => 4.2, mult: (l) => 1.1 + 0.22 * l, hits: () => 6, desc: (l) => `6 rajadas de cortes ao redor, ${pct(1.1 + 0.22 * l)} cada.` },
  laminaDragao: { n: 'Lâmina do Dragão', max: 10, type: 'dash', blink: 11, elem: 'fogo', sp: sp(70, 6), cast: () => 0.6, cd: 6, icon: 'fire', range: () => 11, mult: (l) => 7 + 1.4 * l, desc: (l) => `Atravessa 11 metros como um dragão de fogo: ${pct(7 + 1.4 * l)} em todos na linha.` },
  espiritoBushido: { n: 'Espírito Bushido', max: 10, type: 'buff', sp: sp(70, 5), cast: () => 0, cd: 60, icon: 'fury', dur: (l) => 20 + l * 2, transform: '#ff4a4a', buff: (l) => ({ atkPct: 25 + l * 4, crit: 10 + l * 2, hit: 30, def: 20 + l * 3 }), desc: (l) => `Por ${20 + l * 2}s: +${25 + l * 4}% ATQ, +${10 + l * 2}% crítico e +${20 + l * 3} DEF.` },
  exercitoClones: { n: 'Exército de Clones', max: 10, type: 'buff', sp: sp(60, 6), cast: () => 0.3, cd: 18, icon: 'shadow', summon: { clone: true, n: (l) => 3 + Math.floor(l / 4), dur: (l) => 25 + l * 3, mult: (l) => 0.5 + 0.07 * l, magic: false, tint: '#2a3a4a' }, desc: (l) => `Cria ${3 + Math.floor(l / 4)} clones por ${25 + l * 3}s (${pct(0.5 + 0.07 * l)} do seu ATQ cada).` },
  espiralTrovao: { n: 'Espiral do Trovão', max: 10, type: 'bolt', elem: 'vento', physical: true, chain: (l) => 4 + Math.floor(l / 2), sp: sp(35, 4), cast: () => 0.2, cd: 1, icon: 'bolt', hits: () => 1, mult: (l) => 2.6 + 0.5 * l, range: 9, sure: true, desc: (l) => `Esfera de trovão que salta entre ${5 + Math.floor(l / 2)} inimigos (${pct(2.6 + 0.5 * l)}).` },
  passoKage: { n: 'Passo Kage', max: 10, type: 'dash', blink: 10, elem: 'sombrio', sp: sp(40, 4), cast: () => 0, cd: 2.5, icon: 'dash', range: () => 10, mult: (l) => 4 + 0.8 * l, hiddenBonus: 1.6, desc: (l) => `Some e reaparece 10 metros adiante cortando tudo no caminho (${pct(4 + 0.8 * l)}).` },
  espiritosAncestrais: { n: 'Espíritos Ancestrais', max: 10, type: 'buff', sp: sp(60, 6), cast: () => 1.2, cd: 15, icon: 'bless', summon: { mob: 'almaPenada', n: (l) => 2 + Math.floor(l / 5), dur: (l) => 40 + l * 4, mult: (l) => 1.3 + 0.25 * l, magic: true, elem: 'fantasma', range: 6, tint: '#a8ffd0', scale: 1.1, aspd: 1.1 }, desc: (l) => `Chama ${2 + Math.floor(l / 5)} espíritos ancestrais por ${40 + l * 4}s (${pct(1.3 + 0.25 * l)} cada disparo).` },
  tempestadeAncestral: { n: 'Tempestade Ancestral', max: 10, type: 'aoeTarget', elem: 'vento', magic: true, vis: 'lightning', sp: sp(70, 6), cast: (l) => 1.5, cd: 10, icon: 'bolt', radius: () => 5.5, range: 10, hits: () => 1, mult: (l) => 1.5 + 0.3 * l, zone: { R: () => 5.5, dur: (l) => 8 + l * 0.5, every: 0.6, mult: (l) => 1.3 + 0.26 * l, magic: true, elem: 'vento', color: '#8affd0', bolts: true, status: ['atordoado', 8] }, desc: (l) => `Tempestade de raios por ${(8 + l * 0.5).toFixed(1)}s numa área enorme (${pct(1.3 + 0.26 * l)} por raio).` },
  avatarNatureza: { n: 'Avatar da Natureza', max: 10, type: 'buff', sp: sp(80, 6), cast: () => 1, cd: 60, icon: 'heal', dur: (l) => 25 + l * 2, transform: '#8affd0', buff: (l) => ({ matkPct: 20 + l * 3, maxHpPct: 20 + l * 2, hpRegenPct: 200 + l * 30, summonPct: 25 + l * 3 }), desc: (l) => `Por ${25 + l * 2}s: +${20 + l * 3}% ATQ mágico, +${20 + l * 2}% HP, grande regeneração e invocações mais fortes.` },
  dragaoElemental: { n: 'Dragão Elemental', max: 10, type: 'buff', sp: sp(90, 8), cast: () => 2, cd: 25, icon: 'fire', summon: { mob: 'serpeFogo', n: () => 1, dur: (l) => 40 + l * 4, mult: (l) => 3 + 0.55 * l, magic: true, elem: 'fogo', range: 6, scale: 1.0, aspd: 1.3, aoe: 2.8, tint: '#ffb08a' }, desc: (l) => `Um dragão elemental luta por ${40 + l * 4}s cuspindo fogo em área (${pct(3 + 0.55 * l)}).` },
  tempestadeElemental: { n: 'Tempestade Elemental', max: 10, type: 'bolt', elem: 'fogo', magic: true, chain: (l) => 5 + Math.floor(l / 2), sp: sp(45, 4), cast: (l) => 0.8, cd: 1.2, icon: 'star', hits: () => 1, mult: (l) => 2.4 + 0.45 * l, range: 10, rainbow: true, desc: (l) => `Orbe que salta entre ${6 + Math.floor(l / 2)} inimigos trocando de elemento (fogo, gelo, raio, terra) (${pct(2.4 + 0.45 * l)}).` },
  portalPrimordial: { n: 'Portal Primordial', max: 10, type: 'aoeTarget', elem: 'neutro', magic: true, sp: sp(100, 8), cast: (l) => 2.2, cd: 16, icon: 'meteor', radius: () => 5, range: 10, hits: () => 1, mult: (l) => 2 + 0.4 * l, zone: { R: () => 5, dur: (l) => 8 + l * 0.5, every: 0.5, mult: (l) => 1.2 + 0.25 * l, magic: true, elem: 'neutro', color: '#ffb43b', rainbow: true, pull: true }, desc: (l) => `Abre um portal que puxa inimigos e dispara os quatro elementos por ${(8 + l * 0.5).toFixed(1)}s (${pct(1.2 + 0.25 * l)} por pulso).` },
});
for (const id in SKILLS) SKILLS[id].id = id;

// ---------- Motor das mecânicas novas ----------
const Powers = {
  summons: [], zones: [], shieldMesh: null, auraT: 0,
  // monstro mais próximo de um ponto
  near(p, r, skip) { let best = null, bd = r; for (const m of G.mobs) { if (m.dead || (skip && skip.has(m))) continue; const d = Math.hypot(m.pos.x - p.x, m.pos.z - p.z); if (d < bd) { bd = d; best = m; } } return best; },
  summonMul() { return 1 + ((G.D.bonus.summonPct || 0) + (G.roarUntil > G.now ? 30 : 0)) / 100; },
  // dano de uma fonte aliada
  hit(m, mult, magic, elem, extra) {
    if (!m || m.dead) return null;
    const D = G.D, r = magic ? magicDamage(D, m, mult, elem || 'neutro') : physDamage(D, m, mult, elem || null, { sure: true });
    G.hitMob(m, r, extra || null, 1);
    return r;
  },
  // começo comum das habilidades tratadas aqui
  pay(a) {
    const p = G.p, sk = SKILLS[a.id];
    if (sk.zeny) p.zeny -= sk.zeny(a.lv);
    p.sp -= sk.sp(a.lv); G.cooldowns[a.id] = G.now + (sk.cd || 0.3);
    G.hero.act(sk.magic || sk.type === 'buff' || sk.summon || sk.zone ? 'cast' : G.D.wtype === 'arco' ? 'shoot' : 'attack');
  },
  // ---- invocações ----
  summon(sk, lv) {
    const S = sk.summon, n = S.n(lv), h = G.hero.pos;
    this.summons.filter((s) => s.sk === sk.id).forEach((s) => this.unsummon(s));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + G.yaw, x = h.x + Math.cos(a) * 1.6, z = h.z + Math.sin(a) * 1.6;
      let ent;
      if (S.clone) {
        ent = makeHero(G.scene, Object.assign({}, G.heroLook()), true); ent.pos.set(x, 0, z);
        if (ent.inst) { ent.inst.mat.transparent = true; ent.inst.mat.opacity = 0.7; ent.inst.mat.color.set(S.tint || '#4a4a6a'); }
        else if (ent.mat) { ent.mat.opacity = 0.65; ent.mat.color.set(S.tint || '#4a4a6a'); }
      } else {
        if (!MONSTERS[S.mob]) continue;
        ent = makeMob(G.scene, S.mob, x, z, { pet: true }); ent.tint = S.tint || null;
        const k = (S.scale || 1) / 0.7;
        if (ent.is3d) { ent.inst.root.scale.multiplyScalar(k); ent.h *= k; } else { ent.h *= k; ent.w *= k; }
      }
      const s = { ent, sk: sk.id, lv, S, until: G.now + S.dur(lv), cd: rand(0.2, 0.8), target: null, idx: i, clone: !!S.clone };
      this.summons.push(s);
      G.fx.pillar({ x, y: G.map.heightAt(x, z), z }, S.tint || (S.elem ? ELEM[S.elem].c : '#9be6ff'), 3, 0.7, 0.9);
      G.fx.burst({ x, y: G.map.heightAt(x, z) + 0.5, z }, S.tint || '#c8f0ff', 18, 2.5, 0.6, 0.3);
    }
    Audio.fx('buff'); UI.log(`${sk.n}: ${n > 1 ? n + ' aliados invocados' : 'aliado invocado'} por ${S.dur(lv)}s.`, 'sys');
  },
  unsummon(s, quiet) {
    const i = this.summons.indexOf(s); if (i < 0) return; this.summons.splice(i, 1);
    if (!quiet && G.map) G.fx.burst({ x: s.ent.pos.x, y: s.ent.pos.y + 0.6, z: s.ent.pos.z }, '#c8f0ff', 14, 2, 0.5, 0.3);
    s.ent.dispose();
  },
  guard() { let g = 0; for (const s of this.summons) if (s.S.guard) g += s.S.guard(s.lv); return Math.min(45, g); },
  updateSummons(dt) {
    const h = G.hero, map = G.map, now = G.now;
    for (const s of this.summons.slice()) {
      const e = s.ent, S = s.S;
      if (now > s.until || G.p.dead) { this.unsummon(s); continue; }
      if (!s.target || s.target.dead || Math.hypot(s.target.pos.x - h.pos.x, s.target.pos.z - h.pos.z) > 13) s.target = this.near(h.pos, 11);
      const t = s.target, range = S.range || (S.clone ? 1.5 : 1.7), spd = S.spd || 5.2;
      e.moving = false;
      const go = (tx, tz, stop) => { if (S.still) return; const dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz); if (d <= stop) return; const st = Math.min(d - stop, spd * dt); const nx = e.pos.x + dx / d * st, nz = e.pos.z + dz / d * st; if (!map.blocked(nx, nz) || (e.def && e.def.fly)) { e.pos.x = nx; e.pos.z = nz; } else if (d > 6) { e.pos.x = nx; e.pos.z = nz; } e.moving = true; if (S.clone) e.face(dx, dz, G.yaw); else { e.left = dx > 0; e.dir = Math.atan2(dx, dz); } };
      if (Math.hypot(h.pos.x - e.pos.x, h.pos.z - e.pos.z) > 16) { e.pos.x = h.pos.x - 1; e.pos.z = h.pos.z - 1; }
      s.cd -= dt;
      if (t) {
        const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, d = Math.hypot(dx, dz);
        if (d > range + t.w * 0.15) go(t.pos.x, t.pos.z, range * 0.8);
        else {
          if (S.clone) e.face(dx, dz, G.yaw); else { e.dir = Math.atan2(dx, dz); e.left = dx > 0; }
          if (s.cd <= 0) { s.cd = (S.aspd || 1.0) / (S.clone ? Math.max(0.6, G.D.aspd / 1.4) : 1); this.summonAttack(s, t); }
        }
      } else {
        const a = (s.idx / Math.max(1, this.summons.length)) * TAU + now * 0.2;
        go(h.pos.x + Math.cos(a) * 2.2, h.pos.z + Math.sin(a) * 2.2, 0.4);
      }
      if (S.clone) e.update(dt, map); else e.update(dt, map, now);
    }
  },
  summonAttack(s, t) {
    const e = s.ent, S = s.S, mult = S.mult(s.lv) * this.summonMul() * (S.clone ? 1 : 1);
    const col = S.elem ? ELEM[S.elem].c : '#ffffff';
    if (S.clone) e.act(G.D.wtype === 'arco' ? 'shoot' : 'attack'); else e.atkAnim = 0.3;
    const after = () => {
      if (t.dead || !G.map) return;
      if (S.aoe || S.slam) {
        const R = S.aoe || 2.4, c = S.slam ? t.pos : t.pos;
        G.fx.ring(c, col, 0.3, R, 0.4, 0.1, 0.25); G.fx.burst({ x: c.x, y: c.y + 0.4, z: c.z }, col, 18, 3, 0.5, 0.3);
        for (const m of G.mobsNear(c, R)) this.hit(m, mult, S.magic, S.elem);
        Audio.fx(S.slam ? 'boom' : 'magic', S.elem);
      } else {
        const r = this.hit(t, mult, S.magic, S.elem);
        if (r && !r.miss && S.status) G.mobStatus(t, S.status[0], S.status[1]);
        if (!S.range) G.fx.burst(t.pos.clone().setY(t.pos.y + t.h * 0.5), S.clone ? '#b8a8ff' : col, 8, 2, 0.35, 0.25);
      }
      if (S.heal) { const v = Math.round(G.D.maxHp * S.heal(s.lv)); G.p.hp = Math.min(G.D.maxHp, G.p.hp + v); }
    };
    if (S.range) {
      const from = new THREE.Vector3(e.pos.x, e.pos.y + (e.h || 1) * 0.7, e.pos.z);
      G.fx.projectile(from, t, S.bullet ? '#ffe08a' : col, S.elem === 'agua' ? 'ice' : S.bullet ? 'arrow' : 'orb', S.bullet ? 26 : 14, after);
    } else G.after(0.15, after);
  },
  // ---- zonas ----
  zone(sk, lv, pt) {
    const Z = sk.zone, R = Z.R(lv), y = G.map.heightAt(pt.x, pt.z);
    const g = new THREE.Group(); g.position.set(pt.x, y + 0.08, pt.z);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 48), G.fx.additive(Z.color, 0.18)); disc.rotation.x = -Math.PI / 2; g.add(disc);
    const ring = new THREE.Mesh(new THREE.RingGeometry(R - 0.12, R, 64), G.fx.additive(Z.color, 0.7)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
    const rune = new THREE.Mesh(new THREE.RingGeometry(R * 0.45, R * 0.5, 6), G.fx.additive(Z.color, 0.45)); rune.rotation.x = -Math.PI / 2; rune.position.y = 0.03; g.add(rune);
    if (Z.totem) {
      const tm = new THREE.MeshToonMaterial({ color: '#8a5a3a', gradientMap: M3D.grad() });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.8, 8), tm); pole.position.y = 0.9; pole.castShadow = true; g.add(pole);
      for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.5 - i * 0.08, 0.28, 0.5 - i * 0.08), new THREE.MeshToonMaterial({ color: i % 2 ? Z.color : '#c88a4a', gradientMap: M3D.grad() })); k.position.y = 0.45 + i * 0.5; k.rotation.y = i * 0.6; g.add(k); }
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: Z.color })); orb.position.y = 2.0; g.add(orb); g.userData.orb = orb;
    }
    G.scene.add(g);
    this.zones.push({ sk: sk.id, lv, Z, R, g, ring, rune, pt: { x: pt.x, y, z: pt.z }, until: G.now + Z.dur(lv), tick: 0.15, t: 0, el: 0 });
    if (Z.buff) this.zoneBuff(sk, lv, Z.dur(lv));
  },
  zoneBuff(sk, lv, dur) { G.buffs = G.buffs.filter((b) => b.id !== sk.id); G.buffs.push({ id: sk.id, n: sk.n, until: G.now + dur, fx: sk.zone.buff(lv) }); G.recalc(); },
  clearZones() { for (const z of this.zones) { G.scene.remove(z.g); z.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } this.zones = []; },
  updateZones(dt) {
    const h = G.hero.pos;
    for (const z of this.zones.slice()) {
      z.t += dt;
      if (G.now > z.until) { G.scene.remove(z.g); z.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); this.zones.splice(this.zones.indexOf(z), 1); continue; }
      if (z.Z.follow) { z.pt.x = h.x; z.pt.z = h.z; z.pt.y = h.y; z.g.position.set(h.x, h.y + 0.08, h.z); }
      z.rune.rotation.z += dt * 0.8; z.ring.material.opacity = 0.5 + Math.sin(z.t * 4) * 0.2;
      if (z.g.userData.orb) z.g.userData.orb.position.y = 2 + Math.sin(z.t * 3) * 0.12;
      if (z.Z.pull) for (const m of G.mobsNear(z.pt, z.R + 1)) { if (m.def.boss) continue; const dx = z.pt.x - m.pos.x, dz = z.pt.z - m.pos.z, d = Math.hypot(dx, dz); if (d > 0.6) { const st = Math.min(d - 0.5, 2.2 * dt); const nx = m.pos.x + dx / d * st, nz = m.pos.z + dz / d * st; if (!G.map.blocked(nx, nz)) { m.pos.x = nx; m.pos.z = nz; } } }
      // partículas de ambiente
      if (Math.random() < dt * 8) { const a = rand(0, TAU), r = rand(0, z.R); G.fx.burst({ x: z.pt.x + Math.cos(a) * r, y: z.pt.y + 0.2, z: z.pt.z + Math.sin(a) * r }, z.Z.color, z.Z.petals ? 3 : 2, z.Z.petals ? 2.5 : 1, 0.7, z.Z.petals ? 0.22 : 0.16, 1.5); }
      z.tick -= dt; if (z.tick > 0) continue; z.tick = z.Z.every;
      const sk = SKILLS[z.sk], lv = z.lv, Z = z.Z;
      if (Z.heal && Math.hypot(h.x - z.pt.x, h.z - z.pt.z) <= z.R) { const v = Z.heal(lv, G.p); G.p.hp = Math.min(G.D.maxHp, G.p.hp + v); UI.float(h.clone().setY(h.y + 2), '+' + fmt(v), 'heal'); }
      if (!Z.mult) continue;
      const targets = G.mobsNear(z.pt, z.R); if (!targets.length) continue;
      const elems = ['fogo', 'agua', 'vento', 'terra'];
      const hitOne = (m) => {
        const el = Z.rainbow ? elems[z.el++ % 4] : Z.elem;
        const r = this.hit(m, Z.mult(lv), Z.magic, el);
        if (r && !r.miss) { if (Z.status) G.mobStatus(m, Z.status[0], Z.status[1]); if (Z.lifesteal) G.p.hp = Math.min(G.D.maxHp, G.p.hp + Math.round(r.dmg * Z.lifesteal)); }
      };
      if (Z.bolts) { const picks = targets.slice().sort(() => Math.random() - 0.5).slice(0, 3); for (const m of picks) { G.fx.lightning(m.pos.clone(), Z.color); hitOne(m); } Audio.fx('magic', 'vento'); }
      else if (Z.meteors) { const m = targets[Math.floor(Math.random() * targets.length)]; const p2 = m.pos.clone(); G.fx.meteor(p2, () => { for (const mm of G.mobsNear(p2, 1.8)) hitOne(mm); Audio.fx('boom'); }); }
      else if (Z.arrows) { for (let j = 0; j < 4; j++) { const ox = z.pt.x + rand(-z.R, z.R) * 0.7, oz = z.pt.z + rand(-z.R, z.R) * 0.7; const to = new THREE.Vector3(ox, G.map.heightAt(ox, oz), oz); G.fx.projectile(new THREE.Vector3(ox - 1, to.y + 9, oz - 1), to, Z.color, 'arrow', 30, null); } G.after(0.3, () => { for (const m of G.mobsNear(z.pt, z.R)) hitOne(m); }); }
      else { for (const m of targets) hitOne(m); G.fx.ring(z.pt, Z.color, 0.3, z.R, 0.4, 0.1, 0.15); if (Z.notes) Audio.fx('magic', 'vento'); }
    }
  },
  // ---- raio em cadeia ----
  chain(sk, lv, first) {
    const n = sk.chain(lv) + 1, hitSet = new Set(), elems = ['fogo', 'agua', 'vento', 'terra'];
    let cur = first, from = new THREE.Vector3(G.hero.pos.x, G.hero.pos.y + 1.1, G.hero.pos.z), k = 1, i = 0;
    const step = () => {
      if (!cur || cur.dead || !G.map || i >= n) return;
      hitSet.add(cur); const t = cur, el = sk.rainbow ? elems[i % 4] : sk.elem, col = el ? ELEM[el].c : '#ffffff', mult = sk.mult(lv) * k;
      G.fx.projectile(from, t, sk.gun ? '#ffe08a' : col, sk.bow ? 'arrow' : sk.gun ? 'bullet' : el === 'agua' ? 'ice' : 'orb', sk.bow || sk.gun ? 32 : 24, () => {
        if (t.dead) return;
        const r = sk.magic ? magicDamage(G.D, t, mult, el) : physDamage(G.D, t, mult, el || null, { sure: true });
        G.hitMob(t, r, sk, lv); G.fx.burst(t.pos.clone().setY(t.pos.y + t.h * 0.5), col, 10, 2.5, 0.4, 0.28);
        if (el === 'vento') G.fx.lightning(t.pos.clone(), col);
      });
      from = new THREE.Vector3(t.pos.x, t.pos.y + t.h * 0.5, t.pos.z);
      cur = this.near(t.pos, 6.5, hitSet); k *= 0.88; i++;
      if (cur) G.after(0.12, step);
    };
    Audio.fx(sk.bow ? 'arrow' : sk.gun ? 'shot' : 'magic', sk.elem); step();
  },
  // ---- corte-teleporte ----
  blink(sk, lv, t, wasHidden) {
    const h = G.hero.pos, dir = new THREE.Vector3(t.pos.x - h.x, 0, t.pos.z - h.z); const d0 = dir.length() || 1; dir.divideScalar(d0);
    const L = Math.max(sk.blink, d0 + 1.5), col = sk.elem ? ELEM[sk.elem].c : '#9be6ff';
    const hits = G.mobs.filter((m) => { if (m.dead) return false; const rx = m.pos.x - h.x, rz = m.pos.z - h.z; const pr = rx * dir.x + rz * dir.z; return pr >= -0.5 && pr <= L + 0.5 && Math.abs(rx * dir.z - rz * dir.x) < 1.2 + m.w * 0.15; });
    let end = L; while (end > 0.5 && G.map.blocked(h.x + dir.x * end, h.z + dir.z * end)) end -= 0.5;
    for (let k = 0; k <= 8; k++) G.after(k * 0.015, () => G.fx.burst({ x: h.x + dir.x * end * k / 8, y: h.y + 0.9, z: h.z + dir.z * end * k / 8 }, col, 5, 1.5, 0.35, 0.25));
    const ox = h.x, oz = h.z; h.x = ox + dir.x * end; h.z = oz + dir.z * end; G.path = null;
    G.hero.face(dir.x, dir.z, G.yaw);
    const mult = sk.mult(lv) * (wasHidden && sk.hiddenBonus ? sk.hiddenBonus : 1);
    hits.forEach((m, i) => G.after(0.08 + i * 0.05, () => { if (m.dead) return; G.hitMob(m, physDamage(G.D, m, mult, sk.elem || null, { sure: true, critBonus: 10 }), sk, lv); G.fx.burst(m.pos.clone().setY(m.pos.y + 0.7), col, 12, 3, 0.4, 0.3); G.fx.ring(m.pos, col, 0.2, 1.4, 0.3); }));
    Audio.fx('crit');
  },
  // ---- escudo ----
  setShield(v) {
    G.absorb = Math.max(G.absorb || 0, v); G.absorbUntil = G.now + 25;
    if (!this.shieldMesh) { this.shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), G.fx.additive('#8fe8ff', 0.18)); G.scene.add(this.shieldMesh); }
    UI.log(`🛡️ Escudo: absorve ${fmt(v)} de dano.`, 'sys');
  },
  update(dt) {
    if (!G.map) return;
    this.updateSummons(dt); this.updateZones(dt);
    const h = G.hero;
    // escudo
    if (this.shieldMesh) {
      if (!(G.absorb > 0) || G.now > G.absorbUntil) { G.absorb = 0; G.scene.remove(this.shieldMesh); this.shieldMesh.geometry.dispose(); this.shieldMesh.material.dispose(); this.shieldMesh = null; }
      else { this.shieldMesh.position.set(h.pos.x, h.pos.y + 1, h.pos.z); this.shieldMesh.material.opacity = 0.14 + Math.sin(G.now * 5) * 0.05; this.shieldMesh.rotation.y += dt; }
    }
    // transformação (avatar): maior e com aura
    const tf = G.buffs.find((b) => b.transform);
    const target = tf ? 1.28 : 1;
    if (h.is3d) { const s = h.root.scale.x; if (Math.abs(s - target) > 0.001) h.root.scale.setScalar(lerp(s, target, Math.min(1, dt * 6))); }
    if (tf) { this.auraT -= dt; if (this.auraT <= 0) { this.auraT = 0.12; const a = rand(0, TAU); G.fx.burst({ x: h.pos.x + Math.cos(a) * 0.6, y: h.pos.y + rand(0.2, 2), z: h.pos.z + Math.sin(a) * 0.6 }, tf.transform, 3, 1.2, 0.6, 0.2, 2.5); } }
  },
  clearAll() { for (const s of this.summons.slice()) this.unsummon(s, true); this.clearZones(); },
};

// ---------- Ganchos no núcleo do jogo ----------
{
  const _exec = G.execSkill;
  G.execSkill = function (a) {
    const p = this.p, sk = SKILLS[a.id], lv = a.lv, hp = this.hero.pos;
    const special = sk.summon || sk.zone || sk.chain || sk.blink || sk.detonate || sk.timeStop || sk.execute || sk.hpScale || sk.roar || sk.smoke || sk.nobow;
    if (!special) {
      _exec.call(this, a);
      if (sk.transform) { this.fx.pillar(hp, sk.transform, 6, 1, 1.2); this.fx.ring(hp, sk.transform, 0.3, 4, 0.7); UI.banner(sk.n, CLASSES[p.cls].n); }
      if (sk.absorb) Powers.setShield(sk.absorb(lv, p));
      return;
    }
    if (a.target && a.target.dead && sk.type !== 'aoeTarget' && !sk.summon) { this.endCast(); return; }
    const wasHidden = this.hidden();
    if (sk.summon) { Powers.pay(a); Powers.summon(sk, lv); this.endCast(); return; }
    if (sk.zone) {
      Powers.pay(a); if (!sk.smoke) this.unhide();
      const pt = sk.type === 'aoeTarget' ? (a.point || (a.target && a.target.pos.clone())) : hp.clone();
      if (!pt) { this.endCast(); return; }
      Powers.zone(sk, lv, pt); this.fx.pillar(pt, sk.zone.color, 4, 0.7, sk.zone.R(lv) * 0.6); Audio.fx(sk.magic ? 'magic' : 'buff', sk.elem);
      this.endCast(); return;
    }
    if (sk.chain) { Powers.pay(a); this.unhide(); Powers.chain(sk, lv, a.target); this.endCast(); return; }
    if (sk.blink) { Powers.pay(a); this.unhide(); Powers.blink(sk, lv, a.target, wasHidden); this.endCast(); return; }
    if (sk.nobow) { // shuriken: projétil físico sem precisar de arco
      Powers.pay(a); this.unhide(); const t = a.target, n = sk.hits(lv);
      for (let i = 0; i < n; i++) this.after(i * 0.1, () => { if (!this.map) return; Audio.fx('arrow'); this.fx.projectile(new THREE.Vector3(hp.x, hp.y + 1.1, hp.z), t, '#d8e8ff', 'orb', 24, () => { if (!t.dead) this.hitMob(t, physDamage(this.D, t, sk.mult(lv), null, { critBonus: 5 }), sk, lv); }); });
      this.endCast(); return;
    }
    if (sk.execute) { // dano triplo em alvo fraco
      Powers.pay(a); this.unhide(); const t = a.target, low = t.hp < t.maxHp * sk.execute;
      const r = physDamage(this.D, t, sk.mult(lv) * (low ? 3 : 1), sk.elem, { critBonus: sk.critBonus }); this.hitMob(t, r, sk, lv);
      this.fx.burst(t.pos.clone().setY(t.pos.y + t.h * 0.5), '#ff2a5a', 22, 4, 0.5, 0.3); this.fx.ring(t.pos, '#ff2a5a', 0.2, 2, 0.4); if (low) UI.float(t.pos.clone().setY(t.pos.y + t.h + 0.5), 'EXECUÇÃO!', 'crit');
      Audio.fx('crit'); this.endCast(); return;
    }
    if (sk.detonate) {
      Powers.pay(a); const list = Powers.summons.slice(), R = sk.radius(lv), col = ELEM.fogo.c;
      const centers = list.length ? list.map((s) => ({ x: s.ent.pos.x, y: s.ent.pos.y, z: s.ent.pos.z })) : [{ x: hp.x, y: hp.y, z: hp.z }];
      const mult = sk.mult(lv) * (list.length ? Powers.summonMul() : 0.5);
      list.forEach((s) => Powers.unsummon(s, true));
      centers.forEach((c, i) => this.after(i * 0.12, () => { if (!this.map) return; this.fx.burst({ x: c.x, y: c.y + 0.5, z: c.z }, col, 34, 5, 0.7, 0.4, 3); this.fx.ring(c, col, 0.3, R, 0.5, 0.1, 0.3); Audio.fx('boom'); for (const m of this.mobsNear(c, R)) this.hitMob(m, magicDamage(this.D, m, mult, 'fogo'), sk, lv); }));
      this.endCast(); return;
    }
    // aoeSelf com efeitos extras (parada do tempo, martírio, rugido, fumaça)
    Powers.pay(a); if (!sk.smoke) this.unhide();
    const R = sk.radius(lv), n = sk.hits ? sk.hits(lv) : 1, col = sk.elem ? ELEM[sk.elem].c : '#e8e8ff';
    const mult = sk.mult(lv) * (sk.hpScale ? 1 + this.D.maxHp / 20000 : 1);
    for (let i = 0; i < n; i++) this.after(i * 0.25, () => {
      if (!this.map) return;
      this.fx.ring(hp, col, 0.3, R, 0.6, 0.1, 0.35); this.fx.burst({ x: hp.x, y: hp.y + 0.3, z: hp.z }, col, 30, 5, 0.7, 0.35, 2.5); Audio.fx('boom');
      for (const m of this.mobsNear(hp, R)) {
        const r = sk.magic ? magicDamage(this.D, m, mult, sk.elem) : physDamage(this.D, m, mult, sk.elem || null, { sure: true }); this.hitMob(m, r, sk, lv);
        if (sk.timeStop && !m.dead) { m.status.congelado = this.now + (m.def.boss ? 1.2 : 4); }
      }
    });
    if (sk.timeStop) { this.fx.pillar(hp, '#c8d8ff', 8, 1.2, R); UI.banner('⏳ ' + sk.n, ''); }
    if (sk.roar) { this.roarUntil = this.now + 20; this.fx.pillar(hp, '#ffb43b', 4, 0.8, 2); }
    if (sk.smoke) { this.buffs = this.buffs.filter((b) => b.id !== 'fumaca'); this.buffs.push({ id: 'fumaca', n: 'Fumaça', until: this.now + 5, fx: { flee: 30 }, hide: true }); for (const m of this.mobs) if (m.state === 'chase' && !m.def.boss) { m.state = 'idle'; m.path = null; } this.recalc(); this.fx.burst({ x: hp.x, y: hp.y + 0.6, z: hp.z }, '#8a8a9a', 40, 3, 1.2, 0.5, 1); }
    this.endCast();
  };
  // shuriken não exige arco; alcance das novas habilidades
  const _range = G.skillRange;
  G.skillRange = function (sk) { if (sk.nobow) return sk.range; if (sk.blink) return sk.range(this.skillLv(sk.id)); return _range.call(this, sk); };
  // escudo de absorção e proteção das invocações
  const _apd = G.applyPlayerDamage;
  G.applyPlayerDamage = function (dmg) {
    const g = Powers.guard(); if (g) dmg = Math.max(1, Math.round(dmg * (1 - g / 100)));
    if (this.absorb > 0 && this.now < this.absorbUntil) {
      const a = Math.min(this.absorb, dmg); this.absorb -= a; dmg -= a;
      if (dmg <= 0) { UI.float(this.hero.pos.clone().setY(this.hero.pos.y + 2), 'Escudo', 'miss'); return; }
    }
    _apd.call(this, dmg);
  };
  const _update = G.update;
  G.update = function (dt) { const m = this.map; _update.call(this, dt); if (this.map === m && this.running) Powers.update(dt); };
  const _die = G.die; G.die = function () { Powers.clearAll(); this.absorb = 0; _die.call(this); };
  Ev.on('map', () => { Powers.clearZones(); const h = G.hero && G.hero.pos; if (h) for (const s of Powers.summons) { s.ent.pos.x = h.x + rand(-1.5, 1.5); s.ent.pos.z = h.z + rand(-1.5, 1.5); s.target = null; } });

  // ---- progressão: 4º nível (Transcendência) ----
  G.canAdvance = function (to) {
    const p = this.p, cur = CLASSES[p.cls];
    if (!cur.next.includes(to)) return 'Essa classe não é o próximo passo da sua linhagem.';
    if (cur.tier === 0 && p.jobLv < 10) return 'Requer nível de classe 10.';
    if (cur.tier === 1 && (p.jobLv < 40 || p.baseLv < 45)) return 'Requer nível de classe 40 e nível de base 45.';
    if (cur.tier === 2) {
      if (p.jobLv < TRANS_JOB_LV || p.baseLv < TRANS_BASE_LV) return `Requer nível de classe ${TRANS_JOB_LV} e nível de base ${TRANS_BASE_LV}.`;
      if (!(p.trials || []).includes(to)) return 'Vença a Provação da Transcendência primeiro.';
    }
    return null;
  };
  const GIFT = CLASS_GIFT; Object.assign(GIFT, { guardiao: 'w_espada_1', arcanista: 'w_cajado_1', patrulheiro: 'w_arco_1', clerigo: 'w_maca_1', ladino: 'w_adaga_1', mercador: 'w_machado_1', espadachim: 'w_espada_1', invocador: 'w_livro_1',
    cavaleiroRunico: 'w_lanca_4', arquimago: 'w_cajado_4', atiradorElite: 'w_arco_4', sumoSacerdote: 'w_maca_4', sombra: 'w_katar_4', artifice: 'w_machado_4', paladino: 'w_espada_4', necromante: 'w_livro_4', domador: 'w_arco_4', monge: 'w_soqueira_4', trovador: 'w_instrumento_4', alquimista: 'w_machado_4',
    samurai: 'w_espada_4', ninja: 'w_katar_4', xama: 'w_cajado_4', conjurador: 'w_livro_4',
    senhorRunas: 'w_lanca_7', magoAstral: 'w_cajado_7', arqueiroDivino: 'w_arco_7', santo: 'w_maca_7', ceifador: 'w_katar_7', engenheiro: 'w_machado_7', cruzado: 'w_espada_7', lich: 'w_livro_7', reiFeras: 'w_arco_7', mestreChi: 'w_soqueira_7', maestro: 'w_instrumento_7', homunculista: 'w_machado_7', shogun: 'w_espada_7', mestreNinja: 'w_katar_7', grandeXama: 'w_cajado_7', arquiconjurador: 'w_livro_7' });
  G.changeClass = function (cls) {
    const p = this.p; if (this.canAdvance(cls)) return;
    const tier = CLASSES[cls].tier;
    p.cls = cls; p.jobLv = 1; p.jexp = 0;
    if (tier === 2) p.skillPts += 2; if (tier === 3) { p.skillPts += 3; p.statPts += 20; }
    const w = p.equip.weapon; if (w && !CLASSES[cls].weapons.includes(ITEMS[w.id].wtype)) this.unequip('weapon');
    if (p.equip.shield && this.canEquip(p.equip.shield)) this.unequip('shield');
    const gift = ITEMS[GIFT[cls]] ? GIFT[cls] : 'w_adaga_1';
    const g = addItem(p, gift, 1); if (!this.canEquip(g)) this.equip(g);
    addItem(p, tier === 1 ? 'pocaoLaranja' : 'pocaoBranca', tier === 3 ? 30 : 10);
    if (tier >= 2) addItem(p, 'oridecon', tier === 3 ? 15 : 5);
    this.recalc(); p.hp = this.D.maxHp; p.sp = this.D.maxSp;
    this.fx.levelUp(this.hero.pos, CLASSES[cls].color); if (tier === 3) { this.fx.pillar(this.hero.pos, '#ffe08a', 10, 2, 2); this.fx.ring(this.hero.pos, '#ffe08a', 0.3, 8, 1.2); }
    Audio.fx('levelup');
    UI.log(`🎉 Você agora é ${CLASSES[cls].n}! Recebeu ${ITEMS[gift].n}.${tier === 3 ? ' +3 pontos de habilidade e +20 de atributo.' : ''}`, 'lvl');
    UI.banner(CLASSES[cls].n, tier === 3 ? '✦ Classe Transcendente! ✦' : tier === 2 ? 'Classe avançada desbloqueada!' : 'Uma nova jornada começa!');
    Ev.emit('class', cls);
    this.save();
  };
  Ev.on('joblevel', (lv) => { const c = CLASSES[G.p.cls]; if (c.tier === 2 && lv === TRANS_JOB_LV) UI.log(`✦ Nível de classe ${TRANS_JOB_LV}! Com nível de base ${TRANS_BASE_LV}, enfrente a Provação da Transcendência com o Mestre de Classes para virar ${CLASSES[c.next[0]].n}.`, 'tip'); });
}

// ---------- Provação da Transcendência ----------
const Trial = {
  talk() {
    const p = G.p, c = CLASSES[p.cls], to = c.next[0], T = CLASSES[to];
    const req = `nível de classe ${TRANS_JOB_LV} (você: ${p.jobLv}) e nível de base ${TRANS_BASE_LV} (você: ${p.baseLv})`;
    const info = `<b>${T.n}</b> — <i>${T.desc}</i><br><span class="small g">${T.skills.map((s) => SKILLS[s].n).join(' · ')}</span>`;
    if (p.jobLv < TRANS_JOB_LV || p.baseLv < TRANS_BASE_LV) return UI.dialog('Mestre Orion', `${c.n} ${p.name}, existe um degrau além: a <b>Transcendência</b>.<br><br>${info}<br><br>Requisitos: ${req}. Depois, vença a <b>Provação</b>: 3 ondas de monstros e o Guardião da Transcendência.`, [{ t: 'Vou treinar!' }]);
    if ((p.trials || []).includes(to)) return UI.openClasses();
    UI.dialog('Mestre Orion', `Você está pronto(a). A <b>Provação da Transcendência</b> leva você a um santuário fora do mundo: sobreviva a <b>3 ondas</b> e derrote o <b>Guardião</b>.<br><br>${info}<br><br>Se cair, pode tentar de novo quando quiser.`, [{ t: 'Começar a Provação', f: () => this.enter(to) }, { t: 'Depois' }]);
  },
  enter(to) {
    const town = G.map.id, id = 'provacao';
    MAPS[id] = Object.assign({}, BIOMES.celeste, { id, n: 'Santuário da Transcendência', dungeon: 'provacao', endless: true, trial: true, lv: '70+', size: 48, seed: 4242, portals: [{ to: town, side: 'S' }], spawns: [], boss: null, biome: 'celeste', music: 'fenda' });
    G.trial = { to, town, wave: 0, left: 0, boss: null };
    Audio.fx('portal'); G.loadMap(id); G.trial = { to, town, wave: 0, left: 0, boss: null };
    G.after(2.5, () => this.next());
  },
  pool() { const L = Math.min(92, G.p.baseLv); return Object.keys(MONSTERS).filter((k) => { const m = MONSTERS[k]; return !m.boss && m.lv >= L - 10 && m.lv <= L + 2; }); },
  next() {
    const T = G.trial; if (!T || !G.map.def.trial) return;
    T.wave++;
    if (T.wave <= 3) {
      const pool = this.pool(), n = 6 + T.wave * 3; T.left = n;
      UI.banner(`Onda ${T.wave}/3`, 'Provação da Transcendência'); Audio.fx('boss');
      for (let i = 0; i < n; i++) { const id = pool[Math.floor(Math.random() * pool.length)] || 'loboSombrio'; const s = G.map.randomSpawn(G.hero.pos, 7); const m = G.spawnMob(id, s.x, s.z, false); m.state = 'chase'; m.trial = true; }
    } else {
      const bosses = ALL_BOSSES.filter((b) => MONSTERS[b].lv >= 70 && MONSTERS[b].lv <= 92); const id = bosses[Math.floor(Math.random() * bosses.length)] || ALL_BOSSES[0];
      const s = G.map.randomSpawn(G.hero.pos, 8);
      T.boss = makeMob(G.scene, id, s.x, s.z, { hpMul: 1.6, atkMul: 1.1, expMul: 2 }); G.mobs.push(T.boss); T.boss.state = 'chase'; T.boss.update(0, G.map, G.now);
      UI.banner('⚠ Guardião da Transcendência', MONSTERS[id].n); UI.log(`⚠ O Guardião da Transcendência (${MONSTERS[id].n}) desperta!`, 'boss'); Audio.fx('boss');
    }
    UI.dirty = true;
  },
  onKill(m) {
    const T = G.trial; if (!T || !G.map || !G.map.def.trial) return;
    if (T.boss && m === T.boss) return this.win();
    if (m.trial) { T.left--; if (T.left <= 0) G.after(2, () => this.next()); }
    UI.dirty = true;
  },
  win() {
    const T = G.trial, p = G.p; p.trials = p.trials || []; if (!p.trials.includes(T.to)) p.trials.push(T.to);
    G.fx.levelUp(G.hero.pos, '#ffe08a'); Audio.fx('levelup'); G.save();
    UI.dialog('Provação vencida!', `O santuário se ilumina. Você provou ser digno(a) de se tornar <b>${CLASSES[T.to].n}</b>.`, [{ t: `Tornar-se ${CLASSES[T.to].n}`, f: () => { G.changeClass(T.to); G.trial = null; G.loadMap(T.town); } }, { t: 'Voltar à cidade', f: () => { G.trial = null; G.loadMap(T.town); } }]);
  },
  tracker() { const T = G.trial; if (!T || !G.map || !G.map.def.trial) return ''; return `<div class="fendatr">✦ Provação: ${T.wave > 3 ? '<b>derrote o Guardião!</b>' : `onda <b>${Math.max(1, T.wave)}/3</b> — restam <b>${Math.max(0, T.left)}</b>`}</div>`; },
};
Ev.on('kill', (m) => Trial.onKill(m));
Ev.on('map', (id, d) => { if (!d.trial) G.trial = null; });
{
  const _npc = UI.openNpc;
  UI.openNpc = function (n) {
    if (n.id === 'mestre' && CLASSES[G.p.cls].tier === 2) { Audio.fx('click'); Ev.emit('npc', n.id); return Trial.talk(); }
    return _npc.call(this, n);
  };
}
// conquista nova
if (typeof ACH !== 'undefined') ACH.push(['classe3', 'Além do horizonte', 'Torne-se uma Classe Transcendente.', 'Jornada', (p) => [CLASSES[p.cls].tier >= 3 ? 1 : 0, 1], { zeny: 200000 }]);
{
  const _tr = Endless.tracker; Endless.tracker = function () { return _tr.call(this) + Trial.tracker(); };
  const _km = G.killMob; G.killMob = function (mob) { _km.call(this, mob); if (this.map && this.map.def.trial) this.respawnQ = []; };
  Ev.on('class', () => Achievements.check());
}
// janela de classes com 8 opções: rolagem
{ const st = document.createElement('style'); st.textContent = '.classes{max-height:min(72vh,560px);overflow-y:auto}'; document.head.appendChild(st); }
