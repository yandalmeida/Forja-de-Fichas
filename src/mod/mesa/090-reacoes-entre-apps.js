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
function reacaoEscolhe(tit, txt, O, ficha, seg = 45) {
  const a = O.findIndex(o => modoDaReacao(ficha, o.n) === 's');
  if (a >= 0) return Promise.resolve(a);
  return new Promise(res => {
    const abre = () => {
      if (reacaoAberta()) {
        setTimeout(abre, 300);
        return;
      }
      const tm = setTimeout(() => fim(-1), seg * 1000),
        fim = k => {
          clearTimeout(tm);
          if (respostaDaReacao === fim) respostaDaReacao = null;
          fechaReacao();
          res(k);
        };
      respostaDaReacao = fim;
      desenhaCaixaDaReacao(
        `<div id="rev"><h3>${tit}</h3><p class="reat">${txt}</p>` +
          botoesDaReacao(O, ficha, i => `data-a="revai" data-v="${i}"`) +
          `<button class="btn ghost reanao" data-a="revai" data-v="-1">Não usar</button></div>`
      );
    };
    abre();
  });
}
/* pode reagir: no combate ligado, se a reação do turno ainda não foi gasta */
// Chocado (SW5e) e Toque Chocante (efeito sr): sem reações
const temReacaoLivre = t =>
  !(economiaLigada(t) && economiaDe(t).re) && !motivoDeNaoAgir(t) && !condicoesDe(t).includes('chocado') && !efeitosDoToken(t).some(e => e.sr);
const TEMPO_DO_PEDIDO = 25000,
  REACOES_PEDIDAS = { ped: new Map(), fila: [], tm: null };
const donoDaReacao = t => t.membro || (SESSAO && SESSAO.mestre),
  alcancaODono = t => donoDaReacao(t) === usuarioLogado.id || MAPA.rt;
