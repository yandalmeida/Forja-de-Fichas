/* ---- névoa (fog of war) ---- */
function mpFogGeo() {
  const c = mpCel(),
    g = mpG(),
    w = mpW(),
    h = mpH();
  let x0 = (((+g.ox || 0) % c) + c) % c,
    y0 = (((+g.oy || 0) % c) + c) % c;
  if (x0 > 0) x0 -= c;
  if (y0 > 0) y0 -= c;
  return { c, x0, y0, cols: Math.ceil((w - x0) / c), rows: Math.ceil((h - y0) / c) };
}
function mpFogLe(s) {
  MP.fogS = s || '';
  const G = mpFogGeo();
  const p = String(s || '').split('|');
  const on = p[0] === 'f1' && p[6] === '1';
  let bits = new Uint8Array(G.cols * G.rows);
  if (p[0] === 'f1' && +p[1] === G.c && +p[2] === G.x0 && +p[3] === G.y0 && +p[4] === G.cols && +p[5] === G.rows) {
    try {
      const b = atob(p[7] || '');
      for (let i = 0; i < bits.length; i++) bits[i] = (b.charCodeAt(i >> 3) >> (i & 7)) & 1;
    } catch (e) {}
  }
  MP.fog = { on, bits, ...G };
}
function mpFogStr() {
  const F = MP.fog;
  if (!F) return '';
  let b = '';
  for (let i = 0; i < F.bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) if (F.bits[i + j]) v |= 1 << j;
    b += String.fromCharCode(v);
  }
  return ['f1', F.c, F.x0, F.y0, F.cols, F.rows, F.on ? 1 : 0, btoa(b)].join('|');
}
function mpFogOk() {
  const G = mpFogGeo();
  if (!MP.fog || MP.fog.c !== G.c || MP.fog.x0 !== G.x0 || MP.fog.y0 !== G.y0 || MP.fog.cols !== G.cols || MP.fog.rows !== G.rows) {
    const on = !!(MP.fog && MP.fog.on);
    MP.fog = { on, bits: new Uint8Array(G.cols * G.rows), ...G };
  }
  return MP.fog;
}
function mpFogCel(x, y) {
  const F = MP.fog;
  if (!F) return -1;
  const i = Math.floor((x - F.x0) / F.c),
    j = Math.floor((y - F.y0) / F.c);
  if (i < 0 || j < 0 || i >= F.cols || j >= F.rows) return -1;
  return j * F.cols + i;
}
function mpFogTapa(x, y) {
  const F = MP.fog;
  if (!F || !F.on) return false;
  const k = mpFogCel(x, y);
  return k >= 0 && !F.bits[k];
}
function mpFogPinta(w, prev) {
  const F = mpFogOk(),
    v = MP.fogFer.m === 'rev' ? 1 : 0,
    r = (+MP.fogFer.r || 1) - 1;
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
function mpFogRet(A, B) {
  const F = mpFogOk(),
    v = MP.fogFer.m === 'rev' ? 1 : 0;
  const i0 = Math.max(0, Math.floor((Math.min(A.x, B.x) - F.x0) / F.c)),
    i1 = Math.min(F.cols - 1, Math.floor((Math.max(A.x, B.x) - F.x0) / F.c)),
    j0 = Math.max(0, Math.floor((Math.min(A.y, B.y) - F.y0) / F.c)),
    j1 = Math.min(F.rows - 1, Math.floor((Math.max(A.y, B.y) - F.y0) / F.c));
  for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) F.bits[b * F.cols + a] = v;
}
function mpFogRender() {
  const cv = $('#mapaFog');
  if (!cv) return;
  const w = mpW(),
    h = mpH();
  if (cv.width !== w) cv.width = w;
  if (cv.height !== h) cv.height = h;
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  const x = cv.getContext('2d');
  x.clearRect(0, 0, w, h);
  const F = MP.fog;
  if (!F || !F.on) {
    cv.hidden = true;
    return;
  }
  cv.hidden = false;
  const M = SES && SES.souMestre;
  x.fillStyle = M ? 'rgba(20,16,30,.55)' : '#0b0a0d';
  x.fillRect(0, 0, w, h);
  for (let j = 0; j < F.rows; j++) for (let i = 0; i < F.cols; i++) if (F.bits[j * F.cols + i]) x.clearRect(F.x0 + i * F.c, F.y0 + j * F.c, F.c, F.c);
  if (M && MP.fd && !MP.fd.pin) {
    const A = MP.fd.a,
      B = MP.fd.b;
    x.strokeStyle = MP.fogFer.m === 'rev' ? '#f5c542' : '#7dd3fc';
    x.lineWidth = 3 / (MP.vw.z || 1);
    x.setLineDash([10, 6]);
    x.strokeRect(Math.min(A.x, B.x), Math.min(A.y, B.y), Math.abs(B.x - A.x), Math.abs(B.y - A.y));
    x.setLineDash([]);
  }
}
let fogT = null;
function mpFogSalva() {
  clearTimeout(fogT);
  fogT = setTimeout(async () => {
    if (!SES || !SES.souMestre) return;
    const s = mpFogStr(),
      now = Date.now();
    MP.fogS = s;
    mpSend('fog', { s });
    if (MP.and) {
      const o = MO.m.get(MP.and);
      if (o) await andGrava({ id: o.id, dados: { ...o.dados, fog: s } });
      return;
    }
    MP.fogB = s;
    let r;
    if (MP.meta && !MP.meta.local) r = await SB.from('sessao_mapa').update({ fog: s, v: now }).eq('sessao', SES.id);
    else {
      r = await SB.from('sessao_mapa').upsert({ sessao: SES.id, img: null, w: mpW(), h: mpH(), grade: mpG(), v: now, iv: 0, fog: s });
      if (r && !r.error) {
        MP.meta = { ...(MP.meta || {}), w: mpW(), h: mpH(), grade: mpG(), v: now, iv: 0 };
        delete MP.meta.local;
      }
    }
    if (r && r.error) {
      if (/fog|column/i.test(r.error.message || '')) {
        MP.v2 = false;
        sesAvisoTxt('Para usar a névoa, rode o arquivo supabase_mapa2.sql no Supabase.');
      } else sesAvisoTxt('Não foi possível salvar a névoa: ' + r.error.message);
      return;
    }
    if (MP.meta) MP.meta.v = now;
  }, 350);
}
function mpFogBoxHTML() {
  const F = MP.fog,
    f = MP.fogFer;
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
 ${f.f === 'pin' ? `<div class="seg" style="width:auto" aria-label="Tamanho do pincel">${[1, 2, 3].map(n => `<button data-a="mpfogf" data-k="r" data-v="${n}" class="${+f.r === n ? 'on' : ''}">${n === 1 ? '1 quadrado' : n === 2 ? '3×3' : '5×5'}</button>`).join('')}</div>` : ''}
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
async function mpTrocaImg(tk, u) {
  MP.imgs[tk.id] = u || '';
  mpToksRender();
  mpSend('dd', { id: tk.id, d: tk.dados || {}, i1: u || '' });
  const r = await SB.from('sessao_tokens')
    .update({ img: u || null })
    .eq('id', tk.id);
  if (r && r.error) sesAvisoTxt('Não foi possível trocar a imagem: ' + r.error.message);
}
/* depois de uma gravação minha, ignora por instantes as cópias antigas que ainda chegam do banco */
/* ---- sincronia dos tokens ----
   TOV guarda, por um instante, o que acabou de mudar (aqui ou por aviso de outra pessoa). O eco do banco pode ser mais velho que isso e não pode desfazer.
   c = colunas (x, y, tam…), d = chaves de dados; n = gravações em andamento, t = hora da última mudança */
const TOV = new Map(),
  TOV_MS = 1500;
const tovDe = id => {
  let o = TOV.get(id);
  if (!o) TOV.set(id, (o = { c: {}, d: {} }));
  return o;
};
const tovVale = e => !!e && (e.n > 0 || Date.now() - e.t < TOV_MS);
function tovMarca(id, g, obj, meu) {
  const o = tovDe(id)[g];
  for (const k in obj) {
    const e = (o[k] = o[k] || { n: 0 });
    e.v = obj[k];
    e.t = Date.now();
    if (meu) e.n++;
  }
}
function tovSolta(id, g, ks) {
  const o = tovDe(id)[g];
  ks.forEach(k => {
    const e = o[k];
    if (e) {
      e.n = Math.max(0, e.n - 1);
      e.t = Date.now();
    }
  });
}
let tovT = 0;
const tovConfere = () => {
  clearTimeout(tovT);
  tovT = setTimeout(() => {
    if (SES && !MP.off) mpCarregaToks();
  }, TOV_MS + 300);
};
const igualJ = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
/* junta uma linha do banco no token, sempre no mesmo objeto, para ninguém ficar com uma cópia velha na mão */
function tokRecebe(row) {
  const a = MP.toks.get(row.id) || {},
    O = TOV.get(row.id),
    arr = MP.drag && MP.drag.id === row.id;
  let dif = false;
  for (const k in row) {
    if (k === 'dados') continue;
    const e = O && O.c[k];
    if (arr && (k === 'x' || k === 'y')) continue;
    if (tovVale(e)) {
      if (e.v !== row[k]) dif = true;
      continue;
    }
    a[k] = row[k];
    dsfCom(row.id, { [k]: row[k] });
  }
  if (row.dados !== undefined) {
    const d = { ...(row.dados || {}) };
    if (O)
      for (const k in O.d) {
        const e = O.d[k];
        if (!tovVale(e)) continue;
        if (!igualJ(e.v, d[k])) dif = true;
        if (e.v === undefined) delete d[k];
        else d[k] = e.v;
      }
    a.dados = d;
  }
  MP.toks.set(row.id, a);
  if (dif) tovConfere();
  return a;
}
/* grava colunas do token (posição, tamanho, oculto…) */
async function tokCols(id, cols) {
  const ks = Object.keys(cols);
  dsfMarca(id, 'c', DSF.com.get(id) || {}, cols);
  dsfCom(id, cols);
  tovMarca(id, 'c', cols, true);
  try {
    return await SB.from('sessao_tokens').update(cols).eq('id', id);
  } finally {
    tovSolta(id, 'c', ks);
  }
}
/* aplica só as chaves mudadas; undefined apaga */
function tokPatch(t, p) {
  const d = { ...(t.dados || {}) };
  for (const k in p) {
    if (p[k] === undefined) delete d[k];
    else d[k] = p[k];
  }
  t.dados = d;
}
/* grava só as chaves mudadas: com a função token_dados no banco, duas pessoas mudando o mesmo token não se apagam. Sem ela, grava o conjunto todo, como antes */
async function tokGravaDados(t, patch, extra) {
  const q = c => SB.from('sessao_tokens').update(c).eq('id', t.id),
    i2 = extra && extra.i2 !== undefined ? { img2: extra.i2 } : null;
  if (!MP.semRpc) {
    const p = {},
      rm = [];
    for (const k in patch) {
      if (patch[k] === undefined) rm.push(k);
      else p[k] = patch[k];
    }
    const r = await SB.rpc('token_dados', { p_id: t.id, p_patch: p, p_tira: rm });
    if (!r.error) return i2 ? q(i2) : r;
    if (!/token_dados|PGRST202|schema cache/i.test((r.error.code || '') + ' ' + (r.error.message || ''))) return r;
    MP.semRpc = true;
  }
  return q({ dados: t.dados, ...(i2 || {}) });
}
async function mpDadosSalva(t, patch, extra) {
  const id = t.id,
    ks = Object.keys(patch),
    vivo = MP.toks.get(id);
  dsfMarca(id, 'd', { ...((vivo || t).dados || {}) }, patch);
  tokPatch(t, patch);
  if (vivo && vivo !== t) tokPatch(vivo, patch);
  tovMarca(id, 'd', patch, true);
  mpToksRender();
  setTimeout(() => {
    MP.selH = '';
    mpSelRender();
  }, 0);
  {
    const p = {},
      rm = [];
    ks.forEach(k => (patch[k] === undefined ? rm.push(k) : (p[k] = patch[k])));
    mpSend('dd', { id, p, rm, d: (vivo || t).dados, ...(extra || {}) });
  }
  MP.dq = MP.dq || {};
  const r = await (MP.dq[id] = (MP.dq[id] || Promise.resolve())
    .catch(() => {})
    .then(() => tokGravaDados(MP.toks.get(id) || t, patch, extra))
    .finally(() => tovSolta(id, 'd', ks)));
  if (r && r.error)
    sesAvisoTxt(
      /dados|img2|column/i.test(r.error.message || '')
        ? 'Rode o arquivo supabase_mapa2.sql no Supabase para usar PV, condições e formas nos tokens.'
        : 'Não foi possível salvar o token: ' + r.error.message
    );
}
/* ---------- desfazer do mestre ----------
   Cada entrada junta o que mudou num mesmo instante: it = chaves de token (antes a, depois d), pc = dano ou cura em personagem, ini = virada de turno, objs = pedidos criados */
const DSF = { L: [], g: null, mudo: 0, com: new Map(), vi: new Set(), sid: null, rt: 0 },
  DSF_MAX = 40;
const dsfOn = () => {
  if (!SES || !SES.souMestre || DSF.mudo) return false;
  if (DSF.sid !== SES.id) {
    DSF.sid = SES.id;
    DSF.L = [];
    DSF.g = null;
  }
  return true;
};
const cpy = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const dsfPinta = () => {
  clearTimeout(DSF.rt);
  DSF.rt = setTimeout(() => {
    if (SES) {
      iniRender();
      if (MP.grp === 'cmb') renderSessaoBar();
    }
  }, 60);
};
function dsfEnt(novo) {
  const now = Date.now(),
    u = DSF.L[DSF.L.length - 1];
  if (!novo) {
    if (DSF.g) return DSF.g;
    if (u && !u.ini && now - u.t < 350 && now - u.h < 1500) {
      u.t = now;
      return u;
    }
  }
  const e = { id: uid(), h: now, t: now, it: [], pc: [], objs: [] };
  DSF.L.push(e);
  if (DSF.L.length > DSF_MAX) DSF.L.shift();
  dsfPinta();
  return e;
}
function dsfMarca(id, g, antes, depois) {
  if (!dsfOn()) return;
  if (g === 'd' && DSF.g && DSF.g.foto && DSF.g.foto.has(id)) antes = DSF.g.foto.get(id);
  const mud = Object.keys(depois).filter(k => k !== 'zt' && k !== 'atualizado' && !igualJ(antes[k], depois[k]) && !(g === 'c' && antes[k] === undefined));
  if (!mud.length) return;
  const E_ = dsfEnt(),
    t = MP.toks.get(id),
    nm = t ? mpInfo(t).nome : 'Token';
  mud.forEach(k => {
    const x = E_.it.find(i => i.id === id && i.g === g && i.k === k);
    if (x) x.d = cpy(depois[k]);
    else E_.it.push({ id, g, k, nm, a: cpy(antes[k]), d: cpy(depois[k]) });
  });
}
const dsfCom = (id, c) => {
  const o = DSF.com.get(id) || {};
  ['x', 'y', 'tam', 'oculto'].forEach(k => {
    if (c[k] !== undefined) o[k] = c[k];
  });
  DSF.com.set(id, o);
};
function dsfPc(p) {
  if (!dsfOn() || (p.oid && DSF.vi.has(p.oid))) return;
  if (p.oid) DSF.vi.add(p.oid);
  dsfEnt().pc.push(p);
}
/* valor a gravar quando outra pessoa já mexeu de novo: PV por diferença, listas por item; o resto fica como está */
function dsfTres(k, alvo, de, cur, max) {
  if (igualJ(cur, de)) return [true, alvo];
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
function dsfAplica(E_, volta) {
  const perd = new Set();
  DSF.mudo++;
  try {
    const ids = [...new Set(E_.it.map(i => i.id))];
    ids.forEach(id => {
      const t = MP.toks.get(id),
        L = E_.it.filter(i => i.id === id);
      if (!t) {
        perd.add(L[0].nm);
        return;
      }
      const p = {},
        c = {};
      L.forEach(i => {
        const alvo = cpy(volta ? i.a : i.d),
          de = volta ? i.d : i.a;
        if (i.g === 'd') {
          const r = dsfTres(i.k, alvo, de, (t.dados || {})[i.k], (t.dados || {}).max);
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
        tokCols(id, { ...c, atualizado: new Date().toISOString() });
        if ('x' in c || 'y' in c) {
          mpTokPos(t);
          mpSend('mv', { id, x: t.x, y: t.y });
        }
      }
      if (Object.keys(p).length) mpDadosSalva(t, p);
    });
    if (E_.ini && iniObj()) {
      const I = iniObj(),
        v = volta ? E_.ini.a : E_.ini.d;
      if (v && I.dados.on && I.dados.cid === v.cid) moSalva({ ...I, dados: cpy(v) });
      else perd.add('turno');
    }
    if (volta) {
      const vivos = E_.objs.filter(id => MO.m.has(id));
      if (vivos.length) moApaga(vivos);
      E_.pc.forEach(x => {
        if (x.own) dsfFicha(x.own);
        else {
          moApaga(x.oid);
          moSalva({ id: 'dz' + uid(), tipo: 'desf', dados: { ref: x.oid, tok: x.tok, mb: x.mb, ts: Date.now() } });
        }
      });
    }
  } finally {
    DSF.mudo--;
  }
  mpToksRender();
  return [...perd];
}
const DSF_K = {
  eco: 'ação ou movimento',
  exa: 'exaustão',
  plano: 'plano',
  vinv: 'ver invisível',
  auras: 'auras',
  lado: 'lado',
  mu: 'usos',
  mon: 'ficha',
  max: 'PV máximos',
  ca: 'CA'
};
function dsfTx(E_) {
  const P = [];
  if (E_.ini) P.push('Turno: ' + E_.ini.de + ' → ' + E_.ini.pa);
  const ids = [...new Set(E_.it.map(i => i.id))];
  ids.forEach(id => {
    const L = E_.it.filter(i => i.id === id),
      q = [],
      g = k => L.find(i => i.k === k);
    const hp = g('hp'),
      te = g('temp'),
      co = g('cond'),
      ef = g('efs');
    if (hp) {
      const v = (+hp.d || 0) - (+hp.a || 0);
      q.push(hp.a === undefined ? 'PV definidos' : (v < 0 ? '−' + -v : '+' + v) + ' PV');
    }
    if (te && !hp) {
      const v = (+te.d || 0) - (+te.a || 0);
      q.push((v < 0 ? '−' + -v : '+' + v) + ' PV temp.');
    }
    if (co) {
      const a = co.a || [],
        d = co.d || [];
      d.filter(k => !a.includes(k)).forEach(k => q.push('+ ' + condNm(k)));
      a.filter(k => !d.includes(k)).forEach(k => q.push('− ' + condNm(k)));
    } else if (ef) {
      const a = ef.a || [],
        d = ef.d || [],
        n = d.filter(e => !a.some(x => x.id === e.id)),
        s_ = a.filter(e => !d.some(x => x.id === e.id));
      n.forEach(e => q.push('+ ' + e.n));
      s_.forEach(e => q.push('− ' + e.n));
      if (!n.length && !s_.length && !E_.ini) q.push('efeitos');
    }
    if (g('x') || g('y')) q.push('moveu');
    if (g('tam')) q.push('tamanho');
    if (g('oculto')) q.push(g('oculto').d ? 'ocultou' : 'mostrou');
    if (!q.length) {
      const o = [...new Set(L.map(i => DSF_K[i.k] || 'alteração'))];
      if (!E_.ini) q.push(o.slice(0, 2).join(', '));
    }
    if (q.length) P.push(L[0].nm + ': ' + q.slice(0, 3).join(', '));
  });
  E_.pc.forEach(x => P.push(x.nm + ': ' + (x.cura ? '+' : '−') + x.v + ' PV'));
  return P.slice(0, 3).join(' · ') + (P.length > 3 ? ' · mais ' + (P.length - 3) : '') || 'Alteração';
}
const dsfUlt = () => (SES && SES.souMestre && DSF.sid === SES.id ? DSF.L[DSF.L.length - 1] : null);
function dsfVolta(n) {
  if (!SES || !SES.souMestre || MO.avz) return;
  const F_ = [];
  let perd = [];
  for (let i = 0; i < (n || 1); i++) {
    const E_ = dsfUlt();
    if (!E_ || (DSF.g && DSF.g === E_)) break;
    DSF.L.pop();
    perd = perd.concat(dsfAplica(E_, true));
    rsDesfaz(E_);
    F_.push(E_);
  }
  if (!F_.length) {
    sesAvisoTxt('↶ Nada para desfazer.');
    return;
  }
  dsfPinta();
  const tx =
      '↶ Desfeito: ' +
      esc(F_.length > 1 ? F_.length + ' mudanças' : dsfTx(F_[0])) +
      (perd.length ? ' <small>(não deu: ' + esc([...new Set(perd)].join(', ')) + ')</small>' : ''),
    pode = F_.every(E_ => !E_.pc.length && !E_.objs.length);
  desfaz(
    tx,
    () => {
      if (!pode) return;
      [...F_].reverse().forEach(E_ => {
        dsfAplica(E_, false);
        E_.t = 0;
        DSF.L.push(E_);
      });
      dsfPinta();
      sesAvisoTxt('↷ Refeito.');
    },
    9000,
    pode ? 'Refazer' : ''
  );
}
function dsfModal() {
  const L = SES && SES.souMestre && DSF.sid === SES.id ? [...DSF.L].reverse() : [];
  modal(
    `<h3>🕘 Últimas mudanças</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Da mais nova para a mais antiga. Desfazer uma antiga` +
      ` desfaz também as que vieram depois dela.</p>` +
      `<div class="cfgl" style="max-height:55vh;overflow:auto">${L.map((E_, i) => `<button class="cfgi" data-a="dsfate" data-v="${i + 1}"><b>${esc(dsfTx(E_))}</b><i>${new Date(E_.h).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</i>` + `<small>${i ? 'Desfazer estas ' + (i + 1) : 'Desfazer só esta'}</small></button>`).join('') || '<p class="mute">Nenhuma mudança nesta sessão ainda.</p>'}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `</div>`
  );
}
/* no app do jogador: guarda como a ficha estava em volta de cada dano recebido, para poder voltar */
const DNLK = () => 'forja.dnl.' + (SES ? SES.id : ''),
  dnlLe = () => {
    try {
      return JSON.parse(localStorage.getItem(DNLK()) || '[]') || [];
    } catch (e) {
      return [];
    }
  };
const fichaFoto = f => ({ at: +(f.pv || {}).atual || 0, te: +(f.pv || {}).temp || 0, mo: cpy(f.morte || { s: 0, f: 0 }), co: f.conc || '' });
function dnlGuarda(ref, a, d) {
  try {
    localStorage.setItem(DNLK(), JSON.stringify(dnlLe().concat([{ ref, a, d }]).slice(-40)));
  } catch (e) {}
}
function dsfFicha(S_) {
  FH.mudo++;
  try {
    dsfFicha0(S_);
  } finally {
    FH.mudo--;
  }
}
function dsfFicha0(S_) {
  const f = minhaFicha();
  if (!f) return;
  const { a, d } = S_;
  if (ehCpr(f)) {
    const mx = cpCalc(f).pv;
    f.pv = f.pv || { atual: mx, temp: 0 };
    f.pv.atual = Math.min(mx, (+f.pv.atual || 0) + a.at - d.at);
    save(f);
    const m = sesMembros.find(x => x.user_id === SBuser.id);
    if (m) m.ficha = clone(f);
    if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
    mpToksRender();
    return;
  }
  const c = calc(f);
  f.pv = f.pv || { atual: c.pv, temp: 0 };
  const p0 = +f.pv.atual || 0;
  f.pv.atual = Math.max(0, Math.min(c.pv, p0 + a.at - d.at));
  f.pv.temp = Math.max(0, (+f.pv.temp || 0) + a.te - d.te);
  if (f.pv.atual > 0) f.morte = { s: 0, f: 0 };
  else if (igualJ(f.morte, d.mo)) f.morte = cpy(a.mo);
  if ((f.conc || '') === d.co) f.conc = a.co;
  save(f);
  const m = sesMembros.find(x => x.user_id === SBuser.id);
  if (m) m.ficha = clone(f);
  if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
  mpToksRender();
  show({
    label: SES.souMestre ? 'Desfeito' : 'O mestre desfez uma mudança',
    total: '↶',
    det: `${esc(f.nome || '')}: ${f.pv.atual}/${c.pv} PV${f.pv.temp ? ' (+' + f.pv.temp + ' temp.)' : ''}`
  });
}
function desfProcessa() {
  const M = SES.souMestre,
    fe = dFeito(),
    agora = Date.now();
  [...MO.m.values()]
    .filter(o => o.tipo === 'desf' && o.dados)
    .forEach(o => {
      const d = o.dados;
      if (M && agora - (+d.ts || 0) > 24 * 3600 * 1000) {
        moApaga(o.id);
        return;
      }
      if (fe.has(o.id) || d.mb !== SBuser.id || !minhaFicha()) return;
      dFeitoAdd(o.id);
      const it = rqLe().find(x => x.ref === d.ref);
      if (it) {
        const r = $('#rcm');
        if (r && r.dataset.id === it.id) closeModal();
        reacTira(it);
        sesAvisoTxt('↶ O mestre desfez o dano.');
        return;
      }
      if (!fe.has(d.ref)) {
        dFeitoAdd(d.ref);
        return;
      }
      const S_ = dnlLe().find(x => x.ref === d.ref);
      if (S_) dsfFicha(S_);
    });
}
function mpImersivo(on) {
  if (!!MP.cheio === !!on) return;
  MP.cheio = !!on;
  const w = $('#mapaWrap');
  if (w) w.classList.toggle('mpcheio', MP.cheio);
  document.body.classList.toggle('semrolar', MP.cheio);
  document.body.classList.toggle('imersivo', MP.cheio);
  try {
    if (on && !document.fullscreenElement && document.documentElement.requestFullscreen)
      document.documentElement
        .requestFullscreen()
        .then(() => {
          MP.fsApi = true;
        })
        .catch(() => {});
    else if (!on && document.fullscreenElement && MP.fsApi) {
      MP.fsApi = false;
      document.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
  renderSessaoBar();
  MP.vw.ok = false;
  setTimeout(mpFit, 60);
  setTimeout(mpFit, 400);
}
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && MP.fsApi) {
    MP.fsApi = false;
    if (MP.cheio) mpImersivo(false);
  }
});
window.addEventListener('resize', () => {
  if (typeof mpSelPos === 'function') mpSelPos();
});
document.addEventListener(
  'toggle',
  e => {
    if (e.target.classList && e.target.classList.contains('redd')) window._redOpen = e.target.open;
    if (e.target.classList && e.target.classList.contains('defd')) window._defOpen = e.target.open;
    if (e.target.classList && e.target.classList.contains('mpmais')) {
      MP.selMais = e.target.open;
      requestAnimationFrame(mpSelPos);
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
    SES &&
    view === 'sessao' &&
    sesAba === 'mapa' &&
    !$('#modalroot').innerHTML &&
    !(e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))
  ) {
    e.preventDefault();
    act.dsfvai();
    return;
  }
  if (
    (e.key === 'Delete' || e.key === 'Backspace') &&
    SES &&
    view === 'sessao' &&
    !$('#modalroot').innerHTML &&
    !(e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))
  ) {
    const ids = MP.msel && MP.msel.size ? [...MP.msel].filter(k => k.startsWith('tk:')).map(k => k.slice(3)) : MP.sel ? [MP.sel] : [];
    if (ids.length) {
      e.preventDefault();
      if (MP.msel && MP.msel.size) {
        act.mselrm({ dataset: {} });
      } else tokApagar(ids);
      return;
    }
  }
  if (e.key === 'Escape' && MP.msel && MP.msel.size && !$('#modalroot').innerHTML) {
    MP.msel = new Set();
    mselRender();
    return;
  }
  if (e.key === 'Escape' && MP.cheio && !$('#modalroot').innerHTML) mpImersivo(false);
});

/* ---- objetos da mesa (sessao_objs): iniciativa, áreas... ---- */
/* o que quase não muda chega na hora pelo tempo real; a conferência de rotina só baixa tudo de novo a cada 5 minutos */
const MO_FIXO = ['cand', 'muro', 'luz', 'tp', 'des', 'cena', 'dia', 'enc', 'andar'];
async function moCarrega() {
  if (!SES || MO.off || MO.busy) return;
  MO.busy = true;
  const sid = SES.id,
    leve = MP.rt && MO.fullS === sid && Date.now() - (MO.full || 0) < 300000;
  let r;
  try {
    const q = SB.from('sessao_objs').select('id,sessao,tipo,dono,oculto,dados').eq('sessao', sid);
    r = await (leve ? q.not('tipo', 'in', '(' + MO_FIXO.join(',') + ')') : q);
  } catch (e) {
    MO.busy = false;
    return;
  }
  MO.busy = false;
  MO.last = Date.now();
  if (!SES) return;
  if (r.error) {
    if (/sessao_objs|relation|does not exist|schema cache/i.test(r.error.message || '')) {
      MO.off = true;
      moRender();
    }
    return;
  }
  const vis = new Set();
  (r.data || []).forEach(o => {
    if (moMorto(o.id)) return;
    vis.add(o.id);
    moRecebe(o);
  });
  [...MO.m.keys()].forEach(id => {
    if (!vis.has(id) && !movVale(id) && !(leve && MO_FIXO.includes((MO.m.get(id) || {}).tipo))) MO.m.delete(id);
  });
  if (!leve) {
    MO.full = Date.now();
    MO.fullS = sid;
  }
  moRender();
}
function moTick() {
  if (!SES || MO.off) return;
  cpCombProcessa();
  reacMostra();
  ajSobra();
  concVigia();
  if (Date.now() - MO.last > (MP.rt ? 15000 : 5000)) moCarrega();
}
function moRender() {
  MO.ver = (MO.ver || 0) + 1;
  if (MP.and) {
    const o = MO.m.get(MP.and),
      s = o && (o.dados.fog || '');
    if (o && s !== (MP.fogS || '') && !(MP.fogAb && SES.souMestre)) {
      mpFogLe(s);
      mpFogRender();
    }
  }
  diaPinta();
  if (SES && !MO.off) desfProcessa();
  danoProcessa();
  svProcessa();
  cpCombProcessa();
  efSvProcessa();
  zonaSvProcessa();
  svRender();
  mpObjsRender();
  iniFimProcessa();
  condProcessa();
  iniRender();
  sqChecaNovo();
  somAplica();
  climaAplica();
  relAtualiza();
  if (view === 'sessao' && sesAba === 'mapa') mpToksRender();
  iniAnuncia();
  cbAnuncia();
}
function moErro(e) {
  const ms = (e && e.message) || '';
  /* recusa de permissão (RLS) não é tabela faltando: não desliga a mesa */
  if ((e && e.code === '42501') || /row-level security|permission denied/i.test(ms)) {
    sesAvisoTxt(
      '⚠ O banco não deixou gravar isso (permissão). ' + (SES && SES.souMestre ? '' : 'Peça ao mestre para conferir se o site está atualizado no Supabase.')
    );
    return;
  }
  if (/relation .*sessao_objs|sessao_objs.* does not exist|schema cache/i.test(ms)) {
    MO.off = true;
    sesAvisoTxt('Rode o arquivo supabase_mesa2.sql no Supabase para usar iniciativa, áreas e os outros ' + 'recursos novos da mesa.');
    moRender();
  } else sesAvisoTxt('Não foi possível salvar: ' + ((e && e.message) || e));
}
/* mesmo cuidado com os objetos: o eco atrasado do que eu acabei de gravar não volta a versão antiga */
const MOV = new Map(),
  movVale = id => tovVale(MOV.get(id)),
  movMarca = (id, meu) => {
    const e = MOV.get(id) || { n: 0 };
    e.t = Date.now();
    if (meu) e.n++;
    MOV.set(id, e);
  },
  movSolta = id => {
    const e = MOV.get(id);
    if (e) {
      e.n = Math.max(0, e.n - 1);
      e.t = Date.now();
    }
  };
let movT = 0;
const movConfere = () => {
  clearTimeout(movT);
  movT = setTimeout(() => {
    if (SES && !MO.off) moCarrega();
  }, TOV_MS + 300);
};
function moRecebe(o) {
  if (o.oculto && SES && !SES.souMestre && o.dono !== SBuser.id) {
    MO.m.delete(o.id);
    return;
  }
  const a = MO.m.get(o.id);
  if (movVale(o.id)) {
    if (!a || !igualJ(a.dados, o.dados) || !!a.oculto !== !!o.oculto) movConfere();
    if (a) return;
  }
  MO.m.set(o.id, o);
}
/* ---- desfazer do que a pessoa pôs, mudou ou apagou no mapa ----
   só entra o que ela fez por uma ferramenta: obGrava(rótulo, ação) */
const OBH = { L: [], g: null, sid: null },
  obLe = () => {
    if (!SES) return [];
    if (OBH.sid !== SES.id) {
      OBH.sid = SES.id;
      OBH.L = [];
    }
    return OBH.L;
  };
function obGrava(rot, fn, junta) {
  const L = obLe(),
    u = L[L.length - 1],
    E_ = junta && u && u.rot === rot && Date.now() - u.t < 1200 ? u : { rot, t: Date.now(), it: new Map() };
  OBH.g = E_;
  let r;
  try {
    r = fn();
  } finally {
    OBH.g = null;
  }
  if (E_.it.size) {
    E_.t = Date.now();
    if (E_ !== u) {
      L.push(E_);
      if (L.length > 40) L.shift();
    }
    hzPinta();
  }
  return r;
}
function obNota(id, dep) {
  if (!OBH.g) return;
  const a = MO.m.get(id),
    x = OBH.g.it.get(id);
  if (x) x.d = dep ? cpy(dep) : null;
  else OBH.g.it.set(id, { a: a ? cpy(a) : null, d: dep ? cpy(dep) : null });
}
const obSo = o => o && { dados: o.dados, oculto: !!o.oculto };
function obAplica(E_, volta) {
  MP.andN = 1;
  try {
    return obAplica_(E_, volta);
  } finally {
    MP.andN = 0;
  }
}
function obAplica_(E_, volta) {
  const fora = [];
  let pulou = 0;
  E_.it.forEach((x, id) => {
    const alvo = volta ? x.a : x.d,
      de = volta ? x.d : x.a,
      cur = MO.m.get(id) || null;
    if (cur ? !de || !igualJ(obSo(cur), obSo(de)) : !!de) {
      pulou++;
      return;
    }
    if (alvo) moSalva(cpy(alvo));
    else fora.push(id);
  });
  if (fora.length) moApaga(fora);
  if (MP.murLast && !MO.m.has(MP.murLast)) MP.murLast = null;
  return pulou;
}
function obVolta() {
  const L = obLe(),
    E_ = L.pop();
  if (!E_) return false;
  const p = obAplica(E_, true);
  hzPinta();
  desfaz(
    '↶ Desfeito: ' + esc(E_.rot) + (p ? ' <small>(' + p + ' mudou depois e ficou como está)</small>' : ''),
    () => {
      obAplica(E_, false);
      E_.t = Date.now();
      obLe().push(E_);
      hzPinta();
      sesAvisoTxt('↷ Refeito.');
    },
    9000,
    'Refazer'
  );
  return true;
}
const obApagou = (n, um, varios) => {
  if (n) desfaz(n > 1 ? n + ' ' + varios : um, () => obVolta());
};
async function moSalva(o) {
  if (MO.off) {
    moErro({ message: 'sessao_objs' });
    return false;
  }
  if (MP.and && !MP.andN && !MO.m.has(o.id) && AND_T.includes(o.tipo) && o.dados && o.dados.and === undefined) o.dados = { ...o.dados, and: MP.and };
  obNota(o.id, o);
  const ex = MO.m.has(o.id);
  o.sessao = SES.id;
  o.dono = o.dono || SBuser.id;
  MO.m.set(o.id, o);
  movMarca(o.id, true);
  if (!ex && DSF.g && o.tipo === 'sv' && dsfOn()) DSF.g.objs.push(o.id);
  moRender();
  if (!o.oculto) mpSend('obj', { o });
  let r;
  try {
    r = ex
      ? await SB.from('sessao_objs').update({ dados: o.dados, oculto: !!o.oculto, atualizado: new Date().toISOString() }).eq('id', o.id)
      : await SB.from('sessao_objs').insert({ id: o.id, sessao: SES.id, tipo: o.tipo, dono: o.dono, oculto: !!o.oculto, dados: o.dados });
  } finally {
    movSolta(o.id);
  }
  if (r && r.error) {
    moErro(r.error);
    return false;
  }
  return true;
}
const MORM = new Set(),
  moMorto = id => MORM.has(id),
  moMata = id => {
    if (/^(sv|cn|dn|fimt-)/.test(String(id))) {
      MORM.add(id);
      if (MORM.size > 800) MORM.delete(MORM.values().next().value);
    }
  };
async function moApaga(ids) {
  ids = [].concat(ids).filter(Boolean);
  if (!ids.length) return;
  ids.forEach(id => {
    if (MO.m.has(id)) obNota(id, null);
  });
  ids.forEach(moMata);
  ids.forEach(id => {
    MOV.delete(id);
    MO.m.delete(id);
    mpSend('objdel', { id });
  });
  moRender();
  const r = await SB.from('sessao_objs').delete().in('id', ids);
  if (r && r.error) moErro(r.error);
}
const moPode = o => !!(SES && o && (SES.souMestre || o.dono === SBuser.id));
const nickMembro = u => (sesMembros.find(m => m.user_id === u) || {}).nick || (SES && SES.mestre === u ? 'Mestre' : 'Jogador');

/* ---- iniciativa ---- */
const iniObj = () => SES && MO.m.get('ini-' + SES.id);
const iniLigada = () => !!(iniObj() && iniObj().dados && iniObj().dados.on);
const iniModo = () => {
  const I = iniObj();
  return !!(I && I.dados && (I.dados.on || I.dados.prep));
};
/* ---- regras de turno ---- */
const CB = { reac: false, go: null, passe: false };
const cbCfg = () => {
  const o = SES && MO.m.get('cfg-' + SES.id);
  return (o && o.dados) || {};
};
const cbTrava = () => !!SES && !MO.off && cbCfg().trava !== false;
const cbMeuTok = t => !!(t && (t.membro === SBuser.id || (!t.membro && t.dono === SBuser.id)));
function cbMinhaVez() {
  const I = iniObj();
  if (!I || !I.dados || !I.dados.on) return false;
  const e = MO.m.get(I.dados.vez);
  if (!e || !e.dados) return false;
  if (e.dados.u === SBuser.id) return true;
  return [e.dados.tok, ...(e.dados.toks || [])].some(id => cbMeuTok(id && MP.toks.get(id)));
}
function cbVezNome() {
  const I = iniObj(),
    e = I && I.dados && MO.m.get(I.dados.vez);
  return e && e.dados ? e.dados.n || '?' : '?';
}
function cbPode(go) {
  if (CB.passe) {
    CB.passe = false;
    return true;
  }
  if (!SES || SES.souMestre || !cbTrava()) return true;
  if (!MO.last && !CB.carr) {
    CB.carr = true;
    moCarrega().then(() => {
      CB.carr = false;
      if (MO.last) go();
    });
    return false;
  }
  const I = iniObj();
  if (!I || !I.dados || !I.dados.on) {
    const prep = iniModo(),
      semIni = prep && !iniEnts().some(e => e.dados.u === SBuser.id) && !!mpFicha(SBuser.id).c;
    modal(
      `<h3>⚔ Fora de combate</h3><p>${prep ? 'O mestre está preparando o combate. Role sua iniciativa e espere ele começar: aí cada um age na sua vez.' : 'Ataques, magias ofensivas e pedidos de salvaguarda só valem com o combate ativo. ' + 'Peça ao mestre para ativar o modo combate.'}</p>` +
        (`<div class="row" style="justify-content:flex-end;gap:8px">${semIni ? '<button class="btn pri" data-a="inimeum">🎲 Rolar iniciativa</button>' : ''}<button` +
          ` class="btn" data-a="fechamodal">Ok</button>`) +
        `</div>`
    );
    return false;
  }
  if (cbMinhaVez()) return true;
  CB.go = go;
  if (SES && sesCpr(SES)) {
    modal(
      `<h3>⏳ Não é sua vez</h3><p>Agora é a vez de <b>${esc(cbVezNome())}</b>. Em Cyberpunk você só age no seu turno; se o mestre deixar, ele libera.</p>` +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Ok</button>` +
        `</div>`
    );
    return false;
  }
  modal(
    `<h3>⏳ Não é sua vez</h3><p>Agora é a vez de <b>${esc(cbVezNome())}</b>. Fora do seu turno você só age com a sua <b>reação</b>, como` +
      ` um ataque de oportunidade.</p>` +
      `<p class="mute" style="margin:0 0 10px">${incapDe(aoeMeuTok()) ? '🚫 Você está ' + condNm(incapDe(aoeMeuTok())) + ' e não pode usar reações.' : cbReacUsada() ? 'Você já usou a reação nesta rodada. Ela volta no começo do seu turno.' : '⚡ Reação disponível.'}</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>${cbReacUsada() || incapDe(aoeMeuTok()) ? '' : '<button class="btn pri" data-a="cbreac">⚡ Usar reação</button>'}</div>`
  );
  return false;
}
function cbMove(t) {
  if (!SES || SES.souMestre || !cbTrava() || !iniLigada() || cbMinhaVez()) return true;
  sesAvisoTxt('⏳ Não é sua vez: seu token só anda no seu turno (agora é a vez de ' + cbVezNome() + ').');
  return false;
}
async function iniAvanca(dir) {
  if (MO.avz) return;
  MO.avz = true;
  let dg = null;
  try {
    const I = iniObj(),
      L = iniEnts();
    if (!I || !L.length) return;
    const D = I.dados;
    if (dsfOn()) {
      dg = DSF.g = dsfEnt(true);
      dg.ini = { a: cpy(D), de: cbVezNome(), pa: '' };
      /* a virada mexe nos efeitos direto no objeto: guarda uma foto antes */ dg.foto = new Map([...MP.toks.values()].map(t => [t.id, cpy(t.dados || {})]));
    }
    let i = L.findIndex(e => e.id === D.vez),
      r = +D.r || 1;
    /* quem estava na vez saiu da lista: continua de onde ele estava */ if (i < 0 && D.vp) i = L.filter(e => posAntes(iniPos(e), D.vp)).length - 1;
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
      await moSalva({ ...I, dados: { ...D, vez: L[i].id, vp: iniPos(L[i]), r } });
      return;
    }
    for (let k = 0; k < L.length; k++) {
      const at = i >= 0 ? L[i] : null;
      if (at && (+tf[at.id] || 0) < r) {
        tf[at.id] = r;
        await efTurno(at, 'fim', false);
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
      const T = entToks(pr),
        morto =
          cbOn('efx') &&
          T.length &&
          T.every(t => pcMorto(t) || (!t.membro && (condDe(t).includes('morto') || (+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0))));
      if (morto && k < L.length - 1) {
        if (novo) await efTurno(pr, 'ini', volta);
        pula.push(pr.dados.n);
        continue;
      }
      const J = iniObj();
      if (!J) return;
      await moSalva({ ...J, dados: { ...J.dados, vez: pr.id, vp: iniPos(pr), r, tt, tf, pvp: pvpAuto() } });
      if (novo) {
        monInicio(pr);
        await efTurno(pr, 'ini', volta);
      }
      break;
    }
    if (pula.length) sesAvisoTxt('💀 Pulou: ' + pula.join(', ') + '.');
  } finally {
    MO.avz = false;
    if (dg) {
      DSF.g = null;
      dg.foto = null;
      dg.t = 0;
      const J = iniObj();
      dg.ini.d = J && cpy(J.dados);
      dg.ini.pa = cbVezNome();
      if (igualJ(dg.ini.a, dg.ini.d)) DSF.L = DSF.L.filter(x => x !== dg);
      dsfPinta();
    }
    setTimeout(iniFimProcessa, 0);
  }
}
function iniFimProcessa() {
  if (!SES || !SES.souMestre || MO.fimOcup || MO.avz) return;
  const F_ = [...MO.m.values()].filter(o => o.tipo === 'fimt');
  if (!F_.length) return;
  const I = iniObj(),
    av = !!(I && I.dados && I.dados.on && F_.some(o => o.dados && o.dados.vez === I.dados.vez));
  MO.fimOcup = true;
  moApaga(F_.map(o => o.id));
  MO.fimOcup = false;
  if (av) iniAvanca(1);
}
function cbAnuncia() {
  const md = iniModo();
  if (MO.modoAnt === undefined) {
    MO.modoAnt = md;
    if (md && SES && !SES.souMestre && !iniLigada() && !iniEnts().some(e => e.dados.u === SBuser.id)) {
      MP.iniAb = true;
      iniRender();
    }
    return;
  }
  if (md === MO.modoAnt) return;
  MO.modoAnt = md;
  if (!SES) return;
  if (md && !iniLigada() && !SES.souMestre) {
    MP.iniAb = true;
    iniRender();
    const el = sesAvisoEl();
    el.innerHTML = '🚩 O mestre ativou o <b>modo combate</b>. Role sua iniciativa!';
    el.className = 'show';
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.className = ''), 6000);
  }
  if (!md) {
    CB.reac = false;
  }
  renderSessaoBar();
}
const iniEnts = () =>
  [...MO.m.values()]
    .filter(o => o.tipo === 'ie')
    .sort(
      (a, b) => (+b.dados.v || 0) - (+a.dados.v || 0) || (+b.dados.d || 0) - (+a.dados.d || 0) || String(a.dados.n || '').localeCompare(String(b.dados.n || ''))
    );
/* uma entrada pode valer por um grupo: dados.toks */
const entTem = (e, t) => !!(e && e.dados && t) && (e.dados.tok === t.id || (e.dados.toks || []).includes(t.id) || (!!e.dados.u && t.membro === e.dados.u));
const grpNome = t =>
  String(mpInfo(t).nome || '')
    .replace(/\s*(#?\d+|\([^)]*\)|[A-Z])$/, '')
    .trim() || 'Grupo';
const grpTx = (b, n) => (n > 1 ? b + ' ×' + n : b).slice(0, 60);
function iniVezTok(t) {
  const I = iniObj();
  if (!I || !I.dados.on) return false;
  const e = MO.m.get(I.dados.vez);
  return entTem(e, t);
}
const CB_GRP = [
  ['Turno', ['eco', 'lim', 'par', 'opo', 'len', 'rec']],
  ['Ataques e defesas', ['sit', 'alc', 'van', 'luz', 'flq', 'rea', 'aju']],
  ['Efeitos', ['sva', 'zon', 'efx']],
  ['Iniciativa', ['grp', 'pvp']]
];
const CB_OPC = [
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
const cbLig = k => (k === 'pvp' ? pvpOn() : k === 'rec' || k === 'grp' || k === 'flq' ? cbCfg()[k] === true : cbOn(k));
/* barra de vida e reação de quem está na ordem; jogador só vê a vida de quem tem a vida pública */
const tokDePe = t => !condDe(t).includes('morto') && !(+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0);
function iniInfo(e) {
  const t = MP.toks && (MP.toks.get(e.dados.tok) || (e.dados.u && [...MP.toks.values()].find(x => x.membro === e.dados.u)));
  if (!t) return { t: null, hp: '', re: '' };
  const i = mpInfo(t),
    ve = SES.souMestre || i.pub;
  let hp = '';
  if ((e.dados.toks || []).length > 1) {
    const G = entToks(e),
      v = G.filter(tokDePe);
    return { t: v[0] || t, hp: SES.souMestre ? ` <small class="mute">${v.length} de ${G.length} de pé</small>` : '', re: '' };
  }
  if (i.pv && ve) {
    const p = Math.max(0, Math.min(100, (i.pv[0] / Math.max(1, i.pv[1])) * 100));
    hp = `<span class="inihp" title="${i.pv[0]}/${i.pv[1]} PV"><b class="${p <= 25 ? 'b' : p <= 50 ? 'm' : ''}" style="width:${p}%"></b></span>`;
  }
  const mo = montDe(t),
    re =
      (cbOn('eco') && ecoK(t) && ve && ecoDe(t).re ? ' <small class="mute" title="Já usou a reação">⚡ usada</small>' : '') +
      (mo ? ' <small class="mute">♞ montado em ' + esc(nomeVisto(mo)) + '</small>' : '');
  return { t, hp, re };
}
/* leva a câmera até o token sem mexer no zoom */
function mpFoca(t) {
  const mp = $('#mapa');
  if (!mp || !t) return;
  if (SES.souMestre) andVai(andDe(t));
  const q = mp.getBoundingClientRect(),
    o = $('#mpIni'),
    p = o && !o.hidden && !o.classList.contains('min') ? o.getBoundingClientRect() : null;
  let w = q.width,
    h = q.height;
  if (p) {
    if (p.width > q.width * 0.6) h = Math.max(120, p.top - q.top);
    else w = Math.max(160, p.left - q.left);
  }
  MP.vw.x = w / 2 - t.x * MP.vw.z;
  MP.vw.y = h / 2 - t.y * MP.vw.z;
  MP.vw.ok = true;
  mpAplicaVista();
}
/* faixa do desfazer: diz o que volta, guarda o refazer até a próxima mudança e abre o histórico do mestre */
function dsfBarra(M) {
  const u = hzUlt(),
    r = HZR && HZR.sid === SES.id && (!u || u.t <= HZR.t) ? HZR : null;
  if (!u && !r) return '';
  return `<div class="dsfb">${u ? `<button class="dsfu" data-a="dsfvai" title="Desfazer (Ctrl+Z): ${esc(u.tx)}" aria-label="Desfazer: ${esc(u.tx)}">` + `<span class="ic">↶</span><span><small>Desfazer</small>${esc(u.tx)}</span></button>` : ''}${r ? `<button class="dsfu re" data-a="dsfrefaz" title="Refazer: ${esc(r.tx)}" aria-label="Refazer: ${esc(r.tx)}">` + `<span class="ic">↷</span><span><small>Refazer</small>${esc(r.tx)}</span></button>` : ''}${M && DSF.L.length > 1 ? '<button class="dsfh" data-a="dsfhist" aria-label="Últimas mudanças" title="Últimas mudanças">🕘</button>' : ''}</div>`;
}
function iniHTML() {
  if (!SES) return '';
  const I = iniObj(),
    on = !!(I && I.dados && I.dados.on),
    prep = !on && iniModo(),
    M = SES.souMestre,
    mv = cbMinhaVez();
  if (!MP.iniAb) {
    if (on)
      return (
        `<button class="inimin${mv ? ' minha' : ''}" data-a="mpini" aria-label="Abrir o painel de combate">⚔ <span class="frx">Rodada ${I.dados.r || 1} ·` +
        ` </span>${mv ? '<b>sua vez!</b>' : 'vez de <b>' + esc(cbVezNome()) + '</b>'} ▸</button>${M ? '<button class="btn sm pri" data-a="inipasso" data-v="1" aria-label="Próximo turno">▶</button>' : mv ? '<button class="btn sm pri" data-a="inimeufim">Encerrar</button>' : ''}`
      );
    if (prep) return `<button class="inimin" data-a="mpini" aria-label="Abrir o painel de combate">🚩 Modo combate · rolem a iniciativa ▸</button>`;
    return '';
  }
  if (MO.off)
    return (
      `<div class="mpovh"><b>⚔ Iniciativa</b><button class="x" data-a="mpini" aria-label="Fechar">×</button>` +
      `</div><p class="mute" style="font-size:13px;margin:6px 10px 10px">Rode o arquivo <b>supabase_mesa2.sql</b> no Supabase para usar a iniciativa.</p>`
    );
  const L = iniEnts(),
    vez = on ? I.dados.vez : null,
    meu = L.find(e => e.dados.u === SBuser.id),
    temFicha = !!mpFicha(SBuser.id).c,
    trava = cbTrava(),
    cfg = M && MP.iniCfg,
    eco = on ? ecoHTML() : '',
    tab = on && MP.iniTab !== 'ordem' ? 'turno' : 'ordem';
  const lin = e => {
    const pode = moPode(e),
      X = iniInfo(e);
    return (
      `<div class="inil${e.id === vez ? ' on' : ''}${e.oculto ? ' oc' : ''}"><span class="iniv">${pode && M ? `<input type="number" inputmode="numeric" data-iev="${esc(e.id)}" value="${esc(e.dados.v)}" aria-label="Iniciativa de ${esc(e.dados.n)}">` : esc(e.dados.v)}</span>` +
      `<button class="iniq" data-a="inifoca" data-id="${X.t ? esc(X.t.id) : ''}"${X.t ? ' title="Mostrar no mapa"' : ' disabled'}>${e.id === vez ? '▶ ' : ''}${esc(e.dados.n || '?')}${e.oculto ? ' <span class="mute">(oculto)</span>' : ''}${e.dados.sur && (!on || (+I.dados.r || 1) === 1) ? ' <small class="surp">surpreso</small>' : ''}${(() => {
        const f = e.dados.u && mpFicha(e.dados.u).f;
        if (!f || (+f.pv.atual || 0) > 0) return '';
        if (ehCpr(f)) return f.cp.morto ? ' 💀' : ' <small class="mute">⚠ mortalmente ferido</small>';
        const m = f.morte || {};
        return m.f >= 3 ? ' 💀' : m.s >= 3 ? ' <small class="mute">💤 estável</small>' : ` <small class="mute">💤 ✓${+m.s || 0} ✗${+m.f || 0}</small>`;
      })()}${X.re}${X.hp}</button>` +
      `<span class="inix">${M && (!on || (+I.dados.r || 1) === 1) && X.t ? `<button class="x surb${e.dados.sur ? ' on' : ''}" data-a="inisur" data-v="${esc(e.id)}" aria-pressed="${!!e.dados.sur}" title="${e.dados.sur ? 'Está surpreso. Toque para tirar' : 'Marcar como surpreso'}"` + ` aria-label="Surpreso: ${esc(e.dados.n)}">!</button>` : ''}${pode && (M || !on) ? `<button class="x" data-a="inirm" data-v="${esc(e.id)}" aria-label="Tirar ${esc(e.dados.n)} da iniciativa">×</button>` : ''}</span>` +
      `</div>`
    );
  };
  const est = on ? `Rodada ${I.dados.r || 1}` : prep ? 'Preparando' : 'Fora de combate';
  const X_ = '<button class="x" data-a="mpini" aria-label="Esconder painel" title="Esconder painel">×</button>';
  const cab = cfg
    ? `<div class="mpovh"><button class="mpvolta" data-a="inicfg">‹ Combate</button><b>Ajustes</b><span style="flex:1"></span>${X_}</div>`
    : `<div class="mpovh"><b>⚔<span class="frx"> Combate</span></b><span class="inist${on ? ' on' : prep ? ' prep' : ''}">${est}</span>` +
      `<span style="flex:1"></span>${M ? '<button class="x" data-a="inicfg" aria-label="Ajustes do combate automático" title="Ajustes ' + 'do combate automático">⚙</button>' : ''}${X_}</div>${dsfBarra(M)}`;
  if (cfg)
    return (
      cab +
      (`<div class="inicorpo"><button class="cfgi geral" data-a="cbtrava" aria-pressed="${trava}" title="Com isto ligado, jogadores só atacam` +
        ` e conjuram no combate, na própria vez (ou com a reação)">` +
        (`<b>🤖 Combate automático</b><i class="lig" aria-label="${trava ? 'Ligado' : 'Desligado'}"></i><small>O site cuida de turnos, ações,` +
          ` vantagens e efeitos</small>`) +
        `</button>${
          trava
            ? CB_GRP.map(([g, ks0]) => {
                const ks = sesCpr(SES) ? ks0.filter(q => ['eco', 'lim', 'par', 'luz', 'grp', 'pvp'].includes(q)) : ks0;
                return ks.length
                  ? `<h4 class="cfgt">${g}</h4><div class="cfgl sw">${ks
                      .map(q => {
                        const [k, n, tt] = CB_OPC.find(x => x[0] === q),
                          l = cbLig(k);
                        return (
                          `<button class="cfgi" data-a="cbopt" data-v="${k}" aria-pressed="${l}"><b>${n}</b><i class="lig" aria-label="${l ? 'Ligado' : 'Desligado'}">` +
                          `</i><small>${tt}</small></button>`
                        );
                      })
                      .join('')}</div>`
                  : '';
              }).join('')
            : ''
        }</div>`)
    );
  const pe = M
    ? on
      ? `<button class="btn sm" data-a="inipasso" data-v="-1" aria-label="Turno anterior">◀</button><button class="btn sm pri" data-a="inipasso"` +
        ` data-v="1">Próximo turno ▶</button>`
      : prep
        ? `<button class="btn sm" data-a="inifim">Cancelar</button><button class="btn sm pri" data-a="iniini"${L.length ? '' : ' disabled'}>⚔ Começar combate</button>`
        : `${L.length ? '<button class="btn sm" data-a="inifim">Limpar</button>' : ''}${rsLe() && RS.fim && RS.ev.length ? '<button class="btn sm" data-a="rsver">🏁 Resumo</button>' : ''}<button` +
          ` class="btn sm pri" data-a="inimodo">🚩 Ativar modo combate</button>`
    : mv
      ? '<button class="btn sm pri" data-a="inimeufim">Encerrar meu turno ▶</button>'
      : prep && temFicha && !meu
        ? '<button class="btn sm pri" data-a="inimeu">🎲 Rolar minha iniciativa</button>'
        : '';
  return (
    cab +
    (on
      ? `<div class="initabs" role="group" aria-label="Mostrar"><button data-a="initab" data-v="turno" class="${tab === 'turno' ? 'on' : ''}"` +
        ` aria-pressed="${tab === 'turno'}">Turno</button>` +
        `<button data-a="initab" data-v="ordem" class="${tab === 'ordem' ? 'on' : ''}" aria-pressed="${tab === 'ordem'}">Ordem (${L.length})</button>` +
        `</div>`
      : '') +
    (`<div class="inicorpo" data-tab="${tab}">
 ${on ? `<div class="sec-turno">${pendHTML()}${M ? covHTML() : ''}${M ? (eco ? '' : `<div class="inivez">Vez de <b>${esc(cbVezNome())}</b></div>`) : `<div class="inivez${mv ? ' minha' : ''}">${mv ? '⚔ <b>Sua vez!</b>' : '⏳ Vez de <b>' + esc(cbVezNome()) + '</b>' + (trava ? '. Você age só com a reação.' : '')}</div>`}${eco}${!M && !eco ? `<p class="mute" style="font-size:12px;margin:6px 0 0">${cbReacUsada() ? '⚡ Reação usada' : '⚡ Reação disponível'}</p>` : ''}</div>` : ''}
` +
      ` <div class="sec-ordem">${on || prep || L.length ? `<div class="inilst">${L.map(lin).join('') || '<p class="mute" style="font-size:13px;margin:4px 0">Ninguém na iniciativa ainda.</p>'}</div>` : `<p class="mute" style="font-size:13px;margin:6px 0 0">${M ? 'Ative o modo combate: os jogadores rolam a iniciativa, você rola a dos monstros e começa o combate.' : trava ? 'Ataques e magias ofensivas ficam liberados quando o mestre começar o combate, cada um na sua vez.' : 'Nenhum combate em andamento.'}</p>`}
` +
      ` ${temFicha && !on && (M ? 1 : prep ? meu : !trava) ? `<div class="row" style="margin-top:8px"><button class="btn sm" data-a="inimeu">🎲 ${meu ? 'Rolar de novo' : 'Rolar minha iniciativa'}</button></div>` : ''}
` +
      ` ${M && (on || prep) ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" data-a="inimapa" title="Rola para todos os tokens` + ` do mapa que ainda não estão na lista">🎲 Rolar pelo mapa</button>` + `<button class="btn sm" data-a="iniaddab" aria-expanded="${!!MP.iniAdd}">+ Outro</button>${sesCpr(SES) ? '' : '<button class="btn sm" data-a="covabre" title="Ações de covil: agem na iniciativa 20">+ Covil</button>'}</div>${MP.iniAdd ? `<div class="expr" style="margin-top:6px"><input id="ini-n" placeholder="Nome" aria-label="Nome para adicionar" maxlength="40">` + `<input id="ini-v" type="number" inputmode="numeric" placeholder="Valor" aria-label="Valor da iniciativa" style="max-width:76px">` + `<button class="btn sm" data-a="iniadd" aria-label="Adicionar à iniciativa">+</button></div>` : ''}${on ? '<button class="btn sm ghost" data-a="inifim" style="color:var(--acc);margin-top:8px">Encerrar ' + 'combate</button>' : ''}` : ''}</div>` +
      `</div>${pe ? `<div class="inipe">${pe}</div>` : ''}`)
  );
}
/* ---- ações de covil: iniciativa 20, perdem empates. A lista fica num objeto oculto, só do mestre ---- */
const covObj = () => SES && MO.m.get('cov-' + SES.id),
  covEnt = () => 'ie-cov-' + SES.id;
function covHTML() {
  const I = iniObj(),
    o = covObj();
  if (!I || !I.dados || I.dados.vez !== covEnt()) return '';
  const L = (o && o.dados.L) || [],
    r = +I.dados.r || 1;
  return (
    `<div class="card" style="margin:8px 0"><b>Ações de covil</b><p class="mute" style="font-size:13px;margin:4px 0 8px">Uma por rodada,` +
    ` sem repetir a da rodada anterior.</p>` +
    `<div class="cfgl">${L.map((x, i) => `<button class="cfgi" data-a="covusa" data-v="${i}"${(o.dados.u === i && o.dados.r === r - 1) || o.dados.r === r ? ' disabled' : ''}>` + `<b>${esc(x.n)}</b>${x.t ? `<small>${esc(x.t)}</small>` : ''}</button>`).join('') || '<p class="mute">Nenhuma ação escrita.</p>'}</div>` +
    `<button class="btn sm ghost" data-a="covabre" style="margin-top:6px">Editar lista</button></div>`
  );
}
function covModal() {
  const o = covObj(),
    L = (o && o.dados.L) || [];
  return (
    `<h3>Ações de covil</h3><p class="mute" style="font-size:14px;margin:0 0 10px">O covil entra na iniciativa 20 e perde empates. Só você vê esta lista.</p>` +
    (`<label for="cov-t">Uma ação por linha, no formato <b>Nome: efeito</b></label><textarea id="cov-t" rows="7" maxlength="3000" placeholder="Tremor:` +
      ` todos no chão fazem DES CD 15 ou ficam caídos&#10;Névoa: uma nuvem de 6 m de raio cobre um ponto">${esc(L.map(x => x.n + (x.t ? ': ' + x.t : '')).join('\n'))}</textarea>`) +
    (`<div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">${iniEnts().some(e => e.id === covEnt()) ? '<button class="btn ghost" data-a="covtira" style="color:var(--acc)">Tirar do combate</button>' : '<span></span>'}<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="covok">Salvar</button>` +
    `</span></div>`
  );
}
/* ---- montar encontro: XP por personagem de 2024 (baixa, moderada, alta) e de 2014 (fácil a mortal, com multiplicador) ---- */
const ENC_XP = {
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
function encCalc(sis, pcs, L) {
  const T = ENC_XP[sis],
    n = L.reduce((a, x) => a + x.q, 0),
    xp = L.reduce((a, x) => a + (ND_XP[x.nd] || 0) * x.q, 0),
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
const encPcs = () => {
  const L = sesMembros
    .filter(m => m.user_id !== SES.mestre)
    .map(m => mpFicha(m.user_id).f)
    .filter(Boolean)
    .map(nvF)
    .filter(Boolean);
  return L.length ? L : [1, 1, 1, 1];
};
const encMon = k => (k.startsWith('h:') ? HB[k.slice(2)] : srdm()[k.slice(2)]);
function encTodos() {
  const L = Object.values(HB)
    .filter(h => h && !h.deleted && h.tipo === 'mon' && hbDoModo(h))
    .map(h => ['h:' + h.id, h, 1]);
  Object.values(srdm()).forEach(m => L.push(['s:' + m.id, m, 0]));
  return L;
}
const encNd = x => (String(x).includes('/') ? 1 / +String(x).split('/')[1] : +x || 0);
function encBuscaHTML() {
  const q = semAc(ENC.q).trim(),
    m = q.match(/\bnd\s*(\d+(?:\/\d)?)/),
    t = q.replace(/\bnd\s*\S*/, '').trim(),
    nv = ENC.pcs.length ? ENC.pcs.reduce((a, b) => a + b, 0) / ENC.pcs.length : 1;
  const ini = h => ((' ' + semAc(h.nome)).includes(' ' + t) ? 1 : 0),
    L = encTodos()
      .filter(
        ([, h]) => (!m || String(h.nd) === m[1]) && (!t || semAc(h.nome + ' ' + (h.en || '') + ' ' + (h.tipoM || '')).includes(t)) && (q || encNd(h.nd) <= nv)
      )
      .sort((a, b) => b[2] - a[2] || (t ? ini(b[1]) - ini(a[1]) : 0) || (q ? 0 : encNd(b[1].nd) - encNd(a[1].nd)) || a[1].nome.localeCompare(b[1].nome, 'pt'))
      .slice(0, 40);
  return (
    L.map(
      ([k, h, meu]) =>
        `<button class="enci" data-a="encmais" data-v="${esc(k)}"><b>${esc(h.nome)}</b><small>ND ${esc(h.nd)} · ${(ND_XP[h.nd] || 0).toLocaleString('pt-BR')} XP${meu ? ' · sua' : ''}</small>` +
        `<span aria-hidden="true">+</span></button>`
    ).join('') || '<p class="mute" style="font-size:14px">Nenhuma criatura com isso.</p>'
  );
}
function encResHTML() {
  const L = ENC.L.map(x => ({ nd: (encMon(x.k) || {}).nd, q: x.q })),
    C = encCalc(ENC.sis, ENC.pcs, L),
    T = ENC_XP[ENC.sis],
    mx = Math.max(C.lim[C.lim.length - 1] * 1.15, C.aj) || 1,
    fx = v => v.toLocaleString('pt-BR');
  return (
    `<div class="encr"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px">` +
    `<b class="encd d${C.n ? Math.max(0, C.d) + (ENC.sis === '2014' ? 0 : 1) : 'n'}">${C.nome || 'Sem criaturas'}</b>` +
    `<span class="mute">${C.n ? fx(C.aj) + ' XP' + (C.m !== 1 ? ' (×' + String(C.m).replace('.', ',') + ')' : '') : ''}</span>` +
    `</div><div class="encb"><i style="width:${Math.min(100, (C.aj / mx) * 100)}%"></i>${C.lim.map((v, i) => `<u style="left:${(v / mx) * 100}%" title="${T.n[i]}: ${fx(v)} XP"></u>`).join('')}</div>` +
    `<div class="encl">${C.lim.map((v, i) => `<span>${T.n[i]} <b>${fx(v)}</b></span>`).join('')}</div>${C.n ? `<p class="mute" style="font-size:13px;margin:6px 0 0">${C.n} criatura${C.n > 1 ? 's' : ''}. Cada personagem ganha ${fx(C.cada)} XP na vitória.</p>` : ''}</div>`
  );
}
function encMeioHTML() {
  return `${
    ENC.L.map((x, i) => {
      const h = encMon(x.k);
      return (
        `<div class="encx"><span><b>${esc(h ? h.nome : 'Criatura apagada')}</b> <small class="mute">ND ${esc(h ? h.nd : '?')}</small>` +
        `</span><button class="btn sm ghost" data-a="encq" data-i="${i}" data-v="-1" aria-label="Menos um">−</button>` +
        `<b>${x.q}</b><button class="btn sm ghost" data-a="encq" data-i="${i}" data-v="1" aria-label="Mais um">+</button>` +
        `</div>`
      );
    }).join('') || '<p class="mute" style="font-size:14px;margin:4px 0">Toque nas criaturas para montar o encontro.</p>'
  }${encResHTML()}`;
}
function encHTML() {
  if (!ENC.sis)
    ENC.sis =
      sesMembros
        .map(m => mpFicha(m.user_id).f)
        .filter(Boolean)
        .every(f => f.sis === '2014') && sesMembros.some(m => mpFicha(m.user_id).f)
        ? '2014'
        : '2024';
  if (!ENC.pcs) ENC.pcs = encPcs();
  const S = [...MO.m.values()].filter(o => o.tipo === 'enc' && o.dados).sort((a, b) => String(a.dados.n).localeCompare(String(b.dados.n)));
  return (
    `<div class="row" style="justify-content:space-between;align-items:center;flex-wrap:nowrap"><h3 style="margin:0">Montar encontro</h3>` +
    `<button class="x" data-a="fechamodal" aria-label="Fechar">×</button></div>
 <div class="row" style="gap:10px;align-items:flex-end;margin:10px 0">` +
    (`<div style="flex:1;min-width:200px"><label for="enc-p">Níveis do grupo</label><input id="enc-p" inputmode="numeric" value="${esc(ENC.pcs.join(', '))}"` +
      ` placeholder="Ex.: 5, 5, 4, 5">`) +
    `</div><div class="seg" style="width:auto">${['2014', '2024'].map(s => `<button data-a="encsis" data-v="${s}" class="${ENC.sis === s ? 'on' : ''}" aria-pressed="${ENC.sis === s}">${s}</button>`).join('')}</div>` +
    (`</div>
 ${S.length ? `<div class="chips" style="margin-bottom:10px">${S.map(o => `<button class="chip${ENC.id === o.id ? ' on' : ''}" data-a="encabre" data-v="${esc(o.id)}">${esc(o.dados.n)}</button>`).join('')}</div>` : ''}
` +
      ` <div class="encg">`) +
    `<div><input id="enc-q" type="search" value="${esc(ENC.q)}" placeholder="Buscar: goblin, morto-vivo, nd 3" aria-label="Buscar criatura">` +
    `<div class="encs" id="encS">${encBuscaHTML()}</div></div><div id="encM">${encMeioHTML()}</div></div>
 <div class="row" style="gap:8px;align-items:flex-end;margin-top:12px">` +
    (`<div style="flex:1;min-width:160px"><label for="enc-n">Nome para guardar</label><input id="enc-n" maxlength="60" value="${esc(ENC.nome)}"` +
      ` placeholder="Ex.: Emboscada na ponte">`) +
    `</div>${ENC.id ? `<button class="btn ghost" data-a="encapaga" style="color:var(--acc)">Apagar</button>` : ''}<button class="btn" data-a="encguarda">Guardar</button>` +
    `<button class="btn pri" data-a="encmapa">Pôr no mapa, escondidas</button></div>`
  );
}
function encAbre() {
  modal(encHTML());
  const c = $('#modalroot .modal>div') || $('#modalroot .modal');
  if (c) c.classList.add('encw');
}
function encPinta() {
  const m = $('#encM');
  if (m) m.innerHTML = encMeioHTML();
}
document.addEventListener('input', e => {
  if (e.target.id === 'enc-q') {
    ENC.q = e.target.value;
    $('#encS').innerHTML = encBuscaHTML();
  } else if (e.target.id === 'enc-p') {
    ENC.pcs = (e.target.value.match(/\d+/g) || []).map(x => Math.max(1, Math.min(20, +x))).slice(0, 12);
    encPinta();
  } else if (e.target.id === 'enc-n') ENC.nome = e.target.value;
});
/* ---- iniciativa pelo menu do token ---- */
function iniTokBt(t) {
  if (MO.off) return '';
  const e = iniEntDe(t);
  if (!e)
    return `<button class="btn sm" data-a="initok" data-v="${esc(t.id)}" title="Rola a iniciativa deste token e põe na ordem">⚔ ${t.membro === SBuser.id ? 'Entrar na iniciativa' : 'Pôr na iniciativa'}</button>`;
  const sai = moPode(e) && (SES.souMestre || !iniLigada());
  return sai
    ? `<button class="btn sm" data-a="initoksai" data-v="${esc(t.id)}" title="Está na iniciativa. Toque para tirar" aria-label="Iniciativa` +
        ` ${esc(e.dados.v)}. Tirar da iniciativa">⚔ Iniciativa ${esc(e.dados.v)} ×</button>`
    : `<span class="mpsv" title="Este token já está na iniciativa"><b>⚔</b> Iniciativa ${esc(e.dados.v)}</span>`;
}
/* a entrada sem estas criaturas; null = não sobra ninguém */
function grpSem(e, ids) {
  const L = (e.dados.toks || []).filter(id => !ids.includes(id) && MP.toks.has(id));
  if (!L.length) return null;
  const t = MP.toks.get(L[0]);
  return { ...e, dados: { ...e.dados, toks: L, tok: L[0], n: L.length > 1 ? grpTx(grpNome(t), L.length) : mpInfo(t).nome } };
}
/* rola para um token; null = personagem sem ficha disponível */
function cpIniTok(t) {
  const d = t.dados || {};
  let ref = +d.ref || 0,
    b = 0,
    s = 0;
  if (t.membro) {
    const F_ = mpFicha(t.membro);
    if (!F_.f) return null;
    ref = F_.c.at.ref;
    b = cpIniBonus(F_.f);
    s = F_.f.cp.papel === 'solo' ? +F_.f.cp.sol.ini || 0 : 0;
  }
  const n = 1 + Math.floor(Math.random() * 10),
    v = n + ref + b + s,
    T = [['REF', ref], ...(b ? [['Kerenzikov', b]] : []), ...(s ? [['Reação de Iniciativa', s]] : [])];
  return {
    o: t.membro
      ? { id: 'ie-' + SES.id + '-' + t.membro, tipo: 'ie', dono: t.membro, dados: { n: mpInfo(t).nome, v, d: ref, tok: t.id, u: t.membro } }
      : { id: 'ie-' + t.id, tipo: 'ie', oculto: !!t.oculto, dados: { n: mpInfo(t).nome, v, d: ref, tok: t.id } },
    R_: { v, det: cpConta({ d: [n], total: v }, T) }
  };
}
function iniDoTok(t) {
  if (sesCpr(SES)) return cpIniTok(t);
  if (t.membro) {
    const F_ = mpFicha(t.membro);
    if (!F_.c) return null;
    const R_ = iniRola(F_.c.ini, F_.c.iniVant, t);
    return {
      o: { id: 'ie-' + SES.id + '-' + t.membro, tipo: 'ie', dono: t.membro, dados: { n: mpInfo(t).nome, v: R_.v, d: F_.c.m.des, tok: t.id, u: t.membro } },
      R_
    };
  }
  const mon = t.dados && t.dados.mon,
    h = mon ? { ...MON0(), ...mon, at: { ...MON0().at, ...(mon.at || {}) } } : null,
    R_ = iniRola(h ? monIni(h) : 0, false, t);
  return { o: { id: 'ie-' + t.id, tipo: 'ie', oculto: !!t.oculto, dados: { n: mpInfo(t).nome, v: R_.v, d: h ? monM(h, 'des') : 0, tok: t.id } }, R_ };
}
function iniRender() {
  if (typeof combateAcabouNaMinhaFicha === 'function') combateAcabouNaMinhaFicha(); // 40-ficha/195
  if (MP.sel) mpSelRender();
  const b = $('#mpIni');
  if (!b) return;
  const ae = document.activeElement;
  if (ae && b.contains(ae) && ae.tagName === 'INPUT') return;
  const c0 = b.querySelector('.inicorpo'),
    y = c0 ? c0.scrollTop : 0,
    ch = (MP.iniCfg ? 'c' : '') + (MP.iniTab || ''),
    mesmo = b._ch === ch;
  b._ch = ch;
  b.innerHTML = iniHTML();
  b.hidden = !(MP.iniAb || iniModo());
  {
    const c1 = b.querySelector('.inicorpo');
    if (c1 && mesmo) c1.scrollTop = y;
  }
  b.classList.toggle('min', !MP.iniAb);
}
function iniAnuncia() {
  const I = iniObj(),
    v = I && I.dados.on ? I.dados.vez + '|' + (I.dados.r || 1) : null;
  if (MO.vez === undefined) {
    MO.vez = v;
    return;
  }
  if (v === MO.vez) return;
  if (v && !MP.toks.size) mpCarregaToks();
  const vAnt = MO.vez;
  MO.vez = v;
  MP.iniTab = 'turno';
  CB.pend = null;
  if (MP.dnPend) MP.dnPend.ok = 1;
  iniRender();
  renderSessaoBar();
  setTimeout(prepLimpa, 600);
  piscarTick(vAnt ? String(vAnt).split('|')[0] : null, I && I.dados.on ? I.dados.vez : null);
  if (!v || !SES) return;
  const e = MO.m.get(I.dados.vez),
    nome = e ? e.dados.n : 'um inimigo';
  if (cbMinhaVez()) CB.reac = false;
  if (e && e.dados.u === SBuser.id)
    setTimeout(() => {
      if (cbMinhaVez()) mortePrompt();
    }, 900);
  if (e && e.dados.u === SBuser.id)
    show({
      label: 'Iniciativa · rodada ' + (I.dados.r || 1),
      total: 'Sua vez!',
      det: (() => {
        const t = aoeMeuTok(),
          L = t
            ? condDe(t)
                .filter(k => k !== 'concentrando')
                .map(condNm)
            : [];
        return (L.length ? '🎭 Você está: <b>' + esc(L.join(', ')) + '</b>.<br>' : '') + 'Quando terminar, toque em “Encerrar meu turno” na iniciativa.';
      })()
    });
  else {
    const el = sesAvisoEl();
    el.innerHTML = `⚔ Rodada ${I.dados.r || 1}: vez de <b>${esc(nome)}</b>`;
    el.className = 'show';
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.className = ''), 5000);
  }
}
function piscarTick(ant, atu) {
  if (!SES) return;
  const mt = aoeMeuTok();
  if (!mt) return;
  const d = mt.dados || {};
  const minha = id => {
    const e = id && MO.m.get(id);
    return !!(e && e.dados && (e.dados.u === SBuser.id || e.dados.tok === mt.id));
  };
  if (d.piscarEt && minha(atu)) {
    mpDadosSalva(mt, { plano: undefined, piscarEt: undefined });
    sesAvisoTxt('👻 Piscar: você volta ao Plano Material no começo do seu turno.');
    return;
  }
  if (d.piscar && d.piscar.on && minha(ant) && !minha(atu)) {
    const s14 = d.piscar.sis === '2014',
      n = rnd(s14 ? 6 : 20),
      ok = s14 ? n >= 4 : n >= 11;
    show({
      label: 'Piscar · fim do turno',
      total: n,
      det: (s14 ? '1d6' : '1d20') + '[' + n + '] → ' + (ok ? 'você some para o Plano Etéreo até o começo do seu próximo turno' : 'você fica no Plano Material')
    });
    if (ok) mpDadosSalva(mt, { plano: 'etereo', piscarEt: true });
  }
}
function iniRola(mod, adv, t) {
  const V = vanTeste(t, 'ini'),
    m = vanM(V, adv, false),
    r = rollExpr(m > 0 ? '2d20kh1' : m < 0 ? '2d20kl1' : '1d20');
  mod += V.pen;
  return { v: r.total + mod, det: r.det + ' ' + sg(mod) + (vanTxt(V) ? ' · ' + vanTxt(V) : '') };
}
