/* ================= TOMO DAS BRASAS: enciclopédia de tudo o que está no site =================
   Endereços: #tomo · #tomo/<seção> · #tomo/<seção>/<verbete>[/2014] · #tomo/comparar/<seção>/<a>/<b>
   Nada é copiado: os verbetes são montados na hora, a partir dos mesmos catálogos que as fichas usam */
const SECOES_DO_TOMO = [
  ['classes', 'Classes', 'Classe', '⚔', 'O que cada classe ganha, nível a nível'],
  ['subclasses', 'Subclasses', 'Subclasse', '🎭', 'Arquétipos, domínios, escolas e juramentos'],
  ['especies', 'Espécies', 'Espécie', '👥', 'Raças e espécies, com todos os traços'],
  ['antecedentes', 'Antecedentes', 'Antecedente', '🎒', 'De onde o personagem veio'],
  ['talentos', 'Talentos', 'Talento', '⭐', 'De origem, gerais, épicos e outros'],
  ['opcoes', 'Opções de classe', 'Opção de classe', '🧩', 'Manobras, metamagia, invocações e afins'],
  ['magias', 'Magias', 'Magia', '✨', 'Texto completo, por círculo e classe'],
  ['equipamento', 'Equipamento', 'Equipamento', '🛡', 'Armas, armaduras, maestrias e utensílios'],
  ['itens', 'Itens mágicos', 'Item mágico', '🎁', 'Por raridade'],
  ['criaturas', 'Criaturas', 'Criatura', '💀', 'Fichas de monstros, por nível de desafio'],
  ['divindades', 'Divindades', 'Divindade', '☀', 'Domínios, símbolos e mandamentos'],
  ['regras', 'Regras', 'Regra', '📖', 'Ações, condições, descanso e combate']
];
const TOMO = { ed: '', q: '', sel: '', pk: '', x: '', ix: {}, st: '', sc: {}, cmp: null, sub: '', mais: 0, fav: [], rec: [], css: false };
try {
  const g = JSON.parse(localStorage.tomo || '{}');
  ['fav', 'rec'].forEach(k => {
    if (Array.isArray(g[k])) TOMO[k] = g[k].filter(x => typeof x === 'string').slice(0, 200);
  });
  if (/^(14|24)$/.test(g.ed)) TOMO.ed = g.ed;
} catch (e) {}
const tomoGrava = () => {
  try {
    localStorage.tomo = JSON.stringify({ fav: TOMO.fav, rec: TOMO.rec, ed: TOMO.ed });
  } catch (e) {}
};
const edicaoDoTomo = () => TOMO.ed || (idDaFichaAberta && fichas[idDaFichaAberta] && fichas[idDaFichaAberta].sis === '2014' ? '14' : '24');
const secaoDoTomo = c => SECOES_DO_TOMO.find(x => x[0] === c) || SECOES_DO_TOMO[0],
  pedacoDeEndereco = n =>
    tiraAcentos(n)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
const urlDoTomo = (c, id, ed) => '#tomo/' + c + (id ? '/' + encodeURIComponent(id) + (ed === '14' ? '/2014' : '') : '');
const fichaDaEdicao = ed => ({ sis: '20' + ed, packs: Object.keys(NOME_DOS_PACOTES).filter(k => !/14$/.test(k)) });
const numeroComVirgula = n => String(n).replace('.', ','),
  metrosNoTomo = n => numeroComVirgula(n) + ' m',
  tomoLista = L => (L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1]);
const atributosDe = a => (Array.isArray(a) ? a.filter(x => SIGLA_DO_ATRIBUTO[x]) : SIGLA_DO_ATRIBUTO[a] ? [a] : a ? ATRIBUTOS.slice() : []);
const nomeDaPericia = k => (PERICIAS.find(x => x[0] === k) || [undefined, k])[1];
/* nome do livro de onde veio o verbete */
const nomeDoLivro = (pk, ed) => (pk === 'hb' ? 'Sua criação' : nomeDoPacote(pk || (ed === '14' ? 'phb14' : 'phb24')) || 'Livro do Jogador 20' + ed);
const TEXTO_DO_DESCANSO = {
  curto: 'descanso curto ou longo',
  curto1: '1 no descanso curto, todos no longo',
  longo: 'descanso longo',
  combate: 'fim do combate'
};
/* escalas "tab:3=4,7=5" e "tabr:3=1d8" em texto */
const escalaEmTexto = v => {
  v = String(v == null ? '' : v);
  const m = v.match(/^tabr?:(.+)$/);
  if (m)
    return m[1]
      .split(',')
      .map((p, i) => {
        const [l, x] = p.split('=');
        return i ? x + ' no ' + l + 'º' : x;
      })
      .join(', ');
  if (v === 'pb') return 'igual à proficiência';
  const a = v.match(/^mod:(\w+)/);
  if (a) return 'igual ao mod. de ' + (SIGLA_DO_ATRIBUTO[a[1]] || a[1]);
  return v.replace(/\{pb\}/g, '(proficiência)');
};
const usosEmTexto = rs =>
  (rs || [])
    .filter(r => r && r.n && (+r.max !== 0 || r.roll))
    .map(r => {
      const u = r.max && +r.max !== 0 ? escalaEmTexto(r.max) + (r.max === 'pb' || /^mod:/.test(r.max) ? '' : +r.max === 1 ? ' uso' : ' usos') : '',
        d = r.roll && r.roll !== 'sopro' ? escalaEmTexto(r.roll) : '';
      return [
        r.n,
        [u, d && 'dado ' + d, u && TEXTO_DO_DESCANSO[r.rest] ? 'volta no ' + TEXTO_DO_DESCANSO[r.rest] : '', r.nv > 1 ? 'a partir do ' + r.nv + 'º' : '']
          .filter(Boolean)
          .join(' · ')
      ];
    });

