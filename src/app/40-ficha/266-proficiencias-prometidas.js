/* ================= PERÍCIAS, FERRAMENTAS E IDIOMAS QUE SÓ ESTAVAM NO TEXTO =================
   Subclasses, classes, espécies e talentos de D&D que dão proficiência. Usa a mesma máquina das escolhas do SW5e (aplicaEscolhas, 130):
   o que é fixo entra sozinho na ficha e sai se a fonte sair; o que é "à escolha" vira um grupo no cartão Escolhas.
   O que a pessoa já tinha marcado à mão não muda nem é tirado (ficha.escAp guarda 0).

   Fontes: { fixo: ['pericia:perc', 'ferramenta:ferreiro', 'idioma:Gigante'], escolhas: [[quantas, lista]], nivel, quando(ficha) }
   - 'dobra:perc': proficiência ou, se já tiver, especialização; 'mestria:pers': proficiência e especialização juntas.
   - na lista de uma escolha entram também 'pericia:*', 'idioma:*' e 'ferramenta:Artesão' (o grupo inteiro de PROFS.FER).
   As perícias das espécies e as do Colégio e do Domínio do Conhecimento já vêm do assistente (30-telas/060) e não se repetem aqui. */
const daPericia = (...chaves) => chaves.map(k => 'pericia:' + k);
const emDobro = (...chaves) => chaves.map(k => 'dobra:' + k);
const daFerramenta = (...chaves) => chaves.map(k => 'ferramenta:' + k);
const daListaDaClasse = classe => daPericia(...((CLASSES[classe] || {}).sk || []));
const QUALQUER_PERICIA = ['pericia:*'];
const QUALQUER_IDIOMA = ['idioma:*'];
const QUALQUER_FERRAMENTA = daFerramenta('Artesão', 'Instrumentos', 'Jogos', 'Kits', 'Outras', 'Veículos');
const DE_ARTESAO = daFerramenta('Artesão');
/* armas à escolha: 'arma:*' é qualquer uma; 'arma:marcial', só as marciais. O treino sai de ficha.escAp (treinoDe, 10-nucleo/080) */
const daArma = (...nomes) => nomes.map(nome => 'arma:' + nome);
const QUALQUER_ARMA = daArma('*');
const ARMAS_DE_UMA_MAO = daArma(
  ...['Adaga', 'Azagaia', 'Bordão', 'Clava', 'Foice curta', 'Lança', 'Maça', 'Machadinha', 'Martelo leve'],
  ...MARCIAIS_DE_UMA_MAO.split(',')
);
const ARMA_OU_FERRAMENTA = [...QUALQUER_ARMA, ...QUALQUER_FERRAMENTA];
const TRANSE_DE_2024 = { escolhas: [[2, ARMA_OU_FERRAMENTA]], troca: 1 };

