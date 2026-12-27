/* ================= NOVOS ARQUÉTIPOS: BARDO =================
   O que os botões de 40-ficha/231 fazem. Quase tudo gasta e rola uma Inspiração: a penalidade na salvaguarda entra como CD maior. */
const INSPIRACAO = 'dado de Inspiração';
/* rola o dado de Inspiração e mostra na mesa; devolve o número */
function rolaInspiracao(situacao, nome) {
  const { total } = rolaExpressao('1d' + facesDaInspiracao(situacao));
  mostraRolagem({ label: nome, total, det: INSPIRACAO, mudo: true });
  return total;
}
const cdDoBardo = ({ contas }) => cdDeMagiaDa(contas, 'bardo');
/* imune: quem não pode ser enfeitiçado ou está surdo */
const naoOuveOuNaoEncanta = token => imuneCondicao(token, 'enfeiticado') || condicoesDe(token).includes('surdo');
const umOuvinte = metros => situacao => {
  const falta = umMarcado(metros)(situacao);
  if (falta) return falta;
  return naoOuveOuNaoEncanta(umInimigoPerto(situacao.eu, metros)) ? 'o alvo é imune (não ouve ou não pode ser enfeitiçado).' : '';
};
/* a música pede SAB e repete no fim de cada turno, por 1 minuto */
const porUmMinutoRepetindo = (eu, at, cd) => ({ ...porUmMinuto(eu), rep: { at, cd, q: 'fim' } });

/* ---- Busca da Canção ----
   circulo: o mínimo; toca(situacao, { nivel, dado, cd, alvo }): o que a canção faz, já paga (nivel = espaço gasto);
   alvo: metros até a criatura marcada; area: mira no mapa, e só paga quando o lugar é confirmado */
