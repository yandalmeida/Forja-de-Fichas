/* ---------- Caçador de Sangue, Ninja, Xamã e Pirata: o que cada botão faz (bloco H) ----------
   Os botões e as contas estão em 40-ficha/209; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

const marcadosSemMim = eu => tokensMarcados().filter(token => token.id !== eu.id);
/* impede: precisa de um alvo marcado (🎯) no alcance */
const umMarcado =
  metros =>
  ({ eu }) =>
    umInimigoPerto(eu, metros) ? '' : 'marque (🎯) uma criatura a até ' + String(metros).replace('.', ',') + ' m.';

/* ---- Maldições de Sangue ----
   Amplificar custa um dado do ritual em dano, na própria ficha */
const NORMAL_OU_AMPLIFICADA = ({ ficha, contas }) => [
  ['normal', 'Normal'],
  ['ampla', 'Amplificada (você sofre ' + dadoDoRitual(ficha, contas) + ')']
];
function pagaAmplificacao({ ficha, contas, eu, escolha }) {
  if (escolha !== 'ampla') return false;
  const dano = rolaExpressao(dadoDoRitual(ficha, contas)).total;
  aplicaDanoDe(eu.id, eu.id, dano, '', 'Maldição amplificada');
  return true;
}
const passoDaMaldicao = (eco, metros, faz) => ({
  eco,
  mesa: true,
  escolhas: NORMAL_OU_AMPLIFICADA,
  ...(metros ? { impede: umMarcado(metros) } : {}),
  faz: situacao => faz({ ...situacao, alvo: metros ? umInimigoPerto(situacao.eu, metros) : null, ampla: pagaAmplificacao(situacao) })
});
const cdDoCacador = contas => cdDaClasse(contas, 'sab');
const SOFRIMENTO_MUTUO = 'Sofrimento Mútuo';

/* ---- Licantropo ---- */
function viraHibrido({ ficha, eu }) {
  const nivel = nivelNaClasse(ficha, 'cacador');
  ligaNaFicha('hibrida', true);
  const minutos = nivel >= 11 ? 30 : 10;
  if (eu) pedeCondicoes([eu.id], [], 'Transformação Híbrida', { src: eu.id, tp: 'for', n: minutos * 10, q: 'ini', anc: 'src' });
  mostraAviso('Transformação Híbrida por ' + minutos + ' minutos: as garras entraram nos seus ataques. Você é vulnerável a armas de prata.');
}
function deixaDeSerHibrido({ eu }) {
  ligaNaFicha('hibrida', false);
  if (!eu) return;
  const daForma = efeitosDoToken(eu).filter(efeito => efeito.n === 'Transformação Híbrida');
  if (daForma.length)
    tiraEfeito(
      eu.id,
      daForma.map(efeito => efeito.id)
    );
}
const abaixoDaMetade = ({ ficha, contas }) => ((+ficha.pv.atual || 0) < contas.pv / 2 ? '' : 'só abaixo da metade dos PV.');

/* ---- Mutante ---- */
function mutagenicosParaBeber({ ficha }) {
  const conhecidos = ((ficha.esc || {}).mutagenicos || []).filter(id => MUTAGENICOS[id] && !(ficha.mutagenicos || []).includes(id));
  return conhecidos.map(id => [id, MUTAGENICOS[id].n]);
}
function bebeMutagenico({ escolha }) {
  mudaFicha(ficha => {
    ficha.mutagenicos = [...(ficha.mutagenicos || []), escolha];
  });
  const { n: nome, aviso } = MUTAGENICOS[escolha];
  mostraAviso('Mutagênico ' + nome + ' ativo até o próximo descanso' + (aviso ? ': ' + aviso : '') + '.');
}

/* ---- Xamã ---- */
/* o que há de espaço livre: [['3', '3º círculo: 3d8']] */
function espacosParaARaiva({ ficha, contas }) {
  return espacosLivres(ficha, contas).map(espaco => {
    const circulo = +String(espaco).replace('p', '');
    return [String(espaco), circulo + 'º círculo: ' + Math.min(5, circulo) + 'd8'];
  });
}
function gastaRaivaEspiritual(situacao) {
  const dePacto = situacao.escolha.startsWith('p');
  const circulo = +situacao.escolha.replace('p', '');
  mudaFicha(ficha => {
    if (dePacto) ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
    else ficha.slots[circulo] = (+ficha.slots[circulo] || 0) + 1;
  });
  fereUm(situacao, Math.min(5, circulo) + 'd8', 'psíquico', 'Raiva Espiritual');
}
const ESCUDO_ESPIRITUAL = 'Escudo Espiritual';

/* ---- Pirata ---- */
const BOMBAS = {
  polvora: ['Pólvora', '4d6', 'fogo', 3],
  estilhaco: ['Estilhaço', '5d6', 'perfurante', 3],
  venenosa: ['Venenosa', '2d6', 'veneno', 3],
  incendiaria: ['Incendiária', '6d10', 'fogo', 14]
};
const bombasDoNivel = ({ ficha }) =>
  Object.entries(BOMBAS)
    .filter(([, bomba]) => nivelNaClasse(ficha, 'pirata') >= bomba[3])
    .map(([id, [nome, dado, tipo]]) => [id, nome + ' (' + dado + ' ' + tipo + ')']);

