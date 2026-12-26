import { inglesDoCp } from 'mod/cpr-ingles'; // a busca acha pelo nome em inglês
/* ===== Mercado Noturno (ficha de Cyberpunk): catálogo do livro com preços e uma cesta; desconta os eb ou leva de graça =====
   Usa o visual da loja do D&D (classes .loja/.lj-*). Itens: armas (CPR.ARMAS), armaduras (CPR.ARMAD), cyberware (CPR.CYBER, Humanidade rolada
   na compra), granadas (CP_GRANADAS → f.cp.gran), CPR.MERCADO (equipamento, munição, acessórios, moda, drogas, serviços, moradia → texto do equipamento)
   e CPR.ITENS (kit e Oficina). Cesta: telaDoMercado.cesta=[{id,n,pr,q,loc}] (loc só em armadura). */
const telaDoMercado = { cat: 'armas', q: '', cesta: [], pagar: true, ab: false };
const MERCADO_ICONES = {
  veic: '⚙',
  net: '⚡',
  armas: '⚔',
  armad: '🛡',
  cyber: '⚡',
  gran: '💥',
  equip: '🎒',
  mun: '🔫',
  aces: '🔧',
  moda: '✨',
  droga: '✦',
  serv: '🔧',
  vida: '🚪',
  itens: '🎒'
};
const mercadoCategorias = () => [
  ['armas', 'Armas'],
  ['armad', 'Armaduras'],
  ['cyber', 'Cyberware'],
  ['net', 'Programas e hardware'],
  ['veic', 'Veículos'],
  ['gran', 'Granadas'],
  ...((window.CPR && CPR.MERCADO_CAT) || []),
  ['itens', 'Outros itens']
];
function mercadoItens(f) {
  const catalogo = window.CPR,
    fo = f.cp.fontes,
    ok = k => cpFonteLiberada(fo, k),
    lista = [];
  catalogo.ARMAS.filter(a => ok(a[0])).forEach(a =>
    lista.push({
      id: 'a:' + a[0],
      cat: 'armas',
      n: a[1],
      r: [a[2], a[3] ? 'pente ' + a[3] : '', 'CDT ' + a[4], a[9]].filter(Boolean).join(' · '),
      pr: +a[7] || 0
    })
  );
  catalogo.ARMAD.filter(a => ok(a[0])).forEach(a =>
    lista.push({ id: 'd:' + a[0], cat: 'armad', n: a[1], r: 'PB ' + a[2] + (a[3] ? ' · ' + a[3] + ' em REF, DES e MOV' : ''), pr: +a[4] || 0 })
  );
  catalogo.CYBER.filter(c => ok(c[0])).forEach(c =>
    lista.push({
      id: 'c:' + c[0],
      cat: 'cyber',
      n: c[1],
      r: c[2] + ' · ' + c[3] + (c[6] ? ' · perde ' + c[6] + ' de Humanidade' : '') + (c[7] ? ' · ' + c[7] : ''),
      pr: +c[4] || 0
    })
  );
  /* netrunning: programas e hardware vão para o cyberdeck */
  (catalogo.PROGS || []).forEach(p =>
    lista.push({ id: 'p:' + p[0], cat: 'net', n: p[1], r: p[6] + (p[2].startsWith('bice') ? ' Black ICE: ocupa 2 espaços.' : ''), pr: p[7] })
  );
  (catalogo.HW || []).forEach(h => lista.push({ id: 'h:' + h[0], cat: 'net', n: h[1] + ' (hardware)', r: h[4], pr: h[3] }));
  (catalogo.VEICULOS || []).forEach(v =>
    lista.push({ id: 'v:' + v[0], cat: 'veic', n: v[1], r: v[8] + ' ' + v[3] + ' PDE · MOV ' + v[5] + ' · ' + v[4] + ' lugares · ' + v[6], pr: v[7] })
  );
  CP_GRANADAS.forEach(g => lista.push({ id: 'g:' + g[0], cat: 'gran', n: 'Granada ' + g[1].toLowerCase(), r: (g[2] ? g[2] + ' · ' : '') + g[3], pr: g[4] }));
  (catalogo.MERCADO || []).forEach(m => lista.push({ id: 'm:' + m[0], cat: m[3], n: m[1], r: m[4], pr: m[2] }));
  (catalogo.ITENS || []).filter(i => ok(i[0])).forEach(i => lista.push({ id: 'i:' + i[0], cat: 'itens', n: i[1], r: i[3] || '', pr: +i[2] || 0 }));
  return lista;
}
const mercadoAcha = (f, id) => mercadoItens(f).find(x => x.id === id);
function mercadoFiltra(f) {
  const q = tiraAcentos(telaDoMercado.q.trim().toLowerCase());
  return mercadoItens(f).filter(x => (q ? tiraAcentos((x.n + ' ' + inglesDoCp(x.n) + ' ' + x.r).toLowerCase()).includes(q) : x.cat === telaDoMercado.cat));
}
const precoEmEb = v => (+v || 0).toLocaleString('pt-BR') + ' eb';
function mercadoGradeHTML(f) {
  const lista = mercadoFiltra(f),
    M = 180;
  return lista.length
    ? lista
        .slice(0, M)
        .map(
          x =>
            `<div class="lj-it"><div class="lj-ic" aria-hidden="true">${MERCADO_ICONES[x.cat] || '🎒'}</div>` +
            `<div><b>${esc(x.n)}</b>${x.r ? `<small>${esc(x.r)}</small>` : ''}</div><div class="lj-pe"><b>${precoEmEb(x.pr)}</b>` +
            `<button class="btn sm pri" data-a="cmkAdd" data-v="${esc(x.id)}"` +
            ` aria-label="Pôr ${esc(x.n)} na cesta">+ Cesta</button></div></div>`
        )
        .join('') +
        (lista.length > M ? `<p class="lj-vazio" style="grid-column:1/-1">Mostrando ${M} de ${lista.length}. Pesquise pelo nome para achar o resto.</p>` : '')
    : '<p class="lj-vazio" style="grid-column:1/-1">Nada encontrado.</p>';
}
const mercadoTotal = () => telaDoMercado.cesta.reduce((s, l) => s + l.pr * l.q, 0);
function mercadoCestaHTML(f) {
  const tot = mercadoTotal(),
    eb = +f.cp.eb || 0,
    falta = telaDoMercado.pagar && tot > eb;
  return (
    `<h4><span>Cesta ` +
    (telaDoMercado.cesta.length ? `<span class="mute" style="font-size:13px">(${telaDoMercado.cesta.reduce((a, l) => a + l.q, 0)})</span>` : '') +
    `</span>` +
    `<button class="btn sm ghost" data-a="cmkVer"` +
    ` aria-expanded="${!!telaDoMercado.ab}">${telaDoMercado.ab ? 'Esconder' : 'Ver itens'}</button></h4>\n ` +
    `<div class="lj-lista">` +
    (telaDoMercado.cesta.length
      ? telaDoMercado.cesta
          .map(
            (linha, i) =>
              `<div class="lj-li"><div class="row" style="justify-content:space-between"><b style="font-size:14px">${esc(linha.n)}</b>` +
              `<button class="x" data-a="cmkDel" data-v="${i}" aria-label="Tirar ${esc(linha.n)} da cesta">✕</button></div>\n  ` +
              (linha.id.startsWith('d:') && linha.id !== 'd:bodyweight'
                ? `<select data-cmkloc="${i}" aria-label="Onde vestir">` +
                  `<option value="corpo"${linha.loc !== 'cabeca' ? ' selected' : ''}>Vestir no corpo</option>` +
                  `<option value="cabeca"${linha.loc === 'cabeca' ? ' selected' : ''}>Vestir na cabeça</option></select>`
                : '') +
              `\n  <div class="row" style="justify-content:space-between"><span class="lj-q">` +
              `<button data-a="cmkQ" data-v="${i}" data-k="-1" aria-label="Menos">−</button><span>${linha.q}</span>` +
              `<button data-a="cmkQ" data-v="${i}" data-k="1" aria-label="Mais">+</button></span>` +
              `<label class="row" style="gap:4px;font-size:12.5px" title="Preço de cada um (pode mudar)">` +
              `<input type="number" min="0" inputmode="numeric" data-cmkpr="${i}" value="${+linha.pr || 0}"` +
              ` aria-label="Preço de ${esc(linha.n)} em eb"> eb</label></div></div>`
          )
          .join('')
      : '<p class="lj-vazio">Toque em “+ Cesta” no que quer levar. Dá para mudar o preço de cada um aqui (pechincha com o Fixer).</p>') +
    `</div>\n <div class="lj-fim"><div class="seg" role="group" aria-label="Pagamento">` +
    `<button data-a="cmkPag" data-v="1" class="${telaDoMercado.pagar ? 'on' : ''}">💰 Descontar dos eb</button>` +
    `<button data-a="cmkPag" data-v="0" class="${telaDoMercado.pagar ? '' : 'on'}">Pegar sem custo</button></div>\n ` +
    `<div class="lj-tot"><span>Total</span><b>${precoEmEb(tot)}</b></div>` +
    (telaDoMercado.pagar
      ? `<div class="mute" style="font-size:12.5px">` +
        (falta ? `<span style="color:var(--acc);font-weight:700">Faltam ${precoEmEb(tot - eb)}</span>` : 'Sobra: ' + precoEmEb(eb - tot)) +
        `</div>`
      : '') +
    `\n ` +
    `<button class="btn pri" data-a="cmkOk"${telaDoMercado.cesta.length && !falta ? '' : ' disabled'}>Levar para a ficha` +
    `</button></div>`
  );
}
function mercadoHTML(ficha) {
  return (
    `<div class="loja cpmk"><div class="lj-top">` +
    `<div><h3>💰 Mercado Noturno</h3><small class="mute">${esc(ficha.nome || 'Personagem')} · preços do livro</small></div>` +
    `<div class="lj-ouro" aria-label="Dinheiro"><span class="lj-moeda" style="--c:#22d3ee">` +
    `<i></i>${precoEmEb(ficha.cp.eb)}</span></div>` +
    `<button class="x" data-a="fechamodal" aria-label="Fechar o Mercado Noturno">✕</button></div>\n <div class="lj-filt">` +
    `<input id="cmk-q" type="search" placeholder="Pesquisar (ex.: kevlar, agente, kerenzikov, corda)"` +
    ` value="${esc(telaDoMercado.q)}" autocomplete="off" aria-label="Pesquisar no Mercado Noturno">` +
    `<div class="lj-cats chips" role="group" aria-label="Categorias">` +
    mercadoCategorias()
      .map(([k, n]) =>
        k === 'itens' && !mercadoItens(ficha).some(x => x.cat === 'itens')
          ? ''
          : `<button class="chip${telaDoMercado.cat === k && !telaDoMercado.q ? ' on' : ''}" data-a="cmkCat" data-v="${k}"` +
            ` aria-pressed="${telaDoMercado.cat === k}">${n}</button>`
      )
      .join('') +
    `</div></div>\n <div class="lj-corpo"><div class="lj-grade" id="cmk-grade">${mercadoGradeHTML(ficha)}</div>` +
    `<aside class="lj-cesta${telaDoMercado.ab ? ' ab' : ''}" id="cmk-cesta"` +
    ` aria-label="Cesta">${mercadoCestaHTML(ficha)}</aside></div></div>`
  );
}
function desenhaMercado() {
  const f = fichaAberta();
  if (f && ehCpr(f)) abreJanela(mercadoHTML(f));
}
function desenhaMercadoCesta() {
  const f = fichaAberta(),
    el = $('#cmk-cesta');
  if (f && el) el.innerHTML = mercadoCestaHTML(f);
}
/* Humanidade de cyberware comprado depois da criação: rola o dado da peça (2d6, 4d6, 1d6/2) */
function mercadoHum(c) {
  const s = String(c[6] || ''),
    m = s.match(/(\d+)d(\d+)(\/2)?/);
  if (!m) return { v: +c[5] || 0, tx: '' };
  let v = 0;
  const d = [];
  for (let i = 0; i < +m[1]; i++) {
    const r = 1 + Math.floor(Math.random() * +m[2]);
    d.push(r);
    v += r;
  }
  if (m[3]) v = Math.ceil(v / 2);
  return { v, tx: s + ' (' + d.join(' + ') + (m[3] ? ', metade' : '') + ') = ' + v };
}
document.addEventListener('input', e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.id === 'cmk-q') {
    telaDoMercado.q = alvoDoClique.value;
    const f = fichaAberta(),
      g = $('#cmk-grade');
    if (f && g) g.innerHTML = mercadoGradeHTML(f);
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.cmkpr != null) {
    const l = telaDoMercado.cesta[+alvoDoClique.dataset.cmkpr],
      ficha = fichaAberta(),
      el = $('#cmk-cesta');
    if (!l || !ficha || !el) return;
    l.pr = Math.max(0, Math.round(+alvoDoClique.value || 0));
    const tmp = document.createElement('div');
    tmp.innerHTML = mercadoCestaHTML(ficha);
    el.querySelector('.lj-fim').replaceWith(tmp.querySelector('.lj-fim'));
  }
});
document.addEventListener('change', e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.dataset && alvoDoClique.dataset.cmkloc != null) {
    const l = telaDoMercado.cesta[+alvoDoClique.dataset.cmkloc];
    if (l) l.loc = alvoDoClique.value;
  }
});
/* põe na ficha o que veio da cesta (ou de um saque do mestre): cada linha {id:'tipo:chave', n, q, loc}. Armas, armaduras, cyberware,
   granadas, programas, veículos e o cyberdeck viram dados de verdade; o resto vira linha do equipamento. Devolve os avisos (trocas, Humanidade) */
