/* ---------- Subclasses de Tasha e Xanathar: o que cada botão faz ----------
   Botões e contas em 40-ficha/213; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* quem recebe a cura ou o benefício: o aliado marcado no alcance ou, sem marcação, você */
const aliadoOuEu = (eu, metros) => aliadosMarcados(eu, metros)[0] || eu;
const porMinutos = (eu, minutos) => ({ src: eu.id, n: minutos * 10, q: 'ini', anc: 'src' });
/* 1..maximo dados de uma reserva, sem passar do que sobra */
const dadosDaReserva = (maximo, faces) => situacao =>
  Array.from({ length: Math.min(maximo(situacao), usosQueSobram(situacao.ficha, situacao.recurso)) }, (_, i) => [String(i + 1), i + 1 + faces]);
const pelaEscolha = ({ escolha }) => +escolha;

/* ---- Bardo das Espadas: soma o dado ao dano e faz o efeito do floreio ---- */
const FLOREIOS = () => [
  ['defensivo', 'Defensivo: soma na CA'],
  ['cortante', 'Cortante: fere outra criatura'],
  ['movel', 'Móvel: empurra']
];
function fazFloreio(situacao, dado) {
  const { eu, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 36);
  const total = fereUm(situacao, dado, '', 'Floreio');
  if (escolha === 'defensivo') return pedeCondicoes([eu.id], [], 'Floreio Defensivo', { ...ateMeuProximoTurno(eu), ca: total });
  if (escolha === 'movel') return pedeCondicoes([alvo.id], [], 'Floreio Móvel', { src: eu.id, emp: 1, mt: Math.round((1.5 + total * 0.3) * 10) / 10 });
  const outra = inimigosSemMarca(eu, 1.5).find(token => token.id !== alvo.id);
  if (outra) aplicaDanoDe(eu.id, outra.id, total, '', 'Floreio Cortante');
  else mostraAviso('Floreio Cortante: ninguém mais a até 1,5 m de você.');
}
/* todos os inimigos no alcance, sem olhar para a marcação */
const inimigosSemMarca = (eu, metros) =>
  [...MAPA.toks.values()].filter(token => opostos(token, eu) && estaDePe(token) && metrosEntre(eu, token) <= metros + 0.1);

function animaItem({ ficha, contas }) {
  const nivel = nivelNaClasse(ficha, 'bardo');
  const monstro = monstroSimples({
    id: 'itemanimado',
    nome: 'Item Dançante',
    tipoM: 'Constructo',
    ca: 16,
    pv: 10 + 5 * nivel,
    desl: '9 m, Voo 9 m (pairar)',
    at: { for: 18, des: 14, con: 16, int: 4, sab: 10, car: 6 },
    imu: 'veneno, psíquico',
    imuC: 'Enfeitiçado, Exausto, Amedrontado, Envenenado',
    sent: 'Visão no escuro 18 m',
    tr: [{ n: 'Dança', t: 'Quem começa o turno a até 3 m pode ganhar ou perder 3 m de deslocamento naquele turno, à sua escolha.' }],
    ac: [{ n: 'Pancada', atk: contas.pb + contas.m.car, a: 'mag', al: 'alcance 1,5 m', dano: '1d10+' + contas.pb, td: 'Energia', t: '' }],
    r: 'Item animado de ' + (ficha.nome || 'bardo') + '. Age logo depois de você e só se esquiva, a não ser que você gaste a ação bônus.'
  });
  criaturaNoMapa(ficha, monstro, 'itemDe', '#8a6d3b');
}

/* ---- Bruxo da Lâmina Maldita ---- */
function poeMaldicaoDaLamina(eu, alvo) {
  ligaNaFicha('hexblade', true);
  pedeCondicoes([alvo.id], [], MALDICAO_DA_LAMINA, { ...porUmMinuto(eu), livre: 1 });
}
function amaldicoadoMorreu(situacao) {
  const { ficha, contas, eu } = situacao;
  const novo = eu && nivelNaClasse(ficha, 'bruxo') >= 14 ? umInimigoPerto(eu, 9) : null;
  if (novo) return poeMaldicaoDaLamina(eu, novo);
  ligaNaFicha('hexblade', false);
  recebeDoLivro(situacao, Math.max(1, nivelNaClasse(ficha, 'bruxo') + contas.m.car), MALDICAO_DA_LAMINA);
}

