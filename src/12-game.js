// ===== Núcleo do jogo: cena, câmera, entrada, lógica de combate, IA, progressão e salvamento =====
const SAVE_KEY = 'ecosAurora.save.v2', OLD_SAVE_KEY = 'ecosAurora.save.v1';
const G = {
  p: null, D: null, map: null, hero: null, mobs: [], drops: [], npcs: [], buffs: [], cooldowns: {},
  yaw: 0.55, pitch: 0.92, dist: 20, now: 0, running: false, paused: false,
  mouse: { x: 0, y: 0, nx: 0, ny: 0, down: false, rdown: false, lastX: 0 }, hover: null, targeting: null,
  timers: [], pstatus: {}, petEnt: null, path: null, action: null, atkCd: 0, casting: null, regenT: 0, saveT: 0, respawnQ: [], portalLock: 0,
  init() {
    const canvas = document.getElementById('game');
    let gq = null; try { gq = localStorage.getItem('ecosAurora.gfx'); } catch (e) { }
    GFX_LOW = gq === 'baixa';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !GFX_LOW, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#7a8a5a', 0.95); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff4dc', 0.95); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 80;
    this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.plight = new THREE.PointLight('#ffe8c0', 0, 12, 1.5); this.scene.add(this.plight);
    this.fx = new FXManager(this.scene);
    this.raycaster = new THREE.Raycaster();
    this.aim = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    this.aim.rotation.x = -Math.PI / 2; this.aim.visible = false; this.scene.add(this.aim);
    window.addEventListener('resize', () => this.resize()); this.resize();
    this.bindInput();
    let last = performance.now();
    const loop = (t) => {
      requestAnimationFrame(loop);
      if (this.fpsCap && t - last < 1000 / this.fpsCap - 4) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (this.running && !this.paused && !camp.open && !document.hidden) this.update(dt);
      if (this.map && !document.hidden && (Vitrine.draw(dt) || !this.paused)) { if (REAL) Real.draw(dt); else this.renderer.render(this.scene, this.camera); }
    };
    requestAnimationFrame(loop);
  },
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  },
  // ---------------- início / mapas ----------------
  start(p) {
    this.p = migratePlayer(p); this.buffs = []; this.cooldowns = {}; this.pstatus = {};
    if (this.hero) this.hero.dispose();
    this.hero = makeHero(this.scene, this.heroLook());
    this.recalc();
    Audio.setMusic(p.opts.music); Audio.setSfx(p.opts.sfx);
    this.loadMap(p.map, { x: p.x, z: p.z });
    this.running = true;
    UI.onStart();
    if (p.statPts > 0 && p.baseLv === 1 && p.exp === 0) UI.log('Dica: você tem pontos de atributo para distribuir. Abra a janela de Status (tecla C).', 'tip');
  },
  // alterna entre modelos 3D (Blender) e sprites 2D clássicos
  setVisual(on) {
    VIS3D = !!on; try { localStorage.setItem('ecosAurora.vis', on ? '3d' : '2d'); } catch (e) { }
    if (!this.running || !this.map) return;
    const at = { x: this.hero.pos.x, z: this.hero.pos.z };
    this.hero.dispose(); this.hero = makeHero(this.scene, this.heroLook());
    this.loadMap(this.map.id, at);
    UI.log(on ? 'Visual 3D: modelos e cenário feitos no Blender.' : 'Visual 2D clássico (sprites).', 'sys');
  },
  heroLook() {
    const p = this.p, w = p.equip.weapon ? ITEMS[p.equip.weapon.id] : null, h = p.equip.head ? ITEMS[p.equip.head.id] : null;
    const sh = p.equip.shield ? ITEMS[p.equip.shield.id] : null, ga = p.equip.garment ? ITEMS[p.equip.garment.id] : null;
    return { outfit: p.cls, hair: p.look.hair, hairStyle: p.look.hairStyle, skin: p.look.skin, eye: p.look.eye, face: p.look.face || 0, expr: p.look.expr || 0, hat: h ? h.hat : null, weapon: w ? w.wtype : null, weaponColor: w && w.icon.c ? w.icon.c : null, shieldC: sh ? sh.icon.c : null, capeC: ga ? ga.icon.c : null };
  },
  loadMap(id, at, fromId) {
    const p = this.p;
    UI.fade(true);
    if (this.map) { this.scene.remove(this.map.group); this.map.dispose(); }
    for (const m of this.mobs) m.dispose(); for (const d of this.drops) d.dispose(); for (const n of this.npcs) n.ent.dispose();
    if (this.petEnt) { this.petEnt.dispose(); this.petEnt = null; }
    this.mobs = []; this.drops = []; this.npcs = []; this.respawnQ = []; this.timers = []; this.fx.clear();
    this.action = null; this.path = null; this.casting = null; this.targeting = null; this.endCast();
    const map = new GameMap(id); this.map = map; this.scene.add(map.group);
    const d = map.def;
    this.scene.background = new THREE.Color(d.sky);
    const fogFar = GFX_LOW ? Math.min(d.fog[1], 62) : d.fog[1];
    this.scene.fog = new THREE.Fog(d.sky, Math.min(d.fog[0], fogFar - 20), fogFar); this.camera.far = fogFar + 30; this.camera.updateProjectionMatrix();
    const L = d.light || L_DAY;
    this.hemi.color.set(L.hemi[0]); this.hemi.groundColor.set(L.hemi[1]); this.hemi.intensity = L.hemi[2];
    this.sun.color.set(L.sun[0]); this.sun.intensity = L.sun[1];
    this.plight.intensity = L.playerLight || 0;
    // posição
    let pos = at;
    const INW = { E: [-2.5, 0], W: [2.5, 0], N: [0, 2.5], S: [0, -2.5] };
    const nearPortal = (q) => { const iw = INW[q.side] || [0, 2.5]; let c = { x: q.x + 0.5 + iw[0], z: q.z + 0.5 + iw[1] }; if (map.blocked(c.x, c.z)) { for (let r = 1; r < 6 && map.blocked(c.x, c.z); r++) for (const [ox, oz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r]]) if (!map.blocked(q.x + 0.5 + ox, q.z + 0.5 + oz)) { c = { x: q.x + 0.5 + ox, z: q.z + 0.5 + oz }; break; } } return c; };
    if (fromId) { const back = map.portals.find((q) => q.to === fromId) || map.portals[0]; pos = nearPortal(back); this.portalLock = 1.2; }
    if (!pos || map.blocked(pos.x, pos.z)) { pos = d.town ? { x: map.W / 2, z: map.H / 2 + 4 } : nearPortal(map.portals[0]); }
    this.hero.pos.set(pos.x, 0, pos.z);
    p.map = id; p.x = pos.x; p.z = pos.z;
    if (!p.visited.includes(id) && !d.endless) p.visited.push(id);
    Story.onVisit(id);
    Ev.emit('map', id, d);
    if (d.town && p.save !== id) { p.save = id; UI.log(`📍 Ponto de retorno definido: ${d.n}.`, 'sys'); }
    // NPCs
    if (d.town) this.spawnNpcs();
    // monstros
    for (const [mid, n] of d.spawns) for (let i = 0; i < n; i++) { const s = map.randomSpawn(pos, 8); this.spawnMob(mid, s.x, s.z, true); }
    if (p.pet) this.setPet(p.pet);
    if (d.boss) {const wait=(p.bossTimers[id]||0)-p.playTime; this.respawnQ.push({id:d.boss,t:wait>0?wait:8,boss:true})}
    Audio.play(d.music);
    UI.onMap(map);
    this.updateCamera(1);
    setTimeout(() => UI.fade(false), 60);
    UI.banner(d.n, d.town ? 'Zona segura' : `Nível recomendado ${d.lv}`);
    this.save();
  },
  after(sec, fn) { this.timers.push({ t: this.now + sec, fn }); },
  spawnMob(id, x, z, canElite) { const elite = canElite && !MONSTERS[id].boss && Math.random() < 0.03; const o = this.map && this.map.def.endless ? Endless.mobOpts(id) : {}; const m = makeMob(this.scene, id, x, z, Object.assign(o, { elite })); this.mobs.push(m); m.update(0, this.map, this.now); return m; },
  spawnNpcs() {
    const cx = this.map.W / 2, cz = this.map.H / 2;
    const list = [
      { id: 'loja', n: 'Mercadora Lina', x: cx - 5.5, z: cz - 4.5, look: { bicho: 'raposa', outfit: 'mercador', hair: '#d84a3a', hairStyle: 3, skin: '#ffe0c8', hat: 'laco', weapon: null } },
      { id: 'ferreiro', n: 'Ferreiro Bruno', x: cx + 5.5, z: cz - 4.5, look: { bicho: 'urso', outfit: 'ferreiro', hair: '#3a2a22', hairStyle: 1, skin: '#d8a078', hat: 'bandana', weapon: 'maca', weaponColor: '#8a8a9a' } },
      { id: 'mestre', n: 'Mestre Orion', x: cx, z: cz - 6.5, look: { bicho: 'coruja', outfit: 'mestre', hair: '#f0f0f0', hairStyle: 2, skin: '#f2c8a0', hat: 'bruxo', weapon: 'cajado', weaponColor: '#ffd36b', beard: true } },
      { id: 'cura', n: 'Curandeira Mel', x: cx - 6.5, z: cz + 3.5, look: { bicho: 'coelho', outfit: 'curandeira', hair: '#e88ab8', hairStyle: 4, skin: '#ffe0c8', hat: 'flores', weapon: null } },
      { id: 'portais', n: 'Guia dos Portais', x: cx + 6.5, z: cz + 3.5, look: { bicho: 'cervo', outfit: 'guia', hair: '#5a7ad6', hairStyle: 2, skin: '#a8704a', hat: 'tiaraGelo', weapon: 'cajado', weaponColor: '#8fe8ff' } },
      { id: 'armazem', n: 'Guarda-Volumes Tobias', x: cx - 2, z: cz + 6.5, look: { bicho: 'guaxinim', outfit: 'aprendiz', hair: '#5a3a2a', hairStyle: 0, skin: '#d8a078', hat: 'oculos', weapon: null } },
      { id: 'fenda', n: 'Guardiã da Fenda', x: cx + 6.5, z: cz - 1, look: { bicho: 'gato', outfit: 'necromante', hair: '#b07cff', hairStyle: 2, skin: '#e8c8b0', hat: 'estelar', weapon: 'cajado', weaponColor: '#b07cff' } },
      { id: 'cronista', n: 'Cronista Aurélia', x: cx - 6.5, z: cz - 1, look: { bicho: 'passaro', outfit: 'trovador', hair: '#ffd04a', hairStyle: 6, skin: '#f2c8a0', hat: 'bardo', weapon: 'livro', weaponColor: '#c84a8a' } },
      { id: 'quadro', n: 'Quadro de Caçadas', x: cx + 2, z: cz + 6.5, look: { bicho: 'capivara', outfit: 'aprendiz', hair: '#8a4a2a', hairStyle: 0, skin: '#f2c8a0', hat: 'palha', weapon: 'espada' } },
    ];
    for (const n of list) {
      const ent = makeHero(this.scene, npcLook(n), true); ent.pos.set(n.x, 0, n.z);
      this.map.block[this.map.ti(Math.floor(n.x), Math.floor(n.z))] = 1;
      this.npcs.push({ ...n, ent });
    }
  },
  // ---------------- atributos ----------------
  recalc() {
    const p = this.p; const old = this.D;
    this.D = calcStats(p, this.buffs);
    p.hp = Math.min(p.hp, this.D.maxHp); p.sp = Math.min(p.sp, this.D.maxSp);
    if (this.hero) this.hero.setLook(this.heroLook());
    UI.dirty = true;
  },
  // ---------------- entrada ----------------
  bindInput() {
    const c = document.getElementById('game');
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('mousemove', (e) => {
      const m = this.mouse;
      if (m.rdown) { this.yaw -= (e.clientX - m.lastX) * 0.008; this.pitch = clamp(this.pitch + (e.clientY - m.lastY) * 0.004, REAL ? 0.24 : 0.55, 1.25); }
      m.lastX = e.clientX; m.lastY = e.clientY;
      m.x = e.clientX; m.y = e.clientY; m.nx = (e.clientX / window.innerWidth) * 2 - 1; m.ny = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    c.addEventListener('mousedown', (e) => {
      Audio.init(); if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume();
      const m = this.mouse; m.lastX = e.clientX; m.lastY = e.clientY;
      if (!this.running || this.paused) return;
      if (e.button === 2) { if (this.targeting) { this.targeting = null; this.aim.visible = false; return; } m.rdown = true; return; }
      if (e.button !== 0) return;
      m.down = true; m.holdT = 0;
      this.onLeftClick();
    });
    window.addEventListener('mouseup', (e) => { if (e.button === 2) this.mouse.rdown = false; if (e.button === 0) this.mouse.down = false; });
    c.addEventListener('wheel', (e) => { this.dist = clamp(this.dist + Math.sign(e.deltaY) * 1.5, 9, 34); e.preventDefault(); }, { passive: false });
    window.addEventListener('keydown', (e) => {
      if (!this.running) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      Audio.init();
      const k = e.key.toLowerCase();
      if (k === 'escape') { if (this.targeting) { this.targeting = null; this.aim.visible = false; } else if (this.casting) this.cancelCast(); else UI.closeAll(); return; }
      if (this.paused || this.p.dead) return;
      if (k >= '1' && k <= '9') { if (UI.hoverAssign(+k - 1)) return; this.useHotbar(+k - 1); return; }
      if (k === 'q') this.yaw += 0.3; if (k === 'e') this.yaw -= 0.3;
      if (k === 'c' || (e.altKey && k === 'a')) UI.toggle('status');
      if (k === 'i') UI.toggle('inv');
      if (k === 'k' || (e.altKey && k === 's')) UI.toggle('skills');
      if (k === 'm') UI.toggle('worldmap');
      if (k === 'j') UI.toggle('quests');
      if (k === 'o') UI.toggle('options');
      if (k === 'b') UI.toggle('bestiary');
      if (k === 'p') UI.toggle('pets');
      if (k === 't') UI.toggle('talents');
      if (k === 'h') UI.toggle('achievements');
      if (k === 'x' || k === 'insert') this.toggleSit();
      if (k === ' ' || k === 'tab') { e.preventDefault(); this.attackNearest(); }
      if (e.altKey) e.preventDefault();
    });
  },
  screenOf(v) { const p = v.clone().project(this.camera); return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, z: p.z }; },
  pickEntity() {
    const m = this.mouse; let best = null, bd = 1e9;
    const test = (kind, ent, pos, h, w) => {
      const base = this.screenOf(pos), top = this.screenOf(pos.clone().add(new THREE.Vector3(0, h, 0)));
      if (base.z > 1) return;
      const sh = Math.max(24, base.y - top.y), sw = Math.max(24, sh * w);
      const cx = base.x, cy = base.y - sh / 2;
      if (Math.abs(m.x - cx) < sw / 2 && Math.abs(m.y - cy) < sh / 2) {
        const d = Math.hypot(m.x - cx, m.y - cy) - (kind === 'mob' ? 40 : kind === 'drop' ? 30 : 0);
        if (d < bd) { bd = d; best = { kind, ent }; }
      }
    };
    for (const mob of this.mobs) if (!mob.dead) test('mob', mob, mob.sprite.position, mob.h * 0.95, Math.min(1.1, mob.w / mob.h) * 0.8);
    for (const n of this.npcs) test('npc', n, n.ent.sprite.position, 1.9, 0.6);
    for (const d of this.drops) test('drop', d, d.sprite.position, 0.6, 1);
    return best;
  },
  groundPoint() {
    this.raycaster.setFromCamera({ x: this.mouse.nx, y: this.mouse.ny }, this.camera);
    const hit = this.raycaster.intersectObject(this.map.terrain, false)[0];
    return hit ? hit.point : null;
  },
  onLeftClick() {
    const p = this.p; if (p.dead) return;
    const hov = this.pickEntity();
    if (this.targeting) {
      const t = this.targeting;
      if (t.unit) { if (hov && hov.kind === 'mob') { this.targeting = null; this.aim.visible = false; this.trySkill(t.id, hov.ent); } else UI.log('Escolha um monstro como alvo.', 'warn'); return; }
      const gp = this.groundPoint(); if (gp) { this.targeting = null; this.aim.visible = false; this.trySkill(t.id, null, gp); }
      return;
    }
    if (this.casting) return;
    if (this.hero.sitting) this.toggleSit();
    if (hov) {
      if (hov.kind === 'mob') { this.action = { type: 'attack', target: hov.ent }; this.mouse.down = false; return; }
      if (hov.kind === 'npc') { this.action = { type: 'npc', npc: hov.ent }; this.walkTo(hov.ent.x, hov.ent.z); this.mouse.down = false; return; }
      if (hov.kind === 'drop') { this.action = { type: 'pick', drop: hov.ent }; this.walkTo(hov.ent.pos.x, hov.ent.pos.z); this.mouse.down = false; return; }
    }
    const gp = this.groundPoint();
    if (gp) { this.action = null; this.walkTo(gp.x, gp.z); this.fx.marker(gp); }
  },
  walkTo(x, z) {
    const h = this.hero.pos;
    if (this.map.lineFree(h.x, h.z, x, z) && !this.map.blocked(x, z)) { this.path = [[x, z]]; return true; }
    const path = this.map.findPath(h.x, h.z, x, z);
    this.path = path && path.length ? path : null;
    return !!this.path;
  },
  toggleSit() {
    if (this.p.dead || this.casting) return;
    this.hero.sitting = !this.hero.sitting; this.path = null; this.action = null;
    UI.log(this.hero.sitting ? 'Você sentou para descansar (regeneração dobrada).' : 'Você se levantou.', 'sys');
  },
  nearestMob(r) { const h = this.hero.pos; let best = null, bd = r; for (const m of this.mobs) { if (m.dead) continue; const d = Math.hypot(m.pos.x - h.x, m.pos.z - h.z); if (d < bd) { bd = d; best = m; } } return best; },
  attackNearest() {
    const h = this.hero.pos;
    const list = this.mobs.filter((m) => !m.dead).map((m) => ({ m, d: Math.hypot(m.pos.x - h.x, m.pos.z - h.z) })).filter((o) => o.d < 14).sort((a, b) => a.d - b.d);
    for (const { m } of list.slice(0, 6)) {
      if (!this.map.lineFree(h.x, h.z, m.pos.x, m.pos.z)) { const path = this.map.findPath(h.x, h.z, m.pos.x, m.pos.z, 3000); if (!path) continue; let len = 0, px = h.x, pz = h.z; for (const [x, z] of path) { len += Math.hypot(x - px, z - pz); px = x; pz = z; } if (len > 22) continue; }
      if (this.hero.sitting) this.toggleSit(); this.action = { type: 'attack', target: m }; return true;
    }
    return false;
  },
  // ---------------- hotbar / habilidades ----------------
  useHotbar(i) {
    const s = this.p.hotbar[i]; if (!s) return;
    if (s.kind === 'item') { const e = this.p.inv.find((e) => e.id === s.id); if (e) this.useItem(e); else UI.log('Você não tem ' + ITEMS[s.id].n + '.', 'warn'); }
    else this.trySkill(s.id);
  },
  skillLv(id) { return this.p.skills[id] || 0; },
  trySkill(id, target, point) {
    const p = this.p, sk = SKILLS[id], lv = this.skillLv(id);
    if (!sk || lv <= 0 || sk.type === 'passive') return;
    if (this.casting || this.isStunned()) return;
    if (this.pstatus.silencio > this.now) { UI.log('Você está silenciado(a)!', 'warn'); return; }
    if ((this.cooldowns[id] || 0) > this.now) return;
    if (p.sp < sk.sp(lv)) { UI.log('SP insuficiente.', 'warn'); UI.float(this.hero.pos, 'SP!', 'sp'); return; }
    if (sk.zeny && p.zeny < sk.zeny(lv)) { UI.log(`Zeny insuficiente (precisa de ${fmt(sk.zeny(lv))} z).`, 'warn'); return; }
    if (sk.bow && this.D.wtype !== 'arco') { UI.log('Essa habilidade requer um arco equipado.', 'warn'); return; }
    if (sk.wreq && !sk.wreq.includes(this.D.wtype)) { UI.log(`Essa habilidade requer: ${sk.wreq.map((w) => WEAPON_NAMES[w]).join(' ou ')}.`, 'warn'); return; }
    if (this.hero.sitting) this.toggleSit();
    const unitTypes = ['melee', 'bolt', 'ranged', 'line', 'dash'];
    if (unitTypes.includes(sk.type) && !target) {
      const hov = this.pickEntity();
      if (hov && hov.kind === 'mob') target = hov.ent;
      else if (this.action && this.action.type === 'attack' && !this.action.target.dead) target = this.action.target;
      else if ((TouchUI.on || Pad.active) && this.nearestMob(14)) target = this.nearestMob(14);
      else { this.targeting = { id, unit: true }; UI.log(`${sk.n}: ${TouchUI.on ? 'toque' : 'clique'} em um monstro.`, 'sys'); return; }
    }
    if (sk.type === 'aoeTarget' && !point && !target) {
      const hov = this.pickEntity();
      if (hov && hov.kind === 'mob') target = hov.ent;
      else if ((TouchUI.on || Pad.active) && this.nearestMob(14)) target = this.nearestMob(14);
      else { this.targeting = { id, unit: false, radius: sk.radius(lv) }; return; }
    }
    if (target && sk.type === 'aoeTarget') point = target.pos.clone();
    this.action = { type: 'skill', id, lv, target, point };
  },
  skillRange(sk) {
    const lv = this.skillLv(sk.id);
    if (sk.type === 'dash') return sk.range(lv);
    if (sk.type === 'melee') return Math.max(1.6, isRangedW(this.D.wtype) ? 1.6 : this.D.range);
    if (sk.type === 'ranged' || (sk.type === 'line' && sk.bow)) return this.D.range;
    if (sk.type === 'line') return 6;
    if (sk.physical) return sk.bow ? this.D.range + 1 : sk.range || 8;
    return sk.range || 9;
  },
  beginCast(a) {
    const sk = SKILLS[a.id], lv = a.lv;
    const ct = sk.cast(lv) * this.D.castMul;
    this.path = null;
    if (a.target) this.hero.face(a.target.pos.x - this.hero.pos.x, a.target.pos.z - this.hero.pos.z, this.yaw);
    if (ct <= 0.05) { this.execSkill(a); return; }
    const color = sk.elem ? ELEM[sk.elem].c : '#ffffff';
    const circle = this.fx.castCircle(color, sk.magic ? 2 : 1.4); circle.follow = this.hero.pos;
    this.casting = { a, t: 0, total: ct, circle };
    UI.castBar(sk.n, 0);
  },
  endCast() { if (this.casting && this.casting.circle) this.casting.circle.kill = true; this.casting = null; UI.castBar(null); },
  cancelCast() { this.endCast(); UI.log('Conjuração cancelada.', 'sys'); },
  // aplica efeito de status num monstro
  mobStatus(m, st, chance) {
    if (!st || m.dead || Math.random() * 100 >= chance * (m.def.boss ? 0.3 : 1)) return;
    const S = STATUS[st], now = this.now;
    if (st === 'veneno' || st === 'queimadura') { if (st === 'veneno' && (m.def.elem === 'veneno' || m.def.race === 'morto')) return; m.dot = { dps: Math.max(3, m.maxHp * S.dot * (m.def.boss ? 0.15 : 1) + this.D.atk * 0.08), until: now + S.dur, tick: 1, tint: S.c, st }; }
    else if (S.stun) { m.stunUntil = Math.max(m.stunUntil, now + S.dur * (m.def.boss ? 0.4 : 1)); m.status[st] = now + S.dur; }
    else if (st === 'lento') m.slowUntil = now + S.dur;
    else m.status[st] = now + S.dur;
    UI.float(m.sprite.position.clone().setY(m.sprite.position.y + m.h), S.n, 'status');
  },
  hitMob(m, r, sk, lv) {
    this.dealDamage(m, r, true);
    if (sk && sk.lifesteal && !r.miss) { const hv = Math.round(r.dmg * sk.lifesteal(lv)); this.p.hp = Math.min(this.D.maxHp, this.p.hp + hv); if (hv > 0) UI.float(this.hero.pos.clone().setY(this.hero.pos.y + 2), '+' + fmt(hv), 'heal'); }
    if (r.miss || m.dead) return;
    if (sk && sk.status) this.mobStatus(m, sk.status[0], sk.status[1](lv));
    if (sk && sk.stun) { m.stunUntil = Math.max(m.stunUntil, this.now + sk.stun * (m.def.boss ? 0.3 : 1)); }
    if (this.D.poisonChance && (!sk || !sk.magic)) this.mobStatus(m, 'veneno', this.D.poisonChance);
  },
  execSkill(a) {
    const p = this.p, sk = SKILLS[a.id], lv = a.lv, D = this.D, hp = this.hero.pos;
    if (a.target && a.target.dead && sk.type !== 'aoeTarget') { this.endCast(); return; }
    if (sk.zeny) { const z = sk.zeny(lv); if (p.zeny < z) { this.endCast(); return; } p.zeny -= z; }
    p.sp -= sk.sp(lv); this.cooldowns[a.id] = this.now + (sk.cd || 0.3);
    this.hero.act(sk.magic || sk.type === 'buff' || sk.type === 'heal' ? 'cast' : D.wtype === 'arco' ? 'shoot' : 'attack');
    const wasHidden = this.hidden(); if (sk.type !== 'buff') this.unhide();
    const from = new THREE.Vector3(hp.x, hp.y + 1.1, hp.z);
    const elem = sk.elem, col = elem ? ELEM[elem].c : '#ffffff';
    const phys = (m, mult, sure) => physDamage(D, m, mult, elem || null, { sure: sure || sk.sure, critBonus: sk.critBonus || 0 });
    switch (sk.type) {
      case 'heal': {
        const v = Math.floor(sk.heal(lv, p)); p.hp = Math.min(D.maxHp, p.hp + v);
        if (sk.cure) this.pstatus = {};
        UI.float(hp, '+' + v, 'heal'); this.fx.pillar(hp, '#9bffb0', 3, 0.8, 0.7); this.fx.burst({ x: hp.x, y: hp.y + 0.6, z: hp.z }, '#c8ffd0', 18, 1.2, 0.9, 0.3, 2); Audio.fx('heal');
        break;
      }
      case 'buff': {
        this.buffs = this.buffs.filter((b) => b.id !== a.id);
        this.buffs.push({ id: a.id, n: sk.n, until: this.now + sk.dur(lv), fx: sk.buff(lv), welem: sk.welem, hide: sk.hide });
        if (sk.hide) { for (const m of this.mobs) if (m.state === 'chase' && !m.def.boss) { m.state = 'idle'; m.path = null; } this.fx.burst({ x: hp.x, y: hp.y + 0.8, z: hp.z }, '#3a2a4a', 20, 1.5, 0.6, 0.3); }
        this.recalc(); this.fx.ring(hp, sk.welem ? ELEM[sk.welem].c : '#ffd36b', 0.3, 2, 0.6); this.fx.pillar(hp, sk.welem ? ELEM[sk.welem].c : '#ffd36b', 3, 0.7, 0.6); Audio.fx('buff');
        UI.log(`${sk.n} ativada por ${sk.dur(lv)}s.`, 'sys');
        break;
      }
      case 'melee': {
        const t = a.target, n = sk.hits ? sk.hits(lv) : 1;
        for (let i = 0; i < n; i++) this.after(i * 0.12, () => { if (t.dead) return; const r = phys(t, sk.mult(lv)); this.hitMob(t, r, sk, lv); });
        if (sk.steal) this.trySteal(t, lv);
        this.fx.burst(t.pos.clone().setY(t.pos.y + t.h * 0.5), sk.zeny ? '#ffd04a' : col, 14, 3, 0.4, 0.3); this.fx.ring(t.pos, col, 0.2, 1.2, 0.3);
        Audio.fx(sk.zeny ? 'coin' : 'hit');
        break;
      }
      case 'dash': {
        const t = a.target; const dx = t.pos.x - hp.x, dz = t.pos.z - hp.z, dd = Math.hypot(dx, dz);
        if (dd > 1.2) { const k = (dd - 1.1) / dd; const nx = hp.x + dx * k, nz = hp.z + dz * k; if (!this.map.blocked(nx, nz)) { this.fx.burst({ x: hp.x, y: hp.y + 0.5, z: hp.z }, '#9be6ff', 12, 2, 0.4); hp.x = nx; hp.z = nz; this.path = null; } }
        const r = phys(t, sk.mult(lv) * (wasHidden && sk.hiddenBonus ? sk.hiddenBonus : 1), true); this.hitMob(t, r, sk, lv);
        this.fx.ring(t.pos, '#9be6ff', 0.3, 1.8, 0.4); Audio.fx('crit');
        break;
      }
      case 'aoeSelf': {
        const R = sk.radius(lv), n = sk.hits ? sk.hits(lv) : 1, c2 = elem ? col : '#e8e8ff';
        for (let i = 0; i < n; i++) this.after(i * 0.22, () => {
          if (!this.map) return;
          this.fx.ring(hp, c2, 0.3, R, 0.5, 0.1, 0.35); this.fx.burst({ x: hp.x, y: hp.y + 0.2, z: hp.z }, c2, 26, 5, 0.6, 0.35, 2.5); Audio.fx(elem ? 'boom' : 'swing');
          for (const m of this.mobsNear(hp, R)) this.hitMob(m, phys(m, sk.mult(lv), true), sk, lv);
        });
        break;
      }
      case 'bolt': {
        const t = a.target, n = sk.hits(lv);
        Audio.fx('magic', elem);
        for (let i = 0; i < n; i++) this.after(i * 0.14, () => {
          if (!this.map) return;
          this.fx.projectile(from, t, col, elem === 'agua' ? 'ice' : 'orb', 16, () => {
            if (t.dead) return; const r = sk.physical ? phys(t, sk.mult(lv)) : magicDamage(D, t, sk.mult(lv), elem); this.hitMob(t, r, sk, lv);
            this.fx.burst(t.sprite.position.clone().setY(t.sprite.position.y + t.h * 0.4), col, 10, 2.5, 0.45, 0.3);
            if (elem === 'sagrado') this.fx.pillar(t.pos, col, 3, 0.5, 0.5);
          });
        });
        break;
      }
      case 'ranged': {
        const t = a.target, n = sk.hits(lv);
        const gun = D.wtype === 'pistola' && !sk.nobow;
        for (let i = 0; i < n; i++) this.after(i * (gun ? 0.09 : 0.12), () => { if (!this.map) return; Audio.fx(gun ? 'shot' : 'arrow'); this.fx.projectile(from, t, elem ? col : gun ? '#ffe08a' : '#ffffff', gun ? 'bullet' : 'arrow', gun ? 34 : 22, () => { if (t.dead) return; this.hitMob(t, phys(t, sk.mult(lv)), sk, lv); if (elem) this.fx.burst(t.pos.clone().setY(t.pos.y + t.h * 0.5), col, 8, 2, 0.35); }); });
        break;
      }
      case 'line': {
        const t = a.target; const dir = new THREE.Vector3(t.pos.x - hp.x, 0, t.pos.z - hp.z).normalize(); const L = sk.length;
        const end = new THREE.Vector3(hp.x + dir.x * L, hp.y + 1, hp.z + dir.z * L);
        if (sk.bow) { Audio.fx('arrow'); this.fx.projectile(from, end, '#ffffff', 'arrow', 30, null); }
        else { Audio.fx(sk.zeny ? 'coin' : 'magic', elem); for (let k = 1; k <= 6; k++) this.after(k * 0.03, () => this.fx.burst({ x: hp.x + dir.x * L * k / 6, y: hp.y + 0.8, z: hp.z + dir.z * L * k / 6 }, sk.zeny ? '#ffd04a' : col, 8, 2, 0.4, 0.3)); }
        const hits = this.mobs.filter((m) => { if (m.dead) return false; const rx = m.pos.x - hp.x, rz = m.pos.z - hp.z; const proj = rx * dir.x + rz * dir.z; if (proj < 0 || proj > L) return false; return Math.abs(rx * dir.z - rz * dir.x) < 0.9 + m.w * 0.15; });
        hits.forEach((m, i) => this.after(0.06 + i * 0.04, () => { if (m.dead) return; this.hitMob(m, phys(m, sk.mult(lv), true), sk, lv); this.fx.burst(m.pos.clone().setY(m.pos.y + 0.6), col, 10, 2, 0.4); }));
        break;
      }
      case 'aoeTarget': {
        const pt = a.point || (a.target && a.target.pos.clone()); if (!pt) break;
        pt.y = this.map.heightAt(pt.x, pt.z);
        const R = sk.radius(lv), n = sk.hits(lv);
        for (let i = 0; i < n; i++) this.after(i * 0.38, () => {
          if (!this.map) return;
          const hitAll = () => { for (const m of this.mobsNear(pt, R)) { const r = sk.magic ? magicDamage(D, m, sk.mult(lv), elem) : phys(m, sk.mult(lv), true); this.hitMob(m, r, sk, lv); } };
          if (sk.vis === 'meteor') { for (let j = 0; j < 3; j++) { const off = { x: pt.x + rand(-R * 0.6, R * 0.6), z: pt.z + rand(-R * 0.6, R * 0.6) }; this.after(j * 0.12, () => this.fx.meteor(new THREE.Vector3(off.x, this.map.heightAt(off.x, off.z), off.z), j === 0 ? () => { hitAll(); Audio.fx('boom'); } : () => Audio.fx('boom'))); } }
          else if (sk.vis === 'lightning') { for (let j = 0; j < 4; j++) { const ox = pt.x + rand(-R * 0.7, R * 0.7), oz = pt.z + rand(-R * 0.7, R * 0.7); this.fx.lightning(new THREE.Vector3(ox, this.map.heightAt(ox, oz), oz), col); } hitAll(); Audio.fx('magic', 'vento'); }
          else if (sk.vis === 'arrows') { for (let j = 0; j < 10; j++) { const ox = pt.x + rand(-R, R) * 0.8, oz = pt.z + rand(-R, R) * 0.8; const to = new THREE.Vector3(ox, this.map.heightAt(ox, oz), oz); this.fx.projectile(new THREE.Vector3(ox - 1, to.y + 9, oz - 1), to, '#ffffff', 'arrow', 26, null); } this.after(0.35, hitAll); Audio.fx('arrow'); }
          else if (sk.vis === 'ice') { for (let j = 0; j < 8; j++) { const ox = pt.x + rand(-R, R) * 0.8, oz = pt.z + rand(-R, R) * 0.8; const to = new THREE.Vector3(ox, this.map.heightAt(ox, oz), oz); this.fx.projectile(new THREE.Vector3(ox + 0.5, to.y + 8, oz), to, col, 'ice', 20, null); } this.after(0.4, () => { hitAll(); this.fx.burst({ x: pt.x, y: pt.y + 0.3, z: pt.z }, '#e0fbff', 26, 4, 0.6, 0.3, 3); }); Audio.fx('magic', 'agua'); }
          else { this.fx.pillar(pt, col, 6, 0.8, R * 0.9); this.fx.burst({ x: pt.x, y: pt.y + 0.3, z: pt.z }, col, 30, 4, 0.7, 0.35, 3); hitAll(); Audio.fx(sk.magic ? 'magic' : 'boom', elem); }
          this.fx.ring(pt, col, 0.3, R, 0.5, 0.1, 0.2);
        });
        break;
      }
    }
    this.endCast();
  },
  trySteal(m, lv) {
    if (m.stolen || m.dead) { UI.log('Nada para furtar.', 'sys'); return; }
    const chance = 10 + lv * 4 + (this.D.des - m.def.lv) * 0.3 + this.D.sor * 0.2 - (m.def.boss ? 15 : 0);
    if (Math.random() * 100 >= chance) { UI.float(m.sprite.position.clone().setY(m.sprite.position.y + m.h), 'Falhou', 'miss'); return; }
    m.stolen = true;
    const pool = m.def.drops.filter(([id]) => ITEMS[id].type !== 'essence' || Math.random() < 0.15);
    const [id] = pool[Math.floor(Math.random() * Math.min(pool.length, 4))];
    addItem(this.p, id, 1); UI.log(`🗝️ Você furtou ${ITEMS[id].n}!`, 'loot'); Audio.fx('coin'); UI.dirty = true;
  },
  hidden() { return this.buffs.some((b) => b.hide); },
  unhide() { if (this.hidden()) { this.buffs = this.buffs.filter((b) => !b.hide); this.recalc(); } },
  isStunned() { return (this.pstatus.congelado || 0) > this.now || (this.pstatus.atordoado || 0) > this.now; },
  mobsNear(p, r) { return this.mobs.filter((m) => !m.dead && Math.hypot(m.pos.x - p.x, m.pos.z - p.z) <= r + m.w * 0.2); },
  // ---------------- dano / morte ----------------
  dealDamage(mob, r, byPlayer) {
    if (mob.dead) return;
    const top = mob.sprite.position.clone(); top.y += mob.h * 0.85;
    if (r.miss) { UI.float(top, 'Errou', 'miss'); Audio.fx('miss'); }
    else {
      mob.hp -= r.dmg; mob.flash = 0.12; mob.showHpT = 5;
      UI.float(top, fmt(r.dmg), r.crit ? 'crit' : r.dot ? 'dot' : 'dmg');
      if (mob.def.boss && !mob.enraged && mob.hp < mob.maxHp * 0.35) { mob.enraged = true; UI.log(`${mob.def.n} ficou furioso!`, 'boss'); }
    }
    if (byPlayer) { if (mob.state !== 'chase') { mob.state = 'chase'; mob.path = null; } if (!r.dot) this.unhide(); }
    if (mob.hp <= 0) this.killMob(mob);
  },
  killMob(mob) {
    const p = this.p, d = mob.def, E = mob.elite ? 3 : 1;
    mob.dead = true; mob.hp = 0; Audio.fx('mobdie');
    this.fx.burst(mob.pos.clone().setY(mob.pos.y + mob.h * 0.4), d.sprite.c, 16, 2.5, 0.6, 0.35);
    let mul = 1; const diff = p.baseLv - (mob.lv || d.lv); if (diff > 15) mul = 0.4; else if (diff > 10) mul = 0.7; else if (diff < -5) mul = 1.15;
    const xm = mul * E * (mob.expMul || 1) * this.D.diffExp * (1 + this.D.expPct / 100);
    this.gainExp(Math.round(d.exp * xm), Math.round(d.jexp * xm));
    const z = Math.round(d.lv * rand(2, 4) * (d.boss ? 25 : 1) * E * (1 + this.D.zenyPct / 100)); p.zeny += z;
    for (const [id, ch] of d.drops) {
      const chance = ch * (1 + this.D.sor * 0.003 + this.D.dropPct / 100) * (mob.elite ? 3 : 1) * (ITEMS[id].type === 'essence' && ch < 0.1 ? Math.min(1.5, this.D.diffDrop) : this.D.diffDrop);
      if (Math.random() < chance) { const a = rand(0, TAU), rr = rand(0.3, 1.1); this.drops.push(new DropEntity(this.scene, id, 1, mob.pos.x + Math.cos(a) * rr, mob.pos.z + Math.sin(a) * rr, mob.pos.y + 0.6)); if (ITEMS[id].type === 'essence') { UI.log(`✨ Uma ${ITEMS[id].n} caiu no chão!`, 'rare'); p.cards[mob.id] = (p.cards[mob.id] || 0) + 1; } else if (ITEMS[id].unique) UI.log(`🌟 ${ITEMS[id].n} caiu no chão!`, 'rare'); }
    }
    p.kills[mob.id] = (p.kills[mob.id] || 0) + 1;
    Story.onKill(mob.id);
    p.cnt.kills = (p.cnt.kills || 0) + 1; if (mob.elite) p.cnt.elites = (p.cnt.elites || 0) + 1;
    Ev.emit('kill', mob);
    for (const q of p.quests) if (q.mob === mob.id && q.count < q.need) { q.count++; if (q.count >= q.need) this.completeQuest(q); }
    if (mob.elite) UI.log(`★ Você derrotou um ${d.n} de elite! (EXP, zeny e drops ×3)`, 'rare');
    if (d.boss && this.map.def.endless) { /* chefe da Fenda: não volta */ }
    else if (d.boss) {
      if(this.map.def.boss===mob.id&&!mob.bounty){
       p.bossTimers[this.map.id] = p.playTime + 300;
       this.respawnQ=this.respawnQ.filter(r=>!r.boss);this.respawnQ.push({id:mob.id,t:300,boss:true});this.save();
      }
      UI.log(`🏆 Você derrotou ${d.n}! Ele voltará em 5 minutos.`, 'boss'); this.fx.levelUp(mob.pos, '#ff9ad6');
    } else if (!mob.pet) this.respawnQ.push({ id: mob.id, t: rand(9, 16) });
    if (this.action && this.action.target === mob) this.action = null;
    UI.dirty = true;
  },
  gainExp(b, j) {
    const p = this.p, cls = CLASSES[p.cls];
    if (p.baseLv < BASE_MAX) p.exp += b;
    else if (b > 0) { // Nível Lenda: a EXP depois do 99 continua fortalecendo o personagem
      p.legendExp += b; let up = false;
      while (p.legendExp >= legendNeed(p.legend)) { p.legendExp -= legendNeed(p.legend); p.legend++; up = true; }
      if (up) { this.recalc(); this.fx.levelUp(this.hero.pos, '#ff9ad6'); Audio.fx('levelup'); UI.log(`🌠 Nível Lenda ${p.legend}! +0,4% de ATQ, ATQ mágico e HP.`, 'lvl'); UI.banner('Lenda ' + p.legend + '!', 'Seu poder continua crescendo'); Ev.emit('legend', p.legend); this.save(); }
    }
    if (p.jobLv < cls.maxJob) p.jexp += j;
    const oldJob=p.jobLv; let lvUp = false, jobUp = false;
    while (p.baseLv < BASE_MAX && p.exp >= expNeed(p.baseLv)) { p.exp -= expNeed(p.baseLv); p.baseLv++; p.statPts += Math.floor(p.baseLv / 5) + 3; lvUp = true; }
    while (p.jobLv < cls.maxJob && p.jexp >= jobNeed(p.jobLv, cls.tier)) { p.jexp -= jobNeed(p.jobLv, cls.tier); p.jobLv++; p.skillPts++; jobUp = true; }
    if (p.jobLv >= cls.maxJob) p.jexp = 0;
    if (lvUp && p.baseLv === BASE_MAX && p.exp > 0) { const extra=p.exp; p.exp=0; this.gainExp(extra,0); }
    if (lvUp && this.pendingTalent()) this.after(1.2, () => UI.openTalents());
    if (lvUp) Ev.emit('level', p.baseLv);
    if (jobUp) Ev.emit('joblevel', p.jobLv);
    if (lvUp) { this.recalc(); p.hp = this.D.maxHp; p.sp = this.D.maxSp; this.fx.levelUp(this.hero.pos); Audio.fx('levelup'); UI.log(`⭐ Nível de base ${p.baseLv}! Você ganhou pontos de atributo.`, 'lvl'); UI.banner('Nível ' + p.baseLv + '!', 'Distribua seus pontos de atributo (C)'); this.save(); }
    if (jobUp) {
      this.fx.levelUp(this.hero.pos, '#9be6ff'); Audio.fx('job'); UI.log(`🔷 Nível de classe ${p.jobLv}! +${p.jobLv-oldJob} em pontos de habilidade.`, 'lvl');
      if (cls.tier === 0 && p.jobLv === 10) UI.log('Você já pode escolher uma classe! Fale com o Mestre de Classes em qualquer cidade.', 'tip');
      if(!lvUp)this.save(); if (cls.tier === 1 && cls.next.length && oldJob<40 && p.jobLv >= 40) UI.log(`Com nível de base 45 você já pode escolher entre ${cls.next.map((c) => CLASSES[c].n).join(' ou ')}! Fale com o Mestre de Classes.`, 'tip');
    }
    UI.dirty = true;
  },
  hurtPlayer(mob, magic) {
    const p = this.p; if (p.dead) return;
    const r = mobDamage(mob, this.D, magic);
    const top = this.hero.pos.clone(); top.y += 2;
    if (r.miss) { UI.float(top, 'Esquivou', 'miss'); return; }
    this.applyPlayerDamage(r.dmg);
    const es = ELEM_STATUS[r.elem]; if (es && !p.dead) this.playerStatus(es[0], es[1] * (mob.def.boss ? 1.5 : 1));
  },
  playerStatus(st, chance) {
    if (Math.random() * 100 >= chance * (1 - this.D.statusRes / 100)) return;
    if ((this.pstatus[st] || 0) > this.now) return;
    const S = STATUS[st]; this.pstatus[st] = this.now + S.dur;
    UI.float(this.hero.pos.clone().setY(this.hero.pos.y + 2.4), S.n + '!', 'status'); UI.log(`Você está ${S.n.toLowerCase()}!${st === 'veneno' ? ' (Erva Verde cura)' : ''}`, 'warn');
    if (S.stun) { this.path = null; this.endCast(); }
    this.recalc();
  },
  applyPlayerDamage(dmg) {
    const p = this.p; if (p.dead) return;
    const top = this.hero.pos.clone(); top.y += 2;
    p.hp -= dmg; this.hero.flash = 0.15; if (!this.hero.moving) this.hero.hurt(); UI.float(top, fmt(dmg), 'hurt'); Audio.fx('hurt');
    if (this.hero.sitting) this.hero.sitting = false;
    this.lastHurt = this.now;
    if (p.hp <= 0) this.die();
    UI.dirty = true;
  },
  die() {
    const p = this.p; p.hp = 0; p.dead = true; this.hero.dead = true; this.path = null; this.action = null; this.endCast(); this.pstatus = {};
    Audio.fx('die'); UI.log('Você desmaiou...', 'warn'); p.cnt.deaths = (p.cnt.deaths || 0) + 1; Ev.emit('die'); UI.showDeath();
  },
  respawn() {
    const p = this.p; const loss = Math.floor(expNeed(p.baseLv) * (DIFFICULTY[p.diff] || DIFFICULTY.normal).deathLoss);
    p.exp = Math.max(0, p.exp - loss); p.dead = false; this.hero.dead = false;
    this.buffs = []; this.pstatus = {}; this.recalc(); p.hp = this.D.maxHp; p.sp = this.D.maxSp;
    this.loadMap(p.save || 'vila'); if (loss) UI.log(`Você perdeu ${fmt(loss)} de experiência.`, 'warn');
  },
  // ---------------- missões ----------------
  completeQuest(q) {
    const p = this.p; const d = MONSTERS[q.mob];
    p.zeny += q.zeny; this.gainExp(q.exp, q.jexp);
    if (q.ore) addItem(p, q.ore, 2);
    p.quests = p.quests.filter((x) => x !== q);
    UI.log(`📜 Caçada concluída: ${q.need}× ${d.n}! +${fmt(q.exp)} EXP, +${fmt(q.zeny)} z${q.ore ? ' e 2× ' + ITEMS[q.ore].n : ''}.`, 'lvl'); Audio.fx('coin');
  },
  questOffers() {
    const out = [], p = this.p;
    for (const mid of MAP_ORDER) {
      if (MAPS[mid].town || !p.visited.includes(mid)) continue;
      for (const [mob] of MAPS[mid].spawns) {
        const d = MONSTERS[mob]; if (out.some((o) => o.mob === mob) || d.lv > p.baseLv + 12 || d.lv < p.baseLv - 20) continue;
        const need = 15 + Math.floor(d.lv / 10) * 5;
        out.push({ mob, map: mid, need, count: 0, exp: Math.round(d.exp * need * 0.7), jexp: Math.round(d.jexp * need * 0.7), zeny: Math.round(d.lv * need * 6 + 200), ore: 'ore' + tierOf(d.lv) });
      }
    }
    return out.sort((a, b) => MONSTERS[a.mob].lv - MONSTERS[b.mob].lv);
  },
  // ---------------- itens ----------------
  useItem(e) {
    const p = this.p, it = ITEMS[e.id];
    if (p.dead) return;
    if (it.type === 'use') {
      if ((this.cooldowns['item'] || 0) > this.now) return;
      this.cooldowns['item'] = this.now + 0.35;
      const top = () => this.hero.pos.clone().setY(this.hero.pos.y + 2);
      if (it.tame) return this.tryTame(e);
      if (it.heal || it.healPct) { const v = Math.round(((it.heal || 0) * (1 + this.D.vit * 0.02) + (it.healPct || 0) * this.D.maxHp / 100) * (1 + this.D.potionPct / 100)); p.hp = Math.min(this.D.maxHp, p.hp + v); UI.float(top(), '+' + fmt(v), 'heal'); }
      if (it.sp || it.spPct) { const v = Math.round((it.sp || 0) + (it.spPct || 0) * this.D.maxSp / 100); p.sp = Math.min(this.D.maxSp, p.sp + v); UI.float(top().setY(top().y + 0.3), '+' + v + ' SP', 'sp'); }
      if (it.cure) { if (it.cure === 'all') this.pstatus = {}; else for (const c of it.cure) delete this.pstatus[c]; this.recalc(); UI.log('Você se sente melhor.', 'sys'); }
      Ev.emit('use', e.id);
      if (it.food) { this.buffs = this.buffs.filter((b) => b.id !== 'food_' + e.id); this.buffs.push({ id: 'food_' + e.id, n: it.n, until: this.now + it.dur, fx: it.food }); this.recalc(); UI.log(`${it.n}: bônus ativo por ${Math.round(it.dur / 60)} min.`, 'sys'); Audio.fx('buff'); }
      if (it.heal || it.sp || it.healPct || it.spPct || it.cure) { this.fx.burst({ x: this.hero.pos.x, y: this.hero.pos.y + 0.8, z: this.hero.pos.z }, it.icon.c, 12, 1, 0.6, 0.25, 1.5); Audio.fx('heal'); }
      if (it.warp === 'home') { removeInv(p, e, 1); this.fx.pillar(this.hero.pos, '#ffd76b', 4, 0.6); Audio.fx('portal'); this.after(0.35, () => this.loadMap(p.save)); UI.dirty = true; return; }
      if (it.warp === 'random') { const s = this.map.randomSpawn(); this.hero.pos.x = s.x; this.hero.pos.z = s.z; this.path = null; this.action = null; Audio.fx('portal'); this.fx.pillar(this.hero.pos, '#9be6ff', 4, 0.6); }
      removeInv(p, e, 1); UI.dirty = true; return;
    }
    if (EQUIP_TYPES.includes(it.type)) return this.equip(e);
    if (it.type === 'essence') return UI.openSocket(e);
  },
  tryTame(e) {
    const p = this.p, it = ITEMS[e.id], h = this.hero.pos;
    const m = this.mobs.filter((m) => !m.dead && m.id === it.tame && Math.hypot(m.pos.x - h.x, m.pos.z - h.z) < 7).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (!m) { UI.log(`Chegue perto de um(a) ${MONSTERS[it.tame].n} para usar.`, 'warn'); return; }
    removeInv(p, e, 1); UI.dirty = true;
    const chance = 20 + (1 - m.hp / m.maxHp) * 60 + this.D.sor * 0.2;
    this.fx.burst(m.pos.clone().setY(m.pos.y + m.h * 0.5), '#ffd76b', 20, 2, 0.6, 0.3);
    if (Math.random() * 100 < chance) {
      m.dead = true; m.hp = 0; if (!p.pets.includes(m.id)) p.pets.push(m.id); this.setPet(m.id);
      Ev.emit('pet', m.id);
      UI.log(`💕 ${m.def.n} agora é seu mascote! Bônus: ${PETS[m.id].d}.`, 'rare'); UI.banner('Novo mascote!', m.def.n); Audio.fx('levelup');
      this.respawnQ.push({ id: m.id, t: rand(9, 16) });
    } else { UI.log(`${m.def.n} recusou o petisco... (${Math.round(chance)}% de chance; enfraqueça-o antes)`, 'warn'); Audio.fx('fail'); m.state = 'chase'; }
  },
  setPet(id) {
    const p = this.p; if (this.petEnt) { this.petEnt.dispose(); this.petEnt = null; }
    p.pet = id && PETS[id] ? id : null;
    if (p.pet && this.map) { const h = this.hero.pos; this.petEnt = makeMob(this.scene, p.pet, h.x + 1, h.z + 1, { pet: true }); this.petEnt.update(0, this.map, this.now); }
    this.recalc();
  },
  canEquip(e) {
    const p = this.p, it = ITEMS[e.id];
    if (it.lv > p.baseLv) return `Requer nível de base ${it.lv}.`;
    if (it.type === 'weapon' && !CLASSES[p.cls].weapons.includes(it.wtype)) return `${CLASSES[p.cls].n} não pode usar ${WEAPON_NAMES[it.wtype]}.`;
    if (it.type === 'shield' && CLASSES[p.cls].tier === 2 && ['arquimago', 'atiradorElite', 'sombra'].includes(p.cls)) return `${CLASSES[p.cls].n} não usa escudos.`;
    return null;
  },
  equip(e) {
    const p = this.p, it = ITEMS[e.id]; const why = this.canEquip(e);
    if (why) { UI.log(why, 'warn'); return; }
    let slot = it.type;
    if (slot === 'acc') slot = !p.equip.acc1 ? 'acc1' : !p.equip.acc2 ? 'acc2' : 'acc1';
    if (slot === 'weapon' && TWO_HANDED.includes(it.wtype) && p.equip.shield) { this.unequip('shield', true); UI.log('Arma de duas mãos: escudo removido.', 'sys'); }
    if (slot === 'shield' && p.equip.weapon && TWO_HANDED.includes(ITEMS[p.equip.weapon.id].wtype)) { UI.log('Sua arma usa as duas mãos. Não dá para usar escudo junto.', 'warn'); return; }
    const old = p.equip[slot];
    removeInv(p, e); if (old) p.inv.push(old);
    p.equip[slot] = e; this.recalc(); Audio.fx('click'); UI.log(`Equipou ${itemName(e)}.`, 'sys');
  },
  unequip(slot, quiet) {
    const p = this.p, e = p.equip[slot]; if (!e) return;
    p.equip[slot] = null; p.inv.push(e); this.recalc(); if (!quiet) Audio.fx('click');
  },
  buyPrice(id) { return Math.max(1, Math.round(ITEMS[id].price * (1 - this.D.discount / 100))); },
  sellPrice(e) {
    const it = ITEMS[e.id]; let v;
    if (it.type === 'etc' || it.type === 'ore') v = e.id.startsWith('loot_') || it.type === 'ore' ? it.price : Math.floor(it.price / 2);
    else if (!it.price) v = it.lv ? it.lv * 150 : 10; else v = Math.floor(it.price / 2);
    return Math.floor(v * (1 + this.D.sellPct / 100));
  },
  socket(ess, target) {
    const p = this.p, it = ITEMS[target.id], card = ITEMS[ess.id];
    if (slotFor(it) !== card.slot) return false;
    if ((target.ess || []).length >= (it.slots || 0)) return false;
    target.ess.push(ess.id); removeInv(p, ess, 1); this.recalc(); Audio.fx('buff');
    UI.log(`Você encaixou ${card.n} em ${itemName(target)}.`, 'rare');
    return true;
  },
  refineInfo(e) {
    const it = ITEMS[e.id], t = it.tier || 0;
    const cost = Math.round((e.ref + 1) * (150 + Math.pow(t + 1, 2.2) * 120));
    const chance = [100, 100, 100, 100, 80, 60, 45, 30, 20, 10][e.ref] || 0;
    return { cost, chance, max: e.ref >= 10, ore: 'oridecon' };
  },
  refine(e) {
    const p = this.p, info = this.refineInfo(e);
    if (info.max) return { msg: 'Esse item já está no refino máximo.' };
    if (p.zeny < info.cost) return { msg: 'Zeny insuficiente.' };
    if (!takeItem(p, info.ore, 1)) return { msg: 'Você precisa de 1 Pedra de Refino (vendida na loja ou dropada por monstros).' };
    p.zeny -= info.cost;
    if (Math.random() * 100 < info.chance) { e.ref++; this.recalc(); p.cnt.maxRef = Math.max(p.cnt.maxRef || 0, e.ref); Ev.emit('refine', e); Audio.fx('levelup'); this.fx.levelUp(this.hero.pos, '#9be6ff'); return { ok: true, msg: `Sucesso! Agora é ${itemName(e)}.` }; }
    Audio.fx('fail');
    const prot = p.inv.find((x) => x.id === 'pergaminhoProtecao');
    if (prot) { removeInv(p, prot, 1); e.ref = Math.max(0, e.ref - 1); this.recalc(); return { ok: false, msg: `Falhou... O Pergaminho de Proteção salvou o item (agora ${itemName(e)}).` }; }
    for (const s in p.equip) if (p.equip[s] === e) p.equip[s] = null;
    removeInv(p, e); this.recalc();
    return { ok: false, broke: true, msg: `Falhou! ${ITEMS[e.id].n} quebrou...` };
  },
  forge(rec) {
    const p = this.p;
    if (p.zeny < rec.zeny) return { msg: 'Zeny insuficiente.' };
    for (const [id, q] of rec.need) if (countItem(p, id) < q) return { msg: `Faltam materiais: ${ITEMS[id].n} (${countItem(p, id)}/${q}).` };
    for (const [id, q] of rec.need) takeItem(p, id, q);
    p.zeny -= rec.zeny;
    const e = addItem(p, rec.id, 1);
    if (Math.random() < 0.15 + this.D.sor * 0.002) { e.ref = 1 + Math.floor(Math.random() * 3); }
    Audio.fx('levelup'); this.fx.levelUp(this.hero.pos, '#ffb43b'); UI.dirty = true; p.cnt.forges = (p.cnt.forges || 0) + 1; Ev.emit('forge', e);
    return { ok: true, msg: `Você forjou ${itemName(e)}!${e.ref ? ' Saiu já refinado!' : ''}` };
  },
  canAdvance(to) {
    const p = this.p, cur = CLASSES[p.cls];
    if (!cur.next.includes(to)) return 'Essa classe não é o próximo passo da sua linhagem.';
    const need = cur.tier === 0 ? 10 : 40;
    if (p.jobLv < need) return `Requer nível de classe ${need} como ${cur.n}.`;
    if (cur.tier === 1 && p.baseLv < 45) return 'Requer nível de base 45.';
    return null;
  },
  changeClass(cls) {
    const p = this.p; if (this.canAdvance(cls)) return;
    const tier = CLASSES[cls].tier;
    p.cls = cls; p.jobLv = 1; p.jexp = 0;
    if (tier === 2) p.skillPts += 2;
    const w = p.equip.weapon; if (w && !CLASSES[cls].weapons.includes(ITEMS[w.id].wtype)) this.unequip('weapon');
    if (p.equip.shield && this.canEquip(p.equip.shield)) this.unequip('shield');
    const gift = tier === 1 ? { guardiao: 'w_espada_1', arcanista: 'w_cajado_1', patrulheiro: 'w_arco_1', clerigo: 'w_maca_1', ladino: 'w_adaga_1', mercador: 'w_machado_1' }[cls]
      : { cavaleiroRunico: 'w_lanca_4', arquimago: 'w_cajado_4', atiradorElite: 'w_arco_4', sumoSacerdote: 'w_maca_4', sombra: 'w_katar_4', artifice: 'w_machado_4', paladino: 'w_espada_4', necromante: 'w_livro_4', domador: 'w_arco_4', monge: 'w_soqueira_4', trovador: 'w_instrumento_4', alquimista: 'w_machado_4' }[cls];
    const g = addItem(p, gift, 1); if (!this.canEquip(g)) this.equip(g);
    addItem(p, tier === 1 ? 'pocaoLaranja' : 'pocaoBranca', 10);
    if (tier === 2) addItem(p, 'oridecon', 5);
    this.recalc(); p.hp = this.D.maxHp; p.sp = this.D.maxSp;
    this.fx.levelUp(this.hero.pos, CLASSES[cls].color); Audio.fx('levelup');
    UI.log(`🎉 Você agora é ${CLASSES[cls].n}! Recebeu ${ITEMS[gift].n}.`, 'lvl'); UI.banner(CLASSES[cls].n, tier === 2 ? 'Classe avançada desbloqueada!' : 'Uma nova jornada começa!');
    this.save();
  },
  // talentos: um a cada 10 níveis de base
  pendingTalent() { const p = this.p; const i = TALENT_TIERS.findIndex(([lv]) => p.baseLv >= lv && !TALENT_TIERS.find((t) => t[0] === lv)[1].some((k) => p.talents.includes(k))); return i >= 0 ? TALENT_TIERS[i] : null; },
  pickTalent(id) {
    const t = this.pendingTalent(); if (!t || !t[1].includes(id)) return;
    this.p.talents.push(id); this.recalc(); this.fx.levelUp(this.hero.pos, '#ffd36b'); Audio.fx('levelup');
    UI.log(`🌟 Talento aprendido: ${TALENTS[id].n} — ${TALENTS[id].d}`, 'lvl'); Ev.emit('talent', id); this.save();
  },
  learnSkill(id) {
    const p = this.p, sk = SKILLS[id];
    const lv = p.skills[id] || 0;
    if (p.skillPts <= 0 || lv >= sk.max) return;
    if (!lineSkills(p.cls).includes(id)) return;
    if (sk.req && CLASSES[p.cls].skills.includes(id) && p.jobLv < sk.req) { UI.log(`${sk.n} requer nível de classe ${sk.req}.`, 'warn'); return; }
    p.skills[id] = lv + 1; p.skillPts--;
    if (lv === 0 && sk.type !== 'passive') { const i = p.hotbar.findIndex((s) => !s); if (i >= 0) p.hotbar[i] = { kind: 'skill', id }; }
    this.recalc(); Audio.fx('click'); Ev.emit('skill', id);
  },
  addStat(s) {
    const p = this.p; const c = statCost(p.st[s]);
    if (p.statPts < c || p.st[s] >= 99) return;
    p.st[s]++; p.statPts -= c; this.recalc(); Audio.fx('click'); Ev.emit('stat', s);
  },
  // ---------------- loop ----------------
  update(dt) {
    const p = this.p; this.now += dt; p.playTime += dt;
    const D = this.D, h = this.hero, map = this.map;
    if (this.timers.length) { const due = this.timers.filter((x) => x.t <= this.now); if (due.length) { this.timers = this.timers.filter((x) => x.t > this.now); for (const x of due) { x.fn(); if (this.map !== map) return; } } }
    // buffs
    if (this.buffs.some((b) => b.until <= this.now)) { const gone = this.buffs.filter((b) => b.until <= this.now); this.buffs = this.buffs.filter((b) => b.until > this.now); gone.forEach((b) => UI.log(`${b.n} acabou.`, 'sys')); this.recalc(); }
    // efeitos de status no jogador
    if (Object.keys(this.pstatus).length) {
      let changed = false;
      for (const st in this.pstatus) { if (this.pstatus[st] <= this.now) { delete this.pstatus[st]; changed = true; } }
      if (changed) this.recalc();
      this.dotT = (this.dotT || 0) + dt;
      if (this.dotT >= 1) { this.dotT = 0; for (const st of ['veneno', 'queimadura']) if (this.pstatus[st] && !p.dead) { const v = Math.max(1, Math.round(D.maxHp * STATUS[st].dot)); p.hp = Math.max(1, p.hp - v); UI.float(h.pos.clone().setY(h.pos.y + 2), fmt(v), 'dot'); UI.dirty = true; } }
    }
    const stunned = this.isStunned();
    h.mat.opacity = this.hidden() ? 0.5 : 1;
    // regeneração
    this.regenT += dt;
    if (this.regenT >= 3 && !p.dead) { this.regenT = 0; const m = (h.sitting ? 2 : 1) * (this.pstatus.veneno ? 0 : 1); const fight = this.now - (this.lastHurt || -99) < 5 ? 0.5 : 1; p.hp = Math.min(D.maxHp, p.hp + Math.round(D.hpRegen * m * fight)); p.sp = Math.min(D.maxSp, p.sp + Math.round(D.spRegen * m)); UI.dirty = true; }
    // joystick virtual / WASD / controle
    Pad.poll(dt); TouchUI.drive(this);
    Ev.emit('tick', dt);
    // segurar botão = andar contínuo
    if (this.mouse.down && !this.targeting && !p.dead && !this.casting && (!this.action || this.action.type === 'move')) {
      this.mouse.holdT = (this.mouse.holdT || 0) + dt;
      if (this.mouse.holdT > 0.25) { this.mouse.holdT = 0.05; const gp = this.groundPoint(); if (gp) this.walkTo(gp.x, gp.z); }
    }
    // conjuração
    if (this.casting) {
      this.casting.t += dt; UI.castBar(SKILLS[this.casting.a.id].n, this.casting.t / this.casting.total);
      if (this.casting.t >= this.casting.total) this.execSkill(this.casting.a);
    }
    // ações
    const a = this.action;
    if (a && !p.dead && !this.casting && !stunned) {
      if (a.type === 'attack') {
        const t = a.target;
        if (t.dead) this.action = null;
        else {
          const dd = Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z);
          if (dd <= D.range + t.w * 0.15) {
            this.path = null; h.face(t.pos.x - h.pos.x, t.pos.z - h.pos.z, this.yaw);
            if (this.atkCd <= 0) { this.atkCd = 1 / D.aspd; this.basicAttack(t); }
          } else { a.repath = (a.repath || 0) - dt; if (a.repath <= 0 || !this.path) { a.repath = 0.3; if (!this.walkTo(t.pos.x, t.pos.z)) { a.fail = (a.fail || 0) + 1; if (a.fail > 3) { this.action = null; UI.log('Não há caminho até esse alvo.', 'warn'); } } else a.fail = 0; } }
        }
      } else if (a.type === 'skill') {
        const sk = SKILLS[a.id]; const tp = a.target ? a.target.pos : a.point;
        if (a.target && a.target.dead) this.action = null;
        else if (!tp || sk.type === 'heal' || sk.type === 'buff' || sk.type === 'aoeSelf') { this.action = null; this.beginCast(a); }
        else {
          const dd = Math.hypot(tp.x - h.pos.x, tp.z - h.pos.z);
          if (dd <= this.skillRange(sk) + (a.target ? a.target.w * 0.15 : 0)) {
            this.action = a.target && !['aoeTarget'].includes(sk.type) ? { type: 'attack', target: a.target } : null;
            this.beginCast(a);
          } else { a.repath = (a.repath || 0) - dt; if (a.repath <= 0 || !this.path) { a.repath = 0.3; this.walkTo(tp.x, tp.z); } }
        }
      } else if (a.type === 'npc') {
        const n = a.npc; if (Math.hypot(n.x - h.pos.x, n.z - h.pos.z) < 2.4) { this.path = null; this.action = null; h.face(n.x - h.pos.x, n.z - h.pos.z, this.yaw); UI.openNpc(n); }
      } else if (a.type === 'pick') {
        const d = a.drop; if (!this.drops.includes(d)) this.action = null; else if (Math.hypot(d.pos.x - h.pos.x, d.pos.z - h.pos.z) < 1.2) { this.pickup(d); this.action = null; }
      }
    }
    this.atkCd -= dt;
    // movimento
    h.moving = false;
    if (this.path && this.path.length && !p.dead && !this.casting && !stunned) {
      const [tx, tz] = this.path[0]; const dx = tx - h.pos.x, dz = tz - h.pos.z, dd = Math.hypot(dx, dz);
      const step = D.moveSpd * dt * (this.moveScale || 1);
      if (dd <= step) { h.pos.x = tx; h.pos.z = tz; this.path.shift(); if (!this.path.length) this.path = null; }
      else { h.pos.x += dx / dd * step; h.pos.z += dz / dd * step; }
      h.face(dx, dz, this.yaw); h.moving = true;
    }
    p.x = h.pos.x; p.z = h.pos.z;
    h.update(dt, map);
    // coleta automática
    for (const d of this.drops) { if (d.t > 0.6 && p.opts.autoLoot && Math.hypot(d.pos.x - h.pos.x, d.pos.z - h.pos.z) < 1.1) { this.pickup(d); break; } }
    for (let i = this.drops.length - 1; i >= 0; i--) { const d = this.drops[i]; d.update(dt, map); if (d.life <= 0) { d.dispose(); this.drops.splice(i, 1); } }
    // portais
    this.portalLock -= dt;
    if (this.portalLock <= 0 && !p.dead) for (const pt of map.portals) if (Math.hypot(pt.x + 0.5 - h.pos.x, pt.z + 0.5 - h.pos.z) < 1.0) { Audio.fx('portal'); const from = map.id; this.loadMap(pt.to, null, from); return; }
    // monstros
    this.updateMobs(dt);
    // mascote
    if (this.petEnt) { const pe = this.petEnt, dx = h.pos.x - pe.pos.x, dz = h.pos.z - pe.pos.z, dd = Math.hypot(dx, dz); pe.moving = false; if (dd > 14) { pe.pos.x = h.pos.x - 1; pe.pos.z = h.pos.z - 1; } else if (dd > 2.2) { const st = Math.min(dd - 2, D.moveSpd * 1.05 * dt); pe.pos.x += dx / dd * st; pe.pos.z += dz / dd * st; pe.left = dx > 0; pe.moving = true; } pe.update(dt, map, this.now); }
    // NPCs
    for (const n of this.npcs) { const dx = h.pos.x - n.x, dz = h.pos.z - n.z; if (Math.hypot(dx, dz) < 6) n.ent.face(dx, dz, this.yaw); else if (n.ent.is3d) n.ent.tyaw = this.yaw; else n.ent.view = 'front'; n.ent.update(dt, map); }
    // efeitos
    this.fx.update(dt);
    map.update(this.now, dt, h.pos);
    this.updateCamera(dt);
    // mira
    if (this.targeting && !this.targeting.unit) { const gp = this.groundPoint(); if (gp) { this.aim.visible = true; this.aim.position.set(gp.x, gp.y + 0.1, gp.z); this.aim.scale.setScalar(this.targeting.radius); } }
    else this.aim.visible = false;
    // hover
    this.hoverT = (this.hoverT || 0) - dt;
    if (this.hoverT <= 0) { this.hoverT = 0.08; this.hover = this.pickEntity(); UI.setCursor(this.targeting ? 'target' : this.hover ? this.hover.kind : null); }
    // autosave
    this.saveT += dt; if (this.saveT > 20) { this.saveT = 0; this.save(); }
    UI.frame(dt);
  },
  basicAttack(t) {
    const h = this.hero, D = this.D;
    h.act(D.wtype === 'arco' ? 'shoot' : 'attack'); this.unhide();
    if (isRangedW(D.wtype)) {
      const gun = D.wtype === 'pistola'; Audio.fx(gun ? 'shot' : 'arrow');
      this.fx.projectile(new THREE.Vector3(h.pos.x, h.pos.y + 1.1, h.pos.z), t, D.welem !== 'neutro' ? ELEM[D.welem].c : gun ? '#ffe08a' : '#ffffff', gun ? 'bullet' : 'arrow', gun ? 34 : 22, () => { if (!t.dead) { const r = physDamage(D, t, 1); this.hitMob(t, r, null, 0); if (!r.miss) Audio.fx(r.crit ? 'crit' : 'hit'); } });
    } else {
      Audio.fx('swing');
      const dbl = D.double && ['adaga', 'espada', 'katar', 'punho'].includes(D.wtype) && Math.random() * 100 < D.double;
      const katar = D.wtype === 'katar';
      this.after(0.12, () => {
        if (t.dead || !this.map) return; const r = physDamage(D, t, dbl ? 2 : 1, null, { critBonus: katar ? D.crit : 0 }); this.hitMob(t, r, null, 0);
        if (dbl && !r.miss) UI.float(t.sprite.position.clone().setY(t.sprite.position.y + t.h * 1.1), 'Golpe Duplo!', 'status');
        if (!r.miss) { Audio.fx(r.crit ? 'crit' : 'hit'); this.fx.burst(t.sprite.position.clone().setY(t.sprite.position.y + t.h * 0.45), r.crit ? '#ffd76b' : D.welem !== 'neutro' ? ELEM[D.welem].c : '#ffffff', r.crit ? 14 : 7, 2.5, 0.35, 0.25, 1); }
      });
    }
  },
  pickup(d) {
    const p = this.p; addItem(p, d.id, d.qty); d.dispose(); this.drops.splice(this.drops.indexOf(d), 1);
    Audio.fx('pickup'); UI.log(`Você pegou ${ITEMS[d.id].n}.`, ITEMS[d.id].type === 'essence' ? 'rare' : 'loot'); UI.dirty = true;
  },
  updateMobs(dt) {
    const p = this.p, h = this.hero, map = this.map, now = this.now, town = map.def.town, hidden = this.hidden();
    for (let i = this.respawnQ.length - 1; i >= 0; i--) {
      const r = this.respawnQ[i]; r.t -= dt;
      if (r.t <= 0) {
        this.respawnQ.splice(i, 1);
        const s = map.randomSpawn(h.pos, r.boss ? 14 : 9); const m = this.spawnMob(r.id, s.x, s.z, !r.boss);
        if (r.boss) { UI.log(`⚠️ ${m.def.n} apareceu em ${map.def.n}!`, 'boss'); UI.banner(m.def.n, 'Um chefe apareceu!'); Audio.fx('boss'); }
      }
    }
    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      m.update(dt, map, now);
      if (m.dead) { if (m.deadT > 1) { m.dispose(); this.mobs.splice(i, 1); } continue; }
      m.moving = false;
      if (m.dot) { if (now > m.dot.until) m.dot = null; else { m.dot.tick -= dt; if (m.dot.tick <= 0) { m.dot.tick = 1; this.dealDamage(m, { dmg: Math.round(m.dot.dps), dot: true }, true); if (m.dead) continue; } } }
      if (now < m.stunUntil) continue;
      const d = m.def; const dx = h.pos.x - m.pos.x, dz = h.pos.z - m.pos.z, dist = Math.hypot(dx, dz);
      const spd = d.spd * (now < m.slowUntil ? 0.5 : 1) * (m.enraged ? 1.25 : 1);
      if (m.state === 'idle') {
        if (d.aggro && !p.dead && !town && dist < (d.boss ? 9 : 6) && (!hidden || d.boss)) { m.state = 'chase'; continue; }
        if (dist > 45) continue;
        m.wanderT -= dt;
        if (m.wanderT <= 0) { m.wanderT = rand(2.5, 6); const a = rand(0, TAU), r = rand(1, 4); const tx = m.home.x + Math.cos(a) * r, tz = m.home.z + Math.sin(a) * r; if (!map.blocked(tx, tz) && map.lineFree(m.pos.x, m.pos.z, tx, tz)) m.dest = { x: tx, z: tz }; }
        if (m.dest) { this.moveMob(m, m.dest.x, m.dest.z, spd * 0.6, dt); if (Math.hypot(m.dest.x - m.pos.x, m.dest.z - m.pos.z) < 0.1) m.dest = null; }
      } else if (m.state === 'chase') {
        if (p.dead || dist > 18 || (hidden && !d.boss)) { m.state = 'idle'; m.home = { x: m.pos.x, z: m.pos.z }; m.path = null; continue; }
        const reach = d.range + 0.3;
        if (dist <= reach) {
          m.left = dx > 0; m.dir = Math.atan2(dx, dz); m.atkCd -= dt;
          if (m.atkCd <= 0) {
            m.atkCd = d.aspd * (m.enraged ? 0.7 : 1); m.atkAnim = 0.2;
            if (d.caster && dist > 2) {
              const col = d.caster === 'neutro' ? '#ffffff' : ELEM[d.caster].c;
              this.fx.projectile(new THREE.Vector3(m.pos.x, m.pos.y + m.h * 0.6, m.pos.z), h, col, d.sprite.bow ? 'arrow' : 'orb', d.sprite.bow ? 18 : 10, () => { if (!m.dead) this.hurtPlayer(m, true); });
            } else this.after((150) / 1000, () => { if (!m.dead && !p.dead && Math.hypot(h.pos.x - m.pos.x, h.pos.z - m.pos.z) <= reach + 0.8) this.hurtPlayer(m, false); });
          }
        } else { m.atkCd = Math.max(m.atkCd, 0.25); this.chaseMove(m, spd, dt); }
        // habilidade especial de chefe
        if (d.boss) {
          m.skillCd -= dt;
          if (m.skillCd <= 0 && dist < 12) {
            m.skillCd = m.enraged ? rand(4, 6) : rand(6, 9);
            const pt = new THREE.Vector3(h.pos.x, h.pos.y, h.pos.z); const R = d.breath ? 3.4 : 2.8;
            UI.log(`${d.n} prepara um ataque poderoso! Saia da área vermelha!`, 'boss');
            this.fx.telegraph(pt, R, 1.4, () => {
              if (m.dead || !this.map) return;
              const col = d.caster && d.caster !== 'neutro' ? ELEM[d.caster].c : ELEM[d.elem].c;
              this.fx.burst({ x: pt.x, y: pt.y + 0.3, z: pt.z }, col, 34, 5, 0.8, 0.4, 3); this.fx.ring(pt, col, 0.3, R, 0.5, 0.1, 0.3); Audio.fx('boom');
              if (!p.dead && Math.hypot(h.pos.x - pt.x, h.pos.z - pt.z) <= R) { const r = mobDamage(m, this.D, true); this.applyPlayerDamage(Math.round(r.dmg * 1.9)); const es = ELEM_STATUS[r.elem]; if (es && !p.dead) this.playerStatus(es[0], es[1] * 3); }
            });
          }
        }
      }
    }
  },
  moveMob(m, tx, tz, spd, dt) {
    const dx = tx - m.pos.x, dz = tz - m.pos.z, dd = Math.hypot(dx, dz); if (dd < 0.01) return;
    const step = Math.min(dd, spd * dt); const nx = m.pos.x + dx / dd * step, nz = m.pos.z + dz / dd * step;
    if (!this.map.blocked(nx, nz) || m.def.fly) { m.pos.x = nx; m.pos.z = nz; }
    else if (!this.map.blocked(nx, m.pos.z)) m.pos.x = nx; else if (!this.map.blocked(m.pos.x, nz)) m.pos.z = nz;
    m.left = dx > 0; m.moving = true; m.dir = Math.atan2(dx, dz);
  },
  chaseMove(m, spd, dt) {
    const h = this.hero.pos, map = this.map;
    if (map.lineFree(m.pos.x, m.pos.z, h.x, h.z)) { m.path = null; this.moveMob(m, h.x, h.z, spd, dt); return; }
    m.pathT -= dt;
    if (!m.path || m.pathT <= 0) { m.pathT = 0.7; m.path = map.findPath(m.pos.x, m.pos.z, h.x, h.z, 1500); }
    if (m.path && m.path.length) { const [tx, tz] = m.path[0]; this.moveMob(m, tx, tz, spd, dt); if (Math.hypot(tx - m.pos.x, tz - m.pos.z) < 0.15) m.path.shift(); }
  },
  updateCamera(dt) {
    const h = this.hero.pos; const ty = h.y + 0.9;
    if (!this.camT) this.camT = new THREE.Vector3(h.x, ty, h.z);
    const k = dt >= 1 ? 1 : 1 - Math.pow(0.0005, dt);
    this.camT.x = lerp(this.camT.x, h.x, k); this.camT.y = lerp(this.camT.y, ty, k); this.camT.z = lerp(this.camT.z, h.z, k);
    const cd = this.dist;
    this.camera.position.set(this.camT.x + Math.sin(this.yaw) * Math.cos(this.pitch) * cd, this.camT.y + Math.sin(this.pitch) * cd, this.camT.z + Math.cos(this.yaw) * Math.cos(this.pitch) * cd);
    this.camera.lookAt(this.camT);
    this.sun.position.set(this.camT.x + 14, this.camT.y + 30, this.camT.z + 10); this.sun.target.position.copy(this.camT);
    this.plight.position.set(h.x, h.y + 2.2, h.z);
  },
  // ---------------- salvar ----------------
  save() {
    if (!this.p) return;
    try { const p = this.p; const copy = Object.assign({}, p, { dead: false, hp: Math.max(1, p.hp) }); if (p.dead || !MAPS[p.map] || MAPS[p.map].endless) { copy.map = p.save || 'vila'; copy.x = 32; copy.z = 38; } this.lastRaw=JSON.stringify(copy);localStorage.setItem(SAVE_KEY,this.lastRaw);$('#savedot').textContent='Salvo';UI.saved(); return true; } catch (e) { UI.log('Falha ao salvar. Exporte seu progresso em Opções.','warn');return false }
  },
  loadSave() { try { const s = localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY); if (!s) return null; const p = JSON.parse(s); return p && p.name && p.st ? validate(p) : null; } catch (e) { console.warn(e); return null; } },
};
