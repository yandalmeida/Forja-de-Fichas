/* ---------- Reações que respondem ao que aconteceu: feriram a pessoa, erraram, ou ela passou na salvaguarda ----------
   As tabelas e os usos estão em app/40-ficha/232. */

/* ================= feriram a pessoa: ataque de resposta (respostaAoFerimento, mod/mesa/090) ================= */
const revideServe = (revide, arma) => (revide.arma ? ehArmaDoCatalogo(arma, revide.arma) : !revide.soCom || arma.nome === revide.soCom);
/* alcance corpo a corpo da pessoa: 3 m se alguma arma tem Alcance (ou só a arma do próprio revide) */
function alcancaParaRevidar(ficha, revide, token, autor) {
  const armas = (ficha.armas || []).filter(arma => arma.ativa !== false && arma.flag !== 'r' && revideServe(revide, arma));
  if (revide.soCom && !armas.length) return false;
  const metros = armas.map(arma => +alcanceDaArma(arma).n || 1.5);
  return metrosEntre(token, autor) <= Math.max(1.5, ...metros) + 0.01;
}
function revidesQueFaltavam(token, autor, ficha) {
  const contas = calcula(ficha);
  for (const revide of REVIDES_QUE_FALTAVAM) {
    if (!revide.tem(ficha) || modoDaReacao(ficha, revide.n) === 'n') continue;
    const uso = revide.uso && usoDaReacao(ficha, contas, revide.uso);
    if ((revide.uso && !(uso && uso.sobra > 0)) || !alcancaParaRevidar(ficha, revide, token, autor)) continue;
    pedeRevide(token, autor, { n: revide.n, tx: 'feriu', d: revide.d, res: uso ? uso.id : undefined, mk: revide.arma, soCom: revide.soCom, van: revide.van });
  }
}

/* ================= erraram a pessoa: Alvo Evanescente (Sentinela Feérica) ================= */
async function alvoEvanescente(token, ficha) {
  const uso = temTalento(ficha, ['pp_sentinela']) && usoDaReacao(ficha, calcula(ficha), 'Alvo Evanescente');
  if (!uso || uso.sobra < 1 || modoDaReacao(ficha, 'Alvo Evanescente') === 'n') return;
  const opcao = { n: 'Alvo Evanescente', d: `fica invisível até o começo do seu próximo turno, ou até atacar ou conjurar · gasta 1 uso (${uso.sobra})` };
  if ((await reacaoEscolhe('⚡ Erraram você', 'Quer usar a reação?', [opcao], ficha)) < 0 || !SESSAO || !temReacaoLivre(token)) return;
  gastaReacaoDaFicha(token, uso);
  pedeCondicoes([token.id], ['invisivel'], 'Alvo Evanescente', { src: token.id, n: 1, q: 'ini', anc: 'src', atk: 2 });
}

/* ================= passou na salvaguarda: Surto Vingativo (Baluarte Infernal) ================= */
async function surtoVingativo(token, objeto) {
  const ficha = minhaFicha();
  const autor = objeto.dados.src && MAPA.toks.get(objeto.dados.src);
  if (!ficha || !autor || !temTalento(ficha, ['pp_baluarte']) || !opostos(autor, token) || metrosEntre(token, autor) > 18.01) return;
  const uso = usoDaReacao(ficha, calcula(ficha), 'Surto Vingativo');
  if (!uso || uso.sobra < 1 || !temReacaoLivre(token) || modoDaReacao(ficha, 'Surto Vingativo') === 'n') return;
  const opcao = { n: 'Surto Vingativo', d: `${nomeVisto(autor)} sofre 1d10 de fogo · gasta 1 uso (${uso.sobra})` };
  if ((await reacaoEscolhe('⚡ Você passou na salvaguarda', 'Quer usar a reação?', [opcao], ficha)) < 0 || !SESSAO || !temReacaoLivre(token)) return;
  gastaReacaoDaFicha(token, uso);
  aplicaDanoDe(token.id, autor.id, rolaExpressao('1d10').total, 'fogo', 'Surto Vingativo');
}
function gastaReacaoDaFicha(token, uso, quantos = 1) {
  const ficha = minhaFicha();
  gravaEconomia(token, { re: 1 });
  COMBATE.reac = true;
  if (uso) ficha.res = { ...(ficha.res || {}), [uso.id]: (+(ficha.res || {})[uso.id] || 0) + quantos };
  salvaFicha(ficha);
  desenhaIniciativa();
}

/* ================= a salvaguarda falhou: o que soma 1d4 ================= */
/* de outra pessoa a até 9 m, ou minhas (ajudasNaSalvaguarda, mod/mesa/130). dado: rolado só quando a pessoa usa */
function ajudasQueFaltavamNaSalvaguarda(ficha, contas, falta) {
  if (falta > 4) return [];
  const opcoes = [];
  const premonicao = temTalento(ficha, ['au_pressagios']) && usoDaReacao(ficha, contas, 'Premonição Prestativa');
  if (premonicao && premonicao.sobra > 0)
    opcoes.push({ n: 'Premonição Prestativa', d: `soma 1d4 · gasta 1 uso (${premonicao.sobra})`, res: premonicao.id, dado: '1d4' });
  if (comCarga('tc_arquivo_astros')(ficha))
    opcoes.push({ n: 'Arquivo da Astromancia', d: 'soma 1d4 · gasta 1 carga', dado: '1d4', paga: gastaUmaCarga('tc_arquivo_astros') });
  return opcoes;
}

/* Fúria Orc (Xanathar): usou a Resistência Implacável, ataca com a reação quem o derrubaria */
function furiaOrc(token, ficha, ataque) {
  const autor = ataque && ataque.s && MAPA.toks.get(ataque.s);
  if (!autor || token.membro !== usuarioLogado.id || !temTalento(ficha, ['x_furia_orc']) || modoDaReacao(ficha, 'Fúria Orc') === 'n') return;
  // depois que os PV mudam: com 0 PV não há reação
  setTimeout(() => {
    if (SESSAO && temReacaoLivre(token))
      pedeRevide(token, autor, { n: 'Fúria Orc', tx: 'quase derrubou', todas: 1, d: 'Usou a Resistência Implacável: gasta a reação para um ataque com arma.' });
  }, 600);
}
