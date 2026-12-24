/* ================= ATAQUE DO COMBATE DE CYBERPUNK RED =================
   A janela de ataque (arma, modo, alvo, mira, supressão, granada) e a rolagem do atacante. Módulo baixado quando a mesa de Cyberpunk
   abre (ou no primeiro ataque); o resto do combate (defesa, dano, iniciativa) continua no app, em 90-cyberpunk/040. */

/* visibilidade do alvo: quem tem o ciberóptico Luz Baixa / Infravermelho / UV ignora a penalidade */
const CP_VISIBILIDADE = { pouca: 'pouca luz', escuro: 'escuro, fumaça ou névoa' };
function cpVisibilidadeSelectHTML() {
  return (
    `<label class="cpatqw cpatqc">Visibilidade<select id="cpq-vis"><option value="">Boa</option>\n  ` +
    `<option value="pouca">Pouca luz ou noite (−1)</option>` +
    `<option value="escuro">Escuro, fumaça ou névoa (−4)</option></select></label>`
  );
}
/* tiro mirado (livro p. 169): −8 no ataque, só tiro único, uma vez por Ação. Item na mão e perna usam a armadura do corpo. */
const CP_MIRA_TERMO = { cabeca: 'mirando na cabeça', mao: 'mirando no item da mão', perna: 'mirando na perna' };
function cpMiraSelectHTML() {
  return (
    `<label class="cpatqw cpatqc">Tiro mirado (−8)<select id="cpq-mira"><option value="">Não mirar</option>\n  ` +
    `<option value="cabeca">Cabeça: o dano que passar do PB dobra</option>\n  ` +
    `<option value="mao">Item na mão: se passar 1 de dano, larga o item</option>\n  ` +
    `<option value="perna">Perna: se passar 1 de dano, Perna Quebrada</option></select></label>`
  );
}

