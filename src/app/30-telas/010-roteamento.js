/* ================= ROTEAMENTO ================= */
let view = 'inicio',
  idDaFichaAberta = null,
  abaDaFicha = 'geral';
try {
  idDaFichaAberta = sessionStorage.getItem('forja.cur');
} catch (e) {}
function vaiPara(v) {
  if (location.hash !== '#' + v) location.hash = v;
  else abreRota();
}
const TELAS_DO_SITE = ['entrada', 'hub', 'inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'];
function desenhaATela() {
  if (view === 'entrada') renderEntrada();
  else if (view === 'hub') renderHub();
  else if (view === 'inicio') desenhaListaDeFichas();
  else if (view === 'nova') desenhaAssistente();
  else if (view === 'oficina') desenhaOficina();
  else if (view === 'tomo') desenhaTomo();
  else if (view === 'sessoes') desenhaListaDeMesas();
  else if (view === 'sessao') desenhaMesa();
  else if (view === 'novidades') desenhaNovidade();
  else if (view === 'conta') desenhaConta();
  else desenhaFicha();
}
/* baixa o conteúdo do sistema e abre a tela de novo */
function baixaCatalogoEVolta(sistema, carrega, avisaQueFalhou) {
  document.body.dataset.carregando = sistema;
  const terminou = () => delete document.body.dataset.carregando;
  carrega().then(
    () => {
      terminou();
      abreRota();
    },
    () => {
      terminou();
      avisaQueFalhou();
    }
  );
}
function abreRota() {
  if (TV) {
    document.body.classList.add('tv');
    return;
  }
  let endereco = location.hash.slice(1) || 'inicio';
  let cr_ = null;
  if (endereco.startsWith('criacao/')) {
    const [, u, i] = endereco.split('/');
    try {
      cr_ = [u, decodeURIComponent(i || '')];
    } catch (e) {}
    history.replaceState(null, '', '#oficina');
    endereco = 'oficina';
  }
  if (endereco.startsWith('ver/')) {
    const [, u, i] = endereco.split('/');
    verFicha(u, i);
    return;
  }
  if (soLeitura) {
    soLeitura = false;
    delete fichas[ID_SO_LEITURA];
    document.body.classList.remove('ro');
  }
  if (endereco.startsWith('mesa/')) {
    verMembro(endereco.split('/')[1]);
    return;
  }
  if (endereco.startsWith('sessao/')) {
    codigoDoConvite = (endereco.split('/')[1] || '').toUpperCase();
    endereco = SESSAO && SESSAO.id === codigoDoConvite ? 'sessao' : 'sessoes';
    if (endereco === 'sessao') codigoDoConvite = '';
  }
  if (endereco.startsWith('tomo/')) endereco = 'tomo';
  const permitida = telaDoVisitante(endereco); // visitante fica na apresentação (015)
  if (permitida !== endereco) {
    history.replaceState(null, '', '#' + permitida);
    endereco = permitida;
  }
  view =
    endereco === 'ficha' && !(idDaFichaAberta && fichas[idDaFichaAberta] && !fichas[idDaFichaAberta].deleted)
      ? 'inicio'
      : TELAS_DO_SITE.includes(endereco)
        ? endereco
        : 'inicio';
  /* a mesa aberta manda no sistema do site: entrar numa mesa de Cyberpunk liga o modo Cyberpunk, e vice-versa */
  if (view === 'sessao' && SESSAO && mundoDaMesa(SESSAO) !== modoDoSite()) {
    PERFIL.sis = mundoDaMesa(SESSAO);
    guardaPerfil();
  }
  /* modo SW5e (ou ficha de SW5e) sem o catálogo: baixa e volta aqui (95-sw5e/030) */
  if (view !== 'entrada' && (faltaSw5e(view === 'ficha' ? fichas[idDaFichaAberta] : null) || faltaSw5e(null))) {
    baixaCatalogoEVolta('sw5e', carregaSw5e, avisaSemSw5e);
    return;
  }
  /* o mesmo para o Cyberpunk (90-cyberpunk/001), menos na ficha, que mostra o próprio "carregando" (cprEsperaCatalogo) */
  if (view !== 'ficha' && view !== 'entrada' && faltaCpr(null)) {
    baixaCatalogoEVolta('cpr', carregaCpr, () => mostraAviso('Não deu para baixar o conteúdo do Cyberpunk. Confira a conexão e tente de novo.'));
    return;
  }
  TELAS_DO_SITE.forEach(v => ($('#v-' + v).hidden = v !== view));
  document.body.dataset.view = view;
  marcaContextoDaForja(view); // visual do hub no hub e nas Novidades/Conta abertas por ele (016)
  if (view !== 'ficha') aplicaTema(null);
  desenhaBotaoDaMesa();
  mesaAplica();
  revisaSegundoPlano();
  desenhaATela();
  if (view !== 'sessao' && FICHA_RAPIDA.ab) fechaFichaRapida(true);
  scrollTo(0, 0);
  if (cr_) abreCriacaoRecebida(...cr_);
}
addEventListener('hashchange', abreRota);
document.addEventListener('paste', evento => {
  const elemento = evento.target && evento.target.closest && evento.target.closest('textarea[data-nx]');
  if (!elemento) return;
  const fs = [...((evento.clipboardData && evento.clipboardData.files) || [])].filter(x => /^image\//.test(x.type));
  if (!fs.length) return;
  evento.preventDefault();
  notaImagemAdiciona(+elemento.dataset.nx, +elemento.dataset.i, fs);
});
