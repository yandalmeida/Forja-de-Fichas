/* ---------- Subclasses do Livro do Jogador: o que cada botão faz ----------
   Botões e contas em 40-ficha/212; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* salvaguarda pedida por um botão. dados: at, nome, cond, dano, ef...; de: atributo da CD */
const testeDe = ({ eu, contas }, alvos, de, dados) => pedeSalvaguarda({ alvos: idsDos(alvos), cd: cdDaClasse(contas, de), src: eu.id, cond: [], ...dados });
const ENFEITICADO_OU_AMEDRONTADO = () => [
  ['enfeiticado', 'Enfeitiçado'],
  ['amedrontado', 'Amedrontado']
];
const ficaInvisivel = (nome, duracao, acabaAoAtacar = true) => ({
  eco: 'ac',
  mesa: true,
  faz: ({ eu }) => pedeCondicoes([eu.id], ['invisivel'], nome, { src: eu.id, ...duracao(eu), ...(acabaAoAtacar ? { atk: 2 } : {}) })
});
const porUmaHora = eu => ({ src: eu.id, n: 600, q: 'ini', anc: 'src' });
const marcadosNoAlcance = (eu, metros) => marcadosSemMim(eu).filter(token => metrosEntre(eu, token) <= metros + 0.1);
const precisaMarcar =
  (metros, texto) =>
  ({ eu }) =>
    marcadosNoAlcance(eu, metros).length ? '' : texto;
/* vantagem na próxima rolagem de d20: liga o mesmo botão VAN da ficha */
function ligaVantagemNoD20() {
  act.modo($('#modo [data-v="1"]') || { dataset: { v: '1' } });
  mostraAviso('Marés do Caos: vantagem ligada para a próxima rolagem. Volte o dado para Normal depois.');
}

/* ---- dano máximo na próxima magia (preparaEfeitoDaMagia, mod/ficha/161) ----
   ficha.maximiza: 'magia' (Sobrecanalizar: 1º a 5º círculo) ou 'raio' (Ira Destrutiva: elétrico ou trovejante) */
function danoMaximoDaMagia(conj, expressao) {
  const { ficha, d: doLivro, lv: circulo } = conj;
  if (!ficha.maximiza || !expressao || !doLivro) return expressao;
  const doRaio = tiposDe(doLivro.tipo || '').some(tipo => tipo === 'elétrico' || tipo === 'trovejante');
  const serve = ficha.maximiza === 'raio' ? doRaio : +doLivro.nv >= 1 && circulo >= 1 && circulo <= 5;
  if (!serve) return expressao;
  if (ficha.maximiza === 'magia') pagaSobrecarga(ficha, circulo);
  delete ficha.maximiza;
  return String(expressao).replace(/(\d*)d(\d+)/gi, (_, quantos, faces) => String((+quantos || 1) * +faces));
}
/* o primeiro uso é de graça; o segundo custa 2d12 por círculo, e cada um depois, mais 1d12 por círculo */
function pagaSobrecarga(ficha, circulo) {
  const antes = +ficha.sobrecargas || 0;
  ficha.sobrecargas = antes + 1;
  if (!antes) return;
  const rolagem = rolaExpressao((antes + 1) * circulo + 'd12');
  ficha.pv.atual = Math.max(0, (+ficha.pv.atual || 0) - rolagem.total);
  mostraAviso('Dano máximo: você sofre ' + rolagem.total + ' de necrótico, que ignora resistência.');
}

/* ---- último dano que rolei num ataque, para o Golpe Mortal (depoisDoDanoDosLivros, mod/ficha/208) ---- */
let ultimoDano = null;
function lembraUltimoDano(pendente) {
  const rolado = MAPA.dnPend;
  if (pendente.atq && rolado) ultimoDano = { v: +rolado.v || 0, tipo: rolado.tipo || '', alvo: (pendente.alvos || [])[0] };
}

/* ---- voltar da queda (quedaDosLivros, mod/ficha/208): Sentinela Imortal (Juramento dos Anciões 15º) ---- */
function sentinelaImortal(ficha, contas) {
  if (!daBase('paladino', 'ancioes', 15, 15)(ficha)) return null;
  const recurso = recursosDaFicha(ficha, contas).find(r => r.n === 'Sentinela Imortal');
  if (!recurso || usosQueSobram(ficha, recurso) < 1) return null;
  ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  const cura = ficha.sis === '2014' ? 0 : 3 * nivelNaClasse(ficha, 'paladino');
  return { hp: Math.min(contas.pv, 1 + cura), tx: 'Sentinela Imortal: ficou de pé com ' + Math.min(contas.pv, 1 + cura) + ' PV' };
}

