/* Feito por ferramentas/separa-pasta.js mesa ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   A maior parte da mesa virtual é o módulo src/mod/mesa, baixado só quando alguém entra numa mesa (ou com calma, alguns segundos depois da primeira tela).
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (sem SESSAO (fora de uma mesa) e sem TV), as que não estão em
   MESA_SEMPRE não fazem nada. */
const MESA_SEMPRE = new Set(['renderSessoes', 'renderSessao', 'sesAbrir', 'verMembro', 'tvLiga', 'sesPuxaMembros', 'tkaPinta']);
let mesaCarregando = null;
function carregaMesa() {
  return mesaCarregando || (mesaCarregando = modulo('mesa').catch(e => ((mesaCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'acsegue',
  'almabre',
  'almcat',
  'almed',
  'almver',
  'altok',
  'alvolimpa',
  'ambtab',
  'andapaga',
  'andleva',
  'andnome',
  'andvai',
  'aoeanel',
  'aoecancela',
  'aoeok',
  'aoesem',
  'aqrab',
  'aqrola',
  'ardil',
  'areaalvos',
  'areacor',
  'areaf',
  'arealimpa',
  'arearm',
  'auraautoon',
  'auracria',
  'cbopt',
  'cbreac',
  'cbtrava',
  'cenaatualiza',
  'cenacarrega',
  'cenanova',
  'cenarm',
  'chatdock',
  'climai',
  'climaset',
  'compcomanda',
  'confalvo',
  'confok',
  'conftroca',
  'coracao',
  'corceltipo',
  'covabre',
  'covok',
  'covtira',
  'covusa',
  'cpInimigo',
  'cpPnjCura',
  'cpPnjRec',
  'ctfaz',
  'ctlarga',
  'defapaga',
  'defliga',
  'defnova2',
  'deftipo',
  'deftok',
  'descor',
  'desf',
  'deslimpa',
  'desmontar',
  'desoc',
  'desw',
  'diaabre',
  'diaapaga',
  'diacancela',
  'diaedita',
  'diafecha',
  'dianova',
  'diasalva',
  'dinamb',
  'dinon',
  'dinver',
  'dnok',
  'dnt',
  'dntp',
  'dsfate',
  'dsfhist',
  'dsfrefaz',
  'dsfvai',
  'ecoac',
  'ecoesc',
  'ecotog',
  'efcria',
  'efnovo',
  'eftira',
  'efxc',
  'encabre',
  'encapaga',
  'encguarda',
  'encmais',
  'encmapa',
  'encq',
  'encsis',
  'fechamodal',
  'gatapaga',
  'gatarma',
  'gatsalva',
  'gatvai',
  'grupodesc',
  'grupodescaplica',
  'ignel',
  'imgdel',
  'imged',
  'imgfundo',
  'imgver',
  'iniadd',
  'iniaddab',
  'inicfg',
  'inifim',
  'inifoca',
  'iniini',
  'inimapa',
  'inimeu',
  'inimais',
  'inimeufim',
  'inimeum',
  'inimodo',
  'inipasso',
  'inirm',
  'inisur',
  'initab',
  'initok',
  'initoksai',
  'invforma',
  'lepassa',
  'leusa',
  'maoab',
  'mesaperso',
  'moncast',
  'monlib',
  'monrec',
  'montar',
  'montpe',
  'montsel',
  'morterola',
  'movok',
  'mpaddmembro',
  'mpalt',
  'mpalvo',
  'mpamb',
  'mpanel',
  'mparea',
  'mpbranco',
  'mpcai',
  'mpcond',
  'mpcura',
  'mpdaimg',
  'mpdano',
  'mpdes',
  'mpdesel',
  'mpexa',
  'mpficha',
  'mpfit',
  'mpfog',
  'mpfogf',
  'mpfogon',
  'mpfogtudo',
  'mpforma',
  'mpgat',
  'mpgrp',
  'mpgsalva',
  'mpini',
  'mpmonver',
  'mpmur',
  'mpnota',
  'mpnotas',
  'mpocul',
  'mppiscaroff',
  'mpsec',
  'mpseltool',
  'mpsemimg',
  'mpsubvolta',
  'mptab',
  'mptela',
  'mptokbib',
  'mptokcria',
  'mptokmon',
  'mptoknovo',
  'mptokrm',
  'mptoksalva',
  'mptrava',
  'mptrv',
  'mpzoom',
  'mselalvo',
  'mselbarra',
  'mselimpa',
  'mselini',
  'mselocul',
  'mselrm',
  'mselsv',
  'mtcor',
  'mtsalva',
  'mtsemfundo',
  'murf',
  'murlimpa',
  'natk',
  'notarm',
  'notasalva',
  'notaver',
  'oaatk',
  'oanao',
  'objanima',
  'objcomanda',
  'obvolta',
  'pendfora',
  'pendrola',
  'porta',
  'prepok',
  'reacusa',
  'recvai',
  'relmais',
  'relrm',
  'relsalva',
  'revai',
  'rgedita',
  'rgficha',
  'rgnivel',
  'rgxp',
  'rpsegue',
  'rpusa',
  'rsmostra',
  'rsver',
  'sesaba',
  'sescopia',
  'sescriar',
  'sesdeixar',
  'sesentrar',
  'sesfim',
  'seslibera',
  'seslimpa',
  'sespriv',
  'sesrm',
  'sessair',
  'sessec',
  'sestopo',
  'sesver',
  'sesvolta',
  'sfxabre',
  'sfxapaga',
  'sfxdomodal',
  'sfxedita',
  'sfxfav',
  'sfxfecha',
  'sfxgrupo',
  'sfxnovo',
  'sfxpara',
  'sfxprova',
  'sfxsalva',
  'sfxso',
  'sfxtoca',
  'snaptog',
  'somadd',
  'somloop',
  'sommudo',
  'somok',
  'somplay',
  'somrm',
  'somstop',
  'somver',
  'sqadd',
  'sqapaga',
  'sqenvia',
  'sqpega',
  'sqrm',
  'svcond',
  'svdano',
  'svenvia',
  'svfecha',
  'svnovo',
  'svrola',
  'tabnova',
  'tabrola',
  'tkarte',
  'tkbedit',
  'tkbpasta',
  'tkbrm',
  'tkbsalva',
  'tkbsemimg',
  'tkcor',
  'tkgcat',
  'tkgcria',
  'tkgsalva',
  'tpdel',
  'tpset',
  'usarl',
  'veztok',
  'zonaed',
  'zonamove',
  'zonaok',
  'zonarm'
])
  act[a] = function provisoria(...args) {
    return carregaMesa().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?mesa=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/mesa=depois/.test(location.search)) aoIniciar(carregaMesa); // depois de todos os scripts: um módulo que chega antes de uma ponte teria as ações dele trocadas pelas provisórias
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma 3 s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else aoIniciar(() => emSegundoPlano(carregaMesa, 3000, precisaDaMesa));
function mesaChama(nome, args) {
  // as de entrada devolvem a promessa: quem chama pode esperar
  if (MESA_SEMPRE.has(nome)) return carregaMesa().then(() => window[nome](...args));
  if (SESSAO || TV) carregaMesa().then(() => window[nome](...args));
  return undefined;
}
function acAbre(...a) {
  return mesaChama('acAbre', a);
}
function acQuem(...a) {
  return mesaChama('acQuem', a);
}
function ajudaFaz(...a) {
  return mesaChama('ajudaFaz', a);
}
function alvoSet(...a) {
  return mesaChama('alvoSet', a);
}
function andGrava(...a) {
  return mesaChama('andGrava', a);
}
function andModal(...a) {
  return mesaChama('andModal', a);
}
function andares(...a) {
  return mesaChama('andares', a);
}
function animarObjetosHTML(...a) {
  return mesaChama('animarObjetosHTML', a);
}
function aoeIniciar(...a) {
  return mesaChama('aoeIniciar', a);
}
function atkAviso(...a) {
  return mesaChama('atkAviso', a);
}
function atkInfo(...a) {
  return mesaChama('atkInfo', a);
}
function atkReage(...a) {
  return mesaChama('atkReage', a);
}
function auraDados(...a) {
  return mesaChama('auraDados', a);
}
function auraFontes(...a) {
  return mesaChama('auraFontes', a);
}
function auraPerto(...a) {
  return mesaChama('auraPerto', a);
}
function auraPub(...a) {
  return mesaChama('auraPub', a);
}
function auraRaio(...a) {
  return mesaChama('auraRaio', a);
}
function auraSvBonus(...a) {
  return mesaChama('auraSvBonus', a);
}
function cbReacUsada(...a) {
  return mesaChama('cbReacUsada', a);
}
function cbVezNome(...a) {
  return mesaChama('cbVezNome', a);
}
function cenasModalHTML(...a) {
  return mesaChama('cenasModalHTML', a);
}
function chatEnvia(...a) {
  return mesaChama('chatEnvia', a);
}
function cmOpc(...a) {
  return mesaChama('cmOpc', a);
}
function cmPode(...a) {
  return mesaChama('cmPode', a);
}
function companheiroCria(...a) {
  return mesaChama('companheiroCria', a);
}
function companheiroHTML(...a) {
  return mesaChama('companheiroHTML', a);
}
function concMinha(...a) {
  return mesaChama('concMinha', a);
}
function conjReage(...a) {
  return mesaChama('conjReage', a);
}
function corcelCria(...a) {
  return mesaChama('corcelCria', a);
}
function cruzaMuro(...a) {
  return mesaChama('cruzaMuro', a);
}
function jaResolvidos(...a) {
  return mesaChama('jaResolvidos', a);
}
function dFeitoAdd(...a) {
  return mesaChama('dFeitoAdd', a);
}
function danoAplica(...a) {
  return mesaChama('danoAplica', a);
}
function aplicaDanoDe(...a) {
  return mesaChama('aplicaDanoDe', a);
}
function divPo(...a) {
  return mesaChama('divPo', a);
}
function dsfAplica(...a) {
  return mesaChama('dsfAplica', a);
}
function dsfPinta(...a) {
  return mesaChama('dsfPinta', a);
}
function ecoTemAc(...a) {
  return mesaChama('ecoTemAc', a);
}
function efDanoMuda(...a) {
  return mesaChama('efDanoMuda', a);
}
function efDesvia(...a) {
  return mesaChama('efDesvia', a);
}
function poeEfeito(...a) {
  return mesaChama('poeEfeito', a);
}
function efRevida(...a) {
  return mesaChama('efRevida', a);
}
function tiraEfeito(...a) {
  return mesaChama('tiraEfeito', a);
}
function empurra(...a) {
  return mesaChama('empurra', a);
}
function encAbre(...a) {
  return mesaChama('encAbre', a);
}
function fxCores(...a) {
  return mesaChama('fxCores', a);
}
function mostraEfeitoVisual(...a) {
  return mesaChama('mostraEfeitoVisual', a);
}
function grpSem(...a) {
  return mesaChama('grpSem', a);
}
function imgGradeHTML(...a) {
  return mesaChama('imgGradeHTML', a);
}
function imgVer(...a) {
  return mesaChama('imgVer', a);
}
function iniAvanca(...a) {
  return mesaChama('iniAvanca', a);
}
function iniModo(...a) {
  return mesaChama('iniModo', a);
}
function iniRender(...a) {
  return mesaChama('iniRender', a);
}
function iniTira(...a) {
  return mesaChama('iniTira', a);
}
function invCria(...a) {
  return mesaChama('invCria', a);
}
function mesaAplica(...a) {
  return mesaChama('mesaAplica', a);
}
function moApaga(...a) {
  return mesaChama('moApaga', a);
}
function moCarrega(...a) {
  return mesaChama('moCarrega', a);
}
function podeMexerNoObjeto(...a) {
  return mesaChama('podeMexerNoObjeto', a);
}
function moSalva(...a) {
  return mesaChama('moSalva', a);
}
function moVarios(...a) {
  return mesaChama('moVarios', a);
}
function monAntes(...a) {
  return mesaChama('monAntes', a);
}
function monMulti(...a) {
  return mesaChama('monMulti', a);
}
function monVolta(...a) {
  return mesaChama('monVolta', a);
}
function montPode(...a) {
  return mesaChama('montPode', a);
}
function mpCarregaMeta(...a) {
  return mesaChama('mpCarregaMeta', a);
}
function mpCarregaToks(...a) {
  return mesaChama('mpCarregaToks', a);
}
function mpCentro(...a) {
  return mesaChama('mpCentro', a);
}
function mpDadosSalva(...a) {
  return mesaChama('mpDadosSalva', a);
}
function mpFerrFecha(...a) {
  return mesaChama('mpFerrFecha', a);
}
function mpFloat(...a) {
  return mesaChama('mpFloat', a);
}
function mpFogTapa(...a) {
  return mesaChama('mpFogTapa', a);
}
function mpGradeBoxHTML(...a) {
  return mesaChama('mpGradeBoxHTML', a);
}
function mpMapaModalHTML(...a) {
  return mesaChama('mpMapaModalHTML', a);
}
function mpMundo(...a) {
  return mesaChama('mpMundo', a);
}
function mpNovoTok(...a) {
  return mesaChama('mpNovoTok', a);
}
function mpPingFx(...a) {
  return mesaChama('mpPingFx', a);
}
function mpRender(...a) {
  return mesaChama('mpRender', a);
}
function mpSelRender(...a) {
  return mesaChama('mpSelRender', a);
}
function mandaParaMesa(...a) {
  return mesaChama('mandaParaMesa', a);
}
function encaixaNaGrade(...a) {
  return mesaChama('encaixaNaGrade', a);
}
function mpSubFecha(...a) {
  return mesaChama('mpSubFecha', a);
}
function mpToksRender(...a) {
  return mesaChama('mpToksRender', a);
}
function mpTrocaImg(...a) {
  return mesaChama('mpTrocaImg', a);
}
function mpUnsub(...a) {
  return mesaChama('mpUnsub', a);
}
function mselRender(...a) {
  return mesaChama('mselRender', a);
}
function textoEmMetros(...a) {
  return mesaChama('textoEmMetros', a);
}
function nAtaques(...a) {
  return mesaChama('nAtaques', a);
}
function nickMembro(...a) {
  return mesaChama('nickMembro', a);
}
function oaRecebe(...a) {
  return mesaChama('oaRecebe', a);
}
function obVolta(...a) {
  return mesaChama('obVolta', a);
}
function motivoDeNaoAgir(...a) {
  return mesaChama('motivoDeNaoAgir', a);
}
function recMarca(...a) {
  return mesaChama('recMarca', a);
}
function renderSessao(...a) {
  return mesaChama('renderSessao', a);
}
function renderSessaoBar(...a) {
  return mesaChama('renderSessaoBar', a);
}
function renderSessoes(...a) {
  return mesaChama('renderSessoes', a);
}
function rgGrava(...a) {
  return mesaChama('rgGrava', a);
}
function leRegrasDaTela(...a) {
  return mesaChama('leRegrasDaTela', a);
}
function donoDaReacao(...a) {
  return mesaChama('donoDaReacao', a);
}
function rpManda(...a) {
  return mesaChama('rpManda', a);
}
function pedeReacao(...a) {
  return mesaChama('pedeReacao', a);
}
function rsDesfaz(...a) {
  return mesaChama('rsDesfaz', a);
}
function registraNoResumo(...a) {
  return mesaChama('registraNoResumo', a);
}
function saqueModalHTML(...a) {
  return mesaChama('saqueModalHTML', a);
}
function saques(...a) {
  return mesaChama('saques', a);
}
function sconcRola(...a) {
  return mesaChama('sconcRola', a);
}
function sesAbrir(...a) {
  return mesaChama('sesAbrir', a);
}
function sesCodigo(...a) {
  return mesaChama('sesCodigo', a);
}
function sesDock(...a) {
  return mesaChama('sesDock', a);
}
function sesFichasAtualiza(...a) {
  return mesaChama('sesFichasAtualiza', a);
}
function sesPublica(...a) {
  return mesaChama('sesPublica', a);
}
function sesPuxaMembros(...a) {
  return mesaChama('sesPuxaMembros', a);
}
function sfxFecha(...a) {
  return mesaChama('sfxFecha', a);
}
function sfxPara(...a) {
  return mesaChama('sfxPara', a);
}
function sqItensTxt(...a) {
  return mesaChama('sqItensTxt', a);
}
function sqPegos(...a) {
  return mesaChama('sqPegos', a);
}
function sqRecebeModal(...a) {
  return mesaChama('sqRecebeModal', a);
}
function svCon(...a) {
  return mesaChama('svCon', a);
}
function svPedir(...a) {
  return mesaChama('svPedir', a);
}
function temRecarga(...a) {
  return mesaChama('temRecarga', a);
}
function tkaPinta(...a) {
  return mesaChama('tkaPinta', a);
}
function tokCols(...a) {
  return mesaChama('tokCols', a);
}
function tokMonCria(...a) {
  return mesaChama('tokMonCria', a);
}
function tpBoxHTML(...a) {
  return mesaChama('tpBoxHTML', a);
}
function tpRender(...a) {
  return mesaChama('tpRender', a);
}
function passagensDoMapa(...a) {
  return mesaChama('passagensDoMapa', a);
}
function tvLiga(...a) {
  return mesaChama('tvLiga', a);
}
function tvManda(...a) {
  return mesaChama('tvManda', a);
}
function usaEsc(...a) {
  return mesaChama('usaEsc', a);
}
function vantagemNoAtaque(...a) {
  return mesaChama('vantagemNoAtaque', a);
}
function verMembro(...a) {
  return mesaChama('verMembro', a);
}
function zonaVigia(...a) {
  return mesaChama('zonaVigia', a);
}
/* exported carregaMesa, acAbre, acQuem, ajudaFaz, alvoSet, andGrava, andModal, andares, animarObjetosHTML, aoeIniciar, atkAviso, atkInfo, atkReage, auraDados, auraFontes, auraPerto, auraPub, auraRaio, auraSvBonus, cbReacUsada, cbVezNome, cenasModalHTML, chatEnvia, cmOpc, cmPode, companheiroCria, companheiroHTML, concMinha, conjReage, corcelCria, cruzaMuro, jaResolvidos, dFeitoAdd, danoAplica, aplicaDanoDe, divPo, dsfAplica, dsfPinta, ecoTemAc, efDanoMuda, efDesvia, poeEfeito, efRevida, tiraEfeito, empurra, encAbre, fxCores, mostraEfeitoVisual, grpSem, imgGradeHTML, imgVer, iniAvanca, iniModo, iniRender, iniTira, invCria, mesaAplica, moApaga, moCarrega, podeMexerNoObjeto, moSalva, moVarios, monAntes, monMulti, monVolta, montPode, mpCarregaMeta, mpCarregaToks, mpCentro, mpDadosSalva, mpFerrFecha, mpFloat, mpFogTapa, mpGradeBoxHTML, mpMapaModalHTML, mpMundo, mpNovoTok, mpPingFx, mpRender, mpSelRender, mandaParaMesa, encaixaNaGrade, mpSubFecha, mpToksRender, mpTrocaImg, mpUnsub, mselRender, textoEmMetros, nAtaques, nickMembro, oaRecebe, obVolta, motivoDeNaoAgir, recMarca, renderSessao, renderSessaoBar, renderSessoes, rgGrava, leRegrasDaTela, donoDaReacao, rpManda, pedeReacao, rsDesfaz, registraNoResumo, saqueModalHTML, saques, sconcRola, sesAbrir, sesCodigo, sesDock, sesFichasAtualiza, sesPublica, sesPuxaMembros, sfxFecha, sfxPara, sqItensTxt, sqPegos, sqRecebeModal, svCon, svPedir, temRecarga, tkaPinta, tokCols, tokMonCria, tpBoxHTML, tpRender, passagensDoMapa, tvLiga, tvManda, usaEsc, vantagemNoAtaque, verMembro, zonaVigia */
