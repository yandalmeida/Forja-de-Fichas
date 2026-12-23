/* ================= VISUAL PRÓPRIO DO CYBERPUNK E DO SW5e NA CONTA =================
   O D&D tem temas, claro/escuro, cores, fundos e letras de título na Conta. O Cyberpunk e o SW5e têm visual fixo (temaFixo em
   SISTEMAS), então essas opções não valem lá. Em vez de nada, cada um ganha escolhas com a cara do seu mundo:
   - Cyberpunk: paletas de corporações e gangues de Night City, fundos da Rede e letras de terminal;
   - SW5e: paletas das facções da galáxia, céus diferentes e letras de painel de nave.
   A escolha fica em PF.temaSis[modo] = {pal, fundo, fonte} (vai junto com o perfil, sem mudar o banco). Uma ficha com cor ou fundo
   próprios continua passando na frente (aplicaTema, 070). */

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
  const escolhas = (PF.temaSis || {})[modo];
  return escolhas && typeof escolhas === 'object' ? escolhas : {};
}
const paletaDoModo = (modo, chave) => (PALETAS_DOS_MODOS[modo] || []).find(p => p[0] === (chave || '')) || null;
const fonteDoModo = (modo, chave) => (FONTES_DOS_MODOS[modo] || []).find(x => x[0] === (chave || '')) || null;

/* chamado por aplicaTema: põe a paleta, a fonte e o fundo do modo. corDaFicha: a ficha tem cor própria (ela vence a paleta). */
function aplicaVisualDoModo(raiz, estilo, corDaFicha, fundoDaFicha) {
  const modo = modoSis();
  delete raiz.dataset.swf;
  if (!temModoVisualProprio(modo)) return;
  const escolha = escolhaVisualDoModo(modo);
  const paleta = escolha.pal ? paletaDoModo(modo, escolha.pal) : null;
  if (paleta && !corDaFicha) {
    estilo.setProperty('--acc', paleta[3]);
    estilo.setProperty('--accInk', paleta[4]);
    estilo.setProperty('--sup', paleta[5]);
    estilo.setProperty('--gold', paleta[6]);
  }
  const fonte = escolha.fonte ? fonteDoModo(modo, escolha.fonte) : null;
  if (fonte) {
    fonteVem(fonte);
    estilo.setProperty('--ff', 'Ic,' + fonte[2]);
  }
  const fundo = fundoDaFicha || escolha.fundo || '';
  if (modo === 'cpr' && fundo && fundosDoModo('cpr').some(z => z[0] === fundo)) raiz.dataset.cpf = fundo;
  if (modo === 'sw5e' && fundo && FUNDOS_DO_SW5E.some(z => z[0] === fundo)) raiz.dataset.swf = fundo;
}

/* a seção da Conta: paletas como cartões com as cores de cada uma, fundos e letras dos títulos */
function visualDoModoHTML() {
  const modo = modoSis();
  const S = sistemaAtual();
  const escolha = escolhaVisualDoModo(modo);
  const cartoes = PALETAS_DOS_MODOS[modo]
    .map(([chave, nome, frase, acc, tinta, sup, gold]) => {
      const marcada = (escolha.pal || '') === chave;
      return (
        `<button class="vmpal${marcada ? ' on' : ''}" data-a="pfsis" data-k="pal" data-v="${chave}" aria-pressed="${marcada}" ` +
        `style="--p-acc:${acc};--p-ink:${tinta};--p-sup:${sup};--p-gold:${gold}">` +
        `<span class="vmcores" aria-hidden="true"><i></i><i></i><i></i></span><b>${esc(nome)}</b><small>${esc(frase)}</small></button>`
      );
    })
    .join('');
  const chip = (chaveCampo, chave, nome, estiloExtra = '') =>
    `<button class="chip${(escolha[chaveCampo] || '') === chave ? ' on' : ''}" data-a="pfsis" data-k="${chaveCampo}" data-v="${chave}" ` +
    `aria-pressed="${(escolha[chaveCampo] || '') === chave}"${estiloExtra ? ` style="${estiloExtra}"` : ''}>${esc(nome)}</button>`;
  const fundos = fundosDoModo(modo)
    .map(([chave, nome]) => chip('fundo', chave, nome))
    .join('');
  const fontes = FONTES_DOS_MODOS[modo].map(([chave, nome, familia]) => chip('fonte', chave, nome, `font-family:${familia.replace(/"/g, "'")}`)).join('');
  const textoPaleta = modo === 'cpr' ? 'De que lado da Rua você está?' : 'A que lado da galáxia você serve?';
  return (
    `<h3>Visual do ${esc(S.nome)}</h3><p class="mute cdica">${textoPaleta} Vale nas telas do ${esc(S.nome)}; ` +
    `uma ficha com cor ou fundo próprios continua com os dela.</p>` +
    `<div class="vmpals vm-${modo}">${cartoes}</div>` +
    `<label class="csep">Fundo</label><div class="chips">${fundos}</div>` +
    `<label class="csep">Letras dos títulos</label><div class="chips">${fontes}</div>` +
    (Object.keys(escolha).length ? '<button class="btn ghost sm csep" data-a="pfsisreset">Voltar ao visual padrão</button>' : '')
  );
}

Object.assign(act, {
  pfsis(botao) {
    const modo = modoSis();
    if (!temModoVisualProprio(modo)) return;
    const { k: campo, v: valor } = botao.dataset;
    const escolha = { ...escolhaVisualDoModo(modo) };
    if (valor) escolha[campo] = valor;
    else delete escolha[campo];
    PF.temaSis = { ...(PF.temaSis || {}), [modo]: escolha };
    PFsalva();
    renderConta();
  },
  pfsisreset() {
    const modo = modoSis();
    const outros = { ...(PF.temaSis || {}) };
    delete outros[modo];
    PF.temaSis = outros;
    PFsalva();
    renderConta();
  }
});
