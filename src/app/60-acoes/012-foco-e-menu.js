/* exported abreMenu, fechaMenu, mostraBandeja, lembraFocoAntesDaJanela, devolveFocoDaJanela */
/* ================= TECLADO E MENUS =================
   O que faz o site funcionar bem sem mouse: a bandeja de dados fechada fica fora do Tab, o foco não escapa de uma janela aberta
   e volta ao botão que a abriu. E o menu pequeno que abre embaixo de um botão (sistema no topo, "⋯" da ficha no celular). */

/* fechada, a bandeja só está transparente: sem o inert, o Tab passaria pelos dados invisíveis */
function mostraBandeja(aberta) {
  const bandeja = $('#tray');
  bandeja.classList.toggle('open', aberta);
  bandeja.inert = !aberta;
}

/* ---- foco nas janelas (modal/fechaJanela, 010-modais) ---- */
let botaoQueAbriuJanela = null;

function lembraFocoAntesDaJanela() {
  const foco = document.activeElement;
  const jaTinhaJanela = !!$('#modalroot').innerHTML;
  if (!jaTinhaJanela) botaoQueAbriuJanela = foco && foco.matches('button,a') ? foco : null;
}

function devolveFocoDaJanela() {
  const botao = botaoQueAbriuJanela;
  botaoQueAbriuJanela = null;
  const focoSolto = !document.activeElement || document.activeElement === document.body;
  if (botao && botao.isConnected && focoSolto) botao.focus({ preventScroll: true });
}

const FOCAVEIS = 'a[href],button:not(:disabled),input:not(:disabled):not([type=hidden]),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]';

function prendeFocoNaJanela(evento) {
  const janela = $('#modalroot [role=dialog]');
  if (evento.key !== 'Tab' || !janela) return;
  const lista = [...janela.querySelectorAll(FOCAVEIS)].filter(el => el.getClientRects().length);
  if (!lista.length) return;
  const primeiro = lista[0],
    ultimo = lista[lista.length - 1],
    atual = document.activeElement;
  const saindo = !janela.contains(atual) || atual === (evento.shiftKey ? primeiro : ultimo);
  if (!saindo) return;
  evento.preventDefault();
  (evento.shiftKey ? ultimo : primeiro).focus();
}
document.addEventListener('keydown', prendeFocoNaJanela);

/* ---- menu que abre embaixo de um botão ----
   itens: [{acao, valor, texto, atual, desligado}]; cada um vira um botão data-a comum, tratado pelo despachante de cliques */
let menuAberto = null; // {menu, botao}

function fechaMenu() {
  if (!menuAberto) return;
  const { menu, botao } = menuAberto;
  menuAberto = null;
  const focoNoMenu = menu.contains(document.activeElement);
  menu.remove();
  botao.setAttribute('aria-expanded', 'false');
  if (focoNoMenu && botao.isConnected) botao.focus({ preventScroll: true });
}

function abreMenu(botao, itens) {
  const eraDesteBotao = menuAberto && menuAberto.botao === botao;
  fechaMenu();
  if (eraDesteBotao) return;
  const menu = document.createElement('div');
  menu.className = 'menuBotao';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = itens
    .map(
      i =>
        `<button role="menuitem" data-a="${i.acao}` +
        `"${i.valor ? ` data-v="${esc(i.valor)}"` : ''}${i.atual ? ' aria-current="true"' : ''}${i.desligado ? ' disabled' : ''}` +
        `>${esc(i.texto)}</button>`
    )
    .join('');
  document.body.append(menu);
  const caixa = botao.getBoundingClientRect();
  menu.style.top = Math.round(caixa.bottom + 6) + 'px';
  menu.style.right = Math.max(8, Math.round(document.documentElement.clientWidth - caixa.right)) + 'px';
  botao.setAttribute('aria-expanded', 'true');
  menuAberto = { menu, botao };
  menu.querySelector('[aria-current],button').focus({ preventScroll: true });
}

document.addEventListener('click', evento => {
  if (!menuAberto || menuAberto.botao.contains(evento.target)) return;
  // o clique num item segue para o despachante antes de o menu sumir
  setTimeout(fechaMenu, 0);
});
document.addEventListener('keydown', evento => {
  if (!menuAberto || !['ArrowDown', 'ArrowUp'].includes(evento.key)) return;
  evento.preventDefault();
  const itens = [...menuAberto.menu.querySelectorAll('button:not(:disabled)')];
  const passo = evento.key === 'ArrowDown' ? 1 : -1;
  itens[(itens.indexOf(document.activeElement) + passo + itens.length) % itens.length].focus();
});
addEventListener('hashchange', fechaMenu);
