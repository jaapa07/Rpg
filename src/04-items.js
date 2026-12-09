// ===== Itens: consumíveis, armas e equipamentos gerados por material, únicos, minérios e receitas =====
// type: use | etc | ore | weapon | shield | armor | head | garment | shoes | acc | essence
const ITEMS = {};
function defItem(id, o) { o.id = id; ITEMS[id] = o; return o; }
const EQUIP_TYPES = ['weapon', 'shield', 'armor', 'head', 'garment', 'shoes', 'acc'];
const SLOT_NAMES = { weapon: 'Arma', shield: 'Escudo', armor: 'Armadura', head: 'Cabeça', garment: 'Capa', shoes: 'Calçado', acc1: 'Acessório', acc2: 'Acessório', acc: 'Acessório' };
const TYPE_NAMES = { use: 'Consumível', etc: 'Material', ore: 'Minério', weapon: 'Arma', shield: 'Escudo', armor: 'Armadura', head: 'Chapéu', garment: 'Capa', shoes: 'Calçado', acc: 'Acessório', essence: 'Essência', pet: 'Domesticação' };

// ---------- Consumíveis ----------
const U = (id, n, price, o, icon, d) => defItem(id, Object.assign({ n, type: 'use', price, icon, d }, o));
U('macaVerde', 'Maçã Verde', 15, { heal: 16 }, { t: 'fruit', c: '#7ccf4a' }, 'Recupera 16 HP.');
U('cenoura', 'Cenoura Doce', 30, { heal: 28 }, { t: 'fruit', c: '#ff8a2a' }, 'Recupera 28 HP.');
U('pocaoVermelha', 'Poção Vermelha', 50, { heal: 45 }, { t: 'potion', c: '#e34848' }, 'Recupera 45 HP.');
U('pocaoLaranja', 'Poção Laranja', 200, { heal: 110 }, { t: 'potion', c: '#f08a2e' }, 'Recupera 110 HP.');
U('pocaoAmarela', 'Poção Amarela', 550, { heal: 250 }, { t: 'potion', c: '#f2d03b' }, 'Recupera 250 HP.');
U('pocaoBranca', 'Poção Branca', 1200, { heal: 450 }, { t: 'potion', c: '#f4f4f4' }, 'Recupera 450 HP.');
U('pocaoDivina', 'Poção Divina', 3500, { heal: 1100 }, { t: 'potion', c: '#ffb3f0' }, 'Recupera 1.100 HP.');
U('elixirVida', 'Elixir da Vida', 9000, { healPct: 60 }, { t: 'potion', c: '#9bffb0' }, 'Recupera 60% do HP máximo.');
U('pocaoAzul', 'Poção Azul', 500, { sp: 60 }, { t: 'potion', c: '#3f7cf0' }, 'Recupera 60 SP.');
U('pocaoAnil', 'Poção Anil', 1800, { sp: 180 }, { t: 'potion', c: '#5a3ad8' }, 'Recupera 180 SP.');
U('elixirMana', 'Elixir Arcano', 6000, { spPct: 50 }, { t: 'potion', c: '#9be6ff' }, 'Recupera 50% do SP máximo.');
U('mel', 'Pote de Mel', 300, { heal: 70, sp: 20 }, { t: 'potion', c: '#e8a92a' }, 'Recupera 70 HP e 20 SP.');
U('ervaVerde', 'Erva Verde', 40, { cure: ['veneno'] }, { t: 'herb', c: '#5ab84a' }, 'Cura envenenamento.');
U('ervaAzul', 'Erva Azul', 120, { cure: ['silencio', 'cego'], sp: 10 }, { t: 'herb', c: '#4a8ad8' }, 'Cura silêncio e cegueira e recupera 10 SP.');
U('panaceia', 'Panaceia', 600, { cure: 'all' }, { t: 'potion', c: '#c8ffd0' }, 'Cura todos os efeitos negativos.');
U('asaRetorno', 'Pena de Retorno', 120, { warp: 'home' }, { t: 'wing', c: '#ffd76b' }, 'Teleporta de volta à sua cidade de retorno.');
U('asaVento', 'Pena do Vento', 50, { warp: 'random' }, { t: 'wing', c: '#9be6ff' }, 'Teleporta para um ponto aleatório do mapa.');
// comidas: bônus temporário
const FOODS = [['sopaForca', 'Ensopado de Força', 'for', '#d84a3a'], ['bolinhoAgil', 'Bolinho Veloz', 'agi', '#7be38f'], ['tortaVital', 'Torta Vital', 'vit', '#ff8ab8'],
  ['chaSabio', 'Chá do Sábio', 'int', '#8a5ad8'], ['pastelPreciso', 'Pastel Preciso', 'des', '#ffd04a'], ['biscoitoSorte', 'Biscoito da Sorte', 'sor', '#f0c27a']];
