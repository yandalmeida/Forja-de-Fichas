/* exported cpNetCarnalNaRodada, cpNetComecaAPor, cpPelaNet, cpRedeArmasHTML, cpRedeResolve */
/* ================= NET NO MAPA =================
   O ponto de acesso de uma arquitetura é um token do mapa (dados.netp = id da arquitetura), posto pelo mestre no quadro da NET.
   Quem tem o token a até 6 m dele vê "Conectar à NET" no painel do próprio token; conectar abre o quadro da arquitetura.
   As regras (Ações na NET, alcance, desconexão insegura) ficam no módulo net (src/mod/net/030-regras-acesso.js).
   Também aqui: o ataque de uma torreta ou drone controlado pela NET, que usa as perícias do netrunner (livro, p. 213),
   o botão ⚡ da barra do mapa, o toque que põe um ponto de acesso, o Scanner e a regra "Ação Carnal ou Ações na NET". */

const CP_NET_ALCANCE = 6;

function cpNetArquiteturas() {
  return [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'net' && o.dados);
}
/* livro: a parede bloqueia a conexão ao ponto de acesso (porta aberta não); andar diferente do mapa também */
function cpNetParedeEntre(a, b) {
  if (typeof cruzaMuro !== 'function' || typeof andarDe !== 'function') return false;
  if (andarDe(a) !== andarDe(b)) return true;
  const meio = t => (tamanhoDaCelula() * (+t.tam || 1)) / 2;
  return cruzaMuro(a.x + meio(a), a.y + meio(a), b.x + meio(b), b.y + meio(b), andarDe(a));
}
/* pontos escondidos não contam para o jogador (só o Scanner revela), nem os atrás de parede */
function cpNetDistancia(token, idArquitetura) {
  const pontos = [...MAPA.toks.values()].filter(
    t => t.dados && t.dados.netp === idArquitetura && (!t.oculto || SESSAO.souMestre) && !cpNetParedeEntre(token, t)
  );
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
  if (!SESSAO || typeof mesaEhCyberpunk !== 'function' || !mesaEhCyberpunk(SESSAO)) return '';
  /* a mesa de Cyberpunk abriu: já baixa a janela de ataque, para o primeiro tiro não esperar a rede */
  if (!cpAtaqueMod) cpAtaqueCarrega().catch(() => {});
  const meu = typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
  const conectado = !!(meu && meu.dados && meu.dados.net);
  const publica = cpNetArquiteturas().some(o => o.dados.pub);
  const dica = SESSAO.souMestre ? 'NET: montar arquiteturas e pôr pontos de acesso' : conectado ? 'NET: você está conectado' : 'NET: invasões da rede';
  return (
    `<button class="mpt${conectado ? ' on' : ''}${publica && !SESSAO.souMestre ? ' tem' : ''}" data-a="cpNetMesa"` +
    ` data-tip="${dica}" aria-label="${dica}"><span class="ic">⚡</span><span class="nm">NET</span></button>`
  ); // o Saque fica em Tokens → Saques, como nos outros sistemas (act.mpsaque)
}

/* o botão ⚡ acende sem esperar a barra redesenhar: conectado (on) e, para quem não é mestre, invasão pública aberta (tem) */
function cpNetBotaoAtualiza() {
  const botao = document.querySelector('.mprail [data-a=cpNetMesa]');
  if (!botao || !SESSAO) return;
  const meu = typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
  botao.classList.toggle('on', !!(meu && meu.dados && meu.dados.net));
  botao.classList.toggle('tem', !SESSAO.souMestre && cpNetArquiteturas().some(o => o.dados.pub));
}

