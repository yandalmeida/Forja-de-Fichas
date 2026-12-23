/* ---- virada de turno (roda no app do mestre) ---- */
const entToks = e => (e && e.dados ? [...MP.toks.values()].filter(t => entTem(e, t)) : []);
async function efTurno(ent, q, volta) {
  await efTurno0(ent, q, volta);
  await zonaTurno(ent, q, volta);
}
async function efTurno0(ent, q, volta) {
  if (!SES || !SES.souMestre || !cbOn('efx') || MP.v2 === false) return;
  const ids = new Set(entToks(ent).map(t => t.id)),
    out = [],
    svL = [];
  for (const t of [...MP.toks.values()]) {
    const L = efsDe(t);
    if (!L.length) continue;
    const meu = ids.has(t.id),
      sai = [],
      nm = mpInfo(t).nome,
      diz = x => {
        if (!t.oculto) out.push(nm + ': ' + x);
      };
    let mud = false;
    const dn = [];
    const N = L.map(e => {
      e = { ...e };
      if (meu && e.per && e.per.q === q) dn.push(e);
      if (e.rest != null && ((e.q === q && ids.has(e.anc)) || (volta && q === 'ini' && !iniEntDe(MP.toks.get(e.anc))))) {
        e.rest--;
        mud = true;
      }
      if (e.rest != null && e.rest <= 0) sai.push(e);
      else if (meu && e.rep && (e.rep.q || 'fim') === q) svL.push({ t, e });
      return e;
    });
    const fim = sai.map(e => e.n + ' acabou');
    if (mud || sai.length) {
      t.dados = { ...t.dados, efs: N };
      const p = sai.length
        ? efTiraPat(
            t,
            sai.map(e => e.id)
          )
        : { efs: N };
      mpDadosSalva(t, p);
    }
    for (const e of dn) {
      let r;
      try {
        r = rollExpr(e.per.e);
      } catch (x) {
        continue;
      }
      diz(e.n + ' ' + (e.per.cura ? '+' : '−') + r.total + (e.per.tp === 'temp' ? ' PV temporários' : e.per.tp ? ' ' + e.per.tp : ''));
      await danoDe(e.src, t.id, r.total, e.per.tp || '', e.n, !!e.per.cura, true);
    }
    fim.forEach(diz);
  }
  for (const { t, e } of svL) {
    if (!efsDe(MP.toks.get(t.id)).some(x => x.id === e.id)) continue;
    await moSalva({
      id: 'sv' + uid(),
      tipo: 'sv',
      oculto: !!t.oculto,
      dados: { at: e.rep.at, cd: e.rep.cd, nome: e.n + ' (repetir)', alvos: [t.id], efx: e.id, de: sesNick(), ts: Date.now() }
    });
  }
  if (out.length) {
    const tx = (q === 'ini' ? 'Começo' : 'Fim') + ' do turno';
    sesAvisoTxt('⏱ ' + out.join(' · '));
    sesPublica({ label: '⏱ ' + tx + (ent && !ent.oculto ? ' de ' + ent.dados.n : ''), total: '⏱', det: esc(out.join(' · ')) });
  }
}
/* resultado das salvaguardas repetidas */
function efSvProcessa() {
  if (!SES || !SES.souMestre || MO.off) return;
  MO.efsv = MO.efsv || new Set();
  svs()
    .filter(s => s.dados.efx)
    .forEach(sv => {
      const r = svRes(sv.id)[0];
      if (!r || MO.efsv.has(sv.id)) return;
      MO.efsv.add(sv.id);
      const t = MP.toks.get(r.dados.tok),
        e = efsDe(t).find(x => x.id === sv.dados.efx);
      setTimeout(() => {
        if (e) {
          const nm = mpInfo(t).nome;
          if (r.dados.ok) {
            efTira(t.id, e.id);
            sesAvisoTxt('✅ ' + nm + ' passou (' + r.dados.t + ') e se livrou de ' + e.n + '.');
          } else if (e.rep.falha) {
            const k = e.rep.falha;
            mpDadosSalva(t, {
              cond: [...new Set([...((t.dados || {}).cond || []).filter(z => !(e.cond || []).includes(z)), k])],
              efs: efsDe(t).map(x => (x.id === e.id ? { ...x, cond: [k], rep: undefined } : x))
            });
            sesAvisoTxt('❌ ' + nm + ' falhou (' + r.dados.t + ') e ficou ' + condNm(k) + '.');
          } else sesAvisoTxt('❌ ' + nm + ' falhou (' + r.dados.t + ') e continua com ' + e.n + '.');
          if (!t.oculto)
            sesPublica({
              label: nm + ' · ' + e.n + ' (repetir salvaguarda)',
              total: r.dados.t,
              det: r.dados.ok ? 'passou: o efeito acabou' : 'falhou',
              nat: r.dados.n
            });
        }
        moApaga([sv.id, r.id]);
      }, 900);
    });
}
/* concentração perdida encerra os efeitos ligados a ela */
const CVI = new Set();
/* o app de quem conjurou sabe na hora que a concentração mudou */
const VOOAV = new Set(),
  CSOLTA = new Map(); /* efeito que já mandei tirar; tenta de novo depois de 5 s se ainda estiver lá */
