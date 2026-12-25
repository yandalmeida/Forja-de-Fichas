function auraMinha() {
  const t = meuTokenNaCena();
  return t ? auraSalvaguardaBonus(t) : { v: 0, n: '' };
}
