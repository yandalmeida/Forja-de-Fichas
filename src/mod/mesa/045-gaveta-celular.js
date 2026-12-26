/* ================= MESA NO CELULAR: UMA GAVETA SÓ =================
   Em telas de até 600 px, o combate e o cartão do token dividem a mesma gaveta no pé do mapa: tocar num token troca o conteúdo
   em vez de abrir outra caixa por cima. O CSS está em src/estilo/10-base/95-gaveta-mesa.css. */
const TELA_DE_GAVETA = matchMedia('(max-width:600px)');
const gavetaDaMesa = () => TELA_DE_GAVETA.matches;

/* a barra de ferramentas do mapa termina onde a gaveta começa (o resto dela rola) */
function ajustaFerramentasNaGaveta() {
  const ferramentas = $('.mprail');
  if (!ferramentas) return;
  if (!gavetaDaMesa()) {
    ferramentas.style.maxHeight = '';
    return;
  }
  const gaveta = [$('#mapaSel'), $('#mpIni:not(.min)')].find(el => el && el.innerHTML && el.offsetHeight);
  const espaco = gaveta ? gaveta.getBoundingClientRect().top - ferramentas.getBoundingClientRect().top - 8 : 0;
  ferramentas.style.maxHeight = gaveta ? Math.max(120, Math.round(espaco)) + 'px' : '';
}

/* o cartão do token como gaveta: o CSS cuida do lugar; aqui o mapa sobe se a gaveta tapou o token escolhido */
let tokenJaMostrado = null;
function poeCartaoNaGaveta(caixa) {
  caixa.style.cssText = 'visibility:visible';
  ajustaFerramentasNaGaveta();
  if (!MAPA.sel || MAPA.sel === tokenJaMostrado) return;
  tokenJaMostrado = MAPA.sel;
  const token = document.querySelector(`#mapaToks [data-tok="${CSS.escape(MAPA.sel)}"]`);
  if (!token || MAPA.trava) return;
  const tapado = token.getBoundingClientRect().bottom + 12 - caixa.getBoundingClientRect().top;
  if (tapado <= 0) return;
  MAPA.vw.y -= tapado;
  aplicaVista();
}
function largaCartaoDaGaveta() {
  tokenJaMostrado = null;
  ajustaFerramentasNaGaveta();
}

/* Mirar uma área: a caixa fica no pé da tela (CSS) e a vista se afasta até a área inteira caber acima dela. Sem isso a caixa tapava a mira, com o
   botão de confirmar no lugar em que se toca para posicionar. A área redonda já começa no inimigo mais perto, não em cima dos aliados. */
const PARTE_DA_TELA_COM_A_AREA = 0.7;
const TOPO_OCUPADO = 64; // barra de zoom sobre o mapa
function enquadraAreaNaGaveta() {
  const area = MAPA.aoe;
  const mapa = $('#mapa');
  const caixa = $('#mpAoeBox');
  if (!gavetaDaMesa() || !area || !mapa || !caixa || MAPA.trava) return;
  const quem = area.tok && MAPA.toks.get(area.tok);
  if (quem && area.f === 'circ' && !area.em) {
    const [perto] = alvosSugeridos(quem);
    if (perto) posicionaArea({ x: perto.alvo.x, y: perto.alvo.y });
  }
  const tela = mapa.getBoundingClientRect();
  const livre = Math.max(160, caixa.getBoundingClientRect().top - tela.top - TOPO_OCUPADO);
  const tamanho = area.f === 'circ' ? area.L * 2 : area.L;
  const centro = area.f === 'circ' ? area.a : { x: (area.a.x + area.b.x) / 2, y: (area.a.y + area.b.y) / 2 };
  area.volta.vista = { ...MAPA.vw };
  const zoom = Math.min(MAPA.vw.z, (Math.min(tela.width, livre) * PARTE_DA_TELA_COM_A_AREA) / tamanho);
  Object.assign(MAPA.vw, { z: zoom, x: tela.width / 2 - centro.x * zoom, y: TOPO_OCUPADO + livre / 2 - centro.y * zoom });
  aplicaVista();
}
function voltaVistaDaArea(area) {
  if (!area || !area.volta || !area.volta.vista) return;
  Object.assign(MAPA.vw, area.volta.vista);
  aplicaVista();
}

/* "Sua vez" numa faixa curta que desliza sobre o mapa, no lugar do aviso grande que tapava as abas */
function faixaSuaVez(rodada) {
  const palco = $('.mpstage');
  if (!palco) return;
  palco.querySelectorAll('.suaVez').forEach(x => x.remove());
  const condicoes = minhasCondicoesNaVez();
  const faixa = document.createElement('div');
  faixa.className = 'suaVez';
  faixa.setAttribute('role', 'status');
  faixa.innerHTML = `<b>Sua vez · rodada ${rodada}</b>${condicoes.length ? `<small>Você está: ${esc(condicoes.join(', '))}</small>` : ''}`;
  palco.append(faixa);
  setTimeout(() => faixa.remove(), 5000);
}
TELA_DE_GAVETA.addEventListener('change', () => {
  if (!SESSAO || !$('#mapa')) return;
  desenhaIniciativa();
  desenhaPainelDoToken();
});
