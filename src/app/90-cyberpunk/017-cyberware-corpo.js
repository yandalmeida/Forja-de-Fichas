/* ================= ABA CYBERWARE: caixas por parte do corpo em volta de um esqueleto =================
   No formato da folha impressa: cada parte do corpo tem uma caixa; o quadradinho do título instala a peça base.
   O esqueleto é desenhado em vista de frente, com os ossos principais (crânio, mandíbula, coluna, costelas, esterno,
   clavículas, pelve, braços, mãos, pernas e pés). Cada grupo de ossos acende quando a parte tem cyberware, brilha
   quando o mouse passa na caixa da parte e, tocado, abre a escolha de cyberware daquela parte. */

/* [id, título, parte, lado, peça base do catálogo] */
const CP_SLOTS = [
  ['audio', 'Ciberáudio', 'Ciberáudio', '', 'cyberaudio'],
  ['olho_e', 'Ciberóptico esquerdo', 'Ciberóptico', 'esq', 'cyberolho'],
  ['braco_e', 'Ciberbraço esquerdo', 'Ciberbraço', 'esq', 'cyberbraco'],
  ['perna_e', 'Ciberperna esquerda', 'Ciberperna', 'esq', 'cyberperna'],
  ['neural', 'Equipamento neural', 'Neural', '', 'link_neural'],
  ['olho_d', 'Ciberóptico direito', 'Ciberóptico', 'dir', 'cyberolho'],
  ['braco_d', 'Ciberbraço direito', 'Ciberbraço', 'dir', 'cyberbraco'],
  ['perna_d', 'Ciberperna direita', 'Ciberperna', 'dir', 'cyberperna'],
  ['interno', 'Cyberware interno', 'Interno', ''],
  ['externo', 'Cyberware externo', 'Externo', ''],
  ['moda', 'Cibermoda', 'Cibermoda', ''],
  ['borg', 'Borgware', 'Borgware', ''],
  ['outro', 'Outros', 'Outro', ''],
];
/* estado da aba: peça aberta para editar (ab) e caixa com a escolha de catálogo aberta (add) */
const CPY = {ab: -1, add: ''};

function cpSlotDe(peca) {
  const caixas = CP_SLOTS.filter(slot => slot[2] === peca.parte);
  if (!caixas.length) return 'outro';
  return (caixas.find(slot => slot[3] === peca.lado) || caixas[0])[0];
}
/* a peça é a base da caixa? (o Neuroport também conta como base do neural) */
function cpEhBase(slot, peca) {
  if (!slot[4]) return false;
  const base = (window.CPR && CPR.CYBER.find(c => c[0] === slot[4]) || [])[1];
  return peca.n === base || (slot[4] === 'link_neural' && /^Neuroport$/.test(peca.n));
}

/* ---------- desenho do esqueleto ---------- */
const cpUmaCasa = numero => Math.round(numero * 10) / 10;

/* osso longo de (x1,y1) a (x2,y2): haste fina e as duas pontas (epífises) mais largas e arredondadas */
function cpOssoLongo(x1, y1, x2, y2, haste, pontaDeCima, pontaDeBaixo = pontaDeCima) {
  const comprimento = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / comprimento;
  const uy = (y2 - y1) / comprimento;
  const ponto = (ao, lado) => cpUmaCasa(x1 + ux * ao - uy * lado) + ' ' + cpUmaCasa(y1 + uy * ao + ux * lado);
  const c = comprimento;
  return `M${ponto(0, -pontaDeCima)}` +
    ` A${pontaDeCima} ${pontaDeCima} 0 0 0 ${ponto(0, pontaDeCima)}` +
    ` Q${ponto(c * 0.1, pontaDeCima)} ${ponto(c * 0.2, haste)}` +
    ` L${ponto(c * 0.8, haste)}` +
    ` Q${ponto(c * 0.9, pontaDeBaixo)} ${ponto(c, pontaDeBaixo)}` +
    ` A${pontaDeBaixo} ${pontaDeBaixo} 0 0 0 ${ponto(c, -pontaDeBaixo)}` +
    ` Q${ponto(c * 0.9, -pontaDeBaixo)} ${ponto(c * 0.8, -haste)}` +
    ` L${ponto(c * 0.2, -haste)}` +
    ` Q${ponto(c * 0.1, -pontaDeCima)} ${ponto(0, -pontaDeCima)}Z`;
}

