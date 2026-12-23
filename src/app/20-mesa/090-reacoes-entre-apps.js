/* ---- reações entre apps ----
   Um app pede (rpPede), os donos das criaturas respondem em segundos, só pelo canal ao vivo.
   Sem confirmação de recebimento em 3 s (jogador fora), segue sem ele. */
/* a caixa de reação fica por cima de qualquer janela, na ficha, no mapa e no chat, sem fechar o que está aberto */
const reaRoot = () => {
  let e = $('#reaRoot');
  if (!e) {
    e = document.createElement('div');
    e.id = 'reaRoot';
    document.body.appendChild(e);
  }
  return e;
};
let reaTit = null;
function reaCx(h) {
  reaRoot().innerHTML = `<div class="reacx" role="alertdialog" aria-modal="false" aria-label="Reação">${h}</div>`;
  if (document.hidden && reaTit === null) {
    reaTit = document.title;
    document.title = '⚡ Reação! · ' + reaTit;
  }
}
function reaFecha() {
  const e = $('#reaRoot');
  if (e) e.innerHTML = '';
  if (SES) svRender();
  if (reaTit !== null) {
    document.title = reaTit;
    reaTit = null;
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && reaTit !== null) {
    document.title = reaTit;
    reaTit = null;
  }
});
const reaAberta = () => !!($('#reaRoot') && $('#reaRoot').innerHTML);
/* o que a pessoa quer para cada reação: perguntar, usar sempre ('s') ou não oferecer ('n') */
const reaModo = (f, n) => ((f && f.reaM) || {})[String(n).replace(/ (no ataque|no dano|com espaço.*|sem espaço)$/, '')] || '';
const REA_PERG = /^(Retaliação|Contra-ataque|Sentinela|Ataque Reativo|Matador de Magos)$/;
const reaSel = (n, v) =>
  `<select data-ream="${esc(n)}" aria-label="Próximas vezes: ${esc(n)}">${[['', 'Perguntar'], ...(REA_PERG.test(n) ? [] : [['s', 'Usar sempre']]), ['n', 'Não oferecer']].map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.ream;
  if (!k) return;
  const f = $('#reaRoot') && $('#reaRoot').contains(e.target) ? minhaFicha() : F();
  if (!f) return;
  f.reaM = { ...(f.reaM || {}) };
  if (e.target.value) f.reaM[k] = e.target.value;
  else delete f.reaM[k];
  save(f);
});
const reaBts = (O, f, bt) =>
  `<div class="reaos">${O.map((o, i) => `<div class="reao"><button class="btn${i ? '' : ' pri'}" ${bt(i)}><span>⚡ ${esc(o.n)}</span><small>${esc(o.d)}</small>` + `</button>${f ? reaSel(o.n.replace(/ (no ataque|no dano)$/, ''), reaModo(f, o.n)) : ''}</div>`).join('')}</div>`;
/* escolha local, com prazo */
let reaEsc = null;
function reaEscolhe(tit, txt, O, f, seg = 45) {
  const a = O.findIndex(o => reaModo(f, o.n) === 's');
  if (a >= 0) return Promise.resolve(a);
  return new Promise(res => {
    const abre = () => {
      if (reaAberta()) {
        setTimeout(abre, 300);
        return;
      }
      const tm = setTimeout(() => fim(-1), seg * 1000),
        fim = k => {
          clearTimeout(tm);
          if (reaEsc === fim) reaEsc = null;
          reaFecha();
          res(k);
        };
      reaEsc = fim;
      reaCx(
        `<div id="rev"><h3>${tit}</h3><p class="reat">${txt}</p>${reaBts(O, f, i => `data-a="revai" data-v="${i}"`)}<button class="btn ghost` +
          ` reanao" data-a="revai" data-v="-1">Não usar</button>` +
          `</div>`
      );
    };
    abre();
  });
}
/* pode reagir: no combate ligado, se a reação do turno ainda não foi gasta */
// Chocado (SW5e) e Toque Chocante (efeito sr): sem reações
const reaLivre = t => !(ecoLig(t) && ecoDe(t).re) && !paraDe(t) && !condDe(t).includes('chocado') && !efsDe(t).some(e => e.sr);
const RPT = 25000,
  RP = { ped: new Map(), fila: [], tm: null };
const rpDono = t => t.membro || (SES && SES.mestre),
  rpAlc = t => rpDono(t) === SBuser.id || MP.rt;
