/* ================= AMIGOS, PERFIL E MEDALHAS (hub, etapa 3) =================
   Banco: banco/2026-12-23_perfis_amigos.sql (perfis, amizades, bloqueios, denuncias, medalhas e as funções).
   - Cada conta tem um perfil, criado na primeira visita ao hub com o nome da conta; o código de amizade nasce no banco.
   - Amigos: pede pelo código, aceita ou recusa, vê quem está online (meus_amigos()), abre o perfil, desfaz, bloqueia, denuncia.
   - "Estou online": marca_visto() a cada 2 minutos enquanto a página está aberta. */

const amigos = { perfil: undefined, lista: null, erro: '', vistoLigado: false };

/* o desenho de cada medalha. "auto": o banco conta sozinho (medalhas_de); as outras o dev dá pelo Painel.
   "como": o que a pessoa faz para ganhar (aparece apagada em "Minhas medalhas" enquanto não tem). */
const MEDALHAS = {
  // dadas pelo dev
  dev: { icone: '⚒', nome: 'O Dev', texto: 'Quem forja a Forja.', nivel: 'lenda' },
  fundador: { icone: '🔥', nome: 'Desde o começo', texto: 'Estava na Forja desde o começo.', nivel: 'lenda' },
  mecenas: { icone: '💰', nome: 'Mecenas', texto: 'Um apoio que fez diferença para a Forja.', nivel: 'lenda' },
  gluglu: { icone: '🐟', nome: 'Gluglu', texto: 'Glu glu glu. Quem sabe, sabe.', nivel: 'lenda' },
  critico: { icone: '🖌', nome: 'O Crítico', texto: 'Olho de pintor: nenhum detalhe passa sem comentário.', nivel: 'lenda' },
  mestre_lendario: { icone: '👑', nome: 'Mestre lendário', texto: 'Mesas que viraram lenda entre os jogadores.', nivel: 'lenda' },
  achou_bug: { icone: '💡', nome: 'Caçador de bugs', texto: 'Achou um bug importante.', nivel: 'ouro' },
  apoiador: { icone: '❤', nome: 'Apoiador', texto: 'Ajudou a manter a Forja no ar.', nivel: 'ouro' },
  contador: { icone: '📜', nome: 'Contador de histórias', texto: 'Escreveu uma história que ficou na memória da mesa.', nivel: 'ouro' },
  heroi: { icone: '🗡', nome: 'Herói da mesa', texto: 'Salvou a sessão quando tudo parecia perdido.', nivel: 'ouro' },
  campeao: { icone: '🏁', nome: 'Campeão de evento', texto: 'Venceu um evento da Forja.', nivel: 'ouro' },
  veterano: { icone: '⭐', nome: 'Veterano', texto: 'Anos de mesa e de Forja.', nivel: 'ouro' },
  ideia: { icone: '💫', nome: 'Boa ideia', texto: 'Deu uma sugestão que virou parte da Forja.', nivel: 'prata' },
  testador: { icone: '🧩', nome: 'Testador', texto: 'Experimentou as novidades antes de todo mundo.', nivel: 'prata' },
  guardiao: { icone: '🛡', nome: 'Guardião', texto: 'Ajudou a deixar a comunidade segura e acolhedora.', nivel: 'prata' },
  amigo_forja: { icone: '🤝', nome: 'Amigo da Forja', texto: 'Trouxe gente nova para jogar.', nivel: 'prata' },
  artista: { icone: '🎨', nome: 'Artista', texto: 'Fez artes ou mapas para a comunidade.', nivel: 'prata' },
  cartografo: { icone: '🗺', nome: 'Cartógrafo', texto: 'Desenhou mapas que todo mundo quis usar.', nivel: 'prata' },
  sortudo: { icone: '🎲', nome: 'Sortudo', texto: 'Tirou 20 quando mais precisava.', nivel: 'bronze' },
  azarado: { icone: '💀', nome: 'Azarado com estilo', texto: 'Tirou 1 na pior hora, e riu junto.', nivel: 'bronze' },
  bardo: { icone: '🎵', nome: 'Alma de bardo', texto: 'Trouxe música e alegria para a mesa.', nivel: 'bronze' },
  lanche: { icone: '🍲', nome: 'Lanche da mesa', texto: 'Nunca deixou o grupo com fome.', nivel: 'bronze' },
  fantasma: { icone: '👻', nome: 'Fantasma', texto: 'Sumiu da mesa e voltou como se nada fosse.', nivel: 'bronze' },
  natal: { icone: '🎁', nome: 'Natal na Forja', texto: 'Esteve na Forja no Natal de 2026.', nivel: 'bronze' },
  // contadas pelo banco
  mestre_1: { icone: '👑', nome: 'Primeira mesa', texto: 'Mestrou a primeira mesa.', nivel: 'bronze', auto: true, como: 'Crie e mestre uma mesa.' },
  mestre_5: { icone: '👑', nome: 'Mestre de cinco mesas', texto: 'Criou e mestrou cinco mesas.', nivel: 'prata', auto: true, como: 'Mestre cinco mesas.' },
  mestre_20: { icone: '👑', nome: 'Mestre veterano', texto: 'Vinte mesas mestradas.', nivel: 'ouro', auto: true, como: 'Mestre vinte mesas.' },
  jogador_3: { icone: '🎲', nome: 'Aventureiro', texto: 'Jogou em três mesas.', nivel: 'bronze', auto: true, como: 'Jogue em três mesas.' },
  jogador_10: { icone: '🎲', nome: 'Rodado', texto: 'Jogou em dez mesas.', nivel: 'prata', auto: true, como: 'Jogue em dez mesas.' },
  fichas_5: { icone: '📜', nome: 'Elenco', texto: 'Criou cinco personagens.', nivel: 'bronze', auto: true, como: 'Crie cinco personagens.' },
  fichas_20: { icone: '📚', nome: 'Galeria', texto: 'Criou vinte personagens.', nivel: 'prata', auto: true, como: 'Crie vinte personagens.' },
  artesao: {
    icone: '🧱',
    nome: 'Artesão',
    texto: 'Compartilhou uma criação da Oficina.',
    nivel: 'prata',
    auto: true,
    como: 'Compartilhe uma criação da Oficina.'
  }
};
const NIVEIS = [
  ['lenda', 'Lenda'],
  ['ouro', 'Ouro'],
  ['prata', 'Prata'],
  ['bronze', 'Bronze']
];
const ordemDoNivel = chave => NIVEIS.findIndex(([n]) => n === (MEDALHAS[chave] || {}).nivel);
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
function avatarHTML(pessoa, presenca, foto = fotoDoPerfil(pessoa.user_id)) {
  const marca = presenca === true || presenca === 'online' ? ' data-on' : presenca === 'ausente' ? ' data-ausente' : '';
  // foto: a da própria conta (minhaFoto) ou a do perfil da pessoa (042-fotos-dos-perfis.js); sem foto, as iniciais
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
  const perfil = amigos.perfil;
  const status = perfil.status || 'online';
  const botoes = Object.entries(STATUS_TX)
    .map(
      ([k, t]) =>
        `<button data-a="perfilstatus" data-v="${k}" class="${status === k ? 'on' : ''}" aria-pressed="${status === k}">` +
        `<i data-st="${k}"></i>${t}</button>`
    )
    .join('');
  const sistemas = (perfil.sistemas || []).map(s => `<span class="hubTag" data-s="${s}">${SIGLA[s]}</span>`).join('');
  return (
    `<div class="meuCartao"><div class="meuTopo">` +
    avatarHTML(perfil, status === 'invisivel' ? '' : status) +
    `<div><b>${esc(perfil.nome)}</b><small>${esc(perfil.frase || PAPEL_TX[perfil.papel] || 'Sem frase ainda')}</small></div>` +
    `<button class="btn sm hubSec" data-a="perfilmeu">Configurar</button>` +
    `</div>${sistemas ? `<div class="hubTags">${sistemas}</div>` : ''}` +
    `<div class="meuStatus" role="group" aria-label="Seu status">${botoes}</div>` +
    `<p class="hubNota">${STATUS_DICA[status]}</p>${minhasMedalhasCartaoHTML()}</div>`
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
  if (!SUPABASE || !usuarioLogado || amigos.perfil !== undefined) return;
  amigos.perfil = null; // carregando: não pede de novo a cada desenho
  try {
    const colunas = 'user_id,nome,foto,frase,sistemas,papel,msg_de,criado';
    const eu = usuarioLogado.id;
    const dados = r => (r && !r.error ? r.data : null);
    // tudo o que o bloco Amigos precisa sai junto: cada pedido espera só a rede, não o anterior
    const [perfil, codigo, status, medalhas] = await Promise.all([
      SUPABASE.from('perfis').select(colunas).eq('user_id', eu).maybeSingle(),
      SUPABASE.rpc('meu_codigo').then(dados, () => null), // o código de amizade só sai pela função do banco
      SUPABASE.rpc('meu_status').then(dados, () => null), // online, ausente ou invisível: só a própria pessoa lê
      SUPABASE.rpc('medalhas_de', { p_user: eu }).then(dados, () => null),
      carregaAmigos(false) // amigos, conversas e mesas abertas, ao mesmo tempo
    ]);
    let resposta = perfil;
    let meuCodigo = codigo;
    if (resposta && !resposta.error && !resposta.data) {
      // primeira visita: cria o perfil com o nome da conta e os sistemas em que a pessoa tem fichas; o código nasce junto
      const sistemas = Object.entries(hubFichasPorSistema())
        .filter(([, n]) => n > 0)
        .map(([s]) => s);
      resposta = await SUPABASE.from('perfis')
        .insert({ nome: (apelidoDe(usuarioLogado) || 'Aventureiro').slice(0, 40), sistemas })
        .select(colunas)
        .single();
      meuCodigo = await SUPABASE.rpc('meu_codigo').then(dados, () => null);
    }
    if (!resposta || resposta.error || !resposta.data) throw new Error('sem perfil');
    if (!meuCodigo) throw new Error('sem código');
    amigos.perfil = { ...resposta.data, codigo: meuCodigo, status: status || 'online' };
    amigos.minhasMedalhas = medalhas || [];
    ligaVisto();
    escutaMensagens();
    if (view === 'hub' && !$('#modalroot .modal')) desenhaHub();
  } catch (e) {
    // sem perfil (banco fora do ar, ou sem as tabelas do hub): o bloco avisa e não tenta de novo nesta visita
    amigos.erro = 'Os amigos não estão disponíveis agora.';
    amigos.lista = [];
    if (view === 'hub' && !$('#modalroot .modal')) desenhaHub();
  }
}

/* amigos, conversas (060-mensagens.js) e mesas abertas (070-mesas-abertas.js), pedidos juntos.
   redesenha = false quando quem chamou (carregaPerfil) redesenha depois */
async function carregaAmigos(redesenha = true) {
  const [resposta] = await Promise.all([SUPABASE.rpc('meus_amigos'), carregaConversas(), carregaVitrine()]);
  amigos.lista = resposta.error ? [] : resposta.data || [];
  buscaFotosDosPerfis(); // chegam depois e redesenham sozinhas
  if (!redesenha) return;
  escutaMensagens();
  if (view === 'hub' && !$('#modalroot .modal')) desenhaHub();
}

function ligaVisto() {
  if (amigos.vistoLigado) return;
  amigos.vistoLigado = true;
  // o construtor de pedidos do Supabase só envia no then: sem ele, nada sai
  const marca = () => !document.hidden && SUPABASE && usuarioLogado && SUPABASE.rpc('marca_visto').then(() => {});
  marca();
  setInterval(marca, 120000);
  setInterval(() => view === 'hub' && amigos.perfil && carregaAmigos(), 60000);
}

/* ---------- bloco "Amigos" da página principal ---------- */

function amigosHTML() {
  if (!SUPABASE || !usuarioLogado)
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
    `<div class="hubAmigo">${avatarHTML(a, a.presenca || a.online)}` +
    `<button class="hubAmigoNome" data-a="perfilver" data-v="${a.user_id}"><b>${esc(a.nome)}</b>` +
    `<small>${esc(sub)}</small>${a.frase ? `<small class="hubFrase" title="${esc(a.frase)}">${esc(a.frase)}</small>` : ''}</button>${direita}</div>`;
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
  const conversar = a => `<span class="hubConta"><button data-a="dmconversa" data-v="${a.user_id}" data-k="${esc(a.nome)}">Mensagem</button></span>`;
  const presencaTx = a => (a.presenca === 'ausente' ? 'ausente' : a.online ? 'online agora' : quandoVisto(a.visto) || 'offline');
  const lista = listaAgrupadaHTML(aceitos, a => linha(a, conversar(a), presencaTx(a))); // 045-grupos-amigos.js
  const esperando = enviados.length ? `<p class="hubNota">${enviados.length} pedido${enviados.length > 1 ? 's' : ''} esperando resposta.</p>` : '';
  const vazio = !aceitos.length && !recebidos.length ? '<p>Ainda sem amigos por aqui. Passe o seu código para quem joga com você.</p>' : '';
  return (
    `<section class="hubVidro hubSecao"><h2>Amigos` +
    (online ? ` <span class="hubSelo2">${online} online</span>` : '') +
    `</h2>${meuCartaoHTML()}${vazio}<div class="hubAmigos">${pedidos}${lista}</div>${esperando}` +
    `<div class="hubConta">${botaoMensagensHTML()}<button class="btn hubSec" data-a="amigoadd">Adicionar amigo</button>` +
    (aceitos.length ? '<button class="btn hubSec" data-a="gruposorganiza">Grupos</button>' : '') +
    `</div>` +
    `<button class="hubCodigo" data-a="codigocopia" title="Copiar">Seu código de amizade ` +
    `<b>${esc(amigos.perfil.codigo)}</b></button></section>`
  );
}

/* ---------- caixas ---------- */

const medalhaHTML = (chave, extra = '') => {
  const d = MEDALHAS[chave];
  return `<span class="medalha" data-nivel="${d.nivel}" title="${esc(d.texto)}"${extra}><i>${d.icone}</i><b>${esc(d.nome)}</b></span>`;
};
const conhecidas = lista => lista.filter(m => MEDALHAS[m.chave]).sort((a, b) => ordemDoNivel(a.chave) - ordemDoNivel(b.chave));

function medalhasHTML(lista) {
  const minhas = conhecidas(lista);
  if (!minhas.length) return '<p class="mute">Nenhuma medalha ainda.</p>';
  return `<div class="medalhas">${minhas.map(m => medalhaHTML(m.chave)).join('')}</div>`;
}

/* no meu cartão: as medalhas mais brilhantes, e o resto em "Minhas medalhas" */
function minhasMedalhasCartaoHTML() {
  const minhas = conhecidas(amigos.minhasMedalhas || []);
  const mostra = minhas
    .slice(0, 4)
    .map(m => `<span class="medalhaMini" data-nivel="${MEDALHAS[m.chave].nivel}" title="${esc(MEDALHAS[m.chave].nome)}">${MEDALHAS[m.chave].icone}</span>`);
  const resto = minhas.length > 4 ? `<small>+${minhas.length - 4}</small>` : '';
  const rotulo = minhas.length ? `${minhas.length} medalha${minhas.length > 1 ? 's' : ''}` : 'Nenhuma medalha ainda';
  return `<button class="meuMedalhas" data-a="medalhasminhas"><span>${mostra.join('')}${resto}</span><b>${rotulo}</b><em>Ver todas</em></button>`;
}

/* caixa "Minhas medalhas": as que eu tenho, com a data, e as que dá para ganhar jogando */
function minhasMedalhasHTML() {
  const minhas = conhecidas(amigos.minhasMedalhas || []);
  const tenho = new Set(minhas.map(m => m.chave));
  const quando = m => (m.desde ? ` · desde ${new Date(m.desde).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}` : '');
  const ganhas = minhas.length
    ? minhas.map(m => `<div class="medalhaItem">${medalhaHTML(m.chave)}<small>${esc(MEDALHAS[m.chave].texto)}${quando(m)}</small></div>`).join('')
    : '<p class="mute">Você ainda não tem medalhas. Jogue, mestre e crie personagens para ganhar as primeiras.</p>';
  const faltam = Object.keys(MEDALHAS)
    .filter(k => MEDALHAS[k].auto && !tenho.has(k))
    .map(k => `<div class="medalhaItem" data-falta>${medalhaHTML(k)}<small>${esc(MEDALHAS[k].como)}</small></div>`)
    .join('');
  return (
    `<h3>Minhas medalhas</h3><div class="medalhaCaixa"><div class="medalhaLista">${ganhas}</div>` +
    (faltam ? `<h4>Para ganhar jogando</h4><div class="medalhaLista">${faltam}</div>` : '') +
    `</div><p class="hubNota">Há também medalhas especiais, dadas pelo dev a quem ajuda a Forja e a comunidade.</p>` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn pri" data-a="fechamodal">Fechar</button></div>`
  );
}

async function abrePerfil(userId) {
  const resposta = await SUPABASE.from('perfis').select('user_id,nome,foto,frase,sistemas,papel,msg_de,criado').eq('user_id', userId).maybeSingle();
  const pessoa = resposta.data;
  if (!pessoa) return avisoHub('Esse perfil não está disponível.');
  const [{ data: medalhasDela }] = await Promise.all([SUPABASE.rpc('medalhas_de', { p_user: userId }), pedeFotos([userId])]);
  const medalhas = medalhasDela || [];
  const amizade = (amigos.lista || []).find(a => a.user_id === userId);
  const sou = userId === usuarioLogado.id;
  // o código só sai para amigo aceito (codigo_do_amigo, banco/2026-12-23_codigo_do_amigo.sql); sem a função, o perfil abre sem ele
  const codigo =
    !sou && amizade && amizade.estado === 'aceito'
      ? await SUPABASE.rpc('codigo_do_amigo', { p_outro: userId }).then(
          r => (r && !r.error && r.data) || '',
          () => ''
        )
      : sou
        ? amigos.perfil && amigos.perfil.codigo
        : '';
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
  abreJanela(
    `<div class="perfilTopo">` +
      avatarHTML(pessoa, amizade && amizade.online) +
      `<div><h3>${esc(pessoa.nome)}</h3>` +
      `<p class="mute">${esc(PAPEL_TX[pessoa.papel] || '')}${pessoa.papel ? ' · ' : ''}na Forja desde ` +
      new Date(pessoa.criado).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) +
      `</p></div></div>` +
      (pessoa.frase ? `<p class="perfilFrase">${esc(pessoa.frase)}</p>` : '') +
      `${sistemas ? `<div class="hubTags">${sistemas}</div>` : ''}<h4>Medalhas</h4>${medalhasHTML(medalhas)}` +
      (codigo
        ? `<button class="hubCodigo" data-a="codigocopia"${sou ? '' : ` data-v="${esc(codigo)}"`}` +
          ` title="Copiar">Código de amizade <b>${esc(codigo)}</b></button>`
        : '') +
      `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:16px">${acoes}</div>`
  );
}

