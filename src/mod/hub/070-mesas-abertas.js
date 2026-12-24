/* ================= MESAS ABERTAS (hub, etapa 5) =================
   Banco: banco/2026-12-23_mesas_publicas.sql (colunas de anúncio em sessoes, pedidos_mesa, mesas_publicas(), pedir_mesa(),
   responder_pedido_mesa(), pedidos_das_minhas_mesas()).
   - Quem procura: vitrine na página principal, busca com filtros, detalhes da mesa, pedir para entrar ou entrar direto.
   - O mestre: "Anunciar" em cada mesa sua (público ou privado, vagas, entrada, dias, horário, fontes, nível, iniciantes,
     texto) e os pedidos esperando resposta no topo da página. */

const vitrine = { lista: null, pedidos: [], filtro: { sistema: '', dia: '', iniciantes: false, comVaga: true } };
const DIAS = { dom: 'Dom', seg: 'Seg', ter: 'Ter', qua: 'Qua', qui: 'Qui', sex: 'Sex', sab: 'Sáb' };
const FONTES_TX = { oficiais: 'Só fontes oficiais', todas: 'Todas as fontes, com conteúdo da Oficina' };

async function carregaVitrine() {
  if (!SUPABASE || !usuarioLogado) return;
  const [mesas, pedidos] = await Promise.all([SUPABASE.rpc('mesas_publicas'), SUPABASE.rpc('pedidos_das_minhas_mesas')]);
  vitrine.lista = mesas.error ? [] : mesas.data || [];
  vitrine.pedidos = pedidos.error ? [] : pedidos.data || [];
}

const temVaga = m => m.vagas == null || m.jogadores < m.vagas;

/* o anúncio vem do mestre: confere o formato antes de usar (texto vira texto, dias vira lista de dias conhecidos) */
function anuncioDe(m) {
  const a = m && m.anuncio && typeof m.anuncio === 'object' ? m.anuncio : {};
  const texto = v => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 500) : '');
  return {
    dias: Array.isArray(a.dias) ? a.dias.filter(d => d in DIAS) : [],
    horario: texto(a.horario),
    nivel: texto(a.nivel),
    fontes: a.fontes === 'oficiais' || a.fontes === 'todas' ? a.fontes : '',
    iniciantes: a.iniciantes === true || a.iniciantes === false ? a.iniciantes : undefined,
    descricao: texto(a.descricao)
  };
}

/* o resumo do anúncio numa linha: "Sáb, 20h · nível 5 · aceita iniciantes" */
function resumoAnuncio(m) {
  const a = anuncioDe(m);
  const dias = (a.dias || [])
    .map(d => DIAS[d])
    .filter(Boolean)
    .join(', ');
  const partes = [
    [dias, a.horario].filter(Boolean).join(', '),
    a.nivel ? 'nível ' + a.nivel : '',
    a.iniciantes === true ? 'aceita iniciantes' : '',
    a.fontes === 'oficiais' ? 'só oficiais' : a.fontes === 'todas' ? 'todas as fontes' : ''
  ];
  return partes.filter(Boolean).join(' · ') || 'Horários e detalhes a combinar';
}

function vagasHTML(m) {
  if (m.vagas == null) return '<small>Vagas livres</small>';
  const marcas = Array.from({ length: m.vagas }, (_, i) => `<i class="${i < m.jogadores ? 'ocupada' : ''}"></i>`).join('');
  const sobra = Math.max(0, m.vagas - m.jogadores);
  return `<span class="hubVagas">${marcas}</span><small>${sobra ? sobra + (sobra > 1 ? ' vagas' : ' vaga') : 'Cheia'}</small>`;
}

function cartaoMesaHTML(m) {
  return (
    `<button class="hubAberta" data-s="${m.sistema}" data-a="mesaver" data-v="${m.anuncio_id}">` +
    `<span class="hubSisTx">${esc(SISTEMAS[m.sistema].nome)}</span><b>${esc(m.nome)}</b>` +
    `<small>${esc(resumoAnuncio(m))}</small>${vagasHTML(m)}` +
    (m.meu_pedido === 'pedido' ? '<small class="hubPedido">Pedido enviado</small>' : '') +
    `</button>`
  );
}

function filtraMesas(lista, filtro) {
  return lista.filter(m => {
    if (m.sou_membro) return false;
    if (filtro.sistema && m.sistema !== filtro.sistema) return false;
    if (filtro.dia && !anuncioDe(m).dias.includes(filtro.dia)) return false;
    if (filtro.iniciantes && anuncioDe(m).iniciantes !== true) return false;
    if (filtro.comVaga && !temVaga(m)) return false;
    return true;
  });
}

