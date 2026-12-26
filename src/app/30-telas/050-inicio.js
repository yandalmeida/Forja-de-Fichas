/* ================= INÍCIO ================= */
const opcoesDeSubclasse = (classe, sel, ficha) =>
  `<option value="">— escolher —</option>` +
  opcoesComSelo(
    Object.entries(REGRAS_DND.SUB[classe] || {}).filter(([k, v]) => pacoteLiberado(ficha, v) || k === sel),
    sel,
    ficha
  ) +
  `<option value="custom"${sel === 'custom' ? ' selected' : ''}>Outra / homebrew…</option>`;
const nomeDaSubclasse = (cl, sk, txt) =>
  sk && sk !== 'custom' && REGRAS_DND.SUB[cl] && REGRAS_DND.SUB[cl][sk] ? REGRAS_DND.SUB[cl][sk].n : sk === 'custom' ? txt || '' : '';
const linhaDasClasses = f => nomesDasClasses(f);
let buscaDeFicha = '';
const ordemDasFichas = () => {
  try {
    return localStorage.fichaOrd || 'manual';
  } catch (e) {
    return 'manual';
  }
};
const arrasteDeFicha = {};
document.addEventListener('pointerdown', evento => {
  const elemento = evento.target.closest && evento.target.closest('.fcdrag');
  if (!elemento) return;
  evento.preventDefault();
  const card = elemento.closest('.fc');
  if (!card) return;
  arrasteDeFicha.el = card;
  arrasteDeFicha.id = elemento.dataset.drag;
  arrasteDeFicha.moved = false;
  card.classList.add('arrastando');
  document.body.classList.add('arrastandoFc');
  try {
    elemento.setPointerCapture(evento.pointerId);
  } catch (x) {}
});
document.addEventListener('pointermove', evento => {
  if (!arrasteDeFicha.el) return;
  const alvo = document.elementFromPoint(evento.clientX, evento.clientY),
    elemento = alvo && alvo.closest && alvo.closest('#lista .fc');
  if (!elemento || elemento === arrasteDeFicha.el) return;
  const r = elemento.getBoundingClientRect(),
    depois =
      evento.clientY > r.top + r.height / 2 ||
      (evento.clientY > r.top && evento.clientX > r.left + r.width / 2 && Math.abs(evento.clientY - (r.top + r.height / 2)) < r.height / 2);
  elemento.parentNode.insertBefore(arrasteDeFicha.el, depois ? elemento.nextSibling : elemento);
  arrasteDeFicha.moved = true;
});
function terminaArrasteDeFicha() {
  if (!arrasteDeFicha.el) return;
  arrasteDeFicha.el.classList.remove('arrastando');
  document.body.classList.remove('arrastandoFc');
  const mov = arrasteDeFicha.moved;
  arrasteDeFicha.el = null;
  if (!mov) return;
  [...document.querySelectorAll('#lista .fc')].forEach((c, i) => {
    const ficha = fichas[c.dataset.id];
    if (ficha && ficha.ordem !== i) {
      ficha.ordem = i;
      salvaFicha(ficha);
    }
  });
}
document.addEventListener('pointerup', terminaArrasteDeFicha);
document.addEventListener('pointercancel', terminaArrasteDeFicha);
/* cor da ficha: a do tema dela ou, sem tema, a da classe principal */
const CLCOR = {
  artifice: '#b8742f',
  barbaro: '#c2452d',
  bardo: '#b5588f',
  bruxo: '#8257bd',
  clerigo: '#b3902f',
  druida: '#558f41',
  feiticeiro: '#cf4a6b',
  guerreiro: '#94704c',
  ladino: '#66717f',
  mago: '#4676bd',
  monge: '#2f929d',
  paladino: '#c9a033',
  patrulheiro: '#43875a'
};
function corFicha(f) {
  return corDoTema(f) || (ehCpr(f) ? 'var(--acc)' : '') || CLCOR[((f.classes || [])[0] || {}).c] || 'var(--acc)';
}
function avatarFicha(ficha) {
  return (
    `<span class="av" aria-hidden="true"` +
    (corDoAnel(ficha) ? ` style="border-color:${corDoAnel(ficha)}"` : '') +
    `>` +
    (ficha.foto
      ? `<img src="${ficha.foto}" alt=""${enquadramentoDaFoto(ficha) ? ` style="${estiloDaFoto(ficha)}"` : ''}>`
      : esc((String(ficha.nome || '?').trim()[0] || '?').toUpperCase())) +
    `</span>`
  );
}
function vidaHTML(ficha, contas) {
  const p = Math.max(0, Math.min(100, contas.pv ? (ficha.pv.atual / contas.pv) * 100 : 0));
  return (
    `<div class="vida"><span>PV ${ficha.pv.atual}/${contas.pv}</span><i>` +
    `<u class="${p <= 25 ? 'pessimo' : p <= 50 ? 'mal' : ''}" style="width:${p}%"></u></i><span>CA ${contas.ca}</span>` +
    `<span>Nível ${contas.lvl}</span></div>`
  );
}
/* quem já tem ficha vê primeiro a última que usou e a mesa aberta, em vez da apresentação */
function desenhaContinuar(L) {
  const el = $('#retorno');
  if (!el) return;
  L = L || fichasDoModo(Object.values(fichas).filter(f => !f.deleted && f.id !== ID_SO_LEITURA && (meuId ? f.dono === meuId : !f.dono)));
  const ficha = L.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  const mesaAberta = SESSAO && usuarioLogado && mundoDaMesa(SESSAO) === modoDoSite();
  const botaoDaMesa = mesaAberta ? `<a class="btn big mesab" href="#sessao">🎲<span>Voltar à mesa ${esc(SESSAO.nome || '')}</span></a>` : '';
  el.hidden = !ficha && !mesaAberta;
  /* sem ficha neste sistema (o caso comum do mestre), a mesa aberta ainda ganha o botão de voltar */
  if (!ficha) {
    el.innerHTML = mesaAberta
      ? `<div class="cta" style="margin-bottom:10px">${botaoDaMesa}<button class="btn big" data-a="nova">+ Nova ficha</button></div>`
      : '';
    return;
  }
  el.innerHTML =
    `<div class="ret" style="--cf:${corFicha(ficha)}">${avatarFicha(ficha)}<div style="flex:1"><p class="mute">Continuar com</p>` +
    `<h1>${esc(ficha.nome || 'Sem nome')}</h1>${ehCpr(ficha) ? cpVidaHTML(ficha) : vidaHTML(ficha, calcula(ficha))}</div></div>` +
    `<div class="cta" style="margin-bottom:10px">` +
    `<button class="btn pri big" data-a="abrir" data-id="${esc(ficha.id)}">Abrir ficha</button>` +
    `<button class="btn big" data-a="nova">+ Nova ficha</button>${botaoDaMesa}</div>`;
}
function avisaFichasDeOutrosModos(fora) {
  if (fora.length)
    $('#lista').insertAdjacentHTML(
      'beforeend',
      `<div class="card" style="border-style:dashed"><h3>Neste aparelho, fora da sua conta</h3>` +
        `<p class="mute" style="font-size:13px;margin:4px 0 8px">Estas fichas estão guardadas só neste navegador e não são` +
        ` enviadas para a sua conta. Se alguma não for sua, tire deste aparelho.</p>` +
        fora
          .map(
            ficha =>
              `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;padding:6px 0;border-top:1px solid var(--line)">` +
              `<span style="flex:1;min-width:140px;overflow-wrap:anywhere"><b>${esc(ficha.nome || 'Sem nome')}</b><br>` +
              `<small class="mute">${esc(linhaDasClasses(ficha))}</small></span>` +
              `<button class="btn ghost sm" data-a="foraenv" data-id="${esc(ficha.id)}">É minha: enviar para a conta</button>` +
              `<button class="btn ghost sm" data-a="foradel" data-id="${esc(ficha.id)}">Tirar deste aparelho</button></div>`
          )
          .join('') +
        `</div>`
    );
}
/* Cartão que abre algo: o clique vale no cartão inteiro (data-a nele), e no teclado e no leitor de tela o botão é o nome.
   O cartão não pode ser um botão, porque tem outros botões dentro (arrastar, "⋯", apagar). */
