function masmorraEstilo(f, c, v) {
  const m = masmorraDe(f),
    antes = +m.est || 0;
  let g = +v;
  if (g > 0) g = Math.max(0, g + masmorraStressMod(f, c));
  m.est = Math.max(0, Math.min(250, antes + g));
  const cruzou = [100, 150, 175].filter(t => antes < t && m.est >= t);
  salvaFicha(f);
  desenhaFicha();
  mostraRolagem({
    label: g >= 0 ? 'Estresse +' + g : 'Estresse ' + g,
    total: m.est,
    det: (cruzou.length ? 'Passou de ' + cruzou.join(', ') + ': role uma Aflição. ' : '') + (m.est >= 200 ? 'Ponto de ruptura!' : '')
  });
}

function danoPsionico(spec, cost, mn) {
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
function psionicoEscolhe(tp) {
  const f = fichaAberta(),
    c = calcula(f),
    P = contaDoPsionico(f, c);
  if (!P) return;
  const ps = f.psi;
  const L =
    tp === 't'
      ? Object.entries(PSIONICA_DND.T).map(([k, t]) => [k, t[0], t[3]])
      : Object.entries(PSIONICA_DND.D)
          .map(([k, d]) => [k, d.n, PSIONICA_DND.ORD[d.o] + ' · ' + d.foco])
          .sort((a, b) => (PSIONICA_DND.D[a[0]].o === P.ord ? 0 : 1) - (PSIONICA_DND.D[b[0]].o === P.ord ? 0 : 1) || a[1].localeCompare(b[1]));
  const tem = new Set(tp === 't' ? ps.tal : ps.disc);
  abreJanela(
    `<h3>${tp === 't' ? 'Talentos psiônicos' : 'Disciplinas psiônicas'}</h3>` +
      (tp === 'd' && P.ord ? '<p class="mute" style="margin-top:0;font-size:14px">As da sua ordem aparecem primeiro.</p>' : '') +
      `<div` +
      (` class="grid">` +
        L.map(
          ([k, n, d]) =>
            `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` +
            (`<div><b>${esc(n)}</b><div class="mute" style="font-size:14px">${esc(d)}</div></div>` +
              (tem.has(k)
                ? '<span class="mute" style="font-weight:700">✓</span>'
                : `<button class="btn sm pri" data-a="psiadd" data-k="${tp}" data-v="${k}" aria-label="Adicionar ${esc(n)}">+</button>`) +
              `</div>`)
        ).join('') +
        `</div>`) +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
  );
}
function usaPsionico(k, j) {
  const f = fichaAberta(),
    c = calcula(f),
    P = contaDoPsionico(f, c),
    d = PSIONICA_DND.D[k],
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
    mostraRolagem({ label: o[0], total: '—', det: `Pontos psi insuficientes (${P.left} restantes, precisa de ${cost}).` });
    return;
  }
  f.res.psi = (+f.res.psi || 0) + cost;
  let aviso = ` · ${cost} psi gasto${cost > 1 ? 's' : ''}`;
  if (/^C/.test(o[3])) {
    if (f.conc && f.conc !== o[0]) aviso += ' · encerrou ' + f.conc;
    f.conc = o[0];
  }
  const dm = danoPsionico(o[5], cost, mn),
    lab = d.n + ': ' + o[0];
  if (o[4] === 'TEMP' && dm) {
    const r = rolaExpressao(dm.e),
      g = ganhaPvTemporario(f, r.total, o[0]);
    salvaFicha(f);
    desenhaFicha();
    mostraRolagem({ label: lab + ' · PV temporários', total: g.ok ? '+' + r.total : r.total, det: r.det + ' · ' + g.txt + aviso });
    return;
  }
  salvaFicha(f);
  desenhaFicha();
  if (o[4] === 'ATQ') {
    rolaD20(lab + ' · ataque', P.atk, { crit: 20, after: dm ? { label: 'Dano · ' + o[0], expr: dm.e } : null });
    return;
  }
  if (o[4] === 'CURA' && dm) {
    const r = rolaExpressao(dm.e);
    mostraRolagem({ label: lab + ' · cura', total: r.total, det: r.det + aviso, after: { kind: 'heal', v: r.total } });
    return;
  }
  if (ATRIBUTO_DA_SIGLA[o[4]]) {
    const sv = `CD ${P.dc} · salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[o[4]]]}`;
    if (dm) {
      const r = rolaExpressao(dm.e);
      mostraRolagem({
        label: lab + ' · ' + sv,
        total: r.total,
        det: r.det + (dm.tipo ? ' ' + esc(dm.tipo) : '') + ` · metade: ${Math.floor(r.total / 2)}` + aviso
      });
    } else mostraRolagem({ label: lab, total: 'CD ' + P.dc, det: 'Salvaguarda de ' + NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[o[4]]] + aviso });
    return;
  }
  if (dm) {
    const r = rolaExpressao(dm.e);
    mostraRolagem({ label: lab + (dm.tipo ? ' · ' + dm.tipo : ''), total: r.total, det: r.det + aviso });
    return;
  }
  mostraRolagem({ label: 'Disciplina', total: '✦', det: esc(lab) + aviso });
}
function psionicoTalento(k) {
  const f = fichaAberta(),
    c = calcula(f),
    P = contaDoPsionico(f, c),
    t = PSIONICA_DND.T[k];
  if (!t || !P) return;
  const tier = c.lvl >= 17 ? 4 : c.lvl >= 11 ? 3 : c.lvl >= 5 ? 2 : 1;
  if (!t[2]) {
    mostraRolagem({
      label: 'Talento',
      total: t[1] ? 'CD ' + P.dc : '✦',
      det: esc(t[0]) + (t[1] ? ' · salvaguarda de ' + NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[t[1]]] : '')
    });
    return;
  }
  const m = t[2].match(/^(\d+)d(\d+)$/),
    bon = (P.n >= 8 ? c.m.int : 0) + (f.psi.foco === 'assalto' && k === 'impulso' ? 2 : 0),
    e = m[1] * tier + 'd' + m[2] + (bon ? comSinal(bon) : '');
  const r = rolaExpressao(e);
  mostraRolagem({ label: t[0] + ` · CD ${P.dc} · salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[t[1]]]}`, total: r.total, det: r.det });
}
