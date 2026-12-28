function comecaArea(opcoes) {
  if (window.areaComAjuste) opcoes = window.areaComAjuste(opcoes); // área editada na ficha (mod/ficha/163)
  if (!SESSAO || !$('#mapa') || !opcoes || !opcoes.m) return false;
  const mm = +gradeDoMapa().m || 1.5,
    comprimento = (opcoes.m / mm) * tamanhoDaCelula();
  const token = opcoes.livre || opcoes.muro ? null : opcoes.tok ? MAPA.toks.get(opcoes.tok) : meuTokenNaCena();
  MAPA.areaAb = MAPA.desAb = MAPA.notaAb = MAPA.regua = false;
  MAPA.murAb = false;
  MAPA.tpAb = false;
  MAPA.tpA = null;
  fechaJanela();
  const volta = { fr: FICHA_RAPIDA.ab || !!opcoes.frEra, ini: MAPA.iniAb };
  if (FICHA_RAPIDA.ab) fechaFichaRapida(true);
  MAPA.sel = null;
  MAPA.selO = null;
  MAPA.selH = '';
  if (MAPA.msel) MAPA.msel = new Set();
  MAPA.iniAb = false;
  desenhaPainelDoToken();
  if (typeof desenhaSelecao === 'function') desenhaSelecao();
  desenhaIniciativa();
  MAPA.selTool = false;
  MAPA.grp = null;
  MAPA.aoe = {
    ...opcoes,
    alt: token && (opcoes.em || opcoes.f === 'cone' || opcoes.f === 'linha') ? alturaDe(token) : 0,
    L: comprimento,
    W: opcoes.w ? (Math.max(opcoes.muro ? 1.5 : opcoes.w, opcoes.w) / mm) * tamanhoDaCelula() : 0,
    volta,
    tok: token ? token.id : null,
    a: null,
    b: null
  };
  const area = MAPA.aoe,
    centro = token ? { x: token.x, y: token.y } : centroDaTela();
  if (area.f === 'cubo') {
    area.a = { x: centro.x - comprimento / 2, y: centro.y - comprimento / 2 };
    area.b = { x: area.a.x + comprimento, y: area.a.y + comprimento };
  } else {
    area.a = { x: centro.x, y: centro.y };
    area.b = { x: centro.x + comprimento, y: centro.y };
  }
  if (area.f === 'circ' && !area.em && token) {
    area.a = { x: centro.x + comprimento, y: centro.y };
    area.b = { x: centro.x + 2 * comprimento, y: centro.y };
  }
  if ((area.f === 'cone' || area.f === 'linha') && token) posicionaArea({ x: centro.x + comprimento, y: centro.y });
  desenhaBarraDaMesa();
  desenhaAreaCaixa();
  desenhaMapaObjetos();
  const el = $('#mapa');
  if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  enquadraAreaNaGaveta(); // mod/mesa/045
  return true;
}
function posicionaArea(ponto) {
  const area = MAPA.aoe;
  if (!area) return;
  const comprimento = area.L;
  if (area.em && area.tok) {
    const token = MAPA.toks.get(area.tok);
    if (token) {
      area.a = { x: token.x, y: token.y };
      area.b = { x: token.x + comprimento, y: token.y };
    }
  } else if (area.f === 'cone' || area.f === 'linha') {
    const token = area.tok && MAPA.toks.get(area.tok);
    if (token) {
      const dx = ponto.x - token.x,
        dy = ponto.y - token.y,
        r = Math.hypot(dx, dy);
      if (r > 2) {
        const R = (tamanhoDaCelula() * (+corpoDe(token).tam || 1)) / 2; // montado, sai da borda da montaria
        area.a = { x: token.x + (dx / r) * R, y: token.y + (dy / r) * R };
        area.b = { x: area.a.x + (dx / r) * comprimento, y: area.a.y + (dy / r) * comprimento };
      }
    } else {
      if (!area.fix) {
        area.a = { x: ponto.x, y: ponto.y };
        area.b = { x: ponto.x + comprimento, y: ponto.y };
        area.fix = true;
      } else {
        const dx = ponto.x - area.a.x,
          dy = ponto.y - area.a.y,
          r = Math.hypot(dx, dy);
        if (r > tamanhoDaCelula() * 0.4) {
          const l = area.muro ? Math.min(comprimento, Math.max(tamanhoDaCelula(), r)) : comprimento;
          area.b = { x: area.a.x + (dx / r) * l, y: area.a.y + (dy / r) * l };
        }
      }
    }
  } else if (area.f === 'cubo') {
    area.a = { x: ponto.x - comprimento / 2, y: ponto.y - comprimento / 2 };
    area.b = { x: area.a.x + comprimento, y: area.a.y + comprimento };
  } else {
    area.a = { x: ponto.x, y: ponto.y };
    area.b = { x: ponto.x + comprimento, y: ponto.y };
  }
  desenhaMapaObjetos();
  desenhaAreaCaixa();
}
/* de onde a área sai: paredes protegem quem está atrás. Muralhas, cubos soltos, áreas que ficam no mapa e magias que contornam cantos não usam */
const areaTemOrigem = A =>
  A && A.a && regraLigada('alc') && !A.muro && !A.livre && !A.z && !A.zmov && !A.canto && ['circ', 'cone', 'linha'].includes(A.f)
    ? { id: '_org', x: A.a.x, y: A.a.y, tam: 0.1 }
    : null;
const areaTapa = t => {
  const o = areaTemOrigem(MAPA.aoe);
  return !!o && cobertura(o, t, 1) === 9;
};
const salvaguardaCobre = (t, sv) => {
  const o = sv && sv.dados.org;
  if (!sv || sv.dados.at !== 'des' || !o || !regraLigada('alc')) return 0;
  const cobre = cobertura({ id: '_org', x: +o.x, y: +o.y, tam: 0.1 }, t, 1) % 9;
  return sv.dados.cobMenos ? (cobre === 5 ? 2 : 0) : cobre; // Maestria de Área do SW5e: a cobertura cai um passo
};
/* ---- alcance da mira: o ponto da área (centro da esfera ou do cubo, começo da muralha) tem de estar até area.alcance metros de
   quem lança (area.quem). Cone, linha e emanação saem de quem lança e não precisam. */
