/* ---------- Reações das subclasses de fãs e dos livros menores: linhas a mais nas tabelas de 40-ficha/232 ----------
   O que acontece depois está em mod/ficha/237; erros, chegadas e 1 natural, em mod/mesa/237. */

const comTexto = nome => ficha => temHabilidade(ficha, nome);
const doGolpeCorpoACorpo = s => !!s.ataque && s.ataque.c !== false;

/* ================= sofreu dano ou foi acertado ================= */
const reflexaoRotunda = (jeito, texto) => ({
  n: `Reflexão Rotunda (${jeito})`,
  tem: comTexto('Reflexão Rotunda'),
  vale: s => doGolpeCorpoACorpo(s) && autorPerto(1.5)(s) && (+s.autor.tam || 1) <= 2,
  d: s => `sofre o dano, e ${nomeVisto(s.autor)} faz DES ou ${texto}`,
  fx: sofreODano,
  apos: jeito === 'derrubar' ? 'rotundaDerruba' : 'rotundaEmpurra'
});
/* Dados Viciados: um dado por vez; dois no 9º e três no 17º */
const dadosViciados = quantos => ({
  n: `Dados Viciados (${quantos})`,
  uso: 'Dados Viciados',
  tem: ficha => comTexto('Aposta: Dados Viciados')(ficha) && nivelNaClasse(ficha, 'ladino') >= [0, 0, 9, 17][quantos],
  vale: s => erraComCa(s, 6 * quantos) && (usoDaReacao(s.ficha, s.contas, 'Dados Viciados') || {}).sobra >= quantos,
  d: s => `−${quantos}d6 no total ${s.ataque.t}, para o ataque errar`,
  fx: s => dano => {
    const { total } = rolaExpressao(quantos + 'd6');
    const errou = !!erraComCa(s, total);
    return { v: errou ? 0 : dano, tx: `−${total} (total ${s.ataque.t - total}): ${errou ? 'o ataque errou' : 'ainda acerta'}` };
  },
  erra: 1,
  ...(quantos > 1 ? { paga: ficha => descontaUsosAMais(ficha, 'Dados Viciados', quantos - 1) } : {})
});
/* o primeiro uso sai por `res`; aqui, os outros */
function descontaUsosAMais(ficha, nome, quantos) {
  const uso = usoDaReacao(ficha, calcula(ficha), nome);
  if (uso) ficha.res = { ...(ficha.res || {}), [uso.id]: (+(ficha.res || {})[uso.id] || 0) + quantos };
}
REACOES_AO_DANO.push(
  reflexaoRotunda('empurrar', 'é empurrado 3 m e fica com deslocamento 0'),
  reflexaoRotunda('derrubar', 'cai'),
  dadosViciados(1),
  dadosViciados(2),
  dadosViciados(3),
  {
    n: 'Coração Forjado',
    tem: comTexto('Forma Perfeita'),
    ca: s => Math.max(0, s.contas.m.sab),
    apos: 'coracaoForjado'
  },
  {
    n: 'Fuga na Tinta',
    uso: 'Fuga na Tinta',
    tem: comTexto('Fuga na Tinta'),
    vale: ficaDePe,
    d: () => 'sofre o dano e se cobre de Escuridão até o fim do próximo turno: você enxerga através dela',
    fx: sofreODano,
    apos: 'fugaNaTinta'
  }
);
/* Mestre da Esgrima (Pirata): o Adepto em Esgrima fez o ataque errar, e o pirata contra-ataca na mesma reação */
function completaMestreDaEsgrima(opcoes, situacao) {
  if (!situacao.eu || !situacao.autor || !temHabilidade(situacao.ficha, 'Mestre da Esgrima')) return;
  opcoes.filter(opcao => opcao.n === 'Adepto em Esgrima').forEach(opcao => (opcao.apos = () => depoisDaReacao('mestreDaEsgrima', situacao)));
}

