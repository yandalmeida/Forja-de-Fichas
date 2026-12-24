/* exported cpBase */
/* ================= CYBERPUNK RED =================
   Fichas f.sis==='cpr'. Funções com prefixo cp. Catálogo em window.CPR (bloco cpr.js).
   f.cp: {at:{int..emp}, papel, hab, per:{chave:nível}, perE:[{k,d,nv}] (idioma, especialista local e afins),
          armas:[{n,k,dano,mun,cap,cdt,per,nt}], armad:{cabeca:{k,n,pb,pbAt},corpo:{...}}, cyber:[{n,parte,hum,custo,nt}],
          crit:[{n,tx}], gran:{tipo:qtd} (granadas, CP_GRAN), deck:{q,progs:[{k,rez,on}],hw:[k]} (cyberdeck, mod/net), veic:[{k,n,pde,max,nt,fam,up:[melhorias]}] (veículos; fam = da família do Nômade), sol:{defl,falha,ini,prec,fraco,amea} (Consciência de Combate), esp:{campo,upgrade,fabric,inven} (Tech),
          med:{cir,farm,crio,drogas:[]} (Medtech), papelNt, fontes:['core','cemk'?], lista:[{n,t,nt}] (equipe, veículos, contatos…), pmLog:[{d,v,m}], apar:{apelido,jogador,idade,altura,peso,olhos,cabelo,pele,desc}, equip (texto: equipamento e roupas), vicios, eb, vida, casa, rep, pm, humOutro, sorUsada, fluxo:{chave:texto}, notas} */
const CP_AT = ['int', 'ref', 'des', 'tec', 'cool', 'fvo', 'sor', 'mov', 'tco', 'emp'];
const CP_MULTI = new Set(['idioma', 'esp_local', 'ciencia', 'artes_marciais', 'instrumento']);
const CP_PARTES = ['Neural', 'Ciberóptico', 'Ciberáudio', 'Interno', 'Externo', 'Cibermoda', 'Ciberbraço', 'Ciberperna', 'Borgware', 'Outro'];
const cpO = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
  cpA = v => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
