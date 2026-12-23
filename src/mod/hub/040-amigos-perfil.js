/* ================= AMIGOS, PERFIL E MEDALHAS (hub, etapa 3) =================
   Banco: banco/2026-12-23_perfis_amigos.sql (perfis, amizades, bloqueios, denuncias, medalhas e as funções).
   - Cada conta tem um perfil, criado na primeira visita ao hub com o nome da conta; o código de amizade nasce no banco.
   - Amigos: pede pelo código, aceita ou recusa, vê quem está online (meus_amigos()), abre o perfil, desfaz, bloqueia, denuncia.
   - "Estou online": marca_visto() a cada 2 minutos enquanto a página está aberta. */

const amigos = { perfil: undefined, lista: null, erro: '', vistoLigado: false };

/* o desenho de cada medalha; as chaves vêm de medalhas_de() no banco */
const MEDALHAS = {
  dev: { icone: '⚒', nome: 'O Dev', texto: 'Quem forja a Forja.', nivel: 'lenda' },
  fundador: { icone: '🔥', nome: 'Desde o começo', texto: 'Estava na Forja desde o começo.', nivel: 'lenda' },
  achou_bug: { icone: '💡', nome: 'Caçador de bugs', texto: 'Achou um bug importante.', nivel: 'ouro' },
  mestre_1: { icone: '👑', nome: 'Primeira mesa', texto: 'Mestrou a primeira mesa.', nivel: 'bronze' },
  mestre_5: { icone: '👑', nome: 'Mestre de cinco mesas', texto: 'Criou e mestrou cinco mesas.', nivel: 'prata' },
  mestre_20: { icone: '👑', nome: 'Mestre veterano', texto: 'Vinte mesas mestradas.', nivel: 'ouro' },
  jogador_3: { icone: '🎲', nome: 'Aventureiro', texto: 'Jogou em três mesas.', nivel: 'bronze' },
  jogador_10: { icone: '🎲', nome: 'Rodado', texto: 'Jogou em dez mesas.', nivel: 'prata' },
  fichas_5: { icone: '📜', nome: 'Elenco', texto: 'Criou cinco personagens.', nivel: 'bronze' },
  fichas_20: { icone: '📚', nome: 'Galeria', texto: 'Criou vinte personagens.', nivel: 'prata' },
  artesao: { icone: '🧱', nome: 'Artesão', texto: 'Compartilhou uma criação da Oficina.', nivel: 'prata' }
};
const PAPEL_TX = { mestre: 'Mais mestre', jogador: 'Mais jogador', ambos: 'Mestre e jogador' };
const SIGLA = { dnd: 'D&D', sw5e: 'SW5e', cpr: 'Cyberpunk' };

