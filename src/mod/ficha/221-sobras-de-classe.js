/* ---------- O que tinha ficado à mão nas subclasses: o que cada botão faz (40-ficha/221) ---------- */

const usosDe = (ficha, nome) => {
  const recurso = recursoPorNome(ficha, [nome]);
  return recurso ? usosQueSobram(ficha, recurso) : 0;
};

/* um ataque com arma fora da ação Atacar, no alvo marcado: rola como o ataque de oportunidade */
const armasDoGolpe =
  (soDistancia = false) =>
  ({ ficha }) =>
    (ficha.armas || [])
      .map((arma, i) => [String(i), arma.nome || 'Arma', arma])
      .filter(([, , arma]) => arma.ativa !== false && armaServeNaForma(ficha, arma) && (alcanceDaArma(arma).t === 'dist') === soDistancia)
      .map(([i, nome]) => [i, nome]);
/* mais: { pen } tira do ataque; { ef, efn } vai em quem for acertado; maisDano: expressão somada ao dano;
   comOportunidades: pergunta pelo que entra no dano, como o Ataque Furtivo (situacaoOpcoes, 10-nucleo/080); ajuste: "-2", tira do dano;
   soDados: só os dados da arma, sem modificador nem nada ligado; rotuloNoDano: o nome do golpe aparece no dano.
   O que está ligado na ficha (Fúria, arma encantada...) entra como no ataque comum (act.atk, mod/ficha/900). */
const SEM_EXTRAS = { e: [], et: [], labs: [], gasta: [], off: [], hit: 0, hitD: [] };
function golpeComArma({ eu, ficha, contas, escolha }, rotulo, { maisDano, comOportunidades, ajuste = '', soDados, rotuloNoDano, adv, ...mais } = {}) {
  const arma = ficha.armas[+escolha];
  if (!arma) return mostraAviso(rotulo + ': a ficha não tem uma arma que sirva.');
  const ataque = contaDoAtaque(ficha, arma, contas);
  const extras = soDados ? SEM_EXTRAS : extrasDoAtaque(ficha, contas, arma, { ...ataque, sit: situacaoLigada(eu) ? 1 : 0 });
  const dosDados = bonusAtaque(extras);
  const base = soDados ? ataque.rola.match(/\d*d\d+/)[0] : ataque.rola + ajuste + (maisDano ? '+' + maisDano : '') + (extras.cx ? '+' + extras.cx : '');
  const nomes = [...(rotuloNoDano ? [rotulo] : []), ...extras.labs].map(nome => ' + ' + nome).join('');
  rolaD20('Ataque · ' + arma.nome + ' · ' + rotulo, ataque.hit + extras.hit + dosDados.v, {
    cbOk: true,
    ecoOk: true,
    ataque: true,
    golpe: 1, // não é um ataque da ação Atacar (Ritmo da Lâmina Wuju, 251)
    ...(adv || extras.adv ? { adv: true } : {}),
    alc: alcanceDoGolpe(ficha, arma),
    tipo: tipoDeDanoDaArma(ficha, arma) || '',
    crit: ataque.crit,
    src: eu.id,
    ...(comOportunidades && situacaoLigada(eu) ? { sitW: arma, sitF: ficha.id } : {}),
    ...(ehSw(ficha) ? swExtrasDoAtaque(ficha, arma, ataque, contas) : {}),
    ...mais,
    after: {
      label: 'Dano · ' + arma.nome + nomes,
      expr: juntaDano(base, extras.e),
      partes: [
        ...partesDoDano(base, tipoDeDanoDaArma(ficha, arma)),
        ...extras.e.map((dano, i) => [String(dano).replace(/^\+/, ''), extras.et[i] || tiposDe(arma.tipo)[0] || arma.tipo || ''])
      ],
      fl: marcaDaArma(ficha, contas, arma),
      gasta: extras.gasta,
      off: extras.off
    }
  });
}
/* "m" se o dano conta como mágico, e os tipos que ignoram resistência (leTipoDeDano, 20-mesa/120) */
function marcaDaArma(ficha, contas, arma) {
  const encantada = itemFunciona(arma) && (+arma.bonus || bonusDeDanoDe(arma) || arma.fx);
  const magica =
    encantada ||
    (arma.fera !== undefined && feraMagica(ficha)) ||
    (ficha.sis === '2014' && nivelNaClasse(ficha, 'monge') >= 6 && ehDesarmado(arma)) || // Golpes de Ki
    (itemFunciona(arma) &&
      (espadaDoFeiticeiroEhMagica(ficha, contas, arma) || armaDrenouMagia(ficha, arma) || kenseiEhMagica(ficha, arma) || tiroEhMagico(ficha, contas, arma)));
  return (magica ? 'm' : '') + defesasIgnoradas(ficha, { w: arma }); // kensei: 40-ficha/246
}
const golpeExtra = (eco, rotulo, { metros = 1.5, distancia = false, impede } = {}) => ({
  eco,
  mesa: true,
  impede: situacao => umMarcado(metros)(situacao) || (impede ? impede(situacao) : ''),
  escolhas: armasDoGolpe(distancia),
  faz: situacao => golpeComArma(situacao, rotulo)
});
const semVotoMeu = ({ eu }) => {
  const { dmgX = {}, votoAlvo } = fichaAberta() || {};
  const alvo = umInimigoPerto(eu, 3);
  return dmgX.votoini && (!votoAlvo || (alvo && alvo.id === votoAlvo)) ? '' : 'o alvo precisa ser o do seu Voto de Inimizade.';
};

