/* ---------- Token dos personagens (Oficina) ---------- */
/* só os personagens do sistema aberto: no D&D não aparecem as fichas de SW5e (e vice-versa); o Cyberpunk tem a lista dele */
function personagensDoToken() {
  return Object.values(fichas)
    .filter(f => !f.deleted && mundoDe(f) === modoDoSite() && f.id !== ID_SO_LEITURA && (meuId ? f.dono === meuId : !f.dono))
    .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
}
function tokenDaFichaHTML(semBiblioteca) {
  const L = personagensDoToken();
  if (!L.length) return '';
  return (
    `<h3 style="margin:18px 0 8px">Tokens dos meus personagens</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 10px">O token aparece em qualquer mesa em que você jogar com o` +
    ` personagem. Sem imagem própria, a mesa usa o retrato da ficha.</p><div class="list">` +
    L.map(
      ficha =>
        `<div class="card fc" data-a="ftoked" data-id="${esc(ficha.id)}" role="button" tabindex="0"` +
        ` style="display:flex;gap:12px;align-items:center">${tokenPreviaHTML(ficha, 64)}` +
        (ficha.tokImg2 ? tokenPreviaHTML(ficha, 40, ficha.tokImg2) : '') +
        `<div style="min-width:0"><b>${esc(ficha.nome || 'Sem nome')}</b>` +
        `<div class="mute" style="font-size:13px">${esc(especieDe(ficha).n || '')} · ` +
        (ficha.tokImg ? 'imagem própria' : ficha.foto ? 'usando o retrato' : 'sem imagem') +
        ((ficha.tokPv || []).filter(x => x.img).length ? ' · ' + (ficha.tokPv || []).filter(x => x.img).length + ' estágio(s) de vida' : '') +
        (ficha.tokAnel && ficha.tokAnel.e && ficha.tokAnel.e !== 'solido'
          ? ' · anel ' + esc((ANEL_E.find(x => x[0] === ficha.tokAnel.e) || ['', ''])[1].toLowerCase())
          : '') +
        `</div><div style="font-size:13px;color:var(--acc);font-weight:700;margin-top:2px">✨ Estilizar token</div></div>` +
        (tokenDaFichaTemEstilo(ficha)
          ? `<button class="fcmenu ofdel so" data-a="ftokapagar" data-id="${esc(ficha.id)}" title="Apagar o token"` +
            ` aria-label="Apagar o token de ${esc(ficha.nome || '')}">🗑</button>`
          : '') +
        `</div>`
    ).join('') +
    `</div>` +
    (semBiblioteca ? '' : '<h3 style="margin:18px 0 8px">Biblioteca de tokens</h3>')
  );
}
/* o personagem tem algo próprio no token (imagem, anel, estágios de vida, tamanho)? só então dá para apagar */
const TOKEN_CAMPOS = ['tokImg', 'tokImg2', 'tokImgMont', 'tokImgCorcel', 'tokAnel', 'tokPv', 'tokTam'];
function tokenDaFichaTemEstilo(f) {
  return TOKEN_CAMPOS.some(campo => {
    const valor = f[campo];
    if (Array.isArray(valor)) return valor.length > 0;
    if (valor && typeof valor === 'object') return Object.keys(valor).length > 0;
    return !!valor;
  });
}
/* imagem que entra quando os PV caem abaixo da porcentagem */
function estagioDeVidaHTML(id, ficha, estagio, k) {
  return (
    `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px solid` +
    ` var(--line)">${tokenPreviaHTML(ficha, 48, estagio.img || undefined)}` +
    `<label class="row" style="gap:6px;margin:0;font-size:14px">Com ` +
    `<input type="number" min="1" max="99" inputmode="numeric" data-ftokpvp="${esc(id)}|${k}" value="${+estagio.pct || 50}"` +
    ` style="width:70px" aria-label="Porcentagem de vida"> % da vida ou menos</label>` +
    `<span class="row" style="gap:6px;flex-wrap:wrap">` +
    `<label class="btn sm" style="cursor:pointer">🖼 ${estagio.img ? 'Trocar' : 'Imagem'}` +
    `<input type="file" accept="image/*" hidden data-ftokpv="${esc(id)}|${k}"></label>` +
    `<button class="btn sm ghost" data-a="ftokgen" data-id="${esc(id)}" data-alvo="pv:${k}">🧩 Genérico</button>` +
    `<button class="x" data-a="ftokpvrm" data-id="${esc(id)}" data-v="${k}" aria-label="Remover estágio">×</button></span>` +
    (estagio.img ? '' : '<small style="color:var(--acc);flex-basis:100%">Escolha uma imagem para este estágio valer.</small>') +
    `</div>`
  );
}
/* imagem normal, 2ª forma, montado e a da montaria */
function imagensDoTokenHTML(id, ficha) {
  return (
    `<label>Imagem</label><div class="row" style="gap:6px;flex-wrap:wrap">` +
    `<label class="btn sm" style="cursor:pointer">🖼 ${ficha.tokImg ? 'Trocar imagem' : 'Enviar imagem'}` +
    `<input type="file" accept="image/*" hidden data-ftok="${esc(id)}"></label>` +
    `<button class="btn sm ghost" data-a="ftokgen" data-id="${esc(id)}">🧩 Genérico</button>` +
    (ficha.tokImg ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImg">Usar o retrato</button>` : '') +
    `<label class="btn sm ghost" style="cursor:pointer">${ficha.tokImg2 ? 'Trocar 2ª forma' : '+ 2ª forma'}` +
    `<input type="file" accept="image/*" hidden data-ftok2="${esc(id)}"></label>` +
    (ficha.tokImg2 ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImg2">Tirar 2ª forma</button>` : '') +
    `<label class="btn sm ghost" style="cursor:pointer"` +
    ` title="Aparece no mapa, do tamanho da montaria, quando o personagem está montado">` +
    (ficha.tokImgMont ? 'Trocar imagem montado' : '+ imagem montado') +
    `<input type="file" accept="image/*" hidden data-ftokm="${esc(id)}"></label>` +
    (ficha.tokImgMont ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImgMont">Tirar imagem montado</button>` : '') +
    `<label class="btn sm ghost" style="cursor:pointer"` +
    ` title="Imagem do corcel que aparece no mapa quando você conjura Encontrar Montaria">` +
    (ficha.tokImgCorcel ? 'Trocar imagem da montaria' : '+ imagem da montaria') +
    `<input type="file" accept="image/*" hidden data-ftokc="${esc(id)}"></label>` +
    (ficha.tokImgCorcel ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImgCorcel">Tirar imagem da montaria</button>` : '')
  );
}
function tokenDaFichaEditorHTML(id) {
  const ficha = fichas[id];
  if (!ficha) return '';
  const anel = ficha.tokAnel || {},
    cor = corSegura(corDoAnel(ficha) || corDoTema(ficha), '#b3263a'),
    seg = (k, L, cur) =>
      `<div class="seg" style="width:auto;flex-wrap:wrap">` +
      L.map(
        ([v, n]) =>
          `<button data-a="ftokan" data-id="${esc(id)}" data-k="${k}" data-v="${v}"` +
          ` class="${(cur || '') === v || (!cur && v === L[0][0]) ? 'on' : ''}">${n}</button>`
      ).join('') +
      `</div>`;
  return (
    `<div id="ftokEd"><h3>Token de ${esc(ficha.nome || 'personagem')}</h3>\n ` +
    `<div class="row" style="gap:18px;align-items:center;justify-content:center;padding:14px;margin-bottom:10px;border-radius:12px;background:repeating-conic-gradient(#d6d3cd` +
    ` 0 25%,#e7e5e0 0 50%) 0 0/24px 24px">${tokenPreviaHTML(ficha, 110)}` +
    (ficha.tokImg2
      ? `<span style="text-align:center">${tokenPreviaHTML(ficha, 70, ficha.tokImg2)}` + `<small class="mute" style="display:block">2ª forma</small></span>`
      : '') +
    (ficha.tokImgMont
      ? `<span style="text-align:center">${tokenPreviaHTML(ficha, 70, ficha.tokImgMont)}` + `<small class="mute" style="display:block">montado</small></span>`
      : '') +
    (ficha.tokImgCorcel
      ? `<span style="text-align:center">${tokenPreviaHTML(ficha, 70, ficha.tokImgCorcel)}` +
        `<small class="mute" style="display:block">montaria</small></span>`
      : '') +
    `</div>\n ${imagensDoTokenHTML(id, ficha)}</div>\n ` +
    `<label style="margin-top:12px">Estilo do anel</label>${seg('e', ANEL_E, anel.e)}\n ` +
    `<div class="mini" style="margin-top:8px"><div><label for="ftc-${esc(id)}">Cor principal</label>` +
    `<input id="ftc-${esc(id)}" type="color" data-ftokcor="${esc(id)}" value="${cor}" style="min-height:44px;padding:4px">` +
    `</div><div><label for="ftc2-${esc(id)}">Segunda cor</label>` +
    `<input id="ftc2-${esc(id)}" type="color" data-ftokcor2="${esc(id)}" value="${corSegura(anel.c2, '#f5c542')}"` +
    ` style="min-height:44px;padding:4px"` +
    (['duplo', 'grad', 'conico', 'tracejado', 'gira'].includes(anel.e)
      ? ''
      : ' disabled title="Usada nos estilos Duplo, Degradê, Prisma, Tracejado e Girando"') +
    `></div></div>\n <label style="margin-top:8px">Espessura</label>${seg('w', GROSSURAS_DO_ANEL, anel.w || 'normal')}\n ` +
    `<label style="margin-top:8px">Efeito</label>${seg('g', ANEL_G, anel.g)}\n ` +
    `<label style="margin-top:12px">Aparência ao perder vida</label>` +
    `<p class="mute" style="font-size:13px;margin:0 0 6px">O token troca sozinho na mesa quando os PV chegam na porcentagem` +
    ` escolhida. Dá para ter vários estágios (ex.: ferido em 50%, quase caindo em 20%).</p>\n ` +
    (ficha.tokPv || []).map((x, k) => estagioDeVidaHTML(id, ficha, x, k)).join('') +
    `\n <button class="btn sm" data-a="ftokpvadd" data-id="${esc(id)}">+ Estágio de vida</button>\n ` +
    `<div class="mini" style="margin-top:8px"><div class="tamg"><label for="ftt-${esc(id)}">Tamanho no mapa</label>` +
    seletorDeTamanho(
      `id="ftt-${esc(id)}" data-ftoktam="${esc(id)}"`,
      ficha.tokTam,
      ['', 'Automático (pela espécie) · ' + ({ 0.5: 'Miúdo', 2: 'Grande', 3: 'Enorme' }[tamanhoDoToken({ ...ficha, tokTam: 0 })] || 'Médio')],
      'fi'
    ) +
    `${caixaDeTamanho(ficha.tokTam, 'fi')}</div></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:10px 0 0">Tudo salva na hora e aparece nas mesas em que você joga com` +
    ` ${esc(ficha.nome || 'o personagem')}.</p>\n <div class="row" style="justify-content:flex-end;margin-top:10px">` +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div></div>`
  );
}
function mudaTokenDaFicha(id, fn) {
  const ficha = fichas[id];
  if (!ficha) return;
  fn(ficha);
  salvaFicha(ficha);
  if (view === 'oficina') desenhaOficina();
  if ($('#ftokEd')) abreJanela(tokenDaFichaEditorHTML(id));
  else if ($('#cpTokEd')) abreJanela(cpTokenEditorHTML(id));
  else if ($('#fichaTamEd')) abreJanela(tamanhoDoPersonagemHTML(id));
  if (view === 'ficha' && fichaAberta() === ficha) desenhaFicha();
}
