/* ---- magias e ataques em área: posicionar e achar os atingidos ---- */
const AREA_FIX = {
  'esfera flamejante': { f: 'cubo', m: 4.5, livre: 1, lab: 'Esfera e 1,5 m ao redor' },
  'presença régia': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'queimadura de aganazzar': { f: 'linha', m: 9, w: 1.5, lab: 'Linha de 9 m' },
  'infusão cáustica de tasha': { f: 'linha', m: 9, w: 1.5, lab: 'Linha de 9 m' },
  'criar fogueira': { f: 'cubo', m: 1.5, livre: 1, lab: 'Quadrado de 1,5 m' },
  'esfera tempestuosa': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'muralha de água': { f: 'linha', m: 9, w: 0.3, livre: 1, muro: 1, lab: 'Muralha de 9 m' },
  'muralha de gelo': { f: 'linha', m: 30, w: 0.3, livre: 1, muro: 1, anel: 3, lab: 'Muralha de 30 m (ou globo de 6 m)' },
  'onda destrutiva': { f: 'circ', m: 9, em: 1, lab: 'Emanação de 9 m' },
  'tempestade de radiância': { f: 'circ', m: 3, lab: 'Cilindro de 3 m de raio' },
  'explosão de espadas': { f: 'circ', m: 1.5, em: 1, lab: 'Emanação de 1,5 m' },
  'tremor de terra': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'passo trovejante': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m (de onde você sai)' },
  'onda gigante': { f: 'linha', m: 9, w: 3, livre: 1, lab: 'Onda de 9 m × 3 m' },
  'diabo de poeira': { f: 'cubo', m: 1.5, livre: 1, lab: 'Cubo de 1,5 m' },
  'meteoros minúsculos de melf': { f: 'circ', m: 1.5, lab: 'Esfera de 1,5 m de raio' },
  'chuva de espinhos': { f: 'circ', m: 1.5, livre: 1, lab: '1,5 m ao redor do alvo' },
  'palavra de radiância': { f: 'circ', m: 1.5, em: 1, lab: 'Emanação de 1,5 m' }
};
function areaDe(txt, nome) {
  const fx = nome && AREA_FIX[String(nome).toLowerCase()];
  if (fx) return { ...fx };
  txt = String(txt || '').replace(/<[^>]+>|[_*]/g, ' ');
  const N = x => +String(x).replace(',', '.');
  let m;
  if ((m = txt.match(/(muralha|parede)[^.]{0,160}?(\d+(?:[.,]\d+)?)\s*m de comprimento/i))) {
    const e = txt.match(/(\d+(?:[.,]\d+)?)\s*(m|cm) de espessura/i),
      an = txt.match(/anel[^.]{0,40}?(\d+(?:[.,]\d+)?)\s*m de diâmetro/i);
    let w = e ? (e[2] === 'cm' ? N(e[1]) / 100 : N(e[1])) : 1.5;
    return {
      f: 'linha',
      m: N(m[2]),
      w: Math.max(0.3, w),
      livre: 1,
      muro: 1,
      anel: an ? N(an[1]) / 2 : 0,
      lab: 'Muralha de ' + m[2] + ' m' + (an ? ' (ou anel de ' + an[1] + ' m)' : '')
    };
  }
  if (/^muralha|^parede/i.test(String(nome || '')) && (m = txt.match(/(\d+(?:[.,]\d+)?)\s*m de comprimento/i))) {
    const e = txt.match(/(\d+(?:[.,]\d+)?)\s*(m|cm) de espessura/i),
      an = txt.match(/(?:anel|c[íi]rculo)[^.]{0,40}?(\d+(?:[.,]\d+)?)\s*m de di[âa]metro/i);
    return {
      f: 'linha',
      m: N(m[1]),
      w: e ? Math.max(0.3, e[2] === 'cm' ? N(e[1]) / 100 : N(e[1])) : 1.5,
      livre: 1,
      muro: 1,
      anel: an ? N(an[1]) / 2 : 0,
      lab: 'Muralha de ' + m[1] + ' m' + (an ? ' (ou anel de ' + an[1] + ' m)' : '')
    };
  }
  if ((m = txt.match(/(?:cada|todas as)\s+(?:outra\s+)?criaturas?[^.]{0,50}?a até (\d+(?:[.,]\d+)?)\s*m de você/i)))
    return { f: 'circ', m: N(m[1]), em: true, lab: 'Emanação de ' + m[1] + ' m' };
  if ((m = txt.match(/linha[^.]{0,60}?(\d+(?:[.,]\d+)?)\s*m de comprimento e (\d+(?:[.,]\d+)?)\s*m de largura/i)))
    return { f: 'linha', m: N(m[1]), w: N(m[2]), lab: 'Linha de ' + m[1] + ' m × ' + m[2] + ' m' };
  if ((m = txt.match(/(esfera|cilindro|c[íi]rculo|emana[çc][ãa]o)[^.]{0,60}?(\d+(?:[.,]\d+)?)\s*m de raio/i))) {
    const em = /^emana/i.test(m[1]);
    return { f: 'circ', m: N(m[2]), em, lab: m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + ' de ' + m[2] + ' m de raio' };
  }
  if ((m = txt.match(/(esfera|cilindro|emana[çc][ãa]o|cone|cubo|linha)\s+(?:de|com)\s+(\d+(?:[.,]\d+)?)\s*m\b/i))) {
    const k = m[1].toLowerCase(),
      v = N(m[2]);
    if (!v) return null;
    return {
      f: k.startsWith('cone') ? 'cone' : k.startsWith('cubo') ? 'cubo' : k.startsWith('linha') ? 'linha' : 'circ',
      m: v,
      em: k.startsWith('emana'),
      lab: m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + ' de ' + m[2] + ' m' + (/^(esfera|cilindro|emana)/i.test(k) ? ' de raio' : '')
    };
  }
  if ((m = txt.match(/quadrado de (\d+(?:[.,]\d+)?)\s*m/i))) return { f: 'cubo', m: N(m[1]), livre: 1, lab: 'Quadrado de ' + m[1] + ' m' };
  if ((m = txt.match(/cubos? de (\d+(?:[.,]\d+)?)\s*m/i))) return { f: 'cubo', m: N(m[1]), livre: 1, lab: 'Cubo de ' + m[1] + ' m' };
  if ((m = txt.match(/raio de (\d+(?:[.,]\d+)?)\s*m\b/i))) return { f: 'circ', m: N(m[1]), lab: 'Raio de ' + m[1] + ' m' };
  return null;
}
const areaAuto = () => {
  try {
    return localStorage.areaAuto !== '0';
  } catch (e) {
    return true;
  }
};