/* a chave vale para a de 2014 também: "na14_vida" é procurada como "na_vida" */
const PROFICIENCIAS_DA_SUBCLASSE = {
  /* bárbaro Totêmico de 2014, Aspecto da Besta com o Tigre */
  phb_totemico: {
    nivel: 6,
    nome: 'Aspecto do Tigre',
    quando: ({ esc }) => ((esc || {}).totem14 || []).includes('tigre6'),
    escolhas: [[2, daPericia('acro', 'atle', 'furt', 'sobr')]]
  },
  /* bardo e bruxo */
  na_comedia: { fixo: daPericia('atua', 'pers') },
  na_fortuna: { fixo: daPericia('pers'), escolhas: [[2, daFerramenta('Jogos')]] },
  na_quietude: { fixo: daPericia('enga', 'furt') },
  na_pavor: { fixo: daPericia('enga', 'inti') },
  na_virtuosismo: {
    escolhas: [
      [3, daFerramenta('Instrumentos')],
      [2, QUALQUER_IDIOMA]
    ]
  },
  exe_endecha: {
    escolhas: [
      [1, daPericia('hist', 'atua', 'arca', 'inti', 'pers')],
      [1, ['especializa:hist', 'especializa:atua']]
    ]
  },
  fr24_lua: { fixo: ['idioma:Druídico'], escolhas: [[1, daPericia('ades', 'intu', 'medi', 'natu', 'perc', 'sobr')]] },
  na_arcanjo: { fixo: daPericia('intu') },
  /* clérigo */
  xge_forja: { fixo: daFerramenta('ferreiro') },
  tce_ordem: { escolhas: [[1, daPericia('inti', 'pers')]] },
  tce_paz: { escolhas: [[1, daPericia('atua', 'intu', 'pers')]] },
  phb_conhecimento_clerigo: { escolhas: [[2, QUALQUER_IDIOMA]] },
  phb_natureza: { escolhas: [[1, daPericia('ades', 'natu', 'sobr')]] },
  scag_arcano: { fixo: daPericia('arca') },
  na_agua: { fixo: daPericia('atle') },
  na_ar: { fixo: daPericia('acro') },
  na_criacao: { escolhas: [[1, DE_ARTESAO]] },
  fr24_conhecimento24: {
    escolhas: [
      [1, DE_ARTESAO],
      [2, ['mestria:arca', 'mestria:hist', 'mestria:natu', 'mestria:reli']]
    ]
  },
  au24_arcano24: { escolhas: [[1, [...daPericia('arca'), ...daListaDaClasse('clerigo')]]] },
  /* druida e feiticeiro */
  na_infestacao: { fixo: daFerramenta('venenos') },
  na_vida: { fixo: daPericia('medi', 'sobr') },
  na_mundos: { fixo: daPericia('arca') },
  tdr_corrompido: { fixo: daPericia('inti') },
  uat_primevo: { fixo: daPericia('hist') },
  na_aberrante: { fixo: daPericia('intu') },
  na_mutavel: { fixo: daPericia('medi', 'sobr') },
  /* guerreiro */
  mestre: {
    escolhas: [
      [1, DE_ARTESAO],
      [1, daListaDaClasse('guerreiro')]
    ]
  },
  phb_mestre: { escolhas: [[1, DE_ARTESAO]] },
  xge_arqueiro: { escolhas: [[1, daPericia('arca', 'natu')]] },
  xge_cavaleiro: { escolhas: [[1, [...daPericia('ades', 'atua', 'hist', 'intu', 'pers'), ...QUALQUER_IDIOMA]]] },
  xge_samurai: { escolhas: [[1, [...daPericia('atua', 'hist', 'intu', 'pers'), ...QUALQUER_IDIOMA]]] },
  tce_runico: { fixo: [...daFerramenta('ferreiro'), 'idioma:Gigante'] },
  yan_wuju: { escolhas: [[1, daPericia('acro', 'furt', 'intu', 'perc')]] },
  scag_purpura: { nivel: 7, fixo: ['mestria:pers'] },
  na_atirador: { nivel: 7, fixo: daPericia('acro') },
  na_kensai: { nivel: 7, escolhas: [[2, DE_ARTESAO]] },
  na_correntes: { nivel: 10, fixo: daFerramenta('ferreiro') },
  crm_pistoleiro: { fixo: daFerramenta('funileiro') },
  fr24_estandarte: {
    escolhas: [
      [1, daPericia('atua', 'inti', 'intu', 'pers')],
      [1, QUALQUER_IDIOMA]
    ]
  },
  au24_arqueiro24: { escolhas: [[2, [...daPericia('arca', 'natu'), ...daListaDaClasse('guerreiro')]]] },
  fan_renegado: { escolhas: [[2, daPericia('enga', 'pers', 'pres')]] },
  /* ladino */
  assassino: { fixo: daFerramenta('disfarce', 'venenos') },
  phb_assassino: { fixo: daFerramenta('disfarce', 'venenos') },
  xge_mentor: {
    fixo: daFerramenta('disfarce', 'falsificacao'),
    escolhas: [
      [1, daFerramenta('Jogos')],
      [2, QUALQUER_IDIOMA]
    ]
  },
  tce_fantasma: { escolhas: [[1, [...QUALQUER_PERICIA, ...QUALQUER_FERRAMENTA]]], troca: 1 },
  rv24_fantasma24: { escolhas: [[1, [...QUALQUER_PERICIA, ...QUALQUER_FERRAMENTA]]], troca: 1 },
  na_face: { fixo: daPericia('inti') },
  na_mimetizador: { fixo: daPericia('enga', 'intu') },
  /* mago */
  tce_cantante: { fixo: daPericia('atua'), escolhas: [[1, ARMAS_DE_UMA_MAO]] },
  na_espada: { escolhas: [[1, daArma('marcial')]] },
  fr24_cantante24: { escolhas: [[1, daPericia('acro', 'atle', 'atua', 'pers')]] },
  au24_encantador24: { escolhas: [[1, daPericia('enga', 'inti', 'pers')]] },
  na_arquearia: { fixo: daPericia('perc') },
  na_demonologia: { fixo: daPericia('pers', 'enga') },
  na_alquimia: { fixo: daFerramenta('alquimista') },
  na_automatos: { fixo: daFerramenta('coureiro', 'entalhador', 'ferreiro', 'funileiro') },
  na_planar: { fixo: daPericia('arca') },
  na_teurgia: { fixo: daPericia('reli') },
  /* monge, paladino e patrulheiro */
  misericordia: { fixo: [...daPericia('intu', 'medi'), ...daFerramenta('herbalismo')] },
  tce_misericordia: { fixo: [...daPericia('intu', 'medi'), ...daFerramenta('herbalismo')] },
  xge_bebado: { fixo: [...daPericia('atua'), ...daFerramenta('cervejeiro')] },
  xge_kensei: { escolhas: [[1, daFerramenta('caligrafo', 'pintor')]] },
  na_ninjutsu: { fixo: daFerramenta('venenos') },
  ftd_dragao: { escolhas: [[1, QUALQUER_IDIOMA]] },
  ww24_cervejas: { fixo: daFerramenta('cervejeiro'), escolhas: [[1, [...daPericia('atua'), ...daListaDaClasse('monge')]]] },
  tdr_cobalto: {
    nivel: 6,
    escolhas: [
      [1, QUALQUER_IDIOMA],
      [1, emDobro('arca', 'hist', 'inve', 'natu', 'reli')]
    ]
  },
  fr24_genios: { escolhas: [[1, daPericia('acro', 'atua', 'inti', 'pers')]] },
  feerico: { escolhas: [[1, daPericia('atua', 'enga', 'pers')]] },
  tce_feerico: { escolhas: [[1, daPericia('atua', 'enga', 'pers')]] },
  na_urbano: { fixo: daPericia('pers') },
  /* artífice e classes de fãs */
  tce_alquimista: { fixo: daFerramenta('alquimista') },
  tce_armeiro: { fixo: daFerramenta('ferreiro') },
  tce_artilheiro: { fixo: daFerramenta('entalhador') },
  tce_ferreiro: { fixo: daFerramenta('ferreiro') },
  ef24_alquimista: { fixo: daFerramenta('alquimista', 'herbalismo') },
  ef24_armeiro: { fixo: daFerramenta('ferreiro') },
  ef24_artilheiro: { fixo: daFerramenta('entalhador') },
  ef24_ferreiro: { fixo: daFerramenta('ferreiro') },
  ef24_cartografo: { fixo: daFerramenta('caligrafo', 'cartografo') },
  rv24_reanimador: { fixo: daFerramenta('alquimista') },
  exe_forja: { fixo: daFerramenta('ferreiro') },
  cz_cervejeiro: { fixo: daFerramenta('cervejeiro') },
  sc_medico: { fixo: [...daPericia('medi', 'natu'), ...daFerramenta('alquimista')] },
  sc_politico: { escolhas: [[1, QUALQUER_IDIOMA]] },
  mi_desperto: { escolhas: [[2, daPericia('ades', 'enga', 'intu', 'inti', 'inve', 'perc', 'pers')]] },
  mi_wujen: { escolhas: [[2, daPericia('ades', 'arca', 'hist', 'intu', 'medi', 'natu', 'perc', 'reli', 'sobr')]] },
  mi_nomade: { escolhas: [[2, [...QUALQUER_PERICIA, ...QUALQUER_FERRAMENTA, ...QUALQUER_IDIOMA]]], troca: 1 }
};
/* da classe em si, por edição */
const PROFICIENCIAS_DA_CLASSE = {
  2024: {
    barbaro: { nivel: 3, nome: 'Conhecimento Primitivo', escolhas: [[1, daListaDaClasse('barbaro')]] },
    patrulheiro: { nivel: 2, nome: 'Explorador Hábil', escolhas: [[2, QUALQUER_IDIOMA]] }
  },
  2014: {}
};
const FERRAMENTA_ANA = { escolhas: [[1, daFerramenta('ferreiro', 'cervejeiro', 'pedreiro')]] };
const PROFICIENCIAS_DA_ESPECIE = {
  2024: {
    forjado24: { escolhas: [[1, QUALQUER_FERRAMENTA]] },
    eladrin: TRANSE_DE_2024,
    elfo_marinho: TRANSE_DE_2024,
    shadar_kai: TRANSE_DE_2024,
    githyanki: {
      escolhas: [
        [1, QUALQUER_PERICIA],
        [1, ARMA_OU_FERRAMENTA]
      ],
      troca: 1
    },
    kalashtar24: { escolhas: [[1, QUALQUER_PERICIA]], troca: 1 },
    mecagnomo: { escolhas: [[2, QUALQUER_FERRAMENTA]] }
  },
  2014: {
    anao_colina: FERRAMENTA_ANA,
    anao_montanha: FERRAMENTA_ANA,
    duergar: FERRAMENTA_ANA,
    anao_kaladesh: { escolhas: [[2, DE_ARTESAO]] },
    forjado: { escolhas: [[1, QUALQUER_FERRAMENTA]] },
    githyanki: { escolhas: [[1, [...QUALQUER_PERICIA, ...QUALQUER_FERRAMENTA]]] },
    gnomo_rochas: { fixo: daFerramenta('funileiro') }
  },
  /* iguais nas duas edições */
  ambas: {
    autognomo: { escolhas: [[2, QUALQUER_FERRAMENTA]] },
    elfo_astral: {
      escolhas: [
        [1, QUALQUER_PERICIA],
        [1, ARMA_OU_FERRAMENTA]
      ],
      troca: 1
    },
    merfolk_ula: { fixo: daFerramenta('navegador') },
    naga: { fixo: daFerramenta('venenos') },
    satiro: { escolhas: [[1, daFerramenta('Instrumentos')]] },
    vedalken: { escolhas: [[1, QUALQUER_FERRAMENTA]] }
  }
};
/* as perícias de escolha dos talentos já são pedidas ao pegar o talento (esc e skFix no catálogo) */
const PROFICIENCIAS_DO_TALENTO = {
  artifice: { escolhas: [[3, DE_ARTESAO]] },
  chef: { fixo: daFerramenta('cozinheiro') },
  envenenador: { fixo: daFerramenta('venenos') },
  fr_dragao: { fixo: ['idioma:Dracônico'] },
  linguista14: { escolhas: [[3, QUALQUER_IDIOMA]] },
  md_percepcao: { fixo: emDobro('perc') },
  mestrearmas14: { escolhas: [[4, QUALQUER_ARMA]] },
  mente: { escolhas: [[1, emDobro('arca', 'hist', 'inve', 'natu', 'reli')]] },
  musico: { escolhas: [[3, daFerramenta('Instrumentos')]] },
  observador: { escolhas: [[1, emDobro('intu', 'inve', 'perc')]] },
  pp_elisio: { escolhas: [[2, QUALQUER_IDIOMA]] },
  pp_feerico: { fixo: ['idioma:Silvestre'] },
  rvg_eco: { escolhas: [[1, QUALQUER_IDIOMA]] },
  rvg_simbiose: { escolhas: [[1, QUALQUER_IDIOMA]] },
  t_iniciado_artifice: { escolhas: [[1, DE_ARTESAO]] },
  uat_amigo: { fixo: emDobro('enga', 'pers') },
  uat_espinhos: { fixo: emDobro('inti') },
  x_prodigio: {
    escolhas: [
      [1, QUALQUER_FERRAMENTA],
      [1, QUALQUER_IDIOMA]
    ]
  },
  x_teleporte_feerico: { fixo: ['idioma:Silvestre'] }
};