/* ---- Bardo ---- */
const MANTO = 'Manto da Majestade';
function comandaComOManto(situacao) {
  const { eu, contas, escolha } = situacao;
  if (!comEfeito(eu, MANTO)) {
    mudaFicha(ficha => {
      const recurso = recursoPorNome(ficha, [MANTO]);
      ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
      ficha.conc = MANTO;
    });
    pedeCondicoes([eu.id], [], MANTO, { ...porUmMinuto(eu), conc: 1, mag: MANTO, nt: 'Comando com a ação bônus, sem gastar espaço' });
  }
  const ordem = MAGIAS_COM_ESCOLHA.comando.op[escolha];
  const enfeiticados = marcadosSemMim(eu).filter(alvo => efeitosDoToken(alvo).some(e => e.src === eu.id && (e.cond || []).includes('enfeiticado')));
  if (enfeiticados.length) avisaNaMesa('👑 ' + MANTO + ': ' + esc(nomesDosTokens(enfeiticados)) + ' está enfeitiçado por você e falha automaticamente.');
  const { cond = [], dur, ...efeito } = ordem;
  pedeSalvaguarda({
    alvos: idsDos(marcadosSemMim(eu)),
    at: 'sab',
    cd: cdDaClasse(contas, 'car'),
    nome: 'Comando: ' + escolha,
    mg: 1,
    cond,
    ef: { src: eu.id, ...(dur || ATE_O_TURNO_DO_ALVO), ...efeito }
  });
}
/* o dado já foi rolado por quem recebeu a Inspiração: aqui entra o valor que saiu */
const USOS_DO_MOTE = { ataque: 'Ataque', salvaguarda: 'Salvaguarda', teste: 'Teste de atributo' };
let valorDoMote = 0;
function usaMote({ eu, contas, escolha }) {
  valorDoMote = +escolha;
  const botoes = Object.entries(USOS_DO_MOTE).map(([k, nome]) => `<button class="btn" data-a="moteusa" data-v="${k}">${nome}</button>`);
  abreJanela(
    `<h3>Mote de Potencial</h3><p>O dado (${valorDoMote}) foi usado em quê?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`
  );
}
function resolveMote(uso) {
  fechaJanela();
  const eu = tokenDaFichaAberta();
  const contas = calcula(fichaAberta());
  if (uso === 'teste') return avisaNaMesa('🎲 Mote de Potencial: role o dado de Inspiração de novo e fique com o resultado que quiser.');
  const marcados = marcadosSemMim(eu);
  if (!marcados.length)
    return mostraAviso('Mote de Potencial: marque (🎯) ' + (uso === 'ataque' ? 'o alvo e quem está a até 1,5 m dele.' : 'quem usou o dado.'));
  if (uso === 'ataque')
    return pedeSalvaguarda({
      alvos: idsDos(marcados),
      at: 'con',
      cd: cdDaClasse(contas, 'car'),
      nome: 'Mote de Potencial',
      cond: [],
      src: eu.id,
      dano: { expr: String(valorDoMote), tipo: 'trovejante', metade: false }
    });
  const ganho = Math.max(1, valorDoMote + contas.m.car);
  marcados.forEach(token => aplicaDanoDe(eu.id, token.id, ganho, 'temp', 'Mote de Potencial', true));
}

