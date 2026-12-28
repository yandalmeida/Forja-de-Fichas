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
  /* 1d12c: dado que só entra no crítico, sem dobrar (Crítico Brutal); 1d8v2: soma 2 a cada dado que sair no máximo (viciosa, no SW5e);
     9d6m3: cada dado vale pelo menos 3 (Encarnação do Terror) */
  const re = /([+-]?)(?:(\d*)d(\d+)(?:k([hl])(\d+))?(?:v(\d+))?(?:m(\d+))?(c)?|(\d+))/y;
  const termos = [];
  let p = 0;
  while (p < s.length) {
    re.lastIndex = p;
    const x = re.exec(s);
    if (!x || (p > 0 && !x[1])) throw 0;
    p = re.lastIndex;
    const sgn = x[1] === '-' ? -1 : 1;
    if (x[9] !== undefined) termos.push({ sgn, k: +x[9] });
    else {
      const n = +(x[2] || 1),
        f = +x[3];
      if (n < 1 || n > 200 || f < 1 || f > 1000) throw 0;
      termos.push({ sgn, n, f, kh: x[4], kn: +(x[5] || 0), vic: +(x[6] || 0), min: +(x[7] || 0), soCrit: !!x[8] });
    }
  }
  return termos;
}
/* um dado: min > 0 = piso (Combate com Armas Grandes de 2024: 1 e 2 viram 3);
   min < 0 = rola de novo, uma vez, o que sair até -min (o mesmo estilo em 2014: rerrola 1 e 2) */