/* ---- as fontes que a ficha tem agora: [id, promessa] ---- */
const edicaoDaFicha = ({ sis }) => (sis === '2014' ? '2014' : '2024');
/* a chave da tabela para esta subclasse, ou '' */
function chaveDaPromessa(classe, sk) {
  const chave = String(sk || '').replace(/^([a-z]+)14_/, '$1_');
  return [chave + '_' + classe, chave].find(k => PROFICIENCIAS_DA_SUBCLASSE[k]) || '';
}
function promessasDaFicha(ficha) {
  const edicao = edicaoDaFicha(ficha);
  const achadas = [];
  const junta = (id, promessa, nivel) =>
    promessa && nivel >= (promessa.nivel || 1) && (!promessa.quando || promessa.quando(ficha)) && achadas.push([id, promessa]);
  (ficha.classes || []).forEach(({ c: classe, n, sk }) => {
    const chave = chaveDaPromessa(classe, sk);
    junta('cls' + edicao + '_' + classe, PROFICIENCIAS_DA_CLASSE[edicao][classe], +n);
    junta('sub_' + chave, PROFICIENCIAS_DA_SUBCLASSE[chave], +n);
  });
  const { especie } = ficha;
  junta('esp' + edicao + '_' + especie, PROFICIENCIAS_DA_ESPECIE[edicao][especie], 1);
  junta('esp_' + especie, PROFICIENCIAS_DA_ESPECIE.ambas[especie], 1);
  (ficha.tl || []).forEach(({ k }) => {
    const chave = String(k || '').replace(/_14$/, '');
    junta('tal_' + chave, PROFICIENCIAS_DO_TALENTO[chave], 1);
  });
  return achadas;
}
const fixasDasPromessas = ficha => promessasDaFicha(ficha).flatMap(([, { fixo = [] }]) => fixo);

