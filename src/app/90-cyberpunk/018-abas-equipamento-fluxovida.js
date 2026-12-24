/* o Mercado Noturno é um módulo (src/mod/cpr-mercado): o botão baixa o módulo na primeira vez; ao carregar,
   ele troca esta ação pela de verdade (Object.assign em act) e o pedido segue */
act.cmkAbre = function cmkAbreCarregando(...pedido) {
  const estaAcao = act.cmkAbre;
  moduloCpr('cpr-mercado')
    .then(() => {
      if (act.cmkAbre !== estaAcao) act.cmkAbre(...pedido);
    })
    .catch(() => mostraRolagem({ label: 'Mercado Noturno', total: '!', det: 'Não deu para abrir o Mercado Noturno. Confira a internet e tente de novo.' }));
};
