/* ================= MASMORRAS CRUÉIS ================= */
const MC = {
  cond: [
    ['saude', 'Saúde', ['Robusto', 'Saudável', 'OK', 'Atingido', 'Sangrando', 'Machucado', 'Crítico']],
    ['luz', 'Luz', ['Brilhante', 'Bem iluminado', 'OK', 'Penumbra', 'Crepúsculo', 'Escuro', 'Cego']],
    ['temp', 'Temperatura', ['Perfeita', 'Confortável', 'OK', 'Perceptível', 'Desconfortável', 'Esmagadora', 'Insuportável']],
    ['fome', 'Fome', ['Estufado', 'Bem alimentado', 'OK', 'Com fome', 'Esfomeado', 'Voraz', 'Faminto']],
    ['sede', 'Sede', ['Saciado', 'Refrescado', 'OK', 'Ressequido', 'Com sede', 'Seco', 'Desidratado']],
    ['fad', 'Fadiga', ['Energizado', 'Bem descansado', 'OK', 'Cansado', 'Sonolento', 'Muito sono', 'Mal acordado']]
  ],
  mod: [-2, -1, 0, 1, 2, 4, 8],
  cd: ['—', '—', 5, 10, 15, 20, 25],
  afl: [
    [7, 'Temeroso', { for: -2 }],
    [14, 'Letárgico', { des: -2 }],
    [20, 'Masoquista', { con: -2 }],
    [27, 'Irracional', { int: -2 }],
    [34, 'Paranoico', { sab: -2 }],
    [41, 'Egoísta', { car: -2 }],
    [48, 'Pânico', { for: -1, des: -1 }],
    [55, 'Desespero', { des: -1, car: -1 }],
    [61, 'Mania', { con: -1, sab: -1 }],
    [68, 'Ansiedade', { int: -1, for: -1 }],
    [75, 'Hipocondria', { sab: -1, con: -1 }],
    [82, 'Narcisista', { car: -1, int: -1 }],
    [85, 'Poderoso', { for: 1 }],
    [88, 'Focado', { des: 1 }],
    [91, 'Leal', { con: 1 }],
    [94, 'Agudo', { int: 1 }],
    [97, 'Perceptivo', { sab: 1 }],
    [100, 'Corajoso', { car: 1 }]
  ],
  fer: [
    ['Braços/Pernas', 'for'],
    ['Mãos/Pés', 'des'],
    ['Torso', 'con'],
    ['Cabeça', 'int'],
    ['Olhos/Orelhas', 'sab'],
    ['Face', 'car']
  ],
  sev: ['Menor', 'Moderada', 'Maior', 'Crítica'],
  pen: [1, 2, 4, 8],
  les: [
    'Perde um braço',
    'Perde uma mão',
    'Perde uma perna',
    'Perde um pé',
    'Perde um olho',
    'Perde uma orelha',
    'Perde o nariz',
    'Cicatriz horrível',
    'Lesão interna',
    'Perde metade dos dentes'
  ],
  custo: [5, 7, 9, 12, 16, 22, 30, 42, 58, 81, 113, 158, 221, 309, 432, 604, 845, 1183, 1656, 2318]
};
const mcOn = f => (f.packs || []).includes('mc') || (f.packs || []).includes('mc14');
function mcOf(f) {
  f.mc = f.mc || { est: 0, c: {}, afl: [], fer: [], les: [], usados: 0 };
  return f.mc;
}
function ferPen(w) {
  let p = MC.pen[w.s];
  if (w.t) p = Math.floor(p / 2);
  return p;
}
function mcMods(f) {
  const o = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
  if (!mcOn(f) || !f.mc) return o;
  (f.mc.afl || []).forEach(n => {
    const a = MC.afl.find(x => x[1] === n);
    if (a) for (const k in a[2]) o[k] += a[2][k];
  });
  (f.mc.fer || []).forEach(w => {
    o[MC.fer[w.a][1]] -= ferPen(w);
  });
  return o;
}
function mcSaude(f, c) {
  const p = c.pv ? f.pv.atual / c.pv : 0;
  return f.pv.atual <= 0 ? 6 : p <= 0.25 ? 5 : p <= 0.5 ? 4 : p < 1 ? 3 : 2;
}
function mcStressMod(f, c) {
  const m = mcOf(f);
  let t = MC.mod[mcSaude(f, c)];
  MC.cond.slice(1).forEach(([k]) => (t += MC.mod[m.c[k] ?? 2]));
  return t;
}
function mcHTML(f, c) {
  if (!mcOn(f)) return '';
  const m = mcOf(f),
    est = +m.est || 0,
    sm = mcStressMod(f, c),
    sz = /halfling|gnom|kobold|goblin|pequen/i.test(spOf(f).n) ? 5 : 6,
    ar = (ARM[f.armadura] || [])[2] || '',
    arP = { p: 3, m: 2, l: 1 }[ar] || 0,
    cont = Math.max(0, sz - arP);
  const zona = est >= 200 ? 'Ponto de ruptura' : est >= 175 ? 'Aflição em 175' : est >= 150 ? 'Aflição em 150' : est >= 100 ? 'Aflição em 100' : 'Estável';
  return (
    `<div class="card"><h3>Masmorras Cruéis</h3>
 <label>Estresse <span class="mute">${est}/200 · ${zona}</span>` +
    `</label><div class="hpbar"><i style="width:${Math.min(100, est / 2)}%;background:${est >= 150 ? 'var(--acc)' : est >= 100 ? 'var(--gold)' : 'var(--sup)'}">` +
    (`</i></div>
 <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${[5, 10, 20, 40].map(v => `<button class="btn sm" data-a="mcest" data-v="${v}">+${v}</button>`).join('')}${[3, 6, 12].map(v => `<button class="btn sm" data-a="mcest" data-v="-${v}">−${v}</button>`).join('')}<button` +
      ` class="btn sm" data-a="mcteste">Teste de estresse</button>`) +
    (`</div>
 <p class="mute" style="font-size:13px;margin:6px 0 0">Ganhos somam o modificador das condições (${sm >= 0 ? '+' : ''}${sm}).` +
      ` Ao passar de 100, 150 e 175 após um descanso longo, ganhe uma Aflição; em 200, qualquer acerto é fatal.</p>
 <h4 style="margin:14px` +
      ` 0 6px">Condições</h4>`) +
    `<div class="mini" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="stat"><small>Saúde (automática)</small>` +
    (`<b style="font-size:15px">${MC.cond[0][2][mcSaude(f, c)]}</b></div>${MC.cond
      .slice(1)
      .map(
        ([k, n, L]) =>
          `<div><label for="mc-${k}">${n}</label><select id="mc-${k}" data-mcc="${k}">${L.map((v, i) => `<option value="${i}"${(m.c[k] ?? 2) === i ? ' selected' : ''}>${v} (${MC.mod[i] >= 0 ? '+' : ''}${MC.mod[i]})</option>`).join('')}</select>` +
          `</div>`
      )
      .join('')}</div>
` +
      ` <h4 style="margin:14px 0 6px">Aflições <span class="mute" style="font-size:14px">${m.afl.length}/3</span>`) +
    (`</h4>${
      m.afl
        .map((n, i) => {
          const a = MC.afl.find(x => x[1] === n);
          return (
            `<div class="wp"><div><b>${esc(n)}</b><small class="mute">${Object.entries(a[2])
              .map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + AB[k])
              .join(', ')}</small>` + `</div><button class="btn sm" data-a="mcafldel" data-v="${i}">Curar</button></div>`
          );
        })
        .join('') || '<p class="mute" style="margin:0">Nenhuma.</p>'
    }
` +
      ` <div class="row" style="gap:6px;margin-top:8px">`) +
    `<button class="btn sm" data-a="mcafl">Rolar aflição (d100)</button><button class="btn sm" data-a="mccura">Tentar remover (${MC.custo[Math.min(20, c.lvl) - 1]} po)</button>` +
    (`</div>
 <h4 style="margin:14px 0 6px">Feridas persistentes</h4>${m.fer.map((w, i) => `<div class="wp"><div><b>${MC.fer[w.a][0]}</b> <span class="mute" style="font-size:13px">${MC.sev[w.s]}${w.t ? ' · tratada' : ''}</span>` + `<small class="mute">${ferPen(w) ? '−' + ferPen(w) + ' ' + AB[MC.fer[w.a][1]] : 'sem penalidade'} · cicatriza com CON CD ${10 + 5 * w.s}</small>` + (`</div><div class="row" style="gap:6px">${w.t ? '' : `<button class="btn sm" data-a="mcfertrat" data-v="${i}">Tratar</button>`}<button` + ` class="btn sm" data-a="mcfercic" data-v="${i}">Cicatrizar</button>`) + `</div></div>`).join('') || '<p class="mute" style="margin:0">Nenhuma.</p>'}
` +
      ` <div class="row" style="gap:6px;margin-top:8px">`) +
    `<button class="btn sm" data-a="mcfer">Rolar ferida (d6)</button><button class="btn sm" data-a="mcles">Lesão permanente (d10)</button>` +
    (`</div>${m.les.length ? `<p style="margin:8px 0 0;font-size:14px"><b>Lesões:</b> ${m.les.map((x, i) => `${esc(x)} <button class="btn sm" data-a="mclesdel" data-v="${i}" aria-label="Remover lesão">✕</button>`).join(' ')}</p>` : ''}
` +
      ` <h4 style="margin:14px 0 6px">Inventário por contêineres</h4>`) +
    `<div class="mini"><div class="stat"><small>Contêineres</small><b>${cont}</b></div><div class="stat"><small>Espaços</small>` +
    (`<b>${cont * 3}</b></div><div><label for="mc-us">Espaços usados</label><input id="mc-us" type="number" inputmode="numeric" min="0" value="${+m.usados || 0}"` +
      ` data-mcus>`) +
    (`</div></div>
 ${(+m.usados || 0) > cont * 3 ? '<p style="color:var(--acc);font-size:14px;margin:6px 0 0">Sobrecarregado: desvantagem ' + 'em todos os testes, metade do deslocamento e fome, sede e fadiga em dobro.</p>' : '<p class="mute" style="font-size:13px;margin:6px 0 0">Item minúsculo 1/5, pequeno ' + '1, médio 2, grande 3 espaços. Caixa de ração, odre e bolsa de moedas são grátis.</p>'}
` +
      ` <h4 style="margin:14px 0 6px">Defesa ativa</h4>`) +
    `<div class="expr"><input id="mc-atk" type="number" inputmode="numeric" placeholder="Bônus de ataque do inimigo" aria-label="Bônus de ataque do inimigo">` +
    (`<button class="btn" data-a="mcdef">Rolar defesa</button></div><p class="mute" style="font-size:13px;margin:6px 0 0">d20 + CA ${c.ca} contra` +
      ` 22 + bônus do atacante. 1 natural é acerto crítico.</p>`) +
    `</div>`
  );
}
function mcEst(f, c, v) {
  const m = mcOf(f),
    antes = +m.est || 0;
  let g = +v;
  if (g > 0) g = Math.max(0, g + mcStressMod(f, c));
  m.est = Math.max(0, Math.min(250, antes + g));
  const cruzou = [100, 150, 175].filter(t => antes < t && m.est >= t);
  save(f);
  renderFicha();
  show({
    label: g >= 0 ? 'Estresse +' + g : 'Estresse ' + g,
    total: m.est,
    det: (cruzou.length ? 'Passou de ' + cruzou.join(', ') + ': role uma Aflição. ' : '') + (m.est >= 200 ? 'Ponto de ruptura!' : '')
  });
}

