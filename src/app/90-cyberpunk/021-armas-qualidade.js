function cpEscudoAtivo(ficha) {
  const e = ficha && ficha.cp && ficha.cp.escudo;
  return !!(e && e.on && e.pv > 0 && cpTemEscudo(ficha));
}
/* o escudo só aparece para quem tem um: no equipamento (texto com "escudo") ou o cyberware Escudo Embutido.
   Quem já estava com o escudo erguido continua vendo o controle, para poder soltar. */
function cpEscudoEmbutido(ficha) {
  return typeof cpCyberContagem === 'function' && !!cpCyberContagem(ficha).escudo_emb;
}
function cpTemEscudo(ficha) {
  const x = ficha.cp;
  return cpEscudoEmbutido(ficha) || /escudo/i.test(x.equip || '') || !!(x.escudo && x.escudo.on);
}
/* chamada no cpDanoAtaqueFicha: o escudo erguido leva o ataque inteiro; devolve o texto ou '' se não havia escudo */
function cpEscudoLevaDano(ficha, valor) {
  if (!cpEscudoAtivo(ficha)) return '';
  const e = ficha.cp.escudo;
  e.pv = Math.max(0, e.pv - valor);
  return 'O escudo levou ' + valor + (e.pv > 0 ? ' (sobram ' + e.pv + ' PV)' : ' e quebrou');
}
