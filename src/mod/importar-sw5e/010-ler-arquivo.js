/* ================= IMPORTAR FICHA DO SW5e.com =================
   Lê o arquivo .json que o criador de fichas do sw5e.com exporta (formato em src/types/rawCharacterTypes.ts do site, repositório público
   StarWars5e.Site). O arquivo guarda o que a pessoa escolheu, em inglês, e os ajustes feitos à mão ("tweaks"); os totais o site calcula.
   Nada aqui depende de uma lista de nomes: a chave de tudo no nosso catálogo é o nome em inglês com _ no lugar do resto
   ("Riposte (Improved)" → riposte_improved). O que não existe no catálogo entra como texto, nunca some. */
const ATRIBUTO_EM_INGLES = { Strength: 'for', Dexterity: 'des', Constitution: 'con', Intelligence: 'int', Wisdom: 'sab', Charisma: 'car' };
const PERICIA_EM_INGLES = {
  acrobatics: 'acro',
  animal_handling: 'ades',
  athletics: 'atle',
  deception: 'enga',
  insight: 'intu',
  intimidation: 'inti',
  investigation: 'inve',
  lore: 'hist',
  medicine: 'medi',
  nature: 'natu',
  perception: 'perc',
  performance: 'atua',
  persuasion: 'pers',
  piloting: 'reli',
  sleight_of_hand: 'pres',
  stealth: 'furt',
  survival: 'sobr',
  technology: 'arca'
};
const CLASSE_EM_INGLES = {
  berserker: 'sw_berserker',
  consular: 'sw_consular',
  engineer: 'sw_engenheiro',
  fighter: 'sw_guerreiro',
  guardian: 'sw_guardiao',
  monk: 'sw_monge',
  operative: 'sw_operativo',
  scholar: 'sw_erudito',
  scout: 'sw_batedor',
  sentinel: 'sw_sentinela'
};
const ALINHAMENTO_EM_INGLES = {
  lawful_light: 'Leal e da Luz',
  neutral_light: 'Neutro e da Luz',
  chaotic_light: 'Caótico e da Luz',
  lawful_balanced: 'Leal e Equilibrado',
  balanced_neutral: 'Neutro e Equilibrado',
  chaotic_balanced: 'Caótico e Equilibrado',
  lawful_dark: 'Leal e Sombrio',
  neutral_dark: 'Neutro e Sombrio',
  chaotic_dark: 'Caótico e Sombrio'
};
const IDIOMA_EM_INGLES = { galactic_basic: 'Básico Galáctico', huttese: 'Huttês' };
const DESCRICAO_EM_INGLES = {
  'Personality Traits': 'Personalidade',
  Ideal: 'Ideal',
  Bond: 'Vínculo',
  Flaw: 'Defeito',
  Gender: 'Gênero',
  'Place of Birth': 'Lugar de nascimento',
  Age: 'Idade',
  Height: 'Altura',
  Weight: 'Peso',
  Hair: 'Cabelo',
  Eyes: 'Olhos',
  Skin: 'Pele',
  Appearance: 'Aparência',
  Backstory: 'História'
};

const chaveDoNome = nome =>
  String(nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
const listaDe = valor => (Array.isArray(valor) ? valor : []);
const numeroDe = (valor, padrao = 0) => (Number.isFinite(+valor) && valor !== '' && valor !== null ? +valor : padrao);
const textoDe = (valor, maximo = 6000) =>
  String(valor ?? '')
    .trim()
    .slice(0, maximo);
/* ajuste do site: { override } troca o valor, { bonus } soma */
const temAjuste = ajuste => !!ajuste && (Number.isFinite(ajuste.override) || !!numeroDe(ajuste.bonus));
const ajusta = (ajuste, valor) => (!ajuste ? valor : Number.isFinite(ajuste.override) ? ajuste.override : valor + numeroDe(ajuste.bonus));

/* ---- achar no catálogo ---- */
function classeDoArquivo(crua) {
  const c = CLASSE_EM_INGLES[chaveDoNome(crua.name)];
  if (!c || !CLASSES[c]) return null;
  const arquetipo = chaveDoNome(crua.archetype && crua.archetype.name);
  const subclasses = REGRAS_DND.SUB[c] || {};
  const sk = arquetipo ? Object.keys(subclasses).find(k => swChaveDoArquetipo(k) === arquetipo) || '' : '';
  return {
    c,
    n: Math.max(1, Math.min(20, numeroDe(crua.levels, 1))),
    sk,
    sub: sk ? nomeDaSubclasse(c, sk, '') : textoDe(crua.archetype && crua.archetype.name, 80)
  };
}
/* talento com opções ("Weapon Supremacist" + "Blade Supremacy" no texto): a opção é outro talento, <pai>_<opção> */
function talentoDoArquivo(nome, texto = '') {
  const chave = 'sw5e_' + chaveDoNome(nome);
  if (TALENTOS_E_ITENS.T[chave]) return chave;
  const escrito = ' ' + chaveDoNome(nome + ' ' + texto).replace(/_/g, ' ') + ' ';
  return (
    Object.keys(TALENTOS_E_ITENS.T).find(k => {
      if (!k.startsWith(chave + '_') || chave === 'sw5e_') return false;
      const opcao = k.slice(chave.length + 1).replace(/_/g, ' ');
      return escrito.includes(` ${opcao} supremacy `) || escrito.includes(` ${opcao} focus `);
    }) || ''
  );
}
/* item aprimorado: a família tem um grau por raridade; sem saber qual, vale o mais simples */
function itemDoArquivo(nome, aprimorado) {
  const chave = chaveDoNome(nome);
  if (!chave) return '';
  const itens = TALENTOS_E_ITENS.I;
  const comGrau = prefixo => Object.keys(itens).filter(k => k.startsWith(prefixo + chave + '_') && /^\d$/.test(k.slice(prefixo.length + chave.length + 1)));
  const especial = [...comGrau('sw5e_ap_'), ...comGrau('sw5e_mod_')].sort()[0] || '';
  const comum = itens['sw5e_' + chave] ? 'sw5e_' + chave : '';
  return aprimorado ? especial || comum : comum || especial;
}
const poderDoArquivo = nome => (MAGIAS_DND.byId || {})['sw_' + chaveDoNome(nome)] || null;

/* é um arquivo do sw5e.com? */
const ehArquivoDoSw5e = arquivo =>
  !!arquivo && typeof arquivo === 'object' && !!arquivo.baseAbilityScores && !!arquivo.species && Array.isArray(arquivo.classes);
