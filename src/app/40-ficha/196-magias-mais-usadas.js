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

/* exported auxilioAoConjurar, auxilioNoToken */
