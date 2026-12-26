import { inglesDoCp } from 'mod/cpr-ingles'; // a busca de perícias acha pelo nome em inglês
function cpBaseDaPericia(ficha, k, c) {
  c = c || cpCalcula(ficha);
  const p = cpPericiaDe(k);
  return p ? c.at[p[3]] + (+ficha.cp.per[k] || 0) : 0;
}
function cpMostraRolagem(rotulo, base, mod, partes) {
  const rolagem = cpRolaDado(base + mod);
  const termos = [...partes, ...(mod ? [[mod < 0 ? 'ferimento' : 'modificador', mod]] : [])];
  mostraRolagem({
    label: rotulo,
    total: rolagem.total,
    det: cpConta(rolagem, termos),
    isCrit: rolagem.explode,
    critTxt: rolagem.explode ? 'explodiu' : '',
    nat: rolagem.implode ? 1 : undefined
  });
  return rolagem;
}
function cpDanoRola(arma) {
  const m = String(arma.dano || '').match(/^(\d+)d(\d+)\s*([+-]\s*\d+)?$/);
  if (!m) {
    mostraRolagem({ label: 'Dano: ' + (arma.n || 'arma'), total: '?', det: 'Escreva o dano como 3d6' });
    return;
  }
  const n = +m[1],
    s = +m[2],
    L = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * s)),
    b = +(m[3] || '0').replace(/\s/g, ''),
    t = L.reduce((x, y) => x + y, 0) + b,
    seis = s === 6 && L.filter(v => v === 6).length >= 2;
  mostraRolagem({
    label: 'Dano: ' + (arma.n || 'arma'),
    total: t,
    det:
      `<span class="cpconta">${n}d${s} (${L.map(v => `<b>${v}</b>`).join(' + ')})` +
      (b ? `${b < 0 ? ' − ' : ' + '}bônus <b>${Math.abs(b)}</b>` : '') +
      ` = <b>${t}</b></span>` +
      (seis ? '<br><b>Dois ou mais 6: lesão crítica e +5 de dano direto nos PV.</b>' : ''),
    isCrit: seis,
    critTxt: seis ? 'lesão crítica' : ''
  });
}
const cpCustoDaPericia = (nv, x2) => nv * 20 * (x2 ? 2 : 1);
const cpCustoDaHabilidade = nv => nv * 60;
/* ---------- tela da ficha ---------- */
const cpCampoHTML = (path, v, o = {}) =>
  `<input data-cp="${path}" value="${esc(v)}` +
  `"${o.n ? ' type="number" inputmode="numeric"' : ''}${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.lab ? ` aria-label="${esc(o.lab)}"` : ''}${o.st ? ` style="${o.st}"` : ''}${soLeitura ? ' disabled' : ''}` +
  `>`;
