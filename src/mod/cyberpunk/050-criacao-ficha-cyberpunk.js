/* linhas que pedem especialização: as perícias múltiplas e os idiomas e lugares a mais */
const cwPedeEspecialidade = k => CP_MULTIPLO.has(k) || /^(idioma|local)\d$/.test(k);
const cwPacoteDoPapel = () => (CPR.PACOTES || {})[rascunhoCyberpunk.papel] || null;
/* linhas de perícia da etapa atual: [chave, nome, atributo, ×2, básica] */
function cwLinhaDaPericia(k) {
  if (CW_EXTRA[k]) {
    const e = CW_EXTRA[k];
    return [k, e[0], e[1], e[2], e[3]];
  }
  const p = cpPericiaDe(k);
  return p ? [k, p[1], p[3], p[4], p[5]] : null;
}
function cwLinhasDePericia() {
  const P = cwPacoteDoPapel();
  if (rascunhoCyberpunk.metodo !== 'pacote' && P) return Object.keys(P.per).map(cwLinhaDaPericia).filter(Boolean);
  return ['rua', 'casa', 'idioma2', 'idioma3', 'local2', ...CPR.PER.filter(p => !['idioma', 'esp_local'].includes(p[0])).map(p => p[0])].map(cwLinhaDaPericia);
}
const cwNivelMinimo = l => (rascunhoCyberpunk.metodo === 'pacote' ? (l[4] ? 2 : 0) : 2);
const cwNomeDaOpcao = x => (x.startsWith('a:') ? (CPR.ARMAS.find(a => a[0] === x.slice(2)) || [])[1] || x : x);
/* ficha criada: some o rascunho (o cw é do app; o módulo não pode trocar a variável) */
function cpRascunhoLimpa() {
  rascunhoCyberpunk = null;
}
