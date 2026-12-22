// ===== Controle (Xbox / PlayStation / genérico) + música de chefe =====
// Analógico esquerdo anda, direito gira a câmera. A ataca/conversa, B cancela/fecha, X/Y/LB/RB/LT/RT = atalhos 1–6,
// direcional ↑ ← → = atalhos 7–9 e ↓ senta, Start = personagem, Select = mapa, L3 = sentar, R3 = recentralizar câmera.
const PAD_MAP = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 12: 6, 14: 7, 15: 8 };
const Pad = {
  active: false, x: 0, y: 0, prev: [], lastUse: 0,
  init() {
    window.addEventListener('gamepadconnected', (e) => { this.active = true; UI.log(`🎮 Controle conectado: ${e.gamepad.id.split('(')[0].trim() || 'controle'}. A = atacar/conversar, B = cancelar, X/Y/LB/RB/LT/RT = atalhos.`, 'sys'); });
    window.addEventListener('gamepaddisconnected', () => { this.active = false; this.x = this.y = 0; UI.log('🎮 Controle desconectado.', 'sys'); });
  },
  poll(dt) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
    for (const g of pads) if (g && g.connected) { gp = g; break; }
    if (!gp) { this.x = this.y = 0; return; }
    if (!this.active) this.active = true;
    const dz = (v) => Math.abs(v) < 0.2 ? 0 : v;
    this.x = dz(gp.axes[0] || 0); this.y = dz(gp.axes[1] || 0);
    const rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
    if (rx || ry) { G.yaw -= rx * dt * 2.4; G.pitch = clamp(G.pitch + ry * dt * 1.2, REAL ? 0.24 : 0.55, 1.25); }
    const b = gp.buttons.map((x) => x.pressed || x.value > 0.5), pr = (i) => b[i] && !this.prev[i];
    const dlg = $('#dialog').style.display === 'flex';
    if (pr(0)) { // A
      if (dlg) { const bt = $('#dialog .btnrow button'); if (bt) bt.click(); }
      else if (G.targeting) { const m = G.nearestMob(14); if (m) { const t = G.targeting; G.targeting = null; G.aim.visible = false; G.trySkill(t.id, m, m.pos.clone()); } }
      else this.interact();
    }
    if (pr(1)) { if (dlg) UI.closeDialog(); else if (G.targeting) { G.targeting = null; G.aim.visible = false; } else if (G.casting) G.cancelCast(); else UI.closeAll(); }
    if (!dlg && !G.p.dead) for (const k in PAD_MAP) if (pr(+k)) G.useHotbar(PAD_MAP[k]);
    if (pr(13) || pr(10)) G.toggleSit();
    if (pr(11)) { G.yaw = 0.55; G.pitch = REAL ? 0.8 : 0.92; G.dist = 20; }
    if (pr(9)) UI.toggle('status');
    if (pr(8)) UI.toggle('worldmap');
    this.prev = b;
  },
  interact() {
    const h = G.hero.pos;
    const n = G.npcs.filter((n) => Math.hypot(n.x - h.x, n.z - h.z) < 4).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0];
    if (n) { G.walkTo(n.x, n.z); G.action = { type: 'npc', npc: n }; return; }
    if (!G.attackNearest()) { const d = G.drops.find((d) => Math.hypot(d.pos.x - h.x, d.pos.z - h.z) < 6); if (d) { G.action = { type: 'pick', drop: d }; G.walkTo(d.pos.x, d.pos.z); } }
  },
};
// música de chefe: toca quando um chefe vivo está por perto
const BossMusic = {
  t: 0,
  tick(dt) {
    this.t -= dt; if (this.t > 0 || !G.map) return; this.t = 0.5;
    const h = G.hero.pos, near = G.mobs.some((m) => !m.dead && m.def.boss && !m.pet && Math.hypot(m.pos.x - h.x, m.pos.z - h.z) < 22);
    if (near && Audio.theme !== 'chefe') Audio.play('chefe');
    else if (!near && Audio.theme === 'chefe') Audio.play(G.map.def.music);
  },
};
Ev.on('tick', (dt) => BossMusic.tick(dt));
window.addEventListener('load', () => Pad.init());
