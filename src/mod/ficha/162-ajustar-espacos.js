/* ---------- Ajustar os espaços de magia à mão (botão "Ajustar" do cartão de espaços, 40-ficha/020) ----------
   Grava só a diferença em ficha.ajEsp ({ 1: +1, 3: -1, p: +1 }); a conta da ficha soma (ajustaEspacosDaFicha, 10-nucleo/055).
   Assim, ao subir de nível, os espaços da classe continuam vindo sozinhos e o ajuste fica por cima. */
const CIRCULOS_AJUSTAVEIS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/* espaços sem o ajuste, para mostrar "da classe: 3" */
function espacosSemAjuste(ficha) {
  const contas = calcula({ ...ficha, ajEsp: {} });
  return { slots: contas.slots, pact: contas.pact };
}
/* uma linha compacta: nome · o que a classe dá (e o ajuste) · − total + */
function linhaDoAjusteHTML(chave, rotulo, daClasse, ajuste) {
  const total = Math.max(0, daClasse + ajuste);
  const nota = 'classe ' + daClasse + (ajuste ? ' · ' + (ajuste > 0 ? '+' : '') + ajuste : '');
  return (
    `<div class="ajEspLinha" style="display:grid;grid-template-columns:1fr auto 44px 32px 44px;gap:8px;align-items:center;` +
    `padding:4px 0;border-bottom:1px solid var(--line)">` +
    `<b>${rotulo}</b><span class="mute" style="font-size:14px">${nota}</span>` +
    `<button class="btn sm" data-a="ajespmuda" data-k="${chave}" data-v="-1" aria-label="Tirar um espaço de ${rotulo}"${total ? '' : ' disabled'}>−</button>` +
    `<b style="text-align:center;font-size:18px" aria-label="${total} espaços de ${rotulo}">${total}</b>` +
    `<button class="btn sm" data-a="ajespmuda" data-k="${chave}" data-v="1" aria-label="Pôr um espaço de ${rotulo}">+</button></div>`
  );
}
function janelaDeAjusteHTML(ficha) {
  const { slots, pact } = espacosSemAjuste(ficha);
  const ajuste = ficha.ajEsp || {};
  const linhas = CIRCULOS_AJUSTAVEIS.map(circulo => linhaDoAjusteHTML(circulo, circulo + 'º círculo', slots[circulo - 1] || 0, +ajuste[circulo] || 0));
  if (pact) linhas.push(linhaDoAjusteHTML('p', 'Pacto (' + pact.lv + 'º)', pact.q, +ajuste.p || 0));
  return (
    `<h3>Ajustar espaços de magia</h3>` +
    `<p class="mute" style="font-size:14px">Ponha ou tire espaços, por uma dádiva, um item ou uma regra da mesa. ` +
    `Ao subir de nível, os espaços da classe continuam sendo somados.</p>` +
    linhas.join('') +
    `<div class="row" style="gap:8px;margin-top:12px;justify-content:flex-end">` +
    `<button class="btn" data-a="ajespzera">Voltar ao normal</button><button class="btn pri" data-a="fechamodal">Pronto</button></div>`
  );
}
/* espaço gasto não pode passar do total novo */
function limitaGastosAosEspacos(ficha) {
  const contas = calcula(ficha);
  for (const circulo in ficha.slots || {}) ficha.slots[circulo] = Math.min(+ficha.slots[circulo] || 0, contas.slots[circulo - 1] || 0);
  if (contas.pact) ficha.pactUsed = Math.min(+ficha.pactUsed || 0, contas.pact.q);
}

Object.assign(act, {
  ajesp() {
    const ficha = fichaAberta();
    if (ficha) abreJanela(janelaDeAjusteHTML(ficha));
  },
  ajespmuda(botao) {
    const { k: chave, v: passo } = botao.dataset;
    mudaFicha(ficha => {
      const daClasse = chave === 'p' ? (espacosSemAjuste(ficha).pact || {}).q || 0 : espacosSemAjuste(ficha).slots[chave - 1] || 0;
      ficha.ajEsp = ficha.ajEsp || {};
      // nunca abaixo de zero espaço: o ajuste para em "menos o que a classe dá"
      ficha.ajEsp[chave] = Math.max(-daClasse, (+ficha.ajEsp[chave] || 0) + +passo);
      if (!ficha.ajEsp[chave]) delete ficha.ajEsp[chave];
      limitaGastosAosEspacos(ficha);
    });
    abreJanela(janelaDeAjusteHTML(fichaAberta()));
  },
  ajespzera() {
    mudaFicha(ficha => {
      delete ficha.ajEsp;
      limitaGastosAosEspacos(ficha);
    });
    abreJanela(janelaDeAjusteHTML(fichaAberta()));
  }
});
