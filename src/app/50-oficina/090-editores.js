/* Editores das criações: modelo de cada tipo, espécie e o editor geral (desenhaEditorDeCriacao) */
function criacaoNova(t) {
  const sw = modoDoSite() === 'sw5e';
  const b = { id: uid(), tipo: t, nome: '', ...(sw && !TIPOS_DE_TODOS_OS_MUNDOS.includes(t) ? { mundo: 'sw5e' } : {}) };
  if (t === 'sub') Object.assign(b, { classe: 'guerreiro', feats: [{ nv: 3, n: '', t: '' }], rs: [] });
  if (t === 'tal') Object.assign(b, { cat: 'geral', a: [], ini: false, pvn: 0, desl: 0, ca: 0, r: '' });
  if (t === 'mag')
    Object.assign(b, { nv: 1, esc: '', cl: [], t: 'Ação', al: '', dur: 'Instantânea', conc: false, rit: false, kind: '', dado: '', tipo2: '', up: '', r: '' });
  if (t === 'bg') Object.assign(b, { sis: 'ambos', a: [], sk: [], tal: '', fer: '', idi: 0, it: '', po: 15, r: '' });
  if (t === 'esp')
    Object.assign(b, {
      sis: 'ambos',
      tam: 'Médio',
      m: 9,
      voo: 0,
      paira: false,
      nado: 0,
      escal: 0,
      cav: 0,
      dv: 0,
      vcega: 0,
      idi: 'Comum',
      idiX: 0,
      res: [],
      imu: [],
      van: '',
      sk: [],
      asi: {},
      pv: 0,
      caBase: 0,
      etr: [],
      emag: [],
      rs: [],
      nat: [],
      r: ''
    });
  if (t === 'mon') Object.assign(b, monstroVazio());
  if (t === 'tab') Object.assign(b, { linhas: '' });
  if (t === 'tok') Object.assign(b, { img: '', img2: '', cor: '', tam: 1, pv: '', ca: '', dados: {} });
  if (t === 'arma') Object.assign(b, { dado: '1d8', tipo2: 'cortante', flag: '', props: [], bonus: 0, bdano: 0, kg: 1, sintReq: false, r: '' });
  if (t === 'armd') Object.assign(b, { cat: 'm', ca: 14, kg: 10, r: '' });
  if (t === 'item') Object.assign(b, { kg: 0, sint: false, ca: 0, sv: 0, setA: '', setV: 0, uso: '', cargas: 0, r: '' });
  if (sw) swNovoCriacao(b); // SW5e: regras de 2014, classe e escola do SW5e, Básico Galáctico, dano de energia
  return b;
}
