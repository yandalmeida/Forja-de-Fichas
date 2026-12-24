/* ================= IMPORTAR FICHA DE CYBERPUNK RED DE PDF =================
   Campos preenchíveis ou texto impresso, em inglês ou português. Módulo baixado só quando alguém importa um PDF no modo
   Cyberpunk (no app fica cpPdfAbre, que chama este módulo). As funções de ler o PDF vêm do módulo importar. */
const CP_IMPORTA_AT = {
  int: ['int', 'inteligencia', 'intelligence'],
  ref: ['ref', 'reflexos', 'reflexes'],
  des: ['dex', 'des', 'destreza', 'dexterity'],
  tec: ['tech', 'tec', 'tecnica', 'technique'],
  cool: ['cool', 'frieza'],
  fvo: ['will', 'fvo', 'vontade', 'forca de vontade', 'willpower'],
  sor: ['luck', 'sor', 'sorte'],
  mov: ['move', 'mov', 'movimento', 'movement'],
  tco: ['body', 'tco', 'tipo corporal', 'corpo'],
  emp: ['emp', 'empatia', 'empathy']
};
const CP_IMPORTA_PERICIA = {
  concentracao: 'concentration',
  ocultar: 'conceal/reveal object|esconder/revelar objetos?|ocultar/revelar objeto',
  leitura_labial: 'lip reading',
  percepcao: 'perception',
  rastrear: 'tracking',
  atletismo: 'athletics',
  contorcionismo: 'contortionist',
  dancar: 'dance',
  resistencia: 'endurance',
  res_tortura: 'resist torture/drugs|resistir tortura/drogas',
  furtividade: 'stealth|discricao',
  dirigir: 'drive land vehicle|dirigir veiculos? terrestres?',
  pilotar_ar: 'pilot air vehicle',
  pilotar_mar: 'pilot sea vehicle',
  montaria: 'riding|motocicleta',
  contabilidade: 'accounting',
  lidar_animais: 'animal handling|afinidade com animais',
  burocracia: 'bureaucracy',
  negocios: 'business',
  composicao: 'composition',
  criminologia: 'criminology',
  criptografia: 'cryptography',
  deducao: 'deduction',
  educacao: 'education',
  apostar: 'gamble',
  idioma: 'language|linguagem',
  pesquisa: 'library search|pesquisa bibliotecaria',
  esp_local: 'local expert',
  ciencia: 'science|ciencias',
  estrategia: 'tactics|taticas',
  sobrevivencia: 'wilderness survival',
  briga: 'brawling',
  evasao: 'evasion',
  artes_marciais: 'martial arts',
  armas_brancas: 'melee weapon',
  atuacao: 'acting',
  instrumento: 'play instrument|tocar instrumentos?',
  arqueirismo: 'archery|arquearia',
  automatica: 'autofire|disparo automatico',
  armas_curtas: 'handgun|armas de uma mao',
  armas_pesadas: 'heavy weapons',
  fuzil: 'shoulder arms|armas de ombro',
  suborno: 'bribery|subornar',
  oratoria: 'conversation|conversacao',
  perc_humana: 'human perception',
  interrogatorio: 'interrogation',
  persuasao: 'persuasion',
  cuidados: 'personal grooming',
  malandragem: 'streetwise',
  negociacao: 'trading',
  roupa_estilo: 'wardrobe (?:&|and|e) style|guarda-roupa (?:&|e) estilo',
  tec_aereo: 'air vehicle tech|tecnologia de aeronaves',
  tec_basica: 'basic tech',
  cibertec: 'cybertech',
  demolicoes: 'demolitions',
  eletronica: 'electronics/security tech|tecnologia eletronica/seguranca',
  primeiros_socorros: 'first aid',
  falsificacao: 'forgery',
  tec_terrestre: 'land vehicle tech|tecnologia de veiculos? terrestres?',
  pintar: 'paint/draw/sculpt|pintura/desenho/escultura',
  medicamentos: 'paramedic|paramedico',
  fotografia: 'photography/film|fotografia/film(?:e|agem)',
  arrombamento: 'pick lock',
  furto: 'pick pocket|bater carteira',
  tec_maritimo: 'sea vehicle tech|tecnologia de veiculos? maritimos?',
  armeiro: 'weaponstech|tecnologia de armas'
};
const CP_IMPORTA_PAPEL = {
  rockerboy: 'rockerboy|impacto carismatico|charismatic impact',
  solo: 'solo|consciencia de combate|combat awareness',
  netrunner: 'netrunner|interface',
  tech: 'tech|artifice|maker',
  medtech: 'medtech|medicina|medicine',
  midia: 'midia|media|credibilidade|credibility',
  executivo: 'executivo|exec|trabalho em equipe|teamwork',
  policial: 'policial|lawman|reforco|backup',
  fixer: 'fixer|operador|operator',
  nomade: 'nomade|nomad|moto'
};
/* ---------- importar: folhas preenchíveis conhecidas, lidas pelos nomes dos campos ----------
   PT: "ficha preenchível" brasileira (perícias em NVL 1..72, na ordem da folha; cyberware por parte com DADOS 1..56).
   EN: folha oficial da R. Talsorian (LVL<perícia> <atributo>, Gear n, WEAPONRow n, Audio 1, R Arm 1...). */