const cpN = (v, min, max, d = 0) => {
  v = Math.round(+v);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d;
};
const cpS = v => (v == null ? '' : String(v).slice(0, 400));
function cpNorm(f) {
  if (faltaCpr(f)) return f;
  /* sem o catálogo ainda: não mexe (001-catalogo) */ seguro(f);
  fotoPosN(f);
  f.sis = 'cpr';
  f.cp = cpO(f.cp);
  const c = f.cp;
  c.efx = Array.isArray(c.efx) ? c.efx.filter(e => e && typeof e === 'object' && (!e.ate || e.ate > Date.now())).slice(0, 8) : [];
  f.nome = cpS(f.nome);
  f.tema = cpO(f.tema);
  c.at = cpO(c.at);
  CP_AT.forEach(k => (c.at[k] = cpN(c.at[k], 1, 20, 5)));
  c.papel = window.CPR && !CPR.PAPEIS[c.papel] ? '' : cpS(c.papel);
  c.hab = cpN(c.hab, 0, 10, 4);
  c.per = cpO(c.per);
  for (const k in c.per) c.per[k] = cpN(c.per[k], 0, 10);
  c.perE = cpA(c.perE).map(x => ({ k: cpS(x.k), d: cpS(x.d), nv: cpN(x.nv, 0, 10) }));
  if (!c.perE.length)
    c.perE = [
      { k: 'idioma', d: 'Linguagem das Ruas', nv: 2 },
      { k: 'esp_local', d: 'Sua casa', nv: 2 }
    ];
  c.armas = cpA(c.armas).map(x => ({
    n: cpS(x.n),
    k: cpS(x.k),
    dano: cpS(x.dano),
    mun: cpN(x.mun, 0, 999),
    cap: cpN(x.cap, 0, 999),
    cdt: cpN(x.cdt, 0, 9, 1),
    per: cpS(x.per),
    nt: cpS(x.nt),
    ...(['ap', 'exp', 'inc', 'borracha', 'smart', 'ven', 'bio', 'sono'].includes(x.mt) ? { mt: x.mt } : {}),
    ...(x.q === 'ruim' || x.q === 'exc' ? { q: x.q } : {}),
    ...(Array.isArray(x.ac) && x.ac.length ? { ac: x.ac.filter(k => /^aces_[a-z]+$/.test(k)).slice(0, 4) } : {}),
    ...(x.enc ? { enc: 1 } : {})
  }));
  c.armad = cpO(c.armad);
  ['cabeca', 'corpo'].forEach(p => {
    const a = cpO(c.armad[p]);
    c.armad[p] = { k: cpS(a.k), n: cpS(a.n), pb: cpN(a.pb, 0, 30), pbAt: cpN(a.pbAt, 0, 30, cpN(a.pb, 0, 30)) };
  });
  c.cyber = cpA(c.cyber).map(x => ({
    n: cpS(x.n),
    parte: cpS(x.parte),
    lado: x.lado === 'dir' || x.lado === 'esq' ? x.lado : '',
    hum: cpN(x.hum, 0, 99),
    custo: cpN(x.custo, 0, 9999999),
    nt: cpS(x.nt),
    fx: x.fx === 0 ? 0 : 1
  }));
  c.sol = cpO(c.sol);
  CP_SOL.forEach(o => (c.sol[o[0]] = cpN(c.sol[o[0]], 0, o[3])));
  c.esp = cpO(c.esp);
  CP_ESP.forEach(o => (c.esp[o[0]] = cpN(c.esp[o[0]], 0, 10)));
  c.med = cpO(c.med);
  c.med.cir = cpN(c.med.cir, 0, 10);
  c.med.farm = cpN(c.med.farm, 0, 5);
  c.med.crio = cpN(c.med.crio, 0, 5);
  c.med.drogas = (Array.isArray(c.med.drogas) ? c.med.drogas : []).filter(d => CP_DROGAS.some(x => x[0] === d)).slice(0, 5);
  c.papelNt = c.papelNt == null ? '' : String(c.papelNt).slice(0, 4000);
  if (typeof cpNormEquipe === 'function') cpNormEquipe(c);
  c.fontes = ['core', ...(Array.isArray(c.fontes) && c.fontes.includes('cemk') ? ['cemk'] : [])];
  c.lista = cpA(c.lista)
    .slice(0, 60)
    .map(y => ({ n: cpS(y.n), t: cpS(y.t), nt: cpS(y.nt) }));
  c.pmLog = cpA(c.pmLog)
    .slice(-200)
    .map(y => ({ d: cpS(y.d), v: cpN(y.v, -99999, 99999), m: cpS(y.m) }));
  c.apar = cpO(c.apar);
  CP_APAR.forEach(([k]) => (c.apar[k] = cpS(c.apar[k])));
  c.apar.desc = c.apar.desc == null ? '' : String(c.apar.desc).slice(0, 4000);
  c.crit = cpA(c.crit).map(x => ({ n: cpS(x.n), tx: cpS(x.tx) }));
  /* cyberdeck: qualidade (espaços), programas pela chave de CPR.PROGS (REZ atual, ativo) e hardware pela chave de CPR.HW */
  c.deck = cpO(c.deck);
  c.deck.q = ['ruim', 'padrao', 'exc'].includes(c.deck.q) ? c.deck.q : '';
  c.deck.progs = cpA(c.deck.progs)
    .slice(0, 20)
    .map(p => ({ k: cpS(p.k), rez: cpN(p.rez, 0, 99), on: !!p.on }));
  c.deck.hw = (Array.isArray(c.deck.hw) ? c.deck.hw : []).filter(k => typeof k === 'string').slice(0, 12);
  c.veic = cpA(c.veic)
    .slice(0, 20)
    .map(v => ({
      k: cpS(v.k),
      n: cpS(v.n),
      pde: cpN(v.pde, 0, 999),
      max: cpN(v.max, 1, 999, 50),
      nt: cpS(v.nt),
      ...(v.fam ? { fam: true } : {}),
      up: (Array.isArray(v.up) ? v.up : []).filter(u => typeof u === 'string').slice(0, 30)
    }));
  c.gran = cpO(c.gran);
  for (const k of Object.keys(c.gran)) {
    if (!/^[a-z]{2,6}$/.test(k)) delete c.gran[k];
    else c.gran[k] = cpN(c.gran[k], 0, 99);
  }
  ['vicios', 'vida', 'casa'].forEach(k => (c[k] = cpS(c[k])));
  ['notas', 'equip'].forEach(k => (c[k] = c[k] == null ? '' : String(c[k]).slice(0, 4000)));
  c.eb = cpN(c.eb, -9999999, 99999999);
  c.rep = cpN(c.rep, 0, 10);
  c.pm = cpN(c.pm, 0, 99999);
  c.humOutro = cpN(c.humOutro, -999, 999);
  if (c.escudo && typeof c.escudo === 'object') c.escudo = { on: !!c.escudo.on, pv: cpN(c.escudo.pv, 0, 99), max: cpN(c.escudo.max, 1, 99, 10) };
  else delete c.escudo;
  c.vicio = (Array.isArray(c.vicio) ? c.vicio : []).filter(k => typeof CP_DROGAS_RUA === 'undefined' || CP_DROGAS_RUA[k]).slice(0, 5);
  c.sorUsada = cpN(c.sorUsada, 0, 20);
  c.morteN = cpN(c.morteN, 0, 30);
  c.morto = !!c.morto;
  c.morteVez = String(c.morteVez || '').slice(0, 80);
  c.fluxo = cpO(c.fluxo);
  for (const k in c.fluxo) c.fluxo[k] = cpS(c.fluxo[k]);
  /* cyberware novo (fx 0): arma embutida e armadura subdérmica entram na ficha uma vez (019) */
  if (typeof cpCyberAplicaNovos === 'function') cpCyberAplicaNovos(c);
  f.pv = cpO(f.pv);
  const pv = cpCalc(f).pv;
  f.pv.atual = f.pv.atual === undefined || f.pv.atual === '' || !Number.isFinite(+f.pv.atual) ? pv : cpN(f.pv.atual, -99, pv);
  f.pv.temp = 0;
  if (+f.pv.atual >= 1) c.morteN = 0;
  return f;
}
const cpPerDe = k => (window.CPR && CPR.PER.find(p => p[0] === k)) || null;
const cpCyberDe = k => (window.CPR && k && CPR.CYBER.find(c => c[0] === k)) || null;
/* peça de cyberware para a ficha: na criação a Humanidade perdida é o valor fixo; depois, rola-se o dado da nota */
const cpCyberItem = c => ({ n: c[1], parte: c[2], hum: c[5], custo: c[4], nt: c[7] + (c[6] ? ' (depois da criação: ' + c[6] + ' de Humanidade)' : ''), fx: 0 });
const cpArmadDe = k => (window.CPR && CPR.ARMAD.find(a => a[0] === k)) || (typeof cpArmadSubDe === 'function' ? cpArmadSubDe(k) : null);
/* TCO com o cyberware (Enxerto Muscular, Frame Linear: 019); PV, Gravemente Ferido e Resistência à Morte usam essa TCO */
function cpCalc(f) {
  const c = f.cp,
    a = { ...c.at, tco: typeof cpCyberTco === 'function' ? cpCyberTco(f) : c.at.tco },
    pv = 10 + 5 * Math.ceil((a.tco + a.fvo) / 2),
    gf = Math.ceil(pv / 2);
  const pen = Math.min(
    0,
    ...['cabeca', 'corpo'].map(p => {
      const x = (c.armad || {})[p];
      const d = x && cpArmadDe(x.k);
      return d ? d[3] : 0;
    })
  );
  const at = { ...a };
  ['ref', 'des', 'mov'].forEach(k => (at[k] = Math.max(0, a[k] + pen)));
  /* efeitos que passam (Liche, Scorpion da NET): baixam o atributo por um tempo, mínimo 1 */
  (c.efx || [])
    .filter(e => e.at && (!e.ate || e.ate > Date.now()))
    .forEach(e =>
      Object.entries(e.at).forEach(([k, v]) => {
        if (at[k] != null) at[k] = Math.max(1, at[k] + (+v || 0));
      })
    );
  /* vício em droga de rua tira atributo enquanto a droga não está fazendo efeito (019) */
  if (typeof cpVicioAtributos === 'function')
    Object.entries(cpVicioAtributos(f)).forEach(([k, v]) => {
      if (at[k] != null) at[k] = Math.max(1, at[k] + v);
    });
  const hum = Math.max(-99, c.at.emp * 10 - (c.cyber || []).reduce((s, x) => s + (+x.hum || 0), 0) - (+c.humOutro || 0));
  at.emp = Math.max(0, Math.min(a.emp, Math.floor(hum / 10)));
  const atual = +(f.pv || {}).atual,
    ferido = Number.isFinite(atual) ? (atual <= 0 ? 'mortal' : atual <= gf ? 'grave' : atual < pv ? 'leve' : '') : '';
  if (ferido === 'mortal') at.mov = Math.max(1, at.mov - 6);
  const lz = cpCritMods(c);
  if (lz.mov) at.mov = Math.max(1, at.mov + lz.mov);
  const semDor = typeof cpCyberSemDorGrave === 'function' && cpCyberSemDorGrave(f);
  const mod =
    (ferido === 'mortal' ? -4 : ferido === 'grave' && !semDor ? -2 : 0) +
    lz.todas +
    (c.efx || []).reduce((t, e) => t + (+e.mod || 0), 0); /* efx.mod: agarramento (−2, 070) */
  return { pv, gf, rm: a.tco, pen, at, hum, emp: at.emp, ferido, mod, lz };
}
/* efeitos das lesões críticas que mexem nas rolagens: MOV, todas as ações, ataques à distância, corpo a corpo, esquiva */
const CP_CRIT_FX = {
  'Pulmão Colapsado': { mov: -2 },
  'Perna Quebrada': { mov: -4 },
  'Perna Desmembrada': { mov: -6, semEsq: 1 },
  'Músculo Rompido': { cc: -2 },
  'Olho Perdido': { dist: -4 },
  'Olho Danificado': { dist: -2 },
  'Lesão Cerebral': { todas: -2 },
  Concussão: { todas: -2 }
};
function cpCritMods(c) {
  const o = { mov: 0, todas: 0, dist: 0, cc: 0, semEsq: 0, tx: [] };
  (c.crit || []).forEach(x => {
    const e = CP_CRIT_FX[x.n];
    if (!e) return;
    for (const k in e) o[k] += e[k];
    o.tx.push(x.n);
  });
  return o;
}
function cpBase(f, k, c) {
  c = c || cpCalc(f);
  const p = cpPerDe(k);
  return p ? c.at[p[3]] + (+f.cp.per[k] || 0) : 0;
}
/* d10: 10 rola mais um e soma; 1 rola mais um e subtrai (uma vez só) */
function cpRola(base, rnd = Math.random, semImp = false) {
  const d = () => 1 + Math.min(9, Math.floor(rnd() * 10)),
    a = d(),
    o = { d: [a], explode: a === 10, implode: a === 1 && !semImp };
  let t = a;
  if (a === 10) {
    const b = d();
    o.d.push(b);
    t += b;
  } else if (a === 1 && !semImp) {
    const b = d();
    o.d.push(b);
    t -= b;
  }
  o.total = t + (+base || 0);
  return o;
}
/* marca invisível "1d10[6,3]" para os dados 3D (o núcleo lê esse formato no detalhe da rolagem); quem lê a tela não vê */
const cpDadosMarca = (faces, valores) => (valores.length ? `<span hidden>${valores.length}d${faces}[${valores.join(',')}]</span>` : '');
/* Mostra a conta inteira da rolagem: 1d10 (com explosão ou implosão) + cada bônus = total */
function cpConta(r, termos) {
  const sg = v => (v < 0 ? ' − ' : ' + '),
    num = v => Math.abs(v),
    d0 = r.d[0];
  let dado = r.explode ? `(<b>10</b> + <b>${r.d[1]}</b>)` : r.implode ? `(<b>1</b> − <b>${r.d[1]}</b>)` : `<b>${d0}</b>`;
  const ts = termos.map(([n, v], k) => `${sg(v)}${esc(n)} <b>${num(v)}</b>`).join('');
  const nota = r.explode
    ? '<br><small class="cpnota">Tirou 10 no d10: explodiu e rolou mais 1d10 para somar.</small>'
    : r.implode
      ? '<br><small class="cpnota">Tirou 1 no d10: implodiu e rolou mais 1d10 para tirar.</small>'
      : '';
  return `<span class="cpconta">1d10 ${dado}${ts} = <b>${r.total}</b></span>${nota}${cpDadosMarca(10, r.d)}`;
}
function cpMostra(rotulo, base, mod, partes) {
  const r = cpRola(base + mod);
  const termos = [...partes, ...(mod ? [[mod < 0 ? 'ferimento' : 'modificador', mod]] : [])];
  show({ label: rotulo, total: r.total, det: cpConta(r, termos), isCrit: r.explode, critTxt: r.explode ? 'explodiu' : '', nat: r.implode ? 1 : undefined });
  return r;
}
function cpDanoRola(a) {
  const m = String(a.dano || '').match(/^(\d+)d(\d+)\s*([+-]\s*\d+)?$/);
  if (!m) {
    show({ label: 'Dano: ' + (a.n || 'arma'), total: '?', det: 'Escreva o dano como 3d6' });
    return;
  }
  const n = +m[1],
    s = +m[2],
    L = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * s)),
    b = +(m[3] || '0').replace(/\s/g, ''),
    t = L.reduce((x, y) => x + y, 0) + b,
    seis = s === 6 && L.filter(v => v === 6).length >= 2;
  show({
    label: 'Dano: ' + (a.n || 'arma'),
    total: t,
    det:
      `<span class="cpconta">${n}d${s} (${L.map(v => '<b>' + v + '</b>').join(' + ')})${b ? (b < 0 ? ' − ' : ' + ') + 'bônus <b>' + Math.abs(b) + '</b>' : ''} =` +
      ` <b>${t}</b></span>` +
      (seis ? '<br><b>Dois ou mais 6: lesão crítica e +5 de dano direto nos PV.</b>' : ''),
    isCrit: seis,
    critTxt: seis ? 'lesão crítica' : ''
  });
}
function cpPapelN(k) {
  return ((window.CPR && CPR.PAPEIS[k]) || {}).n || '';
}
function cpLinha(f) {
  const n = cpPapelN(f.cp.papel);
  return n ? n + ' · ' + ((CPR.PAPEIS[f.cp.papel] || {}).hab || 'Habilidade') + ' ' + f.cp.hab : 'Cyberpunk RED';
}
function cpVidaHTML(f) {
  const c = cpCalc(f),
    at = +f.pv.atual || 0,
    p = Math.max(0, Math.min(100, c.pv ? (at / c.pv) * 100 : 0));
  return (
    `<div class="vida"><span>PV ${at}/${c.pv}</span><i><u class="${c.ferido === 'grave' || c.ferido === 'mortal' ? 'pessimo' : p < 75 ? 'mal' : ''}"` +
    (` style="width:${p}%"></u></i>` +
      (c.ferido === 'mortal'
        ? '<span>Mortalmente ferido</span>'
        : c.ferido === 'grave'
          ? '<span>Gravemente ferido</span>'
          : `<span>Humanidade ${c.hum}</span>`) +
      `</div>`)
  );
}
const cpCustoPer = (nv, x2) => nv * 20 * (x2 ? 2 : 1),
  cpCustoHab = nv => nv * 60;
