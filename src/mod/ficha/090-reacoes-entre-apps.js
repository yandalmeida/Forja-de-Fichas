async function esperaContramagica(token, nome, nv, go, perde, prof, raiz) {
  prof = prof || 0;
  let lista = [];
  try {
    if (SESSAO && token && +nv > 0 && prof < 3 && regraLigada('aju') && economiaLigada(token))
      lista = [...MAPA.toks.values()].filter(E => podeContramagica(E, token, raiz || token.id) && opcoesDeContramagica(E).length);
  } catch (e) {
    lista = [];
  }
  if (!lista.length) {
    go();
    return;
  }
  fechaJanela();
  const R = await pedeReacao('cm', { a: token.id, n: nome, nv: +nv, prof, raiz: raiz || token.id }, lista, 'Conjurando ' + nome + '…');
  if (!SESSAO) return;
  if (!R) {
    go();
    return;
  }
  const resposta = R.r,
    E = MAPA.toks.get(R.e),
    quem = E ? nomeVisto(E) : '?',
    nm = infoDoToken(token).nome;
  let parou,
    tot = '✖',
    det;
  if (resposta.sis === '2014') {
    parou = !!resposta.ok;
    det = resposta.det;
    if (resposta.t != null) tot = resposta.t;
  } else {
    const V = vantagemNoTeste(token, 'sv', 'con'),
      D = rolaDadosExtras(V.dd),
      m = juntaVantagem(V),
      a = sorteiaFace(20),
      b = m ? sorteiaFace(20) : a,
      n = m > 0 ? Math.max(a, b) : Math.min(a, b),
      md = salvaguardaDeCon(token) + V.pen;
    tot = n + md + D.v;
    parou = !(tot >= +resposta.dc);
    det = `${nm}: salvaguarda de CON d20[${a}${m ? ',' + b : ''}] ${comSinal(md)}${D.txt ? ' ' + D.txt : ''} contra CD ${+resposta.dc}`;
  }
  const texto =
    (parou ? nome + ' foi interrompida' : nome + ' segue normalmente') + (parou && resposta.sis !== '2014' ? ' e o espaço de magia não foi gasto' : '');
  publicaNaMesa({ label: quem + ' · ⚡ Contramágica contra ' + nome, total: tot, det: esc(det + ' · ' + texto) });
  if (!parou) {
    avisaNaMesa('✦ ' + quem + ' tentou Contramágica: ' + texto + '.');
    go();
    return;
  }
  perde(resposta.sis !== '2014');
  mostraRolagem({ label: '⚡ Contramágica de ' + quem, total: tot, det: `${esc(det)}<br><b>${esc(texto)}.</b>`, mudo: 1 });
}
