// ===== Tutorial guiado para personagens novos (seta no mundo + destaque nos botões) =====
const TUT = [
  { id: 'andar', t: () => TouchUI.on ? 'Ande um pouco: encoste o polegar em qualquer ponto da <b>metade esquerda da tela</b> e arraste (o joystick aparece ali), ou <b>toque no chão</b>.' : 'Ande um pouco: <b>clique no chão</b> ou use <b>WASD</b>.',
    start: (p) => { p.tut.x0 = G.hero.pos.x; p.tut.z0 = G.hero.pos.z; }, tick: (p) => Math.hypot(G.hero.pos.x - p.tut.x0, G.hero.pos.z - p.tut.z0) > 5 },
  { id: 'atributos', t: () => `Distribua seus <b>pontos de atributo</b>: abra o <b>Personagem</b> (👤${TouchUI.on ? '' : ' / C'}) e aperte <b>+</b> em FOR, AGI ou VIT.`,
    hl: () => G.p.statPts > 0 ? (UI.open.status ? '#w-status .plus:not([disabled])' : '#menu [data-open=status]') : null, on: { stat: () => true }, skipIf: (p) => p.statPts === 0 },
  { id: 'cronista', t: () => 'Fale com a <b>Cronista Aurélia</b>: ela conta a história de Aurora e dá recompensas pelas suas escolhas.',
    target: () => npcPos('cronista'), on: { npc: (id) => id === 'cronista' }, skipIf: p => !G.map.def.town||p.story.st==='active'||p.story.ch>0 },
  { id: 'portal', t: () => 'Saia da vila pelo <b>portal a leste</b> até o <b>Prado das Flores</b>.',
    target: () => { const q = G.map.portals.find((x) => x.to === 'prado'); return q ? { x: q.x + 0.5, y: 0, z: q.z + 0.5 } : null; }, on: { map: (id) => id === 'prado' }, skipIf: (p) => p.baseLv > 4 },
  { id: 'cacar', t: (p) => `Derrote <b>5 monstros</b> (${Math.min(5, (p.cnt.kills || 0) - p.tut.k)}/5): ${TouchUI.on ? '<b>toque num monstro</b> ou aperte <b>⚔️</b>' : '<b>clique num monstro</b> ou aperte <b>Espaço</b>'}.`,
    start: (p) => { p.tut.k = p.cnt.kills || 0; }, target: () => { const m = G.nearestMob(30); return m ? { x: m.pos.x, y: m.h + 0.3, z: m.pos.z } : null; }, on: { kill: () => (G.p.cnt.kills || 0) - G.p.tut.k >= 5 } },
  { id: 'pocao', t: () => `Use uma <b>Poção Vermelha</b> pela barra de atalhos (${TouchUI.on ? 'toque no espaço 8' : 'tecla <b>8</b>'}).`,
    hl: () => { const i = G.p.hotbar.findIndex((h) => h && h.id === 'pocaoVermelha'); return i >= 0 ? `#hotbar .slot:nth-child(${i + 1})` : '#menu [data-open=inv]'; }, on: { use: (id) => /^pocao/.test(id) }, skipIf: (p) => !countItem(p, 'pocaoVermelha') },
  { id: 'habilidade', t: (p) => p.skillPts > 0 ? `Você tem <b>pontos de habilidade</b>! Abra <b>Habilidades</b> (✨${TouchUI.on ? '' : ' / K'}) e aprenda uma.` : 'Continue caçando até subir de <b>nível de classe</b> e ganhar um ponto de habilidade.',
    hl: () => G.p.skillPts > 0 ? (UI.open.skills ? '#w-skills .plus:not([disabled])' : '#menu [data-open=skills]') : null, on: { skill: () => true }, skipIf:p=>Object.values(p.skills).some(v=>v>0) },
  { id: 'fim', t: () => `Muito bem! No <b>nível de classe 10</b>, fale com o <b>Mestre Orion</b> numa cidade para escolher sua classe. Veja a história em 📜${TouchUI.on ? '' : ' (J)'} e as conquistas em 🏆${TouchUI.on ? '' : ' (H)'}.`, final: true },
];
function npcPos(id) { const n = G.npcs.find((x) => x.id === id); return n ? { x: n.x, y: 2.3, z: n.z } : null; }
const Tutorial = {
  get p() { return G.p; },
  active() { const p = G.p; return p && p.tut && !p.tut.done && G.running; },
  cur() { return TUT[G.p.tut.step]; },
  begin() {
    const p = G.p; if (!p.tut || p.tut.done) return this.hide();
    const s = this.cur(); if (!s) return this.finish();
    if(s.id==='portal'&&G.map.id==='prado')return this.next();
    if(s.id==='atributos'&&!Object.values(p.st).some(v=>v<99&&statCost(v)<=p.statPts))return this.next();
    if (s.skipIf && s.skipIf(p)) return this.next();
    if (s.start && !p.tut.started) { s.start(p); p.tut.started = true; }
    this.render();
  },
  next() { const p = G.p; p.tut.step++; p.tut.started = false; Audio.fx('click'); this.begin(); },
  event(type, ...a) {
    if (!this.active()) return; const s = this.cur(); if (!s || !s.on || !s.on[type]) { if (type === 'kill' || type === 'stat') this.render(); return; }
    if (s.on[type](...a)) { UI.log('✔ ' + s.t(G.p).replace(/<[^>]+>/g, ''), 'sys'); this.next(); } else this.render();
  },
  finish(skipped) {
    const p = G.p; p.tut.done = true; this.hide();
    if (!skipped) { p.tut.n = 1; addItem(p, 'pocaoLaranja', 5); p.zeny += 300; UI.log('🎓 Tutorial concluído! Recompensa: 5 Poções Laranja e 300 zeny.', 'lvl'); UI.banner('Tutorial concluído!', 'Boa aventura em Aurora'); Audio.fx('levelup'); }
    Ev.emit('tutorial'); UI.dirty = true; G.save();
  },
  render() {
    const box = $('#tutor'), p = G.p; if (!this.active()) return this.hide();
    const s = this.cur(); if (!s) return;
    box.style.display = 'block';
    box.innerHTML = `<div class="th">🎓 Tutorial ${Math.min(p.tut.step + 1, TUT.length)}/${TUT.length}<button class="mini" id="tut-skip">${s.final ? '' : 'Pular'}</button></div><div class="tt">${s.t(p)}</div>${s.final ? '<button id="tut-ok">Concluir ✔</button>' : ''}`;
    $('#tut-skip').onclick = () => { if (s.final || confirm('Pular o tutorial?')) this.finish(!s.final); };
    if (s.final) { $('#tut-skip').style.display = 'none'; $('#tut-ok').onclick = () => this.finish(); }
  },
  hide() { $('#tutor').style.display = 'none'; $('#tut-arrow').style.display = 'none'; this.hl(null); },
  hl(sel) {
    const el = sel ? document.querySelector(sel) : null;
    if (this._hl && this._hl !== el) this._hl.classList.remove('tut-hl');
    if (el) el.classList.add('tut-hl'); this._hl = el;
  },
  tick() {
    if (!this.active()) return; const s = this.cur(); if (!s) return;
    if (s.tick && s.tick(G.p)) { this.next(); return; }
    this.hl(s.hl ? s.hl() : null);
    const ar = $('#tut-arrow'), t = s.target ? s.target() : null;
    if (!t) { ar.style.display = 'none'; return; }
    const v = new THREE.Vector3(t.x, (G.map.heightAt ? G.map.heightAt(t.x, t.z) : 0) + (t.y || 0) + 0.8, t.z), sc = G.screenOf(v);
    const W = window.innerWidth, H = window.innerHeight, m = 50;
    let x = sc.x, y = sc.y, rot = 0, on = sc.z < 1 && x > m && x < W - m && y > m && y < H - m;
    if (!on) {
      let dx = x - W / 2, dy = y - H / 2; if (sc.z >= 1) { dx = -dx; dy = -dy; }
      const k = Math.min((W / 2 - m) / Math.abs(dx || 1e-3), (H / 2 - m) / Math.abs(dy || 1e-3));
      x = W / 2 + dx * k; y = H / 2 + dy * k; rot = Math.atan2(dy, dx) * 180 / Math.PI - 90;
    }
    ar.style.display = 'block'; ar.className = on ? 'bob' : '';
    ar.style.transform = `translate(${Math.round(x - 22)}px, ${Math.round(y - (on ? 56 : 22))}px) rotate(${rot}deg)`;
  },
};
['kill', 'stat', 'npc', 'map', 'use', 'skill', 'level', 'joblevel'].forEach((t) => Ev.on(t, (...a) => Tutorial.event(t, ...a)));
Ev.on('map', () => setTimeout(() => Tutorial.active() && Tutorial.begin(), 100));
Ev.on('tick', () => Tutorial.tick());
