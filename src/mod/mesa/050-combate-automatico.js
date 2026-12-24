const textoEmMetros = n => String(Math.round(n * 10) / 10).replace('.', ',') + ' m';
const motivoDeNaoAgir = t => incapacitadoPor(t) || (surpresaDe(t) ? 'surpreso' : '');
const RECURSOS_DO_ATAQUE_BONUS = { 'Sacerdote da Guerra': ['sacerdote'] };
const temAcaoSobrando = e => (+e.ac || 0) < 1 + (+e.acx || 0);
function gastaReacao() {
  const t = meuTokenNaCena();
  return t && idDoTurnoAtual(t) ? !!economiaDe(t).re : COMBATE.reac;
}
/* limites: ligado, ninguém passa da conta; o mestre pode liberar caso a caso */
const NUMERO_POR_EXTENSO = { um: 1, uma: 1, dois: 2, duas: 2, três: 3, tres: 3, quatro: 4, cinco: 5, seis: 6 };
function contaAtaque(n, t, lv) {
  n = String(n || '');
  t = String(t || '');
  let q = 0,
    m;
  if ((m = t.match(/^\s*(?:você\s+)?ataca (duas|três|tres|quatro|cinco|seis) vezes/i))) q = NUMERO_POR_EXTENSO[m[1].toLowerCase()];
  else if ((m = t.match(/(dois|três|tres|quatro|cinco|seis) ataques (?:por|com a|na) ação/i))) q = NUMERO_POR_EXTENSO[m[1].toLowerCase()];
  else if (/^ataque extra\b/i.test(n) && !/ação bônus|reação/i.test(t)) q = 2;
  if (q && (m = t.match(/\((três|quatro|cinco|seis) no (\d+)º\)/i)) && lv >= +m[2]) q = Math.max(q, NUMERO_POR_EXTENSO[m[1].toLowerCase()]);
  return q;
}
const ataquesEmCache = {};
function ataquesPorAcao(f) {
  const k = f.id + '|' + (f.updatedAt || 0) + '|' + (f.nAtk || '') + '|' + (f.armas || []).length + '|' + (f.conc || ''); // a concentração muda os ataques bônus (Aljava Veloz)
  if (ataquesEmCache[f.id] && ataquesEmCache[f.id].k === k) return ataquesEmCache[f.id].v;
  const v14 = f.sis === '2014',
    lvT = nivelDaFicha(f),
    L = [],
    bo = [];
  let n = 1,
    de = '',
    mais = 0;
  (f.classes || []).forEach(x => {
    const l = Math.min(30, +x.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(f, x, i).forEach(z => L.push([z.n, z.t, l]));
      } catch (e) {
        break;
      }
    }
  });
  (f.feats || []).forEach(z => {
    if (caracteristicaVale(f, z)) L.push([z.n, z.t, nivelParaCaracteristica(f, z)]);
  });
  (f.inv || []).forEach(z => {
    const I = (window.INV || {})[String(z).split('#')[0]];
    if (I) L.push([I.n, I.r, lvT]);
  });
  (f.tl || []).forEach(z => {
    const T = TALENTOS_E_ITENS.T[z.k];
    if (T) L.push([T.n, T.r, lvT]);
  });
  L.forEach(([a, t, l]) => {
    const q = contaAtaque(a, t, l);
    if (q > n) {
      n = q;
      de = a;
    }
    if (/um ataque a mais[^.]*ação (de Ataque|Atacar)/i.test(t || '')) mais = 1;
    if (
      /ataque[^.;]{0,60}(como|com (a|sua)?) ?ação bônus|ação bônus:?,? (faz )?(um )?ataque\b/i.test(t || '') &&
      !/fera|familiar|dragão (faz|ataca|para)|provocar ataques/i.test(t || '') &&
      !bo.some(b => b.n === a) &&
      !/^Artes Marciais$/i.test(a)
    )
      bo.push({ n: a, q: 1, ...(RECURSOS_DO_ATAQUE_BONUS[a] ? { res: RECURSOS_DO_ATAQUE_BONUS[a] } : {}) });
  });
  n += mais;
  const b = w => armaBase(w) || '',
    leve = w => (w.props || []).includes('leve') || ARMAS_LEVES.includes(b(w)),
    Lv = (f.armas || []).filter(w => leve(w) && (!v14 || w.flag !== 'r')),
    qt = Lv.reduce((a, w) => a + Math.max(1, +w.q || 1), 0);
  if (qt > 1) {
    let ta = false;
    try {
      ta = !v14 && Lv.some(w => /talho/i.test(JSON.stringify(maestriaDaArma(f, w.nome, w) || '')));
    } catch (e) {}
    if (ta) {
      n++;
      de = [de, 'Talho'].filter(Boolean).join(' + ');
    } else bo.unshift({ n: 'Segunda arma leve', q: 1 });
  }
  // Aljava Veloz: enquanto concentra nela, a ação bônus faz dois ataques com arco ou besta
  if (/^aljava veloz$/i.test(f.conc || '') && (f.armas || []).some(w => /arco|besta/i.test(armaBase(w) || w.nome || '')))
    bo.unshift({ n: 'Aljava Veloz', q: 2 });
  const mg = (f.classes || []).find(x => x.c === 'monge');
  if (mg) {
    bo.unshift({ n: 'Artes Marciais', q: 1 });
    if (+mg.n >= 2) bo.unshift({ n: 'Rajada de Golpes', q: !v14 && +mg.n >= 10 ? 3 : 2, res: ['foco', 'ki'] });
  }
  if (+f.nAtk > 0) {
    n = Math.min(20, +f.nAtk);
    de = 'ajustado na ficha';
  }
  const v = { n, de, bo: bo.slice(0, 5) };
  ataquesEmCache[f.id] = { k, v };
  return v;
}
const quantosAtaques = f => ataquesPorAcao(f).n;
/* monstros: soma o que está em Ataques Múltiplos */
function ataquesDoMonstro(m) {
  const multi = a => /ataques? m[uú]ltiplos|multiataque/i.test(a.n || '');
  const x = ((m && m.ac) || []).find(multi) || ((m && m.tr) || []).find(multi); // invocações e companheiro guardam nos traços
  if (!x) return { n: 1, usa: false };
  const t = String(x.t || '')
    .split('.')[0]
    .split(/,? ou (?=faz|dois|duas|três|quatro)/i)[0];
  let n = 0;
  (t.match(/\b(um|uma|dois|duas|três|quatro|cinco|seis)(?= (?:ataques?|de|com) ?)/gi) || []).forEach(q => (n += NUMERO_POR_EXTENSO[q.toLowerCase()] || 0));
  return { n: n || 99, usa: /\busa\b|pode usar/i.test(x.t || '') };
}
const temRecarga = (f, w) =>
  !!w &&
  ((w.props || []).length ? w.props.includes('recarga') : propriedadesDaArma(armaBase(w) || '').includes('recarga')) &&
  !/ignora (a )?recarga|sem recarga/i.test(w.obs || '') &&
  !(temTalento(f, ['besteiro', 'besta14']) && /besta/i.test(armaBase(w) || w.nome)) &&
  !(temTalento(f, ['t_atirador', 't_atirador_14']) && /pistola|mosquete|rifle|arma de fogo/i.test((armaBase(w) || '') + ' ' + w.nome));
