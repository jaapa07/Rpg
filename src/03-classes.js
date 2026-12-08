// ===== Classes (3 tiers, 13 classes) e habilidades =====
// tier 0: Aprendiz → tier 1 (nível de classe 10) → tier 2 (nível de classe 40)
const CLASSES = {
  aprendiz: { n: 'Aprendiz', tier: 0, hp: 6, sp: 2, aspd: 0.95, maxJob: 10, color: '#c8a36b', color2: '#7a5a34', next: ['guardiao', 'arcanista', 'patrulheiro', 'clerigo', 'ladino', 'mercador'],
    weapons: ['punho', 'adaga', 'espada', 'cajado', 'arco', 'maca'], skills: ['primeirosSocorros', 'golpeFirme', 'focoBasico'],
    desc: 'Todo herói começa aqui. Chegue ao nível de classe 10 e fale com um Mestre de Classes.' },
  guardiao: { n: 'Guardião', tier: 1, hp: 13, sp: 3, aspd: 0.9, maxJob: 50, color: '#4f7bd6', color2: '#d6b45a', next: ['cavaleiroRunico'],
    weapons: ['punho', 'adaga', 'espada', 'maca', 'lanca'], skills: ['golpeVigoroso', 'bradoSismico', 'peleDeFerro', 'furia', 'investida', 'provocar'],
    desc: 'Combatente corpo a corpo resistente. Usa escudos. Atributos: FOR, VIT, AGI.' },
  arcanista: { n: 'Arcanista', tier: 1, hp: 5, sp: 9, aspd: 0.75, maxJob: 50, color: '#8a4fd6', color2: '#ffd36b', next: ['arquimago'],
    weapons: ['punho', 'adaga', 'cajado'], skills: ['setaFogo', 'lancaGelo', 'relampago', 'meditacao', 'chuvaMeteoros', 'pedraAfiada'],
    desc: 'Mestre dos elementos. Magias poderosas à distância. Atributos: INT, DES.' },
  patrulheiro: { n: 'Patrulheiro', tier: 1, hp: 8, sp: 4, aspd: 1.0, maxJob: 50, color: '#3e9a5a', color2: '#c98b4a', next: ['atiradorElite'],
    weapons: ['punho', 'adaga', 'arco'], skills: ['tiroDuplo', 'chuvaFlechas', 'olhoAguia', 'disparoPerfurante', 'passoLeve', 'flechaGelida'],
    desc: 'Atirador(a) ágil que ataca de longe com arcos. Atributos: DES, AGI.' },
  clerigo: { n: 'Clérigo', tier: 1, hp: 9, sp: 7, aspd: 0.85, maxJob: 50, color: '#f2f2f2', color2: '#e0b542', next: ['sumoSacerdote'],
    weapons: ['punho', 'maca', 'cajado'], skills: ['cura', 'bencao', 'luzSagrada', 'agilidadeDivina', 'julgamento', 'exorcismo'],
    desc: 'Suporte sagrado: cura, bênçãos e luz contra trevas e mortos-vivos. Atributos: INT, VIT, FOR.' },
  ladino: { n: 'Ladino', tier: 1, hp: 8, sp: 4, aspd: 1.05, maxJob: 50, color: '#5a5a6a', color2: '#c83a4a', next: ['sombra'],
    weapons: ['punho', 'adaga', 'espada', 'katar', 'arco'], skills: ['golpeDuplo', 'furto', 'laminaVenenosa', 'sumir', 'passoFantasma', 'dancaLaminas'],
    desc: 'Ágil e traiçoeiro(a): ataques duplos, venenos, furtos e invisibilidade. Atributos: AGI, FOR, SOR.' },
  mercador: { n: 'Mercador', tier: 1, hp: 10, sp: 4, aspd: 0.9, maxJob: 50, color: '#d89a3a', color2: '#6a4a2a', next: ['artifice'],
    weapons: ['punho', 'adaga', 'espada', 'machado', 'maca', 'lanca'], skills: ['descontoNato', 'chuvaMoedas', 'forcaBruta', 'gritoVendas', 'olhoClinico', 'atropelo'],
    desc: 'Comerciante robusto(a): compra barato, vende caro, acha mais tesouros e bate com machados. Atributos: FOR, VIT, SOR.' },
  cavaleiroRunico: { n: 'Cavaleiro Rúnico', tier: 2, hp: 17, sp: 4, aspd: 0.95, maxJob: 70, color: '#2a4a9a', color2: '#8fe8ff', parent: 'guardiao', next: [],
    weapons: ['punho', 'adaga', 'espada', 'maca', 'lanca'], skills: ['lancaEspiral', 'estocadaRunica', 'muralhaRunica', 'maestriaLanca', 'terremotoRunico'],
    desc: 'Guardião que domina runas antigas. Lanças devastadoras e defesa imbatível.' },
  arquimago: { n: 'Arquimago', tier: 2, hp: 6, sp: 13, aspd: 0.8, maxJob: 70, color: '#4a2a8a', color2: '#ff9ad6', parent: 'arcanista', next: [],
    weapons: ['punho', 'adaga', 'cajado'], skills: ['tempestadeGelo', 'vortice', 'misseisArcanos', 'amplificacao', 'cometa'],
    desc: 'Arcanista supremo(a). Tempestades, vórtices e cometas apagam hordas inteiras.' },
  atiradorElite: { n: 'Atirador de Elite', tier: 2, hp: 10, sp: 5, aspd: 1.08, maxJob: 70, color: '#2a6a3a', color2: '#ffd36b', parent: 'patrulheiro', next: [],
    weapons: ['punho', 'adaga', 'arco'], skills: ['tiroCerteiro', 'flechaExplosiva', 'concentracao', 'saraivada', 'instintoPredador'],
    desc: 'Precisão absoluta. Flechas explosivas e disparos que atravessam montanhas.' },
  sumoSacerdote: { n: 'Sumo-Sacerdote', tier: 2, hp: 11, sp: 10, aspd: 0.9, maxJob: 70, color: '#fff8e0', color2: '#ff6a8a', parent: 'clerigo', next: [],
    weapons: ['punho', 'maca', 'cajado'], skills: ['curaMaior', 'santuario', 'magnificat', 'lancaDivina', 'juizoFinal'],
    desc: 'A voz da luz. Cura enorme, santuários e o temido Juízo Final.' },
  sombra: { n: 'Sombra', tier: 2, hp: 10, sp: 5, aspd: 1.15, maxJob: 70, color: '#2a1a3a', color2: '#ff4a6a', parent: 'ladino', next: [],
    weapons: ['punho', 'adaga', 'espada', 'katar', 'arco'], skills: ['golpeSombrio', 'venenoMortal', 'emboscada', 'maestriaKatar', 'tornadoLaminas'],
    desc: 'Assassino(a) das sombras. Críticos letais com katares e venenos mortais.' },
  artifice: { n: 'Artífice', tier: 2, hp: 14, sp: 5, aspd: 0.95, maxJob: 70, color: '#8a5a2a', color2: '#ffb43b', parent: 'mercador', next: [],
    weapons: ['punho', 'adaga', 'espada', 'machado', 'maca', 'lanca'], skills: ['marteloTitanico', 'canhaoMoedas', 'forjaPerfeita', 'maestriaMachado', 'bombaAlquimica'],
    desc: 'Mestre ferreiro(a) e alquimista: martelos titânicos, bombas e canhões de moedas.' },
};
for (const id in CLASSES) CLASSES[id].id = id;
for (const id in CLASSES) for (const n of CLASSES[id].next) CLASSES[n].parent = CLASSES[n].parent || id;
// linhagem: aprendiz → classe 1 → classe 2
function classLine(cls) { const out = []; let c = cls; while (c) { out.unshift(c); c = CLASSES[c].parent || (c !== 'aprendiz' && CLASSES[c].tier === 1 ? 'aprendiz' : null); } return out; }
function lineSkills(cls) { return classLine(cls).flatMap((c) => CLASSES[c].skills); }

