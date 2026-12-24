/* GERADO por ferramentas/separa-pasta.js nucleo: troca as funções provisórias da ponte (src/app/10-nucleo/000-ponte.js) pelas de verdade.
   As outras funções e constantes do módulo também ficam no window, com o mesmo nome, e as variáveis (let) podem ser lidas e trocadas:
   os testes e o console chamam qualquer uma (etapa de transição). */
Object.assign(window, {
  efeitoExtraAplica,
  efeitoExtraHTML,
  eqDef,
  eqIdx,
  eqVale,
  feAcervo,
  feAcervoLista,
  feAcervoModal,
  fxLer,
  erroNoEditor,
  ieFecha,
  munModalHTML,
  munNome,
  munPareceItem,
  munPrepara,
  pedirNovaSenha,
  lePoderes,
  rsxGrava,
  sairSupa,
  sitAbre,
  sitAplica,
  sitDesenha,
  sitTx,
  leUsos,
  usoOk
});
Object.defineProperty(window, 'filtroDoAcervo', {
  get: () => filtroDoAcervo,
  set: v => {
    filtroDoAcervo = v;
  },
  configurable: true
});
window.nucleoCarregada = true;
export const pronta = true;
