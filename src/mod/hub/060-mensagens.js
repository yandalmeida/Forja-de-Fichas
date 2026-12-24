/* ================= MENSAGEM DIRETA (hub, etapa 4) =================
   Banco: banco/2026-12-23_mensagens.sql (tabela mensagens, minhas_conversas(), marca_lidas(), pode_mandar()).
   - O botão "Mensagens" no bloco de amigos mostra quantas não foram lidas.
   - A caixa de mensagens tem a lista de conversas e, ao tocar numa, a conversa com o campo de escrever.
   - As que chegam vêm pelo tempo real do Supabase: com a conversa aberta, aparecem nela; senão, viram aviso. */

const conversa = { lista: null, com: null, nomeCom: '', mensagens: [], canal: null, naoLidas: 0 };

async function carregaConversas() {
  const resposta = await SUPABASE.rpc('minhas_conversas');
  conversa.lista = resposta.error ? [] : resposta.data || [];
  conversa.naoLidas = conversa.lista.reduce((soma, c) => soma + Number(c.nao_lidas || 0), 0);
}

/* escuta as mensagens que chegam para mim (uma assinatura só, ligada na primeira vez que o hub abre) */
function escutaMensagens() {
  if (conversa.canal || !SUPABASE || !SUPABASE.channel || !usuarioLogado) return;
  conversa.canal = SUPABASE.channel('dm-' + usuarioLogado.id).on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'mensagens', filter: 'para=eq.' + usuarioLogado.id },
    evento => chegouMensagem(evento.new)
  );
  conversa.canal.subscribe();
}

async function chegouMensagem(mensagem) {
  if (!mensagem) return;
  if (conversa.com === mensagem.de && $('#dmConversa')) {
    conversa.mensagens.push(mensagem);
    desenhaConversa();
    SUPABASE.rpc('marca_lidas', { p_de: mensagem.de }).then(() => {}); // só envia no then
    return;
  }
  await carregaConversas();
  const de = (conversa.lista || []).find(c => c.user_id === mensagem.de);
  avisoHub('Nova mensagem de ' + ((de && de.nome) || 'alguém') + '.');
  if (view === 'hub' && !$('#modalroot .modal')) desenhaHub();
}

/* o número de não lidas no botão "Mensagens" (bloco de amigos) */
function botaoMensagensHTML() {
  const n = conversa.naoLidas;
  return `<button class="btn hubSec" data-a="dmabre">Mensagens${n ? ` <span class="hubSelo2 hubSeloEscuro">${n}</span>` : ''}</button>`;
}

const horaCurta = quando => {
  const d = new Date(quando);
  const hoje = new Date().toDateString() === d.toDateString();
  return hoje ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
};

function listaConversasHTML() {
  if (!conversa.lista) return '<p class="mute">Carregando…</p>';
  if (!conversa.lista.length) return '<p class="mute">Nenhuma conversa ainda. Toque em "Mensagem" no perfil de um amigo para começar.</p>';
  return (
    `<div class="dmLista">` +
    conversa.lista
      .map(
        c =>
          `<button class="dmItem" data-a="dmconversa" data-v="${c.user_id}">${avatarHTML(c, false)}<span><b>${esc(c.nome)}</b>` +
          `<small>${c.minha ? 'Você: ' : ''}${esc(String(c.ultima).slice(0, 80))}</small></span>` +
          `<span class="dmQuando">${horaCurta(c.quando)}${Number(c.nao_lidas) ? `<i>${c.nao_lidas}</i>` : ''}</span></button>`
      )
      .join('') +
    `</div>`
  );
}

async function abreMensagens() {
  abreJanela('<h3>Mensagens</h3><p class="mute">Carregando…</p>');
  await carregaConversas();
  abreJanela(`<h3>Mensagens</h3>${listaConversasHTML()}`);
}

function bolhasHTML() {
  if (!conversa.mensagens.length) return '<p class="mute dmVazio">Diga oi!</p>';
  return conversa.mensagens
    .map(m => `<div class="dmBolha${m.de === usuarioLogado.id ? ' minha' : ''}"><p>${esc(m.texto)}</p><small>${horaCurta(m.criada)}</small></div>`)
    .join('');
}

function desenhaConversa() {
  const caixa = $('#dmBolhas');
  if (!caixa) return;
  caixa.innerHTML = bolhasHTML();
  caixa.scrollTop = caixa.scrollHeight;
}

async function abreConversa(userId, nome) {
  conversa.com = userId;
  conversa.nomeCom = nome || ((conversa.lista || []).find(c => c.user_id === userId) || {}).nome || '';
  conversa.mensagens = [];
  abreJanela(
    `<div id="dmConversa"><header class="dmTopo">` +
      `<button class="btn sm ghost" data-a="dmabre" aria-label="Voltar às conversas">‹</button>` +
      `<b>${esc(conversa.nomeCom)}</b></header><div id="dmBolhas" class="dmBolhas" aria-live="polite">` +
      `<p class="mute">Carregando…</p></div><div class="dmEscreve">` +
      `<textarea id="dm-tx" rows="1" maxlength="2000" placeholder="Escreva uma mensagem"></textarea>` +
      `<button class="btn pri" data-a="dmenvia">Enviar</button></div><p id="dm-aviso" class="mute" role="status"></p></div>`
  );
  const eu = usuarioLogado.id;
  const resposta = await SUPABASE.from('mensagens')
    .select('id,de,para,texto,criada,lida')
    .or(`and(de.eq.${eu},para.eq.${userId}),and(de.eq.${userId},para.eq.${eu})`)
    .order('criada', { ascending: true })
    .limit(200);
  if (conversa.com !== userId) return; // abriu outra conversa enquanto esta carregava
  conversa.mensagens = resposta.data || [];
  desenhaConversa();
  await SUPABASE.rpc('marca_lidas', { p_de: userId });
  carregaConversas().then(() => view === 'hub' && desenhaHubSemFecharCaixa());
}

/* redesenha a página por trás sem fechar a caixa aberta */
function desenhaHubSemFecharCaixa() {
  const caixa = $('#modalroot').innerHTML;
  desenhaHub();
  if (!$('#modalroot').innerHTML) $('#modalroot').innerHTML = caixa;
}

async function enviaMensagem() {
  const campo = $('#dm-tx');
  const texto = campo.value.trim();
  if (!texto) return;
  campo.value = '';
  const resposta = await SUPABASE.from('mensagens').insert({ para: conversa.com, texto }).select('id,de,para,texto,criada,lida').single();
  if (resposta.error) {
    campo.value = texto;
    $('#dm-aviso').textContent = /Muitas mensagens/.test(resposta.error.message)
      ? 'Muitas mensagens seguidas. Espere um pouco.'
      : 'Não deu para mandar. Essa pessoa pode aceitar mensagens só de amigos.';
    return;
  }
  conversa.mensagens.push(resposta.data);
  desenhaConversa();
}

Object.assign(act, {
  dmabre() {
    conversa.com = null;
    abreMensagens();
  },
  dmconversa(b) {
    abreConversa(b.dataset.v, b.dataset.k);
  },
  dmenvia() {
    enviaMensagem();
  }
});

/* Enter manda; Shift+Enter quebra a linha */
document.addEventListener('keydown', evento => {
  if (evento.key !== 'Enter' || evento.shiftKey || !evento.target || evento.target.id !== 'dm-tx') return;
  evento.preventDefault();
  enviaMensagem();
});
