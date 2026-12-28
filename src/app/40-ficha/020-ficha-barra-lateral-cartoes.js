const CARTOES_RECOLHIDOS = (() => {
  try {
    return new Set(JSON.parse(localStorage.getItem('forja.cardMin') || '[]'));
  } catch (e) {
    return new Set();
  }
})();
const chaveDoCartao = el => {
  const h = el.querySelector(':scope>h3');
  return h ? abaDaFicha + '|' + ((h.childNodes[0] && h.childNodes[0].textContent) || h.textContent).trim().slice(0, 40) : '';
};
const cartoesAbertos = (() => {
  try {
    return new Set(JSON.parse(localStorage.getItem('forja.cardAbre') || '[]'));
  } catch (e) {
    return new Set();
  }
})();
const CARTOES_FECHADOS_NO_CELULAR = new Set(['combate|Pontos de Vida', 'geral|Atributos']),
  largo = () => matchMedia('(min-width:1180px)').matches;
/* com 0 PV o cartão de Pontos de Vida abre sozinho: é nele que ficam os testes contra a morte */
const caido = () => {
  const f = fichaAberta();
  return !!f && !ehCpr(f) && f.pv && +f.pv.atual <= 0;
};
const cardMinDe = k =>
  k === 'combate|Pontos de Vida' && caido() ? false : CARTOES_RECOLHIDOS.has(k) || (CARTOES_FECHADOS_NO_CELULAR.has(k) && largo() && !cartoesAbertos.has(k));
function linhaDoCartao(k) {
  const ficha = fichaAberta();
  if (!ficha) return '';
  const c = calcula(ficha);
  if (k === 'combate|Pontos de Vida') return ficha.pv.atual + '/' + c.pv + ' PV' + (+ficha.pv.temp ? ' (+' + ficha.pv.temp + ')' : '');
  if (k === 'geral|Atributos') return ATRIBUTOS.map(a => SIGLA_DO_ATRIBUTO[a] + ' ' + c.at[a]).join(' · ');
  return '';
}
function cardsMin(raiz) {
  if (!raiz) return;
  raiz.querySelectorAll('.card').forEach(el => {
    const k = chaveDoCartao(el);
    if (!k) return;
    el.classList.add('rcl');
    const m = cardMinDe(k);
    el.classList.toggle('min', m);
    const elemento = el.querySelector(':scope>h3'),
      rs = linhaDoCartao(k);
    if (elemento && rs && !elemento.querySelector('.cres')) {
      const s = document.createElement('span');
      s.className = 'cres';
      s.textContent = rs;
      elemento.appendChild(s);
    }
  });
}
document.addEventListener('click', e => {
  const h3 = e.target.closest && e.target.closest('#v-ficha .card.rcl>h3');
  if (!h3 || e.target.closest('button,a,input,select,label')) return;
  const el = h3.parentElement,
    k = chaveDoCartao(el);
  if (!k) return;
  if (cardMinDe(k)) {
    CARTOES_RECOLHIDOS.delete(k);
    if (CARTOES_FECHADOS_NO_CELULAR.has(k)) cartoesAbertos.add(k);
  } else {
    CARTOES_RECOLHIDOS.add(k);
    cartoesAbertos.delete(k);
  }
  el.classList.toggle('min', cardMinDe(k));
  try {
    localStorage.setItem('forja.cardMin', JSON.stringify([...CARTOES_RECOLHIDOS]));
    localStorage.setItem('forja.cardAbre', JSON.stringify([...cartoesAbertos]));
  } catch (x) {}
});

/* filtros da ficha: busca nas características (buscaDeCaracteristicas) e na lista de magias (filtroDeMagias) — escondem linhas já desenhadas */
let buscaDeCaracteristicas = '',
  filtroDeMagias = { q: '', k: '' };
/* o nome oficial em inglês embaixo de cada característica, traço e talento (para quem joga com os livros em inglês); vem de mod/ingles */
function mostraNomesEmIngles(elemento) {
  modulo('ingles')
    .then(M => M.poeNomesEmInglesNaFicha(elemento))
    .catch(() => {});
}
function filtraCaracteristicas() {
  const busca = tiraAcentos(buscaDeCaracteristicas.toLowerCase().trim()),
    elemento = $('#v-ficha');
  if (!elemento) return;
  elemento.querySelectorAll('.flmain .ft').forEach(x => {
    // "Sentinel" acha o talento Sentinela; "Rage" e "Darkvision" acham a característica e o traço pelo nome em negrito
    const nome = (x.querySelector('b') || {}).textContent || '';
    const ingles = !busca
      ? ''
      : x.dataset.tk
        ? nomeEmInglesNaBusca('talento', x.dataset.tk, filtraCaracteristicas)
        : nomeEmInglesNaBusca('caracteristica', nome, filtraCaracteristicas);
    x.hidden = !!busca && !tiraAcentos((x.textContent + ' ' + ingles).toLowerCase()).includes(busca);
  });
  elemento.querySelectorAll('.flmain .card').forEach(c => {
    const L = c.querySelectorAll('.ft');
    if (L.length) c.hidden = !!busca && [...L].every(x => x.hidden);
  });
}
function magiaFiltra() {
  const elemento = $('#v-ficha');
  if (!elemento) return;
  const busca = tiraAcentos(filtroDeMagias.q.toLowerCase().trim()),
    k = filtroDeMagias.k,
    c = [...elemento.querySelectorAll('.flmain .card')].find(x => x.querySelector('[data-a=infomag]'));
  if (!c) return;
  c.querySelectorAll('.wp').forEach(w => {
    const nm = tiraAcentos(((w.querySelector('.rl2') || w).textContent + ' ' + (w.dataset.en || '')).toLowerCase()),
      pr = !w.querySelector('[data-a=prep]') || w.querySelector('[data-a=prep].p1,[data-a=prep].p2'),
      tp = (w.querySelector('.rl2 small') || {}).textContent || '';
    w.hidden = (!!busca && !nm.includes(busca)) || (k === 'prep' && !pr) || (k && k !== 'prep' && !new RegExp('^' + k, 'i').test(tp));
  });
  c.querySelectorAll('.wp').forEach(() => {});
  [...c.querySelectorAll(':scope>div')].forEach(g => {
    const L = g.querySelectorAll('.wp');
    if (L.length) g.hidden = [...L].every(w => w.hidden);
  });
}
document.addEventListener('input', evento => {
  if (evento.target.id === 'ft-q') {
    buscaDeCaracteristicas = evento.target.value;
    filtraCaracteristicas();
  } else if (evento.target.id === 'mg-q') {
    filtroDeMagias.q = evento.target.value;
    magiaFiltra();
  }
});
document.addEventListener('click', e => {
  const p = e.target.closest && e.target.closest('#v-ficha .semdesc .ft p');
  if (p && !e.target.closest('button,a')) {
    act.togdesc(p);
  }
});
function ladoDaFichaHTML(ficha, contas) {
  const p = Math.max(0, Math.min(100, contas.pv ? (ficha.pv.atual / contas.pv) * 100 : 0)),
    rs = recursosDaFicha(ficha, contas).filter(r => r.max > 0),
    mv = String(contas.desl).replace('.', ',');
  return (
    `<aside class="flado" aria-label="Resumo de ${esc(ficha.nome || '')}">\n <div class="fl-b fl-pv">` +
    `<div class="row" style="justify-content:space-between;align-items:baseline">` +
    `<small>Pontos de Vida</small>${+ficha.pv.temp ? `<em>+${+ficha.pv.temp} temp.</em>` : ''}</div>` +
    `<b class="fl-pvn">${ficha.pv.atual}<span>/${contas.pv}</span></b><i class="fl-bar">` +
    `<u class="${p <= 25 ? 'pessimo' : p <= 50 ? 'mal' : ''}" style="width:${p}%"></u></i>\n ` +
    (soLeitura && ficha.id === ID_SO_LEITURA
      ? ''
      : `<div class="fl-hp">` +
        `<input class="fl-v" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">` +
        `<button class="btn sm" data-a="flhp" data-v="d" style="color:var(--acc)">Dano</button>` +
        `<button class="btn sm" data-a="flhp" data-v="c" style="color:var(--ok)">Cura</button>` +
        `<button class="btn sm" data-a="flhp" data-v="t" title="PV temporários">Temp</button></div>` +
        `<div class="fl-desc"><button class="btn sm" data-a="curto">Descanso curto</button>` +
        `<button class="btn sm" data-a="longo">Descanso longo</button></div>`) +
    `</div>\n <div class="fl-st"><div><small>CA</small><b>${contas.ca}</b></div>` +
    `<button data-a="ini"><small>Inic.</small><b>${comSinal(contas.ini)}</b></button>` +
    `<div><small>Desl.</small><b>${mv}<i>m</i></b></div>` +
    `<button data-a="fichatam" title="Mudar o tamanho"><small>Tam.</small>` +
    `<b class="fl-tam">${esc(tamanhoDoPersonagemTx(ficha))}</b></button>` +
    `<div><small>Prof.</small><b>${comSinal(contas.pb)}</b></div>` +
    `<div title="Percepção passiva"><small>Pass.</small><b>${contas.pas}</b></div>` +
    (ficha.conc ? `<div class="fl-conc" title="Concentrando"><small>Conc.</small><b>●</b></div>` : '') +
    `</div>\n <div class="fl-b"><h4>Atributos <small>teste · salv.</small></h4>` +
    ATRIBUTOS.map(
      a =>
        `<div class="fl-at"><span>${NOME_DO_ATRIBUTO[a]}</span>` +
        `<button data-a="chk" data-v="${a}" aria-label="Teste de ${NOME_DO_ATRIBUTO[a]}">${comSinal(contas.m[a])}</button>` +
        `<button data-a="svr" data-v="${a}" class="${ficha.saves && ficha.saves[a] ? 'pr' : ''}"` +
        ` aria-label="Salvaguarda de ${NOME_DO_ATRIBUTO[a]}">${comSinal(contas.sv[a])}</button></div>`
    ).join('') +
    `</div>\n ` +
    (rs.length
      ? `<div class="fl-b"><h4>Recursos</h4>` +
        rs
          .map(recurso => {
            const u = Math.min(recurso.max, +(ficha.res[recurso.id] || 0)),
              left = recurso.max - u;
            return (
              `<div class="fl-rs"><span title="` +
              esc([recurso.info, recurso.rest ? TEXTO_DA_RECARGA[recurso.rest] : ''].filter(Boolean).join(' · ')) +
              `">${esc(recurso.n)}</span>` +
              (recurso.max <= 6 && !recurso.pool
                ? `<span class="pips">` +
                  Array.from(
                    { length: recurso.max },
                    (_, j) =>
                      `<button class="pip ${j < u ? 'used' : ''}" data-a="res" data-k="${recurso.id}" data-v="${j}" aria-label="${esc(recurso.n)} ${j + 1}"></button>`
                  ).join('') +
                  `</span>`
                : `<span class="fl-n">` +
                  `<button data-a="resq" data-k="${recurso.id}" data-v="1" aria-label="Gastar ${esc(recurso.n)}">−</button>` +
                  `<b>${left}<i>/${recurso.max}</i></b>` +
                  `<button data-a="resq" data-k="${recurso.id}" data-v="-1" aria-label="Recuperar ${esc(recurso.n)}">+</button></span>`) +
              `</div>`
            );
          })
          .join('') +
        `<button class="btn sm ghost fl-mais" data-a="tab" data-v="combate">Abrir em Combate</button></div>`
      : '') +
    `\n </aside>`
  );
}
/* faixa no topo da ficha, igual nos três modos: "somente leitura · Voltar à sessão" (ficha de outra pessoa) ou
   "Em sessão · Abrir sessão" (a sua, com uma mesa aberta). Usada por desenhaFicha e pela ficha do Cyberpunk (cpDesenhaFicha). */
