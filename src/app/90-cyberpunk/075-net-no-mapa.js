/* exported cpNetCarnalNaRodada, cpNetComecaAPor, cpPelaNet, cpRedeArmasHTML, cpRedeResolve */
/* ================= NET NO MAPA =================
   O ponto de acesso de uma arquitetura é um token do mapa (dados.netp = id da arquitetura), posto pelo mestre no quadro da NET.
   Quem tem o token a até 6 m dele vê "Conectar à NET" no painel do próprio token; conectar abre o quadro da arquitetura.
   As regras (Ações na NET, alcance, desconexão insegura) ficam no módulo net (src/mod/net/030-regras-acesso.js).
   Também aqui: o ataque de uma torreta ou drone controlado pela NET, que usa as perícias do netrunner (livro, p. 213),
   o botão ⚡ da barra do mapa, o toque que põe um ponto de acesso, o Scanner e a regra "Ação Carnal ou Ações na NET". */

const CP_NET_ALCANCE = 6;

function cpNetArquiteturas() {
  return [...MO.m.values()].filter(o => o.tipo === 'net' && o.dados);
}
/* livro: a parede bloqueia a conexão ao ponto de acesso (porta aberta não); andar diferente do mapa também */
function cpNetParedeEntre(a, b) {
  if (typeof cruzaMuro !== 'function' || typeof andDe !== 'function') return false;
  if (andDe(a) !== andDe(b)) return true;
  const meio = t => (mpCel() * (+t.tam || 1)) / 2;
  return cruzaMuro(a.x + meio(a), a.y + meio(a), b.x + meio(b), b.y + meio(b), andDe(a));
}
/* pontos escondidos não contam para o jogador (só o Scanner revela), nem os atrás de parede */
function cpNetDistancia(token, idArquitetura) {
  const pontos = [...MP.toks.values()].filter(t => t.dados && t.dados.netp === idArquitetura && (!t.oculto || SES.souMestre) && !cpNetParedeEntre(token, t));
  return pontos.length ? Math.min(...pontos.map(ponto => cpMetros(token, ponto))) : Infinity;
}
const cpNetMinhaFicha = () => {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  return ficha && ehCpr(ficha) ? ficha : null;
};
const cpNetEhNetrunner = ficha => !!(ficha && ficha.cp.papel === 'netrunner' && (+ficha.cp.hab || 0) > 0);
/* alcance do ponto de acesso: 6 m, ou 8 m com o hardware Range Upgrade */
const cpNetAlcanceDe = ficha => (ficha && ficha.cp.deck && (ficha.cp.deck.hw || []).includes('range') ? 8 : CP_NET_ALCANCE);

/* ---------- botão ⚡ na barra do mapa ---------- */
function cpNetBotaoDoMapa() {
  if (!SES || typeof sesCpr !== 'function' || !sesCpr(SES)) return '';
  /* a mesa de Cyberpunk abriu: já baixa a janela de ataque, para o primeiro tiro não esperar a rede */
  if (!cpAtaqueMod) cpAtaqueCarrega().catch(() => {});
  const meu = typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
  const conectado = !!(meu && meu.dados && meu.dados.net);
  const publica = cpNetArquiteturas().some(o => o.dados.pub);
  const dica = SES.souMestre ? 'NET: montar arquiteturas e pôr pontos de acesso' : conectado ? 'NET: você está conectado' : 'NET: invasões da rede';
  return (
    `<button class="mpt${conectado ? ' on' : ''}${publica && !SES.souMestre ? ' tem' : ''}" data-a="cpNetMesa" data-tip="${dica}" aria-label="${dica}">` +
    '<span class="ic">⚡</span></button>'
  ); // o Saque fica em Tokens → Saques, como nos outros sistemas (act.mpsaque)
}

/* o botão ⚡ acende sem esperar a barra redesenhar: conectado (on) e, para quem não é mestre, invasão pública aberta (tem) */
function cpNetBotaoAtualiza() {
  const botao = document.querySelector('.mprail [data-a=cpNetMesa]');
  if (!botao || !SES) return;
  const meu = typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
  botao.classList.toggle('on', !!(meu && meu.dados && meu.dados.net));
  botao.classList.toggle('tem', !SES.souMestre && cpNetArquiteturas().some(o => o.dados.pub));
}

