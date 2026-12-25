function desvantagemDaArmadura(c, a, furt) {
  if (c.penFD && (a === 'for' || a === 'des')) return { dis: true, disMotivo: 'sem treino na armadura' };
  if (furt) return { dis: true, disMotivo: 'armadura barulhenta' };
  return {};
}
