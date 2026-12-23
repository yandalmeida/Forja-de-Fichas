/* ---- dados e bônus vindos de efeitos, alcance e cobertura ---- */
/* efeito: da/ds = dado em ataques/salvaguardas, dc = dado em quem ataca o alvo, ca = bônus na CA, vel = multiplicador */
function ddRola(L, label) {
  let v = 0;
  const p = [];
  (L || []).forEach(([x, n]) => {
    if (label && String(label).includes(n)) return;
    try {
      const r = rollExpr(x);
      v += r.total;
      p.push(esc(n) + ' ' + (r.total < 0 ? '' : '+') + r.det);
    } catch (e) {}
  });
  return { v, txt: p.join(' · ') };
}
const ALC_D = {
    'Arco curto': [24, 96],
    'Arco longo': [45, 180],
    'Besta leve': [24, 96],
    'Besta pesada': [30, 120],
    'Besta de mão': [9, 36],
    Funda: [9, 36],
    Zarabatana: [7.5, 30],
    Mosquete: [12, 36],
    Pistola: [9, 27],
    Dardo: [6, 18],
    Rede: [1.5, 4.5]
  },
  ALC_A = { Adaga: [6, 18], Azagaia: [9, 36], Machadinha: [6, 18], Lança: [6, 18], 'Martelo leve': [6, 18], Tridente: [6, 18] };
const alcArma = w => {
  const b = baseArma(w) || '',
    P = w.props || [];
  if (w.flag === 'r') return { t: 'dist', r: ALC_D[b] || null };
  return { t: 'cac', n: P.includes('alcance') || ARM_ALC.test(w.base || w.nome || '') ? 3 : 1.5, arr: ALC_A[b] || (P.includes('arremesso') ? [6, 18] : null) };
};
const alcNum = s => +String(s).replace(',', '.');
function alcMon(x) {
  const s = String((x && x.al) || (x && /^\s*Ataque/i.test(x.t || '') ? x.t.split(/Acerto/i)[0].replace(/^[^,]*,/, '') : '')),
    c = s.match(/alcance (\d+(?:,\d+)?)/i) || s.match(/^\s*(\d+(?:,\d+)?) m\s*$/i),
    d = s.match(/distância (\d+(?:,\d+)?)(?:\/(\d+(?:,\d+)?))?/i) || s.match(/(\d+(?:,\d+)?)\s*\/\s*(\d+(?:,\d+)?)/),
    r = d ? [alcNum(d[1]), alcNum(d[2] || d[1])] : null;
  return c ? { t: 'cac', n: alcNum(c[1]), arr: r } : r ? { t: 'dist', r } : null;
}
function alcMagia(d) {
  const s = String((d && d.a) || '');
  if (/toque/i.test(s)) return { t: 'cac', n: 1.5 };
  const m = s.match(/(\d+(?:[.,]\d+)?)\s*m\b/i);
  return { t: 'dist', r: m ? [alcNum(m[1]), alcNum(m[1])] : null };
}
const temTal = (f, L) => !!f && (f.tl || []).some(x => L.includes(x.k));
const cruza = (a, b, c, d) => {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
};
/* 0 nada · 2 meia · 5 três quartos · 9 total */
function cobertura(a, b, soPar) {
  const c = mpCel(),
    S = [];
  muros(andDe(b)).forEach(o => {
    const d = o.dados;
    if (d.porta && d.aberta) return;
    for (let i = 1; i < d.pts.length; i++) S.push([d.pts[i - 1], d.pts[i]]);
  });
  let pa = 0;
  const q = (t, k) => {
    const r = c * Math.max(0.5, +t.tam || 1) * k;
    return [
      [t.x - r, t.y - r],
      [t.x + r, t.y - r],
      [t.x - r, t.y + r],
      [t.x + r, t.y + r]
    ];
  };
  if (S.length) {
    const B = q(b, 0.42);
    let min = 4;
    [[a.x, a.y], ...q(a, 0.42)].forEach(p => {
      if (S.some(s => cruza([a.x, a.y], p, s[0], s[1]))) return;
      min = Math.min(min, B.filter(z => S.some(s => cruza(p, z, s[0], s[1]))).length);
    });
    pa = min === 4 ? 9 : min === 3 ? 5 : min ? 2 : 0;
  }
  if (!soPar && pa < 2 && tokQuad(a, b) > 1) {
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    if (
      [...MP.toks.values()].some(t => {
        if (t.id === a.id || t.id === b.id || (+t.tam || 1) < 1 || planoDe(t) !== planoDe(a)) return false;
        const i = mpInfo(t);
        if ((i.pv && i.pv[0] <= 0) || i.cond.includes('morto') || i.cond.includes('caido')) return false;
        const k = ((t.x - a.x) * (b.x - a.x) + (t.y - a.y) * (b.y - a.y)) / (L * L);
        return k > 0.05 && k < 0.95 && Math.hypot(a.x + (b.x - a.x) * k - t.x, a.y + (b.y - a.y) * k - t.y) < c * (+t.tam || 1) * 0.34;
      })
    )
      pa = 2;
  }
  return pa;
}
/* completa o resultado de vanAtk com alcance, inimigo colado e cobertura */
function vanAlc(o, a, b, alc, pt) {
  if (!a || !alc || !cbOn('alc')) return;
  const f = mpInfo(a).f,
    elite = temTal(f, ['atirador', 'atirador14']),
    besta = temTal(f, ['besteiro', 'besta14']);
  const D = b ? tokMetros(a, b) : 0,
    longe = alc.t === 'dist' || (!!alc.arr && b && D > alc.n + 0.01),
    r = alc.t === 'dist' ? alc.r : alc.arr;
  if (longe) {
    if (!elite && !besta) {
      const E = [...MP.toks.values()].find(
        t =>
          t.id !== a.id &&
          opostos(t, a) &&
          tokQuad(t, a) <= 1 &&
          !incapDe(t) &&
          !condDe(t).includes('cego') &&
          planoDe(t) === planoDe(a) &&
          !(mpInfo(t).pv && mpInfo(t).pv[0] <= 0) &&
          !(condDe(a).includes('invisivel') && !veInv(t, a))
      );
      if (E) o.d.push('inimigo colado');
    }
    if (b && r && !pt) {
      if (D > r[1] + 0.01) o.av = 'fora do alcance (' + mtTxt(D) + ' de ' + mtTxt(r[1]) + ')';
      else if (D > r[0] + 0.01 && !elite) o.d.push('longo alcance');
    }
  } else if (b && !pt && D > alc.n + 0.01) o.av = 'fora do alcance corpo a corpo (' + mtTxt(D) + ' de ' + mtTxt(alc.n) + ')';
  if (b && !pt) {
    const k = cobertura(a, b);
    if (k === 9) o.av = [o.av, 'sem linha de visão (parede no caminho)'].filter(Boolean).join(' · ');
    else if (
      k &&
      // Atirador de Elite (2014 e 2024) e Atirador Mágico (nas magias) ignoram meia e três quartos de cobertura
      !(temTal(f, ['atirador14', 'atirador']) || (alc.mag && temTal(f, ['atiradormagico', 'atiradormagico14']))) &&
      (longe || k === 5 || tokQuad(a, b) > 1)
    )
      o.cob = k;
  }
}

/* ---------- conferência antes do ataque ----------
   Avisa antes de gastar a ação: sem alvo, fora do alcance, sem linha de visão, alvo caído ou você mesmo */
