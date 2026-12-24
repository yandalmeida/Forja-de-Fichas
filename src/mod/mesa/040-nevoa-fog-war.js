/* ---- névoa (fog of war) ---- */
function mapaNevoaGeometria() {
  const c = tamanhoDaCelula(),
    g = gradeDoMapa(),
    w = larguraDoMapa(),
    h = alturaDoMapa();
  let x0 = (((+g.ox || 0) % c) + c) % c,
    y0 = (((+g.oy || 0) % c) + c) % c;
  if (x0 > 0) x0 -= c;
  if (y0 > 0) y0 -= c;
  return { c, x0, y0, cols: Math.ceil((w - x0) / c), rows: Math.ceil((h - y0) / c) };
}
function leNevoa(s) {
  MAPA.fogS = s || '';
  const G = mapaNevoaGeometria();
  const p = String(s || '').split('|');
  const on = p[0] === 'f1' && p[6] === '1';
  let bits = new Uint8Array(G.cols * G.rows);
  if (p[0] === 'f1' && +p[1] === G.c && +p[2] === G.x0 && +p[3] === G.y0 && +p[4] === G.cols && +p[5] === G.rows) {
    try {
      const b = atob(p[7] || '');
      for (let i = 0; i < bits.length; i++) bits[i] = (b.charCodeAt(i >> 3) >> (i & 7)) & 1;
    } catch (e) {}
  }
  MAPA.fog = { on, bits, ...G };
}
function mapaNevoaTexto() {
  const F = MAPA.fog;
  if (!F) return '';
  let b = '';
  for (let i = 0; i < F.bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) if (F.bits[i + j]) v |= 1 << j;
    b += String.fromCharCode(v);
  }
  return ['f1', F.c, F.x0, F.y0, F.cols, F.rows, F.on ? 1 : 0, btoa(b)].join('|');
}
function nevoaValida() {
  const G = mapaNevoaGeometria();
  if (!MAPA.fog || MAPA.fog.c !== G.c || MAPA.fog.x0 !== G.x0 || MAPA.fog.y0 !== G.y0 || MAPA.fog.cols !== G.cols || MAPA.fog.rows !== G.rows) {
    const on = !!(MAPA.fog && MAPA.fog.on);
    MAPA.fog = { on, bits: new Uint8Array(G.cols * G.rows), ...G };
  }
  return MAPA.fog;
}
function mapaNevoaCelula(x, y) {
  const F = MAPA.fog;
  if (!F) return -1;
  const i = Math.floor((x - F.x0) / F.c),
    j = Math.floor((y - F.y0) / F.c);
  if (i < 0 || j < 0 || i >= F.cols || j >= F.rows) return -1;
  return j * F.cols + i;
}
function nevoaTapa(x, y) {
  const F = MAPA.fog;
  if (!F || !F.on) return false;
  const k = mapaNevoaCelula(x, y);
  return k >= 0 && !F.bits[k];
}
function mapaNevoaPinta(w, prev) {
  const F = nevoaValida(),
    v = MAPA.fogFer.m === 'rev' ? 1 : 0,
    r = (+MAPA.fogFer.r || 1) - 1;
  const pts = [w];
  if (prev) {
    const n = Math.ceil(Math.hypot(w.x - prev.x, w.y - prev.y) / (F.c / 3));
    for (let k = 1; k < n; k++) pts.push({ x: prev.x + ((w.x - prev.x) * k) / n, y: prev.y + ((w.y - prev.y) * k) / n });
  }
  pts.forEach(p => {
    const i = Math.floor((p.x - F.x0) / F.c),
      j = Math.floor((p.y - F.y0) / F.c);
    for (let a = i - r; a <= i + r; a++) for (let b = j - r; b <= j + r; b++) if (a >= 0 && b >= 0 && a < F.cols && b < F.rows) F.bits[b * F.cols + a] = v;
  });
}
function mapaNevoaRetangulo(A, B) {
  const F = nevoaValida(),
    v = MAPA.fogFer.m === 'rev' ? 1 : 0;
  const i0 = Math.max(0, Math.floor((Math.min(A.x, B.x) - F.x0) / F.c)),
    i1 = Math.min(F.cols - 1, Math.floor((Math.max(A.x, B.x) - F.x0) / F.c)),
    j0 = Math.max(0, Math.floor((Math.min(A.y, B.y) - F.y0) / F.c)),
    j1 = Math.min(F.rows - 1, Math.floor((Math.max(A.y, B.y) - F.y0) / F.c));
  for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) F.bits[b * F.cols + a] = v;
}
function desenhaMapaNevoa() {
  const cv = $('#mapaFog');
  if (!cv) return;
  const w = larguraDoMapa(),
    h = alturaDoMapa();
  if (cv.width !== w) cv.width = w;
  if (cv.height !== h) cv.height = h;
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  const x = cv.getContext('2d');
  x.clearRect(0, 0, w, h);
  const F = MAPA.fog;
  if (!F || !F.on) {
    cv.hidden = true;
    return;
  }
  cv.hidden = false;
  const M = SESSAO && SESSAO.souMestre;
  x.fillStyle = M ? 'rgba(20,16,30,.55)' : '#0b0a0d';
  x.fillRect(0, 0, w, h);
  for (let j = 0; j < F.rows; j++) for (let i = 0; i < F.cols; i++) if (F.bits[j * F.cols + i]) x.clearRect(F.x0 + i * F.c, F.y0 + j * F.c, F.c, F.c);
  if (M && MAPA.fd && !MAPA.fd.pin) {
    const A = MAPA.fd.a,
      B = MAPA.fd.b;
    x.strokeStyle = MAPA.fogFer.m === 'rev' ? '#f5c542' : '#7dd3fc';
    x.lineWidth = 3 / (MAPA.vw.z || 1);
    x.setLineDash([10, 6]);
    x.strokeRect(Math.min(A.x, B.x), Math.min(A.y, B.y), Math.abs(B.x - A.x), Math.abs(B.y - A.y));
    x.setLineDash([]);
  }
}
let relogioDaNevoa = null;
function mapaNevoaSalva() {
  clearTimeout(relogioDaNevoa);
  relogioDaNevoa = setTimeout(async () => {
    if (!SESSAO || !SESSAO.souMestre) return;
    const s = mapaNevoaTexto(),
      now = Date.now();
    MAPA.fogS = s;
    mandaParaMesa('fog', { s });
    if (MAPA.and) {
      const o = OBJETOS_DA_MESA.m.get(MAPA.and);
      if (o) await gravaAndar({ id: o.id, dados: { ...o.dados, fog: s } });
      return;
    }
    MAPA.fogB = s;
    let r;
    if (MAPA.meta && !MAPA.meta.local) r = await SUPABASE.from('sessao_mapa').update({ fog: s, v: now }).eq('sessao', SESSAO.id);
    else {
      r = await SUPABASE.from('sessao_mapa').upsert({
        sessao: SESSAO.id,
        img: null,
        w: larguraDoMapa(),
        h: alturaDoMapa(),
        grade: gradeDoMapa(),
        v: now,
        iv: 0,
        fog: s
      });
      if (r && !r.error) {
        MAPA.meta = { ...(MAPA.meta || {}), w: larguraDoMapa(), h: alturaDoMapa(), grade: gradeDoMapa(), v: now, iv: 0 };
        delete MAPA.meta.local;
      }
    }
    if (r && r.error) {
      if (/fog|column/i.test(r.error.message || '')) {
        MAPA.v2 = false;
        avisaNaMesa('Para usar a névoa, rode o arquivo supabase_mapa2.sql no Supabase.');
      } else avisaNaMesa('Não foi possível salvar a névoa: ' + r.error.message);
      return;
    }
    if (MAPA.meta) MAPA.meta.v = now;
  }, 350);
}
function mapaNevoaCaixaHTML() {
  const F = MAPA.fog,
    f = MAPA.fogFer;
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center">
 <label class="row" style="gap:8px;cursor:pointer;margin:0">` +
    `<input type="checkbox" data-a="mpfogon"${F && F.on ? ' checked' : ''} style="width:20px;min-height:20px"> <b>Névoa ativa</b>` +
    `</label>
 <div class="seg" style="width:auto"><button data-a="mpfogf" data-k="m" data-v="rev" class="${f.m === 'rev' ? 'on' : ''}">Revelar</button>` +
    `<button data-a="mpfogf" data-k="m" data-v="esc" class="${f.m === 'esc' ? 'on' : ''}">Esconder</button>` +
    `</div>
 <div class="seg" style="width:auto"><button data-a="mpfogf" data-k="f" data-v="pin" class="${f.f === 'pin' ? 'on' : ''}">Pincel</button>` +
    `<button data-a="mpfogf" data-k="f" data-v="ret" class="${f.f === 'ret' ? 'on' : ''}">Retângulo</button>` +
    (`</div>
 ` +
      (f.f === 'pin'
        ? `<div class="seg" style="width:auto" aria-label="Tamanho do pincel">` +
          [1, 2, 3]
            .map(
              n =>
                `<button data-a="mpfogf" data-k="r" data-v="${n}" class="${+f.r === n ? 'on' : ''}">${n === 1 ? '1 quadrado' : n === 2 ? '3×3' : '5×5'}</button>`
            )
            .join('') +
          `</div>`
        : '') +
      `
` +
      ` <span style="flex:1">`) +
    (`</span><button class="btn sm ghost" data-a="mpfogtudo" data-v="1">Revelar tudo</button><button class="btn sm ghost" data-a="mpfogtudo"` +
      ` data-v="0">Esconder tudo</button>`) +
    (`<button class="btn sm pri" data-a="mpfog">Pronto</button></div>
 <p class="mute" style="font-size:13px;margin:8px 0 0">Com a névoa aberta,` +
      ` arrastar no mapa pinta a névoa em vez de mover a visão. Você vê a névoa transparente; os jogadores veem preto, e tokens dentro dela` +
      ` somem para eles. Salva sozinho.</p>`) +
    `</div>`
  );
}
async function trocaImagemDoToken(tk, u) {
  MAPA.imgs[tk.id] = u || '';
  desenhaMapaTokens();
  mandaParaMesa('dd', { id: tk.id, d: tk.dados || {}, i1: u || '' });
  const r = await SUPABASE.from('sessao_tokens')
    .update({ img: u || null })
    .eq('id', tk.id);
  if (r && r.error) avisaNaMesa('Não foi possível trocar a imagem: ' + r.error.message);
}
/* depois de uma gravação minha, ignora por instantes as cópias antigas que ainda chegam do banco */
/* ---- sincronia dos tokens ----
   GRAVACOES_PENDENTES guarda, por um instante, o que acabou de mudar (aqui ou por aviso de outra pessoa). O eco do banco pode ser mais velho que isso e não pode desfazer.
   c = colunas (x, y, tam…), d = chaves de dados; n = gravações em andamento, t = hora da última mudança */
const GRAVACOES_PENDENTES = new Map(),
  ESPERA_DA_GRAVACAO = 1500;
const gravacoesDe = id => {
  let o = GRAVACOES_PENDENTES.get(id);
  if (!o) GRAVACOES_PENDENTES.set(id, (o = { c: {}, d: {} }));
  return o;
};
const gravacaoRecente = e => !!e && (e.n > 0 || Date.now() - e.t < ESPERA_DA_GRAVACAO);
function marcaGravacao(id, g, obj, meu) {
  const o = gravacoesDe(id)[g];
  for (const k in obj) {
    const e = (o[k] = o[k] || { n: 0 });
    e.v = obj[k];
    e.t = Date.now();
    if (meu) e.n++;
  }
}
function gravacaoSolta(id, g, ks) {
  const o = gravacoesDe(id)[g];
  ks.forEach(k => {
    const e = o[k];
    if (e) {
      e.n = Math.max(0, e.n - 1);
      e.t = Date.now();
    }
  });
}
let relogioDasGravacoes = 0;
const gravacaoConfere = () => {
  clearTimeout(relogioDasGravacoes);
  relogioDasGravacoes = setTimeout(() => {
    if (SESSAO && !MAPA.off) carregaTokens();
  }, ESPERA_DA_GRAVACAO + 300);
};
const iguaisEmJson = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
/* junta uma linha do banco no token, sempre no mesmo objeto, para ninguém ficar com uma cópia velha na mão */
function tokenRecebe(row) {
  const a = MAPA.toks.get(row.id) || {},
    O = GRAVACOES_PENDENTES.get(row.id),
    arr = MAPA.drag && MAPA.drag.id === row.id;
  let dif = false;
  for (const k in row) {
    if (k === 'dados') continue;
    const e = O && O.c[k];
    if (arr && (k === 'x' || k === 'y')) continue;
    if (gravacaoRecente(e)) {
      if (e.v !== row[k]) dif = true;
      continue;
    }
    a[k] = row[k];
    guardaComoEstava(row.id, { [k]: row[k] });
  }
  if (row.dados !== undefined) {
    const d = { ...(row.dados || {}) };
    if (O)
      for (const k in O.d) {
        const e = O.d[k];
        if (!gravacaoRecente(e)) continue;
        if (!iguaisEmJson(e.v, d[k])) dif = true;
        if (e.v === undefined) delete d[k];
        else d[k] = e.v;
      }
    a.dados = d;
  }
  MAPA.toks.set(row.id, a);
  if (dif) gravacaoConfere();
  return a;
}
/* grava colunas do token (posição, tamanho, oculto…) */
async function gravaColunasDoToken(id, cols) {
  const ks = Object.keys(cols);
  desfazerMarca(id, 'c', DESFAZER_DO_MESTRE.com.get(id) || {}, cols);
  guardaComoEstava(id, cols);
  marcaGravacao(id, 'c', cols, true);
  try {
    return await SUPABASE.from('sessao_tokens').update(cols).eq('id', id);
  } finally {
    gravacaoSolta(id, 'c', ks);
  }
}
/* aplica só as chaves mudadas; undefined apaga */
function mudaDadosDoToken(t, p) {
  const d = { ...(t.dados || {}) };
  for (const k in p) {
    if (p[k] === undefined) delete d[k];
    else d[k] = p[k];
  }
  t.dados = d;
}
/* grava só as chaves mudadas: com a função token_dados no banco, duas pessoas mudando o mesmo token não se apagam. Sem ela, grava o conjunto todo, como antes */
async function tokenGravaDados(t, patch, extra) {
  const q = c => SUPABASE.from('sessao_tokens').update(c).eq('id', t.id),
    i2 = extra && extra.i2 !== undefined ? { img2: extra.i2 } : null;
  if (!MAPA.semRpc) {
    const p = {},
      rm = [];
    for (const k in patch) {
      if (patch[k] === undefined) rm.push(k);
      else p[k] = patch[k];
    }
    const r = await SUPABASE.rpc('token_dados', { p_id: t.id, p_patch: p, p_tira: rm });
    if (!r.error) return i2 ? q(i2) : r;
    if (!/token_dados|PGRST202|schema cache/i.test((r.error.code || '') + ' ' + (r.error.message || ''))) return r;
    MAPA.semRpc = true;
  }
  return q({ dados: t.dados, ...(i2 || {}) });
}
async function salvaDadosDoToken(t, patch, extra) {
  const id = t.id,
    ks = Object.keys(patch),
    vivo = MAPA.toks.get(id);
  desfazerMarca(id, 'd', { ...((vivo || t).dados || {}) }, patch);
  mudaDadosDoToken(t, patch);
  if (vivo && vivo !== t) mudaDadosDoToken(vivo, patch);
  marcaGravacao(id, 'd', patch, true);
  desenhaMapaTokens();
  setTimeout(() => {
    MAPA.selH = '';
    desenhaPainelDoToken();
  }, 0);
  {
    const p = {},
      rm = [];
    ks.forEach(k => (patch[k] === undefined ? rm.push(k) : (p[k] = patch[k])));
    mandaParaMesa('dd', { id, p, rm, d: (vivo || t).dados, ...(extra || {}) });
  }
  MAPA.dq = MAPA.dq || {};
  const r = await (MAPA.dq[id] = (MAPA.dq[id] || Promise.resolve())
    .catch(() => {})
    .then(() => tokenGravaDados(MAPA.toks.get(id) || t, patch, extra))
    .finally(() => gravacaoSolta(id, 'd', ks)));
  if (r && r.error)
    avisaNaMesa(
      /dados|img2|column/i.test(r.error.message || '')
        ? 'Rode o arquivo supabase_mapa2.sql no Supabase para usar PV, condições e formas nos tokens.'
        : 'Não foi possível salvar o token: ' + r.error.message
    );
}
/* ---------- desfazer do mestre ----------
   Cada entrada junta o que mudou num mesmo instante: it = chaves de token (antes a, depois d), pc = dano ou cura em personagem, ini = virada de turno, objs = pedidos criados */
const desfazerDoMestreLigado = () => {
  if (!SESSAO || !SESSAO.souMestre || DESFAZER_DO_MESTRE.mudo) return false;
  if (DESFAZER_DO_MESTRE.sid !== SESSAO.id) {
    DESFAZER_DO_MESTRE.sid = SESSAO.id;
    DESFAZER_DO_MESTRE.L = [];
    DESFAZER_DO_MESTRE.g = null;
  }
  return true;
};
const desenhaDesfazerDoMestre = () => {
  clearTimeout(DESFAZER_DO_MESTRE.rt);
  DESFAZER_DO_MESTRE.rt = setTimeout(() => {
    if (SESSAO) {
      desenhaIniciativa();
      if (MAPA.grp === 'cmb') desenhaBarraDaMesa();
    }
  }, 60);
};
function entradaDeDesfazer(novo) {
  const now = Date.now(),
    u = DESFAZER_DO_MESTRE.L[DESFAZER_DO_MESTRE.L.length - 1];
  if (!novo) {
    if (DESFAZER_DO_MESTRE.g) return DESFAZER_DO_MESTRE.g;
    if (u && !u.ini && now - u.t < 350 && now - u.h < 1500) {
      u.t = now;
      return u;
    }
  }
  const e = { id: uid(), h: now, t: now, it: [], pc: [], objs: [] };
  DESFAZER_DO_MESTRE.L.push(e);
  if (DESFAZER_DO_MESTRE.L.length > DESFAZER_MAX) DESFAZER_DO_MESTRE.L.shift();
  desenhaDesfazerDoMestre();
  return e;
}
function desfazerMarca(id, g, antes, depois) {
  if (!desfazerDoMestreLigado()) return;
  if (g === 'd' && DESFAZER_DO_MESTRE.g && DESFAZER_DO_MESTRE.g.foto && DESFAZER_DO_MESTRE.g.foto.has(id)) antes = DESFAZER_DO_MESTRE.g.foto.get(id);
  const mud = Object.keys(depois).filter(k => k !== 'zt' && k !== 'atualizado' && !iguaisEmJson(antes[k], depois[k]) && !(g === 'c' && antes[k] === undefined));
  if (!mud.length) return;
  const E_ = entradaDeDesfazer(),
    t = MAPA.toks.get(id),
    nm = t ? infoDoToken(t).nome : 'Token';
  mud.forEach(k => {
    const x = E_.it.find(i => i.id === id && i.g === g && i.k === k);
    if (x) x.d = copiaFunda(depois[k]);
    else E_.it.push({ id, g, k, nm, a: copiaFunda(antes[k]), d: copiaFunda(depois[k]) });
  });
}
const guardaComoEstava = (id, c) => {
  const o = DESFAZER_DO_MESTRE.com.get(id) || {};
  ['x', 'y', 'tam', 'oculto'].forEach(k => {
    if (c[k] !== undefined) o[k] = c[k];
  });
  DESFAZER_DO_MESTRE.com.set(id, o);
};
function anotaDanoNoPersonagem(p) {
  if (!desfazerDoMestreLigado() || (p.oid && DESFAZER_DO_MESTRE.vi.has(p.oid))) return;
  if (p.oid) DESFAZER_DO_MESTRE.vi.add(p.oid);
  entradaDeDesfazer().pc.push(p);
}
/* valor a gravar quando outra pessoa já mexeu de novo: PV por diferença, listas por item; o resto fica como está */
function desfazerTres(k, alvo, de, cur, max) {
  if (iguaisEmJson(cur, de)) return [true, alvo];
  if ((k === 'hp' || k === 'temp') && [alvo, de, cur].every(v => v === undefined || isFinite(v)))
    return [true, Math.max(0, Math.min(k === 'hp' && +max ? +max : 99999, (+cur || 0) + (+alvo || 0) - (+de || 0)))];
  if (k === 'cond' || k === 'efs') {
    const K = v => (k === 'efs' ? v.id : v),
      A_ = alvo || [],
      D_ = de || [],
      C_ = cur || [],
      ka = A_.map(K),
      kd = D_.map(K),
      L = C_.filter(v => !(kd.includes(K(v)) && !ka.includes(K(v)))),
      kl = L.map(K);
    A_.forEach(v => {
      if (!kd.includes(K(v)) && !kl.includes(K(v))) L.push(v);
    });
    return [true, L.length || k === 'cond' ? L : undefined];
  }
  return [false];
}
/* volta = true desfaz, false refaz; devolve o que não deu para mexer */
function desfazerAplica(E_, volta) {
  const perd = new Set();
  DESFAZER_DO_MESTRE.mudo++;
  try {
    const ids = [...new Set(E_.it.map(i => i.id))];
    ids.forEach(id => {
      const t = MAPA.toks.get(id),
        L = E_.it.filter(i => i.id === id);
      if (!t) {
        perd.add(L[0].nm);
        return;
      }
      const p = {},
        c = {};
      L.forEach(i => {
        const alvo = copiaFunda(volta ? i.a : i.d),
          de = volta ? i.d : i.a;
        if (i.g === 'd') {
          const r = desfazerTres(i.k, alvo, de, (t.dados || {})[i.k], (t.dados || {}).max);
          if (r[0]) p[i.k] = r[1];
        } else {
          const cur = t[i.k];
          if (typeof cur === 'number' ? Math.abs(cur - de) < 1 : cur === de) c[i.k] = alvo;
          else perd.add(i.nm + ' (mudou depois)');
        }
      });
      if ('x' in c !== 'y' in c && L.some(i => i.g === 'c' && i.k === ('x' in c ? 'y' : 'x'))) {
        delete c.x;
        delete c.y;
      }
      if (Object.keys(c).length) {
        Object.assign(t, c);
        gravaColunasDoToken(id, { ...c, atualizado: new Date().toISOString() });
        if ('x' in c || 'y' in c) {
          posicionaToken(t);
          mandaParaMesa('mv', { id, x: t.x, y: t.y });
        }
      }
      if (Object.keys(p).length) salvaDadosDoToken(t, p);
    });
    if (E_.ini && objetoDaIniciativa()) {
      const I = objetoDaIniciativa(),
        v = volta ? E_.ini.a : E_.ini.d;
      if (v && I.dados.on && I.dados.cid === v.cid) gravaObjeto({ ...I, dados: copiaFunda(v) });
      else perd.add('turno');
    }
    if (volta) {
      const vivos = E_.objs.filter(id => OBJETOS_DA_MESA.m.has(id));
      if (vivos.length) apagaObjetos(vivos);
      E_.pc.forEach(x => {
        if (x.own) desfazerFicha(x.own);
        else {
          apagaObjetos(x.oid);
          gravaObjeto({ id: 'dz' + uid(), tipo: 'desf', dados: { ref: x.oid, tok: x.tok, mb: x.mb, ts: Date.now() } });
        }
      });
    }
  } finally {
    DESFAZER_DO_MESTRE.mudo--;
  }
  desenhaMapaTokens();
  return [...perd];
}
function desfazerJanela() {
  const L = SESSAO && SESSAO.souMestre && DESFAZER_DO_MESTRE.sid === SESSAO.id ? [...DESFAZER_DO_MESTRE.L].reverse() : [];
  abreJanela(
    `<h3>🕘 Últimas mudanças</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Da mais nova para a mais antiga. Desfazer uma antiga` +
      ` desfaz também as que vieram depois dela.</p>` +
      (`<div class="cfgl" style="max-height:55vh;overflow:auto">` +
        (L.map(
          (E_, i) =>
            `<button class="cfgi" data-a="dsfate" data-v="${i + 1}"><b>${esc(desfazerTexto(E_))}</b><i>` +
            `${new Date(E_.h).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</i>` +
            `<small>${i ? 'Desfazer estas ' + (i + 1) : 'Desfazer só esta'}</small></button>`
        ).join('') || '<p class="mute">Nenhuma mudança nesta sessão ainda.</p>') +
        `</div>`) +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
  );
}
/* no app do jogador: guarda como a ficha estava em volta de cada dano recebido, para poder voltar */
const chaveDosDesenhosDoMestre = () => 'forja.dnl.' + (SESSAO ? SESSAO.id : ''),
  leDesenhosDoMestre = () => {
    try {
      return JSON.parse(localStorage.getItem(chaveDosDesenhosDoMestre()) || '[]') || [];
    } catch (e) {
      return [];
    }
  };
const fichaFoto = f => ({ at: +(f.pv || {}).atual || 0, te: +(f.pv || {}).temp || 0, mo: copiaFunda(f.morte || { s: 0, f: 0 }), co: f.conc || '' });
function guardaDesenhosDoMestre(ref, a, d) {
  try {
    localStorage.setItem(chaveDosDesenhosDoMestre(), JSON.stringify(leDesenhosDoMestre().concat([{ ref, a, d }]).slice(-40)));
  } catch (e) {}
}
function desfazerFicha(S_) {
  HISTORICO_DA_FICHA.mudo++;
  try {
    desfazerFicha0(S_);
  } finally {
    HISTORICO_DA_FICHA.mudo--;
  }
}
function desfazerFicha0(S_) {
  const f = minhaFicha();
  if (!f) return;
  const { a, d } = S_;
  if (ehCpr(f)) {
    const mx = cpCalcula(f).pv;
    f.pv = f.pv || { atual: mx, temp: 0 };
    f.pv.atual = Math.min(mx, (+f.pv.atual || 0) + a.at - d.at);
    salvaFicha(f);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m) m.ficha = clone(f);
    if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
    desenhaMapaTokens();
    return;
  }
  const c = calcula(f);
  f.pv = f.pv || { atual: c.pv, temp: 0 };
  const p0 = +f.pv.atual || 0;
  f.pv.atual = Math.max(0, Math.min(c.pv, p0 + a.at - d.at));
  f.pv.temp = Math.max(0, (+f.pv.temp || 0) + a.te - d.te);
  if (f.pv.atual > 0) f.morte = { s: 0, f: 0 };
  else if (iguaisEmJson(f.morte, d.mo)) f.morte = copiaFunda(a.mo);
  if ((f.conc || '') === d.co) f.conc = a.co;
  salvaFicha(f);
  const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (m) m.ficha = clone(f);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
  desenhaMapaTokens();
  mostraRolagem({
    label: SESSAO.souMestre ? 'Desfeito' : 'O mestre desfez uma mudança',
    total: '↶',
    det: `${esc(f.nome || '')}: ${f.pv.atual}/${c.pv} PV${f.pv.temp ? ' (+' + f.pv.temp + ' temp.)' : ''}`
  });
}
function resolveDesfeitos() {
  const M = SESSAO.souMestre,
    fe = jaResolvidos(),
    agora = Date.now();
  [...OBJETOS_DA_MESA.m.values()]
    .filter(o => o.tipo === 'desf' && o.dados)
    .forEach(o => {
      const d = o.dados;
      if (M && agora - (+d.ts || 0) > 24 * 3600 * 1000) {
        apagaObjetos(o.id);
        return;
      }
      if (fe.has(o.id) || d.mb !== usuarioLogado.id || !minhaFicha()) return;
      marcaResolvido(o.id);
      const it = leRolagensPedidas().find(x => x.ref === d.ref);
      if (it) {
        const r = $('#rcm');
        if (r && r.dataset.id === it.id) fechaJanela();
        tiraPedido(it);
        avisaNaMesa('↶ O mestre desfez o dano.');
        return;
      }
      if (!fe.has(d.ref)) {
        marcaResolvido(d.ref);
        return;
      }
      const S_ = leDesenhosDoMestre().find(x => x.ref === d.ref);
      if (S_) desfazerFicha(S_);
    });
}
function mapaImersivo(on) {
  if (!!MAPA.cheio === !!on) return;
  MAPA.cheio = !!on;
  const w = $('#mapaWrap');
  if (w) w.classList.toggle('mpcheio', MAPA.cheio);
  document.body.classList.toggle('semrolar', MAPA.cheio);
  document.body.classList.toggle('imersivo', MAPA.cheio);
  try {
    if (on && !document.fullscreenElement && document.documentElement.requestFullscreen)
      document.documentElement
        .requestFullscreen()
        .then(() => {
          MAPA.fsApi = true;
        })
        .catch(() => {});
    else if (!on && document.fullscreenElement && MAPA.fsApi) {
      MAPA.fsApi = false;
      document.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
  desenhaBarraDaMesa();
  MAPA.vw.ok = false;
  setTimeout(enquadraMapa, 60);
  setTimeout(enquadraMapa, 400);
}
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && MAPA.fsApi) {
    MAPA.fsApi = false;
    if (MAPA.cheio) mapaImersivo(false);
  }
});
window.addEventListener('resize', () => {
  if (typeof posicionaPainelDoToken === 'function') posicionaPainelDoToken();
});
document.addEventListener(
  'toggle',
  e => {
    if (e.target.classList && e.target.classList.contains('redd')) window._redOpen = e.target.open;
    if (e.target.classList && e.target.classList.contains('defd')) window._defOpen = e.target.open;
    if (e.target.classList && e.target.classList.contains('mpmais')) {
      MAPA.selMais = e.target.open;
      requestAnimationFrame(posicionaPainelDoToken);
    }
  },
  true
);
document.addEventListener('keydown', e => {
  if (
    (e.ctrlKey || e.metaKey) &&
    !e.shiftKey &&
    !e.altKey &&
    String(e.key).toLowerCase() === 'z' &&
    SESSAO &&
    view === 'sessao' &&
    abaDaSessao === 'mapa' &&
    !$('#modalroot').innerHTML &&
    !(e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))
  ) {
    e.preventDefault();
    act.dsfvai();
    return;
  }
  if (
    (e.key === 'Delete' || e.key === 'Backspace') &&
    SESSAO &&
    view === 'sessao' &&
    !$('#modalroot').innerHTML &&
    !(e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))
  ) {
    const ids = MAPA.msel && MAPA.msel.size ? [...MAPA.msel].filter(k => k.startsWith('tk:')).map(k => k.slice(3)) : MAPA.sel ? [MAPA.sel] : [];
    if (ids.length) {
      e.preventDefault();
      if (MAPA.msel && MAPA.msel.size) {
        act.mselrm({ dataset: {} });
      } else tokenApagar(ids);
      return;
    }
  }
  if (e.key === 'Escape' && MAPA.msel && MAPA.msel.size && !$('#modalroot').innerHTML) {
    MAPA.msel = new Set();
    desenhaSelecao();
    return;
  }
  if (e.key === 'Escape' && MAPA.cheio && !$('#modalroot').innerHTML) mapaImersivo(false);
});

/* ---- objetos da mesa (sessao_objs): iniciativa, áreas... ---- */
/* o que quase não muda chega na hora pelo tempo real; a conferência de rotina só baixa tudo de novo a cada 5 minutos */
const TIPOS_QUE_FICAM = ['cand', 'muro', 'luz', 'tp', 'des', 'cena', 'dia', 'enc', 'andar'];
async function carregaObjetosDaMesa() {
  if (!SESSAO || OBJETOS_DA_MESA.off || OBJETOS_DA_MESA.busy) return;
  OBJETOS_DA_MESA.busy = true;
  const sid = SESSAO.id,
    leve = MAPA.rt && OBJETOS_DA_MESA.fullS === sid && Date.now() - (OBJETOS_DA_MESA.full || 0) < 300000;
  let r;
  try {
    const q = SUPABASE.from('sessao_objs').select('id,sessao,tipo,dono,oculto,dados').eq('sessao', sid);
    r = await (leve ? q.not('tipo', 'in', '(' + TIPOS_QUE_FICAM.join(',') + ')') : q);
  } catch (e) {
    OBJETOS_DA_MESA.busy = false;
    return;
  }
  OBJETOS_DA_MESA.busy = false;
  OBJETOS_DA_MESA.last = Date.now();
  if (!SESSAO) return;
  if (r.error) {
    if (/sessao_objs|relation|does not exist|schema cache/i.test(r.error.message || '')) {
      OBJETOS_DA_MESA.off = true;
      desenhaObjetos();
    }
    return;
  }
  const vis = new Set();
  (r.data || []).forEach(o => {
    if (objetoApagado(o.id)) return;
    vis.add(o.id);
    recebeObjetoDaMesa(o);
  });
  [...OBJETOS_DA_MESA.m.keys()].forEach(id => {
    if (!vis.has(id) && !movimentoVale(id) && !(leve && TIPOS_QUE_FICAM.includes((OBJETOS_DA_MESA.m.get(id) || {}).tipo))) OBJETOS_DA_MESA.m.delete(id);
  });
  if (!leve) {
    OBJETOS_DA_MESA.full = Date.now();
    OBJETOS_DA_MESA.fullS = sid;
  }
  desenhaObjetos();
}
function passaObjetosDaMesa() {
  if (!SESSAO || OBJETOS_DA_MESA.off) return;
  cpCombateResolve();
  reacaoMostra();
  ajudaSobra();
  concentracaoVigia();
  if (Date.now() - OBJETOS_DA_MESA.last > (MAPA.rt ? 15000 : 5000)) carregaObjetosDaMesa();
}
function desenhaObjetos() {
  OBJETOS_DA_MESA.ver = (OBJETOS_DA_MESA.ver || 0) + 1;
  if (MAPA.and) {
    const o = OBJETOS_DA_MESA.m.get(MAPA.and),
      s = o && (o.dados.fog || '');
    if (o && s !== (MAPA.fogS || '') && !(MAPA.fogAb && SESSAO.souMestre)) {
      leNevoa(s);
      desenhaMapaNevoa();
    }
  }
  desenhaDiario();
  if (SESSAO && !OBJETOS_DA_MESA.off) resolveDesfeitos();
  danoResolve();
  salvaguardaResolve();
  cpCombateResolve();
  efeitoSalvaguardaResolve();
  zonaSalvaguardaResolve();
  desenhaSalvaguardas();
  desenhaMapaObjetos();
  iniciativaFimResolve();
  condicaoResolve();
  desenhaIniciativa();
  saqueChecaNovo();
  somAplica();
  climaAplica();
  atualizaCalendario();
  if (view === 'sessao' && abaDaSessao === 'mapa') desenhaMapaTokens();
  iniciativaAnuncia();
  combateAnuncia();
}
function erroNoObjeto(e) {
  const ms = (e && e.message) || '';
  /* recusa de permissão (RLS) não é tabela faltando: não desliga a mesa */
  if ((e && e.code === '42501') || /row-level security|permission denied/i.test(ms)) {
    avisaNaMesa(
      '⚠ O banco não deixou gravar isso (permissão). ' +
        (SESSAO && SESSAO.souMestre ? '' : 'Peça ao mestre para conferir se o site está atualizado no Supabase.')
    );
    return;
  }
  if (/relation .*sessao_objs|sessao_objs.* does not exist|schema cache/i.test(ms)) {
    OBJETOS_DA_MESA.off = true;
    avisaNaMesa('Rode o arquivo supabase_mesa2.sql no Supabase para usar iniciativa, áreas e os outros ' + 'recursos novos da mesa.');
    desenhaObjetos();
  } else avisaNaMesa('Não foi possível salvar: ' + ((e && e.message) || e));
}
/* mesmo cuidado com os objetos: o eco atrasado do que eu acabei de gravar não volta a versão antiga */
const MOVIMENTOS = new Map(),
  movimentoVale = id => gravacaoRecente(MOVIMENTOS.get(id)),
  marcaMovimento = (id, meu) => {
    const e = MOVIMENTOS.get(id) || { n: 0 };
    e.t = Date.now();
    if (meu) e.n++;
    MOVIMENTOS.set(id, e);
  },
  movimentoSolta = id => {
    const e = MOVIMENTOS.get(id);
    if (e) {
      e.n = Math.max(0, e.n - 1);
      e.t = Date.now();
    }
  };
let relogioDosMovimentos = 0;
const movimentoConfere = () => {
  clearTimeout(relogioDosMovimentos);
  relogioDosMovimentos = setTimeout(() => {
    if (SESSAO && !OBJETOS_DA_MESA.off) carregaObjetosDaMesa();
  }, ESPERA_DA_GRAVACAO + 300);
};
function recebeObjetoDaMesa(o) {
  if (o.oculto && SESSAO && !SESSAO.souMestre && o.dono !== usuarioLogado.id) {
    OBJETOS_DA_MESA.m.delete(o.id);
    return;
  }
  const a = OBJETOS_DA_MESA.m.get(o.id);
  if (movimentoVale(o.id)) {
    if (!a || !iguaisEmJson(a.dados, o.dados) || !!a.oculto !== !!o.oculto) movimentoConfere();
    if (a) return;
  }
  OBJETOS_DA_MESA.m.set(o.id, o);
}
/* ---- desfazer do que a pessoa pôs, mudou ou apagou no mapa ----
   só entra o que ela fez por uma ferramenta: anotaDesfazer(rótulo, ação) */
function anotaDesfazer(rot, fn, junta) {
  const L = objetosParaDesfazer(),
    u = L[L.length - 1],
    E_ = junta && u && u.rot === rot && Date.now() - u.t < 1200 ? u : { rot, t: Date.now(), it: new Map() };
  DESFAZER_OBJETOS.g = E_;
  let r;
  try {
    r = fn();
  } finally {
    DESFAZER_OBJETOS.g = null;
  }
  if (E_.it.size) {
    E_.t = Date.now();
    if (E_ !== u) {
      L.push(E_);
      if (L.length > 40) L.shift();
    }
    desenhaDesfazer();
  }
  return r;
}
function anotaObjeto(id, dep) {
  if (!DESFAZER_OBJETOS.g) return;
  const a = OBJETOS_DA_MESA.m.get(id),
    x = DESFAZER_OBJETOS.g.it.get(id);
  if (x) x.d = dep ? copiaFunda(dep) : null;
  else DESFAZER_OBJETOS.g.it.set(id, { a: a ? copiaFunda(a) : null, d: dep ? copiaFunda(dep) : null });
}
const soOsDados = o => o && { dados: o.dados, oculto: !!o.oculto };
function aplicaObjetos(E_, volta) {
  MAPA.andN = 1;
  try {
    return aplicaObjetosAgora(E_, volta);
  } finally {
    MAPA.andN = 0;
  }
}
function aplicaObjetosAgora(E_, volta) {
  const fora = [];
  let pulou = 0;
  E_.it.forEach((x, id) => {
    const alvo = volta ? x.a : x.d,
      de = volta ? x.d : x.a,
      cur = OBJETOS_DA_MESA.m.get(id) || null;
    if (cur ? !de || !iguaisEmJson(soOsDados(cur), soOsDados(de)) : !!de) {
      pulou++;
      return;
    }
    if (alvo) gravaObjeto(copiaFunda(alvo));
    else fora.push(id);
  });
  if (fora.length) apagaObjetos(fora);
  if (MAPA.murLast && !OBJETOS_DA_MESA.m.has(MAPA.murLast)) MAPA.murLast = null;
  return pulou;
}
function desfazObjeto() {
  const L = objetosParaDesfazer(),
    E_ = L.pop();
  if (!E_) return false;
  const p = aplicaObjetos(E_, true);
  desenhaDesfazer();
  desfaz(
    '↶ Desfeito: ' + esc(E_.rot) + (p ? ' <small>(' + p + ' mudou depois e ficou como está)</small>' : ''),
    () => {
      aplicaObjetos(E_, false);
      E_.t = Date.now();
      objetosParaDesfazer().push(E_);
      desenhaDesfazer();
      avisaNaMesa('↷ Refeito.');
    },
    9000,
    'Refazer'
  );
  return true;
}
const avisaApagado = (n, um, varios) => {
  if (n) desfaz(n > 1 ? n + ' ' + varios : um, () => desfazObjeto());
};
async function gravaObjeto(o) {
  if (OBJETOS_DA_MESA.off) {
    erroNoObjeto({ message: 'sessao_objs' });
    return false;
  }
  if (MAPA.and && !MAPA.andN && !OBJETOS_DA_MESA.m.has(o.id) && TIPOS_POR_ANDAR.includes(o.tipo) && o.dados && o.dados.and === undefined)
    o.dados = { ...o.dados, and: MAPA.and };
  anotaObjeto(o.id, o);
  const ex = OBJETOS_DA_MESA.m.has(o.id);
  o.sessao = SESSAO.id;
  o.dono = o.dono || usuarioLogado.id;
  OBJETOS_DA_MESA.m.set(o.id, o);
  marcaMovimento(o.id, true);
  if (!ex && DESFAZER_DO_MESTRE.g && o.tipo === 'sv' && desfazerDoMestreLigado()) DESFAZER_DO_MESTRE.g.objs.push(o.id);
  desenhaObjetos();
  if (!o.oculto) mandaParaMesa('obj', { o });
  let r;
  try {
    r = ex
      ? await SUPABASE.from('sessao_objs').update({ dados: o.dados, oculto: !!o.oculto, atualizado: new Date().toISOString() }).eq('id', o.id)
      : await SUPABASE.from('sessao_objs').insert({ id: o.id, sessao: SESSAO.id, tipo: o.tipo, dono: o.dono, oculto: !!o.oculto, dados: o.dados });
  } finally {
    movimentoSolta(o.id);
  }
  if (r && r.error) {
    erroNoObjeto(r.error);
    return false;
  }
  return true;
}
const OBJETOS_APAGADOS = new Set(),
  objetoApagado = id => OBJETOS_APAGADOS.has(id),
  marcaApagado = id => {
    if (/^(sv|cn|dn|fimt-)/.test(String(id))) {
      OBJETOS_APAGADOS.add(id);
      if (OBJETOS_APAGADOS.size > 800) OBJETOS_APAGADOS.delete(OBJETOS_APAGADOS.values().next().value);
    }
  };
async function apagaObjetos(ids) {
  ids = [].concat(ids).filter(Boolean);
  if (!ids.length) return;
  ids.forEach(id => {
    if (OBJETOS_DA_MESA.m.has(id)) anotaObjeto(id, null);
  });
  ids.forEach(marcaApagado);
  ids.forEach(id => {
    MOVIMENTOS.delete(id);
    OBJETOS_DA_MESA.m.delete(id);
    mandaParaMesa('objdel', { id });
  });
  desenhaObjetos();
  const r = await SUPABASE.from('sessao_objs').delete().in('id', ids);
  if (r && r.error) erroNoObjeto(r.error);
}
const podeMexerNoObjeto = o => !!(SESSAO && o && (SESSAO.souMestre || o.dono === usuarioLogado.id));
const nickMembro = u => (membrosDaMesa.find(m => m.user_id === u) || {}).nick || (SESSAO && SESSAO.mestre === u ? 'Mestre' : 'Jogador');

/* ---- iniciativa ---- */
const iniciativaAberta = () => {
  const I = objetoDaIniciativa();
  return !!(I && I.dados && (I.dados.on || I.dados.prep));
};
/* ---- regras de turno ---- */
function nomeDeQuemEstaNaVez() {
  const I = objetoDaIniciativa(),
    e = I && I.dados && OBJETOS_DA_MESA.m.get(I.dados.vez);
  return e && e.dados ? e.dados.n || '?' : '?';
}
function podeAndar(t) {
  if (!SESSAO || SESSAO.souMestre || !combateTravado() || !iniciativaLigada() || ehMinhaVez()) return true;
  avisaNaMesa('⏳ Não é sua vez: seu token só anda no seu turno (agora é a vez de ' + nomeDeQuemEstaNaVez() + ').');
  return false;
}
async function iniciativaAvanca(dir) {
  if (OBJETOS_DA_MESA.avz) return;
  OBJETOS_DA_MESA.avz = true;
  let dg = null;
  try {
    const I = objetoDaIniciativa(),
      L = entradasDaIniciativa();
    if (!I || !L.length) return;
    const D = I.dados;
    if (desfazerDoMestreLigado()) {
      dg = DESFAZER_DO_MESTRE.g = entradaDeDesfazer(true);
      dg.ini = { a: copiaFunda(D), de: nomeDeQuemEstaNaVez(), pa: '' };
      /* a virada mexe nos efeitos direto no objeto: guarda uma foto antes */ dg.foto = new Map(
        [...MAPA.toks.values()].map(t => [t.id, copiaFunda(t.dados || {})])
      );
    }
    let i = L.findIndex(e => e.id === D.vez),
      r = +D.r || 1;
    /* quem estava na vez saiu da lista: continua de onde ele estava */ if (i < 0 && D.vp) i = L.filter(e => posAntes(lugarNaFila(e), D.vp)).length - 1;
    const tt = { ...(D.tt || {}) },
      tf = { ...(D.tf || {}) },
      pula = [];
    /* tt = rodada do último turno começado; tf = do último turno encerrado: cada virada só conta uma vez */
    if (dir < 0) {
      i--;
      if (i < 0) {
        if (r > 1) {
          r--;
          i = L.length - 1;
        } else i = 0;
      }
      await gravaObjeto({ ...I, dados: { ...D, vez: L[i].id, vp: lugarNaFila(L[i]), r } });
      return;
    }
    for (let k = 0; k < L.length; k++) {
      const at = i >= 0 ? L[i] : null;
      if (at && (+tf[at.id] || 0) < r) {
        tf[at.id] = r;
        await efeitosNoTurno(at, 'fim', false);
      }
      let volta = false;
      i++;
      if (i >= L.length) {
        i = 0;
        r++;
        volta = true;
      }
      const pr = L[i],
        novo = (+tt[pr.id] || 0) < r;
      if (novo) tt[pr.id] = r;
      const T = tokensDaEntrada(pr),
        morto =
          regraLigada('efx') &&
          T.length &&
          T.every(t => personagemMorto(t) || (!t.membro && (condicoesDe(t).includes('morto') || (+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0))));
      if (morto && k < L.length - 1) {
        if (novo) await efeitosNoTurno(pr, 'ini', volta);
        pula.push(pr.dados.n);
        continue;
      }
      const J = objetoDaIniciativa();
      if (!J) return;
      await gravaObjeto({ ...J, dados: { ...J.dados, vez: pr.id, vp: lugarNaFila(pr), r, tt, tf, pvp: pvpPelosLados() } });
      if (novo) {
        monstroInicio(pr);
        await efeitosNoTurno(pr, 'ini', volta);
      }
      break;
    }
    if (pula.length) avisaNaMesa('💀 Pulou: ' + pula.join(', ') + '.');
  } finally {
    OBJETOS_DA_MESA.avz = false;
    if (dg) {
      DESFAZER_DO_MESTRE.g = null;
      dg.foto = null;
      dg.t = 0;
      const J = objetoDaIniciativa();
      dg.ini.d = J && copiaFunda(J.dados);
      dg.ini.pa = nomeDeQuemEstaNaVez();
      if (iguaisEmJson(dg.ini.a, dg.ini.d)) DESFAZER_DO_MESTRE.L = DESFAZER_DO_MESTRE.L.filter(x => x !== dg);
      desenhaDesfazerDoMestre();
    }
    setTimeout(iniciativaFimResolve, 0);
  }
}
function iniciativaFimResolve() {
  if (!SESSAO || !SESSAO.souMestre || OBJETOS_DA_MESA.fimOcup || OBJETOS_DA_MESA.avz) return;
  const F_ = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'fimt');
  if (!F_.length) return;
  const I = objetoDaIniciativa(),
    av = !!(I && I.dados && I.dados.on && F_.some(o => o.dados && o.dados.vez === I.dados.vez));
  OBJETOS_DA_MESA.fimOcup = true;
  apagaObjetos(F_.map(o => o.id));
  OBJETOS_DA_MESA.fimOcup = false;
  if (av) iniciativaAvanca(1);
}
function combateAnuncia() {
  const md = iniciativaAberta();
  if (OBJETOS_DA_MESA.modoAnt === undefined) {
    OBJETOS_DA_MESA.modoAnt = md;
    if (md && SESSAO && !SESSAO.souMestre && !iniciativaLigada() && !entradasDaIniciativa().some(e => e.dados.u === usuarioLogado.id)) {
      MAPA.iniAb = true;
      desenhaIniciativa();
    }
    return;
  }
  if (md === OBJETOS_DA_MESA.modoAnt) return;
  OBJETOS_DA_MESA.modoAnt = md;
  if (!SESSAO) return;
  if (md && !iniciativaLigada() && !SESSAO.souMestre) {
    MAPA.iniAb = true;
    desenhaIniciativa();
    const el = elementoDoAviso();
    el.innerHTML = '🚩 O mestre ativou o <b>modo combate</b>. Role sua iniciativa!';
    el.className = 'show';
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.className = ''), 6000);
  }
  if (!md) {
    COMBATE.reac = false;
  }
  desenhaBarraDaMesa();
}
const nomeDoGrupo = t =>
  String(infoDoToken(t).nome || '')
    .replace(/\s*(#?\d+|\([^)]*\)|[A-Z])$/, '')
    .trim() || 'Grupo';
const textoDoGrupo = (b, n) => (n > 1 ? b + ' ×' + n : b).slice(0, 60);
const GRUPOS_DE_REGRAS = [
  ['Turno', ['eco', 'lim', 'par', 'opo', 'len', 'rec']],
  ['Ataques e defesas', ['sit', 'alc', 'van', 'luz', 'flq', 'rea', 'aju']],
  ['Efeitos', ['sva', 'zon', 'efx']],
  ['Iniciativa', ['grp', 'pvp']]
];
const OPCOES_DO_COMBATE = [
  ['par', '🧱 Paredes seguram', 'Jogadores não atravessam paredes nem portas fechadas ao mover o token'],
  ['luz', '🌑 Escuridão e névoa', 'Sem enxergar o alvo, o ataque tem desvantagem; sem ser visto, vantagem. Usa as luzes ' + 'do mapa e a visão no escuro'],
  ['flq', '⚔ Flanquear', 'Regra opcional: vantagem corpo a corpo quando você e um aliado estão em lados opostos do inimigo'],
  [
    'sit',
    '🎯 Oportunidades de dano',
    'Ao acertar, percebe quando vale Ataque Furtivo, Destruição Divina, manobras e parecidos, ' + 'e pergunta ao jogador antes de rolar o dano'
  ],
  ['sva', '🎭 Condições sozinhas', 'Quando todos rolam a salvaguarda, quem falhou recebe a condição sem precisar confirmar'],
  ['eco', '⚔ Ações e movimento', 'Conta ação, bônus, reação, ataques e metros andados'],
  ['lim', '🔒 Limites', 'Trava ações e movimento quando acabam. Desligado, só avisa'],
  ['opo', '⚡ Oportunidade', 'Avisa e resolve ataques de oportunidade, Sentinela, Mestre de Armas de Haste e Matador de Magos'],
  ['alc', '📏 Alcance e cobertura', 'Confere distância da arma, inimigo colado no atirador, paredes e criaturas no caminho'],
  ['zon', '🌀 Áreas no mapa', 'Áreas de magia agem em quem entra, começa ou termina o turno nelas, e somem quando a magia acaba'],
  [
    'rea',
    '🛟 Reações na hora certa',
    'Depois do acerto e antes do dano, pergunta a quem pode usar Escudo Arcano, Aparar, ' +
      'Esquiva Sobrenatural e outras. Numa salvaguarda que falhou, oferece Indomável, Inspiração ' +
      'Heroica e parecidos'
  ],
  ['aju', '🤝 Contramágica e proteção', 'Pergunta a quem pode interromper uma magia ou proteger um aliado antes de o efeito valer'],
  ['len', '👑 Lendárias', 'Oferece as ações lendárias depois do turno de cada criatura'],
  ['rec', '🔫 Regra de Recarga', 'Armas com Recarga, como bestas e pistolas, disparam uma vez por ação, mesmo com Ataque Extra'],
  ['grp', '👥 Agrupar monstros iguais', 'Ao rolar pelo mapa, monstros com o mesmo nome dividem uma iniciativa'],
  ['pvp', '🤺 Cada um por si (PvP)', 'Jogadores contam como inimigos entre si. Liga sozinho quando só há jogadores na iniciativa'],
  ['van', '▲▼ Vantagem por condição', 'Aplica vantagem e desvantagem pelas condições nos ataques, testes e salvaguardas'],
  ['efx', '⏱ Efeitos e durações', 'Processa dano, salvaguardas e fim de efeitos na virada dos turnos']
];
/* estas duas só valem se o mestre ligar */
function iniciativaInfo(e) {
  const t = MAPA.toks && (MAPA.toks.get(e.dados.tok) || (e.dados.u && [...MAPA.toks.values()].find(x => x.membro === e.dados.u)));
  if (!t) return { t: null, hp: '', re: '' };
  const i = infoDoToken(t),
    ve = SESSAO.souMestre || i.pub;
  let hp = '';
  if ((e.dados.toks || []).length > 1) {
    const G = tokensDaEntrada(e),
      v = G.filter(estaDePe);
    return { t: v[0] || t, hp: SESSAO.souMestre ? ` <small class="mute">${v.length} de ${G.length} de pé</small>` : '', re: '' };
  }
  if (i.pv && ve) {
    const p = Math.max(0, Math.min(100, (i.pv[0] / Math.max(1, i.pv[1])) * 100));
    hp = `<span class="inihp" title="${i.pv[0]}/${i.pv[1]} PV"><b class="${p <= 25 ? 'b' : p <= 50 ? 'm' : ''}" style="width:${p}%"></b></span>`;
  }
  const mo = montariaDe(t),
    re =
      (regraLigada('eco') && idDoTurnoAtual(t) && ve && economiaDe(t).re ? ' <small class="mute" title="Já usou a reação">⚡ usada</small>' : '') +
      (mo ? ' <small class="mute">♞ montado em ' + esc(nomeVisto(mo)) + '</small>' : '');
  return { t, hp, re };
}
/* leva a câmera até o token sem mexer no zoom */
function mapaFoca(t) {
  const mp = $('#mapa');
  if (!mp || !t) return;
  if (SESSAO.souMestre) vaiAoAndar(andarDe(t));
  const q = mp.getBoundingClientRect(),
    o = $('#mpIni'),
    p = o && o.offsetWidth && !o.classList.contains('min') ? o.getBoundingClientRect() : null;
  let w = q.width,
    h = q.height;
  if (p) {
    if (p.width > q.width * 0.6) h = Math.max(120, p.top - q.top);
    else w = Math.max(160, p.left - q.left);
  }
  MAPA.vw.x = w / 2 - t.x * MAPA.vw.z;
  MAPA.vw.y = h / 2 - t.y * MAPA.vw.z;
  MAPA.vw.ok = true;
  aplicaVista();
}
/* faixa do desfazer: diz o que volta, guarda o refazer até a próxima mudança e abre o histórico do mestre */
function desfazerBarra(M) {
  const u = horizonteUltimo(),
    r = refazerPendente && refazerPendente.sid === SESSAO.id && (!u || u.t <= refazerPendente.t) ? refazerPendente : null;
  if (!u && !r) return '';
  return (
    `<div class="dsfb">` +
    (u
      ? `<button class="dsfu" data-a="dsfvai" title="Desfazer (Ctrl+Z): ${esc(u.tx)}" aria-label="Desfazer: ${esc(u.tx)}">` +
        `<span class="ic">↶</span><span><small>Desfazer</small>${esc(u.tx)}</span></button>`
      : '') +
    (r
      ? `<button class="dsfu re" data-a="dsfrefaz" title="Refazer: ${esc(r.tx)}" aria-label="Refazer: ${esc(r.tx)}">` +
        `<span class="ic">↷</span><span><small>Refazer</small>${esc(r.tx)}</span></button>`
      : '') +
    (M && DESFAZER_DO_MESTRE.L.length > 1 ? '<button class="dsfh" data-a="dsfhist" aria-label="Últimas mudanças" title="Últimas mudanças">🕘</button>' : '') +
    `</div>`
  );
}
function iniciativaHTML() {
  if (!SESSAO) return '';
  const I = objetoDaIniciativa(),
    on = !!(I && I.dados && I.dados.on),
    prep = !on && iniciativaAberta(),
    M = SESSAO.souMestre,
    mv = ehMinhaVez();
  if (!MAPA.iniAb) {
    if (on)
      return (
        `<button class="inimin${mv ? ' minha' : ''}" data-a="mpini" aria-label="Abrir o painel de combate">⚔ <span class="frx">Rodada ${I.dados.r || 1} ·` +
        (` </span>` +
          (mv ? '<b>sua vez!</b>' : 'vez de <b>' + esc(nomeDeQuemEstaNaVez()) + '</b>') +
          ` ▸</button>` +
          (M
            ? '<button class="btn sm pri" data-a="inipasso" data-v="1" aria-label="Próximo turno">▶</button>'
            : mv
              ? '<button class="btn sm pri" data-a="inimeufim">Encerrar</button>'
              : ''))
      );
    if (prep) return `<button class="inimin" data-a="mpini" aria-label="Abrir o painel de combate">🚩 Modo combate · rolem a iniciativa ▸</button>`;
    return '';
  }
  if (OBJETOS_DA_MESA.off)
    return (
      `<div class="mpovh"><b>⚔ Iniciativa</b><button class="x" data-a="mpini" aria-label="Fechar">×</button>` +
      `</div><p class="mute" style="font-size:13px;margin:6px 10px 10px">Rode o arquivo <b>supabase_mesa2.sql</b> no Supabase para usar a iniciativa.</p>`
    );
  const L = entradasDaIniciativa(),
    vez = on ? I.dados.vez : null,
    meu = L.find(e => e.dados.u === usuarioLogado.id),
    temFicha = !!fichaDoMembro(usuarioLogado.id).c,
    trava = combateTravado(),
    cfg = M && MAPA.iniCfg,
    eco = on ? economiaHTML() : '',
    tab = on && MAPA.iniTab !== 'ordem' ? 'turno' : 'ordem';
  const lin = e => {
    const pode = podeMexerNoObjeto(e),
      X = iniciativaInfo(e);
    return (
      `<div class="inil${e.id === vez ? ' on' : ''}${e.oculto ? ' oc' : ''}"><span class="iniv">` +
      (pode && M
        ? `<input type="number" inputmode="numeric" data-iev="${esc(e.id)}" value="${esc(e.dados.v)}" aria-label="Iniciativa de ${esc(e.dados.n)}">`
        : esc(e.dados.v)) +
      `</span>` +
      (`<button class="iniq" data-a="inifoca" data-id="${X.t ? esc(X.t.id) : ''}"${X.t ? ' title="Mostrar no mapa"' : ' disabled'}>` +
        `${e.id === vez ? '▶ ' : ''}${esc(e.dados.n || '?')}${e.oculto ? ' <span class="mute">(oculto)</span>' : ''}` +
        (e.dados.sur && (!on || (+I.dados.r || 1) === 1) ? ' <small class="surp">surpreso</small>' : '') +
        `${(() => {
          const f = e.dados.u && fichaDoMembro(e.dados.u).f;
          if (!f || (+f.pv.atual || 0) > 0) return '';
          if (ehCpr(f)) return f.cp.morto ? ' 💀' : ' <small class="mute">⚠ mortalmente ferido</small>';
          const m = f.morte || {};
          return m.f >= 3 ? ' 💀' : m.s >= 3 ? ' <small class="mute">💤 estável</small>' : ` <small class="mute">💤 ✓${+m.s || 0} ✗${+m.f || 0}</small>`;
        })()}` +
        `${X.re}${X.hp}</button>`) +
      (`<span class="inix">` +
        (M && (!on || (+I.dados.r || 1) === 1) && X.t
          ? `<button class="x surb${e.dados.sur ? ' on' : ''}" data-a="inisur" data-v="${esc(e.id)}" aria-pressed="${!!e.dados.sur}" title="` +
            (e.dados.sur ? 'Está surpreso. Toque para tirar' : 'Marcar como surpreso') +
            `"` +
            ` aria-label="Surpreso: ${esc(e.dados.n)}">!</button>`
          : '') +
        (pode && (M || !on) ? `<button class="x" data-a="inirm" data-v="${esc(e.id)}" aria-label="Tirar ${esc(e.dados.n)} da iniciativa">×</button>` : '') +
        `</span>`) +
      `</div>`
    );
  };
  const est = on ? `Rodada ${I.dados.r || 1}` : prep ? 'Preparando' : 'Fora de combate';
  const X_ = '<button class="x" data-a="mpini" aria-label="Esconder painel" title="Esconder painel">×</button>';
  const cab = cfg
    ? `<div class="mpovh"><button class="mpvolta" data-a="inicfg">‹ Combate</button><b>Ajustes</b><span style="flex:1"></span>${X_}</div>`
    : `<div class="mpovh"><b>⚔<span class="frx"> Combate</span></b><span class="inist${on ? ' on' : prep ? ' prep' : ''}">${est}</span>` +
      (`<span style="flex:1"></span>` +
        (M ? '<button class="x" data-a="inicfg" aria-label="Ajustes do combate automático" title="Ajustes ' + 'do combate automático">⚙</button>' : '') +
        `${X_}</div>${desfazerBarra(M)}`);
  if (cfg)
    return (
      cab +
      (`<div class="inicorpo"><button class="cfgi geral" data-a="cbtrava" aria-pressed="${trava}" title="Com isto ligado, jogadores só atacam` +
        ` e conjuram no combate, na própria vez (ou com a reação)">` +
        (`<b>🤖 Combate automático</b><i class="lig" aria-label="${trava ? 'Ligado' : 'Desligado'}"></i><small>O site cuida de turnos, ações,` +
          ` vantagens e efeitos</small>`) +
        (`</button>` +
          (trava
            ? GRUPOS_DE_REGRAS.map(([g, ks0]) => {
                const ks = mesaEhCyberpunk(SESSAO) ? ks0.filter(q => ['eco', 'lim', 'par', 'luz', 'grp', 'pvp'].includes(q)) : ks0;
                return ks.length
                  ? `<h4 class="cfgt">${g}</h4><div class="cfgl sw">` +
                      ks
                        .map(q => {
                          const [k, n, tt] = OPCOES_DO_COMBATE.find(x => x[0] === q),
                            l = regraMarcada(k);
                          return (
                            `<button class="cfgi" data-a="cbopt" data-v="${k}" aria-pressed="${l}"><b>${n}</b><i class="lig" aria-label="${l ? 'Ligado' : 'Desligado'}">` +
                            `</i><small>${tt}</small></button>`
                          );
                        })
                        .join('') +
                      `</div>`
                  : '';
              }).join('')
            : '') +
          `</div>`))
    );
  // no celular o painel é uma gaveta curta: a ordem e as ações menos usadas abrem com este botão (CSS em 90-mapa-imersivo)
  const abreMais = `<button class="btn sm soGaveta" data-a="inimais" aria-expanded="${!!MAPA.iniMais}">${MAPA.iniMais ? 'Menos' : mv ? 'Mais ações' : 'Mais'}</button>`;
  const pe = M
    ? on
      ? `<button class="btn sm" data-a="inipasso" data-v="-1" aria-label="Turno anterior">◀</button><button class="btn sm pri" data-a="inipasso"` +
        ` data-v="1">Próximo turno ▶</button>`
      : prep
        ? `<button class="btn sm" data-a="inifim">Cancelar</button><button class="btn sm pri" data-a="iniini"${L.length ? '' : ' disabled'}>⚔ Começar combate</button>`
        : (L.length ? '<button class="btn sm" data-a="inifim">Limpar</button>' : '') +
          (leResumo() && resumoDoCombate.fim && resumoDoCombate.ev.length ? '<button class="btn sm" data-a="rsver">🏁 Resumo</button>' : '') +
          `<button` +
          ` class="btn sm pri" data-a="inimodo">🚩 Ativar modo combate</button>`
    : mv
      ? '<button class="btn sm pri" data-a="inimeufim">Encerrar meu turno ▶</button>'
      : prep && temFicha && !meu
        ? '<button class="btn sm pri" data-a="inimeu">🎲 Rolar minha iniciativa</button>'
        : '';
  const classePe = pe ? 'inipe' : 'inipe soGaveta';
  return (
    cab +
    (on
      ? `<div class="initabs${MAPA.iniMais ? ' aberta' : ''}" role="group" aria-label="Mostrar"><button data-a="initab" data-v="turno" class="` +
        `${tab === 'turno' ? 'on' : ''}"` +
        ` aria-pressed="${tab === 'turno'}">Turno</button>` +
        `<button data-a="initab" data-v="ordem" class="${tab === 'ordem' ? 'on' : ''}" aria-pressed="${tab === 'ordem'}">Ordem (${L.length})</button>` +
        `</div>`
      : '') +
    (`<div class="inicorpo${on && !MAPA.iniMais ? ' curta' : ''}" data-tab="${on && !MAPA.iniMais ? 'turno' : tab}">
 ` +
      (on
        ? `<div class="sec-turno">${pendenteHTML()}${M ? covilHTML() : ''}` +
          (M
            ? eco
              ? ''
              : `<div class="inivez">Vez de <b>${esc(nomeDeQuemEstaNaVez())}</b></div>`
            : `<div class="inivez${mv ? ' minha' : ''}">` +
              (mv ? '⚔ <b>Sua vez!</b>' : '⏳ Vez de <b>' + esc(nomeDeQuemEstaNaVez()) + '</b>' + (trava ? '. Você age só com a reação.' : '')) +
              `</div>`) +
          `${eco}` +
          (!M && !eco ? `<p class="mute" style="font-size:12px;margin:6px 0 0">${gastaReacao() ? '⚡ Reação usada' : '⚡ Reação disponível'}</p>` : '') +
          `</div>`
        : '') +
      `
` +
      (` <div class="sec-ordem">` +
        (on || prep || L.length
          ? `<div class="inilst">${L.map(lin).join('') || '<p class="mute" style="font-size:13px;margin:4px 0">Ninguém na iniciativa ainda.</p>'}</div>`
          : `<p class="mute" style="font-size:13px;margin:6px 0 0">` +
            (M
              ? 'Ative o modo combate: os jogadores rolam a iniciativa, você rola a dos monstros e começa o combate.'
              : trava
                ? 'Ataques e magias ofensivas ficam liberados quando o mestre começar o combate, cada um na sua vez.'
                : 'Nenhum combate em andamento.') +
            `</p>`) +
        `
`) +
      (` ` +
        (temFicha && !on && (M ? 1 : prep ? meu : !trava)
          ? `<div class="row" style="margin-top:8px"><button class="btn sm" data-a="inimeu">🎲 ${meu ? 'Rolar de novo' : 'Rolar minha iniciativa'}</button></div>`
          : '') +
        `
`) +
      (` ` +
        (M && (on || prep)
          ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" data-a="inimapa" title="Rola para todos os tokens` +
            ` do mapa que ainda não estão na lista">🎲 Rolar pelo mapa</button>` +
            (`<button class="btn sm" data-a="iniaddab" aria-expanded="${!!MAPA.iniAdd}">+ Outro</button>` +
              (mesaEhCyberpunk(SESSAO) ? '' : '<button class="btn sm" data-a="covabre" title="Ações de covil: agem na iniciativa 20">+ Covil</button>') +
              `</div>` +
              (MAPA.iniAdd
                ? `<div class="expr" style="margin-top:6px"><input id="ini-n" placeholder="Nome" aria-label="Nome para adicionar" maxlength="40">` +
                  `<input id="ini-v" type="number" inputmode="numeric" placeholder="Valor" aria-label="Valor da iniciativa" style="max-width:76px">` +
                  `<button class="btn sm" data-a="iniadd" aria-label="Adicionar à iniciativa">+</button></div>`
                : '') +
              (on ? '<button class="btn sm ghost" data-a="inifim" style="color:var(--acc);margin-top:8px">Encerrar ' + 'combate</button>' : ''))
          : '') +
        `</div>`) +
      `</div>${on ? `<div class="${classePe}">${abreMais}${pe}<span class="soGaveta">${dadoDaBarraHTML()}</span></div>` : pe ? `<div class="inipe">${pe}</div>` : ''}`)
  );
}
/* ---- ações de covil: iniciativa 20, perdem empates. A lista fica num objeto oculto, só do mestre ---- */
const objetoDoCovil = () => SESSAO && OBJETOS_DA_MESA.m.get('cov-' + SESSAO.id),
  idDoCovil = () => 'ie-cov-' + SESSAO.id;
