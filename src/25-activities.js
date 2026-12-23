// ===== Atividades: pesca, coleta, baús escondidos, culinária, missões diárias, arena, eventos do mundo e montarias =====
// Tudo fica em p.act (salvo junto com o personagem). Tecla F interage, R monta, L abre a janela de atividades.

// ---------- itens novos ----------
// peixes: [id, nome, cor, raridade 0-4, onde]
const FISH = [
  ['botaVelha', 'Bota Velha', '#7a5a3a', 0, 'any'], ['peixinhoPrata', 'Peixinho Prateado', '#c8d8e8', 1, 'any'], ['bagreBigode', 'Bagre Bigodudo', '#8a7a5a', 1, 'doce'],
  ['carpaDourada', 'Carpa Dourada', '#ffc84a', 2, 'doce'], ['trutaArco', 'Truta Arco-Íris', '#ff9ac8', 2, 'doce frio'], ['enguiaFaisca', 'Enguia Faísca', '#ffe84a', 2, 'doce pantano'],
  ['piabaBrejo', 'Piaba do Brejo', '#8ab84a', 1, 'pantano'], ['sapoBagre', 'Bagre-Sapo', '#5a8a3a', 2, 'pantano'], ['sardinhaAzul', 'Sardinha Azul', '#4a8ad8', 1, 'mar'],
  ['baiacuEspinho', 'Baiacu Espinhoso', '#e8d070', 2, 'mar'], ['atumListrado', 'Atum Listrado', '#3a5a8a', 2, 'mar'], ['peixeEspada', 'Peixe-Espada', '#9ab8d8', 3, 'mar'],
  ['lulaNeon', 'Lula Neon', '#ff5ad8', 3, 'mar'], ['reiMares', 'Rei das Marés', '#2a8ac8', 4, 'mar'], ['bacalhauGelo', 'Bacalhau do Gelo', '#d8f0ff', 1, 'frio'],
  ['salmaoFiorde', 'Salmão do Fiorde', '#ff8a6a', 2, 'frio'], ['peixeCristal', 'Peixe de Cristal', '#bfefff', 3, 'frio magico'], ['tucunareSol', 'Tucunaré do Sol', '#ffb43b', 1, 'quente'],
  ['piranhaRubra', 'Piranha Rubra', '#d83a3a', 2, 'quente'], ['pirarucu', 'Pirarucu Ancestral', '#8a3a2a', 4, 'quente'], ['koiSakura', 'Koi Sakura', '#ffb0c8', 2, 'magico'],
  ['peixeLua', 'Peixe-Lua', '#e8e8ff', 3, 'magico'], ['peixeEstelar', 'Peixe Estelar', '#6a5ad8', 4, 'magico'], ['peixeBrasa', 'Peixe-Brasa', '#ff6a2a', 2, 'lava'],
  ['enguiaMagma', 'Enguia de Magma', '#ff3a1a', 3, 'lava'], ['serpenteFenix', 'Serpente Fênix', '#ffd04a', 4, 'lava'],
];
const RAR_N = ['Lixo', 'Comum', 'Incomum', 'Raro', 'Lendário'], RAR_C = ['#9a9a9a', '#e8e8e8', '#7be38f', '#5ab8ff', '#ffb43b'];
for (const [id, n, c, r] of FISH) {
  if (r === 0) defItem(id, { n, type: 'etc', price: 2, icon: { t: 'boots', c }, d: 'Alguém perdeu isso no rio... Não serve para nada (ou serve?).', fish: 0 });
  else U(id, n, [0, 40, 160, 700, 4000][r], { heal: [0, 40, 120, 320, 900][r], fish: r }, { t: 'fish', c }, `Peixe ${RAR_N[r].toLowerCase()}. Recupera ${[0, 40, 120, 320, 900][r]} HP cru, mas rende muito mais cozido.`);
}
const FISH_BY = Object.fromEntries(FISH.map((f) => [f[0], f]));
const RODS = [['varaBambu', 'Vara de Bambu', 1, 800, 1, '#c8a050'], ['varaCarvalho', 'Vara de Carvalho', 2, 9000, 25, '#8a5a3a'], ['varaMithril', 'Vara de Mithril', 3, 70000, 55, '#8fe8ff']];
for (const [id, n, t, price, lv, c] of RODS) defItem(id, { n, type: 'etc', price, icon: { t: 'rod', c }, rod: t, lv, d: `Vara de pesca nível ${t}${t > 1 ? ': morde mais rápido, zona de acerto maior e mais peixes raros' : ''}${t === 3 ? '. Permite pescar na lava' : ''}. Basta tê-la na bolsa e apertar F perto da água.` });
defItem('ervaDourada', { n: 'Erva Dourada', type: 'etc', price: 220, icon: { t: 'herb', c: '#ffd04a' }, d: 'Erva rara colhida nos campos. Ingrediente de culinária.' });
defItem('florLuz', { n: 'Flor de Luz', type: 'etc', price: 900, icon: { t: 'herb', c: '#bfefff' }, d: 'Flor que brilha no escuro. Ingrediente de pratos lendários.' });
// pratos: [id, nome, cor, efeito, duração (s), cura, ingredientes, descrição]
const COOK_RECIPES = [
  ['peixeAssado', 'Peixe Assado', '#d8904a', { vit: 3, hpRegenPct: 25 }, 600, 300, { fishAny: 2 }, '+3 VIT e +25% regeneração de HP'],
  ['bolinhoVento', 'Bolinho de Vento', '#9be6ff', { moveSpd: 12, flee: 10 }, 900, 0, { fishAny: 1, macaVerde: 2 }, '+12% movimento e +10 esquiva'],
  ['sopaPescador', 'Sopa do Pescador', '#e8c070', { maxHpPct: 8, def: 6 }, 900, 200, { fishAny: 1, cenoura: 1, ervaVerde: 1 }, '+8% HP máximo e +6 defesa'],
  ['sushiArcano', 'Sushi Arcano', '#ff8ab8', { int: 4, maxSpPct: 10, spRegenPct: 30 }, 900, 0, { fish2: 1, ervaAzul: 1 }, '+4 INT, +10% SP máximo e +30% regeneração de SP'],
  ['espetinhoBrasa', 'Espetinho em Brasa', '#ff6a3a', { atkPct: 6, crit: 5 }, 900, 0, { fish2: 1, ervaDourada: 1 }, '+6% ATQ e +5% crítico'],
  ['chaDourado', 'Chá Dourado', '#ffd04a', { matkPct: 6, int: 2 }, 900, 0, { ervaDourada: 2, mel: 1 }, '+6% ATQ mágico e +2 INT'],
  ['caldoFortuna', 'Caldo da Fortuna', '#7be38f', { dropPct: 15, zenyPct: 15 }, 900, 0, { fish2: 2, ervaDourada: 1 }, '+15% chance de drop e +15% zeny'],
  ['banqueteMar', 'Banquete das Marés', '#5ab8ff', { for: 4, agi: 4, vit: 4, int: 4, des: 4, sor: 4, expPct: 10 }, 1200, 500, { fish3: 1, ervaDourada: 1, florLuz: 1 }, '+4 em todos os atributos e +10% EXP'],
];
for (const [id, n, c, food, dur, heal, , d] of COOK_RECIPES) U(id, n, 2500, Object.assign({ food, dur }, heal ? { heal } : {}), { t: 'food', c }, `${heal ? `Recupera ${heal} HP. ` : ''}${d} por ${Math.round(dur / 60)} minutos.`);
// montarias: apito ensina; R monta
const MOUNTS = {
  javali: { n: 'Javali Robusto', mob: 'javali', spd: 30, sc: 1.25, price: 30000 },
  cervoMusgo: { n: 'Cervo Musgoso', mob: 'cervoMusgo', spd: 38, sc: 1.55, price: 90000 },
  loboCinza: { n: 'Lobo Cinzento', mob: 'loboCinza', spd: 42, sc: 1.25, tokens: 40 },
  javaliFerro: { n: 'Javali de Ferro', mob: 'javaliFerro', spd: 40, sc: 1.3, tokens: 60, def: 10 },
  loboSombrio: { n: 'Lobo das Sombras', mob: 'loboSombrio', spd: 50, sc: 1.25, tokens: 120 },
  cervoLunar: { n: 'Cervo Lunar', mob: 'cervoLunar', spd: 55, sc: 1.5, tokens: 200, glow: true },
};
for (const k in MOUNTS) { const M = MOUNTS[k]; if (!MONSTERS[M.mob]) { delete MOUNTS[k]; continue; } U('apito_' + k, 'Apito: ' + M.n, M.price || 5000, { mount: k }, { t: 'wing', c: MONSTERS[M.mob].sprite.c }, `Ensina a montaria ${M.n} (+${M.spd}% de movimento). Aperte R (ou o botão 🐎) para montar.`); }

