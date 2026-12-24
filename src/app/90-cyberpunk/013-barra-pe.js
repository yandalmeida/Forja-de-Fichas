/* exported cpBarraPeHTML */
/* ================= FICHA DO CYBERPUNK NO CELULAR: barra no pé =================
   No padrão da ficha de D&D (fbarHTML, 40-ficha/010): vida e abas sempre à mão no pé da tela; as abas do topo somem no celular
   (36-cpr-ficha.css). Usa as mesmas classes (.fbar, .fbpv, .fbmais) e o mesmo botão "Mais" (act.fbmais). */
const CP_BARRA_PRINCIPAIS = [
  ['geral', '🎲', 'Atributos'],
  ['combate', '⚔', 'Combate'],
  ['equip', '🎒', 'Equipamento'],
  ['cyber', '🤖', 'Cyberware']
];
const CP_BARRA_MAIS = [
  ['papel', '⚡', 'Papel'],
  ['fluxo', '📖', 'Fluxovida'],
  ['perso', '👤', 'Personagem'],
  ['notas', '📝', 'Anotações']
];
function cpBarraPeHTML(f, c) {
  if (typeof fbTela === 'undefined' || !fbTela.matches) return '';
  const pv = +f.pv.atual || 0,
    max = c.pv || 1,
    pct = Math.max(0, Math.min(100, (pv / max) * 100)),
    corpo = f.cp.armad && f.cp.armad.corpo,
    pb = corpo && corpo.k ? +corpo.pbAt || 0 : 0,
    extra = CP_BARRA_MAIS.find(x => x[0] === cpTab);
  const botao = ([k, ic, n]) =>
    `<button data-a="cpAba" data-v="${k}" class="${cpTab === k ? 'on' : ''}"${cpTab === k ? ' aria-current="page"' : ''}><span class="ic">${ic}</span>${n}</button>`;
  return (
    `<div class="fbar"><div class="fbmais" hidden>${CP_BARRA_MAIS.map(botao).join('')}</div>` +
    `<div class="fbtopo"><button class="fbpv" data-a="cpAba" data-v="combate" aria-label="Pontos de Vida ${pv} de ${max}. Abrir Combate">` +
    (`<b>PV ${pv}/${max}</b><i><u class="${pct <= 25 ? 'pessimo' : pct <= 50 ? 'mal' : ''}" style="width:${pct}%">` +
      `</u></i><b>PB ${pb}</b></button>${dadoDaBarraHTML()}</div>`) +
    `<nav aria-label="Partes da ficha">${CP_BARRA_PRINCIPAIS.map(botao).join('')}` +
    (`<button data-a="fbmais" class="${extra ? 'on' : ''}" aria-expanded="false"><span class="ic">${extra ? extra[1] : '☰'}</span>` +
      `${extra ? extra[2] : 'Mais'}</button>`) +
    `</nav></div>`
  );
}
// trocar de aba pela barra volta ao topo, como na ficha de D&D
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.fbar [data-a=cpAba]')) requestAnimationFrame(() => scrollTo(0, 0));
});
