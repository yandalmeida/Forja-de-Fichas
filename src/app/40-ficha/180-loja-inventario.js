/* ================= LOJA DO INVENTÁRIO =================
   Catálogo de compra (armas, armaduras, equipamento, poções, itens mágicos, alquimia). Preços sugeridos em PO e editáveis na cesta.
   Ao levar: desconta das moedas (com troco entre PO/PP/PC) ou entra sem custo. */
const PRECO_ARMAS = {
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
  Pistola: 250,
  Rede: 1
};
const PRECO_ARMADURAS = {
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
const PRECO_EQUIPAMENTO = {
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
const PRECO_POR_RARIDADE = { comum: 100, incomum: 400, raro: 4000, 'muito raro': 40000, lendário: 200000, artefato: 0 };
let LOJA = { cat: 'tudo', q: '', rar: '', cesta: [], pagar: true };
const precoTexto = v => {
  if (typeof fichaAberta === 'function' && fichaAberta() && ehSw(fichaAberta())) return swCreditos(v);
  v = Math.round(v * 100) / 100;
  return (
    (v >= 1 || v === 0 ? String(v).replace('.', ',') : Math.round(v * 100) % 10 ? Math.round(v * 100) + ' pc' : Math.round(v * 10) + ' pp').replace(
      /(\d)(?=(\d{3})+(?!\d))/g,
      '$1.'
    ) + (v >= 1 || v === 0 ? ' po' : '')
  );
};
function categoriaNaLoja(d, k) {
  if (d.cat === 'Equipamento' && ['montaria', 'arreio', 'veiculo'].includes(d.grupo)) return 'montarias';
  if (d.cat === 'Equipamento') return /^p_/.test(k) ? 'pocoes' : 'equip';
  if (d.cat === 'Poção' || (d.cat === 'Mágico' && d.uso)) return 'pocoes';
  if (d.cat === 'Mágico' && /^m_(p|oleo|filtro)_/.test(k)) return 'pocoes';
  if (d.cat === 'Mágico') return 'magicos';
  if (d.cat === 'Alquímico') return 'alquimia';
  return 'homebrew';
}
function poeItensNaLoja(lista) {
  Object.entries(TALENTOS_E_ITENS.I).forEach(([chave, doCatalogo]) => {
    if (!doCatalogo || !doCatalogo.n || ehPacoteSw(doCatalogo.pk)) return; // itens do SW5e só na loja das fichas de SW5e
    if (doCatalogo.oculto) return; // cópia antiga de um item que o catálogo dos livros também tem (10-nucleo/020): a loja mostra uma só
    const cat = categoriaNaLoja(doCatalogo, chave),
      nb = EH_ARMADURA_ANTIGA.test(chave) || EH_ESCUDO_ANTIGO.test(chave) ? +String(chave).slice(-1) : +doCatalogo.arma || 0,
      rar =
        cat === 'magicos' || (cat === 'pocoes' && doCatalogo.cat === 'Mágico')
          ? nb && !doCatalogo.rar
            ? (EH_ARMADURA_ANTIGA.test(chave) ? ['raro', 'muito raro', 'lendário'] : ['incomum', 'raro', 'muito raro'])[nb - 1]
            : doCatalogo.rar || 'incomum'
          : '',
      meia = doCatalogo.uso || (doCatalogo.cargas && !doCatalogo.fx);
    let pr = PRECO_EQUIPAMENTO[chave];
    if (pr == null && doCatalogo.preco != null) pr = +doCatalogo.preco; // itens do SRD (catálogo equipamento.js) trazem o preço
    if (pr == null)
      pr = rar
        ? Math.round((PRECO_POR_RARIDADE[rar] ?? 400) * (meia ? 0.5 : 1)) + precoDaBaseDoItem(chave, doCatalogo)
        : cat === 'alquimia'
          ? 25
          : cat === 'homebrew'
            ? 0
            : 1;
    const opcoes = armadurasDeBase(doCatalogo);
    const base = EH_ARMADURA_ANTIGA.test(chave) || opcoes ? 'a' : doCatalogo.arma !== undefined && !doCatalogo.fixa ? 'w' : '';
    lista.push({
      id: 'i' + chave,
      kind: 'i',
      k: chave,
      n: doCatalogo.n,
      cat,
      rar,
      ic:
        cat === 'magicos'
          ? EH_ESCUDO_ANTIGO.test(chave) || EH_ARMADURA_ANTIGA.test(chave)
            ? '🛡'
            : doCatalogo.arma !== undefined
              ? '🗡'
              : '✨'
          : cat === 'pocoes' || cat === 'alquimia'
            ? '⚗'
            : cat === 'homebrew'
              ? '📜'
              : '🎒',
      pr,
      kg: +doCatalogo.kg || 0,
      r: doCatalogo.r || '',
      en: nomeEmIngles('item', chave),
      base,
      ...(opcoes ? { opcoes } : {})
    });
  });
}
/* item mágico feito de um item comum custa a raridade mais o item comum (Armadura de Adamante de placas = 400 + 1.500).
   Aqui entra a base fixa: armadura (doCatalogo.arm em texto), arma (fixa.base) ou escudo. A base que o jogador escolhe na cesta
   (Arma +1, Armadura +1, armaduras com arm em lista) é somada lá, quando ele escolhe */
const PRECO_DO_ESCUDO = 10;
function precoDaBaseDoItem(chave, doCatalogo) {
  if (typeof doCatalogo.arm === 'string') return PRECO_ARMADURAS[doCatalogo.arm] || 0;
  if (doCatalogo.fixa && doCatalogo.fixa.base) return PRECO_ARMAS[doCatalogo.fixa.base] || 0;
  if (doCatalogo.escudo !== undefined || EH_ESCUDO_ANTIGO.test(chave)) return PRECO_DO_ESCUDO;
  return 0;
}
/* as armaduras que podem ser a base, para a cesta oferecer só essas (doCatalogo.arm em lista) */
const armadurasDeBase = doCatalogo => (Array.isArray(doCatalogo.arm) ? doCatalogo.arm : null);
function poeArmadurasNaLoja(lista) {
  armaduraDoModo(fichaAberta())
    .filter(([k]) => k !== 'nenhuma')
    .forEach(([k, armadura]) =>
      lista.push({
        id: 'a' + k,
        kind: 'a',
        k,
        n: armadura[0],
        cat: 'armad',
        ic: '🛡',
        pr: PRECO_ARMADURAS[k] ?? 10,
        en: nomeEmIngles('armadura', k),
        kg: PESO_DA_ARMADURA[k] || 0,
        r:
          'CA ' +
          armadura[1] +
          (armadura[2] === 'l' ? ' + DES' : armadura[2] === 'm' ? ' + DES (máx. 2)' : '') +
          ' · armadura ' +
          ({ l: 'leve', m: 'média', p: 'pesada' }[armadura[2]] || '')
      })
    );
}
function poeArmasNaLoja(lista) {
  ARMAS_DND.forEach((arma, i) =>
    lista.push({
      id: 'w' + i,
      kind: 'w',
      k: i,
      n: arma[0],
      cat: 'armas',
      ic: '⚔',
      pr: PRECO_ARMAS[arma[0]] ?? 1,
      en: nomeEmIngles('arma', arma[0]),
      kg: PESO_DA_ARMA[arma[0]] || 0,
      r:
        arma[1] +
        ' ' +
        arma[2] +
        (propriedadesDaArma(arma[0]).length
          ? ' · ' +
            propriedadesDaArma(arma[0])
              .map(p => (PROPRIEDADES_DA_ARMA.find(q => q[0] === p) || [p, p])[1])
              .join(', ')
          : '')
    })
  );
}
function itensDaLoja() {
  if (fichaAberta() && ehSw(fichaAberta())) return swLojaItens(); /* SW5e: equipamento do SW5e em créditos */
  if (LOJA.lista) return LOJA.lista;
  const lista = [];
  poeArmasNaLoja(lista);
  poeArmadurasNaLoja(lista);
  lista.push({ id: 'e', kind: 'e', n: 'Escudo', cat: 'armad', ic: '🛡', pr: 10, kg: 3, r: '+2 na CA', en: nomeEmIngles('armadura', 'escudo') });
  poeItensNaLoja(lista);
  return (LOJA.lista = lista);
}
/* nome em inglês (SRD) para a busca da loja, como nas magias: catálogo equipamento.js */
function nomeEmIngles(tipo, chave) {
  const E = window.EQUIP_SRD;
  if (!E) return '';
  if (tipo === 'arma') return E.armas[chave] || '';
  if (tipo === 'armadura') return E.armaduras[chave] || '';
  return E.en[chave] || '';
}
function itensFiltradosDaLoja() {
  const busca = tiraAcentos(LOJA.q.toLowerCase().trim());
  return itensDaLoja().filter(
    x =>
      (LOJA.cat === 'tudo' || x.cat === LOJA.cat || (LOJA.cat === 'armad' && x.kind === 'i' && x.base === 'a')) &&
      (!LOJA.rar || x.rar === LOJA.rar) &&
      (!busca || tiraAcentos((x.n + ' ' + x.r + ' ' + (x.en || '')).toLowerCase()).includes(busca))
  );
}
function moedasDaFicha(f) {
  const m = f.moedas || {};
  return { po: +m.po || 0, pp: +m.pp || 0, pc: +m.pc || 0 };
}
const totalEmCobre = M => M.po * 100 + M.pp * 10 + M.pc;
function pagarComMoedas(moedas, pc) {
  moedas = { ...moedas };
  let need = Math.round(pc),
    g = 0;
  while (need > 0 && g++ < 1e5) {
    let k = Math.min(moedas.po, Math.floor(need / 100));
    moedas.po -= k;
    need -= k * 100;
    k = Math.min(moedas.pp, Math.floor(need / 10));
    moedas.pp -= k;
    need -= k * 10;
    k = Math.min(moedas.pc, need);
    moedas.pc -= k;
    need -= k;
    if (need <= 0) break;
    if (moedas.pp > 0) {
      moedas.pp--;
      moedas.pc += 10;
    } else if (moedas.po > 0) {
      moedas.po--;
      moedas.pp += 10;
    } else return null;
  }
  return moedas;
}
function totalDaCesta() {
  return LOJA.cesta.reduce((a, l) => a + (+l.pr || 0) * l.q, 0);
}
function cartaoDaLojaHTML(x) {
  return (
    `<div class="lj-it" data-rar="${esc(x.rar || '')}"><div class="lj-ic" aria-hidden="true">${x.ic}</div>` +
    `<div><b>${esc(x.n)}</b>` +
    nomeEmInglesNoInventario(x.en, x.n) + // mesmo jeito das magias e do inventário: embaixo do nome
    `${x.r ? `<small>${esc(x.r)}</small>` : ''}` +
    `<div class="lj-meta">${x.rar ? `<span class="lj-rar">${esc(x.rar)}</span>` : ''}` +
    (x.kg ? `<span>${String(x.kg).replace('.', ',')} kg</span>` : '') +
    (x.base ? `<span>+ ${x.base === 'a' ? 'armadura' : 'arma'} base</span>` : '') +
    `</div><button class="lj-ler" data-a="ljler" data-v="${esc(x.id)}" aria-expanded="false" aria-label="Ler tudo sobre ${esc(x.n)}">Ler tudo</button>` +
    `</div><div class="lj-pe"><b>${x.pr ? precoTexto(x.pr) : '—'}</b>` +
    `<button class="btn sm" data-a="ljadd" data-v="${esc(x.id)}" aria-label="Pôr ${esc(x.n)} na cesta">+ Cesta</button>` +
    `</div></div>`
  );
}
function gradeDaLojaHTML() {
  const L = itensFiltradosDaLoja(),
    M = 180;
  return L.length
    ? L.slice(0, M).map(cartaoDaLojaHTML).join('') +
        (L.length > M ? `<p class="lj-vazio" style="grid-column:1/-1">Mostrando ${M} de ${L.length}. Pesquise pelo nome para achar o resto.</p>` : '')
    : '<p class="lj-vazio" style="grid-column:1/-1">Nada encontrado com esse filtro.</p>';
}
function cestaHTML(ficha) {
  const M = moedasDaFicha(ficha),
    tot = totalDaCesta(),
    tem = totalEmCobre(M),
    depois = LOJA.pagar ? pagarComMoedas(M, tot * 100) : M;
  return (
    `<h4><span>Cesta ` +
    (LOJA.cesta.length ? `<span class="mute" style="font-size:13px">(${LOJA.cesta.reduce((a, l) => a + l.q, 0)})</span>` : '') +
    `</span>` +
    `<button class="btn sm ghost" data-a="ljver"` +
    ` aria-expanded="${!!LOJA.ab}">${LOJA.ab ? 'Esconder' : 'Ver itens'}</button></h4><div class="lj-lista">` +
    (LOJA.cesta.length
      ? LOJA.cesta
          .map(
            (linha, i) =>
              `<div class="lj-li"><div class="row" style="justify-content:space-between"><b style="font-size:14px">${esc(linha.n)}</b>` +
              `<button class="x" data-a="ljdel" data-v="${i}" aria-label="Tirar ${esc(linha.n)} da cesta">✕</button></div>` +
              (linha.base === 'w'
                ? `<select data-ljbase="${i}" aria-label="Arma base">` +
                  ARMAS_DND.map((x, j) => `<option value="${j}"${+linha.b === j ? ' selected' : ''}>${x[0]} (${x[1]})</option>`).join('') +
                  `</select>`
                : linha.base === 'a'
                  ? `<select data-ljbase="${i}" aria-label="Armadura base">` +
                    armaduraDoModo(fichaAberta())
                      .filter(([q]) => q !== 'nenhuma' && (!linha.opcoes || linha.opcoes.includes(q)))
                      .map(([q, v]) => `<option value="${q}"${linha.b === q ? ' selected' : ''}>${v[0]} (CA ${v[1]})</option>`)
                      .join('') +
                    `</select>`
                  : '') +
              `<div class="row" style="justify-content:space-between"><span class="lj-q">` +
              `<button data-a="ljq" data-v="${i}" data-k="-1" aria-label="Menos">−</button><span>${linha.q}</span>` +
              `<button data-a="ljq" data-v="${i}" data-k="1" aria-label="Mais">+</button></span>` +
              `<label class="row" style="gap:4px;font-size:12.5px" title="Preço de cada um (pode mudar)">` +
              `<input type="number" min="0" step="0.01" inputmode="decimal" data-ljpr="${i}" value="${+linha.pr || 0}"` +
              ` aria-label="Preço de ${esc(linha.n)} em ${ehSw(ficha) ? 'créditos' : 'PO'}"> ${ehSw(ficha) ? 'cr' : 'po'}</label></div>` +
              `</div>`
          )
          .join('')
      : '<p class="lj-vazio">Toque em “+ Cesta” nos itens que quer levar. Dá para mudar o preço de cada um aqui.</p>') +
    `</div>\n <div class="lj-fim"><div class="seg" role="group" aria-label="Pagamento">` +
    `<button data-a="ljpag" data-v="1"` +
    ` class="${LOJA.pagar ? 'on' : ''}">💰 Descontar d${ehSw(ficha) ? 'os créditos' : 'as moedas'}</button>` +
    `<button data-a="ljpag" data-v="0" class="${LOJA.pagar ? '' : 'on'}">Pegar sem custo</button></div>\n ` +
    `<div class="lj-tot"><span>Total</span><b>${precoTexto(tot)}</b></div>` +
    (LOJA.pagar
      ? `<div class="mute${depois ? '' : ' lj-falta'}" style="font-size:12.5px">` +
        (depois
          ? 'Sobra: ' + (ehSw(ficha) ? swCreditos(depois.po) : depois.po + ' po · ' + depois.pp + ' pp · ' + depois.pc + ' pc')
          : `<span style="color:var(--acc);font-weight:700">Faltam ${precoTexto((tot * 100 - tem) / 100)}</span>`) +
        `</div>`
      : '') +
    `\n <button class="btn pri" data-a="ljok"` +
    (LOJA.cesta.length && (!LOJA.pagar || depois) ? '' : ' disabled') +
    `>Levar para a ficha</button></div>`
  );
}
function desenhaCesta() {
  const f = fichaAberta(),
    el = $('#lj-cesta');
  if (f && el) el.innerHTML = cestaHTML(f);
}
document.addEventListener('input', e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.id === 'lj-q') {
    LOJA.q = alvoDoClique.value;
    const g = $('#lj-grade');
    if (g) g.innerHTML = gradeDaLojaHTML();
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.ljpr != null) {
    const l = LOJA.cesta[+alvoDoClique.dataset.ljpr];
    if (l) {
      l.pr = Math.max(0, +alvoDoClique.value || 0);
      const ficha = fichaAberta(),
        el = $('#lj-cesta');
      if (ficha && el) {
        const fim = el.querySelector('.lj-fim');
        const tmp = document.createElement('div');
        tmp.innerHTML = cestaHTML(ficha);
        fim.replaceWith(tmp.querySelector('.lj-fim'));
      }
    }
  }
});
document.addEventListener('change', e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.dataset && alvoDoClique.dataset.ljbase != null) {
    const l = LOJA.cesta[+alvoDoClique.dataset.ljbase];
    if (!l) return;
    l.b = l.base === 'w' ? +alvoDoClique.value : alvoDoClique.value;
    const x = itensDaLoja().find(y => y.id === l.id);
    if (x) l.pr = x.pr + (l.base === 'w' ? PRECO_ARMAS[ARMAS_DND[l.b][0]] || 0 : PRECO_ARMADURAS[l.b] || 0);
    desenhaCesta();
  }
});
function adicionaItem(ficha, valor) {
  const doCatalogo = TALENTOS_E_ITENS.I[valor];
  if (!doCatalogo) return;
  const ex =
    !doCatalogo.fx && !doCatalogo.pw && !doCatalogo.cargas && doCatalogo.arma === undefined && !doCatalogo.sint && ficha.itens.find(x => x.k === valor);
  if (ex) {
    ex.q = (+ex.q || (ex.unp ? 0 : 1)) + (+ex.unp || 1);
    return;
  }
  ficha.itens.push({
    k: valor,
    n: doCatalogo.n,
    q: 1,
    kg: doCatalogo.kg || 0,
    eq: !!(doCatalogo.fx || doCatalogo.pw),
    sint: false,
    max: doCatalogo.cargas || 0,
    cg: doCatalogo.cargas || 0,
    ...(doCatalogo.pw ? { pw: copiaPoderes(doCatalogo.pw) } : {})
  });
}
