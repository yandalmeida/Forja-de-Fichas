/* ---------- Pastas da Oficina: grupos e pastas para organizar as criações (ex.: Mesa do Dragão / Goblins) ----------
   As pastas vazias ficam em PERFIL.ofP[tipo] (vai para a conta com o perfil); cada criação guarda o caminho em h.pasta ('Grupo/Pasta'). */
function filtraMonstrosDoToken() {
  const q = tiraAcentos(($('#tk-mq') || {}).value || '').trim(),
    valor = ($('#tk-mp') || {}).value || '';
  document
    .querySelectorAll('#tk-ml [data-a=mptokmon]')
    .forEach(b => (b.hidden = (!!q && !b.dataset.n.includes(q)) || (!!valor && b.dataset.p !== valor && !b.dataset.p.startsWith(valor + '/'))));
}
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'tk-mp') filtraMonstrosDoToken();
});
const PASTAS_FECHADAS = (() => {
  try {
    return new Set(JSON.parse(localStorage.getItem('forja.ofFecha') || '[]'));
  } catch (e) {
    return new Set();
  }
})();
function pastasDoTipo(tipo) {
  const S = new Set(((PERFIL.ofP || {})[tipo] || []).filter(Boolean));
  Object.values(CRIACOES).forEach(h => {
    if (h && !h.deleted && h.tipo === tipo && h.pasta) {
      const p = String(h.pasta).split('/');
      for (let i = 1; i <= p.length; i++) S.add(p.slice(0, i).join('/'));
    }
  });
  return [...S].sort((a, b) => a.localeCompare(b, 'pt'));
}
const cartaoDaOficinaHTML = criacao =>
  `<div class="card fc" draggable="true" data-ofid="${esc(criacao.id)}"` +
  ` data-a="${criacao.tipo === 'mon' ? 'monver' : 'hbedit'}" data-id="${esc(criacao.id)}"` +
  (tipoNaOficina === 'mon' || tipoNaOficina === 'tok' ? ' style="display:flex;gap:12px;align-items:center;justify-content:flex-start"' : '') +
  `>` +
  (tipoNaOficina === 'mon' || (tipoNaOficina === 'tok' && imagemSegura(criacao.img))
    ? `<img src="` +
      (imagemSegura(criacao.img) || arteDoMonstro(criacao, 112) || '') +
      `" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;flex:none">`
    : '') +
  `<button class="fcmenu ofdel" data-a="ofapagar" data-id="${esc(criacao.id)}" title="Apagar"` +
  ` aria-label="Apagar ${esc(criacao.nome || '')}">🗑</button>` +
  `<button class="fcmenu ofmv" data-a="ofmover" data-id="${esc(criacao.id)}" title="Mover para uma pasta"` +
  ` aria-label="Mover ${esc(criacao.nome || '')} para uma pasta">📁</button>` +
  (usuarioLogado && nuvemDasFichas
    ? `<button class="fcmenu" data-a="crshare" data-id="${esc(criacao.id)}" title="Compartilhar"` +
      ` aria-label="Compartilhar ${esc(criacao.nome || '')}"${criacao.compartilhada ? ' style="color:var(--acc)"' : ''}>🔗` +
      `</button>`
    : '') +
  `<div><h3 style="margin-bottom:4px">${botaoDoCartao(criacao.nome)}</h3>` +
  (criacao.compartilhada || (criacao.origem && criacao.origem.n)
    ? `<div class="meta">` +
      [criacao.compartilhada ? 'Compartilhado' : '', criacao.origem && criacao.origem.n ? 'de ' + esc(criacao.origem.n) : ''].filter(Boolean).join(' · ') +
      `</div>`
    : '') +
  `<div class="meta">` +
  esc(
    (() => {
      try {
        return descricaoDaCriacao(criacao);
      } catch (e) {
        return '';
      }
    })()
  ) +
  `</div></div></div>`;
