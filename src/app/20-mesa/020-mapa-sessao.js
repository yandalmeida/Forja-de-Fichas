/* ================= MAPA DA SESSÃO ================= */
const MP = {};
const MO = { m: new Map(), off: false, last: 0 };
const DIA = { q: '', id: '', ed: null, tx: new Map(), car: '' },
  ENC = { sis: '', pcs: null, L: [], q: '', id: '', nome: '' };
let chatPara = '';
function mpReset() {
  MP.and = '';
  MP.fogB = '';
  ANDI.clear();
  DIN.mem && DIN.mem.clear();
  Object.assign(DIA, { q: '', id: '', ed: null, car: '' });
  DIA.tx.clear();
  Object.assign(ENC, { sis: '', pcs: null, L: [], q: '', id: '', nome: '' });
  chatPara = '';
  sfxFecha();
  sfxPara(true);
  SFX.prev = [];
  SFX.L = null;
  MP.rq = null;
  mpUnsub();
  MO.m = new Map();
  MO.off = false;
  MO.last = 0;
  MO.vez = undefined;
  Object.assign(MP, {
    meta: null,
    img: null,
    toks: new Map(),
    imgs: {},
    vw: { x: 0, y: 0, z: 1, ok: false },
    sel: null,
    regua: false,
    gradeAb: false,
    off: false,
    carreg: false,
    ptr: new Map(),
    drag: null,
    pan: null,
    pinch: null,
    rg: null,
    rgOut: {},
    lastPoll: 0,
    lastMeta: 0,
    rt: false,
    ch: null,
    cheio: false,
    selH: '',
    imgs2: {},
    fog: null,
    fogAb: false,
    fogFer: { m: 'rev', f: 'pin', r: 1 },
    fd: null,
    v2: MP.v2,
    trava: (() => {
      try {
        return localStorage.mpTrava === '1';
      } catch (e) {
        return false;
      }
    })()
  });
}
const MP_DEF = { w: 1500, h: 1050, grade: { on: true, cel: 70, ox: 0, oy: 0, m: 1.5, cor: 'escura' } };
const mpG = () => {
  const g = { ...MP_DEF.grade, ...((MP.meta && MP.meta.grade) || {}) };
  if (SES && sesCpr(SES) && +g.m === 1.5) g.m = 2;
  return g;
};
const mpCel = () => Math.max(5, +mpG().cel || 70);
const mpW = () => (MP.meta && +MP.meta.w) || MP_DEF.w,
  mpH = () => (MP.meta && +MP.meta.h) || MP_DEF.h;
