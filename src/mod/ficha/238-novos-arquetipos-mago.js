/* ================= NOVOS ARQUÉTIPOS: MAGO =================
   O que os botões de 40-ficha/238 fazem. */
const cdDoMago = ({ contas }) => cdDeMagiaDa(contas, 'mago');
/* o menor espaço livre a partir de um círculo; '' se não há */
const menorEspacoDesde = (situacao, circulo) => (espacosDeMagia(situacao).find(([livre]) => +livre >= circulo) || [''])[0];
const pedeEspacoDesde = circulo => situacao => (menorEspacoDesde(situacao, circulo) ? '' : 'precisa de um espaço livre de ' + circulo + 'º círculo ou maior.');

/* ---- Arquearia Arcana ---- */
const pedeArco = pedeArma(ehArco, 'um arco');
/* a próxima ação paga já está paga: o que vem agora não gasta ação nem confere o alcance (pedeAcao, 20-mesa/050) */
const liberaProximaConjuracao = () => {
  COMBATE.livre = true;
};
const MODOS_DA_CHUVA = [
  ['todos', 'Um ataque contra cada um'],
  ['cinco', 'Cinco ataques contra o marcado']
];
function chuvaDeFlechas(situacao) {
  const { eu, ficha, escolha } = situacao;
  const [, arco] = [0, ficha.armas.find(arma => arma.ativa !== false && ehArco(arma))];
  const [, longe] = alcanceDoGolpe(ficha, arco).r || [0, 180];
  const noAlcance = token => metrosEntre(eu, token) <= longe + 0.1;
  const marcados = tokensMarcados().filter(token => token.id !== eu.id && noAlcance(token));
  const alvos = escolha === 'cinco' ? Array(5).fill(marcados[0]) : marcados.length ? marcados : emVolta(eu, longe);
  if (!alvos[0]) return avisaNaMesa('🏹 Chuva de Flechas: ninguém ao alcance do arco.');
  gastaEspacoDe(+menorEspacoDesde(situacao, 5));
  alvos.forEach(alvo => golpeDeArma(situacao, alvo, arco, 'Chuva de Flechas', { semLonge: true }));
}

/* ---- Demonologia ---- */
const ehCorruptor = token => !!token && /^corruptor/i.test(tipoDaCriatura(token));
/* desvantagem do corruptor contra o encanto do demonologista, e vantagem deste contra corruptores (ajusteDaSalvaguarda, mod/mesa/130) */
function demonologiaNaSalvaguarda(token, dados, vantagem) {
  const fonte = MAPA.toks.get(dados.src);
  const doAlvo = infoDoToken(token).f;
  const daFonte = fonte && infoDoToken(fonte).f;
  if (daFonte && ehCorruptor(token) && (dados.cond || []).includes('enfeiticado') && doMago('demonologia', 2)(daFonte)) vantagem.d.push('Ludibriar Corruptor');
  if (doAlvo && ehCorruptor(fonte) && doMago('demonologia', 10)(doAlvo)) vantagem.v.push('Resistir à Corrupção');
  if (doAlvo && fonte && !daFonte && planoBase(token) !== 'material' && doMago('planar', 14)(doAlvo)) vantagem.v.push('Viajante dos Planos');
}
const CONVOCACAO_VIL = 'Convocação Vil';
const seguidores = ficha => Math.floor(nivelDeMago(ficha) / 3);
const ndDoRitual = (situacao, ajuda) => Math.max(0, ...espacosDeMagia(situacao).map(([circulo]) => (+circulo >= 3 ? 1 + +circulo : 0))) + ajuda;
const corruptoresDoRitual = ajuda => situacao => criaturasAte(['Corruptor'], ndDoRitual(situacao, ajuda));
function convocaCorruptor(situacao, ajuda) {
  const { nd } = SRDMON.find(({ id }) => id === situacao.escolha);
  gastaEspacoDe(+menorEspacoDesde(situacao, Math.max(3, ndEmNumero(nd) - 1 - ajuda)));
  poeCriaturaDoLivro(situacao, CONVOCACAO_VIL);
  avisaNaMesa(
    '😈 Convocação Vil: com o nome verdadeiro, ele obedece por até 8 horas de concentração. Sem o nome, chega indiferente e pode recusar a barganha.'
  );
}