/* agarramento (90-cyberpunk/070): Agarrar o alvo marcado, ou, se já o agarra, Estrangular, Derrubar ou Soltar */
function cpAgarraBotoesHTML(ficha, alvo) {
  const agarra = MAPA.cpAgarra;
  const tco = cpCalcula(ficha).at.tco;
  if (agarra && agarra.alvo === alvo.id)
    return (
      `<div class="row cpatqb cpagarra">` +
      `<span class="mute" style="font-size:13px">Agarrando ${esc(nomeVisto(alvo))} (−2 em tudo):</span>\n    ` +
      `<button class="btn sm" data-a="cpEstrangular"` +
      ` title="Dano igual à TCO direto nos PV">✋ Estrangular (${tco})</button>\n    ` +
      `<button class="btn sm" data-a="cpDerrubar"` +
      ` title="Dano igual à TCO direto nos PV; acaba o agarramento">⬇ Derrubar (${tco})</button>\n    ` +
      `<button class="btn sm ghost" data-a="cpAgarraSoltar">Soltar</button></div>`
    );
  return (
    `<div class="row cpatqb cpagarra">` +
    `<button class="btn sm ghost" data-a="cpAgarrar"` +
    ` title="DES + Briga + 1d10 dos dois lados; precisa de uma mão livre">✋ Agarrar</button></div>`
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
  const tipo = pnj ? A.tp : cpArmaTipo(A),
    M = cpModosDeDisparo(A, tipo);
  cpTemSupressao = M.some(m => m[0] === 'sup');
  return cpEhArmaDeArea(tipo)
    ? `<p class="cpnota">💥 Explosivo: acerta todos numa área de 10 × 10 m (5 × 5 quadrados) em volta do alvo. Dano rolado` +
        ` uma vez; quem tem REF 8 ou mais pode esquivar. Se errar, cai em outro ponto perto do alvo.` +
        (tipo === 'arremesso' ? ' Arremesso: DES + Atletismo, até 25 m.' : '') +
        `</p>${tipo === 'granada' && !pnj ? cpGranSelecionadoHTML() : ''}`
    : M.length
      ? `<label class="cpatqw">Modo de disparo<select id="cpq-m"><option value="">Tiro normal</option>` +
        M.map(m => `<option value="${m[0]}">${m[1]}</option>`).join('') +
        `</select></label>`
      : '';
}
function linhaDoAlvoHTML(src, chips, alvo) {
  const cv = cpCoberturaEntre(src, alvo);
  return (
    `<li><div class="cpalvo"><b>${esc(infoDoToken(alvo).nome)}</b>` +
    `<span class="cpdist">${cpMetros(src, alvo)} m</span></div><div class="cpatqd">${chips(alvo)}` +
    (cpEhCobertura(alvo)
      ? `<span class="cpdvc cob">` +
        (alvo.dados.veic
          ? `Veículo: ${+alvo.dados.hp || 0}/${+alvo.dados.max || 0} PDE, não esquiva; mire num ponto fraco (−8) para dobrar o dano`
          : `🧱 Cobertura: ${+alvo.dados.hp || 0}/${+alvo.dados.max || 0} PV, não esquiva`) +
        `</span>`
      : '') +
    (cv
      ? `<span class="cpdvc cob">🧱 Atrás de ${esc(infoDoToken(cv).nome)} (${+cv.dados.hp || 0} PV): tiro à distância acerta a` +
        ` cobertura; explosivo só passa se a destruir</span>`
      : '') +
    `</div></li>`
  );
}
function gastarSorteHTML(ficha, pnj) {
  return !pnj && ficha && ehCpr(ficha) && ficha.cp.at.sor - ficha.cp.sorUsada > 0
    ? `<label class="cpatqw">Gastar Sorte <small>+1 no ataque por ponto · tem ${ficha.cp.at.sor - ficha.cp.sorUsada}</small>` +
        `<input id="cpq-s" type="number" inputmode="numeric" min="0" max="${ficha.cp.at.sor - ficha.cp.sorUsada}" value="0">` +
        `</label>`
    : '';
}
/* as armas da ficha, com munição e a DV contra o alvo marcado */
function armaDaFichaHTML(pre, armas, dvTx, um) {
  return (
    `<label class="cpatqw">Arma<select id="cpq-i">` +
    armas
      .map(
        ([i, a]) =>
          `<option value="${i}"${pre && +pre.i === i ? ' selected' : ''}` +
          `>${esc(a.n || 'Arma')}${a.dano ? ' · ' + esc(a.dano) : ''}${a.cap ? ' · ' + (+a.mun || 0) + '/' + a.cap : ''}` +
          (um && dvTx(cpArmaTipo(a), um) ? ' · ' + dvTx(cpArmaTipo(a), um) : '') +
          `</option>`
      )
      .join('') +
    `</select></label>`
  );
}
/* PNJ sem arma escolhida: nome, tipo, base de ataque e dano escritos na hora */
function armaDoPnjHTML(pre, src, rede, W0, dvTx, um) {
  return (
    `<div class="cpof"${rede ? ' hidden' : ''}><label>Arma` +
    `<input id="cpq-n" value="${esc(W0 ? W0.n : (pre && pre.n) || '')}" placeholder="Ex.: Pistola pesada"></label>` +
    `<label>Tipo<select id="cpq-t">` +
    Object.entries(CP_DV_POR_ALCANCE)
      .map(([k, v]) => `<option value="${k}"${W0 && W0.tp === k ? ' selected' : ''}>${v[0]}${um ? ' · ' + dvTx(k, um) : ''}</option>`)
      .join('') +
    Object.entries(CP_CORPO_A_CORPO)
      .map(([k, v]) => `<option value="${k}"${W0 && W0.tp === k ? ' selected' : ''}>${v[0]}${um ? ' · ' + dvTx(k, um) : ''}</option>`)
      .join('') +
    `</select></label>\n  <label>Base de ataque <small>REF ou DES + perícia</small>` +
    `<input id="cpq-b" type="number" inputmode="numeric"` +
    ` value="${esc(String(W0 ? W0.base : (src.dados || {}).atq || 12))}"></label><label>Dano` +
    `<input id="cpq-d" value="${esc(W0 ? W0.dano : (src.dados || {}).dano || '3d6')}" placeholder="3d6"></label></div>`
  );
}
/* o que o ataque precisa vencer: a Evasão, a DV pela distância ou nada (fora de alcance) */
function dvContraOAlvo(src, perto, tipo, alvo) {
  return CP_CORPO_A_CORPO[tipo]
    ? perto(alvo)
      ? 'Evasão'
      : 'longe'
    : CP_DV_POR_ALCANCE[tipo]
      ? cpDvDoAlcance(tipo, cpMetros(src, alvo))
        ? 'DV ' + cpDvDoAlcance(tipo, cpMetros(src, alvo))
        : 'fora de alcance'
      : '';
}
function semAtacanteHTML() {
  return (
    `<h3>🎯 Atacar</h3><p>` +
    (SESSAO.souMestre
      ? 'Selecione no mapa o token do PNJ que vai atacar (ou ponha o seu token).'
      : 'Ponha o seu token no mapa primeiro (Tokens → Meu token).') +
    `</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function armasDoPnjHTML(pre, WS, W0) {
  return (
    `<label class="cpatqw">Arma do PNJ<select id="cpq-w">` +
    WS.map(
      (w, i) =>
        `<option value="${i}"${W0 === w ? ' selected' : ''}>${esc(w.n)} · ${esc(w.dano)} · base` +
        ` ${w.base}${w.cap ? ' · ' + (+w.mun || 0) + '/' + w.cap : ''}</option>`
    ).join('') +
    `<option value="-1"${pre && pre.w === -1 ? ' selected' : ''}>Outra (preencher abaixo)</option></select></label>`
  );
}
/* o que cada tipo de arma precisa tirar contra aquele alvo */
function dvDoAlvoHTML(src, pnj, perto, tps, alvo) {
  return pnj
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
}
function cpJanelaDeAtaqueHTML(pre) {
  cpTemSupressao = false;
  if (MAPA.cpFonte && (!pre || pre.i != null)) MAPA.cpFonte = null;
  /* abrir um ataque comum desfaz o atirador pela NET */ const src = cpQuemAtaca(),
    ficha = minhaFicha(),
    alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && (!src || t.id !== src.id));
  if (!src) return semAtacanteHTML();
  const rede = cpPelaNet(src),
    pnj = !src.membro,
    armasDoPnj = pnj ? (src.dados || {}).armas || [] : [],
    W0 = armasDoPnj[pre && pre.w != null ? pre.w : 0] || null,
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
    dvTx = (tipo, alvo) => dvContraOAlvo(src, perto, tipo, alvo),
    tps = [...new Set(armas.map(([i, a]) => cpArmaTipo(a)))],
    um = alvos.length === 1 ? alvos[0] : null;
  const chips = alvo => dvDoAlvoHTML(src, pnj, perto, tps, alvo);
  const alvoTx = alvos.length
    ? alvos
        .map(alvo => {
          return linhaDoAlvoHTML(src, chips, alvo);
        })
        .join('')
    : '';
  return (
    `<div id="cpatqm"><h3>🎯 Atacar com ${esc(infoDoToken(src).nome)}</h3>\n ` +
    (alvos.length
      ? `<div class="cpatqh">Alvo${alvos.length > 1 ? 's' : ''}</div><ul class="cpatqa">${alvoTx}</ul>`
      : '<div class="info" style="margin:0 0 10px">Marque o alvo no mapa primeiro: toque no token e use 🎯.</div>') +
    `\n ` +
    (rede ? cpRedeArmasHTML(src, armasDoPnj, W0, ficha) : pnj && armasDoPnj.length ? armasDoPnjHTML(pre, armasDoPnj, W0) : '') +
    `\n ` +
    (pnj
      ? armaDoPnjHTML(pre, src, rede, W0, dvTx, um)
      : armas.length
        ? armaDaFichaHTML(pre, armas, dvTx, um)
        : '<p>Escolha o seu personagem de Cyberpunk na aba Mesa.</p>') +
    `\n ${gastarSorteHTML(ficha, pnj)}` +
    `\n${cpEscolhaDaArmaHTML(pre, pnj, W0, armas)}${pnj ? cpGranSelecionadoHTML(true) : ''}\n ` +
    (um && um.dados && um.dados.veic
      ? `<label class="cpchk cpatqc">` +
        `<input type="checkbox" id="cpq-cab"><span>Mirar num ponto fraco ` +
        `<small>−8 no ataque; o dano no veículo é dobrado</small></span></label>`
      : cpMiraSelectHTML()) +
    `\n ${cpVisibilidadeSelectHTML()}\n ` +
    (pnj && src.dados && src.dados.veic
      ? `<button class="btn" data-a="cpVeicBate"${alvos.length ? '' : ' disabled'}>💥 Bater nos alvos marcados (6d6 em todos)</button>`
      : '') +
    `\n ` +
    (!pnj && ficha && ehCpr(ficha) && um ? cpAgarraBotoesHTML(ficha, um) : '') +
    `\n <div class="row cpatqb">` +
    (!pnj && ficha && ehCpr(ficha) && um
      ? '<button class="btn ghost" data-a="cpEncarada" title="FRI + Reputação + 1d10 dos dois lados">👁 Encarada</button>'
      : '') +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="cpAtqVai"` +
    ((alvos.length || cpTemSupressao) && (pnj || armas.length) ? '' : ' disabled') +
    `>🎯 Rolar ataque</button></div></div>`
  );
}
function cpAlvoNoAlcance(src, modo, arma, dvDe, alvo) {
  const metros = cpMetros(src, alvo),
    cc = !!CP_CORPO_A_CORPO[arma.tp];
  if (cc && quadradosEntre(src, alvo) > 1) {
    avisaNaMesa(infoDoToken(alvo).nome + ' está a ' + metros + ' m: corpo a corpo só alcança 2 m.');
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
        metros +
        ' m).'
    );
    return false;
  }
  return true;
}
/* o ataque em si: rola uma vez por alvo e grava o pedido */
/* ---------- fazer o ataque ----------
   O ataque em andamento é um objeto: { src, alvos, modo, rajada, mira, area, arma, base, termos, gasta, mun, ... }.
   arma: o que será gravado para o defensor · termos: as parcelas da conta, para mostrar · gasta(n): tira n balas */

