/* Feito por ferramentas/separa-pasta.js oficina ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   Os editores da Oficina (criar e editar conteúdo próprio) são o módulo src/mod/oficina, baixado ao abrir a Oficina (ou com calma, depois da primeira tela).
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (nunca: sem o módulo, a provisória carrega e chama a de verdade em seguida), as que não estão em
   OFICINA_SEMPRE não fazem nada. */
const OFICINA_SEMPRE = new Set(['desenhaOficina', 'desenhaEditorDeCriacao', 'abreCriacaoRecebida']);
let oficinaCarregando = null;
function carregaOficina() {
  return oficinaCarregando || (oficinaCarregando = modulo('oficina').catch(e => ((oficinaCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'crcopia',
  'crguarda',
  'crmesa',
  'crpara',
  'crshare',
  'crver',
  'ftokan',
  'ftokapagar',
  'ftokapagarok',
  'ftoked',
  'chefebase',
  'chefenovo',
  'ftokgen',
  'ftokpick',
  'ftokpvadd',
  'ftokpvrm',
  'ftokrm',
  'hbadd',
  'hbnovo',
  'ofexemplo',
  'hbnovotok',
  'hbrm',
  'hbsave',
  'hbset',
  'hbtog',
  'monatk',
  'mondmg',
  'monrol',
  'monsk',
  'monsv',
  'mptoksrd',
  'ofapagar',
  'ofapagarok',
  'ofmover',
  'ofpdel',
  'ofpnova',
  'ofpren',
  'ofpto',
  'oftipo',
  'srdcat',
  'srdcopia',
  'srdver',
  'tkgof'
])
  act[a] = function provisoria(...args) {
    return carregaOficina().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?oficina=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/oficina=depois/.test(location.search)) aoIniciar(carregaOficina); // depois de todos os scripts: um módulo que chega antes de uma ponte teria as ações dele trocadas pelas provisórias
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma 4 s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else aoIniciar(() => emSegundoPlano(carregaOficina, 4000, forJogador));
function oficinaChama(nome, args) {
  // as de entrada devolvem a promessa: quem chama pode esperar
  if (OFICINA_SEMPRE.has(nome)) return carregaOficina().then(() => window[nome](...args));
  carregaOficina().then(() => window[nome](...args));
  return undefined;
}
function montaChefe(...a) {
  return oficinaChama('montaChefe', a); // mod/mesa/164 carrega a Oficina antes de chamar
}
function abreCriacaoRecebida(...a) {
  return oficinaChama('abreCriacaoRecebida', a);
}
function desenhaEditorDeCriacao(...a) {
  return oficinaChama('desenhaEditorDeCriacao', a);
}
/* exported montaChefe, carregaOficina, abreCriacaoRecebida, desenhaEditorDeCriacao */
