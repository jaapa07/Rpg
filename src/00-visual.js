// ===== Estilo visual: "realista" (padrão) ou "desenho" (toon com contorno) =====
// Decidido antes de tudo, porque muda o espaço de cor de todas as cores e texturas do jogo.
let REAL = (() => {
  try { if (localStorage.getItem('ecosAurora.estilo') === 'desenho' || localStorage.getItem('ecosAurora.vis') === '2d') return false; } catch (e) { }
  try { const c = document.createElement('canvas').getContext('webgl2'); if (!c) return false; const x = c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; }
})();
if (REAL && window.THREE) {
  THREE.ColorManagement.legacyMode = false; // luz calculada em espaço linear
  const CT = THREE.CanvasTexture;
  THREE.CanvasTexture = class extends CT { constructor(...a) { super(...a); this.encoding = THREE.sRGBEncoding; } };
}
function setEstilo(real) {
  try { localStorage.setItem('ecosAurora.estilo', real ? 'realista' : 'desenho'); if (real) localStorage.setItem('ecosAurora.vis', '3d'); } catch (e) { }
  if (!G.running || G.save()) location.reload();
}
