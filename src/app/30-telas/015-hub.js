/* ================= HUB: APRESENTAÇÃO E PÁGINA PRINCIPAL =================
   #entrada: apresentação para quem chega pela primeira vez (o conteúdo fixo está em pagina.html).
   #hub: página principal universal, acima dos três sistemas: as mesas de todos eles, as portas para cada sistema,
   criar mesa, apoiar e novidades. Desenho: docs/superpowers/specs/2026-12-23-hub-design.md */

function renderEntrada() {
  // o conteúdo é fixo (pagina.html); só as brasas precisam saber que a tela mudou
  brIni();
}

/* a página principal é um módulo (src/mod/hub/): a base só desenha o esqueleto e pede o módulo */
let hubModulo = null;
function renderHub() {
  if (!hubModulo) $('#v-hub').innerHTML = '<p class="hubVazio" style="padding:40px 0">Abrindo a Forja…</p>';
  brIni(); // desliga o fundo animado do sistema (brasas, chuva, estrelas): aqui o fundo é o #hubFundo
  modulo('hub').then(
    M => {
      hubModulo = M;
      if (view === 'hub') M.desenhaHub();
    },
    () => {
      if (view === 'hub') $('#v-hub').innerHTML = '<p class="hubVazio">Não deu para abrir a página principal. Confira a conexão e recarregue.</p>';
    }
  );
}

Object.assign(act, {
  /* "Começar a forjar": quem tem conta vai à página principal; quem não tem vê a caixa de entrar/criar conta */
  forjar() {
    if (SBuser) return go('hub');
    // já escolheu "continuar sem conta": segue para o sistema, sem a caixa de entrar de novo
    let semConta = null;
    try {
      semConta = localStorage.getItem('forja.semconta');
    } catch (e) {}
    if (semConta) return go('inicio');
    if (SB) return loginTela();
    go('hub');
  },
  /* fecha a caixa de entrar e fica na apresentação (ou onde estava) */
  lgfecha() {
    fecharLogin();
  },
  hubsis(b) {
    closeModal();
    poeModo(b.dataset.v);
    go('inicio');
  }
});