const CP_IMPORTA_PT_PERICIA = [
  'concentracao',
  'ocultar',
  'leitura_labial',
  'percepcao',
  'rastrear',
  'atletismo',
  'contorcionismo',
  'dancar',
  'resistencia',
  'res_tortura',
  'furtividade',
  'dirigir',
  'pilotar_ar',
  'pilotar_mar',
  'montaria',
  'contabilidade',
  'lidar_animais',
  'burocracia',
  'negocios',
  'composicao',
  'criminologia',
  'criptografia',
  'deducao',
  'educacao',
  'apostar',
  ['idioma', '=Linguagem das Ruas'],
  ['idioma', 'IDIOMA 1'],
  ['idioma', 'IDIOMA 2'],
  'pesquisa',
  ['esp_local', '=Sua casa'],
  ['esp_local', 'ESPECIALISTA LOCAL 1'],
  ['esp_local', 'ESPECIALISTA LOCAL 2'],
  ['ciencia', 'CIÊNCIA 1'],
  ['ciencia', 'CIÊNCIA 2'],
  'estrategia',
  'sobrevivencia',
  'briga',
  'evasao',
  ['artes_marciais', ''],
  'armas_brancas',
  'atuacao',
  ['instrumento', 'INSTRUMENTO 1'],
  ['instrumento', 'INSTRUMENTO 2'],
  'arqueirismo',
  'automatica',
  'armas_curtas',
  'armas_pesadas',
  'fuzil',
  'suborno',
  'oratoria',
  'perc_humana',
  'interrogatorio',
  'persuasao',
  'cuidados',
  'malandragem',
  'negociacao',
  'roupa_estilo',
  'tec_aereo',
  'tec_basica',
  'cibertec',
  'demolicoes',
  'eletronica',
  'primeiros_socorros',
  'falsificacao',
  'tec_terrestre',
  'pintar',
  'medicamentos',
  'fotografia',
  'arrombamento',
  'furto',
  'tec_maritimo',
  'armeiro'
];
const CP_IMPORTA_EN_PERICIA = {
  concentrationlevel: 'concentracao',
  concealreveallvl: 'ocultar',
  lvllipreadingint: 'leitura_labial',
  lvlperceptionint: 'percepcao',
  lvltrackingint: 'rastrear',
  lvlathleticsdex: 'atletismo',
  lvlcontortionistdex: 'contorcionismo',
  lvldancedex: 'dancar',
  lvlendurancewill: 'resistencia',
  lvlresisttorturedrugswill: 'res_tortura',
  lvlstealthdex: 'furtividade',
  lvldrivelandvehicleref: 'dirigir',
  lvlpilorairvehiclex2ref: 'pilotar_ar',
  lvlpilotairvehiclex2ref: 'pilotar_ar',
  lvlpilotseavehicleref: 'pilotar_mar',
  lvlridingref: 'montaria',
  lvlaccountingint: 'contabilidade',
  lvlanimalhandlingint: 'lidar_animais',
  lvlbureaucracyint: 'burocracia',
  lvlbusinessint: 'negocios',
  lvlcompositionint: 'composicao',
  lvlcriminologyint: 'criminologia',
  lvlcryptographyint: 'criptografia',
  lvldeductionint: 'deducao',
  lvleducationint: 'educacao',
  gamble: 'apostar',
  lvllibrarysearchint: 'pesquisa',
  lvltacticsint: 'estrategia',
  lvlwildernesssurvivalint: 'sobrevivencia',
  lvlbrawlingdex: 'briga',
  lvlevasiondex: 'evasao',
  lvlmartialartsx2dex: ['artes_marciais', ''],
  lvlmeleeweapondex: 'armas_brancas',
  lvlactingcool: 'atuacao',
  lvlarcheryref: 'arqueirismo',
  lvlautofirex2ref: 'automatica',
  handgun: 'armas_curtas',
  lvlheavyweaponsx2ref: 'armas_pesadas',
  lvlshoulderarmsref: 'fuzil',
  lvlbriberycool: 'suborno',
  lvlconversationemp: 'oratoria',
  lvlhumanperceptionemp: 'perc_humana',
  lvlinterrogationcool: 'interrogatorio',
  lvlpersuasioncool: 'persuasao',
  lvlpersonalgroomingcool: 'cuidados',
  lvlstreetwisecool: 'malandragem',
  lvltradingcool: 'negociacao',
  lvlwardrobestylecool: 'roupa_estilo',
  lvlairvehicletechtech: 'tec_aereo',
  lvlbasictechtech: 'tec_basica',
  lvlcybertechtech: 'cibertec',
  lvldemolitionsx2tech: 'demolicoes',
  lvlelectronicssecuritytechx2tech: 'eletronica',
  lvlfirstaidtech: 'primeiros_socorros',
  lvlforgerytech: 'falsificacao',
  lvllandvehicletechtech: 'tec_terrestre',
  lvlpaintdrawsculpttech: 'pintar',
  lvlparamedicx2tech: 'medicamentos',
  lvlphotographyfilmtech: 'fotografia',
  lvlpicklocktech: 'arrombamento',
  lvlpickpockettech: 'furto',
  lvlseavehicletechtech: 'tec_maritimo',
  weaponstech: 'armeiro',
  lvlstreetslang: ['idioma', '=Linguagem das Ruas'],
  lvl: ['idioma', 'Language 2'],
  lvl2: ['idioma', 'Language 3'],
  lvlyourhome: ['esp_local', '=Sua casa'],
  lvl3: ['esp_local', 'Local Expert 2'],
  lvl4: ['esp_local', 'Local Expert 3'],
  lvl5: ['ciencia', 'Science 1'],
  lvl6: ['ciencia', 'Science 2'],
  lvl7: ['instrumento', 'Instrument 1'],
  lvl8: ['instrumento', 'Instrument 2']
};
/* nomes em inglês e apelidos comuns do catálogo, para casar o que a pessoa escreveu */
const CP_IMPORTA_APELIDOS = {
  cyber: {
    biomonitor: 'biomonitor',
    chemskin: 'chem ?skin',
    fios_emp: 'emp threading',
    tatuagem_luz: 'light tattoo',
    lentes_mut: 'shift ?tacts|muta.?contato|lentes? de contato',
    relogio: 'skinwatch',
    techcabelo: 'techhair',
    link_neural: 'neural ?link',
    grav_bd: 'braindance recorder',
    soquete_chip: 'chipware socket',
    plugs: 'interface plugs?|conectores de interface|plugues? de interface',
    chip_quimico: 'chemical analyzer',
    chip_olfato: 'olfactory boost',
    editor_dor: 'pain editor',
    chip_pericia: 'skill chip',
    chip_tato: 'tactile boost',
    chip_memoria: 'memory chip',
    cyberolho: 'cybereye',
    antiofuscante: 'anti.?dazzle',
    chyron: 'chyron',
    cor_mut: 'color shift',
    dardo_olho: 'dartgun',
    imagem_apr: 'image enhance',
    luz_baixa: 'low light|infrared|infravermelh',
    microscopica: 'micro.?optics',
    microvideo: 'micro.?video',
    radiacao: 'radiation detector',
    sensor_mira: 'targeting scope',
    teleoptica: 'teleoptics',
    cyberaudio: 'cyberaudio suite',
    audicao_amp: 'amplified hearing',
    grav_audio: 'audio recorder',
    det_escuta: 'bug detector',
    rastreador: 'homing tracer',
    agente_int: 'internal agent',
    amortecedor: 'level damper|noise damp',
    radio_com: 'radio communicator',
    radio_scanner: 'radio scanner|music player',
    det_radar: 'radar detector',
    codificador: 'scrambler',
    estresse_voz: 'voice stress',
    contraceptivo: 'contraceptive',
    anticorpos: 'enhanced antibodies',
    cybervibora: 'cybersnake',
    guelras: 'gills',
    enxerto: 'grafted muscle|bone lace',
    oxigenio: 'independent air',
    implante_sexual: 'midnight lady|mr\\.? studd',
    filtros: 'nasal filters?',
    radar: 'radar.?sonar',
    aglutinador: 'toxin binders?',
    vampiros: 'vampyres',
    coldre: 'hidden holster',
    malha_sub: 'skin ?weave',
    armadura_sub: 'subdermal armou?r',
    bolso_sub: 'subdermal pocket',
    cyberbraco: 'cyberarm',
    mao_padrao: 'standard hand',
    soqueira: 'big knucks',
    mao_gancho: 'grapple hand',
    medscanner: 'medscanner',
    lanca_gran_emb: 'popup grenade',
    branca_emb: 'popup melee',
    escudo_emb: 'popup shield',
    dist_emb: 'popup (ranged|gun)',
    troca_rapida: 'quick change',
    estripadores: 'rippers',
    arranhadores: 'scratchers',
    camera_ombro: 'shoulder cam',
    slice: 'slice.?n.?dice',
    empunhadura: 'subdermal grip',
    techscanner: 'techscanner',
    ferramentas_emb: 'tool hand',
    wolvers: 'wolvers',
    cyberperna: 'cyberleg',
    pe_padrao: 'standard foot',
    aderencia: 'grip foot',
    salto: 'jump booster',
    patins: 'skate foot',
    lamina_pe: 'talon foot',
    nadadeiras: 'web foot',
    protecao_ref: 'hardened shielding',
    cob_plastico: 'plastic covering',
    cob_realskinn: 'realskinn',
    cob_cromo: 'superchrome',
    ombro_art: 'artificial shoulder',
    frame_sigma: 'frame sigma|sigma',
    frame_beta: 'frame beta|beta',
    multioptico: 'multioptic',
    matriz_sensores: 'sensor array',
    berserk: 'berserk',
    exdisk: 'ex.?disk',
    neuroport: 'neuro ?port',
    self_ice: 'self.?ice',
    gorilla: 'gorilla arms?|bracos? de gorila',
    mantis_blades: 'mantis blades?|laminas? (de )?louva',
    monowire: 'monowire|monofio',
    lancador: 'projectile launch'
  },
  armas: {
    branca_leve: 'light melee|faca|knife',
    branca_media: 'medium melee',
    branca_pesada: 'heavy melee|espada|sword',
    branca_mpesada: 'very heavy melee|motosserra|chainsaw',
    pistola_m: 'medium pistol',
    pistola_p: 'heavy pistol',
    pistola_mp: 'very heavy pistol',
    smg: '\\bsmg\\b|submachine',
    smg_p: 'heavy smg',
    escopeta: 'shotgun',
    fuzil_assalto: 'assault rifle',
    fuzil_precisao: 'sniper rifle',
    arco: '\\bbow\\b|crossbow|besta',
    lanca_granadas: 'grenade launcher',
    lanca_foguetes: 'rocket launcher',
    mantis: 'mantis|louva',
    gorila: 'gorilla|gorila',
    monofio: 'monowire|monofio'
  },
  armad: {
    couro: 'leather|couro',
    kevlar: 'kevlar',
    armorjack_l: 'light armorjack|armorjack leve|blindad[ao] leve|blindagem leve|light armou?r',
    bodyweight: 'bodyweight',
    armorjack_m: 'medium armorjack|armorjack medio|blindad[ao] medi',
    armorjack_p: 'heavy armorjack|armorjack pesado|blindad[ao] pesad',
    flak: 'flak',
    metalgear: 'metal ?gear'
  }
};
/* acha no catálogo L ([chave,nome,...]) o item que a pessoa escreveu: nome igual, apelido, ou o nome mais comprido que aparece no texto */
function cpImportaAchaNoCatalogo(catalogo, nome, ali) {
  const procurado = cpNomeSimples(nome)
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!procurado) return null;
  const lim = s =>
    cpNomeSimples(s)
      .replace(/\(.*?\)/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  let r = catalogo.find(x => lim(x[1]) === procurado);
  if (r) return r;
  r = catalogo.filter(x => ali && ali[x[0]] && new RegExp(ali[x[0]]).test(procurado)).sort((a, b) => ali[b[0]].length - ali[a[0]].length)[0];
  if (r) return r;
  r = catalogo
    .filter(x => {
      const l = lim(x[1]);
      return l.length > 3 && (procurado.includes(l) || (l.includes(procurado) && procurado.length > 5));
    })
    .sort((a, b) => lim(b[1]).length - lim(a[1]).length)[0];
  return r || null;
}
const cpImportaNumero = v => {
  const m = String(v || '')
    .replace(/\./g, '')
    .match(/-?\d+/);
  return m ? +m[0] : null;
};
function rotulosDoFluxovida(pt) {
  return pt
    ? {
        origem: 'ORIGENS CULTURAIS',
        personalidade: 'PERSONALIDADE',
        roupa: 'ESTILO DAS ROUPAS',
        cabelo: 'ESTILO DO CABELO',
        valoriza: 'O QUE VOCÊ MAIS VALORIZA?',
        pessoas: 'QUAL A SUA OPINIAO EM RELAÇÃO A MAIORIA DAS PESSOAS?',
        pessoa: 'PESSOA QUE MAIS VALORIZA',
        posse: 'OBJETO QUE MAIS VALORIZA',
        familia: 'ANTECENDENTE FAMILIAR',
        ambiente: 'AMBIENTE DA SUA INFÂNCIA',
        crise: 'TRAGÉDIA FAMILIAR',
        objetivo: 'OBJETIVO DE VIDA'
      }
    : {
        origem: 'Cultural Origins',
        personalidade: 'Personality',
        roupa: 'Clothing Style',
        cabelo: 'Hairstyle',
        valoriza: 'What Value Most',
        pessoas: 'Feelings About People',
        pessoa: 'Who Value Most',
        posse: 'Valued Possession',
        familia: 'Family Background',
        ambiente: 'Childhood Env',
        crise: 'Family Crisis',
        objetivo: 'Life Goals'
      };
}
function pecaDaFolhaCp(O, n, dados, parte, lado) {
  const c = cpImportaAchaNoCatalogo(CPR.CYBER, n, CP_IMPORTA_APELIDOS.cyber),
    np = c && c[0] === 'neuroport';
  O.cyber.push({
    n: c ? c[1] : n.replace(/^\w/, x => x.toUpperCase()),
    k: c ? c[0] : '',
    parte,
    lado: lado || '',
    hum: np ? 0 : c ? c[5] : 0,
    custo: c ? c[4] : 0,
    nt: [c && cpNomeSimples(c[1]) !== cpNomeSimples(n) ? 'Na folha: ' + n : '', dados].filter(Boolean).join(' · ') || (c ? c[7] : '')
  });
}
function partesDoCorpoNaFolha(pt) {
  return pt
    ? [
        ['CIBERÁUDIO', 3, 1, 'Ciberáudio', 'cyberaudio', 1],
        ['CIBERÓPTICO', 3, 4, 'Ciberóptico', 'cyberolho', 2],
        ['CIBERBRAÇO ESQUERDO', 4, 7, 'Ciberbraço', 'cyberbraco', 3],
        ['CIBERPERNA ESQUERDA', 3, 11, 'Ciberperna', 'cyberperna', 4],
        ['EQUIPAMENTO NEURAL', 5, 14, 'Neural', 'link_neural', 8],
        ['CIBERÓPTICO DIREITO', 3, 19, 'Ciberóptico', 'cyberolho', 7],
        ['CIBERBRAÇO DIREITO', 4, 22, 'Ciberbraço', 'cyberbraco', 6],
        ['CIBERPERNA DIREITA', 3, 26, 'Ciberperna', 'cyberperna', 5],
        ['CYBERWARE INTERNO', 7, 29, 'Interno'],
        ['CYBERWARE EXTERNO', 7, 36, 'Externo'],
        ['CIBERMODA', 7, 43, 'Cibermoda'],
        ['BORGWARE', 7, 50, 'Borgware']
      ]
    : [
        ['Audio', 3, 'A Data', 'Ciberáudio', 'cyberaudio', 'Audio Box'],
        ['L Eye', 3, 'LE Data', 'Ciberóptico', 'cyberolho', 'L Eye Box'],
        ['R Eye', 3, 'RE Data', 'Ciberóptico', 'cyberolho', 'R Eye Box'],
        ['L Arm', 4, 'LArm Data', 'Ciberbraço', 'cyberbraco', 'L Arm Box'],
        ['R Arm', 4, 'RArm Data', 'Ciberbraço', 'cyberbraco', 'R Arm Box'],
        ['NLink', 5, 'NLink Data', 'Neural', 'link_neural', 'Link Box'],
        ['L Leg', 3, 'L Leg Data', 'Ciberperna', 'cyberperna', 'L Leg Box'],
        ['R Leg', 3, 'R Leg Data', 'Ciberperna', 'cyberperna', 'R Leg Box'],
        ['IC', 7, 'ICD', 'Interno'],
        ['EC', 7, 'ECD', 'Externo'],
        ['FW', 7, 'FWD', 'Cibermoda'],
        ['Borg', 7, 'BorgD', 'Borgware']
      ];
}
function armadurasDaFolhaCp(valor, pt, O, poe) {
  if (pt) {
    for (let i = 1; i <= 4; i++) {
      const n = valor('ARMADURA ' + i),
        pb = cpImportaNumero(valor('PB ' + i));
      if (!n && !pb) continue;
      const p = /cabe|head|capacete|elmo/.test(cpNomeSimples(n)) ? 'cabeca' : 'corpo';
      if (O.armad[p]) continue;
      poe(p, n, pb);
    }
  } else {
    poe('cabeca', valor('Head Armor'), cpImportaNumero(valor('SPHead')));
    poe('corpo', valor('Body Armor'), cpImportaNumero(valor('SPBody')));
  }
}
function leCorpoDaFolhaCp(V, M, pt, PARTES, peca) {
  PARTES.forEach(([b, q, d, parte, base, caixa]) => {
    const lado = /ESQUER|^L /.test(b) || b === 'CIBERÓPTICO' ? 'esq' : /DIREIT|^R /.test(b) ? 'dir' : '',
      lista = [];
    for (let i = 1; i <= q; i++) {
      const n = pt ? V(b + ' ' + i) : V(b + ' ' + i) || V(b + i);
      if (n) lista.push([n, pt ? V('DADOS ' + (d + i - 1)) : V(d + ' ' + i) || V(d + i)]);
    }
    const marcada = caixa && (pt ? M('Caixa de seleção ' + caixa) : M(caixa));
    if (
      base &&
      marcada &&
      !lista.some(([n]) => {
        const k = (cpImportaAchaNoCatalogo(CPR.CYBER, n, CP_IMPORTA_APELIDOS.cyber) || [])[0];
        return k === base || (base === 'link_neural' && k === 'neuroport');
      })
    )
      peca((CPR.CYBER.find(x => x[0] === base) || [0, base])[1], '', parte, lado);
    lista.forEach(([n, dd]) => peca(n, dd, parte, lado));
  });
}
function armasDaFolhaCp(V, pt, resumo) {
  for (let i = 1; i <= 6; i++) {
    const nome = V(pt ? 'ARMA ' + i : 'WEAPONRow' + i);
    if (!nome) continue;
    const dano = V(pt ? 'DANO ' + i : 'DMGRow' + i)
        .replace(/\s+/g, '')
        .toLowerCase(),
      mt = V(pt ? 'MUNIÇÃO ' + i : 'AMMORow' + i),
      cdt = cpImportaNumero(V(pt ? 'CDT ' + i : 'ROFRow' + i)),
      nt = V(pt ? (i === 1 ? 'NOTAS 1 ' : 'NOTAS ' + i) : 'NOTESRow' + i);
    const a = cpImportaAchaNoCatalogo(CPR.ARMAS, nome, CP_IMPORTA_APELIDOS.armas),
      cap = a ? parseInt(a[3]) || 0 : 0,
      mun = cpImportaNumero(mt);
    resumo.armas.push({
      n: nome.replace(/^\w/, x => x.toUpperCase()),
      k: a ? a[0] : '',
      dano: dano || (a ? a[2] : ''),
      mun: mun != null ? mun : cap,
      cap: Math.max(cap, mun || 0),
      cdt: cdt || (a ? a[4] : 1),
      per: a
        ? a[8]
        : /pistol|smg|submetral|handgun/.test(cpNomeSimples(nome))
          ? 'armas_curtas'
          : /fuzil|rifle|escopeta|shotgun/.test(cpNomeSimples(nome))
            ? 'fuzil'
            : /arco|bow|besta/.test(cpNomeSimples(nome))
              ? 'arqueirismo'
              : /lamina|faca|espada|blade|knife|sword|katana|taco|machad/.test(cpNomeSimples(nome))
                ? 'armas_brancas'
                : '',
      nt: [mt && mun == null ? 'Munição: ' + mt : mt && !/^\d+$/.test(mt) ? 'Munição: ' + mt : '', nt].filter(Boolean).join(' · ')
    });
  }
}
function rotulosDosAtributos(pt) {
  return pt
    ? { int: 'INT', ref: 'REF', des: 'DES', tec: 'TEC', cool: 'COOL', fvo: 'FVO', sor: ['SOR TOTAL', 'SOR'], mov: 'MOV', tco: 'TCO', emp: ['EMP TOTAL', 'EMP'] }
    : {
        int: 'INT',
        ref: 'REF',
        des: 'DEX',
        tec: 'TECH',
        cool: 'COOL',
        fvo: 'WILL',
        sor: ['LUCK MAX', 'LUCK', 'LUCK CURRENT'],
        mov: 'MOVE',
        tco: 'BODY',
        emp: ['EMP MAX', 'EMP']
      };
}
function leFluxovidaDaFolhaCp(valor, pt, resumo) {
  const FL = rotulosDoFluxovida(pt);
  resumo.fluxo = {};
  for (const k in FL) {
    const v = valor(FL[k]);
    if (v) resumo.fluxo[k] = v;
  }
  const tres = f => [1, 2, 3].map(f).filter(Boolean).join(' / ');
  const am = tres(i => valor(pt ? 'AMIGOS ' + i : 'Friend ' + i)),
    amor = tres(i => valor(pt ? 'AMORES TRÁGICOS ' + i : 'Love Affair ' + i)),
    ini = tres(i =>
      [
        valor(pt ? 'QUEM ' + i : 'Who ' + i),
        valor(pt ? 'O QUE CAUSOU ISSO? ' + i : i === 1 ? 'What Caused It' : 'What Caused it ' + i),
        valor(pt ? 'COMO ELE(A) PODE TE CONFRONTAR? ' + i : 'Throw At You ' + i),
        valor(pt ? 'O QUE VAI ACONTECER? ' + i : 'Happen ' + i)
      ]
        .filter(Boolean)
        .join(' — ')
    );
  if (am) resumo.fluxo.amigo = am;
  if (ini) resumo.fluxo.inimigo = ini;
  if (amor) resumo.fluxo.amor = amor;
}
function leEquipamentoDaFolhaCp(V, pt, resumo) {
  const linhas = [];
  const NE = pt
    ? Array.from({ length: 19 }, (_, i) => ['EQUIPAMENTO ' + (i + 1), 'NOTAS EQUIPAMENTOS ' + (i < 16 ? i + 1 : i + 3)])
    : Array.from({ length: 18 }, (_, i) => ['Gear ' + (i + 1), 'Gear Notes ' + (i + 1)]);
  NE.forEach(([a, b]) => {
    const n = V(a),
      t = V(b);
    if (n || t) linhas.push(n && t ? n + ' — ' + t : n || t);
  });
  const mu = pt ? V('NOTAS EQUIPAMENTOS 17') : V('Ammo');
  if (mu && mu !== '0') linhas.push('Munição: ' + mu);
  resumo.equip = linhas.join('\n');
}
/* nome, papel, Humanidade, PV, pontos de melhoria, reputação e dinheiro */
function leIdentidadeDaFolhaCp(valor, nv, pt, resumo) {
  resumo.nome = valor(pt ? 'NOME' : 'Handle');
  const papT = cpNomeSimples(valor(pt ? 'PAPEL' : 'Role'));
  resumo.papel = Object.keys(CP_IMPORTA_PAPEL).find(k => papT && new RegExp('^(' + CP_IMPORTA_PAPEL[k] + ')\\b').test(papT)) || '';
  resumo.hab = nv(pt ? 'NIVEL' : 'Role Ability Rank');
  const hum = nv(pt ? 'HUMANIDADE' : 'Current Humanity'),
    humV = cpImportaNumero(valor(pt ? 'HUMANIDADE' : 'Current Humanity'));
  resumo.hum = hum != null ? hum : humV;
  const pv = cpImportaNumero(valor(pt ? 'PONTOS DE VIDA' : 'Current HP'));
  if (pv != null) resumo.pv = pv;
  resumo.pm = cpImportaNumero(valor(pt ? 'PONTOS DE EXPERIÊNCIA' : 'Current IP')) || 0;
  resumo.rep = cpImportaNumero(valor(pt ? 'REPUTAÇÃO' : 'Reputation')) || 0;
  resumo.eb = cpImportaNumero(pt ? valor('NOTAS EQUIPAMENTOS 18') || valor('DINHEIRO') : valor('Cash')) || 0;
}
function lePericiasDaFolhaCp(folha, V, nv, pt, O) {
  const per = (k, v, d) => {
    if (v == null || v <= 0) return;
    if (CP_MULTIPLO.has(k)) O.perE.push({ k, d: d || '', nv: v });
    else O.per[k] = v;
  };
  const spec = d => (d && d[0] === '=' ? d.slice(1) : d ? V(d) : '');
  if (pt)
    CP_IMPORTA_PT_PERICIA.forEach((e, i) => {
      const [k, d] = Array.isArray(e) ? e : [e];
      per(k, nv('NVL ' + (i + 1)), spec(d));
    });
  else {
    for (const pk in CP_IMPORTA_EN_PERICIA) {
      const c = folha.c[pk];
      if (!c) continue;
      const e = CP_IMPORTA_EN_PERICIA[pk],
        [k, d] = Array.isArray(e) ? e : [e];
      per(k, nv(c.n), spec(d));
    }
  }
}
/* o valor máximo é o da ficha; SOR e EMP atuais servem para a sorte gasta e para conferir a Humanidade */
function leAtributosDaFolhaCp(nv, pt, resumo) {
  const AT = rotulosDosAtributos(pt);
  for (const k in AT) {
    for (const n of [].concat(AT[k])) {
      const v = nv(n);
      if (v != null) {
        resumo.at[k] = v;
        break;
      }
    }
  }
  const sorAt = nv(pt ? 'SOR' : 'LUCK CURRENT');
  if (sorAt != null && resumo.at.sor != null) resumo.sorUsada = Math.max(0, resumo.at.sor - sorAt);
  resumo.empAtual = nv(pt ? 'EMP' : 'EMP');
}
function cpPdfCampos(folha) {
  const valor = n => {
      const c = folha.c[telaDeImportar.M.soLetrasENumeros(n)];
      return c ? String(c.v).trim() : '';
    },
    marcada = n => !!folha.marca[telaDeImportar.M.soLetrasENumeros(n)],
    nv = n => {
      const m = valor(n).match(/^\s*(\d{1,2})\s*$/);
      return m ? +m[1] : null;
    };
  const pt = !!(folha.c.nvl1 || folha.c.nvl46 || folha.c.idioma1 || folha.c.habilidadedopapel) || 'nvl72' in folha.c,
    en = Object.keys(folha.c).some(k => /^lvl[a-z]/.test(k)) || !!(folha.c.currenthumanity || folha.c.weaponrow1 || folha.c.empmax || folha.c.luckmax);
  if (!pt && !en) return null;
  const resumo = { at: {}, per: {}, perE: [], molde: pt ? 'pt' : 'en' };
  /* atributos: o valor máximo é o da ficha; SOR e EMP atuais servem para a sorte gasta e para conferir a Humanidade */
  leAtributosDaFolhaCp(nv, pt, resumo);
  /* perícias */
  lePericiasDaFolhaCp(folha, valor, nv, pt, resumo);
  /* identidade e papel */
  leIdentidadeDaFolhaCp(valor, nv, pt, resumo);
  /* armas */
  resumo.armas = [];
  armasDaFolhaCp(valor, pt, resumo);
  /* armaduras */
  resumo.armad = {};
  const poe = (p, n, pb) => {
    if (!n && !pb) return;
    const a = cpImportaAchaNoCatalogo(CPR.ARMAD, n, CP_IMPORTA_APELIDOS.armad) || (pb ? CPR.ARMAD.find(x => x[2] === pb) : null);
    resumo.armad[p] = {
      k: a ? a[0] : '',
      n: (n || (a ? a[1] : '')).replace(/^\w/, x => x.toUpperCase()),
      pb: pb || (a ? a[2] : 0),
      pbAt: pb || (a ? a[2] : 0)
    };
  };
  armadurasDaFolhaCp(valor, pt, resumo, poe);
  /* cyberware: cada parte da folha, com os dados do lado; a caixinha marcada da parte é a peça base (cyberolho, cyberbraço...) */
  const PARTES = partesDoCorpoNaFolha(pt);
  resumo.cyber = [];
  const peca = (n, dados, parte, lado) => pecaDaFolhaCp(resumo, n, dados, parte, lado);
  leCorpoDaFolhaCp(valor, marcada, pt, PARTES, peca);
  /* equipamento */
  leEquipamentoDaFolhaCp(valor, pt, resumo);
  /* Fluxovida, moradia e o resto */
  leFluxovidaDaFolhaCp(valor, pt, resumo);
  resumo.papelNt = valor(pt ? 'FLUXO DE VIDA' : 'ROLE SPECIFIC LIFEPATH');
  const casa = valor(pt ? 'HABILITAÇÃO' : 'Housing'),
    alug = valor(pt ? 'ALUGUEL' : 'Rent');
  resumo.casa = [casa, alug && 'aluguel ' + alug].filter(Boolean).join(', ');
  resumo.vida = valor(pt ? 'ESTILO DE VIDA' : 'Lifestyle');
  resumo.vicios = valor(pt ? 'VÍCIOS' : 'ADDICTIONS');
  const crit = valor(pt ? 'LESÕES CRÍTICAS' : 'Critical Injuries');
  resumo.crit = crit
    ? crit
        .split(/\n|;/)
        .map(s => s.trim())
        .filter(Boolean)
        .map(n => ({ n, tx: '' }))
    : [];
  const moda = valor(pt ? 'MODA/ESTILO' : 'FASHION');
  resumo.apar = { apelido: pt ? '' : valor('Aliases'), desc: moda ? 'Moda: ' + moda : '' };
  resumo.notas = [
    valor(pt ? 'NOTAS' : 'Notes'),
    pt && valor('ALIADOS') ? 'Aliados: ' + valor('ALIADOS') : '',
    valor(pt ? 'EVENTOS DE REPUTAÇÃO' : 'Reputation Events') ? 'Eventos de reputação: ' + valor(pt ? 'EVENTOS DE REPUTAÇÃO' : 'Reputation Events') : ''
  ]
    .filter(Boolean)
    .join('\n');
  return resumo;
}
function lePericiasSoltasCp(chuvaNeon, linhas, resumo, num, ESTAT) {
  Object.entries(CP_IMPORTA_PERICIA).forEach(([chave, al0]) => {
    const p = cpPericiaDe(chave);
    if (!p) return;
    const al = cpNomeSimples(p[1]).replace(/[.*+?^${}()[\]\\]/g, '\\$&') + '|' + al0;
    const multi = CP_MULTIPLO.has(chave);
    const kn = al0.split('|')[0].replace(/[^a-z0-9]/g, '');
    const c = chuvaNeon.find(([n, v]) => {
      const r = n.replace(/^lvl/, '');
      return r.startsWith(kn) && /^(lvl|level|nivel)?$/.test(r.slice(kn.length)) && num(v) != null;
    });
    if (c && !multi) {
      resumo.per[chave] = num(c[1]);
      return;
    }
    const re = new RegExp('(?:^|[^a-z])(?:' + al + ')(?![a-z])\\s*(?:\\(([^)]{1,40})\\))?[^0-9]{0,30}?(\\d{1,2})(?![0-9])', 'g');
    for (const l of linhas) {
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(l))) {
        const v = +m[2];
        if (v > 10) continue;
        const sp = (m[1] || '').trim();
        if (multi) {
          if (sp && !ESTAT.has(sp)) resumo.perE.push({ k: chave, d: sp.replace(/\b\w/g, x => x.toUpperCase()), nv: v });
          else if (!resumo.perE.some(e => e.k === chave)) resumo.perE.push({ k: chave, d: '', nv: v });
        } else if (resumo.per[chave] == null) resumo.per[chave] = v;
        if (!multi) break;
      }
    }
  });
}
function leAtributosSoltosCp(chuvaNeon, linhas, resumo, num) {
  Object.entries(CP_IMPORTA_AT).forEach(([chave, al]) => {
    for (const a of al) {
      const c = chuvaNeon.find(
        ([n, v]) => (n === a.replace(/ /g, '') || n === a.replace(/ /g, '') + 'stat' || n === 'stat' + a.replace(/ /g, '')) && num(v) != null
      );
      if (c) {
        resumo.at[chave] = num(c[1]);
        return;
      }
    }
    const re = new RegExp('(?:^|[^a-z(])(?:' + al.join('|') + ')(?![a-z])[^a-z0-9(]{0,6}(\\d{1,2})(?![0-9])');
    for (const l of linhas) {
      const m = l.match(re);
      if (m && +m[1] >= 1 && +m[1] <= 10) {
        resumo.at[chave] = +m[1];
        return;
      }
    }
  });
}
function cpPdfEntende(D) {
  const FC = Object.keys(D.c).length ? cpPdfCampos(D) : null;
  if (FC && Object.keys(FC.at).length >= 6) {
    FC.achou = Object.keys(FC.at).length + Object.keys(FC.per).length + FC.perE.length + (FC.papel ? 3 : 0);
    return FC;
  }
  const chuvaNeon = Object.values(D.c).map(c => [cpNomeSimples(c.n).replace(/[^a-z0-9]/g, ''), String(c.v)]),
    lista = telaDeImportar.M.linhasDoPdf(D.t).map(g => g.s),
    linhas = lista.map(cpNomeSimples),
    resumo = { at: {}, per: {}, perE: [], achou: 0 };
  const num = v => {
      const m = String(v).match(/^\s*(\d{1,2})\s*$/);
      return m ? +m[1] : null;
    },
    campo = re => {
      const c = chuvaNeon.find(([k, v]) => re.test(k) && String(v).trim());
      return c ? c[1].trim() : '';
    };
  /* nome e apelido */
  resumo.nome = campo(/^(handle|apelido|charactername|name|nome)$/) || campo(/(handle|charactername|nomedopersonagem)/);
  if (!resumo.nome) {
    const i = linhas.findIndex(l => /^(handle|apelido|nome|name)\s*[:\-]?\s*\S/.test(l));
    if (i >= 0) resumo.nome = lista[i].replace(/^\s*(handle|apelido|nome|name)\s*[:\-]?\s*/i, '').trim();
  }
  /* atributos */
  leAtributosSoltosCp(chuvaNeon, linhas, resumo, num);
  /* papel */
  const papF = cpNomeSimples(campo(/^(role|papel)$/));
  let pap = Object.keys(CP_IMPORTA_PAPEL).find(k => papF && new RegExp('^(' + CP_IMPORTA_PAPEL[k] + ')$').test(papF));
  if (!pap) {
    const i = linhas.findIndex(l => /^(role|papel)\s*[:\-]?\s*[a-z]/.test(l));
    if (i >= 0) {
      const v = linhas[i].replace(/^(role|papel)\s*[:\-]?\s*/, '');
      pap = Object.keys(CP_IMPORTA_PAPEL).find(k => new RegExp('^(' + CP_IMPORTA_PAPEL[k].split('|')[0] + ')\\b').test(v) || v.startsWith(k));
    }
  }
  if (!pap) {
    const tudo = linhas.join('\n');
    pap = Object.keys(CP_IMPORTA_PAPEL).find(k => new RegExp('(^|\\n)(' + CP_IMPORTA_PAPEL[k].split('|').slice(0, 2).join('|') + ')(\\s|$)').test(tudo));
  }
  resumo.papel = pap || '';
  /* nível da Habilidade do Papel */
  if (pap) {
    const al = CP_IMPORTA_PAPEL[pap].split('|').slice(2).concat(['role ability', 'habilidade de papel', 'rank']);
    const re = new RegExp('(?:' + al.join('|') + ')[^0-9]{0,30}?(\\d{1,2})(?![0-9])');
    for (const l of linhas) {
      const m = l.match(re);
      if (m && +m[1] <= 10) {
        resumo.hab = +m[1];
        break;
      }
    }
    if (resumo.hab == null) {
      const c = chuvaNeon.find(([n, v]) => /(roleability|rank|habilidadedepapel)/.test(n) && num(v) != null);
      if (c) resumo.hab = num(c[1]);
    }
  }
  /* perícias */
  const ESTAT = new Set(Object.values(CP_IMPORTA_AT).flat());
  lePericiasSoltasCp(chuvaNeon, linhas, resumo, num, ESTAT);
  resumo.perE = resumo.perE.filter(e => e.nv > 0);
  /* PV atual, se tiver */
  const pv = campo(/^(hp|pv|hitpoints|currenthp|pontosdevida)$/);
  if (num(pv) != null) resumo.pv = num(pv);
  /* o resto vira nota */
  const usados = new Set();
  resumo.notas = chuvaNeon
    .filter(([k, v]) => v.length > 2 && !/^\d+$/.test(v))
    .map(([k, v]) => v)
    .filter(v => !usados.has(v) && usados.add(v))
    .join('\n')
    .slice(0, 3000);
  if (!chuvaNeon.length) resumo.notas = lista.join('\n').slice(0, 3000);
  resumo.achou = Object.keys(resumo.at).length + Object.keys(resumo.per).length + (resumo.papel ? 3 : 0);
  return resumo;
}
async function cpPdfAbre(arq) {
  telaDeImportar.R = null;
  abreJanela(`<div class="pimp"><h3>Importar de um PDF</h3><p id="pist" role="status">Lendo “${esc(arq.name)}”…</p></div>`);
  try {
    telaDeImportar.M = await modulo('importar');
    const D = await telaDeImportar.M.pdfLe(arq); /* as funções de leitura de PDF vêm do módulo src/mod/importar */
    if (!Object.keys(D.c).length && D.t.length < 12)
      throw {
        m:
          'Esse PDF não tem texto: é uma foto ou um escaneamento, e o site não lê imagens. Use ' +
          'o PDF preenchido no computador, ou crie a ficha pelo passo a passo.'
      };
    const O = cpPdfEntende(D);
    if (O.achou < 5) throw { m: 'Abri o PDF, mas não reconheci uma ficha de Cyberpunk RED nele. Pode ser outro documento ou uma folha em branco.' };
    telaDeImportar.R = O;
    cpPdfTela();
  } catch (e) {
    const p = $('#pist');
    if (!p) return;
    p.innerHTML =
      `${esc((e && e.m) || 'Não consegui ler esse PDF.')}<span class="row" style="margin-top:14px;gap:8px">` +
      `<button class="btn" data-a="importar">Tentar outro arquivo</button>` +
      `<button class="btn ghost" data-a="nova">Criar do zero</button></span>`;
  }
}
const telaDeImportar = { R: null };
/* o que mais a folha trouxe, e o que não bate com as regras */
/* Fluxovida do papel escrita como um parágrafo: preenche cada pergunta só quando uma opção do livro ganha com folga */
function cpImportaPapelFluxo(papel, texto) {
  const tabelas = (CPR.PAPFLUXO || {})[papel];
  if (!tabelas || !texto) return {};
  const PARE = new Set(
    'para voce você que com seus suas seu sua uma umas outros outras alguns algumas esta está como mais muito pelo pela isso este essa trabalhar'.split(' ')
  );
  const raiz = s =>
      cpNomeSimples(s)
        .replace(/[^a-z ]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length >= 4 && !PARE.has(w))
        .map(w => w.slice(0, 5)),
    F = String(texto)
      .split(/[.!?;\n]+/)
      .map(f => new Set(raiz(f)))
      .filter(s => s.size),
    o = {};
  tabelas.forEach((t, i) => {
    let melhor = null;
    F.forEach(R => {
      const sc = t[2].map((op, j) => [[...new Set(raiz(op))].filter(w => R.has(w)).length, j]).sort((a, b) => b[0] - a[0]);
      if (sc[0][0] >= 2 && sc[0][0] > (sc[1] || [0])[0] && (!melhor || sc[0][0] > melhor[0])) melhor = sc[0];
    });
    if (melhor) o[papel + '.' + i] = t[2][melhor[1]];
  });
  return o;
}
function cpImportaAvisos(resumo) {
  const avisos = [],
    emp = resumo.at.emp;
  if (resumo.hum != null && emp) {
    const soma = resumo.cyber.reduce((s, y) => s + (+y.hum || 0), 0),
      ea = Math.max(0, Math.min(emp, Math.floor(resumo.hum / 10)));
    if (resumo.empAtual != null && resumo.empAtual !== emp && resumo.empAtual !== ea)
      avisos.push(
        `A folha diz EMP atual ${resumo.empAtual}, mas com Humanidade ${resumo.hum} o EMP atual é ${ea} (o EMP cai a cada dezena de Humanidade perdida). A ficha usa ${ea}.`
      );
    if (emp * 10 - soma !== resumo.hum)
      avisos.push(
        `Humanidade ${resumo.hum} de ${emp * 10}: o cyberware reconhecido soma ${soma} de perda; a diferença (` +
          `${emp * 10 - soma - resumo.hum > 0 ? '−' : '+'}${Math.abs(emp * 10 - soma - resumo.hum)}) fica no saldo de Humanidade da aba Cyberware.`
      );
  }
  const sem = resumo.cyber.filter(y => !y.k).map(y => y.n);
  if (sem.length) avisos.push('Cyberware fora do catálogo (entra sem perda de Humanidade, ajuste se precisar): ' + sem.join(', ') + '.');
  const sn = resumo.perE.filter(e => !e.d && e.k !== 'artes_marciais').map(e => (cpPericiaDe(e.k) || [0, e.k])[1] + ' ' + e.nv);
  if (sn.length) avisos.push('Perícia sem nome na folha (escreva qual é na ficha): ' + sn.join(', ') + '.');
  const sa = resumo.armas.filter(a => !a.per).map(a => a.n);
  if (sa.length) avisos.push('Arma sem perícia reconhecida (escolha na aba Equipamento): ' + sa.join(', ') + '.');
  return avisos;
}
function cpImportaResumo(resumo) {
  const li = (t, v) => (v ? `<li><b>${t}</b> ${v}</li>` : ''),
    arm = Object.entries(resumo.armad)
      .map(([p, a]) => (p === 'cabeca' ? 'cabeça: ' : 'corpo: ') + esc(a.n || '') + ' (PB ' + a.pb + ')')
      .join(' · '),
    quantos = Object.keys(resumo.fluxo).length,
    ne = resumo.equip ? resumo.equip.split('\n').length : 0,
    A = cpImportaAvisos(resumo);
  return (
    `<ul class="cpiex">` +
    li('Armas', resumo.armas.map(a => esc(a.n) + (a.dano ? ' ' + esc(a.dano) : '')).join(' · ')) +
    `${li('Armadura', arm)}${li('Cyberware', resumo.cyber.map(y => esc(y.n)).join(' · '))}` +
    li('Equipamento', ne ? ne + ' ite' + (ne === 1 ? 'm' : 'ns') : '') +
    `\n ` +
    li('Fluxovida', quantos ? quantos + ' resposta' + (quantos === 1 ? '' : 's') : '') +
    li(
      'Recursos',
      [resumo.eb ? resumo.eb + ' eb' : '', resumo.pm ? resumo.pm + ' PM' : '', resumo.casa ? esc(resumo.casa) : '', resumo.vida ? esc(resumo.vida) : '']
        .filter(Boolean)
        .join(' · ')
    ) +
    `${li('Humanidade', resumo.hum != null ? resumo.hum : '')}</ul>\n ` +
    (A.length ? `<div class="info cpiav">${A.map(a => `<p>${esc(a)}</p>`).join('')}</div>` : '')
  );
}
function cpPdfTela() {
  const resumo = telaDeImportar.R,
    faltaAt = CP_ATRIBUTOS.filter(k => resumo.at[k] == null),
    quantasPericias = Object.keys(resumo.per).length + resumo.perE.length;
  abreJanela(
    `<div class="pimp"><h3>Conferir a ficha</h3><p class="mute" style="margin:0 0 10px">Confira o que o site leu. ` +
      (faltaAt.length ? 'Os atributos em destaque não foram achados: preencha.' : 'Todos os atributos foram achados.') +
      `</p>\n <div class="cpof"><label>Nome<input id="cpi-nome" value="${esc(resumo.nome || '')}"></label><label>Papel` +
      `<select id="cpi-papel"><option value="">— escolher —</option>` +
      Object.entries(CPR.PAPEIS)
        .map(([k, p]) => `<option value="${k}"${resumo.papel === k ? ' selected' : ''}>${esc(p.n)}</option>`)
        .join('') +
      `</select></label><label>Habilidade do Papel` +
      `<input id="cpi-hab" type="number" min="1" max="10" value="${resumo.hab || 4}"></label></div>\n <div class="cpiat">` +
      CPR.AT.map(
        ([k, s]) =>
          `<label class="${resumo.at[k] == null ? 'piq' : ''}">${s}` +
          `<input id="cpi-${k}" type="number" min="1" max="10" inputmode="numeric" value="${resumo.at[k] || ''}"></label>`
      ).join('') +
      `</div>\n <p style="margin:12px 0 4px"><b>${quantasPericias} perícia${quantasPericias === 1 ? '' : 's'} lida${quantasPericias === 1 ? '' : 's'}</b></p>` +
      `<p class="mute cpiper">` +
      ([
        ...Object.entries(resumo.per).map(([k, v]) => (cpPericiaDe(k) || [0, k])[1] + ' ' + v),
        ...resumo.perE.map(e => (cpPericiaDe(e.k) || [0, e.k])[1] + (e.d ? ' (' + esc(e.d) + ')' : '') + ' ' + e.nv)
      ].join(' · ') || 'Nenhuma.') +
      `</p>\n ` +
      (resumo.molde
        ? cpImportaResumo(resumo)
        : resumo.notas
          ? '<p class="mute" style="font-size:13px">O resto do texto do PDF vai para as Notas da ficha.</p>'
          : '') +
      `\n <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="cpiCria">Criar ficha</button></div></div>`
  );
}

