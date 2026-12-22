// ===== Começo, objetivo e fim: prólogo em cenas, "Fragmentos da Canção" no HUD, epílogo por final, créditos e tela de jogo zerado =====
const SAGA_ART = {
  // cada pintor desenha uma cena animada (t = segundos) num canvas
  sky(x, w, h, top, bot) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, w, h); },
  stars(x, w, h, t, n = 120, seed = 7) { let s = seed; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) { const sx = r() * w, sy = r() * h * 0.7, a = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r()) + i)); x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(sx, sy, 2, 2); } },
  hills(x, w, h, y0, amp, col, ph = 0) { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 40; i++) { const px = (i / 40) * w; x.lineTo(px, y0 + Math.sin(i * 0.5 + ph) * amp + Math.sin(i * 1.7 + ph * 2) * amp * 0.4); } x.lineTo(w, h); x.fill(); },
  glow(x, cx, cy, r, col) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); },
  aurora(x, w, h, t) {
    this.sky(x, w, h, '#0a0f2e', '#24345e'); this.stars(x, w, h, t);
    for (let k = 0; k < 3; k++) { x.strokeStyle = ['rgba(127,255,200,0.35)', 'rgba(140,180,255,0.3)', 'rgba(255,150,220,0.22)'][k]; x.lineWidth = 26 - k * 6; x.beginPath(); for (let i = 0; i <= 60; i++) { const px = (i / 60) * w, py = h * (0.22 + k * 0.06) + Math.sin(i * 0.25 + t * 0.6 + k) * 30; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    this.hills(x, w, h, h * 0.68, 22, '#16203e', 1); this.hills(x, w, h, h * 0.8, 14, '#0e1428', 3);
    for (let i = 0; i < 7; i++) { const lx = w * 0.42 + i * 18, ly = h * 0.79 - (i % 3) * 6; this.glow(x, lx, ly, 12, 'rgba(255,210,120,0.9)'); }
  },
  cristal(x, w, h, t) {
    this.sky(x, w, h, '#120a2a', '#2a1a4a'); this.stars(x, w, h, t, 80, 3);
    const cx = w / 2, cy = h * 0.45; this.glow(x, cx, cy, 160 + Math.sin(t * 2) * 12, 'rgba(140,230,255,0.45)');
    for (let i = 0; i < 12; i++) { const a = t * 0.5 + (i / 12) * Math.PI * 2, r = 120 + Math.sin(t + i) * 8, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.45; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = i % 3 ? '#9be6ff' : '#ffd0f0'; x.beginPath(); x.moveTo(0, -12); x.lineTo(6, 0); x.lineTo(0, 12); x.lineTo(-6, 0); x.fill(); x.restore(); this.glow(x, px, py, 18, 'rgba(160,230,255,0.4)'); }
    x.fillStyle = '#c8f4ff'; x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx + 18, cy); x.lineTo(cx, cy + 40); x.lineTo(cx - 18, cy); x.fill();
  },
  sombra(x, w, h, t) {
    this.sky(x, w, h, '#1a0612', '#3a0a1a'); this.glow(x, w / 2, h * 0.4, 260, 'rgba(160,30,60,0.35)');
    this.hills(x, w, h, h * 0.75, 10, '#12040a', 2);
    const cx = w / 2, by = h * 0.75; x.fillStyle = '#05010a'; x.beginPath(); x.moveTo(cx - 70, by); x.quadraticCurveTo(cx - 60, by - 140, cx - 28, by - 170); x.lineTo(cx - 40, by - 215); x.lineTo(cx - 12, by - 190); x.lineTo(cx, by - 205); x.lineTo(cx + 12, by - 190); x.lineTo(cx + 40, by - 215); x.lineTo(cx + 28, by - 170); x.quadraticCurveTo(cx + 60, by - 140, cx + 70, by); x.fill();
    const e = 0.7 + 0.3 * Math.sin(t * 3); this.glow(x, cx - 12, by - 165, 14, `rgba(255,40,60,${e})`); this.glow(x, cx + 12, by - 165, 14, `rgba(255,40,60,${e})`);
    for (let i = 0; i < 30; i++) { const px = (i * 97 + t * 30) % w, py = h - ((i * 53 + t * 40) % h); x.fillStyle = 'rgba(255,90,90,0.5)'; x.fillRect(px, py, 2, 2); }
  },
  devorador(x, w, h, t) {
    this.sky(x, w, h, '#02020a', '#0a0a24'); this.stars(x, w, h, t, 200, 11);
    const cx = w / 2, cy = h * 0.42, r = 110 + Math.sin(t) * 6; this.glow(x, cx, cy, r * 2.2, 'rgba(120,60,255,0.35)');
    x.save(); x.translate(cx, cy); x.rotate(t * 0.2); for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.strokeStyle = 'rgba(180,140,255,0.35)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, r + 20 + i * 6, 0, 1.6); x.stroke(); } x.restore();
    x.fillStyle = '#000'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    this.glow(x, cx, cy, 30, 'rgba(255,220,120,0.9)');
  },
  amanhecer(x, w, h, t) {
    this.sky(x, w, h, '#ffb070', '#ffe8b8'); const sy = h * 0.62 - Math.min(60, t * 12); this.glow(x, w / 2, sy, 220, 'rgba(255,240,180,0.9)');
    x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(w / 2, sy, 46, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(255,250,220,0.35)'; x.lineWidth = 4; x.beginPath(); const a = i / 12 * Math.PI * 2 + t * 0.1; x.moveTo(w / 2 + Math.cos(a) * 60, sy + Math.sin(a) * 60); x.lineTo(w / 2 + Math.cos(a) * (140 + Math.sin(t * 2 + i) * 20), sy + Math.sin(a) * (140 + Math.sin(t * 2 + i) * 20)); x.stroke(); }
    this.hills(x, w, h, h * 0.66, 20, '#6aa85a', 0.5); this.hills(x, w, h, h * 0.78, 14, '#4a8a4a', 2.2);
    for (let i = 0; i < 9; i++) { const bx = (i * 131 + t * 40) % (w + 40) - 20, by = h * 0.3 + Math.sin(i) * 40 + Math.sin(t * 3 + i) * 4; x.strokeStyle = '#5a3a2a'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx - 8, by - 4); x.lineTo(bx, by); x.lineTo(bx + 8, by - 4); x.stroke(); }
  },
  trono(x, w, h, t) {
    this.sky(x, w, h, '#14081e', '#30123a'); this.glow(x, w / 2, h * 0.5, 280, 'rgba(176,124,255,0.3)');
    x.fillStyle = '#0a0410'; x.fillRect(w / 2 - 90, h * 0.35, 180, h * 0.5); x.beginPath(); x.moveTo(w / 2 - 110, h * 0.35); x.lineTo(w / 2, h * 0.12); x.lineTo(w / 2 + 110, h * 0.35); x.fill();
    for (let i = -3; i <= 3; i++) { x.fillStyle = '#2a1238'; x.fillRect(w / 2 + i * 120 - 14, h * 0.2, 28, h * 0.65); }
    this.glow(x, w / 2, h * 0.18, 40 + Math.sin(t * 2) * 6, 'rgba(200,150,255,0.9)');
    x.fillStyle = '#1a0a26'; x.fillRect(0, h * 0.85, w, h * 0.15);
  },
  horizonte(x, w, h, t) {
    this.sky(x, w, h, '#ff8a6a', '#5a3a8a'); this.glow(x, w * 0.5, h * 0.58, 200, 'rgba(255,200,120,0.8)');
    x.fillStyle = '#ffe0a0'; x.beginPath(); x.arc(w * 0.5, h * 0.6, 40, Math.PI, 0); x.fill();
    x.fillStyle = '#2a4a8a'; x.fillRect(0, h * 0.6, w, h * 0.4);
    for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,220,160,0.5)'; x.fillRect(w * 0.5 - 60 + Math.sin(t * 2 + i) * 50, h * 0.62 + i * 8, 40 - i * 1.5, 2); }
    const bx = w * 0.3 + t * 8, by = h * 0.66 + Math.sin(t * 1.5) * 3; x.fillStyle = '#1a1020'; x.beginPath(); x.moveTo(bx - 40, by); x.lineTo(bx + 40, by); x.lineTo(bx + 28, by + 14); x.lineTo(bx - 28, by + 14); x.fill(); x.fillRect(bx - 2, by - 60, 4, 60); x.beginPath(); x.moveTo(bx + 2, by - 58); x.lineTo(bx + 34, by - 10); x.lineTo(bx + 2, by - 10); x.fill();
  },
  heroi(x, w, h, t) {
    this.sky(x, w, h, '#3a5aa8', '#ffc8a0'); this.stars(x, w, h * 0.5, t, 40, 5); this.glow(x, w * 0.75, h * 0.35, 120, 'rgba(255,240,200,0.6)');
    this.hills(x, w, h, h * 0.62, 18, '#3a4a7a', 0.2); x.fillStyle = '#1a2240'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.82); x.quadraticCurveTo(w * 0.35, h * 0.66, w * 0.6, h * 0.8); x.lineTo(w, h * 0.86); x.lineTo(w, h); x.fill();
    const hx = w * 0.36, hy = h * 0.7; x.fillStyle = '#0c1020'; x.beginPath(); x.arc(hx, hy - 52, 11, 0, Math.PI * 2); x.fill(); x.fillRect(hx - 9, hy - 42, 18, 34); x.fillRect(hx - 8, hy - 10, 6, 14); x.fillRect(hx + 2, hy - 10, 6, 14);
    x.save(); x.translate(hx + 12, hy - 30); x.rotate(-0.5 + Math.sin(t) * 0.03); x.fillRect(0, -36, 4, 40); x.restore();
    const cw = Math.sin(t * 2) * 6; x.beginPath(); x.moveTo(hx - 9, hy - 40); x.quadraticCurveTo(hx - 34 + cw, hy - 20, hx - 30 + cw, hy); x.lineTo(hx - 9, hy - 10); x.fill();
  },
};
const SAGA = {
  prologo: [
    { art: 'aurora', title: 'Ecos de Aurora', text: 'Há mil anos, o continente de Aurora vivia sob uma luz que nunca se apagava. Ela vinha de uma melodia: a <b>Canção da Aurora</b>.' },
    { art: 'devorador', title: 'O que a Canção prende', text: 'Ninguém mais se lembra por quê. Só se lembram de que, um dia, a Canção se partiu em <b>12 fragmentos</b> de cristal, espalhados por campos, desertos, mares e montanhas.' },
    { art: 'sombra', title: 'A sombra desperta', text: 'Agora o chão treme. Os monstros andam inquietos. E nas Ruínas Sombrias, alguém junta os fragmentos para <b>apagar a aurora de vez</b>.' },
    { art: 'cristal', title: 'Um fragmento chama por você', text: 'Na Vila Aurora, um(a) jovem aprendiz ouve um cristal cantarolar dentro de uma gelatina do Prado. Esse(a) aprendiz é você, <b>{name}</b>.' },
    { art: 'heroi', title: 'Seu objetivo', text: 'Reúna os <b>12 fragmentos da Canção</b>: fale com a <b>Cronista</b> em qualquer cidade, cumpra cada capítulo e faça suas escolhas. No fim, a Canção estará nas suas mãos, e o destino de Aurora também.' },
  ],
  luz: [
    { art: 'amanhecer', title: 'Final do Coração', text: 'Você entoa a Canção completa. A luz volta a cada canto do continente: os campos florescem, o mar se acalma, e até as Ruínas Sombrias amanhecem.' },
    { art: 'aurora', title: 'Aurora para todos', text: 'Nas vilas, o seu nome vira cantiga. A Cronista escreve a última página: <i>"{name} não quis a Canção para si. Quis para todos."</i>' },
  ],
  sombra: [
    { art: 'trono', title: 'Final da Ambição', text: 'Você guarda a Canção. Com ela, nenhum exército, monstro ou rei ousa desafiá-lo(a). O Trono de Aurora agora é seu.' },
    { art: 'sombra', title: 'A nova sombra', text: 'A aurora brilha, mas só onde você permite. A Cronista fecha o livro em silêncio: <i>"Toda história precisa de alguém no topo. Esperemos que {name} seja gentil."</i>' },
  ],
  neutro: [
    { art: 'horizonte', title: 'Final do Viajante', text: 'Você devolve os fragmentos à terra, onde nasceram, e pega a estrada. Aurora cuida de si mesma; você tem um mundo inteiro para ver.' },
    { art: 'heroi', title: 'Além do horizonte', text: 'Dizem que em noites claras ainda se ouve alguém assobiando a Canção nas montanhas. A Cronista sorri: <i>"Essa história não acabou. Só mudou de página."</i>' },
  ],
};
const Saga = {
  D(p = G.p) { p.saga = p.saga || {}; return p.saga; },
  // ---------- cinema ----------
  play(slides, onEnd, opts = {}) {
    if (this.el) this.el.remove();
    const el = document.createElement('div'); el.id = 'cinema'; this.el = el;
    el.innerHTML = `<canvas></canvas><div class="cin-bar top"></div><div class="cin-bar bot"></div><div class="cin-txt"><div class="cin-t"></div><div class="cin-x"></div><div class="cin-hint">${TouchUI.on ? 'Toque' : 'Clique ou Espaço'} para continuar</div></div><button class="cin-skip">Pular ⏭</button><div class="cin-dots"></div>`;
    document.body.appendChild(el);
    const cv = el.querySelector('canvas'), cx = cv.getContext('2d'); let i = -1, t0 = performance.now(), raf = 0, done = false;
    const name = (G.p && G.p.name) || 'Aventureiro(a)';
    const fit = () => { cv.width = Math.min(1280, innerWidth); cv.height = Math.round(cv.width * innerHeight / innerWidth); };
    fit(); addEventListener('resize', fit);
    const show = (k) => {
      i = k; t0 = performance.now(); const s = slides[i];
      el.querySelector('.cin-t').textContent = s.title; el.querySelector('.cin-x').innerHTML = s.text.replace(/\{name\}/g, name);
      const tx = el.querySelector('.cin-txt'); tx.classList.remove('in'); void tx.offsetWidth; tx.classList.add('in');
      el.querySelector('.cin-dots').innerHTML = slides.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('');
    };
    const end = () => { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('keydown', key, true); el.classList.add('out'); setTimeout(() => { el.remove(); if (this.el === el) this.el = null; onEnd && onEnd(); }, 500); };
    const next = () => { if (performance.now() - t0 < 450) return; if (i + 1 >= slides.length) end(); else { show(i + 1); Audio.fx('click'); } };
    const key = (e) => { if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); next(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); } };
    addEventListener('keydown', key, true);
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('.cin-skip')) return; next(); });
    el.querySelector('.cin-skip').onclick = (e) => { e.stopPropagation(); end(); };
    const loop = () => { const t = (performance.now() - t0) / 1000, s = slides[i]; if (s) { SAGA_ART[s.art].call(SAGA_ART, cx, cv.width, cv.height, t); if (t < 0.6) { cx.fillStyle = `rgba(0,0,0,${1 - t / 0.6})`; cx.fillRect(0, 0, cv.width, cv.height); } } raf = requestAnimationFrame(loop); };
    show(0); loop(); if (opts.sound !== false) Audio.fx('job');
  },
  prologue(onEnd) { G.paused = true; this.play(SAGA.prologo, () => { G.paused = false; this.D().pro = 1; onEnd && onEnd(); }); },
  // ---------- final ----------
  stats(p) {
    const kills = Object.values(p.kills).reduce((a, b) => a + b, 0), achN = Object.keys(p.ach || {}).length;
    const time = `${Math.floor(p.playTime / 3600)}h ${String(Math.floor(p.playTime / 60) % 60).padStart(2, '0')}min`;
    return [['⏱️ Tempo de jogo', time], ['⚔️ Monstros derrotados', fmt(kills)], ['💀 Desmaios', fmt((p.cnt && p.cnt.deaths) || 0)], ['🧙 Classe', CLASSES[p.cls].n], ['⭐ Nível', `${p.baseLv} / classe ${p.jobLv}`], ['🏆 Conquistas', `${achN} / ${ACH.length}`], ['❤️ Coração · 🔥 Ambição', `${p.story.light} · ${p.story.shadow}`], ['🗺️ Mapas visitados', `${p.visited.length}`]];
  },
  ending(replay) {
    const p = G.p, kind = storyEnd(p) || 'neutro', S = this.D();
    G.paused = true;
    this.play(SAGA[kind], () => this.credits(kind, replay));
    if (!replay) { S.done = 1; S.end = kind; S.t = Math.round(p.playTime); S.n = (S.n || 0) + 1; G.save(); }
  },
  credits(kind, replay) {
    const p = G.p, el = document.createElement('div'); el.id = 'credits'; this.cr = el;
    const endN = { luz: 'Final do Coração', sombra: 'Final da Ambição', neutro: 'Final do Viajante' }[kind];
    const roll = [
      ['Ecos de Aurora', 'h'], ['A Canção da Aurora', 's'], ['', ''],
      ['Protagonista', 'c'], [p.name, 'n'], ['', ''],
      ['Mundo', 'c'], [`${Object.keys(MAPS).length} mapas · ${Object.keys(MONSTERS).length} monstros · ${Object.keys(CLASSES).length} classes`, 'n'], ['', ''],
      ['Modelos 3D e animações', 'c'], ['Feitos em Blender, gerados por código', 'n'], ['', ''],
      ['Árvores, arbustos e pedras extras', 'c'], ['KayKit Forest Nature Pack — Kay Lousberg (kaylousberg.com), CC0', 'n'], ['Texturas fotográficas do cenário', 'c'], ['Poly Haven (polyhaven.com), CC0', 'n'], ['', ''],
      ['Motor gráfico', 'c'], ['three.js', 'n'], ['', ''],
      ['Música e efeitos', 'c'], ['Sintetizados em tempo real (Web Audio)', 'n'], ['', ''],
      ['Agradecimento especial', 'c'], [`A você, ${p.name}, por escrever esta história.`, 'n'],
    ];
    el.innerHTML = `<div class="cr-roll">${roll.map(([t, c]) => `<div class="cr-${c || 'e'}">${t || '&nbsp;'}</div>`).join('')}</div>
      <div class="cr-end"><div class="cr-fim">FIM</div><div class="cr-kind">${endN}</div>
      <div class="cr-stats">${this.stats(p).map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
      <div class="cr-next"><b>A aventura continua (pós-jogo):</b> ${CLASSES[p.cls].tier < 3 ? 'vença a <b>Provação da Transcendência</b> · ' : ''}desça a <b>Fenda Infinita</b> · chegue ao <b>Nível Lenda</b> · complete <b>100% da Jornada</b> (G) · tente os outros finais em um novo personagem.</div>
      <div class="btnrow"><button class="cr-go">Continuar jogando</button><button class="cr-title">Tela inicial</button></div></div>`;
    document.body.appendChild(el);
    const showEnd = () => el.classList.add('fin');
    el.querySelector('.cr-roll').addEventListener('animationend', showEnd);
    el.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) showEnd(); });
    const close = () => { el.remove(); this.cr = null; G.paused = false; };
    el.querySelector('.cr-go').onclick = () => { close(); UI.banner('✦ Pós-jogo', 'Aurora ainda guarda segredos'); };
    el.querySelector('.cr-title').onclick = () => { close(); if(G.save())location.reload(); };
    Audio.fx('levelup');
  },
  // ---------- objetivo no HUD ----------
  tracker() {
    const p = G.p; if (!p || !p.story || !G.map || G.map.def.endless || G.map.def.trial || G.map.def.arena) return '';
    const n = Math.min(p.story.ch, STORY.length);
    if (n >= STORY.length) return `<div class="sagatr">✦ Canção da Aurora completa <span class="small">· pós-jogo</span></div>`;
    const st = Story.tracker();
    return `<div class="sagatr">✦ Fragmentos da Canção: <b>${n}/${STORY.length}</b></div>${st ? `<div class="small sagasub">${st}</div>` : ''}`;
  },
};
// ---------- ganchos ----------
{
  const _begin = UI.begin;
  UI.begin = function (p, isNew) { Saga._newGame = !!isNew; return _begin.apply(this, arguments); };
  const _os = UI.onStart;
  UI.onStart = function () {
    if (Saga._newGame && G.p && !Saga.D().pro) { Saga._newGame = false; const help = $('#dialog'); const hv = help && help.style.display; if (help) help.style.display = 'none'; Saga.prologue(() => { if(help&&hv)help.style.display=hv; _os.call(UI); }); return; }
    return _os.apply(this, arguments);
  };
  const _ch = Story.choose;
  Story.choose = function (i) {
    const before = this.s.ch; _ch.apply(this, arguments);
    if (before === STORY.length - 1 && this.s.ch >= STORY.length) setTimeout(() => Saga.ending(false), 2200);
  };
  const _talk = Story.talk;
  Story.talk = function () {
    if (!this.cur() && Saga.D().done) {
      const s = this.s, end = s.choices[STORY.length - 1];
      return UI.dialog('Cronista Aurélia', `A Canção da Aurora está completa. Você escolheu: <b>${end != null ? STORY[STORY.length - 1].choices[end].t : '—'}</b>. Ainda há monstros pelo mundo, chefes para desafiar e essências para colecionar.`, [{ t: 'Rever o final', f: () => Saga.ending(true) }, { t: 'Rever o prólogo', f: () => Saga.play(SAGA.prologo) }, { t: 'Até mais!' }]);
    }
    return _talk.apply(this, arguments);
  };
  const _tr = Endless.tracker;
  Endless.tracker = function () { return Saga.tracker() + _tr.call(this); };
  // tela inicial: marca de jogo zerado
  const markTitle = () => { try { const raw = localStorage.getItem(SAVE_KEY); if (!raw) return; const s = JSON.parse(raw); const info = $('#save-info'); if (s && s.saga && s.saga.done && info && !info.querySelector('.zerado')) info.insertAdjacentHTML('beforeend', ` <span class="zerado">⭐ Zerado — ${{ luz: 'Final do Coração', sombra: 'Final da Ambição', neutro: 'Final do Viajante' }[s.saga.end] || ''}</span>`); } catch (e) { } };
  addEventListener('load', () => setTimeout(markTitle, 300));
}
// ---------- estilo ----------
{
  const st = document.createElement('style');
  st.textContent = `
  #cinema{position:fixed;inset:0;z-index:200;background:#000;cursor:pointer;animation:cinIn .5s}
  #cinema.out{opacity:0;transition:opacity .5s}
  @keyframes cinIn{from{opacity:0}to{opacity:1}}
  #cinema canvas{position:absolute;inset:0;width:100%;height:100%}
  .cin-bar{position:absolute;left:0;right:0;height:7vh;background:#000}.cin-bar.top{top:0}.cin-bar.bot{bottom:0}
  .cin-txt{position:absolute;left:50%;bottom:10vh;transform:translateX(-50%);width:min(760px,88vw);text-align:center;color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0}
  .cin-txt.in{animation:cinTx 1s .25s forwards}
  @keyframes cinTx{from{opacity:0;transform:translate(-50%,12px)}to{opacity:1;transform:translate(-50%,0)}}
  .cin-t{font-size:clamp(22px,4vw,40px);font-weight:800;letter-spacing:.5px;color:#ffe8a8;margin-bottom:10px}
  .cin-x{font-size:clamp(14px,2.1vw,20px);line-height:1.5;background:rgba(10,8,30,.45);border-radius:12px;padding:12px 18px}
  .cin-x b{color:#9be6ff}.cin-hint{font-size:12px;opacity:.65;margin-top:10px}
  .cin-skip{position:absolute;top:calc(7vh + 10px);right:14px;z-index:2;background:rgba(0,0,0,.5);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:18px;padding:6px 14px;font-size:14px}
  .cin-dots{position:absolute;bottom:calc(3.5vh - 4px);left:50%;transform:translateX(-50%);display:flex;gap:6px}
  .cin-dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.35)}.cin-dots i.on{background:#ffe08a}
  #credits{position:fixed;inset:0;z-index:201;background:radial-gradient(ellipse at 50% 30%,#2a2050,#07061a 70%);color:#fff;overflow:hidden;text-align:center}
  .cr-roll{position:absolute;left:0;right:0;top:100%;animation:crRoll 26s linear forwards}
  @keyframes crRoll{to{transform:translateY(calc(-100% - 100vh))}}
  .cr-h{font-size:clamp(30px,6vw,56px);font-weight:900;color:#ffe08a;text-shadow:0 0 18px rgba(255,200,100,.6)}
  .cr-s{font-size:20px;color:#9be6ff;font-style:italic}.cr-c{font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#b8a8ff;margin-top:6px}
  .cr-n{font-size:20px;margin-bottom:4px}.cr-e{height:26px}
  .cr-end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;opacity:0;pointer-events:none;transition:opacity 1s;padding:20px}
  #credits.fin .cr-roll{display:none}#credits.fin .cr-end{opacity:1;pointer-events:auto}
  .cr-fim{font-size:clamp(40px,9vw,80px);font-weight:900;color:#ffe08a;letter-spacing:8px;text-shadow:0 0 24px rgba(255,200,100,.7)}
  .cr-kind{font-size:20px;color:#9be6ff}
  .cr-stats{display:grid;grid-template-columns:repeat(2,minmax(150px,240px));gap:6px 18px;background:rgba(255,255,255,.07);border-radius:12px;padding:12px 18px}
  .cr-stats div{display:flex;justify-content:space-between;gap:10px;font-size:14px}.cr-stats span{opacity:.8}
  .cr-next{max-width:620px;font-size:14px;line-height:1.5;opacity:.9}
  .cr-end .btnrow button{font-size:16px;padding:8px 18px}
  .sagatr{color:#ffe08a;font-weight:700}.sagasub{max-width:300px;margin-left:auto;margin-bottom:3px}
  .zerado{display:inline-block;margin-left:6px;color:#ffe08a;font-weight:700}
  @media (max-width:640px){.cr-stats{grid-template-columns:1fr}}
  `;
  document.head.appendChild(st);
}
