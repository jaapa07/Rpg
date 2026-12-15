// ===== Exportar / importar o save (levar o progresso do PC para o celular e vice-versa) =====
const SaveIO = {
  // código compacto: "EA1." + base64(gzip(JSON)) quando o navegador suporta; senão "EA0." + base64(JSON)
  async encode(json) {
    const bytes = new TextEncoder().encode(json);
    if (window.CompressionStream) {
      try {
        const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
        const buf = new Uint8Array(await new Response(cs).arrayBuffer());
        return 'EA1.' + this.b64(buf);
      } catch (e) { /* cai no formato simples */ }
    }
    return 'EA0.' + this.b64(bytes);
  },
  async decode(txt) {
    txt = (txt || '').trim();
    if (txt.startsWith('{')) return JSON.parse(txt);
    const m = txt.replace(/\s+/g, '').match(/^EA([01])\.(.+)$/);
    if (!m) throw new Error('Código inválido.');
    let bytes = this.unb64(m[2]);
    if (m[1] === '1') {
      if (!window.DecompressionStream) throw new Error('Este navegador não consegue abrir códigos compactados. Use o arquivo .json.');
      const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      bytes = new Uint8Array(await new Response(ds).arrayBuffer());
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  },
  b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); },
  unb64(s) { const bin = atob(s); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8; },
  current() { if (G.running && G.p) {G.save();return G.lastRaw} return localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_SAVE_KEY); },
  async exportDialog() {
    const raw = this.current();
    if (!raw) return UI.dialog('Exportar save', 'Não há nenhum jogo salvo ainda.', [{ t: 'Ok' }]);
    const p = JSON.parse(raw), code = await this.encode(raw);
    UI.dialog('Exportar save', `<div class="small">Leve seu progresso para outro aparelho: <b>baixe o arquivo</b> ou <b>copie o código</b> e, no outro aparelho, use <b>Importar save</b> (na tela de título ou em Opções).</div>
      <div class="small m" style="margin:6px 0">${p.name} — ${CLASSES[p.cls] ? CLASSES[p.cls].n : p.cls} Nv. ${p.baseLv} · ${Math.round(code.length / 1024 * 10) / 10} KB</div>
      <textarea id="save-code" class="savecode" readonly>${code}</textarea>`,
      [{ t: '💾 Baixar arquivo', f: () => this.download(raw, p.name) }, { t: '📋 Copiar código', f: () => this.copy(code) }, { t: 'Fechar' }]);
    const ta = $('#save-code'); if (ta) ta.onclick = () => ta.select();
  },
  download(raw, name) {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    a.href = url; a.download = `ecos-aurora-${(name || 'save').replace(/[^\w-]+/g, '_')}.json`; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
    this.toast('Arquivo de save baixado.');
  },
  copy(code) {
    const done = () => this.toast('Código copiado! Cole em "Importar save" no outro aparelho.');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, () => this.copyFallback(code, done));
    else this.copyFallback(code, done);
  },
  copyFallback(code, done) {
    const ta = document.createElement('textarea'); ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { this.toast('Não foi possível copiar. Selecione o código e copie manualmente.'); }
    ta.remove();
  },
  toast(msg) { if (G.running) UI.log(msg, 'sys'); else { const t = $('#save-info'); if (t) t.textContent = msg; } },
  importDialog() {
    UI.dialog('Importar save', `<div class="small">Escolha o <b>arquivo .json</b> exportado ou <b>cole o código</b> abaixo. <span class="r">O save atual deste aparelho será substituído.</span></div>
      <textarea id="imp-code" class="savecode" placeholder="Cole aqui o código (começa com EA1. ou EA0.)"></textarea>
      <input type="file" id="imp-file" accept=".json,.txt,application/json,text/plain" style="display:none"><div id="imp-msg" class="small r"></div>`,
      [{ t: '📂 Escolher arquivo', f: () => {} }, { t: '✔ Importar código', f: () => {} }, { t: 'Cancelar' }]);
    // os dois primeiros botões não fecham o diálogo
    const btns = $('#dialog').querySelectorAll('.btnrow button');
    btns[0].onclick = () => $('#imp-file').click();
    btns[1].onclick = () => this.tryImport($('#imp-code').value);
    $('#imp-file').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => this.tryImport(String(r.result)); r.readAsText(f); };
  },
  async tryImport(txt) {
    const msg = $('#imp-msg');
    try {
      const p = await this.decode(txt);
      if (!p || !p.name || !p.st || !p.cls) throw new Error('Esse arquivo não é um save do Ecos de Aurora.');
      validate(p);
      if (!confirm(`Importar ${p.name} — ${CLASSES[p.cls].n} Nv. ${p.baseLv}? O save atual deste aparelho será substituído.`)) return;
      if(G.running&&!G.save())throw Error("Não foi possível guardar o jogo atual.");backup();
      localStorage.setItem(SAVE_KEY, JSON.stringify(p));G.running=false;
      location.reload();
    } catch (e) { if (msg) msg.textContent = '⚠ ' + (e.message || 'Não foi possível ler o save.'); }
  },
};