// ---------- utilidades ----------
const BIO_FISH = { frio: ['tundra', 'pico', 'geleira', 'fiorde', 'floco'], quente: ['selva', 'savana', 'oasis', 'mangue', 'praia'], pantano: ['pantano', 'brejo', 'mangue', 'cristalPantano'], magico: ['lunar', 'estelar', 'celeste', 'sakura', 'jade', 'cristal', 'jardim', 'celestina'] };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const mapLv = (d) => Math.max(1, parseInt(String(d && d.lv)) || 1);

const Act = {
  nodes: [], fish: null, prompt: null, mountEnt: null, mounted: false, ev: null, evT: 240, stars: [],
  A() { const p = G.p; const a = p.act || (p.act = {}); a.fish = a.fish || {}; a.fishRec = a.fishRec || {}; a.chests = a.chests || []; a.mounts = a.mounts || []; a.tokens = a.tokens || 0; a.arenaBest = a.arenaBest || 0; a.cnt = a.cnt || {}; if (!a.daily || a.daily.day !== today()) a.daily = this.newDaily(); return a; },
  inc(k, n = 1) { const a = this.A(); a.cnt[k] = (a.cnt[k] || 0) + n; this.dailyProg(k, n); },
  // ---------- nós de coleta e baús ----------
  mesh(kind, o) {
    const map = G.map, y = map.heightAt(o.x, o.z), grp = new THREE.Group(); grp.position.set(o.x, y, o.z); grp.rotation.y = o.ry || 0;
    const name = kind === 'chest' ? 'prop_chest' : kind === 'ore' ? 'prop_ore' : 'prop_herb';
    if (M3D.has(name)) {
      const col = kind === 'ore' ? { ore: o.c } : kind === 'herb' ? { glow: o.c } : null;
      const mk = (parts) => { const m = new THREE.Mesh(M3D.staticGeo(name, parts, col), M3D.propMat()); m.castShadow = true; grp.add(m); return m; };
      if (kind === 'chest') { o.closed = mk(['body', 'lid']); o.open = mk(['body', 'lidopen']); o.open.visible = false; grp.scale.setScalar(0.9); } else { mk(['body']); grp.scale.setScalar(kind === 'ore' ? 1.1 : 1.3); }
    } else {
      const mat = new THREE.MeshLambertMaterial({ color: kind === 'chest' ? '#a0703a' : o.c, emissive: kind === 'herb' ? o.c : '#000', emissiveIntensity: 0.3 });
      const geo = kind === 'chest' ? new THREE.BoxGeometry(0.9, 0.6, 0.6) : kind === 'ore' ? new THREE.DodecahedronGeometry(0.45) : new THREE.ConeGeometry(0.25, 0.7, 6);
      const m = new THREE.Mesh(geo, mat); m.position.y = kind === 'herb' ? 0.35 : 0.3; grp.add(m); o.closed = m;
    }
    map.group.add(grp); o.obj = grp; return grp;
  },
  spawnNodes(id, d) {
    this.nodes = []; this.stars = [];
    if (d.town || d.trial || d.arena || d.endless) return;
    const map = G.map, r = mulberry32((d.seed || 1) * 7 + 913), L = mapLv(d), A = this.A();
    const spot = () => { for (let i = 0; i < 60; i++) { const k = map.spawnTiles[Math.floor(r() * map.spawnTiles.length)]; const x = (k % map.W) + 0.5, z = ((k / map.W) | 0) + 0.5; if (map.block[k] || map.portals && map.portals.some((q) => Math.hypot(q.x - x, q.z - z) < 6)) continue; if (this.nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 4)) continue; return { x, z }; } return null; };
    const cave = d.cave || d.dungeon, ot = Math.max(0, MATERIALS.filter((m) => m.lv <= L).length - 1);
    const herbs = cave ? 1 : 5, ores = cave ? 6 : 3;
    for (let i = 0; i < herbs + ores; i++) {
      const s = spot(); if (!s) continue; const kind = i < herbs ? 'herb' : 'ore';
      const c = kind === 'ore' ? MATERIALS[Math.min(ot, MATERIALS.length - 1)].c : ['#7be38f', '#5ab8ff', '#ffd04a'][Math.floor(r() * 3)];
      const n = { kind, x: s.x, z: s.z, c, t: ot, ry: r() * TAU, ready: true, back: 0 }; this.nodes.push(n); this.mesh(kind, n);
    }
    // baú escondido: um por mapa (uma vez só)
    if (!A.chests.includes(id)) { const s = spot(); if (s) { const n = { kind: 'chest', x: s.x, z: s.z, ry: r() * TAU, ready: true, L }; this.nodes.push(n); this.mesh('chest', n); } }
  },
  near(R = 2) { const h = G.hero.pos; let best = null, bd = R; for (const n of this.nodes) { if (!n.ready) continue; const dd = Math.hypot(n.x - h.x, n.z - h.z); if (dd < bd) { bd = dd; best = n; } } return best; },
  waterNear() {
    const m = G.map; if (!m || m.waterLevel < -50) return null; const h = G.hero.pos;
    for (let rr = 1; rr <= 3; rr++) for (let a = 0; a < 12; a++) { const x = h.x + Math.cos(a / 12 * TAU) * rr, z = h.z + Math.sin(a / 12 * TAU) * rr, tx = Math.floor(x), tz = Math.floor(z); if (tx < 0 || tz < 0 || tx >= m.W || tz >= m.H) continue; if (m.tile[m.ti(tx, tz)] === T_WATER) return { x, z }; }
    return null;
  },
  rod() { let best = 0; for (const [id, , t] of RODS) if (countItem(G.p, id)) best = Math.max(best, t); return best; },
  interact() {
    if (!G.running || G.paused || G.p.dead) return;
    if (this.fish) return this.fishPress();
    const n = this.near();
    if (n) return n.kind === 'chest' ? this.openChest(n) : this.gather(n);
    const w = this.waterNear();
    if (w) return this.startFish(w);
    UI.log('Nada para interagir aqui. Procure ervas ✿, minérios ◆, baús ou água (com uma vara de pesca).', 'sys');
  },
  gather(n) {
    const p = G.p, h = G.hero; this.dismount(); h.face(n.x - h.pos.x, n.z - h.pos.z, G.yaw); h.act('attack'); n.ready = false; n.back = G.now + 150; n.obj.visible = false;
    let got = [];
    if (n.kind === 'herb') {
      const v = Math.random(), magic = BIO_FISH.magico.includes(G.map.def.biome);
      const id = v < (magic ? 0.12 : 0.04) ? 'florLuz' : v < 0.2 ? 'ervaDourada' : v < 0.5 ? 'ervaAzul' : 'ervaVerde';
      const q = id === 'ervaVerde' ? 2 + Math.floor(Math.random() * 2) : 1; addItem(p, id, q); got.push([id, q]);
      G.fx.burst({ x: n.x, y: n.obj.position.y + 0.6, z: n.z }, '#9bff8a', 14, 1, 0.6, 0.3, 1.5);
    } else {
      const t = Math.min(9, n.t + (Math.random() < 0.06 ? 1 : 0)), q = 1 + (Math.random() < 0.4 ? 1 : 0); addItem(p, 'ore' + t, q); got.push(['ore' + t, q]);
      if (Math.random() < 0.15) { addItem(p, 'oridecon', 1); got.push(['oridecon', 1]); }
      G.fx.burst({ x: n.x, y: n.obj.position.y + 0.5, z: n.z }, MATERIALS[t].c, 16, 1.4, 0.7, 0.3, 2); G.shake && G.shake(0.1);
    }
    Audio.fx('pickup'); this.inc('gather');
    UI.log(`${n.kind === 'herb' ? '🌿 Colheu' : '⛏️ Minerou'}: ${got.map(([id, q]) => `${ITEMS[id].n} ×${q}`).join(', ')}.`, 'rare'); UI.dirty = true;
  },
  openChest(n) {
    const p = G.p, A = this.A(), h = G.hero, L = n.L; this.dismount(); n.ready = false; h.face(n.x - h.pos.x, n.z - h.pos.z, G.yaw);
    A.chests.push(G.map.id); this.inc('chest');
    if (n.open) { n.closed.visible = false; n.open.visible = true; }
    // às vezes é um mímico!
    const mim = Object.keys(MONSTERS).filter((k) => MONSTERS[k].sprite.t === 'mimic' && !MONSTERS[k].boss).sort((a, b) => Math.abs(MONSTERS[a].lv - L) - Math.abs(MONSTERS[b].lv - L))[0];
    if (mim && Math.random() < 0.12) {
      n.obj.visible = false; const m = G.spawnMob(mim, n.x, n.z, false); m.state = 'chase';
      UI.banner('É um Mímico!', 'O baú tinha dentes...'); Audio.fx('boss'); G.save(); return;
    }
    const z = Math.round(150 * L * (1 + Math.random())); p.zeny += z;
    const pot = L < 20 ? 'pocaoLaranja' : L < 45 ? 'pocaoAmarela' : L < 70 ? 'pocaoBranca' : 'pocaoDivina', q = 3 + Math.floor(Math.random() * 3);
    addItem(p, pot, q); let extra = '';
    const uq = Object.keys(ITEMS).filter((id) => ITEMS[id].unique && (ITEMS[id].lv || 1) <= L + 5);
    if (uq.length && Math.random() < 0.3) { const id = uq[Math.floor(Math.random() * uq.length)]; addItem(p, id, 1); extra = `<br>✨ <b>${ITEMS[id].n}</b>!`; }
    else { const t = Math.max(0, MATERIALS.filter((m) => m.lv <= L).length - 1); addItem(p, 'ore' + t, 3); extra = `<br>${ITEMS['ore' + t].n} ×3`; }
    if (Math.random() < 0.25) { addItem(p, 'ervaDourada', 2); extra += '<br>Erva Dourada ×2'; }
    G.fx.levelUp({ x: n.x, y: n.obj.position.y, z: n.z }, '#ffd04a'); Audio.fx('levelup'); G.save();
    UI.dialog('🎁 Baú escondido!', `Você encontrou um baú esquecido em <b>${G.map.def.n}</b>:<br><br>💰 ${fmt(z)} zeny<br>${ITEMS[pot].n} ×${q}${extra}<br><br><span class="small">Baús encontrados: ${A.chests.length}</span>`, [{ t: 'Ótimo!' }]);
    UI.dirty = true;
  },
  // ---------- pesca ----------
  startFish(w) {
    const t = this.rod(), lava = G.map.def.lava;
    if (!t) return UI.log('🎣 Você precisa de uma vara de pesca. O Pescador Davi vende varas na cidade.', 'warn');
    if (lava && t < 3) return UI.log('🔥 Só uma Vara de Mithril aguenta pescar na lava.', 'warn');
    this.dismount(); G.path = null; G.action = null; if (G.hero.sitting) G.toggleSit();
    const h = G.hero; h.face(w.x - h.pos.x, w.z - h.pos.z, G.yaw); h.act('cast');
    const y = G.map.waterLevel + 0.05, bob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshLambertMaterial({ color: '#ff4a4a', emissive: '#ff2a2a', emissiveIntensity: 0.3 }));
    bob.position.set(w.x, y, w.z); G.map.group.add(bob);
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#f4f4f4' })); ln.frustumCulled = false; G.map.group.add(ln);
    this.fish = { ln, st: 'wait', t: G.now + rand(1.6, 4.5) / (1 + (t - 1) * 0.25), w, bob, y, hx: h.pos.x, hz: h.pos.z, rod: t };
    Audio.fx('click'); UI.log('🎣 Você lança a linha... espere o peixe morder e aperte F (ou toque no botão).', 'sys');
  },
  pickFish() {
    const d = G.map.def, b = d.biome || '', t = this.fish.rod, groups = ['any'];
    if (d.lava) groups.push('lava'); else if (d.water) groups.push('mar'); else groups.push('doce');
    for (const g in BIO_FISH) if (BIO_FISH[g].includes(b)) groups.push(g);
    const pool = FISH.filter((f) => f[4].split(' ').some((g) => groups.includes(g)) && (d.lava ? f[4].includes('lava') || f[3] === 0 : true));
    const W = [6 - t * 1.5, 50, 24 + t * 4, 7 + t * 3, 1 + t * 1.2], tot = pool.reduce((a, f) => a + W[f[3]], 0);
    let v = Math.random() * tot; for (const f of pool) { v -= W[f[3]]; if (v <= 0) return f; } return pool[0];
  },
  fishPress() {
    const F = this.fish; if (!F) return;
    if (F.st === 'wait') { UI.log('Cedo demais! O peixe fugiu.', 'warn'); return this.endFish(); }
    if (F.st !== 'bite') return;
    const inZone = Math.abs(F.cur - F.zc) < F.zw / 2;
    if (inZone) { F.hits++; Audio.fx('hit'); F.zc = rand(0.2, 0.8); if (F.hits >= F.need) return this.catchFish(); }
    else { F.miss++; Audio.fx('miss'); if (F.miss >= 3) { UI.log(`O ${F.f[3] >= 3 ? 'peixe enorme' : 'peixe'} escapou...`, 'warn'); return this.endFish(); } }
    this.drawBar();
  },
  catchFish() {
    const F = this.fish, A = this.A(), [id, n, , r] = F.f, size = Math.round((10 + r * 18) * rand(0.7, 1.5));
    addItem(G.p, id, 1); A.fish[id] = (A.fish[id] || 0) + 1; const rec = size > (A.fishRec[id] || 0); if (rec) A.fishRec[id] = size;
    if (r > 0) this.inc('fish');
    G.fx.burst({ x: F.w.x, y: F.y + 0.3, z: F.w.z }, '#bfefff', 20, 2, 0.8, 0.3, 2); Audio.fx(r >= 3 ? 'levelup' : 'pickup');
    UI.float(G.hero.pos.clone().setY(G.hero.pos.y + 2.2), `🐟 ${n}`, r >= 3 ? 'crit' : 'heal');
    UI.log(`🐟 Pescou: <b style="color:${RAR_C[r]}">${n}</b> (${RAR_N[r]}, ${size} cm)${rec ? ' — novo recorde!' : ''}`, r >= 3 ? 'boss' : 'rare');
    if (r === 4) UI.banner('🐟 Peixe lendário!', n);
    this.endFish(); Achievements.check && Achievements.check(); UI.dirty = true;
  },
  endFish() { const F = this.fish; if (!F) return; if (F.bob) { G.map.group.remove(F.bob); F.bob.geometry.dispose(); F.bob.material.dispose(); } if (F.ln) { G.map.group.remove(F.ln); F.ln.geometry.dispose(); F.ln.material.dispose(); } this.fish = null; $('#fishbar').style.display = 'none'; },
  drawBar() {
    const F = this.fish, el = $('#fishbar'); if (!F || F.st !== 'bite') { el.style.display = 'none'; return; }
    el.style.display = 'block';
    el.querySelector('.zone').style.cssText = `left:${(F.zc - F.zw / 2) * 100}%;width:${F.zw * 100}%`;
    el.querySelector('.cur').style.left = `${F.cur * 100}%`;
    el.querySelector('.lbl').innerHTML = `Fisgou! Aperte <b>F</b> / toque aqui na zona verde — ${'●'.repeat(F.hits)}${'○'.repeat(F.need - F.hits)} ${'✖'.repeat(F.miss)}`;
  },
  updFish(dt) {
    const F = this.fish; if (!F) return; const h = G.hero.pos;
    if (Math.hypot(h.x - F.hx, h.z - F.hz) > 0.6 || G.p.dead || G.action) { UI.log('Você recolheu a linha.', 'sys'); return this.endFish(); }
    F.bob.position.y = F.y + Math.sin(G.now * 3) * 0.04 - (F.st === 'bite' ? 0.1 + Math.abs(Math.sin(G.now * 14)) * 0.08 : 0);
    { const ps = F.ln.geometry.attributes.position, dx = F.w.x - h.x, dz = F.w.z - h.z, dl = Math.hypot(dx, dz) || 1; ps.setXYZ(0, h.x + dx / dl * 0.55, h.y + 1.25, h.z + dz / dl * 0.55); ps.setXYZ(1, F.bob.position.x, F.bob.position.y + 0.1, F.bob.position.z); ps.needsUpdate = true; }
    if (F.st === 'wait' && G.now > F.t) {
      F.st = 'bite'; F.f = this.pickFish(); const r = F.f[3];
      F.need = r >= 4 ? 3 : r >= 2 ? 2 : 1; F.hits = 0; F.miss = 0; F.zc = rand(0.25, 0.75); F.zw = Math.max(0.1, 0.3 - r * 0.04 + F.rod * 0.035); F.sp = 0.9 + r * 0.35; F.ph = Math.random() * 6; F.until = G.now + 7 + F.need * 2;
      Audio.fx('boss'); G.fx.burst({ x: F.w.x, y: F.y + 0.1, z: F.w.z }, '#ffffff', 12, 1.5, 0.5, 0.2, 1);
    }
    if (F.st === 'bite') { F.cur = 0.5 + 0.5 * Math.sin(G.now * F.sp * TAU * 0.5 + F.ph); this.drawBar(); if (G.now > F.until) { UI.log('O peixe se soltou do anzol.', 'warn'); this.endFish(); } }
  },
  // ---------- culinária ----------
  ingCount(k) {
    const p = G.p;
    if (k.startsWith('fish')) { const min = k === 'fishAny' ? 1 : +k.slice(4); return p.inv.filter((e) => ITEMS[e.id].fish >= min).reduce((a, e) => a + (e.qty || 1), 0); }
    return countItem(p, k);
  },
  ingName(k) { return k === 'fishAny' ? 'Peixe (qualquer)' : k.startsWith('fish') ? `Peixe ${RAR_N[+k.slice(4)].toLowerCase()} ou melhor` : ITEMS[k].n; },
  cook(rid) {
    const R = COOK_RECIPES.find((r) => r[0] === rid), need = R[6], p = G.p;
    for (const k in need) if (this.ingCount(k) < need[k]) return UI.log('Faltam ingredientes.', 'warn');
    for (const k in need) {
      if (k.startsWith('fish')) { const min = k === 'fishAny' ? 1 : +k.slice(4); let left = need[k]; const es = p.inv.filter((e) => ITEMS[e.id].fish >= min).sort((a, b) => ITEMS[a.id].fish - ITEMS[b.id].fish); for (const e of es) { const q = Math.min(left, e.qty || 1); removeInv(p, e, q); left -= q; if (!left) break; } }
      else takeItem(p, k, need[k]);
    }
    const q = 1 + (Math.random() < 0.2 ? 1 : 0); addItem(p, rid, q); this.inc('cook');
    Audio.fx('levelup'); G.fx.burst(G.hero.pos.clone().setY(G.hero.pos.y + 1), R[2], 16, 1.2, 0.6, 0.3, 1.5);
    UI.log(`🍳 Você cozinhou ${R[1]}${q > 1 ? ' ×2 (capricho!)' : ''}.`, 'rare'); UI.render('cozinha'); UI.dirty = true;
  },
  // ---------- missões diárias ----------
  DAILY: { kill: ['Derrote {n} monstros', 60], elite: ['Derrote {n} monstros de elite ou chefes', 2], fish: ['Pesque {n} peixes', 5], gather: ['Colete {n} ervas ou minérios', 6], cook: ['Cozinhe {n} pratos', 2], arena: ['Vença {n} ondas na Arena', 5], use: ['Use {n} consumíveis', 10], chest: ['Encontre {n} baú escondido', 1], event: ['Complete {n} evento do mundo', 1] },
  newDaily() {
    const day = today(), r = mulberry32([...day].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0), keys = Object.keys(this.DAILY).filter((k) => k !== 'chest'), list = [];
    while (list.length < 3) { const k = keys.splice(Math.floor(r() * keys.length), 1)[0]; list.push({ k, need: this.DAILY[k][1], n: 0, done: false }); }
    return { day, list, bonus: false };
  },
  dailyProg(k, n) {
    const a = G.p.act; if (!a || !a.daily) return;
    for (const m of a.daily.list) if (m.k === k && !m.done) {
      m.n = Math.min(m.need, m.n + n);
      if (m.n >= m.need) { m.done = true; this.dailyReward(m); }
    }
  },
  dailyReward(m) {
    const p = G.p, a = this.A(), z = 400 * p.baseLv; p.zeny += z; a.tokens += 3;
    G.gainExp(Math.round(expNeed(Math.min(98, p.baseLv)) * 0.06), Math.round(jobNeed(Math.min(p.jobLv, 60), CLASSES[p.cls].tier) * 0.06));
    UI.banner('📜 Missão diária concluída!', this.DAILY[m.k][0].replace('{n}', m.need)); Audio.fx('levelup');
    UI.log(`📜 Diária concluída: +${fmt(z)} zeny, +3 medalhas e EXP.`, 'rare');
    if (!a.daily.bonus && a.daily.list.every((x) => x.done)) { a.daily.bonus = true; a.tokens += 5; addItem(p, 'banquete', 1); UI.log('🌟 Todas as diárias de hoje! Bônus: +5 medalhas e um Banquete Real.', 'boss'); }
    G.save();
  },
  // ---------- arena ----------
  arenaTalk() {
    const a = this.A();
    UI.dialog('Mestra da Arena Valquíria', `Bem-vindo(a) ao <b>Coliseu</b>! Ondas de monstros do seu nível, cada vez mais fortes. A cada onda vencida você ganha <b>medalhas</b>, e a cada 5 ondas enfrenta um campeão.<br><br>Seu recorde: <b>onda ${a.arenaBest}</b> · Medalhas: <b>${a.tokens}</b> 🏅`, [
      { t: '⚔️ Entrar na Arena', f: () => this.arenaEnter() }, { t: '🏅 Loja de medalhas', f: () => this.shopTokens() }, { t: 'Depois' }]);
  },
  TOKEN_SHOP: [['banquete', 1, 6], ['elixirVida', 2, 5], ['pergaminhoProtecao', 1, 8], ['oridecon', 5, 4], ['ervaDourada', 3, 3], ['florLuz', 1, 6], ['varaMithril', 1, 40], ['__unique', 1, 35]],
  shopTokens() {
    const a = this.A(), list = this.TOKEN_SHOP.concat(Object.keys(MOUNTS).filter((k) => MOUNTS[k].tokens).map((k) => ['apito_' + k, 1, MOUNTS[k].tokens]));
    const html = `<div class="small">Medalhas: <b>${a.tokens}</b> 🏅 — ganhe na Arena, nas diárias e nos eventos.</div><div class="list">${list.map(([id, q, c], i) => `<div class="row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:3px 0"><span>${id === '__unique' ? '🎁 Equipamento único aleatório' : `${ITEMS[id].n}${q > 1 ? ' ×' + q : ''}`}${id.startsWith('apito_') && a.mounts.includes(id.slice(6)) ? ' ✓' : ''}</span><button class="mini" data-tk="${i}" ${a.tokens < c ? 'disabled' : ''}>${c} 🏅</button></div>`).join('')}</div>`;
    UI.dialog('🏅 Loja de medalhas', html, [{ t: 'Fechar' }]);
    document.querySelectorAll('#dialog [data-tk]').forEach((b) => (b.onclick = () => {
      const [id, q, c] = list[+b.dataset.tk]; if (a.tokens < c) return; a.tokens -= c;
      let got = id;
      if (id === '__unique') { const uq = Object.keys(ITEMS).filter((k) => ITEMS[k].unique && (ITEMS[k].lv || 1) <= G.p.baseLv + 5); got = uq[Math.floor(Math.random() * uq.length)] || 'banquete'; }
      addItem(G.p, got, q); Audio.fx('pickup'); UI.log(`🏅 Trocou ${c} medalhas por ${ITEMS[got].n}${q > 1 ? ' ×' + q : ''}.`, 'rare'); UI.dirty = true; G.save(); this.shopTokens();
    }));
  },
  arenaEnter() {
    const town = G.map.def.town ? G.map.id : G.p.save, id = 'coliseu';
    MAPS[id] = Object.assign({}, BIOMES.canion, { id, n: 'Coliseu de Aurora', dungeon: 'arena', endless: true, arena: true, lv: String(G.p.baseLv), size: 40, seed: 5151, portals: [{ to: town, side: 'S' }], spawns: [], boss: null, biome: 'canion', music: 'boss' });
    Audio.fx('portal'); G.loadMap(id); G.arena = { town, wave: 0, left: 0, boss: null };
    UI.log('⚔️ Arena: sobreviva às ondas! Saia pelo portal ao sul quando quiser (as medalhas ficam com você).', 'boss');
    G.after(3, () => this.arenaNext());
  },
  arenaNext() {
    const R = G.arena; if (!R || !G.map.def.arena) return;
    R.wave++; const w = R.wave, L = clamp(G.p.baseLv - 3 + Math.floor(w * 1.2), 1, 99);
    const pool = Object.keys(MONSTERS).filter((k) => { const m = MONSTERS[k]; return !m.boss && m.lv >= L - 9 && m.lv <= L + 1; });
    const mk = (id, o) => { const s = G.map.randomSpawn(G.hero.pos, 7); const m = makeMob(G.scene, id, s.x, s.z, o); G.mobs.push(m); m.state = 'chase'; m.arena = true; m.update(0, G.map, G.now); return m; };
    if (w % 5 === 0) {
      const bs = ALL_BOSSES.filter((b) => MONSTERS[b].lv <= L + 8).sort((a, b) => MONSTERS[b].lv - MONSTERS[a].lv).slice(0, 6), id = bs[Math.floor(Math.random() * bs.length)] || ALL_BOSSES[0];
      R.boss = mk(id, { hpMul: 0.7 + w * 0.03, expMul: 1.5 }); R.left = 1;
      UI.banner(`⚔️ Onda ${w} — Campeão!`, MONSTERS[id].n);
    } else {
      const n = 4 + Math.min(10, w); R.left = n;
      for (let i = 0; i < n; i++) mk(pool[Math.floor(Math.random() * pool.length)] || 'javali', { hpMul: 1 + w * 0.04, atkMul: 1 + w * 0.02, elite: Math.random() < 0.03 + w * 0.005 });
      UI.banner(`⚔️ Onda ${w}`, 'Coliseu de Aurora');
    }
    Audio.fx('boss'); UI.dirty = true;
  },
  arenaKill(m) {
    const R = G.arena; if (!R || !m.arena || !G.map.def.arena) return;
    R.left--; if (R.left > 0) { UI.dirty = true; return; }
    const a = this.A(), w = R.wave, tk = 1 + Math.floor(w / 5) + (w % 5 === 0 ? 3 : 0), z = 60 * G.p.baseLv * (1 + w * 0.1) | 0;
    a.tokens += tk; G.p.zeny += z; if (w > a.arenaBest) a.arenaBest = w; this.dailyProg('arena', 1);
    UI.log(`🏅 Onda ${w} vencida: +${tk} medalhas, +${fmt(z)} zeny.`, 'rare'); Audio.fx('levelup'); G.fx.levelUp(G.hero.pos, '#ffd04a');
    if (w % 5 === 0) { const p = G.p; p.hp = Math.min(G.D.maxHp, p.hp + G.D.maxHp * 0.5); p.sp = Math.min(G.D.maxSp, p.sp + G.D.maxSp * 0.5); UI.log('💚 Descanso de campeão: recupera 50% de HP e SP.', 'sys'); }
    G.after(4, () => this.arenaNext()); UI.dirty = true;
  },
  // ---------- eventos do mundo ----------
  EVENTS: {
    ouro: { n: '✨ Slime Dourado!', d: 'Um slime dourado apareceu por perto. Derrote-o antes que fuja!' },
    estrelas: { n: '🌠 Chuva de Estrelas', d: 'Estrelas caem do céu! Encoste nelas para pegar EXP e zeny.' },
    invasao: { n: '⚠️ Invasão!', d: 'Monstros de elite cercam você. Derrote todos!' },
  },
  startEvent(k) {
    const d = G.map.def, L = mapLv(d), h = G.hero.pos;
    k = k || ['ouro', 'estrelas', 'invasao'][Math.floor(Math.random() * 3)];
    this.ev = { k, until: G.now + (k === 'estrelas' ? 35 : 75), left: 0, mobs: [] };
    UI.banner(this.EVENTS[k].n, this.EVENTS[k].d); Audio.fx('boss'); UI.log(`${this.EVENTS[k].n} ${this.EVENTS[k].d}`, 'boss');
    if (k === 'ouro') {
      const s = G.map.randomSpawn(h, 6), m = makeMob(G.scene, 'gotaMel', s.x, s.z, { hpMul: 4 + L * 0.3, expMul: 6 }); m.tint = '#ffd700'; m.golden = true; G.mobs.push(m); m.update(0, G.map, G.now);
      this.ev.mobs.push(m); this.ev.left = 1;
    } else if (k === 'invasao') {
      const ids = d.spawns.map((s) => s[0]).filter((id) => MONSTERS[id]); const n = 7;
      for (let i = 0; i < n; i++) { const a = i / n * TAU, x = clamp(h.x + Math.cos(a) * 8, 2, G.map.W - 2), z = clamp(h.z + Math.sin(a) * 8, 2, G.map.H - 2); if (G.map.blocked(x, z)) continue; const m = makeMob(G.scene, ids[i % ids.length] || 'javali', x, z, { elite: i % 3 === 0 }); m.state = 'chase'; m.inv = true; G.mobs.push(m); m.update(0, G.map, G.now); this.ev.mobs.push(m); this.ev.left++; }
    }
  },
  endEvent(ok) {
    const E = this.ev; if (!E) return; this.ev = null; this.evT = G.p.playTime + rand(300, 480);
    for (const m of E.mobs) if (!m.dead && (m.golden)) { m.dead = true; m.hp = 0; G.fx.burst(m.pos.clone().setY(m.pos.y + 0.5), '#ffd700', 16, 1.5, 0.6, 0.3, 1.5); }
    for (const s of this.stars) this.killStar(s); this.stars = [];
    if (ok) { this.A().tokens += 2; this.dailyProg('event', 1); this.inc('events'); UI.log('🏅 Evento concluído: +2 medalhas.', 'rare'); }
    else if (E.k === 'ouro') UI.log('O Slime Dourado fugiu...', 'warn');
    UI.dirty = true;
  },
  killStar(s) { G.map.group.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); },
  updEvent(dt) {
    const d = G.map && G.map.def; if (!d) return; const p = G.p;
    if (!this.ev) { if (!d.town && !d.endless && !d.trial && p.playTime > this.evT && G.mobs.some((m) => !m.dead)) this.startEvent(); return; }
    const E = this.ev;
    if (E.k === 'estrelas') {
      if (G.now < E.until && Math.random() < dt * 2.2) {
        const h = G.hero.pos, x = clamp(h.x + rand(-9, 9), 2, G.map.W - 2), z = clamp(h.z + rand(-9, 9), 2, G.map.H - 2);
        if (!G.map.blocked(x, z)) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshBasicMaterial({ color: '#ffe98a' })); const gy = G.map.heightAt(x, z) + 0.5; m.position.set(x, gy + 14, z); G.map.group.add(m); this.stars.push({ m, x, z, gy, life: 18 }); }
      }
      const h = G.hero.pos;
      for (const s of this.stars) {
        s.m.rotation.y += dt * 3; if (s.m.position.y > s.gy) { s.m.position.y = Math.max(s.gy, s.m.position.y - dt * 16); if (s.m.position.y === s.gy) G.fx.burst({ x: s.x, y: s.gy, z: s.z }, '#ffe98a', 10, 1.2, 0.5, 0.25, 1.2); }
        s.life -= dt;
        if (s.m.position.y === s.gy && Math.hypot(h.x - s.x, h.z - s.z) < 1.4) { s.got = true; const L = Math.min(98, p.baseLv); G.gainExp(Math.round(expNeed(L) * 0.006), Math.round(jobNeed(Math.min(p.jobLv, 60), CLASSES[p.cls].tier) * 0.006)); p.zeny += 20 * L; Audio.fx('pickup'); UI.float(new THREE.Vector3(s.x, s.gy + 1, s.z), '★', 'heal'); E.got = (E.got || 0) + 1; }
      }
      this.stars = this.stars.filter((s) => { if (s.got || s.life <= 0) { this.killStar(s); return false; } return true; });
      if (G.now > E.until && !this.stars.length) this.endEvent((E.got || 0) >= 5);
    } else {
      if (G.now > E.until) return this.endEvent(false);
      if (E.mobs.every((m) => m.dead)) this.endEvent(true);
    }
  },
  onKill(m) {
    if (m.golden) { const p = G.p, L = mapLv(G.map.def), z = 800 * L; p.zeny += z; addItem(p, 'ervaDourada', 2); if (Math.random() < 0.5) addItem(p, 'oridecon', 2); UI.log(`✨ Slime Dourado derrotado! +${fmt(z)} zeny.`, 'boss'); G.fx.levelUp(m.pos, '#ffd700'); }
    if (!m.pet && !m.summon) this.dailyProg('kill', 1);
    if (m.elite || m.def.boss) this.dailyProg('elite', 1);
    this.arenaKill(m);
  },
  tracker() {
    let s = '';
    const R = G.arena; if (R && G.map && G.map.def.arena) s += `<div class="fendatr">⚔️ Arena: onda <b>${Math.max(1, R.wave)}</b> — restam <b>${Math.max(0, R.left)}</b> · 🏅 ${this.A().tokens}</div>`;
    const E = this.ev; if (E) s += `<div class="fendatr">${this.EVENTS[E.k].n} ${E.k === 'estrelas' ? `★ ${E.got || 0}` : E.k === 'invasao' ? `restam <b>${E.mobs.filter((m) => !m.dead).length}</b>` : ''} · ${Math.max(0, Math.ceil(E.until - G.now))}s</div>`;
    const a = G.p && G.p.act; if (a && a.daily && !a.daily.bonus && G.map && !G.map.def.endless) s += a.daily.list.filter((m) => !m.done).slice(0, 3).map((m) => `<div class="small">📜 ${this.DAILY[m.k][0].replace('{n}', m.need)}: <b>${m.n}/${m.need}</b></div>`).join('');
    return s;
  },
  // ---------- montarias ----------
  toggleMount() {
    const a = this.A();
    if (this.mounted) return this.dismount(true);
    if (!a.mounts.length) return UI.log('🐎 Você ainda não tem montaria. A Domadora Íris vende apitos na cidade, e a Arena troca outros por medalhas.', 'warn');
    if (G.p.dead || G.casting || this.fish) return;
    if (!a.mount || !a.mounts.includes(a.mount)) a.mount = a.mounts[0];
    if (G.hero.sitting) G.toggleSit();
    this.mounted = true; this.makeMountEnt(); G.recalc(); Audio.fx('portal'); G.fx.burst(G.hero.pos.clone().setY(G.hero.pos.y + 0.6), '#ffffff', 14, 1.5, 0.6, 0.3, 1.2);
    UI.log(`🐎 Montou: ${MOUNTS[a.mount].n} (+${MOUNTS[a.mount].spd}% movimento). Atacar ou usar habilidades desmonta.`, 'sys');
  },
  makeMountEnt() {
    this.dropMountEnt(); if (!this.mounted || !G.map) return; const M = MOUNTS[this.A().mount], h = G.hero.pos;
    const e = makeMob(G.scene, M.mob, h.x, h.z, { pet: true }), k = M.sc;
    if (e.is3d) { e.inst.root.scale.multiplyScalar(k); } else { e.w *= k; }
    e.h *= k; e.mountK = k; this.mountEnt = e; e.update(0, G.map, G.now);
  },
  dropMountEnt() { if (this.mountEnt) { this.mountEnt.dispose(); this.mountEnt = null; } },
  dismount(msg) { if (!this.mounted) return; this.mounted = false; this.dropMountEnt(); if (G.hero) { G.hero.mounted = false; } G.recalc(); if (msg) UI.log('Você desmontou.', 'sys'); },
  updMount(dt) {
    const h = G.hero; if (!h) return;
    if (this.mounted && (G.p.dead || G.casting || (G.action && G.action.type === 'attack' && G.action.target && Math.hypot(G.action.target.pos.x - h.pos.x, G.action.target.pos.z - h.pos.z) < 3))) return this.dismount();
    h.mounted = this.mounted;
    const e = this.mountEnt; if (!e) return;
    e.pos.x = h.pos.x; e.pos.z = h.pos.z; e.moving = h.moving; e.dir = h.yaw || 0; e.left = h.left;
    e.update(dt, G.map, G.now);
    if (e.is3d && h.yaw !== undefined) { e.yaw = h.yaw; e.root.rotation.y = h.yaw; }
    const lift = e.h * (e.is3d ? (MONSTERS[MOUNTS[this.A().mount].mob].sprite.t === 'boar' ? 0.72 : 0.55) : 0.5); // javali tem o lombo alto
    if (h.root) h.root.position.y += lift; else if (h.sprite) h.sprite.position.y += lift;
  },
  // ---------- janela ----------
  tab: 'diarias',
};