// ---------- Habilidades ----------
// type: melee | aoeSelf | bolt | aoeTarget | ranged | line | heal | buff | passive | dash
// campos extras: vis (efeito visual), status [efeito, chance%(l)], steal, zeny(l), bow, wreq, stun(seg), hide
const pct = (v) => Math.round(v * 100) + '%';
const SKILLS = {
  primeirosSocorros: { n: 'Primeiros Socorros', max: 1, type: 'heal', sp: () => 3, cast: () => 0, cd: 1, icon: 'heal', elem: 'sagrado', heal: () => 20, desc: () => 'Recupera 20 HP.' },
  golpeFirme: { n: 'Golpe Firme', max: 5, type: 'melee', sp: (l) => 4 + l, cast: () => 0, cd: 0.8, icon: 'slash', mult: (l) => 1.3 + 0.2 * l, desc: (l) => `Ataque corpo a corpo de ${pct(1.3 + 0.2 * l)} de dano.` },
  focoBasico: { n: 'Foco Básico', max: 3, type: 'passive', icon: 'eye', passive: (l) => ({ hit: l * 3, maxHp: l * 10 }), desc: (l) => `+${l * 3} precisão e +${l * 10} HP máximo.` },
  // --- Guardião ---
  golpeVigoroso: { n: 'Golpe Vigoroso', max: 10, type: 'melee', sp: (l) => 6 + l, cast: () => 0, cd: 0.6, icon: 'slash', mult: (l) => 1.6 + 0.3 * l, desc: (l) => `Golpe poderoso de ${pct(1.6 + 0.3 * l)} de dano.` },
  bradoSismico: { n: 'Brado Sísmico', max: 10, type: 'aoeSelf', elem: 'terra', sp: (l) => 10 + l * 2, cast: () => 0.3, cd: 2, icon: 'quake', radius: () => 3.2, stun: 0.8, mult: (l) => 1.2 + 0.2 * l, desc: (l) => `Golpeia o chão: ${pct(1.2 + 0.2 * l)} de dano de Terra ao redor e atordoa brevemente.` },
  peleDeFerro: { n: 'Pele de Ferro', max: 10, type: 'passive', icon: 'shield', passive: (l) => ({ def: l * 3, maxHpPct: l * 2, hpRegenPct: l * 5 }), desc: (l) => `+${l * 3} DEF, +${l * 2}% HP máximo e +${l * 5}% regeneração de HP.` },
  furia: { n: 'Fúria', max: 10, type: 'buff', sp: (l) => 20 + l * 2, cast: () => 0, cd: 5, icon: 'fury', dur: (l) => 40 + l * 8, buff: (l) => ({ atkPct: l * 3, aspdPct: l * 2 }), desc: (l) => `Por ${40 + l * 8}s: +${l * 3}% ATQ e +${l * 2}% velocidade de ataque.` },
  investida: { n: 'Investida', max: 10, type: 'dash', sp: (l) => 12 + l, cast: () => 0, cd: 3, icon: 'dash', range: (l) => 6 + l * 0.4, mult: (l) => 2 + 0.3 * l, stun: 1.5, req: 15, desc: (l) => `Avança até o alvo causando ${pct(2 + 0.3 * l)} de dano e atordoando. Requer nível de classe 15.` },
  provocar: { n: 'Escudo Firme', max: 10, type: 'buff', sp: (l) => 15 + l, cast: () => 0, cd: 4, icon: 'shield', dur: (l) => 30 + l * 6, buff: (l) => ({ def: l * 4, mdef: l * 2, resistAll: l * 1.5 }), req: 10, desc: (l) => `Por ${30 + l * 6}s: +${l * 4} DEF, +${l * 2} DEF mágica e ${l * 1.5}% de resistência a todos os elementos.` },
  // --- Arcanista ---
  setaFogo: { n: 'Seta de Fogo', max: 10, type: 'bolt', elem: 'fogo', magic: true, sp: (l) => 8 + l * 2, cast: (l) => 0.3 + l * 0.12, cd: 0.4, icon: 'fire', hits: (l) => l, mult: () => 1.0, range: 9, status: ['queimadura', () => 5], desc: (l) => `Dispara ${l} seta(s) de fogo de 100% de ATQ mágico. Pode queimar.` },
  lancaGelo: { n: 'Lança de Gelo', max: 10, type: 'bolt', elem: 'agua', magic: true, sp: (l) => 10 + l * 2, cast: (l) => 0.5 + l * 0.08, cd: 0.4, icon: 'ice', hits: () => 1, mult: (l) => 1.3 + l * 0.35, range: 9, status: ['congelado', (l) => 10 + l * 3], desc: (l) => `Lança de gelo de ${pct(1.3 + l * 0.35)} de ATQ mágico. ${10 + l * 3}% de chance de congelar.` },
  relampago: { n: 'Relâmpago', max: 10, type: 'aoeTarget', elem: 'vento', magic: true, vis: 'lightning', sp: (l) => 14 + l * 3, cast: (l) => 0.8 + l * 0.1, cd: 1.2, icon: 'bolt', radius: () => 2.4, mult: (l) => 0.9 + 0.25 * l, hits: () => 2, range: 9, desc: (l) => `Raios em área: 2 golpes de ${pct(0.9 + 0.25 * l)} de ATQ mágico de Vento.` },
  meditacao: { n: 'Meditação', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ spRegenPct: l * 12, maxSpPct: l * 2, matkPct: l }), desc: (l) => `+${l * 12}% regeneração de SP, +${l * 2}% SP máximo e +${l}% ATQ mágico.` },
  chuvaMeteoros: { n: 'Chuva de Meteoros', max: 10, type: 'aoeTarget', elem: 'fogo', magic: true, vis: 'meteor', sp: (l) => 30 + l * 5, cast: (l) => 2.2 + l * 0.15, cd: 5, icon: 'meteor', radius: () => 3.6, mult: (l) => 1.6 + 0.45 * l, hits: () => 3, range: 9, req: 20, status: ['queimadura', () => 10], desc: (l) => `Meteoros: 3 golpes de ${pct(1.6 + 0.45 * l)} de ATQ mágico de Fogo em grande área. Requer nível de classe 20.` },
  pedraAfiada: { n: 'Estaca de Pedra', max: 10, type: 'bolt', elem: 'terra', magic: true, sp: (l) => 12 + l * 2, cast: (l) => 0.7 + l * 0.08, cd: 0.6, icon: 'quake', hits: () => 1, mult: (l) => 1.5 + l * 0.4, range: 9, status: ['atordoado', (l) => 8 + l * 2], req: 8, desc: (l) => `Estaca de pedra de ${pct(1.5 + l * 0.4)} de ATQ mágico de Terra. ${8 + l * 2}% de chance de atordoar.` },
  // --- Patrulheiro ---
  tiroDuplo: { n: 'Tiro Duplo', max: 10, type: 'ranged', bow: true, sp: (l) => 8 + l, cast: () => 0, cd: 0.4, icon: 'arrow', hits: () => 2, mult: (l) => 0.9 + 0.12 * l, desc: (l) => `Dispara 2 flechas de ${pct(0.9 + 0.12 * l)} de dano cada. Requer arco.` },
  chuvaFlechas: { n: 'Chuva de Flechas', max: 10, type: 'aoeTarget', bow: true, physical: true, vis: 'arrows', sp: (l) => 15 + l * 2, cast: () => 0.4, cd: 1.5, icon: 'rain', radius: () => 2.6, mult: (l) => 1.0 + 0.25 * l, hits: () => 1, desc: (l) => `Chuva de flechas em área com ${pct(1.0 + 0.25 * l)} de dano. Requer arco.` },
  olhoAguia: { n: 'Olho de Águia', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ range: l * 0.3, hit: l * 2, des: Math.floor(l / 2) }), desc: (l) => `+${(l * 0.3).toFixed(1)} de alcance, +${l * 2} de precisão e +${Math.floor(l / 2)} de DES.` },
  disparoPerfurante: { n: 'Disparo Perfurante', max: 10, type: 'line', bow: true, sp: (l) => 18 + l * 2, cast: () => 0.3, cd: 1.5, icon: 'pierce', mult: (l) => 1.6 + 0.35 * l, length: 10, req: 15, desc: (l) => `Flecha que atravessa todos os inimigos em linha com ${pct(1.6 + 0.35 * l)} de dano. Requer nível de classe 15.` },
  passoLeve: { n: 'Passo Leve', max: 10, type: 'passive', icon: 'wind', passive: (l) => ({ flee: l * 3, moveSpd: l * 2, crit: l * 0.5 }), desc: (l) => `+${l * 3} esquiva, +${l * 2}% movimento e +${l * 0.5}% crítico.` },
  flechaGelida: { n: 'Flecha Gélida', max: 10, type: 'ranged', bow: true, elem: 'agua', sp: (l) => 10 + l, cast: () => 0.2, cd: 0.8, icon: 'ice', hits: () => 1, mult: (l) => 1.4 + 0.2 * l, status: ['congelado', (l) => 6 + l * 2], req: 5, desc: (l) => `Flecha de Água com ${pct(1.4 + 0.2 * l)} de dano e ${6 + l * 2}% de chance de congelar.` },
  // --- Clérigo ---
  cura: { n: 'Cura', max: 10, type: 'heal', elem: 'sagrado', sp: (l) => 10 + l * 3, cast: () => 0.3, cd: 0.8, icon: 'heal', heal: (l, p) => Math.floor((p.baseLv + p.st.int) / 8) * (4 + l * 8) + 20, desc: (l) => `Restaura HP com base em nível e INT (nível ${l}).` },
  bencao: { n: 'Bênção', max: 10, type: 'buff', sp: (l) => 20 + l * 3, cast: () => 0, cd: 3, icon: 'bless', dur: (l) => 60 + l * 20, buff: (l) => ({ for: l, int: l, des: l }), desc: (l) => `Por ${60 + l * 20}s: +${l} FOR, INT e DES.` },
  luzSagrada: { n: 'Luz Sagrada', max: 10, type: 'bolt', elem: 'sagrado', magic: true, sp: (l) => 12 + l * 2, cast: () => 0.6, cd: 0.4, icon: 'holy', hits: () => 1, mult: (l) => 1.25 + 0.3 * l, range: 9, desc: (l) => `Raio de luz sagrada com ${pct(1.25 + 0.3 * l)} de ATQ mágico.` },
  agilidadeDivina: { n: 'Agilidade Divina', max: 10, type: 'buff', sp: (l) => 18 + l * 3, cast: () => 0, cd: 3, icon: 'wind', dur: (l) => 60 + l * 20, buff: (l) => ({ agi: l + 2, moveSpd: 20, aspdPct: l }), desc: (l) => `Por ${60 + l * 20}s: +${l + 2} AGI, +${l}% velocidade de ataque e +20% movimento.` },
  julgamento: { n: 'Julgamento Celeste', max: 10, type: 'aoeTarget', elem: 'sagrado', magic: true, sp: (l) => 30 + l * 4, cast: (l) => 1.5 + l * 0.1, cd: 4, icon: 'holy', radius: () => 3.2, mult: (l) => 1.5 + 0.4 * l, hits: () => 2, range: 9, req: 20, desc: (l) => `Colunas de luz: 2 golpes de ${pct(1.5 + 0.4 * l)} de ATQ mágico Sagrado em área. Requer nível de classe 20.` },
  exorcismo: { n: 'Fé Inabalável', max: 10, type: 'passive', icon: 'bless', passive: (l) => ({ race: { morto: l * 3, demonio: l * 3 }, resist: { sombrio: l * 2 }, maxSpPct: l }), desc: (l) => `+${l * 3}% de dano contra Mortos-vivos e Demônios, ${l * 2}% de resistência a Sombrio e +${l}% SP.` },
  // --- Ladino ---
  golpeDuplo: { n: 'Golpe Duplo', max: 10, type: 'passive', icon: 'dagger', passive: (l) => ({ double: l * 5 }), desc: (l) => `${l * 5}% de chance de golpear duas vezes no ataque básico com adagas e espadas.` },
  furto: { n: 'Furto', max: 10, type: 'melee', steal: true, sp: () => 10, cast: () => 0, cd: 1, icon: 'coin', mult: () => 0.5, desc: (l) => `Tenta furtar um item do monstro (chance base ${10 + l * 4}% + DES/SOR). Uma vez por monstro.` },
  laminaVenenosa: { n: 'Lâmina Venenosa', max: 10, type: 'melee', elem: 'veneno', sp: (l) => 8 + l, cast: () => 0, cd: 0.7, icon: 'poison', mult: (l) => 1.2 + 0.2 * l, status: ['veneno', (l) => 20 + l * 5], desc: (l) => `Golpe de Veneno de ${pct(1.2 + 0.2 * l)} com ${20 + l * 5}% de chance de envenenar.` },
  sumir: { n: 'Sumir nas Sombras', max: 5, type: 'buff', sp: (l) => 12, cast: () => 0, cd: 4, icon: 'shadow', dur: (l) => 4 + l * 3, hide: true, buff: (l) => ({ moveSpd: -30 + l * 6 }), req: 5, desc: (l) => `Fica invisível por ${4 + l * 3}s: monstros perdem você de vista. Atacar ou usar habilidade revela.` },
  passoFantasma: { n: 'Passo Fantasma', max: 10, type: 'passive', icon: 'wind', passive: (l) => ({ flee: l * 4, agi: Math.floor(l / 3), moveSpd: l }), desc: (l) => `+${l * 4} esquiva, +${Math.floor(l / 3)} AGI e +${l}% movimento.` },
  dancaLaminas: { n: 'Dança das Lâminas', max: 10, type: 'aoeSelf', sp: (l) => 16 + l * 2, cast: () => 0, cd: 1.6, icon: 'slash', radius: () => 2.6, mult: (l) => 0.8 + 0.18 * l, hits: () => 2, req: 15, desc: (l) => `Gira as lâminas: 2 golpes de ${pct(0.8 + 0.18 * l)} em todos ao redor. Requer nível de classe 15.` },
  // --- Mercador ---
  descontoNato: { n: 'Lábia Comercial', max: 10, type: 'passive', icon: 'coin', passive: (l) => ({ discount: l * 2.4, sellPct: l * 2.4 }), desc: (l) => `Compra ${(l * 2.4).toFixed(0)}% mais barato e vende ${(l * 2.4).toFixed(0)}% mais caro.` },
  chuvaMoedas: { n: 'Chuva de Moedas', max: 10, type: 'melee', sp: () => 5, zeny: (l) => 20 + l * 30, cast: () => 0, cd: 0.6, icon: 'coin', mult: (l) => 1.8 + 0.5 * l, sure: true, desc: (l) => `Arremessa ${20 + l * 30} zeny: ${pct(1.8 + 0.5 * l)} de dano que nunca erra.` },
  forcaBruta: { n: 'Força Bruta', max: 10, type: 'passive', icon: 'fury', passive: (l) => ({ atk: l * 4, maxHpPct: l, wmast: { machado: l * 3, maca: l * 2 } }), desc: (l) => `+${l * 4} ATQ, +${l}% HP e +${l * 3}% de dano com machados.` },
  gritoVendas: { n: 'Grito de Guerra', max: 10, type: 'buff', sp: (l) => 15 + l * 2, cast: () => 0, cd: 4, icon: 'fury', dur: (l) => 40 + l * 6, buff: (l) => ({ atkPct: l * 2, for: Math.ceil(l / 2), vit: Math.ceil(l / 2) }), req: 5, desc: (l) => `Por ${40 + l * 6}s: +${l * 2}% ATQ, +${Math.ceil(l / 2)} FOR e VIT.` },
  olhoClinico: { n: 'Olho Clínico', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ dropPct: l * 4, zenyPct: l * 5 }), desc: (l) => `+${l * 4}% de chance de drop e +${l * 5}% de zeny dos monstros.` },
  atropelo: { n: 'Carrinho Desgovernado', max: 10, type: 'aoeSelf', sp: (l) => 14 + l * 2, cast: () => 0.2, cd: 1.8, icon: 'dash', radius: () => 3, mult: (l) => 1.4 + 0.3 * l, stun: 1, req: 15, desc: (l) => `Gira o carrinho de mercadorias: ${pct(1.4 + 0.3 * l)} ao redor e atordoa. Requer nível de classe 15.` },
  // --- Cavaleiro Rúnico ---
  lancaEspiral: { n: 'Lança Espiral', max: 10, type: 'melee', sp: (l) => 18 + l * 2, cast: () => 0.2, cd: 0.8, icon: 'pierce', mult: (l) => 3 + 0.5 * l, wreq: ['lanca', 'espada'], desc: (l) => `Perfuração giratória de ${pct(3 + 0.5 * l)}. Requer lança ou espada.` },
  estocadaRunica: { n: 'Estocada Rúnica', max: 10, type: 'line', sp: (l) => 20 + l * 2, cast: () => 0.3, cd: 1.6, icon: 'pierce', mult: (l) => 2.2 + 0.4 * l, length: 7, elem: 'vento', desc: (l) => `Onda rúnica de Vento em linha com ${pct(2.2 + 0.4 * l)} de dano.` },
  muralhaRunica: { n: 'Muralha Rúnica', max: 10, type: 'buff', sp: (l) => 30 + l * 3, cast: () => 0, cd: 6, icon: 'shield', dur: (l) => 40 + l * 6, buff: (l) => ({ def: l * 6, maxHpPct: l * 2, resistAll: l * 2, hpRegenPct: l * 10 }), desc: (l) => `Por ${40 + l * 6}s: +${l * 6} DEF, +${l * 2}% HP, ${l * 2}% resistência elemental e +${l * 10}% regeneração.` },
  maestriaLanca: { n: 'Maestria Rúnica', max: 10, type: 'passive', icon: 'slash', passive: (l) => ({ atk: l * 6, wmast: { lanca: l * 4, espada: l * 2 }, hit: l * 2 }), desc: (l) => `+${l * 6} ATQ, +${l * 4}% de dano com lanças, +${l * 2}% com espadas e +${l * 2} precisão.` },
  terremotoRunico: { n: 'Terremoto Rúnico', max: 10, type: 'aoeSelf', elem: 'terra', sp: (l) => 40 + l * 4, cast: () => 0.8, cd: 4, icon: 'quake', radius: () => 4.6, mult: (l) => 2 + 0.45 * l, hits: () => 2, stun: 2, req: 20, desc: (l) => `Fende o chão: 2 golpes de ${pct(2 + 0.45 * l)} de Terra em grande área e atordoa. Requer nível de classe 20.` },
  // --- Arquimago ---
  tempestadeGelo: { n: 'Tempestade de Gelo', max: 10, type: 'aoeTarget', elem: 'agua', magic: true, vis: 'ice', sp: (l) => 40 + l * 4, cast: (l) => 2 + l * 0.12, cd: 4, icon: 'ice', radius: () => 4, mult: (l) => 1.4 + 0.35 * l, hits: () => 3, range: 9, status: ['congelado', (l) => 15 + l * 3], desc: (l) => `Nevasca: 3 golpes de ${pct(1.4 + 0.35 * l)} de Água em grande área, ${15 + l * 3}% de chance de congelar.` },
  vortice: { n: 'Vórtice Tempestuoso', max: 10, type: 'aoeTarget', elem: 'vento', magic: true, vis: 'lightning', sp: (l) => 36 + l * 4, cast: (l) => 1.6 + l * 0.1, cd: 3, icon: 'bolt', radius: () => 3.6, mult: (l) => 1.2 + 0.3 * l, hits: () => 4, range: 9, status: ['atordoado', () => 10], desc: (l) => `Tempestade elétrica: 4 golpes de ${pct(1.2 + 0.3 * l)} de Vento em área.` },
  misseisArcanos: { n: 'Mísseis Arcanos', max: 10, type: 'bolt', elem: 'fantasma', magic: true, sp: (l) => 20 + l * 3, cast: (l) => 0.6 + l * 0.08, cd: 0.6, icon: 'star', hits: (l) => 2 + Math.ceil(l / 2), mult: (l) => 1.0 + 0.1 * l, range: 10, desc: (l) => `Dispara ${2 + Math.ceil(l / 2)} mísseis Fantasma de ${pct(1.0 + 0.1 * l)} cada.` },
  amplificacao: { n: 'Amplificação Mística', max: 10, type: 'buff', sp: (l) => 40 + l * 4, cast: () => 0, cd: 8, icon: 'star', dur: (l) => 30 + l * 5, buff: (l) => ({ matkPct: l * 4, castPct: l * 2, int: l }), desc: (l) => `Por ${30 + l * 5}s: +${l * 4}% ATQ mágico, conjuração ${l * 2}% mais rápida e +${l} INT.` },
  cometa: { n: 'Cometa', max: 10, type: 'aoeTarget', elem: 'neutro', magic: true, vis: 'meteor', sp: (l) => 80 + l * 8, cast: (l) => 3 + l * 0.15, cd: 10, icon: 'meteor', radius: () => 5, mult: (l) => 4 + 0.9 * l, hits: () => 1, range: 10, req: 25, status: ['queimadura', () => 25], desc: (l) => `Invoca um cometa: ${pct(4 + 0.9 * l)} de ATQ mágico em área enorme. Requer nível de classe 25.` },
  // --- Atirador de Elite ---
  tiroCerteiro: { n: 'Tiro Certeiro', max: 10, type: 'ranged', bow: true, sp: (l) => 25 + l * 3, cast: (l) => 0.8, cd: 1.2, icon: 'arrow', hits: () => 1, mult: (l) => 3.5 + 0.6 * l, sure: true, critBonus: 20, desc: (l) => `Disparo preciso de ${pct(3.5 + 0.6 * l)} que nunca erra e tem +20% de crítico.` },
  flechaExplosiva: { n: 'Flecha Explosiva', max: 10, type: 'aoeTarget', bow: true, physical: true, elem: 'fogo', sp: (l) => 22 + l * 3, cast: () => 0.4, cd: 1.4, icon: 'fire', radius: () => 2.8, mult: (l) => 1.8 + 0.4 * l, hits: () => 1, status: ['queimadura', () => 20], desc: (l) => `Flecha que explode: ${pct(1.8 + 0.4 * l)} de Fogo em área.` },
  concentracao: { n: 'Concentração Total', max: 10, type: 'buff', sp: (l) => 25 + l * 3, cast: () => 0, cd: 6, icon: 'eye', dur: (l) => 40 + l * 6, buff: (l) => ({ des: l * 2, agi: l, crit: l, range: 1 }), desc: (l) => `Por ${40 + l * 6}s: +${l * 2} DES, +${l} AGI, +${l}% crítico e +1 de alcance.` },
  saraivada: { n: 'Saraivada', max: 10, type: 'ranged', bow: true, sp: (l) => 30 + l * 3, cast: () => 0.3, cd: 1.5, icon: 'rain', hits: () => 5, mult: (l) => 0.9 + 0.15 * l, desc: (l) => `5 flechas rápidas de ${pct(0.9 + 0.15 * l)} cada.` },
  instintoPredador: { n: 'Instinto Predador', max: 10, type: 'passive', icon: 'eye', passive: (l) => ({ crit: l, aspdPct: l * 1.5, race: { fera: l * 2, inseto: l * 2 } }), desc: (l) => `+${l}% crítico, +${l * 1.5}% velocidade de ataque e +${l * 2}% de dano contra Feras e Insetos.` },
  // --- Sumo-Sacerdote ---
  curaMaior: { n: 'Cura Maior', max: 10, type: 'heal', elem: 'sagrado', sp: (l) => 30 + l * 5, cast: () => 0.5, cd: 1.2, icon: 'heal', heal: (l, p) => Math.floor((p.baseLv + p.st.int) / 5) * (10 + l * 14) + 100, cure: true, desc: (l) => `Cura enorme (nível ${l}) e remove todos os efeitos negativos.` },
  santuario: { n: 'Santuário', max: 10, type: 'buff', sp: (l) => 40 + l * 4, cast: () => 0.5, cd: 8, icon: 'holy', dur: (l) => 20 + l * 2, buff: (l) => ({ hpRegenPct: 200 + l * 60, resistAll: l * 2 }), desc: (l) => `Por ${20 + l * 2}s: regeneração de HP +${200 + l * 60}% e ${l * 2}% de resistência elemental.` },
  magnificat: { n: 'Magnificat', max: 10, type: 'buff', sp: (l) => 30, cast: () => 0.8, cd: 10, icon: 'bless', dur: (l) => 40 + l * 8, buff: (l) => ({ spRegenPct: 100 + l * 20, matkPct: l * 2 }), desc: (l) => `Por ${40 + l * 8}s: regeneração de SP +${100 + l * 20}% e +${l * 2}% ATQ mágico.` },
  lancaDivina: { n: 'Lanças Divinas', max: 10, type: 'bolt', elem: 'sagrado', magic: true, sp: (l) => 25 + l * 3, cast: (l) => 0.8 + l * 0.08, cd: 0.8, icon: 'holy', hits: () => 3, mult: (l) => 1.1 + 0.25 * l, range: 10, desc: (l) => `3 lanças de luz de ${pct(1.1 + 0.25 * l)} de ATQ mágico Sagrado.` },
  juizoFinal: { n: 'Juízo Final', max: 10, type: 'aoeTarget', elem: 'sagrado', magic: true, sp: (l) => 70 + l * 6, cast: (l) => 2.5 + l * 0.12, cd: 8, icon: 'holy', radius: () => 4.6, mult: (l) => 2.2 + 0.6 * l, hits: () => 3, range: 10, req: 25, status: ['cego', () => 20], desc: (l) => `3 colunas sagradas de ${pct(2.2 + 0.6 * l)} em área enorme. Requer nível de classe 25.` },
  // --- Sombra ---
  golpeSombrio: { n: 'Golpe Sombrio', max: 10, type: 'melee', elem: 'sombrio', sp: (l) => 15 + l * 2, cast: () => 0, cd: 0.7, icon: 'shadow', mult: (l) => 2.4 + 0.45 * l, critBonus: 25, desc: (l) => `Golpe Sombrio de ${pct(2.4 + 0.45 * l)} com +25% de chance de crítico.` },
  venenoMortal: { n: 'Veneno Mortal', max: 10, type: 'buff', sp: (l) => 25 + l * 2, cast: () => 0.4, cd: 5, icon: 'poison', dur: (l) => 40 + l * 6, welem: 'veneno', buff: (l) => ({ atkPct: l * 2, poisonChance: 10 + l * 3 }), desc: (l) => `Por ${40 + l * 6}s: sua arma vira elemento Veneno, +${l * 2}% ATQ e ${10 + l * 3}% de chance de envenenar.` },
  emboscada: { n: 'Emboscada', max: 10, type: 'dash', sp: (l) => 20 + l * 2, cast: () => 0, cd: 3, icon: 'dash', range: (l) => 7 + l * 0.3, mult: (l) => 3 + 0.5 * l, stun: 2, hiddenBonus: 1.5, desc: (l) => `Salta sobre o alvo: ${pct(3 + 0.5 * l)} de dano (+50% se estiver invisível).` },
  maestriaKatar: { n: 'Maestria de Katar', max: 10, type: 'passive', icon: 'dagger', passive: (l) => ({ wmast: { katar: l * 4, adaga: l * 2 }, crit: l * 1.2, aspdPct: l }), desc: (l) => `+${l * 4}% de dano com katares, +${l * 2}% com adagas, +${(l * 1.2).toFixed(1)}% crítico e +${l}% velocidade de ataque.` },
  tornadoLaminas: { n: 'Tornado de Lâminas', max: 10, type: 'aoeSelf', sp: (l) => 35 + l * 3, cast: () => 0, cd: 2.4, icon: 'slash', radius: () => 3.4, mult: (l) => 1 + 0.25 * l, hits: () => 4, req: 20, desc: (l) => `4 cortes giratórios de ${pct(1 + 0.25 * l)} ao redor. Requer nível de classe 20.` },
  // --- Artífice ---
  marteloTitanico: { n: 'Martelo Titânico', max: 10, type: 'aoeSelf', elem: 'terra', sp: (l) => 30 + l * 3, cast: () => 0.4, cd: 2.5, icon: 'hammer', radius: () => 3.8, mult: (l) => 2 + 0.4 * l, stun: 2, desc: (l) => `Martelada que treme a terra: ${pct(2 + 0.4 * l)} ao redor e atordoa por 2s.` },
  canhaoMoedas: { n: 'Canhão de Moedas', max: 10, type: 'line', sp: (l) => 10, zeny: (l) => 200 + l * 150, cast: () => 0.3, cd: 1.5, icon: 'coin', mult: (l) => 4 + 0.9 * l, length: 9, desc: (l) => `Dispara ${200 + l * 150} zeny em linha: ${pct(4 + 0.9 * l)} que atravessa todos.` },
  forjaPerfeita: { n: 'Forja Perfeita', max: 10, type: 'buff', sp: (l) => 30 + l * 3, cast: () => 0.5, cd: 6, icon: 'hammer', dur: (l) => 60 + l * 10, buff: (l) => ({ atkPct: l * 3, hit: l * 3, sizeFix: 1 }), desc: (l) => `Por ${60 + l * 10}s: +${l * 3}% ATQ, +${l * 3} precisão e sua arma ignora penalidade de tamanho.` },
  maestriaMachado: { n: 'Maestria de Machado', max: 10, type: 'passive', icon: 'hammer', passive: (l) => ({ wmast: { machado: l * 4, maca: l * 3 }, atk: l * 5, def: l * 2 }), desc: (l) => `+${l * 4}% de dano com machados, +${l * 3}% com maças, +${l * 5} ATQ e +${l * 2} DEF.` },
  bombaAlquimica: { n: 'Bomba Alquímica', max: 10, type: 'aoeTarget', physical: true, elem: 'fogo', sp: (l) => 25 + l * 3, cast: () => 0.5, cd: 1.8, icon: 'fire', radius: () => 3, mult: (l) => 1.8 + 0.45 * l, hits: () => 2, range: 8, status: ['queimadura', () => 25], req: 10, desc: (l) => `Arremessa uma bomba: 2 explosões de ${pct(1.8 + 0.45 * l)} de Fogo em área.` },
};
for (const id in SKILLS) SKILLS[id].id = id;
