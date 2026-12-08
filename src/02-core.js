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
const WTYPES = ['punho', 'adaga', 'espada', 'lanca', 'machado', 'maca', 'cajado', 'arco', 'katar'];
const WEAPON_NAMES = { punho: 'Punhos', adaga: 'Adaga', espada: 'Espada', lanca: 'Lança', machado: 'Machado', maca: 'Maça', cajado: 'Cajado', arco: 'Arco', katar: 'Katar' };
const WEAPON_SIZE = {
  punho: { P: 1, M: 1, G: 1 }, adaga: { P: 1, M: 0.75, G: 0.5 }, espada: { P: 0.75, M: 1, G: 0.75 }, lanca: { P: 0.75, M: 0.75, G: 1 },
  machado: { P: 0.5, M: 0.75, G: 1 }, maca: { P: 0.75, M: 1, G: 1 }, cajado: { P: 1, M: 1, G: 1 }, arco: { P: 1, M: 1, G: 0.75 }, katar: { P: 0.75, M: 1, G: 0.75 },
};
const WEAPON_ASPD = { punho: 1.05, adaga: 1.15, espada: 1, lanca: 0.92, machado: 0.85, maca: 0.95, cajado: 0.9, arco: 0.95, katar: 1.1 };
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
const expNeed = (lv) => Math.round(14 * Math.pow(lv, 2.15) + 30);
const jobNeed = (lv, tier) => Math.round((tier === 0 ? 10 : tier === 1 ? 18 : 26) * Math.pow(lv, 2.05) + 20);
const statCost = (v) => Math.floor((v - 1) / 10) + 2;
const HAIR_COLORS = ['#3a2a22', '#8a4a2a', '#e8c06a', '#d84a3a', '#5a7ad6', '#f0f0f0', '#e88ab8', '#4aa86a', '#8a5ad8', '#1a1a2a'];
const SKIN_TONES = ['#ffe0c8', '#f2c8a0', '#d8a078', '#a8704a', '#7a4a30'];
const HAIR_STYLES = ['Curto', 'Espetado', 'Longo', 'Rabo de cavalo', 'Tranças'];