/* a opção escolhida na janela de ataque */
const campoDoAtaque = seletor => ($(seletor) || {}).value || '';

/* quem não tem ficha: os números vêm da janela de ataque (ou da arma escolhida do PNJ) */
function ataqueDoPnj(src, rajada) {
  const dados = src.dados || {};
  const indice = $('#cpq-w') ? +$('#cpq-w').value : -1;
  const armaDoPnj = indice >= 0 ? (dados.armas || [])[indice] : null;
  if (armaDoPnj && armaDoPnj.cap && !(+armaDoPnj.mun > 0)) {
    avisaNaMesa('Sem munição: recarregue a ' + armaDoPnj.n + ' no painel do PNJ.');
    return null;
  }
  const tipo = $('#cpq-t').value;
  const corpoACorpo = CP_CORPO_A_CORPO[tipo];
  const dano = ($('#cpq-d').value || '').trim() || '3d6';
  const automatica = rajada && dados.aut;
  const base = automatica ? +dados.aut : Math.round(+$('#cpq-b').value || 0);
  const ferimento = cpPnjMod(dados);
  const ataque = {
    arma: {
      n: ($('#cpq-n').value || '').trim() || (CP_DV_POR_ALCANCE[tipo] || corpoACorpo)[0],
      tp: tipo,
      dano,
      meio: !!(corpoACorpo && corpoACorpo[1]),
      cdt: armaDoPnj && +armaDoPnj.cdt ? +armaDoPnj.cdt : corpoACorpo ? 2 : 1,
      M: cpModosDeDisparo(armaDoPnj || {}, tipo)
    },
    base: base + ferimento,
    termos: [[automatica ? 'Automática' : 'base', base], ...(ferimento ? [['ferimento', ferimento]] : [])],
    gasta: null,
    mun: null
  };
  if (armaDoPnj && armaDoPnj.cap) {
    ataque.mun = +armaDoPnj.mun || 0;
    if (podeMexerNoToken(src))
      ataque.gasta = (quantas = 1) => {
        const armas = (dados.armas || []).map((x, i) => (i === indice ? { ...x, mun: Math.max(0, (+x.mun || 0) - quantas) } : x));
        salvaDadosDoToken(src, { armas });
      };
  } else if (!armaDoPnj && podeMexerNoToken(src)) salvaDadosDoToken(src, { atq: base, dano });
  return ataque;
}

