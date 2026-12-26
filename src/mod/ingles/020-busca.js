/* nomes em inglês de espécies que só a busca usa (não o leitor de PDF): versões de 2024 com o mesmo nome da de 2014 e variantes que,
   na tabela do PDF, roubariam o nome da espécie principal ("half-elf", "changeling"). Raças conferidas em 25/12: linhagens de tiefling,
   marcas de dragão, Plane Shift, Costa da Espada, Eberron e Ravenloft de 2024 e Warcraft. */
const ESPECIES_SO_DA_BUSCA =
  'baalzebul tiefling=tiefling_baalzebul|dispater tiefling=tiefling_dispater|fierna tiefling=tiefling_fierna|glasya tiefling=tiefling_glasya|' +
  'levistus tiefling=tiefling_levistus|mammon tiefling=tiefling_mamon|mephistopheles tiefling=tiefling_mefistofeles|zariel tiefling=tiefling_zariel|' +
  "devil's tongue tiefling=tiefling_lingua|hellfire tiefling=tiefling_chamas|winged tiefling=tiefling_alado|feral tiefling=tiefling_legado_feral|" +
  "feral tiefling devil's tongue=tiefling_lingua_feral|feral tiefling hellfire=tiefling_chamas_feral|feral tiefling winged=tiefling_alado_feral|" +
  'abyssal tiefling=tiefling_abissal|mark of detection half-elf=marca_deteccao|mark of storm half-elf=marca_tempestade|mark of finding=marca_localizacao|' +
  'mark of handling human=marca_trato|mark of making human=marca_criacao|mark of passage human=marca_passagem|mark of sentinel human=marca_sentinela|' +
  'mark of healing halfling=marca_cura|mark of hospitality halfling=marca_hospitalidade|mark of scribing gnome=marca_escrita|mark of shadow elf=marca_sombra|' +
  'mark of warding dwarf=marca_guarda|ghostwise halfling=halfling_fantasmagorico|aquatic half-elf=meio_elfo_aquatico|half-elf=meio_elfo_heranca|' +
  'half-elf=meio_elfo_ligeiro|ibis-headed aven=aven_ibis|hawk-headed aven=aven_falcao|kor=kor|green merfolk=merfolk_verde|blue merfolk=merfolk_azul|' +
  'emeria merfolk=merfolk_emeria|ula merfolk=merfolk_ula|cosi merfolk=merfolk_cosi|ixalan vampire=vampiro_ixalan|zendikar vampire=vampiro_zendikar|' +
  'kaladesh dwarf=anao_kaladesh|ixalan orc=orc_ixalan|dankwood goblin=goblin_dankwood|ixalan goblin=goblin_ixalan|zendikar goblin=goblin_zendikar|' +
  'kessig human=humano_kessig|nephalia human=humano_nephalia|stensia human=humano_stensia|keldon human=humano_keldon|bishtahar elf=elfo_bishtahar|' +
  'tirahar elf=elfo_bishtahar|vahadar elf=elfo_vahadar|tajuru elf=elfo_tajuru|joraga elf=elfo_juraga|mul daya elf=elfo_muldaya|avariel=elfo_avariel|' +
  'grugach=elfo_grugach|revenant=revenant_humano|revenant=revenant_draconato|changeling=metamorfo24|warforged=forjado24|khoravar=khoravar|' +
  'kalashtar=kalashtar24|hexblood=sangue_bruxo24|reborn=renascido24|dhampir=dhampir24|beasthide shifter=transmorfo24_besta|' +
  'longtooth shifter=transmorfo24_presas|swiftstride shifter=transmorfo24_passos|wildhunt shifter=transmorfo24_caca|' +
  'goliath=golias14|krokul=draenei_krokul|lightforged draenei=draenei_forjadoluz|man’ari eredar=draenei_manari|tauren=tauren_mulgore|' +
  'highmountain tauren=tauren_altamontanha|taunka=tauren_taunka|amani troll=troll_amani|darkspear troll=troll_lancanegra|zandalari troll=troll_zandalari|' +
  'earthen=terrano|blood elf=elfo_ww_sangue|high elf=elfo_ww_alto|night elf=elfo_ww_noturno|nightborne=elfo_ww_filho|void elf=elfo_ww_caotico|' +
  'forsaken=renegado|gnome=gnomo_ww|mechagnome=mecagnomo|goblin=goblin_ww|' +
  'faerie=fada_lorwyn|lorwyn faerie=fada_lorwyn|faerie=fada_umbramoor|shadowmoor faerie=fada_umbramoor|lorwyn changeling=metamorfo_lorwyn';
/* ---- o caminho inverso, para as buscas: chave do site → nomes em inglês ----
   Uma chave pode ter vários nomes (gloom stalker; half-elf e half elf): a busca usa todos, o Tomo mostra o primeiro. */
