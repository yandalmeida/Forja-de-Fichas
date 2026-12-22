/* bandeja de dados no Cyberpunk: o d10 rola como no livro (10 explode e soma mais um d10; 1 implode e tira um d10).
   A bandeja é do núcleo (10-nucleo); aqui só embrulhamos a ação dela, sem mexer no código de lá */
aoIniciar(() => {
  const dadoDaBandeja = act.dado;
  if (typeof dadoDaBandeja !== 'function') return;
  act.dado = function (botao, evento) {
    if (modoSis() === 'cpr' && botao.dataset.v === '10') {
      const rolagem = cpRola(0);
      show({ label: 'd10', total: rolagem.total, det: cpConta(rolagem, []), nat: rolagem.implode ? 1 : undefined });
      return;
    }
    return dadoDaBandeja.call(this, botao, evento);
  };
});
