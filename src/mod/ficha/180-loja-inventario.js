const CATEGORIAS_DA_LOJA = [
  ['tudo', 'Tudo'],
  ['armas', '⚔ Armas'],
  ['armad', '🛡 Armaduras e escudos'],
  ['equip', '🎒 Equipamento'],
  ['montarias', '👣 Montarias e veículos'],
  ['pocoes', '⚗ Poções'],
  ['magicos', '✨ Itens mágicos'],
  ['alquimia', '⚗ Alquimia'],
  ['homebrew', '📜 Homebrew']
];
const RARIDADES_DA_LOJA = ['comum', 'incomum', 'raro', 'muito raro', 'lendário'];
function lojaHTML(ficha) {
  const M = moedasDaFicha(ficha);
  return (
    `<div class="loja"><div class="lj-top"><div><h3>💰 Loja</h3><small class="mute">${esc(ficha.nome || 'Personagem')}</small>` +
    `</div><div class="lj-ouro" aria-label="Moedas">${(ehSw(ficha)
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
    (`<input id="lj-q" type="search" placeholder="` +
      (ehSw(ficha) ? 'Pesquisar item (ex.: blaster, medpac, comunicador)' : 'Pesquisar item, em português ou inglês (ex.: espada, rope, poção, net)') +
      `"` +
      ` value="${esc(LOJA.q)}" autocomplete="off" aria-label="Pesquisar na loja">`) +
    (`<div class="lj-cats chips" role="group" aria-label="Categorias">` +
      CATEGORIAS_DA_LOJA.filter(([k]) => k === 'tudo' || (k !== 'homebrew' && !ehSw(ficha)) || itensDaLoja().some(x => x.cat === k))
        .map(([k, n]) => `<button class="chip${LOJA.cat === k ? ' on' : ''}" data-a="ljcat" data-v="${k}" aria-pressed="${LOJA.cat === k}">${n}</button>`)
        .join('') +
      `</div>` +
      (LOJA.cat === 'magicos' || LOJA.cat === 'pocoes'
        ? `<div class="lj-cats chips" role="group" aria-label="Raridade"><button class="chip${!LOJA.rar ? ' on' : ''}" data-a="ljrar" data-v="">Todas</button>` +
          RARIDADES_DA_LOJA.map(r => `<button class="chip${LOJA.rar === r ? ' on' : ''}" data-a="ljrar" data-v="${r}">${r}</button>`).join('') +
          `</div>`
        : '') +
      `</div>
` +
      ` <div class="lj-corpo">`) +
    (`<div class="lj-grade" id="lj-grade">${gradeDaLojaHTML()}</div><aside class="lj-cesta${LOJA.ab ? ' ab' : ''}" id="lj-cesta" aria-label="Cesta">` +
      `${cestaHTML(ficha)}</aside>`) +
    `</div></div>`
  );
}
function desenhaLoja() {
  const f = fichaAberta();
  if (!f) return;
  abreJanela(lojaHTML(f));
}
function levarDaLoja(ficha, l) {
  const x = itensDaLoja().find(y => y.id === l.id);
  if (!x) return;
  for (let n = 0; n < l.q; n++) {
    if (ehSw(ficha) && swLojaLeva(ficha, x)) continue;
    if (x.kind === 'w') {
      const w = ARMAS_DND[x.k];
      ficha.armas.push({
        base: w[0],
        props: propriedadesDaArma(w[0]),
        nome: w[0],
        dado: danoBaseDaArma(w, ficha.sis),
        tipo: w[2],
        flag: w[3],
        prof: true,
        bonus: 0,
        attr: 'auto',
        kg: PESO_DA_ARMA[w[0]] || 0,
        ativa: true
      });
      continue;
    }
    if (x.kind === 'a') {
      atualizaDefesas(ficha);
      const id = uid();
      ficha.defesa.push({ id, t: 'armadura', k: x.k, n: ARMADURAS[x.k][0], bonus: 0, kg: PESO_DA_ARMADURA[x.k] || 0 });
      if (!ficha.defArm) ficha.defArm = id;
      sincronizaDefesa(ficha);
      continue;
    }
    if (x.kind === 'e') {
      atualizaDefesas(ficha);
      const id = uid();
      ficha.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
      if (!ficha.defEsc) ficha.defEsc = id;
      sincronizaDefesa(ficha);
      continue;
    }
    const k = x.k,
      d = TALENTOS_E_ITENS.I[k];
    if (!d) continue;
    if (EH_ESCUDO_ANTIGO.test(k)) {
      atualizaDefesas(ficha);
      const id = uid();
      ficha.defesa.push({ id, t: 'escudo', n: d.n, base: 2, bonus: +d.fx.ca || 0, kg: 3, sintReq: !!d.sint, sint: false });
      if (!ficha.defEsc) ficha.defEsc = id;
      sincronizaDefesa(ficha);
      continue;
    }
    if (EH_ARMADURA_ANTIGA.test(k)) {
      atualizaDefesas(ficha);
      const q = l.b || 'malha',
        id = uid(),
        N = +d.fx.ca || 0;
      ficha.defesa.push({ id, t: 'armadura', k: q, n: ARMADURAS[q][0] + ' +' + N, bonus: N, kg: PESO_DA_ARMADURA[q] || 0, sintReq: !!d.sint, sint: false });
      if (!ficha.defArm) ficha.defArm = id;
      sincronizaDefesa(ficha);
      continue;
    }
    if (d.arma !== undefined) {
      const w = ARMAS_DND[l.b ?? 17] || ARMAS_DND[0],
        nome = d.arma ? `${w[0]} +${d.arma}` : `${d.n} (${w[0]})`;
      if (d.dano || d.cargas || d.cd) {
        adicionaItem(ficha, k);
        ficha.itens[ficha.itens.length - 1].n = nome;
      }
      ficha.armas.push({
        base: w[0],
        props: propriedadesDaArma(w[0]),
        nome: nome,
        dado: w[1],
        tipo: w[2],
        flag: w[3],
        prof: true,
        bonus: +d.arma || 0,
        bdano: +d.arma || 0,
        attr: 'auto',
        kg: PESO_DA_ARMA[w[0]] || 0,
        ativa: true,
        fx: d.fx || null,
        sintReq: !!d.sint,
        sint: false,
        obs: d.arma ? '' : String(d.r || '')
      });
      continue;
    }
    adicionaItem(ficha, k);
  }
}
