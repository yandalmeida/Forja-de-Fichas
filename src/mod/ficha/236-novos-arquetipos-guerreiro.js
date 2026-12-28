/* ================= NOVOS ARQUÉTIPOS: GUERREIRO =================
   O que os botões de 40-ficha/236 fazem e o que vem com o acerto. */

/* ---- um ataque inteiro com uma arma da ficha e uma rolagem só para este alvo: para os botões que atacam cada inimigo em volta.
   Para um alvo só, golpeComArma (mod/ficha/221). semLonge: a distância longa não atrapalha. Devolve se acertou ---- */
/* ---- Mestre das Correntes: as armas entram sozinhas na lista (armasDosLivros, 40-ficha/208) ---- */
const CORRENTES = /^(chicote|corrente|corda com gancho|mangual)/i;
const ehArmaDeCorrente = arma => CORRENTES.test(armaBase(arma) || arma.nome || '');
function golpeDeArma({ eu, ficha, contas }, alvo, arma, nome, { semLonge = false } = {}) {
  const conta = contaDoAtaque(ficha, arma, contas);
  const situacao = vantagemNoAtaque(eu, alvo, null, alcanceDoGolpe(ficha, arma));
  if (semLonge) situacao.d = situacao.d.filter(motivo => motivo !== 'longo alcance');
  const modo = juntaVantagem(situacao);
  const dados = modo ? [sorteiaFace(20), sorteiaFace(20)] : [sorteiaFace(20)];
  const natural = modo > 0 ? Math.max(...dados) : Math.min(...dados);
  const extras = rolaDadosExtras([...(situacao.dd || []), ...(situacao.db || [])]);
  const total = natural + conta.hit + (situacao.pen || 0) + extras.v;
  const { ca } = infoDoToken(alvo);
  const critico = natural >= conta.crit;
  const acertou = critico || (natural !== 1 && (ca == null || total >= ca + (situacao.cob || 0)));
  const rolagem = acertou ? rolaExpressao(conta.rola, critico) : null;
  const resultado = rolagem ? ' sofre ' + rolagem.total + ' (' + rolagem.det + ')' : ': errou';
  mostraRolagem({
    label: nome + ' · ' + arma.nome,
    total,
    nat: natural,
    det: esc('d20 ' + natural + (modo > 0 ? ' com vantagem' : modo < 0 ? ' com desvantagem' : '') + ' · ' + nomeVisto(alvo) + resultado)
  });
  if (rolagem) aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolagem.total), arma.tipo || '', nome);
  return acertou;
}
/* as armas em uso que servem para o botão, como escolhas [[posição, nome]] */
const armasPara = (ficha, serve) =>
  (ficha.armas || [])
    .map((arma, indice) => [arma, indice])
    .filter(([arma]) => arma.ativa !== false && serve(arma))
    .map(([arma, indice]) => [String(indice), arma.nome]);
const comArmas =
  serve =>
  ({ ficha }) =>
    armasPara(ficha, serve);
const pedeArma =
  (serve, qual) =>
  ({ ficha }) =>
    armasPara(ficha, serve).length ? '' : 'precisa de ' + qual + ' em uso na ficha.';
const armaEscolhida = ({ ficha, escolha }) => ficha.armas[+escolha];
const naoAtira = arma => arma.flag !== 'r';

/* ação gasta num ataque só: a economia deixa atacar uma vez, e o efeito vale para esse ataque */
function umAtaqueEspecial(eu, nome, extras = {}) {
  gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + 1 });
  pedeCondicoes([eu.id], [], nome, { ...ateOFimDesteTurno(eu), aa: 1, uma: 1, ...extras });
}

