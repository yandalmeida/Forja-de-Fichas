/* ================= ESCOLHAS DE CLASSE ================= */
function escGrupos(f) {
  const E = window.ESC;
  if (!E) return [];
  const v = f.sis === '2014' ? '14' : f.sis === '2024' ? '24' : '*',
    out = [];
  E.G.forEach(g => {
    if (v === '24' && g.o24) g = { ...g, o: g.o24 };
    if (!(g.v === '*' || v === '*' || g.v === v)) return;
    if (v === '*' && g.v !== '*' && E.G.some(h => h !== g && h.n === g.n && h.cls === g.cls && h.v === '14') && g.v === '24') return;
    if (g.feat) {
      if ((f.tl || []).some(t => t.k === g.feat)) out.push({ g, cl: null, n: 20, max: typeof g.max === 'function' ? g.max(f) : g.max || 1 });
      return;
    }
    f.classes.forEach(cl => {
      if (cl.c !== g.cls) return;
      if (g.sub && !g.sub.test(cl.sk || '')) return;
      const n = +cl.n,
        max = E.qtdDe(g, n, cl.sk);
      if (!max || (g.opc && !g.o.some(o => escOk(f, o)))) return;
      out.push({ g, cl, n, max });
    });
  });
  return out;
}
function escOk(f, o) {
  const x = o[4];
  if (x && x.sub && !f.classes.some(c => c.c === x.cls && x.sub.test(c.sk || ''))) return false;
  if (!o[5]) return true;
  if (f.sis === 'hb') return true;
  return okPk(f, { pk: o[5] }, true) || okPk(f, { pk: o[5] + '14' }, true);
}
function escOpts(f) {
  const r = [];
  escGrupos(f).forEach(({ g, n }) => {
    ((f.esc || {})[g.id] || []).forEach(k => {
      const o = g.o.find(x => x[0] === k);
      if (o && !(g.opc && o[2] > n)) r.push([o, g]);
    });
  });
  return r;
}
function escRes(f, c) {
  return escOpts(f)
    .filter(([o]) => o[4] && o[4].rs)
    .map(([o, g]) => {
      const r = o[4].rs;
      const art = (f.classes.find(x => x.c === 'artifice') || {}).n;
      return {
        id: 'esc_' + g.id + '_' + o[0],
        n: r.n,
        max:
          typeof r.max === 'function'
            ? r.max(c, +(f.classes.find(x => x.c === g.cls) || {}).n || 0)
            : g.id === 'runas' && f.classes.some(x => x.c === 'guerreiro' && +x.n >= 15)
              ? 2
              : r.max === 'pb'
                ? c.pb
                : r.max,
        rest: r.rest,
        roll: r.roll === 'nivelArt' ? String(art || c.lvl) : r.roll === 'sab8' ? '1d8' + sg(c.m.sab) : r.roll,
        info: r.roll === 'nivelArt' || r.roll === 'sab8' ? 'PV temporários' : undefined
      };
    })
    .filter(r => r.max !== -1);
}
function escDica(g, f, c) {
  if (g.id === 'manobras') {
    const d = (allRes(f, c).find(r => r.id === 'sup') || {}).info || '';
    return `Dado de superioridade ${d || 'd8'} · CD ${8 + c.pb + Math.max(c.m.for, c.m.des)}. ` + g.dica;
  }
  if (g.id === 'maldicoes') return `CD ${8 + c.pb + c.m.sab}. ` + g.dica;
  if (g.id === 'mutagenicos') {
    const cl = f.classes.find(x => x.c === 'cacador');
    return `Nível de mutação ${Math.ceil(+cl.n / 4)}. ` + g.dica;
  }
  return g.dica || '';
}
function escHTML(f, c) {
  const GS = escGrupos(f);
  if (!GS.length) return '';
  f.esc = f.esc || {};
  return `<div class="card"><h3>Escolhas de classe</h3>${GS.map(({ g, n, max }) => {
    const ch = (f.esc[g.id] || []).map(k => g.o.find(x => x[0] === k)).filter(Boolean);
    const d = escDica(g, f, c);
    return (
      `<div style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:baseline">` +
      `<h4 style="margin:0">${esc(g.n)}</h4><span class="mute" style="font-size:14px">${g.opc ? (ch.length ? ch.length + ' em uso' : 'nenhuma em uso') : ch.length + '/' + max}</span>` +
      (`</div>${d ? `<p class="mute" style="font-size:13px;margin:2px 0 6px">${esc(d)}</p>` : ''}
  ${ch.map(o => `<div class="wp"><div><b>${esc(o[1])}</b><small class="mute" style="display:block">${esc(o[3])}</small>` + (`</div><div class="row" style="gap:6px">${o[4] && o[4].roll ? `<button class="btn sm pri" data-a="escroll" data-g="${g.id}" data-v="${o[0]}">${o[4].roll}</button>` : ''}<button` + ` class="btn sm" data-a="escdel" data-g="${g.id}" data-v="${o[0]}" aria-label="Remover ${esc(o[1])}">✕</button>`) + `</div></div>`).join('')}
` +
        `  ${ch.length > max ? `<p style="color:var(--acc);font-size:14px;margin:6px 0 0">Mais escolhas do que o nível permite.</p>` : ''}${ch.length < max ? `<button class="btn sm" style="margin-top:6px" data-a="escpick" data-g="${g.id}">+ ${g.opc ? 'Adicionar' : esc(g.n)}</button>` : ''}</div>`)
    );
  }).join('')}</div>`;
}
function escPick(gid) {
  const f = F(),
    it = escGrupos(f).find(x => x.g.id === gid);
  if (!it) return;
  const { g, n, max } = it,
    tem = (f.esc || {})[gid] || [];
  const tiers = new Set(tem.map(k => (g.o.find(x => x[0] === k) || [])[2]));
  const L = g.o
    .filter(o => escOk(f, o))
    .map(o => {
      let why = '';
      if (tem.includes(o[0])) why = 'já escolhida';
      else if (o[2] > n) why = 'nível ' + o[2];
      else if (g.umPor && tiers.has(o[2])) why = 'já escolheu neste patamar';
      return [o, why];
    })
    .sort((a, b) => !!a[1] - !!b[1] || a[0][2] - b[0][2]);
  modal(
    `<h3>${esc(g.n)}</h3><p class="mute" style="margin-top:0;font-size:14px">${g.opc ? 'Só as que o mestre permitir. ' + tem.length + ' em uso' : tem.length + '/' + max + ' escolhidas'}${g.umPor ? ' · uma por patamar de nível' : ''}.</p>` +
      `<div class="grid">${L.map(([o, why]) => `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center${why ? ';opacity:.55' : ''}">` + `<div><b>${esc(o[1])}</b> <span class="mute" style="font-size:13px">${o[2] > 1 ? o[2] + 'º' : ''}${o[5] ? ' · ' + esc(PACKS[o[5]] || o[5]) : ''}</span>` + `<div class="mute" style="font-size:14px">${esc(o[3])}</div>${why ? `<div style="font-size:13px;color:var(--acc)">${esc(why)}</div>` : ''}</div>${why ? '' : `<button class="btn sm pri" data-a="escadd" data-g="${gid}" data-v="${o[0]}">Escolher</button>`}</div>`).join('')}</div>` +
      `<div class="row" style="margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
