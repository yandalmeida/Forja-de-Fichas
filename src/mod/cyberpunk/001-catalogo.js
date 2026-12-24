/* telas do Cyberpunk chamam isto no começo: se falta o catálogo, mostra "carregando", baixa e desenha de novo */
function cprEsperaCatalogo(alvo, redesenha) {
  if (window.CPR || !window.CPR_URL) return false;
  if (alvo) alvo.innerHTML = '<div class="card"><p class="mute" style="margin:0">Carregando o conteúdo do Cyberpunk…</p></div>';
  carregaCpr().then(redesenha, () => {
    if (alvo)
      alvo.innerHTML = '<div class="card"><p style="margin:0">Não deu para baixar o conteúdo do Cyberpunk. ' + 'Confira a conexão e tente de novo.</p></div>';
  });
  return true;
}
