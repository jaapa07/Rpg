// ===== Mundo: biomas, grade do continente (6×5), cidades e masmorras com andares =====
const L_DAY = { hemi: ['#ffffff', '#7a8a5a', 0.6], sun: ['#fff4dc', 0.62] };
const BIOMES = {
  town: { pal: { g1: '#8fd16a', g2: '#6cbf52', path: '#e8d3a0', cliff: '#a7845a', sand: '#e9d69a' }, sky: '#a8dcff', fog: [40, 95], amp: 0.6, particles: 'petals', music: 'vila', town: true },
  campo: { pal: { g1: '#9be06a', g2: '#62b84c', path: '#e3cc92', cliff: '#9b7a50', sand: '#e9d69a', flowers: ['#ff8fb8', '#fff27a', '#ffffff', '#c59bff'] }, sky: '#9fd8ff', fog: [38, 95], amp: 2.2, particles: 'butterflies', trees: 'round', treeDensity: 0.03, fruit: true, lakes: true, music: 'campo' },
  dourado: { pal: { g1: '#d8d46a', g2: '#b8b04a', path: '#ead8a0', cliff: '#a88a5a', sand: '#f0e0a8', flowers: ['#ffffff', '#ffd04a', '#ff8a5a'] }, sky: '#a8dcff', fog: [40, 100], amp: 1.8, particles: 'butterflies', trees: ['round', 'bush'], leaf: ['#9ac84a', '#c8c84a', '#7ab84a'], treeDensity: 0.025, music: 'campo' },
  colinas: { pal: { g1: '#8ad06a', g2: '#5aa84a', path: '#d8c08a', cliff: '#8a7a5a', sand: '#d8c890', flowers: ['#ffffff', '#c59bff'] }, sky: '#9fd8ff', fog: [36, 92], amp: 3.4, particles: 'butterflies', trees: ['round', 'bush', 'pine'], treeDensity: 0.03, music: 'campo' },
  lagoa: { pal: { g1: '#7ad07a', g2: '#4ab06a', path: '#d8c890', cliff: '#7a8a6a', sand: '#e0d8a0', flowers: ['#ffffff', '#ff9ad6', '#9be6ff'] }, sky: '#a8e0ff', fog: [36, 90], amp: 1.6, particles: 'fireflies', trees: ['round', 'tall'], treeDensity: 0.03, lakes: true, lakeAmt: 0.55, music: 'praia' },
  bosque: { pal: { g1: '#5ea84a', g2: '#3d7d3a', path: '#bfa070', cliff: '#7a5e40', sand: '#c9b07a', flowers: ['#ffe27a', '#9be6ff'] }, sky: '#86c49a', fog: [26, 70], amp: 2.6, particles: 'fireflies', trees: 'tall', treeDensity: 0.08, glowFlowers: true, lakes: true, music: 'bosque', light: { hemi: ['#d8ffe0', '#3a4a2a', 0.58], sun: ['#ffe8b0', 0.55] } },
  outonal: { pal: { g1: '#c8a04a', g2: '#a8783a', path: '#d8b880', cliff: '#7a5a3a', sand: '#d8c090', flowers: ['#ff6a3a', '#ffd04a'] }, sky: '#ffd8a8', fog: [30, 80], amp: 2.4, particles: 'leaves', trees: ['round', 'tall'], leaf: ['#e8602a', '#ff9a3a', '#ffc84a', '#c8402a'], leaf2: ['#c8502a', '#e8802a'], treeDensity: 0.06, lakes: true, music: 'bosque', light: { hemi: ['#fff0d8', '#6a4a2a', 0.6], sun: ['#ffd8a0', 0.6] } },
  selva: { pal: { g1: '#3ea84a', g2: '#2a7a3a', path: '#a88a5a', cliff: '#5a6a3a', sand: '#b8a070', flowers: ['#ff4a8a', '#ffd04a', '#ff8a2a'] }, sky: '#7ac8a0', fog: [22, 62], amp: 2.8, particles: 'spores', trees: ['tall', 'palm', 'bigshroom', 'tall'], leaf2: ['#2a8a3a', '#3aa84a', '#1a6a2a'], shroomC: ['#ff6a3a', '#ffd04a'], treeDensity: 0.09, lakes: true, waterC: '#3aa8a0', music: 'bosque', light: { hemi: ['#d8ffd8', '#2a4a2a', 0.58], sun: ['#fff0b0', 0.52] } },
  praia: { pal: { g1: '#efdca0', g2: '#e2c983', path: '#f6e8bd', cliff: '#c9a86a', sand: '#f2e2a8', grass: '#86c95a' }, sky: '#8fdcff', fog: [40, 100], amp: 1.6, particles: 'bubbles', trees: 'palm', treeDensity: 0.02, water: true, music: 'praia', ground: '#f4ecd8', rockC: '#c8b89a' },
  recife: { pal: { g1: '#f0e0b0', g2: '#e0c890', path: '#f6ecc8', cliff: '#c8a87a', sand: '#f6e8b8', grass: '#6ac89a' }, sky: '#7ad8ff', fog: [40, 100], amp: 1.4, particles: 'bubbles', trees: ['coral', 'palm', 'coral'], treeDensity: 0.03, water: true, waterC: '#2ac8d8', music: 'praia', ground: '#ffd0c0' },
  savana: { pal: { g1: '#d8c06a', g2: '#b89a4a', path: '#e8d0a0', cliff: '#a8784a', sand: '#e8d8a0' }, sky: '#ffe0a8', fog: [40, 100], amp: 1.6, particles: 'sand', trees: ['round', 'bush'], leaf: ['#8aa84a', '#a8b84a'], treeDensity: 0.012, ground: 'pebble', music: 'dunas', light: { hemi: ['#fff0d8', '#8a6a3a', 0.62], sun: ['#ffe0a8', 0.64] } },
  oasis: { pal: { g1: '#f0d08a', g2: '#e0b06a', path: '#f6e0b0', cliff: '#c8905a', sand: '#f0d090', grass: '#6ac85a' }, sky: '#ffe0b0', fog: [36, 95], amp: 2, particles: 'sand', trees: ['palm', 'palm', 'cactus'], treeDensity: 0.02, lakes: true, lakeAmt: 0.6, waterC: '#3ad0d8', ground: '#f4ecd8', music: 'dunas', rockC: '#c8905a', light: { hemi: ['#fff0d8', '#8a5a3a', 0.6], sun: ['#ffd8a0', 0.64] } },
  dunas: { pal: { g1: '#f0c27a', g2: '#d89a52', path: '#f6dcaa', cliff: '#b8784a', sand: '#f0c27a' }, sky: '#ffd8a0', fog: [34, 90], amp: 3, particles: 'sand', trees: 'cactus', treeDensity: 0.015, ruins: true, ground: '#f4ecd8', rockC: '#c8905a', music: 'dunas', light: { hemi: ['#fff0d8', '#8a5a3a', 0.6], sun: ['#ffd8a0', 0.62] } },
  canion: { pal: { g1: '#d8805a', g2: '#b8603a', path: '#e8b08a', cliff: '#8a3a2a', sand: '#e0a07a' }, sky: '#ffc8a0', fog: [34, 90], amp: 4.2, particles: 'sand', trees: 'cactus', treeDensity: 0.01, ground: 'pebble', rockC: '#a84a3a', music: 'dunas', light: { hemi: ['#ffe8d8', '#8a3a2a', 0.6], sun: ['#ffc8a0', 0.62] } },
  pantano: { pal: { g1: '#5a7a4a', g2: '#3a5a3a', path: '#8a8a5a', cliff: '#3a4a3a', sand: '#6a7a5a', flowers: ['#c8a8ff', '#b8ff7a'] }, sky: '#6a8a7a', fog: [18, 55], amp: 1.6, particles: 'spores', trees: ['deadtree', 'bigshroom', 'tall'], leaf2: ['#3a5a3a', '#4a6a3a'], shroomC: ['#b04ad8', '#5ac8a0'], treeDensity: 0.05, lakes: true, lakeAmt: 0.58, waterC: '#4a6a4a', glowFlowers: true, music: 'ruinas', light: { hemi: ['#c8e0c8', '#2a3a2a', 0.52], sun: ['#d8e8b0', 0.42] } },
  brejo: { pal: { g1: '#6a5a7a', g2: '#4a3a5a', path: '#8a7a8a', cliff: '#3a2a4a', sand: '#7a6a7a', flowers: ['#d08aff', '#7affd0'] }, sky: '#5a4a6a', fog: [18, 55], amp: 1.8, particles: 'spores', trees: ['deadtree', 'bigshroom'], shroomC: ['#b04ad8', '#ff6a8a', '#5ac8a0'], treeDensity: 0.04, lakes: true, lakeAmt: 0.6, waterC: '#6a3a8a', glowFlowers: true, music: 'ruinas', light: { hemi: ['#d8c8f0', '#2a1a3a', 0.5], sun: ['#e0b0ff', 0.4] } },
  planalto: { pal: { g1: '#9aa87a', g2: '#7a8a5a', path: '#c8b890', cliff: '#7a7a7a', sand: '#b8b098' }, sky: '#b8d8f0', fog: [36, 95], amp: 3.8, particles: 'petals', trees: ['pine', 'bush'], treeDensity: 0.02, ground: 'pebble', rockC: '#9a9a9a', music: 'pico' },
  estepe: { pal: { g1: '#b8c08a', g2: '#98a06a', path: '#d8d0a0', cliff: '#8a8a6a', sand: '#d0c8a0' }, sky: '#c8e0f0', fog: [40, 100], amp: 2, particles: 'leaves', trees: ['bush', 'pine'], leaf: ['#8a9a5a', '#a8a85a'], treeDensity: 0.012, ground: 'pebble', music: 'campo' },
  vale: { pal: { g1: '#8ab8a0', g2: '#6a9a88', path: '#c8d0c0', cliff: '#6a7a7a', sand: '#b8c8c0', flowers: ['#ffffff', '#c8e8ff'] }, sky: '#c8d8e0', fog: [14, 48], amp: 3, particles: 'motes', trees: ['tall', 'pine'], leaf2: ['#4a7a6a', '#5a8a7a'], treeDensity: 0.05, obelisks: true, glow: '#8fe8ff', lakes: true, music: 'bosque', light: { hemi: ['#e0f0ff', '#4a5a5a', 0.6], sun: ['#e8f0ff', 0.5] } },
  tundra: { pal: { g1: '#e8eef4', g2: '#c8d4e0', path: '#d0d8e4', cliff: '#8a9ab0', sand: '#dce4ee' }, sky: '#c8d8e8', fog: [30, 85], amp: 2.4, particles: 'snow', trees: 'pine', treeDensity: 0.025, ground: 'snow', rockC: '#a8b4c4', music: 'pico' },
  pico: { pal: { g1: '#f4f8ff', g2: '#d6e4f4', path: '#cfdcea', cliff: '#8a9ab0', sand: '#e6eef8' }, sky: '#c8dcf0', fog: [26, 80], amp: 3.6, particles: 'snow', trees: 'pine', treeDensity: 0.04, ground: 'snow', rockC: '#a8b4c4', music: 'pico' },
  geleira: { pal: { g1: '#d8f0ff', g2: '#a8d8f8', path: '#e0f0ff', cliff: '#6a9ac8', sand: '#c8e8ff' }, sky: '#b8e0ff', fog: [26, 80], amp: 2.8, particles: 'snow', trees: ['crystal', 'pine'], crystalC: ['#bff3ff', '#ffffff', '#8fd8ff'], treeDensity: 0.03, ground: 'snow', rockC: '#9ac8e8', music: 'pico' },
  vulcao: { pal: { g1: '#4a3a3a', g2: '#3a2a2a', path: '#6a5a5a', cliff: '#2a1a1a', sand: '#5a4040' }, sky: '#5a2a2a', fog: [22, 70], amp: 3.2, particles: 'ash', trees: ['deadtree', 'rock'], treeDensity: 0.03, lava: true, ground: '#6a4a4a', rockC: '#4a3a3a', music: 'ruinas', light: { hemi: ['#ffb8a0', '#3a1a1a', 0.55], sun: ['#ff9a6a', 0.5], playerLight: 0.5 } },
  sombrio: { pal: { g1: '#5a4a6a', g2: '#3e3050', path: '#7a6a7a', cliff: '#2a2030', sand: '#6a5a6a' }, sky: '#2a1a3a', fog: [20, 60], amp: 2, particles: 'embers', trees: 'deadtree', treeDensity: 0.04, ruins: true, pillarC: '#6a5a7a', ground: '#5a4a5a', music: 'ruinas', light: { hemi: ['#b89ad8', '#2a1a3a', 0.5], sun: ['#ff9ac8', 0.42], playerLight: 0.8 } },
  jardim: { pal: { g1: '#a8e08a', g2: '#7ac87a', path: '#f0e8d0', cliff: '#c8b8a8', sand: '#f0e8c8', flowers: ['#ff8fb8', '#ffffff', '#ffd04a', '#c59bff', '#8fe8ff'] }, sky: '#d0e8ff', fog: [40, 100], amp: 2.4, particles: 'motes', trees: ['round', 'bush'], leaf: ['#ffb3d0', '#ff8ab8', '#f0f0ff', '#8ad08a'], treeDensity: 0.04, obelisks: true, glow: '#ffd04a', pillarC: '#f0e8d8', lakes: true, music: 'campo', light: { hemi: ['#ffffff', '#8a9a7a', 0.65], sun: ['#fffbe0', 0.6] } },
  celeste: { pal: { g1: '#f0f4ff', g2: '#d8e0f8', path: '#fff8e0', cliff: '#b8c0d8', sand: '#f8f0e0', flowers: ['#ffd04a', '#ffffff'] }, sky: '#e0ecff', fog: [40, 100], amp: 2.6, particles: 'motes', trees: ['crystal', 'round'], leaf: ['#ffffff', '#f0f0ff', '#ffe8a8'], crystalC: ['#ffe27a', '#ffffff', '#ffd0f0'], treeDensity: 0.025, obelisks: true, glow: '#ffe27a', pillarC: '#f0f0ff', ruins: true, music: 'pico', light: { hemi: ['#ffffff', '#a8b0c8', 0.7], sun: ['#fffbe8', 0.6] } },
  // ---- masmorras ----
  toca: { pal: { g1: '#4a6a8a', g2: '#3a5070', path: '#6a8aa8', cliff: '#2a3a50', sand: '#5a7a98' }, sky: '#0d1420', fog: [14, 46], amp: 1.2, particles: 'bubbles', trees: 'bigshroom', shroomC: ['#5ab8ff', '#8affd0'], treeDensity: 0.03, cave: true, lakes: true, music: 'caverna', light: { hemi: ['#7a9aca', '#1a2a3a', 0.45], sun: ['#8ab0ff', 0.25], playerLight: 1.3 } },
  mina: { pal: { g1: '#7a6a5a', g2: '#5a4a3a', path: '#9a8a6a', cliff: '#3a2a20', sand: '#8a7a60' }, sky: '#140e0a', fog: [14, 46], amp: 1.2, particles: 'sand', trees: 'rock', treeDensity: 0.02, cave: true, torches: true, rockC: '#7a6a5a', music: 'caverna', light: { hemi: ['#c8a888', '#2a1a10', 0.42], sun: ['#ffb87a', 0.22], playerLight: 1.4 } },
  cristal: { pal: { g1: '#5a5a7a', g2: '#3e3e5a', path: '#7a7a9a', cliff: '#2e2e44', sand: '#6a6a8a' }, sky: '#0d0d1a', fog: [14, 46], amp: 1.4, particles: 'sparkles', trees: 'crystal', treeDensity: 0.05, cave: true, music: 'caverna', light: { hemi: ['#6a7aaa', '#1a1a2a', 0.42], sun: ['#8a9aff', 0.22], playerLight: 1.4 } },
  piramide: { pal: { g1: '#c8a06a', g2: '#a8804a', path: '#e0c08a', cliff: '#6a4a2a', sand: '#d8b07a' }, sky: '#1a1208', fog: [14, 48], amp: 0.8, particles: 'sand', trees: 'pillar', treeDensity: 0.012, cave: true, torches: true, obelisks: true, glow: '#ffd04a', pillarC: '#d8b880', music: 'dunas', light: { hemi: ['#ffd8a8', '#3a2a10', 0.45], sun: ['#ffc87a', 0.25], playerLight: 1.3 } },
  cripta: { pal: { g1: '#4a4a5a', g2: '#3a3a48', path: '#6a6a78', cliff: '#1a1a24', sand: '#5a5a68' }, sky: '#0a0a12', fog: [12, 42], amp: 0.8, particles: 'embers', trees: ['pillar', 'deadtree'], treeDensity: 0.02, cave: true, torches: true, pillarC: '#6a6a7a', music: 'ruinas', light: { hemi: ['#9a9ac8', '#1a1a2a', 0.4], sun: ['#b0a0ff', 0.2], playerLight: 1.4 } },
  templo: { pal: { g1: '#4a8a8a', g2: '#3a6a70', path: '#7ab0b0', cliff: '#1a3a40', sand: '#6aa0a0' }, sky: '#0a1a24', fog: [14, 48], amp: 1, particles: 'bubbles', trees: ['coral', 'pillar'], treeDensity: 0.03, cave: true, lakes: true, lakeAmt: 0.6, waterC: '#2a8ac8', pillarC: '#8ac8c8', music: 'praia', light: { hemi: ['#8ad8ff', '#0a2a3a', 0.45], sun: ['#8afff0', 0.25], playerLight: 1.3 } },
  magma: { pal: { g1: '#3a2a2a', g2: '#2a1a1a', path: '#5a4a4a', cliff: '#1a0a0a', sand: '#4a3030' }, sky: '#1a0805', fog: [14, 48], amp: 1.4, particles: 'ash', trees: 'rock', treeDensity: 0.02, cave: true, lava: true, rockC: '#3a2a2a', music: 'ruinas', light: { hemi: ['#ff9a7a', '#2a0a0a', 0.45], sun: ['#ff6a3a', 0.3], playerLight: 1 } },
  abismo: { pal: { g1: '#3a2a4a', g2: '#2a1a3a', path: '#5a4a6a', cliff: '#0a0510', sand: '#4a3a5a' }, sky: '#08040e', fog: [14, 50], amp: 1.2, particles: 'embers', trees: ['crystal', 'obelisk'], crystalC: ['#b07cff', '#ff4a8a'], treeDensity: 0.03, cave: true, obelisks: true, glow: '#ff4aff', pillarC: '#4a3a5a', music: 'ruinas', light: { hemi: ['#c89aff', '#1a0a2a', 0.42], sun: ['#ff9aff', 0.25], playerLight: 1.3 } },
};
// grade do continente [x][y]: id, nome, bioma, níveis, monstros, chefe
const WORLD_W = 6, WORLD_H = 5;
const GRID = [
  ['geleira', 'Geleira Eterna', 'geleira', '68–78', ['yetiAncestral', 'golemGelo', 'cavaleiroGelo', 'flordeGelo'], 'rainha', 0, 0],
  ['tundra', 'Tundra Uivante', 'tundra', '56–66', ['raposaNeve', 'lebreNeve', 'pinguim', 'pinguimImperador', 'loboGelido'], null, 1, 0],
  ['floco', 'Vila Floco', 'town', null, [], null, 2, 0, { pal: { g1: '#eef4fa', g2: '#d8e4f0', path: '#c8b898', cliff: '#8a9ab0', sand: '#e0e8f0' }, sky: '#c8dcf0', particles: 'snow', snowRoof: true, wallC: '#e8dcc8', music: 'pico', ground: 'snow' }],
  ['pico', 'Pico Nevado', 'pico', '60–70', ['loboGelido', 'yetinho', 'espiritoNevasca', 'cavaleiroGelo', 'arvoreGelo'], null, 3, 0],
  ['cume', 'Cume Celestial', 'celeste', '84–94', ['querubim', 'fatuoAstral', 'golemDourado', 'cavaleiroCeleste'], 'fenix', 4, 0],
  ['celestina', 'Cidade Celestina', 'town', null, [], null, 5, 0, { pal: { g1: '#e8f0ff', g2: '#d0dcf8', path: '#fff4d8', cliff: '#b8c0d8', sand: '#f8f0e0' }, sky: '#d8e8ff', particles: 'motes', wallC: '#ffffff', music: 'titulo' }],
  ['brejo', 'Brejo dos Lamentos', 'brejo', '44–56', ['naja', 'sapoTouro', 'fantasmaLanterna', 'vespaReal', 'serpenteMarinha'], null, 0, 1],
  ['estepe', 'Estepe Ventosa', 'estepe', '40–48', ['loboEstepe', 'harpia', 'orc', 'sapoTouro'], 'grifo', 1, 1],
  ['planalto', 'Planalto de Pedra', 'planalto', '30–42', ['golemPedra', 'orc', 'cobraAreia', 'loboEstepe'], null, 2, 1],
  ['vale', 'Vale das Névoas', 'vale', '50–62', ['orcGuerreiro', 'vespaReal', 'serpeVerde', 'almaPenada'], null, 3, 1],
  ['jardim', 'Jardim Suspenso', 'jardim', '80–88', ['flordeCeu', 'coelhoLunar', 'raposaCelestial', 'querubim', 'gotaCelestial'], 'guardiaJardim', 4, 1],
  ['ruinasCelestes', 'Ruínas Celestes', 'celeste', '88–98', ['arcanjo', 'anjoCaido', 'cavaleiroCeleste', 'gargulaObsidiana', 'cristalSombrio'], null, 5, 1],
  ['pantano', 'Pântano Sombrio', 'pantano', '32–40', ['brotoLodo', 'sapoVenenoso', 'cogumeloVenenoso', 'espiritoPantano', 'fogoFatuo', 'tocoPodre'], 'hidra', 0, 2],
  ['outonal', 'Bosque Outonal', 'outonal', '16–24', ['raposaOutono', 'loboCinza', 'tocoOutonal', 'minhocao', 'cobraVerde', 'brotoEspinho'], null, 1, 2],
  ['bosque', 'Bosque Sussurrante', 'bosque', '9–17', ['cogumelo', 'raposaBrasa', 'coruja', 'tocoVivo', 'aranhaBosque'], 'anciao', 2, 2],
  ['selva', 'Selva Esmeralda', 'selva', '24–32', ['papagaio', 'aranhaSelva', 'vespaSelva', 'lagartoVerde', 'cobraVerde'], 'rainhaVespa', 3, 2],
  ['vulcao', 'Terras Vulcânicas', 'vulcao', '64–76', ['gotaMagma', 'cogumeloBrasa', 'salamandraLava', 'tartarugaLava', 'besouroRubi', 'fatuoChama'], null, 4, 2],
  ['ruinas', 'Ruínas Sombrias', 'sombrio', '70–84', ['diabrete', 'gargula', 'cavaleiroSombrio', 'loboSombrio', 'gotaSombria', 'corvoSombrio'], 'senhorSombras', 5, 2],
  ['recife', 'Recife Cintilante', 'recife', '26–38', ['caranguejoRecife', 'medusaEletrica', 'tartarugaRecife', 'polvinho'], 'polvo', 0, 3],
  ['lagoa', 'Lagoa Espelhada', 'lagoa', '9–17', ['sapinho', 'zangao', 'coruja', 'cogumelo', 'cogumeloAzul'], 'sapoRei', 1, 3],
  ['prado', 'Prado das Flores', 'campo', '1–8', ['gotinha', 'brotinho', 'coelhopa', 'joaninha'], null, 2, 3],
  ['colinas', 'Colinas Verdes', 'colinas', '6–14', ['goblin', 'goblinLanceiro', 'javali', 'coelhoDourado', 'goblinXama'], 'reiGoblin', 3, 3],
  ['oasis', 'Oásis Perdido', 'oasis', '30–40', ['escaravelho', 'cobraAreia', 'salamandra', 'gotaVeneno'], null, 4, 3],
  ['dunas', 'Dunas de Âmbar', 'dunas', '36–48', ['escaravelho', 'salamandra', 'escorpiaoAreia', 'escorpiaoRubro', 'vermeAreia'], null, 5, 3],
  ['porto', 'Porto Maré', 'town', null, [], null, 0, 4, { pal: { g1: '#a8d880', g2: '#88c06a', path: '#e8d8b0', cliff: '#b89a6a', sand: '#f2e2a8' }, sky: '#90dcff', particles: 'bubbles', water: true, coast: 0.86, wallC: '#f8f0e8', music: 'praia' }],
  ['praia', 'Praia Coral', 'praia', '14–24', ['caranguejo', 'medusinha', 'gaivota', 'tartaruga'], null, 1, 4],
  ['vila', 'Vila Aurora', 'town', null, [], null, 2, 4],
  ['campos', 'Campos Dourados', 'dourado', '3–10', ['coelhopa', 'javali', 'gotaMel', 'joaninha', 'zangao'], 'javaliAnciao', 3, 4],
  ['savana', 'Savana Rubra', 'savana', '18–28', ['javaliEspinho', 'besouroChifre', 'minhocao', 'lagartoVerde'], null, 4, 4],
  ['canion', 'Cânion Escarlate', 'canion', '42–56', ['escorpiaoRubro', 'lagartoAreia', 'javaliFerro', 'naja', 'orcGuerreiro'], 'escorpiaoImperador', 5, 4],
];
// masmorras: [id, nome, bioma, mapa de entrada, posição da entrada, andares: [níveis, monstros, chefe]]
const DUNGEONS = [
  ['toca', 'Toca dos Gotões', 'toca', 'prado', [0.72, 0.3], [['6–12', ['gotaMel', 'gotinha', 'cogumelo', 'goblin']], ['10–16', ['gotaMel', 'coelhoDourado', 'sapinho', 'zangao'], 'reiGotao']]],
  ['mina', 'Mina Abandonada', 'mina', 'colinas', [0.3, 0.3], [['20–28', ['morcego', 'esqueleto', 'minhocao', 'aranhaBosque']], ['28–36', ['esqueletoMineiro', 'golemPedra', 'morcego', 'esqueleto']], ['36–46', ['esqueletoMineiro', 'aranhaCaverna', 'orc'], 'reiEsqueleto']]],
  ['cavernaCristal', 'Caverna de Cristal', 'cristal', 'planalto', [0.7, 0.28], [['42–52', ['morcegoCristal', 'golemQuartzo', 'aranhaCaverna', 'fantasmaLanterna']], ['50–60', ['cristalino', 'cristalRubro', 'golemQuartzo', 'morcegoCristal'], 'dragao']]],
  ['piramide', 'Pirâmide Esquecida', 'piramide', 'dunas', [0.65, 0.7], [['46–56', ['mumia', 'escorpiaoRubro', 'cobraAreia', 'vermeAreia']], ['54–64', ['mumia', 'mumiaReal', 'naja', 'esqueletoArqueiro']], ['62–74', ['mumiaReal', 'mumiaAnci', 'escorpiaoNegro'], 'farao']]],
  ['cripta', 'Cripta Sombria', 'cripta', 'pantano', [0.3, 0.7], [['54–64', ['esqueletoArqueiro', 'morcegoVampiro', 'cavaleiroOssos', 'almaPenada']], ['62–72', ['esqueletoSoldado', 'esqueletoMago', 'viuvaSombria', 'cavaleiroOssos'], 'lich']]],
  ['templo', 'Templo Submerso', 'templo', 'recife', [0.3, 0.3], [['50–58', ['serpenteMarinha', 'medusaAbissal', 'caranguejoRei', 'polvinho']], ['56–66', ['serpenteMarinha', 'medusaAbissal', 'caranguejoRei', 'almaPenada'], 'leviata']]],
  ['coracaoVulcao', 'Coração do Vulcão', 'magma', 'vulcao', [0.5, 0.25], [['74–82', ['vermeLava', 'golemMagma', 'morcegoMagma', 'diabreteFogo']], ['80–90', ['serpeFogo', 'golemMagma', 'morcegoMagma', 'salamandraLava'], 'titaMagma']]],
  ['torre', 'Torre do Abismo', 'abismo', 'ruinasCelestes', [0.5, 0.3], [['88–94', ['gargulaObsidiana', 'cristalSombrio', 'fatuoAstral', 'anjoCaido']], ['92–97', ['anjoCaido', 'arcanjo', 'cavaleiroCeleste']], ['96–99', ['anjoCaido', 'arcanjo', 'gargulaObsidiana'], 'serafimCaido']]],
];
const MAPS = {};
const TOWNS = ['vila', 'porto', 'floco', 'celestina'];
const gridAt = (x, y) => GRID.find((g) => g[6] === x && g[7] === y);
function spawnCounts(list, size) {
  const total = Math.round(size * size / 165);
  return list.map((id, i) => [id, Math.max(4, Math.round(total / list.length * (i === 0 ? 1.25 : i === list.length - 1 ? 0.75 : 1)))]);
}
GRID.forEach(([id, n, biome, lv, mobs, boss, x, y, extra], i) => {
  const b = BIOMES[biome], town = biome === 'town';
  const size = town ? 64 : 92 + ((i * 7) % 4) * 6;
  const portals = [];
  for (const [side, dx, dy] of [['N', 0, -1], ['S', 0, 1], ['W', -1, 0], ['E', 1, 0]]) { const nb = gridAt(x + dx, y + dy); if (nb) portals.push({ to: nb[0], side }); }
  MAPS[id] = Object.assign({}, b, extra || {}, { id, n, lv: lv || '—', size, seed: 11 + i * 37, gx: x, gy: y, portals, spawns: spawnCounts(mobs, size), boss, biome });
  if (extra && extra.pal) MAPS[id].pal = extra.pal;
});
DUNGEONS.forEach(([did, dn, biome, entry, at, floors], di) => {
  floors.forEach(([lv, mobs, boss], f) => {
    const id = `${did}${f + 1}`, size = 72 + (f % 2) * 8;
    const portals = [{ to: f === 0 ? entry : `${did}${f}`, side: 'S' }];
    if (f < floors.length - 1) portals.push({ to: `${did}${f + 2}`, side: 'N' });
    MAPS[id] = Object.assign({}, BIOMES[biome], { id, n: `${dn} ${f + 1}F`, dungeon: did, floor: f + 1, lv, size, seed: 500 + di * 41 + f * 13, portals, spawns: spawnCounts(mobs, size + 14), boss: boss || null, biome });
  });
  MAPS[entry].portals.push({ to: `${did}1`, at, label: dn });
});
const MAP_ORDER = Object.keys(MAPS);
// loja de cada cidade (sobe de nível conforme a região)
const SHOP_BASE = ['pocaoVermelha', 'pocaoLaranja', 'pocaoAmarela', 'pocaoBranca', 'pocaoAzul', 'ervaVerde', 'ervaAzul', 'panaceia', 'asaRetorno', 'asaVento', 'oridecon', 'pergaminhoProtecao', 'mel', 'cenoura'];
const SHOPS = {
  vila: { tiers: [0, 1, 2], extra: ['bandana', 'laco', 'chapeuPalha', 'capuz', 'boina', 'chapeuPontudo', 'elmoFerro', ...ACC_GEN.map((a) => `acc_${a[0]}_0`), 'rosarioCura', 'aneisGemeos', 'cenouraDourada', 'docinhoGelatina', 'ossoAssado', 'ratoPelucia', 'trufaSelvagem'] },
  porto: { tiers: [1, 2, 3, 4], extra: ['oculos', 'cartola', 'chapeuPirata', 'pocaoAnil', ...FOODS.map((f) => f[0]), 'moscaCristal', 'lanternaVazia'] },
  floco: { tiers: [3, 4, 5, 6], extra: ['elmoAlado', 'gorroLa', 'pocaoDivina', 'pocaoAnil', 'elixirMana', ...ACC_GEN.map((a) => `acc_${a[0]}_1`), 'peixeGelado', 'pimentaInfernal', ...FOODS.map((f) => f[0])] },
  celestina: { tiers: [5, 6, 7], extra: ['pocaoDivina', 'elixirVida', 'elixirMana', 'banquete', 'harpaMinuscula', ...FOODS.map((f) => f[0])] },
};
function shopList(town) {
  const s = SHOPS[town] || SHOPS.vila, out = [...SHOP_BASE];
  for (const id in ITEMS) { const it = ITEMS[id]; if (it.gen && !it.elem && s.tiers.includes(it.tier)) out.push(id); }
  return [...out, ...s.extra].filter((id, i, a) => ITEMS[id] && a.indexOf(id) === i);
}
