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
function contaAtaque(n, t, nivel) {
  n = String(n || '');
  t = String(t || '');
  let q = 0,
    m;
  if ((m = t.match(/^\s*(?:você\s+)?ataca (duas|três|tres|quatro|cinco|seis) vezes/i))) q = NUMERO_POR_EXTENSO[m[1].toLowerCase()];
  else if ((m = t.match(/(dois|três|tres|quatro|cinco|seis) ataques (?:por|com a|na) ação/i))) q = NUMERO_POR_EXTENSO[m[1].toLowerCase()];
  else if (/^ataque extra\b/i.test(n) && !/ação bônus|reação/i.test(t)) q = 2;
  if (q && (m = t.match(/\((três|quatro|cinco|seis) no (\d+)º\)/i)) && nivel >= +m[2]) q = Math.max(q, NUMERO_POR_EXTENSO[m[1].toLowerCase()]);
  return q;
}
const SO_COM_ARMA_DO_PACTO = /^Lâmina (Sedenta|Devoradora)$/;
const ataquesEmCache = {};
function ataquesPorAcao(ficha) {
  const chave =
    ficha.id +
    '|' +
    (ficha.updatedAt || 0) +
    '|' +
    (ficha.nAtk || '') +
    '|' +
    (ficha.armas || []).length +
    '|' +
    (ficha.forma ? ficha.forma.i : '') +
    '|' +
    (ficha.conc || '') +
    '|' +
    ataquesDoGrito(ficha); // a concentração muda os ataques bônus (Aljava Veloz)
  if (ataquesEmCache[ficha.id] && ataquesEmCache[ficha.id].k === chave) return ataquesEmCache[ficha.id].v;
  const v14 = ficha.sis === '2014',
    lvT = nivelDaFicha(ficha),
    lista = [],
    bo = [];
  let quantos = 1,
    semPacto = 1, // sem Lâmina Sedenta e Lâmina Devoradora, que só valem com a arma do pacto
    de = '',
    mais = 0,
    doTalho = 0;
  (ficha.classes || []).forEach(classe => {
    const l = Math.min(30, +classe.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(ficha, classe, i).forEach(z => lista.push([z.n, z.t, l]));
      } catch (e) {
        break;
      }
    }
  });
  (ficha.feats || []).forEach(z => {
    if (caracteristicaVale(ficha, z)) lista.push([z.n, z.t, nivelParaCaracteristica(ficha, z)]);
  });
  (ficha.inv || []).forEach(z => {
    const I = (window.INV || {})[String(z).split('#')[0]];
    if (I) lista.push([I.n, I.r, lvT]);
  });
  (ficha.tl || []).forEach(z => {
    const T = TALENTOS_E_ITENS.T[z.k];
    if (T) lista.push([T.n, T.r, lvT]);
  });
  lista.forEach(([ataque, t, l]) => {
    const q = contaAtaque(ataque, t, l);
    if (!SO_COM_ARMA_DO_PACTO.test(ataque)) semPacto = Math.max(semPacto, q);
    if (q > quantos) {
      quantos = q;
      de = ataque;
    }
    if (/um ataque a mais[^.]*ação (de Ataque|Atacar)/i.test(t || '')) mais = 1;
    if (
      /ataque[^.;]{0,60}(como|com (a|sua)?) ?ação bônus|ação bônus:?,? (faz )?(um )?ataque\b/i.test(t || '') &&
      !/fera|familiar|dragão (faz|ataca|para)|provocar ataques/i.test(t || '') &&
      !bo.some(b => b.n === ataque) &&
      !/^Artes Marciais$/i.test(ataque)
    )
      bo.push({ n: ataque, q: 1, ...(RECURSOS_DO_ATAQUE_BONUS[ataque] ? { res: RECURSOS_DO_ATAQUE_BONUS[ataque] } : {}) });
  });
  if (ataquesDoGrito(ficha) > quantos) {
    quantos = ataquesDoGrito(ficha); // mod/ficha/241
    semPacto = quantos;
    de = 'Grito Primitivo';
  }
  if (feraAtual(ficha) && quantos < 2 && /ataques múltiplos/i.test(feraAtual(ficha)[14])) {
    quantos = 2; // Forma Selvagem (40-ficha/256)
    semPacto = 2;
    de = feraAtual(ficha)[0];
  }
  quantos += mais;
  const b = w => armaBase(w) || '',
    leve = w => (w.props || []).includes('leve') || ARMAS_LEVES.includes(b(w)),
    Lv = (ficha.armas || []).filter(w => !ficha.forma && leve(w) && (!v14 || w.flag !== 'r')),
    qt = Lv.reduce((a, w) => a + Math.max(1, +w.q || 1), 0);
  if (qt > 1) {
    let ta = false;
    try {
      ta = !v14 && Lv.some(w => /talho/i.test(JSON.stringify(maestriaDaArma(ficha, w.nome, w) || '')));
    } catch (e) {}
    if (ta) {
      quantos++;
      doTalho = 1;
      de = [de, 'Talho'].filter(Boolean).join(' + ');
    } else bo.unshift({ n: 'Segunda arma leve', q: nivelNaClasse(ficha, 'garra') >= 2 ? 2 : 1 }); // Duas Armas Superior
  }
  // Aljava Veloz: enquanto concentra nela, a ação bônus faz dois ataques com arco ou besta
  if (/^aljava veloz$/i.test(ficha.conc || '') && (ficha.armas || []).some(w => /arco|besta/i.test(armaBase(w) || w.nome || '')))
    bo.unshift({ n: 'Aljava Veloz', q: 2 });
  if (temArmaDoCatalogo(ficha, 'cimitarra_veloz')) bo.unshift({ n: 'Cimitarra da Velocidade', q: 1 }); // catálogo itens_srd
  const classe = (ficha.classes || []).find(x => x.c === 'monge');
  if (classe) {
    bo.unshift({ n: 'Artes Marciais', q: 1 });
    if (+classe.n >= 2)
      bo.unshift({ n: 'Rajada de Golpes', q: (rajadaEDaFera(ficha) || (!v14 && +classe.n >= 10) ? 3 : 2) + golpesDoFrenesi(ficha), res: ['foco', 'ki'] });
  }
  if (+ficha.nAtk > 0) {
    quantos = Math.min(20, +ficha.nAtk);
    de = 'ajustado na ficha';
  }
  // o que passou de uma arma qualquer é só da arma do pacto; quantidade ajustada à mão vale para todas
  const soDoPacto = +ficha.nAtk > 0 ? 0 : Math.max(0, quantos - (doTalho + mais) - semPacto);
  const v = { n: quantos, de, soDoPacto, bo: bo.slice(0, 5) };
  ataquesEmCache[ficha.id] = { k: chave, v };
  return v;
}
const quantosAtaques = (ficha, arma) => ataquesPorAcao(ficha).n - (arma && foraDoPacto(ficha, arma) ? ataquesPorAcao(ficha).soDoPacto : 0);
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
const temRecarga = (ficha, w) =>
  !!w &&
  ((w.props || []).length ? w.props.includes('recarga') : propriedadesDaArma(armaBase(w) || '').includes('recarga')) &&
  !/ignora (a )?recarga|sem recarga/i.test(w.obs || '') &&
  !(temTalento(ficha, ['besteiro', 'besta14']) && /besta/i.test(armaBase(w) || w.nome)) &&
  !(temTalento(ficha, ['t_atirador', 't_atirador_14']) && /pistola|mosquete|rifle|arma de fogo/i.test((armaBase(w) || '') + ' ' + w.nome));
