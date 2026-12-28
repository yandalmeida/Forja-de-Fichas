/* ================= CRUZADO E LÂMINA WUJU: o que os botões de 40-ficha/251 fazem ================= */

/* ---- o poço de retardo do Cruzado ----
   Em combate, o dano que sairia dos PV fica em ficha.poco, até o limite, e sai de uma vez no fim do turno dele. Os poderes usam o poço, mas o dano continua a ser sofrido. */
const DETERMINACAO = 'Determinação Inabalável';
let descontandoOPoco = false;
/* quanto do dano fica guardado (danoNosPv, mod/mesa/131) */
function guardaNoPoco(ficha, dano, notas) {
  const guarda = !descontandoOPoco && dano > 0 && iniciativaLigada() && +ficha.pv.atual > 0 && ehCruzado(1)(ficha);
  if (!guarda) return 0;
  const cabe = Math.min(dano, Math.max(0, limiteDoPoco(ficha) - (+ficha.poco || 0)));
  if (!cabe) return 0;
  ficha.poco = (+ficha.poco || 0) + cabe;
  notas.push(DETERMINACAO + ': ' + cabe + ' guardado no poço (' + ficha.poco + ' de ' + limiteDoPoco(ficha) + ')');
  return cabe;
}
/* tira dos PV o que está guardado, sem reação nem resistência: o dano já passou por elas quando entrou */
function descontaOPoco() {
  const ficha = minhaFicha();
  const token = SESSAO && meuTokenNaCena();
  const total = ficha ? +ficha.poco || 0 : 0;
  if (!total) return;
  const notas = [];
  const contas = calcula(ficha);
  descontandoOPoco = true;
  try {
    window.danoNosPv(token || { id: '', dados: {} }, ficha, contas, total, false, null, notas);
  } finally {
    descontandoOPoco = false;
  }
  ficha.poco = 0;
  ficha.pocoGasto = 0;
  window.fichaMudouNaMesa(ficha);
  if (token) window.numeroParaTodos(token, '−' + total, '#ef4444');
  mostraRolagem({
    label: DETERMINACAO + ': o poço esvazia',
    total: '−' + total,
    det: [esc(ficha.nome || '') + ': ' + ficha.pv.atual + '/' + contas.pv + ' PV', ...notas].join(' · '),
    mudo: true
  });
}
/* fim do meu turno, no aparelho do dono da ficha (desenhaIniciativa, mod/mesa/040): a cópia que o mestre tem pode estar atrasada */
let turnoDoCruzado = false;
function pocoNoFimDoTurno() {
  const minhaVez = !!SESSAO && iniciativaLigada() && ehMinhaVez();
  const acabou = turnoDoCruzado && !minhaVez;
  turnoDoCruzado = minhaVez;
  if (acabou && !soLeitura) descontaOPoco();
}
/* Duro de Matar (14º): 20 do poço e a reação para ficar com 1 PV (quedaDosLivros, mod/ficha/208) */
function duroDeMatar(ficha) {
  const recurso = doPoco(14, 20)(ficha) && reacaoSobrando() && recursoPorNome(ficha, ['Duro de Matar']);
  if (!recurso || usosQueSobram(ficha, recurso) < 1) return null;
  ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  usaDoPoco(20)(ficha);
  const eu = SESSAO && meuTokenNaCena();
  if (eu && iniciativaLigada()) gravaEconomia(eu, { re: 1 });
  return { hp: 1, tx: 'Duro de Matar: ficou com 1 PV' };
}
/* Têmpera (18º): passou em FOR, CON ou CAR contra dano, nada mais o afeta (efeitoDeQuemPassou, mod/mesa/130) */
function temperaProtege(id, { at: atributo, dano }) {
  if (!dano || !['for', 'con', 'car'].includes(atributo)) return false;
  const { f: ficha } = infoDoToken(MAPA.toks.get(id));
  return !!ficha && !ehCpr(ficha) && ehCruzado(18)(ficha);
}

/* ---- Lâmina Wuju ---- */
const GOLPE_ALFA = 'Golpe Alfa';
const mudaRitmo = muda =>
  mudaFicha(ficha => {
    const recurso = recursoDoRitmo(ficha);
    if (recurso) ficha.res = { ...(ficha.res || {}), [recurso.id]: Math.max(0, Math.min(3, muda(ritmoDe(ficha)))) };
  });
