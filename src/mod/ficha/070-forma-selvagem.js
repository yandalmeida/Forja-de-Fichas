function formaTok(f, B) {
  if (!SESSAO || !f || typeof tfToken !== 'function') return;
  try {
    if (B) tfToken(f, true, { id: 'ws', n: B[0], tam: { Grande: 2, Enorme: 3, Imensa: 4 }[B[1]] || 1 });
    else tfToken(f, false);
  } catch (e) {}
}
