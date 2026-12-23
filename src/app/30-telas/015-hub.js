/* ================= HUB: APRESENTAÇÃO E PÁGINA PRINCIPAL =================
   #entrada: apresentação para quem chega pela primeira vez (o conteúdo fixo está em pagina.html).
   #hub: página principal universal, acima dos três sistemas: as mesas de todos eles, as portas para cada sistema,
   criar mesa, apoiar e novidades. Desenho: docs/superpowers/specs/2026-12-23-hub-design.md */

function renderEntrada() {
  // o conteúdo é fixo (pagina.html); só as brasas precisam saber que a tela mudou
  brIni();
}

/* símbolo de cada sistema (traço, herda a cor de --cor): d20 do D&D, holocron do SW5e, d10 do Cyberpunk */
const HUB_SIMBOLO = {
  dnd:
    '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M32 4 56.2 18v28L32 60 7.8 46V18Z"/>' +
    '<path d="M32 15 47 41H17Z"/><path d="M32 4v11M56.2 18 47 41M7.8 18 17 41M32 60V41M17 41 7.8 46M47 41l9.2 5" stroke-opacity=".6"/></svg>',
  sw5e:
    '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M32 4 58 32 32 60 6 32Z"/>' +
    '<path d="M32 16 46 32 32 48 18 32Z"/><path d="M32 4v12M58 32H46M32 60V48M6 32h12" stroke-opacity=".6"/><circle cx="32" cy="32" r="3.5" fill="currentColor"/></svg>',
  cpr:
    '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M32 4 58 26 32 60 6 26Z"/>' +
    '<path d="M6 26 32 34 58 26M32 34v26" stroke-opacity=".6"/><path d="M32 4 20 30M32 4l12 26" stroke-opacity=".35"/></svg>'
};

/* as mesas de todos os sistemas, guardadas pela mesa (sesListaPuxa, no módulo da mesa) */
function hubSemMesas() {
  if (!window.NUVEM || !window.NUVEM.url) return 'As mesas funcionam no site com contas. Esta versão não tem banco conectado.';
  if (!SB || !SBuser) return 'entrar';
  if (sesLista === null) return 'Carregando suas mesas…';
  if (!sesLista.length) return 'Você ainda não está em nenhuma mesa. Crie a sua ou entre com o código que o mestre mandou.';
  return '';
}

/* a mesa em destaque: a aberta agora ou a mais recente */
function hubContinuaHTML() {
  if (hubSemMesas() || !sesLista.length) return '';
  const mesa = (SES && sesLista.find(x => x.id === SES.id)) || sesLista[0];
  const sistema = sesMundo(mesa);
  const aberta = !!SES && SES.id === mesa.id;
  return (
    `<button class="hubContinua" data-s="${sistema}" data-a="sesvolta" data-v="${esc(mesa.id)}">` +
    `<span><small>${aberta ? 'Você está nesta mesa' : 'Continue de onde parou'}</small><h3>${esc(mesa.nome || 'Mesa')}</h3>` +
    `<span class="hubIr">${aberta ? 'Voltar à mesa' : 'Entrar na mesa'}</span></span>${HUB_SIMBOLO[sistema]}</button>`
  );
}

function hubMesasHTML() {
  const falta = hubSemMesas();
  if (falta === 'entrar') return '<p class="hubVazio">Entre na sua conta para ver as mesas de todos os sistemas num lugar só.</p>';
  if (falta) return `<p class="hubVazio">${esc(falta)}</p>`;
  return '<div class="hubMesas">' + sesLista.map(hubMesaHTML).join('') + '</div>';
}

function hubMesaHTML(mesa) {
  const sistema = sesMundo(mesa);
  const papel = mesa.souMestre ? 'você mestra' : 'você joga';
  const aberta = !!SES && SES.id === mesa.id;
  return (
    `<button class="hubMesa" data-s="${sistema}" data-a="sesvolta" data-v="${esc(mesa.id)}"><i></i>` +
    `<span><b>${esc(mesa.nome || 'Mesa')}</b><small>${esc(SISTEMAS[sistema].nome)}, ${papel}</small></span>` +
    `<em>${aberta ? 'Voltar' : 'Entrar'}</em></button>`
  );
}

/* quantas fichas a pessoa tem em cada sistema */
function hubFichasPorSistema() {
  const conta = { dnd: 0, sw5e: 0, cpr: 0 };
  Object.values(fichas).forEach(f => {
    if (f.deleted || f.id === RO_ID || (f.dono && f.dono !== ME)) return;
    const sistema = mundoDe(f);
    if (sistema in conta) conta[sistema]++;
  });
  return conta;
}

const HUB_MUNDO_LINHA = { dnd: 'Fantasia de 2014 e 2024', sw5e: 'Star Wars nas regras do 5e', cpr: 'Night City, 2045' };

function hubMundosHTML() {
  const conta = hubFichasPorSistema();
  const fichasTx = n => n + (n > 1 ? ' fichas' : ' ficha');
  return ['dnd', 'sw5e', 'cpr']
    .map(s => {
      const linha = conta[s] ? fichasTx(conta[s]) : HUB_MUNDO_LINHA[s];
      return `<button class="hubMundo" data-s="${s}" data-a="hubsis" data-v="${s}">${HUB_SIMBOLO[s]}<span><b>${esc(SISTEMAS[s].nome)}</b><small>${esc(linha)}</small></span></button>`;
    })
    .join('');
}