function marcaRecarga(g, f, w) {
  const t = tokenDaFichaAberta();
  if (!g || !t || !idDoTurnoAtual(t) || (g.tp !== 'atk' && g.tp !== 'atkc')) return;
  const a = g.tp === 'atkc' ? economiaDe(t).rcs || [] : [],
    n = temRecarga(f, w) ? [...a, w.nome] : a;
  if (n.length || (economiaDe(t).rcs || []).length) gravaEconomia(t, { rcs: n });
}
/* pede uma ação. cb(g) roda quando puder seguir; g diz o que gastar (null = nada) */
const limiteDeMovimento = t => deslocamentoDe(t).v * (1 + (+economiaDe(t).dx || 0));
/* quanto custa cada quadrado: rastejar e arrastar alguém somam 1 cada */
const tamanhoPos = t => {
    const x = +t.tam || 1;
    return x < 1 ? 0 : x < 2 ? 1 : x < 3 ? 2 : x < 4 ? 3 : 4;
  },
  arrastaAlguem = t => quemEstaPresoPor(t).some(x => tamanhoPos(t) - tamanhoPos(x) < 2);
const custoDoPasso = t => 1 + (condicoesDe(t).includes('caido') ? 1 : 0) + (arrastaAlguem(t) ? 1 : 0);
/* trechos do caminho: P = pontos já marcados, do começo até a última curva */
const movimentoSegundos = (t, x0, y0, P) => {
  const L =
      P && P.length
        ? [...P, [t.x, t.y]]
        : [
            [x0, y0],
            [t.x, t.y]
          ],
    S = L.slice(1)
      .map((b, i) => [...L[i], ...b])
      .filter(s => Math.hypot(s[2] - s[0], s[3] - s[1]) > 1);
  return S.length ? S : [[x0, y0, t.x, t.y]];
};
const cruzaMuro = (x0, y0, x1, y1, a) =>
  muros(a).some(o => !(o.dados.porta && o.dados.aberta) && o.dados.pts.some((p, i) => i && segmentosCruzam([x0, y0], [x1, y1], o.dados.pts[i - 1], p)));
