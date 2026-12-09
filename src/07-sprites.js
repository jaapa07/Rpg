// ===== Arte procedural: sprites chibi de heróis, NPCs, monstros e ícones =====
const OUT = '#2a1e2e';
function P(ctx) { ctx.beginPath(); return ctx; }
function fillStroke(ctx, fill, stroke = OUT, lw = 2.4) {
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function grad(ctx, x, y, r, c) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, shade(c, 0.45)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.3));
  return g;
}
function circ(ctx, x, y, r, fill, stroke = OUT, lw) { P(ctx).arc(x, y, r, 0, TAU); fillStroke(ctx, fill, stroke, lw); }
function ell(ctx, x, y, rx, ry, fill, stroke = OUT, lw, rot = 0) { P(ctx).ellipse(x, y, rx, ry, rot, 0, TAU); fillStroke(ctx, fill, stroke, lw); }
function rrect(ctx, x, y, w, h, r, fill, stroke = OUT, lw) {
  P(ctx); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); fillStroke(ctx, fill, stroke, lw);
}
function poly(ctx, pts, fill, stroke = OUT, lw) {
  P(ctx); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); fillStroke(ctx, fill, stroke, lw);
}
function line(ctx, x1, y1, x2, y2, c = OUT, lw = 2.4) { P(ctx); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }
function eyes(ctx, x, y, gap, s, iris = '#2a1e2e', angry = false) {
  for (const dx of [-gap, gap]) {
    ell(ctx, x + dx, y, s * 0.8, s, iris, null);
    circ(ctx, x + dx - s * 0.25, y - s * 0.35, s * 0.32, '#fff', null);
    circ(ctx, x + dx + s * 0.2, y + s * 0.35, s * 0.15, 'rgba(255,255,255,.8)', null);
  }
  if (angry) { line(ctx, x - gap - s, y - s * 1.5, x - gap + s, y - s * 0.9, OUT, 2.2); line(ctx, x + gap + s, y - s * 1.5, x + gap - s, y - s * 0.9, OUT, 2.2); }
}
function blush(ctx, x, y, gap) { ell(ctx, x - gap, y, 4.5, 2.5, 'rgba(255,120,140,.45)', null); ell(ctx, x + gap, y, 4.5, 2.5, 'rgba(255,120,140,.45)', null); }
function smile(ctx, x, y, w = 4) { P(ctx).arc(x, y - 1, w, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); }
function glowEyes(ctx, x, y, gap, c) { for (const dx of [-gap, gap]) { ctx.shadowColor = c; ctx.shadowBlur = 8; ell(ctx, x + dx, y, 3.4, 2.4, c, null); ctx.shadowBlur = 0; } }

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------------- Chapéus ----------------
function drawHat(ctx, hat, hx, hy, r, back) {
  const s = r / 30;
  ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  switch (hat) {
    case 'bandana':
      P(ctx).ellipse(0, -10, 31, 12, 0, Math.PI, TAU); ctx.lineTo(31, -6); ctx.lineTo(-31, -6); fillStroke(ctx, '#d83a3a');
      for (let i = -20; i <= 20; i += 10) circ(ctx, i, -14, 1.8, '#fff', null);
      if (!back) { poly(ctx, [28, -8, 40, 2, 34, 6], '#d83a3a'); }
      break;
    case 'laco':
      poly(ctx, [0, -30, -22, -44, -24, -20], '#ff6fa8'); poly(ctx, [0, -30, 22, -44, 24, -20], '#ff6fa8'); circ(ctx, 0, -30, 6, '#ff9ac4');
      break;
    case 'palha':
      ell(ctx, 0, -18, 44, 10, '#f0d27a'); P(ctx).ellipse(0, -20, 24, 18, 0, Math.PI, TAU); fillStroke(ctx, '#f0d27a');
      P(ctx).rect(-24, -24, 48, 6); fillStroke(ctx, '#d84a3a', null);
      break;
    case 'bruxo':
      ell(ctx, 0, -18, 42, 10, '#5a3a9a'); poly(ctx, [-22, -22, 22, -22, 14, -50, 26, -74, 2, -52], '#5a3a9a');
      P(ctx).rect(-21, -27, 42, 6); fillStroke(ctx, '#ffd36b', null); circ(ctx, 0, -24, 3, '#ffd36b', null);
      break;
    case 'elmo':
      P(ctx).ellipse(0, -10, 33, 28, 0, Math.PI, TAU); ctx.lineTo(33, -4); ctx.lineTo(-33, -4); fillStroke(ctx, '#b8c4d0');
      P(ctx).rect(-3, -38, 6, 34); fillStroke(ctx, '#8a98a8', null);
      poly(ctx, [-6, -38, 6, -38, 0, -52], '#d83a3a');
      break;
    case 'flores':
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.32; const x = Math.cos(a) * 30, y = Math.sin(a) * 26 - 4; circ(ctx, x, y, 6, ['#ff8fb8', '#fff27a', '#ffffff', '#c59bff'][(i + 3) % 4]); circ(ctx, x, y, 2, '#ffb43b', null); }
      break;
    case 'raposa':
      poly(ctx, [-26, -16, -18, -48, -6, -24], '#ff8a3a'); poly(ctx, [26, -16, 18, -48, 6, -24], '#ff8a3a');
      poly(ctx, [-22, -20, -18, -40, -10, -24], '#fff0dc', null); poly(ctx, [22, -20, 18, -40, 10, -24], '#fff0dc', null);
      break;
    case 'coroa':
      poly(ctx, [-20, -20, -22, -42, -10, -30, 0, -46, 10, -30, 22, -42, 20, -20], '#ffd34a'); circ(ctx, 0, -28, 3.5, '#4fb0ff'); circ(ctx, -12, -26, 2.5, '#ff5a7a'); circ(ctx, 12, -26, 2.5, '#5ad67a');
      break;
    case 'pirata':
      P(ctx).moveTo(-40, -14); ctx.quadraticCurveTo(0, -60, 40, -14); ctx.quadraticCurveTo(0, -24, -40, -14); fillStroke(ctx, '#2a2a3a');
      if (!back) { circ(ctx, 0, -30, 5, '#f4f4f4', null); line(ctx, -5, -24, 5, -22, '#f4f4f4', 2); }
      P(ctx).moveTo(-36, -16); ctx.quadraticCurveTo(0, -26, 36, -16); ctx.strokeStyle = '#ffd34a'; ctx.lineWidth = 2.5; ctx.stroke();
      break;
    case 'gorro':
      P(ctx).ellipse(0, -10, 32, 26, 0, Math.PI, TAU); fillStroke(ctx, '#d84a5a'); rrect(ctx, -33, -14, 66, 10, 5, '#f4f4f4'); circ(ctx, 0, -38, 8, '#f4f4f4');
      break;
    case 'chifres':
      P(ctx).moveTo(-18, -22); ctx.quadraticCurveTo(-40, -30, -34, -56); ctx.quadraticCurveTo(-28, -36, -10, -28); fillStroke(ctx, '#3a2a4a');
      P(ctx).moveTo(18, -22); ctx.quadraticCurveTo(40, -30, 34, -56); ctx.quadraticCurveTo(28, -36, 10, -28); fillStroke(ctx, '#3a2a4a');
      break;
    case 'tiaraGelo':
      poly(ctx, [-18, -24, -14, -40, -6, -28, 0, -50, 6, -28, 14, -40, 18, -24], '#bff3ff'); circ(ctx, 0, -30, 3, '#4a7ad6', null);
      break;
    case 'capuz':
      P(ctx).arc(0, -4, 36, Math.PI * 0.92, Math.PI * 2.08); ctx.quadraticCurveTo(0, -20, -35, 4); fillStroke(ctx, '#6a5a4a');
      if (!back) { P(ctx).arc(0, -4, 30, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 2; ctx.stroke(); } else rrect(ctx, -26, -4, 52, 34, 14, '#6a5a4a');
      break;
    case 'gato':
      poly(ctx, [-28, -14, -24, -46, -6, -26], '#3a3a4a'); poly(ctx, [28, -14, 24, -46, 6, -26], '#3a3a4a');
      poly(ctx, [-24, -20, -22, -38, -12, -26], '#ff9ac4', null); poly(ctx, [24, -20, 22, -38, 12, -26], '#ff9ac4', null);
      break;
    case 'cogumelo':
      P(ctx).ellipse(0, -18, 40, 26, 0, Math.PI, TAU); ctx.lineTo(40, -14); ctx.quadraticCurveTo(0, -6, -40, -14); fillStroke(ctx, '#e0563f');
      for (const [x, y, r2] of [[-18, -30, 6], [8, -38, 5], [22, -24, 5], [-4, -24, 4]]) circ(ctx, x, y, r2, '#fff3dc', null);
      break;
    case 'boina':
      P(ctx).ellipse(4, -22, 34, 14, -0.15, 0, TAU); fillStroke(ctx, '#c83a4a'); rrect(ctx, -26, -16, 52, 6, 3, '#8a2a3a'); circ(ctx, 6, -36, 3, '#8a2a3a', null);
      break;
    case 'folhas':
      for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * 0.28; const x = Math.cos(a) * 30, y = Math.sin(a) * 26 - 6; ell(ctx, x, y, 8, 4, i % 2 ? '#5ab84a' : '#7ad06a', OUT, 1.6, a + Math.PI / 2); }
      break;
    case 'oculos':
      P(ctx).ellipse(0, -10, 32, 6, 0, Math.PI, TAU); ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 5; ctx.stroke();
      if (!back) { circ(ctx, -12, -18, 9, '#c8902a'); circ(ctx, 12, -18, 9, '#c8902a'); circ(ctx, -12, -18, 6, '#9be6ff', null); circ(ctx, 12, -18, 6, '#9be6ff', null); circ(ctx, -14, -20, 2, '#fff', null); circ(ctx, 10, -20, 2, '#fff', null); }
      break;
    case 'cartola':
      ell(ctx, 0, -20, 38, 8, '#2a2a3a'); rrect(ctx, -22, -64, 44, 46, 4, '#2a2a3a'); rrect(ctx, -22, -30, 44, 7, 2, '#c83a4a', null);
      break;
    case 'penacho':
      rrect(ctx, -30, -18, 60, 8, 4, '#c8a050'); P(ctx).moveTo(14, -16); ctx.bezierCurveTo(30, -50, 10, -70, 26, -86); ctx.bezierCurveTo(36, -60, 40, -36, 20, -14); fillStroke(ctx, '#f0e0c0');
      line(ctx, 16, -16, 26, -80, '#c8a07a', 1.5);
      break;
    case 'alado':
      for (const sd of [-1, 1]) { P(ctx).moveTo(sd * 26, -16); ctx.bezierCurveTo(sd * 44, -24, sd * 52, -44, sd * 46, -56); ctx.bezierCurveTo(sd * 40, -40, sd * 34, -36, sd * 22, -26); fillStroke(ctx, '#ffffff'); }
      P(ctx).ellipse(0, -10, 32, 26, 0, Math.PI, TAU); ctx.lineTo(32, -4); ctx.lineTo(-32, -4); fillStroke(ctx, '#d8dce8'); rrect(ctx, -32, -10, 64, 6, 2, '#ffd04a', null);
      break;
    case 'unicornio':
      poly(ctx, [-6, -26, 6, -26, 0, -66], '#fff0ff'); for (let i = 0; i < 4; i++) line(ctx, -5 + i * 1.2, -30 - i * 9, 5 - i * 1.2, -34 - i * 9, '#c8a8ff', 1.5);
      break;
    case 'caveira':
      if (!back) { P(ctx).arc(0, -2, 30, Math.PI, TAU); ctx.lineTo(30, 10); ctx.lineTo(-30, 10); fillStroke(ctx, '#f0ead8'); ell(ctx, -11, -2, 7, 8, '#1a1020', null); ell(ctx, 11, -2, 7, 8, '#1a1020', null); }
      else { P(ctx).arc(0, -2, 30, Math.PI, TAU); fillStroke(ctx, '#f0ead8'); }
      break;
    case 'aureola':
      ctx.save(); ctx.shadowColor = '#ffd04a'; ctx.shadowBlur = 10; P(ctx).ellipse(0, -46, 22, 6, 0, 0, TAU); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      break;
    case 'coroaSolar':
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.3; poly(ctx, [Math.cos(a - 0.1) * 26, Math.sin(a - 0.1) * 22 - 8, Math.cos(a) * 48, Math.sin(a) * 40 - 8, Math.cos(a + 0.1) * 26, Math.sin(a + 0.1) * 22 - 8], '#ffd04a', OUT, 1.6); }
      rrect(ctx, -26, -30, 52, 10, 4, '#ffb43b'); circ(ctx, 0, -25, 4, '#ff5a3a', null);
      break;
    case 'elmoDragao':
      P(ctx).ellipse(0, -10, 34, 28, 0, Math.PI, TAU); ctx.lineTo(34, -2); ctx.lineTo(-34, -2); fillStroke(ctx, '#c83a2a');
      for (const sd of [-1, 1]) { P(ctx).moveTo(sd * 20, -30); ctx.quadraticCurveTo(sd * 44, -40, sd * 40, -64); ctx.quadraticCurveTo(sd * 34, -46, sd * 12, -36); fillStroke(ctx, '#f0e0c0'); }
      if (!back) rrect(ctx, -26, -14, 52, 8, 3, '#ffb43b', null);
      break;
    case 'sakura':
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; ell(ctx, 22 + Math.cos(a) * 7, -22 + Math.sin(a) * 7, 6, 4.5, '#ffb3d0', OUT, 1.4, a); }
      circ(ctx, 22, -22, 3.5, '#ffd04a', null); ell(ctx, 10, -24, 5, 3.5, '#ffd0e4', OUT, 1.2, 0.5);
      break;
    case 'bardo':
      P(ctx).ellipse(0, -18, 36, 10, -0.08, 0, TAU); fillStroke(ctx, '#8a3a6a');
      P(ctx).ellipse(-2, -26, 24, 14, -0.08, Math.PI, TAU); ctx.closePath(); fillStroke(ctx, '#a84a8a');
      P(ctx).moveTo(10, -30); ctx.quadraticCurveTo(40, -64, 30, -78); ctx.quadraticCurveTo(26, -52, 4, -32); fillStroke(ctx, '#ffd04a', OUT, 1.6);
      break;
    case 'faixa':
      rrect(ctx, -31, -20, 62, 9, 3, '#e8e8f0'); if (!back) circ(ctx, 0, -16, 5, '#d83a3a'); else { poly(ctx, [-4, -16, -14, 6, -6, 4], '#e8e8f0'); poly(ctx, [4, -16, 12, 8, 4, 6], '#e8e8f0'); }
      break;
    case 'urso':
      for (const sd of [-1, 1]) { circ(ctx, sd * 22, -30, 11, '#8a5a3a'); if (!back) circ(ctx, sd * 22, -30, 6, '#d8a078', null); }
      break;
    case 'cervo':
      for (const sd of [-1, 1]) { line(ctx, sd * 14, -26, sd * 26, -58, '#8a6a4a', 4); line(ctx, sd * 20, -42, sd * 34, -48, '#8a6a4a', 3.5); line(ctx, sd * 24, -52, sd * 16, -64, '#8a6a4a', 3); }
      break;
    case 'kitsune':
      if (back) { rrect(ctx, -6, -24, 12, 6, 2, '#d83a3a'); break; }
      P(ctx).moveTo(-26, -30); ctx.lineTo(-12, -50); ctx.lineTo(-4, -32); fillStroke(ctx, '#ffffff'); P(ctx).moveTo(26, -30); ctx.lineTo(12, -50); ctx.lineTo(4, -32); fillStroke(ctx, '#ffffff');
      ell(ctx, 18, -20, 14, 16, '#ffffff', OUT, 2, 0.3); line(ctx, 10, -24, 18, -20, '#d83a3a', 2); line(ctx, 22, -18, 28, -24, '#d83a3a', 2); circ(ctx, 18, -8, 2, '#d83a3a', null);
      break;
    case 'capitao':
      P(ctx).moveTo(-40, -14); ctx.quadraticCurveTo(0, -4, 40, -14); ctx.quadraticCurveTo(30, -36, 0, -50); ctx.quadraticCurveTo(-30, -36, -40, -14); fillStroke(ctx, '#2a2a3a');
      line(ctx, -36, -16, 36, -16, '#ffd04a', 2.5); if (!back) { circ(ctx, 0, -30, 6, '#f0f0f0'); line(ctx, -4, -26, 4, -34, OUT, 1.5); line(ctx, 4, -26, -4, -34, OUT, 1.5); }
      P(ctx).moveTo(24, -32); ctx.quadraticCurveTo(46, -56, 52, -40); ctx.quadraticCurveTo(40, -44, 28, -28); fillStroke(ctx, '#d83a3a', OUT, 1.5);
      break;
    case 'estelar':
      ctx.save(); ctx.shadowColor = '#c8a8ff'; ctx.shadowBlur = 10;
      rrect(ctx, -26, -32, 52, 10, 4, '#6a4ad8');
      for (let i = -2; i <= 2; i++) { const x = i * 11, h = i === 0 ? 30 : Math.abs(i) === 1 ? 22 : 15; P(ctx); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 3 : 7; ctx.lineTo(x + Math.cos(a) * rr, -32 - h + Math.sin(a) * rr); } ctx.closePath(); fillStroke(ctx, '#fff4b0', OUT, 1.2); line(ctx, x, -32, x, -32 - h + 6, '#c8a8ff', 2); }
      ctx.restore();
      break;
  }
  ctx.restore();
}

