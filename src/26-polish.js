// ===== Polimento: sensação de impacto, animações mais vivas, interface mais clara e ajustes de layout (PC e celular) =====
const Juice = {
  shakeA: 0, hitStop: 0, stepT: 0, layoutT: 0, potT: 0, mapAt: 0,
  on() { return !G.p || !G.p.opts || G.p.opts.shake !== false; },
  shake(a) { if (this.on()) this.shakeA = Math.min(0.5, Math.max(this.shakeA, a)); },
  stop(t) { if (this.on()) this.hitStop = Math.max(this.hitStop, t); },
  // arco do golpe (corpo a corpo)
  slash(h, color, big) {
    if (!G.fx || !G.map) return;
    let ang = h.yaw;
    const t = G.action && G.action.target;
    if (t && t.pos) ang = Math.atan2(t.pos.x - h.pos.x, t.pos.z - h.pos.z);
    if (ang === undefined) return;
    const r0 = big ? 1.0 : 0.85, r1 = big ? 1.85 : 1.55, span = big ? 2.9 : 2.3;
    const geo = new THREE.RingGeometry(r0, r1, 18, 1, 0, span);
    // borda interna mais apagada: o arco parece um rastro
    const col = new Float32Array(geo.attributes.position.count * 3), cc = new THREE.Color(color);
    for (let i = 0; i < geo.attributes.position.count; i++) { const x = geo.attributes.position.getX(i), y = geo.attributes.position.getY(i), a = Math.atan2(y, x) / span, k = Math.max(0, Math.min(1, a)); col[i * 3] = cc.r * k; col[i * 3 + 1] = cc.g * k; col[i * 3 + 2] = cc.b * k; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(geo, mat), grp = new THREE.Group(); grp.add(m);
    m.rotation.x = -Math.PI / 2; m.rotation.z = -span / 2 + Math.PI / 2;
    grp.position.set(h.pos.x, h.pos.y + 0.6, h.pos.z); grp.rotation.y = ang; grp.rotation.z = (Math.random() - 0.5) * 0.5;
    G.fx.add(grp, Juice.slashLife || 0.22, (o, k) => { m.rotation.z = -span / 2 + Math.PI / 2 - k * 0.9; mat.opacity = 0.95 * (1 - k * k); const s = 1 + k * 0.25; o.scale.set(s, s, s); });
  },
};
G.shake = (a) => Juice.shake(a);

{
  // ---------- tremida de câmera ----------
  const _cam = G.updateCamera;
  G.updateCamera = function (dt) {
    _cam.apply(this, arguments);
    if (Juice.shakeA > 0.001 && this.camera) {
      const a = Juice.shakeA; this.camera.position.x += (Math.random() - 0.5) * a; this.camera.position.y += (Math.random() - 0.5) * a * 0.6; this.camera.position.z += (Math.random() - 0.5) * a;
      Juice.shakeA *= Math.pow(0.0015, Math.min(dt, 0.1));
    }
  };
  // ---------- pausa de impacto + efeitos por quadro ----------
  const _up = G.update;
  G.update = function (dt) {
    if (Juice.hitStop > 0) { Juice.hitStop -= dt; dt *= 0.12; }
    _up.call(this, dt);
    if (!this.running || !this.map || !this.p) return;
    const h = this.hero, p = this.p;
    // poeira dos passos
    if (h && h.moving && !p.dead && !GFX_LOW && this.fx) {
      const spd = this.D ? this.D.moveSpd / 4.3 : 1;
      Juice.stepT += dt * spd * (Act.mounted ? 1.4 : 1);
      if (Juice.stepT > 0.3) {
        Juice.stepT = 0; const d = this.map.def, pal = d.pal || {};
        const c = d.cave || d.dungeon ? '#b8a890' : ['dunas', 'praia', 'canion', 'savana', 'oasis', 'sal'].includes(d.biome) ? '#f0dca8' : ['tundra', 'pico', 'geleira', 'fiorde', 'floco'].includes(d.biome) ? '#ffffff' : '#e0e8c8';
        this.fx.burst({ x: h.pos.x, y: h.pos.y + 0.08, z: h.pos.z }, c, Act.mounted ? 5 : 3, 0.7, 0.35, Act.mounted ? 0.2 : 0.14, 0.35);
      }
    }
    // poção automática
    Juice.potT -= dt;
    if (Juice.potT <= 0 && !p.dead && p.opts.autoPot !== false && this.D && p.hp < this.D.maxHp * 0.3 && !this.map.def.town) {
      Juice.potT = 1;
      const pots = p.inv.filter((e) => { const it = ITEMS[e.id]; return it.type === 'use' && (it.heal || it.healPct) && !it.food && !it.fish; });
      if (pots.length) {
        const need = this.D.maxHp - p.hp; pots.sort((a, b) => Math.abs((ITEMS[a.id].heal || ITEMS[a.id].healPct * this.D.maxHp / 100) - need * 0.6) - Math.abs((ITEMS[b.id].heal || ITEMS[b.id].healPct * this.D.maxHp / 100) - need * 0.6));
        this.useItem(pots[0]);
        if (!Juice.potWarned) { Juice.potWarned = true; UI.log('💊 Poção automática usada (HP abaixo de 30%). Dá para desligar em Opções.', 'sys'); }
      }
    }
    // vinheta de HP baixo
    const low = !p.dead && this.D && p.hp < this.D.maxHp * 0.25;
    if (low !== Juice.low) { Juice.low = low; document.body.classList.toggle('lowhp', low); }
    // layout (tutorial x rastreador) a cada 0,2 s
    Juice.layoutT -= dt;
    if (Juice.layoutT <= 0) { Juice.layoutT = 0.2; Juice.layout(); }
  };
  Juice.layout = function () {
    const tut = $('#tutor'), tr = $('#tracker'), on = tut && tut.style.display !== 'none' && tut.offsetParent !== null;
    document.body.classList.toggle('tutoring', !!on);
    if (on && !document.body.classList.contains('touch')) {
      const r = tr.getBoundingClientRect(), base = 258; const top = tr.textContent.trim() ? Math.max(base, r.bottom + 8) : base;
      tut.style.top = top + 'px';
    } else if (tut) tut.style.top = '';
  };
  // ---------- golpes ----------
  const _deal = G.dealDamage;
  G.dealDamage = function (mob, r, byPlayer) {
    const wasDead = mob.dead; _deal.apply(this, arguments);
    if (wasDead || r.miss || !this.hero) return;
    mob.hitT = 0.2;
    if (byPlayer && !r.dot) {
      // empurrão
      const h = this.hero.pos, dx = mob.pos.x - h.x, dz = mob.pos.z - h.z, d = Math.hypot(dx, dz) || 1;
      const kb = mob.def.boss ? 0 : r.crit ? 0.32 : 0.14, nx = mob.pos.x + dx / d * kb, nz = mob.pos.z + dz / d * kb;
      if (kb && this.map && !this.map.blocked(nx, nz)) { mob.pos.x = nx; mob.pos.z = nz; }
      if (mob.dead) { Juice.stop(0.07); Juice.shake(mob.def.boss ? 0.45 : 0.1); }
      else if (r.crit) { Juice.stop(0.05); Juice.shake(0.14); }
    }
  };
  const _apd = G.applyPlayerDamage;
  if (_apd) G.applyPlayerDamage = function (dmg) { const hp = this.p.hp; const r = _apd.apply(this, arguments); if (this.p.hp < hp && this.D) Juice.shake(Math.min(0.35, 0.06 + (hp - this.p.hp) / this.D.maxHp * 0.8)); return r; };
  // ---------- zeny flutuando ao derrotar ----------
  const _km = G.killMob;
  G.killMob = function (mob) {
    const z0 = this.p.zeny, r = _km.apply(this, arguments), dz = this.p.zeny - z0;
    if (dz > 0 && mob.sprite) UI.float(mob.sprite.position.clone().setY(mob.sprite.position.y + (mob.h || 1) * 0.6), '+' + fmt(dz) + ' z', 'zeny');
    return r;
  };
  // ---------- monstros surgem com animação ----------
  Ev.on('map', () => { Juice.mapAt = G.now; Juice.shakeA = 0; Juice.hitStop = 0; });
  const _sp = G.spawnMob;
  G.spawnMob = function () {
    const m = _sp.apply(this, arguments);
    if (m && this.now - Juice.mapAt > 1.5) { m.spawnT = 0.45; if (this.fx && !GFX_LOW) { this.fx.ring(m.pos, '#ffffff', 0.2, 1.4, 0.45, 0.08, 0.2); this.fx.burst(m.pos.clone().setY(m.pos.y + 0.3), '#e8f0ff', 10, 1.4, 0.45, 0.22, 1.2); } }
    return m;
  };
  // ---------- deformação ao ser atingido / ao surgir ----------
  for (const C of [typeof Mob3D !== 'undefined' && Mob3D, typeof MobEntity !== 'undefined' && MobEntity]) {
    if (!C || Object.prototype.hasOwnProperty.call(C.prototype, '_juice')) continue; C.prototype._juice = true;
    const _u = C.prototype.update;
    C.prototype.update = function (dt, map, now) {
      _u.apply(this, arguments);
      const R = this.is3d ? this.root : null; if (!R) { if (this.spawnT > 0) this.spawnT -= dt; if (this.hitT > 0) this.hitT -= dt; return; }
      let sx = 1, sy = 1;
      if (this.spawnT > 0) { this.spawnT -= dt; const k = 1 - Math.max(0, this.spawnT) / 0.45, e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); sx = sy = Math.max(0.01, e); }
      if (this.hitT > 0 && !this.dead) { this.hitT -= dt; const s = Math.max(0, this.hitT) / 0.2; sx *= 1 + 0.16 * s; sy *= 1 - 0.2 * s; }
      if (sx !== 1 || sy !== 1) { R.scale.set(sx, sy, sx); this._sc = true; } else if (this._sc) { R.scale.set(1, 1, 1); this._sc = false; }
    };
  }
  // ---------- herói: arco do golpe e passo no ritmo da velocidade ----------
  for (const C of [typeof Hero3D !== 'undefined' && Hero3D, typeof HeroEntity !== 'undefined' && HeroEntity]) {
    if (!C || Object.prototype.hasOwnProperty.call(C.prototype, '_juice')) continue; C.prototype._juice = true;
    const _a = C.prototype.act;
    C.prototype.act = function (kind) {
      const r = _a.apply(this, arguments);
      if (this === G.hero && (kind === 'attack' || kind === undefined) && G.D && !isRangedW(G.D.wtype) && !GFX_LOW) {
        const el = G.D.welem && G.D.welem !== 'neutro' && ELEM[G.D.welem] ? ELEM[G.D.welem].c : '#ffffff';
        G.after(0.06, () => Juice.slash(this, el, ['machado', 'maca', 'lanca'].includes(G.D.wtype)));
      }
      return r;
    };
    const _u = C.prototype.update;
    C.prototype.update = function (dt, map) {
      _u.apply(this, arguments);
      if (this === G.hero && this.inst && this.moving && !this.sitting && !this.dead && G.D) this.inst.loop('walk', 1.15 * clamp(G.D.moveSpd * (G.moveScale || 1) / 4.3, 0.5, 1.9));
    };
  }
  // ---------- diálogo: botões sempre visíveis ----------
  const _dlg = UI.dialog;
  UI.dialog = function () { const r = _dlg.apply(this, arguments); $('#dialog').style.display = 'flex'; return r; };
  // dica flutuante não fica presa quando a janela redesenha
  const _render = UI.render;
  UI.render = function () { const t = $('#tip'); if (t) t.style.display = 'none'; return _render.apply(this, arguments); };
  // ---------- opções novas ----------
  const _ro = UI.r_options;
  UI.r_options = function () {
    _ro.apply(this, arguments);
    const b = document.querySelector('#w-options .wb'), p = G.p; if (!b) return;
    const add = (k, n) => { const l = document.createElement('label'); l.className = 'ck'; l.innerHTML = `<input type="checkbox" ${p.opts[k] !== false ? 'checked' : ''}> ${n}`; l.querySelector('input').onchange = (e) => { p.opts[k] = e.target.checked; G.save(); }; return l; };
    const first = b.querySelector('.crow2');
    b.insertBefore(add('autoPot', 'Poção automática com HP baixo'), first); b.insertBefore(add('shake', 'Tremer a tela nos golpes fortes'), first);
  };
}

