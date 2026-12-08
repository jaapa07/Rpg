// ===== Monstros: famílias com variantes, chefes (MVP), essências (cartas) e drops automáticos =====
const MONSTERS = {};
const potionFor = (lv) => lv < 12 ? 'pocaoVermelha' : lv < 26 ? 'pocaoLaranja' : lv < 46 ? 'pocaoAmarela' : lv < 72 ? 'pocaoBranca' : 'pocaoDivina';
const GEN_BY_TIER = {};
for (const id in ITEMS) { const it = ITEMS[id]; if (it.gen && !it.elem) (GEN_BY_TIER[it.tier] = GEN_BY_TIER[it.tier] || []).push(id); }
const ELEM_GEN_BY_TIER = {};
for (const id in ITEMS) { const it = ITEMS[id]; if (it.gen && it.elem) (ELEM_GEN_BY_TIER[it.tier] = ELEM_GEN_BY_TIER[it.tier] || []).push(id); }
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// Gera o efeito da essência (carta) a partir do monstro
const CARD_SLOTS = ['weapon', 'armor', 'head', 'shield', 'garment', 'shoes', 'acc'];
const OPP_ELEM = { agua: 'fogo', fogo: 'terra', terra: 'vento', vento: 'agua', sombrio: 'sagrado', sagrado: 'sombrio', veneno: 'neutro', fantasma: 'fantasma', morto: 'sagrado', neutro: 'neutro' };
function genCard(o) {
  const h = strHash(o.id), lv = o.lv, B = o.boss ? 2 : 1, slot = o.cardSlot || CARD_SLOTS[h % CARD_SLOTS.length], v = (h >>> 4) % 4;
  const st = STATS[(h >>> 7) % 6], st2 = STATS[(h >>> 10) % 6], k = Math.max(1, Math.round(lv / 22));
  let fx;
  switch (slot) {
    case 'weapon': fx = v === 0 ? { race: { [o.race]: 15 + 5 * B } } : v === 1 ? { atk: Math.round((5 + lv * 0.5) * B) } : v === 2 ? { crit: 3 + Math.round(lv / 15) * B } : { elemDmg: { [o.elem === 'neutro' ? 'morto' : o.elem]: 15 + 5 * B } }; break;
    case 'armor': fx = v === 0 ? { maxHp: Math.round((40 + lv * 8) * B) } : v === 1 ? { resist: { [OPP_ELEM[o.elem] === 'neutro' ? o.elem : o.elem]: 20 + 5 * B } } : v === 2 ? { def: Math.round((2 + lv / 8) * B), vit: k } : { maxHpPct: 4 * B + Math.round(lv / 25) }; break;
    case 'head': fx = { [st]: k * B + 1, ...(v > 1 ? { [st2 === st ? 'hit' : st2]: st2 === st ? 5 * k : k } : {}) }; break;
    case 'shield': fx = v < 2 ? { raceRes: { [o.race]: 15 + 5 * B } } : { def: Math.round((3 + lv / 6) * B), mdef: k * 2 }; break;
    case 'garment': fx = v < 2 ? { resist: { [o.elem === 'neutro' ? 'vento' : o.elem]: 15 + 5 * B } } : { flee: (6 + Math.round(lv / 5)) * B }; break;
    case 'shoes': fx = v === 0 ? { maxHpPct: 3 * B + Math.round(lv / 30) } : v === 1 ? { agi: k * B, moveSpd: 4 } : v === 2 ? { maxSp: (20 + lv * 2) * B } : { hpRegenPct: 20 * B, spRegenPct: 10 * B }; break;
    default: fx = v < 2 ? { [st]: k + B, [st2 === st ? 'sor' : st2]: k } : { matk: Math.round((8 + lv * 0.6) * B), ...(v === 3 ? { castPct: 3 * B } : {}) };
  }
  if (o.boss) { fx.maxHpPct = (fx.maxHpPct || 0) + 5; if (slot === 'weapon') fx.atkPct = 5; }
  return { slot, fx };
}

function defMob(id, o) {
  o.id = id;
  const lv = o.lv, boss = !!o.boss;
  o.hp = Math.round((32 + Math.pow(lv, 1.58) * 6.4) * (o.hpMul || 1) * (boss ? 14 : 1));
  const a = (lv * 2.7 + 3) * (o.atkMul || 1) * (boss ? 1.6 : 1);
  o.atk = [Math.round(a * 0.8), Math.round(a * 1.15)];
  o.def = Math.round(lv * 1.1 * (o.defMul || 1));
  o.mdef = Math.round(lv * 0.9 * (o.mdefMul || 1));
  o.flee = Math.round(lv * 1.7 + 8);
  o.hit = Math.round(lv * 2 + 18);
  o.exp = Math.round((4 * Math.pow(lv, 1.62) + 5) * (o.expMul || 1) * (boss ? 30 : 1));
  o.jexp = Math.round(o.exp * 0.8);
  o.spd = o.spd || 2; o.range = o.range || 1.3; o.aspd = o.aspd || 1.4;
  o.scale = (o.size === 'P' ? 1.3 : o.size === 'M' ? 1.8 : 2.6) * (boss ? 1.5 : 1) * (o.scaleMul || 1);
  const h = strHash(id), tier = tierOf(lv);
  // essência
  const card = genCard(o);
  defItem('ess_' + id, { n: 'Essência: ' + o.n, type: 'essence', slot: card.slot, fx: card.fx, price: boss ? 5000 : 100 + lv * 8, icon: { t: 'essence', c: o.sprite.c }, mob: id });
  // drops
  const drops = [];
  const lootNames = o.loot || ['Fragmento', 'Resquício'];
  lootNames.slice(0, 2).forEach((name, i) => {
    const lid = 'loot_' + id + '_' + i;
    defItem(lid, { n: `${name} de ${o.n}`, type: 'etc', price: Math.round((lv * (i ? 7 : 3.5) + 6) * (boss ? 20 : 1)), icon: { t: 'loot', c: i === 0 ? o.sprite.c : (o.sprite.c2 || o.sprite.c), k: (h + i) % 5 }, d: 'Material de monstro. Pode ser vendido.' });
    drops.push([lid, boss ? 1 : i ? 0.22 : 0.6]);
  });
  drops.push([potionFor(lv), boss ? 1 : 0.07]);
  if (boss) drops.push([potionFor(lv), 0.8], ['oridecon', 1], ['ore' + tier, 1], ['ore' + tier, 0.7]);
  else { drops.push(['ore' + tier, 0.045]); if (lv > 15) drops.push(['oridecon', 0.02]); if (h % 3 === 0) drops.push(['pocaoAzul', 0.03]); }
  if (o.elem === 'veneno' || h % 5 === 0) drops.push(['ervaVerde', 0.08]);
  const gens = GEN_BY_TIER[tier] || [], egens = ELEM_GEN_BY_TIER[tier] || [];
  if (gens.length) { drops.push([gens[h % gens.length], boss ? 0.5 : 0.006]); drops.push([gens[(h >>> 5) % gens.length], boss ? 0.3 : 0.004]); }
  if (egens.length && (boss || h % 2 === 0)) drops.push([egens[(h >>> 3) % egens.length], boss ? 0.25 : 0.003]);
  for (const d of o.drops || []) drops.push(d);
  drops.push(['ess_' + id, boss ? 0.3 : 0.01]);
  o.drops = drops;
  MONSTERS[id] = o;
  return o;
}

