/* ---------- Subclasses dos livros de fãs: o que cada botão faz ----------
   Botões e contas em 40-ficha/216; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

const doRecurso = ({ ficha, contas }, achar) => recursosDaFicha(ficha, contas).find(achar);
const inspiracaoDe = situacao => doRecurso(situacao, r => r.id === 'insp');
const faltaInspiracao = situacao => (usosQueSobram(situacao.ficha, inspiracaoDe(situacao)) > 0 ? '' : 'sem usos de Inspiração de Bardo.');
const facesDaInspiracao = situacao => +(inspiracaoDe(situacao).roll.match(/d(\d+)/) || [])[1] || 6;
const daInspiracao = (situacao, aliados) =>
  pedeCondicoes(idsDos(aliados), [], 'Inspiração de Bardo', { ...porUmaHora(situacao.eu), bi: 'd' + facesDaInspiracao(situacao) });
const umAliado =
  metros =>
  ({ eu }) =>
    aliadosMarcados(eu, metros).length === 1 ? '' : 'marque (🎯) um aliado.';
/* um efeito em mim, com a duração dada */
const emMim = (eco, nome, duracao, efeito) => ({ eco, mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], nome, { ...duracao(eu), ...efeito }) });
const comEfeito = (eu, nome) => efeitosDoToken(eu).some(efeito => efeito.n === nome);
const maisDez = texto => () => {
  mostraRolagem({ label: texto, total: '+10', det: 'no d20 que acabou de ser rolado' });
  avisaNaMesa('🎲 ' + texto + ': +10 no d20 que acabou de ser rolado.');
};
const fimDoTurnoDele = eu => ({ src: eu.id, n: 1, q: 'fim', anc: 'alvo' });

/* ---- Colégio do Maestro: as técnicas gastam e rolam uma Inspiração. "metade" é metade do dado rolado ---- */
const TECNICAS = {
  guia: ['Tom Guia (ação bônus)', 'bo'],
  majestoso: ['Hino Majestoso (ação)', 'ac'],
  estrondo: ['Estrondo (reação)', 're'],
  pavor: ['Hino do Pavor (reação)', 're'],
  ritmo: ['Apressar o Ritmo (ação bônus)', 'bo'],
  dissonancia: ['Dissonância (reação)', 're']
};
function fazTecnica(situacao) {
  const { eu, contas, escolha } = situacao;
  const { total } = rolaExpressao('1d' + facesDaInspiracao(situacao));
  const metade = Math.max(1, Math.floor(total / 2));
  const [nome] = TECNICAS[escolha][0].split(' (');
  mostraRolagem({ label: nome, total, det: 'dado de Inspiração', mudo: true });
  const alvos = marcadosNoAlcance(eu, 18);
  const testa = dados => testeDe(situacao, alvos, 'car', { nome, ...dados });
  if (escolha === 'guia')
    return testa({ at: 'sab', dano: { expr: String(metade), tipo: 'psíquico', metade: false }, cond: [], ef: { src: eu.id, emp: 1, mt: 3 } });
  if (escolha === 'estrondo') return testa({ at: 'for', dano: { expr: String(metade), tipo: 'trovejante', metade: false }, cond: ['caido'] });
  if (escolha === 'pavor')
    return testeDe(situacao, alvos.slice(0, metade), 'car', { nome, at: 'sab', cond: ['amedrontado'], ef: ateMeuProximoTurno(eu, true) });
  if (escolha === 'majestoso') {
    const valor = Math.max(1, total + contas.m.car);
    return aliadosDoBotao(eu, 18).forEach(token => aplicaDanoDe(eu.id, token.id, valor, 'temp', nome, true));
  }
  avisaNaMesa(
    '🎵 ' +
      nome +
      ': ' +
      (escolha === 'ritmo' ? '+' + total + ' na iniciativa de quem você escolher.' : '−' + metade + ' na salvaguarda que acabou de ser rolada.')
  );
}

/* ---- Bruxa-Rainha ---- */
function avatarDaRainha(situacao) {
  const { eu, contas, escolha } = situacao;
  pedeCondicoes([eu.id], [], 'Avatar da Bruxa-Rainha', { ...porUmMinuto(eu), nt: 'levita, sem ações' });
  const aliados = aliadosDoBotao(eu, 30);
  if (escolha === 'donzela') return pedeCondicoes(idsDos(aliados), [], 'Donzela', { ...porUmMinuto(eu), aa: 1 });
  if (escolha === 'progenitora')
    return aliados.forEach(token =>
      condicoesDe(token)
        .filter(c => c === 'enfeiticado' || c === 'amedrontado')
        .forEach(c => restauraCondicao(token.id, c, 'Progenitora'))
    );
  const alvos = inimigosDoBotao(eu, 30);
  if (alvos.length)
    testeDe({ eu, contas }, alvos, 'car', { at: 'sab', nome: 'Velha', cond: [], ef: { ...porUmMinuto(eu), nt: 'Rogar Maldição: escolha o efeito da magia' } });
}

