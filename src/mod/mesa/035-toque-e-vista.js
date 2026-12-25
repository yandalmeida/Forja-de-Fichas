/* ================= TOQUE NO TOKEN E VISTA DO JOGADOR =================
   Um toque abre o cartão do token; dois toques só marcam (ou desmarcam) o alvo. O mapa abre no personagem de quem joga. */

/* tempo que o cartão espera por um segundo toque, quando o token não é de quem tocou */
const ESPERA_DO_SEGUNDO_TOQUE = 260;
let esperaDoCartao = 0;

/* O cartão de um token alheio quase não tem o que fazer: ele espera um instante, para não piscar quando o toque era duplo.
   O do próprio token (e todos, para o mestre) abre na hora. */
function escolheToken(id) {
  clearTimeout(esperaDoCartao);
  const mostra = () => {
    MAPA.sel = id;
    MAPA.selO = null;
    MAPA.selH = '';
    desenhaMapaTokens();
  };
  const token = id && MAPA.toks.get(id);
  if (!token || podeMexerNoToken(token)) return mostra();
  esperaDoCartao = setTimeout(() => {
    if (MAPA.toks.has(id)) mostra();
  }, ESPERA_DO_SEGUNDO_TOQUE);
}
/* O segundo toque desfaz o que o primeiro abriu: volta ao cartão que estava aberto antes, menos o do próprio alvo */
function voltaSelecaoDeAntes(alvo, primeiroToque) {
  clearTimeout(esperaDoCartao);
  const antes = primeiroToque.sel;
  MAPA.sel = antes && antes !== alvo && MAPA.toks.has(antes) ? antes : null;
  MAPA.selO = MAPA.sel ? null : primeiroToque.selO || null;
  MAPA.selH = '';
  desenhaPainelDoToken();
}

/* ---- vista ---- */
/* tamanho do quadrado na tela quando o mapa abre no personagem: dá para tocar com o dedo e ainda ver em volta */
const QUADRADO_NA_TELA = 52;
function mostraNoMapa(token, zoom) {
  if (andarDe(token) !== (MAPA.and || '')) vaiAoAndar(andarDe(token));
  MAPA.vw.z = zoom;
  mapaFoca(token); // centraliza na parte do mapa que o painel de combate não cobre
}
const mesmaVista = vista => !!vista && ['x', 'y', 'z'].every(k => MAPA.vw[k] === vista[k]);
function zoomDoPersonagem() {
  const mapa = $('#mapa').getBoundingClientRect();
  const inteiro = Math.min(mapa.width / larguraDoMapa(), mapa.height / alturaDoMapa());
  return Math.min(6, Math.max(inteiro, QUADRADO_NA_TELA / tamanhoDaCelula()));
}
/* Primeira vista de cada mapa: quem joga começa no próprio token; mestre e TV veem o mapa todo */
function enquadraNoComeco() {
  const mapa = $('#mapa');
  if (!mapa || !SESSAO) return;
  const joga = !SESSAO.souMestre && !TV;
  const token = joga ? meuTokenNaCena() : null;
  if (!token || !mapa.offsetWidth) {
    enquadraMapa();
    // os tokens chegam depois do mapa: guarda a vista de agora, para só trocá-la se a pessoa ainda não mexeu nela
    MAPA.vistaProvisoria = joga ? { ...MAPA.vw } : null;
    return;
  }
  MAPA.vistaProvisoria = null;
  mostraNoMapa(token, zoomDoPersonagem());
  MAPA.vistaDeEntrada = { ...MAPA.vw };
}
function mostraMeuTokenQuandoChega() {
  // a barra é desenhada antes de os tokens chegarem: o botão 🧍 entra (ou sai) agora
  if (!!$('[data-a=mpirmeu]') !== !!meuTokenNaCena()) desenhaBarraDaMesa();
  const provisoria = MAPA.vistaProvisoria;
  if (!provisoria || !meuTokenNaCena()) return;
  MAPA.vistaProvisoria = null;
  if (mesmaVista(provisoria)) enquadraNoComeco();
}
/* O painel de combate chega depois do mapa e, no celular, cobriria o personagem: na primeira vez que ele aparece, a vista se ajusta */
function ajustaVistaDeEntrada() {
  const vista = MAPA.vistaDeEntrada;
  const painel = $('#mpIni');
  if (!vista || !painel || !painel.offsetWidth || painel.classList.contains('min')) return;
  MAPA.vistaDeEntrada = null;
  if (mesmaVista(vista)) mapaFoca(meuTokenNaCena());
}
/* botão 🧍 e tecla Home: leva a vista ao próprio token, sem afastar quem já está mais perto */
function vaiAoMeuToken() {
  const token = meuTokenNaCena();
  if (!token || !$('#mapa')) return;
  mostraNoMapa(token, Math.max(MAPA.vw.z, zoomDoPersonagem()));
}
document.addEventListener('keydown', evento => {
  const digitando = evento.target && evento.target.closest && evento.target.closest('input,textarea,select,[contenteditable]');
  if (evento.key !== 'Home' || digitando || !SESSAO || view !== 'sessao' || abaDaSessao !== 'mapa' || $('#modalroot').innerHTML) return;
  if (!meuTokenNaCena()) return;
  evento.preventDefault();
  vaiAoMeuToken();
});