/* ---------- Ação Carnal ou Ações na NET (livro: no turno, uma ou outra; o movimento vale nos dois casos) ---------- */
let cpNetCarnal = '';
function cpNetChaveDaRodada() {
  const iniciativa = typeof objetoDaIniciativa === 'function' ? objetoDaIniciativa() : null;
  return iniciativa && iniciativa.dados && iniciativa.dados.on ? 'r' + (iniciativa.dados.r || 1) + '@' + (iniciativa.dados.cid || '') : '';
}
function cpNetUsouNetNaRodada() {
  const meu = typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
  const turno = meu && meu.dados && meu.dados.net && meu.dados.net.ac;
  const chave = cpNetChaveDaRodada();
  return !!(chave && turno && turno.k === chave && turno.n > 0);
}
/* chamado antes de uma Ação Carnal do meu token: bloqueia se já usei Ações na NET nesta rodada; senão marca a rodada */
function cpNetPodeCarnal() {
  const chave = cpNetChaveDaRodada();
  if (!chave) return true;
  if (cpNetUsouNetNaRodada()) {
    avisaNaMesa('Você usou Ações na NET neste turno: a Ação Carnal fica para o próximo.');
    return false;
  }
  cpNetCarnal = chave;
  return true;
}

/* Correr, Estabilizar, Recarregar e Levantar no painel do turno também são Ações Carnais: passam pela mesma regra.
   O painel é da mesa (20-mesa); aqui só embrulhamos a ação dele, sem mexer no código de lá */
const CP_ACOES_CARNAIS_DO_TURNO = new Set(['dash', 'estab', 'rec', 'lev']);
aoIniciar(() => {
  embrulhaAcao('ecoac', (acaoDoPainel, botao, evento) => {
    if (SESSAO && mesaEhCyberpunk(SESSAO) && CP_ACOES_CARNAIS_DO_TURNO.has(botao.dataset.v)) {
      const meu = typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
      if (meu && meu.id === botao.dataset.id && !cpNetPodeCarnal()) return;
    }
    return acaoDoPainel(botao, evento);
  });
});