/* ---- as escolhas, como grupos de window.ESC ---- */
function opcaoDaPromessa(item) {
  const [tipo, chave] = [item.slice(0, item.indexOf(':')), item.slice(item.indexOf(':') + 1)];
  const nome = tipo === 'ferramenta' ? (PROFS.FN[chave] || [0, chave])[1] : tipo === 'idioma' || tipo === 'arma' ? chave : NOME_DA_PERICIA[chave];
  const texto = {
    pericia: 'Perícia: proficiência.',
    dobra: 'Perícia: proficiência ou, se já tiver, especialização.',
    mestria: 'Perícia: proficiência e especialização.',
    especializa: 'Especialização: dobra a proficiência.',
    ferramenta: 'Ferramenta: proficiência.',
    idioma: 'Idioma.',
    arma: 'Arma: proficiência.'
  }[tipo];
  const impede = tipo === 'especializa' ? { impede: ficha => ((ficha.skills || {})[chave] ? '' : 'precisa ser proficiente') } : {};
  return [item, nome, 1, texto, { apl: [tipo, chave], ...impede }];
}
function abreListaDaPromessa(lista) {
  const itens = lista.flatMap(item => {
    const chave = item.slice(item.indexOf(':') + 1);
    if (item === 'pericia:*') return daPericia(...PERICIAS.map(([k]) => k));
    if (item === 'idioma:*') return [...IDIOMAS_DND.comuns, ...IDIOMAS_DND.raros].filter(n => n !== 'Comum').map(n => 'idioma:' + n);
    if (item === 'arma:*') return daArma(...Object.keys(PROFS.MAEST));
    if (item === 'arma:marcial') return daArma(...Object.keys(PROFS.MAEST).filter(nome => !ARMAS_SIMPLES.includes(nome)));
    if (item.startsWith('ferramenta:') && !PROFS.FN[chave]) return daFerramenta(...ferramentasDoGrupo(chave).map(([k]) => k));
    return [item];
  });
  return [...new Set(itens)].map(opcaoDaPromessa);
}
function nomeDoTipo(lista) {
  const tipos = new Set(lista.map(item => (/^(ferramenta|idioma|arma)/.exec(item) || ['perícia'])[0]));
  return [...tipos].join(' ou ');
}
function registraGruposDasPromessas(prefixo, tabela, nomeDaFonte) {
  for (const chave in tabela) {
    const promessa = tabela[chave];
    (promessa.escolhas || []).forEach(([quantas, lista], i) => {
      const id = prefixo + chave;
      ESC.G.push({
        id: 'pm_' + id + (i ? '_' + i : ''),
        v: '*',
        promessa: 1,
        get n() {
          return (promessa.nome || nomeDaFonte(chave)) + ': ' + nomeDoTipo(lista);
        },
        dica: (promessa.troca ? 'Pode trocar a cada descanso longo. ' : '') + 'Se já tinha marcado à mão, escolha a mesma: nada muda na ficha.',
        quantas: ficha => (promessasDaFicha(ficha).some(([minha]) => minha === id) ? quantas : 0),
        get o() {
          return (this.prontas = this.prontas || abreListaDaPromessa(lista));
        }
      });
    });
  }
}
function nomeDaSubclasseDaPromessa(chave) {
  for (const classe in REGRAS_DND.SUB)
    for (const sk of [chave, chave.replace('_', '14_'), chave.replace(/^phb_(.*?)(_clerigo)?$/, 'phb14_$1')])
      if (REGRAS_DND.SUB[classe][sk] && chaveDaPromessa(classe, sk) === chave) return REGRAS_DND.SUB[classe][sk].n;
  return chave;
}
const nomeDaEspecieDaPromessa = chave => (ESPECIES[chave] || PHB_2014.RACAS[chave] || { n: chave }).n;
registraGruposDasPromessas('sub_', PROFICIENCIAS_DA_SUBCLASSE, nomeDaSubclasseDaPromessa);
['2014', '2024'].forEach(edicao => {
  registraGruposDasPromessas('cls' + edicao + '_', PROFICIENCIAS_DA_CLASSE[edicao], chave => CLASSES[chave].n);
  registraGruposDasPromessas('esp' + edicao + '_', PROFICIENCIAS_DA_ESPECIE[edicao], nomeDaEspecieDaPromessa);
});
registraGruposDasPromessas('esp_', PROFICIENCIAS_DA_ESPECIE.ambas, nomeDaEspecieDaPromessa);
registraGruposDasPromessas('tal_', PROFICIENCIAS_DO_TALENTO, chave => (TALENTOS_E_ITENS.T[chave] || { n: chave }).n);

