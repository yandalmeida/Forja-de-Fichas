/* ================= VISUAL PRÓPRIO DO CYBERPUNK E DO SW5e NA CONTA =================
   O D&D tem temas, claro/escuro, cores, fundos e letras de título na Conta. O Cyberpunk e o SW5e têm visual fixo (temaFixo em
   SISTEMAS), então essas opções não valem lá. Em vez de nada, cada um ganha escolhas com a cara do seu mundo:
   - Cyberpunk: paletas de corporações e gangues de Night City, fundos da Rede e letras de terminal;
   - SW5e: paletas das facções da galáxia, céus diferentes e letras de painel de nave.
   A escolha fica em PERFIL.temaSis[modo] = {pal, fundo, fonte} (vai junto com o perfil, sem mudar o banco). Cada ficha pode ter as suas
   (f.tema.pal, fsis e cpf/swf, na "Aparência da ficha"), que passam na frente da Conta (aplicaTema, 070). */

/* paletas: [chave, nome, frase, destaque (--acc), tinta sobre o destaque (--accInk), apoio (--sup), dourado (--gold)] */
const PALETAS_DOS_MODOS = {
  cpr: [
    ['', 'Night City', 'Neon rosa e ciano, o padrão da Rua.', '#ff3355', '#0a0a0f', '#00e5ff', '#f5e600'],
    ['arasaka', 'Arasaka', 'Vermelho de bandeira e branco de escritório.', '#e0102f', '#ffffff', '#f2f2f2', '#c9a227'],
    ['militech', 'Militech', 'Âmbar de painel militar e verde-oliva.', '#ffb000', '#140f00', '#9fd356', '#ffd166'],
    ['netrunner', 'Netrunner', 'Verde de terminal, como dentro da NET.', '#00ff9c', '#00140b', '#00b3ff', '#c6ff00'],
    ['nomade', 'Nômade', 'Laranja de poeira da estrada e turquesa.', '#ff7a1a', '#1a0b00', '#4fd1c5', '#f4c27a'],
    ['trauma', 'Trauma Team', 'Azul de sirene, branco e o vermelho da cruz.', '#2fa8ff', '#00111f', '#ff4d4d', '#e6f4ff'],
    ['valentinos', 'Valentinos', 'Dourado de corrente e rosa de néon de bar.', '#ffcc33', '#1a1200', '#ff4fd8', '#ffe08a']
  ],
  sw5e: [
    ['', 'Aliança Rebelde', 'Laranja de capacete de piloto e azul de holograma.', '#ffb627', '#141005', '#5ccfff', '#ffd36b'],
    ['jedi', 'Ordem Jedi', 'Azul de sabre de luz e verde da Força.', '#4db8ff', '#00111f', '#9fe870', '#e8d3a2'],
    ['sith', 'Sith', 'Vermelho de sabre e roxo do lado sombrio.', '#ff2d2d', '#1a0000', '#b388ff', '#ff8a65'],
    ['imperio', 'Império', 'Cinza de couraça e vermelho de alerta.', '#d9e2ec', '#0b0f14', '#ff4d4d', '#b0bec5'],
    ['mandaloriano', 'Mandaloriano', 'Prata de beskar e azul de visor.', '#9fb3c8', '#0b0f14', '#3ec1d3', '#c0a062'],
    ['orla', 'Orla Exterior', 'Ferrugem de nave de contrabando e verde de deserto.', '#e07a3f', '#1a0c03', '#6fd3b8', '#e9c46a']
  ]
};
/* fundos do site no modo: [chave, nome]. O Cyberpunk usa os mesmos da ficha (CP_FUNDOS, menos o Skyline, que é baixado só com a ficha) */
const FUNDOS_DO_SW5E = [
  ['', 'Estrelas (padrão)'],
  ['nebulosa', 'Nebulosa'],
  ['hiperespaco', 'Hiperespaço'],
  ['planeta', 'Órbita de planeta'],
  ['liso', 'Espaço vazio']
];
function fundosDoModo(modo) {
  if (modo === 'sw5e') return FUNDOS_DO_SW5E;
  if (modo === 'cpr' && typeof CP_FUNDOS !== 'undefined') return CP_FUNDOS.filter(([k]) => k !== 'cidade');
  return [];
}
/* letras dos títulos: [chave, nome, família CSS, família do Google Fonts] */
const FONTES_DOS_MODOS = {
  cpr: [
    ['', 'Orbitron (padrão)', "'Orbitron','Arial Black',system-ui,sans-serif", 'Orbitron:wght@600;800'],
    ['terminal', 'Terminal', "'Share Tech Mono',ui-monospace,monospace", 'Share+Tech+Mono'],
    ['corpo', 'Corporação', "'Rajdhani','Arial Narrow',system-ui,sans-serif", 'Rajdhani:wght@600;700'],
    ['neon', 'Letreiro neon', "'Audiowide','Arial Black',system-ui,sans-serif", 'Audiowide'],
    ['rua', 'Pichação da Rua', "'Bebas Neue','Arial Narrow',system-ui,sans-serif", 'Bebas+Neue']
  ],
  sw5e: [
    ['', 'Oxanium (padrão)', "'Oxanium','Arial Black',system-ui,sans-serif", 'Oxanium:wght@600;800'],
    ['painel', 'Painel de nave', "'Michroma','Arial Black',system-ui,sans-serif", 'Michroma'],
    ['holo', 'Holograma', "'Exo 2',system-ui,sans-serif", 'Exo+2:wght@700;800'],
    ['imperial', 'Imperial', "'Orbitron','Arial Black',system-ui,sans-serif", 'Orbitron:wght@600;800'],
    ['cantina', 'Cantina', "'Audiowide','Arial Black',system-ui,sans-serif", 'Audiowide']
  ]
};
/* o que o efeito de fundo animado (brasas no D&D) é em cada modo, para a chave da Conta falar a língua do sistema */
const EFEITO_DE_FUNDO_DOS_MODOS = {
  cpr: ['Chuva neon na tela principal', 'Os riscos de luz que caem no fundo'],
  sw5e: ['Estrelas cintilando na tela principal', 'O céu que pisca atrás do título']
};

