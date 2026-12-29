/* ================= MANOBRAS PARA QUEM NÃO É MESTRE DE BATALHA =================
   O talento Adepto Marcial (2014) dá duas manobras, e o estilo Técnica Superior (Tasha), uma. Cada um dá também um dado de superioridade d6.
   Quem não é Mestre de Batalha usa o mesmo recurso dele ('sup'), e assim tudo o que gasta o dado já funciona. Para o Mestre de Batalha o d6
   fica num contador à parte, porque os dados dele são maiores. */
const sabeTecnicaSuperior = ficha => Object.values(ficha.esc || {}).some(lista => Array.isArray(lista) && lista.includes('tecnica'));
const temAdeptoMarcial = ficha => (ficha.tl || []).some(({ k }) => k === 'artista14');
const dadosDeManobraDeFora = ficha => (ehSw(ficha) ? 0 : [temAdeptoMarcial, sabeTecnicaSuperior].filter(tem => tem(ficha)).length);
function recursoDasManobrasDeFora(ficha, daClasse) {
  const max = dadosDeManobraDeFora(ficha);
  if (!max) return [];
  const doMestre = daClasse.some(({ id }) => id === 'sup');
  return [
    { id: doMestre ? 'supd6' : 'sup', n: doMestre ? 'Dado de Superioridade extra (d6)' : 'Dados de Superioridade', max, rest: 'curto', roll: '1d6', info: 'd6' }
  ];
}

/* ---- as manobras, como grupos do cartão Escolhas ---- */
const GRUPOS_DE_MANOBRAS = ['manobras', 'manobras_talento', 'manobras_estilo'];
const manobrasConhecidas = ficha => GRUPOS_DE_MANOBRAS.flatMap(grupo => (ficha.esc || {})[grupo] || []);
const semNivelMinimo = ([chave, nome, , texto, , livro]) => [
  chave,
  nome,
  1,
  texto,
  { impede: ficha => (manobrasConhecidas(ficha).includes(chave) ? 'você já conhece' : '') },
  livro
];
const { o: MANOBRAS_DO_MESTRE, o24: MANOBRAS_DO_MESTRE_24 } = ESC.G.find(({ id }) => id === 'manobras');
const grupoDeManobras = (id, nome, quantas) => ({
  id,
  n: nome,
  v: '*',
  promessa: 1,
  dica: 'Gastam um dado de superioridade (veja Recursos).',
  quantas,
  o: MANOBRAS_DO_MESTRE.map(semNivelMinimo),
  o24: MANOBRAS_DO_MESTRE_24.map(semNivelMinimo)
});
ESC.G.push(
  grupoDeManobras('manobras_talento', 'Manobras (Adepto Marcial)', ficha => (temAdeptoMarcial(ficha) ? 2 : 0)),
  grupoDeManobras('manobras_estilo', 'Manobra (Técnica Superior)', ficha => (sabeTecnicaSuperior(ficha) ? 1 : 0))
);