/* ---- perícia com especialização: poe devolve 1 (não tinha nada) ou 2 (já era proficiente), e tira desfaz só isso ---- */
const subirPericia = (ficha, k, para) => {
  const antes = +ficha.skills[k] || 0;
  if (antes >= para) return 0;
  ficha.skills[k] = para;
  return antes ? 2 : 1;
};
const descePericia = (ficha, k, valor) => {
  if (valor === 2) ficha.skills[k] = 1;
  else delete ficha.skills[k];
};
Object.assign(APLICA_ESCOLHA, {
  dobra: { poe: (ficha, k) => subirPericia(ficha, k, ficha.skills[k] ? 2 : 1), tira: descePericia },
  mestria: { poe: (ficha, k) => subirPericia(ficha, k, 2), tira: descePericia },
  especializa: { poe: (ficha, k) => subirPericia(ficha, k, 2), tira: descePericia }
});

/* ---- idiomas das espécies de 2014: entram no assistente (idi = sabe; idiX = quantos escolhe) ---- */
const IDIOMAS_DAS_ESPECIES = [
  [['Anão'], 0, 'anao_colina anao_montanha anao_kaladesh marca_guarda'],
  [['Élfico'], 0, 'elfo_floresta elfo_drow eladrin elfo_marinho shadar_kai marca_sombra elfo_palido elfo_bishtahar elfo_tajuru elfo_juraga elfo_muldaya'],
  [['Élfico'], 1, 'elfo_alto elfo_vahadar meio_elfo meio_elfo_aquatico meio_elfo_heranca meio_elfo_ligeiro marca_deteccao marca_tempestade'],
  [['Élfico', 'Primordial'], 0, 'elfo_avariel'],
  [['Élfico', 'Silvestre'], 0, 'elfo_grugach'],
  [['Halfling'], 0, 'halfling_pesleves halfling_robusto halfling_fantasmagorico halfling_lotusden marca_cura marca_hospitalidade'],
  [['Gnômico'], 0, 'gnomo_floresta gnomo_rochas marca_escrita'],
  [['Gnômico', 'Primordial', 'Dialeto Subterrâneo'], 0, 'gnomo_profundo'],
  [['Anão', 'Dialeto Subterrâneo'], 0, 'duergar'],
  [['Orc'], 0, 'meio_orc orc14 orc_ixalan'],
  [['Goblin'], 0, 'goblin bugbear hobgoblin goblin_dankwood goblin_ixalan goblin_zendikar marca_localizacao'],
  [['Goblin'], 1, 'verdan'],
  [['Dracônico'], 0, 'draconato draconato_draconblood draconato_ravenita povo_lagarto kobold viashino'],
  [['Infernal'], 0, 'tiefling'],
  [['Abissal'], 0, 'tiefling_abissal'],
  [['Abissal', 'Dracônico'], 0, 'yuanti'],
  [['Celestial'], 0, 'aasimar_protetor aasimar_flagelo aasimar_caido'],
  [['Gigante'], 0, 'golias14'],
  [['Élfico', 'Gigante'], 0, 'firbolg'],
  [['Primordial'], 0, 'tritao genasi_ar genasi_terra genasi_fogo genasi_agua kenku tortuga locathah'],
  [['Silvestre'], 0, 'satiro centauro'],
  [['Gith'], 1, 'githyanki'],
  [['Gith'], 0, 'githzerai'],
  [['Aarakocra', 'Primordial'], 0, 'aarakocra'],
  [['Leonino'], 0, 'leonino'],
  [['Grung'], 0, 'grung'],
  [['Minotauro'], 0, 'minotauro'],
  [['Loxodonte'], 0, 'loxodonte'],
  [['Vedalken'], 1, 'vedalken'],
  [['Quori'], 1, 'kalashtar'],
  [['Naga'], 0, 'naga'],
  [['Sirena'], 0, 'siren'],
  [['Aven'], 0, 'aven_ibis aven_falcao'],
  [['Khenra'], 0, 'khenra'],
  [['Merfolk'], 1, 'merfolk_verde merfolk_azul merfolk_emeria merfolk_ula merfolk_cosi'],
  [['Vampiro'], 0, 'vampiro_ixalan vampiro_zendikar'],
  [['Keldon'], 0, 'humano_keldon'],
  [[], 2, 'metamorfo aetherborn'],
  [
    [],
    1,
    'humano humano_var tabaxi dhampir sangue_bruxo renascido fada harengon corujideo hibrido_simic forjado marca_trato marca_criacao marca_passagem marca_sentinela' +
      ' kender elfo_astral autognomo giff hadozee plasmoide thrikreen humano_kessig humano_nephalia humano_stensia'
  ]
];
IDIOMAS_DAS_ESPECIES.forEach(([sabe, escolhe, especies]) =>
  especies.split(' ').forEach(chave => {
    const especie = PHB_2014.RACAS[chave];
    if (especie) Object.assign(especie, { idi: sabe, idiX: escolhe });
  })
);
Object.keys(PHB_2014.RACAS)
  .filter(chave => /^tiefling_/.test(chave) && !PHB_2014.RACAS[chave].idi)
  .forEach(chave => (PHB_2014.RACAS[chave].idi = ['Infernal']));
