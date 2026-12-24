/* ---- entender ---- */
const primeiroNumero = v => {
  const m = String(v == null ? '' : v)
    .replace('−', '-')
    .match(/[+-]?\d+/);
  return m ? +m[0] : null;
};
const temPalavra = (t, w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9])').test(t);
/* acha um nome num texto: dicionário em inglês e nomes do site; ganha o mais comprido */
function achaNoTexto(txt, L) {
  const busca = tiraAcentos(txt);
  let m = null;
  L.forEach(([n, k]) => {
    const s = tiraAcentos(n);
    if (s.length < 3 || !temPalavra(busca, s)) return;
    if (!m || s.length > m.n) m = { k, n: s.length, ex: s === busca.trim() };
  });
  return m;
}
function achaSubclasse(c, txt, sis) {
  if (!txt || !c) return '';
  const f = { sis, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) },
    K = Object.keys(REGRAS_DND.SUB[c] || {}).filter(k => pacoteLiberado(f, REGRAS_DND.SUB[c][k])),
    base = k => k.replace(/^[a-z]+\d*_/, '').replace(/24$/, ''),
    b = achaNoTexto(
      txt,
      (PI_SUB[c] || '')
        .split('|')
        .filter(Boolean)
        .map(x => x.split('='))
    );
  const of = K.sort(
    (x, y) =>
      (seloDe(REGRAS_DND.SUB[c][x].pk) === 'of' ? 0 : 1) - (seloDe(REGRAS_DND.SUB[c][y].pk) === 'of' ? 0 : 1) || (/_/.test(x) ? 1 : 0) - (/_/.test(y) ? 1 : 0)
  );
  if (b) {
    const todas = (PI_SUB[c] || '')
      .split('|')
      .map(x => x.split('='))
      .filter(x => x[0].length === b.n && temPalavra(tiraAcentos(txt), x[0]))
      .map(x => x[1]);
    const k = of.find(k => todas.includes(base(k)));
    if (k) return k;
  }
  const curto = n =>
      tiraAcentos(n)
        .replace(/\s*\(.*\)$/, '')
        .replace(/^(caminho|colegio|dominio|circulo|juramento|escola|patrono|guerreiro|estilo|ordem|feiticaria)\s+(d[aoe]s?\s+)?/, ''),
    p = achaNoTexto(
      txt,
      of.map(k => [REGRAS_DND.SUB[c][k].n.replace(/\s*\(.*\)$/, ''), k]).concat(of.map(k => [curto(REGRAS_DND.SUB[c][k].n), k]).filter(x => x[0].length > 4))
    );
  return p ? p.k : '';
}
function piClasses(txt, nv, sub, sis) {
  const N = [...Object.entries(CLASSES_NO_PDF), ...Object.keys(CLASSES).map(k => [CLASSES[k].n, k])],
    o = [];
  String(txt || '')
    .split(/\s*(?:[\/,;&+|\n]|\band\b|\be\b)\s*/i)
    .forEach(p => {
      const m = achaNoTexto(p, N);
      if (!m || o.some(x => x.c === m.k)) return;
      const n = primeiroNumero(p);
      o.push({ c: m.k, n: n && Math.abs(n) < 31 ? Math.abs(n) : 0, tx: p });
    });
  if (o.length === 1 && !o[0].n) o[0].n = nv || 1;
  o.forEach(x => {
    x.n = x.n || 1;
    x.sk = x.n >= REGRAS_DND.subNv(x.c, sis) ? achaSubclasse(x.c, x.tx, sis) || achaSubclasse(x.c, sub, sis) : '';
  });
  return o;
}
const listaDeArmasDoPdf = () =>
  (FOLHA_DO_PDF.wl = FOLHA_DO_PDF.wl || [...Object.entries(PI_ARMA), ...Object.entries(PI_WPT), ...ARMAS_DND.map(x => [x[0], x[0]])]);
function achaArma(nome, atk, dano, obs, ap) {
  nome = String(nome || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!nome) return null;
  const busca = tiraAcentos(nome),
    m = achaNoTexto(nome, listaDeArmasDoPdf()) || (ap || []).filter(x => temPalavra(busca, x[0])).map(x => ({ k: x[1], n: x[0].length, ex: false }))[0] || null,
    b = +(nome.match(/\+(\d)\b/) || [])[1] || 0,
    w = m && ARMAS_DND.find(x => x[0] === m.k),
    dd = String(dano || '').match(/\d+d\d+/),
    tipo =
      (/,| ou | or /.test(String(dano || '')) &&
        (tiraAcentos(String(dano)).match(/[a-z]{4,}/g) || [])
          .map(x => TIPOS_DE_DANO_EM_INGLES[x] || TIPOS_DE_DANO.find(t => tiraAcentos(t) === x) || TIPOS_DE_DANO_ABREVIADOS[x])
          .filter(Boolean)
          .map(k => ({ k }))[0]) ||
      achaNoTexto(String(dano || ''), [...Object.entries(TIPOS_DE_DANO_EM_INGLES), ...TIPOS_DE_DANO.map(x => [x, x])]) ||
      (
        String(dano || '')
          .replace(/\d+d\d+[\s\d+-]*/, '')
          .match(/[a-zà-ú]+/gi) || []
      )
        .map(x => TIPOS_DE_DANO_ABREVIADOS[tiraAcentos(x)])
        .filter(Boolean)
        .map(k => ({ k }))[0],
    dm = String(dano || '').match(/\d+d\d+\s*(?:([+−-])\s*(\d+))?/),
    sob = String(dano || '')
      .replace(/\d+d\d+\s*([+−-]\s*\d+)?/, '')
      .replace(/^[\s;,./]+/, '')
      .trim(),
    X = {
      _a: primeiroNumero(atk),
      _d: dm ? (dm[2] ? (dm[1] === '+' ? 1 : -1) * dm[2] : 0) : null,
      _s: !!(dm && dm[2]),
      _f: /acuidade|finesse/i.test(obs || ''),
      obs: [String(obs || '').trim(), /\d/.test(sob) ? 'Dano: ' + String(dano).trim() : ''].filter(Boolean).join(' · ').slice(0, 300)
    };
  if (!w && !dd && !/unarmed|desarmad/.test(busca)) return null;
  if (w)
    return {
      nome: (z => (z === tiraAcentos(w[0]) || PI_ARMA[z] ? w[0] + (b ? ' +' + b : '') : nome))(busca.replace(/,?\s*\+\d\b,?\s*/, ' ').trim()),
      dado: danoBaseDaArma(w, FOLHA_DO_PDF.sis || '2024'),
      tipo: w[2],
      flag: w[3],
      prof: true,
      bonus: b,
      attr: 'auto',
      base: w[0],
      ...X
    };
  return {
    nome: /^unarmed strike$/.test(busca) ? 'Golpe desarmado' : nome,
    dado: dd ? dd[0] : '1',
    tipo: tipo ? tipo.k : 'concussão',
    flag: X._f ? 'f' : '',
    prof: true,
    bonus: b,
    attr: 'auto',
    ...X
  };
}
let PI_MAGIA = null;
const piMagias = () =>
  (PI_MAGIA =
    PI_MAGIA || new Map([...Object.entries(MAGIA_EM_INGLES).map(([p, e]) => [tiraAcentos(e), p]), ...MAGIAS_DND.lista.map(s => [tiraAcentos(s.n), s.n])]));