/* ---- Esporos Espalhados: um cubo de 3 m que fica no mapa ---- */
function espalhaEsporos({ eu, contas, ficha }) {
  const nivel = nivelNaClasse(ficha, 'druida');
  const dado = nivel >= 14 ? 10 : 8;
  [...OBJETOS_DA_MESA.m.values()]
    .filter(({ dados = {} }) => dados.z && dados.z.n === 'Esporos Espalhados' && dados.z.src === eu.id)
    .forEach(o => apagaObjetos(o.id)); // usar de novo encerra o cubo antigo
  poeZonaDoBotao('Esporos Espalhados', { f: 'cubo', m: 3, livre: 1, lab: 'Cubo de 3 m, a até 9 m', alcance: 9, quem: eu.id }, eu, {
    w: ['ent', 'ini'],
    sv: 'con',
    cd: cdDaClasse(contas, 'sab'),
    // na Simbiose o Halo rola o dado duas vezes
    dano: { expr: '2d' + dado, tipo: 'necrótico', metade: false }
  });
}
/* área de habilidade que continua agindo por 1 minuto; o jogador escolhe onde no mapa */
function poeZonaDoBotao(nome, area, eu, gatilho, extras = {}) {
  comecaArea({
    ...area,
    nome,
    z: { n: nome, src: eu.id, tr: [gatilho], rest: 10, q: 'ini', anc: eu.id, ...extras },
    sv: null,
    cond: null,
    ef: null,
    dano: null,
    inst: false
  });
}

/* ---- Mestre Transmutador ---- */
function usaAPedra({ eu, ficha, escolha }) {
  if (escolha === 'panaceia') {
    const alvo = marcadosSemMim(eu)[0] || eu;
    const maximo = (infoDoToken(alvo).pv || [0, 0])[1];
    const tira = ficha.sis === '2014' ? ['envenenado'] : ['envenenado', 'petrificado'];
    aplicaDanoDe(eu.id, alvo.id, ficha.sis === '2014' ? maximo : Math.floor(maximo / 2), '', 'Panaceia', true);
    condicoesDe(alvo)
      .filter(c => tira.includes(c))
      .forEach(c => restauraCondicao(alvo.id, c, 'Panaceia'));
    return avisaNaMesa('💎 Panaceia: ' + esc(nomeVisto(alvo)) + ' também perde maldições e doenças.');
  }
  if (escolha === 'vida') return revivificar({ nome: 'Reviver os Mortos' });
  const textos = {
    objeto: '💎 Mestre Transmutador: um objeto não mágico vira outro de valor igual ou menor.',
    juventude: '💎 Mestre Transmutador: quem você tocar parece ' + rolaExpressao('3d10').total + ' anos mais jovem (mínimo de 13).'
  };
  avisaNaMesa(textos[escolha]);
}

/* ---- Trocar de iniciativa ---- */
function trocaIniciativa({ eu }) {
  const [alvo] = marcadosSemMim(eu);
  const entradas = entradasDaIniciativa();
  const minha = entradas.find(e => entradaTemToken(e, eu));
  const dele = entradas.find(e => entradaTemToken(e, alvo));
  if (!minha || !dele) return mostraAviso('Reviravolta do Destino: os dois precisam estar na iniciativa.');
  avisaNaMesa(
    '🃏 Reviravolta do Destino: troca de iniciativa com ' +
      esc(nomeVisto(alvo)) +
      ' (fica em ' +
      dele.dados.v +
      '; o alvo, em ' +
      minha.dados.v +
      '). O mestre ajusta a ordem.'
  );
}