function pontoQuePrecisaAlcance(area) {
  if (!area.a || area.em || ((area.f === 'cone' || area.f === 'linha') && !area.muro && area.tok)) return null;
  if (area.f === 'cubo' && area.b) return { x: (area.a.x + area.b.x) / 2, y: (area.a.y + area.b.y) / 2 };
  return area.a;
}
/* quantos metros o ponto está de quem lança, se passar do alcance; 0 se está ao alcance ou não há limite */
function areaPassaDoAlcance(area) {
  if (!area || !(+area.alcance > 0)) return 0;
  const quem = MAPA.toks.get(area.quem || area.tok) || null;
  const ponto = pontoQuePrecisaAlcance(area);
  if (!quem || !ponto) return 0;
  const metros = metrosEntre(quem, { x: ponto.x, y: ponto.y, tam: 1 });
  return metros > +area.alcance + 0.01 ? metros : 0;
}
const metrosEscritosNaMira = metros => String(Math.round(metros * 10) / 10).replace('.', ',') + ' m';

function alvosDaArea(todos) {
  const area = MAPA.aoe;
  if (!area || !area.a) return [];
  const AN_ = area.tok && MAPA.toks.get(area.tok) ? andarDe(MAPA.toks.get(area.tok)) : MAPA.and || '',
    geometria = geometriaDaArea({ a: area.a, b: area.b, f: area.f, w: area.W }),
    celula = tamanhoDaCelula();
  const pA = area.tok && MAPA.toks.get(area.tok) ? planoDe(MAPA.toks.get(area.tok)) : SESSAO.souMestre ? null : meuPlano();
  return [...MAPA.toks.values()]
    .filter(
      t =>
        andarDe(t) === AN_ &&
        !(area.soInimigos && area.tok && MAPA.toks.get(area.tok) && !opostos(t, MAPA.toks.get(area.tok))) &&
        (SESSAO.souMestre || !t.oculto) &&
        !(pA && planoDe(t) !== pA) &&
        !((area.em || area.f === 'cone' || area.f === 'linha') && t.id === area.tok)
    )
    .filter(token => {
      const r = celula * (+token.tam || 1) * 0.42;
      if (areaContem(geometria, token.x, token.y)) return true;
      for (let k = 0; k < 8; k++) {
        const an = (k * Math.PI) / 4;
        if (areaContem(geometria, token.x + Math.cos(an) * r, token.y + Math.sin(an) * r)) return true;
      }
      return false;
    })
    .filter(t => area.zmov || !alturaFora(area, t))
    .filter(t => todos || !areaTapa(t));
}
function areaCaixaHTML() {
  const area = MAPA.aoe;
  if (!area) return '';
  const alvos = alvosDaArea(),
    tapados = areaTemOrigem(area) ? alvosDaArea(true).filter(t => !alvos.includes(t)) : [],
    longe = areaPassaDoAlcance(area);
  const dica =
    area.muro && area.f === 'linha'
      ? 'Toque onde a muralha começa e arraste até onde ela termina (até ' + area.m + ' m). Para mudar, é só tocar e arrastar de novo.'
      : area.livre && area.f === 'cubo'
        ? 'Toque ou arraste para posicionar a área.'
        : area.em
          ? 'A emanação sai de você e acompanha seu token.'
          : area.f === 'cone' || area.f === 'linha'
            ? area.tok || area.fix
              ? 'Toque ou arraste no mapa para apontar a direção.'
              : 'Toque no ponto de origem e depois arraste para apontar.'
            : 'Toque ou arraste no mapa para posicionar.';
  return (
    `<div class="card aoecard">` +
    `<div class="row" style="gap:8px;align-items:center"><b style="flex:1">🎯 ${esc(area.nome || 'Área')}</b>` +
    `<span class="chip">${esc(area.lab || '')}${+area.alcance > 0 ? ' · alcance ' + metrosEscritosNaMira(+area.alcance) : ''}</span></div>` +
    (longe
      ? `<p role="alert" style="margin:6px 0 0;font-size:14px;color:var(--acc)">⚠ Longe demais: o ponto está a ${metrosEscritosNaMira(longe)}` +
        ` e o alcance é ${metrosEscritosNaMira(+area.alcance)}.</p>`
      : '') +
    `\n <p class="mute" style="margin:6px 0;font-size:13px">${dica}` +
    (area.sv
      ? ` Salvaguarda de ${NOME_DO_ATRIBUTO[area.sv]} CD ${area.cd}${area.dano ? ' · ' + esc(area.dano.expr) + (area.dano.tipo ? ' ' + esc(area.dano.tipo) : '') : ''}.`
      : '') +
    `</p>\n <p style="margin:0 0 8px;font-size:14px">` +
    (alvos.length
      ? `<b>Atingidos (${alvos.length}):</b> ` + alvos.map(t => esc(nomeVisto(t))).join(', ')
      : '<span class="mute">Ninguém dentro da área ainda.</span>') +
    (tapados.length ? `<br><small class="mute">🧱 Protegidos por parede: ${tapados.map(t => esc(nomeVisto(t))).join(', ')}</small>` : '') +
    `</p>\n <div class="row" style="gap:6px;flex-wrap:wrap">` +
    ([...MAPA.toks.values()].some(alturaDe) && !area.em && area.f !== 'cone' && area.f !== 'linha'
      ? `<label class="row" style="gap:6px;font-size:13px;margin:0">Altura do centro ` +
        `<input type="number" min="0" max="300" step="1.5" value="${+area.alt || 0}" data-aoealt` +
        ` style="width:76px;min-height:36px"> m</label>`
      : '') +
    (area.anel
      ? `<button class="btn sm ghost" data-a="aoeanel">` +
        (area.f === 'circ' ? '↔ Usar como muralha' : '◯ Usar como anel (' + area.anel * 2 + ' m)') +
        `</button>`
      : '') +
    `<button class="btn sm pri" data-a="aoeok"${(alvos.length || area.z || area.zmov) && !longe ? '' : ' disabled'}>` +
    (area.zmov
      ? '✔ Mover para cá'
      : area.z && (!alvos.length || !area.sv || area.z.semSv)
        ? '✔ Criar a área'
        : area.sv
          ? '✔ Confirmar e pedir salvaguardas'
          : '✔ Confirmar e marcar alvos') +
    `</button>` +
    // com area.paga o preço só sai ao confirmar o lugar: não dá para pular a mira
    (area.paga ? '' : `<button class="btn sm ghost" data-a="aoesem" title="Fechar a área e usar os alvos marcados com 🎯">Sem área</button>`) +
    `<button class="btn sm ghost" data-a="aoecancela">Cancelar</button></div></div>`
  );
}
function devolveArea(A, cancel) {
  if (!A || !A.volta) return;
  voltaVistaDaArea(A);
  if (A.volta.ini) {
    MAPA.iniAb = true;
    desenhaIniciativa();
  }
  if (cancel && A.volta.fr && !FICHA_RAPIDA.ab) abreFichaRapida();
}
function desenhaAreaCaixa() {
  const b = $('#mpAoeBox');
  if (b) b.innerHTML = areaCaixaHTML();
}
/* ---- seleção múltipla ---- */
MAPA.msel = new Set();
const selecaoObjetos = () =>
  [...OBJETOS_DA_MESA.m.values()].filter(
    objeto =>
      objeto.dados &&
      noAndarAtual(objeto) &&
      ((objeto.tipo === 'area' && objeto.dados.a) ||
        (objeto.tipo === 'des' && objeto.dados.pts && objeto.dados.pts.length) ||
        (objeto.tipo === 'nota' && objeto.dados.x != null))
  );