/* bloco da página principal: até 6 mesas com vaga */
function mesasAbertasHTML() {
  if (!SUPABASE || !usuarioLogado) return '';
  if (vitrine.lista === null) {
    carregaVitrine().then(() => view === 'hub' && !$('#modalroot .modal') && desenhaHub());
    return '';
  }
  const lista = filtraMesas(vitrine.lista, { comVaga: true }).slice(0, 6);
  const corpo = lista.length
    ? `<div class="hubAbertas">${lista.map(cartaoMesaHTML).join('')}</div>`
    : '<p class="hubVazio">Nenhuma mesa aberta com vaga agora. Que tal anunciar a sua?</p>';
  return (
    `<section class="hubVidro hubSecao"><h2>Mesas abertas</h2><p>Grupos procurando jogadores. ` +
    `<button class="hubLink" data-a="mesabusca">Procurar com filtros</button></p>${corpo}</section>`
  );
}

/* pedidos esperando o mestre (aparece só para quem mestra e tem pedido) */
function pedidosMesaHTML() {
  if (!vitrine.pedidos.length) return '';
  return (
    `<section class="hubVidro hubSecao hubPedidos">` +
    `<h2>Pedidos para as suas mesas <span class="hubSelo2">${vitrine.pedidos.length}</span></h2><div class="hubAmigos">` +
    vitrine.pedidos
      .map(
        p =>
          `<div class="hubAmigo">${avatarHTML(p, false)}` +
          `<button class="hubAmigoNome" data-a="perfilver" data-v="${p.user_id}"><b>${esc(p.nome)}</b>` +
          `<small>quer entrar em ${esc(p.mesa)}${p.mensagem ? ': “' + esc(p.mensagem) + '”' : ''}</small></button>` +
          `<span class="hubConta">` +
          `<button data-a="mesaresponde" data-v="${esc(p.sessao)}" data-k="${p.user_id}" data-ok="1">Aceitar</button>` +
          `<button data-a="mesaresponde" data-v="${esc(p.sessao)}" data-k="${p.user_id}" data-ok="0">Recusar</button></span>` +
          `</div>`
      )
      .join('') +
    `</div></section>`
  );
}

/* ---------- caixas: busca, detalhes, anúncio ---------- */

function buscaHTML() {
  const filtro = vitrine.filtro;
  const chip = (acao, valor, texto, ligado) => `<button data-a="${acao}" data-v="${valor}" class="${ligado ? 'on' : ''}">${texto}</button>`;
  const sistemas = [['', 'Todos'], ...['dnd', 'sw5e', 'cpr'].map(s => [s, SISTEMAS[s].nome])]
    .map(([v, t]) => chip('mesafiltro', v, t, filtro.sistema === v))
    .join('');
  const dias = [['', 'Qualquer dia'], ...Object.entries(DIAS)].map(([v, t]) => chip('mesadia', v, t, filtro.dia === v)).join('');
  const lista = filtraMesas(vitrine.lista || [], filtro);
  return (
    `<h3>Procurar mesa</h3><div class="seg" role="group" aria-label="Sistema">${sistemas}</div>` +
    `<div class="hubChips" role="group" aria-label="Dia">${dias}</div>` +
    `<div class="row" style="gap:16px;flex-wrap:wrap;margin:8px 0"><label class="hubCheck">` +
    `<input type="checkbox" data-a="mesainiciante"${filtro.iniciantes ? ' checked' : ''}> Aceita iniciantes</label>` +
    `<label class="hubCheck">` +
    `<input type="checkbox" data-a="mesavaga"${filtro.comVaga ? ' checked' : ''}> Só com vaga</label></div>` +
    (lista.length
      ? `<div class="hubAbertas hubAbertasBusca">${lista.map(cartaoMesaHTML).join('')}</div>`
      : '<p class="mute">Nenhuma mesa com esses filtros.</p>')
  );
}