/* a arma escolhida: da ficha, briga (-1), granadas (-2 a -29) ou do veículo (-30 para baixo) */
function armaEscolhidaDaFicha(ficha) {
  const escolha = +$('#cpq-i').value;
  if (escolha === -1) return { n: 'Briga (desarmado)', per: 'briga', dano: cpBrigaDano(ficha) };
  if (escolha <= -30) return (cpArmasDoVeiculo(cpQuemAtaca()).find(x => x[0] === escolha) || [])[1];
  if (escolha < -1) return (cpGranadasComoArmas(ficha).find(x => x[0] === escolha) || [])[1];
  return ficha.cp.armas[escolha];
}

/* de onde sai a munição: { gasta, mun } ou null (com aviso) se acabou */
function municaoDaArma(ficha, arma, tipo) {
  let gasta = null;
  let mun = null;
  if (!CP_CORPO_A_CORPO[tipo] && arma.cap) {
    if (!(+arma.mun > 0)) {
      avisaNaMesa('Sem munição: recarregue a ' + (arma.n || 'arma') + '.');
      return null;
    }
    mun = +arma.mun || 0;
    gasta = (quantas = 1) => {
      arma.mun = Math.max(0, (+arma.mun || 0) - quantas);
      salvaFicha(ficha);
    };
  }
  if (arma.gk)
    gasta = () => {
      ficha.cp.gran[arma.gk] = Math.max(0, (+ficha.cp.gran[arma.gk] || 0) - 1);
      salvaFicha(ficha);
    };
  if (arma.vt) gasta = (quantas = 1) => cpVeiculoGastaMunicao(arma, quantas); /* arma instalada no veículo: a munição fica no token do veículo */
  return { gasta, mun };
}

function armaDaFichaNoAtaque(ficha, contas, arma, tipo) {
  const corpoACorpo = CP_CORPO_A_CORPO[tipo];
  return {
    n: arma.gk ? 'Granada' : arma.n || 'Arma',
    tp: tipo,
    dano: arma.dano || '',
    meio: !!(corpoACorpo && corpoACorpo[1]),
    cdt: Math.max(1, +arma.cdt || (corpoACorpo ? 2 : 1)),
    M: cpModosDeDisparo(arma, tipo),
    ...(arma.gk ? { gk: arma.gk } : {}),
    ...(!arma.gk && typeof cpEfeitoDaMunicao === 'function' ? cpEfeitoDaMunicao(arma) : {}),
    forte: contas.at.tco >= 10 || ficha.cp.cyber.some(y => /cyberbra|ciberbra/i.test(cpNomeSimples(y.n)))
  };
}

/* as parcelas da base: atributo, perícia, habilidade do Solo, ferimento, Sorte, extras da arma e lesões */
function termosDaFicha({ ficha, contas, arma, tipo, pericia, rajada, metros, sorte }) {
  const [chave, nome, , atributo] = pericia;
  const precisao = ficha.cp.papel === 'solo' && ficha.cp.sol.prec;
  const lesoes = contas.lz;
  const ferimento = contas.mod && lesoes.todas ? 'ferimento e lesões' : 'ferimento';
  const termos = [
    [atributo.toUpperCase(), contas.at[atributo]],
    [nome, +ficha.cp.per[chave] || 0]
  ];
  if (precisao) termos.push(['Ataque de Precisão', precisao]);
  if (contas.mod) termos.push([ferimento, contas.mod]);
  if (sorte) termos.push(['Sorte', sorte]);
  /* qualidade excelente, link inteligente e luneta (021) */
  if (typeof cpArmaExtrasAtaque === 'function') termos.push(...cpArmaExtrasAtaque(ficha, arma, { rajada, metros }));
  const lesao = CP_CORPO_A_CORPO[tipo] ? lesoes.cc : lesoes.dist;
  if (lesao) termos.push(['lesão', lesao]);
  return termos;
}

