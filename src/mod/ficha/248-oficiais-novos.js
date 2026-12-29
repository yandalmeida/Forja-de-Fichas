/* ================= LIVROS OFICIAIS NOVOS: o que os botões de 40-ficha/248 fazem ================= */

/* ---- salvaguardas ---- */
const GOLPE_FOCADO = 'Golpe Focado';
const MAU_AGOURO = 'Feras de Mau Agouro';
/* por que o token tem desvantagem contra a magia de src, ou '' (ajusteDaSalvaguarda, mod/mesa/130) */
function magiaDeQuemMarcou(token, src) {
  if (!src || !MAPA.toks.has(src)) return '';
  if (efeitosDoToken(token).some(efeito => efeito.n === GOLPE_FOCADO && efeito.src === src)) return GOLPE_FOCADO;
  const ehFeraDele = ({ dados }) => dados && dados.invMag === MAU_AGOURO && dados.invSrc === src && +dados.hp > 0;
  const perto = opostos(MAPA.toks.get(src), token) && [...MAPA.toks.values()].some(fera => ehFeraDele(fera) && metrosEntre(fera, token) <= 1.6);
  return perto ? MAU_AGOURO : '';
}
/* Golpe Focado (Artes Místicas 11º): junto do Golpe Atordoante, passe ou não (act.atordoante, mod/ficha/902) */
function golpeFocado(ficha, eu, alvo) {
  if (oficial('monge', 'au24_mistico24', 11)(ficha))
    pedeCondicoes([alvo.id], [], GOLPE_FOCADO, { ...ateMeuProximoTurno(eu), livre: 1, nt: 'desvantagem contra as suas magias' });
}
/* Resiliência Compartilhada (Porta-Estandarte 15º): o aliado rola de novo com o Indomável do guerreiro, sem gastar reação
   (ajudasNaSalvaguarda, mod/mesa/130) */
const ALCANCE_DA_RESILIENCIA = 18.01;
const temResiliencia = ficha => !!ficha && !ehCpr(ficha) && oficial('guerreiro', 'fr24_estandarte', 15)(ficha);
function resilienciaCompartilhada(ficha) {
  const indomavel = temResiliencia(ficha) && recursoPorNome(ficha, ['Indomável']);
  const sobram = indomavel ? usosQueSobram(ficha, indomavel) : 0;
  if (sobram <= 0) return [];
  const bonus = nivelNaClasse(ficha, 'guerreiro');
  return [
    { n: 'Resiliência Compartilhada', d: `rola de novo e soma ${bonus} · gasta 1 Indomável (${sobram})`, res: indomavel.id, novo: 1, b: bonus, semReacao: 1 }
  ];
}

/* ---- conjurar ---- */
/* Grimório da Necromancia (Necromante 2024): necromancia com espaço cura o morto-vivo aliado mais ferido a até 18 m (pagaMagia, mod/ficha/161) */
function grimorioCura(ficha, magia, circulo) {
  const eu = SESSAO && tokenDaFichaAberta();
  const doLivro = magiaDoCatalogo(ficha, magia.nome) || {};
  if (!eu || !oficial('mago', 'au24_necromante24', 3)(ficha) || !/^necro/i.test(doLivro.esc || '')) return;
  const falta = token => {
    const { pv } = infoDoToken(token);
    return pv && pv[0] > 0 ? pv[1] - pv[0] : 0;
  };
  const [ferido] = aliadosDoBotao(eu, 18)
    .filter(token => ehMortoVivo(token) && falta(token) > 0)
    .sort((a, b) => falta(b) - falta(a));
  if (ferido) aplicaDanoDe(eu.id, ferido.id, +circulo + nivelNaClasse(ficha, 'mago'), '', 'Grimório da Necromancia', true);
}

