/* ================= NOVOS ARQUÉTIPOS: BRUXO =================
   O que os botões de 40-ficha/232 fazem, a magia que troca de elemento e os efeitos que saem sozinhos do acerto e da queda a 0 PV. */
const cdDoPatrono = ({ contas }) => cdDeMagiaDa(contas, 'bruxo');
const recursoLivre = (situacao, nome) => {
  const recurso = recursosDaFicha(situacao.ficha, situacao.contas).find(r => r.n === nome);
  return recurso && usosQueSobram(situacao.ficha, recurso) > 0 ? recurso : null;
};

/* ---- A Morte ---- */
const humanoideCaidoPerto = eu =>
  tokensMarcados().find(token => {
    const { pv } = infoDoToken(token);
    return token.id !== eu.id && metrosEntre(eu, token) <= 1.6 && pv && pv[0] <= 0 && /humanoide/i.test(tipoDaCriatura(token));
  });
const zumbisDoToque = ficha => [...MAPA.toks.values()].filter(token => (token.dados || {}).toqueMortal === ficha.id && (infoDoToken(token).pv || [0])[0] > 0);
function ergueZumbi({ eu, ficha }) {
  const alvo = humanoideCaidoPerto(eu);
  const zumbi = typeof SRDMON !== 'undefined' && SRDMON.find(monstro => monstro.id === 'srd_zombie');
  avisaNaMesa('💀 Toque Mortal: ' + esc(nomeVisto(alvo)) + ' morre e se levanta como zumbi, sob o comando de ' + esc(nomeVisto(eu)) + '.');
  if (zumbi) poeVariasCriaturas(eu, zumbi, 1, ' de ' + (ficha.nome || '?'), { toqueMortal: ficha.id });
}
function comandaMortoVivo({ eu, contas }) {
  const alvo = umInimigoPerto(eu, 36);
  const nd = Math.max(1, Math.floor(ndEmNumero((infoDoToken(alvo).mon || {}).nd)));
  const natural = sorteiaFace(20);
  const total = natural + (+contas.sk.pers || 0);
  const obedece = total >= 10 + nd;
  mostraRolagem({ label: 'Dança da Morte · Persuasão', total, nat: natural, det: 'CD ' + (10 + nd) + (obedece ? ': obedece' : ': não obedece') });
  if (obedece) pedeCondicoes([alvo.id], [], 'Dança da Morte', { ...fimDoTurnoDele(eu), nt: 'cumpre a ordem recebida, como na magia Comando' });
}
/* Rigor Mortis (10º): cai, mas já estável (quedaDosLivros, mod/ficha/208) */
function quedaDosPatronos(ficha) {
  const nome = doPatrono('morte', 10)(ficha) ? 'Rigor Mortis' : mutacaoSobrevivente(ficha) ? 'Mutação Sobrevivente' : '';
  if (!nome) return null;
  ficha.morte = { s: 3, f: 0 };
  return { hp: 0, tx: nome + ': caiu, mas está estável' };
}

/* ---- O Espírito Heroico ---- */
/* Retaliação Resoluta: a marca fica em quem atacou e vale só para mim */
function marcaParaRetaliar(atacante) {
  const eu = SESSAO && meuTokenNaCena();
  if (eu && MAPA.toks.has(atacante)) pedeCondicoes([atacante], [], 'Retaliação Resoluta', { ...ateMeuProximoTurno(eu, true), vx: 1, hx: '1d8', hxt: '=' });
}

/* ---- a próxima magia troca de elemento (Conjuração Elemental e Manipulação de Energia) ----
   COMBATE.conversao = { tipo, extra, soAtaque, soTruque, turno, magia }: vale para uma magia só, neste turno; nos outros raios dela, sem o dado extra */
