// ===== Regras centrais: elementos, raças, tamanhos, armas, atributos, status, curvas =====
const ELEM_LIST = ['neutro', 'agua', 'terra', 'fogo', 'vento', 'veneno', 'sagrado', 'sombrio', 'fantasma', 'morto'];
const ELEM = {
  neutro: { n: 'Neutro', c: '#d8d8d8' }, agua: { n: 'Água', c: '#5ab8ff' }, terra: { n: 'Terra', c: '#c49a5a' },
  fogo: { n: 'Fogo', c: '#ff7043' }, vento: { n: 'Vento', c: '#7be38f' }, veneno: { n: 'Veneno', c: '#b04ad8' },
  sagrado: { n: 'Sagrado', c: '#ffe27a' }, sombrio: { n: 'Sombrio', c: '#8a5cff' }, fantasma: { n: 'Fantasma', c: '#c8d8ff' }, morto: { n: 'Morto-vivo', c: '#8a9a7a' },
};
// linhas = elemento do ataque, colunas = elemento do alvo (ordem de ELEM_LIST)
const ELEM_TABLE = {
  neutro: [1, 1, 1, 1, 1, 1, 1, 1, 0.25, 1],
  agua: [1, 0.25, 1, 1.5, 0.5, 1, 0.75, 1, 0.75, 1],
  terra: [1, 1, 0.25, 0.5, 1.5, 1, 0.75, 1, 0.75, 1],
  fogo: [1, 0.5, 1.5, 0.25, 1, 1, 0.75, 1, 0.75, 1.25],
  vento: [1, 1.5, 0.5, 1, 0.25, 1, 0.75, 1, 0.75, 1],
  veneno: [1, 1, 1, 1, 1, 0, 0.75, 0.5, 0.5, 0.5],
  sagrado: [1, 1, 1, 1, 1, 1, 0, 1.75, 1.25, 2],
  sombrio: [1, 1, 1, 1, 1, 0.5, 1.75, 0, 1.25, 0],
  fantasma: [0.5, 1, 1, 1, 1, 1, 1, 1, 1.75, 1],
  morto: [1, 1, 1, 1, 1, 0.5, 1.25, 0, 1, 0],
};
function elemMod(atk, def) { return ELEM_TABLE[atk || 'neutro'][ELEM_LIST.indexOf(def || 'neutro')]; }
const RACES = { fera: 'Fera', planta: 'Planta', inseto: 'Inseto', amorfo: 'Amorfo', morto: 'Morto-vivo', demonio: 'Demônio', elemental: 'Elemental', peixe: 'Aquático', dragao: 'Dragão', humano: 'Humanoide', anjo: 'Anjo' };
const SIZES = { P: 'Pequeno', M: 'Médio', G: 'Grande' };
const WTYPES = ['punho', 'adaga', 'espada', 'lanca', 'machado', 'maca', 'cajado', 'arco', 'katar', 'soqueira', 'instrumento', 'livro', 'pistola', 'chicote'];
const RANGED_W = ['arco', 'pistola'];
const isRangedW = (w) => RANGED_W.includes(w);
const WEAPON_NAMES = { punho: 'Punhos', adaga: 'Adaga', espada: 'Espada', lanca: 'Lança', machado: 'Machado', maca: 'Maça', cajado: 'Cajado', arco: 'Arco', katar: 'Katar', soqueira: 'Soqueira', instrumento: 'Instrumento', livro: 'Grimório', pistola: 'Pistola', chicote: 'Chicote' };
const WEAPON_SIZE = {
  punho: { P: 1, M: 1, G: 1 }, adaga: { P: 1, M: 0.75, G: 0.5 }, espada: { P: 0.75, M: 1, G: 0.75 }, lanca: { P: 0.75, M: 0.75, G: 1 },
  machado: { P: 0.5, M: 0.75, G: 1 }, maca: { P: 0.75, M: 1, G: 1 }, cajado: { P: 1, M: 1, G: 1 }, arco: { P: 1, M: 1, G: 0.75 }, katar: { P: 0.75, M: 1, G: 0.75 },
  soqueira: { P: 1, M: 1, G: 0.75 }, instrumento: { P: 0.75, M: 1, G: 0.75 }, livro: { P: 1, M: 1, G: 1 }, pistola: { P: 1, M: 1, G: 1 }, chicote: { P: 1, M: 0.75, G: 0.6 },
};
const WEAPON_ASPD = { punho: 1.05, adaga: 1.15, espada: 1, lanca: 0.92, machado: 0.85, maca: 0.95, cajado: 0.9, arco: 0.95, katar: 1.1, soqueira: 1.14, instrumento: 0.95, livro: 0.88, pistola: 1.02, chicote: 1.0 };
const TWO_HANDED = ['arco', 'katar', 'machado', 'lanca'];
const STATS = ['for', 'agi', 'vit', 'int', 'des', 'sor'];
const STAT_NAMES = { for: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', des: 'DES', sor: 'SOR' };
const STAT_DESC = {
  for: 'Força: ataque físico corpo a corpo.', agi: 'Agilidade: velocidade de ataque e esquiva.', vit: 'Vitalidade: HP máximo, defesa, regeneração e resistência a status.',
  int: 'Inteligência: ataque mágico, SP e defesa mágica.', des: 'Destreza: precisão, dano à distância e conjuração mais rápida.', sor: 'Sorte: críticos, drops e um pouco de tudo.',
};
// Efeitos de status
const STATUS = {
  veneno: { n: 'Envenenado', c: '#b04ad8', dot: 0.012, dur: 10 },
  queimadura: { n: 'Queimando', c: '#ff7043', dot: 0.018, dur: 6 },
  congelado: { n: 'Congelado', c: '#8fe8ff', stun: true, dur: 3 },
  atordoado: { n: 'Atordoado', c: '#ffd76b', stun: true, dur: 2 },
  cego: { n: 'Cego', c: '#555577', dur: 10 },
  lento: { n: 'Lento', c: '#7fb0ff', dur: 6 },
  silencio: { n: 'Silenciado', c: '#c8c8c8', dur: 6 },
};
// chance de o ataque de um monstro aplicar status, por elemento
const ELEM_STATUS = { veneno: ['veneno', 15], fogo: ['queimadura', 8], agua: ['congelado', 4], sombrio: ['cego', 7], fantasma: ['silencio', 6], morto: ['veneno', 6] };
const BASE_MAX = 99;
// EXP por Nível Lenda (depois do 99)
const legendNeed = (l) => Math.round(400000 * (1 + l * 0.06));
const expNeed = (lv) => Math.round(14 * Math.pow(lv, 2.15) + 30);
const jobNeed = (lv, tier) => Math.round((tier === 0 ? 10 : tier === 1 ? 18 : 26) * Math.pow(lv, 2.05) + 20);
const statCost = (v) => Math.floor((v - 1) / 10) + 2;
const HAIR_COLORS = ['#3a2a22', '#8a4a2a', '#e8c06a', '#d84a3a', '#5a7ad6', '#f0f0f0', '#e88ab8', '#4aa86a', '#8a5ad8', '#1a1a2a', '#ff8a3a', '#7fe0ff', '#c8c8d8', '#a83a5a'];
const SKIN_TONES = ['#ffe0c8', '#f2c8a0', '#d8a078', '#a8704a', '#7a4a30', '#5a3422'];
const EYE_COLORS = ['#3a5a9a', '#4a8a4a', '#8a4a2a', '#8a3aa8', '#c83a3a', '#d8a02a', '#2a2a2a', '#3ab8c8'];
const HAIR_STYLES = ['Curto', 'Espetado', 'Longo', 'Rabo de cavalo', 'Tranças', 'Coque', 'Dois coques', 'Moicano', 'Tranças altas', 'Trança em coroa'];

// ===== Escolhas do personagem =====
// Origem: bônus permanente pequeno + itens iniciais
const ORIGINS = {
  campones: { n: 'Filho(a) do Campo', d: 'Cresceu arando a terra da Vila Aurora. Resistente e forte.', fx: { vit: 2, for: 1 }, items: [['macaVerde', 20], ['cenoura', 10]], zeny: 0 },
  erudito: { n: 'Aprendiz da Biblioteca', d: 'Passou a infância entre livros de magia. Mente afiada.', fx: { int: 2, des: 1 }, items: [['pocaoAzul', 4], ['w_livro_0', 1]], zeny: 0 },
  cacador: { n: 'Caçador(a) da Floresta', d: 'Aprendeu a caçar no Bosque Sussurrante. Olhos de águia.', fx: { des: 2, agi: 1 }, items: [['w_arco_0', 1], ['ervaVerde', 5]], zeny: 0 },
  nobre: { n: 'Herdeiro(a) Nobre', d: 'Família rica de Porto Maré. Sorte e bolsos cheios.', fx: { sor: 2, int: 1 }, items: [['boina', 1], ['pocaoLaranja', 5]], zeny: 1500 },
  orfao: { n: 'Órfão(ã) do Porto', d: 'Sobreviveu nas docas sendo rápido(a) e esperto(a).', fx: { agi: 2, sor: 1 }, items: [['asaVento', 5], ['w_soqueira_0', 1]], zeny: 0 },
  forja: { n: 'Filho(a) do Ferreiro', d: 'Martelou aço desde pequeno(a). Braços fortes.', fx: { for: 2, vit: 1 }, items: [['oridecon', 3], ['w_maca_0', 1]], zeny: 0 },
  bardo: { n: 'Artista Itinerante', d: 'Viajou o continente cantando por moedas.', fx: { des: 1, int: 1, sor: 1 }, items: [['w_instrumento_0', 1], ['biscoitoSorte', 1]], zeny: 300 },
};
// Dificuldade
const DIFFICULTY = {
  facil: { n: 'Tranquilo', d: 'Monstros causam 35% menos dano e têm menos vida. Sem perda de EXP ao desmaiar.', mobDmg: 0.65, mobHp: 0.8, exp: 1, drop: 1, deathLoss: 0, c: '#6ac84a' },
  normal: { n: 'Aventura', d: 'A experiência pensada para o jogo.', mobDmg: 1, mobHp: 1, exp: 1, drop: 1, deathLoss: 0.01, c: '#4a66c0' },
  dificil: { n: 'Desafio', d: 'Monstros +35% de dano e +40% de vida. Recompensas: +40% EXP e +25% drops.', mobDmg: 1.35, mobHp: 1.4, exp: 1.4, drop: 1.25, deathLoss: 0.02, c: '#e0802a' },
  pesadelo: { n: 'Pesadelo', d: 'Monstros +80% de dano e vida dobrada. +90% EXP e +50% drops. Desmaiar custa 4% da EXP.', mobDmg: 1.8, mobHp: 2, exp: 1.9, drop: 1.5, deathLoss: 0.04, c: '#c83a4a' },
};
// Talentos: a cada 10 níveis de base, escolha 1 entre 3
const TALENTS = {
  vigor: { n: 'Vigor', d: '+8% HP máximo e +20% de regeneração de HP.', fx: { maxHpPct: 8, hpRegenPct: 20 } },
  reflexos: { n: 'Reflexos', d: '+6% de velocidade de ataque e +6 de esquiva.', fx: { aspdPct: 6, flee: 6 } },
  estudioso: { n: 'Estudioso', d: '+8% de EXP ganha.', fx: { expPct: 8 } },
  laminaAfiada: { n: 'Lâmina Afiada', d: '+5% de ATQ e +3% de crítico.', fx: { atkPct: 5, crit: 3 } },
  menteClara: { n: 'Mente Clara', d: '+6% de ATQ mágico e +8% de SP máximo.', fx: { matkPct: 6, maxSpPct: 8 } },
  sortudo: { n: 'Sortudo', d: '+12% de chance de drop e +12% de zeny.', fx: { dropPct: 12, zenyPct: 12 } },
  pelePedra: { n: 'Pele de Pedra', d: '+10 DEF e +8 DEF mágica.', fx: { def: 10, mdef: 8 } },
  passoVeloz: { n: 'Passo Veloz', d: '+12% de velocidade de movimento e +8 de esquiva.', fx: { moveSpd: 12, flee: 8 } },
  conjurador: { n: 'Conjurador', d: 'Conjuração 8% mais rápida e +15% de regeneração de SP.', fx: { castPct: 8, spRegenPct: 15 } },
  cacadorFeras: { n: 'Caçador de Feras', d: '+12% de dano contra Feras, Insetos e Plantas.', fx: { race: { fera: 12, inseto: 12, planta: 12 } } },
  exorcista: { n: 'Exorcista', d: '+12% de dano contra Mortos-vivos, Demônios e Anjos.', fx: { race: { morto: 12, demonio: 12, anjo: 12 } } },
  matadorDragoes: { n: 'Matador de Colossos', d: '+12% de dano contra Dragões, Elementais e Aquáticos.', fx: { race: { dragao: 12, elemental: 12, peixe: 12 } } },
  resiliencia: { n: 'Resiliência', d: '+8% de resistência a todos os elementos.', fx: { resistAll: 8 } },
  furiaInterior: { n: 'Fúria Interior', d: '+8% de ATQ e +5% de velocidade de ataque.', fx: { atkPct: 8, aspdPct: 5 } },
  arcanoProfundo: { n: 'Arcano Profundo', d: '+10% de ATQ mágico e +4 INT.', fx: { matkPct: 10, int: 4 } },
  golpeDuplo: { n: 'Golpe Duplo', d: '+10% de chance de atacar duas vezes (adagas, espadas, katares, soqueiras e punhos).', fx: { double: 10 } },
  olhoAfiado: { n: 'Olho Afiado', d: '+15 de precisão e +5% de crítico.', fx: { hit: 15, crit: 5 } },
  colosso: { n: 'Colosso', d: '+12% HP máximo e +5 VIT.', fx: { maxHpPct: 12, vit: 5 } },
  mestreArmas: { n: 'Mestre de Armas', d: 'Sua arma ignora a penalidade de tamanho do alvo e +5 ATQ.', fx: { sizeFix: 1, atk: 5 } },
  sabio: { n: 'Sábio', d: '+12% de EXP e +8% de SP máximo.', fx: { expPct: 12, maxSpPct: 8 } },
  negociante: { n: 'Negociante', d: 'Compra 10% mais barato, vende 15% mais caro e +15% de zeny.', fx: { discount: 10, sellPct: 15, zenyPct: 15 } },
  lenda: { n: 'Lenda Viva', d: '+3 em todos os atributos.', fx: { for: 3, agi: 3, vit: 3, int: 3, des: 3, sor: 3 } },
  tempestade: { n: 'Tempestade de Golpes', d: '+10% de velocidade de ataque e +4% de crítico.', fx: { aspdPct: 10, crit: 4 } },
  sangueAntigo: { n: 'Sangue Antigo', d: '+10% de ATQ e +10% de ATQ mágico.', fx: { atkPct: 10, matkPct: 10 } },
  imortal: { n: 'Imortal', d: '+15% HP máximo e +10% de resistência elemental.', fx: { maxHpPct: 15, resistAll: 10 } },
  executor: { n: 'Executor', d: '+15% de ATQ e +6% de crítico.', fx: { atkPct: 15, crit: 6 } },
  arquimestre: { n: 'Arquimestre', d: '+15% de ATQ mágico e conjuração 10% mais rápida.', fx: { matkPct: 15, castPct: 10 } },
};
const TALENT_TIERS = [
  [10, ['vigor', 'reflexos', 'estudioso']], [20, ['laminaAfiada', 'menteClara', 'sortudo']], [30, ['pelePedra', 'passoVeloz', 'conjurador']],
  [40, ['cacadorFeras', 'exorcista', 'matadorDragoes']], [50, ['resiliencia', 'furiaInterior', 'arcanoProfundo']], [60, ['golpeDuplo', 'olhoAfiado', 'colosso']],
  [70, ['mestreArmas', 'sabio', 'negociante']], [80, ['lenda', 'tempestade', 'sangueAntigo']], [90, ['imortal', 'executor', 'arquimestre']],
];