/* ---- descansos ---- */
/* os dois descansos (descansoDosOficiais, mod/ficha/215) */
function descansoDosNovosOficiais(ficha) {
  perdeMagiaGuardada(ficha); // 259
  descansoDosPoderesPequenos(ficha); // 258
  devolveUmUso(ficha, oficial('ladino', 'fr24_tres', 17), 'Sede de Sangue');
  if (oficial('bruxo', 'au24_vestigio', 6)(ficha)) enchePoderDivino(ficha);
}
function devolveUmUso(ficha, vale, nome) {
  const recurso = vale(ficha) && recursoPorNome(ficha, [nome]);
  if (recurso) ficha.res = { ...(ficha.res || {}), [recurso.id]: Math.max(0, (+(ficha.res || {})[recurso.id] || 0) - 1) };
}
const enchePoderDivino = ficha => {
  const recurso = recursosDaFicha(ficha, calcula(ficha)).find(({ n }) => /^Poder Divino/.test(n));
  if (recurso) ficha.res = { ...(ficha.res || {}), [recurso.id]: 0 };
};
/* Astúcia Mágica (aoUsarRecursoDosLivros, mod/ficha/208) */
function astuciaDoVestigio(ficha) {
  if (oficial('bruxo', 'au24_vestigio', 6)(ficha)) mudaFicha(enchePoderDivino);
}
/* só no descanso longo (descansoDosOutrosOficiais, mod/ficha/247) */
function descansoLongoDoFantasma(ficha) {
  if (ehFantasma24(ficha)) ficha.amuletos = Math.max(2, +ficha.amuletos || 0);
}

/* ---- Reanimador ---- */
/* muda a ficha de monstro do companheiro (criaReanimado, mod/ficha/215) */
function modificaReanimado(ficha, contas, monstro) {
  const tem = id => modificacoesDoReanimado(ficha).includes(id);
  const [golpe, explosao] = monstro.ac;
  if (tem('ferocidade')) golpe.dano = golpe.dano.replace('1d4', '1d6');
  if (tem('inchado')) {
    monstro.tam = 'Grande';
    golpe.t += ' Empurra até 3 m quem for Grande ou menor.';
    explosao.dano += comSinal(contas.m.int);
  }
  if (tem('esqueletico')) {
    monstro.desl = '13,5 m, Escalada 13,5 m';
    monstro.tr.push({
      n: 'Esquelético',
      t: 'Quem você escolher e começar o turno a até 3 m faz SAB CD ' + cdDaClasse(contas, 'int') + ' ou fica amedrontado até o próximo turno.'
    });
  }
  if (tem('umido')) {
    monstro.desl += ', Natação ' + monstro.desl.match(/^[\d,]+ m/)[0];
    monstro.tr.push({ n: 'Úmido', t: 'Quem o acerta a até 3 m sofre ' + Math.max(1, contas.m.int) + ' de ácido.' });
  }
  return monstro;
}
/* Úmido revida sozinho: é um efeito no token */
function depoisDeReanimar(eu, ficha, contas) {
  const companheiro = criaturaMinha('reanDe');
  if (companheiro) auraDoEsqueletico(companheiro, contas); // 265
  if (companheiro && modificacoesDoReanimado(ficha).includes('umido'))
    pedeCondicoes([companheiro.id], [], 'Úmido', { ...ATE_O_DESCANSO(eu), ret: String(Math.max(1, contas.m.int)), rtp: 'ácido' });
}

/* ---- enxame do Círculo das Pragas ---- */
const ENXAMES_DANINHOS = ['srd_swarm_of_bats', 'srd_swarm_of_piranhas', 'srd_swarm_of_rats'];
async function chamaEnxameDaninho({ ficha, contas, escolha }) {
  const nivel = nivelNaClasse(ficha, 'druida');
  const enxame = clone(SRDMON.find(({ id }) => id === escolha));
  enxame.tr.push({ n: 'Companheiro Daninho', t: 'A área a até 1,5 m dele é terreno difícil para os seus inimigos.' });
  if (nivel >= 6) {
    enxame.pv += 3 * nivel;
    enxame.ca += Math.max(0, contas.m.sab);
  }
  await criaturaNoMapa(ficha, enxame, 'enxDe', '#5b5b3a');
  const token = criaturaMinha('enxDe');
  if (token) poeAuraNaCriatura(token, 1.5, 'Companheiro Daninho', { dif: 1 }); // 265
}