const rpManda = (p, u) => {
  if (u === SBuser.id) setTimeout(() => rpOuve({ ...p, u, de: u }), 0);
  else mpSend('rp', { ...p, u, de: SBuser.id });
};
function rpLiga() {
  if (!RP.tm) RP.tm = setInterval(rpTick, 300);
}
function rpPede(tp, ds, L, esp) {
  return new Promise(res => {
    const id = 'rp' + uid(),
      S = { id, tp, esp, m: new Map(L.map(t => [t.id, 0])), ini: Date.now(), ate: Date.now() + RPT },
      us = [...new Set(L.map(rpDono))];
    S.fim = r => {
      if (!RP.ped.delete(id)) return;
      us.forEach(u => rpManda({ k: 'fim', id }, u));
      const w = $('#rpesp');
      if (w && w.dataset.id === id) closeModal();
      res(r);
    };
    RP.ped.set(id, S);
    L.forEach(t => rpManda({ k: 'q', id, tp, e: t.id, ds }, rpDono(t)));
    rpLiga();
    rpTick();
  });
}
function rpTick() {
  const ag = Date.now();
  for (const S of [...RP.ped.values()]) {
    if (!SES) {
      S.fim(null);
      continue;
    }
    if (ag - S.ini > 3000)
      S.m.forEach((v, k) => {
        if (!v) S.m.delete(k);
      });
    if (!S.m.size || ag > S.ate) S.fim(null);
  }
  RP.fila = RP.fila.filter(x => SES && ag < x.ate);
  const m = $('#rpm');
  if (m && !RP.fila.some(x => x.id + x.e === m.dataset.id)) reaFecha();
  rpMostra();
  const S = [...RP.ped.values()].reverse().find(x => x.esp);
  if (S && !$('#modalroot').innerHTML)
    modal(
      `<div id="rpesp" data-id="${S.id}"><h3>✦ ${esc(S.esp)}</h3><p>Alguém pode reagir. Aguarde alguns segundos.</p>${SES.souMestre ? `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="rpsegue" data-v="${S.id}">Seguir sem esperar</button></div>` : ''}</div>`
    );
  if (!RP.ped.size && !RP.fila.length) {
    clearInterval(RP.tm);
    RP.tm = null;
  }
}
function rpOuve(p) {
  if (!p || !SES || p.u !== SBuser.id) return;
  const S = RP.ped.get(p.id);
  if (p.k === 'q') {
    const t = MP.toks.get(p.e),
      x = { ...p, ate: Date.now() + RPT - 1500 };
    let O = [];
    try {
      if (t && rpDono(t) === SBuser.id) O = rpOpc(x);
    } catch (e) {}
    if (!O.length) {
      rpManda({ k: 'r', id: p.id, e: p.e, r: null }, p.de);
      return;
    }
    rpManda({ k: 'ok', id: p.id, e: p.e }, p.de);
    {
      const fR = t.membro ? minhaFicha() : null,
        a = p.tp === 'cm' ? -1 : O.findIndex(o => reaModo(fR, o.n) === 's');
      if (a >= 0) {
        RP.fila.push(x);
        rpUsa(a, x.id + x.e);
        return;
      }
    }
    RP.fila.push(x);
    if (navigator.vibrate)
      try {
        navigator.vibrate(60);
      } catch (e) {}
    rpLiga();
    rpMostra();
    return;
  }
  if (p.k === 'fim') {
    RP.fila = RP.fila.filter(x => x.id !== p.id);
    const m = $('#rpm');
    if (m && m.dataset.id.startsWith(p.id)) reaFecha();
    return;
  }
  if (p.k === 'er') {
    revErrou(MP.toks.get(p.e), MP.toks.get(p.a));
    return;
  }
  if (!S || !S.m.has(p.e)) return;
  if (p.k === 'ok') S.m.set(p.e, 1);
  else if (p.k === 'use') {
    S.m.set(p.e, 1);
    S.ate = Date.now() + 60000;
  } else if (p.k === 'r') {
    if (p.r) S.fim({ e: p.e, r: p.r });
    else {
      S.m.delete(p.e);
      if (!S.m.size) S.fim(null);
    }
  }
}
const rpOpc = x => {
  const E = MP.toks.get(x.e),
    d = x.ds || {};
  if (!E) return [];
  if (x.tp === 'cm') {
    const t = MP.toks.get(d.a);
    return t && cmPode(E, t, d.raiz) ? cmOpc(E) : [];
  }
  const t = MP.toks.get(d.t);
  if (!t) return [];
  if (x.tp === 'ac') return acOpc(E, t, d);
  if (x.tp === 'sv') return E.id === t.id ? (reaLivre(E) ? svAj(E, t, d) : []) : ajPode(E, t) ? svAj(E, t, d) : [];
  return ajPode(E, t) ? ajSo(ajOpc(E, t, d), d.q) : [];
};
function rpMostra() {
  const x = RP.fila[0];
  if (!x) return;
  const m = $('#rpm'),
    k = x.id + x.e,
    seg = Math.max(0, Math.ceil((x.ate - Date.now()) / 1000));
  if (m && m.dataset.id === k) {
    const s = $('#rpseg');
    if (s) s.textContent = seg;
    return;
  }
  if (reaAberta() && !m) return;
  let O = [];
  try {
    O = rpOpc(x);
  } catch (e) {}
  if (!O.length) {
    RP.fila.shift();
    rpManda({ k: 'r', id: x.id, e: x.e, r: null }, x.de);
    return;
  }
  const E = MP.toks.get(x.e),
    d = x.ds,
    cm = x.tp === 'cm';
  const fR = E.membro ? minhaFicha() : null,
    nA = d.s && MP.toks.has(d.s) ? nomeVisto(MP.toks.get(d.s)) : 'Um ataque',
    eu = d.t === E.id;
  reaCx(
    `<div id="rpm" data-id="${esc(k)}"><h3>${x.tp === 'ac' ? (eu ? '⚡ Usar a reação?' : '⚡ Impedir o ataque?') : x.tp === 'sv' ? '⚡ Ajudar na salvaguarda?' : cm ? '⚡ Interromper a magia?' : '🤝 Proteger ' + esc(nomeVisto(MP.toks.get(d.t))) + '?'}</h3>` +
      (`<p style="margin:0 0 10px">${cm ? `<b>${esc(nomeVisto(MP.toks.get(d.a)))}</b> está conjurando <b>${esc(d.n)}</b> (${+d.nv}º círculo).` : x.tp === 'ac' ? `<b>${esc(nA)}</b> acertou <b>${esc(mpInfo(MP.toks.get(d.t)).nome)}</b>${d.de ? ' com ' + esc(d.de) : ''}: <b>${+d.q.t}</b>${d.q.ca != null && (eu || mpPode(MP.toks.get(d.t))) ? ' contra CA <b>' + +d.q.ca + '</b>' : ''}${d.q.n === 20 ? ' · <b style="color:var(--gold)">20 natural</b>' : ''}.` + ` O dano ainda não foi rolado.` : x.tp === 'sv' ? `<b>${esc(mpInfo(MP.toks.get(d.t)).nome)}</b> falhou na salvaguarda de ${AN[d.at] || ''}${d.nome ? ' contra ' + esc(d.nome) : ''}: <b>${+d.tot}</b>` + ` contra CD <b>${+d.cd}</b>.` : `<b>${esc(nomeVisto(MP.toks.get(d.t)))}</b> vai sofrer <b>${+d.v}</b>${d.tipo ? ' de dano ' + esc(tipoTx(d.tipo)) : ' de dano'}${d.de ? ' · ' + esc(d.de) : ''}${d.cr ? ' · <b style="color:var(--gold)">crítico</b>' : ''}.`} <b>${esc(mpInfo(E).nome)}</b>` +
        ` gasta a reação.</p>${reaBts(O, cm ? null : fR, i => `data-a="rpusa" data-v="${i}" data-k="${esc(k)}"`)}<button class="btn ghost reanao"` +
        ` data-a="rpusa" data-v="-1" data-k="${esc(k)}">${eu ? 'Não usar' : 'Deixar passar'}</button>`) +
      `<p class="mute" style="font-size:12px;margin:8px 0 0">Sem resposta em <b id="rpseg">${seg}</b> s, segue normalmente.</p>` +
      `</div>`
  );
}
function rpUsa(i, k) {
  const x = RP.fila.find(z => z.id + z.e === k);
  RP.fila = RP.fila.filter(z => z !== x);
  if ($('#rpm')) reaFecha();
  if (!x) return;
  setTimeout(reacMostra, 500);
  let o = null;
  try {
    o = i >= 0 ? rpOpc(x)[i] : null;
  } catch (e) {}
  if (!o) {
    rpManda({ k: 'r', id: x.id, e: x.e, r: null }, x.de);
    return;
  }
  rpManda({ k: 'use', id: x.id, e: x.e }, x.de);
  (x.tp === 'cm' ? cmUsa : x.tp === 'sv' ? svAjUsa : x.tp === 'ac' && x.e === x.ds.t ? acUsa : ajUsa)(x, o, r =>
    rpManda({ k: 'r', id: x.id, e: x.e, r }, x.de)
  );
}
/* quem pode reagir agora */
const rpApto = (E, o) => {
  const i = mpInfo(E);
  return (
    cbOn('aju') && reaLivre(E) && !i.cond.includes('morto') && !condDe(E).includes('cego') && !(i.pv && i.pv[0] <= 0) && planoDe(E) === planoDe(o) && rpAlc(E)
  );
};

