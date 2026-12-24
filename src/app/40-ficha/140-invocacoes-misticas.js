/* ================= INVOCAÇÕES MÍSTICAS ================= */
function classeDeBruxo(f) {
  return f.classes.find(x => x.c === 'bruxo');
}
function invocacaoDaEdicao(ficha, x) {
  if (x.pk === 'phb') return true;
  if (ficha.sis === 'hb') return true;
  return pacoteLiberado(ficha, { pk: x.pk }, true) || pacoteLiberado(ficha, { pk: x.pk + '14' }, true);
}
function invocacaoOf(f) {
  const I = window.INV || {};
  return (f.inv || []).map(k => I[k.split('#')[0]]).filter(Boolean);
}
function pactoDe(ficha) {
  const s = new Set();
  if (ficha.pacto) s.add(ficha.pacto);
  invocacaoOf(ficha).forEach(x => {
    if (x.pacto0) s.add(x.pacto0);
  });
  return s;
}
function invocacaoPorque(ficha, k, x, n) {
  const ps = pactoDe(ficha),
    tem = (ficha.inv || []).map(z => z.split('#')[0]);
  if (x.lv > n) return 'nível ' + x.lv;
  if (x.pacto && !ps.has(x.pacto)) return PACTOS[x.pacto];
  if (x.inv && !tem.includes(x.inv)) return 'requer ' + window.INV[x.inv].n;
  if (x.pat) {
    const b = classeDeBruxo(ficha);
    if (!b || !new RegExp(x.pat + '$').test(b.sk || '')) return 'patrono Bruxa-Rainha';
  }
  if (x.pacto0 && ps.size && !ps.has(x.pacto0)) return 'já tem outro pacto';
  if (!x.rep && tem.includes(k)) return 'já escolhida';
  return '';
}
function invocacaoHTML(ficha, c) {
  const b = classeDeBruxo(ficha);
  if (!b) return '';
  const n = +b.n,
    max = window.INV_N(ficha.sis, n);
  ficha.inv = ficha.inv || [];
  const I = window.INV;
  const pac =
    ficha.sis !== '2024' && n >= 3
      ? `<div style="margin-bottom:10px"><label>Dádiva do Pacto</label><div class="chips">` +
        ['lamina', 'corrente', 'tomo']
          .concat(invocacaoDaEdicao(ficha, { pk: 'tce' }) ? ['talisma'] : [])
          .map(k => `<button class="chip ${ficha.pacto === k ? 'on' : ''}" data-a="setpacto" data-v="${k}">${PACTOS[k]}</button>`)
          .join('') +
        `</div></div>`
      : '';
  const agC = ficha.magias
    .filter(
      magia =>
        +magia.nv === 0 &&
        (() => {
          const d = MAGIAS_DND.porNome[String(magia.nome).toLowerCase()] || (magia.def ? { dado: magia.def.dado } : null);
          return d && (d.dado || LAMINAS[String(magia.nome).toLowerCase()]);
        })()
    )
    .map(m => m.nome);
  const lst = ficha.inv
    .map((k, i) => {
      const x = I[k.split('#')[0]];
      if (!x) return '';
      const e = x.fx || {},
        bad = invocacaoPorque({ ...ficha, inv: ficha.inv.filter((_, j) => j !== i) }, k.split('#')[0], x, n);
      return (
        `<div class="wp"><div><b>${esc(x.n)}</b>` +
        (x.pk !== 'phb' ? ` <span class="mute" style="font-size:13px">${esc(NOME_DOS_PACOTES[x.pk] || x.pk)}</span>` : '') +
        `<small class="mute" style="display:block">${esc(x.r)}</small>` +
        (e.mag
          ? `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px">` +
            `<small style="color:var(--sup)">À vontade:</small>` +
            e.mag.map(n => `<button class="chip" data-a="invmag" data-v="${esc(n)}" data-k="${esc(k)}">✨ ${esc(n)}</button>`).join('') +
            `</div>`
          : '') +
        (e.rs ? `<small style="display:block;color:var(--sup)">Usos na aba Combate (Recursos)</small>` : '') +
        (e.agon
          ? `<label class="row" style="gap:6px;margin:6px 0 0;font-size:14px;flex-wrap:wrap">Truque: ` +
            `<select data-agon="${esc(k)}" style="width:auto;min-height:36px">` +
            [...new Set(['Rajada Mística', ...agC])]
              .map(n => `<option${((ficha.agonE || {})[k] || 'Rajada Mística') === n ? ' selected' : ''}>${esc(n)}</option>`)
              .join('') +
            `</select></label>`
          : '') +
        (bad ? `<small style="display:block;color:var(--acc)">Requisito não cumprido: ${esc(bad)}</small>` : '') +
        `</div><button class="btn sm" data-a="invdel" data-v="${i}" aria-label="Remover ${esc(x.n)}">✕</button></div>`
      );
    })
    .join('');
  return (
    `<div class="card" style="margin-bottom:12px">` +
    `<h3>Invocações Místicas ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${ficha.inv.length}/${max}</span>` +
    `</h3>${pac}\n ` +
    (max ? '' : '<p class="mute" style="margin:0 0 8px">Você ganha invocações no 2º nível de bruxo.</p>') +
    (lst || (max ? '<p class="mute" style="margin:0">Nenhuma escolhida ainda.</p>' : '')) +
    `\n ` +
    (ficha.inv.length > max ? `<p style="color:var(--acc);font-size:14px;margin:8px 0 0">Você tem mais invocações do que o nível permite (${max}).</p>` : '') +
    `\n ` +
    (max ? `<button class="btn sm" style="margin-top:10px" data-a="invpick">+ Invocação</button>` : '') +
    `</div>`
  );
}
