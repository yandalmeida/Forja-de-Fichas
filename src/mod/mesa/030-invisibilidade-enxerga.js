const andarDoObjeto = o => {
  const d = o.dados,
    s = d.z && d.z.em && d.z.src && MAPA.toks.get(d.z.src);
  return s ? andarDe(s) : d.and || '';
};
const andares = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'andar' && o.dados).sort((a, b) => (+a.dados.ord || 0) - (+b.dados.ord || 0));
const nomeDoAndar = id => (id ? (OBJETOS_DA_MESA.m.get(id) || { dados: {} }).dados.n || 'Andar' : 'Térreo');
const noAndarAtual = o => andarDoObjeto(o) === (MAPA.and || '');
/* jogador e TV acompanham o andar do próprio personagem */
function andAuto() {
  if (!SESSAO) return;
  let a = MAPA.and || '';
  if (a && !OBJETOS_DA_MESA.m.has(a) && OBJETOS_DA_MESA.last) a = '';
  if (!SESSAO.souMestre) {
    if (TV && MAPA.tvV && MAPA.tvV.an != null) a = MAPA.tvV.an;
    else {
      const t = (TV ? null : meuTokenNaCena()) || [...MAPA.toks.values()].find(t => (TV ? t.membro : tokenEhMeu(t)));
      a = t ? andarDe(t) : '';
    }
    if (a && !OBJETOS_DA_MESA.m.has(a)) a = '';
  }
  if (a !== (MAPA.and || '')) vaiAoAndar(a);
}
function vaiAoAndar(a) {
  a = a && OBJETOS_DA_MESA.m.has(a) ? a : '';
  if ((MAPA.and || '') === a) return;
  MAPA.and = a;
  MAPA.wd = null;
  MAPA.tpA = MAPA.tpAb ? MAPA.tpA : null;
  MAPA.murLast = null;
  const o = a && OBJETOS_DA_MESA.m.get(a);
  leNevoa(a ? o.dados.fog || '' : MAPA.fogB || '');
  if (a) baixaAndar(a);
  if ($('#mapa')) {
    const v = { ...MAPA.vw };
    desenhaMapa();
    MAPA.vw = v;
    aplicaVista();
    desenhaNotas();
    desenhaMapaMuros();
    desenhaPassagens();
    desenhaBarraDaMesa();
  }
}
async function baixaAndar(id) {
  const o = OBJETOS_DA_MESA.m.get(id);
  if (!o) return null;
  const c = andarNoDesfazer.get(id);
  if (c && c.v === o.dados.iv) return c.i;
  if (c && c.car === o.dados.iv) return null;
  andarNoDesfazer.set(id, { ...(c || {}), car: o.dados.iv });
  let r;
  try {
    r = await SUPABASE.from('sessao_objs').select('grande').eq('id', id).maybeSingle();
  } catch (e) {
    r = null;
  }
  if (!r || r.error || !r.data) {
    andarNoDesfazer.delete(id);
    return null;
  }
  const i = imagemSegura(r.data.grande) || '';
  andarNoDesfazer.set(id, { v: o.dados.iv, i });
  if ((MAPA.and || '') === id && $('#mapa')) desenhaMapa();
  return i;
}
const andImagem = () => {
  if (!MAPA.and) return MAPA.img;
  const o = OBJETOS_DA_MESA.m.get(MAPA.and),
    c = andarNoDesfazer.get(MAPA.and);
  if (o && (!c || c.v !== o.dados.iv)) setTimeout(() => baixaAndar(MAPA.and), 0);
  return (c && c.i) || null;
};
async function gravaAndar(o, img) {
  const ex = OBJETOS_DA_MESA.m.has(o.id),
    L = { id: o.id, sessao: SESSAO.id, tipo: 'andar', dono: usuarioLogado.id, oculto: false, dados: o.dados };
  let r;
  try {
    r = ex
      ? await SUPABASE.from('sessao_objs')
          .update({ dados: o.dados, ...(img !== undefined ? { grande: img } : {}), atualizado: new Date().toISOString() })
          .eq('id', o.id)
      : await SUPABASE.from('sessao_objs').insert({ ...L, grande: img || null });
  } catch (e) {
    r = { error: e };
  }
  if (r && r.error) {
    erroNoObjeto(r.error);
    return false;
  }
  OBJETOS_DA_MESA.m.set(o.id, L);
  marcaMovimento(o.id);
  if (img !== undefined) andarNoDesfazer.set(o.id, { v: o.dados.iv, i: img || '' });
  mandaParaMesa('obj', { o: L });
  desenhaObjetos();
  return true;
}
function janelaDeAndares() {
  const L = andares(),
    n = a => [...MAPA.toks.values()].filter(t => andarDe(t) === a).length,
    li = (id, nm) =>
      `<div class="andl${(MAPA.and || '') === id ? ' on' : ''}"><button class="andn" data-a="andvai" data-v="${esc(id)}">` +
      (`<b>${esc(nm)}</b><small>${n(id)} token${n(id) === 1 ? '' : 's'}</small></button>` +
        (id ? `<button class="x" data-a="andapaga" data-v="${esc(id)}" aria-label="Apagar ${esc(nm)}">×</button>` : '') +
        (id
          ? `<button class="btn sm ghost" data-a="andnome" data-v="${esc(id)}">Renomear</button><label class="btn sm ghost" style="cursor:pointer">Imagem<input` +
            ` type="file" accept="image/*" data-andimg="${esc(id)}" hidden>` +
            `</label>`
          : '') +
        `<button` +
        ` class="btn sm ghost" data-a="andleva" data-v="${esc(id)}">Trazer o grupo</button>`) +
      `</div>`;
  return (
    `<h3>Andares</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Toque num andar para vê-lo. Cada jogador vê o andar do próprio` +
    ` personagem. Para ligar dois andares com uma escada, use Teleportes: marque a entrada, troque de andar e marque a saída.</p>` +
    `<div style="display:grid;gap:6px">${[...L]
      .reverse()
      .map(o => li(o.id, o.dados.n))
      .join('')}${li('', 'Térreo')}</div>` +
    (`<label class="btn pri" style="cursor:pointer;width:100%;margin-top:12px">Novo andar: escolher a imagem<input type="file" accept="image/*"` +
      ` data-andimg="" hidden>`) +
    (`</label><p class="mute" id="and-st" role="status" style="font-size:13px;margin:8px 0 0">Use imagens do mesmo tamanho do térreo, para` +
      ` as paredes e a grade baterem.</p>`) +
    `<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-a="fechamodal">Fechar</button>` +
    `</div>`
  );
}
async function andImagemPreparada(f) {
  let u = await comprimeImagem(f, 2400, 0.82);
  if (u.length > 3300000) u = await comprimeImagem(f, 1800, 0.72);
  if (u.length > 3300000) u = await comprimeImagem(f, 1400, 0.65);
  return u;
}
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset && t.dataset.tkand !== undefined) {
    const k = MAPA.toks.get(t.dataset.tkand);
    if (k) {
      await salvaDadosDoToken(k, { and: t.value || undefined });
      MAPA.sel = null;
      desenhaMapaTokens();
      avisaNaMesa(infoDoToken(k).nome + ' foi para ' + nomeDoAndar(t.value) + '.');
    }
    return;
  }
  if (t.dataset && t.dataset.andvai !== undefined) {
    vaiAoAndar(t.value);
    return;
  }
  if (!t.dataset || t.dataset.andimg === undefined || !t.files || !t.files[0]) return;
  const st = $('#and-st'),
    id = t.dataset.andimg;
  if (st) st.textContent = 'Preparando a imagem…';
  try {
    const u = await andImagemPreparada(t.files[0]),
      o = id && OBJETOS_DA_MESA.m.get(id),
      L = andares(),
      n = L.length + 1;
    if (await gravaAndar(o ? { id, dados: { ...o.dados, iv: Date.now() } } : { id: 'an' + uid(), dados: { n: n + 'º andar', ord: n, iv: Date.now() } }, u)) {
      if (!id) vaiAoAndar(andares().slice(-1)[0].id);
      abreJanela(janelaDeAndares());
      desenhaMapa();
    } else if (st) st.textContent = 'Não foi possível salvar o andar.';
  } catch (err) {
    if (st) st.textContent = 'Não foi possível usar essa imagem. ' + (err.message || '');
  }
});
const AURAS_PRONTAS = [
  ['Aura de Proteção', 3, '#f5c542', 'car'],
  ['Aura de Coragem', 3, '#f59e0b', ''],
  ['Aura de Devoção', 3, '#fde68a', ''],
  ['Guardiões Espirituais', 4.5, '#a78bfa', ''],
  ['Manto do Cruzado', 9, '#ef4444', ''],
  ['Aura de Vitalidade', 9, '#22c55e', ''],
  ['Aura de Vida', 9, '#34d399', ''],
  ['Aura de Pureza', 9, '#60a5fa', ''],
  ['Aura de Ódio', 3, '#7f1d1d', '']
];
/* com a ficha privada, os colegas não leem a aura dela: o app do dono põe só o efeito no token */
function publicaAuras() {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
  try {
    const t = SESSAO && meuTokenNaCena(),
      m = SESSAO && membrosDaMesa.find(x => x.user_id === usuarioLogado.id),
      f = minhaFicha();
    if (!t || !m) return;
    let L = [];
    if (m.privada && f && !(t.dados || {}).auraAutoOff && +f.pv.atual > 0) {
      const c = calcula(f),
        n = nivelNaClasse(f, 'paladino');
      if (n >= 6)
        L.push({ n: 'Aura de ' + (n >= 10 ? 'Proteção e Coragem' : 'Proteção'), r: n >= 18 ? 9 : 3, cor: '#f5c542', sv: Math.max(1, c.m.car), auto: 1 });
      opcoesDeFeitico(f).forEach(x => {
        const tx = String(x.t || '');
        if (AURAS_CONTRA_CONDICAO.enfeiticado.test(x.n)) L.push({ n: x.n, r: raioDaAura(x) });
        if (!AURA_TX.test(tx) || !/resist|imun/i.test(tx)) return;
        defesasNoTexto(tx)
          .filter(z => !z.sit && !z.esc && z.t.length)
          .forEach(z => L.push({ n: x.n, r: raioDaAura(x), res: z.t.join(', '), tp: z.tp }));
      });
    }
    const a = (t.dados || {}).aup || [];
    if (JSON.stringify(a) !== JSON.stringify(L)) salvaDadosDoToken(t, { aup: L.length ? L : undefined });
  } catch (e) {}
}
const auraDados = t => {
  const d = (t && t.dados) || {};
  return [...(d.auras || []), ...(infoDoToken(t).f ? [] : d.aup || [])];
};
function aurasDoToken(t) {
  const d = t.dados || {},
    L = [];
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return L;
  const i = infoDoToken(t),
    f = i.f;
  if (f && !d.auraAutoOff) {
    try {
      const c = calcula(f),
        n = nivelNaClasse(f, 'paladino');
      if (n >= 6) {
        const r = n >= 18 ? 9 : 3,
          cor = n >= 10 ? 'Proteção e Coragem' : 'Proteção';
        L.push({ id: 'auto', n: 'Aura de ' + cor, r, cor: '#f5c542', sv: Math.max(1, c.m.car), auto: true });
      }
    } catch (e) {}
  }
  (d.auras || []).forEach((a, k) => {
    if (a && a.on !== false) L.push({ ...a, id: k });
  });
  if (!f)
    (d.aup || []).forEach((a, k) => {
      if (a && a.sv) L.push({ ...a, id: 'p' + k, auto: true });
    });
  if (i.cond.includes('inconsciente') || i.cond.includes('incapacitado') || i.cond.includes('morto') || (i.pv && i.pv[0] <= 0 && i.ficha))
    return L.filter(a => !a.auto && !/prote|coragem|devo/i.test(a.n));
  return L;
}
function auraSalvaguardaBonus(alvo) {
  if (!SESSAO || !alvo) return { v: 0, n: '' };
  const cel = tamanhoDaCelula(),
    m = +gradeDoMapa().m || 1.5;
  let best = { v: 0, n: '' };
  const aliado = t => !!(t.membro || (t.dono && SESSAO.mestre && t.dono !== SESSAO.mestre));
  if (!aliado(alvo)) return best;
  MAPA.toks.forEach(src => {
    if (!aliado(src) || planoDe(src) !== planoDe(alvo)) return;
    aurasDoToken(src).forEach(a => {
      const v =
        a.sv === 'car'
          ? (() => {
              try {
                const f = infoDoToken(src).f;
                return f ? Math.max(1, calcula(f).m.car) : 0;
              } catch (e) {
                return 0;
              }
            })()
          : +a.sv || 0;
      if (!v) return;
      const dist = (Math.hypot(src.x - alvo.x, src.y - alvo.y) / cel) * m - (((+src.tam || 1) + (+alvo.tam || 1)) / 2) * m;
      if (dist <= +a.r + 0.01 && v > best.v) best = { v, n: a.n };
    });
  });
  return best;
}
/* resistências e imunidades que uma aura dá a quem está perto. A própria ficha de quem tem a aura já conta a dela */
const auraPerto = (a, b, r) =>
  (Math.hypot(a.x - b.x, a.y - b.y) / tamanhoDaCelula()) * (+gradeDoMapa().m || 1.5) - (((+a.tam || 1) + (+b.tam || 1)) / 2) * (+gradeDoMapa().m || 1.5) <=
  +r + 0.01;
