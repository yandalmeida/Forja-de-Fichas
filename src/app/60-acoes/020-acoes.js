let relogioDeDesfazer = null,
  acaoDeDesfazer = null;
let refazerPendente = null;
function desfaz(msg, fn, ms, bt) {
  if (bt === 'Refazer' && SESSAO) {
    const muda = fn;
    refazerPendente = {
      t: Date.now(),
      sid: SESSAO.id,
      tx: String(msg)
        .replace(/<[^>]*>/g, '')
        .replace(/^.*?Desfeito: /, '')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&'),
      fn: () => {
        refazerPendente = null;
        muda();
      }
    };
    fn = refazerPendente.fn;
    if (typeof desenhaDesfazer === 'function') desenhaDesfazer();
  }
  let el = $('#undoBar');
  if (!el) {
    el = document.createElement('div');
    el.id = 'undoBar';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  acaoDeDesfazer = fn;
  el.innerHTML =
    `<span>${msg}</span>` +
    (bt === '' ? '' : `<button data-a="undo">${bt || 'Desfazer'}</button>`) +
    `<button class="ux" data-a="undofecha" aria-label="Fechar">×</button>`;
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(relogioDeDesfazer);
  relogioDeDesfazer = setTimeout(() => {
    el.classList.remove('on');
    acaoDeDesfazer = null;
  }, ms || 8000);
}
function mostraAviso(msg) {
  // o texto já diz do que se trata; antes todo aviso saía com o título "Descanso"
  mostraRolagem({ label: '', total: '✓', det: esc(msg) });
}
