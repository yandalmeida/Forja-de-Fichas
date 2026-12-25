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
  // em três voltas (prepara todos, mede todos, mostra os botões): medir e mexer um por um refaz a tela inteira a cada texto
  const resumos = [];
  document.querySelectorAll('.ft p, .rs small, .clampme').forEach(el => {
    const texto = el.textContent;
    if (texto.trim()) resumos.push(preparaResumo(el, chaveTxt(texto)));
  });
  for (const r of resumos) r.precisa = r.aberto || r.el.scrollHeight > r.el.clientHeight + parseFloat(getComputedStyle(r.el).fontSize) * 0.6;
  for (const { botao, precisa } of resumos) if (botao.hidden !== !precisa) botao.hidden = !precisa;
  vigiaDosResumos.takeRecords(); // os botões que esta função pôs não são mudança da tela
}
/* o texto cortado e o seu botão "Ler mais" */
function preparaResumo(el, chave) {
  const aberto = resumosAbertos.has(chave);
  if (el.dataset.ck !== chave) el.dataset.ck = chave;
  el.classList.add('clampable');
  el.classList.toggle('open', aberto);
  let botao = el.nextElementSibling;
  if (!(botao && botao.classList.contains('lermais'))) {
    botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'lermais';
    botao.dataset.a = 'lermais';
    botao.hidden = true;
    el.after(botao);
  }
  const rotulo = aberto ? 'Ler menos' : 'Ler mais…';
  if (botao.textContent !== rotulo) botao.textContent = rotulo;
  return { el, botao, aberto, precisa: false };
}
const vigiaDosResumos = new MutationObserver(() => {
  if (!quadroDosResumos) quadroDosResumos = requestAnimationFrame(ajustaResumos);
});
vigiaDosResumos.observe(document.body, { childList: true, subtree: true });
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
