/* Espécies criadas na Oficina: tamanhos, deslocamentos e como viram traços da ficha */
const TAMS = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Pequeno ou Médio'],
  TAMTOK = { Miúdo: 0.5, Grande: 2, Enorme: 3 };
const TIPOS_DE_DESLOCAMENTO = [
  ['voo', 'Voo'],
  ['nado', 'Natação'],
  ['escal', 'Escalada'],
  ['cav', 'Escavação']
];
function registraEspecies(criacao, chave) {
  const nome = (criacao.nome || 'Espécie').trim(),
    mov = {};
  TIPOS_DE_DESLOCAMENTO.forEach(([q]) => {
    if (+criacao[q] > 0) mov[q] = +criacao[q];
  });
  if (criacao.paira && mov.voo) mov.paira = true;
  const idi = String(criacao.idi || '')
      .split(/[,;\n]/)
      .map(x => x.trim())
      .filter(Boolean),
    sk = (criacao.sk || []).filter(x => NOME_DA_PERICIA[x]),
    nota = [
      criacao.tam && criacao.tam !== 'Médio' ? 'Tamanho ' + criacao.tam : '',
      ...TIPOS_DE_DESLOCAMENTO.filter(([q]) => mov[q]).map(
        ([q, n]) => n + ' ' + String(mov[q]).replace('.', ',') + ' m' + (q === 'voo' && mov.paira ? ' (paira)' : '')
      ),
      +criacao.pv ? '+' + criacao.pv + ' PV por nível' : '',
      sk.length ? 'Perícias: ' + sk.map(x => NOME_DA_PERICIA[x]).join(', ') : ''
    ]
      .filter(Boolean)
      .join(' · ');
  const base = {
    n: nome,
    m: Math.max(0, +criacao.m || 9),
    pk: pacoteDaCriacao(criacao),
    pv: +criacao.pv || 0,
    tam: criacao.tam || 'Médio',
    mov,
    idi,
    idiX: Math.max(0, +criacao.idiX || 0),
    skHB: sk,
    nota
  };
  if (criacao.sis !== '2014') ESPECIES[chave] = { ...base };
  if (criacao.sis !== '2024') {
    const a = {};
    ATRIBUTOS.forEach(x => {
      if (+(criacao.asi || {})[x]) a[x] = +(criacao.asi || {})[x];
    });
    PHB_2014.RACAS[chave] = { ...base, a, sk };
  }
  const maximo = v => {
    v = String(v || '1').trim();
    return v === 'pb' || /^mod:(for|des|con|int|sab|car)$/.test(v) ? v : Math.max(1, +v || 1);
  };
  (window.TRACOS = window.TRACOS || {})[chave] = {
    hb: criacao.id,
    dv: Math.max(0, +criacao.dv || 0),
    vcega: Math.max(0, +criacao.vcega || 0),
    res: (criacao.res || []).slice(),
    imu: (criacao.imu || []).slice(),
    van: String(criacao.van || '')
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean),
    tr: (criacao.etr || []).filter(x => x.n).map(x => (+x.nv > 1 ? [x.n, x.t || '', +x.nv] : [x.n, x.t || ''])),
    rs: (criacao.rs || [])
      .filter(r => r.n)
      .map(r => ({ n: r.n, max: maximo(r.max), rest: r.rest || 'longo', roll: r.roll || '', nv: +r.nv > 1 ? +r.nv : undefined })),
    caBase: Math.max(0, +criacao.caBase || 0),
    mag: (criacao.emag || []).filter(x => x.n).map(x => ({ n: x.n.trim(), nv: Math.max(1, +x.nv || 1), u: x.u || 'longo', ab: x.ab || '' })),
    nat: (criacao.nat || []).filter(x => x.n && x.dado).map(x => ({ n: x.n, dado: x.dado, tipo: x.tipo || 'concussão', attr: x.attr || 'auto' }))
  };
}
