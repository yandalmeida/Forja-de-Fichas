/* ================= LOJA DO INVENTÁRIO =================
   Catálogo de compra (armas, armaduras, equipamento, poções, itens mágicos, alquimia). Preços sugeridos em PO e editáveis na cesta.
   Ao levar: desconta das moedas (com troco entre PO/PP/PC) ou entra sem custo. */
const LJ_WP = {
  Adaga: 2,
  Azagaia: 0.5,
  Bordão: 0.2,
  Clava: 0.1,
  'Foice curta': 1,
  Lança: 1,
  Maça: 5,
  Machadinha: 5,
  'Martelo leve': 2,
  Dardo: 0.05,
  'Besta leve': 25,
  'Arco curto': 25,
  Funda: 0.1,
  Alabarda: 20,
  Chicote: 2,
  Cimitarra: 25,
  'Espada curta': 10,
  'Espada longa': 15,
  'Espada grande': 50,
  Glaive: 20,
  'Machado de batalha': 10,
  'Machado grande': 30,
  Malho: 10,
  Mangual: 10,
  'Martelo de guerra': 15,
  'Maça estrela': 15,
  'Picareta de guerra': 5,
  Rapieira: 25,
  Tridente: 5,
  'Arco longo': 50,
  'Besta de mão': 75,
  'Besta pesada': 50,
  'Clava grande': 0.2,
  Pique: 5,
  'Lança de montaria': 10,
  Zarabatana: 10,
  Mosquete: 500,
  Pistola: 250
};
const LJ_AR = {
  acolchoada: 5,
  couro: 10,
  couro_batido: 45,
  traje_pirata: 50,
  gibao: 10,
  camisao: 50,
  brunea: 50,
  peitoral: 400,
  meia: 750,
  aneis: 30,
  malha: 75,
  talas: 200,
  placas: 1500
};
const LJ_EQ = {
  mochila: 2,
  corda: 1,
  racoes: 0.5,
  odre: 0.2,
  tocha: 0.01,
  saco: 1,
  kitcura: 5,
  ladrao: 25,
  pecabra: 2,
  lanterna: 5,
  oleo: 0.1,
  aljava: 1,
  flechas: 1,
  virotes: 1,
  balasfogo: 3,
  agulhas: 1,
  componentes: 25,
  foco: 20,
  simbolo: 5,
  grimorio: 50,
  alaude: 35,
  acido: 25,
  fogoalq: 50,
  antitoxina: 50,
  aguabenta: 25,
  estrepes: 1,
  esferas: 1,
  corrente: 5,
  algemas: 2,
  arpeu: 2,
  barraca: 2,
  cobertor: 0.5,
  escalada: 25,
  pederneira: 0.5,
  espelho: 5,
  vela: 0.01,
  pitons: 1,
  livro: 25,
  tinta: 10,
  lupa: 100,
  luneta: 1000,
  balas: 0.1,
  dardos: 0.5,
  disfarce: 25,
  falsificacao: 15,
  herbalismo: 5,
  venenos: 50,
  ferreiro: 20,
  alquimista: 50,
  jogos: 0.1,
  flauta: 2,
  tambor: 6,
  lira: 30,
  pac_explorador: 10,
  pac_masmorra: 12,
  pac_sacerdote: 19,
  pac_estudioso: 40,
  p_cura: 50,
  p_maior: 150,
  p_superior: 450,
  p_suprema: 1350,
  m_p_cura: 50,
  m_p_maior: 150,
  m_p_superior: 450,
  m_p_suprema: 1350
};
const LJ_RAR = { comum: 100, incomum: 400, raro: 4000, 'muito raro': 40000, lendário: 200000, artefato: 0 };
const LJ_CATS = [
  ['tudo', 'Tudo'],
  ['armas', '⚔ Armas'],
  ['armad', '🛡 Armaduras e escudos'],
  ['equip', '🎒 Equipamento'],
  ['pocoes', '⚗ Poções'],
  ['magicos', '✨ Itens mágicos'],
  ['alquimia', '⚗ Alquimia'],
  ['homebrew', '📜 Homebrew']
];
const LJ_RARS = ['comum', 'incomum', 'raro', 'muito raro', 'lendário'];
let LJ = { cat: 'tudo', q: '', rar: '', cesta: [], pagar: true };
const ljPo = v => {
  if (typeof F === 'function' && F() && ehSw(F())) return swCreditos(v);
  v = Math.round(v * 100) / 100;
  return (
    (v >= 1 || v === 0 ? String(v).replace('.', ',') : Math.round(v * 100) % 10 ? Math.round(v * 100) + ' pc' : Math.round(v * 10) + ' pp').replace(
      /(\d)(?=(\d{3})+(?!\d))/g,
      '$1.'
    ) + (v >= 1 || v === 0 ? ' po' : '')
  );
};
function ljCatDe(d, k) {
  if (d.cat === 'Equipamento') return /^p_/.test(k) ? 'pocoes' : 'equip';
  if (d.cat === 'Poção' || (d.cat === 'Mágico' && d.uso)) return 'pocoes';
  if (d.cat === 'Mágico') return 'magicos';
  if (d.cat === 'Alquímico') return 'alquimia';
  return 'homebrew';
}
function ljItens() {
  if (F() && ehSw(F())) return swLojaItens(); /* SW5e: equipamento do SW5e em créditos */
  if (LJ.lista) return LJ.lista;
  const L = [];
  WP.forEach((x, i) =>
    L.push({
      id: 'w' + i,
      kind: 'w',
      k: i,
      n: x[0],
      cat: 'armas',
      ic: '⚔',
      pr: LJ_WP[x[0]] ?? 1,
      kg: WPKG[x[0]] || 0,
      r:
        x[1] +
        ' ' +
        x[2] +
        (wpProps(x[0]).length
          ? ' · ' +
            wpProps(x[0])
              .map(p => (WPROPS.find(q => q[0] === p) || [p, p])[1])
              .join(', ')
          : '')
    })
  );
  armDoModo(F())
    .filter(([k]) => k !== 'nenhuma')
    .forEach(([k, v]) =>
      L.push({
        id: 'a' + k,
        kind: 'a',
        k,
        n: v[0],
        cat: 'armad',
        ic: '🛡',
        pr: LJ_AR[k] ?? 10,
        kg: ARMKG[k] || 0,
        r:
          'CA ' +
          v[1] +
          (v[2] === 'l' ? ' + DES' : v[2] === 'm' ? ' + DES (máx. 2)' : '') +
          ' · armadura ' +
          ({ l: 'leve', m: 'média', p: 'pesada' }[v[2]] || '')
      })
    );
  L.push({ id: 'e', kind: 'e', n: 'Escudo', cat: 'armad', ic: '🛡', pr: 10, kg: 3, r: '+2 na CA' });
  Object.entries(TL.I).forEach(([k, d]) => {
    if (!d || !d.n || ehPacoteSw(d.pk)) return; // itens do SW5e só na loja das fichas de SW5e
    const cat = ljCatDe(d, k),
      nb = ARM_I.test(k) || ESC_I.test(k) ? +String(k).slice(-1) : +d.arma || 0,
      rar =
        cat === 'magicos' || (cat === 'pocoes' && d.cat === 'Mágico')
          ? nb && !d.rar
            ? (ARM_I.test(k) ? ['raro', 'muito raro', 'lendário'] : ['incomum', 'raro', 'muito raro'])[nb - 1]
            : d.rar || 'incomum'
          : '',
      meia = d.uso || (d.cargas && !d.fx);
    let pr = LJ_EQ[k];
    if (pr == null) pr = rar ? Math.round((LJ_RAR[rar] || 400) * (meia ? 0.5 : 1)) : cat === 'alquimia' ? 25 : cat === 'homebrew' ? 0 : 1;
    const base = ARM_I.test(k) ? 'a' : d.arma !== undefined ? 'w' : ESC_I.test(k) ? '' : '';
    L.push({
      id: 'i' + k,
      kind: 'i',
      k,
      n: d.n,
      cat,
      rar,
      ic:
        cat === 'magicos'
          ? ESC_I.test(k) || ARM_I.test(k)
            ? '🛡'
            : d.arma !== undefined
              ? '🗡'
              : '✨'
          : cat === 'pocoes' || cat === 'alquimia'
            ? '⚗'
            : cat === 'homebrew'
              ? '📜'
              : '🎒',
      pr,
      kg: +d.kg || 0,
      r: d.r || '',
      base
    });
  });
  return (LJ.lista = L);
}
function ljFiltra() {
  const q = semAc(LJ.q.toLowerCase().trim());
  return ljItens().filter(
    x =>
      (LJ.cat === 'tudo' || x.cat === LJ.cat || (LJ.cat === 'armad' && x.kind === 'i' && x.base === 'a')) &&
      (!LJ.rar || x.rar === LJ.rar) &&
      (!q || semAc((x.n + ' ' + x.r).toLowerCase()).includes(q))
  );
}
function ljMoedas(f) {
  const m = f.moedas || {};
  return { po: +m.po || 0, pp: +m.pp || 0, pc: +m.pc || 0 };
}
const ljTotPc = M => M.po * 100 + M.pp * 10 + M.pc;
function ljPaga(M, pc) {
  M = { ...M };
  let need = Math.round(pc),
    g = 0;
  while (need > 0 && g++ < 1e5) {
    let k = Math.min(M.po, Math.floor(need / 100));
    M.po -= k;
    need -= k * 100;
    k = Math.min(M.pp, Math.floor(need / 10));
    M.pp -= k;
    need -= k * 10;
    k = Math.min(M.pc, need);
    M.pc -= k;
    need -= k;
    if (need <= 0) break;
    if (M.pp > 0) {
      M.pp--;
      M.pc += 10;
    } else if (M.po > 0) {
      M.po--;
      M.pp += 10;
    } else return null;
  }
  return M;
}
function ljCestaTot() {
  return LJ.cesta.reduce((a, l) => a + (+l.pr || 0) * l.q, 0);
}
function ljCardHTML(x) {
  return (
    `<div class="lj-it" data-rar="${esc(x.rar || '')}"><div class="lj-ic" aria-hidden="true">${x.ic}</div>` +
    `<div><b>${esc(x.n)}</b>${x.r ? `<small>${esc(x.r)}</small>` : ''}<div class="lj-meta">${x.rar ? `<span class="lj-rar">${esc(x.rar)}</span>` : ''}${x.kg ? `<span>${String(x.kg).replace('.', ',')} kg</span>` : ''}${x.base ? `<span>+ ${x.base === 'a' ? 'armadura' : 'arma'} base</span>` : ''}</div>` +
    (`</div><div class="lj-pe"><b>${x.pr ? ljPo(x.pr) : '—'}</b><button class="btn sm pri" data-a="ljadd" data-v="${esc(x.id)}" aria-label="Pôr` +
      ` ${esc(x.n)} na cesta">+ Cesta</button>`) +
    `</div></div>`
  );
}
function ljGradeHTML() {
  const L = ljFiltra(),
    M = 180;
  return L.length
    ? L.slice(0, M).map(ljCardHTML).join('') +
        (L.length > M ? `<p class="lj-vazio" style="grid-column:1/-1">Mostrando ${M} de ${L.length}. Pesquise pelo nome para achar o resto.</p>` : '')
    : '<p class="lj-vazio" style="grid-column:1/-1">Nada encontrado com esse filtro.</p>';
}
function ljCestaHTML(f) {
  const M = ljMoedas(f),
    tot = ljCestaTot(),
    tem = ljTotPc(M),
    depois = LJ.pagar ? ljPaga(M, tot * 100) : M;
  return (
    `<h4><span>Cesta ${LJ.cesta.length ? `<span class="mute" style="font-size:13px">(${LJ.cesta.reduce((a, l) => a + l.q, 0)})</span>` : ''}</span>` +
    `<button class="btn sm ghost" data-a="ljver" aria-expanded="${!!LJ.ab}">${LJ.ab ? 'Esconder' : 'Ver itens'}</button>` +
    (`</h4><div class="lj-lista">${
      LJ.cesta.length
        ? LJ.cesta
            .map(
              (l, i) =>
                `<div class="lj-li"><div class="row" style="justify-content:space-between"><b style="font-size:14px">${esc(l.n)}</b>` +
                (`<button class="x" data-a="ljdel" data-v="${i}" aria-label="Tirar ${esc(l.n)} da cesta">✕</button></div>${
                  l.base === 'w'
                    ? `<select data-ljbase="${i}" aria-label="Arma base">${WP.map((x, j) => `<option value="${j}"${+l.b === j ? ' selected' : ''}>${x[0]} (${x[1]})</option>`).join('')}</select>`
                    : l.base === 'a'
                      ? `<select data-ljbase="${i}" aria-label="Armadura base">${armDoModo(F())
                          .filter(([q]) => q !== 'nenhuma')
                          .map(([q, v]) => `<option value="${q}"${l.b === q ? ' selected' : ''}>${v[0]} (CA ${v[1]})</option>`)
                          .join('')}</select>`
                      : ''
                }<div` +
                  ` class="row" style="justify-content:space-between">`) +
                `<span class="lj-q"><button data-a="ljq" data-v="${i}" data-k="-1" aria-label="Menos">−</button><span>${l.q}</span>` +
                (`<button data-a="ljq" data-v="${i}" data-k="1" aria-label="Mais">+</button></span><label class="row" style="gap:4px;font-size:12.5px"` +
                  ` title="Preço de cada um (pode mudar)">`) +
                (`<input type="number" min="0" step="0.01" inputmode="decimal" data-ljpr="${i}" value="${+l.pr || 0}" aria-label="Preço de ${esc(l.n)} em` +
                  ` ${ehSw(f) ? 'créditos' : 'PO'}"> ${ehSw(f) ? 'cr' : 'po'}</label>`) +
                `</div></div>`
            )
            .join('')
        : '<p class="lj-vazio">Toque em “+ Cesta” nos itens que quer levar. Dá para mudar o preço de cada um aqui.</p>'
    }</div>