const dadosPorCirculo = (dados, faces, nivel, minimo) => dados + nivel - minimo + 'd' + faces;
const CANCOES = {
  flamejante: {
    n: 'Melodia Flamejante',
    circulo: 1,
    alvo: 18,
    dadoEm: { ataque: 'O dado soma no ataque', dano: 'O dado soma no dano' },
    toca: (situacao, { nivel, dado, alvo, dadoEm }) =>
      ataqueDoBotao(situacao, alvo, {
        nome: 'Melodia Flamejante',
        atributo: 'car',
        bonus: dadoEm === 'ataque' ? dado : 0,
        dano: dadosPorCirculo(3, 8, nivel, 1) + (dadoEm === 'dano' ? '+' + dado : ''),
        tipo: 'fogo'
      }),
    refrao: { res: 'fogo' }
  },
  reestruturacao: {
    n: 'Canção de Reestruturação',
    circulo: 2,
    alvo: 18,
    impede: alvo => (/constru|autômato|automato/i.test(tipoDaCriatura(alvo)) ? '' : 'só afeta constructos (e objetos não mágicos, com o mestre).'),
    toca: (situacao, { nivel, dado, cd, alvo }) =>
      testeDe(situacao, [alvo], 'car', {
        at: 'con',
        cd: cd + dado,
        mg: 1,
        nome: 'Canção de Reestruturação',
        dano: { expr: dadosPorCirculo(4, 10, nivel, 2), tipo: 'energia', metade: true, mg: 1 }
      }),
    refrao: { res: 'concussão, cortante e perfurante não mágico' }
  },
  gelida: {
    n: 'Cântico da Perda Gélida',
    circulo: 3,
    area: { f: 'cone', m: 9, lab: 'Cone de 9 m' },
    naArea: ({ nivel, dado, cd }) => ({ sv: 'des', cd, dano: { expr: dadosPorCirculo(6, 6, nivel, 3) + '+' + dado, tipo: 'frio', metade: true, mg: 1 } }),
    refrao: { res: 'frio' }
  },
  vida: {
    n: 'Canção da Vida',
    circulo: 4,
    toca({ eu }, { nivel, dado }) {
      const cura = rolaExpressao(dadosPorCirculo(1, 8, nivel, 4) + '+' + dado).total;
      aliadosDoBotao(eu, 6).forEach(token => aplicaDanoDe(eu.id, token.id, cura, '', 'Canção da Vida', true));
    },
    refrao: { res: 'necrótico', nt: 'vantagem contra doenças' }
  },
  antifona: {
    n: 'Antífona do Trovão e do Relâmpago',
    circulo: 5,
    area: { f: 'circ', m: 6, lab: 'Esfera de 6 m, a até 18 m' },
    alcance: 18,
    naArea: ({ nivel, dado, cd }) => ({
      sv: 'des',
      cd: cd + dado,
      dano: { expr: dadosPorCirculo(4, 8, nivel, 5) + '+4d6', tipo: 'trovejante e elétrico', metade: true, mg: 1 }
    }),
    refrao: { res: 'elétrico e trovejante' }
  },
  magiamorta: {
    n: 'Hino da Magia Morta',
    circulo: 6,
    toca({ eu }, { nivel, dado }) {
      const metros = 6 + 3 * (nivel - 6);
      areaQueAndaComigo(eu, 'Hino da Magia Morta', metros, { am: 1, rest: dado });
    },
    refrao: { res: 'dano de magias' }
  },
  balada: {
    n: 'Balada do Ressurgimento Agoniante',
    circulo: 6,
    alvo: 18,
    dadoEm: { ataque: 'O dado soma no ataque', salvaguarda: 'O dado reduz a salvaguarda' },
    toca: tocaBalada,
    refrao: { res: 'ácido e veneno' }
  },
  aria: {
    n: 'Ária de Todo Lugar',
    circulo: 7,
    toca({ eu }, { dado }) {
      const aliados = aliadosPerto(6).filter(token => token.id !== eu.id);
      if (aliados.length) avisaNaMesa('🌀 Ária de Todo Lugar: ' + esc(nomesDosTokens(aliados)) + ' vão junto, a até ' + 10 * dado + ' m.');
      comecaTeleporte(eu, 10 * dado, 'Ária de Todo Lugar');
    },
    refrao: { vp: 9 }
  },
  mortemusica: {
    n: 'Cântico da Morte da Música',
    circulo: 8,
    area: { f: 'cone', m: 9, lab: 'Cone de 9 m (só inimigos)' },
    naArea: ({ dado, cd, eu }) => ({
      sv: 'sab',
      cd: cd + dado,
      cond: [],
      ef: { ...porUmMinutoRepetindo(eu, 'sab', cd + dado), nt: 'em silêncio: sem magias com componente verbal, e não causa dano trovejante' }
    }),
    refrao: { imu: 'trovejante' }
  },
  solidao: {
    n: 'Nota de Solidão',
    circulo: 9,
    alvo: 18,
    toca(situacao, { dado, cd, alvo }) {
      testeDe(situacao, [alvo], 'car', {
        at: 'car',
        cd: cd + dado,
        mg: 1,
        nome: 'Nota de Solidão',
        ef: { src: situacao.eu.id, nt: 'mandado de volta ao plano de origem' }
      });
      avisaNaMesa('🌌 Nota de Solidão: se falhar e não estiver no plano dele, o alvo volta para lá.');
    },
    refrao: { ic: ['paralisado', 'contido', 'petrificado'] }
  }
};
/* Balada: se acertar, a salvaguarda da rodada seguinte já sai agora, e o dano dela vem no começo do turno do alvo */
function tocaBalada(situacao, { nivel, dado, cd, alvo, dadoEm }) {
  const nome = 'Balada do Ressurgimento Agoniante';
  const dados = dadosPorCirculo(4, 6, nivel, 6);
  const noAtaque = dadoEm === 'ataque';
  const acertou = ataqueDoBotao(situacao, alvo, {
    nome,
    atributo: 'car',
    bonus: noAtaque ? dado : 0,
    dano: dados + '+' + dados,
    tipo: 'ácido e veneno'
  });
  if (!acertou) return;
  const ferida = { src: situacao.eu.id, n: 1, q: 'fim', anc: 'alvo' };
  testeDe(situacao, [alvo], 'car', {
    at: 'con',
    cd: cd + (noAtaque ? 0 : dado),
    mg: 1,
    nome,
    ef: { ...ferida, per: { q: 'ini', e: '2d6', tp: 'ácido' }, mais: { ...ferida, rot: ' (veneno)', per: { q: 'ini', e: '2d6', tp: 'veneno' } } }
  });
}
/* área em volta de mim que anda junto (Hino da Magia Morta, Voz Além do Som) */
function areaQueAndaComigo(eu, nome, metros, zona) {
  const lab = 'Emanação de ' + metros + ' m';
  comecaArea({
    ...{ f: 'circ', m: metros, em: 1, lab, nome, mg: 1, inst: false },
    ...{ sv: null, cond: null, ef: null, dano: null },
    z: { n: nome, src: eu.id, tr: [], q: 'ini', anc: eu.id, em: 1, ...zona }
  });
}