/* ---------- pôr um ponto de acesso tocando no mapa (mestre) ---------- */
let cpNetPondo = null;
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
    const ponto = pontoNoMapa(evento.clientX, evento.clientY);
    const celula = tamanhoDaCelula();
    novoToken({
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
      avisaNaMesa(pedido.oculto ? 'Ponto de acesso escondido no mapa (só você vê). O Scanner dos netrunners pode revelar.' : 'Ponto de acesso no mapa.');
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
  const pincel = tela.getContext('2d');
  pincel.fillStyle = '#041018';
  pincel.fillRect(0, 0, 96, 96);
  pincel.strokeStyle = '#00e5ff';
  pincel.lineWidth = 5;
  pincel.shadowColor = '#00e5ff';
  pincel.shadowBlur = 8;
  pincel.beginPath();
  pincel.roundRect ? pincel.roundRect(18, 22, 60, 40, 6) : pincel.rect(18, 22, 60, 40);
  pincel.stroke();
  pincel.beginPath();
  pincel.moveTo(48, 62);
  pincel.lineTo(48, 72);
  pincel.moveTo(34, 74);
  pincel.lineTo(62, 74);
  pincel.stroke();
  pincel.shadowBlur = 0;
  pincel.fillStyle = '#00ffaa';
  pincel.font = 'bold 22px monospace';
  pincel.fillText('>_', 28, 50);
  cpNetIconeFeito = tela.toDataURL('image/png');
  return cpNetIconeFeito;
}

/* bloco do painel do token: conectar, estar conectado ou só ver o ponto de acesso */
function cpNetPainelHTML(token) {
  if (!SESSAO || !mesaEhCyberpunk(SESSAO) || !token || !token.dados) return '';
  const meu = meuTokenNaCena();
  if (!meu) {
    if (!token.dados.netp || !SESSAO.souMestre) return '';
    const arquitetura = OBJETOS_DA_MESA.m.get(token.dados.netp);
    return (
      `<div class="mpmont cpnetp">⚡ Ponto de acesso: <b>` +
      esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?') +
      `</b>\n      ` +
      (token.oculto ? `<small class="mute">Escondido · o Scanner acha com mais de ${+token.dados.netdv || 13}.</small>` : '') +
      `\n      <button class="btn sm" data-a="cpNetMesa">Abrir a arquitetura</button></div>`
    );
  }
  const estado = meu.dados && meu.dados.net;
  const mostrar = token.id === meu.id || token.dados.netp;
  if (!mostrar) return '';
  if (estado) {
    const arquitetura = OBJETOS_DA_MESA.m.get(estado.a);
    const ficha = cpNetMinhaFicha();
    const fogo = ficha && (ficha.cp.efx || []).some(e => e.fogo) && token.id === meu.id;
    return (
      `<div class="mpmont cpnetp">⚡ Na NET: <b>` +
      esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?') +
      `</b>\n      <button class="btn sm pri" data-a="cpNetMesa">Abrir a arquitetura</button>` +
      (fogo ? '<button class="btn sm" data-a="cpNetApagaFogo">🔥 Apagar o fogo</button>' : '') +
      `</div>`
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
      ? `<button class="btn sm" data-a="cpNetScanner"` + ` title="Ação Carnal: Interface + 1d10 para achar pontos de acesso escondidos">🔎 Scanner</button>`
      : '';
  if (perto.length) {
    return (
      `<div class="mpmont cpnetp">` +
      perto
        .map(
          o =>
            `<button class="btn sm pri" data-a="cpNetConectaMapa"` +
            ` data-id="${esc(o.id)}">\n      ⚡ Conectar à NET: ${esc(o.dados.nome || 'Arquitetura')}</button>`
        )
        .join('') +
      `${scanner}${apagar}<small class="mute">Conectar gasta 1 Ação na NET.</small></div>`
    );
  }
  if (token.dados.netp) {
    const arquitetura = OBJETOS_DA_MESA.m.get(token.dados.netp);
    return (
      `<div class="mpmont cpnetp">⚡ Ponto de acesso: <b>` +
      esc(arquitetura ? arquitetura.dados.nome || 'Arquitetura' : '?') +
      `</b>\n      <small class="mute">` +
      (netrunner ? `Chegue a até ${alcance} m para conectar (você está a ${cpNetDistancia(meu, token.dados.netp)} m).` : 'Só netrunners conectam aqui.') +
      `</small></div>`
    );
  }
  return scanner || apagar ? `<div class="mpmont cpnetp">${scanner}${apagar}</div>` : '';
}

/* chamado quando os tokens mudam: conectado e longe do ponto de acesso → o módulo cuida da desconexão insegura */
/* também: avisos de golpe da NET, fogo, iniciativa dos inimigos, Scanner (o módulo só carrega se houver algo da NET na mesa) */
let cpNetCarregando = false;
function cpNetVigia() {
  if (!SESSAO || typeof mesaEhCyberpunk !== 'function' || !mesaEhCyberpunk(SESSAO)) return;
  cpNetBotaoAtualiza();
  const meu = typeof meuTokenNaCena === 'function' ? meuTokenNaCena() : null;
  const ficha = cpNetMinhaFicha();
  const temAlgo =
    (meu && meu.dados && meu.dados.net) ||
    (ficha && (ficha.cp.efx || []).some(e => e.fogo)) ||
    [...OBJETOS_DA_MESA.m.values()].some(o => o.tipo === 'net' || o.tipo === 'neta');
  if (!temAlgo) return;
  if (SESSAO.souMestre) cpNetIconesVelhos();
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
  for (const token of MAPA.toks.values()) {
    if (!token.dados || !token.dados.netp || token.img || cpNetIconeTrocado.has(token.id)) continue;
    cpNetIconeTrocado.add(token.id);
    const img = cpNetIcone();
    gravaColunasDoToken(token.id, { img }).then(r => {
      if (!(r && r.error)) {
        token.img = img;
        if (typeof desenhaMapaTokens === 'function') desenhaMapaTokens();
      }
    });
  }
}
