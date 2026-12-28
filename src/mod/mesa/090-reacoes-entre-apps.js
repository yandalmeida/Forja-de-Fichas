/* ---- reações entre apps ----
   Um app pede (pedeReacao), os donos das criaturas respondem em segundos, só pelo canal ao vivo.
   Sem confirmação de recebimento em 3 s (jogador fora), segue sem ele. */
/* a caixa de reação fica por cima de qualquer janela, na ficha, no mapa e no chat, sem fechar o que está aberto */
const raizDaReacao = () => {
  let elemento = $('#reaRoot');
  if (!elemento) {
    elemento = document.createElement('div');
    elemento.id = 'reaRoot';
    document.body.appendChild(elemento);
  }
  return elemento;
};
let tituloDaReacao = null;
function desenhaCaixaDaReacao(h) {
  raizDaReacao().innerHTML = `<div class="reacx" role="alertdialog" aria-modal="false" aria-label="Reação">${h}</div>`;
  if (document.hidden && tituloDaReacao === null) {
    tituloDaReacao = document.title;
    document.title = '⚡ Reação! · ' + tituloDaReacao;
  }
}
function fechaReacao() {
  const e = $('#reaRoot');
  if (e) e.innerHTML = '';
  if (SESSAO) desenhaSalvaguardas();
  if (tituloDaReacao !== null) {
    document.title = tituloDaReacao;
    tituloDaReacao = null;
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && tituloDaReacao !== null) {
    document.title = tituloDaReacao;
    tituloDaReacao = null;
  }
});
const reacaoAberta = () => !!($('#reaRoot') && $('#reaRoot').innerHTML);
/* o que a pessoa quer para cada reação: perguntar, usar sempre ('s') ou não oferecer ('n') */
document.addEventListener('change', evento => {
  const k = evento.target.dataset && evento.target.dataset.ream;
  if (!k) return;
  const f = $('#reaRoot') && $('#reaRoot').contains(evento.target) ? minhaFicha() : fichaAberta();
  if (!f) return;
  f.reaM = { ...(f.reaM || {}) };
  if (evento.target.value) f.reaM[k] = evento.target.value;
  else delete f.reaM[k];
  salvaFicha(f);
});
const botoesDaReacao = (O, ficha, bt) =>
  `<div class="reaos">` +
  O.map(
    (o, i) =>
      `<div class="reao">` +
      `<button class="btn${i ? '' : ' pri'}" ${bt(i)}><span>⚡ ${esc(o.n)}</span><small>${esc(o.d)}</small></button>` +
      (ficha ? reacaoSelecionado(o.n.replace(/ (no ataque|no dano)$/, ''), modoDaReacao(ficha, o.n)) : '') +
      `</div>`
  ).join('') +
  `</div>`;
/* escolha local, com prazo */
let respostaDaReacao = null;
/* sem prazo: quem decide pensa o quanto quiser (pedido do dono, 28/12); seg só quando quem chama quer um limite */
function reacaoEscolhe(tit, txt, opcoes, ficha, seg = Infinity) {
  const a = opcoes.findIndex(o => modoDaReacao(ficha, o.n) === 's');
  if (a >= 0) return Promise.resolve(a);
  return new Promise(res => {
    const abre = () => {
      if (reacaoAberta()) {
        setTimeout(abre, 300);
        return;
      }
      const tm = Number.isFinite(seg) ? setTimeout(() => fim(-1), seg * 1000) : null,
        fim = k => {
          clearTimeout(tm);
          if (respostaDaReacao === fim) respostaDaReacao = null;
          fechaReacao();
          res(k);
        };
      respostaDaReacao = fim;
      desenhaCaixaDaReacao(
        `<div id="rev"><h3>${tit}</h3><p class="reat">${txt}</p>` +
          botoesDaReacao(opcoes, ficha, i => `data-a="revai" data-v="${i}"`) +
          `<button class="btn ghost reanao" data-a="revai" data-v="-1">Não usar</button></div>`
      );
    };
    abre();
  });
}
/* pode reagir: no combate ligado, se a reação do turno ainda não foi gasta */
// Chocado (SW5e) e Toque Chocante (efeito sr): sem reações, nem o ataque de oportunidade
const semReacoes = t => !!motivoDeNaoAgir(t) || condicoesDe(t).includes('chocado') || efeitosDoToken(t).some(e => e.sr) || !!auraDoJuramento(t, 'danacao'); // mod/ficha/240
const temReacaoLivre = t => !(economiaLigada(t) && economiaDe(t).re) && !semReacoes(t);
/* reação pedida a outro aparelho: sem prazo; se o dono do alvo não responde (fora do ar), sai da lista em 3 s, e se demorar, o
   mestre segue sem esperar (rpsegue) */