// ---------- itens e mapas: integração ----------
Ev.on('map', (id, d) => {
  if (!G.p) return;
  Act.endFish && Act.fish && Act.endFish(); Act.ev && Act.endEvent(false);
  if (!d.arena) G.arena = null;
  Act.spawnNodes(id, d);
  if (Act.mounted) G.after(0.05, () => Act.makeMountEnt());
});
Ev.on('kill', (m) => Act.onKill(m));
Ev.on('use', () => Act.dailyProg('use', 1));
{
  // nós voltam a crescer
  const _up = G.update;
  G.update = function (dt) {
    _up.apply(this, arguments);
    if (!this.running || !this.map || !this.p) return;
    for (const n of Act.nodes) if (!n.ready && n.kind !== 'chest' && this.now > n.back) { n.ready = true; n.obj.visible = true; }
    Act.updFish(dt); Act.updEvent(dt); Act.updMount(dt);
    // aviso de interação
    const busy = this.p.dead || $('#dialog').style.display !== 'none' && $('#dialog').style.display !== '', n = busy ? null : Act.near(), w = !busy && !n && !Act.fish && Act.waterNear(), el = $('#actprompt'), btn = $('#ab-act');
    const txt = Act.fish ? (Act.fish.st === 'bite' ? '🎣 Puxar!' : '🎣 Esperando...') : n ? (n.kind === 'chest' ? '🎁 Abrir baú' : n.kind === 'ore' ? '⛏️ Minerar' : n.kind === 'marco' ? '🗿 Mirante' : '🌿 Colher') : w && !this.map.def.town ? '🎣 Pescar' : '';
    if (txt !== Act.prompt) { Act.prompt = txt; el.innerHTML = txt ? `<b>F</b> ${txt}` : ''; el.style.display = txt ? 'block' : 'none'; btn.style.display = txt ? 'block' : 'none'; btn.textContent = txt ? txt.split(' ')[0] : '✋'; }
  };
  // escada de velocidade da montaria
  const _cs = calcStats;
  calcStats = function (p, buffs, ...rest) { if (Act.mounted && p.act && MOUNTS[p.act.mount]) { const M = MOUNTS[p.act.mount]; buffs = (buffs || []).concat([{ fx: Object.assign({ moveSpd: M.spd }, M.def ? { def: M.def } : {}) }]); } return _cs(p, buffs, ...rest); };
  // habilidades desmontam
  const _ex = G.execSkill; G.execSkill = function () { Act.dismount(); return _ex.apply(this, arguments); };
  const _die = G.die; G.die = function () { Act.dismount(); Act.endFish(); return _die.apply(this, arguments); };
  // apitos ensinam montarias
  const _use = G.useItem;
  G.useItem = function (e) {
    const it = ITEMS[e.id];
    if (it && it.mount) { const a = Act.A(); if (a.mounts.includes(it.mount)) return UI.log('Você já tem essa montaria.', 'warn'); a.mounts.push(it.mount); a.mount = it.mount; removeInv(this.p, e, 1); UI.banner('🐎 Nova montaria!', MOUNTS[it.mount].n + ' — aperte R para montar'); Audio.fx('levelup'); UI.dirty = true; Achievements.check && Achievements.check(); this.save(); return; }
    return _use.apply(this, arguments);
  };
  // modelo do herói sentado na montaria
  for (const C of [typeof Hero3D !== 'undefined' && Hero3D, typeof HeroEntity !== 'undefined' && HeroEntity]) {
    if (!C || C.prototype._actWrap) continue; C.prototype._actWrap = true;
    const _u = C.prototype.update;
    C.prototype.update = function (dt, map) { if (!this.mounted) return _u.call(this, dt, map); const s = this.sitting, m = this.moving; this.sitting = true; this.moving = false; _u.call(this, dt, map); this.sitting = s; this.moving = m; };
  }
  // limpa ondas da arena
  const _km = G.killMob; G.killMob = function (m) { const r = _km.apply(this, arguments); if (this.map && this.map.def.arena) this.respawnQ = this.respawnQ.filter((q) => false); return r; };
  const _tr = Endless.tracker; Endless.tracker = function () { return _tr.call(this) + Act.tracker(); };
}

