/* ================= FICHA: barra lateral, cartões que recolhem, dicas =================
   No computador largo, a coluna da esquerda (fladoHTML) mostra PV, números, atributos, salvaguardas e recursos o tempo todo.
   Em telas menores, o mesmo resumo abre num quadro pelo botão "Resumo". Cartões recolhem tocando no título (guardado por aparelho).
   Textos de ajuda têm a classe .dica e só aparecem com "Dicas" ligado (PF.dicas). */
let HPV_OV = null;
const hpvLe = () => (HPV_OV != null ? HPV_OV : ($('#hpv') || {}).value || '');
document.addEventListener('click', e => {
  const h3 = e.target.closest && e.target.closest('#v-ficha .card.rcl>h3');
  if (!h3 || e.target.closest('button,a,input,select,label')) return;
  const el = h3.parentElement,
    k = cardKey(el);
  if (!k) return;
  if (cardMinDe(k)) {
    CMIN.delete(k);
    if (CDEF.has(k)) CABRE.add(k);
  } else {
    CMIN.add(k);
    CABRE.delete(k);
  }
  el.classList.toggle('min', cardMinDe(k));
  try {
    localStorage.setItem('forja.cardMin', JSON.stringify([...CMIN]));
    localStorage.setItem('forja.cardAbre', JSON.stringify([...CABRE]));
  } catch (x) {}
});

/* filtros da ficha: busca nas características (FTQ) e na lista de magias (MGF) — escondem linhas já desenhadas */
document.addEventListener('input', e => {
  if (e.target.id === 'ft-q') {
    FTQ = e.target.value;
    ftFiltra();
  } else if (e.target.id === 'mg-q') {
    MGF.q = e.target.value;
    mgFiltra();
  }
});
document.addEventListener('click', e => {
  const p = e.target.closest && e.target.closest('#v-ficha .semdesc .ft p');
  if (p && !e.target.closest('button,a')) {
    act.togdesc(p);
  }
});
function frAbre() {
  const f = minhaFicha();
  if (!f) {
    sesAvisoTxt('Escolha seu personagem no topo da sessão para abrir a ficha aqui.');
    return;
  }
  cur = f.id;
  if (ehCpr(f) && !FR.ab) cpTab = 'combate';
  if (!FR.ab && !['combate', 'magias', 'geral', 'carac', 'inv'].includes(tab)) tab = 'combate';
  if (!FR.ab && tab === 'geral') tab = 'combate';
  FR.ab = true;
  mpSubFecha();
  MP.grp = null;
  if (MP.sel || MP.selO) {
    MP.sel = null;
    MP.selO = null;
    MP.selH = '';
    mpSelRender();
    if ($('#mapaToks')) mpToksRender();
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
  el.classList.toggle('cheio', !!MP.cheio);
  el.classList.add('on');
  const vf = $('#v-ficha');
  if (vf) vf.innerHTML = '';
  document.body.classList.add('frab');
  renderFicha();
  renderSessaoBar();
}
