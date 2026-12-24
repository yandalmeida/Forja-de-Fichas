/* ================= PRIMEIRA TELA DO VISITANTE =================
   Roda dentro da página, antes de o aplicativo baixar. Quem chega sem conta vê a apresentação (#entrada), que já está pronta em
   pagina.html, sem esperar o resto do site. O aplicativo confirma a escolha depois (marcaVisitante, 30-telas/015-hub.js).
   Um toque num botão antes da hora fica guardado em window.CLIQUE_GUARDADO e é refeito por soltaCliqueGuardado (015-hub.js). */
(function () {
  const pagina = document.body;
  // só os endereços que levam o visitante à apresentação; convites, fichas compartilhadas e links de senha seguem o caminho normal
  const levaAApresentacao = /^#?(entrada|hub|inicio)?$/.test(location.hash);
  if (!levaAApresentacao || location.hostname === 'forja.test') return;
  try {
    const temConta = Object.keys(localStorage).some(chave => /^sb-.+-auth-token/.test(chave));
    if (temConta || localStorage.getItem('forja.semconta')) return;
  } catch (e) {
    return;
  }
  pagina.dataset.visitante = '1';
  pagina.dataset.view = 'entrada';
  document.getElementById('v-entrada').hidden = false;
  document.getElementById('contaBtn').hidden = false;
  document.querySelector('claude-header .logo').setAttribute('href', '#entrada');

  window.CLIQUE_GUARDADO = { botao: null, ouvinte: guardaClique };
  document.addEventListener('click', guardaClique, true);
  function guardaClique(evento) {
    const botao = evento.target.closest('[data-a]');
    if (!botao) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    const anterior = window.CLIQUE_GUARDADO.botao;
    if (anterior) anterior.removeAttribute('aria-busy');
    window.CLIQUE_GUARDADO.botao = botao;
    botao.setAttribute('aria-busy', 'true');
  }
})();