/* ---------- Ação Carnal ou Ações na NET (livro: no turno, uma ou outra; o movimento vale nos dois casos) ---------- */
let cpNetCarnal = '';
function cpNetChaveDaRodada() {
  const iniciativa = typeof iniObj === 'function' ? iniObj() : null;
  return iniciativa && iniciativa.dados && iniciativa.dados.on ? 'r' + (iniciativa.dados.r || 1) + '@' + (iniciativa.dados.cid || '') : '';
}
function cpNetCarnalNaRodada() {
  const chave = cpNetChaveDaRodada();
  return !!chave && cpNetCarnal === chave;
}
function cpNetUsouNetNaRodada() {
  const meu = typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
  const turno = meu && meu.dados && meu.dados.net && meu.dados.net.ac;
  const chave = cpNetChaveDaRodada();
  return !!(chave && turno && turno.k === chave && turno.n > 0);
}
/* chamado antes de uma Ação Carnal do meu token: bloqueia se já usei Ações na NET nesta rodada; senão marca a rodada */
function cpNetPodeCarnal() {
  const chave = cpNetChaveDaRodada();
  if (!chave) return true;
  if (cpNetUsouNetNaRodada()) {
    sesAvisoTxt('Você usou Ações na NET neste turno: a Ação Carnal fica para o próximo.');
    return false;
  }
  cpNetCarnal = chave;
  return true;
}

/* Correr, Estabilizar, Recarregar e Levantar no painel do turno também são Ações Carnais: passam pela mesma regra.
   O painel é da mesa (20-mesa); aqui só embrulhamos a ação dele, sem mexer no código de lá */
const CP_ACOES_CARNAIS_DO_TURNO = new Set(['dash', 'estab', 'rec', 'lev']);
aoIniciar(() => {
  const acaoDoPainel = act.ecoac;
  if (typeof acaoDoPainel !== 'function') return;
  act.ecoac = function (botao, evento) {
    if (SES && sesCpr(SES) && CP_ACOES_CARNAIS_DO_TURNO.has(botao.dataset.v)) {
      const meu = typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
      if (meu && meu.id === botao.dataset.id && !cpNetPodeCarnal()) return;
    }
    return acaoDoPainel.call(this, botao, evento);
  };
});

/* ---------- pôr um ponto de acesso tocando no mapa (mestre) ---------- */
let cpNetPondo = null;
function cpNetComecaAPor(pedido) {
  cpNetPondo = pedido;
  closeModal();
  let aviso = $('#netpoe');
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.id = 'netpoe';
    aviso.setAttribute('role', 'status');
    document.body.appendChild(aviso);
  }
  aviso.innerHTML =
    `<b>📌 Toque no mapa onde fica o ponto de acesso</b><span>` +
    (pedido.oculto ? 'Ele fica escondido: só aparece para quem passar do DV ' + pedido.dv + ' com o Scanner.' : 'Os jogadores vão ver o ponto no mapa.') +
    `</span>` +
    `<button class="btn sm ghost" data-a="cpNetPorCancela">Cancelar</button>`;
}
function cpNetParaDePor() {
  cpNetPondo = null;
  const aviso = $('#netpoe');
  if (aviso) aviso.remove();
}
document.addEventListener(
  'pointerdown',
  evento => {
    if (!cpNetPondo) return;
    const mapa = $('#mapa');
    if (!mapa || !mapa.contains(evento.target) || evento.target.closest('button, .mapabar, input, select')) return;
    evento.preventDefault();
    evento.stopPropagation();
    const pedido = cpNetPondo;
    cpNetParaDePor();
    const ponto = mpMundo(evento.clientX, evento.clientY);
    const celula = mpCel();
    mpNovoTok({
      nome: 'Ponto de acesso: ' + pedido.nome,
      cor: '#06b6d4',
      img: cpNetIcone(),
      tam: 1,
      oculto: pedido.oculto,
      x: ponto.x - celula / 2,
      y: ponto.y - celula / 2,
      dados: { netp: pedido.a, netdv: pedido.dv }
    }).then(ok => {
      if (!ok) return;
      sesAvisoTxt(pedido.oculto ? 'Ponto de acesso escondido no mapa (só você vê). O Scanner dos netrunners pode revelar.' : 'Ponto de acesso no mapa.');
      act.cpNetMesa();
    });
  },
  true
);
document.addEventListener('keydown', evento => {
  if (cpNetPondo && evento.key === 'Escape') cpNetParaDePor();
});

