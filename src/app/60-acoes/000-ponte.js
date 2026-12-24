/* Feito por ferramentas/separa-pasta.js acoes ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   O que só esta pasta usa (60-acoes) é o módulo src/mod/acoes, baixado logo depois da primeira tela.
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (nunca: sem o módulo, a provisória carrega e chama a de verdade em seguida), as que não estão em
   ACOES_SEMPRE não fazem nada. */
let acoesCarregando = null;
function carregaAcoes() {
  return acoesCarregando || (acoesCarregando = modulo('acoes').catch(e => ((acoesCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'addarma',
  'addclasse',
  'addmag',
  'andabre',
  'andnomeok',
  'areatog',
  'atrreset',
  'auraautooff',
  'aurarm',
  'cancelar',
  'centelhaV',
  'conta',
  'copiar',
  'criar',
  'ctajuda',
  'doapagar',
  'doimport',
  'dxsalva',
  'encabrir',
  'eqnova',
  'exemplo',
  'fccomp',
  'fccompliga',
  'fcdel',
  'fcdup',
  'fcexp',
  'fcmenu',
  'fctok',
  'fevolta',
  'fevoltaad',
  'fonteOk',
  'fotoaj',
  'fotoajc',
  'fotorm',
  'fpack',
  'fpackall',
  'fxtog',
  'hbedit',
  'idisalva',
  'imgedsalva',
  'ipuse',
  'lebote',
  'lermais',
  'lvlup',
  'maok',
  'maosCura',
  'monatk_',
  'mondesc',
  'mondup',
  'monsv_',
  'monver',
  'mpcenas',
  'mpgrade',
  'mpmapa',
  'mpmeu',
  'mpregua',
  'mpsaque',
  'mptp',
  'mwok',
  'natkok',
  'novtenta',
  'ofmovernovo',
  'ofmoverok',
  'ofpdelok',
  'ofpnovaok',
  'ofprenok',
  'pgp',
  'pvb',
  'recuperaOk',
  'resvolta',
  'rgcria',
  'rgsalva',
  'rgxpok',
  'spdmg',
  'sqver',
  'temareset',
  'tfegenp',
  'tfevolta',
  'tkarteg',
  'tkartem',
  'tkgofusa',
  'tvabre',
  'tvsegue',
  'undo',
  'undofecha',
  'veratualiza',
  'verdepois',
  'versair',
  'wferb',
  'wferc',
  'wgp',
  'wnext',
  'wpack',
  'wpackall',
  'wprev'
])
  act[a] = function provisoria(...args) {
    return carregaAcoes().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?acoes=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/acoes=depois/.test(location.search)) aoIniciar(carregaAcoes); // depois de todos os scripts: um módulo que chega antes de uma ponte teria as ações dele trocadas pelas provisórias
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma 1 s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else aoIniciar(() => emSegundoPlano(carregaAcoes, 1000));

/* exported carregaAcoes,  */
