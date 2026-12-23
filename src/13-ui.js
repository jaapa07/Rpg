// ===== Interface (HUD, janelas, lojas, diálogos, tela de título e criação) =====
const $ = (s) => document.querySelector(s);
function describeFx(fx) {
  const out = [];
  const N = { atk: 'ATQ', matk: 'ATQ mágico', def: 'DEF', mdef: 'DEF mágica', hit: 'Precisão', flee: 'Esquiva', crit: '% Crítico', maxHp: 'HP máx.', maxSp: 'SP máx.', maxHpPct: '% HP máx.', maxSpPct: '% SP máx.', aspdPct: '% Vel. ataque', atkPct: '% ATQ', matkPct: '% ATQ mágico', hpRegenPct: '% Regen. HP', spRegenPct: '% Regen. SP', castPct: '% Conjuração rápida', moveSpd: '% Movimento', range: ' Alcance', double: '% Golpe duplo', dropPct: '% Chance de drop', zenyPct: '% Zeny', discount: '% Desconto', sellPct: '% Venda', resistAll: '% Resist. elemental', poisonChance: '% Chance de envenenar' };
  for (const k in fx) {
    const v = fx[k];
    if (!v) continue;
    if (STAT_NAMES[k]) out.push(`+${v} ${STAT_NAMES[k]}`);
    else if (k === 'race') for (const r in v) out.push(`+${v[r]}% dano vs ${RACES[r]}`);
    else if (k === 'raceRes') for (const r in v) out.push(`-${v[r]}% dano recebido de ${RACES[r]}`);
    else if (k === 'resist') for (const r in v) out.push(`${v[r]}% resist. ${ELEM[r].n}`);
    else if (k === 'elemDmg') for (const r in v) { if (v[r]) out.push(`+${v[r]}% dano vs ${ELEM[r].n}`); }
    else if (k === 'wmast') for (const r in v) out.push(`+${v[r]}% dano com ${WEAPON_NAMES[r]}`);
    else if (k === 'sizeFix') out.push('Ignora penalidade de tamanho');
    else if (N[k]) out.push(`${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}${N[k].startsWith('%') || N[k].startsWith(' ') ? '' : ' '}${N[k]}`);
  }
  return out.join(', ');
}
const UI = {
  dirty: true, open: {}, logLines: [], tags: new Map(), refreshT: 0, hoverItem: null,
  init() {
    this.root = $('#ui');
    document.addEventListener('mousemove', (e) => { const t = $('#tip'); if (t.style.display === 'block') { const x = Math.min(e.clientX + 16, window.innerWidth - t.offsetWidth - 8), y = Math.min(e.clientY + 16, window.innerHeight - t.offsetHeight - 8); t.style.left = x + 'px'; t.style.top = y + 'px'; } });
    // botões do menu
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { Audio.init(); this.toggle(b.dataset.open); }));
    // hotbar
    const hb = $('#hotbar');
    for (let i = 0; i < 9; i++) {
      const s = el('div', 'slot'); s.dataset.i = i; s.innerHTML = `<span class="key">${i + 1}</span><span class="qty"></span><div class="cd"></div>`;
      s.addEventListener('click', () => { if (TouchUI.hotbarTap(i)) return; G.useHotbar(i); });
      let lp = null; s.addEventListener('touchstart', () => { lp = setTimeout(() => { if (G.p && G.p.hotbar[i]) { G.p.hotbar[i] = null; this.dirty = true; this.log(`Atalho ${i + 1} esvaziado.`, 'sys'); } }, 700); }, { passive: true });
      ['touchend', 'touchmove', 'touchcancel'].forEach((ev) => s.addEventListener(ev, () => clearTimeout(lp), { passive: true }));
      s.addEventListener('contextmenu', (e) => { e.preventDefault(); G.p.hotbar[i] = null; this.dirty = true; });
      s.addEventListener('dragover', (e) => e.preventDefault());
      s.addEventListener('drop', (e) => { e.preventDefault(); try { const d = JSON.parse(e.dataTransfer.getData('text/plain')); G.p.hotbar[i] = d; this.dirty = true; Audio.fx('click'); } catch (er) { } });
      s.addEventListener('mouseenter', () => { const sl = G.p && G.p.hotbar[i]; if (sl) this.showTip(sl.kind === 'skill' ? this.skillTip(sl.id) : this.itemTip({ id: sl.id })); });
      s.addEventListener('mouseleave', () => this.hideTip());
      hb.appendChild(s);
    }
    this.initTitle();
  },
  // ---------- título e criação ----------
  initTitle() {
    Audio.play('titulo');
    const save = G.loadSave();
    if (save) { $('#btn-continue').style.display = ''; $('#save-info').textContent = `${save.name} — ${CLASSES[save.cls].n} Nv. ${save.baseLv} / Classe ${save.jobLv} — ${MAPS[save.map].n}${save.diff ? ` — ${DIFFICULTY[save.diff].n}` : ''}`; }
    $('#btn-import').onclick = () => { Audio.init(); SaveIO.importDialog(); };
    $('#btn-continue').onclick = () => { Audio.init(); Audio.fx('click'); const s = G.loadSave(); if (s) this.begin(s); };
    $('#btn-new').onclick = () => { Audio.init(); Audio.fx('click'); if (save && !confirm('Ao criar o personagem, o progresso atual passará para a cópia anterior. Continuar?')) return; this.openCreate(); };
    document.body.addEventListener('pointerdown', () => { Audio.init(); if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume(); }, { once: true });
  },
  openCreate() {
    $('#title-menu').style.display = 'none'; $('#create').style.display = 'flex'; document.body.classList.add('creating');
    const look = { hair: HAIR_COLORS[1], hairStyle: 0, skin: SKIN_TONES[0], eye: '#3a5a9a', face: 0, expr: 0, traje: '' };
    const EYES = EYE_COLORS; let origin = 'campones', diff = 'normal';
    const prev = $('#create-prev'), ctx = prev.getContext('2d');
    let f = 0;
    const vis = () => { const h = HEROIS[look.traje]; return Object.assign({ outfit: h ? 'h_' + look.traje : 'aprendiz' }, look, h ? { weapon: h.w, weaponColor: h.wc, shieldC: h.sh || null, eq: { weapon: { g: 3, gem: h.wc }, shield: { g: 3, gem: '#ffcf6a' } } } : { weapon: 'adaga' }); };
    const draw = () => { if (Real.preview(ctx, prev, vis(), 0.05)) return; ctx.clearRect(0, 0, prev.width, prev.height); ctx.save(); ctx.scale(prev.width / 100, prev.height / 140); drawHero(ctx, vis(), this._view || 'front', [0, 1, 0, 2][Math.floor(f) % 4]); ctx.restore(); };
    clearInterval(this._ci); this._ci = setInterval(() => { f += 0.25; draw(); }, 50);
    const row = (id, items, fn, render, sel = 0) => { const r = $(id); r.innerHTML = ''; items.forEach((v, i) => { const b = el('button', 'opt'); render(b, v, i); b.onclick = () => { fn(v, i); Real.pvClose = /origin|diff/.test(id) ? 0 : 7; r.querySelectorAll('.opt').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); Audio.fx('click'); draw(); }; if (i === sel) b.classList.add('sel'); r.appendChild(b); }); };
    row('#opt-style', HAIR_STYLES, (v, i) => (look.hairStyle = i), (b, v) => (b.textContent = v));
    row('#opt-hair', HAIR_COLORS, (v) => (look.hair = v), (b, v) => { b.classList.add('sw'); b.style.background = v; }, 1);
    row('#opt-skin', SKIN_TONES, (v) => (look.skin = v), (b, v) => { b.classList.add('sw'); b.style.background = v; });
    row('#opt-eye', EYES, (v) => (look.eye = v), (b, v) => { b.classList.add('sw'); b.style.background = v; });
    row('#opt-face', FACES, (v, i) => (look.face = i), (b, v) => (b.textContent = v.n));
    row('#opt-expr', EXPRS, (v, i) => (look.expr = i), (b, v) => (b.textContent = v.n));
    const marca = () => { [['#opt-style', HAIR_STYLES[look.hairStyle], 't'], ['#opt-hair', HAIR_COLORS.indexOf(look.hair)], ['#opt-skin', SKIN_TONES.indexOf(look.skin)], ['#opt-eye', EYES.indexOf(look.eye)], ['#opt-face', look.face], ['#opt-expr', look.expr]].forEach(([id, v, t]) => document.querySelectorAll(id + ' .opt').forEach((b, i) => b.classList.toggle('sel', t ? b.textContent === v : i === v))); };
    this.heroRow(look, (m) => { if (m) marca(); draw(); });
    const desc = () => { const o = ORIGINS[origin], dd = DIFFICULTY[diff]; $('#origin-d').innerHTML = `<i>${o.d}</i> <span class="g">${Object.entries(o.fx).map(([k, v]) => `+${v} ${STAT_NAMES[k] || k}`).join(', ')}${o.zeny ? `, +${o.zeny} z` : ''}</span>`; $('#diff-d').innerHTML = `<i>${dd.d}</i>`; };
    row('#opt-origin', Object.keys(ORIGINS), (v) => { origin = v; desc(); }, (b, v) => (b.textContent = ORIGINS[v].n));
    row('#opt-diff', Object.keys(DIFFICULTY), (v) => { diff = v; desc(); }, (b, v) => { b.textContent = DIFFICULTY[v].n; b.style.color = DIFFICULTY[v].c; }, 1);
    desc();
    $('#turn').onclick = () => { Real.pvClose = 0; this._view = this._view === 'back' ? 'front' : 'back'; if (Real.pv) Real.pv.a += Math.PI / 2; draw(); };
    $('#rand-name').onclick = () => { const a = ['Lu', 'Ka', 'Mi', 'Ra', 'Te', 'Jo', 'Ni', 'Sa', 'Bel', 'Dan', 'Iri', 'Yu']; const b = ['na', 'ro', 'ka', 'el', 'ris', 'mi', 'tô', 'lia', 'zen', 'dor', 'ane', 'kai']; $('#cname').value = pick(a) + pick(b) + (Math.random() < 0.3 ? pick(b) : ''); };
    $('#btn-create').onclick = () => {
      const name = ($('#cname').value || '').trim().slice(0, 16);
      if (name.length < 2 || /[<>]/.test(name)) { $('#cname').focus(); $('#cname').classList.add('err'); $('#cname').setCustomValidity('Use de 2 a 16 caracteres, sem sinais de maior ou menor.'); $('#cname').reportValidity(); $('#cname').oninput=()=>{$('#cname').setCustomValidity('');$('#cname').classList.remove('err')}; return; }
      clearInterval(this._ci); Real.previewEnd();
      const p = newPlayer(name, look); starterKit(p); p.origin = origin; p.diff = diff;
      for (const [id, q] of ORIGINS[origin].items) addItem(p, id, q); p.zeny += ORIGINS[origin].zeny || 0; p.hp = 999; p.sp = 999;
      this.begin(p, true);
    };
    $('#btn-back').onclick = () => { clearInterval(this._ci); document.body.classList.remove('creating'); $('#create').style.display = 'none'; $('#title-menu').style.display = ''; };
    draw();
  },
  begin(p, isNew) {
    if(!M3D.loaded){M3D.ready.then(()=>UI.begin(p,isNew));return}
    $('#title').style.display = 'none'; $('#hud').style.display = '';
    if(isNew){try{backup()}catch{if(!confirm('Não foi possível guardar uma cópia anterior. Iniciar mesmo assim?')){location.reload();return}}}
    G.start(p);
    if (isNew) { G.recalc(); p.hp = G.D.maxHp; p.sp = G.D.maxSp; G.save(); }
  },
  onStart() { setTimeout(() => Tutorial.begin(), 400); this.dirty = true; this.log(`Bem-vindo(a) a Ecos de Aurora, ${G.p.name}!`, 'lvl'); },
  onMap(map) { $('#mapname').textContent = map.def.n; this.closeNpcWins(); this.dirty = true; },
  showHelp() {
    this.dialog('Como jogar', `
      <div class="help">
      ${TouchUI.on ? `<p><b>Joystick</b> (canto esquerdo) para andar, ou <b>toque no chão</b>. <b>Toque em um monstro</b> para atacar; o botão <b>⚔</b> ataca o mais próximo.</p>
      <p><b>Pinça com dois dedos</b> dá zoom; <b>girar dois dedos</b> gira a câmera (ou use ⟲ ⟳). <b>barra superior</b> dá acesso aos menus.</p>
      <p>Toque numa habilidade ou item para <b>usar</b> ou <b>pôr na barra</b>; segure um atalho para esvaziá-lo. Dica: jogue com o celular <b>na horizontal</b> e instale o jogo na tela inicial para tela cheia.</p>` : `<p><b>Clique no chão</b> ou use <b>WASD / setas</b> para andar. <b>Clique em um monstro</b> para atacar sem parar.</p>
      <p><b>Botão direito + arrastar</b> gira a câmera; <b>roda do mouse</b> dá zoom. <b>Q/E</b> também giram.</p>
      <p><b>1–9</b>: atalhos (arraste habilidades e itens para a barra). <b>Espaço</b>: atacar o monstro mais próximo. <b>X</b>: sentar e regenerar mais rápido.</p>`}
      <p><b>C</b> status e equipamentos · <b>I</b> inventário · <b>K</b> habilidades · <b>M</b> mapa-múndi · <b>J</b> história e caçadas · <b>B</b> bestiário · <b>P</b> mascotes · <b>T</b> talentos · <b>O</b> opções.</p>
      <p>Comece no <b>Prado das Flores</b> (portal a leste). No nível de classe 10, fale com o <b>Mestre Orion</b> e escolha uma de ${CLASSES.aprendiz.next.length} classes. Consulte os caminhos em <b>Pausa (U)</b>. Você ganha um talento a cada 10 níveis de base até o 90. O primeiro capítulo libera o <b>Pulso (V)</b>.</p>
      <p>A <b>Cronista Aurélia</b>, em cada cidade, conta a história <i>A Canção da Aurora</i>: suas escolhas entre <b>Coração</b> e <b>Ambição</b> mudam as recompensas e o final.</p>
      <p>Monstros deixam <b>Essências</b> raras: encaixe-as nos equipamentos com espaço [1]. O jogo salva sozinho no navegador.</p>
      </div>`, [{ t: 'Vamos lá!' }]);
  },
  // ---------- utilitários ----------
  log(msg, cls = '') {
    const c = $('#chat'); const l = el('div', 'ln ' + cls); l.textContent = String(msg).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ''); c.appendChild(l);
    while (c.children.length > 80) c.removeChild(c.firstChild);
    c.scrollTop = c.scrollHeight;
  },
  float(pos, text, cls) {
    const e = el('div', 'float ' + cls); e.textContent = text; $('#floats').appendChild(e);
    const p = pos.clone ? pos.clone() : new THREE.Vector3(pos.x, pos.y, pos.z);
    const ox = rand(-14, 14);
    const born = performance.now(), life = cls === 'crit' ? 1100 : 900;
    const tick = () => {
      const t = (performance.now() - born) / life;
      if (t >= 1 || !G.camera) { e.remove(); return; }
      const s = G.screenOf(p);
      e.style.transform = `translate(${s.x + ox - e.offsetWidth / 2}px, ${s.y - t * 50 - (cls === 'crit' ? Math.sin(t * Math.PI) * 14 : 0)}px) scale(${cls === 'crit' ? 1 + Math.max(0, 0.6 - t * 3) : 1})`;
      e.style.opacity = t > 0.65 ? (1 - t) / 0.35 : 1;
      requestAnimationFrame(tick);
    };
    tick();
  },
  banner(title, sub) {
    const b = $('#banner'); b.innerHTML = `<div class="bt">${title}</div><div class="bs">${sub || ''}</div>`;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  },
  fade(on) { $('#fade').classList.toggle('on', on); },
  saved() { const s = $('#savedot'); s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); },
  setCursor(kind) { document.getElementById('game').style.cursor = kind === 'mob' ? 'crosshair' : kind === 'npc' || kind === 'drop' ? 'pointer' : kind === 'target' ? 'cell' : 'default'; },
  castBar(name, k) {
    const c = $('#castbar');
    if (!name) { c.style.display = 'none'; return; }
    c.style.display = 'block'; c.querySelector('.fill').style.width = Math.round(clamp(k, 0, 1) * 100) + '%'; c.querySelector('.lbl').textContent = name;
  },
  showTip(html) { const t = $('#tip'); t.innerHTML = html; t.style.display = 'block'; },
  hideTip() { $('#tip').style.display = 'none'; this.hoverItem = null; },
  itemTip(e) {
    const it = ITEMS[e.id]; const lines = [];
    const typeN = TYPE_NAMES[it.type];
    lines.push(`<div class="tn ${it.unique ? 'uq' : ''}">${e.uid ? itemName(e) : it.n}</div><div class="tt">${typeN}${it.wtype ? ' · ' + WEAPON_NAMES[it.wtype] + (TWO_HANDED.includes(it.wtype) ? ' (2 mãos)' : '') : ''}${it.unique ? ' · <span class="uq">Único</span>' : ''}</div>`);
    if (it.atk) lines.push(`ATQ ${it.atk}${e.ref ? ` <span class="g">(+${e.ref * refineAtk(it.tier || 0)})</span>` : ''}`);
    if (it.matk) lines.push(`ATQ mágico ${it.matk}`);
    if (it.def && it.type !== 'weapon' && it.type !== 'acc') lines.push(`DEF ${it.def}${e.ref ? ` <span class="g">(+${Math.floor(e.ref * (it.type === 'armor' ? 1.5 : 1))})</span>` : ''}`);
    if (it.mdef) lines.push(`DEF mágica ${it.mdef}`);
    if (it.elem) lines.push(`Elemento: <span style="color:${ELEM[it.elem].c}">${ELEM[it.elem].n}</span>`);
    if (it.bonus) lines.push(`<span class="g">${describeFx(it.bonus)}</span>`);
    if (it.resist) lines.push(`<span class="g">${describeFx({ resist: it.resist })}</span>`);
    if (it.type === 'essence') lines.push(`<span class="g">${describeFx(it.fx)}</span><br>Encaixa em: <b>${SLOT_NAMES[it.slot]}</b><br><span class="m">Monstro: ${MONSTERS[it.mob].n} (Nv. ${MONSTERS[it.mob].lv})</span>`);
    else if (it.d) lines.push(it.d);
    if (it.slots) { const es = (e.ess || []).map((x) => `<span class="g">◆ ${ITEMS[x].n}</span>`); for (let i = es.length; i < it.slots; i++) es.push('<span class="m">◇ espaço vazio</span>'); lines.push(es.join('<br>')); }
    if (it.lv && it.lv > 1) lines.push(`<span class="${G.p && G.p.baseLv < it.lv ? 'r' : 'm'}">Requer nível ${it.lv}</span>`);
    if (it.type === 'weapon' && G.p) { const ok = CLASSES[G.p.cls].weapons.includes(it.wtype); if (!ok) lines.push(`<span class="r">Sua classe não pode usar.</span>`); }
    if (G.p && (e.uid || isStack(e.id))) lines.push(`<span class="m">Venda: ${fmt(G.sellPrice(e))} z</span>`);
    return lines.join('<br>');
  },
  skillTip(id) {
    const sk = SKILLS[id], lv = G.skillLv(id) || 1;
    const t = { melee: 'Ataque', aoeSelf: 'Área ao redor', bolt: 'Magia em alvo', aoeTarget: 'Magia em área', ranged: 'Ataque à distância', line: 'Ataque em linha', heal: 'Cura', buff: 'Bônus temporário', passive: 'Passiva', dash: 'Investida' }[sk.type];
    let s = `<div class="tn">${sk.n} <span class="m">Nv. ${G.skillLv(id)}/${sk.max}</span></div><div class="tt">${t}${sk.elem ? ' · <span style="color:' + ELEM[sk.elem].c + '">' + ELEM[sk.elem].n + '</span>' : ''}</div>${sk.desc(lv)}`;
    if (sk.type !== 'passive') s += `<br><span class="m">SP ${sk.sp(lv)}${sk.cast(lv) ? ' · Conjuração ' + (sk.cast(lv) * (G.D ? G.D.castMul : 1)).toFixed(1) + 's' : ''}</span>`;
    if (G.skillLv(id) < sk.max) s += `<br><span class="m">Próximo nível: ${sk.desc(G.skillLv(id) + 1)}</span>`;
    return s;
  },
  // ---------- janelas ----------
  win(id, title, w = 360) {
    let wv = document.getElementById('w-' + id);
    if (!wv) {
      wv = el('div', 'win'); wv.id = 'w-' + id; wv.style.width = w + 'px';
      wv.innerHTML = `<div class="wh"><span>${title}</span><button class="x">×</button></div><div class="wb"></div>`;
      wv.querySelector('.x').onclick = () => this.close(id);
      this.makeDrag(wv, wv.querySelector('.wh'));
      const n = Object.keys(this.open).length;
      wv.style.left = (120 + n * 30) + 'px'; wv.style.top = (90 + n * 26) + 'px';
      $('#windows').appendChild(wv);
      wv.addEventListener('pointerdown', () => this.front(wv));
    }
    wv.querySelector('.wh span').textContent = title;
    this.front(wv);
    return wv;
  },
  front(wv) { this.z = (this.z || 10) + 1; wv.style.zIndex = this.z; },
  makeDrag(wv, h) {
    h.addEventListener('pointerdown', (e) => {
      if (e.target.tagName === 'BUTTON' || TouchUI.on) return;
      const sx = e.clientX - wv.offsetLeft, sy = e.clientY - wv.offsetTop;
      const mv = (ev) => { wv.style.left = clamp(ev.clientX - sx, 0, window.innerWidth - 60) + 'px'; wv.style.top = clamp(ev.clientY - sy, 0, window.innerHeight - 30) + 'px'; };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
  },
  toggle(id) { if (this.open[id]) this.close(id); else { this.open[id] = true; this.render(id); Audio.fx('click'); } },
  close(id) { delete this.open[id]; const w = document.getElementById('w-' + id); if (w) w.remove(); this.hideTip(); },
  closeAll() { for (const id of Object.keys(this.open)) this.close(id); this.closeDialog(); },
  closeNpcWins() { ['shop', 'refine', 'portals', 'board', 'classes', 'socket', 'storage'].forEach((id) => this.close(id)); this.closeDialog(); },
  render(id) {
    if (!this.open[id] || !G.p) return;
    const f = this['r_' + id]; if (f) f.call(this);
  },
  // status
  r_status() {
    const p = G.p, D = G.D, w = this.win('status', 'Personagem', 470), b = w.querySelector('.wb');
    const st = STATS.map((s) => `<div class="strow" title="${STAT_DESC[s]}"><b>${STAT_NAMES[s]}</b><span>${p.st[s]}${D[s] - p.st[s] ? `<i class="g"> +${D[s] - p.st[s]}</i>` : ''}</span><button class="plus" data-s="${s}" ${p.statPts >= statCost(p.st[s]) && p.st[s] < 99 ? '' : 'disabled'}>+</button><small>${statCost(p.st[s])}</small></div>`).join('');
    const eq = EQUIP_SLOTS.map((s) => { const e = p.equip[s]; const n = SLOT_NAMES[s]; return `<div class="eqs" data-slot="${s}">${e ? `<img src="${itemIcon(e.id)}">` : '<div class="emp"></div>'}<div><small>${n}</small><br>${e ? itemName(e) : '<span class="m">—</span>'}</div></div>`; }).join('');
    b.innerHTML = `<div class="stwrap"><div class="stleft"><canvas id="st-prev" class="eqprev" width="240" height="340"></canvas><div class="cname">${p.name}</div><div class="m">${CLASSES[p.cls].n}</div><div class="small m">Nv. ${p.baseLv} · Classe ${p.jobLv}/${CLASSES[p.cls].maxJob}</div><select id="st-traje" class="small" title="Traje do personagem" aria-label="Traje do personagem"><option value="">Roupa da classe</option>${Object.entries(HEROIS).map(([k, h]) => `<option value="${k}"${p.look.traje === k ? ' selected' : ''}>${h.n}</option>`).join('')}</select></div>
      <div class="stmid">${st}<div class="pts">Pontos: <b>${p.statPts}</b></div></div>
      <div class="stright">
        <div>ATQ <b>${D.atk}</b></div><div>ATQ mág. <b>${D.matk}</b></div><div>DEF <b>${D.def}</b> + ${D.vitDef}</div><div>DEF mág. <b>${D.mdef}</b></div>
        <div>Precisão <b>${D.hit}</b></div><div>Esquiva <b>${D.flee}</b></div><div>Crítico <b>${D.crit}%</b></div><div>Vel. ataque <b>${D.aspd.toFixed(2)}/s</b></div>
        <div>Alcance <b>${D.range.toFixed(1)}</b></div><div>Arma <b>${WEAPON_NAMES[D.wtype]}</b>${D.welem !== 'neutro' ? ` <span style="color:${ELEM[D.welem].c}">(${ELEM[D.welem].n})</span>` : ''}</div>
        ${p.pet ? `<div>Mascote <b>${MONSTERS[p.pet].n}</b></div>` : ''}${Object.keys(G.pstatus).length ? `<div class="r">${Object.keys(G.pstatus).map((k) => STATUS[k].n).join(', ')}</div>` : ''}
      </div></div><div class="eqgrid">${eq}</div>
      <div class="m small">Clique em um equipamento para removê-lo. Passe o mouse nos atributos para ver o que fazem.</div>`;
    b.querySelector('#st-traje').onchange = (e) => this.setTraje(e.target.value);
    b.querySelectorAll('.plus').forEach((x) => (x.onclick = () => G.addStat(x.dataset.s)));
    b.querySelectorAll('.eqs').forEach((x) => {
      const e = p.equip[x.dataset.slot];
      x.onclick = () => { if (!e) return; if (TouchUI.on) return TouchUI.equipSheet(x.dataset.slot); G.unequip(x.dataset.slot); };
      x.onmouseenter = () => { if (e) this.showTip(this.itemTip(e)); }; x.onmouseleave = () => this.hideTip();
    });
  },
  // inventário
  r_inv() {
    const p = G.p, w = this.win('inv', 'Inventário', 400), b = w.querySelector('.wb');
    this.invTab = this.invTab || 'use';
    const tabs = [['use', 'Itens'], ['equip', 'Equipamentos'], ['etc', 'Materiais'], ['card', 'Essências']];
    const filt = (e) => { const t = ITEMS[e.id].type; return this.invTab === 'use' ? t === 'use' : this.invTab === 'equip' ? EQUIP_TYPES.includes(t) : this.invTab === 'card' ? t === 'essence' : t === 'etc' || t === 'ore'; };
    const list = p.inv.filter(filt);
    b.innerHTML = `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${k === this.invTab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
      <div class="grid scroll">${list.map((e, i) => `<div class="cell" data-i="${p.inv.indexOf(e)}" draggable="${ITEMS[e.id].type === 'use'}"><img src="${itemIcon(e.id)}">${e.qty > 1 ? `<span class="q">${e.qty}</span>` : ''}${e.ref ? `<span class="rf">+${e.ref}</span>` : ''}</div>`).join('')}${'<div class="cell empty"></div>'.repeat(Math.max(0, 30 - list.length))}</div>
      <div class="invfoot"><span>💰 <b>${fmt(p.zeny)}</b> z</span><span class="m">${p.inv.length} itens · ${TouchUI.on ? 'toque: usar/equipar' : 'clique duplo: usar/equipar'}</span></div>`;
    b.querySelectorAll('.tab').forEach((t) => (t.onclick = () => { this.invTab = t.dataset.t; this.render('inv'); }));
    b.querySelectorAll('.cell[data-i]').forEach((c) => {
      const e = p.inv[+c.dataset.i];
      c.ondblclick = () => { if (TouchUI.on) return; this.hideTip(); G.useItem(e); };
      c.onclick = () => { if (TouchUI.on) { this.hideTip(); TouchUI.itemSheet(e); } };
      c.onmouseenter = () => { this.hoverItem = { kind: 'item', id: e.id, ok: ITEMS[e.id].type === 'use' }; this.showTip(this.itemTip(e)); };
      c.onmouseleave = () => this.hideTip();
      c.ondragstart = (ev) => ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'item', id: e.id }));
    });
  },
  hoverAssign(i) {
    if (!this.hoverItem || !this.hoverItem.ok) return false;
    G.p.hotbar[i] = { kind: this.hoverItem.kind, id: this.hoverItem.id }; this.dirty = true; Audio.fx('click');
    this.log(`Atalho ${i + 1} definido.`, 'sys');
    return true;
  },
  // habilidades
  r_skills() {
    const p = G.p, w = this.win('skills', 'Habilidades', 420), b = w.querySelector('.wb');
    const line = classLine(p.cls);
    b.innerHTML = `<div class="pts">Pontos de habilidade: <b>${p.skillPts}</b></div><div class="scroll sklist">` + line.map((c) => `<h4 class="skh">${CLASSES[c].n}</h4>` + CLASSES[c].skills.map((id) => {
      const sk = SKILLS[id], lv = p.skills[id] || 0, can = p.skillPts > 0 && lv < sk.max && (!sk.req || c !== p.cls || p.jobLv >= sk.req);
      return `<div class="skrow"><img src="${skillIcon(id)}" draggable="${lv > 0 && sk.type !== 'passive'}" data-id="${id}" class="${lv ? '' : 'dim'}"><div class="skn"><b>${sk.n}</b> <span class="m">${lv}/${sk.max}${sk.type === 'passive' ? ' · passiva' : ''}</span><div class="small">${sk.desc(Math.max(1, lv))}</div></div><button class="plus" data-id="${id}" ${can ? '' : 'disabled'}>+</button></div>`;
    }).join('')).join('') + `</div><div class="m small">${TouchUI.on ? 'Toque no ícone para usar ou pôr na barra de atalhos.' : 'Arraste o ícone para a barra de atalhos (ou passe o mouse e aperte 1–9).'}</div>`;
    b.querySelectorAll('.plus').forEach((x) => (x.onclick = () => G.learnSkill(x.dataset.id)));
    b.querySelectorAll('img[data-id]').forEach((im) => {
      const id = im.dataset.id;
      im.ondragstart = (ev) => ev.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'skill', id }));
      im.onmouseenter = () => { this.hoverItem = { kind: 'skill', id, ok: (G.p.skills[id] || 0) > 0 && SKILLS[id].type !== 'passive' }; this.showTip(this.skillTip(id)); };
      im.onmouseleave = () => this.hideTip();
      im.onclick = () => { if (TouchUI.on) { this.hideTip(); return TouchUI.skillSheet(id); } G.trySkill(id); };
    });
  },
  // mapa-múndi
  r_worldmap() {
    const p = G.p, w = this.win('worldmap', 'Mapa-múndi — Continente de Aurora', 940), b = w.querySelector('.wb');
    const cur = MAPS[p.map], curField = cur.dungeon ? DUNGEONS.find((d) => d[0] === cur.dungeon)[3] : p.map;
    const cell = (id) => { const m = MAPS[id], v = p.visited.includes(id);
      const dun = m.portals.filter((q) => q.at).map((q) => q.label);
      return `<div class="wg ${m.town ? 'town' : ''} ${id === curField ? 'here' : ''} ${v ? '' : 'unk'}" data-id="${id}" style="--c:${m.pal.g1};--c2:${m.pal.g2}"><b>${m.town ? '🏠 ' : ''}${m.n}</b><small>${m.town ? 'Cidade' : 'Nv. ' + m.lv}</small>${dun.length ? `<small class="dn">⛩ ${dun.join(', ')}</small>` : ''}${m.boss && v ? '<small class="r">👑 chefe</small>' : ''}</div>`; };
    let grid = '';
    for (let y = 0; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x++) grid += cell(gridAt(x, y)[0]);
    b.innerHTML = `<div class="wgrid">${grid}</div><div class="small m">Cada mapa se conecta aos vizinhos pelos portais nas bordas. ⛩ = entrada de masmorra.${cur.dungeon ? ` Você está em: <b>${cur.n}</b>.` : ''} Passe o mouse para ver detalhes.</div>`;
    b.querySelectorAll('.wg').forEach((c) => { const id = c.dataset.id, m = MAPS[id]; c.onmouseenter = () => { const v = p.visited.includes(id);
      const dl = m.portals.filter((q) => q.at).map((q) => { const fl = MAP_ORDER.map((k) => MAPS[k]).filter((x) => x.dungeon && x.id.startsWith(q.to.replace(/1$/, ''))); const bs = fl.find((f) => f.boss); return `<br>⛩ <b>${q.label}</b>: ${fl.map((f) => f.lv).join(' → ')}${bs ? ' (chefe: ' + MONSTERS[bs.boss].n + ')' : ''}`; }).join('');
      this.showTip(`<div class="tn">${m.n}</div><div class="tt">${m.town ? 'Cidade (zona segura)' : 'Nível ' + m.lv}</div>${v ? m.spawns.map(([s2]) => MONSTERS[s2].n).join(', ') + (m.boss ? `<br><span class="r">Chefe: ${MONSTERS[m.boss].n} (Nv. ${MONSTERS[m.boss].lv})</span>` : '') + dl : '<span class="m">Ainda não explorado</span>'}`); }; c.onmouseleave = () => this.hideTip(); });
  },
  // bestiário
  r_bestiary() {
    const p = G.p, w = this.win('bestiary', 'Bestiário e Álbum de Essências', 640), b = w.querySelector('.wb');
    const all = Object.values(MONSTERS).sort((a, c) => a.lv - c.lv), seen = all.filter((m) => p.kills[m.id]);
    b.innerHTML = `<div class="small">Derrotados: <b>${seen.length}/${all.length}</b> espécies · Essências encontradas: <b>${Object.keys(p.cards).length}/${all.length}</b></div><div class="bgrid scroll">${all.map((m) => { const k = p.kills[m.id] || 0; return `<div class="bc ${k ? '' : 'unk'} ${m.boss ? 'boss' : ''}" data-id="${m.id}"><canvas width="56" height="56" data-m="${k ? m.id : ''}"></canvas><small>${k ? m.n : '???'}</small><small class="m">Nv. ${m.lv}${p.cards[m.id] ? ' ✦' : ''}</small></div>`; }).join('')}</div>`;
    b.querySelectorAll('canvas[data-m]').forEach((cv) => { const x = cv.getContext('2d'); if (!cv.dataset.m) { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(28, 30, 16, 0, TAU); x.fill(); return; } x.drawImage(mobTexture(cv.dataset.m).tex.image, 0, 0, 56, 56); });
    b.querySelectorAll('.bc').forEach((c) => { const m = MONSTERS[c.dataset.id], k = p.kills[m.id] || 0; c.onmouseenter = () => { if (!k) return this.showTip(`<div class="tn">???</div><div class="tt">Nv. ${m.lv}</div><span class="m">Derrote para registrar.</span>`);
      const where = MAP_ORDER.filter((id) => MAPS[id].spawns.some(([x]) => x === m.id) || MAPS[id].boss === m.id).map((id) => MAPS[id].n);
      this.showTip(`<div class="tn">${m.boss ? '👑 ' : ''}${m.n}</div><div class="tt">Nv. ${m.lv} · <span style="color:${ELEM[m.elem].c}">${ELEM[m.elem].n}</span> · ${RACES[m.race]} · ${SIZES[m.size]}</div>HP ${fmt(m.hp)} · ATQ ${m.atk[0]}–${m.atk[1]} · DEF ${m.def} · EXP ${fmt(m.exp)}<br>Derrotados: <b>${k}</b><br><span class="m">Onde: ${where.join(', ') || '—'}</span><br><span class="small">Drops: ${m.drops.slice(0, 10).map(([id, ch]) => `${ITEMS[id].n} (${ch >= 0.1 ? Math.round(ch * 100) : (ch * 100).toFixed(1)}%)`).join(', ')}</span><br><span class="g">Essência: ${describeFx(ITEMS['ess_' + m.id].fx)} (${SLOT_NAMES[ITEMS['ess_' + m.id].slot]})</span>`); };
      c.onmouseleave = () => this.hideTip(); });
  },
  // talentos
  openTalents() { this.open.talents = true; this.render('talents'); },
  r_talents() {
    const p = G.p, w = this.win('talents', 'Talentos', 560), b = w.querySelector('.wb'), pend = G.pendingTalent();
    b.innerHTML = `<div class="small">A cada <b>10 níveis de base</b> você escolhe <b>1 talento entre 3</b>. A escolha é permanente e define seu estilo.</div>
      <div class="tgrid">${TALENT_TIERS.map(([lv, ts]) => { const got = ts.find((t) => p.talents.includes(t)); const can = pend && pend[0] === lv;
        return `<div class="trow ${p.baseLv < lv ? 'lock' : ''}"><div class="tlv">Nv. ${lv}</div>${ts.map((t) => `<button class="tal ${got === t ? 'on' : ''} ${got && got !== t ? 'off' : ''}" data-t="${t}" ${can ? '' : 'disabled'}><b>${TALENTS[t].n}</b><small>${TALENTS[t].d}</small></button>`).join('')}</div>`; }).join('')}</div>`;
    b.querySelectorAll('.tal').forEach((x) => (x.onclick = () => { G.pickTalent(x.dataset.t); this.render('talents'); this.dirty = true; }));
  },
  // mascotes
  r_pets() {
    const p = G.p, w = this.win('pets', 'Mascotes', 440), b = w.querySelector('.wb');
    b.innerHTML = `<div class="small">Domestique monstros usando petiscos (vendidos nas lojas): use o petisco perto do monstro — quanto mais fraco ele estiver, maior a chance. O mascote ativo segue você e dá bônus.</div><div class="list">${Object.keys(PETS).map((id) => { const has = p.pets.includes(id); return `<div class="row"><canvas width="40" height="40" data-m="${id}"></canvas><span><b>${MONSTERS[id].n}</b><br><i class="small ${has ? 'g' : 'm'}">${PETS[id].d}</i><br><i class="small m">Petisco: ${ITEMS[PETS[id].item].n}</i></span>${has ? `<button class="mini" data-id="${id}">${p.pet === id ? 'Guardar' : 'Chamar'}</button>` : '<b class="m">—</b>'}</div>`; }).join('')}</div>`;
    b.querySelectorAll('canvas[data-m]').forEach((cv) => cv.getContext('2d').drawImage(mobTexture(cv.dataset.m).tex.image, 0, 0, 40, 40));
    b.querySelectorAll('button[data-id]').forEach((x) => (x.onclick = () => { G.setPet(p.pet === x.dataset.id ? null : x.dataset.id); this.render('pets'); }));
  },
  // missões
  r_quests() {
    const p = G.p, w = this.win('quests', 'História e caçadas', 400), b = w.querySelector('.wb'), s = p.story;
    const hist = STORY.slice(0, s.ch).map((c, i) => { const ch = c.choices[s.choices[i]]; return `<div class="small">✔ <b>${i + 1}. ${c.t}</b>${ch ? ` — <span class="${ch.side === 'luz' ? 'g' : ch.side === 'sombra' ? 'r' : 'm'}">${ch.t}</span>` : ''}</div>`; }).join('');
    const story = `<div class="storybox"><div class="skh">📖 A Canção da Aurora</div><div><b>${Story.tracker() || 'História concluída!'}</b></div><div class="small m">Coração ${s.light} · Ambição ${s.shadow}. As escolhas mudam as recompensas e o final.</div>${hist ? `<details><summary class="small">Capítulos anteriores</summary>${hist}</details>` : ''}</div><div class="skh">Caçadas</div>`;
    b.innerHTML = story + (p.quests.length ? p.quests.map((q, i) => `<div class="qrow"><b>${MONSTERS[q.mob].n}</b> <span>${q.count}/${q.need}</span><div class="small m">Recompensa: ${fmt(q.exp)} EXP · ${fmt(q.zeny)} z</div><button class="mini" data-i="${i}">Desistir</button></div>`).join('') : '<div class="m">Nenhuma caçada ativa. Visite o Quadro de Caçadas em qualquer cidade.</div>');
    b.querySelectorAll('button[data-i]').forEach((x) => (x.onclick = () => { p.quests.splice(+x.dataset.i, 1); this.dirty = true; }));
  },
  r_options() {
    const p = G.p, w = this.win('options', 'Opções', 340), b = w.querySelector('.wb');
    const ck = (k, n) => `<label class="ck"><input type="checkbox" data-k="${k}" ${p.opts[k] ? 'checked' : ''}> ${n}</label>`;
    b.innerHTML = ck('music', 'Música') + ck('sfx', 'Efeitos sonoros') + ck('autoLoot', 'Coletar itens automaticamente') + ck('showNames', 'Mostrar nomes dos monstros') +
      `<label class="ck"><input type="checkbox" id="o-touch" ${TouchUI.on ? 'checked' : ''}> Controles de toque (joystick)</label>
      <label class="ck"><input type="checkbox" id="o-fps" ${G.fpsCap ? 'checked' : ''}> Limitar a 30 FPS (economiza bateria)</label>
      <div class="crow2">Visual: <button class="mini ${VIS3D ? 'on' : ''}" data-vis="3d">3D (Blender)</button> <button class="mini ${VIS3D ? '' : 'on'}" data-vis="2d">2D clássico</button></div>
      <div class="crow2">Estilo: <button class="mini ${REAL ? 'on' : ''}" data-est="1">Realista</button> <button class="mini ${REAL ? '' : 'on'}" data-est="0">Desenho</button></div>
      <div class="crow2">Aparência: <button class="mini" data-ap="face">Rosto: ${FACES[p.look.face || 0].n} ▸</button> <button class="mini" data-ap="expr">Expressão: ${EXPRS[p.look.expr || 0].n} ▸</button></div>
      <div class="crow2">Gráficos: ${Object.entries(QUALITY).map(([k, q]) => `<button class="mini ${TouchUI.quality === k ? 'on' : ''}" data-q="${k}">${q.n}</button>`).join(' ')}</div>` +
      `<div class="btnrow"><button id="o-save">Salvar agora</button><button id="o-help">Controles</button></div><div class="btnrow"><button id="o-exp">📤 Exportar save</button><button id="o-imp">Importar save</button></div><div class="btnrow"><button id="o-title">Voltar ao título</button><button id="o-del" class="danger">Apagar save</button></div>
      <div class="small m">Tempo de jogo: ${Math.floor(p.playTime / 3600)}h ${Math.floor(p.playTime / 60) % 60}min · Monstros derrotados: ${fmt(Object.values(p.kills).reduce((a, b) => a + b, 0))}</div>`;
    b.querySelectorAll('input[data-k]').forEach((i) => (i.onchange = () => { p.opts[i.dataset.k] = i.checked; Audio.setMusic(p.opts.music); Audio.setSfx(p.opts.sfx); }));
    $('#o-fps').onchange = (e) => TouchUI.setFps30(e.target.checked);
    $('#o-touch').onchange = (e) => { TouchUI.setTouch(e.target.checked); this.render('options'); };
    b.querySelectorAll('button[data-vis]').forEach((x) => (x.onclick = () => { G.setVisual(x.dataset.vis === '3d'); this.render('options'); }));
    b.querySelectorAll('button[data-est]').forEach((x) => (x.onclick = () => { const r = x.dataset.est === '1'; if (r !== REAL) setEstilo(r); }));
    b.querySelectorAll('button[data-ap]').forEach((x) => (x.onclick = () => { const k = x.dataset.ap; p.look[k] = ((p.look[k] || 0) + 1) % (k === 'face' ? FACES : EXPRS).length; G.hero.setLook(G.heroLook()); this.render('options'); }));
    b.querySelectorAll('button[data-q]').forEach((x) => (x.onclick = () => { TouchUI.setQuality(x.dataset.q); this.render('options'); }));
    $('#o-save').onclick = () => { if(G.save())this.log('Jogo salvo.', 'sys'); };
    $('#o-exp').onclick = () => SaveIO.exportDialog();
    $('#o-imp').onclick = () => SaveIO.importDialog();
    $('#o-help').onclick = () => this.showHelp();
    $('#o-title').onclick = () => { if(G.save())location.reload(); };
    $('#o-del').onclick = () => { if (confirm('Apagar o progresso e a cópia anterior?')) { localStorage.removeItem(SAVE_KEY);localStorage.removeItem(OLD_SAVE_KEY);localStorage.removeItem(previousKey); G.running=false;location.reload(); } };
  },
  // ---------- NPCs ----------
  openNpc(n) {
    Audio.fx('click'); Ev.emit('npc', n.id);
    const p = G.p, town = G.map.def.n;
    if (n.id === 'loja') return this.openShop();
    if (n.id === 'ferreiro') return this.openRefine();
    if (n.id === 'portais') return this.openPortals();
    if (n.id === 'quadro') return this.openBoard();
    if (n.id === 'armazem') return this.openStorage();
    if (n.id === 'cronista') return Story.talk();
    if (n.id === 'fenda') return Endless.talk();
    if (n.id === 'cura') {
      p.hp = G.D.maxHp; p.sp = G.D.maxSp; G.pstatus = {}; G.fx.pillar(G.hero.pos, '#9bffb0', 4, 1, 0.8); Audio.fx('heal');
      G.buffs = G.buffs.filter((b) => b.id !== 'bencaoVila'); G.buffs.push({ id: 'bencaoVila', n: 'Bênção da Cidade', until: G.now + 300, fx: { for: 3, agi: 3, des: 3, int: 3 } }); G.recalc();
      return this.dialog('Curandeira Mel', `Pronto! Curei seus ferimentos, removi efeitos negativos e lancei uma <b>Bênção da Cidade</b> (+3 FOR/AGI/INT/DES por 5 minutos). Seu ponto de retorno é <b>${MAPS[p.save].n}</b>.`, [{ t: 'Obrigado!' }]);
    }
    if (n.id === 'mestre') {
      const c = CLASSES[p.cls];
      if (!c.next.length) return this.dialog('Mestre Orion', `Saudações, ${c.n} ${p.name}! Você chegou ao ápice da sua linhagem. Os maiores desafios estão na <b>Torre do Abismo</b>, nas Ruínas Celestes...`, [{ t: 'Até mais' }]);
      if (c.tier === 0 && p.jobLv < 10) return this.dialog('Mestre Orion', `Bem-vindo(a), aprendiz! Quando chegar ao <b>nível de classe 10</b> (você está no ${p.jobLv}), volte e escolha entre ${c.next.length} caminhos. Dica: o Prado das Flores, ao norte da Vila Aurora, é ótimo para treinar.`, [{ t: 'Entendi' }]);
      if (c.tier === 1 && (p.jobLv < 40 || p.baseLv < 45)) return this.dialog('Mestre Orion', `${c.n} ${p.name}, confira suas próximas classes:<br>${c.next.map((n) => `<br>• <b>${CLASSES[n].n}</b> — <i>${CLASSES[n].desc}</i>`).join('')}<br><br>Requisitos: nível de classe 40 (você: ${p.jobLv}) e nível de base 45 (você: ${p.baseLv}).`, [{ t: 'Vou treinar!' }]);
      return this.openClasses();
    }
  },
  dialog(title, html, buttons) {
    const d = $('#dialog'); d.style.display = 'block';
    d.innerHTML = `<div class="dh">${title}</div><div class="db">${html}</div><div class="btnrow">${buttons.map((b, i) => `<button data-i="${i}">${b.t}</button>`).join('')}</div>`;
    d.querySelectorAll('button').forEach((x) => (x.onclick = () => { const b = buttons[+x.dataset.i]; this.closeDialog(); b.f && b.f(); }));
  },
  closeDialog() { $('#dialog').style.display = 'none'; },
  openClasses() {
    const p = G.p, ids = CLASSES[p.cls].next;
    this.open.classes = true; const w = this.win('classes', CLASSES[p.cls].tier === 0 ? 'Escolha sua classe' : 'Classe avançada', ids.length > 3 ? 760 : 420), b = w.querySelector('.wb');
    const wpn = (id) => CLASSES[id].weapons.find((x) => x !== 'punho' && x !== 'adaga') || 'adaga';
    b.innerHTML = `<div class="classes">${ids.map((id) => { const c = CLASSES[id]; return `<div class="ccard"><canvas width="100" height="140" data-c="${id}"></canvas><b>${c.n}</b><div class="small">${c.desc}</div><div class="small m">Armas: ${c.weapons.filter((x) => x !== 'punho').map((x) => WEAPON_NAMES[x]).join(', ')}</div><div class="small g">${c.skills.map((s) => SKILLS[s].n).join(' · ')}</div><button data-id="${id}">Escolher</button></div>`; }).join('')}</div>`;
    b.querySelectorAll('canvas').forEach((cv) => { const id = cv.dataset.c; drawHero(cv.getContext('2d'), { outfit: id, hair: p.look.hair, hairStyle: p.look.hairStyle, skin: p.look.skin, eye: p.look.eye, weapon: wpn(id) }, 'front', 0); });
    b.querySelectorAll('button[data-id]').forEach((x) => (x.onclick = () => { const id = x.dataset.id; if (confirm(`Tornar-se ${CLASSES[id].n}? Essa escolha é permanente.`)) { G.changeClass(id); this.close('classes'); } }));
  },
  openShop() {
    this.open.shop = true; const p = G.p, tid = G.map.id, w = this.win('shop', 'Loja — ' + G.map.def.n, 720), b = w.querySelector('.wb');
    this.shopTab = this.shopTab || 'use';
    const tabs = [['use', 'Consumíveis'], ['weapon', 'Armas'], ['armor', 'Armaduras'], ['other', 'Acessórios e chapéus']];
    const cat = (id) => { const t = ITEMS[id].type; return t === 'use' || t === 'etc' ? 'use' : t === 'weapon' ? 'weapon' : ['armor', 'shield', 'garment', 'shoes'].includes(t) ? 'armor' : 'other'; };
    const buy = shopList(tid).filter((id) => cat(id) === this.shopTab && (!ITEMS[id].lv || ITEMS[id].lv <= p.baseLv + 15));
    const sell = p.inv.filter((e) => !Object.values(p.equip).includes(e));
    b.innerHTML = `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${k === this.shopTab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
      <div class="shop"><div class="col"><h4>Comprar${G.D.discount ? ` <span class="g small">(−${Math.round(G.D.discount)}%)</span>` : ''}</h4><div class="list">${buy.map((id) => `<div class="row" data-id="${id}"><img src="${itemIcon(id)}"><span>${ITEMS[id].n}${ITEMS[id].lv > 1 ? ` <i class="m small">Nv.${ITEMS[id].lv}</i>` : ''}</span><b>${fmt(G.buyPrice(id))} z</b>${isStack(id) ? `<input type="number" min="1" max="99" value="1">` : ''}<button class="mini" ${p.zeny >= G.buyPrice(id) ? '' : 'disabled'}>Comprar</button></div>`).join('') || '<div class="m">Nada nesta categoria.</div>'}</div></div>
      <div class="col"><h4>Vender${G.D.sellPct ? ` <span class="g small">(+${Math.round(G.D.sellPct)}%)</span>` : ''}</h4><div class="list">${sell.map((e) => `<div class="row" data-i="${p.inv.indexOf(e)}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}${e.qty > 1 ? ' ×' + e.qty : ''}</span><b>${fmt(G.sellPrice(e))} z</b><button class="mini">Vender</button></div>`).join('') || '<div class="m">Nada para vender.</div>'}</div>
      <button id="sell-loot" class="wide">Vender todos os materiais de monstros</button></div></div><div class="invfoot"><span>💰 <b>${fmt(p.zeny)}</b> z</span></div>`;
    b.querySelectorAll('.tab').forEach((t) => (t.onclick = () => { this.shopTab = t.dataset.t; this.openShop(); }));
    b.querySelectorAll('.row[data-id]').forEach((r) => {
      const id = r.dataset.id;
      r.onmouseenter = () => this.showTip(this.itemTip({ id })); r.onmouseleave = () => this.hideTip();
      if (TouchUI.on) r.querySelectorAll('img,span').forEach((x) => (x.onclick = () => this.dialog(ITEMS[id].n, `<div class="tipsheet">${this.itemTip({ id })}</div>`, [{ t: 'Fechar' }])));
      r.querySelector('button').onclick = () => {
        const q = r.querySelector('input') ? clamp(+r.querySelector('input').value || 1, 1, 99) : 1;
        const cost = G.buyPrice(id) * q; if (p.zeny < cost) { this.log('Zeny insuficiente.', 'warn'); return; }
        p.zeny -= cost; addItem(p, id, q); Audio.fx('coin'); this.log(`Comprou ${q}× ${ITEMS[id].n}.`, 'loot'); this.openShop();
      };
    });
    b.querySelectorAll('.row[data-i]').forEach((r) => {
      const e = p.inv[+r.dataset.i];
      r.onmouseenter = () => this.showTip(this.itemTip(e)); r.onmouseleave = () => this.hideTip();
      r.querySelector('button').onclick = () => {
        if ((!isStack(e.id) && (e.ref > 2 || (e.ess || []).length || ITEMS[e.id].unique)) || ITEMS[e.id].type === 'essence') { if (!confirm(`Vender ${itemName(e)}?`)) return; }
        p.zeny += G.sellPrice(e); removeInv(p, e, 1); Audio.fx('coin'); this.hideTip(); this.openShop();
      };
    });
    $('#sell-loot').onclick = () => { let t = 0; for (const e of p.inv.slice()) if (e.id.startsWith('loot_')) { t += G.sellPrice(e) * e.qty; removeInv(p, e); } p.zeny += t; if (t) { Audio.fx('coin'); this.log(`Vendeu materiais por ${fmt(t)} z.`, 'loot'); } this.openShop(); };
  },
  openStorage() {
    this.open.storage = true; const p = G.p, w = this.win('storage', 'Armazém (compartilhado entre cidades)', 640), b = w.querySelector('.wb');
    const inv = p.inv.filter((e) => !Object.values(p.equip).includes(e));
    const row = (e, i, k) => `<div class="row" data-k="${k}" data-i="${i}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}${e.qty > 1 ? ' ×' + e.qty : ''}</span><button class="mini">${k === 'inv' ? 'Guardar' : 'Retirar'}</button></div>`;
    b.innerHTML = `<div class="shop"><div class="col"><h4>Mochila (${inv.length})</h4><div class="list">${inv.map((e) => row(e, p.inv.indexOf(e), 'inv')).join('') || '<div class="m">Vazia.</div>'}</div><button id="st-all" class="wide">Guardar todos os materiais e essências</button></div>
      <div class="col"><h4>Armazém (${p.storage.length}/300)</h4><div class="list">${p.storage.map((e, i) => row(e, i, 'st')).join('') || '<div class="m">Vazio.</div>'}</div></div></div><div class="small m">Guardar custa 30 z por operação. Itens empilháveis vão todos de uma vez.</div>`;
    b.querySelectorAll('.row').forEach((r) => {
      const from = r.dataset.k === 'inv' ? p.inv : p.storage, to = r.dataset.k === 'inv' ? p.storage : p.inv, e = from[+r.dataset.i];
      r.onmouseenter = () => this.showTip(this.itemTip(e)); r.onmouseleave = () => this.hideTip();
      r.querySelector('button').onclick = () => {
        if (r.dataset.k === 'inv') { if (p.storage.length >= 300) return this.log('Armazém cheio.', 'warn'); if (p.zeny < 30) return this.log('Zeny insuficiente.', 'warn'); p.zeny -= 30; }
        from.splice(from.indexOf(e), 1); if (isStack(e.id)) addItem(p, e.id, e.qty, to); else to.push(e);
        Audio.fx('click'); this.hideTip(); this.openStorage(); this.dirty = true;
      };
    });
    $('#st-all').onclick = () => { for (const e of p.inv.slice()) { const t = ITEMS[e.id].type; if (t === 'etc' || t === 'essence' || t === 'ore') { p.inv.splice(p.inv.indexOf(e), 1); addItem(p, e.id, e.qty, p.storage); } } Audio.fx('click'); this.openStorage(); this.dirty = true; };
  },
  openRefine() {
    this.open.refine = true; const p = G.p, w = this.win('refine', 'Ferreiro Bruno — Refino e Forja', 620), b = w.querySelector('.wb');
    this.refTab = this.refTab || 'ref';
    const tabs = [['ref', 'Refinar'], ['forge', 'Forjar']];
    let html = `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${k === this.refTab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>`;
    let items = [];
    if (this.refTab === 'ref') {
      for (const s of EQUIP_SLOTS) if (p.equip[s] && ITEMS[p.equip[s].id].type !== 'acc') items.push(p.equip[s]);
      for (const e of p.inv) if (e.uid && EQUIP_TYPES.includes(ITEMS[e.id].type) && ITEMS[e.id].type !== 'acc') items.push(e);
      const prot = countItem(p, 'pergaminhoProtecao'), ori = countItem(p, 'oridecon');
      html += `<div class="small">Refinar aumenta ATQ (armas) ou DEF (equipamentos). Cada tentativa gasta <b>1 Pedra de Refino</b> (você tem ${ori}) e zeny. Até <b>+4</b> é seguro; acima disso a falha <b class="r">quebra o item</b>, a não ser que você tenha um <b>Pergaminho de Proteção</b> (você tem ${prot}).</div>
      <div class="list">${items.map((e, i) => { const r = G.refineInfo(e); const eq = Object.values(p.equip).includes(e); return `<div class="row" data-i="${i}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}${eq ? ' <i class="m">(equipado)</i>' : ''}</span>${r.max ? '<b>MÁX</b>' : `<b>${fmt(r.cost)} z · ${r.chance}%</b><button class="mini" ${p.zeny >= r.cost && ori ? '' : 'disabled'}>Refinar</button>`}</div>`; }).join('') || '<div class="m">Você não tem equipamentos refináveis.</div>'}</div>`;
    } else {
      const tierMax = Math.min(9, tierOf(p.baseLv + 12));
      this.forgeType = this.forgeType || 'weapon';
      const recs = RECIPES.filter((r) => { const it = ITEMS[r.id]; return it.tier <= tierMax && (this.forgeType === 'weapon' ? it.type === 'weapon' : it.type !== 'weapon'); }).sort((a, c) => ITEMS[a.id].tier - ITEMS[c.id].tier);
      items = recs;
      html += `<div class="small">Forje equipamentos com <b>minérios</b> dropados por monstros (cada região tem o seu). Há chance de o item sair já refinado! <button class="mini ftype" data-f="weapon" ${this.forgeType === 'weapon' ? 'disabled' : ''}>Armas</button> <button class="mini ftype" data-f="armor" ${this.forgeType !== 'weapon' ? 'disabled' : ''}>Equipamentos</button></div>
      <div class="list">${recs.map((r, i) => { const ok = p.zeny >= r.zeny && r.need.every(([id, q]) => countItem(p, id) >= q); return `<div class="row" data-i="${i}"><img src="${itemIcon(r.id)}"><span>${ITEMS[r.id].n} <i class="m small">Nv.${ITEMS[r.id].lv}</i><br><i class="small">${r.need.map(([id, q]) => `<span class="${countItem(p, id) >= q ? 'g' : 'r'}">${q}× ${ITEMS[id].n} (${countItem(p, id)})</span>`).join(' · ')}</i></span><b>${fmt(r.zeny)} z</b><button class="mini" ${ok ? '' : 'disabled'}>Forjar</button></div>`; }).join('')}</div>`;
    }
    b.innerHTML = html + `<div id="ref-msg" class="small"></div><div class="invfoot"><span>💰 <b>${fmt(p.zeny)}</b> z</span></div>`;
    b.querySelectorAll('.tab').forEach((t) => (t.onclick = () => { this.refTab = t.dataset.t; this.openRefine(); }));
    b.querySelectorAll('.ftype').forEach((t) => (t.onclick = () => { this.forgeType = t.dataset.f; this.openRefine(); }));
    b.querySelectorAll('.row').forEach((r) => {
      const e = items[+r.dataset.i];
      r.onmouseenter = () => this.showTip(this.itemTip(this.refTab === 'ref' ? e : { id: e.id })); r.onmouseleave = () => this.hideTip();
      const btn = r.querySelector('button'); if (!btn) return;
      btn.onclick = () => {
        let res;
        if (this.refTab === 'ref') { const info = G.refineInfo(e); if (info.chance < 100 && !countItem(p, 'pergaminhoProtecao') && !confirm(`Chance de sucesso: ${info.chance}%. Se falhar, o item QUEBRA. Continuar?`)) return; res = G.refine(e); }
        else res = G.forge(e);
        this.hideTip(); this.openRefine(); const m = $('#ref-msg'); m.textContent = res.msg; m.className = 'small ' + (res.ok ? 'g' : 'r');
        this.log(res.msg, res.ok ? 'lvl' : 'warn');
      };
    });
  },
  openPortals() {
    this.open.portals = true; const p = G.p, w = this.win('portals', 'Guia dos Portais', 420), b = w.querySelector('.wb');
    const cost = (id) => MAPS[id].town ? 200 : 100 + (parseInt(MAPS[id].lv) || 1) * 40;
    const list = MAP_ORDER.filter((id) => id !== G.map.id && p.visited.includes(id) && !MAPS[id].dungeon || (MAPS[id].floor === 1 && p.visited.includes(id)));
    b.innerHTML = `<div class="small">Posso levar você a qualquer lugar que já tenha visitado (cidades, campos e entradas de masmorras).</div><div class="list">${list.map((id) => `<div class="row" data-id="${id}"><span>${MAPS[id].town ? '🏠 ' : MAPS[id].dungeon ? '⛩ ' : ''}${MAPS[id].n} <i class="m">${MAPS[id].town ? '' : '(Nv. ' + MAPS[id].lv + ')'}</i></span><b>${fmt(cost(id))} z</b><button class="mini" ${p.zeny >= cost(id) ? '' : 'disabled'}>Ir</button></div>`).join('') || '<div class="m">Explore primeiro! O Prado das Flores fica ao norte.</div>'}</div>`;
    b.querySelectorAll('.row').forEach((r) => (r.querySelector('button').onclick = () => { const id = r.dataset.id, c = cost(id); if (p.zeny < c) return; p.zeny -= c; this.close('portals'); Audio.fx('portal'); G.fx.pillar(G.hero.pos, '#8fe8ff', 5, 0.6); G.after(0.3, () => G.loadMap(id, null, MAPS[id].portals[0].to)); }));
  },
  openBoard() {
    this.open.board = true; const p = G.p, w = this.win('board', 'Quadro de Caçadas', 560), b = w.querySelector('.wb');
    const offers = G.questOffers().filter((q) => !p.quests.some((a) => a.mob === q.mob));
    b.innerHTML = `<div class="small">Aceite até <b>4</b> caçadas (mostrando monstros perto do seu nível em mapas já visitados). A recompensa vem automaticamente ao completar. Ativas: ${p.quests.length}/4</div>
      <div class="list">${offers.map((q, i) => `<div class="row" data-i="${i}"><canvas width="44" height="44" data-m="${q.mob}"></canvas><span><b>${q.need}× ${MONSTERS[q.mob].n}</b> <i class="m small">Nv.${MONSTERS[q.mob].lv}</i><br><i class="m small">${MAPS[q.map].n} · ${fmt(q.exp)} EXP · ${fmt(q.zeny)} z · 2× ${ITEMS[q.ore].n}</i></span><button class="mini" ${p.quests.length < 4 ? '' : 'disabled'}>Aceitar</button></div>`).join('') || '<div class="m">Visite novos mapas para desbloquear caçadas.</div>'}</div>`;
    b.querySelectorAll('canvas[data-m]').forEach((cv) => cv.getContext('2d').drawImage(mobTexture(cv.dataset.m).tex.image, 0, 0, 44, 44));
    b.querySelectorAll('.row').forEach((r) => (r.querySelector('button').onclick = () => { if (p.quests.length >= 4) return; const q = offers[+r.dataset.i]; p.quests.push(q); Audio.fx('click'); this.log(`Caçada aceita: ${q.need}× ${MONSTERS[q.mob].n}.`, 'sys'); this.openBoard(); this.dirty = true; }));
  },
  openSocket(ess) {
    this.open.socket = true; const p = G.p, it = ITEMS[ess.id], w = this.win('socket', 'Encaixar ' + it.n, 400), b = w.querySelector('.wb');
    const cands = [...Object.values(p.equip).filter(Boolean), ...p.inv].filter((e) => e.uid && slotFor(ITEMS[e.id]) === it.slot && (e.ess || []).length < (ITEMS[e.id].slots || 0));
    b.innerHTML = `<div class="small g">${describeFx(it.fx)}</div><div class="list">${cands.map((e, i) => `<div class="row" data-i="${i}"><img src="${itemIcon(e.id)}"><span>${itemName(e)}</span><button class="mini">Encaixar</button></div>`).join('') || `<div class="m">Nenhum equipamento do tipo <b>${SLOT_NAMES[it.slot]}</b> com espaço livre. Procure itens com [1] ou [2] no nome.</div>`}</div><div class="small m">Atenção: a essência não pode ser removida depois.</div>`;
    b.querySelectorAll('.row').forEach((r) => (r.querySelector('button').onclick = () => { G.socket(ess, cands[+r.dataset.i]); this.close('socket'); }));
  },
  showDeath() {
    this.dialog('Você desmaiou...', `Os monstros foram mais fortes desta vez. Você voltará para <b>${MAPS[G.p.save || 'vila'].n}</b> e perderá um pouco de experiência (1%).`, [{ t: 'Voltar', f: () => G.respawn() }]);
  },
  // ---------- HUD por quadro ----------
  frame(dt) {
    const p = G.p, D = G.D;
    this.refreshT -= dt;
    if (this.dirty && this.refreshT <= 0) {
      this.refreshT = 0.15; this.dirty = false;
      for (const id of ['status', 'inv', 'skills', 'quests', 'talents', 'achievements']) if (this.open[id]) this.render(id);
      if (this.open.storage && this.storageDirty) { this.storageDirty = false; }
      this.renderHotbar(); this.renderTracker();
      $('#c-name').innerHTML = `${p.name}${p.title && TITLES[p.title] ? ` <small class="ctitle">«${TITLES[p.title].n}»</small>` : ''}`; $('#c-cls').textContent = `${CLASSES[p.cls].n}${p.legend ? ` · Lenda ${p.legend}` : ''}`;
      $('#c-lv').textContent = `Nv. ${p.baseLv}`; $('#c-jlv').textContent = `Classe ${p.jobLv}`;
      $('#zeny').textContent = fmt(p.zeny) + ' z';
      const alert = $('#alerts'); alert.innerHTML = (p.statPts > 0 ? `<button data-open2="status">✦ ${p.statPts} pontos de atributo</button>` : '') + (p.skillPts > 0 ? `<button data-open2="skills">✦ ${p.skillPts} pontos de habilidade</button>` : '');
      alert.querySelectorAll('button').forEach((b) => (b.onclick = () => { if (!this.open[b.dataset.open2]) this.toggle(b.dataset.open2); }));
    }
    const bar = (id, v, m, txt) => { const e = $(id); e.querySelector('.fill').style.width = (clamp(v / m, 0, 1) * 100) + '%'; e.querySelector('.txt').textContent = txt; };
    bar('#b-hp', p.hp, D.maxHp, `${fmt(p.hp)} / ${fmt(D.maxHp)}`);
    bar('#b-sp', p.sp, D.maxSp, `${fmt(p.sp)} / ${fmt(D.maxSp)}`);
    const en = expNeed(p.baseLv), jn = jobNeed(p.jobLv, CLASSES[p.cls].tier);
    $('#b-exp .lab').textContent=p.baseLv>=BASE_MAX?'LENDA':'EXP';
    if(p.baseLv>=BASE_MAX)bar('#b-exp',p.legendExp,legendNeed(p.legend),(100*p.legendExp/legendNeed(p.legend)).toFixed(1)+'%');
    else bar('#b-exp', p.exp, en, `${(p.exp / en * 100).toFixed(1)}%`);
    bar('#b-jexp', p.jobLv>=CLASSES[p.cls].maxJob?jn:p.jexp, jn, p.jobLv >= CLASSES[p.cls].maxJob ? 'MÁX' : `${(p.jexp / jn * 100).toFixed(1)}%`);
    $('#b-hp').classList.toggle('low', p.hp < D.maxHp * 0.25);
    // buffs
    const bf = $('#buffs'); const bh = G.buffs.map((b) => `<div class="buff" title="${b.n}">${b.n.split(' ').map((w) => w[0]).join('').slice(0, 2)}<i>${Math.ceil(b.until - G.now)}</i></div>`).join('') + Object.keys(G.pstatus).map((k) => `<div class="buff deb" title="${STATUS[k].n}" style="border-color:${STATUS[k].c}">${STATUS[k].n.slice(0, 2)}<i>${Math.ceil(G.pstatus[k] - G.now)}</i></div>`).join('');
    if (bf._h !== bh) { bf.innerHTML = bh; bf._h = bh; }
    // cooldowns da hotbar
    document.querySelectorAll('#hotbar .slot').forEach((s, i) => { const sl = p.hotbar[i]; const cd = s.querySelector('.cd'); if (sl && sl.kind === 'skill') { const r = (G.cooldowns[sl.id] || 0) - G.now; cd.style.height = r > 0 ? Math.min(100, r / (SKILLS[sl.id].cd || 1) * 100) + '%' : '0'; } else cd.style.height = '0'; });
    if(this.lastMap!==G.map || G.now >= (this.nextMini||0)){this.lastMap=G.map; this.nextMini=G.now+.1;this.drawMinimap()}
    this.updateTags();
    this.updateTarget();
  },
  renderHotbar() {
    const p = G.p;
    document.querySelectorAll('#hotbar .slot').forEach((s, i) => {
      const sl = p.hotbar[i]; let img = s.querySelector('img'); const q = s.querySelector('.qty');
      if (!sl) { if (img) img.remove(); q.textContent = ''; s.classList.remove('na'); return; }
      const src = sl.kind === 'skill' ? skillIcon(sl.id) : itemIcon(sl.id);
      if (!img) { img = el('img'); s.insertBefore(img, s.firstChild); }
      if (img.getAttribute('src') !== src) img.src = src;
      if (sl.kind === 'item') { const c = countItem(p, sl.id); q.textContent = c; s.classList.toggle('na', c === 0); } else { q.textContent = ''; s.classList.toggle('na', !(p.skills[sl.id] > 0)); }
    });
  },
  renderTracker() {
    const p = G.p, t = $('#tracker');
    t.innerHTML = Endless.tracker() + p.quests.map((q) => `<div>${MONSTERS[q.mob].n}: <b>${q.count}/${q.need}</b></div>`).join('');
  },
  drawMinimap() {
    const map = G.map; if (!map) return;
    const c = $('#minimap'), ctx = c.getContext('2d'), S = c.width; const k = S / map.W;
    ctx.clearRect(0, 0, S, S); ctx.drawImage(map.minimap, 0, 0, S, S);
    for (const pt of map.portals) { ctx.fillStyle = pt.dun ? '#ff9ad6' : '#7fe0ff'; ctx.beginPath(); ctx.arc((pt.x + 0.5) * k, (pt.z + 0.5) * k, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.stroke(); }
    for (const n of G.npcs) { ctx.fillStyle = '#ffd76b'; ctx.fillRect(n.x * k - 2, n.z * k - 2, 4, 4); }
    for (const m of G.mobs) { if (m.dead) continue; ctx.fillStyle = m.def.boss ? '#ff3a8a' : m.elite ? '#ffd04a' : m.state === 'chase' ? '#ff5a3a' : '#e8e8e8'; const r = m.def.boss ? 5 : m.elite ? 4 : 2; ctx.fillRect(m.pos.x * k - r / 2, m.pos.z * k - r / 2, r, r); }
    const h = G.hero.pos; ctx.save(); ctx.translate(h.x * k, h.z * k); ctx.rotate(-G.yaw + Math.PI);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2a1e2e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(4, -4); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    $('#coords').textContent = `${Math.floor(h.x)}, ${Math.floor(h.z)}`;
  },
  tag(key, cls) {
    let e = this.tags.get(key);
    if (!e) { e = el('div', 'tag ' + cls); $('#tags').appendChild(e); this.tags.set(key, e); }
    e._seen = true; return e;
  },
  updateTags() {
    const p = G.p;
    for (const e of this.tags.values()) e._seen = false;
    // herói: barras sob os pés
    const hpos = G.hero.pos; const s = G.screenOf(new THREE.Vector3(hpos.x, hpos.y, hpos.z));
    const he = this.tag('hero', 'herobar');
    const hpKey=[p.hp,p.sp,G.D.maxHp,G.D.maxSp].join('/'); if(he.hpKey!==hpKey){he.hpKey=hpKey;he.innerHTML = `<div class="hb"><i style="width:${p.hp / G.D.maxHp * 100}%" class="${p.hp < G.D.maxHp * 0.25 ? 'low' : ''}"></i></div><div class="sb"><i style="width:${p.sp / G.D.maxSp * 100}%"></i></div>`;
    } he.style.transform = `translate(${s.x - 30}px, ${s.y + 6}px)`;
    const cb = $('#castbar'); if (cb.style.display === 'block') cb.style.transform = `translate(${s.x - 60}px, ${s.y - 150}px)`;
    // monstros
    const hov = G.hover && G.hover.kind === 'mob' ? G.hover.ent : null;
    const tgt = G.action && G.action.target && !G.action.target.dead ? G.action.target : null;
    for (const m of G.mobs) {
      if (m.dead) continue;
      const show = m === hov || m === tgt || m.showHpT > 0 || m.def.boss || (m.elite && Math.hypot(m.pos.x - hpos.x, m.pos.z - hpos.z) < 16);
      if (!show) continue;
      const sp = G.screenOf(m.pos); if (sp.z > 1) continue;
      const e = this.tag(m, 'mobtag' + (m.def.boss ? ' boss' : '') + (m.elite ? ' elite' : ''));
      const nm = (p.opts.showNames && (m === hov || m === tgt || m.def.boss)) ? `<div class="nm">${m.name} <small>Nv.${m.def.lv}</small></div>` : '';
      const hb = (m.hp < m.maxHp || m === tgt) ? `<div class="hb"><i style="width:${m.hp / m.maxHp * 100}%"></i></div>` : '';
      const html = nm + hb; if (e._h !== html) { e.innerHTML = html; e._h = html; }
      e.style.transform = `translate(${sp.x - 50}px, ${sp.y + 4}px)`;
    }
    for (const n of G.npcs) {
      const top = n.ent.sprite.position.clone(); top.y += 2.25; const sp = G.screenOf(top); if (sp.z > 1) continue;
      const e = this.tag(n, 'npctag'); if (!e._h) { e.innerHTML = n.n; e._h = 1; }
      e.style.transform = `translate(${sp.x - 70}px, ${sp.y - 10}px)`;
    }
    if (G.hover && G.hover.kind === 'drop') {
      const d = G.hover.ent; const sp = G.screenOf(d.sprite.position.clone().setY(d.sprite.position.y + 0.8)); const e = this.tag(d, 'droptag'); if (!e._h) { e.textContent = ITEMS[d.id].n; e._h = 1; }
      e.style.transform = `translate(${sp.x - 70}px, ${sp.y - 10}px)`;
    }
    for (const [k, e] of this.tags) if (!e._seen) { e.remove(); this.tags.delete(k); }
  },
  updateTarget() {
    const t = G.action && G.action.target && !G.action.target.dead ? G.action.target : (G.hover && G.hover.kind === 'mob' ? G.hover.ent : null);
    const box = $('#target');
    if (!t) { box.style.display = 'none'; return; }
    box.style.display = 'block'; const d = t.def;
    const html = `<div class="tn">${d.boss ? '👑 ' : ''}${t.name} <small>Nv. ${d.lv}</small></div><div class="tinfo"><span style="color:${ELEM[d.elem].c}">${ELEM[d.elem].n}</span> · ${RACES[d.race]} · ${SIZES[d.size]}${d.aggro ? ' · <span class="r">Agressivo</span>' : ''}</div><div class="thb"><i style="width:${t.hp / t.maxHp * 100}%"></i><span>${fmt(Math.max(0, t.hp))} / ${fmt(t.maxHp)}</span></div>`;
    if (box._h !== html) { box.innerHTML = html; box._h = html; }
  },
};