function editaPerfilHTML() {
  const perfil = amigos.perfil;
  const marca = s => ((perfil.sistemas || []).includes(s) ? ' checked' : '');
  return (
    `<h3>Meu perfil</h3><p class="mute" style="margin:0 0 8px">Nome, foto e frase aparecem para quem tem conta na Forja. A foto é a da sua Conta.</p><label for="pf-nome">Nome</label><input id="pf-nome" maxlength="40" value="${esc(perfil.nome)}">` +
    `<label for="pf-frase">Uma frase sobre você</label>` +
    `<input id="pf-frase" maxlength="160" value="${esc(perfil.frase || '')}" placeholder="Ex.: Mestre de terror nas sextas.">` +
    `<p class="mute" style="margin:12px 0 4px">Sistemas que você joga</p><div class="row" style="gap:12px;flex-wrap:wrap">` +
    ['dnd', 'sw5e', 'cpr'].map(s => `<label class="hubCheck"><input type="checkbox" data-sis="${s}"${marca(s)}> ${SIGLA[s]}</label>`).join('') +
    `</div><label for="pf-papel">Você é mais…</label><select id="pf-papel"><option value="">Prefiro não dizer</option>` +
    Object.entries(PAPEL_TX)
      .map(([k, t]) => `<option value="${k}"${perfil.papel === k ? ' selected' : ''}>${t}</option>`)
      .join('') +
    `</select><label for="pf-msg">Quem pode te mandar mensagem</label><select id="pf-msg">` +
    `<option value="amigos"${perfil.msg_de === 'amigos' ? ' selected' : ''}>Só amigos</option>` +
    `<option value="todos"${perfil.msg_de === 'todos' ? ' selected' : ''}>Qualquer pessoa com conta</option></select>` +
    `<p id="pf-aviso" class="mute" role="status"></p><div class="row" style="gap:8px;justify-content:flex-end">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="perfilsalva">Salvar</button></div>`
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
  const resposta = await SUPABASE.from('perfis').update(mudanca).eq('user_id', usuarioLogado.id);
  if (resposta.error) return ($('#pf-aviso').textContent = 'Não deu para salvar. Confira a conexão e tente de novo.');
  Object.assign(amigos.perfil, mudanca);
  fechaJanela();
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
  const resposta = await SUPABASE.rpc('pedir_amizade', { p_codigo: codigo });
  if (resposta.error) return (aviso.textContent = resposta.error.message || 'Não deu para enviar o pedido.');
  fechaJanela();
  avisoHub(RESPOSTA_PEDIDO[resposta.data] || 'Pronto.');
  carregaAmigos();
}

Object.assign(act, {
  amigoadd() {
    abreJanela(
      `<h3>Adicionar amigo</h3>` +
        `<p class="mute">Peça o código de amizade da pessoa (fica na página principal dela) e cole aqui.</p>` +
        `<label for="am-cod">Código de amizade</label>` +
        `<input id="am-cod" placeholder="FORJA-XXXXXX" autocomplete="off" autocapitalize="characters"` +
        ` style="text-transform:uppercase;letter-spacing:2px"><p id="am-aviso" class="mute" role="status"></p>` +
        `<div class="row" style="gap:8px;justify-content:flex-end">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="amigopede">Mandar pedido</button></div>`
    );
  },
  amigopede() {
    pedeAmizade();
  },
  async amizaderesponde(b) {
    await SUPABASE.rpc('responder_amizade', { p_de: b.dataset.v, p_aceita: b.dataset.k === '1' });
    carregaAmigos();
  },
  async amizadedesfaz(b) {
    await SUPABASE.rpc('desfazer_amizade', { p_outro: b.dataset.v });
    fechaJanela();
    carregaAmigos();
  },
  perfilver(b) {
    abrePerfil(b.dataset.v);
  },
  medalhasminhas() {
    abreJanela(minhasMedalhasHTML());
  },
  perfilmeu() {
    if (!amigos.perfil) return;
    abreJanela(editaPerfilHTML());
  },
  perfilsalva() {
    salvaPerfil();
  },
  async perfilstatus(b) {
    const status = b.dataset.v;
    const antes = amigos.perfil.status;
    amigos.perfil.status = status;
    desenhaHub();
    const resposta = await SUPABASE.from('perfis').update({ status }).eq('user_id', usuarioLogado.id);
    if (resposta.error) {
      amigos.perfil.status = antes;
      desenhaHub();
      avisoHub('Não deu para mudar o status agora.');
    }
  },
  async codigocopia(b) {
    // sem data-v: o meu código; com data-v: o código de um amigo, no perfil dele
    const deAmigo = b && b.dataset && b.dataset.v;
    const codigo = deAmigo || amigos.perfil.codigo;
    try {
      await navigator.clipboard.writeText(codigo);
      avisoHub(deAmigo ? 'Código copiado.' : 'Código copiado. Mande para quem você quer adicionar.');
    } catch (e) {
      avisoHub((deAmigo ? 'Código: ' : 'Seu código: ') + codigo);
    }
  },
  perfilbloqueia(botao) {
    abreJanela(
      `<h3>Bloquear?</h3>` +
        `<p>A pessoa deixa de ser sua amiga, não vê mais o seu perfil e não consegue te mandar pedido nem mensagem. Ela não é` +
        ` avisada. Dá para desbloquear depois.</p><div class="row" style="gap:8px;justify-content:flex-end">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="perfilbloqueiasim" data-v="${botao.dataset.v}">Bloquear</button></div>`
    );
  },
  async perfilbloqueiasim(b) {
    await SUPABASE.rpc('bloquear', { p_outro: b.dataset.v });
    fechaJanela();
    avisoHub('Bloqueado.');
    carregaAmigos();
  },
  perfildenuncia(botao) {
    abreJanela(
      `<h3>Denunciar perfil</h3><p class="mute">Conte o que aconteceu. Só o dono do site lê.</p>` +
        `<textarea id="dn-tx" rows="4" maxlength="1000"></textarea><p id="dn-aviso" class="mute" role="status"></p>` +
        `<div class="row" style="gap:8px;justify-content:flex-end">` +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
        `<button class="btn pri" data-a="perfildenunciasim" data-v="${botao.dataset.v}">Enviar denúncia</button></div>`
    );
  },
  async perfildenunciasim(botao) {
    const motivo = $('#dn-tx').value.trim();
    if (motivo.length < 5) return ($('#dn-aviso').textContent = 'Escreva um pouco mais sobre o que aconteceu.');
    const resposta = await SUPABASE.from('denuncias').insert({ alvo: botao.dataset.v, tipo: 'perfil', motivo });
    if (resposta.error) return ($('#dn-aviso').textContent = 'Não deu para enviar agora.');
    fechaJanela();
    avisoHub('Denúncia enviada. Obrigado por avisar.');
  }
});
