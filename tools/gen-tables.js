// Gera tabelas Markdown a partir dos dados do jogo: node tools/gen-tables.js > tabelas.md
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math, JSON, Object, Array, Date, Number, String, Set, Map };
vm.createContext(ctx);
for (const f of ['01-util.js', '02-core.js', '03-classes.js', '04-items.js', '05-monsters.js', '06-maps.js'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
{ const ui = fs.readFileSync(path.join(__dirname, '..', 'src', '13-ui.js'), 'utf8'); const i = ui.indexOf('function describeFx'); const j = ui.indexOf('\n}\n', i) + 3; vm.runInContext(ui.slice(i, j), ctx); }
const { MONSTERS, MAPS, MAP_ORDER, ITEMS, CLASSES, SKILLS, ELEM, RACES, SIZES, WEAPON_NAMES, MATERIALS, PETS, DUNGEONS, RECIPES, GRID, WORLD_W, WORLD_H, expNeed, jobNeed, describeFx } = ctx;
const out = [], esc = (s) => String(s).replace(/\|/g, '/');
const T = (head, rows) => { out.push('| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map((r) => '| ' + r.map(esc).join(' | ') + ' |'), ''); };
const items = Object.values(ITEMS), mobs = Object.values(MONSTERS);
out.push('### Números do conteúdo', '');
T(['Conteúdo', 'Quantidade'], [
  ['Mapas (cidades + campos + andares de masmorra)', MAP_ORDER.length], ['Cidades', MAP_ORDER.filter((id) => MAPS[id].town).length], ['Masmorras', DUNGEONS.length],
  ['Monstros (espécies)', mobs.length], ['Chefes', mobs.filter((m) => m.boss).length], ['Itens no total', items.length],
  ['Armas', items.filter((i) => i.type === 'weapon').length], ['Armaduras, escudos, capas e calçados', items.filter((i) => ['armor', 'shield', 'garment', 'shoes'].includes(i.type)).length],
  ['Chapéus', items.filter((i) => i.type === 'head').length], ['Acessórios', items.filter((i) => i.type === 'acc').length], ['Essências (cartas)', items.filter((i) => i.type === 'essence').length],
  ['Receitas de forja', RECIPES.length], ['Classes', Object.keys(CLASSES).length], ['Habilidades', Object.keys(SKILLS).length], ['Mascotes', Object.keys(PETS).length]]);
out.push('### Mapa-múndi (grade ' + WORLD_W + '×' + WORLD_H + ')', '', '```');
for (let y = 0; y < WORLD_H; y++) { const row = []; for (let x = 0; x < WORLD_W; x++) { const g = GRID.find((q) => q[6] === x && q[7] === y); const m = MAPS[g[0]]; row.push((m.town ? '[' + m.n + ']' : m.n + ' ' + m.lv).padEnd(26)); } out.push(row.join('')); }
out.push('```', '');
out.push('### Campos e cidades', '');
T(['Mapa', 'Nível', 'Monstros', 'Chefe', 'Masmorra'], MAP_ORDER.filter((id) => !MAPS[id].dungeon).map((id) => { const m = MAPS[id]; return [m.town ? `**${m.n}** (cidade)` : m.n, m.town ? '—' : m.lv, m.spawns.map(([s, n]) => `${MONSTERS[s].n} ×${n}`).join(', ') || '—', m.boss ? `${MONSTERS[m.boss].n} (Nv. ${MONSTERS[m.boss].lv})` : '—', m.portals.filter((p) => p.at).map((p) => p.label).join(', ') || '—']; }));
out.push('### Masmorras', '');
T(['Andar', 'Nível', 'Monstros', 'Chefe'], MAP_ORDER.filter((id) => MAPS[id].dungeon).map((id) => { const m = MAPS[id]; return [m.n, m.lv, m.spawns.map(([s]) => MONSTERS[s].n).join(', '), m.boss ? MONSTERS[m.boss].n : '—']; }));
out.push('### Classes', '');
T(['Classe', 'Nível', 'Vem de', 'Armas', 'Habilidades'], Object.entries(CLASSES).map(([id, c]) => [`**${c.n}**`, ['Inicial', '1ª classe', 'Classe avançada'][c.tier], c.parent ? CLASSES[c.parent].n : c.tier === 1 ? 'Aprendiz' : '—', c.weapons.map((w) => WEAPON_NAMES[w]).join(', '), c.skills.map((s) => SKILLS[s].n).join(', ')]));
out.push('### Habilidades', '');
T(['Habilidade', 'Classe', 'Tipo', 'Máx.', 'Elemento', 'Efeito (nível máximo)'], Object.entries(SKILLS).map(([id, s]) => [s.n, (Object.values(CLASSES).find((c) => c.skills.includes(id)) || {}).n || '—', s.type, s.max, s.elem ? ELEM[s.elem].n : '—', s.desc(s.max)]));
out.push('### Bestiário', '');
T(['Monstro', 'Nv.', 'HP', 'ATQ', 'Elemento', 'Raça', 'Tam.', 'EXP', 'Essência'], mobs.sort((a, b) => a.lv - b.lv).map((m) => [m.boss ? `**${m.n}** 👑` : m.n, m.lv, m.hp, `${m.atk[0]}–${m.atk[1]}`, ELEM[m.elem].n, RACES[m.race], SIZES[m.size], m.exp, describeFx ? describeFx(ITEMS['ess_' + m.id].fx) : '']));
out.push('### Materiais (10 faixas de equipamento)', '');
T(['Faixa', 'Material', 'Nível'], MATERIALS.map((m, i) => [i, m.n || m[0], m.lv || m[1]]));
out.push('### Equipamentos únicos (drops de chefes e raros)', '');
T(['Item', 'Tipo', 'Nv.', 'Dropado por'], items.filter((i) => i.unique).map((i) => [i.n, i.type === 'weapon' ? WEAPON_NAMES[i.wtype] : i.type, i.lv || '—', mobs.filter((m) => m.drops.some(([d]) => d === i.id)).map((m) => m.n).join(', ') || '—']));
out.push('### Chapéus', '');
T(['Chapéu', 'Nv.', 'Dropado por'], items.filter((i) => i.type === 'head').map((i) => [i.n, i.lv || 1, mobs.filter((m) => m.drops.some(([d]) => d === i.id)).map((m) => m.n).join(', ') || 'Loja']));
out.push('### Mascotes', '');
T(['Monstro', 'Petisco', 'Bônus'], Object.entries(PETS).map(([id, p]) => [MONSTERS[id].n, ITEMS[p.item].n, p.d]));
out.push('### Curva de experiência (amostra)', '');
T(['Nível', 'EXP base p/ próximo', 'EXP classe (1ª classe)', 'EXP classe (avançada)'], [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 98].map((l) => [l, expNeed(l), l < 50 ? jobNeed(l, 1) : '—', l < 70 ? jobNeed(l, 2) : '—']));
process.stdout.write(out.join('\n'));
