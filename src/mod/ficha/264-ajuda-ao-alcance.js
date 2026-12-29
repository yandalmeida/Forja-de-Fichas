/* ================= CURA OU AJUDA EM QUEM ESTÁ LONGE =================
   Estes botões agem no aliado marcado (🎯) ou, sem ninguém marcado, em você. Se o marcado está longe demais, ou é um inimigo, o motor
   (usaAcaoDoLivro, 208) avisa antes de gastar; antes, a cura caía em você sem dizer nada.
   id do botão: alcance em metros, ou uma função da situação (0 = esta escolha não mira em aliado). Botão novo com aliadoOuEu entra aqui. */
const naEscolha =
  (metros, ...valores) =>
  ({ escolha }) =>
    valores.includes(escolha) ? metros : 0;
const ALCANCE_DA_AJUDA = {
  /* bárbaro, bardo, bruxo */
  iluminacura: 18,
  guardalmas: 9,
  infusaobruxa: naEscolha(1.5, 'cura', 'temp'),
  lacaios: 18,
  magiafort: 1.5,
  refrao: 9,
  poderdivino: ({ ficha }) => ((ficha.vestigio || 'celestial') === 'celestial' ? 18 : 0),
  vingardente: 18,
  vitalunar: 36,
  /* clérigo e druida */
  bencaotrap: 9,
  bolhaprot: 18,
  guardalma24: 18,
  potentetemp: 18,
  surtotemporal: 9,
  balsamoverao: 36,
  fenomenolunar: naEscolha(9, 'cheia'),
  luacheia: 9,
  luarcura: 18,
  /* feiticeiro, ladino, mago, artífice */
  fogomagico: naEscolha(9, 'temp'),
  mestretrans: naEscolha(1.5, 'panaceia'),
  itemalquimico: naEscolha(1.5, 'antidoto'),
  movengenhoso: 9,
  visoesfuturo: 1.5,
  xadrez: naEscolha(9, 'dragao'),
  /* paladino */
  auraportador: 9,
  libertacura: 9,
  toquelivre: 1.5,
  virtudevida: 18,
  curapureza: 180,
  /* cozinheiro e Sol Sombrio */
  intoxica: 18,
  toquesol: 18
};
/* estes marcam também o inimigo que vão ferir: ele não conta como engano */
const FERE_E_CURA = ['fenomenolunar', 'toquesol'];

/* '' ou por que quem está marcado não pode receber */
function ajudaNaoChega(eu, metros, tambemInimigo) {
  const marcados = marcadosSemMim(eu);
  if (!metros || !marcados.length || aliadosMarcados(eu, metros).length) return '';
  if (marcados.some(token => !opostos(token, eu))) return 'quem está marcado passa de ' + String(metros).replace('.', ',') + ' m. Nada foi gasto.';
  return tambemInimigo ? '' : 'marque (🎯) um aliado, ou ninguém para usar em você.';
}
function faltaAlcanceDaAjuda(id, situacao) {
  const alcance = ALCANCE_DA_AJUDA[id];
  if (!alcance || !situacao.eu) return '';
  return ajudaNaoChega(situacao.eu, typeof alcance === 'function' ? alcance(situacao) : alcance, FERE_E_CURA.includes(id));
}
