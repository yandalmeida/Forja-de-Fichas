const somLe = (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  },
  somGrava = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  };
const SONS = {
  cx: null,
  g: null,
  ab: false,
  g0: '',
  q: '',
  so: false,
  L: null,
  err: '',
  buf: new Map(),
  ativos: new Set(),
  loops: new Map(),
  vol: Math.max(0, Math.min(100, +somLe('sfxVol', '70') || 0)),
  fav: new Set(somLe('sfxFav', 'espada,critico,trovao,range,rugido,moedas').split(',').filter(Boolean)),
  rec: []
};
