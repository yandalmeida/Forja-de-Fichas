/* ---------- Começar o combate com um toque ----------
   As criaturas de um encontro entram no mapa escondidas, com dados.enc = 1 (poeEncontroNoMapa, 164). Enquanto houver alguma, o painel de combate e o
   aviso do encontro oferecem o botão: mostra todas, rola a iniciativa e começa. Com o combate já correndo, elas só entram na ordem. */
const encontroEscondido = () => [...MAPA.toks.values()].filter(t => t.oculto && (t.dados || {}).enc && andarDe(t) === (MAPA.and || ''));
const botaoDeComecarHTML = () => {
  const correndo = iniciativaLigada();
  return (
    `<span class="row" style="display:inline-flex;gap:6px;flex-wrap:wrap"><button class="btn sm pri" data-a="encomeca" data-v="todos">⚔ ${correndo ? 'Mostrar e pôr na ordem' : 'Mostrar e começar'}</button>` +
    (correndo ? '' : `<button class="btn sm" data-a="encomeca" data-v="espera">Esperar os jogadores rolarem</button>`) +
    '</span>'
  );
};
/* a regra "Agrupar monstros iguais" dos ajustes, oferecida aqui porque é na hora de rolar a iniciativa que ela conta; só junta, também, quem pode atacar em grupo (171) */
const iguaisJuntosHTML = () =>
  `<label class="row" style="gap:8px;flex-wrap:nowrap;cursor:pointer;margin:0 0 8px"><input type="checkbox" data-a="cbopt" data-v="grp"${regraMarcada('grp') ? ' checked' : ''}` +
  ` style="width:20px;min-height:20px;flex:none"> <span>Monstros iguais agem na mesma vez</span></label>`;
/* cartão no painel de combate (iniciativaHTML, 040) */
function encontroEscondidoHTML() {
  if (!SESSAO.souMestre || mesaEhCyberpunk(SESSAO)) return '';
  const criaturas = encontroEscondido();
  const perigo = perigoNoMapaHTML(); // mod/mesa/173
  if (!criaturas.length) return perigo && iniciativaAberta() ? `<div style="margin:8px 10px">${perigo}</div>` : '';
  const porNome = {};
  criaturas.forEach(t => (porNome[nomeDoGrupo(t)] = (porNome[nomeDoGrupo(t)] || 0) + 1));
  const temIguais = Object.values(porNome).some(quantas => quantas > 1);
  const quais = Object.entries(porNome).map(([nome, quantas]) => (quantas > 1 ? quantas + ' × ' : '') + nome);
  return (
    `<div class="card" style="margin:8px 10px;padding:10px"><b>👥 Encontro escondido</b>` +
    `<p class="mute" style="font-size:13px;margin:4px 0 8px">${esc(quais.join(', '))}</p>` +
    `${perigo ? `<div style="margin-bottom:8px">${perigo}</div>` : ''}${temIguais ? iguaisJuntosHTML() : ''}${botaoDeComecarHTML()}</div>`
  );
}
async function mostraEncontro(criaturas) {
  for (const token of criaturas) {
    const resposta = await gravaColunasDoToken(token.id, { oculto: false });
    if (resposta && resposta.error) return avisaNaMesa('Não foi possível mostrar: ' + resposta.error.message);
    token.oculto = false;
    await salvaDadosDoToken(token, { enc: undefined });
  }
  desenhaMapaTokens();
  return true;
}
/* quem entra na ordem: o encontro, os personagens e as criaturas com ficha que já estavam à vista neste andar */
const quemLuta = (criaturas, comJogadores) => {
  const doEncontro = new Set(criaturas.map(t => t.id));
  const aVista = t => !t.oculto && andarDe(t) === (MAPA.and || '') && !(+(t.dados || {}).max > 0 && +t.dados.hp <= 0);
  return [...MAPA.toks.values()].filter(t => doEncontro.has(t.id) || (aVista(t) && (t.membro ? comJogadores : (t.dados || {}).mon)));
};
async function rolaIniciativaDe(tokens) {
  MAPA._iniSo = new Set(tokens.map(t => t.id)); // inimapa (901) só olha estes
  try {
    await act.inimapa();
  } finally {
    MAPA._iniSo = null;
  }
}
Object.assign(act, {
  async encomeca(botao) {
    const criaturas = encontroEscondido();
    if (!SESSAO.souMestre || !criaturas.length || botao.disabled) return;
    botao.disabled = true;
    if (!OBJETOS_DA_MESA.last) await carregaObjetosDaMesa();
    const correndo = iniciativaLigada();
    if (!(await mostraEncontro(criaturas))) return (botao.disabled = false);
    if (correndo) return rolaIniciativaDe(criaturas);
    const espera = botao.dataset.v === 'espera';
    await act.inimodo(); // abre o painel e deixa os jogadores rolarem
    await rolaIniciativaDe(quemLuta(criaturas, !espera));
    if (espera) return avisaNaMesa('As criaturas estão à vista e na ordem. Quando todos rolarem, toque em Começar combate.');
    act.iniini();
  }
});
