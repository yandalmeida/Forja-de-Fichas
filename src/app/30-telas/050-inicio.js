/* ================= INÍCIO ================= */
const opcoesDeSubclasse = (cl, sel, f) =>
  `<option value="">— escolher —</option>` +
  opcoesComSelo(
    Object.entries(REGRAS_DND.SUB[cl] || {}).filter(([k, v]) => pacoteLiberado(f, v) || k === sel),
    sel,
    f
  ) +
  `<option value="custom"${sel === 'custom' ? ' selected' : ''}>Outra / homebrew…</option>`;
const nomeDaSubclasse = (cl, sk, txt) =>
  sk && sk !== 'custom' && REGRAS_DND.SUB[cl] && REGRAS_DND.SUB[cl][sk] ? REGRAS_DND.SUB[cl][sk].n : sk === 'custom' ? txt || '' : '';
const linhaDasClasses = f => f.classes.map(c => `${CLASSES[c.c].n} ${c.n}`).join(' · ');
let buscaDeFicha = '';
const ordemDasFichas = () => {
  try {
    return localStorage.fichaOrd || 'manual';
  } catch (e) {
    return 'manual';
  }
};
const arrasteDeFicha = {};
document.addEventListener('pointerdown', e => {
  const h = e.target.closest && e.target.closest('.fcdrag');
  if (!h) return;
  e.preventDefault();
  const card = h.closest('.fc');
  if (!card) return;
  arrasteDeFicha.el = card;
  arrasteDeFicha.id = h.dataset.drag;
  arrasteDeFicha.moved = false;
  card.classList.add('arrastando');
  document.body.classList.add('arrastandoFc');
  try {
    h.setPointerCapture(e.pointerId);
  } catch (x) {}
});
document.addEventListener('pointermove', e => {
  if (!arrasteDeFicha.el) return;
  const alvo = document.elementFromPoint(e.clientX, e.clientY),
    c = alvo && alvo.closest && alvo.closest('#lista .fc');
  if (!c || c === arrasteDeFicha.el) return;
  const r = c.getBoundingClientRect(),
    depois =
      e.clientY > r.top + r.height / 2 ||
      (e.clientY > r.top && e.clientX > r.left + r.width / 2 && Math.abs(e.clientY - (r.top + r.height / 2)) < r.height / 2);
  c.parentNode.insertBefore(arrasteDeFicha.el, depois ? c.nextSibling : c);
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
    const f = fichas[c.dataset.id];
    if (f && f.ordem !== i) {
      f.ordem = i;
      salvaFicha(f);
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
function avatarFicha(f) {
  return (
    `<span class="av" aria-hidden="true"${corDoAnel(f) ? ` style="border-color:${corDoAnel(f)}"` : ''}>` +
    (f.foto
      ? `<img src="${f.foto}" alt=""${enquadramentoDaFoto(f) ? ` style="${estiloDaFoto(f)}"` : ''}>`
      : esc((String(f.nome || '?').trim()[0] || '?').toUpperCase())) +
    `</span>`
  );
}
function vidaHTML(f, c) {
  const p = Math.max(0, Math.min(100, c.pv ? (f.pv.atual / c.pv) * 100 : 0));
  return (
    `<div class="vida"><span>PV ${f.pv.atual}/${c.pv}</span><i><u class="${p <= 25 ? 'pessimo' : p <= 50 ? 'mal' : ''}" style="width:${p}%">` +
    `</u></i><span>CA ${c.ca}</span><span>Nível ${c.lvl}</span></div>`
  );
}
/* quem já tem ficha vê primeiro a última que usou e a mesa aberta, em vez da apresentação */
function desenhaContinuar(L) {
  const el = $('#retorno');
  if (!el) return;
  L = L || fichasDoModo(Object.values(fichas).filter(f => !f.deleted && f.id !== ID_SO_LEITURA && (meuId ? f.dono === meuId : !f.dono)));
  const f = L.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  const mesaAberta = SESSAO && usuarioLogado && mundoDaMesa(SESSAO) === modoDoSite();
  const botaoDaMesa = mesaAberta ? `<a class="btn big mesab" href="#sessao">🎲<span>Voltar à mesa ${esc(SESSAO.nome || '')}</span></a>` : '';
  el.hidden = !f && !mesaAberta;
  /* sem ficha neste sistema (o caso comum do mestre), a mesa aberta ainda ganha o botão de voltar */
  if (!f) {
    el.innerHTML = mesaAberta
      ? `<div class="cta" style="margin-bottom:10px">${botaoDaMesa}<button class="btn big" data-a="nova">+ Nova ficha</button></div>`
      : '';
    return;
  }
  el.innerHTML =
    `<div class="ret" style="--cf:${corFicha(f)}">${avatarFicha(f)}<div style="flex:1"><p class="mute">Continuar com</p>` +
    `<h1>${esc(f.nome || 'Sem nome')}</h1>${ehCpr(f) ? cpVidaHTML(f) : vidaHTML(f, calcula(f))}</div></div><div class="cta" style="margin-bottom:10px">` +
    (`<button class="btn pri big" data-a="abrir" data-id="${esc(f.id)}">Abrir ficha</button><button class="btn big" data-a="nova">+ Nova ficha</button>` +
      `${botaoDaMesa}</div>`);
}
function desenhaListaDeFichas() {
  iniciaFundo();
  const todas = fichasDoModo(Object.values(fichas).filter(f => !f.deleted && f.id !== ID_SO_LEITURA)),
    meu = f => (meuId ? f.dono === meuId : !f.dono),
    fora = meuId && nuvemOk ? todas.filter(f => !f.dono) : [];
  const L0 = todas.filter(meu),
    q = tiraAcentos(buscaDeFicha.trim()),
    ord = ordemDasFichas();
  const l = L0.filter(
    f =>
      !q || tiraAcentos([f.nome, ...(ehCpr(f) ? [cpLinha(f)] : [linhaDasClasses(f), (especieDe(f) || {}).n, (antecedenteDe(f) || {}).n])].join(' ')).includes(q)
  ).sort(
    ord === 'nome'
      ? (a, b) => String(a.nome || '').localeCompare(String(b.nome || ''))
      : ord === 'nivel'
        ? (a, b) => (ehCpr(b) ? 0 : calcula(b).lvl) - (ehCpr(a) ? 0 : calcula(a).lvl) || String(a.nome || '').localeCompare(String(b.nome || ''))
        : ord === 'recentes'
          ? (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
          : (a, b) => (a.ordem ?? -1) - (b.ordem ?? -1) || (b.updatedAt || 0) - (a.updatedAt || 0)
  );
  const podeArr = ord === 'manual' && !q && l.length > 1;
  {
    const ct = $('#fichaCtl');
    if (ct) {
      if (L0.length < 2) ct.innerHTML = '';
      else if (!$('#fq') || +ct.dataset.n >= 4 !== L0.length >= 4) {
        ct.dataset.n = L0.length;
        ct.innerHTML =
          `<div class="fcctl">` +
          (L0.length >= 4
            ? `<input type="search" id="fq" placeholder="Buscar por nome, classe, espécie…" aria-label="Buscar fichas" value="${esc(buscaDeFicha)}">`
            : '') +
          `<select` +
          ` id="fqo" aria-label="Ordenar fichas">${[
            ['manual', 'Minha ordem'],
            ['recentes', 'Mais recentes'],
            ['nome', 'Nome (A–Z)'],
            ['nivel', 'Nível']
          ]
            .map(([k, n]) => `<option value="${k}"${ord === k ? ' selected' : ''}>${n}</option>`)
            .join('')}</select>` +
          `</div>`;
      }
    }
  }
  setTimeout(() => document.querySelectorAll('#lista>*').forEach((e, i) => e.style.setProperty('--i', Math.min(i, 8))));
  {
    const hr = $('#hero');
    if (hr) hr.classList.toggle('temfichas', L0.length > 0);
  }
  desenhaContinuar(L0);
  $('#nfichas').textContent = L0.length ? (q ? l.length + ' de ' : '') + L0.length + (L0.length > 1 ? ' personagens' : ' personagem') : '';
  $('#lista').innerHTML =
    L0.length && !l.length
      ? '<div class="info">Nenhuma ficha encontrada para essa busca.</div>'
      : l.length
        ? l
            .map(f => {
              const c = ehCpr(f) ? null : calcula(f);
              return (
                `<div class="card fc${podeArr ? ' temdrag' : ''}" data-a="abrir" data-id="${esc(f.id)}" role="button" tabindex="0" style="--cf:` +
                `${corFicha(f)}">` +
                (podeArr
                  ? `<span class="fcdrag" data-a="nada" data-drag="${esc(f.id)}" title="Arraste para reordenar" aria-label="Arrastar ${esc(f.nome || 'ficha')}">⠿</span>`
                  : '') +
                `<button` +
                ` class="fcmenu" data-a="fcmenu" data-id="${esc(f.id)}" aria-label="Ações de ${esc(f.nome || 'ficha')}" title="Duplicar, exportar, apagar…">⋯</button>` +
                (`<div class="fci">${avatarFicha(f)}<div><h3>${esc(f.nome || 'Sem nome')}</h3><div class="meta">` +
                  (ehCpr(f)
                    ? esc(cpLinha(f))
                    : esc(linhaDasClasses(f)) + '<br>' + esc([(especieDe(f) || {}).n, (antecedenteDe(f) || {}).n].filter(Boolean).join(' · '))) +
                  `</div>`) +
                `</div></div>${ehCpr(f) ? cpVidaHTML(f) : vidaHTML(f, c)}</div>`
              );
            })
            .join('')
        : modoDoSite() === 'sw5e'
          ? '<div class="info">Nenhuma ficha de SW5e ainda. Toque em <b>Nova ficha</b> para criar o seu primeiro herói da galáxia.</div>'
          : modoDoSite() === 'cpr'
            ? '<div class="info">Nenhuma ficha de Cyberpunk RED ainda. Toque em <b>Nova ficha</b> ' + 'para criar o seu primeiro edgerunner.</div>'
            : '<div class="info">Nenhuma ficha ainda. Toque em <b>Nova ficha</b> para forjar seu ' +
              'primeiro personagem, ou abra a ficha de exemplo para explorar.</div>';
  if (fora.length)
    $('#lista').insertAdjacentHTML(
      'beforeend',
      `<div class="card" style="border-style:dashed"><h3>Neste aparelho, fora da sua conta</h3><p class="mute" style="font-size:13px;margin:4px` +
        (` 0 8px">Estas fichas estão guardadas só neste navegador e não são enviadas para a sua conta. Se alguma não for sua, tire deste aparelho.</p>` +
          fora
            .map(
              f =>
                `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;padding:6px 0;border-top:1px solid var(--line)">` +
                `<span style="flex:1;min-width:140px;overflow-wrap:anywhere"><b>${esc(f.nome || 'Sem nome')}</b><br><small class="mute">${esc(linhaDasClasses(f))}</small>` +
                `</span><button class="btn ghost sm" data-a="foraenv" data-id="${esc(f.id)}">É minha: enviar para a conta</button>` +
                `<button class="btn ghost sm" data-a="foradel" data-id="${esc(f.id)}">Tirar deste aparelho</button></div>`
            )
            .join('') +
          `</div>`)
    );
}
