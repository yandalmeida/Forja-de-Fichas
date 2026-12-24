/* ---------- Pastas da Oficina: grupos e pastas para organizar as criações (ex.: Mesa do Dragão / Goblins) ----------
   As pastas vazias ficam em PF.ofP[tipo] (vai para a conta com o perfil); cada criação guarda o caminho em h.pasta ('Grupo/Pasta'). */
function filtraMonstrosDoToken() {
  const q = semAc(($('#tk-mq') || {}).value || '').trim(),
    p = ($('#tk-mp') || {}).value || '';
  document
    .querySelectorAll('#tk-ml [data-a=mptokmon]')
    .forEach(b => (b.hidden = (!!q && !b.dataset.n.includes(q)) || (!!p && b.dataset.p !== p && !b.dataset.p.startsWith(p + '/'))));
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
function pastasDoTipo(tp) {
  const S = new Set(((PF.ofP || {})[tp] || []).filter(Boolean));
  Object.values(HB).forEach(h => {
    if (h && !h.deleted && h.tipo === tp && h.pasta) {
      const p = String(h.pasta).split('/');
      for (let i = 1; i <= p.length; i++) S.add(p.slice(0, i).join('/'));
    }
  });
  return [...S].sort((a, b) => a.localeCompare(b, 'pt'));
}
const cartaoDaOficinaHTML = h =>
  `<div class="card fc" draggable="true" data-ofid="${esc(h.id)}" data-a="${h.tipo === 'mon' ? 'monver' : 'hbedit'}" data-id="${esc(h.id)}"` +
  (` role="button" tabindex="0"` +
    (ofTipo === 'mon' || ofTipo === 'tok' ? ' style="display:flex;gap:12px;align-items:center;justify-content:flex-start"' : '') +
    `>` +
    (ofTipo === 'mon' || (ofTipo === 'tok' && okImg(h.img))
      ? `<img src="${okImg(h.img) || tkaMon(h, 112) || ''}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;flex:none">`
      : '') +
    `<button`) +
  ` class="fcmenu ofdel" data-a="ofapagar" data-id="${esc(h.id)}" title="Apagar" aria-label="Apagar ${esc(h.nome || '')}">🗑</button>` +
  (`<button class="fcmenu ofmv" data-a="ofmover" data-id="${esc(h.id)}" title="Mover para uma pasta" aria-label="Mover ${esc(h.nome || '')} para` +
    (` uma pasta">📁</button>` +
      (SBuser && remote
        ? `<button class="fcmenu" data-a="crshare" data-id="${esc(h.id)}" title="Compartilhar" aria-label="Compartilhar ${esc(h.nome || '')}"` +
          `${h.compartilhada ? ' style="color:var(--acc)"' : ''}>🔗</button>`
        : '') +
      `<div>`)) +
  (`<h3 style="margin-bottom:4px">${esc(h.nome || 'Sem nome')}</h3>` +
    (h.compartilhada || (h.origem && h.origem.n)
      ? `<div class="meta">${[h.compartilhada ? 'Compartilhado' : '', h.origem && h.origem.n ? 'de ' + esc(h.origem.n) : ''].filter(Boolean).join(' · ')}</div>`
      : '') +
    `<div` +
    ` class="meta">${esc(
      (() => {
        try {
          return descricaoDaCriacao(h);
        } catch (e) {
          return '';
        }
      })()
    )}</div>`) +
  `</div></div>`;
function quantasNaPasta(l, p) {
  return l.filter(h => h.pasta === p || String(h.pasta || '').startsWith(p + '/')).length;
}
function pastaDaOficinaHTML(l, p, P, nv) {
  const nm = p.split('/').pop(),
    fe = PASTAS_FECHADAS.has(ofTipo + '|' + p),
    sub = P.filter(q => q.startsWith(p + '/') && q.split('/').length === p.split('/').length + 1),
    it = l.filter(h => h.pasta === p);
  return (
    `<section class="ofpa${nv ? ' sub' : ''}" data-ofp="${esc(p)}"><header class="ofph" data-ofdrop="${esc(p)}">` +
    (`<button class="ofpt" data-a="ofpto" data-v="${esc(p)}" aria-expanded="${!fe}"><span class="car" aria-hidden="true">${fe ? '▸' : '▾'}</span>📁` +
      ` <b>${esc(nm)}</b>`) +
    (`<i>${quantasNaPasta(l, p)}</i>${nv ? '' : '<small class="mute">grupo</small>'}</button><span class="ofpac"><button class="btn sm ghost" data-a="ofpnova"` +
      ` data-v="${esc(p)}" title="Nova pasta dentro de ${esc(nm)}">+ Pasta</button>`) +
    `<button class="x" data-a="ofpren" data-v="${esc(p)}" title="Renomear" aria-label="Renomear ${esc(nm)}">✎</button>` +
    `<button class="x" data-a="ofpdel" data-v="${esc(p)}" title="Apagar a pasta (as criações voltam para fora)" aria-label="Apagar ${esc(nm)}">🗑</button>` +
    (`</span></header>
 ` +
      (fe
        ? ''
        : `<div class="ofpc">${sub.map(q => pastaDaOficinaHTML(l, q, P, nv + 1)).join('')}` +
          (it.length
            ? `<div class="list">${it.map(cartaoDaOficinaHTML).join('')}</div>`
            : sub.length
              ? ''
              : '<p class="mute ofvaz">Pasta vazia. Arraste criações para cá ou use o 📁 de cada uma.</p>') +
          `</div>`) +
      `</section>`)
  );
}
function arvoreDaOficinaHTML(l) {
  const P = pastasDoTipo(ofTipo),
    raiz = P.filter(p => !p.includes('/')),
    solto = l.filter(h => !h.pasta || !P.includes(h.pasta));
  return (
    (P.length ? `<div class="ofarv">${raiz.map(p => pastaDaOficinaHTML(l, p, P, 0)).join('')}</div>` : '') +
    (solto.length
      ? (P.length ? `<h4 class="ofsol" data-ofdrop="">Fora das pastas <i>${solto.length}</i></h4>` : '') +
        `<div class="list" data-ofdrop="">${solto.map(cartaoDaOficinaHTML).join('')}</div>`
      : '')
  );
}
function moverParaPasta(id, p) {
  const h = HB[id];
  if (!h || (h.pasta || '') === p) return;
  if (p) h.pasta = p;
  else delete h.pasta;
  h.updatedAt = Date.now();
  persistHB();
  pushHB(id);
}
function nomeDePasta(n) {
  return String(n || '')
    .replace(/[\/]/g, '-')
    .trim()
    .slice(0, 60);
}
function mudaPastasDoPerfil(tp, fn) {
  PF.ofP = PF.ofP || {};
  PF.ofP[tp] = fn([...(PF.ofP[tp] || [])]);
  PFsalva();
}
document.addEventListener('dragstart', e => {
  const c = e.target.closest && e.target.closest('[data-ofid]');
  if (c && e.dataTransfer) {
    e.dataTransfer.setData('text/x-ofid', c.dataset.ofid);
    e.dataTransfer.effectAllowed = 'move';
    c.classList.add('arr');
  }
});
document.addEventListener('dragend', e => {
  document.querySelectorAll('[data-ofid].arr,.ofalvo').forEach(x => x.classList.remove('arr', 'ofalvo'));
});
document.addEventListener('dragover', e => {
  const z = e.target.closest && e.target.closest('[data-ofdrop]');
  if (z && e.dataTransfer && [...e.dataTransfer.types].includes('text/x-ofid')) {
    e.preventDefault();
    document.querySelectorAll('.ofalvo').forEach(x => x !== z && x.classList.remove('ofalvo'));
    z.classList.add('ofalvo');
  }
});
document.addEventListener('drop', e => {
  const z = e.target.closest && e.target.closest('[data-ofdrop]');
  if (!z || !e.dataTransfer) return;
  const id = e.dataTransfer.getData('text/x-ofid');
  if (!id) return;
  e.preventDefault();
  moverParaPasta(id, z.dataset.ofdrop);
  renderOficina();
});
function renderOficina() {
  if (modoSis() === 'cpr') return cpOficina();
  tiposDoModo();
  const sw = modoSis() === 'sw5e';
  const l = Object.values(HB)
    .filter(h => h && !h.deleted && h.tipo === ofTipo && hbDoModo(h))
    .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || '')));
  const nova = ['Magia', 'Subclasse', 'Arma', 'Armadura', 'Tabela', 'Raça/espécie', 'Espécie'].includes(TIPOS[ofTipo][0]),
    cria =
      `<button class="btn pri" data-a="hbnovo">+ ${nova ? 'Nova' : 'Novo'} ${TIPOS[ofTipo][0].toLowerCase()}</button>` +
      (ofTipo === 'mon' && Object.keys(srdm()).length ? `<button class="btn" data-a="srdcat">📖 ${nomeDoBestiario()}</button>` : '') +
      (ofTipo === 'tok' ? '<button class="btn" data-a="tkgof">🧩 Começar de um genérico</button>' : '');
  const qt = k => Object.values(HB).filter(h => h && !h.deleted && h.tipo === k && hbDoModo(h)).length,
    OK_ = GRUPOS_DA_OFICINA.map(([g, ks]) => [sw && g === 'Magia e equipamento' ? 'Poderes e equipamento' : g, ks.filter(k => TIPOS[k])]);
  $('#v-oficina').innerHTML =
    `<section class="sum"><div><h1>Oficina${sw ? ' da galáxia' : ''}</h1><div class="sub">` +
    (sw
      ? 'Crie conteúdo próprio de SW5e e use nas suas fichas e mesas de SW5e. Tudo fica salvo na sua conta.'
      : 'Crie conteúdo próprio e use nas suas fichas e mesas. Tudo fica salvo na sua conta.') +
    `</div>` +
    (`</div><div class="row"><a class="btn" href="#inicio">← Início</a></div></section>
 <div class="ofg"><nav class="ofn" aria-label="O que` +
      (` criar">` +
        OK_.map(
          ([g, ks]) =>
            `<h4>${g}</h4>` +
            ks
              .map(
                k =>
                  `<button data-a="oftipo" data-v="${k}" class="${ofTipo === k ? 'on' : ''}"${ofTipo === k ? ' aria-current="page"' : ''}>` +
                  `<span class="ic">${TEXTOS_DOS_TIPOS[k][0]}</span>${TIPOS[k][1]}${qt(k) ? `<i>${qt(k)}</i>` : ''}</button>`
              )
              .join('')
        ).join('') +
        `</nav>
`) +
      ` <div>`) +
    (`<div class="ofs"><label for="of-s">O que você quer criar</label><select id="of-s" data-ofs>` +
      OK_.map(
        ([g, ks]) =>
          `<optgroup label="${g}">` +
          ks.map(k => `<option value="${k}"${ofTipo === k ? ' selected' : ''}>${TIPOS[k][1]}${qt(k) ? ' (' + qt(k) + ')' : ''}</option>`).join('') +
          `</optgroup>`
      ).join('') +
      `</select>`) +
    (`</div>
 ` +
      (l.length || pastasDoTipo(ofTipo).length
        ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px">${cria}<button class="btn" data-a="ofpnova" data-v="">📁 Novo grupo</button></div>`
        : '') +
      `${ofTipo === 'tok' ? ftokHTML() : ''}
` +
      (` ` +
        `${l.length || pastasDoTipo(ofTipo).length ? arvoreDaOficinaHTML(l) : `<div class="ofv"><h2>${TEXTOS_DOS_TIPOS[ofTipo][1]}</h2><p>${TEXTOS_DOS_TIPOS[ofTipo][2]}</p><div class="row" style="gap:8px;flex-wrap:wrap">` + `${cria}</div></div>`}</div>`)) +
    (sw
      ? `</div><figure class="frase" aria-hidden="true"><blockquote>“Todo droide de combate começou como um rascunho.”</blockquote>` +
        `<figcaption>Ditado de oficina</figcaption></figure>`
      : `</div><figure class="frase" aria-hidden="true"><blockquote>“Combar, eu gosto de combar.”</blockquote>` + `<figcaption>Cp.</figcaption></figure>`);
  fonteVem(FONTES.find(x => x[0] === 'pena'));
}
