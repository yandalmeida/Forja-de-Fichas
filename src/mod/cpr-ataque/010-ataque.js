/* ================= ATAQUE DO COMBATE DE CYBERPUNK RED =================
   A janela de ataque (arma, modo, alvo, mira, supressão, granada) e a rolagem do atacante. Módulo baixado quando a mesa de Cyberpunk
   abre (ou no primeiro ataque); o resto do combate (defesa, dano, iniciativa) continua no app, em 90-cyberpunk/040. */

/* visibilidade do alvo: quem tem o ciberóptico Luz Baixa / Infravermelho / UV ignora a penalidade */
const CP_VISIBILIDADE = { pouca: 'pouca luz', escuro: 'escuro, fumaça ou névoa' };
function cpVisibilidadeSelectHTML() {
  return `<label class="cpatqw cpatqc">Visibilidade<select id="cpq-vis"><option value="">Boa</option>
  <option value="pouca">Pouca luz ou noite (−1)</option><option value="escuro">Escuro, fumaça ou névoa (−4)</option></select></label>`;
}
/* tiro mirado (livro p. 169): −8 no ataque, só tiro único, uma vez por Ação. Item na mão e perna usam a armadura do corpo. */
const CP_MIRA_TERMO = { cabeca: 'mirando na cabeça', mao: 'mirando no item da mão', perna: 'mirando na perna' };
function cpMiraSelectHTML() {
  return `<label class="cpatqw cpatqc">Tiro mirado (−8)<select id="cpq-mira"><option value="">Não mirar</option>
  <option value="cabeca">Cabeça: o dano que passar do PB dobra</option>
  <option value="mao">Item na mão: se passar 1 de dano, larga o item</option>
  <option value="perna">Perna: se passar 1 de dano, Perna Quebrada</option></select></label>`;
}

/* agarramento (90-cyberpunk/070): Agarrar o alvo marcado, ou, se já o agarra, Estrangular, Derrubar ou Soltar */
function cpAgarraBotoesHTML(ficha, alvo) {
  const agarra = MAPA.cpAgarra;
  const tco = cpCalcula(ficha).at.tco;
  if (agarra && agarra.alvo === alvo.id)
    return `<div class="row cpatqb cpagarra"><span class="mute" style="font-size:13px">Agarrando ${esc(nomeVisto(alvo))} (−2 em tudo):</span>
    <button class="btn sm" data-a="cpEstrangular" title="Dano igual à TCO direto nos PV">✋ Estrangular (${tco})</button>
    <button class="btn sm" data-a="cpDerrubar" title="Dano igual à TCO direto nos PV; acaba o agarramento">⬇ Derrubar (${tco})</button>
    <button class="btn sm ghost" data-a="cpAgarraSoltar">Soltar</button></div>`;
  return (
    `<div class="row cpatqb cpagarra"><button class="btn sm ghost" data-a="cpAgarrar" title="DES + Briga + 1d10 dos dois lados; precisa de` +
    ` uma mão livre">✋ Agarrar</button></div>`
  );
}

