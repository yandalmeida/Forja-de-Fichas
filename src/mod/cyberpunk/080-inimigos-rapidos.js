const cpInimigosModulo = () =>
  moduloCpr('cpr-inimigos').catch(() => {
    avisaNaMesa('Não deu para abrir o gerador de inimigos. Confira a internet.');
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