// ---------------- Armas ----------------
function drawWeapon(ctx, wtype, color, x, y, ang, s = 1) {
  if (!wtype || wtype === 'punho') return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const c = color;
  switch (wtype) {
    case 'espada':
      rrect(ctx, -3, -46, 6, 40, 2, c || '#dfe8f0'); poly(ctx, [-3, -46, 3, -46, 0, -52], c || '#dfe8f0');
      rrect(ctx, -9, -7, 18, 4, 2, '#c9a23a'); rrect(ctx, -2, -3, 4, 10, 1, '#6a4a2a'); break;
    case 'adaga':
      poly(ctx, [-3, -6, 3, -6, 0, -28], c || '#dfe8f0'); rrect(ctx, -6, -7, 12, 3, 1, '#c9a23a'); rrect(ctx, -2, -4, 4, 8, 1, '#6a4a2a'); break;
    case 'cajado':
      rrect(ctx, -2.5, -50, 5, 62, 2, '#8a5a32'); circ(ctx, 0, -54, 7, c || '#7fe0ff'); circ(ctx, -2, -56, 2.5, '#fff', null); break;
    case 'arco':
      P(ctx).moveTo(0, -34); ctx.quadraticCurveTo(-20, 0, 0, 34); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = c || '#a8703a'; ctx.lineWidth = 3.5; ctx.stroke();
      line(ctx, 0, -34, 0, 34, '#f4f4f4', 1.2); break;
    case 'maca':
      rrect(ctx, -2.5, -30, 5, 38, 2, '#6a4a2a'); circ(ctx, 0, -34, 9, c || '#b8c4d0');
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; poly(ctx, [Math.cos(a) * 8, -34 + Math.sin(a) * 8, Math.cos(a + 0.3) * 13, -34 + Math.sin(a + 0.3) * 13, Math.cos(a + 0.5) * 8, -34 + Math.sin(a + 0.5) * 8], c || '#b8c4d0', OUT, 1.5); }
      break;
    case 'lanca':
      rrect(ctx, -2.5, -56, 5, 70, 2, '#8a5a32'); poly(ctx, [-6, -56, 6, -56, 0, -76], c || '#dfe8f0'); rrect(ctx, -6, -58, 12, 4, 2, '#c9a23a'); poly(ctx, [-3, -50, -10, -44, -3, -46], '#d83a3a', null);
      break;
    case 'machado':
      rrect(ctx, -2.5, -46, 5, 56, 2, '#6a4a2a'); P(ctx).moveTo(2, -44); ctx.quadraticCurveTo(26, -50, 24, -28); ctx.quadraticCurveTo(14, -32, 2, -26); ctx.closePath(); fillStroke(ctx, c || '#c8d0d8');
      P(ctx).moveTo(-2, -42); ctx.quadraticCurveTo(-14, -40, -12, -30); ctx.lineTo(-2, -32); ctx.closePath(); fillStroke(ctx, shade(c || '#c8d0d8', -0.15));
      break;
    case 'soqueira':
      rrect(ctx, -10, -10, 20, 14, 5, c || '#c8d0d8'); for (let i = -1; i <= 1; i++) circ(ctx, i * 6, -11, 3.5, shade(c || '#c8d0d8', 0.2), OUT, 1.5); rrect(ctx, -5, 3, 10, 8, 3, '#6a4a2a');
      break;
    case 'instrumento':
      rrect(ctx, -2, -52, 4, 34, 2, '#6a4a2a'); rrect(ctx, -6, -58, 12, 8, 3, '#5a3a22');
      P(ctx).ellipse(0, -8, 13, 16, 0, 0, TAU); fillStroke(ctx, grad(ctx, 0, -8, 16, c || '#d8a04a')); circ(ctx, 0, -10, 4.5, '#3a2a1a', null);
      for (const dx of [-1.5, 1.5]) line(ctx, dx, -54, dx, 4, '#f4f4f4', 0.8);
      break;
    case 'pistola':
      rrect(ctx, -4, -30, 8, 28, 2, c || '#4a4a58'); rrect(ctx, -3, -34, 6, 6, 1, shade(c || '#4a4a58', 0.25)); rrect(ctx, -5, -4, 10, 14, 3, '#6a4a2a');
      rrect(ctx, -9, -10, 6, 3, 1, '#c9a23a'); circ(ctx, 0, -12, 2.5, '#c9a23a', null); break;
    case 'chicote':
      rrect(ctx, -2.5, -4, 5, 14, 2, '#5a3a22'); P(ctx).moveTo(0, -4); ctx.bezierCurveTo(14, -18, -16, -30, 6, -46); ctx.bezierCurveTo(16, -52, 10, -58, 2, -60);
      ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = c || '#6a3a1a'; ctx.lineWidth = 2.6; ctx.stroke(); circ(ctx, 0, -4, 3, '#c9a23a', null); break;
    case 'livro':
      rrect(ctx, -14, -22, 28, 32, 3, c || '#6a3aa8'); rrect(ctx, -11, -20, 22, 28, 2, '#f4ecd8', null); rrect(ctx, -14, -22, 6, 32, 2, shade(c || '#6a3aa8', -0.25));
      circ(ctx, 3, -6, 5, c || '#6a3aa8', OUT, 1.4); line(ctx, -2, -6, 8, -6, '#ffd04a', 1.2); line(ctx, 3, -11, 3, -1, '#ffd04a', 1.2);
      break;
    case 'katar':
      rrect(ctx, -8, -6, 16, 10, 3, '#5a4a3a'); line(ctx, -6, -4, -6, 4, '#c9a23a', 2); line(ctx, 6, -4, 6, 4, '#c9a23a', 2);
      poly(ctx, [-6, -6, 6, -6, 2, -36, 0, -42, -2, -36], c || '#dfe8f0'); line(ctx, 0, -8, 0, -34, 'rgba(255,255,255,.6)', 1.5);
      break;
  }
  ctx.restore();
}

