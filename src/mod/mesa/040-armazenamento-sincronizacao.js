let relogioDasFichas = 0;
const fmP = {};
function fichaOuve(recado) {
  if (!recado || !SESSAO || recado.u === (usuarioLogado || {}).id) return;
  {
    const m = membrosDaMesa.find(x => x.user_id === recado.u);
    if (m && m.privada) {
      if (!SESSAO.souMestre) return;
      /* ficha privada não manda os PV pelo canal da mesa: o mestre busca só ela */ clearTimeout(fmP[recado.u]);
      fmP[recado.u] = setTimeout(async () => {
        const S = SESSAO;
        try {
          const resposta = await SUPABASE.rpc('ficha_da_sessao', { p_sessao: S.id, p_user: recado.u });
          if (!resposta || resposta.error || !resposta.data || SESSAO !== S) return;
          const n = membrosDaMesa.find(x => x.user_id === recado.u);
          if (n && n.privada) {
            n.ficha = resposta.data;
            delete fichasEmCache[recado.u];
            if (view === 'sessao') desenhaMesa(true);
          }
        } catch (e) {}
      }, 350);
      return;
    }
  }
  clearTimeout(relogioDasFichas);
  relogioDasFichas = setTimeout(
    () => {
      if (SESSAO) puxaMembros();
    },
    Math.max(250, 3000 - (Date.now() - relogioDosMembros)) + Math.random() * 400
  );
}
/* o mais recente entre mestre, mapa e ficha */
function horizonteUltimo() {
  if (!SESSAO) return null;
  const lista = [],
    d = desfazerUltimo(),
    o = objetosParaDesfazer(),
    ficha = !SESSAO.souMestre && minhaFicha(),
    copia = copiaParaDesfazer(),
    u = ficha && ultimaMudanca(ficha.id);
  if (d) lista.push({ t: d.ini ? Math.max(d.t, d.h) : d.t, tx: desfazerTexto(d), fn: () => desfazerVolta(1) });
  if (o.length) lista.push({ t: o[o.length - 1].t, tx: o[o.length - 1].rot, fn: desfazObjeto });
  if (copia) lista.push({ t: copia.t, tx: copia.ids.length > 1 ? 'tokens colados' : 'token colado', fn: desfazCopia });
  if (u) lista.push({ t: u.t, tx: textoDaMudanca(u), fn: () => desfazNaFicha(ficha.id) });
  return lista.sort((a, b) => b.t - a.t)[0] || null;
}
