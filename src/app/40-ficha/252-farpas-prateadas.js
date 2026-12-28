/* Farpas Prateadas (Strixhaven, 1º círculo): quem acertou o ataque rola de novo e fica com o menor. O alcance é até o atacante.
   Na salvaguarda e a vantagem para outra criatura: mod/mesa/252. */
const FARPAS = 'Farpas Prateadas';
const formaDePagarFarpas = (ficha, contas) => magiaMaisBarata(ficha, contas, 'farpas prateadas');
AJUDAS_QUE_FALTAVAM.push({ n: FARPAS, tem: ficha => (ficha.magias || []).some(magia => magia.nome === FARPAS && magia.prep !== false) });
REGRAS_DE_AJUDA.push({
  nome: /^Farpas Prateadas$/,
  vale: s =>
    !!s.q && s.ca != null && !!s.atacante && opostos(s.atacante, s.token) && metrosEntre(s.token, s.atacante) <= 18.01 && !!formaDePagarFarpas(s.f, s.contas),
  ajuda(s) {
    const forma = formaDePagarFarpas(s.f, s.contas);
    // mesmo com vantagem, é o d20 usado que é rolado de novo
    const rola = atacanteRolaDeNovo({ q: { ...s.q, m: 0 }, ca: s.ca });
    s.oferece(Infinity, NOVA_ROLAGEM + ' · gasta ' + forma.tx, rola, { mais: { paga: dona => window.pagaFarpas(dona, forma, s.token) } });
  }
});