/* ---- Contramágica ---- */
const svCon = t => {
  const i = mpInfo(t),
    c = t.membro && mpFicha(t.membro).c;
  if (c) return c.sv.con + auraSvBonus(t).v;
  return i.mon ? monSv({ ...MON0(), ...i.mon, at: { ...MON0().at, ...(i.mon.at || {}) } }, 'con') : +((t.dados || {}).sv || {}).con || 0;
};
/* raiz = quem começou a conjurar: na regra 2024 já está gastando o espaço do turno */
function cmPode(E, t, raiz) {
  if (E.id === t.id || !opostos(E, t) || !rpApto(E, t) || tokMetros(E, t) > 18.01 || (condDe(t).includes('invisivel') && !veInv(E, t))) return false;
  return !(regraDe(E) !== '2014' && (E.id === raiz || (iniVezTok(E) && ecoDe(E).mgs)));
}
function cmOpc(E) {
  const K = E.membro ? mpFicha(E.membro) : {},
    f = K.f,
    c = K.c;
  if (f) {
    const M = magBarata(f, c, 'contramágica');
    if (!M) return [];
    const st = spStats(f, c, f.magias[M.i]),
      v14 = f.sis === '2014',
      b = { i: M.i, sis: v14 ? '2014' : '2024', dc: st.dc, md: st.md + (v14 && feitosDe(f).some(x => /^Abjuração Aprimorada$/i.test(x.n)) ? c.pb : 0) };
    if (!v14) return [{ ...b, modo: M.modo, lv: M.lv, n: 'Contramágica', d: 'salvaguarda de CON, CD ' + st.dc + ' · gasta ' + M.tx }];
    const O = [],
      tx = 'até o ';
    if (M.modo === 'uso') O.push({ ...b, modo: 'uso', lv: 3, n: 'Contramágica sem espaço', d: tx + '3º é automático' });
    c.slots.forEach((q, j) => {
      const L = j + 1;
      if (L >= 3 && q - (+f.slots[L] || 0) > 0)
        O.push({
          ...b,
          modo: 'slot',
          lv: L,
          n: 'Contramágica com espaço de ' + L + 'º',
          d: tx + L + 'º é automático; acima, teste ' + sg(b.md) + ' contra CD 10 + círculo'
        });
    });
    if (c.pact && c.pact.lv >= 3 && c.pact.q - (+f.pactUsed || 0) > 0)
      O.push({ ...b, modo: 'pact', lv: c.pact.lv, n: 'Contramágica com espaço de pacto', d: tx + c.pact.lv + 'º é automático' });
    return O;
  }
  const m = mpInfo(E).mon;
  if (!m) return [];
  const G = monMagias(m),
    sis = regraDe(E),
    cd = (G && G.cd) || 8 + ndPB(m.nd) + Math.max(...['int', 'sab', 'car'].map(a => monM({ ...MON0(), ...m, at: { ...MON0().at, ...(m.at || {}) } }, a))),
    b = { sis, dc: cd, md: cd - 8 - ndPB(m.nd), lv: 3, d: sis === '2014' ? 'até o 3º é automático' : 'salvaguarda de CON, CD ' + cd };
  const i = (m.re || []).findIndex((x, k) => /contram[áa]gica/i.test((x.n || '') + ' ' + (x.t || '')) && monLivre(E, 're', k).ok);
  if (i >= 0) return [{ ...b, n: 'Contramágica', re: i }];
  const x = G && G.L.find(z => /^contram[áa]gica$/i.test(z.n));
  return x && monMgLivre(E, x) ? [{ ...b, n: 'Contramágica', mg: x }] : [];
}
/* passa a magia pela Contramágica. go = conjura; perde(devolve) = foi interrompida */
async function cmGate(t, nome, nv, go, perde, prof, raiz) {
  prof = prof || 0;
  let L = [];
  try {
    if (SES && t && +nv > 0 && prof < 3 && cbOn('aju') && ecoLig(t)) L = [...MP.toks.values()].filter(E => cmPode(E, t, raiz || t.id) && cmOpc(E).length);
  } catch (e) {
    L = [];
  }
  if (!L.length) {
    go();
    return;
  }
  closeModal();
  const R = await rpPede('cm', { a: t.id, n: nome, nv: +nv, prof, raiz: raiz || t.id }, L, 'Conjurando ' + nome + '…');
  if (!SES) return;
  if (!R) {
    go();
    return;
  }
  const r = R.r,
    E = MP.toks.get(R.e),
    quem = E ? nomeVisto(E) : '?',
    nm = mpInfo(t).nome;
  let parou,
    tot = '✖',
    det;
  if (r.sis === '2014') {
    parou = !!r.ok;
    det = r.det;
    if (r.t != null) tot = r.t;
  } else {
    const V = vanTeste(t, 'sv', 'con'),
      D = ddRola(V.dd),
      m = vanM(V),
      a = rnd(20),
      b = m ? rnd(20) : a,
      n = m > 0 ? Math.max(a, b) : Math.min(a, b),
      md = svCon(t) + V.pen;
    tot = n + md + D.v;
    parou = !(tot >= +r.dc);
    det = `${nm}: salvaguarda de CON d20[${a}${m ? ',' + b : ''}] ${sg(md)}${D.txt ? ' ' + D.txt : ''} contra CD ${+r.dc}`;
  }
  const tx = (parou ? nome + ' foi interrompida' : nome + ' segue normalmente') + (parou && r.sis !== '2014' ? ' e o espaço de magia não foi gasto' : '');
  sesPublica({ label: quem + ' · ⚡ Contramágica contra ' + nome, total: tot, det: esc(det + ' · ' + tx) });
  if (!parou) {
    sesAvisoTxt('✦ ' + quem + ' tentou Contramágica: ' + tx + '.');
    go();
    return;
  }
  perde(r.sis !== '2014');
  show({ label: '⚡ Contramágica de ' + quem, total: tot, det: esc(det) + '<br><b>' + esc(tx) + '.</b>', mudo: 1 });
}
function rpGastaFicha(f, o, semSlot) {
  if (!(semSlot && (o.modo === 'slot' || o.modo === 'pact'))) magGasta(f, o);
  save(f);
  if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
}
function cmUsa(x, o, resp) {
  const E = MP.toks.get(x.e),
    f = E.membro ? minhaFicha() : null,
    nv = +x.ds.nv || 1;
  const gasta = dev => {
    ecoSet(E, { re: 1 });
    if (f) {
      CB.reac = true;
      rpGastaFicha(f, o, dev);
    } else if (o.re != null) monMarca(E, 're', o.re);
    else if (o.mg) monMgMarca(E, o.mg);
    iniRender();
  };
  cmGate(
    E,
    'Contramágica',
    o.lv,
    () => {
      gasta(false);
      const r = { n: mpInfo(E).nome, sis: o.sis, dc: o.dc };
      if (o.sis === '2014') {
        if (o.lv >= nv) {
          r.ok = 1;
          r.det = 'espaço de ' + o.lv + 'º contra magia de ' + nv + 'º: automático';
        } else {
          const n = rnd(20),
            t = n + o.md;
          r.t = t;
          r.ok = t >= 10 + nv ? 1 : 0;
          r.det = `teste de conjuração d20[${n}] ${sg(o.md)} contra CD ${10 + nv}`;
        }
      }
      resp(r);
    },
    dev => {
      gasta(dev);
      resp(null);
    },
    (+x.ds.prof || 0) + 1,
    x.ds.raiz
  );
}

/* ---- janela do acerto ----
   Regra: Escudo Arcano, Aparar e afins entram depois do acerto e antes do dano. O app de quem ataca pergunta ao dono do alvo
   (e a aliados por perto) e só então libera o dano, a condição e o revide. */
