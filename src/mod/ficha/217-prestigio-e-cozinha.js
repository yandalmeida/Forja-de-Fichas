/* ---------- Classes de prestígio, Cozinheiro, Adepto e Místico: o que cada botão faz ----------
   Botões e contas em 40-ficha/217; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* ================= PETISCOS NA MESA =================
   "Servir" (usaPetisco, mod/ficha/120) age em quem recebe: o aliado marcado (ou você) ou o inimigo marcado. Cada petisco é
   { quem: 'aliado' | 'inimigo' | 'perto' | 'volta', faz(prato) }; prato = { eu, alvo, contas, expr (dado já no nível certo), n (nível), nome }.
   'perto': hostis em volta do cozinheiro; 'volta': hostis em volta do alvo. Os que não estão aqui continuam só com o texto. */
const porMin = (prato, minutos, efeito, conds = []) => pedeCondicoes([prato.alvo.id], conds, prato.nome, { ...porMinutos(prato.eu, minutos), ...efeito });
const aliadoGanha = (minutos, efeito) => ({ quem: 'aliado', faz: prato => porMin(prato, minutos, typeof efeito === 'function' ? efeito(prato) : efeito) });
/* imunidade a duas condições: um efeito para cada, porque o efeito guarda uma só */
const imuneA = (prato, minutos, condicoes) =>
  condicoes.forEach(ic => pedeCondicoes([prato.alvo.id], [], prato.nome + ' (' + nomeDaCondicao(ic) + ')', { ...porMinutos(prato.eu, minutos), ic }));
