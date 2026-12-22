/* ================= MANOBRAS (Adepto Marcial) ================= */
const MN = window.MANOBRAS,
  MT = window.LIVROS7.TAB;
function manInfo(f, c) {
  const I = window.LIVROS8.INIC(f);
  if (!I.n) return null;
  const cl = f.classes.find(x => x.c === 'adepto') || {},
    n = Math.min(20, I.n),
    tr = (cl.sk || '').replace(/^tb(14)?_/, ''),
    s = cl.c ? R.subDe(cl) : null,
    ch = (s && s.fx && s.fx.chave) || 'car',
    ALL = Object.keys(MN.DISC);
  return {
    n,
    tr,
    ch,
    disc: I.todas || !cl.c ? ALL : MN.TRILHA[tr] || [],
    max: Math.min(9, Math.ceil(n / 2)),
    known: MT.known[n - 1],
    post: MT.post[n - 1],
    prep: Math.max(1, c.m[ch] + Math.floor(n / 2)),
    dc: 8 + c.pb + c.m[ch]
  };
}
function manHTML(f, c) {
  const P = manInfo(f, c);
  if (!P) return '';
  f.man = f.man || { k: [], pre: '', post: '' };
  const mm = f.man,
    byN = n => MN.L.find(x => x[0] === n);
  const kn = mm.k.map(byN).filter(Boolean),
    man = kn.filter(x => x[3] !== 'postura'),
    pos = kn.filter(x => x[3] === 'postura');
  const r = allRes(f, c),
    sl = r.find(x => x.id === 'manobras'),
    sp = r.find(x => x.id === 'manpred');
  const row = x =>
    `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto 32px"><div><b>${esc(x[0])}</b> <span class="mute" style="font-size:13px">${x[2]}º` +
    ` · ${esc(MN.DISC[x[1]][0])} · ${x[3]}</span>` +
    (`<small class="mute" style="display:block">${esc(x[4] || 'Descrição no livro (capítulo 5).')}</small></div>${x[3] === 'postura' ? `<button class="btn sm${mm.post === x[0] ? ' pri' : ''}" data-a="manpost" data-v="${esc(x[0])}">${mm.post === x[0] ? 'Ativa' : 'Adotar'}</button>` : `<button class="btn sm pri" data-a="manuse" data-v="${esc(x[0])}">Iniciar</button>`}<button` +
      ` class="x" data-a="manrm" data-v="${esc(x[0])}" aria-label="Remover">×</button>`) +
    `</div>`;
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Manobras marciais <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${AN[P.ch]}</span>` +
    `</h3>
 <div class="mini"><div class="stat"><small>Espaços</small><b>${sl ? sl.max - Math.min(sl.max, +(f.res.manobras || 0)) : 0}/${sl ? sl.max : 0}</b>` +
    (`</div>${sp && sp.max ? `<div class="stat"><small>Predileta</small><b>${sp.max - Math.min(sp.max, +(f.res.manpred || 0))}/${sp.max}</b></div>` : ''}<div` +
      ` class="stat">`) +
    (`<small>CD</small><b>${P.dc}</b></div><div class="stat"><small>Até o</small><b>${P.max}º</b></div></div>
 <p class="mute" style="font-size:14px;margin:8px` +
      ` 0 0">Prepare ${P.prep}${P.n >= 3 ? ' (+2 da predileta)' : ''} por descanso curto. Disciplinas: ${P.disc.map(d => MN.DISC[d][0]).join(', ') || 'escolha a trilha'}.</p>
` +
      ` <div style="margin-top:10px">`) +
    `<label for="manpre">Disciplina predileta</label><select id="manpre" data-manpre><option value="">—</option>${P.disc.map(d => `<option value="${d}"${mm.pre === d ? ' selected' : ''}>${esc(MN.DISC[d][0])} (${MN.DISC[d][1]})</option>`).join('')}</select>` +
    (`</div>
 <h4 style="margin:14px 0 6px">Manobras <span class="mute" style="font-size:14px">${man.length}/${P.known}</span> <button class="btn` +
      ` sm" data-a="manpick" data-v="m">+ Manobra</button>`) +
    (`</h4>${man.map(row).join('') || '<p class="mute" style="margin:0">Nenhuma manobra ainda.</p>'}
 <h4 style="margin:14px 0 6px">Posturas` +
      ` <span class="mute" style="font-size:14px">${pos.length}/${P.post}</span> <button class="btn sm" data-a="manpick" data-v="p">+ Postura</button>`) +
    `</h4>${pos.map(row).join('') || '<p class="mute" style="margin:0">Nenhuma postura ainda.</p>'}</div>`
  );
}
function manPick(tp) {
  const f = F(),
    c = calc(f),
    P = manInfo(f, c);
  if (!P) return;
  const tem = new Set(f.man.k);
  const L = MN.L.filter(x => P.disc.includes(x[1]) && x[2] <= P.max && (tp === 'p' ? x[3] === 'postura' : x[3] !== 'postura')).sort(
    (a, b) => a[2] - b[2] || a[0].localeCompare(b[0])
  );
  modal(
    `<h3>${tp === 'p' ? 'Posturas' : 'Manobras'} até o ${P.max}º nível</h3><p class="mute" style="margin-top:0;font-size:14px">Só as disciplinas da sua trilha.</p>` +
      `<div class="grid">${L.map(x => `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` + `<div><b>${esc(x[0])}</b> <span class="mute" style="font-size:13px">${x[2]}º · ${esc(MN.DISC[x[1]][0])} · ${x[3]}</span>${x[4] ? `<div class="mute" style="font-size:14px">${esc(x[4])}</div>` : ''}</div>${tem.has(x[0]) ? '<span class="mute" style="font-weight:700">✓</span>' : `<button class="btn sm pri" data-a="manadd" data-k="${tp}" data-v="${esc(x[0])}" aria-label="Adicionar ${esc(x[0])}">+</button>`}</div>`).join('')}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
  );
}
function manUse(nm) {
  const f = F(),
    c = calc(f),
    P = manInfo(f, c),
    x = MN.L.find(y => y[0] === nm);
  if (!x || !P) return;
  const r = allRes(f, c),
    sl = r.find(y => y.id === 'manobras'),
    sp = r.find(y => y.id === 'manpred');
  let usado;
  const predOk = sp && sp.max && f.man.pre === x[1] && (+f.res.manpred || 0) < sp.max;
  if (sl && (+f.res.manobras || 0) < sl.max) {
    f.res.manobras = (+f.res.manobras || 0) + 1;
    usado = 'espaço de manobra';
  } else if (predOk) {
    f.res.manpred = (+f.res.manpred || 0) + 1;
    usado = 'espaço da predileta';
  } else {
    show({ label: x[0], total: '—', det: 'Sem espaços de manobra. Faça um descanso curto.' });
    return;
  }
  save(f);
  renderFicha();
  const det = esc(x[4] || 'Veja a descrição no livro.') + ' · ' + usado + ' · CD ' + P.dc;
  if (x[5]) {
    const rr = rollExpr(x[5]);
    show({ label: x[0] + ' · dano extra', total: rr.total, det: rr.det + ' · ' + det });
  } else show({ label: x[0], total: '✦', det });
}