const ACW = new Map();
const acApto = t => cbOn('rea') && reaLivre(t) && rpAlc(t) && !(mpInfo(t).pv && mpInfo(t).pv[0] <= 0);
function acOpc(E, t, d) {
  if (!E || !t || !d.q) return [];
  if (E.id !== t.id) return ajPode(E, t) ? ajOpc(E, t, { v: 1, tipo: d.tipo, de: d.de, q: d.q }).filter(o => o.ac) : [];
  if (!acApto(t)) return [];
  if (t.membro) {
    const K = mpFicha(t.membro);
    return K.f ? reacFicha(K.f, K.c, t, 1, tipoTx(String(d.tipo || '')), d.q, '').filter(o => o.ac) : [];
  }
  return reacMon(t, 1, d.q).filter(o => o.ac);
}
function acQuem(src, ids, ATQ, ds) {
  const L = [];
  ids.forEach(id => {
    const t = MP.toks.get(id),
      q = ATQ[id];
    if (!t || !q) return;
    const d = { ...ds, t: id, q },
      E = [];
    try {
      if (acApto(t) && (semFicha(t) || acOpc(t, t, d).length)) E.push(t);
      for (const e of MP.toks.values()) if (e.id !== id && ajPode(e, t) && (semFicha(e) ? tokMetros(e, t) <= 18.01 : acOpc(e, t, d).length)) E.push(e);
    } catch (e) {}
    if (E.length) L.push({ t, d, E });
  });
  return L;
}
async function acUm(x) {
  let L = x.E,
    cr0 = 0;
  const q0 = x.d.q;
  for (let k = 0; k < 4 && L.length && SES; k++) {
    const A_ = await rpPede('ac', x.d, L);
    if (!A_) break;
    const r = A_.r;
    if (+r.v <= 0) return { er: 1, e: A_.e, r };
    if (r.cr0) {
      cr0 = 1;
      x.d = { ...x.d, q: { ...x.d.q, n: 19 } };
    }
    if (r.t != null) x.d = { ...x.d, q: { ...x.d.q, t: +r.t } };
    L = L.filter(E => E.id !== A_.e);
  }
  q0.ac = 1;
  return { cr0 };
}
function acAbre(id, L, lab, fim) {
  const W = { ini: Date.now(), p: null, lab };
  ACW.set(id, W);
  iniRender();
  {
    const d = $('#toast.show .d');
    if (d) d.insertAdjacentHTML('beforeend', '<div id="acEsp" style="margin-top:6px">⏳ <b>Esperando a reação do alvo…</b></div>');
  }
  Promise.all(L.map(x => acUm(x).catch(() => ({})))).then(Rs => {
    ACW.delete(id);
    {
      const d = $('#acEsp');
      if (d) d.remove();
    }
    const er = [],
      cr0 = [];
    L.forEach((x, i) => {
      if (Rs[i].er) er.push({ id: x.t.id, ...Rs[i] });
      else if (Rs[i].cr0) cr0.push(x.t.id);
    });
    if (!SES) return;
    const Ps = [...new Set([W.p, CB.pend, pendingDmg])].filter(p => p && p.espera === id);
    let vazio = false;
    Ps.forEach(p => {
      delete p.espera;
      const fora = er.map(x => x.id);
      if (cr0.length) {
        const cr = (p.misto || (p.crit ? p.alvos : [])).filter(z => !cr0.includes(z));
        p.crit = false;
        p.misto = null;
        if (cr.length) {
          if (cr.length === p.alvos.length) p.crit = true;
          else p.misto = cr;
        }
      }
      p.alvos = p.alvos.filter(z => !fora.includes(z));
      if (p.misto) {
        p.misto = p.misto.filter(z => !fora.includes(z));
        if (!p.misto.length) p.misto = null;
      }
      if (!p.alvos.length) {
        vazio = true;
        p.errou = true;
      }
    });
    if (vazio) {
      if (CB.pend && Ps.includes(CB.pend)) CB.pend = null;
      if (Ps.includes(pendingDmg)) pendingDmg = null;
    }
    if (er.length) {
      const tx = er.map(x => nomeVisto(MP.toks.get(x.id)) + ': ' + (x.r.n || 'reação') + (x.r.tx ? ' (' + x.r.tx + ')' : '')).join(' · ');
      if (vazio || !Ps.length) show({ label: lab, total: '⚡', det: '<b style="color:var(--acc)">O ATAQUE ERROU</b><br>' + esc(tx) });
      else sesAvisoTxt('⚡ Errou ' + tx);
    }
    fim(er.map(x => x.id));
    iniRender();
    if (W.p && W.p.alvos.length) {
      pendingDmg = W.p;
      act.dano();
    }
  });
}
/* o dono do alvo usou a própria reação */
function acUsa(x, o, resp) {
  const t = MP.toks.get(x.e);
  let r = o.fx(1);
  if (typeof r !== 'object') r = { v: r, tx: '' };
  reacPaga(t, o, r);
  const er = r.v <= 0,
    tx = r.tx || (er ? 'o ataque errou' : 'o ataque ainda acerta');
  if (!t.oculto)
    sesPublica({ label: mpInfo(t).nome + ' · ⚡ ' + o.n, total: er ? '0' : '⚡', det: esc(tx + (er && r.tx && !/err/.test(r.tx) ? ' · o ataque errou' : '')) });
  iniRender();
  resp({ v: r.v, tx, n: o.n, ...(r.cr0 ? { cr0: 1 } : {}) });
}

/* ---- revide: reações que são um ataque ---- */
const revide = (E, A_, mot) => oaRecebe({ id: 'rv' + uid(), e: E.id, a: A_.id, ts: Date.now(), mot });
function revErrou(E, A_) {
  try {
    if (!E || !A_ || !cbOn('rea') || !reaLivre(E) || E.membro !== SBuser.id) return;
    const f = minhaFicha();
    if (
      !f ||
      (+f.pv.atual || 0) <= 0 ||
      reaModo(f, 'Contra-ataque') === 'n' ||
      !Object.values(f.esc || {}).some(L => Array.isArray(L) && L.includes('riposte'))
    )
      return;
    const r = allRes(f, calc(f)).find(z => z.id === 'sup');
    if (!r || r.max - (+(f.res || {}).sup || 0) < 1) return;
    revide(E, A_, {
      n: 'Contra-ataque',
      tx: 'errou um ataque corpo a corpo contra',
      res: 'sup',
      dado: r.roll,
      d: 'Gasta a reação e 1 dado de superioridade, somado ao dano.'
    });
  } catch (e) {}
}
function revFerido(t, q, val) {
  try {
    if (!(val > 0) || !q || !q.s || q.c === false || !cbOn('rea') || !reaLivre(t)) return;
    const A_ = MP.toks.get(q.s),
      f = minhaFicha();
    if (
      !A_ ||
      !f ||
      (+f.pv.atual || 0) <= 0 ||
      tokMetros(t, A_) > 1.51 ||
      reaModo(f, 'Retaliação') === 'n' ||
      !feitosDe(f).some(x => /^Retaliação$/i.test(x.n))
    )
      return;
    revide(t, A_, { n: 'Retaliação', tx: 'feriu de perto', d: 'Gasta a reação para um ataque corpo a corpo.' });
  } catch (e) {}
}