function ataqueDaFicha(src, rajada, alvos) {
  const ficha = minhaFicha();
  if (ficha && ficha.cp && ficha.cp.morto) {
    avisaNaMesa('💀 ' + ficha.nome + ' morreu: não pode atacar.');
    return null;
  }
  const contas = cpCalcula(ficha);
  const arma = armaEscolhidaDaFicha(ficha);
  if (!arma) return null;
  if (arma.enc) {
    avisaNaMesa((arma.n || 'A arma') + ' está encravada: desencrave no cartão de Ataques (gasta uma Ação).');
    return null;
  }
  const tipo = cpArmaTipo(arma);
  const pericia = cpPericiaDe(rajada ? 'automatica' : arma.per || (CP_CORPO_A_CORPO[tipo] ? 'armas_brancas' : 'armas_curtas'));
  if (!pericia) {
    avisaNaMesa('Escolha a perícia da arma na aba Equipamento.');
    return null;
  }
  const municao = municaoDaArma(ficha, arma, tipo);
  if (!municao) return null;
  const sorte = Math.max(0, Math.min(ficha.cp.at.sor - ficha.cp.sorUsada, Math.round(+campoDoAtaque('#cpq-s') || 0)));
  const metros = alvos[0] ? cpMetros(src, alvos[0]) : 0;
  const termos = termosDaFicha({ ficha, contas, arma, tipo, pericia, rajada, metros, sorte });
  const gastaComSorte = quantas => {
    ficha.cp.sorUsada += sorte;
    if (municao.gasta) municao.gasta(quantas);
    else salvaFicha(ficha);
  };
  return {
    arma: armaDaFichaNoAtaque(ficha, contas, arma, tipo),
    base: termos.reduce((soma, x) => soma + x[1], 0),
    termos,
    gasta: sorte ? gastaComSorte : municao.gasta,
    mun: municao.mun,
    semImp: ficha.cp.papel === 'solo' && (+(ficha.cp.sol || {}).falha || 0) > 0,
    armaDaFicha: arma,
    ficha
  };
}

/* granada: o tipo escolhido muda o dano e o efeito */
function comTipoDeGranada(arma) {
  if (arma.tp !== 'granada' && arma.tp !== 'arremesso') return arma;
  const arremesso = arma.tp === 'arremesso';
  const [chave, nome, dano, efeito] = CP_GRANADAS.find(x => x[0] === (arma.gk || campoDoAtaque('#cpq-g'))) || CP_GRANADAS[0];
  return {
    ...arma,
    gk: chave,
    n: arremesso ? 'Granada (' + nome + ')' : arma.n + ' (' + nome + ')',
    dano: dano ? (arremesso ? dano : arma.dano || dano) : '',
    efe: efeito,
    ...(chave === 'ap' ? { ap: 1 } : {})
  };
}

/* o modo de disparo e o tiro mirado cabem nesta arma? Devolve o motivo, ou '' */
function motivoDeNaoAtacar({ modo, modoDaArma, area, mira, rajada, mun }) {
  if (modo && !modoDaArma) return 'Essa arma não tem esse modo de disparo.';
  const nomeDoModo = modoDaArma ? modoDaArma[1].split(' (')[0] : '';
  if ((modo || area) && mira) return (area ? 'Explosivo' : nomeDoModo) + ' não permite tiro mirado.';
  if (rajada && mun != null && mun < 10) return 'Precisa de 10 balas no carregador para ' + nomeDoModo.toLowerCase() + ' (tem ' + mun + ').';
  return '';
}

/* visibilidade (livro, modificadores): pouca luz −1; escuro, fumaça ou névoa −4; ciberóptico Luz Baixa ignora */
function somaVisibilidade(ataque) {
  const visibilidade = campoDoAtaque('#cpq-vis');
  if (!visibilidade) return;
  const enxergaNoEscuro = !!ataque.ficha && typeof cpCyberContagem === 'function' && !!cpCyberContagem(ataque.ficha).luz_baixa;
  const penalidade = enxergaNoEscuro ? 0 : visibilidade === 'pouca' ? -1 : -4;
  ataque.base += penalidade;
  ataque.termos.push([enxergaNoEscuro ? 'escuro (Luz Baixa ignora)' : CP_VISIBILIDADE[visibilidade], penalidade]);
}