/* ---- Domínio do Sangue: espaços gastos que somam até metade do nível, nenhum de 6º ou maior ---- */
function combinacoesDeEspacos({ ficha }) {
  const limite = Math.floor(nivelNaClasse(ficha, 'clerigo') / 2);
  const gastos = [1, 2, 3, 4, 5].flatMap(circulo => Array(Math.max(0, +ficha.slots[circulo] || 0)).fill(circulo));
  const achadas = new Set();
  const junta = (inicio, usados, soma) => {
    if (usados.length) achadas.add(usados.join('+'));
    for (let i = inicio; i < gastos.length && usados.length < 4; i++) if (soma + gastos[i] <= limite) junta(i + 1, [...usados, gastos[i]], soma + gastos[i]);
  };
  junta(0, [], 0);
  const soma = texto => texto.split('+').reduce((total, n) => total + +n, 0);
  return [...achadas]
    .sort((a, b) => soma(b) - soma(a) || a.length - b.length)
    .slice(0, 12)
    .map(texto => [texto, texto.split('+').join('º + ') + 'º (' + soma(texto) + 'd8 de dano)']);
}
function recuperaComSangue({ escolha }) {
  const circulos = escolha.split('+').map(Number);
  const rolagem = rolaExpressao(circulos.reduce((total, n) => total + n, 0) + 'd8');
  mudaFicha(ficha => {
    circulos.forEach(circulo => {
      ficha.slots[circulo] = Math.max(0, (+ficha.slots[circulo] || 0) - 1);
    });
    ficha.pv.atual = Math.max(0, (+ficha.pv.atual || 0) - rolagem.total);
  });
  mostraRolagem({ label: 'Recordação Sanguínea', total: rolagem.total, det: 'necrótico em você, sem redução · ' + rolagem.det });
}

/* ---- criaturas ---- */
function brotoSombrio({ ficha, contas }) {
  const nivel = nivelNaClasse(ficha, 'druida');
  const monstro = monstroSimples({
    id: 'brotosombrio',
    nome: 'Broto Sombrio',
    tipoM: 'Planta',
    ca: 10 + contas.pb,
    pv: 2 * nivel,
    desl: '9 m',
    at: ATRIBUTOS_COMUNS,
    imu: nivel >= 10 ? 'necrótico, veneno' : '',
    imuC: nivel >= 10 ? 'Envenenado' : '',
    ac: [
      {
        n: 'Garra',
        atk: contas.pb + contas.m.sab,
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: '2d4+' + contas.pb,
        td: 'Perfurante',
        t: nivel >= 14 ? 'Dois ataques por turno.' : ''
      }
    ],
    r: 'Broto de ' + (ficha.nome || 'druida')
  });
  criaturaNoMapa(ficha, monstro, 'brotoDe', '#4d6b3a');
}
function companheiroPrimevo({ ficha, contas }) {
  const nivel = nivelNaClasse(ficha, 'druida');
  const monstro = monstroSimples({
    id: 'primevo',
    nome: 'Companheiro Primevo',
    tipoM: 'Fera',
    tam: nivel >= 10 ? 'Grande' : 'Médio',
    ca: 13 + contas.pb,
    pv: 5 + 5 * nivel,
    desl: '9 m',
    at: { ...ATRIBUTOS_COMUNS, for: 15, des: 15, con: 17 },
    tr: [
      {
        n: 'Vínculo',
        t: 'Age depois de você e só se esquiva, a não ser que você gaste a ação bônus. Reação: divide o dano de um golpe contra alguém a 1,5 m dele.'
      }
    ],
    ac: [{ n: 'Golpe', atk: 2 + contas.pb, a: 'for', al: 'alcance 1,5 m', dano: '1d8+' + contas.pb, td: '', t: '' }],
    r: 'Companheiro primevo de ' + (ficha.nome || 'druida')
  });
  criaturaNoMapa(ficha, monstro, 'primevoDe', '#8a7345');
}

/* ---- Pistoleiro: CD 8 + proficiência + DES ---- */
const TIROS_DE_GARRA = {
  derrubar: ['Derrubar: FOR ou cai', { at: 'for', cond: ['caido'] }],
  desarmar: ['Desarmar: FOR ou solta o item', { at: 'for', cond: [], nt: 'solta o que segura' }],
  alar: ['Alar: empurra 4,5 m', { empurra: 4.5 }],
  mirar: ['Mirar: vantagem no próximo tiro', { mira: true }]
};
function tiroDeGarra(situacao) {
  const { eu, escolha } = situacao;
  const [rotulo, tiro] = TIROS_DE_GARRA[escolha];
  const nome = rotulo.split(':')[0];
  if (tiro.mira) return pedeCondicoes([eu.id], [], nome, { src: eu.id, aa: 1, uma: 1 });
  const alvo = umInimigoPerto(eu, 180);
  if (tiro.empurra) return pedeCondicoes([alvo.id], [], nome, { src: eu.id, emp: 1, mt: tiro.empurra });
  testeDe(situacao, [alvo], 'des', {
    at: tiro.at,
    nome,
    cond: tiro.cond,
    ...(tiro.nt ? { ef: { src: eu.id, nt: tiro.nt, n: 1, q: 'fim', anc: 'alvo' } } : {})
  });
}

/* ---- Curinga ---- */
const NAIPES = { 1: 'lamina', 2: 'grilhao', 3: 'coracao' };
const NOMES_DOS_NAIPES = { lamina: 'Lâmina', grilhao: 'Grilhão', coracao: 'Coração' };
function lancaCarta(situacao) {
  const { eu, ficha, contas, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 9);
  const d4 = sorteiaFace(4);
  const naipe = NAIPES[d4] || escolha; // 4, o Ás: vale o que a pessoa escolheu
  const furtivo = naipe === 'grilhao' ? 0 : rolaExpressao(Math.ceil(nivelNaClasse(ficha, 'ladino') / 2) + 'd6').total;
  const dano = Math.max(1, d4 + contas.m.des + furtivo);
  const nome = 'Carta: ' + NOMES_DOS_NAIPES[naipe];
  if (!ataqueDoBotao(situacao, alvo, { nome, atributo: 'des', dano: String(dano), tipo: 'cortante' })) return;
  if (naipe === 'lamina')
    pedeCondicoes([alvo.id], [], nome, { src: eu.id, n: 1, q: 'ini', anc: 'alvo', per: { e: String(Math.floor(furtivo / 2)), tp: 'cortante', q: 'ini' } });
  if (naipe === 'grilhao') pedeCondicoes([alvo.id], [], nome, { ...fimDoTurnoDele(eu), vel: 0.5, nt: 'só um ataque por turno' });
  if (naipe === 'coracao') recebeDoLivro(situacao, Math.max(1, Math.floor(dano / 2)), nome);
}