/* ---- Atirador ---- */
const cdDoTiro = contas => cdDaClasse(contas, 'des');
/* depois do dano de um ataque (depoisDoDanoDosLivros, mod/ficha/208) */
function acertoDosGuerreiros(pendente, ficha, eu) {
  const [alvo] = pendente.alvos || [];
  const ataque = (pendente.atq || {})[alvo];
  if (!ataque || ataque.c !== false || !MAPA.toks.has(alvo) || !doGuerreiro('atirador', 10)(ficha)) return;
  const cd = cdDoTiro(calcula(ficha));
  const pede = pedido => setTimeout(() => pedeSalvaguarda({ alvos: [alvo], at: 'con', cd, src: eu.id, cond: [], ...pedido }), 600);
  if (/Tiro Certeiro/.test(pendente.rotulo || pendente.label || ''))
    pede({ nome: 'Tiro Certeiro', ef: { ...porUmMinuto(eu), aa: -1, tkn: 'for des', nt: 'debilitado', rep: { at: 'con', cd, q: 'fim' } } });
  const pv = (COMBATE.pvNoAcerto || {})[alvo];
  const limite = pendente.crit ? 40 : 20;
  if (doGuerreiro('atirador', 18)(ficha) && pv > 0 && pv <= limite) pede({ nome: 'Um Tiro, uma Morte', ef: { src: eu.id, zera: 1, livre: 1 } });
}

/* ---- Cavaleiro ---- */
const estaMontado = ({ eu }) => (montariaDe(eu) ? '' : 'você precisa estar montado, na mesa.');
const semVoo = criatura => !/voo/i.test(criatura.desl || '');
function ferasDaMontaria({ ficha }) {
  const nivel = nivelDeGuerreiro(ficha);
  const daLista = ([id]) => SRDMON.find(criatura => criatura.id === id);
  const serve = escolha => {
    const criatura = daLista(escolha);
    return DO_MENOR_AO_MAIOR.indexOf(criatura.tam) >= 2 && (semVoo(criatura) ? ndEmNumero(criatura.nd) <= 0.5 || nivel >= 12 : nivel >= 12);
  };
  const feras = criaturasAte(['Besta'], nivel >= 12 ? 1 : 0.5).filter(serve);
  const primeiro = id => (id === 'srd_warhorse' ? 2 : id === 'srd_pony' ? 1 : 0);
  return feras.sort((a, b) => primeiro(b[0]) - primeiro(a[0]));
}
function adotaMontaria({ escolha }) {
  const { tipo, id: idDoLivro, updatedAt, deleted, ...fera } = clone(SRDMON.find(({ id }) => id === escolha));
  const id = 'mx_' + uid();
  mudaFicha(ficha => {
    const estabulo = (ficha.estabulo = ficha.estabulo || {});
    Object.keys(estabulo).forEach(antiga => {
      if (!estabulo[antiga].fiel) return;
      delete estabulo[antiga];
      (ficha.itens || []).forEach(item => item.mont === antiga && delete item.mont); // o que ela levava volta para o personagem
    });
    estabulo[id] = { extra: true, fiel: 1, fonte: 'livro:' + idDoLivro, mon: fera, nome: fera.nome };
  });
  mostraAviso('♞ ' + fera.nome + ' é a sua Montaria Fiel. Está em Montarias, na aba Combate.');
}
const ORDENS = [
  ['atacar', 'Atacar'],
  ['disparar', 'Disparada'],
  ['desengajar', 'Desengajar']
];
function comandaMontaria({ eu, escolha }) {
  const montaria = montariaDe(eu);
  const nome = esc(nomeVisto(montaria));
  if (escolha === 'atacar') return avisaNaMesa('♞ ' + nome + ' ataca agora: marque o alvo e use o ataque na ficha dela.');
  // quem anda no mapa é o par: a disparada e o desengajar valem para os dois tokens
  [eu, montaria].forEach(token => gravaEconomia(token, escolha === 'disparar' ? { dx: (+economiaDe(token).dx || 0) + 1 } : { des: 1 }));
  avisaNaMesa('♞ ' + nome + (escolha === 'disparar' ? ' dispara: mais um deslocamento inteiro.' : ' se desengaja: o movimento não provoca ataques.'));
}
function atropela({ eu, contas }) {
  const montaria = montariaDe(eu);
  const ficha = window.fichaDoMonstro(montaria);
  const forca = ficha ? modificadorDoMonstro(ficha, 'for') : 0;
  const metros = +(montaria.dados || {}).desl || parseFloat(String((ficha || {}).desl || '').replace(',', '.')) || 18;
  comecaArea({
    ...{ f: 'linha', m: metros, w: 1.5 * Math.max(1, +montaria.tam || 1), lab: 'O caminho da montaria, ' + metros + ' m em linha reta', nome: 'Atropelar' },
    ...{ sv: 'des', cd: 8 + contas.pb + forca, dano: { expr: '2d6' + comSinal(forca), tipo: 'concussão', metade: true } },
    ...{ cond: ['caido'], ef: null, z: null, inst: true }
  });
}