` +
      ` <div class="lj-fim">`) +
    `<div class="seg" role="group" aria-label="Pagamento"><button data-a="ljpag" data-v="1" class="${LJ.pagar ? 'on' : ''}">💰 Descontar das moedas</button>` +
    `<button data-a="ljpag" data-v="0" class="${LJ.pagar ? '' : 'on'}">Pegar sem custo</button></div>
 <div class="lj-tot">` +
    (`<span>Total</span><b>${ljPo(tot)}</b></div>${LJ.pagar ? `<div class="mute" style="font-size:12.5px">${depois ? 'Sobra: ' + (ehSw(f) ? swCreditos(depois.po) : depois.po + ' po · ' + depois.pp + ' pp · ' + depois.pc + ' pc') : '<span style="color:var(--acc);font-weight:700">Faltam ' + ljPo((tot * 100 - tem) / 100) + '</span>'}</div>` : ''}
` +
      ` <button class="btn pri" data-a="ljok"${LJ.cesta.length && (!LJ.pagar || depois) ? '' : ' disabled'}>Levar para a ficha</button>`) +
    `</div>`
  );
}
function ljHTML(f) {
  const M = ljMoedas(f);
  return (
    `<div class="loja"><div class="lj-top"><div><h3>💰 Loja</h3><small class="mute">${esc(f.nome || 'Personagem')}</small>` +
    `</div><div class="lj-ouro" aria-label="Moedas">${(ehSw(f)
      ? [['po', '#7fd4ff', 'cr']]
      : [
          ['po', '#e0b23a'],
          ['pp', '#b9c0c9'],
          ['pc', '#c47a3d']
        ]
    )
      .map(([k, c, rot]) => `<span class="lj-moeda" style="--c:${c}"><i></i>${M[k]} ${rot || k}</span>`)
      .join('')}</div>` +
    `<button class="x" data-a="fechamodal" aria-label="Fechar a loja">✕</button></div>
 <div class="lj-filt">` +
    (`<input id="lj-q" type="search" placeholder="${ehSw(f) ? 'Pesquisar item (ex.: blaster, medpac, comunicador)' : 'Pesquisar item (ex.: espada, corda, poção, anel)'}"` +
      ` value="${esc(LJ.q)}" autocomplete="off" aria-label="Pesquisar na loja">`) +
    (`<div class="lj-cats chips" role="group" aria-label="Categorias">${LJ_CATS.filter(
      ([k]) => k === 'tudo' || (k !== 'homebrew' && !ehSw(f)) || ljItens().some(x => x.cat === k)
    )
      .map(([k, n]) => `<button class="chip${LJ.cat === k ? ' on' : ''}" data-a="ljcat" data-v="${k}" aria-pressed="${LJ.cat === k}">${n}</button>`)
      .join(
        ''
      )}</div>${LJ.cat === 'magicos' || LJ.cat === 'pocoes' ? `<div class="lj-cats chips" role="group" aria-label="Raridade"><button class="chip${!LJ.rar ? ' on' : ''}" data-a="ljrar" data-v="">Todas</button>${LJ_RARS.map(r => `<button class="chip${LJ.rar === r ? ' on' : ''}" data-a="ljrar" data-v="${r}">${r}</button>`).join('')}</div>` : ''}</div>