const maiorEspacoDe = contas => (contas.slots || []).reduce((maior, quantos, i) => (quantos ? i + 1 : maior), 0);
const cancoesConhecidas = contas => Object.entries(CANCOES).filter(([, cancao]) => cancao.circulo <= maiorEspacoDe(contas));
/* círculos com espaço livre que servem para a canção */
const circulosDa = (situacao, cancao, maximo) =>
  espacosDeMagia(situacao)
    .map(([circulo]) => +circulo)
    .filter(circulo => circulo >= cancao.circulo && circulo <= maximo);
/* o que ainda falta para tocar: Inspiração, espaço e alvo marcado */
function oQueFaltaParaTocar(situacao, cancao, maximo) {
  if (faltaInspiracao(situacao)) return faltaInspiracao(situacao);
  if (!circulosDa(situacao, cancao, maximo).length) return 'sem espaço de magia para ela.';
  if (!cancao.alvo) return '';
  const falta = umMarcado(cancao.alvo)(situacao);
  return falta || (cancao.impede ? cancao.impede(umInimigoPerto(situacao.eu, cancao.alvo)) : '');
}
function pagaCancao(circulo, recursoExtra) {
  gastaMaisUsos('insp', 1);
  if (recursoExtra) gastaMaisUsos(recursoExtra.id, 1);
  mudaFicha(ficha => {
    ficha.slots = { ...(ficha.slots || {}), [circulo]: (+(ficha.slots || {})[circulo] || 0) + 1 };
  });
}
/* a escolha vem em pedaços: canção, círculo e, em duas delas, onde entra o dado */
function escolheParteDaCancao(id, titulo, opcoes) {
  const botao = ([valor, rotulo]) => `<button class="btn" data-a="livroacao" data-v="${id}" data-e="${esc(valor)}">${esc(rotulo)}</button>`;
  abreJanela(`<h3>${esc(titulo)}</h3><div style="display:grid;gap:8px">${opcoes.map(botao).join('')}</div>`);
}
/* id: 'cancao' (ação) ou 'combinar' (ação bônus, até o 5º círculo) */
const tocaCancao = (id, eco, maximo) => situacao => {
  const { eu, ficha, contas, escolha } = situacao;
  const [chave, espaco, dadoEm] = escolha.split(':');
  const cancao = CANCOES[chave];
  const falta = oQueFaltaParaTocar(situacao, cancao, maximo);
  if (falta) return mostraAviso(cancao.n + ': ' + falta);
  const circulos = circulosDa(situacao, cancao, maximo);
  if (!espaco && (circulos.length > 1 || cancao.dadoEm))
    return escolheParteDaCancao(
      id,
      cancao.n,
      circulos.flatMap(circulo => {
        const rotulo = circulo + 'º círculo';
        return cancao.dadoEm
          ? Object.entries(cancao.dadoEm).map(([onde, texto]) => [chave + ':' + circulo + ':' + onde, rotulo + ' · ' + texto])
          : [[chave + ':' + circulo, rotulo]];
      })
    );
  const nivel = +espaco || circulos[0];
  const combinar = id === 'combinar' ? recursosDaFicha(ficha, contas).find(recurso => recurso.n === 'Combinar Canções') : null;
  const alvo = cancao.alvo ? umInimigoPerto(eu, cancao.alvo) : null;
  fechaJanela();
  const comecaATocar = depois =>
    pedeAcao(
      eco,
      gasto => {
        gastaAcao(gasto, eu);
        pagaCancao(nivel, combinar);
        depois();
      },
      { src: eu }
    );
  if (!cancao.area)
    return comecaATocar(() => cancao.toca(situacao, { nivel, dado: rolaInspiracao(situacao, cancao.n), cd: cdDoBardo(situacao), alvo, dadoEm }));
  comecaArea({
    ...{ ...cancao.area, nome: cancao.n, src: eu.id, mg: 1, inst: true, z: null },
    ...{ cond: null, ef: null, dano: null, ...cancao.naArea({ nivel, dado: 0, cd: cdDoBardo(situacao), eu }) },
    paga(area, continua) {
      if (cancao.alcance && metrosEntre(eu, { ...area.a, tam: 1 }) > cancao.alcance + 0.1)
        return avisaNaMesa('🎯 Longe demais: o centro fica a até ' + cancao.alcance + ' m de você.');
      comecaATocar(() => {
        const dado = rolaInspiracao(situacao, cancao.n);
        Object.assign(area, cancao.naArea({ nivel, dado, cd: cdDoBardo(situacao), eu }));
        continua();
      });
    }
  });
};
const escolhasDeCancao = maximo => situacao =>
  cancoesConhecidas(situacao.contas)
    .filter(([, cancao]) => circulosDa(situacao, cancao, maximo).length)
    .map(([chave, cancao]) => [chave, cancao.n + ' (' + cancao.circulo + 'º)']);