const inimigoTesta = dados => ({ quem: 'inimigo', faz: prato => testaPetisco(prato, [prato.alvo], dados(prato)) });
const testaPetisco = (prato, alvos, dados) => testeDe(prato, alvos, 'con', { nome: prato.nome, ...dados });
const FISICOS = 'concussão, cortante, perfurante';
const PETISCOS_NA_MESA = {
  'Caçarola de Cenoura': aliadoGanha(480, { nt: 'visão no escuro de 18 m (ou +18 m)' }),
  'Chá Verde': aliadoGanha(60, { nt: '+1d4 em salvaguardas de CON e em testes de INT e SAB' }),
  'Costeleta de Porco Defumada': aliadoGanha(10, { res: 'frio', ic: 'envenenado' }),
  'Cristais de Açúcar': aliadoGanha(10, ({ n }) => ({ vp: 1.5 * (1 + [5, 10, 15, 20].filter(nivel => n >= nivel).length) })),
  'Entranhas de Vaca': inimigoTesta(({ eu }) => ({ at: 'con', cond: [], ef: { ...porMinutos(eu, 10), nt: 'desvantagem em CAR e não enfeitiça ninguém' } })),
  'Gelo com Sabor': inimigoTesta(({ eu, expr }) => ({
    at: 'int',
    dano: { expr, tipo: 'frio', metade: true },
    cond: [],
    ef: { ...ateMeuProximoTurno(eu), nt: 'desvantagem em concentração' }
  })),
  'Leite de Amêndoas': inimigoTesta(({ eu }) => ({
    at: 'con',
    cond: [],
    ef: { ...porMinutos(eu, 10), nt: 'adormece em 1 minuto; acorda com dano ou sacudida' }
  })),
  'Pão Duro': inimigoTesta(({ eu, expr }) => ({
    at: 'for',
    dano: { expr, tipo: 'concussão', metade: true },
    cond: [],
    ef: { ...ateMeuProximoTurno(eu), aa: -1 }
  })),
  'Pimenta Ardida': aliadoGanha(10, { res: 'fogo', ic: 'agarrado' }),
  'Proteína Concentrada': aliadoGanha(1, ({ expr }) => ({ dm: '+' + expr, nt: '+' + expr + ' em testes de FOR' })),
  'Uvas Cristalizadas': aliadoGanha(1, ({ expr }) => ({ dm: '+' + expr, nt: '+' + expr + ' em testes de DES' })),
  'Sucos Revigorantes': { quem: 'aliado', faz: ({ eu, alvo, expr, nome }) => aplicaDanoDe(eu.id, alvo.id, rolaExpressao(expr).total, 'temp', nome, true) },
  'Mingau Encorpado': aliadoGanha(10, { cm: 17 }),
  'Chá de Camomila': { quem: 'inimigo', faz: prato => porMin(prato, 1, { dm: '-1d6' }) },
  'Folhas de Cânhamo': inimigoTesta(({ eu }) => ({ at: 'sab', cond: [], ef: { ...porUmMinuto(eu), nt: 'indiferente a todos; termina com dano' } })),
  'Cerveja Forte': aliadoGanha(1, { res: FISICOS + ' não mágico' }),
  'Língua de Hidra': aliadoGanha(1, ({ expr }) => ({ per: { e: expr, tp: 'temp', q: 'ini' }, nt: 'segunda cabeça: reação extra para oportunidade' })),
  'Torta Elemental': aliadoGanha(1, ({ alvo }) => ({ res: 'ácido, elétrico, fogo, trovejante, veneno', vv: (infoDoToken(alvo).c || {}).desl || 9 })),
  'Cauda de Dragão Cozida': aliadoGanha(1, { ca: 1, nt: 'cauda de fogo: rugido (SAB) ou ataque +8, 4d8 de fogo' }),
  'Peixe no Mel': {
    quem: 'aliado',
    faz: prato =>
      ['int', 'sab', 'car'].forEach(tk => pedeCondicoes([prato.alvo.id], [], prato.nome + ' (' + NOME_DO_ATRIBUTO[tk] + ')', { ...porUmMinuto(prato.eu), tk }))
  },
  'Purê de Pinhões': {
    quem: 'aliado',
    faz: ({ eu, alvo, nome }) => {
      const juntos = [...MAPA.toks.values()].filter(token => !opostos(token, eu) && estaDePe(token) && metrosEntre(alvo, token) <= 3.1);
      pedeCondicoes(idsDos(juntos), [], nome, { ...porUmMinuto(eu), sm: 1 });
    }
  },
  'Brotos Fedorentos': { quem: 'aliado', faz: prato => imuneA(prato, 1, ['amedrontado', 'enfeiticado']) },
  'Feijões de Inchaço': aliadoGanha(1, { tp: 'for', nt: 'dobra de tamanho' }),
  'Café Tremulante': aliadoGanha(1, { dw: 1 }),
  'Aveia Gorda': { quem: 'aliado', faz: ({ eu, alvo, nome }) => pedeCondicoes([alvo.id], [], nome, { ...ateMeuProximoTurno(eu, true), res: 'todos' }) },
  'Papa Gordurosa': inimigoTesta(({ eu, contas, expr }) => ({
    at: 'con',
    dano: { expr, tipo: 'ácido', metade: true },
    cond: ['contido'],
    ef: { ...porUmMinuto(eu), ...repeteNoFim(contas, 'con', 'con') }
  })),
  'Sais de Fogo': {
    quem: 'inimigo',
    faz: prato =>
      testaPetisco(prato, [prato.alvo, ...vizinhosDe(prato.alvo, prato.eu, 4.5)], { at: 'des', dano: { expr: prato.expr, tipo: 'fogo', metade: true } })
  },
  'Atum no Alho': inimigoTesta(({ eu }) => ({ at: 'con', cond: [], ef: { ...porUmMinuto(eu), sm: -1, nt: 'hostis a 3 m dele também' } })),
  'Cebola Rançosa': {
    quem: 'perto',
    faz: prato =>
      testaPetisco(prato, inimigosDoBotao(prato.eu, 9), {
        at: 'con',
        cond: ['paralisado'],
        ef: { src: prato.eu.id, n: 1, q: 'ini', anc: 'alvo', nt: 'depois, cego até completar 1 minuto' }
      })
  },
  'Raspadinha de Vodka': {
    quem: 'perto',
    faz: prato =>
      testaPetisco(prato, inimigosDoBotao(prato.eu, 4.5), {
        at: 'for',
        cond: [],
        ef: { src: prato.eu.id, n: 1, q: 'fim', anc: 'alvo', nt: 'arrastado para fora da neve' }
      })
  }
};
/* quem vai receber, ou o aviso do que falta: { alvo } ou { falta } */
function quemComeOPetisco(petisco, eu, ficha) {
  const { quem } = PETISCOS_NA_MESA[petisco];
  const arremessa = doCozinheiro(quem === 'aliado' ? 'sous' : 'mestrecuca', 3)(ficha);
  const alcance = arremessa ? 18 : 1.5;
  if (quem === 'aliado') {
    const falta = ajudaNaoChega(eu, alcance); // 264
    return falta ? { falta } : { alvo: aliadoOuEu(eu, alcance) };
  }
  if (quem === 'perto') return inimigosDoBotao(eu, 9).length ? { alvo: eu } : { falta: 'ninguém hostil a até 9 m.' };
  const alvo = umInimigoPerto(eu, alcance);
  return alvo ? { alvo } : { falta: 'marque (🎯) um inimigo a até ' + String(alcance).replace('.', ',') + ' m.' };
}
/* o token de quem serve, se este petisco age na mesa; senão null, e a ficha só mostra o texto */
const mesaDoPetisco = nome => (SESSAO && PETISCOS_NA_MESA[nome] && tokenDaFichaAberta()) || null;
/* ação de servir: comer é ação bônus para o Sargento, e alimentar tocando é ação bônus para o Sous Chef */
function acaoDeServir(ficha, eu, alvo) {
  if (alvo.id === eu.id && doCozinheiro('sargento', 3)(ficha)) return 'bo';
  return alvo.id !== eu.id && !opostos(alvo, eu) && metrosEntre(eu, alvo) <= 1.6 && doCozinheiro('sous', 3)(ficha) ? 'bo' : 'ac';
}
function serveNaMesa(ficha, contas, petisco, eu, alvo, gasta) {
  const n = nivelNaClasse(ficha, 'cozinheiro');
  pedeAcao(
    acaoDeServir(ficha, eu, alvo),
    economia => {
      gastaAcao(economia, eu);
      gasta();
      PETISCOS_NA_MESA[petisco[0]].faz({ eu, alvo, contas, n, nome: petisco[0], expr: petisco[4] ? window.COZ.roll(petisco[4], n) : '' });
      // Molho Secreto (Sous Chef 6º)
      if (alvo.id !== eu.id && !opostos(alvo, eu) && doCozinheiro('sous', 6)(ficha))
        aplicaDanoDe(eu.id, alvo.id, Math.max(1, contas.m.con), '', 'Molho Secreto', true);
      avisaNaMesa('🍲 ' + esc(nomeVisto(eu)) + ' serve ' + esc(petisco[0]) + (alvo.id === eu.id ? '.' : ' para ' + esc(nomeVisto(alvo)) + '.'));
    },
    { src: eu }
  );
}

