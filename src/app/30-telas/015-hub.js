/* ================= HUB: APRESENTAÇÃO E PÁGINA PRINCIPAL =================
   #entrada: apresentação para quem chega pela primeira vez (o conteúdo fixo está em pagina.html).
   #hub: página principal universal, acima dos três sistemas: as mesas de todos eles, as portas para cada sistema,
   criar mesa, apoiar e novidades. Desenho: docs/superpowers/specs/2026-12-23-hub-design.md */

function renderEntrada() {
  // o conteúdo é fixo (pagina.html); só as brasas precisam saber que a tela mudou
  iniciaFundo();
}

/* visitante: sem conta e sem ter escolhido "continuar sem conta" (o arranque, 10-nucleo/040, liga quando confirma que não há
   sessão). Enquanto dura, o site fica na apresentação: Tomo, sistemas e mesas só depois de entrar ou escolher seguir sem conta;
   as Novidades abrem no visual da apresentação e o logo volta para ela. */
let visitante = !!document.body.dataset.visitante; // src/abertura já marca quem chega sem conta, antes de o aplicativo baixar
function marcaVisitante(sim) {
  visitante = !!sim;
  if (visitante) document.body.dataset.visitante = '1';
  else delete document.body.dataset.visitante;
  const logo = $('claude-header .logo');
  if (logo) logo.setAttribute('href', visitante ? '#entrada' : '#hub');
  if (!visitante) revisaSegundoPlano();
}
/* toque dado antes de o aplicativo e o login ficarem prontos (src/abertura guarda): agora sim, faz o que o botão pede */
function soltaCliqueGuardado() {
  const guardado = window.CLIQUE_GUARDADO;
  if (!guardado) return;
  window.CLIQUE_GUARDADO = null;
  document.removeEventListener('click', guardado.ouvinte, true);
  if (!guardado.botao) return;
  guardado.botao.removeAttribute('aria-busy');
  if (guardado.botao.isConnected && visitante) guardado.botao.click();
}
/* telas que o visitante pode abrir: a apresentação, as novidades e a lista de mesas quando veio de um convite (#sessao/CÓDIGO) */
function telaDoVisitante(tela) {
  if (!visitante || tela === 'entrada' || tela === 'novidades') return tela;
  if (tela === 'sessoes' && codigoDoConvite) return tela;
  return 'entrada';
}

/* "virada" do hub: na primeira visita depois do lançamento, cada aparelho sai da conta uma vez (só neste aparelho, sem apagar
   fichas) e esquece o "continuar sem conta", para todo mundo conhecer a apresentação. Não vale nas páginas de teste
   (arquivo, forja.test, 127.0.0.1) nem num link de senha nova, que precisa da sessão (fica para a próxima visita). */
const VIRADA_DO_HUB = '2026.12.26-f';
function precisaDaViradaDoHub(lugar = location) {
  if (lugar.protocol === 'file:' || ['forja.test', '127.0.0.1'].includes(lugar.hostname)) return false;
  if (/access_token|type=recovery|error_code/.test(lugar.hash || '')) return false;
  try {
    return localStorage.getItem('forja.virada') !== VIRADA_DO_HUB;
  } catch (e) {
    return false;
  }
}
async function viradaDoHub() {
  if (!precisaDaViradaDoHub()) return;
  try {
    localStorage.setItem('forja.virada', VIRADA_DO_HUB);
    localStorage.removeItem('forja.semconta');
    localStorage.removeItem(CHAVE_DA_SESSAO); // a mesa aberta da última vez também não reabre sozinha
  } catch (e) {}
  try {
    await SUPABASE.auth.signOut({ scope: 'local' });
  } catch (e) {}
  if (/^#(ver|sessao|mesa|criacao)\//.test(location.hash)) return;
  history.replaceState(null, '', location.pathname + location.search + '#entrada');
  abreRota(); // a primeira tela já tinha sido desenhada com o endereço antigo
}

/* a página principal é um módulo (src/mod/hub/): a base só desenha o esqueleto e pede o módulo */
let hubModulo = null;
function renderHub() {
  if (!hubModulo) $('#v-hub').innerHTML = '<p class="hubVazio" style="padding:40px 0">Abrindo a Forja…</p>';
  iniciaFundo(); // desliga o fundo animado do sistema (brasas, chuva, estrelas): aqui o fundo é o #hubFundo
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
  /* botão do inseto no topo: abre "Fale com a Forja" já em "bug", de qualquer tela (o formulário mora no módulo do hub) */
  relatar() {
    modulo('hub').then(
      () => act.falenova({ dataset: { v: 'bug' } }),
      () => mostraRolagem({ label: 'A Forja', total: '!', det: 'Não deu para abrir o formulário. Confira a conexão e tente de novo.' })
    );
  },
  /* "Começar a forjar": quem tem conta vai à página principal; quem não tem vê a caixa de entrar/criar conta */
  forjar() {
    if (usuarioLogado) return vaiPara('hub');
    // já escolheu "continuar sem conta": segue para o sistema, sem a caixa de entrar de novo
    let semConta = null;
    try {
      semConta = localStorage.getItem('forja.semconta');
    } catch (e) {}
    if (semConta) return vaiPara('inicio');
    if (SUPABASE) return loginTela('criar'); // quem começa agora ainda não tem conta
    vaiPara('hub');
  },
  /* fecha a caixa de entrar e fica na apresentação (ou onde estava) */
  lgfecha() {
    fecharLogin();
  },
  hubsis(b) {
    fechaJanela();
    poeModo(b.dataset.v);
    // visitante: guarda o sistema escolhido e pede para entrar (ou seguir sem conta) antes de abrir
    if (visitante) return SUPABASE ? loginTela('criar') : vaiPara('inicio');
    vaiPara('inicio');
  }
});
