/* munição que um ataque comum gasta: 1, ou o número de "penetrante" quando ligada */
function swMunicaoDoAtaque(ficha, arma) {
  if (!ehSw(ficha) || !swModoLigado(arma, 'pen')) return 1;
  return +swPropriedadesDaArma(arma).valores.pen || 1;
}
/* o que o ataque leva para a rolagem: desvantagem por atributo mínimo e as salvaguardas de quem for acertado */
function swExtrasDoAtaque(ficha, arma, ataque, contas) {
  if (!ehSw(ficha)) return {};
  const falta = Object.values(swFaltaParaAArma(ficha, arma, contas));
  const { valores, tem } = swPropriedadesDaArma(arma);
  const acertos = itemFunciona(arma) ? Object.keys(SW_AO_ACERTAR).filter(p => valores[p]) : [];
  const swAcerto = { lista: acertos.map(p => ({ p, cd: valores[p] })), desarma: tem.has('drm') ? ataque.cd : 0 };
  return {
    ...(falta.length ? { dis: true, disMotivo: 'precisa de ' + falta.join(' e ') } : {}),
    ...(swAcerto.lista.length || swAcerto.desarma ? { swAcerto } : {}),
    ...explosivosDoAtaque(ficha, arma, contas) // munição especial e veneno (mod/ficha/224)
  };
}
