/* ================= FARPAS PRATEADAS, DOBRA DO VÓRTICE E MURCHAR E FLORESCER NA MESA =================
   As regras de cada magia ficam em mod/ficha/252 e app/40-ficha/252. Aqui, o que conversa com o mapa e com os outros aparelhos. */

const perguntaQualToken = (titulo, texto, tokens, acao, dados = '') =>
  abreJanela(
    `<h3>${titulo}</h3><p>${texto}</p><div class="chips">` +
      tokens.map(token => `<button class="chip" data-a="${acao}" data-v="${esc(token.id)}" ${dados}>${esc(nomeVisto(token))}</button>`).join('') +
      '</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-a="fechamodal">Ninguém</button></div>'
  );
const doMeuLado = (token, metros) =>
  [...MAPA.toks.values()].filter(outro => outro.id === token.id || (ladoDe(outro) === ladoDe(token) && metrosEntre(token, outro) <= metros + 0.01));

/* ---- Farpas Prateadas ---- */
const VANTAGEM_DAS_FARPAS = { aa: 1, sm: 1, uma: 1, uds: 1, n: 10, q: 'fim', anc: 'src', nt: 'vale numa só jogada: ataque, salvaguarda ou teste de atributo' };
/* gasta a magia e, depois da jogada, pergunta quem fica com a vantagem */
function pagaFarpas(ficha, forma, token) {
  gastaMagia(ficha, forma);
  setTimeout(() => escolheQuemGanhaFarpas(token), 1200);
}
function escolheQuemGanhaFarpas(token) {
  if (!SESSAO || !MAPA.toks.has(token.id)) return;
  perguntaQualToken('✨ Farpas Prateadas', 'Quem tem vantagem na próxima jogada?', doMeuLado(token, 18), 'farpasvan', `data-t="${esc(token.id)}"`);
}
function opcoesDeFarpas(token, alvo) {
  const { f: ficha, c: contas } = token.membro ? fichaDoMembro(token.membro) : {};
  if (!ficha || !contas || !(+ficha.pv.atual > 0) || modoDaReacao(ficha, FARPAS) === 'n') return [];
  if (!temReacaoLivre(token) || !opostos(token, alvo) || metrosEntre(token, alvo) > 18.01) return [];
  const forma = formaDePagarFarpas(ficha, contas);
  return forma ? [{ n: FARPAS, d: 'rola o d20 de novo e fica com o menor · gasta ' + forma.tx, forma }] : [];
}
/* o monstro passou: devolve o novo d20, ou 0 se ninguém usou. Sem prazo: o mestre vê a espera e pode seguir (rpsegue) */
async function farpasNaSalvaguarda(alvo, { tot, cd, at }) {
  if (!regraLigada('rea')) return 0;
  const quem = [...MAPA.toks.values()].filter(token => {
    if (!token.membro || !opostos(token, alvo) || !alcancaODono(token) || motivoDeNaoVer(token, alvo)) return false;
    return opcoesDeFarpas(token, alvo).length > 0;
  });
  if (!quem.length) return 0;
  const resposta = await pedeReacao('fs', { t: alvo.id, tot, cd, at }, quem, nomeVisto(alvo) + ' passou na salvaguarda');
  return resposta ? +resposta.r.novo || 0 : 0;
}
function usaFarpas(pedido, opcao, responde) {
  const token = MAPA.toks.get(pedido.e);
  const ficha = minhaFicha();
  if (!ficha) return responde(null);
  gravaEconomia(token, { re: 1 });
  COMBATE.reac = true;
  pagaFarpas(ficha, opcao.forma, token);
  salvaFicha(ficha);
  const novo = sorteiaFace(20);
  publicaNaMesa({
    label: infoDoToken(token).nome + ' · ⚡ ' + FARPAS,
    total: novo,
    det: 'novo d20 de ' + esc(nomeVisto(MAPA.toks.get(pedido.ds.t))) + ': vale o menor'
  });
  desenhaIniciativa();
  responde({ n: FARPAS, novo });
}