for (const [id, n, st, c] of FOODS) U(id, n, 1500, { food: { [st]: 5 }, dur: 600 }, { t: 'food', c }, `+5 ${STAT_NAMES[st]} por 10 minutos.`);
U('banquete', 'Banquete Real', 12000, { food: { for: 5, agi: 5, vit: 5, int: 5, des: 5, sor: 5 }, dur: 900 }, { t: 'food', c: '#ffb43b' }, '+5 em todos os atributos por 15 minutos.');
defItem('pergaminhoProtecao', { n: 'Pergaminho de Proteção', type: 'etc', price: 6000, icon: { t: 'scroll', c: '#e9d8a6' }, d: 'Protege um item no refino: em vez de quebrar, ele só perde 1 nível. Consumido automaticamente.' });
defItem('oridecon', { n: 'Pedra de Refino', type: 'etc', price: 300, icon: { t: 'loot', c: '#9be6ff', k: 2 }, d: 'Necessária para refinar armas e equipamentos (1 por tentativa).' });

// ---------- Materiais (tiers) ----------
const MATERIALS = [
  { k: 'madeira', n: 'de Madeira', lv: 1, c: '#b8875a' }, { k: 'cobre', n: 'de Cobre', lv: 8, c: '#d08b4a' }, { k: 'ferro', n: 'de Ferro', lv: 16, c: '#a8b4c0' },
  { k: 'aco', n: 'de Aço', lv: 26, c: '#cfd8e0' }, { k: 'prata', n: 'de Prata', lv: 36, c: '#eef4ff' }, { k: 'mithril', n: 'de Mithril', lv: 46, c: '#8fe8ff' },
  { k: 'cristal', n: 'de Cristal', lv: 56, c: '#c59bff' }, { k: 'runico', n: 'Rúnic*', lv: 66, c: '#5ab8ff' }, { k: 'draconico', n: 'Dracônic*', lv: 78, c: '#ff6a5a' },
  { k: 'celestial', n: 'Celestial', lv: 90, c: '#ffe27a' },
];
const ELEM_ADJ = { fogo: 'Flamejante', agua: 'Glacial', terra: 'Telúric*', vento: 'Tempestuos*', sagrado: 'Sagrad*', sombrio: 'Sombri*', veneno: 'Peçonhent*', fantasma: 'Espectral', morto: 'Macabr*' };
const FEM = ['Pistola', 'Soqueira', 'Harpa', 'Lira', 'Flauta', 'Adaga', 'Espada', 'Lança', 'Maça', 'Couraça', 'Cota', 'Armadura', 'Túnica', 'Veste', 'Égide', 'Capa', 'Sandálias', 'Botas', 'Grevas'];
// concorda adjetivo com o substantivo: 'Rúnic*' → Rúnico/Rúnica/Rúnicos/Rúnicas
function agree(word, noun) {
  const first = noun.split(' ')[0], f = FEM.includes(first), pl = /s$/.test(first);
  if (word.includes('*')) return word.replace('*', (f ? 'a' : 'o') + (pl ? 's' : ''));
  if (!pl || word.startsWith('de ')) return word;
  return word.endsWith('l') ? word.slice(0, -1) + 'is' : word + 's';
}
const TIER_ATK = [15, 30, 48, 70, 95, 125, 160, 200, 245, 300];
const ORES = ['Lasca de Madeira Nobre', 'Pepita de Cobre', 'Minério de Ferro', 'Lingote de Aço', 'Minério de Prata', 'Fragmento de Mithril', 'Cristal Bruto', 'Runa Antiga', 'Escama de Dragão', 'Pena Celestial'];
ORES.forEach((n, t) => defItem('ore' + t, { n, type: 'ore', tier: t, price: Math.round(20 * Math.pow(t + 1, 2.2)), icon: { t: 'loot', c: MATERIALS[t].c, k: t === 0 ? 1 : t === 8 ? 1 : 2 }, d: `Material de forja (nível ${t + 1}). Leve ao Ferreiro para forjar equipamentos ${agree(MATERIALS[t].n, 'Espada').replace(/a$/, 'os').replace(/^de /, 'de ')}.` }));
const tierOf = (lv) => { let t = 0; for (let i = 0; i < MATERIALS.length; i++) if (lv >= MATERIALS[i].lv) t = i; return t; };

