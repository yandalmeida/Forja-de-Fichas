/* ================= OUTROS LIVROS OFICIAIS: o que os botões de 40-ficha/247 fazem ================= */

/* tira de um token os efeitos postos com magia por inimigos dele; os dos aliados ficam */
function encerraMagiasInimigas(token, nome) {
  const deInimigo = efeito => efeito.mag && MAPA.toks.has(efeito.src) && opostos(MAPA.toks.get(efeito.src), token);
  const presos = efeitosDoToken(token).filter(deInimigo);
  if (!presos.length) return false;
  const quais = presos.map(({ n }) => esc(n)).join(', ');
  // de outra pessoa: o pedido passa por quem controla o token
  presos.forEach(({ id }) => tiraEfeito(token.id, [id]));
  avisaNaMesa('✨ ' + nome + ': ' + esc(nomeVisto(token)) + ' fica livre de ' + quais + '.');
  return true;
}
/* Entre os Mortos (Patrono Imortal): morto-vivo que mira você faz SAB. Mesmo formato de santuarioNatural (mod/ficha/244) */
function entreOsMortos(alvo, atacante) {
  const { f: ficha } = infoDoToken(alvo);
  if (!ficha || ehCpr(ficha) || !oficial('bruxo', 'scag_imortal', 1)(ficha) || !/^morto-vivo/i.test(tipoDaCriatura(atacante))) return null;
  return { id: 'entremortos', san: cdDeMagiaDa(calcula(ficha), 'bruxo'), sanN: 'Entre os Mortos', dia: 1 };
}
/* Legião de Um (Eco 18º): sem usos, recupera um Liberar Encarnação ao rolar iniciativa (recuperacoesNaIniciativa, mod/ficha/201) */
const recursosDaIniciativa = [
  [oficial('guerreiro', 'egw_eco', 18), 'Liberar Encarnação', 'Legião de Um'],
  [oficial('guerreiro', 'au24_arqueiro24', 10), 'Tiro Arcano', 'Tiro Sempre Pronto', 1], // o 1: mesmo com usos sobrando
  [oficial('patrulheiro', 'ww24_demonios', 15), 'Fragmentos de Alma', 'Estilhaçar Almas']
];
function recuperaSeAcabou(ficha, notas) {
  recursosDaIniciativa.forEach(([vale, nome, origem, sempre]) => {
    const recurso = vale(ficha) && recursoPorNome(ficha, [nome]);
    if (!recurso || (sempre ? !(+(ficha.res || {})[recurso.id] > 0) : usosQueSobram(ficha, recurso) > 0)) return;
    ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) - 1 };
    notas.push(origem + ': 1 uso de ' + nome);
  });
}

/* Devastação do Gigante (Caminho do Gigante): Grande enquanto a fúria durar (aoLigarDanoDosLivros, mod/ficha/208). O Enorme do 14º é escolha: mude o tamanho na ficha */
const GRANDE = 2;
function tamanhoDaFuria(ficha, ligada) {
  if (!oficial('barbaro', 'bgg_gigante', 3)(ficha)) return;
  if (ligada && !ficha.artGigante && (+ficha.tokTam || 1) < GRANDE) mudaTamanho(GRANDE);
  if (!ligada && ficha.artGigante) mudaTamanho(0);
}

const LACO_DO_DRACO = 'Laço de Presa e Escama';
const invocaDracoSimples = PASSOS_DOS_LIVROS.invocadraco.faz;
/* no 7º, você resiste ao elemento enquanto o draco existir */
PASSOS_DOS_LIVROS.invocadraco.faz = situacao => {
  invocaDracoSimples(situacao);
  const { eu, ficha, escolha } = situacao;
  if (nivelNaClasse(ficha, 'patrulheiro') < 7) return;
  tiraEfeitoPeloNome(eu, LACO_DO_DRACO);
  pedeCondicoes([eu.id], [], LACO_DO_DRACO, { ...ATE_O_DESCANSO(eu), res: escolha, nt: 'enquanto o draco estiver invocado' });
};

