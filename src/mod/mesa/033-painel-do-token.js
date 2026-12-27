/* ================= PAINEL DO TOKEN =================
   O cartão que abre ao tocar num token: nome, PV, CA, condições e as opções de quem pode mexer nele.
   Veio da antiga 030-invisibilidade-enxerga.js (separado em 26/12). */
function condicoesDoTokenHTML(token, info, cds) {
  return (
    (info.cond.length
      ? `<div class="chips" style="margin-top:8px">` +
        info.cond
          .map(k => CONDICOES.find(c => c[0] === k))
          .filter(Boolean)
          .map(
            c =>
              `<button class="chip on" data-a="mpcond" data-id="${esc(token.id)}" data-v="${c[0]}" title="Tirar">` +
              `<span class="cdot" style="background:${(CORES_DAS_CONDICOES[c[0]] || ['#888'])[0]}"></span>${c[2]} ×</button>`
          )
          .join('') +
        `</div>`
      : '') +
    `<details class="mpconds"${window._cdOpen ? ' open' : ''}>` +
    `<summary>Condições${info.cond.length ? ' (' + info.cond.length + ')' : ''}</summary>` +
    `<div class="chips" style="margin-top:6px">` +
    cds
      .map(
        c =>
          `<button class="chip${info.cond.includes(c[0]) ? ' on' : ''}" data-a="mpcond" data-id="${esc(token.id)}"` +
          ` data-v="${c[0]}"><span class="cdot" style="background:${(CORES_DAS_CONDICOES[c[0]] || ['#888'])[0]}"></span>${c[2]}` +
          (c[0] === 'exausto' && info.cond.includes('exausto') ? ' ' + (info.exa || 1) : '') +
          `</button>`
      )
      .join('') +
    `</div>`
  );
}
/* o que se usa em toda rodada: dano e cura (Enter aplica o dano). Os números ficam em "Mais opções" */
function monstroNoTokenHTML(token) {
  return (
    `<div class="expr" style="margin-top:8px">` +
    `<input id="mp-q" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">` +
    `<button class="btn sm" data-a="mpdano" data-v="${esc(token.id)}" style="color:var(--acc)">− Dano</button>` +
    `<button class="btn sm" data-a="mpcura" data-v="${esc(token.id)}" style="color:var(--ok)">+ Cura</button></div>` +
    `<div style="margin-top:6px">${tipoSelecionado('mp-qt')}</div>\n`
  );
}
function numerosDoMonstroHTML(token, dados) {
  const campo = (k, nome, valor) =>
    `<div><label for="mpst-${k}">${nome}</label>` +
    `<input id="mpst-${k}" type="number" inputmode="numeric" data-mpst="${k}" data-id="${esc(token.id)}" value="${esc(valor)}"></div>`;
  return (
    `<div class="mini mpshp" style="margin-top:8px">` +
    campo('hp', 'PV', dados.hp ?? '') +
    campo('max', 'PV máx.', dados.max ?? '') +
    campo('temp', 'PV temp.', dados.temp || '') +
    campo('ca', 'CA', dados.ca ?? '') +
    `</div>`
  );
}
function pnjDoCyberpunkHTML(token, dados, st) {
  return (
    `<div class="mini mpshp cpnpc">${st('hp', 'PV')}${st('max', 'PV máx.')}${st('ref', 'REF')}${st('ca', 'PB corpo')}${st('cab', 'PB cabeça')}${st('esq', 'Evasão')}${st('mov', 'MOV')}` +
    `</div><p class="cpnpch">Evasão = DES + perícia Evasão.` +
    (cpPnjMod(dados) ? ` Ferido: ${cpPnjMod(dados)} em ataques e Evasão.` : '') +
    ((dados.crit || []).length
      ? `<br>Lesões: <b>${dados.crit.map(x => esc(x.n)).join(', ')}</b>` +
        (() => {
          const o = cpCriticoModificadores({ crit: dados.crit });
          return (
            (o.mov ? ` · MOV ${o.mov}` : '') +
            (o.dist ? ` · ${o.dist} à distância` : '') +
            (o.cc ? ` · ${o.cc} corpo a corpo` : '') +
            (o.semEsq ? ' · sem esquiva' : '')
          );
        })() +
        ` <button class="btn sm ghost" data-a="cpPnjCura" data-id="${esc(token.id)}">Tirar lesões</button>`
      : '') +
    `</p>` +
    ((dados.armas || []).length
      ? `<div class="cpnpcw">` +
        dados.armas
          .map(
            (w, j) =>
              `<div class="cpnpcwl"><span>` +
              `<b>${esc(w.n)}</b> · ${esc(w.dano)} · base ${w.base}${w.cap ? ` · <b>${+w.mun || 0}/${w.cap}</b>` : ''}</span>` +
              (w.cap && (+w.mun || 0) < w.cap
                ? `<button class="btn sm ghost" data-a="cpPnjRec" data-id="${esc(token.id)}" data-v="${j}">🎒 Recarregar</button>`
                : '') +
              `</div>`
          )
          .join('') +
        `</div>`
      : '') +
    `\n  <div class="expr" style="margin-top:8px">` +
    `<input id="mp-q" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">`
  );
}
function aneisDeMarcacaoHTML(token, pode) {
  let maximo = '';
  if (pode)
    maximo +=
      `<label style="margin-top:10px">Anéis de marcação</label>` +
      `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">` +
      ANEL_COR.map(
        ([c, n]) =>
          `<button class="mtcor${((token.dados || {}).aneis || []).includes(c) ? ' on' : ''}" data-a="mpanel"` +
          ` data-id="${esc(token.id)}" data-v="${c}" style="background:${c}" aria-label="Anel ${n}" title="${n}"></button>`
      ).join('') +
      `<span style="flex:1"></span>` +
      `<button class="btn sm${(token.dados || {}).trava ? ' pri' : ' ghost'}" data-a="mptrv" data-v="${esc(token.id)}">` +
      ((token.dados || {}).trava ? '🔒 Posição travada' : '🔓 Travar posição') +
      `</button></div>`;
  return maximo;
}
/* o mestre escolhe o que os jogadores veem: os números, só a barra ou nada */
function mostrarVidaHTML(token, dados, valores) {
  return (
    `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0;font-size:13px">` +
    `<input type="checkbox" data-mppub="${esc(token.id)}"${dados.pub ? ' checked' : ''}` +
    ` style="width:18px;min-height:18px"> Mostrar ${valores} aos jogadores</label>` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0;font-size:13px"` +
    ` title="Os jogadores veem a barra diminuir, sem os números">` +
    `<input type="checkbox" data-mpbarra="${esc(token.id)}"${dados.barra ? ' checked' : ''}${dados.pub ? ' disabled' : ''}` +
    ` style="width:18px;min-height:18px"> Mostrar só a barra de vida (sem números)</label>`
  );
}
function segundaFormaHTML(token, info, dados) {
  return (
    `<label style="margin-top:10px">Segunda forma${info.ficha ? ' (transformação)' : ''}</label>` +
    `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label class="btn sm" style="cursor:pointer">` +
    (MAPA.imgs2[token.id] ? 'Trocar imagem da 2ª forma' : 'Imagem da 2ª forma') +
    `<input type="file" accept="image/*" data-mpimg2="${esc(token.id)}" hidden></label>` +
    (MAPA.imgs2[token.id] ? `<img src="${imagemSegura(MAPA.imgs2[token.id])}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover">` : '') +
    `<input data-mpst="nome2" data-id="${esc(token.id)}" value="${esc(dados.nome2 || '')}"` +
    ` placeholder="Nome da forma (ex.: Urso)" aria-label="Nome da 2ª forma" style="flex:1;min-width:140px">` +
    (MAPA.imgs2[token.id] || dados.nome2
      ? `<button class="btn sm${dados.forma ? ' pri' : ''}" data-a="mpforma"` +
        ` data-v="${esc(token.id)}">${dados.forma ? '↩ Voltar à forma normal' : '⇄ Transformar'}</button>`
      : '') +
    `</div>`
  );
}
function visaoELuzDoTokenHTML(token, dados) {
  return (
    `<div class="mini" style="margin-top:10px"><div><label for="mpst-ve">Visão no escuro (m)</label>` +
    `<input id="mpst-ve" type="number" min="0" step="1.5" data-mpst="ve" data-id="${esc(token.id)}"` +
    ` value="${esc(dados.ve ?? '')}" placeholder="` +
    visaoNoEscuro({ ...token, dados: { ...dados, ve: undefined } }) +
    `"></div><div><label for="mpst-lz">Luz que carrega (m)</label>` +
    `<input id="mpst-lz" type="number" min="0" step="1.5" data-mpst="lz" data-id="${esc(token.id)}"` +
    ` value="${esc(dados.lz ?? '')}" placeholder="0 (tocha: 12)"></div></div>`
  );
}
function alturaDoTokenHTML(token, a, q) {
  return (
    `<div class="altl"><span>Altura</span>` +
    `<button class="btn sm ghost" data-a="mpalt" data-id="${esc(token.id)}" data-v="-1"` +
    ` aria-label="Descer"${a ? '' : ' disabled'}>−</button><b>${a ? textoEmMetros(a) : 'no chão'}</b>` +
    `<button class="btn sm ghost" data-a="mpalt" data-id="${esc(token.id)}" data-v="1" aria-label="Subir">+</button>` +
    (a
      ? `<button class="btn sm" data-a="mpcai" data-id="${esc(token.id)}"` +
        ` title="Cai até o chão${q ? ': ' + q + 'd6 de concussão e fica caído' : ''}">Cair${q ? ' (' + q + 'd6)' : ''}</button>`
      : '') +
    `</div>`
  );
}
/* para quem não controla o token: as condições, sem botões */
function condicoesEscritasHTML(info) {
  return (
    `<p style="margin:8px 0 0;font-size:14px">` +
    info.cond
      .map(k => {
        const c = CONDICOES.find(x => x[0] === k);
        return c
          ? `<span class="cdot" style="background:${(CORES_DAS_CONDICOES[k] || ['#888'])[0]}">` +
              `</span>${esc(c[2])}${k === 'exausto' && info.exa ? ' ' + info.exa : ''}`
          : '';
      })
      .join(' · ') +
    `</p>`
  );
}
function exaustaoDoTokenHTML(token, info) {
  return info.cond.includes('exausto')
    ? `<div class="row" style="gap:6px;align-items:center;margin-top:6px">` +
        `<span class="mute" style="font-size:13px">Nível de exaustão</span>` +
        `<button class="btn sm ghost" data-a="mpexa" data-id="${esc(token.id)}" data-v="-1">−</button><b>${info.exa || 1}</b>` +
        `<button class="btn sm ghost" data-a="mpexa" data-id="${esc(token.id)}" data-v="1">+</button></div>`
    : '';
}
function mapaSelecionadoExtra(token, info, pode) {
  const dados = token.dados || {},
    souMestre = SESSAO.souMestre,
    CPM = mesaEhCyberpunk(SESSAO);
  let html = '',
    maximo = '';
  if (pode && !info.ficha && CPM) {
    const st = (k, n) =>
      `<div><label for="mpst-${k}">${n}</label>` +
      `<input id="mpst-${k}" type="number" inputmode="numeric" data-mpst="${k}" data-id="${esc(token.id)}"` +
      ` value="${esc(dados[k] ?? '')}"></div>`;
    html +=
      `${pnjDoCyberpunkHTML(token, dados, st)}` +
      `<button class="btn sm" data-a="mpdano" data-v="${esc(token.id)}" style="color:var(--acc)">− Dano</button>` +
      `<button class="btn sm" data-a="mpcura" data-v="${esc(token.id)}" style="color:var(--ok)">+ Cura</button></div>\n  ` +
      `<p class="mute" style="font-size:12px;margin:6px 0 0">Com REF 8 ou mais e a Evasão preenchida, o PNJ esquiva de tiros` +
      ` sozinho. Sem PB da cabeça, vale o do corpo.</p>`;
    if (souMestre) maximo += mostrarVidaHTML(token, dados, 'PV e PB');
  } else if (pode && !info.ficha) {
    html += monstroNoTokenHTML(token);
    maximo += numerosDoMonstroHTML(token, dados);
    if (souMestre) maximo += mostrarVidaHTML(token, dados, 'PV e CA');
  } else if (pode && info.ficha)
    maximo +=
      `<p class="mute" style="font-size:13px;margin:8px 0 0">` +
      (CPM ? 'PV e PB vêm da ficha do personagem.' : 'PV, PV temporário e CA vêm da ficha do personagem.') +
      `</p>`;
  html += montariaPainel(token, pode);
  const cds = CPM ? CONDICOES.filter(c => ['caido', 'agarrado', 'cego', 'morto'].includes(c[0])) : condicoesDoSistema();
  if (pode) html += `${condicoesDoTokenHTML(token, info, cds)}</details>` + exaustaoDoTokenHTML(token, info);
  else if (info.cond.length) html += condicoesEscritasHTML(info);
  if (pode && MAPA.v2 !== false) {
    const a = alturaDe(token),
      q = Math.min(20, Math.floor(a / 3));
    // no chão, a altura é opção rara; no ar, fica à vista (com o "Cair")
    if (a) html += alturaDoTokenHTML(token, a, q);
    else maximo += alturaDoTokenHTML(token, a, q);
  }
  html += efeitoCardHTML(token, pode);
  if (pode && configDaLuz().on) maximo += visaoELuzDoTokenHTML(token, dados);
  if (pode && !info.ficha && !CPM) {
    const dd = ['res', 'imu', 'vul']
      .map(k => {
        const T = [...new Set([...tiposDe((info.mon || {})[k]), ...tiposDe(dados[k])])];
        return T.length ? NOME_DA_DEFESA[k] + ': ' + textoDosTiposDeDano({ t: T }) : '';
      })
      .filter(Boolean)
      .join(' · ');
    maximo +=
      `<div style="margin-top:10px">` +
      `<button class="btn sm ghost" data-a="deftok" data-v="${esc(token.id)}">🛡 Defesas contra dano</button> ` +
      `<small class="mute">${esc(dd || 'nenhuma')}</small></div>`;
  }
  maximo += aneisDeMarcacaoHTML(token, pode);
  if (podeCopiar(token))
    maximo +=
      `<div class="row" style="gap:6px;margin-top:10px"><button class="btn sm ghost" data-a="mselcopia" title="Copiar (Ctrl+C); cole com Ctrl+V">⧉ Copiar</button>` +
      (mesaEhCyberpunk(SESSAO) && souMestre // lá o editor do inimigo já tem o seu Duplicar, com outro apelido
        ? ''
        : `<button class="btn sm ghost" data-a="mseldup" title="Põe uma cópia ao lado (Ctrl+D)">➕ Duplicar</button>`) +
      `</div>`;
  if (pode && mapaTransforma(token)) maximo += segundaFormaHTML(token, info, dados);
  return { main: html, mais: maximo };
}
function aurasDoPainelHTML(token, AU) {
  return (
    `<div style="margin-top:8px"><label style="margin:0 0 4px">✨ Auras</label>` +
    (AU.length
      ? AU.map(
          a =>
            `<div class="row" style="gap:6px;align-items:center;font-size:12.5px;margin:2px 0">` +
            `<i style="width:12px;height:12px;border-radius:50%;border:2px dashed ${esc(a.cor || '#f5c542')};display:inline-block">` +
            `</i><span style="flex:1">${esc(a.n)} · ${a.r} m` +
            (a.sv ? ` · salvaguardas +${a.sv === 'car' ? 'CAR' : a.sv}` : '') +
            `${a.res ? ' · resistência: ' + esc(a.res) : ''}${a.auto ? ' <span class="mute">(da ficha)</span>' : ''}</span>` +
            `<button class="x" data-a="${a.auto ? 'auraautooff' : 'aurarm'}" data-v="${esc(token.id)}" data-k="${a.id}"` +
            ` aria-label="Tirar ${esc(a.n)}">×</button></div>`
        ).join('')
      : '<p class="mute" style="font-size:12px;margin:0">Nenhuma aura.</p>') +
    ((token.dados || {}).auraAutoOff
      ? `<button class="btn sm ghost" data-a="auraautoon" data-v="${esc(token.id)}" style="margin-top:4px">Mostrar aura da ficha</button>`
      : '') +
    `\n  <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">` +
    `<select data-aurapre="${esc(token.id)}" style="flex:1;min-width:140px"><option value="">+ Adicionar aura…</option>` +
    AURAS_PRONTAS.map((p, k) => `<option value="${k}">${esc(p[0])} (${p[1]} m)</option>`).join('') +
    `<option value="custom">Outra (personalizada)…</option>`
  );
}
function opcoesDoTokenHTML(token, souMestre) {
  return (
    `<div class="mpsl"><div class="tamg"><label>Tamanho ` +
    seletorDeTamanho(`data-mptam="${esc(token.id)}"`, token.tam, null, 'mp:' + token.id) +
    `</label>${caixaDeTamanho(token.tam, 'mp:' + token.id)}</div>` +
    (MAPA.v2 !== false
      ? (souMestre
          ? `<label title="Decide quem provoca ataque de oportunidade em quem">🚩 Lado <select data-mplado="${esc(token.id)}">` +
            [
              ['', 'Automático'],
              ['ali', 'Aliado dos jogadores'],
              ['ini', 'Inimigo'],
              ['solo', 'Por conta própria'],
              ['neu', 'Neutro']
            ]
              .map(([k, n]) => `<option value="${k}"${((token.dados || {}).lado || '') === k ? ' selected' : ''}>${n}</option>`)
              .join('') +
            `</select></label>`
          : '') +
        (mesaEhCyberpunk(SESSAO)
          ? ''
          : `<label title="Em que plano de existência o token está">🌀 Plano <select data-mpplano="${esc(token.id)}">` +
            PLANOS.map(([k, n, ic]) => `<option value="${k}"${planoBase(token) === k ? ' selected' : ''}>${ic} ${n}</option>`).join('') +
            `</select></label>`) +
        (souMestre && andares().length
          ? `<label>Andar <select data-tkand="${esc(token.id)}">` +
            [['', 'Térreo'], ...andares().map(o => [o.id, o.dados.n])]
              .map(([k, n]) => `<option value="${esc(k)}"${andarDe(token) === k ? ' selected' : ''}>${esc(n)}</option>`)
              .join('') +
            `</select></label>`
          : '') +
        `${(() => {
          const v = visaoDoInvisivel(token),
            cur = v ? String(+v.r || 0) : '';
          return `${
            mesaEhCyberpunk(SESSAO)
              ? ''
              : `<label title="Enxerga criaturas invisíveis (Ver o Invisível, Visão da Verdade, percepção às cegas…)">👁 Vê invisível ` +
                `<select data-mpvinv="${esc(token.id)}"><option value=""${cur === '' ? ' selected' : ''}>Não</option>` +
                `<option value="0"${cur === '0' ? ' selected' : ''}>Sem limite</option>` +
                [3, 9, 18, 36].map(r => `<option value="${r}"${cur === String(r) ? ' selected' : ''}>Até ${r} m</option>`).join('') +
                `</select></label>`
          }`;
        })()}`
      : '')
  );
}
/* só o ícone, no canto da linha "Mais opções": sempre à vista, sem gastar uma linha do cartão */
const lixeiraDoTokenHTML = token =>
  `<button class="mplixo" data-a="mptokrm" data-v="${esc(token.id)}" title="Remover do mapa (tecla Delete). Dá para desfazer." aria-label="Remover token">🗑</button>`;
