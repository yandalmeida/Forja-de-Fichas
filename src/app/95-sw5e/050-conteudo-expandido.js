/* ================= SW5e: CONTEÚDO EXPANDIDO =================
   O livro básico do SW5e vale em toda ficha; o conteúdo expandido (SW_PACOTES, em 10-nucleo/025-sw5e-conteudo.js) é opcional e
   fica ligado por ficha em packs. O botão usa as mesmas ações dos livros do D&D: 'wpack' na criação e 'fpack' na ficha. */
function swPacotesHTML(packs, acao) {
  const botoes = Object.entries(SW_PACOTES)
    .map(([pk, nome]) => {
      const ligado = (packs || []).includes(pk);
      return `<button class="chip ${ligado ? 'on' : ''}" data-a="${acao}" data-v="${pk}" aria-pressed="${ligado}">${esc(nome)}</button>`;
    })
    .join('');
  const total = tabela => Object.values(tabela).filter(v => SW_PACOTES[v.pk]).length;
  return (
    `<div class="swPacotes"><div class="row" style="gap:8px"><span class="mute">Além do livro básico:</span>${botoes}</div>` +
    `<p class="mute">Mais ${total(P14.RACAS)} espécies e ${total(P14.BGS)} antecedentes. Confirme com o mestre se a mesa usa.</p></div>`
  );
}
