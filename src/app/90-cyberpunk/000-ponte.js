/* Feito por ferramentas/separa-pasta.js cyberpunk ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   O que a mesa, o núcleo e as telas usam do Cyberpunk fica nesta pasta; o resto (desenho da ficha, ações dos botões, contas que
   só os módulos cpr-* e net usam) é o módulo src/mod/cyberpunk, que só quem abre algo do Cyberpunk baixa.
   Os módulos cpr-* e net carregam por moduloCpr (001), que espera este: para eles, as funções já são as de verdade.
   As provisórias carregam o módulo e chamam a de verdade; quando ele chega, troca cada uma (999-ponte.js do módulo). */
let cyberpunkCarregando = null;
function carregaCyberpunk() {
  // o catálogo (sob demanda) vem antes: as contas da ficha usam CPR
  const baixa = () => carregaCpr().then(() => modulo('cyberpunk'));
  return cyberpunkCarregando || (cyberpunkCarregando = baixa().catch(e => ((cyberpunkCarregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of [
  'cpAba',
  'cpAbl',
  'cpAces',
  'cpAdd',
  'cpAgarraGanhou',
  'cpAgarraSoltar',
  'cpAgarrar',
  'cpAtqVai',
  'cpCobCria',
  'cpCobPre',
  'cpConduz',
  'cpConfirmaSim',
  'cpConserta',
  'cpCritRola',
  'cpCura',
  'cpCyAbre',
  'cpCyBase',
  'cpCyNovo',
  'cpDano',
  'cpDanoBriga',
  'cpDanoMesa',
  'cpDefRola',
  'cpDel',
  'cpDerrubar',
  'cpDesc',
  'cpDesencrava',
  'cpDroga',
  'cpEditaAt',
  'cpEfeitoTira',
  'cpEncarada',
  'cpEscudo',
  'cpEsp',
  'cpEstrangular',
  'cpFamAdd',
  'cpFamUp',
  'cpFamUpTira',
  'cpFonte',
  'cpGerador',
  'cpGran',
  'cpGranAdd',
  'cpHumAj',
  'cpHumInc',
  'cpHumZera',
  'cpIni',
  'cpInimigoDuplica',
  'cpInimigoEdita',
  'cpLadoAbre',
  'cpLadoPv',
  'cpManobraMesa',
  'cpMed',
  'cpMorte',
  'cpNetApagaFogo',
  'cpNetConectaMapa',
  'cpNetMesa',
  'cpNetPorCancela',
  'cpNetScanner',
  'cpPM',
  'cpPmGanha',
  'cpPmTira',
  'cpPv',
  'cpQh',
  'cpRecarga',
  'cpRecebe',
  'cpReforco',
  'cpReforcoPoe',
  'cpRola',
  'cpRolaX',
  'cpSaque',
  'cpSol',
  'cpSor',
  'cpTiro',
  'cpTokEd',
  'cpTokEtapa',
  'cpTopoFaz',
  'cpTopoMais',
  'cpVeicAdd',
  'cpVeicBate',
  'cpVeicControle',
  'cpVeicDel',
  'cpVeicManobra',
  'cpVeicPde',
  'cpVeicRecarrega',
  'cpVeicToken',
  'cpVolta',
  'cpatq'
])
  act[a] = function provisoria(...args) {
    return carregaCyberpunk().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?cyberpunk=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/cyberpunk=depois/.test(location.search)) carregaCyberpunk();
}
// no site publicado ele vem com calma, 1 s depois da primeira tela, e só para quem está no modo Cyberpunk; quem joga D&D ou
// SW5e não baixa (emSegundoPlano revê a cada troca de tela)
else aoIniciar(() => emSegundoPlano(carregaCyberpunk, 1000, () => modoSis() === 'cpr'));
function cyberpunkChama(nome, args) {
  carregaCyberpunk().then(() => window[nome](...args));
  return undefined;
}
/* a ficha avisa que está carregando e só se desenha se a pessoa ainda estiver nela quando o módulo chegar */
function cpRenderFicha() {
  const alvo = FR.ab ? $('#fichaRapB') : $('#v-ficha');
  const aviso = texto => {
    if (alvo) alvo.innerHTML = `<div class="card"><p class="mute" style="margin:0">${texto}</p></div>`;
  };
  const aindaNaFicha = () => (view === 'ficha' || FR.ab) && F() && ehCpr(F());
  aviso('Carregando o conteúdo do Cyberpunk…');
  carregaCyberpunk().then(
    () => aindaNaFicha() && renderFicha(),
    () => aindaNaFicha() && aviso('Não deu para baixar o conteúdo do Cyberpunk. Confira a conexão e tente de novo.')
  );
}
function cpArea(...a) {
  return cyberpunkChama('cpArea', a);
}
function cpArmaEncrava(...a) {
  return cyberpunkChama('cpArmaEncrava', a);
}
function cpArmaExtrasAtaque(...a) {
  return cyberpunkChama('cpArmaExtrasAtaque', a);
}
function cpArmaTipo(...a) {
  return cyberpunkChama('cpArmaTipo', a);
}
function cpArmasDoVeiculo(...a) {
  return cyberpunkChama('cpArmasDoVeiculo', a);
}
function cpAtqFonte(...a) {
  return cyberpunkChama('cpAtqFonte', a);
}
function cpBase(...a) {
  return cyberpunkChama('cpBase', a);
}
function cpBrigaDano(...a) {
  return cyberpunkChama('cpBrigaDano', a);
}
function cpBtn(...a) {
  return cyberpunkChama('cpBtn', a);
}
function cpCobEntre(...a) {
  return cyberpunkChama('cpCobEntre', a);
}
function cpColunas(...a) {
  return cyberpunkChama('cpColunas', a);
}
function cpConfirma(...a) {
  return cyberpunkChama('cpConfirma', a);
}
function cpCustoHab(...a) {
  return cyberpunkChama('cpCustoHab', a);
}
function cpDV(...a) {
  return cyberpunkChama('cpDV', a);
}
function cpDVA(...a) {
  return cyberpunkChama('cpDVA', a);
}
function cpDanoLe(...a) {
  return cyberpunkChama('cpDanoLe', a);
}
function cpDanoRolaTx(...a) {
  return cyberpunkChama('cpDanoRolaTx', a);
}
function cpDepoisDoClique(...a) {
  return cyberpunkChama('cpDepoisDoClique', a);
}
function cpEhBase(...a) {
  return cyberpunkChama('cpEhBase', a);
}
function cpFok(...a) {
  return cyberpunkChama('cpFok', a);
}
function cpGastaAtq(...a) {
  return cyberpunkChama('cpGastaAtq', a);
}
function cpGranArmas(...a) {
  return cyberpunkChama('cpGranArmas', a);
}
function cpGranSelHTML(...a) {
  return cyberpunkChama('cpGranSelHTML', a);
}
function cpIn(...a) {
  return cyberpunkChama('cpIn', a);
}
function cpModos(...a) {
  return cyberpunkChama('cpModos', a);
}
function cpMostra(...a) {
  return cyberpunkChama('cpMostra', a);
}
function cpMunNoAtaque(...a) {
  return cyberpunkChama('cpMunNoAtaque', a);
}
function cpNetCaixa(...a) {
  return cyberpunkChama('cpNetCaixa', a);
}
function cpNetCarnalNaRodada(...a) {
  return cyberpunkChama('cpNetCarnalNaRodada', a);
}
function cpNetComecaAPor(...a) {
  return cyberpunkChama('cpNetComecaAPor', a);
}
function cpNomadeHTML(...a) {
  return cyberpunkChama('cpNomadeHTML', a);
}
function cpPelaNet(...a) {
  return cyberpunkChama('cpPelaNet', a);
}
function cpPtQuad(...a) {
  return cyberpunkChama('cpPtQuad', a);
}
function cpRascunhoLimpa(...a) {
  return cyberpunkChama('cpRascunhoLimpa', a);
}
function cpRedeArmasHTML(...a) {
  return cyberpunkChama('cpRedeArmasHTML', a);
}
function cpRedeResolve(...a) {
  return cyberpunkChama('cpRedeResolve', a);
}
function cpReforcoTabelaHTML(...a) {
  return cyberpunkChama('cpReforcoTabelaHTML', a);
}
function cpSlotDe(...a) {
  return cyberpunkChama('cpSlotDe', a);
}
function cpSolGasto(...a) {
  return cyberpunkChama('cpSolGasto', a);
}
function cpTemKit(...a) {
  return cyberpunkChama('cpTemKit', a);
}
function cpTokListaHTML(...a) {
  return cyberpunkChama('cpTokListaHTML', a);
}
function cpVeicGastaMun(...a) {
  return cyberpunkChama('cpVeicGastaMun', a);
}
function cpVeicHTML(...a) {
  return cyberpunkChama('cpVeicHTML', a);
}
function cpiN(...a) {
  return cyberpunkChama('cpiN', a);
}
function cwLinha(...a) {
  return cyberpunkChama('cwLinha', a);
}
function cwLinhas(...a) {
  return cyberpunkChama('cwLinhas', a);
}
function cwMin(...a) {
  return cyberpunkChama('cwMin', a);
}
function cwOpcNome(...a) {
  return cyberpunkChama('cwOpcNome', a);
}
function cwPac(...a) {
  return cyberpunkChama('cwPac', a);
}
function cwTemEsp(...a) {
  return cyberpunkChama('cwTemEsp', a);
}
/* exported carregaCyberpunk, cpArea, cpArmaEncrava, cpArmaExtrasAtaque, cpArmaTipo, cpArmasDoVeiculo, cpAtqFonte, cpBase, cpBrigaDano, cpBtn, cpCobEntre, cpColunas, cpConfirma, cpCustoHab, cpDV, cpDVA, cpDanoLe, cpDanoRolaTx, cpDepoisDoClique, cpEhBase, cpFok, cpGastaAtq, cpGranArmas, cpGranSelHTML, cpIn, cpModos, cpMostra, cpMunNoAtaque, cpNetCaixa, cpNetCarnalNaRodada, cpNetComecaAPor, cpNomadeHTML, cpPelaNet, cpPtQuad, cpRascunhoLimpa, cpRedeArmasHTML, cpRedeResolve, cpReforcoTabelaHTML, cpRenderFicha, cpSlotDe, cpSolGasto, cpTemKit, cpTokListaHTML, cpVeicGastaMun, cpVeicHTML, cpiN, cwLinha, cwLinhas, cwMin, cwOpcNome, cwPac, cwTemEsp */
