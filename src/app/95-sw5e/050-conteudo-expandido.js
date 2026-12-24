/* ================= SW5e: CONTEÚDO EXPANDIDO =================
   O livro básico do SW5e vale em toda ficha; o conteúdo expandido (SW_PACOTES, em 10-nucleo/025-sw5e-conteudo.js) é opcional e
   fica ligado por ficha em packs. O botão usa as mesmas ações dos livros do D&D: 'wpack' na criação e 'fpack' na ficha. */
/* "111 espécies, 41 antecedentes, 71 talentos..." contado no catálogo, para o texto não ficar velho a cada leva */
function swResumoDoPacote(pk) {
  const quantos = tabela => Object.values(tabela || {}).filter(x => pkSw(x) === pk).length;
  const S = window.SW5E || {};
  const partes = [
    [quantos(S.RACAS), 'espécies'],
    [quantos(S.BGS), 'antecedentes'],
    [quantos(S.TALENTOS), 'talentos'],
    [quantos(S.PODERES), 'poderes'],
    [quantos((S.OPCOES || {}).manobras), 'manobras']
  ]
    .filter(([n]) => n)
    .map(([n, nome]) => n + ' ' + nome);
  return partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1] : partes.join('');
}
function swPacotesHTML(packs, acao) {
  const botoes = Object.entries(SW_PACOTES)
    .map(([pk, nome]) => {
      const ligado = (packs || []).includes(pk);
      return `<button class="chip ${ligado ? 'on' : ''}" data-a="${acao}" data-v="${pk}" aria-pressed="${ligado}">${esc(nome)}</button>`;
    })
    .join('');
  return (
    `<div class="swPacotes"><div class="row" style="gap:8px"><span class="mute">Além do livro básico:</span>${botoes}</div>` +
    Object.entries(SW_PACOTES)
      .map(([pk, nome]) => `<p class="mute"><b>${esc(nome)}</b>: ${swResumoDoPacote(pk)}.</p>`)
      .join('') +
    `<p class="mute">Confirme com o mestre se a mesa usa.</p></div>`
  );
}