/* ---- Druida da Lua de 2014 ---- */
function curaAFera({ escolha, ficha: aberta }) {
  const rolagem = rolaExpressao(escolha + 'd8');
  const fera = window.BESTAS[aberta.forma.i];
  mudaFicha(ficha => {
    ficha.slots[escolha] = (+ficha.slots[escolha] || 0) + 1;
    ficha.forma.pv = Math.min(+fera[4] || Infinity, (+ficha.forma.pv || 0) + rolagem.total);
  });
  mostraRolagem({ label: 'Curar a fera', total: '+' + rolagem.total, det: esc(rolagem.det) });
}
const espacosDeMagia = ({ ficha, contas }) =>
  espacosLivres(ficha, contas)
    .filter(espaco => +espaco > 0)
    .map(espaco => [String(espaco), espaco + 'º círculo']);
/* círculos até o 5º com espaço gasto */
const espacosGastos = ({ ficha, contas }) =>
  [1, 2, 3, 4, 5].filter(circulo => +ficha.slots[circulo] > 0 && contas.slots[circulo - 1]).map(circulo => [String(circulo), circulo + 'º círculo']);

/* ---- Feitiçaria Aberrante ---- */
const REVELACOES = {
  nado: ['Aquático', { nt: 'natação com o dobro do deslocamento e respira na água' }],
  voo: ['Voo', {}],
  ver: ['Ver o invisível', { nt: 'vê o invisível a até 18 m' }],
  verme: ['Forma de verme', { nt: 'passa por frestas de 2,5 cm e escapa de amarras com 1,5 m de movimento' }]
};
function implode(situacao) {
  const { eu } = situacao;
  const perto = [...MAPA.toks.values()].filter(token => token.id !== eu.id && estaDePe(token) && metrosEntre(eu, token) <= 9.1);
  if (perto.length)
    testeDe(situacao, perto, 'car', {
      at: 'for',
      nome: 'Implosão Distorcida',
      dano: { expr: '3d10', tipo: 'energia', metade: true },
      org: { x: eu.x, y: eu.y }
    });
  comecaTeleporte(eu, 36, 'Implosão Distorcida');
}
function guardaBastiao({ eu, escolha }) {
  const [aliado] = eu ? aliadosMarcados(eu, 9) : [];
  if (aliado) return pedeCondicoes([aliado.id], [], 'Bastião da Lei', { src: eu.id, nt: 'guarda ' + escolha + 'd8 para reduzir dano' });
  mudaFicha(ficha => {
    ficha.bastiaoLei = +escolha;
  });
  mostraAviso('Bastião da Lei: ' + escolha + 'd8 guardados. Ao sofrer dano, a janela de reação oferece gastar.');
}
function maisOuMenos(nome, dado) {
  return ({ escolha }) => {
    const { total } = rolaExpressao('1' + dado);
    const texto = (escolha === 'mais' ? '+' : '−') + total;
    mostraRolagem({ label: nome, total: texto, det: 'no d20 que a criatura acabou de rolar' });
    if (SESSAO) avisaNaMesa('🎲 ' + nome + ': ' + texto + ' no d20 que acabou de ser rolado.');
  };
}
const MAIS_OU_MENOS = () => [
  ['mais', 'Somar'],
  ['menos', 'Subtrair']
];

/* ---- Clérigo da Enganação ---- */
function encerraDuplicidade({ eu, ficha }) {
  ligaNaFicha('duplicidade', false);
  encerraEfeito(eu, 'Invocar Duplicidade');
  if (daBase('clerigo', 'enganacao', NUNCA, 17)(ficha)) recebeDoLivro({ eu }, nivelNaClasse(ficha, 'clerigo'), 'Duplicidade Aprimorada');
}
/* Vingança Abrasadora: levanta o aliado marcado (ou você) e queima os inimigos em volta dele */
function vingaComChamas({ eu, contas }) {
  const [salvo = eu] = aliadosMarcados(eu, 18);
  const maximo = (infoDoToken(salvo).pv || [0, 0])[1];
  aplicaDanoDe(eu.id, salvo.id, Math.floor(maximo / 2), '', 'Vingança Abrasadora', true);
  const inimigos = [...MAPA.toks.values()].filter(token => opostos(token, eu) && estaDePe(token) && metrosEntre(salvo, token) <= 9.1);
  if (!inimigos.length) return;
  const { total } = rolaExpressao('2d8' + comSinal(contas.m.car));
  inimigos.forEach(token => aplicaDanoDe(eu.id, token.id, Math.max(1, total), 'radiante', 'Vingança Abrasadora'));
  pedeCondicoes(idsDos(inimigos), ['cego'], 'Vingança Abrasadora', { src: eu.id, n: 1, q: 'fim', anc: 'src' });
}

