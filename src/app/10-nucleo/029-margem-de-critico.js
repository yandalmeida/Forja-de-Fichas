/* ================= MARGEM DE CRÍTICO DA ARMA =================
   arma.mcr = quanto a margem de crítico daquela arma aumenta (1 = crítico com 19–20, 2 = com 18–20). Sem o campo, crítico só com 20.
   D&D: margens não somam; vale a melhor entre a da arma e a da classe (Campeão com arma 19–20 continua em 19–20).
   SW5e: as regras falam em "aumenta em 1", então soma com a da classe e a da propriedade afiada.
   Arma que pede sintonização só tem a margem quando sintonizada, como os outros bônus dela. */
const MAIOR_MARGEM_NO_EDITOR = 9;
const margemDaArma = arma => (itemFunciona(arma) ? Math.max(0, Math.min(18, Math.round(+arma.mcr) || 0)) : 0);
const textoDoCritico = critico => (critico >= 20 ? '20' : `${critico}–20`);

function criticoDaArma(ficha, arma, contas, afiada) {
  const daClasse = contas.crit || 20;
  const margem = margemDaArma(arma);
  return ehSw(ficha) ? Math.max(2, daClasse - afiada - margem) : Math.min(daClasse, 20 - margem, criticoDoPistoleiro(ficha, arma)); // 40-ficha/249
}
/* no SW5e a tela fala em aumento; no D&D, em faixa do d20 */
const margemSoma = item => item.mundo === 'sw5e' || modoDoSite() === 'sw5e';
const textoDaMargem = (margem, soma) => (soma ? `margem de crítico +${margem}` : `crítico com ${textoDoCritico(20 - margem)}`);
/* seletor do editor de armas e de itens */
function campoDaMargemHTML(item) {
  const soma = margemSoma(item);
  const margens = [...Array(MAIOR_MARGEM_NO_EDITOR + 1).keys()];
  if (+item.mc > MAIOR_MARGEM_NO_EDITOR) margens.push(+item.mc);
  const nome = n => (soma ? (n ? `aumenta em ${n}` : 'normal') : n ? textoDoCritico(20 - n) : 'só 20 (normal)');
  return seletorDoEditor(
    'mc',
    soma ? 'Margem de crítico' : 'Crítico com',
    margens.map(n => [n, nome(n)]),
    +item.mc || 0
  );
}
function previaDaMargem(item) {
  return margemSoma(item) ? `<b>Margem de crítico</b> +${+item.mc}` : `<b>Crítico</b> com ${textoDoCritico(20 - item.mc)}`;
}