function concMinha() {
  if (SES && sesCpr(SES)) return;
  if (!SES || !MP.toks || !cbOn('efx')) return;
  const mt = aoeMeuTok(),
    f = mt && minhaFicha();
  if (!f) return;
  if (f.conc && incapDe(mt)) {
    const n = f.conc;
    f.conc = '';
    save(f);
    const m = sesMembros.find(x => x.user_id === SBuser.id);
    if (m) m.ficha = clone(f);
    if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
    mpToksRender();
    sesAvisoTxt('🎯 Você está ' + condNm(incapDe(mt)).toLowerCase() + ': a concentração em ' + esc(n) + ' acabou.');
  }
  for (const t of MP.toks.values()) {
    const L = efsDe(t).filter(
      e => e.conc && e.mag && e.src === mt.id && e.mag !== f.conc && !(Date.now() - (CSOLTA.get(e.id) || 0) < 5000) && Date.now() - (+e.ts || 0) > 1500
    );
    if (L.length) {
      L.forEach(e => CSOLTA.set(e.id, Date.now()));
      efTira(
        t.id,
        L.map(e => e.id)
      );
    }
  }
  invVigia(mt, f);
}
/* chamada a cada gravação da ficha: se a concentração mudou, confere os efeitos na hora em vez de esperar o próximo ciclo */
let CONCA = null;
function concMudou(f) {
  if (!SES || !f || ehCpr(f)) return;
  const m = minhaFicha();
  if (!m || m.id !== f.id) return;
  const k = f.id + '|' + (f.conc || '');
  if (CONCA === k) return;
  CONCA = k;
  [60, 1700].forEach(ms =>
    setTimeout(() => {
      if (SES) {
        concMinha();
        zonaVigia();
      }
    }, ms)
  );
}
function concVigia() {
  concMinha();
  zonaVigia();
  if (!SES || !SES.souMestre || !MP.toks || !MP.toks.size || !cbOn('efx')) return;
  for (const t of MP.toks.values()) {
    if (!t.membro && ((t.dados || {}).cond || []).includes('concentrando') && incapDe(t)) {
      mpDadosSalva(t, { cond: t.dados.cond.filter(k => k !== 'concentrando') });
      sesAvisoTxt('🎯 ' + esc(mpInfo(t).nome) + ' está ' + condNm(incapDe(t)).toLowerCase() + ' e perdeu a concentração.');
    }
    if (altDe(t) > 0 && incapDe(t)) {
      if (!VOOAV.has(t.id)) {
        VOOAV.add(t.id);
        sesAvisoTxt(
          '⬇ ' +
            esc(mpInfo(t).nome) +
            ' está a ' +
            mtTxt(altDe(t)) +
            ' do chão e ' +
            condNm(incapDe(t)).toLowerCase() +
            '. Se não flutua, use Cair no card do token.'
        );
      }
    } else VOOAV.delete(t.id);
    const solta = efsDe(t).filter(e => {
      if (e.n !== 'Agarrar') return false;
      const s = MP.toks.get(e.src);
      return !s || !!incapDe(s) || !!(mpInfo(s).pv && mpInfo(s).pv[0] <= 0);
    });
    if (solta.length)
      efTira(
        t.id,
        solta.map(e => e.id)
      );
    const fora = efsDe(t).filter(e => {
      if (!e.conc || !e.src) return false;
      const s = MP.toks.get(e.src),
        i = s && mpInfo(s),
        viva = !!i && (i.f ? !e.mag || i.f.conc === e.mag : i.cond.includes('concentrando'));
      if (viva) {
        CVI.add(e.id);
        return false;
      }
      return CVI.has(e.id) || Date.now() - (+e.ts || 0) > 90000;
    });
    if (fora.length) {
      efTira(
        t.id,
        fora.map(e => e.id)
      );
      sesAvisoTxt('🎯 Concentração encerrada: ' + fora.map(e => e.n).join(', ') + ' acabou em ' + mpInfo(t).nome + '.');
    }
  }
}
/* fim do combate: some o que durava até 1 minuto e limpa a economia */
function efFimCombate() {
  if (!SES || !SES.souMestre || MP.v2 === false) return;
  let n = 0;
  {
    const Z = zonas().filter(o => o.dados.z.rest != null && o.dados.z.rest <= 10);
    n += Z.length;
    if (Z.length) moApaga(Z.map(o => o.id));
  }
  for (const t of MP.toks.values()) {
    const c = efsDe(t).filter(e => e.rest != null && e.rest <= 10),
      eco = (t.dados || {}).eco;
    if (!c.length && !eco) continue;
    n += c.length;
    mpDadosSalva(t, {
      ...(c.length
        ? efTiraPat(
            t,
            c.map(e => e.id)
          )
        : {}),
      eco: undefined,
      ...(muDe(t).le || muDe(t).leu ? { mu: { ...muDe(t), le: undefined, leu: undefined } } : {})
    });
  }
  return n;
}

/* ---- efeitos no card do token ---- */
function efCardHTML(t, pode) {
  if (MP.v2 === false) return '';
  const L = efsDe(t);
  if (!L.length && !pode) return '';
  return `${L.map(e => `<div class="efl"><span><b>⏱ ${esc(e.n)}</b> <span class="mute">${esc([efDetalhe(e), efResta(e)].filter(Boolean).join(' · '))}</span>` + `</span>${pode ? `<button class="x" data-a="eftira" data-id="${esc(t.id)}" data-v="${esc(e.id)}" aria-label="Encerrar ${esc(e.n)}">×</button>` : ''}</div>`).join('')}${pode && cbOn('efx') ? `<button class="btn sm ghost" data-a="efnovo" data-v="${esc(t.id)}" style="margin-top:6px" title="Condição, dano ou bônus que acaba sozinho">⏱` + ` Efeito com duração</button>` : ''}`;
}
function efModalHTML(t) {
  const al = [...MP.alvos].filter(id => MP.toks.has(id) && id !== t.id),
    os = [...MP.toks.values()].filter(x => SES.souMestre || (!x.oculto && tokVisto(x)));
  const vz = os.find(x => iniLigada() && iniVezTok(x)),
    pad = (SES.souMestre ? vz : aoeMeuTok()) || t;
  const vd = (id, lb) =>
    `<div><label for="${id}">${lb}</label><select id="${id}"><option value="">Normal</option><option value="1">Vantagem</option>` +
    `<option value="-1">Desvantagem</option></select></div>`;
  return (
    `<h3>⏱ Efeito com duração</h3><p class="mute" style="margin:0 0 8px">Em <b>${esc(mpInfo(t).nome)}</b>. Acaba sozinho durante o combate.</p>
` +
    ` ${al.length ? `<label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px"><input type="checkbox" id="efx-al" style="width:20px;min-height:20px">` + ` Aplicar também aos ${al.length} alvo(s) marcados</label>` : ''}
` +
    ` <div>` +
    `<label for="efx-n">Nome</label><input id="efx-n" maxlength="60" placeholder="Ex.: Veneno da aranha"></div>
 <label style="margin-top:8px">Condições</label>` +
    (`<div class="chips" id="efx-c">${condsDoSistema()
      .filter(c => !['morto', 'concentrando'].includes(c[0]))
      .map(c => `<button type="button" class="chip" data-a="efxc" data-v="${c[0]}" aria-pressed="false">${c[1]} ${c[2].split(' (')[0]}</button>`)
      .join('')}</div>
` +
      ` <div class="mini" style="margin-top:8px">`) +
    (`<div style="grid-column:1/-1"><label for="efx-d">Duração</label><select id="efx-d"><option value="1|ini|src">Até o começo do próximo` +
      ` turno de quem causou</option>`) +
    `<option value="1|fim|src">Até o fim do próximo turno de quem causou</option><option value="1|fim|alvo">Até o fim do próximo turno do alvo</option>` +
    `<option value="10|ini|src" selected>1 minuto (10 rodadas)</option><option value="rod">Número de rodadas…</option>` +
    (`<option value="">Até alguém tirar</option></select></div><div><label for="efx-r">Rodadas</label><input id="efx-r" type="number" min="1"` +
      ` max="600" inputmode="numeric" value="3">`) +
    `</div><div><label for="efx-s">Quem causou</label><select id="efx-s">${os.map(x => `<option value="${esc(x.id)}"${x.id === pad.id ? ' selected' : ''}>${esc(mpInfo(x).nome)}</option>`).join('')}</select>` +
    `</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="efx-pe">Dano ou cura por turno</label>` +
    `<input id="efx-pe" placeholder="Ex.: 1d6"></div><div><label for="efx-pt">Tipo</label><select id="efx-pt">` +
    `<option value="">—</option><option value="cura">Cura</option>${DTIPOS.map(x => `<option>${x}</option>`).join('')}</select>` +
    `</div><div><label for="efx-pq">Quando</label><select id="efx-pq"><option value="ini">No começo do turno</option>` +
    `<option value="fim">No fim do turno</option></select></div></div>
 <div class="mini" style="margin-top:8px">` +
    `<div><label for="efx-sa">Salvaguarda encerra</label><select id="efx-sa"><option value="">Não</option>${A.map(a => `<option value="${a}">${AN[a]}</option>`).join('')}</select>` +
    `</div><div><label for="efx-sc">CD</label><input id="efx-sc" type="number" min="1" max="40" inputmode="numeric" value="13">` +
    `</div><div><label for="efx-sq">Quando</label><select id="efx-sq"><option value="fim">No fim do turno</option>` +
    (`<option value="ini">No começo do turno</option></select></div></div>
 <div class="mini" style="margin-top:8px">${vd('efx-ac', 'Ataques contra ele')}${vd('efx-aa', 'Ataques dele')}${vd('efx-sm', 'Salvaguardas dele')}</div>
` +
      ` <div class="mini" style="margin-top:8px">`) +
    `<div><label for="efx-ca">Bônus na CA</label><input id="efx-ca" type="number" min="-10" max="10" placeholder="Ex.: 2">` +
    `</div><div><label for="efx-da">Dado extra</label><input id="efx-da" placeholder="1d4 ou -1d4"></div><div>` +
    `<label for="efx-dx">Dado vale em</label><select id="efx-dx"><option value="as">Ataques e salvaguardas</option>` +
    `<option value="a">Ataques</option><option value="s">Salvaguardas</option></select></div></div>
 <div class="mini" style="margin-top:8px">` +
    `<div><label for="efx-df">Defesa contra dano</label><select id="efx-df"><option value="">Nenhuma</option>${Object.entries(DEF_N)
      .map(([k, n]) => `<option value="${k}">${n}</option>`)
      .join('')}</select>` +
    (`</div><div><label for="efx-dt">Contra</label><select id="efx-dt">${DTIPOS.map(n => `<option>${n}</option>`).join('')}<option value="físico">dano` +
      ` físico</option>`) +
    `<option value="todos">todo dano</option></select></div></div>
 <label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0">` +
    (`<input type="checkbox" id="efx-k" style="width:20px;min-height:20px"> Depende da concentração de quem causou</label>
 <p class="mute"` +
      ` id="efx-st" style="font-size:13px;margin:8px 0 0">`) +
    `</p>
 <div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="efcria" data-v="${esc(t.id)}">Aplicar</button></div>`
  );
}

