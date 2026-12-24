function abateRecebe(p) {
  try {
    const f = minhaFicha();
    if (!f || !p) return;
    const c = calcula(f),
      src = temporarioFontes(f, c).find(x => x.k === 'sombrio');
    if (!src) return;
    let perto = p.u === usuarioLogado.id;
    if (!perto && f.sis !== '2014') {
      const t = meuTokenNaCena();
      if (t) {
        const mm = +gradeDoMapa().m || 1.5,
          cel = tamanhoDaCelula(),
          d = (Math.hypot(t.x - p.x, t.y - p.y) / cel) * mm - (((+t.tam || 1) + (+p.tam || 1) - 2) * mm) / 2;
        perto = d <= 3.01;
      }
    }
    if (!perto) return;
    const g = ganhaPvTemporario(f, src.v, 'Bênção do Sombrio');
    salvaFicha(f);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m && m.ficha_id === f.id) m.ficha = clone(f);
    if (FICHA_RAPIDA.ab || view === 'ficha') desenhaFicha();
    avisaNaMesa('🜏 ' + (p.n ? esc(p.n) + ' caiu. ' : '') + g.txt);
  } catch (e) {}
}
function abateAvisa(p) {
  mandaParaMesa('abate', p);
  abateRecebe(p);
}