const temModoVisualProprio = modo => !!PALETAS_DOS_MODOS[modo];
function escolhaVisualDoModo(modo) {
  const escolhas = (PERFIL.temaSis || {})[modo];
  return escolhas && typeof escolhas === 'object' ? escolhas : {};
}
const paletaDoModo = (modo, chave) => (PALETAS_DOS_MODOS[modo] || []).find(p => p[0] === (chave || '')) || null;
const fonteDoModo = (modo, chave) => (FONTES_DOS_MODOS[modo] || []).find(x => x[0] === (chave || '')) || null;

/* o que vale agora no modo: a escolha da Conta, com o que a ficha aberta tiver de próprio por cima.
   Na ficha, as chaves são pal (paleta), fsis (letras) e cpf (fundo do Cyberpunk) ou swf (céu do SW5e). */
function visualEmVigor(modo, temaDaFicha) {
  const conta = escolhaVisualDoModo(modo);
  const T = temaDaFicha || {};
  return {
    pal: T.pal || conta.pal || '',
    fonte: T.fsis || conta.fonte || '',
    fundo: (modo === 'cpr' ? T.cpf : T.swf) || conta.fundo || ''
  };
}

/* chamado por aplicaTema: põe a paleta, a fonte e o fundo do modo. Uma cor própria da ficha (T.cor) vence a paleta. */
function aplicaVisualDoModo(raiz, estilo, temaDaFicha) {
  const modo = modoDoSite();
  delete raiz.dataset.swf;
  if (!temModoVisualProprio(modo)) return;
  const T = temaDaFicha || {};
  const escolha = visualEmVigor(modo, T);
  const paleta = escolha.pal ? paletaDoModo(modo, escolha.pal) : null;
  if (paleta && !T.cor) {
    estilo.setProperty('--acc', paleta[3]);
    estilo.setProperty('--accInk', paleta[4]);
    estilo.setProperty('--sup', paleta[5]);
    estilo.setProperty('--gold', paleta[6]);
  }
  const fonte = escolha.fonte ? fonteDoModo(modo, escolha.fonte) : null;
  if (fonte) {
    carregaFonte(fonte);
    estilo.setProperty('--ff', 'Ic,' + fonte[2]);
  }
  const fundo = escolha.fundo;
  const fundosCpr = typeof CP_FUNDOS !== 'undefined' ? CP_FUNDOS : [];
  if (modo === 'cpr' && fundo && fundosCpr.some(z => z[0] === fundo)) raiz.dataset.cpf = fundo;
  if (modo === 'sw5e' && fundo && FUNDOS_DO_SW5E.some(z => z[0] === fundo)) raiz.dataset.swf = fundo;
}

/* cartões das paletas: na Conta (ação pfsis) e na ficha (ação tema, chave pal) */
function cartoesDePaletaHTML(modo, marcada, acao, chave) {
  return PALETAS_DOS_MODOS[modo]
    .map(([valor, nome, frase, acc, tinta, sup, gold]) => {
      const on = (marcada || '') === valor;
      return (
        `<button class="vmpal${on ? ' on' : ''}" data-a="${acao}" data-k="${chave}" data-v="${valor}" aria-pressed="${on}"` +
        ` style="--p-acc:${acc};--p-ink:${tinta};--p-sup:${sup};--p-gold:${gold}"><span class="vmcores" aria-hidden="true">` +
        `<i></i><i></i><i></i></span><b>${esc(nome)}</b><small>${esc(frase)}</small></button>`
      );
    })
    .join('');
}
const chipVisual = (acao, chave, valor, marcado, nome, estiloExtra = '') =>
  `<button class="chip${marcado === valor ? ' on' : ''}" data-a="${acao}" data-k="${chave}" data-v="${valor}"` +
  ` aria-pressed="${marcado === valor}"${estiloExtra ? ` style="${estiloExtra}"` : ''}>${esc(nome)}</button>`;