/* ---- lados, alcance e ataque de oportunidade ---- */
const ladoBase = t => (t.dados || {}).lado || (t.membro || (t.dono && SES.mestre && t.dono !== SES.mestre) ? 'ali' : 'ini');
/* combate só entre jogadores = cada um por si. O mestre pode forçar ou desligar (cfg.pvp) */
const pvpAuto = () => {
  const T = iniEnts().flatMap(entToks);
  return T.length > 1 && T.every(t => ladoBase(t) === 'ali');
};
function pvpOn() {
  const c = cbCfg().pvp;
  if (c !== undefined) return !!c;
  const I = iniObj();
  if (!I || !I.dados) return false;
  return I.dados.pvp !== undefined ? !!I.dados.pvp : !!(SES.souMestre && I.dados.on && pvpAuto());
}
const ladoDe = t => {
  const l = (t.dados || {}).lado;
  if (l === 'solo' || (!l && ladoBase(t) === 'ali' && pvpOn())) return 'solo:' + (t.membro || t.dono || t.id);
  return l || ladoBase(t);
};
const opostos = (a, b) => {
  const x = ladoDe(a),
    y = ladoDe(b);
  return x !== y && x !== 'neu' && y !== 'neu';
};
const ARM_ALC = /^(alabarda|glaive|chicote|pique|lança de montaria)/i;
function alcDe(t) {
  const i = mpInfo(t);
  if (i.f) return (i.f.armas || []).some(w => w.flag !== 'r' && ((w.props || []).includes('alcance') || ARM_ALC.test(w.base || w.nome || ''))) ? 3 : 1.5;
  if (i.mon)
    return Math.max(
      1.5,
      ...(i.mon.ac || [])
        .filter(x => monAtk({ ...MON0(), ...i.mon }, x) != null)
        .map(x => {
          const m = String(x.al || x.t || '').match(/alcance (\d+(?:,\d+)?)/i);
          return m ? +m[1].replace(',', '.') : 0;
        })
    );
  return 1.5;
}
const semOport = t => {
  const m = mpInfo(t).mon;
  return !!(m && (m.tr || []).some(x => /não provoca(m)? ataques? de oportunidade/i.test(x.t || '')));
};
const jogoDePes = f => !!f && (f.classes || []).some(x => x.c === 'ladino' && /espadachim/.test(x.sk || '') && +x.n >= 3);
/* quem ganha ataque de oportunidade se t for de (x0,y0) até (x1,y1) */
function oaQuem(t, x0, y0, x1, y1, a0) {
  if (SES && sesCpr(SES)) return [];
  const a1 = altDe(t);
  if (a0 == null) a0 = a1;
  if (!cbOn('opo') || !ecoLig(t) || semOport(t)) return [];
  const des = ecoDe(t).des;
  const c = mpCel(),
    m = +mpG().m || 1.5,
    n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0) / c, Math.abs(y1 - y0) / c, Math.abs(a1 - a0) / m) * 2)),
    fe = ecoDe(t).fe || [];
  return [...MP.toks.values()].filter(E => {
    if (
      E.id === t.id ||
      !opostos(E, t) ||
      (des && !temTal(mpInfo(E).f, ['sentinela', 'sentinela14'])) ||
      fe.includes(E.id) ||
      !ecoLig(E) ||
      ecoDe(E).re ||
      paraDe(E) ||
      condDe(E).includes('cego') ||
      planoDe(E) !== planoDe(t) ||
      (condDe(t).includes('invisivel') && !veInv(E, t)) ||
      semVer(E, t) ||
      efsDe(E).some(e => e.n === 'Agarrar' && e.src === t.id)
    )
      return false;
    const i = mpInfo(E);
    if (i.pv && i.pv[0] <= 0) return false;
    const R_ = Math.round(alcDe(E) / m);
    let dentro = false;
    for (let k = 0; k <= n; k++) {
      const q = tokQuad(E, { x: x0 + ((x1 - x0) * k) / n, y: y0 + ((y1 - y0) * k) / n, tam: t.tam, alt: a0 + ((a1 - a0) * k) / n });
      if (q <= R_) dentro = true;
      else if (dentro) return true;
    }
    return false;
  });
}
MP.oa = [];
const oaVivas = () => MP.oa.filter(o => Date.now() - o.ts < 180000 && MP.toks.has(o.e) && MP.toks.has(o.a) && !ecoDe(MP.toks.get(o.e)).re);
/* ---- gatilhos: movimento, ataque e conjuração ---- */
const armaHaste = (w, f) => {
  if (!w || w.flag === 'r' || w.ativa === false) return false;
  const n = baseArma(w) || w.nome || '',
    p = w.props || [];
  return (
    /^(bord[ãa]o|lan[çc]a$|alabarda|glaive|pique)/i.test(n) ||
    (f.sis !== '2014' && (/^lan[çc]a de montaria/i.test(n) || (p.includes('pesada') && p.includes('alcance'))))
  );
};
const alcArmaM = w => ((w.props || []).includes('alcance') || ARM_ALC.test(w.base || w.nome || '') ? 3 : 1.5);
const podeVer = (E, t) => planoDe(E) === planoDe(t) && !(condDe(t).includes('invisivel') && !veInv(E, t)) && !condDe(E).includes('cego') && !semVer(E, t);
/* quem está em combate, é inimigo de t e ainda tem a reação */
const reaQuem = t =>
  [...MP.toks.values()].filter(
    E => E.id !== t.id && opostos(E, t) && ecoLig(E) && reaLivre(E) && !condDe(E).includes('morto') && !(mpInfo(E).pv && mpInfo(E).pv[0] <= 0) && podeVer(E, t)
  );
