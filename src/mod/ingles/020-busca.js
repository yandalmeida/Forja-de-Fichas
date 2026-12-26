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
function indiceEmIngles() {
  const talentos = juntaPorChave(Object.entries(PI_TALENTO));
  // os talentos de 2014 têm chave própria (taverna14...), com o mesmo nome em inglês
  for (const [de2024, de2014] of Object.entries(PI_T14)) if (talentos[de2024]) talentos[de2014] = talentos[de2024];
  const subclasses = {};
  for (const [classe, texto] of Object.entries(PI_SUB)) Object.assign(subclasses, juntaPorChave(paresDoTexto(texto), classe + '/'));
  return {
    classe: juntaPorChave(Object.entries(CLASSES_NO_PDF)),
    subclasse: subclasses,
    especie: juntaPorChave(paresDoTexto(PI_ESPECIE)),
    antecedente: juntaPorChave(paresDoTexto(PI_ANTECEDENTE)),
    talento: talentos
  };
}
let INDICE_EM_INGLES = null;
const maiusculas = nome => nome.replace(/(^|[\s-])([a-z])/g, (_, antes, letra) => antes + letra.toUpperCase());
/* tipo: classe, subclasse ('classe/sk'), especie, antecedente, talento ou caracteristica (pelo nome). todos: todos os nomes (para buscar); sem ele, o principal */
function emInglesDe(tipo, chave, todos) {
  if (tipo === 'caracteristica') return nomeDaCaracteristica(chave); // chave = o nome no site (030)
  INDICE_EM_INGLES = INDICE_EM_INGLES || indiceEmIngles();
  const nomes = (INDICE_EM_INGLES[tipo] || {})[chave] || [];
  return todos ? nomes.join(' / ') : nomes.length ? maiusculas(nomes[0]) : '';
}