/* fogo de supressão: sem alvo; todos a pé a 25 m testam Concentração contra a rolagem */
function fogoDeSupressao({ src, base, termos, gasta }) {
  if (MAPA.cpFonte !== src.id && !cpGastaAtaque(src, 1)) return;
  MAPA.cpFonte = null;
  if (gasta) gasta(10);
  fechaJanela();
  const rolagem = cpRolaDado(base);
  const aVista = t => t.id !== src.id && !t.oculto && !cpEhCobertura(t) && andarDe(t) === andarDe(src);
  const suprimidos = [...MAPA.toks.values()].filter(t => aVista(t) && cpMetros(src, t) <= 25 && !cpCoberturaEntre(src, t)).map(t => infoDoToken(t).nome);
  const det =
    `${cpConta(rolagem, termos)}<div class="cpres esp"><span>Fogo de supressão: ` +
    (suprimidos.length ? `<b>${suprimidos.map(esc).join(', ')}</b>` : 'ninguém') +
    ` a até 25 m (a pé, fora de cobertura e à vista) rola VON + Concentração + 1d10 contra ` +
    `<b>${rolagem.total}</b>. Quem perder usa o próximo movimento para se proteger.</span></div>`;
  publicaNaMesa({ label: 'Supressão · ' + infoDoToken(src).nome, total: rolagem.total, det, nat: rolagem.implode ? 1 : undefined });
  mostraRolagem({ label: 'Fogo de supressão', total: rolagem.total, det, mudo: true, fica: true });
  return true;
}

/* cobertura: o tiro (não corpo a corpo, não explosivo) em quem está atrás dela acerta a cobertura */
function trocaPelaCobertura(src, alvos) {
  const vistos = new Set();
  return alvos
    .map(alvo => {
      const cobertura = cpCoberturaEntre(src, alvo);
      if (!cobertura) return alvo;
      avisaNaMesa('🧱 ' + infoDoToken(alvo).nome + ' está atrás de ' + infoDoToken(cobertura).nome + ': o tiro acerta a cobertura.');
      return cobertura;
    })
    .filter(t => !vistos.has(t.id) && vistos.add(t.id));
}

/* aço não quebra na mão: só com Cyberbraço ou TCO 10 */
function tiraAcoDoSoco(src, arma, alvos) {
  const tco = (src.dados || {}).tco;
  const fraco = src.membro ? !arma.forte : tco != null && +tco < 10;
  return alvos.filter(t => {
    if (!cpEhCobertura(t) || t.dados.cob.m !== 'aco') return true;
    if (fraco) {
      avisaNaMesa('🧱 Aço só se quebra com Briga ou Artes Marciais tendo Cyberbraço ou TCO 10.');
      return false;
    }
    if (!src.membro && tco == null) avisaNaMesa('🧱 Lembrete: aço só quebra no soco com Cyberbraço ou TCO 10.');
    return true;
  });
}

/* a dificuldade contra um alvo; null no corpo a corpo (é contra a Evasão). Explosivo mede sempre até o centro */
function dificuldadeDoAtaque({ src, modo, arma, area, alvos }) {
  const centro = alvos[0];
  return t => {
    const metros = cpMetros(src, area ? centro : t);
    if (modo === 'auto') return cpDvDaRajada(arma.tp, metros);
    if (modo === 'exp') return metros <= 6 ? 13 : 0;
    return CP_CORPO_A_CORPO[arma.tp] ? null : cpDvDoAlcance(arma.tp, metros);
  };
}

/* errou o explosivo: cai num ponto perto do alvo (até 2 quadrados) */
function sorteiaDesvio() {
  let dx = 0;
  let dy = 0;
  for (let k = 0; k < 20 && !dx && !dy; k++) {
    dx = Math.floor(Math.random() * 5) - 2;
    dy = Math.floor(Math.random() * 5) - 2;
  }
  return !dx && !dy ? [1, 0] : [dx, dy];
}

/* explosivo: o alvo marcado é o centro; quem está à vista, no mesmo andar e a até 2 quadrados entra.
   Quem está atrás de cobertura só leva a explosão se ela for destruída; a cobertura também leva o dano */
function areaDaExplosao({ src, alvos: [alvo] }, errou) {
  const ponto = { x: alvo.x, y: alvo.y, dados: { and: andarDe(alvo) } };
  if (errou) {
    const [dx, dy] = sorteiaDesvio();
    ponto.x += dx * tamanhoDaCelula();
    ponto.y += dy * tamanhoDaCelula();
  }
  const destruida = t => cpEhCobertura(t) && !(+t.dados.hp > 0);
  const noAlcance = t => !t.oculto && andarDe(t) === andarDe(alvo) && cpQuadradosAte(ponto, t) <= 2;
  const atingidos = [...MAPA.toks.values()].filter(t => !destruida(t) && ((t.id === alvo.id && !errou) || noAlcance(t)));
  const protegidos = new Map(); // id do alvo → a cobertura que está na frente
  const origem = !errou && cpCoberturaEntre(src, alvo) ? src : ponto; /* alvo atrás de cobertura: os vizinhos também contam a partir de quem atacou */
  for (const t of [...atingidos]) {
    if (cpEhCobertura(t)) continue;
    const cobertura = cpCoberturaEntre(!errou && t.id === alvo.id ? src : origem, t);
    if (!cobertura) continue;
    protegidos.set(t.id, { id: cobertura.id, hp: +cobertura.dados.hp || 0, n: infoDoToken(cobertura).nome });
    if (!cobertura.oculto && !atingidos.some(x => x.id === cobertura.id)) atingidos.push(cobertura);
  }
  return { ponto, errou, centro: alvo, atingidos, protegidos };
}