const semCancaoParaTocar = maximo => situacao => faltaInspiracao(situacao) || (escolhasDeCancao(maximo)(situacao).length ? '' : 'sem espaços de magia.');
const REFRAO = 'Refrão: ';
function entoaRefrao({ eu, escolha }) {
  const [aliado = eu] = aliadosMarcados(eu, 9);
  const antigos = efeitosDoToken(aliado).filter(efeito => efeito.src === eu.id && String(efeito.n).startsWith(REFRAO));
  if (antigos.length)
    tiraEfeito(
      aliado.id,
      antigos.map(efeito => efeito.id)
    );
  const { n, refrao } = CANCOES[escolha];
  pedeCondicoes([aliado.id], [], REFRAO + n, { ...porUmMinuto(eu), ...refrao });
}

/* ---- Comédia ---- */
const FACA_OS_RIR = 'Faça-os Rir';
function satiriza(situacao) {
  const { eu } = situacao;
  const dado = rolaInspiracao(situacao, 'Satirizar');
  const cd = cdDoBardo(situacao);
  testeDe(situacao, [umInimigoPerto(eu, 9)], 'car', {
    at: 'sab',
    cd,
    nome: 'Satirizar',
    ef: { ...porUmMinutoRepetindo(eu, 'sab', cd), sbo: 1, tkn: 'int sab', nt: 'concentração: Arcanismo CD ' + (10 + dado) + ' no começo do turno dele' }
  });
}
/* o riso vai até o fim do meu turno, para dar tempo de usar a ação que o prolonga; o efeito em mim conta as rodadas */
function fazRir(situacao) {
  const { eu } = situacao;
  const cd = cdDoBardo(situacao);
  const rindo = [...MAPA.toks.values()].filter(token =>
    efeitosDoToken(token).some(efeito => efeito.n === FACA_OS_RIR && efeito.src === eu.id && efeito.cond.length)
  );
  if (comEfeito(eu, FACA_OS_RIR) && rindo.length)
    return pedeCondicoes(idsDos(rindo), ['incapacitado'], FACA_OS_RIR, { ...ateMeuProximoTurno(eu, true), rep: { at: 'sab', cd, q: 'fim' } });
  gastaMaisUsos('insp', 1);
  const dado = rolaInspiracao(situacao, FACA_OS_RIR);
  const plateia = inimigosDoBotao(eu, 6).filter(token => !naoOuveOuNaoEncanta(token));
  testeDe(situacao, plateia, 'car', {
    at: 'sab',
    cd,
    nome: FACA_OS_RIR,
    cond: ['incapacitado'],
    ef: { ...ateMeuProximoTurno(eu, true), nt: 'acaba se sofrer dano ou for alvo de magia' }
  });
  pedeCondicoes([eu.id], [], FACA_OS_RIR, { src: eu.id, n: dado + 1, q: 'ini', anc: 'src', nt: 'a ação de cada turno prolonga o riso' });
}
/* com 50 PV ou menos, falhar tira todos os PV e passar causa 5d10; com mais, o dano vem de todo jeito */
function contaAPiada(situacao) {
  const { eu } = situacao;
  const nome = 'A Piada Mortal';
  gastaMaisUsos('insp', 1);
  const dado = rolaInspiracao(situacao, nome);
  const alvo = umInimigoPerto(eu, 9);
  const { pv } = infoDoToken(alvo);
  if (pv && pv[0] > 50) {
    avisaNaMesa('🎭 ' + nome + ': ' + esc(nomeVisto(alvo)) + ' tem mais de 50 PV e só sofre o dano.');
    return fereUm(situacao, '5d10', 'psíquico', nome);
  }
  testeDe(situacao, [alvo], 'car', {
    at: 'sab',
    cd: cdDoBardo(situacao) + dado,
    nome,
    ef: { src: eu.id, zera: 1 },
    efOk: { src: eu.id, fere: { e: '5d10', tp: 'psíquico' }, rot: 'não achou graça' }
  });
}

