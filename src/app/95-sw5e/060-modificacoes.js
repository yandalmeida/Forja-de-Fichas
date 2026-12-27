/* ================= SW5e: INSTALAR MODIFICAÇÕES =================
   Botão na linha da arma, armadura ou escudo (aba Inventário). A modificação sai da mochila e fica em peca.mods; ao tirar,
   volta para a mochila. A conta está em 10-nucleo/027-sw5e-modificacoes.js. */
const SW_MODIFICACAO_POR_GRUPO = { blaster: ['blaster'], vibro: ['vibroarma'], sabre: ['arma de luz'] };

const swPeca = (ficha, onde, indice) => (onde === 'w' ? ficha.armas : ficha.defesa)[indice];
/* tipos de modificação que cabem na peça; arma sem modelo conhecido aceita as de qualquer arma */
function swTiposQueCabem(peca, onde) {
  if (onde === 'd') return ['armadura ou escudo', 'aprimoramento'];
  const doCatalogo = swArmaDoCatalogo(peca);
  const daArma = (doCatalogo && SW_MODIFICACAO_POR_GRUPO[doCatalogo.grupo]) || Object.values(SW_MODIFICACAO_POR_GRUPO).flat();
  return [...daArma, 'aprimoramento'];
}
const swEhAprimoramento = chave => (swModificacao(chave) || {}).swGrupo === 'aprimoramento';
/* "2/4 modificações · 1 aprimoramento" */
function swEspacosTexto(peca) {
  const aprimoramentos = (peca.mods || []).filter(swEhAprimoramento).length;
  const comuns = (peca.mods || []).length - aprimoramentos;
  return `${comuns}/${SW_ESPACOS_DA_PECA} modificações` + (aprimoramentos ? ` · ${aprimoramentos} aprimoramento${aprimoramentos > 1 ? 's' : ''}` : '');
}
function swBotaoModificar(ficha, peca, onde, indice) {
  if (!ehSw(ficha)) return '';
  const quantas = (peca.mods || []).length;
  return (
    `<button class="chip${quantas ? ' on' : ''}" data-a="swmod" data-t="${onde}" data-v="${indice}"` +
    ` aria-label="Modificações de ${esc(peca.n || peca.nome)}">⚙ ${quantas ? `Modificações (${quantas})` : 'Modificar'}</button>`
  );
}
function swLinhaDaModificacao(item, chave, botao) {
  return (
    `<div class="rs"><div><b>${esc(item ? item.n : chave)}</b>` +
    `<small>${esc(item ? item.rar + ' · ' + item.r : 'Ligue o pacote do Submundo ou do Conteúdo expandido para ver o que ela faz.')}</small></div>` +
    `<div class="ctl">${botao}</div></div>`
  );
}
function swModificacoesHTML(ficha, onde, indice) {
  const peca = swPeca(ficha, onde, indice);
  const cabem = swTiposQueCabem(peca, onde);
  const instaladas = (peca.mods || []).map((chave, i) =>
    swLinhaDaModificacao(
      swModificacao(chave),
      chave,
      swModificacao(chave) ? `<button class="btn sm" data-a="swmodtira" data-t="${onde}" data-v="${indice}" data-i="${i}">Tirar</button>` : ''
    )
  );
  const naMochila = (ficha.itens || [])
    .filter(x => swModificacao(x.k) && cabem.includes(swModificacao(x.k).swGrupo))
    .map(x =>
      swLinhaDaModificacao(
        swModificacao(x.k),
        x.k,
        `<button class="btn sm pri" data-a="swmodpoe" data-t="${onde}" data-v="${indice}" data-k="${esc(x.k)}">Instalar</button>`
      )
    );
  const passou = (peca.mods || []).filter(chave => !swEhAprimoramento(chave)).length > SW_ESPACOS_DA_PECA;
  return (
    `<h3>Modificações: ${esc(peca.n || peca.nome)}</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 10px">${swEspacosTexto(peca)}. O chassi define a raridade máxima e quantos aprimoramentos cabem.</p>` +
    (passou ? '<div class="info">Passou dos 4 espaços comuns. Vale se uma habilidade sua, como as do Engenheiro, dá mais espaços.</div>' : '') +
    `<h4 style="margin:12px 0 2px">Instaladas</h4>${instaladas.join('') || '<p class="mute" style="margin:4px 0">Nenhuma ainda.</p>'}` +
    `<h4 style="margin:16px 0 2px">Na mochila, para ${esc(cabem[0] === 'blaster' && cabem.length > 2 ? 'armas' : cabem[0])}</h4>` +
    (naMochila.join('') || '<p class="mute" style="margin:4px 0">Nenhuma modificação que sirva aqui. Pegue uma na Loja, em Modificações.</p>') +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="swmodloja">💰 Loja</button>` +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div>`
  );
}
function swAbreModificacoes(onde, indice) {
  const ficha = fichaAberta();
  if (ficha && swPeca(ficha, onde, indice)) abreJanela(swModificacoesHTML(ficha, onde, indice));
}
/* tira uma unidade da mochila; a pilha some quando acaba */
function swGastaDaMochila(ficha, chave) {
  const indice = (ficha.itens || []).findIndex(x => x.k === chave);
  if (indice < 0) return false;
  const item = ficha.itens[indice];
  if ((+item.q || 1) > 1) item.q = +item.q - 1;
  else ficha.itens.splice(indice, 1);
  return true;
}
/* peça removida da ficha: as modificações dela voltam para a mochila */
function swDevolveModificacoes(ficha, peca) {
  for (const chave of (peca && peca.mods) || []) if (swModificacao(chave)) adicionaItem(ficha, chave);
}
Object.assign(act, {
  swmod(botao) {
    swAbreModificacoes(botao.dataset.t, +botao.dataset.v);
  },
  swmodpoe(botao) {
    const { t: onde, v, k: chave } = botao.dataset;
    mudaFicha(ficha => {
      if (!swPeca(ficha, onde, +v) || !swGastaDaMochila(ficha, chave)) return;
      const peca = onde === 'w' ? separaUmaArma(ficha, +v) : swPeca(ficha, onde, +v); // numa pilha, só uma ganha a modificação
      peca.mods = [...(peca.mods || []), chave];
      if (onde === 'w') swAplicaNaArma(peca);
    });
    swAbreModificacoes(onde, +v);
  },
  swmodtira(botao) {
    const { t: onde, v, i } = botao.dataset;
    mudaFicha(ficha => {
      const peca = swPeca(ficha, onde, +v);
      const [chave] = (peca && peca.mods ? peca.mods : []).splice(+i, 1);
      if (!chave) return;
      if (swModificacao(chave)) adicionaItem(ficha, chave);
      if (!peca.mods.length) delete peca.mods;
      if (onde === 'w') swAplicaNaArma(peca);
    });
    swAbreModificacoes(onde, +v);
  },
  swmodloja() {
    LOJA.cat = 'modif';
    act.ljabre();
  }
});