function caixaDoObjeto(objeto) {
  const dados = objeto.dados;
  if (objeto.tipo === 'nota') return { x0: dados.x - 12, y0: dados.y - 12, x1: dados.x + 12, y1: dados.y + 12 };
  const P =
    objeto.tipo === 'area'
      ? [
          [dados.a.x, dados.a.y],
          [dados.b.x, dados.b.y]
        ]
      : dados.pts;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  P.forEach(([x, y]) => {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  });
  if (objeto.tipo === 'area' && objeto.dados.f === 'circ') {
    const r = Math.hypot(dados.b.x - dados.a.x, dados.b.y - dados.a.y);
    return { x0: dados.a.x - r, y0: dados.a.y - r, x1: dados.a.x + r, y1: dados.a.y + r };
  }
  return { x0, y0, x1, y1 };
}
function selecaoObjEm(ponto) {
  const lista = selecaoObjetos().filter(o => {
    const b = caixaDoObjeto(o),
      m = 8 / (MAPA.vw.z || 1);
    return ponto.x >= b.x0 - m && ponto.x <= b.x1 + m && ponto.y >= b.y0 - m && ponto.y <= b.y1 + m;
  });
  return lista.length ? 'ob:' + lista[lista.length - 1].id : null;
}
function selecaoTog(k) {
  if (MAPA.msel.has(k)) MAPA.msel.delete(k);
  else MAPA.msel.add(k);
  desenhaSelecao();
}
function selecaoItens() {
  const itens = [],
    O = [];
  MAPA.msel.forEach(k => {
    const id = k.slice(3);
    if (k[0] === 't') {
      const t = MAPA.toks.get(id);
      if (t) itens.push(t);
    } else {
      const o = OBJETOS_DA_MESA.m.get(id);
      if (o) O.push(o);
    }
  });
  return { T: itens, O };
}
function selecaoEncaixe() {
  const { T, O } = selecaoItens();
  return {
    T: T.filter(t => podeMexerNoToken(t) && !(t.dados && t.dados.trava) && podeAndar(t)).map(t => ({ id: t.id, x: t.x, y: t.y })),
    O: O.filter(podeMexerNoObjeto).map(o => ({ id: o.id, d: clone(o.dados) }))
  };
}
function selecaoMove(d, dx, dy) {
  const n = clone(d);
  if (n.a) n.a = { x: n.a.x + dx, y: n.a.y + dy };
  if (n.b) n.b = { x: n.b.x + dx, y: n.b.y + dy };
  if (n.pts) n.pts = n.pts.map(([x, y]) => [x + dx, y + dy]);
  if (n.x != null && n.y != null && !n.pts) {
    n.x += dx;
    n.y += dy;
  }
  return n;
}
function selecaoArrasta(dx, dy) {
  const grupo = MAPA.gd;
  if (!grupo) return;
  grupo.it.T.forEach(s => {
    const token = MAPA.toks.get(s.id);
    if (token) {
      token.x = s.x + dx;
      token.y = s.y + dy;
      posicionaToken(token);
    }
  });
  grupo.it.O.forEach(s => {
    const o = OBJETOS_DA_MESA.m.get(s.id);
    if (o) o.dados = selecaoMove(s.d, dx, dy);
  });
  grupo.dx = dx;
  grupo.dy = dy;
  desenhaMapaObjetos();
  if (typeof desenhaNotas === 'function') desenhaNotas();
  desenhaSelecao();
}
async function selecaoSoltar(grupo, cancel) {
  if (cancel) {
    selecaoArrasta(0, 0);
    return;
  }
  for (const s of grupo.it.T) {
    const token = MAPA.toks.get(s.id);
    if (!token) continue;
    token.x = Math.max(0, Math.min(larguraDoMapa(), token.x));
    token.y = Math.max(0, Math.min(alturaDoMapa(), token.y));
    encaixaNaGrade(token);
    if (!movimentoConta(token, s.x, s.y)) continue;
    zonaAndou(token, s.x, s.y);
    posicionaToken(token);
    mandaParaMesa('mv', { id: token.id, x: token.x, y: token.y });
    gravaColunasDoToken(token.id, { x: token.x, y: token.y, atualizado: new Date().toISOString() }).then(r => {
      if (r && r.error) avisaNaMesa('Não foi possível mover: ' + r.error.message);
    });
  }
  for (const s of grupo.it.O) {
    const o = OBJETOS_DA_MESA.m.get(s.id);
    if (o) gravaObjeto({ ...o, dados: selecaoMove(s.d, grupo.dx || 0, grupo.dy || 0) });
  }
  desenhaSelecao();
}
function desenhaSelecao() {
  const elemento = $('#mapaMsel');
  if (elemento) {
    const largura = larguraDoMapa(),
      altura = alturaDoMapa(),
      zoom = MAPA.vw.z || 1;
    elemento.setAttribute('width', largura);
    elemento.setAttribute('height', altura);
    elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
    let html = '';
    selecaoItens().O.forEach(o => {
      const b = caixaDoObjeto(o);
      html +=
        `<rect x="${b.x0 - 6}" y="${b.y0 - 6}" width="${b.x1 - b.x0 + 12}" height="${b.y1 - b.y0 + 12}" fill="none"` +
        ` stroke="#22d3ee" stroke-width="${2 / zoom}" stroke-dasharray="${6 / zoom} ${4 / zoom}"/>`;
    });
    if (MAPA.sb) html += contornoDaSelecaoSVG(MAPA.sb, zoom);
    elemento.innerHTML = html;
  }
  document.querySelectorAll('#mapaToks .tok').forEach(el => el.classList.toggle('msel', MAPA.msel.has('tk:' + el.dataset.tok)));
  const bx = $('#mpMselBox');
  if (bx) bx.innerHTML = selecaoCaixaHTML();
}
function selecaoCaixaHTML() {
  if (!MAPA.msel || !MAPA.msel.size || !SESSAO) return '';
  const { T: itens, O } = selecaoItens(),
    souMestre = SESSAO.souMestre,
    podeT = itens.filter(podeMexerNoToken),
    podeO = O.filter(podeMexerNoObjeto);
  if (!itens.length && !O.length) return '';
  return (
    `<div class="mselcard" role="toolbar" aria-label="O que fazer com os selecionados">` +
    `<b class="mseln" title="${MAPA.selTool ? 'Arraste um dos selecionados para mover todos juntos' : 'Shift+clique soma ou tira'}">` +
    `${itens.length + O.length} selecionado${itens.length + O.length > 1 ? 's' : ''}</b>` +
    (itens.length
      ? `<button class="btn sm" data-a="mselalvo" title="Marcar como alvos">🎯 Alvos</button>` +
        (mesaEhCyberpunk(SESSAO) ? '' : '<button class="btn sm" data-a="mselsv" title="Pedir salvaguarda">🛡 Salvaguarda</button>')
      : '') +
    (souMestre && itens.length
      ? `<button class="btn sm" data-a="mselini" title="Rolar iniciativa">⚔ Iniciativa</button>` +
        `<button class="btn sm ghost" data-a="mselocul" title="Ocultar ou mostrar aos jogadores" aria-label="Ocultar ou mostrar">👁<span class="mselnome"> Ocultar</span></button>` +
        `<button class="btn sm ghost" data-a="mselbarra"` +
        ` title="Mostra aos jogadores só a barra de vida, sem números" aria-label="Barra de vida">❤<span class="mselnome"> Barra de vida</span></button>`
      : '') +
    (itens.some(podeCopiar)
      ? `<button class="btn sm ghost" data-a="mselcopia" title="Copiar (Ctrl+C); cole com Ctrl+V" aria-label="Copiar">⧉<span class="mselnome curto"> Copiar</span></button>` +
        `<button class="btn sm ghost" data-a="mseldup" title="Põe uma cópia ao lado (Ctrl+D)" aria-label="Duplicar">➕<span class="mselnome curto"> Duplicar</span></button>`
      : '') +
    `\n ` +
    (podeT.length
      ? `<label class="mute" style="font-size:13px;margin:0">🌀 <select data-mselplano style="width:auto;min-height:34px">` +
        `<option value="">Mudar plano…</option>` +
        PLANOS.map(([k, n, ic]) => `<option value="${k}">${ic} ${n}</option>`).join('') +
        `</select></label>`
      : '') +
    `\n ` +
    (podeT.length + podeO.length
      ? `<button class="btn sm ghost" data-a="mselrm" style="color:var(--acc)">🗑 Remover (${podeT.length + podeO.length})</button>`
      : '') +
    `<button class="x" data-a="mselimpa" aria-label="Limpar seleção" title="Limpar seleção">×</button></div>`
  );
}
function mapaAreaCria(d) {
  const o = {
    id: 'ar' + uid(),
    tipo: 'area',
    dono: usuarioLogado.id,
    dados: {
      f: MAPA.areaF || 'circ',
      a: { x: Math.round(d.a.x), y: Math.round(d.a.y) },
      b: { x: Math.round(d.b.x), y: Math.round(d.b.y) },
      cor: MAPA.areaCor || CORES_DE_AREA[0]
    }
  };
  anotaDesfazer('área', () => gravaObjeto(o));
}
function mapaAreaCard(objeto) {
  const geometria = geometriaDaArea(objeto.dados),
    alv = [...MAPA.toks.values()].filter(t => (SESSAO.souMestre || !t.oculto) && areaContem(geometria, t.x, t.y)).map(t => infoDoToken(t).nome);
  return (
    `<div class="card" style="margin:10px 0 0">` +
    `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">` +
    `<b style="flex:1;min-width:140px">Área: ${esc(geometria.lab)} ` +
    `<span class="mute" style="font-weight:500">· de ${esc(nickMembro(objeto.dono))}</span></b>` +
    `<button class="btn sm" data-a="areaalvos" data-v="${esc(objeto.id)}">🎯 Marcar como alvos</button>` +
    (podeMexerNoObjeto(objeto)
      ? ((objeto.dados.z && objeto.dados.z.mov) || (objeto.dados.z && SESSAO.souMestre && !objeto.dados.z.em && ['circ', 'cubo'].includes(objeto.dados.f))
          ? `<button class="btn sm" data-a="zonamove" data-v="${esc(objeto.id)}">✋ Mover</button>`
          : '') +
        (regraLigada('zon')
          ? `<button class="btn sm" data-a="zonaed" data-v="${esc(objeto.id)}">🌀 ${objeto.dados.z ? 'Editar efeito' : 'Dar efeito'}</button>`
          : '') +
        `<button class="btn sm ghost" data-a="arearm" data-v="${esc(objeto.id)}" style="color:var(--acc)">Remover</button>`
      : '') +
    `<button class="x" data-a="mpdesel" aria-label="Fechar">×</button></div>` +
    (objeto.dados.z ? `<p style="margin:8px 0 0;font-size:13px">🌀 <b>${esc(objeto.dados.z.n || '')}</b> ${esc(zonaTexto(objeto.dados.z))}</p>` : '') +
    `<p style="margin:8px 0 0;font-size:14px">` +
    (alv.length ? '<b>Dentro da área:</b> ' + alv.map(esc).join(', ') : '<span class="mute">Nenhum token dentro.</span>') +
    `</p></div>`
  );
}
function mapaAreaCaixaHTML() {
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">` +
    `<div class="seg" style="width:auto">` +
    AREA_F.map(([k, n]) => `<button data-a="areaf" data-v="${k}" class="${(MAPA.areaF || 'circ') === k ? 'on' : ''}">${n}</button>`).join('') +
    `</div>\n <div class="row" style="gap:6px">` +
    CORES_DE_AREA.map(
      c =>
        `<button class="mtcor${(MAPA.areaCor || CORES_DE_AREA[0]) === c ? ' on' : ''}" data-a="areacor" data-v="${c}"` +
        ` style="background:${c}" aria-label="Cor ${c}"></button>`
    ).join('') +
    `</div><span style="flex:1"></span>` +
    `<button class="btn sm ghost" data-a="obvolta"${objetosParaDesfazer().length ? '' : ' disabled'}` +
    ` title="Desfazer o último desenho, área ou parede">↶ Desfazer</button>` +
    `<button class="btn sm ghost" data-a="arealimpa">Limpar minhas</button>` +
    (SESSAO.souMestre ? '<button class="btn sm ghost" data-a="arealimpa" data-v="todas">Limpar todas</button>' : '') +
    `<button class="btn sm pri" data-a="mparea">Pronto</button></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Arraste no mapa a partir do ponto de origem: o tamanho segue os` +
    ` quadrados (${String(+gradeDoMapa().m || 1.5).replace('.', ',')} m cada). Tokens dentro da área ficam marcados. Toque` +
    ` numa área depois para ver quem ela atinge ou removê-la.` +
    (OBJETOS_DA_MESA.off ? ' <b>Rode o supabase_mesa2.sql no Supabase para salvar as áreas.</b>' : '') +
    `</p></div>`
  );
}

