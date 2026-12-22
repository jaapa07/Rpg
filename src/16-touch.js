// ===== PC e celular: controles de toque, joystick virtual, WASD, qualidade gráfica e instalação (PWA) =====
const GFX_KEY = 'ecosAurora.gfx', TOUCH_KEY = 'ecosAurora.touch';
const QUALITY = {
  alta: { n: 'Alta', pr: 2, shadows: true },
  media: { n: 'Média', pr: 1.5, shadows: true },
  baixa: { n: 'Baixa (celular fraco)', pr: 1, shadows: false },
};
const prefs={getItem(k){try{return localStorage.getItem(k)}catch{return null}},setItem(k,v){try{localStorage.setItem(k,v)}catch{}}};
const TouchUI = {
  on: false, joy: { active: false, x: 0, y: 0, id: null }, keys: {}, assign: null,
  isTouchDevice() { return matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches); },
  init() {
    const saved = prefs.getItem(TOUCH_KEY);
    this.on = saved ? saved === '1' : this.isTouchDevice();
    this.apply();
    this.buildPad();
    this.bindCanvas();
    this.bindKeys();
    this.setQuality(prefs.getItem(GFX_KEY) || (this.isTouchDevice() ? 'media' : 'alta'), true);
    $('#rotate-ok').onclick = () => document.body.classList.add('rot-ok');
    $('#btn-full').onclick = () => this.fullscreen();
    if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) $('#btn-full').style.display = 'none';
    this.pwa();
  },
  apply() { document.body.classList.toggle('touch', this.on); },
  setTouch(v) { this.on = v; if(G.running&&Tutorial.active())Tutorial.render(); prefs.setItem(TOUCH_KEY, v ? '1' : '0'); this.apply(); },
  // ---------- qualidade gráfica ----------
  setQuality(q, silent) {
    if (!QUALITY[q]) q = 'alta';
    const was = this.quality; this.quality = q; prefs.setItem(GFX_KEY, q);
    GFX_LOW = q === 'baixa';
    const f = prefs.getItem('ecosAurora.fps30'); G.fpsCap = (f ? f === '1' : q === 'baixa') ? 30 : 0;
    const Q = QUALITY[q], r = G.renderer; if (!r) return;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.pr));
    if (r.shadowMap.enabled !== Q.shadows) {
      r.shadowMap.enabled = Q.shadows;
      if (G.scene) G.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
    }
    r.setSize(window.innerWidth, window.innerHeight, false);
    if (!silent) {
      UI.log(`Qualidade gráfica: ${Q.n}.${(was === 'baixa') !== (q === 'baixa') ? ' A suavização de bordas muda ao reabrir o jogo.' : ''}`, 'sys');
      if (G.running && G.map && (was === 'baixa') !== (q === 'baixa')) G.loadMap(G.map.id, { x: G.hero.pos.x, z: G.hero.pos.z });
    }
  },
  setFps30(on) { prefs.setItem('ecosAurora.fps30', on ? '1' : '0'); G.fpsCap = on ? 30 : 0;
  },
  fullscreen() {
    const d = document.documentElement;
    const req = d.requestFullscreen || d.webkitRequestFullscreen;
    if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (req) Promise.resolve(req.call(d)).then(() => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); }).catch(() => {});
  },
  // ---------- joystick e botões de ação ----------
  buildPad() {
    // joystick flutuante: aparece onde o polegar toca (metade esquerda da tela) e acompanha o dedo
    const joy = $('#joy'), knob = joy.querySelector('.knob'), zone = $('#joyzone');
    const R = 60, J = this.joy;
    const place = () => { joy.style.left = (J.cx - joy.offsetWidth / 2) + 'px'; joy.style.top = (J.cy - joy.offsetHeight / 2) + 'px'; joy.style.bottom = 'auto'; };
    const move = (e) => {
      let dx = e.clientX - J.cx, dy = e.clientY - J.cy, d = Math.hypot(dx, dy);
      if (d > R) { const k = (d - R) / d; J.cx += dx * k; J.cy += dy * k; dx -= dx * k; dy -= dy * k; d = R; place(); }
      J.x = dx / R; J.y = dy / R;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const start = (e) => {
      if (J.active) return; e.preventDefault(); e.stopPropagation(); Audio.init();
      const m = joy.offsetWidth / 2 + 6;
      J.active = true; J.id = e.pointerId; J.cx = clamp(e.clientX, m, window.innerWidth - m); J.cy = clamp(e.clientY, m, window.innerHeight - m);
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      J.el = e.currentTarget; joy.classList.add('on'); place(); move(e);
    };
    const end = (e) => { if (!J.active || e.pointerId !== J.id) return; J.active = false; J.x = J.y = 0; knob.style.transform = ''; joy.classList.remove('on'); joy.style.left = joy.style.top = joy.style.bottom = ''; if (G.running && !G.action) G.path = null; G.moveScale = 1; };
    for (const el of [joy, zone]) {
      el.addEventListener('pointerdown', start);
      el.addEventListener('pointermove', (e) => { if (J.active && e.pointerId === J.id) move(e); });
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
    }
    const act = (id, f) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); Audio.init(); if (G.running && !G.paused) f(); });
    act('#ab-atk', () => { if (G.targeting) { G.targeting = null; G.aim.visible = false; return; } if (!G.p.dead && !G.attackNearest()) UI.log('Nenhum monstro por perto.', 'sys'); });
    act('#ab-sit', () => G.toggleSit());
    act('#ab-rl', () => (G.yaw += 0.5));
    act('#ab-rr', () => (G.yaw -= 0.5));
    

  },
  // direção na tela (x para a direita, y para baixo) → movimento no mundo, relativo à câmera
  drive(g) {
    let x = 0, y = 0;
    if (this.joy.active) { x = this.joy.x; y = this.joy.y; }
    if (Pad.x || Pad.y) { x += Pad.x; y += Pad.y; }
    const k = this.keys;
    if (k.w || k.arrowup) y -= 1; if (k.s || k.arrowdown) y += 1; if (k.a || k.arrowleft) x -= 1; if (k.d || k.arrowright) x += 1;
    let mag = Math.hypot(x, y);
    if (mag < 0.16) { if (this.driving) { this.driving = false; g.moveScale = 1; if (!g.action) g.path = null; } return; }
    const p = g.p, h = g.hero; if (p.dead || g.casting || g.paused) return;
    if (h.sitting) g.toggleSit();
    if (g.targeting) return;
    // velocidade analógica: empurrar pouco = andar devagar
    mag = Math.min(1, mag); g.moveScale = this.joy.active || Pad.x || Pad.y ? clamp(0.35 + (mag - 0.16) / 0.5 * 0.65, 0.35, 1) : 1;
    const s = Math.sin(g.yaw), c = Math.cos(g.yaw);
    let dx = c * x + s * y, dz = -s * x + c * y; const d = Math.hypot(dx, dz); dx /= d; dz /= d;
    const L = 0.7, hx = h.pos.x, hz = h.pos.z, map = g.map;
    const ok = (tx, tz) => !map.blocked(tx, tz) && map.lineFree(hx, hz, tx, tz);
    // tenta a direção pedida e, se houver obstáculo, desvia aos poucos (desliza pelas paredes e contorna árvores)
    let found = null;
    for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) {
      const ca = Math.cos(a), sa = Math.sin(a), rx = dx * ca - dz * sa, rz = dx * sa + dz * ca;
      const tx = hx + rx * L, tz = hz + rz * L;
      if (ok(tx, tz)) { found = [tx, tz, a]; break; }
    }
    if (!found) { g.path = null; this.driving = true; return; }
    if (found[2]) g.moveScale *= Math.cos(found[2]) * 0.4 + 0.6;
    // alvo um pouco mais longe na direção livre (movimento contínuo mesmo com FPS baixo), sem atravessar nada
    const ux = (found[0] - hx) / L, uz = (found[1] - hz) / L; let far = L;
    for (const f of [2.2, 1.6, 1.1]) if (ok(hx + ux * f, hz + uz * f)) { far = f; break; }
    this.driving = true; g.action = null; g.path = [[hx + ux * far, hz + uz * far]];
  },
  bindKeys() {
    const MOVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase(); if (MOVE.includes(k)) { this.keys[k] = true; if (k.startsWith('arrow')) e.preventDefault(); }
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
    window.addEventListener('blur', () => (this.keys = {}));
  },
  // ---------- toque no cenário: tocar = clicar; pinça = zoom; dois dedos girando = câmera ----------
  bindCanvas() {
    const c = $('#game'), m = G.mouse; let two = null;
    const setPos = (t) => { m.x = t.clientX; m.y = t.clientY; m.nx = (t.clientX / window.innerWidth) * 2 - 1; m.ny = -(t.clientY / window.innerHeight) * 2 + 1; m.lastX = t.clientX; m.lastY = t.clientY; };
    const info = (ts) => { const a = ts[0], b = ts[1]; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), ang: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), cy: (a.clientY + b.clientY) / 2 }; };
    c.addEventListener('touchstart', (e) => {
      e.preventDefault(); Audio.init(); if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume();
      if (!G.running || G.paused) return;
      if (e.touches.length >= 2) { m.down = false; const i = info(e.touches); two = { ...i, dist: G.dist, yaw: G.yaw, pitch: G.pitch }; return; }
      const t = e.changedTouches[0]; setPos(t); m.down = true; m.holdT = 0; G.onLeftClick();
    }, { passive: false });
    c.addEventListener('touchmove', (e) => {
      e.preventDefault(); if (!G.running) return;
      if (two && e.touches.length >= 2) {
        const i = info(e.touches);
        G.dist = clamp(two.dist * two.d / Math.max(20, i.d), 9, 34);
        let da = i.ang - two.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        G.yaw = two.yaw - da;
        G.pitch = clamp(two.pitch + (i.cy - two.cy) * 0.004, REAL ? 0.24 : 0.55, 1.25);
        return;
      }
      setPos(e.touches[0]);
    }, { passive: false });
    const end = (e) => { e.preventDefault(); if (e.touches.length < 2) two = null; if (e.touches.length === 0) m.down = false; };
    c.addEventListener('touchend', end, { passive: false }); c.addEventListener('touchcancel', end, { passive: false });
  },
  // ---------- itens e habilidades por toque (sem arrastar) ----------
  startAssign(kind, id) {
    this.assign = { kind, id }; document.body.classList.add('assigning');
    UI.log(`Toque em um espaço da barra de atalhos para colocar ${kind === 'skill' ? SKILLS[id].n : ITEMS[id].n}.`, 'sys');
    UI.closeAll();
  },
  hotbarTap(i) {
    if (!this.assign) return false;
    G.p.hotbar[i] = this.assign; this.assign = null; document.body.classList.remove('assigning');
    UI.dirty = true; Audio.fx('click'); UI.log(`Atalho ${i + 1} definido.`, 'sys');
    return true;
  },
  itemSheet(e) {
    const it = ITEMS[e.id], b = [];
    const eqType = ['weapon', 'armor', 'shield', 'head', 'garment', 'shoes', 'acc'].includes(it.type);
    if (it.type === 'use') b.push({ t: 'Usar', f: () => G.useItem(e) }, { t: 'Pôr na barra', f: () => this.startAssign('item', e.id) });
    else if (eqType) b.push({ t: 'Equipar', f: () => G.useItem(e) });
    b.push({ t: 'Fechar' });
    UI.dialog(itemName(e), `<div class="tipsheet">${UI.itemTip(e)}</div>`, b);
  },
  equipSheet(slot) {
    const e = G.p.equip[slot]; if (!e) return;
    UI.dialog(itemName(e), `<div class="tipsheet">${UI.itemTip(e)}</div>`, [{ t: 'Tirar', f: () => G.unequip(slot) }, { t: 'Fechar' }]);
  },
  skillSheet(id) {
    const lv = G.p.skills[id] || 0, sk = SKILLS[id], b = [];
    if (lv > 0 && sk.type !== 'passive') b.push({ t: 'Usar', f: () => { UI.closeAll(); G.trySkill(id); } }, { t: 'Pôr na barra', f: () => this.startAssign('skill', id) });
    b.push({ t: 'Fechar' });
    UI.dialog(sk.n, `<div class="tipsheet">${UI.skillTip(id)}</div>`, b);
  },
  // ---------- instalação como aplicativo (PC e celular) ----------
  pwa() {
    if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this.installEvt = e; $('#btn-install').style.display = ''; });
    $('#btn-install').onclick = async () => { if (!this.installEvt) return; this.installEvt.prompt(); await this.installEvt.userChoice.catch(() => {}); this.installEvt = null; $('#btn-install').style.display = 'none'; };
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
    if (ios && /^https?:$/.test(location.protocol)) $('#ios-hint').style.display = '';
  },
};
window.addEventListener('load', () => { if (window.THREE && G.renderer) TouchUI.init(); });
