/* ================= TOQUE NO TOKEN E VISTA DO JOGADOR =================
   Um toque abre o cartão do token; dois toques só marcam (ou desmarcam) o alvo. O mapa abre no personagem de quem joga. */

/* tempo que o cartão espera por um segundo toque, quando o token não é de quem tocou */
const ESPERA_DO_SEGUNDO_TOQUE = 260;
let esperaDoCartao = 0;

/* O cartão de um token alheio quase não tem o que fazer: ele espera um instante, para não piscar quando o toque era duplo.
   O do próprio token (e todos, para o mestre) abre na hora. */
function escolheToken(id) {
  clearTimeout(esperaDoCartao);
  if (miraEscolhe(id)) return;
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
  MAPA.entrada = { vista: { ...MAPA.vw }, x: token.x, y: token.y };
}
/* Trocou a cena e o mestre ainda está dizendo onde o grupo chega: a vista de quem não mexeu em nada vai junto com o seu token */
function acompanhaChegada() {
  const entrada = MAPA.entrada;
  const token = entrada && meuTokenNaCena();
  if (!token || MAPA.drag) return;
  if (!mesmaVista(entrada.vista)) {
    MAPA.entrada = null;
    return;
  }
  if (token.x === entrada.x && token.y === entrada.y) return;
  mapaFoca(token);
  MAPA.entrada = { vista: { ...MAPA.vw }, x: token.x, y: token.y };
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
  if (!mesmaVista(vista)) return;
  mapaFoca(meuTokenNaCena());
  if (MAPA.entrada) MAPA.entrada.vista = { ...MAPA.vw };
}
/* Quem centraliza a vista (mapaFoca, enquadraMapa) já usou o tamanho de agora: sem anotar, a correção abaixo somaria o giro outra vez */
function anotaTamanhoDaVista() {
  const mapa = $('#mapa');
  if (mapa && mapa.offsetWidth) MAPA.tamanhoDaVista = { w: mapa.offsetWidth, h: mapa.offsetHeight };
}
/* Girar o celular, abrir a ficha ao lado ou mudar o tamanho da janela: o que estava no centro continua no centro. Quem via o mapa inteiro
   segue vendo inteiro, e o personagem de quem joga não sai da vista */