Object.assign(act, {
  cpiCria() {
    const resumo = telaDeImportar.R;
    if (!resumo) return;
    const at = {};
    CP_ATRIBUTOS.forEach(k => {
      const v = +($('#cpi-' + k) || {}).value || resumo.at[k] || 5;
      at[k] = Math.max(1, Math.min(10, v));
    });
    const perE = resumo.perE.filter(e => e.k === 'idioma' || e.k === 'esp_local').length
      ? resumo.perE
      : [{ k: 'idioma', d: 'Linguagem das Ruas', nv: 2 }, { k: 'esp_local', d: 'Sua casa', nv: 2 }, ...resumo.perE];
    const cp = {
      at,
      papel: $('#cpi-papel').value,
      hab: Math.max(0, Math.min(10, +$('#cpi-hab').value || 4)),
      per: { ...resumo.per },
      perE,
      notas: resumo.molde ? resumo.notas : resumo.notas ? 'Importado do PDF:\n' + resumo.notas : ''
    };
    if (resumo.molde) {
      Object.assign(cp, {
        armas: resumo.armas,
        armad: resumo.armad,
        cyber: resumo.cyber.map(({ k, ...y }) => y),
        equip: resumo.equip,
        eb: resumo.eb,
        pm: resumo.pm,
        rep: Math.min(10, resumo.rep),
        vida: resumo.vida,
        casa: resumo.casa,
        vicios: resumo.vicios,
        crit: resumo.crit,
        fluxo: resumo.fluxo,
        papelNt: resumo.papelNt,
        apar: resumo.apar,
        sorUsada: resumo.sorUsada || 0
      });
      if ([...resumo.armas.map(a => a.k), ...resumo.cyber.map(y => y.k)].some(k => (CPR.SRC || {})[k] === 'cemk')) cp.fontes = ['core', 'cemk'];
      cp.fluxo = { ...cpImportaPapelFluxo(cp.papel, resumo.papelNt), ...resumo.fluxo };
    }
    const ficha = arrumaFicha({ id: uid(), sis: 'cpr', nome: ($('#cpi-nome').value || '').trim() || 'Importado', cp });
    if (resumo.molde && resumo.hum != null) {
      ficha.cp.humOutro = cpCalcula(ficha).hum - resumo.hum;
      cpArrumaFicha(ficha);
    }
    if (resumo.pv != null) ficha.pv.atual = Math.min(cpCalcula(ficha).pv, resumo.pv);
    fechaJanela();
    salvaFicha(ficha);
    abreFicha(ficha.id);
  }
});

/* o que o resto do site usa deste módulo */
export { cpPdfAbre, telaDeImportar };