const mpPode = t => !!(SES && (SES.souMestre || t.dono === SBuser.id));
const mpErrTab = e => {
  const s = (e && e.message) || '';
  return (
    !/row-level|policy|permission|42501/i.test(s + ' ' + ((e && e.code) || '')) && /sessao_mapa|sessao_tokens|relation|does not exist|schema cache/i.test(s)
  );
}; /* recusa da RLS não é tabela faltando: não desliga o mapa */
const okImg = u => (typeof u === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : '');
const mpFC = {};
function mpFicha(u) {
  const m = sesMembros.find(x => x.user_id === u);
  if (!m) return {};
  const loc = SBuser && u === SBuser.id && m.ficha_id && fichas[m.ficha_id] && !fichas[m.ficha_id].deleted ? fichas[m.ficha_id] : null,
    src = loc || m.ficha;
  if (!src) return { m };
  const k = (loc ? 'L' : '') + (src.updatedAt || 0) + ':' + (src.id || '');
  if (mpFC[u] && mpFC[u].k === k) return mpFC[u];
  let f,
    c = null;
  try {
    f = norm(clone(src));
    if (ehCpr(f) !== sesCpr(SES)) f = null;
    else if (ehCpr(f)) {
      c = cpCalc(f);
      const A = f.cp.armad;
      c.ca = A.corpo && A.corpo.k ? A.corpo.pbAt : 0;
    } else c = calc(f);
  } catch (e) {
    f = null;
  }
  return (mpFC[u] = { k, m, f, c });
}
/* ---- montaria: o vínculo fica só no cavaleiro (dados.mont = id da montaria); o lado da montaria é deduzido ---- */
const montDe = t => {
  const id = t && t.dados && t.dados.mont,
    m = id && MP.toks.get(id);
  return m && m !== t ? m : null;
};
const cavDe = m => {
  if (!m) return null;
  for (const t of MP.toks.values()) if (t !== m && t.dados && t.dados.mont === m.id) return t;
  return null;
};
const montImgDe = r => {
  const F_ = r && r.membro ? mpFicha(r.membro) : {};
  return !!(F_.f && F_.f.tokImgMont && !(r.dados && r.dados.forma));
};
const montInfo = t => {
  const m = montDe(t),
    c = cavDe(t);
  return { mont: m ? m.id : null, cav: c ? c.id : null, imgMont: !!(m && montImgDe(t)) };
};
/* quem grava o cavaleiro: o dono da ficha; token sem ficha, quem o criou (ou o mestre) */
const montResp = r => !!(SES && SBuser && (r.membro ? r.membro === SBuser.id : r.dono === SBuser.id || (SES.souMestre && !r.dono)));
/* o cavaleiro fica sempre em cima da montaria; quem responde por ele grava a posição */
function montSync(r, m) {
  if (r.x === m.x && r.y === m.y) return false;
  r.x = m.x;
  r.y = m.y;
  if (montResp(r)) {
    MP.montT = MP.montT || {};
    clearTimeout(MP.montT[r.id]);
    MP.montT[r.id] = setTimeout(() => {
      const v = MP.toks.get(r.id),
        mm = v && montDe(v);
      if (v && mm && (!MP.drag || MP.drag.id !== mm.id)) {
        v.x = mm.x;
        v.y = mm.y;
        movGrava(v);
      }
    }, 400);
  }
  return true;
}
function mpInfo(t) {
  const F_ = t.membro ? mpFicha(t.membro) : {},
    f = F_.f,
    c = F_.c,
    d = t.dados || {},
    f2 = !!(d.forma && (MP.imgs2[t.id] || d.nome2 || (f && f.tokImg2)));
  const cd_ = (F_.m && F_.m.card) || {},
    nome0 = t.nome || (f && f.nome) || cd_.nome || (F_.m && F_.m.nick) || 'Token',
    img0 = okImg(t.membro ? (f && (tokPvEst(f, c) || {}).img) || (f && (f.tokImg || f.foto)) || MP.imgs[t.id] || cd_.foto : MP.imgs[t.id]);
  const cpv = !f && cd_.pv && +cd_.pv.m ? cd_.pv : null,
    pv =
      f && c
        ? f.sis === '2014' && f.forma && window.BESTAS && window.BESTAS[f.forma.i]
          ? [Math.max(0, +f.forma.pv || 0), +window.BESTAS[f.forma.i][4]]
          : [Math.max(0, +f.pv.atual || 0), c.pv]
        : cpv
          ? [Math.max(0, +cpv.a || 0), +cpv.m]
          : +d.max
            ? [Math.max(0, +d.hp || 0), +d.max]
            : null,
    temp = f && c ? Math.max(0, +f.pv.temp || 0) : cpv ? Math.max(0, +cpv.t || 0) : Math.max(0, +d.temp || 0),
    caB = (d.efs || []).reduce((a, e) => a + (+e.ca || 0), 0),
    ca0 = f && c ? c.ca : cpv && cpv.ca != null ? +cpv.ca : d.ca !== undefined && d.ca !== '' ? +d.ca : null,
    caM = (d.efs || []).reduce(
      (a, e) =>
        !e.cm
          ? a
          : Math.max(
              a,
              e.cm !== 'arc'
                ? +e.cm || 0
                : f && c && !ehCpr(f)
                  ? !f.armadura || f.armadura === 'nenhuma'
                    ? 13 + c.m.des + (f.escudo ? 2 : 0)
                    : 0
                  : d.mon
                    ? 13 + Math.floor((((d.mon.at || {}).des || 10) - 10) / 2)
                    : 0
            ),
      0
    ),
    ca = ca0 == null ? null : Math.max(ca0 + caB, caM);
  const imgM = !f2 && f && f.tokImgMont && montDe(t) ? okImg(f.tokImgMont) : '';
  return {
    nome: f2 && d.nome2 ? d.nome2 : nome0,
    nome0,
    img: imgM || (f2 && (MP.imgs2[t.id] || (f && f.tokImg2)) ? okImg(MP.imgs2[t.id] || f.tokImg2) : img0),
    cor: t.cor || (f && (anelCor(f) || temaCor(f))) || '#b3263a',
    anel: (f && f.tokAnel) || null,
    pv,
    temp,
    ca,
    ficha: !!f,
    f,
    pub: !!t.membro || !!d.pub,
    cond: (() => {
      const L = Array.isArray(d.cond) ? [...d.cond] : [];
      if (f && f.conc && !L.includes('concentrando')) L.push('concentrando');
      if (f && pv && pv[1] > 0 && pv[0] === 0) {
        const k = ehCpr(f) ? (f.cp.morto ? 'morto' : '') : (f.morte || {}).f >= 3 ? 'morto' : 'inconsciente';
        if (k && !L.includes(k)) L.push(k);
      }
      return L;
    })(),
    exa: +d.exa || 0,
    forma: f2,
    mon: d.mon || null,
    ...montInfo(t)
  };
}
const MP_COND = [
  ['amedrontado', '😨', 'Amedrontado'],
  ['agarrado', '✊', 'Agarrado'],
  ['atordoado', '💫', 'Atordoado'],
  ['caido', '⬇', 'Caído'],
  ['cego', '🙈', 'Cego'],
  ['contido', '⛓', 'Contido'],
  ['enfeiticado', '💞', 'Enfeitiçado'],
  ['envenenado', '🤢', 'Envenenado'],
  ['exausto', '😩', 'Exausto'],
  ['incapacitado', '🚫', 'Incapacitado'],
  ['inconsciente', '💤', 'Inconsciente (desacordado)'],
  ['invisivel', '👻', 'Invisível'],
  ['paralisado', '🧊', 'Paralisado'],
  ['petrificado', '🗿', 'Petrificado'],
  ['surdo', '🙉', 'Surdo'],
  ['chocado', '⚡', 'Chocado'], // só no SW5e (condsDoSistema): metade do deslocamento e sem reações
  ['concentrando', '🎯', 'Concentrando'],
  ['morto', '💀', 'Morto']
];
/* condições que a mesa oferece: as do 5e, mais Chocado na mesa de SW5e */
const condsDoSistema = () => MP_COND.filter(c => c[0] !== 'chocado' || (SES && sesMundo(SES) === 'sw5e'));
const COND_COR = {
  chocado: ['#38bdf8', '#0b1220'],
  amedrontado: ['#f8fafc', '#991b1b'],
  agarrado: ['#dc2626', '#fff'],
  atordoado: ['#facc15', '#1f2937'],
  caido: ['#3b82f6', '#fff'],
  cego: ['#eab308', '#fff'],
  contido: ['#f97316', '#fff'],
  enfeiticado: ['#f472b6', '#fff'],
  envenenado: ['#15803d', '#fff'],
  exausto: ['#991b1b', '#fff'],
  incapacitado: ['#1e3a8a', '#fff'],
  inconsciente: ['#ffffff', '#111827'],
  invisivel: ['#e5e7eb', '#475569'],
  paralisado: ['#6d28d9', '#fff'],
  petrificado: ['#9ca3af', '#fff'],
  surdo: ['#5b1a1a', '#fff'],
  concentrando: ['#06b6d4', '#fff'],
  morto: ['#111111', '#f5f5f5']
};
function condAneis(tid, cds, exa, sz) {
  if (!cds.length) return { h: '', ext: 0 };
  const L = cds.slice(0, 4),
    w = 11,
    g = 1.5,
    R = 50 + 2 + L.length * (w + g) + 1,
    px = ((sz / 2) * R) / 50;
  const rings = L.map((c, k) => {
    const r = 50 + 2 + k * (w + g) + w / 2,
      [bg, fg] = COND_COR[c[0]] || ['#64748b', '#fff'],
      nm = (c[2].split(' (')[0] + (c[0] === 'exausto' && exa ? ' ' + exa : '')).toUpperCase(),
      id = `cr${String(tid).replace(/[^\w]/g, '')}_${k}`;
    return (
      `<circle r="${r}" fill="none" stroke="${bg}" stroke-width="${w}" stroke-opacity="${c[0] === 'invisivel' ? 0.55 : 0.92}"/>` +
      `<circle r="${r + w / 2}" fill="none" stroke="rgb(0 0 0/.35)" stroke-width=".8"/><path id="${id}t" d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0" fill="none"/>` +
      (`<path id="${id}b" d="M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0" fill="none"/><text fill="${fg}" font-size="${w * 0.7}" font-weight="800" letter-spacing=".6"` +
        ` font-family="system-ui,sans-serif" dominant-baseline="central">`) +
      (`<textPath href="#${id}t" startOffset="50%" text-anchor="middle">${esc(nm)}</textPath></text><text fill="${fg}" font-size="${w * 0.7}"` +
        ` font-weight="800" letter-spacing=".6" font-family="system-ui,sans-serif" dominant-baseline="central">`) +
      `<textPath href="#${id}b" startOffset="50%" text-anchor="middle">${esc(nm)}</textPath></text>`
    );
  }).join('');
  return {
    h:
      `<svg class="tkcr" viewBox="${-R} ${-R} ${2 * R} ${2 * R}" style="width:${2 * px}px;height:${2 * px}px;left:${sz / 2 - px}px;top:${sz / 2 - px}px"` +
      ` aria-hidden="true">${rings}</svg>${cds.length > 4 ? `<span class="tkcmais">+${cds.length - 4}</span>` : ''}`,
    ext: px - sz / 2
  };
}
/* ---- tamanho do token: categorias ou valor livre, em quadrados ---- */
const TAM_OP = [
    [0.5, 'Miúdo'],
    [1, 'Pequeno/Médio'],
    [2, 'Grande'],
    [3, 'Enorme'],
    [4, 'Imenso']
  ],
  TAM_MIN = 0.2,
  TAM_MAX = 30;