/* ---- Defensor ---- */
const PROVOCADO = 'Provocar';
const escudoDaFicha = ficha => {
  const peca = (ficha.defesa || []).find(defesa => defesa.id === ficha.defEsc);
  return peca ? escTotal(peca) : 2;
};
const provocadoPorMim = (eu, alvo) => efeitosDoToken(alvo).find(efeito => efeito.n === PROVOCADO && efeito.src === eu.id);
function provoca(situacao) {
  const { eu, contas } = situacao;
  const alvo = umInimigoPerto(eu, 9);
  const ef = { ...ateMeuProximoTurno(eu, true), due: 1, livre: 1, nt: 'avança contra quem provocou e não ataca os aliados dele' };
  if (provocadoPorMim(eu, alvo)) return pedeCondicoes([alvo.id], [], PROVOCADO, ef);
  pedeSalvaguarda({
    ...{ alvos: [alvo.id], at: 'sab', cd: cdDaClasse(contas, 'car'), nome: PROVOCADO, cond: [], src: eu.id, ef },
    efOk: { src: eu.id, n: 14400, q: 'ini', anc: 'src', livre: 1, nt: 'imune por 24 horas' }
  });
}
const efeitosQueRepetem = ({ eu }) =>
  efeitosDoToken(eu)
    .filter(efeito => efeito.rep)
    .map(efeito => [efeito.id, efeito.n]);

/* vantagem em salvaguardas (vantagemDosLivrosNaSalvaguarda, mod/ficha/208) */
function vantagemDosGuerreiros(token, ficha, atributo, condicoes) {
  if (!ficha) return '';
  if (['for', 'des'].includes(atributo) && comEfeito(token, 'Postura Defensiva')) return 'Postura Defensiva';
  if (condicoes.includes('amedrontado') && meditaCom(ficha, 'espirito')) return 'Força de Espírito';
  return condicoes.includes('enfeiticado') && meditaCom(ficha, 'mente') ? 'Mente Intocável' : '';
}

/* ---- Kensai ---- */
const MEDITACOES = {
  espirito: 'Força de Espírito: vantagem contra medo',
  intuicao: 'Intuição Extraordinária: vantagem na iniciativa',
  mente: 'Mente Intocável: vantagem contra enfeitiçado',
  materia: 'Percepção da Matéria: percepção às cegas de 3 m',
  protecao: 'Proteção Sobrenatural: reação de +3 na CA',
  sexto: 'Sexto Sentido: revida na rodada de surpresa',
  uno: 'Uno com a Espada: +1d8 no primeiro acerto'
};
const PERCEPCAO_DA_MATERIA = 'Percepção da Matéria';
function medita({ eu, ficha, recurso, escolha }) {
  // a primeira escolha de uma meditação apaga a anterior; no 18º, a segunda soma
  const primeira = +(ficha.res || {})[recurso.id] <= 1;
  const escolhidas = [...new Set([...(primeira ? [] : ficha.meditacao || []), escolha])];
  mudaFicha(dados => {
    dados.meditacao = escolhidas;
  });
  if (!eu) return;
  if (escolhidas.includes('materia')) pedeCondicoes([eu.id], [], PERCEPCAO_DA_MATERIA, { src: eu.id, vi: 3, livre: 1 });
  else tiraEfeitoPeloNome(eu, PERCEPCAO_DA_MATERIA);
}
const minhaIniciativa = eu => {
  const entrada = entradasDaIniciativa().find(e => entradaTemToken(e, eu));
  return entrada ? Math.max(0, +entrada.dados.v || 0) : 0;
};
const danoDoIaijutsu = eu => minhaIniciativa(eu) + '+1d20c';
function podeIaijutsu({ eu, ficha }) {
  const [alvo] = tokensMarcados().filter(token => token.id !== eu.id);
  if (!armasPara(ficha, ehArmaDoIaijutsu).length) return 'precisa de adaga, cimitarra, espada curta, espada longa ou rapieira.';
  if (!iniciativaLigada() || !rodada1()) return 'só na primeira rodada do combate.';
  if (!alvo || !aindaNaoTeveAVez(alvo)) return 'marque (🎯) um inimigo que ainda não agiu.';
  return situacaoUsou(eu, 'iaijutsu') ? 'você já sacou a arma neste combate.' : '';
}
function podeAntecipar(situacao) {
  const { eu, ficha } = situacao;
  const alvo = umInimigoPerto(eu, 1.5);
  if (!armasPara(ficha, ehArmaDoIaijutsu).length) return 'precisa de adaga, cimitarra, espada curta, espada longa ou rapieira.';
  if (!alvo) return 'marque (🎯) o inimigo que chegou a 1,5 m.';
  return minhaIniciativa(alvo) < minhaIniciativa(eu) ? '' : 'a iniciativa dele não é menor que a sua.';
}

