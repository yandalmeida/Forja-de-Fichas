/* ================= CAMINHO DO TOKEN ENQUANTO SE ARRASTA =================
   A linha sai do ponto de partida e mostra a distância, contada como o movimento de verdade (terreno difícil, rastejar, arrastar alguém).
   Parar um instante, ou apertar Q, prende uma curva. Voltar sobre a curva, ou Backspace, tira a última; voltar ao começo tira todas; Esc
   cancela o movimento. MAPA.drag: P = pontos presos, sx/sy = o último deles, r = quanto ainda dá para andar, gasto = metros até ali. */
const CURVAS_ATE_APRENDER = 3;
function curvasFeitas() {
  try {
    return +localStorage.curvasFeitas || 0;
  } catch (e) {
    return 0;
  }
}
function contaCurvaFeita() {
  try {
    localStorage.curvasFeitas = Math.min(99, curvasFeitas() + 1);
  } catch (e) {}
}
const metrosDosTrechos = (token, pontos) => pontos.slice(1).reduce((soma, p, i) => soma + movimentoDistancia(token, ...pontos[i], ...p), 0);

/* depois de prender ou soltar uma curva: refaz o ponto de saída, o gasto e a caixa do que ainda dá para andar */
function mudouCaminho(arrasto, token) {
  [arrasto.sx, arrasto.sy] = arrasto.P[arrasto.P.length - 1];
  arrasto.gasto = metrosDosTrechos(token, arrasto.P);
  arrasto.afastou = false;
  if (arrasto.r !== undefined && isFinite(arrasto.r)) {
    arrasto.r = alcanceDoMovimento(token, arrasto.gasto);
    caixaDeMovimento({ r: arrasto.r, x0: arrasto.sx, y0: arrasto.sy }, token);
  }
  desenhaMapaRegua();
}
function arrastaPonto() {
  const arrasto = MAPA.drag;
  const token = arrasto && MAPA.toks.get(arrasto.id);
  if (!token || !arrasto.moved) return;
  const ponto = { x: token.x, y: token.y, tam: token.tam };
  encaixaNaGrade(ponto);
  const [x0, y0] = arrasto.P[arrasto.P.length - 1];
  if (Math.hypot(ponto.x - x0, ponto.y - y0) < tamanhoDaCelula() * 0.5) return;
  if (muroSegura(token) && cruzaMuro(x0, y0, ponto.x, ponto.y)) return;
  arrasto.P.push([ponto.x, ponto.y]);
  mudouCaminho(arrasto, token);
  contaCurvaFeita();
  if (navigator.vibrate)
    try {
      navigator.vibrate(20);
    } catch (e) {}
}
function tiraUltimaCurva() {
  const arrasto = MAPA.drag;
  const token = arrasto && MAPA.toks.get(arrasto.id);
  if (!token || arrasto.P.length < 2) return;
  arrasto.P.pop();
  mudouCaminho(arrasto, token);
}
/* o dedo voltou ao começo (tira todas as curvas) ou passou de volta sobre a última (tira só ela) */
function caminhoDeVolta(arrasto, token) {
  if (arrasto.P.length < 2) return;
  const longeDe = (x, y) => Math.hypot(token.x - x, token.y - y) / tamanhoDaCelula();
  if (longeDe(arrasto.x0, arrasto.y0) < 0.35) {
    arrasto.P = [[arrasto.x0, arrasto.y0]];
    mudouCaminho(arrasto, token);
    return;
  }
  const daCurva = longeDe(arrasto.sx, arrasto.sy);
  if (daCurva > 1) arrasto.afastou = true;
  else if (arrasto.afastou && daCurva < 0.35) tiraUltimaCurva();
}

/* ---- a linha ---- */
/* o que desenhaMapaRegua (030) desenha do arraste; null = nada a mostrar */
function linhaDoArraste() {
  const arrasto = MAPA.drag;
  const token = arrasto && arrasto.moved && !arrasto.bloq && MAPA.toks.get(arrasto.id);
  if (!token) return null;
  const fim = { x: token.x, y: token.y, tam: token.tam };
  encaixaNaGrade(fim);
  const metros = metrosDosTrechos(token, [...arrasto.P, [fim.x, fim.y]]);
  if (arrasto.P.length < 2 && metros < 0.05) return null;
  const limitado = arrasto.r !== undefined && isFinite(arrasto.r);
  const restam = limitado ? limiteDeMovimento(token) - (+economiaDe(token).mv || 0) - metros : 0;
  return {
    pts: arrasto.P.map(([x, y]) => ({ x, y })),
    b: { x: token.x, y: token.y },
    cor: '#f5c542',
    folga: (tamanhoDaCelula() * token.tam) / 2,
    rotulo: textoEmMetros(metros) + (limitado ? ` · restam ${textoEmMetros(Math.max(0, restam))}` : ''),
    dica: curvasFeitas() >= CURVAS_ATE_APRENDER ? '' : arrasto.P.length > 1 ? 'volte sobre a curva para tirar' : 'pare um instante para fazer uma curva'
  };
}

/* ao lado do token, para o dedo não tapar; perto da borda direita, do outro lado */
function rotuloDoArrasteSVG({ b, folga, rotulo, dica }, zoom) {
  const doOutroLado = larguraDoMapa() - b.x < 240 / zoom;
  const x = b.x + (folga + 8 / zoom) * (doOutroLado ? -1 : 1);
  const linha = (texto, y, corpo, peso) =>
    `<text x="${x}" y="${y}" font-size="${corpo / zoom}" font-weight="${peso}" fill="#fff" stroke="#000" stroke-width="${3.5 / zoom}"` +
    ` paint-order="stroke" font-family="system-ui,sans-serif" text-anchor="${doOutroLado ? 'end' : 'start'}">${texto}</text>`;
  return linha(rotulo, b.y, 15, 800) + (dica ? linha(dica, b.y + 17 / zoom, 12, 600) : '');
}

/* ---- teclado, só durante o arraste (na captura: Backspace e Esc têm outro uso fora dele) ---- */
document.addEventListener(
  'keydown',
  evento => {
    if (!MAPA.drag || !MAPA.drag.moved) return;
    const faz = { q: arrastaPonto, backspace: tiraUltimaCurva, escape: () => mapaArrastaFim(true) }[String(evento.key).toLowerCase()];
    if (!faz || evento.ctrlKey || evento.metaKey) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    faz();
  },
  true
);