/* o que vem por aí no hub (etapas 2 a 5 do desenho) */
function hubComunidadeHTML() {
  return (
    '<section class="hubVidro hubSecao hubComunidade"><h2>Comunidade</h2><p>Chegando nas próximas versões.</p><ul>' +
    '<li><span>👥</span><span><b>Amigos</b>: adicione pelo código de amizade e veja quem está online.</span></li>' +
    '<li><span>💬</span><span><b>Mensagens</b>: converse direto com quem joga com você.</span></li>' +
    '<li><span>🗺</span><span><b>Mesas abertas</b>: procure grupo por sistema, dia, horário e nível.</span></li>' +
    '</ul></section>'
  );
}

/* doação: só aparece quando houver chave Pix configurada (window.FORJA_PIX = {chave, nome, cidade}) */
function hubApoioHTML() {
  if (!window.FORJA_PIX || !window.FORJA_PIX.chave) return '';
  return (
    '<section class="hubVidro hubSecao"><h2>Apoiar a Forja</h2><p>A Forja é feita por uma pessoa só, nas horas vagas. ' +
    'Um Pix de qualquer valor ajuda a manter o site no ar e crescendo.</p>' +
    '<button class="btn hubPri" data-a="hubpix">Apoiar com Pix</button></section>'
  );
}

function hubNovidadeHTML() {
  const nova = (NOV || []).find(x => x && x.v <= APP_VER);
  if (!nova) return '';
  return `<div class="hubVidro hubNovidade"><span>Novidade: <b>${esc(nova.titulo || '')}</b></span><a href="#novidades">Ver o que mudou</a></div>`;
}

function renderHub() {
  if (SB && SBuser && typeof carregaMesa === 'function' && (sesLista === null || Date.now() - sesListaT > 60000)) {
    carregaMesa().then(() => window.sesListaPuxa().then(() => view === 'hub' && renderHub()));
  }
  const nome = SBuser ? sesNick() : '';
  $('#v-hub').innerHTML =
    '<header class="hubTopo"><div>' +
    `<h1>${nome ? 'Olá, ' + esc(nome) + '.' : 'Bem-vindo à Forja.'}</h1><p>Suas mesas, seus mundos e quem joga com você, num lugar só.</p></div>` +
    '<div class="hubAcoes"><button class="btn hubPri" data-a="hubcriar">Criar mesa</button>' +
    '<button class="btn hubSec" data-a="hubcodigo">Entrar com código</button></div></header>' +
    '<div class="hubGrade"><div>' +
    hubContinuaHTML() +
    `<section class="hubVidro hubSecao"><h2>Suas mesas</h2><p>De todos os sistemas.</p>${hubMesasHTML()}</section>` +
    '</div><div>' +
    `<section class="hubVidro hubSecao"><h2>Mundos</h2><p>Abra um sistema para ver as fichas e mesas dele.</p><div class="hubMundos">${hubMundosHTML()}</div></section>` +
    hubComunidadeHTML() +
    hubApoioHTML() +
    '</div></div>' +
    hubNovidadeHTML();
  brIni(); // desliga o fundo animado do sistema (brasas, chuva, estrelas): aqui o fundo é o #hubFundo
  if (!NOV) hubPuxaNovidades();
}

/* a faixa de novidades usa o mesmo novidades.json da tela de Novidades (60-acoes/030) */
async function hubPuxaNovidades() {
  try {
    const resposta = await fetch('novidades.json?v=' + APP_VER, { cache: 'no-cache' });
    const lista = resposta.ok ? await resposta.json() : null;
    if (!Array.isArray(lista) || NOV) return;
    NOV = lista;
    if (view === 'hub') renderHub();
  } catch (e) {
    /* sem novidades, a faixa simplesmente não aparece */
  }
}

/* criar mesa: escolhe o sistema numa caixa e vai para as mesas daquele sistema */
function hubEscolheSistema(depois) {
  modal(
    '<h3>Em qual sistema?</h3><p class="mute">A mesa nasce nele e só aceita personagens dele.</p><div class="hubMundos">' +
      ['dnd', 'sw5e', 'cpr']
        .map(
          s =>
            `<button class="hubMundo" data-s="${s}" data-a="${depois}" data-v="${s}">${HUB_SIMBOLO[s]}<span><b>${esc(SISTEMAS[s].nome)}</b><small>${esc(HUB_MUNDO_LINHA[s])}</small></span></button>`
        )
        .join('') +
      '</div>'
  );
}

Object.assign(act, {
  /* "Começar a forjar": quem tem conta vai à página principal; quem não tem vê a caixa de entrar/criar conta */
  forjar() {
    if (SBuser) return go('hub');
    if (SB) return loginTela();
    go('hub');
  },
  hubsis(b) {
    poeModo(b.dataset.v);
    go('inicio');
  },
  hubcriar(b) {
    if (!b.dataset.v) return hubEscolheSistema('hubcriar');
    closeModal();
    poeModo(b.dataset.v);
    go('sessoes');
  },
  hubcodigo() {
    go('sessoes');
  }
});