const prepDe = E => {
    const p = ecoLig(E) && ecoDe(E).prep;
    return p && p.r ? p : null;
  },
  prepAlvo = (p, t) => !p.alv || p.alv === t.id;
const prepAvisa = (E, t, tx) => oaAvisa(t, [E], { n: 'Ação preparada', prep: 1, tx });
function movReage(t, x0, y0, x1, y1) {
  try {
    if (SES && sesCpr(SES)) return;
    if (!SES || !iniLigada() || !cbOn('eco') || (x0 === x1 && y0 === y1)) return;
    const m = +mpG().m || 1.5,
      c = mpCel(),
      n = Math.max(1, Math.ceil((Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / c) * 2));
    reaQuem(t).forEach(E => {
      const q0 = tokQuad(E, { x: x0, y: y0, tam: t.tam, alt: altDe(t) });
      let mn = q0;
      for (let k = 1; k <= n; k++) mn = Math.min(mn, tokQuad(E, { x: x0 + ((x1 - x0) * k) / n, y: y0 + ((y1 - y0) * k) / n, tam: t.tam, alt: altDe(t) }));
      const entra = d => {
          const r = Math.round(d / m);
          return q0 > r && mn <= r;
        },
        f = mpInfo(E).f,
        p = prepDe(E);
      if (f && cbOn('opo') && temTal(f, ['haste', 'haste14'])) {
        const W = (f.armas || []).filter(w => armaHaste(w, f));
        if (W.length && entra(Math.max(...W.map(alcArmaM))))
          oaAvisa(t, [E], {
            n: 'Ataque Reativo',
            tx: 'entrou no alcance de',
            d: 'Mestre de Armas de Haste: gasta a reação para um ataque corpo a corpo.',
            haste: 1,
            ...(temTal(f, ['guerra14']) ? { mag: 1 } : {})
          });
      }
      if (p && prepAlvo(p, t) && ((p.g === 'perto' && entra(+p.m || 1.5)) || p.g === 'mexe'))
        prepAvisa(E, t, p.g === 'perto' ? 'chegou perto de' : 'se moveu. Reage');
    });
  } catch (e) {}
}
/* src atacou: Sentinela de quem está colado e ações preparadas */
function atkReage(src, alvos, acertos) {
  try {
    if (SES && sesCpr(SES)) return;
    if (!SES || !iniLigada() || !cbOn('eco')) return;
    reaQuem(src).forEach(E => {
      const f = mpInfo(E).f,
        p = prepDe(E);
      if (
        f &&
        cbOn('opo') &&
        !alvos.includes(E.id) &&
        tokMetros(E, src) <= 1.51 &&
        ((acertos.length && temTal(f, ['sentinela'])) ||
          (temTal(f, ['sentinela14']) &&
            !alvos.every(id => {
              const a = MP.toks.get(id),
                g = a && mpInfo(a).f;
              return g && temTal(g, ['sentinela14']);
            })))
      )
        oaAvisa(src, [E], {
          n: 'Sentinela',
          sent: 1,
          tx: acertos.length ? 'acertou um aliado ao lado de' : 'atacou um aliado ao lado de',
          d: 'Gasta a reação para um ataque corpo a corpo.'
        });
      if (p && p.g === 'ataca' && prepAlvo(p, src)) prepAvisa(E, src, 'atacou. Reage');
    });
  } catch (e) {}
}
const desReage = t => {
  if (SES && sesCpr(SES)) return;
  try {
    if (cbOn('opo'))
      oaAvisa(
        t,
        reaQuem(t).filter(E => {
          const f = mpInfo(E).f;
          return f && temTal(f, ['sentinela']) && tokMetros(E, t) <= 1.51;
        }),
        { n: 'Sentinela', sent: 1, tx: 'usou Desengajar ao lado de', d: 'Gasta a reação para um ataque corpo a corpo.' }
      );
  } catch (e) {}
};
function conjReage(t) {
  try {
    if (SES && sesCpr(SES)) return;
    if (!SES || !t || !iniLigada() || !cbOn('eco')) return;
    reaQuem(t).forEach(E => {
      const f = mpInfo(E).f,
        p = prepDe(E);
      if (f && cbOn('opo') && temTal(f, ['matamagos14']) && tokMetros(E, t) <= 1.51)
        oaAvisa(t, [E], { n: 'Matador de Magos', tx: 'conjurou ao lado de', d: 'Gasta a reação para um ataque corpo a corpo.' });
      if (p && p.g === 'conjura' && prepAlvo(p, t)) prepAvisa(E, t, 'conjurou. Reage');
    });
  } catch (e) {}
}