const TEMPO_DO_PEDIDO = Infinity;
/* alheias: no aparelho do mestre, reações que um jogador está esperando (para o mestre poder seguir por ele) */
const REACOES_PEDIDAS = { ped: new Map(), fila: [], tm: null, alheias: new Map() };
const donoDaReacao = t => t.membro || (SESSAO && SESSAO.mestre);
const alcancaODono = t => donoDaReacao(t) === usuarioLogado.id || MAPA.rt;
const mandaReacao = (p, u) => {
  if (u === usuarioLogado.id) setTimeout(() => ouveReacoesPedidas({ ...p, u, de: u }), 0);
  else mandaParaMesa('rp', { ...p, u, de: usuarioLogado.id });
};
function ligaReacoesPedidas() {
  if (!REACOES_PEDIDAS.tm) REACOES_PEDIDAS.tm = setInterval(contaTempoDaReacao, 300);
}
function pedeReacao(tipo, ds, lista, esp) {
  return new Promise(res => {
    const id = 'rp' + uid(),
      S = { id, tp: tipo, esp, m: new Map(lista.map(t => [t.id, 0])), ini: Date.now(), ate: Date.now() + TEMPO_DO_PEDIDO },
      us = [...new Set(lista.map(donoDaReacao))];
    S.fim = r => {
      if (!REACOES_PEDIDAS.ped.delete(id)) return;
      us.forEach(u => mandaReacao({ k: 'fim', id }, u));
      if (!SESSAO.souMestre) mandaReacao({ k: 'fimm', id }, SESSAO.mestre);
      const w = $('#rpesp');
      if (w && w.dataset.id === id) fechaJanela();
      res(r);
    };
    REACOES_PEDIDAS.ped.set(id, S);
    lista.forEach(t => mandaReacao({ k: 'q', id, tp: tipo, e: t.id, ds }, donoDaReacao(t)));
    // o mestre fica sabendo que este jogador está esperando, para poder seguir sem esperar por ele (painel do combate)
    if (!SESSAO.souMestre) mandaReacao({ k: 'espm', id, esp: esp || 'Reação', nomes: lista.map(t => nomeVisto(t)).join(', ') }, SESSAO.mestre);
    ligaReacoesPedidas();
    contaTempoDaReacao();
  });
}
function contaTempoDaReacao() {
  const ag = Date.now();
  for (const S of [...REACOES_PEDIDAS.ped.values()]) {
    if (!SESSAO) {
      S.fim(null);
      continue;
    }
    if (ag - S.ini > 3000)
      S.m.forEach((v, k) => {
        if (!v) S.m.delete(k);
      });
    if (!S.m.size || ag > S.ate) S.fim(null);
  }
  REACOES_PEDIDAS.fila = REACOES_PEDIDAS.fila.filter(x => SESSAO && ag < x.ate);
  const m = $('#rpm');
  if (m && !REACOES_PEDIDAS.fila.some(x => x.id + x.e === m.dataset.id)) fechaReacao();
  mostraReacaoPedida();
  const S = [...REACOES_PEDIDAS.ped.values()].reverse().find(x => x.esp);
  if (S && !$('#modalroot').innerHTML)
    abreJanela(
      `<div id="rpesp" data-id="${S.id}"><h3>✦ ${esc(S.esp)}</h3><p>Alguém pode reagir. Aguarde a resposta${SESSAO.souMestre ? '' : ' (o mestre pode seguir sem esperar)'}.</p>` +
        (SESSAO.souMestre
          ? `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="rpsegue" data-v="${S.id}">Seguir sem esperar</button></div>`
          : '') +
        `</div>`
    );
  if (!REACOES_PEDIDAS.ped.size && !REACOES_PEDIDAS.fila.length) {
    clearInterval(REACOES_PEDIDAS.tm);
    REACOES_PEDIDAS.tm = null;
  }
}
function ouveReacoesPedidas(pedido) {
  if (COMBATE.foraDoAr) return; // testes: simula um aparelho que não responde (o mestre ou o jogador fora do ar)
  if (!pedido || !SESSAO || pedido.u !== usuarioLogado.id) return;
  const feito = REACOES_PEDIDAS.ped.get(pedido.id);
  if (pedido.k === 'q') {
    const token = MAPA.toks.get(pedido.e),
      recebido = { ...pedido, ate: Date.now() + TEMPO_DO_PEDIDO, chegou: Date.now() };
    let O = [];
    try {
      if (token && donoDaReacao(token) === usuarioLogado.id) O = opcoesPedidas(recebido);
    } catch (e) {}
    if (!O.length) {
      mandaReacao({ k: 'r', id: pedido.id, e: pedido.e, r: null }, pedido.de);
      return;
    }
    mandaReacao({ k: 'ok', id: pedido.id, e: pedido.e }, pedido.de);
    {
      const fR = token.membro ? minhaFicha() : null,
        a = pedido.tp === 'cm' ? -1 : O.findIndex(o => modoDaReacao(fR, o.n) === 's');
      if (a >= 0) {
        REACOES_PEDIDAS.fila.push(recebido);
        usaReacaoPedida(a, recebido.id + recebido.e);
        return;
      }
    }
    REACOES_PEDIDAS.fila.push(recebido);
    if (navigator.vibrate)
      try {
        navigator.vibrate(60);
      } catch (e) {}
    ligaReacoesPedidas();
    mostraReacaoPedida();
    return;
  }
  if (pedido.k === 'fim') {
    REACOES_PEDIDAS.fila = REACOES_PEDIDAS.fila.filter(x => x.id !== pedido.id);
    const m = $('#rpm');
    if (m && m.dataset.id.startsWith(pedido.id)) fechaReacao();
    return;
  }
  if (pedido.k === 'espm' || pedido.k === 'fimm') {
    if (pedido.k === 'espm') REACOES_PEDIDAS.alheias.set(pedido.id, { de: pedido.de, esp: pedido.esp, nomes: pedido.nomes });
    else REACOES_PEDIDAS.alheias.delete(pedido.id);
    desenhaIniciativa();
    return;
  }
  // o mestre mandou seguir sem esperar
  if (pedido.k === 'pula') {
    if (feito) feito.fim(null);
    return;
  }
  if (pedido.k === 'er') {
    respostaAoErro(MAPA.toks.get(pedido.e), MAPA.toks.get(pedido.a));
    return;
  }
  if (!feito || !feito.m.has(pedido.e)) return;
  if (pedido.k === 'ok') feito.m.set(pedido.e, 1);
  else if (pedido.k === 'use') {
    feito.m.set(pedido.e, 1);
    feito.ate = Date.now() + TEMPO_DO_PEDIDO;
  } else if (pedido.k === 'r') {
    if (pedido.r) feito.fim({ e: pedido.e, r: pedido.r });
    else {
      feito.m.delete(pedido.e);
      if (!feito.m.size) feito.fim(null);
    }
  }
}
const opcoesPedidas = x => {
  const token = MAPA.toks.get(x.e),
    d = x.ds || {};
  if (!token) return [];
  if (x.tp === 'cm') {
    const t = MAPA.toks.get(d.a);
    return t && podeContramagica(token, t, d.raiz) ? opcoesDeContramagica(token) : [];
  }
  const t = MAPA.toks.get(d.t);
  if (!t) return [];
  if (PEDIDOS_DAS_MAGIAS[x.tp]) return PEDIDOS_DAS_MAGIAS[x.tp].opcoes(token, t, d); // mod/mesa/252
  if (x.tp === 'ac') return opcoesDeCa(token, t, d);
  if (x.tp === 'sv')
    return token.id === t.id ? (temReacaoLivre(token) ? ajudasNaSalvaguarda(token, t, d) : []) : podeAjudar(token, t) ? ajudasNaSalvaguarda(token, t, d) : [];
  return podeAjudar(token, t) ? ajudaSo(opcoesDeAjuda(token, t, d), d.q) : [];
};
/* lembrete discreto: a reação espera a pessoa há mais de um minuto (vibra uma vez e mostra uma linha na caixa) */
const LEMBRETE_DA_REACAO = 60000;
function lembraDaReacaoParada(pedido) {
  if (pedido.lembrou || !pedido.chegou || Date.now() - pedido.chegou < LEMBRETE_DA_REACAO) return;
  pedido.lembrou = 1;
  if (navigator.vibrate)
    try {
      navigator.vibrate([80, 60, 80]);
    } catch (e) {}
  const caixa = $('#rpm');
  if (caixa && !$('#rplembra'))
    caixa.insertAdjacentHTML(
      'beforeend',
      `<p id="rplembra" role="status" style="margin:8px 0 0;font-size:14px;color:var(--acc)">⏰ A mesa está esperando a sua resposta.</p>`
    );
}
function mostraReacaoPedida() {
  const pedido = REACOES_PEDIDAS.fila[0];
  if (!pedido) return;
  const elemento = $('#rpm'),
    chave = pedido.id + pedido.e,
    seg = Math.max(0, Math.ceil((pedido.ate - Date.now()) / 1000));
  if (elemento && elemento.dataset.id === chave) {
    const s = $('#rpseg');
    if (s) s.textContent = seg;
    lembraDaReacaoParada(pedido);
    return;
  }
  if (reacaoAberta() && !elemento) return;
  let opcoes = [];
  try {
    opcoes = opcoesPedidas(pedido);
  } catch (e) {}
  if (!opcoes.length) {
    REACOES_PEDIDAS.fila.shift();
    mandaReacao({ k: 'r', id: pedido.id, e: pedido.e, r: null }, pedido.de);
    return;
  }
  const token = MAPA.toks.get(pedido.e),
    dadosDoPedido = pedido.ds,
    cm = pedido.tp === 'cm',
    daMagia = PEDIDOS_DAS_MAGIAS[pedido.tp]; // Farpas Prateadas e Murchar e Florescer (mod/mesa/252)
  const minha = token.membro ? minhaFicha() : null,
    nomeDoAtacante = dadosDoPedido.s && MAPA.toks.has(dadosDoPedido.s) ? nomeVisto(MAPA.toks.get(dadosDoPedido.s)) : 'Um ataque',
    eu = dadosDoPedido.t === token.id;
  desenhaCaixaDaReacao(
    `<div id="rpm" data-id="${esc(chave)}"><h3>` +
      (daMagia
        ? daMagia.titulo
        : pedido.tp === 'ac'
          ? eu
            ? '⚡ Usar a reação?'
            : '⚡ Impedir o ataque?'
          : pedido.tp === 'sv'
            ? '⚡ Ajudar na salvaguarda?'
            : cm
              ? '⚡ Interromper a magia?'
              : '🤝 Proteger ' + esc(nomeVisto(MAPA.toks.get(dadosDoPedido.t))) + '?') +
      `</h3><p style="margin:0 0 10px">` +
      (daMagia
        ? daMagia.texto(dadosDoPedido)
        : cm
          ? `<b>${esc(nomeVisto(MAPA.toks.get(dadosDoPedido.a)))}</b> está conjurando <b>${esc(dadosDoPedido.n)}</b> (${+dadosDoPedido.nv}º círculo).`
          : pedido.tp === 'ac'
            ? `<b>${esc(nomeDoAtacante)}</b> acertou <b>${esc(infoDoToken(MAPA.toks.get(dadosDoPedido.t)).nome)}</b>${dadosDoPedido.de ? ' com ' + esc(dadosDoPedido.de) : ''}: ` +
              `<b>${+dadosDoPedido.q.t}</b>` +
              (dadosDoPedido.q.ca != null && (eu || podeMexerNoToken(MAPA.toks.get(dadosDoPedido.t))) ? ` contra CA <b>${+dadosDoPedido.q.ca}</b>` : '') +
              (dadosDoPedido.q.n === 20 ? ' · <b style="color:var(--gold)">20 natural</b>' : '') +
              `. O dano ainda não foi rolado.`
            : pedido.tp === 'sv'
              ? `<b>${esc(infoDoToken(MAPA.toks.get(dadosDoPedido.t)).nome)}` +
                `</b> falhou na salvaguarda de ${NOME_DO_ATRIBUTO[dadosDoPedido.at] || ''}${dadosDoPedido.nome ? ' contra ' + esc(dadosDoPedido.nome) : ''}: ` +
                `<b>${+dadosDoPedido.tot}</b> contra CD <b>${+dadosDoPedido.cd}</b>.`
              : `<b>${esc(nomeVisto(MAPA.toks.get(dadosDoPedido.t)))}</b> vai sofrer <b>${+dadosDoPedido.v}</b>` +
                (dadosDoPedido.tipo ? ' de dano ' + esc(textoDoTipoDeDano(dadosDoPedido.tipo)) : ' de dano') +
                `${dadosDoPedido.de ? ' · ' + esc(dadosDoPedido.de) : ''}${dadosDoPedido.cr ? ' · <b style="color:var(--gold)">crítico</b>' : ''}.`) +
      (daMagia && daMagia.semReacao ? '</p>' : ` <b>${esc(infoDoToken(token).nome)}</b> gasta a reação.</p>`) +
      botoesDaReacao(opcoes, cm ? null : minha, i => `data-a="rpusa" data-v="${i}" data-k="${esc(chave)}"`) +
      `<button class="btn ghost reanao" data-a="rpusa" data-v="-1"` +
      ` data-k="${esc(chave)}">${eu ? 'Não usar' : 'Deixar passar'}</button>` +
      `<p class="mute" style="font-size:12px;margin:8px 0 0">Sem pressa: pense o quanto precisar. Se demorar, o mestre pode seguir.</p></div>`
  );
}
function usaReacaoPedida(i, k) {
  const pedido = REACOES_PEDIDAS.fila.find(z => z.id + z.e === k);
  REACOES_PEDIDAS.fila = REACOES_PEDIDAS.fila.filter(z => z !== pedido);
  if ($('#rpm')) fechaReacao();
  if (!pedido) return;
  setTimeout(reacaoMostra, 500);
  let o = null;
  try {
    o = i >= 0 ? opcoesPedidas(pedido)[i] : null;
  } catch (e) {}
  if (!o) {
    mandaReacao({ k: 'r', id: pedido.id, e: pedido.e, r: null }, pedido.de);
    return;
  }
  mandaReacao({ k: 'use', id: pedido.id, e: pedido.e }, pedido.de);
  (PEDIDOS_DAS_MAGIAS[pedido.tp]
    ? PEDIDOS_DAS_MAGIAS[pedido.tp].usa
    : pedido.tp === 'cm'
      ? cmUsa
      : pedido.tp === 'sv'
        ? salvaguardaAjudaUsa
        : pedido.tp === 'ac' && pedido.e === pedido.ds.t
          ? acaoUsa
          : ajudaUsa)(pedido, o, r => mandaReacao({ k: 'r', id: pedido.id, e: pedido.e, r }, pedido.de));
}
/* quem pode reagir agora */
const podeReagirAoPedido = (token, o) => {
  const info = infoDoToken(token);
  return (
    regraLigada('aju') &&
    temReacaoLivre(token) &&
    !info.cond.includes('morto') &&
    !condicoesDe(token).includes('cego') &&
    !(info.pv && info.pv[0] <= 0) &&
    planoDe(token) === planoDe(o) &&
    alcancaODono(token)
  );
};