// ---------- NPCs na cidade ----------
{
  const _sp = G.spawnNpcs;
  G.spawnNpcs = function () {
    _sp.apply(this, arguments);
    const cx = this.map.W / 2, cz = this.map.H / 2;
    const extra = [
      { id: 'pescador', n: 'Pescador Davi', x: cx - 16.5, z: cz + 11.5, look: { bicho: 'lontra', outfit: 'aprendiz', hair: '#6a4a2a', hairStyle: 1, skin: '#c8905a', hat: 'palha', weapon: 'lanca', weaponColor: '#c8a050', beard: true } },
      { id: 'cozinheira', n: 'Cozinheira Rosa', x: cx - 16.5, z: cz - 11.5, look: { bicho: 'porco', outfit: 'mercador', hair: '#e85a5a', hairStyle: 4, skin: '#ffe0c8', hat: 'laco', weapon: null } },
      { id: 'arena', n: 'Mestra da Arena Valquíria', x: cx + 15.5, z: cz + 9.5, look: { bicho: 'tigre', outfit: 'paladino', hair: '#ffd04a', hairStyle: 6, skin: '#f2c8a0', weapon: 'espada', weaponColor: '#ffd04a' } },
      { id: 'domadora', n: 'Domadora Íris', x: cx + 12.5, z: cz + 17.5, look: { bicho: 'esquilo', outfit: 'domador', hair: '#3a2a22', hairStyle: 2, skin: '#a8704a', hat: 'bandana', weapon: 'arco', weaponColor: '#8a5a3a' } },
    ];
    for (const n of extra) {
      if (!OUTFITS[n.look.outfit]) n.look.outfit = 'aprendiz';
      const ent = makeHero(this.scene, n.look, true); ent.pos.set(n.x, 0, n.z);
      this.map.block[this.map.ti(Math.floor(n.x), Math.floor(n.z))] = 1;
      this.npcs.push({ ...n, ent });
    }
  };
  const _npc = UI.openNpc;
  UI.openNpc = function (n) {
    const p = G.p, a = Act.A();
    if (n.id === 'pescador') {
      const btn = RODS.map(([id, nm, t, price, lv]) => ({ t: `${countItem(p, id) ? '✓ ' : ''}${nm} — ${fmt(price)}z${lv > p.baseLv ? ` (nv ${lv})` : ''}`, f: () => { if (countItem(p, id)) return UI.log('Você já tem essa vara.', 'warn'); if (lv > p.baseLv) return UI.log(`Requer nível ${lv}.`, 'warn'); if (p.zeny < price) return UI.log('Zeny insuficiente.', 'warn'); p.zeny -= price; addItem(p, id, 1); Audio.fx('pickup'); UI.log(`🎣 Comprou ${nm}!`, 'rare'); UI.dirty = true; G.save(); } }));
      const sp = Object.keys(a.fish).filter((k) => FISH_BY[k] && FISH_BY[k][3] > 0).length;
      return UI.dialog('Pescador Davi', `Ah, um colega de anzol! Com uma vara na bolsa, chegue perto de rios, lagos ou do mar e aperte <b>F</b> (no celular, o botão 🎣). Quando o peixe morder, acerte a <b>zona verde</b>.<br><br>Cada região tem peixes diferentes: água doce, mar, frio, calor, pântano, lugares mágicos... e dizem que há peixes que nadam na <b>lava</b>!<br><br>Seu álbum: <b>${sp}/${FISH.length - 1}</b> espécies.`, btn.concat([{ t: 'Ver álbum', f: () => { Act.tab = 'pesca'; UI.open.atividades = true; UI.render('atividades'); } }, { t: 'Tchau' }]));
    }
    if (n.id === 'cozinheira') { UI.open.cozinha = true; UI.render('cozinha'); Audio.fx('click'); return; }
    if (n.id === 'arena') return Act.arenaTalk();
    if (n.id === 'domadora') {
      const list = Object.keys(MOUNTS).filter((k) => MOUNTS[k].price);
      return UI.dialog('Domadora Íris', `Montarias deixam você bem mais rápido(a) pelos mapas. Aperte <b>R</b> (ou 🐎) para montar e desmontar. Atacar ou usar habilidades desmonta sozinho.<br><br>Outras montarias raras são trocadas por <b>medalhas</b> com a Mestra da Arena.`,
        list.map((k) => ({ t: `${a.mounts.includes(k) ? '✓ ' : ''}${MOUNTS[k].n} (+${MOUNTS[k].spd}%) — ${fmt(MOUNTS[k].price)}z`, f: () => { if (a.mounts.includes(k)) return UI.log('Você já tem essa montaria.', 'warn'); if (p.zeny < MOUNTS[k].price) return UI.log('Zeny insuficiente.', 'warn'); p.zeny -= MOUNTS[k].price; a.mounts.push(k); a.mount = k; Audio.fx('levelup'); UI.banner('🐎 Nova montaria!', MOUNTS[k].n + ' — aperte R para montar'); UI.dirty = true; G.save(); } })).concat([{ t: 'Tchau' }]));
    }
    return _npc.apply(this, arguments);
  };
}

