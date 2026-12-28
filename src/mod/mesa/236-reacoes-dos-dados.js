/* ---------- Reações que mexem com o acaso: Sorte Farta (aliado tirou 1), Pedra Ioun da Absorção (engole a magia) ----------
   E o Halo de Esporos de quem chega perto. O pedido entre aparelhos é o mesmo das outras reações (pedeReacao, 090). */

/* ================= Sorte Farta (talento de halfling): um aliado a até 9 m tirou 1 no d20 ================= */
const temSorteFarta = token => token.membro && (fichaEscondida(token) || temTalento(infoDoToken(token).f, ['x_sorte_farta']));
const podeDarSorte = (token, aliado) => podeAjudar(token, aliado) && metrosEntre(token, aliado) <= 9.01 && temSorteFarta(token);
const quemDaSorte = aliado => (SESSAO && aliado && !mesaEhCyberpunk(SESSAO) ? [...MAPA.toks.values()].filter(token => podeDarSorte(token, aliado)) : []);
function opcoesDeSorte(token, aliado) {
  const ficha = token.membro === usuarioLogado.id ? minhaFicha() : infoDoToken(token).f;
  if (!temTalento(ficha, ['x_sorte_farta']) || modoDaReacao(ficha, 'Sorte Farta') === 'n') return [];
  return podeDarSorte(token, aliado) ? [{ n: 'Sorte Farta', d: 'o 1 rola de novo, e vale o novo resultado' }] : [];
}
function sorteUsa(pedido, opcao, resp) {
  const token = MAPA.toks.get(pedido.e);
  gastaReacaoDaFicha(token, null);
  publicaNaMesa({ label: `${infoDoToken(token).nome} · 🍀 ${opcao.n}`, total: '↻', det: esc(nomeVisto(MAPA.toks.get(pedido.ds.t)) + ' rola o 1 de novo') });
  resp({ n: opcao.n });
}
/* pergunta a quem pode ajudar; devolve o novo d20, ou null se ninguém quis */
async function sorteFarta(aliado, texto) {
  const lista = quemDaSorte(aliado);
  if (!lista.length) return null;
  const resposta = await pedeReacao('d1', { t: aliado.id, tx: texto || '' }, lista);
  return resposta && SESSAO ? sorteiaFace(20) : null;
}
/* um ataque ou teste rolado (rolaD20, 10-nucleo/092) deu 1: true = está esperando a resposta, e `refaz` recebe o novo dado (ou 1) */
function sorteNoD20({ extra, src }, texto, refaz) {
  const quemRolou = src || (extra.presDe && MAPA.toks.get(extra.presDe));
  if (!quemRolou || !quemDaSorte(quemRolou).length) return false;
  sorteFarta(quemRolou, texto).then(novo => refaz(novo || 1));
  return true;
}

/* ================= Pedra Ioun da Absorção: anula magia que mira só em quem a usa ================= */
const PEDRAS_QUE_ABSORVEM = [
  ['ioun_absorve', 4],
  ['ioun_absorve2', 8]
];
function opcoesDeAbsorcao(token, { nv, alv }) {
  const { f: ficha } = token.membro ? fichaDoMembro(token.membro) : {};
  if (!ficha || !alv || alv.length !== 1 || alv[0] !== token.id) return [];
  return PEDRAS_QUE_ABSORVEM.flatMap(([chave, ate]) => {
    const nome = (TALENTOS_E_ITENS.I['m_' + chave] || {}).n;
    const uso = itemVestido(ficha, chave) && poderPronto(ficha, `Anular magia (até ${ate}º)`);
    if (!uso || nv > ate || uso.sobra < nv) return [];
    return [{ n: nome, d: `anula a magia, sem teste · gasta ${nv} dos ${uso.sobra} círculos que restam`, absorve: uso.id }];
  });
}
function absorveUsa(pedido, opcao, resp) {
  const token = MAPA.toks.get(pedido.e);
  const circulo = +pedido.ds.nv || 1;
  gastaReacaoDaFicha(token, { id: opcao.absorve }, circulo);
  resp({ n: infoDoToken(token).nome, com: opcao.n, sis: '2014', ok: 1, det: `magia de ${circulo}º absorvida` });
}

/* ================= Halo de Esporos: alguém entrou a até 3 m (movimentoReage, 070) ================= */
const podeTerHalo = token => token.membro && (fichaEscondida(token) || temHabilidade(infoDoToken(token).f, 'Halo de Esporos'));
/* no app do druida: a mesma pergunta do começo do turno (235) */
const chegouPerto = (token, dele) => {
  if (token && dele && token.membro === usuarioLogado.id) perguntaDaVirada(dele, 'entra');
};
