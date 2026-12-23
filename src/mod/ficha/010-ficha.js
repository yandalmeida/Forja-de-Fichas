fbTela.addEventListener('change', () => {
  if (view === 'ficha' && F() && !$('#modalroot .modal')) renderFicha();
});
document.addEventListener('click', e => {
  if (e.target.closest('.fbar [data-a=tab]')) requestAnimationFrame(() => scrollTo(0, 0));
  const m = document.querySelector('.fbmais:not([hidden])');
  if (m && !e.target.closest('.fbar')) {
    m.hidden = true;
    const b = $('[data-a=fbmais]');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
});
/* Colunas sem buraco: quando uma coluna fica bem mais alta que a outra, os últimos blocos dela passam para o fim da mais curta.
   A escolha fica guardada por ficha e aba enquanto os blocos forem os mesmos, para nada pular de lugar ao marcar um uso ou perder PV. */
matchMedia('(max-width:860px)').addEventListener('change', () => {
  if (view === 'ficha' && !$('#modalroot .modal')) renderFicha();
});