// ---------- janelas ----------
UI.r_cozinha = function () {
  const w = this.win('cozinha', '🍳 Cozinha da Rosa', 460), b = w.querySelector('.wb');
  b.innerHTML = `<div class="small">Pratos dão bônus por vários minutos (vários pratos diferentes acumulam). Peixes vêm da pesca; ervas dos campos (✿); mel e frutas das lojas e monstros.</div>
  ${COOK_RECIPES.map(([id, n, c, , dur, , need, d]) => { const ok = Object.keys(need).every((k) => Act.ingCount(k) >= need[k]); return `<div class="rcp" style="border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:6px 8px;margin:6px 0;${ok ? '' : 'opacity:.75'}"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b style="color:${c}">${n}</b><button class="mini" data-ck="${id}" ${ok ? '' : 'disabled'}>Cozinhar</button></div><div class="small">${d} · ${Math.round(dur / 60)} min · você tem: ${countItem(G.p, id)}</div><div class="small">${Object.keys(need).map((k) => `<span style="color:${Act.ingCount(k) >= need[k] ? '#9bff8a' : '#ff9a8a'}">${Act.ingName(k)} ${Math.min(Act.ingCount(k), need[k])}/${need[k]}</span>`).join(' · ')}</div></div>`; }).join('')}`;
  b.querySelectorAll('[data-ck]').forEach((x) => (x.onclick = () => Act.cook(x.dataset.ck)));
};
UI.r_atividades = function () {
  const a = Act.A(), w = this.win('atividades', '🎣 Atividades', 470), b = w.querySelector('.wb'), T = Act.tab;
  const tabs = [['diarias', '📜 Diárias'], ['pesca', '🐟 Álbum'], ['montarias', '🐎 Montarias'], ['dicas', '💡 O que fazer']];
  let h = `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${T === k ? 'on' : ''}" data-tb="${k}">${n}</button>`).join('')}</div>`;
  if (T === 'diarias') {
    h += `<div class="small">Três missões novas por dia. Cada uma dá zeny, EXP e 3 🏅; completar as três dá +5 🏅 e um Banquete Real.</div>` + a.daily.list.map((m) => `<div style="margin:8px 0">${m.done ? '✅' : '▫️'} ${Act.DAILY[m.k][0].replace('{n}', m.need)} <b>${m.n}/${m.need}</b><div class="bar thin" style="position:relative;height:6px;background:rgba(0,0,0,.3);border-radius:3px;margin-top:3px"><div style="height:100%;width:${m.n / m.need * 100}%;background:#7be38f;border-radius:3px"></div></div></div>`).join('') + `<div class="small">Medalhas: <b>${a.tokens}</b> 🏅 · Recorde na Arena: onda <b>${a.arenaBest}</b> · Baús achados: <b>${a.chests.length}</b> · Eventos: <b>${a.cnt.events || 0}</b></div>`;
  } else if (T === 'pesca') {
    const sp = FISH.filter((f) => f[3] > 0 && a.fish[f[0]]).length;
    h += `<div class="small">Espécies: <b>${sp}/${FISH.length - 1}</b> · Peixes pescados: <b>${a.cnt.fish || 0}</b></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px;margin-top:6px">${FISH.map(([id, n, c, r, wh]) => { const k = a.fish[id]; return `<div style="padding:4px 6px;border-radius:6px;background:rgba(0,0,0,.2);border-left:4px solid ${k ? RAR_C[r] : '#444'}"><b style="color:${k ? c : '#777'}">${k ? n : '???'}</b><div class="small">${RAR_N[r]} · ${wh.split(' ').map((x) => ({ any: 'qualquer água', doce: 'água doce', mar: 'mar', frio: 'frio', quente: 'calor', pantano: 'pântano', magico: 'mágico', lava: 'lava' })[x]).join(', ')}${k ? ` · ×${k} · ${a.fishRec[id] || 0} cm` : ''}</div></div>`; }).join('')}</div>`;
  } else if (T === 'montarias') {
    h += `<div class="small">Aperte <b>R</b> (ou 🐎) para montar. Montarias da Domadora Íris (zeny) e da Arena (medalhas).</div>` + Object.keys(MOUNTS).map((k) => { const M = MOUNTS[k], own = a.mounts.includes(k); return `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0;${own ? '' : 'opacity:.6'}"><span>${own ? '🐎' : '🔒'} <b>${M.n}</b> <span class="small">+${M.spd}% movimento${M.def ? `, +${M.def} DEF` : ''} · ${M.price ? fmt(M.price) + 'z' : M.tokens + ' 🏅'}</span></span>${own ? `<button class="mini ${a.mount === k ? 'on' : ''}" data-mt="${k}">${a.mount === k ? 'Escolhida' : 'Escolher'}</button>` : ''}</div>`; }).join('');
  } else {
    h += `<div class="small" style="line-height:1.6">
    🎣 <b>Pesca</b>: compre uma vara com o Pescador Davi e aperte F perto da água. 26 peixes para o álbum.<br>
    🌿⛏️ <b>Coleta</b>: ervas brilhantes e veios de minério aparecem nos mapas e voltam a crescer.<br>
    🎁 <b>Baús escondidos</b>: cada mapa tem um baú (cuidado com mímicos!).<br>
    🍳 <b>Culinária</b>: a Cozinheira Rosa, perto da fogueira, transforma peixes e ervas em pratos com bônus.<br>
    ⚔️ <b>Arena</b>: ondas infinitas com a Mestra Valquíria; troque medalhas por montarias e itens.<br>
    🌠 <b>Eventos do mundo</b>: Slime Dourado, Chuva de Estrelas e Invasões acontecem nos mapas de tempos em tempos.<br>
    🐎 <b>Montarias</b>: até +55% de velocidade.<br>
    ☠ <b>Procurados</b>: a Capitã Brisa (Guilda) dá cartazes de monstros nomeados; suba de rank E até S.<br>
    🗿 <b>Mirantes</b>: um por mapa de campo (feixe de luz azul), com histórias e +EXP permanente.<br>
    🧭 <b>Jornada (G)</b>: quanto do jogo você completou e o que fazer a seguir.<br>
    🌀 <b>Fenda Infinita</b> (nv 60) e ✦ <b>Provação da Transcendência</b> (classe 2, nv 70, classe nv 50).</div>`;
  }
  b.innerHTML = h;
  b.querySelectorAll('[data-tb]').forEach((x) => (x.onclick = () => { Act.tab = x.dataset.tb; this.render('atividades'); }));
  b.querySelectorAll('[data-mt]').forEach((x) => (x.onclick = () => { a.mount = x.dataset.mt; if (Act.mounted) Act.makeMountEnt(), G.recalc(); this.render('atividades'); }));
};

