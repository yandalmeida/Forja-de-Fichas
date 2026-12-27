/* ================= NOVOS ARQUÉTIPOS: FEITICEIRO =================
   O que os botões de 40-ficha/235 fazem e o que acontece sozinho no começo do turno. */
const cdDaOrigem = ({ contas }) => cdDeMagiaDa(contas, 'feiticeiro');

/* ---- pontos de feitiçaria ---- */
const pontosLivres = ({ ficha, contas }) => {
  const recurso = recursosDaFicha(ficha, contas).find(r => /pontos? de feiti/i.test(r.n));
  return recurso ? { id: recurso.id, sobram: usosQueSobram(ficha, recurso) } : { sobram: 0 };
};
const pedePontos = quantos => situacao => (pontosLivres(situacao).sobram >= quantos ? '' : 'precisa de ' + quantos + ' pontos de feitiçaria.');
const gastaPontos = (situacao, quantos) => gastaMaisUsos(pontosLivres(situacao).id, quantos);

/* ---- Espada ---- */
const LAMINAS_ENCANTADAS = {
  bonus: '+2 no ataque e no dano',
  ácido: '+1d8 de ácido',
  elétrico: '+1d8 elétrico',
  fogo: '+1d8 de fogo',
  frio: '+1d8 de frio',
  trovejante: '+1d8 trovejante',
  critico: 'Crítico com 19–20',
  arremesso: 'Arremesso (6/18 m) e volta à mão',
  vampirica: '+1d6 necrótico, que cura você'
};
function encantaALamina(situacao) {
  const { eu, escolha } = situacao;
  gastaPontos(situacao, 4);
  mudaFicha(ficha => {
    ficha.laminaEnc = escolha;
    ficha.conc = LAMINA_ENCANTADA;
    ficha.concNv = 0;
  });
  pedeCondicoes([eu.id], [], LAMINA_ENCANTADA, {
    ...{ src: eu.id, n: 600, q: 'ini', anc: 'src', conc: 1, mag: LAMINA_ENCANTADA, livre: 1, nt: LAMINAS_ENCANTADAS[escolha] },
    ...(escolha === 'bonus' ? { da: '2', dm: '2' } : {})
  });
}

/* propriedade vampírica: o necrótico sai depois do acerto, e a cura é igual a ele (acertoDosPatronos, 232) */
function laminaVampirica(ficha, eu, alvo) {
  if (laminaEncantadaDe(ficha) !== 'vampirica') return;
  const { total } = rolaExpressao('1d6');
  aplicaDanoDe(eu.id, alvo, total, 'necrótico', LAMINA_ENCANTADA);
  aplicaDanoDe(eu.id, eu.id, total, '', LAMINA_ENCANTADA, true);
}

/* ---- Sangue: o dano é da própria vontade e não passa por resistências ---- */
function sangra(dados, motivo) {
  const rolagem = rolaExpressao(String(dados));
  mudaFicha(ficha => {
    ficha.pv.atual = Math.max(0, (+ficha.pv.atual || 0) - rolagem.total);
  });
  mostraRolagem({ label: motivo, total: '−' + rolagem.total, det: 'PV · ' + esc(rolagem.det), mudo: true });
}
const maiorCirculoComEspacos = contas =>
  Math.max(0, ...(contas.slots || []).map((quantos, i) => (quantos ? i + 1 : 0)), contas.pact ? +contas.pact.lv || 0 : 0);
/* a próxima magia do 1º ao 5º círculo deste turno vale como círculos acima do que foi pago (conjuraMagia, mod/ficha/161) */
function circuloComSangue(conj) {
  const { sangue } = COMBATE;
  const eu = SESSAO && tokenDaFichaAberta();
  const circulo = +conj.lv || 0;
  if (!sangue || conj.deNovo || circulo < 1 || circulo > 5) return conj.lv;
  COMBATE.sangue = null;
  if (eu && idDoTurnoAtual(eu) !== sangue.turno) return conj.lv;
  return Math.max(circulo, Math.min(circulo + sangue.acima, sangue.teto || maiorCirculoComEspacos(conj.contas))); // teto: Energia Divina Interior (239)
}
function explodeOSangue(situacao) {
  const { eu, escolha } = situacao;
  const nome = 'Ataque Vascular';
  const cd = cdDaOrigem(situacao);
  gastaPontos(situacao, +escolha);
  testeDe(situacao, [umInimigoPerto(eu, 18)], 'car', {
    ...{ at: 'con', cd, nome, dano: { expr: '10d6', tipo: '', metade: true, mg: 1 } },
    ef: {
      ...{ src: eu.id, n: 3, q: 'fim', anc: 'alvo', rep: { at: 'con', cd, q: 'fim' } },
      ...{ per: { q: 'fim', e: 2 + (+escolha - 4) / 2 + 'd6', tp: '' }, nt: 'o máximo de PV cai no mesmo tanto do dano; cura para o sangramento' }
    }
  });
}