const mandaReacao = (p, u) => {
  if (u === usuarioLogado.id) setTimeout(() => ouveReacoesPedidas({ ...p, u, de: u }), 0);
  else mandaParaMesa('rp', { ...p, u, de: usuarioLogado.id });
};
function ligaReacoesPedidas() {
  if (!REACOES_PEDIDAS.tm) REACOES_PEDIDAS.tm = setInterval(contaTempoDaReacao, 300);
}
function pedeReacao(tipo, ds, L, esp) {
  return new Promise(res => {
    const id = 'rp' + uid(),
      S = { id, tp: tipo, esp, m: new Map(L.map(t => [t.id, 0])), ini: Date.now(), ate: Date.now() + TEMPO_DO_PEDIDO },
      us = [...new Set(L.map(donoDaReacao))];
    S.fim = r => {
      if (!REACOES_PEDIDAS.ped.delete(id)) return;
      us.forEach(u => mandaReacao({ k: 'fim', id }, u));
      const w = $('#rpesp');
      if (w && w.dataset.id === id) fechaJanela();
      res(r);
    };
    REACOES_PEDIDAS.ped.set(id, S);
    L.forEach(t => mandaReacao({ k: 'q', id, tp: tipo, e: t.id, ds }, donoDaReacao(t)));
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
      `<div id="rpesp" data-id="${S.id}"><h3>✦ ${esc(S.esp)}</h3><p>Alguém pode reagir. Aguarde alguns segundos.</p>` +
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
function ouveReacoesPedidas(p) {
  if (COMBATE.foraDoAr) return; // testes: simula um aparelho que não responde (o mestre ou o jogador fora do ar)
  if (!p || !SESSAO || p.u !== usuarioLogado.id) return;
  const S = REACOES_PEDIDAS.ped.get(p.id);
  if (p.k === 'q') {
    const token = MAPA.toks.get(p.e),
      x = { ...p, ate: Date.now() + TEMPO_DO_PEDIDO - 1500 };
    let O = [];
    try {
      if (token && donoDaReacao(token) === usuarioLogado.id) O = opcoesPedidas(x);
    } catch (e) {}
    if (!O.length) {
      mandaReacao({ k: 'r', id: p.id, e: p.e, r: null }, p.de);
      return;
    }
    mandaReacao({ k: 'ok', id: p.id, e: p.e }, p.de);
    {
      const fR = token.membro ? minhaFicha() : null,
        a = p.tp === 'cm' ? -1 : O.findIndex(o => modoDaReacao(fR, o.n) === 's');
      if (a >= 0) {
        REACOES_PEDIDAS.fila.push(x);
        usaReacaoPedida(a, x.id + x.e);
        return;
      }
    }
    REACOES_PEDIDAS.fila.push(x);
    if (navigator.vibrate)
      try {
        navigator.vibrate(60);
      } catch (e) {}
    ligaReacoesPedidas();
    mostraReacaoPedida();
    return;
  }
  if (p.k === 'fim') {
    REACOES_PEDIDAS.fila = REACOES_PEDIDAS.fila.filter(x => x.id !== p.id);
    const m = $('#rpm');
    if (m && m.dataset.id.startsWith(p.id)) fechaReacao();
    return;
  }
  if (p.k === 'er') {
    respostaAoErro(MAPA.toks.get(p.e), MAPA.toks.get(p.a));
    return;
  }
  if (!S || !S.m.has(p.e)) return;
  if (p.k === 'ok') S.m.set(p.e, 1);
  else if (p.k === 'use') {
    S.m.set(p.e, 1);
    S.ate = Date.now() + 60000;
  } else if (p.k === 'r') {
    if (p.r) S.fim({ e: p.e, r: p.r });
    else {
      S.m.delete(p.e);
      if (!S.m.size) S.fim(null);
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
  if (x.tp === 'ac') return opcoesDeCa(token, t, d);
  if (x.tp === 'sv')
    return token.id === t.id ? (temReacaoLivre(token) ? ajudasNaSalvaguarda(token, t, d) : []) : podeAjudar(token, t) ? ajudasNaSalvaguarda(token, t, d) : [];
  return podeAjudar(token, t) ? ajudaSo(opcoesDeAjuda(token, t, d), d.q) : [];
};
function mostraReacaoPedida() {
  const x = REACOES_PEDIDAS.fila[0];
  if (!x) return;
  const elemento = $('#rpm'),
    k = x.id + x.e,
    seg = Math.max(0, Math.ceil((x.ate - Date.now()) / 1000));
  if (elemento && elemento.dataset.id === k) {
    const s = $('#rpseg');
    if (s) s.textContent = seg;
    return;
  }
  if (reacaoAberta() && !elemento) return;
  let O = [];
  try {
    O = opcoesPedidas(x);
  } catch (e) {}
  if (!O.length) {
    REACOES_PEDIDAS.fila.shift();
    mandaReacao({ k: 'r', id: x.id, e: x.e, r: null }, x.de);
    return;
  }
  const token = MAPA.toks.get(x.e),
    d = x.ds,
    cm = x.tp === 'cm';
  const fR = token.membro ? minhaFicha() : null,
    nA = d.s && MAPA.toks.has(d.s) ? nomeVisto(MAPA.toks.get(d.s)) : 'Um ataque',
    eu = d.t === token.id;
  desenhaCaixaDaReacao(
    `<div id="rpm" data-id="${esc(k)}"><h3>` +
      (x.tp === 'ac'
        ? eu
          ? '⚡ Usar a reação?'
          : '⚡ Impedir o ataque?'
        : x.tp === 'sv'
          ? '⚡ Ajudar na salvaguarda?'
          : cm
            ? '⚡ Interromper a magia?'
            : '🤝 Proteger ' + esc(nomeVisto(MAPA.toks.get(d.t))) + '?') +
      `</h3><p style="margin:0 0 10px">` +
      (cm
        ? `<b>${esc(nomeVisto(MAPA.toks.get(d.a)))}</b> está conjurando <b>${esc(d.n)}</b> (${+d.nv}º círculo).`
        : x.tp === 'ac'
          ? `<b>${esc(nA)}</b> acertou <b>${esc(infoDoToken(MAPA.toks.get(d.t)).nome)}</b>${d.de ? ' com ' + esc(d.de) : ''}: ` +
            `<b>${+d.q.t}</b>` +
            (d.q.ca != null && (eu || podeMexerNoToken(MAPA.toks.get(d.t))) ? ` contra CA <b>${+d.q.ca}</b>` : '') +
            (d.q.n === 20 ? ' · <b style="color:var(--gold)">20 natural</b>' : '') +
            `. O dano ainda não foi rolado.`
          : x.tp === 'sv'
            ? `<b>${esc(infoDoToken(MAPA.toks.get(d.t)).nome)}` +
              `</b> falhou na salvaguarda de ${NOME_DO_ATRIBUTO[d.at] || ''}${d.nome ? ' contra ' + esc(d.nome) : ''}: ` +
              `<b>${+d.tot}</b> contra CD <b>${+d.cd}</b>.`
            : `<b>${esc(nomeVisto(MAPA.toks.get(d.t)))}</b> vai sofrer <b>${+d.v}</b>` +
              (d.tipo ? ' de dano ' + esc(textoDoTipoDeDano(d.tipo)) : ' de dano') +
              `${d.de ? ' · ' + esc(d.de) : ''}${d.cr ? ' · <b style="color:var(--gold)">crítico</b>' : ''}.`) +
      ` <b>${esc(infoDoToken(token).nome)}</b> gasta a reação.</p>` +
      botoesDaReacao(O, cm ? null : fR, i => `data-a="rpusa" data-v="${i}" data-k="${esc(k)}"`) +
      `<button class="btn ghost reanao" data-a="rpusa" data-v="-1"` +
      ` data-k="${esc(k)}">${eu ? 'Não usar' : 'Deixar passar'}</button>` +
      `<p class="mute" style="font-size:12px;margin:8px 0 0">Sem resposta em ` +
      `<b id="rpseg">${seg}</b> s, segue normalmente.</p></div>`
  );
}
function usaReacaoPedida(i, k) {
  const x = REACOES_PEDIDAS.fila.find(z => z.id + z.e === k);
  REACOES_PEDIDAS.fila = REACOES_PEDIDAS.fila.filter(z => z !== x);
  if ($('#rpm')) fechaReacao();
  if (!x) return;
  setTimeout(reacaoMostra, 500);
  let o = null;
  try {
    o = i >= 0 ? opcoesPedidas(x)[i] : null;
  } catch (e) {}
  if (!o) {
    mandaReacao({ k: 'r', id: x.id, e: x.e, r: null }, x.de);
    return;
  }
  mandaReacao({ k: 'use', id: x.id, e: x.e }, x.de);
  (x.tp === 'cm' ? cmUsa : x.tp === 'sv' ? salvaguardaAjudaUsa : x.tp === 'ac' && x.e === x.ds.t ? acaoUsa : ajudaUsa)(x, o, r =>
    mandaReacao({ k: 'r', id: x.id, e: x.e, r }, x.de)
  );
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
    f = K.f,
    c = K.c;
  if (f) {
    const M = magiaMaisBarata(f, c, 'contramágica');
    if (!M) return [];
    const conta = contaDaMagia(f, c, f.magias[M.i]),
      v14 = f.sis === '2014',
      b = {
        i: M.i,
        sis: v14 ? '2014' : '2024',
        dc: conta.dc,
        md: conta.md + (v14 && opcoesDeFeitico(f).some(x => /^Abjuração Aprimorada$/i.test(x.n)) ? c.pb : 0)
      };
    if (!v14) return [{ ...b, modo: M.modo, lv: M.lv, n: 'Contramágica', d: 'salvaguarda de CON, CD ' + conta.dc + ' · gasta ' + M.tx }];
    const O = [],
      texto = 'até o ';
    if (M.modo === 'uso') O.push({ ...b, modo: 'uso', lv: 3, n: 'Contramágica sem espaço', d: texto + '3º é automático' });
    c.slots.forEach((q, j) => {
      const L = j + 1;
      if (L >= 3 && q - (+f.slots[L] || 0) > 0)
        O.push({
          ...b,
          modo: 'slot',
          lv: L,
          n: 'Contramágica com espaço de ' + L + 'º',
          d: texto + L + 'º é automático; acima, teste ' + comSinal(b.md) + ' contra CD 10 + círculo'
        });
    });
    if (c.pact && c.pact.lv >= 3 && c.pact.q - (+f.pactUsed || 0) > 0)
      O.push({ ...b, modo: 'pact', lv: c.pact.lv, n: 'Contramágica com espaço de pacto', d: texto + c.pact.lv + 'º é automático' });
    return O;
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
function cmUsa(x, o, resp) {
  const token = MAPA.toks.get(x.e),
    f = token.membro ? minhaFicha() : null,
    nv = +x.ds.nv || 1;
  const gasta = dev => {
    gravaEconomia(token, { re: 1 });
    if (f) {
      COMBATE.reac = true;
      gastaReacaoNaFicha(f, o, dev);
    } else if (o.re != null) marcaUsoDoMonstro(token, 're', o.re);
    else if (o.mg) monstroMagiaMarca(token, o.mg);
    desenhaIniciativa();
  };
  esperaContramagica(
    token,
    'Contramágica',
    o.lv,
    () => {
      gasta(false);
      const r = { n: infoDoToken(token).nome, sis: o.sis, dc: o.dc };
      if (o.sis === '2014') {
        if (o.lv >= nv) {
          r.ok = 1;
          r.det = 'espaço de ' + o.lv + 'º contra magia de ' + nv + 'º: automático';
        } else {
          const n = sorteiaFace(20),
            t = n + o.md;
          r.t = t;
          r.ok = t >= 10 + nv ? 1 : 0;
          r.det = `teste de conjuração d20[${n}] ${comSinal(o.md)} contra CD ${10 + nv}`;
        }
      }
      resp(r);
    },
    dev => {
      gasta(dev);
      resp(null);
    },
    (+x.ds.prof || 0) + 1,
    x.ds.raiz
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
async function acaoUm(x) {
  let L = x.E,
    cr0 = 0;
  const q0 = x.d.q;
  for (let k = 0; k < 4 && L.length && SESSAO; k++) {
    const A_ = await pedeReacao('ac', x.d, L);
    if (!A_) break;
    const r = A_.r;
    if (+r.v <= 0) return { er: 1, e: A_.e, r };
    if (r.cr0) {
      cr0 = 1;
      x.d = { ...x.d, q: { ...x.d.q, n: 19 } };
    }
    if (r.t != null) x.d = { ...x.d, q: { ...x.d.q, t: +r.t } };
    L = L.filter(E => E.id !== A_.e);
  }
  q0.ac = 1;
  return { cr0 };
}
function esperaReacaoDeCa(id, L, lab, fim) {
  const W = { ini: Date.now(), p: null, lab };
  esperasDaReacao.set(id, W);
  desenhaIniciativa();
  {
    const d = $('#toast.show .d');
    if (d) d.insertAdjacentHTML('beforeend', '<div id="acEsp" style="margin-top:6px">⏳ <b>Esperando a reação do alvo…</b></div>');
  }
  Promise.all(L.map(x => acaoUm(x).catch(() => ({})))).then(Rs => {
    esperasDaReacao.delete(id);
    {
      const d = $('#acEsp');
      if (d) d.remove();
    }
    const er = [],
      cr0 = [];
    L.forEach((x, i) => {
      if (Rs[i].er) er.push({ id: x.t.id, ...Rs[i] });
      else if (Rs[i].cr0) cr0.push(x.t.id);
    });
    if (!SESSAO) return;
    const Ps = [...new Set([W.p, COMBATE.pend, danoEsperando])].filter(p => p && p.espera === id);
    let vazio = false;
    Ps.forEach(p => {
      delete p.espera;
      const fora = er.map(x => x.id);
      if (cr0.length) {
        const cr = (p.misto || (p.crit ? p.alvos : [])).filter(z => !cr0.includes(z));
        p.crit = false;
        p.misto = null;
        if (cr.length) {
          if (cr.length === p.alvos.length) p.crit = true;
          else p.misto = cr;
        }
      }
      p.alvos = p.alvos.filter(z => !fora.includes(z));
      if (p.misto) {
        p.misto = p.misto.filter(z => !fora.includes(z));
        if (!p.misto.length) p.misto = null;
      }
      if (!p.alvos.length) {
        vazio = true;
        p.errou = true;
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
    fim(er.map(x => x.id));
    desenhaIniciativa();
    if (W.p && W.p.alvos.length) {
      danoEsperando = W.p;
      act.dano();
    }
  });
}
/* o dono do alvo usou a própria reação */
function acaoUsa(x, o, resp) {
  const token = MAPA.toks.get(x.e);
  let r = o.fx(1);
  if (typeof r !== 'object') r = { v: r, tx: '' };
  reacaoPaga(token, o, r);
  const er = r.v <= 0,
    texto = r.tx || (er ? 'o ataque errou' : 'o ataque ainda acerta');
  if (!token.oculto)
    publicaNaMesa({
      label: infoDoToken(token).nome + ' · ⚡ ' + o.n,
      total: er ? '0' : '⚡',
      det: esc(texto + (er && r.tx && !/err/.test(r.tx) ? ' · o ataque errou' : ''))
    });
  desenhaIniciativa();
  resp({ v: r.v, tx: texto, n: o.n, ...(r.cr0 ? { cr0: 1 } : {}) });
}

/* ---- revide: reações que são um ataque ---- */
const pedeRevide = (E, A_, mot) => recebeOportunidade({ id: 'rv' + uid(), e: E.id, a: A_.id, ts: Date.now(), mot });
function respostaAoErro(token, A_) {
  try {
    if (!token || !A_ || !regraLigada('rea') || !temReacaoLivre(token) || token.membro !== usuarioLogado.id) return;
    const ficha = minhaFicha();
    if (
      !ficha ||
      (+ficha.pv.atual || 0) <= 0 ||
      modoDaReacao(ficha, 'Contra-ataque') === 'n' ||
      !Object.values(ficha.esc || {}).some(L => Array.isArray(L) && L.includes('riposte'))
    )
      return;
    const r = recursosDaFicha(ficha, calcula(ficha)).find(z => z.id === 'sup');
    if (!r || r.max - (+(ficha.res || {}).sup || 0) < 1) return;
    pedeRevide(token, A_, {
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
function ajudaUsa(x, o, resp) {
  const token = MAPA.toks.get(x.e),
    t = MAPA.toks.get(x.ds.t),
    ficha = minhaFicha(),
    v = +x.ds.v || 0,
    r = o.fx(v);
  if (!ficha) {
    resp(null);
    return;
  }
  gravaEconomia(token, { re: 1 });
  COMBATE.reac = true;
  if (o.res) {
    ficha.res = ficha.res || {};
    ficha.res[o.res] = (+ficha.res[o.res] || 0) + (o.rq || 1);
  }
  salvaFicha(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  resp({ v: r.v, tx: r.tx, n: o.n, ...(r.cr0 ? { cr0: 1 } : {}) });
  if (o.prot && t) pedeCondicoes([t.id], [], 'Proteção de ' + infoDoToken(token).nome, { src: token.id, ac: -1, n: 1, q: 'ini', anc: 'src' });
  if (o.toma) {
    COMBATE.semReac = true;
    try {
      danoNaFicha(token, v, '', o.n);
    } finally {
      COMBATE.semReac = false;
    }
  }
  const tx = r.tx + (r.v && r.v !== v ? ' · dano de ' + v + ' para ' + r.v : '');
  avisaNaMesa('🤝 ' + o.n + ': ' + tx);
  publicaNaMesa({ label: infoDoToken(token).nome + ' · 🤝 ' + o.n + ' em ' + (t ? nomeVisto(t) : '?'), total: r.v, det: esc(tx) });
  desenhaIniciativa();
}
/* dano esperando a resposta dos aliados: fica guardado para não se perder se a página fechar */
const chaveDasAjudas = () => 'forja.aj.' + (SESSAO ? SESSAO.id : ''),
  ajudasVistas = new Set();
const ajudaLe = () => {
    try {
      return JSON.parse(localStorage.getItem(chaveDasAjudas()) || '[]') || [];
    } catch (e) {
      return [];
    }
  },
  ajudaGrava = L => {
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
function monstroConjura(tid, i, livre) {
  const token = MAPA.toks.get(tid),
    m = token && infoDoToken(token).mon,
    G = monstroMagias(m),
    x = G && G.L[i];
  if (!x || !podeMexerNoToken(token)) return;
  const de = () => monstroConjura(tid, i, livre),
    d = MAGIAS_DND.porNome[x.n.toLowerCase()];
  if (!podeAgir(de)) return;
  if (!livre && !monstroMagiaLivre(token, x)) {
    COMBATE.mon = () => monstroConjura(tid, i, true);
    abreJanela(
      `<h3>⏳ Indisponível</h3><p>Os usos de ${esc(x.n)} acabaram.</p>` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
        (SESSAO.souMestre ? '<button class="btn pri" data-a="monlib">🔓 Usar mesmo assim</button>' : '') +
        `</div>`
    );
    return;
  }
  fechaJanela();
  const ar =
      d && areaMarcaSozinha() && $('#mapa') && (ATRIBUTO_DA_SIGLA[d.kind] || (zonaDe(d, x) && regraLigada('zon')))
        ? areaDaMagia({ sis: regraDe(token) }, d, { nome: x.n })
        : null,
    ant = { eco: (token.dados || {}).eco, mu: (token.dados || {}).mu, cond: (token.dados || {}).cond };
  if (
    !ar &&
    d &&
    (d.kind === 'ATQ' || ATRIBUTO_DA_SIGLA[d.kind] || (d.kind === 'AUTO' && d.dado)) &&
    !confirmaAtaque(d.kind === 'ATQ' ? { ...alcanceMagia(d), mag: 1 } : null, token, de, { varios: d.kind !== 'ATQ' })
  )
    return;
  pedeAcao(
    d ? tipoDeAcaoDaMagia(d) : 'ac',
    g => {
      gastaAcao(g, token);
      if (!livre) monstroMagiaMarca(token, x);
      esperaContramagica(
        token,
        x.n,
        x.lv,
        () => monstroMagiaVai(token, m, G, x, d, ar, ant),
        () => desenhaIniciativa()
      );
    },
    { src: token }
  );
}
/* ---------- monstro conjura ----------
   "conj": { token, x (magia da ficha do monstro: n, nv, lv, ob), d (dados do catálogo), st (CD e ataque), dm (dano), ef, condicoes, quando, molde, tipo, alvos } */

/* a concentração nova derruba os efeitos da anterior */
function monstroConcentra(token) {
  [...MAPA.toks.values()].forEach(outro => {
    const efeitos = efeitosDoToken(outro).filter(e => e.conc && e.src === token.id);
    if (!efeitos.length) return;
    tiraEfeito(
      outro.id,
      efeitos.map(e => e.id)
    );
  });
  const condicoes = (token.dados || {}).cond || [];
  if (!condicoes.includes('concentrando')) salvaDadosDoToken(token, { cond: [...condicoes, 'concentrando'] });
}

/* dano, efeito e CD da magia, como se o monstro fosse um conjurador do nível do desafio dele */
function preparaMagiaDoMonstro(token, monstro, G, x, magiaDoLivro) {
  const d = magiaDoLivro || {};
  const magia = { nome: x.n, nv: x.nv };
  const proficiencia = proficienciaDoDesafio(monstro.nd);
  const st = { dc: G.cd || 8 + proficiencia, atk: G.ak, md: Math.max(0, (G.cd || 10) - 8 - proficiencia) };
  const nivel = String(monstro.nd).includes('/') ? 1 : Math.max(1, +monstro.nd || 1);
  const conj = {
    token,
    x,
    d,
    magiaDoLivro,
    magia,
    st,
    nivel,
    nome: infoDoToken(token).nome,
    lab: x.n + (x.lv > x.nv ? ' (' + x.lv + 'º)' : ''),
    alvos: [...MAPA.alvos].filter(id => MAPA.toks.has(id)),
    tipo: /escolhid|aleat/i.test(d.tipo || '') ? '' : d.tipo || '',
    dm: '',
    ef: null,
    condicoes: null,
    molde: null
  };
  if (!magiaDoLivro) return conj;
  try {
    conj.dm = danoDaMagia(magia, magiaDoLivro, { lvl: nivel }, st, x.lv);
  } catch (e) {}
  conj.ef = efeitoMagia({ sis: regraDe(token) === '2014' ? '2014' : '2024' }, magiaDoLivro, magia);
  if (!efeitoTemX(conj.ef)) return conj;
  conj.condicoes = conj.ef.cond || [];
  conj.molde = efeitoMolde(conj.ef, magiaDoLivro, magia, st, magiaDoLivro.kind) || null;
  if (conj.molde) conj.molde.src = token.id;
  return conj;
}

function ataqueMagicoDoMonstro({ token, x, d, magiaDoLivro, st, nivel, nome, lab, tipo, dm, ef, condicoes, molde }) {
  const raios = d.raios ? degrauDoTruque(nivel) : /^raio ardente$/i.test(x.n) ? 3 + Math.max(0, x.lv - 2) : 1;
  if (raios > 1) avisaNaMesa('✨ ' + x.n + ': são ' + raios + ' raios. Role os outros no mesmo botão com 🔓.');
  rolaD20(nome + ' · Ataque mágico · ' + lab, st.atk, {
    ataque: true,
    cbOk: true,
    ecoOk: true,
    src: token.id,
    fxMag: true,
    tipo,
    crit: 20,
    cond: condicoes && ef.quando !== 'sempre' ? condicoes : null,
    ef: molde,
    efn: x.n,
    alc: { ...alcanceMagia(magiaDoLivro), mag: 1 },
    after: dm ? { label: 'Dano · ' + lab, expr: dm, tipo, fl: 'ms' } : null
  });
}

/* o que a salvaguarda do alvo evita: condições (se falhar) e dano */
function salvaguardaDaMagiaDoMonstro({ x, st, lab, tipo, dm, d, ef, condicoes, molde }) {
  const naFalha = condicoes && (ef.quando || 'falha') === 'falha' && ATRIBUTO_DA_SIGLA[d.kind];
  return {
    mg: 1,
    cd: st.dc,
    nome: lab,
    cond: naFalha ? condicoes : null,
    ef: naFalha ? molde : null,
    dano: dm ? { expr: dm, tipo, metade: metadeNoSucesso(x.nv, x.n), mg: 1 } : null
  };
}

/* começa a mira da área; economiaDeAntes volta se a mira for cancelada */
function areaDoMonstro(conj, area, economiaDeAntes) {
  const { token, d, magiaDoLivro, magia, st, lab, dm } = conj;
  const zona = zonaMolde({ sis: regraDe(token) }, magiaDoLivro, magia, st, d.kind, dm);
  if (zona) {
    zona.src = token.id;
    if (zona.rest != null) zona.anc = token.id;
    zona.tr.forEach(k => {
      if (k.ef) k.ef.src = token.id;
    });
  }
  return comecaArea({
    ...area,
    ...salvaguardaDaMagiaDoMonstro(conj),
    canto: regraDe(token) === '2014' && MAGIAS_QUE_DOBRAM_ESQUINAS.test(magiaDoLivro.n || lab),
    tok: token.id,
    z: zona,
    sv: ATRIBUTO_DA_SIGLA[d.kind],
    inst: /instant/i.test(d.dur || ''),
    estorna: () => salvaDadosDoToken(MAPA.toks.get(token.id) || token, economiaDeAntes)
  });
}

function rolaMagiaDoMonstro({ token, x, d, nome, lab, tipo, dm, alvos }) {
  const cura = d.kind === 'CURA';
  const quem = alvos.length ? alvos : cura ? [token.id] : [];
  try {
    const rolagem = rolaExpressao(dm);
    const marcas = cura ? { cura: 1, tipo: '' } : { tipo: comMarcaNoTipo(tipo, 'ms') };
    if (quem.length) MAPA.dnPend = { alvos: quem, v: rolagem.total, ...marcas, de: x.n };
    mostraRolagem({ label: nome + ' · ' + lab + (cura ? ' · cura' : ''), total: rolagem.total, det: rolagem.det, aplica: quem.length > 0 });
  } catch (e) {}
}

function monstroMagiaVai(token, m, G, x, magiaDoLivro, area, economiaDeAntes) {
  conjuracaoReage(token);
  if (magiaDoLivro && magiaDoLivro.conc) monstroConcentra(token);
  const conj = preparaMagiaDoMonstro(token, m, G, x, magiaDoLivro);
  const { d, st, nome, lab, dm, ef, condicoes, molde, alvos } = conj;
  if (d.kind === 'ATQ') return ataqueMagicoDoMonstro(conj);
  if (area && areaDoMonstro(conj, area, economiaDeAntes)) return;
  const atributo = ATRIBUTO_DA_SIGLA[d.kind];
  const cdTexto = atributo ? NOME_DO_ATRIBUTO[atributo] + ' CD ' + st.dc : '';
  if (atributo && alvos.length) {
    pedeSalvaguarda({ ...salvaguardaDaMagiaDoMonstro(conj), src: token.id, at: atributo }).then(ok => {
      if (ok) mostraRolagem({ label: nome + ' · ' + lab, total: '🛡', det: 'Salvaguarda de ' + cdTexto + ' pedida a ' + alvos.length + ' alvo(s).' });
    });
    return;
  }
  if ((d.kind === 'CURA' || d.kind === 'AUTO') && dm && !MAGIA_EXTRA.has(x.n.toLowerCase())) return rolaMagiaDoMonstro(conj);
  if (condicoes && (alvos.length || ef.eu)) pedeCondicoes(ef.eu ? [token.id] : alvos, condicoes, x.n, molde);
  mostraRolagem({ label: nome + ' conjurou', total: '✦', det: [esc(lab), cdTexto, esc(x.ob || '')].filter(Boolean).join(' · ') });
  publicaNaMesa({ label: nome + ' conjurou ' + lab, total: '✦', det: cdTexto });
}

/* ---- áreas de efeito ---- */
const AREA_F = [
  ['circ', '◯ Esfera/círculo'],
  ['cone', '◺ Cone'],
  ['cubo', '□ Cubo'],
  ['linha', '━ Linha']
];
const CORES_DE_AREA = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
function geometriaDaArea(d) {
  d = areaPos(d);
  const celula = tamanhoDaCelula(),
    grade = gradeDoMapa(),
    a = d.a,
    b = d.b,
    dx = b.x - a.x,
    dy = b.y - a.y,
    raw = Math.hypot(dx, dy),
    L = Math.max(celula, Math.round(raw / celula) * celula),
    ux = raw ? dx / raw : 1,
    uy = raw ? dy / raw : 0,
    m = String(Math.round((L / celula) * (+grade.m || 1.5) * 10) / 10).replace('.', ',');
  if (d.f === 'circ') return { k: 'c', cx: a.x, cy: a.y, r: L, lab: 'raio ' + m + ' m', lx: a.x, ly: a.y - L };
  if (d.f === 'cone') {
    const ex = a.x + ux * L,
      ey = a.y + uy * L,
      px = (-uy * L) / 2,
      py = (ux * L) / 2;
    return {
      k: 'p',
      pts: [
        [a.x, a.y],
        [ex + px, ey + py],
        [ex - px, ey - py]
      ],
      lab: 'cone ' + m + ' m',
      lx: ex,
      ly: ey
    };
  }
  if (d.f === 'cubo') {
    const sx = dx < 0 ? -1 : 1,
      sy = dy < 0 ? -1 : 1;
    const S = Math.max(celula, Math.round(Math.max(Math.abs(dx), Math.abs(dy)) / celula) * celula),
      ms = String(Math.round((S / celula) * (+grade.m || 1.5) * 10) / 10).replace('.', ',');
    return {
      k: 'p',
      pts: [
        [a.x, a.y],
        [a.x + sx * S, a.y],
        [a.x + sx * S, a.y + sy * S],
        [a.x, a.y + sy * S]
      ],
      lab: 'cubo ' + ms + ' m',
      lx: a.x + sx * S,
      ly: a.y + sy * S
    };
  }
  const W = +d.w || celula,
    px = (-uy * W) / 2,
    py = (ux * W) / 2,
    ex = a.x + ux * L,
    ey = a.y + uy * L;
  return {
    k: 'p',
    pts: [
      [a.x + px, a.y + py],
      [ex + px, ey + py],
      [ex - px, ey - py],
      [a.x - px, a.y - py]
    ],
    lab: 'linha ' + m + ' m',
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
    z = MAPA.vw.z || 1;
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
          `fill="${cor}" fill-opacity="${o.id === '_prev' ? 0.28 : 0.22}" stroke="${cor}" stroke-width="${(sel ? 4 : 2.5) / z}"` +
          `${sel ? ` stroke-dasharray="${8 / z} ${5 / z}"` : ''}`;
        return (
          (geometria.k === 'c'
            ? `<circle cx="${geometria.cx}" cy="${geometria.cy}" r="${geometria.r}" ${st}/>`
            : `<polygon points="${geometria.pts.map(p => p.join(',')).join(' ')}" ${st}/>`) +
          `<text x="${geometria.lx}" y="${geometria.ly - 6 / z}" font-size="${13 / z}" text-anchor="middle" fill="#fff"` +
          ` stroke="#000" stroke-width="${3 / z}" paint-order="stroke" font-family="system-ui,sans-serif"` +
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
