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
  desenhaMapaSelecionado();
});