const achaMagia = s => {
  const t = tiraAcentos(s)
      .replace(/\s*[\[(](r|c|ritual|conc[a-z]*|\*)[\])]/g, '')
      .replace(/^[\s•*\-–○●□■☐☑]+|[\s•*†‡.'’]+$/g, '')
      .replace(/’/g, "'")
      .trim(),
    M = piMagias();
  return t.length > 2 ? M.get(t) || M.get(t.replace(/'/g, '’')) || '' : '';
};
function piItem(s, q) {
  s = String(s || '')
    .replace(/^[\s•*\-–]+/, '')
    .replace(/\s*[-–]\s*\d+(?:[.,]\d+)?\s*kg\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s || s.length < 2 || s.length > 90) return null;
  const m = s.match(/^(\d{1,3})\s*(?:x|×)?\s+(.+)$/i) || s.match(/^(.+?)\s*(?:x|×|\()\s*(\d{1,3})\)?$/i);
  if (m) {
    const a = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
    q = q || +a[0];
    s = a[1].trim();
  }
  const sg_ = z => z.replace(/\b(torch)es\b/g, '$1').replace(/([a-z]{3,}[^s])s\b/g, '$1'),
    t = tiraAcentos(s).replace(/’/g, "'"),
    t1 = sg_(t);
  let k = '';
  const lm = z =>
      z
        .replace(/-/g, ' ')
        .replace(/\(.*?\)/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    tb = lm(t),
    par = (t.match(/\(([^)]*)\)/) || [])[1] || '',
    ex =
      Object.entries(TALENTOS_E_ITENS.I).find(([z, v]) => !v.oculto && tiraAcentos(v.n) === t) ||
      (tb.length > 2 &&
        Object.entries(TALENTOS_E_ITENS.I)
          .filter(([z, v]) => !v.oculto && lm(tiraAcentos(v.n)) === tb)
          .sort((a, b) => /^m_/.test(b[0]) - /^m_/.test(a[0]))[0]);
  if (ex) k = ex[0];
  else if (PACOTES_NO_PDF[tb] || PACOTES_NO_PDF[sg_(tb)]) k = PACOTES_NO_PDF[tb] || PACOTES_NO_PDF[sg_(tb)];
  else if (par && Object.keys(ITENS_NO_PDF).some(e => e === par || e === par + ' pack')) k = ITENS_NO_PDF[par] || ITENS_NO_PDF[par + ' pack'];
  else
    for (const [e, z] of Object.entries(ITENS_NO_PDF))
      if (t === e || t.startsWith(e + ' (') || t.startsWith(e + ',') || t1 === sg_(e)) {
        k = z;
        break;
      }
  if (k && !TALENTOS_E_ITENS.I[k]) k = '';
  q = Math.max(1, Math.min(999, q || 1));
  if (!k && q > 1 && /^[^\s]+[aeo]s$/i.test(s)) s = s.slice(0, -1);
  return { k, n: k ? TALENTOS_E_ITENS.I[k].n : s, q, sint: /sintoniz|attuned/i.test(par) ? 1 : 0 };
}
function piArmadura(s) {
  const busca = tiraAcentos(s);
  if (/^(shield|escudo)\b/.test(busca) && busca.length < 14) return { esc: 1 };
  const m = achaNoTexto(s, [
    ...Object.entries(PI_ARMADURA),
    ...Object.entries(ARMADURAS)
      .filter(x => x[0] !== 'nenhuma')
      .map(([k, a]) => [a[0], k])
  ]);
  return m &&
    busca.length < 40 &&
    (!/^(leather|couro)/.test(busca) || /^(leather( armor)?|couro|studded leather( armor)?|couro batido)(,? ?\+\d)?$/.test(busca)) &&
    !/kit|tools|boots|glove|bota|luva/.test(busca)
    ? { arm: m.k, b: +(busca.match(/\+(\d)/) || [])[1] || 0 }
    : null;
}

function guardaCamposSemUso(C, us, O, ND, nt) {
  Object.keys(C).forEach(k => {
    if (
      us.has(k) ||
      (k === 'race' && O.especie && 0) ||
      (/^(size|tamanho)$/.test(k) && /^(m[eé]dio|medium|pequeno|small)$/i.test(C[k].v)) ||
      /^(charactername|classlevel|race|especie)\d$/.test(k) ||
      (/^(st|checkbox|slots|total|hd|hit|eqw|eqq|image|characterimage|encumb|lift|push|weightc)/.test(k) && C[k].v.length < 40) ||
      (/^[+-]?[\d\s.,/]*$/.test(C[k].v) && !/^(age|height|weight|idade|altura|peso)$/.test(k)) ||
      C[k].v.length < 2
    )
      return;
    const b = k.replace(/\d+$/, ''),
      n = ND[b] || ND[k] || { featurestraits: 'Características e traços' }[b] || C[k].n.replace(/([a-z])([A-Z])/g, '$1 $2');
    nt.set(n, (nt.has(n) ? nt.get(n) + '\n' : '') + C[k].v);
  });
}
function leTalentosDaFolha(C, O) {
  const K = Object.keys(C).filter(k => /feat|talento|trait|caracter/.test(k)),
    lista = K.flatMap(k => C[k].v.split(/\n|,/))
      .map(s =>
        tiraAcentos(s)
          .replace(/^[\s•*=\-–]+/, '')
          .replace(/[\s•*=:.\-–]+$/, '')
          .replace(/\s*[•·(|].*$/, '')
          .trim()
      )
      .filter(s => s.length > 3 && s.length < 40),
    F = { sis: O.sis, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) },
    V = new Map([
      ...Object.entries(PI_TALENTO),
      ...Object.entries(TALENTOS_EM_PORTUGUES),
      ...Object.entries(TALENTOS_E_ITENS.T)
        .filter(([k, t]) => pacoteLiberado(F, t) && !(O.sis !== '2014' && /14$/.test(k)))
        .map(([k, t]) => [tiraAcentos(t.n), k])
    ]);
  const L0 = K.flatMap(k => C[k].v.split('\n'))
    .map(s =>
      tiraAcentos(s)
        .split(/[:.]\s|\s*=\s*|\s[-–]\s/)[0]
        .replace(/^[\s•*\-–]+/, '')
        .trim()
    )
    .filter(s => s.length > 3 && s.length < 50);
  O.talN = {};
  O.tal = [
    ...new Set(
      [...L0, ...lista]
        .map(s => {
          let k = V.get(s);
          if (!k) return '';
          const k0 = k;
          if (O.sis === '2014') k = /14$/.test(k) ? k : PI_T14[k] || (TALENTOS_E_ITENS.T[k + '14'] ? k + '14' : k);
          else if (/14$/.test(k)) k = '';
          if (!TALENTOS_E_ITENS.T[k] || !pacoteLiberado(F, TALENTOS_E_ITENS.T[k])) return '';
          if (TALENTOS_EM_PORTUGUES[s] === k0 && tiraAcentos(TALENTOS_E_ITENS.T[k].n) !== s) O.talN[k] = s[0].toUpperCase() + s.slice(1);
          return k;
        })
        .filter(Boolean)
    )
  ];
  if (O.sis !== '2014')
    O.est.forEach(k => {
      if (TALENTOS_E_ITENS.T[k] && !O.tal.includes(k)) O.tal.push(k);
    });
}
function leIdiomasDoBloco(D, O, lg) {
  if (D.bloco)
    lg.split(/[,;\n]|\se\s|\sand\s/)
      .map(x =>
        x
          .replace(/\(.*?\)/g, '')
          .replace(/[.\s]+$/, '')
          .trim()
      )
      .forEach(x => {
        const busca = tiraAcentos(x);
        if (
          busca.length < 3 ||
          busca.length > 24 ||
          /\d|escolha|choice|telepat|alcance/.test(busca) ||
          IDIOMAS_NO_PDF[busca] ||
          O.idiomas.some(y => tiraAcentos(y) === busca || busca.includes(tiraAcentos(y)))
        )
          return;
        O.idiomas.push(x[0].toUpperCase() + x.slice(1));
      });
}
function metamagiasNoTexto(O, busca) {
  O.meta = !busca
    ? []
    : [
        ['acelerad|rapid|quicken', 'acelerad'],
        ['duplicad|gemea|gemeo|twin', 'duplicad|gemea|gemin'],
        ['sutil|subit|subtle', 'sutil'],
        ['elevad|heighten|intensific', 'elevad'],
        ['cuidados|careful', 'cuidados'],
        ['distant', 'distant'],
        ['potenc|empower', 'potenc'],
        ['estendid|prolongad|extend', 'estendid'],
        ['buscador|guiad|seeking', 'buscador'],
        ['transmut', 'transmut']
      ]
        .filter(x => new RegExp('^\\W*(?:(?:feitico|magia|metamagia)\\s+)?(?:' + x[0] + ')', 'm').test(busca))
        .map(x => x[1]);
}
function leMagiasDaFolha(D, O) {
  (D.mag || []).forEach(m => {
    const n = piMagiaF(m.n, m.nv),
      g = n && MAGIAS_DND.porNome[n.toLowerCase()],
      nome = g ? g.n : m.n;
    if ((!g && m.nv == null) || O.magias.some(x => x.n === nome)) return;
    const busca = tiraAcentos(m.s),
      classe = busca && O.classes.find(x => busca.length > 2 && tiraAcentos(CLASSES[x.c].n).startsWith(busca.slice(0, 3))),
      ini = /^(inm|mi|ini)/.test(busca);
    O.magias.push({
      n: nome,
      nv: g ? g.nv : m.nv,
      p: true,
      x: g ? 0 : 1,
      cls: classe ? classe.c : '',
      livre: ini || (!!classe && busca.length > 3),
      tag: ini ? 'Iniciado em Magia' : classe && busca.length > 3 ? 'Sempre preparada' : '',
      o: g && tiraAcentos(g.n) !== tiraAcentos(m.n) ? m.n : ''
    });
  });
}
/* folha sem campos de formulário: cada linha pode ser magia, item ou arma */
function leLinhasSoltas(campos, P, mgP, addW) {
  if (!campos) {
    const G = P.G;
    G.forEach((g, i) => {
      const s = g.s;
      if (/ /.test(s) && s.length < 40) mgP(s);
      else if (
        s.length < 24 &&
        s.length > 4 &&
        !/^(luz|light|shield|escudo|web|sleep|command|friends|message)$/i.test(s) &&
        G.filter(z => z.p === g.p && Math.abs(z.x - g.x) < 4 && achaMagia(z.s)).length > 2
      )
        mgP(s);
      const w = achaNoTexto(s, listaDeArmasDoPdf());
      if (
        w &&
        s.length < 30 &&
        w.n >=
          tiraAcentos(s)
            .replace(/,?\s*\+\d/g, '')
            .trim().length -
            2
      ) {
        const ln = G.filter(z => z.p === g.p && Math.abs(z.y - g.y) < 7 && z.x > g.x)
          .map(z => z.s)
          .join(' ');
        if (/\d+d\d+/.test(ln)) addW(achaArma(s, (ln.match(/[+-]\d+/) || [''])[0], ln));
      }
    });
  }
}
function leItensSintonizados(C, M, us, O) {
  Object.keys(C)
    .filter(k => /^(attune|attuned|attunement|sintonizado|itemsintonizado)\d*$/.test(k))
    .forEach(k => {
      const mk = M['check' + k];
      us.add(k);
      if (mk === 0) return;
      C[k].v.split('\n').forEach(l => {
        const x = piItem(l);
        if (!x) return;
        const b = z =>
          tiraAcentos(z)
            .replace(/\(.*?\)/g, '')
            .trim();
        let j = O.itens.find(z => z.n === x.n || b(z.n) === b(x.n));
        if (!j) O.itens.push((j = x));
        j.sint = 1;
      });
    });
}
function leItemDaFolha(O, ap, addW, moLinha, s, q) {
  if (moLinha(s)) return;
  const a = piArmadura(s);
  if (a) {
    if (a.esc) O.escudo = true;
    else if (O.armadura === 'nenhuma') {
      O.armadura = a.arm;
      O.armB = a.b;
    }
    return;
  }
  const nq = s.trim().match(/^(\d{1,3})\s*x?\s+(.+)$/i),
    sn = nq ? nq[2] : s.trim(),
    s1 = nq && +nq[1] > 1 ? sn.replace(/([aeou])s\b/gi, '$1') : sn,
    w = achaNoTexto(s1, listaDeArmasDoPdf());
  if (
    w &&
    w.n >=
      tiraAcentos(s1)
        .replace(/,?\s*\+\d|\(.*\)/g, '')
        .trim().length -
        3
  ) {
    const x = achaArma(s1, '', '', '', ap);
    if (x) {
      const N = nq ? +nq[1] : q || 1,
        j = O.armas.find(z => z.nome === x.nome) || O.armas.find(z => z.base === x.base && z.bonus === x.bonus);
      if (!j) addW(x);
      const y = j || x;
      if (N > 1 && !/Quantidade:/.test(y.obs || '')) y.obs = [y.obs, 'Quantidade: ' + N].filter(Boolean).join(' · ');
      return;
    }
  }
  const x = piItem(s, q);
  if (!x) return;
  const item = O.itens.find(z => z.n === x.n);
  if (item) {
    item.q += x.q;
    item.sint = item.sint || x.sint;
  } else if (O.itens.length < 150) O.itens.push(x);
}
function procuraSubclasseNoTexto(dv, O, texto, classe) {
  if (classe.sk || classe.n < REGRAS_DND.subNv(classe.c, O.sis)) return;
  const F = { sis: O.sis, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) },
    K = Object.entries(REGRAS_DND.SUB[classe.c] || {}).filter(([k, v]) => pacoteLiberado(F, v) && v.f),
    nome = z =>
      tiraAcentos(z)
        .replace(/^canalizar[^:]*:\s*/, '')
        .replace(/\(.*?\)/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim(),
    quantidade = {};
  /* o nome da subclasse escrito na ficha ("Domínio da Luz") vem antes das características */ {
    const pn = K.filter(([k, v]) => {
      const z = nome(v.n);
      return / /.test(z) && texto.includes(' ' + z + ' ');
    });
    if (pn.length === 1) {
      classe.sk = pn[0][0];
      dv.add('sub');
      return;
    }
  }
  /* em 2024, os nomes da mesma subclasse em 2014 também valem (fichas que misturam) */ const fs = (k, v) => {
    const o = O.sis === '2014' ? null : (REGRAS_DND.SUB[classe.c] || {})[/_/.test(k) ? k.replace('_', '14_') : 'phb14_' + k];
    return [...v.f, ...((o && o.f) || [])];
  };
  K.forEach(([k, v]) => new Set(fs(k, v).map(z => nome(z[1]))).forEach(z => (quantidade[z] = (quantidade[z] || 0) + 1)));
  let m = null;
  K.forEach(([k, v]) => {
    const q =
      [...new Set(fs(k, v).map(z => nome(z[1])))].filter(z => / /.test(z) && quantidade[z] < 3 && texto.includes(' ' + z + ' ')).length +
      (seloDe(v.pk) === 'of' ? 0.2 : 0) +
      (/_/.test(k) ? 0 : 0.1);
    if (q >= 1 && (!m || q > m.q)) m = { q, k };
  });
  if (m) {
    classe.sk = m.k;
    dv.add('sub');
  }
}
function completaSubclassePeloCampo(C, dv, O, classe) {
  if (!classe.sk && classe.n >= REGRAS_DND.subNv(classe.c, O.sis)) {
    classe.sk = achaSubclasse(
      classe.c,
      Object.keys(C)
        .filter(k => /feature|trait|caracter|subclas/.test(k))
        .map(k => C[k].v)
        .join('\n')
        .split('\n')
        .filter(l => l.length < 70)
        .join('\n'),
      O.sis
    );
    if (classe.sk) dv.add('sub');
  }
}
function NOMES_DOS_BLOCOS() {
  return {
    classfeatures: 'Características de classe',
    speciestraits: 'Traços da espécie',
    racialtraits: 'Traços da raça',
    feats: 'Talentos',
    tools: 'Ferramentas',
    weapons: 'Armas (proficiências)',
    languajes: 'Idiomas',
    languages: 'Idiomas',
    backstoryandpersonality: 'História e personalidade',
    spellcastingability: 'Atributo de conjuração',
    personalitytraits: 'Traços de personalidade',
    ideals: 'Ideais',
    bonds: 'Ligações',
    flaws: 'Defeitos',
    backstory: 'História',
    featuresandtraits: 'Características e traços',
    feattraits: 'Mais características',
    allies: 'Aliados e organizações',
    appearance: 'Aparência',
    proficiencieslang: 'Proficiências e idiomas',
    age: 'Idade',
    height: 'Altura',
    weight: 'Peso',
    eyes: 'Olhos',
    skin: 'Pele',
    hair: 'Cabelo',
    size: 'Tamanho',
    gender: 'Gênero',
    faith: 'Fé',
    factionname: 'Facção',
    treasure: 'Tesouro',
    senses: 'Sentidos',
    additionalsenses: 'Sentidos',
    defenses: 'Defesas',
    actions: 'Ações'
  };
}
function leFerramentasDaFolha(C, O) {
  {
    const K = Object.keys(C).filter(k => /^(tools?|toolproficienc|ferramenta|proficienc|otherprof|outrasprof)|proficienc|ferrament/.test(k)),
      texto = tiraAcentos(K.map(k => C[k].v).join('\n')).replace(/’/g, "'");
    O.ferr = [
      ...new Set(
        [...Object.entries(FERRAMENTAS_NO_PDF), ...Object.entries(PROFS.FN).map(([k, v]) => [tiraAcentos(v[1]), k])]
          .filter(([e]) => texto && temPalavra(texto, e))
          .map(x => x[1])
      )
    ].filter(k => PROFS.FN[k]);
    const td = Object.keys(C)
      .filter(k => /feature|trait|feat|talento|caracter|classe|habilidade/.test(k))
      .map(k => C[k].v)
      .join('\n');
    const es = [...td.matchAll(/(?:estilos? de luta|fighting styles?)\s*[:–—-]\s*([^\n(.;]+)/gi)]
        .map(x => x[1])
        .concat([...td.matchAll(/^[\s•*-]*([^\n(:]+?)\s*\((?:estilo de luta|fighting style)\)/gim)].map(x => x[1]))
        .map(z => tiraAcentos(z).trim()),
      ac = PI_ESTILO.filter(e => es.some(z => e[2].split('|').some(q => temPalavra(z.replace(/\+/g, ''), q))));
    O.est = ac.map(x => x[O.sis === '2014' ? 1 : 0]);
    const mt = [
      ...td.matchAll(/(?:maestrias?(?: (?:em|de|com) armas?)?|weapon mastery|mastery)(?:\s*[:–—-]\s*|\s+(?=[A-ZÀ-Ú]))([^\n]+(?:\n(?![A-ZÀ-Ú])[^\n]+)?)/gi)
    ]
      .map(x => x[1])
      .join(', ');
    O.maest = [
      ...new Set(
        mt
          .split(/,|;|\/|\be\b|\band\b/)
          .map(z => {
            const w = achaNoTexto(z, listaDeArmasDoPdf());
            return w && w.k;
          })
          .filter(Boolean)
      )
    ];
  }
}
function leSalvaguardasDaFolha(pg, O, mar, sv_, temRB) {
  ATRIBUTOS.forEach((a, i) => {
    const z = NOMES_DOS_ATRIBUTOS_NO_PDF[a],
      v = primeiroNumero(
        z.map(n => pg('', new RegExp('^(st|save|savingthrow|salva|salvaguarda|res)' + n + '$|^' + n + '(save|st|savingthrow|salvaguarda)$'))).find(Boolean)
      ),
      c = [
        ...z.flatMap(n => ['rb' + n + 'r', n + 'prof', n + 'saveprof', 'st' + n + 'prof', 'prof' + n]),
        ...(temRB ? [] : ['checkbox' + [11, 18, 19, 20, 21, 22][i]])
      ]
        .map(mar)
        .find(x => x != null);
    sv_.push([a, v, c]);
    if (v != null) (O.ls = O.ls || {})[a] = v;
  });
}
function leAtributosDaFolha(P, pg, dv, O) {
  ATRIBUTOS.forEach(a => {
    const z = NOMES_DOS_ATRIBUTOS_NO_PDF[a].join('|'),
      v1 = pg('', new RegExp('^(' + z + ')(score|valor|total|value)?$')) || pg('', new RegExp('^(score|valor)(' + z + ')$')),
      v2 = pg('', new RegExp('^(' + z + ')(mod|modifier|modificador|bonus)$')) || pg('', new RegExp('^(mod|modificador)(' + z + ')$')),
      n = [v1, v2, P.C['at_' + a]]
        .filter(x => x !== '' && x != null)
        .map(x => ({ s: /^\s*[+-]/.test(x), n: primeiroNumero(x) }))
        .filter(x => x.n != null);
    let v = null;
    for (const x of n) for (const y of n) if (x !== y && !x.s && x.n >= 3 && x.n <= 30 && Math.floor((x.n - 10) / 2) === y.n && (v == null || x.n > v)) v = x.n;
    if (v == null) {
      const x = n.find(x => !x.s && x.n >= 6 && x.n <= 30);
      if (x) v = x.n;
    }
    if (v == null && n.length) {
      const x = n.find(x => x.n >= -5 && x.n <= 10);
      if (x) {
        v = 10 + 2 * x.n;
        dv.add(a);
      }
    }
    if (v == null) {
      v = 10;
      dv.add(a);
      O.semAt = (O.semAt || 0) + 1;
    }
    O.attr[a] = v;
  });
}
function idiomasDaFolha(O, lg) {
  O.idiomas = [
    ...new Set([
      ...Object.entries(IDIOMAS_NO_PDF)
        .filter(([e]) => temPalavra(tiraAcentos(lg), e))
        .map(x => x[1]),
      ...Object.values(PROFS.IDI)
        .flat()
        .filter(x => typeof x === 'string' && x.length > 3 && temPalavra(tiraAcentos(lg), tiraAcentos(x)))
    ])
  ].filter(x => !/^(comuns|raros)$/.test(x));
}
function leTruquesNosTracos(O) {
  (O.car || []).forEach(x => {
    const m = tiraAcentos(x.t).match(/(?:conhece|conheco|aprende|aprendo|ganha|ganho|knows?)\s+(?:os? )?(?:truques?|cantrips?)\s+([^.;]+)/);
    if (m)
      m[1].split(/,|\be\b|\band\b/).forEach(z => {
        const n = piMagiaF(z.trim(), 0),
          g = n && MAGIAS_DND.porNome[n.toLowerCase()];
        if (g && !O.magias.some(y => y.n === g.n))
          O.magias.push({ n: g.n, nv: 0, p: true, cls: '', livre: true, tag: x.n.slice(0, 40), o: tiraAcentos(g.n) !== z.trim() ? z.trim() : '' });
      });
  });
}
function leMoedaSolta(O, l) {
  const m = String(l)
    .trim()
    .match(/^(?:sobr\w*|resta\w*|tenho|total|dinheiro)?\s*:?\s*(\d[\d.,]*)\s*(?:de\s+)?(po|pp|pc|gp|sp|cp|gold|ouro|prata|cobre)\.?$/i);
  if (!m) return false;
  const u = { gp: 'po', gold: 'po', ouro: 'po', sp: 'pp', prata: 'pp', cp: 'pc', cobre: 'pc' }[m[2].toLowerCase()] || m[2].toLowerCase();
  (O.moedaTx = O.moedaTx || {})[u] = (O.moedaTx[u] || 0) + (parseInt(m[1].replace(/[.,]/g, '')) || 0);
  return true;
}
function leArmaduraEscritaNaCa(pg, O) {
  {
    const t = String(pg('ca', /^(ac|armorclass|armourclass|ca|classedearmadura)$/) || ''),
      pm = t.match(/\(([^)]*)\)/);
    if (pm)
      pm[1].split(/\s*[+,]\s*(?![0-9]\b)|\s+e\s+/i).forEach(x => {
        const a = piArmadura(x);
        if (!a) return;
        if (a.esc) O.escudo = true;
        else if (O.armadura === 'nenhuma') {
          O.armadura = a.arm;
          O.armB = a.b;
        }
      });
  }
}
function leCamposDeAtaque(C, us, W) {
  Object.keys(C).forEach(k => {
    const m = k.match(
      /^(?:wpn|weapon|attack|atk|arma|ataque)(?:name|nome)?(\d*)(name|nome|atkbonus|attackbonus|atkdc|atk|bonus|bonusdeataque|damage|dmg|dano|damagetype|type|tipo|notes|range|properties)?(\d*)$/
    );
    if (!m) return;
    const i = m[1] || m[3] || '1',
      q = m[2] || 'name';
    us.add(k);
    (W[i] = W[i] || {})[/name|nome/.test(q) ? 'n' : /dmg|damage$|dano/.test(q) ? 'd' : /type|tipo/.test(q) ? 't' : /atk|bonus/.test(q) ? 'a' : 'x'] = C[k].v;
  });
}
function marcaSalvaguardas(O, pb, md, sv_) {
  {
    const mk = sv_.some(x => x[2] > 0);
    sv_.forEach(([a, v, c]) => {
      if (mk ? c > 0 : v != null && v - md(a) >= pb) O.saves[a] = 1;
    });
    if (!mk && Object.keys(O.saves).length !== 2 && O.classes[0]) {
      const cs = CLASSES[O.classes[0].c].sv || [];
      if (!Object.keys(O.saves).length || Object.keys(O.saves).length > 3) {
        O.saves = {};
        cs.forEach(a => (O.saves[a] = 1));
      }
    }
  }
}
function especieNaEdicao(O, S, k) {
  if (S[k]) return k;
  if (S[k + '14']) return k + '14';
  if (S[k + '24']) return k + '24';
  if (O.sis === '2014')
    return { anao: 'anao_colina', elfo: 'elfo_alto', gnomo: 'gnomo_rochas', halfling: 'halfling_pesleves', aasimar: 'aasimar_protetor' }[k] || '';
  const b = k.split('_')[0];
  return S[b] ? b : k === 'meio_elfo' ? 'khoravar' : k === 'meio_orc' ? 'orc' : '';
}
function pdfEntende(D) {
  if (!Object.keys(D.c).length) piMolde(D) || piBloco(D);
  const C = D.c,
    M = D.marca,
    us = new Set(),
    campos = Object.keys(C).length,
    P = !campos ? piRotulos(D) : piRotulos({ t: [] }),
    pg = (k, re) => {
      for (const x of Object.keys(C))
        if (re.test(x)) {
          us.add(x);
          return C[x].v;
        }
      return P.C[k] || '';
    },
    dv = new Set(),
    T = s => D.t.some(i => s.test(i.s));
  const O = { fonte: D.bloco ? 'bloco' : D.molde ? 'molde' : campos ? 'campos' : 'texto', n: D.n };
  O.nome = pg('nome', /^(charactername|nomedopersonagem|charname|nome|name|personagem)\d?$/);
  O.jogador = pg('jogador', /^(playername|nomedojogador|jogador|player)$/);
  const esp = pg('especie', /^(race|species|raca|especie|racename|speciesname)$/),
    bg = pg('bg', /^(background|antecedente)$/),
    tudo =
      Object.values(C)
        .map(x => x.v)
        .join('\n') +
      '\n' +
      D.t.map(i => i.s).join('\n');
  O.sis =
    Object.keys(C).some(k => /^(species|especie|weaponmastery|originfeat)/.test(k)) ||
    T(/^(species|esp[eé]cie|weapon mastery|heroic inspiration|origin feat)$/i) ||
    /weapon mastery|maestria (?:em|de|com) armas?|explorador h[aá]bil|deft explorer|ordem divina|divine order|ordem primal|primal order|golpes? aben[cç]oados?|blessed strikes|centelha divina|divine spark|mente t[aá]tica|tactical mind|mestre t[aá]tico|tactical master|ancestralidade gigante|giant ancestry|forma grande|large form|ast[uú]cia m[aá]gica|magical cunning|heroic inspiration|origin feat|talento de origem|abjurar inimigos|abjure foes|feiti[çc]aria inata|innate sorcery|pontos de foco|focus points|metabolismo (?:incomum|extraordin[aá]rio)|uncanny metabolism|^maestrias?[.:]|\(nick\)/im.test(
      tudo
    )
      ? '2024'
      : '2014';
  FOLHA_DO_PDF.sis = O.sis;
  const nv = primeiroNumero(pg('nivel', /^(level|nivel|characterlevel|charlevel|totallevel)$/)),
    sub = pg('sub', /^(subclass|subclasse|archetype|arquetipo)$/),
    cls = pg('classe', /^(class|classe|classlevel|classelevel|classenivel|classeenivel|classes|classandlevel)\d?$/);
  O.clsTx = cls;
  O.classes = piClasses(cls, nv, sub, O.sis);
  O.classes.forEach(classe => {
    completaSubclassePeloCampo(C, dv, O, classe);
  });
  /* subclasse pelos nomes das características que só ela tem */
  {
    const tx = ' ' + tiraAcentos(tudo).replace(/[^a-z0-9]+/g, ' ') + ' ';
    O.classes.forEach(classe => {
      return procuraSubclasseNoTexto(dv, O, tx, classe);
    });
  }
  const LE = [
      ...PI_ESPECIE.split('|').map(x => x.split('=')),
      ...Object.entries(O.sis === '2014' ? PHB_2014.RACAS : ESPECIES).map(([k, v]) => [v.n.replace(/\s*\(.*\)$/, ''), k])
    ],
    S = O.sis === '2014' ? PHB_2014.RACAS : ESPECIES,
    ajE = k => especieNaEdicao(O, S, k);
  O.car = D.car || [];
  O.espTx = esp;
  {
    const m = achaNoTexto(esp, LE);
    O.especie = m ? ajE(m.k) : '';
    if (!O.especie && esp && esp.length < 40) O.espNova = esp.replace(/\s+/g, ' ').trim();
    if (m && O.especie !== m.k) dv.add('especie');
  }
  const B = O.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES;
  O.bgTx = bg;
  {
    const m = achaNoTexto(bg, [...PI_ANTECEDENTE.split('|').map(x => x.split('=')), ...Object.entries(B).map(([k, v]) => [v.n, k])]);
    O.bg = m && B[m.k] ? m.k : m && B[m.k + '24'] ? m.k + '24' : '';
  }
  {
    const a = tiraAcentos(pg('alin', /^(alignment|alinhamento|tendencia)$/)),
      l = /lawful|leal|^l[gne]$/.test(a) ? 'Leal' : /chaotic|caotic|^c[gne]$/.test(a) ? 'Caótica' : /neutr|^n/.test(a) ? 'Neutra' : '',
      b = /good|bo[am]|[lcn]g$/.test(a) ? 'Boa' : /evil|ma[lu]|ma$|[lcn]e$/.test(a) ? 'Má' : 'Neutra';
    O.alin = !a ? '' : l === 'Neutra' && b === 'Neutra' ? 'Neutra' : l ? l + ' e ' + b : a.slice(0, 30);
  }
  O.attr = {};
  O.mod = {};
  leAtributosDaFolha(P, pg, dv, O);
  const soma = O.classes.reduce((s, x) => s + x.n, 0) || 1,
    maior = Math.max(1, ...O.classes.map(x => x.n)),
    pbT = primeiroNumero(pg('pb', /^(profbonus|proficiencybonus|bonusdeproficiencia|proficiencia|profbonus2)$/)),
    dePB = n => 2 + Math.floor((n - 1) / 4);
  O.gest = O.classes.length > 1 && (pbT ? pbT === dePB(maior) && pbT !== dePB(soma) : soma > 20) ? 1 : 0;
  const pb = pbT >= 2 && pbT <= 9 ? pbT : dePB(O.gest ? maior : soma),
    md = a => Math.floor((O.attr[a] - 10) / 2);
  O.pb = pb;
  const mar = k => (k in M ? M[k] : k in C ? (us.add(k), /^(p|x|1|yes|sim|•|●|o|v|✓|✔)$/i.test(C[k].v) ? 1 : /^(e|2)$/i.test(C[k].v) ? 2 : 0) : null);
  O.saves = {};
  const sv_ = [],
    sk_ = [],
    temRB = Object.keys(C).some(k => /^rb[a-z]/.test(k));
  leSalvaguardasDaFolha(pg, O, mar, sv_, temRB);
  marcaSalvaguardas(O, pb, md, sv_);
  O.skills = {};
  let temEx = 0;
  O.lk = {};
  PERICIAS.forEach(([k, n, a]) => {
    const z = [...new Set([...Object.keys(PERICIAS_NO_PDF).filter(e => PERICIAS_NO_PDF[e] === k), soLetrasENumeros(n), ...PI_SKA[k]])],
      v0 = z.map(e => pg('', new RegExp('^(skill|pericia)?' + e + '(mod|bonus|total)?$'))).find(Boolean) || P.C['sk_' + k],
      v = primeiroNumero(v0),
      c = [...z.flatMap(e => ['rb' + e, e + 'prof', 'prof' + e]), ...(temRB ? [] : ['checkbox' + (23 + PI_SKO.indexOf(k))])].map(mar).find(x => x != null),
      exs = z.flatMap(e => [mar(e + 'exp'), mar(e + 'expertise')]).filter(x => x != null),
      ex = exs.find(Boolean),
      d = v == null ? null : v - md(a);
    if (exs.length) temEx = 1;
    if (v != null) O.lk[k] = v;
    sk_.push([k, d, c, ex]);
  });
  {
    const mk = sk_.some(x => x[2] > 0);
    sk_.forEach(([k, d, c, ex]) => {
      if (mk && !c && !ex) return;
      const a0 = PERICIAS.find(x => x[0] === k)[2],
        ou =
          d != null &&
          ![0, pb, 2 * pb].includes(d) &&
          !ex &&
          c !== 2 &&
          !(d > pb && temEx) &&
          ATRIBUTOS.filter(a => a !== a0 && O.lk[k] - md(a) === pb && md(a) > md(a0)).sort((a, b) => (b === 'sab') - (a === 'sab'))[0];
      if (ou && D.bloco) {
        O.skills[k] = 1;
        (O.skA = O.skA || {})[k] = ou;
      } else if (ex || c === 2 || (!temEx && d != null && d >= 2 * pb)) O.skills[k] = 2;
      else if (c || (d != null && d >= pb)) O.skills[k] = 1;
    });
  }
  O.ca = primeiroNumero(pg('ca', /^(ac|armorclass|armourclass|ca|classedearmadura)$/));
  O.pvMax = primeiroNumero(
    pg('pvmax', /^(hpmax|maxhp|hitpointmaximum|hitpointsmax|maxhitpoints|pvmax|pvmaximo|pontosdevidamaximos|maximodepontosdevida|maximumhp)$/)
  );
  O.pvAt = primeiroNumero(pg('pvatual', /^(hpcurrent|currenthp|currenthitpoints|pvatual|pvatuais|pontosdevidaatuais|pontosdevida|hp|pv)$/));
  O.pvTp = primeiroNumero(pg('', /^(hptemp|temphp|temporaryhitpoints|pvtemp|pvtemporarios|pontosdevidatemporarios)$/)) || 0;
  if (!(O.pvMax > 0 && O.pvMax < 2000)) {
    O.pvMax = O.pvAt > 0 && O.pvAt < 2000 ? O.pvAt : null;
  }
  if (D.bloco && O.pvMax && O.pvAt > O.pvMax && !O.pvTp) {
    O.pvTp = O.pvAt - O.pvMax;
    O.pvAt = O.pvMax;
  }
  if (!(O.ca > 4 && O.ca < 41)) O.ca = null;
  O.desl = pg('desl', /^(speed|deslocamento|walkingspeed|walkspeed)$/);
  O.ini = primeiroNumero(pg('', /^(initiative|init|iniciativa)$/));
  O.pas = primeiroNumero(pg('', /^(passive\d?|passiveperception|percepcaopassiva)$/));
  pg('', /^(hd|hdtotal|size|tamanho)$/);
  O.insp = !!(M.inspiration || M.heroicinspiration || M.inspiracao);
  /* armas: nome, ataque e dano em campos separados */
  const W = {};
  leCamposDeAtaque(C, us, W);
  /* folha brasileira: 'Arma N', 'Bônus N' e 'Dano / Tipo N' em campos soltos */
  if (Object.keys(C).some(k => /^arma\d+$/.test(k)))
    Object.keys(C).forEach(k => {
      const m = k.match(/^(bonus|danotipo|dano)(\d+)$/);
      if (!m || !W[m[2]]) return;
      us.add(k);
      W[m[2]][m[1] === 'bonus' ? 'a' : 'd'] = C[k].v;
    });
  O.armas = [];
  O.magias = [];
  O.itens = [];
  O.armadura = 'nenhuma';
  O.escudo = false;
  leArmaduraEscritaNaCa(pg, O);
  const mgP = (s, pr) => {
    const n = achaMagia(s) || (/[-–=(]/.test(s) ? achaMagia(String(s).split(/\s*[-–=(]\s*/)[0]) : '');
    if (n && !O.magias.some(x => x.n === n)) {
      const g = MAGIAS_DND.porNome[n.toLowerCase()];
      if (g) O.magias.push({ n: g.n, nv: g.nv, p: pr !== 0 });
    }
    return n;
  };
  const ap = [];
  Object.values(W).forEach(w => {
    const m = String(w.n || '').match(/^(.+?)\s*\(([^)]{3,30})\)/),
      q = m && achaNoTexto(m[1], listaDeArmasDoPdf());
    if (q && !achaNoTexto(m[2], listaDeArmasDoPdf())) ap.push([tiraAcentos(m[2]).trim(), q.k]);
  });
  const addW = w => {
    if (w && !O.armas.some(x => x.nome === w.nome) && O.armas.length < 20) O.armas.push(w);
  };
  Object.keys(W)
    .sort((a, b) => a - b)
    .forEach(i => {
      const w = W[i];
      if (!w.n) return;
      if (!mgP(w.n)) addW(achaArma(w.n, w.a, (w.d || '') + ' ' + (w.t || ''), w.x, ap));
    });
  const moLinha = l => leMoedaSolta(O, l);
  const it = (s, q) => leItemDaFolha(O, ap, addW, moLinha, s, q);
  /* magias e itens em campos próprios, depois as listas em caixas de texto */
  Object.keys(C).forEach(k => {
    const v = C[k].v;
    if (/^(spellname|spells?|magias?|truques?|turques?|cantrips?|spell\d+name)\d*$/.test(k) && !/slots|total|save/.test(k)) {
      us.add(k);
      const pr = mar('spellprepared' + (k.match(/\d+/) || [''])[0]);
      v.split(/[\n,;]+/).forEach(s => {
        if (!/^=+/.test(s)) mgP(s, pr === 0 && 'spellprepared' + (k.match(/\d+/) || [''])[0] in C ? 0 : 1);
      });
      return;
    }
    const m = k.match(/^(?:eq|equip|item|inventory|inventario|gear)(?:name|nome)?(\d+)(?:name|nome)?$/);
    if (m) {
      us.add(k);
      const q = ['eqqty', 'itemqty', 'qty', 'quantidade'].map(z => C[z + m[1]] && (us.add(z + m[1]), primeiroNumero(C[z + m[1]].v))).find(Boolean);
      ['eqweight', 'itemweight'].forEach(z => us.add(z + m[1]));
      it(v, q);
    } else if (/^(equipment|equipamentos?|inventory|inventario|treasure\d?|tesouro|gear|itens)$/.test(k)) {
      us.add(k);
      v.replace(/\(([^()\n]*)\n([^()]*)\)/g, '($1 $2)')
        .split(/\n|,(?![^(]*\))|;/)
        .forEach(s => {
          if (s.trim().length <= 60) it(s);
          else if (s.trim()) O.itens.push({ k: '', n: s.trim().slice(0, 90), q: 1 });
        });
    } else if (/^(attacksspellcasting|attacks|ataques|ataquesemagias)$/.test(k)) {
      us.add(k);
      v.split('\n').forEach(l => {
        const w = /\d+d\d+/.test(l) && achaArma(l.split(/[:+(]|\d+d/)[0], (l.match(/\+\d+/) || [''])[0], l);
        if (w) addW(w);
        else {
          if (moLinha(l)) return;
          const sl = l.replace(/\s*[-–]\s*\d+(?:[.,]\d+)?\s*(po|gp|g|pp|pc|kg)\b.*$/i, '').trim();
          if (sl && (piArmadura(sl) || (piItem(sl) || {}).k) && !achaMagia(sl)) it(sl);
          else l.split(/[,;]/).forEach(s => / /.test(s.trim()) && mgP(s));
        }
      });
    }
  });
  Object.keys(C)
    .filter(k => /^(spell|magia|sslots?)/.test(k))
    .forEach(k => us.add(k));
  leItensSintonizados(C, M, us, O);
  leLinhasSoltas(campos, P, mgP, addW);
  leMagiasDaFolha(D, O);
  leTruquesNosTracos(O);
  O.cdM = primeiroNumero(pg('', /^spellsavedc\d?$/));
  O.atM = primeiroNumero(pg('', /^(spellattackbonus|spellatkbonus|spellattack)\d?$/));
  O.def = D.def;
  O.usos = D.usos || [];
  {
    const m = tudo.match(/(?:elemental adept|adepto elemental)\s*\(([^)]+)\)/i),
      t = m && TIPOS_DE_DANO.find(x => tiraAcentos(m[1]).includes(tiraAcentos(x)));
    O.ign = t || '';
  }
  {
    const busca = tiraAcentos(
      Object.values(C)
        .filter(x => /metam/i.test(x.n))
        .map(x => x.v)
        .join('\n')
    );
    metamagiasNoTexto(O, busca);
  }
  /* dinheiro: peças de electro e platina viram prata e ouro */
  {
    const g = re => Math.max(0, primeiroNumero(pg('', re)) || 0),
      en = 'gp' in C || 'cp' in C || !('po' in C || 'pc' in C);
    O.moedas = en
      ? { pc: g(/^cp$/), pp: g(/^sp$/) + 5 * g(/^ep$/), po: g(/^gp$/) + 10 * g(/^pp$/) }
      : { pc: g(/^pc$/), pp: g(/^pp$/) + 5 * g(/^pe$/), po: g(/^po$/) + 10 * g(/^pl$/) };
    if (O.moedaTx) for (const k in O.moedaTx) O.moedas[k] = (O.moedas[k] || 0) + O.moedaTx[k];
  }
  O.xp = primeiroNumero(pg('', /^(xp|experiencepoints|pontosdeexperiencia|experience)$/)) || 0;
  const lg = Object.keys(C)
    .filter(k => /lang|idioma/.test(k))
    .map(k => C[k].v)
    .join('\n');
  idiomasDaFolha(O, lg);
  leIdiomasDoBloco(D, O, lg);
  if (D.bloco) us.add('languages');
  /* ferramentas, estilo de luta e maestrias escritos por extenso */
  leFerramentasDaFolha(C, O);
  /* talentos: só linhas que são o nome, para não confundir com o texto */
  {
    leTalentosDaFolha(C, O);
  }
  /* o que sobrou com texto vai para as anotações, com o nome do campo */
  const ND = NOMES_DOS_BLOCOS();
  const nt = new Map();
  guardaCamposSemUso(C, us, O, ND, nt);
  if (!campos) {
    const x = linhasDoPdf(D.t)
      .map(g => g.s)
      .join('\n');
    if (x) nt.set('Texto do PDF', x.slice(0, 9000));
  }
  if (!O.especie && O.espTx && D.bloco) nt.set('Espécie no PDF', O.espTx);
  O.notas = [...nt].map(([t, x]) => ({ t: t.slice(0, 60), x: x.slice(0, 9000) }));
  O.dv = dv;
  O.lido = [O.nome, O.classes.length, O.especie, O.bg, O.semAt === 6 ? '' : 1, O.ca, O.pvMax].filter(Boolean).length;
  /* pacote já contado ("Flechas (20)" com 20) não multiplica de novo */ O.itens.forEach(x => {
    const m = String(x.n || '').match(/\((\d+)\)\s*$/);
    if (m && +m[1] === +x.q) x.q = 1;
  });
  return O;
}

/* ---- conferir ---- */
async function pdfAbre(arq) {
  FOLHA_DO_PDF.R = null;
  if (!FOLHA_DO_PDF.css) {
    FOLHA_DO_PDF.css = 1;
    const s = document.createElement('style');
    s.textContent = PI_CSS;
    document.head.appendChild(s);
  }
  abreJanela(`<div class="pimp"><h3>Importar de um PDF</h3><p id="pist" role="status">Lendo “${esc(arq.name)}”…</p></div>`);
  try {
    await dadosCarrega();
    const D = await pdfLe(arq);
    if (!Object.keys(D.c).length && D.t.length < 12)
      throw {
        m:
          'Esse PDF não tem texto: é uma foto ou um escaneamento da ficha, e o site não lê imagens. ' +
          'Use o arquivo original (o PDF preenchido no computador ou exportado do D&D Beyond), ' +
          'ou crie a ficha pelo passo a passo.'
      };
    const O = pdfEntende(D);
    if (O.lido < 3)
      throw {
        m:
          'Abri o PDF, mas não reconheci uma ficha de D&D nele. ' +
          (Object.keys(D.c).length ? 'Os campos têm nomes que o site não conhece.' : 'Pode ser outro documento, ou uma folha em branco.')
      };
    FOLHA_DO_PDF.R = O;
    FOLHA_DO_PDF.arq = arq.name;
    pdfTela();
  } catch (e) {
    const elemento = $('#pist');
    if (!elemento) return;
    console.warn('PDF', e);
    elemento.innerHTML =
      esc((e && e.m) || 'Não consegui ler esse PDF.') +
      (`<span class="row" style="margin-top:14px;gap:8px"><button class="btn" data-a="importar">Tentar outro arquivo</button>` +
        `<button class="btn ghost" data-a="nova">Criar do zero</button></span>`);
  }
}
const seletorDaConferencia = (id, ops, v, x = '') => `<select id="${id}" data-pi="${id.slice(3)}">${x}${ops}</select>`;
function listasDaConferencia(O) {
  return [
    [
      'armas',
      'Armas',
      O.armas,
      x => x.nome + ' · ' + x.dado + ' ' + x.tipo + (x.base && !tiraAcentos(x.nome).includes(tiraAcentos(x.base)) ? ' · usa ' + x.base : '')
    ],
    ['magias', 'Magias', O.magias, x => x.n + (x.nv ? ' · ' + x.nv + 'º' : ' · truque') + (x.x ? ' · fora do catálogo' : x.o ? ' (no PDF: ' + x.o + ')' : '')],
    ['tal', 'Talentos', O.tal, k => TALENTOS_E_ITENS.T[k].n + (O.talN && O.talN[k] ? ' (no PDF: ' + O.talN[k] + ')' : '')],
    ['car', 'Características próprias', O.car || [], x => x.n],
    ['itens', 'Itens', O.itens, x => x.n + (x.q > 1 ? ' × ' + x.q : '') + (x.sint ? ' · sintonizado' : '')]
  ];
}
function classeNaConferenciaHTML(O, ficha, au, op, x, i) {
  return (
    `<div class="pig c"><div><label for="pi-c${i}">Classe${i ? ' ' + (i + 1) : ''}</label>` +
    `${seletorDaConferencia('pi-c' + i, opcoesDeClasse(ficha, x.c || ''), x.c, x.c ? '' : '<option value="" selected>— escolher —</option>')}</div>` +
    `<div><label for="pi-n${i}">Nível</label><input id="pi-n${i}" data-pi="n${i}" type="number" min="1" max="20" inputmode="numeric" value="${+x.n || 1}">` +
    `</div><div class="${au('sub')}"><label for="pi-s${i}">Subclasse</label>${
      x.c && +x.n >= REGRAS_DND.subNv(x.c, O.sis)
        ? seletorDaConferencia(
            'pi-s' + i,
            op(
              Object.entries(REGRAS_DND.SUB[x.c] || {}).filter(([k, v]) => pacoteLiberado(ficha, v)),
              x.sk
            )
          )
        : `<p class="mute" style="margin:10px 0">no ${x.c ? REGRAS_DND.subNv(x.c, O.sis) : 3}º nível</p>`
    }</div>`
  );
}
function topoDaConferenciaHTML(O, falta) {
  return (
    `<div class="pimp"><h3>Confira a ficha</h3><p class="mute">` +
    (O.fonte === 'campos'
      ? 'Li os campos preenchidos do PDF.'
      : O.fonte === 'bloco'
        ? 'Li esse PDF como um bloco de estatísticas: cada rótulo, a tabela de atributos e as seções.'
        : O.fonte === 'molde'
          ? 'Esse PDF foi impresso, mas reconheci o modelo da folha e li cada caixa no lugar dela.'
          : 'Esse PDF não tem campos, então li o texto impresso. Confira com mais atenção.') +
    ` Corrija` +
    ` o que precisar; o resto você ajusta depois na ficha.${O.dv.size ? ' <b class="pileg">O que está marcado em dourado é palpite.</b>' : ''}</p>
` +
    (` ` +
      (falta.length
        ? `<div class="info piav">Não reconheci ${falta.join(' nem ')}` +
          (!O.classes.length && O.clsTx ? ` (no PDF: “${esc(O.clsTx)}”)` : '') +
          `${!O.especie && O.espTx ? ` (no PDF: “${esc(O.espTx)}”)` : ''}.` +
          ` Escolha abaixo${!O.especie && O.espNova ? ' ou crie “' + esc(O.espNova) + '” como espécie sua, com o deslocamento do PDF' : ''}.</div>`
        : '') +
      `
`)
  );
}
function pdfTela() {
  const O = FOLHA_DO_PDF.R,
    F = {
      sis: O.sis,
      packs: O.sis === '2014' ? Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) : Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k))
    },
    au = k => (O.dv.has(k) ? ' piq' : ''),
    S = O.sis === '2014' ? PHB_2014.RACAS : ESPECIES,
    B = O.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES,
    op = (L, v) => `<option value="">— escolher —</option>` + opcoesComSelo(L, v, F),
    falta = [!O.classes.length && 'a classe', !O.especie && 'a espécie'].filter(Boolean),
    sc = document.querySelector('#modalroot .pimp'),
    y = (sc && sc.scrollTop) || 0;
  const cls = O.classes.length ? O.classes : [{ c: '', n: 1, sk: '' }];
  abreJanela(
    topoDaConferenciaHTML(O, falta) +
      ` <div id="piconf">${piConfereHTML()}</div>
 <div class="pig">` +
      (`<div class="pi2${O.nome ? '' : ' piq'}"><label for="pi-nome">Nome</label><input id="pi-nome" data-pi="nome" value="${esc(O.nome)}" maxlength="80"` +
        ` placeholder="O PDF está sem nome">`) +
      `</div><div><label for="pi-sis">Regras</label><select id="pi-sis" data-pi="sis"><option value="2014"${O.sis === '2014' ? ' selected' : ''}>5e (2014)</option>` +
      (`<option value="2024"${O.sis === '2024' ? ' selected' : ''}>D&D 2024</option></select></div></div>
 ` +
        cls.map((x, i) => classeNaConferenciaHTML(O, F, au, op, x, i) + `</div>`).join('') +
        `
` +
        (` ` +
          (cls.length > 1
            ? `<label class="pigest"><input type="checkbox" id="pi-gest" data-pi="gest"${O.gest ? ' checked' : ''}> <span>Classes em paralelo (gestalt):` +
              ` o personagem é de nível ${Math.max(...cls.map(x => +x.n || 1))}, não ${cls.reduce((s, x) => s + (+x.n || 1), 0)}</span>` +
              `</label>`
            : '') +
          `
`) +
        ` <div class="pig">`) +
      (`<div class="${au('especie')}"><label for="pi-especie">Espécie</label>` +
        `${seletorDaConferencia('pi-especie', op(Object.entries(S), O.especie) + (O.espNova ? `<option value="__hb"${O.especie === '__hb' ? ' selected' : ''}>Criar “${esc(O.espNova)}” na Oficina</option>` : ''))}</div>`) +
      (`<div><label for="pi-bg">Antecedente</label>${seletorDaConferencia('pi-bg', op(Object.entries(B), O.bg))}` +
        (!O.bg && O.bgTx ? `<small class="mute">No PDF: “${esc(O.bgTx.slice(0, 60))}”. Sem escolha, entra como antecedente próprio.</small>` : '') +
        `</div>`) +
      (`</div>
 <div class="piat">` +
        ATRIBUTOS.map(
          a =>
            `<div class="${au(a)}"><label for="pi-a${a}">${SIGLA_DO_ATRIBUTO[a]}</label><input id="pi-a${a}" data-pi="a${a}" type="number" min="1" max="30" inputmode="numeric"` +
            ` value="${+O.attr[a]}">` +
            `</div>`
        ).join('') +
        `</div>
` +
        ` <div class="piat tr">`) +
      `<div><label for="pi-ca">CA</label><input id="pi-ca" data-pi="ca" type="number" inputmode="numeric" value="${O.ca == null ? '' : O.ca}" placeholder="auto">` +
      (`</div><div><label for="pi-pvMax">PV máximos</label><input id="pi-pvMax" data-pi="pvMax" type="number" inputmode="numeric" value="` +
        `${O.pvMax == null ? '' : O.pvMax}"` +
        ` placeholder="auto">`) +
      `</div><div><label for="pi-arm">Armadura</label><select id="pi-arm" data-pi="armadura">${Object.entries(ARMADURAS)
        .map(([k, v]) => `<option value="${k}"${k === O.armadura ? ' selected' : ''}>${esc(v[0])}</option>`)
        .join('')}</select>` +
      (`</div></div>
 <h4>Salvaguardas</h4><div class="chips">` +
        ATRIBUTOS.map(
          a => `<button class="chip${O.saves[a] ? ' on' : ''}" data-a="pisv" data-v="${a}" aria-pressed="${!!O.saves[a]}">${NOME_DO_ATRIBUTO[a]}</button>`
        ).join('') +
        `</div>
` +
        ` <h4>Perícias <small class="mute">toque de novo para especialização</small>`) +
      (`</h4><div class="chips">` +
        PERICIAS.map(
          ([k, n]) =>
            `<button class="chip${O.skills[k] ? ' on' : ''}" data-a="pisk" data-v="${k}" aria-label="${n}: ` +
            `${['sem proficiência', 'proficiente', 'especialização'][O.skills[k] || 0]}">${n}${O.skills[k] === 2 ? ' ×2' : ''}</button>`
        ).join('') +
        `</div>
` +
        (` ` +
          listasDaConferencia(O)
            .map(([k, n, L, t]) =>
              L.length
                ? `<h4>${n} <small class="mute">${L.length} · toque para tirar</small></h4><div class="chips pirm">` +
                  L.map(
                    (x, i) => `<button class="chip" data-a="pirm" data-k="${k}" data-v="${i}" aria-label="Tirar ${esc(t(x))}">${esc(t(x))} ✕</button>`
                  ).join('') +
                  `</div>`
                : ''
            )
            .join('') +
          `
`) +
        (` ` +
          (O.notas.length
            ? `<details><summary>Vai para as anotações da ficha (${O.notas.length})</summary>` +
              O.notas.map(x => `<p><b>${esc(x.t)}</b><br><span class="mute">${esc(x.x.slice(0, 260))}${x.x.length > 260 ? '…' : ''}</span></p>`).join('') +
              `</details>`
            : '') +
          `
`) +
        ` <div class="row pifim">`) +
      (`<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="picria"${O.classes.length && O.classes[0].c ? '' : ' disabled'}>Criar` +
        ` ficha</button>`) +
      `</div></div>`
  );
  const nv = document.querySelector('#modalroot .pimp');
  if (nv) {
    nv.closest('.modal>div,.modal').classList.add('pimpw');
    nv.scrollTop = y;
    if (matchMedia('(pointer:coarse)').matches && document.activeElement) document.activeElement.blur();
  }
}
function acertaArmasDaFolha(ficha, O, contas, outras) {
  ficha.armas.forEach((arma, i) => {
    const o = O.armas[i];
    if (!o || o._a == null) return;
    let ataque = contaDoAtaque(ficha, arma, contas);
    if (
      !arma.base &&
      !arma.flag &&
      o._a !== ataque.hit &&
      contas.m.des > contas.m.for &&
      [0, 1, 2, 3].some(b => contas.m.des + contas.pb + (+arma.bonus || 0) + b === o._a)
    ) {
      arma.flag = 'f';
      ataque = contaDoAtaque(ficha, arma, contas);
    }
    if (!ataque.pr && [0, 1, 2, 3].some(b => ataque.hit + contas.pb + b === o._a)) {
      arma.profMan = true;
      ataque = contaDoAtaque(ficha, arma, contas);
    }
    let d = o._a - ataque.hit;
    if (d) {
      const a = ATRIBUTOS.find(
        a =>
          a !== ataque.a &&
          contas.m[a] !== contas.m[ataque.a] &&
          contas.m[a] - contas.m[ataque.a] === d &&
          (a === 'car' || a === 'sab' || a === 'int' || arma.flag !== 'r')
      );
      if (a && !(d > 0 && d <= 3 && !['car', 'sab', 'int'].includes(a))) arma.attr = a;
      else if (d > 0 && d <= 3 && !+arma.bonus) arma.bonus = d;
      ataque = contaDoAtaque(ficha, arma, contas);
    }
    if (o._d == null) return;
    const mdn = (ataque.dmg.match(/d\d+([+-]\d+)?$/) || [])[1] || 0,
      e = o._d - mdn;
    if (!e || (!o._s && !outras) || (e === -2 && contas.ft.duelo) || Math.abs(e) > 12) return;
    arma.bdano = bonusDeDanoDe(arma) + e;
  });
}
function poeDefesasDaFolha(ficha, O) {
  if (O.def) {
    const t = (x, r) =>
        x
          ? r +
            ' a ' +
            tiraAcentos(x)
              .replace(/encantad/g, 'enfeiticad')
              .replace(/necrotico/g, 'necrótico')
              .replace(/acido/g, 'ácido')
              .replace(/eletrico/g, 'elétrico')
              .replace(/psiquico/g, 'psíquico')
              .replace(/enfeiticado/g, 'enfeitiçado')
              .replace(/[.;]+/g, ',')
              .replace(/,\s*$/, '') +
            '.'
          : '',
      x = [t(O.def.res, 'Resistência'), t(O.def.imu, 'Imune')].filter(Boolean).join(' ');
    if (x) {
      const q = () => {
          const z = new Set();
          defesasDaFicha(ficha).forEach(d => d.on && d.t.forEach(k => z.add(d.tp + k)));
          return z.size + Object.keys(condicaoImunidadeFicha({ ...ficha, id: uid() })).length;
        },
        a = q();
      ficha.feats.push({ n: 'Defesas do PDF', t: x, nv: '' });
      if (q() === a) ficha.feats.pop();
    }
  }
}
function poeCaracteristicasDaFolha(ficha, O) {
  (O.car || []).forEach(x => {
    ficha.feats.push({ n: x.n.slice(0, 80), t: x.t.slice(0, 3000), nv: '' });
    const busca = tiraAcentos(x.t),
      m = busca.match(/(?:somar|acrescentar|adicionar|causar|causo|soma|adiciona|acrescenta)\s+(?:mais\s+)?\+?(\d*d\d+(?:\+\d+)?|\d+)\b[^.;]{0,40}\bdano/);
    if (m) {
      const tipo = TIPOS_DE_DANO.find(q =>
        new RegExp('dano (?:de |extra de |adicional de )?' + tiraAcentos(q) + '|' + tiraAcentos(q) + ' adicional').test(busca.slice(m.index))
      );
      (ficha.dmgCustom = ficha.dmgCustom || []).push({
        id: 'cx' + uid(),
        n: x.n.slice(0, 40),
        e: m[1],
        so: '',
        q: (tipo ? tipo + ' · ' : '') + (/uma vez por turno|1x ?\/ ?turno/.test(busca) ? 'uma vez por turno' : 'do PDF')
      });
    }
    const rd = busca.match(/reduz\w*[^.;]{0,30}\bdano\b[^.;]{0,25}\bem\s+\+?(\d+)\s*(\(prof)?/);
    if (rd && !ficha.redD) ficha.redD = rd[2] ? { on: true, n: x.n.slice(0, 40), m: 'pb' } : { on: true, n: x.n.slice(0, 40), m: 'fixo', v: +rd[1] };
  });
}
/* liga o que explica os números do PDF: itens em uso, estilo, maestrias, atributo e bônus de cada arma */
function piAfina(ficha, O) {
  poeCaracteristicasDaFolha(ficha, O);
  poeDefesasDaFolha(ficha, O);
  if (O.ign && ignoraPorAdepto(ficha)) ficha.ignE = [O.ign];
  (O.usos || []).forEach(u => {
    const re = /metam|feiticaria/.test(u.t) ? /^pontos$/ : /canaliz|channel/.test(u.t) ? /^canal/ : null,
      r = re && recursosDaFicha(ficha, calcula(ficha)).find(x => re.test(x.id));
    if (r && +r.max === u.b && u.a < u.b) ficha.res[r.id] = u.b - u.a;
  });
  escGrupos(ficha).forEach(({ g, max }) => {
    const v = /^metamagia/.test(g.id)
        ? (O.meta || []).map(q => (g.o.find(o => new RegExp(q).test(tiraAcentos(o[0] + ' ' + o[1]))) || [])[0]).filter(Boolean)
        : /^maest/.test(g.id)
          ? (O.maest || []).map(x => 'w:' + x)
          : /^est[A-Z]$/.test(g.id)
            ? O.est || []
            : [],
      ok = v.filter(k => g.o.some(o => o[0] === k)).slice(0, max);
    if (ok.length) (ficha.esc = ficha.esc || {})[g.id] = ok;
  });
  const erro = () => piCompara(ficha, O).filter(x => !x.ok && /^(ca|sv|sk)/.test(x.k)).length;
  ficha.itens.forEach(item => {
    const q = pedeSintonia(item);
    if (item.eq || !efeitosDoItem(item) || (q && ficha.itens.filter(x => x.sint).length > 2)) return;
    const a = erro();
    item.eq = true;
    item.sint = q;
    if (erro() >= a) {
      item.eq = false;
      item.sint = false;
    } else (ficha._uso = ficha._uso || []).push(item.n);
  });
  const contas = calcula(ficha),
    outras = O.armas.some(w => w._s);
  acertaArmasDaFolha(ficha, O, contas, outras);
}
/* compara o que o PDF diz com o que a ficha calcula */
function piCompara(ficha, O) {
  const contas = calcula(ficha),
    lista = [],
    au = +(((contas.auto || []).join('|').match(/Aura de Proteção \+(\d+)/) || [])[1] || 0),
    p = (k, n, a, b) => {
      if (a != null && a !== '')
        lista.push({
          k,
          n,
          a,
          b,
          ok: a === b || (!!au && k.startsWith('sv_') && b - au === a),
          aura: a !== b && !!au && k.startsWith('sv_') && b - au === a ? au : 0
        });
    };
  p('ca', 'CA', O.ca, contas.ca);
  p('pv', 'PV máximos', O.pvMax, contas.pv);
  p('ini', 'Iniciativa', O.ini, contas.ini);
  p('pas', 'Percepção passiva', O.pas, contas.pas);
  if (contas.casters.length) {
    const z = k =>
      contas.casters.some(x => x[k] === O[k === 'dc' ? 'cdM' : 'atM']) ? O[k === 'dc' ? 'cdM' : 'atM'] : Math.max(...contas.casters.map(x => x[k]));
    p('cdm', 'CD das magias', O.cdM, z('dc'));
    p('atm', 'Ataque com magia', O.atM, z('atk'));
  }
  {
    const t = String(O.desl || '').replace(',', '.'),
      m = t.match(/([\d.]+)\s*m\b/i),
      n = parseFloat((t.match(/[\d.]+/) || [])[0]);
    if (n > 0 && n < 200) p('desl', 'Deslocamento (m)', m ? +m[1] : n >= 15 ? Math.round(n * 3) / 10 : n, Math.round(contas.desl * 10) / 10);
  }
  ATRIBUTOS.forEach(a => p('sv_' + a, 'Salvaguarda de ' + NOME_DO_ATRIBUTO[a], (O.ls || {})[a], contas.sv[a]));
  PERICIAS.forEach(([k, n]) => p('sk_' + k, n, (O.lk || {})[k], contas.sk[k]));
  ficha.armas.forEach((arma, i) => {
    const o = O.armas[i];
    if (!o || o._a == null) return;
    const k = contaDoAtaque(ficha, arma, contas);
    p('at_' + i, arma.nome + ': acerto', o._a, k.hit);
    if (o._s) p('da_' + i, arma.nome + ': dano', o._d, +((k.dmg.match(/d\d+([+-]\d+)?$/) || [])[1] || 0));
  });
  return lista;
}
function piConfereHTML() {
  const O = FOLHA_DO_PDF.R;
  if (!O || !O.classes.some(x => x.c)) return '';
  let f, L;
  try {
    f = pdfCria(JSON.parse(JSON.stringify({ ...O, dv: 0 })));
    L = piCompara(f, O);
  } catch (e) {
    console.warn('PDF', e);
    return '';
  }
  if (!L.length) return '';
  const er = L.filter(x => !x.ok),
    aj = [];
  (f.caX || []).forEach(x => aj.push('CA ' + comSinal(x.v)));
  if (f.pv.bonus) aj.push('PV ' + comSinal(f.pv.bonus));
  const us = f._uso || [];
  const num = x => (/^(ca|pv|pas|desl|cdm)/.test(x.k) ? v => String(v).replace('.', ',') : comSinal);
  return (
    `<div class="info picf${er.length ? '' : ' ok'}"><b>` +
    (er.length ? `${L.length - er.length} de ${L.length} números batem com o PDF` : `Os ${L.length} números conferidos batem com o PDF`) +
    `</b>` +
    (er.length
      ? `<ul>` +
        er
          .map(
            x =>
              `<li>${esc(x.n)}: PDF <b>${num(x)(x.a)}</b>, na Forja <b>${num(x)(x.b)}</b>` +
              (/^da_/.test(x.k) && x.b - x.a === 2 && calcula(f).ft.duelo ? ' (Duelismo soma +2 no corpo a corpo)' : '') +
              `</li>`
          )
          .join('') +
        `</ul>`
      : '') +
    (L.some(x => x.aura)
      ? `<p class="mute">As salvaguardas do PDF estão sem a Aura de Proteção; na Forja, ela já entra (+${L.find(x => x.aura).aura}).</p>`
      : '') +
    (O.skA
      ? `<p class="mute">Pelo bônus do PDF, usam outro atributo: ${esc(
          Object.entries(O.skA)
            .map(([k, a]) => PERICIAS.find(x => x[0] === k)[1] + ' (' + SIGLA_DO_ATRIBUTO[a] + ')')
            .join(', ')
        )}.</p>`
      : '') +
    (us.length ? `<p class="mute">Entra em uso, porque explica os números: ${esc(us.join(', '))}.</p>` : '') +
    (aj.length ? `<p class="mute">Para bater, a ficha leva um ajuste: ${aj.join(' e ')}. Pode ser um bônus que não está escrito no PDF.</p>` : '') +
    `</div>`
  );
}
const piConfere = () => {
  const e = document.getElementById('piconf');
  if (e) e.innerHTML = piConfereHTML();
};
/* guarda na Oficina a espécie que só existe no PDF */
function piEspecieNova(O) {
  const id = uid(),
    v = String(O.desl || '').replace(/(\d),(\d)/g, '$1.$2'),
    q = re => {
      const m =
        v.match(new RegExp('([\\d.]+)\\s*(?:m|ft|p[eé]s)?\\.?\\s*(?:de\\s+)?(?:' + re + ')', 'i')) || v.match(new RegExp('(?:' + re + ')\\s*([\\d.]+)', 'i'));
      return m ? (/ft|p[eé]s/i.test(v) ? Math.round(+m[1] * 3) / 10 : +m[1]) : 0;
    },
    L = piCompara(pdfCria({ ...O, especie: '', car: [] }), O).find(x => x.k === 'desl'),
    m = L ? Math.max(0, Math.round((9 + L.a - L.b) * 10) / 10) : 9,
    h = {
      id,
      tipo: 'esp',
      nome: O.espNova,
      sis: O.sis,
      m,
      voo: q('v[oôó]o|fly'),
      nado: q('nata[cç][aã]o|swim'),
      escal: q('escalada|climb'),
      etr: [],
      updatedAt: Date.now()
    };
  CRIACOES[id] = h;
  gravaCriacoes();
  registraCriacoes();
  if (typeof enviaCriacao === 'function') enviaCriacao(id);
  return 'hb_' + id;
}
function poeMagiasDaFolha(O, C0, f, contas) {
  O.magias.forEach(magia => {
    const s = MAGIAS_DND.porNome[magia.n.toLowerCase()];
    if (!s && !magia.x) return;
    const cs = contas.casters.map(x => x.c),
      cls = magia.cls && cs.includes(magia.cls) ? magia.cls : cs.find(c => ((s || {}).cl || []).includes(c)) || cs[0] || C0[0].c;
    f.magias.push({
      nome: s ? s.n : magia.n,
      nv: s ? s.nv : magia.nv,
      dano: '',
      prep: magia.p !== false,
      cls,
      ab: '',
      tag: magia.tag || '',
      livre: !!magia.livre
    });
  });
}
function fichaNovaDaFolha(O, C0, bg0) {
  return {
    id: uid(),
    v: 1,
    ...(O.gest && C0.length > 1 ? { gest: 1 } : {}),
    sis: O.sis,
    packs: [
      ...new Set(
        [
          ...C0.map(x => (REGRAS_DND.SUB[x.c][x.sk] || {}).pk),
          ...C0.map(x => CLASSES[x.c].pk),
          ((O.sis === '2014' ? PHB_2014.RACAS : ESPECIES)[O.especie] || {}).pk,
          (bg0 || {}).pk,
          ...O.magias.map(m => (MAGIAS_DND.porNome[m.n.toLowerCase()] || {}).pk),
          ...O.tal.map(k => TALENTOS_E_ITENS.T[k].pk)
        ]
          .filter(p => p && p !== 'hb' && p !== 'phb14' && p !== 'dmg')
          .map(baseP)
      )
    ],
    nome: (O.nome || '').trim().slice(0, 80) || 'Ficha do PDF',
    jogador: String(O.jogador || '').slice(0, 80),
    especie: O.especie === '__hb' ? 'humano' : O.especie || 'humano',
    bg: O.bg || 'custom',
    bgc: O.bg ? undefined : { n: String(O.bgTx || '').slice(0, 80) || 'Antecedente próprio', sk: [] },
    alinhamento: O.alin || '',
    classes: C0.map(x => ({ c: x.c, n: Math.max(1, Math.min(20, +x.n || 1)), sk: x.sk || '', sub: x.sk ? nomeDaSubclasse(x.c, x.sk, '') : '' })),
    res: {},
    feats: [],
    attr: { ...O.attr },
    saves: { ...O.saves },
    skills: { ...O.skills },
    ...(O.skA ? { skA: { ...O.skA } } : {}),
    armadura: O.armadura || 'nenhuma',
    escudo: !!O.escudo,
    caBonus: 0,
    pv: { atual: 0, temp: Math.max(0, +O.pvTp || 0), bonus: 0 },
    hd: {},
    morte: { s: 0, f: 0 },
    insp: !!O.insp,
    armas: O.armas.map(({ _a, _d, _s, _f, ...w }) => ({ ...w })),
    slots: {},
    pactUsed: 0,
    magias: [],
    talentos: '',
    equip: '',
    notas: '',
    moedas: { ...O.moedas },
    idiomas: O.idiomas.slice(),
    ferr: Object.fromEntries((O.ferr || []).map(k => [k, 1])),
    itens: [],
    conc: '',
    inv: [],
    esc: {},
    tl: O.tal.map(k => ({ k, n: TALENTOS_E_ITENS.T[k].n, src: 'PDF' })),
    grupos: [{ id: uid(), n: 'Do PDF', notas: O.notas.map(x => ({ id: uid(), t: x.t, x: x.x })) }]
  };
}
/* monta a ficha e acerta CA e PV para baterem com o PDF */
function pdfCria(O) {
  const C0 = O.classes.filter(x => x.c),
    bg0 = (O.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES)[O.bg],
    f = fichaNovaDaFolha(O, C0, bg0);
  arrumaFicha(f);
  O.itens.forEach(item => {
    const quantos = f.itens.length;
    if (item.k) {
      for (let i = 0; i < (TALENTOS_E_ITENS.I[item.k].cat === 'Mágico' ? 1 : item.q) && i < 99; i++) adicionaItem(f, item.k);
    } else f.itens.push({ k: '', n: item.n, q: item.q, kg: 0, eq: false, sint: false, max: 0, cg: 0 });
    f.itens.slice(quantos).forEach(i => {
      i.eq = !!item.sint;
      i.sint = !!item.sint;
    });
  });
  piAfina(f, O);
  const contas = calcula(f);
  poeMagiasDaFolha(O, C0, f, contas);
  let c = calcula(f);
  if (O.pvMax > 0) f.pv.bonus = O.pvMax - c.pv;
  if (O.ca != null && +O.ca > 0 && +O.ca !== c.ca) f.caX = [{ id: uid(), n: 'Ajuste do PDF', v: +O.ca - c.ca, on: true }];
  c = calcula(f);
  f.pv.atual = Math.max(0, Math.min(c.pv, O.pvAt != null && O.pvAt >= 0 ? O.pvAt : c.pv));
  if (O.xp > 0) f.xp = O.xp;
  return f;
}
document.addEventListener('change', evento => {
  const k = evento.target.dataset && evento.target.dataset.pi,
    O = FOLHA_DO_PDF.R;
  if (!k || !O) return;
  const valor = evento.target.value;
  let re = 0;
  if (/^[cns]\d$/.test(k) && k !== 'ca') {
    const i = +k[1];
    if (!O.classes[i]) O.classes[i] = { c: '', n: 1, sk: '' };
    const classe = O.classes[i];
    if (k[0] === 'c') {
      classe.c = valor;
      classe.sk = '';
    } else if (k[0] === 'n') classe.n = Math.max(1, Math.min(20, +valor || 1));
    else classe.sk = valor;
    O.dv.delete('sub');
    re = 1;
  } else if (/^a(for|des|con|int|sab|car)$/.test(k)) {
    O.attr[k.slice(1)] = Math.max(1, Math.min(30, +valor || 10));
    O.dv.delete(k.slice(1));
    evento.target.parentElement.classList.remove('piq');
  } else if (k === 'gest') O.gest = evento.target.checked ? 1 : 0;
  else if (k === 'ca' || k === 'pvMax') O[k] = valor === '' ? null : +valor;
  else if (k === 'sis') {
    O.sis = valor;
    FOLHA_DO_PDF.sis = valor;
    const F = O.sis === '2014' ? PHB_2014.RACAS : ESPECIES;
    if (!F[O.especie]) {
      const m = achaNoTexto(
        O.espTx || '',
        Object.entries(F)
          .map(([a, b]) => [b.n, a])
          .concat(
            PI_ESPECIE.split('|')
              .map(x => x.split('='))
              .filter(x => F[x[1]])
          )
      );
      O.especie = m ? m.k : '';
    }
    if (!(valor === '2014' ? PHB_2014.BGS : ANTECEDENTES)[O.bg]) O.bg = '';
    O.classes.forEach(classe => {
      const b = classe.sk && subclasseSemPacote(classe.sk, valor !== '2014');
      classe.sk = b
        ? Object.keys(REGRAS_DND.SUB[classe.c]).find(
            k =>
              pacoteLiberado({ sis: valor, packs: Object.keys(NOME_DOS_PACOTES).filter(z => !/14$/.test(z)) }, REGRAS_DND.SUB[classe.c][k]) &&
              subclasseSemPacote(k, valor === '2014') === b
          ) || achaSubclasse(classe.c, classe.tx || '', valor)
        : achaSubclasse(classe.c, classe.tx || '', valor);
    });
    O.tal = O.tal.map(k =>
      valor === '2014' ? (TALENTOS_E_ITENS.T[k + '14'] ? k + '14' : k) : TALENTOS_E_ITENS.T[k.replace(/14$/, '')] ? k.replace(/14$/, '') : k
    );
    re = 1;
  } else {
    O[k] = valor;
    if (k === 'especie') {
      O.dv.delete(k);
      re = 1;
    }
  }
  if (re) {
    const id = evento.target.id;
    pdfTela();
    const n = document.getElementById(id);
    if (n) n.focus();
  } else piConfere();
});
Object.assign(act, {
  pisv(botao) {
    const O = FOLHA_DO_PDF.R,
      k = botao.dataset.v;
    O.saves[k] ? delete O.saves[k] : (O.saves[k] = 1);
    botao.classList.toggle('on');
    botao.setAttribute('aria-pressed', !!O.saves[k]);
    piConfere();
  },
  pisk(botao) {
    const O = FOLHA_DO_PDF.R,
      k = botao.dataset.v,
      n = ((O.skills[k] || 0) + 1) % 3;
    if (n) O.skills[k] = n;
    else delete O.skills[k];
    const N = PERICIAS.find(x => x[0] === k)[1];
    botao.classList.toggle('on', !!n);
    botao.textContent = N + (n === 2 ? ' ×2' : '');
    botao.setAttribute('aria-label', N + ': ' + ['sem proficiência', 'proficiente', 'especialização'][n]);
    piConfere();
  },
  pirm(b) {
    FOLHA_DO_PDF.R[b.dataset.k].splice(+b.dataset.v, 1);
    pdfTela();
  },
  picria() {
    const O = FOLHA_DO_PDF.R;
    if (!O || !O.classes.some(x => x.c)) return;
    if (O.especie === '__hb') O.especie = piEspecieNova(O);
    const f = pdfCria(O);
    delete f._uso;
    FOLHA_DO_PDF.R = null;
    fechaJanela();
    salvaFicha(f);
    abreFicha(f.id);
    mostraRolagem({
      label: 'Importado do PDF',
      total: '✓',
      det: 'Confira equipamento, magias preparadas e escolhas de classe. O resto do texto está em Anotações.'
    });
  }
});
const PI_CSS =
  '.pimpw.pimpw{width:min(820px,100%);max-height:90vh}.pimp{display:grid;gap:14px;min-width:0}.pimp>p{margin:0}.pimp ' +
  'h4{margin:6px 0 -6px;font-size:16px}.pimp h4 small{font-weight:500}.pig{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pig.c{grid-template-columns:minmax(0,1.2fr) ' +
  '76px minmax(0,1.6fr)}.pi2+div{min-width:0}.pimp input,.pimp select{width:100%}.piat{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.piat.tr{grid-template-columns:90px ' +
  '130px minmax(0,1fr)}.piat input{text-align:center;font-weight:700}.piq input,.piq ' +
  'select{border-color:var(--gold);border-width:2px}.pileg{color:var(--gold)}.pigest{display:flex;gap:10px;align-items:center;min-height:44px;margin:0}.pigest ' +
  'input{width:20px;height:20px;flex:none}.piav,.picf{border-left:4px solid var(--gold)}.picf.ok{border-left-color:var(--ok,#2e7d32)}.picf ' +
  'ul{margin:6px 0 0;padding-left:20px}.picf p{margin:6px 0 0;font-size:14px}.pirm .chip{font-size:14px;min-height:36px}.pimp ' +
  'details p{margin:8px 0;white-space:pre-line;font-size:14px}.pimp summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}.pifim{justify-content:flex-end;gap:8px;position:sticky;bottom:-20px;background:var(--panel);padding:12px ' +
  '0 20px;margin-bottom:-20px;z-index:2}@media(max-width:600px){.pig{grid-template-columns:minmax(0,1fr)}.pig.c{grid-template-columns:minmax(0,1fr) ' +
  '76px}.pig.c>:last-child{grid-column:1/-1}.piat{grid-template-columns:repeat(3,minmax(0,1fr))}.piat.tr{grid-template-columns:80px ' +
  'minmax(0,1fr)}.piat.tr>:last-child{grid-column:1/-1}}';
/*fim-pdf*/

/* o que o resto do site usa deste módulo (pelo objeto que modulo('importar') devolve) */
export {
  FOLHA_DO_PDF,
  soLetrasENumeros,
  linhasDoPdf,
  pdfLe,
  pdfAbre,
  pdfEntende,
  piClasses,
  piArmadura,
  achaMagia,
  achaNoTexto,
  FERRAMENTAS_NO_PDF,
  IDIOMAS_NO_PDF
};
