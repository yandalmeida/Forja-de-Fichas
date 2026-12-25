/* ================= TAMANHO DO PERSONAGEM =================
   Na ficha dá para escolher o tamanho do personagem (Miúdo a Imenso, ou um valor livre em quadrados).
   O valor fica em f.tokTam (o mesmo da aparência do token, 50-oficina/070-tokens-personagens.js); sem ele vale o da espécie (tamanhoDoToken).
   O token de quem joga com a ficha acompanha: a mesa confere ao puxar os tokens (carregaTokens) e muda quando o tamanho da ficha muda. */

/* leva o tamanho da ficha para o token do jogador na mesa aberta (o mestre ainda pode mudar o token à mão) */
function tamanhoSegueNaMesa(ficha) {
  if (!ficha || !SESSAO || !usuarioLogado || !MAPA.toks || typeof window.gravaColunasDoToken !== 'function') return;
  const eu = membrosDaMesa.find(m => m.user_id === usuarioLogado.id);
  if (!eu || eu.ficha_id !== ficha.id) return;
  const tam = tamanhoDoToken(ficha);
  let mudou = false;
  for (const token of MAPA.toks.values()) {
    // só o token do personagem; transformado (forma selvagem, Aumentar) guarda o tamanho de antes em dados.tamo
    if (token.membro !== usuarioLogado.id || +token.tam === tam || (token.dados && token.dados.tamo)) continue;
    token.tam = tam;
    if (typeof window.encaixaNaGrade === 'function') window.encaixaNaGrade(token);
    window.gravaColunasDoToken(token.id, { tam, x: token.x, y: token.y });
    mudou = true;
  }
  if (mudou && typeof window.desenhaMapaTokens === 'function') window.desenhaMapaTokens();
}

Object.assign(act, {
  fichatam() {
    const f = fichaAberta();
    if (f) abreJanela(tamanhoDoPersonagemHTML(f.id));
  }
});
