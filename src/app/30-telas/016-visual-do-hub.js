/* ================= VISUAL DO HUB =================
   O hub (página principal, 015) tem identidade própria, acima dos três sistemas. As telas que se abrem a partir dele
   (Novidades e Conta) seguem o mesmo visual, em vez de cair no estilo do D&D, do SW5e ou do Cyberpunk.
   - body[data-forja] liga o visual (25-hub.css); vale no hub e nas Novidades/Conta abertas a partir dele.
   - A pessoa personaliza na Conta (aberta pelo hub): paleta, fundo e letras, guardados em PERFIL.temaHub = {pal, fundo, fonte}
     (vai junto com o perfil, sem mudar o banco). */

/* paletas: [chave, nome, frase, destaque, tinta sobre o destaque, luz 1, luz 2, luz 3, fundo] */
const HUB_PALETAS = [
  ['', 'Forja', 'O laranja da forja e a luz do sistema da sua mesa.', '#ff8a3d', '#1d0d02', '#ef5a6f', '#f2c14e', '#2fe6de', '#121126'],
  ['arcano', 'Arcano', 'Violeta de magia e rosa de runa.', '#a78bfa', '#140a2b', '#8b5cf6', '#ec4899', '#60a5fa', '#120f26'],
  ['oceano', 'Oceano', 'Azul de mar fundo e verde de recife.', '#38bdf8', '#03121c', '#0ea5e9', '#2dd4bf', '#6366f1', '#0b1424'],
  ['floresta', 'Floresta', 'Verde de mata e dourado de clareira.', '#4ade80', '#04140a', '#22c55e', '#facc15', '#14b8a6', '#0d1a14'],
  ['brasa', 'Brasa', 'Laranja e vermelho de fogo aceso.', '#ff6b35', '#1a0700', '#f97316', '#ef4444', '#fbbf24', '#1a0f0c'],
  ['boreal', 'Aurora boreal', 'Verde-água e lilás de céu polar.', '#5eead4', '#03141a', '#34d399', '#a78bfa', '#38bdf8', '#0c1222']
];
const HUB_FUNDOS = [
  ['', 'Luz que se move'],
  ['calmo', 'Luz parada'],
  ['grade', 'Grade de mapa'],
  ['liso', 'Liso']
];
/* letras dos títulos: [chave, nome, família CSS, família do Google Fonts] */
const HUB_FONTES = [
  ['', 'Bricolage (padrão)', "'Bricolage Grotesque',Manrope,system-ui,sans-serif"],
  ['epica', 'Épica', "'Cinzel',Georgia,serif"],
  ['espacial', 'Espacial', "'Space Grotesk',system-ui,sans-serif", 'Space+Grotesk:wght@500;700'],
  ['classica', 'Clássica', "'Fraunces',Georgia,serif", 'Fraunces:opsz,wght@9..144,600;9..144,800'],
  ['simples', 'Simples', 'Manrope,system-ui,sans-serif']
];

let contextoDaForja = false;

/* chamada pela rota (010) depois de escolher a tela: diz se a tela está no visual do hub */
function marcaContextoDaForja(tela) {
  if (tela === 'entrada' || tela === 'hub') contextoDaForja = true;
  else if (tela !== 'novidades' && tela !== 'conta') contextoDaForja = false;
  // o visitante vê as Novidades no visual da apresentação (body[data-visitante], 015), não no do hub
  const noHub = tela === 'hub' || ((tela === 'novidades' || tela === 'conta') && contextoDaForja && !visitante);
  if (noHub) document.body.dataset.forja = '1';
  else delete document.body.dataset.forja;
  aplicaVisualDoHub();
  if (tela === 'novidades' && (visitante || noHub)) iniciaFundo(); // brasas atrás das Novidades do visitante; fora dele, desliga
}

function escolhaVisualDoHub() {
  const escolha = PERFIL.temaHub;
  return escolha && typeof escolha === 'object' ? escolha : {};
}

const VARIAVEIS_DO_HUB = ['--hubForja', '--acc', '--accInk', '--luz1', '--hubBg', '--bg', '--hubTit', '--ff'];

