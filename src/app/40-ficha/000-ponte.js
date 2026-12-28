/* Feito por ferramentas/separa-pasta.js ficha ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   A maior parte da tela da ficha de D&D e SW5e é o módulo src/mod/ficha, baixado ao abrir uma ficha (ou com calma, logo depois da primeira tela).
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (nunca: sem a ficha baixada, a provisória carrega o módulo e chama a de verdade em seguida), as que não estão em
   FICHA_SEMPRE não fazem nada. */
const FICHA_SEMPRE = new Set([
  'desenhaFicha',
  'abreFichaRapida',
  'desenhaSubida',
  'desenhaCatalogoDeMagias',
  'desenhaEscolhaDeTalento',
  'desenhaPericiasNovas',
  'desenhaEditorDeTransformacao',
  'edicaoDasInvocacoes'
]);
let fichaCarregando = null;
function carregaFicha() {
  return fichaCarregando || (fichaCarregando = modulo('ficha').catch(e => ((fichaCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'espurso',
  'lamento',
  'pressagiooutro',
  'esppastor',
  'ajudaterra',
  'loboderruba',
  'bidano',
  'preservarvida',
  'mantoinsp',
  'espguerreiro',
  'iramar',
  'santuario',
  'fichatam',
  'itrestipo',
  'absorve',
  'absorveusa',
  'peresc',
  'perler',
  'explosaoel',
  'presencazelosa',
  'passosombras',
  'destinspira',
  'soprousa',
  'rugidodragao',
  'voodrac',
  'adrenalina',
  'passoesp',
  'formagrande',
  'maoscurativas',
  'revelacao',
  'duravelcura',
  'telempurra',
  'envdose',
  'lider14',
  'curand14',
  'espnoite',
  'viagemdim',
  'veunatureza',
  'palmavibra',
  'arremessainf',
  'clarividente',
  'paladino20',
  'auratemp',
  'surtob',
  'surtobnovo',
  'furiainfec',
  'chamadocaca',
  'palavrasperturb',
  'espectro14',
  'tentaculo',
  'bencaoforja',
  'caminhosepul',
  'vinculoenc',
  'fogoselv',
  'simbiose',
  'haloesporos',
  'caomal',
  'disparoarcjan',
  'disparoarc',
  'podergigante',
  'invocaruna',
  'cancaolamina',
  'surtopoder',
  'novachance',
  'bracosastrais',
  'explosaocalc',
  'repreensaovig',
  'espprotetor',
  'pal20de14',
  'artcanhoes',
  'artcanhao',
  'artdispara',
  'artdetona',
  'artdispensa',
  'artdefensores',
  'artdefensor',
  'artcomanda',
  'artreparo',
  'artdescura',
  'artdesdano',
  'artelixires',
  'artelixir',
  'artbebe',
  'artmagia',
  'artcampo',
  'artpuxao',
  'livroacao',
  'livroelemento',
  'livroconto',
  'abjurar',
  'acendearma',
  'recolhearma',
  'recolhetudo',
  'soproescolhe',
  'soprotipo',
  'contraarma',
  'itpoder',
  'mwok',
  'fimarmamagica',
  'fimpocao',
  'fimmutagenico',
  'restaura',
  'apagar',
  'artmag',
  'artmagt',
  'atk',
  'atordoar',
  'atrtest',
  'attr',
  'bestatk',
  'bidar',
  'cast',
  'castja',
  'catmag',
  'caxadd',
  'caxold',
  'caxon',
  'caxrm',
  'centelha',
  'chk',
  'cmadd',
  'cmdesc',
  'cmlivre',
  'cmpack',
  'companheiro',
  'montacao',
  'montcura',
  'montdano',
  'montficha',
  'montnova',
  'montadd',
  'montaddnova',
  'montperso',
  'montoriginal',
  'monttira',
  'montitens',
  'montitem',
  'itmont',
  'montimgrm',
  'montmapa',
  'compcria',
  'corcelescolhe',
  'corcelficha',
  'curto',
  'dadoscura',
  'dadoscurafaz',
  'dicas',
  'dmg',
  'docast',
  'edtx',
  'efrep',
  'eftog',
  'endconc',
  'eqadd',
  'escadd',
  'escdel',
  'escpick',
  'escroll',
  'escsub',
  'espmag',
  'espnat',
  'estpick',
  'estrela',
  'estreladesliga',
  'estrelaliga',
  'exportar',
  'exportarPdf',
  'expulsar',
  'fbmais',
  'fichamais',
  'feradd',
  'ferafuria',
  'ferem',
  'ferlv',
  'ferr',
  'ferrm',
  'flabre',
  'flhp',
  'fonte',
  'forcavital',
  'formaentrar',
  'formapv',
  'formasair',
  'frcompleta',
  'frfecha',
  'fsis',
  'ftback',
  'ftok',
  'ftpick',
  'ftrm',
  'ftsel',
  'ftset',
  'ftsk',
  'galhos',
  'gest',
  'gestlado',
  'gestok',
  'glu',
  'hbtalnovo',
  'hbtsalvar',
  'hbtset',
  'hbtsk',
  'hbtvoltar',
  'hd',
  'hpc',
  'hpd',
  'hpt',
  'idiadd',
  'idirm',
  'imnovo',
  'inata',
  'infomag',
  'ini',
  'insp',
  'interv14',
  'invadd',
  'invdel',
  'invgnovo',
  'invmag',
  'invmodo',
  'invpick',
  'iranat',
  'itadd',
  'itcustom',
  'lamatk',
  'ldok',
  'livre',
  'ljabre',
  'ljadd',
  'ljler',
  'ljcat',
  'ljdel',
  'ljok',
  'ljpag',
  'ljq',
  'ljrar',
  'ljver',
  'longo',
  'luok',
  'luroll',
  'luset',
  'lvl',
  'lvldesce',
  'magiadenovo',
  'magtipo',
  'manadd',
  'manpick',
  'manpost',
  'manrm',
  'manuse',
  'maocura',
  'maosUsar',
  'mcafl',
  'mcafldel',
  'mccura',
  'mcdef',
  'mcedit',
  'mcest',
  'mcfer',
  'mcfercic',
  'mcfertrat',
  'mcles',
  'mclesdel',
  'mcnova',
  'mcsalva',
  'mcteste',
  'metasel',
  'mgk',
  'mgrm',
  'morte',
  'musalva',
  'musopip',
  'oftok',
  'pact',
  'passodistante',
  'perpok',
  'petadd',
  'petdel',
  'petpick',
  'petuse',
  'prep',
  'psiadd',
  'psipick',
  'psiq',
  'psirm',
  'psital',
  'psiuse',
  'pvreset',
  'radiancia',
  'rconc',
  'recupera',
  'res',
  'resed',
  'resq',
  'resroll',
  'rmclasse',
  'rmmag',
  'rmorte',
  'save',
  'semdesc',
  'sentido',
  'setface',
  'setpacto',
  'setsub',
  'setterr',
  'skill',
  'skr',
  'slot',
  'spatk',
  'svr',
  'tab',
  'talmag',
  'tempf',
  'tfatk',
  'tfdmg',
  'tfeadd',
  'tfed',
  'tfedel',
  'tfegen',
  'tfentra',
  'tferm',
  'tfesalva',
  'tfesemimg',
  'tfetog',
  'tfnova',
  'tfsai',
  'togdesc'
])
  act[a] = function provisoria(...args) {
    return carregaFicha().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?ficha=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/ficha=depois/.test(location.search)) aoIniciar(carregaFicha); // depois de todos os scripts: um módulo que chega antes de uma ponte teria as ações dele trocadas pelas provisórias
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma 1 s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else aoIniciar(() => emSegundoPlano(carregaFicha, 1000, forJogador));
function fichaChama(nome, args) {
  // as de entrada devolvem a promessa: quem chama pode esperar
  if (FICHA_SEMPRE.has(nome)) return carregaFicha().then(() => window[nome](...args));
  carregaFicha().then(() => window[nome](...args));
  return undefined;
}
function abateAvisa(...a) {
  return fichaChama('abateAvisa', a);
}
function abateRecebe(...a) {
  return fichaChama('abateRecebe', a);
}
function masmorraAlcanceGuess(...a) {
  return fichaChama('masmorraAlcanceGuess', a);
}
function areaDaDefesa(...a) {
  return fichaChama('areaDaDefesa', a);
}
function efeitoTemX(...a) {
  return fichaChama('efeitoTemX', a);
}
function areaDaMagia(...a) {
  return fichaChama('areaDaMagia', a);
}
function menuDeConjurar(...a) {
  return fichaChama('menuDeConjurar', a);
}
function combateAcabouNaMinhaFicha(...a) {
  return fichaChama('combateAcabouNaMinhaFicha', a);
}
function condicaoResolve(...a) {
  return fichaChama('condicaoResolve', a);
}
function conjuraMagia(...a) {
  return fichaChama('conjuraMagia', a);
}
function restauraCondicao(...a) {
  return fichaChama('restauraCondicao', a);
}
function formaNoToken(...a) {
  return fichaChama('formaNoToken', a);
}
function abreFichaRapida(...a) {
  return fichaChama('abreFichaRapida', a);
}
function edicaoDasInvocacoes(...a) {
  return fichaChama('edicaoDasInvocacoes', a);
}
function desenhaCatalogoDeMagias(...a) {
  return fichaChama('desenhaCatalogoDeMagias', a);
}
function desenhaSubida(...a) {
  return fichaChama('desenhaSubida', a);
}
function desenhaPericiasNovas(...a) {
  return fichaChama('desenhaPericiasNovas', a);
}
function desenhaEditorDeTransformacao(...a) {
  return fichaChama('desenhaEditorDeTransformacao', a);
}
function ladraDeNoveVidas(...a) {
  return fichaChama('ladraDeNoveVidas', a);
}
function poderDoItem(...a) {
  return fichaChama('poderDoItem', a);
}
function vorpalDecapita(...a) {
  return fichaChama('vorpalDecapita', a);
}
function agendaRelogios(...a) {
  return fichaChama('agendaRelogios', a);
}
function entraNaTransformacao(...a) {
  return fichaChama('entraNaTransformacao', a);
}
function saiDaTransformacao(...a) {
  return fichaChama('saiDaTransformacao', a);
}
function aoEntrarEmFuria(...a) {
  return fichaChama('aoEntrarEmFuria', a);
}
function escolheAlvosDoPoder(...a) {
  return fichaChama('escolheAlvosDoPoder', a);
}
function defendeDeMultiplos(...a) {
  return fichaChama('defendeDeMultiplos', a);
}
function salvaguardaDoItem(...a) {
  return fichaChama('salvaguardaDoItem', a);
}
function bebePocao(...a) {
  return fichaChama('bebePocao', a);
}
function ofereceEmpurrao(...a) {
  return fichaChama('ofereceEmpurrao', a);
}
function depoisDoDanoDosLivros(...a) {
  return fichaChama('depoisDoDanoDosLivros', a);
}
function golpeDeWarcraftAplica(...a) {
  return fichaChama('golpeDeWarcraftAplica', a);
}
function aoLigarDanoDosLivros(...a) {
  return fichaChama('aoLigarDanoDosLivros', a);
}
function municaoAcerta(...a) {
  return fichaChama('municaoAcerta', a);
}
function municaoExplode(...a) {
  return fichaChama('municaoExplode', a);
}
function municaoNaArma(...a) {
  return fichaChama('municaoNaArma', a);
}
function usaGastando(...a) {
  return fichaChama('usaGastando', a);
}
function depoisDaReacao(...a) {
  return fichaChama('depoisDaReacao', a);
}
/* exported depoisDaReacao, usaGastando, ladraDeNoveVidas, poderDoItem, municaoAcerta, municaoExplode, municaoNaArma, masmorraAlcanceGuess, areaDaDefesa, efeitoTemX, golpeDeWarcraftAplica, salvaguardaDoItem, aoLigarDanoDosLivros, depoisDoDanoDosLivros, bebePocao, aoEntrarEmFuria, entraNaTransformacao, saiDaTransformacao, carregaFicha, abateAvisa, abateRecebe, areaDaMagia, menuDeConjurar, combateAcabouNaMinhaFicha, condicaoResolve, conjuraMagia, restauraCondicao, formaNoToken, abreFichaRapida, edicaoDasInvocacoes, desenhaCatalogoDeMagias, desenhaSubida, desenhaPericiasNovas, desenhaEditorDeTransformacao */
