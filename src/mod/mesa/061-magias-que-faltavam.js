/* ================= MAGIAS DE 1º A 9º CÍRCULO: o que faltava na mesa =================
   Levantamento de 24/12/2026 (docs/frentes/automacao-dnd-levantamento.md, seção 3). O que cabe numa tabela foi direto para ela:
   efeitos em EFEITO_MAGIA (20-mesa/060, bloco "magias que faltavam"), "Usar de novo" em MAGIA_DE_NOVO (40-ficha/166).
   Aqui fica o que precisa de conta própria:
   - resolveMagiaQueFaltava(conj): chamada por conjuraMagia (mod/ficha/161) depois de pagar e preparar a magia; devolve true
     quando a magia já foi resolvida aqui (Transferência de Vida, Palavra de Poder: Curar) e o resto do fluxo não deve rodar.
   - ataqueMagicoBarrado(conj): Globo de Invulnerabilidade e Campo Antimagia também barram ataques mágicos (antes só salvaguardas).
   - danoNaFalhaRepetida(token, efeito): dano de quem falha na salvaguarda repetida (Assassino Fantasmagórico, Imolação, Esquecimento).
   - palavraDePoderQueFaltava(...): Palavra de Poder: Dor, lida junto das outras palavras de poder (mod/mesa/060). */

/* quem falha na salvaguarda repetida sofre o dano de novo (efeito.rep.dn, posto por resolveMagiaQueFaltava). Roda no aparelho
   do mestre (efeitoSalvaguardaResolve, mod/mesa/070). */
function danoNaFalhaRepetida(token, efeito) {
  const dano = efeito && efeito.rep && efeito.rep.dn;
  if (!dano || !token) return;
  const rolagem = rolaExpressao(dano.e);
  avisaNaMesa('💥 ' + esc(efeito.n) + ': ' + esc(nomeVisto(token)) + ' sofre ' + rolagem.total + ' de ' + esc(dano.tp) + '.');
  aplicaDanoDe(efeito.src, token.id, rolagem.total, dano.tp, efeito.n, false, true);
  if (dano.cresce) dadoCresce(token, efeito, dano);
}

/* Maldição da Agonia: a cada falha o dado sobe um tamanho, até d12 */
function dadoCresce(token, efeito, dano) {
  const maior = dano.e.replace(/d(\d+)/, (_, faces) => 'd' + Math.min(12, +faces + 2));
  const atual = MAPA.toks.get(token.id) || token;
  salvaDadosDoToken(atual, { efs: efeitosDoToken(atual).map(x => (x.id === efeito.id ? { ...x, rep: { ...x.rep, dn: { ...dano, e: maior } } } : x)) });
}

/* Palavra de Poder: Dor (7º): alvo com 100 PV ou menos (e que não seja imune a Enfeitiçado) sofre a dor; senão, nada.
   Devolve o mesmo formato de resolvePericiaPassiva ({ c, M } ou null), ou undefined quando a palavra não é desta lista. */
function palavraDePoderQueFaltava(chave, token, de, molde, hp) {
  if (chave !== 'dor') return undefined;
  const nome = esc(infoDoToken(token).nome);
  if (hp > 100) {
    avisaNaMesa('🎭 ' + de + ': ' + nome + ' tem mais de 100 PV. Sem efeito.');
    return null;
  }
  if (imuneCondicao(token, 'enfeiticado')) {
    avisaNaMesa('🛡 ' + de + ': ' + nome + ' é imune a Enfeitiçado. Sem efeito.');
    return null;
  }
  return { c: [], M: molde };
}