/* ---- escolhas ---- */
const comMunicao = arma => (arma.props || []).some(propriedade => /muni/i.test(tiraAcentos(propriedade)));
const armasDeMunicao = ({ ficha }) => armasPara(ficha, comMunicao);
const PEDRAS_24 = ficha => [
  ['escuro', 'Visão no escuro de 18 m (ou +18 m)'],
  ['desl', '+3 m de deslocamento'],
  ...TIPOS_DA_PEDRA24.map(tipo => [tipo, 'Resistência a ' + tipo]),
  ...(nivelNaClasse(ficha, 'mago') >= 10
    ? [
        ['forca', 'Vantagem em salvaguardas de FOR e carga de um tamanho maior'],
        ['sismico', 'Sentido sísmico de 9 m']
      ]
    : [])
];
const MUNICAO_MAGICA = {
  escurecer: ['Escurecer', 'sombra de 4,5 m por 1 minuto; apaga chamas comuns e tira 5 da Percepção de quem está dentro'],
  destrancar: ['Destrancar', 'abre o que está trancado ou emperrado a até 4,5 m, com um estalo ouvido a 90 m'],
  vinha: ['Vinha', 'uma vinha escalável de 36 m por 10 minutos']
};
const minhaInvocada = eu => tokensMarcados().find(token => (token.dados || {}).invSrc === eu.id && token.dados.mon && podeMexerNoToken(token));
const semVestigio = () => (criaturaMinha('vestDe') ? '' : 'chame o vestígio primeiro.');
const teleportaQuem = (quem, metros, nome) =>
  podeMexerNoToken(quem)
    ? comecaTeleporte(quem, metros, nome)
    : avisaNaMesa('🌀 ' + nome + ': ' + esc(nomeVisto(quem)) + ' pode se teletransportar até ' + metros + ' m.');

