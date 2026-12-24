function periciasDoNivel(f, k) {
  const L = f.nvh || [],
    h = L[L.length - 1];
  if (!h || h.L !== nivelDaFicha(f)) return;
  h.pe = h.pe || {};
  if (!(k in h.pe)) h.pe[k] = k.startsWith('t:') ? +((f.ferr || {})[k.slice(2)] || 0) : +(f.skills[k] || 0);
}