function aoeMeuTok() {
  return [...MP.toks.values()].find(t => t.membro === SBuser.id) || null;
}
function aoeIniciar(o) {
  if (!SES || !$('#mapa') || !o || !o.m) return false;
  const mm = +mpG().m || 1.5,
    L = (o.m / mm) * mpCel();
  const t = o.livre || o.muro ? null : o.tok ? MP.toks.get(o.tok) : aoeMeuTok();
  MP.areaAb = MP.desAb = MP.notaAb = MP.regua = false;
  MP.murAb = false;
  MP.tpAb = false;
  MP.tpA = null;
  closeModal();
  const volta = { fr: FR.ab || !!o.frEra, ini: MP.iniAb };
  if (FR.ab) frFecha(true);
  MP.sel = null;
  MP.selO = null;
  MP.selH = '';
  if (MP.msel) MP.msel = new Set();
  MP.iniAb = false;
  mpSelRender();
  if (typeof mselRender === 'function') mselRender();
  iniRender();
  MP.selTool = false;
  MP.grp = null;
  MP.aoe = {
    ...o,
    alt: t && (o.em || o.f === 'cone' || o.f === 'linha') ? altDe(t) : 0,
    L,
    W: o.w ? (Math.max(o.muro ? 1.5 : o.w, o.w) / mm) * mpCel() : 0,
    volta,
    tok: t ? t.id : null,
    a: null,
    b: null
  };
  const A = MP.aoe,
    c = t ? { x: t.x, y: t.y } : mpCentro();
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
  if ((A.f === 'cone' || A.f === 'linha') && t) aoePos({ x: c.x + L, y: c.y });
  renderSessaoBar();
  aoeBoxRender();
  mpObjsRender();
  const el = $('#mapa');
  if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return true;
}
function aoePos(w) {
  const A = MP.aoe;
  if (!A) return;
  const L = A.L;
  if (A.em && A.tok) {
    const t = MP.toks.get(A.tok);
    if (t) {
      A.a = { x: t.x, y: t.y };
      A.b = { x: t.x + L, y: t.y };
    }
  } else if (A.f === 'cone' || A.f === 'linha') {
    const t = A.tok && MP.toks.get(A.tok);
    if (t) {
      const dx = w.x - t.x,
        dy = w.y - t.y,
        r = Math.hypot(dx, dy);
      if (r > 2) {
        const R = (mpCel() * (+t.tam || 1)) / 2;
        A.a = { x: t.x + (dx / r) * R, y: t.y + (dy / r) * R };
        A.b = { x: A.a.x + (dx / r) * L, y: A.a.y + (dy / r) * L };
      }
    } else {
      if (!A.fix) {
        A.a = { x: w.x, y: w.y };
        A.b = { x: w.x + L, y: w.y };
        A.fix = true;
      } else {
        const dx = w.x - A.a.x,
          dy = w.y - A.a.y,
          r = Math.hypot(dx, dy);
        if (r > mpCel() * 0.4) {
          const l = A.muro ? Math.min(L, Math.max(mpCel(), r)) : L;
          A.b = { x: A.a.x + (dx / r) * l, y: A.a.y + (dy / r) * l };
        }
      }
    }
  } else if (A.f === 'cubo') {
    A.a = { x: w.x - L / 2, y: w.y - L / 2 };
    A.b = { x: A.a.x + L, y: A.a.y + L };
  } else {
    A.a = { x: w.x, y: w.y };
    A.b = { x: w.x + L, y: w.y };
  }
  mpObjsRender();
  aoeBoxRender();
}
/* de onde a área sai: paredes protegem quem está atrás. Muralhas, cubos soltos, áreas que ficam no mapa e magias que contornam cantos não usam */
const RX_CANTO = /^(bola de fogo|chuva de meteoro)/i;
const aoeOrg = A =>
  A && A.a && cbOn('alc') && !A.muro && !A.livre && !A.z && !A.zmov && !A.canto && ['circ', 'cone', 'linha'].includes(A.f)
    ? { id: '_org', x: A.a.x, y: A.a.y, tam: 0.1 }
    : null;
