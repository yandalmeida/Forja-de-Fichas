function comecaArea(o) {
  if (!SESSAO || !$('#mapa') || !o || !o.m) return false;
  const mm = +gradeDoMapa().m || 1.5,
    L = (o.m / mm) * tamanhoDaCelula();
  const t = o.livre || o.muro ? null : o.tok ? MAPA.toks.get(o.tok) : meuTokenNaCena();
  MAPA.areaAb = MAPA.desAb = MAPA.notaAb = MAPA.regua = false;
  MAPA.murAb = false;
  MAPA.tpAb = false;
  MAPA.tpA = null;
  fechaJanela();
  const volta = { fr: FICHA_RAPIDA.ab || !!o.frEra, ini: MAPA.iniAb };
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
    ...o,
    alt: t && (o.em || o.f === 'cone' || o.f === 'linha') ? alturaDe(t) : 0,
    L,
    W: o.w ? (Math.max(o.muro ? 1.5 : o.w, o.w) / mm) * tamanhoDaCelula() : 0,
    volta,
    tok: t ? t.id : null,
    a: null,
    b: null
  };
  const A = MAPA.aoe,
    c = t ? { x: t.x, y: t.y } : centroDaTela();
  if (A.f === 'cubo') {
    A.a = { x: c.x - L / 2, y: c.y - L / 2 };
    A.b = { x: A.a.x + L, y: A.a.y + L };
  } else {
    A.a = { x: c.x, y: c.y };
    A.b = { x: c.x + L, y: c.y };
  }
  if (A.f === 'circ' && !A.em && t) {
    A.a = { x: c.x + L, y: c.y };
    A.b = { x: c.x + 2 * L, y: c.y };
  }
  if ((A.f === 'cone' || A.f === 'linha') && t) posicionaArea({ x: c.x + L, y: c.y });
  desenhaBarraDaMesa();
  desenhaAreaCaixa();
  desenhaMapaObjetos();
  const el = $('#mapa');
  if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return true;
}
function posicionaArea(ponto) {
  const A = MAPA.aoe;
  if (!A) return;
  const L = A.L;
  if (A.em && A.tok) {
    const token = MAPA.toks.get(A.tok);
    if (token) {
      A.a = { x: token.x, y: token.y };
      A.b = { x: token.x + L, y: token.y };
    }
  } else if (A.f === 'cone' || A.f === 'linha') {
    const token = A.tok && MAPA.toks.get(A.tok);
    if (token) {
      const dx = ponto.x - token.x,
        dy = ponto.y - token.y,
        r = Math.hypot(dx, dy);
      if (r > 2) {
        const R = (tamanhoDaCelula() * (+token.tam || 1)) / 2;
        A.a = { x: token.x + (dx / r) * R, y: token.y + (dy / r) * R };
        A.b = { x: A.a.x + (dx / r) * L, y: A.a.y + (dy / r) * L };
      }
    } else {
      if (!A.fix) {
        A.a = { x: ponto.x, y: ponto.y };
        A.b = { x: ponto.x + L, y: ponto.y };
        A.fix = true;
      } else {
        const dx = ponto.x - A.a.x,
          dy = ponto.y - A.a.y,
          r = Math.hypot(dx, dy);
        if (r > tamanhoDaCelula() * 0.4) {
          const l = A.muro ? Math.min(L, Math.max(tamanhoDaCelula(), r)) : L;
          A.b = { x: A.a.x + (dx / r) * l, y: A.a.y + (dy / r) * l };
        }
      }
    }
  } else if (A.f === 'cubo') {
    A.a = { x: ponto.x - L / 2, y: ponto.y - L / 2 };
    A.b = { x: A.a.x + L, y: A.a.y + L };
  } else {
    A.a = { x: ponto.x, y: ponto.y };
    A.b = { x: ponto.x + L, y: ponto.y };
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
  return sv && sv.dados.at === 'des' && o && regraLigada('alc') ? cobertura({ id: '_org', x: +o.x, y: +o.y, tam: 0.1 }, t, 1) % 9 : 0;
};
function alvosDaArea(todos) {
  const A = MAPA.aoe;
  if (!A || !A.a) return [];
  const AN_ = A.tok && MAPA.toks.get(A.tok) ? andarDe(MAPA.toks.get(A.tok)) : MAPA.and || '',
    geometria = geometriaDaArea({ a: A.a, b: A.b, f: A.f, w: A.W }),
    celula = tamanhoDaCelula();
  const pA = A.tok && MAPA.toks.get(A.tok) ? planoDe(MAPA.toks.get(A.tok)) : SESSAO.souMestre ? null : meuPlano();
  return [...MAPA.toks.values()]
    .filter(
      t =>
        andarDe(t) === AN_ && (SESSAO.souMestre || !t.oculto) && !(pA && planoDe(t) !== pA) && !((A.em || A.f === 'cone' || A.f === 'linha') && t.id === A.tok)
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
    .filter(t => A.zmov || !alturaFora(A, t))
    .filter(t => todos || !areaTapa(t));
}
function areaCaixaHTML() {
  const A = MAPA.aoe;
  if (!A) return '';
  const L = alvosDaArea(),
    TP = areaTemOrigem(A) ? alvosDaArea(true).filter(t => !L.includes(t)) : [];
  const dica =
    A.muro && A.f === 'linha'
      ? 'Toque onde a muralha começa e arraste até onde ela termina (até ' + A.m + ' m). Para mudar, é só tocar e arrastar de novo.'
      : A.livre && A.f === 'cubo'
        ? 'Toque ou arraste para posicionar a área.'
        : A.em
          ? 'A emanação sai de você e acompanha seu token.'
          : A.f === 'cone' || A.f === 'linha'
            ? A.tok || A.fix
              ? 'Toque ou arraste no mapa para apontar a direção.'
              : 'Toque no ponto de origem e depois arraste para apontar.'
            : 'Toque ou arraste no mapa para posicionar.';
  return (
    `<div class="card aoecard"><div class="row" style="gap:8px;align-items:center"><b style="flex:1">🎯 ${esc(A.nome || 'Área')}</b>` +
    (`<span class="chip">${esc(A.lab || '')}</span></div>
 <p class="mute" style="margin:6px 0;font-size:13px">${dica}` +
      (A.sv
        ? ` Salvaguarda de ${NOME_DO_ATRIBUTO[A.sv]} CD ${A.cd}${A.dano ? ' · ' + esc(A.dano.expr) + (A.dano.tipo ? ' ' + esc(A.dano.tipo) : '') : ''}.`
        : '') +
      `</p>
` +
      (` <p style="margin:0 0 8px;font-size:14px">` +
        (L.length ? `<b>Atingidos (${L.length}):</b> ` + L.map(t => esc(nomeVisto(t))).join(', ') : '<span class="mute">Ninguém dentro da área ainda.</span>') +
        (TP.length ? `<br><small class="mute">🧱 Protegidos por parede: ${TP.map(t => esc(nomeVisto(t))).join(', ')}</small>` : '') +
        `</p>
`) +
      (` <div class="row" style="gap:6px;flex-wrap:wrap">` +
        ([...MAPA.toks.values()].some(alturaDe) && !A.em && A.f !== 'cone' && A.f !== 'linha'
          ? `<label class="row" style="gap:6px;font-size:13px;margin:0">Altura do centro <input type="number" min="0" max="300" step="1.5" value="${+A.alt || 0}"` +
            ` data-aoealt style="width:76px;min-height:36px"> m</label>`
          : '') +
        (A.anel
          ? `<button class="btn sm ghost" data-a="aoeanel">${A.f === 'circ' ? '↔ Usar como muralha' : '◯ Usar como anel (' + A.anel * 2 + ' m)'}</button>`
          : '') +
        `<button`) +
      (` class="btn sm pri" data-a="aoeok"${L.length || A.z || A.zmov ? '' : ' disabled'}>` +
        (A.zmov
          ? '✔ Mover para cá'
          : A.z && (!L.length || !A.sv || A.z.semSv)
            ? '✔ Criar a área'
            : A.sv
              ? '✔ Confirmar e pedir salvaguardas'
              : '✔ Confirmar e marcar alvos') +
        `</button>`)) +
    `<button class="btn sm ghost" data-a="aoesem" title="Fechar a área e usar os alvos marcados com 🎯">Sem área</button>` +
    `<button class="btn sm ghost" data-a="aoecancela">Cancelar</button></div></div>`
  );
}
function devolveArea(A, cancel) {
  if (!A || !A.volta) return;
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
function caixaDoObjeto(o) {
  const dados = o.dados;
  if (o.tipo === 'nota') return { x0: dados.x - 12, y0: dados.y - 12, x1: dados.x + 12, y1: dados.y + 12 };
  const P =
    o.tipo === 'area'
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
  if (o.tipo === 'area' && o.dados.f === 'circ') {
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
function selecaoFecha(sb) {
  const x0 = Math.min(sb.a.x, sb.b.x),
    x1 = Math.max(sb.a.x, sb.b.x),
    y0 = Math.min(sb.a.y, sb.b.y),
    y1 = Math.max(sb.a.y, sb.b.y);
  if (x1 - x0 < 4 && y1 - y0 < 4) {
    if (!sb.add) MAPA.msel = new Set();
    return;
  }
  const S = sb.add ? new Set(MAPA.msel) : new Set();
  document.querySelectorAll('#mapaToks .tok').forEach(el => {
    const t = MAPA.toks.get(el.dataset.tok);
    if (t && t.x >= x0 && t.x <= x1 && t.y >= y0 && t.y <= y1) S.add('tk:' + t.id);
  });
  selecaoObjetos().forEach(o => {
    const b = caixaDoObjeto(o),
      cx = (b.x0 + b.x1) / 2,
      cy = (b.y0 + b.y1) / 2;
    if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) S.add('ob:' + o.id);
  });
  MAPA.msel = S;
}
function selecaoItens() {
  const T = [],
    O = [];
  MAPA.msel.forEach(k => {
    const id = k.slice(3);
    if (k[0] === 't') {
      const t = MAPA.toks.get(id);
      if (t) T.push(t);
    } else {
      const o = OBJETOS_DA_MESA.m.get(id);
      if (o) O.push(o);
    }
  });
  return { T, O };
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
  const g = MAPA.gd;
  if (!g) return;
  g.it.T.forEach(s => {
    const token = MAPA.toks.get(s.id);
    if (token) {
      token.x = s.x + dx;
      token.y = s.y + dy;
      posicionaToken(token);
    }
  });
  g.it.O.forEach(s => {
    const o = OBJETOS_DA_MESA.m.get(s.id);
    if (o) o.dados = selecaoMove(s.d, dx, dy);
  });
  g.dx = dx;
  g.dy = dy;
  desenhaMapaObjetos();
  if (typeof desenhaNotas === 'function') desenhaNotas();
  desenhaSelecao();
}
async function selecaoSoltar(g, cancel) {
  if (cancel) {
    selecaoArrasta(0, 0);
    return;
  }
  for (const s of g.it.T) {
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
  for (const s of g.it.O) {
    const o = OBJETOS_DA_MESA.m.get(s.id);
    if (o) gravaObjeto({ ...o, dados: selecaoMove(s.d, g.dx || 0, g.dy || 0) });
  }
  desenhaSelecao();
}
function desenhaSelecao() {
  const elemento = $('#mapaMsel');
  if (elemento) {
    const largura = larguraDoMapa(),
      altura = alturaDoMapa(),
      z = MAPA.vw.z || 1;
    elemento.setAttribute('width', largura);
    elemento.setAttribute('height', altura);
    elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
    let x = '';
    selecaoItens().O.forEach(o => {
      const b = caixaDoObjeto(o);
      x +=
        `<rect x="${b.x0 - 6}" y="${b.y0 - 6}" width="${b.x1 - b.x0 + 12}" height="${b.y1 - b.y0 + 12}" fill="none" stroke="#22d3ee" stroke-width="${2 / z}"` +
        ` stroke-dasharray="${6 / z} ${4 / z}"/>`;
    });
    if (MAPA.sb) {
      const a = MAPA.sb.a,
        b = MAPA.sb.b;
      x +=
        `<rect x="${Math.min(a.x, b.x)}" y="${Math.min(a.y, b.y)}" width="${Math.abs(b.x - a.x)}" height="${Math.abs(b.y - a.y)}" fill="rgb(34` +
        ` 211 238/.12)" stroke="#22d3ee" stroke-width="${1.5 / z}" stroke-dasharray="${5 / z} ${4 / z}"/>`;
    }
    elemento.innerHTML = x;
  }
  document.querySelectorAll('#mapaToks .tok').forEach(el => el.classList.toggle('msel', MAPA.msel.has('tk:' + el.dataset.tok)));
  const bx = $('#mpMselBox');
  if (bx) bx.innerHTML = selecaoCaixaHTML();
}
function selecaoCaixaHTML() {
  if (!MAPA.msel || !MAPA.msel.size || !SESSAO) return '';
  const { T, O } = selecaoItens(),
    souMestre = SESSAO.souMestre,
    podeT = T.filter(podeMexerNoToken),
    podeO = O.filter(podeMexerNoObjeto);
  if (!T.length && !O.length) return '';
  return (
    `<div class="card mselcard"><div class="row" style="gap:8px;align-items:center"><b style="flex:1">⬚ ${T.length + O.length} selecionado(s)</b>` +
    (`<span class="mute" style="font-size:12px">${T.length ? T.length + ' token(s)' : ''}${T.length && O.length ? ' · ' : ''}` +
      `${O.length ? O.length + ' elemento(s)' : ''}</span>`) +
    (`<button class="x" data-a="mselimpa" aria-label="Limpar seleção">×</button></div>
 <p class="mute" style="font-size:12px;margin:4px 0` +
      ` 8px">${MAPA.selTool ? 'Arraste um dos selecionados para mover todos juntos. ' : ''}Shift+clique soma ou tira da seleção.</p>
 <div class="row"` +
      (` style="gap:6px;flex-wrap:wrap">` +
        (T.length
          ? `<button class="btn sm" data-a="mselalvo">🎯 Marcar como alvos</button>` +
            (mesaEhCyberpunk(SESSAO) ? '' : '<button class="btn sm" data-a="mselsv">🛡 Pedir salvaguarda</button>')
          : '') +
        (souMestre && T.length
          ? `<button class="btn sm" data-a="mselini">⚔ Rolar iniciativa</button><button class="btn sm ghost" data-a="mselocul">👁 Ocultar/mostrar</button>` +
            `<button class="btn sm ghost" data-a="mselbarra" title="Mostra aos jogadores só a barra de vida, sem números">❤ Barra de vida</button>`
          : '') +
        `
`) +
      (` ` +
        (podeT.length
          ? `<label class="mute" style="font-size:13px;margin:0">🌀 <select data-mselplano style="width:auto;min-height:34px">` +
            `<option value="">Mudar plano…</option>${PLANOS.map(([k, n, ic]) => `<option value="${k}">${ic} ${n}</option>`).join('')}</select>` +
            `</label>`
          : '') +
        `
`) +
      (` ` +
        (podeT.length + podeO.length
          ? `<button class="btn sm ghost" data-a="mselrm" style="color:var(--acc)">🗑 Remover (${podeT.length + podeO.length})</button>`
          : '') +
        `</div>`)) +
    `</div>`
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
    `<div class="card" style="margin:10px 0 0"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">` +
    `<b style="flex:1;min-width:140px">Área: ${esc(geometria.lab)} <span class="mute" style="font-weight:500">· de ${esc(nickMembro(objeto.dono))}</span>` +
    (`</b><button class="btn sm" data-a="areaalvos" data-v="${esc(objeto.id)}">🎯 Marcar como alvos</button>` +
      (podeMexerNoObjeto(objeto)
        ? ((objeto.dados.z && objeto.dados.z.mov) || (objeto.dados.z && SESSAO.souMestre && !objeto.dados.z.em && ['circ', 'cubo'].includes(objeto.dados.f))
            ? `<button class="btn sm" data-a="zonamove" data-v="${esc(objeto.id)}">✋ Mover</button>`
            : '') +
          (regraLigada('zon')
            ? `<button class="btn sm" data-a="zonaed" data-v="${esc(objeto.id)}">🌀 ${objeto.dados.z ? 'Editar efeito' : 'Dar efeito'}</button>`
            : '') +
          `<button` +
          ` class="btn sm ghost" data-a="arearm" data-v="${esc(objeto.id)}" style="color:var(--acc)">Remover</button>`
        : '') +
      `<button` +
      ` class="x" data-a="mpdesel" aria-label="Fechar">×</button>`) +
    (`</div>${objeto.dados.z ? `<p style="margin:8px 0 0;font-size:13px">🌀 <b>${esc(objeto.dados.z.n || '')}</b> ${esc(zonaTexto(objeto.dados.z))}</p>` : ''}<p` +
      (` style="margin:8px 0 0;font-size:14px">` +
        (alv.length ? '<b>Dentro da área:</b> ' + alv.map(esc).join(', ') : '<span class="mute">Nenhum token dentro.</span>') +
        `</p>`)) +
    `</div>`
  );
}
function mapaAreaCaixaHTML() {
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">` +
    (`<div class="seg" style="width:auto">` +
      AREA_F.map(([k, n]) => `<button data-a="areaf" data-v="${k}" class="${(MAPA.areaF || 'circ') === k ? 'on' : ''}">${n}</button>`).join('') +
      `</div>
` +
      (` <div class="row" style="gap:6px">` +
        CORES_DE_AREA.map(
          c =>
            `<button class="mtcor${(MAPA.areaCor || CORES_DE_AREA[0]) === c ? ' on' : ''}" data-a="areacor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`
        ).join('') +
        `</div>`)) +
    (`<span style="flex:1"></span><button class="btn sm ghost" data-a="obvolta"${objetosParaDesfazer().length ? '' : ' disabled'} title="Desfazer o último` +
      ` desenho, área ou parede">↶ Desfazer</button>`) +
    (`<button class="btn sm ghost" data-a="arealimpa">Limpar minhas</button>` +
      (SESSAO.souMestre ? '<button class="btn sm ghost" data-a="arealimpa" data-v="todas">Limpar todas</button>' : '') +
      `<button` +
      ` class="btn sm pri" data-a="mparea">Pronto</button>`) +
    (`</div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Arraste no mapa a partir do ponto de origem: o tamanho segue os quadrados` +
      ` (${String(+gradeDoMapa().m || 1.5).replace('.', ',')} m cada). Tokens dentro da área ficam marcados. Toque numa área depois para ver quem ela` +
      ` atinge ou removê-la.${OBJETOS_DA_MESA.off ? ' <b>Rode o supabase_mesa2.sql no Supabase para salvar as áreas.</b>' : ''}</p>`) +
    `</div>`
  );
}

/* ---- desenho ---- */
const CORES_DE_DESENHO = ['#111111', '#ffffff', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'],
  GROSSURAS_DO_DESENHO = [3, 7, 14];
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
    w = +dados.w || 6,
    P = dados.pts || [];
  if (!P.length) return '';
  const st =
    `fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` +
    (oc ? ' stroke-dasharray="' + w * 2 + ' ' + w * 1.5 + '" opacity=".7"' : '');
  if (dados.k === 'livre')
    return P.length === 1
      ? `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="${w / 2}" fill="${cor}"/>`
      : `<polyline points="${P.map(p => p.join(',')).join(' ')}" ${st}/>`;
  const [a, b] = P;
  if (!b) return '';
  if (dados.k === 'ret')
    return `<rect x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" ${st}/>`;
  if (dados.k === 'circ') return `<circle cx="${a[0]}" cy="${a[1]}" r="${Math.hypot(b[0] - a[0], b[1] - a[1])}" ${st}/>`;
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]),
    hl = Math.max(12, w * 3);
  return (
    `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${st}/><polyline points="${b[0] - hl * Math.cos(an - 0.45)},` +
    `${b[1] - hl * Math.sin(an - 0.45)} ${b[0]},${b[1]} ${b[0] - hl * Math.cos(an + 0.45)},${b[1] - hl * Math.sin(an + 0.45)}"` +
    ` ${st}/>`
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
  const [a, b] = P;
  if (!b) return 1e9;
  if (dados.k === 'circ') return Math.abs(Math.hypot(x - a[0], y - a[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]));
  if (dados.k === 'ret') {
    const x0 = Math.min(a[0], b[0]),
      x1 = Math.max(a[0], b[0]),
      y0 = Math.min(a[1], b[1]),
      y1 = Math.max(a[1], b[1]);
    return Math.min(
      distanciaAoSegmento(x, y, [x0, y0], [x1, y0]),
      distanciaAoSegmento(x, y, [x1, y0], [x1, y1]),
      distanciaAoSegmento(x, y, [x1, y1], [x0, y1]),
      distanciaAoSegmento(x, y, [x0, y1], [x0, y0])
    );
  }
  return distanciaAoSegmento(x, y, a, b);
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
    (`<div class="seg" style="width:auto">${[
      ['livre', '✏ Livre'],
      ['seta', '➜ Seta'],
      ['ret', '▭ Retângulo'],
      ['circ', '◯ Círculo'],
      ['bor', '🧽 Borracha']
    ]
      .map(([k, n]) => `<button data-a="desf" data-v="${k}" class="${f === k ? 'on' : ''}">${n}</button>`)
      .join('')}</div>
` +
      (` <div class="row" style="gap:6px">` +
        CORES_DE_DESENHO.map(
          c =>
            `<button class="mtcor${(MAPA.desCor || CORES_DE_DESENHO[2]) === c ? ' on' : ''}" data-a="descor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`
        ).join('') +
        `</div>
`) +
      (` <div class="seg" style="width:auto" aria-label="Espessura">` +
        ['Fina', 'Média', 'Grossa'].map((n, i) => `<button data-a="desw" data-v="${i}" class="${(MAPA.desW ?? 1) === i ? 'on' : ''}">${n}</button>`).join('') +
        `</div>
`) +
      ` <label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px">`) +
    (`<input type="checkbox" data-a="desoc"${MAPA.desOc ? ' checked' : ''} style="width:18px;min-height:18px"> ` +
      `${SESSAO.souMestre ? 'Só eu vejo' : 'Só eu e o mestre'}</label>
` +
      ` <span style="flex:1">`) +
    `</span><button class="btn sm ghost" data-a="obvolta"${objetosParaDesfazer().length ? '' : ' disabled'} title="Desfazer o último desenho, área ou parede">↶ Desfazer</button>` +
    (`<button class="btn sm ghost" data-a="deslimpa">Apagar meus</button>` +
      (SESSAO.souMestre ? '<button class="btn sm ghost" data-a="deslimpa" data-v="todos">Apagar todos</button>' : '') +
      `<button` +
      ` class="btn sm pri" data-a="mpdes">Pronto</button>`) +
    (`</div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Com o desenho aberto, arrastar no mapa desenha (dois dedos ainda dão zoom).` +
      (` A borracha apaga o que você desenhou${SESSAO.souMestre ? ' (o mestre apaga qualquer um)' : ''}.` +
        (OBJETOS_DA_MESA.off ? ' <b>Rode o supabase_mesa2.sql no Supabase para salvar.</b>' : '') +
        `</p>`)) +
    `</div>`
  );
}

/* ---- armadilhas e gatilhos: ocultos no banco; o app do mestre percebe quem pisou ---- */
const gatilhosDoMapa = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'gat' && o.dados),
  gatilhosPisados = new Map();
const gatilhoPega = (d, x, y) => {
  const r = (tamanhoDaCelula() * (+d.q || 1)) / 2;
  return Math.abs(x - d.x) < r && Math.abs(y - d.y) < r;
};
function gatilhoVe(token, x, y) {
  if (!SESSAO || !SESSAO.souMestre || !token || !isFinite(x) || !isFinite(y)) return;
  const t = { x, y },
    a = gatilhosPisados.get(token.id),
    lista = gatilhosDoMapa().filter(o => !o.dados.off);
  gatilhosPisados.set(token.id, [x, y]);
  if (!a || !lista.length || Math.hypot(a[0] - t.x, a[1] - t.y) < 2) return;
  const n = Math.max(1, Math.ceil(Math.hypot(t.x - a[0], t.y - a[1]) / (tamanhoDaCelula() / 4))),
    pulo = passagensDoMapa().some(p => [p.dados.a, p.dados.b].some(q => Math.hypot(q.x - t.x, q.y - t.y) < tamanhoDaCelula() * 0.5));
  let pri = null;
  for (const o of lista) {
    const dados = o.dados;
    if ((dados.quem !== 'todos' && !token.membro) || (alturaDe(token) > 0 && !dados.voo) || !gatilhoPlano(o, token) || gatilhoPega(dados, a[0], a[1])) continue;
    for (let k = pulo ? n : 1; k <= n; k++)
      if (gatilhoPega(dados, a[0] + ((t.x - a[0]) * k) / n, a[1] + ((t.y - a[1]) * k) / n)) {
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
        `<h3>${esc(infoDoToken(token).nome)} pisou em ${esc(dados.n)}</h3>${dados.tx ? `<p>${esc(dados.tx)}</p>` : ''}<div style="display:grid;gap:8px">` +
          `<button class="btn pri" data-a="gatvai">Disparar</button><button class="btn" data-a="fechamodal">Ignorar desta vez</button>` +
          `</div>`
      );
      return;
    }
  }
  gatilhoDispara(pri.o, token);
}
const gatilhoPlano = (o, t) => planoBase(t) === 'material' && andarDe(t) === andarDoObjeto(o);
async function gatilhoDispara(objeto, token) {
  const dados = objeto.dados;
  mapaPing({ x: dados.x, y: dados.y });
  const nm = infoDoToken(token).nome,
    O = { label: dados.n || 'Armadilha', total: '❗', det: esc(nm) + (dados.tx ? ': ' + esc(dados.tx) : ' ativou algo.') };
  mostraRolagem(O);
  publicaNaMesa(O);
  if (dados.uma) await gravaObjeto({ ...objeto, dados: { ...dados, off: 1 } });
  const cond = dados.cond ? [dados.cond] : null;
  if (dados.sv)
    await pedeSalvaguarda({
      at: dados.sv,
      cd: +dados.cd || 10,
      nome: dados.n || 'Armadilha',
      alvos: [token.id],
      dano: dados.dano ? { expr: dados.dano, tipo: dados.tp || '', metade: 1 } : null,
      cond,
      ef: cond ? { livre: 1 } : null
    });
  else {
    if (dados.dano) {
      try {
        const r = rolaExpressao(dados.dano);
        danoAplica(token.id, r.total, dados.tp || '', dados.n || 'Armadilha');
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
    (`<input id="ga-n" maxlength="60" value="${esc(dados.n || '')}" placeholder="Ex.: Fosso com estacas"><label for="ga-t" style="margin-top:8px">O` +
      ` que a mesa lê quando dispara</label>`) +
    (`<textarea id="ga-t" maxlength="400" rows="2" placeholder="O chão cede sob os seus pés.">${esc(dados.tx || '')}</textarea>
 <div class="mini"` +
      ` style="margin-top:8px">`) +
    `<div><label for="ga-q">Tamanho</label><select id="ga-q">${[1, 2, 3, 4].map(n => op(n, n + ' × ' + n, +dados.q === n)).join('')}</select>` +
    (`</div><div><label for="ga-w">Quem dispara</label><select id="ga-w">` +
      `${op('', 'Só personagens', dados.quem !== 'todos') + op('todos', 'Qualquer token', dados.quem === 'todos')}</select>`) +
    (`</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="ga-s">Salvaguarda</label><select id="ga-s">` +
      (op('', 'Nenhuma', !dados.sv) + ATRIBUTOS.map(a => op(a, NOME_DO_ATRIBUTO[a], dados.sv === a)).join('')) +
      `</select>`) +
    `</div><div><label for="ga-c">CD</label><input id="ga-c" type="number" min="1" max="40" inputmode="numeric" value="${esc(dados.cd || 13)}">` +
    (`</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="ga-d">Dano</label><input id="ga-d" value="${esc(dados.dano || '')}"` +
      ` placeholder="Ex.: 2d6">`) +
    `</div><div><label for="ga-p">Tipo</label><select id="ga-p">${op('', '—', !dados.tp) + TIPOS_DE_DANO.map(x => op(x, x, dados.tp === x)).join('')}</select>` +
    `</div><div><label for="ga-k">Condição</label><select id="ga-k">${
      op('', 'Nenhuma', !dados.cond) +
      condicoesDoSistema()
        .filter(c => !['morto', 'concentrando'].includes(c[0]))
        .map(c => op(c[0], c[2].split(' (')[0], dados.cond === c[0]))
        .join('')
    }</select>` +
    (`</div></div>
 ` +
      [
        ['para', 'Segura o token no lugar da armadilha', dados.para],
        ['uma', 'Dispara uma vez só', dados.uma],
        ['perg', 'Perguntar a você antes de disparar', dados.perg],
        ['voo', 'Também pega quem está voando', dados.voo]
      ]
        .map(
          ([k, n, v]) =>
            `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0"><input type="checkbox" id="ga-${k}"${v ? ' checked' : ''} style="width:20px;min-height:20px">` +
            ` ${n}</label>`
        )
        .join('') +
      `<p` +
      ` class="mute" id="ga-st" style="font-size:13px;margin:8px 0 0">Só você vê no mapa.</p>`) +
    (`<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">` +
      (novo ? '<span></span>' : `<button class="btn ghost" data-a="gatapaga" style="color:var(--acc)">Apagar</button>`) +
      `<span` +
      ` class="row" style="gap:8px">${!novo && dados.off ? '<button class="btn" data-a="gatarma">Armar de novo</button>' : ''}<button class="btn"` +
      ` data-a="fechamodal">Cancelar</button>`) +
    `<button class="btn pri" data-a="gatsalva">Salvar</button></span></div>`
  );
}
const gatilhoCaixaHTML = () =>
  `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">` +
  `<span style="flex:1"><b>Toque num quadrado</b> para pôr uma armadilha, ou numa que já existe para editar.</span>` +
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
const andarDeEntrada = d => d.and || '',
  andarDeSaida = d => d.b.and ?? andarDeEntrada(d);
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
    z = MAPA.vw.z || 1,
    celula = tamanhoDaCelula(),
    souMestre = SESSAO && SESSAO.souMestre,
    edicao = souMestre && MAPA.tpAb;
  elemento.setAttribute('width', largura);
  elemento.setAttribute('height', altura);
  elemento.setAttribute('viewBox', `0 0 ${largura} ${altura}`);
  let o = '';
  const r = celula * 0.44;
  const circ = (p, cor, ic, dim) =>
    `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${cor}" fill-opacity="${dim ? 0.12 : 0.28}" stroke="${cor}" stroke-width="` +
    `${Math.max(2, 3 / z)}"${dim ? ` stroke-dasharray="${6 / z} ${4 / z}"` : ''} opacity="${dim ? 0.7 : 1}"/>` +
    `<text x="${p.x}" y="${p.y + r * 0.32}" font-size="${r * 0.95}" text-anchor="middle" opacity="${dim ? 0.7 : 1}">${ic}</text>`;
  const lab = (p, t) =>
    `<text x="${p.x}" y="${p.y - r - 4 / z}" font-size="${13 / z}" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="${3 / z}"` +
    ` paint-order="stroke" font-weight="800">${t}</text>`;
  if (souMestre)
    gatilhosDoMapa()
      .filter(noAndarAtual)
      .forEach(g => {
        const dados = g.dados,
          q = celula * (+dados.q || 1);
        o +=
          `<g opacity="${dados.off ? 0.35 : MAPA.gatAb ? 1 : 0.55}"><rect x="${dados.x - q / 2 + 2}" y="${dados.y - q / 2 + 2}" width="${q - 4}" height="${q - 4}"` +
          (` rx="${celula * 0.1}" fill="#dc2626" fill-opacity=".18" stroke="#dc2626" stroke-width="${2 / z}" stroke-dasharray="${6 / z} ${4 / z}"/>` +
            (MAPA.gatAb
              ? `<text x="${dados.x}" y="${dados.y + 4 / z}" font-size="${12 / z}" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="${3 / z}" paint-order="stroke"` +
                ` font-weight="800">${esc(String(dados.n || '').slice(0, 24))}</text>`
              : '') +
            `</g>`);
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
      o +=
        `<line x1="${dados.a.x}" y1="${dados.a.y}" x2="${dados.b.x}" y2="${dados.b.y}" stroke="#a855f7" stroke-width="${2 / z}" stroke-dasharray="${8 / z} ${6 / z}"` +
        ` opacity="${edicao ? 0.85 : 0.3}"/>`;
    if (va) o += circ(dados.a, '#a855f7', outro ? '⬆' : '🌀', dim);
    if (vb) o += circ(dados.b, '#14b8a6', outro && dados.ida ? '⬇' : dados.ida ? '🌀' : '◎', dim);
    if (edicao || outro)
      o +=
        (va ? lab(dados.a, outro ? 'para ' + esc(nomeDoAndar(andarDeSaida(dados))) : i + 1 + ' entrada') : '') +
        (vb && (edicao || dados.ida) ? lab(dados.b, outro ? 'para ' + esc(nomeDoAndar(andarDeEntrada(dados))) : i + 1 + ' saída') : '');
  });
  if (edicao && MAPA.tpA && (MAPA.tpA.and || '') === (MAPA.and || '')) o += circ(MAPA.tpA, '#a855f7', '🌀', false) + lab(MAPA.tpA, 'entrada');
  elemento.innerHTML = o;
}
function passagemCaixaHTML() {
  const L = passagensDoMapa(),
    ck = (p, k, t) =>
      `<label class="row" style="gap:6px;margin:0;cursor:pointer;font-size:14px"><input type="checkbox" data-a="tpset" data-k="${k}" data-v="` +
      `${esc(p.id)}"${p.dados[k] ? ' checked' : ''} style="width:18px;min-height:18px">` +
      ` ${t}</label>`;
  return (
    `<div class="card" style="margin:0 0 8px"><b>🌀 Teleportes</b><p class="mute" style="font-size:13px;margin:4px 0 8px">` +
    (MAPA.tpA
      ? 'Agora toque na casa de <b>saída</b>. Tocar de novo na entrada cancela.' +
        (andares().length ? ' Para uma escada, troque de andar antes de marcar a saída.' : '')
      : 'Toque na casa de <b>entrada</b> e depois na de <b>saída</b>. O token que terminar ' + 'o movimento na entrada vai parar na saída.') +
    `</p>
` +
    (` ` +
      (L.length
        ? `<div class="grid" style="gap:6px">` +
          L.map(
            (p, i) =>
              `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line);padding-top:6px">` +
              (`<b style="min-width:70px">${i + 1}. ${esc(p.dados.n || 'Portal')}</b>${ck(p, 'ida', 'Ida e volta')}${ck(p, 'vis', 'Jogadores veem')}` +
                `${ck(p, 'off', 'Desligado')}<button` +
                ` class="btn sm ghost" data-a="tpdel" data-v="${esc(p.id)}">Apagar</button>`) +
              `</div>`
          ).join('') +
          `</div>`
        : '<p class="mute" style="font-size:13px;margin:0">Nenhum teleporte ainda.</p>') +
      `</div>`)
  );
}
function desenhaCaixaDePassagens() {
  const bx = $('#mpAreaBox');
  if (bx && MAPA.tpAb) bx.innerHTML = passagemCaixaHTML();
}
function passagemAperta(w) {
  const p = passagemCelula(w);
  if (!MAPA.tpA) {
    MAPA.tpA = { ...p, and: MAPA.and || '' };
    desenhaPassagens();
    desenhaCaixaDePassagens();
    return;
  }
  if (p.x === MAPA.tpA.x && p.y === MAPA.tpA.y && (MAPA.tpA.and || '') === (MAPA.and || '')) {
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
        b: { ...p, and: MAPA.and || '' },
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