/* ícone do ponto de acesso: um terminal desenhado uma vez (PNG, o formato que os tokens aceitam) */
let cpNetIconeFeito = '';
function cpNetIcone() {
  if (cpNetIconeFeito) return cpNetIconeFeito;
  const tela = document.createElement('canvas');
  tela.width = tela.height = 96;
  const c = tela.getContext('2d');
  c.fillStyle = '#041018';
  c.fillRect(0, 0, 96, 96);
  c.strokeStyle = '#00e5ff';
  c.lineWidth = 5;
  c.shadowColor = '#00e5ff';
  c.shadowBlur = 8;
  c.beginPath();
  c.roundRect ? c.roundRect(18, 22, 60, 40, 6) : c.rect(18, 22, 60, 40);
  c.stroke();
  c.beginPath();
  c.moveTo(48, 62);
  c.lineTo(48, 72);
  c.moveTo(34, 74);
  c.lineTo(62, 74);
  c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = '#00ffaa';
  c.font = 'bold 22px monospace';
  c.fillText('>_', 28, 50);
  cpNetIconeFeito = tela.toDataURL('image/png');
  return cpNetIconeFeito;
}

/* bloco do painel do token: conectar, estar conectado ou só ver o ponto de acesso */
function cpNetPainelHTML(token) {
  if (!SES || !sesCpr(SES) || !token || !token.dados) return '';
  const meu = aoeMeuTok();
  if (!meu) {
    if (!token.dados.netp || !SES.souMestre) return '';
    const arquitetura = MO.m.get(token.dados.netp);
    return (
      `<div class="mpmont cpnetp">⚡ Ponto de acesso: <b>${esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?')}</b>
      ${token.oculto ? `<small class="mute">Escondido · o Scanner acha com mais de ${+token.dados.netdv || 13}.</small>` : ''}
` + `      <button class="btn sm" data-a="cpNetMesa">Abrir a arquitetura</button></div>`
    );
  }
  const estado = meu.dados && meu.dados.net;
  const mostrar = token.id === meu.id || token.dados.netp;
  if (!mostrar) return '';
  if (estado) {
    const arquitetura = MO.m.get(estado.a);
    const ficha = cpNetMinhaFicha();
    const fogo = ficha && (ficha.cp.efx || []).some(e => e.fogo) && token.id === meu.id;
    return (
      `<div class="mpmont cpnetp">⚡ Na NET: <b>${esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?')}</b>
      <button class="btn` +
      ` sm pri" data-a="cpNetMesa">Abrir a arquitetura</button>${fogo ? '<button class="btn sm" data-a="cpNetApagaFogo">🔥 Apagar o fogo</button>' : ''}</div>`
    );
  }
  const ficha = cpNetMinhaFicha();
  const alcance = cpNetAlcanceDe(ficha);
  const netrunner = cpNetEhNetrunner(ficha);
  const fogo = ficha && (ficha.cp.efx || []).some(e => e.fogo);
  const apagar = fogo && token.id === meu.id ? '<button class="btn sm" data-a="cpNetApagaFogo">🔥 Apagar o fogo (Ação Carnal)</button>' : '';
  const perto = netrunner ? cpNetArquiteturas().filter(o => cpNetDistancia(meu, o.id) <= alcance) : [];
  const scanner =
    netrunner && token.id === meu.id
      ? '<button class="btn sm" data-a="cpNetScanner" title="Ação Carnal: Interface + 1d10 ' + 'para achar pontos de acesso escondidos">🔎 Scanner</button>'
      : '';
  if (perto.length) {
    return (
      `<div class="mpmont cpnetp">${perto
        .map(
          o => `<button class="btn sm pri" data-a="cpNetConectaMapa" data-id="${esc(o.id)}">
      ⚡ Conectar à NET: ${esc(o.dados.nome || 'Arquitetura')}</button>`
        )
        .join('')}${scanner}${apagar}<small` + ` class="mute">Conectar gasta 1 Ação na NET.</small></div>`
    );
  }
  if (token.dados.netp) {
    const arquitetura = MO.m.get(token.dados.netp);
    return (
      `<div class="mpmont cpnetp">⚡ Ponto de acesso: <b>${esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?')}</b>
      <small` +
      (` class="mute">` +
        (netrunner ? `Chegue a até ${alcance} m para conectar (você está a ${cpNetDistancia(meu, token.dados.netp)} m).` : 'Só netrunners conectam aqui.') +
        `</small>`) +
      `</div>`
    );
  }
  return scanner || apagar ? `<div class="mpmont cpnetp">${scanner}${apagar}</div>` : '';
}