function marcaRecarga(g, ficha, w) {
  const token = tokenDaFichaAberta();
  if (!g || !token || !idDoTurnoAtual(token) || (g.tp !== 'atk' && g.tp !== 'atkc')) return;
  const a = g.tp === 'atkc' ? economiaDe(token).rcs || [] : [],
    n = temRecarga(ficha, w) ? [...a, w.nome] : a;
  if (n.length || (economiaDe(token).rcs || []).length) gravaEconomia(token, { rcs: n });
}
/* pede uma ação. cb(g) roda quando puder seguir; g diz o que gastar (null = nada) */
const limiteDeMovimento = t => deslocamentoDe(t).v * (1 + (+economiaDe(t).dx || 0));
/* quanto custa cada quadrado: rastejar e arrastar alguém somam 1 cada */
const tamanhoPos = t => {
  const x = +t.tam || 1;
  return x < 1 ? 0 : x < 2 ? 1 : x < 3 ? 2 : x < 4 ? 3 : 4;
};
const arrastaAlguem = t => quemEstaPresoPor(t).some(x => tamanhoPos(t) - tamanhoPos(x) < 2);
const custoDoPasso = t => 1 + (condicoesDe(t).includes('caido') ? 1 : 0) + (arrastaAlguem(t) ? 1 : 0);
/* trechos do caminho: P = pontos já marcados, do começo até a última curva */
const movimentoSegundos = (token, x0, y0, P) => {
  const L =
      P && P.length
        ? [...P, [token.x, token.y]]
        : [
            [x0, y0],
            [token.x, token.y]
          ],
    S = L.slice(1)
      .map((b, i) => [...L[i], ...b])
      .filter(s => Math.hypot(s[2] - s[0], s[3] - s[1]) > 1);
  return S.length ? S : [[x0, y0, token.x, token.y]];
};
const cruzaMuro = (x0, y0, x1, y1, a) =>
  muros(a).some(o => !(o.dados.porta && o.dados.aberta) && o.dados.pts.some((p, i) => i && segmentosCruzam([x0, y0], [x1, y1], o.dados.pts[i - 1], p)));