// ---------------- Herói / NPC ----------------
const OUTFITS = {
  aprendiz: { body: '#d9b77a', trim: '#7a5a34', legs: '#6a5040', boots: '#5a3a2a' },
  guardiao: { body: '#4f7bd6', trim: '#d6b45a', legs: '#5a6070', boots: '#3a3a4a', armor: '#c8d0dc' },
  arcanista: { body: '#7a45c6', trim: '#ffd36b', legs: '#5a3a8a', boots: '#3a2a4a', robe: true },
  patrulheiro: { body: '#3e9a5a', trim: '#c98b4a', legs: '#6a5040', boots: '#5a3a2a', cape: '#2f7a45' },
  clerigo: { body: '#f4f4f4', trim: '#e0b542', legs: '#d8d8e8', boots: '#8a6a4a', robe: true, emblem: true },
  mercador: { body: '#f08a3a', trim: '#fff0dc', legs: '#6a5040', boots: '#5a3a2a' },
  ferreiro: { body: '#7a5a3a', trim: '#3a2a22', legs: '#4a3a2a', boots: '#2a2020', armor: '#5a4a3a' },
  mestre: { body: '#3a5ad6', trim: '#ffd36b', legs: '#2a3a8a', boots: '#2a2a4a', robe: true },
  curandeira: { body: '#ffffff', trim: '#ff8fb8', legs: '#f0e0f0', boots: '#c08a9a', robe: true, emblem: true },
  guia: { body: '#2ab0b0', trim: '#ffffff', legs: '#1a7a8a', boots: '#2a4a5a', robe: true },
  ladino: { body: '#4a4a5a', trim: '#c83a4a', legs: '#3a3a48', boots: '#2a2a2a', scarf: '#c83a4a' },
  cavaleiroRunico: { body: '#2a4a9a', trim: '#8fe8ff', legs: '#3a4a6a', boots: '#2a2a3a', armor: '#dfe8f4', runes: '#8fe8ff' },
  arquimago: { body: '#3a2a7a', trim: '#ff9ad6', legs: '#2a1a5a', boots: '#1a1a2a', robe: true, emblem: true, stars: true },
  atiradorElite: { body: '#2a6a3a', trim: '#ffd36b', legs: '#4a3a2a', boots: '#3a2a1a', cape: '#1a4a2a', armor: '#a87a4a' },
  sumoSacerdote: { body: '#fff8e0', trim: '#ff6a8a', legs: '#f0e0d0', boots: '#c8a87a', robe: true, emblem: true, stars: true },
  sombra: { body: '#2a1a3a', trim: '#ff4a6a', legs: '#1a1028', boots: '#0a0a14', scarf: '#ff4a6a', armor: '#4a3a5a' },
  artifice: { body: '#8a5a2a', trim: '#ffb43b', legs: '#5a3a2a', boots: '#3a2a1a', armor: '#b8a080', apron: true },
  paladino: { body: '#f0f0ff', trim: '#ffd04a', legs: '#c8c8d8', boots: '#6a6a7a', armor: '#ffe8a0', emblem: true, cape: '#d83a3a' },
  necromante: { body: '#2a2030', trim: '#8affb0', legs: '#1a1420', boots: '#0a0a10', robe: true, runes: '#8affb0' },
  domador: { body: '#6a8a3a', trim: '#c87a3a', legs: '#5a4a2a', boots: '#3a2a1a', armor: '#8a6a4a', scarf: '#c87a3a' },
  monge: { body: '#e8a04a', trim: '#8a3a2a', legs: '#8a3a2a', boots: '#5a3a2a', scarf: '#8a3a2a' },
  trovador: { body: '#c84a8a', trim: '#ffd04a', legs: '#5a2a4a', boots: '#3a1a2a', cape: '#8a2a6a', stars: true },
  alquimista: { body: '#4a8a6a', trim: '#e8d04a', legs: '#3a4a3a', boots: '#2a2a1a', robe: true, apron: true },
};
function drawHero(ctx, o, view, frame) {
  // espaço lógico 100x140, pés em y=136
  const out = OUTFITS[o.outfit] || OUTFITS.aprendiz;
  const back = view === 'back';
  const sit = frame === 4;
  const walkA = frame === 1, walkB = frame === 2, atk = frame === 3;
  const bob = (walkA || walkB) ? -2 : 0;
  const by = sit ? 14 : bob; // deslocamento vertical do corpo
  const hx = 50, hy = 56 + by, hr = 30;
  const hair = o.hair || '#3a2a22', skin = o.skin || '#ffe0c8';
  // sombra de cabelo traseiro (frente) / cabelo longo
  const longHair = o.hairStyle === 2 || o.hairStyle === 4;
  if (!back) {
    if (longHair) rrect(ctx, hx - 30, hy - 4, 60, 48, 14, hair);
    if (o.hairStyle === 3) { ell(ctx, hx + 30, hy + 8, 9, 16, hair, OUT, 2.4, 0.4); }
  }
  // capa
  if (out.cape) { poly(ctx, [32, 86 + by, 68, 86 + by, 74, 124 + by, 26, 124 + by], back ? out.cape : shade(out.cape, -0.2)); }
  // pernas
  if (sit) {
    rrect(ctx, 34, 120, 32, 12, 6, out.legs);
    ell(ctx, 32, 130, 7, 5, out.boots); ell(ctx, 68, 130, 7, 5, out.boots);
  } else if (!out.robe) {
    const l1 = walkA ? -5 : walkB ? 2 : 0, l2 = walkB ? -5 : walkA ? 2 : 0;
    rrect(ctx, 38, 110 + by + l1, 10, 22, 4, out.legs); rrect(ctx, 52, 110 + by + l2, 10, 22, 4, out.legs);
    ell(ctx, 43, 132 + by + l1, 7, 4.5, out.boots); ell(ctx, 57, 132 + by + l2, 7, 4.5, out.boots);
  } else {
    const l1 = walkA ? -3 : 0, l2 = walkB ? -3 : 0;
    ell(ctx, 42, 132 + by + l1, 7, 4.5, out.boots); ell(ctx, 58, 132 + by + l2, 7, 4.5, out.boots);
  }
  // capa equipada (vista de frente: atrás do corpo)
  if (o.capeC && !back) poly(ctx, [30, 84 + by, 70, 84 + by, 78, (sit ? 128 : 130) + by * 0.5, 22, (sit ? 128 : 130) + by * 0.5], shade(o.capeC, -0.25));
  // arma atrás (vista de costas)
  const wy = 104 + by;
  if (back && o.weapon) drawWeapon(ctx, o.weapon, o.weaponColor, 24, wy, atk ? -1.2 : -0.3);
  // corpo
  if (out.robe) {
    poly(ctx, [36, 82 + by, 64, 82 + by, 72, (sit ? 130 : 132) + by * 0, 28, (sit ? 130 : 132)], out.body);
    if (!back) { P(ctx).moveTo(50, 84 + by); ctx.lineTo(50, 130); ctx.strokeStyle = out.trim; ctx.lineWidth = 3; ctx.stroke(); }
    rrect(ctx, 30, 126 + (sit ? 0 : 0), 40, 5, 2, out.trim, null);
  } else {
    rrect(ctx, 34, 82 + by, 32, 32, 9, out.body);
    rrect(ctx, 33, 104 + by, 34, 5, 2, out.trim, null);
    if (out.armor) { ell(ctx, 34, 88 + by, 9, 7, out.armor); ell(ctx, 66, 88 + by, 9, 7, out.armor); if (!back) rrect(ctx, 42, 86 + by, 16, 14, 4, out.armor); }
  }
  if (out.emblem && !back) { poly(ctx, [50, 88 + by, 54, 96 + by, 50, 104 + by, 46, 96 + by], out.trim, null); }
  if (out.stars && !back) { for (const [sx, sy] of [[40, 112], [60, 118], [44, 124]]) circ(ctx, sx, sy + by * 0.5, 1.8, out.trim, null); }
  if (out.runes && !back) { line(ctx, 44, 92 + by, 56, 92 + by, out.runes, 1.6); line(ctx, 50, 88 + by, 50, 98 + by, out.runes, 1.6); }
  if (out.apron && !back) rrect(ctx, 40, 96 + by, 20, 22, 4, '#d8c8a8');
  if (out.scarf) { rrect(ctx, 36, 80 + by, 28, 7, 3, out.scarf); if (!back) poly(ctx, [58, 84 + by, 66, 100 + by, 60, 100 + by], out.scarf); else poly(ctx, [44, 84 + by, 40, 104 + by, 48, 102 + by], out.scarf); }
  // capa equipada (vista de costas: por cima do corpo)
  if (o.capeC && back) { poly(ctx, [32, 82 + by, 68, 82 + by, 76, (sit ? 128 : 132), 24, (sit ? 128 : 132)], grad(ctx, 50, 100, 40, o.capeC)); line(ctx, 50, 86 + by, 50, 128, shade(o.capeC, -0.25), 1.5); }
  // braços
  const armSwing = walkA ? 4 : walkB ? -4 : 0;
  if (atk && !back) {
    ell(ctx, 30, 94 + by, 6, 11, out.body, OUT, 2.4, 0.3); circ(ctx, 28, 104 + by, 5, skin);
    ell(ctx, 72, 86 + by, 6, 11, out.body, OUT, 2.4, -1.1); circ(ctx, 80, 80 + by, 5, skin);
  } else {
    ell(ctx, 30, 96 + by + armSwing * 0.3, 6, 11, out.body, OUT, 2.4, 0.15); circ(ctx, 29, 106 + by + armSwing * 0.5, 5, skin);
    ell(ctx, 70, 96 + by - armSwing * 0.3, 6, 11, out.body, OUT, 2.4, -0.15); circ(ctx, 71, 106 + by - armSwing * 0.5, 5, skin);
  }
  // escudo
  if (o.shieldC) {
    const sx = back ? 72 : 26, sy = 100 + by;
    P(ctx).moveTo(sx - 11, sy - 12); ctx.lineTo(sx + 11, sy - 12); ctx.quadraticCurveTo(sx + 12, sy + 8, sx, sy + 16); ctx.quadraticCurveTo(sx - 12, sy + 8, sx - 11, sy - 12); fillStroke(ctx, grad(ctx, sx, sy, 14, o.shieldC));
    if (!back) { line(ctx, sx, sy - 9, sx, sy + 11, shade(o.shieldC, -0.35), 2); line(ctx, sx - 8, sy - 2, sx + 8, sy - 2, shade(o.shieldC, -0.35), 2); }
  }
  // cabeça
  circ(ctx, hx, hy, hr, skin);
  if (back) {
    // cabelo de costas
    P(ctx).arc(hx, hy, hr + 1, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(hx + hr, hy + 14); ctx.quadraticCurveTo(hx, hy + 30, hx - hr, hy + 14); ctx.closePath(); fillStroke(ctx, hair);
    if (longHair) rrect(ctx, hx - 24, hy + 10, 48, 34, 12, hair);
    if (o.hairStyle === 3) ell(ctx, hx, hy + 24, 8, 14, hair);
    if (o.hairStyle === 4) { ell(ctx, hx - 18, hy + 36, 6, 12, hair); ell(ctx, hx + 18, hy + 36, 6, 12, hair); }
  } else {
    // olhos e rosto
    eyes(ctx, hx, hy + 8, 11, 5.2, o.eye || '#3a5a9a');
    blush(ctx, hx, hy + 17, 17);
    if (atk) { ell(ctx, hx, hy + 21, 3, 2.5, '#9a3a4a', null); } else smile(ctx, hx, hy + 18, 3);
    if (o.beard) { P(ctx).moveTo(hx - 18, hy + 14); ctx.quadraticCurveTo(hx, hy + 52, hx + 18, hy + 14); ctx.quadraticCurveTo(hx, hy + 26, hx - 18, hy + 14); fillStroke(ctx, '#f0f0f0'); }
    // franja
    P(ctx); ctx.moveTo(hx - hr - 1, hy + 6);
    ctx.arc(hx, hy, hr + 1, Math.PI * 1.0, Math.PI * 2.0);
    if (o.hairStyle === 1) {
      ctx.lineTo(hx + hr + 4, hy - 4); ctx.lineTo(hx + 20, hy - 6); ctx.lineTo(hx + 14, hy + 2); ctx.lineTo(hx + 6, hy - 8); ctx.lineTo(hx - 4, hy + 2); ctx.lineTo(hx - 10, hy - 8); ctx.lineTo(hx - 18, hy + 2); ctx.lineTo(hx - 22, hy - 6);
    } else {
      ctx.lineTo(hx + hr, hy + 6); ctx.quadraticCurveTo(hx + 20, hy - 6, hx + 12, hy - 4); ctx.quadraticCurveTo(hx + 4, hy + 2, hx - 2, hy - 8); ctx.quadraticCurveTo(hx - 10, hy + 0, hx - 18, hy - 6); ctx.quadraticCurveTo(hx - 24, hy + 0, hx - hr, hy + 8);
    }
    ctx.closePath(); fillStroke(ctx, hair);
    if (o.hairStyle === 1) { poly(ctx, [hx - 20, hy - 22, hx - 30, hy - 40, hx - 8, hy - 28], hair); poly(ctx, [hx + 2, hy - 28, hx + 8, hy - 46, hx + 18, hy - 26], hair); }
    // brilho no cabelo
    P(ctx).arc(hx - 4, hy - 16, 14, Math.PI * 1.15, Math.PI * 1.5); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.stroke();
    if (o.hairStyle === 4) { ell(ctx, hx - 30, hy + 30, 6, 12, hair); ell(ctx, hx + 30, hy + 30, 6, 12, hair); }
  }
  if (o.hairStyle === 5) circ(ctx, hx, hy - hr - 4, 11, hair);
  if (o.hairStyle === 6) { circ(ctx, hx - 22, hy - 22, 10, hair); circ(ctx, hx + 22, hy - 22, 10, hair); }
  if (o.hairStyle === 7) poly(ctx, [hx - 6, hy - hr + 2, hx - 4, hy - hr - 18, hx + 2, hy - hr - 8, hx + 6, hy - hr - 20, hx + 8, hy - hr + 2], hair);
  if (o.hat) drawHat(ctx, o.hat, hx, hy, hr, back);
  // arma na frente
  if (!back && o.weapon) {
    if (atk) drawWeapon(ctx, o.weapon, o.weaponColor, 80, 82 + by, o.weapon === 'arco' ? 0 : 0.9);
    else drawWeapon(ctx, o.weapon, o.weaponColor, 74, wy + 2, o.weapon === 'arco' ? 0.15 : 0.35);
  }
}
// Gera atlas 6x2 (frames x vistas)
const HERO_FW = 100, HERO_FH = 140, HERO_SCALE = 1.4;
function makeHeroAtlas(o) {
  const fw = HERO_FW * HERO_SCALE, fh = HERO_FH * HERO_SCALE;
  const c = makeCanvas(fw * 6, fh * 2), ctx = c.getContext('2d');
  ['front', 'back'].forEach((v, vi) => {
    for (let f = 0; f < 6; f++) {
      ctx.save(); ctx.translate(f * fw, vi * fh); ctx.scale(HERO_SCALE, HERO_SCALE);
      drawHero(ctx, o, v, f === 5 ? 0 : f);
      ctx.restore();
    }
  });
  return c;
}

// ---------------- Monstros ----------------
function drawMonster(ctx, s) {
  const c = s.c, c2 = s.c2 || '#fff', d = shade(c, -0.35);
  switch (s.t) {
    case 'blob': {
      P(ctx).moveTo(14, 92); ctx.bezierCurveTo(8, 50, 30, 34, 50, 34); ctx.bezierCurveTo(70, 34, 92, 50, 86, 92); ctx.quadraticCurveTo(50, 100, 14, 92); fillStroke(ctx, grad(ctx, 50, 66, 40, c));
      ell(ctx, 36, 52, 9, 6, 'rgba(255,255,255,.75)', null, 0, -0.5);
      eyes(ctx, 50, 70, 11, 5); blush(ctx, 50, 78, 20); smile(ctx, 50, 79, 4);
      if (s.crown) { poly(ctx, [34, 40, 32, 18, 42, 28, 50, 12, 58, 28, 68, 18, 66, 40], '#ffd34a'); circ(ctx, 50, 32, 3.5, '#ff5a7a'); }
      break;
    }
    case 'sprout': {
      P(ctx).moveTo(50, 50); ctx.quadraticCurveTo(30, 30, 28, 18); ctx.quadraticCurveTo(46, 22, 50, 50); fillStroke(ctx, shade(c, 0.1));
      P(ctx).moveTo(50, 50); ctx.quadraticCurveTo(72, 30, 76, 20); ctx.quadraticCurveTo(54, 22, 50, 50); fillStroke(ctx, shade(c, 0.1));
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(ctx, 50 + Math.cos(a) * 6, 40 + Math.sin(a) * 6, 5, c2); } circ(ctx, 50, 40, 4, '#ffd34a');
      circ(ctx, 50, 72, 22, grad(ctx, 50, 72, 22, c)); eyes(ctx, 50, 72, 8, 4); blush(ctx, 50, 79, 14); smile(ctx, 50, 80, 3);
      ell(ctx, 40, 94, 6, 3, d); ell(ctx, 60, 94, 6, 3, d);
      break;
    }
    case 'bunny': {
      ell(ctx, 38, 34, 7, 20, c, OUT, 2.4, -0.2); ell(ctx, 38, 36, 3.5, 14, c2, null, 0, -0.2);
      ell(ctx, 62, 34, 7, 20, c, OUT, 2.4, 0.2); ell(ctx, 62, 36, 3.5, 14, c2, null, 0, 0.2);
      ell(ctx, 50, 72, 28, 23, grad(ctx, 50, 72, 28, c)); eyes(ctx, 50, 68, 10, 4.5); ell(ctx, 50, 76, 3, 2, '#ff8aa8', null); blush(ctx, 50, 77, 17);
      ell(ctx, 38, 93, 8, 4, c); ell(ctx, 62, 93, 8, 4, c); circ(ctx, 78, 80, 6, c2);
      break;
    }
    case 'bug': {
      for (let i = 0; i < 3; i++) { line(ctx, 32 + i * 14, 84, 26 + i * 16, 96, OUT, 3); line(ctx, 38 + i * 14, 84, 44 + i * 16, 96, OUT, 3); }
      circ(ctx, 50, 50, 14, c2 || '#2a2a2a'); line(ctx, 44, 38, 38, 26, OUT, 2); line(ctx, 56, 38, 62, 26, OUT, 2); circ(ctx, 38, 26, 3, OUT); circ(ctx, 62, 26, 3, OUT);
      if (s.scarab) poly(ctx, [50, 36, 46, 22, 54, 22], c);
      P(ctx).ellipse(50, 74, 34, 26, 0, Math.PI, TAU); ctx.lineTo(84, 82); ctx.quadraticCurveTo(50, 92, 16, 82); ctx.closePath(); fillStroke(ctx, grad(ctx, 50, 70, 34, c));
      line(ctx, 50, 48, 50, 88, OUT, 2.4);
      if (!s.scarab) { circ(ctx, 36, 66, 5, '#2a2a2a', null); circ(ctx, 64, 66, 5, '#2a2a2a', null); circ(ctx, 30, 80, 4, '#2a2a2a', null); circ(ctx, 70, 80, 4, '#2a2a2a', null); }
      else { line(ctx, 32, 62, 40, 84, shade(c, 0.4), 2); line(ctx, 68, 62, 60, 84, shade(c, 0.4), 2); }
      eyes(ctx, 50, 52, 6, 3, '#fff'); circ(ctx, 44, 52, 1.6, OUT, null); circ(ctx, 56, 52, 1.6, OUT, null);
      break;
    }
    case 'mushroom': {
      rrect(ctx, 34, 58, 32, 36, 12, c2); eyes(ctx, 50, 74, 7, 3.6); blush(ctx, 50, 80, 12); smile(ctx, 50, 82, 2.5);
      P(ctx).moveTo(12, 62); ctx.bezierCurveTo(12, 20, 88, 20, 88, 62); ctx.quadraticCurveTo(50, 70, 12, 62); fillStroke(ctx, grad(ctx, 50, 44, 40, c));
      circ(ctx, 34, 44, 6, '#fff', null); circ(ctx, 58, 36, 7, '#fff', null); circ(ctx, 74, 52, 4.5, '#fff', null); circ(ctx, 24, 56, 3.5, '#fff', null);
      break;
    }
    case 'beast': {
      // vista lateral, olhando para a esquerda
      if (s.tail === 'fox') { P(ctx).moveTo(76, 70); ctx.bezierCurveTo(100, 66, 98, 30, 84, 28); ctx.bezierCurveTo(90, 46, 80, 58, 70, 62); fillStroke(ctx, c); P(ctx).moveTo(84, 28); ctx.quadraticCurveTo(96, 34, 94, 46); ctx.quadraticCurveTo(88, 36, 84, 28); fillStroke(ctx, c2, null); }
      else { P(ctx).moveTo(76, 68); ctx.bezierCurveTo(96, 70, 98, 86, 92, 92); ctx.bezierCurveTo(88, 84, 80, 80, 72, 76); fillStroke(ctx, c); }
      rrect(ctx, 32, 76, 8, 18, 3, d); rrect(ctx, 66, 76, 8, 18, 3, d);
      ell(ctx, 54, 70, 28, 16, grad(ctx, 54, 70, 28, c));
      rrect(ctx, 40, 78, 8, 18, 3, c); rrect(ctx, 60, 78, 8, 18, 3, c);
      ell(ctx, 52, 76, 14, 7, c2, null);
      poly(ctx, [18, 44, 22, 22, 32, 38], c); poly(ctx, [32, 40, 40, 20, 44, 40], c); poly(ctx, [22, 40, 23, 28, 29, 38], c2, null);
      circ(ctx, 30, 52, 16, grad(ctx, 30, 52, 16, c)); ell(ctx, 18, 60, 10, 7, c2); circ(ctx, 10, 58, 3, OUT, null);
      eyes(ctx, 30, 50, 0, 3.6); if (s.tail === 'wolf') glowEyes(ctx, 30, 50, 0, '#7fe0ff');
      break;
    }
    case 'bird': {
      ell(ctx, 22, 58, 14, 22, shade(c, -0.15), OUT, 2.4, 0.5); ell(ctx, 78, 58, 14, 22, shade(c, -0.15), OUT, 2.4, -0.5);
      if (s.gull) { ell(ctx, 14, 70, 6, 8, '#6a7a8a', null, 0, 0.5); ell(ctx, 86, 70, 6, 8, '#6a7a8a', null, 0, -0.5); }
      circ(ctx, 50, 60, 26, grad(ctx, 50, 60, 26, c)); ell(ctx, 50, 70, 16, 14, c2, null);
      if (!s.gull) { poly(ctx, [30, 40, 28, 26, 40, 36], c); poly(ctx, [70, 40, 72, 26, 60, 36], c); circ(ctx, 40, 52, 9, '#fff4d0'); circ(ctx, 60, 52, 9, '#fff4d0'); }
      eyes(ctx, 50, 52, 10, 4.5); poly(ctx, [46, 60, 54, 60, 50, 68], s.gull ? c2 : '#ffb43b');
      line(ctx, 44, 86, 42, 94, '#ffb43b', 3); line(ctx, 56, 86, 58, 94, '#ffb43b', 3);
      break;
    }
    case 'bat': {
      poly(ctx, [50, 56, 6, 34, 14, 52, 4, 62, 20, 66, 16, 78, 46, 66], shade(c, -0.1)); poly(ctx, [50, 56, 94, 34, 86, 52, 96, 62, 80, 66, 84, 78, 54, 66], shade(c, -0.1));
      circ(ctx, 50, 60, 16, grad(ctx, 50, 60, 16, c)); poly(ctx, [38, 48, 36, 32, 46, 46], c); poly(ctx, [62, 48, 64, 32, 54, 46], c);
      poly(ctx, [50, 62, 46, 70, 50, 76, 54, 70], c2, OUT, 1.5); glowEyes(ctx, 50, 56, 6, c2);
      break;
    }
    case 'stump': {
      if (s.boss) {
        circ(ctx, 50, 26, 26, grad(ctx, 50, 26, 26, c2)); circ(ctx, 28, 36, 16, grad(ctx, 28, 36, 16, c2)); circ(ctx, 72, 36, 16, grad(ctx, 72, 36, 16, c2));
        circ(ctx, 40, 16, 3, '#ffd2e6', null); circ(ctx, 62, 22, 3, '#ffd2e6', null);
      }
      P(ctx).moveTo(26, 94); ctx.lineTo(32, 44); ctx.lineTo(68, 44); ctx.lineTo(74, 94); ctx.quadraticCurveTo(50, 100, 26, 94); fillStroke(ctx, grad(ctx, 50, 70, 30, c));
      if (!s.boss) { ell(ctx, 50, 44, 18, 6, '#d8b07a'); P(ctx).ellipse(50, 44, 10, 3, 0, 0, TAU); ctx.strokeStyle = '#a8804a'; ctx.lineWidth = 1.5; ctx.stroke(); }
      line(ctx, 32, 62, 14, 50, d, 5); line(ctx, 68, 62, 86, 48, d, 5); circ(ctx, 14, 48, 7, c2); circ(ctx, 86, 46, 7, c2);
      if (!s.boss) circ(ctx, 58, 40, 6, c2);
      ell(ctx, 41, 66, 5, 6, '#2a1a10', null); ell(ctx, 59, 66, 5, 6, '#2a1a10', null); glowEyes(ctx, 50, 66, 9, '#ffe27a');
      P(ctx).ellipse(50, 80, 7, 4, 0, 0, Math.PI); ctx.fillStyle = '#2a1a10'; ctx.fill();
      break;
    }
    case 'crab': {
      line(ctx, 30, 78, 18, 94, OUT, 3); line(ctx, 40, 80, 34, 96, OUT, 3); line(ctx, 60, 80, 66, 96, OUT, 3); line(ctx, 70, 78, 82, 94, OUT, 3);
      ell(ctx, 18, 56, 12, 10, c, OUT, 2.4, -0.4); poly(ctx, [10, 48, 2, 38, 16, 44], c); ell(ctx, 82, 56, 12, 10, c, OUT, 2.4, 0.4); poly(ctx, [90, 48, 98, 38, 84, 44], c);
      ell(ctx, 50, 72, 30, 18, grad(ctx, 50, 72, 30, c)); line(ctx, 42, 56, 40, 42, OUT, 3); line(ctx, 58, 56, 60, 42, OUT, 3);
      circ(ctx, 40, 40, 6, '#fff'); circ(ctx, 60, 40, 6, '#fff'); circ(ctx, 41, 41, 3, OUT, null); circ(ctx, 61, 41, 3, OUT, null);
      smile(ctx, 50, 76, 5); blush(ctx, 50, 72, 16);
      break;
    }
    case 'jelly': {
      for (let i = 0; i < 5; i++) { P(ctx).moveTo(30 + i * 10, 60); ctx.bezierCurveTo(24 + i * 10, 72, 36 + i * 10, 82, 28 + i * 10, 96); ctx.strokeStyle = shade(c, -0.1); ctx.lineWidth = 4; ctx.stroke(); }
      P(ctx).moveTo(20, 62); ctx.bezierCurveTo(18, 22, 82, 22, 80, 62); ctx.quadraticCurveTo(50, 70, 20, 62); ctx.globalAlpha = 0.9; fillStroke(ctx, grad(ctx, 50, 44, 32, c)); ctx.globalAlpha = 1;
      ell(ctx, 38, 38, 8, 5, 'rgba(255,255,255,.7)', null, 0, -0.5); eyes(ctx, 50, 50, 9, 4); blush(ctx, 50, 57, 16);
      break;
    }
    case 'turtle': {
      ell(ctx, 18, 72, 10, 9, c2); circ(ctx, 14, 70, 2.5, OUT, null);
      ell(ctx, 30, 90, 8, 5, c2); ell(ctx, 72, 90, 8, 5, c2);
      P(ctx).moveTo(22, 86); ctx.bezierCurveTo(22, 36, 88, 36, 88, 86); ctx.closePath(); fillStroke(ctx, grad(ctx, 55, 64, 34, c));
      for (const [x, y] of [[55, 58], [40, 72], [70, 72], [55, 80]]) poly(ctx, [x - 8, y, x - 4, y - 7, x + 4, y - 7, x + 8, y, x + 4, y + 7, x - 4, y + 7], shade(c, -0.15), shade(c, -0.4), 1.5);
      ell(ctx, 18, 72, 10, 9, c2); eyes(ctx, 16, 70, 0, 3);
      break;
    }
    case 'lizard': {
      P(ctx).moveTo(72, 74); ctx.quadraticCurveTo(94, 70, 96, 52); ctx.quadraticCurveTo(84, 70, 70, 66); fillStroke(ctx, c);
      ctx.shadowColor = '#ffb43b'; ctx.shadowBlur = 10; poly(ctx, [96, 52, 88, 38, 98, 42, 100, 30, 104, 48], '#ffd34a', null); ctx.shadowBlur = 0;
      ell(ctx, 30, 88, 6, 4, d); ell(ctx, 70, 88, 6, 4, d);
      ell(ctx, 52, 74, 26, 13, grad(ctx, 52, 74, 26, c)); ell(ctx, 50, 80, 16, 5, c2, null);
      for (let i = 0; i < 4; i++) poly(ctx, [40 + i * 9, 62, 44 + i * 9, 54, 48 + i * 9, 62], c2, OUT, 1.5);
      ell(ctx, 22, 66, 16, 11, grad(ctx, 22, 66, 16, c)); eyes(ctx, 22, 62, 0, 3.6); smile(ctx, 14, 70, 3);
      ell(ctx, 38, 88, 6, 4, c); ell(ctx, 62, 88, 6, 4, c);
      break;
    }
    case 'mummy': {
      rrect(ctx, 36, 70, 11, 26, 4, c); rrect(ctx, 53, 70, 11, 26, 4, c);
      rrect(ctx, 32, 50, 36, 30, 10, grad(ctx, 50, 64, 24, c));
      ell(ctx, 24, 60, 6, 13, c, OUT, 2.4, 1.2); ell(ctx, 76, 60, 6, 13, c, OUT, 2.4, -1.2);
      circ(ctx, 50, 36, 20, grad(ctx, 50, 36, 20, c));
      for (let i = 0; i < 6; i++) line(ctx, 32, 26 + i * 9 + (i > 2 ? 10 : 0), 68, 30 + i * 9 + (i > 2 ? 10 : 0), shade(c, -0.25), 1.6);
      ell(ctx, 50, 36, 14, 5, '#2a1a10', null); glowEyes(ctx, 50, 36, 6, '#ff5a3a');
      P(ctx).moveTo(66, 70); ctx.quadraticCurveTo(80, 82, 74, 96); ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.stroke();
      break;
    }
    case 'ghost': {
      P(ctx).moveTo(22, 90); ctx.bezierCurveTo(14, 20, 86, 20, 78, 90); ctx.quadraticCurveTo(72, 80, 66, 92); ctx.quadraticCurveTo(58, 80, 50, 92); ctx.quadraticCurveTo(42, 80, 34, 92); ctx.quadraticCurveTo(28, 80, 22, 90);
      ctx.globalAlpha = 0.88; fillStroke(ctx, grad(ctx, 50, 52, 36, c)); ctx.globalAlpha = 1;
      ell(ctx, 40, 50, 6, 8, '#1a1a3a', null); ell(ctx, 60, 50, 6, 8, '#1a1a3a', null); ell(ctx, 50, 66, 5, 6, '#1a1a3a', null);
      if (s.snow) { for (let i = 0; i < 5; i++) { const a = i * 1.3; line(ctx, 50 + Math.cos(a) * 30, 40 + Math.sin(a) * 30, 50 + Math.cos(a) * 40, 40 + Math.sin(a) * 40, '#fff', 2); } }
      else { line(ctx, 82, 52, 82, 62, OUT, 2); ctx.shadowColor = c2; ctx.shadowBlur = 14; rrect(ctx, 76, 62, 12, 16, 3, c2); ctx.shadowBlur = 0; }
      break;
    }
    case 'golem': {
      rrect(ctx, 30, 74, 16, 22, 4, d); rrect(ctx, 54, 74, 16, 22, 4, d);
      rrect(ctx, 22, 36, 56, 44, 12, grad(ctx, 50, 56, 32, c));
      rrect(ctx, 6, 44, 18, 36, 8, c); rrect(ctx, 76, 44, 18, 36, 8, c);
      rrect(ctx, 36, 16, 28, 24, 8, grad(ctx, 50, 26, 16, c)); glowEyes(ctx, 50, 28, 6, c2);
      poly(ctx, [20, 40, 14, 18, 30, 36], c2); poly(ctx, [80, 40, 86, 18, 70, 36], c2); poly(ctx, [44, 58, 50, 46, 56, 58, 50, 66], c2);
      break;
    }
    case 'crystal': {
      ctx.shadowColor = c; ctx.shadowBlur = 16;
      poly(ctx, [50, 16, 64, 46, 50, 86, 36, 46], grad(ctx, 50, 48, 30, c));
      poly(ctx, [28, 36, 36, 52, 28, 72, 18, 52], c); poly(ctx, [72, 36, 82, 52, 72, 72, 64, 52], c);
      ctx.shadowBlur = 0; line(ctx, 50, 18, 50, 84, 'rgba(255,255,255,.6)', 1.5);
      eyes(ctx, 50, 46, 6, 3.2, '#1a3a5a');
      break;
    }
    case 'yeti': {
      ell(ctx, 34, 92, 10, 6, '#8aa0b8'); ell(ctx, 66, 92, 10, 6, '#8aa0b8');
      ell(ctx, 16, 64, 10, 18, c, OUT, 2.4, 0.3); ell(ctx, 84, 64, 10, 18, c, OUT, 2.4, -0.3);
      P(ctx).moveTo(18, 90); ctx.bezierCurveTo(10, 20, 90, 20, 82, 90); ctx.closePath(); fillStroke(ctx, grad(ctx, 50, 56, 38, c));
      poly(ctx, [28, 32, 22, 18, 36, 28], '#e8e0d0'); poly(ctx, [72, 32, 78, 18, 64, 28], '#e8e0d0');
      ell(ctx, 50, 52, 18, 14, c2, null); eyes(ctx, 50, 50, 8, 3.8); smile(ctx, 50, 58, 4); blush(ctx, 50, 56, 14);
      break;
    }
    case 'knight': {
      if (!s.dark) poly(ctx, [32, 46, 68, 46, 76, 92, 24, 92], shade(c2, -0.5));
      else poly(ctx, [32, 46, 68, 46, 78, 94, 22, 94], '#2a1a3a');
      rrect(ctx, 36, 72, 11, 22, 4, shade(c, -0.25)); rrect(ctx, 53, 72, 11, 22, 4, shade(c, -0.25));
      rrect(ctx, 32, 46, 36, 32, 9, grad(ctx, 50, 60, 24, c)); ell(ctx, 30, 50, 10, 8, c); ell(ctx, 70, 50, 10, 8, c);
      drawWeapon(ctx, 'espada', s.c2, 80, 74, 0.3, 1);
      rrect(ctx, 34, 16, 32, 32, 12, grad(ctx, 50, 30, 20, c)); rrect(ctx, 38, 30, 24, 5, 2, '#1a1a2a', null);
      glowEyes(ctx, 50, 32, 6, s.c2); poly(ctx, [50, 16, 46, 4, 54, 4], s.dark ? '#b07cff' : '#d84a5a');
      break;
    }
    case 'imp': {
      poly(ctx, [40, 50, 8, 30, 16, 48, 6, 58, 36, 62], c2); poly(ctx, [60, 50, 92, 30, 84, 48, 94, 58, 64, 62], c2);
      P(ctx).moveTo(60, 80); ctx.quadraticCurveTo(84, 92, 84, 70); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke(); poly(ctx, [80, 70, 88, 70, 84, 62], c);
      ell(ctx, 50, 74, 16, 16, grad(ctx, 50, 74, 16, c)); circ(ctx, 50, 50, 18, grad(ctx, 50, 50, 18, c));
      poly(ctx, [36, 40, 30, 22, 44, 34], '#f0e0c0'); poly(ctx, [64, 40, 70, 22, 56, 34], '#f0e0c0');
      eyes(ctx, 50, 50, 7, 3.8, '#ffd34a', true); P(ctx).moveTo(44, 60); ctx.lineTo(56, 60); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); poly(ctx, [46, 60, 48, 64, 50, 60], '#fff', null);
      ell(ctx, 42, 92, 5, 3, c); ell(ctx, 58, 92, 5, 3, c);
      break;
    }
    case 'gargoyle': {
      poly(ctx, [36, 50, 2, 24, 10, 46, 0, 60, 30, 64], shade(c, -0.2)); poly(ctx, [64, 50, 98, 24, 90, 46, 100, 60, 70, 64], shade(c, -0.2));
      ell(ctx, 50, 74, 22, 20, grad(ctx, 50, 74, 22, c)); ell(ctx, 34, 92, 8, 5, c); ell(ctx, 66, 92, 8, 5, c);
      circ(ctx, 50, 46, 18, grad(ctx, 50, 46, 18, c)); poly(ctx, [36, 36, 28, 18, 44, 30], c); poly(ctx, [64, 36, 72, 18, 56, 30], c);
      glowEyes(ctx, 50, 46, 7, c2); poly(ctx, [44, 56, 56, 56, 50, 62], '#fff', OUT, 1.2);
      break;
    }
    case 'dragon': {
      poly(ctx, [56, 48, 96, 8, 92, 34, 100, 40, 84, 58, 70, 62], shade(c, -0.15)); line(ctx, 60, 50, 94, 12, d, 2);
      P(ctx).moveTo(72, 76); ctx.quadraticCurveTo(100, 84, 98, 96); ctx.quadraticCurveTo(86, 88, 68, 84); fillStroke(ctx, c);
      ell(ctx, 58, 74, 26, 18, grad(ctx, 58, 74, 26, c)); ell(ctx, 56, 82, 16, 8, c2, null);
      rrect(ctx, 40, 82, 9, 14, 3, d); rrect(ctx, 66, 82, 9, 14, 3, d);
      P(ctx).moveTo(40, 66); ctx.quadraticCurveTo(26, 50, 30, 34); ctx.lineTo(42, 38); ctx.quadraticCurveTo(40, 54, 50, 62); fillStroke(ctx, c);
      ell(ctx, 26, 30, 18, 12, grad(ctx, 26, 30, 18, c)); ell(ctx, 12, 34, 9, 6, c);
      poly(ctx, [30, 20, 40, 4, 38, 22], c2); poly(ctx, [22, 20, 26, 6, 30, 20], c2);
      for (let i = 0; i < 4; i++) poly(ctx, [48 + i * 8, 58, 52 + i * 8, 46, 56 + i * 8, 58], c2, OUT, 1.5);
      glowEyes(ctx, 24, 28, 0, '#ffffff'); circ(ctx, 6, 34, 1.6, OUT, null);
      break;
    }
    case 'octopus': {
      for (let i = 0; i < 6; i++) { const x = 20 + i * 12; P(ctx).moveTo(x, 62); ctx.bezierCurveTo(x - 10, 80, x + 12, 86, x + (i < 3 ? -8 : 8), 96); ctx.strokeStyle = OUT; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke(); }
      P(ctx).moveTo(16, 66); ctx.bezierCurveTo(10, 8, 90, 8, 84, 66); ctx.quadraticCurveTo(50, 74, 16, 66); fillStroke(ctx, grad(ctx, 50, 40, 36, c));
      circ(ctx, 34, 30, 4, c2, null); circ(ctx, 64, 24, 5, c2, null); circ(ctx, 72, 42, 3, c2, null);
      eyes(ctx, 50, 50, 12, 6, '#ffd34a', true);
      break;
    }
    case 'scorpion': {
      P(ctx).moveTo(70, 74); ctx.bezierCurveTo(96, 70, 98, 30, 74, 26); ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.stroke();
      poly(ctx, [74, 20, 64, 30, 76, 34], c2);
      for (let i = 0; i < 3; i++) { line(ctx, 40 + i * 10, 80, 32 + i * 10, 94, OUT, 3); line(ctx, 46 + i * 10, 80, 54 + i * 10, 94, OUT, 3); }
      ell(ctx, 52, 74, 24, 13, grad(ctx, 52, 74, 24, c));
      ell(ctx, 16, 62, 10, 8, c, OUT, 2.4, -0.4); ell(ctx, 30, 58, 8, 6, c);
      ell(ctx, 30, 72, 12, 9, c); eyes(ctx, 30, 70, 5, 2.6, '#ffd34a', true);
      break;
    }
    case 'pharaoh': {
      poly(ctx, [34, 50, 66, 50, 74, 96, 26, 96], grad(ctx, 50, 72, 30, '#f4ecd8'));
      rrect(ctx, 30, 62, 40, 6, 2, c, null);
      ell(ctx, 26, 64, 6, 14, '#c49a6a', OUT, 2.4, 0.2); ell(ctx, 74, 64, 6, 14, '#c49a6a', OUT, 2.4, -0.2);
      rrect(ctx, 80, 20, 4, 76, 2, c); circ(ctx, 82, 18, 6, c2);
      poly(ctx, [26, 60, 32, 18, 68, 18, 74, 60, 62, 46, 38, 46], c);
      for (let i = 0; i < 4; i++) line(ctx, 30 + i * 2, 30 + i * 8, 70 - i * 2, 30 + i * 8, c2, 3);
      circ(ctx, 50, 36, 14, grad(ctx, 50, 36, 14, '#e8c04a')); glowEyes(ctx, 50, 36, 5, '#7fe0ff');
      rrect(ctx, 46, 46, 8, 12, 2, c);
      break;
    }
    case 'queen': {
      P(ctx).moveTo(36, 48); ctx.lineTo(64, 48); ctx.bezierCurveTo(70, 70, 92, 88, 90, 96); ctx.lineTo(10, 96); ctx.bezierCurveTo(8, 88, 30, 70, 36, 48); fillStroke(ctx, grad(ctx, 50, 72, 40, c));
      for (let i = 0; i < 5; i++) poly(ctx, [18 + i * 16, 96, 24 + i * 16, 84, 30 + i * 16, 96], c2, null);
      ell(ctx, 30, 58, 5, 12, '#e8f4ff', OUT, 2.4, 0.4); ell(ctx, 70, 58, 5, 12, '#e8f4ff', OUT, 2.4, -0.4);
      rrect(ctx, 76, 14, 4, 70, 2, '#e8f4ff'); ctx.shadowColor = c; ctx.shadowBlur = 12; poly(ctx, [78, 2, 86, 14, 78, 24, 70, 14], c); ctx.shadowBlur = 0;
      rrect(ctx, 32, 28, 36, 30, 12, '#e8f4ff', null);
      circ(ctx, 50, 32, 15, '#e8f4ff'); eyes(ctx, 50, 34, 6, 3, c2); smile(ctx, 50, 40, 2);
      poly(ctx, [36, 22, 38, 6, 44, 18, 50, 2, 56, 18, 62, 6, 64, 22], c);
      break;
    }
    case 'lord': {
      P(ctx).moveTo(30, 40); ctx.lineTo(70, 40); ctx.bezierCurveTo(80, 70, 96, 88, 92, 96); ctx.lineTo(8, 96); ctx.bezierCurveTo(4, 88, 20, 70, 30, 40); fillStroke(ctx, grad(ctx, 50, 70, 42, c));
      rrect(ctx, 84, 6, 4, 90, 2, '#2a2a2a'); P(ctx).moveTo(86, 8); ctx.quadraticCurveTo(60, 0, 56, 26); ctx.quadraticCurveTo(66, 12, 86, 16); fillStroke(ctx, '#c8c8d8');
      P(ctx).moveTo(28, 44); ctx.bezierCurveTo(26, 6, 74, 6, 72, 44); ctx.closePath(); fillStroke(ctx, shade(c, -0.3));
      ell(ctx, 50, 34, 14, 12, '#0a0510', null); glowEyes(ctx, 50, 34, 6, c2);
      P(ctx).moveTo(34, 20); ctx.quadraticCurveTo(18, 14, 20, -2); ctx.quadraticCurveTo(28, 10, 40, 14); fillStroke(ctx, '#1a1020');
      P(ctx).moveTo(66, 20); ctx.quadraticCurveTo(82, 14, 80, -2); ctx.quadraticCurveTo(72, 10, 60, 14); fillStroke(ctx, '#1a1020');
      break;
    }
    case 'spider': {
      for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const bx = 50 + sd * 12, by2 = 70 + i * 4; P(ctx).moveTo(bx, by2); ctx.quadraticCurveTo(50 + sd * (34 + i * 2), 48 + i * 8, 50 + sd * (30 + i * 5), 94); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = shade(c, -0.15); ctx.lineWidth = 2.8; ctx.stroke(); }
      ell(ctx, 50, 62, 22, 18, grad(ctx, 50, 60, 22, c)); P(ctx).moveTo(40, 54); ctx.lineTo(60, 54); ctx.lineTo(50, 70); ctx.closePath(); fillStroke(ctx, c2, null);
      ell(ctx, 50, 80, 14, 11, grad(ctx, 50, 78, 14, shade(c, 0.1)));
      for (const [ex, ey] of [[44, 78], [56, 78], [47, 73], [53, 73]]) circ(ctx, ex, ey, 2.6, c2, null);
      line(ctx, 45, 88, 42, 94, OUT, 2.5); line(ctx, 55, 88, 58, 94, OUT, 2.5);
      break;
    }
    case 'skeleton': {
      const bone = c, j = shade(c, -0.25);
      rrect(ctx, 44, 74, 4, 20, 2, bone); rrect(ctx, 52, 74, 4, 20, 2, bone); ell(ctx, 45, 94, 6, 3, bone); ell(ctx, 55, 94, 6, 3, bone);
      rrect(ctx, 47, 50, 6, 26, 2, bone); for (let i = 0; i < 3; i++) P(ctx).ellipse(50, 56 + i * 6, 12 - i * 2, 3.5, 0, 0, TAU), fillStroke(ctx, bone, OUT, 2);
      ell(ctx, 50, 75, 10, 4, j);
      line(ctx, 38, 52, 30, 72, OUT, 6); line(ctx, 38, 52, 30, 72, bone, 3.5); line(ctx, 62, 52, 70, 72, OUT, 6); line(ctx, 62, 52, 70, 72, bone, 3.5);
      circ(ctx, 50, 34, 16, grad(ctx, 50, 32, 16, bone)); rrect(ctx, 42, 42, 16, 8, 3, bone);
      ell(ctx, 44, 34, 4.5, 5, '#1a1020', null); ell(ctx, 56, 34, 4.5, 5, '#1a1020', null); glowEyes(ctx, 50, 34, 6, c2); poly(ctx, [48, 41, 52, 41, 50, 37], '#1a1020', null);
      for (let i = 0; i < 4; i++) line(ctx, 45 + i * 3.4, 44, 45 + i * 3.4, 49, OUT, 1.2);
      if (s.pick) { line(ctx, 72, 78, 80, 40, '#6a4a2a', 4); P(ctx).moveTo(66, 40); ctx.quadraticCurveTo(80, 30, 94, 44); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#a8b4c0'; ctx.lineWidth = 3.5; ctx.stroke(); }
      if (s.bow) drawWeapon(ctx, 'arco', '#6a4a2a', 26, 66, 0.1, 0.7);
      if (s.shield) { ell(ctx, 28, 70, 11, 14, grad(ctx, 28, 68, 12, c2)); circ(ctx, 28, 70, 3, '#ffd04a'); drawWeapon(ctx, 'espada', '#c8d0d8', 72, 76, 0.4, 0.6); }
      if (s.hat) { poly(ctx, [30, 24, 70, 24, 56, 0, 64, -8, 50, 4], c2); ell(ctx, 50, 24, 22, 5, shade(c2, -0.2)); }
      break;
    }
    case 'frog': {
      ell(ctx, 30, 88, 13, 7, c); ell(ctx, 70, 88, 13, 7, c);
      ell(ctx, 50, 72, 30, 22, grad(ctx, 50, 70, 30, c)); ell(ctx, 50, 80, 20, 12, c2, null);
      circ(ctx, 36, 50, 10, c); circ(ctx, 64, 50, 10, c); circ(ctx, 36, 50, 6, '#fff', null); circ(ctx, 64, 50, 6, '#fff', null); circ(ctx, 37, 51, 3, OUT, null); circ(ctx, 63, 51, 3, OUT, null);
      P(ctx).moveTo(34, 68); ctx.quadraticCurveTo(50, 78, 66, 68); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke(); blush(ctx, 50, 66, 20);
      if (s.boss || s.crown) { for (let i = 0; i < 5; i++) circ(ctx, 34 + i * 8, 62 + (i % 2) * 4, 2.4, shade(c, -0.3), null); }
      break;
    }
    case 'snake': {
      P(ctx).moveTo(20, 92); ctx.bezierCurveTo(10, 70, 40, 74, 50, 86); ctx.bezierCurveTo(60, 98, 86, 92, 80, 76); ctx.bezierCurveTo(76, 62, 60, 64, 56, 54);
      ctx.strokeStyle = OUT; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 12.5; ctx.stroke(); ctx.strokeStyle = c2; ctx.lineWidth = 4; ctx.setLineDash([4, 6]); ctx.stroke(); ctx.setLineDash([]);
      if (s.boss) { for (const [hx2, hy2] of [[34, 40], [70, 34]]) { line(ctx, 56, 56, hx2, hy2 + 8, OUT, 12); line(ctx, 56, 56, hx2, hy2 + 8, c, 8); ell(ctx, hx2, hy2, 10, 8, grad(ctx, hx2, hy2, 10, c)); eyes(ctx, hx2, hy2 - 2, 4, 2.4, '#ff2a2a', true); } }
      ell(ctx, 54, 44, 14, 11, grad(ctx, 54, 42, 14, c)); eyes(ctx, 54, 41, 6, 3, '#ffd04a', true);
      line(ctx, 54, 54, 54, 60, '#ff4a6a', 2); line(ctx, 54, 60, 51, 63, '#ff4a6a', 1.5); line(ctx, 54, 60, 57, 63, '#ff4a6a', 1.5);
      break;
    }
    case 'bee': {
      ell(ctx, 36, 44, 14, 9, 'rgba(230,245,255,.8)', OUT, 2, -0.6); ell(ctx, 64, 44, 14, 9, 'rgba(230,245,255,.8)', OUT, 2, 0.6);
      ell(ctx, 56, 72, 20, 15, grad(ctx, 56, 70, 20, c)); for (const dx of [50, 60]) { P(ctx).rect(dx, 58, 4, 28); ctx.save(); ctx.clip(); ell(ctx, 56, 72, 19, 14, c2, null); ctx.restore(); }
      poly(ctx, [74, 74, 88, 78, 74, 80], '#2a2a2a'); circ(ctx, 36, 62, 13, grad(ctx, 36, 60, 13, c));
      eyes(ctx, 36, 60, 6, 3.4); line(ctx, 32, 50, 26, 38, OUT, 2); line(ctx, 40, 50, 44, 38, OUT, 2); circ(ctx, 26, 38, 2.5, OUT, null); circ(ctx, 44, 38, 2.5, OUT, null);
      line(ctx, 48, 86, 46, 92, OUT, 2); line(ctx, 58, 86, 58, 93, OUT, 2);
      break;
    }
    case 'boar': {
      ell(ctx, 32, 90, 6, 6, shade(c, -0.2)); ell(ctx, 66, 90, 6, 6, shade(c, -0.2));
      ell(ctx, 54, 70, 32, 22, grad(ctx, 54, 68, 32, c)); for (let i = 0; i < 6; i++) poly(ctx, [48 + i * 6, 50, 52 + i * 6, 40 - (i % 2) * 4, 56 + i * 6, 50], shade(c, -0.3), null);
      ell(ctx, 26, 70, 16, 14, grad(ctx, 26, 68, 16, c)); ell(ctx, 16, 76, 8, 6, c2); circ(ctx, 13, 76, 1.6, OUT, null); circ(ctx, 19, 76, 1.6, OUT, null);
      P(ctx).moveTo(20, 82); ctx.quadraticCurveTo(14, 84, 12, 72); fillStroke(ctx, '#fff8e8', OUT, 1.6); eyes(ctx, 28, 64, 5, 2.8, OUT, true);
      poly(ctx, [30, 56, 36, 48, 38, 60], shade(c, -0.2));
      break;
    }
    case 'goblin': {
      rrect(ctx, 40, 78, 8, 16, 3, shade(c2, -0.2)); rrect(ctx, 52, 78, 8, 16, 3, shade(c2, -0.2));
      rrect(ctx, 36, 58, 28, 26, 8, c2); line(ctx, 36, 70, 64, 70, shade(c2, -0.4), 2);
      circ(ctx, 34, 72, 5, c); circ(ctx, 66, 72, 5, c);
      poly(ctx, [30, 40, 8, 30, 26, 48], c); poly(ctx, [70, 40, 92, 30, 74, 48], c);
      circ(ctx, 50, 44, 19, grad(ctx, 50, 42, 19, c)); eyes(ctx, 50, 42, 8, 3.6, '#ffd04a', true); ell(ctx, 50, 50, 4, 3, shade(c, -0.2), null);
      P(ctx).moveTo(42, 56); ctx.lineTo(58, 56); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); poly(ctx, [44, 56, 46, 60, 48, 56], '#fff', null); poly(ctx, [52, 56, 54, 60, 56, 56], '#fff', null);
      if (s.spear) { line(ctx, 74, 94, 82, 14, '#6a4a2a', 4); poly(ctx, [78, 18, 86, 18, 82, 4], '#c8d0d8'); }
      else if (!s.hat) drawWeapon(ctx, 'maca', '#8a6a4a', 72, 76, 0.5, 0.6);
      if (s.hat) { P(ctx).moveTo(30, 34); ctx.lineTo(70, 34); ctx.lineTo(54, 6); fillStroke(ctx, '#8a3a4a'); circ(ctx, 54, 6, 4, '#ffd04a'); line(ctx, 74, 94, 78, 30, '#6a4a2a', 3.5); circ(ctx, 78, 28, 6, '#ff6a3a'); }
      break;
    }
    case 'wisp': {
      ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 18;
      P(ctx).moveTo(50, 18); ctx.bezierCurveTo(78, 40, 76, 80, 50, 84); ctx.bezierCurveTo(24, 80, 22, 40, 50, 18); ctx.fillStyle = shade(c, -0.05); ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore();
      P(ctx).moveTo(50, 34); ctx.bezierCurveTo(66, 48, 64, 76, 50, 78); ctx.bezierCurveTo(36, 76, 34, 48, 50, 34); ctx.fillStyle = c2; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
      ell(ctx, 44, 62, 3, 4.5, OUT, null); ell(ctx, 56, 62, 3, 4.5, OUT, null); smile(ctx, 50, 69, 3);
      for (const [px, py] of [[30, 84], [70, 80], [50, 92]]) circ(ctx, px, py, 3, c, null);
      break;
    }
    case 'penguin': {
      ell(ctx, 42, 93, 8, 4, '#ffa83a'); ell(ctx, 58, 93, 8, 4, '#ffa83a');
      ell(ctx, 50, 66, 24, 28, grad(ctx, 50, 62, 26, c)); ell(ctx, 50, 72, 16, 21, '#fff', null);
      ell(ctx, 26, 70, 6, 15, c, OUT, 2.4, 0.3); ell(ctx, 74, 70, 6, 15, c, OUT, 2.4, -0.3);
      eyes(ctx, 50, 52, 8, 3.6); poly(ctx, [44, 58, 56, 58, 50, 64], '#ffa83a'); blush(ctx, 50, 60, 14);
      if (c2 !== '#ffffff') { ell(ctx, 50, 64, 13, 4, c2, null); }
      break;
    }
    case 'worm': {
      for (let i = 0; i < 6; i++) { const x = 16 + i * 12, y = 84 - Math.sin(i * 0.9) * 10 - (i === 5 ? 18 : 0); ell(ctx, x, y, 13 - i * 0.5, 11 - i * 0.3, grad(ctx, x, y - 2, 13, i % 2 ? c : shade(c, 0.08))); }
      const hx2 = 76, hy2 = 56; circ(ctx, hx2, hy2, 15, grad(ctx, hx2, hy2, 15, c)); circ(ctx, hx2 + 4, hy2 + 4, 8, '#3a1a1a', null);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; poly(ctx, [hx2 + 4 + Math.cos(a) * 8, hy2 + 4 + Math.sin(a) * 8, hx2 + 4 + Math.cos(a + 0.3) * 4, hy2 + 4 + Math.sin(a + 0.3) * 4, hx2 + 4 + Math.cos(a - 0.3) * 4, hy2 + 4 + Math.sin(a - 0.3) * 4], '#fff8e8', null); }
      glowEyes(ctx, hx2 - 4, hy2 - 8, 5, c2);
      break;
    }
    case 'angel': {
      for (const sd of [-1, 1]) { P(ctx).moveTo(50, 50); ctx.bezierCurveTo(50 + sd * 30, 20, 50 + sd * 52, 30, 50 + sd * 48, 66); ctx.bezierCurveTo(50 + sd * 40, 58, 50 + sd * 30, 66, 50 + sd * 22, 60); ctx.closePath(); fillStroke(ctx, grad(ctx, 50 + sd * 30, 44, 30, c === '#2a1a3a' || c === '#3a2a4a' ? '#4a3a5a' : '#ffffff')); }
      poly(ctx, [36, 56, 64, 56, 72, 94, 28, 94], grad(ctx, 50, 74, 30, c)); line(ctx, 50, 58, 50, 92, c2, 2.5);
      circ(ctx, 50, 42, 15, '#ffe0c8'); P(ctx).arc(50, 40, 16, Math.PI, TAU); fillStroke(ctx, c2 === '#ffd04a' ? '#ffe8a0' : c2);
      eyes(ctx, 50, 44, 6, 3.2, s.boss ? '#ff2a4a' : '#3a5a9a'); blush(ctx, 50, 49, 10);
      P(ctx).ellipse(50, 18, 13, 4, 0, 0, TAU); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd04a'; ctx.shadowBlur = 8; ctx.stroke(); ctx.shadowBlur = 0;
      break;
    }
    case 'deer': {
      for (const x of [30, 40, 62, 72]) rrect(ctx, x - 3, 70, 6, 24, 3, shade(c, -0.2));
      ell(ctx, 52, 66, 28, 15, grad(ctx, 52, 62, 28, c)); for (const [x, y] of [[44, 60], [56, 64], [62, 58]]) circ(ctx, x, y, 2.5, c2, null);
      ell(ctx, 80, 62, 5, 4, c2, null); rrect(ctx, 22, 40, 12, 26, 5, c);
      ell(ctx, 24, 38, 13, 11, grad(ctx, 24, 36, 13, c)); ell(ctx, 14, 42, 6, 5, shade(c, 0.15)); circ(ctx, 10, 42, 2, OUT, null);
      eyes(ctx, 26, 35, 5, 3); ell(ctx, 36, 28, 7, 3.5, c, OUT, 2, -0.6);
      for (const sd of [-1, 1]) { line(ctx, 24 + sd * 5, 28, 24 + sd * 12, 8, s.glow || '#8a6a4a', 3); line(ctx, 24 + sd * 9, 18, 24 + sd * 18, 14, s.glow || '#8a6a4a', 2.5); }
      if (s.glow) { ctx.save(); ctx.shadowColor = s.glow; ctx.shadowBlur = 10; circ(ctx, 24, 6, 2, s.glow, null); ctx.restore(); }
      break;
    }
    case 'bear': {
      ell(ctx, 34, 90, 10, 7, shade(c, -0.2)); ell(ctx, 66, 90, 10, 7, shade(c, -0.2));
      ell(ctx, 50, 68, 28, 24, grad(ctx, 50, 64, 28, c)); ell(ctx, 50, 74, 16, 14, c2, null);
      ell(ctx, 24, 70, 8, 12, c, OUT, 2.4, 0.3); ell(ctx, 76, 70, 8, 12, c, OUT, 2.4, -0.3);
      circ(ctx, 34, 26, 8, c); circ(ctx, 66, 26, 8, c); circ(ctx, 34, 26, 4, c2, null); circ(ctx, 66, 26, 4, c2, null);
      circ(ctx, 50, 40, 20, grad(ctx, 50, 38, 20, c)); ell(ctx, 50, 48, 9, 7, c2); circ(ctx, 50, 45, 3, OUT, null);
      eyes(ctx, 50, 37, 8, 3.2, OUT, !!s.angry); if (s.pot) { rrect(ctx, 60, 72, 16, 14, 4, '#e8a92a'); rrect(ctx, 58, 70, 20, 4, 2, '#c8862a'); }
      break;
    }
    case 'fish': {
      P(ctx).moveTo(14, 60); ctx.lineTo(2, 44); ctx.lineTo(4, 76); ctx.closePath(); fillStroke(ctx, shade(c, -0.15));
      ell(ctx, 50, 60, 38, 22, grad(ctx, 50, 56, 36, c)); ell(ctx, 54, 68, 26, 10, c2, null);
      poly(ctx, [40, 40, 56, 24, 62, 42], shade(c, -0.15)); poly(ctx, [48, 76, 56, 90, 62, 76], shade(c, -0.15));
      circ(ctx, 74, 54, 6, '#fff'); circ(ctx, 75, 54, 3, OUT, null);
      if (s.teeth) { P(ctx).moveTo(78, 66); ctx.lineTo(90, 64); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); for (let i = 0; i < 3; i++) poly(ctx, [80 + i * 3.5, 65, 82 + i * 3.5, 70, 84 + i * 3.5, 65], '#fff', null); }
      else smile(ctx, 82, 64, 3);
      if (s.lure) { line(ctx, 66, 40, 80, 18, OUT, 2); ctx.save(); ctx.shadowColor = s.lure; ctx.shadowBlur = 12; circ(ctx, 82, 16, 5, s.lure, null); ctx.restore(); }
      if (s.fin) poly(ctx, [36, 40, 58, 6, 66, 42], shade(c, -0.25));
      break;
    }
    case 'monkey': {
      P(ctx).moveTo(70, 80); ctx.bezierCurveTo(96, 80, 96, 50, 84, 44); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 3.5; ctx.stroke();
      ell(ctx, 40, 90, 7, 5, shade(c, -0.2)); ell(ctx, 60, 90, 7, 5, shade(c, -0.2));
      ell(ctx, 50, 72, 18, 18, grad(ctx, 50, 70, 18, c)); ell(ctx, 50, 76, 10, 11, c2, null);
      ell(ctx, 30, 66, 5, 14, c, OUT, 2.4, 0.5); ell(ctx, 70, 66, 5, 14, c, OUT, 2.4, -0.5);
      circ(ctx, 30, 40, 8, c2); circ(ctx, 70, 40, 8, c2); circ(ctx, 50, 42, 19, grad(ctx, 50, 40, 19, c)); ell(ctx, 50, 48, 13, 10, c2);
      eyes(ctx, 50, 42, 7, 3.4, OUT, !!s.angry); smile(ctx, 50, 52, 4);
      if (s.big) { ell(ctx, 50, 66, 26, 10, shade(c, -0.15), null); }
      if (s.banana) { P(ctx).moveTo(74, 58); ctx.quadraticCurveTo(86, 52, 84, 40); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 6; ctx.stroke(); }
      break;
    }
    case 'flytrap': {
      rrect(ctx, 46, 54, 8, 36, 4, '#4a8a3a'); ell(ctx, 34, 84, 14, 6, '#5ab84a', OUT, 2, -0.3); ell(ctx, 66, 84, 14, 6, '#5ab84a', OUT, 2, 0.3);
      P(ctx).moveTo(20, 46); ctx.quadraticCurveTo(50, 70, 80, 46); ctx.quadraticCurveTo(50, 58, 20, 46); fillStroke(ctx, grad(ctx, 50, 52, 30, c));
      P(ctx).moveTo(20, 42); ctx.quadraticCurveTo(50, 2, 80, 42); ctx.quadraticCurveTo(50, 36, 20, 42); fillStroke(ctx, grad(ctx, 50, 26, 30, c));
      P(ctx).moveTo(24, 44); ctx.quadraticCurveTo(50, 50, 76, 44); ctx.quadraticCurveTo(50, 40, 24, 44); fillStroke(ctx, c2, OUT, 1.6);
      for (let i = 0; i < 6; i++) { poly(ctx, [26 + i * 9, 40, 29 + i * 9, 46, 32 + i * 9, 40], '#fff', null); }
      glowEyes(ctx, 50, 26, 8, '#ffd04a');
      for (let i = 0; i < 5; i++) poly(ctx, [24 + i * 13, 14 + Math.abs(i - 2) * 6, 26 + i * 13, 6 + Math.abs(i - 2) * 6, 28 + i * 13, 14 + Math.abs(i - 2) * 6], shade(c, -0.2), null);
      break;
    }
    case 'snail': {
      ell(ctx, 50, 86, 38, 9, grad(ctx, 50, 86, 38, c2)); P(ctx).moveTo(22, 84); ctx.quadraticCurveTo(14, 60, 20, 50); ctx.lineTo(28, 52); ctx.quadraticCurveTo(26, 70, 32, 82); fillStroke(ctx, c2);
      line(ctx, 20, 50, 14, 34, OUT, 2); line(ctx, 26, 50, 28, 34, OUT, 2); circ(ctx, 14, 33, 3.5, c2); circ(ctx, 28, 33, 3.5, c2); circ(ctx, 14, 33, 1.5, OUT, null); circ(ctx, 28, 33, 1.5, OUT, null);
      circ(ctx, 58, 60, 26, grad(ctx, 58, 56, 26, c)); P(ctx); for (let a = 0; a < 12; a += 0.2) { const rr = 24 - a * 1.9; ctx.lineTo(58 + Math.cos(a) * rr, 60 + Math.sin(a) * rr); } ctx.strokeStyle = shade(c, -0.35); ctx.lineWidth = 2.5; ctx.stroke();
      if (s.crystal) { poly(ctx, [52, 36, 58, 14, 64, 36], '#e0fbff'); poly(ctx, [66, 40, 76, 24, 74, 44], '#bff3ff'); }
      break;
    }
    case 'eye': {
      ctx.save(); ctx.shadowColor = c2; ctx.shadowBlur = 14; circ(ctx, 50, 50, 30, grad(ctx, 50, 46, 30, c)); ctx.restore();
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; P(ctx).moveTo(50 + Math.cos(a) * 26, 50 + Math.sin(a) * 26); ctx.quadraticCurveTo(50 + Math.cos(a + 0.4) * 44, 50 + Math.sin(a + 0.4) * 44, 50 + Math.cos(a) * 50, 50 + Math.sin(a) * 50); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = shade(c, -0.1); ctx.lineWidth = 3; ctx.stroke(); }
      ell(ctx, 50, 50, 20, 15, '#fff'); circ(ctx, 50, 50, 10, c2); circ(ctx, 50, 50, 4.5, OUT, null); circ(ctx, 46, 46, 2.5, '#fff', null);
      P(ctx).arc(50, 50, 22, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case 'scarecrow': {
      line(ctx, 50, 50, 50, 96, '#6a4a2a', 5); line(ctx, 18, 60, 82, 60, '#6a4a2a', 5);
      poly(ctx, [34, 54, 66, 54, 72, 86, 28, 86], c); for (let i = 0; i < 5; i++) line(ctx, 30 + i * 10, 86, 28 + i * 10, 94, '#e8c06a', 2.5);
      rrect(ctx, 40, 62, 8, 8, 1, shade(c, 0.2), OUT, 1.5); rrect(ctx, 54, 72, 9, 7, 1, c2, OUT, 1.5);
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line(ctx, 50 + sd * 32, 60, 50 + sd * (36 + i * 3), 54 + i * 6, '#e8c06a', 2);
      circ(ctx, 50, 38, 16, '#f0e0b0'); line(ctx, 44, 34, 48, 38, OUT, 2.5); line(ctx, 48, 34, 44, 38, OUT, 2.5); line(ctx, 52, 34, 56, 38, OUT, 2.5); line(ctx, 56, 34, 52, 38, OUT, 2.5);
      P(ctx).moveTo(42, 45); for (let i = 0; i < 5; i++) ctx.lineTo(43 + i * 3.5, 45 + (i % 2) * 3); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
      P(ctx).moveTo(26, 30); ctx.lineTo(74, 30); ctx.lineTo(60, 26); ctx.lineTo(54, 6); ctx.lineTo(44, 12); ctx.lineTo(40, 26); ctx.closePath(); fillStroke(ctx, s.dark ? '#3a2a3a' : '#c8a06a');
      if (s.dark) glowEyes(ctx, 50, 36, 6, '#ff4a4a');
      break;
    }
    case 'elemental': {
      ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 16;
      P(ctx).moveTo(50, 96); ctx.bezierCurveTo(30, 90, 34, 70, 40, 62); ctx.lineTo(60, 62); ctx.bezierCurveTo(66, 70, 70, 90, 50, 96); ctx.fillStyle = shade(c, -0.1); ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
      ell(ctx, 50, 54, 20, 18, grad(ctx, 50, 50, 20, c));
      for (const sd of [-1, 1]) { P(ctx).moveTo(50 + sd * 16, 50); ctx.quadraticCurveTo(50 + sd * 36, 44, 50 + sd * 34, 66); ctx.quadraticCurveTo(50 + sd * 26, 56, 50 + sd * 16, 60); fillStroke(ctx, c); circ(ctx, 50 + sd * 34, 68, 6, c2, null); }
      circ(ctx, 50, 28, 15, grad(ctx, 50, 26, 15, c)); ctx.restore();
      for (let i = 0; i < 5; i++) { const x = 38 + i * 6; poly(ctx, [x - 3, 20, x, 4 + Math.abs(i - 2) * 4, x + 3, 20], c2, null); }
      glowEyes(ctx, 50, 28, 6, c2); circ(ctx, 50, 54, 5, c2, null);
      break;
    }
    case 'mimic': {
      rrect(ctx, 18, 58, 64, 34, 6, grad(ctx, 50, 72, 34, c)); rrect(ctx, 18, 58, 64, 6, 2, c2, OUT, 1.6); rrect(ctx, 46, 62, 8, 10, 2, c2, OUT, 1.6);
      P(ctx).moveTo(18, 56); ctx.lineTo(82, 56); ctx.lineTo(86, 24); ctx.quadraticCurveTo(50, 14, 14, 24); ctx.closePath(); fillStroke(ctx, grad(ctx, 50, 36, 34, shade(c, 0.1)));
      rrect(ctx, 14, 22, 72, 5, 2, c2, OUT, 1.4);
      P(ctx).moveTo(22, 56); ctx.lineTo(78, 56); ctx.lineTo(74, 62); ctx.lineTo(26, 62); fillStroke(ctx, '#5a1a2a', OUT, 1.5);
      for (let i = 0; i < 8; i++) { poly(ctx, [24 + i * 7, 56, 27 + i * 7, 63, 30 + i * 7, 56], '#fff', null); }
      P(ctx).moveTo(46, 62); ctx.quadraticCurveTo(52, 80, 60, 74); ctx.strokeStyle = '#ff5a7a'; ctx.lineWidth = 5; ctx.stroke();
      glowEyes(ctx, 50, 44, 12, '#ffd04a');
      break;
    }
    case 'cat': {
      P(ctx).moveTo(70, 84); ctx.bezierCurveTo(92, 86, 94, 58, 82, 50); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 4.5; ctx.stroke();
      if (s.tails) { P(ctx).moveTo(66, 84); ctx.bezierCurveTo(96, 76, 90, 40, 74, 38); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 4.5; ctx.stroke(); }
      ell(ctx, 50, 74, 20, 18, grad(ctx, 50, 72, 20, c)); ell(ctx, 50, 80, 11, 10, c2, null);
      ell(ctx, 40, 92, 6, 4, c); ell(ctx, 60, 92, 6, 4, c);
      poly(ctx, [30, 44, 30, 18, 46, 34], c); poly(ctx, [70, 44, 70, 18, 54, 34], c); poly(ctx, [33, 38, 33, 25, 41, 33], c2, null); poly(ctx, [67, 38, 67, 25, 59, 33], c2, null);
      circ(ctx, 50, 46, 20, grad(ctx, 50, 44, 20, c)); eyes(ctx, 50, 46, 8, 4, s.glow || '#4a8a4a'); poly(ctx, [48, 53, 52, 53, 50, 55], '#ff8ab8', null);
      for (const sd of [-1, 1]) { line(ctx, 50 + sd * 10, 54, 50 + sd * 22, 52, OUT, 1.2); line(ctx, 50 + sd * 10, 56, 50 + sd * 22, 58, OUT, 1.2); }
      if (s.flower) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circ(ctx, 64 + Math.cos(a) * 4, 30 + Math.sin(a) * 4, 3.5, '#ffb3d0', OUT, 1); } circ(ctx, 64, 30, 2, '#ffd04a', null); }
      break;
    }
    case 'pirate': {
      rrect(ctx, 40, 76, 8, 18, 3, '#3a2a2a'); rrect(ctx, 52, 76, 8, 18, 3, '#3a2a2a');
      rrect(ctx, 34, 52, 32, 28, 8, c2); for (let i = 0; i < 3; i++) line(ctx, 36, 58 + i * 7, 64, 58 + i * 7, '#f0f0f0', 2);
      rrect(ctx, 33, 74, 34, 5, 2, '#6a4a2a', null); circ(ctx, 50, 76, 3, '#ffd04a', null);
      ell(ctx, 30, 64, 5, 10, c2, OUT, 2.4, 0.3); circ(ctx, 72, 64, 5, c);
      line(ctx, 72, 64, 86, 30, '#c8d0d8', 4); rrect(ctx, 68, 60, 10, 3, 1, '#c9a23a', null);
      circ(ctx, 50, 38, 16, grad(ctx, 50, 36, 16, c));
      if (s.ghost) glowEyes(ctx, 50, 38, 6, '#8affd0'); else { circ(ctx, 44, 38, 4.5, OUT, null); circ(ctx, 56, 38, 4.5, OUT, null); }
      for (let i = 0; i < 4; i++) rrect(ctx, 43 + i * 4, 46, 3, 5, 1, '#f0ead8', OUT, 1);
      P(ctx).moveTo(28, 28); ctx.quadraticCurveTo(50, 32, 72, 28); ctx.quadraticCurveTo(62, 10, 50, 8); ctx.quadraticCurveTo(38, 10, 28, 28); fillStroke(ctx, '#2a2a3a'); circ(ctx, 50, 20, 3.5, '#f0f0f0', null);
      if (s.ghost) { ctx.globalAlpha = 0.25; circ(ctx, 50, 56, 40, '#8affd0', null); ctx.globalAlpha = 1; }
      break;
    }
    case 'giant': {
      rrect(ctx, 30, 72, 16, 24, 5, shade(c, -0.25)); rrect(ctx, 54, 72, 16, 24, 5, shade(c, -0.25));
      rrect(ctx, 22, 36, 56, 42, 14, grad(ctx, 50, 52, 36, c)); rrect(ctx, 24, 64, 52, 10, 4, c2);
      ell(ctx, 14, 56, 9, 18, c, OUT, 2.4, 0.2); ell(ctx, 86, 56, 9, 18, c, OUT, 2.4, -0.2);
      if (s.club) { P(ctx).moveTo(86, 70); ctx.lineTo(94, 20); ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#8a5a32'; ctx.stroke(); circ(ctx, 94, 18, 9, '#8a5a32'); }
      circ(ctx, 50, 26, 16, grad(ctx, 50, 24, 16, c));
      if (s.cyclops) { circ(ctx, 50, 24, 8, '#fff'); circ(ctx, 50, 24, 4, OUT, null); } else eyes(ctx, 50, 24, 7, 3.2, OUT, true);
      poly(ctx, [42, 34, 46, 38, 50, 34, 54, 38, 58, 34], '#fff', OUT, 1.2);
      if (s.horn) { poly(ctx, [40, 14, 36, 0, 46, 12], '#f0e0c0'); poly(ctx, [60, 14, 64, 0, 54, 12], '#f0e0c0'); }
      break;
    }
    case 'moth': {
      for (const sd of [-1, 1]) { ell(ctx, 50 + sd * 22, 44, 22, 16, grad(ctx, 50 + sd * 22, 44, 22, c), OUT, 2.4, sd * 0.4); ell(ctx, 50 + sd * 16, 66, 13, 10, grad(ctx, 50 + sd * 16, 66, 13, c2), OUT, 2.4, -sd * 0.3); circ(ctx, 50 + sd * 24, 44, 6, c2, OUT, 1.5); }
      ell(ctx, 50, 58, 7, 18, grad(ctx, 50, 56, 8, '#f4f0e0')); circ(ctx, 50, 38, 8, '#f4f0e0');
      for (const sd of [-1, 1]) { P(ctx).moveTo(50 + sd * 3, 32); ctx.quadraticCurveTo(50 + sd * 14, 16, 50 + sd * 18, 18); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); }
      eyes(ctx, 50, 38, 4, 2.2);
      break;
    }
    case 'automaton': {
      rrect(ctx, 34, 74, 12, 20, 3, shade(c, -0.25)); rrect(ctx, 54, 74, 12, 20, 3, shade(c, -0.25));
      rrect(ctx, 28, 40, 44, 38, 6, grad(ctx, 50, 56, 30, c)); circ(ctx, 50, 58, 8, c2, OUT, 2); ctx.save(); ctx.shadowColor = c2; ctx.shadowBlur = 10; circ(ctx, 50, 58, 4, '#fff', null); ctx.restore();
      for (const [x, y] of [[32, 44], [68, 44], [32, 74], [68, 74]]) circ(ctx, x, y, 2, shade(c, -0.4), null);
      rrect(ctx, 14, 42, 12, 30, 4, c); rrect(ctx, 74, 42, 12, 30, 4, c); rrect(ctx, 12, 70, 16, 8, 3, shade(c, -0.2)); rrect(ctx, 72, 70, 16, 8, 3, shade(c, -0.2));
      rrect(ctx, 36, 16, 28, 24, 6, grad(ctx, 50, 26, 16, c)); rrect(ctx, 40, 24, 20, 7, 3, '#1a1a2a', null); ctx.save(); ctx.shadowColor = c2; ctx.shadowBlur = 8; rrect(ctx, 42, 26, 16, 3, 1, c2, null); ctx.restore();
      line(ctx, 50, 16, 50, 6, OUT, 2); circ(ctx, 50, 5, 3, c2);
      break;
    }
    default: circ(ctx, 50, 60, 30, c);
  }
  if (s.crown && s.t !== 'blob') { const cy = { frog: 36, bee: 46, goblin: 22, skeleton: 14, scorpion: 50, stump: 14, boar: 52, deer: 24, bear: 22, giant: 10, monkey: 22, cat: 28, mimic: 18, eye: 20, scarecrow: 8, fish: 34 }[s.t] || 24, cx = { bee: 36, boar: 26, deer: 24, fish: 56 }[s.t] || 50; poly(ctx, [cx - 14, cy, cx - 16, cy - 18, cx - 7, cy - 9, cx, cy - 22, cx + 7, cy - 9, cx + 16, cy - 18, cx + 14, cy], '#ffd34a'); circ(ctx, cx, cy - 6, 3, '#ff5a7a'); }
}
function makeMonsterCanvas(s, boss) {
  const S = boss ? 220 : 140;
  const c = makeCanvas(S, S + 10), ctx = c.getContext('2d');
  ctx.translate(0, 6);
  ctx.scale(S / 100, S / 100);
  if (s.t === 'dragon' || s.t === 'beast' || s.t === 'scorpion' || s.t === 'lizard' || s.t === 'giant' || s.t === 'deer' || s.t === 'eye') { ctx.translate(4, 0); ctx.scale(0.92, 0.92); }
  if (s.t === 'lord') { ctx.translate(0, 4); ctx.scale(1, 0.96); }
  drawMonster(ctx, s);
  return c;
}

