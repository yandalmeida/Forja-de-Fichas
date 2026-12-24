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
      if (view === 'ficha' || $('#fichaRapB')) renderFicha();
    })
    .catch(() => (cpAbasPedido = null));
}
/* nome: uma das funções que o módulo exporta (cpCyberHTML, cpEquipHTML, cpFluxoHTML, cpPapelHTML, cpPersoHTML, cpPmHTML, cpSaudeHTML) */
function cpAbaDoModulo(nome, ...argumentos) {
  if (cpAbasModulo) return cpAbasModulo[nome](...argumentos);
  cpAbasCarrega();
  return '<div class="card cpbox"><p class="mute" style="margin:0">Carregando…</p></div>';
}

/* o Mercado Noturno é um módulo (src/mod/cpr-mercado): o botão baixa o módulo na primeira vez; ao carregar,
   ele troca esta ação pela de verdade (Object.assign em act) e o pedido segue */
act.cmkAbre = function cmkAbreCarregando(...pedido) {
  const estaAcao = act.cmkAbre;
  moduloCpr('cpr-mercado')
    .then(() => {
      if (act.cmkAbre !== estaAcao) act.cmkAbre(...pedido);
    })
    .catch(() => show({ label: 'Mercado Noturno', total: '!', det: 'Não deu para abrir o Mercado Noturno. Confira a internet e tente de novo.' }));
};
