/* ================= CONVERSA E ROLAGENS NO MAPA =================
   Com o mapa aberto, o chat e as rolagens da aba Mesa ficavam fora da vista. Aqui eles têm um painel no próprio mapa (botão "Conversa")
   e, com o painel fechado, cada mensagem ou rolagem de outra pessoa aparece por alguns segundos no canto. */
const TEMPO_DO_AVISO_NO_MAPA = 7000;
const MAXIMO_DE_AVISOS = 3;
let avisosNoMapa = []; // { id, html, ate }: ficam numa lista porque a tela da mesa pode ser redesenhada com eles à vista

const conversaAberta = () => abaDaSessao === 'mapa' && !!MAPA.convAb;
/* quem está vendo a conversa não precisa de aviso nem de contador */
const vendoAConversa = () => view === 'sessao' && (abaDaSessao === 'mesa' || conversaAberta());

/* ---- o que chegou de outras pessoas ---- */
function resumoDaMensagem(mensagem) {
  const privada = mensagem.para ? ' <small>(só para você)</small>' : '';
  return `💬 <b>${esc(mensagem.nick || 'Jogador')}</b>${privada}: ${esc(String(mensagem.texto).slice(0, 140))}`;
}
function resumoDaRolagem(rolagem) {
  const nome = rolagem.personagem || rolagem.nick || 'Jogador';
  return (
    `🎲 <b>${esc(nome)}</b>${rolagem.label ? ' · ' + esc(rolagem.label) : ''}${rolagem.secreta ? ' 🔒' : ''}` +
    `<b class="tot${classeDoDado(rolagem)}">${esc(rolagem.total)}</b>`
  );
}
const classeDoDado = rolagem => (+rolagem.nat === 20 ? ' crit' : +rolagem.nat === 1 ? ' falha' : '');

/* devolve true se o mapa mostrou; em outra aba, quem chamou usa o aviso comum */
function avisaNoMapa(html) {
  if (TV || view !== 'sessao' || abaDaSessao !== 'mapa' || !$('#mpAvisos')) return false;
  avisosNoMapa.push({ id: uid(), html, ate: Date.now() + TEMPO_DO_AVISO_NO_MAPA });
  avisosNoMapa = avisosNoMapa.slice(-MAXIMO_DE_AVISOS);
  desenhaAvisosNoMapa();
  setTimeout(desenhaAvisosNoMapa, TEMPO_DO_AVISO_NO_MAPA + 50);
  return true;
}
const avisoNoMapaHTML = aviso => `<button class="mpaviso" data-a="mpconversa" data-id="${aviso.id}" title="Abrir a conversa">${aviso.html}</button>`;
const avisosNoMapaHTML = () => avisosNoMapa.map(avisoNoMapaHTML).join('');
function desenhaAvisosNoMapa() {
  avisosNoMapa = avisosNoMapa.filter(aviso => aviso.ate > Date.now());
  const caixa = $('#mpAvisos');
  if (!caixa) return;
  // só entra e sai o que mudou: redesenhar tudo repetiria a animação dos que já estavam lá
  const ids = new Set(avisosNoMapa.map(aviso => aviso.id));
  [...caixa.children].forEach(el => ids.has(el.dataset.id) || el.remove());
  avisosNoMapa.filter(aviso => !caixa.querySelector(`[data-id="${aviso.id}"]`)).forEach(aviso => caixa.insertAdjacentHTML('beforeend', avisoNoMapaHTML(aviso)));
}
/* chamada por puxaChat e puxaRolagens, só com o que veio de outras pessoas */
function chegouMensagem(novas) {
  if (TV || !novas.length || vendoAConversa()) return;
  mesaNaoLidas += novas.length;
  desenhaContadorDaConversa();
  const ultima = novas[novas.length - 1];
  if (!avisaNoMapa(resumoDaMensagem(ultima))) avisoRapido(resumoDaMensagem(ultima), 6000);
}
function chegouRolagem(novas) {
  if (TV || !novas.length || vendoAConversa()) return;
  if (view === 'sessao' && abaDaSessao === 'mapa') novas.slice(-MAXIMO_DE_AVISOS).forEach(rolagem => avisaNoMapa(resumoDaRolagem(rolagem)));
  else avisoDaMesa(novas[novas.length - 1]);
}
function avisoRapido(html, tempo) {
  const el = elementoDoAviso();
  el.innerHTML = html;
  el.className = 'show';
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), tempo);
}

/* ---- botão da barra ---- */
const contadorDaConversaHTML = () => (mesaNaoLidas ? `<i class="cvn">${mesaNaoLidas > 9 ? '9+' : mesaNaoLidas}</i>` : '');
function botaoDaConversaHTML() {
  const aberta = conversaAberta();
  return (
    `<button class="mpt${aberta ? ' on' : ''}" data-a="mpconversa" data-tip="Conversa e rolagens" aria-pressed="${aberta}"` +
    ` aria-label="Conversa e rolagens${mesaNaoLidas ? `, ${mesaNaoLidas} novas` : ''}">` +
    `<span class="ic">💬</span><span class="nm">Conversa</span>${contadorDaConversaHTML()}</button>`
  );
}
function desenhaContadorDaConversa() {
  const botao = $('.mprail [data-a=mpconversa]');
  if (botao) botao.outerHTML = botaoDaConversaHTML();
}