/* ---- reações que protegem um aliado ---- */
const usaEsc = f => (f.defesa ? defUso(f).some(x => x.id === f.defEsc) : !!f.escudo);
const ajPode = (E, t) => E.id !== t.id && !!E.membro && ladoDe(E) === ladoDe(t) && rpApto(E, t);
/* E protege t (ou a si mesmo). it = {v,tipo,de,cr,q} · fx devolve {v,tx} */
function ajOpc(E, t, it) {
  const K = E.membro ? mpFicha(E.membro) : {},
    f = K.f,
    c = K.c;
  if (!f || !c || !(it.v > 0)) return [];
  const eu = E.id === t.id,
    d = eu ? 0 : tokMetros(E, t),
    q = it.q,
    ca = q && q.ca != null ? +q.ca : null,
    S = q && q.s && MP.toks.get(q.s),
    O = [],
    R_ = allRes(f, c),
    vis = new Set(),
    lv = c.lvl;
  const res = rx => {
    const r = R_.find(z => rx.test(z.n) && +z.max > 0);
    return r ? { id: r.id, r, sobra: r.max - (+(f.res || {})[r.id] || 0) } : null;
  };
  const poe = (n, m, dd, fx, o = {}) => {
    if (d > m + 0.01 || vis.has(n)) return;
    vis.add(n);
    let g = null;
    if (o.rx) {
      g = res(o.rx);
      if (g && g.sobra < 1) return;
      if (!g && o.rx1) return;
    }
    O.push({
      n,
      d: dd + (g ? ' · gasta 1 uso (' + g.sobra + ')' : ''),
      fx,
      res: g && g.id,
      ...(/o atacante rola de novo/.test(dd) ? { ac: 1 } : {}),
      ...(o.x || {})
    });
  };
  const red = ex => v => {
    const r = rollExpr(ex);
    return { v: Math.max(0, v - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
  };
  const semCr = v => (q && q.vt > 0 && q.vn != null ? Math.min(v, Math.floor((v * q.vn) / q.vt)) : v);
  /* o atacante rola de novo. Com vantagem, a desvantagem anula e vale o primeiro dado */
  const dis =
    (pior = true) =>
    v => {
      const n = pior && q.m === 1 ? +q.a || rnd(20) : pior ? Math.min(q.n, rnd(20)) : rnd(20),
        tot = q.t - q.n + n,
        er = n === 1 || (n !== 20 && tot < ca);
      return er
        ? { v: 0, tx: 'novo dado ' + n + ' (total ' + tot + '): o ataque errou' }
        : {
            v,
            tx: 'novo dado ' + n + ' (total ' + tot + '): ainda acerta' + (q.n === 20 && n < 20 ? '; não é mais crítico' : ''),
            ...(q.n === 20 && n < 20 ? { v: semCr(v), cr0: 1 } : {})
          };
    };
  const atq = q && ca != null,
    podeD = atq && q.m !== -1,
    D_ = 'o atacante rola de novo e vale o menor',
    L = feitosDe(f),
    tl = (k, n, tx) => {
      if (temTal(f, k) && !L.some(x => new RegExp('(^|[:·] ?)' + n + '$', 'i').test(x.n))) L.push({ n, t: tx, l: lv });
    };
  tl(['intercepta'], 'Interceptação', '');
  tl(['protecao'], 'Proteção', 'escudo');
  L.forEach(x => {
    const n = String(x.n || ''),
      l = +x.l || 1;
    if (!eu && /(^|[:·] ?)Interceptação$/i.test(n) && q && (usaEsc(f) || (f.armas || []).some(w => w.ativa !== false)))
      poe('Interceptação', 1.5, 'reduz 1d10' + sg(c.pb), red('1d10' + sg(c.pb)));
    else if (!eu && /(^|[:·] ?)Proteção$/i.test(n) && /escudo/i.test(x.t) && podeD && usaEsc(f))
      poe('Proteção', 1.5, D_, dis(), { x: { prot: f.sis !== '2014' } });
    else if (!eu && /^Escudo Espiritual$/i.test(n) && (f.dmgX || {}).furia) {
      const e = (l >= 14 ? 4 : l >= 10 ? 3 : 2) + 'd6';
      poe(n, 9, 'reduz ' + e, red(e));
    } else if (/^Palavras (Cortantes|de Interrupção)$/i.test(n) && S && opostos(S, E) && tokMetros(E, S) <= 18.01) {
      const g = res(/^Inspiração de Bardo/i),
        m = g && String(g.r.roll || '').match(/1d(\d+)/);
      if (m && g.sobra > 0 && !vis.has(n)) {
        vis.add(n);
        const md = +m[1],
          tx = ' · gasta 1 Inspiração (' + g.sobra + ')';
        if (atq && q.n !== 20 && q.t - md < ca)
          O.push({
            n: n + ' no ataque',
            ac: 1,
            d: '−1d' + md + ' no total ' + q.t + ' contra CA ' + ca + tx,
            res: g.id,
            fx: v => {
              const k = rnd(md),
                tot = q.t - k;
              return tot < ca ? { v: 0, tx: '−' + k + ' (total ' + tot + '): o ataque errou' } : { v, tx: '−' + k + ' (total ' + tot + '): ainda acerta' };
            }
          });
        O.push({ n: n + ' no dano', d: '−1d' + md + ' no dano' + tx, res: g.id, fx: red('1d' + md) });
      }
    } else if (/^Espiral Protetora$/i.test(n)) {
      const e = (l >= 10 ? 2 : 1) + 'd8';
      poe(n, 18, 'reduz ' + e + ' · o tentáculo precisa estar a 3 m', red(e));
    } else if (/^Clarão Protetor$/i.test(n) && podeD) {
      // Clarão Protetor Aprimorado (clérigo da Luz de 2024, 6º): quem era o alvo ganha 2d6 + SAB PV temporários
      const aprimorado = f.sis !== '2014' && nvCl(f, 'clerigo') >= 6 && skDe(f, 'clerigo') === 'luz';
      const fx = aprimorado
        ? v => {
            const r = dis()(v),
              temp = rnd(6) + rnd(6) + c.m.sab;
            if (temp > 0) danoAplica(t.id, temp, 'temp', 'Clarão Protetor Aprimorado', true, true);
            return { ...r, tx: r.tx + ' · ' + mpInfo(t).nome + ' ganha ' + temp + ' PV temporários' };
          }
        : dis();
      poe(n, 9, D_ + (aprimorado ? ' · o alvo ganha 2d6 + SAB PV temporários' : ''), fx, { rx: /^Clarão Protetor/i });
    } else if (/^Labareda Protetora$/i.test(n) && podeD && (eu || l >= 6)) poe(n, 9, D_, dis(), { rx: /^Labareda Protetora/i });
    else if (eu && /^(Proteção Entrópica|Evasiva Sombria)$/i.test(n) && podeD) poe(n, 0, D_, dis(), { rx: new RegExp('^' + n, 'i') });
    else if (/^Sentinela na Porta da Morte$/i.test(n) && it.cr && q && q.vt > 0 && q.vn != null)
      poe(n, 9, 'o crítico vira acerto normal: ' + semCr(it.v) + ' de dano', v => ({ v: semCr(v), tx: 'o crítico virou acerto normal', cr0: 1 }), {
        rx: /^Sentinela na Porta/i
      });
    else if (/^Escudo Rúnico$/i.test(n) && !eu && atq) poe(n, 18, 'o atacante rola de novo e vale o novo', dis(false), { rx: /^Escudo Rúnico/i });
    else if (/^Manobra de Proteção$/i.test(n) && atq && q.n !== 20)
      poe(
        n,
        1.5,
        '+1d8 na CA; se ainda acertar, metade do dano',
        v => {
          const k = rnd(8);
          return q.t < ca + k ? { v: 0, tx: 'CA +' + k + ': o ataque errou' } : { v: Math.floor(v / 2), tx: 'CA +' + k + ': ainda acerta, com resistência' };
        },
        { rx: /^Manobra de Proteção/i }
      );
    else if (!eu && /^Proteção Projetada$/i.test(n) && d <= 9.01 && !vis.has(n)) {
      const g = res(/^Proteção Arcana/i);
      if (g && g.sobra > 0) {
        vis.add(n);
        const k = Math.min(g.sobra, it.v);
        O.push({ n, d: 'a Proteção Arcana absorve ' + k + ' (tem ' + g.sobra + ')', res: g.id, rq: k, fx: v => ({ v: v - k, tx: 'absorveu ' + k }) });
      }
    } else if (!eu && /^(Lealdade Divina|Aura do Guardião)$/i.test(n))
      poe(n, /Aura/i.test(n) ? (l >= 18 ? 9 : 3) : 1.5, 'você sofre os ' + it.v + ' no lugar', v => ({ v: 0, tx: 'recebeu o dano no lugar' }), {
        x: { toma: 1 }
      });
  });
  return O.filter(o => reaModo(f, o.n) !== 'n');
}
function ajUsa(x, o, resp) {
  const E = MP.toks.get(x.e),
    t = MP.toks.get(x.ds.t),
    f = minhaFicha(),
    v = +x.ds.v || 0,
    r = o.fx(v);
  if (!f) {
    resp(null);
    return;
  }
  ecoSet(E, { re: 1 });
  CB.reac = true;
  if (o.res) {
    f.res = f.res || {};
    f.res[o.res] = (+f.res[o.res] || 0) + (o.rq || 1);
  }
  save(f);
  if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
  resp({ v: r.v, tx: r.tx, n: o.n, ...(r.cr0 ? { cr0: 1 } : {}) });
  if (o.prot && t) condPede([t.id], [], 'Proteção de ' + mpInfo(E).nome, { src: E.id, ac: -1, n: 1, q: 'ini', anc: 'src' });
  if (o.toma) {
    CB.semReac = true;
    try {
      danoNaFicha(E, v, '', o.n);
    } finally {
      CB.semReac = false;
    }
  }
  const tx = r.tx + (r.v && r.v !== v ? ' · dano de ' + v + ' para ' + r.v : '');
  sesAvisoTxt('🤝 ' + o.n + ': ' + tx);
  sesPublica({ label: mpInfo(E).nome + ' · 🤝 ' + o.n + ' em ' + (t ? nomeVisto(t) : '?'), total: r.v, det: esc(tx) });
  iniRender();
}
/* dano esperando a resposta dos aliados: fica guardado para não se perder se a página fechar */
const AJK = () => 'forja.aj.' + (SES ? SES.id : ''),
  AJV = new Set();
const ajLe = () => {
    try {
      return JSON.parse(localStorage.getItem(AJK()) || '[]') || [];
    } catch (e) {
      return [];
    }
  },
  ajGrava = L => {
    try {
      L.length ? localStorage.setItem(AJK(), JSON.stringify(L)) : localStorage.removeItem(AJK());
    } catch (e) {}
  };
const semFicha = E => !!E.membro && !mpFicha(E.membro).f;
const ajSo = (L, q) => (q && q.ac ? L.filter(o => !o.ac) : L);
function ajSegura(t, it) {
  if (!SES || !cbOn('aju') || !(it.v > 0) || !MP.toks.has(t.id)) return false;
  let L = [],
    certo = false;
  try {
    L = [...MP.toks.values()].filter(E => ajPode(E, t) && (semFicha(E) ? tokMetros(E, t) <= 18.01 : ajSo(ajOpc(E, t, it), it.q).length && (certo = true)));
  } catch (e) {}
  if (!L.length) return false;
  AJV.add(it.id);
  ajGrava([...ajLe(), it]);
  if (certo) sesAvisoTxt('🤝 ' + mpInfo(t).nome + ' foi atingido: um aliado pode proteger.');
  rpPede('aj', { t: t.id, v: it.v, tipo: it.tipo, de: it.de, cr: it.cr, q: it.q }, L).then(R => ajFim(it, R));
  return true;
}
const semCrit = it => ({ ...it, cr: 0, q: it.q ? { ...it.q, vt: 0 } : null });
function ajFim(it, R) {
  AJV.delete(it.id);
  if (!SES) return;
  const L = ajLe();
  if (!L.some(x => x.id === it.id)) return;
  ajGrava(L.filter(x => x.id !== it.id));
  const v = R ? Math.max(0, Math.min(it.v, +R.r.v || 0)) : it.v;
  if (R) {
    const E = MP.toks.get(R.e);
    sesAvisoTxt('🤝 ' + (E ? mpInfo(E).nome : 'Aliado') + ' usou ' + String(R.r.n || '').slice(0, 60) + ': ' + String(R.r.tx || '').slice(0, 160));
  }
  reacAplica(R && R.r.cr0 ? semCrit(it) : it, v);
}
function ajSobra() {
  if (!SES || !MP.toks || !MP.toks.size || !MO.last) return;
  ajLe().forEach(it => {
    if (!AJV.has(it.id)) ajFim(it, null);
  });
}
const reacPassa = (it, v) => {
  const t = MP.toks.get(it.tok);
  if (v > 0 && t && ajSegura(t, { ...it, v })) return;
  reacAplica(it, v);
};

/* ---- magias dos monstros: lê o texto de Conjuração ---- */
const MMC = new Map();
function monMagias(m) {
  if (!m) return null;
  for (const g of ['ac', 'tr', 'bo', 're'])
    for (const x of m[g] || []) {
      if (!/conjura/i.test(x.n || '') || !/:/.test(x.t || '')) continue;
      const s = String(x.t).replace(/<[^>]+>/g, ' ');
      if (MMC.has(s)) return MMC.get(s);
      const cd = +(s.match(/CD[^\d.;:]{0,60}(\d+)/i) || [])[1] || 0,
        ak = +(s.match(/\+\s?(\d+)[^.;:)]{0,20}(?:acertar|ataque|atingir)/i) || [])[1] || (cd ? cd - 8 : 0),
        L = [];
      const re = /(à vontade|(\d+)\s*\/\s*dia(?:\s*cada)?|(\d)º\s*(?:nível|círculo)\s*(?:\((\d+) espaços?\))?)[^:—•\n]{0,30}:/gi,
        M = [...s.matchAll(re)];
      M.forEach((k, j) => {
        const tr = s.slice(k.index + k[0].length, j + 1 < M.length ? M[j + 1].index : undefined).split(/\n|•|\.\s+[A-ZÁÉÍÓÚ]/)[0];
        tr.replace(/\(([^)]*)\)/g, (_, q) => '(' + q.replace(/[,;]/g, '‚') + ')')
          .split(/,|;/)
          .forEach(z => {
            z = z
              .replace(/[—–-]\s*$/, '')
              .replace(/[.*_]/g, '')
              .trim();
            const ob = (z.match(/\(([^)]*)\)/) || [])[1] || '',
              n = z
                .replace(/\([^)]*\)/g, '')
                .trim()
                .replace(/^e /, '');
            if (!n || n.length > 50) return;
            const d = MG.porNome[n.toLowerCase()],
              nv = d ? +d.nv || 0 : +k[3] || 1;
            L.push({
              n,
              nv,
              lv: Math.max(nv, +(ob.match(/(?:nível|círculo) (\d)/i) || ob.match(/(\d)º/) || [])[1] || 0, +k[3] || 0),
              max: +k[2] || +k[4] || 0,
              k: k[3] && k[4] ? 's' + k[3] : n.toLowerCase(),
              ob: ob.replace(/‚/g, ',')
            });
          });
      });
      if (!L.length) continue;
      const R_ = { cd, ak, L };
      MMC.set(s, R_);
      return R_;
    }
  return null;
}
const monMgUso = (t, x) => +(muDe(t).dia || {})['mg.' + x.k] || 0,
  monMgLivre = (t, x) => !x.max || monMgUso(t, x) < x.max;