function poeRegras(edicao, add) {
  leAlmanaque().forEach(e =>
    add('regras', pedacoDeEndereco(e.n), e.n, {
      pk: 'phb' + edicao,
      gr: e.g,
      go: e.i,
      m: e.g,
      r: e.tx
        .filter(x => !x[0] || x[0] === edicao)
        .map(x => x[1])
        .filter(x => !/^\|/.test(x))
        .join(' ')
        .replace(/\*\*|^- /g, ''),
      en: e.k,
      al: e
    })
  );
}
function poeCriaturas(add) {
  (typeof SRDMON !== 'undefined' ? SRDMON : []).concat(Object.values(CRIACOES || {}).filter(h => h && h.tipo === 'mon' && !h.deleted)).forEach(h =>
    add('criaturas', h.id, h.nome, {
      pk: h.tipo === 'mon' ? 'hb' : '',
      en: h.en || '',
      gr: 'ND ' + h.nd,
      go: NIVEIS_DE_DESAFIO.indexOf(String(h.nd)),
      m: [h.tipoM, h.tam, 'CA ' + h.ca, 'PV ' + h.pv].filter(Boolean).join(' · '),
      r: [...(h.tr || []), ...(h.ac || [])]
        .map(x => x.n)
        .slice(0, 6)
        .join(', '),
      h,
      b: () =>
        ['tr', 'ac', 'bo', 're', 'le']
          .flatMap(g => h[g] || [])
          .map(x => x.n + ' ' + x.t)
          .join(' ')
    })
  );
}
function poeItens(add, RO_) {
  Object.entries(TALENTOS_E_ITENS.I).forEach(([k, v]) => {
    if (v.oculto) return;
    const mg = v.cat === 'Mágico';
    add(mg ? 'itens' : 'equipamento', k, v.n, {
      pk: v.pk,
      gr: mg ? (v.rar ? v.rar[0].toUpperCase() + v.rar.slice(1) : 'Sem raridade') : v.cat || 'Equipamento',
      go: mg ? (RO_.indexOf(v.rar) + 9) % 9 : 10,
      m: [mg ? v.rar : v.cat, v.kg ? numeroComVirgula(v.kg) + ' kg' : '', v.sint ? 'exige sintonia' : ''].filter(Boolean).join(' · '),
      r: v.r || '',
      it: v
    });
  });
}
function poeArmasEArmaduras(F, add) {
  ARMAS_DND.forEach((w, i) =>
    add('equipamento', 'arma-' + pedacoDeEndereco(w[0]), w[0], {
      gr: i < 13 ? 'Armas simples' : 'Armas marciais',
      go: i < 13 ? 0 : 1,
      m: danoBaseDaArma(w, F.sis) + ' ' + w[2],
      r: propriedadesDaArma(w[0])
        .map(k => (PROPRIEDADES_DA_ARMA.find(x => x[0] === k) || [undefined, k])[1])
        .concat(w[3] === 'f' ? ['Acuidade'] : [])
        .join(', '),
      w,
      i
    })
  );
  Object.entries(ARMADURAS).forEach(([k, a]) => {
    if (k === 'nenhuma' || ehArmaduraSw(k)) return;
    add('equipamento', 'armadura-' + k, a[0], {
      gr: 'Armaduras',
      go: 2,
      m: 'Armadura ' + CATEGORIA_DA_ARMADURA[a[2]] + ' · CA ' + a[1] + (a[2] === 'l' ? ' + DES' : a[2] === 'm' ? ' + DES (máx. 2)' : ''),
      r: k === 'traje_pirata' ? 'Homebrew' : '',
      a,
      k,
      pk: k === 'traje_pirata' ? 'pi' : ''
    });
  });
}
function poeMagias(edicao, ficha, add) {
  MAGIAS_DND.lista.forEach(s => {
    if ((edicao === '14' && MAGIAS_SO_DE_2024.has(s.n)) || !s.n) return;
    const x = magiaDaEdicao(s, edicao);
    add('magias', pedacoDeEndereco(s.n), s.n, {
      pk: s.pk,
      en: MAGIA_EM_INGLES[s.n] || '',
      nv: s.nv,
      cls: s.cl || [],
      esc_: s.esc,
      gr: s.nv ? s.nv + 'º círculo' : 'Truques',
      go: s.nv,
      m: [s.esc, x.t, x.a, x.conc ? 'concentração' : '', s.rit ? 'ritual' : ''].filter(Boolean).join(' · '),
      r: x.res,
      b: () => {
        const t = textoDaMagia(ficha, s.n);
        return t ? t.h.replace(/<[^>]+>/g, ' ') : '';
      }
    });
  });
}
function poeManobras(add) {
  if (window.MANOBRAS)
    MANOBRAS.L.forEach(m => {
      const d = (MANOBRAS.DISC[m[1]] || [m[1]])[0];
      add('opcoes', 'tb.' + pedacoDeEndereco(d + ' ' + m[0]), m[0], {
        pk: 'tb',
        gr: 'Manobras do Tomo de Batalha',
        go: 'Manobras do Tomo de Batalha',
        cls: ['adepto'],
        cl: 'adepto',
        m: d + ' · ' + m[2] + 'º nível · ' + m[3],
        r: m[4] || 'Sem descrição no material de origem.'
      });
    });
}
function poePsionicos(add, opa) {
  if (window.PSI) {
    Object.entries(PSI.D).forEach(([k, d]) =>
      add('opcoes', 'psi.' + k, d.n, {
        pk: 'mi',
        gr: 'Disciplinas psiônicas',
        go: 'Disciplinas psiônicas',
        cls: ['mistico'],
        cl: 'mistico',
        m: 'Místico · ' + (PSI.ORD[d.o] || ''),
        r: 'Foco: ' + d.foco,
        op: d.op,
        b: () => d.op.map(x => x[0] + ' ' + x[6]).join(' ')
      })
    );
    Object.entries(PSI.T).forEach(([k, t]) =>
      opa(
        'tpsi.' + k,
        t[0],
        'Talentos psiônicos',
        'mistico',
        1,
        t[3] + (t[1] ? ' Salvaguarda de ' + t[1] + '.' : '') + (t[2] ? ' Dano ' + t[2] + '.' : ''),
        'mi'
      )
    );
  }
}
function poeTalentos(ok, add, CT) {
  Object.entries(TALENTOS_E_ITENS.T).forEach(([k, v]) => {
    if (!ok(v)) return;
    add('talentos', k, v.n, {
      pk: v.pk,
      gr: CATEGORIA_DE_TALENTO[v.cat] || v.cat,
      go: CT.indexOf(v.cat),
      m:
        (CATEGORIA_DE_TALENTO[v.cat] || '') +
        (atributosDe(v.a).length
          ? ' · +1 ' +
            (atributosDe(v.a).length > 5
              ? 'em um atributo'
              : atributosDe(v.a)
                  .map(a => SIGLA_DO_ATRIBUTO[a])
                  .join(' ou '))
          : ''),
      r: v.r
    });
  });
}
function poeEspecies(F, add) {
  Object.entries(especiesDaEdicao(F)).forEach(([k, v]) => {
    const tracos = tracosDe({ sis: F.sis, especie: k });
    add('especies', k, v.n, {
      pk: v.pk,
      gr: tiraAcentos(v.n)[0].toUpperCase(),
      go: tiraAcentos(v.n)[0],
      m: metrosNoTomo(v.m || 9) + (tracos && tracos.dv ? ' · visão no escuro ' + metrosNoTomo(tracos.dv) : ''),
      r: tracos && tracos.tr && tracos.tr.length ? tracos.tr.map(x => x[0]).join(', ') : v.nota || '',
      b: () => (v.nota || '') + ' ' + ((tracos && tracos.tr) || []).map(x => x[0] + ' ' + x[1]).join(' ')
    });
  });
}
function poeSubclasses(edicao, ok, add) {
  Object.entries(REGRAS_DND.SUB).forEach(([c, S]) => {
    if (!CLASSES[c]) return;
    Object.entries(S).forEach(([k, v]) => {
      if (
        !ok(v) ||
        (v.pk === 'hb' && CRIACOES[k.slice(3)] && CRIACOES[k.slice(3)].sis && CRIACOES[k.slice(3)].sis !== 'hb' && CRIACOES[k.slice(3)].sis !== '20' + edicao)
      )
        return;
      const f = v.f || [];
      add('subclasses', c + '.' + k, v.n, {
        pk: v.pk,
        cl: c,
        gr: CLASSES[c].n,
        go: CLASSES[c].n,
        m: nomeDoLivro(v.pk, edicao),
        r: [...new Set(f.map(x => x[1]))].slice(0, 5).join(', '),
        b: () => CLASSES[c].n + ' ' + f.map(x => x[1] + ' ' + x[2]).join(' ')
      });
    });
  });
}
function poeClasses(edicao, add) {
  Object.entries(CLASSES).forEach(([k, v]) => {
    const b = !v.pk || (v.pk === 'tce' && k === 'artifice'),
      s = seloDe(v.pk);
    add('classes', k, v.n, {
      pk: v.pk,
      gr: v.prest
        ? 'Classes de prestígio'
        : b
          ? 'Classes oficiais'
          : s === 'of'
            ? 'Classes oficiais'
            : s === 'ua'
              ? 'Em teste (Unearthed Arcana)'
              : 'Classes homebrew',
      go: v.prest ? 3 : s === 'of' ? 0 : s === 'ua' ? 1 : 2,
      m: 'Dado de vida d' + v.d + (v.cast ? ' · conjura com ' + (SIGLA_DO_ATRIBUTO[v.ca || 'int'] || '') : ''),
      r: textoDaClasse(k, edicao),
      b: () =>
        caracteristicasPorNivel(k, '', edicao)
          .map(x => x.n + ' ' + x.t)
          .join(' ')
    });
  });
}
function poeAntecedentes(F, add) {
  Object.entries(antecedentesDaEdicao(F)).forEach(([k, v]) =>
    add('antecedentes', k, v.n, {
      pk: v.pk,
      gr: tiraAcentos(v.n)[0].toUpperCase(),
      go: tiraAcentos(v.n)[0],
      m: (v.sk || []).map(nomeDaPericia).join(', '),
      r: [(v.a || []).map(a => NOME_DO_ATRIBUTO[a]).join(', '), v.t, v.r].filter(Boolean).join(' · ')
    })
  );
}
function poeInvocacoes(edicao, OPV, opa) {
  Object.entries(window.INV || {}).forEach(([k, v]) => {
    if (!OPV(v.v)) return;
    opa('inv.' + k, v.n, 'Invocações Místicas', 'bruxo', v.lv, v.r, v.pk === 'phb' ? 'phb' + edicao : v.pk, { ...v.fx, pac: v.pacto, rq: v.rq, rep: v.rep });
  });
}
/* ---------- índice ---------- */
function indiceDoTomo(edicao) {
  const st =
    Object.values(CRIACOES || {})
      .map(h => h.id + (h.updatedAt || ''))
      .join() + (dadosProntos() ? 1 : 0);
  if (st !== TOMO.st) {
    TOMO.ix = {};
    TOMO.st = st;
  }
  if (TOMO.ix[edicao]) return TOMO.ix[edicao];
  const lista = [],
    by = new Map(),
    F = fichaDaEdicao(edicao),
    ok = v => (v && v.pk) === 'hb' || pacoteLiberado(F, v),
    add = (c, id, n, o) => {
      if (!n || by.has(c + '/' + id) || ehPacoteSw(o && o.pk)) return; /* o Tomo é do D&D: o conteúdo do SW5e fica de fora (terá o seu Holocron) */
      const e = { c, id: String(id), n: String(n), pk: '', gr: '', go: 0, m: '', r: '', ...o, ed: edicao, i: lista.length };
      lista.push(e);
      by.set(c + '/' + e.id, e);
      return e;
    };
  const prox = (t, n) => {
    t = String(t || '');
    return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '…' : t;
  };
  poeClasses(edicao, add);
  poeSubclasses(edicao, ok, add);
  poeEspecies(F, add);
  poeAntecedentes(F, add);
  const CT = Object.keys(CATEGORIA_DE_TALENTO);
  poeTalentos(ok, add, CT);
  const OPV = v => v === '*' || !v || v === edicao,
    opa = (id, n, gr, cls, nv, r, pk, fx) => {
      const j = lista.find(e => e.c === 'opcoes' && e.n === n && e.gr === gr && e.r === r);
      if (j) {
        if (cls && !j.cls.includes(cls)) j.cls.push(cls);
        by.set('opcoes/' + id, j);
        return;
      }
      add('opcoes', id, n, {
        pk,
        gr,
        go: gr,
        cls: cls ? [cls] : [],
        cl: cls,
        nv,
        m: [cls && CLASSES[cls] ? CLASSES[cls].n : '', nv > 1 ? nv + 'º nível' : ''].filter(Boolean).join(' · '),
        r,
        fx
      });
    };
  ESC.G.forEach(g => {
    if (g.sw || /^maest/.test(g.id) || !OPV(g.v)) return; // grupos do SW5e ficam no Holocron
    ((edicao === '24' && g.o24) || g.o).forEach(o => opa(g.id + '.' + o[0], o[1], g.n, g.cls, o[2], o[3], o[5], o[4]));
  });
  poeInvocacoes(edicao, OPV, opa);
  poePsionicos(add, opa);
  poeManobras(add);
  if (window.COZ) COZ.PET.forEach(p => opa('pet.' + pedacoDeEndereco(p[0]), p[0], 'Petiscos', 'cozinheiro', p[1], p[3], 'cz'));
  poeMagias(edicao, F, add);
  poeArmasEArmaduras(F, add);
  add('equipamento', 'armadura-escudo', 'Escudo', { gr: 'Armaduras', go: 2, m: '+2 na CA', r: 'Ocupa uma mão. Exige treinamento com escudos.' });
  if (edicao === '24')
    Object.entries(PROFS.MPROP).forEach(([k, p]) =>
      add('equipamento', 'maestria-' + k, p[0], { gr: 'Propriedades de maestria', go: 3, m: 'Maestria em armas', r: p[1], mp: k })
    );
  const RO_ = ['comum', 'incomum', 'raro', 'muito raro', 'lendário', 'artefato'];
  poeItens(add, RO_);
  poeCriaturas(add);
  Object.entries(window.DEUSES || {}).forEach(([k, d]) => add('divindades', k, d[0], { pk: 'fe', gr: 'Divindades', m: d[1] + ' · ' + d[2], r: d[3], d }));
  poeRegras(edicao, add);
  lista.forEach(e => {
    e.r = String(e.r || '');
    e.bn = tiraAcentos(e.n);
    e.be = tiraAcentos(e.en);
    e.bm = tiraAcentos(e.m + ' ' + e.gr + ' ' + nomeDoLivro(e.pk, edicao));
  });
  return (TOMO.ix[edicao] = { L: lista, by, prox });
}
const verbeteDoTomo = (c, id, ed) => indiceDoTomo(ed).by.get(c + '/' + id);
const magiaDaEdicao = (s, ed) =>
  ed === '14' ? { ...s, ...((PHB_2014.MAG && PHB_2014.MAG[s.n.toLowerCase()]) || window.PHB14.MAG[s.n.toLowerCase()] || {}) } : s;
/* características por nível; as de subclasse vêm com o nome dela em "de" */
function caracteristicasPorNivel(c, sk, edicao, ate) {
  const o = [],
    pr = (CLASSES[c] || {}).prest;
  for (let l = 1; l <= (ate || 20); l++)
    (REGRAS_DND.doNivel(c, l, sk || '', '20' + edicao) || []).forEach(t => {
      if (pr && /^Aumento no Valor|^Dádiva Épica|^Subclasse$/.test(t.n)) return;
      o.push({ ...t, nv: l });
    });
  return o;
}
function textoDaClasse(k, ed) {
  const L = caracteristicasPorNivel(k, '', ed).filter(t => !t.sub && !/^Aumento no Valor|^Dádiva Épica|^Conjuração$/.test(t.n));
  return [...new Set(L.map(t => t.n))].slice(0, 5).join(', ');
}

/* ---------- busca ---------- */
function buscaNoTomo(q, edicao, c) {
  const P = tiraAcentos(q)
    .split(/[^a-z0-9']+/)
    .filter(x => x.length > 1 && !/^(de|da|do|das|dos|os|as|em|no|na|um|uma|com|para|por)$/.test(x));
  if (!P.length) return null;
  const ini = (t, w) => (' ' + t).search(new RegExp('[^a-z0-9]' + w)) >= 0,
    bq = tiraAcentos(q).trim();
  return indiceDoTomo(edicao)
    .L.filter(e => !c || e.c === c)
    .map(e => {
      let p = 0;
      for (const w of P) {
        let v = ini(e.bn, w) ? 12 : e.be && ini(e.be, w) ? 9 : ini(e.bm, w) ? 4 : 0;
        if (!v) {
          if (e.bt === undefined) e.bt = tiraAcentos(e.r + ' ' + (e.b ? e.b() : ''));
          v = ini(e.bt, w) ? 1 : 0;
        }
        if (!v) return null;
        p += v;
      }
      if (e.bn === bq) p += 30;
      else if (e.bn.startsWith(bq)) p += 8;
      return { e, p };
    })
    .filter(Boolean)
    .sort((a, b) => b.p - a.p || a.e.n.localeCompare(b.e.n, 'pt'))
    .map(x => x.e);
}

/* ---------- links dentro dos textos ---------- */
const CONDICOES_LIGADAS = [
  ['amedrontado', 'amedrontad[oa]s?'],
  ['agarrado', 'agarrad[oa]s?'],
  ['atordoado', 'atordoad[oa]s?'],
  ['caido', 'ca[ií]d[oa]s?'],
  ['cego', 'ceg[oa]s?'],
  ['contido', 'contid[oa]s?|impedid[oa]s?'],
  ['enfeiticado', 'enfeitiçad[oa]s?'],
  ['envenenado', 'envenenad[oa]s?'],
  ['incapacitado', 'incapacitad[oa]s?'],
  ['inconsciente', 'inconscientes?'],
  ['invisivel', 'invis[ií]ve(?:l|is)'],
  ['paralisado', 'paralisad[oa]s?'],
  ['petrificado', 'petrificad[oa]s?'],
  ['surdo', 'surd[oa]s?'],
  ['exaustao', 'exaustão'],
  ['descanso-curto', 'descansos? curtos?'],
  ['descanso-longo', 'descansos? longos?'],
  ['concentracao', 'concentração'],
  ['ataque-de-oportunidade', 'ataques? de oportunidade'],
  ['terreno-dificil', 'terreno difícil'],
  ['sentidos-especiais', 'visão no escuro']
];
function termosLigaveis(ed) {
  const X = indiceDoTomo(ed);
  if (X.rx) return X.rx;
  const N = new Map();
  X.L.forEach(e => {
    if (e.c === 'magias' && e.n.length > 2) N.set(e.n, e);
  });
  const C = CONDICOES_LIGADAS.map(([k, r]) => {
    const e =
      X.by.get('regras/' + k) || X.L.find(z => z.c === 'regras' && (' ' + z.bn + ' ').includes(' ' + k.replace(/-/g, ' ') + ' ') && z.bn.length < k.length + 6);
    return e && [new RegExp('^(?:' + r + ')$', 'i'), e, r];
  }).filter(Boolean);
  const q = s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  return (X.rx = {
    N,
    C,
    re: new RegExp(
      '(?<![\\p{L}\\d-])(?:' +
        [...N.keys()]
          .sort((a, b) => b.length - a.length)
          .map(q)
          .join('|') +
        '|' +
        C.map(x => '(?:' + x[2].replace(/([a-zíã])/, m => '[' + m + m.toUpperCase() + ']') + ')').join('|') +
        ')(?![\\p{L}\\d])',
      'gu'
    )
  });
}
/* percorre só os textos (nunca atributos) e liga a primeira vez que cada termo aparece */
function ligaTermos(raiz, edicao, eu) {
  let X;
  try {
    X = termosLigaveis(edicao);
  } catch (e) {
    return;
  }
  const ja = new Set(eu ? [eu] : []),
    W = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement.closest('a,button,h1,h2,h3,h4,th,select,.statb,[data-nl]') ? 2 : 1)
    }),
    T = [];
  while (W.nextNode()) T.push(W.currentNode);
  T.forEach(n => {
    const s = n.data;
    let u = 0,
      fr = null,
      m;
    X.re.lastIndex = 0;
    while ((m = X.re.exec(s))) {
      const w = m[0];
      let e = X.N.get(w);
      if (e) {
        const a = s.slice(0, m.index);
        if (!/ /.test(w) && (!a.trim() || /[.:;!?(]\s*$/.test(a)) && !/(magia|truque|conjura|conhece|lança|prepara)/i.test(a.slice(-40))) e = null;
      } else {
        const c = X.C.find(x => x[0].test(w));
        e = c && c[1];
      }
      if (!e || ja.has(e.c + '/' + e.id)) continue;
      ja.add(e.c + '/' + e.id);
      fr = fr || document.createDocumentFragment();
      fr.append(s.slice(u, m.index));
      const elemento = document.createElement('a');
      elemento.className = 'tml';
      elemento.href = urlDoTomo(e.c, e.id, edicao);
      elemento.dataset.tmx = e.c + '/' + e.id;
      elemento.textContent = w;
      fr.append(elemento);
      u = m.index + w.length;
    }
    if (fr) {
      fr.append(s.slice(u));
      n.replaceWith(fr);
    }
  });
}
const linkDoTomo = (c, id, ed, n) => {
  const e = verbeteDoTomo(c, id, ed);
  return e ? `<a class="tml" href="${esc(urlDoTomo(c, id, ed))}" data-tmx="${esc(c + '/' + id)}">${esc(n || e.n)}</a>` : esc(n || id);
};
const linkDaMagia = (n, ed) => linkDoTomo('magias', pedacoDeEndereco(n), ed, n);