const ENERGIAS_DO_TITA = ['ácido', 'elétrico', 'energia', 'fogo', 'frio', 'radiante', 'trovejante'];
function armaConversao(eu, conversao, nome) {
  COMBATE.conversao = { ...conversao, turno: idDoTurnoAtual(eu) };
  const muda = [conversao.tipo && 'causa ' + conversao.tipo, conversao.extra && 'ganha +' + conversao.extra].filter(Boolean).join(' e ');
  avisaNaMesa('✨ ' + nome + ': ' + (conversao.soTruque ? 'o próximo truque' : 'a próxima magia') + ' de dano deste turno ' + muda + '.');
}
/* o dado a mais: o que a característica diz, ou (maisUmDado) mais um dos dados da própria magia: Tocado pela Morte (248) */
function dadoDaConversao({ extra, maisUmDado }, doLivro) {
  const [dado] = (maisUmDado && String(doLivro.dano || doLivro.dado || '').match(/d\d+/)) || [];
  return extra ? '+' + extra : dado ? '+1' + dado : '';
}
/* chamada por conjuraMagia (mod/ficha/161) com a magia já com o tipo escolhido */
function magiaConvertida(magia, doLivro) {
  const conversao = COMBATE.conversao;
  const tipos = doLivro && doLivro.kind !== 'CURA' ? tiposDe(doLivro.tipo || '') : [];
  if (!conversao || !tipos.length) return doLivro;
  const outroRaio = conversao.magia === magia.nome && COMBATE.rai;
  const eu = SESSAO && tokenDaFichaAberta();
  if (!outroRaio && (conversao.magia || (eu && idDoTurnoAtual(eu) !== conversao.turno))) {
    COMBATE.conversao = null;
    return doLivro;
  }
  if (conversao.soAtaque && (doLivro.kind !== 'ATQ' || !tipos.some(tipo => ENERGIAS_DO_TITA.includes(tipo)))) return doLivro;
  if ((conversao.soTruque && +doLivro.nv > 0) || (conversao.comEspaco && !(+doLivro.nv > 0))) return doLivro;
  conversao.magia = magia.nome;
  return { ...doLivro, tipo: conversao.tipo || doLivro.tipo, dadoExtra: outroRaio ? '' : dadoDaConversao(conversao, doLivro) };
}

/* ---- O Titã Caído ---- */
const PSEUDO_TITA = 'Pseudo-Titã';
function viraPseudoTita(situacao) {
  const { eu, ficha, contas } = situacao;
  if (ehPseudoTita(ficha)) {
    ligaNaFicha('pseudotita', false);
    const forma = eu && comEfeito(eu, PSEUDO_TITA);
    if (forma)
      tiraEfeito(
        eu.id,
        efeitosDoToken(eu)
          .filter(efeito => efeito.n === PSEUDO_TITA)
          .map(efeito => efeito.id)
      );
    return;
  }
  pedeAcao(
    'bo',
    gasto => {
      gastaAcao(gasto, eu);
      gastaMaisUsos(recursoLivre(situacao, PSEUDO_TITA).id, 1);
      ligaNaFicha('pseudotita', true);
      pedeCondicoes([eu.id], [], PSEUDO_TITA, {
        ...porUmMinuto(eu),
        vv: contas.desl,
        livre: 1,
        nt: 'tamanho Grande; nada com o deslocamento; no fim, toque em "voltar ao normal"'
      });
    },
    { src: eu }
  );
}
/* depois do dano de um ataque (depoisDoDanoDosLivros, mod/ficha/208): corpo a corpo com arma atordoa */
function acertoDosPatronos(pendente, ficha, eu) {
  const [alvo] = pendente.alvos || [];
  const ataque = (pendente.atq || {})[alvo];
  const deMagia = /;[^!]*s/.test(String(pendente.tipo || ''));
  if (!ataque || deMagia || !MAPA.toks.has(alvo)) return;
  laminaVampirica(ficha, eu, alvo); // 235
  if (ataque.c === false || !ehPseudoTita(ficha)) return;
  setTimeout(
    () => pedeSalvaguarda({ alvos: [alvo], at: 'con', cd: 15, nome: PSEUDO_TITA, cond: ['atordoado'], src: eu.id, ef: ateMeuProximoTurno(eu, true) }),
    600
  );
}

