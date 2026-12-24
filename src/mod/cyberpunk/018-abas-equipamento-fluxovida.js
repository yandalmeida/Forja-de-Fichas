/* ================= ABAS DA FICHA DE CYBERPUNK EM MÓDULO =================
   Equipamento, Cyberware e Fluxovida são desenhadas pelo módulo src/mod/cpr-abas. Ele é pedido assim que uma ficha de
   Cyberpunk é desenhada (qualquer aba), então quase sempre já chegou quando a pessoa toca na aba. Se ainda não chegou,
   a aba mostra "Carregando…" e se desenha de novo quando o módulo carrega. */
let cpAbasModulo = null;
let cpAbasPedido = null;
function cpAbasCarrega() {
  if (cpAbasModulo || cpAbasPedido) return;
  cpAbasPedido = moduloCpr('cpr-abas')
    .then(abas => {
      cpAbasModulo = abas;
      if (view === 'ficha' || $('#fichaRapB')) desenhaFicha();
    })
    .catch(() => (cpAbasPedido = null));
}
/* nome: uma das funções que o módulo exporta (cpCyberHTML, cpEquipHTML, cpFluxoHTML, cpPapelHTML, cpPersonagemHTML, cpPontosDeMelhoriaHTML, cpSaudeHTML) */
function cpAbaDoModulo(nome, ...argumentos) {
  if (cpAbasModulo) return cpAbasModulo[nome](...argumentos);
  cpAbasCarrega();
  return '<div class="card cpbox"><p class="mute" style="margin:0">Carregando…</p></div>';
}
