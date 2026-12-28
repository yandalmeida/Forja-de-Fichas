/* ================= NOVOS ARQUÉTIPOS: PALADINO =================
   As auras dos seis juramentos e o que os botões de 40-ficha/240 fazem. */
const cdDoPaladino = contas => cdDaClasse(contas, 'car');
const ehProfano = token => /^(corruptor|[íi]nfero|morto-vivo)/i.test(tipoDaCriatura(token) || '');

/* ---- auras (7º): 3 m, 9 m no 18º ----
   Devolve o token do paladino cuja aura alcança este token, ou null. A quem cada uma serve: */
const QUEM_A_AURA_PEGA = { danacao: 'inimigos', ordenacao: 'inimigos', equilibrio: 'todos', liberdade: 'aliados', misericordia: 'aliados' };
function auraDoJuramento(token, chave) {
  if (!SESSAO || !MAPA.toks || !token || token.x == null) return null;
  const quem = QUEM_A_AURA_PEGA[chave];
  const alcanca = paladino => {
    const { f: ficha, pv } = infoDoToken(paladino);
    if (!ficha || !doJuramento(chave, 7)(ficha) || (pv && pv[0] <= 0) || incapacitadoPor(paladino)) return false;
    if (planoDe(paladino) !== planoDe(token)) return false;
    if (quem !== 'todos' && opostos(paladino, token) !== (quem === 'inimigos')) return false;
    return metrosEntre(paladino, token) <= (nivelNaClasse(ficha, 'paladino') >= 18 ? 9.1 : 3.1);
  };
  return [...MAPA.toks.values()].find(alcanca) || null;
}
/* Danação: a imunidade ao medo cai para quem tem ND até o nível do paladino (imuneCondicao, mod/mesa/060) */
function auraDeDanacaoVence(token) {
  const { mon: monstro } = infoDoToken(token);
  const paladino = monstro && auraDoJuramento(token, 'danacao');
  return !!paladino && ndEmNumero(monstro.nd) <= nivelNaClasse(infoDoToken(paladino).f, 'paladino');
}
/* vantagem, desvantagem e penalidade nas salvaguardas (ajusteDaSalvaguarda, mod/mesa/130) */
const PRISOES = ['agarrado', 'contido', 'paralisado'];
function juramentosNaSalvaguarda(token, dados, vantagem) {
  const condicoes = dados.cond || [];
  if (condicoes.some(condicao => PRISOES.includes(condicao)) && auraDoJuramento(token, 'liberdade')) vantagem.v.push('Aura de Libertação');
  const paladino = condicoes.includes('amedrontado') && auraDoJuramento(token, 'danacao');
  if (!paladino) return;
  vantagem.dd.push(['-' + Math.max(1, calcula(infoDoToken(paladino).f).m.car), 'Aura de Danação']);
  const imune = /amedrontad/i.test((infoDoToken(token).mon || {}).imuC || '');
  if (imune && auraDeDanacaoVence(token)) vantagem.v.push('imune ao medo fora da aura');
}
/* Equidade: ninguém tem resistência, e a imunidade vira resistência (defesasDoToken, mod/ficha/120) */
function auraDeEquidadeTira(token, defesas) {
  if (!defesas.some(defesa => defesa.tp !== 'vul') || !auraDoJuramento(token, 'equilibrio')) return defesas;
  return defesas.filter(defesa => defesa.tp !== 'res').map(defesa => (defesa.tp === 'imu' ? { ...defesa, tp: 'res', n: 'Aura de Equidade' } : defesa));
}
/* Resiliência: quem cai a 0 PV já fica estável (quedaDosLivros, mod/ficha/208) */
function quedaNaAura(ficha) {
  if (!auraDoJuramento(SESSAO && meuTokenNaCena(), 'misericordia')) return null;
  ficha.morte = { s: 3, f: 0 };
  return { hp: 0, tx: 'Aura de Resiliência: caiu, mas está estável' };
}
/* Vontade Indomável (Ordenação 15º): magias que mandam no alvo não o afetam (foraDasBarreiras, mod/mesa/130) */
const MAGIAS_QUE_MANDAM =
  /^(comando|confus[ãa]o|coroa da loucura|dominar |riso histérico|sugest[ãa]o|enfeiti[çc]ar|compuls[ãa]o|miss[ãa]o|dan[çc]a irresist[íi]vel|antagonizar|modificar mem[óo]ria)/i;
