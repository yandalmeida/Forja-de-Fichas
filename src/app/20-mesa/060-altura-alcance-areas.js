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
function efDur(s) {
  s = String(s || '');
  const m = s.match(/(\d+)\s*(rodada|min|hora)/i);
  if (!m) return null;
  return { n: +m[1] * { r: 1, m: 10, h: 600 }[m[2][0].toLowerCase()], q: 'ini', anc: 'src' };
}