const cpBotaoHTML = (a, txt, extra = '', cls = 'btn sm') => `<button class="${cls}" data-a="${a}" ${extra}>${txt}</button>`;
function topoDaFichaCpHTML(ficha, catalogo, x, FRB) {
  return (
    `${FRB ? '' : faixaDaFichaHTML(ficha)}` +
    (FRB ? '' : `<div class="row" style="justify-content:flex-end">${pvDaFichaBotao(ficha)}</div>`) +
    `<section class="cphead${FRB ? '' : ' cphead-lado'}"><div class="cpid"><div class="cpidl">` +
    (ficha.foto ? imagemDaFoto(ficha, `--anel:${corDoAnel(ficha) || 'var(--gold)'}`, 'cpav') : '') +
    cpCampoHTML('nome', ficha.nome, { ph: 'Nome do personagem', lab: 'Nome', st: 'font:700 clamp(22px,5vw,32px)/1.2 var(--ff)' }) +
    `</div>` +
    (x.apar.apelido ? `<p class="cpalias">“${esc(x.apar.apelido)}”</p>` : '') +
    `\n  <div class="row" style="gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap">` +
    (FRB
      ? ''
      : `<button class="tbx fl-abre" data-a="cpLadoAbre" title="PV, atributos e recursos">☰ Resumo</button>` +
        `<button class="fichaMais" data-a="cpTopoMais" aria-haspopup="menu" aria-expanded="false"` +
        ` aria-label="Mais opções da ficha">⋯</button>`) +
    `<select data-cp="papel" aria-label="Papel"${soLeitura ? ' disabled' : ''}><option value="">Escolha o papel</option>` +
    Object.entries(catalogo.PAPEIS)
      .map(([k, p]) => `<option value="${k}"${ficha.cp.papel === k ? ' selected' : ''}>${esc(p.n)}</option>`)
      .join('') +
    `</select>\n`
  );
}
function cartaoDaArmaduraCpHTML(ficha, C, x, parte, nome) {
  const armadura = x.armad[parte];
  return (
    `<div class="card"><h3>${nome}</h3>` +
    `<select data-cp="armad.${parte}.k" aria-label="Armadura de ${nome}"${soLeitura ? ' disabled' : ''}>` +
    `<option value="">Nenhuma</option>` +
    [
      ...C.ARMAD,
      ...(typeof cpArmaduraSubDisponiveis === 'function' ? cpArmaduraSubDisponiveis(ficha).filter(d => !C.ARMAD.some(y => y[0] === d[0])) : []),
      ...(armadura.k &&
      !C.ARMAD.some(y => y[0] === armadura.k) &&
      cpArmaduraDe(armadura.k) &&
      !(typeof cpArmaduraSubDisponiveis === 'function' && cpArmaduraSubDisponiveis(ficha).some(y => y[0] === armadura.k))
        ? [cpArmaduraDe(armadura.k)]
        : [])
    ]
      .map(
        d => `<option value="${d[0]}"${armadura.k === d[0] ? ' selected' : ''}>${esc(d[1])} (PB ${d[2]}${d[3] ? ', ' + d[3] + ' REF/DES/MOV' : ''})</option>`
      )
      .join('') +
    `</select>` +
    (armadura.k
      ? `<div class="row" style="gap:8px;align-items:center;margin-top:8px"><span>PB atual</span>` +
        cpCampoHTML('armad.' + parte + '.pbAt', armadura.pbAt, { n: 1, lab: 'PB atual de ' + nome, st: 'width:80px' }) +
        `<span class="mute">de ${armadura.pb}</span>` +
        cpBotaoHTML('cpAbl', '−1', 'data-k="' + parte + '" aria-label="Desgastar a armadura em 1"') +
        cpBotaoHTML('cpConserta', 'Consertar', 'data-k="' + parte + '"', 'btn sm ghost') +
        `</div>`
      : '') +
    `</div>`
  );
}
function cartaoDaArmaCpHTML(arma, i) {
  return (
    `<div class="card cparma"><div class="row" style="gap:8px;align-items:center">` +
    cpCampoHTML('armas.' + i + '.n', arma.n, { lab: 'Nome da arma', st: 'flex:1' }) +
    cpBotaoHTML('cpDel', '✕', 'data-t="armas" data-i="' + i + '" aria-label="Tirar arma"', 'btn sm ghost') +
    `</div>\n  <div class="cpg"><label>Dano ` +
    cpCampoHTML('armas.' + i + '.dano', arma.dano, { lab: 'Dano' }) +
    `</label><label>Munição ` +
    cpCampoHTML('armas.' + i + '.mun', arma.mun, { n: 1, lab: 'Munição' }) +
    `</label><label>de ` +
    cpCampoHTML('armas.' + i + '.cap', arma.cap, { n: 1, lab: 'Capacidade' }) +
    `</label><label>CDT ` +
    cpCampoHTML('armas.' + i + '.cdt', arma.cdt, { n: 1, lab: 'CDT' }) +
    `</label></div>` +
    (typeof cpArmaExtrasHTML === 'function' ? cpArmaExtrasHTML(arma, i) : '') +
    `\n  <div class="row" style="gap:6px;flex-wrap:wrap">` +
    (arma.per ? cpBotaoHTML('cpRola', '🎯 Atacar (' + esc((cpPericiaDe(arma.per) || [])[1] || '') + ')', 'data-k="' + arma.per + '"', 'btn sm pri') : '') +
    (arma.dano ? cpBotaoHTML('cpDano', '💥 Dano ' + esc(arma.dano), 'data-i="' + i + '"') : '') +
    (arma.cap ? cpBotaoHTML('cpTiro', '− 1 tiro', 'data-i="' + i + '"') : '') +
    (arma.cap ? cpBotaoHTML('cpRecarga', 'Recarregar', 'data-i="' + i + '"') : '') +
    `</div>` +
    (arma.nt ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${esc(arma.nt)}</p>` : '') +
    `</div>`
  );
}
function grupoDePericiasHTML(ficha, contas, cp, g, gn, L) {
  return (
    `<details class="card cpper" open data-g="${g}"><summary><h3>${gn}</h3></summary>` +
    L.map(pericia => {
      const chave = pericia[0];
      if (CP_MULTIPLO.has(chave)) {
        const it = cp.perE.map((e, i) => [e, i]).filter(([e]) => e.k === chave);
        return (
          `<div class="cpperm">` +
          `<div class="mute cpsub" title="${esc(pericia[6])}">${esc(pericia[1])} (${pericia[3].toUpperCase()})${pericia[4] ? ' ×2' : ''}` +
          (buscaDePericias.desc ? ` <small class="cpdx">${esc(pericia[6])}</small>` : '') +
          ` ` +
          cpBotaoHTML('cpAdd', '+', 'data-t="perE" data-k="' + chave + '" aria-label="Adicionar ' + esc(pericia[1]) + '"', 'btn sm ghost') +
          `</div>` +
          it
            .map(
              ([e, i]) =>
                `<div class="cpl" data-n="${esc(tiraAcentos(pericia[1] + ' ' + inglesDoCp(pericia[1]) + ' ' + e.d))}">` +
                `<button class="cpn" data-a="cpRola" data-k="#${i}">${esc(pericia[1])}</button>` +
                cpCampoHTML('perE.' + i + '.d', e.d, { ph: 'Qual?', lab: 'Qual ' + pericia[1] }) +
                cpCampoHTML('perE.' + i + '.nv', e.nv, { n: 1, lab: 'Nível' }) +
                `<b class="cpb">${contas.at[pericia[3]] + e.nv}</b>` +
                cpBotaoHTML('cpDel', '✕', 'data-t="perE" data-i="' + i + '" aria-label="Tirar"', 'btn sm ghost') +
                `</div>`
            )
            .join('') +
          `</div>`
        );
      }
      const nv = +cp.per[chave] || 0,
        cu = cpCustoDaPericia(nv + 1, pericia[4]);
      return (
        `<div class="cpl" data-n="${esc(tiraAcentos(pericia[1] + ' ' + inglesDoCp(pericia[1])))}">` +
        `<button class="cpn" data-a="cpRola" data-k="${chave}" title="${esc(pericia[6])}">${esc(pericia[1])} ` +
        `<small class="mute">${pericia[3].toUpperCase()}${pericia[4] ? ' ×2' : ''}</small>` +
        (buscaDePericias.desc ? `<small class="cpdx">${esc(pericia[6])}</small>` : '') +
        `</button>${cpCampoHTML('per.' + chave, nv, { n: 1, lab: pericia[1] + ': nível' })}` +
        (() => {
          const ex = typeof cpPericiaExtras === 'function' ? cpPericiaExtras(ficha, chave) : [],
            so = ex.reduce((s, e) => s + e[1], 0);
          return (
            `<b class="cpb" title="Base: nível + atributo${ex.map(e => ' + ' + esc(e[0]) + ' (' + e[1] + ')').join('')}` +
            `">${contas.at[pericia[3]] + nv + so}${ex.length ? '<small aria-hidden="true">⚡</small>' : ''}</b>`
          );
        })() +
        `<button class="btn sm ghost" data-a="cpPM" data-k="${chave}" title="Subir para ${nv + 1} por ${cu} PM"` +
        ` aria-label="Subir ${esc(pericia[1])} gastando ${cu} PM"${cp.pm < cu || nv >= 10 || soLeitura ? ' disabled' : ''}>↑</button>` +
        `</div>`
      );
    }).join('') +
    `</details>`
  );
}
/* as abas; fora da ficha rápida, com a barra lateral e a barra do pé */
function abasCpHTML(ficha, contas, at, perG, armas, armad, cyber, crit, FRB) {
  const abas =
    `<nav class="tabs cptabs">` +
    CP_ABAS.map(
      ([k, n]) => `<button data-a="cpAba" data-v="${k}" class="${abaDoCyberpunk === k ? 'on' : ''}" aria-pressed="${abaDoCyberpunk === k}">${n}</button>`
    ).join('') +
    `</nav>\n ` +
    cpAbaHTML(ficha, contas, { at, perG, armas, armad, cyber, crit });
  return FRB ? abas : `<div class="flay cpflay">${cpLadoHTML(ficha, contas)}<div class="cpmain">${abas}</div></div>${cpBarraPeHTML(ficha, contas)}`;
}
/* PV com os botões, o estado de ferimento e a Resistência à Morte */
function vidaCpHTML(contas, pv, maximo, fer) {
  return (
    `<div class="card cppv"><div class="mute">Pontos de Vida</div>` +
    `<div class="row" style="gap:6px;align-items:center;justify-content:center">` +
    cpBotaoHTML('cpPv', '−', 'data-v="-1" aria-label="Perder 1 PV"') +
    `<span class="big">${pv}</span><span class="mute">/ ${maximo}</span>` +
    cpBotaoHTML('cpPv', '+', 'data-v="1" aria-label="Recuperar 1 PV"') +
    `</div><div class="row" style="gap:6px;justify-content:center">` +
    cpCampoHTML('pvd', '', { n: 1, ph: '±', lab: 'Somar ou tirar PV', st: 'width:70px' }) +
    cpBotaoHTML('cpPv', 'Aplicar', 'data-v="campo"', 'btn sm ghost') +
    `</div>` +
    `<div class="mute" style="font-size:13px">Gravemente ferido em ${contas.gf} · Resistência à Morte ${contas.rm}</div>` +
    (fer ? `<div class="info" style="font-size:13px">${fer}</div>` : '') +
    cpBotaoHTML('cpMorte', 'Rolar Resistência à Morte', '', 'btn sm ghost')
  );
}
function habilidadeDoPapelHTML(P, x) {
  return P
    ? `<span class="chip" title="${esc(P.habTx)}">${esc(P.hab)} <b>${x.hab}</b></span>` +
        cpBotaoHTML('cpRola', '🎲 Rolar', 'data-k="@hab" aria-label="Rolar ' + esc(P.hab) + '"') +
        `<button class="btn sm ghost" data-a="cpPM" data-k="@hab"` +
        ` title="Subir para ${x.hab + 1} por ${cpCustoDaHabilidade(x.hab + 1)} PM"` +
        ` aria-label="Subir ${esc(P.hab)} gastando ${cpCustoDaHabilidade(x.hab + 1)} PM"` +
        (x.pm < cpCustoDaHabilidade(x.hab + 1) || x.hab >= 10 || soLeitura ? ' disabled' : '') +
        `>↑ Subir</button>`
    : '';
}
/* um cyberware: nome, parte do corpo, Humanidade, custo e notas */
function implanteHTML(implante, i) {
  return (
    `<div class="card cpcy"><div class="cpcyt">` +
    cpCampoHTML('cyber.' + i + '.n', implante.n, { ph: 'Nome', lab: 'Cyberware' }) +
    cpBotaoHTML('cpDel', '✕', 'data-t="cyber" data-i="' + i + '" aria-label="Tirar cyberware"', 'btn sm ghost') +
    `</div><div class="cpcyd">` +
    `<select data-cp="cyber.${i}.parte" aria-label="Parte do corpo"${soLeitura ? ' disabled' : ''}>` +
    `<option value="">Parte</option>` +
    CP_PARTES.map(q => `<option${implante.parte === q ? ' selected' : ''}>${q}</option>`).join('') +
    `</select><label>Hum. ` +
    cpCampoHTML('cyber.' + i + '.hum', implante.hum, { n: 1, lab: 'Humanidade perdida' }) +
    `</label><label>eb ` +
    cpCampoHTML('cyber.' + i + '.custo', implante.custo, { n: 1, lab: 'Custo' }) +
    `</label></div>` +
    `<textarea data-cp="cyber.${i}.nt" aria-label="Notas" rows="3"` +
    ` placeholder="Notas"${soLeitura ? ' disabled' : ''}>${esc(implante.nt)}</textarea></div>`
  );
}
function cpDesenhaFicha() {
  const ficha = fichaAberta();
  if (!ficha) {
    vaiPara('inicio');
    return;
  }
  if (cprEsperaCatalogo($('#v-ficha'), desenhaFicha)) return;
  cpAbasCarrega();
  aplicaTema(ficha);
  const contas = cpCalcula(ficha),
    catalogo = window.CPR,
    papel = catalogo.PAPEIS[ficha.cp.papel],
    cp = ficha.cp,
    pv = +ficha.pv.atual;
  const at = catalogo.AT.map(([k, s, n]) => {
    const ef = contas.at[k],
      bs = cp.at[k];
    return (
      `<div class="card cpat">` +
      `<button class="cpatb" data-a="cpRola" data-k="@${k}" aria-label="Rolar ${n}"` +
      ` title="${esc(CP_DESCRICAO_DO_ATRIBUTO[k] || '')}"><span class="ttl">${s}</span><span class="big">${ef}</span>` +
      (ef !== bs ? `<span class="sm">base ${bs}</span>` : `<span class="sm cpatn">${n}</span>`) +
      `</button>${cpCampoHTML('at.' + k, bs, { n: 1, lab: n + ' (base)' })}</div>`
    );
  }).join('');
  const perB = Object.entries(catalogo.G).map(([g, gn]) => {
    const L = catalogo.PER.filter(p => p[2] === g);
    return [L.length + 1 + cp.perE.filter(e => L.some(p => p[0] === e.k)).length, grupoDePericiasHTML(ficha, contas, cp, g, gn, L)];
  });
  const perG = cpDivideEmColunas(perB, cpColunasDePericia());
  const armas = cp.armas.map((arma, i) => cartaoDaArmaCpHTML(arma, i)).join('');
  const armad = [
    ['cabeca', 'Cabeça'],
    ['corpo', 'Corpo']
  ]
    .map(([p, n]) => cartaoDaArmaduraCpHTML(ficha, catalogo, cp, p, n))
    .join('');
  const cyber = cp.cyber.map((implante, i) => implanteHTML(implante, i)).join('');
  const crit = cp.crit
    .map(
      (y, i) =>
        `<div class="cpl cpcrit"><b style="flex:1">${esc(y.n)}</b>` +
        `<span class="mute" style="flex:3;font-size:14px">${esc(y.tx)}</span>` +
        cpBotaoHTML('cpDel', '✕', 'data-t="crit" data-i="' + i + '" aria-label="Tirar lesão"', 'btn sm ghost') +
        `</div>`
    )
    .join('');
  const maximo = contas.pv,
    fer = contas.ferido === 'mortal' ? 'Mortalmente ferido: −4 em tudo e −6 em MOV' : contas.ferido === 'grave' ? 'Gravemente ferido: −2 em tudo' : '';
  const FRB = FICHA_RAPIDA.ab && view === 'sessao' && $('#fichaRapB'),
    alvo = FRB || $('#v-ficha'),
    st0 = FRB ? FRB.scrollTop : 0;
  alvo.innerHTML =
    `${topoDaFichaCpHTML(ficha, catalogo, cp, FRB)}  ${habilidadeDoPapelHTML(papel, cp)}</div>\n  ` +
    (papel ? '' : '<p class="mute" style="margin:10px 0 0;font-size:14px">Escolha o papel para ver a Habilidade do Papel.</p>') +
    `</div>\n  ${vidaCpHTML(contas, pv, maximo, fer)}</div></section>\n ` +
    abasCpHTML(ficha, contas, at, perG, armas, armad, cyber, crit, FRB) +
    `\n ` +
    (FRB
      ? ''
      : `<div class="row" style="justify-content:space-between;margin:20px 0">` +
        `<button class="btn" data-a="cpVolta">← Suas fichas</button>` +
        (soLeitura ? '' : `<button class="btn ghost" data-a="fcmenu" data-id="${esc(ficha.id)}">… Mais</button>`) +
        `</div>`);
  if (FRB) {
    FRB.scrollTop = st0;
    cabecalhoDaFichaRapida();
  }
  if (soLeitura && ficha.id === ID_SO_LEITURA)
    alvo.querySelectorAll('input,select,textarea').forEach(e => {
      e.disabled = true;
    });
  if (buscaDePericias.q) cpBuscaAplica();
  if (!FRB) cpDepoisDeDesenhar(alvo, ficha, contas);
}
/* abas da ficha de Cyberpunk (como as da ficha de D&D) */
const CP_ABAS = [
  ['geral', 'Atributos e perícias'],
  ['papel', 'Papel'],
  ['combate', 'Combate'],
  ['equip', 'Equipamento'],
  ['cyber', 'Cyberware'],
  ['fluxo', 'Fluxovida'],
  ['perso', 'Personagem'],
  ['notas', 'Anotações']
];
function incidentesHTML() {
  return (
    `<div class="card cpbox" style="margin-top:14px"><h3>Incidentes de Humanidade ${CP_KIT_TAG}</h3>` +
    `<p class="mute" style="margin:0;font-size:13px">${esc(CPR.HUM_REGRA)}</p>\n  <div class="cpinc">` +
    [
      ['Perda', CPR.HUM_PERDA, 0],
      ['Ganho', CPR.HUM_GANHO, 1]
    ]
      .map(
        ([n, T, g]) =>
          `<div><b>${n}</b>` +
          T.map(
            ([d, texto]) =>
              `<div class="cpincl">` +
              cpBotaoHTML(
                'cpHumInc',
                '🎲 ' + d,
                'data-d="' + d + '" data-g="' + g + '" aria-label="' + n + ' de ' + d + ' de Humanidade"',
                'btn sm' + (g ? ' ghost' : '')
              ) +
              `<span class="mute">${esc(texto)}</span></div>`
          ).join('') +
          `</div>`
      )
      .join('') +
    `</div></div>`
  );
}
function atributosCpHTML(contas, partes, cp) {
  return (
    `<div class="cpatst"><h2 class="cph">Atributos</h2>` +
    (soLeitura
      ? ''
      : `<button class="btn sm ghost" data-a="cpEditaAt"` + ` aria-pressed="${cpEditandoAtributos}">${cpEditandoAtributos ? 'Concluir' : 'Editar'}</button>`) +
    `</div>\n <div class="cpats${cpEditandoAtributos ? '' : ' lendo'}">${partes.at}</div>\n ` +
    `<div class="cpchips"><span class="chip">Humanidade <b>${contas.hum}</b> / ${cp.at.emp * 10}</span>` +
    `<span class="chip">EMP atual <b>${contas.emp}</b></span><span class="chip">SOR ` +
    `<b>${cp.at.sor - cp.sorUsada}</b> / ${cp.at.sor}</span>` +
    cpBotaoHTML('cpSor', 'Gastar 1 SOR', 'data-v="1"', 'btn sm ghost') +
    cpBotaoHTML('cpSor', 'Repor SOR', 'data-v="0"', 'btn sm ghost') +
    (contas.pen ? `<span class="chip">Armadura: ${contas.pen} em REF, DES e MOV</span>` : '') +
    `</div>\n <div class="cpsec"><h2 class="cph">Perícias</h2>` +
    `<input type="search" id="cpBusca" class="cpbusca" value="${esc(buscaDePericias.q)}"` +
    ` placeholder="Buscar perícia… (Enter rola a primeira)" aria-label="Buscar perícia" autocomplete="off">` +
    `<button class="btn sm ghost" data-a="cpDesc" aria-pressed="${buscaDePericias.desc}">` +
    (buscaDePericias.desc ? 'Esconder descrições' : 'Mostrar descrições') +
    `</button><span class="mute cpdica">Toque no nome para rolar d10 + atributo + nível.</span>` +
    `<label class="cppm">Pontos de Melhoria ${cpCampoHTML('pm', cp.pm, { n: 1, lab: 'Pontos de Melhoria' })}</label></div>` +
    `<div class="cpperg">${partes.perG}</div><p class="mute cpvazio" hidden>Nenhuma perícia com esse nome.</p>`
  );
}
function cpAbaHTML(ficha, contas, H) {
  const cp = ficha.cp,
    catalogo = window.CPR;
  if (!CP_ABAS.some(a => a[0] === abaDoCyberpunk)) abaDoCyberpunk = 'geral';
  const sel = (id, lab, ops, bt) => `<div class="cpadd">${`<select id="${id}" aria-label="${lab}"${soLeitura ? ' disabled' : ''}>${ops}</select>`}${bt}</div>`;
  if (abaDoCyberpunk === 'geral') return atributosCpHTML(contas, H, cp);
  if (abaDoCyberpunk === 'combate') return cpCombateHTML(ficha, contas, H, sel);
  if (abaDoCyberpunk === 'papel') return cpAbaDoModulo('cpPapelHTML', ficha, contas);
  if (abaDoCyberpunk === 'equip') return cpAbaDoModulo('cpEquipHTML', ficha, H, sel);
  if (abaDoCyberpunk === 'cyber') {
    const tot = cp.cyber.reduce((s, y) => s + (+y.hum || 0), 0);
    return (
      `<div class="cpchips" style="margin-top:4px"><span class="chip">Humanidade ` +
      `<b>${contas.hum}</b> / ${cp.at.emp * 10}</span><span class="chip">EMP atual ` +
      `<b>${contas.emp}</b> (base ${cp.at.emp})</span><span class="chip">Perdida com cyberware <b>${tot}</b></span></div>\n ` +
      `<p class="mute cpdica" style="margin:6px 0 12px">A Humanidade perdida de cada peça sai da Humanidade (EMP × 10); o EMP` +
      ` atual acompanha.</p>\n ${cpAbaDoModulo('cpCyberHTML', ficha)}\n ` +
      sel(
        'cpCyberSel',
        'Cyberware do catálogo',
        `<option value="">Outro jeito: cyberware do catálogo (ou em branco)…</option>` +
          CP_PARTES.map(q => {
            const L = catalogo.CYBER.filter(y => y[2] === q && cpFonteLiberada(cp.fontes, y[0]));
            return L.length
              ? `<optgroup label="${q}">${L.map(y => `<option value="${y[0]}">${esc(y[1])} · ${y[4]} eb · Hum. ${y[5]}</option>`).join('')}</optgroup>`
              : '';
          }).join(''),
        cpBotaoHTML('cpAdd', '+ Cyberware', 'data-t="cyber"')
      ) +
      `\n ${cpTemKit(ficha) ? incidentesHTML() : ''}\n <div class="card cpbox cphumx" style="margin-top:14px">` +
      `<h3>Ganhar ou perder Humanidade</h3>` +
      `<p class="mute" style="margin:0;font-size:13px">Escreva quanto e confirme. Serve para terapia, traumas, cyberware novo` +
      ` depois da criação ou o que o mestre pedir.</p>\n  <div class="row cphumr">` +
      `<input id="cpHumV" aria-label="Quantos pontos de Humanidade" type="number" min="1" max="99" inputmode="numeric"` +
      ` placeholder="Pontos" value="">` +
      `<input id="cpHumM" type="text" maxlength="80" placeholder="Motivo (opcional)" aria-label="Motivo">` +
      `<button class="btn sm" data-a="cpHumAj" data-g="0">− Perder</button>` +
      `<button class="btn sm ghost" data-a="cpHumAj" data-g="1">+ Ganhar</button></div>\n  ` +
      `<p class="mute" style="margin:6px 0 0;font-size:13px">Saldo fora do cyberware: <b>` +
      (cp.humOutro > 0 ? '−' + cp.humOutro + ' (perdidos)' : cp.humOutro < 0 ? '+' + -cp.humOutro + ' (recuperados)' : '0') +
      `</b>` +
      (cp.humOutro ? ` · ${cpBotaoHTML('cpHumZera', 'Zerar saldo', '', 'btn sm ghost')}` : '') +
      `</p></div>`
    );
  }
  if (abaDoCyberpunk === 'perso') return cpAbaDoModulo('cpPersonagemHTML', ficha);
  if (abaDoCyberpunk === 'fluxo') return cpAbaDoModulo('cpFluxoHTML', ficha);
  return (
    `<div class="cpduas"><div><h2 class="cph">Notas</h2>` +
    `<textarea data-cp="notas" aria-label="Notas"` +
    ` style="min-height:300px"${soLeitura ? ' disabled' : ''}>${esc(cp.notas)}</textarea></div>` +
    `<div><h2 class="cph">Evolução</h2>${cpAbaDoModulo('cpPontosDeMelhoriaHTML', ficha)}</div></div>`
  );
}
/* aba Combate: vida, dano recebido pela armadura, iniciativa, ataques, lesões e Resistência à Morte */
const CP_BRIGA = t => (t <= 4 ? 1 : t <= 6 ? 2 : t <= 10 ? 3 : 4);
function cpBrigaDano(f) {
  const t = typeof cpTcoDoCyber === 'function' ? cpTcoDoCyber(f) : f.cp.at.tco,
    braco = (f.cp.cyber || []).some(y => /cyberbra[cç]o/i.test(y.n));
  return Math.max(CP_BRIGA(t), braco ? 2 : 0) + 'd6';
}
function pvNoCombateCpHTML(contas, maximo, pv, pct, est, pb) {
  return (
    `<div class="cols cpcbt"><div class="grid">\n <div class="card cpvida cp-${est[0]}">` +
    `<div class="row" style="justify-content:space-between;align-items:baseline">` +
    `<h3>Pontos de Vida</h3><span class="cpest">${est[1]}</span></div>\n  ` +
    `<div class="cphpn"><b>${pv}</b><span>/ ${maximo}</span></div>` +
    `<div class="cphpbar" style="--gf:${(contas.gf / maximo) * 100}%"><i style="width:${pct}%"></i></div>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">${est[2]} Gravemente ferido em ${contas.gf}.</p>\n  ` +
    `<div class="cpdano">` +
    `<input id="cpDanoV" type="number" inputmode="numeric" min="0" placeholder="Dano"` +
    ` aria-label="Dano recebido"${soLeitura ? ' disabled' : ''}>\n   ` +
    `<select id="cpDanoL" aria-label="Onde acertou"${soLeitura ? ' disabled' : ''}>` +
    `<option value="corpo">Corpo (PB ${pb('corpo')})</option>` +
    `<option value="cabeca">Cabeça (PB ${pb('cabeca')}, dano ×2)</option>` +
    `<option value="direto">Direto nos PV</option></select>\n   <label class="cpchk">` +
    `<input type="checkbox" id="cpDanoB"${soLeitura ? ' disabled' : ''}> arma branca (metade da PB)` +
    `</label>\n   ${cpBotaoHTML('cpRecebe', 'Receber dano', '', 'btn')}${cpBotaoHTML('cpCura', 'Curar', '', 'btn ghost')}` +
    `</div>\n  <div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpMorte', '💀 Resistência à Morte (' + contas.rm + ')', '', 'btn sm' + (contas.ferido === 'mortal' ? ' pri' : ' ghost')) +
    cpBotaoHTML('cpPv', 'Estabilizar em 1 PV', 'data-v="estab"', 'btn sm ghost') +
    `</div>`
  );
}
function linhaDeAtaqueCpHTML(base, arma, i) {
  return (
    `<div class="cpatq">` +
    `<div class="cpatqn"><b>${esc(arma.n || 'Arma')}</b>` +
    `<small class="mute">${esc((cpPericiaDe(arma.per) || [])[1] || 'sem perícia')}${arma.per ? ' · base ' + base(arma.per) : ''}` +
    `</small></div>\n  ` +
    (arma.per
      ? cpBotaoHTML(
          'cpRola',
          '🎯 Atacar',
          'data-k="' + arma.per + '" data-atq="1" data-i="' + i + '" data-nome="' + esc(arma.n) + '" aria-label="Atacar com ' + esc(arma.n) + '"',
          'btn sm pri'
        )
      : '') +
    (arma.dano ? cpBotaoHTML('cpDano', '💥 ' + esc(arma.dano), 'data-i="' + i + '" aria-label="Dano de ' + esc(arma.n) + '"') : '') +
    `\n  ` +
    (arma.cap
      ? `<span class="cpmun${arma.mun ? '' : ' zero'}" title="Munição">${arma.mun}/${arma.cap}</span>` +
        cpBotaoHTML('cpTiro', '−1', 'data-i="' + i + '" aria-label="Gastar 1 tiro de ' + esc(arma.n) + '"', 'btn sm ghost') +
        cpBotaoHTML('cpRecarga', '↺', 'data-i="' + i + '" aria-label="Recarregar ' + esc(arma.n) + '"', 'btn sm ghost') +
        (typeof cpMunicaoSelectHTML === 'function' ? cpMunicaoSelectHTML(arma, i) : '')
      : '') +
    (arma.enc ? cpBotaoHTML('cpDesencrava', '⚠ Encravada: desencravar (Ação)', 'data-i="' + i + '"', 'btn sm') : '') +
    `</div>`
  );
}
function cpCombateHTML(ficha, contas, partes, sel) {
  const cp = ficha.cp,
    maximo = contas.pv,
    pv = +ficha.pv.atual,
    pct = Math.max(0, Math.min(100, (pv / maximo) * 100)),
    catalogo = window.CPR;
  const est =
    contas.ferido === 'mortal'
      ? ['mortal', 'Mortalmente ferido', '−4 em tudo e −6 em MOV. Role a Resistência à Morte no começo de cada turno.']
      : contas.ferido === 'grave'
        ? ['grave', 'Gravemente ferido', '−2 em todas as ações.']
        : ['ok', 'Em pé', 'Sem penalidade de ferimento.'];
  const base = k => {
    const p = cpPericiaDe(k);
    return p ? contas.at[p[3]] + (+cp.per[k] || 0) + contas.mod : 0;
  };
  const pb = q => {
    const a = cp.armad[q];
    return a && a.k ? a.pbAt : 0;
  };
  const ataque = (a, i) => linhaDeAtaqueCpHTML(base, a, i);
  const briga = { n: 'Briga (desarmado)', per: 'briga', dano: cpBrigaDano(ficha) };
  return (
    `${pvNoCombateCpHTML(contas, maximo, pv, pct, est, pb)}</div>\n <div class="card cpbox"><h3>Armadura</h3>` +
    [
      ['cabeca', 'Cabeça'],
      ['corpo', 'Corpo']
    ]
      .map(([q, n]) => {
        const a = cp.armad[q];
        return a && a.k
          ? `<div class="cpl"><span class="cpn">${n}: ${esc(a.n)}</span><b class="cpb">${a.pbAt}</b>` +
              `<span class="mute">/ ${a.pb}</span>` +
              cpBotaoHTML('cpAbl', '−1', 'data-k="' + q + '" aria-label="Desgastar a armadura de ' + n + '"', 'btn sm ghost') +
              cpBotaoHTML('cpConserta', '↺', 'data-k="' + q + '" aria-label="Consertar a armadura de ' + n + '"', 'btn sm ghost') +
              `</div>`
          : `<div class="cpl"><span class="cpn">${n}</span><span class="mute">sem armadura</span></div>`;
      })
      .join('') +
    (contas.pen ? `<p class="mute" style="margin:0;font-size:13px">Armadura pesada: ${contas.pen} em REF, DES e MOV.</p>` : '') +
    (typeof cpEscudoHTML === 'function' ? cpEscudoHTML(ficha) : '') +
    `</div>\n </div><div class="grid">\n <div class="card cpbox"><h3>Turno</h3>` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpIni', '⚡ Iniciativa (REF ' + contas.at.ref + (cpIniciativaBonus(ficha) ? ' +2 Kerenzikov' : '') + ')', '', 'btn pri') +
    cpBotaoHTML('cpRola', 'Evasão (' + base('evasao') + ')', 'data-k="evasao"', 'btn') +
    cpBotaoHTML('cpEncarada', '👁 Encarada (' + (contas.at.cool + (+cp.rep || 0)) + ')', 'title="FRI + Reputação + 1d10 contra o outro lado"', 'btn') +
    (ficha.cp.papel && CPR.PAPEIS[ficha.cp.papel]
      ? cpBotaoHTML('cpRola', esc(CPR.PAPEIS[ficha.cp.papel].hab) + ' (' + cp.hab + ')', 'data-k="@hab"', 'btn')
      : '') +
    `</div>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">MOV ${contas.at.mov}: anda até ${contas.at.mov * 2} m por turno (corre` +
    ` o dobro com a Ação de Correr).` +
    (contas.at.ref >= 8 ? ' Com REF 8 ou mais, pode esquivar de tiros com Evasão.' : '') +
    `</p></div>\n <div class="card cpbox"><h3>Ataques</h3>` +
    (cp.armas.map(ataque).join('') || '<p class="mute" style="margin:0">Nenhuma arma. Adicione na aba Equipamento.</p>') +
    ataque(briga, -1).replace(/data-a="cpDano" data-i="-1"/, 'data-a="cpDanoBriga"') +
    `</div>\n ${cpGranHTML(ficha)}\n <div class="card cpbox"><h3>Lesões críticas e vícios</h3>` +
    (partes.crit || '<p class="mute" style="margin:0">Nenhuma lesão crítica.</p>') +
    sel(
      'cpCritSel',
      'Lesão crítica',
      `<option value="">Lesão crítica…</option><optgroup label="Corpo">` +
        catalogo.CRIT.corpo.map((l, i) => `<option value="corpo.${i}">${esc(l[0])}</option>`).join('') +
        `</optgroup><optgroup label="Cabeça">` +
        catalogo.CRIT.cabeca.map((l, i) => `<option value="cabeca.${i}">${esc(l[0])}</option>`).join('') +
        `</optgroup>`,
      cpBotaoHTML('cpAdd', '+ Lesão', 'data-t="crit"')
    ) +
    `<div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpCritRola', '🎲 Lesão no corpo', 'data-k="corpo"', 'btn sm ghost') +
    cpBotaoHTML('cpCritRola', '🎲 Lesão na cabeça', 'data-k="cabeca"', 'btn sm ghost') +
    `</div>` +
    `<label class="cpfx">` +
    `<span>Vícios</span>${cpCampoHTML('vicios', cp.vicios, { lab: 'Vícios' })}</label>` +
    `</div>\n ${cpAbaDoModulo('cpSaudeHTML', ficha, contas)}\n </div></div>`
  );
}
/* perícias: os grupos são divididos em 3 colunas de altura parecida (o maior grupo vai para a coluna mais curta) */
function cpDivideEmColunas(B, n = 3) {
  const C = Array.from({ length: n }, () => ({ h: 0, L: [] }));
  B.map((b, i) => [...b, i])
    .sort((a, b) => b[0] - a[0])
    .forEach(b => {
      const c = C.reduce((m, x) => (x.h < m.h ? x : m));
      c.h += b[0];
      c.L.push(b);
    });
  return C.map(
    c =>
      `<div class="cpcol">${c.L.sort((a, b) => a[2] - b[2])
        .map(b => b[1])
        .join('')}</div>`
  ).join('');
}