/* ---- Mestre das Correntes ---- */
const PRESO_NA_CORRENTE = 'Preso na corrente';
const presoEmMim = (eu, alvo) => !!alvo && efeitosDoToken(alvo).some(efeito => efeito.n === PRESO_NA_CORRENTE && efeito.src === eu.id);
const alcanceDaCorrente = ficha => (doGuerreiro('correntes', 15)(ficha) ? 4.5 : 3);
function prendeNaCorrente({ eu, ficha }) {
  const alvo = umInimigoPerto(eu, alcanceDaCorrente(ficha));
  const cd = window.cdDaDisputa(eu);
  const preso = { src: eu.id, livre: 1, esc: cd };
  if (regraDe(eu) !== '2014')
    return pedeSalvaguarda({ alvos: [alvo.id], at: window.disputaAt(alvo), cd, nome: PRESO_NA_CORRENTE, cond: ['agarrado'], ef: preso, src: eu.id });
  const [minha, outra] = [window.rolaDisputa(eu, 'atle'), window.rolaDisputa(eu, 'atle')];
  const disputa = doGuerreiro('correntes', 10)(ficha) && outra.t > minha.t ? outra : minha; // Maestria da Corrente: vantagem
  const dele = window.rolaDisputa(alvo, window.disputaMelhor(alvo));
  const conseguiu = disputa.t > dele.t;
  const conta = 'Atletismo ' + disputa.tx + ' contra ' + dele.tx + ': ' + (conseguiu ? 'agarrou' : 'não agarrou');
  mostraRolagem({ label: 'Agarrar com a corrente', total: disputa.t, det: esc(conta) });
  if (conseguiu) pedeCondicoes([alvo.id], ['agarrado'], PRESO_NA_CORRENTE, preso);
}
const MANOBRAS_DA_CORRENTE = [
  ['enrolar', 'Enrolar: contido até o seu próximo turno'],
  ['perto', 'Puxão: 3 m para perto'],
  ['longe', 'Puxão: 3 m para longe'],
  ['rasteira', 'Rasteira: derruba'],
  ['desarme', 'Desarme: tira o item da mão']
];
function manobraDaCorrente(situacao) {
  const { eu, ficha, escolha } = situacao;
  const alvo = umInimigoPerto(eu, alcanceDaCorrente(ficha));
  tiraEfeitoPeloNome(alvo, PRESO_NA_CORRENTE);
  if (escolha === 'enrolar') pedeCondicoes([alvo.id], ['contido'], 'Enrolado na corrente', ateMeuProximoTurno(eu));
  if (escolha === 'perto' || escolha === 'longe') pedeCondicoes([alvo.id], [], 'Puxão', { src: eu.id, emp: 1, mt: escolha === 'perto' ? -3 : 3 });
  if (escolha === 'rasteira') pedeCondicoes([alvo.id], ['caido'], 'Rasteira', { src: eu.id });
  if (escolha === 'desarme') return avisaNaMesa('⛓ Desarme: ' + esc(nomeVisto(alvo)) + ' perde o item da mão, que cai onde você quiser, ao seu alcance.');
  if (doGuerreiro('correntes', 10)(ficha)) fereUm(situacao, '1d10', 'perfurante', 'Corrente farpada');
}

/* ---- Mestre do Arremesso ---- */
const paraArremessar = arma => naoAtira(arma) || (arma.props || []).includes('arremesso');
const emVolta = (eu, metros) =>
  [...MAPA.toks.values()].filter(token => token.id !== eu.id && opostos(token, eu) && estaDePe(token) && metrosEntre(eu, token) <= metros + 0.1);