const PS = window.PSI,
  psiOpen = new Set();
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d.dataset && d.dataset.psid) d.open ? psiOpen.add(d.dataset.psid) : psiOpen.delete(d.dataset.psid);
  },
  true
);
function psiInfo(f, c) {
  const cl = f.classes.find(x => x.c === 'mistico');
  if (!cl) return null;
  const n = +cl.n,
    s = R.subDe(cl);
  const r = allRes(f, c).find(x => x.id === 'psi'),
    max = r ? r.max : 0,
    left = max - Math.min(max, +(f.res.psi || 0));
  return {
    n,
    lim: PS.LIM[n - 1],
    max,
    left,
    dc: 8 + c.pb + c.m.int,
    atk: c.pb + c.m.int,
    nd: PS.ND[n - 1] + (s && !s.semBonus ? 2 : 0),
    nt: PS.NT[n - 1],
    ord: cl.sk
  };
}
function psiHTML(f, c) {
  const P = psiInfo(f, c);
  if (!P) return '';
  f.psi = f.psi || { disc: [], tal: [], foco: '' };
  const ps = f.psi;
  const disc = ps.disc.filter(k => PS.D[k]),
    tal = ps.tal.filter(k => PS.T[k]);
  return (
    `<div class="card" style="margin-bottom:12px"><h3>Psiônica <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">Inteligência</span>` +
    `</h3>
 <div class="mini"><div class="stat"><small>Pontos psi</small><b>${P.left}/${P.max}</b></div><div class="stat">` +
    `<small>Limite por uso</small><b>${P.lim}</b></div><div class="stat"><small>CD</small><b>${P.dc}</b></div>` +
    `<button class="stat" data-a="spatk" data-v="${P.atk}" data-l="Disciplina"><small>Ataque</small><b>${sg(P.atk)}</b>` +
    `</button></div>
 <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="btn sm" data-a="psiq" data-v="-1">−1 psi</button>` +
    `<button class="btn sm" data-a="psiq" data-v="1">+1 psi</button></div>
 <div style="margin-top:10px"><label for="psifoco">Foco psíquico (ação bônus)</label>` +
    (`<select id="psifoco" data-psifoco><option value="">— nenhum —</option>${disc.map(k => `<option value="${k}"${ps.foco === k ? ' selected' : ''}>${esc(PS.D[k].n)}</option>`).join('')}</select>${ps.foco && PS.D[ps.foco] ? `<p class="mute" style="font-size:14px;margin:6px 0 0">${esc(PS.D[ps.foco].foco)}</p>` : ''}</div>
` +
      ` <h4 style="margin:14px 0 6px">Talentos psiônicos <span class="mute" style="font-size:14px">${tal.length}/${P.nt}</span> <button class="btn` +
      ` sm" data-a="psipick" data-v="t">+ Talento</button>`) +
    (`</h4>
 ${
   tal
     .map(k => {
       const t = PS.T[k];
       return (
         `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto 32px"><div><b>${esc(t[0])}</b><small class="mute" style="display:block">${esc(t[3])}${t[1] ? ' · ' + t[1] + ' CD ' + P.dc : ''}</small>` +
         (`</div><button class="btn sm pri" data-a="psital" data-v="${k}">Usar</button><button class="x" data-a="psirm" data-k="tal" data-v="${k}"` +
           ` aria-label="Remover">×</button>`) +
         `</div>`
       );
     })
     .join('') || '<p class="mute" style="margin:0">Nenhum talento ainda.</p>'
 }
