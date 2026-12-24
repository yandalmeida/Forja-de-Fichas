function tabelaLinhas(h) {
  const lista = [];
  String(h.linhas || '')
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean)
    .forEach(x => {
      const m = x.match(/^(\d{1,3})\s*[x×]\s+(.+)$/i);
      const p = m ? Math.max(1, Math.min(100, +m[1])) : 1,
        t = m ? m[2] : x;
      lista.push({ p, t });
    });
  return lista;
}
const LUZ_DINAMICA = { exp: null, expK: '', raf: 0, key: '' };
function minhaFicha() {
  const fid = (membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id;
  return fid && fichas[fid] ? fichas[fid] : null;
}
/* ---------- tipos de dano e defesas ----------
   O tipo viaja como texto: "fogo", "cortante=8+fogo=3" quando há mais de um, e ";m" mágico, ";ms" magia. */
const TIPOS_DE_DANO_NO_TEXTO = [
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
const DANOS_FISICOS = ['cortante', 'perfurante', 'concussão'];
/* tipos citados num texto, na ordem em que aparecem */
function tiposDe(tx) {
  let s = tiraAcentos(tx || '');
  if (!s) return [];
  let fora = [];
  const ex = s.match(/\b(exceto|menos)\b([^.;]*)/);
  if (ex) {
    fora = tiposDe(ex[2]);
    s = s.slice(0, ex.index);
  }
  let L;
  if (/\b(a )?todo (o )?dano\b|\btodos os (tipos|danos)\b|\bqualquer dano\b|^tod[oa]s?$/.test(s)) L = TIPOS_DE_DANO.slice();
  else {
    const o = [];
    TIPOS_DE_DANO_NO_TEXTO.forEach(([n, r]) => {
      const m = r.exec(s);
      if (m) o.push([m.index, n]);
    });
    const f = /\bfisic[oa]s?\b/.exec(s);
    if (f)
      DANOS_FISICOS.forEach((n, i) => {
        if (!o.some(x => x[1] === n)) o.push([f.index + i / 9, n]);
      });
    L = o.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  return L.filter(n => !fora.includes(n));
}
/* texto do tipo → {p:[[tipo,valor]], m:mágico, s:magia} */
function leTipoDeDano(tipo) {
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
const textoDoTipoDeDano = tipo => {
  const q = leTipoDeDano(tipo);
  return q.p
    .map(x => (/=/.test(String(tipo)) && q.p.length > 1 ? x[1] + ' ' + x[0] : x[0]))
    .filter(Boolean)
    .join(' + ');
};
const comMarcaNoTipo = (tipo, fl) => (tipo && !/;/.test(tipo) ? tipo + ';' + fl : tipo);
/* depois de "!" vão os tipos que ignoram resistência ("*" = todos); "^fogo" = 1 no dado de fogo vale 2 */
const comIgnoradosNoTipo = (tipo, ig) => (!tipo || !ig ? tipo : !/;/.test(tipo) ? tipo + ';!' + ig : tipo + (/!/.test(tipo) ? ',' : '!') + ig);
const ELEMENTOS_DO_ADEPTO = ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'],
  ignoraPorAdepto = f => (f.tl || []).filter(x => x.k === 'elemental' || x.k === 'elemental14').length;
function defesasIgnoradas(ficha, o = {}) {
  if (!ficha) return '';
  const S = new Set(),
    le = tx => {
      const s = tiraAcentos(tx || '');
      if (/\bacao\b|\breacao\b|\bpontos?\b|\bpsi\b|\bgast|\brequer|\bsopro\b|\bprimeiro\b/.test(s)) return;
      const m = s.match(/ignora[mr]? (?:a |as )?resistencias?(?: a(?:o|os)? (?:dano )?([^.;:(]+))?/);
      if (!m) return;
      const T = m[1] ? tiposDe(m[1]) : [];
      if (T.length) T.forEach(n => S.add(n));
      else if (!m[1]) S.add('*');
    };
  if (o.mag && ignoraPorAdepto(ficha))
    (ficha.ignE || []).slice(0, ignoraPorAdepto(ficha)).forEach(n => {
      S.add(n);
      S.add('^' + n);
    });
  (ficha.tl || []).forEach(talento => {
    const d = TALENTOS_E_ITENS.T[talento.k] || {},
      n = d.n || talento.n || '';
    if (/^Adepto Elemental/i.test(n)) return;
    if (/^Envenenador/i.test(n)) S.add('veneno');
    else if (talento.k === 'e_ofensiva') DANOS_FISICOS.forEach(k => S.add(k));
    else le(d.r);
  });
  try {
    opcoesDeFeitico(ficha).forEach(x => le(x.t));
  } catch (e) {}
  (ficha.itens || []).forEach(x => {
    if (x.eq && !(pedeSintonia(x) && !x.sint)) le([x.obs, (TALENTOS_E_ITENS.I[x.k] || {}).r].filter(Boolean).join('. '));
  });
  if (o.w) le([o.w.obs, (TALENTOS_E_ITENS.I[o.w.k] || {}).r].filter(Boolean).join('. '));
  return S.size ? '!' + [...S].join(',') : '';
}
/* separa uma expressão por tipo: "1d8+1d6+3" com "cortante e fogo" → [[1d8+3,cortante],[1d6,fogo]] */
function partesDoDano(expr, tipo) {
  const tipos = tiposDe(tipo);
  if (tipos.length < 2) return [[String(expr), tipos[0] || tipo || '']];
  const D =
      String(expr)
        .replace(/\s+/g, '')
        .match(/[+-]?[^+-]+/g) || [],
    dd = D.filter(x => /d/i.test(x));
  if (dd.length < 2) return [[String(expr), tipo]];
  const o = tipos.map(() => '');
  let k = 0;
  D.forEach(x => {
    const i = /d/i.test(x) ? Math.min(k++, tipos.length - 1) : 0;
    o[i] += (o[i] && !/^[+-]/.test(x) ? '+' : '') + x;
  });
  return tipos.map((n, i) => [o[i].replace(/^\+/, ''), n]).filter(x => x[0]);
}
// minArma: piso dos dados da primeira parte (a arma), como no Combate com Armas Grandes de 2024
function rolaPartes(P, crit, fl, minArma) {
  const um = leTipoDeDano('x;' + (fl || '')).ig,
    R_ = P.map(([e, tipo], i) => {
      const r = rolaExpressao(e, crit, Math.max(um.includes('^' + (tiposDe(tipo)[0] || '')) ? 2 : 0, i === 0 ? +minArma || 0 : 0));
      if (r.total < 0) r.total = 0;
      return { r, n: tipo };
    }),
    soma = {};
  let sem = 0;
  R_.forEach(({ r, n }) => {
    const tipos = tiposDe(n),
      v = r.total;
    if (!tipos.length) {
      sem += v;
      return;
    }
    tipos.forEach((t, i) => {
      soma[t] = (soma[t] || 0) + (i ? Math.floor(v / tipos.length) : v - Math.floor(v / tipos.length) * (tipos.length - 1));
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
    det: R_.map(x => x.r.det + (R_.length > 1 && x.n ? ' ' + textoDoTipoDeDano(x.n) : '')).join(' + '),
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
function defesasNoTexto(tx) {
  const busca = tiraAcentos(tx || ''),
    O = [];
  if (!/resist|imun|vulner/.test(busca)) return O;
  const sit =
    /\bacao\b|\breacao\b|\benquanto\b|\bfuria\b|\bminutos?\b|\b\d+ h(ora)?s?\b|\bhora\b|\brodadas?\b|\bforma\b|\bgast[ao]|\bpontos?\b|\btransform|\bao entrar\b|\bdurante\b|\bdia\b/.test(
      busca
    ) && !/(resistencia|imunidade)[^.]*sempre ativa/.test(busca);
  const re = /\b(resistente|resistencias?|imunes?|imunidades?|vulnerave(?:l|is)|vulnerabilidades?) (?:a|ao|aos|as) /g;
  let m;
  while ((m = re.exec(busca))) {
    const antes = busca.slice(Math.max(0, m.index - 26), m.index);
    if (/ignora[mr]? (a |o )?$|\bsem (a )?$|\bda(r)? (uma )?$|\bperde (a )?$|\bmesma $|\bdescobre[^.]*$|\bpiora (a )?$|\btrata $/.test(antes)) continue;
    let b = busca.slice(m.index + m[0].length).split(/[.;:(]/)[0];
    b = b
      .split(/,? (?:e )?(?:resisten|imun|vulner)/)[0]
      .split(
        /,? e (?:a condicao|vantag|profic|\+|fala|voo|reac|estabil|encerr|pv|reflet|apag|idiom|dano extra|devolve|bonus|cura|natac|encanta|rola)|, vantag|, voo| para /
      )[0];
    const tipo = m[1][0] === 'r' ? 'res' : m[1][0] === 'i' ? 'imu' : 'vul',
      nome = /nao[- ]magic|mundan/.test(b),
      sp = /dano d(e|as) magias?|\bdano delas\b/.test(b),
      an = /^[^]*$/.test(b) && /ingerid|lendari|armadilha/.test(b);
    if (an || (/reacao( \+ [^:]*)?:/.test(busca) && /^dano( |$)|tipo/.test(b))) continue;
    let t = tiposDe(b);
    if (/quase tod/.test(b)) t = TIPOS_DE_DANO.filter(n => n !== 'energia');
    let op = null;
    if (t.length > 1 && / ou /.test(b)) {
      op = t;
      t = [];
    }
    if (!t.length && (sp || (nome && /^dano/.test(b)))) t = TIPOS_DE_DANO.slice();
    const esc = !!op || (!t.length && /\belementos?\b|\btipos?\b|\bterreno\b|^dano( |$)/.test(b) && tipo !== 'vul' && !/encant|leitura|magia/.test(b));
    if (t.length || esc) O.push({ tp: tipo, t, nm: nome, sp, sit, esc, op, n: /dois tipos/.test(b) ? 2 : 1 });
  }
  return O;
}
/* todas as defesas da ficha, com a origem. f.defE guarda liga/desliga e tipos escolhidos; f.defM, as criadas à mão */
function defesasDaFicha(ficha) {
  const lista = [],
    E_ = ficha.defE || {},
    vis = new Set(),
    add = (k, n, o) => {
      const e = E_[k] || {};
      const t = e.t && e.t.length ? e.t : o.t,
        ch = o.tp + '|' + t.join() + '|' + (o.nm ? 1 : 0) + (o.sp ? 1 : 0);
      if (!o.esc && !o.sit && !o.man && t.length && vis.has(ch) && e.on === undefined) return;
      vis.add(ch);
      lista.push({ ...o, k, n, t, on: o.fur !== undefined ? o.fur : e.on !== undefined ? !!e.on : !o.sit });
    };
  const tracos = tracosDe(ficha) || {},
    especie = especieDe(ficha);
  {
    const r = recursosDaEspecie(ficha, tracos).flatMap(tiposDe),
      i = [...(tracos.imu || []), ...((transformacaoAtiva(ficha) || {}).imu || [])].flatMap(tiposDe);
    if (r.length) add('esp.r', especie.n, { tp: 'res', t: [...new Set(r)] });
    if (i.length) add('esp.i', especie.n, { tp: 'imu', t: [...new Set(i)] });
  }
  const nivel = nivelDaFicha(ficha),
    fur = !!(ficha.dmgX || {}).furia;
  // Fúria do Selvagem, Urso (bárbaro do Coração Selvagem): resistência a tudo menos energia, necrótico, psíquico e radiante
  if (fur && ficha.feraFuria === 'urso')
    add('fera.urso', 'Fúria do Selvagem (Urso)', {
      tp: 'res',
      t: TIPOS_DE_DANO.filter(x => !['energia', 'necrótico', 'psíquico', 'radiante'].includes(x)),
      fur: true
    });
  // Totem do Urso (bárbaro Totêmico de 2014, escolha 'totem'): em fúria, resistência a tudo menos psíquico
  if (typeof totemEmFuria === 'function' && totemEmFuria(ficha, 'urso'))
    add('totem.urso', 'Espírito Totêmico (Urso)', { tp: 'res', t: TIPOS_DE_DANO.filter(x => x !== 'psíquico'), fur: true });
  (tracos.tr || []).forEach(x => {
    if (x[2] > nivel) return;
    const k = 'e:' + ficha.especie + ':' + x[0];
    if (edicaoDaCaracteristica(ficha, k).off) return;
    const tx = (ficha.txt || {})[k];
    defesasNoTexto(tx != null ? tx : x[1]).forEach((o, j) => {
      const ja = lista.find(z => z.k === (o.tp === 'res' ? 'esp.r' : 'esp.i'));
      if (o.t.length && !(ja && o.t.every(n => ja.t.includes(n)))) add('tr.' + k + j, edicaoDaCaracteristica(ficha, k).n || x[0], o);
    });
  });
  (ficha.classes || []).forEach(classe => {
    for (let i = 1; i <= Math.min(30, +classe.n || 0); i++) {
      let Z;
      try {
        Z = doNivelF(ficha, classe, i);
      } catch (e) {
        break;
      }
      Z.forEach(z =>
        defesasNoTexto(z.t).forEach((o, j) => {
          const ehF = /^furia$/.test(tiraAcentos(z.n));
          add(z.k + '.' + j, z.n, ehF && o.tp === 'res' ? { ...o, fur } : o);
        })
      );
    }
  });
  (ficha.feats || []).forEach((z, i) => {
    if (z && caracteristicaVale(ficha, z)) defesasNoTexto(z.t).forEach((o, j) => add('ft.' + tiraAcentos(z.n) + j, z.n, o));
  });
  (ficha.tl || []).forEach(t => {
    const d = TALENTOS_E_ITENS.T[t.k];
    defesasNoTexto(t.rx != null ? t.rx : d && d.r).forEach((o, j) => add('tl.' + t.k + j, (d && d.n) || t.n, o));
  });
  const item = (x, n, fx, texto, k) => {
    if (fx) {
      if (fx.res) add(k + 'r', n, { tp: 'res', t: tiposDe(fx.res) });
      if (fx.imu) add(k + 'i', n, { tp: 'imu', t: tiposDe(fx.imu) });
    }
    defesasNoTexto(texto).forEach((o, j) => add(k + j, n, o));
  };
  (ficha.itens || []).forEach(x => {
    const d = TALENTOS_E_ITENS.I[x.k] || {};
    if (x.eq && !(pedeSintonia(x) && !x.sint)) item(x, x.n, efeitosDoItem(x), [x.obs, d.r].filter(Boolean).join('. '), 'it.' + tiraAcentos(x.n));
  });
  (ficha.armas || []).forEach(a => {
    if (a.ativa !== false && itemFunciona(a)) item(a, a.nome, a.fx, a.obs, 'ar.' + tiraAcentos(a.nome));
  });
  defesasEmUso(ficha).forEach(d => {
    if (itemFunciona(d)) item(d, d.n, d.fx, d.obs, 'df.' + tiraAcentos(d.n));
  });
  if (ficha.resX) add('resx', 'Anotadas na ficha', { tp: 'res', t: tiposDe(ficha.resX) });
  (ficha.defM || []).forEach(o => add('m.' + o.id, o.n || 'Criada por você', { tp: o.tp, t: o.t || [], nm: o.nm, man: o.id }));
  return lista;
}
/* lista de monstro ou token: "fogo; concussão e cortante não mágicos" */
const defesaLista = (tx, tipo, n) =>
  String(tx || '')
    .split(/[;.]/)
    .filter(x => x.trim() && !/empunhad/i.test(x))
    .map(x => ({ tp: tipo, t: tiposDe(x), nm: /n[ãa]o[- ]m[áa]gic/i.test(x), n, on: true }))
    .filter(x => x.t.length);
function defesasDoToken(token) {
  const info = infoDoToken(token),
    dados = (token && token.dados) || {},
    L = token && token.x != null ? auraDefesa(token) : [];
  if (info.f) L.push(...defesasDaFicha(info.f).filter(x => x.on));
  else if (info.mon) ['res', 'imu', 'vul'].forEach(k => L.push(...defesaLista(info.mon[k], k, '')));
  ['res', 'imu', 'vul'].forEach(k => L.push(...defesaLista(dados[k], k, '')));
  efeitosDoToken(token).forEach(e => {
    ['res', 'imu', 'vul'].forEach(k => {
      if (e[k]) L.push({ tp: k, t: tiposDe(e[k]), n: e.n, on: true });
    });
  });
  if (info.cond.includes('petrificado')) {
    L.push({ tp: 'res', t: TIPOS_DE_DANO, n: 'Petrificado', on: true });
    if (regraDe(token) === '2014') L.push({ tp: 'imu', t: ['veneno'], n: 'Petrificado', on: true });
  }
  return L;
}
/* dano depois das defesas: {v, txt, m}. Cada tipo é calculado em separado; resistência e vulnerabilidade não acumulam com elas mesmas */
function danoDepoisDasDefesas(L, tipo, v) {
  const q = leTipoDeDano(tipo),
    S = q.p.reduce((a, x) => a + x[1], 0) || 1,
    texto = [];
  let falta = v,
    out = 0;
  const bate = (x, n) => x.t.includes(n) && !(x.nm && q.m) && !(x.sp && !q.s);
  q.p.forEach(([n, p], i) => {
    const a = i === q.p.length - 1 ? falta : Math.min(falta, Math.round((v * p) / S));
    falta -= a;
    const g = k => L.find(x => x.tp === k && bate(x, n)),
      de = x => (x && x.n ? ' (' + x.n + ')' : ''),
      im = g('imu'),
      re0 = g('res'),
      ig = q.ig.includes('*') || q.ig.includes(n),
      re = ig ? null : re0,
      vu = g('vul');
    if (ig && re0 && !im) texto.push((q.p.length > 1 ? n + ': ' : '') + 'ignora resistência');
    let r = a;
    if (im) {
      r = 0;
      texto.push((q.p.length > 1 ? n + ': ' : '') + 'imune' + de(im));
    } else {
      if (re) {
        r = Math.floor(r / 2);
        texto.push((q.p.length > 1 ? n + ': ' : '') + 'resistência' + de(re));
      }
      if (vu) {
        r *= 2;
        texto.push((q.p.length > 1 ? n + ': ' : '') + 'vulnerável' + de(vu));
      }
    }
    out += r;
  });
  return { v: out, txt: texto.join(' · '), mudou: out !== v || texto.length > 0 };
}
/* Mestre em Armadura Pesada: só dano físico, vestindo armadura pesada */
function redPesada(ficha, contas, tipo) {
  const a = ARMADURAS[ficha.armadura];
  if (!a || a[2] !== 'p') return 0;
  const q = leTipoDeDano(tipo);
  if (!q.p.length || !q.p.every(x => DANOS_FISICOS.includes(x[0]))) return 0;
  if (temTalento(ficha, ['mestrepesada'])) return contas.pb;
  return temTalento(ficha, ['mestrepesada14']) && !q.m ? 3 : 0;
}
/* painel na aba Combate */
const NOME_DA_DEFESA = { res: 'Resistência', imu: 'Imunidade', vul: 'Vulnerabilidade' },
  textoDosTiposDeDano = x =>
    x.t.length === TIPOS_DE_DANO.length
      ? 'todo dano'
      : DANOS_FISICOS.every(n => x.t.includes(n))
        ? ['dano físico', ...x.t.filter(n => !DANOS_FISICOS.includes(n))].join(', ')
        : x.t.join(', ');
function defesaPainel(ficha) {
  const L = defesasDaFicha(ficha),
    on = L.filter(x => x.on && x.t.length),
    ro = soLeitura && ficha.id === ID_SO_LEITURA,
    res = k => [...new Set(on.filter(x => x.tp === k).map(x => textoDosTiposDeDano(x) + (x.nm ? ' não mágico' : '') + (x.sp ? ' de magias' : '')))].join(', ');
  const resumo = ['res', 'imu', 'vul']
    .filter(res)
    .map(k => NOME_DA_DEFESA[k] + ': ' + res(k))
    .join(' · ');
  return (
    `<details class="pvmax defd"${window._defOpen ? ' open' : ''}><summary>🛡 Defesas contra dano ` +
    (resumo ? `<span style="color:var(--gold)">· ${esc(resumo)}</span>` : '<span class="mute">(nenhuma)</span>') +
    (ignoraPorAdepto(ficha) > (ficha.ignE || []).length ? ' <span style="color:var(--acc)">· ⚠ escolha o tipo do Adepto Elemental</span>' : '') +
    `</summary>` +
    (`<p class="mute" style="font-size:13px;margin:6px 0">O dano recebido na mesa já entra com estes cortes. As que dependem de ação, forma` +
      ` ou duração começam desligadas: ligue quando valerem.</p>`) +
    (`<div style="display:grid;gap:8px">` +
      (L.map(
        x =>
          `<div class="defl"><button class="chip${x.on ? ' on' : ''}" data-a="defliga" data-v="${esc(x.k)}" aria-pressed="${x.on}"` +
          `${ro || (x.fur !== undefined && false) ? ' disabled' : ''}>${x.on ? '✓ ' : ''}${NOME_DA_DEFESA[x.tp]}${x.t.length ? ': ' + esc(textoDosTiposDeDano(x)) : ''}` +
          `${x.nm ? ' (não mágico)' : ''}${x.sp ? ' (só de magias)' : ''}</button>` +
          (` <small class="mute">${esc(x.n)}` +
            (x.fur !== undefined ? ' · junto com o bônus de Fúria' : x.sit && !x.on ? ' · ligue quando valer' : '') +
            `</small>` +
            (x.man && !ro ? `<button class="x" data-a="defapaga" data-v="${esc(x.man)}" aria-label="Apagar ${esc(x.n)}">×</button>` : '') +
            ((x.esc || ((ficha.defE || {})[x.k] && ficha.defE[x.k].t)) && !ro
              ? `<div class="chips" style="margin-top:4px">` +
                (x.t.length ? '' : '<span style="color:var(--acc);font-size:13px">⚠ escolha o tipo:</span>') +
                (x.op || TIPOS_DE_DANO)
                  .map(
                    n =>
                      `<button class="chip${x.t.includes(n) ? ' on' : ''}" data-a="deftipo" data-v="${esc(x.k)}" data-k="${n}" data-n="${x.esc ? x.n2 || 1 : 1}"` +
                      ` style="min-height:28px;font-size:12px">${n}</button>`
                  )
                  .join('') +
                `</div>`
              : '') +
            `</div>`)
      ).join('') || '<p class="mute" style="margin:0;font-size:13px">Nada encontrado nas características, ' + 'espécie, talentos e itens em uso.</p>') +
      `</div>` +
      `${(() => {
        const t = !ro && tokenDaFichaAberta(),
          A_ = t ? auraDefesa(t) : [];
        return A_.length
          ? `<p style="margin:8px 0 0;font-size:14px">✨ <b>De auras por perto:</b> ` +
              A_.map(x => esc(NOME_DA_DEFESA[x.tp].toLowerCase() + ' a ' + textoDosTiposDeDano(x) + (x.sp ? ' (só de magias)' : '') + ' · ' + x.n)).join('; ') +
              `</p>`
          : '';
      })()}` +
      `${ignoraPainel(ficha, ro)}` +
      (ro ? '' : '<button class="btn sm" data-a="defnova2" style="margin-top:8px">+ Defesa</button>') +
      `</details>`)
  );
}
function ignoraPainel(ficha, ro) {
  const n = ignoraPorAdepto(ficha),
    S = (ficha.ignE || []).slice(0, n),
    o = leTipoDeDano('x;' + defesasIgnoradas(ficha)).ig.filter(x => x[0] !== '^');
  return (
    (n
      ? `<div style="margin-top:10px"><b>🔥 Adepto Elemental</b><p class="mute" style="font-size:13px;margin:2px 0 6px">` +
        (S.length
          ? 'Suas magias ignoram resistência a este tipo, e 1 no dado vale 2.'
          : '<span style="color:var(--acc)">⚠ Escolha o tipo' + (n > 1 ? ' (' + n + ')' : '') + ' para o talento funcionar.</span>') +
        `</p>` +
        (`<div class="chips">` +
          ELEMENTOS_DO_ADEPTO.map(
            t =>
              `<button class="chip${S.includes(t) ? ' on' : ''}" data-a="ignel" data-v="${t}" aria-pressed="${S.includes(t)}"${ro ? ' disabled' : ''}>${t}</button>`
          ).join('') +
          `</div>`) +
        `</div>`
      : '') +
    (o.length
      ? `<p style="margin:8px 0 0;font-size:14px">🗡 <b>Seu dano ignora resistência a:</b> ${esc(o.includes('*') ? 'todo dano' : o.join(', '))}</p>`
      : '')
  );
}
const MAGIA_DEFESC = { 'proteção contra energia': ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'] },
  PASSAGEM_CAOS = ['ácido', 'frio', 'fogo', 'energia', 'elétrico', 'veneno', 'psíquico', 'trovejante'];
function tipoPergunta(magiaDoLivro) {
  if (!magiaDoLivro) return null;
  const O_ = magiaOp(magiaDoLivro);
  if (O_) return Object.keys(O_.op);
  const n = magiaDoLivro.n.toLowerCase();
  if (MAGIA_DEFESC[n]) return MAGIA_DEFESC[n];
  if (magiaDoLivro.dado && /escolhid/i.test(magiaDoLivro.tipo || '')) {
    const L = tiposDe(magiaDoLivro.res);
    return L.length > 1 ? L : ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante', 'veneno', 'radiante', 'necrótico', 'psíquico'];
  }
  return null;
}
const tipoSelecionado = id =>
  `<select id="${id}" aria-label="Tipo do dano"><option value="">Tipo: qualquer</option>${TIPOS_DE_DANO.map(t => `<option>${t}</option>`).join('')}</select>`;
