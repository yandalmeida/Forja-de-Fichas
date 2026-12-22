/* saque do Cyberpunk (eurodólares e equipamento): o botão do mestre no mapa e a entrega para o jogador.
   A janela e a entrega ficam no módulo src/mod/cpr-saque; o saque do D&D continua como está (o botão dele fica escondido no Cyberpunk) */
function cpSaqueBotaoHTML() {
  if (!SES || !SES.souMestre) return '';
  return '<button class="mpt" data-a="cpSaque" data-tip="Saque: eurodólares e equipamento" aria-label="Saque: eurodólares e equipamento">'
    + '<span class="ic">🎁</span></button>';
}
const cpSaqueModulo = () => modulo('cpr-saque').catch(() => {
  sesAvisoTxt('Não deu para abrir o saque. Confira a internet e tente de novo.');
  return null;
});
Object.assign(act, {
  cpSaque() {
    cpSaqueModulo().then(m => m && m.abrir());
  }
});
/* aceitar um saque: se o personagem é de Cyberpunk, os eb e os itens vão para a ficha dele (não para o inventário do D&D) */
aoIniciar(() => {
  const pegaDoDnd = act.sqpega;
  if (typeof pegaDoDnd !== 'function') return;
  act.sqpega = function (botao, evento) {
    const objeto = MO.m.get(botao.dataset.v);
    const fichaId = (sesMembros.find(m => m.user_id === SBuser.id) || {}).ficha_id;
    const ficha = fichaId && fichas[fichaId];
    if (!objeto || !ficha || !ehCpr(ficha)) return pegaDoDnd.call(this, botao, evento);
    if (objeto.dados.para === 'todos' && sqPegos(objeto.id).length) {
      show({ label: 'Saque', total: '—', det: 'Alguém já pegou esse saque.' });
      sqRecebeModal();
      return;
    }
    cpSaqueModulo().then(m => m && m.pegar(botao, ficha, objeto));
  };
});