/* ---- Conjurador de Guerra: magia no lugar do ataque de oportunidade ---- */
const magUmAlvo = (f, sp) => {
  const d = spDef(f, sp.nome);
  return d && sp.prep !== false && ecoMagTp(d) === 'ac' && (d.kind === 'ATQ' || SVN[d.kind]) && !areaSp(f, d, sp) && !zonaDe(d, sp) ? d : null;
};
function magPronta(f, c, i) {
  const sp = f.magias[i];
  if (!sp) return null;
  if (!+sp.nv) return { i, modo: 'free', lv: 0, tx: 'truque' };
  return magBarata(
    f,
    c,
    String(sp.nome || '')
      .trim()
      .toLowerCase()
  );
}
function guerraMags(f) {
  if (!f || !temTal(f, ['guerra', 'guerra14'])) return [];
  const c = calc(f);
  return (f.magias || [])
    .map((sp, i) => ({ i, sp }))
    .filter(x => magUmAlvo(f, x.sp))
    .sort((a, b) => +a.sp.nv - +b.sp.nv)
    .map(x => {
      const M = magPronta(f, c, x.i);
      return M && { i: x.i, n: x.sp.nome, tx: M.tx };
    })
    .filter(Boolean)
    .slice(0, 5);
}
/* conjura na hora, já pago: usa o alvo que disparou a reação */
function magSolta(f, i, modo, lv, a) {
  if (a) alvoSet([a]);
  const c0 = cur;
  cur = f.id;
  CB.mag = null;
  CB.tpE = null;
  try {
    doCast(i, modo, lv);
  } finally {
    if (view !== 'sessao') cur = c0;
  }
}
function oaMagia(E, a, i) {
  const f = minhaFicha();
  if (!f || E.membro !== SBuser.id) return;
  const M = magPronta(f, calc(f), i),
    sp = f.magias[i];
  if (!M || !sp) {
    sesAvisoTxt('Sem espaço de magia para isso.');
    return;
  }
  ecoSet(E, { re: 1 });
  CB.reac = true;
  iniRender();
  const perde = dev => {
    if (!dev) magGasta(f, M);
    save(f);
    iniRender();
  };
  cmGate(
    E,
    sp.nome,
    M.lv,
    () => {
      if (M.modo === 'uso') {
        magGasta(f, M);
        save(f);
      }
      magSolta(f, i, M.modo === 'uso' ? 'free' : M.modo, M.lv, a);
    },
    perde
  );
}

/* ---- ação Preparar ----
   Fica em eco.prep e some sozinha no começo do próximo turno, como na regra. Magia preparada gasta o espaço e a concentração na hora. */
const PREP_G = [
    ['perto', 'Um inimigo chegar perto'],
    ['mexe', 'Um inimigo se mover'],
    ['ataca', 'Um inimigo atacar'],
    ['conjura', 'Um inimigo conjurar'],
    ['mao', 'Outro gatilho: eu solto na hora']
  ],
  PREP_TAG = ' (preparada)';
