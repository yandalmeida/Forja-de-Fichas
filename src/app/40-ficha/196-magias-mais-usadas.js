/* ================= MAGIAS MAIS USADAS: o que faltava na mesa =================
   Levantamento de 24/12/2026 (docs/frentes/automacao-dnd.md, parte 9): das ~80 magias mais usadas, quase todas já tinham dano,
   salvaguarda, efeito (EFEITO_MAGIA), zona (EFEITOS_DAS_ZONAS) ou escolha (MAGIAS_COM_ESCOLHA). Aqui ficam as que precisavam de algo próprio. */

/* Auxílio (2º círculo): até 3 criaturas ganham 5 PV máximos e atuais (+5 por círculo acima do 2º) por 8 horas.
   Na ficha fica em f.pv.auxilio (calc soma ao máximo; o descanso longo tira). Em criatura do mestre sobe dados.max e dados.hp.
   Chamada por conjuraMagia (mod/ficha/160-magias) depois de gastar o espaço. */
function auxilioAoConjurar(f, sp, circulo) {
  if (!f || !sp || !/^aux[ií]lio$/i.test(String(sp.nome || '').trim())) return;
  const valor = 5 * Math.max(1, (+circulo || 2) - 1);
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    if (auxilioNaFicha(f, valor) && view === 'ficha') desenhaFicha();
    return mostraAviso('Auxílio: +' + valor + ' PV máximos e atuais em você. Na mesa, marque até 3 criaturas antes de conjurar.');
  }
  const marcados = [...MAPA.alvos].filter(id => MAPA.toks.has(id)).slice(0, 3);
  const quem = marcados.length ? marcados : [eu.id];
  pedeCondicoes(quem, [], 'Auxílio', { src: eu.id, aux: valor });
  avisaNaMesa('✨ Auxílio: +' + valor + ' PV máximos e atuais para ' + esc(quem.map(id => nomeVisto(MAPA.toks.get(id))).join(', ')) + '.');
}

/* sobe o máximo e os PV atuais da ficha; um Auxílio maior substitui o menor (não somam) */
function auxilioNaFicha(f, valor) {
  const antes = +f.pv.auxilio || 0;
  if (valor <= antes) return false;
  f.pv.auxilio = valor;
  f.pv.atual = Math.min(calcula(f).pv, (+f.pv.atual || 0) + valor - antes);
  salvaFicha(f);
  return true;
}

/* no aparelho de quem controla o token (poeEfeito, mod/mesa/060, quando o efeito traz aux) */
function auxilioNoToken(t, valor) {
  const minha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  if (t.membro && usuarioLogado && t.membro === usuarioLogado.id && minha) {
    if (auxilioNaFicha(minha, valor) && view === 'ficha' && fichaAberta() === minha) desenhaFicha();
    return;
  }
  const d = t.dados || {};
  if (d.max == null) return;
  const ganho = Math.max(0, valor - (+d.aux || 0));
  if (ganho) salvaDadosDoToken(t, { max: +d.max + ganho, hp: (+d.hp || 0) + ganho, aux: valor });
}

/* exported auxilioAoConjurar, auxilioNoToken */