function detalheHTML(mesa) {
  const anuncio = anuncioDe(mesa);
  const linha = (rotulo, valor) => (valor ? `<div><dt>${rotulo}</dt><dd>${esc(valor)}</dd></div>` : '');
  const dias = (anuncio.dias || []).map(d => DIAS[d]).join(', ');
  let acao;
  if (mesa.sou_membro) acao = `<button class="btn pri" data-a="mesaentra" data-v="${mesa.anuncio_id}">Abrir a mesa</button>`;
  else if (mesa.meu_pedido === 'pedido')
    acao =
      `<p class="mute">Pedido enviado. Você entra quando o mestre aceitar.</p>` +
      `<button class="btn" data-a="mesadesiste" data-v="${mesa.anuncio_id}">Desistir do pedido</button>`;
  else if (mesa.meu_pedido === 'recusado') acao = '<p class="mute">O mestre recusou o pedido para esta mesa.</p>';
  else if (!temVaga(mesa)) acao = '<p class="mute">A mesa está cheia.</p>';
  else if (mesa.entrada === 'livre') acao = `<button class="btn pri" data-a="mesaentra" data-v="${mesa.anuncio_id}">Entrar na mesa</button>`;
  else
    acao =
      `<label for="ms-msg">Mensagem para o mestre (opcional)</label>` +
      `<textarea id="ms-msg" rows="2" maxlength="300" placeholder="Ex.: jogo há 2 anos, curto mistério."></textarea>` +
      `<button class="btn pri" data-a="mesaentra" data-v="${mesa.anuncio_id}">Pedir para entrar</button>`;
  return (
    `<div class="mesaDetalhe" data-s="${mesa.sistema}"><span class="hubSisTx">${esc(SISTEMAS[mesa.sistema].nome)}</span>` +
    `<h3>${esc(mesa.nome)}</h3><p class="mute">Mestre: ` +
    `<button class="hubLink" data-a="perfilver" data-v="${mesa.mestre}">${esc(mesa.mestre_nome)}</button></p>` +
    (anuncio.descricao ? `<p class="perfilFrase">${esc(anuncio.descricao)}</p>` : '') +
    `<dl class="mesaFicha">${linha('Dias', dias)}${linha('Horário', anuncio.horario)}${linha('Nível', anuncio.nivel)}${linha('Fontes', FONTES_TX[anuncio.fontes])}` +
    linha('Iniciantes', anuncio.iniciantes === true ? 'Bem-vindos' : anuncio.iniciantes === false ? 'De preferência com experiência' : '') +
    linha('Entrada', mesa.entrada === 'livre' ? 'Livre, até lotar' : 'Por pedido, o mestre aceita') +
    `</dl><div class="mesaVagas">${vagasHTML(mesa)}</div><div class="mesaAcao">${acao}</div>` +
    `<p id="ms-aviso" class="mute" role="status"></p></div>`
  );
}

async function anuncioHTML(sessaoId) {
  const resposta = await SUPABASE.from('sessoes').select('id,nome,publica,vagas,entrada,anuncio').eq('id', sessaoId).maybeSingle();
  const mesa = resposta.data;
  if (!mesa) return '<p>Não deu para abrir o anúncio desta mesa.</p>';
  const anuncio = anuncioDe(mesa);
  const opcao = (valor, texto, atual) => `<option value="${valor}"${String(atual ?? '') === valor ? ' selected' : ''}>${texto}</option>`;
  return (
    `<h3>Anúncio de ${esc(mesa.nome)}</h3><input type="hidden" id="an-id" value="${esc(mesa.id)}">` +
    `<label class="hubCheck anPublica">` +
    `<input type="checkbox" id="an-pub"${mesa.publica ? ' checked' : ''}><span><b>Mesa pública</b>` +
    `<small>Aparece em "Mesas abertas" para qualquer pessoa com conta.</small></span></label><div class="anGrade">` +
    `<div><label for="an-vagas">Vagas para jogadores</label><select id="an-vagas">${opcao('', 'Sem limite', mesa.vagas)}` +
    Array.from({ length: 12 }, (_, i) => opcao(String(i + 1), String(i + 1), mesa.vagas)).join('') +
    `</select></div><div><label for="an-entrada">Entrada</label>` +
    `<select id="an-entrada">${opcao('pedido', 'Por pedido (eu aceito)', mesa.entrada)}${opcao('livre', 'Livre, até lotar', mesa.entrada)}` +
    `</select></div><div><label for="an-hora">Horário</label>` +
    `<input id="an-hora" maxlength="30" value="${esc(anuncio.horario || '')}" placeholder="Ex.: 20h às 23h"></div>` +
    `<div><label for="an-nivel">Nível dos personagens</label>` +
    `<input id="an-nivel" maxlength="20" value="${esc(anuncio.nivel || '')}" placeholder="Ex.: 5, ou 1 a 3"></div>` +
    `<div><label for="an-fontes">Fontes</label>` +
    `<select id="an-fontes">${opcao('', 'Livre', anuncio.fontes)}${opcao('oficiais', 'Só oficiais', anuncio.fontes)}${opcao('todas', 'Todas, com Oficina', anuncio.fontes)}` +
    `</select></div><div><label for="an-ini">Iniciantes</label>` +
    `<select id="an-ini">${opcao('', 'Livre', anuncio.iniciantes)}${opcao('true', 'Bem-vindos', anuncio.iniciantes)}` +
    opcao('false', 'De preferência com experiência', anuncio.iniciantes) +
    `</select></div></div><p class="mute" style="margin:10px 0 4px">Dias da sessão</p><div class="hubChips">` +
    Object.entries(DIAS)
      .map(
        ([k, t]) => `<label class="anDia"><input type="checkbox" data-dia="${k}"${(anuncio.dias || []).includes(k) ? ' checked' : ''}><span>${t}</span></label>`
      )
      .join('') +
    `</div><label for="an-desc">Sobre a mesa</label>` +
    `<textarea id="an-desc" rows="3" maxlength="500"` +
    ` placeholder="Ex.: campanha de horror gótico, foco em interpretação.">${esc(anuncio.descricao || '')}</textarea>` +
    `<p id="an-aviso" class="mute" role="status"></p><div class="row" style="gap:8px;justify-content:flex-end">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="anunciosalva">Salvar</button></div>`
  );
}