// ---------- Armas geradas ----------
const WTYPE_GEN = {
  adaga: { mul: 0.75, n: 'Adaga', crit: 3 }, espada: { mul: 1, n: 'Espada' }, lanca: { mul: 1.1, n: 'Lança' }, machado: { mul: 1.22, n: 'Machado' },
  maca: { mul: 1, n: 'Maça' }, cajado: { mul: 0.45, n: 'Cajado', matk: 0.95 }, arco: { mul: 0.95, n: 'Arco' }, katar: { mul: 1.05, n: 'Katar', crit: 6 },
  soqueira: { mul: 0.86, n: 'Soqueira', crit: 2 }, instrumento: { mul: 0.62, n: 'Alaúde', matk: 0.6 }, livro: { mul: 0.3, n: 'Grimório', matk: 1.05 },
  pistola: { mul: 0.9, n: 'Pistola', crit: 1 }, chicote: { mul: 0.82, n: 'Chicote', matk: 0.35 },
};
const ELEM_ROT = ['fogo', 'agua', 'vento', 'terra', 'sagrado', 'sombrio', 'veneno'];
const wPrice = (t) => Math.round(60 * Math.pow(t + 1, 2.7));
Object.entries(WTYPE_GEN).forEach(([wt, g], wi) => {
  MATERIALS.forEach((m, t) => {
    const base = Math.round(TIER_ATK[t] * g.mul), slots = t === 0 ? 0 : t % 3 === 1 ? 2 : 1;
    const mat = agree(m.n, g.n);
    const o = { n: `${g.n} ${mat}`, type: 'weapon', wtype: wt, atk: base, lv: m.lv, tier: t, slots, price: wPrice(t), icon: { t: wt, c: m.c }, gen: true };
    if (g.matk) o.matk = Math.round(TIER_ATK[t] * g.matk);
    if (g.crit) o.bonus = { crit: g.crit };
    defItem(`w_${wt}_${t}`, o);
    if (t >= 2) {
      const el = ELEM_ROT[(t + wi) % ELEM_ROT.length], a = agree(ELEM_ADJ[el], g.n);
      const e = Object.assign({}, o, { n: `${g.n} ${a} ${mat}`, elem: el, atk: Math.round(base * 1.06), slots: 0, price: Math.round(wPrice(t) * 1.6), icon: { t: wt, c: ELEM[el].c } });
      if (o.matk) e.matk = Math.round(o.matk * 1.06);
      defItem(`w_${wt}_${t}_${el}`, e);
    }
  });
});
// ---------- Armas únicas (chefes e raras) ----------
const UQ = (id, n, wt, atk, lv, slots, extra) => defItem(id, Object.assign({ n, type: 'weapon', wtype: wt, atk, lv, slots, price: 0, tier: tierOf(lv), unique: true, icon: { t: wt, c: extra.c || '#ffd76b' } }, extra));
UQ('adagaEclipse', 'Adaga Eclipse', 'adaga', 140, 50, 2, { elem: 'sombrio', bonus: { crit: 10, agi: 3 }, c: '#b07cff' });
UQ('presaLobo', 'Presa do Lobo Alfa', 'adaga', 80, 24, 1, { bonus: { agi: 3, crit: 5 }, c: '#e0e0e0' });
UQ('montanteInverno', 'Montante do Inverno', 'espada', 190, 55, 1, { elem: 'agua', bonus: { for: 3 }, c: '#bff3ff' });
UQ('laminaGotao', 'Lâmina Gelatinosa', 'espada', 45, 10, 2, { bonus: { vit: 2, maxHp: 80 }, c: '#79cfff' });
UQ('espadaSolar', 'Espada da Alvorada', 'espada', 280, 85, 2, { elem: 'sagrado', bonus: { for: 5, atkPct: 8 }, c: '#ffe27a' });
UQ('lancaTrovao', 'Lança do Trovão', 'lanca', 210, 60, 1, { elem: 'vento', bonus: { agi: 4, aspdPct: 6 }, c: '#ffe04a' });
UQ('tridenteMares', 'Tridente das Marés', 'lanca', 150, 40, 1, { elem: 'agua', bonus: { vit: 3, maxHpPct: 5 }, c: '#5ab8ff' });
UQ('machadoTita', 'Machado do Titã', 'machado', 320, 88, 1, { elem: 'fogo', bonus: { for: 6, vit: 4 }, c: '#ff5a2a' });
UQ('machadoGoblin', 'Cutelo do Rei Goblin', 'machado', 62, 18, 1, { bonus: { for: 2, zenyPct: 10 }, c: '#9ac84a' });
UQ('marteloSolar', 'Martelo Solar', 'maca', 130, 34, 1, { elem: 'sagrado', bonus: { int: 2 }, matk: 30, c: '#ffd76b' });
UQ('estrelaAlva', 'Estrela d\'Alva', 'maca', 230, 70, 1, { bonus: { int: 4, vit: 4 }, matk: 80, c: '#fff2b0' });
UQ('cajadoAnciao', 'Cajado do Ancião', 'cajado', 30, 22, 2, { matk: 80, bonus: { int: 3, spRegenPct: 20 }, c: '#6cbf4a' });
UQ('cajadoEstelar', 'Cajado Estelar', 'cajado', 60, 55, 2, { matk: 190, bonus: { int: 6, castPct: 10 }, c: '#d4a8ff' });
UQ('cetroLich', 'Cetro do Lich', 'cajado', 80, 70, 1, { matk: 250, elem: 'sombrio', bonus: { int: 8, maxSpPct: 10 }, c: '#8a5cff' });
UQ('cajadoFenix', 'Cajado da Fênix', 'cajado', 100, 90, 2, { matk: 330, elem: 'fogo', bonus: { int: 10, castPct: 15 }, c: '#ff8a3a' });
UQ('arcoAurora', 'Arco da Aurora', 'arco', 175, 55, 1, { bonus: { des: 5, agi: 2 }, c: '#ffd76b' });
UQ('arcoVespa', 'Arco do Ferrão', 'arco', 105, 34, 1, { elem: 'veneno', bonus: { des: 3 }, c: '#ffb43b' });
UQ('arcoGrifo', 'Arco das Asas do Grifo', 'arco', 200, 58, 2, { elem: 'vento', bonus: { des: 4, agi: 4, range: 1 }, c: '#e8d0a0' });
UQ('arcoSerafim', 'Arco do Serafim', 'arco', 310, 95, 1, { elem: 'sagrado', bonus: { des: 8, crit: 8 }, c: '#ffffff' });
UQ('katarEscorpiao', 'Katar do Imperador', 'katar', 190, 54, 1, { elem: 'veneno', bonus: { crit: 12, agi: 3 }, c: '#d8342a' });
UQ('katarSombras', 'Katar das Sombras', 'katar', 290, 86, 2, { elem: 'sombrio', bonus: { crit: 15, agi: 6 }, c: '#4a2a6a' });
UQ('lancaLeviata', 'Lança do Leviatã', 'lanca', 250, 64, 1, { elem: 'agua', bonus: { for: 4, des: 4 }, c: '#3a8ad8' });
UQ('soqueiraDragao', 'Garras do Dragão de Jade', 'soqueira', 260, 78, 1, { elem: 'vento', bonus: { agi: 5, for: 3, aspdPct: 5 }, c: '#5ad8a0' });
UQ('soqueiraUrso', 'Punhos do Rei Urso', 'soqueira', 90, 26, 1, { bonus: { for: 3, vit: 2 }, c: '#8a5a3a' });
UQ('harpaSereia', 'Harpa da Sereia', 'instrumento', 140, 56, 2, { matk: 110, elem: 'agua', bonus: { int: 3, des: 3 }, c: '#7fe0ff' });
UQ('alaudeKitsune', 'Alaúde da Kitsune', 'instrumento', 120, 54, 1, { matk: 90, elem: 'fogo', bonus: { sor: 5, agi: 3 }, c: '#ff8ab8' });
UQ('grimorioSombras', 'Grimório do Capitão', 'livro', 40, 66, 1, { matk: 230, elem: 'sombrio', bonus: { int: 5, maxSpPct: 8 }, c: '#4a2a6a' });
UQ('grimorioEstelar', 'Grimório Estelar', 'livro', 60, 97, 2, { matk: 380, bonus: { int: 10, castPct: 12, matkPct: 5 }, c: '#c8a8ff' });
UQ('lancaGigante', 'Lança do Rei Gigante', 'lanca', 330, 88, 1, { elem: 'terra', bonus: { for: 6, vit: 4, maxHpPct: 5 }, c: '#a8a8b8' });
UQ('arcoLunar', 'Arco Lunar', 'arco', 270, 82, 2, { elem: 'sagrado', bonus: { des: 6, agi: 4, crit: 5 }, c: '#d8e0ff' });
UQ('espadaCoral', 'Sabre do Kraken', 'espada', 220, 66, 1, { elem: 'agua', bonus: { for: 4, agi: 3, hpRegenPct: 20 }, c: '#ff8a8a' });
UQ('machadoCogumelo', 'Machado Fúngico', 'machado', 120, 34, 1, { elem: 'veneno', bonus: { vit: 3, poisonChance: 8 }, c: '#c84a3a' });
UQ('cajadoTempestade', 'Cetro da Tempestade', 'cajado', 70, 62, 2, { matk: 210, elem: 'vento', bonus: { int: 5, des: 3, castPct: 6 }, c: '#ffe04a' });
UQ('katarGigante', 'Katar Ciclópico', 'katar', 300, 84, 1, { bonus: { crit: 10, for: 5 }, c: '#c8b090' });
UQ('adagaFatuo', 'Punhal Fátuo', 'adaga', 120, 40, 1, { elem: 'fantasma', bonus: { int: 3, matk: 40 }, c: '#8affd0' });

