/* ================= CÁLCULOS AUTOMÁTICOS ================= */
/* ---------- Armas, armaduras e escudos que o personagem possui ---------- */
const ESC_I = /^esc[123]$/,
  ARM_I = /^arm[123]$/;
const bdOf = a => (a.bdano !== undefined && a.bdano !== '' ? +a.bdano || 0 : +a.bonus || 0);
const escBase = x => (x.base === undefined || x.base === '' ? 2 : +x.base || 0);
const sOk = x => !(x.sintReq && !x.sint);
const escTot = x => escBase(x) + (sOk(x) ? +x.bonus || 0 : 0);
function migDef(f) {
  f.armas = f.armas || [];
  f.armas.forEach(a => {
    if (a.ativa === undefined) a.ativa = true;
  });
  if (f.defesa) {
    defItens(f);
    return;
  }
  f.defesa = [];
  f.defArm = '';
  f.defEsc = '';
  if (f.armadura && f.armadura !== 'nenhuma' && ARM[f.armadura]) {
    const id = uid();
    f.defesa.push({ id, t: 'armadura', k: f.armadura, n: ARM[f.armadura][0], bonus: 0, kg: ARMKG[f.armadura] || 0 });
    f.defArm = id;
  }
  if (f.escudo) {
    const id = uid();
    f.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
    f.defEsc = id;
  }
  defItens(f);
}
/* escudo ou armadura mágica no inventário vira (ou melhora) o da defesa: "Escudo +1" = escudo de +2 com +1 */
function defItens(f) {
  (f.itens || []).slice().forEach(x => {
    const d = TL.I[x.k] || {},
      e = x.fx || d.fx;
    if (!e || !+e.ca || !x.eq) return;
    const nm = String(x.n || d.n || ''),
      hb = !!(x.k && x.k.startsWith('hb_'));
    const ehEsc = ESC_I.test(x.k) || (hb && /escudo/i.test(nm)),
      ehArm = !ehEsc && (ARM_I.test(x.k) || (hb && /armadura|cota|couro|placa|brunea|gib[aã]o|camis[aã]o|meia/i.test(nm)));
    if (ehEsc && !f.defesa.find(y => y.id === f.defEsc)) {
      const id = uid();
      f.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
      f.defEsc = id;
      f.escudo = true;
    }
    const alvo = ehEsc ? f.defesa.find(y => y.id === f.defEsc) : ehArm ? f.defesa.find(y => y.id === f.defArm) : null;
    if (!alvo) return;
    alvo.bonus = (+alvo.bonus || 0) + +e.ca;
    alvo.n = ARM_I.test(x.k) ? alvo.n + ' +' + e.ca : nm;
    const rest = { ...e };
    delete rest.ca;
    if (Object.keys(rest).length) alvo.fx = rest;
    if (d.sint) {
      alvo.sintReq = true;
      alvo.sint = !!x.sint;
    }
    const ob = x.obs || (hb ? d.r : '') || '';
    if (ob) alvo.obs = ob;
    f.itens.splice(f.itens.indexOf(x), 1);
  });
}
function syncDef(f) {
  const a = f.defesa.find(x => x.id === f.defArm && x.t === 'armadura'),
    e = f.defesa.find(x => x.id === f.defEsc && x.t === 'escudo');
  f.armadura = a && ARM[a.k] ? a.k : 'nenhuma';
  f.escudo = !!e;
  if (!a) f.defArm = '';
  if (!e) f.defEsc = '';
}
const defUso = f => (f.defesa || []).filter(x => x.id === f.defArm || x.id === f.defEsc);
function defCA(f) {
  let s = 0;
  const a = (f.defesa || []).find(x => x.id === f.defArm),
    e = (f.defesa || []).find(x => x.id === f.defEsc);
  if (a && ARM[a.k] && sOk(a)) s += +a.bonus || 0;
  if (e) s += escTot(e);
  return s;
}
const nSint = f => (f.itens || []).filter(x => x.sint).length + (f.armas || []).filter(x => x.sint).length + (f.defesa || []).filter(x => x.sint).length;
const itReq = x => {
  const d = TL.I[x.k] || {};
  return x.sintReq !== undefined ? !!x.sintReq : !!d.sint;
};
const itFx = x => {
  const d = TL.I[x.k] || {};
  return x.fx !== undefined ? x.fx : d.fx;
};
/* ---------- habilidades de item ----------
   x.pw = [{id, n, ac:'ac'|'bo'|'re'|'', ef:''|'slot'|'cura'|'temp'|'rola', v:dado, nv:círculo máximo, max:usos (0 = à vontade), rest}] · usos gastos em f.res['ip_'+id] */
const PW_AC = [
    ['ac', 'Ação'],
    ['bo', 'Ação bônus'],
    ['re', 'Reação'],
    ['', 'Sem ação']
  ],
  PW_EF = [
    ['', 'Só marcar o uso'],
    ['slot', 'Recupera espaço de magia'],
    ['cura', 'Cura PV'],
    ['temp', 'Dá PV temporários'],
    ['rola', 'Rola um dado']
  ],
  PW_RE = [
    ['longo', 'Descanso longo'],
    ['curto', 'Descanso curto ou longo'],
    ['nunca', 'Não volta sozinho']
  ];
const itDef = x => {
  const d = TL.I[x.k] || {};
  return !d.uso && !/^Poção/i.test(x.n || '') && defTexto([x.obs, d.r].filter(Boolean).join('. ')).length > 0;
};
const itPw = x => {
  const L = x.pw !== undefined ? x.pw : (TL.I[x.k] || {}).pw;
  return Array.isArray(L) ? L : [];
};
const pwCopia = L => (L || []).map(p => ({ ...p, id: uid() }));
/* todas as habilidades da ficha: {p, x:item, nome, on:em uso, falta} */
function itPwTodas(f) {
  const o = [],
    add = (x, nome, usa, tx, rq, arr) =>
      arr.forEach(p => o.push({ p, x, nome, on: usa && !(rq && !x.sint), falta: !usa ? tx : rq && !x.sint ? 'sintonize' : '' }));
  (f.itens || []).forEach(x => add(x, x.n, !!x.eq, 'equipe', itReq(x), itPw(x)));
  (f.armas || []).forEach(x => add(x, x.nome, x.ativa !== false, 'ative', !!x.sintReq, x.pw || []));
  const U = defUso(f);
  (f.defesa || []).forEach(x => add(x, x.n, U.includes(x), 'vista ou empunhe', !!x.sintReq, x.pw || []));
  return o;
}
const pwEfTx = p =>
  p.ef === 'slot'
    ? 'recupera 1 espaço de magia' + (+p.nv ? ' até o ' + p.nv + 'º círculo' : '')
    : p.ef === 'cura'
      ? 'cura ' + p.v
      : p.ef === 'temp'
        ? p.v + ' PV temporários'
        : p.ef === 'rola'
          ? p.v
          : '';
const pwAcTx = p => (PW_AC.find(a => a[0] === (p.ac || '')) || PW_AC[3])[1];
const itPwRes = f =>
  itPwTodas(f)
    .filter(o => o.on)
    .map(({ p, nome }) => ({
      id: 'ip_' + p.id,
      n: p.n || nome,
      max: +p.max || 0,
      rest: +p.max ? p.rest || 'longo' : '',
      info: [p.n && p.n !== nome ? nome : '', pwAcTx(p), pwEfTx(p)].filter(Boolean).join(' · '),
      ipw: p.id
    }));
