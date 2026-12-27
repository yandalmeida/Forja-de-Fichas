/* ================= GESTOS NO MAPA =================
   Toque, pinça, arrastar o mapa, arrastar um token e as ferramentas de desenhar e medir.
   Veio da antiga 030-invisibilidade-enxerga.js (separado em 26/12). */
function montaMapa() {
  const elemento = $('#mapa');
  if (!elemento || elemento._ok) return;
  elemento._ok = 1;
  elemento.addEventListener('pointerdown', mapaAperta);
  elemento.addEventListener('pointermove', mapaMove);
  elemento.addEventListener('pointerup', mapaSolta);
  elemento.addEventListener('pointercancel', mapaSolta);
  elemento.addEventListener('mousedown', e => {
    if (e.button === 1) e.preventDefault();
  });
  elemento.addEventListener('auxclick', e => {
    if (e.button === 1) e.preventDefault();
  });
  elemento.addEventListener(
    'wheel',
    evento => {
      if ((MAPA.trava && !evento.ctrlKey && !evento.metaKey) || evento.target.closest('.mpov')) return;
      evento.preventDefault();
      const r = elemento.getBoundingClientRect();
      zoomNoPonto(Math.exp(-evento.deltaY * 0.0015), evento.clientX - r.left, evento.clientY - r.top);
    },
    { passive: false }
  );
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      vistaAcompanhaTamanho();
      acomodaFila();
    }).observe(elemento);
  desenhaMapa();
  if (!MAPA.carreg) {
    MAPA.carreg = true;
    MAPA.lastMeta = 0;
    carregaMeta();
    carregaTokens();
  }
}
/* dois dedos: aproximar e afastar o mapa */
function comecaPinca() {
  clearTimeout(MAPA.lp);
  if (MAPA.wd) {
    MAPA.wd = null;
    desenhaMapaMuros();
  }
  if (MAPA.dd) {
    MAPA.dd = null;
    desenhaMapaObjetos();
  }
  if (MAPA.ad) {
    MAPA.ad = null;
    desenhaMapaObjetos();
  }
  if (MAPA.fd) {
    MAPA.fd = null;
    desenhaMapaNevoa();
  }
  if (MAPA.drag) mapaArrastaFim(true);
  if (MAPA.sb || MAPA.gd) {
    if (MAPA.gd && MAPA.gd.moved) selecaoSoltar(MAPA.gd, true);
    MAPA.sb = MAPA.gd = null;
    desenhaSelecao();
  }
  MAPA.pan = null;
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg = null;
    desenhaMapaRegua();
  }
  const [a, b] = [...MAPA.ptr.values()];
  MAPA.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
}
/* a ferramenta aberta (área, seleção, gatilho, passagem, muro, nota, desenho, névoa) usa o toque; true = usou */
function ferramentaAperta(evento) {
  if (MAPA.tele && MAPA.ptr.size === 1) {
    teleporteNoToque(pontoNoMapa(evento.clientX, evento.clientY)); // magia de teleporte (155-teleporte)
    return true;
  }
  if (MAPA.aoe && MAPA.ptr.size === 1) {
    if (MAPA.aoe.f === 'linha' && !MAPA.aoe.tok) MAPA.aoe.fix = false;
    posicionaArea(pontoNoMapa(evento.clientX, evento.clientY));
    MAPA.aoe.arr = true;
    return true;
  }
  if (MAPA.ptr.size === 1 && (MAPA.selTool || evento.shiftKey) && !MAPA.murAb && !MAPA.fogAb && !MAPA.areaAb && !MAPA.desAb && !MAPA.regua) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY),
      tk = evento.target.closest('.tok'),
      chave = tk ? 'tk:' + tk.dataset.tok : selecaoObjEm(ponto);
    if (evento.shiftKey && chave) {
      selecaoTog(chave);
      MAPA.ptr.delete(evento.pointerId);
      return true;
    }
    if (MAPA.selTool && selecaoAperta(ponto, chave, evento.shiftKey)) return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.gatAb && SESSAO.souMestre && !evento.target.closest('.tok')) {
    MAPA.ptr.delete(evento.pointerId);
    gatilhoAperta(pontoNoMapa(evento.clientX, evento.clientY));
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.tpAb && SESSAO.souMestre && !evento.target.closest('.tok')) {
    MAPA.ptr.delete(evento.pointerId);
    passagemAperta(pontoNoMapa(evento.clientX, evento.clientY));
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.murAb && SESSAO.souMestre) {
    muroAperta(pontoNoMapa(evento.clientX, evento.clientY));
    desenhaMapaMuros();
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.notaAb && !evento.target.closest('.nota')) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.ptr.delete(evento.pointerId);
    notaNova(w);
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.desAb) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.desF === 'bor') {
      MAPA.dd = { bor: true };
      desApagaEm(ponto);
    } else MAPA.dd = { k: MAPA.desF || 'livre', pts: [[Math.round(ponto.x), Math.round(ponto.y)]], b: ponto };
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.areaAb && !MAPA.regua && !MAPA.fogAb) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.ad = { a: w, b: w };
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.ptr.size === 1 && MAPA.fogAb && SESSAO.souMestre && !MAPA.regua) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.fd = { a: w, b: w, pin: MAPA.fogFer.f === 'pin' };
    if (MAPA.fd.pin) mapaNevoaPinta(w);
    desenhaMapaNevoa();
    return true;
  }
  return false;
}
function comecaAArrastarOMapa(e) {
  e.preventDefault();
  const elemento = $('#mapa');
  try {
    elemento.setPointerCapture(e.pointerId);
  } catch (_) {}
  MAPA.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  MAPA.tap = null;
  MAPA.pan = { x: MAPA.vw.x, y: MAPA.vw.y, cx: e.clientX, cy: e.clientY, forca: true };
  elemento.classList.add('panforca');
}
function mapaAperta(evento) {
  if (evento.target.closest('.mpov')) return;
  const forca = evento.button === 1 || (evento.button === 0 && (evento.ctrlKey || evento.metaKey || MAPA.espaco));
  if (forca) {
    comecaAArrastarOMapa(evento);
    return;
  }
  if (evento.button > 0 || evento.target.closest('.porta') || (evento.target.closest('.nota') && !MAPA.desAb)) return;
  const mp = $('#mapa');
  try {
    mp.setPointerCapture(evento.pointerId);
  } catch (_) {}
  MAPA.ptr.set(evento.pointerId, { x: evento.clientX, y: evento.clientY, x0: evento.clientX, y0: evento.clientY });
  if (MAPA.ptr.size === 2 && MAPA.trava) {
    MAPA.pan = null;
    if (MAPA.fd) {
      MAPA.fd = null;
      desenhaMapaNevoa();
    }
    return;
  }
  if (ferramentaAperta(evento)) return;
  if (MAPA.ptr.size === 2) {
    comecaPinca();
    return;
  }
  let elemento = evento.target.closest('.tok'),
    t = elemento && MAPA.toks.get(elemento.dataset.tok);
  if (MAPA.feyStep && MAPA.ptr.size === 1) {
    const token = MAPA.toks.get(MAPA.feyStep);
    if (!token || (t && t.id === token.id)) {
      MAPA.feyStep = null;
      if (token) avisaNaMesa('Passo Feérico cancelado.');
      return;
    }
    passoDoCorcelFeerico(token, pontoNoMapa(evento.clientX, evento.clientY));
    return;
  }
  const tocado = t;
  {
    const montaria = t && !MAPA.regua && montariaDe(t);
    if (montaria && podeMexerNoToken(montaria) && !(montaria.dados && montaria.dados.trava)) {
      t = montaria;
      elemento = document.querySelector(`#mapaToks [data-tok="${CSS.escape(montaria.id)}"]`) || elemento;
    }
  } /* arrastar o cavaleiro montado leva a montaria (e ele junto) */
  if (MAPA.regua) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.rg && MAPA.rg.fim && Math.hypot(ponto.x - MAPA.rg.b.x, ponto.y - MAPA.rg.b.y) < tamanhoDaCelula() * 0.75) {
      MAPA.rg.pts.push(MAPA.rg.b);
      MAPA.rg.fim = false;
    } else MAPA.rg = { pts: [ponto], b: ponto };
    desenhaMapaRegua();
    return;
  }
  if (t && MAPA.msel.has('tk:' + t.id)) {
    const juntos = selecaoEncaixe();
    if (juntos.T.length > 1 && juntos.T.some(x => x.id === t.id)) {
      MAPA.gd = { w0: pontoNoMapa(evento.clientX, evento.clientY), moved: false, it: juntos, abre: tocado.id };
      return;
    }
  } /* um dos escolhidos leva todos, mesmo com a ferramenta desligada */
  if (t && podeMexerNoToken(t) && !(t.dados && t.dados.trava)) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.drag = { id: t.id, dx: t.x - w.x, dy: t.y - w.y, x0: t.x, y0: t.y, sx: t.x, sy: t.y, P: [[t.x, t.y]], moved: false, last: 0, o: tocado.id };
    elemento.classList.add('arr');
    comecaCoracaoDoArrasto(t.id);
    return;
  }
  MAPA.tap = t ? t.id : '';
  MAPA.pan = { x: MAPA.vw.x, y: MAPA.vw.y, cx: evento.clientX, cy: evento.clientY };
  clearTimeout(MAPA.lp);
  if (!t) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    MAPA.lp = setTimeout(() => {
      if (MAPA.pan && MAPA.tap !== null && MAPA.ptr.size === 1) {
        MAPA.pan = null;
        MAPA.tap = null;
        mapaPing(ponto);
      }
    }, 600);
  }
}
function arrastaToken(evento, longe) {
  const token = MAPA.toks.get(MAPA.drag.id);
  if (!token) return;
  if (MAPA.drag.bloq) return;
  if (longe && !MAPA.drag.moved) {
    if (!podeAndar(token)) {
      MAPA.drag.bloq = true;
      return;
    }
    const alcance = alcanceDoMovimento(token);
    if (alcance < 1) {
      MAPA.drag.bloq = true;
      const V = deslocamentoDe(token);
      avisaNaMesa(
        V.v
          ? '👣 Movimento esgotado neste turno.' +
              (temAcaoSobrando(economiaDe(token)) ? ' Use 🏃 Disparada para andar mais.' : '') +
              (SESSAO.souMestre ? ' Para mover livre, desligue 🔒 Limites no painel.' : '')
          : '👣 ' + infoDoToken(token).nome + ' está ' + V.mot + ' e não pode se mover.'
      );
      return;
    }
    MAPA.drag.r = alcance;
    MAPA.difT = zonas().some(o => o.dados.z.dif);
    caixaDeMovimento(MAPA.drag, token);
  }
  if (longe) MAPA.drag.moved = true;
  if (!MAPA.drag.moved) return;
  const w = pontoNoMapa(evento.clientX, evento.clientY);
  token.x = w.x + MAPA.drag.dx;
  token.y = w.y + MAPA.drag.dy;
  {
    const arrasto = MAPA.drag;
    caminhoDeVolta(arrasto, token);
    if (!arrasto.q || Math.hypot(evento.clientX - arrasto.q[0], evento.clientY - arrasto.q[1]) > 6) {
      arrasto.q = [evento.clientX, evento.clientY];
      clearTimeout(arrasto.pt);
      arrasto.pt = setTimeout(arrastaPonto, 450);
    }
    if (arrasto.r !== undefined && isFinite(arrasto.r)) {
      token.x = Math.max(arrasto.sx - arrasto.r, Math.min(arrasto.sx + arrasto.r, token.x));
      token.y = Math.max(arrasto.sy - arrasto.r, Math.min(arrasto.sy + arrasto.r, token.y));
      if (MAPA.difT) {
        const P = trechoDificil(token, { x0: arrasto.sx, y0: arrasto.sy, r: arrasto.r }, token.x, token.y);
        token.x = P[0];
        token.y = P[1];
      }
    }
    if (muroSegura(token)) {
      const P = paredeCorta(token, arrasto.sx, arrasto.sy, token.x, token.y);
      token.x = P[0];
      token.y = P[1];
    }
    desenhaMapaRegua();
  }
  posicionaToken(token);
  if (zonas().some(o => o.dados.z.em && o.dados.z.src === token.id)) desenhaMapaObjetos();
  const n = Date.now();
  if (n - MAPA.drag.last > 60) {
    MAPA.drag.last = n;
    mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  }
}
/* muro, desenho, área e névoa acompanham o dedo; true = usou */
function ferramentaMove(evento) {
  if (MAPA.wd) {
    MAPA.wd.b = encaixaPonto(pontoNoMapa(evento.clientX, evento.clientY));
    desenhaMapaMuros();
    return true;
  }
  if (MAPA.dd) {
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.dd.bor) desApagaEm(ponto);
    else if (MAPA.dd.k === 'livre') {
      const L = MAPA.dd.pts[MAPA.dd.pts.length - 1];
      if (Math.hypot(ponto.x - L[0], ponto.y - L[1]) > 4 / (MAPA.vw.z || 1) && MAPA.dd.pts.length < 1500)
        MAPA.dd.pts.push([Math.round(ponto.x), Math.round(ponto.y)]);
    } else MAPA.dd.b = ponto;
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.ad) {
    MAPA.ad.b = pontoNoMapa(evento.clientX, evento.clientY);
    desenhaMapaObjetos();
    return true;
  }
  if (MAPA.fd) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    if (MAPA.fd.pin) mapaNevoaPinta(w, MAPA.fd.b);
    MAPA.fd.b = w;
    desenhaMapaNevoa();
    return true;
  }
  return false;
}
function mapaMove(evento) {
  const ponteiro = MAPA.ptr.get(evento.pointerId);
  if (!ponteiro) return;
  ponteiro.x = evento.clientX;
  ponteiro.y = evento.clientY;
  if (MAPA.aoe && MAPA.aoe.arr) {
    posicionaArea(pontoNoMapa(evento.clientX, evento.clientY));
    return;
  }
  if (MAPA.sb) {
    selecaoEstica(pontoNoMapa(evento.clientX, evento.clientY));
    return;
  }
  if (MAPA.gd) {
    const w = pontoNoMapa(evento.clientX, evento.clientY);
    if (Math.hypot(evento.clientX - ponteiro.x0, evento.clientY - ponteiro.y0) > 5) MAPA.gd.moved = true;
    if (MAPA.gd.moved) selecaoArrasta(w.x - MAPA.gd.w0.x, w.y - MAPA.gd.w0.y);
    return;
  }
  const longe = Math.hypot(evento.clientX - ponteiro.x0, evento.clientY - ponteiro.y0) > 5;
  if (longe) {
    clearTimeout(MAPA.lp);
    if (MAPA.pan || MAPA.drag || MAPA.pinch) paineisTransparentes(true);
  }
  if (ferramentaMove(evento)) return;
  if (MAPA.pinch && MAPA.ptr.size === 2 && !MAPA.trava) {
    const [a, b] = [...MAPA.ptr.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y),
      r = $('#mapa').getBoundingClientRect();
    if (MAPA.pinch.d > 0) zoomNoPonto(d / MAPA.pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    MAPA.pinch.d = d;
    return;
  }
  if (MAPA.drag) {
    arrastaToken(evento, longe);
    return;
  }
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg.b = pontoNoMapa(evento.clientX, evento.clientY);
    desenhaMapaRegua();
    const n = Date.now();
    if (!MAPA.rg.t || n - MAPA.rg.t > 80) {
      MAPA.rg.t = n;
      mandaParaMesa('rg', { u: usuarioLogado.id, n: meuApelido(), pts: MAPA.rg.pts, b: MAPA.rg.b });
    }
    return;
  }
  if (MAPA.pan) {
    if (longe) MAPA.tap = null;
    if (MAPA.trava && !MAPA.pan.forca) return;
    MAPA.vw.x = MAPA.pan.x + evento.clientX - MAPA.pan.cx;
    MAPA.vw.y = MAPA.pan.y + evento.clientY - MAPA.pan.cy;
    MAPA.vw.ok = true;
    aplicaVista();
  }
}
/* o que estava acontecendo quando o dedo ou o mouse soltou, na ordem em que vale: [nome em MAPA, o que fazer].
   O gesto sai de MAPA antes; "cancelado" é quando o navegador interrompe o toque */