const prepTx = p => {
  const a = p.alv && MP.toks.get(p.alv),
    q = a ? nomeVisto(a) : 'um inimigo';
  return (
    (p.r.n || '') +
    ' quando ' +
    ({ perto: q + ' chegar a ' + String(p.m).replace('.', ',') + ' m', mexe: q + ' se mover', ataca: q + ' atacar', conjura: q + ' conjurar' }[p.g] ||
      p.tx ||
      'você soltar')
  );
};
/* magia preparada depende da concentração continuar */
function prepVale(E) {
  const p = prepDe(E);
  if (!p) return null;
  if (p.r.t === 'mag' && E.membro === SBuser.id) {
    const f = minhaFicha();
    if (f && f.conc !== p.r.n + PREP_TAG) {
      ecoSet(E, { prep: undefined });
      sesAvisoTxt('✦ Você perdeu a concentração em ' + p.r.n + ': a magia preparada se foi.');
      return null;
    }
  }
  return p;
}
function prepOps(t) {
  const i = mpInfo(t),
    f = i.f,
    o = [];
  if (f) {
    (f.armas || []).forEach((w, k) => {
      if (w.ativa !== false) o.push(['Ataque', { t: 'arma', k, n: w.nome }]);
    });
    if (t.membro === SBuser.id) {
      const c = calc(f);
      (f.magias || []).forEach((sp, k) => {
        const d = spDef(f, sp.nome);
        if (!d || sp.prep === false || ecoMagTp(d) !== 'ac') return;
        const M = magPronta(f, c, k);
        if (M) o.push(['Magia', { t: 'mag', i: k, modo: M.modo, lv: M.lv, n: sp.nome }, M.tx]);
      });
    }
  } else if (i.mon)
    (i.mon.ac || []).forEach((x, k) => {
      if (x.n && x.atk !== '' && x.atk != null) o.push(['Ataque', { t: 'arma', k, n: x.n }]);
    });
  return o;
}
function prepHTML(t) {
  const O = prepOps(t),
    g = n => O.map((x, k) => (x[0] === n ? `<option value="${k}">${esc(x[1].n)}${x[2] ? ' · ' + esc(x[2]) : ''}</option>` : '')).join(''),
    A_ = g('Ataque'),
    M_ = g('Magia'),
    L = [...MP.toks.values()].filter(x => opostos(x, t) && !x.oculto && tokVisto(x) && planoVis(x) && !condDe(x).includes('morto'));
  CB.prep = { t: t.id, O };
  return (
    `<h3>⏳ Preparar uma ação</h3><p class="mute" style="font-size:14px;margin:0 0 12px">Gasta a ação agora e a reação na hora. Vale até o` +
    ` começo do próximo turno de ${esc(mpInfo(t).nome)}.</p>
 <div class="prepf">` +
    `<div><label for="pp-g">Quando</label><select id="pp-g">${PREP_G.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>` +
    `</div><div id="pp-mb"><label for="pp-m">Distância</label><select id="pp-m">${[1.5, 3, 6, 9, 18, 36].map(x => `<option value="${x}">a até ${String(x).replace('.', ',')} m</option>`).join('')}</select>` +
    `</div><div id="pp-ab"><label for="pp-a">Quem</label><select id="pp-a"><option value="">Qualquer inimigo</option>${L.map(x => `<option value="${esc(x.id)}">${esc(nomeVisto(x))}</option>`).join('')}</select>` +
    `</div><div id="pp-tb" hidden><label for="pp-t">Qual é o gatilho</label><input id="pp-t" maxlength="80" placeholder="Ex.: alguém abrir a porta">` +
    (`</div>
 <div><label for="pp-r">O que fazer</label><select id="pp-r">${A_ ? `<optgroup label="Um ataque">${A_}</optgroup>` : ''}${M_ ? `<optgroup label="Uma magia">${M_}</optgroup>` : ''}<option` +
      ` value="x">Outra coisa</option>`) +
    (`</select></div><div id="pp-xb"${O.length ? ' hidden' : ''}><label for="pp-x">Descreva</label><input id="pp-x" maxlength="80" placeholder="Ex.:` +
      ` puxar a alavanca, correr para a porta">`) +
    (`</div></div>
 <p class="mute" id="pp-av" style="font-size:13px;margin:10px 0 0" hidden>A magia gasta o espaço e a sua concentração agora.` +
      ` Se a concentração cair ou o gatilho não vier, ela se perde.</p>`) +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px"><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="prepok">Preparar</button></div>`
  );
}
document.addEventListener('change', e => {
  if (!/^pp-[gr]$/.test(e.target.id || '')) return;
  const g = $('#pp-g').value,
    r = $('#pp-r').value,
    o = ((CB.prep || {}).O || [])[+r];
  $('#pp-mb').hidden = g !== 'perto';
  $('#pp-ab').hidden = g === 'mao';
  $('#pp-tb').hidden = g !== 'mao';
  $('#pp-xb').hidden = r !== 'x';
  $('#pp-av').hidden = !(r !== 'x' && o && o[1].t === 'mag');
});
function prepFaz(t, p) {
  const nm = mpInfo(t).nome,
    ok = () => {
      ecoSet(t, { prep: p });
      iniRender();
      show({ label: nm + ' · Preparar', total: '⏳', det: esc(prepTx(p)) });
      sesPublica({ label: nm + ' · Preparar', total: '⏳', det: 'Preparou uma ação.' });
    };
  ecoPede(
    'ac',
    g => {
      if (p.r.t !== 'mag') {
        ecoGasta(g, t);
        ok();
        return;
      }
      const f = minhaFicha();
      if (!f) return;
      const M = { i: p.r.i, modo: p.r.modo, lv: p.r.lv },
        paga = () => {
          ecoGasta(g, t);
          if (M.modo === 'slot' || M.modo === 'pact') ecoSet(t, { mgs: 1 });
          if (M.modo !== 'free') magGasta(f, M);
        };
      cmGate(
        t,
        p.r.n,
        +p.r.lv || 0,
        () => {
          conjReage(t);
          paga();
          f.conc = p.r.n + PREP_TAG;
          save(f);
          if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
          ok();
        },
        dev => {
          if (dev) ecoGasta(g, t);
          else paga();
          save(f);
          iniRender();
        }
      );
    },
    { src: t }
  );
}
function prepCard(o, E, A_, so) {
  const p = prepDe(E);
  if (!p) return '';
  const h =
    `<p style="margin:0 0 10px"><b>${esc(nomeVisto(A_))}</b> ${esc(o.mot.tx || '')} <b>${esc(mpInfo(E).nome)}</b>.</p>` +
    `<div class="reaos"><div class="reao"><button class="btn pri" data-a="oaatk" data-v="${esc(o.id)}" data-k="0">` +
    `<span>⚡ ${esc(p.r.n)}</span><small>Solta a ação preparada e gasta a reação</small></button></div></div>` +
    `<button class="btn ghost reanao" data-a="oanao" data-v="${esc(o.id)}">Esperar outro gatilho</button>`;
  return so ? h : `<div class="card" style="margin:0 0 8px"><b>⏳ Ação preparada</b>${h}</div>`;
}
/* solta magia ou outra coisa; ataque com arma segue pelo caminho da oportunidade */
function prepSolta(E, a) {
  const p = prepVale(E);
  if (!p) return;
  ecoSet(E, { re: 1, prep: undefined });
  if (E.membro === SBuser.id) CB.reac = true;
  iniRender();
  const nm = mpInfo(E).nome;
  if (p.r.t === 'mag') {
    const f = minhaFicha();
    if (!f) return;
    f.conc = '';
    save(f);
    CB.semConj = 1;
    try {
      magSolta(f, p.r.i, 'free', p.r.lv, a);
    } finally {
      CB.semConj = 0;
    }
    return;
  }
  show({ label: nm + ' · ação preparada', total: '⚡', det: esc(p.r.n) });
  sesPublica({ label: nm + ' · ⚡ ação preparada', total: '⚡', det: esc(p.r.n) });
}
/* o turno voltou sem gatilho: a energia da magia se dissipa */
function prepLimpa() {
  try {
    const f = SES && minhaFicha(),
      t = SES && aoeMeuTok();
    if (!f || !t || !String(f.conc || '').endsWith(PREP_TAG) || (iniLigada() && prepDe(t))) return;
    const n = f.conc.slice(0, -PREP_TAG.length);
    f.conc = '';
    save(f);
    if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
    sesAvisoTxt('✦ ' + n + ' não foi solta a tempo: a magia preparada se dissipou.');
  } catch (e) {}
}

