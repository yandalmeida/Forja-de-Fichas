/* ================= A MESMA APARÊNCIA PARA TODOS =================
   Imagem própria, anel, cor e enquadramento do token moram na ficha. Se ela é privada, os outros jogadores não a recebem e viam a foto crua com o
   anel padrão. Por isso o dono publica no próprio token só o que já aparece no mapa: a imagem na coluna img, o resto em dados.vis:
   { cor, anel, pos (enquadramento da foto), mont (imagem de montado), im (marca da imagem, para saber se a de cada tela é a atual) }.
   Quem tem a ficha usa a ficha; quem não tem usa dados.vis (infoDoToken, 20-mesa/020). */
const ESPERA_PARA_PUBLICAR = 900;
const marcasDeImagem = new Map();
/* marca curta de um texto grande; guarda a última de cada token, porque a mesma imagem é conferida muitas vezes */
function marcaDaImagem(id, imagem) {
  if (!imagem) return '';
  const guardada = marcasDeImagem.get(id);
  if (guardada && guardada.imagem === imagem) return guardada.marca;
  let soma = 5381;
  for (let i = 0; i < imagem.length; i++) soma = ((soma * 33) ^ imagem.charCodeAt(i)) >>> 0;
  const marca = imagem.length.toString(36) + '-' + soma.toString(36);
  marcasDeImagem.set(id, { imagem, marca });
  return marca;
}
function aparenciaDaFicha(token) {
  const { f: ficha } = fichaDoMembro(token.membro);
  if (!ficha) return null;
  const { img, imgMont } = infoDoToken(token);
  const pos = img && !ficha.tokImg && img === imagemSegura(ficha.foto) ? enquadramentoDaFoto(ficha) : null;
  const cor = corDoAnel(ficha) || corDoTema(ficha);
  const vis = {
    im: marcaDaImagem(token.id, img),
    ...(cor ? { cor } : {}),
    ...(ficha.tokAnel ? { anel: ficha.tokAnel } : {}),
    ...(pos ? { pos } : {}),
    ...(imgMont ? { mont: 1 } : {})
  };
  return { vis, img: img || '' };
}
/* o dono publica sempre; o mestre só preenche o que falta, para valer também com o jogador fora da mesa */
function devoPublicar(token) {
  if (!token.membro || !podeMexerNoToken(token)) return false;
  return token.membro === usuarioLogado.id || (SESSAO.souMestre && !(token.dados || {}).vis);
}
async function publicaAparencias() {
  if (!SESSAO || MAPA.v2 === false || TV) return;
  for (const token of [...MAPA.toks.values()].filter(devoPublicar)) {
    const nova = aparenciaDaFicha(token);
    const publicada = (token.dados || {}).vis;
    if (!nova || iguaisEmJson(nova.vis, publicada)) continue;
    DESFAZER_DO_MESTRE.mudo++; // não é uma ação da pessoa: não entra no desfazer
    try {
      // primeiro a imagem: quem receber dados.vis já encontra a imagem certa
      if (!publicada || publicada.im !== nova.vis.im) await trocaImagemDoToken(token, nova.img);
      await salvaDadosDoToken(token, { vis: nova.vis });
    } finally {
      DESFAZER_DO_MESTRE.mudo--;
    }
  }
}
let relogioDaAparencia = 0;
/* chamada a cada desenho dos tokens; junta as mudanças seguidas numa publicação só */
function agendaAparencias() {
  if (relogioDaAparencia) return;
  relogioDaAparencia = setTimeout(() => {
    relogioDaAparencia = 0;
    publicaAparencias().catch(() => {});
  }, ESPERA_PARA_PUBLICAR);
}
/* a imagem guardada nesta tela é de antes da última publicação? Pede de novo uma vez para cada publicação */
const imagensPedidas = new Map();
function imagemFicouVelha(token) {
  const { vis } = token.dados || {};
  if (!vis || vis.im === marcaDaImagem(token.id, MAPA.imgs[token.id]) || imagensPedidas.get(token.id) === vis.im) return false;
  imagensPedidas.set(token.id, vis.im);
  return true;
}
