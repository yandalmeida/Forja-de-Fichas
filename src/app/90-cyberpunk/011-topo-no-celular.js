/* topo da ficha de Cyberpunk no celular: Resumo, Rolar e Subir ficam atrás do "⋯", como na ficha de D&D (act.fichamais).
   O CSS (36-cpr-ficha) esconde os botões soltos; o menu oferece só o que a linha tem e está ligado agora. */
Object.assign(act, {
  cpTopoMais(botao) {
    const topo = botao.closest('.cphead');
    const habilidade = topo.querySelector('.chip')?.textContent.trim();
    const itens = [
      { seletor: '[data-a=cpLadoAbre]', texto: 'Resumo da ficha' },
      { seletor: '[data-a=cpRola]', texto: 'Rolar ' + habilidade },
      { seletor: '[data-a=cpPM]', texto: topo.querySelector('[data-a=cpPM]')?.title }
    ].filter(item => topo.querySelector(item.seletor + ':not(:disabled)'));
    abreMenu(
      botao,
      itens.map(({ seletor, texto }) => ({ acao: 'cpTopoFaz', valor: seletor, texto }))
    );
  },
  /* repete o toque no botão escondido, para a regra continuar num lugar só */
  cpTopoFaz(item) {
    $('#v-ficha .cphead')?.querySelector(item.dataset.v)?.click();
  }
});