/* ---- Alquimia ---- */
const ITENS_ALQUIMICOS = {
  acido: 'Ácido: 2d6 + INT, a até 6 m',
  fogo: 'Fogo alquímico: 1d4 + INT e queima até apagar',
  cola: 'Bolsa de cola: contém o alvo, a até 6 m',
  trovao: 'Pedra trovão: CON ou 1d4 + INT e surdo',
  veneno: 'Veneno básico: no alvo que a arma acertou',
  antidoto: 'Antídoto: vantagem e resistência a veneno por 1 hora',
  fumaca: 'Bastão de fumaça: escuridão densa, 3 m de raio',
  solar: 'Bastão solar: CON ou cego, 3 m de raio'
};
const noChaoPerto = (metros, eu) => (area, continua) => {
  if (metrosEntre(eu, { ...area.a, tam: 1 }) > metros + 0.1) return avisaNaMesa('🎯 Longe demais: o centro fica a até ' + metros + ' m de você.');
  continua();
};
function nuvemDeFumaca(eu, nome, raio, rodadas) {
  const z = { n: nome, src: eu.id, tr: [], rest: rodadas, q: 'ini', anc: eu.id };
  comecaArea({
    f: 'circ',
    m: raio,
    lab: 'Fumaça de ' + raio + ' m de raio',
    nome,
    z,
    sv: null,
    cond: null,
    ef: null,
    dano: null,
    inst: false,
    paga: noChaoPerto(raio === 3 ? 6 : 9, eu)
  });
}
/* os frascos que se arremessam num alvo: ataque à distância improvisado, com DES */
function arremessaFrasco(situacao) {
  const { eu, contas, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 6);
  const int = comSinal(contas.m.int);
  const golpe = (nome, dano, tipo) => ataqueDoBotao(situacao, alvo, { nome, atributo: 'des', dano, tipo });
  if (escolha === 'acido') return golpe('Ácido', '2d6' + int, 'ácido');
  if (escolha === 'fogo') {
    const queima = { src: eu.id, per: { e: '1d4', tp: 'fogo', q: 'ini' }, nt: 'ação e DES CD 12 apagam as chamas' };
    return golpe('Fogo alquímico', '1d4' + int, 'fogo') && pedeCondicoes([alvo.id], [], 'Fogo alquímico', queima);
  }
  if (escolha === 'cola') {
    const preso = { src: eu.id, n: 10, q: 'ini', anc: 'alvo', rep: { at: 'for', cd: 12, q: 'fim' } };
    return golpe('Bolsa de cola') && pedeCondicoes([alvo.id], ['contido'], 'Bolsa de cola', preso);
  }
  if (!golpe('Pedra trovão')) return;
  const dano = { expr: '1d4' + int, tipo: 'trovejante', metade: false };
  pedeSalvaguarda({
    alvos: [alvo.id],
    at: 'con',
    cd: 12,
    nome: 'Pedra trovão',
    dano,
    cond: ['surdo'],
    ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo' },
    src: eu.id
  });
}
const ARREMESSADOS = ['acido', 'fogo', 'cola', 'trovao'];
function usaItemAlquimico(situacao) {
  const { eu, contas, escolha } = situacao;
  if (ARREMESSADOS.includes(escolha) || escolha === 'veneno') {
    if (!umInimigoPerto(eu, escolha === 'veneno' ? 30 : 6))
      return avisaNaMesa('🎯 Marque (🎯) um alvo' + (escolha === 'veneno' ? ' que a arma acertou.' : ' a até 6 m.'));
    if (escolha !== 'veneno') return arremessaFrasco(situacao);
    const dano = { expr: '1d4' + comSinal(contas.m.int), tipo: 'veneno', metade: false };
    return pedeSalvaguarda({ alvos: [umInimigoPerto(eu, 30).id], at: 'con', cd: 12, nome: 'Veneno básico', dano, cond: null, src: eu.id });
  }
  if (escolha === 'antidoto') {
    const [aliado = eu] = aliadosMarcados(eu, 1.5);
    return pedeCondicoes([aliado.id], [], 'Antídoto', {
      src: eu.id,
      n: 600,
      q: 'ini',
      anc: 'src',
      res: 'veneno',
      vven: 1, // 262
      nt: 'vantagem em salvaguardas contra veneno'
    });
  }
  if (escolha === 'fumaca') return nuvemDeFumaca(eu, 'Bastão de fumaça', 3, 3);
  comecaArea({
    ...{ f: 'circ', m: 3, lab: 'Clarão de 3 m de raio', nome: 'Bastão solar', sv: 'con', cd: 12, dano: null, cond: ['cego'], z: null, inst: true },
    ...{ ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo' }, paga: noChaoPerto(6, eu) }
  });
}
const BOMBAS_ALQUIMICAS = {
  pegajosa: ['Bomba pegajosa: DES ou contido por 1 minuto', 'des', null, { cond: ['contido'], rep: 15 }],
  fumegante: ['Bomba fumegante: escuridão e asfixia, 6 m de raio'],
  acida: ['Bomba ácida: DES ou 4d6, e mais 2d6 no turno seguinte', 'des', ['4d6', 'ácido'], { depois: '2d6' }],
  toxica: ['Bomba tóxica: CON ou 6d6 e envenenado por 1 hora', 'con', ['6d6', 'veneno'], { cond: ['envenenado'] }],
  flamejante: ['Bomba flamejante: DES, 8d6 de fogo ou metade', 'des', ['8d6', 'fogo'], { metade: true }]
};
function arremessaBomba(situacao) {
  const { eu, escolha } = situacao;
  const [rotulo, sv, dano, { cond = [], rep, depois, metade = false } = {}] = BOMBAS_ALQUIMICAS[escolha];
  const nome = rotulo.split(':')[0];
  if (escolha === 'fumegante') return nuvemDeFumaca(eu, nome, 6, 10);
  const cd = cdDoMago(situacao);
  const ef = rep
    ? { ...porUmMinuto(eu), rep: { at: 'for', cd: rep, q: 'ini' } }
    : depois
      ? { src: eu.id, n: 1, q: 'ini', anc: 'alvo', per: { e: depois, tp: 'ácido', q: 'ini' }, nt: 'DES CD ' + cd + ' no começo do turno evita' }
      : cond.length
        ? { src: eu.id, n: 600, q: 'ini', anc: 'src' }
        : null;
  comecaArea({
    ...{ f: 'circ', m: 3, lab: 'Explosão de 3 m de raio', nome, sv, cd, cond, ef, z: null, inst: true, paga: noChaoPerto(9, eu) },
    dano: dano ? { expr: dano[0], tipo: dano[1], metade } : null
  });
}

/* ---- Autômatos ---- */
const AUTOMATO = 'Autômato';
/* espaço que cada ND pede: 1 → 1º, 2 → 2º, 3 e 4 → 3º... 9 e 10 → 6º */
const espacoDoAutomato = nd => (nd <= 1 ? 1 : nd <= 2 ? 2 : Math.ceil(nd / 2) + 1);
const TIPOS_DE_AUTOMATO = ['Besta', 'Humanoide', 'Gigante', 'Monstruosidade'];
const automatosPossiveis = maisCirculo => situacao => {
  const maior = Math.max(0, ...espacosDeMagia(situacao).map(([circulo]) => +circulo));
  return criaturasAte(TIPOS_DE_AUTOMATO, Math.floor(nivelDeMago(situacao.ficha) / 2)).filter(([id]) => {
    const { nd } = SRDMON.find(criatura => criatura.id === id);
    return espacoDoAutomato(ndEmNumero(nd)) + maisCirculo <= maior;
  });
};
const juntaTexto = (...partes) => partes.filter(Boolean).join(', ');
const viraAutomato = ficha => criatura => {
  const reforcado = doMago('automatos', 10)(ficha);
  const tracos = (criatura.tr || []).filter(traco => !/^conjura[çc][ãa]o/i.test(traco.n));
  if (reforcado) tracos.push({ n: 'Resistência à Magia', t: 'O autômato tem vantagem em salvaguardas contra magias e outros efeitos mágicos.' });
  return {
    ...criatura,
    ...{ nome: criatura.nome + ' (autômato)', tipoM: 'Constructo', svP: [], skP: [], skE: [], tr: tracos },
    at: { ...criatura.at, int: 3, sab: 11, car: 5 },
    ac: (criatura.ac || []).filter(acao => !/^conjura/i.test(acao.n)),
    res: reforcado ? [criatura.res, FISICO_NAO_MAGICO].filter(Boolean).join('; ') : criatura.res,
    imu: juntaTexto(criatura.imu, 'Psíquico', 'Veneno'),
    imuC: juntaTexto(criatura.imuC, 'Amedrontado', 'Enfeitiçado', 'Exausto', 'Envenenado'),
    sent: /vis[ãa]o no escuro/i.test(criatura.sent || '') ? criatura.sent : juntaTexto(criatura.sent, 'Visão no escuro 18 m')
  };
};
const meusAutomatos = eu => [...MAPA.toks.values()].filter(token => (token.dados || {}).invMag === AUTOMATO && token.dados.invSrc === eu.id);
function ativaAutomato(situacao, maisCirculo) {
  const { eu, ficha, escolha } = situacao;
  const antigos = meusAutomatos(eu);
  if (antigos.length) tokenApagar(idsDos(antigos));
  const { nd } = SRDMON.find(({ id }) => id === escolha);
  gastaEspacoDe(+menorEspacoDesde(situacao, espacoDoAutomato(ndEmNumero(nd)) + maisCirculo));
  poeCriaturaDoLivro(situacao, AUTOMATO, { semConc: true, ajusta: viraAutomato(ficha) });
}
const automatoAoLado = eu => meusAutomatos(eu).find(token => metrosEntre(eu, token) <= 1.6);

/* ---- Navegação Planar ---- */
const PERTO_DAQUI = ['feerico', 'sombrio'];
const planosDoAcesso = situacao => {
  const maior = doMago('planar', 10)(situacao.ficha) && menorEspacoDesde(situacao, 5);
  return PLANOS.filter(([id]) => id !== 'material' && (maior || PERTO_DAQUI.includes(id))).map(([id, nome]) => [id, nome]);
};
/* os tokens que eu controlo vão junto; os dos outros jogadores, cada um muda o seu (🌀 Plano) */
const quemVaiJunto = eu => [
  eu,
  ...aliadosMarcados(eu, 3)
    .filter(token => token.id !== eu.id)
    .slice(0, 4)
];
function mudaDePlano(eu, plano) {
  const [meus, outros] = [quemVaiJunto(eu).filter(podeMexerNoToken), quemVaiJunto(eu).filter(token => !podeMexerNoToken(token))];
  meus.forEach(token => salvaDadosDoToken(token, { plano: plano === 'material' ? undefined : plano }));
  if (outros.length) avisaNaMesa('🌀 ' + esc(nomesDosTokens(outros)) + ': mude também, em seu token → 🌀 Plano.');
}
function viajaDePlano(situacao) {
  const { eu, escolha } = situacao;
  const minimo = PERTO_DAQUI.includes(escolha) ? 3 : 5;
  const circulo = +menorEspacoDesde(situacao, minimo);
  gastaEspacoDe(circulo);
  mudaDePlano(eu, escolha);
  const horas = 1 + circulo - minimo;
  const tempo = doMago('planar', 14)(situacao.ficha) ? 'pelo tempo que você quiser' : 'por ' + horas + (horas > 1 ? ' horas' : ' hora');
  avisaNaMesa('🌀 Acesso Planar: ' + nomeDoPlano(escolha)[1] + ', ' + tempo + '.');
}

/* ---- Teurgia ---- */
const limiteDoMisticismo = ficha => (nivelDeMago(ficha) >= 18 ? 3 : nivelDeMago(ficha) >= 12 ? 2 : 1);

Object.assign(PASSOS_DOS_LIVROS, {
  tiroarcanomago: {
    eco: 'bo',
    mesa: true,
    impede: situacao => pedeArco(situacao) || pedeEspacoDesde(1)(situacao),
    faz(situacao) {
      const { eu } = situacao;
      const maior = Math.max(...espacosDeMagia(situacao).map(([circulo]) => +circulo));
      pedeCondicoes([eu.id], [], 'Tiro Arcano', {
        ...ateOFimDesteTurno(eu),
        uma: 1,
        livre: 1,
        dadosMg: String(maior),
        nt: 'próximo ataque com arco: mágico e +' + maior + ' de dano'
      });
    }
  },
  flechaencant: {
    eco: 'bo',
    mesa: true,
    impede: pedeArco,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Flecha Encantada', {
        ...ateOFimDesteTurno(eu),
        livre: 1,
        nt: 'a flecha leva uma magia de toque: se acertar, solte a magia no alvo; se errar, ela se perde'
      })
  },
  soltamagia: {
    mesa: true,
    impede: umMarcado(180),
    faz({ eu }) {
      tiraEfeitoPeloNome(eu, 'Flecha Encantada');
      liberaProximaConjuracao();
      avisaNaMesa('🏹 Flecha Encantada: conjure agora a magia de toque; ela só gasta o espaço.');
    }
  },
  chuvaflechas: {
    eco: 'ac',
    mesa: true,
    impede: situacao => pedeArco(situacao) || pedeEspacoDesde(5)(situacao),
    escolhas: ({ eu }) => (umInimigoPerto(eu, 180) ? MODOS_DA_CHUVA : MODOS_DA_CHUVA.slice(0, 1)),
    faz: chuvaDeFlechas
  },
  convocavil: { mesa: true, impede: pedeEspacoDesde(3), escolhas: corruptoresDoRitual(0), faz: situacao => convocaCorruptor(situacao, 0) },
  ritualcabala: {
    mesa: true,
    impede: pedeEspacoDesde(3),
    escolhas: situacao => corruptoresDoRitual(seguidores(situacao.ficha))(situacao),
    faz(situacao) {
      const quantos = seguidores(situacao.ficha);
      convocaCorruptor(situacao, quantos);
      const mortos = Array.from({ length: quantos }, () => sorteiaFace(20)).filter(dado => dado + 1 < 15).length; // cultista fanático: CON 12 (+1)
      avisaNaMesa(
        '🕯 Líder da Cabala: ' +
          quantos +
          ' seguidores gastam um espaço de 2º. Na CON CD 15, ' +
          (mortos ? mortos + ' não resistem e morrem.' : 'todos resistem.')
      );
    }
  },
  itemalquimico: { eco: 'ac', mesa: true, escolhas: () => Object.entries(ITENS_ALQUIMICOS), faz: usaItemAlquimico },
  homunculo: {
    mesa: true,
    faz(situacao) {
      const antigos = [...MAPA.toks.values()].filter(token => (token.dados || {}).invMag === 'Homúnculo' && token.dados.invSrc === situacao.eu.id);
      if (antigos.length) tokenApagar(idsDos(antigos));
      poeCriaturaDoLivro({ ...situacao, escolha: 'srd_homunculus' }, 'Homúnculo', { semConc: true });
    }
  },
  bombaalq: { eco: 'ac', mesa: true, escolhas: () => Object.entries(BOMBAS_ALQUIMICAS).map(([id, [rotulo]]) => [id, rotulo]), faz: arremessaBomba },
  automato: { mesa: true, impede: pedeEspacoDesde(1), escolhas: automatosPossiveis(0), faz: situacao => ativaAutomato(situacao, 0) },
  reconstroiauto: {
    eco: 'ac',
    mesa: true,
    impede: situacao => (automatoAoLado(situacao.eu) ? pedeEspacoDesde(1)(situacao) : 'o seu autômato precisa estar ao seu lado, no mapa.'),
    escolhas: espacosDeMagia,
    faz({ eu, contas, escolha }) {
      gastaEspacoDe(+escolha);
      const { total } = rolaExpressao(escolha + 'd8' + comSinal(contas.m.int));
      aplicaDanoDe(eu.id, automatoAoLado(eu).id, Math.max(1, total), '', 'Reconstrução Mística', true, true);
    }
  },
  convocaauto: { eco: 'ac', mesa: true, impede: pedeEspacoDesde(2), escolhas: automatosPossiveis(1), faz: situacao => ativaAutomato(situacao, 1) },
  acessoplanar: { mesa: true, impede: pedeEspacoDesde(3), escolhas: planosDoAcesso, faz: viajaDePlano },
  voltaplanar: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (planoBase(eu) === 'material' ? 'você já está no Plano Material.' : ''),
    faz({ eu }) {
      pedeCondicoes(idsDos(quemVaiJunto(eu)), ['atordoado'], 'Vórtice planar', { src: eu.id, n: 1, q: 'fim', anc: 'alvo' });
      mudaDePlano(eu, 'material');
    }
  },
  misticismo: {
    eco: 'bo',
    faz({ ficha }) {
      liberaProximaConjuracao();
      avisaNaMesa(
        '🙏 Misticismo Divino: conjure agora uma magia de clérigo do seu grimório, com espaço de até ' +
          limiteDoMisticismo(ficha) +
          'º círculo. A ação bônus já foi gasta.'
      );
    }
  },
  recuperadiv: {
    eco: 'bo',
    impede(situacao) {
      const recurso = recursoPorNome(situacao.ficha, ['Canalizar Divindade']);
      if (!recurso || !(+(situacao.ficha.res || {})[recurso.id] > 0)) return 'o Canalizar Divindade já está cheio.';
      return pedeEspacoDesde(3)(situacao);
    },
    faz(situacao) {
      gastaEspacoDe(+menorEspacoDesde(situacao, 3));
      devolveUsos(recursoPorNome(situacao.ficha, ['Canalizar Divindade']).id, 1);
    }
  },
  pedeintervencao: {
    eco: 'ac',
    faz({ ficha }) {
      const dado = sorteiaFace(100);
      const atendeu = dado <= nivelDeMago(ficha);
      const texto = atendeu
        ? 'o seu deus intervém, como o mestre decidir. Só dá para pedir de novo depois de 7 dias'
        : 'sem resposta: tente depois de um descanso longo';
      mostraRolagem({ label: 'Intervenção Divina', total: dado, det: esc('d100 contra ' + nivelDeMago(ficha) + ': ' + texto) });
    }
  }
});

/* exported demonologiaNaSalvaguarda */

const nivelDeMago = ficha => nivelNaClasse(ficha, 'mago');

/* ---- Arquearia Arcana ---- */
/* com um espaço de 4º ou mais livre, no 7º: flecha de energia, mágica e sem munição (rolagem e munição, mod/ficha/900) */
const flechaDeEnergia = (ficha, contas, arma) => ehArco(arma) && doMago('arquearia', 7)(ficha) && espacosLivres(ficha, contas).some(espaco => +espaco >= 4);
const tiroEhMagico = (ficha, contas, arma) => ehArco(arma) && (!!efeitoNoTokenDaFicha(ficha, 'Tiro Arcano') || flechaDeEnergia(ficha, contas, arma));
