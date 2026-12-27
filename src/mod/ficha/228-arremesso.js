/* ================= ARMAS ARREMESSADAS =================
   Na luta, atacar de longe com uma arma de arremesso tira uma da mão: arma.arremessadas conta as que estão no chão.
   "Pegar uma" (na luta) e "Recolher" (depois) devolvem. As contas e o texto na tela ficam em 10-nucleo/052. */

/* a que volta sozinha para a mão, como o Martelo de Arremesso Anão: diz isso na descrição */
const VOLTA_PARA_A_MAO = /volta(m|r)?( sozinha)? (para |à |a )(a |sua )?m[ãa]o|retornante/i;
function voltaSozinha(arma) {
  if (MARCAS_DE_ARMA_AUTOMATICA.some(marca => arma[marca])) return true;
  const doCatalogo = (arma.mk && TALENTOS_E_ITENS.I[arma.mk]) || {};
  return VOLTA_PARA_A_MAO.test([arma.nome, arma.obs, doCatalogo.r].join(' '));
}
/* este ataque, contra o alvo marcado, é um arremesso? */
function vaiArremessar(ficha, arma) {
  if (!iniciativaLigada() || voltaSozinha(arma) || doGuerreiro('arremesso', 11)(ficha)) return false; // Ataque de Retorno (40-ficha/236)
  const alcance = alcanceDoGolpe(ficha, arma);
  if (alcance.t === 'dist') return (arma.props || propriedadesDaArma(armaBase(arma) || '')).includes('arremesso'); // dardo e rede
  if (!alcance.arr) return false;
  const eu = tokenDaFichaAberta() || meuTokenNaCena();
  const alvo = MAPA.toks.get([...MAPA.alvos][0]);
  return !!eu && !!alvo && metrosEntre(eu, alvo) > alcance.n + 0.1;
}
function redesenhaFichaEPainel() {
  if (view === 'ficha' || FICHA_RAPIDA.ab) desenhaFicha();
  if (SESSAO) desenhaIniciativa();
}
/* depois de a ação ser gasta e antes de rolar */
function arremessaArma(ficha, arma) {
  if (!vaiArremessar(ficha, arma)) return;
  arma.arremessadas = Math.min(quantasArmas(arma), quantasNoChao(arma) + 1);
  salvaFicha(ficha);
  const sobram = quantasNaMao(arma);
  setTimeout(() => {
    avisaNaMesa('🎯 ' + esc(arma.nome) + ' arremessada: ' + (sobram ? 'na mão, ' + sobram + '.' : 'era a última na mão.'));
    redesenhaFichaEPainel();
  }, 500);
}
/* true = há uma na mão para atacar. Sem nenhuma, pergunta se a pessoa pega uma do chão antes */
let ataqueQueEsperaArma = null;
function temArmaNaMao(ficha, arma, ataca) {
  if (quantasNaMao(arma) > 0) return true;
  const indice = ficha.armas.indexOf(arma);
  ataqueQueEsperaArma = ataca;
  const pega = `data-a="recolhearma" data-f="${ficha.id}" data-v="${indice}" data-ataca="1"`;
  abreJanela(
    `<h3>${esc(arma.nome)}: nenhuma na mão</h3><p>Você já arremessou ${quantasNoChao(arma) > 1 ? 'todas' : 'a sua'}. ` +
      `Pegar uma que esteja ao seu alcance não gasta a ação (uma vez por turno).</p>` +
      `<div style="display:grid;gap:8px"><button class="btn pri" ${pega}>↩ Pegar uma e atacar</button>` +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
  return false;
}
function recolheArmas(ficha, indice) {
  const arma = (ficha.armas || [])[indice];
  if (!arma) return;
  const sobram = iniciativaLigada() ? quantasNoChao(arma) - 1 : 0;
  if (sobram > 0) arma.arremessadas = sobram;
  else delete arma.arremessadas;
}
const armasNoChao = ficha => (ficha.armas || []).filter(quantasNoChao);
/* a luta acabou: o que ficou no chão volta com um toque. Outra janela aberta tem a vez: o botão continua na ficha */
function ofereceRecolher(ficha) {
  const noChao = armasNoChao(ficha);
  if (!noChao.length) return;
  const lista = noChao.map(arma => quantasNoChao(arma) + '× ' + arma.nome).join(', ');
  if ($('#modalroot .modal')) return avisaNaMesa('↩ Ficou no chão: ' + esc(lista) + '. O botão Recolher está na ficha, em Combate.');
  abreJanela(
    `<h3>Recolher as armas?</h3><p>Ficou no chão: <b>${esc(lista)}</b>.</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Agora não</button>` +
      `<button class="btn pri" data-a="recolhetudo" data-f="${ficha.id}">↩ Recolher tudo</button></div>`
  );
}
Object.assign(act, {
  recolhearma({ dataset }) {
    const ficha = fichas[dataset.f];
    if (!ficha) return;
    recolheArmas(ficha, +dataset.v);
    salvaFicha(ficha);
    redesenhaFichaEPainel();
    if (!dataset.ataca) return;
    fechaJanela();
    const ataca = ataqueQueEsperaArma;
    ataqueQueEsperaArma = null;
    if (ataca) ataca();
  },
  recolhetudo({ dataset }) {
    const ficha = fichas[dataset.f];
    fechaJanela();
    if (!ficha) return;
    armasNoChao(ficha).forEach(arma => delete arma.arremessadas);
    salvaFicha(ficha);
    redesenhaFichaEPainel();
  }
});