/* ---------- corpo de cada tipo: {fatos:[[rótulo,html]], h:html} ---------- */
const fatoHTML = (nv, n, t, x) =>
  `<section class="tmft${x ? ' sb' : ''}"${nv ? ` data-nv="${nv}"` : ''}>${nv ? `<span class="tmnv">${nv}º</span>` : ''}` +
  `<div><h3>${esc(n)}${x ? ` <small>${esc(x)}</small>` : ''}</h3>` +
  `<div class="tmx">${paragrafosHTML(t)}</div></div></section>`;
const paragrafosHTML = t =>
  String(t || '')
    .split(/\n+/)
    .filter(Boolean)
    .map(p => `<p>${esc(p)}</p>`)
    .join('');
const tabelaHTML = (cab, L, cl) =>
  `<div class="tmtb${cl ? ' ' + cl : ''}" tabindex="0" role="region" aria-label="Tabela"><table><thead>` +
  `<tr>${cab.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>` +
  L.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('') +
  `</tbody></table></div>`;
/* trilha de níveis: quanto mais o nível dá, mais acesa a brasa */
function trilhaDeNiveis(L, max, tem) {
  const q = n => L.filter(x => x.nv === n),
    asi = x => /^Aumento no Valor/.test(x.n);
  return (
    `<nav class="tmtr" aria-label="Níveis">` +
    Array.from({ length: max }, (_, i) => {
      const l = q(i + 1),
        c = l.filter(x => !x.de).length,
        s = l.length - c,
        t = l.map(x => x.n).join(', ');
      return l.length
        ? `<button data-a="tmnv" data-v="${i + 1}" class="${s && tem ? 'sb' : ''}"` +
            ` style="--q:${Math.min(3, l.filter(x => !asi(x)).length)}" title="${esc(t)}"` +
            ` aria-label="Nível ${i + 1}: ${esc(t)}">${i + 1}</button>`
        : `<i aria-hidden="true">${i + 1}</i>`;
    }).join('') +
    `</nav>`
  );
}
/* uma ficha de mentira por nível dá os espaços de magia e os usos exatamente como a ficha de verdade calcula */
function evolucaoDaClasse(c, sk, edicao, max) {
  const N = [],
    K = new Map();
  try {
    for (let n = 1; n <= max; n++) {
      const f = fichaDeExemplo(c, n, sk, edicao, 10),
        g = fichaDeExemplo(c, n, sk, edicao, 18),
        contas = calcula(f),
        recursos = recursosDaFicha(f, contas),
        rg = recursosDaFicha(g, calcula(g));
      const o = { pb: contas.pb, slots: (contas.slots || []).slice(), pact: contas.pact, r: {} };
      recursos.forEach((recurso, i) => {
        const z = rg.find(x => x.id === recurso.id);
        if (/^sub_|^esc_/.test(recurso.id) || !z || z.max !== recurso.max) return;
        const v = +recurso.max >= 99 ? 'sem limite' : +recurso.max ? recurso.max : recurso.info && /^\d*d\d+$/.test(recurso.info) ? recurso.info : '';
        if (v === '') return;
        K.set(recurso.id, recurso.n);
        o.r[recurso.id] = v;
      });
      N.push(o);
    }
  } catch (e) {
    return { N: [], K: [] };
  }
  const col = [...K].filter(([k]) => N.filter(o => o.r[k] != null).length >= Math.min(5, max) && new Set(N.map(o => String(o.r[k] || ''))).size > 1);
  return { N, K: col, mx: Math.max(0, ...N.map(o => o.slots.length)), pact: N.some(o => o.pact) };
}
const TREINO_DE_ARMAS = { s: 'simples', m: 'marciais', fl: 'marciais com Acuidade ou Leve', L: 'marciais leves' },
  NOMES_DAS_ARMADURAS = { l: 'leves', m: 'médias', p: 'pesadas', e: 'escudos' };