function atkAviso(src, t, alc) {
  if (t.id === src.id) return 'é você';
  if (planoDe(t) !== planoDe(src)) return andDe(t) !== andDe(src) ? 'está em outro andar' : 'está em outro plano';
  const i = mpInfo(t);
  if (i.cond.includes('morto')) return 'já está morto';
  if (cbOn('efx') && efsDe(src).some(e => (e.cond || []).includes('enfeiticado') && e.src === t.id))
    return 'enfeitiçou ' + (src.membro === SBuser.id ? 'você' : nomeVisto(src)) + ', que não pode atacar nem mirar nele';
  if (i.pv && i.pv[0] <= 0 && !t.membro) return 'já está com 0 PV';
  if (!alc) return '';
  const o = { v: [], d: [], pen: 0, cob: 0, av: '' };
  vanAlc(o, src, t, alc);
  return o.av || '';
}
/* true = pode seguir; false = abriu uma pergunta e chama go() se a pessoa quiser */
const sanJa = new Set();
function sanPode(src, go) {
  if (!SES || !src || !iniLigada() || !cbOn('efx') || CB.livre) return true;
  for (const id of MP.alvos) {
    const t = MP.toks.get(id),
      e = t && efsDe(t).find(x => x.san);
    if (!e || id === src.id) continue;
    const k = src.id + '|' + id + '|' + sitTurno() + '|' + e.id;
    if (sanJa.has(k)) continue;
    const i = mpInfo(src),
      cd = Math.max(1, +e.san || 13);
    let R_;
    if (i.f) {
      const c = calc(i.f),
        AB = auraSvBonus(src),
        V = vanTeste(src, 'sv', 'sab'),
        m = vanM(V),
        a = rnd(20),
        x = m ? rnd(20) : a,
        n = m > 0 ? Math.max(a, x) : Math.min(a, x),
        b = c.sv.sab + AB.v + V.pen + ddRola(V.dd).v;
      R_ = { ok: n + b >= cd, tx: 'd20[' + n + '] ' + sg(b) + ' = ' + (n + b) };
    } else {
      const d = src.dados || {},
        mon = d.mon ? { ...MON0(), ...d.mon, at: { ...MON0().at, ...(d.mon.at || {}) } } : null,
        V = vanTeste(src, 'sv', 'sab'),
        m = vanM(V),
        a = rnd(20),
        x = m ? rnd(20) : a,
        n = m > 0 ? Math.max(a, x) : Math.min(a, x),
        b = (mon ? monSv(mon, 'sab') : +(d.sv || {}).sab || 0) + V.pen + ddRola(V.dd).v;
      R_ = { ok: n + b >= cd, tx: 'd20[' + n + '] ' + sg(b) + ' = ' + (n + b) };
    }
    const tx = '🛡 Santuário protege ' + esc(nomeVisto(t)) + ': SAB CD ' + cd + ', ' + R_.tx;
    sesAvisoTxt(tx + (R_.ok ? '. Pode atacar.' : '. Precisa escolher outro alvo.'));
    if (R_.ok) {
      sanJa.add(k);
      continue;
    }
    CB.confGo = go;
    CB.confSrc = src.id;
    modal(
      `<h3>🛡 Santuário</h3><p><b>${esc(nomeVisto(t))}</b> está sob Santuário e ${esc(nomeVisto(src))} falhou na salvaguarda de SAB (${esc(R_.tx)}, CD ${cd}).</p>` +
        `<p class="mute" style="font-size:13px">Nada foi gasto. Escolha outro alvo ou perca o ataque.</p><div style="display:grid;gap:8px">` +
        `<button class="btn pri" data-a="conftroca">🎯 Escolher outro alvo</button><button class="btn" data-a="fechamodal">Perder o ataque</button>` +
        `</div>`
    );
    return false;
  }
  return true;
}
function atkConf(alc, src, go, o = {}) {
  if (!o.varios && !sanPode(src, go)) return false;
  if (CB.conf) {
    CB.conf = false;
    return true;
  }
  if (!SES || !src || !iniLigada() || !cbOn('alc') || CB.oa || CB.viaReac || CB.livre || MP.v2 === false) return true;
  CB.confGo = go;
  CB.confSrc = src.id;
  const alv = [...MP.alvos].map(id => MP.toks.get(id)).filter(Boolean);
  if (!alv.length) {
    const L = [...MP.toks.values()]
      .filter(
        t =>
          t.id !== src.id &&
          andDe(t) === andDe(src) &&
          (SES.souMestre || (!t.oculto && tokVisto(t) && planoVis(t) && (t.dono === SBuser.id || !mpFogTapa(t.x, t.y)))) &&
          !mpInfo(t).cond.includes('morto') &&
          !(mpInfo(t).pv && mpInfo(t).pv[0] <= 0 && !t.membro)
      )
      .map(t => ({ t, m: tokMetros(src, t), op: opostos(t, src), av: atkAviso(src, t, alc) }))
      .sort((a, b) => b.op - a.op || !!a.av - !!b.av || a.m - b.m)
      .slice(0, 12);
    if (!L.length) return true;
    modal(
      `<h3>🎯 Em quem?</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Nenhum alvo marcado. Escolha um${o.varios ? ', ou cancele e marque vários com 🎯 nos tokens' : ''}.</p>` +
        `<div class="cfgl" style="max-height:50vh;overflow:auto">${L.map(x => `<button class="cfgi" data-a="confalvo" data-v="${esc(x.t.id)}"><b>${esc(nomeVisto(x.t))}</b><i>${mtTxt(x.m)}</i>${x.av ? `<small>⚠ ${esc(x.av)}</small>` : ''}</button>`).join('')}</div>` +
        `<div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn ghost" data-a="confok">Rolar sem alvo</button>` +
        `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
    );
    return false;
  }
  const R_ = alv.map(t => [t, atkAviso(src, t, alc)]).filter(x => x[1]);
  if (!R_.length) return true;
  modal(
    `<h3>⚠ Confira o alvo</h3>${R_.map(([t, a]) => `<p style="margin:0 0 6px"><b>${esc(nomeVisto(t))}</b>: ${esc(a)}.</p>`).join('')}<p class="mute"` +
      ` style="font-size:13px">Nada foi gasto ainda.</p>` +
      `<div style="display:grid;gap:8px"><button class="btn pri" data-a="conftroca">🎯 Escolher outro alvo</button>` +
      `<button class="btn" data-a="confok">Seguir mesmo assim</button><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
      `</div>`
  );
  return false;
}
const confSegue = () => {
  const g = CB.confGo;
  CB.confGo = null;
  closeModal();
  CB.conf = true;
  try {
    if (g) g();
  } finally {
    CB.conf = false;
  }
};
/* dano que ficou para trás: se outro aviso cobriu o resultado, ele continua no painel até ser usado ou o turno virar */
function pendHTML() {
  const p = CB.pend,
    d = MP.dnPend && !MP.dnPend.ok ? MP.dnPend : null;
  if (d)
    return (
      `<div class="itpw" style="margin-top:8px"><span><b>💥 ${d.cura ? 'Cura' : 'Dano'} a aplicar: ${esc(d.v)}</b> <small>${esc(
        d.alvos
          .filter(id => !(d.foi || []).includes(id))
          .map(id => nomeVisto(MP.toks.get(id)))
          .join(', ')
      )}</small>` +
      `</span><button class="btn sm pri" data-a="aplicadano" data-v="todos">Aplicar</button><button class="x" data-a="pendfora" aria-label="Descartar">×</button>` +
      `</div>`
    );
  if (p && p.espera && ACW.has(p.espera))
    return (
      `<div class="itpw" style="margin-top:8px"><span><b>⏳ Esperando a reação</b> <small>${esc((p.alvos || []).map(id => nomeVisto(MP.toks.get(id))).join(', '))}</small>` +
      `</span><button class="btn sm" data-a="acsegue">Seguir sem esperar</button></div>`
    );
  return p
    ? `<div class="itpw" style="margin-top:8px"><span><b>🎲 Falta o dano</b> <small>${esc(p.label.replace(/^Dano · /, ''))} em ${esc((p.alvos || []).map(id => nomeVisto(MP.toks.get(id))).join(', '))}</small>` +
        `</span><button class="btn sm pri" data-a="pendrola">Rolar dano</button><button class="x" data-a="pendfora" aria-label="Descartar">×</button>` +
        `</div>`
    : '';
}
/* magias cujo dado é dano extra nos seus acertos: não causam dano ao conjurar */
const MAG_EXTRA = new Set([
  'fonte de luar',
  'bruxaria',
  'marca do caçador',
  'favor divino',
  'manto do cruzado',
  'arma elemental',
  'conjurar elementais menores',
  'mortalha espiritual',
  'golpe do zéfiro',
  'arma sagrada',
  'flechas flamejantes',
  'sombra de moil',
  'transformação de tenser',
  'absorver elementos'
]);
/* quem pode receber a cura: os alvos marcados ou, sem alvo, os aliados no mapa */
function curaAlvos() {
  if (!SES || !MP.toks) return [];
  const eu = tokDaFicha(),
    ok = t => !eu || t.id === eu.id || !opostos(t, eu),
    a = [...MP.alvos].filter(id => MP.toks.has(id)),
    al = a.filter(id => ok(MP.toks.get(id)));
  if (al.length) return al;
  return [
    ...new Set([...(eu ? [eu.id] : []), ...[...MP.toks.values()].filter(t => (t.membro || t.dono === SBuser.id) && ok(t) && !t.oculto).map(t => t.id), ...a])
  ].slice(0, 8);
}
/* tira da iniciativa sem perder o lugar: se era a vez, passa antes */
async function iniTira(ids) {
  ids = ids.filter(id => MO.m.has(id));
  if (!ids.length) return;
  if (SES.souMestre && iniLigada() && iniEnts().length > ids.length) for (let k = 0; k < 12 && ids.includes(iniObj().dados.vez); k++) await iniAvanca(1);
  await moApaga(ids);
}
const iniPos = e => (e ? [+e.dados.v || 0, +e.dados.d || 0, String(e.dados.n || '')] : null);
const posAntes = (a, b) => (a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2].localeCompare(b[2]) <= 0);
const pcMorto = t => {
  const f = t.membro && mpInfo(t).f;
  if (f && ehCpr(f)) return !!f.cp.morto;
  return !!f && (+(f.morte || {}).f || 0) >= 3 && !(+(f.pv || {}).atual > 0);
};
/* ataque rápido para tokens sem ficha de monstro */
function aqrModal(t) {
  const q = (t.dados || {}).aqr || { b: 4, d: '1d6+2', tp: 'cortante', al: 'cac' };
  modal(
    `<h3>⚔ Ataque de ${esc(mpInfo(t).nome)}</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Fica guardado neste token.</p>` +
      `<div class="mini"><div><label for="aq-b">Bônus</label><input id="aq-b" type="number" inputmode="numeric" value="${esc(q.b)}">` +
      `</div><div><label for="aq-d">Dano</label><input id="aq-d" value="${esc(q.d)}" placeholder="Ex.: 1d8+3">` +
      `</div><div><label for="aq-t">Tipo</label><select id="aq-t">${DTIPOS.map(x => `<option${x === q.tp ? ' selected' : ''}>${x}</option>`).join('')}</select>` +
      `</div><div><label for="aq-a">Alcance</label><select id="aq-a"><option value="cac"${q.al === 'cac' ? ' selected' : ''}>Corpo a corpo (1,5 m)</option>` +
      (`<option value="cac3"${q.al === 'cac3' ? ' selected' : ''}>Corpo a corpo (3 m)</option><option value="dist"${q.al === 'dist' ? ' selected' : ''}>À` +
        ` distância</option>`) +
      `</select></div></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="aqrola" data-v="${esc(t.id)}">Atacar</button></div>`
  );
}
/* ---- teste contra a morte ---- */
/* vantagem nas salvaguardas contra a morte: Renascido e Durável */
const moVan = (f, V) => {
  const t = trOf(f);
  if (t && t.mo) V.v.push(spOf(f).n);
  if (temTal(f, ['duravel'])) V.v.push('Durável');
  return V;
};
function mortePrompt() {
  const f = minhaFicha();
  if (f && ehCpr(f)) {
    cpMorteVez();
    return;
  }
  if (!f || (+f.pv.atual || 0) > 0) return;
  const m = f.morte || { s: 0, f: 0 };
  if (m.s >= 3 || m.f >= 3) return;
  const t = aoeMeuTok(),
    V = moVan(f, t ? vanTeste(t, 'sv', '') : { v: [], d: [], dd: [] }),
    x = vanTxt(V);
  modal(
    `<h3>💀 Teste contra a morte</h3><p><b>${esc(f.nome || 'Você')}</b> está com 0 PV. Sucessos: <b>${m.s}/3</b> · Falhas: <b>${m.f}/3</b>` +
      `</p>${x ? `<p style="font-size:13px">${x}</p>` : ''}<button class="btn pri" data-a="morterola" style="width:100%">🎲 Rolar</button>`
  );
}
function morteRola() {
  const f = minhaFicha();
  if (!f || (+f.pv.atual || 0) > 0) return;
  f.morte = f.morte || { s: 0, f: 0 };
  const t = aoeMeuTok(),
    V = moVan(f, t ? vanTeste(t, 'sv', '') : { v: [], d: [], pen: 0, dd: [] }),
    m = vanM(V, modo === 1, modo === -1),
    a = rnd(20),
    b = m ? rnd(20) : a,
    n = m > 0 ? Math.max(a, b) : Math.min(a, b),
    D = ddRola(V.dd),
    tot = n + V.pen + D.v;
  let tx;
  if (n === 20) {
    f.pv.atual = 1;
    f.morte = { s: 0, f: 0 };
    tx = 'Recupera 1 PV e acorda!';
  } else if (n === 1) {
    f.morte.f = Math.min(3, f.morte.f + 2);
    tx = 'Duas falhas';
  } else if (tot >= 10) {
    f.morte.s = Math.min(3, f.morte.s + 1);
    tx = 'Sucesso';
  } else {
    f.morte.f = Math.min(3, f.morte.f + 1);
    tx = 'Falha';
  }
  if (f.morte.f >= 3) tx += ' · 💀 morreu';
  else if (f.morte.s >= 3) tx += ' · estável';
  else if (n !== 20) tx += ` · ${f.morte.s} sucesso(s), ${f.morte.f} falha(s)`;
  save(f);
  const mb = sesMembros.find(x => x.user_id === SBuser.id);
  if (mb) mb.ficha = clone(f);
  if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
  mpToksRender();
  show({ label: 'Teste contra a morte', total: tot, det: `d20[${a}${m ? ',' + b : ''}]${D.txt ? ' ' + D.txt : ''} · ` + tx, nat: n });
}

