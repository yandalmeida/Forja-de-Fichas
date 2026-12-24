/* Feito por ferramentas/separa-pasta.js mesa ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   A maior parte da mesa virtual é o módulo src/mod/mesa, baixado só quando alguém entra numa mesa (ou com calma, alguns segundos depois da primeira tela).
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (sem SESSAO (fora de uma mesa) e sem TV), as que não estão em
   MESA_SEMPRE não fazem nada. */
const MESA_SEMPRE = new Set(['renderSessoes', 'renderSessao', 'abreMesa', 'verMembro', 'ligaTv', 'sesPuxaMembros', 'desenhaArteDosTokens']);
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
function esperaReacaoDeCa(...a) {
  return mesaChama('esperaReacaoDeCa', a);
}
function quemReageACa(...a) {
  return mesaChama('quemReageACa', a);
}
function usaAjuda(...a) {
  return mesaChama('usaAjuda', a);
}
function marcaAlvos(...a) {
  return mesaChama('marcaAlvos', a);
}
function gravaAndar(...a) {
  return mesaChama('gravaAndar', a);
}
function janelaDeAndares(...a) {
  return mesaChama('janelaDeAndares', a);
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
function avisoDoAtaque(...a) {
  return mesaChama('avisoDoAtaque', a);
}
function ataquesPorAcao(...a) {
  return mesaChama('ataquesPorAcao', a);
}
function reacoesAoAtaque(...a) {
  return mesaChama('reacoesAoAtaque', a);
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
function publicaAuras(...a) {
  return mesaChama('publicaAuras', a);
}
function raioDaAura(...a) {
  return mesaChama('raioDaAura', a);
}
function auraSvBonus(...a) {
  return mesaChama('auraSvBonus', a);
}
function gastaReacao(...a) {
  return mesaChama('gastaReacao', a);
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
function opcoesDeContramagica(...a) {
  return mesaChama('opcoesDeContramagica', a);
}
function podeContramagica(...a) {
  return mesaChama('podeContramagica', a);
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
function divideMoedas(...a) {
  return mesaChama('divideMoedas', a);
}
function dsfAplica(...a) {
  return mesaChama('dsfAplica', a);
}
function desenhaDesfazerDoMestre(...a) {
  return mesaChama('desenhaDesfazerDoMestre', a);
}
function temAcaoSobrando(...a) {
  return mesaChama('temAcaoSobrando', a);
}
function efDanoMuda(...a) {
  return mesaChama('efDanoMuda', a);
}
function imagemDesvia(...a) {
  return mesaChama('imagemDesvia', a);
}
function poeEfeito(...a) {
  return mesaChama('poeEfeito', a);
}
function efeitoRevida(...a) {
  return mesaChama('efeitoRevida', a);
}
function tiraEfeito(...a) {
  return mesaChama('tiraEfeito', a);
}
function empurra(...a) {
  return mesaChama('empurra', a);
}
function abreEncontro(...a) {
  return mesaChama('abreEncontro', a);
}
function coresDoEfeito(...a) {
  return mesaChama('coresDoEfeito', a);
}
function mostraEfeitoVisual(...a) {
  return mesaChama('mostraEfeitoVisual', a);
}
function tiraDoGrupo(...a) {
  return mesaChama('tiraDoGrupo', a);
}
function imgGradeHTML(...a) {
  return mesaChama('imgGradeHTML', a);
}
function abreImagem(...a) {
  return mesaChama('abreImagem', a);
}
function iniAvanca(...a) {
  return mesaChama('iniAvanca', a);
}
function iniciativaAberta(...a) {
  return mesaChama('iniciativaAberta', a);
}
function iniRender(...a) {
  return mesaChama('iniRender', a);
}
function tiraDaIniciativa(...a) {
  return mesaChama('tiraDaIniciativa', a);
}
function criaInvocacao(...a) {
  return mesaChama('criaInvocacao', a);
}
function mesaAplica(...a) {
  return mesaChama('mesaAplica', a);
}
function apagaObjetos(...a) {
  return mesaChama('apagaObjetos', a);
}
function moCarrega(...a) {
  return mesaChama('moCarrega', a);
}
function podeMexerNoObjeto(...a) {
  return mesaChama('podeMexerNoObjeto', a);
}
function gravaObjeto(...a) {
  return mesaChama('gravaObjeto', a);
}
function gravaVariosObjetos(...a) {
  return mesaChama('gravaVariosObjetos', a);
}
function antesDoAtaqueDoMonstro(...a) {
  return mesaChama('antesDoAtaqueDoMonstro', a);
}
function ataquesDoMonstro(...a) {
  return mesaChama('ataquesDoMonstro', a);
}
function devolveUsoDoMonstro(...a) {
  return mesaChama('devolveUsoDoMonstro', a);
}
function podeMontar(...a) {
  return mesaChama('podeMontar', a);
}
function mpCarregaMeta(...a) {
  return mesaChama('mpCarregaMeta', a);
}
function mpCarregaToks(...a) {
  return mesaChama('mpCarregaToks', a);
}
function centroDaTela(...a) {
  return mesaChama('centroDaTela', a);
}
function mpDadosSalva(...a) {
  return mesaChama('mpDadosSalva', a);
}
function mpFerrFecha(...a) {
  return mesaChama('mpFerrFecha', a);
}
function numeroFlutuante(...a) {
  return mesaChama('numeroFlutuante', a);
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
function pontoNoMapa(...a) {
  return mesaChama('pontoNoMapa', a);
}
function mpNovoTok(...a) {
  return mesaChama('mpNovoTok', a);
}
function mostraPing(...a) {
  return mesaChama('mostraPing', a);
}
function desenhaMapa(...a) {
  return mesaChama('desenhaMapa', a);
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
function desligaCanal(...a) {
  return mesaChama('desligaCanal', a);
}
function mselRender(...a) {
  return mesaChama('mselRender', a);
}
function textoEmMetros(...a) {
  return mesaChama('textoEmMetros', a);
}
function quantosAtaques(...a) {
  return mesaChama('quantosAtaques', a);
}
function nickMembro(...a) {
  return mesaChama('nickMembro', a);
}
function recebeOportunidade(...a) {
  return mesaChama('recebeOportunidade', a);
}
function desfazObjeto(...a) {
  return mesaChama('desfazObjeto', a);
}
function motivoDeNaoAgir(...a) {
  return mesaChama('motivoDeNaoAgir', a);
}
function marcaRecarga(...a) {
  return mesaChama('marcaRecarga', a);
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
function gravaRegras(...a) {
  return mesaChama('gravaRegras', a);
}
function leRegrasDaTela(...a) {
  return mesaChama('leRegrasDaTela', a);
}
function donoDaReacao(...a) {
  return mesaChama('donoDaReacao', a);
}
function mandaReacao(...a) {
  return mesaChama('mandaReacao', a);
}
function pedeReacao(...a) {
  return mesaChama('pedeReacao', a);
}
function desfazNoResumo(...a) {
  return mesaChama('desfazNoResumo', a);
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
function abreMesa(...a) {
  return mesaChama('abreMesa', a);
}
function sesCodigo(...a) {
  return mesaChama('sesCodigo', a);
}
function desenhaBotaoDaMesa(...a) {
  return mesaChama('desenhaBotaoDaMesa', a);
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
function fechaSons(...a) {
  return mesaChama('fechaSons', a);
}
function paraSons(...a) {
  return mesaChama('paraSons', a);
}
function sqItensTxt(...a) {
  return mesaChama('sqItensTxt', a);
}
function quemPegouSaque(...a) {
  return mesaChama('quemPegouSaque', a);
}
function sqRecebeModal(...a) {
  return mesaChama('sqRecebeModal', a);
}
function salvaguardaDeCon(...a) {
  return mesaChama('salvaguardaDeCon', a);
}
function pedeSalvaguarda(...a) {
  return mesaChama('pedeSalvaguarda', a);
}
function temRecarga(...a) {
  return mesaChama('temRecarga', a);
}
function desenhaArteDosTokens(...a) {
  return mesaChama('desenhaArteDosTokens', a);
}
function gravaColunasDoToken(...a) {
  return mesaChama('gravaColunasDoToken', a);
}
function tokMonCria(...a) {
  return mesaChama('tokMonCria', a);
}
function tpBoxHTML(...a) {
  return mesaChama('tpBoxHTML', a);
}
function desenhaPassagens(...a) {
  return mesaChama('desenhaPassagens', a);
}
function passagensDoMapa(...a) {
  return mesaChama('passagensDoMapa', a);
}
function ligaTv(...a) {
  return mesaChama('ligaTv', a);
}
function mandaParaTv(...a) {
  return mesaChama('mandaParaTv', a);
}
function usaEscudo(...a) {
  return mesaChama('usaEscudo', a);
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
/* exported carregaMesa, esperaReacaoDeCa, quemReageACa, usaAjuda, marcaAlvos, gravaAndar, janelaDeAndares, andares, animarObjetosHTML, aoeIniciar, avisoDoAtaque, ataquesPorAcao, reacoesAoAtaque, auraDados, auraFontes, auraPerto, publicaAuras, raioDaAura, auraSvBonus, gastaReacao, cbVezNome, cenasModalHTML, chatEnvia, opcoesDeContramagica, podeContramagica, companheiroCria, companheiroHTML, concMinha, conjReage, corcelCria, cruzaMuro, jaResolvidos, dFeitoAdd, danoAplica, aplicaDanoDe, divideMoedas, dsfAplica, desenhaDesfazerDoMestre, temAcaoSobrando, efDanoMuda, imagemDesvia, poeEfeito, efeitoRevida, tiraEfeito, empurra, abreEncontro, coresDoEfeito, mostraEfeitoVisual, tiraDoGrupo, imgGradeHTML, abreImagem, iniAvanca, iniciativaAberta, iniRender, tiraDaIniciativa, criaInvocacao, mesaAplica, apagaObjetos, moCarrega, podeMexerNoObjeto, gravaObjeto, gravaVariosObjetos, antesDoAtaqueDoMonstro, ataquesDoMonstro, devolveUsoDoMonstro, podeMontar, mpCarregaMeta, mpCarregaToks, centroDaTela, mpDadosSalva, mpFerrFecha, numeroFlutuante, mpFogTapa, mpGradeBoxHTML, mpMapaModalHTML, pontoNoMapa, mpNovoTok, mostraPing, desenhaMapa, mpSelRender, mandaParaMesa, encaixaNaGrade, mpSubFecha, mpToksRender, mpTrocaImg, desligaCanal, mselRender, textoEmMetros, quantosAtaques, nickMembro, recebeOportunidade, desfazObjeto, motivoDeNaoAgir, marcaRecarga, renderSessao, renderSessaoBar, renderSessoes, gravaRegras, leRegrasDaTela, donoDaReacao, mandaReacao, pedeReacao, desfazNoResumo, registraNoResumo, saqueModalHTML, saques, sconcRola, abreMesa, sesCodigo, desenhaBotaoDaMesa, sesFichasAtualiza, sesPublica, sesPuxaMembros, fechaSons, paraSons, sqItensTxt, quemPegouSaque, sqRecebeModal, salvaguardaDeCon, pedeSalvaguarda, temRecarga, desenhaArteDosTokens, gravaColunasDoToken, tokMonCria, tpBoxHTML, desenhaPassagens, passagensDoMapa, ligaTv, mandaParaTv, usaEscudo, vantagemNoAtaque, verMembro, zonaVigia */
