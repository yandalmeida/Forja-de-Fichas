function usarMagiaDeNovo() {
  const ficha = fichaAberta();
  const x = magiaDeNovoDe(ficha);
  if (!x) return;
  const indice = ficha.magias.findIndex(m => m.nome === x.nome);
  const nivel = (ficha.conc ? +ficha.concNv : +ficha.magiaAtivaNv) || +ficha.magias[indice].nv;
  pedeAcao(x.acao, g => {
    COMBATE.mag = g ? { i: indice, g } : null;
    COMBATE.deNovo = { nome: x.nome, d: x.d || null };
    conjuraMagia(indice, 'free', nivel);
  });
}
/* exported botaoMagiaDeNovoHTML, usarMagiaDeNovo */

/* magia sem concentração que se usa de novo: ao conjurar, fica marcada como ativa até o fim do combate (161-conjurar) */
const ficaAtivaSemConcentrar = (doLivro, magia) => !!doLivro && !doLivro.conc && !!MAGIA_DE_NOVO[String(magia.nome || '').toLowerCase()];
