/* ================= FALE COM A FORJA: SUGESTÕES E RELATOS DE BUG (hub, etapa 2) =================
   Quem tem conta envia uma sugestão ou um bug (tabela sugestoes, banco/2026-12-23_sugestoes.sql) e vê as respostas.
   O dono do site (eh_dev() no banco) vê todas, responde e marca o estado, no "Painel do dev". */

const TIPO_TX = { sugestao: 'Sugestão', bug: 'Bug' };
const ESTADO_TX = { nova: 'Enviada', lida: 'Lida', feita: 'Feita', recusada: 'Não vai entrar' };
const fale = { minhas: null, souDev: null, todas: null, filtro: 'nova' };

/* o que ajuda a achar um bug, juntado sozinho: versão, tela, sistema, aparelho e tamanho da janela */
function contextoDoRelato() {
  return {
    versao: APP_VER,
    tela: fale.telaAnterior || view,
    sistema: modoDoSite(),
    navegador: navigator.userAgent.slice(0, 300),
    janela: innerWidth + '×' + innerHeight,
    toque: matchMedia('(pointer:coarse)').matches
  };
}

function faleHTML() {
  return (
    `<section class="hubVidro hubSecao"><h2>Fale com a Forja</h2>` +
    `<p>Teve uma ideia ou achou algo errado? Conte aqui. Eu leio tudo e respondo por aqui mesmo.</p><div class="hubConta">` +
    `<button class="btn hubSec" data-a="falenova" data-v="sugestao">Dar uma sugestão</button>` +
    `<button class="btn hubSec" data-a="falenova" data-v="bug">Relatar um bug</button>` +
    (usuarioLogado ? '<button class="btn hubSec" data-a="faleminhas">O que eu enviei</button>' : '') +
    (fale.souDev ? '<button class="btn hubSec" data-a="faledev">Painel do dev' + (doacoes.esperando ? ` (${doacoes.esperando})` : '') + '</button>' : '') +
    `</div></section>`
  );
}

/* o dev vê o botão do painel: pergunta ao banco uma vez por sessão */
async function confereDev() {
  if (fale.souDev !== null || !SUPABASE || !usuarioLogado) return;
  try {
    const resposta = await SUPABASE.rpc('eh_dev');
    fale.souDev = resposta.data === true;
    if (fale.souDev) await contaDoacoes(); // aparece no botão do Painel (035)
  } catch (e) {
    fale.souDev = false;
  }
  if (fale.souDev && view === 'hub') desenhaHub();
}

function formularioHTML(tipo) {
  const bug = tipo === 'bug';
  return (
    `<h3>${bug ? 'Relatar um bug' : 'Dar uma sugestão'}</h3><div class="seg" role="group" aria-label="Tipo">` +
    `<button data-a="falenova" data-v="sugestao" class="${bug ? '' : 'on'}">Sugestão</button>` +
    `<button data-a="falenova" data-v="bug" class="${bug ? 'on' : ''}">Bug</button></div><label for="fale-tx">` +
    (bug ? 'O que aconteceu? O que você esperava que acontecesse?' : 'Qual é a sua ideia?') +
    `</label><textarea id="fale-tx" rows="6" maxlength="4000" placeholder="` +
    (bug ? 'Ex.: abri a ficha do meu bardo, toquei em Magias e a lista ficou vazia.' : 'Ex.: poder marcar no mapa onde cada jogador está olhando.') +
    `"></textarea>` +
    (bug ? '<p class="mute" style="font-size:14px">Junto vão a versão do site, a tela em que você estava e o tipo de aparelho.</p>' : '') +
    `<input type="hidden" id="fale-tipo" value="${tipo}"><p id="fale-msg" class="mute" role="status"></p>` +
    `<div class="row" style="gap:8px;justify-content:flex-end">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="faleenvia">Enviar</button></div>`
  );
}

async function enviaRelato() {
  const texto = ($('#fale-tx').value || '').trim();
  const tipo = $('#fale-tipo').value;
  const aviso = $('#fale-msg');
  if (texto.length < 5) {
    aviso.textContent = 'Escreva um pouco mais, para eu entender.';
    return;
  }
  if (!SUPABASE || !usuarioLogado) {
    aviso.textContent = 'Entre na sua conta para enviar: assim eu consigo te responder.';
    return;
  }
  aviso.textContent = 'Enviando…';
  const resposta = await SUPABASE.from('sugestoes').insert({ tipo, texto, contexto: tipo === 'bug' ? contextoDoRelato() : { versao: APP_VER } });
  if (resposta.error) {
    aviso.textContent = /Muitos envios/.test(resposta.error.message)
      ? 'Muitos envios seguidos. Tente de novo daqui a pouco.'
      : 'Não deu para enviar agora. Confira a conexão e tente de novo.';
    return;
  }
  fale.minhas = null;
  fechaJanela();
  avisoHub(tipo === 'bug' ? 'Bug enviado. Obrigado por avisar!' : 'Sugestão enviada. Obrigado!');
}