const FIM_DOS_GESTOS = [
  [
    'sb',
    (selecao, cancelado) => {
      if (!cancelado) selecaoFecha(selecao);
      desenhaSelecao();
    }
  ],
  [
    'gd',
    (grupo, cancelado) => {
      if (grupo.moved) selecaoSoltar(grupo, cancelado);
      else if (grupo.tira && !cancelado) selecaoTog(grupo.tira);
      else if (grupo.abre && !cancelado) escolheToken(grupo.abre);
    }
  ],
  [
    'fd',
    (nevoa, cancelado) => {
      if (!cancelado) {
        if (!nevoa.pin) mapaNevoaRetangulo(nevoa.a, nevoa.b);
        mapaNevoaSalva();
      }
      desenhaMapaNevoa();
      desenhaMapaTokens();
    }
  ]
];
const FIM_DOS_DESENHOS = [
  [
    'dd',
    (desenho, cancelado) => {
      if (!cancelado && !desenho.bor) desCria(desenho);
      desenhaMapaObjetos();
    }
  ],
  [
    'ad',
    (area, cancelado) => {
      const tamanho = Math.hypot(area.b.x - area.a.x, area.b.y - area.a.y);
      if (!cancelado && tamanho > tamanhoDaCelula() * 0.4) mapaAreaCria(area);
      desenhaMapaObjetos();
    }
  ]
];
/* termina o primeiro gesto da lista que estiver em curso */
function terminaGesto(gestos, cancelado) {
  const achado = gestos.find(([nome]) => MAPA[nome]);
  if (!achado) return false;
  const [nome, termina] = achado;
  const gesto = MAPA[nome];
  MAPA[nome] = null;
  termina(gesto, cancelado);
  return true;
}
/* soltou depois de um toque sem arrastar: escolhe o token (ou a área) tocado */
function terminaToqueNoMapa(e, ponteiro) {
  MAPA.pan = null;
  if (MAPA.tap !== null && ponteiro && Math.hypot(e.clientX - ponteiro.x0, e.clientY - ponteiro.y0) <= 5) {
    if (chegadaNoToque(pontoNoMapa(e.clientX, e.clientY))) {
      MAPA.tap = null;
      return;
    }
    if (MAPA.tap && alvoDuplo(MAPA.tap)) {
      MAPA.tap = null;
      return;
    }
    if (MAPA.tap) escolheToken(MAPA.tap);
    else {
      clearTimeout(esperaDoCartao);
      MAPA.sel = null;
      MAPA.selO = mapaAreaEm(pontoNoMapa(e.clientX, e.clientY));
      MAPA.selH = '';
      desenhaMapaTokens();
    }
  }
  MAPA.tap = null;
}
function mapaSolta(evento) {
  const cancelado = evento.type === 'pointercancel';
  const ponteiro = MAPA.ptr.get(evento.pointerId);
  MAPA.ptr.delete(evento.pointerId);
  if (!MAPA.ptr.size) paineisTransparentes(false);
  if (MAPA.pan && MAPA.pan.forca) {
    MAPA.pan = null;
    MAPA.tap = null;
    const mapa = $('#mapa');
    if (mapa) mapa.classList.remove('panforca');
    return;
  }
  if (MAPA.ptr.size < 2) MAPA.pinch = null;
  if (MAPA.aoe && MAPA.aoe.arr) {
    MAPA.aoe.arr = false;
    return;
  }
  if (terminaGesto(FIM_DOS_GESTOS, cancelado)) return;
  if (MAPA.drag) {
    mapaArrastaFim(cancelado);
    return;
  }
  clearTimeout(MAPA.lp);
  if (MAPA.wd) {
    if (cancelado) {
      MAPA.wd = null;
      desenhaMapaMuros();
    } else muroSolta();
    return;
  }
  if (terminaGesto(FIM_DOS_DESENHOS, cancelado)) return;
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg.fim = true;
    desenhaMapaRegua();
    mandaParaMesa('rg', { u: usuarioLogado.id, n: meuApelido(), pts: MAPA.rg.pts, b: MAPA.rg.b });
    return;
  }
  if (MAPA.pan) terminaToqueNoMapa(evento, ponteiro);
}
function alvoDuplo(id) {
  const now = Date.now(),
    L = MAPA.lastTap;
  if (L && L.id === id && now - L.ts < 400) {
    MAPA.lastTap = null;
    const t = MAPA.toks.get(id);
    if (!t) return true;
    const s = new Set(MAPA.alvos),
      on = !s.has(id);
    on ? s.add(id) : s.delete(id);
    voltaSelecaoDeAntes(id, L);
    marcaAlvos([...s]);
    try {
      numeroFlutuante(id, on ? '🎯 Alvo' : '✕ Alvo', on ? '#f59e0b' : '#9ca3af');
    } catch (e) {}
    return true;
  }
  MAPA.lastTap = { id, ts: now, sel: MAPA.sel, selO: MAPA.selO };
  return false;
}
/* quem segura um token manda um sinal por segundo, mesmo parado. Sem ele, os outros acham que o aviso envelheceu,
   conferem no banco (que só recebe a posição ao soltar) e voltam o token para o lugar antigo */
