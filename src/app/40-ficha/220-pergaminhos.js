/* ---------- Pergaminhos de magia e os últimos itens (frente automacao-dnd) ----------
   O pergaminho guarda a magia escrita em item.magia. Aqui só o botão do inventário (itemLinhaHTML, 10-nucleo/050) e o item do Bom Fruto;
   escolher a magia e ler estão em mod/ficha/220. */

/* círculos que o pergaminho pode ter, pelo nome: "(truque/1º)" → [0, 1]; "(3º)" → [3]; sem número → qualquer um; null = não é pergaminho */
function circulosDoPergaminho(item) {
  const nome = String((item && item.n) || '');
  if (!/^pergaminho de magia/i.test(nome)) return null;
  const circulos = [...nome.matchAll(/(\d)\s*º/g)].map(x => +x[1]);
  if (/truque/i.test(nome)) circulos.unshift(0);
  return circulos.length ? circulos : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
}
function botaoDoPergaminhoHTML(item, indice) {
  if (soLeitura) return '';
  const ler = item.magia ? `<button class="btn sm pri" data-a="perler" data-v="${indice}">Ler: ${esc(item.magia)}</button>` : '';
  if (circulosDoPergaminho(item)) return ler || `<button class="btn sm" data-a="peresc" data-v="${indice}">Escolher magia</button>`;
  if (semPrefixo(item.k) !== 'bastao_absorcao') return '';
  const guardado = +item.guarda || 0;
  return (
    `<button class="btn sm" data-a="absorve" data-v="${indice}">Absorver magia</button>` +
    (guardado ? `<button class="btn sm" data-a="absorveusa" data-v="${indice}">Recuperar espaço (${guardado})</button>` : '')
  );
}

TALENTOS_E_ITENS.I.bom_fruto = {
  n: 'Bom Fruto',
  cat: 'Poção',
  oculto: 1, // só vem da magia
  come: 1,
  uso: '1',
  kg: 0,
  r: 'Cura 1 PV e alimenta por um dia. Perde o efeito em 24 horas.'
};

/* exported botaoDoPergaminhoHTML */
