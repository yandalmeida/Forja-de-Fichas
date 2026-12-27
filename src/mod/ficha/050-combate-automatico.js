/* usa uma habilidade da ficha gastando a ação do turno ('ac', 'bo' ou 're'). Fora da luta só usa; se já gastou, o site avisa e pergunta */
function usaGastando(tempo, usa) {
  const token = SESSAO ? tokenDaFichaAberta() : null;
  if (!token) return usa();
  pedeAcao(
    tempo,
    gasto => {
      gastaAcao(gasto, token);
      usa();
    },
    { src: token }
  );
}
/* regra de Recarga: eco.rcs = armas com Recarga já disparadas nesta ação */
function recargaPode(ficha, w, go) {
  const token = tokenDaFichaAberta();
  if (COMBATE.recJa) {
    COMBATE.recJa = false;
    return true;
  }
  if (!combateTravado() || !regraMarcada('rec') || !economiaLigada(token) || !ehAVezDoToken(token) || COMBATE.viaReac || !temRecarga(ficha, w)) return true;
  const economia = economiaDe(token);
  if (!((+economia.atq || 0) > 0) || (economia.rcs || []).filter(n => n === w.nome).length < Math.max(1, +w.q || 1)) return true;
  COMBATE.rec = { go, t: token.id };
  abreJanela(
    `<h3>🔫 ${esc(w.nome)} precisa recarregar</h3>` +
      `<p>Armas com Recarga disparam uma vez por ação. Você ainda tem ${+economia.atq} ataque(s) nesta ação para usar com` +
      ` outra arma.</p><div style="display:grid;gap:8px">` +
      (temAcaoSobrando(economia) ? '<button class="btn pri" data-a="recvai" data-v="nova">Usar outra ação para disparar</button>' : '') +
      (SESSAO.souMestre || !limiteDeAcoesLigado() ? '<button class="btn" data-a="recvai" data-v="livre">Disparar mesmo assim</button>' : '') +
      `<button class="btn ghost" data-a="fechamodal">Escolher outra arma</button></div>`
  );
  return false;
}
/* tempo de conjuração → tipo de ação */
const tipoDeAcaoDaMagia = d => {
  const t = String((d && d.t) || 'Ação');
  return /rea[çc]/i.test(t) ? 're' : /b[ôo]nus/i.test(t) ? 'bo' : /^\s*(1\s*)?a[çc][ãa]o/i.test(t) ? 'ac' : null;
};