const aoeTapa = t => {
  const o = aoeOrg(MP.aoe);
  return !!o && cobertura(o, t, 1) === 9;
};
const svCobre = (t, sv) => {
  const o = sv && sv.dados.org;
  return sv && sv.dados.at === 'des' && o && cbOn('alc') ? cobertura({ id: '_org', x: +o.x, y: +o.y, tam: 0.1 }, t, 1) % 9 : 0;
};
function aoeAlvos(todos) {
  const A = MP.aoe;
  if (!A || !A.a) return [];
  const AN_ = A.tok && MP.toks.get(A.tok) ? andDe(MP.toks.get(A.tok)) : MP.and || '',
    G = areaGeo({ a: A.a, b: A.b, f: A.f, w: A.W }),
    c = mpCel();
  const pA = A.tok && MP.toks.get(A.tok) ? planoDe(MP.toks.get(A.tok)) : SES.souMestre ? null : meuPlano();
  return [...MP.toks.values()]
    .filter(
      t => andDe(t) === AN_ && (SES.souMestre || !t.oculto) && !(pA && planoDe(t) !== pA) && !((A.em || A.f === 'cone' || A.f === 'linha') && t.id === A.tok)
    )
    .filter(t => {
      const r = c * (+t.tam || 1) * 0.42;
      if (geoTem(G, t.x, t.y)) return true;
      for (let k = 0; k < 8; k++) {
        const an = (k * Math.PI) / 4;
        if (geoTem(G, t.x + Math.cos(an) * r, t.y + Math.sin(an) * r)) return true;
      }
      return false;
    })
    .filter(t => A.zmov || !altFora(A, t))
    .filter(t => todos || !aoeTapa(t));
}
function aoeBoxHTML() {
  const A = MP.aoe;
  if (!A) return '';
  const L = aoeAlvos(),
    TP = aoeOrg(A) ? aoeAlvos(true).filter(t => !L.includes(t)) : [];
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
 <p class="mute" style="margin:6px 0;font-size:13px">${dica}${A.sv ? ` Salvaguarda de ${AN[A.sv]} CD ${A.cd}${A.dano ? ' · ' + esc(A.dano.expr) + (A.dano.tipo ? ' ' + esc(A.dano.tipo) : '') : ''}.` : ''}</p>
` +
      ` <p style="margin:0 0 8px;font-size:14px">${L.length ? `<b>Atingidos (${L.length}):</b> ` + L.map(t => esc(nomeVisto(t))).join(', ') : '<span class="mute">Ninguém dentro da área ainda.</span>'}${TP.length ? `<br><small class="mute">🧱 Protegidos por parede: ${TP.map(t => esc(nomeVisto(t))).join(', ')}</small>` : ''}</p>
` +
      ` <div class="row" style="gap:6px;flex-wrap:wrap">${[...MP.toks.values()].some(altDe) && !A.em && A.f !== 'cone' && A.f !== 'linha' ? `<label class="row" style="gap:6px;font-size:13px;margin:0">Altura do centro <input type="number" min="0" max="300" step="1.5" value="${+A.alt || 0}"` + ` data-aoealt style="width:76px;min-height:36px"> m</label>` : ''}${A.anel ? `<button class="btn sm ghost" data-a="aoeanel">${A.f === 'circ' ? '↔ Usar como muralha' : '◯ Usar como anel (' + A.anel * 2 + ' m)'}</button>` : ''}<button` +
      ` class="btn sm pri" data-a="aoeok"${L.length || A.z || A.zmov ? '' : ' disabled'}>${A.zmov ? '✔ Mover para cá' : A.z && (!L.length || !A.sv || A.z.semSv) ? '✔ Criar a área' : A.sv ? '✔ Confirmar e pedir salvaguardas' : '✔ Confirmar e marcar alvos'}</button>`) +
    `<button class="btn sm ghost" data-a="aoesem" title="Fechar a área e usar os alvos marcados com 🎯">Sem área</button>` +
    `<button class="btn sm ghost" data-a="aoecancela">Cancelar</button></div></div>`
  );
}
function aoeVolta(A, cancel) {
  if (!A || !A.volta) return;
  if (A.volta.ini) {
    MP.iniAb = true;
    iniRender();
  }
  if (cancel && A.volta.fr && !FR.ab) frAbre();
}
function aoeBoxRender() {
  const b = $('#mpAoeBox');
  if (b) b.innerHTML = aoeBoxHTML();
}
/* ---- seleção múltipla ---- */
MP.msel = new Set();
const mselObjs = () =>
  [...MO.m.values()].filter(
    o =>
      o.dados &&
      noAnd(o) &&
      ((o.tipo === 'area' && o.dados.a) || (o.tipo === 'des' && o.dados.pts && o.dados.pts.length) || (o.tipo === 'nota' && o.dados.x != null))
  );
function objBox(o) {
  const d = o.dados;
  if (o.tipo === 'nota') return { x0: d.x - 12, y0: d.y - 12, x1: d.x + 12, y1: d.y + 12 };
  const P =
    o.tipo === 'area'
      ? [
          [d.a.x, d.a.y],
          [d.b.x, d.b.y]
        ]
      : d.pts;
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
    const r = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y);
    return { x0: d.a.x - r, y0: d.a.y - r, x1: d.a.x + r, y1: d.a.y + r };
  }
  return { x0, y0, x1, y1 };
}
function mselObjEm(w) {
  const L = mselObjs().filter(o => {
    const b = objBox(o),
      m = 8 / (MP.vw.z || 1);
    return w.x >= b.x0 - m && w.x <= b.x1 + m && w.y >= b.y0 - m && w.y <= b.y1 + m;
  });
  return L.length ? 'ob:' + L[L.length - 1].id : null;
}
function mselTog(k) {
  if (MP.msel.has(k)) MP.msel.delete(k);
  else MP.msel.add(k);
  mselRender();
}
function mselFecha(sb) {
  const x0 = Math.min(sb.a.x, sb.b.x),
    x1 = Math.max(sb.a.x, sb.b.x),
    y0 = Math.min(sb.a.y, sb.b.y),
    y1 = Math.max(sb.a.y, sb.b.y);
  if (x1 - x0 < 4 && y1 - y0 < 4) {
    if (!sb.add) MP.msel = new Set();
    return;
  }
  const S = sb.add ? new Set(MP.msel) : new Set();
  document.querySelectorAll('#mapaToks .tok').forEach(el => {
    const t = MP.toks.get(el.dataset.tok);
    if (t && t.x >= x0 && t.x <= x1 && t.y >= y0 && t.y <= y1) S.add('tk:' + t.id);
  });
  mselObjs().forEach(o => {
    const b = objBox(o),
      cx = (b.x0 + b.x1) / 2,
      cy = (b.y0 + b.y1) / 2;
    if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) S.add('ob:' + o.id);
  });
  MP.msel = S;
}
function mselItens() {
  const T = [],
    O = [];
  MP.msel.forEach(k => {
    const id = k.slice(3);
    if (k[0] === 't') {
      const t = MP.toks.get(id);
      if (t) T.push(t);
    } else {
      const o = MO.m.get(id);
      if (o) O.push(o);
    }
  });
  return { T, O };
}
function mselSnap() {
  const { T, O } = mselItens();
  return {
    T: T.filter(t => mpPode(t) && !(t.dados && t.dados.trava) && cbMove(t)).map(t => ({ id: t.id, x: t.x, y: t.y })),
    O: O.filter(moPode).map(o => ({ id: o.id, d: clone(o.dados) }))
  };
}
function mselMove(d, dx, dy) {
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
function mselArrasta(dx, dy) {
  const g = MP.gd;
  if (!g) return;
  g.it.T.forEach(s => {
    const t = MP.toks.get(s.id);
    if (t) {
      t.x = s.x + dx;
      t.y = s.y + dy;
      mpTokPos(t);
    }
  });
  g.it.O.forEach(s => {
    const o = MO.m.get(s.id);
    if (o) o.dados = mselMove(s.d, dx, dy);
  });
  g.dx = dx;
  g.dy = dy;
  mpObjsRender();
  if (typeof notasRender === 'function') notasRender();
  mselRender();
}
async function mselSoltar(g, cancel) {
  if (cancel) {
    mselArrasta(0, 0);
    return;
  }
  for (const s of g.it.T) {
    const t = MP.toks.get(s.id);
    if (!t) continue;
    t.x = Math.max(0, Math.min(mpW(), t.x));
    t.y = Math.max(0, Math.min(mpH(), t.y));
    mpSnap(t);
    if (!movConta(t, s.x, s.y)) continue;
    zonaAndou(t, s.x, s.y);
    mpTokPos(t);
    mpSend('mv', { id: t.id, x: t.x, y: t.y });
    tokCols(t.id, { x: t.x, y: t.y, atualizado: new Date().toISOString() }).then(r => {
      if (r && r.error) sesAvisoTxt('Não foi possível mover: ' + r.error.message);
    });
  }
  for (const s of g.it.O) {
    const o = MO.m.get(s.id);
    if (o) moSalva({ ...o, dados: mselMove(s.d, g.dx || 0, g.dy || 0) });
  }
  mselRender();
}
function mselRender() {
  const s = $('#mapaMsel');
  if (s) {
    const w = mpW(),
      h = mpH(),
      z = MP.vw.z || 1;
    s.setAttribute('width', w);
    s.setAttribute('height', h);
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    let x = '';
    mselItens().O.forEach(o => {
      const b = objBox(o);
      x +=
        `<rect x="${b.x0 - 6}" y="${b.y0 - 6}" width="${b.x1 - b.x0 + 12}" height="${b.y1 - b.y0 + 12}" fill="none" stroke="#22d3ee" stroke-width="${2 / z}"` +
        ` stroke-dasharray="${6 / z} ${4 / z}"/>`;
    });
    if (MP.sb) {
      const a = MP.sb.a,
        b = MP.sb.b;
      x +=
        `<rect x="${Math.min(a.x, b.x)}" y="${Math.min(a.y, b.y)}" width="${Math.abs(b.x - a.x)}" height="${Math.abs(b.y - a.y)}" fill="rgb(34` +
        ` 211 238/.12)" stroke="#22d3ee" stroke-width="${1.5 / z}" stroke-dasharray="${5 / z} ${4 / z}"/>`;
    }
    s.innerHTML = x;
  }
  document.querySelectorAll('#mapaToks .tok').forEach(el => el.classList.toggle('msel', MP.msel.has('tk:' + el.dataset.tok)));
  const bx = $('#mpMselBox');
  if (bx) bx.innerHTML = mselBoxHTML();
}
function mselBoxHTML() {
  if (!MP.msel || !MP.msel.size || !SES) return '';
  const { T, O } = mselItens(),
    M = SES.souMestre,
    podeT = T.filter(mpPode),
    podeO = O.filter(moPode);
  if (!T.length && !O.length) return '';
  return (
    `<div class="card mselcard"><div class="row" style="gap:8px;align-items:center"><b style="flex:1">⬚ ${T.length + O.length} selecionado(s)</b>` +
    `<span class="mute" style="font-size:12px">${T.length ? T.length + ' token(s)' : ''}${T.length && O.length ? ' · ' : ''}${O.length ? O.length + ' elemento(s)' : ''}</span>` +
    (`<button class="x" data-a="mselimpa" aria-label="Limpar seleção">×</button></div>
 <p class="mute" style="font-size:12px;margin:4px 0` +
      ` 8px">${MP.selTool ? 'Arraste um dos selecionados para mover todos juntos. ' : ''}Shift+clique soma ou tira da seleção.</p>
 <div class="row"` +
      ` style="gap:6px;flex-wrap:wrap">${T.length ? `<button class="btn sm" data-a="mselalvo">🎯 Marcar como alvos</button>${sesCpr(SES) ? '' : '<button class="btn sm" data-a="mselsv">🛡 Pedir salvaguarda</button>'}` : ''}${M && T.length ? `<button class="btn sm" data-a="mselini">⚔ Rolar iniciativa</button><button class="btn sm ghost" data-a="mselocul">👁 Ocultar/mostrar</button>` + `<button class="btn sm ghost" data-a="mselbarra" title="Mostra aos jogadores só a barra de vida, sem números">❤ Barra de vida</button>` : ''}
` +
      ` ${podeT.length ? `<label class="mute" style="font-size:13px;margin:0">🌀 <select data-mselplano style="width:auto;min-height:34px">` + `<option value="">Mudar plano…</option>${PLANOS.map(([k, n, ic]) => `<option value="${k}">${ic} ${n}</option>`).join('')}</select>` + `</label>` : ''}
` +
      ` ${podeT.length + podeO.length ? `<button class="btn sm ghost" data-a="mselrm" style="color:var(--acc)">🗑 Remover (${podeT.length + podeO.length})</button>` : ''}</div>`) +
    `</div>`
  );
}
function mpAreaCria(d) {
  const o = {
    id: 'ar' + uid(),
    tipo: 'area',
    dono: SBuser.id,
    dados: {
      f: MP.areaF || 'circ',
      a: { x: Math.round(d.a.x), y: Math.round(d.a.y) },
      b: { x: Math.round(d.b.x), y: Math.round(d.b.y) },
      cor: MP.areaCor || AREA_COR[0]
    }
  };
  obGrava('área', () => moSalva(o));
}
function mpAreaCard(o) {
  const G = areaGeo(o.dados),
    alv = [...MP.toks.values()].filter(t => (SES.souMestre || !t.oculto) && geoTem(G, t.x, t.y)).map(t => mpInfo(t).nome);
  return (
    `<div class="card" style="margin:10px 0 0"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">` +
    `<b style="flex:1;min-width:140px">Área: ${esc(G.lab)} <span class="mute" style="font-weight:500">· de ${esc(nickMembro(o.dono))}</span>` +
    (`</b><button class="btn sm" data-a="areaalvos" data-v="${esc(o.id)}">🎯 Marcar como alvos</button>${moPode(o) ? `${(o.dados.z && o.dados.z.mov) || (o.dados.z && SES.souMestre && !o.dados.z.em && ['circ', 'cubo'].includes(o.dados.f)) ? `<button class="btn sm" data-a="zonamove" data-v="${esc(o.id)}">✋ Mover</button>` : ''}${cbOn('zon') ? `<button class="btn sm" data-a="zonaed" data-v="${esc(o.id)}">🌀 ${o.dados.z ? 'Editar efeito' : 'Dar efeito'}</button>` : ''}<button` + ` class="btn sm ghost" data-a="arearm" data-v="${esc(o.id)}" style="color:var(--acc)">Remover</button>` : ''}<button` +
      ` class="x" data-a="mpdesel" aria-label="Fechar">×</button>`) +
    (`</div>${o.dados.z ? `<p style="margin:8px 0 0;font-size:13px">🌀 <b>${esc(o.dados.z.n || '')}</b> ${esc(zonaTxt(o.dados.z))}</p>` : ''}<p` +
      ` style="margin:8px 0 0;font-size:14px">${alv.length ? '<b>Dentro da área:</b> ' + alv.map(esc).join(', ') : '<span class="mute">Nenhum token dentro.</span>'}</p>`) +
    `</div>`
  );
}
function mpAreaBoxHTML() {
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">` +
    (`<div class="seg" style="width:auto">${AREA_F.map(([k, n]) => `<button data-a="areaf" data-v="${k}" class="${(MP.areaF || 'circ') === k ? 'on' : ''}">${n}</button>`).join('')}</div>
` +
      ` <div class="row" style="gap:6px">${AREA_COR.map(c => `<button class="mtcor${(MP.areaCor || AREA_COR[0]) === c ? ' on' : ''}" data-a="areacor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div>`) +
    (`<span style="flex:1"></span><button class="btn sm ghost" data-a="obvolta"${obLe().length ? '' : ' disabled'} title="Desfazer o último` +
      ` desenho, área ou parede">↶ Desfazer</button>`) +
    (`<button class="btn sm ghost" data-a="arealimpa">Limpar minhas</button>${SES.souMestre ? '<button class="btn sm ghost" data-a="arealimpa" data-v="todas">Limpar todas</button>' : ''}<button` +
      ` class="btn sm pri" data-a="mparea">Pronto</button>`) +
    (`</div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Arraste no mapa a partir do ponto de origem: o tamanho segue os quadrados` +
      ` (${String(+mpG().m || 1.5).replace('.', ',')} m cada). Tokens dentro da área ficam marcados. Toque numa área depois para ver quem ela` +
      ` atinge ou removê-la.${MO.off ? ' <b>Rode o supabase_mesa2.sql no Supabase para salvar as áreas.</b>' : ''}</p>`) +
    `</div>`
  );
}

