/* ---------- Reações que acontecem na virada dos turnos ----------
   Alguém terminou ou começou o turno perto de mim: o app de cada jogador percebe sozinho (turnosViraram, chamada quando a iniciativa muda) e
   pergunta. Quem anda com a reação toca no mapa (comecaCaminhada, 155-teleporte): não gasta o deslocamento do turno nem provoca ataques. */

const comEfeitoMeu =
  nome =>
  ({ eu }) =>
    efeitosDoToken(eu).some(efeito => efeito.n === nome);
const metadeDoDeslocamento = eu => deslocamentoDe(eu).v / 2;
const daSubclasseComTexto =
  nome =>
  ({ ficha }) =>
    temHabilidade(ficha, nome);
/* as que são só andar. metros(eu): quanto; tem(s): s = { eu, ficha, contas, dele } */
const caminhada = (nome, tem, metros) => ({
  n: nome,
  quando: 'fim',
  alcance: 1.5,
  tem: s => tem(s) && metros(s.eu) > 0,
  d: ({ eu }) => `anda até ${textoEmMetros(metros(eu))} sem provocar ataques de oportunidade`,
  faz: ({ eu }) => comecaCaminhada(eu, metros(eu), nome)
});
/* as que já têm botão na ficha: marca quem virou o turno e usa o mesmo botão (ele gasta a reação e o uso) */
const peloBotao = usa => s => {
  if (view === 'sessao') idDaFichaAberta = s.ficha.id;
  marcaAlvos([s.dele.id]);
  usa(s);
};

/* enquanto os Esporos Espalhados estão no mapa, a reação do Halo não funciona */
const temCuboDeEsporos = eu => zonas().some(({ dados }) => dados.z.n === 'Esporos Espalhados' && dados.z.src === eu.id);

const REACOES_DA_VIRADA = [
  caminhada('Escaramuça', daSubclasseComTexto('Escaramuça'), metadeDoDeslocamento),
  caminhada('Diplomata do Elísio', ({ ficha }) => temTalento(ficha, ['pp_elisio']), metadeDoDeslocamento),
  caminhada('Voo Sombrio', comEfeitoMeu('Voo Sombrio'), eu => (deslocamentoDe(eu).v ? 3 : 0)),
  caminhada(
    'Transformação (Passos Longos)',
    s => /^transmorfo(24)?_passos$/.test(s.ficha.especie) && comEfeitoMeu('Transformação')(s),
    eu => (deslocamentoDe(eu).v ? 3 : 0)
  ),
  {
    n: 'Movimento Inspirador',
    quando: 'fim',
    alcance: 1.5,
    uso: 'Inspiração de Bardo',
    tem: s => daSubclasseComTexto('Movimento Inspirador')(s) && metadeDoDeslocamento(s.eu) > 0,
    d: ({ eu }) => `anda até ${textoEmMetros(metadeDoDeslocamento(eu))}, e um aliado a até 9 m pode fazer o mesmo com a reação dele`,
    faz: ({ eu }) => movimentoInspirador(eu)
  },
  {
    n: 'Puxão do Guardião',
    quando: 'fim',
    alcance: 9,
    uso: 'Puxão do Guardião',
    noBotao: 1,
    tem: ({ ficha, dele }) => modeloDaArmadura(ficha) === 'guardiao' && (+dele.tam || 1) <= 3,
    d: ({ dele }) => `${nomeVisto(dele)} faz FOR ou é puxado até 7,5 m para perto de você`,
    faz: peloBotao(s => act.artpuxao({ dataset: { r: s.uso.id } }))
  },
  {
    n: 'Galhos da Árvore',
    quando: 'ini',
    alcance: 9,
    noBotao: 1,
    tem: s => !!(s.ficha.dmgX || {}).furia && daSubclasseComTexto('Galhos da Árvore')(s),
    d: ({ dele }) => `${nomeVisto(dele)} faz FOR ou vem para perto de você, com deslocamento 0 neste turno`,
    faz: peloBotao(() => act.galhos())
  },
  {
    n: 'Halo de Esporos',
    quando: 'ini entra',
    alcance: 3,
    noBotao: 1,
    tem: s => daSubclasseComTexto('Halo de Esporos')(s) && !temCuboDeEsporos(s.eu),
    d: ({ dele }) => `${nomeVisto(dele)} faz CON ou sofre dano necrótico`,
    faz: peloBotao(() => act.haloesporos())
  },
  {
    n: 'Fujam, Tolos!',
    quando: 'ini',
    alcance: 18,
    uso: 'Fujam, Tolos!',
    tem: ({ ficha, dele }) => temTalento(ficha, ['de_terror']) && condicoesDe(dele).includes('amedrontado'),
    d: ({ dele }) => `${nomeVisto(dele)} faz SAB ou passa o turno fugindo de você`,
    faz: ({ eu, dele, contas }) =>
      pedeSalvaguarda({
        alvos: [dele.id],
        at: 'sab',
        cd: 8 + contas.m.car + contas.pb,
        nome: 'Dádiva do Terror',
        src: eu.id,
        cond: [],
        ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo', ja: 1, nt: 'passa este turno fugindo de ' + nomeVisto(eu) + ' pelo meio mais rápido' }
      })
  }
];

