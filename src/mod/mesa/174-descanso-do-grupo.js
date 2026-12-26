/* ================= DESCANSO DO GRUPO =================
   O mestre escolhe o descanso e quem descansa; o relógio da mesa anda e o pedido fica guardado nele (rel.dados.desc). Cada jogador termina o descanso na
   própria ficha, porque só o dono grava a ficha. A resposta vira um objeto 'sqok' com dados.desc (o banco já deixa o jogador gravar esse tipo), e o mestre
   acompanha quem já descansou. No curto, a janela do jogador deixa gastar dados de vida ali mesmo.
   Cyberpunk não tem curto nem longo, e sim dias de descanso: cura PV igual à TCO por dia (cpsDescanso, cpr-abas/025). */
const NOME_DO_DESCANSO = { curto: 'curto', longo: 'longo', dia: 'de um dia' };
const MINUTOS_DO_DESCANSO = { curto: 60, longo: 480, dia: 1440 };
const VALIDADE_DO_DESCANSO = 24 * 60 * 60 * 1000; // quem estava fora ainda recebe o pedido no mesmo dia
const DESCANSO_ESCOLHIDO = { tipo: 'curto', fora: new Set(), criaturas: true, novo: false };

const pedidoDeDescanso = () => {
  const relogio = objetoDeAmbiente('rel');
  const pedido = relogio && relogio.dados && relogio.dados.desc;
  return pedido && Date.now() - (+pedido.ts || 0) < VALIDADE_DO_DESCANSO ? pedido : null;
};
const respostasDoDescanso = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'sqok' && o.dados && o.dados.desc);
const jaDescansou = (pedido, usuario) => respostasDoDescanso().some(o => o.dados.desc === pedido.id && o.dono === usuario);
const estaNoDescanso = (pedido, usuario) => !pedido.para || pedido.para.includes(usuario);

/* ---- janela do mestre ---- */
/* aliados que o mestre controla: no longo voltam com a vida cheia; no curto, só com os usos por recarga */
const criaturasQueDescansam = () =>
  [...MAPA.toks.values()].filter(t => !t.membro && podeMexerNoToken(t) && ladoDe(t) === 'ali' && +(t.dados || {}).max > 0 && !condicoesDe(t).includes('morto'));
function vidaDoJogador(usuario) {
  const { f: ficha, c: contas } = fichaDoMembro(usuario);
  return ficha && contas && !ehCpr(ficha) ? `${Math.max(0, +ficha.pv.atual || 0)}/${contas.pv} PV` : '';
}
/* botões do relógio (120) e do painel de combate (040): os dois abrem a mesma janela */
const botoesDeDescansoDoGrupo = () =>
  `<button class="btn sm" data-a="descabre">🌙 ${mesaEhCyberpunk(SESSAO) ? 'Um dia de descanso do grupo' : 'Descanso do grupo'}</button>`;