Object.assign(PASSOS_DOS_LIVROS, {
  tirocerteiro: {
    eco: 'ac',
    mesa: true,
    impede: pedeArma(armaDeMunicao, 'uma arma de munição'),
    faz({ eu }) {
      umAtaqueEspecial(eu, 'Tiro Certeiro');
      avisaNaMesa('🎯 Tiro Certeiro: faça agora o ataque, com vantagem e +5d10.');
    }
  },
  montariafiel: { escolhas: ferasDaMontaria, faz: adotaMontaria },
  ordemmontaria: { eco: 'bo', mesa: true, impede: estaMontado, escolhas: () => ORDENS, faz: comandaMontaria },
  investidaimp: {
    eco: 'ac',
    mesa: true,
    impede: situacao => estaMontado(situacao) || pedeArma(naoAtira, 'uma arma corpo a corpo')(situacao),
    faz({ eu }) {
      umAtaqueEspecial(eu, 'Investida Implacável');
      avisaNaMesa('♞ Investida Implacável: avance 6 m em linha reta e ataque, com vantagem.');
    }
  },
  atropelar: { eco: 'ac', mesa: true, impede: estaMontado, faz: atropela },
  posturadefensor: {
    mesa: true,
    impede: ({ ficha }) => (usaEscudo(ficha) && ficha.armadura && ficha.armadura !== 'nenhuma' ? '' : 'precisa de armadura e escudo.'),
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Postura Defensiva', {
        ...porUmMinuto(eu),
        ...{ res: DANOS_FISICOS.join(', '), vel: 0.5, livre: 1, nt: 'vantagem em FOR e DES; reação: +3 na CA; acaba ao Disparar ou Desengajar' }
      })
  },
  fimpostura: { eco: 'bo', mesa: true, faz: ({ eu }) => tiraEfeitoPeloNome(eu, 'Postura Defensiva') },
  protegealiado: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (usaEscudo(situacao.ficha) ? umAliado(1.5)(situacao) : 'precisa de um escudo.'),
    faz({ eu, ficha }) {
      const bonus = escudoDaFicha(ficha);
      pedeCondicoes([aliadosMarcados(eu, 1.5)[0].id], [], 'Proteger Aliado', { ...ateMeuProximoTurno(eu), ca: bonus, nt: 'só a até 1,5 m do defensor' });
      pedeCondicoes([eu.id], [], 'Escudo com o aliado', { ...ateMeuProximoTurno(eu), ca: -bonus });
    }
  },
  provocar: {
    eco: 'ac',
    mesa: true,
    impede({ eu }) {
      const alvo = umInimigoPerto(eu, 9);
      if (!alvo) return 'marque (🎯) um inimigo a até 9 m.';
      return comEfeito(alvo, PROVOCADO + ' (passou)') ? 'ele já resistiu: imune por 24 horas.' : '';
    },
    faz: provoca
  },
  golpeprovocado: {
    eco: 'bo',
    mesa: true,
    impede({ eu }) {
      const alvo = umInimigoPerto(eu, 180);
      return alvo && provocadoPorMim(eu, alvo) ? '' : 'marque (🎯) a criatura que você provocou.';
    },
    faz({ eu }) {
      gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + 1 });
      avisaNaMesa('⚔ Provocar: mais um ataque contra a criatura provocada.');
    }
  },
  baluarteprot: {
    eco: 'ac',
    mesa: true,
    impede: situacao => (efeitosQueRepetem(situacao).length ? '' : 'nenhum efeito em você permite repetir a salvaguarda.'),
    escolhas: efeitosQueRepetem,
    faz({ eu, escolha }) {
      const efeito = efeitosDoToken(eu).find(({ id }) => id === escolha);
      tiraEfeito(eu.id, [escolha]);
      avisaNaMesa('🛡 Baluarte Protetor: ' + esc((efeito || {}).n || 'o efeito') + ' acabou.');
    }
  },
  iaijutsu: {
    mesa: true,
    impede: podeIaijutsu,
    faz({ eu }) {
      situacaoMarca(eu, 'iaijutsu');
      pedeCondicoes([eu.id], [], 'Iaijutsu', { ...ateOFimDesteTurno(eu), aa: 1, uma: 1, dadosMg: danoDoIaijutsu(eu) });
      avisaNaMesa('⚔ Iaijutsu: o próximo ataque tem vantagem e +' + minhaIniciativa(eu) + ' de dano.');
    }
  },
  meditalamina: { escolhas: () => Object.entries(MEDITACOES), faz: medita },
  iairreacao: {
    eco: 're',
    mesa: true,
    impede: podeAntecipar,
    escolhas: comArmas(ehArmaDoIaijutsu),
    faz(situacao) {
      const { eu } = situacao;
      golpeComArma(situacao, 'Iaijutsu', { adv: true, maisDano: danoDoIaijutsu(eu) });
    }
  },
  sextosentido: {
    eco: 're',
    mesa: true,
    impede: situacao => umMarcado(3)(situacao) || pedeArma(naoAtira, 'uma arma corpo a corpo')(situacao),
    escolhas: comArmas(naoAtira),
    faz: situacao => golpeComArma(situacao, 'Sexto Sentido')
  },
  prendecorrente: { mesa: true, impede: situacao => umMarcado(alcanceDaCorrente(situacao.ficha))(situacao), faz: prendeNaCorrente },
  manobracorrente: {
    eco: 'bo',
    mesa: true,
    impede({ eu, ficha }) {
      return presoEmMim(eu, umInimigoPerto(eu, alcanceDaCorrente(ficha))) ? '' : 'marque (🎯) quem está preso na sua corrente.';
    },
    escolhas: () => MANOBRAS_DA_CORRENTE,
    faz: manobraDaCorrente
  },
  ataquegiratorio: {
    eco: 'ac',
    mesa: true,
    impede: situacao =>
      pedeArma(ehArmaDeCorrente, 'uma arma de corrente')(situacao) ||
      (emVolta(situacao.eu, alcanceDaCorrente(situacao.ficha)).length ? '' : 'nenhum inimigo ao alcance.'),
    escolhas: comArmas(ehArmaDeCorrente),
    faz(situacao) {
      const arma = armaEscolhida(situacao);
      emVolta(situacao.eu, alcanceDoGolpe(situacao.ficha, arma).n).forEach(alvo => golpeDeArma(situacao, alvo, arma, 'Ataque Giratório'));
    }
  },
  armavolta: {
    eco: 'bo',
    impede: ({ ficha }) => (armasNoChao(ficha).length ? '' : 'nenhuma arma sua está no chão.'),
    escolhas: comArmas(arma => quantasNoChao(arma) > 0),
    faz({ escolha }) {
      mudaFicha(ficha => recolheArmas(ficha, +escolha));
    }
  },
  estremecedor: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Arremesso Estremecedor', {
        ...ateMeuProximoTurno(eu),
        livre: 1,
        nt: 'arremessos contam como corpo a corpo; oportunidade a 6 m'
      })
  },
  ricochete: {
    eco: 're',
    mesa: true,
    impede: situacao => umMarcado(9)(situacao) || pedeArma(paraArremessar, 'uma arma de arremesso')(situacao),
    escolhas: comArmas(paraArremessar),
    faz: situacao => golpeComArma(situacao, 'Ricochete Relâmpago')
  },
  laminagiratoria: {
    eco: 'ac',
    mesa: true,
    impede: situacao =>
      pedeArma(arma => paraArremessar(arma) && /cortante/i.test(arma.tipo || ''), 'uma arma cortante')(situacao) ||
      (emVolta(situacao.eu, 6).length ? '' : 'nenhum inimigo a até 6 m.'),
    escolhas: comArmas(arma => paraArremessar(arma) && /cortante/i.test(arma.tipo || '')),
    faz: situacao => emVolta(situacao.eu, 6).forEach(alvo => golpeDeArma(situacao, alvo, armaEscolhida(situacao), 'Lâmina Giratória'))
  }
});

/* exported acertoDosGuerreiros, vantagemDosGuerreiros */

/* alcance das armas do guerreiro (alcanceDoGolpe, 40-ficha/221): Alcance Estendido e Arremesso Versátil */
function alcanceDoGuerreiro(ficha, arma, alcance) {
  if (alcance.t !== 'cac') return alcance;
  if (doGuerreiro('correntes', 15)(ficha) && ehArmaDeCorrente(arma) && !/^mangual/i.test(armaBase(arma) || arma.nome || ''))
    return { ...alcance, n: Math.max(alcance.n, 4.5) };
  if (doGuerreiro('arremesso', 3)(ficha) && !alcance.arr) return { ...alcance, arr: [6, 18] };
  return alcance;
}
