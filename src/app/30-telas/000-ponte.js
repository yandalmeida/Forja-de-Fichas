/* Feito por ferramentas/separa-pasta.js telas ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   O que só esta pasta usa (30-telas) é o módulo src/mod/telas, baixado logo depois da primeira tela.
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (nunca: sem o módulo, a provisória carrega e chama a de verdade em seguida), as que não estão em
   TELAS_SEMPRE não fazem nada. */
let telasCarregando = null;
function carregaTelas() {
  return telasCarregando || (telasCarregando = modulo('telas').catch(e => ((telasCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'abrir',
  'asiset',
  'brasas',
  'd10',
  'd20',
  'foradel',
  'foraenv',
  'importar',
  'limparhist',
  'mcadd',
  'wgest',
  'mcdel',
  'modo',
  'nada',
  'nova',
  'novacont',
  'novazero',
  'pb',
  'rolarattr',
  'sis',
  'skc',
  'ske',
  'skh',
  'tobset',
  'tobsk',
  'tray',
  'warma',
  'wbgca',
  'wbgcsk',
  'wbgsk',
  'wesc',
  'widi',
  'winv',
  'wnomesorte',
  'woext',
  'worol',
  'wpacto',
  'wre',
  'wset'
])
  act[a] = function provisoria(...args) {
    return carregaTelas().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?telas=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/telas=depois/.test(location.search)) aoIniciar(carregaTelas); // depois de todos os scripts: um módulo que chega antes de uma ponte teria as ações dele trocadas pelas provisórias
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma 1 s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else aoIniciar(() => emSegundoPlano(carregaTelas, 1000));

/* exported carregaTelas,  */