/* ---- Linhagem Elemental ---- */
const DADIVAS = {
  frio: () => ({ nt: 'nada com o seu deslocamento e respira na água' }),
  elétrico: contas => ({ vv: contas.desl }),
  fogo: () => ({ imu: 'fogo', ret: '1d6', rtp: 'fogo' }),
  ácido: () => ({ ca: 1, nt: 'escava com o seu deslocamento' })
};
const pedeElemento = ({ ficha }) => (ficha.elemLinhagem ? '' : 'escolha o elemento da linhagem primeiro.');

/* ---- Abissal: no começo do turno de quem tem a aura, todos em volta queimam (efeitosNoTurno, mod/mesa/070) ---- */
const AURA_DE_FOGO = 'Aura de Fogo';
function auraDeFogoQueima(token, momento) {
  if (momento !== 'ini' || !comEfeito(token, AURA_DE_FOGO)) return;
  const perto = [...MAPA.toks.values()].filter(outro => outro.id !== token.id && estaDePe(outro) && metrosEntre(token, outro) <= 1.6);
  const { total } = rolaExpressao('2d6');
  perto.forEach(outro => aplicaDanoDe(token.id, outro.id, total, 'fogo', AURA_DE_FOGO, false, true));
}
function tiraMeuEfeito(eu, nome) {
  const meus = efeitosDoToken(eu).filter(efeito => efeito.n === nome);
  tiraEfeito(
    eu.id,
    meus.map(efeito => efeito.id)
  );
}

/* ---- Mutável ---- */
/* Mutação Sobrevivente (18º): 1 PV no começo de cada turno, se ainda estiver de pé */
function mutacaoRecupera(token, momento) {
  const { f: ficha, pv } = infoDoToken(token);
  if (momento !== 'ini' || !ficha || !pv || pv[0] < 1 || pv[0] >= pv[1] || !mutacaoSobrevivente(ficha)) return;
  aplicaDanoDe(token.id, token.id, 1, '', 'Mutação Sobrevivente', true, true);
}
/* depois da Pele Reflexiva: revidar com um espaço de magia */
function perguntaSeReflete(atacante, tipo) {
  const ficha = fichaAberta();
  const alvo = MAPA.toks.get(atacante);
  const espacos = ficha && alvo ? espacosDeMagia({ ficha, contas: calcula(ficha) }) : [];
  if (!espacos.length) return;
  COMBATE.reflexo = { atacante, tipo };
  const botao = ([circulo, nome]) => `<button class="btn" data-a="refleteapele" data-v="${circulo}">${nome} · ${1 + +circulo}d8</button>`;
  abreJanela(
    `<h3>Pele Reflexiva</h3><p class="mute">Gastar um espaço para devolver o dano a ${esc(nomeVisto(alvo))}?</p>` +
      `<div class="row" style="flex-wrap:wrap;gap:8px">${espacos.map(botao).join('')}<button class="btn ghost" data-a="fechamodal">Não</button></div>`
  );
}
Object.assign(act, {
  refleteapele(botao) {
    fechaJanela();
    const { atacante, tipo } = COMBATE.reflexo || {};
    const ficha = fichaAberta();
    const eu = tokenDaFichaAberta();
    const alvo = MAPA.toks.get(atacante);
    COMBATE.reflexo = null;
    if (!ficha || !eu || !alvo) return;
    const contas = calcula(ficha);
    const circulo = +botao.dataset.v;
    gastaEspacoDe(circulo);
    ataqueDoBotao({ eu, contas }, alvo, { nome: 'Pele Reflexiva', atributo: 'car', dano: 1 + circulo + 'd8' + comSinal(contas.m.car), tipo });
  }
});
const AMBIENTES = [
  ['gelado', 'Gelado (resiste a frio)'],
  ['quente', 'Quente (resiste a fogo)'],
  ['outro', 'Outro']
];

