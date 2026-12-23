/* GERADO por ferramentas/separa-mesa.js: não edite à mão.
   A maior parte da mesa virtual é o módulo src/mod/mesa, baixado só quando alguém entra numa mesa. Estas funções provisórias
   têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade. Quando o módulo
   carrega, troca cada uma pela de verdade (fim do módulo). Fora de uma mesa (sem SES), as que não estão em MESA_SEMPRE não
   fazem nada: não há mesa para mexer. */
const MESA_SEMPRE = new Set(['renderSessoes', 'renderSessao', 'sesAbrir', 'verMembro', 'tvLiga', 'sesPuxaMembros']);
/* ações (data-a) que vivem no módulo da mesa: o despachante de cliques carrega a mesa antes de chamar */
const ACOES_DA_MESA = new Set([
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
]);
let mesaCarregando = null;
function carregaMesa() {
  return mesaCarregando || (mesaCarregando = modulo('mesa').catch(e => ((mesaCarregando = null), Promise.reject(e))));
}
// na página de teste (forja.test) a mesa já carrega junto, para os testes chamarem as funções dela direto; ?mesa=depois testa o
// carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test' && !/mesa=depois/.test(location.search)) carregaMesa();
function mesaChama(nome, args) {
  // as de entrada (abrir a lista de mesas, entrar numa mesa) devolvem a promessa: quem chama pode esperar
  if (MESA_SEMPRE.has(nome)) return carregaMesa().then(() => window[nome](...args));
  if (SES || TV) carregaMesa().then(() => window[nome](...args));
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
function almCorpo(...a) {
  return mesaChama('almCorpo', a);
}
function almLe(...a) {
  return mesaChama('almLe', a);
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
function areaAuto(...a) {
  return mesaChama('areaAuto', a);
}
function areaDe(...a) {
  return mesaChama('areaDe', a);
}
function atkConf(...a) {
  return mesaChama('atkConf', a);
}
function atkReage(...a) {
  return mesaChama('atkReage', a);
}
function auraMinha(...a) {
  return mesaChama('auraMinha', a);
}
function auraPub(...a) {
  return mesaChama('auraPub', a);
}
function cbPode(...a) {
  return mesaChama('cbPode', a);
}
function cenasModalHTML(...a) {
  return mesaChama('cenasModalHTML', a);
}
function chatEnvia(...a) {
  return mesaChama('chatEnvia', a);
}
function cmGate(...a) {
  return mesaChama('cmGate', a);
}
function companheiroCria(...a) {
  return mesaChama('companheiroCria', a);
}
function companheiroHTML(...a) {
  return mesaChama('companheiroHTML', a);
}
function concMudou(...a) {
  return mesaChama('concMudou', a);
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
function curaAlvos(...a) {
  return mesaChama('curaAlvos', a);
}
function dFeito(...a) {
  return mesaChama('dFeito', a);
}
function dFeitoAdd(...a) {
  return mesaChama('dFeitoAdd', a);
}
function danoAplica(...a) {
  return mesaChama('danoAplica', a);
}
function danoCalc(...a) {
  return mesaChama('danoCalc', a);
}
function danoDe(...a) {
  return mesaChama('danoDe', a);
}
function defDe(...a) {
  return mesaChama('defDe', a);
}
function defPainel(...a) {
  return mesaChama('defPainel', a);
}
function divPo(...a) {
  return mesaChama('divPo', a);
}
function dsfTx(...a) {
  return mesaChama('dsfTx', a);
}
function dsfUlt(...a) {
  return mesaChama('dsfUlt', a);
}
function dsfVolta(...a) {
  return mesaChama('dsfVolta', a);
}
function ecoGasta(...a) {
  return mesaChama('ecoGasta', a);
}
function ecoMagTp(...a) {
  return mesaChama('ecoMagTp', a);
}
function ecoPede(...a) {
  return mesaChama('ecoPede', a);
}
function ecoSet(...a) {
  return mesaChama('ecoSet', a);
}
function ecoTemAc(...a) {
  return mesaChama('ecoTemAc', a);
}
function efAtacou(...a) {
  return mesaChama('efAtacou', a);
}
function efDanoMuda(...a) {
  return mesaChama('efDanoMuda', a);
}
function efDesvia(...a) {
  return mesaChama('efDesvia', a);
}
function efMagia(...a) {
  return mesaChama('efMagia', a);
}
function efMolde(...a) {
  return mesaChama('efMolde', a);
}
function efPoe(...a) {
  return mesaChama('efPoe', a);
}
function efRevida(...a) {
  return mesaChama('efRevida', a);
}
function efSalva0(...a) {
  return mesaChama('efSalva0', a);
}
function efSalvou(...a) {
  return mesaChama('efSalvou', a);
}
function efTira(...a) {
  return mesaChama('efTira', a);
}
function empurra(...a) {
  return mesaChama('empurra', a);
}
function encAbre(...a) {
  return mesaChama('encAbre', a);
}
function fxAtaque(...a) {
  return mesaChama('fxAtaque', a);
}
function fxOn(...a) {
  return mesaChama('fxOn', a);
}
function fxPlay(...a) {
  return mesaChama('fxPlay', a);
}
function grpSem(...a) {
  return mesaChama('grpSem', a);
}
function igPoe(...a) {
  return mesaChama('igPoe', a);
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
function iniRender(...a) {
  return mesaChama('iniRender', a);
}
function iniTira(...a) {
  return mesaChama('iniTira', a);
}
function invCria(...a) {
  return mesaChama('invCria', a);
}
function jogoDePes(...a) {
  return mesaChama('jogoDePes', a);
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
function moPode(...a) {
  return mesaChama('moPode', a);
}
function moSalva(...a) {
  return mesaChama('moSalva', a);
}
function moVan(...a) {
  return mesaChama('moVan', a);
}
function moVarios(...a) {
  return mesaChama('moVarios', a);
}
function monAntes(...a) {
  return mesaChama('monAntes', a);
}
function monVolta(...a) {
  return mesaChama('monVolta', a);
}
function montPode(...a) {
  return mesaChama('montPode', a);
}
function morteRola(...a) {
  return mesaChama('morteRola', a);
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
function mpSend(...a) {
  return mesaChama('mpSend', a);
}
function mpSnap(...a) {
  return mesaChama('mpSnap', a);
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
function nickMembro(...a) {
  return mesaChama('nickMembro', a);
}
function oaRecebe(...a) {
  return mesaChama('oaRecebe', a);
}
function obVolta(...a) {
  return mesaChama('obVolta', a);
}
function planoAtk(...a) {
  return mesaChama('planoAtk', a);
}
function planoN(...a) {
  return mesaChama('planoN', a);
}
function podeNL(...a) {
  return mesaChama('podeNL', a);
}
function reaSel(...a) {
  return mesaChama('reaSel', a);
}
function reacFicha(...a) {
  return mesaChama('reacFicha', a);
}
function recMarca(...a) {
  return mesaChama('recMarca', a);
}
function recPode(...a) {
  return mesaChama('recPode', a);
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
function rgLe(...a) {
  return mesaChama('rgLe', a);
}
function rodada1(...a) {
  return mesaChama('rodada1', a);
}
function rpDono(...a) {
  return mesaChama('rpDono', a);
}
function rpManda(...a) {
  return mesaChama('rpManda', a);
}
function rsReg(...a) {
  return mesaChama('rsReg', a);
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
function sesAvisoTxt(...a) {
  return mesaChama('sesAvisoTxt', a);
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
function svOpc(...a) {
  return mesaChama('svOpc', a);
}
function svPedir(...a) {
  return mesaChama('svPedir', a);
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
function tps(...a) {
  return mesaChama('tps', a);
}
function tvLiga(...a) {
  return mesaChama('tvLiga', a);
}
function tvManda(...a) {
  return mesaChama('tvManda', a);
}
function vanAtk(...a) {
  return mesaChama('vanAtk', a);
}
function verMembro(...a) {
  return mesaChama('verMembro', a);
}
function vinculoVital(...a) {
  return mesaChama('vinculoVital', a);
}
function zonaMolde(...a) {
  return mesaChama('zonaMolde', a);
}
/* exported carregaMesa, ACOES_DA_MESA, acAbre, acQuem, ajudaFaz, almCorpo, almLe, alvoSet, andGrava, andModal, andares, animarObjetosHTML, aoeIniciar, areaAuto, areaDe, atkConf, atkReage, auraMinha, auraPub, cbPode, cenasModalHTML, chatEnvia, cmGate, companheiroCria, companheiroHTML, concMudou, conjReage, corcelCria, cruzaMuro, curaAlvos, dFeito, dFeitoAdd, danoAplica, danoCalc, danoDe, defDe, defPainel, divPo, dsfTx, dsfUlt, dsfVolta, ecoGasta, ecoMagTp, ecoPede, ecoSet, ecoTemAc, efAtacou, efDanoMuda, efDesvia, efMagia, efMolde, efPoe, efRevida, efSalva0, efSalvou, efTira, empurra, encAbre, fxAtaque, fxOn, fxPlay, grpSem, igPoe, imgGradeHTML, imgVer, iniAvanca, iniRender, iniTira, invCria, jogoDePes, mesaAplica, moApaga, moCarrega, moPode, moSalva, moVan, moVarios, monAntes, monVolta, montPode, morteRola, mpCarregaMeta, mpCarregaToks, mpCentro, mpDadosSalva, mpFerrFecha, mpFloat, mpGradeBoxHTML, mpMapaModalHTML, mpMundo, mpNovoTok, mpPingFx, mpRender, mpSelRender, mpSend, mpSnap, mpSubFecha, mpToksRender, mpTrocaImg, mpUnsub, mselRender, nickMembro, oaRecebe, obVolta, planoAtk, planoN, podeNL, reaSel, reacFicha, recMarca, recPode, renderSessao, renderSessaoBar, renderSessoes, rgGrava, rgLe, rodada1, rpDono, rpManda, rsReg, saqueModalHTML, saques, sconcRola, sesAbrir, sesAvisoTxt, sesCodigo, sesDock, sesFichasAtualiza, sesPublica, sesPuxaMembros, sfxFecha, sfxPara, sqItensTxt, sqPegos, sqRecebeModal, svOpc, svPedir, tkaPinta, tokCols, tokMonCria, tpBoxHTML, tpRender, tps, tvLiga, tvManda, vanAtk, verMembro, vinculoVital, zonaMolde */