` +
      ` <div class="lj-corpo">`) +
    `<div class="lj-grade" id="lj-grade">${ljGradeHTML()}</div><aside class="lj-cesta${LJ.ab ? ' ab' : ''}" id="lj-cesta" aria-label="Cesta">${ljCestaHTML(f)}</aside>` +
    `</div></div>`
  );
}
function ljRender() {
  const f = F();
  if (!f) return;
  modal(ljHTML(f));
}
function ljCestaRender() {
  const f = F(),
    el = $('#lj-cesta');
  if (f && el) el.innerHTML = ljCestaHTML(f);
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'lj-q') {
    LJ.q = t.value;
    const g = $('#lj-grade');
    if (g) g.innerHTML = ljGradeHTML();
    return;
  }
  if (t.dataset && t.dataset.ljpr != null) {
    const l = LJ.cesta[+t.dataset.ljpr];
    if (l) {
      l.pr = Math.max(0, +t.value || 0);
      const f = F(),
        el = $('#lj-cesta');
      if (f && el) {
        const fim = el.querySelector('.lj-fim');
        const tmp = document.createElement('div');
        tmp.innerHTML = ljCestaHTML(f);
        fim.replaceWith(tmp.querySelector('.lj-fim'));
      }
    }
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.ljbase != null) {
    const l = LJ.cesta[+t.dataset.ljbase];
    if (!l) return;
    l.b = l.base === 'w' ? +t.value : t.value;
    const x = ljItens().find(y => y.id === l.id);
    if (x) l.pr = x.pr + (l.base === 'w' ? LJ_WP[WP[l.b][0]] || 0 : LJ_AR[l.b] || 0);
    ljCestaRender();
  }
});
function ljLeva(f, l) {
  const x = ljItens().find(y => y.id === l.id);
  if (!x) return;
  for (let n = 0; n < l.q; n++) {
    if (ehSw(f) && swLojaLeva(f, x)) continue;
    if (x.kind === 'w') {
      const w = WP[x.k];
      f.armas.push({
        base: w[0],
        props: wpProps(w[0]),
        nome: w[0],
        dado: wpDado(w, f.sis),
        tipo: w[2],
        flag: w[3],
        prof: true,
        bonus: 0,
        attr: 'auto',
        kg: WPKG[w[0]] || 0,
        ativa: true
      });
      continue;
    }
    if (x.kind === 'a') {
      migDef(f);
      const id = uid();
      f.defesa.push({ id, t: 'armadura', k: x.k, n: ARM[x.k][0], bonus: 0, kg: ARMKG[x.k] || 0 });
      if (!f.defArm) f.defArm = id;
      syncDef(f);
      continue;
    }
    if (x.kind === 'e') {
      migDef(f);
      const id = uid();
      f.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
      if (!f.defEsc) f.defEsc = id;
      syncDef(f);
      continue;
    }
    const k = x.k,
      d = TL.I[k];
    if (!d) continue;
    if (ESC_I.test(k)) {
      migDef(f);
      const id = uid();
      f.defesa.push({ id, t: 'escudo', n: d.n, base: 2, bonus: +d.fx.ca || 0, kg: 3, sintReq: !!d.sint, sint: false });
      if (!f.defEsc) f.defEsc = id;
      syncDef(f);
      continue;
    }
    if (ARM_I.test(k)) {
      migDef(f);
      const q = l.b || 'malha',
        id = uid(),
        N = +d.fx.ca || 0;
      f.defesa.push({ id, t: 'armadura', k: q, n: ARM[q][0] + ' +' + N, bonus: N, kg: ARMKG[q] || 0, sintReq: !!d.sint, sint: false });
      if (!f.defArm) f.defArm = id;
      syncDef(f);
      continue;
    }
    if (d.arma !== undefined) {
      const w = WP[l.b ?? 17] || WP[0],
        nm = d.arma ? `${w[0]} +${d.arma}` : `${d.n} (${w[0]})`;
      if (d.dano || d.cargas || d.cd) {
        addItem(f, k);
        f.itens[f.itens.length - 1].n = nm;
      }
      f.armas.push({
        base: w[0],
        props: wpProps(w[0]),
        nome: nm,
        dado: w[1],
        tipo: w[2],
        flag: w[3],
        prof: true,
        bonus: +d.arma || 0,
        bdano: +d.arma || 0,
        attr: 'auto',
        kg: WPKG[w[0]] || 0,
        ativa: true,
        fx: d.fx || null,
        sintReq: !!d.sint,
        sint: false,
        obs: d.arma ? '' : String(d.r || '')
      });
      continue;
    }
    addItem(f, k);
  }
}
function addItem(f, k) {
  const d = TL.I[k];
  if (!d) return;
  const ex = !d.fx && !d.pw && !d.cargas && d.arma === undefined && !d.sint && f.itens.find(x => x.k === k);
  if (ex) {
    ex.q = (+ex.q || (ex.unp ? 0 : 1)) + (+ex.unp || 1);
    return;
  }
  f.itens.push({
    k,
    n: d.n,
    q: 1,
    kg: d.kg || 0,
    eq: !!(d.fx || d.pw),
    sint: false,
    max: d.cargas || 0,
    cg: d.cargas || 0,
    ...(d.pw ? { pw: pwCopia(d.pw) } : {})
  });
}