function cpD10(n) {
  const b = $('#d10wrap');
  n = n || 1 + Math.floor(Math.random() * 10);
  b.classList.remove('gira', 'dez', 'um');
  void b.offsetWidth;
  b.classList.add('gira');
  $('#d10n').textContent = n;
  if (n === 10) b.classList.add('dez');
  if (n === 1) b.classList.add('um');
  cfEvento(n);
  const fa = $('#d20fala');
  if (fa) fa.textContent = 'd10: ' + n + (n === 10 ? ', explode' : n === 1 ? ', implode' : '');
}
/* ---------- tela da ficha ---------- */
const cpIn = (path, v, o = {}) =>
  `<input data-cp="${path}" value="${esc(v)}"${o.n ? ' type="number" inputmode="numeric"' : ''}` +
  `${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.lab ? ` aria-label="${esc(o.lab)}"` : ''}${o.st ? ` style="${o.st}"` : ''}` +
  `${RO ? ' disabled' : ''}>`;
const cpBtn = (a, txt, extra = '', cls = 'btn sm') => `<button class="${cls}" data-a="${a}" ${extra}>${txt}</button>`;
function cpRenderFicha() {
  const f = F();
  if (!f) {
    go('inicio');
    return;
  }
  if (cprEsperaCatalogo($('#v-ficha'), renderFicha)) return;
  cpAbasCarrega();
  aplicaTema(f);
  const c = cpCalc(f),
    C = window.CPR,
    P = C.PAPEIS[f.cp.papel],
    x = f.cp,
    pv = +f.pv.atual;
  const at = C.AT.map(([k, s, n]) => {
    const ef = c.at[k],
      bs = x.at[k];
    return (
      `<div class="card cpat"><button class="cpatb" data-a="cpRola" data-k="@${k}" aria-label="Rolar ${n}" title="${esc(CP_ATDESC[k] || '')}">` +
      (`<span class="ttl">${s}</span><span class="big">${ef}</span>` +
        (ef !== bs ? `<span class="sm">base ${bs}</span>` : `<span class="sm cpatn">${n}</span>`) +
        `</button>${cpIn('at.' + k, bs, { n: 1, lab: n + ' (base)' })}</div>`)
    );
  }).join('');
  const perB = Object.entries(C.G).map(([g, gn]) => {
    const L = C.PER.filter(p => p[2] === g);
    return [
      L.length + 1 + x.perE.filter(e => L.some(p => p[0] === e.k)).length,
      `<details class="card cpper" open data-g="${g}"><summary><h3>${gn}</h3></summary>` +
        L.map(p => {
          const k = p[0];
          if (CP_MULTI.has(k)) {
            const it = x.perE.map((e, i) => [e, i]).filter(([e]) => e.k === k);
            return (
              `<div class="cpperm"><div class="mute cpsub" title="${esc(p[6])}">${esc(p[1])} (${p[3].toUpperCase()})${p[4] ? ' ×2' : ''}` +
              `${CPB.desc ? ` <small class="cpdx">${esc(p[6])}</small>` : ''} ` +
              `${cpBtn('cpAdd', '+', 'data-t="perE" data-k="' + k + '" aria-label="Adicionar ' + esc(p[1]) + '"', 'btn sm ghost')}</div>` +
              it
                .map(
                  ([e, i]) =>
                    `<div class="cpl" data-n="${esc(semAc(p[1] + ' ' + e.d))}"><button class="cpn" data-a="cpRola" data-k="#${i}">${esc(p[1])}</button>` +
                    `${cpIn('perE.' + i + '.d', e.d, { ph: 'Qual?', lab: 'Qual ' + p[1] })}${cpIn('perE.' + i + '.nv', e.nv, { n: 1, lab: 'Nível' })}<b` +
                    ` class="cpb">${c.at[p[3]] + e.nv}</b>${cpBtn('cpDel', '✕', 'data-t="perE" data-i="' + i + '" aria-label="Tirar"', 'btn sm ghost')}</div>`
                )
                .join('') +
              `</div>`
            );
          }
          const nv = +x.per[k] || 0,
            cu = cpCustoPer(nv + 1, p[4]);
          return (
            `<div class="cpl" data-n="${esc(semAc(p[1]))}"><button class="cpn" data-a="cpRola" data-k="${k}" title="${esc(p[6])}">${esc(p[1])} <small` +
            (` class="mute">${p[3].toUpperCase()}${p[4] ? ' ×2' : ''}</small>${CPB.desc ? `<small class="cpdx">${esc(p[6])}</small>` : ''}</button>` +
              `${cpIn('per.' + k, nv, { n: 1, lab: p[1] + ': nível' })}` +
              `${(() => {
                const ex = typeof cpPericiaExtras === 'function' ? cpPericiaExtras(f, k) : [],
                  so = ex.reduce((s, e) => s + e[1], 0);
                return (
                  `<b class="cpb" title="Base: nível + atributo${ex.map(e => ' + ' + esc(e[0]) + ' (' + e[1] + ')').join('')}">${c.at[p[3]] + nv + so}` +
                  `${ex.length ? '<small aria-hidden="true">⚡</small>' : ''}</b>`
                );
              })()}<button`) +
            ` class="btn sm ghost" data-a="cpPM" data-k="${k}" title="Subir para ${nv + 1} por ${cu} PM" aria-label="Subir ${esc(p[1])} gastando` +
            ` ${cu} PM"${x.pm < cu || nv >= 10 || RO ? ' disabled' : ''}>↑</button></div>`
          );
        }).join('') +
        `</details>`
    ];
  });
  const perG = cpColunas(perB, cpColunasDePericia());
  const armas = x.armas
    .map(
      (a, i) =>
        `<div class="card cparma"><div class="row" style="gap:8px;align-items:center">` +
        `${cpIn('armas.' + i + '.n', a.n, { lab: 'Nome da arma', st: 'flex:1' })}` +
        `${cpBtn('cpDel', '✕', 'data-t="armas" data-i="' + i + '" aria-label="Tirar arma"', 'btn sm ghost')}</div>
` +
        (`  <div class="cpg"><label>Dano ${cpIn('armas.' + i + '.dano', a.dano, { lab: 'Dano' })}</label><label>Munição ` +
          `${cpIn('armas.' + i + '.mun', a.mun, { n: 1, lab: 'Munição' })}</label>`) +
        (`<label>de ${cpIn('armas.' + i + '.cap', a.cap, { n: 1, lab: 'Capacidade' })}</label><label>CDT ` +
          `${cpIn('armas.' + i + '.cdt', a.cdt, { n: 1, lab: 'CDT' })}</label>`) +
        (`</div>${typeof cpArmaExtrasHTML === 'function' ? cpArmaExtrasHTML(a, i) : ''}
  <div class="row" style="gap:6px;flex-wrap:wrap">` +
          `${a.per ? cpBtn('cpRola', '🎯 Atacar (' + esc((cpPerDe(a.per) || [])[1] || '') + ')', 'data-k="' + a.per + '"', 'btn sm pri') : ''}` +
          `${a.dano ? cpBtn('cpDano', '💥 Dano ' + esc(a.dano), 'data-i="' + i + '"') : ''}` +
          `${a.cap ? cpBtn('cpTiro', '− 1 tiro', 'data-i="' + i + '"') : ''}` +
          `${a.cap ? cpBtn('cpRecarga', 'Recarregar', 'data-i="' + i + '"') : ''}</div>` +
          (a.nt ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${esc(a.nt)}</p>` : '') +
          `</div>`)
    )
    .join('');
  const armad = [
    ['cabeca', 'Cabeça'],
    ['corpo', 'Corpo']
  ]
    .map(([p, n]) => {
      const a = x.armad[p];
      return (
        `<div class="card"><h3>${n}</h3><select data-cp="armad.${p}.k" aria-label="Armadura de ${n}"${RO ? ' disabled' : ''}>` +
        (`<option value="">Nenhuma</option>` +
          [
            ...C.ARMAD,
            ...(typeof cpArmadSubDisponiveis === 'function' ? cpArmadSubDisponiveis(f).filter(d => !C.ARMAD.some(y => y[0] === d[0])) : []),
            ...(a.k &&
            !C.ARMAD.some(y => y[0] === a.k) &&
            cpArmadDe(a.k) &&
            !(typeof cpArmadSubDisponiveis === 'function' && cpArmadSubDisponiveis(f).some(y => y[0] === a.k))
              ? [cpArmadDe(a.k)]
              : [])
          ]
            .map(d => `<option value="${d[0]}"${a.k === d[0] ? ' selected' : ''}>${esc(d[1])} (PB ${d[2]}${d[3] ? ', ' + d[3] + ' REF/DES/MOV' : ''})</option>`)
            .join('') +
          `</select>` +
          (a.k
            ? `<div class="row" style="gap:8px;align-items:center;margin-top:8px"><span>PB atual</span>` +
              `${cpIn('armad.' + p + '.pbAt', a.pbAt, { n: 1, lab: 'PB atual de ' + n, st: 'width:80px' })}<span` +
              (` class="mute">de ${a.pb}</span>${cpBtn('cpAbl', '−1', 'data-k="' + p + '" aria-label="Desgastar a armadura em 1"')}` +
                `${cpBtn('cpConserta', 'Consertar', 'data-k="' + p + '"', 'btn sm ghost')}</div>`)
            : '') +
          `</div>`)
      );
    })
    .join('');
  const cyber = x.cyber
    .map(
      (y, i) =>
        `<div class="card cpcy"><div class="cpcyt">${cpIn('cyber.' + i + '.n', y.n, { ph: 'Nome', lab: 'Cyberware' })}` +
        `${cpBtn('cpDel', '✕', 'data-t="cyber" data-i="' + i + '" aria-label="Tirar cyberware"', 'btn sm ghost')}</div>` +
        `<div class="cpcyd"><select data-cp="cyber.${i}.parte" aria-label="Parte do corpo"${RO ? ' disabled' : ''}>` +
        `<option value="">Parte</option>${CP_PARTES.map(q => `<option${y.parte === q ? ' selected' : ''}>${q}</option>`).join('')}</select>` +
        (`<label>Hum. ${cpIn('cyber.' + i + '.hum', y.hum, { n: 1, lab: 'Humanidade perdida' })}</label><label>eb ` +
          `${cpIn('cyber.' + i + '.custo', y.custo, { n: 1, lab: 'Custo' })}</label>`) +
        `</div><textarea data-cp="cyber.${i}.nt" aria-label="Notas" rows="3" placeholder="Notas"${RO ? ' disabled' : ''}>${esc(y.nt)}</textarea>` +
        `</div>`
    )
    .join('');
  const crit = x.crit
    .map(
      (y, i) =>
        `<div class="cpl cpcrit"><b style="flex:1">${esc(y.n)}</b><span class="mute" style="flex:3;font-size:14px">${esc(y.tx)}</span>` +
        `${cpBtn('cpDel', '✕', 'data-t="crit" data-i="' + i + '" aria-label="Tirar lesão"', 'btn sm ghost')}</div>`
    )
    .join('');
  const mx = c.pv,
    fer = c.ferido === 'mortal' ? 'Mortalmente ferido: −4 em tudo e −6 em MOV' : c.ferido === 'grave' ? 'Gravemente ferido: −2 em tudo' : '';
  const FRB = FR.ab && view === 'sessao' && $('#fichaRapB'),
    alvo = FRB || $('#v-ficha'),
    st0 = FRB ? FRB.scrollTop : 0;
  alvo.innerHTML =
    `${FRB ? '' : faixaDaFichaHTML(f)}` +
    (FRB ? '' : `<div class="row" style="justify-content:flex-end">${fhBt(f)}</div>`) +
    `<section class="cphead${FRB ? '' : ' cphead-lado'}">` +
    (`<div class="cpid"><div class="cpidl">${f.foto ? fotoImg(f, `--anel:${anelCor(f) || 'var(--gold)'}`, 'cpav') : ''}` +
      `${cpIn('nome', f.nome, { ph: 'Nome do personagem', lab: 'Nome', st: 'font:700 clamp(22px,5vw,32px)/1.2 var(--ff)' })}</div>` +
      (x.apar.apelido ? `<p class="cpalias">“${esc(x.apar.apelido)}”</p>` : '') +
      `
`) +
    (`  <div class="row" style="gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap">` +
      (FRB
        ? ''
        : '<button class="tbx fl-abre" data-a="cpLadoAbre" title="PV, atributos e recursos">☰ ' +
          'Resumo</button><button class="fichaMais" data-a="cpTopoMais" aria-haspopup="menu" ' +
          'aria-expanded="false" aria-label="Mais opções da ficha">⋯</button>') +
      `<select`) +
    ` data-cp="papel" aria-label="Papel"${RO ? ' disabled' : ''}><option value="">Escolha o papel</option>${Object.entries(C.PAPEIS)
      .map(([k, p]) => `<option value="${k}"${f.cp.papel === k ? ' selected' : ''}>${esc(p.n)}</option>`)
      .join('')}</select>
` +
    (`  ` +
      (P
        ? `<span class="chip" title="${esc(P.habTx)}">${esc(P.hab)} <b>${x.hab}</b></span>` +
          `${cpBtn('cpRola', '🎲 Rolar', 'data-k="@hab" aria-label="Rolar ' + esc(P.hab) + '"')}<button` +
          ` class="btn sm ghost" data-a="cpPM" data-k="@hab" title="Subir para ${x.hab + 1} por ${cpCustoHab(x.hab + 1)} PM" aria-label="Subir` +
          ` ${esc(P.hab)} gastando ${cpCustoHab(x.hab + 1)} PM"${x.pm < cpCustoHab(x.hab + 1) || x.hab >= 10 || RO ? ' disabled' : ''}>↑ Subir</button>`
        : '') +
      `</div>
`) +
    `  ${P ? '' : '<p class="mute" style="margin:10px 0 0;font-size:14px">Escolha o papel para ver a Habilidade do Papel.</p>'}</div>
  <div` +
    (` class="card cppv"><div class="mute">Pontos de Vida</div><div class="row" style="gap:6px;align-items:center;justify-content:center">` +
      `${cpBtn('cpPv', '−', 'data-v="-1" aria-label="Perder 1 PV"')}<span`) +
    ` class="big">${pv}</span><span class="mute">/ ${mx}</span>${cpBtn('cpPv', '+', 'data-v="1" aria-label="Recuperar 1 PV"')}</div>` +
    (`<div class="row" style="gap:6px;justify-content:center">` +
      `${cpIn('pvd', '', { n: 1, ph: '±', lab: 'Somar ou tirar PV', st: 'width:70px' })}` +
      `${cpBtn('cpPv', 'Aplicar', 'data-v="campo"', 'btn sm ghost')}</div>`) +
    (`<div class="mute" style="font-size:13px">Gravemente ferido em ${c.gf} · Resistência à Morte ${c.rm}</div>` +
      (fer ? `<div class="info" style="font-size:13px">${fer}</div>` : '') +
      `${cpBtn('cpMorte', 'Rolar Resistência à Morte', '', 'btn sm ghost')}</div>`) +
    (`</section>
 ` +
      `${(() => {
        const abas =
          `<nav class="tabs cptabs">` +
          CP_ABAS.map(([k, n]) => `<button data-a="cpAba" data-v="${k}" class="${cpTab === k ? 'on' : ''}" aria-pressed="${cpTab === k}">${n}</button>`).join(
            ''
          ) +
          `</nav>
` +
          ` ${cpAbaHTML(f, c, { at, perG, armas, armad, cyber, crit })}`;
        return FRB ? abas : `<div class="flay cpflay">${cpLadoHTML(f, c)}<div class="cpmain">${abas}</div></div>${cpBarraPeHTML(f, c)}`;
      })()}
`) +
    (` ` +
      (FRB
        ? ''
        : `<div class="row" style="justify-content:space-between;margin:20px 0"><button class="btn" data-a="cpVolta">← Suas fichas</button>` +
          (RO ? '' : `<button class="btn ghost" data-a="fcmenu" data-id="${esc(f.id)}">… Mais</button>`) +
          `</div>`));
  if (FRB) {
    FRB.scrollTop = st0;
    frCab();
  }
  if (RO && f.id === RO_ID)
    alvo.querySelectorAll('input,select,textarea').forEach(e => {
      e.disabled = true;
    });
  if (CPB.q) cpBuscaAplica();
  if (!FRB) cpDepoisDeDesenhar(alvo, f, c);
}
/* abas da ficha de Cyberpunk (como as da ficha de D&D) */
const CP_ABAS = [
  ['geral', 'Atributos e perícias'],
  ['papel', 'Papel'],
  ['combate', 'Combate'],
  ['equip', 'Equipamento'],
  ['cyber', 'Cyberware'],
  ['fluxo', 'Fluxovida'],
  ['perso', 'Personagem'],
  ['notas', 'Anotações']
];
let cpTab = 'geral',
  cpEditandoAtributos = false; /* os campos dos atributos só aparecem no "Editar": antes cada valor saía duas vezes */
function cpAbaHTML(f, c, H) {
  const x = f.cp,
    C = window.CPR;
  if (!CP_ABAS.some(a => a[0] === cpTab)) cpTab = 'geral';
  const sel = (id, lab, ops, bt) => `<div class="cpadd">${`<select id="${id}" aria-label="${lab}"${RO ? ' disabled' : ''}>${ops}</select>`}${bt}</div>`;
  if (cpTab === 'geral')
    return (
      `<div class="cpatst"><h2 class="cph">Atributos</h2>` +
      (RO
        ? ''
        : `<button class="btn sm ghost" data-a="cpEditaAt" aria-pressed="${cpEditandoAtributos}">${cpEditandoAtributos ? 'Concluir' : 'Editar'}</button>`) +
      `</div>
` +
      ` <div class="cpats${cpEditandoAtributos ? '' : ' lendo'}">${H.at}</div>
 <div class="cpchips"><span class="chip">Humanidade <b>${c.hum}</b>` +
      ` / ${x.at.emp * 10}</span><span class="chip">EMP atual <b>${c.emp}</b></span><span class="chip">SOR <b>${x.at.sor - x.sorUsada}</b>` +
      (` / ${x.at.sor}</span>${cpBtn('cpSor', 'Gastar 1 SOR', 'data-v="1"', 'btn sm ghost')}` +
        `${cpBtn('cpSor', 'Repor SOR', 'data-v="0"', 'btn sm ghost')}` +
        (c.pen ? `<span class="chip">Armadura: ${c.pen} em REF, DES e MOV</span>` : '') +
        `</div>
`) +
      ` <div class="cpsec"><h2 class="cph">Perícias</h2><input type="search" id="cpBusca" class="cpbusca" value="${esc(CPB.q)}" placeholder="Buscar` +
      (` perícia… (Enter rola a primeira)" aria-label="Buscar perícia" autocomplete="off"><button class="btn sm ghost" data-a="cpDesc" aria-pressed="` +
        `${CPB.desc}">${CPB.desc ? 'Esconder descrições' : 'Mostrar descrições'}</button>`) +
      (`<span class="mute cpdica">Toque no nome para rolar d10 + atributo + nível.</span><label class="cppm">Pontos de Melhoria ` +
        `${cpIn('pm', x.pm, { n: 1, lab: 'Pontos de Melhoria' })}</label>`) +
      `</div><div class="cpperg">${H.perG}</div><p class="mute cpvazio" hidden>Nenhuma perícia com esse nome.</p>`
    );
  if (cpTab === 'combate') return cpCombateHTML(f, c, H, sel);
  if (cpTab === 'papel') return cpAbaDoModulo('cpPapelHTML', f, c);
  if (cpTab === 'equip') return cpAbaDoModulo('cpEquipHTML', f, H, sel);
  if (cpTab === 'cyber') {
    const tot = x.cyber.reduce((s, y) => s + (+y.hum || 0), 0);
    return (
      `<div class="cpchips" style="margin-top:4px"><span class="chip">Humanidade <b>${c.hum}</b> / ${x.at.emp * 10}</span>` +
      `<span class="chip">EMP atual <b>${c.emp}</b> (base ${x.at.emp})</span><span class="chip">Perdida com cyberware <b>${tot}</b>` +
      `</span></div>
 <p class="mute cpdica" style="margin:6px 0 12px">A Humanidade perdida de cada peça sai da Humanidade (EMP × 10); o EMP` +
      ` atual acompanha.</p>
 ${cpAbaDoModulo('cpCyberHTML', f)}
 ${sel(
   'cpCyberSel',
   'Cyberware do catálogo',
   `<option value="">Outro jeito: cyberware do catálogo (ou em branco)…</option>${CP_PARTES.map(q => {
     const L = C.CYBER.filter(y => y[2] === q && cpFok(x.fontes, y[0]));
     return L.length
       ? `<optgroup label="${q}">${L.map(y => `<option value="${y[0]}">${esc(y[1])} · ${y[4]} eb · Hum. ${y[5]}</option>`).join('')}</optgroup>`
       : '';
   }).join('')}`,
   cpBtn('cpAdd', '+ Cyberware', 'data-t="cyber"')
 )}
` +
      (` ` +
        (cpTemKit(f)
          ? `<div class="card cpbox" style="margin-top:14px"><h3>Incidentes de Humanidade ${CP_KIT_TAG}</h3><p class="mute" style="margin:0;font-size:13px">` +
            `${esc(CPR.HUM_REGRA)}</p>
` +
            (`  <div class="cpinc">` +
              [
                ['Perda', CPR.HUM_PERDA, 0],
                ['Ganho', CPR.HUM_GANHO, 1]
              ]
                .map(
                  ([n, T, g]) =>
                    `<div><b>${n}</b>` +
                    T.map(
                      ([d, tx]) =>
                        `<div class="cpincl">` +
                        `${cpBtn('cpHumInc', '🎲 ' + d, 'data-d="' + d + '" data-g="' + g + '" aria-label="' + n + ' de ' + d + ' de Humanidade"', 'btn sm' + (g ? ' ghost' : ''))}<span` +
                        ` class="mute">${esc(tx)}</span></div>`
                    ).join('') +
                    `</div>`
                )
                .join('') +
              `</div>`) +
            `</div>`
          : '') +
        `
`) +
      ` <div class="card cpbox cphumx" style="margin-top:14px"><h3>Ganhar ou perder Humanidade</h3><p class="mute" style="margin:0;font-size:13px">Escreva` +
      ` quanto e confirme. Serve para terapia, traumas, cyberware novo depois da criação ou o que o mestre pedir.</p>
  <div class="row cphumr">` +
      `<input id="cpHumV" aria-label="Quantos pontos de Humanidade" type="number" min="1" max="99" inputmode="numeric" placeholder="Pontos"` +
      ` value=""><input id="cpHumM" type="text" maxlength="80" placeholder="Motivo (opcional)" aria-label="Motivo">` +
      `<button class="btn sm" data-a="cpHumAj" data-g="0">− Perder</button><button class="btn sm ghost" data-a="cpHumAj" data-g="1">+ Ganhar</button>` +
      (`</div>
  <p class="mute" style="margin:6px 0 0;font-size:13px">Saldo fora do cyberware: <b>` +
        (x.humOutro > 0 ? '−' + x.humOutro + ' (perdidos)' : x.humOutro < 0 ? '+' + -x.humOutro + ' (recuperados)' : '0') +
        `</b>` +
        (x.humOutro ? ` · ${cpBtn('cpHumZera', 'Zerar saldo', '', 'btn sm ghost')}` : '') +
        `</p>`) +
      `</div>`
    );
  }
  if (cpTab === 'perso') return cpAbaDoModulo('cpPersoHTML', f);
  if (cpTab === 'fluxo') return cpAbaDoModulo('cpFluxoHTML', f);
  return (
    `<div class="cpduas"><div><h2 class="cph">Notas</h2><textarea data-cp="notas" aria-label="Notas" style="min-height:300px"` +
    `${RO ? ' disabled' : ''}>${esc(x.notas)}</textarea>` +
    `</div><div><h2 class="cph">Evolução</h2>${cpAbaDoModulo('cpPmHTML', f)}</div></div>`
  );
}
/* aba Combate: vida, dano recebido pela armadura, iniciativa, ataques, lesões e Resistência à Morte */
const CP_BRIGA = t => (t <= 4 ? 1 : t <= 6 ? 2 : t <= 10 ? 3 : 4);
function cpBrigaDano(f) {
  const t = typeof cpCyberTco === 'function' ? cpCyberTco(f) : f.cp.at.tco,
    braco = (f.cp.cyber || []).some(y => /cyberbra[cç]o/i.test(y.n));
  return Math.max(CP_BRIGA(t), braco ? 2 : 0) + 'd6';
}
function cpIniBonus(f) {
  return (f.cp.cyber || []).some(y => /kerenzikov/i.test(y.n)) ? 2 : 0;
}
function cpCombateHTML(f, c, H, sel) {
  const x = f.cp,
    mx = c.pv,
    pv = +f.pv.atual,
    pct = Math.max(0, Math.min(100, (pv / mx) * 100)),
    C = window.CPR;
  const est =
    c.ferido === 'mortal'
      ? ['mortal', 'Mortalmente ferido', '−4 em tudo e −6 em MOV. Role a Resistência à Morte no começo de cada turno.']
      : c.ferido === 'grave'
        ? ['grave', 'Gravemente ferido', '−2 em todas as ações.']
        : ['ok', 'Em pé', 'Sem penalidade de ferimento.'];
  const base = k => {
    const p = cpPerDe(k);
    return p ? c.at[p[3]] + (+x.per[k] || 0) + c.mod : 0;
  };
  const pb = q => {
    const a = x.armad[q];
    return a && a.k ? a.pbAt : 0;
  };
  const ataque = (a, i) =>
    `<div class="cpatq"><div class="cpatqn"><b>${esc(a.n || 'Arma')}</b><small class="mute">` +
    `${esc((cpPerDe(a.per) || [])[1] || 'sem perícia')}${a.per ? ' · base ' + base(a.per) : ''}</small>` +
    (`</div>
  ` +
      `${a.per ? cpBtn('cpRola', '🎯 Atacar', 'data-k="' + a.per + '" data-atq="1" data-i="' + i + '" data-nome="' + esc(a.n) + '" aria-label="Atacar com ' + esc(a.n) + '"', 'btn sm pri') : ''}` +
      `${a.dano ? cpBtn('cpDano', '💥 ' + esc(a.dano), 'data-i="' + i + '" aria-label="Dano de ' + esc(a.n) + '"') : ''}
`) +
    (`  ` +
      (a.cap
        ? `<span class="cpmun${a.mun ? '' : ' zero'}" title="Munição">${a.mun}/${a.cap}</span>` +
          `${cpBtn('cpTiro', '−1', 'data-i="' + i + '" aria-label="Gastar 1 tiro de ' + esc(a.n) + '"', 'btn sm ghost')}` +
          `${cpBtn('cpRecarga', '↺', 'data-i="' + i + '" aria-label="Recarregar ' + esc(a.n) + '"', 'btn sm ghost')}` +
          `${typeof cpMunSelectHTML === 'function' ? cpMunSelectHTML(a, i) : ''}`
        : '') +
      `${a.enc ? cpBtn('cpDesencrava', '⚠ Encravada: desencravar (Ação)', 'data-i="' + i + '"', 'btn sm') : ''}</div>`);
  const briga = { n: 'Briga (desarmado)', per: 'briga', dano: cpBrigaDano(f) };
  return (
    `<div class="cols cpcbt"><div class="grid">
 <div class="card cpvida cp-${est[0]}"><div class="row" style="justify-content:space-between;align-items:baseline">` +
    `<h3>Pontos de Vida</h3><span class="cpest">${est[1]}</span></div>
  <div class="cphpn"><b>${pv}</b><span>/ ${mx}</span>` +
    `</div><div class="cphpbar" style="--gf:${(c.gf / mx) * 100}%"><i style="width:${pct}%"></i></div>
  <p class="mute" style="margin:0;font-size:13px">${est[2]} Gravemente` +
    ` ferido em ${c.gf}.</p>
  <div class="cpdano"><input id="cpDanoV" type="number" inputmode="numeric" min="0" placeholder="Dano" aria-label="Dano` +
    ` recebido"${RO ? ' disabled' : ''}>
   <select id="cpDanoL" aria-label="Onde acertou"${RO ? ' disabled' : ''}>` +
    `<option value="corpo">Corpo (PB ${pb('corpo')})</option><option value="cabeca">Cabeça (PB ${pb('cabeca')}, dano ×2)</option>` +
    `<option value="direto">Direto nos PV</option></select>
   <label class="cpchk"><input type="checkbox" id="cpDanoB"${RO ? ' disabled' : ''}>` +
    ` arma branca (metade da PB)</label>
   ${cpBtn('cpRecebe', 'Receber dano', '', 'btn')}${cpBtn('cpCura', 'Curar', '', 'btn ghost')}</div>
` +
    (`  <div class="row" style="gap:6px;flex-wrap:wrap">` +
      `${cpBtn('cpMorte', '💀 Resistência à Morte (' + c.rm + ')', '', 'btn sm' + (c.ferido === 'mortal' ? ' pri' : ' ghost'))}` +
      `${cpBtn('cpPv', 'Estabilizar em 1 PV', 'data-v="estab"', 'btn sm ghost')}</div>`) +
    (`</div>
 <div class="card cpbox"><h3>Armadura</h3>` +
      [
        ['cabeca', 'Cabeça'],
        ['corpo', 'Corpo']
      ]
        .map(([q, n]) => {
          const a = x.armad[q];
          return a && a.k
            ? `<div class="cpl"><span class="cpn">${n}: ${esc(a.n)}</span><b class="cpb">${a.pbAt}</b><span class="mute">/ ${a.pb}</span>` +
                `${cpBtn('cpAbl', '−1', 'data-k="' + q + '" aria-label="Desgastar a armadura de ' + n + '"', 'btn sm ghost')}` +
                `${cpBtn('cpConserta', '↺', 'data-k="' + q + '" aria-label="Consertar a armadura de ' + n + '"', 'btn sm ghost')}</div>`
            : `<div class="cpl"><span class="cpn">${n}</span><span class="mute">sem armadura</span></div>`;
        })
        .join('') +
      (c.pen ? `<p class="mute" style="margin:0;font-size:13px">Armadura pesada: ${c.pen} em REF, DES e MOV.</p>` : '') +
      `${typeof cpEscudoHTML === 'function' ? cpEscudoHTML(f) : ''}</div>
`) +
    (` </div><div class="grid">
 <div class="card cpbox"><h3>Turno</h3><div class="row" style="gap:6px;flex-wrap:wrap">` +
      `${cpBtn('cpIni', '⚡ Iniciativa (REF ' + c.at.ref + (cpIniBonus(f) ? ' +2 Kerenzikov' : '') + ')', '', 'btn pri')}` +
      `${cpBtn('cpRola', 'Evasão (' + base('evasao') + ')', 'data-k="evasao"', 'btn')}` +
      `${cpBtn('cpEncarada', '👁 Encarada (' + (c.at.cool + (+x.rep || 0)) + ')', 'title="FRI + Reputação + 1d10 contra o outro lado"', 'btn')}` +
      `${f.cp.papel && CPR.PAPEIS[f.cp.papel] ? cpBtn('cpRola', esc(CPR.PAPEIS[f.cp.papel].hab) + ' (' + x.hab + ')', 'data-k="@hab"', 'btn') : ''}</div>
`) +
    `  <p class="mute" style="margin:0;font-size:13px">MOV ${c.at.mov}: anda até ${c.at.mov * 2} m por turno (corre o dobro com a Ação de` +
    ` Correr).${c.at.ref >= 8 ? ' Com REF 8 ou mais, pode esquivar de tiros com Evasão.' : ''}</p></div>
 <div class="card cpbox">` +
    (`<h3>Ataques</h3>` +
      (x.armas.map(ataque).join('') || '<p class="mute" style="margin:0">Nenhuma arma. Adicione na aba Equipamento.</p>') +
      `${ataque(briga, -1).replace(/data-a="cpDano" data-i="-1"/, 'data-a="cpDanoBriga"')}</div>
`) +
    (` ${cpGranHTML(f)}
 <div class="card cpbox"><h3>Lesões críticas e vícios</h3>` +
      `${H.crit || '<p class="mute" style="margin:0">Nenhuma lesão crítica.</p>'}` +
      `${sel('cpCritSel', 'Lesão crítica', `<option value="">Lesão crítica…</option><optgroup label="Corpo">` + C.CRIT.corpo.map((l, i) => `<option value="corpo.${i}">${esc(l[0])}</option>`).join('') + `</optgroup>` + `<optgroup label="Cabeça">${C.CRIT.cabeca.map((l, i) => `<option value="cabeca.${i}">${esc(l[0])}</option>`).join('')}</optgroup>`, cpBtn('cpAdd', '+ Lesão', 'data-t="crit"'))}<div`) +
    (` class="row" style="gap:6px;flex-wrap:wrap">${cpBtn('cpCritRola', '🎲 Lesão no corpo', 'data-k="corpo"', 'btn sm ghost')}` +
      `${cpBtn('cpCritRola', '🎲 Lesão na cabeça', 'data-k="cabeca"', 'btn sm ghost')}</div>`) +
    `<label class="cpfx"><span>Vícios</span>${cpIn('vicios', x.vicios, { lab: 'Vícios' })}</label></div>
 ${cpAbaDoModulo('cpSaudeHTML', f, c)}
` +
    ` </div></div>`
  );
}
/* perícias: os grupos são divididos em 3 colunas de altura parecida (o maior grupo vai para a coluna mais curta) */
function cpColunas(B, n = 3) {
  const C = Array.from({ length: n }, () => ({ h: 0, L: [] }));
  B.map((b, i) => [...b, i])
    .sort((a, b) => b[0] - a[0])
    .forEach(b => {
      const c = C.reduce((m, x) => (x.h < m.h ? x : m));
      c.h += b[0];
      c.L.push(b);
    });
  return C.map(
    c =>
      `<div class="cpcol">${c.L.sort((a, b) => a[2] - b[2])
        .map(b => b[1])
        .join('')}</div>`
  ).join('');
}
/* busca de perícia na ficha */
const CPB = { q: '', desc: false };
function cpBuscaAplica() {
  const q = semAc(CPB.q.trim());
  document.querySelectorAll(':is(#v-ficha,#fichaRapB) .cpper').forEach(d => {
    let n = 0;
    d.querySelectorAll('.cpl[data-n],.cpperm').forEach(l => {
      const ok = !q || (l.dataset.n || '').includes(q) || (l.classList.contains('cpperm') && semAc(l.textContent).includes(q));
      l.hidden = !ok;
      if (ok && l.dataset.n) n++;
    });
    d.hidden = !!q && !n;
  });
  const v = document.querySelector(':is(#v-ficha,#fichaRapB) .cpvazio');
  if (v) v.hidden = !q || [...document.querySelectorAll(':is(#v-ficha,#fichaRapB) .cpper')].some(d => !d.hidden);
}
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'cpBusca') {
    CPB.q = e.target.value;
    cpBuscaAplica();
  }
});
document.addEventListener('keydown', e => {
  if (e.target && e.target.id === 'cpBusca' && e.key === 'Enter') {
    e.preventDefault();
    const b = [...document.querySelectorAll(':is(#v-ficha,#fichaRapB) .cpl[data-n]:not([hidden]) .cpn')].find(x => !x.closest('[hidden]'));
    if (b) b.click();
  }
  if (e.target && e.target.id === 'cpBusca' && e.key === 'Escape') {
    e.target.value = '';
    CPB.q = '';
    cpBuscaAplica();
  }
});
