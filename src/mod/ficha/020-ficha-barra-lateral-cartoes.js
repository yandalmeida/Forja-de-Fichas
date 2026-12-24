/* ================= FICHA: barra lateral, cartões que recolhem, dicas =================
   No computador largo, a coluna da esquerda (ladoDaFichaHTML) mostra PV, números, atributos, salvaguardas e recursos o tempo todo.
   Em telas menores, o mesmo resumo abre num quadro pelo botão "Resumo". Cartões recolhem tocando no título (guardado por aparelho).
   Textos de ajuda têm a classe .dica e só aparecem com "Dicas" ligado (PERFIL.dicas). */
let valorDePvForcado = null;
const leValorDePv = () => (valorDePvForcado != null ? valorDePvForcado : ($('#hpv') || {}).value || '');
function abreFichaRapida() {
  const ficha = minhaFicha();
  if (!ficha) {
    avisaNaMesa('Escolha seu personagem no topo da sessão para abrir a ficha aqui.');
    return;
  }
  idDaFichaAberta = ficha.id;
  if (ehCpr(ficha) && !FICHA_RAPIDA.ab) abaDoCyberpunk = 'combate';
  if (!FICHA_RAPIDA.ab && !['combate', 'magias', 'geral', 'carac', 'inv'].includes(abaDaFicha)) abaDaFicha = 'combate';
  if (!FICHA_RAPIDA.ab && abaDaFicha === 'geral') abaDaFicha = 'combate';
  FICHA_RAPIDA.ab = true;
  fechaPaineis();
  MAPA.grp = null;
  if (MAPA.sel || MAPA.selO) {
    MAPA.sel = null;
    MAPA.selO = null;
    MAPA.selH = '';
    desenhaPainelDoToken();
    if ($('#mapaToks')) desenhaMapaTokens();
  }
  let el = $('#fichaRap');
  if (!el) {
    el = document.createElement('aside');
    el.id = 'fichaRap';
    el.className = 'frap';
    el.setAttribute('aria-label', 'Sua ficha');
    document.body.appendChild(el);
  }
  el.innerHTML =
    `<div class="frh"><b id="frNome">🧾 Ficha</b><span id="frPv" class="mute"></span><span style="flex:1">` +
    `</span><button class="btn sm ghost" data-a="frcompleta" title="Abrir a ficha completa fora da mesa">Ficha completa</button>` +
    `<button class="x" data-a="frfecha" aria-label="Fechar ficha">×</button></div><div id="fichaRapB" class="frb">` +
    `</div>`;
  el.classList.toggle('cheio', !!MAPA.cheio);
  el.classList.add('on');
  const vf = $('#v-ficha');
  if (vf) vf.innerHTML = '';
  document.body.classList.add('frab');
  desenhaFicha();
  desenhaBarraDaMesa();
}
