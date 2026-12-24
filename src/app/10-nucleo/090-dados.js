/* ================= DADOS ================= */
let modoDoD20 = 0;
const historicoDeRolagens = [];
let janelaDePvAberta = false;
document.addEventListener(
  'toggle',
  evento => {
    if (evento.target.classList && evento.target.classList.contains('mpconds')) {
      window._cdOpen = evento.target.open;
      return;
    }
    if (evento.target.classList && evento.target.classList.contains('pvmax')) {
      if (evento.target.hasAttribute('data-cg')) cargaAberta = evento.target.open;
      else janelaDePvAberta = evento.target.open;
    }
  },
  true
);
const sorteiaFace = quantos => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] % quantos) + 1;
};
function leExpressao(expr) {
  const s = String(expr).toLowerCase().replace(/\s+/g, '');
  if (!s) throw 0;
  const re = /([+-]?)(?:(\d*)d(\d+)(?:k([hl])(\d+))?(c)?|(\d+))/y; /* 1d12c: dado que só entra no crítico, sem dobrar (Crítico Brutal) */
  const t = [];
  let p = 0;
  while (p < s.length) {
    re.lastIndex = p;
    const x = re.exec(s);
    if (!x || (p > 0 && !x[1])) throw 0;
    p = re.lastIndex;
    const sgn = x[1] === '-' ? -1 : 1;
    if (x[7] !== undefined) t.push({ sgn, k: +x[7] });
    else {
      const n = +(x[2] || 1),
        f = +x[3];
      if (n < 1 || n > 200 || f < 1 || f > 1000) throw 0;
      t.push({ sgn, n, f, kh: x[4], kn: +(x[5] || 0), soCrit: !!x[6] });
    }
  }
  return t;
}
function rolaExpressao(expr, crit, min) {
  const t = leExpressao(expr);
  let total = 0,
    norm = 0;
  const det = [];
  let nat = null;
  t.forEach(x => {
    if (x.k !== undefined) {
      total += x.sgn * x.k;
      norm += x.sgn * x.k;
      det.push((x.sgn < 0 ? '−' : '+') + x.k);
      return;
    }
    if (x.soCrit && !crit) return;
    const n = crit && !x.soCrit ? x.n * 2 : x.n;
    const r = Array.from({ length: n }, () => (min ? Math.max(Math.min(min, x.f), sorteiaFace(x.f)) : sorteiaFace(x.f)));
    let keep = r.map((v, i) => i);
    if (x.kh) {
      keep = [...keep].sort((i, j) => (x.kh === 'h' ? r[j] - r[i] : r[i] - r[j])).slice(0, x.kn);
    }
    const sum = keep.reduce((s, i) => s + r[i], 0);
    total += x.sgn * sum;
    norm += x.soCrit ? 0 : x.sgn * (crit && !x.kh ? r.slice(0, x.n).reduce((a, v) => a + v, 0) : sum);
    if (x.f === 20 && x.n === 1 && !crit) nat = r[0];
    det.push((x.sgn < 0 ? '−' : det.length ? '+' : '') + `${n}d${x.f}[${r.map((v, i) => (keep.includes(i) ? v : '<s>' + v + '</s>')).join(',')}]`);
  });
  return { total, norm, det: det.join(' '), nat };
}
function desvantagemDaArmadura(c, a, furt) {
  if (c.penFD && (a === 'for' || a === 'des')) return { dis: true, disMotivo: 'sem treino na armadura' };
  if (furt) return { dis: true, disMotivo: 'armadura barulhenta' };
  return {};
}
function rolaD20(label, bonus, extra) {
  extra = extra || {};
  if (extra.ataque && COMBATE.oa && !extra.oa) extra = { ...extra, oa: true };
  if (extra.ataque && SESSAO && extra.src === undefined) {
    const t = MAPA.atkTok || ((extra.eco === undefined && tokenDaFichaAberta()) || {}).id;
    if (t) extra = { ...extra, src: t };
  }
  if (extra.ataque && !extra.cbOk && !podeAgir(() => rolaD20(label + (SESSAO && !ehMinhaVez() ? ' · ⚡ reação' : ''), bonus, extra))) return;
  if (extra.ataque && !extra.ecoOk && SESSAO) {
    const token = extra.src && MAPA.toks.get(extra.src);
    pedeAcao(
      token && extra.eco !== 'nada' ? extra.eco || 'atk' : null,
      g => {
        gastaAcao(g, token);
        rolaD20(label, bonus, { ...extra, cbOk: true, ecoOk: true });
      },
      { src: token || undefined }
    );
    return;
  }
  const src = (extra.ataque && SESSAO && extra.src && MAPA.toks.get(extra.src)) || null,
    fn = !!extra.forceNormal,
    adv = !fn && (!!extra.adv || modoDoD20 === 1),
    dis = !fn && (!!extra.dis || modoDoD20 === -1);
  const alv = extra.ataque && SESSAO && MAPA.alvos && MAPA.alvos.size ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean) : [];
  /* cada alvo pode pedir vantagem diferente: rola os dois dados uma vez e usa o certo para cada um */
  const V0 = extra.ataque && SESSAO ? vantagemNoAtaque(src, null, extra.oa, extra.alc) : { v: [], d: [], pen: 0, dd: [] },
    VA = alv.map(t => vantagemNoAtaque(src, t, extra.oa, extra.alc)),
    D0 = rolaDadosExtras([...(V0.dd || []), ...(extra.dd || [])], label),
    DK = VA.map(v => rolaDadosExtras(v.db)),
    ms = VA.map(v => (fn ? 0 : juntaVantagem(v, adv, dis)));
  const m = ms.length ? ms[0] : fn ? 0 : juntaVantagem(V0, adv, dis),
    mix = ms.some(x => x !== m),
    duo = m !== 0 || mix;
  const bonM = bonus + (+extra.pen || 0) + (V0.pen || 0);
  bonus = bonM + D0.v;
  // extra.min: o d20 não fica abaixo disso (Forma Estrelada, Dragão: 9 ou menos vale 10)
  // Presságio de um adivinho no atacante (40-ficha/192): o d20 do ataque vira o valor guardado, com ou sem vantagem
  const presagio = extra.ataque && src && typeof pressagioDoToken === 'function' ? pressagioDoToken(src) : null;
  if (presagio) tiraEfeito(src.id, [presagio.id]);
  const piso = x => (extra.min ? Math.max(extra.min, x) : x),
    a = presagio ? +presagio.pres : piso(sorteiaFace(20)),
    b = duo ? (presagio ? a : piso(sorteiaFace(20))) : null,
    nt = x => (x === 1 ? Math.max(a, b) : x === -1 ? Math.min(a, b) : a),
    nat = nt(m);
  const det =
    (m ? `2d20[${a},${b}] ${m > 0 ? 'maior' : 'menor'}` : mix ? `d20[${a}] e [${b}]` : `d20[${a}]`) +
    (bonM ? ` ${bonM < 0 ? '−' : '+'}${Math.abs(bonM)}` : '') +
    (D0.txt ? ' ' + D0.txt : '') +
    (extra.min ? ` (d20 mínimo ${extra.min})` : '') +
    (presagio ? ` (${presagio.n}: o d20 vira ${a})` : '');
  const ct = extra.crit || 20;
  let after = extra.after,
    altxt = '',
    critN = nat >= ct,
    critTxt = '';
  const exp = mix ? '' : alv.length ? textoDaVantagem(VA[0]) : [textoDaVantagem(V0), extra.vtxt || ''].filter(Boolean).join(' · ');
  if (alv.length) {
    const hits = [],
      cr = [],
      ATQ = {};
    const aT = MAPA.atkTok;
    if (src && !src.membro) MAPA.atkTok = src.id;
    const pA = planoAtaque();
    try {
      fxAtaque(alv, extra.tipo, !!extra.fxMag);
    } catch (e) {}
    MAPA.atkTok = aT;
    altxt = alv
      .map((token, k) => {
        const info = infoDoToken(token),
          ver = info.pub || podeMexerNoToken(token),
          n = nt(ms[k]),
          tot = n + bonus + DK[k].v,
          ca = info.ca == null ? info.ca : info.ca + (VA[k].cob || 0),
          desc = ca == null || isNaN(ca),
          hit = n >= ct || (n !== 1 && !desc && tot >= ca);
        if (pA && planoDe(token) !== pA) return `🎯 ${esc(nomeVisto(token))}: <b style="color:#a78bfa">🌀 em outro plano, não pode ser atingido</b>`;
        ATQ[token.id] = {
          t: tot,
          n,
          m: ms[k],
          a,
          ca: desc ? null : ca,
          s: src ? src.id : null,
          c: extra.alc
            ? extra.alc.t === 'cac' && !(src && !extra.oa && metrosEntre(src, token) > extra.alc.n + 0.01)
            : src
              ? metrosEntre(src, token) <= 3
              : null
        };
        let dup = '';
        if (n !== 1 && (hit || desc) && regraLigada('efx')) dup = imagemDesvia(token, src, tot);
        const ok = n !== 1 && (hit || desc) && !dup,
          c = ok && (n >= ct || VA[k].crit);
        if (ok) hits.push(token.id);
        if (c) cr.push(token.id);
        if (c && n < ct) critTxt = 'alvo ' + (condicoesDe(token).includes('paralisado') ? 'Paralisado' : 'Inconsciente') + ' e perto';
        const vt = [mix || k > 0 ? textoDaVantagem(VA[k]) : '', DK[k].txt].filter(Boolean).join(' · ');
        return (
          `🎯 ${esc(ver ? info.nome : nomeVisto(token))}${ver && !desc ? ' (CA ' + ca + ')' : ''}: ${mix || DK[k].v ? '<b>' + tot + '</b> ' : ''}` +
          (n === 1
            ? '<b style="color:var(--acc)">ERROU</b>'
            : dup
              ? dup
              : desc
                ? 'CA desconhecida'
                : hit
                  ? '<b style="color:#2f9e6a">ACERTOU</b>' + (c ? ' <b style="color:var(--gold)">crítico</b>' : '')
                  : '<b style="color:var(--acc)">ERROU</b>') +
          (vt ? ' <small>' + vt + '</small>' : '')
        );
      })
      .join('<br>');
    setTimeout(() => {
      if (src && economiaLigada(src) && ehAVezDoToken(src) && jogoDePes(infoDoToken(src).f)) {
        const L = alv.filter(t => metrosEntre(src, t) <= temArmaDeAlcance(src) + 0.01).map(t => t.id);
        if (L.length) gravaEconomia(src, { fe: [...new Set([...(economiaDe(src).fe || []), ...L])] });
      }
      efeitosDeQuemAtacou(src, alv, false);
      if (extra.oa && src && hits.length && temTalento(infoDoToken(src).f, ['sentinela', 'sentinela14']))
        pedeCondicoes(hits, [], 'Sentinela', { src: src.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo', ja: 1 });
    }, 0);
    /* o que vem com o acerto espera a janela de reação */
    const depois = fora => {
      const H = hits.filter(id => !fora.includes(id));
      H.forEach(id => {
        const t = MAPA.toks.get(id);
        if (t) efeitoRevida(t, src, ATQ[id].c);
      });
      if ((extra.cond || extra.ef) && H.length) pedeCondicoes(H, extra.cond || [], extra.efn || label, extra.ef);
      if (src)
        alv.forEach(t => {
          if (!H.includes(t.id) && ATQ[t.id] && ATQ[t.id].c && ATQ[t.id].ca != null && (t.membro === usuarioLogado.id || (t.membro && MAPA.rt)))
            mandaReacao({ k: 'er', id: 'er', e: t.id, a: src.id }, donoDaReacao(t));
        });
      if (src && extra.rede && typeof redeAplica === 'function') redeAplica(extra.rede, src, alv, H);
      if (src && extra.mst)
        try {
          aplicaMaestria(extra.mst, src, alv, H);
        } catch (e) {}
      if (src)
        reacoesAoAtaque(
          src,
          alv.map(t => t.id),
          H
        );
    };
    let acL = [];
    try {
      if (hits.length && src && regraLigada('rea'))
        acL = quemReageACa(src, hits, ATQ, {
          s: src.id,
          tipo: extra.tipo || (after && after.tipo) || '',
          de: label
            .replace(/^.*?Ataque( mágico)? ?· ?/, '')
            .replace(/ · .*/, '')
            .slice(0, 60)
        });
    } catch (e) {}
    const acId = acL.length ? 'ac' + uid() : '';
    if (acId) setTimeout(() => esperaReacaoDeCa(acId, acL, label, depois), 0);
    else setTimeout(() => depois([]), 0);
    critN = cr.length > 0 && cr.length === hits.length;
    if (nat >= ct && !hits.length) critN = true;
    if (!critN) critTxt = '';
    if (after)
      after = {
        ...after,
        ...(acId ? { espera: acId } : {}),
        errou: !hits.length,
        alvos: hits,
        atq: ATQ,
        misto: cr.length && cr.length < hits.length ? cr : null,
        tipo: extra.tipo || after.tipo || '',
        de: label.replace(/^Ataque( mágico)? · /, '')
      };
    if (after && extra.sitW && fichas[extra.sitF]) after.minArma = minimoDaArma(fichas[extra.sitF], extra.sitW); // 40-ficha/065
    // Golpe Místico (Cavaleiro Arcano): quem foi acertado com arma tem desvantagem na próxima salvaguarda contra magia dele (40-ficha/192)
    if (extra.sitW && src && hits.length && fichas[extra.sitF] && typeof golpeMisticoMarca === 'function') golpeMisticoMarca(fichas[extra.sitF], src, hits);
    if (after && extra.sitW && src && fichas[extra.sitF]) {
      const ficha = fichas[extra.sitF];
      if (hits.length) {
        const O = situacaoOpcoes(ficha, extra.sitW, src, hits, id => ms[alv.findIndex(t => t.id === id)] || 0);
        if (O.length) {
          after.sit = O;
          after.sitSrc = src.id;
        }
      } else if (alv.length === 1 && nat !== 1) {
        const ca_ = ATQ[alv[0].id] && ATQ[alv[0].id].ca,
          tt_ = ATQ[alv[0].id] && ATQ[alv[0].id].t;
        if (ca_ != null && ca_ > tt_)
          setTimeout(
            () =>
              situacaoErro(ficha, extra.sitW, src, alv[0], ca_ - tt_, (v, tx) => {
                const T2 = tt_ + v,
                  ok = T2 >= ca_,
                  af = ok ? { ...after, errou: false, alvos: [alv[0].id] } : undefined;
                if (af) {
                  const O = situacaoOpcoes(ficha, extra.sitW, src, af.alvos, () => ms[0] || 0);
                  if (O.length) {
                    af.sit = O;
                    af.sitSrc = src.id;
                  }
                }
                mostraRolagem({
                  label: label + ' + ' + tx,
                  total: T2,
                  det:
                    (ok
                      ? '🎯 ' + esc(nomeVisto(alv[0])) + ': <b style="color:#2f9e6a">ACERTOU</b>'
                      : '🎯 ' + esc(nomeVisto(alv[0])) + ': <b style="color:var(--acc)">ERROU</b>') +
                    ' (' +
                    tt_ +
                    ' + ' +
                    v +
                    ')',
                  after: af
                });
              }),
            500
          );
      }
    }
  } else if (src) setTimeout(() => efeitosDeQuemAtacou(src, [], false), 0);
  mostraRolagem({
    label: label + (mix ? '' : m === 1 ? ' · vantagem' : m === -1 ? ' · desvantagem' : '') + (extra.disMotivo && m === -1 ? ' (' + extra.disMotivo + ')' : ''),
    total: nat + bonus,
    det: det + (exp ? '<br>' + exp : '') + (altxt ? '<br>' + altxt : ''),
    nat,
    isCrit: critN,
    critTxt: nat >= ct ? '' : critTxt,
    after
  });
}
function rolaLivre(label, expr, crit) {
  try {
    const r = rolaExpressao(expr, crit);
    mostraRolagem({ label: label + (crit ? ' · crítico!' : ''), total: r.total, det: r.det, nat: r.nat, critDmg: crit });
  } catch (e) {
    mostraRolagem({ label: 'Expressão inválida', total: '?', det: 'Use algo como 2d6+3, d20-1 ou 4d6kh3' });
  }
}
let relogioDoAviso;
const livrosDaEdicao = sis => (sis === '2014' ? NOMES_DE_PACOTES_OPCIONAIS.filter(p => p !== 'yan' && !PACOTES_2024.includes(p)) : NOMES_DE_PACOTES_OPCIONAIS);
const livrosAbertos = {};
document.addEventListener(
  'toggle',
  e => {
    const t = e.target;
    if (t && t.dataset && t.dataset.pko) livrosAbertos[t.dataset.pko] = t.open;
  },
  true
);
const packTodos = (v, sis) => (v === '1' ? [...livrosDaEdicao(sis)] : v === 'of' ? livrosDaEdicao(sis).filter(p => seloDe(p) === 'of') : []);
function packChips(packs, sis, a) {
  const L = livrosDaEdicao(sis),
    G = [
      ...(sis === '2014' ? [] : [['Oficiais de 2024', PACOTES_2024]]),
      [sis === '2014' ? 'Oficiais' : 'Oficiais de 2014 (adaptados)', PACOTES_2014],
      ['Teste (Unearthed Arcana e Plane Shift)', PACOTES_DE_TESTE],
      ['Homebrew (não oficial)', L.filter(p => seloDe(p) === 'hb')]
    ];
  return (
    `<div class="packs"><div class="row" style="gap:8px"><span class="mute" style="font-size:14px">Livros extras:</span>${botaoDeTodos(packs, sis, a + 'all')}<button` +
    ` class="chip" style="font-weight:800;border-style:dashed" data-a="${a}all" data-v="of">Só os oficiais</button>` +
    `</div>${G.map(([n, P], i) => {
      const q = P.filter(p => packs.includes(p)).length;
      return (
        `<details data-pko="${i}${sis}"${livrosAbertos[i + sis] ? ' open' : ''}><summary>${n} <span class="mute">${q ? q + ' de ' : ''}${P.length}</span>` +
        `</summary><div class="row" style="gap:8px">${P.map(p => `<button class="chip ${packs.includes(p) ? 'on' : ''}" data-a="${a}" data-v="${p}" aria-pressed="${packs.includes(p)}">${esc(nomeDoPacote(p))}</button>`).join('')}</div>` +
        `</details>`
      );
    }).join('')}</div>`
  );
}
function botaoDeTodos(packs, sis, a) {
  const all = livrosDaEdicao(sis).every(p => packs.includes(p));
  return `<button class="chip" style="font-weight:800;border-style:dashed" data-a="${a}" data-v="${all ? 0 : 1}">${all ? 'Desmarcar todos' : 'Selecionar todos'}</button>`;
}
/* Inspiração de Bardo: o bardo dá o dado a um aliado (efeito com bi no token); o aliado soma depois de uma rolagem de d20 */
let ultimaInspiracao = null;
function inspiracaoDeBardo() {
  const t = typeof tokenDaFichaAberta === 'function' && tokenDaFichaAberta();
  return (t && efeitosDoToken(t).find(e => e.bi)) || null;
}
/* avisos do site (salvou, copiou, falta escolher...) usam estes sinais no lugar de um número: saem num cartão pequeno e não entram
   no Histórico, que é só de rolagens */
const SINAIS_DE_AVISO = new Set(['✓', '—', '✗', '✕', '!', '❗', '🔗']);
function mostraRolagem(r) {
  const aviso = SINAIS_DE_AVISO.has(r.total);
  if (SESSAO) {
    if (r.after && !r.after.kind) {
      COMBATE.pend = r.after.alvos && r.after.alvos.length ? { ...r.after, crit: r.nat === 20 || r.isCrit } : null;
      setTimeout(desenhaIniciativa, 0);
    } else if (r.aplica) {
      COMBATE.pend = null;
      setTimeout(desenhaIniciativa, 0);
    }
  }
  const el = $('#toast');
  const cr = r.nat === 20 || r.isCrit;
  el.className = 'toast show' + (aviso ? ' aviso' : cr ? ' crit' : r.nat === 1 ? ' fail' : '');
  const tag =
    r.nat === 20
      ? '<div class="tag" style="color:var(--gold)">20 NATURAL!</div>'
      : cr
        ? `<div class="tag" style="color:var(--gold)">CRÍTICO${r.critTxt ? ' (' + esc(r.critTxt) + ')' : ' (' + r.nat + ' natural)'}</div>`
        : r.nat === 1
          ? '<div class="tag" style="color:var(--acc)">1 natural</div>'
          : '';
  el.innerHTML =
    `<button class="tclose" data-a="fechatoast" aria-label="Fechar resultado">✕</button><div class="l">${esc(r.label)}</div>` +
    `<div class="t" id="tt">${esc(r.total)}</div>${tag}<div class="d">${r.det}</div>${
      r.aplica && MAPA.dnPend
        ? `<div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px">${MAPA.dnPend.alvos
            .map(id => {
              const t = MAPA.toks.get(id);
              return t ? `<button class="btn sm" data-a="aplicadano" data-v="${esc(id)}">→ ${esc(infoDoToken(t).nome)}</button>` : '';
            })
            .join(
              ''
            )}${MAPA.dnPend.alvos.length > 1 ? '<button class="btn sm' + (MAPA.dnPend.cura && !MAPA.alvos.size ? ' ghost' : ' pri') + '" data-a="aplicadano" data-v="todos">Aplicar em todos</button>' : ''}<button` +
          ` class="btn sm ghost" data-a="aplicadano" data-v="todos" data-k=".5" title="Metade do dano em todos"${MAPA.dnPend.cura ? ' hidden' : ''}>½</button>` +
          (`<button class="btn sm ghost" data-a="ignres" aria-pressed="${!!MAPA.dnPend.ig}" title="Este dano ignora resistências"${MAPA.dnPend.cura || !leTipoDeDano(MAPA.dnPend.tipo).p[0][0] ? ' hidden' : ''}>Ignorar` +
            ` resistência</button>${podeNL(MAPA.dnPend) ? `<button class="btn sm ghost" data-a="naoletal" aria-pressed="${!!MAPA.dnPend.nl}" title="Se cair a 0 PV, fica desacordado em vez de morrer">Não letal</button>` : ''}</div>`)
        : ''
    }${r.after ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm${r.after.errou ? ' ghost' : ' pri'}" data-a="dano">${r.after.kind === 'heal' ? 'Aplicar em mim' : r.after.kind === 'conc' || r.after.kind === 'sconc' ? `Teste de concentração (CD ${r.after.dc})` : r.after.errou ? 'Rolar dano mesmo assim' : 'Rolar dano' + (cr ? ' (crítico)' : '')}</button>` + `</div>` : ''}`;
  danoEsperando = r.after ? { ...r.after, crit: cr } : null;
  {
    const bi = SESSAO && r.nat != null && typeof r.total === 'number' && inspiracaoDeBardo();
    if (bi) {
      ultimaInspiracao = { l: r.label, t: r.total };
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = `<button class="btn sm" data-a="biusa">✨ Somar Inspiração (${esc(bi.bi)})</button>`;
      el.appendChild(elemento);
    }
    // Inspiração em Combate (Colégio da Bravura): o dado também soma a uma rolagem de dano (40-ficha/192)
    const bd = SESSAO && r.aplica && MAPA.dnPend && !MAPA.dnPend.cura && typeof inspiracaoEmCombate === 'function' && inspiracaoEmCombate();
    if (bd) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = `<button class="btn sm" data-a="bidano">✨ Somar Inspiração ao dano (${esc(bd.bi)})</button>`;
      el.appendChild(elemento);
    }
    // Lamentos do Túmulo (ladino Fantasma): depois do Ataque Furtivo, dano necrótico em outra criatura perto (40-ficha/192)
    if (SESSAO && r.aplica && typeof lamentoPode === 'function' && lamentoPode()) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = '<button class="btn sm" data-a="lamento">👻 Lamentos do Túmulo (marque outra criatura)</button>';
      el.appendChild(elemento);
    }
    // Sintonia Totêmica do Lobo: depois de acertar em fúria, ação bônus para derrubar (40-ficha/192)
    if (SESSAO && r.aplica && typeof sintoniaDoLoboAlvos === 'function' && sintoniaDoLoboAlvos().length) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = '<button class="btn sm" data-a="loboderruba">🐺 Derrubar (ação bônus)</button>';
      el.appendChild(elemento);
    }
  }
  if (typeof r.total === 'number' && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const elemento = $('#tt');
    let i = 0;
    const iv = setInterval(() => {
      elemento.textContent = ++i > 8 ? r.total : sorteiaFace(20);
      if (i > 8) clearInterval(iv);
    }, 35);
  }
  if (!aviso) {
    historicoDeRolagens.unshift({ l: r.label, t: r.total, d: r.det, c: cr ? 20 : r.nat });
    historicoDeRolagens.length = Math.min(historicoDeRolagens.length, 50);
    desenhaHistorico();
  }
  dados3dMostra(r.det);
  if (SESSAO && typeof r.total === 'number' && !r.mudo) publicaNaMesa(r);
  clearTimeout(relogioDoAviso);
  relogioDoAviso = setTimeout(() => el.classList.remove('show'), r.after || r.aplica || r.fica ? 12000 : 4500);
}
let danoEsperando = null;
function desenhaHistorico() {
  $('#hist').innerHTML = historicoDeRolagens.length
    ? historicoDeRolagens
        .map(
          h =>
            `<div><span>${esc(h.l)}<small>${h.d}</small></span><b style="${h.c === 20 ? 'color:var(--gold)' : h.c === 1 ? 'color:var(--acc)' : ''}">${esc(h.t)}</b></div>`
        )
        .join('')
    : '<p class="mute" style="margin:0">Nenhuma rolagem ainda.</p>';
}
$('#dice').innerHTML =
  [4, 6, 8, 10, 12, 20, 100].map(n => `<button data-a="dado" data-v="${n}" class="${n === 20 ? 'd20' : ''}">d${n}</button>`).join('') +
  '<button data-a="dado" data-v="4d6kh3" title="4d6, descarta o menor">4d6↓</button>';
$('#exprf').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#expr').value.trim();
  if (v) rolaLivre(v, v);
});