function quemDescansaHTML() {
  return jogadoresComFicha()
    .map(m => {
      const vai = !DESCANSO_ESCOLHIDO.fora.has(m.user_id);
      const vida = vidaDoJogador(m.user_id);
      return `<button class="chip${vai ? ' on' : ''}" data-a="descquem" data-v="${esc(m.user_id)}" aria-pressed="${vai}">${esc(nomeDoJogador(m))}${vida ? ' · ' + vida : ''}</button>`;
    })
    .join('');
}
/* 2024 pede 1 PV para começar qualquer descanso; 2014, só para o longo. O site avisa e deixa com o mestre */
function semVidaParaDescansar(tipo) {
  return jogadoresComFicha()
    .filter(m => !DESCANSO_ESCOLHIDO.fora.has(m.user_id))
    .filter(m => {
      const { f: ficha } = fichaDoMembro(m.user_id);
      return ficha && !ehCpr(ficha) && !((+ficha.pv.atual || 0) > 0) && (tipo === 'longo' || ficha.sis !== '2014');
    })
    .map(nomeDoJogador);
}
function escolhaDoDescansoHTML() {
  const { tipo, criaturas } = DESCANSO_ESCOLHIDO;
  const jogadores = jogadoresComFicha();
  const aliadas = criaturasQueDescansam();
  const cyberpunk = mesaEhCyberpunk(SESSAO);
  const caidos = semVidaParaDescansar(tipo);
  const tipos = [
    ['curto', 'Curto · 1 h'],
    ['longo', 'Longo · 8 h']
  ];
  return (
    (iniciativaLigada() ? '<p style="color:var(--acc);margin:0 0 8px"><b>Há um combate em andamento.</b></p>' : '') +
    (cyberpunk
      ? ''
      : `<div class="seg" role="group" aria-label="Tipo de descanso" style="margin-bottom:12px">` +
        tipos
          .map(([k, nome]) => `<button data-a="desctipo" data-v="${k}" class="${tipo === k ? 'on' : ''}" aria-pressed="${tipo === k}">${nome}</button>`)
          .join('') +
        `</div>`) +
    `<b>Quem descansa</b><div class="chips" style="margin:6px 0 10px">${jogadores.length ? quemDescansaHTML() : '<span class="mute">Nenhum jogador escolheu personagem nesta mesa.</span>'}</div>` +
    (caidos.length
      ? `<p style="font-size:14px;margin:0 0 10px">⚠ ${esc(emLista(caidos))} com 0 PV: pela regra, é preciso ter pelo menos 1 PV para começar este descanso. Você decide.</p>`
      : '') +
    (aliadas.length && !cyberpunk
      ? `<label class="row" style="gap:8px;flex-wrap:nowrap;cursor:pointer;margin:0 0 10px"><input type="checkbox" id="descCriaturas"${criaturas ? ' checked' : ''}` +
        ` style="width:20px;min-height:20px;flex:none"> <span>Criaturas aliadas também: ${esc(aliadas.map(t => infoDoToken(t).nome).join(', '))}</span></label>`
      : '') +
    `<p class="mute" style="font-size:13px;margin:0">O relógio da mesa anda ${{ curto: '1 hora', longo: '8 horas', dia: '1 dia' }[tipo]}, e os efeitos que duram menos que isso acabam. Cada jogador recebe um aviso e termina o descanso na própria ficha.</p>`
  );
}
function andamentoDoDescansoHTML(pedido) {
  const quem = jogadoresComFicha().filter(m => estaNoDescanso(pedido, m.user_id));
  const faltam = quem.filter(m => !jaDescansou(pedido, m.user_id));
  return (
    `<p style="margin:0 0 6px"><b>Descanso ${NOME_DO_DESCANSO[pedido.t] || ''} em andamento</b></p>` +
    quem
      .map(
        m =>
          `<div class="row" style="justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--line)"><b>${esc(nomeDoJogador(m))}</b>` +
          `<span>${jaDescansou(pedido, m.user_id) ? '✅ descansou' : '⏳ esperando'}${vidaDoJogador(m.user_id) ? ' · ' + vidaDoJogador(m.user_id) : ''}</span></div>`
      )
      .join('') +
    (faltam.length
      ? `<p class="mute" style="font-size:13px;margin:8px 0 0">Quem está fora recebe o aviso quando abrir a mesa, até 24 horas depois.</p>`
      : `<p style="margin:8px 0 0">Todos descansaram.</p>`)
  );
}
function janelaDoDescansoHTML() {
  const pedido = !DESCANSO_ESCOLHIDO.novo && pedidoDeDescanso();
  const falta = pedido && jogadoresComFicha().some(m => estaNoDescanso(pedido, m.user_id) && !jaDescansou(pedido, m.user_id));
  const pronto = jogadoresComFicha().some(m => !DESCANSO_ESCOLHIDO.fora.has(m.user_id));
  return (
    `<div id="descGrupo"><h3 style="margin-bottom:12px">🌙 Descanso do grupo</h3>${pedido ? andamentoDoDescansoHTML(pedido) : escolhaDoDescansoHTML()}` +
    `<div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-a="fechamodal">Fechar</button>` +
    (pedido
      ? (falta ? '<button class="btn" data-a="desclembra">Avisar de novo</button>' : '') + '<button class="btn pri" data-a="descnovo">Outro descanso</button>'
      : `<button class="btn pri" data-a="grupodesc" data-v="${DESCANSO_ESCOLHIDO.tipo}"${pronto ? '' : ' disabled'}>Descansar</button>`) +
    `</div></div>`
  );
}
/* só troca a janela quando algo mudou, para não tirar o foco de quem está escolhendo */
let descansoDesenhado = '';
function abreJanelaDoDescanso() {
  descansoDesenhado = janelaDoDescansoHTML();
  abreJanela(descansoDesenhado);
}
const redesenhaDescanso = () => {
  if (SESSAO && SESSAO.souMestre && $('#descGrupo') && janelaDoDescansoHTML() !== descansoDesenhado) abreJanelaDoDescanso();
};

