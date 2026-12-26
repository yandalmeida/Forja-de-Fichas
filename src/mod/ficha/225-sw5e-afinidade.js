/* ================= SW5e: AFINIDADE COM A FORÇA, SARAIVADA E ATAQUE GIRATÓRIO ================= */

/* ---- Bogan: o dado de dano dos poderes do lado sombrio não conta menos que o limiar (LIMIAR_DO_DADO, 10-nucleo/090) ----
   Vai como a marca '~' junto das resistências ignoradas, e rolaPartes entende. */
const temLimiar = (ficha, magiaDoLivro) => !!magiaDoLivro && magiaDoLivro.esc === 'Sombra' && temEscolhaSw(ficha, 'bogan');
function marcasDaMagia(ficha, magiaDoLivro) {
  const ignoradas = defesasIgnoradas(ficha, { mag: 1 });
  if (!temLimiar(ficha, magiaDoLivro)) return ignoradas;
  return ignoradas ? ignoradas + ',~' : '!~';
}

/* ---- Ashla: conjurar um poder da Luz dá PV máximos e atuais iguais ao nível do poder, por 1 minuto, um de cada vez ----
   Vale para o aliado marcado ou, sem ninguém marcado, para quem conjurou. Fica em ficha.pv.ashla (calcula soma ao máximo). */
const RODADAS_DO_ASHLA = 10;
const rodadaDaMesa = () => (iniciativaLigada() ? +objetoDaIniciativa().dados.r || 1 : 0);
function ashlaAoConjurar(ficha, magia, nivel) {
  const poder = ficha && temEscolhaSw(ficha, 'ashla') && magiaDoCatalogo(ficha, magia.nome);
  if (!poder || poder.esc !== 'Luz' || !(+nivel > 0)) return;
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    ashlaNaFicha(ficha, +nivel);
    if (view === 'ficha') desenhaFicha();
    return mostraAviso('Ashla: +' + nivel + ' PV máximos e atuais por 1 minuto.');
  }
  const alvo = tokensMarcados().find(token => !opostos(token, eu)) || eu;
  if (ficha.ashlaEm && ficha.ashlaEm !== alvo.id && MAPA.toks.has(ficha.ashlaEm)) pedeCondicoes([ficha.ashlaEm], [], 'Ashla', { src: eu.id, ash: -1 });
  ficha.ashlaEm = alvo.id;
  salvaFicha(ficha);
  pedeCondicoes([alvo.id], [], 'Ashla', { src: eu.id, ash: +nivel });
  avisaNaMesa('✨ Ashla: +' + nivel + ' PV máximos e atuais para ' + esc(nomeVisto(alvo)) + ' por 1 minuto.');
}
/* valor 0 encerra: o máximo volta e os PV atuais não passam dele */
function ashlaNaFicha(ficha, valor) {
  const antes = +ficha.pv.ashla || 0;
  if (!valor && !antes) return false;
  if (valor) Object.assign(ficha.pv, { ashla: valor, ashlaAte: SESSAO ? rodadaDaMesa() + RODADAS_DO_ASHLA : 0 });
  else ['ashla', 'ashlaAte'].forEach(campo => delete ficha.pv[campo]);
  ficha.pv.atual = Math.min(calcula(ficha).pv, (+ficha.pv.atual || 0) + Math.max(0, valor - antes));
  salvaFicha(ficha);
  return true;
}
/* no aparelho de quem controla o token (poeUmEfeito, mod/mesa/060); ash -1 encerra */
function ashlaNoToken(token, ash) {
  const valor = Math.max(0, ash);
  const minha = minhaFicha();
  if (token.membro) {
    if (minha && token.membro === usuarioLogado.id && ashlaNaFicha(minha, valor) && view === 'ficha' && fichaAberta() === minha) desenhaFicha();
    return;
  }
  const dados = token.dados || {};
  if (dados.max == null) return;
  const antes = +dados.ash || 0;
  const max = +dados.max + valor - antes;
  salvaDadosDoToken(token, { max, hp: Math.min(max, (+dados.hp || 0) + Math.max(0, valor - antes)), ash: valor || undefined });
}
/* a cada desenho da iniciativa (195-fim-de-combate): passou 1 minuto? */
function ashlaPassaOTempo(ficha) {
  if (ficha && ficha.pv && ficha.pv.ashla && +ficha.pv.ashlaAte && rodadaDaMesa() >= +ficha.pv.ashlaAte && ashlaNaFicha(ficha, 0)) {
    avisaNaMesa('✨ Ashla: passou 1 minuto, os PV a mais acabaram.');
    if (view === 'ficha' && fichaAberta() === ficha) desenhaFicha();
  }
}

/* ---- um ataque contra cada um: o mesmo golpe, com um d20 por alvo (umPorAlvo, 10-nucleo/092) e o dano rolado uma vez ---- */
const armasQueServem =
  serve =>
  ({ ficha }) =>
    (ficha.armas || []).map((arma, i) => [String(i), arma.nome || 'Arma', arma]).filter(([, , arma]) => arma.ativa !== false && serve(arma));
function atacaCadaUm(situacao, rotulo, alvos) {
  const { ficha, contas, escolha } = situacao;
  const arma = ficha.armas[+escolha];
  if (!arma) return mostraAviso(rotulo + ': a ficha não tem uma arma que sirva.');
  marcaAlvos(idsDos(alvos));
  municaoGasta(ficha, arma, alvos.length * swMunicaoDoAtaque(ficha, arma));
  golpeComArma({ ...situacao, contas }, rotulo, { umPorAlvo: true });
}
Object.assign(PASSOS_DOS_LIVROS, {
  giratorio: {
    eco: 'ac',
    mesa: true,
    impede: semInimigos(1.5),
    escolhas: armasQueServem(arma => arma.flag !== 'r'),
    faz: situacao => atacaCadaUm(situacao, 'Ataque Giratório', inimigosDoBotao(situacao.eu, 1.5))
  },
  saraivada: {
    eco: '',
    mesa: true,
    escolhas: armasQueServem(arma => arma.flag === 'r'),
    faz(situacao) {
      const { eu, ficha, escolha } = situacao;
      const arma = ficha.armas[+escolha];
      if (!arma) return mostraAviso('Saraivada: a ficha não tem uma arma à distância.');
      comecaArea({
        f: 'circ',
        m: 3,
        lab: 'Raio de 3 m',
        nome: 'Saraivada',
        inst: true,
        soInimigos: true,
        paga(area, continua) {
          const tiros = alvosDaArea().length * swMunicaoDoAtaque(ficha, arma);
          if (!municaoPode(ficha, arma, () => act.aoeok({ dataset: {} }), tiros)) return;
          pedeAcao(
            'ac',
            gasto => {
              gastaAcao(gasto, eu);
              continua();
            },
            { src: eu }
          );
        },
        depois: alvos => atacaCadaUm(situacao, 'Saraivada', alvos)
      });
    }
  }
});