async function salvaAnuncio() {
  const valor = id => $(id).value.trim();
  const iniciantes = valor('#an-ini');
  const anuncio = {
    dias: [...document.querySelectorAll('#modalroot [data-dia]:checked')].map(c => c.dataset.dia),
    horario: valor('#an-hora') || undefined,
    nivel: valor('#an-nivel') || undefined,
    fontes: valor('#an-fontes') || undefined,
    iniciantes: iniciantes ? iniciantes === 'true' : undefined,
    descricao: valor('#an-desc') || undefined
  };
  const mudanca = { publica: $('#an-pub').checked, vagas: valor('#an-vagas') ? +valor('#an-vagas') : null, entrada: valor('#an-entrada'), anuncio };
  const resposta = await SUPABASE.from('sessoes').update(mudanca).eq('id', valor('#an-id'));
  if (resposta.error) return ($('#an-aviso').textContent = 'Não deu para salvar o anúncio.');
  fechaJanela();
  avisoHub(mudanca.publica ? 'Mesa anunciada! Ela aparece em "Mesas abertas".' : 'Anúncio salvo. A mesa continua privada.');
  vitrine.lista = null;
  desenhaHub();
}

/* pede para entrar ou entra; com a mesa aberta para mim, abre igual a "Entrar" de Suas mesas */
async function entraNaMesa(anuncioId) {
  const mesa = (vitrine.lista || []).find(m => m.anuncio_id === anuncioId);
  const mensagem = $('#ms-msg') ? $('#ms-msg').value : null;
  const resposta = await SUPABASE.rpc('pedir_mesa', { p_anuncio: anuncioId, p_mensagem: mensagem });
  if (resposta.error) return ($('#ms-aviso').textContent = resposta.error.message || 'Não deu para pedir agora.');
  if (resposta.data.estado === 'pedido') {
    if (mesa) mesa.meu_pedido = 'pedido';
    fechaJanela();
    avisoHub('Pedido enviado. Você entra quando o mestre aceitar.');
    return desenhaHub();
  }
  fechaJanela();
  minhasMesas = null; // a mesa nova entra na lista de Suas mesas
  await carregaMesa();
  act.sesvolta({ dataset: { v: resposta.data.id } });
}

Object.assign(act, {
  mesaver(b) {
    const mesa = (vitrine.lista || []).find(m => m.anuncio_id === b.dataset.v);
    if (mesa) abreJanela(detalheHTML(mesa));
  },
  mesabusca() {
    abreJanela(buscaHTML());
  },
  mesafiltro(b) {
    vitrine.filtro.sistema = b.dataset.v;
    abreJanela(buscaHTML());
  },
  mesadia(b) {
    vitrine.filtro.dia = b.dataset.v;
    abreJanela(buscaHTML());
  },
  mesainiciante(b) {
    vitrine.filtro.iniciantes = b.checked;
    abreJanela(buscaHTML());
  },
  mesavaga(b) {
    vitrine.filtro.comVaga = b.checked;
    abreJanela(buscaHTML());
  },
  mesaentra(b) {
    entraNaMesa(b.dataset.v);
  },
  async mesadesiste(b) {
    const mesa = (vitrine.lista || []).find(m => m.anuncio_id === b.dataset.v);
    await SUPABASE.rpc('desistir_mesa', { p_anuncio: b.dataset.v });
    if (mesa) mesa.meu_pedido = null;
    fechaJanela();
    desenhaHub();
  },
  async mesaresponde(b) {
    const resposta = await SUPABASE.rpc('responder_pedido_mesa', { p_sessao: b.dataset.v, p_user: b.dataset.k, p_aceita: b.dataset.ok === '1' });
    if (resposta.error) avisoHub(resposta.error.message || 'Não deu para responder.');
    await carregaVitrine();
    desenhaHub();
  },
  async mesaanuncio(b) {
    abreJanela('<p class="mute">Carregando…</p>');
    abreJanela(await anuncioHTML(b.dataset.v));
  },
  anunciosalva() {
    salvaAnuncio();
  }
});