let TAMX = null; // controle que está em "Personalizado" mesmo com valor igual a uma categoria
const tamFmt = v => String(Math.round(v * 100) / 100).replace('.', ',');
const tamLim = v => Math.max(TAM_MIN, Math.min(TAM_MAX, Math.round((+v || 1) * 100) / 100));
const tamNome = v => (TAM_OP.find(x => x[0] === +v) || [0, 'Personalizado (' + tamFmt(+v) + ')'])[1];
const tamDica = v => {
  const m = (SES && MP.meta && +mpG().m) || 1.5;
  return tamFmt(v) + (v === 1 ? ' quadrado' : ' quadrados') + ' de lado · ' + tamFmt(v * m) + ' m';
};
/* pre = opção vazia do começo ([valor, rótulo]); chave = lembra a escolha quando a tela é refeita */
function tamSel(at, val, pre, chave) {
  const v = +val || 0,
    cust = v > 0 && (!TAM_OP.some(x => x[0] === v) || (!!chave && TAMX === chave));
  return (
    `<select ${at} data-tams="${esc(chave || '')}">${pre ? `<option value="${pre[0]}"${!v ? ' selected' : ''}>${pre[1]}</option>` : ''}${TAM_OP.map(([k, n]) => `<option value="${k}"${!cust && v === k ? ' selected' : ''}>${n}</option>`).join('')}<option` +
    ` data-cust value="${v || 1}"${cust ? ' selected' : ''}>Personalizado…</option>` +
    `</select>`
  );
}
function tamCx(val, chave) {
  const v = +val || 1,
    cust = +val > 0 && (!TAM_OP.some(x => x[0] === v) || (!!chave && TAMX === chave));
  return (
    `<div class="tamx"${cust ? '' : ' hidden'}><input type="range" data-tamn min="${TAM_MIN}" max="${Math.max(8, Math.min(TAM_MAX, v))}"` +
    ` step="0.1" value="${v}" aria-label="Tamanho livre">` +
    `<input type="number" data-tamn min="${TAM_MIN}" max="${TAM_MAX}" step="0.1" inputmode="decimal" value="${v}" aria-label="Tamanho em quadrados">` +
    `<small>${tamDica(v)}</small></div>`
  );
}
function tamSinc(cx, v, de) {
  cx.querySelectorAll('[data-tamn]').forEach(i => {
    if (i === de) return;
    if (i.type === 'range' && v > +i.max) i.max = v;
    i.value = v;
  });
  cx.querySelector('small').textContent = tamDica(v);
}
document.addEventListener(
  'change',
  e => {
    const t = e.target;
    if (!t || !t.dataset) return;
    if (t.dataset.tams !== undefined) {
      const o = t.selectedOptions[0],
        c = !!(o && o.dataset.cust !== undefined),
        cx = t.closest('.tamg').querySelector('.tamx');
      if (c) TAMX = t.dataset.tams || null;
      else if (TAMX === t.dataset.tams) TAMX = null;
      cx.hidden = !c;
      if (c) tamSinc(cx, +t.value || 1);
      return;
    }
    if (t.dataset.tamn !== undefined) {
      e.stopPropagation();
      const cx = t.closest('.tamx'),
        se = cx.closest('.tamg').querySelector('[data-tams]'),
        v = tamLim(t.value);
      MP.tamMexe = false;
      se.querySelector('[data-cust]').value = v;
      se.querySelector('[data-cust]').selected = true;
      tamSinc(cx, v);
      se.dispatchEvent(new Event('change', { bubbles: true }));
    }
  },
  true
);
/* prévia ao vivo no mapa enquanto arrasta ou digita */
document.addEventListener(
  'input',
  e => {
    const t = e.target;
    if (!t || !t.dataset || t.dataset.tamn === undefined) return;
    e.stopPropagation();
    if (!(+t.value > 0)) return;
    const cx = t.closest('.tamx'),
      se = cx.closest('.tamg').querySelector('[data-tams]'),
      v = tamLim(t.value),
      o = se.querySelector('[data-cust]');
    o.value = v;
    o.selected = true;
    tamSinc(cx, v, t);
    const tk = se.dataset.mptam && MP.toks.get(se.dataset.mptam);
    if (tk) {
      TAMX = se.dataset.tams;
      MP.tamMexe = true;
      tk.tam = v;
      mpToksRender();
    }
  },
  true
);
document.addEventListener(
  'focusout',
  e => {
    if (e.target && e.target.dataset && e.target.dataset.tamn !== undefined) MP.tamMexe = false;
  },
  true
);
const MP_TAMV = { Miúdo: 0.5, Pequeno: 1, Médio: 1, Grande: 2, Enorme: 3, Imenso: 4 };
function podeTransf(f) {
  if (!f) return false;
  if ((f.classes || []).some(x => x.c === 'druida' || ['besta', 'licantropo', 'mutante', 'mutavel'].includes(x.sk))) return true;
  if (/metamorf|shifter|mutav|licantrop|lobisom|transmorf/i.test(f.especie || '')) return true;
  if ((f.magias || []).some(m => /^metamorfose/i.test(m.nome || ''))) return true;
  return (f.inv || []).some(k => String(k).startsWith('escultor'));
}
const mpTransf = t => {
  const i = mpInfo(t);
  return !!(SES && (SES.souMestre || !t.membro || podeTransf(i.f) || MP.imgs2[t.id] || (i.f && i.f.tokImg2)));
};
/* ---- realtime ---- */
/* canal privado: o banco só deixa entrar quem é da mesa. Sem ele, o app segue atualizando de tempos em tempos */
async function mpSub() {
  mpUnsub();
  if (!SES || !SB || !SB.channel) return;
  const sid = SES.id;
  try {
    if (SB.realtime && SB.realtime.setAuth) await SB.realtime.setAuth();
  } catch (e) {}
  if (!SES || SES.id !== sid || MP.ch) return;
  try {
    const ch = SB.channel('mesa-' + SES.id, { config: { private: true, broadcast: { self: false } } }),
      on0 = ch.on.bind(ch);
    ch.on = (t, f, cb) => {
      on0(t, f, p => {
        if (p) {
          seguro(p.payload);
          seguro(p.new);
        }
        cb(p);
      });
      return ch;
    };
    ch.on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_tokens', filter: 'sessao=eq.' + SES.id }, p => {
      if (p.eventType === 'DELETE') {
        const id = (p.old || {}).id;
        if (id) {
          MP.toks.delete(id);
          if (MP.sel === id) MP.sel = null;
        }
      } else {
        const t = { ...(p.new || {}) };
        if (!t.id) return;
        if ('img' in t) {
          MP.imgs[t.id] = t.img || '';
          delete t.img;
        }
        if ('img2' in t) {
          MP.imgs2[t.id] = t.img2 || '';
          delete t.img2;
        }
        const tk = tokRecebe(t);
        gatVe(tk, t.x, t.y);
      }
      mpToksRender();
    })
      .on('broadcast', { event: 'mv' }, ({ payload: p }) => {
        const t = p && MP.toks.get(p.id);
        if (!t || (MP.drag && MP.drag.id === p.id)) return;
        t.x = p.x;
        t.y = p.y;
        dsfCom(p.id, { x: p.x, y: p.y });
        tovMarca(p.id, 'c', { x: p.x, y: p.y }, false);
        mpTokPos(t);
        if (zonas().some(o => o.dados.z.em && o.dados.z.src === t.id)) mpObjsRender();
      })
      .on('broadcast', { event: 'rg' }, ({ payload: p }) => {
        if (!p) return;
        MP.rgOut[p.u] = (p.pts || p.a) && p.b && (p.an || '') === (MP.and || '') ? p : null;
        mpReguaRender();
      })
      .on('broadcast', { event: 'mapa' }, () => {
        MP.lastMeta = 0;
        mpCarregaMeta();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessao_objs', filter: 'sessao=eq.' + SES.id }, p => {
        if (p.eventType === 'DELETE') {
          const id = (p.old || {}).id;
          if (id) {
            moMata(id);
            MO.m.delete(id);
          }
        } else if (p.new && p.new.id && !moMorto(p.new.id)) moRecebe(p.new);
        moRender();
      })
      .on('broadcast', { event: 'obj' }, ({ payload: p }) => {
        if (p && p.o && p.o.id && !moMorto(p.o.id)) {
          MO.m.set(p.o.id, p.o);
          movMarca(p.o.id, false);
          moRender();
        }
      })
      .on('broadcast', { event: 'objdel' }, ({ payload: p }) => {
        if (p && p.id) {
          moMata(p.id);
          MOV.delete(p.id);
          MO.m.delete(p.id);
          moRender();
        }
      })
      .on('broadcast', { event: 'ping' }, ({ payload: p }) => {
        if (p && (p.an || '') === (MP.and || '')) mpPingFx(p);
      })
      .on('broadcast', { event: 'alvo' }, ({ payload: p }) => {
        if (p && p.u) {
          MP.alvosOut[p.u] = p;
          mpToksRender();
        }
      })
      .on('broadcast', { event: 'fxa' }, ({ payload: p }) => {
        if (p) fxPlay(p, true);
      })
      .on('broadcast', { event: 'sfx' }, ({ payload: p }) => sfxOuve(p))
      .on('broadcast', { event: 'rs' }, ({ payload: p }) => rsPoe(p))
      .on('broadcast', { event: 'rsm' }, ({ payload: p }) => {
        if (!p || !SES || SES.souMestre) return;
        if ($('#modalroot').innerHTML) {
          sesAvisoTxt('🏁 O mestre mostrou o resumo do combate.');
          return;
        }
        modal(rsHTML(p, false));
      })
      .on('broadcast', { event: 'fm' }, ({ payload: p }) => fichaOuve(p))
      .on('broadcast', { event: 'rp' }, ({ payload: p }) => rpOuve(p))
      .on('broadcast', { event: 'fx' }, ({ payload: p }) => {
        if (p) mpFloat(p.tok, p.txt, p.cor);
      })
      .on('broadcast', { event: 'fog' }, ({ payload: p }) => {
        if (p && typeof p.s === 'string') {
          if (!p.an) MP.fogB = p.s;
          if ((p.an || '') !== (MP.and || '')) return;
          mpFogLe(p.s);
          mpFogRender();
          mpToksRender();
        }
      })
      .on('broadcast', { event: 'tv' }, ({ payload: p }) => tvOuve(p))
      .on('broadcast', { event: 'tv?' }, () => tvManda())
      .on('broadcast', { event: 'tema' }, () => mesaTemaChk())
      .on('broadcast', { event: 'mb' }, () => {
        clearTimeout(MP.mbT);
        MP.mbT = setTimeout(sesPuxaMembros, 300 + Math.random() * 900);
      })
      .on('broadcast', { event: 'abate' }, ({ payload: p }) => abateRecebe(p))
      .on('broadcast', { event: 'pvf' }, ({ payload: p }) => {
        const m = p && sesMembros.find(x => x.user_id === p.u);
        if (!m || !m.ficha) return;
        pvfAplica(m.ficha, p);
        PVR.set(p.u, { p, t: Date.now() });
        m.ficha.updatedAt = Date.now();
        mpToksRender();
      })
      .on('broadcast', { event: 'dd' }, ({ payload: p }) => {
        const t = p && MP.toks.get(p.id);
        if (!t) return;
        if (p.p || p.rm) {
          const q = { ...(p.p || {}) };
          (p.rm || []).forEach(k => (q[k] = undefined));
          tokPatch(t, q);
          tovMarca(p.id, 'd', q, false);
        } else if (p.i1 === undefined) t.dados = p.d || {};
        if (p.i2 !== undefined) MP.imgs2[t.id] = p.i2;
        if (p.i1 !== undefined) MP.imgs[t.id] = p.i1;
        mpToksRender();
      });
    MP.ch = ch;
    ch.on('broadcast', { event: 'ver' }, ({ payload: p }) => verOuve(p)).on('broadcast', { event: 'ver?' }, () => verDiz());
    ch.subscribe(st => {
      if (MP.ch === ch) {
        if (st !== 'SUBSCRIBED') MO.full = 0;
        MP.rt = st === 'SUBSCRIBED';
        if (MP.rt) {
          if (TV) mpSend('tv?', {});
          verDiz();
          mpSend('ver?', {});
        }
      }
    });
  } catch (e) {
    MP.ch = null;
    MP.rt = false;
  }
}
function mpUnsub() {
  if (MP.ch) {
    try {
      SB.removeChannel(MP.ch);
    } catch (e) {}
  }
  MP.ch = null;
  MP.rt = false;
}
function mpSend(ev, p) {
  if (MP.and !== undefined && ['ping', 'rg', 'fog', 'tv'].includes(ev)) p = { ...p, an: MP.and || '' };
  if (MP.ch && MP.rt) {
    try {
      MP.ch.send({ type: 'broadcast', event: ev, payload: p });
    } catch (e) {}
  }
}
/* ---- dados ---- */
async function mpCarregaMeta() {
  if (!SES || MP.off) return;
  if (MP.gradeAb && SES.souMestre) return;
  let r;
  const q = () =>
    SB.from('sessao_mapa')
      .select('v,iv,w,h,grade' + (MP.v2 === false ? '' : ',fog'))
      .eq('sessao', SES.id)
      .maybeSingle();
  try {
    r = await q();
    if (
      r &&
      r.error &&
      MP.v2 !== false &&
      /fog|dados|img2|column/i.test(r.error.message || '') &&
      !/relation|sessao_mapa" does not exist/i.test(r.error.message || '')
    ) {
      MP.v2 = false;
      r = await q();
    }
  } catch (e) {
    return;
  }
  MP.lastMeta = Date.now();
  if (!SES) return;
  if (r.error) {
    if (mpErrTab(r.error)) {
      MP.off = true;
      if (view === 'sessao' && sesAba === 'mapa') renderSessao();
    }
    return;
  }
  const d = r.data;
  if (!d) {
    if (MP.meta && !MP.meta.local) {
      MP.meta = null;
      MP.img = null;
      mpRender();
    }
    return;
  }
  const mudouImg = !MP.meta || +MP.meta.iv !== +d.iv;
  if (MP.meta && !MP.meta.local && +MP.meta.v === +d.v && !mudouImg) {
    if (typeof d.fog === 'string') {
      const mudou = d.fog !== (MP.fogB ?? '');
      MP.fogB = d.fog;
      if (mudou && !MP.and && !(MP.fogAb && SES.souMestre) && d.fog !== (MP.fogS || '')) {
        mpFogLe(d.fog);
        mpFogRender();
        mpToksRender();
      }
    }
    return;
  }
  if (mudouImg) {
    if (+d.iv) {
      try {
        const ri = await SB.from('sessao_mapa').select('img').eq('sessao', SES.id).maybeSingle();
        MP.img = okImg(ri.data && ri.data.img) || null;
      } catch (e) {}
    } else MP.img = null;
    MP.vw.ok = false;
  }
  const fg = d.fog;
  delete d.fog;
  MP.meta = { ...d, grade: { ...MP_DEF.grade, ...(d.grade || {}) } };
  MP.fogB = fg || '';
  if (!(MP.fogAb && SES.souMestre) && !MP.and) mpFogLe(fg || '');
  mpRender();
}
async function mpCarregaToks() {
  if (!SES || MP.off) return;
  let r;
  const q = () =>
    SB.from('sessao_tokens')
      .select('id,sessao,dono,membro,nome,cor,x,y,tam,oculto' + (MP.v2 === false ? '' : ',dados'))
      .eq('sessao', SES.id);
  try {
    r = await q();
    if (r && r.error && MP.v2 !== false && /dados|column/i.test(r.error.message || '') && !/relation/i.test(r.error.message || '')) {
      MP.v2 = false;
      r = await q();
    } else if (r && !r.error) MP.v2 = MP.v2 === false ? false : true;
  } catch (e) {
    return;
  }
  MP.lastPoll = Date.now();
  if (!SES) return;
  if (r.error) {
    if (mpErrTab(r.error)) {
      MP.off = true;
      if (view === 'sessao' && sesAba === 'mapa') renderSessao();
    }
    return;
  }
  const vis = new Set();
  (r.data || []).forEach(t => {
    vis.add(t.id);
    gatVe(tokRecebe(t), t.x, t.y);
  });
  [...MP.toks.keys()].forEach(id => {
    if (!vis.has(id)) {
      MP.toks.delete(id);
      if (MP.sel === id) MP.sel = null;
    }
  });
  const falta = [...MP.toks.values()].filter(t => !(t.id in MP.imgs)).map(t => t.id);
  if (falta.length) {
    try {
      const ri = await SB.from('sessao_tokens')
        .select('id,img' + (MP.v2 === false ? '' : ',img2'))
        .in('id', falta);
      (ri.data || []).forEach(x => {
        MP.imgs[x.id] = x.img || '';
        if ('img2' in x) MP.imgs2[x.id] = x.img2 || '';
      });
    } catch (e) {}
  }
  mpToksRender();
}
function mpTick() {
  if (!SES || MP.off || view !== 'sessao' || sesAba !== 'mapa') return;
  if (!MP.rt || Date.now() - MP.lastPoll > 10000) mpCarregaToks();
  if (Date.now() - MP.lastMeta > (MP.rt ? 20000 : 6000)) mpCarregaMeta();
}
/* ---- HTML ---- */
function mapaAbaHTML() {
  if (MP.off)
    return (
      '<div class="info" style="margin-top:12px">O mapa ainda não foi ativado no banco. ' +
      'Peça para quem cuida do Supabase rodar o arquivo <b>supabase_mapa.sql</b>.</div>'
    );
  const m = SES.souMestre;
  return (
    `<div id="mapaWrap" class="${MP.cheio ? 'mpcheio' : ''}"><div class="mpstage">${mpBarHTML()}<div class="mppan">` +
    `<div id="mpFly">${mpFlyHTML()}</div><div id="mpAoeBox">${aoeBoxHTML()}</div><div id="mpMselBox">${mselBoxHTML()}</div>` +
    `<div id="mpGradeBox">${m && MP.gradeAb ? mpGradeBoxHTML() : ''}</div><div id="mpFogBox">${m && MP.fogAb ? mpFogBoxHTML() : ''}</div>` +
    `<div id="mpAreaBox">${MP.areaAb ? mpAreaBoxHTML() : MP.desAb ? mpDesBoxHTML() : MP.notaAb ? mpNotaBoxHTML() : MP.murAb && m ? mpMurBoxHTML() : MP.tpAb && m ? tpBoxHTML() : MP.gatAb && m ? gatBoxHTML() : ''}</div>` +
    (`<div id="mpSvBox">${cbExtraHTML() + svPainelHTML()}</div></div>
 <div class="mapa${MP.regua ? ' regua' : ''}${MP.selTool ? ' seltool' : ''}"` +
      ` id="mapa" aria-label="Mapa da sessão. Arraste para mover a visão; use a roda do mouse ou dois dedos para zoom.">`) +
    `<canvas id="mapaFx" aria-hidden="true"></canvas><div class="mundo" id="mundo"><img id="mapaImg" alt="" draggable="false" hidden>` +
    `<svg id="mapaGrade" aria-hidden="true"></svg><canvas id="mapaFog" aria-hidden="true"></canvas><canvas id="mapaDin" aria-hidden="true" hidden>` +
    `</canvas><svg id="mapaObjs" aria-hidden="true"></svg><svg id="mapaTp" aria-hidden="true"></svg><div id="mapaToks">` +
    `</div><div id="mapaNotas"></div><svg id="mapaMuros" aria-hidden="true"></svg><svg id="mapaRegua" aria-hidden="true">` +
    `</svg><svg id="mapaMsel" aria-hidden="true"></svg><div id="mapaFx"></div></div><canvas id="mapaClima" aria-hidden="true">` +
    `</canvas><div class="mpdica" id="mpDica"></div><div class="mpov${MP.iniAb ? '' : ' min'}" id="mpIni"${MP.iniAb || iniModo() ? '' : ' hidden'}>${iniHTML()}</div>` +
    `</div><div id="mapaSel"></div></div></div>`
  );
}
function mpGrupos() {
  const m = SES.souMestre,
    temMeu = [...MP.toks.values()].some(t => t.membro === SBuser.id),
    sq = sqPend().length;
  const T = (a, ic, lb, on, x) => ({ a, ic, lb, on: !!on, x: x || '' });
  return [
    m && {
      k: 'cena',
      ic: '🗺',
      lb: 'Cena',
      t: [
        T('mpmapa', '🗺', 'Imagem do mapa'),
        T('mpgrade', '▦', 'Grade', MP.gradeAb),
        T('mpfog', '🌫', 'Névoa', MP.fogAb),
        T('mpmur', '🧱', 'Paredes e luz', MP.murAb),
        T('mptp', '🌀', 'Teleportes', MP.tpAb),
        T('mpgat', '⛔', 'Armadilhas', MP.gatAb),
        T('mpcenas', '🎬', 'Cenas'),
        T('andabre', '🧱', 'Andares'),
        T('mpamb', '🎭', 'Ambiente')
      ]
    },
    {
      k: 'tok',
      ic: '♟',
      lb: 'Tokens',
      t: [
        T('mptoknovo', '＋', m ? 'Novo token' : 'Invocação'),
        !temMeu && T('mpmeu', '🧍', 'Meu token'),
        m && T('mpsaque', '🎁', 'Saques'),
        !m && sq && T('sqver', '🎁', 'Saque recebido (' + sq + ')', true),
        T('snaptog', '🧲', snapOn() ? 'Encaixar na grade: ligado' : 'Encaixar na grade: desligado', snapOn())
      ]
    },
    {
      k: 'med',
      ic: '📏',
      lb: 'Medir e marcar',
      t: [
        T('mpregua', '📏', 'Régua', MP.regua),
        T('mparea', '◭', 'Área de efeito', MP.areaAb),
        T('mpdes', '✏', 'Desenho', MP.desAb),
        T('mpnota', '📌', 'Nota', MP.notaAb)
      ]
    },
    {
      k: 'cmb',
      ic: '⚔',
      lb: 'Combate',
      t: [
        T('mpini', '⚔', 'Iniciativa', MP.iniAb),
        m && T('cbtrava', '🤖', cbTrava() ? 'Combate automático: ligado' : 'Combate automático: desligado', cbTrava()),
        m && !iniModo() && T('inimodo', '🚩', 'Ativar modo combate'),
        sesCpr(SES) && T('cpatq', '🎯', 'Atacar'),
        // mesmo botão nos três sistemas: no Cyberpunk, montar encontro abre o gerador de inimigos do livro
        m && T(sesCpr(SES) ? 'cpGerador' : 'encabrir', '👥', 'Montar encontro'),
        !sesCpr(SES) && T('svnovo', '🛡', 'Pedir salvaguarda'),
        T('dsfvai', '↶', 'Desfazer a última mudança'),
        m && T('dsfhist', '🕘', 'Últimas mudanças'),
        T('mpsec', '🤫', m ? 'Rolar escondido' : 'Rolar só p/ mestre', sesSecreto)
      ]
    },
    {
      k: 'mesa',
      ic: '📜',
      lb: 'Mesa',
      t: [
        T('mptab', '📜', 'Tabelas aleatórias'),
        m && T('tvabre', '🖼', 'Tela para TV'),
        m && T('tvsegue', '👁', MP.tvS ? 'TV segue minha visão: ligado' : 'TV segue minha visão: desligado', MP.tvS),
        T('fxtog', '✨', fxOn() ? 'Efeitos animados: ligados' : 'Efeitos animados: desligados', fxOn()),
        T('areatog', '🎯', areaAuto() ? 'Mirar áreas: automático' : 'Mirar áreas: desligado', areaAuto())
      ]
    }
  ]
    .filter(Boolean)
    .map(g => ({ ...g, t: g.t.filter(Boolean) }));
}
function mpBarHTML() {
  const G = mpGrupos(),
    so = ambO('som'),
    tocando = so && so.dados && so.dados.play,
    r = ambO('rel'),
    I = iniObj(),
    on = !!(I && I.dados && I.dados.on);
  const mf = !!minhaFicha();
  const rail =
    (mf
      ? `<button class="mpt${FR.ab ? ' on' : ''}" data-a="mpficha" data-tip="Minha ficha" aria-label="Minha ficha" aria-pressed="${FR.ab}">` +
        `<span class="ic">🧾</span></button><button class="mpt${FR.ab && tab === 'notas' ? ' on' : ''}" data-a="mpnotas" data-tip="Anotações" aria-label="Anotações">` +
        `<span class="ic">📝</span></button><hr>`
      : '') +
    (`<button class="mpt" data-a="almabre" data-tip="Regras do jogo" aria-label="Regras do jogo"><span class="ic">📖</span>` +
      (`</button>${SES.souMestre ? '<button class="mpt" data-a="sfxabre" data-tip="Efeitos sonoros" aria-label="Efeitos ' + 'sonoros"><span class="ic">🔊</span></button>' : ''}<button` +
        ` class="mpt${MP.selTool ? ' on' : ''}" data-a="mpseltool" data-tip="Selecionar vários (arraste um retângulo; Shift+clique soma)" aria-label="Selecionar` +
        ` vários" aria-pressed="${!!MP.selTool}">`) +
      `<span class="ic">⬚</span></button>`) +
    /* Cyberpunk: botão da NET (arquiteturas, pontos de acesso, quem está conectado) */
    (typeof cpNetBotaoDoMapa === 'function' ? cpNetBotaoDoMapa() : '') +
    G.map(
      g =>
        `<button class="mpt${MP.grp === g.k ? ' on' : ''}${g.t.some(t => t.on) ? ' tem' : ''}" data-a="mpgrp" data-v="${g.k}" data-tip="${g.lb}"` +
        ` aria-label="${g.lb}" aria-expanded="${MP.grp === g.k}">` +
        `<span class="ic">${g.ic}</span></button>`
    ).join('');
  const chips = `${
    andares().length
      ? SES.souMestre
        ? `<label class="andc"><span class="sr">Andar</span><select data-andvai="" aria-label="Andar do mapa">${[...andares()]
            .reverse()
            .map(o => [o.id, o.dados.n])
            .concat([['', 'Térreo']])
            .map(([k, n]) => `<option value="${esc(k)}"${(MP.and || '') === k ? ' selected' : ''}>${esc(n)}</option>`)
            .join('')}</select>` + `</label>`
        : `<span class="cbchip">${esc(andNome(MP.and))}</span>`
      : ''
  }${alvoBarHTML()}${on ? `<span class="cbchip${cbMinhaVez() ? ' minha' : ''}">${cbMinhaVez() ? '⚔ Sua vez' : '⏳ Vez de ' + esc(cbVezNome())}</span>` : iniModo() ? '<span class="cbchip">🚩 Modo combate</span>' : ''}${sesSecreto ? '<button class="mpt on" data-a="mpsec" data-tip="Rolagem escondida">🤫</button>' : ''}${tocando ? `<button class="mpt" data-a="somver" title="Música">${SOM.ok ? (SOM.mudo ? '🔇' : '🎵') : '🔊 Ouvir'}</button>` : sfxMesa().length || (!SES.souMestre && SFX.rec.length) ? '<button class="mpt" data-a="somver" title="Volume dos sons" aria-label="Volume dos sons">🔊</button>' : ''}${r ? `<span class="relchip" id="relChip" title="Hora e data do jogo">${esc(relTxt(r.dados))}</span>` : ''}`;
  return (
    `<div class="mapabar"><nav class="mprail" aria-label="Ferramentas do mapa">${rail}</nav><div class="mpdock">${chips.trim() ? `<div class="grp chips">${chips}</div>` : ''}<div` +
    ` class="grp">` +
    (`<button class="mpt${MP.trava ? ' on' : ''}" data-a="mptrava" aria-pressed="${MP.trava}" title="${MP.trava ? 'Visão travada (mova com o botão do meio ou Ctrl/Espaço + arrastar). Toque para destravar' : 'Travar a visão do mapa'}"` +
      ` aria-label="Travar visão">${MP.trava ? '🔒' : '🔓'}</button>`) +
    `<button class="mpt" data-a="mpzoom" data-v="-1" aria-label="Diminuir zoom" title="Diminuir zoom">−</button>` +
    `<button class="mpt" data-a="mpzoom" data-v="1" aria-label="Aumentar zoom" title="Aumentar zoom">+</button>` +
    (`<button class="mpt" data-a="mpfit" aria-label="Ver o mapa todo" title="Ver o mapa todo">⤢</button><button class="mpt" data-a="mptela"` +
      ` aria-label="${MP.cheio ? 'Sair do modo imersivo' : 'Modo imersivo'}" title="${MP.cheio ? 'Sair do modo imersivo (Esc)' : 'Modo imersivo: mapa em tela cheia'}">${MP.cheio ? '✕' : '⛶'}</button>`) +
    `</div></div></div>`
  );
}
/* ferramentas que abrem um submenu e a chave que guarda se está aberto */
const MP_SUB = { mpgrade: 'gradeAb', mpfog: 'fogAb', mpmur: 'murAb', mptp: 'tpAb', mpgat: 'gatAb', mparea: 'areaAb', mpdes: 'desAb', mpnota: 'notaAb' };
const mpSubAb = () => Object.keys(MP_SUB).filter(a => MP[MP_SUB[a]]);
function mpSubFecha() {
  mpSubAb().forEach(a => act[a] && act[a]({ dataset: {}, classList: { toggle() {} }, setAttribute() {} }));
}
function mpFlyHTML() {
  if (!MP.grp) return '';
  const g = mpGrupos().find(x => x.k === MP.grp);
  if (!g) return '';
  const ab = g.t.find(t => MP_SUB[t.a] && MP[MP_SUB[t.a]]);
  if (ab)
    return (
      `<div class="mpfly um" role="toolbar" aria-label="${g.lb}"><button class="mpt" data-a="mpsubvolta" aria-label="Voltar para ${g.lb}">` +
      `<span class="ic">‹</span><span class="lb"><span class="sub">${g.lb} /</span> ${ab.lb}</span></button>` +
      `</div>`
    );
  return `<div class="mpfly" role="toolbar" aria-label="${g.lb}"><b class="t">${g.lb}</b>${g.t
    .map(t => {
      const [lb, es] = String(t.lb).split(/: (?=ligado$|desligado$|automático$)/);
      return (
        `<button class="mpt${t.on ? ' on' : ''}" data-a="${t.a}"${t.on !== undefined ? ` aria-pressed="${t.on}"` : ''}>` +
        `<span class="ic">${t.ic}</span><span class="lb">${lb}</span>${es ? ` <span class="est">${es === 'automático' ? 'ligado' : es}</span>` : ''}</button>`
      );
    })
    .join('')}</div>`;
}
function snapOn() {
  try {
    return localStorage.mpSnap !== '0';
  } catch (e) {
    return true;
  }
}
document.addEventListener('change', e => {
  if (e.target.matches && e.target.matches('[data-aoealt]') && MP.aoe) {
    MP.aoe.alt = Math.max(0, Math.min(300, +e.target.value || 0));
    aoeBoxRender();
    mpObjsRender();
  }
});
addEventListener('keydown', e => {
  if (MP.drag && MP.drag.moved && /^q$/i.test(e.key)) dragPonto();
  if (e.key === 'Alt') MP.altSnap = true;
  if (e.code === 'Space' && !e.repeat && $('#mapa') && !(e.target && e.target.closest && e.target.closest('input,textarea,select,button,[contenteditable]'))) {
    MP.espaco = true;
    $('#mapa').classList.add('espaco');
    e.preventDefault();
  }
});
addEventListener('keyup', e => {
  if (e.key === 'Alt') MP.altSnap = false;
  if (e.code === 'Space') {
    MP.espaco = false;
    const m = $('#mapa');
    if (m) m.classList.remove('espaco');
  }
});
addEventListener('blur', () => {
  MP.altSnap = false;
  MP.espaco = false;
});
function mpGradeBoxHTML() {
  const g = mpG();
  return (
    `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:12px;flex-wrap:wrap;align-items:flex-end">
 <label class="row"` +
    ` style="gap:6px;cursor:pointer;margin:0">` +
    `<input type="checkbox" data-mpg="on"${g.on ? ' checked' : ''} style="width:20px;min-height:20px"> Mostrar grade</label>` +
    (`<label class="row" style="gap:6px;cursor:pointer;margin:0" title="Preferência sua: vale só para os tokens que você move. Segurar Alt` +
      ` ao soltar também solta do encaixe.">`) +
    (`<input type="checkbox" data-a="snaptog"${snapOn() ? ' checked' : ''} style="width:20px;min-height:20px"> 🧲 Encaixar tokens na grade</label>
` +
      ` <div style="flex:2;min-width:180px">`) +
    (`<label for="mpg-cel">Tamanho do quadrado: <b id="mpg-celv">${g.cel}</b> px</label><input id="mpg-cel" type="range" min="15" max="300"` +
      ` step="1" value="${g.cel}" data-mpg="cel" style="width:100%">`) +
    (`</div>
 <div style="flex:1;min-width:120px"><label for="mpg-ox">Mover grade →</label><input id="mpg-ox" type="range" min="0" max="${g.cel}"` +
      ` value="${g.ox}" data-mpg="ox" style="width:100%">`) +
    (`</div>
 <div style="flex:1;min-width:120px"><label for="mpg-oy">Mover grade ↓</label><input id="mpg-oy" type="range" min="0" max="${g.cel}"` +
      ` value="${g.oy}" data-mpg="oy" style="width:100%">`) +
    (`</div>
 <div><label for="mpg-m">Metros por quadrado</label><input id="mpg-m" type="number" step="0.5" min="0.5" value="${g.m}" data-mpg="m"` +
      ` style="width:90px">`) +
    `</div>
 <div><label for="mpg-cor">Cor da grade</label><select id="mpg-cor" data-mpg="cor" style="width:auto">` +
    `<option value="escura"${g.cor !== 'clara' ? ' selected' : ''}>Escura</option><option value="clara"${g.cor === 'clara' ? ' selected' : ''}>Clara</option>` +
    (`</select></div>
 <button class="btn sm pri" data-a="mpgsalva">Salvar grade</button></div>
 <p class="mute" style="font-size:13px;margin:6px` +
      ` 0 0">Ajuste até as linhas baterem com os quadrados do mapa. Os jogadores veem a mudança quando você salvar.</p>`) +
    `</div>`
  );
}
/* ---- desenho ---- */
function mpAplicaVista() {
  tvManda();
  const mu = $('#mundo');
  if (mu) mu.style.transform = `translate(${MP.vw.x}px,${MP.vw.y}px) scale(${MP.vw.z})`;
  if (MP.sel || MP.selO) mpSelPos();
  if (MP.rg || Object.values(MP.rgOut).some(Boolean)) mpReguaRender();
  clearTimeout(MP.objT);
  MP.objT = setTimeout(() => {
    if (MP.ad || [...MO.m.values()].some(o => o.tipo === 'area' || o.tipo === 'nota')) mpObjsRender();
    if (MP.murAb || [...MO.m.values()].some(o => o.tipo === 'muro')) mpMurosRender();
  }, 60);
}
function mpFit() {
  const mp = $('#mapa');
  if (!mp) return;
  const r = mp.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const z = Math.min(r.width / mpW(), r.height / mpH());
  MP.vw = { x: (r.width - mpW() * z) / 2, y: (r.height - mpH() * z) / 2, z, ok: true };
  mpAplicaVista();
}
function mpZoomEm(f, cx, cy) {
  const z0 = MP.vw.z,
    z = Math.max(0.08, Math.min(6, z0 * f));
  MP.vw.x = cx - ((cx - MP.vw.x) * z) / z0;
  MP.vw.y = cy - ((cy - MP.vw.y) * z) / z0;
  MP.vw.z = z;
  MP.vw.ok = true;
  mpAplicaVista();
}
function mpMundo(cx, cy) {
  const r = $('#mapa').getBoundingClientRect();
  return { x: (cx - r.left - MP.vw.x) / MP.vw.z, y: (cy - r.top - MP.vw.y) / MP.vw.z };
}
function mpCentro() {
  const mp = $('#mapa');
  if (!mp) return { x: mpW() / 2, y: mpH() / 2 };
  const r = mp.getBoundingClientRect();
  const c = mpMundo(r.left + r.width / 2, r.top + r.height / 2);
  return { x: Math.max(0, Math.min(mpW(), c.x)), y: Math.max(0, Math.min(mpH(), c.y)) };
}
function mpRender() {
  const mp = $('#mapa');
  if (!mp) return;
  const w = mpW(),
    h = mpH(),
    mu = $('#mundo'),
    im = $('#mapaImg');
  mu.style.width = w + 'px';
  mu.style.height = h + 'px';
  const IM = andImg();
  if (IM) {
    if (im.getAttribute('src') !== IM) im.src = IM;
    im.hidden = false;
  } else {
    im.removeAttribute('src');
    im.hidden = true;
  }
  mu.classList.toggle('branco', !IM);
  mpGradeRender();
  mpFogRender();
  mpObjsRender();
  DIN.key = '';
  mpToksRender();
  mpReguaRender();
  if (!MP.vw.ok) mpFit();
  else mpAplicaVista();
  const d = $('#mpDica');
  if (d) {
    d.textContent = !MP.meta
      ? SES.souMestre
        ? 'Use 🗺 Cena → Imagem do mapa para escolher a imagem. Até lá, a mesa usa uma grade em branco.'
        : 'Grade em branco: o mestre ainda não escolheu um mapa.'
      : MP.regua
        ? 'Régua: arraste para medir. Todos da mesa veem a medida.'
        : '';
    d.hidden = !d.textContent;
  }
}
function mpGradeRender() {
  const s = $('#mapaGrade');
  if (!s) return;
  const g = mpG(),
    w = mpW(),
    h = mpH(),
    c = mpCel(),
    cor = g.cor === 'clara' ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.45)';
  s.setAttribute('width', w);
  s.setAttribute('height', h);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  s.innerHTML = g.on
    ? `<defs><pattern id="mpgp" width="${c}" height="${c}" patternUnits="userSpaceOnUse" x="${+g.ox || 0}" y="${+g.oy || 0}">` +
      `<path d="M${c} 0H0V${c}" fill="none" stroke="${cor}" stroke-width="${Math.max(1, c / 45)}"/></pattern>` +
      `</defs><rect width="${w}" height="${h}" fill="url(#mpgp)"/>`
    : '';
}
