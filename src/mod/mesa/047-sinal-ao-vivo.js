/* ================= SINAL AO VIVO =================
   Um ponto pequeno no canto do mapa diz se a mesa está ao vivo (o que os outros fazem chega na hora) ou
   atualizando de tempos em tempos (quando o canal cai, a mesa busca os tokens a cada 3 s). Assim quem joga
   sabe se um atraso vem da internet ou da mesa. Só troca o texto quando o estado muda, para não mexer no DOM à toa. */
let sinalAoVivoAnterior = null;
function mostraSinalAoVivo() {
  const sinal = $('#mpVivo');
  if (!sinal) return;
  const aoVivo = !!MAPA.rt;
  if (aoVivo === sinalAoVivoAnterior) return;
  sinalAoVivoAnterior = aoVivo;
  sinal.hidden = false;
  sinal.classList.toggle('caiu', !aoVivo);
  sinal.textContent = aoVivo ? '● ao vivo' : '● atualizando a cada 3 s';
}
