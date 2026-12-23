/* ================= COMBATE AUTOMÁTICO ================= */
/* Guardado no token (dados.eco e dados.efs). O app do mestre processa a virada dos turnos.
   cfg.eco = economia de ações · cfg.van = vantagem por condição · cfg.efx = efeitos e durações */
const cbOn = k => cbTrava() && cbCfg()[k] !== false;
const iniEntDe = t => (t ? iniEnts().find(e => entTem(e, t)) || null : null);
const condDe = t => (t ? mpInfo(t).cond : []);
const efsDe = t => (t && t.dados && t.dados.efs) || [];
const condNm = k => (MP_COND.find(c => c[0] === k) || [undefined, undefined, k])[2].split(' (')[0];
const SEM_ACAO = ['incapacitado', 'atordoado', 'paralisado', 'petrificado', 'inconsciente', 'morto'];
const incapDe = t => {
  const L = condDe(t);
  return SEM_ACAO.find(k => L.includes(k)) || '';
};
/* surpresa: 2024 rola a iniciativa com desvantagem; 2014 não age, não anda nem reage até o fim do primeiro turno */
const surpDe = t => {
  const I = iniLigada() && iniObj(),
    e = I && iniEntDe(t);
  return !!(e && e.dados.sur && !(+(I.dados.tf || {})[e.id] || 0) && regraDe(t) === '2014');
};
const exaDe = t => (condDe(t).includes('exausto') ? Math.max(1, +(t.dados || {}).exa || 1) : 0);
function regraDe(t) {
  const f = t && mpInfo(t).f;
  if (f) return f.sis === '2014' ? '2014' : '2024';
  const L = sesMembros.map(m => mpFicha(m.user_id).f).filter(Boolean);
  return L.length && L.every(x => x.sis === '2014') ? '2014' : '2024';
}
/* ataques bônus de característica que gastam um uso do recurso (o botão da ação bônus confere e gasta) */
const tokDaFicha = () => {
  if (!SES || !MP.toks) return null;
  const f = F(),
    m = minhaFicha();
  return f && m && f.id === m.id ? aoeMeuTok() : null;
};

/* ---- economia de ações ---- */
/* a chave muda quando começa um turno da criatura: assim tudo volta sozinho, até a reação */
function ecoK(t) {
  const I = iniObj(),
    e = iniEntDe(t);
  if (!I || !I.dados || !I.dados.on || !e || MP.v2 === false) return null;
  return (I.dados.cid || 'x') + '|' + (+(I.dados.tt || {})[e.id] || 0);
}
function ecoDe(t) {
  const k = ecoK(t),
    e = ((t && t.dados) || {}).eco;
  return k && e && e.k === k ? e : { k };
}
const ecoLig = t => !!(t && cbOn('eco') && iniLigada() && ecoK(t));
const limOn = () => cbOn('eco') && cbCfg().lim !== false;
/* lê na ficha quantos ataques a ação Atacar dá e de onde vêm os ataques de ação bônus */
function velDe(t) {
  const i = mpInfo(t),
    c = t.membro ? mpFicha(t.membro).c : null;
  let v = 0;
  if (SES && sesCpr(SES)) {
    const L = i.cond || [];
    if (L.includes('morto')) return { v: 0, mot: 'Morto' };
    if (L.includes('agarrado')) return { v: 0, mot: 'Agarrado' };
    if (L.includes('caido')) return { v: 0, mot: 'Caído: use Levantar' };
    const vc = montDe(t);
    if (vc && vc.dados && vc.dados.veic) return { v: (+vc.dados.mov || 20) * 2, mot: 'Dirigindo ' + mpInfo(vc).nome + ' (MOV do veículo)' };
    const mv = c && c.at ? c.at.mov : +(t.dados || {}).mov || 5;
    return { v: mv * 2, mot: c && c.ferido === 'mortal' ? 'Mortalmente ferido (−6 MOV)' : '' };
  }
  if (c) v = Math.max(+c.desl || 0, +c.voo || 0);
  else if (i.mon) v = Math.max(0, ...(String(i.mon.desl || '').match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.')));
  if (!v && +(t.dados || {}).desl) v = +t.dados.desl;
  if (!v) v = 9;
  efsDe(t).forEach(e => {
    if (+e.vv) v = Math.max(v, +e.vv);
  });
  const L = i.cond,
    r14 = regraDe(t) === '2014',
    z = ['agarrado', 'contido', 'paralisado', 'petrificado', 'inconsciente', 'morto', ...(r14 ? ['atordoado'] : [])].find(k => L.includes(k));
  if (z) return { v: 0, mot: condNm(z) };
  if (surpDe(t)) return { v: 0, mot: 'Surpreso' };
  for (const e of efsDe(t)) {
    if (e.vel0) return { v: 0, mot: e.n };
    if (e.vel) v *= +e.vel;
    if (+e.vp) v += +e.vp;
  }
  const chocado = L.includes('chocado'); // SW5e: metade do deslocamento
  if (chocado) v /= 2;
  const x = exaDe(t);
  if (x) {
    if (r14) {
      if (x >= 5) return { v: 0, mot: 'Exausto ' + x };
      if (x >= 2) return { v: v / 2, mot: 'Exausto ' + x };
    } else return { v: Math.max(0, v - 1.5 * x), mot: 'Exausto ' + x };
  }
  return { v, mot: chocado ? 'Chocado' : '' };
}