/* ---- O Vazio ---- */
const contidoPeloVazio = (situacao, alvo, dano) =>
  testeDe(situacao, [alvo], 'car', {
    at: 'con',
    cd: cdDoPatrono(situacao),
    nome: 'Toque do Vazio',
    cond: ['contido'],
    ef: ateMeuProximoTurno(situacao.eu, true),
    ...dano
  });
function tocaComOVazio(situacao) {
  const alvo = umInimigoPerto(situacao.eu, 1.5);
  const golpe = { nome: 'Toque do Vazio', atributo: 'car', dano: '1d8' + comSinal(situacao.contas.m.car), tipo: 'frio' };
  if (ataqueDoBotao(situacao, alvo, golpe)) contidoPeloVazio(situacao, alvo);
}
/* a esfera ocupa um quadrado e alcança os vizinhos: quem está ao lado faz DES; quem está no espaço dela, o mestre aplica sem salvaguarda */
function criaEsferaDeObliteracao(situacao) {
  const { eu } = situacao;
  const nome = 'Esfera de Obliteração';
  const paga = (area, continua) => {
    if (metrosEntre(eu, { ...area.a, tam: 1 }) > 18.1) return avisaNaMesa('🎯 Longe demais: a esfera surge a até 18 m de você.');
    mudaFicha(ficha => {
      ficha.conc = nome;
      ficha.concNv = 0;
    });
    continua();
  };
  const gatilho = { w: ['fim'], sv: 'des', cd: cdDoPatrono(situacao), dano: { expr: '4d6', tipo: 'energia', metade: true, mg: 1 } };
  poeZonaDoBotao(nome, { f: 'cubo', m: 4.5, livre: 1, lab: 'Esfera e 1,5 m ao redor', paga }, eu, gatilho, { mov: 1, conc: 1, mag: nome, poupa: eu.id });
}

