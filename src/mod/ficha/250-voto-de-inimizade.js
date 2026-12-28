/* ================= VOTO DE INIMIZADE (paladino da Vingança) =================
   Com o Voto ligado na ficha, a vantagem vale só contra o alvo jurado (ficha.votoAlvo), que também leva uma marca no mapa.
   - Quem é jurado: o único inimigo marcado (🎯) ao ligar o Voto ou, se não havia nenhum, o primeiro que você atacar no alcance.
   - Quando ele cai: em 2024 o Voto passa para outro a até 9 m, sem ação, pelo tempo que faltava; em 2014 o Voto acaba.
   A conta da vantagem fica em mod/mesa/239; fora do mapa, ou sem alvo marcado, o botão da ficha dá a vantagem como antes. */
const VOTO_DE_INIMIZADE = 'Voto de Inimizade';
const ALVO_DO_VOTO = 'Alvo do Voto de Inimizade';
const RODADAS_DO_VOTO = 10;
const alcanceDoVoto = ficha => (ficha.sis === '2014' ? 3 : 9);
const votoLigado = ficha => !!(ficha.dmgX || {}).votoini;

/* o Voto que passa adiante não ganha tempo novo: vale o que falta no relógio de quem jurou */
function rodadasQueFaltamDoVoto(eu) {
  const relogio = efeitosDoToken(eu).find(efeito => efeito.n === VOTO_DE_INIMIZADE);
  return Math.max(1, (relogio && +relogio.rest) || RODADAS_DO_VOTO);
}
function tiraMarcaDoVoto(eu, idDoAlvo) {
  const alvo = MAPA.toks.get(idDoAlvo);
  const marcas = alvo ? efeitosDoToken(alvo).filter(efeito => efeito.n === ALVO_DO_VOTO && efeito.src === eu.id) : [];
  if (marcas.length)
    tiraEfeito(
      alvo.id,
      marcas.map(efeito => efeito.id)
    );
}
function juraContra(eu, alvo) {
  mudaFicha(ficha => (ficha.votoAlvo = alvo.id));
  pedeCondicoes([alvo.id], [], ALVO_DO_VOTO, {
    src: eu.id,
    n: rodadasQueFaltamDoVoto(eu),
    q: 'ini',
    anc: 'src',
    livre: 1,
    nt: nomeVisto(eu) + ' tem vantagem nos ataques contra ele'
  });
  avisaNaMesa('⚔ ' + VOTO_DE_INIMIZADE + ' contra ' + esc(nomeVisto(alvo)) + '.');
}
/* ligou o Voto ou vai atacar: se ainda não jurou contra ninguém, jura contra o inimigo marcado no alcance */
function escolheAlvoDoVoto(ficha) {
  const eu = SESSAO && ficha && votoLigado(ficha) && tokenDaFichaAberta();
  if (!eu || MAPA.toks.has(ficha.votoAlvo)) return;
  const alvo = umInimigoPerto(eu, alcanceDoVoto(ficha));
  if (alvo && !semVida(alvo)) juraContra(eu, alvo);
}

function passaOVoto(eu) {
  const candidatos = inimigosDoBotao(eu, 9).filter(token => !semVida(token));
  if (!candidatos.length) return avisaNaMesa('⚔ ' + VOTO_DE_INIMIZADE + ': o alvo caiu. Vale contra o próximo que você atacar a até 9 m.');
  if (candidatos.length === 1) return juraContra(eu, candidatos[0]);
  abreJanela(
    `<h3>⚔ ${VOTO_DE_INIMIZADE}</h3><p>O alvo caiu. Contra quem o voto passa a valer? Não gasta ação.</p><div class="chips">` +
      candidatos.map(token => `<button class="chip" data-a="votopassa" data-v="${esc(token.id)}">${esc(nomeVisto(token))}</button>`).join('') +
      '</div>'
  );
}
/* Arco Juramentado: o mesmo, com ficha.juraAlvo. O dano extra e a vantagem só entram contra ele (extrasDoAtaque, 10-nucleo/080),
   e quando ele cai a jura acaba: outra, só depois do próximo amanhecer */
const ALCANCE_DO_ARCO_LONGO = 180;
function escolheAlvoDoArco(ficha) {
  const eu = SESSAO && ficha && tokenDaFichaAberta();
  if (!eu) return;
  if (!(ficha.dmgX || {}).arcojura) return ficha.juraAlvo ? mudaFicha(aberta => delete aberta.juraAlvo) : undefined;
  if (MAPA.toks.has(ficha.juraAlvo)) return;
  const alvo = umInimigoPerto(eu, ALCANCE_DO_ARCO_LONGO);
  if (!alvo || semVida(alvo)) return;
  mudaFicha(aberta => (aberta.juraAlvo = alvo.id));
  avisaNaMesa('🏹 Arco Juramentado: ' + esc(nomeVisto(alvo)) + ' é o inimigo juramentado.');
}
function cuidaDaJuraDoArco(ficha) {
  const alvo = ficha.juraAlvo && MAPA.toks.get(ficha.juraAlvo);
  if (!alvo || !semVida(alvo)) return;
  delete ficha.juraAlvo;
  ficha.dmgX = { ...ficha.dmgX, arcojura: false };
  salvaFicha(ficha);
  avisaNaMesa('🏹 Arco Juramentado: o inimigo juramentado caiu. Outro, só depois do próximo amanhecer.');
}
/* confere o Voto do meu personagem (cuidaDosRelogios, mod/ficha/218) */
function cuidaDoVoto(eu, ficha) {
  cuidaDaJuraDoArco(ficha);
  cuidaDaMarca(ficha); // 254
  if (!ficha.votoAlvo) return;
  const alvo = MAPA.toks.get(ficha.votoAlvo);
  if (votoLigado(ficha) && alvo && !semVida(alvo)) return;
  tiraMarcaDoVoto(eu, ficha.votoAlvo);
  delete ficha.votoAlvo;
  const caiu = votoLigado(ficha) && !!alvo;
  if (caiu && ficha.sis === '2014') ficha.dmgX = { ...ficha.dmgX, votoini: false };
  salvaFicha(ficha);
  if (!caiu) return;
  if (ficha.sis === '2014') avisaNaMesa('⚔ ' + VOTO_DE_INIMIZADE + ': o alvo caiu, e o voto acabou.');
  else passaOVoto(eu);
}
Object.assign(act, {
  votopassa({ dataset }) {
    fechaJanela();
    const eu = tokenDaFichaAberta();
    const alvo = MAPA.toks.get(dataset.v);
    if (eu && alvo) juraContra(eu, alvo);
  }
});
