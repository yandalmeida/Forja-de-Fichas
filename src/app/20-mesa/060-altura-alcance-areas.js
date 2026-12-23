/* ---- altura: conta em alcance, áreas e oportunidade; subir ou descer gasta movimento ---- */
function altMuda(t, v, ok) {
  const a0 = altDe(t),
    d = Math.abs(v - a0) * movK(t);
  if (d < 0.01) return;
  if (ecoLig(t) && iniVezTok(t)) {
    const e = ecoDe(t),
      lim = movLim(t),
      ja = +e.mv || 0;
    if (limOn() && ja + d > lim + 0.05) {
      sesAvisoTxt('👣 Sem movimento: precisa de ' + mtTxt(d) + ' e restam ' + mtTxt(Math.max(0, lim - ja)) + '.');
      return;
    }
    const o = (t.dados || {}).alt;
    t.dados = { ...(t.dados || {}), alt: v };
    const L = oaQuem(t, t.x, t.y, t.x, t.y, a0);
    t.dados = { ...t.dados, alt: o };
    if (L.length && !ok && (!SES.souMestre || t.membro === SBuser.id)) {
      CB.alt = { t: t.id, v };
      modal(
        `<h3>⚡ Isso provoca ataque de oportunidade</h3><p>Você sai do alcance de <b>${L.map(E => esc(nomeVisto(E))).join(', ')}</b>.</p>` +
          `<div style="display:grid;gap:8px"><button class="btn pri" data-a="altok">Seguir mesmo assim</button><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    ecoSet(t, { mv: ja + d });
    mpFloat(t.id, '👣 ' + mtTxt(ja + d) + ' de ' + mtTxt(lim), '#7dd3fc');
    if (L.length) oaAvisa(t, L);
  }
  mpDadosSalva(t, { alt: v || undefined });
  mpToksRender();
}
/* área no espaço: esfera mede em linha reta, o resto pela altura */
function altFora(A_, t) {
  const z = altDe(t),
    a = +A_.alt || 0,
    dz = Math.abs(z - a),
    m = +A_.m || 0;
  if (!dz || !m) return false;
  if (A_.f === 'circ') {
    const d = Math.max(0, (Math.hypot(t.x - A_.a.x, t.y - A_.a.y) / mpCel() - (+t.tam || 1) / 2) * (+mpG().m || 1.5));
    return Math.hypot(d, dz) > m + 0.01;
  }
  return A_.f === 'cubo' ? z < a - 0.01 || z > a + m + 0.01 : dz > m + 0.01;
}
/* ---- escuridão e névoa: quem enxerga quem ---- */
const VIS_RX = /(?:percep[çc][ãa]o [àa]s cegas|vis[ãa]o verdadeira)\s*(\d+(?:[.,]\d+)?)/gi,
  NEV_RX = /^(escurid[ãa]o|nuvem de n[ée]voa|n[ée]voa|fome de hadar|escurid[ãa]o enlouquecedora)/i;
function visEsp(t) {
  const m = mpInfo(t).mon,
    v = vinvDe(t);
  let r = v && +v.r ? +v.r : 0;
  if (m) for (const x of String(m.sent || '').matchAll(VIS_RX)) r = Math.max(r, +x[1].replace(',', '.'));
  return r;
}
function iluminado(t) {
  const c = mpCel(),
    mp = c / (+mpG().m || 1.5),
    S = dinSegs(andDe(t)),
    ve = (x, y, r) => Math.hypot(t.x - x, t.y - y) <= r * mp + c * 0.1 && !S.some(s => cruza([x, y], [t.x, t.y], [s[0], s[1]], [s[2], s[3]]));
  return (
    luzes(andDe(t)).some(o => ve(+o.dados.x, +o.dados.y, (+o.dados.r || 6) + (+o.dados.r2 || 0))) ||
    [...MP.toks.values()].some(o => +(o.dados || {}).lz > 0 && andDe(o) === andDe(t) && (o.id === t.id || ve(o.x, o.y, +o.dados.lz)))
  );
}
/* '' = enxerga */
function semVer(a, b) {
  try {
    if (!SES || !cbOn('luz') || !a || !b || a.id === b.id) return '';
    const d = tokMetros(a, b);
    if (d <= visEsp(a)) return '';
    const diabo =
      mpInfo(a).f && (mpInfo(a).f.inv || []).some(x => /vis[ãa]o d[oe] diabo/i.test(((window.INV || {})[String(x).split('#')[0]] || {}).n || '')) && d <= 36.01;
    for (const o of MO.m.values()) {
      if (o.tipo !== 'area' || !o.dados || !o.dados.a || andO(o) !== andDe(b)) continue;
      const n = String((o.dados.z && o.dados.z.n) || o.dados.n || '');
      if (!NEV_RX.test(n) || (diabo && /^escurid[ãa]o$/i.test(n))) continue;
      const G = areaGeo(o.dados);
      if (geoTem(G, a.x, a.y) || geoTem(G, b.x, b.y)) return /^escurid/i.test(n) ? 'escuridão mágica' : 'névoa';
    }
    const c = dinCfg();
    if (c.on && (c.amb || 'escuro') === 'escuro' && !diabo && d > dinVe(a) + 0.01 && !iluminado(b)) return 'escuro';
  } catch (e) {}
  return '';
}
/* ---- agarrar, empurrar, ajudar e esconder ---- */
/* Ação Astuta e afins: usa a ação bônus se ela estiver livre */
function acRapida(t, v) {
  const f = mpInfo(t).f;
  if (!f || ehCpr(f) || ecoDe(t).bo) return 'ac';
  return nvCl(f, 'ladino') >= 2 || (v !== 'esc' && f.sis !== '2014' && nvCl(f, 'monge') >= 2) ? 'bo' : 'ac';
}
const monCh = t => {
  const m = mpInfo(t).mon;
  return m ? { ...MON0(), ...m, at: { ...MON0().at, ...(m.at || {}) } } : null;
};
const ctSk = (t, k) => {
  const i = mpInfo(t),
    h = monCh(t);
  return i.f ? calc(i.f).sk[k] || 0 : h ? monSk(h, k) : 0;
};
function ctCD(t) {
  const f = mpInfo(t).f,
    h = monCh(t);
  if (f) {
    const c = calc(f);
    return 8 + c.pb + Math.max(c.m.for, f.sis !== '2014' && nvCl(f, 'monge') ? c.m.des : -9);
  }
  return h ? 8 + ndPB(h.nd) + monM(h, 'for') : 10;
}
const ctAt = t => {
  const i = mpInfo(t),
    h = monCh(t),
    v = a => (i.f ? calc(i.f).sv[a] : h ? monSv(h, a) : +((t.dados || {}).sv || {})[a] || 0);
  return v('des') > v('for') ? 'des' : 'for';
};
const ctRola = (t, k) => {
  const V = vanTeste(t, 'chk', k === 'atle' ? 'for' : k === 'acro' || k === 'furt' ? 'des' : 'sab'),
    m = vanM(V),
    a = rnd(20),
    x = m ? rnd(20) : a,
    n = m > 0 ? Math.max(a, x) : Math.min(a, x),
    b = ctSk(t, k) + V.pen;
  return { t: n + b, tx: 'd20[' + n + '] ' + sg(b) + ' = ' + (n + b) };
};
const ctMelhor = t => (ctSk(t, 'acro') > ctSk(t, 'atle') ? 'acro' : 'atle');
const ctPerto = t =>
  [...MP.toks.values()].filter(
    x =>
      opostos(x, t) &&
      tokMetros(x, t) <= 1.51 &&
      planoDe(x) === planoDe(t) &&
      !condDe(x).includes('morto') &&
      !(mpInfo(x).pv && mpInfo(x).pv[0] <= 0) &&
      (SES.souMestre || (!x.oculto && tokVisto(x)))
  );
const ctPreso = t => [...MP.toks.values()].filter(x => efsDe(x).some(e => e.n === 'Agarrar' && e.src === t.id));
function ctHTML(t) {
  const L = ctPerto(t),
    P = ctPreso(t),
    g = x => (+x.tam || 1) > Math.max(1, +t.tam || 1) + 1,
    al = L.find(x => MP.alvos.has(x.id)) || L.find(x => !g(x));
  CB.ct = { t: t.id };
  return (
    `<h3>✊ Agarrar ou empurrar</h3>${P.length ? `<div class="cfgl" style="margin-bottom:10px">${P.map(x => `<button class="cfgi" data-a="ctlarga" data-v="${esc(x.id)}"><b>Soltar ${esc(nomeVisto(x))}</b><small>Você está agarrando. Soltar não gasta nada</small>` + `</button>`).join('')}</div>` : ''}${al ? `<p class="mute" style="font-size:14px;margin:0 0 10px">${regraDe(t) === '2014' ? 'Seu Atletismo contra o Atletismo ou a Acrobacia do alvo.' : 'O alvo faz salvaguarda de Força ou Destreza contra CD ' + ctCD(t) + '.'} Conta` + ` como um ataque.</p>` + `<label for="ct-a">Em quem</label><select id="ct-a">${L.map(x => `<option value="${esc(x.id)}"${g(x) ? ' disabled' : ''}${x.id === al.id ? ' selected' : ''}>${esc(nomeVisto(x))}${g(x) ? ' (grande demais)' : ''}</option>`).join('')}</select>` + `<div style="display:grid;gap:8px;margin-top:12px"><button class="btn pri" data-a="ctfaz" data-v="aga">Agarrar: o deslocamento dele vira 0</button>` + (`<button class="btn" data-a="ctfaz" data-v="der">Derrubar: ele fica caído</button><button class="btn" data-a="ctfaz" data-v="emp">Empurrar` + ` 1,5 m para longe</button>`) + `</div>` : `<p>${L.length ? 'Quem está ao seu lado é grande demais para isso.' : 'Nenhum inimigo ao seu lado.'}</p>`}<div` +
    ` class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* quem controla o alvo move o token um quadrado para longe, se não houver parede */
function empurra(t, sid, mt) {
  const s = MP.toks.get(sid);
  if (!t || !s) return;
  // metros negativos puxam para perto de quem causou (Chicote de Espinhos), sem passar por cima dele
  const puxa = +mt < 0,
    dx = t.x - s.x,
    dy = t.y - s.y,
    m = Math.max(Math.abs(dx), Math.abs(dy)) || 1,
    passos0 = Math.max(1, Math.round(Math.abs(+mt || 1.5) / (+mpG().m || 1.5))),
    passos = puxa ? Math.min(passos0, Math.round(m / mpCel()) - 1) : passos0,
    c = mpCel() * passos * (puxa ? -1 : 1);
  if (passos <= 0) return;
  const x = t.x + (Math.abs(dx) > m * 0.4 ? Math.sign(dx) * c : 0),
    y = t.y + (Math.abs(dy) > m * 0.4 ? Math.sign(dy) * c : 0);
  if (
    x < 0 ||
    y < 0 ||
    x > mpW() ||
    y > mpH() ||
    muros(andDe(t)).some(o => !(o.dados.porta && o.dados.aberta) && o.dados.pts.some((p, i) => i && cruza([t.x, t.y], [x, y], o.dados.pts[i - 1], p)))
  ) {
    sesAvisoTxt('🧱 ' + esc(mpInfo(t).nome) + ' não tem para onde ser empurrado.');
    return;
  }
  const x0 = t.x,
    y0 = t.y;
  t.x = x;
  t.y = y;
  movGrava(t);
  zonaAndou(t, x0, y0);
  sesAvisoTxt('✊ ' + esc(mpInfo(t).nome) + (puxa ? ' foi puxado ' : ' foi empurrado ') + mtTxt(Math.abs(+mt || 1.5)) + '.');
}
function ctResolve(t, a, v) {
  const N = { aga: 'Agarrar', der: 'Derrubar', emp: 'Empurrar' }[v],
    cd = ctCD(t),
    cond = v === 'aga' ? ['agarrado'] : v === 'der' ? ['caido'] : [],
    ef = v === 'aga' ? { src: t.id, livre: 1, esc: cd } : v === 'emp' ? { src: t.id, emp: 1 } : null;
  if (v !== 'emp' && imuneCond(a, cond[0])) {
    sesAvisoTxt('🛡 ' + esc(nomeVisto(a)) + ' é imune a ' + condNm(cond[0]) + '.');
    return;
  }
  if (regraDe(t) !== '2014') {
    svPedir({ at: ctAt(a), cd, nome: N, alvos: [a.id], cond, ef: ef || { src: t.id }, src: t.id });
    return;
  }
  const A_ = ctRola(t, 'atle'),
    k = ctMelhor(a),
    B_ = ctRola(a, k),
    ok = A_.t > B_.t,
    det =
      'Atletismo ' +
      A_.tx +
      '<br>' +
      esc(nomeVisto(a)) +
      ': ' +
      (k === 'acro' ? 'Acrobacia' : 'Atletismo') +
      ' ' +
      B_.tx +
      '<br><b>' +
      (ok ? 'Conseguiu' : 'Não conseguiu') +
      '</b>';
  show({ label: mpInfo(t).nome + ' · ' + N, total: A_.t, det });
  sesPublica({ label: mpInfo(t).nome + ' · ' + N, total: A_.t, det });
  if (ok) condPede([a.id], cond, N, ef);
}
function ctEscapa(t) {
  const e = efsDe(t).find(x => (x.cond || []).includes('agarrado')),
    s = e && MP.toks.get(e.src),
    k = ctMelhor(t),
    A_ = ctRola(t, k),
    v14 = regraDe(t) === '2014',
    B_ = v14 && s ? ctRola(s, 'atle') : null,
    cd = B_ ? B_.t : (e && e.esc) || (s ? ctCD(s) : 0),
    ok = cd ? (v14 && B_ ? A_.t > cd : A_.t >= cd) : null;
  if (ok) {
    if (e) efTira(t.id, [e.id]);
    else mpDadosSalva(t, { cond: ((t.dados || {}).cond || []).filter(x => x !== 'agarrado') });
  }
  const O = {
    label: mpInfo(t).nome + ' · Soltar-se',
    total: A_.t,
    det:
      (k === 'acro' ? 'Acrobacia ' : 'Atletismo ') +
      A_.tx +
      (cd
        ? (B_ ? ' contra ' + cd + ' de ' + esc(nomeVisto(s)) : ' contra CD ' + cd) + '<br><b>' + (ok ? 'Escapou' : 'Continua agarrado') + '</b>'
        : '<br>Compare com a CD de quem agarrou e tire a condição se passar.')
  };
  show(O);
  sesPublica(O);
}
function ajudaFaz(t, a) {
  ecoPede(
    'ac',
    g => {
      ecoGasta(g, t);
      condPede([a.id], [], 'Ajuda de ' + mpInfo(t).nome, { src: t.id, ac: 1, uma: 1, n: 1, q: 'ini', anc: 'src' });
      const O = { label: mpInfo(t).nome + ' · Ajudar', total: '🤝', det: 'O próximo ataque contra ' + esc(nomeVisto(a)) + ' tem vantagem.' };
      show(O);
      sesPublica(O);
      iniRender();
    },
    { src: t }
  );
}
function esconde(t) {
  const v14 = regraDe(t) === '2014',
    A_ = ctRola(t, 'furt'),
    L = [...MP.toks.values()].filter(x => opostos(x, t) && !incapDe(x) && tokDePe(x)),
    pas = x => {
      const f = mpInfo(x).f;
      return f ? +calc(f).pas || 10 : 10 + ctSk(x, 'perc');
    },
    cd = v14 ? Math.max(0, ...L.map(pas)) : 15,
    ok = v14 ? A_.t >= cd : A_.t >= 15;
  if (ok) efPoe(t, ['invisivel'], 'Escondido', { src: t.id, atk: 2, livre: 1 });
  const O = {
    label: mpInfo(t).nome + ' · Esconder',
    total: A_.t,
    det:
      'Furtividade ' +
      A_.tx +
      '<br><b>' +
      (ok ? 'Escondido' : 'Não conseguiu') +
      '</b>' +
      (ok ? ': acaba quando atacar, conjurar ou for encontrado.' : v14 ? ': alguém percebeu.' : ': precisava de 15.')
  };
  show(O);
  sesPublica({ ...O, det: ok ? 'Escondeu-se.' : 'Tentou se esconder.' });
}

/* ---- vantagem e desvantagem pelas condições ---- */
/* distância entre as bordas dos tokens; 1 = adjacentes */
const altDe = o => +(o.alt ?? (o.dados || {}).alt) || 0;
const tokQuad = (a, b) => {
  if (a.dados && b.dados && andDe(a) !== andDe(b)) return 9999;
  const h = Math.max(
      0,
      Math.round(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) / mpCel() - (Math.max(1, +a.tam || 1) + Math.max(1, +b.tam || 1)) / 2 + 1)
    ),
    A_ = altDe(a),
    B_ = altDe(b);
  if (A_ === B_) return h;
  return Math.max(h, Math.ceil(Math.abs(A_ - B_) / (+mpG().m || 1.5) - 0.01) - Math.max(1, +(A_ < B_ ? a : b).tam || 1) + 1);
};
const tokMetros = (a, b) => tokQuad(a, b) * (+mpG().m || 1.5);
const veInv = (a, b) => {
  const v = vinvDe(a);
  return !!v && (!+v.r || tokMetros(a, b) <= +v.r + 0.01);
};
/* regra opcional: você e um aliado em lados ou cantos opostos do mesmo inimigo */
function flanco(a, b) {
  const r = (mpCel() * Math.max(1, +b.tam || 1)) / 2,
    lado = O => {
      const dx = O.x - a.x,
        dy = O.y - a.y,
        f = (d, p, c) => (Math.abs(d) < 1e-6 ? (Math.abs(p - c) < r ? [-9e9, 9e9] : null) : [(c - r - p) / d, (c + r - p) / d].sort((x, y) => x - y)),
        X = f(dx, a.x, b.x),
        Y = f(dy, a.y, b.y);
      if (!X || !Y) return false;
      const en = Math.max(X[0], Y[0]),
        sa = Math.min(X[1], Y[1]),
        q = 0.06;
      if (en > sa + q) return false;
      return (X[0] >= en - q && X[1] <= sa + q) || (Y[0] >= en - q && Y[1] <= sa + q);
    };
  return [...MP.toks.values()].some(
    O =>
      O.id !== a.id &&
      O.id !== b.id &&
      ladoDe(O) === ladoDe(a) &&
      opostos(O, b) &&
      planoDe(O) === planoDe(b) &&
      !incapDe(O) &&
      tokDePe(O) &&
      !(mpInfo(O).pv && mpInfo(O).pv[0] <= 0) &&
      tokQuad(O, b) <= 1 &&
      lado(O)
  );
}
/* a ataca b (b pode faltar): {v:[motivos],d:[motivos],pen,crit} */
/* 1ª rodada do combate: true se t ainda não teve a vez (Assassinar) */
function rodada1() {
  const I = iniObj();
  return !!(I && I.dados && I.dados.on && (+I.dados.r || 1) === 1);
}
function naoAgiu(t) {
  if (!rodada1()) return false;
  const I = iniObj(),
    E_ = iniEnts(),
    iv = E_.findIndex(e => e.id === I.dados.vez),
    it = E_.findIndex(e => entTem(e, t));
  return it < 0 || iv < 0 || it > iv;
}
/* amedrontado só atrapalha o ataque enquanto vê quem causou o medo (sem parede no meio, mesmo andar, invisível só se enxerga o invisível);
   sem saber a origem do medo, continua valendo */
function veFonteDoMedo(t) {
  const efeito = efsDe(t).find(e => (e.cond || []).includes('amedrontado') && e.src && e.src !== t.id);
  const fonte = efeito && MP.toks.get(efeito.src);
  if (!fonte) return true;
  if (andDe(fonte) !== andDe(t)) return false;
  if (condDe(fonte).includes('invisivel') && !veInv(t, fonte)) return false;
  return !cruzaMuro(t.x, t.y, fonte.x, fonte.y, andDe(t));
}
/* Assassinar (2014): acerto contra quem está surpreso é crítico */
function criticoDoAssassino(f, alvo, surpreso = surpDe(alvo)) {
  return f.sis === '2014' && nvCl(f, 'ladino') >= 3 && /assassino$/.test(skDe(f, 'ladino')) && surpreso;
}
function vanAtk(a, b, pt, alc) {
  const o = { v: [], d: [], pen: 0, crit: false, dd: [], db: [], cob: 0, av: '' };
  if (!SES) return o;
  if (a)
    efsDe(a).forEach(e => {
      if (e.da) o.dd.push([e.da, e.n]);
    });
  if (b)
    efsDe(b).forEach(e => {
      if (e.dc) o.db.push([e.dc, e.n]);
    });
  vanAlc(o, a, b, alc, pt);
  if (!cbOn('van')) return o;
  if (a && b && cbLig('flq') && tokQuad(a, b) <= 1 && !(alc && alc.t === 'dist') && flanco(a, b)) o.v.push('Flanqueando');
  if (a) {
    const i = mpInfo(a),
      t = i.f && trOf(i.f);
    if (t && t.fre && i.pv && i.pv[0] > 0 && i.pv[0] * 2 <= i.pv[1]) o.v.push('Frenesi Sangrento');
    if (b && i.f && nvCl(i.f, 'ladino') >= 3 && /assassino$/.test(skDe(i.f, 'ladino'))) {
      if (naoAgiu(b)) o.v.push('Assassinar');
      // 2014: acerto contra quem está surpreso é crítico
      if (criticoDoAssassino(i.f, b)) o.crit = true;
    }
    // Agarrador (2024): vantagem contra quem você está agarrando
    if (b && i.f && i.f.sis !== '2014' && temTal(i.f, ['agarrador']) && efsDe(b).some(e => (e.cond || []).includes('agarrado') && e.src === a.id))
      o.v.push('Agarrador');
  }
  if (a) {
    const A_ = condDe(a),
      r14 = regraDe(a) === '2014';
    ['caido', 'cego', 'contido', 'envenenado'].forEach(k => {
      if (A_.includes(k)) o.d.push(condNm(k));
    });
    if (A_.includes('amedrontado') && veFonteDoMedo(a)) o.d.push(condNm('amedrontado'));
    if (!r14 && b && A_.includes('agarrado')) {
      const q = efsDe(a).find(e => (e.cond || []).includes('agarrado') && e.src);
      if (q && q.src !== b.id) o.d.push('Agarrado por outro');
    }
    const x = exaDe(a);
    if (x) {
      if (r14) {
        if (x >= 3) o.d.push('Exausto ' + x);
      } else o.pen -= 2 * x;
    }
    if (A_.includes('invisivel') && !(b && veInv(b, a))) o.v.push('Invisível');
    efsDe(a).forEach(e => {
      if (+e.aa > 0) o.v.push(e.n);
      if (+e.aa < 0 || (e.due && b && e.src && b.id !== e.src) || (e.dsrc && b && b.id === e.src)) o.d.push(e.n);
    });
    if (b && mpInfo(a).mon && /aberra|celest|elemental|fada|fe[ée]ric|corruptor|[íi]nfero|morto/i.test(mpInfo(a).mon.tipoM || ''))
      efsDe(b).forEach(e => {
        if (e.pz) o.d.push(e.n);
      });
    if (b && A_.length >= 0 && mpInfo(a).f && temTal(mpInfo(a).f, ['as_fascinio']) && condDe(b).includes('enfeiticado')) o.v.push('Fascínio Traiçoeiro');
  }
  if (b) {
    const B_ = condDe(b),
      n = k => 'alvo ' + condNm(k);
    ['atordoado', 'cego', 'contido', 'paralisado', 'petrificado', 'inconsciente'].forEach(k => {
      if (B_.includes(k)) o.v.push(n(k));
    });
    const perto = pt ? true : a ? tokMetros(a, b) <= 1.51 : null;
    if (B_.includes('caido') && perto !== null) perto ? o.v.push(n('caido')) : o.d.push(n('caido') + ' e longe');
    if (B_.includes('invisivel') && !(a && veInv(a, b))) o.d.push(n('invisivel'));
    if (a) {
      const s1 = semVer(a, b),
        s2 = semVer(b, a);
      if (s1) o.d.push('não enxerga o alvo (' + s1 + ')');
      if (s2) o.v.push('alvo não enxerga você (' + s2 + ')');
    }
    if (ecoK(b) && ecoDe(b).esq && !incapDe(b) && velDe(b).v > 0 && !(a && ((condDe(a).includes('invisivel') && !veInv(b, a)) || semVer(b, a))))
      o.d.push('alvo esquivando');
    efsDe(b).forEach(e => {
      if (+e.ac > 0) o.v.push(e.n);
      if (+e.ac < 0) o.d.push(e.n);
      if (e.vx && a && e.src === a.id) o.v.push(e.n);
    });
    if (perto && (B_.includes('paralisado') || B_.includes('inconsciente'))) o.crit = true;
  }
  return o;
}
/* salvaguardas e testes da criatura t */
function vanTeste(t, tipo, at) {
  const o = { v: [], d: [], pen: 0, falha: '', dd: [] };
  if (!SES || !t) return o;
  if (tipo === 'sv')
    efsDe(t).forEach(e => {
      if (e.ds) o.dd.push([e.ds, e.n]);
    });
  if (tipo === 'chk')
    efsDe(t).forEach(e => {
      if (e.dk) o.dd.push([e.dk, e.n]); // dado nos testes (Orientação)
    });
  if (!cbOn('van')) return o;
  const L = condDe(t),
    r14 = regraDe(t) === '2014',
    x = exaDe(t);
  if (x) {
    if (!r14) o.pen -= 2 * x;
    else if (tipo === 'sv' ? x >= 3 : x >= 1) o.d.push('Exausto ' + x);
  }
  if (tipo === 'sv') {
    if (at === 'for' || at === 'des') {
      const k = ['atordoado', 'paralisado', 'petrificado', 'inconsciente'].find(k => L.includes(k));
      if (k) o.falha = condNm(k);
    }
    if (at === 'des') {
      if (L.includes('contido')) o.d.push('Contido');
      if (ecoK(t) && ecoDe(t).esq && !incapDe(t) && velDe(t).v > 0) o.v.push('Esquivando');
    }
    efsDe(t).forEach(e => {
      if (+e.sm > 0 || e.tps === at || e.tp === at) o.v.push(e.n);
      if (+e.sm < 0 || e.tn === at) o.d.push(e.n);
    });
  } else {
    ['amedrontado', 'envenenado'].forEach(k => {
      if (L.includes(k)) o.d.push(condNm(k));
    });
    if (tipo === 'chk' && at)
      efsDe(t).forEach(e => {
        if (e.tp === at) o.v.push(e.n);
        if (e.tn === at) o.d.push(e.n);
      });
    if (tipo === 'ini' && !r14) {
      if (L.includes('invisivel')) o.v.push('Invisível');
      if (incapDe(t)) o.d.push(condNm(incapDe(t)));
    }
  }
  return o;
}
const vanM = (A_, adv, dis) => {
  const a = adv || A_.v.length > 0,
    d = dis || A_.d.length > 0;
  return a && d ? 0 : a ? 1 : d ? -1 : 0;
};
const vanTxt = A_ =>
  [
    A_.v.length ? '▲ ' + A_.v.map(esc).join(', ') : '',
    A_.d.length ? '▼ ' + A_.d.map(esc).join(', ') : '',
    A_.v.length && A_.d.length ? 'se anulam' : '',
    A_.pen ? 'exaustão ' + A_.pen : '',
    A_.cob ? '🧱 ' + (A_.cob === 5 ? 'três quartos de cobertura' : 'meia cobertura') + ' (+' + A_.cob + ' CA)' : '',
    A_.cobS ? '🧱 ' + (A_.cobS === 5 ? 'três quartos de cobertura' : 'meia cobertura') + ' (+' + A_.cobS + ')' : '',
    A_.av ? '<b style="color:#f59e0b">⚠ ' + esc(A_.av) + '</b>' : ''
  ]
    .filter(Boolean)
    .join(' · ');
/* junta os extras de um teste da ficha ou de um monstro com as condições do token */
function vanX(t, tipo, at, base) {
  const A_ = vanTeste(t, tipo, at);
  base = base || {};
  return {
    ...base,
    adv: !!base.adv || A_.v.length > 0,
    dis: !!base.dis || A_.d.length > 0,
    pen: A_.pen,
    dd: A_.dd,
    vtxt: vanTxt(A_) + (A_.falha ? (vanTxt(A_) ? ' · ' : '') + '<b style="color:var(--acc)">falha automática (' + esc(A_.falha) + ')</b>' : '')
  };
}

/* ---- efeitos com duração ---- */
/* efs: {id,n,cond[],rest,q:'ini'|'fim',anc:token,src:token,conc,mag,per:{q,e,tp,cura},rep:{at,cd,q,falha},aa,ac,sm,atk,uma,pre[]} */
const efNum = e =>
    !!(
      e &&
      (e.dw ||
        e.cm ||
        e.vv ||
        e.pz ||
        e.tp ||
        e.tps ||
        e.tn ||
        e.dm ||
        e.hx ||
        e.dsrc ||
        e.ic ||
        e.nt ||
        e.pp ||
        e.due ||
        e.san ||
        e.vp ||
        e.img ||
        e.ret ||
        e.da ||
        e.ds ||
        e.dk ||
        e.dc ||
        e.ca ||
        e.vel ||
        e.vel0 ||
        e.res ||
        e.imu ||
        e.vul ||
        e.vx ||
        e.emp ||
        e.sr ||
        e.scura ||
        e.bi)
    ),
  efTemX = e => !!(e && ((e.cond || []).length || e.rep || e.retN || e.ac || e.aa || e.per || efNum(e)));
const efVivo = e => !!((e.cond || []).length || e.per || e.rep || e.aa || e.ac || e.sm || e.livre || efNum(e));
function efResta(e) {
  const p = [];
  if (e.rest != null)
    p.push(
      e.rest >= 10
        ? Math.ceil(e.rest / 10) + ' min'
        : e.rest > 1
          ? e.rest + ' rodadas'
          : (e.q === 'fim' ? 'até o fim' : 'até o começo') +
            ' do turno de ' +
            (nomeVisto(MP.toks.get(e.anc)) === '?' ? 'quem causou' : nomeVisto(MP.toks.get(e.anc)))
    );
  if (e.zn) p.push('enquanto estiver na área');
  if (e.conc) p.push('concentração');
  if (e.rep) p.push('salvaguarda de ' + AN[e.rep.at] + ' encerra');
  return p.join(' · ') || 'até tirar';
}
function efDetalhe(e) {
  const p = [];
  if ((e.cond || []).length) p.push(e.cond.map(condNm).join(', '));
  if (e.per)
    p.push(
      e.per.tp === 'temp'
        ? e.per.e + ' PV temporários no começo do turno'
        : (e.per.cura ? 'cura ' : '') + e.per.e + (e.per.tp ? ' ' + e.per.tp : '') + ' no ' + (e.per.q === 'ini' ? 'começo' : 'fim') + ' do turno'
    );
  if (e.ca) p.push('CA ' + sg(+e.ca));
  if (e.dk) p.push(e.dk + ' nos testes');
  if (e.da || e.ds) p.push((e.da || e.ds) + ' em ' + [e.da && 'ataques', e.ds && 'salvaguardas'].filter(Boolean).join(' e '));
  if (e.dc) p.push('quem ataca: ' + e.dc);
  if (e.bi) p.push('Inspiração de Bardo: soma ' + e.bi + ' a uma rolagem de d20');
  if (e.vx) p.push('vantagem no próximo ataque de ' + nomeVisto(MP.toks.get(e.src)));
  if (e.vel) p.push('deslocamento ×' + String(e.vel).replace('.', ','));
  if (e.vel0) p.push('deslocamento 0');
  if (e.sr) p.push('sem reações');
  if (e.scura) p.push('não recupera PV');
  if (e.due) p.push('desvantagem para atacar outros' + (e.src ? ' que não ' + nomeVisto(MP.toks.get(e.src)) : ''));
  if (e.san) p.push('quem atacar faz SAB' + (e.san > 1 ? ' CD ' + e.san : ''));
  if (e.vp) p.push('deslocamento ' + sg(+e.vp) + ' m');
  if (e.img) p.push(e.img + (e.img > 1 ? ' duplicatas' : ' duplicata'));
  if (e.ret) p.push('quem acertar de perto sofre ' + e.ret + (e.rtp ? ' de ' + e.rtp : ''));
  ['res', 'imu', 'vul'].forEach(k => {
    if (e[k]) {
      const T = tiposDe(e[k]);
      p.push(DEF_N[k].toLowerCase() + ': ' + defTp({ t: T }));
    }
  });
  if (e.ac) p.push('ataques contra: ' + (e.ac > 0 ? 'vantagem' : 'desvantagem'));
  if (e.aa) p.push('ataques dele: ' + (e.aa > 0 ? 'vantagem' : 'desvantagem'));
  if (e.sm) p.push('salvaguardas: ' + (e.sm > 0 ? 'vantagem' : 'desvantagem'));
  if (e.dw) p.push('na primeira vez que cairia a 0 PV, fica com 1');
  if (e.cm) p.push(e.cm === 'arc' ? 'CA 13 + DES sem armadura' : 'CA mínima ' + e.cm);
  if (e.vv) p.push('voo ' + e.vv + ' m');
  if (e.pz) p.push('desvantagem para aberrações, celestiais, corruptores, elementais, fadas e mortos-vivos que o ataquem');
  if (e.tp) p.push('vantagem em testes e salvaguardas de ' + AN[e.tp]);
  if (e.tps) p.push('vantagem em salvaguardas de ' + AN[e.tps]);
  if (e.tn) p.push('desvantagem em testes e salvaguardas de ' + AN[e.tn]);
  if (e.dm) p.push('dano dele: ' + String(e.dm).replace('-', '−'));
  if (e.hx) p.push('+' + e.hx + ' necrótico quando ' + (e.src ? nomeVisto(MP.toks.get(e.src)) : 'quem amaldiçoou') + ' acerta');
  if (e.dsrc) p.push('desvantagem para atacar ' + (e.src ? nomeVisto(MP.toks.get(e.src)) : 'quem amaldiçoou'));
  if (e.ic) p.push('imune a ' + condNm(e.ic));
  if (e.nt) p.push(e.nt);
  return p.join(' · ');
}
/* monta o efeito para um alvo, a partir do molde M */
function efMonta(t, conds, de, M) {
  const e = { id: 'ef' + uid(), n: String(de || 'Efeito').slice(0, 60), cond: [...conds], src: M.src || null, ts: Date.now() };
  [
    'conc',
    'mag',
    'aa',
    'ac',
    'sm',
    'atk',
    'uma',
    'livre',
    'da',
    'ds',
    'dk',
    'dc',
    'ca',
    'vel',
    'vel0',
    'vp',
    'img',
    'ret',
    'rtp',
    'rtmp',
    'due',
    'san',
    'dw',
    'cm',
    'vv',
    'pz',
    'tp',
    'tps',
    'tn',
    'dm',
    'hx',
    'dsrc',
    'ic',
    'nt',
    'pp',
    'zn',
    'esc',
    'res',
    'imu',
    'vul',
    'vx',
    'sr',
    'scura',
    'bi'
  ].forEach(k => {
    if (M[k]) e[k] = M[k];
  });
  if (M.per) e.per = { ...M.per };
  if (M.rep) e.rep = { ...M.rep };
  if (M.n) {
    const anc = M.anc === 'src' && M.src && MP.toks.get(M.src) ? M.src : t.id,
      at = MP.toks.get(anc);
    e.anc = anc;
    e.q = M.q || 'ini';
    e.rest = M.n + (!M.ja && e.q === 'fim' && at && iniLigada() && iniVezTok(at) ? 1 : 0);
  }
  return e;
}
function efDanoMuda(p) {
  if (!SES || !cbOn('efx') || p.efdm || !p.atq || !p.alvos || !p.alvos.length) return;
  p.efdm = 1;
  const q = p.atq[p.alvos[0]],
    s = q && q.s && MP.toks.get(q.s);
  if (!s) return;
  const P = () => (p.partes && p.partes.length ? p.partes : (p.partes = partesDe(p.expr, p.tipo))),
    nm = [];
  efsDe(s).forEach(e => {
    if (!e.dm) return;
    const me = String(e.dm).startsWith('-');
    if (/^ms/.test(p.fl || '') && e.dm !== '-1d8') return;
    let x = String(e.dm);
    if (me) {
      const r = rollExpr(x.slice(1));
      x = '-' + r.total;
    }
    const L = P();
    L[0] = [L[0][0] + (me ? x : '+' + x.replace(/^\+/, '')), L[0][1]];
    nm.push(e.n + ' ' + x.replace('-', '−'));
  });
  const hx = efsDe(MP.toks.get(p.alvos[0])).find(e => e.hx && e.src === s.id);
  if (hx && p.alvos.every(id => efsDe(MP.toks.get(id)).some(e => e.hx && e.src === s.id))) {
    P().push([hx.hx, 'necrótico']);
    nm.push(hx.n + ' +' + hx.hx);
  }
  if (nm.length) p.label += ' · ' + nm.join(' · ');
}
/* palavras de poder: quem controla o alvo confere os PV e aplica o efeito certo */
function ppResolve(t, de, M) {
  const i = mpInfo(t),
    hp = i.pv ? i.pv[0] : null,
    r14 = M.pp.endsWith('14'),
    k = M.pp.replace('14', ''),
    B = { ...M };
  delete B.pp;
  const so = x => ({ src: M.src, ...x });
  if (hp == null) {
    sesAvisoTxt('🎭 ' + de + ': ' + esc(i.nome) + ' não tem PV marcados. Aplique à mão.');
    return null;
  }
  const mata = () => {
      sesAvisoTxt('💀 ' + de + ': ' + esc(i.nome) + ' tinha ' + hp + ' PV e morre.');
      danoDe(M.src, t.id, hp + (i.temp || 0) + (t.membro ? i.pv[1] : 0), '', de, false, true);
      return null;
    },
    nada = x => {
      sesAvisoTxt('🎭 ' + de + ': ' + esc(i.nome) + ' ' + x);
      return null;
    };
  if (k === 'atordoar') {
    if (hp <= 150) return { c: ['atordoado'], M: B };
    return r14 ? nada('tem PV demais. Sem efeito.') : { c: [], M: so({ vel0: 1, n: 1, q: 'ini', anc: 'src' }) };
  }
  if (k === 'matar') {
    if (hp <= 100) return mata();
    if (r14) return nada('tem PV demais. Sem efeito.');
    const r = rollExpr('12d12');
    sesAvisoTxt('🎭 ' + de + ': ' + esc(i.nome) + ' resiste à morte e sofre ' + r.total + ' psíquico.');
    danoDe(M.src, t.id, r.total, 'psíquico', de, false, true);
    return null;
  }
  if (k === 'divina') {
    if (hp <= 20) return mata();
    const q = hp <= 30 ? [['atordoado', 'cego', 'surdo'], 600] : hp <= 40 ? [['cego', 'surdo'], 100] : hp <= 50 ? [['surdo'], 10] : null;
    return q ? { c: q[0], M: so({ n: q[1], q: 'ini', anc: 'alvo' }) } : nada('tem mais de 50 PV. Só seres de outros planos são expulsos.');
  }
  return { c: [], M: B };
}
/* Proteção contra a Morte e afins: a primeira queda a 0 PV vira 1 */
const efSalva0 = t => (t && cbOn('efx') ? efsDe(t).find(e => e.dw) : null),
  efSalvou = (t, e) => {
    setTimeout(() => efTira(t.id, [e.id]), 0);
    sesAvisoTxt('🛡 ' + esc(e.n) + ': ' + esc(mpInfo(t).nome) + ' fica com 1 PV.');
  };
/* frases de características e traços como "Imune a enfeitiçado". Só valem as que não dependem de ativar algo; "em fúria" vale com a fúria ligada */
const CI_RX = {
  amedrontado: /amedrontad/,
  agarrado: /agarrad/,
  atordoado: /atordoad/,
  caido: /\bcaid/,
  cego: /\bceg[oa]|cegueira/,
  contido: /\bcontid|impedid/,
  enfeiticado: /enfeiticad/,
  envenenado: /envenenad|(?<!dano de )\bvenenos?\b/,
  exausto: /exaust/,
  incapacitado: /incapacitad/,
  paralisado: /paralisad/,
  petrificado: /petrificad/,
  surdo: /\bsurd/
};
function condImuTx(n, tx, fur) {
  const T = semAc(tx || ''),
    O = [];
  if (/forma selvagem|\bassume|se transforma|transformad|\bvira\b|invoca|\bao usar\b|\bescolha uma\b|petiscos/.test(T)) return O;
  T.split(/[.;]/).forEach(s => {
    const m = s.match(/\bimunes? (?:a|ao|aos|as) (.*)/) || s.match(/^(?:\s*em furia,?)?\s*(?:voce )?nao pode (?:ser|ficar) (.*)/);
    if (
      !m ||
      /aliados|\bquem\b|nao afeta|criatura|\balvo|inimig|ingerid[^,]*$|\bminutos?\b|\bacao\b|\breacao\b|\bfica\b|se tornam/.test(s) ||
      (/\bem furia\b/.test(s) && !fur)
    )
      return;
    for (const k in CI_RX) if (CI_RX[k].test(m[1])) O.push([k, n]);
  });
  return O;
}
const CIF = {};
function condImuFicha(f) {
  const fur = !!(f.dmgX || {}).furia,
    lv = nvF(f),
    k = (f.updatedAt || 0) + '|' + lv + '|' + f.especie + fur + (f.tl || []).length + (f.feats || []).length;
  if (CIF[f.id] && CIF[f.id].k === k) return CIF[f.id].v;
  const v = {},
    p = L =>
      L.forEach(([c, n]) => {
        if (!v[c]) v[c] = n;
      });
  try {
    ((trOf(f) || {}).tr || []).forEach(x => {
      if (!(x[2] > lv) && !feDe(f, 'e:' + f.especie + ':' + x[0]).off) p(condImuTx(x[0], x[1], fur));
    });
    feitosDe(f).forEach(x => p(condImuTx(x.n, x.t, fur)));
    (f.tl || []).forEach(x => {
      const d = TL.T[x.k] || {};
      p(condImuTx(d.n || x.n, d.r, fur));
    });
  } catch (e) {}
  CIF[f.id] = { k, v };
  return v;
}
const imuneCond = (t, k) => {
  const m = mpInfo(t).mon,
    f = mpInfo(t).f;
  return (
    !!auraImune(t, k) ||
    !!(f && condImuFicha(f)[k]) ||
    efsDe(t).some(e => e.ic === k) ||
    !!(m && m.imuC && semAc(m.imuC).includes(semAc(condNm(k)).slice(0, -1)))
  );
};
/* aplica num token que eu controlo */
function efPoe(t, conds, de, M) {
  if (M && M.seg) {
    segue(t, +M.seg[0] || 0, +M.seg[1] || 0);
    return [];
  }
  if (M && M.emp) {
    empurra(t, M.src, M.mt);
    return [];
  }
  if (M && M.pp) {
    const r = ppResolve(t, de, M);
    if (!r) return [];
    conds = r.c;
    M = r.M;
  }
  const d = t.dados || {},
    tem = d.cond || [],
    imu = conds.filter(k => imuneCond(t, k)),
    add = conds.filter(k => !imu.includes(k));
  if (imu.length)
    sesAvisoTxt('🛡 ' + mpInfo(t).nome + ' é imune a ' + imu.map(k => condNm(k) + (auraImune(t, k) ? ' (' + auraImune(t, k) + ')' : '')).join(', ') + '.');
  const pat = { cond: [...new Set([...tem, ...add])] };
  if (add.includes('exausto') && !d.exa) pat.exa = 1;
  if (M && cbOn('efx')) {
    const e = efMonta(t, add, de, M),
      util = e.rest != null || e.rep || e.per || e.conc || e.aa || e.ac || e.sm || e.livre || e.zn || efNum(e);
    if (util && efVivo(e)) {
      const L = efsDe(t).filter(x => !(x.n === e.n && x.src === e.src)),
        de_ = new Set(efsDe(t).flatMap(x => x.cond || []));
      e.pre = add.filter(k => tem.includes(k) && !de_.has(k));
      if (!e.pre.length) delete e.pre;
      pat.efs = [...L, e];
    }
  }
  if (add.length || pat.efs) mpDadosSalva(t, pat);
  return add;
}
/* tira efeitos por id, junto com as condições que só eles davam */
function efTiraPat(t, ids) {
  const L = efsDe(t),
    sai = L.filter(e => ids.includes(e.id)),
    fica = L.filter(e => !ids.includes(e.id));
  let c = [...((t.dados || {}).cond || [])];
  sai.forEach(e =>
    (e.cond || []).forEach(k => {
      if (!(e.pre || []).includes(k) && !fica.some(x => (x.cond || []).includes(k))) c = c.filter(z => z !== k);
    })
  );
  return { efs: fica.length ? fica : undefined, cond: c, ...(c.includes('exausto') ? {} : { exa: undefined }) };
}
function efTira(tid, ids) {
  const t = MP.toks.get(tid);
  if (!t) return;
  ids = [].concat(ids);
  if (!efsDe(t).some(e => ids.includes(e.id))) return;
  if (mpPode(t)) mpDadosSalva(t, efTiraPat(t, ids));
  else moSalva({ id: 'cn' + uid(), tipo: 'cnd', dados: { tok: tid, mb: t.membro || null, add: [], rm: ids, de: sesNick(), ts: Date.now() } });
}
/* o mestre adiantou o relógio (relmais): efeitos com duração em rodadas (10 por minuto) passam o tempo e os vencidos saem */
/* o que muda num token depois de `minutos`: { vencidos: ids, patch } (patch = null se nada muda) */
function efeitosDepoisDe(t, minutos) {
  const L = efsDe(t).filter(e => e.rest != null);
  if (!L.length) return { vencidos: [], patch: null };
  const vencidos = L.filter(e => +e.rest <= minutos * 10).map(e => e.id);
  const restantes = efsDe(t).map(e => (e.rest != null && !vencidos.includes(e.id) ? { ...e, rest: +e.rest - minutos * 10 } : e));
  return { vencidos, patch: vencidos.length ? efTiraPat({ ...t, dados: { ...t.dados, efs: restantes } }, vencidos) : { efs: restantes } };
}
function efeitosPassamTempo(minutos) {
  if (!SES || !(minutos > 0)) return 0;
  let tirados = 0;
  for (const t of MP.toks.values()) {
    const { vencidos, patch } = efeitosDepoisDe(t, minutos);
    if (!patch) continue;
    if (mpPode(t)) mpDadosSalva(t, patch);
    else if (vencidos.length) efTira(t.id, vencidos);
    tirados += vencidos.length;
  }
  if (tirados) sesAvisoTxt('⏳ O tempo passou: ' + tirados + ' efeito(s) acabaram.');
  return tirados;
}
/* Imagem Espelhada: 2024 rola 1d6 por duplicata (3+ desvia); 2014 rola 1d20 (6+, 8+ ou 11+ conforme sobram 3, 2 ou 1) e a duplicata tem CA 10 + DES */
function efDesvia(t, src, tot) {
  const e = efsDe(t).find(x => +x.img > 0);
  if (!e || (src && condDe(src).includes('cego'))) return '';
  const q = +e.img,
    r14 = regraDe(t) === '2014';
  let des,
    some = true,
    tx;
  if (r14) {
    const d = rnd(20),
      al = q >= 3 ? 6 : q === 2 ? 8 : 11;
    tx = '1d20[' + d + '], precisava de ' + al + '+';
    des = d >= al;
    if (des) {
      const f = mpInfo(t).f;
      some = tot >= 10 + (f ? calc(f).m.des : 2);
    }
  } else {
    const D = Array.from({ length: q }, () => rnd(6));
    tx = q + 'd6[' + D.join(',') + ']';
    des = D.some(x => x >= 3);
  }
  if (!des) return '';
  if (some)
    setTimeout(() => {
      const n = q - 1;
      if (n > 0 && mpPode(t)) mpDadosSalva(t, { efs: efsDe(t).map(x => (x.id === e.id ? { ...x, img: n } : x)) });
      else if (n <= 0) efTira(t.id, [e.id]);
      else moSalva({ id: 'cn' + uid(), tipo: 'cnd', dados: { tok: t.id, mb: t.membro || null, add: [], img: [e.id, n], de: sesNick(), ts: Date.now() } });
    }, 0);
  return '<b style="color:#a78bfa">acertou uma duplicata</b> <small>(' + tx + (some ? ', some' : ', resiste') + ')</small>';
}
/* Armadura de Agathys, Escudo de Fogo: quem acerta corpo a corpo sofre o dano de volta */
function efRevida(t, src, perto) {
  if (!src || !perto || src.id === t.id || !cbOn('efx')) return;
  efsDe(t)
    .filter(e => e.ret)
    .forEach((e, i) => {
      if (e.rtmp) {
        const i_ = mpInfo(t),
          tp = i_.f ? +(i_.f.pv || {}).temp || 0 : +(t.dados || {}).tmp || 0;
        if (i_.f && !tp) return;
      }
      setTimeout(
        () => {
          try {
            const r = rollExpr(String(e.ret));
            sesAvisoTxt(
              '🔥 ' +
                esc(e.n) +
                ': ' +
                esc(nomeVisto(src)) +
                ' sofre ' +
                r.total +
                (e.rtp ? ' de ' + esc(e.rtp) : '') +
                ' por acertar ' +
                esc(nomeVisto(t)) +
                '.'
            );
            danoAplica(src.id, r.total, e.rtp || '', e.n, false, true);
          } catch (x) {}
        },
        500 + i * 200
      );
    });
}
/* quem atacou perde Invisibilidade etc.; alvo perde “próximo ataque” */
function efAtacou(a, alvos, mag) {
  if (!SES || !cbOn('efx')) return;
  if (a) {
    const s = efsDe(a).filter(e => e.atk === 2 || (e.atk === 1 && !mag));
    if (s.length) {
      efTira(
        a.id,
        s.map(e => e.id)
      );
      sesAvisoTxt('⏱ ' + s.map(e => e.n).join(', ') + ' acabou em ' + mpInfo(a).nome + '.');
    }
  }
  (alvos || []).forEach(t => {
    const s = efsDe(t).filter(e => e.uma);
    if (s.length)
      efTira(
        t.id,
        s.map(e => e.id)
      );
  });
}
/* magias conhecidas que impõem condição: preenche o que a ficha não diz */
const EF1 = { n: 1, q: 'fim', anc: 'src' },
  EFA = { n: 1, q: 'fim', anc: 'alvo' };
const EF_MAG = {
  santuário: { cond: [], quando: 'sempre', eu: 1, san: 1, atk: 2 },
  'duelo compelido': { cond: [], due: 1 },
  comando: { cond: [], dur: EFA },
  'olhar penetrante': { cond: [] },
  'rogar maldição': { cond: [] },
  'aumentar/reduzir': { cond: [] },
  'raio enfraquecedor': { cond: [], tn: 'for', dm: '-1d8', rep: 1, v24: 1 },
  heroísmo: { cond: [], quando: 'sempre', eu: 1, ic: 'amedrontado', per: { md: 1, q: 'ini', cura: 1, tp: 'temp' } },
  'proteção contra a morte': { cond: [], quando: 'sempre', eu: 1, dw: 1 },
  'pele de árvore': { cond: [], quando: 'sempre', eu: 1, cm: 17, v14: { cm: 16 } },
  'armadura arcana': { cond: [], quando: 'sempre', eu: 1, cm: 'arc' },
  'proteção contra o bem e o mal': { cond: [], quando: 'sempre', eu: 1, pz: 1 },
  'sinal de esperança': { cond: [], quando: 'sempre', eu: 1, tps: 'sab', nt: 'vantagem contra a morte e cura máxima' },
  voo: { cond: [], quando: 'sempre', eu: 1, vv: 18 },
  'disfarce de outro mundo de tasha': { cond: [], quando: 'sempre', eu: 2, vv: 12, ca: 2 },
  'esfera resiliente': { cond: [], imu: 'todos', nt: 'nada entra nem sai da esfera' },
  telecinésia: { cond: ['contido'], dur: EF1 },
  'inimigos em toda parte': { cond: [], rep: 1, nt: 'trata todos como inimigos e ataca ao acaso' },
  amizade: { cond: ['enfeiticado'], v24: 1 },
  polimorfia: { cond: [], nt: 'transformado em fera: use a ficha dela' },
  'palavra de poder: atordoar': { cond: [], quando: 'sempre', pp: 'atordoar', rep: 1, repAt: 'con', v14: { pp: 'atordoar14' } },
  'palavra de poder: matar': { cond: [], quando: 'sempre', pp: 'matar', v14: { pp: 'matar14' } },
  'palavra divina': { cond: [], pp: 'divina' },
  borrão: { cond: [], quando: 'sempre', eu: 2, ac: -1 },
  presciência: { cond: [], quando: 'sempre', eu: 1, aa: 1, ac: -1, sm: 1 },
  'aura sagrada': { cond: [], quando: 'sempre', eu: 1, ac: -1, sm: 1 },
  'passos longos': { cond: [], quando: 'sempre', eu: 1, vp: 3 },
  'imagem espelhada': { cond: [], quando: 'sempre', eu: 2, img: 3 },
  'armadura de agathys': { cond: [], quando: 'sempre', eu: 2, retN: 5, rtp: 'frio', rtmp: 1 },
  'escudo de fogo': { cond: [], quando: 'sempre', eu: 2, res: 'frio', ret: '2d8', rtp: 'fogo' },
  'banquete de heróis': { cond: [], quando: 'sempre', eu: 1, res: 'veneno' },
  'nuvem fétida': { cond: ['envenenado'], dur: EFA },
  banimento: { cond: ['incapacitado'] },
  confusão: { cond: [], rep: 1 },
  sugestão: { cond: ['enfeiticado'] },
  'sugestão em massa': { cond: ['enfeiticado'] },
  compulsão: { cond: ['enfeiticado'], rep: 1 },
  'dança irresistível': { cond: ['enfeiticado'], aa: -1, ac: 1, rep: 1 },
  missão: { cond: ['enfeiticado'] },
  'carne para pedra': { cond: ['contido'], rep: 1 },
  terremoto: { cond: ['caido'], dur: {} },
  'tempestade de granizo': { cond: ['caido'], dur: {} },
  pirotecnia: { cond: ['cego'], dur: EF1 },
  laço: { cond: ['contido'], rep: 1 },
  'esfera aquática': { cond: ['contido'], rep: 1 },
  'pele de pedra': { cond: [], quando: 'sempre', eu: 1, res: 'físico' },
  'proteção contra energia': { cond: [], quando: 'sempre', eu: 1, res: '?' },
  'proteção contra veneno': { cond: [], quando: 'sempre', eu: 1, res: 'veneno' },
  'forma gasosa': { cond: [], quando: 'sempre', eu: 1, res: 'físico' },
  'investidura de pedra': { cond: [], quando: 'sempre', eu: 1, res: 'físico' },
  'investidura de gelo': { cond: [], quando: 'sempre', eu: 1, imu: 'frio' },
  'investidura de chamas': { cond: [], quando: 'sempre', eu: 1, imu: 'fogo' },
  invulnerabilidade: { cond: [], quando: 'sempre', eu: 1, imu: 'todos' },
  'proteção primordial': { cond: [], quando: 'sempre', eu: 1, res: 'ácido, frio, fogo, elétrico, trovejante' },
  'fortaleza do intelecto': { cond: [], quando: 'sempre', eu: 1, res: 'psíquico' },
  'vazio mental': { cond: [], quando: 'sempre', eu: 1, imu: 'psíquico' },
  'aura de vida': { cond: [], quando: 'sempre', eu: 1, res: 'necrótico' },
  'aura de pureza': { cond: [], quando: 'sempre', eu: 1, res: 'veneno' },
  'vínculo protetor': { cond: [], quando: 'sempre', eu: 1, res: 'todos', ca: 1 },
  'sombra de moil': { cond: [], quando: 'sempre', eu: 1, res: 'radiante' },
  'fingir de morto': { cond: [], quando: 'sempre', eu: 1, res: 'todos exceto psíquico' },
  'imobilizar pessoa': { cond: ['paralisado'], rep: 1 },
  'imobilizar monstro': { cond: ['paralisado'], rep: 1 },
  'riso histérico': { cond: ['caido', 'incapacitado'], rep: 1 },
  'padrão hipnótico': { cond: ['enfeiticado', 'incapacitado'] },
  'cegueira/surdez': { cond: [], rep: 1 },
  'raio nauseante': { cond: ['envenenado'], quando: 'acerto', dur: EF1 },
  'causar medo': { cond: ['amedrontado'], rep: 1 },
  medo: { cond: ['amedrontado'] },
  'enfeitiçar pessoa': { cond: ['enfeiticado'] },
  'enfeitiçar monstro': { cond: ['enfeiticado'] },
  'amizade animal': { cond: ['enfeiticado'] },
  'dominar pessoa': { cond: ['enfeiticado'] },
  'dominar fera': { cond: ['enfeiticado'] },
  'dominar monstro': { cond: ['enfeiticado'] },
  'coroa da loucura': { cond: ['enfeiticado'], rep: 1 },
  sono: { cond: ['incapacitado'], rep: 1, falha: 'inconsciente', v24: 1 },
  teia: { cond: ['contido'] },
  constrição: { cond: ['contido'] },
  'golpe constritor': { cond: ['contido'], per: { q: 'ini', e: '1d6', tp: 'perfurante' } },
  graxa: { cond: ['caido'], dur: {} },
  'onda destrutiva': { cond: ['caido'], dur: {} },
  'presença régia': { cond: ['caido'], dur: {} },
  'tremor de terra': { cond: ['caido'], dur: {} },
  'fogo das fadas': { cond: [], ac: 1 },
  'explosão solar': { cond: ['cego'], rep: 1, dur: { n: 10, q: 'ini', anc: 'src' } },
  'spray de cores': { cond: ['cego'], dur: EF1 },
  'raio solar': { cond: ['cego'], dur: { n: 1, q: 'ini', anc: 'src' } },
  'muralha de luz': { cond: ['cego'], rep: 1, dur: { n: 10, q: 'ini', anc: 'src' }, semConc: 1 },
  'grito psíquico': { cond: ['atordoado'], rep: 1 },
  'zombaria viciosa': { cond: [], aa: -1, atk: 1, dur: EFA },
  'liberdade de movimento': { cond: [], quando: 'sempre', ic: 'contido', nt: 'ignora terreno difícil; magia não o deixa paralisado nem contido' },
  'recuo acelerado': { cond: [], quando: 'sempre', eu: 1, nt: 'Disparada com a ação bônus' },
  // efeitos secundários dos truques
  'toque chocante': { cond: [], quando: 'acerto', sr: 1, dur: { n: 1, q: 'ini', anc: 'alvo' } },
  'raio de gelo': { cond: [], quando: 'acerto', vp: -3, dur: { n: 1, q: 'ini', anc: 'src' } },
  'toque arrepiante': { cond: [], quando: 'acerto', scura: 1, dur: EF1, v14: { dur: { n: 1, q: 'ini', anc: 'src' } } },
  'chicote de espinhos': { cond: [], quando: 'acerto', emp: 1, mt: -3 },
  'lasca mental': { cond: [], ds: '-1d4', dur: EF1 },
  'raio guiador': { cond: [], ac: 1, uma: 1, quando: 'acerto', dur: EF1 },
  'flecha ácida': { cond: [], per: { q: 'fim', e: '2d4', tp: 'ácido' }, quando: 'acerto', dur: EFA },
  invisibilidade: { cond: ['invisivel'], quando: 'sempre', eu: 1, atk: 2 },
  'invisibilidade maior': { cond: ['invisivel'], quando: 'sempre', eu: 1 },
  bênção: { cond: [], quando: 'sempre', eu: 1, da: '1d4', ds: '1d4' },
  'onda trovejante': { cond: [], quando: 'falha', emp: 1, mt: 3, semConc: 1 }, // quem falhar é empurrado 3 m
  orientação: { cond: [], quando: 'sempre', eu: 1, dk: '1d4' },
  perdição: { cond: [], da: '-1d4', ds: '-1d4' },
  'escudo da fé': { cond: [], quando: 'sempre', eu: 1, ca: 2 },
  'escudo arcano': { cond: [], quando: 'sempre', eu: 2, ca: 5 },
  velocidade: { cond: [], quando: 'sempre', eu: 1, ca: 2, vel: 2 },
  lentidão: { cond: [], ca: -2, vel: 0.5, rep: 1 },
  'proteção de lâminas': { cond: [], quando: 'sempre', eu: 2, dc: '-1d4', v24: 1 }
};
const MAG_OP = {
  comando: {
    q: 'Qual é a ordem?',
    op: {
      'Aproximar-se': { nt: 'no turno dele, vem direto até você e encerra o turno a 1,5 m' },
      Largar: { nt: 'no turno dele, larga o que segura e encerra o turno' },
      Fugir: { nt: 'passa o turno dele fugindo de você' },
      Cair: { cond: ['caido'], dur: {} },
      Parar: { cond: ['incapacitado'], vel0: 1 }
    }
  },
  'olhar penetrante': {
    q: 'Qual efeito?',
    op: {
      Adormecer: { cond: ['inconsciente'], nt: 'acorda ao sofrer dano' },
      Apavorar: { cond: ['amedrontado'], nt: 'precisa disparar para longe de você' },
      Adoecer: { cond: ['envenenado'], v14: { cond: [], aa: -1, nt: 'desvantagem em testes de atributo' } }
    }
  },
  'cegueira/surdez': { q: 'Cego ou surdo?', op: { Cego: { cond: ['cego'] }, Surdo: { cond: ['surdo'] } } },
  'rogar maldição': {
    q: 'Qual maldição?',
    op: {
      'Dano extra': { hx: '1d8' },
      'Atacar você': { dsrc: 1 },
      'Perder a ação': { nt: 'no começo do turno, SAB ou só pode Esquivar' },
      Força: { tn: 'for' },
      Destreza: { tn: 'des' },
      Constituição: { tn: 'con' },
      Inteligência: { tn: 'int' },
      Sabedoria: { tn: 'sab' },
      Carisma: { tn: 'car' }
    }
  },
  'aumentar/reduzir': {
    q: 'Aumentar ou reduzir?',
    op: {
      Aumentar: { quando: 'sempre', eu: 1, kd: '', tp: 'for', dm: '+1d4', nt: 'uma categoria de tamanho maior' },
      Reduzir: { tn: 'for', dm: '-1d4', nt: 'uma categoria de tamanho menor' }
    }
  }
};
const magOp = d => (SES && cbOn('efx') && d ? MAG_OP[String(d.n || '').toLowerCase()] : null);
function efMagia(f, d, sp) {
  if (d && d.ef && (d.ef.cond || []).length) return d.ef;
  if (!SES || !cbOn('efx')) return d && d.ef;
  const p0 = EF_MAG[String((d && d.n) || sp.nome || '').toLowerCase()],
    O_ = MAG_OP[String((d && d.n) || sp.nome || '').toLowerCase()],
    o_ = O_ && (O_.op[d && d.tpE] || Object.values(O_.op)[0]),
    p1 = p0 && o_ ? { ...p0, ...o_ } : p0,
    p = p1 && f.sis === '2014' && p1.v14 ? { ...p1, ...p1.v14 } : p1;
  if (!p || (p.v24 && f.sis === '2014') || (sp.def && !d.n)) return d && d.ef;
  return { ...((d && d.ef) || {}), ...p, quando: p.quando || 'falha' };
}
function efDur(s) {
  s = String(s || '');
  const m = s.match(/(\d+)\s*(rodada|min|hora)/i);
  if (!m) return null;
  return { n: +m[1] * { r: 1, m: 10, h: 600 }[m[2][0].toLowerCase()], q: 'ini', anc: 'src' };
}
function efMolde(ef, d, sp, st, kind) {
  if (!ef || !cbOn('efx')) return null;
  const mt = aoeMeuTok(),
    M = { src: mt ? mt.id : null, ...(ef.dur || efDur(d && d.dur) || {}) };
  if (d && d.conc && !ef.semConc && !ef.dur) {
    M.conc = 1;
    M.mag = sp.nome;
  }
  [
    'aa',
    'ac',
    'sm',
    'atk',
    'uma',
    'da',
    'ds',
    'dc',
    'ca',
    'vel',
    'vp',
    'img',
    'ret',
    'rtp',
    'rtmp',
    'due',
    'dw',
    'cm',
    'vv',
    'pz',
    'tp',
    'tps',
    'tn',
    'dm',
    'hx',
    'dsrc',
    'ic',
    'nt',
    'pp',
    'res',
    'imu',
    'vul',
    'emp', // empurrão: quem falhar é movido mt metros para longe (empurra)
    'mt'
  ].forEach(k => {
    if (ef[k]) M[k] = ef[k] === '?' ? (d && d.tpE) || '' : ef[k];
  });
  if (ef.san) M.san = st.dc;
  if (ef.per) M.per = ef.per.md ? { ...ef.per, e: String(Math.max(1, +st.md || 1)) } : ef.per;
  if (ef.rep && (ef.repAt || SVN[kind])) M.rep = { at: ef.repAt || SVN[kind], cd: st.dc, q: 'fim', ...(ef.falha ? { falha: ef.falha } : {}) };
  return M;
}