const juntaPorChave = (pares, prefixo = '') => {
  const nomes = {};
  for (const [ingles, chave] of pares) {
    if (!/^[a-z0-9 '’-]+$/.test(ingles) || !chave) continue; // a tabela também tem apelidos em português ("viajante=andarilho")
    (nomes[prefixo + chave] = nomes[prefixo + chave] || []).push(ingles);
  }
  return nomes;
};
const paresDoTexto = texto => Object.entries(tabelaDeNomes(texto));
/* o primeiro nome é o que aparece no site: o do livro (011 e 012) ou, sem ele, o do leitor de PDF (010); os outros são apelidos da busca */
function especiesEmIngles() {
  const doLivro = { ...ESPECIES_SW_EM_INGLES, ...nomesPorLinha(RACAS_EM_INGLES) };
  const apelidos = juntaPorChave([...paresDoTexto(PI_ESPECIE), ...paresDoTexto(ESPECIES_SO_DA_BUSCA)]);
  const nomes = { ...apelidos };
  for (const [chave, nome] of Object.entries(doLivro)) nomes[chave] = [nome, ...(apelidos[chave] || []).filter(x => x !== nome.toLowerCase())];
  return nomes;
}
const umNomePorChave = tabela => Object.fromEntries(Object.entries(tabela).map(([chave, nome]) => [chave, [nome]]));
function indiceEmIngles() {
  const talentos = juntaPorChave(Object.entries(PI_TALENTO));
  // os talentos de 2014 têm chave própria (taverna14...), com o mesmo nome em inglês
  for (const [de2024, de2014] of Object.entries(PI_T14)) if (talentos[de2024]) talentos[de2014] = talentos[de2024];
  const subclasses = {};
  for (const [classe, texto] of Object.entries(PI_SUB)) Object.assign(subclasses, juntaPorChave(paresDoTexto(texto), classe + '/'));
  const doLivro = texto => umNomePorChave(nomesPorLinha(texto));
  return {
    classe: juntaPorChave(Object.entries(CLASSES_NO_PDF)),
    subclasse: { ...subclasses, ...doLivro(SUBCLASSES_EM_INGLES) },
    especie: especiesEmIngles(),
    antecedente: { ...juntaPorChave(paresDoTexto(PI_ANTECEDENTE)), ...doLivro(ANTECEDENTES_EM_INGLES) },
    talento: { ...talentos, ...doLivro(TALENTOS_EM_INGLES) }
  };
}
let INDICE_EM_INGLES = null;
/* as tabelas do leitor de PDF são em minúsculas; quem já vem com maiúscula (011, 012) fica como está: "Mark of Storm" */
const maiusculas = nome => (nome !== nome.toLowerCase() ? nome : nome.replace(/(^|[\s-])([a-z])/g, (_, antes, letra) => antes + letra.toUpperCase()));
/* livros de fãs cujas subclasses não são as dos livros oficiais, mesmo com chave parecida (na_mente não é a Mente Aberrante) */
const SEM_NOME_CONFIRMADO = /^(na|nj|xm|pi|cd|ee2|cz|sc|br|ar|yan|dd24|ww24)(14)?_/;
/* A mesma coisa pode ter várias chaves: a do livro (xge_arauto), a de 2014 (xge14_arauto, alerta14, x_prodigio_14) e a de 2024 (sepultura24).
   Procura a chave exata e, sem ela, vai tirando essas marcas. */
function nomesDaChave(tabela, tipo, chave) {
  if (tabela[chave]) return tabela[chave];
  if (tipo === 'talento') return tabela[String(chave).replace(/_?14$/, '')] || [];
  if (tipo !== 'subclasse') return [];
  const [classe, sub = ''] = String(chave).split('/');
  if (tabela[classe + '/' + sub.replace(/^([a-z]+)14_/, '$1_')]) return tabela[classe + '/' + sub.replace(/^([a-z]+)14_/, '$1_')];
  if (SEM_NOME_CONFIRMADO.test(sub)) return [];
  const semLivro = sub.replace(/^[a-z]{2,4}\d*_/, '');
  return tabela[classe + '/' + semLivro] || tabela[classe + '/' + semLivro.replace(/24$/, '')] || [];
}
/* tipo: classe, subclasse ('classe/sk'), especie, antecedente, talento ou caracteristica (pelo nome). todos: todos os nomes (para buscar); sem ele, o principal */
function emInglesDe(tipo, chave, todos) {
  if (tipo === 'caracteristica') return nomeDaCaracteristica(chave); // chave = o nome no site (030)
  INDICE_EM_INGLES = INDICE_EM_INGLES || indiceEmIngles();
  const nomes = nomesDaChave(INDICE_EM_INGLES[tipo] || {}, tipo, chave);
  return todos ? nomes.join(' / ').toLowerCase() : nomes.length ? maiusculas(nomes[0]) : '';
}