function vistaAcompanhaTamanho() {
  const mapa = $('#mapa');
  if (!mapa || !mapa.offsetWidth) return;
  const antes = MAPA.tamanhoDaVista;
  anotaTamanhoDaVista();
  const agora = MAPA.tamanhoDaVista;
  if (!MAPA.vw.ok) {
    enquadraNoComeco();
    return;
  }
  if (TV || MAPA.drag || !antes || (antes.w === agora.w && antes.h === agora.h)) return;
  const vista = MAPA.vw;
  const naTela = (token, tamanho, v) => {
    const x = v.x + token.x * v.z;
    const y = v.y + token.y * v.z;
    return x >= 0 && y >= 0 && x <= tamanho.w && y <= tamanho.h;
  };
  const token = SESSAO.souMestre ? null : meuTokenNaCena();
  const viaOToken = token && naTela(token, antes, vista);
  const eraDeEntrada = MAPA.entrada && mesmaVista(MAPA.entrada.vista);
  const zoomInteiro = Math.min(antes.w / larguraDoMapa(), antes.h / alturaDoMapa());
  if (Math.abs(vista.z - zoomInteiro) < 0.001 && Math.abs(vista.x - (antes.w - larguraDoMapa() * zoomInteiro) / 2) < 2) enquadraMapa();
  else {
    vista.x += (agora.w - antes.w) / 2;
    vista.y += (agora.h - antes.h) / 2;
    aplicaVista();
  }
  if (viaOToken && !naTela(token, agora, MAPA.vw)) mapaFoca(token);
  if (eraDeEntrada) MAPA.entrada.vista = { ...MAPA.vw };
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

/* ---- painéis que não atrapalham o mapa ---- */
/* Enquanto se arrasta o mapa ou um token, os painéis ficam quase transparentes: dá para ver o que está embaixo deles */
function paineisTransparentes(liga) {
  const mesa = $('#mapaWrap');
  if (mesa) mesa.classList.toggle('mexendo', liga);
}
/* O cartão abre do lado do token que tapa menos (empate: à direita). Tapar as ferramentas ou o zoom pesa mais que tapar um token.
   Devolve o x, ou undefined se não couber de lado nenhum */
const PESO_DOS_CONTROLES = 5;
function ladoLivreDoCartao(token, x, y, folga, cartao, limite, margem) {
  const largura = cartao.offsetWidth;
  const altura = cartao.offsetHeight;
  const palco = $('.mpstage').getBoundingClientRect();
  const topo = Math.max(margem, Math.min(palco.height - altura - margem, y - altura / 2));
  const caixas = seletor => [...document.querySelectorAll(seletor)].filter(el => !token || el.dataset.tok !== token.id).map(el => el.getBoundingClientRect());
  const tokens = caixas('#mapaToks .tok');
  const controles = caixas('.mpstage .mprail,.mpstage .mpdock .grp');
  const tapados = (lista, esquerda) =>
    lista.filter(
      r =>
        r.width &&
        r.right - palco.left > esquerda &&
        r.left - palco.left < esquerda + largura &&
        r.bottom - palco.top > topo &&
        r.top - palco.top < topo + altura
    ).length;
  const custo = esquerda => tapados(tokens, esquerda) + PESO_DOS_CONTROLES * tapados(controles, esquerda);
  const lados = [x + folga, x - folga - largura].filter(esquerda => esquerda >= margem && esquerda + largura <= limite);
  return lados.sort((a, b) => custo(a) - custo(b))[0];
}

/* No celular a barra de ferramentas fica recolhida: a ficha e este botão, que abre a lista com os nomes */
function botaoDasFerramentasHTML() {
  const aberta = !!MAPA.railAb;
  return (
    `<button class="mpt mpferr" data-a="mprail" aria-expanded="${aberta}" aria-label="${aberta ? 'Fechar' : 'Abrir'} as ferramentas do mapa">` +
    `<span class="ic">${aberta ? '✕' : '☰'}</span><span class="nm">${aberta ? 'Fechar' : 'Ferramentas'}</span></button>`
  );
}
/* escolher uma ferramenta recolhe a lista (na captura: antes de o botão agir e redesenhar a barra) */
document.addEventListener(
  'click',
  evento => {
    const ferramenta = MAPA.railAb && evento.target.closest && evento.target.closest('.mprail .mpt:not(.mpferr)');
    if (!ferramenta) return;
    MAPA.railAb = false;
    setTimeout(desenhaBarraDaMesa, 0);
  },
  true
);

/* ---- muito ferido ---- */
/* Metade dos PV ou menos, sem mostrar o número. O mestre sempre vê; os jogadores, se o mestre não desligar nos ajustes do combate */
function estaMuitoFerido(info) {
  if (!info.pv || info.cond.includes('morto')) return false;
  const [atual, maximo] = info.pv;
  return atual > 0 && maximo > 0 && atual * 2 <= maximo;
}
function marcaDeFerido(el, token, info) {
  const mestre = SESSAO.souMestre && !TV; // a TV abre na conta do mestre, mas quem olha são os jogadores
  const mostra = mestre || (!TV && tokenEhMeu(token)) || configDoCombate().fer !== false;
  el.classList.toggle('ferido', mostra && estaMuitoFerido(info));
}

/* Enter no campo de valor do cartão aplica o dano */
document.addEventListener('keydown', evento => {
  if (evento.key !== 'Enter' || !evento.target || evento.target.id !== 'mp-q') return;
  const botao = $('#mapaSel [data-a=mpdano]');
  if (botao) botao.click();
});
