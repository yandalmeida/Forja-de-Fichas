/* ================= NOVOS ARQUÉTIPOS: GUERREIRO =================
   Contas e botões dos seis arquétipos, conferidos no livro. O que cada botão faz está em mod/ficha/236, pelo mesmo id. */
const doGuerreiro = (chave, nivel) => doNovoArquetipo('guerreiro', chave, nivel);
const nivelDeGuerreiro = ficha => nivelNaClasse(ficha, 'guerreiro');
const armaDeMunicao = arma => arma.flag === 'r' && armaBase(arma) !== 'Dardo' && armaBase(arma) !== 'Rede';

/* ---- Kensai: ficha.meditacao guarda os benefícios escolhidos (um; dois no 18º) ---- */
const meditaCom = (ficha, beneficio) => doGuerreiro('kensai', 10)(ficha) && (ficha.meditacao || []).includes(beneficio);
const ARMAS_DO_IAIJUTSU = /^(adaga|cimitarra|espada (curta|longa)|rapi)/i;
const ehArmaDoIaijutsu = arma => ARMAS_DO_IAIJUTSU.test(armaBase(arma) || arma.nome || '');

/* fontesFx (10-nucleo/050) */
function fontesDosGuerreiros(ficha) {
  const fontes = [];
  if (doGuerreiro('kensai', 15)(ficha)) fontes.push(['Movimento Antes do Pensamento', { ini: Math.ceil(nivelDaFicha(ficha) / 4) + 1 }]);
  if (meditaCom(ficha, 'intuicao')) fontes.push(['Intuição Extraordinária', { iniVant: true }]);
  return fontes;
}
/* proficiência que vem da subclasse (periciasNaConta, 10-nucleo/055) */
const periciaDoGuerreiro = (ficha, pericia) => pericia === 'acro' && doGuerreiro('atirador', 7)(ficha);

/* ---- Mestre das Correntes: as armas entram sozinhas na lista (armasDosLivros, 40-ficha/208) ---- */
const CORRENTES = /^(chicote|corrente|corda com gancho|mangual)/i;
const ehArmaDeCorrente = arma => CORRENTES.test(armaBase(arma) || arma.nome || '');
function armasDeCorrente(ficha) {
  if (!doGuerreiro('correntes', 3)(ficha)) return [];
  const corrente = (nome, dado, tipo, props) => ({ nome, dado, tipo, props });
  const pesada = ['pesada', 'duas', 'alcance'];
  return [
    corrente('Corda com gancho', '1d6', 'perfurante', ['alcance']),
    corrente('Corrente', '1d10', 'concussão', pesada),
    ...(doGuerreiro('correntes', 10)(ficha) ? [corrente('Corrente farpada', '1d10', 'cortante', pesada)] : [])
  ];
}
/* alcance das armas do guerreiro (alcanceDoGolpe, 40-ficha/221): Alcance Estendido e Arremesso Versátil */
function alcanceDoGuerreiro(ficha, arma, alcance) {
  if (alcance.t !== 'cac') return alcance;
  if (doGuerreiro('correntes', 15)(ficha) && ehArmaDeCorrente(arma) && !/^mangual/i.test(armaBase(arma) || arma.nome || ''))
    return { ...alcance, n: Math.max(alcance.n, 4.5) };
  if (doGuerreiro('arremesso', 3)(ficha) && !alcance.arr) return { ...alcance, arr: [6, 18] };
  return alcance;
}
/* até onde vai o ataque de oportunidade (temArmaDeAlcance, 20-mesa/070) */
function oportunidadeDoGuerreiro(token, ficha, alcance) {
  if (doGuerreiro('arremesso', 10)(ficha) && efeitosDoToken(token).some(efeito => efeito.n === 'Arremesso Estremecedor')) return 6;
  if (doGuerreiro('correntes', 15)(ficha)) return Math.max(alcance, 4.5);
  return alcance;
}