/* ================= perceber a virada ================= */
/* o que eu já vi: último turno começado (tt) e encerrado (tf) de cada um */
let viradaVista = null;
function turnosViraram(iniciativa) {
  const dados = iniciativa && iniciativa.dados.on ? iniciativa.dados : null;
  const antes = viradaVista;
  viradaVista = dados && { cid: dados.cid || '', tt: { ...(dados.tt || {}) }, tf: { ...(dados.tf || {}) } };
  if (!dados || !antes || antes.cid !== viradaVista.cid || !regraLigada('rea')) return;
  const mudou = marca => Object.keys(viradaVista[marca]).filter(id => (+viradaVista[marca][id] || 0) > (+antes[marca][id] || 0));
  const terminaram = mudou('tf');
  const comecaram = mudou('tt').filter(id => id === dados.vez);
  // depois de a tela da vez nova se arrumar; uma pergunta por vez
  setTimeout(async () => {
    for (const id of terminaram) await reageNaVirada(id, 'fim');
    for (const id of comecaram) await reageNaVirada(id, 'ini');
  }, 700);
}
async function reageNaVirada(idDaEntrada, quando) {
  try {
    for (const dele of tokensDaEntrada(OBJETOS_DA_MESA.m.get(idDaEntrada))) if (await perguntaDaVirada(dele, quando)) return;
  } catch (e) {}
}
const TEXTOS_DA_VIRADA = {
  fim: ['⚡ Fim do turno ao seu lado', 'terminou o turno'],
  ini: ['⚡ Começo de turno perto de você', 'começou o turno'],
  entra: ['⚡ Chegou perto de você', 'chegou perto'],
  sai: ['⚡ Saiu de perto de você', 'saiu do seu alcance']
};
/* true = usei a reação */
async function perguntaDaVirada(dele, quando) {
  const eu = SESSAO && meuTokenNaCena();
  if (!eu || eu.membro !== usuarioLogado.id || !opostos(eu, dele) || !estaDePe(dele) || !vejoParaReagir(eu, dele)) return false;
  const ficha = minhaFicha();
  if (!ficha || ehCpr(ficha) || (+ficha.pv.atual || 0) <= 0 || !temReacaoLivre(eu)) return false;
  const opcoes = opcoesDaVirada({ eu, dele, ficha, contas: calcula(ficha) }, quando);
  if (!opcoes.length) return false;
  const [titulo, oQueFez] = TEXTOS_DA_VIRADA[quando];
  const texto = `<b>${esc(nomeVisto(dele))}</b> ${oQueFez}. Quer usar a reação?`;
  const escolha = await reacaoEscolhe(titulo, texto, opcoes, ficha, 20);
  if (escolha < 0 || !SESSAO || !temReacaoLivre(eu)) return false;
  const { regra, situacao } = opcoes[escolha];
  if (!regra.noBotao) gastaReacaoDaFicha(eu, situacao.uso);
  regra.faz(situacao);
  return true;
}
const vejoParaReagir = (eu, dele) =>
  !dele.oculto && !condicoesDe(eu).includes('cego') && !(condicoesDe(dele).includes('invisivel') && !veInvisivel(eu, dele)) && !motivoDeNaoVer(eu, dele);
function opcoesDaVirada(base, quando) {
  const distancia = metrosEntre(base.eu, base.dele);
  return REACOES_DA_VIRADA.filter(regra => regra.quando.split(' ').includes(quando) && distancia <= regra.alcance + 0.01).flatMap(regra => {
    const uso = regra.uso && usoDaReacao(base.ficha, base.contas, regra.uso);
    const situacao = { ...base, uso: uso || null };
    if ((regra.uso && !(uso && uso.sobra > 0)) || modoDaReacao(base.ficha, regra.n) === 'n' || !regra.tem(situacao)) return [];
    return [{ n: regra.n, d: regra.d(situacao) + (uso ? ` · gasta 1 uso (${uso.sobra})` : ''), regra, situacao }];
  });
}