function quantasNaPasta(l, p) {
  return l.filter(h => h.pasta === p || String(h.pasta || '').startsWith(p + '/')).length;
}
function pastaDaOficinaHTML(lista, pasta, pastas, nv) {
  const nome = pasta.split('/').pop(),
    fe = PASTAS_FECHADAS.has(tipoNaOficina + '|' + pasta),
    sub = pastas.filter(q => q.startsWith(pasta + '/') && q.split('/').length === pasta.split('/').length + 1),
    it = lista.filter(h => h.pasta === pasta);
  return (
    `<section class="ofpa${nv ? ' sub' : ''}" data-ofp="${esc(pasta)}"><header class="ofph" data-ofdrop="${esc(pasta)}">` +
    `<button class="ofpt" data-a="ofpto" data-v="${esc(pasta)}" aria-expanded="${!fe}">` +
    `<span class="car" aria-hidden="true">${fe ? '▸' : '▾'}</span>📁 <b>${esc(nome)}</b>` +
    `<i>${quantasNaPasta(lista, pasta)}</i>${nv ? '' : '<small class="mute">grupo</small>'}</button><span class="ofpac">` +
    `<button class="btn sm ghost" data-a="ofpnova" data-v="${esc(pasta)}"` +
    ` title="Nova pasta dentro de ${esc(nome)}">+ Pasta</button>` +
    `<button class="x" data-a="ofpren" data-v="${esc(pasta)}" title="Renomear" aria-label="Renomear ${esc(nome)}">✎</button>` +
    `<button class="x" data-a="ofpdel" data-v="${esc(pasta)}" title="Apagar a pasta (as criações voltam para fora)"` +
    ` aria-label="Apagar ${esc(nome)}">🗑</button></span></header>\n ` +
    (fe
      ? ''
      : `<div class="ofpc">${sub.map(q => pastaDaOficinaHTML(lista, q, pastas, nv + 1)).join('')}` +
        (it.length
          ? `<div class="list">${it.map(cartaoDaOficinaHTML).join('')}</div>`
          : sub.length
            ? ''
            : '<p class="mute ofvaz">Pasta vazia. Arraste criações para cá ou use o 📁 de cada uma.</p>') +
        `</div>`) +
    `</section>`
  );
}
function arvoreDaOficinaHTML(l) {
  const P = pastasDoTipo(tipoNaOficina),
    raiz = P.filter(p => !p.includes('/')),
    solto = l.filter(h => !h.pasta || !P.includes(h.pasta));
  return `${P.length ? `<div class="ofarv">${raiz.map(p => pastaDaOficinaHTML(l, p, P, 0)).join('')}</div>` : ''}${
    solto.length
      ? (P.length ? `<h4 class="ofsol" data-ofdrop="">Fora das pastas <i>${solto.length}</i></h4>` : '') +
        `<div class="list" data-ofdrop="">${solto.map(cartaoDaOficinaHTML).join('')}</div>`
      : ''
  }`;
}
function moverParaPasta(id, p) {
  const criacao = CRIACOES[id];
  if (!criacao || (criacao.pasta || '') === p) return;
  if (p) criacao.pasta = p;
  else delete criacao.pasta;
  criacao.updatedAt = Date.now();
  gravaCriacoes();
  enviaCriacao(id);
}
function nomeDePasta(n) {
  return String(n || '')
    .replace(/[\/]/g, '-')
    .trim()
    .slice(0, 60);
}
function mudaPastasDoPerfil(tp, fn) {
  PERFIL.ofP = PERFIL.ofP || {};
  PERFIL.ofP[tp] = fn([...(PERFIL.ofP[tp] || [])]);
  guardaPerfil();
}
document.addEventListener('dragstart', evento => {
  const elemento = evento.target.closest && evento.target.closest('[data-ofid]');
  if (elemento && evento.dataTransfer) {
    evento.dataTransfer.setData('text/x-ofid', elemento.dataset.ofid);
    evento.dataTransfer.effectAllowed = 'move';
    elemento.classList.add('arr');
  }
});
document.addEventListener('dragend', e => {
  document.querySelectorAll('[data-ofid].arr,.ofalvo').forEach(x => x.classList.remove('arr', 'ofalvo'));
});
document.addEventListener('dragover', evento => {
  const elemento = evento.target.closest && evento.target.closest('[data-ofdrop]');
  if (elemento && evento.dataTransfer && [...evento.dataTransfer.types].includes('text/x-ofid')) {
    evento.preventDefault();
    document.querySelectorAll('.ofalvo').forEach(x => x !== elemento && x.classList.remove('ofalvo'));
    elemento.classList.add('ofalvo');
  }
});
document.addEventListener('drop', evento => {
  const elemento = evento.target.closest && evento.target.closest('[data-ofdrop]');
  if (!elemento || !evento.dataTransfer) return;
  const id = evento.dataTransfer.getData('text/x-ofid');
  if (!id) return;
  evento.preventDefault();
  moverParaPasta(id, elemento.dataset.ofdrop);
  desenhaOficina();
});
function desenhaOficina() {
  if (modoDoSite() === 'cpr') return cpOficina();
  tiposDoModo();
  const sw = modoDoSite() === 'sw5e';
  const lista = Object.values(CRIACOES)
    .filter(h => h && !h.deleted && h.tipo === tipoNaOficina && criacaoDoModo(h))
    .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || '')));
  const nova = ['Magia', 'Subclasse', 'Arma', 'Armadura', 'Tabela', 'Raça/espécie', 'Espécie'].includes(TIPOS[tipoNaOficina][0]),
    cria =
      `<button class="btn pri" data-a="hbnovo">+ ${nova ? 'Nova' : 'Novo'} ${TIPOS[tipoNaOficina][0].toLowerCase()}</button>` +
      (tipoNaOficina === 'mon' && Object.keys(monstrosDoModo()).length ? `<button class="btn" data-a="srdcat">📖 ${nomeDoBestiario()}</button>` : '') +
      (tipoNaOficina === 'mon' ? '<button class="btn" data-a="chefenovo">👑 Criar chefe</button>' : '') +
      (tipoNaOficina === 'tok' ? '<button class="btn" data-a="tkgof">🧩 Começar de um genérico</button>' : '');
  const quantidade = k => Object.values(CRIACOES).filter(h => h && !h.deleted && h.tipo === k && criacaoDoModo(h)).length,
    grupos = GRUPOS_DA_OFICINA.map(([g, ks]) => [sw && g === 'Magia e equipamento' ? 'Poderes e equipamento' : g, ks.filter(k => TIPOS[k])]);
  $('#v-oficina').innerHTML =
    `<section class="sum"><div><h1>Oficina${sw ? ' da galáxia' : ''}</h1><div class="sub">` +
    (sw
      ? 'Crie conteúdo próprio de SW5e e use nas suas fichas e mesas de SW5e. Tudo fica salvo na sua conta.'
      : 'Crie conteúdo próprio e use nas suas fichas e mesas. Tudo fica salvo na sua conta.') +
    `</div></div><div class="row"><a class="btn" href="#inicio">← Início</a></div></section>\n ` +
    `<div class="ofg"><nav class="ofn" aria-label="O que criar">` +
    grupos
      .map(
        ([g, ks]) =>
          `<h4>${g}</h4>` +
          ks
            .map(
              k =>
                `<button data-a="oftipo" data-v="${k}"` +
                ` class="${tipoNaOficina === k ? 'on' : ''}"${tipoNaOficina === k ? ' aria-current="page"' : ''}>` +
                `<span class="ic">${TEXTOS_DOS_TIPOS[k][0]}</span>${TIPOS[k][1]}${quantidade(k) ? `<i>${quantidade(k)}</i>` : ''}` +
                `</button>`
            )
            .join('')
      )
      .join('') +
    `</nav>\n <div><div class="ofs"><label for="of-s">O que você quer criar</label><select id="of-s" data-ofs>` +
    grupos
      .map(
        ([g, ks]) =>
          `<optgroup label="${g}">` +
          ks
            .map(k => `<option value="${k}"${tipoNaOficina === k ? ' selected' : ''}>${TIPOS[k][1]}${quantidade(k) ? ' (' + quantidade(k) + ')' : ''}</option>`)
            .join('') +
          `</optgroup>`
      )
      .join('') +
    `</select></div>\n ` +
    (lista.length || pastasDoTipo(tipoNaOficina).length
      ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px">${cria}` +
        `<button class="btn" data-a="ofpnova" data-v="">📁 Novo grupo</button></div>`
      : '') +
    `${tipoNaOficina === 'tok' ? tokenDaFichaHTML() : ''}\n ` +
    (lista.length || pastasDoTipo(tipoNaOficina).length
      ? arvoreDaOficinaHTML(lista)
      : `<div class="ofVazio"><div class="ofv"><h2>${TEXTOS_DOS_TIPOS[tipoNaOficina][1]}</h2>` +
        `<p>${TEXTOS_DOS_TIPOS[tipoNaOficina][2]}</p>` +
        `<div class="row" style="gap:8px;flex-wrap:wrap">${cria}</div></div>${exemploDaOficinaHTML(tipoNaOficina)}</div>`) +
    `</div>` +
    (sw
      ? `</div><figure class="frase" aria-hidden="true">` +
        `<blockquote>“Todo droide de combate começou como um rascunho.”</blockquote>` +
        `<figcaption>Ditado de oficina</figcaption></figure>`
      : `</div><figure class="frase" aria-hidden="true"><blockquote>“Combar, eu gosto de combar.”</blockquote><figcaption>Cp.</figcaption></figure>`);
  carregaFonte(FONTES.find(x => x[0] === 'pena'));
}