function faixaDaFichaHTML(ficha) {
  const caixa = conteudo =>
    `<div class="info" style="margin:12px 0;border-left:4px solid` +
    ` var(--sup);display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">${conteudo}</div>`;
  if (soLeitura && ficha.id === ID_SO_LEITURA)
    return caixa(
      `<span>👁 Ficha de ` +
        `<b>${esc(INFO_SO_LEITURA.dono || 'um amigo')}</b>, somente leitura. Você pode rolar dados, mas não editar.</span>` +
        `<button class="btn sm" data-a="versair">` +
        (INFO_SO_LEITURA.volta === 'sessao' ? 'Voltar à sessão' : 'Voltar às minhas fichas') +
        `</button>`
    );
  if (SESSAO && usuarioLogado && view !== 'sessao')
    return caixa(
      `<span>🎲 Em sessão: ` +
        `<b>${esc(SESSAO.nome)}</b>. Suas rolagens aparecem para a` +
        ` mesa${mesaSecreto ? ' (modo escondido: só o mestre vê)' : ''}.</span>` +
        `<a class="btn sm" href="#sessao">Abrir sessão</a>`
    );
  return '';
}
function poeFichaNaTela(ficha, contas, h, alvoEl) {
  if (alvoEl.id === 'fichaRapB') {
    const st = alvoEl.scrollTop;
    alvoEl.innerHTML = h;
    alvoEl.scrollTop = st;
    cabecalhoDaFichaRapida();
    if (abaDaFicha === 'carac') mostraNomesEmIngles(alvoEl);
  } else {
    alvoEl.innerHTML = h;
    cardsMin(alvoEl);
    if (abaDaFicha === 'carac') filtraCaracteristicas();
    if (abaDaFicha === 'carac') mostraNomesEmIngles(alvoEl);
    if (abaDaFicha === 'magias') magiaFiltra();
    equilibra(alvoEl);
    {
      const mr = $('#modalroot .flado');
      if (mr) mr.outerHTML = ladoDaFichaHTML(ficha, contas);
    }
  }
}
/* classe, nível e subclasse */
function linhaDaClasseHTML(ficha, classe, i) {
  return (
    `<div class="cr"><div><label>Classe</label>` +
    `<select data-cl="c" data-i="${i}" aria-label="Classe ${i + 1}">${opcoesDeClasse(ficha, classe.c)}</select></div>` +
    `<div><label>Nível</label>` +
    `<input type="number" min="1" max="20" inputmode="numeric" data-cl="n" data-i="${i}"` +
    ` aria-label="Nível na classe ${i + 1}" value="${classe.n}"></div>` +
    `<div><label>${termoDoModo('subclasse', ficha)}</label>` +
    (+classe.n >= REGRAS_DND.subNv(classe.c, ficha.sis)
      ? `<select data-cl="sk" data-i="${i}"` +
        ` aria-label="${esc(termoDoModo('subclasse', ficha))} da classe ${i + 1}` +
        `">${opcoesDeSubclasse(classe.c, classe.sk, ficha)}</select>` +
        (classe.sk === 'custom'
          ? `<input data-cl="sub" data-i="${i}" value="${esc(classe.sub || '')}" placeholder="Nome" style="margin-top:6px"` + ` aria-label="Nome da subclasse">`
          : classe.sk && REGRAS_DND.subDe(classe)
            ? `<div style="margin-top:4px">${seloHTML(REGRAS_DND.subDe(classe).pk)}</div>`
            : '')
      : `<div class="mute" style="min-height:44px;display:flex;align-items:center;font-size:14px">nível` + ` ${REGRAS_DND.subNv(classe.c, ficha.sis)}</div>`) +
    `</div>` +
    (i ? `<button class="x" data-a="rmclasse" data-v="${i}" aria-label="Remover classe">×</button>` : '<span></span>') +
    `</div>`
  );
}
/* edição e livros que aparecem nos catálogos */
function regrasDaFichaHTML(ficha) {
  return (
    `<div class="card"><h3>Regras</h3>` +
    (ehSw(ficha)
      ? `<p style="margin:0"><b>SW5e</b> ` +
        `<span class="mute">· regras do 5e (2014) com o conteúdo de Star Wars: espécies, classes, arquétipos, antecedentes,` +
        ` talentos, poderes e equipamento</span></p>${swPacotesHTML(ficha.packs, 'fpack')}`
      : ficha.sis === '2014'
        ? `<p style="margin:0"><b>D&amp;D 5e (2014)</b> ` +
          `<span class="mute">· raças, antecedentes, características e talentos da versão 2014</span>` +
          `</p>${packChips(ficha.packs, '2014', 'fpack')}`
        : `<div class="seg"><button data-a="fsis" data-v="2024" class="${ficha.sis === '2024' ? 'on' : ''}">D&amp;D 2024</button>` +
          `<button data-a="fsis" data-v="hb" class="${ficha.sis === 'hb' ? 'on' : ''}">Homebrew</button></div>\n  ` +
          (ficha.sis === '2024'
            ? `${packChips(ficha.packs, '2024', 'fpack')}`
            : `<p class="mute" style="font-size:14px;margin:10px 0 0">Todos os livros e as criações da <a href="#oficina">Oficina de Homebrew</a>.</p>`)) +
    `\n  ` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Define o que aparece nos catálogos. O que já está na ficha` +
    ` continua funcionando.</p></div>`
  );
}
function retratoHTML(ficha) {
  return (
    `<div class="row" style="gap:16px;align-items:center">` +
    (ficha.foto
      ? imagemDaFoto(ficha, 'width:120px;height:120px;border-radius:14px;object-fit:cover;border:1px solid var(--line)', '', 'Retrato de ' + esc(ficha.nome))
      : `<div class="info" style="width:120px;height:120px;display:grid;place-items:center;text-align:center;margin:0">Sem foto</div>`) +
    `<div class="grid" style="gap:8px">` +
    `<label class="btn" style="cursor:pointer">${ficha.foto ? 'Trocar foto' : 'Escolher foto'}` +
    `<input type="file" accept="image/*" id="fotoIn" hidden></label>` +
    (ficha.foto
      ? `<button class="btn ghost" data-a="fotoaj"${fotoEnquadrada === ficha.id ? ' aria-pressed="true"' : ''}>Ajustar` +
        ` enquadramento</button><button class="btn ghost" data-a="fotorm" style="color:var(--acc)">Remover</button>`
      : '') +
    `</div></div>${fotoAjudaHTML(ficha)}` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">A imagem é reduzida automaticamente para ocupar pouco espaço.` +
    `</p><p class="mute" style="font-size:13px;margin:6px 0 0">` +
    (ficha.tokImg ? 'No mapa, o token usa uma imagem própria.' : 'No mapa, o retrato também vira o token.') +
    ` <button class="lnk" data-a="oftok">Editar o token na Oficina →</button></p>`
  );
}
/* aba Personagem */
function abaPersonagemHTML(ficha, contas) {
  let html = '';
  html +=
    `<div class="cols"><div class="grid"><div class="card">` +
    `<h3>Retrato</h3>${retratoHTML(ficha)}</div>${temaHTML(ficha)}${compartilharHTML(ficha)}${regrasDaFichaHTML(ficha)}\n  ` +
    `<div class="card"><h3>Identidade</h3><div class="mini">\n  <div><label for="p-n">Nome</label>` +
    `<input id="p-n" data-f="nome" data-h value="${esc(ficha.nome)}"></div>\n  <div><label for="p-j">Jogador</label>` +
    `<input id="p-j" data-f="jogador" value="${esc(ficha.jogador)}"></div>\n  <div><label for="p-e">Espécie</label>` +
    `<select id="p-e" data-f="especie" data-r>${opcoesDeMagia(ficha, ficha.especie)}</select></div>\n  ` +
    `<div><label for="p-b">Antecedente</label>` +
    `<select id="p-b" data-f="bg" data-r>${opcoesDeAntecedente(ficha, ficha.bg)}</select>` +
    (ficha.bg === 'custom'
      ? `<input data-bgcf="n" value="${esc((ficha.bgc || {}).n || '')}" placeholder="Nome do antecedente"` +
        ` aria-label="Nome do antecedente personalizado" style="margin-top:6px">`
      : '') +
    `</div>\n  <div><label for="p-a">Alinhamento</label>` +
    `<input id="p-a" data-f="alinhamento" value="${esc(ficha.alinhamento)}"></div>\n  ` +
    ((ficha.packs || []).some(p => p === 'fe' || p === 'fe14') || ficha.deus
      ? `<div><label for="p-d">Divindade</label><select id="p-d" data-f="deus" data-r><option value="">— nenhuma —</option>` +
        Object.entries(window.DEUSES)
          .map(([k, v]) => `<option value="${k}"${ficha.deus === k ? ' selected' : ''}>${esc(v[0])} (${esc(v[1])})</option>`)
          .join('') +
        `</select></div>`
      : '') +
    `</div>\n  ` +
    (ficha.deus && window.DEUSES[ficha.deus]
      ? (d =>
          `<div class="card" style="margin-top:10px;padding:12px"><b>${esc(d[0])}</b> ` +
          `<span class="mute" style="font-size:14px">${esc(d[1])} · Domínios: ${esc(d[2])}</span>` +
          `<p style="margin:6px 0 0;font-size:15px">${esc(d[3])}. Símbolo: ${esc(d[4])}.</p>` +
          `<p class="mute" style="margin:6px 0 0;font-size:14px">Ensinamentos: ${esc(d[5])}</p></div>`)(window.DEUSES[ficha.deus])
      : '') +
    `</div>\n  <div class="card">` +
    `<h3>Classes e nível ` +
    `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">nível ${contas.lvl}</span></h3>` +
    ficha.classes.map((classe, i) => linhaDaClasseHTML(ficha, classe, i)).join('') +
    `\n  <div class="row" style="gap:8px;flex-wrap:wrap">` +
    (contas.lvl < nivelMaximo(ficha) ? '<button class="btn sm pri" data-a="lvl">⬆ Subir de nível</button>' : '') +
    (contas.lvl > 1 ? '<button class="btn sm ghost" data-a="lvldesce">⬇ Descer de nível</button>' : '') +
    `</div>\n  ${gestaltHTML(ficha)}` +
    `<p class="mute" style="font-size:14px;margin-bottom:0">Use “Subir” e “Descer de nível” para o fluxo completo (PV,` +
    ` subclasse, aumentos de atributo, talentos). Editar o nível aqui só corrige números. Salvaguardas vêm da primeira` +
    ` classe${ehGestalt(ficha) ? ' de cada lado' : ''}.</p></div>\n  </div>\n  <div class="grid">` +
    (especieDe(ficha).nota ? `<div class="info">Espécie: ${esc(especieDe(ficha).nota)}.</div>` : '') +
    `\n\n  <div class="row"><button class="btn" data-a="exportar">Exportar ficha</button>` +
    `<button class="btn" data-a="exportarPdf">Exportar PDF</button>` +
    `<button class="btn ghost" data-a="apagar" style="color:var(--acc)">Apagar ficha</button></div></div></div>`;
  return html;
}
/* loja, catálogo e item personalizado */
/* os itens do catálogo na lista "Adicionar do catálogo": são mais de mil, então só entram quando a pessoa abre essa parte */
function opcoesDoCatalogoHTML(ficha) {
  return [
    ['Equipamento', 'Equipamento', v => v.cat === 'Equipamento'],
    ['Poções', '', v => v.cat === 'Poção' || (v.cat === 'Mágico' && v.uso)],
    ...['comum', 'incomum', 'raro', 'muito raro', 'lendário'].map(rr => [
      'Itens mágicos — ' + rr,
      '',
      v => v.cat === 'Mágico' && !v.uso && (v.rar || 'incomum') === rr
    ]),
    ['Alquimia', '', v => v.cat === 'Alquímico'],
    ...SW_RARIDADES.map(rr => ['Aprimorados: ' + rr, '', v => v.cat === 'Aprimorado' && v.rar === rr]),
    ['Homebrew', '', v => v.cat === 'Homebrew']
  ]
    .map(([g, , fn]) => {
      const o = Object.entries(TALENTOS_E_ITENS.I)
        .filter(([, v]) => !v.oculto && fn(v) && (homebrewLiberado(ficha, v) || pacoteLiberado(ficha, v, 1)))
        .sort((a, b) => a[1].n.localeCompare(b[1].n));
      return o.length
        ? `<optgroup label="${g}">` +
            o.map(([k, v]) => `<option value="${k}" data-en="${esc(nomeEmIngles('item', k))}">${esc(v.n)}${v.sint ? ' (sint.)' : ''}</option>`).join('') +
            `</optgroup>`
        : '';
    })
    .join('');
}
function encheCatalogoDeItens() {
  const lista = $('#it-k');
  if (lista && !lista.options.length) lista.innerHTML = opcoesDoCatalogoHTML(fichaAberta());
}
document.addEventListener('toggle', e => e.target.matches('details[data-itens][open]') && encheCatalogoDeItens(), true); // toggle não sobe: precisa do "true"
function adicionarItensHTML(ficha) {
  return (
    `\n  <div class="card"><h3>Adicionar itens</h3>` +
    `<button class="btn pri lj-abre" data-a="ljabre"` +
    ` style="width:100%;min-height:52px;font-size:16px;margin-bottom:12px">💰 Abrir a loja</button><details data-itens>` +
    `<summary class="mute" style="cursor:pointer;font-size:14px;margin-bottom:8px">Adicionar do catálogo, sem a loja` +
    `</summary><div class="grid"><label for="it-k">Adicionar do catálogo</label>` +
    `<input id="it-q" type="search" placeholder="Pesquisar item, em português ou inglês" aria-label="Pesquisar item no catálogo"` +
    ` autocomplete="off"><p id="it-n" class="mute" style="font-size:13px;margin:-4px 0 0" hidden></p><div class="expr">` +
    `<select id="it-k">` +
    `</select><button class="btn" data-a="itadd">Adicionar</button></div></div></details>` +
    `<div class="grid" style="margin-top:10px">\n  <div class="row" style="gap:8px;margin-bottom:10px">` +
    (ehSw(ficha) ? '' : '<button class="btn" data-a="imnovo">✦ Criar item mágico</button>') +
    `</div>\n  <label>Item personalizado</label>` +
    `<div class="cr" style="grid-template-columns:minmax(0,1fr) 70px 80px 44px;margin:0">` +
    `<input id="ic-n" placeholder="Nome" aria-label="Nome do item">` +
    `<input id="ic-q" type="number" min="1" value="1" inputmode="numeric" aria-label="Quantidade">` +
    `<input id="ic-kg" type="number" min="0" step="0.1" placeholder="kg" inputmode="decimal" aria-label="Peso em kg">` +
    `<button class="btn pri" data-a="itcustom" style="padding:0" aria-label="Adicionar item">+</button></div></div></div>`
  );
}
/* armas, criações da Oficina, armaduras e escudo para escolher */
function opcoesDeEquipamentoHTML(ficha) {
  return (
    `<optgroup label="Armas">` +
    ARMAS_DND.map((x, i) => `<option value="w${i}">${x[0]} (${x[1]})</option>`).join('') +
    `<option value="wcustom">Arma personalizada…</option></optgroup>` +
    (() => {
      // as da Oficina do SW5e entram pela lista do SW5e (swEquipAdicionaHTML), não aqui
      const W = Object.values(CRIACOES).filter(h => h && !h.deleted && h.tipo === 'arma' && !ehCriacaoSw(h)),
        E = Object.values(CRIACOES).filter(h => h && !h.deleted && h.tipo === 'armd' && h.cat === 'e' && !ehCriacaoSw(h));
      return W.length || E.length
        ? `<optgroup label="Homebrew (Oficina)">` +
            W.map(h => `<option value="h${esc(h.id)}">⚔ ${esc(h.nome || 'Arma')} (${esc(h.dado || '')})</option>`).join('') +
            E.map(h => `<option value="E${esc(h.id)}">🛡 ${esc(h.nome || 'Escudo')} (+${+h.ca || 2} CA)</option>`).join('') +
            `</optgroup>`
        : '';
    })() +
    `<optgroup label="Armaduras">` +
    armaduraDoModo(ficha)
      .filter(([k]) => k !== 'nenhuma')
      .map(([k, v]) => `<option value="a${k}">${v[0]} (CA ${v[1]})</option>`)
      .join('') +
    `</optgroup><optgroup label="Escudos"><option value="e">Escudo (+2 CA)</option></optgroup></select>`
  );
}
/* peso carregado, limite e o ajuste do limite */
function cargaDoInventarioHTML(ficha, contas, peso, cap) {
  return (
    `<div><small class="mute" style="font-weight:700">Carga</small>` +
    `<div class="hpbar" style="margin:6px 0">` +
    `<i style="width:${Math.min(100, (peso / cap) * 100)}%;background:${peso > cap ? 'var(--acc)' : 'var(--sup)'}"></i>` +
    `</div>` +
    `<b>${String(Math.round(peso * 10) / 10).replace('.', ',')} / ${String(Math.round(cap * 10) / 10).replace('.', ',')} kg` +
    `</b><details class="pvmax" style="margin-top:4px" ${cargaAberta ? 'open' : ''} data-cg>` +
    `<summary>Ajustar capacidade</summary><div class="grid" style="gap:8px;margin-top:6px">` +
    `<div><label for="cg-m">Tamanho para carga</label><select id="cg-m" data-f="carga.mult" data-num data-r>` +
    [
      [0.5, 'Minúsculo (×½)'],
      [1, 'Pequeno ou Médio (×1)'],
      [2, 'Grande ou Poderoso (×2)'],
      [4, 'Enorme (×4)'],
      [8, 'Imenso (×8)']
    ]
      .map(([v, n]) => `<option value="${v}"${(+(ficha.carga || {}).mult || 1) === v ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div><div><label for="cg-e">Bônus em kg (itens, bênçãos…)</label>` +
    `<input id="cg-e" type="number" step="0.5" inputmode="decimal" data-f="carga.extra" data-num data-r` +
    ` value="${+(ficha.carga || {}).extra || 0}"></div>` +
    `<p class="mute" style="font-size:13px;margin:0">Base: FOR ${contas.at.for} × 7,5 kg. Use “Poderoso” para traços como` +
    ` Constituição Poderosa.</p></div></details></div>`
  );
}
/* aba Inventário */
function abaInventarioHTML(ficha, contas) {
  let html = '';
  const peso = pesoDoInventario(ficha),
    cap = capacidadeDeCarga(ficha, contas),
    ns = itensSintonizados(ficha);
  html +=
    `<div class="cols"><div class="grid"><div class="card">` +
    `<h3 class="row" style="justify-content:space-between;gap:8px">Inventário` +
    `<button class="btn sm" data-a="ljabre">💰 Loja</button></h3>\n  ` +
    `<div class="mini" style="margin-bottom:12px">${cargaDoInventarioHTML(ficha, contas, peso, cap)}` +
    `<div><small class="mute" style="font-weight:700">Sintonização</small>` +
    `<div style="font-family:var(--ff);font-size:26px;color:${ns > limiteDeSintonia(ficha) ? 'var(--acc)' : 'inherit'}">${ns}/${limiteDeSintonia(ficha)}</div></div>` +
    `</div>\n  <div class="seg" style="margin:4px 0 12px" role="group" aria-label="Organização do inventário">` +
    `<button data-a="invmodo" data-v="auto" class="${ficha.invModo !== 'manual' ? 'on' : ''}">Automático</button>` +
    `<button data-a="invmodo" data-v="manual" class="${ficha.invModo === 'manual' ? 'on' : ''}">Meus grupos</button>` +
    `</div>\n  ` +
    (ficha.invModo === 'manual'
      ? `${invocacaoManualHTML(ficha, contas)}<div class="row" style="gap:8px;margin:12px 0 8px">` +
        `<button class="btn sm" data-a="invgnovo">+ Novo grupo</button></div>` +
        `<label for="eq-add">Adicionar arma, armadura ou escudo</label>`
      : '<h4 style="margin:4px 0 6px">Armas, armaduras e escudos</h4>' + equipamentoRowsHTML(ficha, contas)) +
    `\n  ${ehSw(ficha) ? swEquipAdicionaHTML(ficha) : ''}` +
    `<div class="expr" style="margin:8px 0 4px${ehSw(ficha) ? ';display:none' : ''}">` +
    `<select id="${ehSw(ficha) ? 'eq-add-dnd' : 'eq-add'}"` +
    ` aria-label="Escolher arma, armadura ou escudo">${opcoesDeEquipamentoHTML(ficha)}` +
    `<button class="btn" data-a="eqadd">Adicionar</button></div>\n  </div>` +
    (ficha.invModo === 'manual' ? '' : `<div class="card"><h3>Mochila e outros itens</h3>${invocacaoAutoHTML(ficha)}</div>`) +
    `${adicionarItensHTML(ficha)}</div>\n  <div class="grid"><div class="card">` +
    `<h3>${ehSw(ficha) ? 'Créditos' : 'Moedas'}</h3><div class="mini">` +
    (ehSw(ficha)
      ? [['po', 'Créditos (cr)']]
      : [
          ['pc', 'Cobre (PC)'],
          ['pp', 'Prata (PP)'],
          ['po', 'Ouro (PO)']
        ]
    )
      .map(
        /* SW5e: um campo só, guardado em moedas.po */
        ([k, n]) =>
          `<div><label for="m-${k}">${n}</label>` +
          `<input id="m-${k}" type="number" inputmode="numeric" data-f="moedas.${k}" data-num value="${+ficha.moedas[k] || 0}">` +
          `</div>`
      )
      .join('') +
    `</div></div>\n  <div class="card"><h3>Outras anotações de equipamento</h3>` +
    `<textarea data-f="equip" aria-label="Equipamento">${esc(ficha.equip)}</textarea>` +
    `<p class="mute dica" style="font-size:13px;margin:6px 0 0">No Inventário você adiciona e edita armas, armaduras e` +
    ` escudos, escolhe a armadura vestida, o escudo e as armas ativas. Em “Meus grupos”, organize tudo em grupos e` +
    ` subgrupos.</p></div></div></div>`;
  return html;
}
function magiasDoCirculoHTML(ficha, contas, nv) {
  const l = ficha.magias.map((m, i) => ({ ...m, i })).filter(m => +m.nv === nv);
  return l.length
    ? `<div style="margin-bottom:10px"><b class="mute" style="font-size:13px">` +
        (nv ? nv + 'º CÍRCULO' : ehSw(ficha) ? 'À VONTADE' : 'TRUQUES') +
        `</b>` +
        l
          .map(magia => {
            const magiaDoLivro = magiaDoCatalogo(ficha, magia.nome);
            const emIngles = MAGIA_EM_INGLES[(magiaDoLivro && magiaDoLivro.n) || magia.nome] || ''; // aparece embaixo do nome e a busca acha por ele
            return (
              `<div class="wp" style="grid-template-columns:28px 28px minmax(0,1fr) auto 32px" data-en="${esc(emIngles)}">` +
              (nv
                ? `<button class="dot ${magia.prep ? 'p1' : ''}" data-a="prep" data-v="${magia.i}" aria-label="Preparada" title="Preparada"></button>`
                : '<span></span>') +
              `<button class="dot livre ${magia.livre ? 'on' : ''}" data-a="livre" data-v="${magia.i}" aria-label="Sem custo"` +
              ` aria-pressed="${!!magia.livre}" title="Sem custo: não conta no limite de ${nv ? 'preparadas' : 'truques'}"></button>` +
              `<button class="rl2" data-a="infomag" data-v="${magia.i}" style="min-height:40px"><b>${esc(magia.nome)}</b>` +
              (emIngles && tiraAcentos(emIngles.toLowerCase()) !== tiraAcentos(magia.nome.toLowerCase())
                ? `<i class="mute fen" lang="en" style="display:block;font-size:12.5px">${esc(emIngles)}</i>`
                : '') +
              (magia.usos && +magia.usos.max
                ? `<span class="usos" aria-label="${+magia.usos.max - (+magia.usos.u || 0)} de ${magia.usos.max} usos sem espaço">` +
                  Array.from(
                    { length: +magia.usos.max },
                    (_, j) => `<i class="${j < (+magia.usos.u || 0) ? 'gasto' : ''}" data-a="musopip" data-v="${magia.i}" data-k="${j}"></i>`
                  ).join('') +
                  `</span>`
                : '') +
              `<small>` +
              [
                magiaDoLivro && magiaDoLivro.conc ? 'Concentração' : '',
                magiaDoLivro && magiaDoLivro.rit ? 'Ritual' : '',
                magia.tag === 'sempre' ? (nv ? 'Sempre preparada' : 'Fora do limite') : magia.tag || '',
                contas.casters.length > 1 && magia.cls && CLASSES[magia.cls] ? CLASSES[magia.cls].n : '',
                magiaDoLivro ? esc(magiaDoLivro.t) : magia.dano ? esc(magia.dano) : ''
              ]
                .filter(Boolean)
                .join(' · ') +
              `</small></button>` +
              `<button class="btn sm${nv ? ' pri' : ''}" data-a="cast"` +
              ` data-v="${magia.i}">${nv ? termoDoModo('conjurar', ficha) : 'Usar'}</button>` +
              `<button class="x" data-a="rmmag" data-v="${magia.i}" aria-label="Remover">×</button></div>`
            );
          })
          .join('') +
        `</div>`
    : '';
}
function magiaDePactoHTML(ficha, contas) {
  return contas.pact
    ? `<div class="card">` +
        `<h3>Magia de Pacto ` +
        `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${contas.pact.lv}º círculo · volta no` +
        ` descanso curto</span></h3><div class="pips">` +
        Array.from(
          { length: contas.pact.q },
          (_, j) =>
            `<button class="pip ${j < (+ficha.pactUsed || 0) ? 'used' : ''}" data-a="pact" data-v="${j}" aria-label="Espaço de pacto ${j + 1}"></button>`
        ).join('') +
        `</div></div>`
    : '';
}
/* o cartão aparece para quem conjura ou já ajustou os espaços; "Ajustar" abre a janela (act.ajesp, mod/ficha/162) */
function espacosDeMagiaHTML(ficha, contas) {
  const ajustados = Object.values(ficha.ajEsp || {}).some(Number);
  return contas.slots.length || (!ehSw(ficha) && (contas.casters.length || ajustados))
    ? `<div class="card"><h3>Espaços de magia <button class="btn sm ghost" data-a="ajesp">Ajustar</button></h3>` +
        (ajustados ? `<p class="mute" style="margin:0 0 8px;font-size:14px">Com ajuste seu.</p>` : '') +
        (contas.slots.some(Number) ? '' : `<p class="mute" style="margin:0;font-size:14px">Nenhum espaço.</p>`) +
        contas.slots
          .map((q, i) => {
            const gasto = +(ficha.slots[i + 1] || 0);
            const used = Math.max(0, gasto);
            q += Math.max(0, -gasto); // espaço a mais (Drenar Item Mágico, mod/ficha/231)
            if (!q) return '';
            return (
              `<div class="sl"><b>${i + 1}º círculo</b><div class="pips">` +
              Array.from(
                { length: q },
                (_, j) =>
                  `<button class="pip ${j < used ? 'used' : ''}" data-a="slot" data-k="${i + 1}" data-v="${j}"` +
                  ` aria-label="Espaço ${j + 1} de ${i + 1}º círculo"></button>`
              ).join('') +
              `</div></div>`
            );
          })
          .join('') +
        `</div>`
    : '';
}
/* truques que a classe dá: o artífice ganha os dele no 10º e no 14º; as outras, no 4º e no 10º */
function truquesConhecidos({ c: classe, third, lv: nivel }) {
  if (classe === 'artifice') return 2 + (nivel >= 10) + (nivel >= 14);
  return TRUQUES_CONHECIDOS[classe] && !third ? TRUQUES_CONHECIDOS[classe] + (nivel >= 4) + (nivel >= 10) : null;
}
function cartaoDoConjuradorHTML(ficha, contas, dc0, conjurador) {
  const limite = limiteMagia(ficha, contas, conjurador),
    lim = limite ? limite.n : null,
    cm = truquesConhecidos(conjurador);
  const mine = ficha.magias.filter(m => (m.cls || dc0) === conjurador.c && !m.tag && !m.livre),
    quantos = mine.filter(m => +m.nv > 0 && m.prep).length,
    nc = mine.filter(m => +m.nv === 0).length;
  return (
    `<div class="card"><h3>${esc(conjurador.n)} ` +
    `<select data-cattr="${conjurador.c}" aria-label="Atributo de conjuração de ${esc(conjurador.n)}"` +
    ` style="width:auto;min-height:36px;font-family:Ic,var(--fb,Manrope);font-size:14px;padding:4px 8px">` +
    ATRIBUTOS.map(
      a =>
        `<option value="${a}"${conjurador.a === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}` +
        (ficha.castAttr && ficha.castAttr[conjurador.c] && a === ficha.castAttr[conjurador.c] ? ' (alterado)' : '') +
        `</option>`
    ).join('') +
    `</select></h3><div class="mini"><div class="stat"><small>CD de resistência</small><b>${conjurador.dc}</b></div>` +
    `<button class="stat" data-a="spatk" data-v="${conjurador.atk}" data-l="${esc(conjurador.n)}"${conjurador.inata ? ' data-adv="1"' : ''}>` +
    `<small>Ataque mágico</small><b>${comSinal(conjurador.atk)}</b></button></div>\n   ` +
    (conjurador.inata
      ? `<p class="mute" style="margin:8px 0 0;font-size:14px">✨ Feitiçaria Inata: +1 na CD e vantagem no ataque` +
        (ficha.inataAte ? ` (acaba no seu turno da rodada ${ficha.inataAte.r})` : '') +
        `.</p>`
      : '') +
    (lim
      ? `<p style="margin:10px 0 0;font-size:14px">${limite.lab} ` +
        `<b style="color:${quantos > lim ? 'var(--acc)' : 'inherit'}">${quantos}/${lim}</b>` +
        (cm ? ` · Truques <b style="color:${nc > cm ? 'var(--acc)' : 'inherit'}">${nc}/${cm}</b>` : '') +
        `</p>`
      : '') +
    `</div>`
  );
}
/* aba Magias */
function abaMagiasHTML(ficha, contas) {
  let html = '';
  const dc0 = classeQueConjura(ficha, contas);
  const psiH =
    artificeHTML(ficha, contas) +
    escolhasDeMagiaHTML(ficha) +
    talentoMagiaHTML(ficha) +
    invocacaoHTML(ficha, contas) +
    faceHTML(ficha, contas) +
    psionicoHTML(ficha, contas) +
    manobraHTML(ficha, contas);
  if (psiH) html += psiH;
  if (ehSw(ficha)) html += swPontosHTML(ficha, contas);
  else if (!contas.casters.length && !ficha.magias.length && !psiH)
    html +=
      `<div class="info" style="margin-bottom:12px">Nenhuma classe conjuradora nesta ficha. Magias de talentos (como Iniciado` +
      ` em Magia) podem ser adicionadas pela aba Características ou pelo catálogo.</div>`;
  html +=
    `<div class="cols magias"><div class="grid">` +
    (contas.penFD
      ? `<div class="info" style="border-left:4px solid var(--acc);margin-bottom:12px">⚠ Você está usando` +
        ` armadura${contas.trEsc && !contas.trArm ? ' (escudo)' : ''} sem treino e não pode conjurar magias enquanto estiver` +
        ` com ela.</div>`
      : '') +
    contas.casters.map(x => cartaoDoConjuradorHTML(ficha, contas, dc0, x)).join('') +
    `\n  ${espacosDeMagiaHTML(ficha, contas)}\n  ${magiaDePactoHTML(ficha, contas)}</div>\n  ` +
    `\n  <div class="card"><h3>${ehSw(ficha) ? 'Poderes conhecidos' : 'Lista de magias'} ` +
    `<button class="btn sm pri" data-a="catmag">+ Catálogo</button></h3><div class="mgbar">` +
    `<input id="mg-q" type="search" placeholder="${ehSw(ficha) ? 'Procurar poder' : 'Procurar magia'}"` +
    ` value="${esc(filtroDeMagias.q)}" autocomplete="off" aria-label="Procurar magia"><div class="chips">` +
    [
      ['', 'Todas'],
      ['prep', termoDoModo('preparadas', ficha)],
      ['Ação$', 'Ação'],
      ['Ação bônus', 'Bônus'],
      ['Reação', 'Reação']
    ]
      .map(([k, n]) => `<button class="chip${filtroDeMagias.k === k ? ' on' : ''}" data-a="mgk" data-v="${k}">${n}</button>`)
      .join('') +
    `</div></div>` +
    `<p class="mute dica" style="font-size:13px;margin:0 0 8px">` +
    `<span class="dot p1" style="display:inline-block;vertical-align:middle;pointer-events:none"></span> preparada · ` +
    `<span class="dot livre on" style="display:inline-block;vertical-align:middle;pointer-events:none">` +
    `</span> sem custo (não conta no limite)</p>` +
    ([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(nv => magiasDoCirculoHTML(ficha, contas, nv)).join('') ||
      (ehSw(ficha)
        ? '<p class="mute">Nenhum poder ainda. Escolha no catálogo os que seu personagem conhece.</p>'
        : '<p class="mute">Nenhuma magia ainda. Use o catálogo ou adicione uma personalizada abaixo.</p>')) +
    `\n  <div class="row" style="margin-top:12px"><button class="btn" data-a="mcnova">✨ ` +
    (ehSw(ficha) ? 'Criar poder personalizado' : 'Criar magia personalizada') +
    `</button></div></div></div>`;
  return html;
}
function cartaoDaClasseHTML(ficha, classe, i) {
  const all = [];
  for (let l = 1; l <= +classe.n; l++) all.push(...doNivelO(ficha, classe, l));
  ficha.feats.forEach((caracteristica, i) => {
    if (caracteristicaTemDono(ficha, caracteristica) !== 'c:' + classe.c) return;
    const p = all.findIndex(z => +z.nv > (+caracteristica.nv || 0));
    all.splice(p < 0 ? all.length : p, 0, { nv: +caracteristica.nv || 0, fi: i });
  });
  let prox = null;
  for (let l = +classe.n + 1; l <= 20 && !prox; l++) {
    const p = REGRAS_DND.doNivel(classe.c, l, classe.sk, edicaoDaClasse(ficha, classe.c));
    if (p.length) prox = { l, p };
  }
  return (
    `<div class="card"><h3>${esc(CLASSES[classe.c].n)} ${classe.n}` +
    (classe.sub ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(classe.sub)}</span>` : '') +
    `<a class="btn sm ghost" href="#tomo/classes/${esc(classe.c)}${ficha.sis === '2014' ? '/2014' : ''}" data-a="tmcom"` +
    ` data-v="${esc(classe.sk || '')}">📚 Estudar</a></h3>\n   ` +
    all
      .map(traco => {
        if (traco.fi !== undefined) return caracteristicaLinha(ficha, ficha.feats[traco.fi], traco.fi);
        const kk = chaveDaCaracteristica(classe.c, traco),
          ov = (ficha.txt || {})[kk],
          fe = edicaoDaCaracteristica(ficha, kk);
        if (fe.off) return '';
        return (
          `<div class="ft${traco.de ? ' sb' : ''}"><span class="lv">${traco.nv}</span>` +
          `<div><b data-a="togdesc">${esc(fe.n || traco.n)}</b>${traco.de ? ` <em>${esc(traco.de)}</em>` : ''}` +
          (ov != null || (ficha.fe && ficha.fe[kk]) ? ' <em>· editada</em>' : '') +
          marcaDeAreaEditada(ficha, fe.n || traco.n) +
          `<p>${esc(ov != null ? ov : traco.t)}</p>` +
          (traco.sub && classe.sk !== 'custom' ? `<button class="btn sm pri" data-a="escsub" data-v="${i}">Escolher subclasse</button>` : '') +
          (traco.n === 'Estilo de Luta' && ficha.sis !== '2014' && !(ficha.tl || []).some(z => (TALENTOS_E_ITENS.T[z.k] || {}).cat === 'estilo')
            ? `<button class="btn sm pri" data-a="estpick">Escolher estilo de luta</button>`
            : '') +
          `</div><div class="col-x">` +
          botaoDaAreaHTML(ficha, fe.n || traco.n, ov != null ? ov : traco.t) +
          `<button class="x" data-a="edtx" data-t="txt" data-k="${esc(kk)}" data-o="${esc(traco.t)}" data-n="${esc(traco.n)}"` +
          ` aria-label="Editar ${esc(traco.n)}" title="Editar nome, texto e usos">✎</button>` +
          `<button class="x" data-a="ferem" data-k="${esc(kk)}" data-n="${esc(fe.n || traco.n)}"` +
          ` aria-label="Remover ${esc(fe.n || traco.n)}" title="Remover da ficha">×</button></div></div>`
        );
      })
      .join('') +
    `\n   ` +
    (prox ? `<p class="mute" style="font-size:14px;margin:10px 0 0">No nível ${prox.l}: ${esc(prox.p.map(t => t.n).join(', '))}.</p>` : '') +
    `${caracteristicaBotaoClasse(classe)}${caracteristicasRemovidasHTML(ficha, 'c:' + classe.c)}</div>`
  );
}
/* aba Características */
/* a característica do antecedente de 2014 ("Característica: Nome. Texto" ou "Nome: texto", no catálogo) */
function antecedenteHTML(ficha) {
  const { n, r } = antecedenteDe(ficha);
  if (!r) return '';
  const [, nome, texto] = /^Característica: ([^.:]+)[.:]?\s*([^]*)$/.exec(r) || [null, '', r];
  return (
    `<div class="card"><h3>Antecedente: ${esc(n)}</h3><div class="ft"><span class="lv">—</span><div>` +
    (nome ? `<b data-a="togdesc">${esc(nome)}</b>` : '') +
    (texto ? `<p>${esc(texto.charAt(0).toUpperCase() + texto.slice(1))}</p>` : '') +
    `</div></div></div>`
  );
}
function abaCaracteristicasHTML(ficha, contas) {
  let html = '';
  const SD = ficha.semDesc !== false;
  html +=
    `<div class="ftbar">` +
    `<input id="ft-q" type="search" placeholder="Procurar característica, traço ou talento (português ou inglês)"` +
    ` value="${esc(buscaDeCaracteristicas)}" autocomplete="off" aria-label="Procurar característica">` +
    `<button class="btn sm" data-a="semdesc" aria-pressed="${!SD}">${SD ? 'Texto completo' : 'Resumir'}</button></div>` +
    `<div class="cols${SD ? ' semdesc' : ''}"><div class="grid">` +
    ficha.classes.map((classe, i) => cartaoDaClasseHTML(ficha, classe, i)).join('') +
    `</div>\n  <div class="grid">${escHTML(ficha, contas)}${planosDoArtificeHTML(ficha)}${especieHTML(ficha, contas)}${antecedenteHTML(ficha)}${talentosHTML(ficha, contas)}` +
    (contas.auto.length || contas.jack || contas.crit < 20
      ? `<div class="card"><h3>Aplicado automaticamente</h3><ul style="margin:0;padding-left:20px">` +
        (contas.crit < 20 ? `<li>Crítico com ${contas.crit}–20 nos ataques</li>` : '') +
        (contas.jack ? `<li>Pau para Toda Obra: +${contas.jack} em perícias sem proficiência e na iniciativa</li>` : '') +
        `${contas.auto.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`
      : '') +
    `\n  <div class="card"><h3>Características personalizadas</h3>` +
    `<p class="mute" style="font-size:14px;margin-top:0">Para subclasses homebrew, de outros livros, itens mágicos ou` +
    ` dádivas do mestre.</p>\n  ${caracteristicaLista(ficha, '')}` +
    `<div style="margin-top:10px">${botaoNovaCaracteristica('', 'Adicionar característica')}` +
    `</div>${caracteristicasRemovidasHTML(ficha, '')}</div>${areasUsadasHTML(ficha)}</div></div>`;
  return html;
}
/* propriedades da arma; montado, a Lança de montaria vira de uma mão (lancaComUmaMao, 20-mesa/020) */
function propriedadesNaLinhaDoAtaque(ficha, arma) {
  const montada = typeof lancaComUmaMao === 'function' && lancaComUmaMao(ficha, arma);
  const nomes = (arma.props || []).map(p =>
    p === 'duas' && montada ? 'uma mão (montado)' : (PROPRIEDADES_DA_ARMA.find(y => y[0] === p) || [0, p])[1].toLowerCase()
  );
  return nomes.length ? ' · ' + nomes.join(', ') : '';
}
function linhaDoAtaqueHTML(ficha, contas, arma, i) {
  if (arma.ativa === false) return '';
  const ataque = contaDoAtaque(ficha, arma, contas),
    extras = extrasDoAtaque(ficha, contas, arma, ataque);
  return (
    `<div class="wp">` +
    `<div><b>${esc(nomeDaPilha(arma))}</b><small>${esc(arma.dado)} ${esc(arma.tipo || '')} · ${SIGLA_DO_ATRIBUTO[ataque.a]}` +
    (ataque.pr ? '' : ' · <b style="color:var(--acc)">sem proficiência</b>') +
    (arma.flag === 'f' ? ' · acuidade' : arma.flag === 'r' ? ' · à distância' : '') +
    propriedadesNaLinhaDoAtaque(ficha, arma) +
    ([...new Set([...extras.labsA, ...extras.labs])].length
      ? `<span style="display:block;color:var(--gold)">+ ` +
        esc([...new Set([...extras.labsA, ...extras.labs])].join(', ')) +
        (extras.hitD.length ? ' (+' + esc(extras.hitD.join('+')) + ' no acerto)' : '') +
        `${extras.adv ? ' · vantagem' : ''}</span>`
      : '') +
    (ataque.notas.length ? `<span style="display:block;color:var(--gold)">${esc(ataque.notas.join(' · '))}</span>` : '') +
    (() => {
      const M = maestriaDaArma(ficha, arma.nome, arma);
      return M ? `<span style="display:block;color:var(--sup)">Maestria: <b>${M[0]}</b> — ${esc(M[1])}</span>` : '';
    })() +
    `</small>${venenoNaArmaHTML(arma)}${municaoLinha(ficha, arma, i)}${noChaoHTML(ficha, arma, i)}${swAvisosDaArma(ficha, contas, arma)}${botaoDaArmaEspecialHTML(ficha, arma, i)}</div>` +
    `<button class="btn sm pri" data-a="atk"` +
    ` data-v="${i}">${comSinal(ataque.hit + extras.hit)}${extras.hitD.length ? '+' + esc(extras.hitD.join('+')) : ''}` +
    `</button><button class="btn sm" data-a="dmg" data-v="${i}">${esc(juntaDano(ataque.dmg, extras.e))}</button>${swBotoesDaArmaHTML(ficha, contas, arma, i)}</div>`
  );
}
function testesDeMorteHTML(ficha) {
  return ficha.pv.atual <= 0
    ? `<div><label>Testes contra a morte</label><div class="row" style="justify-content:space-between">` +
        `<div class="ds">Sucessos ` +
        [0, 1, 2]
          .map(i => `<button class="dot ${i < ficha.morte.s ? 's' : ''}" data-a="morte" data-k="s" data-v="${i}" aria-label="Sucesso ${i + 1}"></button>`)
          .join('') +
        `</div><div class="ds">Falhas ` +
        Array.from({ length: falhasQueMatam(ficha) }, (_, i) => i)
          .map(i => `<button class="dot ${i < ficha.morte.f ? 'f' : ''}" data-a="morte" data-k="f" data-v="${i}" aria-label="Falha ${i + 1}"></button>`)
          .join('') +
        `</div><button class="btn sm pri" data-a="rmorte">Rolar teste</button></div></div>`
    : '';
}
function reducaoDeDanoHTML(ficha, contas) {
  const reducao = ficha.redD || {},
    rv = reducaoDeDano(ficha, contas);
  return (
    `<details class="pvmax redd"${window._redOpen ? ' open' : ''}><summary>🛡 Redução de dano ` +
    (reducao.on ? `<span style="color:var(--gold)">· ${esc(redNome(ficha))} −${rv} em todo dano</span>` : '<span class="mute">(nenhuma)</span>') +
    `</summary>\n  <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap;align-items:end">` +
    `<label class="row" style="gap:6px;margin:0;cursor:pointer">` +
    `<input type="checkbox" data-redon${reducao.on ? ' checked' : ''} style="width:20px;min-height:20px"> Ligada</label>\n  ` +
    `<div style="flex:1;min-width:150px"><label for="red-n">Nome</label>` +
    `<input id="red-n" data-redn maxlength="40" placeholder="Ex.: Haki do Armamento" value="${esc(reducao.n || '')}"></div>\n  ` +
    `<div><label for="red-m">Valor</label><select id="red-m" data-redm style="width:auto">` +
    `<option value="pb"${(reducao.m || 'pb') === 'pb' ? ' selected' : ''}>Bônus de proficiência (${comSinal(contas.pb)})</option>` +
    ['for', 'des', 'con', 'int', 'sab', 'car']
      .map(a => `<option value="${a}"${reducao.m === a ? ' selected' : ''}>Mod. de ${NOME_DO_ATRIBUTO[a]} (${comSinal(contas.m[a])})</option>`)
      .join('') +
    `<option value="fixo"${reducao.m === 'fixo' ? ' selected' : ''}>Valor fixo</option></select></div>\n  ` +
    (reducao.m === 'fixo'
      ? `<div><label for="red-v">Quanto</label>` +
        `<input id="red-v" type="number" min="0" inputmode="numeric" data-redv value="${esc(reducao.v || 0)}" style="max-width:90px">` +
        `</div>`
      : '') +
    `</div>\n  ` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Tira esse valor de cada dano que você recebe (no botão Dano` +
    ` acima e quando o mestre aplica dano pela mesa), antes de resistências.</p></details>`
  );
}
function dadosDeVidaHTML(ficha) {
  return ficha.classes
    .map((classe, i) => {
      const used = +(ficha.hd[i] || 0);
      const total = dadosDeVidaDaClasse(ficha, i); // em gestalt, só o maior dado de cada nível
      if (!total) return '';
      return (
        `<div class="row" style="justify-content:space-between"><span>` +
        `<b>d${CLASSES[classe.c].d}</b> · ${CLASSES[classe.c].n} — ${total - used} de ${total} disponíveis</span>` +
        `<button class="btn sm" data-a="hd"` +
        ` data-v="${i}" ${total - used <= 0 ? 'disabled style="opacity:.5"' : ''}>Gastar</button></div>`
      );
    })
    .join('');
}
/* aba Combate */
function abaCombateHTML(ficha, contas) {
  let html = '';
  const tot = contas.pv + (+ficha.pv.temp || 0);
  const hds = dadosDeVidaHTML(ficha);
  html +=
    `<div class="cols cbt"><div class="grid">\n  <div class="card hp"><h3>Pontos de Vida</h3>` +
    `<div class="hpn"><b>${ficha.pv.atual}</b><span>/ ${contas.pv}</span>` +
    (+ficha.pv.temp ? `<span style="color:var(--gold)">+${ficha.pv.temp} temp</span>` : '') +
    `</div>\n  ` +
    `<div class="hpbar"><i style="width:${tot ? (ficha.pv.atual / tot) * 100 : 0}%"></i>` +
    `<u style="width:${tot ? ((+ficha.pv.temp || 0) / tot) * 100 : 0}%"></u></div>\n  <div class="hpin">` +
    `<input id="hpv" type="number" inputmode="numeric" min="0" placeholder="Valor"` +
    ` aria-label="Quantidade de PV">${tipoSelecionado('hpvt')}` +
    `<button class="btn" data-a="hpd" style="color:var(--acc)">Dano</button>` +
    `<button class="btn" data-a="hpc" style="color:var(--sup)">Cura</button>` +
    `<button class="btn" data-a="hpt">Temp</button>` +
    `</div>${temporarioFontesHTML(ficha, contas)}\n  ${defesaPainel(ficha)}\n  ${reducaoDeDanoHTML(ficha, contas)}\n  ` +
    `<details class="pvmax" ${janelaDePvAberta ? 'open' : ''}>` +
    `<summary>Alterar PV máximo <span class="mute">(${contas.pv}${+ficha.pv.bonus ? ` · ajustado` : ''})</span></summary>` +
    `<div class="row" style="gap:8px;margin-top:8px;align-items:end"><div><label for="p-pvmax">PV máximo</label>` +
    `<input id="p-pvmax" type="number" min="1" inputmode="numeric" data-pvmax value="${contas.pv}"` +
    ` style="max-width:120px;text-align:center"></div>` +
    (+ficha.pv.bonus ? `<button class="btn sm ghost" data-a="pvreset">Voltar ao calculado (${contas.pv - (+ficha.pv.bonus || 0)})</button>` : '') +
    `</div>` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Digite o valor que quiser. Ao subir de nível, os PV novos` +
    ` continuam sendo somados a partir dele.</p></details>\n  ${testesDeMorteHTML(ficha)}\n  ` +
    `<div><label>Dados de vida</label><div class="grid" style="gap:6px">${hds}</div></div>\n  <div class="row">` +
    `<button class="btn" data-a="curto">Descanso curto</button>` +
    `<button class="btn" data-a="longo">Descanso longo</button></div>` +
    `</div>\n  ${recursosHTML(ficha, contas)}${acoesDosLivrosHTML(ficha)}\n  ${formaHTML(ficha, contas)}\n  ${transformacaoHTML(ficha, contas)}\n ` +
    ` ${petiscoHTML(ficha, contas)}\n  ${masmorraHTML(ficha, contas)}\n  ${defesaEspecieHTML(ficha)}\n  <div class="card">` +
    `<h3>Defesa</h3><div class="mini"><div><label for="f-ar">Armadura vestida</label><select id="f-ar" data-defsel="arm">` +
    `<option value="">Nenhuma</option>` +
    ficha.defesa
      .filter(x => x.t === 'armadura')
      .map(
        x =>
          `<option value="${x.id}"${x.id === ficha.defArm ? ' selected' : ''}>${esc(x.n)} (CA` +
          ` ${(ARMADURAS[x.k] || [0, 0])[1]}${+x.bonus ? ' +' + x.bonus : ''})</option>`
      )
      .join('') +
    `</select></div><div><label for="f-es">Escudo</label><select id="f-es" data-defsel="esc">` +
    `<option value="">Nenhum</option>` +
    ficha.defesa
      .filter(x => x.t === 'escudo')
      .map(x => `<option value="${x.id}"${x.id === ficha.defEsc ? ' selected' : ''}>${esc(x.n)} (+${bonusDoEscudo(x) + (+x.bonus || 0)} CA)</option>`)
      .join('') +
    `</select></div></div>` +
    `<p class="mute dica" style="font-size:13px;margin:8px 0 0">Armaduras e escudos são adicionados e editados no` +
    ` Inventário.</p>${extrasDaCaHTML(ficha)}${avisoArmadura(ficha, contas)}</div>${treinoHTML(ficha, contas)}\n  ` +
    `</div>\n  <div class="grid"><div class="card atq"><h3>Ataques</h3>${danosExtrasHTML(ficha, contas)}` +
    (ficha.armas.some(x => x.ativa !== false)
      ? ficha.armas.map((arma, i) => linhaDoAtaqueHTML(ficha, contas, arma, i)).join('')
      : '<p class="mute">Nenhuma arma ativa.</p>') +
    `\n  ` +
    `<div class="row" style="margin-top:12px;gap:8px;align-items:center">` +
    `<span class="mute dica" style="font-size:13px;flex:1;min-width:160px">Adicione armas e escolha quais ficam ativas no` +
    ` Inventário.</span><button class="btn sm ghost" data-a="atrtest">⚙ Atributos</button>` +
    `<button class="btn sm" data-a="tab" data-v="inv">Ir ao Inventário</button></div></div>` +
    montariaHTML(ficha) + // as montarias, na mesma coluna dos ataques (40-ficha/194)
    `</div></div>`;
  return html;
}
function ferramentasHTML(ficha, contas) {
  return Object.keys(ficha.ferr).length
    ? Object.entries(ficha.ferr)
        .map(([k, v]) => {
          const d = PROFS.FN[k] || [k, k, 'int'],
            b = ferramentaBonus(ficha, contas, k);
          return (
            `<div class="sk">` +
            `<button class="dot ${v === 2 || ferramentaExpAuto(ficha) ? 'p2' : 'p1'}" data-a="ferlv" data-v="${esc(k)}"` +
            ` aria-label="Nível de proficiência em ${esc(d[1])}"></button>` +
            `<button class="rl" data-a="ferr" data-v="${esc(k)}">` +
            `<span>${esc(d[1])}<em${(ficha.ferA || {})[k] ? ' style="color:var(--gold)"' : ''}` +
            `>${SIGLA_DO_ATRIBUTO[(ficha.ferA || {})[k] || d[2]]}</em>${dadosNaLinhaHTML(dadosNaFerramenta(ficha, k))}</span>` +
            `<b>${comSinal(b)}</b></button>` +
            `<button class="x" data-a="ferrm" data-v="${esc(k)}" aria-label="Remover ${esc(d[1])}">×</button></div>`
          );
        })
        .join('')
    : '<p class="mute" style="margin:0">Nenhuma ferramenta.</p>';
}
function linhasDePericiaHTML(ficha, contas, chave, n, a0) {
  const a = (ficha.skA || {})[chave] || a0;
  return (
    `<div class="sk">` +
    `<button class="dot ${ficha.skills[chave] === 2 ? 'p2' : ficha.skills[chave] ? 'p1' : ''}" data-a="skill" data-v="${chave}"` +
    ` aria-label="Proficiência em ${n}"></button><button class="rl" data-a="skr" data-v="${chave}"><span>${n}<em` +
    (a !== a0 ? ' style="color:var(--gold)" title="Atributo trocado"' : '') +
    `>${SIGLA_DO_ATRIBUTO[a]}</em>` +
    (() => {
      const X = (ficha.skX || {})[chave];
      return X && (X.a || +X.b) ? `<em class="skx" style="color:var(--gold)" title="Bônus próprio">${esc(extraDaPericia(X))}</em>` : '';
    })() +
    dadosNaLinhaHTML(dadosNaPericia(ficha, chave)) + // 40-ficha/218
    `</span><b>${comSinal(contas.sk[chave])}</b></button><span></span></div>`
  );
}
/* aba Atributos e perícias */
function abaGeralHTML(ficha, contas) {
  let html = '';
  html +=
    `<div class="cols` +
    (largo() && !(FICHA_RAPIDA.ab && view === 'sessao') ? ' cols1' : '') +
    `"><div class="grid"><div class="card cat">` +
    `<h3>Atributos ` +
    `<span class="mute dica" style="font-family:Ic,var(--fb,Manrope);font-size:13px">toque no modificador para rolar</span>` +
    `</h3><div class="ac">` +
    ATRIBUTOS.map(
      a =>
        `<div class="at"><div class="n">${NOME_DO_ATRIBUTO[a]}</div>` +
        `<button class="m" data-a="chk" data-v="${a}"` +
        ` aria-label="Teste de ${NOME_DO_ATRIBUTO[a]}">${comSinal(contas.m[a])}</button><div class="sc">` +
        `<button data-a="attr" data-k="${a}" data-v="-1" aria-label="Diminuir ${NOME_DO_ATRIBUTO[a]}">−</button>` +
        `<span>${ficha.attr[a]}` +
        (contas.at[a] > ficha.attr[a] ? `<small style="color:var(--gold)" title="Item mágico"> → ${contas.at[a]}</small>` : '') +
        `</span><button data-a="attr" data-k="${a}" data-v="1" aria-label="Aumentar ${NOME_DO_ATRIBUTO[a]}">+</button></div>` +
        `<div class="sv">` +
        `<button class="dot ${contas.svP[a] ? 'p1' : ''}" data-a="save" data-v="${a}"` +
        ` aria-label="Proficiência em salvaguarda de ${NOME_DO_ATRIBUTO[a]}"></button>` +
        `<button class="rl2" data-a="svr" data-v="${a}">Salv. <b>${comSinal(contas.sv[a])}</b></button></div></div>`
    ).join('') +
    `</div></div>\n  </div><div class="grid"><div class="card peri">` +
    `<h3>Perícias ` +
    `<span class="mute dica" style="font-family:Ic,var(--fb,Manrope);font-size:13px">● proficiente · ◉ especialista</span> ` +
    `<button class="btn sm ghost" data-a="atrtest"` +
    ` style="float:right;font-family:Ic,var(--fb,Manrope)">⚙ Atributos</button></h3>` +
    PERICIAS.map(([k, n, a0]) => linhasDePericiaHTML(ficha, contas, k, n, a0)).join('') +
    `</div>\n  <div class="card"><h3>Idiomas e ferramentas</h3>\n  <label>Idiomas</label><div class="chips">` +
    (ficha.idiomas
      .map(
        (x, i) =>
          `<span class="chip on" style="display:inline-flex;gap:6px;align-items:center">${esc(x)}` +
          `<button class="x" data-a="idirm" data-v="${i}" aria-label="Remover ${esc(x)}"` +
          ` style="min-height:0;width:22px;height:22px">×</button></span>`
      )
      .join('') || '<span class="mute">Nenhum idioma anotado.</span>') +
    `</div>\n  <div class="expr" style="margin-top:8px"><select id="idi-s" aria-label="Adicionar idioma">` +
    `<optgroup label="Comuns">` +
    PROFS.IDI.comuns
      .filter(x => !ficha.idiomas.includes(x))
      .map(x => `<option>${x}</option>`)
      .join('') +
    `</optgroup><optgroup label="Raros">` +
    PROFS.IDI.raros
      .filter(x => !ficha.idiomas.includes(x))
      .map(x => `<option>${x}</option>`)
      .join('') +
    `</optgroup><option value="__outro">Outro…</option></select>` +
    `<button class="btn" data-a="idiadd">Adicionar</button></div>\n  ` +
    `<label style="margin-top:14px">Ferramentas ` +
    `<span class="mute" style="font-weight:600">● proficiente · ◉ especialista · toque no nome para rolar</span>` +
    `</label>\n  ${ferramentasHTML(ficha, contas)}\n  <div class="expr" style="margin-top:8px">` +
    `<select id="fer-s" aria-label="Adicionar ferramenta">` +
    ['Outras', 'Kits', 'Artesão', 'Jogos', 'Instrumentos', 'Veículos']
      .map(
        g =>
          `<optgroup label="${g}">` +
          PROFS.FER.filter(x => x[3] === g && !ficha.ferr[x[0]])
            .map(x => `<option value="${x[0]}">${x[1]}</option>`)
            .join('') +
          `</optgroup>`
      )
      .join('') +
    `</select><button class="btn" data-a="feradd">Adicionar</button></div></div></div></div>`;
  return html;
}
/* nome, inspiração, PV, avisos, números e abas */
function topoDaFichaHTML(ficha, contas, pendSub) {
  return (
    `<section class="sum"><div class="row" style="gap:14px;flex-wrap:nowrap">` +
    (ficha.foto
      ? imagemDaFoto(ficha, `width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid ${corDoAnel(ficha) || 'var(--gold)'};flex:none`)
      : '') +
    `<div style="min-width:0;flex:1">` +
    `<h1 class="nomeF clampme${ehGluglu(ficha.nome) ? ' glu' : ''}` +
    `"${ehGluglu(ficha.nome) ? ' data-a="glu" title="glu?"' : ''}>${esc(ficha.nome)}</h1><div class="sub">` +
    esc(nomesDasClasses(ficha, x => `${CLASSES[x.c].n}${x.sub ? ' (' + x.sub + ')' : ''} ${x.n}`)) +
    ` · ${esc(especieDe(ficha).n)} · ${esc(antecedenteDe(ficha).n)}</div></div></div>\n ` +
    `<div class="row" style="justify-content:flex-end">` +
    (FICHA_RAPIDA.ab && view === 'sessao'
      ? ''
      : `<button class="tbx fl-abre" data-a="flabre" title="PV, atributos e recursos">☰ Resumo</button>` +
        `<button class="tbx${PERFIL.dicas ? ' on' : ''}" data-a="dicas" aria-pressed="${!!PERFIL.dicas}"` +
        ` title="Mostrar ou esconder os textos de ajuda">ⓘ Dicas</button>`) +
    `<button class="insp ${ficha.insp ? 'on' : ''}" data-a="insp" aria-pressed="${ficha.insp}">` +
    `<i></i>Inspiração</button>${pvDaFichaBotao(ficha)}<span class="lvg">` +
    (contas.lvl < nivelMaximo(ficha)
      ? (n =>
          `<button class="btn${n && contas.lvl >= n ? ' ghost' : ' pri'}" data-a="lvl"` +
          (n && contas.lvl >= n ? ` title="A mesa está no nível ${n}"` : '') +
          `>⬆ ` +
          (n && contas.lvl < n ? 'Subir para o nível ' + (contas.lvl + 1) : 'Subir de nível') +
          `</button>`)(regraMeuNivel(ficha))
      : '') +
    (contas.lvl > 1 ? '<button class="btn ghost" data-a="lvldesce" aria-label="Descer de nível" title="Descer de nível">⬇</button>' : '') +
    `</span>${botaoMaisDaFichaHTML(ficha, contas)}</div></section>\n ` +
    (pendSub.length
      ? `<div class="info" style="margin-bottom:12px;border-left:4px solid` +
        ` var(--gold)">${esc(pendSub.map(x => CLASSES[x.c].n).join(' e '))} já ${pendSub.length > 1 ? 'podem' : 'pode'} ter` +
        ` subclasse. ` +
        `<button class="btn sm" data-a="escsub" data-v="${ficha.classes.indexOf(pendSub[0])}">Escolher subclasse</button></div>`
      : '') +
    `\n ` +
    (ficha.conc
      ? `<div class="info row" style="margin-bottom:12px;border-left:4px solid var(--sup);justify-content:space-between">` +
        `<span>Concentrando em <b>${esc(ficha.conc)}</b></span><span class="row">${botaoDaMagiaAtivaHTML(ficha)}` +
        `<button class="btn sm" data-a="rconc">Teste de concentração</button>` +
        `<button class="btn sm ghost" data-a="endconc">Encerrar</button></span></div>`
      : ficha.magiaAtiva
        ? `<div class="info row" style="margin-bottom:12px;border-left:4px solid var(--sup);justify-content:space-between">` +
          `<span>Magia ativa: <b>${esc(ficha.magiaAtiva)}</b></span><span class="row">${botaoDaMagiaAtivaHTML(ficha)}` +
          `<button class="btn sm ghost" data-a="fimmagiaativa">Encerrar</button></span></div>`
        : '') +
    faixaDosEfeitosAtivosHTML(ficha) + // poções e Arma Mágica de 2024 (40-ficha/197)
    `\n <div class="stats t-${abaDaFicha}">\n ` +
    `<div class="stat stca"><small>Classe de Armadura</small><b>${contas.ca}</b></div>\n ` +
    `<button class="stat" data-a="ini"><small>Iniciativa` +
    (ficha.iniA && ficha.iniA !== 'des' ? ' · ' + SIGLA_DO_ATRIBUTO[ficha.iniA] : '') +
    `</small><b>${comSinal(contas.ini)}</b></button>\n ` +
    `<div class="stat"><small>Deslocamento</small><b>${String(contas.desl).replace('.', ',')} m</b>` +
    (() => {
      const mv = movimentoDe(ficha, contas),
        L = TIPOS_DE_DESLOCAMENTO.filter(([q]) => mv[q]).map(([q, n]) => n.toLowerCase() + ' ' + String(mv[q]).replace('.', ','));
      return L.length ? `<small style="display:block;font-size:12px;margin-top:2px">${esc(L.join(' · '))} m</small>` : '';
    })() +
    `<button class="stTam" data-a="fichatam">Tamanho: ${esc(tamanhoDoPersonagemTx(ficha))}</button></div>\n ` +
    `<div class="stat"><small>Proficiência</small><b>${comSinal(contas.pb)}</b></div>\n ` +
    `<div class="stat stpas"><small>Percepção passiva</small><b>${contas.pas}</b></div>\n ` +
    `<div class="stat stpv"><small>Pontos de Vida</small>` +
    `<b>${ficha.pv.atual}<span style="font-size:15px;color:var(--mute)">/${contas.pv}</span></b></div>\n </div>\n ` +
    `<nav class="tabs">` +
    [
      ['geral', 'Atributos e perícias'],
      ['combate', 'Combate'],
      ['carac', 'Características'],
      ['magias', ehSw(ficha) ? 'Poderes' : 'Magias'],
      ['inv', 'Inventário'],
      ['notas', 'Anotações'],
      ['perso', 'Personagem']
    ]
      .map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${abaDaFicha === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</nav>` +
    (FICHA_RAPIDA.ab && view === 'sessao' ? '' : barraDoCelularHTML(ficha, contas))
  );
}
function desenhaFicha() {
  if (ehCpr(fichaAberta())) return cpDesenhaFicha();
  if (faltaSw5e(fichaAberta())) return void carregaSw5e().then(desenhaFicha); // ficha de SW5e: o catálogo chega antes (95-sw5e/030)
  const ficha = fichaAberta();
  magiasDosItens(ficha); // varinhas e cajados do inventário viram magias com carga (175-varinhas-cajados)
  if (FICHA_RAPIDA.ab && view !== 'sessao') fechaFichaRapida(true);
  if (!ficha) {
    if (FICHA_RAPIDA.ab) {
      fechaFichaRapida();
      return;
    }
    vaiPara('inicio');
    return;
  }
  aplicaTema(ficha);
  poeMagiasSempre(ficha); // classe, subclasse e talentos (161-magias-sempre-preparadas)
  aplicaEscolhas(ficha); // perícias, armas e poderes escolhidos no SW5e (40-ficha/130)
  sincronizaLaminasPsiquicas(ficha); // Lâmina da Alma (40-ficha/198)
  sincronizaArmasDaArmadura(ficha); // Armeiro (40-ficha/204)
  sincronizaArmasDosLivros(ficha); // espinhos, garras e mordidas (40-ficha/208)
  sincronizaRaioSolar(ficha); // Raio Solar Radiante (40-ficha/203)
  if (typeof sincronizaArmasDaBesta === 'function') sincronizaArmasDaBesta(ficha); // Forma da Besta (40-ficha/202)
  const contas = calcula(ficha);
  if (ficha.pv.atual > contas.pv) ficha.pv.atual = contas.pv;
  if (!HISTORICO_DA_FICHA.u[ficha.id] || Date.now() - ultimaEdicao > 1500) HISTORICO_DA_FICHA.u[ficha.id] = retratoDaFicha(ficha);
  const pendSub = ficha.classes.filter(x => +x.n >= REGRAS_DND.subNv(x.c, ficha.sis) && !x.sk);
  let html = topoDaFichaHTML(ficha, contas, pendSub);
  if (abaDaFicha === 'geral') {
    html += abaGeralHTML(ficha, contas);
  } else if (abaDaFicha === 'combate') {
    html += abaCombateHTML(ficha, contas);
  } else if (abaDaFicha === 'carac') {
    html += abaCaracteristicasHTML(ficha, contas);
  } else if (abaDaFicha === 'magias') {
    html += abaMagiasHTML(ficha, contas);
  } else if (abaDaFicha === 'notas') {
    html += notasHTML(ficha);
  } else if (abaDaFicha === 'inv') {
    html += abaInventarioHTML(ficha, contas);
  } else {
    html += abaPersonagemHTML(ficha, contas);
  }
  html = faixaDaFichaHTML(ficha) + html;
  const alvoEl = FICHA_RAPIDA.ab && view === 'sessao' && $('#fichaRapB') ? $('#fichaRapB') : $('#v-ficha');
  if (alvoEl.id !== 'fichaRapB') {
    const k = html.indexOf('<nav class="tabs">');
    if (k > 0) html = `${html.slice(0, k)}<div class="flay">${ladoDaFichaHTML(ficha, contas)}<div class="flmain">${html.slice(k)}</div></div>`;
  }
  poeFichaNaTela(ficha, contas, html, alvoEl);
  if (soLeitura && ficha.id === ID_SO_LEITURA)
    alvoEl.querySelectorAll('input,select,textarea').forEach(e => {
      e.disabled = true;
    });
}
const extraDaPericia = X => [X.a ? '+' + SIGLA_DO_ATRIBUTO[X.a] : '', +X.b ? comSinal(+X.b) : ''].filter(Boolean).join(' ');
const mudaFicha = fn => {
  const f = fichaAberta();
  fn(f);
  salvaFicha(f);
  desenhaFicha();
};
function extrasDaCaHTML(ficha) {
  const L = ficha.caX || [],
    comCa = (ficha.feats || []).filter(x => +x.ca && (!x.g || caracteristicaVale(ficha, x)));
  return (
    `<div style="margin-top:12px"><label>Bônus de CA de talentos, dádivas e efeitos</label>\n ` +
    L.map(
      (x, i) =>
        `<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap;padding:4px 0;border-bottom:1px solid` +
        ` var(--line)">` +
        `<input type="checkbox" data-a="caxon" data-v="${i}"${x.on !== false ? ' checked' : ''}` +
        ` style="width:20px;min-height:20px" aria-label="Ligar ${esc(x.n)}">` +
        `<span style="flex:1;min-width:0">${esc(x.n || 'Bônus')}</span><b>${comSinal(+x.v || 0)}</b>` +
        `<button class="x" data-a="caxrm" data-v="${i}" aria-label="Remover ${esc(x.n)}">×</button></div>`
    ).join('') +
    `\n ` +
    comCa
      .map(
        x =>
          `<div class="row mute" style="gap:8px;padding:4px 0;font-size:14px;border-bottom:1px solid var(--line)">` +
          `<span style="flex:1">${esc(x.n)} <i>(característica)</i></span><b>${comSinal(+x.ca)}</b></div>`
      )
      .join('') +
    `\n ` +
    (+ficha.caBonus
      ? `<div class="row mute" style="gap:8px;padding:4px 0;font-size:14px"><span style="flex:1">Bônus extra antigo</span>` +
        `<b>${comSinal(+ficha.caBonus)}</b><button class="x" data-a="caxold" aria-label="Converter">✎</button></div>`
      : '') +
    `\n <div class="row" style="gap:6px;margin-top:6px;flex-wrap:nowrap">` +
    `<input id="cax-n" placeholder="Ex.: Bênção do patrono, Escudo da Fé" aria-label="Nome do bônus"` +
    ` style="flex:1;min-width:0">` +
    `<input id="cax-v" type="number" inputmode="numeric" value="1" aria-label="Valor" style="width:70px">` +
    `<button class="btn sm" data-a="caxadd">+</button></div>\n ` +
    `<p class="mute dica" style="font-size:12px;margin:4px 0 0">Desmarque para desligar sem apagar (ex.: Escudo da Fé` +
    ` quando a concentração acaba). Talentos homebrew com CA e itens mágicos já somam sozinhos.</p></div>`
  );
}
/* ---- ficha rápida dentro da mesa ---- */
const FICHA_RAPIDA = { ab: false };
function cabecalhoDaFichaRapida() {
  const ficha = fichaAberta();
  if (ficha && ehCpr(ficha)) {
    const contas = cpCalcula(ficha),
      A = ficha.cp.armad,
      elemento = $('#frNome'),
      p = $('#frPv'),
      pb = q => (A[q] && A[q].k ? A[q].pbAt : 0);
    if (elemento) elemento.textContent = '🧾 ' + (ficha.nome || 'Ficha');
    if (p) p.textContent = 'PV ' + ficha.pv.atual + '/' + contas.pv + ' · PB ' + pb('cabeca') + '/' + pb('corpo');
    return;
  }
  const contas = ficha && calcula(ficha),
    n = $('#frNome'),
    p = $('#frPv');
  if (n && ficha) n.textContent = '🧾 ' + (ficha.nome || 'Ficha');
  if (p && contas) p.textContent = 'PV ' + ficha.pv.atual + '/' + contas.pv + (+ficha.pv.temp ? ' +' + ficha.pv.temp : '') + ' · CA ' + contas.ca;
}
function fechaFichaRapida(silencio) {
  FICHA_RAPIDA.ab = false;
  const el = $('#fichaRap');
  if (el) {
    el.classList.remove('on');
    el.innerHTML = '';
  }
  document.body.classList.remove('frab');
  if (!silencio) desenhaBarraDaMesa();
}
