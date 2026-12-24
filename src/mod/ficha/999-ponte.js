/* GERADO por ferramentas/separa-pasta.js ficha: troca as funções provisórias da ponte (src/app/40-ficha/000-ponte.js) pelas de verdade.
   As outras funções e constantes do módulo também ficam no window, com o mesmo nome, e as variáveis (let) podem ser lidas e trocadas:
   os testes e o console chamam qualquer uma (etapa de transição). */
Object.assign(window, {
  CATEGORIAS_DA_LOJA,
  CONDICOES_DO_MEDICO,
  EFEITOS_QUE_ACABAM_COM_O_COMBATE,
  METAL,
  META_CUSTO,
  RARIDADES_DA_LOJA,
  TRANSFORMACAO_CA,
  abateAvisa,
  abateRecebe,
  alvoDaCura,
  aplicaSubida,
  areaDaDefesa,
  areaDaMagia,
  bonusDeFuria,
  calice,
  menuDeConjurar,
  catalogoMagia,
  combateAcabouNaMinhaFicha,
  condicaoResolve,
  constelacaoHTML,
  curaNoAlvo,
  custoDaCarga,
  dadoDaEstrela,
  dadosDeVidaAposDescanso,
  desenhaLoja,
  destruicaoConjurada,
  dissiparMagia,
  conjuraMagia,
  efeitoEu,
  abreEscolha,
  escSub,
  exaustaoAposDescansoLongo,
  explosaoRepulsiva,
  fimDeCombateNaFicha,
  forcaVital,
  formaNoToken,
  abreFichaRapida,
  galhosDaArvore,
  gastaUsos,
  leValorDePv,
  invocacaoEscolhe,
  edicaoDasInvocacoes,
  escolheLamina,
  levarDaLoja,
  liderInspirador,
  lojaHTML,
  magiaBate,
  magiaPropriaHTML,
  manobraEscolhe,
  usaManobra,
  masmorraAlcanceGuess,
  masmorraEstilo,
  metaDe,
  metaGasta,
  metaHTML,
  periciasDoNivel,
  passoDistante,
  abreEscolhaDePericias,
  petiscoEscolhe,
  usaPetisco,
  poeConstelacao,
  protecaoArcanaAoConjurar,
  danoPsionico,
  psionicoEscolhe,
  psionicoTalento,
  usaPsionico,
  redeExtra,
  desenhaCatalogoDeMagias,
  desenhaTalentoNovo,
  desenhaSubida,
  desenhaPericiasNovas,
  reservaDeCuraHTML,
  revivificar,
  srdTxt,
  transformacaoEditorHTML,
  transformacaoNoToken,
  editorDeTransformacaoNova,
  desenhaEditorDeTransformacao,
  tiraCondicaoDoMedico,
  usarMagiaDeNovo,
  usosRestantes
});
Object.defineProperty(window, 'valorDePvForcado', {
  get: () => valorDePvForcado,
  set: v => {
    valorDePvForcado = v;
  },
  configurable: true
});
Object.defineProperty(window, 'laminaEscolhida', {
  get: () => laminaEscolhida,
  set: v => {
    laminaEscolhida = v;
  },
  configurable: true
});
Object.defineProperty(window, 'combateEmCurso', {
  get: () => combateEmCurso,
  set: v => {
    combateEmCurso = v;
  },
  configurable: true
});
window.fichaCarregada = true;
export const pronta = true;