function topoDoPainelHTML(token, info, pode, ver) {
  return (
    `<div class="mpsh"><b class="mpsn">${esc(info.nome)}</b>` +
    (token.oculto ? '<span class="mute" title="Oculto dos jogadores">🙈</span>' : '') +
    (ver && info.pv
      ? `<span class="mpsv"><b>PV</b> ${info.pv[0]}/${info.pv[1]}` + (info.temp ? ` <span style="color:#60a5fa">+${info.temp}</span>` : '') + `</span>`
      : '') +
    (ver && info.ca != null && !isNaN(info.ca) ? `<span class="mpsv"><b>${mesaEhCyberpunk(SESSAO) ? 'PB' : 'CA'}</b> ${info.ca}</span>` : '') +
    `<button class="x" data-a="mpdesel" aria-label="Fechar">×</button></div>\n  <div class="mpsb">` +
    `<button class="btn sm${MAPA.alvos.has(token.id) ? ' pri' : ''}" data-a="mpalvo" data-v="${esc(token.id)}"` +
    ` title="Marcar como alvo dos seus ataques e magias. Atalho: toque duas vezes no token.">🎯 Alvo</button>` +
    (pode
      ? iniciativaTokenBotao(token) +
        (!info.mon && !info.ficha && MAPA.v2 !== false
          ? `<button class="btn sm" data-a="aqrab" data-v="${esc(token.id)}" title="Ataque para token sem ficha">🗡 Atacar</button>`
          : '')
      : '') +
    (info.mon && pode ? `<button class="btn sm" data-a="mpmonver" data-v="${esc(token.id)}">📖 Ficha</button>` : '') +
    (token.membro && token.membro === usuarioLogado.id
      ? `<button class="btn sm" data-a="mpficha" aria-label="Minha ficha">🧾 Ficha</button>`
      : token.membro && info.ficha
        ? `<button class="btn sm" data-a="sesver" data-u="${esc(token.membro)}">📖 Ficha</button>`
        : '') +
    (pode && token.dados && token.dados.piscar
      ? `<button class="btn sm ghost" data-a="mppiscaroff" data-v="${esc(token.id)}">👻 Desligar Piscar</button>`
      : '') +
    `</div>`
  );
}
function desenhaPainelDoToken() {
  const box = $('#mapaSel');
  if (!box || MAPA.selIn) return;
  if (MAPA.tamMexe && MAPA.sel && box.querySelector('.tamx:not([hidden])')) {
    posicionaPainelDoToken();
    return;
  }
  const token = MAPA.sel && MAPA.toks.get(MAPA.sel);
  if (token && MAPA.grp && !paineisAbertos().length) {
    MAPA.grp = null;
    desenhaBarraDaMesa();
  }
  let html = '';
  if (!token && MAPA.selO && OBJETOS_DA_MESA.m.get(MAPA.selO)) html = mapaAreaCard(OBJETOS_DA_MESA.m.get(MAPA.selO));
  if (token) {
    const info = infoDoToken(token),
      pode = podeMexerNoToken(token),
      souMestre = SESSAO.souMestre,
      ver = info.pub || pode;
    const topo = topoDoPainelHTML(token, info, pode, ver);
    const mais =
      `${pode ? opcoesDoTokenHTML(token, souMestre) + `</div>` : ''}\n  <div class="mpsb">` +
      (pode && !token.membro
        ? `<label class="btn sm ghost" style="cursor:pointer">🖼 ${MAPA.imgs[token.id] ? 'Trocar imagem' : 'Pôr imagem'}` +
          `<input type="file" accept="image/*" data-mpimg1="${esc(token.id)}" hidden></label>` +
          `<button class="btn sm ghost" data-a="tkarte" data-v="${esc(token.id)}">🧩 Arte pronta</button>` +
          (MAPA.imgs[token.id] ? `<button class="btn sm ghost" data-a="mpsemimg" data-v="${esc(token.id)}">Sem imagem</button>` : '')
        : '') +
      (pode && !token.membro
        ? `<button class="btn sm ghost" data-a="mptoksalva" data-v="${esc(token.id)}"` +
          ` title="Guardar este token pronto para usar em outras sessões">⭐ Biblioteca</button>`
        : '') +
      (souMestre
        ? `<button class="btn sm ghost" data-a="mpocul" data-v="${esc(token.id)}" title="Oculto não existe para os jogadores, nem para os sentidos deles. Para quem está ali sem ser visto, use a condição Invisível">` +
          (token.oculto ? '👁 Mostrar aos jogadores' : '🙈 Ocultar dos jogadores') +
          `</button>`
        : '') +
      `</div>`;
    const ex =
      MAPA.v2 === false
        ? {
            main: '',
            mais: pode
              ? `<p class="mute" style="font-size:12px;margin:6px 0 0">Para PV, CA, condições e 2ª forma nos tokens, rode o arquivo ` +
                `<b>supabase_mapa2.sql</b> no Supabase.</p>`
              : ''
          }
        : mapaSelecionadoExtra(token, info, pode);
    const AU = aurasDoToken(token),
      auH = pode && MAPA.v2 !== false && !mesaEhCyberpunk(SESSAO) ? aurasDoPainelHTML(token, AU) + `</select></div></div>` : '';
    const temMais = pode || souMestre;
    const voltaAoTurno = iniciativaLigada() && MAPA.iniAb ? '<button class="soGaveta voltaTurno" data-a="mpdesel">Voltar ao turno</button>' : '';
    html =
      `<div class="card mpsel">${topo}${ex.main}` +
      (temMais
        ? `<div class="mpfim">${pode ? lixeiraDoTokenHTML(token) : ''}` +
          `<details class="mpmais"${MAPA.selMais ? ' open' : ''}><summary>Mais opções</summary>${mais}${auH}${ex.mais}</details></div>`
        : '') +
      `${voltaAoTurno}</div>`;
  }
  if (MAPA.selH !== html || (!html && box.innerHTML)) {
    MAPA.selIn = true;
    try {
      box.innerHTML = html;
    } finally {
      MAPA.selIn = false;
    }
    MAPA.selH = html;
  }
  posicionaPainelDoToken();
}
function posicionaPainelDoToken() {
  const box = $('#mapaSel'),
    elemento = $('.mpstage');
  if (!box || !elemento) return;
  if (!box.innerHTML) {
    box.style.visibility = 'hidden';
    largaCartaoDaGaveta();
    return;
  }
  if (gavetaDaMesa()) {
    poeCartaoNaGaveta(box);
    return;
  }
  // mudando o tamanho do token: o cartão fica parado, senão o controle foge do mouse
  if (MAPA.tamMexe && box.style.visibility === 'visible' && box.style.left) return;
  const token = MAPA.sel && MAPA.toks.get(MAPA.sel),
    objeto = !token && MAPA.selO && OBJETOS_DA_MESA.m.get(MAPA.selO);
  const sr = elemento.getBoundingClientRect();
  let ax,
    ay,
    rr = 0;
  if (token) {
    const el = document.querySelector(`#mapaToks [data-tok="${CSS.escape(token.id)}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      ax = r.left + r.width / 2 - sr.left;
      ay = r.top + r.height / 2 - sr.top;
      rr = r.width / 2;
    }
  } else if (objeto && objeto.dados && objeto.dados.a) {
    const z = MAPA.vw.z || 1;
    ax = MAPA.vw.x + objeto.dados.a.x * z;
    ay = MAPA.vw.y + objeto.dados.a.y * z;
  }
  if (ax == null) {
    ax = sr.width / 2;
    ay = sr.height / 2;
  }
  const gap = 12,
    mg = 8;
  box.style.maxHeight = '';
  const largura = box.offsetWidth;
  let altura,
    x,
    y,
    larguraDaTela = sr.width;
  {
    const pi = $('#mpIni');
    if (pi && !pi.hidden && !pi.classList.contains('min')) {
      const q = pi.getBoundingClientRect(),
        lim = q.left - sr.left;
      if (q.width < sr.width * 0.6 && lim - 66 >= largura + mg && ax < lim + rr) larguraDaTela = lim;
    }
  }
  x = ladoLivreDoCartao(token, ax, ay, rr + gap, box, larguraDaTela - mg, mg);
  if (x != null) {
    x = Math.max(mg, Math.min(larguraDaTela - largura - mg, x));
    box.style.maxHeight = Math.max(160, sr.height - 2 * mg) + 'px';
    altura = box.offsetHeight;
    y = Math.max(mg, Math.min(sr.height - altura - mg, ay - altura / 2));
  } else {
    x = Math.max(mg, Math.min(larguraDaTela - largura - mg, ax - largura / 2));
    const baixo = sr.height - (ay + rr + gap) - mg,
      cima = ay - rr - gap - mg;
    if (baixo >= cima) {
      box.style.maxHeight = Math.max(140, baixo) + 'px';
      altura = box.offsetHeight;
      y = ay + rr + gap;
    } else {
      box.style.maxHeight = Math.max(140, cima) + 'px';
      altura = box.offsetHeight;
      y = ay - rr - gap - altura;
    }
    y = Math.max(mg, Math.min(sr.height - altura - mg, y));
  }
  box.style.left = Math.round(x) + 'px';
  box.style.top = Math.round(y) + 'px';
  box.style.visibility = 'visible';
}
