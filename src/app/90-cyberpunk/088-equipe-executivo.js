/* exported cpArrumaEquipe */
/* ================= EQUIPE DO EXECUTIVO: normalização =================
   Fica no app porque o cpArrumaFicha roda antes do módulo cpr-abas carregar. Os cartões e as rolagens dos papéis sociais
   (Rockerboy, Mídia, Fixer, Executivo) estão no módulo, em src/mod/cpr-abas/040-papeis-sociais.js. */
const CP_EXEC_MAX_EQUIPE = 3;

/* equipe do Executivo, normalizada junto com a ficha (cpArrumaFicha) */
function cpArrumaEquipe(cp) {
  if (!Array.isArray(cp.equipe)) cp.equipe = cpEquipeDaListaAntiga(cp);
  const lista = cp.equipe;
  cp.equipe = lista.slice(0, CP_EXEC_MAX_EQUIPE).map(membro => ({
    n: String((membro && membro.n) || '').slice(0, 80),
    cargo: String((membro && membro.cargo) || '').slice(0, 80),
    oculto: String((membro && membro.oculto) || '').slice(0, 80),
    leal: Math.max(-20, Math.min(30, Math.round(+(membro && membro.leal)) || 0)),
    /* gerado pelo livro: k = cargo (CP_EXEC_CARGOS, no módulo) e l = linha de atributos (1 a 6) */
    k: /^[a-z]{1,12}$/.test((membro && membro.k) || '') ? membro.k : '',
    l: Math.max(0, Math.min(6, Math.round(+(membro && membro.l)) || 0))
  }));
}

/* fichas antigas anotavam a equipe na lista do papel (tipo = cargo): leva esses nomes para o cartão Equipe uma vez */
const CP_EXEC_CARGOS_ANTIGOS = ['Guarda-costas', 'Agente secreto', 'Motorista', 'Netrunner', 'Tech', 'Medtech'];
function cpEquipeDaListaAntiga(cp) {
  if (cp.papel !== 'executivo' || !Array.isArray(cp.lista)) return [];
  const daEquipe = cp.lista.filter(item => item && CP_EXEC_CARGOS_ANTIGOS.includes(item.t));
  if (!daEquipe.length) return [];
  cp.lista = cp.lista.filter(item => !daEquipe.includes(item));
  return daEquipe.slice(0, CP_EXEC_MAX_EQUIPE).map(item => ({ n: item.n, cargo: item.nt, oculto: item.t, leal: 4 }));
}