function entregar(f, cesta) {
  const cp = f.cp,
    catalogo = window.CPR;
  const linhas = [],
    nota = [];
  for (const linha of cesta) {
    const i = linha.id.indexOf(':'),
      tipo = linha.id.slice(0, i),
      chave = linha.id.slice(i + 1);
    for (let n = 0; n < linha.q; n++) {
      if (tipo === 'a') {
        const a = catalogo.ARMAS.find(y => y[0] === chave);
        if (a)
          cp.armas.push({
            n: a[1].replace(/ \(.*\)$/, ''),
            k: chave,
            dano: a[2],
            mun: parseInt(a[3]) || 0,
            cap: parseInt(a[3]) || 0,
            cdt: a[4],
            per: a[8],
            nt: a[9]
          });
      } else if (tipo === 'd') {
        const a = catalogo.ARMAD.find(y => y[0] === chave);
        if (!a) continue;
        (chave === 'bodyweight' ? ['corpo', 'cabeca'] : [linha.loc === 'cabeca' ? 'cabeca' : 'corpo']).forEach(q => {
          const v = cp.armad[q];
          if (v && v.k) nota.push((q === 'cabeca' ? 'Cabeça' : 'Corpo') + ': ' + v.n + ' trocado por ' + a[1] + '.');
          cp.armad[q] = { k: chave, n: a[1], pb: a[2], pbAt: a[2] };
        });
      } else if (tipo === 'c') {
        const c = catalogo.CYBER.find(y => y[0] === chave);
        if (!c) continue;
        const h = mercadoHum(c),
          it = cpCyberItem(c);
        it.hum = h.v;
        it.nt = (c[7] || '') + (h.tx ? ' Comprado no Mercado Noturno: perdeu ' + h.tx + ' de Humanidade.' : '');
        cp.cyber.push(it);
        if (h.tx) nota.push(c[1] + ': −' + h.v + ' de Humanidade (' + h.tx + ').');
      } else if (tipo === 'g') {
        cp.gran[chave] = Math.min(99, (+cp.gran[chave] || 0) + 1);
      } else if (tipo === 'p') {
        const p = (catalogo.PROGS || []).find(y => y[0] === chave);
        if (p) cp.deck.progs.push({ k: chave, rez: p[5], on: false });
      } else if (tipo === 'v') {
        const v = (catalogo.VEICULOS || []).find(y => y[0] === chave);
        if (v) cp.veic.push({ k: chave, n: v[1], pde: v[3], max: v[3], nt: '' });
      } else if (tipo === 'h') {
        if ((catalogo.HW || []).some(y => y[0] === chave)) cp.deck.hw.push(chave);
      } else if (tipo === 'm' && /^deck_/.test(chave)) cp.deck.q = { deck_ruim: 'ruim', deck_padrao: 'padrao', deck_exc: 'exc' }[chave];
    }
    if (tipo === 'm' || tipo === 'i') linhas.push(linha.n.replace(/ ✦$/, '') + (linha.q > 1 ? ' ×' + linha.q : ''));
  }
  if (linhas.length) cp.equip = (cp.equip ? cp.equip.replace(/\s+$/, '') + '\n' : '') + linhas.join('\n');
  return nota;
}

