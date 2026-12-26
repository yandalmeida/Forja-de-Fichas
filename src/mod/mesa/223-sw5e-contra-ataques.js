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
  return !aDistancia || !!(mot && mot.todas);
}