const botaoDoCartao = nome => `<button type="button" class="fcabre">${esc(nome || 'Sem nome')}</button>`;
function cartoesDasFichasHTML(l, podeArr) {
  return l
    .map(ficha => {
      const contas = ehCpr(ficha) ? null : calcula(ficha);
      return (
        `<div class="card fc${podeArr ? ' temdrag' : ''}" data-a="abrir" data-id="${esc(ficha.id)}"` +
        ` style="--cf:${corFicha(ficha)}">` +
        (podeArr
          ? `<span class="fcdrag" data-a="nada" data-drag="${esc(ficha.id)}" title="Arraste para reordenar"` +
            ` aria-label="Arrastar ${esc(ficha.nome || 'ficha')}">⠿</span>`
          : '') +
        `<button class="fcmenu" data-a="fcmenu" data-id="${esc(ficha.id)}" aria-label="Ações de ${esc(ficha.nome || 'ficha')}"` +
        ` title="Duplicar, exportar, apagar…">⋯</button><div class="fci">${avatarFicha(ficha)}` +
        `<div><h3>${botaoDoCartao(ficha.nome)}</h3><div class="meta">` +
        (ehCpr(ficha)
          ? esc(cpLinha(ficha))
          : `${esc(linhaDasClasses(ficha))}<br>` + esc([(especieDe(ficha) || {}).n, (antecedenteDe(ficha) || {}).n].filter(Boolean).join(' · '))) +
        `</div></div></div>${ehCpr(ficha) ? cpVidaHTML(ficha) : vidaHTML(ficha, contas)}</div>`
      );
    })
    .join('');
}
function desenhaControlesDaLista(L0, ord, elemento) {
  if (L0.length < 2) elemento.innerHTML = '';
  else if (!$('#fq') || +elemento.dataset.n >= 4 !== L0.length >= 4) {
    elemento.dataset.n = L0.length;
    elemento.innerHTML =
      `<div class="fcctl">` +
      (L0.length >= 4
        ? `<input type="search" id="fq" placeholder="Buscar por nome, classe, espécie (português ou inglês)" aria-label="Buscar fichas" value="${esc(buscaDeFicha)}">`
        : '') +
      `<select id="fqo" aria-label="Ordenar fichas">` +
      [
        ['manual', 'Minha ordem'],
        ['recentes', 'Mais recentes'],
        ['nome', 'Nome (A–Z)'],
        ['nivel', 'Nível']
      ]
        .map(([k, n]) => `<option value="${k}"${ord === k ? ' selected' : ''}>${n}</option>`)
        .join('') +
      `</select></div>`;
  }
}
/* "wizard", "hill dwarf", "acolyte" também acham a ficha: nomes em inglês da classe, da subclasse, da espécie e do antecedente */
function fichaEmIngles(ficha) {
  const ingles = (tipo, chave) => (chave ? nomeEmInglesNaBusca(tipo, chave, desenhaListaDeFichas) : '');
  return [
    ...(ficha.classes || []).flatMap(c => [ingles('classe', c.c), ingles('subclasse', c.sk ? c.c + '/' + c.sk : '')]),
    ingles('especie', ficha.especie),
    ingles('antecedente', ficha.bg)
  ].join(' ');
}
function desenhaListaDeFichas() {
  iniciaFundo();
  const todas = fichasDoModo(Object.values(fichas).filter(f => !f.deleted && f.id !== ID_SO_LEITURA)),
    meu = f => (meuId ? f.dono === meuId : !f.dono),
    fora = meuId && nuvemOk ? todas.filter(f => !f.dono) : [];
  const L0 = todas.filter(meu),
    busca = tiraAcentos(buscaDeFicha.trim()),
    ord = ordemDasFichas();
  const lista = L0.filter(
    f =>
      !busca ||
      tiraAcentos(
        [f.nome, ...(ehCpr(f) ? [cpLinha(f)] : [linhaDasClasses(f), (especieDe(f) || {}).n, (antecedenteDe(f) || {}).n, fichaEmIngles(f)])].join(' ')
      ).includes(busca)
  ).sort(
    ord === 'nome'
      ? (a, b) => String(a.nome || '').localeCompare(String(b.nome || ''))
      : ord === 'nivel'
        ? (a, b) => (ehCpr(b) ? 0 : calcula(b).lvl) - (ehCpr(a) ? 0 : calcula(a).lvl) || String(a.nome || '').localeCompare(String(b.nome || ''))
        : ord === 'recentes'
          ? (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
          : (a, b) => (a.ordem ?? -1) - (b.ordem ?? -1) || (b.updatedAt || 0) - (a.updatedAt || 0)
  );
  const podeArr = ord === 'manual' && !busca && lista.length > 1;
  {
    const elemento = $('#fichaCtl');
    if (elemento) {
      desenhaControlesDaLista(L0, ord, elemento);
    }
  }
  setTimeout(() => document.querySelectorAll('#lista>*').forEach((e, i) => e.style.setProperty('--i', Math.min(i, 8))));
  {
    const hr = $('#hero');
    if (hr) hr.classList.toggle('temfichas', L0.length > 0);
  }
  desenhaContinuar(L0);
  $('#nfichas').textContent = L0.length ? (busca ? lista.length + ' de ' : '') + L0.length + (L0.length > 1 ? ' personagens' : ' personagem') : '';
  $('#lista').innerHTML =
    L0.length && !lista.length
      ? '<div class="info">Nenhuma ficha encontrada para essa busca.</div>'
      : lista.length
        ? cartoesDasFichasHTML(lista, podeArr)
        : modoDoSite() === 'sw5e'
          ? '<div class="info">Nenhuma ficha de SW5e ainda. Toque em <b>Nova ficha</b> para criar o seu primeiro herói da galáxia.</div>'
          : modoDoSite() === 'cpr'
            ? '<div class="info">Nenhuma ficha de Cyberpunk RED ainda. Toque em <b>Nova ficha</b> ' + 'para criar o seu primeiro edgerunner.</div>'
            : `<div class="info">Nenhuma ficha ainda. Toque em ` +
              `<b>Nova ficha</b> para forjar seu primeiro personagem, ou abra a ficha de exemplo para explorar.</div>`;
  avisaFichasDeOutrosModos(fora);
}
