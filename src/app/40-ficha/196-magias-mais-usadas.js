/* ================= MAGIAS MAIS USADAS: o que faltava na mesa =================
   Levantamento de 24/12/2026 (docs/frentes/automacao-dnd.md, parte 9): das ~80 magias mais usadas, quase todas já tinham dano,
   salvaguarda, efeito (EFEITO_MAGIA), zona (EFEITOS_DAS_ZONAS) ou escolha (MAGIAS_COM_ESCOLHA). Aqui ficam as que precisavam de algo próprio. */

/* Auxílio (2º círculo): até 3 criaturas ganham 5 PV máximos e atuais (+5 por círculo acima do 2º) por 8 horas.
   Na ficha fica em f.pv.auxilio (calc soma ao máximo; o descanso longo tira). Em criatura do mestre sobe dados.max e dados.hp.
   Chamada por conjuraMagia (mod/ficha/160-magias) depois de gastar o espaço. */
function auxilioAoConjurar(ficha, sp, circulo) {
  if (!ficha || !sp || !/^aux[ií]lio$/i.test(String(sp.nome || '').trim())) return;
  const valor = 5 * Math.max(1, (+circulo || 2) - 1);
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    if (auxilioNaFicha(ficha, valor) && view === 'ficha') desenhaFicha();
    return mostraAviso('Auxílio: +' + valor + ' PV máximos e atuais em você. Na mesa, marque até 3 criaturas antes de conjurar.');
  }
  const marcados = [...MAPA.alvos].filter(id => MAPA.toks.has(id)).slice(0, 3);
  const quem = marcados.length ? marcados : [eu.id];
  pedeCondicoes(quem, [], 'Auxílio', { src: eu.id, aux: valor });
  avisaNaMesa('✨ Auxílio: +' + valor + ' PV máximos e atuais para ' + esc(quem.map(id => nomeVisto(MAPA.toks.get(id))).join(', ')) + '.');
}

/* sobe o máximo e os PV atuais da ficha; um Auxílio maior substitui o menor (não somam) */
function auxilioNaFicha(ficha, valor) {
  const antes = +ficha.pv.auxilio || 0;
  if (valor <= antes) return false;
  ficha.pv.auxilio = valor;
  ficha.pv.atual = Math.min(calcula(ficha).pv, (+ficha.pv.atual || 0) + valor - antes);
  salvaFicha(ficha);
  return true;
}

/* no aparelho de quem controla o token (poeEfeito, mod/mesa/060, quando o efeito traz aux) */
function auxilioNoToken(token, valor) {
  const minha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  if (token.membro && usuarioLogado && token.membro === usuarioLogado.id && minha) {
    if (auxilioNaFicha(minha, valor) && view === 'ficha' && fichaAberta() === minha) desenhaFicha();
    return;
  }
  const dados = token.dados || {};
  if (dados.max == null) return;
  const ganho = Math.max(0, valor - (+dados.aux || 0));
  if (ganho) salvaDadosDoToken(token, { max: +dados.max + ganho, hp: (+dados.hp || 0) + ganho, aux: valor });
}

/* Arma Mágica: a arma (sem bônus próprio) ganha +1 no ataque e no dano; +2 com espaço do 4º (2024: 3º) e +3 do 6º em diante.
   Em 2014 dura enquanto você se concentra; em 2024 não pede concentração e dura até o descanso longo (1 hora na regra).
   Guarda em ficha.armaMagica { nome, b, semConc }; contaDoAtaque (10-nucleo/080) soma por armaMagicaBonus. Chamada por pagaMagia. */
function armaMagicaAoConjurar(ficha, magia, circulo) {
  if (!ficha || !magia || !/^arma m[aá]gica$|^magic weapon$/i.test(String(magia.nome || '').trim())) return;
  const em2014 = ficha.sis === '2014';
  const n = +circulo || 2;
  const bonus = n >= 6 ? 3 : n >= (em2014 ? 4 : 3) ? 2 : 1;
  const comum = (ficha.armas || []).find(w => !(+w.bonus || 0) && w.nome) || (ficha.armas || [])[0];
  if (!comum) return mostraAviso('Arma Mágica: a ficha não tem arma para encantar.');
  ficha.armaMagica = { nome: comum.nome, b: bonus, semConc: !em2014 };
  salvaFicha(ficha);
  if (view === 'ficha') desenhaFicha();
  const duracao = em2014 ? 'enquanto você se concentrar' : 'até o descanso longo (1 hora)';
  mostraAviso('✨ Arma Mágica: ' + comum.nome + ' ganha +' + bonus + ' no ataque e no dano ' + duracao + '.');
}
/* bônus da Arma Mágica nesta arma agora (0 se a magia acabou ou a arma é outra) */
function armaMagicaBonus(ficha, arma) {
  const am = ficha && ficha.armaMagica;
  if (!am || !arma || arma.nome !== am.nome) return 0;
  if (!am.semConc && !/^arma m[aá]gica$|^magic weapon$/i.test(String(ficha.conc || ''))) return 0;
  return +am.b || 0;
}

/* exported auxilioAoConjurar, auxilioNoToken, armaMagicaAoConjurar, armaMagicaBonus */