Object.assign(PASSOS_DOS_LIVROS, {
  ritualtipo: {
    escolhas: ({ ficha }) => rituaisDaFicha(ficha).map(id => [id, RITUAIS_VERMELHOS[id].join(' · ')]),
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.ritualTipo = escolha;
      })
  },
  mald_amarracao: passoDaMaldicao('bo', 6, ({ eu, contas, alvo, ampla }) =>
    pedeSalvaguarda({
      alvos: [alvo.id],
      at: 'for',
      cd: cdDoCacador(contas),
      nome: 'Maldição da Amarração',
      cond: [],
      src: eu.id,
      ef: ampla ? { src: eu.id, vel0: 1, rep: { at: 'for', cd: cdDoCacador(contas) } } : { ...ateMeuProximoTurno(eu), vel0: 1 }
    })
  ),
  mald_semolhos: passoDaMaldicao('bo', 18, ({ eu, contas, alvo, ampla }) =>
    pedeCondicoes([alvo.id], [], 'Maldição do Sem Olhos', { ...ateMeuProximoTurno(eu), da: '-' + Math.max(1, contas.m.sab), ...(ampla ? {} : { atk: 2 }) })
  ),
  mald_fantoche: passoDaMaldicao('re', 0, ({ contas, ampla }) =>
    avisaNaMesa(
      '👻 Fantoche Caído: quem acabou de cair faz um último ataque' + (ampla ? ', com +' + Math.max(1, contas.m.sab) + ' no ataque e no dano' : '') + '.'
    )
  ),
  mald_desvio: passoDaMaldicao('re', 0, ({ eu, contas, ampla }) => {
    const protegidos = ampla ? aliadosPerto(1.6).filter(token => token.id !== eu.id) : [];
    pedeCondicoes([eu.id, ...idsDos(protegidos)], [], 'Maldição do Desvio', { ...ateMeuProximoTurno(eu), ds: '+' + Math.max(1, contas.m.sab) });
  }),
  mald_mutuo: passoDaMaldicao('bo', 0, ({ eu, contas, ampla }) =>
    pedeCondicoes([eu.id], [], SOFRIMENTO_MUTUO, { src: eu.id, livre: 1, n: ampla ? 10 : Math.max(1, contas.m.sab), q: 'ini', anc: 'src' })
  ),
  mald_quebra: passoDaMaldicao('re', 18, ({ eu, contas, alvo, ampla }) => {
    if (!ampla) return pedeCondicoes([alvo.id], [], 'Quebrador de Feitiços', { ...ateMeuProximoTurno(eu), aa: -1, atk: 2 });
    const teste = rolaExpressao('1d20' + comSinal(contas.m.sab));
    mostraRolagem({ label: 'Quebrador de Feitiços', total: teste.total, det: esc(teste.det) + ' · anula a magia com 10 + o círculo dela' });
  }),
  mald_purgacao: passoDaMaldicao('bo', 18, ({ alvo, ampla }) => {
    const condicoes = 'envenenado' + (ampla ? ', cego, surdo ou paralisado' : '');
    avisaNaMesa('✨ Maldição da Purgação: ' + esc(nomeVisto(alvo)) + ' repete a salvaguarda contra ' + condicoes + '.');
  }),
  hibrida: { eco: ({ ficha }) => (nivelNaClasse(ficha, 'cacador') >= 11 ? 'bo' : 'ac'), faz: viraHibrido },
  fimhibrida: { faz: deixaDeSerHibrido },
  regenera: { impede: abaixoDaMetade, faz: situacao => recebeDoLivro(situacao, Math.max(1, 1 + situacao.contas.m.con), 'Regeneração') },
  mutagenico: {
    eco: 'bo',
    impede: situacao => (mutagenicosParaBeber(situacao).length ? '' : 'escolha as suas fórmulas em Escolhas de classe.'),
    escolhas: mutagenicosParaBeber,
    faz: bebeMutagenico
  },
  reconstroi: { faz: situacao => recebeDoLivro(situacao, 2 * nivelDeMutacao(situacao.ficha), 'Reconstrução') },
  elevacao: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Elevação Impulsiva', { ...ateMeuProximoTurno(eu, true), livre: 1, nt: 'atravessa criaturas e objetos' })
  },
  passosombra: {
    eco: 'bo',
    mesa: true,
    faz({ eu, ficha }) {
      const duracao = nivelNaClasse(ficha, 'ninja') >= 20 ? porUmMinuto(eu) : ateMeuProximoTurno(eu, true);
      pedeCondicoes([eu.id], ['invisivel'], 'Passo das Sombras', { ...duracao, atk: 2 });
    }
  },
  esquivafant: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Esquiva Fantasma', { ...ateMeuProximoTurno(eu), ac: -1, tps: 'des' })
  },
  disparovozes: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    escolhas: () => [
      ['enfeiticado', 'Enfeitiçado'],
      ['amedrontado', 'Amedrontado']
    ],
    faz: ({ eu, contas, escolha }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'sab',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Disparo de Vozes',
        cond: [escolha],
        src: eu.id,
        ef: { src: eu.id, n: 600, q: 'ini', anc: 'src' }
      })
  },
  raivaesp: {
    mesa: true,
    impede: situacao => umMarcado(3)(situacao) || (espacosParaARaiva(situacao).length ? '' : 'sem espaços de magia.'),
    escolhas: espacosParaARaiva,
    faz: gastaRaivaEspiritual
  },
  escudoesp: { mesa: true, faz: ({ eu }) => pedeCondicoes([eu.id], [], ESCUDO_ESPIRITUAL, { ...porUmMinuto(eu), livre: 1 }) },
  imponente: {
    eco: 'bo',
    mesa: true,
    impede: semInimigos(18),
    faz: ({ eu, ficha, contas }) =>
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 18)),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Figura Imponente',
        cond: ['amedrontado'],
        src: eu.id,
        ef: { src: eu.id },
        ...(nivelNaClasse(ficha, 'pirata') >= 9 ? { dano: { expr: '12d4', tipo: 'psíquico', metade: true } } : {})
      })
  },
  palavraterror: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(18),
    faz({ eu, ficha, contas }) {
      const nivel = nivelNaClasse(ficha, 'pirata');
      const paralisa = nivel >= 18;
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Palavras de Terror',
        dano: { expr: String(Math.max(1, contas.m.car) * (nivel >= 14 ? 3 : 2)), tipo: 'psíquico', metade: false },
        cond: paralisa ? ['paralisado'] : [],
        src: eu.id,
        ef: { src: eu.id, vx: 1, n: paralisa ? 20 : 1, q: paralisa ? 'ini' : 'fim', anc: 'src' }
      });
    }
  },
  tirobarato: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 9).id],
        at: 'des',
        cd: cdDaClasse(contas, 'des'),
        nome: 'Tiro Barato',
        cond: ['cego'],
        src: eu.id,
        ef: ateMeuProximoTurno(eu)
      })
  },
  bomba: {
    mesa: true,
    impede: umMarcado(18),
    escolhas: bombasDoNivel,
    faz(situacao) {
      const [nome, dado, tipo] = BOMBAS[situacao.escolha];
      fereUm(situacao, dado, tipo, 'Bomba: ' + nome);
    }
  },
  seguraessa: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    faz: ({ eu }) => avisaNaMesa('⚔ Segura Essa! A ação de ' + esc(nomeVisto(umInimigoPerto(eu, 9))) + ' foi cancelada.')
  }
});

