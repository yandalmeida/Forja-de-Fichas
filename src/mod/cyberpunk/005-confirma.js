/* exported cpConfirma */
/* ================= CONFIRMAR NUM QUADRO DO SITE =================
   No lugar do confirm() do navegador (plano de padronização: o resto do site pergunta com os próprios quadros).
   cpConfirma(texto, aoConfirmar, rotuloSim): mostra a pergunta; "Sim" roda aoConfirmar, "Cancelar" só fecha. */
let cpConfirmaFn = null;
function cpConfirma(texto, aoConfirmar, rotuloSim = 'Sim') {
  cpConfirmaFn = aoConfirmar;
  abreJanela(
    `<h3>Confirmar</h3><p style="margin:0 0 14px">${esc(texto)}</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="cpConfirmaSim">${esc(rotuloSim)}</button></div>`
  );
}
Object.assign(act, {
  cpConfirmaSim() {
    const fn = cpConfirmaFn;
    cpConfirmaFn = null;
    fechaJanela();
    if (fn) fn();
  }
});