/* cada acerto normal da ação Atacar dá 1 de Ritmo (efeitosDeTerAtacado, 10-nucleo/092). golpeComArma não conta: leva extra.golpe */
function ritmoNoAcerto({ extra, src }, acertos) {
  const aberta = fichaAberta();
  const minha = src && acertos.length && !extra.oa && !extra.golpe && !COMBATE.viaReac && (tokenDaFichaAberta() || {}).id === src.id;
  if (minha && iniciativaLigada() && ehMinhaVez() && comWuju(3)(aberta) && temAcuidade(extra.sitW) && ritmoDe(aberta) < 3) mudaRitmo(ritmo => ritmo + 1);
}
/* começo do combate: 1 de Ritmo com os Reflexos Wuju, 0 antes (recuperacoesNaIniciativa, mod/ficha/201) */
function ritmoNaIniciativa(ficha, notas) {
  const recurso = comWuju(10)(ficha) && recursoDoRitmo(ficha);
  if (!recurso || ritmoDe(ficha) > 0) return;
  ficha.res = { ...(ficha.res || {}), [recurso.id]: 1 };
  notas.push('Reflexos Wuju: 1 de Ritmo');
}
/* o dano de verdade do Golpe Alfa, para a corrente (depoisDoDanoDosLivros, mod/ficha/208) */
function guardaODanoDoAlfa(pendente) {
  const golpe = COMBATE.alfa;
  if (golpe && !golpe.v && pendente.atq && String(pendente.rotulo || pendente.label || '').includes(GOLPE_ALFA)) golpe.v = +pendente.v || 0;
}
const armasDeAcuidade = ({ ficha }) => armasPara(ficha, temAcuidade);
const folegoLivre = ficha => {
  const folego = recursosDaFicha(ficha, calcula(ficha)).find(({ id }) => id === 'folego');
  return folego && usosQueSobram(ficha, folego) > 0 ? '' : 'sem usos de Retomar o Fôlego.';
};
const doTurno =
  id =>
  ({ eu }) =>
    iniciativaLigada() && situacaoUsou(eu, id) ? 'só uma vez por turno.' : '';
/* põe o token colado no alvo, do lado de quem chega */
function apareceAoLado(eu, alvo) {
  const celula = tamanhoDaCelula();
  const distancia = (celula * ((+eu.tam || 1) + (+alvo.tam || 1))) / 2;
  const angulo = Math.atan2(eu.y - alvo.y, eu.x - alvo.x);
  const lugar = { x: alvo.x + Math.round(Math.cos(angulo)) * distancia, y: alvo.y + Math.round(Math.sin(angulo)) * distancia, tam: +eu.tam || 1 };
  encaixaNaGrade(lugar);
  Object.assign(eu, { x: lugar.x, y: lugar.y });
  gravaMovimento(eu);
}
function golpeAlfa(situacao) {
  const { eu, ficha, contas, escolha } = situacao;
  const [alvo] = marcadosSemMim(eu);
  const arma = ficha.armas[+escolha];
  situacaoMarca(eu, 'golpealfa');
  if (metrosEntre(eu, alvo) > 1.6) apareceAoLado(eu, alvo);
  gravaEconomia(eu, { des: 1 });
  pedeCondicoes([eu.id], [], GOLPE_ALFA, { ...ateOFimDesteTurno(eu), vel0: 1, livre: 1 });
  COMBATE.alfa = { turno: idDoTurnoAtual(eu), v: 0, feitos: [alvo.id], arma: +escolha };
  // a metade da proficiência do Estilo Wuju só entra no Golpe Alfa com o Estilo ligado
  const semEstilo = !estiloLigado(ficha) && contaDoAtaque(ficha, arma, contas) && contas.wuju ? '-' + contas.wuju : '';
  golpeComArma(situacao, GOLPE_ALFA, { ajuste: semEstilo, rotuloNoDano: true });
}
function encadeiaAlfa({ eu, ficha, contas }) {
  const golpe = COMBATE.alfa;
  const alvo = marcadosSemMim(eu)[0];
  const arma = ficha.armas[golpe.arma];
  const ataque = contaDoAtaque(ficha, arma, contas);
  const dano = Math.max(contas.pb, Math.floor(golpe.v / 2 ** golpe.feitos.length));
  golpe.feitos.push(alvo.id);
  rolaD20('Ataque · ' + arma.nome + ' · ' + GOLPE_ALFA + ' em cadeia', ataque.hit, {
    ...{ cbOk: true, ecoOk: true, ataque: true, golpe: 1, tipo: arma.tipo || '', src: eu.id },
    alc: { t: 'cac', n: 4.5 },
    after: { label: 'Dano · ' + arma.nome + ' · cadeia', expr: String(dano), fl: defesasIgnoradas(ficha, { w: arma }) }
  });
}
function ligaEstiloWuju(eu) {
  pedeCondicoes([eu.id], [], ESTILO_WUJU, { ...ateMeuProximoTurno(eu), livre: 1, nt: 'proficiência inteira no dano; ignora resistências' });
}
const highlanderLigado = eu => !!eu && efeitosDoToken(eu).some(({ n }) => n === HIGHLANDER);
/* Pensamento e Ação (18º) */
const meditaDepressa = ({ eu, ficha }) => highlanderLigado(eu) && comWuju(18)(ficha);
function meditaWuju(situacao) {
  const { eu, ficha } = situacao;
  gastaRecurso('folego');
  recebeDoLivro(situacao, 2 * nivelNaClasse(ficha, 'guerreiro'), 'Meditar');
  if (!eu) return;
  pedeCondicoes([eu.id], [], 'Meditar', { ...ateMeuProximoTurno(eu), ca: 2 });
  if (!meditaDepressa(situacao)) return;
  ligaEstiloWuju(eu);
  mudaRitmo(ritmo => Math.max(2, ritmo));
  if (ficha.highPausa) return;
  mudaFicha(dados => {
    dados.highPausa = 1;
  });
  maisUmaRodadaDeHighlander(eu); // a contagem para nesta rodada
}
const pagaComOPoco = quanto => mudaFicha(usaDoPoco(quanto));