function auraFontes(t) {
  if (!SESSAO || !MAPA.toks) return [];
  return [...MAPA.toks.values()].filter(
    s =>
      ladoDe(s) === ladoDe(t) &&
      planoDe(s) === planoDe(t) &&
      !incapacitadoPor(s) &&
      !infoDoToken(s).cond.includes('morto') &&
      !(infoDoToken(s).pv && infoDoToken(s).pv[0] <= 0)
  );
}
const raioDaAura = x => {
  const g = String(x.t).match(/(\d+(?:,\d+)?) m \((\d+(?:,\d+)?) m no (\d+)º\)/);
  if (g) return +g[+x.l >= +g[3] ? 2 : 1].replace(',', '.');
  const m = String(x.t).match(/(\d+(?:,\d+)?) m\b/);
  return m ? +m[1].replace(',', '.') : x.c === 'paladino' && x.l >= 18 ? 9 : 3;
};
function auraImune(t, k) {
  const rx = AURAS_CONTRA_CONDICAO[k];
  if (!rx) return '';
  try {
    for (const s of auraFontes(t)) {
      const i = infoDoToken(s),
        c = auraDados(s).find(a => a && a.on !== false && rx.test(a.n) && auraPerto(s, t, a.r));
      if (c) return c.n + ' de ' + i.nome;
      if (!i.f || (s.dados || {}).auraAutoOff) continue;
      const x = opcoesDeFeitico(i.f).find(z => rx.test(z.n));
      if (x && auraPerto(s, t, raioDaAura(x))) return x.n + ' de ' + i.nome;
    }
  } catch (e) {}
  return '';
}
const CORES_DOS_EFEITOS = {
  fogo: ['#ff5a00', '#ffd23f', '#ff1e00'],
  frio: ['#a5f3fc', '#ffffff', '#38bdf8'],
  eletr: ['#fde047', '#bfdbfe', '#ffffff'],
  acid: ['#84cc16', '#d9f99d', '#3f6212'],
  venen: ['#22c55e', '#a855f7', '#14532d'],
  necrot: ['#7e22ce', '#111827', '#c4b5fd'],
  radian: ['#fde68a', '#fffbeb', '#f59e0b'],
  psiqu: ['#f472b6', '#e9d5ff', '#c026d3'],
  trovej: ['#60a5fa', '#eef2ff', '#1d4ed8'],
  energ: ['#a78bfa', '#ede9fe', '#7c3aed'],
  cura: ['#4ade80', '#fde68a', '#dcfce7'],
  fis: ['#e5e7eb', '#9ca3af', '#ffffff']
};
function coresDoEfeito(t) {
  const k = tiraAcentos(String(t || '').toLowerCase());
  for (const c in CORES_DOS_EFEITOS) if (k.includes(tiraAcentos(c))) return c;
  return 'energ';
}
function mostraEfeitoVisual(e, remoto) {
  if (!e || !$('#mapaFx')) return;
  if (!remoto) mandaParaMesa('fxa', e);
  if (!efeitosVisuaisLigados()) return;
  const c = CORES_DOS_EFEITOS[e.c] || CORES_DOS_EFEITOS.energ,
    n = performance.now();
  const o = { ...e, cs: c, t0: n, ps: [] };
  const cel = tamanhoDaCelula();
  const dur = { burst: 1000, cone: 950, linha: 750, proj: 0, slash: 380, cura: 1300, pulso: 900 }[e.k] || 900;
  if (e.k === 'proj') {
    const d = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
    o.fly = Math.min(700, 220 + (d / cel) * 45);
    o.dur = o.fly + 520;
  } else o.dur = dur;
  const R = Math.random;
  if (e.k === 'burst' || e.k === 'pulso') {
    for (let i = 0; i < (e.k === 'burst' ? 90 : 20); i++) {
      const an = R() * 6.283,
        sp = (0.35 + R() * 0.75) * e.r;
      o.ps.push({ an, sp, s: (0.05 + R() * 0.12) * cel, c: c[i % 3] });
    }
  }
  if (e.k === 'cone') {
    const L = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y),
      ang = Math.atan2(e.b.y - e.a.y, e.b.x - e.a.x);
    o.L = L;
    o.ang = ang;
    for (let i = 0; i < 110; i++)
      o.ps.push({ an: ang + (R() - 0.5) * 2 * 0.4636, sp: (0.45 + R() * 0.6) * L, d: R() * 0.35, s: (0.06 + R() * 0.14) * cel, c: c[i % 3] });
  }
  if (e.k === 'cura') {
    for (let i = 0; i < 34; i++)
      o.ps.push({ x: (R() - 0.5) * e.r * 1.6, y: (R() - 0.2) * e.r, v: (0.6 + R()) * e.r, d: R() * 0.4, s: (0.04 + R() * 0.07) * cel, c: c[i % 3] });
  }
  EFEITOS_VISUAIS.L.push(o);
  if (!EFEITOS_VISUAIS.raf) EFEITOS_VISUAIS.raf = requestAnimationFrame(passoDosEfeitos);
}
function passoDosEfeitos(now) {
  const cv = $('#mapaFx');
  if (!cv) {
    EFEITOS_VISUAIS.L = [];
    EFEITOS_VISUAIS.raf = 0;
    return;
  }
  const r = cv.getBoundingClientRect(),
    dpr = Math.min(2, devicePixelRatio || 1),
    W = Math.round(r.width * dpr),
    H = Math.round(r.height * dpr);
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  const z = MAPA.vw.z || 1;
  g.setTransform(dpr * z, 0, 0, dpr * z, dpr * MAPA.vw.x, dpr * MAPA.vw.y);
  g.globalCompositeOperation = 'source-over';
  const cel = tamanhoDaCelula();
  EFEITOS_VISUAIS.L = EFEITOS_VISUAIS.L.filter(o => {
    const t = Math.max(0, (now - o.t0) / o.dur);
    if (t >= 1) return false;
    desenhaEfeitosVisuais(g, o, t, now, cel);
    return true;
  });
  g.globalCompositeOperation = 'source-over';
  if (EFEITOS_VISUAIS.L.length) EFEITOS_VISUAIS.raf = requestAnimationFrame(passoDosEfeitos);
  else {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    EFEITOS_VISUAIS.raf = 0;
  }
}
function pontoDeLuz(g, x, y, s, c, a) {
  if (!(s > 0.1)) return;
  g.globalAlpha = Math.max(0, Math.min(1, a));
  const gr = g.createRadialGradient(x, y, 0, x, y, s);
  gr.addColorStop(0, c);
  gr.addColorStop(0.45, c + 'cc');
  gr.addColorStop(1, c + '00');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, s, 0, 6.283);
  g.fill();
}
function desenhaEfeitosVisuais(g, o, t, now, cel) {
  const ez = 1 - Math.pow(1 - t, 3),
    c = o.cs;
  if (o.k === 'burst' || o.k === 'pulso') {
    const x = o.x,
      y = o.y;
    if (o.k === 'burst') {
      pontoDeLuz(g, x, y, o.r * Math.min(1, t * 4) * 0.9, c[1], (1 - t) * 0.9);
      pontoDeLuz(g, x, y, o.r * Math.min(1, t * 2.5), c[0], (1 - t) * 0.6);
    }
    g.globalAlpha = Math.max(0, 1 - t);
    g.strokeStyle = c[0];
    g.lineWidth = cel * 0.12 * (1 - t) + 1;
    g.beginPath();
    g.arc(x, y, o.r * ez, 0, 6.283);
    g.stroke();
    if (o.k === 'pulso') {
      g.beginPath();
      g.arc(x, y, o.r * Math.max(0, ez - 0.25), 0, 6.283);
      g.stroke();
    }
    o.ps.forEach(p => pontoDeLuz(g, x + Math.cos(p.an) * p.sp * ez, y + Math.sin(p.an) * p.sp * ez, p.s * (1.4 - t), p.c, 1 - t));
  } else if (o.k === 'cone') {
    o.ps.forEach(p => {
      const tt = Math.max(0, (t - p.d) / (1 - p.d));
      if (tt <= 0) return;
      const e2 = 1 - Math.pow(1 - tt, 2);
      pontoDeLuz(g, o.a.x + Math.cos(p.an) * p.sp * e2, o.a.y + Math.sin(p.an) * p.sp * e2, p.s * (1 + tt * 1.5), p.c, (1 - tt) * 0.95);
    });
    g.globalAlpha = (1 - t) * 0.25;
    g.fillStyle = c[0];
    g.beginPath();
    g.moveTo(o.a.x, o.a.y);
    g.arc(o.a.x, o.a.y, o.L * ez, o.ang - 0.4636, o.ang + 0.4636);
    g.closePath();
    g.fill();
  } else if (o.k === 'linha') {
    const a = o.a,
      b = o.b,
      L = Math.hypot(b.x - a.x, b.y - a.y),
      ux = (b.x - a.x) / L,
      uy = (b.y - a.y) / L,
      p = Math.min(1, t * 2.2),
      ex = a.x + ux * L * p,
      ey = a.y + uy * L * p,
      al = t < 0.55 ? 1 : (1 - t) / 0.45,
      w = o.w || cel * 0.5;
    if (o.c === 'eletr') {
      g.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        g.globalAlpha = al * (k ? 0.6 : 1);
        g.strokeStyle = c[k];
        g.lineWidth = k ? 2 : cel * 0.12;
        g.beginPath();
        g.moveTo(a.x, a.y);
        const N = Math.max(4, Math.round(L / (cel * 0.6)));
        for (let i = 1; i <= N; i++) {
          const q = i / N;
          if (q > p) break;
          const j = (Math.random() - 0.5) * w * 1.2;
          g.lineTo(a.x + ux * L * q - uy * j, a.y + uy * L * q + ux * j);
        }
        g.stroke();
      }
    } else {
      g.lineCap = 'round';
      g.globalAlpha = al * 0.45;
      g.strokeStyle = c[0];
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(ex, ey);
      g.stroke();
      g.globalAlpha = al;
      g.strokeStyle = c[1];
      g.lineWidth = w * 0.35;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(ex, ey);
      g.stroke();
    }
    pontoDeLuz(g, ex, ey, w * 1.2, c[1], al);
  } else if (o.k === 'proj') {
    const el = Math.max(0, now - o.t0),
      fl = Math.min(1, el / o.fly),
      x = o.a.x + (o.b.x - o.a.x) * fl,
      y = o.a.y + (o.b.y - o.a.y) * fl;
    if (fl < 1) {
      const ang = Math.atan2(o.b.y - o.a.y, o.b.x - o.a.x);
      if (o.seta) {
        g.globalAlpha = 1;
        g.strokeStyle = '#e7e5e4';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x - Math.cos(ang) * cel * 0.45, y - Math.sin(ang) * cel * 0.45);
        g.lineTo(x, y);
        g.stroke();
      } else {
        for (let i = 0; i < 8; i++) {
          const q = Math.max(0, fl - i * 0.025);
          pontoDeLuz(g, o.a.x + (o.b.x - o.a.x) * q, o.a.y + (o.b.y - o.a.y) * q, cel * (0.28 - i * 0.025), c[i % 3], 0.9 - i * 0.1);
        }
      }
    } else {
      const tt = (el - o.fly) / (o.dur - o.fly);
      const rr = cel * (o.seta ? 0.35 : 0.8);
      pontoDeLuz(g, o.b.x, o.b.y, rr * Math.min(1, tt * 4), o.seta ? '#ffffff' : c[1], (1 - tt) * 0.9);
      g.globalAlpha = 1 - tt;
      g.strokeStyle = o.seta ? '#fca5a5' : c[0];
      g.lineWidth = 2;
      g.beginPath();
      g.arc(o.b.x, o.b.y, rr * (0.4 + tt), 0, 6.283);
      g.stroke();
    }
  } else if (o.k === 'slash') {
    const r = cel * 0.75,
      st = -2.4 + ez * 2.6;
    g.globalAlpha = 1 - t;
    g.strokeStyle = '#ffffff';
    g.lineCap = 'round';
    g.lineWidth = cel * 0.1 * (1 - t) + 1;
    g.beginPath();
    g.arc(o.x, o.y, r, st - 1.1, st);
    g.stroke();
    g.strokeStyle = '#fca5a5';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(o.x, o.y, r * 0.85, st - 0.9, st);
    g.stroke();
  } else if (o.k === 'cura') {
    o.ps.forEach(p => {
      const tt = Math.max(0, (t - p.d) / (1 - p.d));
      if (tt <= 0) return;
      pontoDeLuz(g, o.x + p.x, o.y + p.y - p.v * tt, p.s * (1.5 - tt), p.c, Math.sin(tt * 3.1416));
    });
    g.globalAlpha = (1 - t) * 0.8;
    g.strokeStyle = c[0];
    g.lineWidth = 2;
    g.beginPath();
    g.arc(o.x, o.y, o.r * (0.6 + ez * 0.6), 0, 6.283);
    g.stroke();
  }
  g.globalAlpha = 1;
}
function fxArea(A, tipo) {
  const c = coresDoEfeito(tipo),
    cel = tamanhoDaCelula();
  if (A.f === 'cone') mostraEfeitoVisual({ k: 'cone', a: A.a, b: A.b, c });
  else if (A.f === 'linha') mostraEfeitoVisual({ k: 'linha', a: A.a, b: A.b, c, w: A.W || 0 });
  else if (A.f === 'cubo') {
    const L = Math.abs(A.b.x - A.a.x);
    mostraEfeitoVisual({ k: 'burst', x: (A.a.x + A.b.x) / 2, y: (A.a.y + A.b.y) / 2, r: L * 0.7, c });
  } else mostraEfeitoVisual({ k: 'burst', x: A.a.x, y: A.a.y, r: Math.max(cel * 0.6, Math.hypot(A.b.x - A.a.x, A.b.y - A.a.y)), c });
}
function desenhaMapaTokens() {
  if (typeof cpNetMesaRepinta === 'function') cpNetMesaRepinta();
  const box = $('#mapaToks');
  if (!box) {
    return;
  }
  andAuto();
  if (iniciativaLigada() && !MAPA.iniAg) {
    MAPA.iniAg = true;
    setTimeout(() => {
      MAPA.iniAg = false;
      desenhaIniciativa();
      desenhaSalvaguardas();
    }, 0);
  }
  const cel = tamanhoDaCelula(),
    vivos = new Set();
  {
    const cf = configDaLuz(),
      dk = cf.on
        ? [
            cf.amb,
            MAPA.and || '',
            OBJETOS_DA_MESA.ver,
            MAPA.dinVerJog ? 1 : 0,
            larguraDoMapa(),
            alturaDoMapa(),
            MAPA.meta && MAPA.meta.iv,
            ...luzMeus().map(t => t.x + ',' + t.y + ',' + ((t.dados || {}).ve ?? '') + ',' + ((t.dados || {}).lz ?? ''))
          ].join('|')
        : 'off' + OBJETOS_DA_MESA.ver;
    if (dk !== LUZ_DINAMICA.key) {
      LUZ_DINAMICA.key = dk;
      luzAgenda();
    }
  }
  MAPA.toks.forEach(t => {
    if ((t.oculto && !SESSAO.souMestre) || andarDe(t) !== (MAPA.and || '')) return;
    const inv = tokenInvisivel(t),
      pvis = planoVisivel(t),
      pl = planoBase(t);
    if ((inv && !SESSAO.souMestre && !podeVerInvocacao(t)) || !pvis) {
      if (MAPA.sel === t.id) MAPA.sel = null;
      return;
    }
    if (!SESSAO.souMestre && t.dono !== usuarioLogado.id && nevoaTapa(t.x, t.y)) return;
    if (!SESSAO.souMestre && MAPA.dinVis && t.dono !== usuarioLogado.id && t.membro !== usuarioLogado.id && !luzVeNoPonto(t.x, t.y)) return;
    vivos.add(t.id);
    let el = box.querySelector(`[data-tok="${CSS.escape(t.id)}"]`);
    {
      const m = montariaDe(t);
      if (m) montariaSincroniza(t, m);
    }
    const i = infoDoToken(t),
      tv = i.imgMont ? Math.max(+t.tam || 1, +(montariaDe(t) || {}).tam || 1) : +t.tam || 1,
      sz = tv * cel;
    MAPA.tv = MAPA.tv || new Map();
    MAPA.tv.set(t.id, tv);
    if (!el) {
      el = document.createElement('div');
      el.className = 'tok';
      el.dataset.tok = t.id;
      box.appendChild(el);
    }
    const ver = i.pub || podeMexerNoToken(t),
      soBarra = !ver && !!(t.dados && t.dados.barra),
      pv = ver || soBarra ? i.pv : null,
      pct = pv ? Math.max(0, Math.min(100, (pv[0] / Math.max(1, pv[1])) * 100)) : null,
      tp = pv && i.temp ? Math.min(100, (i.temp / Math.max(1, pv[1])) * 100) : 0,
      ini = (i.nome || '?')
        .trim()
        .split(/\s+/)
        .map(w => w[0] || '')
        .join('')
        .slice(0, 2)
        .toUpperCase();
    const cds = i.cond.map(k => CONDICOES.find(c => c[0] === k)).filter(Boolean),
      cRing = condicaoAneis(t.id, cds, i.exa, sz),
      alv = alvoTem(t);
    const html =
      `${
        t.dados && Array.isArray(t.dados.aneis) && t.dados.aneis.length
          ? `<span class="tkan" style="box-shadow:${t.dados.aneis
              .slice(0, 3)
              .map((c, k) => `0 0 0 ${(k + 1) * Math.max(2, cel * 0.05)}px ${/^#[0-9a-f]{6}$/i.test(c) ? c : '#fff'}`)
              .join(',')}">` + `</span>`
          : ''
      }${alv ? `<span class="tkalvo${alv === 2 ? ' meu' : ''}"></span>` : ''}<div` +
      ` class="tkr ${anelClasse(i.anel)}" style="${anelVariaveis(i.cor, i.anel)}">` +
      (`<div class="tki" style="` +
        (i.img
          ? `background-image:url('${i.img}')${i.f && !i.f.tokImg && i.f.foto && i.img === imagemSegura(i.f.foto) ? fotoAntecedenteEstilo(i.f) : ''}`
          : `background:${esc(i.cor)}`) +
        (i.cond.includes('morto') || (pv && pv[0] <= 0) ? ';filter:grayscale(1) brightness(.7)' : '') +
        `">${i.img ? '' : esc(ini)}</div>`) +
      (`</div>${cRing.h}` +
        (pv
          ? `<span class="tkhp"><i style="width:${pct}%;background:${pct <= 25 ? '#c0262d' : pct <= 50 ? '#c77a12' : '#b3263a'}">` +
            `</i>${tp ? `<i class="tmp" style="width:${tp}%"></i>` : ''}${soBarra ? '' : `<b>${pv[0]}/${pv[1]}${i.temp ? ' +' + i.temp : ''}</b>`}</span>`
          : '') +
        (ver && i.ca != null && !isNaN(i.ca) ? `<span class="tkca">${i.ca}</span>` : '') +
        (alturaDe(t) ? `<span class="tkalt" title="Altura">↑${textoEmMetros(alturaDe(t))}</span>` : '') +
        (i.mont && !i.imgMont ? `<span class="tkmont" title="Montado">♞</span>` : '') +
        `<span` +
        (` class="tkn"` +
          (cRing.ext ? ` style="margin-top:${Math.round(cRing.ext)}px"` : '') +
          `>${t.dados && t.dados.trava ? '🔒 ' : ''}${esc(i.nome)}${t.oculto ? ' (oculto)' : ''}` +
          `${inv && !SESSAO.souMestre && !tokenEhMeu(t) ? ' 👁' : ''}${pl !== 'material' ? ' ' + nomeDoPlano(pl)[2] : ''}</span>`));
    if (el._h !== html) {
      el.innerHTML = html;
      el._h = html;
    }
    el.style.width = el.style.height = sz + 'px';
    {
      const T = +t.tam || 1;
      el.style.zIndex = i.mont ? 6 : T <= 1 ? 4 : T <= 2 ? 3 : T <= 3 ? 2 : T <= 4 ? 1 : 0;
    }
    {
      const cv = i.cav && MAPA.toks.get(i.cav);
      el.classList.toggle('montH', !!(cv && montariaImagemDe(cv)));
    }
    el.style.fontSize = Math.max(9, cel * 0.2) + 'px';
    el.classList.toggle('oc', !!t.oculto);
    /* Cyberpunk: anel da NET em quem está conectado e ícone de terminal no ponto de acesso */
    el.classList.toggle('netlig', !!(t.dados && t.dados.net));
    el.classList.toggle('netponto', !!(t.dados && t.dados.netp));
    el.classList.toggle('invis', inv);
    {
      const AU = pvis === 1 || SESSAO.souMestre ? aurasDoToken(t) : [];
      let ax = el.querySelector('.tkauras');
      if (AU.length) {
        if (!ax) {
          ax = document.createElement('div');
          ax.className = 'tkauras';
          el.prepend(ax);
        } else if (ax !== el.firstChild) el.prepend(ax);
        const m = +gradeDoMapa().m || 1.5,
          s0 = (+t.tam || 1) * cel;
        ax.innerHTML = AU.map(a => {
          const D = s0 + 2 * (+a.r / m) * cel;
          return `<i style="width:${D}px;height:${D}px;border-color:${esc(a.cor || '#f5c542')};background:${esc(a.cor || '#f5c542')}1f" title="${esc(a.n)} · ${a.r} m"></i>`;
        }).join('');
      } else if (ax) ax.remove();
    }
    el.dataset.plano = pl;
    el.classList.toggle('outrop', pvis === 2);
    el.classList.toggle('hpb', !!pv);
    el.classList.toggle('vez', ehAVezDoToken(t));
    el.classList.toggle('naarea', !!(MAPA.naArea && MAPA.naArea.has(t.id)));
    el.classList.toggle('sel', MAPA.sel === t.id);
    el.classList.toggle('msel', !!(MAPA.msel && MAPA.msel.has('tk:' + t.id)));
    el.classList.toggle('meu', podeMexerNoToken(t));
    el.setAttribute('aria-label', i.nome);
    posicionaToken(t, el);
  });
  box.querySelectorAll('.tok').forEach(el => {
    if (!vivos.has(el.dataset.tok)) el.remove();
  });
  desenhaPainelDoToken();
  montariaVigia();
}
function posicionaToken(t, el) {
  {
    const m = montariaDe(t);
    if (m) montariaSincroniza(t, m);
    const r = cavaleiroDe(t);
    if (r && r !== m) {
      montariaSincroniza(r, t);
      posicionaToken(r);
    }
  }
  el = el || document.querySelector(`#mapaToks [data-tok="${CSS.escape(t.id)}"]`);
  if (!el) return;
  const s = ((MAPA.tv && MAPA.tv.get(t.id)) || +t.tam || 1) * tamanhoDaCelula();
  el.style.transform = `translate(${t.x - s / 2}px,${t.y - s / 2}px)`;
  if (MAPA.sel === t.id) requestAnimationFrame(posicionaPainelDoToken);
}
function encaixaNaGrade(t) {
  const g = gradeDoMapa();
  if (!g.on || !gradeImantada() || MAPA.altSnap) return;
  const c = tamanhoDaCelula(),
    n = +t.tam || 1,
    ox = +g.ox || 0,
    oy = +g.oy || 0,
    off = n < 1 || Math.round(n) % 2 ? c / 2 : 0;
  t.x = ox + Math.round((t.x - ox - off) / c) * c + off;
  t.y = oy + Math.round((t.y - oy - off) / c) * c + off;
}
function desenhaMapaRegua() {
  const s = $('#mapaRegua');
  if (!s) return;
  const w = larguraDoMapa(),
    h = alturaDoMapa(),
    g = gradeDoMapa(),
    c = tamanhoDaCelula(),
    z = MAPA.vw.z || 1;
  s.setAttribute('width', w);
  s.setAttribute('height', h);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const L = [];
  if (MAPA.rg) L.push({ ...MAPA.rg, eu: 1 });
  if (MAPA.drag && MAPA.drag.P && MAPA.drag.P.length > 1) {
    const t = MAPA.toks.get(MAPA.drag.id);
    if (t) L.push({ pts: MAPA.drag.P.map(p => ({ x: p[0], y: p[1] })), b: { x: t.x, y: t.y } });
  }
  Object.values(MAPA.rgOut).forEach(x => {
    if (x && (x.pts || x.a) && x.b) L.push(x);
  });
  const meuDesl = (() => {
    const F_ = fichaDoMembro(usuarioLogado && usuarioLogado.id);
    return F_.c ? (F_.f && ehCpr(F_.f) ? F_.c.at.mov * 2 : +F_.c.desl || 0) : 0;
  })();
  s.innerHTML = L.map(r => {
    const P = [...(r.pts || [r.a]), r.b];
    let q = 0;
    for (let i = 1; i < P.length; i++) q += Math.round(Math.max(Math.abs(P[i].x - P[i - 1].x), Math.abs(P[i].y - P[i - 1].y)) / c);
    const mt = q * (+g.m || 1.5),
      m = String(Math.round(mt * 10) / 10).replace('.', ','),
      fs = 15 / z,
      passou = r.eu && meuDesl && mt > meuDesl + 0.01,
      cor = r.eu ? (passou ? '#f87171' : '#f5c542') : '#7dd3fc';
    return (
      `<polyline points="${P.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="${cor}" stroke-width="${3 / z}" stroke-dasharray="${9 / z} ${6 / z}"` +
      (` stroke-linecap="round" stroke-linejoin="round"/>` +
        P.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="${(i === 0 || i === P.length - 1 ? 5 : 3.5) / z}" fill="${cor}"/>`).join('') +
        `<text`) +
      ` x="${r.b.x + 12 / z}" y="${r.b.y - 12 / z}" font-size="${fs}" fill="#fff" stroke="#000" stroke-width="${3.5 / z}" paint-order="stroke"` +
      (` font-family="system-ui,sans-serif" font-weight="800">${q} ${q === 1 ? 'quadrado' : 'quadrados'} · ${m} m` +
        (r.eu && meuDesl ? ' de ' + String(meuDesl).replace('.', ',') + ' m' : '') +
        `${r.n && !r.eu ? ' · ' + esc(r.n) : ''}</text>` +
        (r.eu && r.fim && P.length
          ? `<text x="${r.b.x + 12 / z}" y="${r.b.y + 8 / z}" font-size="${11 / z}" fill="#fff" stroke="#000" stroke-width="${3 / z}" paint-order="stroke"` +
            ` font-family="system-ui,sans-serif">arraste do ponto final para continuar</text>`
          : ''))
    );
  }).join('');
}
function mapaSelecionadoExtra(t, i, pode) {
  const d = t.dados || {},
    m = SESSAO.souMestre,
    CPM = mesaEhCyberpunk(SESSAO);
  let h = '',
    mx = '';
  if (pode && !i.ficha && CPM) {
    const st = (k, n) =>
      `<div><label for="mpst-${k}">${n}</label><input id="mpst-${k}" type="number" inputmode="numeric" data-mpst="${k}" data-id="${esc(t.id)}"` +
      ` value="${esc(d[k] ?? '')}">` +
      `</div>`;
    h +=
      `<div class="mini mpshp cpnpc">${st('hp', 'PV')}${st('max', 'PV máx.')}${st('ref', 'REF')}${st('ca', 'PB corpo')}` +
      `${st('cab', 'PB cabeça')}${st('esq', 'Evasão')}${st('mov', 'MOV')}</div>` +
      (`<p class="cpnpch">Evasão = DES + perícia Evasão.` +
        (cpPnjMod(d) ? ` Ferido: ${cpPnjMod(d)} em ataques e Evasão.` : '') +
        ((d.crit || []).length
          ? `<br>Lesões: <b>${d.crit.map(x => esc(x.n)).join(', ')}</b>${(() => {
              const o = cpCriticoModificadores({ crit: d.crit });
              return (
                (o.mov ? ` · MOV ${o.mov}` : '') +
                (o.dist ? ` · ${o.dist} à distância` : '') +
                (o.cc ? ` · ${o.cc} corpo a corpo` : '') +
                (o.semEsq ? ' · sem esquiva' : '')
              );
            })()} <button` + ` class="btn sm ghost" data-a="cpPnjCura" data-id="${esc(t.id)}">Tirar lesões</button>`
          : '') +
        `</p>` +
        ((d.armas || []).length
          ? `<div class="cpnpcw">` +
            d.armas
              .map(
                (w, j) =>
                  `<div class="cpnpcwl"><span><b>${esc(w.n)}</b> · ${esc(w.dano)} · base ${w.base}${w.cap ? ` · <b>${+w.mun || 0}/${w.cap}</b>` : ''}</span>` +
                  (w.cap && (+w.mun || 0) < w.cap
                    ? `<button class="btn sm ghost" data-a="cpPnjRec" data-id="${esc(t.id)}" data-v="${j}">🎒 Recarregar</button>`
                    : '') +
                  `</div>`
              )
              .join('') +
            `</div>`
          : '') +
        `
` +
        `  <div class="expr" style="margin-top:8px">`) +
      `<input id="mp-q" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">` +
      `<button class="btn sm" data-a="mpdano" data-v="${esc(t.id)}" style="color:var(--acc)">− Dano</button>` +
      (`<button class="btn sm" data-a="mpcura" data-v="${esc(t.id)}" style="color:var(--ok)">+ Cura</button></div>
  <p class="mute" style="font-size:12px;margin:6px` +
        ` 0 0">Com REF 8 ou mais e a Evasão preenchida, o PNJ esquiva de tiros sozinho. Sem PB da cabeça, vale o do corpo.</p>`);
    if (m)
      mx +=
        `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0;font-size:13px"><input type="checkbox" data-mppub="${esc(t.id)}"` +
        `${d.pub ? ' checked' : ''} style="width:18px;min-height:18px">` +
        ` Mostrar PV e PB aos jogadores</label>` +
        `<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0;font-size:13px" title="Os jogadores veem a barra diminuir, sem os números">` +
        (`<input type="checkbox" data-mpbarra="${esc(t.id)}"${d.barra ? ' checked' : ''}${d.pub ? ' disabled' : ''} style="width:18px;min-height:18px">` +
          ` Mostrar só a barra de vida (sem números)</label>`);
  } else if (pode && !i.ficha) {
    h +=
      `<div class="mini mpshp" style="margin-top:8px"><div><label for="mpst-hp">PV</label><input id="mpst-hp" type="number" inputmode="numeric"` +
      ` data-mpst="hp" data-id="${esc(t.id)}" value="${esc(d.hp ?? '')}">` +
      (`</div><div><label for="mpst-max">PV máx.</label><input id="mpst-max" type="number" inputmode="numeric" data-mpst="max" data-id="${esc(t.id)}"` +
        ` value="${esc(d.max ?? '')}">`) +
      (`</div><div><label for="mpst-temp">PV temp.</label><input id="mpst-temp" type="number" inputmode="numeric" data-mpst="temp" data-id="${esc(t.id)}"` +
        ` value="${esc(d.temp || '')}">`) +
      (`</div><div><label for="mpst-ca">CA</label><input id="mpst-ca" type="number" inputmode="numeric" data-mpst="ca" data-id="${esc(t.id)}"` +
        ` value="${esc(d.ca ?? '')}">`) +
      `</div></div>
  <div style="margin-top:8px">${tipoSelecionado('mp-qt')}</div><div class="expr" style="margin-top:8px">` +
      `<input id="mp-q" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor de dano ou cura">` +
      `<button class="btn sm" data-a="mpdano" data-v="${esc(t.id)}" style="color:var(--acc)">− Dano</button>` +
      `<button class="btn sm" data-a="mpcura" data-v="${esc(t.id)}" style="color:var(--ok)">+ Cura</button></div>
`;
    if (m)
      mx +=
        `<label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0;font-size:13px"><input type="checkbox" data-mppub="${esc(t.id)}"` +
        `${d.pub ? ' checked' : ''} style="width:18px;min-height:18px">` +
        ` Mostrar PV e CA aos jogadores</label>` +
        `<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0;font-size:13px" title="Os jogadores veem a barra diminuir, sem os números">` +
        (`<input type="checkbox" data-mpbarra="${esc(t.id)}"${d.barra ? ' checked' : ''}${d.pub ? ' disabled' : ''} style="width:18px;min-height:18px">` +
          ` Mostrar só a barra de vida (sem números)</label>`);
  } else if (pode && i.ficha)
    h +=
      `<p class="mute" style="font-size:13px;margin:8px 0 0">` +
      (CPM ? 'PV e PB vêm da ficha do personagem.' : 'PV, PV temporário e CA vêm da ficha do personagem.') +
      `</p>`;
  h += montariaPainel(t, pode);
  const cds = CPM ? CONDICOES.filter(c => ['caido', 'agarrado', 'cego', 'morto'].includes(c[0])) : condicoesDoSistema();
  if (pode)
    h +=
      (i.cond.length
        ? `<div class="chips" style="margin-top:8px">` +
          i.cond
            .map(k => CONDICOES.find(c => c[0] === k))
            .filter(Boolean)
            .map(
              c =>
                `<button class="chip on" data-a="mpcond" data-id="${esc(t.id)}" data-v="${c[0]}" title="Tirar"><span class="cdot" style="background:` +
                `${(CORES_DAS_CONDICOES[c[0]] || ['#888'])[0]}">` +
                `</span>${c[2]} ×</button>`
            )
            .join('') +
          `</div>`
        : '') +
      `<details` +
      ` class="mpconds"${window._cdOpen ? ' open' : ''}>` +
      (`<summary>Condições${i.cond.length ? ' (' + i.cond.length + ')' : ''}</summary><div class="chips" style="margin-top:6px">` +
        cds
          .map(
            c =>
              `<button class="chip${i.cond.includes(c[0]) ? ' on' : ''}" data-a="mpcond" data-id="${esc(t.id)}" data-v="${c[0]}">` +
              (`<span class="cdot" style="background:${(CORES_DAS_CONDICOES[c[0]] || ['#888'])[0]}"></span>${c[2]}` +
                (c[0] === 'exausto' && i.cond.includes('exausto') ? ' ' + (i.exa || 1) : '') +
                `</button>`)
          )
          .join('') +
        `</div>`) +
      (`</details>` +
        (i.cond.includes('exausto')
          ? `<div class="row" style="gap:6px;align-items:center;margin-top:6px"><span class="mute" style="font-size:13px">Nível de exaustão</span>` +
            `<button class="btn sm ghost" data-a="mpexa" data-id="${esc(t.id)}" data-v="-1">−</button><b>${i.exa || 1}</b>` +
            `<button class="btn sm ghost" data-a="mpexa" data-id="${esc(t.id)}" data-v="1">+</button></div>`
          : ''));
  else if (i.cond.length)
    h += `<p style="margin:8px 0 0;font-size:14px">${i.cond
      .map(k => {
        const c = CONDICOES.find(x => x[0] === k);
        return c
          ? `<span class="cdot" style="background:${(CORES_DAS_CONDICOES[k] || ['#888'])[0]}"></span>` +
              esc(c[2]) +
              (k === 'exausto' && i.exa ? ' ' + i.exa : '')
          : '';
      })
      .join(' · ')}</p>`;
  if (pode && MAPA.v2 !== false) {
    const a = alturaDe(t),
      q = Math.min(20, Math.floor(a / 3));
    h +=
      `<div class="altl"><span>Altura</span><button class="btn sm ghost" data-a="mpalt" data-id="${esc(t.id)}" data-v="-1" aria-label="Descer"` +
      `${a ? '' : ' disabled'}>−</button>` +
      (`<b>${a ? textoEmMetros(a) : 'no chão'}</b><button class="btn sm ghost" data-a="mpalt" data-id="${esc(t.id)}" data-v="1" aria-label="Subir">+</button>` +
        (a
          ? `<button class="btn sm" data-a="mpcai" data-id="${esc(t.id)}" title="Cai até o chão` +
            `${q ? ': ' + q + 'd6 de concussão e fica caído' : ''}">Cair${q ? ' (' + q + 'd6)' : ''}</button>`
          : '') +
        `</div>`);
  }
  h += efeitoCardHTML(t, pode);
  if (pode && configDaLuz().on)
    mx +=
      `<div class="mini" style="margin-top:10px"><div><label for="mpst-ve">Visão no escuro (m)</label><input id="mpst-ve" type="number" min="0"` +
      ` step="1.5" data-mpst="ve" data-id="${esc(t.id)}" value="${esc(d.ve ?? '')}" placeholder="${visaoNoEscuro({ ...t, dados: { ...d, ve: undefined } })}">` +
      (`</div><div><label for="mpst-lz">Luz que carrega (m)</label><input id="mpst-lz" type="number" min="0" step="1.5" data-mpst="lz" data-id="${esc(t.id)}"` +
        ` value="${esc(d.lz ?? '')}" placeholder="0 (tocha: 12)">`) +
      `</div></div>`;
  if (pode && !i.ficha && !CPM) {
    const dd = ['res', 'imu', 'vul']
      .map(k => {
        const T = [...new Set([...tiposDe((i.mon || {})[k]), ...tiposDe(d[k])])];
        return T.length ? NOME_DA_DEFESA[k] + ': ' + textoDosTiposDeDano({ t: T }) : '';
      })
      .filter(Boolean)
      .join(' · ');
    mx +=
      `<div style="margin-top:10px"><button class="btn sm ghost" data-a="deftok" data-v="${esc(t.id)}">🛡 Defesas contra dano</button> <small` +
      ` class="mute">${esc(dd || 'nenhuma')}</small>` +
      `</div>`;
  }
  if (pode)
    mx +=
      `<label style="margin-top:10px">Anéis de marcação</label><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">` +
      ANEL_COR.map(
        ([c, n]) =>
          `<button class="mtcor${((t.dados || {}).aneis || []).includes(c) ? ' on' : ''}" data-a="mpanel" data-id="${esc(t.id)}" data-v="${c}"` +
          ` style="background:${c}" aria-label="Anel ${n}" title="${n}">` +
          `</button>`
      ).join('') +
      `<span` +
      ` style="flex:1">` +
      (`</span><button class="btn sm${(t.dados || {}).trava ? ' pri' : ' ghost'}" data-a="mptrv" data-v="${esc(t.id)}">` +
        ((t.dados || {}).trava ? '🔒 Posição travada' : '🔓 Travar posição') +
        `</button>`) +
      `</div>`;
  if (pode && mapaTransforma(t))
    mx +=
      `<label style="margin-top:10px">Segunda forma${i.ficha ? ' (transformação)' : ''}</label><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">` +
      (`<label class="btn sm" style="cursor:pointer">${MAPA.imgs2[t.id] ? 'Trocar imagem da 2ª forma' : 'Imagem da 2ª forma'}<input type="file"` +
        ` accept="image/*" data-mpimg2="${esc(t.id)}" hidden>`) +
      (`</label>${MAPA.imgs2[t.id] ? `<img src="${imagemSegura(MAPA.imgs2[t.id])}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover">` : ''}<input` +
        ` data-mpst="nome2" data-id="${esc(t.id)}" value="${esc(d.nome2 || '')}" placeholder="Nome da forma (ex.: Urso)" aria-label="Nome da` +
        (` 2ª forma" style="flex:1;min-width:140px">` +
          (MAPA.imgs2[t.id] || d.nome2
            ? `<button class="btn sm${d.forma ? ' pri' : ''}" data-a="mpforma" data-v="${esc(t.id)}">${d.forma ? '↩ Voltar à forma normal' : '⇄ Transformar'}</button>`
            : '') +
          `</div>`));
  return { main: h, mais: mx };
}
function desenhaPainelDoToken() {
  const box = $('#mapaSel');
  if (!box || MAPA.selIn) return;
  if (MAPA.tamMexe && MAPA.sel && box.querySelector('.tamx:not([hidden])')) {
    posicionaPainelDoToken();
    return;
  }
  const t = MAPA.sel && MAPA.toks.get(MAPA.sel);
  if (t && MAPA.grp && !paineisAbertos().length) {
    MAPA.grp = null;
    desenhaBarraDaMesa();
  }
  let h = '';
  if (!t && MAPA.selO && OBJETOS_DA_MESA.m.get(MAPA.selO)) h = mapaAreaCard(OBJETOS_DA_MESA.m.get(MAPA.selO));
  if (t) {
    const i = infoDoToken(t),
      pode = podeMexerNoToken(t),
      m = SESSAO.souMestre,
      ver = i.pub || pode;
    const topo =
      `<div class="mpsh"><b class="mpsn">${esc(i.nome)}</b>` +
      (t.oculto ? '<span class="mute" title="Oculto dos jogadores">🙈</span>' : '') +
      (ver && i.pv ? `<span class="mpsv"><b>PV</b> ${i.pv[0]}/${i.pv[1]}${i.temp ? ' <span style="color:#60a5fa">+' + i.temp + '</span>' : ''}</span>` : '') +
      (ver && i.ca != null && !isNaN(i.ca) ? `<span class="mpsv"><b>${mesaEhCyberpunk(SESSAO) ? 'PB' : 'CA'}</b> ${i.ca}</span>` : '') +
      `<button` +
      ` class="x" data-a="mpdesel" aria-label="Fechar">×</button>` +
      (`</div>
  <div class="mpsb"><button class="btn sm${MAPA.alvos.has(t.id) ? ' pri' : ''}" data-a="mpalvo" data-v="${esc(t.id)}" title="Marcar` +
        (` como alvo dos seus ataques e magias. Atalho: toque duas vezes no token.">🎯 Alvo</button>` +
          (pode
            ? iniciativaTokenBotao(t) +
              (!i.mon && !i.ficha && MAPA.v2 !== false
                ? `<button class="btn sm" data-a="aqrab" data-v="${esc(t.id)}" title="Ataque para token sem ficha">🗡 Atacar</button>`
                : '')
            : '') +
          (i.mon && pode ? `<button class="btn sm" data-a="mpmonver" data-v="${esc(t.id)}">📖 Ficha</button>` : '') +
          (t.membro && t.membro === usuarioLogado.id
            ? `<button class="btn sm" data-a="mpficha">🧾 Minha ficha</button>`
            : t.membro && i.ficha
              ? `<button class="btn sm" data-a="sesver" data-u="${esc(t.membro)}">📖 Ficha</button>`
              : '') +
          (pode
            ? `<button class="btn sm ghost" data-a="mptokrm" data-v="${esc(t.id)}" title="Remover do mapa (tecla Delete). Dá para desfazer." aria-label="Remover` +
              ` token" style="margin-left:auto;color:var(--acc)">🗑</button>`
            : '') +
          (pode && t.dados && t.dados.piscar ? `<button class="btn sm ghost" data-a="mppiscaroff" data-v="${esc(t.id)}">👻 Desligar Piscar</button>` : '') +
          `</div>`));
    const mais =
      (pode
        ? `<div class="mpsl"><div class="tamg"><label>Tamanho ${seletorDeTamanho(`data-mptam="${esc(t.id)}"`, t.tam, null, 'mp:' + t.id)}</label>` +
          `${caixaDeTamanho(t.tam, 'mp:' + t.id)}</div>` +
          (MAPA.v2 !== false
            ? (m
                ? `<label title="Decide quem provoca ataque de oportunidade em quem">🚩 Lado <select data-mplado="${esc(t.id)}">${[
                    ['', 'Automático'],
                    ['ali', 'Aliado dos jogadores'],
                    ['ini', 'Inimigo'],
                    ['solo', 'Por conta própria'],
                    ['neu', 'Neutro']
                  ]
                    .map(([k, n]) => `<option value="${k}"${((t.dados || {}).lado || '') === k ? ' selected' : ''}>${n}</option>`)
                    .join('')}</select>` + `</label>`
                : '') +
              (mesaEhCyberpunk(SESSAO)
                ? ''
                : `<label title="Em que plano de existência o token está">🌀 Plano <select data-mpplano="${esc(t.id)}">` +
                  PLANOS.map(([k, n, ic]) => `<option value="${k}"${planoBase(t) === k ? ' selected' : ''}>${ic} ${n}</option>`).join('') +
                  `</select>` +
                  `</label>`) +
              (m && andares().length
                ? `<label>Andar <select data-tkand="${esc(t.id)}">` +
                  [['', 'Térreo'], ...andares().map(o => [o.id, o.dados.n])]
                    .map(([k, n]) => `<option value="${esc(k)}"${andarDe(t) === k ? ' selected' : ''}>${esc(n)}</option>`)
                    .join('') +
                  `</select>` +
                  `</label>`
                : '') +
              `${(() => {
                const v = visaoDoInvisivel(t),
                  cur = v ? String(+v.r || 0) : '';
                return `${mesaEhCyberpunk(SESSAO) ? '' : `<label title="Enxerga criaturas invisíveis (Ver o Invisível, Visão da Verdade, percepção às cegas…)">👁 Vê invisível <select data-mpvinv="${esc(t.id)}">` + (`<option value=""${cur === '' ? ' selected' : ''}>Não</option><option value="0"${cur === '0' ? ' selected' : ''}>Sem limite</option>` + [3, 9, 18, 36].map(r => `<option value="${r}"${cur === String(r) ? ' selected' : ''}>Até ${r} m</option>`).join('') + `</select>`) + `</label>`}`;
              })()}`
            : '') +
          `</div>`
        : '') +
      `
` +
      (`  <div class="mpsb">` +
        (pode && !t.membro
          ? `<label class="btn sm ghost" style="cursor:pointer">🖼 ${MAPA.imgs[t.id] ? 'Trocar imagem' : 'Pôr imagem'}<input type="file" accept="image/*"` +
            ` data-mpimg1="${esc(t.id)}" hidden>` +
            (`</label><button class="btn sm ghost" data-a="tkarte" data-v="${esc(t.id)}">🧩 Arte pronta</button>` +
              (MAPA.imgs[t.id] ? `<button class="btn sm ghost" data-a="mpsemimg" data-v="${esc(t.id)}">Sem imagem</button>` : ''))
          : '') +
        (pode && !t.membro
          ? `<button class="btn sm ghost" data-a="mptoksalva" data-v="${esc(t.id)}" title="Guardar este token pronto para usar em outras sessões">⭐ Biblioteca</button>`
          : '') +
        (m
          ? `<button class="btn sm ghost" data-a="mpocul" data-v="${esc(t.id)}">${t.oculto ? '👁 Mostrar aos jogadores' : '🙈 Ocultar dos jogadores'}</button>`
          : '') +
        (pode ? `<button class="btn sm ghost" data-a="mptokrm" data-v="${esc(t.id)}" style="color:var(--acc)">🗑 Remover</button>` : '') +
        `</div>`);
    const ex =
      MAPA.v2 === false
        ? {
            main: '',
            mais: pode
              ? '<p class="mute" style="font-size:12px;margin:6px 0 0">Para PV, CA, condições e 2ª ' +
                'forma nos tokens, rode o arquivo <b>supabase_mapa2.sql</b> no Supabase.</p>'
              : ''
          }
        : mapaSelecionadoExtra(t, i, pode);
    const AU = aurasDoToken(t),
      auH =
        pode && MAPA.v2 !== false && !mesaEhCyberpunk(SESSAO)
          ? `<div style="margin-top:8px"><label style="margin:0 0 4px">✨ Auras</label>` +
            (AU.length
              ? AU.map(
                  a =>
                    `<div class="row" style="gap:6px;align-items:center;font-size:12.5px;margin:2px 0"><i style="width:12px;height:12px;border-radius:50%;border:2px` +
                    ` dashed ${esc(a.cor || '#f5c542')};display:inline-block">` +
                    (`</i><span style="flex:1">${esc(a.n)} · ${a.r} m` +
                      (a.sv ? ` · salvaguardas +${a.sv === 'car' ? 'CAR' : a.sv}` : '') +
                      `${a.res ? ' · resistência: ' + esc(a.res) : ''}${a.auto ? ' <span class="mute">(da ficha)</span>' : ''}</span>`) +
                    `<button class="x" data-a="${a.auto ? 'auraautooff' : 'aurarm'}" data-v="${esc(t.id)}" data-k="${a.id}" aria-label="Tirar ${esc(a.n)}">×</button>` +
                    `</div>`
                ).join('')
              : '<p class="mute" style="font-size:12px;margin:0">Nenhuma aura.</p>') +
            ((t.dados || {}).auraAutoOff
              ? `<button class="btn sm ghost" data-a="auraautoon" data-v="${esc(t.id)}" style="margin-top:4px">Mostrar aura da ficha</button>`
              : '') +
            `
` +
            `  <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">` +
            (`<select data-aurapre="${esc(t.id)}" style="flex:1;min-width:140px"><option value="">+ Adicionar aura…</option>` +
              AURAS_PRONTAS.map((p, k) => `<option value="${k}">${esc(p[0])} (${p[1]} m)</option>`).join('') +
              `<option` +
              ` value="custom">Outra (personalizada)…</option>`) +
            `</select></div></div>`
          : '';
    const temMais = pode || m;
    const voltaAoTurno = iniciativaLigada() && MAPA.iniAb ? '<button class="soGaveta voltaTurno" data-a="mpdesel">Voltar ao turno</button>' : '';
    h =
      `<div class="card mpsel">${topo}${ex.main}` +
      (temMais ? `<details class="mpmais"${MAPA.selMais ? ' open' : ''}><summary>Mais opções</summary>${mais}${auH}${ex.mais}</details>` : '') +
      `${voltaAoTurno}</div>`;
  }
  if (MAPA.selH !== h || (!h && box.innerHTML)) {
    MAPA.selIn = true;
    try {
      box.innerHTML = h;
    } finally {
      MAPA.selIn = false;
    }
    MAPA.selH = h;
  }
  posicionaPainelDoToken();
}
function posicionaPainelDoToken() {
  const box = $('#mapaSel'),
    st = $('.mpstage');
  if (!box || !st) return;
  if (!box.innerHTML) {
    box.style.visibility = 'hidden';
    largaCartaoDaGaveta();
    return;
  }
  if (gavetaDaMesa()) {
    poeCartaoNaGaveta(box);
    return;
  }
  const t = MAPA.sel && MAPA.toks.get(MAPA.sel),
    o = !t && MAPA.selO && OBJETOS_DA_MESA.m.get(MAPA.selO);
  const sr = st.getBoundingClientRect();
  let ax,
    ay,
    rr = 0;
  if (t) {
    const el = document.querySelector(`#mapaToks [data-tok="${CSS.escape(t.id)}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      ax = r.left + r.width / 2 - sr.left;
      ay = r.top + r.height / 2 - sr.top;
      rr = r.width / 2;
    }
  } else if (o && o.dados && o.dados.a) {
    const z = MAPA.vw.z || 1;
    ax = MAPA.vw.x + o.dados.a.x * z;
    ay = MAPA.vw.y + o.dados.a.y * z;
  }
  if (ax == null) {
    ax = sr.width / 2;
    ay = sr.height / 2;
  }
  const gap = 12,
    mg = 8;
  box.style.maxHeight = '';
  const W = box.offsetWidth;
  let H,
    x,
    y,
    DW = sr.width;
  {
    const pi = $('#mpIni');
    if (pi && !pi.hidden && !pi.classList.contains('min')) {
      const q = pi.getBoundingClientRect(),
        lim = q.left - sr.left;
      if (q.width < sr.width * 0.6 && lim - 66 >= W + mg && ax < lim + rr) DW = lim;
    }
  }
  if (ax + rr + gap + W <= DW - mg) x = ax + rr + gap;
  else if (ax - rr - gap - W >= mg) x = ax - rr - gap - W;
  if (x != null) {
    x = Math.max(mg, Math.min(DW - W - mg, x));
    box.style.maxHeight = Math.max(160, sr.height - 2 * mg) + 'px';
    H = box.offsetHeight;
    y = Math.max(mg, Math.min(sr.height - H - mg, ay - H / 2));
  } else {
    x = Math.max(mg, Math.min(DW - W - mg, ax - W / 2));
    const baixo = sr.height - (ay + rr + gap) - mg,
      cima = ay - rr - gap - mg;
    if (baixo >= cima) {
      box.style.maxHeight = Math.max(140, baixo) + 'px';
      H = box.offsetHeight;
      y = ay + rr + gap;
    } else {
      box.style.maxHeight = Math.max(140, cima) + 'px';
      H = box.offsetHeight;
      y = ay - rr - gap - H;
    }
    y = Math.max(mg, Math.min(sr.height - H - mg, y));
  }
  box.style.left = Math.round(x) + 'px';
  box.style.top = Math.round(y) + 'px';
  box.style.visibility = 'visible';
}
function montaMapa() {
  const mp = $('#mapa');
  if (!mp || mp._ok) return;
  mp._ok = 1;
  mp.addEventListener('pointerdown', mapaAperta);
  mp.addEventListener('pointermove', mapaMove);
  mp.addEventListener('pointerup', mapaSolta);
  mp.addEventListener('pointercancel', mapaSolta);
  mp.addEventListener('mousedown', e => {
    if (e.button === 1) e.preventDefault();
  });
  mp.addEventListener('auxclick', e => {
    if (e.button === 1) e.preventDefault();
  });
  mp.addEventListener(
    'wheel',
    e => {
      if ((MAPA.trava && !e.ctrlKey && !e.metaKey) || e.target.closest('.mpov')) return;
      e.preventDefault();
      const r = mp.getBoundingClientRect();
      zoomNoPonto(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false }
  );
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      if (!MAPA.vw.ok) enquadraMapa();
    }).observe(mp);
  desenhaMapa();
  if (!MAPA.carreg) {
    MAPA.carreg = true;
    MAPA.lastMeta = 0;
    carregaMeta();
    carregaTokens();
  }
}
function mapaAperta(e) {
  if (e.target.closest('.mpov')) return;
  const forca = e.button === 1 || (e.button === 0 && (e.ctrlKey || e.metaKey || MAPA.espaco));
  if (forca) {
    e.preventDefault();
    const mp = $('#mapa');
    try {
      mp.setPointerCapture(e.pointerId);
    } catch (_) {}
    MAPA.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    MAPA.tap = null;
    MAPA.pan = { x: MAPA.vw.x, y: MAPA.vw.y, cx: e.clientX, cy: e.clientY, forca: true };
    mp.classList.add('panforca');
    return;
  }
  if (e.button > 0 || e.target.closest('.porta') || (e.target.closest('.nota') && !MAPA.desAb)) return;
  const mp = $('#mapa');
  try {
    mp.setPointerCapture(e.pointerId);
  } catch (_) {}
  MAPA.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  if (MAPA.ptr.size === 2 && MAPA.trava) {
    MAPA.pan = null;
    if (MAPA.fd) {
      MAPA.fd = null;
      desenhaMapaNevoa();
    }
    return;
  }
  if (MAPA.aoe && MAPA.ptr.size === 1) {
    if (MAPA.aoe.f === 'linha' && !MAPA.aoe.tok) MAPA.aoe.fix = false;
    posicionaArea(pontoNoMapa(e.clientX, e.clientY));
    MAPA.aoe.arr = true;
    return;
  }
  if (MAPA.ptr.size === 1 && (MAPA.selTool || e.shiftKey) && !MAPA.murAb && !MAPA.fogAb && !MAPA.areaAb && !MAPA.desAb && !MAPA.regua) {
    const w = pontoNoMapa(e.clientX, e.clientY),
      tk = e.target.closest('.tok'),
      k = tk ? 'tk:' + tk.dataset.tok : selecaoObjEm(w);
    if (e.shiftKey && k) {
      selecaoTog(k);
      MAPA.ptr.delete(e.pointerId);
      return;
    }
    if (MAPA.selTool) {
      if (k && MAPA.msel.has(k)) {
        MAPA.gd = { w0: w, moved: false, it: selecaoEncaixe() };
        return;
      }
      if (k && !MAPA.msel.has(k)) {
        MAPA.msel = new Set([k]);
        desenhaSelecao();
        MAPA.gd = { w0: w, moved: false, it: selecaoEncaixe() };
        return;
      }
      MAPA.sb = { a: w, b: w, add: e.shiftKey };
      desenhaSelecao();
      return;
    }
  }
  if (MAPA.ptr.size === 1 && MAPA.gatAb && SESSAO.souMestre && !e.target.closest('.tok')) {
    MAPA.ptr.delete(e.pointerId);
    gatilhoAperta(pontoNoMapa(e.clientX, e.clientY));
    return;
  }
  if (MAPA.ptr.size === 1 && MAPA.tpAb && SESSAO.souMestre && !e.target.closest('.tok')) {
    MAPA.ptr.delete(e.pointerId);
    passagemAperta(pontoNoMapa(e.clientX, e.clientY));
    return;
  }
  if (MAPA.ptr.size === 1 && MAPA.murAb && SESSAO.souMestre) {
    muroAperta(pontoNoMapa(e.clientX, e.clientY));
    desenhaMapaMuros();
    return;
  }
  if (MAPA.ptr.size === 1 && MAPA.notaAb && !e.target.closest('.nota')) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    MAPA.ptr.delete(e.pointerId);
    notaNova(w);
    return;
  }
  if (MAPA.ptr.size === 1 && MAPA.desAb) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    if (MAPA.desF === 'bor') {
      MAPA.dd = { bor: true };
      desApagaEm(w);
    } else MAPA.dd = { k: MAPA.desF || 'livre', pts: [[Math.round(w.x), Math.round(w.y)]], b: w };
    desenhaMapaObjetos();
    return;
  }
  if (MAPA.ptr.size === 1 && MAPA.areaAb && !MAPA.regua && !MAPA.fogAb) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    MAPA.ad = { a: w, b: w };
    desenhaMapaObjetos();
    return;
  }
  if (MAPA.ptr.size === 1 && MAPA.fogAb && SESSAO.souMestre && !MAPA.regua) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    MAPA.fd = { a: w, b: w, pin: MAPA.fogFer.f === 'pin' };
    if (MAPA.fd.pin) mapaNevoaPinta(w);
    desenhaMapaNevoa();
    return;
  }
  if (MAPA.ptr.size === 2) {
    clearTimeout(MAPA.lp);
    if (MAPA.wd) {
      MAPA.wd = null;
      desenhaMapaMuros();
    }
    if (MAPA.dd) {
      MAPA.dd = null;
      desenhaMapaObjetos();
    }
    if (MAPA.ad) {
      MAPA.ad = null;
      desenhaMapaObjetos();
    }
    if (MAPA.fd) {
      MAPA.fd = null;
      desenhaMapaNevoa();
    }
    if (MAPA.drag) mapaArrastaFim(true);
    MAPA.pan = null;
    if (MAPA.rg && !MAPA.rg.fim) {
      MAPA.rg = null;
      desenhaMapaRegua();
    }
    const [a, b] = [...MAPA.ptr.values()];
    MAPA.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
    return;
  }
  let tk = e.target.closest('.tok'),
    t = tk && MAPA.toks.get(tk.dataset.tok);
  if (MAPA.feyStep && MAPA.ptr.size === 1) {
    const m = MAPA.toks.get(MAPA.feyStep);
    if (!m || (t && t.id === m.id)) {
      MAPA.feyStep = null;
      if (m) avisaNaMesa('Passo Feérico cancelado.');
      return;
    }
    passoDoCorcelFeerico(m, pontoNoMapa(e.clientX, e.clientY));
    return;
  }
  const t0 = t;
  {
    const m = t && !MAPA.regua && montariaDe(t);
    if (m && podeMexerNoToken(m) && !(m.dados && m.dados.trava)) {
      t = m;
      tk = document.querySelector(`#mapaToks [data-tok="${CSS.escape(m.id)}"]`) || tk;
    }
  } /* arrastar o cavaleiro montado leva a montaria (e ele junto) */
  if (MAPA.regua) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    if (MAPA.rg && MAPA.rg.fim && Math.hypot(w.x - MAPA.rg.b.x, w.y - MAPA.rg.b.y) < tamanhoDaCelula() * 0.75) {
      MAPA.rg.pts.push(MAPA.rg.b);
      MAPA.rg.fim = false;
    } else MAPA.rg = { pts: [w], b: w };
    desenhaMapaRegua();
    return;
  }
  if (t && podeMexerNoToken(t) && !(t.dados && t.dados.trava)) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    MAPA.drag = { id: t.id, dx: t.x - w.x, dy: t.y - w.y, x0: t.x, y0: t.y, sx: t.x, sy: t.y, P: [[t.x, t.y]], moved: false, last: 0, o: t0.id };
    tk.classList.add('arr');
    return;
  }
  MAPA.tap = t ? t.id : '';
  MAPA.pan = { x: MAPA.vw.x, y: MAPA.vw.y, cx: e.clientX, cy: e.clientY };
  clearTimeout(MAPA.lp);
  if (!t) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    MAPA.lp = setTimeout(() => {
      if (MAPA.pan && MAPA.tap !== null && MAPA.ptr.size === 1) {
        MAPA.pan = null;
        MAPA.tap = null;
        mapaPing(w);
      }
    }, 600);
  }
}
function mapaMove(e) {
  const p = MAPA.ptr.get(e.pointerId);
  if (!p) return;
  p.x = e.clientX;
  p.y = e.clientY;
  if (MAPA.aoe && MAPA.aoe.arr) {
    posicionaArea(pontoNoMapa(e.clientX, e.clientY));
    return;
  }
  if (MAPA.sb) {
    MAPA.sb.b = pontoNoMapa(e.clientX, e.clientY);
    desenhaSelecao();
    return;
  }
  if (MAPA.gd) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 5) MAPA.gd.moved = true;
    if (MAPA.gd.moved) selecaoArrasta(w.x - MAPA.gd.w0.x, w.y - MAPA.gd.w0.y);
    return;
  }
  const longe = Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 5;
  if (longe) clearTimeout(MAPA.lp);
  if (MAPA.wd) {
    MAPA.wd.b = encaixaPonto(pontoNoMapa(e.clientX, e.clientY));
    desenhaMapaMuros();
    return;
  }
  if (MAPA.dd) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    if (MAPA.dd.bor) desApagaEm(w);
    else if (MAPA.dd.k === 'livre') {
      const L = MAPA.dd.pts[MAPA.dd.pts.length - 1];
      if (Math.hypot(w.x - L[0], w.y - L[1]) > 4 / (MAPA.vw.z || 1) && MAPA.dd.pts.length < 1500) MAPA.dd.pts.push([Math.round(w.x), Math.round(w.y)]);
    } else MAPA.dd.b = w;
    desenhaMapaObjetos();
    return;
  }
  if (MAPA.ad) {
    MAPA.ad.b = pontoNoMapa(e.clientX, e.clientY);
    desenhaMapaObjetos();
    return;
  }
  if (MAPA.fd) {
    const w = pontoNoMapa(e.clientX, e.clientY);
    if (MAPA.fd.pin) mapaNevoaPinta(w, MAPA.fd.b);
    MAPA.fd.b = w;
    desenhaMapaNevoa();
    return;
  }
  if (MAPA.pinch && MAPA.ptr.size === 2 && !MAPA.trava) {
    const [a, b] = [...MAPA.ptr.values()],
      d = Math.hypot(a.x - b.x, a.y - b.y),
      r = $('#mapa').getBoundingClientRect();
    if (MAPA.pinch.d > 0) zoomNoPonto(d / MAPA.pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    MAPA.pinch.d = d;
    return;
  }
  if (MAPA.drag) {
    const t = MAPA.toks.get(MAPA.drag.id);
    if (!t) return;
    if (MAPA.drag.bloq) return;
    if (longe && !MAPA.drag.moved) {
      if (!podeAndar(t)) {
        MAPA.drag.bloq = true;
        return;
      }
      const R_ = alcanceDoMovimento(t);
      if (R_ < 1) {
        MAPA.drag.bloq = true;
        const V = deslocamentoDe(t);
        avisaNaMesa(
          V.v
            ? '👣 Movimento esgotado neste turno.' +
                (temAcaoSobrando(economiaDe(t)) ? ' Use 🏃 Disparada para andar mais.' : '') +
                (SESSAO.souMestre ? ' Para mover livre, desligue 🔒 Limites no painel.' : '')
            : '👣 ' + infoDoToken(t).nome + ' está ' + V.mot + ' e não pode se mover.'
        );
        return;
      }
      MAPA.drag.r = R_;
      MAPA.difT = zonas().some(o => o.dados.z.dif);
      caixaDeMovimento(MAPA.drag, t);
    }
    if (longe) MAPA.drag.moved = true;
    if (!MAPA.drag.moved) return;
    const w = pontoNoMapa(e.clientX, e.clientY);
    t.x = w.x + MAPA.drag.dx;
    t.y = w.y + MAPA.drag.dy;
    {
      const D = MAPA.drag;
      if (D.P.length > 1 && Math.hypot(t.x - D.x0, t.y - D.y0) < tamanhoDaCelula() * 0.35) arrastaLimpa();
      if (!D.q || Math.hypot(e.clientX - D.q[0], e.clientY - D.q[1]) > 6) {
        D.q = [e.clientX, e.clientY];
        clearTimeout(D.pt);
        D.pt = setTimeout(arrastaPonto, 450);
      }
      if (D.r !== undefined && isFinite(D.r)) {
        t.x = Math.max(D.sx - D.r, Math.min(D.sx + D.r, t.x));
        t.y = Math.max(D.sy - D.r, Math.min(D.sy + D.r, t.y));
        if (MAPA.difT) {
          const P = trechoDificil(t, { x0: D.sx, y0: D.sy, r: D.r }, t.x, t.y);
          t.x = P[0];
          t.y = P[1];
        }
      }
      if (muroSegura(t)) {
        const P = paredeCorta(t, D.sx, D.sy, t.x, t.y);
        t.x = P[0];
        t.y = P[1];
      }
      if (D.P.length > 1) desenhaMapaRegua();
    }
    posicionaToken(t);
    if (zonas().some(o => o.dados.z.em && o.dados.z.src === t.id)) desenhaMapaObjetos();
    const n = Date.now();
    if (n - MAPA.drag.last > 60) {
      MAPA.drag.last = n;
      mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
    }
    return;
  }
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg.b = pontoNoMapa(e.clientX, e.clientY);
    desenhaMapaRegua();
    const n = Date.now();
    if (!MAPA.rg.t || n - MAPA.rg.t > 80) {
      MAPA.rg.t = n;
      mandaParaMesa('rg', { u: usuarioLogado.id, n: meuApelido(), pts: MAPA.rg.pts, b: MAPA.rg.b });
    }
    return;
  }
  if (MAPA.pan) {
    if (longe) MAPA.tap = null;
    if (MAPA.trava && !MAPA.pan.forca) return;
    MAPA.vw.x = MAPA.pan.x + e.clientX - MAPA.pan.cx;
    MAPA.vw.y = MAPA.pan.y + e.clientY - MAPA.pan.cy;
    MAPA.vw.ok = true;
    aplicaVista();
  }
}
function mapaSolta(e) {
  if (MAPA.pan && MAPA.pan.forca) {
    MAPA.ptr.delete(e.pointerId);
    MAPA.pan = null;
    MAPA.tap = null;
    const mp = $('#mapa');
    if (mp) mp.classList.remove('panforca');
    return;
  }
  const p = MAPA.ptr.get(e.pointerId);
  MAPA.ptr.delete(e.pointerId);
  if (MAPA.ptr.size < 2) MAPA.pinch = null;
  if (MAPA.aoe && MAPA.aoe.arr) {
    MAPA.aoe.arr = false;
    return;
  }
  if (MAPA.sb) {
    const sb = MAPA.sb;
    MAPA.sb = null;
    if (e.type !== 'pointercancel') selecaoFecha(sb);
    desenhaSelecao();
    return;
  }
  if (MAPA.gd) {
    const g = MAPA.gd;
    MAPA.gd = null;
    if (g.moved) selecaoSoltar(g, e.type === 'pointercancel');
    return;
  }
  if (MAPA.fd) {
    const d = MAPA.fd;
    MAPA.fd = null;
    if (e.type !== 'pointercancel') {
      if (!d.pin) mapaNevoaRetangulo(d.a, d.b);
      mapaNevoaSalva();
    }
    desenhaMapaNevoa();
    desenhaMapaTokens();
    return;
  }
  if (MAPA.drag) {
    mapaArrastaFim(e.type === 'pointercancel');
    return;
  }
  clearTimeout(MAPA.lp);
  if (MAPA.wd) {
    if (e.type === 'pointercancel') {
      MAPA.wd = null;
      desenhaMapaMuros();
    } else muroSolta();
    return;
  }
  if (MAPA.dd) {
    const d = MAPA.dd;
    MAPA.dd = null;
    if (e.type !== 'pointercancel' && !d.bor) desCria(d);
    desenhaMapaObjetos();
    return;
  }
  if (MAPA.ad) {
    const d = MAPA.ad;
    MAPA.ad = null;
    if (e.type !== 'pointercancel' && Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) > tamanhoDaCelula() * 0.4) mapaAreaCria(d);
    desenhaMapaObjetos();
    return;
  }
  if (MAPA.rg && !MAPA.rg.fim) {
    MAPA.rg.fim = true;
    desenhaMapaRegua();
    mandaParaMesa('rg', { u: usuarioLogado.id, n: meuApelido(), pts: MAPA.rg.pts, b: MAPA.rg.b });
    return;
  }
  if (MAPA.pan) {
    MAPA.pan = null;
    if (MAPA.tap !== null && p && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) <= 5) {
      if (MAPA.tap && alvoDuplo(MAPA.tap)) {
        MAPA.tap = null;
        return;
      }
      MAPA.sel = MAPA.tap || null;
      MAPA.selO = MAPA.sel ? null : mapaAreaEm(pontoNoMapa(e.clientX, e.clientY));
      MAPA.selH = '';
      desenhaMapaTokens();
    }
    MAPA.tap = null;
  }
}
function alvoDuplo(id) {
  const now = Date.now(),
    L = MAPA.lastTap;
  if (L && L.id === id && now - L.ts < 400) {
    MAPA.lastTap = null;
    const t = MAPA.toks.get(id);
    if (!t) return true;
    const s = new Set(MAPA.alvos),
      on = !s.has(id);
    on ? s.add(id) : s.delete(id);
    marcaAlvos([...s]);
    MAPA.sel = id;
    MAPA.selO = null;
    MAPA.selH = '';
    desenhaMapaTokens();
    desenhaPainelDoToken();
    try {
      numeroFlutuante(id, on ? '🎯 Alvo' : '✕ Alvo', on ? '#f59e0b' : '#9ca3af');
    } catch (e) {}
    return true;
  }
  MAPA.lastTap = { id, ts: now };
  return false;
}
async function mapaArrastaFim(cancel) {
  const d = MAPA.drag;
  MAPA.drag = null;
  caixaDeMovimento(null);
  if (!d) return;
  clearTimeout(d.pt);
  d.P = d.P || [[d.x0, d.y0]];
  d.sx ??= d.x0;
  d.sy ??= d.y0;
  if (d.P.length > 1) desenhaMapaRegua();
  const t = MAPA.toks.get(d.id);
  document.querySelectorAll('.tok.arr').forEach(x => x.classList.remove('arr'));
  if (!t) return;
  if (!d.moved) {
    const q = d.o || t.id;
    if (alvoDuplo(q)) return;
    MAPA.sel = MAPA.sel === q ? null : q;
    desenhaMapaTokens();
    return;
  }
  {
    const m = montariaDe(t);
    if (m) {
      t.x = m.x;
      t.y = m.y;
      posicionaToken(t);
      mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
      if (!cancel) {
        avisaNaMesa('♞ ' + infoDoToken(t).nome + ' está montado: mova a montaria (' + nomeVisto(m) + ') ou desmonte.');
        MAPA.sel = m.id;
        desenhaMapaTokens();
      }
      return;
    }
  }
  if (cancel) {
    t.x = d.x0;
    t.y = d.y0;
    posicionaToken(t);
    mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
    return;
  }
  t.x = Math.max(0, Math.min(larguraDoMapa(), t.x));
  t.y = Math.max(0, Math.min(alturaDoMapa(), t.y));
  encaixaNaGrade(t);
  if (muroSegura(t)) {
    const q = paredeCorta(t, d.sx, d.sy, t.x, t.y);
    t.x = q[0];
    t.y = q[1];
  }
  const tg = passagemDestino(t),
    S_ = movimentoSegundos(t, d.x0, d.y0, d.P);
  if (!movimentoConta(t, d.x0, d.y0, d.P)) return;
  zonaAnda(t, S_);
  if (tg) {
    t.x = tg.x;
    t.y = tg.y;
    encaixaNaGrade(t);
    if ((tg.and || '') !== andarDe(t)) salvaDadosDoToken(t, { and: tg.and || undefined });
  }
  posicionaToken(t);
  mandaParaMesa('mv', { id: t.id, x: t.x, y: t.y });
  if (tg) {
    numeroFlutuante(t.id, '🌀 ' + (tg.n || 'Teleporte'), '#a855f7');
    mandaParaMesa('fx', { tok: t.id, txt: '🌀 ' + (tg.n || 'Teleporte'), cor: '#a855f7' });
    if (MAPA.sel === t.id) desenhaPainelDoToken();
  }
  const r = await gravaColunasDoToken(t.id, { x: t.x, y: t.y, atualizado: new Date().toISOString() });
  if (r && r.error) {
    avisaNaMesa('Não foi possível mover o token: ' + r.error.message);
    carregaTokens();
  }
}
