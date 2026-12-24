function usarMagiaDeNovo() {
  const ficha = fichaAberta();
  const x = magiaDeNovoDe(ficha);
  if (!x) return;
  const indice = ficha.magias.findIndex(m => m.nome === ficha.conc);
  const nivel = +ficha.concNv || +ficha.magias[indice].nv;
  pedeAcao(x.acao, g => {
    COMBATE.mag = g ? { i: indice, g } : null;
    COMBATE.deNovo = { nome: ficha.conc, d: x.d || null };
    conjuraMagia(indice, 'free', nivel);
  });
}
/* exported botaoMagiaDeNovoHTML, usarMagiaDeNovo */