// ---------- Armaduras, escudos, capas, calçados (gerados) ----------
const ARMOR_STYLES = [
  { k: 'pesada', names: ['Peitoral', 'Cota', 'Armadura'], def: 1.0, mdef: 0.2, bonus: (t) => ({ vit: Math.floor(t / 3) }) },
  { k: 'leve', names: ['Gibão', 'Colete', 'Couraça'], def: 0.72, mdef: 0.4, bonus: (t) => ({ flee: t * 2, agi: Math.floor(t / 3) }) },
  { k: 'mistica', names: ['Túnica', 'Manto', 'Veste'], def: 0.5, mdef: 1.0, bonus: (t) => ({ int: Math.floor(t / 2), maxSpPct: t }) },
];
const DEF_T = [2, 5, 9, 14, 19, 25, 31, 38, 46, 55];
const aPrice = (t) => Math.round(70 * Math.pow(t + 1, 2.55));
const matName = (m, noun) => agree(m.n, noun);
ARMOR_STYLES.forEach((s, si) => MATERIALS.forEach((m, t) => {
  const noun = s.names[Math.min(2, Math.floor(t / 3.4))];
  defItem(`a_${s.k}_${t}`, { n: `${noun} ${matName(m, noun)}`, type: 'armor', def: Math.round(DEF_T[t] * s.def), mdef: Math.round(DEF_T[t] * s.mdef * 0.6), lv: m.lv, tier: t, slots: t === 0 ? 0 : 1, price: aPrice(t),
    bonus: s.bonus(t), icon: { t: 'armor', c: si === 0 ? m.c : si === 1 ? shadeLite(m.c, '#9a6a3a') : shadeLite(m.c, '#6a4fb0') }, gen: true });
}));
function shadeLite(a, b) { const A = hexToRgb(a), B = hexToRgb(b); return '#' + [0, 1, 2].map((i) => Math.round(A[i] * 0.45 + B[i] * 0.55).toString(16).padStart(2, '0')).join(''); }
MATERIALS.forEach((m, t) => {
  const sn = t < 3 ? 'Broquel' : t < 6 ? 'Escudo' : 'Égide';
  defItem(`s_${t}`, { n: `${sn} ${matName(m, sn)}`, type: 'shield', def: Math.round(DEF_T[t] * 0.55), mdef: Math.round(t * 0.8), lv: m.lv, tier: t, slots: t === 0 ? 0 : 1, price: Math.round(aPrice(t) * 0.7), bonus: t >= 4 ? { maxHpPct: t - 2 } : {}, icon: { t: 'shield', c: m.c }, gen: true });
  const cn = t < 4 ? 'Capa' : t < 7 ? 'Manto' : 'Capa Real';
  defItem(`g_${t}`, { n: `${cn} ${matName(m, cn)}`.replace('de Madeira', 'de Linho').replace('de Cobre', 'de Lã'), type: 'garment', def: Math.round(DEF_T[t] * 0.3), mdef: Math.round(t * 0.6), lv: m.lv, tier: t, slots: t === 0 ? 0 : 1, price: Math.round(aPrice(t) * 0.55), bonus: { flee: t * 2 }, icon: { t: 'cape', c: t < 2 ? '#c85a5a' : m.c }, gen: true });
  const bn = t < 3 ? 'Sandálias' : t < 7 ? 'Botas' : 'Grevas';
  defItem(`b_${t}`, { n: `${bn} ${matName(m, bn)}`.replace('de Madeira', 'de Couro'), type: 'shoes', def: Math.round(DEF_T[t] * 0.3), lv: m.lv, tier: t, slots: t === 0 ? 0 : 1, price: Math.round(aPrice(t) * 0.55), bonus: { maxHp: t * 40, moveSpd: t >= 3 ? 3 : 0 }, icon: { t: 'boots', c: t < 1 ? '#9a6a3a' : m.c }, gen: true });
});
// armaduras únicas
const AU = (id, n, type, def, lv, slots, extra) => defItem(id, Object.assign({ n, type, def, lv, slots, price: 0, tier: tierOf(lv), unique: true }, extra));
AU('couracaGlacial', 'Couraça Glacial', 'armor', 40, 60, 1, { mdef: 10, resist: { agua: 25 }, icon: { t: 'armor', c: '#bff3ff' } });
AU('mantoSombras', 'Manto das Sombras', 'armor', 32, 70, 2, { mdef: 18, bonus: { flee: 20, agi: 4 }, icon: { t: 'armor', c: '#3a2a5a' } });
AU('armaduraTita', 'Armadura do Titã', 'armor', 62, 88, 1, { mdef: 12, resist: { fogo: 30 }, bonus: { vit: 6, maxHpPct: 10 }, icon: { t: 'armor', c: '#ff6a2a' } });
AU('vesteSerafim', 'Veste do Serafim', 'armor', 48, 95, 1, { mdef: 40, bonus: { int: 8, maxSpPct: 15 }, resist: { sombrio: 30 }, icon: { t: 'armor', c: '#fffbe0' } });
AU('escudoTartaruga', 'Escudo Carapaça', 'shield', 18, 30, 1, { mdef: 4, bonus: { maxHp: 300, vit: 2 }, icon: { t: 'shield', c: '#6fae5a' } });
AU('escudoDragao', 'Escudo Dracônico', 'shield', 34, 62, 1, { mdef: 10, resist: { fogo: 20, agua: 20 }, icon: { t: 'shield', c: '#7fd0ff' } });
AU('capaFenix', 'Capa da Fênix', 'garment', 18, 90, 1, { mdef: 10, bonus: { hpRegenPct: 60, agi: 3 }, resist: { fogo: 25 }, icon: { t: 'cape', c: '#ff8a3a' } });
AU('capaGrifo', 'Capa de Penas', 'garment', 10, 56, 1, { bonus: { flee: 25, moveSpd: 8 }, icon: { t: 'cape', c: '#e8d0a0' } });
AU('botasVento', 'Botas do Vento', 'shoes', 8, 40, 1, { bonus: { agi: 3, moveSpd: 12 }, icon: { t: 'boots', c: '#7be38f' } });
AU('armaduraJade', 'Armadura de Jade', 'armor', 50, 76, 1, { mdef: 16, bonus: { vit: 4, agi: 3, maxHpPct: 6 }, resist: { vento: 20 }, icon: { t: 'armor', c: '#5ad8a0' } });
AU('vesteEstelar', 'Manto Estelar', 'armor', 44, 97, 2, { mdef: 44, bonus: { int: 6, des: 4, castPct: 6 }, icon: { t: 'armor', c: '#b8a0ff' } });
AU('escudoConcha', 'Escudo de Concha', 'shield', 12, 18, 1, { mdef: 6, bonus: { maxHp: 150 }, resist: { agua: 15 }, icon: { t: 'shield', c: '#ffd0c0' } });
AU('escudoGigante', 'Escudo da Fortaleza', 'shield', 42, 88, 1, { mdef: 14, bonus: { vit: 5, maxHpPct: 6 }, icon: { t: 'shield', c: '#a8a8b8' } });
AU('capaKraken', 'Capa de Tinta', 'garment', 14, 66, 1, { bonus: { flee: 18, agi: 3 }, resist: { agua: 20 }, icon: { t: 'cape', c: '#4a2a6a' } });
AU('capaCervo', 'Manto de Musgo', 'garment', 5, 16, 1, { bonus: { hpRegenPct: 30, vit: 1 }, icon: { t: 'cape', c: '#6ac84a' } });
AU('botasNavio', 'Botas do Marujo', 'shoes', 14, 62, 1, { bonus: { agi: 3, sor: 3, moveSpd: 6 }, icon: { t: 'boots', c: '#6a4a2a' } });
AU('botasTempestade', 'Botas da Tempestade', 'shoes', 18, 62, 1, { bonus: { agi: 5, moveSpd: 10, aspdPct: 3 }, icon: { t: 'boots', c: '#ffe04a' } });
AU('botasAbismo', 'Botas do Abismo', 'shoes', 22, 85, 1, { bonus: { maxHpPct: 8, flee: 10 }, icon: { t: 'boots', c: '#4a2a6a' } });