/* ---- Dobra do Vórtice ---- */
/* quem falhou é levado para onde o conjurador tocar; o alcance é medido dele */
function levaPelaDobra(ids, molde) {
  const levado = MAPA.toks.get(ids[0]);
  if (levado) comecaTeleporte(levado, +molde.dobra || 27, 'Dobra do Vórtice', null, molde.src);
}

/* ---- Murchar e Florescer ---- */
/* a área fica a até 18 m, com 3 m de raio */
function escolheQuemFloresce(token, quantos, modificador) {
  const comFicha = doMeuLado(token, 21).filter(outro => outro.membro);
  if (!comFicha.length) return;
  const texto = 'Uma criatura na área pode gastar ' + (quantos > 1 ? 'até ' + quantos + ' dados' : '1 dado') + ' de vida para se curar. Quem?';
  perguntaQualToken('🌿 Murchar e Florescer', texto, comFicha, 'florescequem', `data-q="${quantos}" data-m="${modificador}"`);
}
function opcoesDeFlorescer(token, alvo, { q: quantos, md: modificador }) {
  const ficha = token.membro === usuarioLogado.id && minhaFicha();
  const livres = ficha ? Math.min(+quantos || 1, window.dadosDeVidaSobrando(ficha)) : 0;
  return Array.from({ length: livres }, (_, i) => ({
    n: 'Gastar ' + (i + 1) + (i ? ' dados' : ' dado') + ' de vida',
    d: 'cura o que rolar ' + comSinal(+modificador || 0),
    quantos: i + 1
  }));
}
function usaFlorescer(pedido, opcao, responde) {
  const antes = idDaFichaAberta;
  idDaFichaAberta = minhaFicha().id; // os dados de vida saem da ficha aberta
  const cura = window.curaDoFlorescer(opcao.quantos, +pedido.ds.md || 0);
  if (view !== 'sessao') idDaFichaAberta = antes;
  if (cura != null) aplicaDanoDe(pedido.ds.a, pedido.e, cura, 'cura', 'Murchar e Florescer', true);
  responde({ n: 'Murchar e Florescer', v: cura || 0 });
}

/* pedidos destas magias a outro aparelho (mostraReacaoPedida e usaReacaoPedida, mod/mesa/090) */
const PEDIDOS_DAS_MAGIAS = {
  fs: {
    titulo: '⚡ Usar Farpas Prateadas?',
    texto: ds => `<b>${esc(nomeVisto(MAPA.toks.get(ds.t)))}</b> passou na salvaguarda de ${NOME_DO_ATRIBUTO[ds.at] || ''} contra CD <b>${+ds.cd}</b>.`,
    opcoes: opcoesDeFarpas,
    usa: usaFarpas
  },
  fl: {
    titulo: '🌿 Murchar e Florescer',
    texto: ds => `A magia de <b>${esc(nomeVisto(MAPA.toks.get(ds.a)))}</b> deixa você gastar dados de vida para se curar.`,
    semReacao: true,
    opcoes: opcoesDeFlorescer,
    usa: usaFlorescer
  }
};
Object.assign(act, {
  farpasvan(botao) {
    fechaJanela();
    pedeCondicoes([botao.dataset.v], [], FARPAS, { src: botao.dataset.t, ...VANTAGEM_DAS_FARPAS });
  },
  florescequem(botao) {
    fechaJanela();
    const alvo = MAPA.toks.get(botao.dataset.v);
    const eu = meuTokenNaCena();
    if (!alvo || !eu) return;
    pedeReacao('fl', { t: alvo.id, a: eu.id, q: +botao.dataset.q || 1, md: +botao.dataset.m || 0 }, [alvo]).then(resposta => {
      if (resposta) avisaNaMesa('🌿 ' + esc(nomeVisto(alvo)) + ' recuperou ' + (+resposta.r.v || 0) + ' PV.');
    });
  }
});
