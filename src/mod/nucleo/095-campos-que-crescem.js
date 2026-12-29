/* ================= CAMPO DE TEXTO QUE CRESCE COM O TEXTO =================
   Anotações, diário, descrições: o campo mostra o texto inteiro. Quem faz isso é o CSS (field-sizing, 10-base/20-fundamentos.css);
   aqui fica só o caminho dos navegadores que ainda não conhecem essa regra. */
const CAMPOS_QUE_CRESCEM = 'textarea:not([rows],[readonly],#imp),#cov-t';
function ajustaAlturaDoCampo(campo) {
  if (!campo.offsetParent) return; // escondido: não dá para medir
  const { scrollX, scrollY } = window;
  campo.style.height = 'auto';
  campo.style.height = campo.scrollHeight + campo.offsetHeight - campo.clientHeight + 'px';
  if (window.scrollY !== scrollY) window.scrollTo(scrollX, scrollY); // encolher para medir não pode mexer na página
}
function ligaCamposQueCrescem() {
  let marcado = 0;
  const ajustaTodos = () => {
    marcado =
      marcado ||
      requestAnimationFrame(() => {
        marcado = 0;
        document.querySelectorAll(CAMPOS_QUE_CRESCEM).forEach(ajustaAlturaDoCampo);
      });
  };
  document.addEventListener('input', ({ target }) => target.matches && target.matches(CAMPOS_QUE_CRESCEM) && ajustaAlturaDoCampo(target));
  document.addEventListener('toggle', ajustaTodos, true);
  addEventListener('resize', ajustaTodos);
  new MutationObserver(mudancas => {
    const temCampo = no => no.nodeType === 1 && (no.matches(CAMPOS_QUE_CRESCEM) || no.querySelector(CAMPOS_QUE_CRESCEM));
    if (mudancas.some(({ addedNodes }) => [...addedNodes].some(temCampo))) ajustaTodos();
  }).observe(document.body, { childList: true, subtree: true });
  ajustaTodos();
}
if (!CSS.supports('field-sizing', 'content')) ligaCamposQueCrescem();
