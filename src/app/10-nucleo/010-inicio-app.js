const REGRAS_DND = window.REGRAS,
  MAGIAS_DND = window.MAGIAS,
  TALENTOS_E_ITENS = window.TALENTOS;
const ARMAS_DE_DUAS_MAOS = new Set([
  'Alabarda',
  'Espada grande',
  'Glaive',
  'Machado grande',
  'Malho',
  'Arco longo',
  'Arco curto',
  'Besta leve',
  'Besta pesada'
]);
const MAGIAS_PREPARADAS = {
  bardo: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  clerigo: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  druida: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  mago: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
  feiticeiro: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  bruxo: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  paladino: [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15],
  patrulheiro: [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15]
};
const TRUQUES_CONHECIDOS = { bardo: 2, clerigo: 3, druida: 2, feiticeiro: 4, bruxo: 2, mago: 3 };
const ATRIBUTO_DA_SIGLA = { FOR: 'for', DES: 'des', CON: 'con', INT: 'int', SAB: 'sab', CAR: 'car' };
/* ---- pacotes de conteúdo ---- */
const NOME_DOS_PACOTES = {
  phb24: 'Livro do Jogador 2024',
  xge: 'Guia de Xanathar',
  tce: 'Caldeirão de Tasha',
  vgm: 'Guia de Volo',
  mtf: 'Tomo de Mordenkainen',
  ee: 'Elemental Evil',
  scag: 'Costa da Espada',
  vrgr: 'Ravenloft',
  yan: 'Lâmina Wuju (homebrew)',
  hb: 'Homebrew',
  dmg: 'Guia do Mestre',
  bh: 'Caçador de Sangue (homebrew)',
  bh14: 'Caçador de Sangue (homebrew)',
  nj: 'Ninja (homebrew)',
  nj14: 'Ninja (homebrew)',
  xm: 'Xamã (homebrew)',
  mi: 'Místico (UA)',
  pi: 'Pirata (homebrew)',
  pi14: 'Pirata (homebrew)',
  cd: 'Cavaleiro do Dragão (homebrew)',
  cd14: 'Cavaleiro do Dragão (homebrew)',
  ee2: 'Espadachim Espiritual (homebrew)',
  ee214: 'Espadachim Espiritual (homebrew)',
  alq: 'Manual do Alquimista (homebrew)',
  md: 'Meio-Dragão (homebrew)',
  md14: 'Meio-Dragão (homebrew)',
  ar: 'Círculo da Aranha (homebrew)',
  ar14: 'Círculo da Aranha (homebrew)',
  pm: 'Poções Mágicas (homebrew)',
  na: 'Novos Arquétipos (homebrew)',
  na14: 'Novos Arquétipos (homebrew)',
  tb: 'Tomo de Batalha (homebrew)',
  ep: 'Personagens Épicos (níveis 21–30)',
  ep14: 'Personagens Épicos (níveis 21–30)',
  fe: 'Tenha Fé (deuses)',
  cz: 'Cozinheiro (homebrew)',
  sc: 'Acadêmico (homebrew)',
  br: 'A Bruxa-Rainha (homebrew)',
  br14: 'A Bruxa-Rainha (homebrew)',
  cz14: 'Cozinheiro (homebrew)',
  sc14: 'Acadêmico (homebrew)',
  mc: 'Masmorras Cruéis (regras variantes)',
  mc14: 'Masmorras Cruéis (regras variantes)',
  fe14: 'Tenha Fé (deuses)',
  tb14: 'Tomo de Batalha (homebrew)',
  mi14: 'Místico (UA)',
  xm14: 'Xamã (homebrew)',
  vrgr14: 'Ravenloft',
  scag14: 'Costa da Espada',
  phb14: 'Livro do Jogador 2014',
  xge14: 'Guia de Xanathar',
  tce14: 'Caldeirão de Tasha',
  vgm14: 'Guia de Volo',
  mtf14: 'Tomo de Mordenkainen',
  ee14: 'Elemental Evil',
  alq14: 'Manual do Alquimista (homebrew)',
  pm14: 'Poções Mágicas (homebrew)',
  ftd: 'Tesouro dos Dragões de Fizban',
  ftd14: 'Tesouro dos Dragões de Fizban',
  bgg: 'Glória dos Gigantes',
  bgg14: 'Glória dos Gigantes',
  egw: 'Guia de Wildemount',
  egw14: 'Guia de Wildemount',
  ebr: 'Eberron: A Última Guerra',
  ebr14: 'Eberron: A Última Guerra',
  ggr: 'Ravnica',
  ggr14: 'Ravnica',
  mot: 'Theros',
  mot14: 'Theros',
  wbw: 'Além da Luz Feérica',
  wbw14: 'Além da Luz Feérica',
  scc: 'Strixhaven',
  scc14: 'Strixhaven',
  sjr: 'Spelljammer',
  sjr14: 'Spelljammer',
  dlq: 'Dragonlance',
  dlq14: 'Dragonlance',
  psc: 'Planescape',
  psc14: 'Planescape',
  bmt: 'Livro das Muitas Coisas',
  bmt14: 'Livro das Muitas Coisas',
  aci: 'Acquisitions Incorporated',
  aci14: 'Acquisitions Incorporated',
  avu: 'Tortle, Grung e Locathah',
  avu14: 'Tortle, Grung e Locathah',
  avt: 'Antecedentes de aventuras',
  avt14: 'Antecedentes de aventuras',
  dmo: 'Guia do Mestre 2014',
  dmo14: 'Guia do Mestre 2014',
  uat: 'Unearthed Arcana',
  uat14: 'Unearthed Arcana',
  psa: 'Plane Shift: Amonkhet',
  psa14: 'Plane Shift: Amonkhet',
  psx: 'Plane Shift: Ixalan',
  psx14: 'Plane Shift: Ixalan',
  psk: 'Plane Shift: Kaladesh',
  psk14: 'Plane Shift: Kaladesh',
  psz: 'Plane Shift: Zendikar',
  psz14: 'Plane Shift: Zendikar',
  psi: 'Plane Shift: Innistrad',
  psi14: 'Plane Shift: Innistrad',
  psd: 'Plane Shift: Dominaria',
  psd14: 'Plane Shift: Dominaria',
  muk: 'Aventuras com Muk',
  muk14: 'Aventuras com Muk',
  crm: 'Pistoleiro (homebrew)',
  crm14: 'Pistoleiro (homebrew)',
  fr24: 'Heróis de Faerûn',
  ef24: 'Eberron: Forja do Artífice',
  rv24: 'Ravenloft: Os Horrores Interiores',
  au24: 'Arcana Unleashed',
  dd24: 'D&D Beyond Drops',
  ww24: 'World of Warcraft',
  coa: 'Chains of Asmodeus',
  /* aventuras oficiais: só dão nome ao livro de itens e monstros; não viram botão de livro na ficha (ver AVENTURAS_OFICIAIS) */
  pota: 'Princes of the Apocalypse',
  tftyp: 'Tales from the Yawning Portal',
  skt: "Storm King's Thunder",
  wdmm: 'Waterdeep: Dungeon of the Mad Mage',
  cotn: 'Critical Role: Call of the Netherdeep',
  wdh: 'Waterdeep: Dragon Heist',
  bgdia: "Baldur's Gate: Descent into Avernus",
  pabtso: 'Phandelver and Below: The Shattered Obelisk',
  idrotf: 'Icewind Dale: Rime of the Frostmaiden',
  nf: "Netheril's Fall",
  imr: 'Infernal Machine Rebuild',
  toa: 'Tomb of Annihilation',
  mm: 'Livro dos Monstros',
  nrh: 'NERDS Restoring Harmony',
  esk: 'Essentials Kit',
  ditlcot: 'Descent into the Lost Caverns of Tsojcanth',
  mismv2: "Mordenkainen's Monsters of the Multiverse",
  jttrc: 'Journeys through the Radiant Citadel',
  mcv2dc: 'Monstrous Compendium: Dragonlance',
  hftt: 'Hunt for the Thessalhydra',
  hotdq: 'Hoard of the Dragon Queen',
  rotos: 'The Rise of Tiamat: Online Supplement',
  rot: 'The Rise of Tiamat',
  cos: 'Curse of Strahd',
  oota: 'Out of the Abyss',
  cm: 'Candlekeep Mysteries',
  llk: 'Lost Laboratory of Kwalish',
  gos: 'Ghosts of Saltmarsh',
  wtthc: 'Stranger Things: Welcome to the Hellfire Club',
  hat: 'Honor Among Thieves',
  lmop: 'Lost Mine of Phandelver',
  veor: 'Vecna: Eve of Ruin',
  aitfr: 'Adventures in the Forgotten Realms',
  kftgv: 'Keys from the Golden Vault',
  qftis: 'Quests from the Infinite Staircase',
  as24: 'Livro das Fomes de Astarion',
  lw24: 'Lorwyn: Primeira Luz',
  pl24: 'Project Lamordia',
  tdr: "Tal'Dorei Renascida (homebrew)",
  tdr14: "Tal'Dorei Renascida (homebrew)",
  exe: 'Explorando Eberron (homebrew)',
  exe14: 'Explorando Eberron (homebrew)',
  fan: 'Runeterra e DMs Guild (homebrew)',
  fan14: 'Runeterra e DMs Guild (homebrew)'
};
/* oficial, teste (Unearthed Arcana) ou homebrew: tudo que não estiver nas duas primeiras listas é homebrew */
const PACOTES_2024 = ['fr24', 'ef24', 'rv24', 'au24', 'dd24', 'ww24', 'as24', 'lw24', 'pl24'],
  PACOTES_2014 = [
    'xge',
    'tce',
    'vgm',
    'mtf',
    'ee',
    'scag',
    'vrgr',
    'ftd',
    'bgg',
    'egw',
    'ebr',
    'ggr',
    'mot',
    'wbw',
    'scc',
    'sjr',
    'dlq',
    'psc',
    'bmt',
    'aci',
    'avu',
    'avt',
    'dmo',
    'muk'
  ],
  /* aventuras oficiais: selo de oficial, mas sem botão de livro (não estão em NOMES_DE_PACOTES_OPCIONAIS) */
  AVENTURAS_OFICIAIS = [
    'pota',
    'tftyp',
    'skt',
    'wdmm',
    'cotn',
    'wdh',
    'bgdia',
    'pabtso',
    'idrotf',
    'nf',
    'imr',
    'toa',
    'mm',
    'hotdq',
    'rotos',
    'rot',
    'cos',
    'oota',
    'cm',
    'llk',
    'gos',
    'wtthc',
    'hat',
    'lmop',
    'veor',
    'aitfr',
    'kftgv',
    'qftis',
    'nrh',
    'esk',
    'ditlcot',
    'mismv2',
    'jttrc',
    'mcv2dc',
    'hftt'
  ],
  PACOTES_DE_TESTE = ['mi', 'uat', 'psa', 'psx', 'psk', 'psz', 'psi', 'psd'];