/* ---- Druida ---- */
function curaComVerao(situacao) {
  const { eu, escolha } = situacao;
  const alvo = aliadoOuEu(eu, 36);
  aplicaDanoDe(eu.id, alvo.id, rolaExpressao(escolha + 'd6').total, '', 'Bálsamo da Corte de Verão', true);
  aplicaDanoDe(eu.id, alvo.id, +escolha, 'temp', 'Bálsamo da Corte de Verão', true);
}
function ergueInfestado({ ficha }) {
  const molde = clone(SRDMON.find(m => m.id === 'srd_zombie'));
  criaturaNoMapa(
    ficha,
    { ...molde, pv: 1, r: 'Infestação Fúngica: dura 1 hora, age logo depois de você e só usa Atacar, com um ataque.' },
    'infesDe',
    '#6b7a3f'
  );
}

/* ---- Ladino Espadachim: Persuasão contra a Intuição do alvo ---- */
function penacha(situacao) {
  const { eu, contas, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 18);
  const { f: fichaDoAlvo, c: contasDoAlvo, mon } = infoDoToken(alvo);
  const intuicao = fichaDoAlvo && contasDoAlvo ? contasDoAlvo.sk.intu : Math.floor((((mon || {}).at || {}).sab ?? 10) / 2) - 5;
  const minha = rolaExpressao('1d20' + comSinal(contas.sk.pers || 0));
  const dele = rolaExpressao('1d20' + comSinal(intuicao));
  const venceu = minha.total > dele.total;
  mostraRolagem({
    label: 'Penachar',
    total: minha.total,
    det: esc('contra a Intuição de ' + nomeVisto(alvo) + ': ' + dele.total + (venceu ? ' · venceu' : ' · não funcionou'))
  });
  if (!venceu) return;
  if (escolha === 'hostil') pedeCondicoes([alvo.id], [], 'Penachar', { ...porUmMinuto(eu), due: 1 });
  else pedeCondicoes([alvo.id], ['enfeiticado'], 'Penachar', porUmMinuto(eu));
}

/* ---- Monge da Forma Astral ---- */
function despertaForma({ eu }) {
  ligaNaFicha('bracos', true);
  pedeCondicoes([eu.id], [], 'Forma Astral Desperta', {
    ...porMinutos(eu, 10),
    ca: 2,
    nt: 'braços, face e corpo; três ataques na ação Atacar se todos forem com os braços'
  });
}

/* ---- Patrulheiro Exterminador ---- */
function revelaDefesas({ eu }) {
  const alvo = umInimigoPerto(eu, 18);
  const defesas = defesasDoToken(alvo) || {};
  const textos = ['imu', 'res', 'vul'].map(tipo => {
    const lista = [].concat(defesas[tipo] || []).flatMap(d => (typeof d === 'string' ? tiposDe(d) : d.t || []));
    return NOME_DA_DEFESA[tipo] + ': ' + ([...new Set(lista)].join(', ') || 'nenhuma');
  });
  mostraAviso('Sentido do Caçador · ' + nomeVisto(alvo) + ' · ' + textos.join(' · '));
}

/* ---- quem acerta o paladino sofre de volta, sem gastar reação (danoNosPv, mod/mesa/131) ----
   Repreensão Arrogante (Conquista 15º): CAR psíquico. Emissário da Redenção (20º): metade do dano em radiante */
function devolveDanoDoJuramento(token, ataque, dano, ficha, contas) {
  const agressor = ataque && ataque.s && MAPA.toks.get(ataque.s);
  if (!agressor || !(dano > 0) || condicoesDe(token).includes('incapacitado')) return;
  if (deSuplemento('paladino', 'conquista', 15)(ficha)) aplicaDanoDe(token.id, agressor.id, Math.max(1, contas.m.car), 'psíquico', 'Repreensão Arrogante');
  if ((ficha.dmgX || {}).emissario && dano > 1) aplicaDanoDe(token.id, agressor.id, Math.floor(dano / 2), 'radiante', 'Emissário da Redenção');
}