function anunciaExplosao({ src, arma, termos }, { ponto, errou, centro, atingidos }, rolagem) {
  try {
    if (typeof mostraEfeitoVisual === 'function')
      mostraEfeitoVisual({ k: 'burst', x: ponto.x, y: ponto.y, r: tamanhoDaCelula() * 2.5, c: arma.gk === 'fum' ? 'trovej' : 'fogo' });
  } catch (e) {}
  const metros = Math.round((Math.hypot(ponto.x - centro.x, ponto.y - centro.y) / tamanhoDaCelula()) * (+gradeDoMapa().m || 2));
  const nome = infoDoToken(centro).nome;
  avisaNaMesa(
    '💥 ' +
      (errou ? `Errou: a granada caiu a ${metros} m de ${nome}. ` : `Explosão em volta de ${nome}: `) +
      (atingidos.length ? 'atinge ' + atingidos.map(t => infoDoToken(t).nome).join(', ') + '.' : 'ninguém por perto.')
  );
  if (atingidos.length) return;
  const conta = cpConta(rolagem, termos);
  publicaNaMesa({
    label: 'Explosão · ' + infoDoToken(src).nome,
    total: rolagem.total,
    det: `${conta}<br>Errou o alvo e não atingiu ninguém.${arma.efe ? '<br>' + esc(arma.efe) : ''}`,
    nat: rolagem.implode ? 1 : undefined
  });
  mostraRolagem({
    label: 'Granada errou',
    total: rolagem.total,
    det: conta + '<div class="cpres"><span>Caiu longe de todos.</span></div>',
    mudo: true,
    fica: true
  });
}

/* resultado que já se sabe sem perguntar ao defensor */
function resultadoSemDefesa({ modo, area, arma }, { corpoACorpo, dv, metros, cobertura, errou }, total) {
  if (cobertura && (corpoACorpo || area)) return { hit: true, def: 0, dtx: 'a cobertura não esquiva' };
  if (errou) return { hit: true, def: 0, dtx: 'a granada errou e caiu perto' };
  const como = { auto: 'fogo automático', exp: 'cápsula expansiva' }[modo] || (CP_DV_POR_ALCANCE[arma.tp] || [''])[0];
  return { hit: total > dv, def: dv, dtx: 'DV ' + dv + ' (' + como + ' a ' + metros + ' m)' };
}

/* grava o ataque contra um alvo (o app do defensor responde) e conta na mesa */
async function registraAtaque(ataque, alvo, rolagem, explosao, grupo) {
  const { src, modo, area, arma, termos, mira } = ataque;
  const corpoACorpo = !!CP_CORPO_A_CORPO[arma.tp];
  const metros = cpMetros(src, alvo);
  const errou = !!explosao && explosao.errou;
  const cobertura = cpEhCobertura(alvo);
  const protecao = explosao && explosao.protegidos.get(alvo.id);
  const dv = corpoACorpo ? null : errou ? 0 : ataque.dificuldade(alvo);
  const defesa = cpDefesaDe(alvo);
  /* ficha privada: o atacante não vê o REF, então pergunta ao defensor */
  const podeEsquivar = defesa ? defesa.ref >= 8 && !defesa.semEsq : !!alvo.membro;
  const pede = !cobertura && (corpoACorpo || podeEsquivar);
  const id = 'cpa' + uid();
  const notaDaRajada = `<small class="cpnota cpnl">Fogo automático: o dano 2d6 é multiplicado por quanto você passar a defesa (até ×${arma.amax}).</small>`;
  const dados = {
    src: src.id,
    alvo: alvo.id,
    mb: alvo.membro || null,
    u: usuarioLogado.id,
    de: infoDoToken(src).nome,
    an: infoDoToken(alvo).nome,
    arma,
    cab: mira === 'cabeca',
    mira,
    m: metros,
    dv,
    cc: corpoACorpo,
    pede,
    tot: rolagem.total,
    det: cpConta(rolagem, termos) + (modo === 'auto' ? notaDaRajada : ''),
    ts: Date.now(),
    ...(grupo ? { g: grupo } : {}),
    ...(modo ? { modo } : area ? { modo: 'area' } : {}),
    ...(protecao ? { cob: protecao } : {}),
    ...(errou ? { desv: 1 } : {})
  };
  if (!pede) dados.res = resultadoSemDefesa(ataque, { corpoACorpo, dv, metros, cobertura, errou }, rolagem.total);
  await gravaObjeto({ id, tipo: 'cpa', dados });
  const acertou = '<b>acertou</b>' + (arma.efe ? ' · ' + esc(arma.efe) : '');
  publicaNaMesa({
    label: 'Ataque · ' + dados.de + ' → ' + dados.an,
    total: rolagem.total,
    det:
      dados.det +
      (dados.res
        ? `<br>${esc(dados.res.dtx)}: ${dados.res.hit ? acertou : 'errou'}`
        : `<br>${esc(dados.an)} vai ${corpoACorpo ? 'rolar a Evasão' : 'decidir se esquiva'}…`),
    nat: rolagem.implode ? 1 : undefined
  });
  cpAtaqueMostra(OBJETOS_DA_MESA.m.get(id));
}