let cpTemSupressao = false;
function cpEscolhaDaArmaHTML(pre, pnj, W0, armas) {
  const A = pnj
    ? W0
    : (() => {
        const x = armas.find(([i]) => pre && +pre.i === i) || armas[0];
        return x && x[1];
      })();
  if (!A) return '';
  const tp = pnj ? A.tp : cpArmaTipo(A),
    M = cpModosDeDisparo(A, tp);
  cpTemSupressao = M.some(m => m[0] === 'sup');
  return cpEhArmaDeArea(tp)
    ? '<p class="cpnota">💥 Explosivo: acerta todos numa área de 10 × 10 m (5 × 5 quadrados) ' +
        'em volta do alvo. Dano rolado uma vez; quem tem REF 8 ou mais pode esquivar. Se errar, ' +
        'cai em outro ponto perto do alvo.' +
        (tp === 'arremesso' ? ' Arremesso: DES + Atletismo, até 25 m.' : '') +
        '</p>' +
        (tp === 'granada' && !pnj ? cpGranSelecionadoHTML() : '')
    : M.length
      ? `<label class="cpatqw">Modo de disparo<select id="cpq-m"><option value="">Tiro normal</option>` +
        M.map(m => `<option value="${m[0]}">${m[1]}</option>`).join('') +
        `</select></label>`
      : '';
}
function linhaDoAlvoHTML(src, chips, alvo) {
  const cv = cpCoberturaEntre(src, alvo);
  return (
    `<li><div class="cpalvo"><b>${esc(infoDoToken(alvo).nome)}</b><span class="cpdist">${cpMetros(src, alvo)} m</span>` +
    `</div><div class="cpatqd">${chips(alvo)}` +
    (cpEhCobertura(alvo)
      ? `<span class="cpdvc cob">` +
        (alvo.dados.veic
          ? `Veículo: ${+alvo.dados.hp || 0}/${+alvo.dados.max || 0} PDE, não esquiva; mire num ponto fraco (−8) para dobrar o dano`
          : `🧱 Cobertura: ${+alvo.dados.hp || 0}/${+alvo.dados.max || 0} PV, não esquiva`) +
        `</span>`
      : '') +
    (cv
      ? `<span class="cpdvc cob">🧱 Atrás de ${esc(infoDoToken(cv).nome)} (${+cv.dados.hp || 0} PV): tiro à distância acerta a cobertura; explosivo` +
        ` só passa se a destruir</span>`
      : '') +
    `</div></li>`
  );
}
function cpJanelaDeAtaqueHTML(pre) {
  cpTemSupressao = false;
  if (MAPA.cpFonte && (!pre || pre.i != null)) MAPA.cpFonte = null;
  /* abrir um ataque comum desfaz o atirador pela NET */ const src = cpQuemAtaca(),
    ficha = minhaFicha(),
    alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && (!src || t.id !== src.id));
  if (!src)
    return (
      `<h3>🎯 Atacar</h3><p>` +
      (SESSAO.souMestre
        ? 'Selecione no mapa o token do PNJ que vai atacar (ou ponha o seu token).'
        : 'Ponha o seu token no mapa primeiro (Tokens → Meu token).') +
      `</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
    );
  const rede = cpPelaNet(src),
    pnj = !src.membro,
    WS = pnj ? (src.dados || {}).armas || [] : [],
    W0 = WS[pre && pre.w != null ? pre.w : 0] || null,
    armas = pnj
      ? []
      : ficha && ehCpr(ficha)
        ? [
            ...ficha.cp.armas.map((a, i) => [i, a]),
            [-1, { n: 'Briga (desarmado)', per: 'briga', dano: cpBrigaDano(ficha) }],
            ...cpArmasDoVeiculo(src),
            ...cpGranadasComoArmas(ficha)
          ]
        : [];
  const perto = t => quadradosEntre(src, t) <= 1,
    dvTx = (tp, alvo) =>
      CP_CORPO_A_CORPO[tp]
        ? perto(alvo)
          ? 'Evasão'
          : 'longe'
        : CP_DV_POR_ALCANCE[tp]
          ? cpDvDoAlcance(tp, cpMetros(src, alvo))
            ? 'DV ' + cpDvDoAlcance(tp, cpMetros(src, alvo))
            : 'fora de alcance'
          : '',
    tps = [...new Set(armas.map(([i, a]) => cpArmaTipo(a)))],
    um = alvos.length === 1 ? alvos[0] : null;
  const chips = alvo =>
    pnj
      ? `<span class="cpdvc">DV conforme o tipo</span>${perto(alvo) ? '<span class="cpdvc cc">Corpo a corpo: defensor rola Evasão</span>' : ''}`
      : tps
          .filter(tp => CP_DV_POR_ALCANCE[tp])
          .map(tp => {
            const dv = cpDvDoAlcance(tp, cpMetros(src, alvo));
            return `<span class="cpdvc${dv ? '' : ' fora'}">${CP_DV_POR_ALCANCE[tp][0]} <b>${dv ? 'DV ' + dv : 'fora de alcance'}</b></span>`;
          })
          .join('') +
        (tps.some(tp => CP_CORPO_A_CORPO[tp])
          ? `<span class="cpdvc cc">${perto(alvo) ? 'Corpo a corpo: defensor rola Evasão' : 'Corpo a corpo: só a 2 m'}</span>`
          : '');
  const alvoTx = alvos.length
    ? alvos
        .map(alvo => {
          return linhaDoAlvoHTML(src, chips, alvo);
        })
        .join('')
    : '';
  return (
    `<div id="cpatqm"><h3>🎯 Atacar com ${esc(infoDoToken(src).nome)}</h3>
 ` +
    (alvos.length
      ? `<div class="cpatqh">Alvo${alvos.length > 1 ? 's' : ''}</div><ul class="cpatqa">${alvoTx}</ul>`
      : '<div class="info" style="margin:0 0 10px">Marque o alvo no mapa primeiro: toque no token e use 🎯.</div>') +
    `
 ` +
    `${rede ? cpRedeArmasHTML(src, WS, W0, ficha) : pnj && WS.length ? `<label class="cpatqw">Arma do PNJ<select id="cpq-w">` + WS.map((w, i) => `<option value="${i}"${W0 === w ? ' selected' : ''}>${esc(w.n)} · ${esc(w.dano)} · base ${w.base}${w.cap ? ' · ' + (+w.mun || 0) + '/' + w.cap : ''}</option>`).join('') + `<option value="-1"${pre && pre.w === -1 ? ' selected' : ''}>Outra (preencher abaixo)</option></select>` + `</label>` : ''}
` +
    ` ` +
    (pnj
      ? `<div class="cpof"${rede ? ' hidden' : ''}><label>Arma<input id="cpq-n" value="${esc(W0 ? W0.n : (pre && pre.n) || '')}" placeholder="Ex.:` +
        ` Pistola pesada"></label><label>Tipo<select id="cpq-t">` +
        Object.entries(CP_DV_POR_ALCANCE)
          .map(([k, v]) => `<option value="${k}"${W0 && W0.tp === k ? ' selected' : ''}>${v[0]}${um ? ' · ' + dvTx(k, um) : ''}</option>`)
          .join('') +
        Object.entries(CP_CORPO_A_CORPO)
          .map(([k, v]) => `<option value="${k}"${W0 && W0.tp === k ? ' selected' : ''}>${v[0]}${um ? ' · ' + dvTx(k, um) : ''}</option>`)
          .join('') +
        `</select></label>
  <label>Base de ataque <small>REF ou DES + perícia</small><input id="cpq-b" type="number" inputmode="numeric" value="` +
        `${esc(String(W0 ? W0.base : (src.dados || {}).atq || 12))}"></label><label>Dano<input id="cpq-d" value="` +
        `${esc(W0 ? W0.dano : (src.dados || {}).dano || '3d6')}" placeholder="3d6"></label></div>`
      : armas.length
        ? `<label class="cpatqw">Arma<select id="cpq-i">` +
          armas
            .map(
              ([i, a]) =>
                `<option value="${i}"${pre && +pre.i === i ? ' selected' : ''}>${esc(a.n || 'Arma')}${a.dano ? ' · ' + esc(a.dano) : ''}` +
                `${a.cap ? ' · ' + (+a.mun || 0) + '/' + a.cap : ''}` +
                (um && dvTx(cpArmaTipo(a), um) ? ' · ' + dvTx(cpArmaTipo(a), um) : '') +
                `</option>`
            )
            .join('') +
          `</select></label>`
        : '<p>Escolha o seu personagem de Cyberpunk na aba Mesa.</p>') +
    `
 ` +
    (!pnj && ficha && ehCpr(ficha) && ficha.cp.at.sor - ficha.cp.sorUsada > 0
      ? `<label class="cpatqw">Gastar Sorte <small>+1 no ataque por ponto · tem ${ficha.cp.at.sor - ficha.cp.sorUsada}</small>` +
        `<input id="cpq-s" type="number" inputmode="numeric" min="0" max="${ficha.cp.at.sor - ficha.cp.sorUsada}" value="0">` +
        `</label>`
      : '') +
    `
` +
    `${(() => cpEscolhaDaArmaHTML(pre, pnj, W0, armas))()}` +
    `${pnj ? cpGranSelecionadoHTML(true) : ''}
 ` +
    `${um && um.dados && um.dados.veic ? '<label class="cpchk cpatqc"><input type="checkbox" id="cpq-cab"><span>Mirar num ponto ' + 'fraco <small>−8 no ataque; o dano no veículo é dobrado</small></span></label>' : cpMiraSelectHTML()}
` +
    ` ${cpVisibilidadeSelectHTML()}
 ` +
    (pnj && src.dados && src.dados.veic
      ? `<button class="btn" data-a="cpVeicBate"${alvos.length ? '' : ' disabled'}>💥 Bater nos alvos marcados (6d6 em todos)</button>`
      : '') +
    `
 ${!pnj && ficha && ehCpr(ficha) && um ? cpAgarraBotoesHTML(ficha, um) : ''}
 <div class="row cpatqb">` +
    (!pnj && ficha && ehCpr(ficha) && um
      ? '<button class="btn ghost" data-a="cpEncarada" title="FRI + Reputação + 1d10 dos dois ' + 'lados">👁 Encarada</button>'
      : '') +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="cpAtqVai"` +
    ((alvos.length || cpTemSupressao) && (pnj || armas.length) ? '' : ' disabled') +
    `>🎯 Rolar ataque</button></div></div>`
  );
}
function cpAlvoNoAlcance(src, modo, arma, dvDe, alvo) {
  const m = cpMetros(src, alvo),
    cc = !!CP_CORPO_A_CORPO[arma.tp];
  if (cc && quadradosEntre(src, alvo) > 1) {
    avisaNaMesa(infoDoToken(alvo).nome + ' está a ' + m + ' m: corpo a corpo só alcança 2 m.');
    return false;
  }
  if (!cc && !dvDe(alvo)) {
    avisaNaMesa(
      infoDoToken(alvo).nome +
        ' está fora do alcance' +
        (modo === 'exp'
          ? ' da cápsula expansiva (6 m)'
          : modo === 'auto'
            ? ' do fogo automático'
            : arma.tp === 'arremesso'
              ? ' do arremesso (25 m)'
              : ' da ' + arma.n) +
        ' (' +
        m +
        ' m).'
    );
    return false;
  }
  return true;
}
/* o ataque em si: rola uma vez por alvo e grava o pedido */
async function cpFazAtaque() {
  const src = cpQuemAtaca();
  let alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && src && t.id !== src.id);
  if (!src || (!alvos.length && ($('#cpq-m') || {}).value !== 'sup')) return;
  const modo = ($('#cpq-m') || {}).value || '',
    rajada = modo === 'auto' || modo === 'sup';
  /* um ataque acerta um alvo só; a cápsula expansiva acerta todos os marcados a 6 m; supressão não precisa de alvo */
  if (alvos.length > 1 && modo !== 'exp') {
    avisaNaMesa('Um ataque vai em um alvo só: atacando ' + infoDoToken(alvos[0]).nome + '.');
    alvos = alvos.slice(0, 1);
  }
  /* tiro mirado (−8): cabeça, item na mão ou perna; no veículo, a caixa do ponto fraco conta como cabeça */
  const mira = ($('#cpq-mira') || {}).value || (($('#cpq-cab') || {}).checked ? 'cabeca' : '');
  const cab = mira === 'cabeca';
  let arma,
    base,
    termos,
    gasta = null,
    mun = null,
    semImp = false,
    armaDaFicha = null,
    fichaQueAtaca = null;
  if (cpPelaNet(src)) {
    const r = cpRedeResolve(src, rajada);
    if (!r) return;
    ({ arma, base, termos, gasta, mun } = r);
  } else if (!src.membro) {
    const dados = src.dados || {},
      wi = $('#cpq-w') ? +$('#cpq-w').value : -1,
      W = wi >= 0 ? (dados.armas || [])[wi] : null,
      valor = $('#cpq-t').value,
      d = ($('#cpq-d').value || '').trim() || '3d6',
      b = rajada && dados.aut ? +dados.aut : Math.round(+$('#cpq-b').value || 0),
      pm = cpPnjMod(dados);
    if (W && W.cap && !(+W.mun > 0)) {
      avisaNaMesa('Sem munição: recarregue a ' + W.n + ' no painel do PNJ.');
      return;
    }
    arma = {
      n: ($('#cpq-n').value || '').trim() || (CP_DV_POR_ALCANCE[valor] || CP_CORPO_A_CORPO[valor])[0],
      tp: valor,
      dano: d,
      meio: !!(CP_CORPO_A_CORPO[valor] && CP_CORPO_A_CORPO[valor][1]),
      cdt: W && +W.cdt ? +W.cdt : CP_CORPO_A_CORPO[valor] ? 2 : 1,
      M: cpModosDeDisparo(W || {}, valor)
    };
    base = b + pm;
    termos = [[rajada && dados.aut ? 'Automática' : 'base', b], ...(pm ? [['ferimento', pm]] : [])];
    if (W && W.cap) {
      mun = +W.mun || 0;
      if (podeMexerNoToken(src))
        gasta = (k = 1) => {
          const L = (dados.armas || []).map((x, i) => (i === wi ? { ...x, mun: Math.max(0, (+x.mun || 0) - k) } : x));
          salvaDadosDoToken(src, { armas: L });
        };
    } else if (!W && podeMexerNoToken(src)) salvaDadosDoToken(src, { atq: b, dano: d });
  } else {
    const ficha = minhaFicha();
    if (ficha && ficha.cp && ficha.cp.morto) {
      avisaNaMesa('💀 ' + ficha.nome + ' morreu: não pode atacar.');
      return;
    }
    const contas = cpCalcula(ficha),
      i = +$('#cpq-i').value,
      a =
        i === -1
          ? { n: 'Briga (desarmado)', per: 'briga', dano: cpBrigaDano(ficha) }
          : i <= -30
            ? (cpArmasDoVeiculo(cpQuemAtaca()).find(x => x[0] === i) || [])[1]
            : i < -1
              ? (cpGranadasComoArmas(ficha).find(x => x[0] === i) || [])[1]
              : ficha.cp.armas[i];
    if (!a) return;
    if (a.enc) {
      avisaNaMesa((a.n || 'A arma') + ' está encravada: desencrave no cartão de Ataques (gasta uma Ação).');
      return;
    }
    armaDaFicha = a;
    fichaQueAtaca = ficha;
    const tp = cpArmaTipo(a),
      p = cpPericiaDe(rajada ? 'automatica' : a.per || (CP_CORPO_A_CORPO[tp] ? 'armas_brancas' : 'armas_curtas'));
    if (!p) {
      avisaNaMesa('Escolha a perícia da arma na aba Equipamento.');
      return;
    }
    if (!CP_CORPO_A_CORPO[tp] && a.cap) {
      if (!(+a.mun > 0)) {
        avisaNaMesa('Sem munição: recarregue a ' + (a.n || 'arma') + '.');
        return;
      }
      mun = +a.mun || 0;
      gasta = (k = 1) => {
        a.mun = Math.max(0, (+a.mun || 0) - k);
        salvaFicha(ficha);
      };
    }
    if (a.gk)
      gasta = () => {
        ficha.cp.gran[a.gk] = Math.max(0, (+ficha.cp.gran[a.gk] || 0) - 1);
        salvaFicha(ficha);
      };
    if (a.vt) gasta = (k = 1) => cpVeiculoGastaMunicao(a, k); /* arma instalada no veículo: a munição fica no token do veículo */
    const nv = +ficha.cp.per[p[0]] || 0,
      so = ficha.cp.papel === 'solo' ? ficha.cp.sol : {},
      ex = so.prec ? [['Ataque de Precisão', so.prec]] : [];
    arma = {
      n: a.gk ? 'Granada' : a.n || 'Arma',
      tp,
      dano: a.dano || '',
      meio: !!(CP_CORPO_A_CORPO[tp] && CP_CORPO_A_CORPO[tp][1]),
      cdt: Math.max(1, +a.cdt || (CP_CORPO_A_CORPO[tp] ? 2 : 1)),
      M: cpModosDeDisparo(a, tp),
      ...(a.gk ? { gk: a.gk } : {}),
      ...(!a.gk && typeof cpEfeitoDaMunicao === 'function' ? cpEfeitoDaMunicao(a) : {}),
      forte: contas.at.tco >= 10 || ficha.cp.cyber.some(y => /cyberbra|ciberbra/i.test(cpNomeSimples(y.n)))
    };
    const sor = Math.max(0, Math.min(ficha.cp.at.sor - ficha.cp.sorUsada, Math.round(+($('#cpq-s') || {}).value || 0)));
    base = contas.at[p[3]] + nv + ex.reduce((s, e) => s + e[1], 0) + contas.mod + sor;
    termos = [[p[3].toUpperCase(), contas.at[p[3]]], [p[1], nv], ...ex, ...(contas.mod ? [['ferimento', contas.mod]] : []), ...(sor ? [['Sorte', sor]] : [])];
    if (sor) {
      const g0 = gasta;
      gasta = k => {
        ficha.cp.sorUsada += sor;
        if (g0) g0(k);
        else salvaFicha(ficha);
      };
    }
    /* qualidade excelente, link inteligente e luneta (021) */
    if (typeof cpArmaExtrasAtaque === 'function')
      cpArmaExtrasAtaque(ficha, a, { rajada, metros: alvos[0] ? cpMetros(src, alvos[0]) : 0 }).forEach(([nome, valor]) => {
        base += valor;
        termos.push([nome, valor]);
      });
    const lz = contas.lz,
      lv = CP_CORPO_A_CORPO[tp] ? lz.cc : lz.dist;
    if (lv) {
      base += lv;
      termos.push(['lesão', lv]);
    }
    if (contas.mod && lz.todas) termos = termos.map(x => (x[0] === 'ferimento' ? ['ferimento e lesões', x[1]] : x));
    semImp = ficha.cp.papel === 'solo' && (+(ficha.cp.sol || {}).falha || 0) > 0;
  }
  const Mo = modo && (arma.M || []).find(x => x[0] === modo),
    area = cpEhArmaDeArea(arma.tp);
  /* granada: o tipo escolhido muda o dano e o efeito */
  if (arma.tp === 'granada' || arma.tp === 'arremesso') {
    const G = CP_GRANADAS.find(x => x[0] === (arma.gk || ($('#cpq-g') || {}).value)) || CP_GRANADAS[0];
    arma = {
      ...arma,
      gk: G[0],
      n: arma.tp === 'arremesso' ? 'Granada (' + G[1] + ')' : arma.n + ' (' + G[1] + ')',
      dano: G[2] ? (arma.tp === 'arremesso' ? G[2] : arma.dano || G[2]) : '',
      efe: G[3],
      ...(G[0] === 'ap' ? { ap: 1 } : {})
    };
  }
  if (modo && !Mo) {
    avisaNaMesa('Essa arma não tem esse modo de disparo.');
    return;
  }
  if ((modo || area) && mira) {
    avisaNaMesa((area ? 'Explosivo' : Mo[1].split(' (')[0]) + ' não permite tiro mirado.');
    return;
  }
  if (rajada && mun != null && mun < 10) {
    avisaNaMesa('Precisa de 10 balas no carregador para ' + Mo[1].split(' (')[0].toLowerCase() + ' (tem ' + mun + ').');
    return;
  }
  if (mira) termos.push([CP_MIRA_TERMO[mira], -8]);
  /* visibilidade (livro, modificadores): pouca luz −1; escuro, fumaça ou névoa −4; ciberóptico Luz Baixa ignora */
  const visibilidade = ($('#cpq-vis') || {}).value;
  if (visibilidade) {
    const enxergaNoEscuro = !!fichaQueAtaca && typeof cpCyberContagem === 'function' && !!cpCyberContagem(fichaQueAtaca).luz_baixa;
    const penalidade = enxergaNoEscuro ? 0 : visibilidade === 'pouca' ? -1 : -4;
    base += penalidade;
    termos.push([enxergaNoEscuro ? 'escuro (Luz Baixa ignora)' : CP_VISIBILIDADE[visibilidade], penalidade]);
  }
  /* fogo de supressão: sem alvo; todos a pé a 25 m testam Concentração contra a rolagem */
  if (modo === 'sup') {
    if (MAPA.cpFonte !== src.id && !cpGastaAtaque(src, 1)) return;
    MAPA.cpFonte = null;
    if (gasta) gasta(10);
    fechaJanela();
    const r = cpRolaDado(base),
      viz = [...MAPA.toks.values()]
        .filter(t => t.id !== src.id && !t.oculto && !cpEhCobertura(t) && andarDe(t) === andarDe(src) && cpMetros(src, t) <= 25 && !cpCoberturaEntre(src, t))
        .map(t => infoDoToken(t).nome);
    const det =
      cpConta(r, termos) +
      (`<div class="cpres esp"><span>Fogo de supressão: ` +
        (viz.length ? '<b>' + viz.map(esc).join(', ') + '</b>' : 'ninguém') +
        ` a até 25 m (a pé, fora de cobertura e à vista) rola VON + Concentração + 1d10 contra <b>${r.total}</b>. Quem perder usa o próximo movimento` +
        ` para se proteger.</span></div>`);
    publicaNaMesa({ label: 'Supressão · ' + infoDoToken(src).nome, total: r.total, det, nat: r.implode ? 1 : undefined });
    mostraRolagem({ label: 'Fogo de supressão', total: r.total, det, mudo: true, fica: true });
    return true;
  }
  /* cobertura: o tiro (não corpo a corpo, não explosivo) em quem está atrás dela acerta a cobertura */
  if (!area && !CP_CORPO_A_CORPO[arma.tp]) {
    const vis = new Set();
    alvos = alvos
      .map(alvo => {
        const cv = cpCoberturaEntre(src, alvo);
        if (!cv) return alvo;
        avisaNaMesa('🧱 ' + infoDoToken(alvo).nome + ' está atrás de ' + infoDoToken(cv).nome + ': o tiro acerta a cobertura.');
        return cv;
      })
      .filter(t => !vis.has(t.id) && vis.add(t.id));
  }
  /* aço não quebra na mão: só com Cyberbraço ou TCO 10 */
  if (arma.tp === 'briga' || arma.tp === 'marcial') {
    const pnjFraco = !src.membro && (src.dados || {}).tco != null && +src.dados.tco < 10;
    alvos = alvos.filter(t => {
      if (!cpEhCobertura(t) || t.dados.cob.m !== 'aco') return true;
      if (src.membro ? !arma.forte : pnjFraco) {
        avisaNaMesa('🧱 Aço só se quebra com Briga ou Artes Marciais tendo Cyberbraço ou TCO 10.');
        return false;
      }
      if (!src.membro && (src.dados || {}).tco == null) avisaNaMesa('🧱 Lembrete: aço só quebra no soco com Cyberbraço ou TCO 10.');
      return true;
    });
  }
  /* explosivo: o alvo marcado é o centro; todos a até 2 quadrados dele entram */
  const alvo = alvos[0],
    dvDe = t => {
      const m = cpMetros(src, area ? alvo : t);
      return modo === 'auto' ? cpDvDaRajada(arma.tp, m) : modo === 'exp' ? (m <= 6 ? 13 : 0) : CP_CORPO_A_CORPO[arma.tp] ? null : cpDvDoAlcance(arma.tp, m);
    };
  /* confere alcance antes de gastar ação e munição */
  alvos = alvos.filter(alvo => {
    return cpAlvoNoAlcance(src, modo, arma, dvDe, alvo);
  });
  if (!alvos.length) return;
  const r = cpRolaDado(base + (mira ? -8 : 0), Math.random, semImp);
  /* arma de qualidade ruim encrava no 1 */
  const encravou = armaDaFicha && typeof cpArmaEncrava === 'function' ? cpArmaEncrava(fichaQueAtaca, armaDaFicha, r) : '';
  if (encravou) avisaNaMesa('⚠ ' + encravou);
  /* área: se errar, cai num ponto perto do alvo (até 2 quadrados); só o mesmo andar e quem está à vista */
  let P = null,
    desv = false;
  const cobDe = new Map();
  if (area) {
    const alvo = alvos[0];
    P = { x: alvo.x, y: alvo.y, dados: { and: andarDe(alvo) } };
    if (r.total <= dvDe(alvo)) {
      const cel = tamanhoDaCelula();
      let dx = 0,
        dy = 0;
      for (let k = 0; k < 20 && !dx && !dy; k++) {
        dx = Math.floor(Math.random() * 5) - 2;
        dy = Math.floor(Math.random() * 5) - 2;
      }
      if (!dx && !dy) dx = 1;
      P = { ...P, x: alvo.x + dx * cel, y: alvo.y + dy * cel };
      desv = true;
    }
    alvos = [...MAPA.toks.values()].filter(
      t =>
        !(cpEhCobertura(t) && !(+t.dados.hp > 0)) && ((t.id === alvo.id && !desv) || (!t.oculto && andarDe(t) === andarDe(alvo) && cpQuadradosAte(P, t) <= 2))
    );
    /* quem está atrás de cobertura só leva a explosão se ela for destruída; a cobertura também leva o dano */
    const ref = !desv && cpCoberturaEntre(src, alvo) ? src : P; /* alvo atrás de cobertura: os vizinhos também contam a partir de quem atacou */
    for (const t of [...alvos]) {
      if (cpEhCobertura(t)) continue;
      const cv = cpCoberturaEntre(!desv && t.id === alvo.id ? src : ref, t);
      if (!cv) continue;
      cobDe.set(t.id, { id: cv.id, hp: +cv.dados.hp || 0, n: infoDoToken(cv).nome });
      if (!cv.oculto && !alvos.some(x => x.id === cv.id)) alvos.push(cv);
    }
  }
  const pelaNet = MAPA.cpFonte === src.id;
  if (!pelaNet && !cpGastaAtaque(src, mira || modo || area ? 1 : arma.cdt)) return;
  if (gasta) gasta(modo === 'auto' ? 10 : 1);
  MAPA.cpFonte = null;
  fechaJanela();
  if (modo === 'auto') arma = { ...arma, dano: '2d6', amax: Mo[2] };
  if (modo === 'exp') arma = { ...arma, dano: '3d6' };
  delete arma.M;
  const g = modo === 'exp' || area ? 'g' + uid() : null;
  if (area) {
    try {
      if (typeof mostraEfeitoVisual === 'function')
        mostraEfeitoVisual({ k: 'burst', x: P.x, y: P.y, r: tamanhoDaCelula() * 2.5, c: arma.gk === 'fum' ? 'trovej' : 'fogo' });
    } catch (e) {}
    avisaNaMesa(
      '💥 ' +
        (desv
          ? 'Errou: a granada caiu a ' +
            Math.round((Math.hypot(P.x - alvo.x, P.y - alvo.y) / tamanhoDaCelula()) * (+gradeDoMapa().m || 2)) +
            ' m de ' +
            infoDoToken(alvo).nome +
            '. '
          : 'Explosão em volta de ' + infoDoToken(alvo).nome + ': ') +
        (alvos.length ? 'atinge ' + alvos.map(t => infoDoToken(t).nome).join(', ') + '.' : 'ninguém por perto.')
    );
    if (!alvos.length) {
      publicaNaMesa({
        label: 'Explosão · ' + infoDoToken(src).nome,
        total: r.total,
        det: cpConta(r, termos) + '<br>Errou o alvo e não atingiu ninguém.' + (arma.efe ? '<br>' + esc(arma.efe) : ''),
        nat: r.implode ? 1 : undefined
      });
      mostraRolagem({
        label: 'Granada errou',
        total: r.total,
        det: cpConta(r, termos) + '<div class="cpres"><span>Caiu longe de todos.</span></div>',
        mudo: true,
        fica: true
      });
      return true;
    }
  }
  for (const alvo of alvos) {
    const m = cpMetros(src, alvo),
      cc = !!CP_CORPO_A_CORPO[arma.tp],
      dv = cc ? null : desv ? 0 : dvDe(alvo),
      cob = cpEhCobertura(alvo),
      cb = cobDe.get(alvo.id);
    const D = cpDefesaDe(alvo),
      pede = !cob && (cc || (D ? D.ref >= 8 && !D.semEsq : !!alvo.membro)),
      id = 'cpa' + uid(); /* ficha privada: o atacante não vê o REF, então pergunta ao defensor */
    const dados = {
      src: src.id,
      alvo: alvo.id,
      mb: alvo.membro || null,
      u: usuarioLogado.id,
      de: infoDoToken(src).nome,
      an: infoDoToken(alvo).nome,
      arma,
      cab,
      mira,
      m,
      dv,
      cc,
      pede,
      tot: r.total,
      det:
        cpConta(r, termos) +
        (modo === 'auto'
          ? '<small class="cpnota cpnl">Fogo automático: o dano 2d6 é multiplicado por quanto você passar a defesa (até ×' + arma.amax + ').</small>'
          : ''),
      ts: Date.now(),
      ...(g ? { g } : {}),
      ...(modo ? { modo } : area ? { modo: 'area' } : {}),
      ...(cb ? { cob: cb } : {}),
      ...(desv ? { desv: 1 } : {})
    };
    if (!pede)
      dados.res =
        cob && (cc || area)
          ? { hit: true, def: 0, dtx: 'a cobertura não esquiva' }
          : desv
            ? { hit: true, def: 0, dtx: 'a granada errou e caiu perto' }
            : {
                hit: r.total > dv,
                def: dv,
                dtx:
                  'DV ' +
                  dv +
                  (modo === 'auto' ? ' (fogo automático' : modo === 'exp' ? ' (cápsula expansiva' : ' (' + (CP_DV_POR_ALCANCE[arma.tp] || [''])[0]) +
                  ' a ' +
                  m +
                  ' m)'
              };
    await gravaObjeto({ id, tipo: 'cpa', dados });
    publicaNaMesa({
      label: 'Ataque · ' + dados.de + ' → ' + dados.an,
      total: r.total,
      det:
        dados.det +
        (dados.res
          ? '<br>' + esc(dados.res.dtx) + ': ' + (dados.res.hit ? '<b>acertou</b>' + (arma.efe ? ' · ' + esc(arma.efe) : '') : 'errou')
          : '<br>' + esc(dados.an) + ' vai ' + (cc ? 'rolar a Evasão' : 'decidir se esquiva') + '…'),
      nat: r.implode ? 1 : undefined
    });
    cpAtaqueMostra(OBJETOS_DA_MESA.m.get(id));
  }
  return true;
}

export { cpJanelaDeAtaqueHTML, cpFazAtaque };