/* ---- Renascimento Ardente (Fogo Selvagem 14º): o espírito cai no seu lugar (quedaDosLivros, mod/ficha/208) ---- */
function renasceNoFogo(ficha, contas) {
  if (!deSuplemento('druida', 'fogoselvagem', 14)(ficha)) return null;
  const recurso = recursosDaFicha(ficha, contas).find(r => r.n === 'Renascimento Ardente');
  const espirito = recurso && usosQueSobram(ficha, recurso) > 0 && espiritoDoFogoPerto();
  if (!espirito) return null;
  ficha.res = { ...(ficha.res || {}), [recurso.id]: 1 };
  if (podeMexerNoToken(espirito)) salvaDadosDoToken(espirito, { hp: 0 });
  const metade = Math.floor(contas.pv / 2);
  return { hp: metade, tx: 'Renascimento Ardente: o espírito caiu no seu lugar e você se levantou com ' + metade + ' PV' };
}
/* Vínculo Aprimorado (Fogo Selvagem 6º): +1d8 no dano de fogo com o espírito por perto (danoDosLivrosNaMagia, mod/ficha/208) */
const danoDoVinculoAprimorado = (ficha, doLivro) =>
  deSuplemento('druida', 'fogoselvagem', 6)(ficha) && tiposDe(doLivro.tipo || '').includes('fogo') && espiritoDoFogoPerto() ? '+1d8' : '';

/* ---- ao rolar iniciativa sem nenhum uso, recupera um (recuperacoesNaIniciativa, mod/ficha/201) ---- */
function recuperaDisparoOuEspirito(ficha, notas) {
  const regras = [
    [deSuplemento('guerreiro', 'arqueiro', 15), 'Disparo Arcano', 'Disparo Sempre Pronto'],
    [deSuplemento('guerreiro', 'samurai', 10), 'Espírito Guerreiro', 'Espírito Incansável']
  ];
  regras.forEach(([vale, nome, caracteristica]) => {
    const recurso = vale(ficha) && recursoPorNome(ficha, [nome]);
    if (!recurso || usosQueSobram(ficha, recurso) > 0) return;
    ficha.res[recurso.id] = (+ficha.res[recurso.id] || 0) - 1;
    notas.push(caracteristica + ': 1 uso de ' + nome);
  });
}

