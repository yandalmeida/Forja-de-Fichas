/* ---------- cartões que recolhem ---------- */
const CP_CARTOES_FECHADOS = (() => {
  try {
    return new Set(JSON.parse(localStorage.getItem('forja.cpCardMin') || '[]'));
  } catch (erro) {
    return new Set();
  }
})();
function cpChaveCartao(cartao) {
  const titulo = cartao.querySelector(':scope>h3');
  if (!titulo) return '';
  const texto = ((titulo.childNodes[0] && titulo.childNodes[0].textContent) || titulo.textContent).trim();
  return abaDoCyberpunk + '|' + texto.slice(0, 40);
}
function cpAlternaCartao(titulo) {
  const cartao = titulo.parentElement;
  const chave = cpChaveCartao(cartao);
  if (!chave) return;
  if (CP_CARTOES_FECHADOS.has(chave)) CP_CARTOES_FECHADOS.delete(chave);
  else CP_CARTOES_FECHADOS.add(chave);
  try {
    localStorage.setItem('forja.cpCardMin', JSON.stringify([...CP_CARTOES_FECHADOS]));
  } catch (erro) {
    /* aparelho sem espaço: só não guarda */
  }
  cartao.classList.toggle('min', CP_CARTOES_FECHADOS.has(chave));
  titulo.setAttribute('aria-expanded', String(!CP_CARTOES_FECHADOS.has(chave)));
}
document.addEventListener('click', evento => {
  const titulo = evento.target.closest && evento.target.closest('#v-ficha .card.cprcl>h3');
  if (!titulo || evento.target.closest('button,a,input,select,label')) return;
  cpAlternaCartao(titulo);
});
document.addEventListener('keydown', evento => {
  if (evento.key !== 'Enter' && evento.key !== ' ') return;
  const titulo = evento.target.closest && evento.target.closest('#v-ficha .card.cprcl>h3');
  if (!titulo || evento.target !== titulo) return;
  evento.preventDefault();
  cpAlternaCartao(titulo);
});