function niveisEpicosHTML(edicao, k, sk) {
  return (
    `<details class="tmep"><summary>Níveis épicos, do 21º ao 30º ${seloHTML('ep')}</summary>` +
    caracteristicasPorNivel(k, sk, edicao, 30)
      .filter(t => t.nv > 20)
      .map(t => fatoHTML(t.nv, t.n, t.t))
      .join('') +
    `</details>`
  );
}
function subclassesDaClasseHTML(edicao, k, SB) {
  return (
    `<h2>Subclasses <small>${SB.length}</small></h2><div class="tmsb">` +
    SB.map(
      ([s, v]) => `<a href="${esc(urlDoTomo('subclasses', k + '.' + s, edicao))}"><b>${esc(v.n)}</b><small>${esc(nomeDoLivro(v.pk, edicao))}</small></a>`
    ).join('') +
    `</div>`
  );
}
/* cabeçalho e linhas da tabela do 1º ao último nível */
function tabelaDeEvolucao(L, E) {
  const porN = n => L.filter(t => t.nv === n),
    ds = n =>
      porN(n)
        .map(t => (t.de ? `<em>${esc(t.n)}</em>` : esc(t.n)))
        .join(', ') || '—';
  const cab = [
      'Nível',
      'Prof.',
      'Características',
      ...E.K.map(x => esc(x[1])),
      ...(E.pact ? ['Espaços', 'Círculo'] : Array.from({ length: E.mx || 0 }, (_, i) => i + 1 + 'º'))
    ],
    tb = E.N.map((o, i) => [
      i + 1 + 'º',
      '+' + o.pb,
      ds(i + 1),
      ...E.K.map(([q]) => (o.r[q] == null ? '—' : esc(o.r[q]))),
      ...(E.pact ? [o.pact ? o.pact.q : '—', o.pact ? o.pact.lv + 'º' : '—'] : Array.from({ length: E.mx || 0 }, (_, j) => o.slots[j] || '—'))
    ]);
  return { tb, cab };
}
/* dado de vida, salvaguardas, perícias, treino e conjuração: a caixa de fatos do verbete */
function fatosDaClasse(C, pr, sn, SB, tr) {
  const fatos = [
    ['Dado de vida', 'd' + C.d],
    ['Salvaguardas', (C.sv || []).map(a => NOME_DO_ATRIBUTO[a]).join(' e ')],
    ['Perícias', `${C.k} entre ${esc((C.sk || []).map(nomeDaPericia).join(', '))}`]
  ];
  if (tr) {
    fatos.push(['Armas', esc(tr[0] || 'nenhuma')], ['Armaduras', esc(tr[1].replace(/^armaduras /, ''))]);
  }
  if (C.cast)
    fatos.push([
      'Conjuração',
      NOME_DO_ATRIBUTO[C.ca || 'int'] +
        (C.cast === 'full'
          ? ', até o 9º círculo'
          : C.cast === 'half' || C.cast === 'artif'
            ? ', até o 5º círculo'
            : C.cast === 'pact'
              ? ', magia de pacto'
              : '')
    ]);
  if (!pr && SB.length && sn <= 20) fatos.push(['Subclasse', 'no ' + sn + 'º nível']);
  return fatos;
}
/* atalhos para as opções da classe e para as magias dela */
function escolhasEMagiasHTML(k, C, op, gn, quantos) {
  return gn.length || quantos
    ? `<h2>Escolhas e magias</h2><div class="tmch">` +
        gn
          .map(
            g =>
              `<a class="chip" href="#tomo/opcoes" data-a="tmirx" data-c="opcoes" data-v="${esc(k)}" data-g="${esc(g)}">${esc(g)} ` +
              `<small>${op.filter(x => x.gr === g).length}</small></a>`
          )
          .join('') +
        (quantos
          ? `<a class="chip" href="#tomo/magias" data-a="tmirx" data-c="magias" data-v="${esc(k)}">Magias de ${esc(C.n)} <small>${quantos}</small></a>`
          : '') +
        `</div>`
    : '';
}
function seletorDeSubclasseHTML(F, SB, sk) {
  return (
    `<div class="tmsobre"><label for="tmsub">Ver junto com a subclasse</label><select id="tmsub" data-tmsub>` +
    `<option value="">Só a classe</option>${opcoesComSelo(SB, sk, F)}</select></div>`
  );
}
function verbeteClasse(e, edicao) {
  const k = e.id,
    C = CLASSES[k],
    pr = C.prest,
    sis = '20' + edicao,
    sn = REGRAS_DND.subNv(k, sis),
    F = fichaDaEdicao(edicao),
    SB = Object.entries(REGRAS_DND.SUB[k] || {})
      .filter(([s]) => verbeteDoTomo('subclasses', k + '.' + s, edicao))
      .sort((a, b) => a[1].n.localeCompare(b[1].n, 'pt')),
    sk = SB.some(([s]) => s === TOMO.sub) ? TOMO.sub : '';
  const L = caracteristicasPorNivel(k, sk, edicao);
  const max = pr ? Math.max(1, ...L.map(t => t.nv)) : 20,
    E = evolucaoDaClasse(k, sk, edicao, max),
    T = ((TREINO[sis] || {}).base || {})[k],
    tr = T && [
      (T[0] || '')
        .split(',')
        .filter(Boolean)
        .map(x => TREINO_DE_ARMAS[x] || x)
        .join(', '),
      T[1]
        ? 'armaduras ' +
          T[1]
            .split(',')
            .map(x => NOMES_DAS_ARMADURAS[x])
            .join(', ')
        : 'nenhuma armadura'
    ];
  const fatos = fatosDaClasse(C, pr, sn, SB, tr);
  const mq = REQUISITOS_DE_MASMORRA[k];
  if (mq)
    fatos.push([
      'Para multiclasse',
      mq
        .map(a =>
          a
            .split('|')
            .map(z => SIGLA_DO_ATRIBUTO[z] + ' 13')
            .join(' ou ')
        )
        .join(' e ')
    ]);
  const { tb, cab } = tabelaDeEvolucao(L, E);
  const op = indiceDoTomo(edicao).L.filter(x => x.c === 'opcoes' && x.cls.includes(k)),
    gn = [...new Set(op.map(x => x.gr))],
    quantos = indiceDoTomo(edicao).L.filter(x => x.c === 'magias' && x.cls.includes(k)).length;
  const tri = trilhaDeNiveis(L, max, 1),
    asi = L.filter(t => /^Aumento no Valor/.test(t.n)).map(t => t.nv);
  const semAumentos = L.filter(t => !/^Aumento no Valor/.test(t.n)).map(t =>
    t.sub
      ? {
          ...t,
          t:
            'Escolha uma das ' +
            SB.length +
            (' subclasses desta classe. Elas estão no fim da página, e o seletor lá em cima mostra ' + 'as características de cada uma junto com as da classe.')
        }
      : t
  );
  return {
    fatos,
    h:
      `${SB.length ? seletorDeSubclasseHTML(F, SB, sk) : ''}${tri}\n ` +
      (tb.length ? `<h2>Evolução</h2>${tabelaHTML(cab, tb, 'ev')}` : '') +
      `<h2>Características</h2>` +
      (asi.length
        ? `<p class="mute">Aumento no Valor de Atributo no ${tomoLista(asi.map(n => n + 'º'))} nível: +2 em um atributo, +1 em dois, ou um talento.</p>`
        : '') +
      semAumentos.map(t => fatoHTML(t.nv, t.n, t.t, t.de)).join('') +
      `\n ${escolhasEMagiasHTML(k, C, op, gn, quantos)}\n ${SB.length ? subclassesDaClasseHTML(edicao, k, SB) : ''}\n` +
      ` ${!pr && window.EPICO ? niveisEpicosHTML(edicao, k, sk) : ''}`
  };
}
function verbeteSubclasse(e, edicao) {
  const [c, ...r] = e.id.split('.'),
    k = r.join('.'),
    S = REGRAS_DND.SUB[c][k],
    mg = S.mag || {},
    lista = S.f.map(x => ({ nv: x[0], n: x[1], t: x[2] })).sort((a, b) => a.nv - b.nv),
    mt = o =>
      tabelaHTML(
        ['Nível', 'Magias'],
        Object.entries(o).map(([n, L]) => [n + 'º', (Array.isArray(L) ? L : [L]).map(x => linkDaMagia(x, edicao)).join(', ')])
      ),
    max = Math.max(20, ...lista.map(x => x.nv)),
    us = usosEmTexto(S.rs);
  return {
    fatos: [
      ['Classe', linkDoTomo('classes', c, edicao)],
      ['Características no', tomoLista([...new Set(lista.map(x => x.nv + 'º'))]) + ' nível']
    ],
    h:
      `${trilhaDeNiveis(lista, Math.min(30, max))}` +
      `<h2>Características</h2>${lista.map(t => fatoHTML(t.nv, t.n, t.t)).join('')}\n ` +
      (Object.keys(mg).length ? `<h2>Magias da subclasse</h2>${mt(mg)}` : '') +
      (S.terr
        ? `<h2>Magias por terreno</h2>` +
          Object.entries(S.terr)
            .map(([n, o]) => `<details class="tmep"><summary>${esc(n)}</summary>${mt(o)}</details>`)
            .join('')
        : '') +
      (us.length
        ? `<h2>Usos e dados</h2>${tabelaHTML(
            ['Recurso', 'Como funciona'],
            us.map(x => x.map(esc))
          )}`
        : '') +
      `\n <p class="tmir">` +
      `<a class="btn sm" href="${esc(urlDoTomo('classes', c, edicao))}" data-a="tmcom" data-c="${esc(c)}"` +
      ` data-v="${esc(k)}">Ver ${esc(CLASSES[c].n)} com esta subclasse, nível a nível</a></p>`
  };
}
function verbeteEspecie(e, edicao) {
  const v = especiesDaEdicao(fichaDaEdicao(edicao))[e.id],
    tracos = tracosDe({ sis: '20' + edicao, especie: e.id }) || {},
    fa = [['Deslocamento', metrosNoTomo(v.m || 9)]],
    av = n => (Array.isArray(n) ? n.join(', ') : String(n || ''));
  TIPOS_DE_DESLOCAMENTO.forEach(([k, n]) => {
    if (v.mov && v.mov[k]) fa.push([n, metrosNoTomo(v.mov[k])]);
  });
  if (tracos.dv) fa.push(['Visão no escuro', metrosNoTomo(tracos.dv)]);
  if (tracos.vcega) fa.push(['Percepção às cegas', metrosNoTomo(tracos.vcega)]);
  if (edicao === '14') {
    const a = Object.entries(v.a || {}).map(([k, n]) => NOME_DO_ATRIBUTO[k] + ' ' + comSinal(n));
    if (v.esc && v.esc.n)
      a.push('+1 em ' + v.esc.n + ' à escolha' + ((v.esc.not || []).length ? ' (menos ' + v.esc.not.map(k => SIGLA_DO_ATRIBUTO[k]).join(', ') + ')' : ''));
    if (a.length) fa.push(['Atributos', esc(a.join(', '))]);
  }
  if ((v.sk || []).length) fa.push(['Perícias', esc(v.sk.map(nomeDaPericia).join(', '))]);
  if (v.ex && v.ex.k) fa.push(['Perícias à escolha', v.ex.k + (v.ex.of ? ' entre ' + esc(v.ex.of.map(nomeDaPericia).join(', ')) : '')]);
  if (v.talento) fa.push(['Talento', '1 à escolha']);
  if ((tracos.res || []).length) fa.push(['Resistências', esc(av(tracos.res))]);
  if ((tracos.imu || []).length) fa.push(['Imunidades', esc(av(tracos.imu))]);
  if ((tracos.van || []).length) fa.push(['Vantagem em', esc(av(tracos.van))]);
  if (v.pv) fa.push(['PV por nível', comSinal(v.pv)]);
  if ((tracos.mag || []).length)
    fa.push([
      'Magias',
      (Array.isArray(tracos.mag) ? tracos.mag : Object.values(tracos.mag))
        .flat()
        .map(x => (typeof x === 'string' ? linkDaMagia(x, edicao) : x && x.n ? linkDaMagia(x.n, edicao) : ''))
        .filter(Boolean)
        .join(', ')
    ]);
  const T = tracos.tr || [],
    us = usosEmTexto(tracos.rs),
    op = tracos.esc && tracos.esc.op;
  return {
    fatos: fa.filter(x => x[1] !== ''),
    h: `${T.length ? `<h2>Traços</h2>${T.map(x => fatoHTML(x[2] > 1 ? x[2] : 0, x[0], x[1])).join('')}` : fatoHTML(0, 'Traços', v.nota)}${
      op
        ? `<h2>${esc(tracos.esc.lab || 'Opções')}</h2><div class="tmch">` +
          Object.values(op)
            .map(x => `<span class="tmop">${esc(Array.isArray(x) ? x.filter(z => z && typeof z === 'string').join(': ') : x.n || '')}</span>`)
            .join('') +
          `</div>` +
          Object.values(op)
            .filter(x => x[2] && x[2].tx)
            .map(x => fatoHTML(0, x[0], x[2].tx))
            .join('')
        : ''
    }${
      us.length
        ? `<h2>Usos e dados</h2>${tabelaHTML(
            ['Recurso', 'Como funciona'],
            us.map(x => x.map(esc))
          )}`
        : ''
    }`
  };
}
function verbeteAntecedente(e, edicao) {
  const v = antecedentesDaEdicao(fichaDaEdicao(edicao))[e.id],
    B = PROFS.bgx('20' + edicao, e.id) || {},
    fa = [],
    it = (B.it || []).map(x => (Array.isArray(x) ? x[0] + (x[1] > 1 ? ' (' + x[1] + ')' : '') : (TALENTOS_E_ITENS.I[x] || {}).n || x)),
    fe = (B.fixo || []).map(k => (PROFS.FN[k] || [undefined, k])[1]);
  if (B.esc) fe.push((B.esc.q || 1) + ' de ' + B.esc.de + ' à escolha');
  if ((v.a || []).length) fa.push(['Atributos', v.a.map(a => NOME_DO_ATRIBUTO[a]).join(', ')]);
  fa.push(['Perícias', (v.sk || []).map(nomeDaPericia).join(', ')]);
  if (fe.length) fa.push(['Ferramentas', esc(typeof B.esc === 'string' ? fe.concat(B.esc).join(', ') : fe.join(', '))]);
  if (B.idi) fa.push(['Idiomas', B.idi + ' à escolha']);
  if ((B.armas || []).length) it.unshift(...B.armas);
  if (B.po) fa.push(['Dinheiro', B.po + ' po']);
  const tl = v.t && indiceDoTomo(edicao).L.find(x => x.c === 'talentos' && x.n === String(v.t).split(/[.(]/)[0].trim());
  return {
    fatos: fa,
    h:
      (v.t
        ? `<h2>Talento de origem</h2><div class="tmx"><p>${tl ? linkDoTomo('talentos', tl.id, edicao, v.t) : esc(v.t)}</p></div>` +
          (tl ? `<div class="tmx"><p class="mute">${esc(tl.r)}</p></div>` : '')
        : '') +
      (v.r ? `<h2>Característica</h2><div class="tmx">${paragrafosHTML(v.r)}</div>` : '') +
      (it.length ? `<h2>Equipamento</h2><ul class="tmul">${it.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
      (!v.t && !v.r && !it.length ? '<p class="mute">Este antecedente só tem perícias cadastradas.</p>' : '')
  };
}
function verbeteTalento(e, edicao) {
  const v = TALENTOS_E_ITENS.T[e.id],
    fa = [['Categoria', esc(CATEGORIA_DE_TALENTO[v.cat] || v.cat)]];
  if (atributosDe(v.a).length)
    fa.push([
      'Aumenta',
      atributosDe(v.a).length > 5
        ? '+1 em um atributo à escolha'
        : '+1 em ' +
          atributosDe(v.a)
            .map(a => NOME_DO_ATRIBUTO[a])
            .join(' ou ')
    ]);
  const mg = [].concat(v.mag || []).filter(x => typeof x === 'string');
  if (mg.length) fa.push(['Magias', mg.map(x => linkDaMagia(x, edicao)).join(', ')]);
  const us = usosEmTexto([].concat((v.fx || {}).res || [])),
    bg = indiceDoTomo(edicao).L.filter(
      x => x.c === 'antecedentes' && (antecedentesDaEdicao(fichaDaEdicao(edicao))[x.id].t || '').split(/[.(]/)[0].trim() === v.n
    );
  return {
    fatos: fa,
    h:
      `<div class="tmx tmgr">${paragrafosHTML(v.r)}</div>` +
      (us.length
        ? `<h2>Usos e dados</h2>${tabelaHTML(
            ['Recurso', 'Como funciona'],
            us.map(x => x.map(esc))
          )}`
        : '') +
      (bg.length ? `<h2>Antecedentes que dão este talento</h2><p>${bg.map(x => linkDoTomo('antecedentes', x.id, edicao)).join(', ')}</p>` : '')
  };
}
function verbeteOpcao(e, edicao) {
  const fa = [['Tipo', esc(e.gr)]],
    x = e.fx || {};
  if (e.cls.length) fa.push([e.cls.length > 1 ? 'Classes' : 'Classe', e.cls.map(c => linkDoTomo('classes', c, edicao)).join(', ')]);
  if (e.nv > 1) fa.push(['Nível', e.nv + 'º']);
  if (x.pac) fa.push(['Exige', esc(PACTOS[x.pac] || x.pac)]);
  if (x.rep) fa.push(['Repetir', 'pode escolher mais de uma vez']);
  const us = usosEmTexto([].concat(x.rs || []).filter(r => typeof r.max !== 'function'));
  return {
    fatos: fa,
    h:
      `<div class="tmx tmgr">${paragrafosHTML(e.r)}</div>` +
      (e.op
        ? `<h2>Poderes</h2>` +
          e.op
            .map(
              o =>
                `<section class="tmft"><span class="tmnv">${esc(o[1])}</span><div><h3>${esc(o[0])}</h3><p class="mute">` +
                esc([o[1] + ' pontos psi', o[2], o[3], o[4] && 'salvaguarda de ' + o[4], o[5]].filter(Boolean).join(' · ')) +
                `</p><div class="tmx">${paragrafosHTML(o[6])}</div></div></section>`
            )
            .join('')
        : '') +
      (us.length
        ? `<h2>Usos e dados</h2>${tabelaHTML(
            ['Recurso', 'Como funciona'],
            us.map(z => z.map(esc))
          )}`
        : '')
  };
}
function verbeteMagia(e, edicao) {
  const b = MAGIAS_DND.porNome[e.n.toLowerCase()],
    s = magiaDaEdicao(b, edicao),
    t = textoDaMagia(fichaDaEdicao(edicao), e.n),
    fa = [
      ['Círculo', s.nv ? s.nv + 'º círculo' : 'Truque'],
      ['Escola', esc(s.esc)],
      ['Tempo', esc(s.t) + (s.rit ? ' ou ritual' : '')],
      ['Alcance', esc(s.a)],
      ['Duração', (s.conc ? 'Concentração, ' : '') + esc(s.conc ? String(s.dur).toLowerCase() : s.dur)]
    ];
  if (t && t.c) fa.push(['Componentes', esc(t.c)]);
  if (s.kind)
    fa.push([s.kind === 'ATQ' ? 'Ataque' : 'Salvaguarda', s.kind === 'ATQ' ? 'ataque mágico' : esc(NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[s.kind]] || s.kind)]);
  if (s.dado) fa.push([s.tipo ? 'Dano' : 'Dados', esc(s.dado + (s.tipo ? ' ' + s.tipo : ''))]);
  if ((s.cl || []).length)
    fa.push([
      'Classes',
      s.cl
        .filter(c => CLASSES[c])
        .map(c => linkDoTomo('classes', c, edicao))
        .join(', ')
    ]);
  const us = [];
  indiceDoTomo(edicao).L.forEach(x => {
    if (x.c !== 'subclasses') return;
    const i = x.id.indexOf('.'),
      S = REGRAS_DND.SUB[x.cl][x.id.slice(i + 1)];
    if (
      Object.values(S.mag || {})
        .flat()
        .includes(e.n)
    )
      us.push(x);
  });
  return {
    fatos: fa,
    h:
      (t
        ? `<div class="tmx mdmag">${t.h}</div><p class="mute tmfo">${esc(t.r)}</p>`
        : `<div class="tmx tmgr">${paragrafosHTML(s.res)}</div>${dadosProntos() ? '' : '<p class="mute">O texto completo está chegando…</p>'}`) +
      (us.length
        ? `<h2>Subclasses que já trazem esta magia</h2><p>` +
          us.map(x => linkDoTomo('subclasses', x.id, edicao) + ` <span class="mute">(${esc(CLASSES[x.cl].n)})</span>`).join(', ') +
          `</p>`
        : '')
  };
}
function verbeteEquipamento(e, edicao) {
  const fa = [];
  let h;
  if (e.w) {
    const w = e.w,
      al = ALCANCE_D[w[0]],
      pr = propriedadesDaArma(w[0]),
      m = PROFS.MAEST[w[0]];
    fa.push(
      ['Dano', esc(danoBaseDaArma(w, '20' + edicao) + ' ' + w[2])],
      ['Categoria', e.i < 13 ? 'Simples' : 'Marcial'],
      ['Uso', w[3] === 'r' ? 'à distância, com DES' : w[3] === 'f' ? 'corpo a corpo, com FOR ou DES' : 'corpo a corpo, com FOR']
    );
    if (al) fa.push(['Alcance', al.map(numeroComVirgula).join('/') + ' m']);
    if (PESO_DA_ARMA[w[0]]) fa.push(['Peso', numeroComVirgula(PESO_DA_ARMA[w[0]]) + ' kg']);
    if (m && edicao === '24') fa.push(['Maestria', linkDoTomo('equipamento', 'maestria-' + m, edicao)]);
    const PX = {
        leve: 'Serve para lutar com duas armas: depois de atacar com uma arma leve, pode atacar com outra usando a ação bônus.',
        pesada: 'Desajeitada para quem não tem porte: criaturas Pequenas (2014), ou com menos de 13 ' + 'em FOR ou DES (2024), atacam com desvantagem.',
        duas: 'Precisa das duas mãos para atacar.',
        versatil: 'Pode ser usada com uma ou duas mãos; com duas, o dado de dano aumenta.',
        alcance: 'Alcança 1,5 m a mais.',
        arremesso: 'Pode ser arremessada, com o mesmo atributo do ataque corpo a corpo.',
        municao: 'Gasta munição a cada ataque. Depois da luta, dá para recuperar metade.',
        recarga: 'Só um disparo por ação, ação bônus ou reação, mesmo com Ataque Extra.'
      },
      P = pr.concat(w[3] === 'f' && !pr.includes('acuidade') ? ['acuidade'] : []);
    h = P.length
      ? `<h2>Propriedades</h2>` +
        P.map(k =>
          fatoHTML(
            0,
            (PROPRIEDADES_DA_ARMA.find(x => x[0] === k) || [undefined, 'Acuidade'])[1],
            k === 'acuidade' ? 'Pode usar FOR ou DES no ataque e no dano, o mesmo para os dois.' : PX[k]
          )
        ).join('')
      : '<p class="mute">Nenhuma propriedade especial.</p>';
  } else if (e.a) {
    const a = e.a;
    fa.push(['Classe de Armadura', a[1] + (a[2] === 'l' ? ' + DES' : a[2] === 'm' ? ' + DES (máx. +2)' : '')], ['Categoria', CATEGORIA_DA_ARMADURA[a[2]]]);
    if (ARMADURA_FOR[e.k]) fa.push(['Força mínima', ARMADURA_FOR[e.k]]);
    fa.push(['Furtividade', ARMADURAS_BARULHENTAS.includes(e.k) ? 'desvantagem' : 'normal']);
    if (PESO_DA_ARMADURA[e.k]) fa.push(['Peso', numeroComVirgula(PESO_DA_ARMADURA[e.k]) + ' kg']);
    h =
      `<div class="tmx">` +
      `<p>Quem não tem treinamento com esse tipo de armadura fica com desvantagem em tudo o que usa FOR ou DES e não consegue` +
      ` conjurar.</p></div>`;
  } else if (e.mp) {
    const W_ = Object.entries(PROFS.MAEST)
      .filter(x => x[1] === e.mp)
      .map(x => x[0]);
    h =
      `<div class="tmx tmgr">${paragrafosHTML(e.r)}</div><h2>Armas com esta maestria</h2><p>` +
      W_.map(n => linkDoTomo('equipamento', 'arma-' + pedacoDeEndereco(n), edicao)).join(', ') +
      `</p>`;
  } else {
    const v = e.it || {};
    if (v.rar) fa.push(['Raridade', esc(v.rar)]);
    if (v.sint) fa.push(['Sintonia', 'exige']);
    if (v.cargas) fa.push(['Cargas', esc(v.cargas)]);
    if (v.dano) fa.push(['Dano', esc(v.dano)]);
    if (v.uso) fa.push(['Rolagem', esc(v.uso)]);
    if (v.kg) fa.push(['Peso', numeroComVirgula(v.kg) + ' kg']);
    h = `<div class="tmx tmgr">${paragrafosHTML(e.r || 'Sem descrição: é um utensílio comum.')}</div>`;
  }
  return { fatos: fa, h };
}
function corpoDoVerbete(e, edicao) {
  switch (e.c) {
    case 'classes':
      return verbeteClasse(e, edicao);
    case 'subclasses':
      return verbeteSubclasse(e, edicao);
    case 'especies':
      return verbeteEspecie(e, edicao);
    case 'antecedentes':
      return verbeteAntecedente(e, edicao);
    case 'talentos':
      return verbeteTalento(e, edicao);
    case 'opcoes':
      return verbeteOpcao(e, edicao);
    case 'magias':
      return verbeteMagia(e, edicao);
    case 'equipamento':
    case 'itens':
      return verbeteEquipamento(e, edicao);
    case 'criaturas': {
      monstrosMostrados[e.h.id] = e.h;
      return { fatos: [], h: fichaDoMonstroHTML({ ...monstroVazio(), ...e.h, at: { ...monstroVazio().at, ...(e.h.at || {}) } }) };
    }
    case 'divindades': {
      const d = e.d;
      return {
        fatos: [
          ['Tendência', esc(d[1])],
          ['Domínio', esc(d[2])],
          ['Áreas', esc(d[3])],
          ['Símbolo', esc(d[4])]
        ],
        h:
          `<h2>Mandamentos</h2><ul class="tmul">` +
          d[5]
            .split(';')
            .map(x => {
              x = x.trim().replace(/\.$/, '');
              return `<li>${esc(x[0].toUpperCase() + x.slice(1))}</li>`;
            })
            .join('') +
          `</ul>`
      };
    }
    case 'regras': {
      const elemento = document.createElement('div');
      elemento.innerHTML = almanaqueCorpo(e.al, edicao);
      elemento.querySelectorAll('.almd,.almv').forEach(x => x.remove());
      return {
        fatos: [['Tema', esc(e.gr)]],
        h:
          `<div class="tmx almc">${elemento.innerHTML}</div>` +
          (e.al.ver.length ? `<h2>Veja também</h2><p>${e.al.ver.map(n => linkDoTomo('regras', pedacoDeEndereco(n), edicao)).join(', ')}</p>` : '')
      };
    }
  }
  return { fatos: [], h: '' };
}
/* o mesmo verbete na outra edição */
function outraEdicao(e, edicao) {
  const o = edicao === '24' ? '14' : '24';
  let x = verbeteDoTomo(e.c, e.id, o);
  if (!x && e.c === 'subclasses') {
    const i = e.id.indexOf('.'),
      b = subclasseSemPacote(e.id.slice(i + 1), edicao === '14'),
      B = indiceDoTomo(o).L.filter(z => z.c === 'subclasses' && z.cl === e.cl);
    x = B.find(z => subclasseSemPacote(z.id.slice(i + 1), o === '14') === b) || B.find(z => z.bn === e.bn);
  }
  if (!x && e.c !== 'criaturas') x = indiceDoTomo(o).L.find(z => z.c === e.c && z.bn === e.bn);
  return x || null;
}
/* só vale mostrar quando o texto muda */
const mudaEntreEdicoes = e => !['criaturas', 'divindades', 'itens'].includes(e.c) && !(e.c === 'equipamento' && !e.w) && !(e.c === 'regras' && !e.al.dif);

/* ---------- telas ---------- */
const linhaDaLista = (e, edicao, c) =>
  `<a class="tmli" href="${esc(urlDoTomo(e.c, e.id, edicao))}"><b>${esc(e.n)}` +
  (seloDe(e.pk) === 'of' || (e.c === 'criaturas' && !e.pk) ? '' : ' ' + seloHTML(e.pk)) +
  `</b><small>` +
  (c ? esc(e.cl && e.c === 'subclasses' ? 'Subclasse de ' + CLASSES[e.cl].n : secaoDoTomo(e.c)[2]) + (e.m ? ' · ' : '') : '') +
  `${esc(e.m)}</small>` +
  (e.r ? `<span>${esc(indiceDoTomo(edicao).prox(e.r, 150))}</span>` : '') +
  `</a>`;
function gruposDaLista(L, edicao, c) {
  const lim = TOMO.mais || 160,
    G = [];
  let n = 0;
  L.forEach(e => {
    let g = G[G.length - 1];
    if (!g || g.n !== e.gr) G.push((g = { n: e.gr, L: [] }));
    g.L.push(e);
  });
  let html = '';
  for (const g of G) {
    if (n >= lim) break;
    const l = g.L.slice(0, lim - n);
    n += l.length;
    html +=
      `<section class="tmg"><h2>${esc(g.n)} <small>${g.L.length}</small></h2>` +
      `<div class="tmls">${l.map(e => linhaDaLista(e, edicao, c)).join('')}</div></section>`;
  }
  return (
    html +
    (L.length > n ? `<p class="tmir"><button class="btn" data-a="tmmais">Mostrar mais ${Math.min(L.length - n, 400)} de ${L.length - n}</button></p>` : '')
  );
}
function filtraLista(c, edicao) {
  let lista = indiceDoTomo(edicao).L.filter(e => e.c === c);
  if (TOMO.sel) lista = lista.filter(e => (c === 'criaturas' && !e.pk ? 'of' : seloDe(e.pk)) === TOMO.sel);
  if (TOMO.pk) lista = lista.filter(e => nomeDoLivro(e.pk, edicao) === TOMO.pk);
  if (TOMO.x) {
    const [t, v] = [TOMO.x.slice(0, 2), TOMO.x.slice(2)];
    lista = lista.filter(e =>
      t === 'c:' ? e.cl === v || (e.cls || []).includes(v) : t === 'g:' ? e.gr === v : t === 't:' ? ((e.h && e.h.tipoM) || '').split(' (')[0] === v : 1
    );
  }
  if (TOMO.x2) lista = lista.filter(e => e.gr === TOMO.x2);
  return lista.sort(
    (a, b) =>
      (typeof a.go === 'number' && typeof b.go === 'number' ? a.go - b.go : String(a.go).localeCompare(String(b.go), 'pt')) ||
      (c === 'regras' ? 0 : a.n.localeCompare(b.n, 'pt'))
  );
}
function listaDoTomoHTML(c, edicao) {
  const T = indiceDoTomo(edicao).L.filter(e => e.c === c),
    L = filtraLista(c, edicao),
    S = secaoDoTomo(c),
    selo = e => (c === 'criaturas' && !e.pk ? 'of' : seloDe(e.pk)),
    q = k => T.filter(e => selo(e) === k).length,
    liv = [...new Set(T.map(e => nomeDoLivro(e.pk, edicao)))].sort((a, b) => a.localeCompare(b, 'pt')),
    cls = [...new Set(T.flatMap(e => e.cls || (e.c === 'subclasses' ? [e.cl] : [])))]
      .filter(k => CLASSES[k])
      .sort((a, b) => CLASSES[a].n.localeCompare(CLASSES[b].n, 'pt')),
    gr = [
      ...new Map(
        T.slice()
          .sort((a, b) => (typeof a.go === 'number' ? a.go - b.go : String(a.go).localeCompare(String(b.go), 'pt')))
          .map(e => [e.gr, 1])
      ).keys()
    ],
    tipo = c === 'criaturas' ? [...new Set(T.map(e => (e.h.tipoM || '').split(' (')[0]))].sort() : [];
  const sel = (id, lab, v, ops) =>
      `<label class="tmfl">${lab}<select data-tmf="${id}">` +
      `<option value="">${/^(Classe|Raridade)$/.test(lab) ? 'Todas' : 'Todos'}</option>` +
      ops.map(([k, n]) => `<option value="${esc(k)}"${v === k ? ' selected' : ''}>${esc(n)}</option>`).join('') +
      `</select></label>`,
    ord = ['of', 'ua', 'hb'].filter(k => q(k));
  return (
    `<header class="tmcab"><div><h1>${esc(S[1])}</h1><p class="mute">${esc(S[4])}. ` +
    (L.length === T.length ? T.length : L.length + ' de ' + T.length) +
    ` verbete${T.length === 1 ? '' : 's'}.</p></div></header>\n <div class="tmfi">` +
    (ord.length > 1
      ? `<div class="seg" role="group" aria-label="Origem">` +
        [['', 'Tudo'], ...ord.map(k => [k, SELO[k][0]])]
          .map(([k, n]) => `<button data-a="tmsel" data-v="${k}" class="${TOMO.sel === k ? 'on' : ''}" aria-pressed="${TOMO.sel === k}">${n}</button>`)
          .join('') +
        `</div>`
      : '') +
    (cls.length > 1
      ? sel(
          'x',
          'Classe',
          TOMO.x.startsWith('c:') ? TOMO.x : '',
          cls.map(k => ['c:' + k, CLASSES[k].n])
        )
      : '') +
    (tipo.length
      ? sel(
          'x',
          'Tipo',
          TOMO.x,
          tipo.map(k => ['t:' + k, k])
        )
      : '') +
    (gr.length > 1 && !['subclasses', 'especies', 'antecedentes', 'classes'].includes(c)
      ? sel(
          'x2',
          { magias: 'Círculo', criaturas: 'Desafio', itens: 'Raridade', regras: 'Tema' }[c] || 'Tipo',
          TOMO.x2 || '',
          gr.map(k => [k, k])
        )
      : '') +
    (liv.length > 1
      ? sel(
          'pk',
          'Livro',
          TOMO.pk,
          liv.map(k => [k, k])
        )
      : '') +
    `</div>\n ` +
    (L.length
      ? gruposDaLista(L, edicao)
      : '<p class="tmvz">Nenhum verbete com esses filtros. <button class="almln" data-a="tmlimpa">Limpar filtros</button></p>')
  );
}
function verbeteHTML(e, edicao) {
  const C = corpoDoVerbete(e, edicao);
  C.fatos = C.fatos.filter(f => f[1] !== '' && f[1] != null);
  const S = secaoDoTomo(e.c),
    k = e.c + '/' + e.id,
    fv = TOMO.fav.includes(k),
    o = mudaEntreEdicoes(e) ? outraEdicao(e, edicao) : null,
    v = filtraLista(e.c, edicao),
    i = v.indexOf(e),
    a = v[i - 1],
    p = v[i + 1];
  return (
    `<article class="tmverb" data-tmk="${esc(k)}"><header class="tmcab"><div><p class="tmmg">` +
    `<a href="#tomo/${e.c}">${esc(S[1])}</a></p><h1>${esc(e.n)}</h1>` +
    (e.en && e.c !== 'regras' && e.be !== e.bn ? `<p class="mute tmen">${esc(e.en)}</p>` : '') +
    `<p class="tmor">` +
    (e.c === 'criaturas' && !e.pk ? seloHTML('') + ' SRD 5.2.1' : seloHTML(e.pk || (edicao === '14' ? 'phb14' : '')) + ' ' + esc(nomeDoLivro(e.pk, edicao))) +
    `</p></div>\n <div class="tmac">` +
    `<button class="btn sm" data-a="tmfav" aria-pressed="${fv}">${fv ? '★ Nos favoritos' : '⭐ Favoritar'}</button>` +
    (e.c === 'regras' || e.c === 'divindades' ? '' : `<button class="btn sm" data-a="tmcmp">⇄ Comparar</button>`) +
    `<button class="btn sm" data-a="tmlink">🔗 Copiar link</button></div></header>\n ` +
    (o
      ? `<p class="tmout">Você está lendo a versão de 20${edicao}. ` +
        `<a href="${esc(urlDoTomo(o.c, o.id, o.ed))}">Ver ${o.n === e.n ? '' : esc(o.n) + ' '}em 20${o.ed}</a></p>`
      : '') +
    `\n <div class="tmg2${C.fatos.length ? '' : ' so'}"><div class="tmco">${C.h}</div>` +
    (C.fatos.length
      ? `<aside class="tmfa" aria-label="Resumo"><dl>` + C.fatos.map(([n, x]) => `<div><dt>${esc(n)}</dt><dd>${x}</dd></div>`).join('') + `</dl></aside>`
      : '') +
    `</div>\n <nav class="tmpn" aria-label="Outros verbetes">` +
    (a ? `<a href="${esc(urlDoTomo(a.c, a.id, edicao))}"><small>Anterior</small><b>${esc(a.n)}</b></a>` : '<span></span>') +
    (p ? `<a class="p" href="${esc(urlDoTomo(p.c, p.id, edicao))}"><small>Próximo</small><b>${esc(p.n)}</b></a>` : '') +
    `</nav></article>`
  );
}
function comparacaoHTML(a, b, ed) {
  const X = [a, b].map(e => ({ e, C: corpoDoVerbete(e, e.ed) })),
    ks = [...new Set(X.flatMap(x => x.C.fatos.map(f => f[0])))];
  return (
    `<header class="tmcab"><div><p class="tmmg"><a href="#tomo/${a.c}">${esc(secaoDoTomo(a.c)[1])}</a></p>` +
    `<h1>Lado a lado</h1></div></header>` +
    tabelaHTML(
      ['', ...X.map(x => `<a href="${esc(urlDoTomo(x.e.c, x.e.id, x.e.ed))}">${esc(x.e.n)}</a>`)],
      ks.map(k => [`<b>${esc(k)}</b>`, ...X.map(x => (x.C.fatos.find(f => f[0] === k) || [undefined, '—'])[1])]),
      'cp'
    ) +
    `<div class="tmlado">` +
    X.map(
      x =>
        `<section><h2 class="tmh"><a href="${esc(urlDoTomo(x.e.c, x.e.id, x.e.ed))}">${esc(x.e.n)}</a></h2>` +
        `<p class="tmor">${seloHTML(x.e.pk)} ${esc(nomeDoLivro(x.e.pk, x.e.ed))}</p><div class="tmco">${x.C.h}</div></section>`
    ).join('') +
    `</div>`
  );
}
const achaVerbete = (k, ed) => {
  const i = k.indexOf('/');
  return verbeteDoTomo(k.slice(0, i), k.slice(i + 1), ed) || verbeteDoTomo(k.slice(0, i), k.slice(i + 1), ed === '24' ? '14' : '24');
};
function capaDoTomo(edicao) {
  const X = indiceDoTomo(edicao),
    n = c => X.L.filter(e => e.c === c).length,
    d = new Date(),
    sm = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(),
    R_ = X.L.filter(
      e => ['subclasses', 'especies', 'talentos', 'magias', 'itens', 'criaturas', 'classes'].includes(e.c) && e.r.length > 60 && seloDe(e.pk) === 'of'
    ),
    dia = R_[(sm * 7919) % R_.length],
    fav = TOMO.fav.map(k => achaVerbete(k, edicao)).filter(Boolean),
    rec = TOMO.rec
      .map(k => achaVerbete(k, edicao))
      .filter(Boolean)
      .slice(0, 6);
  return (
    `<header class="tmcapa"><h1>Tomo das Brasas</h1>` +
    `<p>Tudo o que está na Forja, em ${X.L.length.toLocaleString('pt-BR')} verbetes para ler com calma.</p></header>\n ` +
    `<nav class="tmest" aria-label="Seções">` +
    SECOES_DO_TOMO.map(
      (s, i) =>
        `<a href="#tomo/${s[0]}" style="--i:${i}" title="${esc(s[4])}"><span class="ic" aria-hidden="true">${s[3]}</span>` +
        `<b>${esc(s[1])}</b><small>${n(s[0])}</small></a>`
    ).join('') +
    `</nav>\n <div class="tmduo">` +
    (dia
      ? `<section><h2>Página aberta hoje</h2>` +
        `<a class="tmdia" href="${esc(urlDoTomo(dia.c, dia.id, edicao))}"><b>${esc(dia.n)}</b>` +
        `<small>${esc(secaoDoTomo(dia.c)[2])} · ${esc(dia.m)}</small><span>${esc(X.prox(dia.r, 260))}</span></a>` +
        `<button class="btn sm" data-a="tmsorte">🎲 Abrir numa página qualquer</button></section>`
      : '') +
    `\n <section><h2>${rec.length ? 'Continue lendo' : 'Como estudar por aqui'}</h2>` +
    (rec.length
      ? `<div class="tmls um">${rec.map(e => linhaDaLista(e, e.ed, 1)).join('')}</div>`
      : `<ul class="tmul"><li>Busque por qualquer palavra, em português ou inglês: o nome, a classe ou um trecho do texto.</li>` +
        `<li>Toque nas palavras sublinhadas para ver a magia ou a regra sem sair da página.</li>` +
        `<li>Numa classe, escolha a subclasse para ver as duas juntas, nível a nível.</li></ul>`) +
    `</section></div>\n ` +
    (fav.length
      ? `<section class="tmg"><h2>Favoritos <small>${fav.length}</small></h2>` +
        `<div class="tmls">${fav.map(e => linhaDaLista(e, e.ed, 1)).join('')}</div></section>`
      : '')
  );
}
function rotaDoTomo() {
  const p = location.hash
    .slice(1)
    .split('/')
    .slice(1)
    .map(x => {
      try {
        return decodeURIComponent(x);
      } catch (e) {
        return x;
      }
    });
  return p;
}
function desenhaTomo() {
  const el = $('#v-tomo');
  if (!TOMO.css) {
    TOMO.css = true;
    const s = document.createElement('style');
    s.textContent = CSS_DO_TOMO;
    document.head.appendChild(s);
  }
  const [c, id, x] = rotaDoTomo();
  if (id && c !== 'comparar') TOMO.ed = x === '2014' ? '14' : verbeteDoTomo(c, id, '24') ? '24' : verbeteDoTomo(c, id, '14') ? '14' : '24';
  const edicao = edicaoDoTomo();
  if (c !== TOMO.c) {
    TOMO.sel = TOMO.pk = '';
    if (!TOMO.man) {
      TOMO.x = '';
      TOMO.x2 = '';
    }
    TOMO.mais = 0;
  }
  TOMO.man = 0;
  if (!id) TOMO.c = c;
  else if (c !== 'comparar') TOMO.c = c;
  el.innerHTML =
    `<div class="tomo"><div class="tmto">` +
    `<a class="tmvo" href="${c ? '#tomo' : '#inicio'}">← ${c ? 'Tomo das Brasas' : 'Início'}</a><div class="tmbu">` +
    `<input type="search" id="tmq" value="${esc(TOMO.q)}" placeholder="` +
    (c && c !== 'comparar' ? 'Buscar no Tomo inteiro' : 'Buscar classe, magia, talento, regra…') +
    `" aria-label="Buscar no Tomo" autocomplete="off"></div>` +
    `<div class="seg tmed" role="group" aria-label="Edição das regras">` +
    ['24', '14'].map(v => `<button data-a="tmed" data-v="${v}" class="${edicao === v ? 'on' : ''}" aria-pressed="${edicao === v}">20${v}</button>`).join('') +
    `</div></div><div id="tmb" aria-live="off"></div></div>`;
  pintaTomo();
}
function pintaTomo() {
  const elemento = $('#tmb');
  if (!elemento) return;
  const [c, id, x, y] = rotaDoTomo(),
    edicao = edicaoDoTomo();
  fechaEspiada();
  let eu = '';
  if (TOMO.q.trim().length > 1) {
    const r = buscaNoTomo(TOMO.q, edicao) || [],
      P = TOMO.mais || 80,
      ct = {};
    r.forEach(e => (ct[e.c] = (ct[e.c] || 0) + 1));
    const s = TOMO.qc && ct[TOMO.qc] ? TOMO.qc : '',
      l = s ? r.filter(e => e.c === s) : r;
    elemento.innerHTML =
      `<header class="tmcab"><div><h1>` +
      (r.length ? r.length.toLocaleString('pt-BR') + ' resultado' + (r.length === 1 ? '' : 's') : 'Nada encontrado') +
      `</h1>` +
      `<p class="mute">${r.length ? 'Para' : 'Nenhum verbete de 20' + edicao + ' tem'} “${esc(TOMO.q.trim())}` +
      `”${r.length ? ' nas regras de 20' + edicao : ''}.</p></div></header>` +
      (r.length
        ? `<div class="tmch">` +
          [['', `Tudo`, r.length], ...SECOES_DO_TOMO.filter(z => ct[z[0]]).map(z => [z[0], z[1], ct[z[0]]])]
            .map(
              ([k, n, q]) =>
                `<button class="chip${s === k ? ' on' : ''}" data-a="tmqc" data-v="${k}" aria-pressed="${s === k}">${esc(n)} <small>${q}</small></button>`
            )
            .join('') +
          `</div><div class="tmls tmrs">` +
          l
            .slice(0, P)
            .map(e => linhaDaLista(e, edicao, !s))
            .join('') +
          `</div>` +
          (l.length > P ? `<p class="tmir"><button class="btn" data-a="tmmais">Mostrar mais</button></p>` : '')
        : `<p class="tmvz">Tente uma palavra só, o nome em inglês, ou troque a edição das regras ali em cima.</p>`);
    return;
  }
  if (!c) elemento.innerHTML = capaDoTomo(edicao);
  else if (c === 'comparar') {
    const [ea, ia] = [x || '', y || ''],
      S = id,
      A_ = achaVerbete(S + '/' + ea, edicao),
      B = achaVerbete(S + '/' + ia, edicao);
    elemento.innerHTML = A_ && B ? comparacaoHTML(A_, B, edicao) : semVerbeteHTML();
  } else if (!SECOES_DO_TOMO.some(s => s[0] === c)) elemento.innerHTML = semVerbeteHTML();
  else if (!id)
    elemento.innerHTML =
      (TOMO.cmp && TOMO.cmp.c === c
        ? `<div class="tmav">Escolha com quem comparar <b>${esc(TOMO.cmp.n)}</b>. <button class="almln" data-a="tmcmpx">Cancelar</button></div>`
        : '') +
      listaDoTomoHTML(c, edicao) +
      (c === 'criaturas' && !dadosProntos() ? '<p class="mute">A lista de criaturas está chegando…</p>' : '');
  else {
    const e = verbeteDoTomo(c, id, edicao);
    if (!e) {
      elemento.innerHTML = !dadosProntos() && !DADOS.fim ? '<p class="tmvz">Abrindo o verbete…</p>' : semVerbeteHTML();
    } else {
      elemento.innerHTML = verbeteHTML(e, edicao);
      eu = c + '/' + id;
      const k = eu;
      TOMO.rec = [k, ...TOMO.rec.filter(z => z !== k)].slice(0, 24);
      tomoGrava();
    }
  }
  elemento.querySelectorAll('.tmx').forEach(() => 0);
  if (id) elemento.querySelectorAll(c === 'comparar' ? '.tmlado>section' : '.tmco').forEach(z => ligaTermos(z, edicao, eu));
  if (!dadosProntos() && !DADOS.fim)
    dadosCarrega().then(() => {
      if (view === 'tomo') pintaTomo();
    });
}
const semVerbeteHTML = () => `<div class="tmvz"><b>Esse verbete não existe nesta edição.</b><p><a href="#tomo">Voltar para a capa do Tomo</a></p></div>`;

/* ---------- espiada: mostra o verbete sem sair da página ---------- */
function fechaEspiada() {
  const elemento = $('#tmpop');
  if (elemento) {
    const o = elemento._o;
    elemento.remove();
    return o;
  }
}
function abreEspiada(elemento) {
  const k = elemento.dataset.tmx,
    edicao = edicaoDoTomo(),
    e = achaVerbete(k, edicao);
  if (!e) return false;
  fechaEspiada();
  const p = document.createElement('div');
  p.id = 'tmpop';
  p.setAttribute('role', 'dialog');
  p.setAttribute('aria-label', e.n);
  p._o = elemento;
  let texto = paragrafosHTML(indiceDoTomo(edicao).prox(e.r, 420));
  if (e.c === 'magias') {
    const t = textoDaMagia(fichaDaEdicao(edicao), e.n);
    if (t) texto = `<div class="mdmag">${t.h}</div>`;
  } else if (e.c === 'regras') texto = corpoDoVerbete(e, edicao).h;
  p.innerHTML =
    `<div class="tmph">` +
    `<div><b>${esc(e.n)}</b>` +
    `<small>${esc(secaoDoTomo(e.c)[2])}${e.m && e.c !== 'regras' ? ' · ' + esc(e.m) : ''}</small></div>` +
    `<button class="x" data-a="tmpx" aria-label="Fechar">×</button></div><div class="tmpc">${texto}</div>` +
    `<a class="btn sm pri" href="${esc(elemento.getAttribute('href'))}">Abrir verbete</a>`;
  $('#v-tomo').appendChild(p);
  if (innerWidth > 700) {
    const r = elemento.getBoundingClientRect(),
      w = p.offsetWidth,
      h = p.offsetHeight;
    p.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left - 20)) + 'px';
    p.style.top = (r.bottom + h + 16 < innerHeight ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + 'px';
  }
  const x = p.querySelector('.x');
  x.focus({ preventScroll: true });
  return true;
}
document.addEventListener('click', evento => {
  if (view !== 'tomo') return;
  const a = evento.target.closest && evento.target.closest('a.tml');
  if (a && !a.closest('#tmpop') && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey) {
    if (abreEspiada(a)) evento.preventDefault();
    return;
  }
  const elemento = evento.target.closest && evento.target.closest('a.tmli');
  if (elemento && TOMO.cmp && !evento.ctrlKey && !evento.metaKey) {
    const p = elemento.getAttribute('href').split('/');
    if (p[1] === TOMO.cmp.c) {
      evento.preventDefault();
      const i = TOMO.cmp;
      TOMO.cmp = null;
      TOMO.q = '';
      location.hash = '#tomo/comparar/' + i.c + '/' + encodeURIComponent(i.id) + '/' + p[2];
      return;
    }
  }
  if (elemento && TOMO.q) {
    TOMO.q = '';
    TOMO.qc = '';
  }
  if (!evento.target.closest('#tmpop')) fechaEspiada();
  const n = evento.target.closest && evento.target.closest('#v-tomo a[href^="#tomo"]');
  if (n && !evento.ctrlKey && !evento.metaKey) TOMO.sc[location.hash] = scrollY;
});
document.addEventListener('keydown', evento => {
  if (view !== 'tomo') return;
  if (evento.key === 'Escape') {
    const o = fechaEspiada();
    if (o) {
      o.focus();
      evento.preventDefault();
    }
  } else if (evento.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) {
    const elemento = $('#tmq');
    if (elemento) {
      evento.preventDefault();
      elemento.focus();
    }
  }
});
let esperaDaBusca = 0;
document.addEventListener('input', evento => {
  if (evento.target.id !== 'tmq') return;
  clearTimeout(esperaDaBusca);
  esperaDaBusca = setTimeout(() => {
    TOMO.q = evento.target.value;
    TOMO.mais = 0;
    TOMO.qc = '';
    pintaTomo();
  }, 140);
});
document.addEventListener('change', evento => {
  const dadosDoBotao = evento.target.dataset || {};
  if (dadosDoBotao.tmf) {
    TOMO[dadosDoBotao.tmf] = evento.target.value;
    TOMO.mais = 0;
    pintaTomo();
    const s = document.querySelector(`[data-tmf="${dadosDoBotao.tmf}"]`);
    if (s) s.focus();
  } else if ('tmsub' in dadosDoBotao) {
    TOMO.sub = evento.target.value;
    const y = scrollY;
    pintaTomo();
    scrollTo(0, y);
    const s = $('#tmsub');
    if (s) s.focus({ preventScroll: true });
  }
});
addEventListener('popstate', () => {
  const y = TOMO.sc[location.hash];
  if (y && location.hash.startsWith('#tomo')) setTimeout(() => scrollTo(0, y), 0);
});
const verbeteAtual = () => {
  const a = document.querySelector('.tmverb');
  return a ? achaVerbete(a.dataset.tmk, edicaoDoTomo()) : null;
};
Object.assign(act, {
  tmed(b) {
    TOMO.ed = b.dataset.v;
    tomoGrava();
    const [c, id] = rotaDoTomo();
    if (id && c !== 'comparar' && !TOMO.q) {
      const e = achaVerbete(c + '/' + id, TOMO.ed === '24' ? '14' : '24'),
        o = e && (verbeteDoTomo(c, id, TOMO.ed) || outraEdicao(e, e.ed));
      if (o) {
        const h = urlDoTomo(o.c, o.id, TOMO.ed);
        if (h !== location.hash) {
          location.hash = h;
          return;
        }
      } else {
        location.hash = '#tomo/' + c;
        return;
      }
    }
    desenhaTomo();
  },
  tmsel(b) {
    TOMO.sel = b.dataset.v;
    TOMO.mais = 0;
    pintaTomo();
  },
  tmmais() {
    TOMO.mais = (TOMO.mais || 160) + 400;
    pintaTomo();
  },
  tmlimpa() {
    TOMO.sel = TOMO.pk = TOMO.x = '';
    TOMO.x2 = '';
    pintaTomo();
  },
  tmqc(b) {
    TOMO.qc = b.dataset.v;
    TOMO.mais = 0;
    pintaTomo();
  },
  tmfav(botao) {
    const k = botao.closest('.tmverb').dataset.tmk,
      i = TOMO.fav.indexOf(k);
    i < 0 ? TOMO.fav.unshift(k) : TOMO.fav.splice(i, 1);
    tomoGrava();
    botao.setAttribute('aria-pressed', i < 0);
    botao.textContent = i < 0 ? '★ Nos favoritos' : '⭐ Favoritar';
  },
  tmcmp() {
    const e = verbeteAtual();
    if (!e) return;
    TOMO.cmp = { c: e.c, id: e.id, n: e.n };
    TOMO.q = '';
    TOMO.man = 1;
    if (e.c === 'subclasses') TOMO.x = 'c:' + e.cl;
    location.hash = '#tomo/' + e.c;
  },
  tmcmpx() {
    TOMO.cmp = null;
    pintaTomo();
  },
  tmlink(b) {
    const ok = () => mostraRolagem({ label: 'Tomo das Brasas', total: '✓', det: 'Link copiado.' }),
      u = location.href;
    navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(u).then(ok, () => prompt('Copie o link:', u))
      : prompt('Copie o link:', u);
  },
  tmsorte() {
    const L = indiceDoTomo(edicaoDoTomo()).L,
      e = L[sorteiaFace(L.length) - 1];
    location.hash = urlDoTomo(e.c, e.id, edicaoDoTomo());
  },
  tmnv(b) {
    const elemento = document.querySelector(`.tmft[data-nv="${+b.dataset.v}"]`);
    if (elemento) {
      elemento.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      elemento.classList.remove('lume');
      void elemento.offsetWidth;
      elemento.classList.add('lume');
    } else {
      const y = document.querySelector('.tmtb.ev');
      if (y) y.scrollIntoView({ block: 'start' });
    }
  },
  tmirx(botao, e) {
    if (e && e.preventDefault) e.preventDefault();
    TOMO.man = 1;
    TOMO.x = 'c:' + botao.dataset.v;
    TOMO.x2 = botao.dataset.g || '';
    location.hash = '#tomo/' + botao.dataset.c;
  },
  tmcom(b) {
    TOMO.sub = b.dataset.v;
  },
  tmpx() {
    const o = fechaEspiada();
    if (o) o.focus();
  }
});
const CSS_DO_TOMO =
  `
.tomo{padding:16px 0 60px}.tomo h1{font-size:clamp(28px,4vw,42px)}.tomo h2{font-size:21px;margin:30px 0 12px}.tomo h2 small,.tmch small{font:600` +
  ` 13px/1 Manrope,sans-serif;color:var(--mute)}.chip.on small{color:inherit}
.tmto{display:grid;grid-template-columns:auto minmax(0,1fr)` +
  ` auto;gap:12px;align-items:center;position:sticky;top:0;z-index:5;padding:10px 0;background:color-mix(in srgb,var(--bg) 94%,transparent)}.tmvo{font-weight:700;text-decoration:none;color:inherit;min-height:44px;display:flex;align-items:center;gap:4px;white-space:nowrap}.tmbu` +
  ` input{width:100%;min-height:46px}.tmed{flex-wrap:nowrap}
.tmcapa{text-align:center;padding:26px 0 22px}.tmcapa h1{font-size:clamp(34px,6vw,62px)}.tmcapa` +
  ` p{margin:10px 0 0;color:var(--mute);font-size:17px}
.tmest{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;align-items:end;border-bottom:10px` +
  ` solid color-mix(in srgb,var(--gold) 45%,var(--panel2));padding:0 10px}
.tmest a{--c:var(--acc);height:calc(238px + (mod(var(--i)*5,7))*7px);display:grid;grid-template-rows:auto` +
  ` minmax(0,1fr) auto;justify-items:center;gap:8px;padding:14px 4px 12px;text-decoration:none;color:#fff8ec;border-radius:7px 7px 0 0;background:linear-gradient(90deg,rgb(0` +
  ` 0 0/.3),transparent 16% 80%,rgb(0 0 0/.26)),color-mix(in srgb,var(--c) 72%,#1a100c);box-shadow:inset 0 34px 0 -32px rgb(255 235 200/.5),inset` +
  ` 0 -46px 0 -44px rgb(255 235 200/.5);transition:transform .2s}
.tmest a:nth-child(4n+2){--c:#7a5a22}.tmest a:nth-child(4n+3){--c:#23534d}.tmest` +
  ` a:nth-child(4n){--c:#3d3350}
.tmest a:hover,.tmest a:focus-visible{transform:translateY(-10px)}.tmest b{writing-mode:vertical-rl;rotate:180deg;font-family:var(--ff);font-size:18px;line-height:1.1;align-self:center;white-space:nowrap}.tmest` +
  ` .ic{font-size:19px}.tmest small{font-size:13px;opacity:.86;font-variant-numeric:tabular-nums}
.tmduo{display:grid;grid-template-columns:minmax(0,1fr)` +
  ` minmax(0,1fr);gap:32px;margin-top:14px}.tmdia{display:grid;gap:6px;text-decoration:none;color:inherit;border-left:4px solid var(--acc);padding:4px` +
  ` 0 4px 18px;margin-bottom:16px}.tmdia b{font:700 25px/1.15 var(--ff)}.tmdia small{color:var(--mute);font-size:14px}.tmdia span{line-height:1.6}.tmul{margin:0;padding-left:20px;line-height:1.6}.tmul` +
  ` li{margin:6px 0}
.tmcab{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;margin:14px 0 18px}.tmcab` +
  ` p{margin:6px 0 0}.tmcab .tmmg{margin:0 0 4px;font-weight:700}.tmmg a{color:var(--acc)}.tmen{font-style:italic}.tmac{display:flex;gap:8px;flex-wrap:wrap}.tmor{font-size:14px;color:var(--mute)}
.tmfi{display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-bottom:8px}.tmfi` +
  ` .seg{flex:0 1 auto}.tmfl{display:grid;gap:4px;font-size:13px;font-weight:700;color:var(--mute);margin:0;flex:1 1 150px;max-width:260px}.tmfl` +
  ` select{min-height:48px;color:var(--ink);width:100%}
.tmls{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:0` +
  ` 28px}.tmls.um{grid-template-columns:minmax(0,1fr)}.tmg{content-visibility:auto;contain-intrinsic-size:auto 600px}
.tmli{display:grid;gap:3px;align-content:start;text-decoration:none;color:inherit;padding:12px` +
  ` 0;border-top:1px solid var(--line)}.tmli b{font-size:16.5px;line-height:1.3}.tmli small{color:var(--mute);font-size:13.5px}.tmli span:not(.selo){font-size:14.5px;line-height:1.5}.tmli:hover` +
  ` b,.tmli:focus-visible b,.tmsb a:hover b{color:var(--acc)}.tmrs{margin-top:16px}
.tmout,.tmav{background:var(--panel2);border-radius:10px;padding:10px` +
  ` 14px;font-size:15px}.tmout a{color:var(--acc);font-weight:700}
.tmg2{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:44px;align-items:start}.tmg2.so{grid-template-columns:minmax(0,820px)}.tmfa{position:sticky;top:82px;background:var(--panel);border:1px` +
  ` solid var(--line);border-radius:var(--r);padding:6px 18px}.tmfa dl{margin:0}.tmfa dl>div{padding:11px 0;border-top:1px solid var(--line)}.tmfa` +
  ` dl>div:first-child{border-top:0}.tmfa dt{font-size:13px;color:var(--mute);font-weight:700}.tmfa dd{margin:2px 0 0;font-size:15px;line-height:1.45}
.tmco{min-width:0;font-size:16px}.tmco>h2:first-child{margin-top:4px}.tmx{max-width:72ch;line-height:1.65}.tmx` +
  ` p{margin:0 0 10px}.tmx .mdt{font-size:14.5px}.tmx.mdmag{font-size:16.5px;line-height:1.65}.tmgr{font-size:17.5px}.tmfo{font-size:13px}.tmco>p{line-height:1.7}
.tmft{display:grid;grid-template-columns:minmax(0,1fr);gap:2px` +
  ` 16px;padding:16px 0;border-top:1px solid var(--line);scroll-margin-top:78px}.tmft:has(>.tmnv){grid-template-columns:44px minmax(0,1fr)}.tmft` +
  ` h3{font-size:18px;margin:4px 0 8px;line-height:1.25}.tmft h3 small{font:600 13px/1 Manrope,sans-serif;color:var(--gold)}.tmft .tmx` +
  ` p:last-child{margin:0}
.tmnv{width:44px;height:32px;display:grid;place-items:center;border-radius:8px;background:var(--panel2);font-weight:800;font-size:15px}.tmft.sb` +
  ` .tmnv{background:color-mix(in srgb,var(--gold) 26%,var(--panel2))}.tmft.lume{animation:tmlume 1.6s ease-out}@keyframes tmlume{from{background:color-mix(in` +
  ` srgb,var(--acc) 22%,transparent)}}
.tmtr{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:4px;margin:6px 0 10px}.tmtr>*{display:grid;place-items:center;min-height:44px;border-radius:8px;font:700` +
  ` 15px/1 Manrope,sans-serif;border:0;padding:0}.tmtr i{font-style:normal;color:var(--mute);font-weight:500;border:1px dashed var(--line)}.tmtr` +
  ` button{cursor:pointer;color:#fff;background:linear-gradient(0deg,rgb(255 150 40/calc(var(--q)*.2)),transparent 75%),color-mix(in srgb,var(--acc)` +
  ` calc(55% + var(--q)*13%),#2a1712)}.tmtr button.sb{box-shadow:inset 0 -5px 0 var(--gold)}.tmtr button:hover{filter:brightness(1.15)}
.tmsobre{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}.tmsobre` +
  ` label{margin:0;font-weight:700}.tmsobre select{flex:1 1 240px;max-width:420px;min-height:46px}
.tmtb{overflow-x:auto;border:1px solid` +
  ` var(--line);border-radius:12px;background:var(--panel)}.tmtb table{border-collapse:collapse;width:100%;font-size:14.5px}.tmtb th,.tmtb` +
  ` td{padding:9px 12px;text-align:left;vertical-align:top;border-top:1px solid var(--line);overflow-wrap:normal;word-break:normal;line-height:1.45}.tmtb` +
  ` thead th{border-top:0;font-size:13px;color:var(--mute);vertical-align:bottom}.tmtb.ev td:not(:nth-child(3)),.tmtb.ev th:not(:nth-child(3)){text-align:center;font-variant-numeric:tabular-nums}.tmtb.ev` +
  ` td:nth-child(3){min-width:210px}.tmtb.ev em{font-style:normal;color:var(--gold);font-weight:700}.tmtb.cp td{min-width:120px}
.tmtb` +
  ` th a,.tmtb td>a{color:inherit}
.tmch{display:flex;flex-wrap:wrap;gap:8px}.tmch a.chip{display:inline-flex;align-items:center;gap:8px;text-decoration:none;color:inherit}.tmop{padding:8px` +
  ` 14px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}
.tmsb{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:0` +
  ` 24px}.tmsb a{display:grid;gap:2px;padding:10px 0;border-top:1px solid var(--line);text-decoration:none;color:inherit}.tmsb small{color:var(--mute);font-size:13px}
.tmep{border-top:1px` +
  ` solid var(--line);margin-top:8px}.tmep summary{cursor:pointer;min-height:48px;display:flex;align-items:center;gap:8px;font-weight:700}.tmep` +
  ` summary::before{content:'';width:8px;height:8px;border:solid var(--mute);border-width:0 2px 2px 0;rotate:-45deg}.tmep[open] summary::before{rotate:45deg}.tmep` +
  ` .tmtb{margin-bottom:12px}
.tml{color:inherit;text-decoration:underline;text-decoration-color:var(--acc);text-decoration-thickness:1.5px;text-underline-offset:3px}.tml:hover{color:var(--acc)}
.tmpn{display:grid;grid-template-columns:1fr` +
  ` 1fr;gap:16px;margin-top:40px;border-top:1px solid var(--line);padding-top:14px}.tmpn a{display:grid;gap:2px;text-decoration:none;color:inherit;min-height:48px}.tmpn` +
  ` .p{text-align:right}.tmpn small{color:var(--mute)}.tmpn a:hover b{color:var(--acc)}.tmir{margin:22px 0 0}.tmvz{padding:36px 0;font-size:17px}
.tmlado{display:grid;grid-template-columns:minmax(0,1fr)` +
  ` minmax(0,1fr);gap:40px;margin-top:20px}.tmlado .tmtr{grid-template-columns:repeat(10,minmax(0,1fr))}.tmlado section>.tmh{margin:0;font-size:26px}.tmh` +
  ` a{color:inherit}.tmlado .tmsobre,.tmlado .tmsb,.tmlado .tmep{display:none}
.tmco .statb>h2:first-child,.tmco .statb>hr:first-of-type{display:none}.tmco` +
  ` .statb{font-size:16px;line-height:1.55}
#tmpop{position:fixed;z-index:30;width:min(430px,calc(100vw - 24px));max-height:min(440px,70vh);display:grid;grid-template-rows:auto` +
  ` minmax(0,1fr) auto;gap:10px;padding:16px;background:var(--panel);border:1px solid var(--line);border-radius:14px;box-shadow:0 16px` +
  ` 44px rgb(0 0 0/.34)}.tmph{display:flex;justify-content:space-between;gap:10px}.tmph b{display:block;font:700 19px/1.2 var(--ff)}.tmph` +
  ` small{color:var(--mute)}.tmpc{overflow:auto;line-height:1.55;font-size:15px}.tmpc p{margin:0 0 8px}.tmpc h2{font-size:16px;margin:12px` +
  ` 0 4px}
@media(max-width:980px){.tmg2{grid-template-columns:minmax(0,1fr);gap:18px}.tmfa{position:static;order:-1}.tmfa dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(134px,1fr));gap:0` +
  ` 18px}.tmfa dl>div:first-child{border-top:1px solid var(--line)}.tmfa{padding:0 16px}.tmfa dl{margin-top:-1px}.tmtr{grid-template-columns:repeat(10,minmax(0,1fr))}}
@media(max-width:700px){.tmto{grid-template-columns:minmax(0,1fr)` +
  ` auto}.tmbu{grid-column:1/-1;grid-row:2}.tmest{grid-template-columns:repeat(6,minmax(0,1fr));row-gap:0;padding:0 2px;border-bottom-width:8px}.tmest` +
  ` a{height:206px}.tmest a:nth-child(-n+6){margin-bottom:8px;box-shadow:inset 0 34px 0 -32px rgb(255 235 200/.5),0 8px 0 color-mix(in` +
  ` srgb,var(--gold) 45%,var(--panel2))}.tmest b{font-size:14.5px}.tmduo,.tmlado{grid-template-columns:minmax(0,1fr)}.tmfl{flex:1 1 130px;max-width:none}.tmfi` +
  ` .seg{flex:1 1 100%}.tmft:has(>.tmnv){grid-template-columns:38px minmax(0,1fr);gap:2px 12px}.tmnv{width:38px}#tmpop{left:12px!important;right:12px;bottom:12px;top:auto!important;width:auto}.tmac` +
  ` .btn{flex:1 1 auto}.tmac{width:100%}.tmft{scroll-margin-top:130px}}
@media(prefers-reduced-motion:reduce){.tmest a{transition:none}.tmft.lume{animation:none;outline:2px` +
  ` solid var(--acc)}}
`;
/*fim-tomo*/

/* o resto do site chega aqui por modulo('tomo'); os testes também usam as funções de busca e de verbete */
export { desenhaTomo, fichaDaEdicao, indiceDoTomo, verbeteDoTomo, termosLigaveis, evolucaoDaClasse, corpoDoVerbete };