/* põe no <body> as cores, o fundo e as letras escolhidos (ou tira, fora do hub) */
function aplicaVisualDoHub() {
  const corpo = document.body;
  const estilo = corpo.style;
  if (!corpo.dataset.forja) {
    VARIAVEIS_DO_HUB.forEach(v => estilo.removeProperty(v));
    delete corpo.dataset.hubf;
    delete corpo.dataset.hubparado;
    return;
  }
  const escolha = escolhaVisualDoHub();
  const paleta = HUB_PALETAS.find(p => p[0] === (escolha.pal || '')) || HUB_PALETAS[0];
  const [, , , destaque, tinta, luz1, , , fundo] = paleta;
  estilo.setProperty('--hubForja', destaque);
  estilo.setProperty('--acc', destaque);
  estilo.setProperty('--accInk', tinta);
  // na paleta da Forja a luz é a do sistema da mesa em destaque (#hubFundo[data-s]); as outras paletas trazem a sua
  if (paleta[0]) estilo.setProperty('--luz1', luz1);
  else estilo.removeProperty('--luz1');
  estilo.setProperty('--hubBg', fundo);
  estilo.setProperty('--bg', fundo);
  const fonte = HUB_FONTES.find(f => f[0] === (escolha.fonte || '')) || HUB_FONTES[0];
  carregaFonte(fonte);
  estilo.setProperty('--hubTit', fonte[2]);
  estilo.setProperty('--ff', 'Ic,' + fonte[2]);
  if (escolha.fundo && HUB_FUNDOS.some(f => f[0] === escolha.fundo)) corpo.dataset.hubf = escolha.fundo;
  else delete corpo.dataset.hubf;
  // o botão "efeitos de fundo" da Conta também para as luzes do hub
  if (fundoLigado()) delete corpo.dataset.hubparado;
  else corpo.dataset.hubparado = '1';
}

/* a seção da Conta quando aberta pelo hub: no lugar dos temas do sistema */
function visualDoHubHTML() {
  const escolha = escolhaVisualDoHub();
  const cartoes = HUB_PALETAS.map(([valor, nome, frase, destaque, tinta, luz1, luz2]) => {
    const on = (escolha.pal || '') === valor;
    return (
      `<button class="vmpal${on ? ' on' : ''}" data-a="pfhub" data-k="pal" data-v="${valor}" aria-pressed="${on}"` +
      ` style="--p-acc:${destaque};--p-ink:${tinta};--p-sup:${luz1};--p-gold:${luz2}">` +
      `<span class="vmcores" aria-hidden="true"><i></i><i></i><i></i></span><b>${esc(nome)}</b>` +
      `<small>${esc(frase)}</small></button>`
    );
  }).join('');
  const chips = (campo, lista, estiloDe) =>
    lista
      .map(item => {
        const [valor, nome] = item;
        const on = (escolha[campo] || '') === valor;
        const estiloExtra = estiloDe ? ` style="font-family:${estiloDe(item).replace(/"/g, "'")}"` : '';
        return (
          `<button class="chip${on ? ' on' : ''}" data-a="pfhub" data-k="${campo}" data-v="${valor}"` +
          ` aria-pressed="${on}"${estiloExtra}>${esc(nome)}</button>`
        );
      })
      .join('');
  HUB_FONTES.forEach(carregaFonte);
  return (
    `<h3>Visual do hub</h3>` +
    `<p class="mute cdica">Vale na página principal, nas Novidades e nesta página quando abertas por ela. Cada sistema` +
    ` continua com o visual dele.</p><div class="vmpals">${cartoes}</div><label class="csep">Fundo</label>` +
    `<div class="chips">${chips('fundo', HUB_FUNDOS)}</div><label class="csep">Letras dos títulos</label>` +
    `<div class="chips">${chips('fonte', HUB_FONTES, f => f[2])}</div>` +
    (Object.keys(escolha).length ? '<button class="btn ghost sm csep" data-a="pfhubreset">Voltar ao visual padrão</button>' : '')
  );
}

/* troca, na Conta já desenhada, as seções de tema do sistema pelas do hub */
function visualDoHubNaConta(el) {
  const temas = el.querySelector('.temas');
  const secao = temas && temas.closest('section');
  if (secao) secao.innerHTML = visualDoHubHTML();
  el.querySelectorAll('section.card').forEach(s => {
    const titulo = s.querySelector('h3');
    if (titulo && titulo.textContent.trim() === 'Ajuste fino') s.remove();
  });
  const titulos = [...el.querySelectorAll('section.card label')].find(l => l.textContent.trim() === 'Títulos');
  if (titulos) {
    const lista = titulos.nextElementSibling;
    if (lista && lista.classList.contains('chips')) lista.remove();
    titulos.remove();
  }
  const chaveBrasas = el.querySelector('[data-a=pftog][data-k=brasas]');
  if (chaveBrasas) {
    chaveBrasas.querySelector('b').textContent = 'Luz animada no fundo';
    chaveBrasas.querySelector('small').textContent = 'A luz que se move atrás do hub e as brasas da apresentação';
  }
}

Object.assign(act, {
  pfhub(botao) {
    const { k: campo, v: valor } = botao.dataset;
    const escolha = { ...escolhaVisualDoHub() };
    if (valor) escolha[campo] = valor;
    else delete escolha[campo];
    PERFIL.temaHub = escolha;
    guardaPerfil();
    aplicaVisualDoHub();
    desenhaConta();
  },
  pfhubreset() {
    delete PERFIL.temaHub;
    guardaPerfil();
    aplicaVisualDoHub();
    desenhaConta();
  }
});