/* ---- Cavaleiro Implacável ---- */
/* Cavaleiro Protetor (15º): quanto a montaria deste token soma na CA e nas salvaguardas (infoDoToken, 20-mesa/020) */
function bonusDoCavaleiro(token) {
  if (!token || token.membro) return 0;
  const cavaleiro = cavaleiroDe(token);
  const { f: ficha, c: contas } = (cavaleiro && cavaleiro.membro && fichaDoMembro(cavaleiro.membro)) || {};
  return ficha && contas && doGuerreiro('cavaleiro', 15)(ficha) ? contas.pb : 0;
}
const HASTE_PERFURANTE = /^(lan[çc]a|pique|tridente|azagaia)/i;
const dadosDaInvestida = (ficha, arma) => (nivelDeGuerreiro(ficha) >= 20 ? 6 : 4) + (HASTE_PERFURANTE.test(armaBase(arma) || arma.nome || '') ? 2 : 0) + 'd8';

/* ---- danos a mais ---- */
/* todos os marcados estão mais baixos que eu? */
function alvosMaisBaixos() {
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? tokensMarcados().filter(token => token.id !== eu.id) : [];
  return alvos.length > 0 && alvos.every(token => alturaDe(token) < alturaDe(eu));
}
FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  const ate = 'só neste ataque';
  if (doGuerreiro('atirador', 7)(ficha) && alvosMaisBaixos())
    add({ id: 'melhorposicao', n: 'Melhor Posição', e: '2', w: W => armaDeMunicao(W.arma), sempre: true, q: 'alvo mais baixo que você' });
  if (efeitoNoTokenDaFicha(ficha, 'Tiro Certeiro'))
    add({ id: 'tirocerteiro', n: 'Tiro Certeiro', e: '5d10', w: W => armaDeMunicao(W.arma), sempre: true, q: ate });
  if (efeitoNoTokenDaFicha(ficha, 'Investida Implacável')) {
    const comHaste = W => W.corpo && HASTE_PERFURANTE.test(armaBase(W.arma) || W.arma.nome || '');
    add({ id: 'investidahaste', n: 'Investida Implacável', e: dadosDaInvestida(ficha, { nome: 'Lança' }), w: comHaste, sempre: true, q: ate });
    add({ id: 'investidaimp', n: 'Investida Implacável', e: dadosDaInvestida(ficha, { nome: '' }), w: W => W.corpo && !comHaste(W), sempre: true, q: ate });
  }
  const iaijutsu = efeitoNoTokenDaFicha(ficha, 'Iaijutsu');
  if (iaijutsu) add({ id: 'iaijutsu', n: 'Iaijutsu', e: iaijutsu.dadosMg, w: W => W.corpo && ehArmaDoIaijutsu(W.arma), sempre: true, q: ate });
  if (meditaCom(ficha, 'uno')) add({ id: 'unoespada', n: 'Uno com a Espada', e: '1d8', w: W => W.corpo, q: 'primeiro acerto corpo a corpo da rodada' });
});
OPORTUNIDADES_DE_DANO.unoespada = { t: 1, rodada: 1 };

/* ---- reações ao dano (reacaoFicha, 20-mesa/080): +3 na CA contra um ataque ---- */
function reacoesDosGuerreiros(ficha, contas, ataque) {
  const mais3 = ataque && ataque.n !== 20 && ataque.t < (ataque.ca ?? contas.ca) + 3;
  if (!mais3) return [];
  const opcao = n => ({ n, d: 'CA ' + ((ataque.ca ?? contas.ca) + 3) + ' contra ' + ataque.t + ': o ataque erra', fx: () => 0, ac: 1 });
  const opcoes = [];
  if (efeitoNoTokenDaFicha(ficha, 'Postura Defensiva') && usaEscudo(ficha)) opcoes.push(opcao('Postura Defensiva'));
  if (meditaCom(ficha, 'protecao')) opcoes.push(opcao('Proteção Sobrenatural'));
  return opcoes;
}
/* Surto Defensivo (15º): vantagem, isto é, mais um d20 e vale o maior (salvaguardaOpcoes, 20-mesa/130) */
function surtoDefensivo(ficha, contas) {
  if (!doGuerreiro('defensor', 15)(ficha) || !reacaoSobrando()) return null;
  const recurso = recursosDaFicha(ficha, contas).find(r => r.n === 'Surto Defensivo');
  const sobram = recurso ? usosQueSobram(ficha, recurso) : 0;
  return sobram > 0 ? { d: 'rola mais um d20 · vale o maior · usa a reação (' + sobram + ')', res: recurso.id, de_novo: 1, maior: 1, reacao: 1 } : null;
}