/* ---- desenho ---- */
const DES_COR = ['#111111', '#ffffff', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'],
  DES_W = [3, 7, 14];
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
  const cor = MP.desCor || DES_COR[2],
    w = DES_W[MP.desW || 1];
  if (dd.k === 'livre') return { k: 'livre', pts: dd.pts, cor, w };
  const a = dd.pts[0],
    b = [Math.round(dd.b.x), Math.round(dd.b.y)];
  return { k: dd.k, pts: [a, b], cor, w };
}
function desSVG(d, oc) {
  const cor = /^#[0-9a-f]{6}$/i.test(d.cor || '') ? d.cor : '#ef4444',
    w = +d.w || 6,
    P = d.pts || [];
  if (!P.length) return '';
  const st = `fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${oc ? ' stroke-dasharray="' + w * 2 + ' ' + w * 1.5 + '" opacity=".7"' : ''}`;
  if (d.k === 'livre')
    return P.length === 1
      ? `<circle cx="${P[0][0]}" cy="${P[0][1]}" r="${w / 2}" fill="${cor}"/>`
      : `<polyline points="${P.map(p => p.join(',')).join(' ')}" ${st}/>`;
  const [a, b] = P;
  if (!b) return '';
  if (d.k === 'ret')
    return `<rect x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}" ${st}/>`;
  if (d.k === 'circ') return `<circle cx="${a[0]}" cy="${a[1]}" r="${Math.hypot(b[0] - a[0], b[1] - a[1])}" ${st}/>`;
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]),
    hl = Math.max(12, w * 3);
  return (
    `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${st}/><polyline points="${b[0] - hl * Math.cos(an - 0.45)},${b[1] - hl * Math.sin(an - 0.45)} ${b[0]},${b[1]} ${b[0] - hl * Math.cos(an + 0.45)},${b[1] - hl * Math.sin(an + 0.45)}"` +
    ` ${st}/>`
  );
}
function desCria(dd) {
  const d = desDe(dd);
  if (d.k === 'livre' && d.pts.length < 2 && !MP.desPonto) d.pts.push([d.pts[0][0] + 1, d.pts[0][1]]);
  if (d.k !== 'livre' && Math.hypot(d.pts[1][0] - d.pts[0][0], d.pts[1][1] - d.pts[0][1]) < 4) return;
  if (d.k === 'livre' && d.pts.length > 400) {
    const k = Math.ceil(d.pts.length / 400);
    d.pts = d.pts.filter((p, i) => i % k === 0 || i === d.pts.length - 1);
  }
  obGrava('desenho', () => moSalva({ id: 'ds' + uid(), tipo: 'des', dono: SBuser.id, oculto: !!MP.desOc, dados: d }));
}
function dSeg(px, py, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = dx * dx + dy * dy;
  let t = l ? ((px - a[0]) * dx + (py - a[1]) * dy) / l : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}