// família: [modelo, raça, tamanho, opções base, materiais, variantes]
// variante: [id, nome, nível, elemento, cor, cor2, extras]
const FAMILIES = [
  ['blob', 'amorfo', 'P', { spd: 1.5 }, ['Gelatina', 'Núcleo Viscoso'], [
    ['gotinha', 'Gotinha', 1, 'agua', '#79cfff', '#d4f3ff'], ['gotaMel', 'Gota de Mel', 6, 'terra', '#ffc84a', '#fff0b0'], ['gotaVeneno', 'Gota Tóxica', 30, 'veneno', '#a0e04a', '#e8ffb0', { aggro: true }],
    ['gotaMagma', 'Gota de Magma', 64, 'fogo', '#ff6a2a', '#ffd04a', { aggro: true }], ['gotaSombria', 'Gota Sombria', 74, 'sombrio', '#6a4aa8', '#c8a8ff', { aggro: true }], ['gotaCelestial', 'Gota Celestial', 86, 'sagrado', '#fff4b0', '#ffffff'],
    ['gotaSal', 'Gota Salina', 38, 'agua', '#f4f4ff', '#c8d8e8'], ['gotaLunar', 'Gota Lunar', 84, 'sagrado', '#c8d8ff', '#ffffff'], ['gotaEstelar', 'Gota Estelar', 95, 'fantasma', '#4a3a8a', '#ffd0ff', { aggro: true }]]],
  ['sprout', 'planta', 'P', { spd: 1.2 }, ['Folha Macia', 'Semente'], [
    ['brotinho', 'Brotinho', 3, 'terra', '#7fd46a', '#ffd2e6', { drops: [['tiaraFlores', 0.01]] }], ['brotoEspinho', 'Broto Espinhento', 15, 'terra', '#4ab84a', '#ff6a8a', { aggro: true }],
    ['brotoLodo', 'Broto do Lodo', 34, 'veneno', '#6a8a3a', '#c8a8ff'], ['flordeGelo', 'Flor de Gelo', 58, 'agua', '#bfe8ff', '#ffffff'], ['flordeCeu', 'Flor do Céu', 82, 'sagrado', '#ffe0f0', '#ffd04a'],
    ['brotoPomar', 'Broto do Pomar', 2, 'terra', '#9ad85a', '#ff8a8a'], ['brotoSakura', 'Broto de Sakura', 45, 'vento', '#ffb3d0', '#ffffff']]],
  ['bunny', 'fera', 'P', { spd: 2.4 }, ['Pelo Fofo', 'Pata da Sorte'], [
    ['coelhopa', 'Coelhopa', 5, 'neutro', '#f6efe6', '#ffb3c6', { drops: [['laco', 0.01]] }], ['coelhoDourado', 'Coelho Dourado', 12, 'neutro', '#ffd84a', '#fff0b0', { expMul: 1.5 }],
    ['lebreNeve', 'Lebre da Neve', 56, 'agua', '#ffffff', '#9be6ff'], ['coelhoLunar', 'Coelho Lunar', 84, 'sagrado', '#e8e0ff', '#b8a8ff'], ['coelhoPomar', 'Coelho do Pomar', 3, 'neutro', '#f0d8b0', '#ff8a8a']]],
  ['bug', 'inseto', 'P', { spd: 2 }, ['Casco Pintado', 'Antena'], [
    ['joaninha', 'Joaninha Gigante', 7, 'vento', '#e84a4a', '#2a2a2a'], ['besouroChifre', 'Besouro-Chifre', 18, 'terra', '#4a6a3a', '#2a2a2a', { aggro: true, defMul: 1.4 }],
    ['escaravelho', 'Escaravelho Âmbar', 38, 'terra', '#e8a22a', '#5a3a1a', { scarab: true, defMul: 1.5 }], ['besouroRubi', 'Besouro Rubi', 68, 'fogo', '#d83a5a', '#3a1a1a', { scarab: true, aggro: true }]]],
  ['mushroom', 'planta', 'P', { spd: 1.7 }, ['Esporo Brilhante', 'Chapéu de Fungo'], [
    ['cogumelo', 'Cogumelo Saltitante', 9, 'terra', '#e0563f', '#fff3dc', { drops: [['mel', 0.03], ['chapeuCogumelo', 0.008]] }], ['cogumeloAzul', 'Cogumelo Azul', 20, 'agua', '#4a8ad8', '#e0f0ff'],
    ['cogumeloVenenoso', 'Cogumelo Venenoso', 35, 'veneno', '#9a4ad8', '#e0c8ff', { aggro: true }], ['cogumeloBrasa', 'Cogumelo Brasa', 70, 'fogo', '#ff5a2a', '#ffd04a', { aggro: true }],
    ['cogumeloLumino', 'Cogumelo Luminoso', 22, 'terra', '#5ad8c8', '#e0fff8'], ['cogumeloGigante', 'Cogumelo Gigante', 36, 'terra', '#c84a8a', '#fff0e0', { size: 'M', hpMul: 1.6, aggro: true }]]],
  ['beast', 'fera', 'P', { aggro: true, spd: 2.8, tail: 'fox' }, ['Cauda Quente', 'Pelo Brilhante'], [
    ['raposaBrasa', 'Raposa Brasa', 12, 'fogo', '#ff8a3a', '#fff0dc', { drops: [['orelhasRaposa', 0.012]] }], ['raposaOutono', 'Raposa Outonal', 19, 'terra', '#c8602a', '#ffe0b0'],
    ['raposaNeve', 'Raposa da Neve', 58, 'agua', '#f4f8ff', '#9ab8d8'], ['raposaCelestial', 'Raposa Celestial', 84, 'sagrado', '#fff0c0', '#ffd04a'], ['raposaSakura', 'Raposa de Sakura', 48, 'vento', '#ffd0e4', '#ffffff']]],
  ['beast', 'fera', 'M', { aggro: true, spd: 3, tail: 'wolf' }, ['Presa', 'Pelagem'], [
    ['loboCinza', 'Lobo Cinzento', 17, 'neutro', '#8a8a8a', '#d8d8d8', { drops: [['presaLobo', 0.004]] }], ['loboEstepe', 'Lobo da Estepe', 42, 'vento', '#b89a6a', '#f0e0c0'],
    ['loboGelido', 'Lobo Gélido', 62, 'agua', '#cfe6f6', '#6a8aa8'], ['loboSombrio', 'Lobo Sombrio', 76, 'sombrio', '#3a2a4a', '#ff4a6a'], ['loboLunar', 'Lobo Lunar', 84, 'sagrado', '#c8d0f0', '#5a6aa8'], ['loboFiorde', 'Lobo do Fiorde', 90, 'agua', '#a8c8e0', '#3a5a8a']]],
  ['bird', 'fera', 'P', { fly: true, spd: 2.2 }, ['Pena Macia', 'Bico'], [
    ['coruja', 'Coruja Noturna', 14, 'vento', '#8a6a4a', '#e8d5b0', { drops: [['asaVento', 0.1]] }], ['gaivota', 'Gaivota Ladra', 18, 'vento', '#f4f4f4', '#ffb84a', { gull: true, aggro: true, spd: 3, drops: [['chapeuPirata', 0.005]] }],
    ['papagaio', 'Papagaio Tagarela', 27, 'vento', '#3ac84a', '#ff4a3a'], ['harpia', 'Harpia da Estepe', 46, 'vento', '#c8a07a', '#fff0d0', { aggro: true, drops: [['penacho', 0.006]] }],
    ['corvoSombrio', 'Corvo Agourento', 70, 'sombrio', '#2a2a3a', '#8a5aff', { aggro: true }], ['garcaMangue', 'Garça do Mangue', 16, 'agua', '#f4f4f4', '#ffb84a'], ['albatroz', 'Albatroz', 30, 'vento', '#ffffff', '#5a6a8a'],
    ['corvoTrovao', 'Corvo do Trovão', 56, 'vento', '#2a2a4a', '#ffe04a', { aggro: true }], ['corujaLunar', 'Coruja Lunar', 82, 'sagrado', '#d8d8f0', '#8fe8ff']]],
  ['bat', 'fera', 'P', { fly: true, aggro: true, spd: 3 }, ['Asa Translúcida', 'Presinha'], [
    ['morcego', 'Morcego da Mina', 22, 'vento', '#5a4a6a', '#c8a8d8'], ['morcegoCristal', 'Morcego Cristal', 44, 'vento', '#5a6aa8', '#9be6ff'],
    ['morcegoVampiro', 'Morcego Vampiro', 58, 'sombrio', '#6a1a2a', '#ff4a4a'], ['morcegoMagma', 'Morcego de Magma', 78, 'fogo', '#3a2a2a', '#ff8a2a']]],
  ['stump', 'planta', 'M', { spd: 1.4, hpMul: 1.4 }, ['Madeira Antiga', 'Seiva'], [
    ['tocoVivo', 'Toco Vivo', 16, 'terra', '#8a5a32', '#6cbf4a', { aggro: true }], ['tocoOutonal', 'Toco Outonal', 22, 'terra', '#8a4a2a', '#ff9a3a'],
    ['tocoPodre', 'Toco Apodrecido', 38, 'veneno', '#4a3a2a', '#8ab84a', { aggro: true }], ['arvoreGelo', 'Árvore Congelada', 60, 'agua', '#6a7a8a', '#e0f4ff'], ['tocoPetrificado', 'Toco Petrificado', 68, 'terra', '#9a9a9a', '#c8c8c8', { aggro: true, defMul: 2 }]]],
  ['crab', 'peixe', 'P', { spd: 1.6, defMul: 1.8 }, ['Pinça Afiada', 'Carapaça'], [
    ['caranguejo', 'Caranguejo Coral', 16, 'agua', '#ff6a5a', '#ffd2c8'], ['caranguejoRecife', 'Caranguejo do Recife', 30, 'agua', '#ff9a4a', '#fff0c0'],
    ['caranguejoRei', 'Caranguejo Ermitão', 52, 'agua', '#c83a2a', '#e8d0a0', { size: 'M', hpMul: 1.5 }], ['caranguejoSal', 'Caranguejo de Sal', 40, 'agua', '#f0e8e0', '#c8c0b8']]],
  ['jelly', 'peixe', 'P', { spd: 1.4, fly: true }, ['Tentáculo Gelatinoso', 'Bolha'], [
    ['medusinha', 'Medusinha', 19, 'agua', '#d59bff', '#ffe0ff'], ['medusaEletrica', 'Medusa Elétrica', 33, 'vento', '#ffe04a', '#fff8c0', { aggro: true }],
    ['medusaAbissal', 'Medusa Abissal', 55, 'sombrio', '#4a2a8a', '#c8a8ff', { aggro: true, caster: 'sombrio', range: 6 }], ['aguaVivaAbissal', 'Água-viva Abissal', 62, 'sombrio', '#6a3aa8', '#ff8ad8', { aggro: true, caster: 'sombrio', range: 6 }]]],
  ['turtle', 'peixe', 'M', { spd: 1.0, hpMul: 1.6, defMul: 2.5 }, ['Casco Rochoso', 'Escama'], [
    ['tartaruga', 'Tartaruga Pedra', 24, 'terra', '#6fae5a', '#a89070', { drops: [['escudoTartaruga', 0.006]] }], ['tartarugaRecife', 'Tartaruga do Recife', 36, 'agua', '#4ab8a8', '#e8d0a0'],
    ['tartarugaLava', 'Tartaruga de Lava', 72, 'fogo', '#6a3a2a', '#ff6a2a', { aggro: true }], ['tartarugaGigante', 'Tartaruga Gigante', 28, 'agua', '#4a9a7a', '#d8c090', { size: 'G', hpMul: 2 }]]],
  ['lizard', 'fera', 'P', { aggro: true, spd: 2.4 }, ['Escama', 'Cauda'], [
    ['lagartoVerde', 'Lagarto Verde', 26, 'terra', '#6ac84a', '#f0e0a0'], ['salamandra', 'Salamandra', 37, 'fogo', '#ff5a2a', '#ffd34a'],
    ['lagartoAreia', 'Lagarto das Areias', 44, 'terra', '#d8b06a', '#8a5a3a'], ['salamandraLava', 'Salamandra de Lava', 72, 'fogo', '#ff3a1a', '#ffd04a'], ['basilisco', 'Basilisco', 72, 'terra', '#6a7a4a', '#ffd04a', { size: 'M', hpMul: 1.4, status: 'lento' }]]],
  ['mummy', 'morto', 'M', { aggro: true, spd: 1.3, hpMul: 1.3 }, ['Faixa Antiga', 'Amuleto Partido'], [
    ['mumia', 'Múmia Errante', 50, 'morto', '#e8dcc0', '#5a4a3a'], ['mumiaReal', 'Múmia Real', 62, 'morto', '#f0e0b0', '#3a5ad6', { hpMul: 1.6 }], ['mumiaAnci', 'Múmia Anciã', 68, 'morto', '#c8b890', '#8a2a2a', { caster: 'sombrio', range: 6 }]]],
  ['ghost', 'morto', 'M', { aggro: true, fly: true, spd: 1.8, caster: 'sombrio', range: 6 }, ['Chama Fria', 'Ectoplasma'], [
    ['espiritoPantano', 'Espírito do Pântano', 38, 'fantasma', '#8ac8a0', '#c8ffa0', { caster: 'veneno' }], ['fantasmaLanterna', 'Fantasma Lanterna', 46, 'fantasma', '#cfe0ff', '#ffd76b'],
    ['almaPenada', 'Alma Penada', 62, 'fantasma', '#c8d8ff', '#8a8aff'], ['espiritoNevasca', 'Espírito da Nevasca', 66, 'vento', '#bff3ff', '#ffffff', { snow: true, caster: 'agua', race: 'elemental' }]]],
  ['golem', 'elemental', 'G', { spd: 1.1, hpMul: 1.8, defMul: 2, atkMul: 1.3 }, ['Pedra Viva', 'Núcleo'], [
    ['golemPedra', 'Golem de Pedra', 32, 'terra', '#9a8a7a', '#ffd04a'], ['golemQuartzo', 'Golem de Quartzo', 48, 'terra', '#b8b0c8', '#ff9ad6'],
    ['golemGelo', 'Golem de Gelo', 70, 'agua', '#bfe8ff', '#5ab8ff'], ['golemMagma', 'Golem de Magma', 78, 'fogo', '#4a3a3a', '#ff6a2a'], ['golemDourado', 'Golem Dourado', 90, 'sagrado', '#ffd84a', '#ffffff'], ['golemSal', 'Golem de Sal', 42, 'agua', '#f0f0f8', '#8fe8ff'], ['golemPetrificado', 'Golem Petrificado', 70, 'terra', '#8a8a8a', '#a8d8a0']]],
  ['crystal', 'elemental', 'M', { spd: 1.6, range: 6, caster: 'agua' }, ['Fragmento Cristalino', 'Prisma'], [
    ['cristalino', 'Cristalino', 52, 'agua', '#7fe0ff', '#e0fbff'], ['cristalRubro', 'Cristal Rubro', 56, 'fogo', '#ff5a7a', '#ffd0e0', { caster: 'fogo' }],
    ['cristalSombrio', 'Cristal Sombrio', 80, 'sombrio', '#6a4aa8', '#e0c8ff', { caster: 'sombrio' }], ['cristalEstelar', 'Cristal Estelar', 97, 'sagrado', '#ffe0ff', '#ffffff', { caster: 'sagrado', aggro: true }]]],
  ['yeti', 'fera', 'G', { spd: 1.5, hpMul: 1.6, atkMul: 1.2 }, ['Pelo Nevado', 'Garra'], [
    ['yetinho', 'Yetinho', 64, 'agua', '#f4f8ff', '#8ac4f0', { drops: [['gorroLa', 0.008]] }], ['yetiAncestral', 'Yeti Ancestral', 74, 'agua', '#e0e8ff', '#5a7ad6', { aggro: true }], ['yetiFiorde', 'Yeti do Fiorde', 92, 'agua', '#e8f0ff', '#3a5ad6', { aggro: true }]]],
  ['knight', 'morto', 'M', { aggro: true, spd: 1.9, hpMul: 1.4, atkMul: 1.25, defMul: 1.8 }, ['Placa Partida', 'Elmo Rachado'], [
    ['cavaleiroOssos', 'Cavaleiro de Ossos', 60, 'morto', '#d8d0b8', '#8a2a2a'], ['cavaleiroGelo', 'Cavaleiro de Gelo', 68, 'agua', '#9ad8ff', '#e0fbff'],
    ['cavaleiroSombrio', 'Cavaleiro Sombrio', 78, 'sombrio', '#5a4a7a', '#b07cff', { dark: true }], ['cavaleiroCeleste', 'Cavaleiro Celeste', 92, 'sagrado', '#f0f0ff', '#ffd04a', { race: 'anjo' }]]],
  ['imp', 'demonio', 'P', { aggro: true, fly: true, spd: 2.8 }, ['Chifre Pequeno', 'Rabo Pontudo'], [
    ['diabrete', 'Diabrete', 72, 'sombrio', '#d84a6a', '#3a1a2a'], ['diabreteFogo', 'Diabrete Ígneo', 76, 'fogo', '#ff5a2a', '#3a1a1a', { caster: 'fogo', range: 5 }]]],
  ['gargoyle', 'demonio', 'M', { aggro: true, fly: true, spd: 2.2, defMul: 2 }, ['Pedra Viva', 'Asa de Pedra'], [
    ['gargula', 'Gárgula', 76, 'terra', '#8a8a9a', '#ff5a5a'], ['gargulaObsidiana', 'Gárgula de Obsidiana', 88, 'sombrio', '#2a2a3a', '#ff4aff'], ['gargulaJade', 'Gárgula de Jade', 68, 'terra', '#5aa880', '#ffd04a']]],
  ['scorpion', 'inseto', 'P', { aggro: true, spd: 2.2, atkMul: 1.2 }, ['Ferrão', 'Garra Quitinosa'], [
    ['escorpiaoAreia', 'Escorpião da Areia', 40, 'terra', '#d8b06a', '#8a6a3a'], ['escorpiaoRubro', 'Escorpião Rubro', 46, 'fogo', '#d8342a', '#ffb05a'], ['escorpiaoNegro', 'Escorpião Negro', 70, 'veneno', '#2a2a2a', '#b04ad8']]],
  ['spider', 'inseto', 'P', { aggro: true, spd: 2.4 }, ['Teia', 'Quelícera'], [
    ['aranhaBosque', 'Aranha do Bosque', 15, 'terra', '#5a4a3a', '#ff6a3a'], ['aranhaSelva', 'Aranha da Selva', 28, 'veneno', '#3a8a3a', '#ffd04a'],
    ['aranhaCaverna', 'Aranha Cristalina', 45, 'terra', '#4a4a6a', '#9be6ff'], ['viuvaSombria', 'Viúva Sombria', 68, 'veneno', '#1a1a2a', '#ff2a4a', { size: 'M' }], ['aranhaCristal', 'Aranha de Cristal', 86, 'agua', '#8fe8ff', '#ffffff']]],
  ['skeleton', 'morto', 'M', { aggro: true, spd: 1.8 }, ['Osso', 'Crânio'], [
    ['esqueleto', 'Esqueleto', 25, 'morto', '#f0ead8', '#8a8a8a'], ['esqueletoMineiro', 'Esqueleto Mineiro', 32, 'morto', '#e8dcc0', '#ffd04a', { pick: true }],
    ['esqueletoArqueiro', 'Esqueleto Arqueiro', 54, 'morto', '#e0d8c8', '#6a4a2a', { caster: 'neutro', range: 6, bow: true }], ['esqueletoSoldado', 'Esqueleto Soldado', 62, 'morto', '#d8d0c0', '#5a6a8a', { shield: true, defMul: 1.6 }],
    ['esqueletoMago', 'Esqueleto Feiticeiro', 66, 'morto', '#d0c8e0', '#8a4ad8', { caster: 'sombrio', range: 6, hat: true }]]],
  ['frog', 'peixe', 'P', { spd: 1.8 }, ['Pele Úmida', 'Língua Pegajosa'], [
    ['sapinho', 'Sapinho', 11, 'agua', '#6ac84a', '#f0f8a0'], ['sapoVenenoso', 'Sapo Venenoso', 34, 'veneno', '#b04ad8', '#ffd04a', { aggro: true }], ['sapoTouro', 'Sapo-Touro', 42, 'agua', '#4a7a3a', '#e0e8a0', { size: 'M', hpMul: 1.3 }], ['raMangue', 'Rã do Mangue', 14, 'agua', '#4a8a5a', '#d8e8a0']]],
  ['snake', 'fera', 'P', { aggro: true, spd: 2.1 }, ['Pele de Cobra', 'Presa Venenosa'], [
    ['cobraVerde', 'Cobra Verde', 20, 'veneno', '#5ab84a', '#f0e0a0'], ['cobraAreia', 'Cobra da Areia', 38, 'terra', '#d8b06a', '#8a5a3a'],
    ['naja', 'Naja Real', 48, 'veneno', '#3a3a3a', '#ffd04a'], ['serpenteMarinha', 'Serpente Marinha', 54, 'agua', '#3a8ad8', '#bfe8ff', { size: 'M' }], ['cobraMangue', 'Cobra do Mangue', 18, 'veneno', '#4a6a3a', '#c8c870'], ['serpenteJade', 'Serpente de Jade', 64, 'vento', '#3ac88a', '#e0fff0', { size: 'M' }]]],
  ['bee', 'inseto', 'P', { fly: true, spd: 2.6 }, ['Ferrão', 'Favo'], [
    ['zangao', 'Zangão', 10, 'vento', '#ffd04a', '#2a2a2a', { drops: [['mel', 0.06]] }], ['vespaSelva', 'Vespa da Selva', 28, 'veneno', '#ff8a2a', '#2a2a2a', { aggro: true }], ['vespaReal', 'Vespa Guardiã', 55, 'vento', '#ffe04a', '#6a3a8a', { aggro: true }], ['abelhaSakura', 'Abelha de Sakura', 44, 'vento', '#ffb3d0', '#3a2a2a']]],
  ['boar', 'fera', 'M', { spd: 2.4 }, ['Couro Grosso', 'Presa de Javali'], [
    ['javali', 'Javali', 8, 'terra', '#8a5a3a', '#f0e0c0'], ['javaliEspinho', 'Javali Espinhento', 24, 'terra', '#6a4a3a', '#e8d0a0', { aggro: true }], ['javaliFerro', 'Javali de Ferro', 50, 'terra', '#6a6a7a', '#d0d8e0', { aggro: true, defMul: 2 }]]],
  ['goblin', 'humano', 'P', { aggro: true, spd: 2.2 }, ['Trapo Goblin', 'Bugiganga'], [
    ['goblin', 'Goblin', 10, 'neutro', '#6ab84a', '#8a5a3a'], ['goblinLanceiro', 'Goblin Lanceiro', 14, 'vento', '#5aa84a', '#a8b4c0', { spear: true }], ['goblinXama', 'Goblin Xamã', 18, 'fogo', '#7ac85a', '#c83a4a', { caster: 'fogo', range: 5, hat: true }],
    ['orc', 'Orc Saqueador', 40, 'terra', '#5a8a3a', '#6a4a2a', { size: 'M', hpMul: 1.3 }], ['orcGuerreiro', 'Orc Guerreiro', 56, 'terra', '#4a7a3a', '#a8b4c0', { size: 'M', hpMul: 1.5, atkMul: 1.2 }]]],
  ['wisp', 'elemental', 'P', { fly: true, spd: 1.8, caster: 'fantasma', range: 6 }, ['Brasa Etérea', 'Luz Engarrafada'], [
    ['fogoFatuo', 'Fogo-Fátuo', 32, 'fantasma', '#8affd0', '#ffffff', { aggro: false }], ['fatuoChama', 'Fátuo Flamejante', 72, 'fogo', '#ff8a2a', '#ffe0a0', { caster: 'fogo', aggro: true }], ['fatuoAstral', 'Fátuo Astral', 88, 'sagrado', '#ffe0ff', '#ffffff', { caster: 'sagrado', aggro: true }]]],
  ['penguin', 'fera', 'P', { spd: 1.6 }, ['Pena Gelada', 'Peixinho'], [
    ['pinguim', 'Pinguim', 52, 'agua', '#2a2a3a', '#ffffff'], ['pinguimImperador', 'Pinguim Imperador', 60, 'agua', '#2a3a5a', '#ffd04a', { size: 'M', aggro: true }], ['pinguimFiorde', 'Pinguim Guerreiro', 86, 'agua', '#3a4a6a', '#bff3ff', { aggro: true }]]],
  ['worm', 'inseto', 'M', { spd: 1.3, hpMul: 1.5 }, ['Muco', 'Anel Quitinoso'], [
    ['minhocao', 'Minhocão', 21, 'terra', '#d88a8a', '#f0c0a0'], ['vermeAreia', 'Verme da Areia', 44, 'terra', '#e8c07a', '#8a5a3a', { aggro: true, size: 'G' }], ['vermeLava', 'Verme de Lava', 74, 'fogo', '#ff5a2a', '#ffd04a', { aggro: true, size: 'G' }], ['vermeSal', 'Verme de Sal', 40, 'terra', '#f0e8e0', '#c8b8a8', { aggro: true, size: 'G' }]]],
  ['angel', 'anjo', 'M', { fly: true, spd: 2 }, ['Pena Alva', 'Halo Partido'], [
    ['querubim', 'Querubim', 86, 'sagrado', '#fff0f0', '#ffd04a', { size: 'P' }], ['arcanjo', 'Arcanjo', 94, 'sagrado', '#ffffff', '#8fe8ff', { aggro: true, caster: 'sagrado', range: 6 }],
    ['anjoCaido', 'Anjo Caído', 96, 'sombrio', '#3a2a4a', '#ff4a8a', { aggro: true, race: 'demonio' }], ['anjoEstelar', 'Anjo Estelar', 98, 'sagrado', '#e0e0ff', '#c8a8ff', { aggro: true, caster: 'sagrado', range: 6 }]]],
  ['dragon', 'dragao', 'M', { aggro: true, spd: 2, breath: true }, ['Escama', 'Garra de Dragão'], [
    ['serpeVerde', 'Serpe Verde', 62, 'vento', '#6a9a5a', '#f0e0a0', { range: 2 }], ['serpeFogo', 'Serpe de Fogo', 80, 'fogo', '#c83a2a', '#ffb43b', { range: 2, size: 'G', scaleMul: 0.8 }], ['serpeTempestade', 'Serpe da Tempestade', 60, 'vento', '#4a6aa8', '#ffe04a', { range: 2 }], ['serpeJade', 'Serpe de Jade', 74, 'vento', '#3ac88a', '#ffd04a', { range: 2 }]]],
  ['octopus', 'peixe', 'M', { spd: 1.5, range: 2 }, ['Tinta', 'Ventosa'], [['polvinho', 'Polvinho', 38, 'agua', '#ff8a8a', '#ffd0d0', { scaleMul: 0.8 }]]],
  ['deer', 'fera', 'M', { spd: 2.6 }, ['Galhada', 'Pelo Malhado'], [
    ['cervinho', 'Cervinho', 9, 'terra', '#c8905a', '#fff0d8'], ['cervoMusgo', 'Cervo Musgoso', 14, 'terra', '#8a6a3a', '#8ac84a', { glow: '#8ac84a' }], ['cervoLunar', 'Cervo Lunar', 80, 'sagrado', '#d8e0ff', '#8fe8ff', { glow: '#8fe8ff' }]]],
  ['bear', 'fera', 'M', { spd: 2, hpMul: 1.4, atkMul: 1.1 }, ['Pelo Grosso', 'Garra de Urso'], [
    ['ursinho', 'Ursinho do Mel', 12, 'terra', '#a8703a', '#f0d0a0', { pot: true, drops: [['mel', 0.08], ['orelhasUrso', 0.004]] }], ['ursoPardo', 'Urso Pardo', 28, 'terra', '#7a4a2a', '#d8a878', { angry: true, aggro: true }],
    ['ursoPolar', 'Urso Polar', 88, 'agua', '#f4f8ff', '#c8d8e8', { angry: true, aggro: true, size: 'G' }]]],
  ['fish', 'peixe', 'P', { spd: 2.2 }, ['Escama Brilhante', 'Barbatana'], [
    ['peixeSaltador', 'Peixe Saltador', 24, 'agua', '#5ab8ff', '#e0f4ff'], ['piranha', 'Piranha', 20, 'agua', '#c83a4a', '#ffd0a0', { teeth: true, aggro: true }],
    ['tubarao', 'Tubarão-Martelo', 52, 'agua', '#6a8aa8', '#e8f0f8', { teeth: true, fin: true, aggro: true, size: 'M', hpMul: 1.3 }], ['peixeAbissal', 'Peixe-Lanterna', 60, 'sombrio', '#2a2a4a', '#6a5aa8', { lure: '#8affd0', teeth: true, aggro: true }]]],
  ['monkey', 'fera', 'P', { spd: 2.8 }, ['Pelo de Macaco', 'Casca de Banana'], [
    ['macaquinho', 'Macaquinho', 22, 'neutro', '#a8703a', '#f0d0a0', { banana: true }], ['macacoLadrao', 'Macaco Ladrão', 27, 'vento', '#6a4a3a', '#e8c8a0', { aggro: true, angry: true }],
    ['gorilaJade', 'Gorila de Jade', 66, 'terra', '#4a6a5a', '#a8d8b8', { big: true, angry: true, aggro: true, size: 'G', hpMul: 1.6, atkMul: 1.2 }]]],
  ['flytrap', 'planta', 'M', { aggro: true, spd: 1.2, range: 1.8 }, ['Folha Serrilhada', 'Néctar'], [
    ['plantaCarnivora', 'Planta Carnívora', 26, 'terra', '#5ab84a', '#ff6a8a'], ['dioneia', 'Dioneia Real', 50, 'veneno', '#8a4ad8', '#ffd04a'], ['rosaVampira', 'Rosa Vampira', 86, 'sombrio', '#a8203a', '#ffd0e0']]],
  ['snail', 'amorfo', 'P', { spd: 0.9, defMul: 2.2, hpMul: 1.2 }, ['Concha Espiral', 'Gosma'], [
    ['caracol', 'Caracolino', 4, 'terra', '#e8a04a', '#c8e8a0'], ['caracolMusgo', 'Caracol Musgoso', 34, 'terra', '#6a8a3a', '#d8e0a0'], ['caracolSal', 'Caracol de Sal', 38, 'agua', '#f0f0f8', '#c8d0e0'],
    ['caracolCristal', 'Caracol Cristalino', 84, 'agua', '#8fe8ff', '#e0fbff', { crystal: true }]]],
  ['eye', 'demonio', 'M', { fly: true, aggro: true, spd: 1.6, caster: 'sombrio', range: 6 }, ['Lente Ocular', 'Tentáculo'], [
    ['olhoVigia', 'Olho Vigia', 68, 'terra', '#8a6a5a', '#ffd04a', { caster: 'terra' }], ['olhoAbissal', 'Olho Abissal', 90, 'sombrio', '#3a1a4a', '#ff4a8a'], ['olhoEstelar', 'Olho Estelar', 96, 'fantasma', '#2a2a6a', '#c8a8ff', { caster: 'fantasma' }]]],
  ['scarecrow', 'planta', 'M', { spd: 1.6 }, ['Palha', 'Retalho'], [
    ['espantalho', 'Espantalho', 6, 'neutro', '#a85a3a', '#5a8ad8', { aggro: false }], ['bonecoAmaldicoado', 'Boneco Amaldiçoado', 58, 'sombrio', '#4a3a5a', '#8a5aff', { dark: true, aggro: true, race: 'demonio' }]]],
  ['elemental', 'elemental', 'M', { spd: 1.8, aggro: true, range: 5 }, ['Essência Elemental', 'Núcleo Instável'], [
    ['elementalAgua', 'Ondina', 30, 'agua', '#5ab8ff', '#e0fbff', { caster: 'agua' }], ['elementalVento', 'Sílfide', 54, 'vento', '#8affb0', '#ffffff', { caster: 'vento' }],
    ['elementalTerra', 'Gnomo de Rocha', 72, 'terra', '#a8784a', '#ffd04a', { caster: 'terra' }], ['elementalGelo', 'Espírito Boreal', 90, 'agua', '#bff3ff', '#ffffff', { caster: 'agua' }]]],
  ['mimic', 'demonio', 'P', { aggro: true, spd: 2.2, expMul: 2, atkMul: 1.2 }, ['Dente de Baú', 'Fechadura'], [
    ['mimico', 'Baú Mímico', 50, 'neutro', '#a8703a', '#ffd04a', { drops: [['oridecon', 0.2], ['pergaminhoProtecao', 0.01]] }], ['mimicoDourado', 'Baú Dourado', 66, 'sagrado', '#ffd04a', '#ffffff', { expMul: 2.5, drops: [['oridecon', 0.3], ['pergaminhoProtecao', 0.02]] }]]],
  ['cat', 'fera', 'P', { spd: 2.6 }, ['Bigode', 'Pelo Sedoso'], [
    ['gatoSakura', 'Gato de Sakura', 46, 'vento', '#fff0f4', '#ffb3d0', { flower: true }], ['gatoLunar', 'Gato Lunar', 82, 'sagrado', '#d8e0ff', '#8a8aff', { glow: '#8fe8ff' }]]],
  ['pirate', 'morto', 'M', { aggro: true, spd: 1.9, atkMul: 1.15 }, ['Moeda Enferrujada', 'Lenço Rasgado'], [
    ['marujoAfogado', 'Marujo Afogado', 50, 'agua', '#8ab8a8', '#5a7aa8'], ['esqueletoPirata', 'Esqueleto Pirata', 54, 'morto', '#f0ead8', '#c83a3a', { drops: [['chapeuPirata', 0.005]] }],
    ['pirataFantasma', 'Pirata Fantasma', 64, 'fantasma', '#c8f0e8', '#3a5a6a', { ghost: true, caster: 'fantasma', range: 5 }]]],
  ['giant', 'humano', 'G', { aggro: true, spd: 1.4, hpMul: 2, atkMul: 1.3, defMul: 1.4 }, ['Unha Gigante', 'Tecido Rústico'], [
    ['ogro', 'Ogro', 76, 'terra', '#8a9a5a', '#8a5a3a', { club: true }], ['gigantePedra', 'Gigante de Pedra', 80, 'terra', '#9a9aa8', '#6a6a7a', { horn: true }],
    ['ciclope', 'Ciclope', 84, 'neutro', '#c8a07a', '#6a4a3a', { cyclops: true, club: true }], ['ogroXama', 'Ogro Xamã', 86, 'fogo', '#6a8a4a', '#c83a4a', { caster: 'fogo', range: 6, horn: true }]]],
  ['moth', 'inseto', 'P', { fly: true, spd: 2 }, ['Pó de Asa', 'Casulo'], [
    ['mariposa', 'Mariposa', 8, 'vento', '#e8d8b0', '#a8703a'], ['mariposaEsporo', 'Mariposa de Esporos', 24, 'veneno', '#a0d04a', '#e8ffb0', { aggro: true }],
    ['mariposaSakura', 'Mariposa de Sakura', 47, 'vento', '#ffd0e4', '#ffffff'], ['mariposaLunar', 'Mariposa Lunar', 80, 'sagrado', '#c8e0ff', '#8fe8ff']]],
  ['automaton', 'elemental', 'M', { aggro: true, spd: 1.5, defMul: 2.2, hpMul: 1.3 }, ['Engrenagem', 'Placa de Jade'], [
    ['sentinelaJade', 'Sentinela de Jade', 62, 'vento', '#5ad8a0', '#ffffff'], ['guardiaoJade', 'Guardião de Jade', 72, 'terra', '#3aa880', '#ffd04a', { size: 'G', hpMul: 1.8 }],
    ['automatoEstelar', 'Autômato Estelar', 96, 'fantasma', '#4a4a8a', '#c8a8ff']]],
];
for (const [t, race, size, base, loot, vars] of FAMILIES) {
  for (const [id, n, lv, elem, c, c2, ex = {}] of vars) {
    const sp = { t, c, c2 };
    for (const k of ['tail', 'gull', 'scarab', 'snow', 'dark', 'pick', 'bow', 'shield', 'hat', 'spear', 'glow', 'angry', 'pot', 'teeth', 'lure', 'fin', 'big', 'banana', 'crystal', 'tails', 'flower', 'ghost', 'club', 'cyclops', 'horn']) if (ex[k] || base[k]) sp[k] = ex[k] || base[k];
    const o = Object.assign({}, base, ex, { n, lv, elem, race: ex.race || race, size: ex.size || size, sprite: sp, loot, fam: t });
    delete o.drops; o.drops = ex.drops;
    defMob(id, o);
  }
}
// ---------- Chefes (MVP) ----------
const BOSS = (id, n, lv, t, elem, race, c, c2, o = {}) => defMob(id, Object.assign({ n, lv, boss: true, elem, race, size: 'G', spd: 1.6, aggro: true, scaleMul: 0.8, sprite: Object.assign({ t, c, c2, crown: !!o.crown, boss: true }, o.sp || {}), loot: o.loot || ['Relíquia', 'Tesouro'] }, o));
BOSS('reiGotao', 'Rei Gotão', 14, 'blob', 'agua', 'amorfo', '#4fb0ff', '#d4f3ff', { crown: true, size: 'M', scaleMul: 1, drops: [['coroaGotao', 0.35], ['laminaGotao', 0.3]], cardSlot: 'armor' });
BOSS('javaliAnciao', 'Javali Ancião', 12, 'boar', 'terra', 'fera', '#6a4a2a', '#fff0d0', { size: 'M', drops: [['trufaSelvagem', 0.5], ['capuz', 0.3]], cardSlot: 'shoes' });
BOSS('reiGoblin', 'Rei Goblin', 20, 'goblin', 'neutro', 'humano', '#5aa84a', '#ffd04a', { crown: true, size: 'M', drops: [['machadoGoblin', 0.35], ['cartola', 0.2]], cardSlot: 'acc' });
BOSS('sapoRei', 'Sapo Rei', 22, 'frog', 'agua', 'peixe', '#4ab84a', '#ffd04a', { crown: true, drops: [['moscaCristal', 0.5], ['tridenteMares', 0.1]], cardSlot: 'garment' });
BOSS('anciao', 'Ancião do Bosque', 26, 'stump', 'terra', 'planta', '#6b4426', '#4fa83a', { spd: 1.2, drops: [['cajadoAnciao', 0.35], ['coroaFolhas', 0.35]], cardSlot: 'armor' });
BOSS('rainhaVespa', 'Rainha Vespa', 36, 'bee', 'veneno', 'inseto', '#ffb43b', '#6a3a8a', { crown: true, fly: true, drops: [['arcoVespa', 0.35], ['coroaInseto', 0.35]], cardSlot: 'weapon' });
BOSS('polvo', 'Polvo Abissal', 40, 'octopus', 'agua', 'peixe', '#9a4fd6', '#ffb3f0', { range: 2.2, drops: [['chapeuPirata', 0.35], ['tridenteMares', 0.25]], cardSlot: 'weapon' });
BOSS('reiEsqueleto', 'Rei Esqueleto', 45, 'skeleton', 'morto', 'morto', '#f0ead8', '#ffd04a', { crown: true, drops: [['pedraEsqueleto', 0.35], ['mascaraCaveira', 0.3]], cardSlot: 'shield' });
BOSS('hidra', 'Hidra do Pântano', 48, 'snake', 'veneno', 'dragao', '#3a8a3a', '#d0ff8a', { range: 2.4, breath: true, drops: [['presaHidra', 0.35], ['adagaFatuo', 0.25]], cardSlot: 'weapon' });
BOSS('escorpiaoImperador', 'Escorpião Imperador', 54, 'scorpion', 'fogo', 'inseto', '#a81a1a', '#ffd04a', { crown: true, drops: [['katarEscorpiao', 0.35], ['botasVento', 0.3]], cardSlot: 'acc' });
BOSS('grifo', 'Grifo Real', 56, 'bird', 'vento', 'fera', '#e8d0a0', '#ffffff', { fly: true, drops: [['arcoGrifo', 0.3], ['capaGrifo', 0.35], ['olhoGrifo', 0.3]], cardSlot: 'garment' });
BOSS('dragao', 'Dragão de Cristal', 60, 'dragon', 'agua', 'dragao', '#7fd0ff', '#e0fbff', { range: 2.6, breath: true, scaleMul: 0.9, drops: [['coracaoDragao', 0.35], ['cajadoEstelar', 0.25], ['escudoDragao', 0.2]], cardSlot: 'weapon' });
BOSS('leviata', 'Leviatã', 64, 'snake', 'agua', 'peixe', '#2a5aa8', '#8fe8ff', { range: 2.6, breath: true, scaleMul: 1.1, drops: [['lancaLeviata', 0.3], ['anelLeviata', 0.35]], cardSlot: 'armor' });
BOSS('lich', 'Lich Ancestral', 72, 'skeleton', 'morto', 'morto', '#c8c0e0', '#8a4ad8', { caster: 'sombrio', range: 7, hat: true, drops: [['cetroLich', 0.3], ['chifresSombrios', 0.3]], cardSlot: 'head' });
BOSS('farao', 'Faraó Esquecido', 74, 'pharaoh', 'morto', 'morto', '#e8c04a', '#3a5ad6', { range: 7, caster: 'sombrio', drops: [['amuletoAmbar', 0.4], ['marteloSolar', 0.3], ['estrelaAlva', 0.2]], cardSlot: 'acc' });
BOSS('rainha', 'Rainha do Inverno', 76, 'queen', 'agua', 'humano', '#bff3ff', '#4a7ad6', { range: 7, caster: 'agua', scaleMul: 0.75, drops: [['tiaraGelo', 0.35], ['montanteInverno', 0.25], ['couracaGlacial', 0.25], ['lagrimaRainha', 0.3]], cardSlot: 'head' });
BOSS('senhorSombras', 'Senhor das Sombras', 84, 'lord', 'sombrio', 'demonio', '#4a2a6a', '#ff4a8a', { range: 7, caster: 'sombrio', breath: true, drops: [['mantoSombras', 0.35], ['adagaEclipse', 0.3], ['katarSombras', 0.25], ['botasAbismo', 0.3]], cardSlot: 'acc' });
BOSS('guardiaJardim', 'Guardiã do Jardim', 86, 'golem', 'sagrado', 'elemental', '#ffe8a0', '#6ac84a', { drops: [['aureola', 0.3], ['estrelaAlva', 0.3]], cardSlot: 'shield' });
BOSS('titaMagma', 'Titã de Magma', 90, 'golem', 'fogo', 'elemental', '#3a2a2a', '#ff5a1a', { scaleMul: 0.95, drops: [['machadoTita', 0.3], ['armaduraTita', 0.3], ['cinturaoTita', 0.3], ['elmoDraconico', 0.2]], cardSlot: 'armor' });
BOSS('fenix', 'Fênix Solar', 92, 'bird', 'fogo', 'fera', '#ff8a3a', '#ffe04a', { fly: true, caster: 'fogo', range: 6, drops: [['cajadoFenix', 0.3], ['capaFenix', 0.3], ['plumaFenix', 0.3], ['coroaSolar', 0.2]], cardSlot: 'garment' });
BOSS('serafimCaido', 'Serafim Caído', 99, 'angel', 'sombrio', 'anjo', '#2a1a3a', '#ffd04a', { fly: true, caster: 'sagrado', range: 7, breath: true, drops: [['arcoSerafim', 0.3], ['vesteSerafim', 0.3], ['seloSerafim', 0.3], ['espadaSolar', 0.3]], cardSlot: 'acc' });
BOSS('espantalhoRei', 'Espantalho Gigante', 10, 'scarecrow', 'neutro', 'planta', '#8a3a2a', '#d8a02a', { size: 'M', scaleMul: 1, drops: [['sininhoEspantalho', 0.4], ['chapeuPalha', 0.4]], cardSlot: 'acc' });
BOSS('cervoAnciao', 'Cervo Ancião', 18, 'deer', 'terra', 'fera', '#6a5a3a', '#8ac84a', { sp: { glow: '#b0ff7a' }, drops: [['chifresCervo', 0.35], ['capaCervo', 0.35]], cardSlot: 'garment' });
BOSS('reiUrso', 'Rei Urso', 24, 'bear', 'terra', 'fera', '#6a3a1a', '#f0c890', { crown: true, sp: { angry: true }, drops: [['soqueiraUrso', 0.35], ['orelhasUrso', 0.35]], cardSlot: 'armor' });
BOSS('tartarugaAncestral', 'Tartaruga Ancestral', 34, 'turtle', 'agua', 'peixe', '#3a7a6a', '#c8b080', { spd: 1, drops: [['escudoConcha', 0.4], ['tridenteMares', 0.1]], cardSlot: 'shield' });
BOSS('reiCogumelo', 'Rei Cogumelo', 40, 'mushroom', 'veneno', 'planta', '#c83a8a', '#fff0e0', { crown: true, drops: [['machadoCogumelo', 0.35], ['chocalhoCogumelo', 0.35], ['chapeuCogumelo', 0.3]], cardSlot: 'head' });
BOSS('kitsune', 'Kitsune Ancestral', 56, 'cat', 'fogo', 'fera', '#fff4e0', '#ff6a3a', { sp: { tails: true, glow: '#ff6a3a' }, caster: 'fogo', range: 6, drops: [['mascaraKitsune', 0.35], ['alaudeKitsune', 0.3], ['flordeSakura', 0.3]], cardSlot: 'head' });
BOSS('elementalTempestade', 'Senhor da Tempestade', 64, 'elemental', 'vento', 'elemental', '#4a6aa8', '#ffe04a', { caster: 'vento', range: 7, drops: [['cajadoTempestade', 0.3], ['botasTempestade', 0.35], ['anelTempestade', 0.3]], cardSlot: 'shoes' });
BOSS('kraken', 'Kraken Abissal', 68, 'octopus', 'agua', 'peixe', '#6a2a8a', '#ff8ad8', { range: 2.6, scaleMul: 1.1, drops: [['espadaCoral', 0.3], ['capaKraken', 0.35], ['dentesKraken', 0.3], ['harpaSereia', 0.2]], cardSlot: 'garment' });
BOSS('capitaoFantasma', 'Capitão Fantasma', 70, 'pirate', 'fantasma', 'morto', '#bfe8e0', '#2a3a5a', { sp: { ghost: true }, caster: 'fantasma', range: 6, drops: [['chapeuCapitao', 0.35], ['grimorioSombras', 0.3], ['botasNavio', 0.35]], cardSlot: 'weapon' });
BOSS('dragaoJade', 'Dragão de Jade', 80, 'dragon', 'vento', 'dragao', '#3ac88a', '#ffd04a', { range: 2.6, breath: true, scaleMul: 0.95, drops: [['soqueiraDragao', 0.3], ['armaduraJade', 0.3], ['selagemJade', 0.3]], cardSlot: 'armor' });
BOSS('reiGigante', 'Rei dos Gigantes', 92, 'giant', 'terra', 'humano', '#a89a8a', '#d8b04a', { crown: true, sp: { club: true, horn: true }, scaleMul: 0.85, drops: [['lancaGigante', 0.3], ['escudoGigante', 0.3], ['katarGigante', 0.3]], cardSlot: 'shield' });
BOSS('grandeOlho', 'Olho do Abismo', 94, 'eye', 'sombrio', 'demonio', '#2a0a3a', '#ff2a6a', { fly: true, caster: 'sombrio', range: 7, breath: true, drops: [['olhoAbissal', 0.35], ['arcoLunar', 0.3]], cardSlot: 'acc' });
BOSS('devorador', 'Devorador de Estrelas', 99, 'lord', 'fantasma', 'demonio', '#1a1a4a', '#c8a8ff', { caster: 'fantasma', range: 8, breath: true, hpMul: 1.6, drops: [['grimorioEstelar', 0.3], ['vesteEstelar', 0.3], ['coroaEstelar', 0.25]], cardSlot: 'weapon' });
const MOB_COUNT = Object.keys(MONSTERS).length;