/* ---- painel ---- */
const FILTROS_DA_CONVERSA = [
  ['', 'Tudo'],
  ['msg', 'Mensagens'],
  ['rol', 'Rolagens']
];
function mensagemNoPainelHTML(mensagem) {
  const minha = mensagem.user_id === usuarioLogado.id;
  const destino = mensagem.para ? `<span class="cpv">${minha ? 'privada para ' + esc(nomeNoChat(mensagem.para)) : 'só para você'}</span>` : '';
  return (
    `<div class="cvi msg${minha ? ' eu' : ''}${mensagem.para ? ' priv' : ''}">` +
    `<div class="cvq"><b>${mensagem.user_id === SESSAO.mestre ? '👑 ' : ''}${esc(mensagem.nick || 'Jogador')}</b>${destino}<time>${horaDaMesa(mensagem.criada)}</time></div>` +
    `<div class="cb">${chatTx(mensagem.texto)}</div></div>`
  );
}
function rolagemNoPainelHTML(rolagem) {
  return (
    `<div class="cvi rol"><div class="cvq"><b>${esc(rolagem.personagem || rolagem.nick || 'Jogador')}</b><time>${horaDaMesa(rolagem.criada)}</time></div>` +
    `<div class="cvr"><span>${esc(rolagem.label || 'Rolagem')}${rolagem.secreta ? ' <span title="Só o mestre e quem rolou veem">🔒</span>' : ''}` +
    `<small>${esc(rolagem.det || '')}</small></span><b class="tot${classeDoDado(rolagem)}">${esc(rolagem.total)}</b></div></div>`
  );
}
function linhasDaConversaHTML() {
  const filtro = MAPA.convFiltro || '';
  const quando = x => Date.parse(x.criada) || 0;
  const mensagens = filtro === 'rol' ? [] : mensagensDaMesa.map(x => [quando(x), mensagemNoPainelHTML(x)]);
  const rolagens = filtro === 'msg' ? [] : [...rolagensDaMesa].reverse().map(x => [quando(x), rolagemNoPainelHTML(x)]);
  const linhas = [...mensagens, ...rolagens].sort((a, b) => a[0] - b[0]).map(linha => linha[1]);
  if (linhas.length) return linhas.join('');
  return `<p class="mute">${filtro === 'rol' ? 'Nenhuma rolagem ainda.' : filtro === 'msg' ? 'Nenhuma mensagem ainda.' : 'Nada por aqui ainda. Diga oi para a mesa!'}</p>`;
}
function conversaNoMapaHTML() {
  if (!conversaAberta()) return '';
  const filtros = FILTROS_DA_CONVERSA.map(([valor, nome]) => {
    const ligado = (MAPA.convFiltro || '') === valor;
    return `<button data-a="mpconvfiltro" data-v="${valor}" class="${ligado ? 'on' : ''}" aria-pressed="${ligado}">${nome}</button>`;
  }).join('');
  const escrever = mesaChatDesligado
    ? ''
    : `${chatParaHTML()}<form class="chatf" autocomplete="off"><input name="m" maxlength="1000" placeholder="${esc(chatSemFoto())}" aria-label="Mensagem">` +
      `<button class="btn pri" type="submit">Enviar</button></form>`;
  return (
    `<section class="cvcard" aria-label="Conversa e rolagens"><div class="cvtopo"><div class="cvtabs" role="group" aria-label="Mostrar">${filtros}</div>` +
    `<button class="x" data-a="mpconversa" aria-label="Fechar a conversa">×</button></div>` +
    `<div class="cvlista" id="mpConvL" aria-live="polite">${linhasDaConversaHTML()}</div><div class="cvpe">${escrever}</div></section>`
  );
}
/* acompanha o fim da lista, a não ser que a pessoa tenha subido para ler */
function desenhaConversaNoMapa() {
  const lista = $('#mpConvL');
  if (!lista) return;
  const noFim = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 80;
  lista.innerHTML = linhasDaConversaHTML();
  if (noFim) lista.scrollTop = lista.scrollHeight;
}
function abreOuFechaConversa() {
  MAPA.convAb = !MAPA.convAb;
  if (MAPA.convAb) {
    mesaNaoLidas = 0;
    avisosNoMapa = [];
    desenhaAvisosNoMapa();
  }
  redesenhaConversaNoMapa();
  desenhaBarraDaMesa();
}
function redesenhaConversaNoMapa() {
  const caixa = $('#mpConv');
  if (!caixa) return;
  caixa.innerHTML = conversaNoMapaHTML();
  const lista = $('#mpConvL');
  if (lista) lista.scrollTop = lista.scrollHeight;
  if (MAPA.convAb && matchMedia('(pointer:fine)').matches) {
    const campo = caixa.querySelector('.chatf input');
    if (campo) campo.focus({ preventScroll: true });
  }
}