const SELO = {
  of: ['Oficial', 'Publicado pela Wizards of the Coast'],
  ua: ['Teste (UA)', 'Material gratuito da Wizards (Unearthed Arcana ou Plane Shift) que não saiu em livro de regras'],
  hb: ['Homebrew', 'Conteúdo de fãs ou de terceiros. Confirme com o mestre']
};
const baseP = p => (NOME_DOS_PACOTES[p] && /14$/.test(p) && p !== 'phb14' ? p.slice(0, -2) : p);
const seloDe = pk => {
  const p = baseP(pk || 'phb24');
  return ['phb24', 'phb14', 'phb', 'dmg'].includes(p) || PACOTES_2024.includes(p) || PACOTES_2014.includes(p) || AVENTURAS_OFICIAIS.includes(p)
    ? 'of'
    : PACOTES_DE_TESTE.includes(p)
      ? 'ua'
      : 'hb';
};
const seloHTML = pk => {
  if (/^sw5e/.test(pk || '')) return ''; /* na ficha de SW5e todo o conteúdo é do SW5e: sem selo de livro */
  const k = seloDe(pk);
  return `<span class="selo s-${k}" title="${SELO[k][1]}">${SELO[k][0]}</span>`;
};
const nomeDoPacote = pk => String(NOME_DOS_PACOTES[pk] || '').replace(/ \((homebrew|UA)\)$/, '');
/* nome do livro para a lista; em ficha que não é de 2014, marca o que veio das regras de 2014 */
const etiquetaDoLivro = (pk, ficha) =>
  !pk || pk === 'phb24' || pk === 'phb14'
    ? ''
    : pk === 'hb'
      ? ''
      : ' · ' + nomeDoPacote(pk) + (PACOTES_2014.includes(pk) && !(ficha && ficha.sis === '2014') && !/2014$/.test(NOME_DOS_PACOTES[pk]) ? ' (2014)' : '');
