function abateRecebe(p) {
  try {
    const ficha = minhaFicha();
    if (!ficha || !p) return;
    const c = calcula(ficha),
      src = temporarioFontes(ficha, c).find(x => x.k === 'sombrio');
    if (!src) return;
    let perto = p.u === usuarioLogado.id;
    if (!perto && ficha.sis !== '2014') {
      const token = meuTokenNaCena();
      if (token) {
        const mm = +gradeDoMapa().m || 1.5,
          cel = tamanhoDaCelula(),
          d = (Math.hypot(token.x - p.x, token.y - p.y) / cel) * mm - (((+token.tam || 1) + (+p.tam || 1) - 2) * mm) / 2;
        perto = d <= 3.01;
      }
    }
    if (!perto) return;
    const g = ganhaPvTemporario(ficha, src.v, 'Bênção do Sombrio');
    salvaFicha(ficha);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m && m.ficha_id === ficha.id) m.ficha = clone(ficha);
    if (FICHA_RAPIDA.ab || view === 'ficha') desenhaFicha();
    avisaNaMesa('🜏 ' + (p.n ? esc(p.n) + ' caiu. ' : '') + g.txt);
  } catch (e) {}
}
function abateAvisa(p) {
  mandaParaMesa('abate', p);
  abateRecebe(p);
}