/* ---- Contramágica ---- */
const salvaguardaDeCon = token => {
  const info = infoDoToken(token),
    c = token.membro && fichaDoMembro(token.membro).c;
  if (c) return c.sv.con + auraSalvaguardaBonus(token).v;
  return info.mon
    ? salvaguardaDoMonstro({ ...monstroVazio(), ...info.mon, at: { ...monstroVazio().at, ...(info.mon.at || {}) } }, 'con')
    : +((token.dados || {}).sv || {}).con || 0;
};
/* raiz = quem começou a conjurar: na regra 2024 já está gastando o espaço do turno */
function podeContramagica(token, t, raiz) {
  if (
    token.id === t.id ||
    !opostos(token, t) ||
    !podeReagirAoPedido(token, t) ||
    metrosEntre(token, t) > 18.01 ||
    (condicoesDe(t).includes('invisivel') && !veInvisivel(token, t))
  )
    return false;
  return !(regraDe(token) !== '2014' && (token.id === raiz || (ehAVezDoToken(token) && economiaDe(token).mgs)));
}
function opcoesDeContramagica(token) {
  const K = token.membro ? fichaDoMembro(token.membro) : {},
    ficha = K.f,
    contas = K.c;
  if (ficha) {
    const contramagica = magiaMaisBarata(ficha, contas, 'contramágica');
    if (!contramagica) return [];
    const conta = contaDaMagia(ficha, contas, ficha.magias[contramagica.i]),
      v14 = ficha.sis === '2014',
      base = {
        i: contramagica.i,
        sis: v14 ? '2014' : '2024',
        dc: conta.dc,
        md: conta.md + (v14 && opcoesDeFeitico(ficha).some(x => /^Abjuração Aprimorada$/i.test(x.n)) ? contas.pb : 0)
      };
    if (!v14)
      return [
        {
          ...base,
          modo: contramagica.modo,
          res: contramagica.res,
          lv: contramagica.lv,
          n: 'Contramágica',
          d: 'salvaguarda de CON, CD ' + conta.dc + ' · gasta ' + contramagica.tx
        }
      ];
    const opcoes = [],
      texto = 'até o ';
    if (contramagica.modo === 'uso') opcoes.push({ ...base, modo: 'uso', lv: 3, n: 'Contramágica sem espaço', d: texto + '3º é automático' });
    contas.slots.forEach((q, j) => {
      const L = j + 1;
      if (L >= 3 && q - (+ficha.slots[L] || 0) > 0)
        opcoes.push({
          ...base,
          modo: 'slot',
          lv: L,
          n: 'Contramágica com espaço de ' + L + 'º',
          d: texto + L + 'º é automático; acima, teste ' + comSinal(base.md) + ' contra CD 10 + círculo'
        });
    });
    if (contas.pact && contas.pact.lv >= 3 && contas.pact.q - (+ficha.pactUsed || 0) > 0)
      opcoes.push({ ...base, modo: 'pact', lv: contas.pact.lv, n: 'Contramágica com espaço de pacto', d: texto + contas.pact.lv + 'º é automático' });
    return opcoes;
  }
  const m = infoDoToken(token).mon;
  if (!m) return [];
  const G = monstroMagias(m),
    sis = regraDe(token),
    cd =
      (G && G.cd) ||
      8 +
        proficienciaDoDesafio(m.nd) +
        Math.max(...['int', 'sab', 'car'].map(a => modificadorDoMonstro({ ...monstroVazio(), ...m, at: { ...monstroVazio().at, ...(m.at || {}) } }, a))),
    b = { sis, dc: cd, md: cd - 8 - proficienciaDoDesafio(m.nd), lv: 3, d: sis === '2014' ? 'até o 3º é automático' : 'salvaguarda de CON, CD ' + cd };
  const i = (m.re || []).findIndex((x, k) => /contram[áa]gica/i.test((x.n || '') + ' ' + (x.t || '')) && usoDisponivel(token, 're', k).ok);
  if (i >= 0) return [{ ...b, n: 'Contramágica', re: i }];
  const x = G && G.L.find(z => /^contram[áa]gica$/i.test(z.n));
  return x && monstroMagiaLivre(token, x) ? [{ ...b, n: 'Contramágica', mg: x }] : [];
}
/* passa a magia pela Contramágica. go = conjura; perde(devolve) = foi interrompida */
function gastaReacaoNaFicha(ficha, o, semSlot) {
  if (!(semSlot && (o.modo === 'slot' || o.modo === 'pact'))) gastaMagia(ficha, o);
  salvaFicha(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
}
function cmUsa(pedido, opcao, resp) {
  const token = MAPA.toks.get(pedido.e),
    f = token.membro ? minhaFicha() : null,
    nv = +pedido.ds.nv || 1;
  const gasta = dev => {
    gravaEconomia(token, { re: 1 });
    if (f) {
      COMBATE.reac = true;
      gastaReacaoNaFicha(f, opcao, dev);
    } else if (opcao.re != null) marcaUsoDoMonstro(token, 're', opcao.re);
    else if (opcao.mg) monstroMagiaMarca(token, opcao.mg);
    desenhaIniciativa();
  };
  esperaContramagica(
    token,
    'Contramágica',
    opcao.lv,
    () => {
      gasta(false);
      const resposta = { n: infoDoToken(token).nome, sis: opcao.sis, dc: opcao.dc };
      if (opcao.sis === '2014') {
        if (opcao.lv >= nv) {
          resposta.ok = 1;
          resposta.det = 'espaço de ' + opcao.lv + 'º contra magia de ' + nv + 'º: automático';
        } else {
          const n = sorteiaFace(20),
            t = n + opcao.md;
          resposta.t = t;
          resposta.ok = t >= 10 + nv ? 1 : 0;
          resposta.det = `teste de conjuração d20[${n}] ${comSinal(opcao.md)} contra CD ${10 + nv}`;
        }
      }
      resp(resposta);
    },
    dev => {
      gasta(dev);
      resp(null);
    },
    (+pedido.ds.prof || 0) + 1,
    pedido.ds.raiz
  );
}

/* ---- janela do acerto ----
   Regra: Escudo Arcano, Aparar e afins entram depois do acerto e antes do dano. O app de quem ataca pergunta ao dono do alvo
   (e a aliados por perto) e só então libera o dano, a condição e o revide. */
const acaoApto = t => regraLigada('rea') && temReacaoLivre(t) && alcancaODono(t) && !(infoDoToken(t).pv && infoDoToken(t).pv[0] <= 0);
function opcoesDeCa(E, token, d) {
  if (!E || !token || !d.q) return [];
  if (E.id !== token.id) return podeAjudar(E, token) ? opcoesDeAjuda(E, token, { v: 1, tipo: d.tipo, de: d.de, q: d.q }).filter(o => o.ac) : [];
  if (!acaoApto(token)) return [];
  if (token.membro) {
    const K = fichaDoMembro(token.membro);
    return K.f ? reacaoFicha(K.f, K.c, token, 1, textoDoTipoDeDano(String(d.tipo || '')), d.q, '').filter(o => o.ac) : [];
  }
  return reacaoMonstro(token, 1, d.q).filter(o => o.ac);
}
function quemReageACa(src, ids, ATQ, ds) {
  const lista = [];
  ids.forEach(id => {
    const token = MAPA.toks.get(id),
      q = ATQ[id];
    if (!token || !q) return;
    const d = { ...ds, t: id, q },
      E = [];
    try {
      if (acaoApto(token) && (fichaEscondida(token) || opcoesDeCa(token, token, d).length)) E.push(token);
      for (const e of MAPA.toks.values())
        if (e.id !== id && podeAjudar(e, token) && (fichaEscondida(e) ? metrosEntre(e, token) <= 18.01 : opcoesDeCa(e, token, d).length)) E.push(e);
    } catch (e) {}
    if (E.length) lista.push({ t: token, d, E });
  });
  return lista;
}
async function acaoUm(pedido) {
  let opcoes = pedido.E,
    cr0 = 0;
  const rolagem = pedido.d.q;
  for (let k = 0; k < 4 && opcoes.length && SESSAO; k++) {
    const A_ = await pedeReacao('ac', pedido.d, opcoes);
    if (!A_) break;
    const r = A_.r;
    if (r.vaga) {
      // Guardião Vigilante: o ataque passa a ser contra quem trocou de lugar
      vaiParaAVaga(MAPA.toks.get(pedido.d.t), r.vaga);
      rolagem.ac = 1;
      return { para: A_.e };
    }
    if (+r.v <= 0) return { er: 1, e: A_.e, r };
    if (r.cr0) {
      cr0 = 1;
      pedido.d = { ...pedido.d, q: { ...pedido.d.q, n: 19 } };
    }
    if (r.t != null) pedido.d = { ...pedido.d, q: { ...pedido.d.q, t: +r.t } };
    opcoes = opcoes.filter(E => E.id !== A_.e);
  }
  rolagem.ac = 1;
  return { cr0 };
}
function esperaReacaoDeCa(id, lista, lab, fim) {
  const espera = { ini: Date.now(), p: null, lab };
  esperasDaReacao.set(id, espera);
  desenhaIniciativa();
  {
    const d = $('#toast.show .d');
    if (d) d.insertAdjacentHTML('beforeend', '<div id="acEsp" style="margin-top:6px">⏳ <b>Esperando a reação do alvo…</b></div>');
  }
  Promise.all(lista.map(x => acaoUm(x).catch(() => ({})))).then(Rs => {
    esperasDaReacao.delete(id);
    {
      const d = $('#acEsp');
      if (d) d.remove();
    }
    const er = [],
      cr0 = [],
      trocas = new Map(); // id do alvo original → quem tomou o lugar
    lista.forEach((x, i) => {
      if (Rs[i].para) trocas.set(x.t.id, Rs[i].para);
      if (Rs[i].er) er.push({ id: x.t.id, ...Rs[i] });
      else if (Rs[i].cr0) cr0.push(x.t.id);
    });
    if (!SESSAO) return;
    const Ps = [...new Set([espera.p, espera.grupo, COMBATE.pend, danoEsperando])].filter(p => p && p.espera === id);
    let vazio = false;
    Ps.forEach(pendente => {
      delete pendente.espera;
      const fora = er.map(x => x.id);
      const novoAlvo = id => trocas.get(id) || id;
      pendente.alvos = pendente.alvos.map(novoAlvo);
      if (pendente.misto) pendente.misto = pendente.misto.map(novoAlvo);
      if (cr0.length) {
        const cr = (pendente.misto || (pendente.crit ? pendente.alvos : [])).filter(z => !cr0.includes(z));
        pendente.crit = false;
        pendente.misto = null;
        if (cr.length) {
          if (cr.length === pendente.alvos.length) pendente.crit = true;
          else pendente.misto = cr;
        }
      }
      pendente.alvos = pendente.alvos.filter(z => !fora.includes(z));
      if (pendente.misto) {
        pendente.misto = pendente.misto.filter(z => !fora.includes(z));
        if (!pendente.misto.length) pendente.misto = null;
      }
      if (!pendente.alvos.length) {
        vazio = true;
        pendente.errou = true;
      }
    });
    if (vazio) {
      if (COMBATE.pend && Ps.includes(COMBATE.pend)) COMBATE.pend = null;
      if (Ps.includes(danoEsperando)) danoEsperando = null;
    }
    if (er.length) {
      const tx = er.map(x => nomeVisto(MAPA.toks.get(x.id)) + ': ' + (x.r.n || 'reação') + (x.r.tx ? ' (' + x.r.tx + ')' : '')).join(' · ');
      if (vazio || !Ps.length) mostraRolagem({ label: lab, total: '⚡', det: '<b style="color:var(--acc)">O ATAQUE ERROU</b><br>' + esc(tx) });
      else avisaNaMesa('⚡ Errou ' + tx);
    }
    fim(
      er.map(x => x.id),
      trocas
    );
    desenhaIniciativa();
    if (espera.p && espera.p.alvos.length) {
      danoEsperando = espera.p;
      act.dano();
    }
  });
}
/* o dono do alvo usou a própria reação */
function acaoUsa(x, opcao, resp) {
  const token = MAPA.toks.get(x.e);
  let resultado = opcao.fx(1);
  if (typeof resultado !== 'object') resultado = { v: resultado, tx: '' };
  reacaoPaga(token, opcao, resultado);
  const er = resultado.v <= 0,
    texto = resultado.tx || (er ? 'o ataque errou' : 'o ataque ainda acerta');
  if (!token.oculto)
    publicaNaMesa({
      label: infoDoToken(token).nome + ' · ⚡ ' + opcao.n,
      total: er ? '0' : '⚡',
      det: esc(texto + (er && resultado.tx && !/err/.test(resultado.tx) ? ' · o ataque errou' : ''))
    });
  desenhaIniciativa();
  if (opcao.apos) setTimeout(() => opcao.apos({ v: +x.ds.v || 0, q: x.ds.q }), 500);
  resp({ v: resultado.v, tx: texto, n: opcao.n, ...(resultado.cr0 ? { cr0: 1 } : {}) });
}

/* ---- revide: reações que são um ataque ---- */
const pedeRevide = (E, A_, mot) => recebeOportunidade({ id: 'rv' + uid(), e: E.id, a: A_.id, ts: Date.now(), mot });
function respostaAoErro(token, ajudante) {
  try {
    if (!token || !ajudante || !regraLigada('rea') || !temReacaoLivre(token) || token.membro !== usuarioLogado.id) return;
    const ficha = minhaFicha();
    if (ficha && !ehCpr(ficha) && (+ficha.pv.atual || 0) > 0) revidaErroSw(token, ajudante, ficha); // 223
    if (ficha && (+ficha.pv.atual || 0) > 0) alvoEvanescente(token, ficha); // 232
    if (
      !ficha ||
      (+ficha.pv.atual || 0) <= 0 ||
      modoDaReacao(ficha, 'Contra-ataque') === 'n' ||
      !Object.values(ficha.esc || {}).some(L => Array.isArray(L) && L.includes('riposte'))
    )
      return;
    const r = recursosDaFicha(ficha, calcula(ficha)).find(z => z.id === 'sup');
    if (!r || r.max - (+(ficha.res || {}).sup || 0) < 1) return;
    pedeRevide(token, ajudante, {
      n: 'Contra-ataque',
      tx: 'errou um ataque corpo a corpo contra',
      res: 'sup',
      dado: r.roll,
      d: 'Gasta a reação e 1 dado de superioridade, somado ao dano.'
    });
  } catch (e) {}
}
function respostaAoFerimento(token, q, val) {
  try {
    if (!(val > 0) || !q || !q.s || q.c === false || !regraLigada('rea') || !temReacaoLivre(token)) return;
    const A_ = MAPA.toks.get(q.s),
      ficha = minhaFicha();
    if (A_ && ficha && !ehCpr(ficha) && token.membro === usuarioLogado.id && (+ficha.pv.atual || 0) > 0) revidaFerimentoSw(token, A_, ficha); // 223
    if (A_ && ficha && token.membro === usuarioLogado.id && (+ficha.pv.atual || 0) > 0) revidesQueFaltavam(token, A_, ficha); // 232
    if (
      !A_ ||
      !ficha ||
      (+ficha.pv.atual || 0) <= 0 ||
      metrosEntre(token, A_) > 1.51 ||
      modoDaReacao(ficha, 'Retaliação') === 'n' ||
      !opcoesDeFeitico(ficha).some(x => /^Retaliação$/i.test(x.n))
    )
      return;
    pedeRevide(token, A_, { n: 'Retaliação', tx: 'feriu de perto', d: 'Gasta a reação para um ataque corpo a corpo.' });
  } catch (e) {}
}

/* ---- reações que protegem um aliado ---- */
const usaEscudo = f => (f.defesa ? defesasEmUso(f).some(x => x.id === f.defEsc) : !!f.escudo);
const podeAjudar = (E, t) => E.id !== t.id && !!E.membro && ladoDe(E) === ladoDe(t) && podeReagirAoPedido(E, t);
/* E protege t (ou a si mesmo). it = {v,tipo,de,cr,q} · fx devolve {v,tx} */
/* Quem protege vai para o lugar do aliado e devolve o lugar que deixou; o app que pediu a reação leva o aliado para lá (vaiParaAVaga).
   O lugar inclui a sela: quem estava montado cede a montaria a quem troca com ele. Se ela não aguenta quem chega (precisa ser maior), quem chega
   fica ao lado dela. Não gasta deslocamento nem provoca ataque de oportunidade */
const lugarDe = token => ({ x: token.x, y: token.y, mont: (montariaDe(token) || {}).id || '' });
function ocupaLugar(token, lugar) {
  const montaria = lugar.mont && MAPA.toks.get(lugar.mont);
  const cabeNaSela = montaria && (+montaria.tam || 1) > (+token.tam || 1);
  Object.assign(token, montaria && !cabeNaSela ? montariaLivre(token, montaria) : { x: +lugar.x, y: +lugar.y }, { tam: token.tam });
  if (!cabeNaSela) encaixaNaGrade(token);
  if (cabeNaSela || token.dados.mont) salvaDadosDoToken(token, { mont: cabeNaSela ? montaria.id : undefined });
  gravaMovimento(token);
}
function trocaComOAliado(token, aliado) {
  const vaga = lugarDe(token);
  ocupaLugar(token, lugarDe(aliado));
  return vaga;
}
function vaiParaAVaga(token, vaga) {
  if (!token || !vaga || !Number.isFinite(+vaga.x) || !Number.isFinite(+vaga.y)) return;
  if (podeMexerNoToken(token)) ocupaLugar(token, vaga);
  // o token é de outra pessoa: o app dela faz o empurrão
  else pedeCondicoes([token.id], [], 'Guardião Vigilante', { src: token.id, seg: [Math.round(vaga.x - token.x), Math.round(vaga.y - token.y)] });
}
function ajudaUsa(x, opcao, resp) {
  const token = MAPA.toks.get(x.e),
    t = MAPA.toks.get(x.ds.t),
    ficha = minhaFicha(),
    dano = +x.ds.v || 0,
    resultado = opcao.fx(dano);
  if (!ficha) {
    resp(null);
    return;
  }
  gravaEconomia(token, { re: 1 });
  COMBATE.reac = true;
  if (opcao.res) {
    ficha.res = ficha.res || {};
    ficha.res[opcao.res] = (+ficha.res[opcao.res] || 0) + (opcao.rq || 1);
  }
  if (opcao.paga) opcao.paga(ficha);
  salvaFicha(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  const vaga = opcao.troca && t ? trocaComOAliado(token, t) : null;
  const agressor = opcao.n === 'Guardião Vigilante' && temMarcaMaior(ficha, 'sentinela') && x.ds.q && MAPA.toks.get(x.ds.q.s);
  if (agressor)
    setTimeout(
      () =>
        pedeRevide(token, agressor, {
          n: 'Marca Maior da Sentinela',
          tx: 'atacou o seu aliado:',
          gratis: 1,
          d: 'Um ataque na mesma reação do Guardião Vigilante.'
        }),
      900
    );
  resp({ v: resultado.v, tx: resultado.tx, n: opcao.n, ...(resultado.cr0 ? { cr0: 1 } : {}), ...(vaga ? { vaga } : {}) });
  if (opcao.prot && t) pedeCondicoes([t.id], [], 'Proteção de ' + infoDoToken(token).nome, { src: token.id, ac: -1, n: 1, q: 'ini', anc: 'src' });
  if (opcao.toma && x.tp !== 'ac') {
    // no acerto (ac) o dano ainda vai ser rolado, já contra quem trocou
    COMBATE.semReac = true;
    try {
      // na troca de lugar é o próprio ataque que acerta: valem o tipo do dano, as resistências e o crítico
      if (opcao.troca) danoNaFicha(token, dano, x.ds.tipo || '', x.ds.de || opcao.n, false, x.ds.cr, x.ds.q);
      else danoNaFicha(token, dano, '', opcao.n);
    } finally {
      COMBATE.semReac = false;
    }
  }
  const tx = resultado.tx + (resultado.v && resultado.v !== dano ? ' · dano de ' + dano + ' para ' + resultado.v : '');
  avisaNaMesa('🤝 ' + opcao.n + ': ' + tx);
  publicaNaMesa({
    label: infoDoToken(token).nome + ' · 🤝 ' + opcao.n + ' em ' + (t ? nomeVisto(t) : '?'),
    total: opcao.troca ? '⇄' : resultado.v,
    det: esc(tx)
  });
  desenhaIniciativa();
}
/* dano esperando a resposta dos aliados: fica guardado para não se perder se a página fechar */
const chaveDasAjudas = () => 'forja.aj.' + (SESSAO ? SESSAO.id : '');
const ajudasVistas = new Set();
const ajudaLe = () => {
  try {
    return JSON.parse(localStorage.getItem(chaveDasAjudas()) || '[]') || [];
  } catch (e) {
    return [];
  }
};
const ajudaGrava = L => {
  try {
    L.length ? localStorage.setItem(chaveDasAjudas(), JSON.stringify(L)) : localStorage.removeItem(chaveDasAjudas());
  } catch (e) {}
};
const fichaEscondida = E => !!E.membro && !fichaDoMembro(E.membro).f;
const ajudaSo = (L, q) => (q && q.ac ? L.filter(o => !o.ac) : L);
function ajudaSegura(token, it) {
  if (!SESSAO || !regraLigada('aju') || !(it.v > 0) || !MAPA.toks.has(token.id)) return false;
  let lista = [],
    certo = false;
  try {
    lista = [...MAPA.toks.values()].filter(
      E => podeAjudar(E, token) && (fichaEscondida(E) ? metrosEntre(E, token) <= 18.01 : ajudaSo(opcoesDeAjuda(E, token, it), it.q).length && (certo = true))
    );
  } catch (e) {}
  if (!lista.length) return false;
  ajudasVistas.add(it.id);
  ajudaGrava([...ajudaLe(), it]);
  if (certo) avisaNaMesa('🤝 ' + infoDoToken(token).nome + ' foi atingido: um aliado pode proteger.');
  pedeReacao('aj', { t: token.id, v: it.v, tipo: it.tipo, de: it.de, cr: it.cr, q: it.q }, lista).then(R => ajudaFim(it, R));
  return true;
}
const semCritico = it => ({ ...it, cr: 0, q: it.q ? { ...it.q, vt: 0 } : null });
function ajudaFim(it, R) {
  ajudasVistas.delete(it.id);
  if (!SESSAO) return;
  const L = ajudaLe();
  if (!L.some(x => x.id === it.id)) return;
  ajudaGrava(L.filter(x => x.id !== it.id));
  const v = R ? Math.max(0, Math.min(it.v, +R.r.v || 0)) : it.v;
  if (R) {
    const E = MAPA.toks.get(R.e);
    vaiParaAVaga(MAPA.toks.get(it.tok), R.r.vaga);
    avisaNaMesa('🤝 ' + (E ? infoDoToken(E).nome : 'Aliado') + ' usou ' + String(R.r.n || '').slice(0, 60) + ': ' + String(R.r.tx || '').slice(0, 160));
  }
  reacaoAplica(R && R.r.cr0 ? semCritico(it) : it, v);
}
function ajudaSobra() {
  if (!SESSAO || !MAPA.toks || !MAPA.toks.size || !OBJETOS_DA_MESA.last) return;
  ajudaLe().forEach(it => {
    if (!ajudasVistas.has(it.id)) ajudaFim(it, null);
  });
}
const reacaoPassa = (it, v) => {
  const t = MAPA.toks.get(it.tok);
  if (v > 0 && t && ajudaSegura(t, { ...it, v })) return;
  reacaoAplica(it, v);
};

/* ---- magias dos monstros: lê o texto de Conjuração ---- */
function monstroMagiaMarca(t, x) {
  if (x.max && podeMexerNoToken(t))
    return salvaDadosDoToken(t, { mu: { ...usosDoToken(t), dia: { ...(usosDoToken(t).dia || {}), ['mg.' + x.k]: monstroMagiaUso(t, x) + 1 } } });
}
/* lançar a magia e resolver o efeito: mod/mesa/163-magias-dos-monstros.js */

/* ---- áreas de efeito ---- */
const AREA_F = [
  ['circ', '◯ Esfera/círculo'],
  ['cone', '◺ Cone'],
  ['cubo', '□ Cubo'],
  ['linha', '━ Linha']
];
const CORES_DE_AREA = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
function geometriaDaArea(area) {
  area = areaPos(area);
  const celula = tamanhoDaCelula(),
    grade = gradeDoMapa(),
    origem = area.a,
    b = area.b,
    dx = b.x - origem.x,
    dy = b.y - origem.y,
    raw = Math.hypot(dx, dy),
    comprimento = Math.max(celula, Math.round(raw / celula) * celula),
    ux = raw ? dx / raw : 1,
    uy = raw ? dy / raw : 0,
    metros = String(Math.round((comprimento / celula) * (+grade.m || 1.5) * 10) / 10).replace('.', ',');
  if (area.f === 'circ') return { k: 'c', cx: origem.x, cy: origem.y, r: comprimento, lab: 'raio ' + metros + ' m', lx: origem.x, ly: origem.y - comprimento };
  if (area.f === 'cone') {
    const ex = origem.x + ux * comprimento,
      ey = origem.y + uy * comprimento,
      px = (-uy * comprimento) / 2,
      py = (ux * comprimento) / 2;
    return {
      k: 'p',
      pts: [
        [origem.x, origem.y],
        [ex + px, ey + py],
        [ex - px, ey - py]
      ],
      lab: 'cone ' + metros + ' m',
      lx: ex,
      ly: ey
    };
  }
  if (area.f === 'cubo') {
    const sx = dx < 0 ? -1 : 1,
      sy = dy < 0 ? -1 : 1;
    const lado = Math.max(celula, Math.round(Math.max(Math.abs(dx), Math.abs(dy)) / celula) * celula),
      ms = String(Math.round((lado / celula) * (+grade.m || 1.5) * 10) / 10).replace('.', ',');
    return {
      k: 'p',
      pts: [
        [origem.x, origem.y],
        [origem.x + sx * lado, origem.y],
        [origem.x + sx * lado, origem.y + sy * lado],
        [origem.x, origem.y + sy * lado]
      ],
      lab: 'cubo ' + ms + ' m',
      lx: origem.x + sx * lado,
      ly: origem.y + sy * lado
    };
  }
  const W = +area.w || celula,
    px = (-uy * W) / 2,
    py = (ux * W) / 2,
    ex = origem.x + ux * comprimento,
    ey = origem.y + uy * comprimento;
  return {
    k: 'p',
    pts: [
      [origem.x + px, origem.y + py],
      [ex + px, ey + py],
      [ex - px, ey - py],
      [origem.x - px, origem.y - py]
    ],
    lab: 'linha ' + metros + ' m',
    lx: ex,
    ly: ey
  };
}
function areaContem(geometria, x, y) {
  if (geometria.k === 'c') return Math.hypot(x - geometria.cx, y - geometria.cy) <= geometria.r + 1;
  let d = false;
  const P = geometria.pts;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i],
      [xj, yj] = P[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) d = !d;
  }
  return d;
}
function desenhaMapaObjetos() {
  desenhaPassagens();
  const elemento = $('#mapaObjs');
  if (!elemento) return;
  const largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    zoom = MAPA.vw.z || 1;
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  const D = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'des' && noAndarAtual(o) && o.dados && Array.isArray(o.dados.pts));
  if (MAPA.dd && !MAPA.dd.bor) D.push({ id: '_dprev', dados: desDe(MAPA.dd) });
  const desH = D.map(o => desSVG(o.dados, o.oculto)).join('');
  const lista = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'area' && noAndarAtual(o) && o.dados && o.dados.a && o.dados.b);
  if (MAPA.ad) lista.push({ id: '_prev', dados: { ...MAPA.ad, f: MAPA.areaF || 'circ', cor: MAPA.areaCor || CORES_DE_AREA[0] } });
  if (MAPA.aoe && MAPA.aoe.a) lista.push({ id: '_aoe', dados: { a: MAPA.aoe.a, b: MAPA.aoe.b, f: MAPA.aoe.f, w: MAPA.aoe.W, cor: '#f97316' } });
  const na = new Set();
  elemento.innerHTML =
    desH +
    lista
      .map(o => {
        const dados = o.dados,
          geometria = geometriaDaArea(dados),
          cor = /^#[0-9a-f]{6}$/i.test(dados.cor || '') ? dados.cor : '#ef4444',
          sel = MAPA.selO === o.id;
        MAPA.toks.forEach(t => {
          if (andarDe(t) === (MAPA.and || '') && areaContem(geometria, t.x, t.y)) na.add(t.id);
        });
        const st =
          `fill="${cor}" fill-opacity="${o.id === '_prev' ? 0.28 : 0.22}" stroke="${cor}" stroke-width="${(sel ? 4 : 2.5) / zoom}"` +
          `${sel ? ` stroke-dasharray="${8 / zoom} ${5 / zoom}"` : ''}`;
        return (
          (geometria.k === 'c'
            ? `<circle cx="${geometria.cx}" cy="${geometria.cy}" r="${geometria.r}" ${st}/>`
            : `<polygon points="${geometria.pts.map(p => p.join(',')).join(' ')}" ${st}/>`) +
          `<text x="${geometria.lx}" y="${geometria.ly - 6 / zoom}" font-size="${13 / zoom}" text-anchor="middle" fill="#fff"` +
          ` stroke="#000" stroke-width="${3 / zoom}" paint-order="stroke" font-family="system-ui,sans-serif"` +
          ` font-weight="800">${dados.z && dados.z.n ? esc(dados.z.n) + ' · ' : ''}${geometria.lab}</text>`
        );
      })
      .join('');
  desenhaNotas();
  const ch = [...na].join() !== [...(MAPA.naArea || [])].join();
  MAPA.naArea = na;
  if (ch) document.querySelectorAll('#mapaToks .tok').forEach(el => el.classList.toggle('naarea', na.has(el.dataset.tok)));
}
function mapaAreaEm(w) {
  const L = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'area' && noAndarAtual(o) && o.dados && o.dados.a).reverse();
  const o = L.find(o => areaContem(geometriaDaArea(o.dados), w.x, w.y));
  return o ? o.id : null;
}
