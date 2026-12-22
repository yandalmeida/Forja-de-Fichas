/* ================= COZINHEIRO: PETISCOS ================= */
function petInfo(f) {
  const cl = f.classes.find(x => x.c === 'cozinheiro');
  if (!cl) return null;
  const n = +cl.n,
    sk = (cl.sk || '').replace(/^cz(14)?_/, '');
  return { n, sk, known: window.COZ.KNOWN[Math.min(20, n) - 1] };
}
function petHTML(f, c) {
  const P = petInfo(f);
  if (!P) return '';
  f.pet = f.pet || [];
  const C = window.COZ,
    dc = 8 + c.pb + c.m.con,
    r = allRes(f, c).find(x => x.id === 'petiscos'),
    left = r ? r.max - Math.min(r.max, +(f.res.petiscos || 0)) : 0;
  const kn = f.pet.map(n => C.PET.find(x => x[0] === n)).filter(Boolean);
  return (
    `<div class="card"><h3>Petiscos <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">CD ${dc}</span>` +
    `</h3><div class="mini"><div class="stat"><small>Na bolsa</small><b>${left}/${r ? r.max : 0}</b></div>` +
    (`<div class="stat"><small>Conhecidos</small><b>${kn.length}/${P.known}</b></div></div>
 <div style="margin-top:10px">${
   kn
     .map(x => {
       const rl = x[4] ? C.roll(x[4], P.n) : '';
       return (
         `<div class="wp"><div><b>${esc(x[0])}</b>${x[2] ? ` <span class="mute" style="font-size:13px">${esc(window.COZ.CLASSES.cozinheiro.sub[x[2]].n)}</span>` : ''}<small` +
         ` class="mute" style="display:block">${esc(x[3])}${rl ? ' · ' + rl : ''}${x[5] ? ' · ' + AN[x[5]] + ' CD ' + dc : ''}</small>` +
         `</div><div class="row" style="gap:6px"><button class="btn sm pri" data-a="petuse" data-v="${esc(x[0])}">Servir</button>` +
         `<button class="btn sm" data-a="petdel" data-v="${esc(x[0])}" aria-label="Esquecer ${esc(x[0])}">✕</button>` +
         `</div></div>`
       );
     })
     .join('') || '<p class="mute" style="margin:0">Escolha seus petiscos.</p>'
 }</div>
` +
      ` <button class="btn sm" style="margin-top:10px" data-a="petpick">+ Petisco</button>`) +
    `</div>`
  );
}
function petPick() {
  const f = F(),
    P = petInfo(f);
  if (!P) return;
  const tem = new Set(f.pet || []);
  const L = window.COZ.PET.filter(x => x[1] <= P.n && (!x[2] || x[2] === P.sk) && !tem.has(x[0]));
  modal(
    `<h3>Petiscos disponíveis</h3><p class="mute" style="margin-top:0;font-size:14px">Nível ${P.n}${P.sk ? ' · ' + esc(window.COZ.CLASSES.cozinheiro.sub[P.sk].n) : ''}.` +
      ` Conhecidos ${tem.size}/${P.known}.</p>` +
      `<div class="grid">${L.map(x => `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` + `<div><b>${esc(x[0])}</b> <span class="mute" style="font-size:13px">${x[1] > 1 ? x[1] + 'º' : ''}${x[2] ? ' · ' + esc(window.COZ.CLASSES.cozinheiro.sub[x[2]].n) : ''}</span>` + `<div class="mute" style="font-size:14px">${esc(x[3])}</div></div><button class="btn sm pri" data-a="petadd" data-v="${esc(x[0])}">Aprender</button>` + `</div>`).join('')}</div>` +
      `<div class="row" style="margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function petUse(nm) {
  const f = F(),
    c = calc(f),
    P = petInfo(f),
    x = window.COZ.PET.find(y => y[0] === nm);
  if (!x || !P) return;
  const r = allRes(f, c).find(y => y.id === 'petiscos');
  if (!r || (+f.res.petiscos || 0) >= r.max) {
    show({ label: x[0], total: '—', det: 'A bolsa está vazia. Cozinhe num descanso curto ou longo.' });
    return;
  }
  f.res.petiscos = (+f.res.petiscos || 0) + 1;
  save(f);
  renderFicha();
  const dc = 8 + c.pb + c.m.con,
    det = esc(x[3]) + (x[5] ? ' · ' + AN[x[5]] + ' CD ' + dc : '');
  if (x[4]) {
    const rr = rollExpr(window.COZ.roll(x[4], P.n));
    show({ label: x[0], total: rr.total, det: rr.det + ' · ' + det });
  } else show({ label: x[0], total: '🍲', det });
}

function faceHTML(f, c) {
  const cl = f.classes.find(x => x.c === 'bruxo' && /^br(14)?_rainha$/.test(x.sk || ''));
  if (!cl) return '';
  const n = +cl.n,
    mx = n >= 9 ? 5 : Math.ceil(n / 2),
    F2 = window.FACES,
    fc = f.face || 'donzela',
    L = F2[fc][1];
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Faces da Bruxa-Rainha</h3><div class="chips">${Object.entries(F2)
      .map(([k, v]) => `<button class="chip ${fc === k ? 'on' : ''}" data-a="setface" data-v="${k}">${v[0]}</button>`)
      .join('')}</div>
` +
    ` <p class="mute" style="font-size:14px;margin:8px 0 6px">Magias conhecidas enquanto veste a face${n >= 10 ? ' (troca com ação bônus)' : ' (troca ao fim de um descanso)'}:</p>${L.map((m, i) => (i > mx ? '' : `<div class="row" style="justify-content:space-between"><span><b>${esc(m)}</b> <span class="mute" style="font-size:13px">${i ? i + 'º' : 'truque'}</span>` + `</span>${i ? '' : ''}</div>`)).join('')}
` +
    ` <p class="mute" style="font-size:13px;margin:8px 0 0">Doses da Infusão: ${2 * (n >= 17 ? 4 : n >= 11 ? 3 : n >= 2 ? 2 : 1)} (veja Recursos).</p>` +
    `</div>`
  );
}

