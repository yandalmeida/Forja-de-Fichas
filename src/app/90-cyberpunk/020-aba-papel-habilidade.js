/* exported cpNetCaixa */
/* ---------- aba do Papel: a Habilidade do Papel de cada um, com o que dá para distribuir ---------- */
/* Consciência de Combate: [chave, nome, custo por nível, nível máximo, efeito] */
const CP_SOL = [
  ['defl', 'Deflexão de Dano', 2, 5, 'Reduz em 1 por nível o primeiro dano que você sofre na rodada.'],
  ['falha', 'Recuperação de Falhas', 4, 1, 'Ignora as falhas críticas (o 1 no dado) ao atacar; o 1 continua valendo 1.'],
  ['ini', 'Reação de Iniciativa', 1, 10, '+1 na Iniciativa por nível.'],
  ['prec', 'Ataque de Precisão', 3, 3, '+1 em todos os ataques por nível.'],
  ['fraco', 'Ponto Fraco', 1, 10, '+1 no dano (antes da armadura) do primeiro acerto da rodada, por nível.'],
  ['amea', 'Detecção de Ameaça', 1, 10, '+1 em todos os testes de Percepção por nível.']
];
const CP_ESP = [
  [
    'campo',
    'Campo',
    'Soma o nível aos testes de Tecnologia (básica, ciber, eletrônica, armas e veículos) ' +
      'fora do Artífice. Com 1 ou mais, faz um conserto provisório perfeito com uma Ação, ' +
      'que dura 10 minutos por nível.'
  ],
  [
    'upgrade',
    'Upgrade',
    'Melhora um item uma vez: menos Humanidade perdida, um encaixe a mais, conserto mais ' +
      'rápido, arma escondível ou de qualidade excelente, +1 de PB e outros.'
  ],
  ['fabric', 'Fabricação', 'Fabrica itens existentes ou inventados, com material de uma categoria de preço abaixo.'],
  ['inven', 'Invenção', 'Inventa um item ou upgrade novo; o mestre define como funciona e quanto vale.']
];
const CP_DROGAS = [
  ['antibiotico', 'Antibiótico', 'Quem já está se curando recupera 2 PV a mais por dia durante uma semana.'],
  ['rapidetox', 'Rapidetox', 'Limpa na hora os efeitos de drogas, venenos e intoxicantes.'],
  ['speedheal', 'Speedheal', 'Quem não está mortalmente ferido recupera TCO + FVO em PV. Uma dose por dia.'],
  ['stim', 'Stim', 'Ignora as penalidades de Gravemente Ferido por uma hora. Uma dose por dia.'],
  ['surge', 'Surge', 'Funciona 24 horas sem dormir. Uma dose por semana.']
];
/* netrunning: o cartão vem do módulo src/mod/net, baixado só quando alguém abre a aba Papel de um netrunner.
   Depois do primeiro carregamento o módulo fica guardado e o cartão já sai pronto, sem piscar. */
let cpNetModulo = null;
function cpNetCaixa(f) {
  if (cpNetModulo) return `<div id="cpnet">${cpNetModulo.netHTML(f)}</div>`;
  setTimeout(cpNetPinta, 0);
  return `<div id="cpnet" data-id="${esc(f.id)}"><p class="mute">Carregando a NET…</p></div>`;
}
function cpNetPinta() {
  if (!$('#cpnet')) return;
  moduloCpr('net')
    .then(net => {
      cpNetModulo = net;
      const caixa = $('#cpnet'),
        ficha = caixa && (fichas[caixa.dataset.id] || F());
      if (caixa && ficha) caixa.innerHTML = net.netHTML(ficha);
    })
    .catch(() => {
      const caixa = $('#cpnet');
      if (caixa) caixa.innerHTML = '<p class="mute">Não deu para carregar a NET. Recarregue a página.</p>';
    });
}
/* NET na mesa: cartão na aba Mesa das mesas de Cyberpunk; o quadro vem do mesmo módulo */
function cpNetMesaCard() {
  return (
    `<div class="card cpnetmc"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
 <div>` +
    (`<b>⚡ NET</b><div class="mute" style="font-size:13px">` +
      (SES.souMestre ? 'Monte as arquiteturas que os netrunners vão invadir.' : 'Conecte numa arquitetura e invada andar por andar.') +
      `</div>`) +
    `</div>
 <button class="btn pri" data-a="cpNetMesa">Abrir a NET</button></div></div>`
  );
}
function cpNetMesaRepinta() {
  if (cpNetModulo && $('#netm')) cpNetModulo.mesaRepinta();
  cpNetVigia();
}
Object.assign(act, {
  async cpNetMesa() {
    /* aberta pela aba Mesa, os tokens do mapa ainda podem não ter chegado */ if (SES && !MP.toks.size && typeof mpCarregaToks === 'function')
      await mpCarregaToks();
    moduloCpr('net')
      .then(net => {
        cpNetModulo = net;
        net.mesaAbre();
      })
      .catch(() => sesAvisoTxt('Não deu para carregar a NET. Recarregue a página.'));
  }
});
function cpSolGasto(s) {
  return CP_SOL.reduce((t, o) => t + (+s[o[0]] || 0) * o[2], 0);
}
const CP_ATDESC = {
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
/* ---------- aba Personagem: retrato, aparência e o visual da ficha ---------- */
const CP_APAR = [
  ['apelido', 'Apelido na Rua'],
  ['jogador', 'Jogador'],
  ['idade', 'Idade'],
  ['altura', 'Altura'],
  ['peso', 'Peso'],
  ['olhos', 'Olhos'],
  ['cabelo', 'Cabelo'],
  ['pele', 'Pele']
];
const CP_FUNDOS = [
  ['', 'Grade neon (padrão)'],
  ['chuva', 'Chuva digital'],
  ['cidade', 'Skyline'],
  ['circuito', 'Circuito'],
  ['crt', 'Monitor CRT'],
  ['hex', 'Colmeia'],
  ['liso', 'Liso']
];
const cpHoje = () => new Date().toLocaleDateString('pt-BR');