const muroSegura = t => !!SESSAO && !SESSAO.souMestre && regraLigada('par') && planoBase(t) === 'material' && muros(andarDe(t)).length > 0;
/* volta até o último quadrado antes da parede */
function paredeCorta(token, sx, sy, x, y) {
  if (!cruzaMuro(sx, sy, x, y)) return [x, y];
  const n = Math.ceil(Math.hypot(x - sx, y - sy) / (tamanhoDaCelula() / 4));
  for (let k = n - 1; k > 0; k--) {
    const q = { x: sx + ((x - sx) * k) / n, y: sy + ((y - sy) * k) / n, tam: token.tam };
    encaixaNaGrade(q);
    if (!cruzaMuro(sx, sy, q.x, q.y)) return [q.x, q.y];
  }
  return [sx, sy];
}
/* quem está agarrado vai junto */
function levaPreso(token, dx, dy) {
  if (Math.hypot(dx, dy) < 1) return;
  quemEstaPresoPor(token).forEach(x => {
    if (podeMexerNoToken(x)) segue(x, dx, dy);
    else pedeCondicoes([x.id], [], 'Arrastado por ' + infoDoToken(token).nome, { src: token.id, seg: [Math.round(dx), Math.round(dy)] });
  });
}
function segue(token, dx, dy) {
  const x0 = token.x,
    y0 = token.y;
  token.x = Math.max(0, Math.min(larguraDoMapa(), token.x + dx));
  token.y = Math.max(0, Math.min(alturaDoMapa(), token.y + dy));
  gravaMovimento(token);
  zonaAndou(token, x0, y0);
}
/* ---- montar e desmontar ---- */
function podeMontar(token, montaria) {
  if (!token || !montaria || token === montaria || montariaDe(montaria) || montariaDe(token) || cavaleiroDe(token) || andarDe(token) !== andarDe(montaria))
    return false;
  const c = cavaleiroDe(montaria);
  if (c && c !== token) return false;
  const tm = +montaria.tam || 1,
    tr = +token.tam || 1,
    veic = !!(montaria.dados && montaria.dados.veic);
  /* no Cyberpunk a "montaria" é um veículo, de qualquer tamanho */ if (SESSAO && mesaEhCyberpunk(SESSAO) && !veic) return false;
  if (!veic && (tm < 2 || tm <= tr)) return false;
  const pv = infoDoToken(montaria).pv;
  if (pv && pv[1] > 0 && pv[0] <= 0) return false;
  const F_ = token.membro ? fichaDoMembro(token.membro) : {};
  if (!(SESSAO.souMestre || podeMexerNoToken(montaria) || (F_.f && montaria.dados && montaria.dados.corcelDe === F_.f.id))) return false;
  return Math.max(Math.abs(token.x - montaria.x), Math.abs(token.y - montaria.y)) / tamanhoDaCelula() - (tm + tr) / 2 <= 0.3;
}
/* custo de montar/desmontar no turno: metade do deslocamento; -1 = não sobra */
function montariaCusto(token) {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return 0;
  if (!economiaLigada(token) || !ehAVezDoToken(token) || (SESSAO.souMestre && token.membro && token.membro !== usuarioLogado.id)) return 0;
  const h = nasceuNaSela(infoDoToken(token).f) ? 1.5 : deslocamentoDe(token).v / 2, // 40-ficha/246
    ja = +economiaDe(token).mv || 0;
  return limiteDeMovimento(token) - ja + 0.05 < h ? -1 : h;
}
function montariaLivre(token, montaria) {
  const celula = tamanhoDaCelula(),
    tr = +token.tam || 1,
    D = ((tr + (+montaria.tam || 1)) / 2) * celula,
    lista = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1]
    ].map(([a, b]) => {
      const q = { x: montaria.x + a * D, y: montaria.y + b * D, tam: tr };
      encaixaNaGrade(q);
      q.x = Math.max(0, Math.min(larguraDoMapa(), q.x));
      q.y = Math.max(0, Math.min(alturaDoMapa(), q.y));
      return q;
    });
  const ocup = q =>
    [...MAPA.toks.values()].some(
      o =>
        o !== token &&
        o !== montaria &&
        andarDe(o) === andarDe(token) &&
        Math.abs(o.x - q.x) < (((+o.tam || 1) + tr) / 2) * celula - 1 &&
        Math.abs(o.y - q.y) < (((+o.tam || 1) + tr) / 2) * celula - 1
    );
  return lista.find(q => !ocup(q) && !cruzaMuro(montaria.x, montaria.y, q.x, q.y, andarDe(token))) || lista.find(q => !ocup(q)) || lista[0];
}
async function montar(token, montaria) {
  if (!token || !montaria || !podeMexerNoToken(token)) return;
  if (!podeMontar(token, montaria)) {
    avisaNaMesa('♞ ' + nomeVisto(montaria) + ' precisa estar ao lado, livre e ser maior que o cavaleiro.');
    return;
  }
  const h = montariaCusto(token);
  if (h < 0) {
    avisaNaMesa('♞ Montar custa metade do deslocamento (' + textoEmMetros(deslocamentoDe(token).v / 2) + ') e não sobra o bastante neste turno.');
    return;
  }
  if (h) gravaEconomia(token, { mv: (+economiaDe(token).mv || 0) + h });
  token.x = montaria.x;
  token.y = montaria.y;
  const p = salvaDadosDoToken(token, { mont: montaria.id });
  gravaMovimento(token);
  numeroFlutuante(token.id, '♞ Montou', '#f5d7a8');
  await p;
}
async function desmontar(token, opcoes = {}) {
  if (!token || !podeMexerNoToken(token)) return;
  const montaria = montariaDe(token);
  if (!opcoes.cai) {
    const h = montariaCusto(token);
    if (h < 0) {
      avisaNaMesa('♞ Desmontar custa metade do deslocamento (' + textoEmMetros(deslocamentoDe(token).v / 2) + ') e não sobra o bastante neste turno.');
      return;
    }
    if (h) gravaEconomia(token, { mv: (+economiaDe(token).mv || 0) + h });
  }
  const q = montaria ? montariaLivre(token, montaria) : { x: token.x, y: token.y },
    // desmontar no ar não leva ao chão: a altura fica, e o botão Cair resolve a queda
    p = { mont: undefined, alt: (!opcoes.noChao && alturaDe(token)) || undefined },
    cd = [...((token.dados || {}).cond || [])];
  if (opcoes.cai && !cd.includes('caido')) {
    cd.push('caido');
    p.cond = cd;
  }
  token.x = q.x;
  token.y = q.y;
  const pr = salvaDadosDoToken(token, p);
  gravaMovimento(token);
  if (!opcoes.cai) numeroFlutuante(token.id, '♞ Desmontou', '#f5d7a8');
  await pr;
}
async function montariaCai(token, m) {
  const nome = infoDoToken(token).nome,
    mn = infoDoToken(m).nome;
  await desmontar(token, { cai: 1 });
  mostraRolagem({
    label: 'Montaria caiu',
    total: '♞',
    det:
      `${esc(mn)} caiu a 0 PV e ${esc(nome)} foi ao chão (Caído). Com a reação, dá para cair de pé.<br>` +
      `<button class="btn sm pri" data-a="montpe" data-v="${esc(token.id)}"` +
      ` style="margin-top:8px">Cair de pé (reação)</button>`,
    fica: true
  });
}
/* montaria que some do mapa ou cai a 0 PV derruba o cavaleiro (só quem responde por ele grava) */
function montariaVigia() {
  if (!SESSAO || MAPA.v2 === false) return;
  MAPA.montQ = MAPA.montQ || new Set();
  MAPA.toks.forEach(token => {
    const id = token.dados && token.dados.mont;
    if (!id || MAPA.montQ.has(token.id) || !montariaResponde(token)) return;
    const m = MAPA.toks.get(id),
      fim = () => MAPA.montQ.delete(token.id);
    if (!m) {
      MAPA.montQ.add(token.id);
      salvaDadosDoToken(token, { mont: undefined }).finally(fim);
      avisaNaMesa('♞ ' + infoDoToken(token).nome + ' desmontou: a montaria saiu do mapa.');
      return;
    }
    const pv = infoDoToken(m).pv;
    if (pv && pv[1] > 0 && pv[0] <= 0) {
      MAPA.montQ.add(token.id);
      montariaCai(token, m).finally(fim);
    }
  });
}
function montariaPainel(t, pode) {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return cpVeiculoPainel(t, pode);
  return corcelHTML(t, pode) + montariaPainel0(t, pode);
}
function montariaPainel0(token, pode) {
  if (MAPA.v2 === false) return '';
  const montaria = montariaDe(token),
    cv = cavaleiroDe(token);
  if (montaria)
    return (
      `<div class="mpmont">♞ Montado em <b>${esc(nomeVisto(montaria))}</b>` +
      (pode ? `<button class="btn sm" data-a="desmontar" data-v="${esc(token.id)}">Desmontar</button>` : '') +
      `<button class="btn sm ghost" data-a="montsel" data-v="${esc(montaria.id)}">Selecionar montaria</button></div>`
    );
  if (cv)
    return (
      `<div class="mpmont">♞ Levando <b>${esc(nomeVisto(cv))}</b>` +
      `<button class="btn sm ghost" data-a="montsel" data-v="${esc(cv.id)}">Selecionar cavaleiro</button></div>`
    );
  if (!pode) return '';
  const lista = [...MAPA.toks.values()].filter(x => (!x.oculto || SESSAO.souMestre) && podeMontar(token, x));
  return lista.length
    ? `<div class="mpmont">` +
        lista
          .map(x => `<button class="btn sm" data-a="montar" data-v="${esc(token.id)}" data-m="${esc(x.id)}">♞ Montar em ${esc(nomeVisto(x))}</button>`)
          .join('') +
        `</div>`
    : '';
}
/* Encontrar Montaria: cria (ou renova) o corcel ao lado do conjurador. TIPOS_DE_CORCEL fica em 40-ficha/194 (o cartão da ficha usa) */
/* Encontrar Montaria (2024): escolher o tipo do corcel antes de ele surgir */
function corcelTipoHTML(ficha, nivel) {
  return (
    `<h3>♞ Que corcel atende ao chamado?</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 10px">Corcel sobrenatural do ${nivel}º círculo: CA ${10 + nivel},` +
    ` ${5 + 10 * nivel} PV, 18 m de deslocamento${nivel >= 4 ? ' e 18 m de voo' : ''}. Investida: ataque com o seu bônus de` +
    ` magia, 1d8+${nivel} de dano do tipo do corcel. Cada tipo tem uma ação bônus que volta no descanso longo.</p>` +
    `<div class="grid" style="display:grid;gap:8px">` +
    Object.entries(TIPOS_DE_CORCEL)
      .map(
        ([k, x]) =>
          `<button class="btn${ficha.corcelTipo === k ? ' pri' : ''}"` +
          ` style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px" data-a="corceltipo"` +
          ` data-v="${k}" data-l="${nivel}"><b>${x[3]} ${x[0]}</b> · dano ${x[1]}<br>` +
          `<small class="mute">${esc(x[2])}: ${esc(x[4])}</small></button>`
      )
      .join('') +
    `</div>`
  );
}
async function corcelCria(ficha, nivel, tipo) {
  const eu = meuTokenNaCena();
  if (!SESSAO || !eu || MAPA.v2 === false || mesaEhCyberpunk(SESSAO) || !$('#mapa')) return;
  nivel = Math.max(2, +nivel || 2);
  const v14 = ficha.sis === '2014',
    celula = tamanhoDaCelula();
  let ca = v14 ? 11 : 10 + nivel,
    pv = v14 ? 19 : 5 + 10 * nivel;
  if (!v14 && !TIPOS_DE_CORCEL[tipo]) {
    setTimeout(() => abreJanela(corcelTipoHTML(ficha, nivel)), 80);
    return;
  }
  let ex = {};
  if (!v14) {
    let conta = { atk: 0, dc: 10 };
    try {
      const cc = calcula(ficha),
        sp = (ficha.magias || []).find(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim())) || { cls: 'paladino' };
      conta = contaDaMagia(ficha, cc, sp);
    } catch (e) {}
    ex = {
      corTipo: tipo,
      corLv: nivel,
      corAtk: conta.atk,
      corCd: conta.dc,
      corUso: 0,
      voo: nivel >= 4 ? 18 : undefined,
      aqr: { b: conta.atk, d: '1d8+' + nivel, tp: TIPOS_DE_CORCEL[tipo][1], al: 'cac' }
    };
    if (ficha.corcelTipo !== tipo)
      mudaFicha(g => {
        g.corcelTipo = tipo;
      });
  }
  // a ficha completa do corcel (mod/ficha/197): quem clica no token vê CA, atributos, Investida e a ação bônus do tipo
  if (typeof corcelMonstro === 'function') ex.mon = corcelMonstro(ficha, nivel, tipo);
  // personalizado ou com barda e ferraduras (mod/ficha/197): a ficha pronta manda na CA, nos PV e no deslocamento
  const pronta =
    typeof fichaDaMontariaPronta === 'function' ? fichaDaMontariaPronta({ ...ficha, corcelLv: nivel, corcelTipo: tipo || ficha.corcelTipo }, 'corcel') : null;
  if (pronta) {
    ex.mon = pronta;
    ca = +pronta.ca || ca;
    if (((ficha.estabulo || {}).corcel || {}).mon) pv = pvDoMonstro(pronta);
    Object.assign(ex, deslocamentosDaMontaria(pronta.desl)); // mod/mesa/156
  }
  mudaFicha(g => {
    g.corcelLv = nivel; // o cartão Montaria da ficha mostra o corcel do círculo usado
    if (g.montarias) delete g.montarias.corcel; // chamado de novo, o corcel volta inteiro
  });
  const nome = 'Corcel ' + (v14 ? '' : TIPOS_DE_CORCEL[tipo][0] + ' ') + 'de ' + (ficha.nome || 'Paladino'),
    dd = { hp: pv, max: pv, ca, pub: true, corcelDe: ficha.id, montDe: { f: ficha.id, m: 'corcel' }, desl: 18, ...ex },
    x = Math.max(0, Math.min(larguraDoMapa(), eu.x + ((1 + (+corpoDe(eu).tam || 1)) / 2) * celula)),
    y = eu.y;
  const velho = [...MAPA.toks.values()].find(t => t.dados && t.dados.corcelDe === ficha.id && podeMexerNoToken(t));
  if (velho) {
    const q = { x, y, tam: velho.tam };
    encaixaNaGrade(q);
    velho.x = q.x;
    velho.y = q.y;
    gravaMovimento(velho);
    await salvaDadosDoToken(velho, { hp: pv, max: pv, ca, cond: [], ...ex });
    trocaImagemSePrecisar(velho, imagemDoTokenDaMontaria(ficha, 'corcel')); // mod/mesa/156: a da Oficina, a da ficha ou a com armadura
  } else {
    const u = imagemDoTokenDaMontaria(ficha, 'corcel') || imagemGenerica(tokenGenericoN('Cavalo'));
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
function corcelHTML(token, pode) {
  const dados = token.dados || {},
    x = TIPOS_DE_CORCEL[dados.corTipo];
  if (!x) return '';
  return (
    `<div class="mpmont">${x[3]} Corcel ${esc(x[0])} (${+dados.corLv || 2}º) · ataque +${+dados.corAtk || 0},` +
    ` 1d8+${+dados.corLv || 2} ${esc(x[1])}` +
    (pode
      ? `<button class="btn sm" data-a="coracao" data-v="${esc(token.id)}"` +
        (dados.corUso ? ' disabled title="Volta no descanso longo"' : '') +
        `>${esc(x[2])}${dados.corUso ? ' (usado)' : ''}</button>`
      : '') +
    `</div>`
  );
}
function cavaleiroDoCorcel(token) {
  const c = cavaleiroDe(token);
  return (
    c ||
    [...MAPA.toks.values()].find(t => {
      const F_ = t.membro && fichaDoMembro(t.membro);
      return F_ && F_.f && F_.f.id === (token.dados || {}).corcelDe;
    }) ||
    null
  );
}
async function corcelAcao(token) {
  const dados = token.dados || {},
    tipo = dados.corTipo,
    x = TIPOS_DE_CORCEL[tipo];
  if (!x || dados.corUso) return;
  const nivel = +dados.corLv || 2,
    al = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(a => a && a.id !== token.id),
    cav = cavaleiroDoCorcel(token),
    metros = +gradeDoMapa().m || 1.5;
  if (tipo === 'cel') {
    const alvo = al.length === 1 ? al[0] : cav;
    if (!alvo) {
      avisaNaMesa('Marque quem o corcel vai curar (a até 1,5 m).');
      return;
    }
    if (alvo !== cavaleiroDe(token) && quadradosEntre(token, alvo) > 1) {
      avisaNaMesa(infoDoToken(alvo).nome + ' está longe: o Toque Curativo alcança 1,5 m do corcel.');
      return;
    }
    const rolagem = rolaExpressao('2d8+' + nivel);
    await salvaDadosDoToken(token, { corUso: 1 });
    danoAplica(alvo.id, rolagem.total, '', nomeVisto(token), true);
    mostraRolagem({
      label: '✨ Toque Curativo',
      total: '+' + rolagem.total,
      det: esc(infoDoToken(alvo).nome + ' recupera ' + rolagem.total + ' PV (2d8+' + nivel + ').'),
      mudo: true
    });
    return;
  }
  if (tipo === 'dem') {
    if (al.length !== 1) {
      avisaNaMesa('Marque um alvo para o Olhar Funesto (a até 18 m).');
      return;
    }
    const a = al[0];
    if (quadradosEntre(token, a) * metros > 18) {
      avisaNaMesa(infoDoToken(a).nome + ' está a mais de 18 m do corcel.');
      return;
    }
    if (
      await pedeSalvaguarda({
        alvos: [a.id],
        at: 'sab',
        cd: +dados.corCd || 10,
        nome: 'Olhar Funesto',
        cond: ['amedrontado'],
        ef: { src: (cav || token).id, n: 1, q: 'fim', anc: 'src' },
        src: token.id
      })
    )
      salvaDadosDoToken(token, { corUso: 1 });
    return;
  }
  MAPA.feyStep = token.id;
  avisaNaMesa('🌀 Passo Feérico: toque no mapa onde o corcel deve aparecer (até 18 m). Toque no próprio corcel para cancelar.');
}
async function passoDoCorcelFeerico(token, ponto) {
  MAPA.feyStep = null;
  const m2 = +gradeDoMapa().m || 1.5,
    q = { x: Math.max(0, Math.min(larguraDoMapa(), ponto.x)), y: Math.max(0, Math.min(alturaDoMapa(), ponto.y)), tam: token.tam };
  encaixaNaGrade(q);
  const dq = Math.max(Math.abs(q.x - token.x), Math.abs(q.y - token.y)) / tamanhoDaCelula();
  if (dq * m2 > 18 + 0.01) {
    avisaNaMesa('Longe demais: o Passo Feérico vai até 18 m.');
    return;
  }
  token.x = q.x;
  token.y = q.y;
  posicionaToken(token);
  mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  await gravaMovimento(token);
  await salvaDadosDoToken(token, { corUso: 1 });
  const c = cavaleiroDe(token);
  if (c) {
    c.x = token.x;
    c.y = token.y;
    posicionaToken(c);
    gravaMovimento(c);
  }
  numeroFlutuante(token.id, '🌀 Passo Feérico', '#a855f7');
  mandaParaMesa('fx', { tok: token.id, txt: '🌀 Passo Feérico', cor: '#a855f7' });
}
/* amedrontado não chega mais perto de quem causa o medo, se enxerga a criatura */
function medoDe(token, S) {
  if (!condicoesDe(token).includes('amedrontado')) return null;
  for (const e of efeitosDoToken(token)) {
    const s = (e.cond || []).includes('amedrontado') && e.src !== token.id && MAPA.toks.get(e.src);
    if (!s || motivoDeNaoVer(token, s)) continue;
    if (S.some(q => Math.hypot(q[2] - s.x, q[3] - s.y) < Math.hypot(q[0] - s.x, q[1] - s.y) - tamanhoDaCelula() * 0.25)) return s;
  }
  return null;
}
const movimentoDistancia = (token, x0, y0, x1 = token.x, y1 = token.y) => {
  const q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / tamanhoDaCelula(),
    n = Math.abs(q - Math.round(q)) < 0.12 ? Math.round(q) : q;
  return (n * custoDoPasso(token) + terrenoDificilExtra(token, x0, y0, x1, y1)) * (+gradeDoMapa().m || 1.5);
};
async function gravaMovimento(token) {
  posicionaToken(token);
  if (!podeMexerNoToken(token)) return; // o banco recusaria, e os outros veriam o token ir e voltar
  mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  const r = await gravaColunasDoToken(token.id, { x: token.x, y: token.y, atualizado: new Date().toISOString() });
  if (r && r.error) avisaNaMesa('Não foi possível mover: ' + r.error.message);
  levaEngolidos(token); // 162
}
/* o mestre mexe livre no personagem de um jogador, e na montaria dele também */
function deOutroJogador(token) {
  const { membro } = quemLevaNaVez(token) || token;
  return SESSAO.souMestre && !!membro && membro !== usuarioLogado.id;
}
/* até onde o token pode ser arrastado agora, em pixels (Infinity = sem limite) */
function alcanceDoMovimento(token, ja = 0) {
  if (!token || !limiteDeAcoesLigado() || !economiaLigada(token) || !ehAVezDoToken(token) || deOutroJogador(token)) return Infinity;
  const q = Math.max(0, limiteDeMovimento(token) - (+economiaDe(token).mv || 0) - ja) / (+gradeDoMapa().m || 1.5) / custoDoPasso(token);
  return (gradeDoMapa().on && gradeImantada() ? Math.floor(q + 0.02) : q) * tamanhoDaCelula();
}
function caixaDeMovimento(arrasto, token) {
  let elemento = $('#movBox');
  if (!arrasto || !isFinite(arrasto.r)) {
    if (elemento) elemento.remove();
    return;
  }
  const box = $('#mapaToks');
  if (!box) return;
  if (!elemento) {
    elemento = document.createElement('div');
    elemento.id = 'movBox';
    elemento.className = 'movbox';
    box.prepend(elemento);
  }
  const R_ = arrasto.r + (tamanhoDaCelula() * Math.max(1, +token.tam || 1)) / 2;
  elemento.style.cssText = `left:${arrasto.x0 - R_}px;top:${arrasto.y0 - R_}px;width:${2 * R_}px;height:${2 * R_}px`;
}
function perguntaMovimentoInsuficiente(token, limite, lim, ja, V, dash) {
  abreJanela(
    `<h3>👣 ${V.v ? 'Movimento insuficiente' : 'Você não pode se mover'}</h3><p>` +
      (V.v
        ? `Esse caminho gasta <b>${textoEmMetros(limite)}</b>` +
          (condicoesDe(token).includes('caido') ? ' (rastejando custa mais)' : '') +
          (arrastaAlguem(token) ? ' (arrastando alguém custa mais)' : '') +
          ` e restam <b>${textoEmMetros(Math.max(0, lim - ja))}</b>.`
        : `Seu deslocamento é 0: você está <b>${esc(V.mot)}</b>.`) +
      `</p><div style="display:grid;gap:8px">` +
      (dash
        ? `<button class="btn pri" data-a="movok"` +
          ` data-v="dash">🏃 Usar ${mesaEhCyberpunk(SESSAO) ? 'Correr' : 'Disparada'} (gasta a` +
          ` ação${caRapida(token, 'dash') === 'bo' ? ' bônus' : ''})</button>`
        : '') +
      (SESSAO.souMestre || !limiteDeAcoesLigado()
        ? `<button class="btn" data-a="movok" data-v="livre">${SESSAO.souMestre ? '🔓 Liberar este movimento' : 'Mover mesmo assim'}</button>`
        : '') +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* depois de soltar o token: conta o movimento; false = segurou e perguntou */
function movimentoConta(token, x0, y0, P) {
  if (!economiaLigada(token) || !ehAVezDoToken(token)) return true;
  const segmentos = movimentoSegundos(token, x0, y0, P),
    alheio = deOutroJogador(token),
    distancia = segmentos.reduce((a, s) => a + movimentoDistancia(token, ...s), 0);
  if (distancia < 0.05) return true;
  if (!alheio && regraLigada('efx')) {
    const s = medoDe(token, segmentos);
    if (s) {
      const tx = '😨 ' + esc(nomeVisto(token)) + ' está amedrontado por ' + esc(nomeVisto(s)) + ' e não pode se aproximar.';
      avisaNaMesa(tx);
      if (limiteDeAcoesLigado() && !SESSAO.souMestre) {
        token.x = x0;
        token.y = y0;
        posicionaToken(token);
        mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
        return false;
      }
    }
  }
  const economia = economiaDe(token),
    lim = limiteDeMovimento(token),
    ja = +economia.mv || 0,
    ini = economia.x0 == null ? { x0, y0 } : {};
  const oaL = [...new Set(segmentos.flatMap(s => quemTemOportunidade(token, ...s)))],
    cabe =
      alheio ||
      (SESSAO.souMestre && !limiteDeAcoesLigado()) ||
      ja + distancia <= lim + 0.05 ||
      (limiteDeAcoesLigado() && lim - ja > 0.05 && ja + distancia <= lim + (+gradeDoMapa().m || 1.5) * 0.6);
  if (cabe && oaL.length && (!SESSAO.souMestre || token.membro === usuarioLogado.id)) {
    const x = token.x,
      y = token.y;
    token.x = x0;
    token.y = y0;
    posicionaToken(token);
    mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
    COMBATE.mov = { t: token.id, x, y, x0, y0, S: segmentos, d: limiteDeAcoesLigado() ? Math.min(distancia, lim - ja) : distancia };
    abreJanela(
      `<h3>⚡ Isso provoca ataque de oportunidade</h3>` +
        `<p>Você sai do alcance de <b>${oaL.map(E => esc(nomeVisto(E))).join(', ')}</b>, que pode atacar com a reação.</p>` +
        `<div style="display:grid;gap:8px"><button class="btn pri" data-a="movok" data-v="oa">Mover mesmo assim</button>` +
        ((temAcaoSobrando(economia) || caRapida(token, 'des') === 'bo') && !incapacitadoPor(token)
          ? `<button class="btn" data-a="movok"` + ` data-v="des">💨 Desengajar antes (gasta a ação${caRapida(token, 'des') === 'bo' ? ' bônus' : ''})</button>`
          : '') +
        `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
    );
    return false;
  }
  if (
    alheio ||
    (SESSAO.souMestre && !limiteDeAcoesLigado()) ||
    ja + distancia <= lim + 0.05 ||
    (limiteDeAcoesLigado() && lim - ja > 0.05 && ja + distancia <= lim + (+gradeDoMapa().m || 1.5) * 0.6)
  ) {
    const u = limiteDeAcoesLigado() ? Math.min(lim, ja + distancia) : ja + distancia;
    gravaEconomia(token, { mv: u, ...ini });
    numeroFlutuante(token.id, '👣 ' + textoEmMetros(u) + ' de ' + textoEmMetros(lim), ja + distancia > lim + 0.05 ? '#f87171' : '#7dd3fc');
    if (oaL.length) {
      avisaOportunidade(token, oaL);
      gravaEconomia(token, { x0: token.x, y0: token.y, mb: u });
    }
    segmentos.forEach(s => movimentoReage(token, ...s));
    levaPreso(token, token.x - x0, token.y - y0);
    return true;
  }
  const V = deslocamentoDe(token),
    x = token.x,
    y = token.y,
    dash = V.v > 0 && (temAcaoSobrando(economia) || caRapida(token, 'dash') === 'bo') && !incapacitadoPor(token) && ja + distancia <= lim + V.v + 0.05;
  token.x = x0;
  token.y = y0;
  posicionaToken(token);
  mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
  COMBATE.mov = { t: token.id, x, y, x0, y0, S: segmentos, d: distancia };
  perguntaMovimentoInsuficiente(token, distancia, lim, ja, V, dash);
  return false;
}
function ataqueLinha(t, economia) {
  const i = infoDoToken(t),
    ataques = i.f ? ataquesPorAcao(i.f) : null,
    mm = !ataques && i.mon ? ataquesDoMonstro(i.mon) : null,
    n = ataques ? ataques.n : mm ? mm.n : 0;
  if (!n || n > 20) return '';
  const r = (+economia.atq || 0) + (temAcaoSobrando(economia) ? n : 0),
    tot = Math.max(n, r),
    pode = t.membro === usuarioLogado.id;
  return (
    `<div class="atkp" title="Ataques que ainda pode fazer neste turno com a ação"><span>Ataques ${r}/${tot}</span>` +
    (tot <= 8 ? Array.from({ length: tot }, (_, k) => `<i class="${k < r ? '' : 'g'}"></i>`).join('') : '') +
    (pode
      ? `<button class="x" data-a="natk" title="Corrigir a quantidade de ataques" aria-label="Corrigir a quantidade de ataques"` +
        ` style="font-size:12px">✎</button>`
      : '') +
    (ataques && ataques.de ? `<small class="mute">${esc(ataques.de)}</small>` : '') +
    (ataques && ataques.bo.length && !economia.bo
      ? `<small class="mute">✦ Com a ação bônus: ${esc(ataques.bo.map(b => b.n + (b.q > 1 ? ' (' + b.q + ')' : '')).join(', '))}</small>`
      : '') +
    (economia.rai && economia.rai.q > 0 ? `<small>✨ ${esc(economia.rai.n)}: ${economia.rai.q} raio(s) restante(s)</small>` : '') +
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
function cpEcoHTML(token, souMestre) {
  const mv = ehAVezDoToken(token),
    economia = economiaDe(token),
    lim = limiteDeMovimento(token),
    deslocamento = deslocamentoDe(token),
    resta = Math.max(0, lim - (+economia.mv || 0)),
    pct = lim ? Math.max(0, Math.min(100, (resta / lim) * 100)) : 0,
    acOk = temAcaoSobrando(economia);
  const botao = (v, n, tt) => `<button class="btn sm" data-a="ecoac" data-v="${v}" data-id="${esc(token.id)}" title="${tt}">${n}</button>`;
  return (
    `<div class="ecob cpeco">` +
    (souMestre || token.membro !== usuarioLogado.id ? `<div class="cpecot">Turno de ${esc(infoDoToken(token).nome)}</div>` : '') +
    `\n <div class="ecol">` +
    `<button class="ecoc${acOk ? '' : ' us'}" data-a="ecotog" data-v="ac" data-id="${esc(token.id)}"` +
    ` aria-pressed="${!acOk}" title="` +
    (acOk ? 'Disponível. Toque para marcar como usada' : 'Usada. Toque para devolver') +
    `">⚔ Ação</button>` +
    `<button class="btn sm${acOk || +economia.atq > 0 ? ' pri' : ''}"` +
    ` data-a="cpatq"${acOk || +economia.atq > 0 ? '' : ' disabled'}>🎯` +
    ` Atacar${+economia.atq > 0 ? ' (mais ' + economia.atq + ')' : ''}</button></div>\n ` +
    (mv
      ? `<div class="ecom" title="${esc(deslocamento.mot)}"><span>👣 ${textoEmMetros(resta)} de ${textoEmMetros(lim)}</span><i>` +
        `<b style="width:${pct}%"></b></i></div>` +
        (deslocamento.mot ? `<div class="cpecot" style="margin:4px 0 0">${esc(deslocamento.mot)}</div>` : '') +
        `\n <div class="ecog">` +
        (acOk ? botao('dash', '🏃 Correr', 'Gasta a ação para ter mais uma ação de movimento') : '') +
        (acOk && token.membro === usuarioLogado.id
          ? botao(
              'estab',
              '➕ Estabilizar',
              'Gasta a ação: TEC + Primeiros Socorros (ou Medicamentos) contra DV 10, 13 ou 15, num alvo marcado a 2 m ou em você'
            )
          : '') +
        (acOk && token.membro === usuarioLogado.id && cpRecargaArma(token)
          ? botao('rec', '🎒 Recarregar', 'Gasta a ação para recarregar ' + esc(cpRecargaArma(token).n || 'a arma'))
          : '') +
        (condicoesDe(token).includes('caido') ? botao('lev', '⬆ Levantar', 'Gasta a ação para se levantar') : '') +
        ((+economia.mv || 0) > (+economia.mb || 0) && economia.x0 != null ? botao('volta', '⟲ Refazer', 'Volta para onde o turno começou') : '') +
        `</div>`
      : '') +
    `</div>`
  );
}
/* ações bônus de classe no painel do turno: Mira Firme (ladino 3), Defesa Paciente e Passo do Vento (monge 2) */
function economiaClasseHTML(t, botao) {
  const ficha = infoDoToken(t).f;
  if (!ficha || mesaEhCyberpunk(SESSAO)) return '';
  let html = '';
  if (ficha.sis !== '2014' && nivelNaClasse(ficha, 'ladino') >= 5)
    html += botao('ardil', '🎯 Golpe Ardiloso', 'Depois de acertar com o Ataque Furtivo: troque 1d6 do dano por Veneno, Derrubar ou Recuar');
  if (nivelNaClasse(ficha, 'ladino') >= 3)
    html += botao('mira', '🎯 Mira Firme', 'Ação bônus, sem ter se movido: vantagem no próximo ataque deste turno; deslocamento 0 até o fim do turno');
  if (nivelNaClasse(ficha, 'monge') >= 2) {
    const k = ficha.sis === '2014' ? 'ki' : 'foco';
    html +=
      botao(
        'paci',
        '🛡 Defesa Paciente',
        'Ação bônus, 1 ponto de ' + (k === 'ki' ? 'ki' : 'foco') + ': Esquivar' + (ficha.sis === '2014' ? '' : ' e Desengajar')
      ) + botao('vento', '💨 Passo do Vento', 'Ação bônus, 1 ponto de ' + (k === 'ki' ? 'ki' : 'foco') + ': Disparada e Desengajar, salto dobrado');
    if (/mao$/.test(subclasseDe(ficha, 'monge')) && nivelNaClasse(ficha, 'monge') >= 3)
      html += botao('maoab', '✋ Mão Aberta', 'Depois de acertar com a Rajada de Golpes: Empurrar, Derrubar ou Confundir');
  }
  return html;
}
/* o único alvo marcado, ou o pedido para marcar */
function fraseDoAlvoMarcado(token) {
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(x => x && x.id !== token.id);
  return alvos.length === 1 ? ' Alvo: ' + esc(nomeVisto(alvos[0])) + '.' : ' Marque o alvo no mapa.';
}
/* janela em que se escolhe o efeito: opcoes = [valor, texto] */
function janelaDeEfeitoDaClasse(acao, titulo, texto, token, opcoes) {
  const botao = ([valor, nome]) => `<button class="btn" data-a="${acao}" data-v="${valor}" data-id="${esc(token.id)}">${nome}</button>`;
  abreJanela(
    `<h3>${titulo}</h3><p class="mute" style="font-size:13px;margin:0 0 10px">${texto}${fraseDoAlvoMarcado(token)}</p>` +
      `<div style="display:grid;gap:8px">${opcoes.map(botao).join('')}</div>`
  );
}
function golpeArdiloso(ficha, token) {
  const contas = calcula(ficha);
  janelaDeEfeitoDaClasse('ardil', '🎯 Golpe Ardiloso', `Tire 1d6 do Ataque Furtivo. CD ${8 + contas.m.des + contas.pb}.`, token, [
    ['ven', 'Veneno · CON ou Envenenado por 1 minuto'],
    ['der', 'Derrubar · DES ou Caído (Grande ou menor)'],
    ['rec', 'Recuar · mova metade do deslocamento sem provocar']
  ]);
}
function tecnicaDaMaoAberta(ficha, token) {
  const contas = calcula(ficha);
  const cd = 8 + contas.m.sab + contas.pb;
  janelaDeEfeitoDaClasse('maoab', '✋ Técnica da Mão Aberta', `Para quem você acertou com a Rajada de Golpes. CD ${cd}.`, token, [
    ['emp', 'Empurrar · FOR ou é empurrado até 4,5 m'],
    ['der', 'Derrubar · DES ou Caído'],
    [
      'con',
      ficha.sis === '2014'
        ? 'Sem reações · não pode usar reações até o fim do seu próximo turno'
        : 'Confundir · sem ataques de oportunidade até o começo do próximo turno dele'
    ]
  ]);
}
function miraFirme(ficha, token) {
  if (+economiaDe(token).mv > 0) {
    avisaNaMesa('Mira Firme só antes de se mover neste turno.');
    return;
  }
  const mira = gasto => {
    gastaAcao(gasto, token);
    pedeCondicoes([token.id], [], 'Mira Firme', { src: token.id, aa: 1, atk: 2, vel0: 1, n: 1, q: 'fim', anc: 'src', ja: 1 });
    desenhaIniciativa();
  };
  pedeAcao('bo', mira, { src: token });
}
/* Monge: Defesa Paciente e Passo do Vento gastam 1 ponto e a ação bônus */
function gastaPontoDoMonge(ficha, token, usa) {
  const recurso = ficha.sis === '2014' ? 'ki' : 'foco';
  const pontos = recursosDaFicha(ficha, calcula(ficha)).find(x => x.id === recurso);
  if (!pontos || pontos.max - (+(ficha.res || {})[recurso] || 0) <= 0) {
    avisaNaMesa('Sem pontos de ' + recurso + '.');
    return;
  }
  const gasta = gasto => {
    gastaAcao(gasto, token);
    mudaFicha(f => {
      f.res = f.res || {};
      f.res[recurso] = (+f.res[recurso] || 0) + 1;
    });
    usa();
    desenhaIniciativa();
  };
  pedeAcao('bo', gasta, { src: token });
}
function defesaPaciente(ficha, token) {
  const v14 = ficha.sis === '2014';
  gastaPontoDoMonge(ficha, token, () => {
    gravaEconomia(token, { esq: 1, ...(v14 ? {} : { des: 1 }) });
    focoElevado(ficha, token, 'paci'); // mod/ficha/243
    avisaNaMesa('🛡 Defesa Paciente: ' + infoDoToken(token).nome + ' está esquivando' + (v14 ? '' : ' e desengajado') + '.');
  });
}
function passoDoVento(ficha, token) {
  const disparadas = +economiaDe(token).dx || 0;
  gastaPontoDoMonge(ficha, token, () => {
    gravaEconomia(token, { dx: disparadas + 1, des: 1 });
    reacoesAoDesengajar(token);
    focoElevado(ficha, token, 'vento'); // mod/ficha/243
    avisaNaMesa('💨 Passo do Vento: ' + infoDoToken(token).nome + ' em disparada e desengajado.');
  });
}
const ACOES_DE_CLASSE_NO_TURNO = { ardil: golpeArdiloso, maoab: tecnicaDaMaoAberta, mira: miraFirme, paci: defesaPaciente, vento: passoDoVento };
/* botões de classe do painel de turno; true se a ação é uma delas */
function economiaClasse(token, acao) {
  const ficha = token.membro === usuarioLogado.id ? minhaFicha() : null;
  const faz = ACOES_DE_CLASSE_NO_TURNO[acao];
  if (!ficha || !faz) return false;
  faz(ficha, token);
  return true;
}
/* quanto ainda anda e as ações do turno */
function movimentoEAcoesHTML(token, economia, lim, V, resta, pct, botao) {
  const montaria = montariaDe(token),
    andou = montaria ? economiaDe(montaria) : economia;
  const filtro = filtroDeAcao(token); // com um filtro ligado, só o que gasta a ação do personagem
  const daMontaria = (acao, nome, dica) =>
    filtro ? '' : `<button class="btn sm" data-a="ecoac" data-v="${acao}" data-id="${esc(montaria.id)}" title="${dica}">${nome}</button>`;
  return (
    (montaria ? `<div class="mute" style="font-size:12px;margin-top:4px">♞ Montado em ${esc(nomeVisto(montaria))}: quem anda é a montaria.</div>` : '') +
    `<div class="ecom" title="${esc(V.mot)}"><span>👣 ${textoEmMetros(resta)} de ${textoEmMetros(lim)}</span><i>` +
    `<b style="width:${pct}%"></b></i></div>` +
    (V.mot ? `<div class="mute" style="font-size:12px">Deslocamento reduzido: ${esc(V.mot)}</div>` : '') +
    `\n <div class="ecog">` +
    (montaria
      ? daMontaria('dash', '♞ Disparada', 'Ação da montaria: dobra o movimento dela neste turno. A sua ação continua livre') +
        daMontaria('des', '♞ Desengajar', 'Ação da montaria: andar não provoca ataques de oportunidade')
      : botao('dash', '🏃 Disparada', 'Dobra o movimento deste turno')) +
    botao('esq', '🛡 Esquivar', 'Ataques contra você têm desvantagem e você tem vantagem em salvaguardas de Destreza até o seu próximo turno') +
    (montaria ? '' : botao('des', '💨 Desengajar', 'Seu movimento não provoca ataques de oportunidade neste turno')) +
    botao('prep', '⏳ Preparar', 'Escolhe um gatilho e o que fazer com a reação quando ele acontecer') +
    botao('aga', '✊ Agarrar', 'Agarra, derruba ou empurra um inimigo ao alcance. Conta como um ataque') +
    botao('aju', '🤝 Ajudar', 'O próximo ataque de um aliado contra um inimigo ao seu lado tem vantagem') +
    botao('esc', '🙈 Esconder', 'Rola Furtividade para sumir da vista dos inimigos') +
    economiaClasseHTML(token, botao) +
    (condicoesDe(token).includes('agarrado') ? botao('sol', '🔓 Soltar-se', 'Tenta escapar de quem agarrou') : '') +
    (condicoesDe(token).includes('caido') ? botao('lev', '⬆ Levantar', 'Gasta metade do deslocamento') : '') +
    ((+andou.mv || 0) > (+andou.mb || 0) && andou.x0 != null
      ? montaria
        ? daMontaria('volta', '⟲ Refazer', 'A montaria volta para onde o turno começou')
        : botao('volta', '⟲ Refazer', 'Volta para onde o turno começou')
      : '') +
    `</div>`
  );
}
/* grupo de criaturas na mesma vez: escolhe qual está agindo */
function grupoDaVezHTML(GR, t) {
  return (
    `<div class="chips" role="group" aria-label="Criaturas do grupo" style="margin-bottom:6px">` +
    GR.map(
      x =>
        `<button class="chip${x.id === t.id ? ' on' : ''}" data-a="veztok" data-v="${esc(x.id)}"` +
        ` aria-pressed="${x.id === t.id}"` +
        ` style="min-height:32px;font-size:13px${estaDePe(x) ? '' : ';opacity:.45'}">${esc(infoDoToken(x).nome)}` +
        (estaDePe(x) ? (temAcaoSobrando(economiaDe(x)) ? '' : ' ✓') : ' 💀') +
        `</button>`
    ).join('') +
    `</div>`
  );
}
function economiaHTML() {
  if (!SESSAO || !iniciativaLigada() || !regraLigada('eco') || MAPA.v2 === false) return '';
  const souMestre = SESSAO.souMestre,
    I = objetoDaIniciativa(),
    ev = OBJETOS_DA_MESA.m.get(I.dados.vez);
  // quem joga também escolhe entre o seu personagem e a montaria que não está montando
  const daVez = ev ? tokensDaEntrada(ev).filter(x => !cavaleiroDe(x)) : [],
    grupo = souMestre ? daVez : daVez.filter(x => x.dono === usuarioLogado.id),
    token = souMestre
      ? grupo.find(x => x.id === MAPA.vezTok && estaDePe(x)) || grupo.find(estaDePe) || grupo[0]
      : grupo.find(x => x.id === MAPA.vezTok) || grupo[0] || meuTokenNaCena();
  if (!token || !idDoTurnoAtual(token)) return '';
  if (mesaEhCyberpunk(SESSAO)) return cpEcoHTML(token, souMestre);
  const mv = ehAVezDoToken(token),
    economia = economiaDe(token),
    anda = montariaDe(token) || token, // montado, quem gasta movimento é a montaria
    lim = limiteDeMovimento(anda),
    inc = motivoDeNaoAgir(token),
    deslocamento = deslocamentoDe(anda);
  const resta = Math.max(0, lim - (+economiaDe(anda).mv || 0)),
    pct = lim ? Math.max(0, Math.min(100, (resta / lim) * 100)) : 0,
    ac = (+economia.acx || 0) + 1 - (+economia.ac || 0);
  const choque = condicoesDe(token).includes('chocado');
  const filtro = filtroDeAcao(token);
  const botao = (v, n, tt) => `<button class="btn sm" data-a="ecoac" data-v="${v}" data-id="${esc(token.id)}" title="${tt}">${n}</button>`;
  const botaoFiltrado = (v, n, tt) => (!filtro || tempoDaAcaoDoTurno(token, v) === filtro ? botao(v, n, tt) : '');
  const daFicha = filtro ? opcoesDaFichaHTML(token, filtro) : ataquesNoPainelHTML(token);
  const escolhas = (!filtro || filtro === 'ac' ? ataqueLinha(token, economia) : '') + daFicha + turnoDoMonstroHTML(token, filtro);
  return (
    `<div class="ecob${filtro ? ' filtrando' : ''}">${grupo.length > 1 ? grupoDaVezHTML(grupo, token) : ''}` +
    (souMestre || token.membro !== usuarioLogado.id
      ? `<div class="mute" style="font-size:12px;margin-bottom:4px">Ações de ${esc(infoDoToken(token).nome)}</div>`
      : '') +
    (inc ? `<div style="font-size:13px;color:#f87171;margin-bottom:4px">🚫 ${nomeDaCondicao(inc)}: não pode agir.</div>` : '') +
    `\n ` +
    (choque ? `<div style="font-size:13px;color:#38bdf8;margin-bottom:4px">⚡ Chocado: só a ação ou só a ação bônus, sem reações.</div>` : '') +
    `<div class="ecol">${botaoDoFiltro(token, economia, 'ac', ac > 1 ? '⚔ Ação ×' + ac : '⚔ Ação')}${botaoDoFiltro(token, economia, 'bo', '✦ Bônus')}` +
    botaoDoFiltro(token, economia, 're', reacaoDobradaSw(token) ? '⚡ Reação ×2' : '⚡ Reação') +
    `</div>${filtro ? topoDoFiltroHTML(token, economia, filtro, mv) : ''}\n ` +
    (mv || filtro === 're' ? escolhas : filtro ? `<fieldset class="filtroEspera" disabled>${escolhas}</fieldset>` : '') +
    `${souMestre && mv && !filtro ? monstroEspecieHTML(token) : ''}\n ` +
    (mv ? movimentoEAcoesHTML(token, economia, lim, deslocamento, resta, pct, botaoFiltrado) : '') +
    `\n ` +
    (economia.prep && economia.prep.r && podeMexerNoToken(token)
      ? `<div class="prepl"><span>⏳ <b>Preparado:</b> ${esc(preparadaTexto(economia.prep))}</span>` +
        `<span class="row" style="gap:6px">` +
        (economia.re ? '' : botao('solta', '⚡ Soltar agora', 'Use quando o gatilho acontecer e o site não perceber')) +
        `${botao('prepx', 'Desistir', 'Perde a ação preparada')}</span></div>`
      : '') +
    `\n ` +
    (economia.esq || economia.des || economia.dx || economia.opx
      ? `<div class="mute" style="font-size:12px;margin-top:4px">` +
        [
          economia.esq && '🛡 Esquivando',
          economia.des && '↩ Desengajado',
          economia.dx && '🏃 Em disparada',
          economia.opx && '⚔ Postura defensiva: ' + economia.opx + ' ataque(s) de oportunidade a mais'
        ]
          .filter(Boolean)
          .join(' · ') +
        `</div>`
      : '') +
    `\n ` +
    (efeitosDoToken(token).length
      ? `<div style="font-size:12px;margin-top:5px">` +
        efeitosDoToken(token)
          .map(x => `⏱ ${esc(x.n)} <span class="mute">(${esc(efeitoResta(x))})</span>`)
          .join('<br>') +
        `</div>`
      : '') +
    `</div>`
  );
}