/* chamado quando os tokens mudam: conectado e longe do ponto de acesso → o módulo cuida da desconexão insegura */
/* também: avisos de golpe da NET, fogo, iniciativa dos inimigos, Scanner (o módulo só carrega se houver algo da NET na mesa) */
let cpNetCarregando = false;
function cpNetVigia() {
  if (!SES || typeof sesCpr !== 'function' || !sesCpr(SES)) return;
  cpNetBotaoAtualiza();
  const meu = typeof aoeMeuTok === 'function' ? aoeMeuTok() : null;
  const ficha = cpNetMinhaFicha();
  const temAlgo =
    (meu && meu.dados && meu.dados.net) ||
    (ficha && (ficha.cp.efx || []).some(e => e.fogo)) ||
    [...MO.m.values()].some(o => o.tipo === 'net' || o.tipo === 'neta');
  if (!temAlgo) return;
  if (SES.souMestre) cpNetIconesVelhos();
  if (cpNetModulo) {
    cpNetModulo.vigiar();
    return;
  }
  if (cpNetCarregando) return;
  cpNetCarregando = true;
  moduloCpr('net')
    .then(net => {
      cpNetModulo = net;
      net.vigiar();
    })
    .catch(() => {})
    .finally(() => (cpNetCarregando = false));
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) cpNetVigia();
});
/* pontos de acesso de antes do ícone (só a letra): o mestre troca pelo terminal uma vez */
const cpNetIconeTrocado = new Set();
function cpNetIconesVelhos() {
  for (const token of MP.toks.values()) {
    if (!token.dados || !token.dados.netp || token.img || cpNetIconeTrocado.has(token.id)) continue;
    cpNetIconeTrocado.add(token.id);
    const img = cpNetIcone();
    tokCols(token.id, { img }).then(r => {
      if (!(r && r.error)) {
        token.img = img;
        if (typeof mpToksRender === 'function') mpToksRender();
      }
    });
  }
}

/* ---------- ataque de uma defesa controlada pela NET ---------- */
const CP_PERICIA_DO_TIPO = {
  pistola: 'armas_curtas',
  smg: 'armas_curtas',
  escopeta: 'fuzil',
  rifle: 'fuzil',
  sniper: 'fuzil',
  arco: 'arqueirismo',
  granada: 'armas_pesadas',
  missil: 'armas_pesadas',
  arremesso: 'atletismo',
  branca: 'armas_brancas',
  briga: 'briga',
  marcial: 'briga'
};