const muroSegura = t => !!SESSAO && !SESSAO.souMestre && regraLigada('par') && planoBase(t) === 'material' && muros(andarDe(t)).length > 0;
/* volta até o último quadrado antes da parede */
function paredeCorta(t, sx, sy, x, y) {
  if (!cruzaMuro(sx, sy, x, y)) return [x, y];
  const n = Math.ceil(Math.hypot(x - sx, y - sy) / (tamanhoDaCelula() / 4));
  for (let k = n - 1; k > 0; k--) {
    const q = { x: sx + ((x - sx) * k) / n, y: sy + ((y - sy) * k) / n, tam: t.tam };
    encaixaNaGrade(q);
    if (!cruzaMuro(sx, sy, q.x, q.y)) return [q.x, q.y];
  }
  return [sx, sy];
}
/* curva: parar um instante com o token (ou tecla Q) prende o trecho; voltar ao começo limpa */
function arrastaPonto() {
  const D = MAPA.drag,
    t = D && MAPA.toks.get(D.id);
  if (!t || !D.moved) return;
  const q = { x: t.x, y: t.y, tam: t.tam };
  encaixaNaGrade(q);
  const S = D.P[D.P.length - 1];
  if (Math.hypot(q.x - S[0], q.y - S[1]) < tamanhoDaCelula() * 0.5) return;
  if (muroSegura(t) && cruzaMuro(S[0], S[1], q.x, q.y)) return;
  D.gasto = (D.gasto || 0) + movimentoDistancia(t, S[0], S[1], q.x, q.y);
  D.P.push([q.x, q.y]);
  D.sx = q.x;
  D.sy = q.y;
  if (D.r !== undefined && isFinite(D.r)) {
    D.r = alcanceDoMovimento(t, D.gasto);
    caixaDeMovimento({ r: D.r, x0: D.sx, y0: D.sy }, t);
  }
  if (navigator.vibrate)
    try {
      navigator.vibrate(20);
    } catch (e) {}
  desenhaMapaRegua();
}
function arrastaLimpa() {
  const D = MAPA.drag,
    t = D && MAPA.toks.get(D.id);
  if (!t) return;
  D.P = [[D.x0, D.y0]];
  D.sx = D.x0;
  D.sy = D.y0;
  D.gasto = 0;
  if (D.r !== undefined && isFinite(D.r)) {
    D.r = alcanceDoMovimento(t);
    caixaDeMovimento({ r: D.r, x0: D.sx, y0: D.sy }, t);
  }
  desenhaMapaRegua();
}
/* quem está agarrado vai junto */
function levaPreso(t, dx, dy) {
  if (Math.hypot(dx, dy) < 1) return;
  quemEstaPresoPor(t).forEach(x => {
    if (podeMexerNoToken(x)) segue(x, dx, dy);
    else pedeCondicoes([x.id], [], 'Arrastado por ' + infoDoToken(t).nome, { src: t.id, seg: [Math.round(dx), Math.round(dy)] });
  });
}
function segue(t, dx, dy) {
  const x0 = t.x,
    y0 = t.y;
  t.x = Math.max(0, Math.min(larguraDoMapa(), t.x + dx));
  t.y = Math.max(0, Math.min(alturaDoMapa(), t.y + dy));
  gravaMovimento(t);
  zonaAndou(t, x0, y0);
}
/* ---- montar e desmontar ---- */
function podeMontar(r, m) {
  if (!r || !m || r === m || montariaDe(m) || montariaDe(r) || cavaleiroDe(r) || andarDe(r) !== andarDe(m)) return false;
  const c = cavaleiroDe(m);
  if (c && c !== r) return false;
  const tm = +m.tam || 1,
    tr = +r.tam || 1,
    veic = !!(m.dados && m.dados.veic);
  /* no Cyberpunk a "montaria" é um veículo, de qualquer tamanho */ if (SESSAO && mesaEhCyberpunk(SESSAO) && !veic) return false;
  if (!veic && (tm < 2 || tm <= tr)) return false;
  const pv = infoDoToken(m).pv;
  if (pv && pv[1] > 0 && pv[0] <= 0) return false;
  const F_ = r.membro ? fichaDoMembro(r.membro) : {};
  if (!(SESSAO.souMestre || podeMexerNoToken(m) || (F_.f && m.dados && m.dados.corcelDe === F_.f.id))) return false;
  return Math.max(Math.abs(r.x - m.x), Math.abs(r.y - m.y)) / tamanhoDaCelula() - (tm + tr) / 2 <= 0.3;
}
/* custo de montar/desmontar no turno: metade do deslocamento; -1 = não sobra */
function montariaCusto(r) {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return 0;
  if (!economiaLigada(r) || !ehAVezDoToken(r) || (SESSAO.souMestre && r.membro && r.membro !== usuarioLogado.id)) return 0;
  const h = deslocamentoDe(r).v / 2,
    ja = +economiaDe(r).mv || 0;
  return limiteDeMovimento(r) - ja + 0.05 < h ? -1 : h;
}
function montariaLivre(r, m) {
  const c = tamanhoDaCelula(),
    tr = +r.tam || 1,
    D = ((tr + (+m.tam || 1)) / 2) * c,
    L = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1]
    ].map(([a, b]) => {
      const q = { x: m.x + a * D, y: m.y + b * D, tam: tr };
      encaixaNaGrade(q);
      q.x = Math.max(0, Math.min(larguraDoMapa(), q.x));
      q.y = Math.max(0, Math.min(alturaDoMapa(), q.y));
      return q;
    });
  const ocup = q =>
    [...MAPA.toks.values()].some(
      o =>
        o !== r &&
        o !== m &&
        andarDe(o) === andarDe(r) &&
        Math.abs(o.x - q.x) < (((+o.tam || 1) + tr) / 2) * c - 1 &&
        Math.abs(o.y - q.y) < (((+o.tam || 1) + tr) / 2) * c - 1
    );
  return L.find(q => !ocup(q) && !cruzaMuro(m.x, m.y, q.x, q.y, andarDe(r))) || L.find(q => !ocup(q)) || L[0];
}
async function montar(r, m) {
  if (!r || !m || !podeMexerNoToken(r)) return;
  if (!podeMontar(r, m)) {
    avisaNaMesa('♞ ' + nomeVisto(m) + ' precisa estar ao lado, livre e ser maior que o cavaleiro.');
    return;
  }
  const h = montariaCusto(r);
  if (h < 0) {
    avisaNaMesa('♞ Montar custa metade do deslocamento (' + textoEmMetros(deslocamentoDe(r).v / 2) + ') e não sobra o bastante neste turno.');
    return;
  }
  if (h) gravaEconomia(r, { mv: (+economiaDe(r).mv || 0) + h });
  r.x = m.x;
  r.y = m.y;
  const p = salvaDadosDoToken(r, { mont: m.id });
  gravaMovimento(r);
  numeroFlutuante(r.id, '♞ Montou', '#f5d7a8');
  await p;
}
async function desmontar(r, o = {}) {
  if (!r || !podeMexerNoToken(r)) return;
  const m = montariaDe(r);
  if (!o.cai) {
    const h = montariaCusto(r);
    if (h < 0) {
      avisaNaMesa('♞ Desmontar custa metade do deslocamento (' + textoEmMetros(deslocamentoDe(r).v / 2) + ') e não sobra o bastante neste turno.');
      return;
    }
    if (h) gravaEconomia(r, { mv: (+economiaDe(r).mv || 0) + h });
  }
  const q = m ? montariaLivre(r, m) : { x: r.x, y: r.y },
    p = { mont: undefined },
    cd = [...((r.dados || {}).cond || [])];
  if (o.cai && !cd.includes('caido')) {
    cd.push('caido');
    p.cond = cd;
  }
  r.x = q.x;
  r.y = q.y;
  const pr = salvaDadosDoToken(r, p);
  gravaMovimento(r);
  if (!o.cai) numeroFlutuante(r.id, '♞ Desmontou', '#f5d7a8');
  await pr;
}
async function montariaCai(r, m) {
  const nm = infoDoToken(r).nome,
    mn = infoDoToken(m).nome;
  await desmontar(r, { cai: 1 });
  mostraRolagem({
    label: 'Montaria caiu',
    total: '♞',
    det:
      `${esc(mn)} caiu a 0 PV e ${esc(nm)} foi ao chão (Caído). Com a reação, dá para cair de pé.<br><button class="btn sm pri" data-a="montpe"` +
      ` data-v="${esc(r.id)}" style="margin-top:8px">Cair de pé (reação)</button>`,
    fica: true
  });
}
/* montaria que some do mapa ou cai a 0 PV derruba o cavaleiro (só quem responde por ele grava) */
function montariaVigia() {
  if (!SESSAO || MAPA.v2 === false) return;
  MAPA.montQ = MAPA.montQ || new Set();
  MAPA.toks.forEach(r => {
    const id = r.dados && r.dados.mont;
    if (!id || MAPA.montQ.has(r.id) || !montariaResponde(r)) return;
    const m = MAPA.toks.get(id),
      fim = () => MAPA.montQ.delete(r.id);
    if (!m) {
      MAPA.montQ.add(r.id);
      salvaDadosDoToken(r, { mont: undefined }).finally(fim);
      avisaNaMesa('♞ ' + infoDoToken(r).nome + ' desmontou: a montaria saiu do mapa.');
      return;
    }
    const pv = infoDoToken(m).pv;
    if (pv && pv[1] > 0 && pv[0] <= 0) {
      MAPA.montQ.add(r.id);
      montariaCai(r, m).finally(fim);
    }
  });
}
function montariaPainel(t, pode) {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return cpVeiculoPainel(t, pode);
  return corcelHTML(t, pode) + montariaPainel0(t, pode);
}
function montariaPainel0(t, pode) {
  if (MAPA.v2 === false) return '';
  const m = montariaDe(t),
    cv = cavaleiroDe(t);
  if (m)
    return (
      `<div class="mpmont">♞ Montado em <b>${esc(nomeVisto(m))}</b>` +
      (pode ? `<button class="btn sm" data-a="desmontar" data-v="${esc(t.id)}">Desmontar</button>` : '') +
      `<button` +
      ` class="btn sm ghost" data-a="montsel" data-v="${esc(m.id)}">Selecionar montaria</button>` +
      `</div>`
    );
  if (cv)
    return (
      `<div class="mpmont">♞ Levando <b>${esc(nomeVisto(cv))}</b><button class="btn sm ghost" data-a="montsel" data-v="${esc(cv.id)}">Selecionar cavaleiro</button>` +
      `</div>`
    );
  if (!pode) return '';
  const L = [...MAPA.toks.values()].filter(x => (!x.oculto || SESSAO.souMestre) && podeMontar(t, x));
  return L.length
    ? `<div class="mpmont">` +
        L.map(x => `<button class="btn sm" data-a="montar" data-v="${esc(t.id)}" data-m="${esc(x.id)}">♞ Montar em ${esc(nomeVisto(x))}</button>`).join('') +
        `</div>`
    : '';
}
/* Encontrar Montaria: cria (ou renova) o corcel ao lado do conjurador */
const TIPOS_DE_CORCEL = {
  cel: ['Celestial', 'radiante', 'Toque Curativo', '✨', 'Cura 2d8 + o círculo da magia em uma criatura a até 1,5 m do corcel.'],
  fey: ['Feérico', 'psíquico', 'Passo Feérico', '🌀', 'Teleporta o corcel, com o cavaleiro, para um ponto a até 18 m.'],
  dem: [
    'Infernal',
    'necrótico',
    'Olhar Funesto',
    '👁',
    'Uma criatura a até 18 m faz SAB contra a sua CD de magia ou fica Amedrontada até o fim do seu próximo turno.'
  ]
};
/* Encontrar Montaria (2024): escolher o tipo do corcel antes de ele surgir */
function corcelTipoHTML(f, lv) {
  return (
    `<h3>♞ Que corcel atende ao chamado?</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Corcel sobrenatural do ${lv}º círculo:` +
    ` CA ${10 + lv}, ${5 + 10 * lv} PV, 18 m de deslocamento${lv >= 4 ? ' e 18 m de voo' : ''}. Investida: ataque com o seu bônus de magia,` +
    ` 1d8+${lv} de dano do tipo do corcel. Cada tipo tem uma ação bônus que volta no descanso longo.</p>` +
    (`<div class="grid" style="display:grid;gap:8px">` +
      Object.entries(TIPOS_DE_CORCEL)
        .map(
          ([k, x]) =>
            `<button class="btn${f.corcelTipo === k ? ' pri' : ''}" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px"` +
            ` data-a="corceltipo" data-v="${k}" data-l="${lv}">` +
            `<b>${x[3]} ${x[0]}</b> · dano ${x[1]}<br><small class="mute">${esc(x[2])}: ${esc(x[4])}</small></button>`
        )
        .join('') +
      `</div>`)
  );
}
async function corcelCria(f, lv, tipo) {
  const eu = meuTokenNaCena();
  if (!SESSAO || !eu || MAPA.v2 === false || mesaEhCyberpunk(SESSAO) || !$('#mapa')) return;
  lv = Math.max(2, +lv || 2);
  const v14 = f.sis === '2014',
    ca = v14 ? 11 : 10 + lv,
    pv = v14 ? 19 : 5 + 10 * lv,
    c = tamanhoDaCelula();
  if (!v14 && !TIPOS_DE_CORCEL[tipo]) {
    setTimeout(() => abreJanela(corcelTipoHTML(f, lv)), 80);
    return;
  }
  let ex = {};
  if (!v14) {
    let st = { atk: 0, dc: 10 };
    try {
      const cc = calcula(f),
        sp = (f.magias || []).find(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim())) || { cls: 'paladino' };
      st = contaDaMagia(f, cc, sp);
    } catch (e) {}
    ex = {
      corTipo: tipo,
      corLv: lv,
      corAtk: st.atk,
      corCd: st.dc,
      corUso: 0,
      voo: lv >= 4 ? 18 : undefined,
      aqr: { b: st.atk, d: '1d8+' + lv, tp: TIPOS_DE_CORCEL[tipo][1], al: 'cac' }
    };
    if (f.corcelTipo !== tipo)
      mudaFicha(g => {
        g.corcelTipo = tipo;
      });
  }
  const nome = 'Corcel ' + (v14 ? '' : TIPOS_DE_CORCEL[tipo][0] + ' ') + 'de ' + (f.nome || 'Paladino'),
    dd = { hp: pv, max: pv, ca, pub: true, corcelDe: f.id, desl: 18, ...ex },
    x = Math.max(0, Math.min(larguraDoMapa(), eu.x + ((1 + (+eu.tam || 1)) / 2) * c)),
    y = eu.y;
  const velho = [...MAPA.toks.values()].find(t => t.dados && t.dados.corcelDe === f.id && podeMexerNoToken(t));
  if (velho) {
    const q = { x, y, tam: velho.tam };
    encaixaNaGrade(q);
    velho.x = q.x;
    velho.y = q.y;
    gravaMovimento(velho);
    await salvaDadosDoToken(velho, { hp: pv, max: pv, ca, cond: [], ...ex });
    if (f.tokImgCorcel && (MAPA.imgs[velho.id] || '') !== f.tokImgCorcel) trocaImagemDoToken(velho, f.tokImgCorcel);
  } else {
    const u = f.tokImgCorcel || imagemGenerica(tokenGenericoN('Cavalo'));
    if (!(await novoToken({ dono: usuarioLogado.id, nome, cor: '#a8683a', img: u, tam: 2, x, y, dados: { ...dd, cond: [], and: andarDe(eu) || undefined } })))
      return;
  }
  avisaNaMesa(
    '♞ ' +
      nome +
      ' ' +
      (velho ? 'voltou' : 'surgiu') +
      ' ao seu lado: CA ' +
      ca +
      ', ' +
      pv +
      ' PV, 18 m de deslocamento' +
      (ex.voo ? ' e de voo' : '') +
      '. Toque no seu token para montar.'
  );
}
/* ações do corcel (2024): Investida pelo Atacar do token; a ação bônus do tipo volta no descanso longo */
/* Vínculo Vital (Encontrar Montaria de 2024): quando o cavaleiro recupera PV de uma magia de 1º círculo ou mais, o corcel recupera o mesmo se estiver a até 1,5 m */
function corcelHTML(t, pode) {
  const d = t.dados || {},
    x = TIPOS_DE_CORCEL[d.corTipo];
  if (!x) return '';
  return (
    `<div class="mpmont">${x[3]} Corcel ${esc(x[0])} (${+d.corLv || 2}º) · ataque +${+d.corAtk || 0}, 1d8+${+d.corLv || 2} ${esc(x[1])}` +
    (pode
      ? `<button class="btn sm" data-a="coracao" data-v="${esc(t.id)}"${d.corUso ? ' disabled title="Volta no descanso longo"' : ''}>` +
        `${esc(x[2])}${d.corUso ? ' (usado)' : ''}</button>`
      : '') +
    `</div>`
  );
}
function cavaleiroDoCorcel(m) {
  const c = cavaleiroDe(m);
  return (
    c ||
    [...MAPA.toks.values()].find(t => {
      const F_ = t.membro && fichaDoMembro(t.membro);
      return F_ && F_.f && F_.f.id === (m.dados || {}).corcelDe;
    }) ||
    null
  );
}
async function corcelAcao(m) {
  const d = m.dados || {},
    k = d.corTipo,
    x = TIPOS_DE_CORCEL[k];
  if (!x || d.corUso) return;
  const lv = +d.corLv || 2,
    al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(a => a && a.id !== m.id),
    cav = cavaleiroDoCorcel(m),
    m2 = +gradeDoMapa().m || 1.5;
  if (k === 'cel') {
    const a = al.length === 1 ? al[0] : cav;
    if (!a) {
      avisaNaMesa('Marque quem o corcel vai curar (a até 1,5 m).');
      return;
    }
    if (a !== cavaleiroDe(m) && quadradosEntre(m, a) > 1) {
      avisaNaMesa(infoDoToken(a).nome + ' está longe: o Toque Curativo alcança 1,5 m do corcel.');
      return;
    }
    const r = rolaExpressao('2d8+' + lv);
    await salvaDadosDoToken(m, { corUso: 1 });
    danoAplica(a.id, r.total, '', nomeVisto(m), true);
    mostraRolagem({
      label: '✨ Toque Curativo',
      total: '+' + r.total,
      det: esc(infoDoToken(a).nome + ' recupera ' + r.total + ' PV (2d8+' + lv + ').'),
      mudo: true
    });
    return;
  }
  if (k === 'dem') {
    if (al.length !== 1) {
      avisaNaMesa('Marque um alvo para o Olhar Funesto (a até 18 m).');
      return;
    }
    const a = al[0];
    if (quadradosEntre(m, a) * m2 > 18) {
      avisaNaMesa(infoDoToken(a).nome + ' está a mais de 18 m do corcel.');
      return;
    }
    if (
      await pedeSalvaguarda({
        alvos: [a.id],
        at: 'sab',
        cd: +d.corCd || 10,
        nome: 'Olhar Funesto',
        cond: ['amedrontado'],
        ef: { src: (cav || m).id, n: 1, q: 'fim', anc: 'src' },
        src: m.id
      })
    )
      salvaDadosDoToken(m, { corUso: 1 });
    return;
  }
  MAPA.feyStep = m.id;
  avisaNaMesa('🌀 Passo Feérico: toque no mapa onde o corcel deve aparecer (até 18 m). Toque no ' + 'próprio corcel para cancelar.');
}
async function passoDoCorcelFeerico(m, w) {
  MAPA.feyStep = null;
  const m2 = +gradeDoMapa().m || 1.5,
    q = { x: Math.max(0, Math.min(larguraDoMapa(), w.x)), y: Math.max(0, Math.min(alturaDoMapa(), w.y)), tam: m.tam };
  encaixaNaGrade(q);
  const dq = Math.max(Math.abs(q.x - m.x), Math.abs(q.y - m.y)) / tamanhoDaCelula();
  if (dq * m2 > 18 + 0.01) {
    avisaNaMesa('Longe demais: o Passo Feérico vai até 18 m.');
    return;
  }
  m.x = q.x;
  m.y = q.y;
  posicionaToken(m);
  mandaParaMesa('mv', { id: m.id, x: m.x, y: m.y });
  await gravaMovimento(m);
  await salvaDadosDoToken(m, { corUso: 1 });
  const c = cavaleiroDe(m);
  if (c) {
    c.x = m.x;
    c.y = m.y;
    posicionaToken(c);
    gravaMovimento(c);
  }
  numeroFlutuante(m.id, '🌀 Passo Feérico', '#a855f7');
  mandaParaMesa('fx', { tok: m.id, txt: '🌀 Passo Feérico', cor: '#a855f7' });
}
/* amedrontado não chega mais perto de quem causa o medo, se enxerga a criatura */
function medoDe(t, S) {
  if (!condicoesDe(t).includes('amedrontado')) return null;
  for (const e of efeitosDoToken(t)) {
    const s = (e.cond || []).includes('amedrontado') && e.src !== t.id && MAPA.toks.get(e.src);
    if (!s || motivoDeNaoVer(t, s)) continue;
    if (S.some(q => Math.hypot(q[2] - s.x, q[3] - s.y) < Math.hypot(q[0] - s.x, q[1] - s.y) - tamanhoDaCelula() * 0.25)) return s;
  }
  return null;
}
const movimentoDistancia = (t, x0, y0, x1 = t.x, y1 = t.y) => {
  const q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / tamanhoDaCelula(),
    n = Math.abs(q - Math.round(q)) < 0.12 ? Math.round(q) : q;
  return (n * custoDoPasso(t) + terrenoDificilExtra(t, x0, y0, x1, y1)) * (+gradeDoMapa().m || 1.5);
};
async function gravaMovimento(t) {
  posicionaToken(t);
  mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
  const r = await gravaColunasDoToken(t.id, { x: t.x, y: t.y, atualizado: new Date().toISOString() });
  if (r && r.error) avisaNaMesa('Não foi possível mover: ' + r.error.message);
}
/* até onde o token pode ser arrastado agora, em pixels (Infinity = sem limite) */
function alcanceDoMovimento(t, ja = 0) {
  if (!t || !limiteDeAcoesLigado() || !economiaLigada(t) || !ehAVezDoToken(t) || (SESSAO.souMestre && t.membro && t.membro !== usuarioLogado.id))
    return Infinity;
  const q = Math.max(0, limiteDeMovimento(t) - (+economiaDe(t).mv || 0) - ja) / (+gradeDoMapa().m || 1.5) / custoDoPasso(t);
  return (gradeDoMapa().on && gradeImantada() ? Math.floor(q + 0.02) : q) * tamanhoDaCelula();
}
function caixaDeMovimento(d, t) {
  let b = $('#movBox');
  if (!d || !isFinite(d.r)) {
    if (b) b.remove();
    return;
  }
  const box = $('#mapaToks');
  if (!box) return;
  if (!b) {
    b = document.createElement('div');
    b.id = 'movBox';
    b.className = 'movbox';
    box.prepend(b);
  }
  const R_ = d.r + (tamanhoDaCelula() * Math.max(1, +t.tam || 1)) / 2;
  b.style.cssText = `left:${d.x0 - R_}px;top:${d.y0 - R_}px;width:${2 * R_}px;height:${2 * R_}px`;
}
/* depois de soltar o token: conta o movimento; false = segurou e perguntou */
function movimentoConta(t, x0, y0, P) {
  if (!economiaLigada(t) || !ehAVezDoToken(t)) return true;
  const S = movimentoSegundos(t, x0, y0, P),
    alheio = SESSAO.souMestre && !!t.membro && t.membro !== usuarioLogado.id,
    d = S.reduce((a, s) => a + movimentoDistancia(t, ...s), 0);
  if (d < 0.05) return true;
  if (!alheio && regraLigada('efx')) {
    const s = medoDe(t, S);
    if (s) {
      const tx = '😨 ' + esc(nomeVisto(t)) + ' está amedrontado por ' + esc(nomeVisto(s)) + ' e não pode se aproximar.';
      avisaNaMesa(tx);
      if (limiteDeAcoesLigado() && !SESSAO.souMestre) {
        t.x = x0;
        t.y = y0;
        posicionaToken(t);
        mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
        return false;
      }
    }
  }
  const e = economiaDe(t),
    lim = limiteDeMovimento(t),
    ja = +e.mv || 0,
    ini = e.x0 == null ? { x0, y0 } : {};
  const oaL = [...new Set(S.flatMap(s => quemTemOportunidade(t, ...s)))],
    cabe =
      alheio ||
      (SESSAO.souMestre && !limiteDeAcoesLigado()) ||
      ja + d <= lim + 0.05 ||
      (limiteDeAcoesLigado() && lim - ja > 0.05 && ja + d <= lim + (+gradeDoMapa().m || 1.5) * 0.6);
  if (cabe && oaL.length && (!SESSAO.souMestre || t.membro === usuarioLogado.id)) {
    const x = t.x,
      y = t.y;
    t.x = x0;
    t.y = y0;
    posicionaToken(t);
    mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
    COMBATE.mov = { t: t.id, x, y, x0, y0, S, d: limiteDeAcoesLigado() ? Math.min(d, lim - ja) : d };
    abreJanela(
      `<h3>⚡ Isso provoca ataque de oportunidade</h3><p>Você sai do alcance de <b>${oaL.map(E => esc(nomeVisto(E))).join(', ')}</b>, que pode` +
        ` atacar com a reação.</p>` +
        (`<div style="display:grid;gap:8px"><button class="btn pri" data-a="movok" data-v="oa">Mover mesmo assim</button>` +
          ((temAcaoSobrando(e) || caRapida(t, 'des') === 'bo') && !incapacitadoPor(t)
            ? '<button class="btn" data-a="movok" data-v="des">💨 Desengajar antes (gasta a ação' + (caRapida(t, 'des') === 'bo' ? ' bônus' : '') + ')</button>'
            : '') +
          `<button` +
          ` class="btn ghost" data-a="fechamodal">Cancelar</button>`) +
        `</div>`
    );
    return false;
  }
  if (
    alheio ||
    (SESSAO.souMestre && !limiteDeAcoesLigado()) ||
    ja + d <= lim + 0.05 ||
    (limiteDeAcoesLigado() && lim - ja > 0.05 && ja + d <= lim + (+gradeDoMapa().m || 1.5) * 0.6)
  ) {
    const u = limiteDeAcoesLigado() ? Math.min(lim, ja + d) : ja + d;
    gravaEconomia(t, { mv: u, ...ini });
    numeroFlutuante(t.id, '👣 ' + textoEmMetros(u) + ' de ' + textoEmMetros(lim), ja + d > lim + 0.05 ? '#f87171' : '#7dd3fc');
    if (oaL.length) {
      avisaOportunidade(t, oaL);
      gravaEconomia(t, { x0: t.x, y0: t.y, mb: u });
    }
    S.forEach(s => movimentoReage(t, ...s));
    levaPreso(t, t.x - x0, t.y - y0);
    return true;
  }
  const V = deslocamentoDe(t),
    x = t.x,
    y = t.y,
    dash = V.v > 0 && (temAcaoSobrando(e) || caRapida(t, 'dash') === 'bo') && !incapacitadoPor(t) && ja + d <= lim + V.v + 0.05;
  t.x = x0;
  t.y = y0;
  posicionaToken(t);
  mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
  COMBATE.mov = { t: t.id, x, y, x0, y0, S, d };
  abreJanela(
    `<h3>👣 ${V.v ? 'Movimento insuficiente' : 'Você não pode se mover'}</h3><p>` +
      (V.v
        ? `Esse caminho gasta <b>${textoEmMetros(d)}</b>${condicoesDe(t).includes('caido') ? ' (rastejando custa mais)' : ''}${arrastaAlguem(t) ? ' (arrastando alguém custa mais)' : ''} e` +
          ` restam <b>${textoEmMetros(Math.max(0, lim - ja))}</b>.`
        : `Seu deslocamento é 0: você está <b>${esc(V.mot)}</b>.`) +
      `</p>` +
      (`<div style="display:grid;gap:8px">` +
        (dash
          ? '<button class="btn pri" data-a="movok" data-v="dash">🏃 Usar ' +
            (mesaEhCyberpunk(SESSAO) ? 'Correr' : 'Disparada') +
            ' (gasta a ação' +
            (caRapida(t, 'dash') === 'bo' ? ' bônus' : '') +
            ')</button>'
          : '') +
        (SESSAO.souMestre || !limiteDeAcoesLigado()
          ? `<button class="btn" data-a="movok" data-v="livre">${SESSAO.souMestre ? '🔓 Liberar este movimento' : 'Mover mesmo assim'}</button>`
          : '') +
        `<button` +
        ` class="btn ghost" data-a="fechamodal">Cancelar</button>`) +
      `</div>`
  );
  return false;
}
function ataqueLinha(t, e) {
  const i = infoDoToken(t),
    A_ = i.f ? ataquesPorAcao(i.f) : null,
    mm = !A_ && i.mon ? ataquesDoMonstro(i.mon) : null,
    n = A_ ? A_.n : mm ? mm.n : 0;
  if (!n || n > 20) return '';
  const r = (+e.atq || 0) + (temAcaoSobrando(e) ? n : 0),
    tot = Math.max(n, r),
    pode = t.membro === usuarioLogado.id;
  return (
    `<div class="atkp" title="Ataques que ainda pode fazer neste turno com a ação"><span>Ataques ${r}/${tot}</span>` +
    (tot <= 8 ? Array.from({ length: tot }, (_, k) => `<i class="${k < r ? '' : 'g'}"></i>`).join('') : '') +
    (pode
      ? `<button class="x" data-a="natk" title="Corrigir a quantidade de ataques" aria-label="Corrigir a quantidade de ataques" style="font-size:12px">✎</button>`
      : '') +
    (A_ && A_.de ? `<small class="mute">${esc(A_.de)}</small>` : '') +
    (A_ && A_.bo.length && !e.bo
      ? `<small class="mute">✦ Com a ação bônus: ${esc(A_.bo.map(b => b.n + (b.q > 1 ? ' (' + b.q + ')' : '')).join(', '))}</small>`
      : '') +
    (e.rai && e.rai.q > 0 ? `<small>✨ ${esc(e.rai.n)}: ${e.rai.q} raio(s) restante(s)</small>` : '') +
    `</div>`
  );
}
/* painel de ações, dentro da iniciativa */
/* turno de Cyberpunk: 1 ação de movimento (MOVIMENTOS × 2 m) + 1 ação. Correr gasta a ação e dá mais um movimento */
/* arma do token que mais precisa de munição (a de menos balas em proporção) */
function cpRecargaArma(t) {
  if (!t || !t.membro) return null;
  const F_ = fichaDoMembro(t.membro),
    f = F_ && F_.f;
  if (!f || !ehCpr(f)) return null;
  return (f.cp.armas || []).filter(a => +a.cap > 0 && (+a.mun || 0) < +a.cap).sort((a, b) => (+a.mun || 0) / a.cap - (+b.mun || 0) / b.cap)[0] || null;
}
function cpEcoHTML(t, M) {
  const mv = ehAVezDoToken(t),
    e = economiaDe(t),
    lim = limiteDeMovimento(t),
    V = deslocamentoDe(t),
    resta = Math.max(0, lim - (+e.mv || 0)),
    pct = lim ? Math.max(0, Math.min(100, (resta / lim) * 100)) : 0,
    acOk = temAcaoSobrando(e);
  const b = (v, n, tt) => `<button class="btn sm" data-a="ecoac" data-v="${v}" data-id="${esc(t.id)}" title="${tt}">${n}</button>`;
  return (
    `<div class="ecob cpeco">${M || t.membro !== usuarioLogado.id ? `<div class="cpecot">Turno de ${esc(infoDoToken(t).nome)}</div>` : ''}
 <div class="ecol">` +
    (`<button class="ecoc${acOk ? '' : ' us'}" data-a="ecotog" data-v="ac" data-id="${esc(t.id)}" aria-pressed="${!acOk}" title="` +
      (acOk ? 'Disponível. Toque para marcar como usada' : 'Usada. Toque para devolver') +
      `">⚔` +
      ` Ação</button>`) +
    (`<button class="btn sm${acOk || +e.atq > 0 ? ' pri' : ''}" data-a="cpatq"${acOk || +e.atq > 0 ? '' : ' disabled'}>🎯 Atacar` +
      `${+e.atq > 0 ? ' (mais ' + e.atq + ')' : ''}</button>`) +
    (`</div>
 ` +
      (mv
        ? `<div class="ecom" title="${esc(V.mot)}"><span>👣 ${textoEmMetros(resta)} de ${textoEmMetros(lim)}</span><i><b style="width:${pct}%">` +
          (`</b></i></div>` +
            (V.mot ? `<div class="cpecot" style="margin:4px 0 0">${esc(V.mot)}</div>` : '') +
            `
 <div class="ecog">${acOk ? b('dash', '🏃 Correr', 'Gasta a ação para ter mais uma ação de movimento') : ''}` +
            `${acOk && t.membro === usuarioLogado.id ? b('estab', '➕ Estabilizar', 'Gasta a ação: TEC + Primeiros Socorros (ou Medicamentos) contra DV 10, 13 ou 15, ' + 'num alvo marcado a 2 m ou em você') : ''}` +
            `${acOk && t.membro === usuarioLogado.id && cpRecargaArma(t) ? b('rec', '🎒 Recarregar', 'Gasta a ação para recarregar ' + esc(cpRecargaArma(t).n || 'a arma')) : ''}` +
            `${condicoesDe(t).includes('caido') ? b('lev', '⬆ Levantar', 'Gasta a ação para se levantar') : ''}` +
            `${(+e.mv || 0) > (+e.mb || 0) && e.x0 != null ? b('volta', '⟲ Refazer', 'Volta para onde o turno começou') : ''}</div>`)
        : '') +
      `</div>`)
  );
}
/* ações bônus de classe no painel do turno: Mira Firme (ladino 3), Defesa Paciente e Passo do Vento (monge 2) */
function economiaClasseHTML(t, b) {
  const f = infoDoToken(t).f;
  if (!f || mesaEhCyberpunk(SESSAO)) return '';
  let s = '';
  if (f.sis !== '2014' && nivelNaClasse(f, 'ladino') >= 5)
    s += b('ardil', '🎯 Golpe Ardiloso', 'Depois de acertar com o Ataque Furtivo: troque 1d6 do dano por Veneno, Derrubar ou Recuar');
  if (nivelNaClasse(f, 'ladino') >= 3)
    s += b('mira', '🎯 Mira Firme', 'Ação bônus, sem ter se movido: vantagem no próximo ataque deste turno; deslocamento 0 até o fim do turno');
  if (nivelNaClasse(f, 'monge') >= 2) {
    const k = f.sis === '2014' ? 'ki' : 'foco';
    s +=
      b('paci', '🛡 Defesa Paciente', 'Ação bônus, 1 ponto de ' + (k === 'ki' ? 'ki' : 'foco') + ': Esquivar' + (f.sis === '2014' ? '' : ' e Desengajar')) +
      b('vento', '💨 Passo do Vento', 'Ação bônus, 1 ponto de ' + (k === 'ki' ? 'ki' : 'foco') + ': Disparada e Desengajar, salto dobrado');
    if (/mao$/.test(subclasseDe(f, 'monge')) && nivelNaClasse(f, 'monge') >= 3)
      s += b('maoab', '✋ Mão Aberta', 'Depois de acertar com a Rajada de Golpes: Empurrar, Derrubar ou Confundir');
  }
  return s;
}
function economiaClasse(t, v) {
  const f = t.membro === usuarioLogado.id ? minhaFicha() : null;
  if (!f) return false;
  const e = economiaDe(t);
  if (v === 'ardil') {
    const c = calcula(f),
      cd = 8 + c.m.des + c.pb,
      al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(x => x && x.id !== t.id);
    abreJanela(
      `<h3>🎯 Golpe Ardiloso</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Tire 1d6 do Ataque Furtivo. CD ${cd}.` +
        (al.length === 1 ? ' Alvo: ' + esc(nomeVisto(al[0])) + '.' : ' Marque o alvo no mapa.') +
        `</p>` +
        `<div style="display:grid;gap:8px"><button class="btn" data-a="ardil" data-v="ven" data-id="${esc(t.id)}">Veneno · CON ou Envenenado por 1 minuto</button>` +
        `<button class="btn" data-a="ardil" data-v="der" data-id="${esc(t.id)}">Derrubar · DES ou Caído (Grande ou menor)</button>` +
        `<button class="btn" data-a="ardil" data-v="rec" data-id="${esc(t.id)}">Recuar · mova metade do deslocamento sem provocar</button>` +
        `</div>`
    );
    return true;
  }
  if (v === 'maoab') {
    const c = calcula(f),
      cd = 8 + c.m.sab + c.pb,
      v14 = f.sis === '2014',
      al = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(x => x && x.id !== t.id);
    abreJanela(
      `<h3>✋ Técnica da Mão Aberta</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Para quem você acertou com a Rajada de Golpes.` +
        ` CD ${cd}.${al.length === 1 ? ' Alvo: ' + esc(nomeVisto(al[0])) + '.' : ' Marque o alvo no mapa.'}</p>` +
        `<div style="display:grid;gap:8px"><button class="btn" data-a="maoab" data-v="emp" data-id="${esc(t.id)}">Empurrar · FOR ou é empurrado até 4,5 m</button>` +
        `<button class="btn" data-a="maoab" data-v="der" data-id="${esc(t.id)}">Derrubar · DES ou Caído</button>` +
        (`<button class="btn" data-a="maoab" data-v="con" data-id="${esc(t.id)}">` +
          (v14
            ? 'Sem reações · não pode usar reações até o fim do seu próximo turno'
            : 'Confundir · sem ataques de oportunidade até o começo do próximo turno dele') +
          `</button>`) +
        `</div>`
    );
    return true;
  }
  if (v === 'mira') {
    if (+e.mv > 0) {
      avisaNaMesa('Mira Firme só antes de se mover neste turno.');
      return true;
    }
    pedeAcao(
      'bo',
      g => {
        gastaAcao(g, t);
        pedeCondicoes([t.id], [], 'Mira Firme', { src: t.id, aa: 1, atk: 2, vel0: 1, n: 1, q: 'fim', anc: 'src', ja: 1 });
        desenhaIniciativa();
      },
      { src: t }
    );
    return true;
  }
  if (v === 'paci' || v === 'vento') {
    const k = f.sis === '2014' ? 'ki' : 'foco',
      c = calcula(f),
      R_ = recursosDaFicha(f, c).find(x => x.id === k);
    if (!R_ || R_.max - (+(f.res || {})[k] || 0) <= 0) {
      avisaNaMesa('Sem pontos de ' + (k === 'ki' ? 'ki' : 'foco') + '.');
      return true;
    }
    pedeAcao(
      'bo',
      g => {
        gastaAcao(g, t);
        mudaFicha(G_ => {
          G_.res = G_.res || {};
          G_.res[k] = (+G_.res[k] || 0) + 1;
        });
        if (v === 'paci') gravaEconomia(t, { esq: 1, ...(f.sis === '2014' ? {} : { des: 1 }) });
        else {
          gravaEconomia(t, { dx: (+e.dx || 0) + 1, des: 1 });
          reacoesAoDesengajar(t);
        }
        avisaNaMesa(
          (v === 'paci' ? '🛡 Defesa Paciente' : '💨 Passo do Vento') +
            ': ' +
            infoDoToken(t).nome +
            (v === 'paci' ? ' está esquivando' + (f.sis === '2014' ? '' : ' e desengajado') : ' em disparada e desengajado') +
            '.'
        );
        desenhaIniciativa();
      },
      { src: t }
    );
    return true;
  }
  return false;
}
function economiaHTML() {
  if (!SESSAO || !iniciativaLigada() || !regraLigada('eco') || MAPA.v2 === false) return '';
  const M = SESSAO.souMestre,
    I = objetoDaIniciativa(),
    ev = OBJETOS_DA_MESA.m.get(I.dados.vez);
  const GR = M && ev ? tokensDaEntrada(ev) : [],
    t = M
      ? GR.find(x => x.id === MAPA.vezTok && estaDePe(x)) || GR.find(estaDePe) || GR[0]
      : [...MAPA.toks.values()].find(x => ehAVezDoToken(x) && x.dono === usuarioLogado.id) || meuTokenNaCena();
  if (!t || !idDoTurnoAtual(t)) return '';
  if (mesaEhCyberpunk(SESSAO)) return cpEcoHTML(t, M);
  const mv = ehAVezDoToken(t),
    e = economiaDe(t),
    lim = limiteDeMovimento(t),
    inc = motivoDeNaoAgir(t),
    V = deslocamentoDe(t);
  const ch = (k, ic, n, us) =>
    `<button class="ecoc${us ? ' us' : ''}" data-a="ecotog" data-v="${k}" data-id="${esc(t.id)}" aria-pressed="${us ? 'true' : 'false'}"` +
    ` title="${us ? 'Usada. Toque para devolver' : 'Disponível. Toque para marcar como usada'}">${ic} ${n}</button>`;
  const resta = Math.max(0, lim - (+e.mv || 0)),
    pct = lim ? Math.max(0, Math.min(100, (resta / lim) * 100)) : 0,
    ac = (+e.acx || 0) + 1 - (+e.ac || 0);
  const b = (v, n, tt) => `<button class="btn sm" data-a="ecoac" data-v="${v}" data-id="${esc(t.id)}" title="${tt}">${n}</button>`;
  return (
    `<div class="ecob">` +
    (GR.length > 1
      ? `<div class="chips" role="group" aria-label="Criaturas do grupo" style="margin-bottom:6px">` +
        GR.map(
          x =>
            `<button class="chip${x.id === t.id ? ' on' : ''}" data-a="veztok" data-v="${esc(x.id)}" aria-pressed="${x.id === t.id}" style="min-height:32px;font-size:13px` +
            `${estaDePe(x) ? '' : ';opacity:.45'}">${esc(infoDoToken(x).nome)}${estaDePe(x) ? (temAcaoSobrando(economiaDe(x)) ? '' : ' ✓') : ' 💀'}</button>`
        ).join('') +
        `</div>`
      : '') +
    (M || t.membro !== usuarioLogado.id ? `<div class="mute" style="font-size:12px;margin-bottom:4px">Ações de ${esc(infoDoToken(t).nome)}</div>` : '') +
    (inc ? `<div style="font-size:13px;color:#f87171;margin-bottom:4px">🚫 ${nomeDaCondicao(inc)}: não pode agir.</div>` : '') +
    `
` +
    ` <div class="ecol">${ch('ac', '⚔', ac > 1 ? 'Ação ×' + ac : 'Ação', ac <= 0)}${ch('bo', '✦', 'Bônus', !!e.bo)}${ch('re', '⚡', 'Reação', !!e.re)}</div>
` +
    (` ${mv ? ataqueLinha(t, e) : ''}${M && mv ? monstroEspecieHTML(t) : ''}
 ` +
      (mv
        ? `<div class="ecom" title="${esc(V.mot)}"><span>👣 ${textoEmMetros(resta)} de ${textoEmMetros(lim)}</span><i><b style="width:${pct}%">` +
          (`</b></i></div>` +
            (V.mot ? `<div class="mute" style="font-size:12px">Deslocamento reduzido: ${esc(V.mot)}</div>` : '') +
            `
 <div class="ecog">${b('dash', '🏃 Disparada', 'Dobra o movimento deste turno')}` +
            `${b('esq', '🛡 Esquivar', 'Ataques contra você têm desvantagem e você tem vantagem em salvaguardas de Destreza até o seu próximo turno')}` +
            `${b('des', '💨 Desengajar', 'Seu movimento não provoca ataques de oportunidade neste turno')}` +
            `${b('prep', '⏳ Preparar', 'Escolhe um gatilho e o que fazer com a reação quando ele acontecer')}` +
            `${b('aga', '✊ Agarrar', 'Agarra, derruba ou empurra um inimigo ao alcance. Conta como um ataque')}` +
            `${b('aju', '🤝 Ajudar', 'O próximo ataque de um aliado contra um inimigo ao seu lado tem vantagem')}` +
            `${b('esc', '🙈 Esconder', 'Rola Furtividade para sumir da vista dos inimigos')}${economiaClasseHTML(t, b)}` +
            `${condicoesDe(t).includes('agarrado') ? b('sol', '🔓 Soltar-se', 'Tenta escapar de quem agarrou') : ''}` +
            `${condicoesDe(t).includes('caido') ? b('lev', '⬆ Levantar', 'Gasta metade do deslocamento') : ''}` +
            `${(+e.mv || 0) > (+e.mb || 0) && e.x0 != null ? b('volta', '⟲ Refazer', 'Volta para onde o turno começou') : ''}</div>`)
        : '') +
      `
`) +
    (` ` +
      (e.prep && e.prep.r && podeMexerNoToken(t)
        ? `<div class="prepl"><span>⏳ <b>Preparado:</b> ${esc(preparadaTexto(e.prep))}</span><span class="row" style="gap:6px">` +
          `${e.re ? '' : b('solta', '⚡ Soltar agora', 'Use quando o gatilho acontecer e o site não perceber')}` +
          `${b('prepx', 'Desistir', 'Perde a ação preparada')}</span>` +
          `</div>`
        : '') +
      `
`) +
    (` ` +
      (e.esq || e.des || e.dx
        ? `<div class="mute" style="font-size:12px;margin-top:4px">` +
          [e.esq && '🛡 Esquivando', e.des && '↩ Desengajado', e.dx && '🏃 Em disparada'].filter(Boolean).join(' · ') +
          `</div>`
        : '') +
      `
`) +
    ` ${
      efeitosDoToken(t).length
        ? `<div style="font-size:12px;margin-top:5px">${efeitosDoToken(t)
            .map(x => '⏱ ' + esc(x.n) + ' <span class="mute">(' + esc(efeitoResta(x)) + ')</span>')
            .join('<br>')}</div>`
        : ''
    }</div>`
  );
}
