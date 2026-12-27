/* ---- criar / salvar ---- */
async function novoToken(dadosDoToken, indice) {
  const centro = centroDaTela(),
    cel = tamanhoDaCelula(),
    rows = [];
  for (let i = 0; i < (indice || 1); i++) {
    const token = {
      id: uid(),
      sessao: SESSAO.id,
      dono: dadosDoToken.dono || null,
      membro: dadosDoToken.membro || null,
      nome: dadosDoToken.nome || null,
      cor: dadosDoToken.cor || null,
      img: dadosDoToken.img || null,
      x: dadosDoToken.x != null ? dadosDoToken.x + i * cel * (+dadosDoToken.tam || 1) : centro.x + i * cel * (+dadosDoToken.tam || 1),
      y: dadosDoToken.y != null ? dadosDoToken.y : centro.y + (+dadosDoToken.oy || 0),
      tam: +dadosDoToken.tam || 1,
      oculto: !!dadosDoToken.oculto && !!SESSAO.souMestre
    };
    if (dadosDoToken.dados && MAPA.v2 !== false) token.dados = clone(dadosDoToken.dados);
    if (MAPA.and && MAPA.v2 !== false) token.dados = { ...(token.dados || {}), and: MAPA.and };
    if (dadosDoToken.img2 && MAPA.v2 !== false) token.img2 = dadosDoToken.img2;
    if (indice > 1 && dadosDoToken.nome) token.nome = dadosDoToken.nome + ' ' + (i + 1);
    encaixaNaGrade(token);
    rows.push(token);
  }
  const resposta = await insereTokensComFotos(rows, linhas => insereInsistindo('sessao_tokens', linhas)); // a foto vai para sessao_fotos (108)
  if (resposta && resposta.error) {
    if (/dados/i.test(resposta.error.message || '')) {
      MAPA.v2 = false;
      rows.forEach(t => delete t.dados);
      return novoToken({ ...dadosDoToken, dados: null }, indice);
    }
    if (ehTabelaFaltando(resposta.error)) {
      MAPA.off = true;
      desenhaMesa();
    } else
      avisaNaMesa(
        /row-level|policy|permission/i.test(resposta.error.message || '') && !SESSAO.souMestre
          ? 'Para jogadores criarem invocações, o mestre precisa rodar o arquivo supabase_mapa2.sql no Supabase.'
          : 'Não foi possível criar o token: ' + resposta.error.message
      );
    return false;
  }
  rows.forEach(t => {
    MAPA.imgs[t.id] = t.img || '';
    if (t.img2) MAPA.imgs2[t.id] = t.img2;
    const x = { ...t };
    delete x.img;
    delete x.img2;
    MAPA.toks.set(t.id, x);
  });
  desenhaMapaTokens();
  desenhaBarraDaMesa();
  return true;
}
function desenhaBarraDaMesa() {
  const fr = $('#fichaRap');
  if (fr) fr.classList.toggle('cheio', !!MAPA.cheio);
  if (view === 'sessao' && abaDaSessao === 'mapa' && $('.mapabar')) {
    const tmp = document.createElement('div');
    tmp.innerHTML = mapaBarHTML();
    $('.mapabar').replaceWith(tmp.firstElementChild);
    const f = $('#mpFly');
    if (f) f.innerHTML = mapaVooHTML();
    acomodaFila();
  }
}
async function salvaMapa(img, grade = gradeDoMapa()) {
  const now = Date.now();
  if (MAPA.and) {
    const o = OBJETOS_DA_MESA.m.get(MAPA.and);
    if (!o || !(await gravaAndar({ id: o.id, dados: { ...o.dados, iv: now } }, img || ''))) throw new Error('o andar não foi salvo');
    desenhaMapa();
    return;
  }
  let larguraDoMapaNovo = MAPA_PADRAO.w,
    alturaDoMapaNovo = MAPA_PADRAO.h;
  if (img) {
    const im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('Imagem inválida'));
      i.src = img;
    });
    larguraDoMapaNovo = im.naturalWidth;
    alturaDoMapaNovo = im.naturalHeight;
  }
  const o = { sessao: SESSAO.id, img: img || null, w: larguraDoMapaNovo, h: alturaDoMapaNovo, grade: grade, v: now, iv: img ? now : 0 };
  const r = await SUPABASE.from('sessao_mapa').upsert(o);
  if (r && r.error) throw r.error;
  MAPA.meta = { v: now, iv: o.iv, w: larguraDoMapaNovo, h: alturaDoMapaNovo, grade: grade };
  MAPA.img = img || null;
  MAPA.vw.ok = false;
  desenhaMapa();
  mandaParaMesa('mapa', {});
}
function janelaDoMapaHTML() {
  return (
    `<h3>` +
    (MAPA.and ? 'Imagem de ' + esc(nomeDoAndar(MAPA.and)) : 'Mapa da sessão') +
    `</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 10px">Os tokens continuam onde estão. Depois ajuste a grade em ` +
    `<b>▦ Grade</b>.</p>\n <label class="btn pri" style="cursor:pointer;width:100%">Enviar imagem do mapa` +
    `<input type="file" id="mp-f" accept="image/*" hidden></label>\n ` +
    `<label class="btn" style="cursor:pointer;width:100%;margin-top:8px">Importar mapa com paredes` +
    `<input type="file" id="mp-vtt" accept=".dd2vtt,.uvtt,.df2vtt,.json" hidden></label>` +
    `<p class="mute" style="font-size:13px;margin:6px 0 0">Aceita arquivos Universal VTT (.dd2vtt, .uvtt), como os do` +
    ` Dungeondraft e do Dungeon Alchemist. Grade, paredes, portas e luzes entram prontas e substituem as atuais.</p>\n ` +
    (imagensDaMesa.length
      ? `<label style="margin-top:12px">Ou use uma imagem já enviada na sessão</label>` +
        `<div class="imggrid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr));margin-top:6px;max-height:260px;overflow:auto">` +
        imagensDaMesa
          .map(
            x =>
              `<button class="imgcard" data-a="mpdaimg" data-v="${x.id}" title="${esc(x.titulo || x.legenda || '')}">` +
              `<img src="${imagemSegura(x.mini)}"` +
              ` alt="${esc(x.titulo || x.legenda || 'Imagem')}">${x.titulo ? `<span><b>${esc(x.titulo)}</b></span>` : ''}</button>`
          )
          .join('') +
        `</div>`
      : '') +
    `\n <button class="btn ghost" data-a="mpbranco" style="width:100%;margin-top:12px">Usar grade em branco</button>\n ` +
    `<p class="mute" id="mp-st" style="font-size:13px;margin:8px 0 0"></p>\n ` +
    `<div class="row" style="justify-content:flex-end;margin-top:8px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
/* ---- galeria de tokens genéricos ---- */
/* [pasta, nome, figura (TKA_P), tamanho, cor, cenário] */
function desenhaArteDosTokens() {
  const lista = [...document.querySelectorAll('img[data-tka]')].filter(e => e.offsetParent !== null);
  if (!lista.length) return;
  const t = performance.now();
  for (const e of lista) {
    const u = imagemGenerica(TOKENS_GENERICOS[+e.dataset.tka], 112);
    if (u) e.src = u;
    e.removeAttribute('data-tka');
    if (performance.now() - t > 14) break;
  }
  requestAnimationFrame(desenhaArteDosTokens);
}
document.addEventListener(
  'toggle',
  e => {
    if (e.target.id === 'tk-gen' && e.target.open) desenhaArteDosTokens();
  },
  true
);
/* h = monstro da Oficina ou do SRD. Fora de act: o clique manda o evento como segundo argumento */
/* os dados de um token de monstro: a ficha vai junto, sem a imagem, e as ações das próximas fases ficam guardadas (mod/mesa/160) */
function tokenDeMonstro(doLivro) {
  const monstro = { ...monstroVazio(), ...doLivro, at: { ...monstroVazio().at, ...(doLivro.at || {}) } };
  const { img, updatedAt, ...ficha } = guardaAcoesDasFases(clone(monstro));
  const pv = pvDoMonstro(monstro);
  return {
    dono: usuarioLogado.id,
    nome: monstro.nome,
    cor: null,
    img: imagemSegura(monstro.img) || arteDoMonstro(monstro),
    tam: TAMANHO_EM_QUADRADOS[monstro.tam] || 1,
    dados: { mon: ficha, hp: pv, max: pv, ca: +monstro.ca || 10, temp: 0, cond: [], pub: !SESSAO.souMestre }
  };
}
async function tokenMonstroCria(botao, doLivro) {
  const token = tokenDeMonstro(doLivro);
  const quantos = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1));
  botao.disabled = true;
  const criou = await novoToken(
    {
      ...token,
      cor: $('#tk-c') ? $('#tk-c').value : null,
      img: imagemSegura(doLivro.img) || imagemDoToken || token.img,
      oculto: !!($('#tk-o') && $('#tk-o').checked)
    },
    quantos
  );
  if (criou) fechaJanela();
  else botao.disabled = false;
}
function tokenBibliotecaHTML() {
  const lista = Object.values(CRIACOES)
    .filter(h => h && !h.deleted && h.tipo === 'tok')
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  const P = [...new Set(lista.map(h => h.pasta || 'Geral'))].sort();
  return (
    `<details id="tk-bib" style="margin-bottom:12px"${lista.length ? ' open' : ''}>` +
    `<summary style="cursor:pointer;font-weight:600">⭐ Sua biblioteca (${lista.length})</summary>` +
    `<div style="margin-top:6px">` +
    (P.length > 1
      ? `<div class="chips" style="gap:4px;margin-bottom:6px">` +
        `<button class="chip on" data-a="tkbpasta" data-v="">Todas</button>` +
        P.map(p => `<button class="chip" data-a="tkbpasta" data-v="${esc(p)}">📁 ${esc(p)}</button>`).join('') +
        `</div>`
      : '') +
    `\n <div class="tkgrid" id="tk-bl">` +
    lista
      .map(
        h =>
          `<div class="tkg" data-p="${esc(h.pasta || 'Geral')}">` +
          `<button data-a="mptokbib" data-id="${esc(h.id)}" title="Colocar ${esc(h.nome)} no mapa">` +
          (h.img
            ? `<img class="tkgi" src="${imagemSegura(h.img)}" alt="">`
            : `<span class="tkgi" style="background:${esc(h.cor || '#b3263a')}">${esc((h.nome || '?')[0])}</span>`) +
          `<span class="tkgn">${esc(h.nome || 'Token')}</span></button>` +
          `<button class="tkgs" data-a="tkbedit" data-id="${esc(h.id)}" title="Editar"` +
          ` aria-label="Editar ${esc(h.nome)}">✏</button></div>`
      )
      .join('') +
    `<div class="tkg">` +
    `<button data-a="tkbedit" data-id="" title="Criar um token com sua imagem">` +
    `<span class="tkgi" style="background:var(--panel2);color:var(--mute)">＋</span>` +
    `<span class="tkgn">Novo</span></button></div></div>\n ` +
    `<p class="mute" style="font-size:12px;margin:6px 0 0">Seus tokens, com suas imagens, organizados em pastas. Também dá` +
    ` para guardar um token do mapa pelo card dele (⭐ Biblioteca).</p></div></details>`
  );
}
function bancoDeTokensFiltra() {
  const q = tiraAcentos(($('#tk-gq') || {}).value || '').trim(),
    cb = document.querySelector('#tk-gen [data-a=tkgcat].on'),
    c = cb ? cb.dataset.v : '';
  document.querySelectorAll('#tk-gl .tkg').forEach(x => (x.hidden = (!!c && x.dataset.c !== c) || (!!q && !x.dataset.n.includes(q))));
}
function tokenBibliotecaEditorHTML(id) {
  const criacao = id ? CRIACOES[id] : null,
    pastas = [
      ...new Set(
        Object.values(CRIACOES)
          .filter(x => x && !x.deleted && x.tipo === 'tok')
          .map(x => x.pasta || 'Geral')
      )
    ];
  imagemDoTokenNovo = criacao ? criacao.img || null : null;
  return (
    `<h3>${criacao ? 'Editar token' : 'Novo token na biblioteca'}</h3>` +
    `<div class="row" style="gap:10px;align-items:center;margin-bottom:8px"><span id="tkb-prev">` +
    (imagemDoTokenNovo
      ? `<img src="${imagemSegura(imagemDoTokenNovo)}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">`
      : '<span class="tkgi" style="width:56px;height:56px;background:var(--panel2)">?</span>') +
    `</span><label class="btn sm" style="cursor:pointer">🖼 ${imagemDoTokenNovo ? 'Trocar imagem' : 'Escolher imagem'}` +
    `<input type="file" id="tkb-f" accept="image/*" hidden></label>` +
    (imagemDoTokenNovo ? '<button class="btn sm ghost" data-a="tkbsemimg">Sem imagem</button>' : '') +
    `</div>\n <div class="mini"><div style="grid-column:span 2"><label for="tkb-n">Nome</label>` +
    `<input id="tkb-n" maxlength="40" value="${esc(criacao ? criacao.nome : '')}"></div><div><label for="tkb-p">Pasta</label>` +
    `<input id="tkb-p" maxlength="30" list="tkb-pl" value="${esc(criacao ? criacao.pasta || 'Geral' : 'Geral')}">` +
    `<datalist id="tkb-pl">${pastas.map(p => `<option value="${esc(p)}">`).join('')}<option value="Montarias">` +
    `<option value="Invocações"><option value="Monstros"><option value="Aliados">` +
    `<option value="Objetos"></datalist></div></div>\n <div class="mini"><div class="tamg">` +
    `<label for="tkb-t">Tamanho` +
    `</label>${seletorDeTamanho('id="tkb-t"', criacao ? +criacao.tam || 1 : 1)}${caixaDeTamanho(criacao ? +criacao.tam || 1 : 1)}</div>` +
    `<div><label for="tkb-pv">PV</label><input id="tkb-pv" type="number" min="0" value="${esc(criacao ? criacao.pv || '' : '')}"></div>` +
    `<div><label for="tkb-ca">CA</label>` +
    `<input id="tkb-ca" type="number" min="0" value="${esc(criacao && criacao.ca != null ? criacao.ca : '')}"></div>` +
    `<div><label for="tkb-c">Cor</label>` +
    `<input id="tkb-c" type="color" value="${esc((criacao && criacao.cor) || '#b3263a')}" style="min-height:40px"></div></div>\n ` +
    `<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">` +
    (criacao ? `<button class="btn ghost" data-a="tkbrm" data-id="${esc(criacao.id)}" style="color:var(--acc)">Apagar</button>` : '<span></span>') +
    `<span class="row" style="gap:8px"><button class="btn" data-a="mptoknovo">Voltar</button>` +
    `<button class="btn pri" data-a="tkbsalva" data-id="${esc(criacao ? criacao.id : '')}">Salvar</button></span></div>`
  );
}
let imagemDoTokenNovo = null;
function personagensSemTokenHTML(sem) {
  return (
    `<label>Personagens da mesa</label><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">` +
    sem
      .map(m => `<button class="btn sm" data-a="mpaddmembro" data-u="${esc(m.user_id)}">${esc((m.ficha && m.ficha.nome) || m.nick || 'Jogador')}</button>`)
      .join('') +
    `</div>`
  );
}
function bestiarioDoTokenHTML() {
  return (
    `<details id="tk-srd" style="margin-bottom:12px">` +
    `<summary style="cursor:pointer;font-weight:600">📖 ${nomeDoBestiario()} (${Object.keys(monstrosDoModo()).length})` +
    `</summary><div style="margin-top:6px">` +
    `<input id="tk-sq" type="search" placeholder="🔎 Nome, tipo ou nd5" aria-label="Procurar monstro"` +
    ` style="margin-bottom:4px"><span class="srdc mute" style="font-size:12px"></span>` +
    `<div id="tk-sl" style="max-height:240px;overflow:auto">${srdListaHTML('tok')}</div>${creditoDoBestiario()}</div>` +
    `</details>`
  );
}
function monstrosDaOficinaHTML(mons) {
  return (
    `<label>Monstros da Oficina</label>` +
    (() => {
      const P = pastasDoTipo('mon');
      return P.length
        ? `<select id="tk-mp" aria-label="Pasta dos monstros" style="margin-bottom:6px"><option value="">Todas as pastas</option>` +
            P.map(p => `<option value="${esc(p)}">${'\u00a0\u00a0'.repeat(p.split('/').length - 1)}📁 ${esc(p.split('/').pop())}</option>`).join('') +
            `</select>`
        : '';
    })() +
    `<input id="tk-mq" type="search" placeholder="🔎 Procurar monstro" aria-label="Procurar monstro"` +
    ` style="margin-bottom:6px">` +
    `<div class="row" id="tk-ml" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;max-height:180px;overflow:auto">` +
    mons
      .map(
        h =>
          `<button class="btn sm" data-a="mptokmon" data-id="${esc(h.id)}" data-p="${esc(h.pasta || '')}"` +
          ` data-n="${esc(tiraAcentos(h.nome + ' ' + (h.en || '')))}">` +
          (h.img
            ? `<img src="${imagemSegura(h.img)}" alt=""` +
              ` style="width:22px;height:22px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:4px">`
            : '') +
          `${esc(h.nome || 'Monstro')} <span class="mute" style="font-weight:500">ND ${esc(h.nd || '0')}</span></button>`
      )
      .join('') +
    `</div>` +
    `<p class="mute" style="font-size:12px;margin:-6px 0 12px">Usa a quantidade e o "ocultar" abaixo. Já vem com PV, CA e a` +
    ` ficha do monstro.</p>`
  );
}
function inimigosDoLivroHTML(souMestre, CPM) {
  return CPM && souMestre && window.CPR_INI
    ? `<label>Inimigos do livro</label><div class="row cpinil" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">` +
        CPR_INI.map(
          x =>
            `<button class="chip${MAPA.tkIni === x.k ? ' on' : ''}" data-a="cpInimigo" data-v="${x.k}"` +
            ` title="${esc(x.nota || '')}">${esc(x.n)} <span class="mute" style="font-size:12px">` +
            ({ capanga: 'capanga', tenente: 'tenente', mini: 'mini-chefe', chefe: 'chefe' }[x.nivel] || '') +
            `</span></button>`
        ).join('') +
        `</div><div id="tk-inix" class="mute" style="font-size:13px;margin-bottom:8px">` +
        (MAPA.tkIni ? cpIniciativaResumo(MAPA.tkIni) : 'Toque num inimigo para preencher PV, PB, REF, Evasão e armas.') +
        `</div>`
    : '';
}
function mapaTokenJanelaHTML() {
  const souMestre = SESSAO.souMestre,
    CPM = mesaEhCyberpunk(SESSAO),
    sem = souMestre ? membrosDaMesa.filter(m => ![...MAPA.toks.values()].some(t => t.membro === m.user_id)) : [];
  const mons = CPM
    ? []
    : Object.values(CRIACOES)
        .filter(h => h && !h.deleted && h.tipo === 'mon' && criacaoDoModo(h)) // os inimigos da Oficina do SW5e só nas mesas de SW5e
        .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  return (
    `<h3>${souMestre ? 'Novo token' : 'Nova invocação'}</h3>` +
    (souMestre
      ? ''
      : `<p class="mute" style="font-size:13px;margin:0 0 10px">Para criaturas que você invoca ou controla. Você pode mover e editar o token.</p>`) +
    inimigosDoLivroHTML(souMestre, CPM) +
    (CPM ? (souMestre ? cpCoberturaJanelaHTML() : '') + cpVeiculoJanelaHTML() : '') +
    (CPM
      ? ''
      : mons.length
        ? monstrosDaOficinaHTML(mons)
        : `<p class="mute" style="font-size:13px;margin:0 0 12px">Monstros que você criar na Oficina de Homebrew aparecem aqui.</p>`) +
    (!CPM && Object.keys(monstrosDoModo()).length ? bestiarioDoTokenHTML() : '') +
    (CPM ? tokenBibliotecaHTML() : tkGenHTML() + tokenBibliotecaHTML()) +
    `${sem.length ? personagensSemTokenHTML(sem) : ''}\n <label style="margin-top:4px">Criatura ou objeto</label>\n ` +
    `<div class="mini"><div><label for="tk-n">Nome</label><input id="tk-n" placeholder="` +
    (CPM ? 'Ex.: Booster, Segurança corporativo, Drone' : 'Ex.: Goblin, Baú, Dragão') +
    `"></div><div><label for="tk-q">Quantidade</label>` +
    `<input id="tk-q" type="number" min="1" max="20" value="1" inputmode="numeric"></div><div class="tamg">` +
    `<label for="tk-t">Tamanho</label>${seletorDeTamanho('id="tk-t"', 1)}${caixaDeTamanho(1)}</div></div>\n ` +
    `<label style="margin-top:8px">Cor</label><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">` +
    CORES_MESA.map(
      (c, i) => `<button class="mtcor${i === 0 ? ' on' : ''}" data-a="tkcor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`
    ).join('') +
    `<input type="color" id="tk-c" value="${CORES_MESA[0]}" aria-label="Outra cor"` +
    ` style="width:44px;height:36px;padding:2px;min-height:36px"></div>\n ` +
    `<div class="row" style="gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap">` +
    `<label class="btn sm" style="cursor:pointer">Imagem (opcional)` +
    `<input type="file" id="tk-f" accept="image/*" hidden></label>` +
    `<span class="mute" id="tk-fs" style="font-size:13px"></span></div>\n ` +
    (souMestre
      ? `<label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0">` +
        `<input type="checkbox" id="tk-o" style="width:20px;min-height:20px"> Ocultar dos jogadores (só você vê)</label>` +
        `<p class="mute" style="font-size:12px;margin:2px 0 0 28px">Se um jogador puder sentir a criatura, você recebe um aviso e decide.</p>`
      : '') +
    `<div class="mini" style="margin-top:8px"><div><label for="tk-pv">PV (opcional)</label>` +
    `<input id="tk-pv" type="number" inputmode="numeric" min="1"></div>` +
    `<div><label for="tk-ca">${CPM ? 'PB da armadura (opcional)' : 'CA (opcional)'}</label>` +
    `<input id="tk-ca" type="number" inputmode="numeric" min="0"></div>` +
    (CPM ? '<div><label for="tk-ref">REF (iniciativa)</label><input id="tk-ref" type="number" ' + 'inputmode="numeric" min="0" max="15"></div>' : '') +
    `</div>\n <div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="mptokcria">Colocar no mapa</button></div>`
  );
}
let imagemDoToken = null;
document.addEventListener('change', e => {
  if (e.target.id === 'cpq-w') abreJanela(cpJanelaDeAtaqueHTML({ w: +e.target.value }));
  else if (e.target.id === 'cpq-i') abreJanela(cpJanelaDeAtaqueHTML({ i: +e.target.value }));
});
document.addEventListener('input', evento => {
  const k = evento.target.dataset && evento.target.dataset.mpg;
  if (!k || !SESSAO || !SESSAO.souMestre) return;
  if (!MAPA.meta) MAPA.meta = { w: MAPA_PADRAO.w, h: MAPA_PADRAO.h, grade: { ...MAPA_PADRAO.grade }, v: 0, iv: 0, local: true };
  const grade = (MAPA.meta.grade = gradeDoMapa());
  if (k === 'on') grade.on = evento.target.checked;
  else if (k === 'cor') grade.cor = evento.target.value;
  else grade[k] = Math.max(0, +evento.target.value || 0);
  if (k === 'cel') {
    grade.cel = Math.max(15, grade.cel);
    const v = $('#mpg-celv');
    if (v) v.textContent = grade.cel;
    ['ox', 'oy'].forEach(q => {
      const el = $('#mpg-' + q);
      if (el) {
        el.max = grade.cel;
        if (grade[q] > grade.cel) {
          grade[q] = 0;
          el.value = 0;
        }
      }
    });
  }
  desenhaMapaGrade();
  desenhaMapaTokens();
});
document.addEventListener('change', async e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.id === 'mp-f' && alvoDoClique.files && alvoDoClique.files[0]) {
    const elemento = $('#mp-st');
    try {
      if (elemento) elemento.textContent = 'Preparando o mapa…';
      let u = await comprimeImagem(alvoDoClique.files[0], 2400, 0.82);
      if (u.length > 3300000) u = await comprimeImagem(alvoDoClique.files[0], 1800, 0.72);
      if (u.length > 3300000) u = await comprimeImagem(alvoDoClique.files[0], 1400, 0.65);
      if (elemento) elemento.textContent = 'Enviando…';
      await salvaMapa(u);
      fechaJanela();
    } catch (err) {
      if (elemento) elemento.textContent = 'Não foi possível usar essa imagem. ' + ((err && err.message) || '');
    }
  }
  if (alvoDoClique.id === 'tkb-f' && alvoDoClique.files && alvoDoClique.files[0]) {
    try {
      imagemDoTokenNovo = await comprimeImagem(alvoDoClique.files[0], 160, 0.8);
      const p = $('#tkb-prev');
      if (p) p.innerHTML = `<img src="${imagemDoTokenNovo}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">`;
    } catch (err) {}
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mpimg1 && alvoDoClique.files && alvoDoClique.files[0]) {
    const token = MAPA.toks.get(alvoDoClique.dataset.mpimg1);
    if (!token) return;
    try {
      const u = await comprimeImagem(alvoDoClique.files[0], 160, 0.8);
      trocaImagemDoToken(token, u);
    } catch (err) {
      avisaNaMesa('Não foi possível abrir essa imagem.');
    }
    return;
  }
  if (alvoDoClique.id === 'tk-f' && alvoDoClique.files && alvoDoClique.files[0]) {
    try {
      imagemDoToken = await comprimeImagem(alvoDoClique.files[0], 160, 0.8);
      const s = $('#tk-fs');
      if (s) s.textContent = 'Imagem pronta.';
    } catch (err) {
      const s = $('#tk-fs');
      if (s) s.textContent = 'Não foi possível abrir essa imagem.';
    }
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mpimg2 && alvoDoClique.files && alvoDoClique.files[0]) {
    const token = MAPA.toks.get(alvoDoClique.dataset.mpimg2);
    if (!token) return;
    try {
      const u = await comprimeImagem(alvoDoClique.files[0], 160, 0.8);
      MAPA.imgs2[token.id] = u;
      salvaDadosDoToken(token, {}, { i2: u });
    } catch (err) {
      avisaNaMesa('Não foi possível abrir essa imagem.');
    }
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.luz) {
    MAPA['luz' + (alvoDoClique.dataset.luz === 'r' ? 'R' : 'R2')] = Math.max(0, +alvoDoClique.value || 0);
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.iev) {
    const objeto = OBJETOS_DA_MESA.m.get(alvoDoClique.dataset.iev);
    if (objeto) {
      const v = alvoDoClique.value === '' ? 0 : +alvoDoClique.value || 0;
      alvoDoClique.blur();
      gravaObjeto({ ...objeto, dados: { ...objeto.dados, v } });
    }
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mpst) {
    const token = MAPA.toks.get(alvoDoClique.dataset.id);
    if (!token) return;
    const k = alvoDoClique.dataset.mpst,
      v = k === 'nome2' ? alvoDoClique.value.trim().slice(0, 40) || undefined : alvoDoClique.value === '' ? undefined : Math.max(0, +alvoDoClique.value || 0);
    const p = { [k]: v };
    if (k === 'max' && v !== undefined && (token.dados || {}).hp === undefined) p.hp = v;
    salvaDadosDoToken(token, p);
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mppub) {
    const tk = MAPA.toks.get(alvoDoClique.dataset.mppub);
    if (tk) salvaDadosDoToken(tk, { pub: alvoDoClique.checked ? 1 : undefined });
    return;
  }
  if (alvoDoClique.id === 'hb-img' && alvoDoClique.files && alvoDoClique.files[0] && criacaoAberta) {
    try {
      criacaoAberta.img = await comprimeImagem(alvoDoClique.files[0], 160, 0.8);
      desenhaEditorDeCriacao();
    } catch (err) {}
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.cmarea !== undefined) {
    try {
      localStorage.areaAuto = alvoDoClique.checked ? '1' : '0';
    } catch (e) {}
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.ef && efeitoEditado) {
    efeitoEditado[alvoDoClique.dataset.ef] = alvoDoClique.value;
    if (alvoDoClique.value === '') delete efeitoEditado[alvoDoClique.dataset.ef];
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mselplano !== undefined && alvoDoClique.value) {
    const valor = alvoDoClique.value;
    selecaoItens()
      .T.filter(podeMexerNoToken)
      .forEach(tk => salvaDadosDoToken(tk, { plano: valor === 'material' ? undefined : valor, piscarEt: undefined }));
    alvoDoClique.value = '';
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mpplano) {
    const token = MAPA.toks.get(alvoDoClique.dataset.mpplano);
    if (!token) return;
    const v = alvoDoClique.value;
    salvaDadosDoToken(token, { plano: v === 'material' ? undefined : v, piscarEt: undefined });
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.aurapre && alvoDoClique.value) {
    const token = MAPA.toks.get(alvoDoClique.dataset.aurapre);
    if (!token) return;
    const valor = alvoDoClique.value;
    alvoDoClique.value = '';
    if (valor === 'custom') {
      abreJanela(
        `<h3>✨ Aura personalizada</h3><div class="mini"><div style="grid-column:span 2"><label for="au-n">Nome</label>` +
          `<input id="au-n" maxlength="40" placeholder="Ex.: Aura de Gelo"></div><div><label for="au-r">Raio (m)</label>` +
          `<input id="au-r" type="number" min="0.5" step="0.5" value="3"></div></div><div class="mini">` +
          `<div><label for="au-c">Cor</label><input id="au-c" type="color" value="#38bdf8" style="min-height:40px"></div>` +
          `<div><label for="au-s">Bônus nas salvaguardas de aliados dentro</label>` +
          `<input id="au-s" type="number" min="0" max="10" value="0"></div>` +
          `<div><label for="au-d">Resistência para quem estiver dentro</label><select id="au-d">` +
          `<option value="">Nenhuma</option>${TIPOS_DE_DANO.map(x => `<option>${x}</option>`).join('')}` +
          `<option value="físico">dano físico</option><option value="todos">todo dano</option></select></div></div>` +
          `<p class="mute" style="font-size:13px;margin:6px 0 0">Os bônus valem para você e os aliados dentro dela.</p>` +
          `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="auracria" data-v="${esc(token.id)}">Criar</button></div>`
      );
      return;
    }
    const p = AURAS_PRONTAS[+valor];
    if (!p) return;
    const L = [...((token.dados || {}).auras || [])];
    L.push({ n: p[0], r: p[1], cor: p[2], sv: p[3] || 0 });
    salvaDadosDoToken(token, { auras: L });
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mpbarra) {
    const tk = MAPA.toks.get(alvoDoClique.dataset.mpbarra);
    if (tk) salvaDadosDoToken(tk, { barra: alvoDoClique.checked ? true : undefined });
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mpvinv) {
    const token = MAPA.toks.get(alvoDoClique.dataset.mpvinv);
    if (!token) return;
    const v = alvoDoClique.value;
    salvaDadosDoToken(token, { vinv: v === '' ? undefined : { on: true, r: +v || 0 } });
    return;
  }
  if (alvoDoClique.dataset && alvoDoClique.dataset.mptam) {
    const token = MAPA.toks.get(alvoDoClique.dataset.mptam);
    if (!token) return;
    token.tam = +alvoDoClique.value || 1;
    encaixaNaGrade(token);
    desenhaMapaTokens();
    const r = await gravaColunasDoToken(token.id, { tam: token.tam, x: token.x, y: token.y });
    if (r && r.error) avisaNaMesa('Não foi possível mudar o tamanho: ' + r.error.message);
  }
});