Object.assign(PASSOS_DOS_LIVROS, {
  /* Cruzado */
  poco: { faz: descontaOPoco },
  contrafurioso: {
    eco: 're',
    mesa: true,
    impede: umMarcado(3),
    escolhas({ ficha }) {
      const armas = armasPara(ficha, arma => alcanceDaArma(arma).t === 'cac');
      const dados = [1, 2, 3, 4].filter(quantos => combustivel(ficha) >= 5 * quantos).reverse();
      return armas.flatMap(([indice, nome]) => dados.map(quantos => [indice + ':' + quantos, nome + ' + ' + quantos + 'd6 (' + 5 * quantos + ' do poço)']));
    },
    faz(situacao) {
      const [escolha, dados] = situacao.escolha.split(':');
      pagaComOPoco(5 * dados);
      golpeComArma({ ...situacao, escolha }, 'Contra-Ataque Furioso', { maisDano: dados + 'd6' });
    }
  },
  destroiconf: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (combustivel(situacao.ficha) >= 15 ? umMarcado(180)(situacao) : 'precisa de 15 ainda não usados no poço de retardo.'),
    escolhas: ({ ficha }) => armasPara(ficha, () => true),
    faz(situacao) {
      const { eu } = situacao;
      pagaComOPoco(15);
      pedeCondicoes([umInimigoPerto(eu, 180).id], [], 'Destruir Confiança', { ...ateMeuProximoTurno(eu), dsrc: 1 });
      golpeComArma(situacao, 'Destruir Confiança', { maisDano: '2d8', adv: true, comOportunidades: true });
    }
  },
  /* Lâmina Wuju */
  golpeduplo: {
    mesa: true,
    impede({ eu, ficha }) {
      if (ritmoDe(ficha) < 3) return 'precisa de 3 de Ritmo.';
      return doTurno('golpeduplo')({ eu }) || umMarcado(180)({ eu });
    },
    // na minha vez é a ação bônus; fora dela, o contra-ataque
    eco: () => (iniciativaLigada() && !ehMinhaVez() ? 're' : 'bo'),
    escolhas: armasDeAcuidade,
    faz(situacao) {
      situacaoMarca(situacao.eu, 'golpeduplo');
      mudaRitmo(() => 0);
      golpeComArma(situacao, 'Golpe Duplo', { soDados: true });
    }
  },
  golpealfa: {
    eco: 'atk',
    mesa: true,
    impede: situacao => {
      if (marcadosSemMim(situacao.eu).length !== 1) return 'marque (🎯) só o primeiro alvo.';
      if (metrosEntre(situacao.eu, marcadosSemMim(situacao.eu)[0]) > 4.6) return 'o alvo está a mais de 4,5 m.';
      return doTurno('golpealfa')(situacao);
    },
    escolhas: armasDeAcuidade,
    faz: golpeAlfa
  },
  alfacadeia: {
    mesa: true,
    impede({ eu }) {
      const golpe = COMBATE.alfa;
      if (!golpe || !golpe.v || golpe.turno !== idDoTurnoAtual(eu)) return 'acerte o Golpe Alfa primeiro.';
      if (golpe.feitos.length > 3) return 'a corrente já passou por 3 criaturas.';
      const marcados = marcadosSemMim(eu);
      if (marcados.length !== 1 || golpe.feitos.includes(marcados[0].id)) return 'marque (🎯) só a próxima criatura.';
      const ultimo = MAPA.toks.get(golpe.feitos[golpe.feitos.length - 1]);
      return ultimo && metrosEntre(ultimo, marcados[0]) > 4.6 ? 'está a mais de 4,5 m da última.' : '';
    },
    faz: encadeiaAlfa
  },
  meditar: {
    impede: ({ ficha }) => folegoLivre(ficha),
    eco: situacao => (meditaDepressa(situacao) ? 'bo' : 'ac'),
    faz: meditaWuju
  },
  cancelar: {
    eco: 'bo',
    mesa: true,
    impede: situacao => folegoLivre(situacao.ficha) || umMarcado(180)(situacao),
    escolhas: armasDeAcuidade,
    faz(situacao) {
      gastaRecurso('folego');
      golpeComArma(situacao, 'Cancelar', { comOportunidades: true });
    }
  },
  estilowuju: { eco: 'bo', mesa: true, faz: ({ eu }) => ligaEstiloWuju(eu) }
});

/* exported guardaNoPoco, pocoNoFimDoTurno, duroDeMatar, temperaProtege, ritmoNoAcerto, ritmoNaIniciativa, guardaODanoDoAlfa */
