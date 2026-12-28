/* ---------- Reações das subclasses de fãs que respondem a um erro, a um 1 natural ou a quem chega e sai de perto ---------- */

/* ================= erraram a pessoa ================= */
function revidesDoErroDosFas(token, atacante, ficha) {
  const pode = nome => temHabilidade(ficha, nome) && modoDaReacao(ficha, nome) !== 'n';
  const analisado = efeitosDoToken(atacante).some(efeito => efeito.n === 'Aspectos extraídos' && efeito.src === token.id);
  if (analisado && pode('Extrair Aspectos'))
    pedeRevide(token, atacante, { n: 'Extrair Aspectos', tx: 'errou', d: 'Você já leu os aspectos dele: gasta a reação para um ataque desarmado.' });
  const impulsao = pode('Impulsão Arcana') && usoDaReacao(ficha, calcula(ficha), 'Impulsão Arcana');
  if (impulsao && impulsao.sobra > 0 && magiasDeUmAlvo(ficha).length)
    pedeRevide(token, atacante, {
      n: 'Impulsão Arcana',
      tx: 'errou',
      soMagia: 1,
      res: impulsao.id,
      d: 'Gasta a reação e o uso do dia para lançar uma magia nele.'
    });
}

/* ================= alguém tirou 1 natural: Poesia na Miséria (Bardo da Tragédia) ================= */
const podeRimar = token => token.membro && (fichaEscondida(token) || temHabilidade(infoDoToken(token).f, 'Poesia na Miséria'));
/* chamada no aparelho de quem rolou; a rolagem não espera */
function avisaDoUmNatural(quemRolou) {
  if (!SESSAO || !quemRolou || !regraLigada('rea') || mesaEhCyberpunk(SESSAO)) return;
  [...MAPA.toks.values()]
    .filter(token => podeRimar(token) && !opostos(token, quemRolou) && metrosEntre(token, quemRolou) <= 9.01 && temReacaoLivre(token))
    .forEach(token => mandaReacao({ k: 'n1', id: 'n1', e: token.id, a: quemRolou.id }, donoDaReacao(token)));
}
async function poesiaNaMiseria(token, quemRolou) {
  if (!token || !quemRolou || token.membro !== usuarioLogado.id || !temReacaoLivre(token)) return;
  const ficha = minhaFicha();
  const nome = 'Poesia na Miséria';
  if (!temHabilidade(ficha, nome) || (+ficha.pv.atual || 0) <= 0 || !(+(ficha.res || {}).insp > 0) || modoDaReacao(ficha, nome) === 'n') return;
  const texto = `<b>${esc(nomeVisto(quemRolou))}</b> tirou 1 no d20. Quer usar a reação?`;
  if ((await reacaoEscolhe('🎭 ' + nome, texto, [{ n: nome, d: 'recupera uma Inspiração de Bardo' }], ficha, 20)) < 0) return;
  if (!SESSAO || !temReacaoLivre(token)) return;
  gastaReacaoDaFicha(token, { id: 'insp' }, -1);
}

/* ================= quem chega e quem sai de perto (movimentoReage, 070) ================= */
const alcanceDaPessoa = ficha =>
  Math.max(1.5, ...((ficha && ficha.armas) || []).filter(arma => arma.ativa !== false && arma.flag !== 'r').map(arma => +alcanceDaArma(arma).n || 1.5));
/* que pergunta cada um pode querer: [característica, metros, também quando sai] */
const VIGIAS = [
  ['Halo de Esporos', () => 3, false],
  ['Ilha Temporal', () => 1.5, false],
  ['Águas Tempestuosas', alcanceDaPessoa, true]
];
/* entra(m) e sai(m): o movimento cruzou essa distância? */
function avisaOsVigias(vigia, quemAndou, entra, sai) {
  if (!vigia.membro || !regraLigada('rea')) return;
  const { f: ficha } = infoDoToken(vigia);
  const escondida = fichaEscondida(vigia);
  const quer = (momento, cruzou, vale) =>
    VIGIAS.some(regra => vale(regra) && cruzou(regra[1](ficha)) && (escondida || temHabilidade(ficha, regra[0]))) &&
    mandaReacao({ k: 'en', id: 'en', q: momento, e: vigia.id, a: quemAndou.id }, donoDaReacao(vigia));
  quer('entra', entra, () => true) || quer('sai', sai, regra => regra[2]);
}
const aguasTempestuosas = ({ eu, dele, contas }) => {
  aplicaDanoDe(eu.id, dele.id, rolaExpressao('1d12').total, 'concussão', 'Águas Tempestuosas');
  pedeSalvaguarda({ alvos: [dele.id], at: 'for', cd: 8 + contas.pb + contas.m.car, nome: 'Águas Tempestuosas', src: eu.id, cond: ['caido'] });
};
REACOES_DA_VIRADA.push(
  {
    n: 'Ilha Temporal',
    quando: 'entra',
    alcance: 1.5,
    uso: 'Ilha Temporal',
    tem: daSubclasseComTexto('Ilha Temporal'),
    d: ({ dele }) => `faz a ação de Ataque contra ${nomeVisto(dele)} agora`,
    faz({ eu, dele }) {
      const total = Math.max(1, quantosAtaques(eu));
      for (let i = 1; i <= total; i++)
        pedeRevide(eu, dele, {
          n: total > 1 ? `Ilha Temporal (${i} de ${total})` : 'Ilha Temporal',
          tx: 'chegou perto de',
          gratis: 1,
          d: 'Um ataque da mesma reação.'
        });
    }
  },
  {
    n: 'Águas Tempestuosas',
    quando: 'entra sai',
    alcance: 99, // o alcance da arma já foi conferido no movimento
    tem: daSubclasseComTexto('Águas Tempestuosas'),
    d: ({ dele }) => `${nomeVisto(dele)} sofre 1d12 de concussão e faz FOR ou cai`,
    faz: aguasTempestuosas
  }
);

/* ================= a salvaguarda de alguém falhou (ajudasNaSalvaguarda, 130) ================= */
const futuroNaSalvaguarda = ficha =>
  temHabilidade(ficha, 'Futuro Convergente') ? [{ n: 'Futuro Convergente', d: 'passa por um · você ganha 1 nível de exaustão', passa: 1, exausto: 1 }] : [];
function ajudasDosFasNaSalvaguarda(ficha, contas, { at }) {
  const comUso = (nome, extra) => {
    const uso = temHabilidade(ficha, nome) && usoDaReacao(ficha, contas, nome);
    return uso && uso.sobra > 0 ? [{ n: nome, res: uso.id, novo: 1, ...extra, d: extra.d + ` · gasta 1 uso (${uso.sobra})` }] : [];
  };
  return [
    ...comUso('Deslocamento Temporal', { d: 'rola de novo e vale o novo' }),
    ...(at === 'sab' ? comUso('Clareza de Catha', { d: 'rola mais um d20 e vale o maior', maior: 1 }) : [])
  ];
}
