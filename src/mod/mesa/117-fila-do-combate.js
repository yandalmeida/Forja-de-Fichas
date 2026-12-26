/* ================= FILA DO COMBATE =================
   Retratos no alto do mapa, na ordem em que jogam: o primeiro é quem está na vez, depois os próximos; "R2" marca onde vira a rodada.
   No computador ela substitui a barrinha do combate recolhido (rodada, abrir o painel, passar a vez); no celular a barrinha continua no pé,
   perto do polegar. */
const LARGURA_MINIMA_DA_FILA = 300;

/* de quem está na vez em diante; vira = posição em que começa a próxima rodada (-1 se não vira) */
function ordemAPartirDaVez() {
  const iniciativa = objetoDaIniciativa();
  const entradas = entradasDaIniciativa();
  const atual = Math.max(
    0,
    entradas.findIndex(entrada => entrada.id === iniciativa.dados.vez)
  );
  return { entradas: [...entradas.slice(atual), ...entradas.slice(0, atual)], vira: atual ? entradas.length - atual : -1 };
}
/* quem joga só vê o retrato do que enxerga no mapa; o nome na iniciativa já é público */
const retratoLiberado = token => !!token && (SESSAO.souMestre || nomeVisto(token) !== 'Criatura não vista');
function retratoDaFilaHTML(token, nome) {
  if (!retratoLiberado(token)) return `<span class="fir">${esc(iniciaisDaFila(nome))}</span>`;
  const info = infoDoToken(token);
  const caido = info.cond.includes('morto') || (info.pv && info.pv[0] <= 0 && (SESSAO.souMestre || info.pub));
  return `<span class="fir${caido ? ' caido' : ''}" style="border-color:${esc(info.cor)};${imagemDoTokenEstilo(info)}">${info.img ? '' : esc(iniciaisDaFila(nome))}</span>`;
}
/* as mesmas duas letras do token: "Esqueleto Guerreiro 3" → EG */
const iniciaisDaFila = nome =>
  String(nome || '?')
    .split(/\s+/)
    .filter(palavra => /^\p{L}/u.test(palavra))
    .slice(0, 2)
    .map(palavra => palavra[0])
    .join('')
    .toUpperCase() || '?';
/* nome comprido é cortado, mas o número do fim fica à vista: é ele que separa um goblin do outro */
function nomeNaFilaHTML(nome) {
  const [, texto, numero] = /^(.*?)(?:\s+#?(\d+))?$/.exec(nome) || [];
  return `<span class="fin"><span>${esc(texto || nome)}</span>${numero ? `<b>${numero}</b>` : ''}</span>`;
}
function lugarNaFilaHTML(entrada, posicao) {
  const nome = entrada.dados.n || '?';
  const info = iniciativaInfo(entrada);
  const visivel = retratoLiberado(info.t);
  const barraDeVida = info.hp.includes('inihp') ? info.hp : '';
  const classe = `fi${posicao ? '' : ' vez'}${entrada.dados.u === usuarioLogado.id ? ' meu' : ''}${entrada.oculto ? ' oc' : ''}`;
  const titulo = `${nome} · iniciativa ${entrada.dados.v}${posicao ? '' : ' · na vez'}${entrada.oculto ? ' · oculto' : ''}`;
  return (
    `<button class="${classe}" data-a="inifoca" data-id="${visivel ? esc(info.t.id) : ''}" title="${esc(titulo)}" aria-label="${esc(titulo)}"${visivel ? '' : ' disabled'}` +
    `${posicao ? '' : ' aria-current="true"'}>${retratoDaFilaHTML(info.t, nome)}${nomeNaFilaHTML(nome)}${barraDeVida}</button>`
  );
}
function filaDoCombateHTML() {
  const iniciativa = objetoDaIniciativa();
  if (TV || !iniciativa || !iniciativa.dados || !iniciativa.dados.on) return '';
  const { entradas, vira } = ordemAPartirDaVez();
  if (!entradas.length) return '';
  const rodada = +iniciativa.dados.r || 1;
  const lugares = entradas
    .map((entrada, i) => (i === vira ? `<span class="fivira" title="Começa a rodada ${rodada + 1}">R${rodada + 1}</span>` : '') + lugarNaFilaHTML(entrada, i))
    .join('');
  // com o painel aberto, o botão de passar a vez já está nele
  const passar = MAPA.iniAb
    ? ''
    : SESSAO.souMestre
      ? '<button class="btn sm pri" data-a="inipasso" data-v="1">Próximo ▶</button>'
      : ehMinhaVez()
        ? '<button class="btn sm pri" data-a="inimeufim">Encerrar ▶</button>'
        : '';
  return (
    `<div class="fila${ehMinhaVez() ? ' minha' : ''}"><button class="firod" data-a="mpini" aria-expanded="${!!MAPA.iniAb}"` +
    ` title="${MAPA.iniAb ? 'Fechar' : 'Abrir'} o painel de combate"><small>Rodada</small><b>${rodada}</b></button>` +
    `<div class="filista">${lugares}</div>${passar}</div>`
  );
}
function desenhaFilaDoCombate() {
  const caixa = $('#mpFila');
  if (!caixa) return;
  const html = filaDoCombateHTML();
  if (caixa._html !== html) {
    const lista = caixa.querySelector('.filista');
    const vez = lista && lista.querySelector('.vez');
    const antes = lista && { rolagem: lista.scrollLeft, vez: vez && vez.title };
    caixa._html = html;
    caixa.innerHTML = html;
    const nova = caixa.querySelector('.filista');
    // mudou só a vida de alguém: fica onde a pessoa rolou; mudou a vez: volta ao começo
    if (nova && antes && nova.querySelector('.vez').title === antes.vez) nova.scrollLeft = antes.rolagem;
  }
  acomodaFila();
}
/* A fila fica ao lado do zoom; sem espaço, desce para baixo dele, e os painéis descem junto (--sobFila) */
function acomodaFila() {
  const palco = $('.mpstage');
  const caixa = $('#mpFila');
  if (!palco || !caixa) return;
  const tem = !!caixa.firstElementChild;
  palco.classList.toggle('comFila', tem);
  const doca = $('.mpdock');
  const barra = $('.mprail');
  if (!tem || !doca || !barra) return;
  const area = palco.getBoundingClientRect();
  if (!area.width) return;
  const esquerda = Math.round(barra.getBoundingClientRect().right - area.left + 12);
  const zoom = doca.getBoundingClientRect();
  const painel = $('#mpIni:not(.min):not([hidden])');
  const ocupado = Math.max(zoom.width, painel && !gavetaDaMesa() ? painel.offsetWidth : 0) + 22;
  const embaixo = area.width - esquerda - ocupado < LARGURA_MINIMA_DA_FILA;
  const topo = embaixo ? Math.round(zoom.bottom - area.top + 8) : Math.round(zoom.top - area.top);
  caixa.style.cssText = `left:${esquerda}px;right:${embaixo ? 10 : ocupado}px;top:${topo}px`;
  palco.classList.toggle('filaEmbaixo', embaixo);
  palco.style.setProperty('--sobFila', topo + caixa.offsetHeight + 8 + 'px');
}
