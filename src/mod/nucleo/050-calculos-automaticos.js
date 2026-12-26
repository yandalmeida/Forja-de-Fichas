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
function lePreferenciaDeEfeitos(prefixo, old) {
  const numero = id => {
      const el = $('#' + prefixo + '-' + id);
      return el ? Math.max(0, +el.value || 0) : 0;
    },
    efeito = {};
  for (const k in old || {}) if (!['ca', 'sv', 'chk', 'atkMag', 'cd', 'set', 'mcl', 'res', 'imu'].includes(k)) efeito[k] = old[k];
  if (numero('ca')) efeito.ca = numero('ca');
  if (numero('sv')) efeito.sv = numero('sv');
  if (numero('chk')) efeito.chk = numero('chk');
  if (numero('am')) efeito.atkMag = numero('am');
  if (numero('cd')) efeito.cd = numero('cd');
  {
    const m = ($('#' + prefixo + '-mcl') || {}).value;
    if (m && (efeito.cd || efeito.atkMag)) efeito.mcl = m;
  }
  ['res', 'imu'].forEach(k => {
    const z = ($('#' + prefixo + '-' + k) || {}).value;
    if (z) efeito[k] = z;
  });
  const sa = ($('#' + prefixo + '-sa') || {}).value;
  if (sa && numero('sv2')) efeito.set = { [sa]: numero('sv2') };
  return Object.keys(efeito).length ? efeito : null;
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
  const item = criacaoAberta,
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
  if (!String(item.nome || '').trim()) return (erroNoEditor('#ie-nome', 'Dê um nome ao item.'), null);
  const xd = String(item._xd || '')
    .trim()
    .toLowerCase();
  if (item.tp === 'arma' && xd && !/^\d*d\d+$/.test(xd)) return (erroNoEditor('#ie-xd', 'Escreva o dano extra como 1d6 ou 2d8.'), null);
  const falta = item.tp === 'arma' && faltaNoDanoContra(item); // 40-ficha/226
  if (falta) return (erroNoEditor(...falta), null);
  if (item.tp === 'pocao' && item.uso && !bom(item.uso)) return (erroNoEditor('#ie-uso', 'Escreva a cura como 4d4+4.'), null);
  for (const k of ['dres', 'dimu'])
    if (bonusAbertos.has(k) && !item[k]) return (erroNoEditor('#ie-' + k, 'Escolha o tipo de dano, ou remova esse bônus.'), null);
  poderesEditados = item.pw;
  const pw = lePoderes();
  if (!pw) return (($('#hberr').textContent = 'Falta um dado válido em uma habilidade, como 2d4+2.'), null);
  const limpo = clone(item),
    eq = efeitoDeItemEquipamento(item),
    vis = new Set(bonusDoTipo(item).map(x => x[0]));
  delete limpo._f;
  delete limpo._xd;
  delete limpo._xt;
  delete limpo._sep;
  limpo.pw = pw;
  limpo.nome = item.nome.trim();
  limpo.r = String(item.r || '').trim();
  limpo.sub = eq ? item.tp : '';
  EFEITO_DE_ITEM_BONUS.forEach(([k]) => {
    if (!vis.has(k)) return;
    const tx = ['dres', 'dimu', 'setA'].includes(k);
    limpo[k] = bonusAbertos.has(k) ? (tx ? item[k] || '' : +item[k] || 0) : tx ? '' : 0;
  });
  limpo.setV = limpo.setA ? +item.setV || 0 : 0;
  limpo.ca = +limpo.ca || 0;
  if (!limpo.atkMag && !limpo.cdM) limpo.mcl = '';
  limpo.ex = item.tp === 'arma' && xd ? xd + ' ' + item._xt : '';
  limpo.contra = item.tp === 'arma' ? danosContraProntos(item) : [];
  limpo.uso = item.tp === 'pocao' ? String(item.uso || '').trim() : '';
  ['bt', 'bd', 'eb', 'wb'].forEach(k => (limpo[k] = +item[k] || 0));
  limpo.mc = item.tp === 'arma' ? +item.mc || 0 : 0;
  if (item.tp !== 'arma') limpo.bt = limpo.bd = 0;
  limpo.kg = eq ? 0 : +item.kg || 0;
  limpo.cargas = eq ? 0 : Math.max(0, +item.cargas || 0);
  limpo.updatedAt = Date.now();
  return limpo;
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
  const item = criacaoAberta;
  $('#hberr').textContent = '';
  document.querySelectorAll('.ieer').forEach(e => e.classList.remove('ieer'));
  if (item.modo === 'hb' && !String(item.nome || '').trim()) return (erroNoEditor('#ie-nome', 'Dê um nome.'), false);
  if (item.tp === 'arma') {
    const d = String(item.dado || '').trim();
    let ok = !!d;
    try {
      leExpressao(d);
    } catch (e) {
      ok = false;
    }
    if (!ok) return (erroNoEditor('#ie-dado', 'Escreva o dano como 1d8 ou 2d6+1.'), false);
    if (item.td === 'outro' && !String(item.tdo || '').trim()) return (erroNoEditor('#ie-tdo', 'Escreva o tipo de dano.'), false);
    const falta = faltaNoDanoContra(item);
    if (falta) return (erroNoEditor(...falta), false);
  }
  if (item.modo !== 'hb')
    for (const k of ['dres', 'dimu'])
      if (bonusAbertos.has(k) && !item[k]) return (erroNoEditor('#ie-' + k, 'Escolha o tipo de dano, ou remova esse bônus.'), false);
  poderesEditados = item.pw;
  const pw = lePoderes();
  if (!pw) return (($('#hberr').textContent = 'Falta um dado válido em uma habilidade, como 2d4+2.'), false);
  item.pw = pw;
  return true;
}