Object.assign(PASSOS_DOS_LIVROS, {
  /* sentir sem ver (mod/mesa/225) */
  olhossepultura: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Olhos da Sepultura', {
        ...ateMeuProximoTurno(eu, true),
        sn: { m: 18, q: 'mortos', cob: 1 },
        nt: 'sente onde estão os mortos-vivos a até 18 m'
      })
  },
  cheiro: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (marcadosNoAlcance(eu, 3).length ? '' : 'marque (🎯) uma criatura a até 3 m.'),
    faz: ({ eu }) => {
      const [alvo] = marcadosNoAlcance(eu, 3);
      pedeCondicoes([alvo.id], [], 'Cheiro Marcado', { src: eu.id, loc: { m: 18, so: 1 }, nt: 'quem marcou sabe onde ele está a até 18 m' });
    }
  },
  magiafort: {
    eco: 'ac',
    mesa: true,
    escolhas: () => [
      ['bonus', '+1d3 em ataques e testes'],
      ['espaco', 'Recuperar um espaço']
    ],
    faz({ eu, escolha }) {
      const alvo = aliadoOuEu(eu, 1.5);
      if (escolha === 'bonus') return pedeCondicoes([alvo.id], [], 'Magia Fortalecedora', { ...porMinutos(eu, 10), da: '+1d3', dk: '+1d3' });
      avisaNaMesa(
        '✨ Magia Fortalecedora: ' + esc(nomeVisto(alvo)) + ' recupera um espaço de até ' + sorteiaFace(3) + 'º círculo (uma vez por descanso longo).'
      );
    }
  },
  perfarreb: {
    mesa: true,
    impede: precisaMarcar(18, 'marque (🎯) quem assistiu, a até 18 m.'),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 18).slice(0, Math.max(1, situacao.contas.m.car)), 'car', {
        at: 'sab',
        nome: 'Performance Arrebatadora',
        cond: ['enfeiticado'],
        ef: { ...porUmaHora(situacao.eu), nt: 'acaba se sofrer dano' }
      })
  },
  majestade14: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu, contas }) =>
      pedeCondicoes([eu.id], [], 'Majestade Inquebrável', {
        ...porUmMinuto(eu),
        san: cdDaClasse(contas, 'car'),
        sanA: 'car',
        sanN: 'Majestade Inquebrável',
        nt: 'quem passar tem desvantagem nas salvaguardas contra as suas magias no seu próximo turno'
      })
  },
  floreio: { mesa: true, impede: umMarcado(36), escolhas: FLOREIOS, faz: situacao => fazFloreio(situacao, situacao.recurso.roll) },
  floreiomestre: { mesa: true, impede: umMarcado(36), escolhas: FLOREIOS, faz: situacao => fazFloreio(situacao, '1d6') },
  terrorbardo: {
    mesa: true,
    impede: umMarcado(9),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'car', {
        at: 'sab',
        nome: 'Palavras de Terror',
        cond: ['amedrontado'],
        ef: { ...porUmaHora(situacao.eu), nt: 'acaba se sofrer dano ou for atacado' }
      })
  },
  conhecesombra: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(9),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'car', {
        at: 'sab',
        nome: 'Conhecimento das Sombras',
        cond: ['enfeiticado'],
        ef: { src: situacao.eu.id }
      })
  },
  animaitem: { eco: 'ac', mesa: true, faz: animaItem },
  contagiante: {
    eco: 're',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length === 1 ? '' : 'marque (🎯) um aliado a até 18 m.'),
    faz({ eu, ficha, contas }) {
      const inspiracao = recursosDaFicha(ficha, contas).find(r => r.id === 'insp');
      pedeCondicoes([aliadosMarcados(eu, 18)[0].id], [], 'Inspiração de Bardo', { ...porUmaHora(eu), bi: inspiracao.roll.replace(/^1/, '') });
    }
  },
  iluminacura: {
    eco: 'bo',
    mesa: true,
    escolhas: dadosDaReserva(({ contas }) => Math.max(1, contas.m.car), 'd6'),
    custo: pelaEscolha,
    faz: ({ eu, escolha }) => aplicaDanoDe(eu.id, aliadoOuEu(eu, 18).id, rolaExpressao(escolha + 'd6').total, '', 'Iluminação Curativa', true)
  },
  vingardente: { mesa: true, faz: vingaComChamas },
  amaldicoa: { eco: 'bo', mesa: true, impede: umMarcado(9), faz: ({ eu }) => poeMaldicaoDaLamina(eu, umInimigoPerto(eu, 9)) },
  malditomorreu: { faz: amaldicoadoMorreu },
  dadivaelem: { eco: 'bo', mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Dádiva Elemental', { ...porMinutos(eu, 10), vv: 9 }) },
  tentagarra: { faz: situacao => recebeDoLivro(situacao, nivelNaClasse(situacao.ficha, 'bruxo'), 'Tentáculos Agarradores', true) },
  guardalmas: {
    mesa: true,
    numero: 'Quantos dados de vida ele tinha?',
    faz: ({ eu, escolha }) => aplicaDanoDe(eu.id, aliadoOuEu(eu, 9).id, +escolha, '', 'Guardião das Almas', true)
  },
  exigencia: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(9),
    faz: situacao =>
      testeDe(situacao, inimigosDoBotao(situacao.eu, 9), 'sab', {
        at: 'sab',
        nome: 'Exigência da Ordem',
        cond: ['enfeiticado'],
        ef: { ...ateMeuProximoTurno(situacao.eu, true), nt: 'acaba se sofrer dano; pode ter largado o que segurava' }
      })
  },
  iraordem: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) =>
      pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Ira da Ordem', { ...ateMeuProximoTurno(eu), nt: 'o próximo aliado que acertar causa mais 2d8 psíquico' })
  },
  balsamopaz: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length ? '' : 'marque (🎯) os aliados por quem você vai passar.'),
    faz({ eu, contas }) {
      gravaEconomia(eu, { des: 1 });
      const aliados = aliadosMarcados(eu, 18);
      aliados.forEach(token => aplicaDanoDe(eu.id, token.id, Math.max(1, rolaExpressao('2d6' + comSinal(contas.m.sab)).total), '', 'Bálsamo da Paz', true));
    }
  },
  passosnoite: { eco: 'bo', mesa: true, faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Passos da Noite', { ...porUmMinuto(eu), vv: contas.desl }) },
  balsamoverao: {
    eco: 'bo',
    mesa: true,
    escolhas: dadosDaReserva(({ ficha }) => Math.max(1, Math.floor(nivelNaClasse(ficha, 'druida') / 2)), 'd6'),
    custo: pelaEscolha,
    faz: curaComVerao
  },
  caminhosoc: { eco: 'bo', mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 18, 'Caminhos Ocultos') },
  espguardiao: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length ? '' : 'marque (🎯) as feras e fadas que você invocou.'),
    faz: ({ eu, ficha }) =>
      aliadosMarcados(eu, 36).forEach(token => aplicaDanoDe(eu.id, token.id, Math.floor(nivelNaClasse(ficha, 'druida') / 2), '', 'Espírito Guardião', true))
  },
  cauteriza: {
    eco: 're',
    mesa: true,
    impede: () => (tokensMarcados().length === 1 ? '' : 'marque (🎯) quem entrou na chama.'),
    escolhas: () => [
      ['cura', 'Curar'],
      ['queima', 'Queimar']
    ],
    faz({ eu, contas, escolha }) {
      const total = Math.max(1, rolaExpressao('2d10' + comSinal(contas.m.sab)).total);
      const [alvo] = tokensMarcados();
      aplicaDanoDe(eu.id, alvo.id, total, escolha === 'cura' ? '' : 'fogo', 'Chamas Cauterizantes', escolha === 'cura');
    }
  },
  infestacao: { eco: 're', mesa: true, faz: ergueInfestado },
  asastransc: { eco: 'bo', mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Asas Transcendentais', { src: eu.id, vv: 9 }) },
  recsublime: {
    eco: 'bo',
    impede: abaixoDaMetade,
    faz: situacao => recebeDoLivro(situacao, Math.floor(situacao.contas.pv / 2), 'Recuperação Sublime')
  },
  andasombra: { eco: 'bo', mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 36, 'Caminhar nas Sombras') },
  umbral: {
    eco: 'bo',
    mesa: true,
    custo: () => 6,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Forma Umbral', {
        ...porUmMinuto(eu),
        res: TIPOS_DE_DANO.filter(tipo => tipo !== 'energia' && tipo !== 'radiante').join(', '),
        nt: 'atravessa criaturas e objetos'
      })
  },
  investferoz: {
    mesa: true,
    impede: umMarcado(3),
    faz: situacao => testeDe(situacao, [umInimigoPerto(situacao.eu, 3)], 'for', { at: 'for', nome: 'Investida Feroz', cond: ['caido'] })
  },
  ajudatatica: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 9).id], [], 'Mestre de Tática', { ...ateMeuProximoTurno(eu), ac: 1, uma: 1 })
  },
  penachar: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    escolhas: () => [
      ['hostil', 'O alvo é hostil'],
      ['amigo', 'Não é hostil']
    ],
    faz: penacha
  },
  fantasmal: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Caminhada Fantasmal', { ...porMinutos(eu, 10), vv: 3, ac: -1, nt: 'atravessa criaturas e objetos como terreno difícil' })
  },
  tecbebada: {
    mesa: true,
    faz({ eu }) {
      gravaEconomia(eu, { des: 1 });
      pedeCondicoes([eu.id], [], 'Técnica Bêbada', { src: eu.id, vp: 3, ja: 1, n: 1, q: 'fim', anc: 'src' });
    }
  },
  balancobebado: {
    eco: 're',
    mesa: true,
    faz: () => avisaNaMesa('⚔ Balanço Bêbado: o ataque que errou acerta outra criatura a até 1,5 m (menos quem atacou).')
  },
  agucar: {
    eco: 'bo',
    escolhas: dadosDaReserva(() => 3, ' ponto(s)'),
    custo: pelaEscolha,
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.agucar = +escolha;
      })
  },
  fimagucar: {
    faz: () =>
      mudaFicha(ficha => {
        delete ficha.agucar;
      })
  },
  arcoabras: {
    eco: 'bo',
    mesa: true,
    impede: precisaMarcar(4.5, 'marque (🎯) quem está no cone de 4,5 m.'),
    escolhas: ({ ficha, recurso }) => {
      const maximo = Math.min(Math.floor(nivelNaClasse(ficha, 'monge') / 2), usosQueSobram(ficha, recurso));
      return Array.from({ length: Math.max(0, maximo - 1) }, (_, i) => [String(i + 2), i + 2 + ' pontos: ' + (i + 3) + 'd6']);
    },
    custo: ({ escolha }) => +escolha || 2,
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 4.5), 'sab', {
        at: 'des',
        nome: 'Mãos Flamejantes',
        dano: { expr: (+situacao.escolha || 2) + 1 + 'd6', tipo: 'fogo', metade: true }
      })
  },
  escudosolar: { eco: 'bo', faz: ({ ficha }) => ligaNaFicha('escudosolar', !(ficha.dmgX || {}).escudosolar) },
  faceastral: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Face da Forma Astral', { ...porMinutos(eu, 10), nt: 'enxerga no escuro a 36 m; vantagem em Intuição e Intimidação' })
  },
  astraldesperta: { eco: 'bo', mesa: true, custo: () => 5, faz: despertaForma },
  presconquista: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(9),
    faz: situacao =>
      testeDe(situacao, inimigosDoBotao(situacao.eu, 9), 'car', {
        at: 'sab',
        nome: 'Presença Conquistadora',
        cond: ['amedrontado'],
        ef: { ...porUmMinuto(situacao.eu), rep: { at: 'sab', cd: cdDaClasse(situacao.contas, 'car') } }
      })
  },
  repreende: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    numero: 'Quanto dano ele causou?',
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'car', {
        at: 'sab',
        nome: 'Repreender o Violento',
        dano: { expr: situacao.escolha, tipo: 'radiante', metade: true }
      })
  },
  emissario: {
    mesa: true,
    faz({ eu, ficha }) {
      const ligado = !!(ficha.dmgX || {}).emissario;
      ligaNaFicha('emissario', !ligado);
      if (ligado) encerraEfeito(eu, 'Emissário da Redenção');
      else pedeCondicoes([eu.id], [], 'Emissário da Redenção', { src: eu.id, res: 'todos', nt: 'perde o efeito contra quem você atacar' });
    }
  },
  vontadevig: {
    eco: 'ac',
    mesa: true,
    faz({ eu, contas }) {
      const aliados = aliadosDoBotao(eu, 9)
        .filter(token => token.id !== eu.id)
        .slice(0, Math.max(1, contas.m.car));
      ['int', 'sab', 'car'].forEach(atributo =>
        pedeCondicoes(idsDos([eu, ...aliados]), [], 'Vontade do Vigilante (' + atributo.toUpperCase() + ')', { ...porUmMinuto(eu), tps: atributo })
      );
    }
  },
  abjuraextra: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(9, 'marque (🎯) as criaturas extraplanares a até 9 m.'),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 9), 'car', {
        at: 'sab',
        nome: 'Abjurar o Extraplanar',
        cond: ['amedrontado'],
        ef: { ...porUmMinuto(situacao.eu), sr: 1, nt: 'foge de você; acaba se sofrer dano' }
      })
  },
  sentidocacador: { eco: 'ac', mesa: true, impede: umMarcado(18), faz: revelaDefesas },
  nemesis: {
    eco: 're',
    mesa: true,
    impede: umMarcado(18),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'sab', {
        at: 'sab',
        nome: 'Nêmesis do Conjurador',
        cond: [],
        ef: { src: situacao.eu.id, nt: 'a magia ou o teletransporte falha', n: 1, q: 'fim', anc: 'alvo' }
      })
  },
  golpedistante: { mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 3, 'Golpe Distante') },
  mararasteja: { eco: 'bo', mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Maré Rastejante', { ...porUmMinuto(eu), vv: 3 }) }
});

function descansoDeSuplementos(ficha) {
  delete ficha.agucar;
  if (ficha.dmgX) delete ficha.dmgX.escudosolar;
}

/* o espírito do Fogo Selvagem está de pé a até 36 m (o token guarda fogoDe, mod/ficha/202) */
function espiritoDoFogoPerto() {
  const eu = SESSAO && MAPA.toks && meuTokenNaCena();
  return (eu && [...MAPA.toks.values()].find(t => (t.dados || {}).fogoDe === eu.id && estaDePe(t) && metrosEntre(eu, t) <= 36.1)) || null;
}