const AVATAR_DO_ECO = 'Avatar do Eco';
const FLAGELO = 'Flagelo dos Antigos';
/* o recurso de pontos de feitiçaria, tenha ou não pontos gastos */
const feiticariaDe = (ficha, contas = calcula(ficha)) => recursosDaFicha(ficha, contas).find(({ n }) => /pontos? de feiti/i.test(n));
const armaAtiva = ficha => (ficha.armas || []).find(arma => arma.ativa !== false);
Object.assign(PASSOS_DOS_LIVROS, {
  quebramagia: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length === 1 ? '' : 'marque (🎯) o aliado que você curou.'),
    faz({ eu }) {
      const [aliado] = aliadosMarcados(eu, 36);
      if (!encerraMagiasInimigas(aliado, 'Quebrar Magia')) avisaNaMesa('✨ Quebrar Magia: ' + esc(nomeVisto(aliado)) + ' não tem magia de inimigo.');
    }
  },
  avatareco: {
    eco: ({ eu }) => (efeitosDoToken(eu).some(efeito => efeito.n === AVATAR_DO_ECO) ? '' : 'ac'),
    mesa: true,
    impede: () => (criaturaMinha('ecoDe') ? '' : 'manifeste o eco primeiro.'),
    faz({ eu }) {
      if (efeitosDoToken(eu).some(efeito => efeito.n === AVATAR_DO_ECO)) return tiraEfeitoPeloNome(eu, AVATAR_DO_ECO);
      pedeCondicoes([eu.id], ['cego', 'surdo'], AVATAR_DO_ECO, { ...porMinutos(eu, 10), nt: 'vê e ouve pelo eco, que vai a até 300 m' });
    }
  },
  legiaoeco: {
    mesa: true,
    impede: () => (criaturaMinha('ecoDe') ? '' : 'manifeste o primeiro eco antes.'),
    faz({ eu, ficha }) {
      const primeiro = criaturaMinha('ecoDe');
      const outro = [...MAPA.toks.values()].find(token => (token.dados || {}).eco2De === eu.id);
      if (outro) salvaDadosDoToken(outro, { hp: 1, cond: [] });
      else poeVariasCriaturas(eu, primeiro.dados.mon, 1, ' 2 de ' + (ficha.nome || '?'), { eco2De: eu.id });
    }
  },
  tocatumulo: {
    mesa: true,
    impede: ({ eu }) => (iniciativaLigada() && situacaoUsou(eu, 'tocatumulo') ? 'só uma vez por turno.' : ''),
    faz({ eu, ficha }) {
      situacaoMarca(eu, 'tocatumulo');
      const [dado] = String((armaAtiva(ficha) || {}).dado || '1d10').match(/d\d+/) || ['d10'];
      const noPavor = (ficha.dmgX || {}).pavor ? { dm: '+1' + dado, uma: 1 } : {};
      pedeCondicoes([eu.id], [], 'Tocado pelo Túmulo', { ...ateOFimDesteTurno(eu), livre: 1, armaTp: 'necrótico', ...noPavor });
    }
  },
  projetaesp: {
    eco: 'ac',
    mesa: true,
    faz({ eu, contas }) {
      const nome = 'Projeção Espiritual';
      mudaFicha(ficha => {
        ficha.conc = nome;
      });
      pedeCondicoes([eu.id], [], nome, {
        ...{ ...porUmaHora(eu), conc: 1, mag: nome, vv: contas.desl, res: 'cortante, concussão, perfurante' },
        nt: 'o corpo fica inconsciente; atravessa criaturas e objetos'
      });
    }
  },
  faselua: {
    escolhas: ({ ficha }) => Object.entries(FASES_DA_LUA).filter(([fase]) => fase !== ficha.faseLua),
    impede: ({ ficha, contas }) => {
      if (!ficha.faseLua || ficha.faseNova) return '';
      if (nivelNaClasse(ficha, 'feiticeiro') < 6) return 'só muda depois de um descanso longo.';
      const pontos = feiticariaDe(ficha, contas);
      return pontos && usosQueSobram(ficha, pontos) > 0 ? '' : 'sem pontos de feitiçaria.';
    },
    eco: ({ ficha }) => (!ficha.faseLua || ficha.faseNova ? '' : 'bo'),
    faz({ ficha, escolha }) {
      const pontos = ficha.faseLua && !ficha.faseNova && feiticariaDe(ficha);
      if (pontos) gastaRecurso(pontos.id);
      mudaFicha(dados => {
        dados.faseLua = escolha;
        delete dados.faseNova;
      });
    }
  },
  dadivalunar: {
    faz: () =>
      mudaFicha(ficha => {
        const pontos = feiticariaDe(ficha);
        if (pontos) ficha.res = { ...(ficha.res || {}), [pontos.id]: Math.max(0, (+(ficha.res || {})[pontos.id] || 0) - 1) };
      })
  },
  acaosolid: {
    eco: 'bo',
    mesa: true,
    escolhas: ({ ficha }) => armasPara(ficha, () => true),
    faz: situacao => golpeComArma(situacao, 'Ação Solidária', { comOportunidades: true })
  },
  rhonas: { eco: 're', mesa: true, faz: maisDez('Bênção de Rhonas') },
  visoesfuturo: {
    eco: 'ac',
    mesa: true,
    faz({ eu }) {
      const quem = aliadoOuEu(eu, 1.5);
      pedeCondicoes([quem.id], [], 'Visões do Futuro', {
        ...porUmMinuto(eu),
        aa: 1,
        sm: 1,
        ac: -1,
        tk: 'for des con int sab car',
        nt: 'Presciência: não pode ser surpreendido'
      });
    }
  },
  flageloant: {
    mesa: true,
    impede: situacao => (criaturaMinha('primevoDe') ? (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.') : 'chame o companheiro primeiro.'),
    escolhas: espacosDeMagia,
    faz({ eu, escolha }) {
      const circulo = +escolha;
      const companheiro = criaturaMinha('primevoDe');
      gastaEspacoDe(circulo);
      aplicaDanoDe(eu.id, companheiro.id, 10 * circulo, 'temp', FLAGELO, true);
      pedeCondicoes([companheiro.id], [], FLAGELO, { ...porUmaHora(eu), dm: '+1d8+' + circulo, vp: 1.5 * circulo, nt: 'Enorme' });
    }
  }
});

/* descanso longo (act.longo, mod/ficha/900): trocar a fase fica de graça */
function descansoDosOutrosOficiais(ficha) {
  if (ficha.faseLua) ficha.faseNova = 1;
  descansoLongoDoFantasma(ficha); // 248
}

/* exported tamanhoDaFuria, entreOsMortos, recuperaSeAcabou, descansoDosOutrosOficiais */

/* Devastação do Gigante (Caminho do Gigante): em fúria, + 1,5 m de alcance; 3 m no 14º (alcanceDoGolpe, mod/ficha/221) */
function alcanceDaDevastacao(ficha, alcance) {
  if (alcance.t !== 'cac' || !comFuria(oficial('barbaro', 'bgg_gigante', 3))(ficha)) return alcance;
  return { ...alcance, n: alcance.n + (nivelNaClasse(ficha, 'barbaro') >= 14 ? 3 : 1.5) };
}
