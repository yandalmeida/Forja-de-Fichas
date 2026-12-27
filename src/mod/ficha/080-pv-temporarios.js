function abateRecebe(aviso) {
  try {
    const ficha = minhaFicha();
    if (!ficha || !aviso) return;
    abateDosLivros(ficha, calcula(ficha), aviso); // Toque da Morte (40-ficha/208)
    sugaAVida(ficha, calcula(ficha), aviso); // Bebedor de Almas (mod/mesa/235)
    const c = calcula(ficha),
      src = temporarioFontes(ficha, c).find(x => x.k === 'sombrio');
    if (!src) return;
    let perto = aviso.u === usuarioLogado.id;
    if (!perto && ficha.sis !== '2014') {
      const token = meuTokenNaCena();
      if (token) {
        const mm = +gradeDoMapa().m || 1.5,
          cel = tamanhoDaCelula(),
          d = (Math.hypot(token.x - aviso.x, token.y - aviso.y) / cel) * mm - (((+corpoDe(token).tam || 1) + (+aviso.tam || 1) - 2) * mm) / 2;
        perto = d <= 3.01;
      }
    }
    if (!perto) return;
    const g = ganhaPvTemporario(ficha, src.v, 'Bênção do Sombrio');
    salvaFicha(ficha);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m && m.ficha_id === ficha.id) m.ficha = clone(ficha);
    if (FICHA_RAPIDA.ab || view === 'ficha') desenhaFicha();
    avisaNaMesa('🜏 ' + (aviso.n ? esc(aviso.n) + ' caiu. ' : '') + g.txt);
  } catch (e) {}
}
function abateAvisa(p) {
  mandaParaMesa('abate', p);
  abateRecebe(p);
}
