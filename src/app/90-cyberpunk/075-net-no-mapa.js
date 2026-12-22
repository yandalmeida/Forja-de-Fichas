/* ================= NET NO MAPA =================
   O ponto de acesso de uma arquitetura é um token do mapa (dados.netp = id da arquitetura), posto pelo mestre no quadro da NET.
   Quem tem o token a até 6 m dele vê "Conectar à NET" no painel do próprio token; conectar abre o quadro da arquitetura.
   As regras (Ações na NET, alcance, desconexão insegura) ficam no módulo net (src/mod/net/030-regras-acesso.js).
   Também aqui: o ataque de uma torreta ou drone controlado pela NET, que usa as perícias do netrunner (livro, p. 213). */

const CP_NET_ALCANCE = 6;

function cpNetArquiteturas() {
  return [...MO.m.values()].filter(o => o.tipo === 'net' && o.dados);
}
function cpNetDistancia(token, idArquitetura) {
  const pontos = [...MP.toks.values()].filter(t => t.dados && t.dados.netp === idArquitetura);
  return pontos.length ? Math.min(...pontos.map(ponto => cpMetros(token, ponto))) : Infinity;
}

/* bloco do painel do token: conectar, estar conectado ou só ver o ponto de acesso */
function cpNetPainelHTML(token) {
  if (!SES || !sesCpr(SES) || !token || !token.dados) return '';
  const meu = aoeMeuTok();
  if (!meu) return token.dados.netp && SES.souMestre ? `<div class="mpmont cpnetp">⚡ Ponto de acesso da NET</div>` : '';
  const estado = meu.dados && meu.dados.net;
  const mostrar = token.id === meu.id || token.dados.netp;
  if (!mostrar) return '';
  if (estado) {
    const arquitetura = MO.m.get(estado.a);
    return `<div class="mpmont cpnetp">⚡ Na NET: <b>${esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?')}</b>
      <button class="btn sm pri" data-a="cpNetMesa">Abrir a arquitetura</button></div>`;
  }
  const perto = cpNetArquiteturas().filter(o => cpNetDistancia(meu, o.id) <= CP_NET_ALCANCE);
  if (perto.length) {
    return `<div class="mpmont cpnetp">${perto.map(o => `<button class="btn sm pri" data-a="cpNetConectaMapa" data-id="${esc(o.id)}">
      ⚡ Conectar à NET: ${esc(o.dados.nome || 'Arquitetura')}</button>`).join('')}<small class="mute">Conectar gasta 1 Ação na NET.</small></div>`;
  }
  if (token.dados.netp) {
    const arquitetura = MO.m.get(token.dados.netp);
    return `<div class="mpmont cpnetp">⚡ Ponto de acesso: <b>${esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?')}</b>
      <small class="mute">Chegue a até ${CP_NET_ALCANCE} m para conectar (você está a ${cpNetDistancia(meu, token.dados.netp)} m).</small></div>`;
  }
  return '';
}

/* chamado quando os tokens mudam: conectado e longe do ponto de acesso → o módulo cuida da desconexão insegura */
function cpNetVigia() {
  const meu = SES && typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
  if (!meu || !meu.dados || !meu.dados.net) return;
  const vigiar = net => net.vigiarDistancia();
  if (cpNetModulo) vigiar(cpNetModulo);
  else modulo('net').then(net => {
    cpNetModulo = net;
    vigiar(net);
  }).catch(() => {});
}

/* ---------- ataque de uma defesa controlada pela NET ---------- */
const CP_PERICIA_DO_TIPO = {pistola: 'armas_curtas', smg: 'armas_curtas', escopeta: 'fuzil', rifle: 'fuzil', sniper: 'fuzil', arco: 'arqueirismo',
  granada: 'armas_pesadas', missil: 'armas_pesadas', arremesso: 'atletismo', branca: 'armas_brancas', briga: 'briga', marcial: 'briga'};