/* magias que vêm de talentos: um toque adiciona à lista, já com o atributo de conjuração */
/* maior círculo de espaço que a ficha tem, contando o espaço de pacto */
function circMax(f) {
  const c = calc(f);
  return Math.max(0, c.pact && c.pact.q ? +c.pact.lv || 0 : 0, ...(c.slots || []).map((q, i) => (q > 0 ? i + 1 : 0)));
}
function talMagHTML(f) {
  const lv = nvF(f),
    L = (f.tl || []).map(t => [t, TL.T[t.k]]).filter(([t, d]) => d && d.mag);
  if (!L.length) return '';
  const mel = ['int', 'sab', 'car'].reduce((b, a) => ((+f.attr[a] || 0) > (+f.attr[b] || 0) ? a : b));
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Magias de talentos</h3>${L.map(([t, d]) => {
      const ab = d.magAb || t.ab || (['int', 'sab', 'car'].includes(t.a) ? t.a : mel),
        ms = Object.entries(d.mag)
          .filter(([l]) => (d.magCirc ? circMax(f) : lv) >= +l)
          .flatMap(x => x[1]);
      return (
        `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0">` +
        `<span class="mute" style="font-size:13px">${esc(d.n)} · ${AB[ab]}</span><span>${ms.map(m => `<button class="btn sm" data-a="artmag" data-k="${esc(f.classes[0].c)}" data-ab="${ab}" data-v="${esc(m)}">${f.magias.some(x => x.nome === m) ? '✓ ' : ''}${esc(m)}</button>`).join(' ')}</span>` +
        `</div>`
      );
    }).join('')}<p` +
    ` class="mute" style="font-size:13px;margin:8px 0 0">Toque para adicionar à lista da ficha. Entram com o seu maior atributo entre INT,` +
    ` SAB e CAR; dá para mudar na própria magia.</p>` +
    `</div>`
  );
}
function artHTML(f, c) {
  return f.classes
    .map(cl => {
      const a = cl.c === 'artifice' && window.ARTIF.CLASSES.artifice.sub[(cl.sk || '').replace(/^tce(14)?_/, '')],
        S0 = a || R.subDe(cl),
        tr = S0 && S0.terr,
        T_ = tr && (tr[f.terr] ? f.terr : Object.keys(tr)[0]),
        S = tr ? { n: S0.n, mag: tr[T_] } : S0;
      if (!S || !S.mag) return '';
      const n = +cl.n;
      const rows = Object.entries(S.mag).filter(([l]) => n >= +l);
      if (!rows.length) return '';
      return (
        `<div class="card" style="margin-bottom:12px"><h3>Magias de ${esc(S.n)} <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">sempre` +
        ` preparadas</span>` +
        (`</h3>${rows.map(([l, ms]) => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0">` + `<span class="mute" style="font-size:13px">${esc(CL[cl.c].n)} ${l}º</span><span>${ms.map(m => (MG.porNome[m.toLowerCase()] ? `<button class="btn sm" data-a="artmag" data-k="${cl.c}" data-v="${esc(m)}">${esc(m)}</button>` : esc(m))).join(' ')}</span>` + `</div>`).join('')}<p` +
          ` class="mute" style="font-size:13px;margin:8px 0 0">${
            tr
              ? `<span class="chips" style="margin-bottom:8px">${Object.keys(tr)
                  .map(t => `<button class="chip ${t === T_ ? 'on' : ''}" data-a="setterr" data-v="${t}">${t}</button>`)
                  .join('')}</span>`
              : ''
          }Não` +
          ` contam no limite de magias. Toque para adicionar à lista da ficha.${rows.flatMap(x => x[1]).some(m => MG.porNome[m.toLowerCase()] && !f.magias.some(y => String(y.nome).toLowerCase() === m.toLowerCase())) ? ` <button class="btn sm" data-a="artmagt" data-k="${cl.c}" data-v="${esc(rows.flatMap(x => x[1]).join('|'))}">Adicionar todas</button>` : ''}</p>`) +
        `</div>`
      );
    })
    .join('');
}
