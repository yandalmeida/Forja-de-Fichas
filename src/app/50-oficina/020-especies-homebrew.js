/* Espécies criadas na Oficina: tamanhos, deslocamentos e como viram traços da ficha */
const TAMS = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Pequeno ou Médio'],
  TAMTOK = { Miúdo: 0.5, Grande: 2, Enorme: 3 };
const TIPOS_DE_DESLOCAMENTO = [
  ['voo', 'Voo'],
  ['nado', 'Natação'],
  ['escal', 'Escalada'],
  ['cav', 'Escavação']
];
function registraEspecies(h, k) {
  const nm = (h.nome || 'Espécie').trim(),
    mov = {};
  TIPOS_DE_DESLOCAMENTO.forEach(([q]) => {
    if (+h[q] > 0) mov[q] = +h[q];
  });
  if (h.paira && mov.voo) mov.paira = true;
  const idi = String(h.idi || '')
      .split(/[,;\n]/)
      .map(x => x.trim())
      .filter(Boolean),
    sk = (h.sk || []).filter(x => NOME_DA_PERICIA[x]),
    nota = [
      h.tam && h.tam !== 'Médio' ? 'Tamanho ' + h.tam : '',
      ...TIPOS_DE_DESLOCAMENTO.filter(([q]) => mov[q]).map(
        ([q, n]) => n + ' ' + String(mov[q]).replace('.', ',') + ' m' + (q === 'voo' && mov.paira ? ' (paira)' : '')
      ),
      +h.pv ? '+' + h.pv + ' PV por nível' : '',
      sk.length ? 'Perícias: ' + sk.map(x => NOME_DA_PERICIA[x]).join(', ') : ''
    ]
      .filter(Boolean)
      .join(' · ');
  const base = {
    n: nm,
    m: Math.max(0, +h.m || 9),
    pk: pacoteDaCriacao(h),
    pv: +h.pv || 0,
    tam: h.tam || 'Médio',
    mov,
    idi,
    idiX: Math.max(0, +h.idiX || 0),
    skHB: sk,
    nota
  };
  if (h.sis !== '2014') ESPECIES[k] = { ...base };
  if (h.sis !== '2024') {
    const a = {};
    ATRIBUTOS.forEach(x => {
      if (+(h.asi || {})[x]) a[x] = +(h.asi || {})[x];
    });
    PHB_2014.RACAS[k] = { ...base, a, sk };
  }
  const mx = v => {
    v = String(v || '1').trim();
    return v === 'pb' || /^mod:(for|des|con|int|sab|car)$/.test(v) ? v : Math.max(1, +v || 1);
  };
  (window.TRACOS = window.TRACOS || {})[k] = {
    hb: h.id,
    dv: Math.max(0, +h.dv || 0),
    vcega: Math.max(0, +h.vcega || 0),
    res: (h.res || []).slice(),
    imu: (h.imu || []).slice(),
    van: String(h.van || '')
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean),
    tr: (h.etr || []).filter(x => x.n).map(x => (+x.nv > 1 ? [x.n, x.t || '', +x.nv] : [x.n, x.t || ''])),
    rs: (h.rs || []).filter(r => r.n).map(r => ({ n: r.n, max: mx(r.max), rest: r.rest || 'longo', roll: r.roll || '', nv: +r.nv > 1 ? +r.nv : undefined })),
    caBase: Math.max(0, +h.caBase || 0),
    mag: (h.emag || []).filter(x => x.n).map(x => ({ n: x.n.trim(), nv: Math.max(1, +x.nv || 1), u: x.u || 'longo', ab: x.ab || '' })),
    nat: (h.nat || []).filter(x => x.n && x.dado).map(x => ({ n: x.n, dado: x.dado, tipo: x.tipo || 'concussão', attr: x.attr || 'auto' }))
  };
}
