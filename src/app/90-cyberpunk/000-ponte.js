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
  if (!/cyberpunk=depois/.test(location.search)) aoIniciar(carregaCyberpunk);
}
// no site publicado ele vem com calma, 1 s depois da primeira tela, e só para quem está no modo Cyberpunk; quem joga D&D ou
// SW5e não baixa (emSegundoPlano revê a cada troca de tela)
else aoIniciar(() => emSegundoPlano(carregaCyberpunk, 1000, () => modoDoSite() === 'cpr'));
function cyberpunkChama(nome, args) {
  carregaCyberpunk().then(() => window[nome](...args));
  return undefined;
}
/* a ficha avisa que está carregando e só se desenha se a pessoa ainda estiver nela quando o módulo chegar */
function cpDesenhaFicha() {
  const alvo = FICHA_RAPIDA.ab ? $('#fichaRapB') : $('#v-ficha');
  const aviso = texto => {
    if (alvo) alvo.innerHTML = `<div class="card"><p class="mute" style="margin:0">${texto}</p></div>`;
  };
  const aindaNaFicha = () => (view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && ehCpr(fichaAberta());
  aviso('Carregando o conteúdo do Cyberpunk…');
  carregaCyberpunk().then(
    () => aindaNaFicha() && desenhaFicha(),
    () => aindaNaFicha() && aviso('Não deu para baixar o conteúdo do Cyberpunk. Confira a conexão e tente de novo.')
  );
}
function cpEhArmaDeArea(...a) {
  return cyberpunkChama('cpEhArmaDeArea', a);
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
function cpQuemAtaca(...a) {
  return cyberpunkChama('cpQuemAtaca', a);
}
function cpBaseDaPericia(...a) {
  return cyberpunkChama('cpBaseDaPericia', a);
}
function cpBrigaDano(...a) {
  return cyberpunkChama('cpBrigaDano', a);
}
function cpBotaoHTML(...a) {
  return cyberpunkChama('cpBotaoHTML', a);
}
function cpCoberturaEntre(...a) {
  return cyberpunkChama('cpCoberturaEntre', a);
}
function cpDivideEmColunas(...a) {
  return cyberpunkChama('cpDivideEmColunas', a);
}
function cpConfirma(...a) {
  return cyberpunkChama('cpConfirma', a);
}
function cpCustoDaHabilidade(...a) {
  return cyberpunkChama('cpCustoDaHabilidade', a);
}
function cpDvDoAlcance(...a) {
  return cyberpunkChama('cpDvDoAlcance', a);
}
function cpDvDaRajada(...a) {
  return cyberpunkChama('cpDvDaRajada', a);
}
function cpLeDano(...a) {
  return cyberpunkChama('cpLeDano', a);
}
function cpDanoRolaTexto(...a) {
  return cyberpunkChama('cpDanoRolaTexto', a);
}
function cpDepoisDoClique(...a) {
  return cyberpunkChama('cpDepoisDoClique', a);
}
function cpEhPecaBase(...a) {
  return cyberpunkChama('cpEhPecaBase', a);
}
function cpFonteLiberada(...a) {
  return cyberpunkChama('cpFonteLiberada', a);
}
function cpGastaAtaque(...a) {
  return cyberpunkChama('cpGastaAtaque', a);
}
function cpGranadasComoArmas(...a) {
  return cyberpunkChama('cpGranadasComoArmas', a);
}
function cpGranSelecionadoHTML(...a) {
  return cyberpunkChama('cpGranSelecionadoHTML', a);
}
function cpCampoHTML(...a) {
  return cyberpunkChama('cpCampoHTML', a);
}
function cpModosDeDisparo(...a) {
  return cyberpunkChama('cpModosDeDisparo', a);
}
function cpMostraRolagem(...a) {
  return cyberpunkChama('cpMostraRolagem', a);
}
function cpEfeitoDaMunicao(...a) {
  return cyberpunkChama('cpEfeitoDaMunicao', a);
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
function cpQuadradosAte(...a) {
  return cyberpunkChama('cpQuadradosAte', a);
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
function cpCaixaDaPeca(...a) {
  return cyberpunkChama('cpCaixaDaPeca', a);
}
function cpPontosGastosDoSolo(...a) {
  return cyberpunkChama('cpPontosGastosDoSolo', a);
}
function cpTemKit(...a) {
  return cyberpunkChama('cpTemKit', a);
}
function cpTokenListaHTML(...a) {
  return cyberpunkChama('cpTokenListaHTML', a);
}
function cpVeiculoGastaMunicao(...a) {
  return cyberpunkChama('cpVeiculoGastaMunicao', a);
}
function cpVeiculoHTML(...a) {
  return cyberpunkChama('cpVeiculoHTML', a);
}
function cpNomeSimples(...a) {
  return cyberpunkChama('cpNomeSimples', a);
}
function cwLinhaDaPericia(...a) {
  return cyberpunkChama('cwLinhaDaPericia', a);
}
function cwLinhasDePericia(...a) {
  return cyberpunkChama('cwLinhasDePericia', a);
}
function cwNivelMinimo(...a) {
  return cyberpunkChama('cwNivelMinimo', a);
}
function cwNomeDaOpcao(...a) {
  return cyberpunkChama('cwNomeDaOpcao', a);
}
function cwPacoteDoPapel(...a) {
  return cyberpunkChama('cwPacoteDoPapel', a);
}
function cwPedeEspecialidade(...a) {
  return cyberpunkChama('cwPedeEspecialidade', a);
}
/* exported carregaCyberpunk, cpEhArmaDeArea, cpArmaEncrava, cpArmaExtrasAtaque, cpArmaTipo, cpArmasDoVeiculo, cpQuemAtaca, cpBaseDaPericia, cpBrigaDano, cpBotaoHTML, cpCoberturaEntre, cpDivideEmColunas, cpConfirma, cpCustoDaHabilidade, cpDvDoAlcance, cpDvDaRajada, cpLeDano, cpDanoRolaTexto, cpDepoisDoClique, cpEhPecaBase, cpFonteLiberada, cpGastaAtaque, cpGranadasComoArmas, cpGranSelecionadoHTML, cpCampoHTML, cpModosDeDisparo, cpMostraRolagem, cpEfeitoDaMunicao, cpNetCaixa, cpNetCarnalNaRodada, cpNetComecaAPor, cpNomadeHTML, cpPelaNet, cpQuadradosAte, cpRascunhoLimpa, cpRedeArmasHTML, cpRedeResolve, cpReforcoTabelaHTML, cpDesenhaFicha, cpCaixaDaPeca, cpPontosGastosDoSolo, cpTemKit, cpTokenListaHTML, cpVeiculoGastaMunicao, cpVeiculoHTML, cpNomeSimples, cwLinhaDaPericia, cwLinhasDePericia, cwNivelMinimo, cwNomeDaOpcao, cwPacoteDoPapel, cwPedeEspecialidade */
