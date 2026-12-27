/* ================= ARMAS IGUAIS NUMA LINHA SÓ =================
   Dez azagaias são uma linha com arma.q = 10 (sem q = uma só). Quem junta é juntaArmasIguais, chamada por atualizaDefesas, que toda
   conta da ficha atravessa: vale para a loja, o Inventário, a importação e as fichas antigas.
   Só junta o que é igual em tudo (dano, bônus, anotação...). Quem vai mudar uma arma da pilha chama antes separaUmaArma. */

/* armas que uma característica põe e tira sozinha da ficha: quem cuida delas é a própria característica */
const MARCAS_DE_ARMA_AUTOMATICA = ['livro', 'psi', 'bst', 'arm', 'solar', 'tent', 'estrela'];
const quantasArmas = arma => Math.max(1, Math.floor(+arma.q) || 1);
/* arma.arremessadas = quantas estão no chão do combate (mod/ficha/228); o resto está na mão */
const quantasNoChao = arma => Math.min(quantasArmas(arma), Math.max(0, +arma.arremessadas || 0));
const quantasNaMao = arma => quantasArmas(arma) - quantasNoChao(arma);
const pesoDaPilha = arma => pesoDaArma(arma) * quantasNaMao(arma);
/* "Azagaia ×10" */
const nomeDaPilha = arma => (arma.nome || '') + (quantasArmas(arma) > 1 ? ' ×' + quantasArmas(arma) : '');

/* "2 no chão · Recolher", embaixo do ataque. No meio da luta pega-se uma por vez */
function noChaoHTML(ficha, arma, indice) {
  const noChao = quantasNoChao(arma);
  if (!noChao) return '';
  const soLer = soLeitura && ficha.id === ID_SO_LEITURA;
  const rotulo = iniciativaLigada() ? 'Pegar uma' : noChao > 1 ? 'Recolher ' + noChao : 'Recolher';
  return (
    `<span class="munl noChao"><span>${noChao} no chão, ${quantasNaMao(arma) || 'nenhuma'} na mão</span>` +
    (soLer ? '' : `<button class="btn sm ghost" data-a="recolhearma" data-f="${ficha.id}" data-v="${indice}">↩ ${rotulo}</button>`) +
    `</span>`
  );
}

/* arma com sintonia, efeito em quem usa, habilidade, carga ou modificação é contada uma a uma */
function podeEmpilhar(arma) {
  if (MARCAS_DE_ARMA_AUTOMATICA.some(marca => arma[marca])) return false;
  if (arma.sintReq || (arma.pw || []).length || (arma.mods || []).length || Object.keys(arma.fx || {}).length) return false;
  const doCatalogo = (arma.mk && TALENTOS_E_ITENS.I[arma.mk]) || {};
  return !doCatalogo.cargas && !doCatalogo.dano && !doCatalogo.cd;
}
const campoVazio = valor => !valor || (typeof valor === 'object' && !Object.keys(valor).length);
/* tudo o que faz uma arma ser diferente de outra, em texto. Os campos opcionais entram com o valor que a conta usaria */
function retratoDaArma(arma) {
  const { q, arremessadas, ativa, grupo, mun, base, props, bdano, kg, attr, prof, profMan, ...resto } = arma;
  const modelo = armaBase(arma) || arma.nome || '';
  const outros = Object.keys(resto)
    .filter(campo => !campoVazio(resto[campo]))
    .sort()
    .map(campo => [campo, resto[campo]]);
  const semProficiencia = profMan === false || (profMan === undefined && prof === false);
  const proficiencia = profMan === true ? 'sim' : semProficiencia ? 'não' : '';
  const propriedades = (props || propriedadesDaArma(modelo)).slice().sort();
  return JSON.stringify([modelo, propriedades, bonusDeDanoDe(arma), pesoDaArma(arma), attr || 'auto', proficiencia, outros]);
}
/* grupo do inventário e munição: a arma que ainda não escolheu acompanha a outra */
const combina = (a, b) => !a || !b || a === b;
const armasIguais = (a, b) =>
  a.nome === b.nome &&
  a.dado === b.dado &&
  podeEmpilhar(a) &&
  podeEmpilhar(b) &&
  combina(a.grupo, b.grupo) &&
  combina(a.mun, b.mun) &&
  retratoDaArma(a) === retratoDaArma(b);

function juntaArmasIguais(ficha) {
  const pilhas = [];
  ficha.armas.forEach(arma => {
    const pilha = pilhas.find(outra => armasIguais(outra, arma));
    if (!pilha) return pilhas.push(arma);
    const noChao = quantasNoChao(pilha) + quantasNoChao(arma);
    if (noChao) pilha.arremessadas = noChao;
    pilha.q = quantasArmas(pilha) + quantasArmas(arma);
    pilha.ativa = pilha.ativa !== false || arma.ativa !== false;
    pilha.grupo = pilha.grupo || arma.grupo;
    if (!pilha.mun && arma.mun !== undefined) pilha.mun = arma.mun;
  });
  if (pilhas.length < ficha.armas.length) ficha.armas = pilhas;
}
/* tira uma da pilha e a deixa sozinha no mesmo lugar da lista: depois disto, ficha.armas[indice] é só ela.
   Se ela não for mudada, volta sozinha para a pilha na próxima conta */
function separaUmaArma(ficha, indice) {
  const pilha = ficha.armas[indice];
  if (!pilha || quantasArmas(pilha) < 2) return pilha;
  const sozinha = clone(pilha);
  delete sozinha.q;
  delete sozinha.arremessadas;
  pilha.q = quantasArmas(pilha) - 1;
  ficha.armas.splice(indice, 0, sozinha);
  return sozinha;
}
/* − 10 + na linha do inventário: em quem já tem mais de uma e nas armas que se carrega às várias (leves e de arremesso) */
function quantidadeDaArmaHTML(arma, indice) {
  const quantas = quantasArmas(arma);
  const propriedades = arma.props || propriedadesDaArma(armaBase(arma) || '');
  const costumaTerVarias = propriedades.includes('arremesso') || propriedades.includes('leve');
  if (!podeEmpilhar(arma) || (quantas < 2 && !costumaTerVarias)) return '';
  const botao = (soma, sinal, rotulo) =>
    `<button data-a="armaquantas" data-v="${indice}" data-d="${soma}" aria-label="${rotulo} ${esc(arma.nome)}"${quantas + soma < 1 ? ' disabled' : ''}>${sinal}</button>`;
  return `<div class="step">${botao(-1, '−', 'Menos uma')}<b>${quantas}</b>${botao(1, '+', 'Mais uma')}</div>`;
}