function covilHTML() {
  const I = objetoDaIniciativa(),
    o = objetoDoCovil();
  if (!I || !I.dados || I.dados.vez !== idDoCovil()) return '';
  const L = (o && o.dados.L) || [],
    r = +I.dados.r || 1;
  return (
    `<div class="card" style="margin:8px 0"><b>Ações de covil</b><p class="mute" style="font-size:13px;margin:4px 0 8px">Uma por rodada,` +
    ` sem repetir a da rodada anterior.</p>` +
    (`<div class="cfgl">` +
      (L.map(
        (x, i) =>
          `<button class="cfgi" data-a="covusa" data-v="${i}"${(o.dados.u === i && o.dados.r === r - 1) || o.dados.r === r ? ' disabled' : ''}>` +
          `<b>${esc(x.n)}</b>${x.t ? `<small>${esc(x.t)}</small>` : ''}</button>`
      ).join('') || '<p class="mute">Nenhuma ação escrita.</p>') +
      `</div>`) +
    `<button class="btn sm ghost" data-a="covabre" style="margin-top:6px">Editar lista</button></div>`
  );
}
function covilJanela() {
  const o = objetoDoCovil(),
    L = (o && o.dados.L) || [];
  return (
    `<h3>Ações de covil</h3><p class="mute" style="font-size:14px;margin:0 0 10px">O covil entra na iniciativa 20 e perde empates. Só você vê esta lista.</p>` +
    (`<label for="cov-t">Uma ação por linha, no formato <b>Nome: efeito</b></label><textarea id="cov-t" rows="7" maxlength="3000" placeholder="Tremor:` +
      (` todos no chão fazem DES CD 15 ou ficam caídos&#10;Névoa: uma nuvem de 6 m de raio cobre um ponto">` +
        `${esc(L.map(x => x.n + (x.t ? ': ' + x.t : '')).join('\n'))}</textarea>`)) +
    (`<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">` +
      (entradasDaIniciativa().some(e => e.id === idDoCovil())
        ? '<button class="btn ghost" data-a="covtira" style="color:var(--acc)">Tirar do combate</button>'
        : '<span></span>') +
      `<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="covok">Salvar</button>` +
    `</span></div>`
  );
}
/* ---- montar encontro: XP por personagem de 2024 (baixa, moderada, alta) e de 2014 (fácil a mortal, com multiplicador) ---- */
const ENCONTRO_XP = {
  2024: {
    n: ['Baixa', 'Moderada', 'Alta'],
    t: [
      [50, 75, 100],
      [100, 150, 200],
      [150, 225, 400],
      [250, 375, 500],
      [500, 750, 1100],
      [600, 1000, 1400],
      [750, 1300, 1700],
      [1000, 1700, 2100],
      [1300, 2000, 2600],
      [1600, 2300, 3100],
      [1900, 2900, 4100],
      [2200, 3700, 4700],
      [2600, 4200, 5400],
      [2900, 4900, 6200],
      [3300, 5400, 7800],
      [3800, 6100, 9800],
      [4500, 7200, 11700],
      [5000, 8700, 14200],
      [5500, 10700, 17200],
      [6400, 13200, 22000]
    ]
  },
  2014: {
    n: ['Fácil', 'Média', 'Difícil', 'Mortal'],
    t: [
      [25, 50, 75, 100],
      [50, 100, 150, 200],
      [75, 150, 225, 400],
      [125, 250, 375, 500],
      [250, 500, 750, 1100],
      [300, 600, 900, 1400],
      [350, 750, 1100, 1700],
      [450, 900, 1400, 2100],
      [550, 1100, 1600, 2400],
      [600, 1200, 1900, 2800],
      [800, 1600, 2400, 3600],
      [1000, 2000, 3000, 4500],
      [1100, 2200, 3400, 5100],
      [1250, 2500, 3800, 5700],
      [1400, 2800, 4300, 6400],
      [1600, 3200, 4800, 7200],
      [2000, 3900, 5900, 8800],
      [2100, 4200, 6300, 9500],
      [2400, 4900, 7300, 10900],
      [2800, 5700, 8500, 12700]
    ]
  }
};
/* pcs = níveis; L = [{nd,q}] */
function encontroCalcula(sis, pcs, L) {
  const T = ENCONTRO_XP[sis],
    n = L.reduce((a, x) => a + x.q, 0),
    xp = L.reduce((a, x) => a + (XP_POR_DESAFIO[x.nd] || 0) * x.q, 0),
    lim = T.n.map((_, i) => pcs.reduce((a, l) => a + T.t[Math.max(1, Math.min(20, l)) - 1][i], 0));
  let m = 1;
  if (sis === '2014' && n) {
    const E = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
    let k = n === 1 ? 1 : n === 2 ? 2 : n <= 6 ? 3 : n <= 10 ? 4 : n <= 14 ? 5 : 6;
    if (pcs.length < 3) k++;
    else if (pcs.length >= 6) k--;
    m = E[k];
  }
  const aj = Math.round(xp * m);
  let d = -1;
  if (sis === '2014')
    lim.forEach((v, i) => {
      if (aj >= v) d = i;
    });
  else if (xp) {
    d = lim.findIndex(v => xp <= v);
    if (d < 0) d = 3;
  }
  return {
    n,
    xp,
    m,
    aj,
    lim,
    d,
    nome: !n ? '' : sis === '2014' ? (d < 0 ? 'Trivial' : T.n[d]) : d === 3 ? 'Acima de alta' : T.n[d],
    cada: pcs.length ? Math.floor(xp / pcs.length) : 0
  };
}
const encontroPcs = () => {
  const L = membrosDaMesa
    .filter(m => m.user_id !== SESSAO.mestre)
    .map(m => fichaDoMembro(m.user_id).f)
    .filter(Boolean)
    .map(nivelDaFicha)
    .filter(Boolean);
  return L.length ? L : [1, 1, 1, 1];
};
const monstroDoEncontro = k => (k.startsWith('h:') ? CRIACOES[k.slice(2)] : monstrosDoModo()[k.slice(2)]);
function encontroTodos() {
  const L = Object.values(CRIACOES)
    .filter(h => h && !h.deleted && h.tipo === 'mon' && criacaoDoModo(h))
    .map(h => ['h:' + h.id, h, 1]);
  Object.values(monstrosDoModo()).forEach(m => L.push(['s:' + m.id, m, 0]));
  return L;
}
const desafioEmNumero = x => (String(x).includes('/') ? 1 / +String(x).split('/')[1] : +x || 0);
function encontroBuscaHTML() {
  const q = tiraAcentos(ENCONTRO.q).trim(),
    m = q.match(/\bnd\s*(\d+(?:\/\d)?)/),
    t = q.replace(/\bnd\s*\S*/, '').trim(),
    nv = ENCONTRO.pcs.length ? ENCONTRO.pcs.reduce((a, b) => a + b, 0) / ENCONTRO.pcs.length : 1;
  const ini = h => ((' ' + tiraAcentos(h.nome)).includes(' ' + t) ? 1 : 0),
    L = encontroTodos()
      .filter(
        ([, h]) =>
          (!m || String(h.nd) === m[1]) &&
          (!t || tiraAcentos(h.nome + ' ' + (h.en || '') + ' ' + (h.tipoM || '')).includes(t)) &&
          (q || desafioEmNumero(h.nd) <= nv)
      )
      .sort(
        (a, b) =>
          b[2] - a[2] ||
          (t ? ini(b[1]) - ini(a[1]) : 0) ||
          (q ? 0 : desafioEmNumero(b[1].nd) - desafioEmNumero(a[1].nd)) ||
          a[1].nome.localeCompare(b[1].nome, 'pt')
      )
      .slice(0, 40);
  return (
    L.map(
      ([k, h, meu]) =>
        `<button class="enci" data-a="encmais" data-v="${esc(k)}"><b>${esc(h.nome)}</b><small>ND ${esc(h.nd)} · ` +
        `${(XP_POR_DESAFIO[h.nd] || 0).toLocaleString('pt-BR')} XP${meu ? ' · sua' : ''}</small>` +
        `<span aria-hidden="true">+</span></button>`
    ).join('') || '<p class="mute" style="font-size:14px">Nenhuma criatura com isso.</p>'
  );
}
function encontroRecursoHTML() {
  const L = ENCONTRO.L.map(x => ({ nd: (monstroDoEncontro(x.k) || {}).nd, q: x.q })),
    C = encontroCalcula(ENCONTRO.sis, ENCONTRO.pcs, L),
    T = ENCONTRO_XP[ENCONTRO.sis],
    mx = Math.max(C.lim[C.lim.length - 1] * 1.15, C.aj) || 1,
    fx = v => v.toLocaleString('pt-BR');
  return (
    `<div class="encr"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px">` +
    `<b class="encd d${C.n ? Math.max(0, C.d) + (ENCONTRO.sis === '2014' ? 0 : 1) : 'n'}">${C.nome || 'Sem criaturas'}</b>` +
    `<span class="mute">${C.n ? fx(C.aj) + ' XP' + (C.m !== 1 ? ' (×' + String(C.m).replace('.', ',') + ')' : '') : ''}</span>` +
    (`</div><div class="encb"><i style="width:${Math.min(100, (C.aj / mx) * 100)}%"></i>` +
      C.lim.map((v, i) => `<u style="left:${(v / mx) * 100}%" title="${T.n[i]}: ${fx(v)} XP"></u>`).join('') +
      `</div>`) +
    (`<div class="encl">` +
      C.lim.map((v, i) => `<span>${T.n[i]} <b>${fx(v)}</b></span>`).join('') +
      `</div>` +
      (C.n
        ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${C.n} criatura${C.n > 1 ? 's' : ''}. Cada personagem ganha ${fx(C.cada)} XP na vitória.</p>`
        : '') +
      `</div>`)
  );
}
function encontroMeioHTML() {
  return `${
    ENCONTRO.L.map((x, i) => {
      const h = monstroDoEncontro(x.k);
      return (
        `<div class="encx"><span><b>${esc(h ? h.nome : 'Criatura apagada')}</b> <small class="mute">ND ${esc(h ? h.nd : '?')}</small>` +
        `</span><button class="btn sm ghost" data-a="encq" data-i="${i}" data-v="-1" aria-label="Menos um">−</button>` +
        `<b>${x.q}</b><button class="btn sm ghost" data-a="encq" data-i="${i}" data-v="1" aria-label="Mais um">+</button>` +
        `</div>`
      );
    }).join('') || '<p class="mute" style="font-size:14px;margin:4px 0">Toque nas criaturas para montar o encontro.</p>'
  }${encontroRecursoHTML()}`;
}
function encontroHTML() {
  if (!ENCONTRO.sis)
    ENCONTRO.sis =
      membrosDaMesa
        .map(m => fichaDoMembro(m.user_id).f)
        .filter(Boolean)
        .every(f => f.sis === '2014') && membrosDaMesa.some(m => fichaDoMembro(m.user_id).f)
        ? '2014'
        : '2024';
  if (!ENCONTRO.pcs) ENCONTRO.pcs = encontroPcs();
  const S = [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'enc' && o.dados).sort((a, b) => String(a.dados.n).localeCompare(String(b.dados.n)));
  return (
    `<div class="row" style="justify-content:space-between;align-items:center;flex-wrap:nowrap"><h3 style="margin:0">Montar encontro</h3>` +
    `<button class="x" data-a="fechamodal" aria-label="Fechar">×</button></div>
 <div class="row" style="gap:10px;align-items:flex-end;margin:10px 0">` +
    (`<div style="flex:1;min-width:200px"><label for="enc-p">Níveis do grupo</label><input id="enc-p" inputmode="numeric" value="${esc(ENCONTRO.pcs.join(', '))}"` +
      ` placeholder="Ex.: 5, 5, 4, 5">`) +
    (`</div><div class="seg" style="width:auto">` +
      ['2014', '2024']
        .map(s => `<button data-a="encsis" data-v="${s}" class="${ENCONTRO.sis === s ? 'on' : ''}" aria-pressed="${ENCONTRO.sis === s}">${s}</button>`)
        .join('') +
      `</div>`) +
    (`</div>
 ` +
      (S.length
        ? `<div class="chips" style="margin-bottom:10px">` +
          S.map(o => `<button class="chip${ENCONTRO.id === o.id ? ' on' : ''}" data-a="encabre" data-v="${esc(o.id)}">${esc(o.dados.n)}</button>`).join('') +
          `</div>`
        : '') +
      `
` +
      ` <div class="encg">`) +
    `<div><input id="enc-q" type="search" value="${esc(ENCONTRO.q)}" placeholder="Buscar: goblin, morto-vivo, nd 3" aria-label="Buscar criatura">` +
    `<div class="encs" id="encS">${encontroBuscaHTML()}</div></div><div id="encM">${encontroMeioHTML()}</div></div>
 <div class="row" style="gap:8px;align-items:flex-end;margin-top:12px">` +
    (`<div style="flex:1;min-width:160px"><label for="enc-n">Nome para guardar</label><input id="enc-n" maxlength="60" value="${esc(ENCONTRO.nome)}"` +
      ` placeholder="Ex.: Emboscada na ponte">`) +
    (`</div>` +
      (ENCONTRO.id ? `<button class="btn ghost" data-a="encapaga" style="color:var(--acc)">Apagar</button>` : '') +
      `<button class="btn" data-a="encguarda">Guardar</button>`) +
    `<button class="btn pri" data-a="encmapa">Pôr no mapa, escondidas</button></div>`
  );
}
function abreEncontro() {
  abreJanela(encontroHTML());
  const c = $('#modalroot .modal>div') || $('#modalroot .modal');
  if (c) c.classList.add('encw');
}
function desenhaEncontro() {
  const m = $('#encM');
  if (m) m.innerHTML = encontroMeioHTML();
}
document.addEventListener('input', e => {
  if (e.target.id === 'enc-q') {
    ENCONTRO.q = e.target.value;
    $('#encS').innerHTML = encontroBuscaHTML();
  } else if (e.target.id === 'enc-p') {
    ENCONTRO.pcs = (e.target.value.match(/\d+/g) || []).map(x => Math.max(1, Math.min(20, +x))).slice(0, 12);
    desenhaEncontro();
  } else if (e.target.id === 'enc-n') ENCONTRO.nome = e.target.value;
});
/* ---- iniciativa pelo menu do token ---- */
function iniciativaTokenBotao(t) {
  if (OBJETOS_DA_MESA.off) return '';
  const e = entradaDoToken(t);
  if (!e)
    return (
      `<button class="btn sm" data-a="initok" data-v="${esc(t.id)}" title="Rola a iniciativa deste token e põe na ordem">⚔ ` +
      (t.membro === usuarioLogado.id ? 'Entrar na iniciativa' : 'Pôr na iniciativa') +
      `</button>`
    );
  const sai = podeMexerNoObjeto(e) && (SESSAO.souMestre || !iniciativaLigada());
  return sai
    ? `<button class="btn sm" data-a="initoksai" data-v="${esc(t.id)}" title="Está na iniciativa. Toque para tirar" aria-label="Iniciativa` +
        ` ${esc(e.dados.v)}. Tirar da iniciativa">⚔ Iniciativa ${esc(e.dados.v)} ×</button>`
    : `<span class="mpsv" title="Este token já está na iniciativa"><b>⚔</b> Iniciativa ${esc(e.dados.v)}</span>`;
}
/* a entrada sem estas criaturas; null = não sobra ninguém */
function tiraDoGrupo(e, ids) {
  const L = (e.dados.toks || []).filter(id => !ids.includes(id) && MAPA.toks.has(id));
  if (!L.length) return null;
  const t = MAPA.toks.get(L[0]);
  return { ...e, dados: { ...e.dados, toks: L, tok: L[0], n: L.length > 1 ? textoDoGrupo(nomeDoGrupo(t), L.length) : infoDoToken(t).nome } };
}
/* rola para um token; null = personagem sem ficha disponível */
function cpIniciativaToken(t) {
  const d = t.dados || {};
  let ref = +d.ref || 0,
    b = 0,
    s = 0;
  if (t.membro) {
    const F_ = fichaDoMembro(t.membro);
    if (!F_.f) return null;
    ref = F_.c.at.ref;
    b = cpIniciativaBonus(F_.f);
    s = F_.f.cp.papel === 'solo' ? +F_.f.cp.sol.ini || 0 : 0;
  }
  const n = 1 + Math.floor(Math.random() * 10),
    v = n + ref + b + s,
    T = [['REF', ref], ...(b ? [['Kerenzikov', b]] : []), ...(s ? [['Reação de Iniciativa', s]] : [])];
  return {
    o: t.membro
      ? { id: 'ie-' + SESSAO.id + '-' + t.membro, tipo: 'ie', dono: t.membro, dados: { n: infoDoToken(t).nome, v, d: ref, tok: t.id, u: t.membro } }
      : { id: 'ie-' + t.id, tipo: 'ie', oculto: !!t.oculto, dados: { n: infoDoToken(t).nome, v, d: ref, tok: t.id } },
    R_: { v, det: cpConta({ d: [n], total: v }, T) }
  };
}
function iniciativaDoToken(t) {
  if (mesaEhCyberpunk(SESSAO)) return cpIniciativaToken(t);
  if (t.membro) {
    const F_ = fichaDoMembro(t.membro);
    if (!F_.c) return null;
    const R_ = rolaIniciativa(F_.c.ini, F_.c.iniVant, t);
    return {
      o: {
        id: 'ie-' + SESSAO.id + '-' + t.membro,
        tipo: 'ie',
        dono: t.membro,
        dados: { n: infoDoToken(t).nome, v: R_.v, d: F_.c.m.des, tok: t.id, u: t.membro }
      },
      R_
    };
  }
  const mon = t.dados && t.dados.mon,
    h = mon ? { ...monstroVazio(), ...mon, at: { ...monstroVazio().at, ...(mon.at || {}) } } : null,
    R_ = rolaIniciativa(h ? iniciativaDoMonstro(h) : 0, false, t);
  return {
    o: { id: 'ie-' + t.id, tipo: 'ie', oculto: !!t.oculto, dados: { n: infoDoToken(t).nome, v: R_.v, d: h ? modificadorDoMonstro(h, 'des') : 0, tok: t.id } },
    R_
  };
}
function desenhaIniciativa() {
  if (typeof combateAcabouNaMinhaFicha === 'function') combateAcabouNaMinhaFicha(); // 40-ficha/195
  if (MAPA.sel) desenhaPainelDoToken();
  const b = $('#mpIni');
  if (!b) return;
  const ae = document.activeElement;
  if (ae && b.contains(ae) && ae.tagName === 'INPUT') return;
  const c0 = b.querySelector('.inicorpo'),
    y = c0 ? c0.scrollTop : 0,
    ch = (MAPA.iniCfg ? 'c' : '') + (MAPA.iniTab || ''),
    mesmo = b._ch === ch;
  b._ch = ch;
  b.innerHTML = iniciativaHTML();
  b.hidden = !(MAPA.iniAb || iniciativaAberta());
  {
    const c1 = b.querySelector('.inicorpo');
    if (c1 && mesmo) c1.scrollTop = y;
  }
  b.classList.toggle('min', !MAPA.iniAb);
  ajustaFerramentasNaGaveta();
}
/* condições do meu token para lembrar no começo da vez */
function minhasCondicoesNaVez() {
  const t = meuTokenNaCena();
  if (!t) return [];
  return condicoesDe(t)
    .filter(k => k !== 'concentrando')
    .map(nomeDaCondicao);
}
function iniciativaAnuncia() {
  const I = objetoDaIniciativa(),
    v = I && I.dados.on ? I.dados.vez + '|' + (I.dados.r || 1) : null;
  if (OBJETOS_DA_MESA.vez === undefined) {
    OBJETOS_DA_MESA.vez = v;
    return;
  }
  if (v === OBJETOS_DA_MESA.vez) return;
  if (v && !MAPA.toks.size) carregaTokens();
  const vAnt = OBJETOS_DA_MESA.vez;
  OBJETOS_DA_MESA.vez = v;
  MAPA.iniTab = 'turno';
  COMBATE.pend = null;
  if (MAPA.dnPend) MAPA.dnPend.ok = 1;
  desenhaIniciativa();
  desenhaBarraDaMesa();
  setTimeout(limpaPreparada, 600);
  piscarPassa(vAnt ? String(vAnt).split('|')[0] : null, I && I.dados.on ? I.dados.vez : null);
  if (!v || !SESSAO) return;
  const e = OBJETOS_DA_MESA.m.get(I.dados.vez),
    nome = e ? e.dados.n : 'um inimigo';
  if (ehMinhaVez()) COMBATE.reac = false;
  if (e && e.dados.u === usuarioLogado.id)
    setTimeout(() => {
      if (ehMinhaVez()) pedeSalvaguardaDeMorte();
    }, 900);
  if (e && e.dados.u === usuarioLogado.id && gavetaDaMesa() && $('#mapa')) faixaSuaVez(I.dados.r || 1);
  else if (e && e.dados.u === usuarioLogado.id)
    mostraRolagem({
      label: 'Iniciativa · rodada ' + (I.dados.r || 1),
      total: 'Sua vez!',
      det: (() => {
        const L = minhasCondicoesNaVez();
        return (L.length ? '🎭 Você está: <b>' + esc(L.join(', ')) + '</b>.<br>' : '') + 'Quando terminar, toque em “Encerrar meu turno” na iniciativa.';
      })()
    });
  else {
    const el = elementoDoAviso();
    el.innerHTML = `⚔ Rodada ${I.dados.r || 1}: vez de <b>${esc(nome)}</b>`;
    el.className = 'show';
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.className = ''), 5000);
  }
}
function piscarPassa(ant, atu) {
  if (!SESSAO) return;
  const mt = meuTokenNaCena();
  if (!mt) return;
  const d = mt.dados || {};
  const minha = id => {
    const e = id && OBJETOS_DA_MESA.m.get(id);
    return !!(e && e.dados && (e.dados.u === usuarioLogado.id || e.dados.tok === mt.id));
  };
  if (d.piscarEt && minha(atu)) {
    salvaDadosDoToken(mt, { plano: undefined, piscarEt: undefined });
    avisaNaMesa('👻 Piscar: você volta ao Plano Material no começo do seu turno.');
    return;
  }
  if (d.piscar && d.piscar.on && minha(ant) && !minha(atu)) {
    const s14 = d.piscar.sis === '2014',
      n = sorteiaFace(s14 ? 6 : 20),
      ok = s14 ? n >= 4 : n >= 11;
    mostraRolagem({
      label: 'Piscar · fim do turno',
      total: n,
      det: (s14 ? '1d6' : '1d20') + '[' + n + '] → ' + (ok ? 'você some para o Plano Etéreo até o começo do seu próximo turno' : 'você fica no Plano Material')
    });
    if (ok) salvaDadosDoToken(mt, { plano: 'etereo', piscarEt: true });
  }
}
function rolaIniciativa(mod, adv, t) {
  const V = vantagemNoTeste(t, 'ini'),
    m = juntaVantagem(V, adv, false),
    r = rolaExpressao(m > 0 ? '2d20kh1' : m < 0 ? '2d20kl1' : '1d20');
  mod += V.pen;
  return { v: r.total + mod, det: r.det + ' ' + comSinal(mod) + (textoDaVantagem(V) ? ' · ' + textoDaVantagem(V) : '') };
}