Object.assign(act, {
  fimmutagenico(botao) {
    mudaFicha(ficha => {
      ficha.mutagenicos = (ficha.mutagenicos || []).filter(id => id !== botao.dataset.v);
    });
  }
});

/* Sofrimento Mútuo: quem acerta sofre metade do dano como necrótico (danoNosPv, mod/mesa/131) */
function devolveSofrimentoMutuo(token, ataque, dano) {
  const metade = Math.floor(dano / 2);
  const agressor = ataque && ataque.s && MAPA.toks.get(ataque.s);
  if (!agressor || metade < 1 || !efeitosDoToken(token).some(efeito => efeito.n === SOFRIMENTO_MUTUO)) return;
  avisaNaMesa('🔥 ' + SOFRIMENTO_MUTUO + ': ' + esc(nomeVisto(agressor)) + ' sofre ' + metade + ' de necrótico.');
  aplicaDanoDe(token.id, agressor.id, metade, 'necrótico', SOFRIMENTO_MUTUO);
}

/* ---- depois de rolar o dano de um ataque (depoisDoDanoDosLivros, mod/ficha/208) ----
   Escudo Espiritual (Vidente da Vingança 14º): cada acerto dá SAB + CON PV temporários */
function escudoEspiritualNoAcerto(eu, contas) {
  if (!efeitosDoToken(eu).some(efeito => efeito.n === ESCUDO_ESPIRITUAL)) return;
  aplicaDanoDe(eu.id, eu.id, Math.max(1, contas.m.sab + contas.m.con), 'temp', ESCUDO_ESPIRITUAL, true);
}
/* ligar o Ritual Vermelho baixa o PV máximo: o PV atual não pode passar dele (aoLigarDanoDosLivros, mod/ficha/208) */
function ajustaPvAoRitual() {
  mudaFicha(ficha => {
    ficha.pv.atual = Math.min(+ficha.pv.atual || 0, calcula(ficha).pv);
  });
}

/* o descanso encerra o ritual, a forma híbrida e os mutagênicos (act.curto e act.longo, mod/ficha/900) */
function descansoDoHomebrew1(ficha) {
  delete ficha.mutagenicos;
  ['ritual', 'marcado', 'hibrida'].forEach(id => ficha.dmgX && delete ficha.dmgX[id]);
}
