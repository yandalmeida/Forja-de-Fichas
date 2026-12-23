function redDe(f, c) {
  const r = f && f.redD;
  if (!r || !r.on) return 0;
  c = c || calc(f);
  if (r.m === 'pb') return +c.pb || 0;
  if (r.m === 'fixo') return Math.max(0, +r.v || 0);
  if (c.m && r.m in c.m) return Math.max(0, c.m[r.m]);
  return 0;
}
function redNome(f) {
  return (f.redD && f.redD.n) || 'Redução de dano';
}
/* ao cair a 0 sem morrer na hora: Resistência Implacável e Fúria Implacável */