// ---------- Chapéus (aparecem no personagem!) ----------
const H = (id, n, hat, def, lv, slots, price, bonus, extra = {}) => defItem(id, Object.assign({ n, type: 'head', hat, def, lv, slots, price, bonus, tier: tierOf(lv), icon: { t: 'hat', hat } }, extra));
H('bandana', 'Bandana', 'bandana', 1, 1, 0, 80, {});
H('laco', 'Laço de Fita', 'laco', 1, 1, 0, 400, { sor: 1 });
H('chapeuPalha', 'Chapéu de Palha', 'palha', 2, 5, 0, 700, { vit: 1 });
H('tiaraFlores', 'Tiara de Flores', 'flores', 2, 1, 0, 0, { vit: 1, sor: 1 });
H('capuz', 'Capuz de Viajante', 'capuz', 3, 10, 1, 2200, { agi: 1, flee: 5 });
H('orelhasGato', 'Orelhas de Gato', 'gato', 2, 8, 0, 0, { agi: 2, sor: 1 });
H('orelhasRaposa', 'Orelhas de Raposa', 'raposa', 2, 12, 0, 0, { agi: 2, crit: 2 });
H('chapeuCogumelo', 'Chapéu Cogumelo', 'cogumelo', 3, 12, 1, 0, { vit: 2, int: 1 });
H('boina', 'Boina de Artista', 'boina', 2, 15, 1, 3800, { des: 2, int: 1 });
H('chapeuPontudo', 'Chapéu Pontudo', 'bruxo', 2, 15, 1, 4500, { int: 2 });
H('elmoFerro', 'Elmo de Ferro', 'elmo', 6, 20, 1, 5500, { vit: 1 });
H('coroaGotao', 'Coroa do Rei Gotão', 'coroa', 3, 10, 1, 0, { for: 1, agi: 1, vit: 1, int: 1, des: 1, sor: 1 });
H('coroaFolhas', 'Coroa de Folhas', 'folhas', 3, 20, 1, 0, { int: 2, hpRegenPct: 20 });
H('oculos', 'Óculos de Inventor', 'oculos', 3, 22, 1, 6500, { des: 3, hit: 5 });
H('chapeuPirata', 'Chapéu de Pirata', 'pirata', 4, 25, 1, 0, { for: 2, sor: 2 });
H('cartola', 'Cartola Elegante', 'cartola', 4, 28, 1, 9500, { sor: 3, zenyPct: 5 });
H('penacho', 'Penacho de Grifo', 'penacho', 4, 34, 1, 0, { agi: 3, des: 2 });
H('elmoAlado', 'Elmo Alado', 'alado', 9, 40, 1, 22000, { vit: 2, agi: 2 });
H('gorroLa', 'Gorro de Lã', 'gorro', 4, 45, 1, 0, { vit: 3 }, { resist: { agua: 10 } });
H('chifreUnicornio', 'Chifre de Unicórnio', 'unicornio', 5, 48, 1, 0, { int: 3, maxSpPct: 8 });
H('mascaraCaveira', 'Máscara de Caveira', 'caveira', 6, 52, 1, 0, { for: 3 }, { resist: { morto: 15 } });
H('chifresSombrios', 'Chifres Sombrios', 'chifres', 7, 60, 1, 0, { for: 3, int: 3 });
H('tiaraGelo', 'Tiara da Rainha', 'tiaraGelo', 6, 66, 1, 0, { int: 5, des: 2 });
H('aureola', 'Auréola', 'aureola', 6, 80, 1, 0, { int: 4, vit: 4 }, { resist: { sombrio: 15 } });
H('coroaSolar', 'Coroa Solar', 'coroaSolar', 9, 90, 1, 0, { for: 4, int: 4, des: 4, maxHpPct: 5 });
H('flordeSakura', 'Flor de Sakura', 'sakura', 2, 40, 1, 12000, { sor: 2, agi: 2 });
H('chapeuBardo', 'Chapéu de Trovador', 'bardo', 3, 30, 1, 11000, { des: 2, int: 2 });
H('faixaMonge', 'Faixa do Monge', 'faixa', 3, 30, 1, 9000, { for: 2, agi: 2 });
H('orelhasUrso', 'Orelhas de Urso', 'urso', 3, 22, 0, 0, { vit: 3, maxHp: 120 });
H('chifresCervo', 'Galhada do Cervo', 'cervo', 4, 16, 1, 0, { vit: 2, int: 2 });
H('mascaraKitsune', 'Máscara de Kitsune', 'kitsune', 5, 54, 1, 0, { agi: 3, sor: 3, crit: 4 });
H('chapeuCapitao', 'Tricórnio do Capitão', 'capitao', 6, 66, 1, 0, { for: 3, sor: 4, zenyPct: 8 });
H('coroaEstelar', 'Coroa Estelar', 'estelar', 10, 97, 1, 0, { for: 4, agi: 4, vit: 4, int: 4, des: 4, sor: 4 });
H('elmoDraconico', 'Elmo Dracônico', 'elmoDragao', 12, 82, 1, 0, { for: 5, vit: 3 });