` +
      ` <h4 style="margin:14px 0 6px">Disciplinas <span class="mute" style="font-size:14px">${disc.length}/${P.nd}</span> <button class="btn` +
      ` sm" data-a="psipick" data-v="d">+ Disciplina</button>`) +
    `</h4>
 ${
   disc
     .map(k => {
       const d = PS.D[k];
       return (
         `<details class="card" style="padding:10px;margin-bottom:8px" data-psid="${k}"${psiOpen.has(k) ? ' open' : ''}>` +
         (`<summary style="cursor:pointer"><b>${esc(d.n)}</b> <span class="mute" style="font-size:13px">${esc(PS.ORD[d.o])}</span> <button class="x"` +
           ` data-a="psirm" data-k="disc" data-v="${k}" aria-label="Remover" style="float:right">×</button>`) +
         `</summary>
  <p class="mute" style="font-size:14px;margin:6px 0">Foco: ${esc(d.foco)}</p>
  ${d.op
    .map((o, j) => {
      const rg = Array.isArray(o[1]),
        mn = rg ? o[1][0] : o[1],
        mx = rg ? Math.min(o[1][1], P.lim) : mn,
        ok = mn <= P.lim;
      return (
        `<div class="wp" style="grid-template-columns:minmax(0,1fr) auto auto"><div><b>${esc(o[0])}</b> <span class="mute" style="font-size:13px">${rg ? o[1][0] + '–' + o[1][1] : o[1]} psi` +
        ` · ${esc(o[2])}${o[3] ? ' · ' + esc(o[3]) : ''}${SVN[o[4]] ? ' · ' + o[4] : ''}</span>` +
        (`<small class="mute" style="display:block">${esc(o[6])}</small></div>${rg && ok ? `<input type="number" min="${mn}" max="${mx}" value="${mn}" id="psc-${k}-${j}" inputmode="numeric" style="width:60px;min-height:36px;padding:4px;text-align:center"` + ` aria-label="Pontos psi para ${esc(o[0])}">` : '<span></span>'}<button` +
          ` class="btn sm pri" data-a="psiuse" data-k="${k}" data-v="${j}"${ok ? '' : ' disabled title="Acima do seu limite psi"'}>Usar</button>`) +
        `</div>`
      );
    })
    .join('')}</details>`
       );
     })
     .join('') || '<p class="mute" style="margin:0">Nenhuma disciplina ainda.</p>'
 }</div>`
  );
}
function psiDano(spec, cost, mn) {
  if (!spec) return '';
  const [a, ...rest] = spec.split(' '),
    tipo = rest.join(' ');
  let e;
  if (a[0] === 'x') {
    const b = a.slice(1),
      m = b.match(/^(\d+)d(\d+)$/);
    e = m ? m[1] * cost + 'd' + m[2] : String(+b * cost);
  } else if (a.includes('+')) {
    const [b, x] = a.split('+'),
      mb = b.match(/^(\d+)d(\d+)$/),
      mx = x.match(/^(\d+)d(\d+)$/);
    e = +mb[1] + +mx[1] * Math.max(0, cost - mn) + 'd' + mb[2];
  } else e = a;
  return { e, tipo };
}
function psiPick(tp) {
  const f = F(),
    c = calc(f),
    P = psiInfo(f, c);
  if (!P) return;
  const ps = f.psi;
  const L =
    tp === 't'
      ? Object.entries(PS.T).map(([k, t]) => [k, t[0], t[3]])
      : Object.entries(PS.D)
          .map(([k, d]) => [k, d.n, PS.ORD[d.o] + ' · ' + d.foco])
          .sort((a, b) => (PS.D[a[0]].o === P.ord ? 0 : 1) - (PS.D[b[0]].o === P.ord ? 0 : 1) || a[1].localeCompare(b[1]));
  const tem = new Set(tp === 't' ? ps.tal : ps.disc);
  modal(
    `<h3>${tp === 't' ? 'Talentos psiônicos' : 'Disciplinas psiônicas'}</h3>${tp === 'd' && P.ord ? '<p class="mute" style="margin-top:0;font-size:14px">As da sua ordem aparecem primeiro.</p>' : ''}<div` +
      ` class="grid">${L.map(([k, n, d]) => `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` + `<div><b>${esc(n)}</b><div class="mute" style="font-size:14px">${esc(d)}</div></div>${tem.has(k) ? '<span class="mute" style="font-weight:700">✓</span>' : `<button class="btn sm pri" data-a="psiadd" data-k="${tp}" data-v="${k}" aria-label="Adicionar ${esc(n)}">+</button>`}</div>`).join('')}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
  );
}
function psiUse(k, j) {
  const f = F(),
    c = calc(f),
    P = psiInfo(f, c),
    d = PS.D[k],
    o = d && d.op[j];
  if (!o || !P) return;
  const rg = Array.isArray(o[1]),
    mn = rg ? o[1][0] : o[1];
  let cost = mn;
  if (rg) {
    const el = $('#psc-' + k + '-' + j);
    cost = Math.max(mn, Math.min(o[1][1], P.lim, +(el && el.value) || mn));
  }
  if (cost > P.left) {
    show({ label: o[0], total: '—', det: `Pontos psi insuficientes (${P.left} restantes, precisa de ${cost}).` });
    return;
  }
  f.res.psi = (+f.res.psi || 0) + cost;
  let aviso = ` · ${cost} psi gasto${cost > 1 ? 's' : ''}`;
  if (/^C/.test(o[3])) {
    if (f.conc && f.conc !== o[0]) aviso += ' · encerrou ' + f.conc;
    f.conc = o[0];
  }
  const dm = psiDano(o[5], cost, mn),
    lab = d.n + ': ' + o[0];
  if (o[4] === 'TEMP' && dm) {
    const r = rollExpr(dm.e),
      g = tempGanha(f, r.total, o[0]);
    save(f);
    renderFicha();
    show({ label: lab + ' · PV temporários', total: g.ok ? '+' + r.total : r.total, det: r.det + ' · ' + g.txt + aviso });
    return;
  }
  save(f);
  renderFicha();
  if (o[4] === 'ATQ') {
    rollD20(lab + ' · ataque', P.atk, { crit: 20, after: dm ? { label: 'Dano · ' + o[0], expr: dm.e } : null });
    return;
  }
  if (o[4] === 'CURA' && dm) {
    const r = rollExpr(dm.e);
    show({ label: lab + ' · cura', total: r.total, det: r.det + aviso, after: { kind: 'heal', v: r.total } });
    return;
  }
  if (SVN[o[4]]) {
    const sv = `CD ${P.dc} · salvaguarda de ${AN[SVN[o[4]]]}`;
    if (dm) {
      const r = rollExpr(dm.e);
      show({ label: lab + ' · ' + sv, total: r.total, det: r.det + (dm.tipo ? ' ' + esc(dm.tipo) : '') + ` · metade: ${Math.floor(r.total / 2)}` + aviso });
    } else show({ label: lab, total: 'CD ' + P.dc, det: 'Salvaguarda de ' + AN[SVN[o[4]]] + aviso });
    return;
  }
  if (dm) {
    const r = rollExpr(dm.e);
    show({ label: lab + (dm.tipo ? ' · ' + dm.tipo : ''), total: r.total, det: r.det + aviso });
    return;
  }
  show({ label: 'Disciplina', total: '✦', det: esc(lab) + aviso });
}
function psiTal(k) {
  const f = F(),
    c = calc(f),
    P = psiInfo(f, c),
    t = PS.T[k];
  if (!t || !P) return;
  const tier = c.lvl >= 17 ? 4 : c.lvl >= 11 ? 3 : c.lvl >= 5 ? 2 : 1;
  if (!t[2]) {
    show({ label: 'Talento', total: t[1] ? 'CD ' + P.dc : '✦', det: esc(t[0]) + (t[1] ? ' · salvaguarda de ' + AN[SVN[t[1]]] : '') });
    return;
  }
  const m = t[2].match(/^(\d+)d(\d+)$/),
    bon = (P.n >= 8 ? c.m.int : 0) + (f.psi.foco === 'assalto' && k === 'impulso' ? 2 : 0),
    e = m[1] * tier + 'd' + m[2] + (bon ? sg(bon) : '');
  const r = rollExpr(e);
  show({ label: t[0] + ` · CD ${P.dc} · salvaguarda de ${AN[SVN[t[1]]]}`, total: r.total, det: r.det });
}