function desDist(d, x, y) {
  const P = d.pts || [];
  if (d.k === 'livre') {
    let m = 1e9;
    for (let i = 0; i < P.length; i++) m = Math.min(m, i ? dSeg(x, y, P[i - 1], P[i]) : Math.hypot(x - P[0][0], y - P[0][1]));
    return m;
  }
  const [a, b] = P;
  if (!b) return 1e9;
  if (d.k === 'circ') return Math.abs(Math.hypot(x - a[0], y - a[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]));
  if (d.k === 'ret') {
    const x0 = Math.min(a[0], b[0]),
      x1 = Math.max(a[0], b[0]),
      y0 = Math.min(a[1], b[1]),
      y1 = Math.max(a[1], b[1]);
    return Math.min(dSeg(x, y, [x0, y0], [x1, y0]), dSeg(x, y, [x1, y0], [x1, y1]), dSeg(x, y, [x1, y1], [x0, y1]), dSeg(x, y, [x0, y1], [x0, y0]));
  }
  return dSeg(x, y, a, b);
}
function desApagaEm(w) {
  const z = MP.vw.z || 1,
    L = [...MO.m.values()].filter(o => o.tipo === 'des' && noAnd(o) && moPode(o) && desDist(o.dados, w.x, w.y) <= (+o.dados.w || 6) / 2 + 10 / z);
  if (L.length) obGrava('borracha', () => moApaga(L.map(o => o.id)), true);
}
function mpDesBoxHTML() {
  const f = MP.desF || 'livre';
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
      ` <div class="row" style="gap:6px">${DES_COR.map(c => `<button class="mtcor${(MP.desCor || DES_COR[2]) === c ? ' on' : ''}" data-a="descor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div>
` +
      ` <div class="seg" style="width:auto" aria-label="Espessura">${['Fina', 'Média', 'Grossa'].map((n, i) => `<button data-a="desw" data-v="${i}" class="${(MP.desW ?? 1) === i ? 'on' : ''}">${n}</button>`).join('')}</div>
` +
      ` <label class="row" style="gap:6px;cursor:pointer;margin:0;font-size:14px">`) +
    (`<input type="checkbox" data-a="desoc"${MP.desOc ? ' checked' : ''} style="width:18px;min-height:18px"> ${SES.souMestre ? 'Só eu vejo' : 'Só eu e o mestre'}</label>
` +
      ` <span style="flex:1">`) +
    `</span><button class="btn sm ghost" data-a="obvolta"${obLe().length ? '' : ' disabled'} title="Desfazer o último desenho, área ou parede">↶ Desfazer</button>` +
    (`<button class="btn sm ghost" data-a="deslimpa">Apagar meus</button>${SES.souMestre ? '<button class="btn sm ghost" data-a="deslimpa" data-v="todos">Apagar todos</button>' : ''}<button` +
      ` class="btn sm pri" data-a="mpdes">Pronto</button>`) +
    (`</div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Com o desenho aberto, arrastar no mapa desenha (dois dedos ainda dão zoom).` +
      ` A borracha apaga o que você desenhou${SES.souMestre ? ' (o mestre apaga qualquer um)' : ''}.${MO.off ? ' <b>Rode o supabase_mesa2.sql no Supabase para salvar.</b>' : ''}</p>`) +
    `</div>`
  );
}

/* ---- armadilhas e gatilhos: ocultos no banco; o app do mestre percebe quem pisou ---- */
const gats = () => [...MO.m.values()].filter(o => o.tipo === 'gat' && o.dados),
  GATP = new Map();
const gatTem = (d, x, y) => {
  const r = (mpCel() * (+d.q || 1)) / 2;
  return Math.abs(x - d.x) < r && Math.abs(y - d.y) < r;
};
function gatVe(t0, x, y) {
  if (!SES || !SES.souMestre || !t0 || !isFinite(x) || !isFinite(y)) return;
  const t = { x, y },
    a = GATP.get(t0.id),
    L = gats().filter(o => !o.dados.off);
  GATP.set(t0.id, [x, y]);
  if (!a || !L.length || Math.hypot(a[0] - t.x, a[1] - t.y) < 2) return;
  const n = Math.max(1, Math.ceil(Math.hypot(t.x - a[0], t.y - a[1]) / (mpCel() / 4))),
    pulo = tps().some(p => [p.dados.a, p.dados.b].some(q => Math.hypot(q.x - t.x, q.y - t.y) < mpCel() * 0.5));
  let pri = null;
  for (const o of L) {
    const d = o.dados;
    if ((d.quem !== 'todos' && !t0.membro) || (altDe(t0) > 0 && !d.voo) || !gatPlano(o, t0) || gatTem(d, a[0], a[1])) continue;
    for (let k = pulo ? n : 1; k <= n; k++)
      if (gatTem(d, a[0] + ((t.x - a[0]) * k) / n, a[1] + ((t.y - a[1]) * k) / n)) {
        if (!pri || k < pri.k) pri = { k, o };
        break;
      }
  }
  if (!pri) return;
  const d = pri.o.dados;
  if (d.para && !gatTem(d, x, y)) {
    t0.x = d.x;
    t0.y = d.y;
    mpSnap(t0);
    GATP.set(t0.id, [t0.x, t0.y]);
    movGrava(t0);
  }
  if (d.perg) {
    CB.gat = { o: pri.o.id, t: t0.id };
    if (!$('#modalroot').innerHTML) {
      modal(
        `<h3>${esc(mpInfo(t0).nome)} pisou em ${esc(d.n)}</h3>${d.tx ? `<p>${esc(d.tx)}</p>` : ''}<div style="display:grid;gap:8px">` +
          `<button class="btn pri" data-a="gatvai">Disparar</button><button class="btn" data-a="fechamodal">Ignorar desta vez</button>` +
          `</div>`
      );
      return;
    }
  }
  gatDispara(pri.o, t0);
}
const gatPlano = (o, t) => plB(t) === 'material' && andDe(t) === andO(o);
async function gatDispara(o, t) {
  const d = o.dados;
  mpPing({ x: d.x, y: d.y });
  const nm = mpInfo(t).nome,
    O = { label: d.n || 'Armadilha', total: '❗', det: esc(nm) + (d.tx ? ': ' + esc(d.tx) : ' ativou algo.') };
  show(O);
  sesPublica(O);
  if (d.uma) await moSalva({ ...o, dados: { ...d, off: 1 } });
  const cond = d.cond ? [d.cond] : null;
  if (d.sv)
    await svPedir({
      at: d.sv,
      cd: +d.cd || 10,
      nome: d.n || 'Armadilha',
      alvos: [t.id],
      dano: d.dano ? { expr: d.dano, tipo: d.tp || '', metade: 1 } : null,
      cond,
      ef: cond ? { livre: 1 } : null
    });
  else {
    if (d.dano) {
      try {
        const r = rollExpr(d.dano);
        danoAplica(t.id, r.total, d.tp || '', d.n || 'Armadilha');
      } catch (e) {}
    }
    if (cond) condPede([t.id], cond, d.n || 'Armadilha', { livre: 1 });
  }
  tpRender();
}
function gatModal(o) {
  const d = o.dados,
    novo = !MO.m.has(o.id);
  CB.gatE = o;
  const op = (v, n, s) => `<option value="${v}"${s ? ' selected' : ''}>${n}</option>`;
  return (
    `<h3>${novo ? 'Nova armadilha ou gatilho' : 'Armadilha ou gatilho'}</h3><label for="ga-n">Nome</label>` +
    (`<input id="ga-n" maxlength="60" value="${esc(d.n || '')}" placeholder="Ex.: Fosso com estacas"><label for="ga-t" style="margin-top:8px">O` +
      ` que a mesa lê quando dispara</label>`) +
    (`<textarea id="ga-t" maxlength="400" rows="2" placeholder="O chão cede sob os seus pés.">${esc(d.tx || '')}</textarea>
 <div class="mini"` +
      ` style="margin-top:8px">`) +
    `<div><label for="ga-q">Tamanho</label><select id="ga-q">${[1, 2, 3, 4].map(n => op(n, n + ' × ' + n, +d.q === n)).join('')}</select>` +
    `</div><div><label for="ga-w">Quem dispara</label><select id="ga-w">${op('', 'Só personagens', d.quem !== 'todos') + op('todos', 'Qualquer token', d.quem === 'todos')}</select>` +
    `</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="ga-s">Salvaguarda</label><select id="ga-s">${op('', 'Nenhuma', !d.sv) + A.map(a => op(a, AN[a], d.sv === a)).join('')}</select>` +
    `</div><div><label for="ga-c">CD</label><input id="ga-c" type="number" min="1" max="40" inputmode="numeric" value="${esc(d.cd || 13)}">` +
    (`</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="ga-d">Dano</label><input id="ga-d" value="${esc(d.dano || '')}"` +
      ` placeholder="Ex.: 2d6">`) +
    `</div><div><label for="ga-p">Tipo</label><select id="ga-p">${op('', '—', !d.tp) + DTIPOS.map(x => op(x, x, d.tp === x)).join('')}</select>` +
    `</div><div><label for="ga-k">Condição</label><select id="ga-k">${
      op('', 'Nenhuma', !d.cond) +
      condsDoSistema()
        .filter(c => !['morto', 'concentrando'].includes(c[0]))
        .map(c => op(c[0], c[2].split(' (')[0], d.cond === c[0]))
        .join('')
    }</select>` +
    (`</div></div>
 ${[
   ['para', 'Segura o token no lugar da armadilha', d.para],
   ['uma', 'Dispara uma vez só', d.uma],
   ['perg', 'Perguntar a você antes de disparar', d.perg],
   ['voo', 'Também pega quem está voando', d.voo]
 ]
   .map(
     ([k, n, v]) =>
       `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0"><input type="checkbox" id="ga-${k}"${v ? ' checked' : ''} style="width:20px;min-height:20px">` +
       ` ${n}</label>`
   )
   .join('')}<p` +
      ` class="mute" id="ga-st" style="font-size:13px;margin:8px 0 0">Só você vê no mapa.</p>`) +
    (`<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">${novo ? '<span></span>' : `<button class="btn ghost" data-a="gatapaga" style="color:var(--acc)">Apagar</button>`}<span` +
      ` class="row" style="gap:8px">${!novo && d.off ? '<button class="btn" data-a="gatarma">Armar de novo</button>' : ''}<button class="btn"` +
      ` data-a="fechamodal">Cancelar</button>`) +
    `<button class="btn pri" data-a="gatsalva">Salvar</button></span></div>`
  );
}
const gatBoxHTML = () =>
  `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">` +
  `<span style="flex:1"><b>Toque num quadrado</b> para pôr uma armadilha, ou numa que já existe para editar.</span>` +
  `<button class="btn sm pri" data-a="mpgat">Pronto</button></div></div>`;
