function formaNoToken(ficha, B) {
  if (ficha) sincronizaArmasDosLivros(ficha); // os ataques da fera entram e saem da lista (40-ficha/256)
  if (!SESSAO || !ficha || typeof transformacaoNoToken !== 'function') return;
  try {
    if (B) transformacaoNoToken(ficha, true, { id: 'ws', n: B[0], tam: { Grande: 2, Enorme: 3, Imensa: 4 }[B[1]] || 1 });
    else transformacaoNoToken(ficha, false);
  } catch (e) {}
}
