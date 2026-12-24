function usarMagiaDeNovo() {
  const f = fichaAberta();
  const x = magiaDeNovoDe(f);
  if (!x) return;
  const indice = f.magias.findIndex(m => m.nome === f.conc);
  const nivel = +f.concNv || +f.magias[indice].nv;
  pedeAcao(x.acao, g => {
    COMBATE.mag = g ? { i: indice, g } : null;
    COMBATE.deNovo = { nome: f.conc, d: x.d || null };
    conjuraMagia(indice, 'free', nivel);
  });
}
/* exported botaoMagiaDeNovoHTML, usarMagiaDeNovo */