/* ---- desenho ---- */
const CORES_DE_DESENHO = ['#111111', '#ffffff', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];
const GROSSURAS_DO_DESENHO = [3, 7, 14];
const ANEL_COR = [
  ['#ef4444', 'vermelho'],
  ['#f59e0b', 'laranja'],
  ['#facc15', 'amarelo'],
  ['#22c55e', 'verde'],
  ['#3b82f6', 'azul'],
  ['#a855f7', 'roxo'],
  ['#ffffff', 'branco']
];
function desDe(dd) {
  const cor = MAPA.desCor || CORES_DE_DESENHO[2],
    w = GROSSURAS_DO_DESENHO[MAPA.desW || 1];
  if (dd.k === 'livre') return { k: 'livre', pts: dd.pts, cor, w };
  const a = dd.pts[0],
    b = [Math.round(dd.b.x), Math.round(dd.b.y)];
  return { k: dd.k, pts: [a, b], cor, w };
}
function desSVG(dados, oc) {
  const cor = /^#[0-9a-f]{6}$/i.test(dados.cor || '') ? dados.cor : '#ef4444',
    grossura = +dados.w || 6,
    P = dados.pts || [];
  if (!P.length) return '';
  const st =
    `fill="none" stroke="${cor}" stroke-width="${grossura}" stroke-linecap="round" stroke-linejoin="round"` +
    (oc ? ' stroke-dasharray="' + grossura * 2 + ' ' + grossura * 1.5 + '" opacity=".7"' : '');
  if (dados.k === 'livre')
    return P.length === 1
      ? `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="${grossura / 2}" fill="${cor}"/>`
      : `<polyline points="${P.map(p => p.join(',')).join(' ')}" ${st}/>`;
  const [a, b] = P;
  if (!b) return '';
  if (dados.k === 'ret')
    return `<rect x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" ${st}/>`;
  if (dados.k === 'circ') return `<circle cx="${a[0]}" cy="${a[1]}" r="${Math.hypot(b[0] - a[0], b[1] - a[1])}" ${st}/>`;
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]),
    hl = Math.max(12, grossura * 3);
  return (
    `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${st}/>` +
    `<polyline points="${b[0] - hl * Math.cos(an - 0.45)},${b[1] - hl * Math.sin(an - 0.45)} ${b[0]},${b[1]}` +
    ` ${b[0] - hl * Math.cos(an + 0.45)},${b[1] - hl * Math.sin(an + 0.45)}" ${st}/>`
  );
}
function desCria(dd) {
  const d = desDe(dd);
  if (d.k === 'livre' && d.pts.length < 2 && !MAPA.desPonto) d.pts.push([d.pts[0][0] + 1, d.pts[0][1]]);
  if (d.k !== 'livre' && Math.hypot(d.pts[1][0] - d.pts[0][0], d.pts[1][1] - d.pts[0][1]) < 4) return;
  if (d.k === 'livre' && d.pts.length > 400) {
    const k = Math.ceil(d.pts.length / 400);
    d.pts = d.pts.filter((p, i) => i % k === 0 || i === d.pts.length - 1);
  }
  anotaDesfazer('desenho', () => gravaObjeto({ id: 'ds' + uid(), tipo: 'des', dono: usuarioLogado.id, oculto: !!MAPA.desOc, dados: d }));
}
function distanciaAoSegmento(px, py, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = dx * dx + dy * dy;
  let t = l ? ((px - a[0]) * dx + (py - a[1]) * dy) / l : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}
