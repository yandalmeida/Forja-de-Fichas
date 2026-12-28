/* ---------- Área editada pelo jogador (magias e habilidades) ----------
   ficha.areas = { 'bola de fogo': { f: 'esfera', m: 9, w: 0 } }, pelo nome sem acento; f '' = sem área.
   A janela e o uso no mapa ficam em mod/ficha/163. Aqui só o que a tela da ficha precisa para desenhar o botão. */
const chaveDaArea = nome => tiraAcentos(String(nome || '').toLowerCase()).trim();
const areaAjustada = (ficha, nome) => ((ficha && ficha.areas) || {})[chaveDaArea(nome)] || null;
/* botão 🎯 na linha de uma habilidade que tem área (lida do texto) ou que já foi editada */
function botaoDaAreaHTML(ficha, nome, texto) {
  if (!areaAjustada(ficha, nome) && !areaDe(texto, nome)) return '';
  return `<button class="x" data-a="areaed" data-n="${esc(nome)}" data-g="h" aria-label="Editar a área de ${esc(nome)}" title="Editar a área">🎯</button>`;
}
const marcaDeAreaEditada = (ficha, nome) => (areaAjustada(ficha, nome) ? ' <em>· área editada</em>' : '');
/* áreas que as habilidades desta ficha já abriram no mapa (ficha.areasVistas, gravadas em mod/ficha/163): dá para editar
   mesmo quando o nome da área no mapa não é o nome da característica */
function areasUsadasHTML(ficha) {
  const vistas = Object.values(ficha.areasVistas || {});
  if (!vistas.length) return '';
  return (
    `<div class="card"><h3>Áreas usadas no mapa</h3>` +
    `<p class="mute" style="font-size:14px;margin-top:0">Áreas que as suas habilidades já abriram na mesa. Toque em 🎯 para mudar a forma ou o tamanho.</p>` +
    vistas
      .map(
        vista =>
          `<div class="ft"><span class="lv">🎯</span><div><b>${esc(vista.n)}</b>${marcaDeAreaEditada(ficha, vista.n)}<p>${esc(vista.lab || '')}</p></div>` +
          `<div class="col-x"><button class="x" data-a="areaed" data-n="${esc(vista.n)}" data-g="v" aria-label="Editar a área de ${esc(vista.n)}"` +
          ` title="Editar a área">🎯</button></div></div>`
      )
      .join('') +
    `</div>`
  );
}