function monMgMarca(t, x) {
  if (x.max && mpPode(t)) return mpDadosSalva(t, { mu: { ...muDe(t), dia: { ...(muDe(t).dia || {}), ['mg.' + x.k]: monMgUso(t, x) + 1 } } });
}
function monMgHTML(h) {
  const t = tokDeMon(h.id);
  if (!t || !mpPode(t)) return '';
  const G = monMagias(h);
  if (!G || !G.L.length) return '';
  return `<div class="chips" style="margin:6px 0">${G.L.map((x, i) => `<button class="chip" data-a="moncast" data-id="${esc(t.id)}" data-v="${i}"${monMgLivre(t, x) ? '' : ' style="opacity:.5"'} title="${esc(x.ob)}">✦` + ` ${esc(x.n)}${x.lv > x.nv ? ' ' + x.lv + 'º' : ''}${x.max ? ' <small>' + (x.max - monMgUso(t, x)) + '/' + x.max + '</small>' : ''}</button>`).join('')}</div>`;
}
function monCast(tid, i, livre) {
  const t = MP.toks.get(tid),
    m = t && mpInfo(t).mon,
    G = monMagias(m),
    x = G && G.L[i];
  if (!x || !mpPode(t)) return;
  const de = () => monCast(tid, i, livre),
    d = MG.porNome[x.n.toLowerCase()];
  if (!cbPode(de)) return;
  if (!livre && !monMgLivre(t, x)) {
    CB.mon = () => monCast(tid, i, true);
    modal(
      `<h3>⏳ Indisponível</h3><p>Os usos de ${esc(x.n)} acabaram.</p><div class="row" style="justify-content:flex-end;gap:8px">` +
        `<button class="btn" data-a="fechamodal">Cancelar</button>${SES.souMestre ? '<button class="btn pri" data-a="monlib">🔓 Usar mesmo assim</button>' : ''}</div>`
    );
    return;
  }
  closeModal();
  const ar = d && areaAuto() && $('#mapa') && (SVN[d.kind] || (zonaDe(d, x) && cbOn('zon'))) ? areaSp({ sis: regraDe(t) }, d, { nome: x.n }) : null,
    ant = { eco: (t.dados || {}).eco, mu: (t.dados || {}).mu, cond: (t.dados || {}).cond };
  if (
    !ar &&
    d &&
    (d.kind === 'ATQ' || SVN[d.kind] || (d.kind === 'AUTO' && d.dado)) &&
    !atkConf(d.kind === 'ATQ' ? { ...alcMagia(d), mag: 1 } : null, t, de, { varios: d.kind !== 'ATQ' })
  )
    return;
  ecoPede(
    d ? ecoMagTp(d) : 'ac',
    g => {
      ecoGasta(g, t);
      if (!livre) monMgMarca(t, x);
      cmGate(
        t,
        x.n,
        x.lv,
        () => monMgVai(t, m, G, x, d, ar, ant),
        () => iniRender()
      );
    },
    { src: t }
  );
}
function monMgVai(t, m, G, x, d, ar, ant) {
  conjReage(t);
  const nome = mpInfo(t).nome,
    lab = x.n + (x.lv > x.nv ? ' (' + x.lv + 'º)' : ''),
    sp = { nome: x.n, nv: x.nv },
    st = { dc: G.cd || 8 + ndPB(m.nd), atk: G.ak, md: Math.max(0, (G.cd || 10) - 8 - ndPB(m.nd)) },
    vz = String(m.nd).includes('/') ? 1 : Math.max(1, +m.nd || 1);
  let dm = '',
    ef = null,
    M = null;
  const al = [...MP.alvos].filter(id => MP.toks.has(id)),
    D = d || {};
  if (D.conc) {
    const c = (t.dados || {}).cond || [];
    [...MP.toks.values()].forEach(k => {
      const L = efsDe(k).filter(e => e.conc && e.src === t.id);
      if (L.length)
        efTira(
          k.id,
          L.map(e => e.id)
        );
    });
    if (!c.includes('concentrando')) mpDadosSalva(t, { cond: [...c, 'concentrando'] });
  }
  if (d) {
    const r14 = regraDe(t) === '2014',
      f = { sis: r14 ? '2014' : '2024' };
    try {
      dm = dmgExpr(sp, d, { lvl: vz }, st, x.lv);
    } catch (e) {}
    if (/escolhid|aleat/i.test(D.tipo || '')) D.tipo_ = '';
    ef = efMagia(f, d, sp);
    if (efTemX(ef)) {
      M = efMolde(ef, d, sp, st, d.kind) || null;
      if (M) M.src = t.id;
    }
  }
  const cd = ef && efTemX(ef) ? ef.cond || [] : null,
    q = (ef && ef.quando) || 'falha',
    tipo = D.tipo_ !== undefined ? '' : D.tipo || '';
  if (D.kind === 'ATQ') {
    const nR = D.raios ? tier(vz) : /^raio ardente$/i.test(x.n) ? 3 + Math.max(0, x.lv - 2) : 1;
    if (nR > 1) sesAvisoTxt('✨ ' + x.n + ': são ' + nR + ' raios. Role os outros no mesmo botão com 🔓.');
    rollD20(nome + ' · Ataque mágico · ' + lab, st.atk, {
      ataque: true,
      cbOk: true,
      ecoOk: true,
      src: t.id,
      fxMag: true,
      tipo,
      crit: 20,
      cond: cd && q !== 'sempre' ? cd : null,
      ef: M,
      efn: x.n,
      alc: { ...alcMagia(d), mag: 1 },
      after: dm ? { label: 'Dano · ' + lab, expr: dm, tipo, fl: 'ms' } : null
    });
    return;
  }
  if (ar) {
    const zM = zonaMolde({ sis: regraDe(t) }, d, sp, st, D.kind, dm);
    if (zM) {
      zM.src = t.id;
      if (zM.rest != null) zM.anc = t.id;
      zM.tr.forEach(k => {
        if (k.ef) k.ef.src = t.id;
      });
    }
    const fal = cd && q === 'falha' && SVN[D.kind];
    if (
      aoeIniciar({
        ...ar,
        mg: 1,
        canto: regraDe(t) === '2014' && RX_CANTO.test(d.n || lab),
        tok: t.id,
        nome: lab,
        z: zM,
        sv: SVN[D.kind],
        cd: st.dc,
        cond: fal ? cd : null,
        ef: fal ? M : null,
        dano: dm ? { expr: dm, tipo, metade: metadeDe(x.nv, x.n), mg: 1 } : null,
        inst: /instant/i.test(D.dur || ''),
        estorna: () => mpDadosSalva(MP.toks.get(t.id) || t, ant)
      })
    )
      return;
  }
  if (SVN[D.kind] && al.length) {
    svPedir({
      mg: 1,
      src: t.id,
      at: SVN[D.kind],
      cd: st.dc,
      nome: lab,
      cond: cd && q === 'falha' ? cd : null,
      ef: cd && q === 'falha' ? M : null,
      dano: dm ? { expr: dm, tipo, metade: metadeDe(x.nv, x.n), mg: 1 } : null
    }).then(k => {
      if (k)
        show({ label: nome + ' · ' + lab, total: '🛡', det: 'Salvaguarda de ' + AN[SVN[D.kind]] + ' CD ' + st.dc + ' pedida a ' + al.length + ' alvo(s).' });
    });
    return;
  }
  if ((D.kind === 'CURA' || D.kind === 'AUTO') && dm && !MAG_EXTRA.has(x.n.toLowerCase())) {
    const cura = D.kind === 'CURA',
      A_ = al.length ? al : cura ? [t.id] : [];
    try {
      const r = rollExpr(dm);
      if (A_.length) MP.dnPend = { alvos: A_, v: r.total, ...(cura ? { cura: 1, tipo: '' } : { tipo: tipoFl(tipo, 'ms') }), de: x.n };
      show({ label: nome + ' · ' + lab + (cura ? ' · cura' : ''), total: r.total, det: r.det, aplica: A_.length > 0 });
    } catch (e) {}
    return;
  }
  if (cd && (al.length || ef.eu)) condPede(ef.eu ? [t.id] : al, cd, x.n, M);
  show({
    label: nome + ' conjurou',
    total: '✦',
    det: esc(lab) + (SVN[D.kind] ? ' · ' + AN[SVN[D.kind]] + ' CD ' + st.dc : '') + (x.ob ? ' · ' + esc(x.ob) : '')
  });
  sesPublica({ label: nome + ' conjurou ' + lab, total: '✦', det: SVN[D.kind] ? AN[SVN[D.kind]] + ' CD ' + st.dc : '' });
}

