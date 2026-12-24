function periciasDoNivel(ficha, k) {
  const L = ficha.nvh || [],
    h = L[L.length - 1];
  if (!h || h.L !== nivelDaFicha(ficha)) return;
  h.pe = h.pe || {};
  if (!(k in h.pe)) h.pe[k] = k.startsWith('t:') ? +((ficha.ferr || {})[k.slice(2)] || 0) : +(ficha.skills[k] || 0);
}
