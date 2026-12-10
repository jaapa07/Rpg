// ===== Mais variedade no cenário: modelos do KayKit Forest Nature Pack (Kay Lousberg, CC0) =====
// Convertidos por tools/blender/kaykit.py para o formato do jogo e recoloridos pela paleta de cada região.
// Aqui eles entram misturados com as árvores, arbustos e pedras originais.
WIND_KIND.tree.names.push('kk_tree1a', 'kk_tree1b', 'kk_tree2a', 'kk_tree2b', 'kk_tree2c', 'kk_tree3a', 'kk_tree3b', 'kk_tree4a', 'kk_tree4b', 'kk_bare1a', 'kk_bare1b', 'kk_bare2a', 'kk_bare2b');
WIND_KIND.shrub.names.push('kk_bush1', 'kk_bush2', 'kk_bush3', 'kk_bush4', 'kk_bush5');
{
  const KK = {
    round: ['kk_tree1a', 'kk_tree1b', 'kk_tree1a', 'kk_tree2a'],
    tall: ['kk_tree2b', 'kk_tree2c', 'kk_tree2a', 'kk_tree1b'],
    acacia: ['kk_tree3a', 'kk_tree3b'],
    pine: ['kk_tree4a', 'kk_tree4b'],
    dead: ['kk_bare1a', 'kk_bare1b', 'kk_bare2a', 'kk_bare2b'],
    bush: ['kk_bush1', 'kk_bush2', 'kk_bush3', 'kk_bush4', 'kk_bush5'],
    rock: ['kk_rock1', 'kk_rock2', 'kk_rock3', 'kk_rock4', 'kk_rock5', 'kk_rock6'],
  };
  const ACACIA = new Set(['savana', 'dourado', 'oasis', 'canion', 'estepe']);
  const SNOWY = new Set(['tundra', 'pico', 'geleira']);
  const pickK = (list, o, salt) => list[Math.floor(frac(o.c * 13.7 + o.x * 0.31 + o.z * 0.17 + salt) * list.length)];
  const roll = (o, salt) => frac(o.c * 7.31 + o.x * 0.071 + o.z * 0.113 + salt);
  const leafCol = (o, pal) => { const l = pal[Math.floor(o.c * pal.length)]; return { leaf: l, leaf2: shade(l, 0.14), leaf3: shade(l, -0.12), wood: '#8a5a32', wood2: '#5a3a22' }; };
  const P = PROP3D;
  const wrap = (kind, fn) => { const orig = P[kind]; P[kind] = function (B, o, y, s, ry, d, map) { const r = fn(B, o, y, s, ry, d, map); return r === undefined ? orig.apply(this, arguments) : r; }; };
  const add = (B, name, col, o, y, s, ry) => (M3D.has(name) ? propAdd(B, name, col, o.x, y, o.z, s, ry) : undefined) || undefined;
  wrap('round', (B, o, y, s, ry, d) => {
    const b = d.biome || '', pal = d.leaf || ['#5ab84a', '#6cc85a', '#4aa84a', '#7ad06a'];
    if (ACACIA.has(b) && roll(o, 1) < 0.55) return add(B, pickK(KK.acacia, o, 1), leafCol(o, pal), o, y - 0.05, s, ry);
    if (roll(o, 2) < 0.38) return add(B, pickK(KK.round, o, 2), leafCol(o, pal), o, y - 0.05, s, ry);
  });
  wrap('tall', (B, o, y, s, ry, d) => {
    const pal = d.leaf2 || d.leaf || ['#2f7a3a', '#3a8a42', '#28683a'];
    if (roll(o, 3) < 0.38) return add(B, pickK(KK.tall, o, 3), leafCol(o, pal), o, y - 0.05, s, ry);
  });
  wrap('pine', (B, o, y, s, ry, d) => {
    if (SNOWY.has(d.biome) ? roll(o, 4) < 0.2 : roll(o, 4) < 0.4) return add(B, pickK(KK.pine, o, 4), leafCol(o, d.pineC || ['#2f7a4a', '#3a8a52', '#28684a']), o, y - 0.05, s * 0.95, ry);
  });
  wrap('deadtree', (B, o, y, s, ry, d) => {
    if (roll(o, 5) < 0.5) { const w = d.deadC || '#3a2a3a'; return add(B, pickK(KK.dead, o, 5), { wood: w, wood2: shade(w, -0.15) }, o, y - 0.05, s, ry); }
  });
  wrap('bush', (B, o, y, s, ry, d) => {
    if (roll(o, 6) < 0.45) return add(B, pickK(KK.bush, o, 6), leafCol(o, d.leaf || ['#5ab84a', '#6cc85a']), o, y - 0.03, s, ry);
  });
  wrap('rock', (B, o, y, s, ry, d) => {
    if (roll(o, 7) < 0.5) { const rc = d.rockC || (d.cave ? '#6a6a8a' : '#9a9a9a'); return add(B, pickK(KK.rock, o, 7), { rock: shade(rc, 0.08), rock2: shade(rc, -0.06) }, o, y - 0.05, s * 0.85, ry); }
  });
}