// ---------------- Ícones de itens ----------------
const _iconCache = {}, _iconCanvas = {};
function itemIconCanvas(id) { if (!_iconCanvas[id]) itemIcon(id); return _iconCanvas[id]; }
function itemIcon(id) {
  if (_iconCache[id]) return _iconCache[id];
  const it = ITEMS[id]; const ic = it.icon || {};
  const c = makeCanvas(48, 48), ctx = c.getContext('2d');
  ctx.translate(24, 24);
  const col = ic.c;
  switch (ic.t) {
    case 'potion':
      rrect(ctx, -4, -18, 8, 6, 2, '#c9a26a'); P(ctx).moveTo(-5, -12); ctx.lineTo(5, -12); ctx.lineTo(5, -6); ctx.quadraticCurveTo(16, 0, 12, 12); ctx.quadraticCurveTo(0, 20, -12, 12); ctx.quadraticCurveTo(-16, 0, -5, -6); ctx.closePath();
      fillStroke(ctx, grad(ctx, 0, 4, 14, col)); ell(ctx, -5, 2, 3, 5, 'rgba(255,255,255,.7)', null, 0, 0.3); break;
    case 'fruit': circ(ctx, 0, 3, 13, grad(ctx, 0, 3, 13, col)); line(ctx, 0, -10, 2, -16, '#6a4a2a', 2.5); ell(ctx, 6, -14, 6, 3, '#5ab84a', OUT, 1.5, -0.4); break;
    case 'wing': P(ctx).moveTo(-14, 14); ctx.bezierCurveTo(-16, -10, 6, -20, 16, -16); ctx.bezierCurveTo(10, -6, 8, 6, -14, 14); fillStroke(ctx, grad(ctx, 0, 0, 16, col)); line(ctx, -12, 12, 10, -12, shade(col, -0.3), 1.5); break;
    case 'scroll': rrect(ctx, -12, -14, 24, 28, 3, col); line(ctx, -7, -6, 7, -6, '#8a6a4a', 1.5); line(ctx, -7, 0, 7, 0, '#8a6a4a', 1.5); line(ctx, -7, 6, 4, 6, '#8a6a4a', 1.5); circ(ctx, 0, 12, 4, '#d84a3a'); break;
    case 'armor': P(ctx).moveTo(-8, -16); ctx.lineTo(8, -16); ctx.lineTo(18, -10); ctx.lineTo(14, -2); ctx.lineTo(10, -4); ctx.lineTo(10, 16); ctx.lineTo(-10, 16); ctx.lineTo(-10, -4); ctx.lineTo(-14, -2); ctx.lineTo(-18, -10); ctx.closePath(); fillStroke(ctx, grad(ctx, 0, 0, 18, col)); break;
    case 'shield': P(ctx).moveTo(-14, -16); ctx.lineTo(14, -16); ctx.quadraticCurveTo(16, 6, 0, 18); ctx.quadraticCurveTo(-16, 6, -14, -16); fillStroke(ctx, grad(ctx, 0, 0, 18, col)); line(ctx, 0, -12, 0, 14, shade(col, -0.35), 2.5); line(ctx, -10, -3, 10, -3, shade(col, -0.35), 2.5); break;
    case 'cape': P(ctx).moveTo(-10, -16); ctx.lineTo(10, -16); ctx.quadraticCurveTo(18, 4, 16, 18); ctx.quadraticCurveTo(0, 12, -16, 18); ctx.quadraticCurveTo(-18, 4, -10, -16); fillStroke(ctx, grad(ctx, 0, 0, 18, col)); rrect(ctx, -11, -18, 22, 5, 2, '#ffd04a'); break;
    case 'boots': rrect(ctx, -12, -16, 11, 26, 3, col); rrect(ctx, 2, -14, 11, 26, 3, shade(col, -0.1)); ell(ctx, -8, 12, 10, 5, shade(col, -0.2)); ell(ctx, 7, 14, 10, 5, shade(col, -0.25)); break;
    case 'herb': for (let i = -1; i <= 1; i++) ell(ctx, i * 7, -2 - Math.abs(i) * -4, 5, 13, grad(ctx, i * 7, 0, 12, col), OUT, 1.6, i * 0.5); line(ctx, 0, 8, 0, 16, '#6a4a2a', 2.5); break;
    case 'fish': P(ctx).moveTo(-16, 0); ctx.quadraticCurveTo(-4, -14, 10, -2); ctx.lineTo(18, -10); ctx.lineTo(16, 0); ctx.lineTo(18, 10); ctx.lineTo(10, 2); ctx.quadraticCurveTo(-4, 14, -16, 0); ctx.closePath(); fillStroke(ctx, grad(ctx, -4, -2, 16, col)); circ(ctx, -9, -2, 2.2, '#222', null); line(ctx, -2, -6, -2, 6, shade(col, -0.25), 1.5); break;
    case 'rod': line(ctx, -16, 18, 14, -18, '#5a3a1a', 4.5); line(ctx, -16, 18, 14, -18, col, 2.5); line(ctx, 14, -18, 14, 8, '#eeeeee', 1); circ(ctx, 14, 10, 3, '#ff4a4a'); rrect(ctx, -14, 8, 8, 6, 2, '#888'); break;
    case 'food': ell(ctx, 0, 8, 17, 6, '#f4f4f4'); ell(ctx, 0, 2, 13, 9, grad(ctx, 0, 0, 13, col)); circ(ctx, -4, -2, 2.5, 'rgba(255,255,255,.7)', null); break;
    case 'hat': ctx.save(); ctx.translate(0, 18); drawHat(ctx, ic.hat, 0, 0, 22, false); ctx.restore(); break;
    case 'ring': P(ctx).arc(0, 4, 11, 0, TAU); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#e8c04a'; ctx.lineWidth = 4; ctx.stroke(); circ(ctx, 0, -8, 6, grad(ctx, 0, -8, 6, col)); break;
    case 'essence': rrect(ctx, -13, -18, 26, 36, 4, '#f4ecd8'); rrect(ctx, -9, -14, 18, 18, 3, grad(ctx, 0, -5, 10, col), OUT, 1.5); line(ctx, -8, 9, 8, 9, '#8a6a4a', 1.5); line(ctx, -8, 13, 5, 13, '#8a6a4a', 1.5); break;
    case 'loot': {
      const k = ic.k || 0;
      if (k === 0) { P(ctx).moveTo(0, -16); ctx.quadraticCurveTo(14, 4, 0, 14); ctx.quadraticCurveTo(-14, 4, 0, -16); fillStroke(ctx, grad(ctx, 0, 2, 12, col)); }
      else if (k === 1) { P(ctx).moveTo(-14, 12); ctx.quadraticCurveTo(-12, -14, 14, -14); ctx.quadraticCurveTo(12, 12, -14, 12); fillStroke(ctx, grad(ctx, 0, 0, 14, col)); line(ctx, -12, 10, 10, -10, shade(col, -0.4), 1.5); }
      else if (k === 2) { poly(ctx, [0, -16, 10, -2, 4, 14, -6, 12, -10, -4], grad(ctx, 0, 0, 14, col)); }
      else if (k === 3) { ell(ctx, 0, 2, 14, 10, grad(ctx, 0, 2, 14, col)); ell(ctx, -4, -2, 4, 2, 'rgba(255,255,255,.6)', null); }
      else { rrect(ctx, -12, -12, 24, 24, 6, grad(ctx, 0, 0, 14, col)); }
      break;
    }
    default: {
      // armas
      const ang = ic.t === 'arco' ? 0.6 : 0.75;
      if (ic.t === 'soqueira' || ic.t === 'livro') { drawWeapon(ctx, ic.t, col, 0, 8, 0, 1); break; }
      ctx.translate(-2, 12); drawWeapon(ctx, ic.t, col, 0, 0, ang, ic.t === 'adaga' || ic.t === 'katar' || ic.t === 'pistola' ? 0.85 : ic.t === 'arco' ? 0.6 : ic.t === 'chicote' ? 0.62 : ic.t === 'lanca' ? 0.45 : ic.t === 'instrumento' ? 0.55 : 0.55);
    }
  }
  const url = c.toDataURL();
  _iconCache[id] = url; _iconCanvas[id] = c;
  return url;
}