/* costelas do lado esquerdo do desenho: 10 arcos que saem da coluna, abrem e descem até a frente */
function cpCostelas() {
  const larguras = [20, 28, 34, 38, 41, 42, 42, 40, 36, 30];
  return larguras.map((largura, i) => {
    const y = 134 + i * 7.6;
    const queda = 14 + i * 1.3; /* as de baixo descem mais */
    const fim = i < 7 ? [117, y + queda + 8] : [120 - largura * 0.55, y + queda + 4]; /* as 7 primeiras chegam ao esterno */
    return `<path d="M117 ${cpUmaCasa(y)} C${cpUmaCasa(120 - largura * 0.75)} ${cpUmaCasa(y - 6)} ${cpUmaCasa(120 - largura - 2)} ${cpUmaCasa(y + 2)} ` +
      `${cpUmaCasa(120 - largura)} ${cpUmaCasa(y + queda * 0.55)} Q${cpUmaCasa(120 - largura * 0.85)} ${cpUmaCasa(y + queda + 4)} ${cpUmaCasa(fim[0])} ${cpUmaCasa(fim[1])}"/>`;
  }).join('');
}

/* vértebras: uma pecinha arredondada a cada passo */
function cpVertebras(deY, ateY, passo, largura) {
  const pecas = [];
  for (let y = deY; y <= ateY; y += passo) {
    pecas.push(`<rect x="${cpUmaCasa(120 - largura / 2)}" y="${cpUmaCasa(y)}" width="${largura}" height="${cpUmaCasa(passo - 1.6)}" rx="2"/>`);
  }
  return pecas.join('');
}

/* dedos: cada um com 3 falanges que ficam mais curtas */
function cpDedos(base, quantos, abertura, comprimento) {
  const dedos = [];
  for (let i = 0; i < quantos; i++) {
    const angulo = (i - (quantos - 1) / 2) * abertura;
    let [x, y] = base[i];
    const partes = [];
    [0.4, 0.33, 0.27].forEach(fracao => {
      const passo = comprimento * fracao * (i === 0 ? 0.8 : 1);
      const nx = x + Math.sin(angulo) * passo;
      const ny = y + Math.cos(angulo) * passo;
      partes.push(`<path d="M${cpUmaCasa(x)} ${cpUmaCasa(y)} L${cpUmaCasa(nx)} ${cpUmaCasa(ny)}"/>`);
      [x, y] = [nx, ny];
    });
    dedos.push(partes.join(''));
  }
  return dedos.join('');
}

/* braço do lado esquerdo do desenho; o outro é o mesmo espelhado */
function cpBracoDesenho() {
  const metacarpos = [[48, 300], [51, 302], [55, 303], [59, 302], [62, 299]];
  return `<path class="osso" d="${cpOssoLongo(76, 132, 64, 214, 3.4, 7.5, 6)}"/>
    <path class="osso" d="${cpOssoLongo(66, 220, 54, 292, 2.2, 4, 4.5)}"/>
    <path class="osso" d="${cpOssoLongo(60, 218, 62, 292, 2, 4.5, 3)}"/>
    <path class="osso" d="M50 294 Q57 290 65 294 L64 302 Q56 306 49 302Z"/>
    <g class="fino">${cpDedos(metacarpos, 5, 0.08, 27)}</g>`;
}

