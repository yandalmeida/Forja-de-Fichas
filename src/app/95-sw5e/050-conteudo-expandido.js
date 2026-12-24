/* ================= SW5e: CONTEÚDO EXPANDIDO =================
   O livro básico do SW5e vale em toda ficha; o conteúdo expandido (SW_PACOTES, em 10-nucleo/025-sw5e-conteudo.js) é opcional e
   fica ligado por ficha em packs. O botão usa as mesmas ações dos livros do D&D: 'wpack' na criação e 'fpack' na ficha. */
/* "111 espécies, 41 antecedentes..." (SW5E.EXTRAS, contado pelo gerador: vale mesmo antes de o arquivo chegar) */
function swResumoDoPacote(pk) {
  const conta = ((window.SW5E && window.SW5E.EXTRAS) || {})[pk.replace(/^sw5e_/, '')] || {};
  const partes = Object.entries(conta).map(([nome, n]) => n + ' ' + nome);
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

const avisaSemSw5e = () => toast2('Não deu para baixar o conteúdo do SW5e. Confira a conexão e tente de novo.');
/* No site publicado, o arquivo do expandido (sw5e_ec.js) não atrasa a primeira tela: quem já tem ficha que o usa espera por ele
   (faltaSw5e); para os outros ele chega em segundo plano, um pouco depois, só no modo SW5e. */
function swBuscaExpandidoDepois() {
  if (modoSis() !== 'sw5e' || !window.SW5E) return;
  carregaSw5e(true).catch(() => {}); // sem conexão: tenta de novo quando alguém ligar o pacote ou abrir o Holocron
}
aoIniciar(() => setTimeout(swBuscaExpandidoDepois, 3000));
