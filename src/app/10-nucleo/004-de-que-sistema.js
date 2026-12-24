/* de que sistema é uma ficha. Fica no começo do núcleo porque a leitura das fichas guardadas (040) já usa ao carregar */
function ehCpr(f) {
  return !!f && typeof f === 'object' && f.sis === 'cpr';
}
function ehSw(f) {
  return !!f && typeof f === 'object' && f.mundo === 'sw5e' && !ehCpr(f);
}
/* a que modo pertence uma ficha: 'cpr', 'sw5e' ou 'dnd' */
function mundoDe(f) {
  if (ehCpr(f)) return 'cpr';
  if (ehSw(f)) return 'sw5e';
  return 'dnd';
}