function desDistancia(dados, x, y) {
  const P = dados.pts || [];
  if (dados.k === 'livre') {
    let m = 1e9;
    for (let i = 0; i < P.length; i++) m = Math.min(m, i ? distanciaAoSegmento(x, y, P[i - 1], P[i]) : Math.hypot(x - P[0][0], y - P[0][1]));
    return m;
  }
  const [inicio, fim] = P;
  if (!fim) return 1e9;
  if (dados.k === 'circ') return Math.abs(Math.hypot(x - inicio[0], y - inicio[1]) - Math.hypot(fim[0] - inicio[0], fim[1] - inicio[1]));
  if (dados.k === 'ret') {
    const x0 = Math.min(inicio[0], fim[0]),
      x1 = Math.max(inicio[0], fim[0]),
      y0 = Math.min(inicio[1], fim[1]),
      y1 = Math.max(inicio[1], fim[1]);
    return Math.min(
      distanciaAoSegmento(x, y, [x0, y0], [x1, y0]),
      distanciaAoSegmento(x, y, [x1, y0], [x1, y1]),
      distanciaAoSegmento(x, y, [x1, y1], [x0, y1]),
      distanciaAoSegmento(x, y, [x0, y1], [x0, y0])
    );
  }
  return distanciaAoSegmento(x, y, inicio, fim);
}
function desApagaEm(ponto) {
  const z = MAPA.vw.z || 1,
    lista = [...OBJETOS_DA_MESA.m.values()].filter(
      o => o.tipo === 'des' && noAndarAtual(o) && podeMexerNoObjeto(o) && desDistancia(o.dados, ponto.x, ponto.y) <= (+o.dados.w || 6) / 2 + 10 / z
    );
  if (lista.length) anotaDesfazer('borracha', () => apagaObjetos(lista.map(o => o.id)), true);
}
function mapaDesCaixaHTML() {
  const f = MAPA.desF || 'livre';
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">` +
    `<div class="seg" style="width:auto">` +
    [
      ['livre', '✏ Livre'],
      ['seta', '➜ Seta'],
      ['ret', '▭ Retângulo'],
      ['circ', '◯ Círculo'],
      ['bor', '🧽 Borracha']
    ]
      .map(([k, n]) => `<button data-a="desf" data-v="${k}" class="${f === k ? 'on' : ''}">${n}</button>`)
      .join('') +
    `</div>\n <div class="row" style="gap:6px">` +
    CORES_DE_DESENHO.map(
      c =>
        `<button class="mtcor${(MAPA.desCor || CORES_DE_DESENHO[2]) === c ? ' on' : ''}" data-a="descor" data-v="${c}"` +
        ` style="background:${c}" aria-label="Cor ${c}"></button>`
    ).join('') +
    `</div>\n <div class="seg" style="width:auto" aria-label="Espessura">` +
    ['Fina', 'Média', 'Grossa'].map((n, i) => `<button data-a="desw" data-v="${i}" class="${(MAPA.desW ?? 1) === i ? 'on' : ''}">${n}</button>`).join('') +
    `</div>\n <label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px">` +
    `<input type="checkbox" data-a="desoc"${MAPA.desOc ? ' checked' : ''}` +
    ` style="width:18px;min-height:18px"> ${SESSAO.souMestre ? 'Só eu vejo' : 'Só eu e o mestre'}</label>\n ` +
    `<span style="flex:1"></span>` +
    `<button class="btn sm ghost" data-a="obvolta"${objetosParaDesfazer().length ? '' : ' disabled'}` +
    ` title="Desfazer o último desenho, área ou parede">↶ Desfazer</button>` +
    `<button class="btn sm ghost" data-a="deslimpa">Apagar meus</button>` +
    (SESSAO.souMestre ? '<button class="btn sm ghost" data-a="deslimpa" data-v="todos">Apagar todos</button>' : '') +
    `<button class="btn sm pri" data-a="mpdes">Pronto</button></div>\n ` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Com o desenho aberto, arrastar no mapa desenha (dois dedos ainda` +
    ` dão zoom). A borracha apaga o que você desenhou${SESSAO.souMestre ? ' (o mestre apaga qualquer um)' : ''}.` +
    (OBJETOS_DA_MESA.off ? ' <b>Rode o supabase_mesa2.sql no Supabase para salvar.</b>' : '') +
    `</p></div>`
  );
}

/* ---- armadilhas e gatilhos: ocultos no banco; o app do mestre percebe quem pisou ---- */
const gatilhosDoMapa = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'gat' && o.dados);
const gatilhosPisados = new Map();
const gatilhoPega = (d, x, y) => {
  const r = (tamanhoDaCelula() * (+d.q || 1)) / 2;
  return Math.abs(x - d.x) < r && Math.abs(y - d.y) < r;
};
function gatilhoVe(token, x, y) {
  if (!SESSAO || !SESSAO.souMestre || !token || !isFinite(x) || !isFinite(y)) return;
  const destino = { x, y },
    a = gatilhosPisados.get(token.id),
    lista = gatilhosDoMapa().filter(o => !o.dados.off);
  gatilhosPisados.set(token.id, [x, y]);
  if (!a || !lista.length || Math.hypot(a[0] - destino.x, a[1] - destino.y) < 2) return;
  const n = Math.max(1, Math.ceil(Math.hypot(destino.x - a[0], destino.y - a[1]) / (tamanhoDaCelula() / 4))),
    pulo = passagensDoMapa().some(p => [p.dados.a, p.dados.b].some(q => Math.hypot(q.x - destino.x, q.y - destino.y) < tamanhoDaCelula() * 0.5));
  let pri = null;
  for (const o of lista) {
    const dados = o.dados;
    if ((dados.quem !== 'todos' && !token.membro) || (alturaDe(token) > 0 && !dados.voo) || !gatilhoPlano(o, token) || gatilhoPega(dados, a[0], a[1])) continue;
    for (let k = pulo ? n : 1; k <= n; k++)
      if (gatilhoPega(dados, a[0] + ((destino.x - a[0]) * k) / n, a[1] + ((destino.y - a[1]) * k) / n)) {
        if (!pri || k < pri.k) pri = { k, o };
        break;
      }
  }
  if (!pri) return;
  const dados = pri.o.dados;
  if (dados.para && !gatilhoPega(dados, x, y)) {
    token.x = dados.x;
    token.y = dados.y;
    encaixaNaGrade(token);
    gatilhosPisados.set(token.id, [token.x, token.y]);
    gravaMovimento(token);
  }
  if (dados.perg) {
    COMBATE.gat = { o: pri.o.id, t: token.id };
    if (!$('#modalroot').innerHTML) {
      abreJanela(
        `<h3>${esc(infoDoToken(token).nome)} pisou em ${esc(dados.n)}</h3>${dados.tx ? `<p>${esc(dados.tx)}</p>` : ''}` +
          `<div style="display:grid;gap:8px"><button class="btn pri" data-a="gatvai">Disparar</button>` +
          `<button class="btn" data-a="fechamodal">Ignorar desta vez</button></div>`
      );
      return;
    }
  }
  gatilhoDispara(pri.o, token);
}
const gatilhoPlano = (o, t) => planoBase(t) === 'material' && andarDe(t) === andarDoObjeto(o);
/* total rolado; expressão errada, escrita à mão, vale 0 */
function danoDaArmadilha(expressao) {
  try {
    return rolaExpressao(expressao).total;
  } catch (e) {
    return 0;
  }
}
async function gatilhoDispara(objeto, token) {
  const dados = objeto.dados;
  mapaPing({ x: dados.x, y: dados.y });
  const nm = infoDoToken(token).nome,
    O = { label: dados.n || 'Armadilha', total: '❗', det: esc(nm) + (dados.tx ? ': ' + esc(dados.tx) : ' ativou algo.') };
  mostraRolagem(O);
  publicaNaMesa(O);
  if (dados.uma) await gravaObjeto({ ...objeto, dados: { ...dados, off: 1 } });
  const cond = dados.cond ? [dados.cond] : null;
  const metade = senteArmadilha(infoDoToken(token).f); // Sentir Armadilha (40-ficha/237)
  const expr = dados.dano && metade ? String(Math.floor(danoDaArmadilha(dados.dano) / 2)) : dados.dano;
  if (metade && dados.dano) avisaNaMesa('🪤 Sentir Armadilha: ' + esc(nm) + ' resiste ao dano.');
  if (dados.sv)
    await pedeSalvaguarda({
      ...(metade ? { van: [token.id], vanN: 'Sentir Armadilha' } : {}),
      at: dados.sv,
      cd: +dados.cd || 10,
      nome: dados.n || 'Armadilha',
      alvos: [token.id],
      src: SEM_AUTOR,
      dano: expr ? { expr, tipo: dados.tp || '', metade: 1 } : null,
      cond,
      ef: cond ? { livre: 1 } : null
    });
  else {
    if (dados.dano) {
      try {
        const r = rolaExpressao(expr);
        aplicaDanoDe(SEM_AUTOR, token.id, r.total, dados.tp || '', dados.n || 'Armadilha');
      } catch (e) {}
    }
    if (cond) pedeCondicoes([token.id], cond, dados.n || 'Armadilha', { livre: 1 });
  }
  desenhaPassagens();
}
function gatilhoJanela(o) {
  const dados = o.dados,
    novo = !OBJETOS_DA_MESA.m.has(o.id);
  COMBATE.gatE = o;
  const op = (v, n, s) => `<option value="${v}"${s ? ' selected' : ''}>${n}</option>`;
  return (
    `<h3>${novo ? 'Nova armadilha ou gatilho' : 'Armadilha ou gatilho'}</h3><label for="ga-n">Nome</label>` +
    `<input id="ga-n" maxlength="60" value="${esc(dados.n || '')}" placeholder="Ex.: Fosso com estacas">` +
    `<label for="ga-t" style="margin-top:8px">O que a mesa lê quando dispara</label>` +
    `<textarea id="ga-t" maxlength="400" rows="2"` +
    ` placeholder="O chão cede sob os seus pés.">${esc(dados.tx || '')}</textarea>\n ` +
    `<div class="mini" style="margin-top:8px"><div><label for="ga-q">Tamanho</label><select id="ga-q">` +
    [1, 2, 3, 4].map(n => op(n, n + ' × ' + n, +dados.q === n)).join('') +
    `</select></div><div><label for="ga-w">Quem dispara</label><select id="ga-w">` +
    (op('', 'Só personagens', dados.quem !== 'todos') + op('todos', 'Qualquer token', dados.quem === 'todos')) +
    `</select></div></div>\n <div class="mini" style="margin-top:8px"><div><label for="ga-s">Salvaguarda</label>` +
    `<select id="ga-s">${op('', 'Nenhuma', !dados.sv)}` +
    ATRIBUTOS.map(a => op(a, NOME_DO_ATRIBUTO[a], dados.sv === a)).join('') +
    `</select></div><div><label for="ga-c">CD</label>` +
    `<input id="ga-c" type="number" min="1" max="40" inputmode="numeric" value="${esc(dados.cd || 13)}"></div></div>\n ` +
    `<div class="mini" style="margin-top:8px"><div><label for="ga-d">Dano</label>` +
    `<input id="ga-d" value="${esc(dados.dano || '')}" placeholder="Ex.: 2d6"></div><div><label for="ga-p">Tipo</label>` +
    `<select id="ga-p">${op('', '—', !dados.tp)}${TIPOS_DE_DANO.map(x => op(x, x, dados.tp === x)).join('')}</select></div>` +
    `<div><label for="ga-k">Condição</label><select id="ga-k">${op('', 'Nenhuma', !dados.cond)}` +
    condicoesDoSistema()
      .filter(c => !['morto', 'concentrando'].includes(c[0]))
      .map(c => op(c[0], c[2].split(' (')[0], dados.cond === c[0]))
      .join('') +
    `</select></div></div>\n ` +
    [
      ['para', 'Segura o token no lugar da armadilha', dados.para],
      ['uma', 'Dispara uma vez só', dados.uma],
      ['perg', 'Perguntar a você antes de disparar', dados.perg],
      ['voo', 'Também pega quem está voando', dados.voo]
    ]
      .map(
        ([k, n, v]) =>
          `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0">` +
          `<input type="checkbox" id="ga-${k}"${v ? ' checked' : ''} style="width:20px;min-height:20px"> ${n}</label>`
      )
      .join('') +
    `<p class="mute" id="ga-st" style="font-size:13px;margin:8px 0 0">Só você vê no mapa.</p>` +
    `<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">` +
    (novo ? '<span></span>' : `<button class="btn ghost" data-a="gatapaga" style="color:var(--acc)">Apagar</button>`) +
    `<span class="row" style="gap:8px">` +
    (!novo && dados.off ? '<button class="btn" data-a="gatarma">Armar de novo</button>' : '') +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="gatsalva">Salvar</button></span></div>`
  );
}
const gatilhoCaixaHTML = () =>
  `<div class="card" style="margin:0 0 8px">` +
  `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1">` +
  `<b>Toque num quadrado</b> para pôr uma armadilha, ou numa que já existe para editar.</span>` +
  `<button class="btn sm pri" data-a="mpgat">Pronto</button></div></div>`;