/* ---- o pedido ---- */
function recuperaCriaturas(tipo) {
  criaturasQueDescansam().forEach(token => {
    const { rec, ...outrosUsos } = usosDoToken(token) || {};
    const longo = { hp: +token.dados.max, temp: 0, mu: undefined, cond: (token.dados.cond || []).filter(c => c !== 'inconsciente') };
    if (tipo === 'longo') salvaDadosDoToken(token, longo);
    else if (rec) salvaDadosDoToken(token, { mu: Object.keys(outrosUsos).length ? outrosUsos : undefined });
  });
}
async function descansoDoGrupo(tipo) {
  const relogio = objetoDeAmbiente('rel');
  const minutos = MINUTOS_DO_DESCANSO[tipo];
  const para = jogadoresComFicha().filter(m => !DESCANSO_ESCOLHIDO.fora.has(m.user_id));
  const antigas = respostasDoDescanso().map(o => o.id);
  const pedido = { t: tipo, id: uid(), ts: Date.now(), para: para.map(m => m.user_id) };
  if (!(await gravaCalendario(((relogio && +relogio.dados.min) || 480) + minutos, { desc: pedido }))) return;
  if (antigas.length) apagaObjetos(antigas);
  efeitosPassamTempo(minutos);
  if (DESCANSO_ESCOLHIDO.criaturas && tipo !== 'dia') recuperaCriaturas(tipo);
  DESCANSO_ESCOLHIDO.novo = false;
  publicaNaMesa({ label: '🌙 Descanso ' + NOME_DO_DESCANSO[tipo], total: '🌙', det: 'Para ' + para.map(nomeDoJogador).join(', ') + '.' });
  abreJanelaDoDescanso();
}

/* ---- janela do jogador ---- */
/* dados de vida que sobram em cada classe: [{ i, faces, restam }] */
const dadosDeVidaLivres = ficha =>
  (ficha.classes || [])
    .map(({ c, n }, i) => ({ i, faces: (CLASSES[c] || {}).d, restam: (+n || 0) - (+(ficha.hd || {})[i] || 0) }))
    .filter(({ faces, restam }) => faces && restam > 0);
