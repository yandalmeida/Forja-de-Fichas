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
function abreRota() {
  if (TV) {
    document.body.classList.add('tv');
    return;
  }
  let h = location.hash.slice(1) || 'inicio';
  let cr_ = null;
  if (h.startsWith('criacao/')) {
    const [, u, i] = h.split('/');
    try {
      cr_ = [u, decodeURIComponent(i || '')];
    } catch (e) {}
    history.replaceState(null, '', '#oficina');
    h = 'oficina';
  }
  if (h.startsWith('ver/')) {
    const [, u, i] = h.split('/');
    verFicha(u, i);
    return;
  }
  if (soLeitura) {
    soLeitura = false;
    delete fichas[ID_SO_LEITURA];
    document.body.classList.remove('ro');
  }
  if (h.startsWith('mesa/')) {
    verMembro(h.split('/')[1]);
    return;
  }
  if (h.startsWith('sessao/')) {
    codigoDoConvite = (h.split('/')[1] || '').toUpperCase();
    h = SESSAO && SESSAO.id === codigoDoConvite ? 'sessao' : 'sessoes';
    if (h === 'sessao') codigoDoConvite = '';
  }
  if (h.startsWith('tomo/')) h = 'tomo';
  {
    const permitida = telaDoVisitante(h); // visitante fica na apresentação (015)
    if (permitida !== h) {
      history.replaceState(null, '', '#' + permitida);
      h = permitida;
    }
  }
  view =
    h === 'ficha' && !(idDaFichaAberta && fichas[idDaFichaAberta] && !fichas[idDaFichaAberta].deleted)
      ? 'inicio'
      : ['entrada', 'hub', 'inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'].includes(h)
        ? h
        : 'inicio';
  /* a mesa aberta manda no sistema do site: entrar numa mesa de Cyberpunk liga o modo Cyberpunk, e vice-versa */
  if (view === 'sessao' && SESSAO && mundoDaMesa(SESSAO) !== modoDoSite()) {
    PERFIL.sis = mundoDaMesa(SESSAO);
    guardaPerfil();
  }
  /* modo SW5e (ou ficha de SW5e) sem o catálogo: baixa e volta aqui (95-sw5e/030) */
  if (view !== 'entrada' && (faltaSw5e(view === 'ficha' ? fichas[idDaFichaAberta] : null) || faltaSw5e(null))) {
    document.body.dataset.carregando = 'sw5e';
    carregaSw5e().then(
      () => {
        delete document.body.dataset.carregando;
        abreRota();
      },
      () => {
        delete document.body.dataset.carregando;
        avisaSemSw5e();
      }
    );
    return;
  }
  /* o mesmo para o Cyberpunk (90-cyberpunk/001), menos na ficha, que mostra o próprio "carregando" (cprEsperaCatalogo) */
  if (view !== 'ficha' && view !== 'entrada' && faltaCpr(null)) {
    document.body.dataset.carregando = 'cpr';
    carregaCpr().then(
      () => {
        delete document.body.dataset.carregando;
        abreRota();
      },
      () => {
        delete document.body.dataset.carregando;
        mostraAviso('Não deu para baixar o conteúdo do Cyberpunk. Confira a conexão e tente de novo.');
      }
    );
    return;
  }
  ['entrada', 'hub', 'inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'].forEach(v => ($('#v-' + v).hidden = v !== view));
  document.body.dataset.view = view;
  marcaContextoDaForja(view); // visual do hub no hub e nas Novidades/Conta abertas por ele (016)
  if (view !== 'ficha') aplicaTema(null);
  desenhaBotaoDaMesa();
  mesaAplica();
  revisaSegundoPlano();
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