/* ================= para si ou para um aliado ================= */
AJUDAS_QUE_FALTAVAM.push(
  { n: 'Mártir Sombrio', tem: comTexto('Mártir Sombrio') },
  { n: 'Deslocamento Temporal', tem: comTexto('Deslocamento Temporal') },
  { n: 'Futuro Convergente', tem: comTexto('Futuro Convergente') },
  { n: 'Conto da Arrogância', tem: comTexto('Conto da Arrogância') }
);
const ecoDe = token => [...MAPA.toks.values()].find(outro => (outro.dados || {}).ecoDe === token.id && estaDePe(outro));
/* a lista de ajudas também traz a característica pelo texto da classe: a primeira regra com o nome responde pelas duas */
REGRAS_DE_AJUDA.push(
  {
    nome: /^Mártir Sombrio$/,
    vale: s => !!s.q && !!ecoDe(s.token),
    ajuda(s) {
      const eco = ecoDe(s.token);
      const vaiParaOEco = () => {
        depoisDaReacao('ecoRecebe', { eu: s.token, eco, autor: s.atacante, ataque: s.q });
        return { v: 0, tx: 'o eco virou o alvo' };
      };
      s.oferece(36, 'o eco se põe na frente e vira o alvo do ataque', vaiParaOEco, { gasta: /^Mártir Sombrio/, mais: { ac: 1 } });
    }
  },
  {
    nome: /^Deslocamento Temporal$/,
    vale: s => !!s.q && s.ca != null,
    ajuda: s => s.oferece(9, 'o atacante rola de novo e vale o novo', atacanteRolaDeNovo(s, false), { gasta: /^Deslocamento Temporal/ })
  },
  {
    nome: /^Futuro Convergente$/,
    vale: s => !!s.q && s.ca != null,
    ajuda(s) {
      const erraPorUm = () => {
        depoisDaReacao('futuroConvergente', { eu: s.token });
        return { v: 0, tx: 'errou por um' };
      };
      s.oferece(18, 'o ataque erra por um · você ganha 1 nível de exaustão', erraPorUm, { mais: { ac: 1 } });
    }
  },
  {
    nome: /^Conto da Arrogância$/,
    vale: s => foiCritico(s) && !!s.atacante,
    ajuda(s) {
      const marcaOArrogante = v => {
        depoisDaReacao('contoDaArrogancia', { eu: s.token, ficha: s.f, autor: s.atacante });
        return { v, tx: 'quem acertou passa a sofrer críticos com mais facilidade' };
      };
      s.oferece(18, 'por 1 minuto, ataques com arma contra ' + nomeVisto(s.atacante) + ' são críticos com mais facilidade', marcaOArrogante, {
        gasta: /^Inspiração de Bardo/
      });
    }
  }
);

/* ================= salvaguarda que falhou ================= */
const maisUmD20 = { d: 'rola mais um d20 e vale o maior', de_novo: 1, maior: 1 };
RESGATES_QUE_FALTAVAM.push(
  {
    n: 'Clareza de Batalha',
    uso: 'Clareza de Batalha',
    tem: comTexto('Clareza de Batalha'),
    vale: ({ at, teste }) => at === 'des' && teste.tot + 4 >= teste.cd,
    faz: () => ({ d: 'soma 1d4', soma: '1d4' })
  },
  {
    n: 'Postura Defensiva',
    uso: 'Postura Defensiva',
    tem: ficha => comTexto('Postura Defensiva')(ficha) && !!(ficha.man || {}).post,
    vale: ({ at }) => at === 'for' || at === 'des',
    faz: () => maisUmD20
  },
  {
    n: 'Aprimoramento Sigílico',
    uso: 'Aprimoramento: salvaguarda',
    tem: comTexto('Aprimoramento Sigílico'),
    vale: ({ at, ficha, contas }) => ['for', 'des', 'con'].includes(at) && (usoDaReacao(ficha, contas, 'Runas carregadas') || {}).sobra > 0,
    faz: () => ({ ...maisUmD20, d: maisUmD20.d + ' · gasta 1 runa carregada', paga: ficha => descontaUsosAMais(ficha, 'Runas carregadas', 1) })
  }
);

/* nomes que respondem a outros momentos, para a lista de reações da ficha */
const REACOES_DE_OUTRA_HORA = ['Extrair Aspectos', 'Impulsão Arcana', 'Clareza de Catha', 'Poesia na Miséria', 'Ilha Temporal', 'Águas Tempestuosas'];
/* exported completaMestreDaEsgrima, REACOES_DE_OUTRA_HORA */