/* ---- zonas: áreas que continuam agindo no mapa ----
   dados.z = {n, tr:[{w:['ent','ini','fim','passo'],sv,cd,auto,dano:{expr,tipo,metade},cond,ef}], src, em, L, m, op, dif, mov, conc, mag, rest, q, anc} */
const ZON = {
  teia: { w: 'ent ini', semSv: 1, cond: ['contido'], dif: 1 },
  graxa: { w: 'ent fim', cond: ['caido'], dif: 1, solto: 1 },
  'nuvem fétida': { w: 'ini', semSv: 1, cond: ['envenenado'], dur: { n: 1, q: 'fim', anc: 'alvo', ja: 1 } },
  'nuvem de adagas': { w: 'ent fim', w14: 'ent ini', auto: 1, cast: 1, mov: 1 },
  'crescer espinhos': { w: 'passo', auto: 1, dif: 1 },
  'fome de hadar': { w: 'ini', auto: 1, dif: 1, mais: { w: 'fim', sv: 'des', expr: '2d6', tipo: 'ácido' } },
  'esfera flamejante': { w: 'fim', semSv: 1, mov: 1 },
  'raio lunar': { w: 'ent fim', w14: 'ent ini', mov: 1 },
  'guardiões espirituais': { w: 'ent fim', w14: 'ent ini', semSv: 1, em: 1, op: 1, dif: 1 },
  'círculo de poder': { w: '', em: 1, cp: 1 }, // aura de 9 m que acompanha quem conjurou (circuloDePoderProtege)
  'muralha de fogo': { w: 'ent fim', depois: 1 },
  'tempestade de granizo': { w: 'ent ini', semSv: 1, cond: ['caido'], dif: 1, solto: 1 },
  'conjurar seres da floresta': { w: 'ent fim', semSv: 1, em: 1, op: 1 },
  'tentáculos negros': { w: 'ent fim', w14: 'ent ini', cond: ['contido'], dif: 1 },
  'névoa mortal': { w: 'ent fim', w14: 'ent ini', mov: 1 },
  'praga de insetos': { w: 'ent fim', dif: 1 },
  'barreira de lâminas': { w: 'ent fim', w14: 'ent ini', dif: 1 },
  'muralha de espinhos': { w: 'ent fim', dif: 1 },
  'conjurar celestial': { w: 'ent fim', semSv: 1, op: 1, mov: 1 },
  'nuvem incendiária': { w: 'ent fim', mov: 1 },
  'criar fogueira': { w: 'ent fim' },
  'diabo de poeira': { w: 'fim', mov: 1 },
  'esfera tempestuosa': { w: 'fim', dif: 1 },
  'tempestade de radiância': { w: 'ent fim' },
  alvorada: { w: 'fim', mov: 1 },
  'turbilhão marinho': { w: 'ini', semSv: 1, dif: 1 },
  'radiância nauseante': { w: 'ent ini', semSv: 1 },
  redemoinho: { w: 'ent', mov: 1 },
  'escuridão enlouquecedora': { w: 'ini', semSv: 1 },
  'presença régia': { w: 'ent fim', semSv: 1, em: 1, op: 1, cond: ['caido'], solto: 1 },
  silêncio: { w: '' },
  escuridão: { w: '' }, // a zona escurece a área: quem está dentro ou do outro lado não é visto (NEV_RX, 20-mesa/060)
  'muralha de força': { w: '' },
  'muralha de pedra': { w: '' },
  'névoa obscurecente': { w: '' }
};
/* magias em que passar na salvaguarda evita todo o dano, e não só metade */
const SEM_METADE = new Set([
  'cão fiel',
  'golpe constritor',
  'conjurar animais',
  'desintegrar',
  'cordão de flechas',
  'força fantasmagórica',
  'tentáculos negros',
  'conjurar elemental',
  'contágio',
  'infusão cáustica de tasha',
  'catapulta',
  'tremor de terra',
  'esfera tempestuosa',
  'turbilhão marinho',
  'radiância nauseante',
  'ira da natureza',
  'ossos da terra'
]);
const semMetade = n => SEM_METADE.has(String(n || '').toLowerCase());
/* o que sofre quem passa na salvaguarda: false nada, true metade, 2 o dano todo */
const metadeDe = (nv, n, d) => (d && d.met ? d.met : String(n || '').toLowerCase() === 'prisão mental' ? 2 : nv > 0 && !semMetade(n));
const svParte = (d, tot) => (d.metade === 2 ? tot : d.metade ? Math.floor(tot / 2) : 0),
  metadeTx = m => (m === 2 ? ' (o mesmo se passar)' : m ? ' (metade se passar)' : '');
