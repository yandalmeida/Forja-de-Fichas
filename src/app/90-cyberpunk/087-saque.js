/* saque do Cyberpunk (eurodólares e equipamento): a entrega para o jogador. O botão do mestre é o mesmo dos outros sistemas
   (Tokens → Saques: act.mpsaque desvia para act.cpSaque na mesa de Cyberpunk). A janela e a entrega ficam no módulo src/mod/cpr-saque. */
const cpSaqueModulo = () =>
  moduloCpr('cpr-saque').catch(() => {
    avisaNaMesa('Não deu para abrir o saque. Confira a internet e tente de novo.');
    return null;
  });
/* aceitar um saque: se o personagem é de Cyberpunk, os eb e os itens vão para a ficha dele (não para o inventário do D&D) */
aoIniciar(() => {
  embrulhaAcao('sqpega', (pegaDoDnd, botao, evento) => {
    const objeto = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    const fichaId = (membrosDaMesa.find(m => m.user_id === usuarioLogado.id) || {}).ficha_id;
    const ficha = fichaId && fichas[fichaId];
    if (!objeto || !ficha || !ehCpr(ficha)) return pegaDoDnd(botao, evento);
    if (objeto.dados.para === 'todos' && quemPegouSaque(objeto.id).length) {
      mostraRolagem({ label: 'Saque', total: '—', det: 'Alguém já pegou esse saque.' });
      saqueRecebeJanela();
      return;
    }
    cpSaqueModulo().then(m => m && m.pegar(botao, ficha, objeto));
  });
});
