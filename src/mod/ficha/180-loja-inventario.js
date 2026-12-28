const CATEGORIAS_DA_LOJA = [
  ['tudo', 'Tudo'],
  ['armas', '⚔ Armas'],
  ['armad', '🛡 Armaduras e escudos'],
  ['equip', '🎒 Equipamento'],
  ['montarias', '👣 Montarias e veículos'],
  ['pocoes', '⚗ Poções'],
  ['magicos', '✨ Itens mágicos'],
  ['alquimia', '⚗ Alquimia'],
  ['aprim', '✨ Aprimorados'],
  ['modif', '⚙ Modificações'],
  ['homebrew', '📜 Homebrew']
];
const RARIDADES_DA_LOJA = ['comum', 'incomum', 'raro', 'muito raro', 'lendário'];
function lojaHTML(ficha) {
  const moedas = moedasDaFicha(ficha);
  return (
    `<div class="loja"><div class="lj-top">` +
    `<div><h3>💰 Loja</h3><small class="mute">${esc(ficha.nome || 'Personagem')}</small></div>` +
    `<div class="lj-ouro" aria-label="Moedas">` +
    (ehSw(ficha)
      ? [['po', '#7fd4ff', 'cr']]
      : [
          ['po', '#e0b23a'],
          ['pp', '#b9c0c9'],
          ['pc', '#c47a3d']
        ]
    )
      .map(([k, c, rot]) => `<span class="lj-moeda" style="--c:${c}"><i></i>${moedas[k]} ${rot || k}</span>`)
      .join('') +
    `</div><button class="x" data-a="fechamodal" aria-label="Fechar a loja">✕</button></div>\n <div class="lj-filt">` +
    `<input id="lj-q" type="search" placeholder="` +
    (ehSw(ficha) ? 'Pesquisar item (ex.: blaster, medpac, comunicador)' : 'Pesquisar item, em português ou inglês (ex.: espada, rope, poção, net)') +
    `" value="${esc(LOJA.q)}" autocomplete="off" aria-label="Pesquisar na loja">` +
    `<div class="lj-cats chips" role="group" aria-label="Categorias">` +
    CATEGORIAS_DA_LOJA.filter(
      ([k]) => k === 'tudo' || (k !== 'homebrew' && k !== 'aprim' && k !== 'modif' && !ehSw(ficha)) || itensDaLoja().some(x => x.cat === k)
    )
      .map(([k, n]) => `<button class="chip${LOJA.cat === k ? ' on' : ''}" data-a="ljcat" data-v="${k}" aria-pressed="${LOJA.cat === k}">${n}</button>`)
      .join('') +
    `</div>` +
    (LOJA.cat === 'magicos' || LOJA.cat === 'pocoes' || LOJA.cat === 'aprim' || LOJA.cat === 'modif'
      ? `<div class="lj-cats chips" role="group" aria-label="Raridade">` +
        `<button class="chip${!LOJA.rar ? ' on' : ''}" data-a="ljrar" data-v="">Todas</button>` +
        (LOJA.cat === 'aprim' || LOJA.cat === 'modif' ? SW_RARIDADES : RARIDADES_DA_LOJA)
          .map(r => `<button class="chip${LOJA.rar === r ? ' on' : ''}" data-a="ljrar" data-v="${r}">${r}</button>`)
          .join('') +
        `</div>`
      : '') +
    `</div>\n <div class="lj-corpo"><div class="lj-grade" id="lj-grade">${gradeDaLojaHTML()}</div>` +
    `<aside class="lj-cesta${LOJA.ab ? ' ab' : ''}" id="lj-cesta" aria-label="Cesta">${cestaHTML(ficha)}</aside></div>` +
    `</div>`
  );
}
/* ---- "Ler tudo": o cartão ocupa a linha inteira, mostra a descrição sem cortes e o que o site faz sozinho com o item ---- */
const linhaDoItem = (nome, texto) => (texto ? `<li><b>${esc(nome)}:</b> ${esc(texto)}</li>` : '');
function textoDoPoder(poder) {
  const usos = +poder.max ? poder.max + (poder.max > 1 ? ' usos, ' : ' uso, ') + TEXTO_DA_RECARGA[poder.rest || 'longo'] : '';
  const sobra = poder.txt && poder.txt !== poderEfeitoTexto(poder) ? poder.txt : '';
  return [poderAcaoTexto(poder), poderEfeitoTexto(poder), sobra, usos].filter(Boolean).join(' · ');
}
function detalhesDaArma(arma) {
  const alcance = ALCANCE_D[arma[0]];
  return (
    linhaDoItem('Alcance', alcance ? alcance.map(metros => String(metros).replace('.', ',')).join('/') + ' m' : '') +
    propriedadesComNome(arma)
      .map(([chave, nome]) => linhaDoItem(nome, TEXTO_DA_PROPRIEDADE[chave]))
      .join('')
  );
}
function detalhesDaArmadura(chave) {
  return (
    linhaDoItem('Força mínima', String(ARMADURA_FOR[chave] || '')) +
    linhaDoItem('Furtividade', ARMADURAS_BARULHENTAS.includes(chave) ? 'com desvantagem' : 'normal')
  );
}
function detalhesDoItem(chave) {
  const item = TALENTOS_E_ITENS.I[chave] || {};
  const bonusDaArma = +item.arma ? comSinal(+item.arma) + ' no ataque e no dano' : '';
  return (
    linhaDoItem('Sintonia', item.sint ? 'exige' : '') +
    linhaDoItem('Cargas', String(item.cargas || '')) +
    linhaDoItem('Arma', [(item.fixa || {}).base, bonusDaArma].filter(Boolean).join(', ')) +
    linhaDoItem('Bônus automáticos', textoDosEfeitos(item.fx)) +
    (item.pw || []).map(poder => linhaDoItem(poder.n || item.n, textoDoPoder(poder))).join('')
  );
}
function detalhesDaLojaHTML({ kind, k }) {
  const linhas = kind === 'w' ? detalhesDaArma(ARMAS_DND[k]) : kind === 'a' ? detalhesDaArmadura(k) : kind === 'i' ? detalhesDoItem(k) : '';
  return linhas ? `<ul class="lj-tudo">${linhas}</ul>` : '';
}
function desenhaLoja() {
  const f = fichaAberta();
  if (!f) return;
  abreJanela(lojaHTML(f));
}
/* armadura ou escudo na lista de defesas; se não houver um vestido, veste este */
function ganhaDefesa(ficha, peca) {
  atualizaDefesas(ficha);
  const id = uid();
  const vestido = peca.t === 'escudo' ? 'defEsc' : 'defArm';
  ficha.defesa.push({ id, ...peca });
  if (!ficha[vestido]) ficha[vestido] = id;
  sincronizaDefesa(ficha);
}
function ganhaArma(ficha, arma, dados) {
  ficha.armas.push({
    base: arma[0],
    props: propriedadesDaArma(arma[0]),
    nome: arma[0],
    tipo: arma[2],
    flag: arma[3],
    prof: true,
    bonus: 0,
    attr: 'auto',
    kg: PESO_DA_ARMA[arma[0]] || 0,
    ativa: true,
    ...dados
  });
}
/* arma mágica do catálogo: vira ataque; com cargas, dano ou CD, entra também como item */
function ganhaArmaMagica(ficha, chave, item, armaBase) {
  const { fixa } = item; // { base, tipo, flag, profComo }: arma que é sempre a mesma, como a Lâmina Solar
  const arma = (fixa && ARMAS_DND.find(x => x[0] === fixa.base)) || ARMAS_DND[armaBase ?? 17] || ARMAS_DND[0];
  const nome = fixa ? item.n : /^m_arma\d$/.test(chave) ? `${arma[0]} +${item.arma}` : `${item.n} (${arma[0]})`;
  if (item.dano || item.cargas || item.cd) {
    adicionaItem(ficha, chave);
    ficha.itens[ficha.itens.length - 1].n = nome;
    ficha.itens[ficha.itens.length - 1].fx = null; // o efeito vale pela arma; a linha só guarda cargas e botões
  }
  const bonus = +item.arma || 0;
  const obs = /^m_arma\d$/.test(chave) ? '' : String(item.r || '');
  ganhaArma(ficha, arma, { nome, dado: arma[1], bonus, bdano: bonus, fx: item.fx || null, sintReq: !!item.sint, sint: false, obs, mk: chave, ...(fixa || {}) });
}
function ganhaItemDoCatalogo(ficha, chave, base) {
  const item = TALENTOS_E_ITENS.I[chave];
  if (!item) return;
  // arma, armadura ou escudo da Oficina: entra pronto para usar, como no Inventário
  if (item.eqt && CRIACOES[chave.slice(3)]) {
    equipamentoDeCriacao(ficha, CRIACOES[chave.slice(3)]);
    return;
  }
  const sintonia = { sintReq: !!item.sint, sint: false };
  if (EH_ESCUDO_ANTIGO.test(chave)) {
    ganhaDefesa(ficha, { t: 'escudo', n: item.n, base: 2, bonus: +item.fx.ca || 0, kg: 3, ...sintonia });
  } else if (EH_ARMADURA_ANTIGA.test(chave)) {
    const armadura = base || 'malha';
    const bonus = +item.fx.ca || 0;
    const nome = ARMADURAS[armadura][0] + ' +' + bonus;
    ganhaDefesa(ficha, { t: 'armadura', k: armadura, n: nome, bonus, kg: PESO_DA_ARMADURA[armadura] || 0, ...sintonia });
  } else if (pecaDeDefesaDoCatalogo(chave, item, base)) {
    // escudo ou armadura mágica (Escudo Sentinela, Armadura de Adamante): vai para as defesas com a CA da base e o bônus (40-ficha/229)
    ganhaDefesa(ficha, pecaDeDefesaDoCatalogo(chave, item, base));
  } else if (item.arma !== undefined) ganhaArmaMagica(ficha, chave, item, base);
  else adicionaItem(ficha, chave);
}
/* põe na ficha uma linha do carrinho: l = { id, q: quantos, b: base da arma ou armadura mágica } */
function levarDaLoja(ficha, l) {
  const produto = itensDaLoja().find(y => y.id === l.id);
  if (!produto) return;
  const { kind, k } = produto;
  for (let n = 0; n < l.q; n++) {
    if (ehSw(ficha) && swLojaLeva(ficha, produto)) continue;
    if (kind === 'w') ganhaArma(ficha, ARMAS_DND[k], { dado: danoBaseDaArma(ARMAS_DND[k], ficha.sis) });
    else if (kind === 'a') ganhaDefesa(ficha, { t: 'armadura', k, n: ARMADURAS[k][0], bonus: 0, kg: PESO_DA_ARMADURA[k] || 0 });
    else if (kind === 'e') ganhaDefesa(ficha, { t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
    else ganhaItemDoCatalogo(ficha, k, l.b);
  }
}
