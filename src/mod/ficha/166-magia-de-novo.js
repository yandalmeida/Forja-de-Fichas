function usarMagiaDeNovo() {
  const f = F();
  const x = magiaDeNovoDe(f);
  if (!x) return;
  const indice = f.magias.findIndex(m => m.nome === f.conc);
  const nivel = +f.concNv || +f.magias[indice].nv;
  ecoPede(x.acao, g => {
    CB.mag = g ? { i: indice, g } : null;
    CB.deNovo = { nome: f.conc, d: x.d || null };
    doCast(indice, 'free', nivel);
  });
}
/* exported botaoMagiaDeNovoHTML, usarMagiaDeNovo */