// ---------- HUD, teclas e toque ----------
{
  const hud = document.getElementById('hud');
  const pr = document.createElement('div'); pr.id = 'actprompt'; hud.appendChild(pr); pr.onclick = () => Act.interact();
  const fb = document.createElement('div'); fb.id = 'fishbar'; fb.innerHTML = '<div class="lbl"></div><div class="trk"><div class="zone"></div><div class="cur"></div></div>'; hud.appendChild(fb);
  fb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Act.interact(); });
  const acts = document.getElementById('actions');
  const b1 = document.createElement('button'); b1.id = 'ab-act'; b1.title = 'Interagir (F)'; b1.textContent = '✋'; acts.appendChild(b1);
  const b2 = document.createElement('button'); b2.id = 'ab-mount'; b2.title = 'Montaria (R)'; b2.textContent = '🐎'; acts.appendChild(b2);
  const tap = (el, f) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (G.running && !G.paused) f(); });
  tap(b1, () => Act.interact()); tap(b2, () => Act.toggleMount());
  const menu = document.getElementById('menu');
  const mb = document.createElement('button'); mb.title = 'Atividades (L)'; mb.innerHTML = '<b>🎣</b>L'; mb.onclick = () => { Audio.init(); UI.toggle('atividades'); };
  menu.insertBefore(mb, menu.querySelector('[data-open="options"]'));
  window.addEventListener('keydown', (e) => {
    if (!G.running || G.paused || !G.p || G.p.dead) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if (k === 'f') { e.preventDefault(); Act.interact(); }
    if (k === 'r' && !e.ctrlKey && !e.metaKey) Act.toggleMount();
    if (k === 'l') UI.toggle('atividades');
  });
  const st = document.createElement('style');
  st.textContent = `#actprompt{display:none;position:absolute;left:50%;bottom:118px;transform:translateX(-50%);background:rgba(20,16,40,.82);color:#fff;border:2px solid #ffd76b;border-radius:18px;padding:5px 14px;font-size:15px;cursor:pointer;pointer-events:auto;white-space:nowrap;z-index:5}
#actprompt b{background:#ffd76b;color:#222;border-radius:5px;padding:0 6px;margin-right:6px}
body.touch #actprompt b{display:none}
#fishbar{display:none;position:absolute;left:50%;bottom:160px;transform:translateX(-50%);width:min(420px,80vw);background:rgba(20,16,40,.88);border:2px solid #9be6ff;border-radius:12px;padding:8px 10px;color:#fff;pointer-events:auto;z-index:6;touch-action:none}
#fishbar .lbl{font-size:13px;text-align:center;margin-bottom:6px}
#fishbar .trk{position:relative;height:22px;background:linear-gradient(90deg,#1a3a6a,#2a5a9a);border-radius:11px;overflow:hidden}
#fishbar .zone{position:absolute;top:0;bottom:0;background:rgba(123,227,143,.75);border-radius:8px}
#fishbar .cur{position:absolute;top:-2px;bottom:-2px;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 8px #fff;border-radius:3px}
#ab-act{display:none;right:0;bottom:124px;width:60px;height:60px;font-size:26px;background:radial-gradient(circle at 35% 30%,#f0fff0,#7be38f)!important}
#ab-mount{right:132px;bottom:140px;width:50px;height:50px;font-size:22px}
.tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}`;
  document.head.appendChild(st);
}

