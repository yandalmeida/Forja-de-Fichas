/* ================= INIMIGOS RÁPIDOS: as entradas no mapa =================
   O gerador e o editor ficam no módulo src/mod/cpr-inimigos (baixado na primeira vez que o mestre usa). Aqui só ficam o
   botão do Novo token e o botão do painel do token. */

/* no Novo token (mestre): abre o gerador */
function cpGeradorBotaoHTML() {
  if (!SES || !SES.souMestre) return '';
  return '<div class="row" style="margin:0 0 10px"><button class="btn" data-a="cpGerador">🎲 ' + 'Gerar inimigos rápido…</button></div>';
}
/* no painel de um token sem dono jogador (mestre): ajustar números, armas e nota */
function cpInimigoPainelHTML(token) {
  if (!SES || !SES.souMestre || !token || token.membro) return '';
  const dados = token.dados || {};
  if (dados.veic || dados.netp || dados.cob) return '';
  const id = esc(token.id);
  return (
    `<div class="mpmont row" style="gap:6px"><button class="btn sm" data-a="cpInimigoEdita" data-v="${id}">✏ Editar inimigo</button>` +
    `<button class="btn sm" data-a="cpInimigoDuplica" data-v="${id}">➕ Duplicar</button></div>`
  );
}
const cpInimigosModulo = () =>
  moduloCpr('cpr-inimigos').catch(() => {
    sesAvisoTxt('Não deu para abrir o gerador de inimigos. Confira a internet.');
    return null;
  });
Object.assign(act, {
  cpGerador() {
    cpInimigosModulo().then(m => m && m.abrirGerador());
  },
  cpInimigoDuplica(botao) {
    cpInimigosModulo().then(m => m && m.duplicar(botao.dataset.v));
  },
  cpInimigoEdita(botao) {
    cpInimigosModulo().then(m => m && m.abrirEditor(botao.dataset.v));
  }
});