/* avisa quem controla cada inimigo */
function oaAvisa(t, L, mot) {
  L.forEach(E => {
    const o = { id: 'cn' + uid(), e: E.id, a: t.id, ts: Date.now(), ...(mot ? { mot } : {}) };
    if (E.membro ? E.membro === SBuser.id : mpPode(E)) oaRecebe(o);
    else {
      moSalva({
        id: o.id,
        tipo: 'cnd',
        dados: { tok: E.id, mb: E.membro || null, add: [], oa: { a: t.id, ...(mot ? { mot } : {}) }, de: sesNick(), ts: o.ts }
      });
      if (SES.souMestre) oaRecebe(o);
    }
  });
}
const oaMot = o => (o.mot && o.mot.n) || '';
/* mostra a próxima que for minha, se não houver outra caixa aberta */
function oaProx() {
  if (!SES || reaAberta()) return;
  const o = oaVivas().find(x => {
    const E = MP.toks.get(x.e);
    return E && E.membro === SBuser.id && !x.vi;
  });
  if (o) oaCaixa(o);
}
function oaCaixa(o) {
  o.vi = 1;
  reaCx(`<div id="oam"><h3>${o.mot && o.mot.prep ? '⏳ O gatilho aconteceu' : '⚡ ' + esc(oaMot(o) || 'Ataque de oportunidade')}</h3>${oaCard(o, true)}</div>`);
  svRender();
}
function oaRecebe(o) {
  if (MP.oa.some(x => x.id === o.id)) return;
  {
    const E = MP.toks.get(o.e);
    if (E && E.membro === SBuser.id && o.mot && reaModo(minhaFicha(), o.mot.n) === 'n') return;
    if (E && o.mot && o.mot.prep && !prepVale(E)) return;
  }
  MP.oa = [...oaVivas().filter(x => !(x.e === o.e && x.a === o.a && oaMot(x) === oaMot(o))), o];
  svRender();
  const E = MP.toks.get(o.e),
    A_ = MP.toks.get(o.a);
  if (!E || !A_) return;
  if (navigator.vibrate)
    try {
      navigator.vibrate(60);
    } catch (e) {}
  if (E.membro === SBuser.id && !reaAberta()) oaCaixa(o);
  else sesAvisoTxt('⚡ ' + nomeVisto(A_) + (o.mot ? ' ' + o.mot.tx + ' ' : ' saiu do alcance de ') + mpInfo(E).nome + '.');
}
function oaCard(o, so) {
  const E = MP.toks.get(o.e),
    A_ = MP.toks.get(o.a),
    i = mpInfo(E),
    L = i.f
      ? (i.f.armas || []).map((w, k) => [k, w.nome, w.flag === 'r'])
      : ((i.mon && i.mon.ac) || []).map((x, k) => [k, x.n, x.atk === '' || x.atk == null || !/alcance/i.test(x.al || '')]);
  if (o.mot && o.mot.prep) return prepCard(o, E, A_, so);
  const b =
    L.filter(x => !x[2] && !(o.mot && o.mot.haste && i.f && !armaHaste(i.f.armas[x[0]], i.f)))
      .slice(0, 6)
      .map(([k, n]) => `<button class="btn sm pri" data-a="oaatk" data-v="${esc(o.id)}" data-k="${k}">⚔ ${esc(n)}</button>`)
      .join('') +
    (E.membro === SBuser.id && (!o.mot || o.mot.mag)
      ? guerraMags(i.f)
          .map(
            x =>
              `<button class="btn sm" data-a="oaatk" data-v="${esc(o.id)}" data-k="m${x.i}" title="Conjurador de Guerra: ${esc(x.tx)}">✦ ${esc(x.n)}</button>`
          )
          .join('')
      : '');
  const h =
    `<p style="margin:0 0 8px;font-size:14px"><b>${esc(nomeVisto(A_))}</b> ${o.mot ? esc(o.mot.tx) : 'saiu do alcance de'} <b>${esc(i.nome)}</b>.` +
    ` ${o.mot ? esc(o.mot.d) : 'Gasta a reação.'}${E.membro && E.membro !== SBuser.id ? ' <span class="mute">O jogador também recebeu o aviso; use aqui se ele não puder.</span>' : ''}</p>` +
    (`<div class="row" style="gap:6px;flex-wrap:wrap">${b || `<button class="btn sm pri" data-a="oaatk" data-v="${esc(o.id)}" data-k="-1">⚡ Marcar reação</button>`}<button` +
      ` class="btn sm ghost" data-a="oanao" data-v="${esc(o.id)}">Deixar passar</button>`) +
    `</div>`;
  return so ? h : `<div class="card" style="margin:0 0 8px"><b>⚡ ${o.mot ? esc(o.mot.n) : 'Ataque de oportunidade'}</b>${h}</div>`;
}