// ---------- CSS ----------
{
  const st = document.createElement('style');
  st.textContent = `
.bar .fill { transition: width .22s ease-out; }
.float.zeny { color: #ffd84a; font-size: 13px; font-weight: bold; text-shadow: 0 1px 2px #000, 0 0 3px #6a4a00; }
.win { animation: winIn .16s ease-out; }
#dialog { flex-direction: column; overflow: hidden; animation: dlgIn .18s cubic-bezier(.2,1.4,.4,1); }
#dialog .db { overflow-y: auto; min-height: 0; flex: 1 1 auto; }
#dialog .btnrow { flex: 0 0 auto; }
@keyframes winIn { from { opacity: 0; scale: .95; } }
@keyframes dlgIn { from { opacity: 0; scale: .9; } }
button:active:not(:disabled) { scale: .96; }
#lowhpv { position: fixed; inset: 0; pointer-events: none; z-index: 4; opacity: 0; transition: opacity .4s; background: radial-gradient(ellipse closest-side at center, rgba(0,0,0,0) 62%, rgba(210,20,20,.5) 100%); }
body.lowhp #lowhpv { opacity: 1; animation: lowhp 1s ease-in-out infinite alternate; }
@keyframes lowhp { from { opacity: .55; } to { opacity: 1; } }
@media (max-height: 560px) { #create .btnrow { position: sticky; bottom: -22px; background: var(--panel); padding: 8px 0 10px; margin-bottom: -10px; z-index: 2; } }
body.touch #alerts { top: 150px; bottom: auto; left: 10px; flex-direction: row; flex-wrap: wrap; max-width: 330px; }
body.touch #chat { top: 180px; bottom: auto; height: 80px; }
body.touch.tutoring #chat { display: none; }
body.touch #tutor { left: 10px; right: auto; top: auto; bottom: 200px; width: 330px; max-height: 110px; overflow-y: auto; }
body.touch #tutor, body.touch #alerts { z-index: 3; }
body.touch #tutor { pointer-events: none; } body.touch #tutor button { pointer-events: auto; }
`;
  document.head.appendChild(st);
  const v = document.createElement('div'); v.id = 'lowhpv'; document.body.appendChild(v);
}
