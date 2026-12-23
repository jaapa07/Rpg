// ===== Os cinco heróis de Aurora: trajes completos (tools/blender/herois.py), escolha na criação e troca na ficha =====
const HEROIS = {
  via: { n: 'Viajante', d: 'Espadachim de estrada, de lenço azul e botas gastas.', look: { hair: '#35261f', hairStyle: 0, skin: '#f2c8a0', eye: '#6a5a58', face: 0, expr: 2 }, w: 'espada', wc: '#dfe8f0',
    o: { body: '#e4d8c2', trim: '#b87434', legs: '#37322f', boots: '#6e4528', scarf: '#2f4272', cape: '#27345e' } },
  cav: { n: 'Cavaleiro da Aurora', d: 'Túnica rubra, pele branca e ouro da antiga ordem.', look: { hair: '#f2b838', hairStyle: 1, skin: '#ffd9ba', eye: '#4a7ab0', face: 1, expr: 2 }, w: 'espada', wc: '#dfe8f0', sh: '#33323a',
    o: { body: '#a81a22', trim: '#e0b04a', legs: '#33302f', boots: '#3a2a22', cape: '#8e1820' }, x: { couro: '#4f3222' } },
  mag: { n: 'Maga Arcana', d: 'Manto violeta em camadas e gemas de aurora.', look: { hair: '#8c421f', hairStyle: 2, skin: '#ffe0c8', eye: '#8a3aa8', face: 6, expr: 0 }, w: 'cajado', wc: '#4ab8ff',
    o: { body: '#5b2f9c', trim: '#dba648', legs: '#33262c', boots: '#2d2238', robe: true }, x: { gema: '#3f8cff' } },
  gua: { n: 'Guardiã Lanceira', d: 'Placas brancas com filetes de ouro e capa vermelha.', look: { hair: '#c01f28', hairStyle: 8, skin: '#8f5636', eye: '#c8402a', face: 3, expr: 2 }, w: 'lanca', wc: '#e8c878',
    o: { body: '#8e1820', trim: '#d8a040', legs: '#2c282b', boots: '#7a5230', armor: '#b6bcc8', cape: '#9c1a22' }, x: { gema: '#5a9aff' } },
  arq: { n: 'Arqueira Florestal', d: 'Couro, verde da mata e trança em coroa.', look: { hair: '#f2c456', hairStyle: 9, skin: '#ffd9ba', eye: '#3a9a4a', face: 6, expr: 0 }, w: 'arco', wc: '#a8703a',
    o: { body: '#527c2e', trim: '#c89a44', legs: '#33302a', boots: '#5a3a24', cape: '#3f6a28' }, x: { gema: '#3fc88a' } },
};
for (const k in HEROIS) OUTFITS['h_' + k] = Object.assign({ tj: k, x: HEROIS[k].x }, HEROIS[k].o);
// as classes que cada herói representa vestem as mesmas cores; as outras usam o traje da família com as cores delas
for (const [c, k] of [['aprendiz', 'via'], ['espadachim', 'cav'], ['arcanista', 'mag'], ['paladino', 'gua'], ['patrulheiro', 'arq']]) { const o = OUTFITS[c]; Object.assign(o, HEROIS[k].o, { tj: k, x: HEROIS[k].x }); delete o.emblem; }
const TRAJE_DE = {
  gua: 'guardiao cavaleiroRunico senhorRunas cruzado herdeiroDragao cavaleiroDragao senhorDragoes senhorGuerra conquistador',
  arq: 'atiradorElite arqueiroDivino domador reiFeras trovador maestro pistoleiro rebelde lendaGatilho metamorfo feraPrimordial dancarino estrelaDanca saqueador reiLadroes',
  cav: 'samurai shogun barbaro destruidor titaFuria guerreiroCeleste campeaoFirmamento sombra ceifador',
  via: 'superAprendiz ladino lutador monge mestreChi mercador ninja mestreNinja',
};
for (const k in TRAJE_DE) for (const c of TRAJE_DE[k].split(' ')) if (OUTFITS[c] && !OUTFITS[c].tj) OUTFITS[c].tj = k;
for (const c in OUTFITS) { const o = OUTFITS[c]; if (o.robe && !o.tj && !o.apron) o.tj = 'mag'; }
function trajeDe(o, out) { return out.tj && !o.beard && M3D.def('hero').parts['tr_' + out.tj] ? out.tj : null; }
// cores das peças do traje a partir das cores da classe
function trajeCores(T, out, colors) {
  const fixo = out.x || (T === 'via' && out === OUTFITS.aprendiz);
  colors.body = out.body; colors.ouro = fixo ? '#cf9a3e' : mistura('#cf9a3e', out.trim, 0.45); colors.fio = T === 'via' || !fixo ? out.trim : '#b87434';
  colors.couro = fixo ? '#6a4026' : mistura('#6a4026', out.boots, 0.35); colors.forro = fixo ? '#2b282b' : mistura('#2b282b', out.legs, 0.4);
  colors.armor = out.armor || '#b6bcc8'; colors.cape = out.cape || (T === 'gua' ? out.body : shade(out.body, -0.18)); colors.scarf = out.scarf || (T === 'via' ? out.trim : colors.scarf); colors.gema = fixo ? '#4aa0ff' : out.runes || mistura('#7fe0ff', out.trim, 0.3);
  Object.assign(colors, out.x || {});
}
const trajeOk = (k) => (Object.hasOwn(HEROIS, k || '') ? k : '');
// traje de herói escolhido: vale no lugar da roupa da classe; arma, escudo e chapéu continuam aparecendo
{ const _h = G.heroLook; G.heroLook = function () { const o = _h.call(this), t = trajeOk(this.p.look.traje); if (t) { o.outfit = 'h_' + t; o.capeC = null; if (o.eq) { delete o.eq.armor; delete o.eq.shoes; delete o.eq.garment; } } return o; }; }
{ const _l = Vitrine.look; Vitrine.look = function (cv) { const L = _l.call(this, cv); if (cv.dataset.eq && G.p) L.outfit = G.p.cls; return L; }; } // na dica do item, mostra a peça sobre a roupa da classe
// penteados novos no visual 2D clássico
{ const _d = drawHero; drawHero = function (ctx, o, v, f) { return _d(ctx, o.hairStyle > 7 ? Object.assign({}, o, { hairStyle: o.hairStyle === 8 ? 3 : 4 }) : o, v, f); }; }
// criação: escolher um dos cinco heróis preenche a aparência e já veste o traje
Object.assign(UI, {
  heroRow(look, redraw) {
    const r = $('#opt-heroi'), d = $('#heroi-d'); r.innerHTML = '';
    const fixo = (k) => ['style', 'hair', 'skin', 'eye', 'face', 'expr'].forEach((n) => { $('#opt-' + n).parentNode.style.display = Pronto.tem(k) ? 'none' : ''; }); fixo('');
    const ops = Object.entries(HEROIS).map(([k, h]) => [k, h.n, h.d + (Pronto.tem(k) ? ' Visual completo: rosto, cabelo e roupa já vêm prontos.' : ' O traje aparece desde o começo e pode ser trocado na ficha.')]).concat([['', 'Montar do zero', 'Boneco simples: você escolhe rosto, cabelo e cores, e a roupa muda com a classe e os equipamentos.']]);
    ops.forEach(([k, n, t]) => { const b = el('button', 'opt'); b.textContent = n; b.dataset.h = k;
      b.onclick = () => { look.traje = k; if (k) Object.assign(look, HEROIS[k].look); r.querySelectorAll('.opt').forEach((x) => x.classList.toggle('sel', x === b)); d.innerHTML = `<i>${t}</i>`; Real.pvClose = 0; Audio.fx('click'); fixo(k); redraw(!!k); }; r.appendChild(b); });
    // já abre com o primeiro herói pronto
    const [k0, , t0] = ops[0]; look.traje = k0; Object.assign(look, HEROIS[k0].look); r.firstChild.classList.add('sel'); d.innerHTML = `<i>${t0}</i>`; fixo(k0); redraw(true);
  },
  setTraje(k) { const p = G.p; p.look.traje = trajeOk(k); G.hero.setLook(G.heroLook()); this.dirty = true; G.save(); },
});
