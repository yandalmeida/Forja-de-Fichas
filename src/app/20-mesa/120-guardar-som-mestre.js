function tabLinhas(h) {
  const L = [];
  String(h.linhas || '')
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean)
    .forEach(x => {
      const m = x.match(/^(\d{1,3})\s*[x×]\s+(.+)$/i);
      const p = m ? Math.max(1, Math.min(100, +m[1])) : 1,
        t = m ? m[2] : x;
      L.push({ p, t });
    });
  return L;
}
const DIN = { exp: null, expK: '', raf: 0, key: '' };
function minhaFicha() {
  const fid = (sesMembros.find(m => m.user_id === SBuser.id) || {}).ficha_id;
  return fid && fichas[fid] ? fichas[fid] : null;
}
/* ---------- tipos de dano e defesas ----------
   O tipo viaja como texto: "fogo", "cortante=8+fogo=3" quando há mais de um, e ";m" mágico, ";ms" magia. */
const TP_RX = [
  ['cortante', /\bcortantes?\b|\bcorte\b/],
  ['perfurante', /\bperfurantes?\b|\bperfuracao\b/],
  ['concussão', /\bconcussao\b|\bcontundentes?\b|\bimpacto\b/],
  ['ácido', /\bacid[oa]s?\b/],
  ['elétrico', /\beletric[oa]s?\b|\beletricidade\b|\brelampago\b/],
  ['fogo', /\bfogo\b|\bigne[oa]s?\b/],
  ['frio', /\bfrio\b|\bgelid[oa]s?\b/],
  ['energia', /\benergia\b|\benergetic[oa]s?\b/],
  ['necrótico', /\bnecrotic[oa]s?\b/],
  ['psíquico', /\bpsiquic[oa]s?\b/],
  ['radiante', /\bradiantes?\b/],
  ['trovejante', /\btrovejantes?\b|\btrovao\b|\btroante\b/],
  ['veneno', /\bveneno\b|\bvenenos[oa]s?\b/]
];
const TP_FIS = ['cortante', 'perfurante', 'concussão'];
/* tipos citados num texto, na ordem em que aparecem */
function tiposDe(tx) {
  let s = semAc(tx || '');
  if (!s) return [];
  let fora = [];
  const ex = s.match(/\b(exceto|menos)\b([^.;]*)/);
  if (ex) {
    fora = tiposDe(ex[2]);
    s = s.slice(0, ex.index);
  }
  let L;
  if (/\b(a )?todo (o )?dano\b|\btodos os (tipos|danos)\b|\bqualquer dano\b|^tod[oa]s?$/.test(s)) L = DTIPOS.slice();
  else {
    const o = [];
    TP_RX.forEach(([n, r]) => {
      const m = r.exec(s);
      if (m) o.push([m.index, n]);
    });
    const f = /\bfisic[oa]s?\b/.exec(s);
    if (f)
      TP_FIS.forEach((n, i) => {
        if (!o.some(x => x[1] === n)) o.push([f.index + i / 9, n]);
      });
    L = o.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  return L.filter(n => !fora.includes(n));
}
/* texto do tipo → {p:[[tipo,valor]], m:mágico, s:magia} */
function tipoLe(tipo) {
  const [b, fl_ = ''] = String(tipo || '').split(';'),
    [fl, ig = ''] = fl_.split('!'),
    p = [];
  if (/=/.test(b))
    b.split('+').forEach(x => {
      const [n, v] = x.split('=');
      p.push([tiposDe(n)[0] || n.trim(), Math.max(0, +v || 0)]);
    });
  else {
    const T = tiposDe(b);
    (T.length ? T : [b.trim()]).forEach(n => p.push([n, 1]));
  }
  return { p, m: /[ms]/.test(fl), s: /s/.test(fl), ig: ig.split(',').filter(Boolean) };
}
const tipoTx = tipo => {
  const q = tipoLe(tipo);
  return q.p
    .map(x => (/=/.test(String(tipo)) && q.p.length > 1 ? x[1] + ' ' + x[0] : x[0]))
    .filter(Boolean)
    .join(' + ');
};
const tipoFl = (tipo, fl) => (tipo && !/;/.test(tipo) ? tipo + ';' + fl : tipo);
/* depois de "!" vão os tipos que ignoram resistência ("*" = todos); "^fogo" = 1 no dado de fogo vale 2 */
const IGN_EL = ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'],
  ignAdep = f => (f.tl || []).filter(x => x.k === 'elemental' || x.k === 'elemental14').length;
function ignDe(f, o = {}) {
  if (!f) return '';
  const S = new Set(),
    le = tx => {
      const s = semAc(tx || '');
      if (/\bacao\b|\breacao\b|\bpontos?\b|\bpsi\b|\bgast|\brequer|\bsopro\b|\bprimeiro\b/.test(s)) return;
      const m = s.match(/ignora[mr]? (?:a |as )?resistencias?(?: a(?:o|os)? (?:dano )?([^.;:(]+))?/);
      if (!m) return;
      const T = m[1] ? tiposDe(m[1]) : [];
      if (T.length) T.forEach(n => S.add(n));
      else if (!m[1]) S.add('*');
    };
  if (o.mag && ignAdep(f))
    (f.ignE || []).slice(0, ignAdep(f)).forEach(n => {
      S.add(n);
      S.add('^' + n);
    });
  (f.tl || []).forEach(x => {
    const d = TL.T[x.k] || {},
      n = d.n || x.n || '';
    if (/^Adepto Elemental/i.test(n)) return;
    if (/^Envenenador/i.test(n)) S.add('veneno');
    else if (x.k === 'e_ofensiva') TP_FIS.forEach(k => S.add(k));
    else le(d.r);
  });
  try {
    feitosDe(f).forEach(x => le(x.t));
  } catch (e) {}
  (f.itens || []).forEach(x => {
    if (x.eq && !(itReq(x) && !x.sint)) le([x.obs, (TL.I[x.k] || {}).r].filter(Boolean).join('. '));
  });
  if (o.w) le([o.w.obs, (TL.I[o.w.k] || {}).r].filter(Boolean).join('. '));
  return S.size ? '!' + [...S].join(',') : '';
}
/* separa uma expressão por tipo: "1d8+1d6+3" com "cortante e fogo" → [[1d8+3,cortante],[1d6,fogo]] */
function partesDe(expr, tipo) {
  const T = tiposDe(tipo);
  if (T.length < 2) return [[String(expr), T[0] || tipo || '']];
  const D =
      String(expr)
        .replace(/\s+/g, '')
        .match(/[+-]?[^+-]+/g) || [],
    dd = D.filter(x => /d/i.test(x));
  if (dd.length < 2) return [[String(expr), tipo]];
  const o = T.map(() => '');
  let k = 0;
  D.forEach(x => {
    const i = /d/i.test(x) ? Math.min(k++, T.length - 1) : 0;
    o[i] += (o[i] && !/^[+-]/.test(x) ? '+' : '') + x;
  });
  return T.map((n, i) => [o[i].replace(/^\+/, ''), n]).filter(x => x[0]);
}
// minArma: piso dos dados da primeira parte (a arma), como no Combate com Armas Grandes de 2024
function rolaPartes(P, crit, fl, minArma) {
  const um = tipoLe('x;' + (fl || '')).ig,
    R_ = P.map(([e, n], i) => {
      const r = rollExpr(e, crit, Math.max(um.includes('^' + (tiposDe(n)[0] || '')) ? 2 : 0, i === 0 ? +minArma || 0 : 0));
      if (r.total < 0) r.total = 0;
      return { r, n };
    }),
    soma = {};
  let sem = 0;
  R_.forEach(({ r, n }) => {
    const T = tiposDe(n),
      v = r.total;
    if (!T.length) {
      sem += v;
      return;
    }
    T.forEach((t, i) => {
      soma[t] = (soma[t] || 0) + (i ? Math.floor(v / T.length) : v - Math.floor(v / T.length) * (T.length - 1));
    });
  });
  const tot = R_.reduce((a, x) => a + x.r.total, 0),
    ks = Object.keys(soma);
  return {
    total: Math.max(0, tot),
    norm: Math.max(
      0,
      R_.reduce((a, x) => a + x.r.norm, 0)
    ),
    det: R_.map(x => x.r.det + (R_.length > 1 && x.n ? ' ' + tipoTx(x.n) : '')).join(' + '),
    nat: R_[0] && R_[0].r.nat,
    tipo:
      (ks.length > 1 || (ks.length && sem > 0)
        ? ks
            .map(k => k + '=' + Math.max(0, soma[k]))
            .concat(sem > 0 ? ['outro=' + sem] : [])
            .join('+')
        : ks[0] || '') + (fl ? ';' + fl : '')
  };
}
/* lê um texto e acha resistências, imunidades e vulnerabilidades.
   sit = depende de ação, forma ou duração (começa desligada) · esc = falta escolher o tipo */
function defTexto(tx) {
  const s = semAc(tx || ''),
    O = [];
  if (!/resist|imun|vulner/.test(s)) return O;
  const sit =
    /\bacao\b|\breacao\b|\benquanto\b|\bfuria\b|\bminutos?\b|\b\d+ h(ora)?s?\b|\bhora\b|\brodadas?\b|\bforma\b|\bgast[ao]|\bpontos?\b|\btransform|\bao entrar\b|\bdurante\b|\bdia\b/.test(
      s
    ) && !/(resistencia|imunidade)[^.]*sempre ativa/.test(s);
  const re = /\b(resistente|resistencias?|imunes?|imunidades?|vulnerave(?:l|is)|vulnerabilidades?) (?:a|ao|aos|as) /g;
  let m;
  while ((m = re.exec(s))) {
    const antes = s.slice(Math.max(0, m.index - 26), m.index);
    if (/ignora[mr]? (a |o )?$|\bsem (a )?$|\bda(r)? (uma )?$|\bperde (a )?$|\bmesma $|\bdescobre[^.]*$|\bpiora (a )?$|\btrata $/.test(antes)) continue;
    let b = s.slice(m.index + m[0].length).split(/[.;:(]/)[0];
    b = b
      .split(/,? (?:e )?(?:resisten|imun|vulner)/)[0]
      .split(
        /,? e (?:a condicao|vantag|profic|\+|fala|voo|reac|estabil|encerr|pv|reflet|apag|idiom|dano extra|devolve|bonus|cura|natac|encanta|rola)|, vantag|, voo| para /
      )[0];
    const tp = m[1][0] === 'r' ? 'res' : m[1][0] === 'i' ? 'imu' : 'vul',
      nm = /nao[- ]magic|mundan/.test(b),
      sp = /dano d(e|as) magias?|\bdano delas\b/.test(b),
      an = /^[^]*$/.test(b) && /ingerid|lendari|armadilha/.test(b);
    if (an || (/reacao( \+ [^:]*)?:/.test(s) && /^dano( |$)|tipo/.test(b))) continue;
    let t = tiposDe(b);
    if (/quase tod/.test(b)) t = DTIPOS.filter(n => n !== 'energia');
    let op = null;
    if (t.length > 1 && / ou /.test(b)) {
      op = t;
      t = [];
    }
    if (!t.length && (sp || (nm && /^dano/.test(b)))) t = DTIPOS.slice();
    const esc = !!op || (!t.length && /\belementos?\b|\btipos?\b|\bterreno\b|^dano( |$)/.test(b) && tp !== 'vul' && !/encant|leitura|magia/.test(b));
    if (t.length || esc) O.push({ tp, t, nm, sp, sit, esc, op, n: /dois tipos/.test(b) ? 2 : 1 });
  }
  return O;
}
/* todas as defesas da ficha, com a origem. f.defE guarda liga/desliga e tipos escolhidos; f.defM, as criadas à mão */
function defFicha(f) {
  const L = [],
    E_ = f.defE || {},
    vis = new Set(),
    add = (k, n, o) => {
      const e = E_[k] || {};
      const t = e.t && e.t.length ? e.t : o.t,
        ch = o.tp + '|' + t.join() + '|' + (o.nm ? 1 : 0) + (o.sp ? 1 : 0);
      if (!o.esc && !o.sit && !o.man && t.length && vis.has(ch) && e.on === undefined) return;
      vis.add(ch);
      L.push({ ...o, k, n, t, on: o.fur !== undefined ? o.fur : e.on !== undefined ? !!e.on : !o.sit });
    };
  const T = trOf(f) || {},
    sp = spOf(f);
  {
    const r = resEsp(f, T).flatMap(tiposDe),
      i = [...(T.imu || []), ...((tfAtiva(f) || {}).imu || [])].flatMap(tiposDe);
    if (r.length) add('esp.r', sp.n, { tp: 'res', t: [...new Set(r)] });
    if (i.length) add('esp.i', sp.n, { tp: 'imu', t: [...new Set(i)] });
  }
  const lv = nvF(f),
    fur = !!(f.dmgX || {}).furia;
  // Fúria do Selvagem, Urso (bárbaro do Coração Selvagem): resistência a tudo menos energia, necrótico, psíquico e radiante
  if (fur && f.feraFuria === 'urso')
    add('fera.urso', 'Fúria do Selvagem (Urso)', {
      tp: 'res',
      t: DTIPOS.filter(x => !['energia', 'necrótico', 'psíquico', 'radiante'].includes(x)),
      fur: true
    });
  (T.tr || []).forEach(x => {
    if (x[2] > lv) return;
    const k = 'e:' + f.especie + ':' + x[0];
    if (feDe(f, k).off) return;
    const tx = (f.txt || {})[k];
    defTexto(tx != null ? tx : x[1]).forEach((o, j) => {
      const ja = L.find(z => z.k === (o.tp === 'res' ? 'esp.r' : 'esp.i'));
      if (o.t.length && !(ja && o.t.every(n => ja.t.includes(n)))) add('tr.' + k + j, feDe(f, k).n || x[0], o);
    });
  });
  (f.classes || []).forEach(x => {
    for (let i = 1; i <= Math.min(30, +x.n || 0); i++) {
      let Z;
      try {
        Z = doNivelF(f, x, i);
      } catch (e) {
        break;
      }
      Z.forEach(z =>
        defTexto(z.t).forEach((o, j) => {
          const ehF = /^furia$/.test(semAc(z.n));
          add(z.k + '.' + j, z.n, ehF && o.tp === 'res' ? { ...o, fur } : o);
        })
      );
    }
  });
  (f.feats || []).forEach((z, i) => {
    if (z && feVale(f, z)) defTexto(z.t).forEach((o, j) => add('ft.' + semAc(z.n) + j, z.n, o));
  });
  (f.tl || []).forEach(t => {
    const d = TL.T[t.k];
    defTexto(t.rx != null ? t.rx : d && d.r).forEach((o, j) => add('tl.' + t.k + j, (d && d.n) || t.n, o));
  });
  const item = (x, n, fx, tx, k) => {
    if (fx) {
      if (fx.res) add(k + 'r', n, { tp: 'res', t: tiposDe(fx.res) });
      if (fx.imu) add(k + 'i', n, { tp: 'imu', t: tiposDe(fx.imu) });
    }
    defTexto(tx).forEach((o, j) => add(k + j, n, o));
  };
  (f.itens || []).forEach(x => {
    const d = TL.I[x.k] || {};
    if (x.eq && !(itReq(x) && !x.sint)) item(x, x.n, itFx(x), [x.obs, d.r].filter(Boolean).join('. '), 'it.' + semAc(x.n));
  });
  (f.armas || []).forEach(a => {
    if (a.ativa !== false && sOk(a)) item(a, a.nome, a.fx, a.obs, 'ar.' + semAc(a.nome));
  });
  defUso(f).forEach(d => {
    if (sOk(d)) item(d, d.n, d.fx, d.obs, 'df.' + semAc(d.n));
  });
  if (f.resX) add('resx', 'Anotadas na ficha', { tp: 'res', t: tiposDe(f.resX) });
  (f.defM || []).forEach(o => add('m.' + o.id, o.n || 'Criada por você', { tp: o.tp, t: o.t || [], nm: o.nm, man: o.id }));
  return L;
}
/* lista de monstro ou token: "fogo; concussão e cortante não mágicos" */
function redPesada(f, c, tipo) {
  const a = ARM[f.armadura];
  if (!a || a[2] !== 'p') return 0;
  const q = tipoLe(tipo);
  if (!q.p.length || !q.p.every(x => TP_FIS.includes(x[0]))) return 0;
  if (temTal(f, ['mestrepesada'])) return c.pb;
  return temTal(f, ['mestrepesada14']) && !q.m ? 3 : 0;
}
/* painel na aba Combate */
const DEF_N = { res: 'Resistência', imu: 'Imunidade', vul: 'Vulnerabilidade' },
  defTp = x =>
    x.t.length === DTIPOS.length
      ? 'todo dano'
      : TP_FIS.every(n => x.t.includes(n))
        ? ['dano físico', ...x.t.filter(n => !TP_FIS.includes(n))].join(', ')
        : x.t.join(', ');
const MAG_DEFESC = { 'proteção contra energia': ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'] },
  TP_CAOS = ['ácido', 'frio', 'fogo', 'energia', 'elétrico', 'veneno', 'psíquico', 'trovejante'];
function tipoPergunta(d) {
  if (!d) return null;
  const O_ = magOp(d);
  if (O_) return Object.keys(O_.op);
  const n = d.n.toLowerCase();
  if (MAG_DEFESC[n]) return MAG_DEFESC[n];
  if (d.dado && /escolhid/i.test(d.tipo || '')) {
    const L = tiposDe(d.res);
    return L.length > 1 ? L : ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante', 'veneno', 'radiante', 'necrótico', 'psíquico'];
  }
  return null;
}
const tipoSel = id =>
  `<select id="${id}" aria-label="Tipo do dano"><option value="">Tipo: qualquer</option>${DTIPOS.map(t => `<option>${t}</option>`).join('')}</select>`;