function cpPelaNet(fonte) {
  return !!(fonte && MP.cpFonte === fonte.id && SES && !SES.souMestre && !fonte.membro);
}
function cpBaseRede(ficha, tipo, rajada) {
  const pericia = rajada ? 'automatica' : CP_PERICIA_DO_TIPO[tipo] || 'armas_curtas';
  const calculo = cpCalc(ficha);
  const nivel = +ficha.cp.per[pericia] || 0;
  const atributo = tipo === 'branca' || tipo === 'briga' || tipo === 'marcial' ? 'des' : 'ref';
  return {base: calculo.at[atributo] + nivel, mod: calculo.mod,
    termos: [[atributo.toUpperCase(), calculo.at[atributo]], [(cpPerDe(pericia) || [0, pericia])[1], nivel]]};
}
/* munição gasta pela NET fica no estado do netrunner (o jogador não grava no token da torreta) */
function cpNetMunUsada(idToken, indice) {
  const meu = aoeMeuTok();
  return (((meu && meu.dados && meu.dados.net) || {}).mun || {})[idToken + '-' + indice] || 0;
}
function cpNetMunGasta(idToken, indice, quantas) {
  const meu = aoeMeuTok();
  const estado = meu && meu.dados && meu.dados.net;
  if (!estado) return;
  const chave = idToken + '-' + indice;
  mpDadosSalva(meu, {net: {...estado, mun: {...(estado.mun || {}), [chave]: ((estado.mun || {})[chave] || 0) + quantas}}});
}
function cpRedeArmasHTML(fonte, armas, escolhida, ficha) {
  if (!armas.length) return '<p class="mute">Esta defesa não tem arma cadastrada (o mestre põe no painel do PNJ).</p>';
  const opcoes = armas.map((arma, i) => {
    const conta = cpBaseRede(ficha, arma.tp);
    const sobra = arma.cap ? Math.max(0, (+arma.mun || 0) - cpNetMunUsada(fonte.id, i)) + '/' + arma.cap : '';
    return `<option value="${i}"${escolhida === arma ? ' selected' : ''}>${esc(arma.n)} · ${esc(arma.dano)} · sua base ${conta.base}${sobra ? ' · ' + sobra : ''}</option>`;
  }).join('');
  return `<label class="cpatqw">Arma de ${esc(mpInfo(fonte).nome)} <small>pela NET: você atira com as suas perícias</small>
    <select id="cpq-w">${opcoes}</select></label>`;
}
function cpRedeResolve(fonte, rajada) {
  const ficha = minhaFicha();
  const indice = +(($('#cpq-w') || {}).value);
  const arma = ((fonte.dados || {}).armas || [])[indice];
  if (!ficha || !ehCpr(ficha) || !arma) {
    sesAvisoTxt('Escolha uma arma da defesa.');
    return null;
  }
  const sobra = arma.cap ? (+arma.mun || 0) - cpNetMunUsada(fonte.id, indice) : null;
  if (arma.cap && sobra <= 0) {
    sesAvisoTxt('Sem munição na ' + arma.n + '.');
    return null;
  }
  const conta = cpBaseRede(ficha, arma.tp, rajada);
  return {
    arma: {n: arma.n, tp: arma.tp, dano: arma.dano, meio: !!(CP_CC[arma.tp] && CP_CC[arma.tp][1]), cdt: +arma.cdt || 1, M: cpModos(arma, arma.tp)},
    base: conta.base + conta.mod,
    termos: [...conta.termos, ...(conta.mod ? [['ferimento', conta.mod]] : [])],
    gasta: arma.cap ? (quantas = 1) => cpNetMunGasta(fonte.id, indice, quantas) : null,
    mun: sobra,
  };
}

Object.assign(act, {
  cpNetConectaMapa(botao) {
    modulo('net').then(net => {
      cpNetModulo = net;
      net.conectarPeloMapa(botao.dataset.id);
    }).catch(() => sesAvisoTxt('Não deu para carregar a NET. Recarregue a página.'));
  },
});
