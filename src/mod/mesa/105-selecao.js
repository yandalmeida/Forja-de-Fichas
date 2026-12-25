/* ================= SELEÇÃO MÚLTIPLA: FORMAS E ESCOLHAS PRONTAS =================
   O botão "Seleção" da barra (act.mpseltool) liga a ferramenta na última forma usada e abre o submenu. Ao começar a selecionar, o submenu
   encolhe para uma linha com o caminho de volta.
   MAPA.msel guarda as chaves escolhidas: 'tk:<token>' ou 'ob:<desenho, nota ou área>'. O cartão com o que fazer com elas está em 100. */
const FORMAS_DE_SELECAO = [
  ['ret', 'Retângulo', 'Arraste de um canto ao outro.', '<rect x="4" y="6" width="16" height="12" rx="1"/>'],
  ['circ', 'Círculo', 'Arraste do centro para fora.', '<circle cx="12" cy="12" r="8"/>'],
  ['laco', 'Laço livre', 'Contorne à mão quem você quer.', '<path d="M7 17C1 12 5 4 13 4s10 8 4 11-8 0-10 2 1 4 3 3"/>'],
  [
    'toque',
    'Um por um',
    'Toque em cada um para pôr ou tirar. Arrastar o vazio move o mapa.',
    '<path d="M9 12V5a2 2 0 0 1 4 0v6l5 1.5c1 .4 1.4 1 1.2 2L18 20h-7l-4-5"/>'
  ]
];
const MODOS_DE_SELECAO = [
  ['nova', 'Nova', 'Troca a seleção'],
  ['soma', 'Somar', 'Junta à seleção'],
  ['tira', 'Tirar', 'Tira da seleção']
];
const ALVOS_DA_SELECAO = [
  ['tudo', 'Tudo'],
  ['tokens', 'Tokens'],
  ['desenhos', 'Desenhos']
];
const formaDaSelecao = () => FORMAS_DE_SELECAO.find(f => f[0] === MAPA.selForma) || FORMAS_DE_SELECAO[0];
const modoDaSelecao = () => MAPA.selModo || 'nova';
const pegaTokens = () => MAPA.selPega !== 'desenhos';
const pegaDesenhos = () => MAPA.selPega !== 'tokens';

/* ---- ligar e desligar ---- */
function ligaSelecao() {
  fechaPaineis();
  MAPA.grp = null;
  MAPA.sel = MAPA.selO = null;
  MAPA.selTool = true;
  MAPA.selMenu = true;
  MAPA.selModo = 'nova';
  try {
    MAPA.selForma = localStorage.selForma || 'ret';
  } catch (e) {}
  mudouSelecao();
}
/* guarda = true mantém quem está escolhido (ao trocar de ferramenta); sem isso, a seleção acaba junto */
function desligaSelecao(guarda) {
  MAPA.selTool = MAPA.selMenu = false;
  MAPA.sb = null;
  if (!guarda) MAPA.msel = new Set();
  mudouSelecao();
}
function mudouSelecao() {
  const mapa = $('#mapa');
  if (mapa) {
    mapa.classList.toggle('seltool', !!MAPA.selTool && formaDaSelecao()[0] !== 'toque');
    mapa.classList.toggle('seltoque', !!MAPA.selTool && formaDaSelecao()[0] === 'toque');
  }
  desenhaPainelDoToken();
  desenhaSelecao();
  desenhaBarraDaMesa();
}
/* em tela pequena o submenu cobriria o mapa: depois de escolher, fica só a linha */
function recolheMenuDaSelecao(sempre) {
  const palco = $('.mpstage');
  if (sempre || gavetaDaMesa() || (palco && palco.offsetHeight < 620)) MAPA.selMenu = false;
}