Object.assign(act, {
  cmkAbre() {
    if (soLeitura) return;
    telaDoMercado.q = '';
    telaDoMercado.ab = false;
    desenhaMercado();
  },
  cmkCat(b) {
    telaDoMercado.cat = b.dataset.v;
    telaDoMercado.q = '';
    desenhaMercado();
  },
  cmkAdd(b) {
    const f = fichaAberta(),
      x = mercadoAcha(f, b.dataset.v);
    if (!x) return;
    const l = telaDoMercado.cesta.find(y => y.id === x.id && !x.id.startsWith('d:'));
    if (l) l.q++;
    else telaDoMercado.cesta.push({ id: x.id, n: x.n, pr: x.pr, q: 1, loc: 'corpo' });
    desenhaMercadoCesta();
  },
  cmkQ(botao) {
    const l = telaDoMercado.cesta[+botao.dataset.v];
    if (!l) return;
    l.q = Math.max(0, Math.min(99, l.q + +botao.dataset.k));
    if (!l.q) telaDoMercado.cesta.splice(+botao.dataset.v, 1);
    desenhaMercadoCesta();
  },
  cmkDel(b) {
    telaDoMercado.cesta.splice(+b.dataset.v, 1);
    desenhaMercadoCesta();
  },
  cmkPag(b) {
    telaDoMercado.pagar = b.dataset.v === '1';
    desenhaMercadoCesta();
  },
  cmkVer() {
    telaDoMercado.ab = !telaDoMercado.ab;
    const el = $('#cmk-cesta');
    if (el) {
      el.classList.toggle('ab', telaDoMercado.ab);
      desenhaMercadoCesta();
    }
  },
  cmkOk() {
    if (soLeitura) return;
    const ficha = fichaAberta();
    if (!ficha || !ehCpr(ficha) || !telaDoMercado.cesta.length) return;
    const cp = ficha.cp,
      tot = mercadoTotal();
    if (telaDoMercado.pagar && tot > (+cp.eb || 0)) {
      mostraRolagem({ label: 'Mercado Noturno', total: '✋', det: 'Faltam ' + precoEmEb(tot - (+cp.eb || 0)) + '.' });
      return;
    }
    const nota = entregar(ficha, telaDoMercado.cesta);
    if (telaDoMercado.pagar) cp.eb = (+cp.eb || 0) - tot;
    const n = telaDoMercado.cesta.reduce((a, l) => a + l.q, 0);
    telaDoMercado.cesta = [];
    fechaJanela();
    cpSalvaFicha(ficha);
    mostraRolagem({
      label: 'Mercado Noturno',
      total: telaDoMercado.pagar ? '−' + precoEmEb(tot) : 'grátis',
      det: esc(
        n +
          (n > 1 ? ' itens levados' : ' item levado') +
          ' para a ficha.' +
          (telaDoMercado.pagar ? ' Sobraram ' + precoEmEb(cp.eb) + '.' : '') +
          (nota.length ? ' ' + nota.join(' ') : '')
      ),
      fica: !!nota.length
    });
  }
});

/* o que o resto do site usa deste módulo */
export { mercadoTotal, mercadoItens, entregar };