function foraDaVontade(pedido, alvos) {
  if (!MAGIAS_QUE_MANDAM.test(pedido.nome || '')) return alvos;
  const firme = id => {
    const { f: ficha } = infoDoToken(MAPA.toks.get(id));
    return !!ficha && doJuramento('ordenacao', 15)(ficha);
  };
  const firmes = alvos.filter(firme);
  if (firmes.length)
    avisaNaMesa('🛡 Vontade Indomável: ' + esc(pedido.nome) + ' não afeta ' + firmes.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ') + '.');
  return alvos.filter(id => !firmes.includes(id));
}

/* ---- Danação ---- */
const LAMINA_AMALDICOADA = 'Lâmina Amaldiçoada';
/* depois do dano de um ataque com a arma encantada (depoisDoDanoDosLivros, mod/ficha/208) */
function laminaAmaldicoaQuemAcerta(pendente, eu) {
  const [alvo] = pendente.alvos || [];
  const encanto = pendente.atq && MAPA.toks.has(alvo) && efeitosDoToken(eu).find(efeito => efeito.n === LAMINA_AMALDICOADA && efeito.src === eu.id);
  if (!encanto || !String(pendente.rotulo || pendente.label || '').includes(encanto.nt)) return;
  tiraEfeitoPeloNome(MAPA.toks.get(alvo), 'Golpe amaldiçoado');
  pedeCondicoes([alvo], [], 'Golpe amaldiçoado', { ...ateMeuProximoTurno(eu, true), da: '-1d6', dm: '-1d6' });
}
/* rep.longe: só repete a salvaguarda quem está longe da fonte ou não a vê (virada do turno, mod/mesa/070) */
function podeRepetirAgora(token, efeito) {
  const fonte = efeito.rep.longe && MAPA.toks.get(efeito.src);
  return !fonte || metrosEntre(fonte, token) > efeito.rep.longe + 0.1 || condicoesDe(token).includes('cego');
}
function paralisaDeMedo({ eu, contas }) {
  const cd = cdDoPaladino(contas);
  pedeSalvaguarda({
    ...{ alvos: [umInimigoPerto(eu, 3).id], at: 'sab', cd, nome: 'Medo Paralisante', cond: ['amedrontado'], src: eu.id },
    ef: {
      ...porUmMinuto(eu),
      rep: { at: 'sab', cd, q: 'fim', longe: 3 },
      // parado até alguém o atacar (uma), e só enquanto tiver medo
      mais: { ...porUmMinuto(eu), rot: ' (parado)', vel0: 1, uma: 1, seCond: 'amedrontado' }
    }
  });
}
const aliadosDele = alvo =>
  [...MAPA.toks.values()].filter(token => token.id !== alvo.id && !opostos(token, alvo) && estaDePe(token) && metrosEntre(token, alvo) <= 9.1);
function despertaPesadelo({ eu, contas, escolha }) {
  const alvo = umInimigoPerto(eu, 18);
  const cd = cdDoPaladino(contas);
  pedeSalvaguarda({
    ...{ alvos: [alvo.id], at: 'sab', cd, nome: 'Pesadelo Interior', cond: ['amedrontado'], src: eu.id },
    dano: { expr: '4d10', tipo: 'psíquico', metade: true, mg: 1 },
    // o medo é do aliado escolhido: é dele que o alvo não consegue se aproximar
    ef: { src: escolha, n: 10, q: 'fim', anc: 'alvo', per: { q: 'ini', e: '2d10', tp: 'psíquico' }, rep: { at: 'sab', cd, q: 'fim' } }
  });
}
const comMedoOuMarcados = eu => [...MAPA.toks.values()].filter(token => token.id !== eu.id && (MAPA.alvos.has(token.id) || comMedoDeMim(eu, token)));

/* ---- Equilíbrio ---- */
const COMBATE_SINGULAR = 'Combate Singular';
const rivalNoDuelo = token => (efeitosDoToken(token).find(efeito => efeito.n === COMBATE_SINGULAR) || {}).src || '';
const emDuelo = (atacante, alvo) => !!atacante && !!alvo && rivalNoDuelo(atacante) === alvo.id;
/* metade do dano entre um dos dois e qualquer outra criatura (ajustaDano14A, mod/ficha/202) */
function dueloReduz(alvo, origem, valor) {
  const atacante = origem && MAPA.toks.get(origem);
  if (!atacante || !alvo || atacante.id === alvo.id || valor < 2 || emDuelo(atacante, alvo)) return valor;
  if (!rivalNoDuelo(atacante) && !rivalNoDuelo(alvo)) return valor;
  avisaNaMesa('⚖ Combate Singular: metade do dano entre ' + esc(nomeVisto(atacante)) + ' e ' + esc(nomeVisto(alvo)) + '.');
  return Math.floor(valor / 2);
}
function equilibraAVida(situacao) {
  const { eu, contas } = situacao;
  const nome = 'Trazer o Equilíbrio';
  const alvo = umInimigoPerto(eu, 1.5);
  if (!ataqueDoBotao(situacao, alvo, { nome, atributo: 'car' })) return;
  const [meusPv, meuMaximo] = infoDoToken(eu).pv;
  aplicaDanoDe(eu.id, eu.id, Math.floor(meuMaximo / 2) - meusPv, '', nome, true);
  const resistiu = rolaSalvaguardaNaHora(alvo, 'con', cdDoPaladino(contas));
  avisaNaMesa('⚖ ' + nome + ': ' + esc(nomeVisto(alvo)) + ' faz CON, ' + esc(resistiu.tx) + (resistiu.ok ? ': passou.' : ': falhou.'));
  if (resistiu.ok) return fereUm(situacao, '10d6', 'necrótico', nome);
  const [pvDele, maximoDele] = infoDoToken(alvo).pv || [0, 0];
  const metade = Math.floor(maximoDele / 2);
  if (pvDele > metade) aplicaDanoDe(eu.id, alvo.id, pvDele - metade, '', nome);
  pedeCondicoes([alvo.id], [], nome, { src: eu.id, livre: 1, nt: 'máximo de PV pela metade: ' + metade });
}

/* ---- Liberdade ---- */
const MANTO_ANARQUICO = 'Manto Anárquico';
/* no começo do turno do dono (virada do turno, mod/mesa/070): o efeito novo entra depois que o antigo saiu */
function giraOManto(token, momento) {
  if (momento !== 'ini' || !comEfeito(token, MANTO_ANARQUICO) || incapacitadoPor(token)) return;
  const valor = sorteiaFace(6);
  const naDefesa = valor % 2 === 1;
  const efeito = naDefesa ? { ca: valor } : { da: String(valor), nt: 'só corpo a corpo' };
  setTimeout(() => pedeCondicoes([token.id], [], 'Manto: ' + (naDefesa ? 'defesa' : 'ataque'), { src: token.id, n: 1, q: 'ini', anc: 'src', ...efeito }), 800);
  avisaNaMesa('🌀 Manto Anárquico: 1d6 = ' + valor + ', +' + valor + (naDefesa ? ' na CA.' : ' nos ataques corpo a corpo.'));
}
const QUE_O_TOQUE_TIRA = ['amedrontado', 'atordoado', 'enfeiticado', 'contido', 'paralisado'];
const quemEuToco = (eu, metros = 1.5) => aliadosMarcados(eu, metros)[0] || eu;
const condicoesNoToque = ({ eu }) =>
  condicoesDe(quemEuToco(eu))
    .filter(condicao => QUE_O_TOQUE_TIRA.includes(condicao))
    .map(condicao => [condicao, nomeDaCondicao(condicao)]);
function libertaComToque({ eu, escolha }) {
  const alvo = quemEuToco(eu);
  restauraCondicao(alvo.id, escolha, 'Toque Libertador');
  setTimeout(() => pedeCondicoes([alvo.id], [], 'Toque Libertador', { ...porUmMinuto(eu), ic: escolha }), 400);
}
const VIAGENS = { teletransporte: 'Teletransporte', planar: 'Viagem Planar' };
function viajaPelosMundos(situacao) {
  const { eu, ficha, escolha } = situacao;
  const nome = 'Viajar pelos Mundos';
  gastaEspacoDe(5);
  if (VIAGENS[escolha]) return avisaNaMesa('🌍 ' + nome + ': ' + esc(ficha.nome || nomeVisto(eu)) + ' conjura ' + VIAGENS[escolha] + '.');
  poeCriaturaDoLivro(situacao, nome, { semConc: true });
}

/* ---- Misericórdia e Pureza: o dano das armas ---- */
/* troca o tipo do dano da arma e evita matar (efeitoDanoMuda, mod/mesa/060). Magia não passa por aqui */
function armaDosJuramentos(pendente, atacante, partes) {
  if (/^ms/.test(pendente.fl || '')) return;
  const encanto = efeitosDoToken(atacante).find(efeito => efeito.armaTp);
  if (!encanto) return;
  const alvos = pendente.alvos.map(id => MAPA.toks.get(id)).filter(Boolean);
  const troca = tipo => String(tipo || '').replace(/^[^;]*/, encanto.armaTp);
  const lista = partes();
  if (encanto.semMatar) {
    lista.forEach(parte => (parte[1] = troca(parte[1])));
    if (alvos.length === 1 && ehMortoVivo(alvos[0])) lista.push(['1d6', encanto.armaTp]);
    if (!alvos.some(ehMortoVivo)) pendente.nl = 1;
  } else lista[0] = [lista[0][0], troca(lista[0][1])];
  pendente.label += ' · ' + encanto.n;
}
const GUARDIAO_DA_VIDA = 'Guardião da Vida';
/* o paladino perde os mesmos PV que o protegido perdeu com dano físico */
function guardiaoSofre(token, valor, tipo) {
  const guarda = valor > 0 && efeitosDoToken(token).find(efeito => efeito.n === GUARDIAO_DA_VIDA && efeito.res && efeito.src !== token.id);
  if (!guarda || !MAPA.toks.has(guarda.src) || !tiposDe(tipo).some(t => DANOS_FISICOS.includes(t))) return;
  aplicaDanoDe(guarda.src, guarda.src, valor, '', GUARDIAO_DA_VIDA);
}
function guardaAVida({ eu, contas }) {
  const alvo = tokensMarcados()[0];
  const fisico = DANOS_FISICOS.join(', ');
  if (!opostos(alvo, eu)) return pedeCondicoes([alvo.id], [], GUARDIAO_DA_VIDA, { ...porUmMinuto(eu), res: fisico });
  const cd = cdDoPaladino(contas);
  const ef = { ...porUmMinuto(eu), vul: fisico, rep: { at: 'car', cd, q: 'fim' } };
  pedeSalvaguarda({ alvos: [alvo.id], at: 'car', cd, nome: GUARDIAO_DA_VIDA, cond: [], ef, src: eu.id });
}
function sacrificaSe({ eu, contas }) {
  const nome = 'Sacrifício do Mártir';
  const cura = rolaExpressao('10d8').total;
  const aliados = emRoda(eu, 9).filter(token => !opostos(token, eu) && !/^(morto-vivo|constructo)/i.test(tipoDaCriatura(token) || ''));
  aliados.forEach(token => aplicaDanoDe(eu.id, token.id, cura, '', nome, true));
  const profanos = emRoda(eu, 9).filter(ehProfano);
  if (profanos.length)
    pedeSalvaguarda({
      ...{ alvos: idsDos(profanos), at: 'des', cd: cdDoPaladino(contas), nome, cond: [], src: eu.id },
      dano: { expr: '10d8', tipo: 'radiante', metade: true, mg: 1 }
    });
  aplicaDanoDe(eu.id, eu.id, rolaExpressao('10d8').total, '', nome);
  avisaNaMesa('✨ ' + nome + ': os aliados a até 9 m recuperam ' + cura + ' PV.');
}
const emRoda = (eu, metros) => [...MAPA.toks.values()].filter(token => token.id !== eu.id && metrosEntre(eu, token) <= metros + 0.1);

/* ---- Ordenação ---- */
const PROIBICOES = {
  calado: ['Calado: não fala nem conjura com voz', { nt: 'não fala nem conjura magia com componente verbal' }],
  parado: ['Parado: contido', {}],
  quieto: ['Quieto: não ataca nem conjura com gestos', { nt: 'não ataca nem conjura magia com componente gestual' }]
};
function proibe({ eu, contas, escolha }) {
  const cd = cdDoPaladino(contas);
  pedeSalvaguarda({
    ...{ alvos: [umInimigoPerto(eu, 18).id], at: 'car', cd, nome: 'Proibição Imperiosa', src: eu.id },
    cond: escolha === 'parado' ? ['contido'] : [],
    ef: { ...porUmMinuto(eu), livre: 1, rep: { at: 'car', cd, q: 'fim' }, ...PROIBICOES[escolha][1] }
  });
}

/* ---- Pureza ---- */
const AURA_DE_INTEGRIDADE = 'Aura de Integridade';
const raioDoPaladino = ficha => (nivelNaClasse(ficha, 'paladino') >= 18 ? 9 : 3);
function barraImpuro({ eu, ficha, contas }) {
  const alvo = umInimigoPerto(eu, 18);
  const raio = raioDoPaladino(ficha);
  pedeSalvaguarda({
    ...{ alvos: [alvo.id], at: 'car', cd: cdDoPaladino(contas), nome: AURA_DE_INTEGRIDADE, cond: [], src: eu.id },
    ...(ehProfano(alvo) ? { des: [alvo.id], desN: 'corruptor ou morto-vivo' } : {}),
    ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo', ja: 1, livre: 1, nt: 'não chega a menos de ' + raio + ' m do paladino' },
    efOk: { src: eu.id, livre: 1, nt: 'livre da aura até o paladino fazer um descanso curto' }
  });
}
function disparaFlechaAssassina(situacao) {
  const { eu, contas } = situacao;
  const nome = 'Flecha Assassina';
  const alvo = umInimigoPerto(eu, 180);
  if (!golpeDeArma(situacao, alvo, armaEscolhida(situacao), nome)) return;
  const resistiu = rolaSalvaguardaNaHora(alvo, 'con', cdDoPaladino(contas));
  avisaNaMesa('🏹 ' + nome + ': ' + esc(nomeVisto(alvo)) + ' faz CON, ' + esc(resistiu.tx) + (resistiu.ok ? ': passou.' : ': falhou e cai.'));
  if (resistiu.ok) return fereUm(situacao, ehProfano(alvo) ? '8d10' : '6d10', 'radiante', nome);
  pedeCondicoes([alvo.id], [], nome, { src: eu.id, zera: 1, livre: 1 });
}

Object.assign(PASSOS_DOS_LIVROS, {
  laminamaldicao: {
    eco: 'ac',
    mesa: true,
    impede: pedeArma(() => true, 'uma arma'),
    escolhas: comArmas(() => true),
    faz: situacao => pedeCondicoes([situacao.eu.id], [], LAMINA_AMALDICOADA, { ...porUmMinuto(situacao.eu), livre: 1, nt: armaEscolhida(situacao).nome })
  },
  medoparalisa: { eco: 'ac', mesa: true, impede: umMarcado(3), faz: paralisaDeMedo },
  pesadelo: {
    eco: 'ac',
    mesa: true,
    impede: situacao => umMarcado(18)(situacao) || (aliadosDele(umInimigoPerto(situacao.eu, 18)).length ? '' : 'o alvo precisa de um aliado dele a até 9 m.'),
    escolhas: ({ eu }) => aliadosDele(umInimigoPerto(eu, 18)).map(token => [token.id, 'Medo de ' + nomeVisto(token)]),
    faz: despertaPesadelo
  },
  medorecorre: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (comMedoOuMarcados(eu).length ? '' : 'ninguém tem medo de você agora: marque (🎯) quem já teve.'),
    faz: ({ eu }) => pedeCondicoes(idsDos(comMedoOuMarcados(eu)), [], 'Medo Recorrente', { ...porUmMinuto(eu), aa: -1, tkn: ATRIBUTOS.join(' ') })
  },
  combsingular: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz({ eu }) {
      const alvo = umInimigoPerto(eu, 18);
      const minuto = { n: 10, q: 'ini', anc: 'alvo', livre: 1, nt: 'vantagem entre os dois; metade do dano com os outros' };
      pedeCondicoes([alvo.id], [], COMBATE_SINGULAR, { ...minuto, src: eu.id });
      pedeCondicoes([eu.id], [], COMBATE_SINGULAR, { ...minuto, src: alvo.id });
    }
  },
  sacrifglorioso: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (aliadosDoBotao(eu, 9).some(token => token.id !== eu.id) ? '' : 'nenhum aliado a até 9 m.'),
    faz({ eu }) {
      const nome = 'Sacrifício Glorioso';
      const aliados = aliadosDoBotao(eu, 9).filter(token => token.id !== eu.id);
      pedeCondicoes(idsDos(aliados), [], nome, { ...porUmMinuto(eu), per: { q: 'fim', e: '2', cura: 1 }, nt: 'só a até 9 m do paladino' });
      pedeCondicoes([eu.id], [], nome, { ...porUmMinuto(eu), per: { q: 'fim', e: '1d4' } });
    }
  },
  trazequilibrio: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const [atual, maximo] = infoDoToken(situacao.eu).pv || [0, 0];
      return atual < maximo / 2 ? umMarcado(1.5)(situacao) : 'só com menos da metade dos seus PV.';
    },
    faz: equilibraAVida
  },
  mantoanarquico: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], MANTO_ANARQUICO, { ...porUmMinuto(eu), livre: 1, nt: '1d6 no começo do turno: ímpar na CA, par no ataque' })
  },
  toquelivre: {
    // em si mesmo, funciona até sem poder agir: não passa pela conferência da ação
    eco: ({ eu }) => (quemEuToco(eu).id === eu.id && incapacitadoPor(eu) ? null : 'ac'),
    mesa: true,
    impede: situacao => (condicoesNoToque(situacao).length ? '' : 'nem você nem o aliado marcado (🎯) tem uma condição que o toque tire.'),
    escolhas: condicoesNoToque,
    faz: libertaComToque
  },
  viajamundos: {
    eco: 'ac',
    mesa: true,
    impede: pedeEspacoDe(5),
    escolhas: () => [...Object.entries(VIAGENS), ...criaturasAte(['Besta', 'Celestial', 'Fada'], 10)],
    faz: viajaPelosMundos
  },
  atqmisericord: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([...new Set([eu.id, ...idsDos(aliadosDoBotao(eu, 9))])], [], 'Ataque Misericordioso', {
        ...{ ...porUmMinuto(eu), livre: 1, armaTp: 'radiante', semMatar: 1, nt: '+1d6 em mortos-vivos; não mata' }
      })
  },
  guardiaovida: {
    eco: 'ac',
    mesa: true,
    impede({ eu }) {
      const [alvo, outro] = tokensMarcados();
      const serve = alvo && !outro && alvo.id !== eu.id && metrosEntre(eu, alvo) <= 1.6 && (!opostos(alvo, eu) || ehMortoVivo(alvo));
      return serve ? '' : 'marque (🎯) um aliado ou um morto-vivo a até 1,5 m.';
    },
    faz: guardaAVida
  },
  virtudevida: {
    eco: 'ac',
    mesa: true,
    faz({ eu, ficha }) {
      const alvo = quemEuToco(eu, 18);
      aplicaDanoDe(eu.id, alvo.id, 70, '', 'Curar', true);
      tiraCondicoesDaCura(alvo, 'curar', { ficha, magia: { nome: 'Curar' } });
    }
  },
  martir: { eco: 'ac', mesa: true, faz: sacrificaSe },
  incentivagrupo: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (aliadosDoBotao(eu, 9).some(token => token.id !== eu.id) ? '' : 'nenhum aliado a até 9 m.'),
    faz({ eu, contas }) {
      const aliados = aliadosDoBotao(eu, 9).filter(token => token.id !== eu.id);
      pedeCondicoes(idsDos(aliados), [], 'Incentivar o Grupo', { ...porUmMinuto(eu), dm: String(Math.max(1, contas.m.car)) });
    }
  },
  proibicao: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    escolhas: () => Object.entries(PROIBICOES).map(([chave, [nome]]) => [chave, nome]),
    faz: proibe
  },
  sentencamorte: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 18);
      if (!alvo) return umMarcado(18)(situacao);
      const { pv } = infoDoToken(alvo);
      return pv && pv[0] > 100 ? 'o alvo está forte demais: só com 100 PV ou menos.' : '';
    },
    faz({ eu, contas }) {
      const ef = { src: eu.id, zera: 1, livre: 1 };
      pedeSalvaguarda({ alvos: [umInimigoPerto(eu, 18).id], at: 'car', cd: cdDoPaladino(contas), nome: 'Sentença de Morte', cond: [], ef, src: eu.id });
    }
  },
  golpelonge: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu, ficha }) =>
      pedeCondicoes([eu.id], [], 'Golpes Longínquos', {
        ...{ ...porUmMinuto(eu), livre: 1, armaTp: 'energia', nt: 'corpo a corpo a até 9 m, como ataque à distância' },
        ...(doJuramento('pureza', 15)(ficha) ? { vv: 15 } : {})
      })
  },
  mantempureza: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Manter a Pureza', { ...porUmMinuto(eu), livre: 1, nt: 'magias benéficas de toque e Cura pelas Mãos a até 9 m' })
  },
  curapureza: {
    mesa: true,
    faz: ({ eu, contas }) => aplicaDanoDe(eu.id, quemEuToco(eu, 180).id, Math.max(1, contas.m.car), '', 'Manter a Pureza', true)
  },
  barraimpuro: {
    mesa: true,
    impede(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 18);
      if (!alvo) return umMarcado(18)(situacao);
      if (/^celestial/i.test(tipoDaCriatura(alvo) || '')) return 'celestiais passam.';
      return comEfeito(alvo, AURA_DE_INTEGRIDADE + ' (passou)') ? 'ele já passou: livre até o seu descanso curto.' : '';
    },
    faz: barraImpuro
  },
  flechaassassina: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 180);
      if (alvo && /^celestial/i.test(tipoDaCriatura(alvo) || '')) return 'não funciona contra celestiais.';
      return umMarcado(180)(situacao) || pedeArma(armaDeMunicao, 'um arco ou besta')(situacao);
    },
    escolhas: comArmas(armaDeMunicao),
    faz: disparaFlechaAssassina
  }
});

/* exported auraDoJuramento, juramentosNaSalvaguarda, auraDeEquidadeTira, quedaNaAura, foraDaVontade, laminaAmaldicoaQuemAcerta, podeRepetirAgora */
/* exported dueloReduz, giraOManto, armaDosJuramentos, guardiaoSofre */
