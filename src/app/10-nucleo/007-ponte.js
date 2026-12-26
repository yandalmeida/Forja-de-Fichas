/* Feito por ferramentas/separa-pasta.js nucleo ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   As partes do núcleo que só a própria pasta usa (ações dos botões, telas de configuração...) são o módulo src/mod/nucleo, baixado logo depois da primeira tela.
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (nunca: sem o módulo, a provisória carrega e chama a de verdade em seguida), as que não estão em
   NUCLEO_SEMPRE não fazem nada. */
let nucleoCarregando = null;
function carregaNucleo() {
  return nucleoCarregando || (nucleoCarregando = modulo('nucleo').catch(e => ((nucleoCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'aplicadano',
  'armativa',
  'armedit',
  'biusa',
  'compart',
  'compcopia',
  'criarconta',
  'dado',
  'dano',
  'defedit',
  'defrm',
  'defuso',
  'dxnovo',
  'dxrm',
  'dxslot',
  'dxtog',
  'edesconde',
  'edrestaura',
  'edsalva',
  'entrarconta',
  'eqprop',
  'eqsalva',
  'eqset',
  'eqsint',
  'esquecisenha',
  'feacervo',
  'feapaga',
  'fechatoast',
  'feusa',
  'fhvolta',
  'gdel',
  'gnovo',
  'gtoggle',
  'hbdel',
  'iebadd',
  'iecadd',
  'iecrm',
  'iebrm',
  'iefecha',
  'iemag',
  'iemais',
  'ierar',
  'iesalva',
  'iesep',
  'ietipo',
  'ignres',
  'invgedit',
  'invgok',
  'invgrm',
  'ipslot',
  'italq',
  'itcg',
  'iteq',
  'itq',
  'itrm',
  'itsint',
  'itusar',
  'lgmodo',
  'munlig',
  'munok',
  'munq',
  'munrec',
  'munsem',
  'naoletal',
  'ndel',
  'nimgrm',
  'nimgver',
  'nnova',
  'novafeat',
  'pffotorm',
  'pfreset',
  'pfset',
  'pftema',
  'pftog',
  'pwadd',
  'pwrm',
  'resrem',
  'resrest',
  'ressalva',
  'rmarma',
  'rmfeat',
  'sairconta',
  'salvanick',
  'salvasenha',
  'salvasenhanova',
  'semconta',
  'sitefx',
  'siterro',
  'sitesp',
  'sitgol',
  'sitliga',
  'sitman',
  'sitvai',
  'tema',
  'trarmadd',
  'trarmrm',
  'trtog'
])
  act[a] = function provisoria(...args) {
    return carregaNucleo().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?nucleo=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/nucleo=depois/.test(location.search)) aoIniciar(carregaNucleo); // depois de todos os scripts: um módulo que chega antes de uma ponte teria as ações dele trocadas pelas provisórias
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma 1 s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else aoIniciar(() => emSegundoPlano(carregaNucleo, 1000));

/* exported carregaNucleo,  */