/* aparência de uma ficha de Cyberpunk ou de SW5e: paleta, fundo, letras, cor própria e contorno do retrato */
function visualDaFichaHTML(ficha) {
  const modo = mundoDe(ficha);
  if (!temModoVisualProprio(modo)) return '';
  const tema = ficha.tema || {};
  const chaveFundo = modo === 'cpr' ? 'cpf' : 'swf';
  const fundos = (modo === 'cpr' && typeof CP_FUNDOS !== 'undefined' ? CP_FUNDOS : FUNDOS_DO_SW5E)
    .map(([valor, nome]) => chipVisual('tema', chaveFundo, valor, tema[chaveFundo] || '', nome))
    .join('');
  const fontes = FONTES_DOS_MODOS[modo]
    .map(([valor, nome, familia]) => chipVisual('tema', 'fsis', valor, tema.fsis || '', nome, `font-family:${familia.replace(/"/g, "'")}`))
    .join('');
  const bola = cor => `<i style="width:14px;height:14px;border-radius:50%;background:${cor};display:inline-block"></i>`;
  const cores = CORES.map(
    ([valor, nome, cor]) =>
      `<button class="chip ${(tema.cor || '') === valor ? 'on' : ''}" data-a="tema" data-k="cor" data-v="${valor}"` +
      ` style="gap:6px">${valor ? bola(cor) : ''}${valor ? esc(nome) : 'Da paleta'}</button>`
  ).join('');
  const aneis = [['', 'Padrão', 'var(--gold)'], ...CORES.slice(1)]
    .map(
      ([valor, nome, cor]) =>
        `<button class="chip ${(tema.anel || '') === valor ? 'on' : ''}" data-a="tema" data-k="anel" data-v="${valor}"` +
        ` style="gap:6px">${bola(cor)}${esc(nome)}</button>`
    )
    .join('');
  const pergunta = modo === 'cpr' ? 'Que cores este edgerunner veste?' : 'Por qual lado da galáxia este herói luta?';
  return (
    `<div class="card cpbox vmficha"><h3>Aparência da ficha</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 8px">${pergunta} Só muda esta ficha; sem escolha, vale o visual da` +
    ` sua Conta.</p><div class="vmpals vm-${modo}">${cartoesDePaletaHTML(modo, tema.pal, 'tema', 'pal')}</div>` +
    `<label class="csep">${modo === 'cpr' ? 'Fundo' : 'Céu'}</label><div class="chips">${fundos}</div>` +
    `<label class="csep">Letras dos títulos</label><div class="chips">${fontes}</div>` +
    `<label class="csep">Cor de destaque própria</label><div class="chips">${cores}</div>` +
    `<label class="csep">Contorno do retrato</label><div class="chips">${aneis}</div>` +
    (Object.keys(tema).length ? '<button class="btn sm ghost csep" data-a="temareset">Voltar ao padrão</button>' : '') +
    `</div>`
  );
}

/* a seção da Conta: paletas como cartões com as cores de cada uma, fundos e letras dos títulos */
function visualDoModoHTML() {
  const modo = modoDoSite();
  const sistema = sistemaAtual();
  const escolha = escolhaVisualDoModo(modo);
  const cartoes = cartoesDePaletaHTML(modo, escolha.pal, 'pfsis', 'pal');
  const fundos = fundosDoModo(modo)
    .map(([chave, nome]) => chipVisual('pfsis', 'fundo', chave, escolha.fundo || '', nome))
    .join('');
  const fontes = FONTES_DOS_MODOS[modo]
    .map(([chave, nome, familia]) => chipVisual('pfsis', 'fonte', chave, escolha.fonte || '', nome, `font-family:${familia.replace(/"/g, "'")}`))
    .join('');
  const textoPaleta = modo === 'cpr' ? 'De que lado da Rua você está?' : 'A que lado da galáxia você serve?';
  return (
    `<h3>Visual do ${esc(sistema.nome)}</h3>` +
    `<p class="mute cdica">${textoPaleta} Vale nas telas do ${esc(sistema.nome)}; uma ficha com cor ou fundo próprios` +
    ` continua com os dela.</p><div class="vmpals vm-${modo}">${cartoes}</div><label class="csep">Fundo</label>` +
    `<div class="chips">${fundos}</div><label class="csep">Letras dos títulos</label><div class="chips">${fontes}</div>` +
    (Object.keys(escolha).length ? '<button class="btn ghost sm csep" data-a="pfsisreset">Voltar ao visual padrão</button>' : '')
  );
}

Object.assign(act, {
  pfsis(botao) {
    const modo = modoDoSite();
    if (!temModoVisualProprio(modo)) return;
    const { k: campo, v: valor } = botao.dataset;
    const escolha = { ...escolhaVisualDoModo(modo) };
    if (valor) escolha[campo] = valor;
    else delete escolha[campo];
    PERFIL.temaSis = { ...(PERFIL.temaSis || {}), [modo]: escolha };
    guardaPerfil();
    desenhaConta();
  },
  pfsisreset() {
    const modo = modoDoSite();
    const outros = { ...(PERFIL.temaSis || {}) };
    delete outros[modo];
    PERFIL.temaSis = outros;
    guardaPerfil();
    desenhaConta();
  }
});