/* ---- áreas de efeito ---- */
const AREA_F = [
  ['circ', '◯ Esfera/círculo'],
  ['cone', '◺ Cone'],
  ['cubo', '□ Cubo'],
  ['linha', '━ Linha']
];
const AREA_COR = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
function areaGeo(d) {
  d = areaPos(d);
  const c = mpCel(),
    g = mpG(),
    a = d.a,
    b = d.b,
    dx = b.x - a.x,
    dy = b.y - a.y,
    raw = Math.hypot(dx, dy),
    L = Math.max(c, Math.round(raw / c) * c),
    ux = raw ? dx / raw : 1,
    uy = raw ? dy / raw : 0,
    m = String(Math.round((L / c) * (+g.m || 1.5) * 10) / 10).replace('.', ',');
  if (d.f === 'circ') return { k: 'c', cx: a.x, cy: a.y, r: L, lab: 'raio ' + m + ' m', lx: a.x, ly: a.y - L };
  if (d.f === 'cone') {
    const ex = a.x + ux * L,
      ey = a.y + uy * L,
      px = (-uy * L) / 2,
      py = (ux * L) / 2;
    return {
      k: 'p',
      pts: [
        [a.x, a.y],
        [ex + px, ey + py],
        [ex - px, ey - py]
      ],
      lab: 'cone ' + m + ' m',
      lx: ex,
      ly: ey
    };
  }
  if (d.f === 'cubo') {
    const sx = dx < 0 ? -1 : 1,
      sy = dy < 0 ? -1 : 1;
    const S = Math.max(c, Math.round(Math.max(Math.abs(dx), Math.abs(dy)) / c) * c),
      ms = String(Math.round((S / c) * (+g.m || 1.5) * 10) / 10).replace('.', ',');
    return {
      k: 'p',
      pts: [
        [a.x, a.y],
        [a.x + sx * S, a.y],
        [a.x + sx * S, a.y + sy * S],
        [a.x, a.y + sy * S]
      ],
      lab: 'cubo ' + ms + ' m',
      lx: a.x + sx * S,
      ly: a.y + sy * S
    };
  }
  const W = +d.w || c,
    px = (-uy * W) / 2,
    py = (ux * W) / 2,
    ex = a.x + ux * L,
    ey = a.y + uy * L;
  return {
    k: 'p',
    pts: [
      [a.x + px, a.y + py],
      [ex + px, ey + py],
      [ex - px, ey - py],
      [a.x - px, a.y - py]
    ],
    lab: 'linha ' + m + ' m',
    lx: ex,
    ly: ey
  };
}
function geoTem(G, x, y) {
  if (G.k === 'c') return Math.hypot(x - G.cx, y - G.cy) <= G.r + 1;
  let d = false;
  const P = G.pts;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i],
      [xj, yj] = P[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) d = !d;
  }
  return d;
}
function mpObjsRender() {
  tpRender();
  const s = $('#mapaObjs');
  if (!s) return;
  const w = mpW(),
    h = mpH(),
    z = MP.vw.z || 1;
  s.setAttribute('width', w);
  s.setAttribute('height', h);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const D = [...MO.m.values()].filter(o => o.tipo === 'des' && noAnd(o) && o.dados && Array.isArray(o.dados.pts));
  if (MP.dd && !MP.dd.bor) D.push({ id: '_dprev', dados: desDe(MP.dd) });
  const desH = D.map(o => desSVG(o.dados, o.oculto)).join('');
  const L = [...MO.m.values()].filter(o => o.tipo === 'area' && noAnd(o) && o.dados && o.dados.a && o.dados.b);
  if (MP.ad) L.push({ id: '_prev', dados: { ...MP.ad, f: MP.areaF || 'circ', cor: MP.areaCor || AREA_COR[0] } });
  if (MP.aoe && MP.aoe.a) L.push({ id: '_aoe', dados: { a: MP.aoe.a, b: MP.aoe.b, f: MP.aoe.f, w: MP.aoe.W, cor: '#f97316' } });
  const na = new Set();
  s.innerHTML =
    desH +
    L.map(o => {
      const d = o.dados,
        G = areaGeo(d),
        cor = /^#[0-9a-f]{6}$/i.test(d.cor || '') ? d.cor : '#ef4444',
        sel = MP.selO === o.id;
      MP.toks.forEach(t => {
        if (andDe(t) === (MP.and || '') && geoTem(G, t.x, t.y)) na.add(t.id);
      });
      const st = `fill="${cor}" fill-opacity="${o.id === '_prev' ? 0.28 : 0.22}" stroke="${cor}" stroke-width="${(sel ? 4 : 2.5) / z}"${sel ? ` stroke-dasharray="${8 / z} ${5 / z}"` : ''}`;
      return (
        (G.k === 'c' ? `<circle cx="${G.cx}" cy="${G.cy}" r="${G.r}" ${st}/>` : `<polygon points="${G.pts.map(p => p.join(',')).join(' ')}" ${st}/>`) +
        (`<text x="${G.lx}" y="${G.ly - 6 / z}" font-size="${13 / z}" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="${3 / z}" paint-order="stroke"` +
          ` font-family="system-ui,sans-serif" font-weight="800">${d.z && d.z.n ? esc(d.z.n) + ' · ' : ''}${G.lab}</text>`)
      );
    }).join('');
  notasRender();
  const ch = [...na].join() !== [...(MP.naArea || [])].join();
  MP.naArea = na;
  if (ch) document.querySelectorAll('#mapaToks .tok').forEach(el => el.classList.toggle('naarea', na.has(el.dataset.tok)));
}
function mpAreaEm(w) {
  const L = [...MO.m.values()].filter(o => o.tipo === 'area' && noAnd(o) && o.dados && o.dados.a).reverse();
  const o = L.find(o => geoTem(areaGeo(o.dados), w.x, w.y));
  return o ? o.id : null;
}