const zonaDe = (d, sp) => ZON[String((d && d.n) || (sp && sp.nome) || '').toLowerCase()] || null;
const zonas = () => [...MO.m.values()].filter(o => o.tipo === 'area' && o.dados && o.dados.a && o.dados.b && o.dados.z);
const areaPos = d => {
  if (d && d.z && d.z.em) {
    const t = MP.toks.get(d.z.src);
    if (t) return { ...d, a: { x: t.x, y: t.y }, b: { x: t.x + (+d.z.L || mpCel()), y: t.y } };
  }
  return d;
};
const zonaTem = (G, t, x, y) => {
  x = x ?? t.x;
  y = y ?? t.y;
  if (geoTem(G, x, y)) return true;
  const r = mpCel() * (+t.tam || 1) * 0.42;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    if (geoTem(G, x + Math.cos(a) * r, y + Math.sin(a) * r)) return true;
  }
  return false;
};
/* Círculo de Poder: quem conjurou e os aliados dentro da aura têm Vantagem nas salvaguardas contra magia e, numa salvaguarda
   de meio dano, não sofrem nada se passarem. Lido por svExtra (vantagem) e pelo resultado da salvaguarda (cp, em svDanoDe). */
function circuloDePoderProtege(t) {
  if (!t || !SES) return '';
  try {
    for (const o of zonas()) {
      const z = o.dados.z,
        dono = z.cp && MP.toks.get(z.src);
      if (dono && ladoDe(dono) === ladoDe(t) && zonaTem(areaGeo(o.dados), t)) return 'Círculo de Poder';
    }
  } catch (e) {} // mapa ainda montando: sem aura
  return '';
}
const svCirculo = (t, sv) => {
  const d = sv.dados || {};
  return !!(d.dano && d.dano.metade && (d.mg || d.dano.mg) && circuloDePoderProtege(t));
};
/* monta a zona de uma magia */
function zonaMolde(f, d, sp, st, kind, dm) {
  if (!SES || !cbOn('zon') || !d || /instant/i.test(d.dur || '')) return null;
  const Z = zonaDe(d, sp),
    mt = aoeMeuTok(),
    z = { n: sp.nome, src: mt ? mt.id : null, tr: [] },
    D = efDur(d.dur);
  if (D) {
    z.rest = D.n;
    z.q = D.q;
    z.anc = z.src;
  }
  if (d.conc) {
    z.conc = 1;
    z.mag = sp.nome;
  }
  if (!Z) return z;
  ['em', 'op', 'dif', 'mov', 'cp'].forEach(k => {
    if (Z[k]) z[k] = 1;
  });
  const w = String((f.sis === '2014' && Z.w14) || Z.w)
    .split(' ')
    .filter(Boolean);
  if (w.length) {
    const x = { w };
    const ig = f.tl ? ignDe(f, { mag: 1 }) : '';
    if (dm) x.dano = { expr: dm, tipo: d.tipo || '', metade: metadeDe(+sp.nv, d.n || sp.nome), mg: 1, ig };
    if (Z.auto || Z.depois || !SVN[kind]) x.auto = 1;
    else {
      x.sv = SVN[kind];
      x.cd = st.dc;
    }
    if (Z.cond) {
      x.cond = Z.cond;
      if (!Z.solto) x.ef = { src: z.src, zn: 1, ...(Z.dur || {}), ...(d.conc && !Z.dur ? { conc: 1, mag: sp.nome } : {}) };
      if (Z.dur) delete x.ef.zn;
    }
    z.tr.push(x);
  }
  if (Z.mais) z.tr.push({ w: [Z.mais.w], sv: Z.mais.sv, cd: st.dc, dano: { expr: Z.mais.expr, tipo: Z.mais.tipo, metade: false, mg: 1 } });
  z.semSv = Z.semSv ? 1 : 0;
  z.cast = Z.cast ? 1 : 0;
  return z;
}
/* uma vez por turno para cada zona e criatura */
const ZFEZ = new Set();
const zVez = () => {
  const I = iniObj();
  return I && I.dados && I.dados.on ? (I.dados.cid || 'x') + '|' + I.dados.vez + '|' + (I.dados.r || 1) : '';
};
function zonaPode(o, t) {
  const k = zVez(),
    z = o.dados.z;
  if (!k) return false;
  if (z.em && t.id === z.src) return false;
  const s = z.src && MP.toks.get(z.src);
  if (z.op && s && !opostos(s, t)) return false;
  if (andO(o) !== andDe(t) || (s && plB(s) !== plB(t))) return false;
  const i = mpInfo(t);
  if (i.cond.includes('morto') || (!t.membro && i.pv && i.pv[0] <= 0)) return false;
  const c = (t.dados || {}).zt;
  return !ZFEZ.has(k + o.id + t.id) && !(c && c.k === k && (c.l || []).includes(o.id));
}
function zonaMarca(o, t) {
  const k = zVez();
  ZFEZ.add(k + o.id + t.id);
  if (mpPode(t)) {
    const c = (t.dados || {}).zt;
    mpDadosSalva(t, { zt: { k, l: [...new Set([...((c && c.k === k && c.l) || []), o.id])] } });
  }
}
/* dispara um efeito da zona numa criatura */
async function zonaDisp(o, x, t, mult) {
  const z = o.dados.z,
    ef = x.ef ? { ...x.ef, ...(x.ef.zn ? { zn: o.id } : {}) } : null;
  if (x.auto || !x.sv) {
    if (x.dano) {
      let e = x.dano.expr;
      if (mult > 1) e = Array(mult).fill(e).join('+');
      let r;
      try {
        r = rollExpr(e);
      } catch (_) {
        return;
      }
      sesAvisoTxt('🌀 ' + z.n + ': ' + nomeVisto(t) + ' −' + r.total + (x.dano.tipo ? ' ' + x.dano.tipo : ''));
      if (!t.oculto) sesPublica({ label: '🌀 ' + z.n + ' · ' + nomeVisto(t), total: r.total, det: r.det + (x.dano.tipo ? ' ' + esc(x.dano.tipo) : '') });
      await danoDe(z.src, t.id, r.total, tpDano(x.dano), z.n, false, true);
    }
    if (x.cond && x.cond.length) condPede([t.id], x.cond, z.n, ef);
    return;
  }
  await moSalva({
    id: 'sv' + uid(),
    tipo: 'sv',
    oculto: !!t.oculto && SES.souMestre,
    dados: {
      at: x.sv,
      cd: +x.cd || 10,
      nome: z.n,
      alvos: [t.id],
      dano: x.dano || null,
      cond: x.cond && x.cond.length ? x.cond : null,
      ef,
      auto: 1,
      zn: o.id,
      de: sesNick(),
      ts: Date.now()
    }
  });
}
async function zonaGatilho(o, w, t) {
  if (!zonaPode(o, t) || (altDe(t) && altDe(t) - (+o.dados.z.alt || 0) > (+o.dados.z.m || 6))) return;
  const L = (o.dados.z.tr || []).filter(x => x.w.includes(w));
  if (!L.length) return;
  zonaMarca(o, t);
  for (const x of L) await zonaDisp(o, x, t);
}
/* depois que um token andou: entrou em zonas? a emanação dele alcançou alguém? */
const zonaAnda = async (t, S) => {
  for (const s of S) await zonaAndou(t, ...s);
};
async function zonaAndou(t, x0, y0, x1 = t.x, y1 = t.y) {
  if (!SES || !cbOn('zon') || !iniLigada()) return;
  const c = mpCel(),
    q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / c,
    n = Math.max(1, Math.round(q));
  if (q < 0.1) return;
  for (const o of zonas()) {
    const z = o.dados.z;
    if (z.em && z.src === t.id) {
      const G1 = areaGeo(o.dados),
        G0 = areaGeo({ ...o.dados, z: undefined, a: { x: x0, y: y0 }, b: { x: x0 + (+z.L || c), y: y0 } });
      for (const v of [...MP.toks.values()]) if (v.id !== t.id && !zonaTem(G0, v) && zonaTem(G1, v)) await zonaGatilho(o, 'ent', v);
      continue;
    }
    if (andO(o) !== andDe(t)) continue;
    const G = areaGeo(o.dados);
    let k = 0,
      en = false;
    const d0 = zonaTem(G, t, x0, y0);
    for (let i = 1; i <= n; i++) {
      const d = zonaTem(G, t, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
      if (d) {
        k++;
        if (!d0) en = true;
      }
    }
    const P = (z.tr || []).find(x => x.w.includes('passo'));
    if (P && k && !(z.em && t.id === z.src)) await zonaDisp(o, P, t, k);
    if (en) await zonaGatilho(o, 'ent', t);
    if (!zonaTem(G, t)) {
      const L = efsDe(MP.toks.get(t.id) || t).filter(e => e.zn === o.id);
      if (L.length)
        efTira(
          t.id,
          L.map(e => e.id)
        );
    }
  }
}
/* virada do turno: quem está dentro, duração e limpeza (app do mestre) */
async function zonaTurno(ent, q, volta) {
  if (!SES || !SES.souMestre || !cbOn('zon')) return;
  const T = entToks(ent),
    ids = new Set(T.map(t => t.id)),
    fim = [];
  for (const o of zonas()) {
    const z = o.dados.z,
      G = areaGeo(o.dados);
    for (const t of T) if (zonaTem(G, t)) await zonaGatilho(o, q, t);
    if (z.rest != null && ((z.q === q && ids.has(z.anc)) || (volta && q === 'ini' && !iniEntDe(MP.toks.get(z.anc))))) {
      const r = z.rest - 1,
        v = MO.m.get(o.id);
      if (r <= 0) {
        fim.push(o);
      } else if (v) await moSalva({ ...v, dados: { ...v.dados, z: { ...v.dados.z, rest: r } } });
    }
  }
  if (fim.length) {
    moApaga(fim.map(o => o.id));
    sesAvisoTxt('🌀 Acabou: ' + fim.map(o => o.dados.z.n).join(', ') + '.');
  }
}
/* salvaguardas de zona: aplica sozinho quando o resultado chega */
const ZSV = new Set();
function zonaSvProcessa() {
  if (!SES || !SES.souMestre || MO.off) return;
  svs()
    .filter(s => s.dados.auto && !ZSV.has(s.id))
    .forEach(sv => {
      const r = svRes(sv.id)[0],
        d = sv.dados,
        t = MP.toks.get((d.alvos || [])[0]),
        o = MO.m.get(d.zn);
      if (t && o && !((t.dados || {}).zt && t.dados.zt.k === zVez() && t.dados.zt.l.includes(o.id)) && !ZFEZ.has('m' + sv.id)) {
        ZFEZ.add('m' + sv.id);
        if (!t.membro) zonaMarca(o, t);
      }
      if (!r || !t) return;
      if (!r.dados.ok && !t.membro && rlResta(t) > 0) return;
      ZSV.add(sv.id);
      setTimeout(async () => {
        const rr = (svRes(sv.id)[0] || r).dados,
          out = [];
        if (d.dano) {
          let x;
          try {
            x = rollExpr(d.dano.expr);
          } catch (e) {}
          if (x) {
            const v = svDanoDe(d, rr, x.total);
            if (v > 0) {
              await danoDe(o && o.dados.z && o.dados.z.src, t.id, v, tpDano(d.dano), d.nome, false, true);
              out.push('−' + v + (d.dano.tipo ? ' ' + d.dano.tipo : ''));
            }
          }
        }
        if (d.cond && !rr.ok) {
          condPede([t.id], d.cond, d.nome, d.ef);
          out.push(d.cond.map(condNm).join(', '));
        }
        const tx = (rr.ok ? 'passou' : 'falhou') + ' (' + rr.t + ')' + (out.length ? ' · ' + out.join(' · ') : '');
        sesAvisoTxt('🌀 ' + d.nome + ' · ' + mpInfo(t).nome + ': ' + tx);
        if (!t.oculto) sesPublica({ label: '🌀 ' + d.nome + ' · ' + mpInfo(t).nome, total: rr.t, det: esc(tx) });
        moApaga([sv.id, r.id]);
      }, 900);
    });
}
/* zonas sem concentração e efeitos de zonas que sumiram */
const ZVI = new Set();
function zonaVigia() {
  if (SES && sesCpr(SES)) return;
  if (!SES || !MP.toks || !MP.toks.size || !MO.last || !cbOn('zon')) return;
  const mt = aoeMeuTok(),
    f = mt && minhaFicha(),
    rm = [];
  zonas().forEach(o => {
    const z = o.dados.z;
    if (!z.conc || !z.src) return;
    if (mt && z.src === mt.id && f) {
      if (z.mag !== f.conc && moPode(o)) rm.push(o);
      return;
    }
    if (!SES.souMestre) return;
    const i = MP.toks.get(z.src) && mpInfo(MP.toks.get(z.src));
    if (i && (i.f ? i.f.conc === z.mag : i.cond.includes('concentrando'))) ZVI.add(o.id);
    else if (ZVI.has(o.id)) rm.push(o);
  });
  if (rm.length) {
    moApaga(rm.map(o => o.id));
    sesAvisoTxt('🌀 Concentração encerrada: ' + rm.map(o => o.dados.z.n).join(', ') + ' saiu do mapa.');
  }
  if (SES.souMestre)
    for (const t of MP.toks.values()) {
      const L = efsDe(t).filter(e => e.zn && !MO.m.has(e.zn) && Date.now() - (+e.ts || 0) > 4000);
      if (L.length)
        efTira(
          t.id,
          L.map(e => e.id)
        );
    }
}
/* terreno difícil: quantos quadrados extras o caminho custa */
function difExtra(t, x0, y0, x1, y1) {
  if (altDe(t) > 0) return 0;
  const Z =
    SES && cbOn('zon')
      ? zonas().filter(o => {
          const z = o.dados.z;
          if (!z.dif || andO(o) !== andDe(t) || (z.em && z.src === t.id)) return false;
          const s = z.src && MP.toks.get(z.src);
          return !(z.op && s && !opostos(s, t));
        })
      : [];
  if (!Z.length) return 0;
  const G = Z.map(o => areaGeo(o.dados)),
    n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / mpCel());
  let k = 0;
  for (let i = 1; i <= n; i++) if (G.some(g => geoTem(g, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n))) k++;
  return k;
}
/* corta o arraste quando o terreno difícil consome o movimento */
function difCorta(t, D, x, y) {
  const c = mpCel(),
    n = Math.round(Math.max(Math.abs(x - D.x0), Math.abs(y - D.y0)) / c),
    ca = movK(t),
    max = Math.round((D.r / c) * ca);
  for (let k = n; k > 0; k--) {
    const px = D.x0 + ((x - D.x0) * k) / n,
      py = D.y0 + ((y - D.y0) * k) / n;
    if (k * ca + difExtra(t, D.x0, D.y0, px, py) <= max) return k === n ? [x, y] : [px, py];
  }
  return n ? [D.x0, D.y0] : [x, y];
}
const zonaQd = { ent: 'ao entrar', ini: 'no começo do turno', fim: 'no fim do turno', passo: 'a cada 1,5 m andado' };
function zonaTxt(z) {
  const p = (z.tr || []).map(x =>
    [
      x.w.map(w => zonaQd[w]).join(' ou ') + ':',
      x.sv ? AN[x.sv] + ' CD ' + x.cd : '',
      x.dano ? x.dano.expr + (x.dano.tipo ? ' ' + x.dano.tipo : '') + (x.sv ? metadeTx(x.dano.metade) : '') : '',
      x.cond && x.cond.length ? x.cond.map(condNm).join(', ') : ''
    ]
      .filter(Boolean)
      .join(' ')
  );
  if (z.dif) p.push('terreno difícil' + (z.op ? ' para inimigos' : ''));
  if (z.rest != null) p.push('dura ' + (z.rest >= 10 ? Math.ceil(z.rest / 10) + ' min' : z.rest + ' rodada(s)'));
  if (z.conc) p.push('concentração');
  return p.join(' · ');
}
function zonaModalHTML(o) {
  const z = o.dados.z || {},
    x = (z.tr || [])[0] || { w: ['ent', 'ini'] };
  return (
    `<h3>🌀 Efeito da área</h3><div><label for="zn-n">Nome</label><input id="zn-n" maxlength="60" value="${esc(z.n || o.dados.n || '')}"` +
    ` placeholder="Ex.: Lava, gás venenoso">` +
    (`</div>
 <label style="margin-top:8px">Quando age</label><div class="chips" id="zn-w">${[
   ['ent', 'Ao entrar'],
   ['ini', 'Começo do turno'],
   ['fim', 'Fim do turno'],
   ['passo', 'A cada 1,5 m']
 ]
   .map(
     ([k, n]) => `<button type="button" class="chip${x.w.includes(k) ? ' on' : ''}" data-a="efxc" data-v="${k}" aria-pressed="${x.w.includes(k)}">${n}</button>`
   )
   .join('')}</div>
` +
      ` <div class="mini" style="margin-top:8px">`) +
    `<div><label for="zn-s">Salvaguarda</label><select id="zn-s"><option value="">Nenhuma (automático)</option>${A.map(a => `<option value="${a}"${x.sv === a ? ' selected' : ''}>${AN[a]}</option>`).join('')}</select>` +
    `</div><div><label for="zn-c">CD</label><input id="zn-c" type="number" min="1" max="40" inputmode="numeric" value="${esc(x.cd || 13)}">` +
    (`</div><div><label for="zn-r">Dura (rodadas)</label><input id="zn-r" type="number" min="1" max="600" inputmode="numeric" value="${esc(z.rest ?? '')}"` +
      ` placeholder="sem prazo">`) +
    (`</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="zn-d">Dano</label><input id="zn-d" value="${esc((x.dano || {}).expr || '')}"` +
      ` placeholder="Ex.: 2d6">`) +
    `</div><div><label for="zn-t">Tipo</label><select id="zn-t"><option value="">—</option>${DTIPOS.map(t => `<option${(x.dano || {}).tipo === t ? ' selected' : ''}>${t}</option>`).join('')}</select>` +
    (`</div></div>
 <label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0"><input type="checkbox" id="zn-m"${!x.dano || x.dano.metade ? ' checked' : ''} style="width:20px;min-height:20px">` +
      ` Metade do dano se passar</label>`) +
    (`<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0"><input type="checkbox" id="zn-f"${z.dif ? ' checked' : ''} style="width:20px;min-height:20px">` +
      ` Terreno difícil</label>
 <label style="margin-top:8px">Condições (enquanto estiver na área)</label>`) +
    `<div class="chips" id="zn-k">${condsDoSistema()
      .filter(c => !['morto', 'concentrando'].includes(c[0]))
      .map(
        c =>
          `<button type="button" class="chip${(x.cond || []).includes(c[0]) ? ' on' : ''}" data-a="efxc" data-v="${c[0]}">${c[1]} ${c[2].split(' (')[0]}</button>`
      )
      .join('')}</div>` +
    (`<p class="mute" id="zn-st" style="font-size:13px;margin:8px 0 0">Age só durante o combate, uma vez por turno em cada criatura.</p>
` +
      ` <div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">${o.dados.z ? `<button class="btn ghost" data-a="zonarm" data-v="${esc(o.id)}" style="color:var(--acc)">Tirar o efeito</button>` : '<span></span>'}<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="zonaok" data-v="${esc(o.id)}">Salvar</button>` +
    `</span></div>`
  );
}

/* ---- reações de defesa: oferecidas antes de o dano entrar ----
   q = dados do ataque {t:total, n:dado, ca, c:corpo a corpo, s:token atacante} */
const ELEM = ['acido', 'frio', 'fogo', 'eletrico', 'trovejante'];
function feitosDe(f) {
  const L = [];
  (f.classes || []).forEach(x => {
    const l = Math.min(30, +x.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(f, x, i).forEach(z => L.push({ n: z.n, t: String(z.t || ''), c: x.c, l, k: z.k }));
      } catch (e) {
        break;
      }
    }
  });
  (f.feats || []).forEach(z => {
    if (z && z.n && feVale(f, z)) L.push({ n: z.n, t: String(z.t || ''), c: /^[cs]:/.test(z.g || '') ? z.g.slice(2) : '', l: feNivel(f, z) });
  });
  return L;
}
const MAG_EN_ = new Proxy(
  {},
  {
    get(o, k) {
      if (!o.__) o.__ = Object.fromEntries(Object.entries(MAG_EN).map(([a, b]) => [b.toLowerCase(), a.toLowerCase()]));
      return o.__[k];
    }
  }
);
/* espaço mais barato para uma magia */
function magBarata(f, c, nome) {
  const i = (f.magias || []).findIndex(
    m =>
      (q => q === nome || MAG_EN_[q] === nome)(
        String(m.nome || '')
          .trim()
          .toLowerCase()
      ) && m.prep !== false
  );
  if (i < 0) return null;
  const sp = f.magias[i],
    nv = +sp.nv || 1;
  if (sp.usos && +sp.usos.max > (+sp.usos.u || 0)) return { i, modo: 'uso', lv: nv, tx: 'uso sem espaço' };
  if (ehSw(f)) return swPoderBarato(f, c, i, nv);
  for (let L = nv; L <= 9; L++) if ((c.slots[L - 1] || 0) - (+f.slots[L] || 0) > 0) return { i, modo: 'slot', lv: L, tx: 'espaço de ' + L + 'º' };
  if (c.pact && c.pact.lv >= nv && c.pact.q - (+f.pactUsed || 0) > 0) return { i, modo: 'pact', lv: c.pact.lv, tx: 'espaço de pacto' };
  return null;
}
function magGasta(f, m) {
  const sp = f.magias[m.i];
  if (m.modo === 'slot') f.slots[m.lv] = (+f.slots[m.lv] || 0) + 1;
  else if (m.modo === 'pact') f.pactUsed = (+f.pactUsed || 0) + 1;
  else if (m.modo === 'uso') sp.usos.u = (+sp.usos.u || 0) + 1;
  else if (m.modo === 'pontos') swGastaPontos(f, calc(f), sp, m.lv);
}
/* opções do jogador. fx(v) devolve o novo dano */
function reacFicha(f, c, t, v, tipo, q, de) {
  const O = [],
    ev = b => q && q.n !== 20 && q.t < (q.ca ?? c.ca) + b,
    tp = semAc(tipo || ''),
    ele = ELEM.some(e => tp.includes(e)),
    ca = q ? (q.ca ?? c.ca) : c.ca;
  const M = magBarata(f, c, 'escudo arcano');
  if (M && (ev(5) || /mísseis mágicos/i.test(de || '')))
    O.push({
      n: 'Escudo Arcano',
      d: q ? `CA ${ca + 5} contra ${q.t}: o ataque erra · gasta ${M.tx}` : 'anula os mísseis · gasta ' + M.tx,
      fx: () => 0,
      mag: M,
      cast: 1,
      ...(/mísseis mágicos/i.test(de || '') ? {} : { ac: 1 })
    });
  const F_ = feitosDe(f),
    R_ = allRes(f, c),
    vis = new Set(),
    add = (x, d, fx, ac) => {
      if (vis.has(x.n)) return;
      const fe = feDe(f, x.k),
        r = R_.find(z => (fe.u ? z.id === fe.u.id : fe.rid !== undefined ? z.id === fe.rid : semAc(z.n) === semAc(x.n)) && +z.max > 0);
      if (r && r.max - (+(f.res || {})[r.id] || 0) < 1) return;
      vis.add(x.n);
      O.push({ n: x.n, d: d + (r ? ' · gasta 1 uso' : ''), fx, res: r && r.id, ...(ac ? { ac: 1 } : {}) });
    };
  F_.forEach(x => {
    const s = x.t;
    if (
      !/rea[çc][ãa]o/i.test(s) ||
      /aliado|acrobacia|crítico ou golpe|queda/i.test(s) ||
      /^(Canalizar Divindade|Espíritos do Além|Manobra de Proteção)$/i.test(x.n)
    )
      return;
    if (/^Defesa Superior do Caçador$/i.test(x.n) && f.sis === '2014' && !((f.esc || {}).cacador14 || []).includes('esquivasob')) return;
    let m;
    if (/^(Defletir Projéteis|Desviar Ataques)$/i.test(x.n)) {
      if (!q || (/Projéteis/i.test(x.n) && q.c !== false) || (x.l < 13 && !/concuss|perfur|cortan/.test(tp) && tp)) return;
      add(x, 'reduz 1d10' + sg(c.m.des + x.l), y => {
        const r = rollExpr('1d10' + sg(c.m.des + x.l));
        return { v: Math.max(0, y - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
      });
      return;
    }
    if (q && /metade/i.test(s) && /dano/i.test(s)) {
      add(x, 'metade do dano: ' + Math.floor(v / 2), y => Math.floor(y / 2));
      return;
    }
    if (/resistência/i.test(s) && /dano/i.test(s) && (!/elemental|ácido, elétrico/i.test(s) || ele) && (q || !/ataque/i.test(s))) {
      add(x, 'resistência: ' + Math.floor(v / 2), y => Math.floor(y / 2));
      return;
    }
    if ((m = s.match(/rea[çc][ãa]o:? \+(\d+) na CA/i)) && ev(+m[1])) {
      add(x, `CA ${ca + +m[1]} contra ${q.t}: o ataque erra`, () => 0, 1);
      return;
    }
    if ((/faz um ataque errar/i.test(s) || /^Eu Ilusório$/i.test(x.n)) && q) {
      add(x, 'o ataque erra', () => 0, 1);
    }
  });
  if (t) {
    const A_ = ajOpc(t, t, { v, tipo, q, de });
    A_.forEach(o => {
      if (!vis.has(o.n)) {
        vis.add(o.n);
        O.push(o);
      }
    });
  }
  if (
    temTal(f, ['duelista', 'duelista14']) &&
    q &&
    q.c !== false &&
    ev(c.pb) &&
    (f.armas || []).some(w => w.ativa !== false && (w.flag === 'f' || W_ACUI.includes(baseArma(w))))
  )
    O.push({ n: 'Duelista Defensivo', d: `CA ${ca + c.pb} contra ${q.t}: o ataque erra`, fx: () => 0, ac: 1 });
  {
    const g = R_.find(z => z.id === 'sup'),
      m = g && String(g.roll || '').match(/d(\d+)/),
      n_ = g ? g.max - (+(f.res || {}).sup || 0) : 0;
    if (q && q.c !== false && m && n_ > 0 && Object.values(f.esc || {}).some(L => Array.isArray(L) && L.includes('aparar'))) {
      const b = f.sis === '2014' ? c.m.des : Math.max(c.m.des, c.m.for);
      O.push({
        n: 'Aparar',
        d: 'reduz 1d' + m[1] + sg(b) + ' · gasta 1 dado de superioridade (' + n_ + ')',
        res: 'sup',
        fx: y => {
          const r = rollExpr('1d' + m[1] + sg(b));
          return { v: Math.max(0, y - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
        }
      });
    }
  }
  const E_ = ele && magBarata(f, c, 'absorver elementos');
  if (E_)
    O.push({
      n: 'Absorver Elementos',
      d: 'resistência a ' + tipo + ': ' + Math.floor(v / 2) + ' · gasta ' + E_.tx,
      fx: y => ({ v: Math.floor(y / 2), tx: `seu próximo acerto corpo a corpo causa +${E_.lv}d6 ${tipo}` }),
      mag: E_
    });
  const I_ = q && q.s && MP.toks.has(q.s) && magBarata(f, c, 'repreensão infernal');
  if (I_) O.push({ n: 'Repreensão Infernal', d: 'sofre o dano e revida contra ' + nomeVisto(MP.toks.get(q.s)), fx: y => y, depois: I_.i });
  return O.filter(o => reaModo(f, o.n) !== 'n');
}
/* opções de monstro, para o mestre */
function reacMon(t, v, q) {
  const m = mpInfo(t).mon,
    ca = q.ca ?? mpInfo(t).ca ?? 10,
    O = [];
  ((m && m.re) || []).forEach((x, i) => {
    const s = String(x.t || '');
    if (!monLivre(t, 're', i).ok) return;
    let k;
    if ((k = s.match(/soma (\d+) à CA/i)) && q.n !== 20 && q.t < ca + +k[1] && !(/corpo a corpo/i.test(s) && q.c === false))
      O.push({ n: x.n, d: `CA ${ca + +k[1]} contra ${q.t}: o ataque erra`, fx: () => 0, i, ac: 1 });
    else if (/escudo arcano/i.test(s) && q.n !== 20 && q.t < ca + 5)
      O.push({ n: 'Escudo Arcano', d: `CA ${ca + 5} contra ${q.t}: o ataque erra`, fx: () => ({ v: 0, tx: 'CA +5 até o próximo turno', ca: 5 }), i, ac: 1 });
    else if ((k = s.match(/reduz o dano[^.]*? em (\d+)/i))) O.push({ n: x.n, d: 'reduz ' + k[1], fx: y => Math.max(0, y - k[1]), i });
    else if (/metade/i.test(s) && /dano/i.test(s) && !/salvaguarda/i.test(s))
      O.push({ n: x.n, d: 'metade do dano: ' + Math.floor(v / 2), fx: y => Math.floor(y / 2), i });
  });
  return O;
}
const RQK = () => 'forja.rq.' + (SES ? SES.id : '');
function rqGrava() {
  try {
    if (MP.rq && MP.rq.length) localStorage.setItem(RQK(), JSON.stringify(MP.rq));
    else localStorage.removeItem(RQK());
  } catch (e) {}
}
function rqLe() {
  if (MP.rq) return MP.rq;
  try {
    MP.rq = JSON.parse(localStorage.getItem(RQK()) || '[]') || [];
  } catch (e) {
    MP.rq = [];
  }
  return MP.rq;
}
function reacOpc(it) {
  if (SES && sesCpr(SES)) return [];
  const t = MP.toks.get(it.tok);
  if (!t || !cbOn('rea') || !reaLivre(t)) return [];
  const so = L => (it.q && it.q.ac ? L.filter(o => !o.ac) : L);
  if (t.membro) {
    if (t.membro !== SBuser.id) return [];
    const f = minhaFicha();
    if (!f || (+f.pv.atual || 0) <= 0) return [];
    return so(reacFicha(f, calc(f), t, it.v, tipoTx(String(it.tipo).replace(/=\d+/g, '')), it.q, it.de));
  }
  return SES.souMestre && it.q ? so(reacMon(t, it.v, it.q)) : [];
}
/* segura o dano se houver reação útil */
function reacSegura(t, v, tipo, de, cr, q, u) {
  if (CB.semReac || !SES || !t || !(v > 0)) return false;
  const it = {
    id: uid(),
    tok: t.id,
    v,
    tipo: tipo || '',
    de: de || '',
    cr: cr || (q && q.vt > 0) ? 1 : 0,
    q: q || null,
    u: u || null,
    ref: CB.ref || null,
    s: CB.fonte || null,
    ts: Date.now()
  };
  let O;
  try {
    O = reacOpc(it);
  } catch (e) {
    O = [];
  }
  if (!O.length) return ajSegura(t, it);
  rqLe().push(it);
  rqGrava();
  setTimeout(reacMostra, 0);
  return true;
}
function reacAplica(it, v) {
  const t = MP.toks.get(it.tok) || { id: it.tok, membro: SBuser.id, dados: {} };
  const k0 = CB.fonte;
  CB.semReac = true;
  CB.ref = it.ref || null;
  CB.fonte = it.s || null;
  try {
    if (v > 0) {
      if (t.membro) danoNaFicha(t, v, it.tipo, it.de, false, it.cr, it.q);
      else danoNoToken(t, v, it.tipo, it.de, false, it.u, it.q);
    }
  } finally {
    CB.semReac = false;
    CB.ref = null;
    CB.fonte = k0;
  }
}
function reacTira(it) {
  MP.rq = rqLe().filter(x => x.id !== it.id);
  rqGrava();
}
function reacMostra() {
  if (!SES || !MP.toks || !MP.toks.size || !MO.last) return;
  const Q = rqLe();
  if (!Q.length) return;
  const it = Q[0],
    aberto = reaAberta(),
    meu = $('#rcm');
  if (meu && meu.dataset.id === it.id) {
    if (Date.now() - it.ts < 60000) return;
    reaFecha();
  } else if (aberto && !meu && Date.now() - it.ts < 60000) return;
  let O = [];
  try {
    O = reacOpc(it);
  } catch (e) {}
  if (!O.length || Date.now() - it.ts >= 60000) {
    reacTira(it);
    reacPassa(it, it.v);
    setTimeout(reacMostra, 300);
    return;
  }
  const t = MP.toks.get(it.tok),
    fR = t.membro ? minhaFicha() : null,
    aut = O.findIndex(o => reaModo(fR, o.n) === 's');
  if (aut >= 0) {
    reacResolve(aut);
    return;
  }
  if (navigator.vibrate)
    try {
      navigator.vibrate(60);
    } catch (e) {}
  reaCx(
    `<div id="rcm" data-id="${esc(it.id)}"><h3>⚡ Usar a reação?</h3><p style="margin:0 0 4px"><b>${esc(mpInfo(t).nome)}</b> vai sofrer <b>${it.v}</b>${it.tipo ? ' de dano ' + esc(tipoTx(it.tipo)) : ' de dano'}${it.de ? ' · ' + esc(it.de) : ''}${it.cr ? ' · <b style="color:var(--gold)">crítico</b>' : ''}.</p>${it.q ? `<p class="mute" style="margin:0 0 10px;font-size:13px">Ataque: ${it.q.t}${it.q.n === 20 ? ' (20 natural)' : ''}</p>` : ''}${reaBts(O, fR, k => `data-a="reacusa" data-v="${k}"`)}<button` +
      ` class="btn ghost reanao" data-a="reacusa" data-v="-1">Não usar, sofrer o dano</button>` +
      `<p class="mute" style="font-size:12px;margin:8px 0 0">Sem resposta em 1 minuto, o dano entra normalmente.</p>` +
      `</div>`
  );
}
/* gasta a reação, o espaço e o uso, e deixa o efeito da magia */
function reacPaga(t, o, r) {
  if (t.membro) {
    const f = minhaFicha();
    if (o.depois === undefined) {
      ecoSet(t, { re: 1 });
      CB.reac = true;
    }
    if (o.mag) {
      if (o.cast) {
        const c0 = cur;
        cur = f.id;
        CB.mag = null;
        try {
          doCast(o.mag.i, o.mag.modo, o.mag.lv);
        } finally {
          if (view !== 'sessao') cur = c0;
        }
      } else {
        magGasta(f, o.mag);
        save(f);
      }
    }
    if (o.res) {
      f.res = f.res || {};
      f.res[o.res] = (+f.res[o.res] || 0) + 1;
      save(f);
    }
    if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
  } else {
    ecoSet(t, { re: 1 });
    monMarca(t, 're', o.i);
    if (r.ca) condPede([t.id], [], 'Escudo Arcano', { src: t.id, ca: r.ca, n: 1, q: 'ini', anc: 'src' });
  }
}
function reacResolve(k) {
  const it = rqLe()[0];
  if ($('#rcm')) reaFecha();
  if (!it) return;
  const o = k >= 0 ? reacOpc(it)[k] : null,
    t = MP.toks.get(it.tok);
  reacTira(it);
  if (!o || !t) {
    reacPassa(it, it.v);
    setTimeout(reacMostra, 400);
    return;
  }
  let r = o.fx(it.v);
  if (typeof r !== 'object') r = { v: r, tx: '' };
  const nome = mpInfo(t).nome;
  reacPaga(t, o, r);
  reacPassa(r.cr0 ? semCrit(it) : it, r.v);
  const tx =
    o.depois !== undefined
      ? 'vai revidar'
      : (r.v <= 0 ? (o.cast || /erra$/.test(o.d) || /errou$/.test(r.tx) ? 'o ataque errou' : 'anulou o dano') : 'dano caiu de ' + it.v + ' para ' + r.v) +
        (r.tx ? ' · ' + r.tx : '');
  if (r.v <= 0) show({ label: nome + ' · ' + o.n, total: '⚡', det: esc(tx) });
  else sesAvisoTxt('⚡ ' + nome + ' · ' + o.n + ': ' + tx);
  if (!t.oculto) sesPublica({ label: nome + ' · ⚡ ' + o.n, total: r.v <= 0 ? '0' : r.v, det: esc(tx) });
  iniRender();
  if (o.depois !== undefined) {
    const f = minhaFicha();
    if (f && (+f.pv.atual || 0) > 0)
      setTimeout(() => {
        if (view === 'sessao') cur = f.id;
        if (!F() || F().id !== f.id) return;
        alvoSet([it.q.s]);
        castMenu(o.depois);
      }, 500);
  }
  setTimeout(reacMostra, 900);
}