Object.assign(PASSOS_DOS_LIVROS, {
  magiaespada: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'),
    escolhas: espacosDeMagia,
    faz({ eu, escolha }) {
      gastaEspacoDe(+escolha);
      gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + 1 });
      const dados = 1 + Math.floor((+escolha - 1) / 2) + 'd6';
      pedeCondicoes([eu.id], [], 'Magia da Espada', {
        ...ateOFimDesteTurno(eu),
        livre: 1,
        dadosMg: dados,
        nt: '+' + dados + ' de energia nos ataques corpo a corpo com arma'
      });
      avisaNaMesa('⚔ Magia da Espada: mais um ataque corpo a corpo, e +' + dados + ' de energia até o fim do turno.');
    }
  },
  estilomist: {
    eco: 'bo',
    mesa: true,
    faz(situacao) {
      const { eu, ficha } = situacao;
      recebeDoLivro(situacao, rolaExpressao('1d10+' + nivelNaClasse(ficha, 'feiticeiro')).total, 'Estilo Místico de Batalha', true);
      pedeCondicoes([eu.id], [], 'Estilo Místico de Batalha', { ...porUmMinuto(eu), livre: 1, nt: 'reação: truque em quem acertar você corpo a corpo' });
    }
  },
  laminaenc: { eco: 'ac', mesa: true, impede: pedePontos(4), escolhas: () => Object.entries(LAMINAS_ENCANTADAS), faz: encantaALamina },
  canalizadev: {
    eco: 're',
    mesa: true,
    faz: () => avisaNaMesa('💥 Canalização Devastadora: conjure agora em quem levou o crítico, do 1º ao 5º círculo; na janela da ação, escolha "Reação".')
  },
  sanguetruque: {
    mesa: true,
    faz({ eu }) {
      sangra(2, 'Magia do Sangue');
      armaConversao(eu, { extra: '1d6', soTruque: true }, 'Magia do Sangue');
    }
  },
  sanguemagia: {
    eco: 'bo',
    mesa: true,
    escolhas: ({ contas }) =>
      Array.from({ length: Math.max(1, Math.min(8, maiorCirculoComEspacos(contas) - 1)) }, (_, i) => [
        String(i + 1),
        '+' + (i + 1) + (i ? ' círculos' : ' círculo') + ' (sofre ' + (i + 1) + 'd6)'
      ]),
    impede: ({ contas }) => (maiorCirculoComEspacos(contas) > 1 ? '' : 'você ainda não tem espaços acima do 1º círculo.'),
    faz({ eu, escolha }) {
      sangra(escolha + 'd6', 'Magia do Sangue');
      COMBATE.sangue = { acima: +escolha, turno: idDoTurnoAtual(eu) };
      avisaNaMesa('🩸 Magia do Sangue: a próxima magia do 1º ao 5º círculo vale ' + escolha + ' acima.');
    }
  },
  energiarev: {
    eco: 'ac',
    impede: situacao => pedePontos(2)(situacao) || (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'),
    escolhas: espacosDeMagia,
    faz(situacao) {
      gastaPontos(situacao, 2);
      gastaEspacoDe(+situacao.escolha);
      curaRolada('Energia Revigorante', () => 1 + +situacao.escolha + 'd6')(situacao);
    }
  },
  fontesangue: {
    eco: 'ac',
    impede: ({ ficha, contas }) => (pontosDeFeiticaria(ficha, contas) ? '' : 'nenhum ponto de feitiçaria gasto.'),
    escolhas({ ficha, contas }) {
      const gastos = +ficha.res[pontosDeFeiticaria(ficha, contas).id];
      return Array.from({ length: Math.min(5, gastos) }, (_, i) => [String(i + 1), 'Sofre ' + (i + 1) + 'd6, recupera ' + (i + 1)]);
    },
    faz({ ficha, contas, escolha }) {
      const { id } = pontosDeFeiticaria(ficha, contas);
      sangra(escolha + 'd6', 'Fonte de Sangue');
      mudaFicha(dados => {
        dados.res[id] = Math.max(0, (+dados.res[id] || 0) - +escolha);
      });
    }
  },
  vascular: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const falta = pedePontos(4)(situacao) || umMarcado(18)(situacao);
      return falta || (/constructo|morto-vivo|mortos-vivos/i.test(tipoDaCriatura(umInimigoPerto(situacao.eu, 18))) ? 'só afeta criaturas vivas.' : '');
    },
    escolhas: situacao =>
      [4, 6, 8, 10]
        .filter(pontos => pontosLivres(situacao).sobram >= pontos)
        .map(pontos => [String(pontos), pontos + ' pontos (sangra ' + (2 + (pontos - 4) / 2) + 'd6)']),
    faz: explodeOSangue
  },
  convertelinhagem: {
    eco: 'bo',
    mesa: true,
    impede: pedeElemento,
    faz: ({ eu, ficha }) => armaConversao(eu, { tipo: ficha.elemLinhagem }, 'Despertar Poder Inerente')
  },
  dadivalinhagem: {
    eco: 'bo',
    mesa: true,
    impede: pedeElemento,
    faz: ({ eu, ficha, contas }) => pedeCondicoes([eu.id], [], 'Dádiva Elemental', { ...porUmMinuto(eu), livre: 1, ...DADIVAS[ficha.elemLinhagem](contas) })
  },
  corpoelem: {
    eco: 'ac',
    impede: situacao => pedeElemento(situacao) || pedePontos(5)(situacao),
    faz(situacao) {
      gastaPontos(situacao, 5);
      const corpo = { frio: 'da Água', elétrico: 'do Ar', fogo: 'do Fogo', ácido: 'da Terra' }[situacao.ficha.elemLinhagem];
      avisaNaMesa('🌪 Corpo Elemental: vira um Elemental ' + corpo + ' por 1 hora. Use os PV, a CA e os ataques dele no bestiário.');
    }
  },
  olharlouco: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const falta = umMarcado(18)(situacao);
      return falta || (condicoesDe(umInimigoPerto(situacao.eu, 18)).includes('cego') ? 'o alvo não vê você.' : '');
    },
    faz(situacao) {
      const { eu } = situacao;
      const cd = cdDaOrigem(situacao);
      const loucura = sorteiaFace(100);
      testeDe(situacao, [umInimigoPerto(eu, 18)], 'car', {
        ...{ at: 'sab', cd, nome: 'Olhar Enlouquecedor' },
        ef: { ...porUmMinuto(eu), livre: 1, rep: { at: 'sab', cd, q: 'fim' }, nt: 'loucura de curta duração: d100 deu ' + loucura + ', o mestre vê na tabela' },
        efOk: { src: eu.id, fere: { e: '4d6', tp: 'psíquico' } }
      });
    }
  },
  reinodistante: {
    eco: 'ac',
    mesa: true,
    escolhas: () => criaturasAte(['Aberração'], 10), // 234
    faz: situacao => poeCriaturaDoLivro(situacao, 'Ser do Reino Distante', { semConc: true })
  },
  aurafogo: {
    mesa: true,
    impede: situacao => (comEfeito(situacao.eu, AURA_DE_FOGO) ? '' : pedePontos(3)(situacao)),
    eco: 'bo',
    faz(situacao) {
      const { eu } = situacao;
      if (comEfeito(eu, AURA_DE_FOGO)) return tiraMeuEfeito(eu, AURA_DE_FOGO);
      gastaPontos(situacao, 3);
      pedeCondicoes([eu.id], [], AURA_DE_FOGO, { ...porUmMinuto(eu), livre: 1, nt: 'no começo do turno dele, 2d6 de fogo em quem estiver a até 1,5 m' });
    }
  },
  passodim: { eco: 'bo', mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 9, 'Passo Dimensional') },
  resistedem: {
    eco: 'bo',
    mesa: true,
    impede: pedePontos(5),
    faz(situacao) {
      gastaPontos(situacao, 5);
      pedeCondicoes([situacao.eu.id], [], 'Resistência Demoníaca', { ...porUmMinuto(situacao.eu), res: FISICO_NAO_MAGICO, vmg: 1 });
    }
  },
  adaptaclima: {
    escolhas: () => AMBIENTES,
    faz({ contas, escolha }) {
      const natural = sorteiaFace(20);
      const total = natural + (+contas.sk.sobr || 0);
      const passou = total >= 10;
      mostraRolagem({ label: 'Adaptação Climática · Sobrevivência', total, nat: natural, det: 'CD 10: ' + (passou ? 'adaptado' : 'não se adaptou') });
      if (passou)
        mudaFicha(ficha => {
          ficha.climaAdaptado = escolha;
        });
    }
  },
  metabolismo: {
    eco: 'bo',
    impede(situacao) {
      const falta = pedePontos(2)(situacao);
      return falta || (+situacao.ficha.pv.atual < situacao.contas.pv / 2 ? '' : 'só com menos da metade dos PV.');
    },
    faz(situacao) {
      gastaPontos(situacao, 2);
      curaRolada('Metabolismo Resistente', ({ contas }) => '2d6' + comSinal(contas.m.con))(situacao);
    }
  }
});

/* exported laminaVampirica, circuloComSangue, auraDeFogoQueima, mutacaoRecupera, perguntaSeReflete */

/* corpo a corpo conta como mágico enquanto houver espaço de magia (rolagem de dano, mod/ficha/900) */
const espadaDoFeiticeiroEhMagica = (ficha, contas, arma) =>
  arma.flag !== 'r' && daOrigem('espada', 1)(ficha) && espacosLivres(ficha, contas).some(espaco => +espaco > 0);
