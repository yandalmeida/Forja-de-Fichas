/* Editores das criações: modelo de cada tipo, espécie e o editor geral (desenhaEditorDeCriacao) */
function criacaoNova(tipo) {
  const sw = modoDoSite() === 'sw5e';
  const base = { id: uid(), tipo: tipo, nome: '', ...(sw && !TIPOS_DE_TODOS_OS_MUNDOS.includes(tipo) ? { mundo: 'sw5e' } : {}) };
  if (tipo === 'sub') Object.assign(base, { classe: 'guerreiro', feats: [{ nv: 3, n: '', t: '' }], rs: [] });
  if (tipo === 'tal') Object.assign(base, { cat: 'geral', a: [], ini: false, pvn: 0, desl: 0, ca: 0, r: '' });
  if (tipo === 'mag')
    Object.assign(base, {
      nv: 1,
      esc: '',
      cl: [],
      t: 'Ação',
      al: '',
      dur: 'Instantânea',
      conc: false,
      rit: false,
      kind: '',
      dado: '',
      tipo2: '',
      up: '',
      r: ''
    });
  if (tipo === 'bg') Object.assign(base, { sis: 'ambos', a: [], sk: [], tal: '', fer: '', idi: 0, it: '', po: 15, r: '' });
  if (tipo === 'esp')
    Object.assign(base, {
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
  if (tipo === 'mon') Object.assign(base, monstroVazio());
  if (tipo === 'tab') Object.assign(base, { linhas: '' });
  if (tipo === 'tok') Object.assign(base, { img: '', img2: '', cor: '', tam: 1, pv: '', ca: '', dados: {} });
  if (tipo === 'arma') Object.assign(base, { dado: '1d8', tipo2: 'cortante', flag: '', props: [], bonus: 0, bdano: 0, kg: 1, sintReq: false, r: '' });
  if (tipo === 'armd') Object.assign(base, { cat: 'm', ca: 14, kg: 10, r: '' });
  if (tipo === 'item') Object.assign(base, { kg: 0, sint: false, ca: 0, sv: 0, setA: '', setV: 0, uso: '', cargas: 0, r: '' });
  if (sw) swNovoCriacao(base); // SW5e: regras de 2014, classe e escola do SW5e, Básico Galáctico, dano de energia
  return base;
}