Object.assign(PASSOS_DOS_LIVROS, {
  mantomaj: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu, ficha }) =>
      !marcadosSemMim(eu).length
        ? 'marque (🎯) quem recebe a ordem.'
        : !comEfeito(eu, MANTO) && usosDe(ficha, MANTO) < 1
          ? 'já usado; volta no descanso longo.'
          : '',
    escolhas: () => Object.keys(MAGIAS_COM_ESCOLHA.comando.op).map(ordem => [ordem, ordem]),
    faz: comandaComOManto
  },
  mote: { mesa: true, numero: 'Quanto saiu no dado de Inspiração?', faz: usaMote },
  mentemanif: {
    eco: 'bo',
    mesa: true,
    faz: ({ ficha }) =>
      criaturaNoMapa(
        ficha,
        monstroSimples({
          id: 'mente_manifesta',
          nome: 'Mente Manifesta',
          tam: 'Miúdo',
          tipoM: 'Mente de grimório',
          ca: 10,
          pv: 1,
          desl: '9 m, Voo 9 m (pairando)',
          at: { for: 1, des: 10, con: 10, int: 10, sab: 10, car: 10 },
          imu: 'todos',
          sent: 'Visão no escuro 18 m',
          tr: [
            {
              n: 'Mente do grimório',
              t: 'Atravessa criaturas, não objetos. O mago conjura como se estivesse no lugar dela. Some a mais de 90 m ou com Dissipar Magia.'
            }
          ],
          ac: []
        }),
        'menteDe',
        '#a78bfa'
      )
  },
  tirocurvado: golpeExtra('bo', 'Tiro Curvado', { metros: 180, distancia: true }),
  golperapido: golpeExtra('', 'Golpe Rápido', { metros: 180 }),
  defvigilante: golpeExtra('', 'Defensor Vigilante', { metros: 3 }),
  contraexter: golpeExtra('re', 'Contra-ataque do Exterminador', { metros: 180 }),
  almaving: golpeExtra('re', 'Alma da Vingança', { metros: 3, impede: semVotoMeu }),
  oportuno: golpeExtra('re', 'Oportunista'),
  defsobre: {
    faz() {
      const { total } = rolaExpressao('1d6');
      mostraRolagem({ label: 'Defesa Sobrenatural', total: '+' + total, det: 'na salvaguarda ou no teste para escapar da sua presa' });
      if (SESSAO) avisaNaMesa('🎲 Defesa Sobrenatural: +' + total + ' nessa rolagem.');
    }
  },
  esporosesp: { eco: 'bo', mesa: true, faz: espalhaEsporos },
  movinsp: avisoNaMesa(
    're',
    '💃 Movimento Inspirador: o bardo anda até metade do deslocamento, e um aliado a até 9 m pode usar a reação para fazer o mesmo. Nada disso provoca ataques de oportunidade.'
  ),
  ladraomag: comLimite('ladraomag', () => 1, {
    eco: 're',
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu, contas }) =>
      pedeSalvaguarda({
        alvos: idsDos(marcadosSemMim(eu)).slice(0, 1),
        at: 'int',
        cd: cdDaClasse(contas, 'int'),
        nome: 'Ladrão de Magias',
        cond: [],
        src: eu.id,
        ef: {
          src: eu.id,
          n: 4800,
          q: 'ini',
          anc: 'src',
          nt: 'a magia não afeta o ladino, que a guarda por 8 horas; quem falhou não pode conjurá-la nesse tempo'
        }
      })
  }),
  realilus: avisoNaMesa('bo', '✨ Realidade Ilusória: um objeto inanimado da ilusão fica real por 1 minuto. Ele não causa dano nem condições.'),
  mestretrans: comLimite('mestretrans', () => 1, {
    eco: 'ac',
    mesa: true,
    escolhas: () => [
      ['panaceia', 'Curar o marcado (ou você)'],
      ['vida', 'Reviver os Mortos no marcado'],
      ['objeto', 'Transformar um objeto'],
      ['juventude', 'Rejuvenescer']
    ],
    faz: usaAPedra
  }),
  arrogancia: {
    eco: 're',
    mesa: true,
    impede: umMarcado(18),
    faz: ({ eu, ficha }) => {
      const crt = nivelNaClasse(ficha, 'bardo') >= 14 ? 17 : 18;
      pedeCondicoes([umInimigoPerto(eu, 18).id], [], 'Conto da Arrogância', {
        ...porUmMinuto(eu),
        crt,
        nt: 'ataques com arma contra ele são críticos com ' + crt + ' a 20'
      });
    }
  },
  explosang: {
    escolhas: () => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => [String(n), n + 'º círculo']),
    faz: situacao => {
      const { eu, contas, escolha } = situacao;
      if (eu) aplicaDanoDe(eu.id, eu.id, +escolha, 'necrótico', 'Explosão Sanguínea');
      else mudaFicha(ficha => (ficha.pv.atual = Math.max(0, ficha.pv.atual - escolha)));
      COMBATE.metaPotencializada = Date.now(); // magiaPotencializada (mod/ficha/198) rola de novo os dados mais baixos
      COMBATE.potencializadaDados = Math.max(1, contas.m.int);
      mostraAviso('Explosão Sanguínea: conjure agora; o dano rola de novo até ' + COMBATE.potencializadaDados + ' dado(s).');
    }
  },
  reviravolta: { mesa: true, impede: umMarcado(36), faz: trocaIniciativa },
  redirmentor: avisoNaMesa('re', '🗡 Redirecionar: o ataque passa a mirar a criatura que dava cobertura ao ladino.'),
  circabsor: comLimite('circabsor', () => 1, {
    eco: 'ac',
    mesa: true,
    faz: ({ eu, contas }) =>
      poeZonaDoBotao(
        'Círculo de Absorção',
        { f: 'circ', m: 7.5, em: 1, lab: 'Círculo de 7,5 m' },
        eu,
        { w: ['ini'], sv: 'con', cd: cdDaClasse(contas, 'car'), dano: { expr: '4d8', tipo: 'necrótico', metade: true } },
        { em: 1, op: 1 }
      )
  })
});
Object.assign(act, {
  moteusa(botao) {
    resolveMote(botao.dataset.v);
  }
});