const dataCurta = quando => new Date(quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });

function relatoHTML(relato, doDev) {
  const quem =
    doDev && relato.contexto ? ` · versão ${esc(relato.contexto.versao || '?')}${relato.contexto.tela ? ', tela ' + esc(relato.contexto.tela) : ''}` : '';
  return (
    `<article class="faleItem" data-estado="${relato.estado}">` +
    `<header><b>${TIPO_TX[relato.tipo]}</b><small>${dataCurta(relato.criada)}${quem}</small>` +
    `<span class="faleEstado">${ESTADO_TX[relato.estado]}</span></header><p>${esc(relato.texto)}</p>` +
    (relato.resposta ? `<blockquote><b>Resposta da Forja</b>${esc(relato.resposta)}</blockquote>` : '') +
    (doDev
      ? `<textarea rows="2" data-resposta="${relato.id}" placeholder="Responder…">${esc(relato.resposta || '')}</textarea>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap">` +
        ['lida', 'feita', 'recusada']
          .map(
            estado =>
              `<button class="btn sm${relato.estado === estado ? ' pri' : ''}" data-a="faleresponde" data-v="${relato.id}"` +
              ` data-k="${estado}">${ESTADO_TX[estado]}</button>`
          )
          .join('') +
        `</div>`
      : '') +
    `</article>`
  );
}

async function abreMinhas() {
  abreJanela('<h3>O que eu enviei</h3><p class="mute">Carregando…</p>');
  const resposta = await SUPABASE.from('sugestoes').select('*').eq('user_id', usuarioLogado.id).order('criada', { ascending: false }).limit(50);
  fale.minhas = resposta.data || [];
  const lista = fale.minhas.length ? fale.minhas.map(r => relatoHTML(r, false)).join('') : '<p class="mute">Você ainda não enviou nada.</p>';
  abreJanela(`<h3>O que eu enviei</h3><div class="faleLista">${lista}</div>`);
}

/* aba "Sugestões" do Painel do dev (as outras abas ficam em 050-painel-dev.js) */
async function abaSugestoes() {
  let consulta = SUPABASE.from('sugestoes').select('*').order('criada', { ascending: false }).limit(200);
  if (fale.filtro !== 'todas') consulta = consulta.eq('estado', fale.filtro);
  const resposta = await consulta;
  fale.todas = resposta.data || [];
  const filtros = ['nova', 'lida', 'feita', 'recusada', 'todas']
    .map(f => `<button data-a="falefiltro" data-v="${f}" class="${fale.filtro === f ? 'on' : ''}">${f === 'todas' ? 'Todas' : ESTADO_TX[f]}</button>`)
    .join('');
  const lista = fale.todas.length ? fale.todas.map(r => relatoHTML(r, true)).join('') : '<p class="mute">Nada por aqui.</p>';
  return `<div class="seg" role="group" aria-label="Filtro">${filtros}</div><div class="faleLista">${lista}</div>`;
}

async function responde(id, estado) {
  const campo = $(`[data-resposta="${id}"]`);
  const texto = campo ? campo.value.trim() : '';
  const mudanca = { estado, ...(texto ? { resposta: texto, respondida: new Date().toISOString() } : {}) };
  const resposta = await SUPABASE.from('sugestoes').update(mudanca).eq('id', id);
  if (resposta.error) return avisoHub('Não deu para salvar a resposta.');
  avisoHub('Resposta salva.');
  abrePainelDev();
}

Object.assign(act, {
  falenova(botao) {
    if (!$('#fale-tx')) fale.telaAnterior = view;
    const texto = $('#fale-tx') ? $('#fale-tx').value : '';
    abreJanela(formularioHTML(botao.dataset.v));
    $('#fale-tx').value = texto;
  },
  faleenvia() {
    enviaRelato();
  },
  faleminhas() {
    abreMinhas();
  },
  faledev() {
    abrePainelDev();
  },
  falefiltro(b) {
    fale.filtro = b.dataset.v;
    abrePainelDev();
  },
  faleresponde(b) {
    responde(+b.dataset.v, b.dataset.k);
  }
});