/* ---- Atirador: Pontaria Aguçada (15º), no primeiro ataque com arco de cada turno seu (vantagemNoAtaque, mod/mesa/060) ---- */
function pontariaAgucada(atacante, alcance) {
  const { f: ficha } = (atacante && alcance && /^arco/i.test(alcance.base || '') && infoDoToken(atacante)) || {};
  return !!ficha && doGuerreiro('atirador', 15)(ficha) && ehAVezDoToken(atacante) && !situacaoUsou(atacante, 'pontaria');
}
/* depois de cada ataque, acertando ou não (efeitosDeTerAtacado, 10-nucleo/092): marca o tiro do turno e guarda os PV de quem levou */
function anotaAtaqueDoGuerreiro({ extra, src }, acertos) {
  const { f: ficha } = (src && infoDoToken(src)) || {};
  if (!ficha || ehCpr(ficha) || !doGuerreiro('atirador', 15)(ficha)) return;
  if (pontariaAgucada(src, extra.alc)) situacaoMarca(src, 'pontaria');
  COMBATE.pvNoAcerto = Object.fromEntries(acertos.map(id => [id, (infoDoToken(MAPA.toks.get(id)).pv || [])[0]]));
}

ACOES_DOS_LIVROS.push(
  {
    id: 'tirocerteiro',
    n: 'Mirar',
    dica: 'Ação: um único tiro com vantagem e +5d10; o alvo faz CON ou fica debilitado por 1 minuto',
    quando: doGuerreiro('atirador', 10),
    recurso: 'Tiro Certeiro'
  },
  {
    id: 'montariafiel',
    n: 'Montaria Fiel',
    dica: 'Escolha a fera: entra no cartão de montarias da ficha com 5 × o seu nível em PV; a de antes sai',
    quando: doGuerreiro('cavaleiro', 3)
  },
  {
    id: 'ordemmontaria',
    n: 'Comandar a montaria',
    dica: 'Montado, ação bônus: ela Ataca, Dispara ou Desengaja',
    quando: doGuerreiro('cavaleiro', 3)
  },
  {
    id: 'investidaimp',
    n: 'Investida Implacável',
    dica: 'Montado, ação: 6 m em linha reta e um único ataque corpo a corpo, com vantagem e +4d8 (6d8 com lança)',
    quando: doGuerreiro('cavaleiro', 10)
  },
  {
    id: 'atropelar',
    n: 'Atropelar',
    dica: 'Montado, ação: mire a linha por onde a montaria passa; DES ou 2d6 + FOR dela e cai',
    quando: doGuerreiro('cavaleiro', 18),
    recurso: 'Atropelar'
  },
  {
    id: 'posturadefensor',
    n: 'Assumir',
    dica: 'Com armadura e escudo, 1 minuto: resistência física, vantagem em FOR e DES e reação de +3 na CA; metade do deslocamento',
    quando: doGuerreiro('defensor', 3),
    recurso: 'Postura Defensiva'
  },
  {
    id: 'fimpostura',
    n: 'Sair da postura',
    dica: 'Ação bônus: encerra a Postura Defensiva (ela também acaba se você Disparar ou Desengajar)',
    quando: ficha => doGuerreiro('defensor', 3)(ficha) && !!efeitoNoTokenDaFicha(ficha, 'Postura Defensiva')
  },
  {
    id: 'provocar',
    n: 'Provocar',
    dica: 'Ação: o inimigo marcado a até 9 m faz SAB ou só vai contra você; se já está provocado, estende',
    quando: doGuerreiro('defensor', 10)
  },
  {
    id: 'golpeprovocado',
    n: 'Atacar quem provoquei',
    dica: 'Ação bônus, no turno em que provocou: um ataque contra a criatura',
    quando: doGuerreiro('defensor', 10)
  },
  {
    id: 'baluarteprot',
    n: 'Baluarte Protetor',
    dica: 'Ação: passa na salvaguarda de um efeito que você poderia repetir, e ele acaba',
    quando: doGuerreiro('defensor', 18)
  },
  {
    id: 'iaijutsu',
    n: 'Iaijutsu',
    dica: '1ª rodada, contra quem ainda não agiu: vantagem no primeiro ataque e o valor da sua iniciativa no dano',
    quando: doGuerreiro('kensai', 3)
  },
  {
    id: 'meditalamina',
    n: 'Meditar',
    dica: 'Depois de um descanso curto: escolha o benefício; vale até a próxima meditação',
    quando: doGuerreiro('kensai', 10),
    recurso: 'Meditação da Lâmina'
  },
  {
    id: 'iairreacao',
    n: 'Iaijutsu de reação',
    dica: 'Reação: um inimigo de iniciativa menor chegou a 1,5 m; ataque com vantagem e a sua iniciativa no dano',
    quando: doGuerreiro('kensai', 15)
  },
  {
    id: 'sextosentido',
    n: 'Sexto Sentido',
    dica: 'Reação, na rodada de surpresa: ataca quem acabou de atacar você de perto',
    quando: ficha => meditaCom(ficha, 'sexto')
  },
  {
    id: 'prendecorrente',
    n: 'Agarrar com a corrente',
    dica: 'Ao acertar com a arma, em vez do dano: o alvo marcado fica agarrado nela',
    quando: doGuerreiro('correntes', 3)
  },
  {
    id: 'manobracorrente',
    n: 'Manobra da corrente',
    dica: 'Ação bônus, em quem está preso na sua corrente: Enrolar, Puxão, Rasteira ou Desarme',
    quando: doGuerreiro('correntes', 3)
  },
  {
    id: 'ataquegiratorio',
    n: 'Girar',
    dica: 'Ação: um ataque com a arma de corrente contra cada inimigo ao alcance',
    quando: doGuerreiro('correntes', 18),
    recurso: 'Ataque Giratório'
  },
  {
    id: 'armavolta',
    n: 'Ataque de Retorno',
    dica: 'Ação bônus: a arma que você arremessou volta para a mão',
    quando: ficha => doGuerreiro('arremesso', 7)(ficha) && !doGuerreiro('arremesso', 11)(ficha)
  },
  {
    id: 'estremecedor',
    n: 'Concentrar a força',
    dica: 'Ação bônus, até o seu próximo turno: arremessos contam como corpo a corpo, e a oportunidade alcança 6 m',
    quando: doGuerreiro('arremesso', 10),
    recurso: 'Arremesso Estremecedor'
  },
  {
    id: 'ricochete',
    n: 'Ricochete Relâmpago',
    dica: 'Reação, ao acertar um arremesso a até 6 m: marque outro alvo a até 3 m do primeiro, e a arma ataca ele',
    quando: doGuerreiro('arremesso', 15)
  },
  {
    id: 'laminagiratoria',
    n: 'Tempestade de aço',
    dica: 'Ação: um arremesso com arma cortante contra cada inimigo a até 6 m',
    quando: doGuerreiro('arremesso', 18),
    recurso: 'Lâmina Giratória'
  }
);

/* exported fontesDosGuerreiros, periciaDoGuerreiro, armasDeCorrente, alcanceDoGuerreiro, oportunidadeDoGuerreiro, bonusDoCavaleiro, reacoesDosGuerreiros,
   surtoDefensivo, anotaAtaqueDoGuerreiro */
