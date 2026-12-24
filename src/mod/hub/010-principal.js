/* ================= HUB: PÁGINA PRINCIPAL (módulo) =================
   A página principal universal da Forja, acima dos três sistemas. A base (src/app/30-telas/015-hub.js) cuida da rota
   e chama desenhaHub(). Desenho: docs/superpowers/specs/2026-12-23-hub-design.md */

/* aviso rápido no canto (o toast2 antigo diz "Descanso" no título) */
const avisoHub = texto => mostraRolagem({ label: 'A Forja', total: '✓', det: esc(texto) });

/* símbolo de cada sistema (traço, herda a cor de --cor): d20 do D&D, holocron do SW5e, d10 do Cyberpunk */
const HUB_SIMBOLO = {
  dnd:
    `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">` +
    `<path d="M32 4 56.2 18v28L32 60 7.8 46V18Z"/><path d="M32 15 47 41H17Z"/>` +
    `<path d="M32 4v11M56.2 18 47 41M7.8 18 17 41M32 60V41M17 41 7.8 46M47 41l9.2 5" stroke-opacity=".6"/></svg>`,
  sw5e:
    `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">` +
    `<path d="M32 4 58 32 32 60 6 32Z"/><path d="M32 16 46 32 32 48 18 32Z"/>` +
    `<path d="M32 4v12M58 32H46M32 60V48M6 32h12" stroke-opacity=".6"/>` +
    `<circle cx="32" cy="32" r="3.5" fill="currentColor"/></svg>`,
  cpr:
    `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">` +
    `<path d="M32 4 58 26 32 60 6 26Z"/><path d="M6 26 32 34 58 26M32 34v26" stroke-opacity=".6"/>` +
    `<path d="M32 4 20 30M32 4l12 26" stroke-opacity=".35"/></svg>`
};

/* as mesas de todos os sistemas (mesaListaPuxa, na base da mesa) */
function hubSemMesas() {
  if (!window.NUVEM || !window.NUVEM.url) return 'As mesas funcionam no site com contas. Esta versão não tem banco conectado.';
  if (!SUPABASE || !usuarioLogado) return 'entrar';
  if (minhasMesas === null) return 'Carregando suas mesas…';
  if (!minhasMesas.length) return 'Você ainda não está em nenhuma mesa. Crie a sua ou entre com o código que o mestre mandou.';
  return '';
}

/* a mesa em destaque: a aberta agora ou a mais recente */
function hubMesaEmDestaque() {
  if (hubSemMesas() || !minhasMesas.length) return null;
  return (SESSAO && minhasMesas.find(x => x.id === SESSAO.id)) || minhasMesas[0];
}

/* a luz do fundo tem a cor do sistema da mesa em destaque; sem mesa, o laranja da forja */
function marcaLuzDoHub() {
  const fundo = $('#hubFundo'),
    mesa = hubMesaEmDestaque();
  if (mesa) fundo.dataset.s = mundoDaMesa(mesa);
  else delete fundo.dataset.s;
}

function hubContinuaHTML() {
  const mesa = hubMesaEmDestaque();
  if (!mesa) return '';
  const sistema = mundoDaMesa(mesa);
  const aberta = !!SESSAO && SESSAO.id === mesa.id;
  return (
    `<button class="hubContinua" data-s="${sistema}" data-a="sesvolta" data-v="${esc(mesa.id)}"><span>` +
    `<small>${aberta ? 'Você está nesta mesa' : 'Continue de onde parou'}</small>` +
    `<h3>${esc(mesa.nome || 'Mesa')}</h3>` +
    `<span class="hubIr">${aberta ? 'Voltar à mesa' : 'Entrar na mesa'}</span></span>${HUB_SIMBOLO[sistema]}</button>`
  );
}

function hubMesasHTML() {
  const falta = hubSemMesas();
  if (falta === 'entrar') return '<p class="hubVazio">Entre na sua conta para ver as mesas de todos os sistemas num lugar só.</p>';
  if (falta) return `<p class="hubVazio">${esc(falta)}</p>`;
  return `<div class="hubMesas">${minhasMesas.map(hubMesaHTML).join('')}</div>`;
}

function hubMesaHTML(mesa) {
  const sistema = mundoDaMesa(mesa);
  const papel = mesa.souMestre ? 'você mestra' : 'você joga';
  const aberta = !!SESSAO && SESSAO.id === mesa.id;
  return (
    `<div class="hubMesaLinha">` +
    `<button class="hubMesa" data-s="${sistema}" data-a="sesvolta" data-v="${esc(mesa.id)}"><i></i><span>` +
    `<b>${esc(mesa.nome || 'Mesa')}</b><small>${esc(SISTEMAS[sistema].nome)}, ${papel}</small></span>` +
    `<em>${aberta ? 'Voltar' : 'Entrar'}</em></button>` +
    // o mestre anuncia a mesa (070-mesas-abertas.js)
    (mesa.souMestre ? `<button class="hubMesaAnuncio" data-a="mesaanuncio" data-v="${esc(mesa.id)}" title="Deixar pública e anunciar">Anunciar</button>` : '') +
    '</div>'
  );
}

