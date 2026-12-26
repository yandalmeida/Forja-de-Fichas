/* ---------- Itens mágicos do SRD que agem sozinhos (catálogo itens_srd.js) ----------
   Aqui, as contas do ataque e das defesas. Conjurar pelo item, chamar criaturas e a Ladra de Nove Vidas ficam em mod/ficha/227.
   Item com a habilidade 'magia' ou 'invoca' (pw) não precisa de código: o catálogo diz tudo. */

/* algum item em uso dá esse efeito (fx)? rm: vantagem contra magia; dmag: ataque mágico contra você com desvantagem */
const itemDaEfeito = (ficha, efeito) => !!ficha && fontesFx(ficha).some(([, fx]) => fx[efeito]);
const itemResisteAMagia = token => itemDaEfeito(infoDoToken(token).f, 'rm');
const itemAtrapalhaMagia = (alvo, alcance) => !!alvo && !!alcance && !!alcance.mag && itemDaEfeito(infoDoToken(alvo).f, 'dmag');

/* o alvo marcado está longe demais para um golpe de perto: a arma foi arremessada */
function foiArremessada(ficha) {
  if (!SESSAO || !MAPA.alvos || !MAPA.alvos.size) return false;
  const minha = minhaFicha(); // no painel do mapa não há ficha aberta
  const eu = minha && minha.id === ficha.id ? meuTokenNaCena() : null;
  const alvo = eu && MAPA.toks.get([...MAPA.alvos][0]);
  return !!alvo && quadradosEntre(eu, alvo) > 1;
}
/* dano que depende da edição, do alvo ou do arremesso (extrasDaArmaEspecial, 197). "7d1c" = 7 fixo, só no crítico */
const DANO_DAS_ARMAS_DO_SRD = {
  arma_cruel: ({ ficha, arma, soma }) => soma(ficha.sis === '2014' ? '7d1c' : '2d6', arma.tipo || '', 'Arma Cruel'),
  maca_golpe({ arma, soma, extras }) {
    const constructo = alvosDoTipo('Constructo');
    if (constructo) {
      extras.hit += 2;
      soma('2', arma.tipo || '', 'contra Constructo');
    }
    soma(constructo ? '14d1c' : '7d1c', 'concussão', 'Maça do Impacto (no crítico)');
  },
  martelo_anao({ ficha, arma, soma }) {
    if (foiArremessada(ficha)) soma(alvosDoTipo('Gigante') ? '2d8' : '1d8', ficha.sis === '2014' ? arma.tipo || '' : 'energia', 'arremesso');
  }
};
function somaArmaDoSrd(ficha, arma, extras, soma) {
  const dano = itemFunciona(arma) && DANO_DAS_ARMAS_DO_SRD[semPrefixo(arma.mk)];
  if (dano) dano({ ficha, arma, extras, soma });
}