const CATEGORIAS_DO_DIARIO = ['Sessões', 'Missões', 'Personagens', 'Lugares', 'Mundo', 'Outros'];
const paginasDoDiario = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'dia' && o.dados).sort((a, b) => (+b.dados.ts || 0) - (+a.dados.ts || 0));
function textoDoDiarioHTML(t) {
  const il = s =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])_(.+?)_(?=[\s.,;:)!?]|$)/g, '$1<i>$2</i>');
  let html = '',
    li = 0;
  String(t || '')
    .split('\n')
    .forEach(linha => {
      const m = linha.match(/^\s*[-•]\s+(.*)/);
      if (m) {
        html += `${li ? '' : '<ul>'}<li>${il(m[1])}</li>`;
        li = 1;
        return;
      }
      if (li) {
        html += '</ul>';
        li = 0;
      }
      const c = linha.match(/^#{1,3}\s+(.*)/);
      html += c ? `<h4>${il(c[1])}</h4>` : linha.trim() ? `<p>${il(linha)}</p>` : '';
    });
  return html + (li ? '</ul>' : '');
}
function diaListaHTML() {
  const busca = tiraAcentos(DIARIO.q).trim(),
    lista = paginasDoDiario().filter(o => !busca || tiraAcentos(o.dados.t + ' ' + o.dados.c + ' ' + (o.dados.r || '')).includes(busca)),
    G = [...CATEGORIAS_DO_DIARIO, ...new Set(lista.map(o => o.dados.c).filter(c => !CATEGORIAS_DO_DIARIO.includes(c)))];
  return lista.length
    ? G.map(c => {
        const X = lista.filter(o => (o.dados.c || 'Outros') === c);
        return X.length
          ? `<h4>${esc(c)}</h4>` +
              X.map(
                o =>
                  `<button class="diai${o.id === DIARIO.id ? ' on' : ''}" data-a="diaabre" data-v="${esc(o.id)}">` +
                  `<b>${esc(o.dados.t || 'Sem título')}</b>` +
                  (o.oculto ? `<span class="diao">${o.dono === SESSAO.mestre ? 'só o mestre' : 'reservada'}</span>` : '') +
                  `${o.dados.r ? `<small>${esc(o.dados.r)}</small>` : ''}</button>`
              ).join('')
          : '';
      }).join('')
    : `<p class="mute" style="font-size:14px;margin:8px 4px">` +
        (busca
          ? 'Nenhuma página com isso.'
          : 'Nenhuma página ainda. Escreva o resumo da última sessão, um personagem que a mesa conheceu ou um segredo só seu.') +
        `</p>`;
}
function diaPaginaHTML() {
  const souMestre = SESSAO.souMestre;
  if (DIARIO.ed) {
    const edicao = DIARIO.ed;
    return (
      `<div class="diaed"><label for="dia-t">Título</label>` +
      `<input id="dia-t" maxlength="100" value="${esc(edicao.t)}" placeholder="Ex.: Sessão 4, a ponte de Valdoro">` +
      `<div class="mini" style="margin-top:8px"><div><label for="dia-c">Seção</label><select id="dia-c">` +
      [...new Set([...CATEGORIAS_DO_DIARIO, edicao.c])].map(c => `<option${c === edicao.c ? ' selected' : ''}>${esc(c)}</option>`).join('') +
      `</select></div><div><label for="dia-o">Quem lê</label><select id="dia-o">` +
      `<option value=""${edicao.o ? '' : ' selected'}>A mesa toda</option>` +
      `<option value="1"${edicao.o ? ' selected' : ''}>${souMestre ? 'Só o mestre' : 'Só eu e o mestre'}</option></select></div>` +
      `</div><label for="dia-x" style="margin-top:8px">Texto</label>` +
      `<textarea id="dia-x" maxlength="60000"` +
      ` placeholder="Escreva à vontade. # vira título, - vira lista, **negrito** e _itálico_.">${esc(edicao.x)}</textarea>` +
      `<p class="mute" id="dia-st" role="status" style="font-size:13px;margin:6px 0 0"></p>` +
      `<div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">` +
      (edicao.id ? `<button class="btn ghost" data-a="diaapaga" data-v="${esc(edicao.id)}" style="color:var(--acc)">Apagar</button>` : '<span></span>') +
      `<span class="row" style="gap:8px"><button class="btn" data-a="diacancela">Cancelar</button>` +
      `<button class="btn pri" data-a="diasalva">Salvar</button></span></div></div>`
    );
  }
  const objeto = DIARIO.id && OBJETOS_DA_MESA.m.get(DIARIO.id);
  if (!objeto) return `<div class="diavz"><p>Escolha uma página para ler${paginasDoDiario().length ? '' : ' ou comece a primeira'}.</p></div>`;
  const dados = objeto.dados,
    conteudo = DIARIO.tx.get(objeto.id),
    ok = conteudo && conteudo.v === dados.ts;
  return (
    `<article class="diap"><button class="btn sm ghost diavolta" data-a="diafecha">‹ Páginas</button>` +
    `<div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:nowrap">` +
    `<h3 style="margin:0">${esc(dados.t || 'Sem título')}</h3>` +
    (podeMexerNoObjeto(objeto) && ok ? `<button class="btn sm" data-a="diaedita">Editar</button>` : '') +
    `</div>` +
    `<p class="mute" style="font-size:13px;margin:4px 0 12px">${esc(dados.c || '')} · ${esc(nickMembro(objeto.dono))} ·` +
    ` ${new Date(+dados.ts || 0).toLocaleDateString('pt-BR')}` +
    (objeto.oculto
      ? ` · <b style="color:var(--gold)">` +
        (objeto.dono === SESSAO.mestre ? 'só o mestre lê' : 'só ' + esc(nickMembro(objeto.dono)) + ' e o mestre leem') +
        `</b>`
      : '') +
    `</p><div class="diatx">` +
    (ok
      ? textoDoDiarioHTML(conteudo.x) || '<p class="mute">Página em branco.</p>'
      : DIARIO.car === 'erro'
        ? `<p>Não foi possível abrir a página. ` + `<button class="btn sm" data-a="diaabre" data-v="${esc(objeto.id)}">Tentar de novo</button></p>`
        : '<p class="mute">Abrindo…</p>') +
    `</div></article>`
  );
}
function diaHTML() {
  if (OBJETOS_DA_MESA.off) return '<div class="info" style="margin-top:12px">O diário precisa da parte nova da mesa no banco.</div>';
  if (!OBJETOS_DA_MESA.last) setTimeout(() => carregaObjetosDaMesa().then(desenhaDiario), 0);
  return (
    `<div class="diag${DIARIO.id || DIARIO.ed ? ' lendo' : ''}" id="dia"><aside class="dial">` +
    `<div class="row" style="gap:8px;flex-wrap:nowrap">` +
    `<input type="search" id="dia-q" value="${esc(DIARIO.q)}" placeholder="Buscar" aria-label="Buscar no diário">` +
    `<button class="btn pri" data-a="dianova">Nova página</button></div><div id="diaL">${diaListaHTML()}</div></aside>` +
    `<section class="card diac" id="diaP" aria-live="polite">${diaPaginaHTML()}</section></div>`
  );
}
/* repinta sem mexer no que está sendo escrito */
function desenhaDiario(tudo) {
  if (view !== 'sessao' || abaDaSessao !== 'diario') return;
  const elemento = $('#diaL'),
    pagina = $('#diaP'),
    g = $('#dia');
  if (!elemento || !pagina) return;
  const h = diaListaHTML();
  if (elemento._h !== h) {
    elemento.innerHTML = h;
    elemento._h = h;
  }
  if (DIARIO.id && !OBJETOS_DA_MESA.m.has(DIARIO.id) && !DIARIO.ed) DIARIO.id = '';
  g.classList.toggle('lendo', !!(DIARIO.id || DIARIO.ed));
  if (tudo || !DIARIO.ed) {
    const o = DIARIO.id && OBJETOS_DA_MESA.m.get(DIARIO.id),
      c = o && DIARIO.tx.get(o.id);
    if (o && !DIARIO.ed && (!c || c.v !== o.dados.ts) && DIARIO.car !== o.id + o.dados.ts && DIARIO.car !== 'erro') diaBaixa(o);
    const x = diaPaginaHTML();
    if (tudo || pagina._h !== x) {
      pagina.innerHTML = x;
      pagina._h = x;
    }
  }
}
async function diaBaixa(objeto) {
  const chave = objeto.id + objeto.dados.ts,
    v = objeto.dados.ts;
  DIARIO.car = chave;
  let r;
  try {
    r = await SUPABASE.from('sessao_objs').select('grande').eq('id', objeto.id).maybeSingle();
  } catch (e) {
    r = { error: e };
  }
  if (!SESSAO) return;
  if (!r || r.error || !r.data) DIARIO.car = 'erro';
  else {
    DIARIO.tx.set(objeto.id, { v, x: r.data.grande || '' });
    if (DIARIO.car === chave) DIARIO.car = '';
  }
  desenhaDiario();
}
async function diaGrava() {
  const edicao = DIARIO.ed,
    titulo = $('#dia-t').value.trim(),
    valor = $('#dia-x').value,
    conteudo = $('#dia-c').value,
    oc = !!$('#dia-o').value,
    elemento = $('#dia-st');
  if (!titulo) {
    elemento.textContent = 'Dê um título para a página.';
    $('#dia-t').focus();
    return;
  }
  const botao = $('[data-a=diasalva]');
  botao.disabled = true;
  elemento.textContent = 'Salvando…';
  const objeto = edicao.id && OBJETOS_DA_MESA.m.get(edicao.id),
    id = edicao.id || 'dia-' + uid(),
    ts = Date.now(),
    dados = { t: titulo, c: conteudo, ts, r: valor.replace(/[#*_]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90) },
    pagina = { id, sessao: SESSAO.id, tipo: 'dia', dono: objeto ? objeto.dono : usuarioLogado.id, oculto: oc, dados };
  let r;
  try {
    r = objeto
      ? await SUPABASE.from('sessao_objs').update({ dados, oculto: oc, grande: valor, atualizado: new Date().toISOString() }).eq('id', id)
      : await SUPABASE.from('sessao_objs').insert({ ...pagina, grande: valor });
  } catch (e) {
    r = { error: e };
  }
  if (r && r.error) {
    botao.disabled = false;
    elemento.textContent = 'Não foi possível salvar: ' + (r.error.message || r.error) + '. O texto continua aqui.';
    return;
  }
  OBJETOS_DA_MESA.m.set(id, pagina);
  marcaMovimento(id);
  DIARIO.tx.set(id, { v: ts, x: valor });
  DIARIO.ed = null;
  DIARIO.id = id;
  if (!oc) mandaParaMesa('obj', { o: pagina });
  else if (objeto && !objeto.oculto) mandaParaMesa('objdel', { id });
  desenhaObjetos();
  desenhaDiario(true);
}
document.addEventListener('input', e => {
  if (e.target.id === 'dia-q') {
    DIARIO.q = e.target.value;
    const elemento = $('#diaL');
    if (elemento) {
      elemento.innerHTML = diaListaHTML();
      elemento._h = null;
    }
  }
});
/* ---------- chat da sessão ---------- */
async function puxaChat(ini) {
  if (!SESSAO || mesaChatDesligado) return;
  const q = SUPABASE.from('sessao_chat').select('*').eq('sessao', SESSAO.id);
  let resposta;
  try {
    resposta = ini ? await q.order('id', { ascending: false }).limit(60) : await q.gt('id', mesaChatUltimo).order('id', { ascending: true }).limit(60);
  } catch (e) {
    return;
  }
  if (!resposta || !SESSAO) return;
  if (resposta.error) {
    if (/sessao_chat|relation|does not exist|schema cache/i.test(resposta.error.message || '')) {
      mesaChatDesligado = true;
      desenhaChat();
    }
    return;
  }
  const lista = (resposta.data || []).filter(x => +x.id > mesaChatUltimo).sort((a, b) => a.id - b.id);
  if (!lista.length) return;
  lista.forEach(x => {
    mesaChatUltimo = Math.max(mesaChatUltimo, +x.id);
    mensagensDaMesa.push(x);
  });
  mensagensDaMesa = mensagensDaMesa.slice(-150);
  if (!ini) {
    const out = lista.filter(x => x.user_id !== usuarioLogado.id);
    if (view === 'sessao') chegouMensagem(out);
    else if (out.length && !chatAberto) {
      mesaNaoLidas += out.length;
      avisoRapido(resumoDaMensagem(out[out.length - 1]), 6000);
    }
  }
  desenhaChat();
}
function chatMensagensHTML() {
  if (mesaChatDesligado)
    return (
      `<p class="mute" style="margin:0;font-size:14px">O chat ainda não foi ativado no banco. Peça para quem cuida do` +
      ` Supabase rodar o arquivo <b>supabase_chat.sql</b>.</p>`
    );
  if (!mensagensDaMesa.length) return '<p class="mute" style="margin:0;font-size:14px">Nenhuma mensagem ainda. Diga oi para a mesa!</p>';
  let ant = '';
  return mensagensDaMesa
    .map(mensagem => {
      const eu = mensagem.user_id === usuarioLogado.id,
        mesmo = ant === mensagem.user_id + (mensagem.para || '');
      ant = mensagem.user_id + (mensagem.para || '');
      const mestre = SESSAO && mensagem.user_id === SESSAO.mestre;
      return (
        `<div class="cmsg${eu ? ' eu' : ''}${mesmo ? ' seq' : ''}${mensagem.para ? ' priv' : ''}">` +
        (mesmo
          ? ''
          : `<div class="cq">` +
            `<b>${mestre ? '👑 ' : ''}${esc(mensagem.nick || 'Jogador')}</b>${mensagem.personagem ? ` <span>${esc(mensagem.personagem)}</span>` : ''}` +
            (mensagem.para ? ` <span class="cpv">${eu ? 'privada para ' + esc(nomeNoChat(mensagem.para)) : 'só para você'}</span>` : '') +
            ` <time>${horaDaMesa(mensagem.criada)}</time></div>`) +
        `<div class="cb">${chatTx(mensagem.texto)}</div></div>`
      );
    })
    .join('');
}
/* para quem vai a próxima mensagem: '' = todos */
const nomeNoChat = u => (u === SESSAO.mestre ? 'Mestre' : nickMembro(u));
function chatParaHTML() {
  const lista = membrosDaMesa.filter(m => m.user_id !== usuarioLogado.id);
  if (destinoDoChat && !lista.some(m => m.user_id === destinoDoChat)) destinoDoChat = '';
  return lista.length
    ? `<label class="cpara${destinoDoChat ? ' on' : ''}">Para <select data-chatpara aria-label="Para quem vai a mensagem">` +
        `<option value="">todos</option>` +
        lista.map(m => `<option value="${esc(m.user_id)}"${destinoDoChat === m.user_id ? ' selected' : ''}>${esc(nomeNoChat(m.user_id))}</option>`).join('') +
        `</select>${destinoDoChat ? '<small>só vocês dois leem</small>' : ''}</label>`
    : '';
}
document.addEventListener('change', e => {
  if (!e.target.matches || !e.target.matches('[data-chatpara]')) return;
  destinoDoChat = e.target.value;
  document.querySelectorAll('.cpara').forEach(x => {
    x.outerHTML = chatParaHTML();
  });
  document.querySelectorAll('.chatf input').forEach(i => (i.placeholder = chatSemFoto()));
});
const chatSemFoto = () => (destinoDoChat ? 'Mensagem privada para ' + nomeNoChat(destinoDoChat) + '…' : 'Mensagem para a mesa…');
function chatCaixaHTML(id) {
  return (
    `<div class="chatbox"><div class="clist" id="${id}" aria-live="polite">${chatMensagensHTML()}</div>` +
    (mesaChatDesligado
      ? ''
      : `${chatParaHTML()}<form class="chatf" autocomplete="off">` +
        `<input name="m" maxlength="1000" placeholder="${esc(chatSemFoto())}" aria-label="Mensagem">` +
        `<button class="btn pri" type="submit">Enviar</button></form>`) +
    `</div>`
  );
}
function desenhaChat() {
  ['sesChatL', 'dockChatL'].forEach(id => {
    const el = $('#' + id);
    if (!el) return;
    const perto = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    el.innerHTML = chatMensagensHTML();
    if (perto || el.dataset.ini !== '1') {
      el.scrollTop = el.scrollHeight;
      el.dataset.ini = '1';
    }
  });
  desenhaConversaNoMapa();
  desenhaBotaoDaMesa();
}
async function chatEnvia(txt, para) {
  txt = String(txt || '')
    .trim()
    .slice(0, 1000);
  if (!txt || !SESSAO || mesaChatDesligado) return;
  const mf = (membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id;
  const recado = {
    sessao: SESSAO.id,
    user_id: usuarioLogado.id,
    nick: meuApelido(),
    personagem: (fichas[mf] && fichas[mf].nome) || '',
    texto: txt,
    ...(para ? { para } : {})
  };
  const resposta = await insisteNaRede(() => SUPABASE.from('sessao_chat').insert(recado));
  if (resposta && resposta.error) {
    if (para) {
      avisaNaMesa(
        'Mensagem privada não enviada: ' +
          (/row-level|policy/i.test(resposta.error.message || '') ? 'essa pessoa não está mais na mesa.' : esc(resposta.error.message || ''))
      );
      return;
    }
    if (/sessao_chat|relation|does not exist|schema cache/i.test(resposta.error.message || '')) {
      mesaChatDesligado = true;
      desenhaChat();
    } else avisaNaMesa('Mensagem não enviada: ' + resposta.error.message);
    return;
  }
  mandaParaMesa('novo', { t: 'chat' });
  puxaChat();
}
function desenhaBotaoDaMesa() {
  if (view === 'inicio') desenhaContinuar();
  let fab = $('#chatFab'),
    dock = $('#chatDock');
  const on = !!(SESSAO && usuarioLogado && view !== 'sessao' && mundoDaMesa(SESSAO) === modoDoSite());
  if (!on) {
    if (fab) fab.hidden = true;
    if (dock) dock.hidden = true;
    document.body.classList.remove('comchat');
    return;
  }
  if (!fab) {
    fab = document.createElement('button');
    fab.id = 'chatFab';
    fab.dataset.a = 'chatdock';
    document.body.appendChild(fab);
  }
  document.body.classList.add('comchat');
  fab.hidden = false;
  fab.setAttribute('aria-label', 'Chat da sessão' + (mesaNaoLidas ? `, ${mesaNaoLidas} novas` : ''));
  fab.innerHTML = `💬${mesaNaoLidas ? `<span>${mesaNaoLidas > 9 ? '9+' : mesaNaoLidas}</span>` : ''}`;
  if (!chatAberto) {
    if (dock) dock.hidden = true;
    return;
  }
  if (!dock) {
    dock = document.createElement('section');
    dock.id = 'chatDock';
    dock.setAttribute('aria-label', 'Chat da sessão');
    document.body.appendChild(dock);
  }
  if (dock.hidden || !dock.dataset.s || dock.dataset.s !== SESSAO.id) {
    dock.dataset.s = SESSAO.id;
    dock.innerHTML =
      `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">` +
      `<b style="min-width:0;overflow-wrap:anywhere">💬 ${esc(SESSAO.nome)}</b>` +
      `<button class="x" data-a="chatdock" aria-label="Fechar chat">×</button></div>${chatCaixaHTML('dockChatL')}`;
    dock.hidden = false;
    const elemento = $('#dockChatL');
    if (elemento) {
      elemento.scrollTop = elemento.scrollHeight;
      elemento.dataset.ini = '1';
    }
  }
}
document.addEventListener('change', async e => {
  const alvoDoClique = e.target;
  if (alvoDoClique.id !== 'mp-vtt' || !alvoDoClique.files || !alvoDoClique.files[0]) return;
  const st = $('#mp-st'),
    diz = x => {
      if (st) st.textContent = x;
    };
  alvoDoClique.disabled = true;
  try {
    const vtt = await vttPoe(alvoDoClique.files[0], diz);
    fechaJanela();
    mostraRolagem({
      label: 'Mapa importado',
      total: vtt.W + ' × ' + vtt.H,
      det:
        vtt.paredes.length +
        ' paredes, ' +
        vtt.portas.length +
        ' portas e ' +
        vtt.luzes.length +
        ' luzes.' +
        (vtt.paredes.length ? ' A visão dinâmica foi ligada.' : '')
    });
  } catch (err) {
    diz('Não foi possível importar: ' + (err instanceof SyntaxError ? 'não é um arquivo Universal VTT' : err.message || err) + '.');
  }
  alvoDoClique.disabled = false;
  alvoDoClique.value = '';
});
document.addEventListener('submit', evento => {
  const elemento = evento.target.closest('.chatf');
  if (!elemento) return;
  evento.preventDefault();
  const i = elemento.querySelector('input');
  const t = i.value;
  i.value = '';
  chatEnvia(t, destinoDoChat);
  i.focus();
});
async function verMembro(usuario) {
  if (!SESSAO || !SUPABASE) {
    location.hash = 'sessao';
    return;
  }
  const membro = membrosDaMesa.find(x => x.user_id === usuario) || {};
  if (usuario === usuarioLogado.id && membro.ficha_id && fichas[membro.ficha_id]) {
    abreFicha(membro.ficha_id);
    return;
  }
  view = 'ficha';
  ['inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'].forEach(v => ($('#v-' + v).hidden = v !== 'ficha'));
  document.body.dataset.view = 'ficha';
  $('#v-ficha').innerHTML = '<div class="info" style="margin-top:20px">Carregando ficha…</div>';
  try {
    const r = await SUPABASE.rpc('ficha_da_sessao', { p_sessao: SESSAO.id, p_user: usuario });
    if (r.error) throw r.error;
    const d = r.data;
    if (!d || d.deleted) throw 0;
    soLeitura = true;
    INFO_SO_LEITURA = { dono: membro.nick || '', volta: 'sessao' };
    const ficha = arrumaFicha(clone(d));
    ficha.id = ID_SO_LEITURA;
    fichas[ID_SO_LEITURA] = ficha;
    idDaFichaAberta = ID_SO_LEITURA;
    if (mundoDe(ficha) !== modoDoSite()) {
      PERFIL.sis = mundoDe(ficha);
      try {
        localStorage.setItem(CHAVE_DO_PERFIL, JSON.stringify(PERFIL));
      } catch (e) {}
      document.documentElement.dataset.sis = modoDoSite();
    }
    document.body.classList.add('ro');
    abaDaFicha = 'geral';
    desenhaFicha();
    scrollTo(0, 0);
  } catch (e) {
    INFO_SO_LEITURA = { volta: 'sessao' };
    $('#v-ficha').innerHTML =
      `<div class="info" style="margin-top:20px">Não foi possível abrir essa ficha.<br>` +
      `<button class="btn sm" data-a="versair" style="margin-top:8px">Voltar à sessão</button></div>`;
  }
}