Object.assign(PASSOS_DOS_LIVROS, {
  toquemortal: {
    eco: 'ac',
    mesa: true,
    impede({ eu, ficha }) {
      if (zumbisDoToque(ficha).length >= 2) return 'você já tem dois zumbis.';
      return humanoideCaidoPerto(eu) ? '' : 'marque (🎯) um humanoide a 0 PV ao seu lado.';
    },
    faz: ergueZumbi
  },
  dancamorte: {
    eco: 'bo',
    mesa: true,
    impede(situacao) {
      const falta = umMarcado(36)(situacao);
      return falta || (/morto-vivo|mortos-vivos/i.test(tipoDaCriatura(umInimigoPerto(situacao.eu, 36))) ? '' : 'só funciona em mortos-vivos.');
    },
    faz: comandaMortoVivo
  },
  avatarespirit: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu, contas }) =>
      pedeCondicoes([eu.id], [], 'Avatar Espiritual', {
        ...{ src: eu.id, n: 600, q: 'ini', anc: 'src', res: 'concussão, cortante e perfurante não mágico' },
        ...{ aa: 1, sarma: 1, ds: String(Math.max(1, contas.m.car)), nt: 'ação bônus: um ataque extra com a arma empunhada' }
      })
  },
  salvaheroica: {
    eco: 're',
    mesa: true,
    faz: () => avisaNaMesa('🛡 Salvaguarda Heroica: conjure agora; na janela da ação, escolha "Reação".')
  },
  supragenio: {
    escolhas: () => Object.entries(SUPRAGENIOS).map(([chave, genio]) => [chave, genio.n + ' (' + genio.tipo + ')']),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.supragenio = escolha;
      })
  },
  conjelemental: {
    eco: 'bo',
    mesa: true,
    impede: ({ ficha }) => (supragenioDe(ficha) ? '' : 'escolha o gênio do patrono primeiro.'),
    faz: ({ eu, ficha }) =>
      armaConversao(eu, { tipo: supragenioDe(ficha).tipo, extra: nivelNaClasse(ficha, 'bruxo') >= 12 ? '2d6' : '1d6' }, 'Conjuração Elemental')
  },
  formaprodigiosa: {
    eco: 'ac',
    mesa: true,
    impede: ({ ficha }) => (supragenioDe(ficha) ? '' : 'escolha o gênio do patrono primeiro.'),
    faz: ({ eu, ficha, contas }) => pedeCondicoes([eu.id], [], 'Forma Prodigiosa', { ...porMinutos(eu, 10), vv: contas.desl, imu: supragenioDe(ficha).tipo })
  },
  desejoordem: {
    eco: 'ac',
    faz({ ficha, contas }) {
      const nivel = nivelNaClasse(ficha, 'bruxo');
      const alvo = nivel + contas.m.car;
      const total = nivel >= 20 ? 0 : sorteiaFace(100);
      const veio = nivel >= 20 || total <= alvo;
      mostraRolagem({
        label: 'Seu Desejo é uma Ordem',
        total: nivel >= 20 ? '✦' : total,
        det: nivel >= 20 ? 'automático no 20º' : 'd100, precisa de até ' + alvo
      });
      avisaNaMesa(veio ? '🧞 O patrono surge e conjura Desejo por você. Só de novo em 7 dias.' : '🧞 O patrono não atendeu desta vez.');
    }
  },
  manipenergia: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (ehPseudoTita(situacao.ficha) || recursoLivre(situacao, 'Manipulação de Energia') ? '' : 'sem usos até o descanso.'),
    escolhas: () => ENERGIAS_DO_TITA.map(tipo => [tipo, tipo[0].toUpperCase() + tipo.slice(1)]),
    faz(situacao) {
      if (!ehPseudoTita(situacao.ficha)) gastaMaisUsos(recursoLivre(situacao, 'Manipulação de Energia').id, 1);
      armaConversao(situacao.eu, { tipo: situacao.escolha, extra: '1d8', soAtaque: true }, 'Manipulação de Energia');
    }
  },
  incentivotita: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes(idsDos(aliadosDoBotao(eu, 18)), [], 'Incentivo Titânico', {
        ...ateMeuProximoTurno(eu, true),
        ...{ ic: ['amedrontado', 'enfeiticado'], sm: 1, tk: 'for des con int sab car' }
      })
  },
  pseudotita: {
    mesa: true,
    impede: situacao => (ehPseudoTita(situacao.ficha) || recursoLivre(situacao, PSEUDO_TITA) ? '' : 'sem usos até o descanso longo.'),
    faz: viraPseudoTita
  },
  toquevazio: { eco: 'ac', mesa: true, impede: umMarcado(1.5), faz: tocaComOVazio },
  toquevaziomais: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(1.5),
    faz(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 1.5);
      const { total } = rolaExpressao('1d8' + comSinal(situacao.contas.m.car));
      aplicaDanoDe(situacao.eu.id, alvo.id, Math.max(1, total), 'frio', 'Toque do Vazio');
      contidoPeloVazio(situacao, alvo);
    }
  },
  esquecimento: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 18)], 'car', {
        at: 'int',
        cd: cdDoPatrono(situacao),
        nome: 'Manto do Esquecimento',
        ef: { src: situacao.eu.id, livre: 1, nt: 'esqueceu as últimas 24 horas' }
      })
  },
  esferaoblit: { eco: 'ac', mesa: true, faz: criaEsferaDeObliteracao },
  // Arcanjo Vingador, 14º (botão em 40-ficha/208)
  vinganca: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz(situacao) {
      const { eu } = situacao;
      const alvo = umInimigoPerto(eu, 18);
      const profano = /corruptor|morto-vivo|mortos-vivos/i.test(tipoDaCriatura(alvo));
      const cd = cdDoPatrono(situacao);
      testeDe(situacao, [alvo], 'car', {
        ...{ at: 'car', cd, nome: 'Marca da Vingança', ...(profano ? { des: [alvo.id], desN: 'Marca da Vingança' } : {}) },
        ef: {
          ...porUmMinuto(eu),
          rep: { at: 'car', cd, q: 'fim', ...(profano ? { des: 1 } : {}) },
          vul: 'radiante',
          semres: 'radiante',
          semimu: 1,
          nt: 'não pode se teletransportar'
        }
      });
    }
  }
});

/* exported marcaParaRetaliar, magiaConvertida, acertoDosPatronos, quedaDosPatronos */
