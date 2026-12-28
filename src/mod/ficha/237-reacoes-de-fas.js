/* ---------- O que acontece depois das reações das subclasses de fãs (as tabelas estão em app/40-ficha/237) ---------- */
const rotunda = (s, dados) => testeDe(s, [s.autor], 'con', { at: 'des', nome: 'Reflexão Rotunda', ...dados });
Object.assign(DEPOIS_DA_REACAO, {
  rotundaEmpurra: s => rotunda(s, { ef: { src: s.eu.id, emp: 1, mt: 3, vel0: 1, n: 1, q: 'fim', anc: 'alvo' } }),
  rotundaDerruba: s => rotunda(s, { cond: ['caido'] }),
  coracaoForjado: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Coração Forjado', { ...ateMeuProximoTurno(eu), ca: Math.max(1, contas.m.sab) }),
  fugaNaTinta: ({ eu }) =>
    avisaNaMesa('🌑 Fuga na Tinta: Escuridão em volta de ' + esc(nomeVisto(eu)) + ' até o fim do próximo turno. Quem está nela enxerga através da tinta.'),
  mestreDaEsgrima: ({ eu, autor }) =>
    recebeOportunidade({
      id: 'rv' + uid(),
      e: eu.id,
      a: autor.id,
      ts: Date.now(),
      mot: { n: 'Mestre da Esgrima', tx: 'errou', gratis: 1, d: 'Um contra-ataque na mesma reação do Adepto em Esgrima.' }
    }),
  /* o eco tem 1 PV: some se o total alcança a CA dele */
  ecoRecebe({ eu, eco, autor, ataque }) {
    const { ca } = infoDoToken(eco);
    const acertou = ataque.n === 20 || ca == null || ataque.t >= ca;
    if (acertou) aplicaDanoDe(autor ? autor.id : eu.id, eco.id, 1, 'energia', 'Mártir Sombrio');
    else avisaNaMesa('👻 Mártir Sombrio: o ataque errou o eco (' + ataque.t + ' contra CA ' + ca + ').');
  },
  futuroConvergente: ({ eu }) => ganhaExaustao(eu, 1),
  contoDaArrogancia({ eu, ficha, autor }) {
    const crt = nivelNaClasse(ficha, 'bardo') >= 14 ? 17 : 18;
    pedeCondicoes([autor.id], [], 'Conto da Arrogância', { ...porUmMinuto(eu), crt, nt: 'ataques com arma contra ele são críticos com ' + crt + ' a 20' });
  }
});