/* ---- Arma Viva: ao acertar, 1 ponto ---- */
function disciplinaMarcial(situacao) {
  const { eu, escolha } = situacao;
  const alvo = [umInimigoPerto(eu, 9)];
  if (escolha === 'forjado')
    return testeDe(situacao, alvo, 'sab', {
      at: 'for',
      nome: 'Coração Forjado',
      dano: { expr: '2d6', tipo: 'concussão', metade: true },
      cond: [],
      ef: { src: eu.id, emp: 1, mt: 4.5 }
    });
  if (escolha === 'pesadelo')
    return testeDe(situacao, alvo, 'sab', {
      at: 'sab',
      nome: 'Manto do Pesadelo',
      dano: { expr: '1d6', tipo: 'psíquico', metade: false },
      cond: ['amedrontado'],
      ef: ateMeuProximoTurno(eu, true)
    });
  pedeCondicoes(idsDos(alvo), [], 'Sangramento', { ...porUmMinuto(eu), per: { e: '1d4', tp: '', q: 'ini' }, nt: 'acaba se recuperar PV' });
}

/* ---- Faca da Alma ---- */
function cortaAMente(situacao) {
  const { eu, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 10.5);
  const ateLa = ateMeuProximoTurno(eu, true);
  if (escolha === 'medo') return testeDe(situacao, [alvo], 'sab', { at: 'sab', nome: 'Corte Psíquico', cond: ['amedrontado'], ef: ateLa });
  if (escolha === 'provoca') return pedeCondicoes([alvo.id], [], 'Corte Psíquico', { ...ateLa, due: 1 });
  if (escolha === 'vulneravel') return pedeCondicoes([alvo.id], [], 'Corte Psíquico', { ...ateLa, vul: 'psíquico' });
  pedeCondicoes([alvo.id], [], 'Corte Psíquico', { src: eu.id, emp: 1, mt: 3, nt: 'teletransportado até 3 m' });
}

const TIPOS_ELEMENTAIS_DA_FORJA = ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante'];