function cpPelaNet(fonte) {
  return !!(fonte && MP.cpFonte === fonte.id && SES && !SES.souMestre && !fonte.membro);
}
function cpBaseRede(ficha, tipo, rajada) {
  const pericia = rajada ? 'automatica' : CP_PERICIA_DO_TIPO[tipo] || 'armas_curtas';
  const calculo = cpCalc(ficha);
  const nivel = +ficha.cp.per[pericia] || 0;
  const atributo = tipo === 'branca' || tipo === 'briga' || tipo === 'marcial' ? 'des' : 'ref';
  return {
    base: calculo.at[atributo] + nivel,
    mod: calculo.mod,
    termos: [
      [atributo.toUpperCase(), calculo.at[atributo]],
      [(cpPerDe(pericia) || [0, pericia])[1], nivel]
    ]
  };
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
  mpDadosSalva(meu, { net: { ...estado, mun: { ...(estado.mun || {}), [chave]: ((estado.mun || {})[chave] || 0) + quantas } } });
}
function cpRedeArmasHTML(fonte, armas, escolhida, ficha) {
  if (!armas.length) return '<p class="mute">Esta defesa não tem arma cadastrada (o mestre põe no painel do PNJ).</p>';
  const opcoes = armas
    .map((arma, i) => {
      const conta = cpBaseRede(ficha, arma.tp);
      const sobra = arma.cap ? Math.max(0, (+arma.mun || 0) - cpNetMunUsada(fonte.id, i)) + '/' + arma.cap : '';
      return `<option value="${i}"${escolhida === arma ? ' selected' : ''}>${esc(arma.n)} · ${esc(arma.dano)} · sua base ${conta.base}${sobra ? ' · ' + sobra : ''}</option>`;
    })
    .join('');
  return (
    `<label class="cpatqw">Arma de ${esc(mpInfo(fonte).nome)} <small>pela NET: você atira com as suas perícias</small>
    <select id="cpq-w">${opcoes}</select>` + `</label>`
  );
}
function cpRedeResolve(fonte, rajada) {
  const ficha = minhaFicha();
  const indice = +($('#cpq-w') || {}).value;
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
    arma: { n: arma.n, tp: arma.tp, dano: arma.dano, meio: !!(CP_CC[arma.tp] && CP_CC[arma.tp][1]), cdt: +arma.cdt || 1, M: cpModos(arma, arma.tp) },
    base: conta.base + conta.mod,
    termos: [...conta.termos, ...(conta.mod ? [['ferimento', conta.mod]] : [])],
    gasta: arma.cap ? (quantas = 1) => cpNetMunGasta(fonte.id, indice, quantas) : null,
    mun: sobra
  };
}

Object.assign(act, {
  cpNetPorCancela() {
    cpNetParaDePor();
  },
  /* Scanner: Ação Carnal, Interface + 1d10; o app do mestre revela os pontos escondidos com DV abaixo do resultado */
  async cpNetScanner() {
    const meu = aoeMeuTok();
    const ficha = cpNetMinhaFicha();
    if (!meu || !cpNetEhNetrunner(ficha)) return;
    if (cpNetChaveDaRodada() && !(typeof iniVezTok === 'function' && iniVezTok(meu))) {
      sesAvisoTxt('Espere a sua vez na iniciativa.');
      return;
    }
    if (!cpNetPodeCarnal()) return;
    const calculo = cpCalc(ficha);
    const rolagem = cpRola(+ficha.cp.hab + calculo.mod);
    const termos = [['Interface', +ficha.cp.hab], ...(calculo.mod ? [['ferimento', calculo.mod]] : [])];
    /* só o mestre sabe onde ficam os pontos escondidos: o app dele revela no mapa o que este resultado alcança */
    show({
      label: '🔎 Scanner (Ação Carnal)',
      total: rolagem.total,
      det: cpConta(rolagem, termos) + '<br>Se houver um ponto escondido ao alcance deste resultado, ele aparece no mapa.',
      mudo: true
    });
    sesPublica({ label: '🔎 Scanner de ' + ficha.nome, total: rolagem.total, det: 'Procurando pontos de acesso da NET.', mudo: false });
    const marca = Date.now();
    await mpDadosSalva(meu, { scan: { t: marca, v: rolagem.total } });
    /* o mestre responde no registro; sem resposta, a mesa dele provavelmente está fechada */
    setTimeout(() => {
      const respondeu = (typeof sesRol !== 'undefined' ? sesRol : []).some(
        r => /Scanner de/.test(r.label || '') && /Achou|Nenhum ponto/.test(r.det || '') && (Date.parse(r.created_at || '') || marca) >= marca - 60000
      );
      if (!respondeu) sesAvisoTxt('O Scanner precisa do mestre com a mesa aberta para revelar pontos escondidos. Peça para ele abrir a mesa.');
    }, 20000);
  },
  cpNetApagaFogo() {
    moduloCpr('net')
      .then(net => net.apagarFogo())
      .catch(() => {});
  },
  cpNetConectaMapa(botao) {
    moduloCpr('net')
      .then(net => {
        cpNetModulo = net;
        net.conectarPeloMapa(botao.dataset.id);
      })
      .catch(() => sesAvisoTxt('Não deu para carregar a NET. Recarregue a página.'));
  }
});