// ---------------- Ícones de habilidades ----------------
const _skillIconCache = {};
function skillIcon(id) {
  if (_skillIconCache[id]) return _skillIconCache[id];
  const sk = SKILLS[id];
  const c = makeCanvas(48, 48), ctx = c.getContext('2d');
  const col = sk.elem ? ELEM[sk.elem].c : sk.type === 'passive' ? '#9ad08a' : sk.type === 'buff' ? '#ffb43b' : '#d8d8e8';
  const g = ctx.createLinearGradient(0, 0, 48, 48); g.addColorStop(0, shade(col, 0.3)); g.addColorStop(1, shade(col, -0.45));
  rrect(ctx, 2, 2, 44, 44, 8, g, OUT, 2);
  ctx.translate(24, 24); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const L = (a, b, c2, d) => { P(ctx).moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); };
  switch (sk.icon) {
    case 'heal': ctx.fillRect(-4, -12, 8, 24); ctx.fillRect(-12, -4, 24, 8); break;
    case 'dagger': L(-10, 10, 10, -10); L(-12, 4, -4, 12); L(-2, 12, 12, -2); break;
    case 'coin': P(ctx).arc(0, 0, 12, 0, TAU); ctx.stroke(); ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('z', 0, 1); break;
    case 'poison': P(ctx).moveTo(0, -14); ctx.quadraticCurveTo(12, 2, 0, 12); ctx.quadraticCurveTo(-12, 2, 0, -14); ctx.fill(); ctx.fillStyle = '#b04ad8'; P(ctx).arc(-2, 2, 3, 0, TAU); ctx.fill(); break;
    case 'shadow': P(ctx).arc(0, 0, 12, 0.5, Math.PI * 1.5); ctx.quadraticCurveTo(-2, 0, 6, 11); ctx.fill(); break;
    case 'star': P(ctx); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); break;
    case 'hammer': ctx.fillRect(-12, -12, 24, 10); ctx.fillRect(-2, -4, 5, 18); break;
    case 'slash': L(-12, 12, 12, -12); L(-6, 14, 14, -6); break;
    case 'eye': P(ctx).ellipse(0, 0, 13, 8, 0, 0, TAU); ctx.stroke(); P(ctx).arc(0, 0, 4, 0, TAU); ctx.fill(); break;
    case 'quake': L(-14, 8, -6, 0); L(-6, 0, 0, 8); L(0, 8, 6, -2); L(6, -2, 14, 8); L(-14, 13, 14, 13); break;
    case 'shield': P(ctx).moveTo(0, -13); ctx.lineTo(12, -8); ctx.quadraticCurveTo(12, 8, 0, 14); ctx.quadraticCurveTo(-12, 8, -12, -8); ctx.closePath(); ctx.stroke(); break;
    case 'fury': for (let i = 0; i < 3; i++) { P(ctx).moveTo(-8 + i * 8, 12); ctx.quadraticCurveTo(-14 + i * 8, 0, -6 + i * 8, -12); ctx.stroke(); } break;
    case 'dash': L(-12, 0, 12, 0); L(4, -8, 12, 0); L(4, 8, 12, 0); L(-12, -8, -4, -8); L(-12, 8, -4, 8); break;
    case 'fire': P(ctx).moveTo(0, -14); ctx.quadraticCurveTo(14, 2, 0, 14); ctx.quadraticCurveTo(-14, 2, 0, -14); ctx.fill(); break;
    case 'ice': P(ctx).moveTo(0, -14); ctx.lineTo(6, 0); ctx.lineTo(0, 14); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); break;
    case 'bolt': P(ctx).moveTo(4, -14); ctx.lineTo(-6, 2); ctx.lineTo(2, 2); ctx.lineTo(-4, 14); ctx.lineTo(8, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill(); break;
    case 'meteor': P(ctx).arc(4, 4, 7, 0, TAU); ctx.fill(); L(-12, -12, 0, 0); L(-6, -14, 4, -4); L(-14, -6, -4, 4); break;
    case 'arrow': L(-12, 12, 12, -12); L(12, -12, 4, -12); L(12, -12, 12, -4); L(-6, 12, 12, -6); break;
    case 'rain': for (let i = -2; i <= 2; i++) L(i * 6 - 3, -12, i * 6 + 3, 12); break;
    case 'pierce': L(-14, 0, 14, 0); L(6, -6, 14, 0); L(6, 6, 14, 0); P(ctx).arc(-4, 0, 5, 0, TAU); ctx.stroke(); break;
    case 'wind': for (let i = 0; i < 3; i++) { P(ctx).moveTo(-12, -8 + i * 8); ctx.quadraticCurveTo(6, -14 + i * 8, 12, -6 + i * 8); ctx.stroke(); } break;
    case 'bless': for (let i = 0; i < 8; i++) { const a = i * TAU / 8; L(Math.cos(a) * 5, Math.sin(a) * 5, Math.cos(a) * 13, Math.sin(a) * 13); } break;
    case 'holy': P(ctx).arc(0, 0, 7, 0, TAU); ctx.fill(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78; L(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * 15, Math.sin(a) * 15); } break;
    default: P(ctx).arc(0, 0, 8, 0, TAU); ctx.fill();
  }
  const url = c.toDataURL();
  _skillIconCache[id] = url;
  return url;
}