function gastoDeVidaHTML(ficha) {
  const contas = calcula(ficha);
  const cheio = (+ficha.pv.atual || 0) >= contas.pv;
  const livres = dadosDeVidaLivres(ficha);
  return (
    `<div id="descDados"><p style="font-size:18px;margin:0 0 8px"><b>${+ficha.pv.atual || 0} de ${contas.pv} PV</b></p><div class="row" style="gap:8px;flex-wrap:wrap">` +
    (livres
      .map(
        ({ i, faces, restam }) =>
          `<button class="btn" data-a="descdado" data-v="${i}"${cheio ? ' disabled' : ''}>🎲 Gastar 1d${faces} ${comSinal(contas.m.con)} <small>(${restam} ${restam > 1 ? 'restam' : 'resta'})</small></button>`
      )
      .join('') || '<span class="mute">Sem dados de vida sobrando.</span>') +
    `</div></div>`
  );
}
function janelaDoJogadorHTML(tipo) {
  const textos = {
    curto: 'O mestre deu um descanso curto. Gaste dados de vida para se curar, se quiser, e termine o descanso para recuperar o que volta nele.',
    longo: 'O mestre deu um descanso longo. Terminar recupera a vida, as magias e os usos da sua ficha.',
    dia: 'O mestre deu um dia de descanso. Terminar cura a sua ficha pelas regras de repouso.'
  };
  return (
    `<div id="descMeu"><h3>🌙 Descanso ${NOME_DO_DESCANSO[tipo]}</h3><p>${textos[tipo]}</p>${tipo === 'curto' ? gastoDeVidaHTML(minhaFicha()) : ''}` +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px"><button class="btn" data-a="fechamodal">Agora não</button>` +
    `<button class="btn pri" data-a="grupodescaplica" data-v="${tipo}">Terminar descanso</button></div></div>`
  );
}
let esperaDoDescanso = 0;
/* roda a cada atualização da mesa (atualizaCalendario, 120): o jogador vê cada pedido uma vez; "Avisar de novo" muda dados.rv */
function descansoDoGrupoConfere() {
  if (!SESSAO) return;
  if (SESSAO.souMestre) return redesenhaDescanso();
  const pedido = pedidoDeDescanso();
  const ficha = minhaFicha();
  if (!pedido || !ficha) return;
  const eu = usuarioLogado && usuarioLogado.id;
  if (!estaNoDescanso(pedido, eu) || jaDescansou(pedido, eu)) return;
  const tipo = NOME_DO_DESCANSO[pedido.t] ? pedido.t : 'curto';
  /* descanso de outro sistema (uma mesa antiga, por exemplo) não vale para esta ficha */
  if ((tipo === 'dia') !== ehCpr(ficha)) return;
  const chave = 'forja.desc.' + SESSAO.id;
  const marca = pedido.id + (pedido.rv ? '.' + pedido.rv : '');
  let visto = '';
  try {
    visto = localStorage.getItem(chave) || '';
  } catch (e) {}
  if (visto === marca) return;
  // no meio de outra janela, espera ela fechar
  if ($('#modalroot').innerHTML) {
    clearTimeout(esperaDoDescanso);
    esperaDoDescanso = setTimeout(descansoDoGrupoConfere, 2500);
    return;
  }
  try {
    localStorage.setItem(chave, marca);
  } catch (e) {}
  abreJanela(janelaDoJogadorHTML(tipo));
}
function respondeDescanso(tipo) {
  const pedido = pedidoDeDescanso();
  const eu = usuarioLogado.id;
  if (!pedido || pedido.t !== tipo || SESSAO.souMestre || !estaNoDescanso(pedido, eu) || jaDescansou(pedido, eu)) return;
  gravaObjeto({ id: 'sqok-' + pedido.id + '-' + eu, tipo: 'sqok', dono: eu, dados: { desc: pedido.id, t: tipo } });
}
document.addEventListener('change', evento => {
  if (evento.target.id === 'descCriaturas') DESCANSO_ESCOLHIDO.criaturas = evento.target.checked;
});
Object.assign(act, {
  descabre() {
    DESCANSO_ESCOLHIDO.novo = false;
    DESCANSO_ESCOLHIDO.tipo = mesaEhCyberpunk(SESSAO) ? 'dia' : DESCANSO_ESCOLHIDO.tipo === 'dia' ? 'curto' : DESCANSO_ESCOLHIDO.tipo;
    const pedido = pedidoDeDescanso();
    // tudo respondido: já abre pronto para o próximo
    if (pedido && jogadoresComFicha().every(m => !estaNoDescanso(pedido, m.user_id) || jaDescansou(pedido, m.user_id))) DESCANSO_ESCOLHIDO.novo = true;
    abreJanelaDoDescanso();
  },
  descnovo() {
    DESCANSO_ESCOLHIDO.novo = true;
    abreJanelaDoDescanso();
  },
  desctipo(botao) {
    DESCANSO_ESCOLHIDO.tipo = botao.dataset.v;
    abreJanelaDoDescanso();
  },
  descquem(botao) {
    const { v } = botao.dataset;
    if (!DESCANSO_ESCOLHIDO.fora.delete(v)) DESCANSO_ESCOLHIDO.fora.add(v);
    abreJanelaDoDescanso();
  },
  async desclembra(botao) {
    const relogio = objetoDeAmbiente('rel');
    const pedido = pedidoDeDescanso();
    if (!pedido) return;
    botao.disabled = true;
    await gravaCalendario(+relogio.dados.min || 0, { desc: { ...pedido, rv: (+pedido.rv || 0) + 1 } });
    avisaNaMesa('🌙 Aviso do descanso enviado de novo.');
  },
  grupodesc(botao) {
    if (!SESSAO.souMestre) return;
    botao.disabled = true;
    return descansoDoGrupo(NOME_DO_DESCANSO[botao.dataset.v] ? botao.dataset.v : 'curto');
  },
  async descdado(botao) {
    const ficha = minhaFicha();
    if (!ficha) return;
    idDaFichaAberta = ficha.id; // o dado de vida age na ficha aberta
    await modulo('ficha');
    act.hd(botao);
    const caixa = $('#descDados');
    if (caixa) caixa.outerHTML = gastoDeVidaHTML(minhaFicha());
  },
  async grupodescaplica(botao) {
    fechaJanela();
    const ficha = minhaFicha();
    const tipo = botao.dataset.v;
    if (!ficha || (tipo === 'dia') !== ehCpr(ficha)) return; // nunca o descanso de um sistema na ficha de outro
    idDaFichaAberta = ficha.id; // o descanso age na ficha aberta
    if (tipo === 'dia') {
      await moduloCpr('cpr-abas');
      if (act.cpsDescanso) act.cpsDescanso();
    } else {
      await modulo('ficha');
      act[tipo === 'longo' ? 'longo' : 'curto']();
    }
    respondeDescanso(tipo);
  }
});