/* ---- submenu ---- */
const desenhoDaForma = forma => `<svg class="selic" viewBox="0 0 24 24" aria-hidden="true">${forma[3]}</svg>`;
function modosDaSelecaoHTML() {
  return (
    `<div class="selseg" role="group" aria-label="O que fazer com a seleção atual">` +
    MODOS_DE_SELECAO.map(
      ([k, nome, dica]) =>
        `<button data-a="mpselmodo" data-v="${k}" class="${modoDaSelecao() === k ? 'on' : ''}" aria-pressed="${modoDaSelecao() === k}" title="${dica}">${nome}</button>`
    ).join('') +
    `</div>`
  );
}
function escolhasProntas() {
  const algumToken = [...MAPA.msel].some(k => k.startsWith('tk:'));
  return [
    ['todos', '♟', 'Todos'],
    ['personagens', '👤', 'Personagens'],
    ['inimigos', '💀', 'Inimigos'],
    ['feridos', '❤', 'Feridos'],
    ['iguais', '👥', 'Iguais', !algumToken && 'Selecione um token antes'],
    ['desenhos', '✏', 'Desenhos'],
    ['inverter', '⇄', 'Inverter'],
    ['nada', '✕', 'Limpar', !MAPA.msel.size && 'Nada selecionado']
  ];
}
function menuDaSelecaoHTML() {
  const atual = formaDaSelecao();
  if (!MAPA.selMenu)
    return (
      `<div class="mpfly um selbar" role="toolbar" aria-label="Seleção">` +
      `<button class="mpt" data-a="mpselmenu" aria-label="Voltar para Seleção"><span class="ic">‹</span><span class="lb">` +
      `<span class="sub">Seleção /</span> ${atual[1]}</span></button>${modosDaSelecaoHTML()}</div>`
    );
  const formas = FORMAS_DE_SELECAO.map(
    forma =>
      `<button class="mpt${forma === atual ? ' on' : ''}" data-a="mpselforma" data-v="${forma[0]}" aria-pressed="${forma === atual}" title="${forma[2]}">` +
      `${desenhoDaForma(forma)}<span class="lb">${forma[1]}</span></button>`
  ).join('');
  const pega = ALVOS_DA_SELECAO.map(
    ([k, nome]) =>
      `<button data-a="mpselpega" data-v="${k}" class="${(MAPA.selPega || 'tudo') === k ? 'on' : ''}" aria-pressed="${(MAPA.selPega || 'tudo') === k}">${nome}</button>`
  ).join('');
  const prontas = escolhasProntas()
    .map(
      ([k, icone, nome, falta]) =>
        `<button class="mpt" data-a="mpselpronta" data-v="${k}"${falta ? ` disabled title="${falta}"` : ''}><span class="ic">${icone}</span>` +
        `<span class="lb">${nome}</span></button>`
    )
    .join('');
  return (
    `<div class="mpfly selmenu" role="toolbar" aria-label="Seleção"><b class="t">Seleção</b>` +
    `<div class="selgrade">${formas}</div><p class="seldica">${atual[2]}</p>` +
    `${modosDaSelecaoHTML()}<div class="selseg" role="group" aria-label="O que a forma pega">${pega}</div>` +
    `<b class="t">Escolher de uma vez</b><div class="selgrade">${prontas}</div></div>`
  );
}

/* ---- aplicar ---- */
/* junta, tira ou troca, conforme o modo escolhido */
function aplicaNaSelecao(chaves, modo = modoDaSelecao()) {
  const escolhidas = modo === 'nova' ? new Set() : new Set(MAPA.msel);
  chaves.forEach(k => (modo === 'tira' ? escolhidas.delete(k) : escolhidas.add(k)));
  MAPA.msel = escolhidas;
}
/* só o que esta pessoa vê no mapa agora: o andar aberto, sem o que a névoa esconde */
const tokensNoMapa = () => [...document.querySelectorAll('#mapaToks .tok')].map(el => MAPA.toks.get(el.dataset.tok)).filter(Boolean);
const chaveDoToken = token => 'tk:' + token.id;
const chaveDoObjeto = objeto => 'ob:' + objeto.id;
function ehInimigoMeu(token) {
  const eu = !SESSAO.souMestre && meuTokenNaCena();
  return eu ? opostos(token, eu) : ladoDe(token) === 'ini';
}
function chavesProntas(qual) {
  const tokens = tokensNoMapa();
  const objetos = selecaoObjetos().map(chaveDoObjeto);
  if (qual === 'desenhos') return objetos;
  if (qual === 'inverter') return [...tokens.map(chaveDoToken), ...objetos].filter(k => !MAPA.msel.has(k));
  const nomes = new Set(selecaoItens().T.map(nomeDoGrupo));
  const serve = {
    todos: () => true,
    personagens: token => !!token.membro,
    inimigos: ehInimigoMeu,
    feridos: token => !!document.querySelector(`#mapaToks .ferido[data-tok="${CSS.escape(token.id)}"]`),
    iguais: token => nomes.has(nomeDoGrupo(token))
  }[qual];
  return tokens.filter(serve).map(chaveDoToken);
}
const NADA_PARA_ESCOLHER = {
  todos: 'Nenhum token à vista.',
  personagens: 'Nenhum personagem no mapa.',
  inimigos: 'Nenhum inimigo à vista.',
  feridos: 'Ninguém com metade dos PV ou menos.',
  desenhos: 'Nenhum desenho, nota ou área no mapa.'
};
function escolhePronta(qual) {
  if (qual === 'nada') MAPA.msel = new Set();
  else {
    const chaves = chavesProntas(qual);
    if (!chaves.length && NADA_PARA_ESCOLHER[qual]) {
      avisaNaMesa(NADA_PARA_ESCOLHER[qual]);
      return;
    }
    aplicaNaSelecao(chaves, qual === 'inverter' ? 'nova' : undefined);
    recolheMenuDaSelecao();
  }
  mudouSelecao();
}

