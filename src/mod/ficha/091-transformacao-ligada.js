/* chamada por conjuraMagia, depois de pagar a magia */
function magiaLigaTransformacao(ficha, nome) {
  if (!temLigacao(ficha)) return;
  const nova = ficha.tfs.find(t => t.liga === 'magia:' + nome);
  if (nova && ficha.tfAtiva !== nova.id) depoisDeSalvar(() => entraNaTransformacao(ficha.id, nova.id));
}
/* fim do combate e descanso longo (fimDeCombateNaFicha, mod/ficha/195): a forma que veio de um uso e não tem marca própria também sai */
function formaAcabaComOCombate(ficha) {
  const ativa = transformacaoAtiva(ficha);
  if (!ativa || !ativa.liga || ativa.volta === false || ativa.liga.startsWith('magia:')) return;
  depoisDeSalvar(() => saiDaTransformacao(ficha.id, ativa.id));
}