/* junta o que foi escolhido na janela de ataque; null (com aviso) se não dá para atacar */
function montaAtaque() {
  const src = cpQuemAtaca();
  const modo = campoDoAtaque('#cpq-m');
  let alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && src && t.id !== src.id);
  if (!src || (!alvos.length && modo !== 'sup')) return null;
  const rajada = modo === 'auto' || modo === 'sup';
  /* um ataque acerta um alvo só; a cápsula expansiva acerta todos os marcados a 6 m; supressão não precisa de alvo */
  if (alvos.length > 1 && modo !== 'exp') {
    avisaNaMesa('Um ataque vai em um alvo só: atacando ' + infoDoToken(alvos[0]).nome + '.');
    alvos = alvos.slice(0, 1);
  }
  /* tiro mirado (−8): cabeça, item na mão ou perna; no veículo, a caixa do ponto fraco conta como cabeça */
  const mira = campoDoAtaque('#cpq-mira') || (($('#cpq-cab') || {}).checked ? 'cabeca' : '');
  const deQuemAtaca = cpPelaNet(src) ? cpRedeResolve(src, rajada) : src.membro ? ataqueDaFicha(src, rajada, alvos) : ataqueDoPnj(src, rajada);
  if (!deQuemAtaca) return null;
  const { arma } = deQuemAtaca;
  const ataque = {
    ...deQuemAtaca,
    src,
    alvos,
    modo,
    rajada,
    mira,
    modoDaArma: modo && (arma.M || []).find(x => x[0] === modo),
    area: cpEhArmaDeArea(arma.tp),
    arma: comTipoDeGranada(arma)
  };
  const motivo = motivoDeNaoAtacar(ataque);
  if (motivo) {
    avisaNaMesa(motivo);
    return null;
  }
  if (mira) ataque.termos.push([CP_MIRA_TERMO[mira], -8]);
  somaVisibilidade(ataque);
  return ataque;
}

/* a arma como vai para o defensor: a rajada e a cápsula expansiva têm dano próprio */
function armaNoModo({ modo, modoDaArma, arma }) {
  const pronta = { ...arma };
  delete pronta.M;
  if (modo === 'auto') return { ...pronta, dano: '2d6', amax: modoDaArma[2] };
  return modo === 'exp' ? { ...pronta, dano: '3d6' } : pronta;
}

/* devolve true se o ataque foi feito */
async function cpFazAtaque() {
  const ataque = montaAtaque();
  if (!ataque) return;
  const { src, modo, area, arma, mira, gasta } = ataque;
  if (modo === 'sup') return fogoDeSupressao(ataque);
  if (!area && !CP_CORPO_A_CORPO[arma.tp]) ataque.alvos = trocaPelaCobertura(src, ataque.alvos);
  if (arma.tp === 'briga' || arma.tp === 'marcial') ataque.alvos = tiraAcoDoSoco(src, arma, ataque.alvos);
  ataque.dificuldade = dificuldadeDoAtaque(ataque);
  /* confere alcance antes de gastar ação e munição */
  ataque.alvos = ataque.alvos.filter(alvo => cpAlvoNoAlcance(src, modo, arma, ataque.dificuldade, alvo));
  if (!ataque.alvos.length) return;
  const rolagem = cpRolaDado(ataque.base + (mira ? -8 : 0), Math.random, !!ataque.semImp);
  /* arma de qualidade ruim encrava no 1 */
  const encravou = ataque.armaDaFicha && typeof cpArmaEncrava === 'function' ? cpArmaEncrava(ataque.ficha, ataque.armaDaFicha, rolagem) : '';
  if (encravou) avisaNaMesa('⚠ ' + encravou);
  const explosao = area ? areaDaExplosao(ataque, rolagem.total <= ataque.dificuldade(ataque.alvos[0])) : null;
  if (explosao) ataque.alvos = explosao.atingidos;
  const pelaNet = MAPA.cpFonte === src.id;
  if (!pelaNet && !cpGastaAtaque(src, mira || modo || area ? 1 : arma.cdt)) return;
  if (gasta) gasta(modo === 'auto' ? 10 : 1);
  MAPA.cpFonte = null;
  fechaJanela();
  ataque.arma = armaNoModo(ataque);
  if (explosao) anunciaExplosao(ataque, explosao, rolagem);
  const grupo = modo === 'exp' || area ? 'g' + uid() : null;
  for (const alvo of ataque.alvos) await registraAtaque(ataque, alvo, rolagem, explosao, grupo);
  return true;
}

export { cpJanelaDeAtaqueHTML, cpFazAtaque };