Object.assign(PASSOS_DOS_LIVROS, {
  luarbencao: {
    mesa: true,
    faz({ eu }) {
      mudaFicha(ficha => {
        ficha.conc = 'Raio Lunar';
      });
      pedeCondicoes([eu.id], [], 'Bênção do Luar', { ...porUmMinuto(eu), conc: 1, mag: 'Raio Lunar', livre: 1, nt: 'você brilha' });
    }
  },
  luarcura: {
    mesa: true,
    impede: ({ eu }) => (efeitosDoToken(eu).some(efeito => efeito.n === 'Bênção do Luar') ? '' : 'use a Bênção do Luar primeiro.'),
    faz: ({ eu }) => aplicaDanoDe(eu.id, aliadoOuEu(eu, 18).id, rolaExpressao('2d4').total, '', 'Bênção do Luar', true)
  },
  mentelivre: {
    escolhas: ({ ficha }) => ATRIBUTOS.filter(atributo => !(ficha.saves || {})[atributo]).map(atributo => [atributo, NOME_DO_ATRIBUTO[atributo]]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.menteLivre = escolha;
      })
  },
  absorvemagia: {
    faz() {
      const { total } = rolaExpressao('1d4');
      mudaFicha(ficha => {
        const pontos = feiticariaDe(ficha);
        if (pontos) ficha.res = { ...(ficha.res || {}), [pontos.id]: Math.max(0, (+(ficha.res || {})[pontos.id] || 0) - total) };
      });
      mostraRolagem({ label: 'Absorver Magias', total: '+' + total, det: 'pontos de feitiçaria' });
    }
  },
  /* Patrono Vestígio */
  recupvest: {
    eco: 're',
    mesa: true,
    impede: ({ ficha, contas }) => (contas.pact && contas.pact.q > (+ficha.pactUsed || 0) ? '' : 'sem espaços de pacto.'),
    faz(situacao) {
      const { eu, ficha } = situacao;
      mudaFicha(dados => {
        dados.pactUsed = (+dados.pactUsed || 0) + 1;
      });
      const meu = [...MAPA.toks.values()].find(token => (token.dados || {}).vestDe === eu.id);
      if (!meu) return PASSOS_DOS_LIVROS.vestigio.faz({ ...situacao, escolha: ficha.vestigio || 'celestial' });
      salvaDadosDoToken(meu, { hp: meu.dados.max, cond: [] });
      comecaTeleporte(meu, 9, 'Recuperação do Vestígio');
    }
  },
  semelhavida: {
    eco: 'ac',
    mesa: true,
    impede: semVestigio,
    faz({ eu, ficha, contas }) {
      const vestigio = criaturaMinha('vestDe');
      const chave = { celestial: 'invocar celestial', corruptor: 'invocar corruptor', mortovivo: 'invocar morto-vivo' }[ficha.vestigio || 'celestial'];
      const circulo = Math.floor(nivelNaClasse(ficha, 'bruxo') / 2);
      const [forma] = Object.keys(MAGIAS_DE_INVOCAR[chave].formas);
      const { atk, dc } = (contas.casters || []).find(({ c }) => c === 'bruxo') || { atk: contas.pb + contas.m.car, dc: cdDeMagiaDa(contas, 'bruxo') };
      const espirito = window.monstroInvocado(chave, forma, circulo, { atk, dc, md: contas.m.car });
      salvaDadosDoToken(vestigio, {
        mon: { ...espirito, nome: vestigio.dados.mon.nome },
        ca: Math.max(espirito.ca, +vestigio.dados.ca || 0),
        temp: espirito.pv
      });
      pedeCondicoes([vestigio.id], [], 'Semelhança de Vida', { ...porUmaHora(eu), livre: 1, nt: 'acaba quando os PV temporários acabarem' });
    }
  },
  recdissipa: {
    mesa: true,
    impede: () => (tokensMarcados().length ? '' : 'marque (🎯) a criatura.'),
    faz: ({ ficha, contas }) => dissiparMagia(ficha, contas, { nome: 'Dissipar Magia' }, 3, contas.pb + contas.m.sab)
  },
  /* Arqueiro Arcano de 2024 */
  tirocurvo: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(180),
    escolhas: armasDeMunicao,
    faz: situacao => golpeComArma(situacao, 'Tiro Curvo', { comOportunidades: true })
  },
  tiromagistral: {
    eco: 're',
    mesa: true,
    impede: umMarcado(180),
    escolhas: armasDeMunicao,
    faz(situacao) {
      avisaNaMesa('🏹 Tiro Magistral: ande até metade do deslocamento sem provocar ataques de oportunidade.');
      golpeComArma(situacao, 'Tiro Magistral');
    }
  },
  municaomag: {
    eco: 'ac',
    escolhas: () => Object.entries(MUNICAO_MAGICA).map(([id, [nome]]) => [id, nome]),
    faz({ eu, escolha }) {
      avisaNaMesa('🏹 Munição Mágica, ' + MUNICAO_MAGICA[escolha].join(': ') + '.');
      if (!eu || escolha !== 'escurecer') return;
      const area = { f: 'circ', m: 4.5, lab: 'Sombra de 4,5 m de raio', quem: eu.id };
      poeZonaDoBotao('Munição Mágica: Escurecer', area, eu, null, { tr: [], skm: { perc: -5 } }); // 10 rodadas (221)
    }
  },
  telindomavel: { mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 18, 'Teleporte Indomável') },
  /* magos */
  dividinvoca: {
    mesa: true,
    impede: ({ eu }) => (minhaInvocada(eu) ? '' : 'marque (🎯) o espírito que você acabou de invocar.'),
    async faz({ eu, ficha }) {
      const espirito = minhaInvocada(eu);
      const { invDe, invMag, invSrc, invFica, mon } = espirito.dados;
      const metade = Math.max(1, Math.floor((+espirito.dados.max || mon.pv) / 2));
      const menor = { ...mon, pv: metade };
      await salvaDadosDoToken(espirito, { hp: Math.min(+espirito.dados.hp, metade), max: metade, mon: menor });
      poeVariasCriaturas(eu, menor, 1, ' 2 de ' + (ficha.nome || '?'), { invDe, invMag, invSrc, ts: Date.now(), ...(invFica ? { invFica } : {}) });
    }
  },
  apagamemoria24: {
    ...PASSOS_DOS_LIVROS.apagamemoria,
    faz: situacao =>
      PASSOS_DOS_LIVROS.apagamemoria.faz({ ...situacao, contas: { ...situacao.contas, m: { ...situacao.contas.m, car: situacao.contas.m.int } } })
  },
  pedra24: {
    escolhas: ({ ficha }) => PEDRAS_24(ficha).filter(([beneficio]) => !pedra24De(ficha).includes(beneficio)),
    faz({ eu, ficha, escolha }) {
      const quantos = nivelNaClasse(ficha, 'mago') >= 10 ? 2 : 1;
      const beneficios = [...pedra24De(ficha), escolha].slice(-quantos);
      mudaFicha(dados => {
        dados.pedra24 = beneficios;
      });
      if (!eu) return;
      const nome = 'Pedra do Transmutador';
      tiraEfeitoPeloNome(eu, nome);
      const visao = beneficios.includes('escuro') ? { dve: 18 + (visaoNoEscuroDaFicha(ficha) || 0) } : {};
      const sentido = beneficios.includes('sismico') ? 'sentido sísmico de 9 m' : '';
      if (visao.dve || sentido) pedeCondicoes([eu.id], [], nome, { ...ATE_O_DESCANSO(eu), ...visao, livre: 1, nt: sentido });
    }
  },
  /* Ravenloft */
  tocamorte24: {
    mesa: true,
    impede: ({ eu }) => (iniciativaLigada() && situacaoUsou(eu, 'tocamorte24') ? 'só uma vez por turno.' : ''),
    faz({ eu, ficha }) {
      situacaoMarca(eu, 'tocamorte24');
      armaConversao(eu, { tipo: 'necrótico', maisUmDado: !!(ficha.dmgX || {}).pavor }, 'Tocado pela Morte');
    }
  },
  mauagouro: {
    eco: 'bo',
    mesa: true,
    impede({ ficha, contas }) {
      const pontos = feiticariaDe(ficha, contas);
      return pontos && usosQueSobram(ficha, pontos) >= 3 ? '' : 'precisa de 3 pontos de feitiçaria.';
    },
    escolhas: () => [
      ['semconc', 'Sem concentração: 1 minuto'],
      ['conc', 'Com concentração: até 1 hora']
    ],
    faz({ ficha, contas, escolha }) {
      const pontos = feiticariaDe(ficha, contas);
      mudaFicha(dados => {
        dados.res = { ...(dados.res || {}), [pontos.id]: (+(dados.res || {})[pontos.id] || 0) + 3 };
        if (escolha === 'conc') dados.conc = MAU_AGOURO;
      });
      COMBATE.feraLivre = escolha === 'semconc' ? MAU_AGOURO : '';
      criaInvocacao(ficha, 2, 'invocar fera', null, MAU_AGOURO);
    }
  },
  guardaamuleto24: {
    ...PASSOS_DOS_LIVROS.guardaamuleto,
    impede: ({ ficha }) => ((+ficha.amuletos || 0) < maximoDeAmuletos(ficha) ? '' : 'você já tem o máximo de amuletos.')
  },
  quebraamuleto24: {
    escolhas: () => [
      ['lamento', 'Lamentos do Túmulo sem gastar uso'],
      ['pergunta', 'Conjurar Augúrio (ação)']
    ],
    eco: PASSOS_DOS_LIVROS.quebraamuleto.eco,
    faz(situacao) {
      if (situacao.escolha === 'lamento') return PASSOS_DOS_LIVROS.quebraamuleto.faz(situacao);
      mudaFicha(ficha => {
        ficha.amuletos = Math.max(0, (+ficha.amuletos || 0) - 1);
      });
      mostraAviso('💀 Amuleto quebrado: você conjura Augúrio, sem gastar espaço.');
    }
  },
  raizesestr: {
    mesa: true,
    impede: situacao => (efeitosDoToken(situacao.eu).some(efeito => efeito.n === 'Ira Selvagem') ? umMarcado(36)(situacao) : 'só com a Ira Selvagem ligada.'),
    escolhas: () => [
      ['drenar', 'Drenar: desvantagem no próximo ataque'],
      ['lentidao', 'Lentidão: 3 m a menos']
    ],
    faz({ eu, escolha }) {
      const efeito = escolha === 'drenar' ? { aa: -1, uma: 1 } : { vp: -3 };
      pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Raízes Estranguladoras', { ...ateMeuProximoTurno(eu), ...efeito });
    }
  },
  modrean: {
    escolhas({ ficha }) {
      const nivel = nivelNaClasse(ficha, 'artifice');
      return Object.entries(MODIFICACOES_DO_REANIMADO)
        .filter(([, [, doNivel]]) => nivel >= doNivel)
        .map(([id, [nome]]) => [id, (modificacoesDoReanimado(ficha).includes(id) ? 'Tirar ' : '') + nome]);
    },
    faz: ({ ficha, escolha }) => {
      const atuais = modificacoesDoReanimado(ficha);
      mudaFicha(dados => {
        dados.modsRean = atuais.includes(escolha) ? atuais.filter(id => id !== escolha) : modificacoesDoReanimado({ ...ficha, modsRean: [...atuais, escolha] });
      });
    }
  },
  conduitearc: {
    mesa: true,
    impede(situacao) {
      const companheiro = criaturaMinha('reanDe');
      if (!companheiro || metrosEntre(situacao.eu, companheiro) > 36.1) return 'o companheiro precisa estar a até 36 m.';
      if (iniciativaLigada() && situacaoUsou(situacao.eu, 'conduitearc')) return 'só uma vez por turno.';
      return umMarcado(90)(situacao);
    },
    escolhas: () => TIPOS_DE_DANO.filter(tipo => !DANOS_FISICOS.includes(tipo)).map(tipo => [tipo, tipo]),
    faz(situacao) {
      situacaoMarca(situacao.eu, 'conduitearc');
      aplicaDanoDe(situacao.eu.id, umInimigoPerto(situacao.eu, 90).id, Math.max(1, situacao.contas.m.int), situacao.escolha, 'Conduíte Arcano');
    }
  },
  transfvida: {
    eco: 're',
    mesa: true,
    impede: () => (criaturaMinha('reanDe') ? '' : 'crie o companheiro primeiro.'),
    faz(situacao) {
      const { eu } = situacao;
      const companheiro = criaturaMinha('reanDe');
      const explosao = companheiro.dados.mon.ac.find(({ n }) => n === 'Explosão');
      const perto = vizinhosDe(companheiro, eu, 3);
      aplicaDanoDe(eu.id, eu.id, +companheiro.dados.hp, '', 'Transferência de Vida', true);
      salvaDadosDoToken(companheiro, { hp: 0 });
      if (perto.length)
        testeDe(situacao, perto, 'int', { at: 'des', nome: 'Explosão', dano: { expr: explosao.dano, tipo: 'necrótico', metade: true, ig: 'necrótico' } });
    }
  },
  /* Cartógrafo */
  movengenhoso: { mesa: true, faz: ({ eu }) => teleportaQuem(aliadoOuEu(eu, 9), 9, 'Movimento Engenhoso') },
  portoseguro: {
    mesa: true,
    faz({ eu, ficha }) {
      const quem = aliadoOuEu(eu, 9999);
      const alvo = 2 * nivelNaClasse(ficha, 'artifice');
      const [atual] = infoDoToken(quem).pv || [0];
      if (atual < alvo) aplicaDanoDe(eu.id, quem.id, alvo - Math.max(0, atual), '', 'Porto Seguro', true);
      avisaNaMesa(
        '🗺 Porto Seguro: ' +
          esc(nomeVisto(quem)) +
          ' aparece a até 1,5 m de ' +
          esc(quem.id === eu.id ? 'outro portador' : nomeVisto(eu)) +
          ', e o mapa dele some.'
      );
      if (podeMexerNoToken(quem)) comecaTeleporte(quem, 9999, 'Porto Seguro');
    }
  },
  /* Círculo das Pragas */
  chamaenxame24: {
    eco: 'ac',
    mesa: true,
    escolhas: () => ENXAMES_DANINHOS.map(id => [id, SRDMON.find(monstro => monstro.id === id).nome]),
    faz: chamaEnxameDaninho
  },
  mordeenxame: {
    mesa: true,
    impede: situacao => (criaturaMinha('enxDe') ? umMarcado(36)(situacao) : 'chame o enxame primeiro.'),
    escolhas: ({ ficha }) => [['perfurante', 'Perfurante'], ...(nivelNaClasse(ficha, 'druida') >= 6 ? [['necrótico', 'Necrótico']] : [])],
    faz(situacao) {
      const { eu, ficha, escolha } = situacao;
      const alvo = umInimigoPerto(eu, 36);
      fereUm(situacao, '1d10', escolha, 'Enxame daninho');
      if (nivelNaClasse(ficha, 'druida') >= 14) testeDe(situacao, [alvo], 'sab', { at: 'for', nome: 'Domínio Daninho', cond: ['caido'], ef: { src: eu.id } });
    }
  }
});

/* exported magiaDeQuemMarcou, golpeFocado, temResiliencia, resilienciaCompartilhada, ALCANCE_DA_RESILIENCIA, grimorioCura, descansoDosNovosOficiais, astuciaDoVestigio, descansoLongoDoFantasma, modificaReanimado, depoisDeReanimar */