/* ================= BOTÕES ================= */
/* habilidade sem contador no catálogo: conta em ficha.res, que o descanso longo zera */
const jaUsou = (ficha, id) => +(ficha.res || {})['up_' + id] || 0;
const comLimite = (id, maximo, passo) => ({
  ...passo,
  impede: situacao => (jaUsou(situacao.ficha, id) >= maximo(situacao) ? 'sem usos até o descanso longo.' : passo.impede ? passo.impede(situacao) : ''),
  faz(situacao) {
    gastaMaisUsos('up_' + id, 1);
    passo.faz(situacao);
  }
});
const vezesDeCon = ({ contas }) => Math.max(1, contas.m.con);
/* CD das manobras: 8 + proficiência + atributo-chave (manobraInfo, 40-ficha/110) */
const testeMarcial = ({ eu, ficha, contas }, alvos, dados) => {
  const { dc } = manobraInfo(ficha, contas) || { dc: 8 + contas.pb };
  pedeSalvaguarda({ alvos: idsDos(alvos), cd: dc, cond: [], src: eu.id, ...dados });
};
const manobraLivre = ({ ficha, contas }) => {
  const manobras = recursosDaFicha(ficha, contas).find(r => r.id === 'manobras');
  return manobras && usosQueSobram(ficha, manobras) > 0;
};
/* um ataque em cada inimigo em volta: gasta a ação e um espaço de manobra, e libera os ataques */
const ataquesEmVolta = metros => ({
  eco: 'ac',
  mesa: true,
  impede: situacao => (manobraLivre(situacao) ? semInimigos(metros)(situacao) : 'sem espaços de manobra.'),
  faz({ eu }) {
    const alvos = inimigosDoBotao(eu, metros);
    gastaMaisUsos('manobras', 1);
    gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + alvos.length });
    avisaNaMesa('⚔ Um ataque contra cada um: ' + esc(nomesDosTokens(alvos)) + '.');
  }
});
const recuperaManobra = () => devolveUsos('manobras', 1);
const semManobraGasta = ({ ficha }) => (+(ficha.res || {}).manobras > 0 ? '' : 'os espaços de manobra já estão cheios.');
function guiaDaLamina({ ficha, contas }) {
  const monstro = monstroSimples({
    id: 'guialamina',
    nome: 'Guia da Lâmina',
    tam: 'Miúdo',
    tipoM: 'Espírito',
    ca: 15,
    pv: Math.floor(contas.pv / 2),
    desl: 'Voo 9 m',
    at: ATRIBUTOS_COMUNS,
    res: FISICOS + ' de ataques não mágicos',
    ac: [],
    r: 'Guia de ' + (ficha.nome || 'Lâmina Eterna')
  });
  criaturaNoMapa(ficha, monstro, 'guiaDe', '#9fb7d9');
}
const pagaEspaco = circulo =>
  mudaFicha(ficha => {
    ficha.slots[circulo] = (+ficha.slots[circulo] || 0) + 1;
  });
