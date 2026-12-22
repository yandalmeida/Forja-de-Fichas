/* ================= INVOCAÇÕES MÍSTICAS ================= */
function invBruxo(f) {
  return f.classes.find(x => x.c === 'bruxo');
}
function invVer(f) {
  return f.sis === '2014' ? '14' : f.sis === '2024' ? '24' : '*';
}
function invPk(f, x) {
  if (x.pk === 'phb') return true;
  if (f.sis === 'hb') return true;
  return okPk(f, { pk: x.pk }, true) || okPk(f, { pk: x.pk + '14' }, true);
}
function invOf(f) {
  const I = window.INV || {};
  return (f.inv || []).map(k => I[k.split('#')[0]]).filter(Boolean);
}
function pactoDe(f) {
  const s = new Set();
  if (f.pacto) s.add(f.pacto);
  invOf(f).forEach(x => {
    if (x.pacto0) s.add(x.pacto0);
  });
  return s;
}
function invPorque(f, k, x, n) {
  const ps = pactoDe(f),
    tem = (f.inv || []).map(z => z.split('#')[0]);
  if (x.lv > n) return 'nível ' + x.lv;
  if (x.pacto && !ps.has(x.pacto)) return PACTOS[x.pacto];
  if (x.inv && !tem.includes(x.inv)) return 'requer ' + window.INV[x.inv].n;
  if (x.pat) {
    const b = invBruxo(f);
    if (!b || !new RegExp(x.pat + '$').test(b.sk || '')) return 'patrono Bruxa-Rainha';
  }
  if (x.pacto0 && ps.size && !ps.has(x.pacto0)) return 'já tem outro pacto';
  if (!x.rep && tem.includes(k)) return 'já escolhida';
  return '';
}
function invHTML(f, c) {
  const b = invBruxo(f);
  if (!b) return '';
  const n = +b.n,
    max = window.INV_N(f.sis, n);
  f.inv = f.inv || [];
  const I = window.INV;
  const pac =
    f.sis !== '2024' && n >= 3
      ? `<div style="margin-bottom:10px"><label>Dádiva do Pacto</label><div class="chips">${['lamina', 'corrente', 'tomo']
          .concat(invPk(f, { pk: 'tce' }) ? ['talisma'] : [])
          .map(k => `<button class="chip ${f.pacto === k ? 'on' : ''}" data-a="setpacto" data-v="${k}">${PACTOS[k]}</button>`)
          .join('')}</div>` + `</div>`
      : '';
  const agC = f.magias
    .filter(
      m =>
        +m.nv === 0 &&
        (() => {
          const d = MG.porNome[String(m.nome).toLowerCase()] || (m.def ? { dado: m.def.dado } : null);
          return d && (d.dado || LAMX[String(m.nome).toLowerCase()]);
        })()
    )
    .map(m => m.nome);
  const lst = f.inv
    .map((k, i) => {
      const x = I[k.split('#')[0]];
      if (!x) return '';
      const e = x.fx || {},
        bad = invPorque({ ...f, inv: f.inv.filter((_, j) => j !== i) }, k.split('#')[0], x, n);
      return (
        `<div class="wp"><div><b>${esc(x.n)}</b>${x.pk !== 'phb' ? ` <span class="mute" style="font-size:13px">${esc(PACKS[x.pk] || x.pk)}</span>` : ''}<small` +
        ` class="mute" style="display:block">${esc(x.r)}</small>${e.mag ? `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px"><small style="color:var(--sup)">À vontade:</small>${e.mag.map(n => `<button class="chip" data-a="invmag" data-v="${esc(n)}" data-k="${esc(k)}">✨ ${esc(n)}</button>`).join('')}</div>` : ''}${e.rs ? `<small style="display:block;color:var(--sup)">Usos na aba Combate (Recursos)</small>` : ''}${e.agon ? `<label class="row" style="gap:6px;margin:6px 0 0;font-size:14px;flex-wrap:wrap">Truque: <select data-agon="${esc(k)}" style="width:auto;min-height:36px">${[...new Set(['Rajada Mística', ...agC])].map(n => `<option${((f.agonE || {})[k] || 'Rajada Mística') === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>` + `</label>` : ''}${bad ? `<small style="display:block;color:var(--acc)">Requisito não cumprido: ${esc(bad)}</small>` : ''}</div>` +
        `<button class="btn sm" data-a="invdel" data-v="${i}" aria-label="Remover ${esc(x.n)}">✕</button></div>`
      );
    })
    .join('');
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Invocações Místicas <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${f.inv.length}/${max}</span>` +
    (`</h3>${pac}
 ${max ? '' : '<p class="mute" style="margin:0 0 8px">Você ganha invocações no 2º nível de bruxo.</p>'}${lst || (max ? '<p class="mute" style="margin:0">Nenhuma escolhida ainda.</p>' : '')}
` +
      ` ${f.inv.length > max ? `<p style="color:var(--acc);font-size:14px;margin:8px 0 0">Você tem mais invocações do que o nível permite (${max}).</p>` : ''}
` +
      ` ${max ? `<button class="btn sm" style="margin-top:10px" data-a="invpick">+ Invocação</button>` : ''}</div>`)
  );
}
function invPick() {
  const f = F(),
    b = invBruxo(f);
  if (!b) return;
  const n = +b.n,
    v = invVer(f),
    I = window.INV;
  const all = Object.entries(I)
    .filter(([k, x]) => (x.v === '*' || v === '*' || x.v === v) && invPk(f, x))
    .map(([k, x]) => [k, x, invPorque(f, k, x, n)])
    .sort((a, b) => !!a[2] - !!b[2] || a[1].n.localeCompare(b[1].n));
  const max = window.INV_N(f.sis, n);
  modal(
    `<h3>Invocações Místicas</h3><p class="mute" style="margin-top:0;font-size:14px">Bruxo ${n} · ${(f.inv || []).length}/${max} escolhidas.` +
      ` Opções indisponíveis aparecem esmaecidas com o motivo.</p>` +
      `<div class="grid">${all.map(([k, x, why]) => `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center${why ? ';opacity:.55' : ''}">` + `<div><b>${esc(x.n)}</b> <span class="mute" style="font-size:13px">${x.lv > 1 ? x.lv + 'º' : ''}${x.pacto ? ' · ' + PACTOS[x.pacto] : ''}${x.rq ? ' · ' + esc(x.rq) : ''}${x.pk !== 'phb' ? ' · ' + esc(PACKS[x.pk] || x.pk) : ''}${x.rep ? ' · repetível' : ''}</span>` + `<div class="mute" style="font-size:14px">${esc(x.r)}</div>${why ? `<div style="font-size:13px;color:var(--acc)">${esc(why)}</div>` : ''}</div>${why ? '' : `<button class="btn sm pri" data-a="invadd" data-v="${k}">Escolher</button>`}</div>`).join('')}</div>` +
      `<div class="row" style="margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