/* perna do lado esquerdo do desenho: fêmur inclinado para o joelho, patela, tíbia, fíbula e pé */
function cpPernaDesenho() {
  const metatarsos = [[96, 490], [92, 491], [88, 492], [84, 491], [80, 489]];
  return `<path class="osso" d="${cpOssoLongo(101, 290, 94, 384, 4.2, 8, 8.5)}"/>
    <ellipse class="osso" cx="94" cy="392" rx="6" ry="5"/>
    <path class="osso" d="${cpOssoLongo(96, 398, 94, 476, 3.6, 8, 5.5)}"/>
    <path class="osso" d="${cpOssoLongo(82, 402, 84, 478, 1.6, 3.2, 3.4)}"/>
    <path class="osso" d="M82 480 Q90 476 99 481 L98 491 Q89 494 80 490Z"/>
    <g class="fino">${cpDedos(metatarsos, 5, 0.1, 18)}</g>`;
}

/* esqueleto em vista de frente (viewBox 240×520; a cabeça fica em ~1/7 da altura, como num adulto); `ligados` são as caixas que têm cyberware */
function cpEsqueleto(ligados) {
  const espelho = 'transform="matrix(-1 0 0 1 240 0)"';
  const grupo = (slot, titulo, desenho) => {
    const clique = RO ? '' : ` data-a="cpCyNovo" data-slot="${slot}"`;
    return `<g class="cpsk-${slot}${ligados.has(slot) ? ' on' : ''}"${clique}><title>${titulo}</title>${desenho}</g>`;
  };
  const cranio = `<path class="osso" d="M120 14 C98 14 89 30 90 50 C90 58 92 63 94 67 C93 72 96 77 100 80 L102 86 L138 86 L140 80 C144 77 147 72 146 67 C148 63 150 58 150 50 C151 30 142 14 120 14Z"/>
    <path class="fino" d="M104 22 Q120 30 136 22 M120 15 V30"/>`;
  const mandibula = `<path class="osso" d="M98 80 Q99 96 108 101 Q120 106 132 101 Q141 96 142 80 L136 86 Q120 92 104 86Z"/>
    <path class="fino" d="M106 86 V92 M111 87 V94 M116 88 V95 M120 88 V95 M124 88 V95 M129 87 V94 M134 86 V92"/>
    <path class="osso" d="M120 60 L114 72 Q120 76 126 72Z"/>`;
  const orbita = cx => `<path class="osso orb" d="M${cx - 10} 52 Q${cx - 10} 41 ${cx} 41 Q${cx + 10} 41 ${cx + 10} 52 Q${cx + 9} 61 ${cx} 61 Q${cx - 9} 61 ${cx - 10} 52Z"/>
    <circle class="iris" cx="${cx}" cy="51" r="3.2"/>`;
  const ouvidos = `<path class="osso" d="M90 54 Q84 56 85 63 Q86 68 91 68"/><path class="osso" d="M150 54 Q156 56 155 63 Q154 68 149 68"/>
    <path class="onda" d="M76 50 Q70 60 76 70 M70 46 Q61 60 70 74 M164 50 Q170 60 164 70 M170 46 Q179 60 170 74"/>`;
  const tronco = `<g class="fino">${cpCostelas()}</g><g class="fino" ${espelho}>${cpCostelas()}</g>
    <path class="osso" d="M116 130 L124 130 L125 146 L123 200 L120 210 L117 200 L115 146Z"/>
    <g class="vert">${cpVertebras(104, 126, 5.5, 9)}${cpVertebras(212, 252, 8, 13)}</g>`;
  const cintura = `<path class="osso" d="M116 132 Q98 122 74 127 Q72 133 76 135 Q98 130 115 138Z"/>
    <path class="osso" d="M124 132 Q142 122 166 127 Q168 133 164 135 Q142 130 125 138Z"/>
    <path class="osso" d="M114 256 Q94 248 80 254 Q76 272 92 284 Q100 290 104 300 Q112 306 120 302 Q128 306 136 300 Q140 290 148 284
      Q164 272 160 254 Q146 248 126 256 L120 278Z"/>
    <path class="fino" d="M107 290 Q102 296 108 300 Q113 296 107 290Z M133 290 Q138 296 132 300 Q127 296 133 290Z"/>`;
  return `<svg class="cpskel" viewBox="0 0 240 520" role="img" aria-label="Esqueleto: as partes com cyberware acendem">
    ${grupo('interno', 'Cyberware interno: coluna, costelas e esterno', tronco)}
    ${grupo('externo', 'Cyberware externo: clavículas e pelve', cintura)}
    <g transform="translate(120 104) scale(.84) translate(-120 -104)">
    ${grupo('neural', 'Equipamento neural: crânio', cranio)}
    <g class="cpsk-cara">${mandibula}</g>
    ${grupo('audio', 'Ciberáudio', ouvidos)}
    ${grupo('olho_e', 'Ciberóptico esquerdo', orbita(106))}
    ${grupo('olho_d', 'Ciberóptico direito', orbita(134))}
    </g>
    ${grupo('braco_e', 'Ciberbraço esquerdo', cpBracoDesenho())}
    ${grupo('braco_d', 'Ciberbraço direito', `<g ${espelho}>${cpBracoDesenho()}</g>`)}
    ${grupo('perna_e', 'Ciberperna esquerda', cpPernaDesenho())}
    ${grupo('perna_d', 'Ciberperna direita', `<g ${espelho}>${cpPernaDesenho()}</g>`)}
  </svg>`;
}

