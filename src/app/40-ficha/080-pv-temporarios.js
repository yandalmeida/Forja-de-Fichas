/* ================= PV TEMPORÁRIOS ================= */
function tempGanha(f, v, fonte) {
  v = Math.max(0, Math.floor(+v || 0));
  const a = +f.pv.temp || 0;
  if (v > a) {
    f.pv.temp = v;
    return { ok: true, a, v, txt: (a ? 'Trocou ' + a + ' por ' + v : '+' + v) + ' PV temporários' + (fonte ? ' (' + fonte + ')' : '') };
  }
  return {
    ok: false,
    a,
    v,
    txt: 'Você já tem ' + a + ' PV temporários; os ' + v + (fonte ? ' de ' + fonte : '') + ' não se somam, então ficaram os ' + a + '.'
  };
}
const maxExpr = e => {
  try {
    return rollExpr(String(e).replace(/(\d*)d(\d+)/gi, (_, n, d) => String((+n || 1) * +d))).total;
  } catch (x) {
    return 0;
  }
};
function tempFontes(f, c) {
  const o = [],
    nb = (f.classes.find(x => x.c === 'bruxo') || {}).n || 0,
    v14 = f.sis === '2014';
  if (+nb >= 3 && f.classes.some(x => x.c === 'bruxo' && /corruptor$/.test(x.sk || '')))
    o.push({
      k: 'sombrio',
      n: 'Bênção do Sombrio',
      v: Math.max(1, c.m.car + +nb),
      ic: '🜏',
      dica: v14 ? 'Ao reduzir um inimigo a 0 PV.' : 'Ao reduzir um inimigo a 0 PV, ou quando um inimigo cai a até 3 m de você.'
    });
  (f.inv || []).forEach(k => {
    const x = (window.INV || {})[k.split('#')[0]];
    if (!x || !x.fx || !x.fx.mag) return;
    x.fx.mag.forEach(n => {
      const d = MG.porNome[n.toLowerCase()];
      if (d && d.kind === 'TEMP' && d.dado) {
        const mx = !!x.fx.magMax;
        o.push({ k: 'inv_' + n, n: n + ' (' + x.n + ')', v: mx ? maxExpr(d.dado) : null, e: mx ? null : d.dado, ic: '🛡' });
      }
    });
  });
  return o;
}
function tempFontesHTML(f, c) {
  const L = tempFontes(f, c);
  if (!L.length) return '';
  return (
    `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px"><span class="mute" style="font-size:13px">Ganhar PV` +
    ` temporários:</span>${L.map((x, i) => `<button class="chip" data-a="tempf" data-v="${i}" title="${esc(x.dica || '')}">${x.ic} ${esc(x.n)} ${x.v != null ? '+' + x.v : esc(x.e)}</button>`).join('')}</div>`
  );
}
function abateRecebe(p) {
  try {
    const f = minhaFicha();
    if (!f || !p) return;
    const c = calc(f),
      src = tempFontes(f, c).find(x => x.k === 'sombrio');
    if (!src) return;
    let perto = p.u === SBuser.id;
    if (!perto && f.sis !== '2014') {
      const t = aoeMeuTok();
      if (t) {
        const mm = +mpG().m || 1.5,
          cel = mpCel(),
          d = (Math.hypot(t.x - p.x, t.y - p.y) / cel) * mm - (((+t.tam || 1) + (+p.tam || 1) - 2) * mm) / 2;
        perto = d <= 3.01;
      }
    }
    if (!perto) return;
    const g = tempGanha(f, src.v, 'Bênção do Sombrio');
    save(f);
    const m = sesMembros.find(x => x.user_id === SBuser.id);
    if (m && m.ficha_id === f.id) m.ficha = clone(f);
    if (FR.ab || view === 'ficha') renderFicha();
    sesAvisoTxt('🜏 ' + (p.n ? esc(p.n) + ' caiu. ' : '') + g.txt);
  } catch (e) {}
}
function abateAvisa(p) {
  mpSend('abate', p);
  abateRecebe(p);
}