Object.assign(PASSOS_DOS_LIVROS, {
  /* Bárbaro */
  empurraoju: {
    mesa: true,
    impede: umMarcado(4.5),
    faz: ({ eu, ficha }) =>
      pedeCondicoes([umInimigoPerto(eu, 4.5).id], [], 'Golpe Trovejante', { src: eu.id, emp: 1, mt: nivelNaClasse(ficha, 'barbaro') >= 10 ? 3 : 1.5 })
  },
  posturares: emMim('', 'Postura Resoluta', ateMeuProximoTurno, { ac: -1, aa: -1, ic: 'agarrado' }),
  golpefuracao: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    faz(situacao) {
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'for', { at: 'for', nome: 'Golpe do Furacão', cond: ['caido'] });
      comecaTeleporte(situacao.eu, 4.5, 'Golpe do Furacão');
    }
  },
  imparavel: {
    mesa: true,
    faz: ({ eu }) =>
      ['amedrontado', 'atordoado', 'caido', 'paralisado'].forEach(ic =>
        pedeCondicoes([eu.id], [], 'Imparável (' + nomeDaCondicao(ic) + ')', { ...porUmMinuto(eu), ic })
      )
  },
  linhaarrasto: passoNumAlvo('bo', 4.5, 'for', ({ eu }) => ({
    at: 'for',
    nome: 'Linha de Arrasto',
    cond: [],
    ef: { ...fimDoTurnoDele(eu), nt: 'puxado até 3 m: arraste o token' }
  })),
  mergulhofant: {
    eco: 'ac',
    mesa: true,
    faz({ eu }) {
      gravaEconomia(eu, { ac: 1, atq: 1 });
      comecaTeleporte(eu, 9, 'Mergulho Fantasma');
    }
  },
  coracaoabismo: {
    eco: 'bo',
    faz: situacao => recebeDoLivro(situacao, rolaExpressao('1d12+' + nivelNaClasse(situacao.ficha, 'barbaro')).total, 'Coração do Abismo', true)
  },
  cargaprof: passoDeSalvaguarda('', 3, 'for', {
    at: 'for',
    nome: 'Carga de Profundidade',
    dano: { expr: '3d6', tipo: 'energia', metade: true },
    cond: ['caido']
  }),
  descrevig: {
    faz: situacao => recebeDoLivro(situacao, Math.max(1, situacao.contas.m.con + nivelNaClasse(situacao.ficha, 'barbaro')), 'Descanso Revigorante')
  },
  furiaprotet: {
    ...emMim('bo', 'Fúria Protetora', eu => ateMeuProximoTurno(eu), { ca: 2, nt: 'só contra ataques corpo a corpo' }),
    impede: ({ ficha }) => (ficha.escudo ? '' : 'precisa de um escudo.')
  },
  /* Bardo */
  destinolam: {
    mesa: true,
    impede: situacao => faltaInspiracao(situacao) || umMarcado(36)(situacao),
    faz(situacao) {
      gastaMaisUsos('insp', 1);
      fereUm(situacao, '1d' + facesDaInspiracao(situacao), 'psíquico', 'Destino Lamentável');
      pedeCondicoes([umInimigoPerto(situacao.eu, 36).id], [], 'Destino Lamentável', { ...porUmMinuto(situacao.eu), nt: 'tomado de remorso' });
    }
  },
  poesiamis: { eco: 're', impede: ({ ficha }) => (+(ficha.res || {}).insp > 0 ? '' : 'a Inspiração já está cheia.'), faz: () => devolveUsos('insp', 1) },
  desgraca: {
    mesa: true,
    escolhas: () => [
      ['da', 'Ataque'],
      ['ds', 'Salvaguarda']
    ],
    faz: ({ eu, escolha }) =>
      pedeCondicoes([eu.id], [], 'Desgraça Iminente', {
        ...ateMeuProximoTurno(eu),
        [escolha]: '+10',
        ...(escolha === 'da' ? { uma: 1 } : {}),
        nt: 'só na próxima; a seguinte sofre −10'
      })
  },
  nimbo: {
    eco: 'ac',
    mesa: true,
    impede: umAliado(1.5),
    faz: ({ eu }) =>
      pedeCondicoes([aliadosMarcados(eu, 1.5)[0].id], [], 'Nimbo do Páthos', {
        ...porUmMinuto(eu),
        ca: 4,
        aa: 1,
        sm: 1,
        dm: '+1d10',
        crt: 18,
        nt: 'crítico contra ele com 18 a 20; no fim, cai a 0 PV'
      })
  },
  inspampla: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => ([1, 2].includes(aliadosMarcados(eu, 18).length) ? '' : 'marque (🎯) até dois aliados a 18 m.'),
    faz: situacao => daInspiracao(situacao, aliadosMarcados(situacao.eu, 18))
  },
  mestrecom: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes(idsDos(aliadosDoBotao(eu, 9)), [], 'Contraencantamento', { ...ateMeuProximoTurno(eu), ds: '+1d4' })
  },
  tecnicamaestro: {
    eco: ({ escolha }) => TECNICAS[escolha][1],
    mesa: true,
    escolhas: () => Object.entries(TECNICAS).map(([id, [rotulo]]) => [id, rotulo]),
    faz: fazTecnica
  },
  crescendo: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const quantos = aliadosMarcados(situacao.eu, 18).length;
      if (!quantos) return 'marque (🎯) os aliados a até 18 m.';
      return usosQueSobram(situacao.ficha, inspiracaoDe(situacao)) >= quantos ? '' : 'faltam usos de Inspiração para ' + quantos + ' aliados.';
    },
    faz(situacao) {
      const aliados = aliadosMarcados(situacao.eu, 18);
      gastaMaisUsos('insp', aliados.length);
      daInspiracao(situacao, aliados);
    }
  },
  virtuosefasc: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(18),
    faz: ({ eu }) =>
      pedeCondicoes(idsDos(inimigosDoBotao(eu, 18)), [], 'Virtuose do Fascínio', {
        ...ateMeuProximoTurno(eu, true),
        nt: 'desvantagem contra enfeitiçado e sono e para perceber outros'
      })
  },
  sortejogo: {
    eco: 'bo',
    faz(situacao) {
      const { total } = rolaExpressao('1d' + facesDaInspiracao(situacao));
      mostraRolagem({ label: 'Sorte no Jogo', total: '+' + total, det: 'some à sua rolagem' });
    }
  },
  /* Bruxo */
  avatarrainha: {
    eco: 'ac',
    mesa: true,
    escolhas: () => [
      ['donzela', 'Donzela: vantagem nos ataques dos aliados'],
      ['progenitora', 'Progenitora: tira medo e feitiço, e cura'],
      ['velha', 'Velha: SAB ou Rogar Maldição']
    ],
    faz: avatarDaRainha
  },
  curaprogen: {
    mesa: true,
    impede: ({ eu }) => (comEfeito(eu, 'Avatar da Bruxa-Rainha') ? '' : 'vire o Avatar primeiro.'),
    faz: ({ eu }) => aliadosDoBotao(eu, 9).forEach(token => aplicaDanoDe(eu.id, token.id, 10, '', 'Progenitora', true))
  },
  garrakraken: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(18, 'marque (🎯) quem está na área, a até 18 m.'),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 18), 'car', { at: 'for', nome: 'Garra do Kraken', cond: ['agarrado'], ef: porUmMinuto(situacao.eu) })
  },
  fugatinta: avisoNaMesa('re', '🌑 Fuga na Tinta: Escuridão em volta do bruxo até o fim do próximo turno dele. Ele enxerga através dela.'),
  libertakraken: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(18, 'marque (🎯) até 5 criaturas perto do portal.'),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 18).slice(0, 5), 'car', {
        at: 'des',
        nome: 'Libertar o Kraken',
        dano: { expr: '10d6', tipo: 'concussão', metade: true },
        cond: ['contido'],
        ef: { ...porUmMinuto(situacao.eu), nt: 'Atletismo ou Acrobacia CD 15 para sair' }
      })
  },
  /* Clérigo */
  sangria: {
    mesa: true,
    impede: ({ eu }) => (marcadosSemMim(eu).length ? '' : 'marque (🎯) quem a magia feriu.'),
    escolhas: () => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(circulo => [String(circulo), circulo + 'º círculo: ' + (2 + circulo)]),
    faz: ({ eu, escolha }) => marcadosSemMim(eu).forEach(token => aplicaDanoDe(eu.id, token.id, 2 + +escolha, 'necrótico', 'Foco em Sangria'))
  },
  marionete: passoNumAlvo('ac', 18, 'sab', ({ eu, contas }) => ({
    at: 'sab',
    nome: 'Marionete de Sangue',
    cond: [],
    ef: { ...porUmMinuto(eu), conc: 1, ...repeteNoFim(contas, 'sab', 'sab'), nt: 'sob o controle do clérigo: anda metade e age uma vez no turno dele' }
  })),
  recordasangue: {
    eco: 'ac',
    impede: situacao => (combinacoesDeEspacos(situacao).length ? '' : 'nenhum espaço gasto cabe.'),
    escolhas: combinacoesDeEspacos,
    faz: recuperaComSangue
  },
  corrupcaovasc: emMim('ac', 'Aura de Corrupção Vascular', porUmMinuto, { nt: 'inimigos com sangue a 9 m: 3d6 necrótico e metade das curas' }),
  corrupcaofere: {
    mesa: true,
    impede: situacao => (comEfeito(situacao.eu, 'Aura de Corrupção Vascular') ? semInimigos(9)(situacao) : 'ative a aura primeiro.'),
    faz({ eu }) {
      const { total } = rolaExpressao('3d6');
      inimigosDoBotao(eu, 9).forEach(token => aplicaDanoDe(eu.id, token.id, total, 'necrótico', 'Aura de Corrupção Vascular'));
    }
  },
  clarezacatha: avisoNaMesa('re', '🌙 Clareza de Catha: essa salvaguarda de SAB tem vantagem.'),
  luacheia: {
    eco: 'ac',
    mesa: true,
    escolhas: () => [
      ['vigilante', 'Lua Vigilante: 1 hora, +3 m e faro'],
      ['sangrenta', 'Lua Sangrenta: 10 minutos, vantagem ao lado de aliados']
    ],
    faz({ eu, escolha }) {
      const alvo = aliadoOuEu(eu, 9);
      if (escolha === 'vigilante')
        return pedeCondicoes([alvo.id], [], 'Lua Vigilante', { ...porUmaHora(eu), vp: 3, nt: 'vantagem em Percepção pelo olfato e para rastrear' });
      pedeCondicoes([alvo.id], [], 'Lua Sangrenta', { ...porMinutos(eu, 10), nt: 'vantagem contra quem tiver um aliado dele a 1,5 m' });
    }
  },
  eclipseagouro: {
    eco: 'bo',
    mesa: true,
    impede: semInimigos(18),
    faz: ({ eu }) => pedeCondicoes(idsDos(inimigosDoBotao(eu, 18)), [], 'Eclipse de Mau Agouro', { ...porUmMinuto(eu), sm: -1, conc: 1 })
  },
  eclipsemald: {
    mesa: true,
    impede: ({ eu }) =>
      tokensMarcados().some(token => token.id !== eu.id && comEfeito(token, 'Eclipse de Mau Agouro')) ? '' : 'marque (🎯) alguém que esteja no eclipse.',
    faz({ eu }) {
      const alvo = tokensMarcados().find(token => token.id !== eu.id && comEfeito(token, 'Eclipse de Mau Agouro'));
      pedeCondicoes([alvo.id], [], 'Maldição do Eclipse', { ...porUmMinuto(eu), vel: 0.5, scura: 1 });
    }
  },
  retornopsi: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    faz(situacao) {
      avisaNaMesa('🧠 Retorno Psíquico: essa salvaguarda de SAB tem desvantagem.');
      fereUm(situacao, String(Math.max(1, Math.floor(nivelNaClasse(situacao.ficha, 'clerigo') / 2))), 'psíquico', 'Retorno Psíquico');
    }
  },
  dobrareal: avisoNaMesa('', '🎲 Dobrar a Realidade: o dado dessa salvaguarda vira 20.'),
  refugiobeleza: {
    mesa: true,
    faz({ eu, ficha, contas }) {
      const valor = nivelNaClasse(ficha, 'clerigo') >= 6 ? 5 + contas.m.car : contas.m.car;
      aliadosDoBotao(eu, 36)
        .slice(0, 12)
        .forEach(token => aplicaDanoDe(eu.id, token.id, Math.max(1, valor), 'temp', 'Refúgio da Beleza', true));
    }
  },
  repreprofan: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    numero: 'Quanto dano ele causou?',
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'sab', {
        at: 'sab',
        nome: 'Repreender o Profanador',
        dano: { expr: situacao.escolha, tipo: 'psíquico', metade: true }
      })
  },
  treguabeleza: passoDeSalvaguarda('ac', 30, 'sab', ({ eu }) => ({
    at: 'car',
    nome: 'Trégua da Beleza',
    cond: ['enfeiticado'],
    ef: { ...porUmaHora(eu), nt: 'trata como aliados os outros enfeitiçados' }
  })),
  almabeleza: {
    eco: 're',
    mesa: true,
    impede: umMarcado(36),
    faz({ eu, contas }) {
      const menos = '-' + Math.max(1, contas.m.car);
      pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Alma da Beleza', { ...fimDoTurnoDele(eu), da: menos, ds: menos });
    }
  },
  oketra: { eco: 're', mesa: true, faz: maisDez('Bênção de Oketra') },
  facanhaforca: { mesa: true, faz: maisDez('Façanha de Força') },
  mantoambicao: PASSOS_DOS_LIVROS.mantosombras,
  duplicambicao: PASSOS_DOS_LIVROS.duplicidade,
  lacosdestino: {
    eco: 'ac',
    mesa: true,
    impede: () => (tokensMarcados().length === 1 ? '' : 'marque (🎯) a criatura.'),
    faz(situacao) {
      const { eu } = situacao;
      const [alvo] = tokensMarcados();
      const efeito = { ...porUmaHora(eu), nt: 'você sabe a direção e o movimento dele' };
      if (opostos(alvo, eu)) return testeDe(situacao, [alvo], 'sab', { at: 'sab', nome: LACO_DO_DESTINO, cond: [], ef: efeito });
      pedeCondicoes([alvo.id], [], LACO_DO_DESTINO, efeito);
    }
  },
  lacosdano: {
    mesa: true,
    impede: () => (algumMarcadoCom(LACO_DO_DESTINO) ? '' : 'marque (🎯) quem está ligado a você.'),
    faz({ eu }) {
      const alvo = tokensMarcados().find(token => comEfeito(token, LACO_DO_DESTINO));
      const { total } = rolaExpressao('1d6');
      if (opostos(alvo, eu)) return aplicaDanoDe(eu.id, alvo.id, total, '', LACO_DO_DESTINO);
      aplicaDanoDe(eu.id, alvo.id, total, '', LACO_DO_DESTINO, true);
    }
  },
  golpepersp: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    escolhas: () => [
      ['ataque', '+1d6 no seu próximo ataque'],
      ['salva', '−1d6 na próxima salvaguarda dele']
    ],
    faz({ eu, escolha }) {
      const duracao = ateMeuProximoTurno(eu, true);
      if (escolha === 'ataque') return pedeCondicoes([eu.id], [], 'Golpe Perspicaz', { ...duracao, da: '+1d6', uma: 1 });
      pedeCondicoes([umInimigoPerto(eu, 9).id], [], 'Golpe Perspicaz', { ...duracao, ds: '-1d6', nt: 'só na próxima, contra uma magia sua' });
    }
  },
  /* Druida */
  profanasolo: {
    eco: 'bo',
    mesa: true,
    faz({ eu, ficha }) {
      ligaNaFicha('soloprof', true);
      avisaNaMesa(
        '🌑 Profanar o Solo: raio de ' +
          (nivelNaClasse(ficha, 'druida') >= 10 ? 6 : 3) +
          ' m a até 18 m de ' +
          esc(nomeVisto(eu)) +
          ', terreno difícil para os inimigos por 1 minuto.'
      );
    }
  },
  sementesomb: { eco: 're', mesa: true, faz: brotoSombrio },
  explosaovil: {
    mesa: true,
    impede: umAliado(36),
    escolhas: () => [
      ['1d4', 'ND 1/4 ou menos: 1d4'],
      ['1d6', 'ND 1/2: 1d6'],
      ...[1, 2, 3, 4, 5].map(nd => [nd + 'd8', 'ND ' + nd + ': ' + nd + 'd8']),
      ['sem', 'Sem ND: proficiência em d6']
    ],
    faz(situacao) {
      const { eu, contas, escolha } = situacao;
      const [invocada] = aliadosMarcados(eu, 36);
      const atingidos = vizinhosDe(invocada, eu, 1.5);
      if (podeMexerNoToken(invocada)) salvaDadosDoToken(invocada, { hp: 0 });
      if (atingidos.length)
        testeDe(situacao, atingidos, 'sab', {
          at: 'con',
          nome: 'Conjuração Vil',
          dano: { expr: escolha === 'sem' ? contas.pb + 'd6' : escolha, tipo: 'necrótico', metade: false }
        });
    }
  },
  encarnacorr: { eco: 'bo', faz: situacao => recebeDoLivro(situacao, situacao.contas.pb, 'Encarnação da Corrupção', true) },
  primevo: { eco: 'ac', mesa: true, faz: companheiroPrimevo },
  primevolivre: { eco: 'ac', mesa: true, faz: companheiroPrimevo },
  vinculotita: passoNumAlvo('', 36, 'sab', ({ eu }) => ({ at: 'sab', nome: 'Vínculo Titânico', cond: ['amedrontado'], ef: ateMeuProximoTurno(eu, true) })),
  /* Feiticeiro */
  carregarunas: {
    impede: situacao => (+(situacao.ficha.res || {})[runasDe(situacao).id] > 0 ? '' : 'todas as runas já estão carregadas.'),
    escolhas: () => [
      ['bonus', 'Ação bônus e 1 ponto: 2 runas'],
      ...[1, 2, 3, 4, 5].map(n => [String(n), 'Gastei ' + n + ' no turno: ' + n + (n > 1 ? ' runas' : ' runa')])
    ],
    eco: ({ escolha }) => (escolha === 'bonus' ? 'bo' : ''),
    faz(situacao) {
      const { escolha, ficha } = situacao;
      if (escolha !== 'bonus') return devolveUsos(runasDe(situacao).id, +escolha);
      if (
        usosQueSobram(
          ficha,
          doRecurso(situacao, r => r.id === 'pontos')
        ) < 1
      )
        return mostraAviso('Runas: sem pontos de feitiçaria.');
      gastaMaisUsos('pontos', 1);
      devolveUsos(runasDe(situacao).id, 2);
    }
  },
  torrenterun: {
    mesa: true,
    custo: () => 2,
    impede: ({ eu }) => (marcadosSemMim(eu).length ? '' : 'marque (🎯) os alvos da magia.'),
    escolhas: () => [
      ['cai', 'Cai'],
      ['empurra', 'Empurrado 4,5 m']
    ],
    faz: situacao =>
      testeDe(situacao, marcadosSemMim(situacao.eu), 'car', {
        at: 'for',
        nome: 'Torrente Rúnica',
        cond: situacao.escolha === 'cai' ? ['caido'] : [],
        ...(situacao.escolha === 'cai' ? {} : { ef: { src: situacao.eu.id, emp: 1, mt: 4.5 } })
      })
  },
  exemplararc: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (usosQueSobram(situacao.ficha, runasDe(situacao)) > 0 ? '' : 'precisa de uma runa carregada.'),
    faz(situacao) {
      const { eu } = situacao;
      gastaMaisUsos(runasDe(situacao).id, 1);
      pedeCondicoes([eu.id], [], 'Exemplar Arcano', { src: eu.id, vv: 18, nt: 'uma runa no fim de cada turno para manter; ao acabar, fica atordoado' });
    }
  },
  elemlinhagem: {
    escolhas: () => [
      ['frio', 'Água (frio)'],
      ['elétrico', 'Ar (elétrico)'],
      ['fogo', 'Fogo'],
      ['ácido', 'Terra (ácido)']
    ],
    faz: guardaNaFicha('elemLinhagem')
  },
  /* Guerreiro */
  formareneg: {
    escolhas: () => [
      ['pistoleiro', 'Pistoleiro'],
      ['atirador', 'Atirador']
    ],
    faz: guardaNaFicha('formaRenegado')
  },
  fogoneles: {
    eco: 'bo',
    mesa: true,
    impede: precisaMarcar(22.5, 'marque (🎯) quem está a 4,5 m do explosivo.'),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 22.5), 'des', { at: 'des', nome: 'Fogo Neles', dano: { expr: '12d6', tipo: 'energia', metade: true } })
  },
  tirogarra: {
    mesa: true,
    escolhas: () => Object.entries(TIROS_DE_GARRA).map(([id, [rotulo]]) => [id, rotulo]),
    impede: umMarcado(180),
    faz: tiroDeGarra
  },
  tirorapido: {
    eco: 'bo',
    mesa: true,
    faz({ eu, ficha }) {
      gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + 1 });
      if (nivelNaClasse(ficha, 'guerreiro') < 15) pedeCondicoes([eu.id], [], 'Tiro Rápido', { ...ateMeuProximoTurno(eu), aa: -1, uma: 1 });
    }
  },
  umtiro: {
    mesa: true,
    impede({ eu }) {
      const alvo = umInimigoPerto(eu, 180);
      if (!alvo) return 'marque (🎯) quem você acertou.';
      const [pv] = infoDoToken(alvo).pv || [99];
      return pv > 0 && pv <= 20 ? '' : 'o alvo ainda tem mais de 20 PV.';
    },
    faz({ eu }) {
      const alvo = umInimigoPerto(eu, 180);
      aplicaDanoDe(eu.id, alvo.id, infoDoToken(alvo).pv[0], '', 'Um Tiro, uma Morte');
    }
  },
  protegealiado: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (situacao.ficha.escudo ? umAliado(1.5)(situacao) : 'precisa de um escudo.'),
    faz: ({ eu }) => pedeCondicoes([aliadosMarcados(eu, 1.5)[0].id], [], 'Proteger Aliado', { ...ateMeuProximoTurno(eu), ca: 2 })
  },
  /* Ladino */
  aposta: {
    escolhas: () => [
      ['dados', 'Dados Viciados'],
      ['xadrez', 'Xadrez de Dragão'],
      ['cartas', 'Cartas']
    ],
    faz: guardaNaFicha('aposta')
  },
  xadrez: {
    eco: 'bo',
    mesa: true,
    escolhas: () => [
      ['dragao', 'Dragão: mais dano no próximo acerto de alguém'],
      ['grifo', 'Grifo: +3 m e não provoca'],
      ['silfide', 'Sílfide: vantagem em DES']
    ],
    faz({ eu, ficha, escolha }) {
      const duracao = ateMeuProximoTurno(eu);
      if (escolha === 'grifo') return pedeCondicoes([eu.id], [], 'Grifo', { ...duracao, vp: 3, livre: 1 });
      if (escolha === 'silfide')
        return pedeCondicoes(idsDos([eu, ...aliadosPerto(1.6).filter(token => token.id !== eu.id)]), [], 'Sílfide', { ...duracao, tps: 'des' });
      pedeCondicoes([aliadoOuEu(eu, 9).id], [], 'Dragão', { ...duracao, dm: '+' + nivelNaClasse(ficha, 'ladino'), nt: 'só no primeiro acerto' });
    }
  },
  cartas: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(9),
    escolhas: () => Object.entries(NOMES_DOS_NAIPES).map(([id, nome]) => [id, 'Se sair o Ás: ' + nome]),
    faz: lancaCarta
  },
  mudachances: {
    eco: 'bo',
    mesa: true,
    faz(situacao) {
      const perto = inimigosDoBotao(situacao.eu, 3);
      if (perto.length) testeDe(situacao, perto, 'car', { at: 'des', nome: 'Mudar as Chances', dano: { expr: '4d10', tipo: 'energia', metade: true } });
      comecaTeleporte(situacao.eu, 36, 'Mudar as Chances');
    }
  },
  coringa: {
    eco: 'bo',
    mesa: true,
    faz({ eu, ficha, contas }) {
      recursosDaFicha(ficha, contas)
        .filter(r => r.n === 'Dados Viciados' || r.n === 'Xadrez ou Cartas')
        .forEach(r => devolveUsos(r.id, r.max));
      pedeCondicoes([eu.id], [], 'Coringa', {
        ...porUmMinuto(eu),
        res: 'todos',
        vel: 2,
        nt: 'imune a agarrado, atordoado, contido e paralisado; atravessa criaturas e objetos'
      });
    }
  },
  /* Mago */
  glifohemor: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu, contas }) =>
      pedeCondicoes([umInimigoPerto(eu, 36).id], [], GLIFO_DA_HEMORRAGIA, {
        ...porUmMinuto(eu),
        ...repeteNoFim(contas, 'con', 'int'),
        nt: '+1d6 necrótico quando um ataque acerta'
      })
  },
  /* Monge */
  extraiasp: { mesa: true, impede: umMarcado(9), faz: revelaDefesas },
  extorque: passoNumAlvo('', 1.5, 'sab', ({ eu }) => ({
    at: 'car',
    nome: 'Extorquir a Verdade',
    cond: [],
    ef: { ...porMinutos(eu, 10), nt: 'não mente de propósito; vantagem em testes de CAR contra ele' }
  })),
  mercurio: {
    mesa: true,
    impede: ({ eu }) => (economiaDe(eu).re ? '' : 'você ainda tem a sua reação.'),
    faz: ({ eu }) => gravaEconomia(eu, { re: undefined })
  },
  barragem: {
    mesa: true,
    impede: umMarcado(1.5),
    custo: () => 3,
    escolhas: () => TIPOS_DE_DANO.map(tipo => [tipo, tipo]),
    faz: ({ eu, escolha }) =>
      pedeCondicoes([umInimigoPerto(eu, 1.5).id], [], 'Barragem Debilitante', {
        ...porUmMinuto(eu),
        vul: escolha,
        nt: 'acaba no fim do turno em que sofrer esse dano'
      })
  },
  discmarcial: {
    mesa: true,
    impede: umMarcado(9),
    escolhas: () => [
      ['forjado', 'Coração Forjado: FOR ou 2d6 e empurrado'],
      ['pesadelo', 'Manto do Pesadelo: SAB ou 1d6 e medo'],
      ['fera', 'Tocado pela Fera: sangramento de 1d4']
    ],
    faz: disciplinaMarcial
  },
  tipomanif: { escolhas: comoEscolhas(TIPOS_DO_GOLPE_MANIFESTO), faz: guardaNaFicha('golpeManifesto') },
  cortepsi: {
    mesa: true,
    impede: umMarcado(10.5),
    escolhas: () => [
      ['medo', 'SAB ou amedrontado'],
      ['provoca', 'Desvantagem para atacar outros'],
      ['vulneravel', 'Vulnerável a psíquico'],
      ['leva', 'Teletransportar o alvo até 3 m']
    ],
    faz: cortaAMente
  },
  laminaespec: passoNumAlvo('', 10.5, 'sab', ({ ficha, contas }) => ({
    at: 'des',
    nome: 'Lâminas Espectrais',
    dano: { expr: dadoArtesMarciais(ficha) + comSinal(contas.m.des), tipo: 'psíquico', metade: true }
  })),
  formapsi: emMim('bo', 'Forma Psíquica', porUmMinuto, { res: 'todos', vv: 9, nt: 'atravessa criaturas e objetos' }),
  /* Paladino */
  camadamar: emMim('ac', 'Camada Marinha', eu => porMinutos(eu, 10), { nt: 'névoa densa num raio de 6 m; você e quem está a 1,5 m enxergam através dela' }),
  furiamares: emMim('bo', 'Fúria das Marés', porUmMinuto, { nt: '1×/turno, os acertos com arma empurram 3 m' }),
  mareempurra: {
    mesa: true,
    impede: situacao => (comEfeito(situacao.eu, 'Fúria das Marés') ? umMarcado(36)(situacao) : 'ative a Fúria das Marés primeiro.'),
    escolhas: () => [
      ['livre', 'Empurra 3 m'],
      ['bate', 'Empurra e ele bate em algo']
    ],
    faz(situacao) {
      const { eu, contas, escolha } = situacao;
      pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Fúria das Marés', { src: eu.id, emp: 1, mt: 3 });
      if (escolha === 'bate') fereUm(situacao, String(Math.max(1, contas.m.car)), 'concussão', 'Fúria das Marés');
    }
  },
  aguastemp: {
    eco: 're',
    mesa: true,
    impede: umMarcado(4.5),
    faz(situacao) {
      fereUm(situacao, '1d12', 'concussão', 'Águas Tempestuosas');
      testeDe(situacao, [umInimigoPerto(situacao.eu, 4.5)], 'car', { at: 'for', nome: 'Águas Tempestuosas', cond: ['caido'] });
    }
  },
  espmitico: emMim('ac', 'Espadachim Mítico', porUmMinuto, {
    tk: 'for',
    tp: 'des',
    nt: 'escalada igual ao deslocamento; vantagem contra quem está sozinho a 1,5 m'
  }),
  /* Artífice */
  runasguerra: {
    eco: 'ac',
    mesa: true,
    escolhas: comoEscolhas(TIPOS_ELEMENTAIS_DA_FORJA),
    faz: ({ eu, escolha }) => pedeCondicoes(idsDos(aliadosDoBotao(eu, 9)), [], 'Runas de Guerra', { ...porUmMinuto(eu), dm: '+1d4', nt: 'dano ' + escolha })
  }
});
/* Runas de Essência: perdem a carga no descanso longo; o contador guarda as que faltam carregar (act.longo, mod/ficha/900) */
function descarregaRunas(ficha) {
  if (!oficial('feiticeiro', 'tdr_runa', 3)(ficha)) return;
  const runas = recursosDaFicha(ficha, calcula(ficha)).find(r => r.n === 'Runas carregadas');
  if (runas) ficha.res = { ...(ficha.res || {}), [runas.id]: runas.max };
}
function runasDe(situacao) {
  return doRecurso(situacao, r => r.n === 'Runas carregadas');
}

/* Energia Penetrante (Linhagem Elemental 6º): + CAR no dano das magias do elemento (danoDosLivrosNaMagia, mod/ficha/208) */
function danoDaLinhagem(ficha, contas, doLivro) {
  const vale = oficial('feiticeiro', 'na_elemental', 6)(ficha) && ficha.elemLinhagem && contas.m.car > 0;
  return vale && tiposDe(doLivro.tipo || '').includes(ficha.elemLinhagem) ? '+' + contas.m.car : '';
}
/* Retomar o Fôlego (aoUsarRecursoDosLivros, mod/ficha/208): Aguentar Firme do Renegado */
function aguentaFirme(ficha, eu) {
  if (oficial('guerreiro', 'fan_renegado', 10)(ficha)) pedeCondicoes([eu.id], [], 'Aguentar Firme', { ...ateMeuProximoTurno(eu), ca: 1, vp: 3 });
}
