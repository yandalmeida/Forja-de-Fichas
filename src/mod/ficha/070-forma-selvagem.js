function formaNoToken(f, B) {
  if (!SESSAO || !f || typeof transformacaoNoToken !== 'function') return;
  try {
    if (B) transformacaoNoToken(f, true, { id: 'ws', n: B[0], tam: { Grande: 2, Enorme: 3, Imensa: 4 }[B[1]] || 1 });
    else transformacaoNoToken(f, false);
  } catch (e) {}
}