function gatilhoAperta(w) {
  const p = passagemCelula(w),
    o = gatilhosDoMapa().find(x => noAndarAtual(x) && gatilhoPega(x.dados, w.x, w.y));
  abreJanela(gatilhoJanela(o || { id: 'gat' + uid(), tipo: 'gat', oculto: true, dados: { x: p.x, y: p.y, q: 1, para: 1, uma: 1 } }));
}
/* ---- teleportes ---- */
const passagensDoMapa = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'tp' && o.dados && o.dados.a && o.dados.b);
function passagemCelula(ponto) {
  const grade = gradeDoMapa(),
    celula = tamanhoDaCelula(),
    ox = +grade.ox || 0,
    oy = +grade.oy || 0;
  return {
    x: Math.round(ox + Math.floor((ponto.x - ox) / celula) * celula + celula / 2),
    y: Math.round(oy + Math.floor((ponto.y - oy) / celula) * celula + celula / 2)
  };
}
const andarDeEntrada = d => d.and || '';
const andarDeSaida = d => d.b.and ?? andarDeEntrada(d);
function passagemDestino(token) {
  const lim = tamanhoDaCelula() * 0.5 * Math.max(1, +token.tam || 1),
    e = andarDe(token);
  for (const p of passagensDoMapa()) {
    const dados = p.dados;
    if (dados.off) continue;
    if (e === andarDeEntrada(dados) && Math.hypot(token.x - dados.a.x, token.y - dados.a.y) < lim) return { ...dados.b, and: andarDeSaida(dados), n: dados.n };
    if (dados.ida && e === andarDeSaida(dados) && Math.hypot(token.x - dados.b.x, token.y - dados.b.y) < lim)
      return { ...dados.a, and: andarDeEntrada(dados), n: dados.n };
  }
  return null;
}
function desenhaPassagens() {
  const elemento = $('#mapaTp');
  if (!elemento) return;
  const largura = larguraDoMapa(),
    altura = alturaDoMapa(),
    zoom = MAPA.vw.z || 1,
    celula = tamanhoDaCelula(),
    souMestre = SESSAO && SESSAO.souMestre,
    edicao = souMestre && MAPA.tpAb;
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  let html = '';
  const r = celula * 0.44;
  const circ = (p, cor, ic, dim) =>
    `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${cor}" fill-opacity="${dim ? 0.12 : 0.28}" stroke="${cor}"` +
    ` stroke-width="${Math.max(2, 3 / zoom)}"${dim ? ` stroke-dasharray="${6 / zoom} ${4 / zoom}"` : ''}` +
    ` opacity="${dim ? 0.7 : 1}"/>` +
    `<text x="${p.x}" y="${p.y + r * 0.32}" font-size="${r * 0.95}" text-anchor="middle"` +
    ` opacity="${dim ? 0.7 : 1}">${ic}</text>`;
  const lab = (p, t) =>
    `<text x="${p.x}" y="${p.y - r - 4 / zoom}" font-size="${13 / zoom}" text-anchor="middle" fill="#fff" stroke="#000"` +
    ` stroke-width="${3 / zoom}" paint-order="stroke" font-weight="800">${t}</text>`;
  if (souMestre)
    gatilhosDoMapa()
      .filter(noAndarAtual)
      .forEach(g => {
        const dados = g.dados,
          q = celula * (+dados.q || 1);
        html +=
          `<g opacity="${dados.off ? 0.35 : MAPA.gatAb ? 1 : 0.55}">` +
          `<rect x="${dados.x - q / 2 + 2}" y="${dados.y - q / 2 + 2}" width="${q - 4}" height="${q - 4}" rx="${celula * 0.1}"` +
          ` fill="#dc2626" fill-opacity=".18" stroke="#dc2626" stroke-width="${2 / zoom}" stroke-dasharray="${6 / zoom} ${4 / zoom}"/>` +
          (MAPA.gatAb
            ? `<text x="${dados.x}" y="${dados.y + 4 / zoom}" font-size="${12 / zoom}" text-anchor="middle" fill="#fff" stroke="#000"` +
              ` stroke-width="${3 / zoom}" paint-order="stroke" font-weight="800">${esc(String(dados.n || '').slice(0, 24))}</text>`
            : '') +
          `</g>`;
      });
  passagensDoMapa().forEach((p, i) => {
    const dados = p.dados;
    if (!souMestre && !dados.vis) return;
    const dim = (souMestre && !dados.vis) || dados.off;
    const va = andarDeEntrada(dados) === (MAPA.and || ''),
      vb = andarDeSaida(dados) === (MAPA.and || ''),
      outro = andarDeEntrada(dados) !== andarDeSaida(dados);
    if (!va && !vb) return;
    if (souMestre && !outro)
      html +=
        `<line x1="${dados.a.x}" y1="${dados.a.y}" x2="${dados.b.x}" y2="${dados.b.y}" stroke="#a855f7" stroke-width="${2 / zoom}"` +
        ` stroke-dasharray="${8 / zoom} ${6 / zoom}" opacity="${edicao ? 0.85 : 0.3}"/>`;
    if (va) html += circ(dados.a, '#a855f7', outro ? '⬆' : '🌀', dim);
    if (vb) html += circ(dados.b, '#14b8a6', outro && dados.ida ? '⬇' : dados.ida ? '🌀' : '◎', dim);
    if (edicao || outro)
      html +=
        (va ? lab(dados.a, outro ? 'para ' + esc(nomeDoAndar(andarDeSaida(dados))) : i + 1 + ' entrada') : '') +
        (vb && (edicao || dados.ida) ? lab(dados.b, outro ? 'para ' + esc(nomeDoAndar(andarDeEntrada(dados))) : i + 1 + ' saída') : '');
  });
  if (edicao && MAPA.tpA && (MAPA.tpA.and || '') === (MAPA.and || '')) html += circ(MAPA.tpA, '#a855f7', '🌀', false) + lab(MAPA.tpA, 'entrada');
  elemento.innerHTML = html;
}
function passagemCaixaHTML() {
  const passagens = passagensDoMapa(),
    ck = (p, k, t) =>
      `<label class="row" style="gap:6px;margin:0;cursor:pointer;font-size:14px">` +
      `<input type="checkbox" data-a="tpset" data-k="${k}" data-v="${esc(p.id)}"${p.dados[k] ? ' checked' : ''}` +
      ` style="width:18px;min-height:18px"> ${t}</label>`;
  return (
    `<div class="card" style="margin:0 0 8px"><b>🌀 Teleportes</b><p class="mute" style="font-size:13px;margin:4px 0 8px">` +
    (MAPA.tpA
      ? `Agora toque na casa de <b>saída</b>. Tocar de novo na entrada cancela.` +
        (andares().length ? ' Para uma escada, troque de andar antes de marcar a saída.' : '')
      : 'Toque na casa de <b>entrada</b> e depois na de <b>saída</b>. O token que terminar ' + 'o movimento na entrada vai parar na saída.') +
    `</p>\n ` +
    (passagens.length
      ? `<div class="grid" style="gap:6px">` +
        passagens
          .map(
            (p, i) =>
              `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line);padding-top:6px">` +
              `<b style="min-width:70px">${i + 1}. ${esc(p.dados.n || 'Portal')}` +
              `</b>${ck(p, 'ida', 'Ida e volta')}${ck(p, 'vis', 'Jogadores veem')}${ck(p, 'off', 'Desligado')}` +
              `<button class="btn sm ghost" data-a="tpdel" data-v="${esc(p.id)}">Apagar</button></div>`
          )
          .join('') +
        `</div>`
      : '<p class="mute" style="font-size:13px;margin:0">Nenhum teleporte ainda.</p>') +
    `</div>`
  );
}
function desenhaCaixaDePassagens() {
  const bx = $('#mpAreaBox');
  if (bx && MAPA.tpAb) bx.innerHTML = passagemCaixaHTML();
}
function passagemAperta(w) {
  const celula = passagemCelula(w);
  if (!MAPA.tpA) {
    MAPA.tpA = { ...celula, and: MAPA.and || '' };
    desenhaPassagens();
    desenhaCaixaDePassagens();
    return;
  }
  if (celula.x === MAPA.tpA.x && celula.y === MAPA.tpA.y && (MAPA.tpA.and || '') === (MAPA.and || '')) {
    MAPA.tpA = null;
    desenhaPassagens();
    desenhaCaixaDePassagens();
    return;
  }
  const a = MAPA.tpA,
    es = (a.and || '') !== (MAPA.and || '');
  MAPA.tpA = null;
  anotaDesfazer('teleporte', () =>
    gravaObjeto({
      id: 'tp' + uid(),
      tipo: 'tp',
      dados: {
        and: a.and || '',
        a: { x: a.x, y: a.y },
        b: { ...celula, and: MAPA.and || '' },
        ida: es,
        vis: true,
        n: (es ? 'Escada ' : 'Portal ') + (passagensDoMapa().length + 1)
      }
    })
  ).then(() => {
    desenhaPassagens();
    desenhaCaixaDePassagens();
  });
  desenhaCaixaDePassagens();
}
