function cpNetCaixa(ficha) {
  if (cpNetModulo) return `<div id="cpnet">${cpNetModulo.netHTML(ficha)}</div>`;
  setTimeout(cpNetPinta, 0);
  return `<div id="cpnet" data-id="${esc(ficha.id)}"><p class="mute">Carregando a NET…</p></div>`;
}
function cpNetPinta() {
  if (!$('#cpnet')) return;
  moduloCpr('net')
    .then(net => {
      cpNetModulo = net;
      const caixa = $('#cpnet'),
        ficha = caixa && (fichas[caixa.dataset.id] || fichaAberta());
      if (caixa && ficha) caixa.innerHTML = net.netHTML(ficha);
    })
    .catch(() => {
      const caixa = $('#cpnet');
      if (caixa) caixa.innerHTML = '<p class="mute">Não deu para carregar a NET. Recarregue a página.</p>';
    });
}
Object.assign(act, {
  async cpNetMesa() {
    /* aberta pela aba Mesa, os tokens do mapa ainda podem não ter chegado */ if (SESSAO && !MAPA.toks.size && typeof carregaTokens === 'function')
      await carregaTokens();
    moduloCpr('net')
      .then(net => {
        cpNetModulo = net;
        net.mesaAbre();
      })
      .catch(() => avisaNaMesa('Não deu para carregar a NET. Recarregue a página.'));
  }
});
function cpPontosGastosDoSolo(s) {
  return CP_HABILIDADES_DO_SOLO.reduce((t, o) => t + (+s[o[0]] || 0) * o[2], 0);
}
const CP_DESCRICAO_DO_ATRIBUTO = {
  int: 'Inteligência: raciocínio, memória e percepção.',
  ref: 'Reflexos: tempo de reação e pontaria com armas à distância.',
  des: 'Destreza: agilidade, equilíbrio e combate corpo a corpo.',
  tec: 'Técnica: jeito para consertar, fabricar e operar máquinas.',
  cool: 'Frieza: calma sob pressão e presença social.',
  fvo: 'Força de Vontade: determinação e resistência mental.',
  sor: 'Sorte: pontos para gastar e somar nas rolagens; voltam no começo de cada sessão.',
  mov: 'Movimento: velocidade; anda o dobro em metros por turno.',
  tco: 'Tipo Corporal: força e resistência física; define os PV.',
  emp: 'Empatia: entender e se ligar às pessoas; Humanidade = EMP × 10.'
};
const cpDataDeHoje = () => new Date().toLocaleDateString('pt-BR');