/* ---- recarga, usos por dia e ações lendárias dos monstros ---- */
/* dados.mu = {rec:{'ac.2':1}, dia:{'ac.3':1}, le:usadas, leu:[índices sem repetir], rl:usadas} */
const muDe = t => ((t && t.dados) || {}).mu || {};
const tokDeMon = id => (SES && MP.toks && String(id || '').startsWith('tk_') ? MP.toks.get(String(id).slice(3)) || null : null);
function monUso(x) {
  const n = String((x && x.n) || ''),
    r = n.match(/recarga (\d)/i),
    d = n.match(/(\d+)\s*\/\s*dia/i);
  return { rec: r ? +r[1] : 0, dia: d ? +d[1] : /recarrega após/i.test(n) ? 1 : 0 };
}
function monLivre(t, g, i) {
  const m = mpInfo(t).mon,
    x = m && (m[g] || [])[i],
    u = monUso(x),
    k = g + '.' + i,
    M = muDe(t);
  if (!x) return { ok: true };
  if (g === 'le' && iniLigada() && iniEntDe(t)) {
    const n = (+m.leN || 3) - (+M.le || 0);
    if (n < 1) return { ok: false, txt: 'As ações lendárias desta rodada acabaram. Elas voltam no começo do turno de ' + mpInfo(t).nome + '.' };
    if ((M.leu || []).includes(i)) return { ok: false, txt: 'Esta ação lendária só pode ser usada de novo depois do próximo turno da criatura.' };
  }
  if (u.rec && (M.rec || {})[k])
    return {
      ok: false,
      txt: 'Ainda não recarregou. No começo de cada turno da criatura o app rola 1d6 e ela volta com ' + (u.rec < 6 ? u.rec + ' ou mais' : '6') + '.'
    };
  if (u.dia && (+(M.dia || {})[k] || 0) >= u.dia) return { ok: false, txt: 'Os usos do dia acabaram (' + u.dia + '/' + u.dia + ').' };
  return { ok: true };
}
function monMarca(t, g, i) {
  const m = mpInfo(t).mon,
    x = m && (m[g] || [])[i];
  if (!x || !mpPode(t)) return;
  const u = monUso(x),
    k = g + '.' + i,
    M = { ...muDe(t) };
  let mud = false;
  if (u.rec) {
    M.rec = { ...(M.rec || {}), [k]: 1 };
    mud = true;
  }
  if (u.dia) {
    M.dia = { ...(M.dia || {}), [k]: (+(M.dia || {})[k] || 0) + 1 };
    mud = true;
  }
  if (g === 'le' && iniLigada() && iniEntDe(t)) {
    M.le = (+M.le || 0) + 1;
    if (/não pode usar esta ação de novo/i.test(x.t || '')) M.leu = [...(M.leu || []), i];
    MP.leX = MP.leX || {};
    MP.leX[t.id] = leVez();
    mud = true;
  }
  if (mud) mpDadosSalva(t, { mu: M });
}
/* antes de usar uma habilidade de monstro do mapa: confere usos e ação, marca e segue */
function monAntes(b, atk, go) {
  const t = tokDeMon(b.dataset.id),
    g = b.dataset.g,
    i = +b.dataset.i;
  if (!t || !mpPode(t)) {
    go();
    return;
  }
  if (!cbPode(() => monAntes(b, atk, go))) return;
  if (atk) {
    const q = (MONX[b.dataset.id] || {})[g],
      z = q && q[i];
    if (z && !atkConf(alcMon(z), t, () => monAntes(b, atk, go))) return;
  }
  const pas = !SES.souMestre;
  const vai = () => {
    const tp = { ac: atk ? 'atk' : 'ac', bo: 'bo', re: 're' }[g] || null;
    ecoPede(
      tp,
      G => {
        CB.volta = { t: t.id, eco: ecoK(t) ? ecoDe(t) : undefined, mu: muDe(t) };
        ecoGasta(G, t);
        monMarca(t, g, i);
        if (pas) CB.passe = true;
        try {
          go();
        } finally {
          CB.passe = false;
        }
      },
      { src: t }
    );
  };
  const L = monLivre(t, g, i);
  if (L.ok) {
    vai();
    return;
  }
  CB.mon = vai;
  modal(
    `<h3>⏳ Indisponível</h3><p>${esc(L.txt)}</p><div class="row" style="justify-content:flex-end;gap:8px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>${SES.souMestre ? '<button class="btn pri" data-a="monlib">🔓 Usar mesmo assim</button>' : ''}</div>`
  );
}
function monVolta(v) {
  const t = v && MP.toks.get(v.t);
  if (t) mpDadosSalva(t, { mu: Object.keys(v.mu || {}).length ? v.mu : undefined, ...(v.eco ? { eco: v.eco } : {}) });
}
/* selo de uso ao lado do nome, na ficha do monstro aberta pelo mapa */
function monSelo(h, g, i) {
  const t = tokDeMon(h.id);
  if (!t || !mpPode(t)) return '';
  const x = (h[g] || [])[i],
    u = monUso(x),
    k = g + '.' + i,
    M = muDe(t),
    b = (tx, on) => `<button class="chip${on ? ' on' : ''}" data-a="monrec" data-id="${esc(t.id)}" data-v="${k}" title="Toque para mudar">${tx}</button> `;
  if (u.rec) return (M.rec || {})[k] ? b('⏳ recarrega com ' + u.rec + (u.rec < 6 ? '+' : '')) : b('✓ pronta', 1);
  if (u.dia && !(g === 'tr' && !/lend[áa]ria/i.test(x.n))) {
    const us = /resist[êe]ncia lend/i.test(x.n) ? +M.rl || 0 : +(M.dia || {})[k] || 0;
    return b(u.dia - us + '/' + u.dia + ' restantes', us < u.dia);
  }
  return '';
}
/* começo do turno da criatura: recarrega e devolve as ações lendárias */
function monInicio(ent) {
  if (!SES || !SES.souMestre || MP.v2 === false) return;
  const out = [];
  entToks(ent).forEach(t => {
    const m = mpInfo(t).mon,
      M = muDe(t);
    if (!m) return;
    const N = { ...M };
    let mud = false;
    if (N.le || N.leu) {
      delete N.le;
      delete N.leu;
      mud = true;
    }
    const P = Object.keys(N.rec || {});
    if (P.length) {
      N.rec = { ...N.rec };
      P.forEach(k => {
        const [g, i] = k.split('.'),
          x = (m[g] || [])[+i],
          u = monUso(x),
          d = rnd(6);
        if (!x || d >= u.rec) {
          delete N.rec[k];
          out.push('✅ ' + (x ? x.n.replace(/\s*\(.*/, '') : '') + ' recarregou (' + d + ')');
        } else out.push('⏳ ' + x.n.replace(/\s*\(.*/, '') + ' não recarregou (' + d + ')');
      });
      if (!Object.keys(N.rec).length) delete N.rec;
      mud = true;
    }
    if (mud) mpDadosSalva(t, { mu: Object.keys(N).length ? N : undefined });
  });
  MP.recMsg = out.length ? { e: ent.id, txt: out.join(' · ') } : null;
  if (out.length) setTimeout(() => sesAvisoTxt('🎲 ' + ent.dados.n + ': ' + out.join(' · ')), 1300);
  iniRender();
}
/* especiais do monstro da vez, no painel do mestre */
function monEspHTML(t) {
  const m = mpInfo(t).mon;
  if (!m) return '';
  const L = ['ac', 'bo', 're'].flatMap(g => (m[g] || []).map((x, i) => [g, i, x, monUso(x)])).filter(z => z[3].rec || z[3].dia);
  const msg = MP.recMsg && iniObj() && MP.recMsg.e === iniObj().dados.vez ? `<div style="font-size:12.5px;margin-top:5px">🎲 ${esc(MP.recMsg.txt)}</div>` : '';
  if (!L.length) return msg;
  return (
    msg +
    `<div class="chips" style="margin-top:6px">${L.map(([g, i, x, u]) => {
      const ok = monLivre(t, g, i).ok;
      return `<button class="chip${ok ? ' on' : ''}" data-a="monrec" data-id="${esc(t.id)}" data-v="${g}.${i}" title="Toque para mudar" style="font-size:12px">${ok ? '✓' : '⏳'} ${esc(x.n.replace(/\s*\(.*/, ''))}</button>`;
    }).join('')}</div>`
  );
}
const leVez = () => {
  const I = iniObj();
  return I ? I.dados.vez + '|' + I.dados.r : '';
};
const leAtq = (m, x) => {
  const k = String(x.t || '').match(/faz (?:um|dois|três) ataques? de ([^.,;]+)/i);
  if (!k) return -1;
  const n = semAc(k[1].trim());
  return (m.ac || []).findIndex(a => a.atk !== '' && a.atk != null && semAc(a.n.replace(/\s*\(.*/, '')) === n);
};
/* depois do turno de outra criatura, oferece as ações lendárias */
function leHTML() {
  if (!SES || !SES.souMestre || !iniLigada() || !cbOn('len')) return '';
  const I = iniObj();
  if (!Object.keys(I.dados.tf || {}).length) return '';
  const vz = leVez();
  return [...MP.toks.values()]
    .filter(t => {
      const m = mpInfo(t).mon;
      return (
        m &&
        (m.le || []).some(x => x.n) &&
        iniEntDe(t) &&
        !iniVezTok(t) &&
        !incapDe(t) &&
        !(+(t.dados || {}).max > 0 && +(t.dados || {}).hp === 0) &&
        (MP.leX || {})[t.id] !== vz &&
        (+m.leN || 3) - (+muDe(t).le || 0) > 0
      );
    })
    .map(t => {
      const m = mpInfo(t).mon,
        n = (+m.leN || 3) - (+muDe(t).le || 0);
      return (
        `<div class="card" style="margin:0 0 8px"><div class="row" style="gap:8px"><b style="flex:1">👑 ${esc(mpInfo(t).nome)}: ação lendária</b>` +
        (`<span class="mute" style="font-size:13px">${n} de ${+m.leN || 3}</span></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${m.le.map((x, i) => (x.n ? `<button class="btn sm" data-a="leusa" data-id="${esc(t.id)}" data-i="${i}" title="${esc(x.t || '')}"${monLivre(t, 'le', i).ok ? '' : ' disabled'}>${esc(x.n)}</button>` : '')).join('')}<button` +
          ` class="btn sm ghost" data-a="lepassa" data-id="${esc(t.id)}">Agora não</button>`) +
        `</div></div>`
      );
    })
    .join('');
}
const rlResta = t => {
  const m = mpInfo(t).mon,
    x = m && (m.tr || []).find(z => /resist[êe]ncia lend[áa]ria/i.test(z.n || ''));
  return x ? Math.max(0, monUso(x).dia - (+muDe(t).rl || 0)) : 0;
};
const cbExtraHTML = () =>
  SES && iniLigada()
    ? oaVivas()
        .filter(o => !$(`#oam [data-v="${CSS.escape(o.id)}"]`))
        .map(o => oaCard(o))
        .join('') + leHTML()
    : '';
