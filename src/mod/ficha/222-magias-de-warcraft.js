/* ---------- World of Warcraft: o que cada magia faz na mesa ----------
   As linhas entram nas tabelas de sempre (ver mod/ficha/219). `ok` num efeito é o que sofre quem PASSA na salvaguarda (efOk);
   `mais` é um segundo efeito, com outra duração, para quem falha (poeEfeito, mod/mesa/060). */
const NO_COMECO_DO_MEU = { n: 1, q: 'ini', anc: 'src' };
const NO_FIM_DO_TURNO_DELE = { n: 1, q: 'fim', anc: 'alvo' };
Object.assign(EFEITO_MAGIA, {
  // cavaleiro da morte
  'correntes de gelo': { cond: [], vel: 0.5, dur: NO_FIM_DO_TURNO_DELE },
  'morte e decomposição': { cond: [], hx: '1d6', dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'garra da morte': { cond: [], quando: 'falha', emp: 1, mt: -9, semConc: 1 },
  'foice gélida': { cond: [], vp: -3, dur: { n: 10, q: 'ini', anc: 'src' } },
  'inverno implacável': {
    cond: [],
    vp: -6,
    dur: NO_FIM_DO_TURNO_DELE,
    nt: 'deslocamento de 3 m',
    ok: { vp: -6, nt: 'deslocamento de 3 m', ...NO_FIM_DO_TURNO_DELE }
  },
  'sangue vampírico': { ...DE_QUEM_CONJURA, nt: '+10 no máximo de PV; toda cura recebida ganha +1d6' },
  // caçador de demônios
  'nova do caos': { cond: ['atordoado'], dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'espinhos demoníacos': { ...DE_QUEM_CONJURA, ca: 2, ret: '10', rtp: 'perfurante' },
  'marca ígnea': { cond: [], rep: 1, nt: 'quem marcou resiste a todo dano dele' },
  'golpe infernal': { cond: [], due: 1, dur: NO_COMECO_DO_MEU },
  metamorfose: { ...DE_QUEM_CONJURA },
  'sigilo das correntes': { cond: ['contido'], dur: ATE_O_TURNO_DE_QUEM_FEZ, nt: 'puxado até 3 m para o sigilo', ok: { vp: -3, ...ATE_O_TURNO_DE_QUEM_FEZ } },
  'sigilo de chamas': {
    cond: [],
    nt: 'irradia calor: no começo do próximo turno, ele e quem estiver a 3 m fazem CON ou sofrem 1d8 de fogo',
    dur: NO_FIM_DO_TURNO_DELE,
    ok: { nt: 'irradia calor: no começo do próximo turno, ele e quem estiver a 3 m fazem CON ou sofrem 1d8 de fogo', ...NO_FIM_DO_TURNO_DELE }
  },
  // druida
  'caçada feral': { ...DE_QUEM_CONJURA, cond: ['invisivel'], atk: 2, nt: 'na Forma Selvagem, sem gastar uso' },
  'fogo lunar': { cond: [], per: { q: 'fim', e: '1d8', tp: 'radiante' }, dur: NO_FIM_DO_TURNO_DELE, nt: 'brilha e não se beneficia de estar invisível' },
  tranquilidade: { ...EM_ALIADOS, res: 'físico' },
  'árvore da vida': {
    ...DE_QUEM_CONJURA,
    ca: 2,
    ic: ['paralisado', 'contido'],
    nt: 'árvore Grande, 3 m por turno; curas +1d8; CD de druida +1 e vantagem nos ataques de magia'
  },
  cólera: { cond: [], quando: 'acerto', vp: -3, dur: ATE_O_TURNO_DE_QUEM_FEZ },
  // conjurador dracônico
  'golpe lazúli': { cond: [], quando: 'acerto', vp: -3, dur: NO_FIM_DO_TURNO_DELE },
  'sopro das eras': { ...DE_QUEM_CONJURA, vv: 18, nt: 'não provoca ataques de oportunidade; quem ele passa a 1,5 m leva +1d10 de energia no próximo dano' },
  'varredura lazúli': { cond: [], vp: -6 },
  'escamas ardentes': { ...EM_ALIADOS, ca: 1, ret: '1d8', rtp: 'fogo', nt: 'cinco escamas: tire o efeito quando acabarem' },
  'voo onírico': { ...DE_QUEM_CONJURA, vv: 18, nt: 'não provoca ataques de oportunidade; cura 5d4 de quem passa a 1,5 m' },
  'poder de ébano': { ...EM_ALIADOS, dm: '+1d4', dur: ATE_O_TURNO_DE_QUEM_FEZ },
  'tempestade de brasas': {
    cond: [],
    per: { q: 'ini', e: '1d8', tp: 'fogo' },
    dur: { n: 10, q: 'ini', anc: 'alvo' },
    nt: 'queimando até apagarem',
    ok: { per: { q: 'ini', e: '1d8', tp: 'fogo' }, n: 10, q: 'ini', anc: 'alvo', nt: 'queimando até apagarem' }
  },
  'estrela estilhaçante': { cond: [], quando: 'acerto', ca: -2, dur: NO_COMECO_DO_MEU },
  insurreição: { cond: ['caido'], dur: {} },
  // mago
  combustão: { ...DE_QUEM_CONJURA, imu: 'fogo', nt: 'vantagem nos ataques de magia' },
  'nova congelante': { cond: ['contido'], dur: ATE_O_TURNO_DE_QUEM_FEZ },
  // sacerdote
  apoteose: { ...DE_QUEM_CONJURA, vv: 27, res: 'físico, radiante', nt: 'curas e magias radiantes contam como 2 círculos acima' },
  'horror psíquico': { cond: ['amedrontado'], rep: 1, dur: { n: 10, q: 'ini', anc: 'src' }, mais: { cond: ['atordoado'], ...ATE_O_TURNO_DE_QUEM_FEZ } },
  'palavra sombria: dor': { cond: [], rep: 1, per: { q: 'ini', e: '1d10', tp: 'psíquico' } },
  // bruxo
  'maldição da agonia': { cond: [], rep: 1, nt: 'o dado do dano cresce a cada falha, até 1d12' }
});
Object.assign(MAGIAS_COM_ESCOLHA, {
  metamorfose: {
    q: 'Qual forma?',
    op: {
      Devorador: { nt: 'dano de energia: 1 e 2 nos dados contam como 3' },
      Devastação: { dm: '+1d6', nt: '+1d6 de fogo nos acertos corpo a corpo' },
      Vingança: { ca: 2, nt: 'máximo e PV atuais +5' }
    }
  },
  'chama viva': {
    q: 'Curar ou queimar?',
    op: { Queimar: { d: { kind: 'ATQ' } }, Curar: { d: { kind: 'CURA', dado: '2d6', tipo: '' } } }
  }
});

const DE_ARMADILHA = (atributo, extras) => ({ w: '', camadas: (em2014, cd) => [{ w: ['ent'], sv: atributo, cd, ...extras }] });
const ATE_O_FIM_DO_MEU_PROXIMO = { n: 2, q: 'fim' }; // conta o fim deste turno também
Object.assign(EFEITOS_DAS_ZONAS, {
  consagração: { w: 'ini', semSv: 1, em: 1, op: 1 },
  'erupção flamejante': { w: '', dif: 1, fica: 1, dura: ATE_O_FIM_DO_MEU_PROXIMO },
  insurreição: { w: '', dif: 1, fica: 1, dura: ATE_O_FIM_DO_MEU_PROXIMO },
  'chuva de estrelas': {
    w: '',
    camadas: (em2014, cd, ficha) => [
      { w: ['ent', 'fim'], auto: 1, dano: { expr: String(nivelNaClasse(ficha, 'druida') || 1), tipo: 'radiante', metade: false, mg: 1 } }
    ]
  },
  'mão de gul’dan': {
    w: '',
    camadas: (em2014, cd) => [{ w: ['ent', 'fim'], sv: 'des', cd, dano: { expr: '1d8+1d8', tipo: 'fogo e necrótico', metade: true, mg: 1 } }]
  },
  'chuva de fogo vil': { w: 'ent fim', mov: 1 },
  'armadilha explosiva': DE_ARMADILHA('des', { dano: { expr: '8d6', tipo: 'fogo', metade: false, mg: 1 } }),
  'armadilha congelante': DE_ARMADILHA('con', { cond: ['contido'], ef: { n: 10, q: 'ini', anc: 'alvo', nt: 'solta-se se sofrer dano' } }),
  tranquilidade: { w: '', em: 1 },
  'flor de esmeralda': { w: '' }
});
Object.assign(AREA_FIX, {
  'tempestade de ossos': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'morte e decomposição': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'foice gélida': { f: 'cone', m: 6, lab: 'Cone de 6 m' },
  'inverno implacável': { f: 'circ', m: 9, em: 1, lab: 'Emanação de 9 m' },
  'nova do caos': { f: 'circ', m: 6, em: 1, lab: 'Emanação de 6 m' },
  'estrela em colapso': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'raio ocular': { f: 'cone', m: 4.5, lab: 'Cone de 4,5 m' },
  'golpe infernal': { f: 'circ', m: 3, lab: '3 m ao redor de onde você cai' },
  'sigilo das correntes': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'chuva de estrelas': { f: 'circ', m: 9, lab: 'Cilindro de 9 m de raio' },
  tranquilidade: { f: 'circ', m: 18, em: 1, lab: 'Emanação de 18 m' },
  'varredura lazúli': { f: 'circ', m: 9, em: 1, lab: 'Emanação de 9 m' },
  'tempestade de brasas': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'flor de esmeralda': { f: 'circ', m: 3, lab: 'Flor e 3 m ao redor' },
  'erupção flamejante': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  devastar: { f: 'linha', m: 36, w: 3, lab: 'Linha de 36 m × 3 m' },
  insurreição: { f: 'circ', m: 6, lab: 'Cilindro de 6 m de raio' },
  'armadilha explosiva': { f: 'circ', m: 1.5, lab: 'Armadilha e 1,5 m ao redor (a explosão alcança 6 m)' },
  'armadilha congelante': { f: 'circ', m: 1.5, lab: 'Armadilha e 1,5 m ao redor' },
  'nova congelante': { f: 'circ', m: 4.5, em: 1, lab: 'Emanação de 4,5 m' },
  consagração: { f: 'circ', m: 4.5, em: 1, lab: 'Emanação de 4,5 m' },
  'nova sagrada': { f: 'circ', m: 9, em: 1, lab: 'Emanação de 9 m' },
  'erupção do vazio': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'mão de gul’dan': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'chuva de fogo vil': { f: 'circ', m: 6, lab: 'Cilindro de 6 m de raio' }
});
MAGIAS_DE_TELEPORTE.push({ re: /^resgate$/, m: 36, leva: true });

/* quantos ataques a magia faz, um por toque (contaRaios, mod/ficha/161) */
const ATAQUES_DA_MAGIA = {
  'golpe do vento de aço': () => 5,
  'golpe lazúli': () => 2,
  'rajada de estilhaços': circulo => Math.max(3, circulo),
  'arremessar glaive': circulo => 1 + circulo,
  'chama viva': circulo => 1 + Math.floor((circulo - 1) / 2)
};
const ataquesDaMagia = (nome, circulo) => (ATAQUES_DA_MAGIA[String(nome || '').toLowerCase()] || (() => 1))(+circulo || 1);

/* ---- magias com conta própria (CONTAS_DAS_MAGIAS, mod/ficha/219): false = o fluxo normal continua ---- */
const curaDeMim = (conj, expressao) => {
  const { total } = rolaExpressao(expressao);
  recebeDoLivro({ eu: conj.token }, total, conj.magia.nome);
};
const inimigosAte = (token, metros) => [...MAPA.toks.values()].filter(t => opostos(t, token) && estaDePe(t) && metrosEntre(t, token) <= metros + 0.1);
/* Oração da Recomposição: a proteção guarda a cura e quantas ainda restam (recompoeAoFerir) */
function poeRecomposicao(conj) {
  const alvo = SESSAO && alvoUnicoDaMagia(conj);
  if (!alvo) return false;
  const curas = 5 + Math.max(0, conj.lv - 3);
  pedeCondicoes([alvo.id], [], 'Oração da Recomposição', protecaoQuePula(conj.token, '1d8' + comSinal(conj.st.md), curas));
  mostraRolagem({ label: conj.lab, total: '✦', det: esc(nomeVisto(alvo)) + ' está protegido: ' + curas + ' curas ao todo' });
  return true;
}
const protecaoQuePula = (quem, cura, restam) => ({
  src: quem ? quem.id : null,
  n: 10,
  q: 'ini',
  anc: 'src',
  rcp: { e: cura, v: restam },
  nt: 'ao sofrer dano, recupera ' + cura + ' e a proteção pula para um aliado a 9 m (' + restam + ')'
});
function recompoeAoFerir(token) {
  const protecao = efeitosDoToken(token).find(efeito => efeito.rcp);
  if (!protecao) return;
  const { e, v } = protecao.rcp;
  tiraEfeito(token.id, [protecao.id]);
  const { total } = rolaExpressao(e);
  setTimeout(() => {
    aplicaDanoDe(protecao.src, token.id, Math.max(1, total), '', protecao.n, true, true);
    const ferimento = t => (([atual, maximo]) => maximo - atual)(infoDoToken(t).pv || [0, 0]);
    const [proximo] = [...MAPA.toks.values()]
      .filter(t => t.id !== token.id && !opostos(t, token) && estaDePe(t) && metrosEntre(t, token) <= 9.1)
      .sort((a, b) => ferimento(b) - ferimento(a));
    if (v > 1 && proximo) pedeCondicoes([proximo.id], [], protecao.n, protecaoQuePula(MAPA.toks.get(protecao.src), e, v - 1));
  }, 0);
}
Object.assign(CONTAS_DAS_MAGIAS, {
  'tempestade de ossos': conj => (curaDeMim(conj, '4d6'), false),
  'fogo lunar': conj => {
    if (conj.efM) conj.efM.per = { ...conj.efM.per, e: conj.lv + 'd8' };
    return false;
  },
  'sangue vampírico': conj => {
    if (conj.efM) conj.efM.nt = '+10 no máximo de PV; toda cura recebida ganha +' + conj.lv + 'd6';
    return false;
  },
  'maldição da agonia': conj => {
    if (conj.efM && conj.efM.rep) conj.efM.rep.dn = { e: '1d6', tp: 'psíquico', cresce: 1 };
    return false;
  },
  rebrotar: conj => {
    const alvos = SESSAO ? curaAlvos().slice(0, 1) : [];
    // 3d8 agora e 1d8 por turno: em média, quatro turnos chegam aos 24 PV
    pedeCondicoes(alvos, [], conj.magia.nome, {
      src: conj.token && conj.token.id,
      conc: 1,
      mag: conj.magia.nome,
      per: { q: 'ini', e: '1d8', cura: 1 },
      n: 4,
      q: 'ini',
      anc: 'src',
      nt: 'acaba ao somar 24 PV'
    });
    return false;
  },
  'revigorar a mana': conj => {
    devolveUsos('forma', 1);
    const alvo = SESSAO && alvoUnicoDaMagia(conj);
    mostraRolagem({
      label: conj.lab,
      total: '4º',
      det: (alvo ? esc(nomeVisto(alvo)) : 'O alvo') + ' ganha um espaço de 4º círculo · você recupera um uso de Forma Selvagem'
    });
    return true;
  },
  'rugido de ursoc': conj => {
    if (!SESSAO || !conj.token) return false;
    const perto = inimigosAte(conj.token, 1.5);
    pedeCondicoes(idsDos(perto), [], conj.magia.nome, { src: conj.token.id, due: 1, ...NO_COMECO_DO_MEU });
    return false;
  },
  'árvore da vida': conj => {
    ganhaPvTemporario(conj.ficha, 10, conj.magia.nome);
    salvaFicha(conj.ficha);
    return false;
  },
  metamorfose: conj => {
    const fragmentos = recursoPorNome(conj.ficha, ['Fragmentos de Alma']);
    if (fragmentos) gastaRecurso(fragmentos.id);
    return false;
  },
  'nova sagrada': conj => {
    if (!SESSAO || !conj.token) return false;
    const { total } = rolaExpressao(3 + Math.max(0, conj.lv - 4) + 'd6');
    const aliados = [...MAPA.toks.values()].filter(t => t.id !== conj.token.id && !opostos(t, conj.token) && metrosEntre(t, conj.token) <= 9.1);
    aliados.forEach(t => aplicaDanoDe(conj.token.id, t.id, total, '', conj.magia.nome, true, true));
    if (aliados.length) avisaNaMesa('✨ Nova Sagrada: ' + esc(nomesDosTokens(aliados)) + ' recupera' + (aliados.length > 1 ? 'm ' : ' ') + total + ' PV.');
    return false;
  },
  'oração da recomposição': poeRecomposicao,
  'prece guiada': conj => {
    if (SESSAO && conj.token) pedeCondicoes([conj.token.id], [], conj.magia.nome, { src: conj.token.id, aa: 1, uma: 1, ...ATE_O_TURNO_DE_QUEM_FEZ });
    return false;
  },
  devastar: () => {
    if (SESSAO) avisaNaMesa('🔥 Devastar: depois do sopro, você se teletransporta para o fim da linha (mova o seu token).');
    return false;
  }
});

/* Marca Ígnea: quem marcou resiste a todo dano do marcado (ajustaDano14A, mod/ficha/202) */
function marcaIgneaReduz(alvo, origem, dano) {
  const atacante = origem && alvo && MAPA.toks.get(origem);
  const marcado = atacante && efeitosDoToken(atacante).some(e => e.n === 'Marca Ígnea' && e.src === alvo.id);
  if (!marcado || !(dano > 1)) return dano;
  avisaNaMesa('🔥 Marca Ígnea: ' + esc(nomeVisto(alvo)) + ' resiste ao dano de ' + esc(nomeVisto(atacante)) + '.');
  return Math.floor(dano / 2);
}
/* Sinalizador de Luz: o aliado marcado recupera metade do que o paladino cura em outro (rolaCuraDaMagia, mod/ficha/161) */
function sinalizadorRepassa(alvos, total) {
  const eu = SESSAO && tokenDaFichaAberta();
  const sinal = eu && [...MAPA.toks.values()].find(t => !alvos.includes(t.id) && efeitosDoToken(t).some(e => e.n === 'Sinalizador de Luz' && e.src === eu.id));
  if (sinal && alvos.length && total > 1) aplicaDanoDe(eu.id, sinal.id, Math.floor(total / 2), '', 'Sinalizador de Luz', true, true);
}

/* o que vem com os golpes conjurados no acerto (destruicaoAplica, 40-ficha/165) */
function golpeDeWarcraftAplica(efeito, nome, circulo, cd, src, alvos) {
  if (!src) return;
  if (efeito.cura) {
    const { total } = rolaExpressao(Math.max(3, circulo) + 'd' + efeito.cura);
    aplicaDanoDe(src.id, src.id, total, '', nome, true, true);
  }
  if (efeito.veneno)
    pedeCondicoes(alvos, ['envenenado'], nome, {
      src: src.id,
      n: 10,
      q: 'fim',
      anc: 'alvo',
      rep: { at: 'con', cd, q: 'fim', dn: { e: efeito.veneno, tp: 'veneno' } }
    });
}

/* ---- Sobrecarga Elemental (Elementos 14º): cada elemento faz algo mais, acertando ou não (usaElementoFurioso, mod/ficha/211) ---- */
function sobrecarregaElemento({ eu, ficha, contas, escolha }, alvo, dano) {
  if (!ehWarcraft('barbaro', 'elementos', 14)(ficha)) return;
  const { total } = rolaExpressao(dano); // rolado à parte: o dano do golpe só sai no painel, depois do acerto
  if (escolha === 'gelida')
    return pedeCondicoes([alvo.id], [], 'Sobrecarga: gelo', {
      src: eu.id,
      dm: '-' + Math.floor(total / 2),
      ...NO_COMECO_DO_MEU,
      nt: 'só no próximo dano que causar'
    });
  if (escolha === 'lava') {
    const queimam = [alvo, ...inimigosAte(eu, 99).filter(t => t.id !== alvo.id && metrosEntre(t, alvo) <= 3.1)];
    return pedeCondicoes(idsDos(queimam), [], 'Em chamas', {
      src: eu.id,
      per: { q: 'ini', e: '1d4', tp: 'fogo' },
      n: 10,
      q: 'ini',
      anc: 'alvo',
      nt: 'até apagar o fogo com uma ação'
    });
  }
  const [salto] = inimigosAte(eu, 99)
    .filter(t => t.id !== alvo.id && metrosEntre(t, alvo) <= 9.1)
    .sort((a, b) => metrosEntre(a, alvo) - metrosEntre(b, alvo));
  if (salto)
    pedeSalvaguarda({
      alvos: [salto.id],
      at: 'des',
      cd: cdDaClasse(contas, 'con'),
      nome: 'Relâmpago (salto)',
      dano: { expr: String(total), tipo: 'elétrico', metade: true },
      cond: [],
      src: eu.id
    });
}

/* ---- botões ---- */
const TOTENS = {
  prisao: ['Prisão Terrestre', 'inimigos', { vp: -3 }],
  tremor: ['Tremor', 'aliados', { ic: ['enfeiticado', 'amedrontado'] }],
  vento: ['Vento Veloz', 'aliados', { vp: 3 }],
  saber: ['Saber Primal', 'aliados', { nt: 'pode usar Força em Acrobacia, Intimidação, Percepção, Furtividade e Sobrevivência' }]
};
const NOME_DO_TOTEM = 'Totem: ';
const totemFincado = eu => efeitosDoToken(eu).find(efeito => efeito.n.startsWith(NOME_DO_TOTEM));
function pulsaTotem({ eu, escolha }) {
  const [nome, quem, efeito] = TOTENS[escolha];
  const fincado = totemFincado(eu);
  if (!fincado || fincado.n !== NOME_DO_TOTEM + nome) {
    if (fincado) encerraEfeito(eu, fincado.n);
    pedeCondicoes([eu.id], [], NOME_DO_TOTEM + nome, { ...porUmMinuto(eu), nt: 'pulsa no fim de cada turno seu, em 9 m' });
  }
  const perto = [...MAPA.toks.values()].filter(t => estaDePe(t) && metrosEntre(t, eu) <= 9.1 && opostos(t, eu) === (quem === 'inimigos'));
  pedeCondicoes(idsDos(perto), [], 'Pulso: ' + nome, { src: eu.id, ...ATE_O_FIM_DO_MEU_PROXIMO, anc: 'src', ...efeito });
  avisaNaMesa('🪵 Totem de ' + nome + ' pulsa em ' + (perto.length ? esc(nomesDosTokens(perto)) : 'ninguém') + '.');
}
Object.assign(PASSOS_DOS_LIVROS, {
  totem: {
    eco: ({ eu, escolha }) => ((totemFincado(eu) || {}).n === NOME_DO_TOTEM + TOTENS[escolha][0] ? '' : 'bo'),
    mesa: true,
    escolhas: ({ eu }) => {
      const fincado = totemFincado(eu);
      return Object.entries(TOTENS).map(([k, [nome]]) => [k, fincado && fincado.n === NOME_DO_TOTEM + nome ? nome + ' (pulsar)' : nome]);
    },
    faz: pulsaTotem
  },
  runasangue: {
    faz: situacao => recebeDoLivro(situacao, Math.max(0, situacao.contas.m.car) + nivelNaClasse(situacao.ficha, 'paladino'), 'Runa do Sangue', true)
  },
  podersangue: { numero: 'Quanto dano necrótico o Golpe da Runa causou?', faz: situacao => recebeDoLivro(situacao, +situacao.escolha, 'Poder Rúnico: Sangue') },
  glaivealma: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(18),
    faz: situacao =>
      ataqueDoBotao(situacao, umInimigoPerto(situacao.eu, 18), { nome: 'Arremessar Glaive', atributo: 'sab', dano: '1d8+1d8', tipo: 'cortante e fogo' })
  },
  funilvida: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 99).length === 1 ? '' : 'marque (🎯) o seu corruptor.'),
    numero: 'Quantos Dados de Vida gastar?',
    faz: gastaVidaNoLacaio
  },
  lacaios: {
    mesa: true,
    faz: ({ eu, ficha, contas }) => {
      const [aliado = eu] = aliadosMarcados(eu, 18);
      aplicaDanoDe(eu.id, aliado.id, nivelNaClasse(ficha, 'bruxo') + Math.max(0, contas.m.car), '', 'Lacaios Descartáveis', true);
    }
  }
});
function gastaVidaNoLacaio({ eu, ficha, contas, escolha }) {
  const qual = ficha.classes.findIndex(classe => classe.c === 'bruxo');
  const gastos = +(ficha.hd || {})[qual] || 0;
  const quantos = Math.min(+escolha, dadosDeVidaDaClasse(ficha, qual) - gastos);
  if (quantos < 1) return mostraAviso('Funil de Vida: sem Dados de Vida.');
  mudaFicha(f => {
    f.hd = { ...(f.hd || {}), [qual]: gastos + quantos };
  });
  const { total } = rolaExpressao(quantos + 'd8' + comSinal(quantos * contas.m.car));
  aplicaDanoDe(eu.id, aliadosMarcados(eu, 99)[0].id, Math.max(1, total), 'temp', 'Funil de Vida', true);
}

/* magias que o livro dá só a uma subclasse (cavaleiro da morte, caçador de demônios): fora dela, não aparecem no catálogo da ficha */
function magiaServeNaSubclasse(ficha, nome) {
  const subclasse = window.WARCRAFT.SO[nome];
  return !subclasse || ficha.sis === 'hb' || (ficha.classes || []).some(classe => classe.sk === subclasse);
}