// ---------- Acessórios ----------
const ACC_GEN = [['for', 'Anel da Força', '#d08b4a'], ['agi', 'Anel do Vento', '#7be38f'], ['vit', 'Broche Vital', '#ff6b8a'], ['int', 'Brinco de Pérola', '#f4f0ff'], ['des', 'Luva Precisa', '#9a6a3a'], ['sor', 'Pingente de Trevo', '#6cd66c']];
const ACC_TIERS = [['', 1, 1, 600], [' Polido', 3, 25, 9000], [' Ancestral', 5, 55, 0]];
for (const [st, n, c] of ACC_GEN) ACC_TIERS.forEach(([suf, v, lv, price], i) => defItem(`acc_${st}_${i}`, { n: n + suf, type: 'acc', def: 0, lv, slots: i ? 1 : 0, price, tier: tierOf(lv), bonus: { [st]: v }, icon: { t: 'ring', c } }));
const AC = (id, n, lv, slots, price, bonus, c, extra = {}) => defItem(id, Object.assign({ n, type: 'acc', def: 0, lv, slots, price, tier: tierOf(lv), bonus, icon: { t: 'ring', c } }, extra));
AC('rosarioCura', 'Rosário', 12, 1, 4200, { maxSpPct: 5, spRegenPct: 15 }, '#e0e0ff');
AC('aneisGemeos', 'Anel Duplo', 18, 1, 7000, { for: 1, agi: 1, des: 1 }, '#ffd04a');
AC('amuletoAmbar', 'Amuleto Âmbar', 34, 1, 0, { for: 2, agi: 2, vit: 2, int: 2, des: 2, sor: 2 }, '#ffb43b');
AC('coracaoDragao', 'Coração de Cristal', 60, 1, 0, { maxHpPct: 10, maxSpPct: 10, int: 3 }, '#9be6ff');
AC('olhoGrifo', 'Olho de Grifo', 56, 1, 0, { des: 5, range: 0.5, hit: 10 }, '#e8d0a0');
AC('presaHidra', 'Presa da Hidra', 46, 1, 0, { for: 4, poisonChance: 8 }, '#5ab84a');
AC('anelLeviata', 'Anel do Leviatã', 62, 1, 0, { vit: 4, maxHpPct: 8 }, '#3a8ad8', { resist: { agua: 15 } });
AC('lagrimaRainha', 'Lágrima Congelada', 70, 1, 0, { int: 5, castPct: 8 }, '#bff3ff');
AC('cinturaoTita', 'Cinturão do Titã', 88, 1, 0, { for: 6, vit: 6 }, '#ff6a2a');
AC('plumaFenix', 'Pluma da Fênix', 92, 1, 0, { agi: 5, int: 5, hpRegenPct: 40 }, '#ff8a3a');
AC('seloSerafim', 'Selo do Serafim', 99, 1, 0, { for: 5, agi: 5, vit: 5, int: 5, des: 5, sor: 5 }, '#ffffff');
AC('coroaInseto', 'Broche da Rainha Vespa', 36, 1, 0, { agi: 3, aspdPct: 5 }, '#ffd04a');
AC('olhoAbissal', 'Olho Abissal', 92, 1, 0, { int: 6, des: 4, matkPct: 5 }, '#4a2a8a');
AC('selagemJade', 'Selo de Jade', 78, 1, 0, { for: 4, agi: 4, hit: 10 }, '#5ad8a0');
AC('dentesKraken', 'Colar do Kraken', 66, 1, 0, { vit: 4, for: 3, hpRegenPct: 25 }, '#ff8a8a');
AC('chocalhoCogumelo', 'Esporo Dourado', 36, 1, 0, { vit: 3, int: 2, spRegenPct: 20 }, '#ffd04a');
AC('sininhoEspantalho', 'Sininho de Palha', 9, 1, 0, { sor: 2, dropPct: 5 }, '#e8c06a');
AC('anelTempestade', 'Anel da Tempestade', 62, 1, 0, { agi: 4, des: 4 }, '#ffe04a', { resist: { vento: 15 } });
AC('pedraEsqueleto', 'Osso do Rei', 45, 1, 0, { for: 3, vit: 3 }, '#f0ead8');

