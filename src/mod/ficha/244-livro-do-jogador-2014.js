/* ================= LIVRO DO JOGADOR DE 2014: o que os botões de 40-ficha/244 fazem ================= */
const ehFadaOuElemental = token => /^(fada|elemental)/i.test(tipoDaCriatura(token));
const atacaDaNatureza = token => /^(besta|fera|planta)/i.test(tipoDaCriatura(token));

/* ---- ganchos ---- */
/* Proteção Natural (Terra 10º): fadas e elementais não enfeitiçam nem amedrontam (foraDasBarreiras, mod/mesa/130) */
function foraDaProtecaoNatural(pedido, alvos) {
  const fonte = pedido.src && MAPA.toks.get(pedido.src);
  const encanta = (pedido.cond || []).some(condicao => condicao === 'enfeiticado' || condicao === 'amedrontado');
  if (!fonte || !encanta || pedido.dano || !ehFadaOuElemental(fonte)) return alvos;
  const protegido = id => {
    const { f: ficha } = infoDoToken(MAPA.toks.get(id));
    return !!ficha && !ehCpr(ficha) && daBase('druida', 'terra', 10, NUNCA)(ficha);
  };
  const livres = alvos.filter(protegido);
  if (livres.length) avisaNaMesa('🌿 Proteção Natural: ' + livres.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ') + ' não é afetado.');
  return alvos.filter(id => !protegido(id));
}
/* Santuário Natural (Terra 14º): fera ou planta que ataca faz SAB (santuarioDeixaAtacar, 20-mesa/080). Mesmo formato de um efeito */
function santuarioNatural(alvo, atacante) {
  const { f: ficha } = infoDoToken(alvo);
  if (!ficha || ehCpr(ficha) || !atacaDaNatureza(atacante) || !daBase('druida', 'terra', 14, NUNCA)(ficha)) return null;
  return { id: 'santnatural', san: cdDeMagiaDa(calcula(ficha), 'druida'), sanN: 'Santuário Natural', dia: 1 };
}
/* Caminho da Floresta (Terra 6º) e Caminho da Terra (patrulheiro 8): vantagem contra plantas de magia (ajusteDaSalvaguarda, mod/mesa/130) */
const MAGIAS_DE_PLANTAS = /^(constri[çc][ãa]o|enredar|crescer espinhos|crescimento de plantas|muralha de espinhos|vinha|chicote de espinhos|golpe constritor)/i;
const pisaNasPlantas = (ficha, nome) =>
  !!ficha &&
  MAGIAS_DE_PLANTAS.test(nome || '') &&
  (daBase('druida', 'terra', 6, NUNCA)(ficha) || (ficha.sis === '2014' && nivelNaClasse(ficha, 'patrulheiro') >= 8));
/* Matador de Inimigos no ataque que errou por até SAB (situacaoErro, 10-nucleo/080). Mesmo formato de ajudasNoErro */
function matadorNoErro(ficha, src, alvo, falta) {
  if (!mataFavoritos(ficha) || situacaoUsou(src, 'matador14') || !ehInimigoFavorito(ficha, alvo)) return [];
  const sabedoria = Math.max(1, calcula(ficha).m.sab);
  return sabedoria >= falta ? [{ d: { id: 'matador14', n: 'Matador de Inimigos', hit: sabedoria, marca: 1 }, q: 1, mx: sabedoria }] : [];
}
/* Furtividade Suprema (Ladrão 9º, 2014): vantagem se andou no máximo metade do deslocamento no turno (act.skr, mod/ficha/900) */
function andaNaSurdina(ficha, pericia) {
  return pericia === 'furt' && daBase('ladino', 'ladrao', 9, NUNCA)(ficha) && andouPouco();
}
function andouPouco() {
  const eu = SESSAO && tokenDaFichaAberta();
  return !eu || !iniciativaLigada() || (+economiaDe(eu).mv || 0) <= deslocamentoDe(eu).v / 2 + 0.01;
}

/* ---- Conheça Seu Inimigo: igual, superior ou inferior em duas coisas ---- */
const COISAS_A_COMPARAR = {
  for: ['Força', contas => contas.at.for, monstro => +monstro.at.for || 10],
  des: ['Destreza', contas => contas.at.des, monstro => +monstro.at.des || 10],
  con: ['Constituição', contas => contas.at.con, monstro => +monstro.at.con || 10],
  ca: ['Classe de Armadura', (contas, eu) => infoDoToken(eu).ca, (monstro, alvo) => infoDoToken(alvo).ca],
  pv: ['PV atuais', (contas, eu) => (infoDoToken(eu).pv || [0])[0], (monstro, alvo) => (infoDoToken(alvo).pv || [0])[0]]
};
const PARES_A_COMPARAR = Object.keys(COISAS_A_COMPARAR).flatMap((a, i, todas) =>
  todas.slice(i + 1).map(b => [a + '+' + b, COISAS_A_COMPARAR[a][0] + ' e ' + COISAS_A_COMPARAR[b][0]])
);
function comparaComigo({ eu, contas, escolha }) {
  const alvo = marcadosSemMim(eu)[0];
  const { f: ficha, mon: monstro } = infoDoToken(alvo);
  const frases = escolha.split('+').map(chave => {
    const [nome, minha, dele] = COISAS_A_COMPARAR[chave];
    const outro = ficha && !['ca', 'pv'].includes(chave) ? calcula(ficha).at[chave] : dele(monstro || { at: {} }, alvo);
    const diferenca = +outro - +minha(contas, eu);
    return nome + ': ' + (diferenca > 0 ? 'superior' : diferenca < 0 ? 'inferior' : 'igual');
  });
  mostraAviso('Conheça Seu Inimigo · ' + nomeVisto(alvo) + ' · ' + frases.join(' · '));
}

/* ---- Companheiro do Patrulheiro ---- */
const DO_NIVEL_DO_PATRULHEIRO = ({ ficha }) => nivelNaClasse(ficha, 'patrulheiro');
function chamaCompanheiro(situacao) {
  const { eu, ficha, contas, escolha } = situacao;
  const besta = clone(SRDMON.find(({ id }) => id === escolha));
  const { pb } = contas;
  const nivel = DO_NIVEL_DO_PATRULHEIRO(situacao);
  const treina = golpe => (golpe.dano && golpe.atk !== '' && golpe.atk != null ? { ...golpe, atk: +golpe.atk + pb, dano: golpe.dano + '+' + pb } : golpe);
  const temMultiplos = [...(besta.tr || []), ...(besta.ac || [])].some(({ n }) => /^ataques m[úu]ltiplos/i.test(n || ''));
  const furia = nivel >= 11 && !temMultiplos ? [{ n: 'Ataques Múltiplos', t: 'Faz dois ataques (Fúria Bestial).' }] : [];
  const treinada = {
    ...besta,
    ca: +besta.ca + pb,
    pv: Math.max(+besta.pv || 1, 4 * nivel),
    ac: (besta.ac || []).map(treina),
    tr: [...(besta.tr || []), ...furia]
  };
  const velha = minhaBesta(eu);
  const dados = { compDe: ficha.id, compSrc: eu.id };
  if (velha) salvaDadosDoToken(velha, { ...dados, mon: treinada, hp: treinada.pv, max: treinada.pv, ca: treinada.ca, temp: 0, cond: [], efs: [] });
  else poeVariasCriaturas(eu, treinada, 1, ' de ' + (ficha.nome || '?'), dados);
  avisaNaMesa('🐾 ' + esc(treinada.nome) + ' anda com você: CA ' + treinada.ca + ', ' + treinada.pv + ' PV.');
}

/* ---- Artes Sombrias: a magia entra na lista (sem espaço) e é conjurada na hora ---- */
const ARTES_SOMBRIAS = ['Escuridão', 'Passos sem Rastro', 'Silêncio', 'Visão no Escuro'];
function conjuraNasSombras({ escolha }) {
  const jaTem = ({ nome }) => nomeSimples(nome) === nomeSimples(escolha);
  mudaFicha(ficha => {
    if (!(ficha.magias || []).some(jaTem))
      ficha.magias = [...(ficha.magias || []), { nome: escolha, nv: 2, dano: '', prep: true, ab: 'sab', tag: 'Artes Sombrias' }];
  });
  conjuraMagia(fichaAberta().magias.findIndex(jaTem), 'free', 2);
}

const LENDO = 'Ler Pensamentos';
const quemEuLeio = eu => [...MAPA.toks.values()].find(token => efeitosDoToken(token).some(efeito => efeito.n === LENDO && efeito.src === eu.id));
const encantadoPorMim = eu => token => efeitosDoToken(token).some(efeito => efeito.src === eu.id && (efeito.cond || []).includes('enfeiticado'));
const DADOS_DO_BOMBARDEIO = ['d4', 'd6', 'd8', 'd10', 'd12'].map(dado => [dado, 'Mais 1' + dado]);
const limpaEras = () =>
  mudaFicha(ficha => {
    ficha.erasPericia = '';
  });

/* Sintonia Totêmica do Alce e do Tigre: só em alguém Grande ou menor */
function alvoMaiorQueGrande({ eu }) {
  const alvo = umInimigoPerto(eu, 1.5);
  return alvo && window.tamanhoDaCriatura(alvo) > 3 ? 'só em alguém Grande ou menor.' : '';
}
Object.assign(PASSOS_DOS_LIVROS, {
  eras: {
    eco: 'ac',
    escolhas: () => PERICIAS.map(([chave, nome]) => [chave, nome]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.erasPericia = escolha;
      })
  },
  fimeras: { faz: limpaEras },
  lepensa: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'sab', {
        ...{ at: 'sab', nome: LENDO, cond: [], ef: { ...porUmMinuto(situacao.eu), livre: 1, nt: 'pensamentos superficiais lidos a até 18 m' } }
      })
  },
  sugerepensa: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (quemEuLeio(eu) ? '' : 'ninguém está sob o seu Ler Pensamentos.'),
    faz({ eu }) {
      const alvo = quemEuLeio(eu);
      tiraEfeitoPeloNome(alvo, LENDO);
      mudaFicha(ficha => {
        ficha.conc = 'Sugestão';
      });
      pedeCondicoes([alvo.id], [], 'Sugestão', {
        src: eu.id,
        n: 4800,
        q: 'ini',
        anc: 'src',
        livre: 1,
        conc: 1,
        mag: 'Sugestão',
        nt: 'segue a sugestão que ouviu; acaba se você o ferir'
      });
    }
  },
  senhornatureza: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => ([...MAPA.toks.values()].some(encantadoPorMim(eu)) ? '' : 'nenhuma criatura está enfeitiçada por você.'),
    faz({ eu }) {
      const quem = [...MAPA.toks.values()].filter(encantadoPorMim(eu));
      pedeCondicoes(idsDos(quem), [], 'Senhor da Natureza', {
        src: eu.id,
        n: 1,
        q: 'fim',
        anc: 'alvo',
        nt: 'no próximo turno, faz o que ' + nomeVisto(eu) + ' mandou'
      });
    }
  },
  alceatropela: {
    eco: 'bo',
    mesa: true,
    impede: situacao => umMarcado(1.5)(situacao) || alvoMaiorQueGrande(situacao),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 1.5).id],
        at: 'for',
        cd: cdDaClasse(contas, 'for'),
        nome: 'Sintonia do Alce',
        dano: '1d12' + comSinal(contas.m.for),
        tipo: 'concussão',
        cond: ['caido'],
        src: eu.id,
        ef: { src: eu.id }
      })
  },
  tigrebote: golpeExtra('bo', 'Sintonia do Tigre', {
    impede: situacao => alvoMaiorQueGrande(situacao) || (!iniciativaLigada() || andouSeisMetros(situacao.eu) ? '' : 'só depois de andar 6 m em linha reta.')
  }),
  bombardeio: {
    mesa: true,
    impede(situacao) {
      if (iniciativaLigada() && situacaoUsou(situacao.eu, 'bombardeio')) return 'só uma vez por turno.';
      return umMarcado(180)(situacao);
    },
    escolhas: () => DADOS_DO_BOMBARDEIO,
    faz(situacao) {
      situacaoMarca(situacao.eu, 'bombardeio');
      fereUm(situacao, '1' + situacao.escolha, (ultimoDano && ultimoDano.tipo) || 'energia', 'Bombardeio de Magia');
    }
  },
  comparainim: {
    mesa: true,
    impede: ({ eu }) => (iniciativaLigada() ? 'só fora de combate.' : marcadosSemMim(eu).length ? '' : 'marque (🎯) uma criatura.'),
    escolhas: () => PARES_A_COMPARAR,
    faz: comparaComigo
  },
  maomalab: { eco: 'bo', escolhas: () => USOS_DAS_MAOS.slice(0, 2), faz: usaMaosRapidas },
  apagamemoria: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (marcadosSemMim(eu).some(encantadoPorMim(eu)) ? '' : 'marque (🎯) quem está enfeitiçado por você.'),
    faz(situacao) {
      const horas = Math.max(1, 1 + situacao.contas.m.car);
      testeDe(situacao, [marcadosSemMim(situacao.eu).find(encantadoPorMim(situacao.eu))], 'int', {
        ...{
          at: 'int',
          nome: 'Alterar Memórias',
          cond: [],
          ef: { src: situacao.eu.id, n: 4800, q: 'ini', anc: 'src', livre: 1, nt: 'esqueceu até ' + horas + ' h' }
        }
      });
    }
  },
  pedratrans: {
    escolhas: () => PEDRAS,
    faz({ eu, escolha }) {
      const aliado = eu && aliadosMarcados(eu, 1.5)[0];
      const nome = 'Pedra de Transmutação';
      mudaFicha(ficha => {
        ficha.pedraTrans = aliado ? '' : escolha;
      });
      if (eu) [...MAPA.toks.values()].filter(t => efeitosDoToken(t).some(e => e.n === nome && e.src === eu.id)).forEach(t => tiraEfeitoPeloNome(t, nome));
      if (!aliado && escolha !== 'escuro') return;
      if (!eu) return;
      const [, texto] = PEDRAS.find(([chave]) => chave === escolha);
      const conta = escolha === 'desl' ? { vp: 3 } : ELEMENTOS_DA_PEDRA.includes(escolha) ? { res: escolha } : {};
      pedeCondicoes([(aliado || eu).id], [], nome, { ...ATE_O_DESCANSO(eu), ...conta, nt: texto });
    }
  },
  artessombrias: { eco: 'ac', custo: () => 2, escolhas: () => ARTES_SOMBRIAS.map(nome => [nome, nome]), faz: conjuraNasSombras },
  companheiro14: { mesa: true, escolhas: () => criaturasAte(['Besta'], 0.25, 'Médio'), faz: chamaCompanheiro },
  mandafera14: {
    eco: 'ac',
    mesa: true,
    impede: semBesta,
    faz(situacao) {
      const { eu, ficha } = situacao;
      window.abreAtaqueDoToken(minhaBesta(eu), 0);
      // Ataque Extra: um ataque seu junto com o comando
      if (nivelNaClasse(ficha, 'patrulheiro') >= 5) gravaEconomia(eu, { atq: 1 });
    }
  }
});

/* descansos (descansoDoJogador, mod/ficha/243) */
const descansoDoJogador14 = ficha => {
  delete ficha.erasPericia;
};

/* exported foraDaProtecaoNatural, santuarioNatural, pisaNasPlantas, matadorNoErro, andaNaSurdina, descansoDoJogador14 */

/* Ataque Primitivo (Lua 6º): em forma de fera, os ataques contam como mágicos (act.bestatk, mod/ficha/900) */
const feraMagica = ficha => !!ficha.forma && (daBase('druida', 'lua', 6, NUNCA)(ficha) || oficial('druida', 'ar_aranha', 6)(ficha));