let coracaoDoArrasto = 0;
function comecaCoracaoDoArrasto(id) {
  clearInterval(coracaoDoArrasto);
  coracaoDoArrasto = setInterval(() => {
    const t = MAPA.toks.get(id);
    if (t && MAPA.drag && MAPA.drag.id === id) mandaParaMesa('mv', { id, x: t.x, y: t.y, s: 1 });
  }, 1000);
}
function paraCoracaoDoArrasto() {
  clearInterval(coracaoDoArrasto);
  coracaoDoArrasto = 0;
}
async function mapaArrastaFim(cancel) {
  const arrasto = MAPA.drag;
  paraCoracaoDoArrasto();
  MAPA.drag = null;
  caixaDeMovimento(null);
  if (!arrasto) return;
  MAPA.entrada = null; // moveu um token: a vista não acompanha mais a chegada na cena
  clearTimeout(arrasto.pt);
  arrasto.P = arrasto.P || [[arrasto.x0, arrasto.y0]];
  arrasto.sx ??= arrasto.x0;
  arrasto.sy ??= arrasto.y0;
  if (arrasto.moved) desenhaMapaRegua();
  const token = MAPA.toks.get(arrasto.id);
  document.querySelectorAll('.tok.arr').forEach(x => x.classList.remove('arr'));
  if (!token) return;
  if (!arrasto.moved) {
    const q = arrasto.o || token.id;
    if (alvoDuplo(q)) return;
    escolheToken(MAPA.sel === q ? null : q);
    return;
  }
  {
    const montaria = montariaDe(token);
    if (montaria) {
      token.x = montaria.x;
      token.y = montaria.y;
      posicionaToken(token);
      mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
      if (!cancel) {
        avisaNaMesa('♞ ' + infoDoToken(token).nome + ' está montado: mova a montaria (' + nomeVisto(montaria) + ') ou desmonte.');
        MAPA.sel = montaria.id;
        desenhaMapaTokens();
      }
      return;
    }
  }
  if (cancel) {
    token.x = arrasto.x0;
    token.y = arrasto.y0;
    posicionaToken(token);
    mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
    return;
  }
  token.x = Math.max(0, Math.min(larguraDoMapa(), token.x));
  token.y = Math.max(0, Math.min(alturaDoMapa(), token.y));
  encaixaNaGrade(token);
  if (muroSegura(token)) {
    const q = paredeCorta(token, arrasto.sx, arrasto.sy, token.x, token.y);
    token.x = q[0];
    token.y = q[1];
  }
  const tg = passagemDestino(token),
    S_ = movimentoSegundos(token, arrasto.x0, arrasto.y0, arrasto.P);
  if (!movimentoConta(token, arrasto.x0, arrasto.y0, arrasto.P)) return;
  zonaAnda(token, S_);
  if (tg) {
    token.x = tg.x;
    token.y = tg.y;
    encaixaNaGrade(token);
    if ((tg.and || '') !== andarDe(token)) salvaDadosDoToken(token, { and: tg.and || undefined });
  }
  posicionaToken(token);
  mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  if (tg) {
    numeroFlutuante(token.id, '🌀 ' + (tg.n || 'Teleporte'), '#a855f7');
    mandaParaMesa('fx', { tok: token.id, txt: '🌀 ' + (tg.n || 'Teleporte'), cor: '#a855f7' });
    if (MAPA.sel === token.id) desenhaPainelDoToken();
  }
  const r = await gravaColunasDoToken(token.id, { x: token.x, y: token.y, atualizado: new Date().toISOString() });
  if (r && r.error) {
    avisaNaMesa('Não foi possível mover o token: ' + r.error.message);
    carregaTokens();
  }
}