const semEspaco = situacao => (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.');

Object.assign(PASSOS_DOS_LIVROS, {
  /* Cozinheiro */
  temperos: {
    eco: 'bo',
    mesa: true,
    impede: umAliado(1.5),
    faz: ({ eu }) =>
      avisaNaMesa('🌿 Temperos Aromáticos: ' + esc(nomeVisto(aliadosMarcados(eu, 1.5)[0])) + ' repete a salvaguarda contra enfeitiçado ou amedrontado.')
  },
  refrotunda: {
    eco: 're',
    mesa: true,
    impede: umMarcado(1.5),
    escolhas: () => [
      ['empurra', 'Empurrar 3 m e parar'],
      ['derruba', 'Derrubar']
    ],
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 1.5)], 'con', {
        at: 'des',
        nome: 'Reflexão Rotunda',
        cond: situacao.escolha === 'derruba' ? ['caido'] : [],
        ...(situacao.escolha === 'derruba' ? {} : { ef: { src: situacao.eu.id, emp: 1, mt: 3, vel0: 1, n: 1, q: 'fim', anc: 'alvo' } })
      })
  },
  suoraroma: comLimite('suoraroma', () => 1, {
    eco: 'ac',
    mesa: true,
    faz({ eu, ficha }) {
      const aliados = aliadosDoBotao(eu, 9);
      aliados.forEach(token => aplicaDanoDe(eu.id, token.id, nivelNaClasse(ficha, 'cozinheiro'), '', 'Suor Aromático', true));
      avisaNaMesa('🍲 Suor Aromático: ' + esc(nomesDosTokens(aliados)) + ' podem fazer um ataque corpo a corpo com a reação.');
    }
  }),
  arroto: comLimite('arroto', vezesDeCon, {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(3),
    faz: situacao =>
      testeDe(situacao, inimigosDoBotao(situacao.eu, 3), 'con', {
        at: 'sab',
        nome: 'Arroto Sonoro',
        cond: [],
        ef: { ...ateMeuProximoTurno(situacao.eu), due: 1 }
      })
  }),
  fedor: {
    mesa: true,
    impede: semInimigos(3),
    faz: ({ eu }) => pedeCondicoes(idsDos(inimigosDoBotao(eu, 3)), [], 'Fedor Horroroso', { ...ateMeuProximoTurno(eu), ds: '-1d4' })
  },
  pilulagas: passoNumAlvo('ac', 18, 'con', ({ eu }) => ({
    at: 'con',
    nome: 'Pílula Gasosa',
    cond: ['envenenado'],
    ef: { ...porUmaHora(eu), vel: 0.5, nt: 'se morrer em 1 hora, explode: 10d6 de energia a 3 m, DES metade' }
  })),
  intoxica: {
    mesa: true,
    faz({ eu, ficha, contas }) {
      const alvo = aliadoOuEu(eu, 18);
      const nivel = nivelNaClasse(ficha, 'cozinheiro');
      const efeito = {
        ...porUmMinuto(eu),
        ic: 'enfeiticado',
        ...(nivel >= 6 ? { vp: 3 } : {}),
        ...(nivel >= 10 ? { res: 'concussão' } : {}),
        ...(nivel >= 14 ? { dm: '+' + Math.max(1, contas.m.con) } : {}),
        nt: nivel >= 14 ? 'o dano a mais é 1×/turno; depois, ressaca' : 'depois, ressaca'
      };
      pedeCondicoes([alvo.id], [], 'Intoxicado', efeito);
      pedeCondicoes([alvo.id], [], 'Intoxicado (coragem)', { ...porUmMinuto(eu), ic: 'amedrontado' });
    }
  },
  observavital: comLimite('observavital', vezesDeCon, { mesa: true, impede: umMarcado(36), faz: revelaDefesas }),
  /* Místico */
  avatarcura: {
    mesa: true,
    faz: ({ eu, contas }) => aliadosDoBotao(eu, 9).forEach(token => aplicaDanoDe(eu.id, token.id, Math.max(1, contas.m.int), '', 'Avatar da Cura', true))
  },
  viagemsem: { mesa: true, faz: ({ eu }) => comecaTeleporte(eu, 9, 'Viagem sem Esforço') },
  /* Adepto */
  clarezabat: {
    eco: 're',
    faz() {
      const { total } = rolaExpressao('1d4');
      mostraRolagem({ label: 'Clareza de Batalha', total: '+' + total, det: 'some à sua salvaguarda de DES' });
    }
  },
  posturadef: {
    eco: 're',
    mesa: true,
    impede: ({ ficha }) => ((ficha.man || {}).post ? '' : 'adote uma postura primeiro.'),
    escolhas: () => [
      ['for', 'Força'],
      ['des', 'Destreza']
    ],
    faz: ({ eu, escolha }) =>
      pedeCondicoes([eu.id], [], 'Postura Defensiva', { src: eu.id, tp: escolha, n: 1, q: 'fim', anc: 'src', nt: 'num só teste ou salvaguarda' })
  },
  /* Cavaleiro Protetor do Rubi */
  recdivinarubi: { eco: 'bo', impede: semManobraGasta, faz: recuperaManobra },
  impulsodiv: {
    mesa: true,
    escolhas: () => [
      ['bo', 'Mais uma ação bônus'],
      ['re', 'Mais uma reação']
    ],
    faz: ({ eu, escolha }) => gravaEconomia(eu, { [escolha]: undefined })
  },
  /* Lâmina da Tempestade Sanguinária */
  ricorelamp: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + 1 })
  },
  ventosang: ataquesEmVolta(3),
  laminatemp: ataquesEmVolta(6),
  olhotemp: emMim('', 'Olho da Tempestade', ateMeuProximoTurno, {
    tp: 'des',
    nt: 'desvantagem para ataques à distância contra você; reação para atacar quem se afasta'
  }),
  chuvasangue: {
    mesa: true,
    impede: umMarcado(36),
    faz({ eu }) {
      const alvo = umInimigoPerto(eu, 36);
      const antes = efeitosDoToken(alvo).find(efeito => efeito.n === 'Chuva de Sangue');
      const quanto = antes && antes.per ? +antes.per.e + 1 : 1;
      if (antes) encerraEfeito(alvo, 'Chuva de Sangue');
      pedeCondicoes([alvo.id], [], 'Chuva de Sangue', { src: eu.id, per: { e: String(quanto), tp: '', q: 'ini' } });
    }
  },
  /* Lâmina Eterna */
  guialamina: { mesa: true, faz: guiaDaLamina },
  treinoeterno: {
    mesa: true,
    faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Treinamento Eterno', { ...porUmMinuto(eu), da: '+' + Math.max(1, contas.m.int) })
  },
  treinomanobra: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (comEfeito(situacao.eu, 'Treinamento Eterno') ? semManobraGasta(situacao) : 'ative o Treinamento Eterno primeiro.'),
    faz: recuperaManobra
  },
  perspdef: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu, contas }) =>
      pedeCondicoes([eu.id], [], 'Perspicácia Defensiva', { ...ateMeuProximoTurno(eu), ca: Math.max(1, contas.m.int), nt: 'só contra o próximo ataque' })
  },
  persptat: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Perspicácia Tática', { ...ateMeuProximoTurno(eu), ac: 1 })
  },
  /* Mago da Fênix de Jade */
  colerarc: {
    eco: 'bo',
    mesa: true,
    impede: semEspaco,
    escolhas: espacosDeMagia,
    faz({ eu, escolha }) {
      pagaEspaco(escolha);
      pedeCondicoes([eu.id], [], 'Cólera Arcana', { src: eu.id, aa: 1, dm: '+' + escolha + 'd8', uma: 1, n: 1, q: 'fim', anc: 'src', nt: 'num só ataque' });
    }
  },
  passarofogo: {
    mesa: true,
    impede: semEspaco,
    escolhas: espacosDeMagia,
    faz({ eu, escolha }) {
      pagaEspaco(escolha);
      mudaFicha(ficha => (ficha.passaroDeFogo = +escolha));
      pedeCondicoes([eu.id], [], 'Pássaro de Fogo', {
        ...porUmMinuto(eu),
        res: 'fogo',
        nt: 'aura de ' + escolha + 'd4 de fogo; soma o atributo no seu dano de fogo'
      });
    }
  },
  passarofere: {
    mesa: true,
    impede: ({ eu }) =>
      !comEfeito(eu, 'Pássaro de Fogo') ? 'ative a Postura do Pássaro de Fogo primeiro.' : marcadosSemMim(eu).length ? '' : 'marque (🎯) quem está na aura.',
    faz({ eu, ficha }) {
      const { total } = rolaExpressao(ficha.passaroDeFogo + 'd4');
      marcadosSemMim(eu).forEach(token => aplicaDanoDe(eu.id, token.id, total, 'fogo', 'Pássaro de Fogo'));
    }
  },
  imolacao: {
    eco: 'ac',
    mesa: true,
    faz({ eu }) {
      const { total } = rolaExpressao('10d6');
      const atingidos = [...MAPA.toks.values()].filter(token => token.id !== eu.id && estaDePe(token) && metrosEntre(eu, token) <= 6.1);
      atingidos.forEach(token => aplicaDanoDe(eu.id, token.id, total, 'fogo', 'Imolação Esmeralda'));
      avisaNaMesa('🔥 Imolação Esmeralda: ' + total + ' de fogo. O mago renasce em ' + sorteiaFace(6) + ' rodada(s).');
    }
  },
  /* Mestre da Garra Sangrenta */
  bestial: {
    eco: 'bo',
    mesa: true,
    faz({ eu }) {
      ligaNaFicha('bestial', true);
      pedeCondicoes([eu.id], [], 'Transformação Bestial', { ...porUmMinuto(eu), nt: 'FOR 17 e dois ataques de garra por ação' });
    }
  },
  bote: {
    mesa: true,
    impede: umMarcado(3),
    faz: situacao => testeMarcial(situacao, [umInimigoPerto(situacao.eu, 3)], { at: 'for', nome: 'Ataque de Bote', cond: ['caido'] })
  },
  /* Ninja do Sol Sombrio */
  toquesol: {
    mesa: true,
    impede: ({ eu }) => (inimigosDoBotao(eu, 1.5).length ? '' : 'ninguém hostil a até 1,5 m.'),
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      const alvo = umInimigoPerto(eu, 1.5) || inimigosDoBotao(eu, 1.5)[0];
      const dado = nivelNaClasse(ficha, 'solsombrio') >= 6 ? '1d8' : '1d6';
      const dano = Math.max(1, rolaExpressao(dado + comSinal(contas.m.des)).total);
      if (!ataqueDoBotao(situacao, alvo, { nome: 'Toque do Sol Sombrio', atributo: 'des', dano: String(dano), tipo: 'necrótico' })) return;
      aplicaDanoDe(eu.id, aliadoOuEu(eu, 18).id, dano, '', 'Toque do Sol Sombrio', true);
    }
  },
  raiosol: {
    mesa: true,
    impede: umMarcado(36),
    faz: situacao => fereUm(situacao, '2d6' + comSinal(situacao.contas.m.sab), 'fogo', 'Chama do Sol Sombrio')
  },
  luzescuridao: passoDeSalvaguarda('', 18, 'sab', ({ eu }) => ({
    at: 'con',
    nome: 'Luz Dentro da Escuridão',
    cond: ['cego'],
    ef: { src: eu.id, nt: 'o livro não diz até quando: o mestre encerra' }
  })),
  equilibriosol: emMim('bo', 'Equilíbrio entre Luz e Escuridão', porUmMinuto, { imu: 'veneno', ic: 'envenenado', nt: 'os seus ataques drenam PV máximo' }),
  /* Sentinela da Pedra Profunda */
  colisao: {
    mesa: true,
    impede: semInimigos(3),
    faz: ({ eu }) =>
      pedeSalvaguarda({ alvos: idsDos(inimigosDoBotao(eu, 3)), at: 'des', cd: 15, nome: 'Colisão da Grande Montanha', cond: ['caido'], src: eu.id })
  },
  maldpedra: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(36),
    faz: situacao =>
      testeMarcial(situacao, [umInimigoPerto(situacao.eu, 36)], { at: 'sab', nome: 'Maldição da Pedra', cond: ['contido'], ef: { src: situacao.eu.id } })
  },
  dentedragao: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(18, 'marque (🎯) quem está no pilar, a até 18 m.'),
    // o livro não diz a largura do pilar: 1,5 m de raio (dá para mudar no 🎯 da ficha)
    area: { f: 'circ', m: 1.5, lab: 'Pilar de 1,5 m de raio, a até 18 m', alcance: 18 },
    faz: situacao => testeMarcial(situacao, marcadosNoAlcance(situacao.eu, 18), { at: 'des', nome: 'Dente do Dragão', cond: ['caido'] })
  },
  dragaopedra: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(18),
    faz: situacao =>
      testeMarcial(situacao, inimigosDoBotao(situacao.eu, 18), {
        at: 'des',
        nome: 'Despertar o Dragão de Pedra',
        dano: { expr: '12d6', tipo: '', metade: false },
        cond: ['caido']
      })
  },
  /* épicas */
  sugestaodiab: passoNumAlvo('ac', 9, 'car', ({ eu }) => ({
    at: 'sab',
    nome: 'Sugestão Diabólica',
    cond: ['enfeiticado'],
    ef: { src: eu.id, nt: 'segue a sugestão' }
  })),
  mantra: { escolhas: () => Object.entries(MANTRAS), faz: guardaNaFicha('mantra') },
  morfica: {
    eco: 'bo',
    mesa: true,
    escolhas: () => [
      ['garras', 'Garras: 1d10'],
      ['laminas', 'Lâminas: 2d4'],
      ['carapaca', 'Escudo carapaça: +3 na CA']
    ],
    faz({ eu, escolha }) {
      if (escolha === 'carapaca') return pedeCondicoes([eu.id], [], 'Escudo carapaça', { ...porUmMinuto(eu), ca: 3 });
      mudaFicha(ficha => (ficha.armaMorfica = escolha));
      pedeCondicoes([eu.id], [], ARMAS_MORFICAS[escolha][0], porUmMinuto(eu));
    }
  },
  curamorfica: { eco: 'ac', faz: situacao => recebeDoLivro(situacao, 20, 'Cura Mórfica') }
});

/* fim do combate e descansos: solta o que durava 1 minuto */
function descansoDoPrestigio(ficha) {
  delete ficha.armaMorfica;
  delete ficha.passaroDeFogo;
  if ((ficha.dmgX || {}).bestial) ficha.dmgX = { ...ficha.dmgX, bestial: false };
}

/* Reorganização Estrutural (Guerramorfo 2º) e Endurecido (Burilado 2º), em danoQuePassa (mod/mesa/131) */
function reducaoDoPrestigio(ficha, tipo) {
  if (naClasse('guerramorfo', 2)(ficha)) return 1;
  if (!naClasse('burilado', 2)(ficha) || /m[áa]gic/i.test(String(tipo || ''))) return 0;
  const tipos = tiposDe(tipo);
  return tipos.length && tipos.every(t => DANOS_FISICOS.includes(t)) ? 3 : 0;
}
