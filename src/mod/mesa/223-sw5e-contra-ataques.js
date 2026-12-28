/* ================= SW5e: CONTRA-ATAQUES DAS MAESTRIAS =================
   Reações que são um ataque: avisam quem tem a maestria com a mesma caixa do ataque de oportunidade (recebeOportunidade, 070).
   mot.pen tira a proficiência da rolagem (completaAtaque, 10-nucleo/092); mot.dado soma no dano; mot.blaster e mot.todas escolhem as armas
   que aparecem na caixa (oportunidadeCard, 070). Quem não quer ser perguntado desliga em "Reações no combate automático" (revidesDoSw5e, 40-ficha/223). */
const GASTA_A_REACAO = 'Gasta a reação para um ataque corpo a corpo.';
const SEM_PROFICIENCIA = 'Gasta a reação para um ataque sem o bônus de proficiência.';
const noAlcanceDoRevide = (token, alvo) => metrosEntre(token, alvo) <= Math.max(1.5, temArmaDeAlcance(token)) + 0.01;
const bonusDeProficiencia = token => (fichaDoMembro(token.membro).c || calcula(infoDoToken(token).f)).pb;
const matadorDeGigantes = (token, ficha, agressor) =>
  temEscolhaSw(ficha, 'hab:Matador de Gigantes') && (+agressor.tam || 1) >= 2 && metrosEntre(token, agressor) <= 1.51;

/* erraram um ataque corpo a corpo contra mim (respostaAoErro, 090) */
function revidaErroSw(token, agressor, ficha) {
  const armadura = (ARMADURAS[ficha.armadura] || ARMADURAS.nenhuma)[2];
  const leve = !ficha.escudo && (armadura === 'n' || armadura === 'l');
  if (leve && temEscolhaSw(ficha, 'equilibrium_mastery') && noAlcanceDoRevide(token, agressor))
    pedeRevide(token, agressor, { n: 'Revide: Equilíbrio', tx: 'errou um ataque contra', d: SEM_PROFICIENCIA, pen: calcula(ficha).pb });
  if (matadorDeGigantes(token, ficha, agressor))
    pedeRevide(token, agressor, { n: 'Revide: Matador de Gigantes', tx: 'errou um ataque contra', d: GASTA_A_REACAO });
  ofereceMareSw(token, agressor, ficha);
}
/* Resistir à Maré (caçador do batedor, 15º): o ataque que errou vai para outra criatura ao alcance do agressor */
const alvosDaMare = (token, agressor) =>
  [...MAPA.toks.values()].filter(
    outro =>
      outro.id !== token.id &&
      outro.id !== agressor.id &&
      !semVida(outro) &&
      andarDe(outro) === andarDe(agressor) &&
      podeVer(token, outro) &&
      metrosEntre(agressor, outro) <= Math.max(1.5, temArmaDeAlcance(agressor)) + 0.01
  );
function ofereceMareSw(token, agressor, ficha) {
  if (!temEscolhaSw(ficha, 'hab:Resistir à Maré') || !alvosDaMare(token, agressor).length) return;
  const d = 'Gasta a reação: ele repete o ataque contra quem você escolher.';
  pedeRevide(token, agressor, { n: 'Revide: Resistir à Maré', tx: 'errou um ataque corpo a corpo contra', d, mare: 1 });
}
const botoesDaMareHTML = ({ id, e, a }) =>
  alvosDaMare(MAPA.toks.get(e), MAPA.toks.get(a))
    .slice(0, 6)
    .map(outro => `<button class="btn sm pri" data-a="maresw" data-v="${esc(id)}" data-t="${esc(outro.id)}">🌊 ${esc(nomeVisto(outro))}</button>`)
    .join('');