/* ---- o gesto no mapa ---- */
/* começo do toque com a ferramenta ligada; true = usou. chave é o que está sob o dedo */
function selecaoAperta(ponto, chave, somando) {
  const forma = formaDaSelecao()[0];
  const modo = somando ? 'soma' : modoDaSelecao();
  if (MAPA.selMenu) {
    recolheMenuDaSelecao(true);
    desenhaBarraDaMesa();
  }
  if (chave) {
    const jaEsta = MAPA.msel.has(chave);
    if (modo === 'tira') {
      MAPA.msel.delete(chave);
      desenhaSelecao();
      return true;
    }
    if (!jaEsta) aplicaNaSelecao([chave], forma === 'toque' ? 'soma' : modo);
    desenhaSelecao();
    // arrastar leva todos os escolhidos; soltar sem arrastar, no toque a toque, tira quem já estava
    MAPA.gd = { w0: ponto, moved: false, it: selecaoEncaixe(), tira: jaEsta && forma === 'toque' ? chave : null };
    return true;
  }
  if (forma === 'toque') return false; // o vazio move o mapa
  MAPA.sb = { forma, modo, a: ponto, b: ponto, pts: [ponto] };
  desenhaSelecao();
  return true;
}
function selecaoEstica(ponto) {
  const gesto = MAPA.sb;
  gesto.b = ponto;
  const ultimo = gesto.pts[gesto.pts.length - 1];
  if (gesto.forma === 'laco' && Math.hypot(ponto.x - ultimo.x, ponto.y - ultimo.y) > 5 / (MAPA.vw.z || 1)) gesto.pts.push(ponto);
  desenhaSelecao();
}
/* ponto dentro do contorno: conta quantas vezes uma linha para a direita cruza a borda */
function dentroDoLaco(pontos, x, y) {
  let dentro = false;
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const p = pontos[i];
    const q = pontos[j];
    if (p.y > y !== q.y > y && x < ((q.x - p.x) * (y - p.y)) / (q.y - p.y) + p.x) dentro = !dentro;
  }
  return dentro;
}
function quemEstaDentro(gesto) {
  const { a, b, pts, forma } = gesto;
  if (forma === 'circ') {
    const raio = Math.hypot(b.x - a.x, b.y - a.y);
    return (x, y) => Math.hypot(x - a.x, y - a.y) <= raio;
  }
  if (forma === 'laco') return (x, y) => dentroDoLaco(pts, x, y);
  return (x, y) => x >= Math.min(a.x, b.x) && x <= Math.max(a.x, b.x) && y >= Math.min(a.y, b.y) && y <= Math.max(a.y, b.y);
}
function selecaoFecha(gesto) {
  const andou = Math.max(...[...gesto.pts, gesto.b].map(p => Math.hypot(p.x - gesto.a.x, p.y - gesto.a.y)));
  if (andou < 4) {
    if (gesto.modo === 'nova') MAPA.msel = new Set();
    return;
  }
  const dentro = quemEstaDentro(gesto);
  const chaves = [];
  if (pegaTokens())
    chaves.push(
      ...tokensNoMapa()
        .filter(token => dentro(token.x, token.y))
        .map(chaveDoToken)
    );
  if (pegaDesenhos())
    selecaoObjetos().forEach(objeto => {
      const caixa = caixaDoObjeto(objeto);
      if (dentro((caixa.x0 + caixa.x1) / 2, (caixa.y0 + caixa.y1) / 2)) chaves.push(chaveDoObjeto(objeto));
    });
  aplicaNaSelecao(chaves, gesto.modo);
}
/* o contorno que acompanha o dedo; vermelho quando está tirando */
function contornoDaSelecaoSVG(gesto, zoom) {
  const { a, b, pts, forma, modo } = gesto;
  const cor = modo === 'tira' ? '#f87171' : '#22d3ee';
  const traco = `fill="${cor}" fill-opacity=".12" stroke="${cor}" stroke-width="${1.5 / zoom}" stroke-dasharray="${5 / zoom} ${4 / zoom}"`;
  if (forma === 'circ') return `<circle cx="${a.x}" cy="${a.y}" r="${Math.hypot(b.x - a.x, b.y - a.y)}" ${traco}/>`;
  if (forma === 'laco') return `<polygon points="${[...pts, b].map(p => p.x + ',' + p.y).join(' ')}" ${traco}/>`;
  return `<rect x="${Math.min(a.x, b.x)}" y="${Math.min(a.y, b.y)}" width="${Math.abs(b.x - a.x)}" height="${Math.abs(b.y - a.y)}" ${traco}/>`;
}
/* Esc: primeiro limpa quem está escolhido, depois larga a ferramenta (e só então o Esc sai do modo imersivo) */
document.addEventListener(
  'keydown',
  evento => {
    if (evento.key !== 'Escape' || !MAPA.selTool || $('#modalroot').innerHTML || MAPA.mira) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    if (MAPA.msel.size) {
      MAPA.msel = new Set();
      mudouSelecao();
    } else desligaSelecao();
  },
  true
);
