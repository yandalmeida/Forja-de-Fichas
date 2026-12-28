/* ================= VOTO DE INIMIZADE (contra quem ele vale) =================
   O paladino jura contra uma criatura só. ficha.votoAlvo guarda o token dela; quem escolhe e passa adiante é mod/ficha/250. */
/* os ataques deste atacante têm a vantagem do Voto contra este alvo? (vantagemNoAtaque, mod/mesa/060) */
function votoDeInimizadeContra(atacante, alvo) {
  const { f: ficha } = (atacante && alvo && infoDoToken(atacante)) || {};
  return !!ficha && !!(ficha.dmgX || {}).votoini && ficha.votoAlvo === alvo.id;
}