/* quantas fichas a pessoa tem em cada sistema */
function hubFichasPorSistema() {
  const conta = { dnd: 0, sw5e: 0, cpr: 0 };
  Object.values(fichas).forEach(f => {
    if (f.deleted || f.id === ID_SO_LEITURA || (f.dono && f.dono !== meuId)) return;
    const sistema = mundoDe(f);
    if (sistema in conta) conta[sistema]++;
  });
  return conta;
}

const HUB_MUNDO_LINHA = { dnd: 'Fantasia de 2014 e 2024', sw5e: 'Star Wars nas regras do 5e', cpr: 'Night City, 2045' };

function hubMundosHTML() {
  const conta = hubFichasPorSistema();
  const fichasTx = n => n + (n > 1 ? ' personagens' : ' personagem');
  return ['dnd', 'sw5e', 'cpr']
    .map(s => {
      const linha = conta[s] ? fichasTx(conta[s]) : HUB_MUNDO_LINHA[s];
      return (
        `<button class="hubMundo" data-s="${s}" data-a="hubsis" data-v="${s}">${HUB_SIMBOLO[s]}<span>` +
        `<b>${esc(SISTEMAS[s].nome)}</b><small>${esc(linha)}</small></span></button>`
      );
    })
    .join('');
}

function hubNovidadeHTML() {
  const nova = (novidadesLidas || []).find(x => x && x.v <= APP_VER);
  if (!nova) return '';
  return `<div class="hubVidro hubNovidade"><span>Novidade: <b>${esc(nova.titulo || '')}</b></span><a href="#novidades">Ver o que mudou</a></div>`;
}

function desenhaHub() {
  // mesaListaPuxa fica na base (20-mesa/010-sessao.js): não precisa baixar o módulo da mesa só para listar
  if (SUPABASE && usuarioLogado && Date.now() - relogioDaLista > (minhasMesas === null ? 1500 : 60000)) {
    mesaListaPuxa().then(() => view === 'hub' && desenhaHub());
  }
  const nome = usuarioLogado ? meuApelido() : '';
  const continua = hubContinuaHTML();
  marcaLuzDoHub();
  // um só botão cheio na página: entrar na mesa em destaque ou, para quem ainda não tem mesa, criar a primeira
  $('#v-hub').innerHTML =
    `<header class="hubTopo"><div><h1>${nome ? 'Olá, ' + esc(nome) + '.' : 'Bem-vindo à Forja.'}</h1>` +
    `<p>Suas mesas, seus mundos e quem joga com você, num lugar só.</p></div><div class="hubAcoes">` +
    `<button class="btn ${continua ? 'hubSec' : 'hubPri'}" data-a="hubcriar">Criar mesa</button>` +
    `<button class="btn hubSec" data-a="hubcodigo">Entrar com código</button></div></header>${continua}` +
    // os mundos logo abaixo: é por eles que se chega às fichas e às mesas de cada sistema
    `<section class="hubMundosTopo" aria-label="Mundos"><h2 class="hubTitulo2">Seus mundos</h2>` +
    `<div class="hubMundos hubMundosFaixa">${hubMundosHTML()}</div></section>` +
    '<div class="hubGrade"><div>' +
    pedidosMesaHTML() +
    `<section class="hubVidro hubSecao"><h2>Suas mesas</h2><p>De todos os sistemas.</p>${hubMesasHTML()}</section>` +
    mesasAbertasHTML() +
    '</div><div>' +
    amigosHTML() +
    '</div></div>' +
    `<div class="hubFala">${faleHTML()}${hubApoioHTML()}</div>` +
    hubNovidadeHTML();
  confereDev();
  if (!novidadesLidas) hubPuxaNovidades();
}

/* a faixa de novidades usa o mesmo novidades.json da tela de Novidades (60-acoes/030) */
async function hubPuxaNovidades() {
  try {
    const resposta = await fetch('novidades.json?v=' + APP_VER, { cache: 'no-cache' });
    const lista = resposta.ok ? await resposta.json() : null;
    if (!Array.isArray(lista) || novidadesLidas) return;
    novidadesLidas = lista;
    if (view === 'hub') desenhaHub();
  } catch (e) {
    /* sem novidades, a faixa simplesmente não aparece */
  }
}

/* criar mesa: escolhe o sistema numa caixa e vai para as mesas daquele sistema */
function hubEscolheSistema(depois) {
  abreJanela(
    `<h3>Em qual sistema?</h3><p class="mute">A mesa nasce nele e só aceita personagens dele.</p><div class="hubMundos">` +
      ['dnd', 'sw5e', 'cpr']
        .map(
          s =>
            `<button class="hubMundo" data-s="${s}" data-a="${depois}" data-v="${s}">${HUB_SIMBOLO[s]}<span>` +
            `<b>${esc(SISTEMAS[s].nome)}</b><small>${esc(HUB_MUNDO_LINHA[s])}</small></span></button>`
        )
        .join('') +
      `</div>`
  );
}

Object.assign(act, {
  /* criar mesa: escolhe o sistema numa caixa e vai para as mesas daquele sistema */
  hubcriar(botao) {
    if (!botao.dataset.v) return hubEscolheSistema('hubcriar');
    fechaJanela();
    poeModo(botao.dataset.v);
    vaiPara('sessoes');
  },
  hubcodigo() {
    vaiPara('sessoes');
  }
});