/* ---- Bárbaro ---- */
function usaPoderSelvagem({ eu, contas, escolha }) {
  if (escolha === 'falcao') return pedeCondicoes([eu.id], [], 'Poder do Selvagem: Falcão', { src: eu.id, vv: contas.desl });
  const perto = inimigosDoBotao(eu, escolha === 'leao' ? 1.5 : 3);
  if (!perto.length) return mostraAviso('Poder do Selvagem: ninguém ao alcance.');
  if (escolha === 'leao') return pedeCondicoes(idsDos(perto), [], 'Poder do Selvagem: Leão', { ...ateMeuProximoTurno(eu), due: 1 });
  pedeCondicoes([perto[0].id], ['caido'], 'Poder do Selvagem: Carneiro', { src: eu.id });
}

Object.assign(PASSOS_DOS_LIVROS, {
  intimida24: {
    eco: 'bo',
    mesa: true,
    impede: semInimigos(9),
    faz: situacao =>
      testeDe(situacao, inimigosDoBotao(situacao.eu, 9), 'for', {
        at: 'sab',
        nome: 'Presença Intimidante',
        cond: ['amedrontado'],
        ef: { ...porUmMinuto(situacao.eu), rep: { at: 'sab', cd: cdDaClasse(situacao.contas, 'for') } }
      })
  },
  intimida14: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(9),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'car', {
        at: 'sab',
        nome: 'Presença Intimidante',
        cond: ['amedrontado'],
        ef: ateMeuProximoTurno(situacao.eu, true)
      })
  },
  poderselvagem: {
    mesa: true,
    escolhas: () => [
      ['carneiro', 'Carneiro: derruba'],
      ['falcao', 'Falcão: voo'],
      ['leao', 'Leão: atrai os ataques']
    ],
    faz: usaPoderSelvagem
  },
  furiadeuses: {
    mesa: true,
    faz: ({ eu, contas }) =>
      pedeCondicoes([eu.id], [], 'Fúria dos Deuses', {
        ...porUmMinuto(eu),
        vv: contas.desl,
        res: 'necrótico, psíquico, radiante',
        nt: 'reação e um uso de Fúria: quem cairia a 0 PV a até 9 m fica com PV iguais ao seu nível de bárbaro'
      })
  },
  viagemarvore: {
    eco: 'bo',
    mesa: true,
    escolhas: () => [
      ['18', 'Até 18 m'],
      ['45', 'Até 45 m (uma vez por fúria)']
    ],
    faz: ({ eu, escolha }) => comecaTeleporte(eu, +escolha, 'Viagem pela Árvore')
  },
  majestade: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu, contas }) =>
      pedeCondicoes([eu.id], [], 'Majestade Inquebrável', {
        ...porUmMinuto(eu),
        maj: cdDaClasse(contas, 'car')
      })
  },
  presfeerica: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(4.5, 'marque (🎯) quem está no cubo de 3 m à sua frente.'),
    // o cubo é livre no mapa: ponha-o à sua frente; você mesmo não conta
    area: { f: 'cubo', m: 3, livre: 1, lab: 'Cubo de 3 m à sua frente', alcance: 3, escolhe: (token, eu) => token.id !== eu.id },
    escolhas: ENFEITICADO_OU_AMEDRONTADO,
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 4.5), 'car', {
        at: 'sab',
        nome: 'Presença Feérica',
        cond: [situacao.escolha],
        ef: ateMeuProximoTurno(situacao.eu, true)
      })
  },
  delirio: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    escolhas: ENFEITICADO_OU_AMEDRONTADO,
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'car', {
        at: 'sab',
        nome: 'Delírio Sombrio',
        cond: [situacao.escolha],
        ef: { ...porUmMinuto(situacao.eu), nt: 'acaba se sofrer dano' }
      })
  },
  inferno14: { mesa: true, impede: umMarcado(36), faz: situacao => fereUm(situacao, '10d10', 'psíquico', 'Lançar no Inferno') },
  vingabras: { mesa: true, faz: vingaComChamas },
  lacaio: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(1.5),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 1.5).id], ['enfeiticado'], 'Criar Lacaio', { src: eu.id })
  },
  bencaotrap: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu, ficha }) => (ficha.sis !== '2014' || aliadosMarcados(eu, 1.5).length ? '' : 'marque (🎯) um aliado a até 1,5 m.'),
    faz({ eu }) {
      const [aliado = eu] = aliadosMarcados(eu, 9);
      pedeCondicoes([aliado.id], [], 'Bênção do Trapaceiro', { ...porUmaHora(eu), nt: 'vantagem em Furtividade' });
    }
  },
  duplicidade: {
    eco: ({ ficha }) => (ficha.sis === '2014' ? 'ac' : 'bo'),
    faz({ eu }) {
      ligaNaFicha('duplicidade', true);
      if (eu) pedeCondicoes([eu.id], [], 'Invocar Duplicidade', { ...porUmMinuto(eu), nt: 'conjura como se estivesse no lugar da ilusão' });
    }
  },
  fimduplic: { faz: encerraDuplicidade },
  mantosombras: ficaInvisivel('Manto das Sombras', eu => ateMeuProximoTurno(eu, true)),
  radiancia14: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(9),
    faz: situacao =>
      testeDe(situacao, inimigosDoBotao(situacao.eu, 9), 'sab', {
        at: 'con',
        nome: 'Radiância do Amanhecer',
        dano: { expr: '2d10+' + nivelNaClasse(situacao.ficha, 'clerigo'), tipo: 'radiante', metade: true }
      })
  },
  coroaluz: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(18),
    faz: ({ eu }) =>
      pedeCondicoes(idsDos(inimigosDoBotao(eu, 18)), [], 'Coroa de Luz', {
        ...porUmMinuto(eu),
        nt: 'desvantagem contra Radiância da Aurora e magias de fogo ou radiante'
      })
  },
  encantabicho: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(9, 'marque (🎯) as feras e plantas a até 9 m.'),
    area: { f: 'circ', m: 9, em: 1, lab: 'Emanação de 9 m', escolhe: deUmDosTipos(['Fera', 'Planta']) },
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 9), 'sab', {
        at: 'sab',
        nome: 'Enfeitiçar Animais e Plantas',
        cond: ['enfeiticado'],
        ef: { ...porUmMinuto(situacao.eu), nt: 'acaba se sofrer dano' }
      })
  },
  iradestrutiva: {
    faz() {
      mudaFicha(ficha => {
        ficha.maximiza = 'raio';
      });
      mostraAviso('Ira Destrutiva pronta: a próxima magia elétrica ou trovejante causa o dano máximo.');
    }
  },
  golpetrov: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Golpe Trovejante', { src: eu.id, emp: 1, mt: 3 })
  },
  deusguerra: { eco: 're', mesa: true, faz: () => avisaNaMesa('⚔ Bênção do Deus da Guerra: +10 no ataque que acabou de ser rolado.') },
  santnatureza: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes(idsDos(aliadosDoBotao(eu, 36)), [], 'Santuário da Natureza', { ...porUmMinuto(eu), ca: 2, nt: 'meia cobertura, dentro do cubo' })
  },
  curafera: { eco: 'bo', impede: situacao => (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'), escolhas: espacosDeMagia, faz: curaAFera },
  presscosmico: { eco: 're', escolhas: MAIS_OU_MENOS, faz: maisOuMenos('Presságio Cósmico', 'd6') },
  implosao: { eco: 'ac', mesa: true, faz: implode },
  revelacarne: {
    eco: 'bo',
    mesa: true,
    escolhas: () => Object.entries(REVELACOES).map(([id, [nome]]) => [id, nome]),
    faz({ eu, contas, escolha }) {
      const [nome, efeito] = REVELACOES[escolha];
      pedeCondicoes([eu.id], [], 'Revelação na Carne: ' + nome, {
        src: eu.id,
        n: 100,
        q: 'ini',
        anc: 'src',
        ...efeito,
        ...(escolha === 'voo' ? { vv: contas.desl } : {})
      });
    }
  },
  equilibrio: { eco: 're', mesa: true, faz: () => avisaNaMesa('🎲 Restaurar Equilíbrio: a próxima rolagem de d20 fica sem vantagem e sem desvantagem.') },
  bastiaolei: {
    eco: 'ac',
    escolhas: ({ ficha, recurso }) => ['1', '2', '3', '4', '5'].filter(n => +n <= usosQueSobram(ficha, recurso)).map(n => [n, n + 'd8']),
    custo: ({ escolha }) => +escolha,
    faz: guardaBastiao
  },
  transe: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Transe da Ordem', { ...porUmMinuto(eu), nt: 'ninguém tem vantagem contra você; d20 de 9 ou menos vale 10' })
  },
  asas24: { eco: 'bo', mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Asas de Dragão', { ...porUmaHora(eu), vv: 18 }) },
  asas14: { eco: 'bo', mesa: true, faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Asas de Dragão', { src: eu.id, vv: contas.desl }) },
  presdragao: {
    eco: 'ac',
    mesa: true,
    custo: () => 5,
    impede: semInimigos(18),
    escolhas: ENFEITICADO_OU_AMEDRONTADO,
    faz: situacao =>
      testeDe(situacao, inimigosDoBotao(situacao.eu, 18), 'car', {
        at: 'sab',
        nome: 'Presença Dracônica',
        cond: [situacao.escolha],
        ef: porUmMinuto(situacao.eu)
      })
  },
  mares: { faz: ligaVantagemNoD20 },
  dobrasorte: { eco: 're', custo: ({ ficha }) => (ficha.sis === '2014' ? 2 : 1), escolhas: MAIS_OU_MENOS, faz: maisOuMenos('Dobrar a Sorte', 'd4') },
  saltopsi: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Salto Psi', { src: eu.id, vv: 2 * contas.desl, ja: 1, n: 1, q: 'fim', anc: 'src' })
  },
  baluarte: {
    eco: 'bo',
    mesa: true,
    faz({ eu, contas }) {
      const protegidos = [eu, ...aliadosDoBotao(eu, 9).filter(token => token.id !== eu.id)].slice(0, Math.max(1, contas.m.int));
      pedeCondicoes(idsDos(protegidos), [], 'Baluarte de Força', { ...porUmMinuto(eu), ca: 2, nt: 'meia cobertura' });
    }
  },
  golpemortal: {
    mesa: true,
    impede: () => (ultimoDano && ultimoDano.v && MAPA.toks.get(ultimoDano.alvo) ? '' : 'role antes o dano do ataque.'),
    faz: situacao =>
      testeDe(situacao, [MAPA.toks.get(ultimoDano.alvo)], 'des', {
        at: 'con',
        nome: situacao.ficha.sis === '2014' ? 'Golpe Letal' : 'Golpe Mortal',
        dano: { expr: String(ultimoDano.v), tipo: ultimoDano.tipo, metade: false }
      })
  },
  telepsi: {
    eco: 'bo',
    mesa: true,
    faz({ eu, recurso }) {
      const { total } = rolaExpressao(recurso.roll);
      comecaTeleporte(eu, 3 * total, 'Teletransporte Psíquico (' + total + ')');
    }
  },
  veupsi: ficaInvisivel('Véu Psíquico', porUmaHora),
  rasgarmente: {
    mesa: true,
    impede: umMarcado(18),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'des', {
        at: 'sab',
        nome: 'Rasgar a Mente',
        cond: ['atordoado'],
        ef: { ...porUmMinuto(situacao.eu), rep: { at: 'sab', cd: cdDaClasse(situacao.contas, 'des') } }
      })
  },
  versatil: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 9).id], [], 'Trapaceiro Versátil', { src: eu.id, vx: 1, n: 1, q: 'fim', anc: 'src', ja: 1 })
  },
  sobrecanaliza: {
    faz: () =>
      mudaFicha(ficha => {
        if (ficha.maximiza === 'magia') delete ficha.maximiza;
        else ficha.maximiza = 'magia';
      })
  },
  espadivinha: {
    impede: situacao => (espacosGastos(situacao).length ? '' : 'nenhum espaço gasto até o 5º círculo.'),
    escolhas: espacosGastos,
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.slots[escolha] = Math.max(0, (+ficha.slots[escolha] || 0) - 1);
      })
  },
  transposicao: { eco: 'ac', mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 9, 'Transposição Benigna') },
  invocaresist: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length ? '' : 'marque (🎯) as criaturas que você invocou.'),
    faz: ({ eu }) => aliadosMarcados(eu, 36).forEach(token => aplicaDanoDe(eu.id, token.id, 30, 'temp', 'Invocações Resistentes', true))
  },
  hipnotico: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(1.5),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 1.5)], 'int', {
        at: 'sab',
        nome: 'Olhar Hipnótico',
        cond: ['enfeiticado', 'incapacitado'],
        ef: { ...ateMeuProximoTurno(situacao.eu, true), vel0: 1 }
      })
  },
  colheitasomb: {
    escolhas: () =>
      [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(n => [
        [String(2 * n), n + 'º círculo: ' + 2 * n + ' PV'],
        [String(3 * n), n + 'º, necromancia: ' + 3 * n + ' PV']
      ]),
    faz: situacao => recebeDoLivro(situacao, +situacao.escolha, 'Colheita Sombria')
  },
  comandamorto: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'int', {
        at: 'car',
        nome: 'Comandar Mortos-Vivos',
        cond: ['enfeiticado'],
        ef: { src: situacao.eu.id }
      })
  },
  integridade: {
    eco: ({ ficha }) => (ficha.sis === '2014' ? 'ac' : 'bo'),
    faz(situacao) {
      const { ficha, contas } = situacao;
      const cura = ficha.sis === '2014' ? 3 * nivelNaClasse(ficha, 'monge') : rolaExpressao(dadoArtesMarciais(ficha) + comSinal(contas.m.sab)).total;
      recebeDoLivro(situacao, Math.max(1, cura), 'Integridade do Corpo');
    }
  },
  tranquilidade: { mesa: true, faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Tranquilidade', { src: eu.id, san: cdDaClasse(contas, 'sab'), atk: 2 }) },
  mantosombra24: { ...ficaInvisivel('Manto de Sombras', porUmMinuto, false), custo: () => 3 },
  mantosombra14: ficaInvisivel('Manto das Sombras', () => ({})),
  misericordia: {
    eco: 'ac',
    mesa: true,
    impede({ eu, ficha, contas }) {
      const pontos = recursosDaFicha(ficha, contas).find(r => r.id === 'foco' || r.id === 'ki');
      if (!pontos || usosQueSobram(ficha, pontos) < 5) return 'precisa de 5 pontos.';
      return aliadosMarcados(eu, 1.5).length ? '' : 'marque (🎯) quem você vai tocar.';
    },
    faz({ eu, ficha, contas }) {
      devolveUsos(recursosDaFicha(ficha, contas).find(r => r.id === 'foco' || r.id === 'ki').id, -5);
      const [alvo] = aliadosMarcados(eu, 1.5);
      aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolaExpressao('4d10' + comSinal(contas.m.sab)).total), '', 'Mão da Misericórdia Suprema', true);
    }
  },
  atleta: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Atleta Inigualável', { ...porUmaHora(eu), nt: 'vantagem em Atletismo e Acrobacia; saltos com 3 m a mais' })
  },
  aureola: {
    eco: 'ac',
    mesa: true,
    faz({ eu }) {
      ligaNaFicha('aureola', true);
      pedeCondicoes([eu.id], [], 'Auréola Sagrada', { ...porUmMinuto(eu), nt: 'inimigos que começam o turno a até 9 m sofrem 10 radiante' });
    }
  },
  aureolaqueima: {
    mesa: true,
    impede: semInimigos(9),
    faz: ({ eu }) => inimigosDoBotao(eu, 9).forEach(token => aplicaDanoDe(eu.id, token.id, 10, 'radiante', 'Auréola Sagrada'))
  },
  presasuperior: {
    mesa: true,
    impede: umMarcado(36),
    faz: situacao => fereUm(situacao, nivelNaClasse(situacao.ficha, 'patrulheiro') >= 20 ? '1d10' : '1d6', 'energia', 'Presa Superior')
  },
  torcao: {
    eco: 're',
    mesa: true,
    impede: umMarcado(36),
    escolhas: ENFEITICADO_OU_AMEDRONTADO,
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 36)], 'sab', {
        at: 'sab',
        nome: 'Torção Sedutora',
        cond: [situacao.escolha],
        ef: { ...porUmMinuto(situacao.eu), rep: { at: 'sab', cd: cdDaClasse(situacao.contas, 'sab') } }
      })
  }
});

function descansoLongoDaBase(ficha) {
  ['bastiaoLei', 'maximiza', 'sobrecargas'].forEach(chave => delete ficha[chave]);
  if (ficha.dmgX) delete ficha.dmgX.duplicidade;
}
