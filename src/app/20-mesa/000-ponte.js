/* Feito por ferramentas/separa-pasta.js mesa ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   A maior parte da mesa virtual é o módulo src/mod/mesa, baixado só quando alguém entra numa mesa (ou com calma, alguns segundos depois da primeira tela).
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (sem SESSAO (fora de uma mesa) e sem TV), as que não estão em
   MESA_SEMPRE não fazem nada. */
const MESA_SEMPRE = new Set(['desenhaListaDeMesas', 'desenhaMesa', 'abreMesa', 'verMembro', 'ligaTv', 'puxaMembros', 'desenhaArteDosTokens']);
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
  'descabre',
  'descnovo',
  'desctipo',
  'descquem',
  'desclembra',
  'descdado',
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
  'monalvo',
  'monacao',
  'mongrupo',
  'gruver',
  'gruaplica',
  'monchama',
  'moninvoca',
  'mondivide',
  'encomeca',
  'tabtira',
  'encsorteia',
  'encchefe',
  'monlanca',
  'monescolhe',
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
  'animamortos',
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
function poeVariasCriaturas(...a) {
  return mesaChama('poeVariasCriaturas', a);
}
function mortosAnimadosHTML(...a) {
  return mesaChama('mortosAnimadosHTML', a);
}
function animarObjetosHTML(...a) {
  return mesaChama('animarObjetosHTML', a);
}
function comecaArea(...a) {
  return mesaChama('comecaArea', a);
}
function escolhePersonagemDaMesa(...a) {
  return mesaChama('escolhePersonagemDaMesa', a);
}
function insisteNaRede(...a) {
  return mesaChama('insisteNaRede', a);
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
function condicoesNoAtaque(...a) {
  return mesaChama('condicoesNoAtaque', a);
}
function condicoesNaSalvaguarda(...a) {
  return mesaChama('condicoesNaSalvaguarda', a);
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
function auraSalvaguardaBonus(...a) {
  return mesaChama('auraSalvaguardaBonus', a);
}
function gastaReacao(...a) {
  return mesaChama('gastaReacao', a);
}
function nomeDeQuemEstaNaVez(...a) {
  return mesaChama('nomeDeQuemEstaNaVez', a);
}
function cenasJanelaHTML(...a) {
  return mesaChama('cenasJanelaHTML', a);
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
function cuidaDaMinhaConcentracao(...a) {
  return mesaChama('cuidaDaMinhaConcentracao', a);
}
function magiasDaAcaoHTML(...a) {
  return mesaChama('magiasDaAcaoHTML', a) || ''; // mod/mesa/163
}
function continuaMagiaDoMonstro(...a) {
  return mesaChama('continuaMagiaDoMonstro', a);
}
function leAcaoDoMonstro(...a) {
  return mesaChama('leAcaoDoMonstro', a);
}
function leAura(...a) {
  return mesaChama('leAura', a);
}
function magiasDaAcao(...a) {
  return mesaChama('magiasDaAcao', a);
}
function areaDaAcao(...a) {
  return mesaChama('areaDaAcao', a);
}
function leAtaque(...a) {
  return mesaChama('leAtaque', a);
}
function leResultadoDaTabela(...a) {
  return mesaChama('leResultadoDaTabela', a);
}
function encontroTodos(...a) {
  return mesaChama('encontroTodos', a);
}
function criaturaPeloNome(...a) {
  return mesaChama('criaturaPeloNome', a);
}
function invocacaoDaAcaoHTML(...a) {
  return mesaChama('invocacaoDaAcaoHTML', a) || ''; // mod/mesa/167
}
function leInvocacao(...a) {
  return mesaChama('leInvocacao', a);
}
function quedaReageSw(...a) {
  return mesaChama('quedaReageSw', a);
}
function conjuracaoReage(...a) {
  return mesaChama('conjuracaoReage', a);
}
function corcelCria(...a) {
  return mesaChama('corcelCria', a);
}
function insereTokensComFotos(...a) {
  return mesaChama('insereTokensComFotos', a); // mod/mesa/108
}
function montariaNoMapa(...a) {
  return mesaChama('montariaNoMapa', a); // mod/mesa/156
}
function montariaMandaPvAoToken(...a) {
  return mesaChama('montariaMandaPvAoToken', a);
}
function cruzaMuro(...a) {
  return mesaChama('cruzaMuro', a);
}
function jaResolvidos(...a) {
  return mesaChama('jaResolvidos', a);
}
function marcaResolvido(...a) {
  return mesaChama('marcaResolvido', a);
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
function desfazerAplica(...a) {
  return mesaChama('desfazerAplica', a);
}
function desenhaDesfazerDoMestre(...a) {
  return mesaChama('desenhaDesfazerDoMestre', a);
}
function temAcaoSobrando(...a) {
  return mesaChama('temAcaoSobrando', a);
}
function efeitoDanoMuda(...a) {
  return mesaChama('efeitoDanoMuda', a);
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
function barreiraContraMagia(...a) {
  return mesaChama('barreiraContraMagia', a);
}
function imuneCondicao(...a) {
  return mesaChama('imuneCondicao', a);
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
function imagemGradeHTML(...a) {
  return mesaChama('imagemGradeHTML', a);
}
function abreImagem(...a) {
  return mesaChama('abreImagem', a);
}
function iniciativaAvanca(...a) {
  return mesaChama('iniciativaAvanca', a);
}
function iniciativaAberta(...a) {
  return mesaChama('iniciativaAberta', a);
}
function desenhaIniciativa(...a) {
  return mesaChama('desenhaIniciativa', a);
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
function carregaObjetosDaMesa(...a) {
  return mesaChama('carregaObjetosDaMesa', a);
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
function carregaMeta(...a) {
  return mesaChama('carregaMeta', a);
}
function carregaTokens(...a) {
  return mesaChama('carregaTokens', a);
}
function centroDaTela(...a) {
  return mesaChama('centroDaTela', a);
}
function salvaDadosDoToken(...a) {
  return mesaChama('salvaDadosDoToken', a);
}
function fechaFerramentas(...a) {
  return mesaChama('fechaFerramentas', a);
}
function numeroFlutuante(...a) {
  return mesaChama('numeroFlutuante', a);
}
function nevoaTapa(...a) {
  return mesaChama('nevoaTapa', a);
}
function mapaGradeCaixaHTML(...a) {
  return mesaChama('mapaGradeCaixaHTML', a);
}
function janelaDoMapaHTML(...a) {
  return mesaChama('janelaDoMapaHTML', a);
}
function pontoNoMapa(...a) {
  return mesaChama('pontoNoMapa', a);
}
function novoToken(...a) {
  return mesaChama('novoToken', a);
}
function mostraPing(...a) {
  return mesaChama('mostraPing', a);
}
function desenhaMapa(...a) {
  return mesaChama('desenhaMapa', a);
}
function desenhaPainelDoToken(...a) {
  return mesaChama('desenhaPainelDoToken', a);
}
function mandaParaMesa(...a) {
  return mesaChama('mandaParaMesa', a);
}
function comecaTeleporte(...a) {
  return mesaChama('comecaTeleporte', a);
}
function encaixaNaGrade(...a) {
  return mesaChama('encaixaNaGrade', a);
}
function fechaPaineis(...a) {
  return mesaChama('fechaPaineis', a);
}
function desenhaMapaTokens(...a) {
  return mesaChama('desenhaMapaTokens', a);
}
function trocaImagemDoToken(...a) {
  return mesaChama('trocaImagemDoToken', a);
}
function desligaCanal(...a) {
  return mesaChama('desligaCanal', a);
}
function desenhaSelecao(...a) {
  return mesaChama('desenhaSelecao', a);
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
function desenhaMesa(...a) {
  return mesaChama('desenhaMesa', a);
}
function desenhaBarraDaMesa(...a) {
  return mesaChama('desenhaBarraDaMesa', a);
}
function desenhaListaDeMesas(...a) {
  return mesaChama('desenhaListaDeMesas', a);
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
function inspiracaoNaFalha(...a) {
  return mesaChama('inspiracaoNaFalha', a);
}
function semConcentracaoRola(...a) {
  return mesaChama('semConcentracaoRola', a);
}
function abreMesa(...a) {
  return mesaChama('abreMesa', a);
}
function mesaCodigo(...a) {
  return mesaChama('mesaCodigo', a);
}
function desenhaBotaoDaMesa(...a) {
  return mesaChama('desenhaBotaoDaMesa', a);
}
function mesaFichasAtualiza(...a) {
  return mesaChama('mesaFichasAtualiza', a);
}
function publicaNaMesa(...a) {
  return mesaChama('publicaNaMesa', a);
}
function puxaMembros(...a) {
  return mesaChama('puxaMembros', a);
}
function fechaSons(...a) {
  return mesaChama('fechaSons', a);
}
function paraSons(...a) {
  return mesaChama('paraSons', a);
}
function saqueItensTexto(...a) {
  return mesaChama('saqueItensTexto', a);
}
function quemPegouSaque(...a) {
  return mesaChama('quemPegouSaque', a);
}
function saqueRecebeJanela(...a) {
  return mesaChama('saqueRecebeJanela', a);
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
function gravaMovimento(...a) {
  return mesaChama('gravaMovimento', a);
}
function gravaColunasDoToken(...a) {
  return mesaChama('gravaColunasDoToken', a);
}
function tokenMonstroCria(...a) {
  return mesaChama('tokenMonstroCria', a);
}
function passagemCaixaHTML(...a) {
  return mesaChama('passagemCaixaHTML', a);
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
function criaZonaDaMagia(...a) {
  return mesaChama('criaZonaDaMagia', a);
}
function semVida(...a) {
  return mesaChama('semVida', a);
}
function alvosDaArea(...a) {
  return mesaChama('alvosDaArea', a);
}
function defendeDeMultiplosSw(...a) {
  return mesaChama('defendeDeMultiplosSw', a);
}
function veInvisivel(...a) {
  return mesaChama('veInvisivel', a);
}
function presencaParaMim(...a) {
  return mesaChama('presencaParaMim', a);
}
function sentidoAlcanca(...a) {
  return mesaChama('sentidoAlcanca', a);
}
function tipoDaCriatura(...a) {
  return mesaChama('tipoDaCriatura', a);
}
function sugaAVida(...a) {
  return mesaChama('sugaAVida', a);
}
function movimentoInspirador(...a) {
  return mesaChama('movimentoInspirador', a);
}
function sorteNoD20(...a) {
  return mesaChama('sorteNoD20', a);
}
function opcoesContraMagia(...a) {
  return mesaChama('opcoesContraMagia', a);
}
function avisaDoUmNatural(...a) {
  return mesaChama('avisaDoUmNatural', a);
}
function ganhaExaustao(...a) {
  return mesaChama('ganhaExaustao', a);
}
/* exported avisaDoUmNatural, ganhaExaustao, sorteNoD20, opcoesContraMagia, sugaAVida, movimentoInspirador, sentidoAlcanca, tipoDaCriatura, veInvisivel, presencaParaMim, defendeDeMultiplosSw, insisteNaRede, criaZonaDaMagia, semVida, alvosDaArea, leInvocacao, leResultadoDaTabela, encontroTodos, criaturaPeloNome, leAcaoDoMonstro, leAura, magiasDaAcao, areaDaAcao, leAtaque, condicoesNoAtaque, condicoesNaSalvaguarda, carregaMesa, esperaReacaoDeCa, quemReageACa, usaAjuda, marcaAlvos, gravaAndar, janelaDeAndares, andares, animarObjetosHTML, comecaArea, avisoDoAtaque, ataquesPorAcao, reacoesAoAtaque, auraDados, auraFontes, auraPerto, publicaAuras, raioDaAura, auraSalvaguardaBonus, gastaReacao, nomeDeQuemEstaNaVez, cenasJanelaHTML, chatEnvia, opcoesDeContramagica, podeContramagica, companheiroCria, companheiroHTML, cuidaDaMinhaConcentracao, conjuracaoReage, quedaReageSw, corcelCria, cruzaMuro, jaResolvidos, marcaResolvido, danoAplica, aplicaDanoDe, divideMoedas, desfazerAplica, desenhaDesfazerDoMestre, temAcaoSobrando, efeitoDanoMuda, imagemDesvia, poeEfeito, efeitoRevida, tiraEfeito, empurra, barreiraContraMagia, imuneCondicao, abreEncontro, coresDoEfeito, mostraEfeitoVisual, tiraDoGrupo, imagemGradeHTML, abreImagem, iniciativaAvanca, iniciativaAberta, desenhaIniciativa, tiraDaIniciativa, criaInvocacao, mesaAplica, apagaObjetos, carregaObjetosDaMesa, podeMexerNoObjeto, gravaObjeto, gravaVariosObjetos, antesDoAtaqueDoMonstro, ataquesDoMonstro, devolveUsoDoMonstro, podeMontar, carregaMeta, carregaTokens, centroDaTela, salvaDadosDoToken, fechaFerramentas, numeroFlutuante, nevoaTapa, mapaGradeCaixaHTML, janelaDoMapaHTML, pontoNoMapa, novoToken, mostraPing, desenhaMapa, desenhaPainelDoToken, mandaParaMesa, encaixaNaGrade, fechaPaineis, desenhaMapaTokens, trocaImagemDoToken, desligaCanal, desenhaSelecao, textoEmMetros, quantosAtaques, nickMembro, recebeOportunidade, desfazObjeto, motivoDeNaoAgir, marcaRecarga, desenhaMesa, desenhaBarraDaMesa, desenhaListaDeMesas, gravaRegras, leRegrasDaTela, donoDaReacao, mandaReacao, pedeReacao, desfazNoResumo, registraNoResumo, saqueModalHTML, saques, semConcentracaoRola, abreMesa, mesaCodigo, desenhaBotaoDaMesa, mesaFichasAtualiza, publicaNaMesa, puxaMembros, fechaSons, paraSons, saqueItensTexto, quemPegouSaque, saqueRecebeJanela, salvaguardaDeCon, pedeSalvaguarda, temRecarga, desenhaArteDosTokens, gravaColunasDoToken, tokenMonstroCria, passagemCaixaHTML, desenhaPassagens, passagensDoMapa, ligaTv, mandaParaTv, usaEscudo, vantagemNoAtaque, verMembro, zonaVigia */
