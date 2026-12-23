/* ================= HUB: APRESENTAÇÃO E PÁGINA PRINCIPAL =================
   #entrada: apresentação para quem chega pela primeira vez (o conteúdo fixo está em pagina.html).
   #hub: página principal universal, acima dos três sistemas: as mesas de todos eles, as portas para cada sistema,
   criar mesa, apoiar e novidades. Desenho: docs/superpowers/specs/2026-12-23-hub-design.md */

function renderEntrada() {
  // o conteúdo é fixo (pagina.html); só as brasas precisam saber que a tela mudou
  brIni();
}

/* as mesas de todos os sistemas, guardadas pela mesa (sesListaPuxa, no módulo da mesa) */
function hubMesasHTML() {
  if (!window.NUVEM || !window.NUVEM.url) return '<p>As mesas funcionam no site com contas. Esta versão não tem banco conectado.</p>';
  if (!SB || !SBuser) return '<p>Entre na sua conta para ver as suas mesas.</p><button class="btn sm hubBt" data-a="conta">Entrar</button>';
  if (sesLista === null) return '<p>Carregando suas mesas…</p>';
  if (!sesLista.length) return '<p>Você ainda não participa de nenhuma mesa. Crie uma ou entre com o código que o mestre mandou.</p>';
  return '<div class="hubMesas">' + sesLista.map(hubMesaHTML).join('') + '</div>';
}

function hubMesaHTML(mesa) {
  const sistema = sesMundo(mesa);
  const sigla = { dnd: 'D&D', sw5e: 'SW', cpr: 'RED' }[sistema] || '?';
  const papel = mesa.souMestre ? 'Você é o mestre' : 'Jogador';
  const aberta = !!SES && SES.id === mesa.id;
  return (
    `<button class="hubMesa" data-a="sesvolta" data-v="${esc(mesa.id)}"><span class="hubSis" data-s="${sistema}">${esc(sigla)}</span>` +
    `<span><b>${esc(mesa.nome || 'Mesa')}</b><small>${esc(SISTEMAS[sistema].nome)} · ${papel}</small></span>` +
    `<em>${aberta ? 'Voltar' : 'Entrar'}</em></button>`
  );
}

/* quantas fichas a pessoa tem em cada sistema (as portas mostram) */
function hubFichasPorSistema() {
  const conta = { dnd: 0, sw5e: 0, cpr: 0 };
  Object.values(fichas).forEach(f => {
    if (f.deleted || f.id === RO_ID || (f.dono && f.dono !== ME)) return;
    const sistema = mundoDe(f);
    if (sistema in conta) conta[sistema]++;
  });
  return conta;
}

function hubPortasHTML() {
  const conta = hubFichasPorSistema();
  const linha = n => (n ? n + (n > 1 ? ' fichas' : ' ficha') : 'Nenhuma ficha ainda');
  return ['dnd', 'sw5e', 'cpr']
    .map(s => `<button class="hubPorta" data-a="hubsis" data-v="${s}"><b>${esc(SISTEMAS[s].nome)}</b><span>${linha(conta[s])}</span></button>`)
    .join('');
}

/* doação: só aparece quando houver chave Pix configurada (window.FORJA_PIX = {chave, nome, cidade}) */
function hubApoioHTML() {
  if (!window.FORJA_PIX || !window.FORJA_PIX.chave) return '';
  return (
    '<section class="hubBloco"><h2>Apoiar a Forja</h2><p>A Forja é feita por uma pessoa só, nas horas vagas. ' +
    'Se ela ajuda a sua mesa, um Pix de qualquer valor ajuda a manter o site no ar e crescendo.</p>' +
    '<button class="btn sm hubBt" data-a="hubpix">Apoiar com Pix</button></section>'
  );
}

function hubNovidadeHTML() {
  const nova = (NOV || []).find(x => x && x.v <= APP_VER);
  if (!nova) return '';
  return `<section class="hubBloco"><h2>Novidades</h2><p><b>${esc(nova.titulo || '')}</b></p><a class="btn sm ghost" href="#novidades">Ver tudo</a></section>`;
}

function renderHub() {
  if (SB && SBuser && typeof carregaMesa === 'function' && (sesLista === null || Date.now() - sesListaT > 60000)) {
    carregaMesa().then(() => window.sesListaPuxa().then(() => view === 'hub' && renderHub()));
  }
  const nome = SBuser ? sesNick() : '';
  $('#v-hub').innerHTML =
    `<div class="hubOla"><div><h1>${nome ? 'Olá, ' + esc(nome) : 'Bem-vindo à Forja'}</h1><p>O que vamos jogar hoje?</p></div></div>` +
    '<div class="hubGrade"><div>' +
    `<section class="hubBloco"><h2>Minhas mesas</h2>${hubMesasHTML()}</section>` +
    '<section class="hubBloco"><h2>Criar mesa</h2><p>Escolha o sistema: a mesa nova nasce nele e só aceita personagens dele.</p>' +
    '<div class="row" style="gap:8px;flex-wrap:wrap">' +
    ['dnd', 'sw5e', 'cpr'].map(s => `<button class="btn sm" data-a="hubcriar" data-v="${s}">${esc(SISTEMAS[s].nome)}</button>`).join('') +
    '</div></section>' +
    '</div><div>' +
    `<section class="hubBloco"><h2>Sistemas</h2><div class="hubSistemas">${hubPortasHTML()}</div></section>` +
    hubApoioHTML() +
    hubNovidadeHTML() +
    '</div></div>';
  brIni();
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
    poeModo(b.dataset.v);
    go('sessoes');
  }
});