/* ---------- caixas das partes ---------- */
function cpCyberPecaHTML(peca, i) {
  const aberta = CPY.ab === i;
  const linha = `<div class="cpsr${aberta ? ' ab' : ''}"><button class="cpsrn" data-a="cpCyAbre" data-i="${i}" aria-expanded="${aberta}">
      <span>${esc(peca.n || 'Sem nome')}</span>${peca.nt ? `<small>${esc(peca.nt)}</small>` : ''}</button>
      <span class="cpsrh" title="Humanidade perdida">${peca.hum}</span></div>`;
  if (!aberta) return linha;
  const desativa = RO ? ' disabled' : '';
  const temLado = /^(Ciberóptico|Ciberbraço|Ciberperna)$/.test(peca.parte);
  const lado = temLado ? `<select data-cp="cyber.${i}.lado" aria-label="Lado"${desativa}>
      <option value="esq"${peca.lado !== 'dir' ? ' selected' : ''}>Esquerdo</option>
      <option value="dir"${peca.lado === 'dir' ? ' selected' : ''}>Direito</option></select>` : '';
  const partes = CP_PARTES.map(parte => `<option${peca.parte === parte ? ' selected' : ''}>${parte}</option>`).join('');
  const botoes = RO ? '' : `<div class="row" style="gap:6px;justify-content:flex-end">
      ${cpBtn('cpDel', 'Tirar', 'data-t="cyber" data-i="' + i + '"', 'btn sm ghost')}${cpBtn('cpCyAbre', 'Pronto', 'data-i="-1"', 'btn sm')}</div>`;
  return linha + `<div class="cpsre">${cpIn('cyber.' + i + '.n', peca.n, {ph: 'Nome', lab: 'Nome do cyberware'})}
    <div class="cpcyd"><select data-cp="cyber.${i}.parte" aria-label="Parte do corpo"${desativa}>${partes}</select>${lado}
      <label>Hum. ${cpIn('cyber.' + i + '.hum', peca.hum, {n: 1, lab: 'Humanidade perdida'})}</label>
      <label>eb ${cpIn('cyber.' + i + '.custo', peca.custo, {n: 1, lab: 'Custo'})}</label></div>
    <textarea data-cp="cyber.${i}.nt" aria-label="Dados" rows="3" placeholder="Dados"${desativa}>${esc(peca.nt)}</textarea>${botoes}</div>`;
}

