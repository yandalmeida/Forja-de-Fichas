/* ================= IMAGEM DESLOCADA =================
   Uma ilusão mostra você um pouco ao lado: ataques contra você têm desvantagem até você sofrer dano. Vale sozinho, sem botão:
   - Capa do Deslocamento (fx.imgd no catálogo): volta no começo do seu próximo turno;
   - Imitador, do engenheiro de SW5e: volta depois de 1 minuto.
   Quem está com a imagem apagada leva um efeito no token, para a mesa inteira saber; ele vence sozinho pela iniciativa. */
const IMAGEM_APAGADA = 'Imagem deslocada apagada';
const RODADAS_POR_MINUTO = 10;

/* de onde vem a imagem e por quantas rodadas ela se apaga depois de um dano; null = não tem */
function fonteDaImagemDeslocada(token) {
  const { f: ficha } = infoDoToken(token);
  if (!ficha || ehCpr(ficha)) return null;
  const item = fontesFx(ficha).find(([, fx]) => fx.imgd);
  if (item) return { nome: item[0], rodadas: 1 };
  return temEscolhaSw(ficha, 'mimicker') ? { nome: 'Imitador', rodadas: RODADAS_POR_MINUTO } : null;
}
/* sem poder se mover, a ilusão não engana ninguém; em 2014, incapacitado ou contido também apaga */
function imagemParada(token) {
  if (!(deslocamentoDe(token).v > 0)) return true;
  return regraDe(token) === '2014' && (!!incapacitadoPor(token) || condicoesDe(token).includes('contido'));
}
const imagemApagada = token => efeitosDoToken(token).some(efeito => efeito.n === IMAGEM_APAGADA);
/* nome da fonte, se ela atrapalha os ataques contra o alvo agora (vantagemNoAtaque, mod/mesa/060) */
function imagemDeslocadaDo(alvo) {
  const fonte = alvo && fonteDaImagemDeslocada(alvo);
  return fonte && !imagemApagada(alvo) && !imagemParada(alvo) ? fonte.nome : '';
}
/* sofreu dano (danoNaFicha, mod/mesa/131). Fora da iniciativa não há turno para ela voltar, então segue ligada */
function apagaImagemDeslocada(token, dano) {
  const fonte = dano > 0 && iniciativaLigada() && fonteDaImagemDeslocada(token);
  if (!fonte) return;
  if (imagemApagada(token)) {
    if (fonte.rodadas === 1) return; // já volta no próximo turno
    tiraEfeitoPeloNome(token, IMAGEM_APAGADA); // o minuto do Imitador conta do último dano
  }
  pedeCondicoes([token.id], [], IMAGEM_APAGADA, { src: token.id, n: fonte.rodadas, q: 'ini', anc: 'src', livre: 1, nt: fonte.nome });
}