act.maresw = botao => {
  const pedido = MAPA.oa.find(o => o.id === botao.dataset.v);
  const novoAlvo = MAPA.toks.get(botao.dataset.t);
  MAPA.oa = MAPA.oa.filter(o => o !== pedido);
  if ($('#oam')) fechaReacao();
  fechaJanela();
  desenhaSalvaguardas();
  const token = pedido && MAPA.toks.get(pedido.e);
  const agressor = pedido && MAPA.toks.get(pedido.a);
  if (!token || !agressor || !novoAlvo) return;
  if (!temReacaoLivre(token)) return avisaNaMesa('A reação já foi usada.');
  gravaEconomia(token, { re: 1 });
  COMBATE.reac = true;
  desenhaIniciativa();
  avisaNaMesa('🌊 Resistir à Maré: ' + esc(nomeVisto(agressor)) + ' repete o ataque contra ' + esc(nomeVisto(novoAlvo)) + '.');
  avisaOportunidade(novoAlvo, [agressor], { n: 'Resistir à Maré', tx: 'virou o alvo de', d: 'Repita o mesmo ataque contra ele, sem gastar nada.', gratis: 1 });
};
/* Defesa contra Ataques Múltiplos (caçador do batedor, 7º): +4 na CA contra quem acertou, até o fim do turno dele (092-rolar-d20) */
const DEFESA_MULTIPLA = 'Defesa contra Ataques Múltiplos';
function defendeDeMultiplosSw(src, atingidos) {
  if (!iniciativaLigada() || !ehAVezDoToken(src)) return;
  const defendem = atingidos.filter(id => {
    const { f: ficha } = infoDoToken(MAPA.toks.get(id));
    return ficha && !ehCpr(ficha) && temEscolhaSw(ficha, 'hab:' + DEFESA_MULTIPLA);
  });
  if (defendem.length) pedeCondicoes(defendem, [], DEFESA_MULTIPLA, { ...ateOFimDesteTurno(src), dcs: 4 });
}
/* feriram a mim de perto (respostaAoFerimento, 090) */
function revidaFerimentoSw(token, agressor, ficha) {
  if (metrosEntre(token, agressor) > 1.51) return;
  if (temEscolhaSw(ficha, 'berserk_mastery')) {
    const { pb } = calcula(ficha);
    pedeRevide(token, agressor, { n: 'Revide: Berserker', tx: 'feriu de perto', d: GASTA_A_REACAO + ' Se acertar, +' + pb + ' no dano.', dado: String(pb) });
  }
  if (matadorDeGigantes(token, ficha, agressor))
    pedeRevide(token, agressor, { n: 'Revide: Matador de Gigantes', tx: 'acertou um ataque contra', d: GASTA_A_REACAO });
}
/* erraram um aliado colado em mim (reacoesAoAtaque, 070) */
function defendeFormacaoSw(token, ficha, src, alvos, acertos) {
  if (alvos.includes(token.id) || !temEscolhaSw(ficha, 'formation_mastery') || !noAlcanceDoRevide(token, src)) return;
  const aliadoColado = id => {
    const alvo = MAPA.toks.get(id);
    return !acertos.includes(id) && alvo && !opostos(alvo, token) && metrosEntre(alvo, token) <= 1.51;
  };
  if (alvos.some(aliadoColado))
    avisaOportunidade(src, [token], {
      n: 'Revide: Formação',
      tx: 'errou um aliado ao lado de',
      d: SEM_PROFICIENCIA,
      pen: bonusDeProficiencia(token)
    });
}
/* chegaram a 9 m de quem tem blaster (movimentoReage, 070) */
function tiroRapidoSw(inimigo, ficha, token, entrou) {
  const temBlaster = (ficha.armas || []).some(arma => arma.ativa !== false && (swArmaDoCatalogo(arma) || {}).grupo === 'blaster');
  if (temBlaster && entrou && temEscolhaSw(ficha, 'snapshot_mastery'))
    avisaOportunidade(token, [inimigo], {
      n: 'Revide: Tiro Rápido',
      tx: 'chegou a 9 m de',
      d: 'Gasta a reação para um tiro de blaster.',
      blaster: 1
    });
}
/* conjuraram a até 9 m, do tipo de poder escolhido (conjuracaoReage, 070) */
function interrompePoderSw(inimigo, ficha, token) {
  if (!temEscolhaSw(ficha, 'disruption_mastery') || metrosEntre(inimigo, token) > 9.01) return;
  const tipo = temEscolhaSw(ficha, 'interrompe_forca') ? 'da Força' : temEscolhaSw(ficha, 'interrompe_tec') ? 'de tecnologia' : '';
  if (tipo)
    avisaOportunidade(token, [inimigo], {
      n: 'Revide: Interrupção',
      tx: 'conjurou perto de',
      d: 'Se foi um poder ' + tipo + ', gasta a reação para um ataque.',
      todas: 1
    });
}
/* alguém caiu ou se levantou ao lado de quem tem a Maestria de Investida */
function quedaReageSw(ids, levantou) {
  if (!SESSAO || mesaEhCyberpunk(SESSAO) || !iniciativaLigada() || !regraLigada('eco') || !regraLigada('opo')) return;
  ids
    .map(id => MAPA.toks.get(id))
    .filter(Boolean)
    .forEach(token => {
      const quem = quemReage(token).filter(E => {
        const { f: ficha } = infoDoToken(E);
        return ficha && metrosEntre(E, token) <= 1.51 && temEscolhaSw(ficha, 'onslaught_mastery');
      });
      avisaOportunidade(token, quem, { n: 'Revide: Investida', tx: levantou ? 'se levantou ao lado de' : 'caiu ao lado de', d: GASTA_A_REACAO });
    });
}
/* a arma aparece na caixa desta oportunidade? */
function armaServeNoRevide(mot, arma) {
  const aDistancia = arma.flag === 'r';
  if (mot && mot.blaster) return aDistancia && (swArmaDoCatalogo(arma) || {}).grupo === 'blaster';
  if (mot && mot.soMagia) return false; // Impulsão Arcana (237)
  if (mot && mot.soCom) return arma.nome === mot.soCom; // Cauda Chicoteante (232)
  if (mot && mot.mk) return ehArmaDoCatalogo(arma, mot.mk); // só a arma do item que revida (40-ficha/232)
  return !aDistancia || !!(mot && mot.todas);
}