/* ---- regras que agem sozinhas ---- */
/* Aura da Conquista: metade do nível de paladino em psíquico no começo do turno (efeitosNoTurnoSemZonas, no aparelho do mestre) */
function auraDaConquistaFere(token, momento) {
  const paladino = momento === 'ini' && presoNaConquista(token);
  if (!paladino) return;
  const dano = Math.floor(nivelNaClasse(infoDoToken(paladino).f, 'paladino') / 2);
  aplicaDanoDe(paladino.id, token.id, dano, 'psíquico', 'Aura da Conquista', false, true);
}
/* Evasão Coordenada (Dança 14º): vale para quem tem e para os aliados a até 1,5 m que fazem a mesma salvaguarda */
function evasaoCoordenada(token, salvaguarda) {
  return (salvaguarda.dados.alvos || [])
    .map(id => MAPA.toks.get(id))
    .some(
      danca =>
        danca &&
        !opostos(danca, token) &&
        temHabilidade(infoDoToken(danca).f, 'Evasão Coordenada') &&
        !incapacitadoPor(danca) &&
        metrosEntre(danca, token) <= 1.6
    );
}
/* Coroa de Luz: desvantagem contra magia de fogo ou radiante (e a Radiância) para quem está marcado por ela */
const coroaAtrapalha = (token, { mg, nome, dano }) =>
  efeitosDoToken(token).some(e => e.n === 'Coroa de Luz') && ((mg && /fogo|radiante/i.test((dano || {}).tipo || '')) || /Radiância/i.test(nome || ''));

/* Servos Mortos-Vivos (Necromancia): os de Animar Mortos vêm mais fortes. Devolve { extra, ajusta } para mortosAnimadosCria (mod/mesa/150) */
function servosMortosVivos(ficha) {
  if (!temHabilidade(ficha, 'Servos Mortos-Vivos')) return { extra: 0, ajusta: monstro => monstro };
  const contas = calcula(ficha);
  const nivel = nivelNaClasse(ficha, 'mago');
  const daEscola2014 = subclasseDe(ficha, 'mago') === 'necromancia';
  const pv = daEscola2014 ? nivel : contas.m.int + Math.floor(nivel / 2);
  const dano = daEscola2014 ? comSinal(contas.pb) : comSinal(contas.m.int);
  const ajusta = monstro => ({ ...monstro, pv: monstro.pv + pv, ac: monstro.ac.map(a => (a.dano ? { ...a, dano: a.dano + dano } : a)) });
  // 2014: mais um cadáver; 2024: conta como um círculo acima, que são dois a mais
  return { extra: daEscola2014 ? 1 : 2, ajusta };
}

/* Raízes Golpeadoras (Árvore do Mundo 10º): +3 m com armas Pesadas ou Versáteis, só no seu turno */
function alcanceDoGolpe(ficha, arma) {
  const doGuerreiro = alcanceDaDevastacao(ficha, alcanceDoGuerreiro(ficha, arma, alcanceDaArma(arma))); // 236 e 247
  const alcance = alcanceDoGigante(ficha, alcanceDaSintonia(ficha, arma, alcanceDosTracos(ficha, alcanceDoPatrulheiro(ficha, arma, doGuerreiro)))); // 236, 241 a 243
  if (alcance.t === 'cac' && golpesDeLonge(ficha)) return { t: 'dist', r: [9, 9], base: alcance.base }; // 40-ficha/240
  if (alcance.t !== 'cac' || !ehMinhaVez() || !temHabilidade(ficha, 'Raízes Golpeadoras')) return alcance;
  const propriedades = arma.props || [];
  const serve = propriedades.some(p => /^(pesada|versatil)/.test(tiraAcentos(p).toLowerCase())) || ARMAS_DAS_RAIZES.test(armaBase(arma) || arma.nome || '');
  return serve ? { ...alcance, n: alcance.n + 3 } : alcance;
}
const ARMAS_DAS_RAIZES = /^(alabarda|glaive|lan[çc]a|machado|martelo de guerra|picareta|malho|espada (longa|grande)|montante|bord[ãa]o|tridente)/i;