/* ---- Fortuna ---- */
const RODA_DO_INFORTUNIO = [
  ['desvantagem em testes', { tkn: 'for des con int sab car' }],
  ['desvantagem nos ataques', { aa: -1 }],
  ['desvantagem em salvaguardas', { sm: -1 }],
  ['+1d8 de dano em cada ataque sofrido', { hxq: '1d8' }],
  ['vantagem para quem o ataca', { ac: 1 }],
  ['pode perder o turno', { nt: 'no começo do turno rola 1d6: de 1 a 4, não faz nada' }]
];
function giraARoda(situacao) {
  const { eu } = situacao;
  const nome = 'Roda do Infortúnio';
  gastaMaisUsos('insp', 1);
  const dado = rolaInspiracao(situacao, nome);
  const [azar, efeito] = RODA_DO_INFORTUNIO[Math.min(6, Math.ceil(dado / 2)) - 1];
  const cd = cdDoBardo(situacao);
  avisaNaMesa('🎰 ' + nome + ': deu ' + dado + ', ' + azar + '.');
  testeDe(situacao, [umInimigoPerto(eu, 18)], 'car', { at: 'car', cd, nome, ef: { ...porUmMinutoRepetindo(eu, 'car', cd), ...efeito } });
}

/* ---- Quietude ---- */
/* quem tem Percepção passiva igual ou maior que a Enganação percebe a magia */
function testaMagiaImperceptivel({ eu, contas }) {
  const natural = sorteiaFace(20);
  const total = natural + (+contas.sk.enga || 0);
  const percebe = [...MAPA.toks.values()].filter(token => token.id !== eu.id && opostos(token, eu) && estaDePe(token) && percepcaoPassivaDe(token) >= total);
  mostraRolagem({ label: 'Magia Imperceptível · Enganação', total, nat: natural, det: 'd20 ' + natural + ' ' + comSinal(+contas.sk.enga || 0) });
  avisaNaMesa(percebe.length ? '👂 Percebem a magia: ' + esc(nomesDosTokens(percebe)) + '.' : '🤫 Ninguém percebe a magia.');
}
function percepcaoPassivaDe(token) {
  const { f: ficha, mon } = infoDoToken(token);
  if (ficha) return +calcula(ficha).pas || 10;
  const escrita = String((mon || {}).sent || '').match(/passiva\s*(\d+)/i);
  return escrita ? +escrita[1] : 10 + Math.floor(((+((mon || {}).at || {}).sab || 10) - 10) / 2);
}
/* menos o dado na próxima salvaguarda do alvo marcado (uds: o efeito sai depois dela) */
const pioraASalvaguarda = (nome, metros, duracao) => situacao => {
  const dado = rolaInspiracao(situacao, nome);
  pedeCondicoes([umInimigoPerto(situacao.eu, metros).id], [], nome, { ...duracao(situacao.eu), ds: '-' + dado, uds: 1 });
};

/* ---- Pavor ---- */
function entristece(situacao) {
  const { eu } = situacao;
  const nome = 'Melodia Lamuriante';
  const dado = rolaInspiracao(situacao, nome);
  const alvo = umInimigoPerto(eu, 18);
  pedeCondicoes([alvo.id], [], nome, { ...fimDoTurnoDele(eu), sr: 1, sbo: 1, mais: { ...fimDoTurnoDele(eu), rot: ' (ataque)', da: '-' + dado, atk: 2 } });
}
function assusta(situacao) {
  const { eu } = situacao;
  const nome = 'Canção Assustadora';
  const cd = cdDoBardo(situacao) + rolaInspiracao(situacao, nome);
  testeDe(situacao, [umInimigoPerto(eu, 18)], 'car', { at: 'sab', cd, nome, cond: ['amedrontado'], ef: porUmMinutoRepetindo(eu, 'sab', cd) });
}