function pwLinhas(f, x) {
  const L = itPwTodas(f).filter(o => o.x === x);
  return L.map(({ p, nome, on, falta }) => {
    const r = +p.max || 0,
      left = r - Math.min(r, +(f.res || {})['ip_' + p.id] || 0);
    return (
      `<div class="itpw"><span><b>✦ ${esc(p.n || nome)}</b> <small>${esc([pwAcTx(p), pwEfTx(p), r ? left + '/' + r + ' · ' + RESTL[p.rest || 'longo'] : 'à vontade'].filter(Boolean).join(' · '))}</small>` +
      `</span><button class="btn sm" data-a="ipuse" data-v="${esc(p.id)}"${on && (!r || left > 0) ? '' : ' disabled'}>${!on ? '⚠ ' + falta : r && left <= 0 ? 'Usada' : 'Usar'}</button>` +
      `</div>`
    );
  }).join('');
}
/* editor */
let PWL = [];
function pwForm(L, ref) {
  PWL = ref || clone(L || []);
  return `<div class="pwbox"><label style="margin-top:10px">Habilidades do item</label><div id="pwbox">${pwEdHTML()}</div></div>`;
}
function pwEdHTML() {
  const op = (L, v) => L.map(([k, n]) => `<option value="${k}"${(v || '') === k ? ' selected' : ''}>${n}</option>`).join('');
  return (
    PWL.map(
      (p, i) =>
        `<div class="card" style="padding:10px;margin-bottom:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
        `<input data-pw="${i}.n" value="${esc(p.n || '')}" maxlength="60" placeholder="Nome. Ex.: Recuperar espaço" aria-label="Nome da habilidade">` +
        `<button class="x" data-a="pwrm" data-v="${i}" aria-label="Remover habilidade">×</button></div>
 <div class="mini">` +
        `<div><label>O que faz</label><select data-pw="${i}.ef">${op(PW_EF, p.ef)}</select></div><div><label>Custa</label>` +
        `<select data-pw="${i}.ac">${op(PW_AC, p.ac)}</select></div></div>
 <div class="mini">${p.ef === 'slot' ? `<div><label>Até o círculo</label><select data-pw="${i}.nv"><option value="0">Qualquer</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}"${+p.nv === n ? ' selected' : ''}>${n}º</option>`).join('')}</select>` + `</div>` : p.ef ? `<div><label>Dado</label><input data-pw="${i}.v" value="${esc(p.v || '')}" placeholder="Ex.: 2d4+2"></div>` : ''}<div>` +
        `<label>Usos (0 = à vontade)</label><input type="number" min="0" max="99" inputmode="numeric" data-pw="${i}.max" value="${+p.max || 0}">` +
        `</div><div><label>Recupera em</label><select data-pw="${i}.rest">${op(PW_RE, p.rest || 'longo')}</select>` +
        `</div></div></div>`
    ).join('') + `<button class="btn sm" data-a="pwadd">+ Habilidade</button>`
  );
}
const pwRe = () => {
  const b = $('#pwbox');
  if (b) b.innerHTML = pwEdHTML();
  iePrev();
};
/* confere e devolve a lista; null = dado inválido, já apontado na tela */
function pwLe() {
  for (let i = 0; i < PWL.length; i++) {
    const p = PWL[i];
    if (['cura', 'temp', 'rola'].includes(p.ef) && !(p.v && usoOk(p.v))) {
      const e = document.querySelector(`[data-pw="${i}.v"]`);
      if (e) {
        e.style.borderColor = 'var(--acc)';
        e.focus();
        e.scrollIntoView({ block: 'center' });
      }
      return null;
    }
  }
  return PWL.map(p => ({ ...p, id: p.id || uid(), max: Math.max(0, +p.max || 0), nv: +p.nv || 0 }));
}
{
  const h = e => {
    const k = e.target && e.target.dataset && e.target.dataset.pw;
    if (k === undefined) return;
    e.stopPropagation();
    const [i, q] = k.split('.'),
      p = PWL[+i];
    if (!p) return;
    p[q] = e.target.value;
    if (q === 'ef' && e.type === 'change') pwRe();
    iePrev();
  };
  document.addEventListener('input', h, true);
  document.addEventListener('change', h, true);
}
/* uso: confere vez e ação, escolhe o espaço e só então gasta */
function pwUsa(id, esp) {
  const f = F(),
    O = f && itPwTodas(f).find(o => o.p.id === id);
  if (!O) return;
  const p = O.p,
    nome = p.n || O.nome,
    k = 'ip_' + id,
    nada = d => show({ label: nome, total: '—', det: d });
  if (!O.on) return nada('Para usar, ' + O.falta + ' o item ' + esc(O.nome) + '.');
  if (+p.max && (+(f.res || {})[k] || 0) >= +p.max) return nada('Sem usos: ' + RESTL[p.rest || 'longo'] + '.');
  if (p.ef === 'slot' && esp === undefined) {
    const c = calc(f),
      L = [];
    (c.slots || []).forEach((q, j) => {
      const u = Math.min(q, +f.slots[j + 1] || 0);
      if (u > 0 && (!+p.nv || j + 1 <= +p.nv)) L.push([String(j + 1), j + 1 + 'º círculo', u]);
    });
    if (c.pact && Math.min(c.pact.q, +f.pactUsed || 0) > 0 && (!+p.nv || c.pact.lv <= +p.nv))
      L.push(['p', 'Pacto, ' + c.pact.lv + 'º círculo', Math.min(c.pact.q, +f.pactUsed)]);
    if (!L.length) return nada('Nenhum espaço de magia gasto para recuperar.');
    if (L.length > 1) {
      modal(
        `<h3>✦ ${esc(nome)}</h3><p>Qual espaço você recupera?</p><div style="display:grid;gap:8px">${L.map(([v, n, u]) => `<button class="btn pri" data-a="ipslot" data-v="${esc(id)}" data-k="${v}">${n} <span style="opacity:.8">(${u} gasto${u > 1 ? 's' : ''})</span></button>`).join('')}<button` +
          ` class="btn ghost" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    esp = L[0][0];
  }
  const tk = tokDaFicha();
  if (tk && iniLigada() && p.ac && p.ac !== 're' && !cbPode(() => pwUsa(id, esp))) return;
  const vai = g => {
    if (g) ecoGasta(g, tk);
    let total = '✓',
      det = '';
    upd(f => {
      f.res = f.res || {};
      if (+p.max) f.res[k] = (+f.res[k] || 0) + 1;
      if (p.ef === 'slot') {
        if (esp === 'p') {
          f.pactUsed = Math.max(0, (+f.pactUsed || 0) - 1);
          det = 'Espaço de pacto recuperado';
        } else {
          f.slots[esp] = Math.max(0, (+f.slots[esp] || 0) - 1);
          det = 'Espaço de ' + esp + 'º círculo recuperado';
        }
      } else if (p.ef === 'cura') {
        const r = rollExpr(p.v);
        f.pv.atual = Math.min(calc(f).pv, (+f.pv.atual || 0) + Math.max(0, r.total));
        if (f.pv.atual > 0) f.morte = { s: 0, f: 0 };
        total = '+' + r.total;
        det = r.det + ' · PV aplicados';
      } else if (p.ef === 'temp') {
        const r = rollExpr(p.v),
          q = tempGanha(f, Math.max(0, r.total), nome);
        total = q.ok ? '+' + r.total : '=' + q.a;
        det = r.det + ' · ' + q.txt;
      } else if (p.ef === 'rola') {
        const r = rollExpr(p.v);
        total = r.total;
        det = r.det;
      }
      if (+p.max) det += (det ? ' · ' : '') + 'Restam ' + Math.max(0, +p.max - f.res[k]) + ' de ' + p.max;
    });
    show({ label: nome, total, det });
  };
  if (tk && p.ac && ecoLig(tk)) ecoPede(p.ac, vai, { src: tk, nome });
  else vai(null);
}
function fontesFx(f) {
  const o = [];
  (f.itens || []).forEach(x => {
    const e = itFx(x);
    if (e && x.eq && !(itReq(x) && !x.sint)) o.push([x.n, e]);
  });
  (f.armas || []).forEach(a => {
    if (a.fx && a.ativa !== false && sOk(a)) o.push([a.nome, a.fx]);
  });
  defUso(f).forEach(d => {
    if (d.fx && sOk(d)) o.push([d.n, d.fx]);
  });
  return o;
}
function fxTxt(e) {
  if (!e) return '';
  const p = [];
  if (e.ca) p.push(sg(+e.ca) + ' CA');
  if (e.sv) p.push(sg(+e.sv) + ' salvaguardas');
  if (e.chk) p.push(sg(+e.chk) + ' testes');
  {
    const de = e.mcl ? ' (' + ((CL[e.mcl] || {}).n || e.mcl) + ')' : '';
    if (e.atkMag) p.push(sg(+e.atkMag) + ' ataque mágico' + de);
    if (e.cd) p.push(sg(+e.cd) + ' CD de magia' + de);
  }
  if (e.sk) for (const k in e.sk) p.push(sg(+e.sk[k]) + ' ' + (SK.find(x => x[0] === k) || [k, k])[1]);
  if (e.set) for (const a in e.set) p.push(AB[a] + ' ' + e.set[a]);
  ['res', 'imu'].forEach(k => {
    if (e[k]) p.push(DEF_N[k].toLowerCase() + ' a ' + defTp({ t: tiposDe(e[k]) }));
  });
  return p.join(', ');
}
const defOps = v =>
  `<option value="">—</option>${DTIPOS.map(n => `<option${v === n ? ' selected' : ''}>${n}</option>`).join('')}<option value="físico"${v === 'físico' ? ' selected' : ''}>dano` +
  ` físico</option>` +
  `<option value="todos"${v === 'todos' ? ' selected' : ''}>todo dano</option>${v && !DTIPOS.includes(v) && v !== 'físico' && v !== 'todos' ? `<option selected>${esc(v)}</option>` : ''}`;
/* as classes do D&D, sem as do SW5e (a Oficina e os itens mágicos são do D&D) */
const classesDnd = () => Object.fromEntries(Object.entries(CL).filter(([, classe]) => !ehPacoteSw(classe.pk)));
const mclOps = v =>
  `<option value="">Todas as magias</option>` +
  Object.entries(classesDnd())
    .sort((a, b) => a[1].n.localeCompare(b[1].n, 'pt'))
    .map(([k, x]) => `<option value="${k}"${v === k ? ' selected' : ''}>Só de ${esc(x.n)}</option>`)
    .join('');
function fxForm(p, e, noCa) {
  e = e || {};
  const sa = e.set ? Object.keys(e.set)[0] : '',
    sv = sa ? e.set[sa] : 0,
    n = (id, l, v) =>
      `<div><label for="${p}-${id}">${l}</label><input id="${p}-${id}" type="number" min="0" max="30" inputmode="numeric" value="${+v || 0}"></div>`;
  return (
    `<label style="margin-top:8px">Outros bônus automáticos (enquanto em uso${'/'}sintonizado)</label><div class="mini">${noCa ? '' : n('ca', '+ CA', e.ca)}${n('sv', '+ salvaguardas', e.sv)}${n('chk', '+ testes de atributo', e.chk)}${n('am', '+ ataque mágico', e.atkMag)}${n('cd', '+ CD de magia', e.cd)}<div>` +
    `<label for="${p}-mcl">Ataque e CD valem para</label><select id="${p}-mcl">${mclOps(e.mcl)}</select></div>` +
    `<div><label for="${p}-res">Resistência a</label><select id="${p}-res">${defOps(e.res)}</select></div>` +
    `<div><label for="${p}-imu">Imunidade a</label><select id="${p}-imu">${defOps(e.imu)}</select></div><div>` +
    `<label for="${p}-sa">Fixa atributo em</label><select id="${p}-sa"><option value="">—</option>${A.map(a => `<option value="${a}"${a === sa ? ' selected' : ''}>${AN[a]}</option>`).join('')}</select>` +
    `</div>${n('sv2', 'Valor do atributo', sv)}</div>`
  );
}
function fxLer(p, old) {
  const v = id => {
      const el = $('#' + p + '-' + id);
      return el ? Math.max(0, +el.value || 0) : 0;
    },
    o = {};
  for (const k in old || {}) if (!['ca', 'sv', 'chk', 'atkMag', 'cd', 'set', 'mcl', 'res', 'imu'].includes(k)) o[k] = old[k];
  if (v('ca')) o.ca = v('ca');
  if (v('sv')) o.sv = v('sv');
  if (v('chk')) o.chk = v('chk');
  if (v('am')) o.atkMag = v('am');
  if (v('cd')) o.cd = v('cd');
  {
    const m = ($('#' + p + '-mcl') || {}).value;
    if (m && (o.cd || o.atkMag)) o.mcl = m;
  }
  ['res', 'imu'].forEach(k => {
    const z = ($('#' + p + '-' + k) || {}).value;
    if (z) o[k] = z;
  });
  const sa = ($('#' + p + '-sa') || {}).value;
  if (sa && v('sv2')) o.set = { [sa]: v('sv2') };
  return Object.keys(o).length ? o : null;
}
function eqDeHB(f, h) {
  const fx = {};
  if (+h.sv) fx.sv = +h.sv;
  if (+h.chk) fx.chk = +h.chk;
  if (+h.atkMag) fx.atkMag = +h.atkMag;
  if (+h.cdM) fx.cd = +h.cdM;
  if (h.mcl && (fx.cd || fx.atkMag)) fx.mcl = h.mcl;
  if (h.dres) fx.res = h.dres;
  if (h.dimu) fx.imu = h.dimu;
  if (h.setA && +h.setV) fx.set = { [h.setA]: +h.setV };
  const sr = !!h.sint,
    sint = sr && nSint(f) < 3,
    ob = h.r || '',
    id = uid();
  if (h.sub === 'arma') {
    const x = WP[+h.wb] || WP[0],
      m = String(h.ex || '').match(/^(\d*d\d+)\s*(.*)$/);
    if (+h.ca) fx.ca = +h.ca;
    f.armas.push({
      base: x[0],
      props: wpProps(x[0]),
      nome: h.nome,
      dado: x[1] + (m ? '+' + m[1] : ''),
      tipo: x[2] + (m && m[2] ? ' + ' + m[2] : ''),
      flag: x[3],
      prof: true,
      bonus: +h.bt || 0,
      bdano: h.bd !== undefined ? +h.bd || 0 : +h.bt || 0,
      attr: 'auto',
      kg: WPKG[x[0]] || 0,
      ativa: true,
      fx: Object.keys(fx).length ? fx : null,
      pw: pwCopia(h.pw),
      sintReq: sr,
      sint,
      obs: ob
    });
    return;
  }
  const FX = Object.keys(fx).length ? fx : null;
  if (h.sub === 'armadura') {
    const k = ARM[h.ab] && h.ab !== 'nenhuma' ? h.ab : 'couro';
    f.defesa.push({ id, t: 'armadura', k, n: h.nome, bonus: +h.ca || 0, kg: ARMKG[k] || 0, fx: FX, pw: pwCopia(h.pw), sintReq: sr, sint, obs: ob });
    f.defArm = id;
  } else {
    f.defesa.push({
      id,
      t: 'escudo',
      n: h.nome,
      base: h.eb !== undefined && h.eb !== '' ? +h.eb || 0 : 2,
      bonus: +h.ca || 0,
      kg: 3,
      fx: FX,
      pw: pwCopia(h.pw),
      sintReq: sr,
      sint,
      obs: ob
    });
    f.defEsc = id;
  }
  syncDef(f);
}
/* descrição do item: linha própria, com “Ler mais” quando passa de 3 linhas */
const itDesc = (...L) => {
  const T = [...new Set(L.map(t => String(t || '').trim()).filter(Boolean))];
  return T.length ? `<div class="itd"><p class="clampme">${esc(T.join('\n'))}</p></div>` : '';
};
function itemRowHTML(f, x, i) {
  const d = TL.I[x.k] || {},
    fxI = itFx(x),
    rq = itReq(x);
  return (
    `<div class="rs"><div><b>${esc(x.n)}</b>${+x.q > 1 ? ` <span class="mute">×${x.q}</span>` : ''}<small>${[d.rar ? 'mágico ' + d.rar + (rq ? ', sintonização' : '') : rq ? 'requer sintonização' : d.cat, fxTxt(fxI), fxI && ((rq && !x.sint) || !x.eq) ? '⚠ bônus inativos: ' + (rq && !x.sint ? 'sintonize' : 'equipe') + ' para valer' : '', x.kg ? String(x.kg).replace('.', ',') + ' kg' : ''].filter(Boolean).map(esc).join(' · ')}</small>` +
    (`</div>
   <div class="ctl">${gselHTML(f, x.grupo, `data-igrp="${i}"`, x.n)}${fxI || itPw(x).length || itDef(x) ? `<button class="chip ${x.eq ? 'on' : ''}" data-a="iteq" data-v="${i}">${x.eq ? 'Equipado' : 'Guardado'}</button>` : ''}${rq ? `<button class="chip ${x.sint ? 'on' : ''}" data-a="itsint" data-v="${i}">${x.sint ? 'Sintonizado' : 'Sintonizar'}</button>` : ''}${d.uso ? `<button class="btn sm pri" data-a="itusar" data-v="${i}">Beber</button>` : d.dano || d.cd ? `<button class="btn sm pri" data-a="italq" data-v="${i}">Usar</button>` : ''}${x.max ? `<div class="step"><button data-a="itcg" data-v="${i}" data-d="-1" aria-label="Gastar carga">−</button>` + `<b>${x.cg}/${x.max}</b><button data-a="itcg" data-v="${i}" data-d="1" aria-label="Recuperar carga">+</button>` + `</div>` : `<div class="step"><button data-a="itq" data-v="${i}" data-d="-1" aria-label="Menos">−</button><b>${x.q}</b>` + `<button data-a="itq" data-v="${i}" data-d="1" aria-label="Mais">+</button></div>`}<button` +
      ` class="x" data-a="edtx" data-t="item" data-v="${i}" aria-label="Editar ${esc(x.n)}" title="Editar item">✎</button>`) +
    `<button class="x" data-a="itrm" data-v="${i}" aria-label="Remover">×</button></div>${pwLinhas(f, x)}${itDesc(x.obs, d.r)}</div>`
  );
}
const TIPOS_INV = [
  ['arma', 'Armas'],
  ['armadura', 'Armaduras'],
  ['escudo', 'Escudos'],
  ['municao', 'Munição e acessórios'],
  ['magico', 'Itens mágicos'],
  ['consumivel', 'Consumíveis (poções, rações…)'],
  ['ferramenta', 'Ferramentas e kits'],
  ['equip', 'Equipamento de aventura'],
  ['outro', 'Outros']
];
const AUTO2T = {
  'Armas e munição': 'municao',
  Mágicos: 'magico',
  Consumíveis: 'consumivel',
  'Ferramentas e kits': 'ferramenta',
  Equipamento: 'equip',
  Outros: 'outro'
};
function migInvG(f) {
  if (!Array.isArray(f.invGrupos)) f.invGrupos = [];
  if (f.invGrupos.some(g => typeof g === 'string')) {
    const map = {};
    f.invGrupos = f.invGrupos.map(g => {
      if (typeof g !== 'string') return g;
      const o = { id: uid(), n: g, pai: '', tipos: [] };
      map[g] = o.id;
      return o;
    });
    (f.itens || []).forEach(x => {
      if (x.grupo && map[x.grupo]) x.grupo = map[x.grupo];
    });
    if (!f.invModo) f.invModo = 'manual';
  }
  if (!f.invModo) f.invModo = 'auto';
}
function invEntradas(f) {
  const e = [];
  (f.defesa || []).forEach((x, i) => e.push({ k: 'd', i, t: x.t === 'armadura' ? 'armadura' : 'escudo', o: x, kg: +x.kg || 0 }));
  (f.armas || []).forEach((x, i) => e.push({ k: 'w', i, t: 'arma', o: x, kg: wpKg(x) }));
  (f.itens || []).forEach((x, i) => e.push({ k: 'i', i, t: AUTO2T[grupoAuto(x)] || 'outro', o: x, kg: (+x.kg || 0) * (+x.q || 1) }));
  return e;
}
function gProf(f, g) {
  let d = 0,
    p = g;
  while (p && p.pai && d < 20) {
    p = f.invGrupos.find(y => y.id === p.pai);
    d++;
  }
  return d;
}
function gNome(f, g) {
  const n = [];
  let p = g,
    d = 0;
  while (p && d < 20) {
    n.unshift(p.n);
    p = p.pai ? f.invGrupos.find(y => y.id === p.pai) : null;
    d++;
  }
  return n.join(' › ');
}
function grupoDe(f, en) {
  const G = f.invGrupos;
  if (en.o.grupo && G.some(g => g.id === en.o.grupo)) return en.o.grupo;
  let best = '',
    bd = -1;
  G.forEach(g => {
    if ((g.tipos || []).includes(en.t)) {
      const d = gProf(f, g);
      if (d > bd) {
        bd = d;
        best = g.id;
      }
    }
  });
  return best;
}
function gselHTML(f, cur, attr, nome) {
  if (f.invModo !== 'manual') return '';
  const ok = cur && f.invGrupos.some(g => g.id === cur);
  return (
    `<select ${attr} aria-label="Grupo de ${esc(nome)}" title="Mover para outro grupo" style="width:auto;max-width:140px;min-height:34px;font-size:13px;padding:2px` +
    ` 6px">` +
    (`<option value=""${ok ? '' : ' selected'}>Pelo tipo (auto)</option>${f.invGrupos.map(g => `<option value="${g.id}"${g.id === cur ? ' selected' : ''}>${esc(gNome(f, g))}</option>`).join('')}<option` +
      ` value="__novo">+ Novo grupo…</option>`) +
    `</select>`
  );
}
const kgTxt = v => String(Math.round((+v || 0) * 10) / 10).replace('.', ',') + ' kg';
function gHead(id, titulo, n, kg, fech, extra) {
  return (
    `<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center;margin:12px 0 4px"><button class="btn sm ghost" data-a="gtoggle"` +
    ` data-v="inv:${esc(id)}" aria-expanded="${!fech}" aria-label="${fech ? 'Abrir' : 'Fechar'} ${esc(titulo)}" style="width:34px;padding:0;flex:none">${fech ? '▸' : '▾'}</button>` +
    (`<h4 style="margin:0;flex:1;min-width:0;overflow-wrap:anywhere">${esc(titulo)} <span class="mute" style="font-size:13px;font-weight:600">${n} ·` +
      ` ${kgTxt(kg)}</span>`) +
    `</h4>${extra || ''}</div>`
  );
}
function invAutoHTML(f) {
  if (!f.itens.length) return '<p class="mute">Nenhum item ainda.</p>';
  const G = {};
  f.itens.forEach((x, i) => {
    const g = grupoAuto(x);
    (G[g] = G[g] || []).push(i);
  });
  return ['Armas e munição', 'Mágicos', 'Consumíveis', 'Ferramentas e kits', 'Equipamento', 'Outros']
    .filter(g => G[g])
    .map(g => {
      const ids = G[g],
        fech = gruposFechados.has('inv:' + g),
        kg = ids.reduce((s2, i) => s2 + (+f.itens[i].kg || 0) * (+f.itens[i].q || 1), 0);
      return `<div class="invg">${gHead(g, g, ids.length, kg, fech)}${fech ? '' : ids.map(i => itemRowHTML(f, f.itens[i], i)).join('')}</div>`;
    })
    .join('');
}
function invManualHTML(f, c) {
  migInvG(f);
  const en = invEntradas(f),
    por = {};
  en.forEach(x => {
    const g = grupoDe(f, x);
    (por[g] = por[g] || []).push(x);
  });
  const row = x => (x.k === 'i' ? itemRowHTML(f, x.o, x.i) : x.k === 'w' ? armRowHTML(f, x.o, x.i, c) : defRowHTML(f, x.o, x.i));
  const G = f.invGrupos,
    filhos = pid => G.filter(g => (pid ? g.pai === pid : !g.pai || !G.some(y => y.id === g.pai)));
  const tot = (g, d) => {
    const L = por[g.id] || [];
    let n = L.length,
      kg = L.reduce((s2, x) => s2 + x.kg, 0);
    if (d < 20)
      filhos(g.id).forEach(h => {
        const t = tot(h, d + 1);
        n += t[0];
        kg += t[1];
      });
    return [n, kg];
  };
  const bloco = (g, d) => {
    const fech = gruposFechados.has('inv:' + g.id),
      [n, kg] = tot(g, 0),
      tp = (g.tipos || []).map(t => (TIPOS_INV.find(y => y[0] === t) || [0, t])[1]);
    return `<div class="invg"${d ? ' style="margin-left:10px;padding-left:10px;border-left:2px solid var(--line)"' : ''}>${gHead(g.id, g.n, n, kg, fech, `<button class="x" data-a="invgedit" data-v="${g.id}" aria-label="Editar grupo ${esc(g.n)}" title="Editar grupo">✎</button>` + `<button class="x" data-a="invgrm" data-v="${g.id}" aria-label="Remover grupo ${esc(g.n)}" title="Remover grupo">×</button>`)}${tp.length ? `<p class="mute" style="font-size:12px;margin:-2px 0 4px 42px">Entra sozinho: ${esc(tp.join(', '))}</p>` : ''}${
      fech
        ? ''
        : (por[g.id] || []).map(row).join('') +
          (d < 6
            ? filhos(g.id)
                .map(h => bloco(h, d + 1))
                .join('')
            : '')
    }</div>`;
  };
  const raiz = filhos('')
      .map(g => bloco(g, 0))
      .join(''),
    sem = por[''] || [],
    fs = gruposFechados.has('inv:__sem');
  return (
    (raiz || '<p class="mute">Nenhum grupo ainda. Crie grupos e escolha que tipos de item entram em cada um.</p>') +
    (sem.length
      ? `<div class="invg">${gHead(
          '__sem',
          'Sem grupo',
          sem.length,
          sem.reduce((s2, x) => s2 + x.kg, 0),
          fs
        )}${fs ? '' : sem.map(row).join('')}</div>`
      : '')
  );
}
function gDesc(f, id) {
  const o = new Set([id]);
  let mud = true;
  while (mud) {
    mud = false;
    f.invGrupos.forEach(g => {
      if (g.pai && o.has(g.pai) && !o.has(g.id)) {
        o.add(g.id);
        mud = true;
      }
    });
  }
  return o;
}
function invgModal(f, g, mover) {
  const proib = g ? gDesc(f, g.id) : new Set();
  modal(
    `<h3>${g ? 'Editar grupo' : 'Novo grupo'}</h3><div><label for="ig-n">Nome do grupo</label><input id="ig-n" placeholder="Ex.: Armas, Mochila` +
      ` do cavalo, Tesouro" value="${g ? esc(g.n) : ''}">` +
      `</div>
 <div><label for="ig-p">Dentro de</label><select id="ig-p"><option value="">Nenhum (grupo principal)</option>${f.invGrupos
   .filter(x => !proib.has(x.id))
   .map(x => `<option value="${x.id}"${g && g.pai === x.id ? ' selected' : ''}>${esc(gNome(f, x))}</option>`)
   .join('')}</select>` +
      (`</div>
 <label style="margin-top:8px">Que tipos de item entram sozinhos neste grupo</label><div class="chips">${TIPOS_INV.map(([k, n]) => `<label class="chip${g && (g.tipos || []).includes(k) ? ' on' : ''}" style="cursor:pointer"><input type="checkbox" class="igt" value="${k}"${g && (g.tipos || []).includes(k) ? ' checked' : ''} style="width:16px;min-height:16px;margin:0` + ` 6px 0 0">${n}</label>`).join('')}</div>
` +
        ` <p class="mute" style="font-size:13px;margin:6px 0 0">Itens desses tipos, inclusive os que você adicionar depois, entram aqui automaticamente.` +
        ` Se um tipo estiver em mais de um grupo, vale o subgrupo mais específico. Você ainda pode mover um item à mão pelo seletor dele.</p>
` +
        ` <div class="row" style="justify-content:flex-end;margin-top:12px">`) +
      `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="invgok" data-g="${g ? g.id : ''}" data-m="${mover || ''}">${g ? 'Salvar' : mover ? 'Criar e mover' : 'Criar'}</button>` +
      `</div>`
  );
  setTimeout(() => {
    const e = $('#ig-n');
    if (e && !g) e.focus();
  }, 50);
}
function novoGrupoInv(mv) {
  invgModal(F(), null, mv);
}
function defRowHTML(f, x, i) {
  const arm = x.t === 'armadura',
    uso = arm ? x.id === f.defArm : x.id === f.defEsc;
  return (
    `<div class="rs"><div><b>${esc(x.n)}</b><small>${[arm ? `Armadura · CA ${(ARM[x.k] || [0, 0])[1]}${+x.bonus ? ' +' + x.bonus + ' mágico' : ''}` : `Escudo · +${escBase(x)} CA${+x.bonus ? ' +' + x.bonus + ' mágico = +' + (escBase(x) + (+x.bonus || 0)) : ''}`, fxTxt(x.fx), x.sintReq && !x.sint ? '⚠ sintonize para valer o bônus' : '', kgTxt(x.kg)].filter(Boolean).map(esc).join(' · ')}</small>` +
    (`</div><div class="ctl">${gselHTML(f, x.grupo, `data-egrp="d:${i}"`, x.n)}<button class="chip ${uso ? 'on' : ''}" data-a="defuso" data-v="${i}">${uso ? (arm ? 'Vestida' : 'Empunhado') : arm ? 'Vestir' : 'Empunhar'}</button>${x.sintReq ? `<button class="chip ${x.sint ? 'on' : ''}" data-a="eqsint" data-t="d" data-v="${i}">${x.sint ? 'Sintonizado' : 'Sintonizar'}</button>` : ''}<button` +
      ` class="x" data-a="defedit" data-v="${i}" aria-label="Editar ${esc(x.n)}" title="Editar">✎</button>`) +
    `<button class="x" data-a="defrm" data-v="${i}" aria-label="Remover ${esc(x.n)}">×</button></div>${pwLinhas(f, x)}${itDesc(x.obs)}</div>`
  );
}
function armRowHTML(f, a, i, c) {
  const on = a.ativa !== false,
    k = atkOf(f, a, c);
  return (
    `<div class="rs"><div><b>${esc(a.nome)}</b><small>${[`Arma · ${a.dado || ''} ${a.tipo || ''} · acerto ${sg(k.hit)} · dano ${k.dmg}`, +a.bonus || bdOf(a) ? `mágica: +${+a.bonus || 0} acerto, +${bdOf(a)} dano` : '', fxTxt(a.fx), a.sintReq && !a.sint ? '⚠ sintonize para valer o bônus' : '', kgTxt(wpKg(a))].filter(Boolean).map(esc).join(' · ')}</small>` +
    (`</div><div class="ctl">${gselHTML(f, a.grupo, `data-egrp="w:${i}"`, a.nome)}<button class="chip ${on ? 'on' : ''}" data-a="armativa"` +
      ` data-v="${i}" title="Armas ativas aparecem em Combate">${on ? 'Ativa' : 'Guardada'}</button>${a.sintReq ? `<button class="chip ${a.sint ? 'on' : ''}" data-a="eqsint" data-t="w" data-v="${i}">${a.sint ? 'Sintonizado' : 'Sintonizar'}</button>` : ''}<button` +
      ` class="x" data-a="armedit" data-v="${i}" aria-label="Editar ${esc(a.nome)}" title="Editar">✎</button>`) +
    `<button class="x" data-a="rmarma" data-v="${i}" aria-label="Remover ${esc(a.nome)}">×</button></div>${pwLinhas(f, a)}${itDesc(a.obs)}</div>`
  );
}
function eqRowsHTML(f, c) {
  const r = [...f.defesa.map((x, i) => defRowHTML(f, x, i)), ...f.armas.map((a, i) => armRowHTML(f, a, i, c))];
  return r.length ? r.join('') : '<p class="mute">Nenhuma arma, armadura ou escudo ainda.</p>';
}
function calc(f) {
  migDef(f);
  syncDef(f);
  migInvG(f);
  const lvl = nvF(f) || 1;
  const pb = Math.min(6, Math.ceil(lvl / 4) + 1);
  const sp = spOf(f),
    v14 = f.sis === '2014';
  // itens ativos (equipados e, se pedirem, sintonizados)
  const it = { ca: 0, sv: 0, caSem: 0, chk: 0, atkMag: 0, cd: 0, set: {}, cl: {}, sk: {} };
  const FX = fontesFx(f);
  FX.forEach(([, e]) => {
    ['ca', 'sv', 'caSem', 'chk', 'atkMag', 'cd'].forEach(k => {
      if (!e[k]) return;
      if (e.mcl && (k === 'atkMag' || k === 'cd')) {
        const q = (it.cl[e.mcl] = it.cl[e.mcl] || { atkMag: 0, cd: 0 });
        q[k] += e[k];
      } else it[k] += e[k];
    });
    if (e.sk) for (const k in e.sk) it.sk[k] = (it.sk[k] || 0) + (+e.sk[k] || 0);
    if (e.set) for (const a in e.set) it.set[a] = Math.max(it.set[a] || 0, e.set[a]);
  });
  const at = {};
  A.forEach(a => (at[a] = Math.max(f.attr[a], it.set[a] || 0)));
  const mcM = mcMods(f);
  A.forEach(a => (at[a] += mcM[a]));
  const m = {};
  A.forEach(a => (m[a] = mod(at[a])));
  // talentos
  const ft = { pas: 0, ca: 0, ini: 0, pvNivel: 0, pv: 0, desl: 0, medMax: 2, caArm: 0, atkDist: 0, duelo: 0, todas: false };
  (f.tl || []).forEach(t => {
    const d = TL.T[t.k];
    if (!d || !d.fx) return;
    const e = d.fx;
    if (e.ini) ft.ini += e.ini === 'pb' ? pb : +e.ini;
    if (e.pas) ft.pas += +e.pas;
    if (e.ca) ft.ca += +e.ca;
    if (e.pvNivel) ft.pvNivel += e.pvNivel;
    if (e.pv) ft.pv += e.pv;
    if (e.desl) ft.desl += e.desl;
    if (e.medMax) ft.medMax = Math.max(ft.medMax, e.medMax);
    if (e.caArm) ft.caArm += e.caArm;
    if (e.atkDist) ft.atkDist += e.atkDist;
    if (e.duelo) ft.duelo += e.duelo;
    if (e.todasPericias) ft.todas = true;
  });
  const alerta = ft.ini > 0,
    vigoroso = ft.pvNivel > 0;
  const EO = escOpts(f);
  EO.forEach(([o]) => {
    const e = o[4] || {};
    if (e.caArm) ft.caArm += e.caArm;
    if (e.atkDist) ft.atkDist += e.atkDist;
    if (e.duelo) ft.duelo += e.duelo;
  });
  if (explHab(f) >= 6) ft.desl += 1.5;
  const IV = invOf(f),
    invSk = new Set();
  const agonL = [
    ...new Set(
      (f.inv || [])
        .filter(k => {
          const x = (window.INV || {})[k.split('#')[0]];
          return x && x.fx && x.fx.agon;
        })
        .map(k => (f.agonE || {})[k] || 'Rajada Mística')
    )
  ];
  IV.forEach(x => {
    const e = x.fx || {};
    (e.sk || []).forEach(k => invSk.add(k));
    if (e.skFace && e.skFace[f.face || 'donzela']) invSk.add(e.skFace[f.face || 'donzela']);
  });
  const L = k => R.tem(f, k);
  const S = (c, re) => feSem(f, c, re); // característica removida pelo jogador
  const FXN = {
    ca: /^(resiliência dracônica|passos deslumbrantes|durabilidade imortal)/i,
    caBase: /^resiliência dracônica/i,
    pv: /^(resiliência dracônica|durabilidade imortal|poder do sangue)/i,
    caPesada: /^alma da forja/i,
    save: /^(mente de ferro|cortesão elegante|proficiência adicional)/i,
    iniVant: /^(reflexos wuju|atleta notável|assassinar|mestre de emboscada)/i,
    wuju: /^estilo wuju/i,
    desl: /^(mobilidade superior|aura de rapidez)/i,
    ini: /^(audácia devassa|sagacidade tática|emboscador terrível|emboscador temível)/i,
    iniPb: /^aura da sentinela/i
  };
  const fxSub = (cl, s) => {
    if (!feRemK(f).length) return s.fx;
    const e = { ...s.fx };
    for (const k in FXN) if (e[k] && S(cl.c, FXN[k])) delete e[k];
    return e;
  };
  const auto = []; // efeitos automáticos aplicados, para mostrar na ficha
  FX.forEach(([n, e]) => {
    const t = fxTxt(e);
    if (t) auto.push(n + ': ' + t);
  });
  // salvaguardas
  const svP = { ...f.saves };
  let xIni = 0,
    xDesl = 0,
    xCaP = 0,
    iniVant = false,
    wuju = 0;
  f.classes.forEach(cl => {
    const s = R.subDe(cl);
    if (!s || !s.fx) return;
    const n = +cl.n || 0,
      e = fxSub(cl, s);
    if (e.ini && n >= e.ini[0]) xIni += m[e.ini[1]];
    if (e.desl && n >= e.desl[0]) xDesl += e.desl[1];
    if (e.save && n >= e.save[0]) svP[e.save[1]] = 1;
    if (e.caPesada && n >= e.caPesada[0]) xCaP += e.caPesada[1];
    if (e.iniPb && n >= e.iniPb[0]) xIni += pb;
    if (e.iniVant && n >= e.iniVant[0]) iniVant = true;
    if (e.wuju && n >= e.wuju[0]) wuju = Math.ceil(pb / 2);
  });
  if (L('barbaro') >= 7 && !S('barbaro', /^instinto (selvagem|feral)/i)) iniVant = true;
  {
    const tr = trOf(f);
    if (tr && tr.iniPb && !feRemEsp(f).some(n => /gatilho/i.test(n))) {
      xIni += pb;
      auto.push(spOf(f).n + ': +' + pb + ' na iniciativa');
    }
  }
  if (L('adepto') >= 2 && !S('adepto', /^raciocínio de batalha/i)) {
    xIni += pb;
    auto.push('Raciocínio de Batalha: +' + pb + ' na iniciativa');
  }
  if (iniVant) auto.push('Vantagem nas jogadas de iniciativa');
  EO.forEach(([o, g]) => {
    const e = o[4] || {};
    if (e.nota) auto.push(e.nota);
    if (e.sent) auto.push(e.sent);
    if (e.atkDist) auto.push(g.n + ' ' + o[1] + ': +' + e.atkDist + ' nos ataques à distância');
    if (e.caArm) auto.push(g.n + ' ' + o[1] + ': +' + e.caArm + ' na CA com armadura');
    if (e.duelo) auto.push(g.n + ' ' + o[1] + ': +' + e.duelo + ' no dano com uma arma');
  });
  IV.forEach(x => {
    const e = x.fx || {};
    if (e.nota) auto.push(e.nota);
    if (e.sent) auto.push(e.sent);
    if (e.agon) {
    }
    if (e.sk) auto.push(x.n + ': proficiência em ' + e.sk.map(k => SKN[k]).join(' e '));
  });
  agonL.forEach(n =>
    auto.push('Explosão Agonizante: ' + (m.car >= 0 ? '+' : '') + m.car + ' (CAR) no dano de ' + n + (n === 'Rajada Mística' ? ' (cada raio)' : ''))
  );
  if (wuju) auto.push('Estilo Wuju: +' + wuju + ' de dano em armas de Acuidade (sem armadura média ou pesada nem escudo)');
  if (L('ladino') >= 15 && !S('ladino', /^mente escorregadia/i)) {
    svP.sab = 1;
    if (!v14) svP.car = 1;
  }
  if (L('monge') >= 14 && !S('monge', /^(sobrevivente disciplinado|alma de diamante)/i)) A.forEach(a => (svP[a] = 1));
  const aura = L('paladino') >= 6 && !S('paladino', /^aura de proteção/i) ? Math.max(1, m.car) : 0;
  const sv = {};
  A.forEach(a => (sv[a] = m[a] + (svP[a] ? pb : 0) + aura + it.sv));
  if (aura) auto.push('Aura de Proteção +' + aura + ' nas salvaguardas');
  // perícias (Pau para Toda Obra)
  const jack = L('bardo') >= 2 && !S('bardo', /^(pau para toda obra|versatilidade)/i) ? Math.floor(pb / 2) : 0;
  const fey =
    f.sis !== '2014' && f.classes.some(x => x.c === 'patrulheiro' && x.sk === 'feerico' && +x.n >= 3) && !S('patrulheiro', /^glamour sobrenatural/i)
      ? Math.max(1, m.sab)
      : 0;
  if (fey) auto.push('Glamour Sobrenatural: +' + fey + ' nas perícias de Carisma');
  const spSk = new Set(sp.skHB || []);
  const sk = {};
  SK.forEach(([k, , a0]) => {
    const a = (f.skA || {})[k] || (ehSw(f) && SW_PERICIAS[k] ? SW_PERICIAS[k][1] : a0);
    const p = Math.max(f.skills[k] || 0, ft.todas || invSk.has(k) || spSk.has(k) ? 1 : 0);
    sk[k] = m[a] + (p ? p * pb : jack) + it.chk + (it.sk[k] || 0) + (a === 'car' ? fey : 0);
    const X = (f.skX || {})[k];
    if (X && (X.a || +X.b)) {
      const v = (X.a && m[X.a] != null ? m[X.a] : 0) + (+X.b || 0);
      sk[k] += v;
      auto.push(SKN[k] + ': ' + skXTx(X) + ' (bônus próprio)');
    }
  });
  EO.forEach(([o]) => {
    const e = o[4] || {};
    if (e.skAdd) for (const k in e.skAdd) sk[k] += Math.max(1, m[e.skAdd[k]]);
  });
  // CA
  const TF = tfAtiva(f);
  const caXL = [
      ...(f.caX || []).filter(x => x.on !== false && +x.v).map(x => [x.n || 'Bônus', +x.v]),
      ...(f.feats || []).filter(x => +x.ca && (!x.g || feVale(f, x))).map(x => [x.n, +x.ca])
    ],
    caXtot = caXL.reduce((a, x) => a + x[1], 0);
  caXL.forEach(([n, v]) => auto.push(n + ': ' + sg(v) + ' na CA'));
  const ar = ARM[f.armadura] || ARM.nenhuma,
    semAr = ar[2] === 'n';
  const tr = treinoDe(f),
    catOk = { l: tr.l, m: tr.md, p: tr.p },
    trArm = tr.auto && !semAr && !catOk[ar[2]],
    trEsc = tr.auto && !!f.escudo && !tr.e,
    penFD = trArm || (v14 && trEsc),
    forReq = ARM_FOR[f.armadura] || 0,
    forBaixa = !!(forReq && at.for < forReq),
    furtDes = ARM_FURT.includes(f.armadura);
  let ca = semAr ? 10 + m.des : ar[2] === 'l' ? ar[1] + m.des : ar[2] === 'm' ? ar[1] + Math.min(ft.medMax, m.des) : ar[1];
  if (semAr) {
    if (L('barbaro') && !S('barbaro', /^defesa sem armadura/i)) ca = Math.max(ca, 10 + m.des + m.con);
    if (L('monge') && !f.escudo && !S('monge', /^defesa sem armadura/i)) ca = Math.max(ca, 10 + m.des + m.sab);
    if (L('ninja') && !S('ninja', /^esquiva ninja/i)) ca = Math.max(ca, 10 + m.des + m.int);
    // SW5e: as classes se chamam sw_berserker e sw_monge (Defesa sem Armadura do livro do SW5e; o monge escolhe SAB ou CAR)
    if (L('sw_berserker') && !S('sw_berserker', /^defesa sem armadura/i)) ca = Math.max(ca, 10 + m.des + m.con);
    if (L('sw_monge') && !f.escudo && !S('sw_monge', /^defesa sem armadura/i)) ca = Math.max(ca, 10 + m.des + Math.max(m.sab, m.car));
    if (IV.some(x => x.fx && x.fx.ca13)) {
      const v = 13 + m.des;
      if (v > ca) {
        ca = v;
        auto.push('Armadura das Sombras: CA 13 + DES (Armadura Arcana)');
      }
    }
    {
      const tr = trOf(f);
      if (tr && !feRemEsp(f).some(n => /natural|carapaça/i.test(n))) {
        if (tr.caBase) ca = Math.max(ca, tr.caBase + m.des);
        if (tr.caCon) ca = Math.max(ca, tr.caCon + m.con);
        if (tr.caFixa) ca = Math.max(ca, tr.caFixa);
      }
    }
    if (!f.escudo)
      (f.tl || []).forEach(t => {
        const d = TL.T[t.k];
        if (d && d.fx && d.fx.caAtr && t.a) ca = Math.max(ca, 10 + m.des + m[t.a]);
      });
  }
  if ((semAr || ar[2] === 'l') && !f.escudo && f.classes.some(c => c.c === 'adepto' && /sabio$/.test(c.sk || '')) && !S('adepto', /^defesa intuitiva/i)) {
    ca += m.sab;
    auto.push('Defesa Intuitiva: +SAB na CA');
  }
  if (semAr) {
    f.classes.forEach(cl => {
      const s0 = R.subDe(cl),
        s = s0 && s0.fx ? { fx: fxSub(cl, s0) } : null;
      if (s && s.fx && s.fx.ca && +cl.n >= (s.fx.caNv || 3) && !((cl.c === 'bardo' || s.fx.caNv) && f.escudo)) ca = Math.max(ca, 10 + m.des + m[s.fx.ca]);
      if (s && s.fx && s.fx.caBase && +cl.n >= s.fx.caBase[0]) ca = Math.max(ca, s.fx.caBase[1] + m.des);
    });
  }
  ca +=
    (trEsc && !v14 ? defCA(f) - escTot((f.defesa || []).find(x => x.id === f.defEsc) || { base: 0 }) : defCA(f)) +
    (+f.caBonus || 0) +
    caXtot +
    it.ca +
    (semAr ? 0 : ft.caArm) +
    (semAr && !f.escudo ? it.caSem : 0) +
    (ar[2] === 'p' ? xCaP : 0) +
    ft.ca;
  {
    const tr = trOf(f);
    if (tr && tr.caMais && !feRemEsp(f).some(n => /proteção integrada/i.test(n))) {
      ca += tr.caMais;
      auto.push(spOf(f).n + ': +' + tr.caMais + ' na CA');
    }
  }
  if (TF && TF.caM && TF.caM !== 'nao') {
    const v = +TF.ca || 0;
    if (TF.caM === 'bonus') ca += v;
    else if (TF.caM === 'fixo') ca = v || ca;
    else if (TF.caM === 'fixodes') ca = (v || 10) + m.des;
    auto.push(TF.n + ': CA ' + (TF.caM === 'bonus' ? sg(v) : TF.caM === 'fixo' ? 'fixa em ' + v : (v || 10) + ' + DES'));
  }
  {
    const WB = f.forma && window.BESTAS && window.BESTAS[f.forma.i];
    if (WB) {
      ca = +WB[3] || ca;
      auto.push('Forma Selvagem (' + WB[0] + '): CA ' + WB[3]);
    }
  }
  // deslocamento
  let desl = (sp.m || 9) + (+(trOf(f) || {}).mM || 0);
  const pesada = ar[2] === 'p';
  const mo = S('monge', /^movimento sem armadura/i) ? 0 : L('monge');
  if (mo >= 2 && semAr && !f.escudo)
    desl += [
      [18, 9],
      [14, 7.5],
      [10, 6],
      [6, 4.5],
      [2, 3]
    ].find(x => mo >= x[0])[1];
  if (L('barbaro') >= 5 && !pesada && !S('barbaro', /^movimento rápido/i)) desl += 3;
  if (!v14 && L('patrulheiro') >= 6 && !pesada && !S('patrulheiro', /^andarilho/i)) desl += 3;
  if (L('cacador') >= 10 && !pesada && !S('cacador', /^velocidade sombria/i)) desl += 3;
  if (L('pirata') >= 3 && !S('pirata', /^pernas firmes/i)) desl += 1.5;
  desl += ft.desl + xDesl;
  if (forBaixa) desl -= 3;
  if (TF && +TF.desl > 0) {
    desl = +TF.desl;
    auto.push(TF.n + ': deslocamento ' + String(desl).replace('.', ',') + ' m');
  }
  // PV
  let pv = 0;
  if (f.gest && f.classes.length > 1)
    for (let j = 0; j < lvl; j++) {
      const d = Math.max(...f.classes.filter(x => +x.n > j).map(x => CL[x.c].d));
      pv += Math.max(1, (j ? d / 2 + 1 : d) + m.con);
    }
  else
    f.classes.forEach((c, i) => {
      const d = CL[c.c].d;
      for (let j = 0; j < (+c.n || 0); j++) pv += Math.max(1, (i === 0 && j === 0 ? d : d / 2 + 1) + m.con);
    });
  pv += lvl * ((feRemEsp(f).some(n => /^robustez/i.test(n)) ? 0 : sp.pv || 0) + ft.pvNivel) + ft.pv + (+f.pv.bonus || 0);
  {
    const ac = f.classes.find(x => x.c === 'academico');
    if (ac && ((f.esc || {}).descAcad || []).includes('condicionamento')) pv += +ac.n;
  }
  {
    const cz = f.classes.find(x => x.c === 'cozinheiro');
    if (cz && +cz.n >= 3 && (cz.sk || '').endsWith('_sargento')) pv += +cz.n;
  }
  f.classes.forEach(cl => {
    const s = R.subDe(cl);
    if (s && s.fx && fxSub(cl, s).pv && +cl.n >= (Array.isArray(s.fx.pv) ? s.fx.pv[0] : 3)) pv += +cl.n;
  });
  // crítico
  let crit = 20;
  f.classes.forEach(cl => {
    const s = R.subDe(cl);
    if (s && s.fx && s.fx.crit)
      s.fx.crit.forEach(([l, v]) => {
        if (+cl.n >= l && !feSem(f, cl.c, /crítico/i, l)) crit = Math.min(crit, v);
      });
  });
  // magias (inclui terço de conjurador: Cavaleiro Arcano e Trapaceiro Arcano)
  let pact = null,
    tab = null;
  const casters = [],
    lst = [];
  f.classes.forEach(c => {
    const k = CL[c.c],
      n = +c.n;
    let tipo = k.cast,
      atr = k.ca;
    const s = R.subDe(c);
    if (!tipo && s && s.fx && s.fx.cast && n >= 3) {
      tipo = 'third';
      atr = s.fx.cast;
    }
    if (!tipo && s && s.fx && s.fx.pactoAlma && n >= 3) {
      tipo = 'pactAlma';
      atr = s.fx.pactoAlma;
    }
    if (!tipo && s && s.fx && s.fx.slotsTab && n >= 3) {
      tipo = 'tab';
      atr = s.fx.slotsAttr;
      tab = s.fx.slotsTab[n];
    }
    if (!tipo || S(c.c, /^(conjuração|conjurador|magia de pacto|pacto espiritual)$/i)) return;
    if (f.castAttr && f.castAttr[c.c]) atr = f.castAttr[c.c];
    casters.push({
      c: c.c,
      padrao: k.ca || atr,
      n: k.n + (tipo === 'third' ? ' (' + s.n + ')' : ''),
      a: atr,
      dc: 8 + pb + m[atr] + it.cd + ((it.cl[c.c] || {}).cd || 0),
      atk: pb + m[atr] + it.atkMag + ((it.cl[c.c] || {}).atkMag || 0),
      third: tipo === 'third',
      lv: n
    });
    if (tipo === 'artif') lst.push(['artif', n]);
    else if (tipo === 'tab') lst.push(['third', n]);
    else if (tipo === 'pactAlma') pact = { q: n >= 14 ? 3 : n >= 5 ? 2 : 1, lv: n >= 17 ? 4 : n >= 11 ? 3 : n >= 7 ? 2 : 1 };
    else if (tipo === 'pact') pact = { q: n >= 17 ? 4 : n >= 11 ? 3 : n >= 2 ? 2 : 1, lv: Math.min(5, Math.ceil(n / 2)) };
    else lst.push([tipo, n]);
  });
  let eff = 0;
  if (lst.length === 1) {
    const [t, n] = lst[0];
    eff = t === 'full' ? n : t === 'artif' ? Math.ceil(n / 2) : t === 'half' ? (v14 && n < 2 ? 0 : Math.ceil(n / 2)) : Math.ceil(n / 3);
  } else
    lst.forEach(
      ([t, n]) => (eff += t === 'full' ? n : t === 'artif' ? Math.ceil(n / 2) : t === 'half' ? (v14 ? Math.floor(n / 2) : Math.ceil(n / 2)) : Math.floor(n / 3))
    );
  const slots = (tab && lst.length === 1 ? tab.slice() : FULL[Math.min(20, eff)] || []).slice();
  if (window.EPICO)
    f.classes.forEach(cl => {
      if (+cl.n <= 20) return;
      const x = window.EPICO.slots(cl.c, +cl.n);
      for (const k in x) {
        while (slots.length < +k) slots.push(0);
        slots[k - 1] += x[k];
      }
    });
  if (pact && L('bruxo') >= 22) pact.lv = 6;
  return {
    tr,
    trArm,
    trEsc,
    penFD,
    forBaixa,
    forReq,
    furtDes,
    agon: IV.some(x => x.fx && x.fx.agon) ? m.car : null,
    agonL,
    tf: TF,
    iniVant,
    wuju: wuju && !f.escudo && !['m', 'p'].includes((ARM[f.armadura] || ARM.nenhuma)[2]) ? wuju : 0,
    lvl,
    pb,
    m,
    at,
    it,
    ft,
    sv,
    svP,
    sk,
    ca,
    pv,
    ini: m[f.iniA || 'des'] + ft.ini + jack + it.chk + xIni,
    desl,
    pas: 10 + sk.perc + ft.pas,
    casters,
    slots,
    pact,
    alerta,
    vigoroso,
    crit,
    jack,
    auto,
    swp: ehSw(f) ? swPoderesCalc(f, m, pb, it) : null
  }; /* swp: pontos e poderes do SW5e (025) */
}
const IMTIPOS = [
  ['maravilhoso', 'Item maravilhoso'],
  ['arma', 'Arma'],
  ['armadura', 'Armadura'],
  ['escudo', 'Escudo'],
  ['anel', 'Anel'],
  ['varinha', 'Varinha, cajado ou bastão'],
  ['pocao', 'Poção'],
  ['pergaminho', 'Pergaminho']
];
const RARS = ['comum', 'incomum', 'raro', 'muito raro', 'lendário', 'artefato'];
/* Editor único de item: usado na ficha (hbe._f) e na Oficina. Trabalha em cima de hbe, um registro tipo 'item'. */
const IE_IC = {
  maravilhoso: '<path d="M6 4h12l3 5-9 12L3 9Z"/><path d="M3 9h18M9 9l3 12 3-12-2-5h-2Z"/>',
  arma: '<path d="M20 4l-1 5-9 9-3-3 9-9Z"/><path d="M4 14l6 6M7 17l-3 3"/>',
  armadura: '<path d="M8 4 4 7l1 5 2-1v9h10v-9l2 1 1-5-4-3c-1 3-7 3-8 0Z"/><path d="M12 10v10"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6Z"/><path d="M12 7v10M8 11h8"/>',
  anel: '<circle cx="12" cy="15.500" r="5.500"/><path d="M9.500 3h5L17 5.500 12 10 7 5.500ZM7 5.500h10"/>',
  varinha: '<path d="M4 20 14.500 9.500"/><path d="M18 3v5M15.500 5.500h5M20 12v3M11 4v2"/>',
  pocao: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.500 14h9"/>',
  pergaminho: '<path d="M8 4h11v4h-4M15 8V4M15 8v10a2 2 0 0 1-2 2H5v-4h4M8 4a2 2 0 0 0-2 2v10"/><path d="M9 9h3M9 12h3"/>'
};
const IE_TN = { varinha: 'Varinha ou cajado', maravilhoso: 'Maravilhoso' };
const IE_BON = [
  ['ca', 'CA', 'Classe de Armadura'],
  ['sv', 'Salvaguardas', 'Soma em todas'],
  ['chk', 'Testes de atributo', 'Inclui perícias e iniciativa'],
  ['atkMag', 'Ataque mágico', 'Acerto das suas magias'],
  ['cdM', 'CD de magia', 'Dificuldade das suas magias'],
  ['dres', 'Resistência', 'Metade do dano desse tipo'],
  ['dimu', 'Imunidade', 'Nenhum dano desse tipo'],
  ['setA', 'Atributo fixo', 'Se o seu for menor, vira este valor']
];
let IEB = new Set(),
  IER = null;
const ieEq = h => ['arma', 'armadura', 'escudo'].includes(h.tp),
  ieSvg = t => `<svg class="iesv" viewBox="0 0 24 24" aria-hidden="true">${IE_IC[t] || IE_IC.maravilhoso}</svg>`;
const ieBons = h => IE_BON.filter(([k]) => !(k === 'ca' && (h.tp === 'armadura' || h.tp === 'escudo')));
function ieAbre(h, naFicha) {
  hbe = h;
  h._f = !!naFicha;
  h.tp = IE_IC[h.tp] ? h.tp : h.sub || (h.uso ? 'pocao' : 'maravilhoso');
  h.rar = h.rar || 'incomum';
  h.pw = h.pw || [];
  h.wb = +h.wb || 0;
  h.ab = ARM[h.ab] && h.ab !== 'nenhuma' ? h.ab : 'couro';
  if (h.eb === undefined || h.eb === '') h.eb = 2;
  if (h.bd === undefined) h.bd = +h.bt || 0;
  const m = String(h.ex || '').match(/^(\S+)\s*(.*)$/);
  h._xd = m ? m[1] : '';
  h._xt = (m && m[2]) || 'fogo';
  IEB = new Set(IE_BON.map(x => x[0]).filter(k => (k === 'setA' ? h.setA && +h.setV : ['dres', 'dimu'].includes(k) ? h[k] : +h[k])));
  PWL = h.pw;
  modal(ieHTML());
  const M = $('#modalroot .modal');
  M.removeAttribute('data-a');
  if (matchMedia('(pointer:coarse)').matches) document.activeElement.blur();
  iePrev();
}
/* redesenha sem perder a rolagem nem o foco */
function ieRe(foco) {
  const el = document.activeElement,
    d = (el && el.dataset) || {},
    st = ($('#modalroot .ieb') || {}).scrollTop || 0,
    sel =
      foco ||
      (el && el.id
        ? '#' + el.id
        : d.a
          ? `[data-a="${d.a}"]` +
            ['k', 'v', 'd']
              .filter(k => d[k] !== undefined)
              .map(k => `[data-${k}="${d[k]}"]`)
              .join('')
          : '');
  $('#modalroot .modal>div').innerHTML = ieHTML();
  $('#modalroot .ieb').scrollTop = st;
  let q = null;
  try {
    q = sel && $('#modalroot ' + sel);
  } catch (e) {}
  if (q) q.focus({ preventScroll: !foco });
  iePrev();
}
const ieNum = (k, rot, min, max) =>
  `<span class="iest"><button data-a="iemais" data-k="${k}" data-d="-1" aria-label="Diminuir: ${rot}">−</button>` +
  `<input id="ie-${k}" data-ien="${k}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${+hbe[k] || 0}" aria-label="${rot}">` +
  `<button data-a="iemais" data-k="${k}" data-d="1" aria-label="Aumentar: ${rot}">+</button></span>`;
function ieBonSec(h, eq) {
  const B = ieBons(h),
    on = B.filter(x => IEB.has(x[0])),
    off = B.filter(x => !IEB.has(x[0]));
  const linha = ([k, n, d]) =>
    `<div class="iebo${k === 'setA' ? ' dois' : ''}"><span>${n}<small>${d}</small></span>${k === 'dres' || k === 'dimu' ? `<select id="ie-${k}" data-ie="${k}" aria-label="${n} a qual dano">${defOps(h[k]).replace('>—<', '>Escolha o dano<')}</select>` : k === 'setA' ? `<select id="ie-setA" data-ie="setA" aria-label="Qual atributo" style="min-width:0">${A.map(a => `<option value="${a}"${h.setA === a ? ' selected' : ''}>${AN[a]}</option>`).join('')}</select>${ieNum('setV', 'Valor do atributo', 1, 30)}` : ieNum(k, n, -5, 10)}<button` +
    ` class="x" data-a="iebrm" data-k="${k}" aria-label="Remover ${n}">×</button>` +
    `</div>`;
  return (
    `<section class="ies"><h4>${eq ? 'Outros bônus' : 'Bônus'}</h4><p>Entram sozinhos na ficha enquanto o item estiver em uso. Adicione só` +
    ` os que ele tiver.</p>${on.length ? `<div class="iel">${on.map(linha).join('')}${IEB.has('atkMag') || IEB.has('cdM') ? `<div class="iebo"><span>Ataque mágico e CD valem para</span><select id="ie-mcl" data-ie="mcl" aria-label="Ataque mágico e CD valem para">${mclOps(h.mcl)}</select>` + `</div>` : ''}</div>` : ''}${off.length ? `<div class="iead">${off.map(([k, n]) => `<button data-a="iebadd" data-k="${k}">+ ${n}</button>`).join('')}</div>` : ''}</section>`
  );
}
const ieMag = (k, v, rot) =>
  `<div class="tudo"><label>${rot}</label><div class="seg" role="group" aria-label="${rot}">${[0, 1, 2, 3].map(n => `<button data-a="iemag" data-k="${k}" data-v="${n}" class="${v === n ? 'on' : ''}" aria-pressed="${v === n}">${n ? '+' + n : 'Nenhum'}</button>`).join('')}</div>` +
  `</div>`;
const ieSel = (k, rot, L, v) =>
  `<div><label for="ie-${k}">${rot}</label><select id="ie-${k}" data-ie="${k}">${L.map(([a, n]) => `<option value="${esc(a)}"${String(v) === String(a) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>` +
  `</div>`;
const ieAD = h =>
  h._sep || +h.bt !== +h.bd || +h.bt > 3 || +h.bt < 0
    ? `<div class="iel"><div class="iebo"><span>Acerto</span>${ieNum('bt', 'Bônus de acerto', -5, 10)}</div>` +
      `<div class="iebo"><span>Dano</span>${ieNum('bd', 'Bônus de dano', -5, 10)}</div></div>`
    : `<button class="lermais" data-a="iesep" style="justify-self:start">Usar valores diferentes para acerto e dano</button>`;
function ieHTML() {
  if (hbe.tipo === 'eq') return eqHTML();
  const h = hbe,
    novo = !HB[h.id],
    eq = ieEq(h),
    arma = h.tp === 'arma',
    sel = ieSel,
    mag = ieMag;
  const prop = arma
    ? `<div class="ie2">${sel(
        'wb',
        'Arma base',
        WP.map((x, i) => [i, x[0] + ' (' + x[1] + ')']),
        h.wb
      )}<div class="ie2 par">` +
      `<div><label for="ie-xd">Dano extra</label><input id="ie-xd" data-ie="_xd" value="${esc(h._xd || '')}" placeholder="1d6" autocomplete="off">` +
      `</div>${sel(
        '_xt',
        'Tipo',
        [...DTIPOS, ...(DTIPOS.includes(h._xt) ? [] : [h._xt])].map(t => [t, t]),
        h._xt
      )}</div>${mag('bt', +h.bt === +h.bd ? +h.bt || 0 : -1, 'Bônus mágico no acerto e no dano')}</div>${ieAD(h)}`
    : h.tp === 'armadura'
      ? `<div class="ie2">${sel(
          'ab',
          'Armadura base',
          armDoModo(null)
            .filter(([k]) => k !== 'nenhuma')
            .map(([k, v]) => [k, v[0] + ' (CA ' + v[1] + ')']),
          h.ab
        )}${mag('ca', +h.ca || 0, 'Bônus mágico na CA')}</div>`
      : h.tp === 'escudo'
        ? `<div class="iel"><div class="iebo"><span>CA do escudo<small>Sem contar o bônus mágico</small></span>${ieNum('eb', 'CA do escudo', 0, 10)}</div>` +
          `</div><div class="ie2">${mag('ca', +h.ca || 0, 'Bônus mágico na CA')}</div>`
        : h.tp === 'pocao'
          ? `<div><label for="ie-uso">Cura ao beber</label><input id="ie-uso" data-ie="uso" value="${esc(h.uso || '')}" placeholder="Ex.: 4d4+4" autocomplete="off"></div>`
          : '';
  return (
    `<div class="ie" data-rar="${esc(h.rar)}"><div class="ieh"><h3>${novo ? 'Criar item mágico' : 'Editar item'}</h3>` +
    `<button class="x" data-a="iefecha" aria-label="Fechar">×</button></div>
 <div class="ieb"><div class="ief">
 <fieldset class="ies">` +
    (`<legend>O que é?</legend><div class="iet">${IMTIPOS.map(([k, n]) => `<button data-a="ietipo" data-v="${k}" class="${h.tp === k ? 'on' : ''}" aria-pressed="${h.tp === k}">${ieSvg(k)}${IE_TN[k] || n}</button>`).join('')}</div>
` +
      ` <div>`) +
    (`<label for="ie-nome">Nome</label><input id="ie-nome" data-ie="nome" value="${esc(h.nome || '')}" maxlength="80" placeholder="Ex.: Amuleto` +
      ` do Corvo" autocomplete="off">`) +
    `</div>
 <div><label>Raridade</label><div class="ier" role="group" aria-label="Raridade">${RARS.map(r => `<button class="ie${h.rar === r ? ' on' : ''}" style="display:inline-flex;height:auto" data-rar="${r}" data-a="ierar" data-v="${r}" aria-pressed="${h.rar === r}">` + `<i></i>${r[0].toUpperCase() + r.slice(1)}</button>`).join('')}</div>` +
    (`</div></fieldset>
 ${prop ? `<section class="ies"><h4>${{ arma: 'A arma', armadura: 'A armadura', escudo: 'O escudo', pocao: 'A poção' }[h.tp]}</h4>${prop}</section>` : ''}
` +
      ` ${ieBonSec(h, eq)}
 <section class="ies">`) +
    (`<h4>Habilidades</h4><p>O que o item faz quando você o ativa. Cada uma ganha um botão Usar na ficha.</p>${pwForm(null, h.pw)}${eq ? '' : `<div class="iel"><div class="iebo"><span>Cargas<small>Contador solto no inventário, para você gastar à mão</small>` + `</span>${ieNum('cargas', 'Cargas', 0, 99)}</div></div>`}</section>
` +
      ` <section class="ies">`) +
    `<h4>Detalhes</h4><label class="iesw"><span>Requer sintonização<small>Os bônus só valem com o item sintonizado</small>` +
    (`</span><input type="checkbox" id="ie-sint" data-ie="sint"${h.sint ? ' checked' : ''}></label>
 ${eq ? '' : `<div style="max-width:160px"><label for="ie-kg">Peso (kg)</label><input id="ie-kg" data-ie="kg" type="number" min="0" step="0.1" inputmode="decimal"` + ` value="${esc(h.kg ?? 0)}">` + `</div>`}
` +
      ` <div>`) +
    (`<label for="ie-r">Descrição</label><textarea id="ie-r" data-ie="r" style="min-height:110px" placeholder="Aparência, história e o que` +
      ` mais ele faz">${esc(h.r || '')}</textarea>`) +
    `</div></section>
 </div><aside class="iep" aria-label="Como o item fica"><div class="iepc" id="iePrev">` +
    (`</div></aside></div>
 <div class="iefo"><p id="hberr" role="alert"></p>${novo ? '' : '<button class="btn ghost" data-a="hbdel" style="color:var(--acc)">Apagar</button>'}<button` +
      ` class="btn" data-a="iefecha">Cancelar</button>`) +
    `<button class="btn pri" data-a="iesalva">${novo ? (h._f ? 'Criar e adicionar' : 'Criar item') : 'Salvar'}</button>` +
    `</div></div>`
  );
}
function iePrevBon(h, L) {
  const n = k => +h[k] || 0,
    ok = k => IEB.has(k) && ieBons(h).some(x => x[0] === k);
  const de = h.mcl ? ' (' + esc((CL[h.mcl] || {}).n || h.mcl) + ')' : '';
  [
    ['ca', 'CA'],
    ['sv', 'nas salvaguardas'],
    ['chk', 'nos testes de atributo'],
    ['atkMag', 'no ataque mágico' + de],
    ['cdM', 'na CD de magia' + de]
  ].forEach(([k, t]) => {
    if (ok(k) && n(k)) L.push(`<b>${sg(n(k))}</b> ${t}`);
  });
  if (ok('dres') && h.dres) L.push('<b>Resistência</b> a ' + esc(h.dres));
  if (ok('dimu') && h.dimu) L.push('<b>Imunidade</b> a ' + esc(h.dimu));
  if (ok('setA') && h.setA && n('setV')) L.push(`<b>${AN[h.setA]}</b> passa a ser ${n('setV')}`);
  (h.pw || []).forEach(p =>
    L.push(
      `<b>${esc(p.n || 'Habilidade')}</b> ${esc([pwAcTx(p).toLowerCase(), p.ef && p.ef !== 'slot' && !p.v ? '' : pwEfTx(p), +p.max ? p.max + '×, volta em ' + String((PW_RE.find(r => r[0] === (p.rest || 'longo')) || [])[1]).toLowerCase() : 'à vontade'].filter(Boolean).join(', ').replace('volta em não volta sozinho', 'não volta sozinho'))}`
    )
  );
}
/* mostra o item como ele vai ficar */
function iePrev() {
  if (hbe && hbe.tipo === 'eq') return eqPrev();
  const el = $('#iePrev'),
    h = hbe;
  if (!el || !h || h.tipo !== 'item') return;
  if (h._f && !HB[h.id]) IER = h;
  const L = [],
    nt = (IMTIPOS.find(x => x[0] === h.tp) || [])[1],
    n = k => +h[k] || 0;
  let base = '';
  if (h.tp === 'arma') {
    const x = WP[h.wb] || WP[0];
    base = x[0];
    L.push(`<b>Dano</b> ${esc(x[1])}${n('bd') ? sg(n('bd')) : ''} ${esc(x[2])}${h._xd ? ' + ' + esc(h._xd) + ' ' + esc(h._xt) : ''}`);
    if (n('bt')) L.push(`<b>Acerto</b> ${sg(n('bt'))}`);
  } else if (h.tp === 'armadura') {
    const a = ARM[h.ab] || ARM.couro;
    base = a[0];
    L.push(
      `<b>CA</b> ${a[1] + n('ca')}${a[2] === 'l' ? ' + DES' : a[2] === 'm' ? ' + DES (até 2)' : ''}${n('ca') ? ` <span class="mute">(${sg(n('ca'))} mágico)</span>` : ''}`
    );
  } else if (h.tp === 'escudo') L.push(`<b>CA</b> ${sg(n('eb') + n('ca'))}${n('ca') ? ` <span class="mute">(${sg(n('ca'))} mágico)</span>` : ''}`);
  else if (h.tp === 'pocao' && h.uso) L.push(`<b>Ao beber</b> cura ${esc(h.uso)}`);
  iePrevBon(h, L);
  if (!ieEq(h) && n('cargas')) L.push(`<b>${n('cargas')}</b> carga${n('cargas') > 1 ? 's' : ''}`);
  const onde =
    h.tp === 'arma'
      ? 'Entra em Combate, já ativa.'
      : h.tp === 'armadura'
        ? 'Entra no inventário, já vestida.'
        : h.tp === 'escudo'
          ? 'Entra no inventário, já empunhado.'
          : 'Entra no inventário da ficha.';
  el.innerHTML =
    `<div class="iept"><span class="ieic">${ieSvg(h.tp)}</span><div><b>${esc(String(h.nome || '').trim() || 'Item sem nome')}</b>` +
    `<small>${esc([IE_TN[h.tp] || nt, base.toLowerCase(), h.rar, h.sint ? 'sintonização' : ''].filter(Boolean).join(', '))}</small>` +
    (`</div></div>${L.length ? `<ul class="iepl">${L.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${String(h.r || '').trim() ? `<p class="iepd">${esc(h.r)}</p>` : ''}<p` +
      ` class="iepo">${h._f && !HB[h.id] ? onde + ' Também fica salvo na Oficina, para usar em outras fichas.' : 'Fica na Oficina. Adicione a uma ficha pelo inventário, em Homebrew.'}</p>`);
}
function ieErro(sel, tx) {
  $('#hberr').textContent = tx;
  const e = sel && $(sel);
  if (e) {
    e.classList.add('ieer');
    e.focus();
    e.scrollIntoView({ block: 'center' });
  }
}
/* confere e devolve o registro pronto para salvar; null = problema já apontado na tela */
function ieFecha() {
  const h = hbe,
    bom = x => {
      try {
        parse(String(x));
        return true;
      } catch (e) {
        return false;
      }
    };
  $('#hberr').textContent = '';
  document.querySelectorAll('.ieer').forEach(e => e.classList.remove('ieer'));
  if (!String(h.nome || '').trim()) return (ieErro('#ie-nome', 'Dê um nome ao item.'), null);
  const xd = String(h._xd || '')
    .trim()
    .toLowerCase();
  if (h.tp === 'arma' && xd && !/^\d*d\d+$/.test(xd)) return (ieErro('#ie-xd', 'Escreva o dano extra como 1d6 ou 2d8.'), null);
  if (h.tp === 'pocao' && h.uso && !bom(h.uso)) return (ieErro('#ie-uso', 'Escreva a cura como 4d4+4.'), null);
  for (const k of ['dres', 'dimu']) if (IEB.has(k) && !h[k]) return (ieErro('#ie-' + k, 'Escolha o tipo de dano, ou remova esse bônus.'), null);
  PWL = h.pw;
  const pw = pwLe();
  if (!pw) return (($('#hberr').textContent = 'Falta um dado válido em uma habilidade, como 2d4+2.'), null);
  const o = clone(h),
    eq = ieEq(h),
    vis = new Set(ieBons(h).map(x => x[0]));
  delete o._f;
  delete o._xd;
  delete o._xt;
  delete o._sep;
  o.pw = pw;
  o.nome = h.nome.trim();
  o.r = String(h.r || '').trim();
  o.sub = eq ? h.tp : '';
  IE_BON.forEach(([k]) => {
    if (!vis.has(k)) return;
    const tx = ['dres', 'dimu', 'setA'].includes(k);
    o[k] = IEB.has(k) ? (tx ? h[k] || '' : +h[k] || 0) : tx ? '' : 0;
  });
  o.setV = o.setA ? +h.setV || 0 : 0;
  o.ca = +o.ca || 0;
  if (!o.atkMag && !o.cdM) o.mcl = '';
  o.ex = h.tp === 'arma' && xd ? xd + ' ' + h._xt : '';
  o.uso = h.tp === 'pocao' ? String(h.uso || '').trim() : '';
  ['bt', 'bd', 'eb', 'wb'].forEach(k => (o[k] = +h[k] || 0));
  if (h.tp !== 'arma') o.bt = o.bd = 0;
  o.kg = eq ? 0 : +h.kg || 0;
  o.cargas = eq ? 0 : Math.max(0, +h.cargas || 0);
  o.updatedAt = Date.now();
  return o;
}
/* Arma, armadura e escudo no mesmo editor. modo: 'add' (nova na ficha), 'edit' (posição i da ficha), 'hb' (registro da Oficina) */
let EQR = null;
const EQ_AL = [
    ['', 'Corpo a corpo', 'Usa FOR'],
    ['f', 'Acuidade', 'FOR ou DES'],
    ['r', 'À distância', 'Usa DES']
  ],
  EQ_CAT = [
    ['l', 'Leve', 'CA + DES'],
    ['m', 'Média', 'CA + DES até 2'],
    ['p', 'Pesada', 'CA fixa'],
    ['e', 'Escudo', 'Soma na CA']
  ];
const eqIdx = f => (hbe.tp === 'arma' ? f.armas[hbe.i] : f.defesa[hbe.i]);
function eqArma(w, modo, i) {
  w = w || {};
  // na Oficina, "tipo" é o tipo da criação ('arma') e o dano fica em tipo2: troca antes de ler o tipo de dano
  if (modo === 'hb') w = { ...w, tipo: w.tipo2 };
  const ed = modo !== 'add',
    tp = w.tipo || w.tipo2 || 'cortante',
    b = w.base || (ed ? baseArma(w) || '' : '');
  return {
    tipo: 'eq',
    tp: 'arma',
    modo,
    i,
    id: modo === 'hb' ? w.id : '',
    nome: w.nome || '',
    base: b,
    dado: w.dado || '1d8',
    td: DTIPOS.includes(tp) ? tp : 'outro',
    tdo: DTIPOS.includes(tp) ? '' : tp,
    flag: w.flag || '',
    attr: w.attr || 'auto',
    bt: +w.bonus || 0,
    bd: ed ? bdOf(modo === 'hb' ? { bonus: w.bonus, bdano: w.bdano } : w) : 0,
    props: w.props ? w.props.slice() : wpProps(b),
    pm: w.profMan === true ? '1' : w.profMan === false || ((w.profMan === undefined || w.profMan === '') && w.prof === false) ? '0' : '',
    sint: !!w.sintReq,
    kg: modo === 'edit' ? wpKg(w) : (w.kg ?? 1),
    r: (modo === 'hb' ? w.r : w.obs) || '',
    pw: clone(w.pw || []),
    ...eqDeFx(w.fx)
  };
}
const eqDef = (x, i) => ({
  tipo: 'eq',
  tp: x.t === 'armadura' ? 'armadura' : 'escudo',
  modo: 'edit',
  i,
  id: '',
  nome: x.n || '',
  ab: x.k || 'couro',
  eb: x.t === 'armadura' ? 0 : escBase(x),
  sint: !!x.sintReq,
  kg: +x.kg || 0,
  r: x.obs || '',
  pw: clone(x.pw || []),
  ...eqDeFx(x.fx),
  ca: +x.bonus || 0
});
const eqArmd = h => ({
  tipo: 'eq',
  tp: h.cat === 'e' ? 'escudo' : 'armadura',
  modo: 'hb',
  id: h.id,
  nome: h.nome || '',
  cat: h.cat || 'm',
  cab: +h.ca || 0,
  kg: +h.kg || 0,
  r: h.r || '',
  pw: []
});
function eqDeFx(e) {
  e = e || {};
  const a = e.set ? Object.keys(e.set)[0] : '';
  return {
    ca: +e.ca || 0,
    sv: +e.sv || 0,
    chk: +e.chk || 0,
    atkMag: +e.atkMag || 0,
    cdM: +e.cd || 0,
    mcl: e.mcl || '',
    dres: e.res || '',
    dimu: e.imu || '',
    setA: a,
    setV: a ? +e.set[a] : 0
  };
}
function eqFx(h, old) {
  const o = {},
    t = k => IEB.has(k) && ieBons(h).some(x => x[0] === k);
  for (const k in old || {}) if (!['ca', 'sv', 'chk', 'atkMag', 'cd', 'set', 'mcl', 'res', 'imu'].includes(k)) o[k] = old[k];
  [
    ['ca', 'ca'],
    ['sv', 'sv'],
    ['chk', 'chk'],
    ['atkMag', 'atkMag'],
    ['cdM', 'cd']
  ].forEach(([a, b]) => {
    if (t(a) && +h[a]) o[b] = +h[a];
  });
  if (h.mcl && (o.cd || o.atkMag)) o.mcl = h.mcl;
  if (t('dres') && h.dres) o.res = h.dres;
  if (t('dimu') && h.dimu) o.imu = h.dimu;
  if (t('setA') && h.setA && +h.setV) o.set = { [h.setA]: +h.setV };
  return Object.keys(o).length ? o : null;
}
function eqAbre(h) {
  hbe = h;
  IEB = new Set(
    ieBons(h)
      .map(x => x[0])
      .filter(k => (k === 'setA' ? h.setA && +h.setV : ['dres', 'dimu'].includes(k) ? h[k] : +h[k]))
  );
  if (h.modo === 'hb') IEB.clear();
  PWL = h.pw;
  modal(ieHTML());
  $('#modalroot .modal').removeAttribute('data-a');
  if (matchMedia('(pointer:coarse)').matches) document.activeElement.blur();
  iePrev();
}
const eqTd = h => (h.td === 'outro' ? String(h.tdo || '').trim() || 'outro' : h.td);
/* a arma como ela vai para a ficha */
const eqMonta = (h, old) => ({
  base: h.base,
  nome: String(h.nome || '').trim() || h.base || 'Arma',
  dado: String(h.dado || '').trim(),
  tipo: eqTd(h),
  flag: h.flag,
  props: h.props.slice(),
  profMan: h.pm === '' ? '' : h.pm === '1',
  prof: undefined,
  bonus: +h.bt || 0,
  bdano: +h.bd || 0,
  attr: h.attr,
  kg: Math.max(0, +h.kg || 0),
  sintReq: !!h.sint,
  fx: eqFx(h, old && old.fx),
  pw: h.pw,
  obs: h.r || ''
});
function eqHTML() {
  const h = hbe,
    arma = h.tp === 'arma',
    hb = h.modo === 'hb',
    novo = h.modo === 'add' || (hb && !HB[h.id]),
    segs = (k, L, v, rot) =>
      `<div class="tudo"><label>${rot}</label><div class="seg ieal" role="group" aria-label="${rot}">${L.map(([a, n, d]) => `<button data-a="eqset" data-k="${k}" data-v="${a}" class="${v === a ? 'on' : ''}" aria-pressed="${v === a}">${n}${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>` +
      `</div>`;
  const tit = arma
    ? novo
      ? hb
        ? 'Criar arma'
        : 'Arma personalizada'
      : 'Editar arma'
    : hb
      ? novo
        ? 'Criar armadura ou escudo'
        : 'Editar armadura ou escudo'
      : h.tp === 'armadura'
        ? 'Editar armadura'
        : 'Editar escudo';
  const nome =
    `<div><label for="ie-nome">Nome</label><input id="ie-nome" data-ie="nome" value="${esc(h.nome)}" maxlength="80" placeholder="${arma ? 'Ex.: Lâmina Wuju' : h.tp === 'escudo' ? 'Ex.: Broquel do Javali' : 'Ex.: Cota de Escamas Negras'}"` +
    ` autocomplete="off">` +
    `</div>`;
  const corpo = arma
    ? `<section class="ies"><div><label for="ie-base">Arma modelo</label><select id="ie-base" data-ie="base">${wpOpts(h.base)}</select>` +
      `<p class="mute" id="ie-bi" style="font-size:14px;line-height:1.5;margin:8px 0 0">${h.base ? 'Dano, tipo, propriedades e peso vieram do modelo. Mude o que for diferente.' : 'Escolha uma arma parecida para preencher quase tudo sozinho, ou monte do zero.'}</p>` +
      `</div>${nome}</section>
 <section class="ies"><h4>Ataque</h4><div class="ie2">${segs('flag', EQ_AL, h.flag, 'Como ela ataca')}<div>` +
      `<label for="ie-dado">Dano</label><input id="ie-dado" data-ie="dado" value="${esc(h.dado)}" placeholder="1d8" autocomplete="off">` +
      (`</div>${ieSel('td', 'Tipo de dano', [...DTIPOS.map(t => [t, t]), ['outro', 'outro…']], h.td)}${h.td === 'outro' ? `<div class="tudo"><label for="ie-tdo">Qual tipo?</label><input id="ie-tdo" data-ie="tdo" value="${esc(h.tdo || '')}" placeholder="Ex.:` + ` sangue, ou cortante + fogo" autocomplete="off">` + `</div>` : ''}${ieMag('bt', +h.bt === +h.bd ? +h.bt || 0 : -1, 'Bônus mágico no acerto e no dano')}</div>${ieAD(h)}
` +
        ` <div>`) +
      `<label>Propriedades</label><div class="iepr" role="group" aria-label="Propriedades">${WPROPS.map(([k, n]) => `<button data-a="eqprop" data-v="${k}" class="${h.props.includes(k) ? 'on' : ''}" aria-pressed="${h.props.includes(k)}">${n}</button>`).join('')}</div>` +
      `</div></section>`
    : hb
      ? `<section class="ies">${nome}<div class="ie2">${segs('cat', EQ_CAT, h.cat, 'Tipo')}</div><div class="iel">` +
        `<div class="iebo"><span>${h.cat === 'e' ? 'Bônus de CA' : 'CA base'}<small>${h.cat === 'e' ? 'Um escudo comum dá +2' : 'Couro é 11, cota de malha é 16'}</small>` +
        `</span>${ieNum('cab', h.cat === 'e' ? 'Bônus de CA' : 'CA base', 0, 30)}</div></div></section>`
      : `<section class="ies">${nome}${h.tp === 'escudo' ? `<div class="iel"><div class="iebo"><span>CA do escudo<small>Sem contar o bônus mágico</small></span>${ieNum('eb', 'CA do escudo', 0, 10)}</div></div>` : ''}<div` +
        ` class="ie2">${
          h.tp === 'armadura'
            ? ieSel(
                'ab',
                'Armadura base',
                armDoModo(null)
                  .filter(([k]) => k !== 'nenhuma')
                  .map(([k, v]) => [k, v[0] + ' (CA ' + v[1] + ')']),
                h.ab
              )
            : ''
        }${ieMag('ca', +h.ca || 0, 'Bônus mágico na CA')}</div>` +
        `</section>`;
  const det =
    `<section class="ies"><h4>Detalhes</h4>${
      arma && !hb
        ? `<div class="ie2">${segs(
            'pm',
            [
              ['', 'Automática'],
              ['1', 'Sim'],
              ['0', 'Não']
            ],
            h.pm,
            'Sou proficiente com ela?'
          )}${ieSel('attr', 'Atributo do ataque', [['auto', 'Pelo tipo de ataque'], ...A.map(a => [a, AN[a]])], h.attr)}<div>` +
          `<label for="ie-kg">Peso (kg)</label><input id="ie-kg" data-ie="kg" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(h.kg)}">` +
          `</div></div>`
        : `<div style="max-width:160px"><label for="ie-kg">Peso (kg)</label><input id="ie-kg" data-ie="kg" type="number" min="0" step="0.1" inputmode="decimal"` +
          ` value="${esc(h.kg)}">` +
          `</div>`
    }
` +
    ` ${hb && !arma ? '' : `<label class="iesw"><span>Requer sintonização<small>O bônus mágico e os outros só valem com ela sintonizada</small>` + `</span><input type="checkbox" id="ie-sint" data-ie="sint"${h.sint ? ' checked' : ''}></label>`}
` +
    ` <div>` +
    (`<label for="ie-r">${hb ? 'Descrição' : 'Anotação'}</label><textarea id="ie-r" data-ie="r" style="min-height:90px" placeholder="Aparência,` +
      ` história e o que mais ela faz">${esc(h.r)}</textarea>`) +
    `</div>${hb ? `<p>Para ter raridade, bônus e habilidades, crie na aba Itens, escolhendo o tipo ${arma ? 'Arma' : 'Armadura ou Escudo'}.</p>` : ''}</section>`;
  return (
    `<div class="ie"><div class="ieh"><h3>${tit}</h3><button class="x" data-a="iefecha" aria-label="Fechar">×</button>` +
    `</div><div class="ieb"><div class="ief">${corpo}${hb ? '' : ieBonSec(h, true) + `<section class="ies"><h4>Habilidades</h4><p>O que ela faz quando você a ativa. Cada uma ganha um botão Usar na ficha.</p>${pwForm(null, h.pw)}</section>`}${det}</div>` +
    `<aside class="iep" aria-label="Como fica"><div class="iepc" id="iePrev"></div></aside></div>
 <div class="iefo">` +
    (`<p id="hberr" role="alert"></p>${hb && !novo ? '<button class="btn ghost" data-a="hbdel" style="color:var(--acc)">Apagar</button>' : ''}<button` +
      ` class="btn" data-a="iefecha">Cancelar</button>`) +
    `<button class="btn pri" data-a="eqsalva">${novo ? (hb ? 'Criar' : 'Adicionar') : 'Salvar'}</button></div>` +
    `</div>`
  );
}
function eqPrev() {
  const el = $('#iePrev'),
    h = hbe;
  if (!el) return;
  if (h.modo === 'add') EQR = h;
  const L = [],
    n = k => +h[k] || 0;
  let sub,
    ic = h.tp,
    pe = '';
  if (h.tp === 'arma') {
    sub = ['Arma', h.base ? h.base.toLowerCase() : ''].filter(Boolean).join(', ');
    L.push(`<b>Dano</b> ${esc(h.dado || '?')}${n('bd') ? sg(n('bd')) : ''} ${esc(eqTd(h))}`);
    if (n('bt')) L.push(`<b>Acerto</b> ${sg(n('bt'))}`);
    const f = h.modo !== 'hb' && F();
    if (f) {
      try {
        parse(String(h.dado));
        const a = eqMonta(h),
          k = atkOf(f, { ...a, ativa: true, sint: true }, calc(f));
        L.push(`<b>Com ${esc(f.nome || 'esta ficha')}</b> ${sg(k.hit)} para acertar, ${esc(k.dmg)} de dano`);
      } catch (e) {}
    }
    const pr = [...(h.flag === 'f' ? ['Acuidade'] : []), ...h.props.map(k => (WPROPS.find(x => x[0] === k) || [undefined, k])[1])];
    if (pr.length) L.push(`<b>Propriedades</b> ${esc(pr.join(', ').toLowerCase())}`);
    if (h.base) {
      const inf = wpInfoHTML(h.base, f || null)
        .split('<br>')
        .filter(x => !/^<b>Propriedades/.test(x));
      inf.forEach(x => L.push(x.replace(/:<\/b>/, '</b>')));
    }
    pe = h.modo === 'add' ? 'Entra em Combate, já ativa.' : h.modo === 'hb' ? 'Aparece em qualquer ficha, no inventário, em Adicionar, no grupo Homebrew.' : '';
  } else if (h.modo === 'hb') {
    const e = h.cat === 'e';
    ic = e ? 'escudo' : 'armadura';
    sub = e ? 'Escudo' : 'Armadura ' + (EQ_CAT.find(x => x[0] === h.cat) || [undefined, ''])[1].toLowerCase();
    L.push(`<b>CA</b> ${e ? sg(n('cab')) : n('cab') + (h.cat === 'l' ? ' + DES' : h.cat === 'm' ? ' + DES (até 2)' : '')}`);
    pe = 'Aparece em qualquer ficha, no inventário, em Adicionar.';
  } else if (h.tp === 'armadura') {
    const a = ARM[h.ab] || ARM.couro;
    sub = 'Armadura, ' + a[0].toLowerCase();
    L.push(
      `<b>CA</b> ${a[1] + n('ca')}${a[2] === 'l' ? ' + DES' : a[2] === 'm' ? ' + DES (até 2)' : ''}${n('ca') ? ` <span class="mute">(${sg(n('ca'))} mágico)</span>` : ''}`
    );
  } else {
    sub = 'Escudo';
    L.push(`<b>CA</b> ${sg(n('eb') + n('ca'))}${n('ca') ? ` <span class="mute">(${sg(n('ca'))} mágico)</span>` : ''}`);
  }
  if (h.modo !== 'hb') iePrevBon(h, L);
  if (n('kg')) L.push(`<b>Peso</b> ${String(n('kg')).replace('.', ',')} kg`);
  el.innerHTML =
    `<div class="iept"><span class="ieic">${ieSvg(ic)}</span><div><b>${esc(String(h.nome || '').trim() || h.base || 'Sem nome')}</b>` +
    `<small>${esc(sub + (h.sint ? ', sintonização' : ''))}</small></div></div><ul class="iepl">${L.map(x => `<li>${x}</li>`).join('')}</ul>${String(h.r || '').trim() ? `<p class="iepd">${esc(h.r)}</p>` : ''}${pe ? `<p class="iepo">${pe}</p>` : ''}`;
}
/* confere o que é comum; false = problema já apontado na tela */
function eqVale() {
  const h = hbe;
  $('#hberr').textContent = '';
  document.querySelectorAll('.ieer').forEach(e => e.classList.remove('ieer'));
  if (h.modo === 'hb' && !String(h.nome || '').trim()) return (ieErro('#ie-nome', 'Dê um nome.'), false);
  if (h.tp === 'arma') {
    const d = String(h.dado || '').trim();
    let ok = !!d;
    try {
      parse(d);
    } catch (e) {
      ok = false;
    }
    if (!ok) return (ieErro('#ie-dado', 'Escreva o dano como 1d8 ou 2d6+1.'), false);
    if (h.td === 'outro' && !String(h.tdo || '').trim()) return (ieErro('#ie-tdo', 'Escreva o tipo de dano.'), false);
  }
  if (h.modo !== 'hb')
    for (const k of ['dres', 'dimu']) if (IEB.has(k) && !h[k]) return (ieErro('#ie-' + k, 'Escolha o tipo de dano, ou remova esse bônus.'), false);
  PWL = h.pw;
  const pw = pwLe();
  if (!pw) return (($('#hberr').textContent = 'Falta um dado válido em uma habilidade, como 2d4+2.'), false);
  h.pw = pw;
  return true;
}
const DTIPOS = [
  'cortante',
  'perfurante',
  'concussão',
  'ácido',
  'elétrico',
  'fogo',
  'frio',
  'energia',
  'necrótico',
  'psíquico',
  'radiante',
  'trovejante',
  'veneno'
];
const WPROPS = [
  ['leve', 'Leve'],
  ['pesada', 'Pesada'],
  ['duas', 'Duas mãos'],
  ['versatil', 'Versátil'],
  ['alcance', 'Alcance'],
  ['arremesso', 'Arremesso'],
  ['municao', 'Munição'],
  ['recarga', 'Recarga']
];
const ferExpAuto = f => f.classes.some(x => x.c === 'artifice' && +x.n >= 6);
/* ---------- Tema por ficha ---------- */
const CORES = [
  ['', 'Padrão', '#b0172d'],
  ['vinho', 'Vinho', '#7a1e3a'],
  ['azul', 'Azul', '#2563c9'],
  ['ciano', 'Ciano', '#0e8a9a'],
  ['verde', 'Verde', '#2f8a3e'],
  ['esmeralda', 'Esmeralda', '#0f766e'],
  ['roxo', 'Roxo', '#7c3aed'],
  ['rosa', 'Rosa', '#c0267a'],
  ['laranja', 'Laranja', '#d4621a'],
  ['dourado', 'Dourado', '#a87f0f'],
  ['cinza', 'Cinza', '#55606e'],
  ['obsidiana', 'Obsidiana', '#2b2b33']
];
/* [chave, nome, famílias, família no Google Fonts (baixada só quando usada)] */
const FONTES = [
  ['', 'Cinzel (épica)', "'Cinzel',Georgia,serif"],
  ['classica', 'Clássica', "Georgia,'Times New Roman',serif"],
  ['moderna', 'Moderna', 'Manrope,system-ui,sans-serif'],
  ['medieval', 'Medieval', "'MedievalSharp',Georgia,serif", 'MedievalSharp'],
  ['pena', 'Pena e tinta', "'IM Fell English',Georgia,serif", 'IM+Fell+English'],
  ['contos', 'Contos', "'Almendra',Georgia,serif", 'Almendra:wght@700'],
  ['gotica', 'Gótica', "'UnifrakturCook','Old English Text MT',Georgia,serif", 'UnifrakturCook:wght@700'],
  ['maquina', 'Máquina de escrever', "'Courier New',Courier,monospace"]
];
const TEXTOS = [
  ['', 'Manrope (padrão)', 'Manrope,system-ui,sans-serif'],
  ['sistema', 'Do aparelho', 'system-ui'],
  ['livro', 'Livro', "'Lora',Georgia,serif", 'Lora:wght@400;600;700'],
  ['legivel', 'Alta legibilidade', "'Atkinson Hyperlegible',Verdana,sans-serif", 'Atkinson+Hyperlegible:wght@400;700']
];
const fonteVem = x => {
  if (!x || !x[3] || document.querySelector(`link[data-fam="${x[3]}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.dataset.fam = x[3];
  l.href = 'https://fonts.googleapis.com/css2?family=' + x[3] + '&display=swap';
  document.head.append(l);
};
const FUNDOS = [
  ['', 'Padrão'],
  ['tinge', 'Tingido pela cor'],
  ['pergaminho', 'Pergaminho'],
  ['noite', 'Noite estrelada'],
  ['floresta', 'Floresta']
];
function anelCor(f) {
  const T = (f && f.tema) || {};
  if (!T.anel) return '';
  return T.anel === 'custom' ? T.anelHex : (CORES.find(x => x[0] === T.anel) || [])[2] || '';
}
const ehGlu = n => /(glu.?){3,}/i.test(String(n || ''));
function temaCor(f) {
  const T = (f && f.tema) || {};
  if (!T.cor) return '';
  return T.cor === 'custom' ? T.hex : (CORES.find(x => x[0] === T.cor) || [])[2] || '';
}
/* clareia a cor até dar para ler no fundo escuro (contraste 4,6) e diz se o texto em cima dela deve ser claro ou escuro */
const corLum = h => {
  const v = [1, 3, 5].map(i => {
    const x = parseInt(String(h).slice(i, i + 2), 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
function corEscura(h) {
  if (!/^#[0-9a-f]{6}$/i.test(h || '')) return h;
  const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    f = corLum('#211a1d') + 0.05;
  for (let k = 0.12; k < 1; k += 0.04) {
    const x =
      '#' +
      v
        .map(a =>
          Math.round(a + (255 - a) * k)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
    if ((corLum(x) + 0.05) / f >= 4.6) return x;
  }
  return '#ffffff';
}
const corTinta = h => (/^#[0-9a-f]{6}$/i.test(h || '') && corLum(h) > 0.25 ? '#17110f' : '#ffffff');
const corPoe = (st, c) => {
  const e = corEscura(c);
  st.setProperty('--acc', `light-dark(${c},${e})`);
  st.setProperty('--accInk', `light-dark(${corTinta(c)},${corTinta(e)})`);
};
