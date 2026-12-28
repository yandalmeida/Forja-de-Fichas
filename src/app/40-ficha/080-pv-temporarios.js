/* ================= PV TEMPORÁRIOS ================= */
function ganhaPvTemporario(ficha, v, fonte) {
  v = Math.max(0, Math.floor(+v || 0));
  const a = +ficha.pv.temp || 0;
  if (v > a) {
    ficha.pv.temp = v;
    return { ok: true, a, v, txt: (a ? 'Trocou ' + a + ' por ' + v : '+' + v) + ' PV temporários' + (fonte ? ' (' + fonte + ')' : '') };
  }
  return {
    ok: false,
    a,
    v,
    txt: 'Você já tem ' + a + ' PV temporários; os ' + v + (fonte ? ' de ' + fonte : '') + ' não se somam, então ficaram os ' + a + '.'
  };
}
const maximoDaExpressao = e => {
  try {
    return rolaExpressao(String(e).replace(/(\d*)d(\d+)/gi, (_, n, d) => String((+n || 1) * +d))).total;
  } catch (x) {
    return 0;
  }
};
function temporarioFontes(ficha, contas) {
  const fontes = [],
    nb = (ficha.classes.find(x => x.c === 'bruxo') || {}).n || 0,
    v14 = ficha.sis === '2014';
  if (+nb >= (v14 ? 1 : 3) && ficha.classes.some(x => x.c === 'bruxo' && /corruptor$/.test(x.sk || '')))
    fontes.push({
      k: 'sombrio',
      n: 'Bênção do Sombrio',
      v: Math.max(1, contas.m.car + +nb),
      ic: '🜏',
      dica: v14 ? 'Ao reduzir um inimigo a 0 PV.' : 'Ao reduzir um inimigo a 0 PV, ou quando um inimigo cai a até 3 m de você.'
    });
  const toque = typeof toqueDaMorteFonte === 'function' && toqueDaMorteFonte(ficha, contas); // monge da Longa Morte (208)
  if (toque) fontes.push(toque);
  (ficha.inv || []).forEach(k => {
    const x = (window.INV || {})[k.split('#')[0]];
    if (!x || !x.fx || !x.fx.mag) return;
    x.fx.mag.forEach(n => {
      const d = MAGIAS_DND.porNome[n.toLowerCase()];
      if (d && d.kind === 'TEMP' && d.dado) {
        const mx = !!x.fx.magMax;
        fontes.push({ k: 'inv_' + n, n: n + ' (' + x.n + ')', v: mx ? maximoDaExpressao(d.dado) : null, e: mx ? null : d.dado, ic: '🛡' });
      }
    });
  });
  return fontes;
}
function temporarioFontesHTML(f, c) {
  const L = temporarioFontes(f, c);
  if (!L.length) return '';
  return (
    `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px">` +
    `<span class="mute" style="font-size:13px">Ganhar PV temporários:</span>` +
    L.map(
      (x, i) =>
        `<button class="chip" data-a="tempf" data-v="${i}"` + ` title="${esc(x.dica || '')}">${x.ic} ${esc(x.n)} ${x.v != null ? '+' + x.v : esc(x.e)}</button>`
    ).join('') +
    `</div>`
  );
}