const comInspiracao = passo => ({ ...passo, impede: situacao => faltaInspiracao(situacao) || passo.impede(situacao) });
Object.assign(PASSOS_DOS_LIVROS, {
  cancao: { mesa: true, impede: semCancaoParaTocar(9), escolhas: escolhasDeCancao(9), faz: tocaCancao('cancao', 'ac', 9) },
  combinar: {
    mesa: true,
    impede(situacao) {
      const usos = recursosDaFicha(situacao.ficha, situacao.contas).find(recurso => recurso.n === 'Combinar Canções');
      return usos && usosQueSobram(situacao.ficha, usos) > 0 ? semCancaoParaTocar(5)(situacao) : 'sem usos até o descanso.';
    },
    escolhas: escolhasDeCancao(5),
    faz: tocaCancao('combinar', 'bo', 5)
  },
  refrao: { eco: 'bo', mesa: true, escolhas: ({ contas }) => cancoesConhecidas(contas).map(([chave, cancao]) => [chave, cancao.n]), faz: entoaRefrao },
  satirizar: { eco: 'ac', mesa: true, impede: umOuvinte(9), faz: satiriza },
  facarir: {
    eco: 'ac',
    mesa: true,
    impede: situacao => (comEfeito(situacao.eu, FACA_OS_RIR) ? '' : faltaInspiracao(situacao) || semInimigos(6)(situacao)),
    faz: fazRir
  },
  piadamortal: comInspiracao({ eco: 'ac', mesa: true, impede: umOuvinte(9), faz: contaAPiada }),
  manipsorte: {
    eco: 're',
    faz() {
      const total = sorteiaFace(20);
      mostraRolagem({ label: 'Manipular a Sorte', total, nat: total, det: 'novo d20: vale no lugar do primeiro' });
      avisaNaMesa('🎲 Manipular a Sorte: o d20 vira ' + total + ', melhor ou pior. Some os bônus.');
    }
  },
  rodainfort: comInspiracao({ eco: 'ac', mesa: true, impede: umMarcado(18), faz: giraARoda }),
  subconsciente: { eco: 're', mesa: true, impede: umMarcado(9), faz: pioraASalvaguarda('Inspiração Subconsciente', 9, eu => ateMeuProximoTurno(eu)) },
  imperceptivel: { mesa: true, faz: testaMagiaImperceptivel },
  vozalem: { eco: 'ac', mesa: true, faz: ({ eu }) => areaQueAndaComigo(eu, 'Voz Além do Som', 6, { rest: 100 }) },
  lamuriante: { eco: 'ac', mesa: true, impede: umOuvinte(18), faz: entristece },
  assustadora: { eco: 'ac', mesa: true, impede: umOuvinte(18), faz: assusta },
  atormentadora: { eco: 'bo', mesa: true, impede: umMarcado(36), faz: pioraASalvaguarda('Música Mística Atormentadora', 36, porUmMinuto) },
  desmoralizar: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Desmoralizado', { ...fimDoTurnoDele(eu), dsrc: 1, vx: 1 })
  },
  acordedistr: {
    eco: 're',
    mesa: true,
    impede(situacao) {
      const falta = umMarcado(18)(situacao);
      return falta || (condicoesDe(umInimigoPerto(situacao.eu, 18)).includes('surdo') ? 'o alvo não ouve.' : '');
    },
    faz(situacao) {
      const cd = cdDoBardo(situacao) + rolaInspiracao(situacao, 'Acorde Distrativo');
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'car', { at: 'sab', cd, nome: 'Acorde Distrativo' });
      avisaNaMesa('🚫 Acorde Distrativo: se falhar, a magia se perde e o espaço também.');
    }
  },
  revelacao: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Música de Revelação', { ...porUmMinuto(eu), sn: { m: 18, q: 'todos', chao: 1 }, nt: 'ação bônus a cada turno para manter' })
  }
});
