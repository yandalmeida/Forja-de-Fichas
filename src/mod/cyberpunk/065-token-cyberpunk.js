function cpMeusTokens() {
  return Object.values(fichas)
    .filter(f => !f.deleted && ehCpr(f) && f.id !== ID_SO_LEITURA && (meuId ? f.dono === meuId : !f.dono))
    .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
}

function cpTokenListaHTML() {
  const lista = cpMeusTokens();
  if (!lista.length) {
    return '<div class="ofv"><h2>👤 Tokens</h2><p>Crie um personagem de Cyberpunk para estilizar o token dele na mesa.</p></div>';
  }
  const cartoes = lista
    .map(ficha => {
      const moldura = (CP_MOLDURAS.find(m => m[0] === (ficha.tokAnel || {}).e) || ['', 'Simples'])[1];
      const imagem = ficha.tokImg ? 'imagem própria' : ficha.foto ? 'usando o retrato' : 'sem imagem';
      return (
        `<div class="card fc" data-a="cpTokEd" data-id="${esc(ficha.id)}" role="button" tabindex="0"` +
        ` style="display:flex;gap:12px;align-items:center">\n      ${tokenPreviaHTML(ficha, 64)}` +
        `<div style="min-width:0"><b>${esc(ficha.nome || 'Sem nome')}</b>\n      ` +
        `<div class="mute" style="font-size:13px">${imagem} · moldura ${esc(moldura.toLowerCase())}</div>\n      ` +
        `<div style="font-size:13px;color:var(--acc);font-weight:700;margin-top:2px">✨ Estilizar token</div></div></div>`
      );
    })
    .join('');
  return (
    `<h3 style="margin:18px 0 8px">Tokens dos meus personagens</h3>\n    ` +
    `<p class="mute" style="font-size:14px;margin:0 0 10px">O token aparece em qualquer mesa de Cyberpunk em que você jogar` +
    ` com o personagem. Sem imagem própria, a mesa usa o retrato.</p>\n    <div class="list">${cartoes}</div>`
  );
}

/* um personagem novo de Cyberpunk começa com a moldura neon, a não ser que o jogador já tenha escolhido outra */
function cpTokenAbre(id) {
  const ficha = fichas[id];
  if (!ficha) return;
  if (!ficha.tokAnel || !ficha.tokAnel.e) {
    ficha.tokAnel = { ...(ficha.tokAnel || {}), e: 'neon' };
    salvaFicha(ficha);
  }
  abreJanela(cpTokenEditorHTML(id));
}

Object.assign(act, {
  cpTokEtapa(botao) {
    const porcentagem = +botao.dataset.v;
    mudaTokenDaFicha(botao.dataset.id, f => {
      f.tokPv = f.tokPv || [];
      if (!f.tokPv.some(etapa => +etapa.pct === porcentagem)) f.tokPv.push({ id: uid(), pct: porcentagem, img: '' });
    });
  },
  cpTokEd(botao) {
    cpTokenAbre(botao.dataset.id);
  }
});