/* opções de um select separadas em Oficial, Teste e Homebrew. L: [chave, {n,pk}] */
const opcoesComSelo = (L, sel, ficha) => {
  /* ficha de SW5e: só há o conteúdo do SW5e, sem os grupos do D&D; com o conteúdo expandido ligado, cada pacote vira um grupo */
  if (ehSw(ficha)) {
    const opcoes = lista => lista.map(([k, v]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(v.n)}</option>`).join('');
    const extras = Object.entries(SW_PACOTES)
      .map(([pk, nome]) => [nome, L.filter(([, v]) => v.pk === pk).sort((a, b) => a[1].n.localeCompare(b[1].n, 'pt'))])
      .filter(([, lista]) => lista.length);
    if (!extras.length) return opcoes(L);
    return [['Livro básico e suas criações', L.filter(([, v]) => !SW_PACOTES[v.pk])], ...extras]
      .map(([nome, lista]) => `<optgroup label="${nome}">${opcoes(lista)}</optgroup>`)
      .join('');
  }
  const grupos = { of: [], ua: [], hb: [], meu: [] };
  L.forEach(([k, v]) => grupos[v.pk === 'hb' ? 'meu' : seloDe(v.pk)].push([k, v]));
  return [
    ['of', 'Oficial'],
    ['ua', 'Teste (Unearthed Arcana e Plane Shift)'],
    ['hb', 'Homebrew (não oficial)'],
    ['meu', 'Suas criações']
  ]
    .filter(([g]) => grupos[g].length)
    .map(
      ([g, n]) =>
        `<optgroup label="${n}">` +
        grupos[g]
          .map(
            ([k, v]) =>
              `<option value="${k}"${k === sel ? ' selected' : ''}>` +
              esc(v.n + (v.prest ? ' · prestígio' : '') + (nomeDoPacote(v.pk) === v.n ? '' : etiquetaDoLivro(v.pk, ficha))) +
              `</option>`
          )
          .join('') +
        `</optgroup>`
    )
    .join('');
};
const PHB_2014 = window.PHB14;
/* o que muda em 2014 no tempo, alcance, duração, concentração e dados (conferido com o SRD 5.1) */
Object.entries({
  'toque arrepiante': { a: '36 m', dur: '1 rodada' },
  'rajada de veneno': { a: '3 m' },
  'produzir chamas': { t: 'Ação', arremesso: 9 },
  'golpe certeiro': { a: '9 m', dur: '1 rodada', conc: true },
  'poupar os moribundos': { a: 'Toque' },
  'bordão místico': { a: 'Toque' },
  sono: { a: '27 m', conc: false },
  comando: { dur: '1 rodada' },
  'vitalidade falsa': { dur: '1 hora', dado: '1d4+4' },
  'bom fruto': { a: 'Toque', dur: 'Instantânea' },
  'arma espiritual': { conc: false },
  'restauração menor': { t: 'Ação' },
  'arma mágica': { conc: true },
  'cegueira/surdez': { a: '9 m' },
  'conjurar animais': { dur: '1 hora', kind: '', dado: '', up: '' },
  banimento: { a: '18 m' },
  'spray de cores': { dur: '1 rodada' },
  'favor divino': { conc: true },
  salto: { t: 'Ação' },
  'pele de árvore': { t: 'Ação', conc: true },
  'enfeitiçar plateia': { conc: false },
  'encontrar montaria': { t: '10 minutos', kind: '' },
  'enviar mensagem': { dur: '1 rodada' },
  'conjurar elementais menores': { t: '1 minuto', a: '27 m', dur: '1 hora', kind: '', dado: '', up: '' },
  'conjurar seres da floresta': { a: '18 m', dur: '1 hora', kind: '', dado: '', up: '' },
  'inseto gigante': { a: '9 m' },
  'conjurar elemental': { t: '1 minuto', a: '27 m', dur: '1 hora', kind: '', dado: '', up: '' },
  'conjurar fada': { t: '1 minuto', a: '27 m', dur: '1 hora', kind: '', dado: '', up: '' },
  'banquete de heróis': { a: '9 m' },
  'proteções e guardas': { t: '10 minutos' },
  'transporte pelas plantas': { dur: '1 rodada' },
  'conjurar celestial': { t: '1 minuto', dur: '1 hora', kind: '', dado: '', up: '' },
  'espada arcana': { a: '18 m', dado: '3d10' },
  'encarceramento instantâneo': { conc: false },
  'forma animal': { conc: true },
  'tempestade da vingança': { a: 'Visão' },
  'zombaria viciosa': { dado: '1d4' },
  'infligir ferimentos': { kind: 'ATQ', dado: '3d10' },
  contramágica: { kind: '' },
  'raio enfraquecedor': { kind: 'ATQ' },
  'lâmina flamejante': { up: '' },
  'tempestade de gelo': { dado: '2d8+4d6', up: '1d8' },
  'coluna de chamas': { dado: '4d6+4d6', up: '1d6' },
  'círculo da morte': { dado: '8d6', up: '2d6' },
  'muralha de vento': { dado: '3d8' },
  'mão arcana': { dado: '4d8' },
  contágio: { kind: 'ATQ', dado: '' },
  'tentáculos negros': { kind: 'DES' },
  telecinésia: { kind: '' },
  'dança irresistível': { kind: '' },
  'rajada prismática': { dado: '10d6' },
  'debilitar mente': { dado: '4d6', met: 2 },
  'força fantasmagórica': { dado: '1d6' },
  'cão fiel': { kind: 'ATQ', tipo: 'perfurante' },
  'barreira de lâminas': { tipo: 'cortante' },
  'viagem planar': { kind: 'CAR' },
  esquecimento: { dado: '4d10' },
  'assassino fantasmagórico': { dado: '4d10' },
  'palavra de poder: curar': { a: 'Toque' },
  'destruição abrasadora': { conc: true }
}).forEach(([k, v]) => {
  PHB_2014.MAG[k] = { ...PHB_2014.MAG[k], ...v };
});
const especiesDaEdicao = o => (o && o.sis === '2014' ? PHB_2014.RACAS : ESPECIES),
  antecedentesDaEdicao = o => (o && o.sis === '2014' ? PHB_2014.BGS : ANTECEDENTES);
const nivelMaximo = o => ((o.packs || []).some(p => p === 'ep' || p === 'ep14') ? 30 : 20);
const tracosDe = ficha => {
  const T = window.TRACOS || {},
    t = (ficha.sis === '2014' && T[ficha.especie + '_14']) || T[ficha.especie] || null,
    q = t && t.esc && ficha.espEsc && t.esc.op[ficha.espEsc],
    x = q && q[2];
  if (!x || typeof x !== 'object') return t;
  return (
    x._t ||
    (x._t = {
      ...t,
      ...(x.mais || {}), // linhagens do SW5e (025)
      dv: Math.max(+t.dv || 0, +x.dv || 0),
      mM: +x.m || 0,
      mag: [...(t.mag || []), ...(x.mag || [])],
      tr: t.tr.map(y => (y[0] === x.tr ? [y[0], q[0] + '. ' + x.tx, ...y.slice(2)] : y))
    })
  );
};
const especieMagia = (ficha, m, contas) => {
  const d = MAGIAS_DND.porNome[m.n.toLowerCase()];
  if (!d) return null;
  const o = { nome: d.n, nv: d.nv, dano: '', prep: true, cls: classeQueConjura(ficha, contas), tag: especieDe(ficha).n, livre: true };
  if (m.ab) o.ab = m.ab;
  if (m.u !== 'vontade' && d.nv > 0) o.usos = { max: m.u === 'pb' ? contas.pb : 1, u: 0, r: m.u === 'pb' ? 'longo' : m.u };
  return o;
};
const especieDe = o => especiesDaEdicao(o)[o.especie] || { n: '?', m: 9 },
  antecedenteDe = o => (o.bg === 'custom' ? antecedenteProprio(o) : antecedentesDaEdicao(o)[o.bg] || { n: '?', sk: [] });
function antecedenteProprio(o) {
  const c = o.bgc || {};
  return {
    n: String(c.n || '').trim() || 'Antecedente personalizado',
    a: Array.isArray(c.a) && c.a.length === 3 ? c.a : ['for', 'des', 'con'],
    sk: Array.isArray(c.sk) ? c.sk : [],
    t: '',
    cus: true
  };
}
const opcoesDeAntecedente = (ficha, sel) =>
  opcoesComSelo(
    Object.entries(antecedentesDaEdicao(ficha)).filter(([k, v]) => especieLiberada(ficha, v) || k === sel),
    sel,
    ficha
  ) + `<option value="custom"${sel === 'custom' ? ' selected' : ''}>✎ Personalizado</option>`;
const NOMES_DE_PACOTES_OPCIONAIS = [
  ...PACOTES_2024,
  ...PACOTES_2014,
  'uat',
  'psa',
  'psx',
  'psk',
  'psz',
  'psi',
  'psd',
  'crm',
  'tdr',
  'exe',
  'fan',
  'bh',
  'nj',
  'xm',
  'mi',
  'pi',
  'cd',
  'ee2',
  'alq',
  'md',
  'ar',
  'pm',
  'na',
  'tb',
  'ep',
  'fe',
  'cz',
  'sc',
  'br',
  'mc',
  'yan'
]; // pacotes opcionais no sistema 2024
function carregaPacote(pacote) {
  if (!pacote) return;
  const ad = pacote.nativo2024 ? l => l : l => (l < 3 ? 3 : l);
  for (const cl in pacote.sub) {
    REGRAS_DND.SUB[cl] = REGRAS_DND.SUB[cl] || {};
    for (const k in pacote.sub[cl]) {
      const subclasse = pacote.sub[cl][k];
      const fx = subclasse.fx ? JSON.parse(JSON.stringify(subclasse.fx)) : null;
      if (fx) for (const q in fx) if (Array.isArray(fx[q])) fx[q][0] = ad(fx[q][0]);
      REGRAS_DND.SUB[cl][pacote.id + '_' + k] = {
        n: subclasse.n,
        pk: pacote.id,
        fx,
        f: subclasse.f.filter(x => pacote.nativo2024 || !(cl === 'clerigo' && x[0] === 8)).map(x => [ad(x[0]), x[1], x[2]]),
        mag: subclasse.mag
          ? Object.entries(subclasse.mag).reduce((M, [l, v]) => {
              const q = ad(+l);
              M[q] = [...(M[q] || []), ...v];
              return M;
            }, {})
          : undefined,
        ...(subclasse.terr ? { terr: subclasse.terr } : {}),
        rs: (subclasse.rs || []).map(r => ({ ...r, nv: ad(r.nv || 3) }))
      };
    }
  }
}
[window.PACK_XGE, window.PACK_TCE, window.PACK_YAN, window.PACK_BR].forEach(carregaPacote);
carregaPacote({ ...window.PACK_BR, id: 'br14', nativo2024: true });
carregaPacote({ id: 'phb14', nativo2024: true, sub: PHB_2014.SUB });
[window.PACK_XGE, window.PACK_TCE].forEach(P => P && carregaPacote({ ...P, id: P.id + '14', nativo2024: true }));

for (const k in PHB_2014.TAL) TALENTOS_E_ITENS.T[k] = { ...PHB_2014.TAL[k], pk: 'phb14' };
const magiaDoCatalogo = (ficha, n) => {
  const k = String(n).toLowerCase(),
    oficial = MAGIAS_DND.porNome[k],
    de2014 = ficha && ficha.sis === '2014' && PHB_2014.MAG[k];
  if (!oficial && ficha && ficha.magias) {
    const magia = ficha.magias.find(x => x.def && String(x.nome).toLowerCase() === k);
    if (magia)
      return {
        n: magia.nome,
        nv: +magia.nv || 0,
        esc: 'Personalizada',
        cl: [],
        raios: false,
        rit: false,
        t: 'Ação',
        a: '—',
        dur: 'Instantânea',
        ...magia.def,
        dado: magia.def.dado || magia.dano || ''
      };
  }
  return oficial && de2014 ? { ...oficial, ...de2014 } : oficial;
};
/* pacotes do SW5e (pk 'sw5e...') só valem em fichas de SW5e (f.mundo==='sw5e'), e só eles valem nelas (ehSw em 070-sistema-regras) */
const ehPacoteSw = pk => /^sw5e/.test(pk || '');
const allowedDnd = ficha =>
  new Set(
    (ficha && ficha.sis) === 'hb'
      ? Object.keys(NOME_DOS_PACOTES).filter(k => !k.endsWith('14'))
      : (ficha && ficha.sis) === '2014'
        ? ['phb14', ...((ficha && ficha.packs) || []).filter(p => p !== 'yan').map(p => p + '14')]
        : ['phb24', ...((ficha && ficha.packs) || [])]
  );
const pacotesDaFicha = f =>
  ehSw(f) ? new Set(['sw5e', 'sw5e_hb', ...((f && f.packs) || []).filter(ehPacoteSw)]) : new Set([...allowedDnd(f)].filter(p => !ehPacoteSw(p)));
const pacoteLiberado = (ficha, x, lax) => {
  const pk = (x && x.pk) || 'phb24';
  if (ehSw(ficha) || ehPacoteSw(pk)) return pacotesDaFicha(ficha).has(pk);
  if (pk === 'hb') return true; // o que a pessoa criou na Oficina vale em qualquer ficha de D&D, sem livro para ligar
  if (lax) {
    if (pk === 'dmg' || (ficha && ficha.sis === 'hb')) return true;
    if (ficha && ficha.sis === '2014' && pk === 'phb24') return true;
    if (((ficha && ficha.packs) || []).includes(pk)) return true;
  }
  return pacotesDaFicha(ficha).has(pk);
};
/* conteúdo da Oficina (homebrew): o do D&D tem pk 'hb'; o criado na Oficina do SW5e tem pk 'sw5e_hb' (entra só nas fichas de SW5e,
   pelo pacoteLiberado, como os outros pacotes do SW5e). Ver pacoteDaCriacao em 50-oficina/010-homebrew-dados.js. */
const homebrewLiberado = (f, x) => !!x && x.pk === 'hb' && !ehSw(f);
const ehPacoteDaOficina = pk => pk === 'hb' || pk === 'sw5e_hb';
