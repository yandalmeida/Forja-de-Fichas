let undoT = null,
  undoFn = null;
let HZR = null;
function desfaz(msg, fn, ms, bt) {
  if (bt === 'Refazer' && SESSAO) {
    const f0 = fn;
    HZR = {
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
        HZR = null;
        f0();
      }
    };
    fn = HZR.fn;
    if (typeof hzPinta === 'function') hzPinta();
  }
  let el = $('#undoBar');
  if (!el) {
    el = document.createElement('div');
    el.id = 'undoBar';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  undoFn = fn;
  el.innerHTML =
    `<span>${msg}</span>` +
    (bt === '' ? '' : `<button data-a="undo">${bt || 'Desfazer'}</button>`) +
    `<button class="ux" data-a="undofecha" aria-label="Fechar">×</button>`;
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(undoT);
  undoT = setTimeout(() => {
    el.classList.remove('on');
    undoFn = null;
  }, ms || 8000);
}
function toast2(msg) {
  // o texto já diz do que se trata; antes todo aviso saía com o título "Descanso"
  show({ label: '', total: '✓', det: esc(msg) });
}