/* 'limiar': o piso depende do dado (regra do SW5e, usada pelo Bogan) */
const LIMIAR_DO_DADO = { 4: 2, 6: 2, 8: 3, 10: 4, 12: 5, 20: 8 };
function sorteiaComPiso(faces, min) {
  if (min === 'limiar') min = LIMIAR_DO_DADO[faces] || 0;
  if (min > 0) return Math.max(Math.min(min, faces), sorteiaFace(faces));
  const valor = sorteiaFace(faces);
  return min < 0 && valor <= -min ? sorteiaFace(faces) : valor;
}
/* Magia Potencializada: rola de novo os dados mais baixos (abaixo da média), até `rerola.n` dados no total (o contador diminui) */
function rerolaOsMenores(valores, faces, rerola) {
  if (!rerola || !(rerola.n > 0)) return [];
  const trocados = [];
  const ordem = valores.map((v, i) => i).sort((i, j) => valores[i] - valores[j]);
  for (const i of ordem) {
    if (rerola.n <= 0 || valores[i] > faces / 2) break;
    valores[i] = sorteiaFace(faces);
    rerola.n--;
    trocados.push(i);
  }
  return trocados;
}
function rolaExpressao(expr, crit, min, rerola) {
  const t = leExpressao(expr);
  let total = 0,
    norm = 0;
  const det = [];
  let nat = null;
  t.forEach(termo => {
    if (termo.k !== undefined) {
      total += termo.sgn * termo.k;
      norm += termo.sgn * termo.k;
      det.push((termo.sgn < 0 ? '−' : '+') + termo.k);
      return;
    }
    if (termo.soCrit && !crit) return;
    const n = crit && !termo.soCrit ? termo.n * 2 : termo.n;
    const r = Array.from({ length: n }, () => sorteiaComPiso(termo.f, termo.min || min));
    if (!termo.soCrit) rerolaOsMenores(r, termo.f, rerola);
    let keep = r.map((v, i) => i);
    if (termo.kh) {
      keep = [...keep].sort((i, j) => (termo.kh === 'h' ? r[j] - r[i] : r[i] - r[j])).slice(0, termo.kn);
    }
    const comMaximo = i => r[i] + (termo.vic && r[i] === termo.f ? termo.vic : 0);
    const sum = keep.reduce((s, i) => s + comMaximo(i), 0);
    const doVicioso = sum - keep.reduce((s, i) => s + r[i], 0);
    total += termo.sgn * sum;
    norm += termo.soCrit ? 0 : termo.sgn * (crit && !termo.kh ? r.slice(0, termo.n).reduce((a, v, i) => a + comMaximo(i), 0) : sum);
    if (termo.f === 20 && termo.n === 1 && !crit) nat = r[0];
    det.push(
      (termo.sgn < 0 ? '−' : det.length ? '+' : '') +
        `${n}d${termo.f}[${r.map((v, i) => (keep.includes(i) ? v : `<s>${v}</s>`)).join(',')}]` +
        (doVicioso ? ` (viciosa +${doVicioso})` : '')
    );
  });
  return { total, norm, det: det.join(' '), nat };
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
function packChips(packs, sis, acao) {
  const L = livrosDaEdicao(sis),
    grupos = [
      ...(sis === '2014' ? [] : [['Oficiais de 2024', PACOTES_2024]]),
      [sis === '2014' ? 'Oficiais' : 'Oficiais de 2014 (adaptados)', PACOTES_2014],
      ['Teste (Unearthed Arcana e Plane Shift)', PACOTES_DE_TESTE],
      ['Homebrew (não oficial)', L.filter(p => seloDe(p) === 'hb')]
    ];
  return (
    `<div class="packs">` +
    `<div class="row" style="gap:8px">` +
    `<span class="mute" style="font-size:14px">Livros extras:</span>${botaoDeTodos(packs, sis, acao + 'all')}` +
    `<button class="chip" style="font-weight:800;border-style:dashed" data-a="${acao}all" data-v="of">Só os oficiais</button>` +
    `</div>` +
    grupos
      .map(([n, P], i) => {
        const q = P.filter(p => packs.includes(p)).length;
        return (
          `<details data-pko="${i}${sis}"${livrosAbertos[i + sis] ? ' open' : ''}>` +
          `<summary>${n} <span class="mute">${q ? q + ' de ' : ''}${P.length}</span></summary><div class="row" style="gap:8px">` +
          P.map(
            p =>
              `<button class="chip ${packs.includes(p) ? 'on' : ''}" data-a="${acao}" data-v="${p}"` +
              ` aria-pressed="${packs.includes(p)}">${esc(nomeDoPacote(p))}</button>`
          ).join('') +
          `</div></details>`
        );
      })
      .join('') +
    `</div>`
  );
}
function botaoDeTodos(packs, sis, a) {
  const all = livrosDaEdicao(sis).every(p => packs.includes(p));
  return (
    `<button class="chip" style="font-weight:800;border-style:dashed" data-a="${a}"` +
    ` data-v="${all ? 0 : 1}">${all ? 'Desmarcar todos' : 'Selecionar todos'}</button>`
  );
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
function ofereceDepoisDoD20(rolagem, el) {
  {
    testeParaInspiracao = rolagem.insp || null;
    if (rolagem.insp) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = botaoDaInspiracaoHTML(rolagem.insp);
      el.appendChild(elemento);
    }
    const bi = SESSAO && rolagem.nat != null && typeof rolagem.total === 'number' && inspiracaoDeBardo();
    if (bi) {
      ultimaInspiracao = { l: rolagem.label, t: rolagem.total };
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = `<button class="btn sm" data-a="biusa">✨ Somar Inspiração (${esc(bi.bi)})</button>`;
      el.appendChild(elemento);
    }
    // Inspiração em Combate (Colégio da Bravura): o dado também soma a uma rolagem de dano (40-ficha/192)
    const bd = SESSAO && rolagem.aplica && MAPA.dnPend && !MAPA.dnPend.cura && typeof inspiracaoEmCombate === 'function' && inspiracaoEmCombate();
    if (bd) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = `<button class="btn sm" data-a="bidano">✨ Somar Inspiração ao dano (${esc(bd.bi)})</button>`;
      el.appendChild(elemento);
    }
    // Lamentos do Túmulo (ladino Fantasma): depois do Ataque Furtivo, dano necrótico em outra criatura perto (40-ficha/192)
    if (SESSAO && rolagem.aplica && typeof lamentoPode === 'function' && lamentoPode()) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = '<button class="btn sm" data-a="lamento">👻 Lamentos do Túmulo (marque outra criatura)</button>';
      el.appendChild(elemento);
    }
    // Sintonia Totêmica do Lobo: depois de acertar em fúria, ação bônus para derrubar (40-ficha/192)
    if (SESSAO && rolagem.aplica && typeof sintoniaDoLoboAlvos === 'function' && sintoniaDoLoboAlvos().length) {
      const elemento = document.createElement('div');
      elemento.className = 'row';
      elemento.style.cssText = 'justify-content:center;margin-top:8px';
      elemento.innerHTML = '<button class="btn sm" data-a="loboderruba">🐺 Derrubar (ação bônus)</button>';
      el.appendChild(elemento);
    }
  }
}
/* depois do dano automático: em quem já foi e, se sobrou alguém, por quê (o golpe pode derrubar e ser não letal) */
function danoJaAplicadoHTML(pendente) {
  const nomes = ids =>
    ids
      .map(id => MAPA.toks.get(id))
      .filter(Boolean)
      .map(token => esc(infoDoToken(token).nome))
      .join(', ');
  const foram = pendente.foi || [];
  return (
    (foram.length
      ? `<div class="mute" style="text-align:center;margin-top:8px">✓ ${pendente.cura ? 'Cura aplicada' : 'Aplicado'} em ${nomes(foram)}</div>`
      : '') + (pendente.nl ? `<div class="mute" style="text-align:center;margin-top:4px">Não letal: quem cair fica desacordado.</div>` : '')
  );
}
function desenhaAvisoDaRolagem(rolagem, el, cr, tag) {
  el.innerHTML =
    `<button class="tclose" data-a="fechatoast" aria-label="Fechar resultado">✕</button>` +
    `<div class="l">${esc(rolagem.label)}</div><div class="t" id="tt">${esc(rolagem.total)}</div>${tag}<div class="d">${rolagem.det}</div>` +
    (rolagem.aplica && MAPA.dnPend && MAPA.dnPend.auto ? danoJaAplicadoHTML(MAPA.dnPend) : '') +
    (rolagem.aplica && MAPA.dnPend && !MAPA.dnPend.ok
      ? `<div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px">` +
        MAPA.dnPend.alvos
          .filter(id => !(MAPA.dnPend.foi || []).includes(id))
          .map(id => {
            const t = MAPA.toks.get(id);
            return t ? `<button class="btn sm" data-a="aplicadano" data-v="${esc(id)}">→ ${esc(infoDoToken(t).nome)}</button>` : '';
          })
          .join('') +
        (MAPA.dnPend.alvos.length > 1
          ? `<button class="btn sm${MAPA.dnPend.cura && !MAPA.alvos.size ? ' ghost' : ' pri'}" data-a="aplicadano"` +
            ` data-v="todos">Aplicar em todos</button>`
          : '') +
        `<button class="btn sm ghost" data-a="aplicadano" data-v="todos" data-k=".5"` +
        ` title="Metade do dano em todos"${MAPA.dnPend.cura ? ' hidden' : ''}>½</button>` +
        `<button class="btn sm ghost" data-a="ignres" aria-pressed="${!!MAPA.dnPend.ig}" title="Este dano ignora resistências"` +
        (MAPA.dnPend.cura || !leTipoDeDano(MAPA.dnPend.tipo).p[0][0] ? ' hidden' : '') +
        `>Ignorar resistência</button>` +
        (podeNL(MAPA.dnPend)
          ? `<button class="btn sm ghost" data-a="naoletal" aria-pressed="${!!MAPA.dnPend.nl}"` +
            ` title="Se cair a 0 PV, fica desacordado em vez de morrer">Não letal</button>`
          : '') +
        `</div>`
      : '') +
    (rolagem.after
      ? `<div class="row" style="justify-content:center;margin-top:10px">` +
        `<button class="btn sm${rolagem.after.errou ? ' ghost' : ' pri'}" data-a="dano">` +
        (rolagem.after.kind === 'heal'
          ? 'Aplicar em mim'
          : rolagem.after.kind === 'conc' || rolagem.after.kind === 'sconc'
            ? `Teste de concentração (CD ${rolagem.after.dc})`
            : rolagem.after.errou
              ? 'Rolar dano mesmo assim'
              : 'Rolar dano' + (cr ? ' (crítico)' : '')) +
        `</button>` +
        // o dano vai direto para o alvo: quem ignora resistência marca antes de rolar
        (!rolagem.after.kind && !rolagem.after.errou
          ? `<button class="btn sm ghost" data-a="ignresantes" aria-pressed="${!!COMBATE.igProx}" style="margin-left:6px"` +
            ` title="O dano deste ataque ignora resistências">${COMBATE.igProx ? '✓ ' : ''}Ignorar resistência</button>` +
            `<button class="btn sm ghost" data-a="naoletalantes" aria-pressed="${!!COMBATE.nlProx}" style="margin-left:6px"` +
            ` title="Corpo a corpo: quem cair a 0 PV fica desacordado em vez de morrer">${COMBATE.nlProx ? '✓ ' : ''}Não letal</button>`
          : '') +
        `</div>`
      : '');
}
/* o ataque na tela ainda espera o "Rolar dano"? Aviso automático que chega nessa hora não pode cobrir o botão nem apagar o dano */
function ataqueEsperandoDano() {
  return SESSAO && COMBATE.pend && danoEsperando && !danoEsperando.kind && $('#toast').classList.contains('show');
}
function mostraRolagem(rolagem) {
  const aviso = SINAIS_DE_AVISO.has(rolagem.total);
  const soInforma = (aviso || rolagem.mudo || rolagem.informa) && !rolagem.after && !rolagem.aplica && !rolagem.insp;
  // e o "Dano enviado" não cobre os dados do dano que acabou de sair
  const danoNaTela = rolagem.informa && mostrandoDanoRolado && $('#toast').classList.contains('show');
  if (soInforma && (ataqueEsperandoDano() || danoNaTela)) {
    const semMarcas = document.createElement('i');
    semMarcas.innerHTML = String(rolagem.det || '').replace(/<br>/g, ' · ');
    avisaNaMesa([rolagem.label, aviso ? '' : rolagem.total, semMarcas.textContent].filter(Boolean).join(' · '));
    if (!aviso) {
      historicoDeRolagens.unshift({ l: rolagem.label, t: rolagem.total, d: rolagem.det, c: rolagem.nat });
      desenhaHistorico();
    }
    if (typeof rolagem.total === 'number' && !rolagem.mudo) publicaNaMesa(rolagem);
    return;
  }
  if (SESSAO) {
    if (rolagem.after && !rolagem.after.kind) {
      COMBATE.pend = rolagem.after.alvos && rolagem.after.alvos.length ? { ...rolagem.after, crit: rolagem.nat === 20 || rolagem.isCrit } : null;
      setTimeout(desenhaIniciativa, 0);
    } else if (rolagem.aplica) {
      COMBATE.pend = null;
      setTimeout(desenhaIniciativa, 0);
    }
  }
  const el = $('#toast');
  const cr = rolagem.nat === 20 || rolagem.isCrit;
  el.className = 'toast show' + (aviso ? ' aviso' : cr ? ' crit' : rolagem.nat === 1 ? ' fail' : '');
  const tag =
    rolagem.nat === 20
      ? '<div class="tag" style="color:var(--gold)">20 NATURAL!</div>'
      : cr
        ? `<div class="tag" style="color:var(--gold)">CRÍTICO${rolagem.critTxt ? ' (' + esc(rolagem.critTxt) + ')' : ' (' + rolagem.nat + ' natural)'}</div>`
        : rolagem.nat === 1
          ? '<div class="tag" style="color:var(--acc)">1 natural</div>'
          : '';
  // dano com alvos já vai direto para eles, sem perguntar (aplicaDanoSozinho, mod/nucleo/900)
  if (rolagem.aplica && window.aplicaDanoSozinho) window.aplicaDanoSozinho();
  desenhaAvisoDaRolagem(rolagem, el, cr, tag);
  danoEsperando = rolagem.after ? { ...rolagem.after, crit: cr } : null;
  mostrandoDanoRolado = !!rolagem.aplica;
  ofereceDepoisDoD20(rolagem, el);
  if (typeof rolagem.total === 'number' && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const elemento = $('#tt');
    let i = 0;
    const iv = setInterval(() => {
      elemento.textContent = ++i > 8 ? rolagem.total : sorteiaFace(20);
      if (i > 8) clearInterval(iv);
    }, 35);
  }
  if (!aviso) {
    historicoDeRolagens.unshift({ l: rolagem.label, t: rolagem.total, d: rolagem.det, c: cr ? 20 : rolagem.nat });
    historicoDeRolagens.length = Math.min(historicoDeRolagens.length, 50);
    desenhaHistorico();
  }
  dados3dMostra(rolagem.det);
  if (SESSAO && typeof rolagem.total === 'number' && !rolagem.mudo) publicaNaMesa(rolagem);
  clearTimeout(relogioDoAviso);
  relogioDoAviso = setTimeout(() => el.classList.remove('show'), rolagem.after || rolagem.aplica || rolagem.fica || rolagem.insp ? 12000 : 4500);
}
let danoEsperando = null;
let mostrandoDanoRolado = false;
function desenhaHistorico() {
  $('#hist').innerHTML = historicoDeRolagens.length
    ? historicoDeRolagens
        .map(
          h =>
            `<div><span>${esc(h.l)}<small>${h.d}</small></span><b style="` +
            (h.c === 20 ? 'color:var(--gold)' : h.c === 1 ? 'color:var(--acc)' : '') +
            `">${esc(h.t)}</b></div>`
        )
        .join('')
    : '<p class="mute" style="margin:0">Nenhuma rolagem ainda.</p>';
}
$('#dice').innerHTML =
  [4, 6, 8, 10, 12, 20, 100].map(n => `<button data-a="dado" data-v="${n}" class="${n === 20 ? 'd20' : ''}">d${n}</button>`).join('') +
  `<button data-a="dado" data-v="4d6kh3" title="4d6, descarta o menor">4d6↓</button>`;
$('#exprf').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#expr').value.trim();
  if (v) rolaLivre(v, v);
});
