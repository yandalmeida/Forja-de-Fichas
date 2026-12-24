function lePoderes() {
  for (let i = 0; i < poderesEditados.length; i++) {
    const p = poderesEditados[i];
    if (['cura', 'temp', 'rola'].includes(p.ef) && !(p.v && usoOk(p.v))) {
      const elemento = document.querySelector(`[data-pw="${i}.v"]`);
      if (elemento) {
        elemento.style.borderColor = 'var(--acc)';
        elemento.focus();
        elemento.scrollIntoView({ block: 'center' });
      }
      return null;
    }
  }
  return poderesEditados.map(p => ({ ...p, id: p.id || uid(), max: Math.max(0, +p.max || 0), nv: +p.nv || 0 }));
}
function lePreferenciaDeEfeitos(p, old) {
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
function erroNoEditor(sel, tx) {
  $('#hberr').textContent = tx;
  const elemento = sel && $(sel);
  if (elemento) {
    elemento.classList.add('ieer');
    elemento.focus();
    elemento.scrollIntoView({ block: 'center' });
  }
}
/* confere e devolve o registro pronto para salvar; null = problema já apontado na tela */
function efeitoDeItemFecha() {
  const h = criacaoAberta,
    bom = x => {
      try {
        leExpressao(String(x));
        return true;
      } catch (e) {
        return false;
      }
    };
  $('#hberr').textContent = '';
  document.querySelectorAll('.ieer').forEach(e => e.classList.remove('ieer'));
  if (!String(h.nome || '').trim()) return (erroNoEditor('#ie-nome', 'Dê um nome ao item.'), null);
  const xd = String(h._xd || '')
    .trim()
    .toLowerCase();
  if (h.tp === 'arma' && xd && !/^\d*d\d+$/.test(xd)) return (erroNoEditor('#ie-xd', 'Escreva o dano extra como 1d6 ou 2d8.'), null);
  if (h.tp === 'pocao' && h.uso && !bom(h.uso)) return (erroNoEditor('#ie-uso', 'Escreva a cura como 4d4+4.'), null);
  for (const k of ['dres', 'dimu']) if (bonusAbertos.has(k) && !h[k]) return (erroNoEditor('#ie-' + k, 'Escolha o tipo de dano, ou remova esse bônus.'), null);
  poderesEditados = h.pw;
  const pw = lePoderes();
  if (!pw) return (($('#hberr').textContent = 'Falta um dado válido em uma habilidade, como 2d4+2.'), null);
  const o = clone(h),
    eq = efeitoDeItemEquipamento(h),
    vis = new Set(bonusDoTipo(h).map(x => x[0]));
  delete o._f;
  delete o._xd;
  delete o._xt;
  delete o._sep;
  o.pw = pw;
  o.nome = h.nome.trim();
  o.r = String(h.r || '').trim();
  o.sub = eq ? h.tp : '';
  EFEITO_DE_ITEM_BONUS.forEach(([k]) => {
    if (!vis.has(k)) return;
    const tx = ['dres', 'dimu', 'setA'].includes(k);
    o[k] = bonusAbertos.has(k) ? (tx ? h[k] || '' : +h[k] || 0) : tx ? '' : 0;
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
const equipamentoIdx = f => (criacaoAberta.tp === 'arma' ? f.armas[criacaoAberta.i] : f.defesa[criacaoAberta.i]);
const equipamentoDefesa = (defesa, i) => ({
  tipo: 'eq',
  tp: defesa.t === 'armadura' ? 'armadura' : 'escudo',
  modo: 'edit',
  i,
  id: '',
  nome: defesa.n || '',
  ab: defesa.k || 'couro',
  eb: defesa.t === 'armadura' ? 0 : bonusDoEscudo(defesa),
  sint: !!defesa.sintReq,
  kg: +defesa.kg || 0,
  r: defesa.obs || '',
  pw: clone(defesa.pw || []),
  ...equipamentoDeEfeitoVisual(defesa.fx),
  ca: +defesa.bonus || 0
});
function equipamentoVale() {
  const h = criacaoAberta;
  $('#hberr').textContent = '';
  document.querySelectorAll('.ieer').forEach(e => e.classList.remove('ieer'));
  if (h.modo === 'hb' && !String(h.nome || '').trim()) return (erroNoEditor('#ie-nome', 'Dê um nome.'), false);
  if (h.tp === 'arma') {
    const d = String(h.dado || '').trim();
    let ok = !!d;
    try {
      leExpressao(d);
    } catch (e) {
      ok = false;
    }
    if (!ok) return (erroNoEditor('#ie-dado', 'Escreva o dano como 1d8 ou 2d6+1.'), false);
    if (h.td === 'outro' && !String(h.tdo || '').trim()) return (erroNoEditor('#ie-tdo', 'Escreva o tipo de dano.'), false);
  }
  if (h.modo !== 'hb')
    for (const k of ['dres', 'dimu'])
      if (bonusAbertos.has(k) && !h[k]) return (erroNoEditor('#ie-' + k, 'Escolha o tipo de dano, ou remova esse bônus.'), false);
  poderesEditados = h.pw;
  const pw = lePoderes();
  if (!pw) return (($('#hberr').textContent = 'Falta um dado válido em uma habilidade, como 2d4+2.'), false);
  h.pw = pw;
  return true;
}