function cpCyberCaixaHTML(ficha, slot, pecas) {
  if (slot[0] === 'outro' && !pecas.length) return '';
  const catalogo = CPR.CYBER;
  const temBase = pecas.some(([peca]) => cpEhBase(slot, peca));
  const base = slot[4] && (catalogo.find(c => c[0] === slot[4]) || [])[1];
  const humanidade = pecas.reduce((soma, [peca]) => soma + (+peca.hum || 0), 0);
  const quadradinho = base ? `<button class="cpbase${temBase ? ' on' : ''}" data-a="cpCyBase" data-slot="${slot[0]}" aria-pressed="${temBase}"
      title="${esc(base)}${temBase ? ' instalado' : ': marcar instala'}" aria-label="${esc(base)}"${RO ? ' disabled' : ''}></button>` : '';
  const mais = RO ? '' : `<button class="cpslp" data-a="cpCyNovo" data-slot="${slot[0]}" aria-label="Adicionar em ${esc(slot[1])}"
      aria-expanded="${CPY.add === slot[0]}">+</button>`;
  const opcoes = catalogo.filter(c => c[2] === slot[2] && cpFok(ficha.cp.fontes, c[0]));
  const escolha = CPY.add === slot[0] ? `<select class="cpsla" data-cyadd="${slot[0]}" aria-label="Cyberware para ${esc(slot[1])}">
      <option value="">Escolha…</option>${opcoes.map(c => `<option value="${c[0]}">${esc(c[1])} · ${c[4]} eb · Hum. ${c[5]}</option>`).join('')}
      <option value="@">Em branco (escrever)</option></select>` : '';
  const lista = pecas.map(([peca, i]) => cpCyberPecaHTML(peca, i)).join('') || '<p class="cpslv">—</p>';
  return `<section class="cpslot${pecas.length ? ' tem' : ''}" data-slot="${slot[0]}">
    <header><b>${slot[1]}</b>${quadradinho}<span class="cpslh">${humanidade || ''}</span>${mais}</header>${lista}${escolha}</section>`;
}

function cpCyberHTML(ficha) {
  const porCaixa = {};
  CP_SLOTS.forEach(slot => { porCaixa[slot[0]] = []; });
  ficha.cp.cyber.forEach((peca, i) => porCaixa[cpSlotDe(peca)].push([peca, i]));
  const ligados = new Set(Object.keys(porCaixa).filter(chave => porCaixa[chave].length));
  const coluna = chaves => `<div class="cpscol">${chaves.map(chave =>
    cpCyberCaixaHTML(ficha, CP_SLOTS.find(slot => slot[0] === chave), porCaixa[chave])).join('')}</div>`;
  return `<div class="cpcybw">${coluna(['audio', 'olho_e', 'braco_e', 'perna_e'])}
    <div class="cpscol cpskw">${cpEsqueleto(ligados)}</div>
    ${coluna(['neural', 'olho_d', 'braco_d', 'perna_d'])}</div>
    <div class="cpscol cpscol-geral">${['interno', 'externo', 'moda', 'borg', 'outro'].map(chave =>
      cpCyberCaixaHTML(ficha, CP_SLOTS.find(slot => slot[0] === chave), porCaixa[chave])).join('')}</div>`;
}

/* passar o mouse (ou o foco) numa caixa faz a parte do esqueleto brilhar */
function cpCyberFoco(evento, liga) {
  const caixa = evento.target.closest && evento.target.closest('#v-ficha .cpslot[data-slot]');
  if (!caixa) return;
  const parte = document.querySelector('#v-ficha .cpsk-' + caixa.dataset.slot);
  if (parte) parte.classList.toggle('foco', liga);
}
document.addEventListener('mouseover', evento => cpCyberFoco(evento, true));
document.addEventListener('mouseout', evento => cpCyberFoco(evento, false));
document.addEventListener('focusin', evento => cpCyberFoco(evento, true));
document.addEventListener('focusout', evento => cpCyberFoco(evento, false));
