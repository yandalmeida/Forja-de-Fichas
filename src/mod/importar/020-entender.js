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
function achaSubclasse(classe, txt, sis) {
  if (!txt || !classe) return '';
  const f = { sis, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) },
    K = Object.keys(REGRAS_DND.SUB[classe] || {}).filter(
      // folha de 2024: o Artífice é o da Forja do Artífice, não o da Tasha
      k => pacoteLiberado(f, REGRAS_DND.SUB[classe][k]) && !(classe === 'artifice' && sis !== '2014' && /^tce_/.test(k))
    ),
    base = k => k.replace(/^[a-z]+\d*_/, '').replace(/24$/, ''),
    achada = achaNoTexto(
      txt,
      (PI_SUB[classe] || '')
        .split('|')
        .filter(Boolean)
        .map(x => x.split('='))
    );
  const of = K.sort(
    (x, y) =>
      (seloDe(REGRAS_DND.SUB[classe][x].pk) === 'of' ? 0 : 1) - (seloDe(REGRAS_DND.SUB[classe][y].pk) === 'of' ? 0 : 1) ||
      (/_/.test(x) ? 1 : 0) - (/_/.test(y) ? 1 : 0)
  );
  if (achada) {
    const todas = (PI_SUB[classe] || '')
      .split('|')
      .map(x => x.split('='))
      .filter(x => x[0].length === achada.n && temPalavra(tiraAcentos(txt), x[0]))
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
      of
        .map(k => [REGRAS_DND.SUB[classe][k].n.replace(/\s*\(.*\)$/, ''), k])
        .concat(of.map(k => [curto(REGRAS_DND.SUB[classe][k].n), k]).filter(x => x[0].length > 4))
    );
  return p ? p.k : '';
}
function piClasses(txt, nv, sub, sis) {
  const N = [...Object.entries(CLASSES_NO_PDF), ...Object.keys(CLASSES).map(k => [CLASSES[k].n, k])],
    classes = [];
  String(txt || '')
    .split(/\s*(?:[\/,;&+|\n]|\band\b|\be\b)\s*/i)
    .forEach(p => {
      const m = achaNoTexto(p, N);
      if (!m || classes.some(x => x.c === m.k)) return;
      const n = primeiroNumero(p);
      classes.push({ c: m.k, n: n && Math.abs(n) < 31 ? Math.abs(n) : 0, tx: p });
    });
  if (classes.length === 1 && !classes[0].n) classes[0].n = nv || 1;
  poeLadosDoTexto(classes, txt); // "Guerreiro 5 // Mago 5" (022)
  completaNiveis(classes, nv);
  classes.forEach(x => {
    x.n = x.n || 1;
    x.sk = x.n >= REGRAS_DND.subNv(x.c, sis) ? achaSubclasse(x.c, x.tx, sis) || achaSubclasse(x.c, sub, sis) : '';
  });
  return classes;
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
    bonus = +(nome.match(/\+(\d)\b/) || [])[1] || 0,
    arma = m && ARMAS_DND.find(x => x[0] === m.k),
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
    naFolha = {
      _a: primeiroNumero(atk),
      _d: dm ? (dm[2] ? (dm[1] === '+' ? 1 : -1) * dm[2] : 0) : null,
      _s: !!(dm && dm[2]),
      _f: /acuidade|finesse/i.test(obs || ''),
      obs: [String(obs || '').trim(), /\d/.test(sob) ? 'Dano: ' + String(dano).trim() : ''].filter(Boolean).join(' · ').slice(0, 300)
    };
  if (!arma && !dd && !/unarmed|desarmad/.test(busca)) return null;
  if (arma)
    return {
      nome: (z => (z === tiraAcentos(arma[0]) || PI_ARMA[z] ? arma[0] + (bonus ? ' +' + bonus : '') : nome))(busca.replace(/,?\s*\+\d\b,?\s*/, ' ').trim()),
      dado: danoBaseDaArma(arma, FOLHA_DO_PDF.sis || '2024'),
      tipo: arma[2],
      flag: arma[3],
      prof: true,
      bonus: bonus,
      attr: 'auto',
      base: arma[0],
      ...naFolha
    };
  return {
    nome: /^unarmed strike$/.test(busca) ? 'Golpe desarmado' : nome,
    dado: dd ? dd[0] : '1',
    tipo: tipo ? tipo.k : 'concussão',
    flag: naFolha._f ? 'f' : '',
    prof: true,
    bonus: bonus,
    attr: 'auto',
    ...naFolha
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
/* nome sem espaço nem acento: acha "BagofHolding" e "Sacode Dormir", que a leitura de imagem gruda, e também o nome em inglês do catálogo */
function itemPeloNomeColado(nome) {
  const colado = soLetrasENumeros(nome.replace(/\(.*?\)/g, ''));
  if (colado.length < 6) return '';
  const doCatalogo = Object.entries(TALENTOS_E_ITENS.I).filter(([, v]) => !v.oculto && v.n);
  const chaves = doCatalogo.filter(([k, v]) => [v.n, ...nomeEmIngles('item', k).split(' / ')].some(n => n && soLetrasENumeros(n) === colado)).map(([k]) => k);
  const apelidos = [...Object.entries(PACOTES_NO_PDF), ...Object.entries(ITENS_NO_PDF)];
  // nome comprido com uma ou duas letras trocadas ("Porções de Raçê") ainda é o mesmo item
  const apelido =
    apelidos.find(([e]) => soLetrasENumeros(e) === colado) || (colado.length > 11 && apelidos.find(([e]) => piDistancia(soLetrasENumeros(e), colado) <= 2));
  return chaves.find(k => /^m_/.test(k)) || chaves[0] || (apelido ? apelido[1] : '');
}
/* "Pergaminhos de Armadura Arcana": o pergaminho do círculo certo, já com a magia escrita */
function pergaminhoComMagia(nome) {
  const [, escrita] = nome.match(/^pergaminhos?\s+(?:de\s+|da\s+magia\s+)?(.{4,})$/i) || [];
  const magia = escrita && MAGIAS_DND.porNome[(piMagiaF(escrita, null) || '').toLowerCase()];
  if (!magia) return null;
  const chave = 'm_perg' + Math.max(1, magia.nv);
  return TALENTOS_E_ITENS.I[chave] ? { k: chave, n: TALENTOS_E_ITENS.I[chave].n, magia: magia.n } : null;
}
function piItem(nome, quantos) {
  nome = String(nome || '')
    .replace(/^[\s•*\-–]+/, '')
    .replace(/\s*[-–]\s*\d+(?:[.,]\d+)?\s*kg\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!nome || nome.length < 2 || nome.length > 90) return null;
  const m = nome.match(/^(\d{1,3})\s*(?:x|×)?\s+(.+)$/i) || nome.match(/^(.+?)\s*(?:x|×|\()\s*(\d{1,3})\)?$/i);
  if (m) {
    const a = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
    quantos = quantos || +a[0];
    nome = a[1].trim();
  }
  const sg_ = z => z.replace(/\b(torch)es\b/g, '$1').replace(/([a-z]{3,}[^s])s\b/g, '$1'),
    busca = tiraAcentos(nome).replace(/’/g, "'"),
    noSingular = sg_(busca);
  let chave = '';
  const lm = z =>
      z
        .replace(/-/g, ' ')
        .replace(/\(.*?\)/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    tb = lm(busca),
    par = (busca.match(/\(([^)]*)\)/) || [])[1] || '',
    ex =
      Object.entries(TALENTOS_E_ITENS.I).find(([z, v]) => !v.oculto && tiraAcentos(v.n) === busca) ||
      (tb.length > 2 &&
        Object.entries(TALENTOS_E_ITENS.I)
          .filter(([z, v]) => !v.oculto && lm(tiraAcentos(v.n)) === tb)
          .sort((a, b) => /^m_/.test(b[0]) - /^m_/.test(a[0]))[0]);
  if (ex) chave = ex[0];
  else if (PACOTES_NO_PDF[tb] || PACOTES_NO_PDF[sg_(tb)]) chave = PACOTES_NO_PDF[tb] || PACOTES_NO_PDF[sg_(tb)];
  else if (par && Object.keys(ITENS_NO_PDF).some(e => e === par || e === par + ' pack')) chave = ITENS_NO_PDF[par] || ITENS_NO_PDF[par + ' pack'];
  else
    for (const [e, z] of Object.entries(ITENS_NO_PDF))
      if (busca === e || busca.startsWith(e + ' (') || busca.startsWith(e + ',') || noSingular === sg_(e)) {
        chave = z;
        break;
      }
  if (!chave) chave = itemPeloNomeColado(nome);
  if (!chave && /^po[cç][aã]o de resist[eê]ncia/i.test(nome)) return { k: '', n: nome, q: Math.max(1, quantos || 1), sint: 0 };
  if (chave && !TALENTOS_E_ITENS.I[chave]) chave = '';
  quantos = Math.max(1, Math.min(999, quantos || 1));
  const pergaminho = !chave && pergaminhoComMagia(nome);
  if (pergaminho) return { ...pergaminho, q: quantos, sint: 0 };
  if (!chave && quantos > 1 && /^[^\s]+[aeo]s$/i.test(nome)) nome = nome.slice(0, -1);
  return { k: chave, n: chave ? TALENTOS_E_ITENS.I[chave].n : nome, q: quantos, sint: /sintoniz|attuned/i.test(par) ? 1 : 0 };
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

function guardaCamposSemUso(campos, us, O, NOMES, nt) {
  Object.keys(campos).forEach(chave => {
    if (
      us.has(chave) ||
      (chave === 'race' && O.especie && 0) ||
      (/^(size|tamanho)$/.test(chave) && /^(m[eé]dio|medium|pequeno|small)$/i.test(campos[chave].v)) ||
      /^(charactername|classlevel|race|especie)\d$/.test(chave) ||
      (/^(st|checkbox|slots|total|hd|hit|eqw|eqq|image|characterimage|encumb|lift|push|weightc)/.test(chave) && campos[chave].v.length < 40) ||
      (/^[+-]?[\d\s.,/]*$/.test(campos[chave].v) && !/^(age|height|weight|idade|altura|peso)$/.test(chave)) ||
      campos[chave].v.length < 2
    )
      return;
    const b = chave.replace(/\d+$/, ''),
      n = NOMES[b] || NOMES[chave] || { featurestraits: 'Características e traços' }[b] || campos[chave].n.replace(/([a-z])([A-Z])/g, '$1 $2');
    nt.set(n, (nt.has(n) ? nt.get(n) + '\n' : '') + campos[chave].v);
  });
}
function leTalentosDaFolha(campos, resumo) {
  const chaves = Object.keys(campos).filter(k => /feat|talento|trait|caracter/.test(k)),
    lista = chaves
      .flatMap(k => campos[k].v.split(/\n|,/))
      .map(s =>
        tiraAcentos(s)
          .replace(/^[\s•*=\-–]+/, '')
          .replace(/[\s•*=:.\-–]+$/, '')
          .replace(/\s*[•·(|].*$/, '')
          .trim()
      )
      .filter(s => s.length > 3 && s.length < 40),
    daEdicao = { sis: resumo.sis, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) },
    nomes = new Map([
      ...Object.entries(PI_TALENTO),
      ...Object.entries(TALENTOS_EM_PORTUGUES),
      ...Object.entries(TALENTOS_E_ITENS.T)
        .filter(([k, t]) => pacoteLiberado(daEdicao, t) && !(resumo.sis !== '2014' && /14$/.test(k)))
        .map(([k, t]) => [tiraAcentos(t.n), k])
    ]);
  const L0 = chaves
    .flatMap(k => campos[k].v.split('\n'))
    .map(s =>
      tiraAcentos(s)
        .split(/[:.]\s|\s*=\s*|\s[-–]\s/)[0]
        .replace(/^[\s•*\-–]+/, '')
        .trim()
    )
    .filter(s => s.length > 3 && s.length < 50);
  resumo.talN = {};
  resumo.tal = [
    ...new Set(
      [...L0, ...lista]
        .map(s => {
          let k = nomes.get(s);
          if (!k) return '';
          const k0 = k;
          if (resumo.sis === '2014') k = /14$/.test(k) ? k : PI_T14[k] || (TALENTOS_E_ITENS.T[k + '14'] ? k + '14' : k);
          else if (/14$/.test(k)) k = '';
          if (!TALENTOS_E_ITENS.T[k] || !pacoteLiberado(daEdicao, TALENTOS_E_ITENS.T[k])) return '';
          if (TALENTOS_EM_PORTUGUES[s] === k0 && tiraAcentos(TALENTOS_E_ITENS.T[k].n) !== s) resumo.talN[k] = s[0].toUpperCase() + s.slice(1);
          return k;
        })
        .filter(Boolean)
    )
  ];
  if (resumo.sis !== '2014')
    resumo.est.forEach(k => {
      if (TALENTOS_E_ITENS.T[k] && !resumo.tal.includes(k)) resumo.tal.push(k);
    });
}
function idiomaEntreParenteses(texto, nome) {
  const resto = texto.slice(texto.indexOf(nome) + nome.length);
  const [, dentro] = resto.match(/^\s*\(([^)]*)\)/) || [];
  const conhecidos = [...Object.keys(IDIOMAS_NO_PDF), ...Object.values(IDIOMAS_NO_PDF).map(tiraAcentos)];
  return !!dentro && conhecidos.includes(tiraAcentos(dentro).trim());
}
function leIdiomasDoBloco(D, resumo, lg) {
  if (D.bloco)
    lg.split(/[,;\n]|\se\s|\sand\s/)
      .map(x =>
        x
          .replace(/\(.*?\)/g, '')
          .replace(/[.\s]+$/, '')
          .trim()
      )
      .filter(x => !(lg.includes(x + ' (') || lg.includes(x + '(')) || !idiomaEntreParenteses(lg, x)) // "Ameno (Élfico)": o nome de mesa de um idioma do site
      .forEach(x => {
        const busca = tiraAcentos(x);
        if (
          busca.length < 3 ||
          busca.length > 24 ||
          /\d|escolha|choice|telepat|alcance/.test(busca) ||
          IDIOMAS_NO_PDF[busca] ||
          resumo.idiomas.some(y => tiraAcentos(y) === busca || busca.includes(tiraAcentos(y)))
        )
          return;
        resumo.idiomas.push(x[0].toUpperCase() + x.slice(1));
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
/* na lista, umas em negrito e outras não: as em negrito são as preparadas. Truque não conta, e tudo igual não diz nada */
function negritoDizPreparada(lidas) {
  const comCirculo = lidas.filter(m => m.nv > 0);
  const emNegrito = comCirculo.filter(m => m.f === 'negrito').length;
  return emNegrito > 0 && emNegrito < comCirculo.length;
}
function leMagiasDaFolha(D, O) {
  const peloNegrito = negritoDizPreparada(D.mag || []);
  (D.mag || []).forEach(lida => {
    const n = piMagiaF(lida.n, lida.nv),
      magia = n && MAGIAS_DND.porNome[n.toLowerCase()],
      nome = magia ? magia.n : lida.n;
    if ((!magia && lida.nv == null) || O.magias.some(x => x.n === nome)) return;
    const busca = tiraAcentos(lida.s),
      classe = busca && O.classes.find(x => busca.length > 2 && tiraAcentos(CLASSES[x.c].n).startsWith(busca.slice(0, 3))),
      ini = /^(inm|mi|ini)/.test(busca);
    O.magias.push({
      n: nome,
      nv: magia ? magia.nv : lida.nv,
      p: !peloNegrito || !lida.nv || lida.f === 'negrito',
      x: magia ? 0 : 1,
      cls: classe ? classe.c : '',
      livre: ini || (!!classe && busca.length > 3),
      tag: ini ? 'Iniciado em Magia' : classe && busca.length > 3 ? 'Sempre preparada' : '',
      o: magia && tiraAcentos(magia.n) !== tiraAcentos(lida.n) ? lida.n : ''
    });
  });
}
/* folha sem campos de formulário: cada linha pode ser magia, item ou arma */
function leLinhasSoltas(P, mgP, addW) {
  const linhas = P.G;
  linhas.forEach((linha, i) => {
    const texto = linha.s;
    if (/ /.test(texto) && texto.length < 40) mgP(texto);
    else if (
      texto.length < 24 &&
      texto.length > 4 &&
      !/^(luz|light|shield|escudo|web|sleep|command|friends|message)$/i.test(texto) &&
      linhas.filter(z => z.p === linha.p && Math.abs(z.x - linha.x) < 4 && achaMagia(z.s)).length > 2
    )
      mgP(texto);
    const w = achaNoTexto(texto, listaDeArmasDoPdf());
    if (
      w &&
      texto.length < 30 &&
      w.n >=
        tiraAcentos(texto)
          .replace(/,?\s*\+\d/g, '')
          .trim().length -
          2
    ) {
      const ln = linhas
        .filter(z => z.p === linha.p && Math.abs(z.y - linha.y) < 7 && z.x > linha.x)
        .map(z => z.s)
        .join(' ');
      if (/\d+d\d+/.test(ln)) addW(achaArma(texto, (ln.match(/[+-]\d+/) || [''])[0], ln));
    }
  });
}
function leItensSintonizados(C, M, us, resumo) {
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
        let j = resumo.itens.find(z => z.n === x.n || b(z.n) === b(x.n));
        if (!j) resumo.itens.push((j = x));
        j.sint = 1;
      });
    });
}
function leItemDaFolha(resumo, ap, addW, moLinha, nome, quantos) {
  if (moLinha(nome)) return;
  const a = piArmadura(nome);
  if (a) {
    if (a.esc) resumo.escudo = true;
    else if (resumo.armadura === 'nenhuma') {
      resumo.armadura = a.arm;
      resumo.armB = a.b;
    }
    return;
  }
  const nq = nome.trim().match(/^(\d{1,3})\s*x?\s+(.+)$/i),
    sn = nq ? nq[2] : nome.trim(),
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
      const N = nq ? +nq[1] : quantos || 1,
        j = resumo.armas.find(z => z.nome === x.nome) || resumo.armas.find(z => z.base === x.base && z.bonus === x.bonus);
      if (!j) addW(x);
      const y = j || x;
      y.q = Math.max(quantasArmas(y), N);
      return;
    }
  }
  const x = piItem(nome, quantos);
  if (!x) return;
  const item = resumo.itens.find(z => z.n === x.n && z.magia === x.magia);
  if (item) {
    item.q += x.q;
    item.sint = item.sint || x.sint;
  } else if (resumo.itens.length < 150) resumo.itens.push({ ...x, n: x.n.replace(/\s*\((?:sintonizad[oa]|attuned)\)$/i, '') });
}
function procuraSubclasseNoTexto(dv, resumo, texto, classe) {
  if (classe.sk || classe.n < REGRAS_DND.subNv(classe.c, resumo.sis)) return;
  const F = { sis: resumo.sis, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) },
    subclasses = Object.entries(REGRAS_DND.SUB[classe.c] || {}).filter(([k, v]) => pacoteLiberado(F, v) && v.f),
    nome = z =>
      tiraAcentos(z)
        .replace(/^canalizar[^:]*:\s*/, '')
        .replace(/\(.*?\)/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim(),
    quantidade = {};
  /* o nome da subclasse escrito na ficha ("Domínio da Luz") vem antes das características */ {
    const pn = subclasses.filter(([k, v]) => {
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
    const o = resumo.sis === '2014' ? null : (REGRAS_DND.SUB[classe.c] || {})[/_/.test(k) ? k.replace('_', '14_') : 'phb14_' + k];
    return [...v.f, ...((o && o.f) || [])];
  };
  subclasses.forEach(([k, v]) => new Set(fs(k, v).map(z => nome(z[1]))).forEach(z => (quantidade[z] = (quantidade[z] || 0) + 1)));
  let m = null;
  subclasses.forEach(([k, v]) => {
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
function leFerramentasDaFolha(campos, resumo) {
  {
    const K = Object.keys(campos).filter(k => /^(tools?|toolproficienc|ferramenta|proficienc|otherprof|outrasprof)|proficienc|ferrament/.test(k)),
      texto = tiraAcentos(K.map(k => campos[k].v).join('\n')).replace(/’/g, "'");
    resumo.ferr = [
      ...new Set(
        [...Object.entries(FERRAMENTAS_NO_PDF), ...Object.entries(PROFS.FN).map(([k, v]) => [tiraAcentos(v[1]), k])]
          .filter(([e]) => texto && temPalavra(texto, e))
          .map(x => x[1])
      )
    ].filter(k => PROFS.FN[k]);
    const td = Object.keys(campos)
      .filter(k => /feature|trait|feat|talento|caracter|classe|habilidade/.test(k))
      .map(k => campos[k].v)
      .join('\n');
    const es = [...td.matchAll(/(?:estilos? de luta|fighting styles?)\s*[:–—-]\s*([^\n(.;]+)/gi)]
        .map(x => x[1])
        .concat([...td.matchAll(/^[\s•*-]*([^\n(:]+?)\s*\((?:estilo de luta|fighting style)\)/gim)].map(x => x[1]))
        .map(z => tiraAcentos(z).trim()),
      ac = PI_ESTILO.filter(e => es.some(z => e[2].split('|').some(q => temPalavra(z.replace(/\+/g, ''), q))));
    resumo.est = ac.map(x => x[resumo.sis === '2014' ? 1 : 0]);
    const mt = [
      ...td.matchAll(/(?:maestrias?(?: (?:em|de|com) armas?)?|weapon mastery|mastery)(?:\s*[:–—-]\s*|\s+(?=[A-ZÀ-Ú]))([^\n]+(?:\n(?![A-ZÀ-Ú])[^\n]+)?)/gi)
    ]
      .map(x => x[1])
      .join(', ');
    resumo.maest = [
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
function leSalvaguardasDaFolha(pg, resumo, mar, sv_, temRB) {
  ATRIBUTOS.forEach((atributo, i) => {
    const z = NOMES_DOS_ATRIBUTOS_NO_PDF[atributo],
      v = primeiroNumero(
        z.map(n => pg('', new RegExp('^(st|save|savingthrow|salva|salvaguarda|res)' + n + '$|^' + n + '(save|st|savingthrow|salvaguarda)$'))).find(Boolean)
      ),
      c = [
        ...z.flatMap(n => ['rb' + n + 'r', n + 'prof', n + 'saveprof', 'st' + n + 'prof', 'prof' + n]),
        ...(temRB ? [] : ['checkbox' + [11, 18, 19, 20, 21, 22][i]])
      ]
        .map(mar)
        .find(x => x != null);
    sv_.push([atributo, v, c]);
    if (v != null) (resumo.ls = resumo.ls || {})[atributo] = v;
  });
}
function leAtributosDaFolha(P, pg, dv, resumo) {
  ATRIBUTOS.forEach(atributo => {
    const z = NOMES_DOS_ATRIBUTOS_NO_PDF[atributo].join('|'),
      v1 = pg('', new RegExp('^(' + z + ')(score|valor|total|value)?$')) || pg('', new RegExp('^(score|valor)(' + z + ')$')),
      v2 = pg('', new RegExp('^(' + z + ')(mod|modifier|modificador|bonus)$')) || pg('', new RegExp('^(mod|modificador)(' + z + ')$')),
      n = [v1, v2, P.C['at_' + atributo]]
        .filter(x => x !== '' && x != null)
        .map(x => ({ s: /^\s*[+-]/.test(x), n: primeiroNumero(x) }))
        .filter(x => x.n != null);
    let valor = null;
    for (const x of n)
      for (const y of n) if (x !== y && !x.s && x.n >= 3 && x.n <= 30 && Math.floor((x.n - 10) / 2) === y.n && (valor == null || x.n > valor)) valor = x.n;
    if (valor == null) {
      const x = n.find(x => !x.s && x.n >= 6 && x.n <= 30);
      if (x) valor = x.n;
    }
    if (valor == null && n.length) {
      const x = n.find(x => x.n >= -5 && x.n <= 10);
      if (x) {
        valor = 10 + 2 * x.n;
        dv.add(atributo);
      }
    }
    if (valor == null) {
      valor = 10;
      dv.add(atributo);
      resumo.semAt = (resumo.semAt || 0) + 1;
    }
    resumo.attr[atributo] = valor;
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
      const soUmaDaClasse = Object.keys(O.saves).length === 1 && cs.includes(Object.keys(O.saves)[0]); // o outro número ficou desatualizado na folha
      if (!Object.keys(O.saves).length || Object.keys(O.saves).length > 3 || soUmaDaClasse) {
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
    const folha = await pdfLe(arq);
    if (!Object.keys(folha.c).length && folha.t.length < 12)
      throw {
        m:
          'Esse PDF é uma imagem, e não consegui reconhecer letras nela. ' +
          'Use o arquivo original (o PDF preenchido no computador ou exportado do D&D Beyond), ' +
          'ou crie a ficha pelo passo a passo.'
      };
    const O = pdfEntende(folha);
    if (O.lido < 3)
      throw {
        m:
          'Abri o PDF, mas não reconheci uma ficha de D&D nele. ' +
          (Object.keys(folha.c).length ? 'Os campos têm nomes que o site não conhece.' : 'Pode ser outro documento, ou uma folha em branco.')
      };
    FOLHA_DO_PDF.R = O;
    FOLHA_DO_PDF.arq = arq.name;
    pdfTela();
  } catch (e) {
    const elemento = $('#pist');
    if (!elemento) return;
    console.warn('PDF', e);
    elemento.innerHTML =
      `${esc((e && e.m) || 'Não consegui ler esse PDF.')}<span class="row" style="margin-top:14px;gap:8px">` +
      `<button class="btn" data-a="importar">Tentar outro arquivo</button>` +
      `<button class="btn ghost" data-a="nova">Criar do zero</button></span>`;
  }
}
const seletorDaConferencia = (id, ops, v, x = '') => `<select id="${id}" data-pi="${id.slice(3)}">${x}${ops}</select>`;
function listasDaConferencia(O) {
  return [
    [
      'armas',
      'Armas',
      O.armas,
      x => nomeDaPilha(x) + ' · ' + x.dado + ' ' + x.tipo + (x.base && !tiraAcentos(x.nome).includes(tiraAcentos(x.base)) ? ' · usa ' + x.base : '')
    ],
    ['magias', 'Magias', O.magias, x => x.n + (x.nv ? ' · ' + x.nv + 'º' : ' · truque') + (x.x ? ' · fora do catálogo' : x.o ? ' (no PDF: ' + x.o + ')' : '')],
    ['tal', 'Talentos', O.tal, k => TALENTOS_E_ITENS.T[k].n + (O.talN && O.talN[k] ? ' (no PDF: ' + O.talN[k] + ')' : '')],
    ['car', 'Características próprias', O.car || [], x => x.n],
    ['itens', 'Itens', O.itens, x => x.n + (x.q > 1 ? ' × ' + x.q : '') + (x.sint ? ' · sintonizado' : '')]
  ];
}
function classeNaConferenciaHTML(resumo, ficha, au, op, classe, i) {
  return (
    `<div class="pig c"><div><label for="pi-c${i}">Classe${i ? ' ' + (i + 1) : ''}</label>` +
    seletorDaConferencia('pi-c' + i, opcoesDeClasse(ficha, classe.c || ''), classe.c, classe.c ? '' : '<option value="" selected>— escolher —</option>') +
    `</div><div><label for="pi-n${i}">Nível</label>` +
    `<input id="pi-n${i}" data-pi="n${i}" type="number" min="1" max="20" inputmode="numeric" value="${+classe.n || 1}"></div>` +
    `<div class="${au('sub')}"><label for="pi-s${i}">Subclasse</label>` +
    (classe.c && +classe.n >= REGRAS_DND.subNv(classe.c, resumo.sis)
      ? seletorDaConferencia(
          'pi-s' + i,
          op(
            Object.entries(REGRAS_DND.SUB[classe.c] || {}).filter(([k, v]) => pacoteLiberado(ficha, v)),
            classe.sk
          )
        )
      : `<p class="mute" style="margin:10px 0">no ${classe.c ? REGRAS_DND.subNv(classe.c, resumo.sis) : 3}º nível</p>`) +
    `</div>`
  );
}
function topoDaConferenciaHTML(resumo, falta) {
  return (
    `<div class="pimp"><h3>Confira a ficha</h3><p class="mute">` +
    (resumo.imagem ? '<b>Esta ficha é uma imagem: reconheci as letras pelo desenho, e alguma pode ter saído trocada.</b> ' : '') +
    (resumo.fonte === 'campos'
      ? 'Li os campos preenchidos do PDF.'
      : resumo.fonte === 'bloco'
        ? 'Li esse PDF como um bloco de estatísticas: cada rótulo, a tabela de atributos e as seções.'
        : resumo.fonte === 'molde'
          ? 'Esse PDF foi impresso, mas reconheci o modelo da folha e li cada caixa no lugar dela.'
          : 'Esse PDF não tem campos, então li o texto impresso. Confira com mais atenção.') +
    ` Corrija o que precisar; o resto você ajusta depois na ficha.` +
    (resumo.dv.size ? ' <b class="pileg">O que está marcado em dourado é palpite.</b>' : '') +
    `</p>\n ` +
    (falta.length
      ? `<div class="info piav">Não reconheci ${falta.join(' nem ')}` +
        (!resumo.classes.length && resumo.clsTx ? ` (no PDF: “${esc(resumo.clsTx)}”)` : '') +
        `${!resumo.especie && resumo.espTx ? ` (no PDF: “${esc(resumo.espTx)}”)` : ''}. Escolha abaixo` +
        (!resumo.especie && resumo.espNova ? ' ou crie “' + esc(resumo.espNova) + '” como espécie sua, com o deslocamento do PDF' : '') +
        `.</div>`
      : '') +
    `\n`
  );
}
function anotacoesDaConferenciaHTML(O) {
  return (
    `<details><summary>Vai para as anotações da ficha (${O.notas.length})</summary>` +
    O.notas.map(x => `<p><b>${esc(x.t)}</b><br><span class="mute">${esc(x.x.slice(0, 260))}${x.x.length > 260 ? '…' : ''}</span></p>`).join('') +
    `</details>`
  );
}
function listasDaConferenciaHTML(O) {
  return listasDaConferencia(O)
    .map(([k, n, L, t]) =>
      L.length
        ? `<h4>${n} <small class="mute">${L.length} · toque para tirar</small></h4><div class="chips pirm">` +
          L.map((x, i) => `<button class="chip" data-a="pirm" data-k="${k}" data-v="${i}" aria-label="Tirar ${esc(t(x))}">${esc(t(x))} ✕</button>`).join('') +
          `</div>`
        : ''
    )
    .join('');
}
function pdfTela() {
  const resumo = FOLHA_DO_PDF.R,
    daEdicao = {
      sis: resumo.sis,
      packs: resumo.sis === '2014' ? Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) : Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k))
    },
    au = k => (resumo.dv.has(k) ? ' piq' : ''),
    especies = resumo.sis === '2014' ? PHB_2014.RACAS : ESPECIES,
    antecedentes = resumo.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES,
    op = (L, v) => `<option value="">— escolher —</option>` + opcoesComSelo(L, v, daEdicao),
    falta = [!resumo.classes.length && 'a classe', !resumo.especie && 'a espécie'].filter(Boolean),
    sc = document.querySelector('#modalroot .pimp'),
    y = (sc && sc.scrollTop) || 0;
  const cls = resumo.classes.length ? resumo.classes : [{ c: '', n: 1, sk: '' }];
  abreJanela(
    `${topoDaConferenciaHTML(resumo, falta)} <div id="piconf">${piConfereHTML()}</div>\n <div class="pig">` +
      `<div class="pi2${resumo.nome ? '' : ' piq'}"><label for="pi-nome">Nome</label>` +
      `<input id="pi-nome" data-pi="nome" value="${esc(resumo.nome)}" maxlength="80" placeholder="O PDF está sem nome"></div>` +
      `<div><label for="pi-sis">Regras</label><select id="pi-sis" data-pi="sis">` +
      `<option value="2014"${resumo.sis === '2014' ? ' selected' : ''}>5e (2014)</option>` +
      `<option value="2024"${resumo.sis === '2024' ? ' selected' : ''}>D&D 2024</option></select></div></div>\n ` +
      cls.map((x, i) => classeNaConferenciaHTML(resumo, daEdicao, au, op, x, i) + `</div>`).join('') +
      `\n ${caixaDoGestaltHTML(resumo, cls)}\n <div class="pig"><div class="${au('especie')}">` +
      `<label for="pi-especie">Espécie</label>` +
      seletorDaConferencia(
        'pi-especie',
        op(Object.entries(especies), resumo.especie) +
          (resumo.espNova ? `<option value="__hb"${resumo.especie === '__hb' ? ' selected' : ''}>Criar “${esc(resumo.espNova)}” na Oficina</option>` : '')
      ) +
      `</div><div><label for="pi-bg">Antecedente</label>${seletorDaConferencia('pi-bg', op(Object.entries(antecedentes), resumo.bg))}` +
      (!resumo.bg && resumo.bgTx
        ? `<small class="mute">No PDF: “${esc(resumo.bgTx.slice(0, 60))}”. Sem escolha, entra como antecedente próprio.</small>`
        : '') +
      `</div></div>\n <div class="piat">` +
      ATRIBUTOS.map(
        a =>
          `<div class="${au(a)}"><label for="pi-a${a}">${SIGLA_DO_ATRIBUTO[a]}</label>` +
          `<input id="pi-a${a}" data-pi="a${a}" type="number" min="1" max="30" inputmode="numeric" value="${+resumo.attr[a]}"></div>`
      ).join('') +
      `</div>\n <div class="piat tr"><div><label for="pi-ca">CA</label>` +
      `<input id="pi-ca" data-pi="ca" type="number" inputmode="numeric" value="${resumo.ca == null ? '' : resumo.ca}"` +
      ` placeholder="auto"></div><div><label for="pi-pvMax">PV máximos</label>` +
      `<input id="pi-pvMax" data-pi="pvMax" type="number" inputmode="numeric" value="${resumo.pvMax == null ? '' : resumo.pvMax}"` +
      ` placeholder="auto"></div><div><label for="pi-arm">Armadura</label><select id="pi-arm" data-pi="armadura">` +
      Object.entries(ARMADURAS)
        .map(([k, v]) => `<option value="${k}"${k === resumo.armadura ? ' selected' : ''}>${esc(v[0])}</option>`)
        .join('') +
      `</select></div></div>\n <h4>Salvaguardas</h4><div class="chips">` +
      ATRIBUTOS.map(
        a =>
          `<button class="chip${resumo.saves[a] ? ' on' : ''}" data-a="pisv" data-v="${a}" aria-pressed="${!!resumo.saves[a]}">${NOME_DO_ATRIBUTO[a]}</button>`
      ).join('') +
      `</div>\n <h4>Perícias <small class="mute">toque de novo para especialização</small></h4><div class="chips">` +
      PERICIAS.map(
        ([k, n]) =>
          `<button class="chip${resumo.skills[k] ? ' on' : ''}" data-a="pisk" data-v="${k}" aria-label="${n}: ` +
          ['sem proficiência', 'proficiente', 'especialização'][resumo.skills[k] || 0] +
          `">${n}${resumo.skills[k] === 2 ? ' ×2' : ''}</button>`
      ).join('') +
      `</div>\n ${listasDaConferenciaHTML(resumo)}\n ${resumo.notas.length ? anotacoesDaConferenciaHTML(resumo) : ''}\n ` +
      `<div class="row pifim"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="picria"${resumo.classes.length && resumo.classes[0].c ? '' : ' disabled'}>Criar ficha</button>` +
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
function poeDefesasDaFolha(ficha, resumo) {
  if (resumo.def) {
    const escreve = (x, r) =>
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
      x = [escreve(resumo.def.res, 'Resistência'), escreve(resumo.def.imu, 'Imune')].filter(Boolean).join(' ');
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
/* como outras traduções chamam as mesmas características, sem plural */
const OUTROS_NOMES_DE_CARACTERISTICA = { academico: 'erudito', livromagiadesperto: 'grimoriodesperto' };
const chaveDaCaracteristica = nome => {
  const chave = tiraAcentos(nome)
    .replace(/[^a-z0-9 ]/g, '')
    .split(' ')
    .filter(palavra => !/^d[aeo]s?$/.test(palavra))
    .map(palavra => palavra.replace(/ais$/, 'al').replace(/s$/, ''))
    .join('');
  return OUTROS_NOMES_DE_CARACTERISTICA[chave] || chave;
};
/* os nomes que a própria ficha já mostra pelas classes: copiados do PDF, sairiam em dobro */
function nomesDasClasses(ficha) {
  const nomes = new Set();
  ficha.classes.forEach(classe => {
    for (let nivel = 1; nivel <= +classe.n; nivel++) doNivelF(ficha, classe, nivel).forEach(({ n }) => nomes.add(chaveDaCaracteristica(n)));
  });
  return nomes;
}
function poeCaracteristicasDaFolha(ficha, O) {
  const daClasse = O.fonte === 'bloco' ? nomesDasClasses(ficha) : new Set();
  (O.car || [])
    .filter(({ n }) => !daClasse.has(chaveDaCaracteristica(n)))
    .forEach(caracteristica => {
      ficha.feats.push({ n: caracteristica.n.slice(0, 80), t: caracteristica.t.slice(0, 3000), nv: '' });
      const busca = tiraAcentos(caracteristica.t),
        m = busca.match(/(?:somar|acrescentar|adicionar|causar|causo|soma|adiciona|acrescenta)\s+(?:mais\s+)?\+?(\d*d\d+(?:\+\d+)?|\d+)\b[^.;]{0,40}\bdano/);
      if (m) {
        const tipo = TIPOS_DE_DANO.find(q =>
          new RegExp('dano (?:de |extra de |adicional de )?' + tiraAcentos(q) + '|' + tiraAcentos(q) + ' adicional').test(busca.slice(m.index))
        );
        (ficha.dmgCustom = ficha.dmgCustom || []).push({
          id: 'cx' + uid(),
          n: caracteristica.n.slice(0, 40),
          e: m[1],
          so: '',
          q: (tipo ? tipo + ' · ' : '') + (/uma vez por turno|1x ?\/ ?turno/.test(busca) ? 'uma vez por turno' : 'do PDF')
        });
      }
      const rd = busca.match(/reduz\w*[^.;]{0,30}\bdano\b[^.;]{0,25}\bem\s+\+?(\d+)\s*(\(prof)?/);
      if (rd && !ficha.redD)
        ficha.redD = rd[2] ? { on: true, n: caracteristica.n.slice(0, 40), m: 'pb' } : { on: true, n: caracteristica.n.slice(0, 40), m: 'fixo', v: +rd[1] };
    });
}
/* liga o que explica os números do PDF: itens em uso, estilo, maestrias, atributo e bônus de cada arma */
function piAfina(ficha, resumo) {
  poeCaracteristicasDaFolha(ficha, resumo);
  poeDefesasDaFolha(ficha, resumo);
  if (resumo.ign && ignoraPorAdepto(ficha)) ficha.ignE = [resumo.ign];
  (resumo.usos || []).forEach(u => {
    const re = /metam|feiticaria/.test(u.t) ? /^pontos$/ : /canaliz|channel/.test(u.t) ? /^canal/ : null,
      r = re && recursosDaFicha(ficha, calcula(ficha)).find(x => re.test(x.id));
    if (r && +r.max === u.b && u.a < u.b) ficha.res[r.id] = u.b - u.a;
  });
  escGrupos(ficha).forEach(({ g, max }) => {
    const v = /^metamagia/.test(g.id)
        ? (resumo.meta || []).map(q => (g.o.find(o => new RegExp(q).test(tiraAcentos(o[0] + ' ' + o[1]))) || [])[0]).filter(Boolean)
        : /^maest/.test(g.id)
          ? (resumo.maest || []).map(x => 'w:' + x)
          : /^est[A-Z]$/.test(g.id)
            ? resumo.est || []
            : [],
      ok = v.filter(k => g.o.some(o => o[0] === k)).slice(0, max);
    if (ok.length) (ficha.esc = ficha.esc || {})[g.id] = ok;
  });
  const erro = () => piCompara(ficha, resumo).filter(x => !x.ok && /^(ca|sv|sk)/.test(x.k)).length;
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
    outras = resumo.armas.some(w => w._s);
  acertaArmasDaFolha(ficha, resumo, contas, outras);
}
/* compara o que o PDF diz com o que a ficha calcula */
function piCompara(ficha, resumo) {
  const contas = calcula(ficha),
    lista = [],
    au = +(((contas.auto || []).join('|').match(/Aura de Proteção \+(\d+)/) || [])[1] || 0),
    compara = (k, n, a, b) => {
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
  compara('ca', 'CA', resumo.ca, contas.ca);
  compara('pv', 'PV máximos', resumo.pvMax, contas.pv);
  (resumo.espacos || []).forEach((n, i) => n && compara('esp_' + i, 'Espaços de ' + (i + 1) + 'º círculo', n, contas.slots[i] || 0));
  compara('ini', 'Iniciativa', resumo.ini, contas.ini);
  compara('pas', 'Percepção passiva', resumo.pas, contas.pas);
  if (contas.casters.length) {
    const z = k =>
      contas.casters.some(x => x[k] === resumo[k === 'dc' ? 'cdM' : 'atM']) ? resumo[k === 'dc' ? 'cdM' : 'atM'] : Math.max(...contas.casters.map(x => x[k]));
    compara('cdm', 'CD das magias', resumo.cdM, z('dc'));
    compara('atm', 'Ataque com magia', resumo.atM, z('atk'));
  }
  {
    const t = String(resumo.desl || '').replace(',', '.'),
      m = t.match(/([\d.]+)\s*m\b/i),
      n = parseFloat((t.match(/[\d.]+/) || [])[0]);
    if (n > 0 && n < 200) compara('desl', 'Deslocamento (m)', m ? +m[1] : n >= 15 ? Math.round(n * 3) / 10 : n, Math.round(contas.desl * 10) / 10);
  }
  ATRIBUTOS.forEach(a => compara('sv_' + a, 'Salvaguarda de ' + NOME_DO_ATRIBUTO[a], (resumo.ls || {})[a], contas.sv[a]));
  PERICIAS.forEach(([k, n]) => compara('sk_' + k, n, (resumo.lk || {})[k], contas.sk[k]));
  ficha.armas.forEach((arma, i) => {
    const o = resumo.armas[i];
    if (!o || o._a == null) return;
    const k = contaDoAtaque(ficha, arma, contas);
    compara('at_' + i, arma.nome + ': acerto', o._a, k.hit);
    if (o._s) compara('da_' + i, arma.nome + ': dano', o._d, +((k.dmg.match(/d\d+([+-]\d+)?$/) || [])[1] || 0));
  });
  return lista;
}
function piConfereHTML() {
  const resumo = FOLHA_DO_PDF.R;
  if (!resumo || !resumo.classes.some(x => x.c)) return '';
  let ficha, diferencas;
  try {
    ficha = pdfCria(JSON.parse(JSON.stringify({ ...resumo, dv: 0 })));
    diferencas = piCompara(ficha, resumo);
  } catch (e) {
    console.warn('PDF', e);
    return '';
  }
  if (!diferencas.length) return '';
  const er = diferencas.filter(x => !x.ok),
    aj = [];
  (ficha.caX || []).forEach(x => aj.push('CA ' + comSinal(x.v)));
  if (ficha.pv.bonus) aj.push('PV ' + comSinal(ficha.pv.bonus));
  const us = ficha._uso || [];
  const num = x => (/^(ca|pv|pas|desl|cdm|esp_)/.test(x.k) ? v => String(v).replace('.', ',') : comSinal);
  return (
    `<div class="info picf${er.length ? '' : ' ok'}"><b>` +
    (er.length
      ? `${diferencas.length - er.length} de ${diferencas.length} números batem com o PDF`
      : `Os ${diferencas.length} números conferidos batem com o PDF`) +
    `</b>` +
    (er.length
      ? `<ul>` +
        er
          .map(
            x =>
              `<li>${esc(x.n)}: PDF <b>${num(x)(x.a)}</b>, na Forja <b>${num(x)(x.b)}</b>` +
              (/^da_/.test(x.k) && x.b - x.a === 2 && calcula(ficha).ft.duelo ? ' (Duelismo soma +2 no corpo a corpo)' : '') +
              `</li>`
          )
          .join('') +
        `</ul>`
      : '') +
    (diferencas.some(x => x.aura)
      ? `<p class="mute">As salvaguardas do PDF estão sem a Aura de Proteção; na Forja, ela já entra (+${diferencas.find(x => x.aura).aura}).</p>`
      : '') +
    (resumo.skA
      ? `<p class="mute">Pelo bônus do PDF, usam outro atributo: ` +
        esc(
          Object.entries(resumo.skA)
            .map(([k, a]) => PERICIAS.find(x => x[0] === k)[1] + ' (' + SIGLA_DO_ATRIBUTO[a] + ')')
            .join(', ')
        ) +
        `.</p>`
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
function piEspecieNova(resumo) {
  const id = uid(),
    v = String(resumo.desl || '').replace(/(\d),(\d)/g, '$1.$2'),
    metrosDe = re => {
      const m =
        v.match(new RegExp('([\\d.]+)\\s*(?:m|ft|p[eé]s)?\\.?\\s*(?:de\\s+)?(?:' + re + ')', 'i')) || v.match(new RegExp('(?:' + re + ')\\s*([\\d.]+)', 'i'));
      return m ? (/ft|p[eé]s/i.test(v) ? Math.round(+m[1] * 3) / 10 : +m[1]) : 0;
    },
    L = piCompara(pdfCria({ ...resumo, especie: '', car: [] }), resumo).find(x => x.k === 'desl'),
    m = L ? Math.max(0, Math.round((9 + L.a - L.b) * 10) / 10) : 9,
    criacao = {
      id,
      tipo: 'esp',
      nome: resumo.espNova,
      sis: resumo.sis,
      m,
      voo: metrosDe('v[oôó]o|fly'),
      nado: metrosDe('nata[cç][aã]o|swim'),
      escal: metrosDe('escalada|climb'),
      etr: [],
      updatedAt: Date.now()
    };
  CRIACOES[id] = criacao;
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
      livre: !!magia.livre,
      ...(!s && magia.def ? { def: clone(magia.def) } : {})
    });
  });
}
function fichaNovaDaFolha(resumo, C0, bg0) {
  return {
    id: uid(),
    v: 1,
    ...(resumo.gest && C0.length > 1 ? { gest: 1, ...(resumo.gestEsp ? { gestEsp: resumo.gestEsp } : {}) } : {}),
    sis: resumo.sis,
    packs: [
      ...new Set(
        [
          ...C0.map(x => (REGRAS_DND.SUB[x.c][x.sk] || {}).pk),
          ...C0.map(x => (x.c === 'artifice' && resumo.sis !== '2014' && !/^tce/.test(x.sk || '') ? CLASSES.artifice.tambem : CLASSES[x.c].pk)),
          ((resumo.sis === '2014' ? PHB_2014.RACAS : ESPECIES)[resumo.especie] || {}).pk,
          (bg0 || {}).pk,
          ...resumo.magias.map(m => (MAGIAS_DND.porNome[m.n.toLowerCase()] || {}).pk),
          ...resumo.tal.map(k => TALENTOS_E_ITENS.T[k].pk)
        ]
          .filter(p => p && p !== 'hb' && p !== 'phb14' && p !== 'dmg')
          .map(baseP)
      )
    ],
    nome: (resumo.nome || '').trim().slice(0, 80) || 'Ficha do PDF',
    jogador: String(resumo.jogador || '').slice(0, 80),
    especie: resumo.especie === '__hb' ? 'humano' : resumo.especie || 'humano',
    bg: resumo.bg || 'custom',
    bgc: resumo.bg ? undefined : { n: String(resumo.bgTx || '').slice(0, 80) || 'Antecedente próprio', sk: [] },
    alinhamento: resumo.alin || '',
    classes: C0.map(x => ({
      ...(resumo.gest && x.lado != null ? { lado: x.lado } : {}),
      c: x.c,
      n: Math.max(1, Math.min(20, +x.n || 1)),
      sk: x.sk || '',
      sub: x.sk ? nomeDaSubclasse(x.c, x.sk, '') : ''
    })),
    res: {},
    feats: [],
    attr: { ...resumo.attr },
    saves: { ...resumo.saves },
    skills: { ...resumo.skills },
    ...(resumo.skA ? { skA: { ...resumo.skA } } : {}),
    armadura: resumo.armadura || 'nenhuma',
    escudo: !!resumo.escudo,
    caBonus: 0,
    pv: { atual: 0, temp: Math.max(0, +resumo.pvTp || 0), bonus: 0 },
    hd: {},
    morte: { s: 0, f: 0 },
    insp: !!resumo.insp,
    armas: resumo.armas.map(({ _a, _d, _s, _f, ...w }) => ({ ...w })),
    slots: {},
    pactUsed: 0,
    magias: [],
    talentos: '',
    equip: '',
    notas: '',
    moedas: { ...resumo.moedas },
    idiomas: resumo.idiomas.slice(),
    ferr: Object.fromEntries((resumo.ferr || []).map(k => [k, 1])),
    itens: [],
    conc: '',
    inv: [],
    esc: {},
    tl: resumo.tal.map(k => ({ k, n: TALENTOS_E_ITENS.T[k].n, src: 'PDF' })),
    grupos: [{ id: uid(), n: 'Do PDF', notas: resumo.notas.map(x => ({ id: uid(), t: x.t, x: x.x })) }]
  };
}
/* monta a ficha e acerta CA e PV para baterem com o PDF */
function pdfCria(resumo) {
  const C0 = resumo.classes.filter(x => x.c),
    bg0 = (resumo.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES)[resumo.bg],
    ficha = fichaNovaDaFolha(resumo, C0, bg0);
  arrumaFicha(ficha);
  resumo.itens.forEach(item => {
    const quantos = ficha.itens.length;
    if (item.k) {
      for (let i = 0; i < (TALENTOS_E_ITENS.I[item.k].cat === 'Mágico' ? 1 : item.q) && i < 99; i++) adicionaItem(ficha, item.k);
    } else ficha.itens.push({ k: '', n: item.n, q: item.q, kg: 0, eq: false, sint: false, max: 0, cg: 0, ...(item.sint ? { sintReq: true } : {}) });
    if (item.magia) Object.assign(ficha.itens[ficha.itens.length - 1], { magia: item.magia, q: item.q });
    ficha.itens.slice(quantos).forEach(i => {
      i.eq = !!item.sint;
      i.sint = !!item.sint;
    });
  });
  piAfina(ficha, resumo);
  const contas = calcula(ficha);
  poeMagiasDaFolha(resumo, C0, ficha, contas);
  let c = calcula(ficha);
  if (resumo.pvMax > 0) ficha.pv.bonus = resumo.pvMax - c.pv;
  if (resumo.ca != null && +resumo.ca > 0 && +resumo.ca !== c.ca) ficha.caX = [{ id: uid(), n: 'Ajuste do PDF', v: +resumo.ca - c.ca, on: true }];
  c = calcula(ficha);
  ficha.pv.atual = Math.max(0, Math.min(c.pv, resumo.pvAt != null && resumo.pvAt >= 0 ? resumo.pvAt : c.pv));
  if (resumo.xp > 0) ficha.xp = resumo.xp;
  return ficha;
}
document.addEventListener('change', evento => {
  const campo = evento.target.dataset && evento.target.dataset.pi,
    resumo = FOLHA_DO_PDF.R;
  if (!campo || !resumo) return;
  const valor = evento.target.value;
  let re = 0;
  if (/^[cns]\d$/.test(campo) && campo !== 'ca') {
    const i = +campo[1];
    if (!resumo.classes[i]) resumo.classes[i] = { c: '', n: 1, sk: '' };
    const classe = resumo.classes[i];
    if (campo[0] === 'c') {
      classe.c = valor;
      classe.sk = '';
    } else if (campo[0] === 'n') classe.n = Math.max(1, Math.min(20, +valor || 1));
    else classe.sk = valor;
    resumo.dv.delete('sub');
    re = 1;
  } else if (/^a(for|des|con|int|sab|car)$/.test(campo)) {
    resumo.attr[campo.slice(1)] = Math.max(1, Math.min(30, +valor || 10));
    resumo.dv.delete(campo.slice(1));
    evento.target.parentElement.classList.remove('piq');
  } else if (campo === 'gest') {
    resumo.gest = evento.target.checked ? 1 : 0;
    resumo.dv.delete('gest');
    if (resumo.gest) reparteClassesDaFolha(resumo);
    re = 1;
  } else if (campo === 'ca' || campo === 'pvMax') resumo[campo] = valor === '' ? null : +valor;
  else if (campo === 'sis') {
    resumo.sis = valor;
    FOLHA_DO_PDF.sis = valor;
    const F = resumo.sis === '2014' ? PHB_2014.RACAS : ESPECIES;
    if (!F[resumo.especie]) {
      const m = achaNoTexto(
        resumo.espTx || '',
        Object.entries(F)
          .map(([a, b]) => [b.n, a])
          .concat(
            PI_ESPECIE.split('|')
              .map(x => x.split('='))
              .filter(x => F[x[1]])
          )
      );
      resumo.especie = m ? m.k : '';
    }
    if (!(valor === '2014' ? PHB_2014.BGS : ANTECEDENTES)[resumo.bg]) resumo.bg = '';
    resumo.classes.forEach(classe => {
      const b = classe.sk && subclasseSemPacote(classe.sk, valor !== '2014');
      classe.sk = b
        ? Object.keys(REGRAS_DND.SUB[classe.c]).find(
            k =>
              pacoteLiberado({ sis: valor, packs: Object.keys(NOME_DOS_PACOTES).filter(z => !/14$/.test(z)) }, REGRAS_DND.SUB[classe.c][k]) &&
              subclasseSemPacote(k, valor === '2014') === b
          ) || achaSubclasse(classe.c, classe.tx || '', valor)
        : achaSubclasse(classe.c, classe.tx || '', valor);
    });
    resumo.tal = resumo.tal.map(k =>
      valor === '2014' ? (TALENTOS_E_ITENS.T[k + '14'] ? k + '14' : k) : TALENTOS_E_ITENS.T[k.replace(/14$/, '')] ? k.replace(/14$/, '') : k
    );
    re = 1;
  } else {
    resumo[campo] = valor;
    if (campo === 'especie') {
      resumo.dv.delete(campo);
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
