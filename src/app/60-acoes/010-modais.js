/* ================= MODAIS ================= */
const resumosAbertos = new Set(),
  descricaoMostra = new Set();
let quadroDosResumos = 0;
function chaveTxt(t) {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return 'c' + h;
}
function ajustaResumos() {
  quadroDosResumos = 0;
  document.querySelectorAll('.semdesc .ft p').forEach(p => {
    const m = descricaoMostra.has(chaveTxt(p.textContent));
    if (p.classList.contains('mostra') !== m) p.classList.toggle('mostra', m);
  });
  document.querySelectorAll('.ft p, .rs small, .clampme').forEach(el => {
    if (!el.textContent.trim()) return;
    const chave = chaveTxt(el.textContent);
    el.dataset.ck = chave;
    el.classList.add('clampable');
    el.classList.toggle('open', resumosAbertos.has(chave));
    let elemento = el.nextElementSibling;
    if (!(elemento && elemento.classList.contains('lermais'))) {
      elemento = document.createElement('button');
      elemento.type = 'button';
      elemento.className = 'lermais';
      elemento.dataset.a = 'lermais';
      el.after(elemento);
    }
    const precisa = resumosAbertos.has(chave) || el.scrollHeight > el.clientHeight + parseFloat(getComputedStyle(el).fontSize) * 0.6;
    if (elemento.hidden !== !precisa) elemento.hidden = !precisa;
    const tx = resumosAbertos.has(chave) ? 'Ler menos' : 'Ler mais…';
    if (elemento.textContent !== tx) elemento.textContent = tx;
  });
}
new MutationObserver(() => {
  if (!quadroDosResumos) quadroDosResumos = requestAnimationFrame(ajustaResumos);
}).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', () => {
  if (!quadroDosResumos) quadroDosResumos = requestAnimationFrame(ajustaResumos);
});
function abreJanela(html) {
  lembraFocoAntesDaJanela();
  if (html.includes('data-tka=')) requestAnimationFrame(desenhaArteDosTokens);
  $('#modalroot').innerHTML = `<div class="modal" data-a="fechamodal"><div role="dialog" aria-modal="true">${html}</div></div>`;
  const i = $('#modalroot input,#modalroot textarea');
  if (i) i.focus();
}
const fechaJanela = () => {
  $('#modalroot').innerHTML = '';
  devolveFocoDaJanela();
};
