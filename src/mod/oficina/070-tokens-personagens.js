function novoTokenHTML() {
  const lista = personagensDoToken(),
    sem = lista.filter(f => !f.tokImg);
  return (
    `<h3>Novo token</h3>` +
    (sem.length
      ? `<p class="mute" style="font-size:14px;margin:0 0 8px">Seus personagens ainda sem token próprio:</p>` +
        `<div class="grid" style="gap:8px">` +
        sem
          .map(
            ficha =>
              `<button class="btn" data-a="ftoked" data-id="${esc(ficha.id)}"` +
              ` style="justify-content:flex-start;gap:12px;width:100%;min-height:64px;text-align:left">${tokenPreviaHTML(ficha, 44)}` +
              `<span style="flex:1;min-width:0"><b>${esc(ficha.nome || 'Sem nome')}</b>` +
              `<small class="mute" style="display:block">${esc(linhaDasClasses(ficha))}${ficha.foto ? ' · usando o retrato' : ''}` +
              `</small></span><span style="color:var(--acc);font-weight:700">✨ Estilizar</span></button>`
          )
          .join('') +
        `</div>`
      : lista.length
        ? `<p class="mute" style="margin:0 0 8px">Todos os seus personagens já têm token próprio. Para mudar um, toque nele em` +
          ` “Tokens dos meus personagens”.</p>`
        : '') +
    `\n <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">` +
    `<button class="btn" data-a="hbnovotok" style="width:100%">🧩 Token para a biblioteca ` +
    `<span class="mute" style="font-weight:500">(monstro, NPC, montaria…)</span></button></div>\n ` +
    `<div class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn ghost" data-a="fechamodal">Fechar</button></div>`
  );
}
function tokenGenericoHTML(id, alvo) {
  alvo = alvo || '';
  const lib = Object.values(CRIACOES).filter(h => h && !h.deleted && h.tipo === 'tok' && h.img);
  return (
    `<h3>Escolher um token</h3>` +
    (lib.length
      ? `<b class="mute" style="font-size:13px">MINHA BIBLIOTECA</b>` +
        `<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">` +
        lib
          .map(
            h =>
              `<button class="btn ghost" data-a="ftokpick" data-id="${esc(id)}" data-alvo="${alvo}" data-h="${esc(h.id)}"` +
              ` title="${esc(h.nome)}" style="padding:4px;width:64px;height:64px;border-radius:50%">` +
              `<img src="${imagemSegura(h.img)}" alt="${esc(h.nome)}"` +
              ` style="width:100%;height:100%;border-radius:50%;object-fit:cover"></button>`
          )
          .join('') +
        `</div>`
      : '') +
    `\n ` +
    TOKENS_PRONTOS_CATEGORIAS.filter(c => c !== 'Marcadores' && c !== 'Montarias')
      .map(
        c =>
          `<b class="mute" style="font-size:13px">${esc(c.toUpperCase())}</b>` +
          `<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">` +
          TOKENS_GENERICOS.map((x, i) =>
            x[0] === c
              ? `<button class="btn ghost" data-a="ftokpick" data-id="${esc(id)}" data-alvo="${alvo}" data-g="${i}"` +
                ` title="${esc(x[1])}" style="padding:4px;width:56px;height:56px;border-radius:50%">` +
                `<img data-tka="${i}" alt="${esc(x[1])}" style="width:100%;height:100%;border-radius:50%"></button>`
              : ''
          ).join('') +
          `</div>`
      )
      .join('') +
    `\n <div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
