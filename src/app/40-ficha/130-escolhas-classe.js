/* ================= ESCOLHAS DE CLASSE ================= */
function escGrupos(ficha) {
  const escolhas = window.ESC;
  if (!escolhas) return [];
  const v = ficha.sis === '2014' ? '14' : ficha.sis === '2024' ? '24' : '*',
    out = [];
  escolhas.G.forEach(grupo => {
    if (v === '24' && grupo.o24) grupo = { ...grupo, o: grupo.o24 };
    if (!(grupo.v === '*' || v === '*' || grupo.v === v)) return;
    if (v === '*' && grupo.v !== '*' && escolhas.G.some(h => h !== grupo && h.n === grupo.n && h.cls === grupo.cls && h.v === '14') && grupo.v === '24') return;
    if (grupo.feat) {
      if ((ficha.tl || []).some(t => t.k === grupo.feat))
        out.push({ g: grupo, cl: null, n: 20, max: typeof grupo.max === 'function' ? grupo.max(ficha) : grupo.max || 1 });
      return;
    }
    ficha.classes.forEach(classe => {
      if (classe.c !== grupo.cls) return;
      if (grupo.sub && !grupo.sub.test(classe.sk || '')) return;
      const n = +classe.n,
        max = escolhas.qtdDe(grupo, n, classe.sk);
      if (!max || (grupo.opc && !grupo.o.some(o => escolhaServe(ficha, o)))) return;
      out.push({ g: grupo, cl: classe, n, max });
    });
  });
  return out;
}
function escolhaServe(ficha, o) {
  const x = o[4];
  if (x && x.sub && !ficha.classes.some(c => c.c === x.cls && x.sub.test(c.sk || ''))) return false;
  if (!o[5]) return true;
  if (ficha.sis === 'hb') return true;
  return pacoteLiberado(ficha, { pk: o[5] }, true) || pacoteLiberado(ficha, { pk: o[5] + '14' }, true);
}
function escOpcoes(ficha) {
  const r = [];
  escGrupos(ficha).forEach(({ g, n }) => {
    ((ficha.esc || {})[g.id] || []).forEach(k => {
      const o = g.o.find(x => x[0] === k);
      if (o && !(g.opc && o[2] > n)) r.push([o, g]);
    });
  });
  return r;
}
function recursosDasEscolhas(ficha, contas) {
  return escOpcoes(ficha)
    .filter(([o]) => o[4] && o[4].rs)
    .map(([o, g]) => {
      const recurso = o[4].rs;
      const art = (ficha.classes.find(x => x.c === 'artifice') || {}).n;
      return {
        id: 'esc_' + g.id + '_' + o[0],
        n: recurso.n,
        max:
          typeof recurso.max === 'function'
            ? recurso.max(contas, +(ficha.classes.find(x => x.c === g.cls) || {}).n || 0)
            : g.id === 'runas' && ficha.classes.some(x => x.c === 'guerreiro' && +x.n >= 15)
              ? 2
              : recurso.max === 'pb'
                ? contas.pb
                : recurso.max,
        rest: recurso.rest,
        roll: recurso.roll === 'nivelArt' ? String(art || contas.lvl) : recurso.roll === 'sab8' ? '1d8' + comSinal(contas.m.sab) : recurso.roll,
        info: recurso.roll === 'nivelArt' || recurso.roll === 'sab8' ? 'PV temporários' : undefined
      };
    })
    .filter(r => r.max !== -1);
}
function dicaDaEscolha(g, ficha, contas) {
  if (g.id === 'manobras') {
    const d = (recursosDaFicha(ficha, contas).find(r => r.id === 'sup') || {}).info || '';
    return `Dado de superioridade ${d || 'd8'} · CD ${8 + contas.pb + Math.max(contas.m.for, contas.m.des)}. ` + g.dica;
  }
  if (g.id === 'maldicoes') return `CD ${8 + contas.pb + contas.m.sab}. ` + g.dica;
  if (g.id === 'mutagenicos') {
    const cl = ficha.classes.find(x => x.c === 'cacador');
    return `Nível de mutação ${Math.ceil(+cl.n / 4)}. ` + g.dica;
  }
  return g.dica || '';
}
function escHTML(ficha, contas) {
  const opcoes = escGrupos(ficha);
  if (!opcoes.length) return '';
  ficha.esc = ficha.esc || {};
  return (
    `<div class="card"><h3>Escolhas de classe</h3>` +
    opcoes
      .map(({ g: grupo, n, max }) => {
        const ch = (ficha.esc[grupo.id] || []).map(k => grupo.o.find(x => x[0] === k)).filter(Boolean);
        const d = dicaDaEscolha(grupo, ficha, contas);
        return (
          `<div style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:baseline">` +
          `<h4 style="margin:0">${esc(grupo.n)}</h4><span class="mute" style="font-size:14px">` +
          (grupo.opc ? (ch.length ? ch.length + ' em uso' : 'nenhuma em uso') : ch.length + '/' + max) +
          `</span></div>` +
          (d ? `<p class="mute" style="font-size:13px;margin:2px 0 6px">${esc(d)}</p>` : '') +
          `\n  ` +
          ch
            .map(
              o =>
                `<div class="wp"><div><b>${esc(o[1])}</b><small class="mute" style="display:block">${esc(o[3])}</small></div>` +
                `<div class="row" style="gap:6px">` +
                (o[4] && o[4].roll ? `<button class="btn sm pri" data-a="escroll" data-g="${grupo.id}" data-v="${o[0]}">${o[4].roll}</button>` : '') +
                `<button class="btn sm" data-a="escdel" data-g="${grupo.id}" data-v="${o[0]}" aria-label="Remover ${esc(o[1])}">✕</button>` +
                `</div></div>`
            )
            .join('') +
          `\n  ` +
          (ch.length > max ? `<p style="color:var(--acc);font-size:14px;margin:6px 0 0">Mais escolhas do que o nível permite.</p>` : '') +
          (ch.length < max
            ? `<button class="btn sm" style="margin-top:6px" data-a="escpick" data-g="${grupo.id}">+ ${grupo.opc ? 'Adicionar' : esc(grupo.n)}</button>`
            : '') +
          `</div>`
        );
      })
      .join('') +
    `</div>`
  );
}