// ---------- Itens de domesticação (mascotes) ----------
const PETS = {
  coelhopa: { item: 'cenouraDourada', n: 'Cenoura Dourada', bonus: { agi: 2, flee: 5 }, d: '+2 AGI e +5 esquiva' },
  gotinha: { item: 'docinhoGelatina', n: 'Docinho de Gelatina', bonus: { maxHp: 60, hpRegenPct: 10 }, d: '+60 HP e +10% regeneração' },
  raposaBrasa: { item: 'ossoAssado', n: 'Osso Assado', bonus: { atk: 10, crit: 2 }, d: '+10 ATQ e +2% crítico' },
  coruja: { item: 'ratoPelucia', n: 'Rato de Pelúcia', bonus: { int: 2, hit: 6 }, d: '+2 INT e +6 precisão' },
  sapinho: { item: 'moscaCristal', n: 'Mosca de Cristal', bonus: { vit: 2, resist: { agua: 5 } }, d: '+2 VIT e 5% resistência a Água' },
  pinguim: { item: 'peixeGelado', n: 'Peixe Gelado', bonus: { vit: 3, maxHpPct: 3 }, d: '+3 VIT e +3% HP' },
  diabrete: { item: 'pimentaInfernal', n: 'Pimenta Infernal', bonus: { for: 3, matk: 20 }, d: '+3 FOR e +20 ATQ mágico' },
  querubim: { item: 'harpaMinuscula', n: 'Harpa Minúscula', bonus: { int: 4, spRegenPct: 25 }, d: '+4 INT e +25% regeneração de SP' },
  javali: { item: 'trufaSelvagem', n: 'Trufa Selvagem', bonus: { for: 2, def: 4 }, d: '+2 FOR e +4 DEF' },
  fogoFatuo: { item: 'lanternaVazia', n: 'Lanterna Vazia', bonus: { matkPct: 4, sor: 2 }, d: '+4% ATQ mágico e +2 SOR' },
  cervinho: { item: 'brotoDoce', n: 'Broto Doce', bonus: { vit: 2, hpRegenPct: 15 }, d: '+2 VIT e +15% regeneração de HP' },
  ursinho: { item: 'favoMel', n: 'Favo de Mel', bonus: { for: 3, maxHp: 100 }, d: '+3 FOR e +100 HP' },
  gatoSakura: { item: 'bolinhoSakura', n: 'Bolinho de Sakura', bonus: { agi: 3, sor: 3 }, d: '+3 AGI e +3 SOR' },
  macaquinho: { item: 'bananaDourada', n: 'Banana Dourada', bonus: { agi: 2, dropPct: 5 }, d: '+2 AGI e +5% de drop' },
  mimico: { item: 'moedaFalsa', n: 'Moeda Falsa', bonus: { zenyPct: 15, sor: 3 }, d: '+15% zeny e +3 SOR' },
  gatoLunar: { item: 'leiteLunar', n: 'Leite Lunar', bonus: { int: 4, matkPct: 5 }, d: '+4 INT e +5% ATQ mágico' },
};
for (const mob in PETS) { const pt = PETS[mob]; defItem(pt.item, { n: pt.n, type: 'use', price: 2500, tame: mob, icon: { t: 'food', c: '#ffd76b' }, d: `Use perto de um monstro desta espécie (enfraquecido) para tentar domesticá-lo. Mascote dá: ${pt.d}.` }); }

// ---------- Receitas do Ferreiro (forja) ----------
// arma/armadura de tier t: t+2 minérios do tier, + 2 do tier anterior, + zeny
function recipeFor(id) {
  const it = ITEMS[id]; if (!it || !it.gen || it.tier < 1) return null;
  const t = it.tier, need = [['ore' + t, 2 + Math.ceil(t / 2)]];
  if (t >= 1) need.push(['ore' + (t - 1), 2]);
  if (it.elem) need.push(['ore' + t, 2]);
  return { id, need: mergeNeed(need), zeny: Math.round((it.price || 1000) * 0.35) };
}
function mergeNeed(n) { const m = {}; for (const [id, q] of n) m[id] = (m[id] || 0) + q; return Object.entries(m); }
const RECIPES = Object.keys(ITEMS).map(recipeFor).filter(Boolean);