function gatDown(w) {
  const p = tpCel(w),
    o = gats().find(x => noAnd(x) && gatTem(x.dados, w.x, w.y));
  modal(gatModal(o || { id: 'gat' + uid(), tipo: 'gat', oculto: true, dados: { x: p.x, y: p.y, q: 1, para: 1, uma: 1 } }));
}
/* ---- teleportes ---- */
const tps = () => [...MO.m.values()].filter(o => o.tipo === 'tp' && o.dados && o.dados.a && o.dados.b);
function tpCel(w) {
  const g = mpG(),
    c = mpCel(),
    ox = +g.ox || 0,
    oy = +g.oy || 0;
  return { x: Math.round(ox + Math.floor((w.x - ox) / c) * c + c / 2), y: Math.round(oy + Math.floor((w.y - oy) / c) * c + c / 2) };
}
const tpAA = d => d.and || '',
  tpAB = d => d.b.and ?? tpAA(d);
function tpDestino(t) {
  const lim = mpCel() * 0.5 * Math.max(1, +t.tam || 1),
    e = andDe(t);
  for (const p of tps()) {
    const d = p.dados;
    if (d.off) continue;
    if (e === tpAA(d) && Math.hypot(t.x - d.a.x, t.y - d.a.y) < lim) return { ...d.b, and: tpAB(d), n: d.n };
    if (d.ida && e === tpAB(d) && Math.hypot(t.x - d.b.x, t.y - d.b.y) < lim) return { ...d.a, and: tpAA(d), n: d.n };
  }
  return null;
}
function tpRender() {
  const s = $('#mapaTp');
  if (!s) return;
  const w = mpW(),
    h = mpH(),
    z = MP.vw.z || 1,
    c = mpCel(),
    M = SES && SES.souMestre,
    ed = M && MP.tpAb;
  s.setAttribute('width', w);
  s.setAttribute('height', h);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  let o = '';
  const r = c * 0.44;
  const circ = (p, cor, ic, dim) =>
    `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${cor}" fill-opacity="${dim ? 0.12 : 0.28}" stroke="${cor}" stroke-width="${Math.max(2, 3 / z)}"${dim ? ` stroke-dasharray="${6 / z} ${4 / z}"` : ''} opacity="${dim ? 0.7 : 1}"/>` +
    `<text x="${p.x}" y="${p.y + r * 0.32}" font-size="${r * 0.95}" text-anchor="middle" opacity="${dim ? 0.7 : 1}">${ic}</text>`;
  const lab = (p, t) =>
    `<text x="${p.x}" y="${p.y - r - 4 / z}" font-size="${13 / z}" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="${3 / z}"` +
    ` paint-order="stroke" font-weight="800">${t}</text>`;
  if (M)
    gats()
      .filter(noAnd)
      .forEach(g => {
        const d = g.dados,
          q = c * (+d.q || 1);
        o +=
          `<g opacity="${d.off ? 0.35 : MP.gatAb ? 1 : 0.55}"><rect x="${d.x - q / 2 + 2}" y="${d.y - q / 2 + 2}" width="${q - 4}" height="${q - 4}"` +
          ` rx="${c * 0.1}" fill="#dc2626" fill-opacity=".18" stroke="#dc2626" stroke-width="${2 / z}" stroke-dasharray="${6 / z} ${4 / z}"/>${MP.gatAb ? `<text x="${d.x}" y="${d.y + 4 / z}" font-size="${12 / z}" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="${3 / z}" paint-order="stroke"` + ` font-weight="800">${esc(String(d.n || '').slice(0, 24))}</text>` : ''}</g>`;
      });
  tps().forEach((p, i) => {
    const d = p.dados;
    if (!M && !d.vis) return;
    const dim = (M && !d.vis) || d.off;
    const va = tpAA(d) === (MP.and || ''),
      vb = tpAB(d) === (MP.and || ''),
      outro = tpAA(d) !== tpAB(d);
    if (!va && !vb) return;
    if (M && !outro)
      o +=
        `<line x1="${d.a.x}" y1="${d.a.y}" x2="${d.b.x}" y2="${d.b.y}" stroke="#a855f7" stroke-width="${2 / z}" stroke-dasharray="${8 / z} ${6 / z}"` +
        ` opacity="${ed ? 0.85 : 0.3}"/>`;
    if (va) o += circ(d.a, '#a855f7', outro ? '⬆' : '🌀', dim);
    if (vb) o += circ(d.b, '#14b8a6', outro && d.ida ? '⬇' : d.ida ? '🌀' : '◎', dim);
    if (ed || outro)
      o +=
        (va ? lab(d.a, outro ? 'para ' + esc(andNome(tpAB(d))) : i + 1 + ' entrada') : '') +
        (vb && (ed || d.ida) ? lab(d.b, outro ? 'para ' + esc(andNome(tpAA(d))) : i + 1 + ' saída') : '');
  });
  if (ed && MP.tpA && (MP.tpA.and || '') === (MP.and || '')) o += circ(MP.tpA, '#a855f7', '🌀', false) + lab(MP.tpA, 'entrada');
  s.innerHTML = o;
}
function tpBoxHTML() {
  const L = tps(),
    ck = (p, k, t) =>
      `<label class="row" style="gap:6px;margin:0;cursor:pointer;font-size:14px"><input type="checkbox" data-a="tpset" data-k="${k}" data-v="${esc(p.id)}"${p.dados[k] ? ' checked' : ''} style="width:18px;min-height:18px">` +
      ` ${t}</label>`;
  return (
    `<div class="card" style="margin:0 0 8px"><b>🌀 Teleportes</b><p class="mute" style="font-size:13px;margin:4px 0 8px">${MP.tpA ? 'Agora toque na casa de <b>saída</b>. Tocar de novo na entrada cancela.' + (andares().length ? ' Para uma escada, troque de andar antes de marcar a saída.' : '') : 'Toque na casa de <b>entrada</b> e depois na de <b>saída</b>. O token que terminar ' + 'o movimento na entrada vai parar na saída.'}</p>
` +
    ` ${L.length ? `<div class="grid" style="gap:6px">${L.map((p, i) => `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line);padding-top:6px">` + (`<b style="min-width:70px">${i + 1}. ${esc(p.dados.n || 'Portal')}</b>${ck(p, 'ida', 'Ida e volta')}${ck(p, 'vis', 'Jogadores veem')}${ck(p, 'off', 'Desligado')}<button` + ` class="btn sm ghost" data-a="tpdel" data-v="${esc(p.id)}">Apagar</button>`) + `</div>`).join('')}</div>` : '<p class="mute" style="font-size:13px;margin:0">Nenhum teleporte ainda.</p>'}</div>`
  );
}
function tpBox() {
  const bx = $('#mpAreaBox');
  if (bx && MP.tpAb) bx.innerHTML = tpBoxHTML();
}
function tpDown(w) {
  const p = tpCel(w);
  if (!MP.tpA) {
    MP.tpA = { ...p, and: MP.and || '' };
    tpRender();
    tpBox();
    return;
  }
  if (p.x === MP.tpA.x && p.y === MP.tpA.y && (MP.tpA.and || '') === (MP.and || '')) {
    MP.tpA = null;
    tpRender();
    tpBox();
    return;
  }
  const a = MP.tpA,
    es = (a.and || '') !== (MP.and || '');
  MP.tpA = null;
  obGrava('teleporte', () =>
    moSalva({
      id: 'tp' + uid(),
      tipo: 'tp',
      dados: {
        and: a.and || '',
        a: { x: a.x, y: a.y },
        b: { ...p, and: MP.and || '' },
        ida: es,
        vis: true,
        n: (es ? 'Escada ' : 'Portal ') + (tps().length + 1)
      }
    })
  ).then(() => {
    tpRender();
    tpBox();
  });
  tpBox();
}