const iniciais = nome =>
  String(nome || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase();
const corDoNome = nome => ['dnd', 'sw5e', 'cpr'][[...String(nome || '')].reduce((soma, c) => soma + c.charCodeAt(0), 0) % 3];

/* presença: true/'online' = verde, 'ausente' = amarelo, o resto sem bolinha */
function avatarHTML(pessoa, presenca, foto) {
  const marca = presenca === true || presenca === 'online' ? ' data-on' : presenca === 'ausente' ? ' data-ausente' : '';
  // foto: a da própria conta (a mesma do topo, pfFoto); os outros aparecem com as iniciais
  const dentro = foto ? `<img src="${esc(foto)}" alt="">` : esc(iniciais(pessoa.nome));
  return `<span class="hubAv${foto ? ' comFoto' : ''}" data-s="${corDoNome(pessoa.nome)}"${marca}>${dentro}</span>`;
}

const STATUS_TX = { online: 'Online', ausente: 'Ausente', invisivel: 'Invisível' };
const STATUS_DICA = {
  online: 'Seus amigos veem que você está online.',
  ausente: 'Aparece como ausente, mesmo com o site aberto.',
  invisivel: 'Aparece offline para todos; você continua vendo quem está online.'
};

/* o seu cartão no topo do bloco de amigos: como os amigos te veem, o status e o atalho para configurar */
function meuCartaoHTML() {
  const p = amigos.perfil;
  const status = p.status || 'online';
  const botoes = Object.entries(STATUS_TX)
    .map(([k, t]) => `<button data-a="perfilstatus" data-v="${k}" class="${status === k ? 'on' : ''}" aria-pressed="${status === k}"><i data-st="${k}"></i>${t}</button>`)
    .join('');
  const sistemas = (p.sistemas || []).map(s => `<span class="hubTag" data-s="${s}">${SIGLA[s]}</span>`).join('');
  return (
    `<div class="meuCartao"><div class="meuTopo">${avatarHTML(p, status === 'invisivel' ? '' : status, pfFoto())}<div><b>${esc(p.nome)}</b>` +
    `<small>${esc(p.frase || PAPEL_TX[p.papel] || 'Sem frase ainda')}</small></div>` +
    '<button class="btn sm hubSec" data-a="perfilmeu">Configurar</button></div>' +
    (sistemas ? `<div class="hubTags">${sistemas}</div>` : '') +
    `<div class="meuStatus" role="group" aria-label="Seu status">${botoes}</div><p class="hubNota">${STATUS_DICA[status]}</p></div>`
  );
}

function quandoVisto(visto) {
  if (!visto) return '';
  const minutos = Math.round((Date.now() - new Date(visto)) / 60000);
  if (minutos < 60) return 'visto há ' + Math.max(1, minutos) + ' min';
  if (minutos < 24 * 60) return 'visto há ' + Math.round(minutos / 60) + ' h';
  const dias = Math.round(minutos / 1440);
  return dias === 1 ? 'visto ontem' : 'visto há ' + dias + ' dias';
}

/* ---------- dados ---------- */

/* o próprio perfil: cria na primeira vez, com o nome da conta e os sistemas em que a pessoa tem fichas */
async function carregaPerfil() {
  if (!SB || !SBuser || amigos.perfil !== undefined) return;
  amigos.perfil = null; // carregando: não pede de novo a cada desenho
  try {
    const colunas = 'user_id,nome,foto,frase,sistemas,papel,msg_de,criado';
    let resposta = await SB.from('perfis').select(colunas).eq('user_id', SBuser.id).maybeSingle();
    if (resposta && !resposta.error && !resposta.data) {
      const sistemas = Object.entries(hubFichasPorSistema())
        .filter(([, n]) => n > 0)
        .map(([s]) => s);
      resposta = await SB.from('perfis').insert({ nome: (nickDe(SBuser) || 'Aventureiro').slice(0, 40), sistemas }).select(colunas).single();
    }
    if (!resposta || resposta.error || !resposta.data) throw new Error('sem perfil');
    // o código de amizade só sai pela função do banco (ninguém lista o código dos outros)
    const codigo = await SB.rpc('meu_codigo');
    if (!codigo || codigo.error || !codigo.data) throw new Error('sem código');
    // o status (online, ausente, invisível) só a própria pessoa lê; sem a coluna no banco, fica "online"
    const status = await SB.rpc('meu_status').then(r => (r && !r.error && r.data) || 'online', () => 'online');
    amigos.perfil = { ...resposta.data, codigo: codigo.data, status };
    ligaVisto();
    await carregaAmigos();
  } catch (e) {
    // sem perfil (banco fora do ar, ou sem as tabelas do hub): o bloco avisa e não tenta de novo nesta visita
    amigos.erro = 'Os amigos não estão disponíveis agora.';
    amigos.lista = [];
    if (view === 'hub' && !$('#modalroot .modal')) desenhaHub();
  }
}

async function carregaAmigos() {
  const resposta = await SB.rpc('meus_amigos');
  amigos.lista = resposta.error ? [] : resposta.data || [];
  await carregaConversas(); // 060-mensagens.js
  await carregaVitrine(); // 070-mesas-abertas.js
  escutaMensagens();
  if (view === 'hub' && !$('#modalroot .modal')) desenhaHub();
}

function ligaVisto() {
  if (amigos.vistoLigado) return;
  amigos.vistoLigado = true;
  // o construtor de pedidos do Supabase só envia no then: sem ele, nada sai
  const marca = () => !document.hidden && SB && SBuser && SB.rpc('marca_visto').then(() => {});
  marca();
  setInterval(marca, 120000);
  setInterval(() => view === 'hub' && amigos.perfil && carregaAmigos(), 60000);
}

/* ---------- bloco "Amigos" da página principal ---------- */

function amigosHTML() {
  if (!SB || !SBuser)
    return '<section class="hubVidro hubSecao"><h2>Amigos</h2><p>Entre na sua conta para adicionar amigos e ver quem está online.</p></section>';
  if (amigos.erro) return `<section class="hubVidro hubSecao"><h2>Amigos</h2><p>${esc(amigos.erro)}</p></section>`;
  if (!amigos.perfil || amigos.lista === null) {
    carregaPerfil();
    return '<section class="hubVidro hubSecao"><h2>Amigos</h2><p>Carregando…</p></section>';
  }
  const aceitos = amigos.lista.filter(a => a.estado === 'aceito').sort((a, b) => b.online - a.online || String(b.visto).localeCompare(String(a.visto)));
  const recebidos = amigos.lista.filter(a => a.estado === 'pedido' && !a.eu_pedi);
  const enviados = amigos.lista.filter(a => a.estado === 'pedido' && a.eu_pedi);
  const online = aceitos.filter(a => a.online).length;
  const linha = (a, direita, sub) =>
    `<div class="hubAmigo">${avatarHTML(a, a.presenca || a.online)}<button class="hubAmigoNome" data-a="perfilver" data-v="${a.user_id}"><b>${esc(a.nome)}</b>` +
    `<small>${esc(sub)}</small></button>${direita}</div>`;
  const pedidos = recebidos
    .map(a =>
      linha(
        a,
        `<span class="hubConta"><button data-a="amizaderesponde" data-v="${a.user_id}" data-k="1">Aceitar</button>` +
          `<button data-a="amizaderesponde" data-v="${a.user_id}" data-k="0">Recusar</button></span>`,
        'quer ser seu amigo'
      )
    )
    .join('');
  const conversar = a =>
    `<span class="hubConta"><button data-a="dmconversa" data-v="${a.user_id}" data-k="${esc(a.nome)}">Mensagem</button></span>`;
  const presencaTx = a => (a.presenca === 'ausente' ? 'ausente' : a.online ? 'online agora' : quandoVisto(a.visto) || 'offline');
  const lista = listaAgrupadaHTML(aceitos, a => linha(a, conversar(a), presencaTx(a))); // 045-grupos-amigos.js
  const esperando = enviados.length ? `<p class="hubNota">${enviados.length} pedido${enviados.length > 1 ? 's' : ''} esperando resposta.</p>` : '';
  const vazio = !aceitos.length && !recebidos.length ? '<p>Ainda sem amigos por aqui. Passe o seu código para quem joga com você.</p>' : '';
  return (
    `<section class="hubVidro hubSecao"><h2>Amigos${online ? ` <span class="hubSelo2">${online} online</span>` : ''}</h2>` +
    meuCartaoHTML() +
    `${vazio}<div class="hubAmigos">${pedidos}${lista}</div>${esperando}` +
    `<div class="hubConta">${botaoMensagensHTML()}<button class="btn hubSec" data-a="amigoadd">Adicionar amigo</button>` +
    (aceitos.length ? '<button class="btn hubSec" data-a="gruposorganiza">Grupos</button>' : '') +
    '</div>' +
    `<button class="hubCodigo" data-a="codigocopia" title="Copiar">Seu código de amizade <b>${esc(amigos.perfil.codigo)}</b></button></section>`
  );
}

/* ---------- caixas ---------- */

function medalhasHTML(lista) {
  if (!lista.length) return '<p class="mute">Nenhuma medalha ainda.</p>';
  return (
    '<div class="medalhas">' +
    lista
      .filter(m => MEDALHAS[m.chave])
      .map(m => {
        const d = MEDALHAS[m.chave];
        return `<span class="medalha" data-nivel="${d.nivel}" title="${esc(d.texto)}"><i>${d.icone}</i><b>${esc(d.nome)}</b></span>`;
      })
      .join('') +
    '</div>'
  );
}

async function abrePerfil(userId) {
  const resposta = await SB.from('perfis').select('user_id,nome,foto,frase,sistemas,papel,msg_de,criado').eq('user_id', userId).maybeSingle();
  const pessoa = resposta.data;
  if (!pessoa) return avisoHub('Esse perfil não está disponível.');
  const medalhas = (await SB.rpc('medalhas_de', { p_user: userId })).data || [];
  const amizade = (amigos.lista || []).find(a => a.user_id === userId);
  const sou = userId === SBuser.id;
  const sistemas = (pessoa.sistemas || []).map(s => `<span class="hubTag" data-s="${s}">${SIGLA[s]}</span>`).join('');
  const amigoAceito = amizade && amizade.estado === 'aceito';
  const podeConversar = amigoAceito || pessoa.msg_de === 'todos';
  const desfazer = amigoAceito ? 'Desfazer amizade' : amizade ? 'Cancelar pedido' : '';
  const acoes = sou
    ? '<button class="btn pri" data-a="perfilmeu">Editar meu perfil</button>'
    : (podeConversar ? `<button class="btn pri" data-a="dmconversa" data-v="${userId}" data-k="${esc(pessoa.nome)}">Mensagem</button>` : '') +
      (desfazer ? `<button class="btn" data-a="amizadedesfaz" data-v="${userId}">${desfazer}</button>` : '') +
      `<button class="btn ghost" data-a="perfilbloqueia" data-v="${userId}">Bloquear</button>` +
      `<button class="btn ghost" data-a="perfildenuncia" data-v="${userId}">Denunciar</button>`;
  modal(
    `<div class="perfilTopo">${avatarHTML(pessoa, amizade && amizade.online, sou ? pfFoto() : '')}<div><h3>${esc(pessoa.nome)}</h3>` +
      `<p class="mute">${esc(PAPEL_TX[pessoa.papel] || '')}${pessoa.papel ? ' · ' : ''}na Forja desde ${new Date(pessoa.criado).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</p></div></div>` +
      (pessoa.frase ? `<p class="perfilFrase">${esc(pessoa.frase)}</p>` : '') +
      (sistemas ? `<div class="hubTags">${sistemas}</div>` : '') +
      `<h4>Medalhas</h4>${medalhasHTML(medalhas)}` +
      `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:16px">${acoes}</div>`
  );
}

function editaPerfilHTML() {
  const p = amigos.perfil;
  const marca = s => ((p.sistemas || []).includes(s) ? ' checked' : '');
  return (
    '<h3>Meu perfil</h3>' +
    `<label for="pf-nome">Nome</label><input id="pf-nome" maxlength="40" value="${esc(p.nome)}">` +
    `<label for="pf-frase">Uma frase sobre você</label><input id="pf-frase" maxlength="160" value="${esc(p.frase || '')}" placeholder="Ex.: Mestre de terror nas sextas.">` +
    '<p class="mute" style="margin:12px 0 4px">Sistemas que você joga</p><div class="row" style="gap:12px;flex-wrap:wrap">' +
    ['dnd', 'sw5e', 'cpr'].map(s => `<label class="hubCheck"><input type="checkbox" data-sis="${s}"${marca(s)}> ${SIGLA[s]}</label>`).join('') +
    '</div>' +
    '<label for="pf-papel">Você é mais…</label><select id="pf-papel"><option value="">Prefiro não dizer</option>' +
    Object.entries(PAPEL_TX)
      .map(([k, t]) => `<option value="${k}"${p.papel === k ? ' selected' : ''}>${t}</option>`)
      .join('') +
    '</select>' +
    '<label for="pf-msg">Quem pode te mandar mensagem</label><select id="pf-msg">' +
    `<option value="amigos"${p.msg_de === 'amigos' ? ' selected' : ''}>Só amigos</option>` +
    `<option value="todos"${p.msg_de === 'todos' ? ' selected' : ''}>Qualquer pessoa com conta</option></select>` +
    '<p id="pf-aviso" class="mute" role="status"></p>' +
    '<div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost" data-a="fechamodal">Cancelar</button>' +
    '<button class="btn pri" data-a="perfilsalva">Salvar</button></div>'
  );
}

async function salvaPerfil() {
  const nome = $('#pf-nome').value.trim();
  if (!nome) return ($('#pf-aviso').textContent = 'Escreva um nome.');
  const mudanca = {
    nome,
    frase: $('#pf-frase').value.trim() || null,
    sistemas: [...document.querySelectorAll('#modalroot [data-sis]:checked')].map(c => c.dataset.sis),
    papel: $('#pf-papel').value || null,
    msg_de: $('#pf-msg').value
  };
  const resposta = await SB.from('perfis').update(mudanca).eq('user_id', SBuser.id);
  if (resposta.error) return ($('#pf-aviso').textContent = 'Não deu para salvar. Confira a conexão e tente de novo.');
  Object.assign(amigos.perfil, mudanca);
  closeModal();
  avisoHub('Perfil salvo.');
  desenhaHub();
}

const RESPOSTA_PEDIDO = {
  pedido: 'Pedido enviado. Quando a pessoa aceitar, ela aparece nos seus amigos.',
  aceito: 'Vocês agora são amigos!',
  ja_amigos: 'Vocês já são amigos.',
  ja_pedido: 'Você já mandou um pedido para essa pessoa.'
};

async function pedeAmizade() {
  const codigo = $('#am-cod').value.trim();
  const aviso = $('#am-aviso');
  if (!codigo) return (aviso.textContent = 'Cole o código de amizade, no formato FORJA-XXXXXX.');
  aviso.textContent = 'Procurando…';
  const resposta = await SB.rpc('pedir_amizade', { p_codigo: codigo });
  if (resposta.error) return (aviso.textContent = resposta.error.message || 'Não deu para enviar o pedido.');
  closeModal();
  avisoHub(RESPOSTA_PEDIDO[resposta.data] || 'Pronto.');
  carregaAmigos();
}

Object.assign(act, {
  amigoadd() {
    modal(
      '<h3>Adicionar amigo</h3><p class="mute">Peça o código de amizade da pessoa (fica na página principal dela) e cole aqui.</p>' +
        '<label for="am-cod">Código de amizade</label><input id="am-cod" placeholder="FORJA-XXXXXX" autocomplete="off" autocapitalize="characters" ' +
        'style="text-transform:uppercase;letter-spacing:2px"><p id="am-aviso" class="mute" role="status"></p>' +
        '<div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost" data-a="fechamodal">Cancelar</button>' +
        '<button class="btn pri" data-a="amigopede">Mandar pedido</button></div>'
    );
  },
  amigopede() {
    pedeAmizade();
  },
  async amizaderesponde(b) {
    await SB.rpc('responder_amizade', { p_de: b.dataset.v, p_aceita: b.dataset.k === '1' });
    carregaAmigos();
  },
  async amizadedesfaz(b) {
    await SB.rpc('desfazer_amizade', { p_outro: b.dataset.v });
    closeModal();
    carregaAmigos();
  },
  perfilver(b) {
    abrePerfil(b.dataset.v);
  },
  perfilmeu() {
    if (!amigos.perfil) return;
    modal(editaPerfilHTML());
  },
  perfilsalva() {
    salvaPerfil();
  },
  async perfilstatus(b) {
    const status = b.dataset.v;
    const antes = amigos.perfil.status;
    amigos.perfil.status = status;
    desenhaHub();
    const resposta = await SB.from('perfis').update({ status }).eq('user_id', SBuser.id);
    if (resposta.error) {
      amigos.perfil.status = antes;
      desenhaHub();
      avisoHub('Não deu para mudar o status agora.');
    }
  },
  async codigocopia() {
    try {
      await navigator.clipboard.writeText(amigos.perfil.codigo);
      avisoHub('Código copiado. Mande para quem você quer adicionar.');
    } catch (e) {
      avisoHub('Seu código: ' + amigos.perfil.codigo);
    }
  },
  perfilbloqueia(b) {
    modal(
      '<h3>Bloquear?</h3><p>A pessoa deixa de ser sua amiga, não vê mais o seu perfil e não consegue te mandar pedido nem mensagem. ' +
        'Ela não é avisada. Dá para desbloquear depois.</p><div class="row" style="gap:8px;justify-content:flex-end">' +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="perfilbloqueiasim" data-v="${b.dataset.v}">Bloquear</button></div>`
    );
  },
  async perfilbloqueiasim(b) {
    await SB.rpc('bloquear', { p_outro: b.dataset.v });
    closeModal();
    avisoHub('Bloqueado.');
    carregaAmigos();
  },
  perfildenuncia(b) {
    modal(
      '<h3>Denunciar perfil</h3><p class="mute">Conte o que aconteceu. Só o dono do site lê.</p>' +
        '<textarea id="dn-tx" rows="4" maxlength="1000"></textarea><p id="dn-aviso" class="mute" role="status"></p>' +
        '<div class="row" style="gap:8px;justify-content:flex-end"><button class="btn ghost" data-a="fechamodal">Cancelar</button>' +
        `<button class="btn pri" data-a="perfildenunciasim" data-v="${b.dataset.v}">Enviar denúncia</button></div>`
    );
  },
  async perfildenunciasim(b) {
    const motivo = $('#dn-tx').value.trim();
    if (motivo.length < 5) return ($('#dn-aviso').textContent = 'Escreva um pouco mais sobre o que aconteceu.');
    const resposta = await SB.from('denuncias').insert({ alvo: b.dataset.v, tipo: 'perfil', motivo });
    if (resposta.error) return ($('#dn-aviso').textContent = 'Não deu para enviar agora.');
    closeModal();
    avisoHub('Denúncia enviada. Obrigado por avisar.');
  }
});