// ---------- conquistas ----------
if (typeof ACH !== 'undefined') {
  const A = (p) => p.act || { fish: {}, cnt: {}, chests: [], mounts: [] };
  ACH.push(['pescador', 'Pescador(a)', 'Pesque 25 peixes.', 'Atividades', (p) => [(A(p).cnt || {}).fish || 0, 25], { zeny: 8000 }]);
  ACH.push(['albumPeixes', 'Álbum aquático', 'Pesque 15 espécies diferentes.', 'Atividades', (p) => [Object.keys(A(p).fish || {}).filter((k) => FISH_BY[k] && FISH_BY[k][3] > 0).length, 15], { items: [['varaMithril', 1]] }]);
  ACH.push(['chef', 'Chef de Aurora', 'Cozinhe 10 pratos.', 'Atividades', (p) => [(A(p).cnt || {}).cook || 0, 10], { items: [['banqueteMar', 2]] }]);
  ACH.push(['cacaTesouro', 'Caça ao tesouro', 'Encontre 10 baús escondidos.', 'Atividades', (p) => [(A(p).chests || []).length, 10], { zeny: 30000 }]);
  ACH.push(['gladiador', 'Gladiador(a)', 'Chegue à onda 20 da Arena.', 'Atividades', (p) => [A(p).arenaBest || 0, 20], { zeny: 50000 }]);
  ACH.push(['cavaleiro', 'Sobre quatro patas', 'Consiga uma montaria.', 'Atividades', (p) => [(A(p).mounts || []).length ? 1 : 0, 1], { zeny: 2000 }]);
}
Ev.on('map', () => Achievements.check && Achievements.check());