/* ================= andar com a reação ================= */
/* Movimento Inspirador: anda e oferece o mesmo ao aliado marcado (🎯) ou ao mais perto, até 9 m */
function movimentoInspirador(eu) {
  const metros = metadeDoDeslocamento(eu);
  const aliados = [...MAPA.toks.values()].filter(token => token.id !== eu.id && token.membro && !opostos(eu, token) && estaDePe(token));
  const perto = aliados.filter(token => metrosEntre(eu, token) <= 9.01 && temReacaoLivre(token) && metadeDoDeslocamento(token) > 0);
  const [aliado] = perto.sort((a, b) => MAPA.alvos.has(b.id) - MAPA.alvos.has(a.id) || metrosEntre(eu, a) - metrosEntre(eu, b));
  if (metros > 0) comecaCaminhada(eu, metros, 'Movimento Inspirador');
  if (aliado) pedeCondicoes([aliado.id], [], 'Movimento Inspirador', { src: eu.id, anda: 1 });
}
/* chegou o convite do bardo (poeUmEfeito, 060): o dono do token decide */
async function convidaParaAndar(token, nome) {
  if (token.membro !== usuarioLogado.id || !temReacaoLivre(token)) return;
  const ficha = minhaFicha(),
    metros = metadeDoDeslocamento(token);
  if (!ficha || !(metros > 0) || modoDaReacao(ficha, nome) === 'n') return;
  const opcao = { n: nome, d: `anda até ${textoEmMetros(metros)} sem provocar ataques de oportunidade` };
  if ((await reacaoEscolhe('💃 ' + esc(nome), 'O bardo abriu caminho para você. Quer usar a reação?', [opcao], ficha, 20)) < 0) return;
  if (!SESSAO || !temReacaoLivre(token)) return;
  gastaReacaoDaFicha(token, null);
  comecaCaminhada(token, metros, nome);
}
/* Tiros Magistrais (Arqueiro Arcano de 2024): erraram você */
async function tirosMagistrais(token, atacante, ficha) {
  const metros = metadeDoDeslocamento(token);
  if (!temHabilidade(ficha, 'Tiros Magistrais') || modoDaReacao(ficha, 'Tiros Magistrais') === 'n') return;
  const opcao = { n: 'Tiros Magistrais', d: `anda até ${textoEmMetros(metros)} sem provocar ataques de oportunidade e pode atirar` };
  if ((await reacaoEscolhe('⚡ Erraram você', 'Quer usar a reação?', [opcao], ficha)) < 0 || !SESSAO || !temReacaoLivre(token)) return;
  gastaReacaoDaFicha(token, null);
  if (metros > 0) comecaCaminhada(token, metros, 'Tiros Magistrais');
  pedeRevide(token, atacante, { n: 'Tiros Magistrais', tx: 'errou', gratis: 1, todas: 1, d: 'Um tiro na mesma reação: ande primeiro, se quiser.' });
}
/* Dádiva do Bebedor de Almas: um inimigo caiu a até 36 m (abateRecebe, mod/ficha/080) */
async function sugaAVida(ficha, contas, aviso) {
  const eu = SESSAO && temTalento(ficha, ['de_almas']) && meuTokenNaCena();
  const caido = eu && MAPA.toks.get(aviso.tok);
  if (!caido || !opostos(eu, caido) || metrosEntre(eu, caido) > 36.01 || !temReacaoLivre(eu) || (+ficha.pv.atual || 0) <= 0) return;
  const uso = usoDaReacao(ficha, contas, 'Sugar a Vida');
  if (!uso || uso.sobra < 1 || ficha.pv.atual >= contas.pv || modoDaReacao(ficha, 'Sugar a Vida') === 'n') return;
  const opcao = { n: 'Sugar a Vida', d: `recupera 50 PV · gasta 1 uso (${uso.sobra})` };
  if ((await reacaoEscolhe('⚡ ' + esc(aviso.n || 'Um inimigo') + ' caiu', 'Quer usar a reação?', [opcao], ficha)) < 0 || !SESSAO || !temReacaoLivre(eu))
    return;
  gastaReacaoDaFicha(eu, uso);
  aplicaDanoDe(eu.id, eu.id, 50, 'cura', 'Sugar a Vida', true);
}
