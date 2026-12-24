// trocar de aba pela barra volta ao topo, como na ficha de D&D
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.fbar [data-a=cpAba]')) requestAnimationFrame(() => scrollTo(0, 0));
});
