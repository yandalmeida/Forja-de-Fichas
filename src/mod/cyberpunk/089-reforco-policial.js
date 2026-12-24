/* exported cpReforcoTabelaHTML */
/* ================= REFORÇO DO POLICIAL (Lawman, livro p. 159) =================
   Com uma Ação, o policial rola 1d10: tirando o nível de Reforço ou menos, alguém atende. Então rola 1d6: é em quantas rodadas o
   reforço chega. Um 6 nesse dado traz o grupo da faixa acima (no nível 10, dois grupos). Ninguém atendeu? Pode chamar de novo no
   próximo turno. O reforço tem um Valor de Combate só (ataca e defende com ele + 1d10) e não se esquiva de balas.
   Na mesa, o chamado vai para o registro com um botão para o mestre pôr os tokens no mapa. */

/* faixas: [nível mínimo, nome, Valor de Combate, PB (corpo e cabeça), PV, MOVIMENTOS e TCO, quantos, armas, como chegam] */
const CP_REFORCOS = [
  [1, 'Segurança corporativa', 8, 7, 20, 4, 4, [['Pistola Pesada', 'pistola', '3d6', 8]], 'Quatro seguranças de aluguel, a pé, de Kevlar.'],
  [3, 'Policiais de ronda', 10, 7, 25, 5, 4, [['Pistola Pesada', 'pistola', '3d6', 8]], 'Quatro policiais de patrulha em dois carros compactos, de Kevlar.'],
  [
    5,
    'Departamento do Xerife',
    14,
    13,
    35,
    4,
    2,
    [
      ['Pistola Pesada', 'pistola', '3d6', 8],
      ['Fuzil de Assalto', 'rifle', '5d6', 25]
    ],
    'Dois patrulheiros de estrada num carro veloz, de armadura pesada.'
  ],
  [
    8,
    'Marshal da Zona de Recuperação',
    16,
    15,
    50,
    6,
    1,
    [
      ['Pistola Muito Pesada', 'pistola', '4d6', 8],
      ['Fuzil de Assalto', 'rifle', '5d6', 25],
      ['Lança-granadas', 'granada', '6d6', 2]
    ],
    'Um xerife solitário numa superbike, de colete flak.'
  ],
  [
    9,
    'C-SWAT',
    15,
    18,
    35,
    4,
    2,
    [
      ['Fuzil de Assalto', 'rifle', '5d6', 25],
      ['Lança-foguetes', 'missil', '8d6', 1]
    ],
    'Dois pesos-pesados do Esquadrão Psico, de Metalgear, descendo de um AV-4.'
  ],
  [
    10,
    'Agentes nacionais (Interpol, FBI, NetWatch)',
    14,
    11,
    35,
    6,
    2,
    [
      ['Pistola Muito Pesada', 'pistola', '4d6', 8],
      ['Fuzil de Assalto', 'rifle', '5d6', 25]
    ],
    'Dois agentes num AV-4, de Blindagem Leve. Ficam depois da luta para investigar a cena.'
  ]
];

/* a faixa mais alta que o nível alcança, e a de cima (para o 6 no d6) */
function cpFaixaDeReforco(nivel) {
  let indice = 0;
  CP_REFORCOS.forEach((faixa, i) => {
    if (faixa[0] <= nivel) indice = i;
  });
  return indice;
}

function cpReforcoTabelaHTML(nivel) {
  const atual = cpFaixaDeReforco(nivel);
  return (
    `<ul class="cprevl">` +
    CP_REFORCOS.map((faixa, i) => {
      const [minimo, nome, valor, pb, pv, , quantos] = faixa;
      return (
        `<li${i > atual ? ' class="mute"' : ''}><span>` + `<b>${esc(nome)}</b> · ${quantos}× · Combate ${valor}, PB ${pb}, PV ${pv}</span><b>${minimo}</b></li>`
      );
    }).join('') +
    `</ul>`
  );
}

function cpChamaReforco() {
  const ficha = fichaAberta();
  if (!ficha || !ehCpr(ficha)) return;
  const nivel = ficha.cp.hab;
  const atende = 1 + Math.floor(Math.random() * 10);
  if (atende > nivel) {
    const det = esc('d10 ' + atende + ' contra nível ' + nivel + ': ninguém atendeu. Dá para chamar de novo no próximo turno.');
    mostraRolagem({ label: 'Reforço', total: 'Ninguém', det });
    if (SESSAO && typeof publicaNaMesa === 'function') publicaNaMesa({ label: ficha.nome + ' chama reforço', total: 'Ninguém', det, mudo: false });
    return;
  }
  const rodadas = 1 + Math.floor(Math.random() * 6);
  let faixa = cpFaixaDeReforco(nivel);
  let grupos = 1;
  if (rodadas === 6) {
    if (faixa < CP_REFORCOS.length - 1) faixa++;
    else grupos = 2;
  }
  const [, nome, , , , , quantos, , chegada] = CP_REFORCOS[faixa];
  const extra = rodadas === 6 ? (grupos === 2 ? ' O 6 trouxe dois grupos.' : ' O 6 trouxe o grupo da faixa acima.') : '';
  const texto =
    'd10 ' +
    atende +
    ' contra nível ' +
    nivel +
    ': atenderam. Chega em ' +
    rodadas +
    (rodadas === 1 ? ' rodada' : ' rodadas') +
    ': ' +
    grupos * quantos +
    '× ' +
    nome +
    '. ' +
    chegada +
    extra;
  const botaoMestre =
    `<div class="row" style="margin-top:6px">` +
    `<button class="btn sm" data-a="cpReforcoPoe" data-v="${faixa}"` +
    ` data-n="${grupos}">Pôr o reforço no mapa (mestre)</button></div>`;
  mostraRolagem({ label: 'Reforço', total: rodadas + (rodadas === 1 ? ' rodada' : ' rodadas'), det: esc(texto) });
  if (SESSAO && typeof publicaNaMesa === 'function')
    publicaNaMesa({ label: ficha.nome + ' chama reforço', total: 'Vem!', det: esc(texto) + botaoMestre, mudo: false });
}

/* o mestre põe os tokens do reforço no centro da tela, com os números da faixa */
async function cpPoeReforco(faixa, grupos) {
  if (!SESSAO || !SESSAO.souMestre) {
    avisaNaMesa('Só o mestre põe o reforço no mapa.');
    return;
  }
  const dados = CP_REFORCOS[faixa];
  if (!dados) return;
  const [, nome, valor, pb, pv, movTco, quantos, armas] = dados;
  const centro = centroDaTela();
  const celula = tamanhoDaCelula();
  const total = quantos * Math.max(1, grupos);
  for (let i = 0; i < total; i++) {
    await novoToken({
      dono: usuarioLogado.id,
      nome: (nome + ' ' + (i + 1)).slice(0, 40),
      cor: '#2fa8ff',
      tam: 1,
      oculto: false,
      x: centro.x + (i % 4) * celula,
      y: centro.y + Math.floor(i / 4) * celula,
      dados: {
        hp: pv,
        max: pv,
        ca: pb,
        cab: pb,
        pb0: { ca: pb, cab: pb },
        /* Valor de Combate vale para atacar e defender; não se esquiva de balas (a Evasão só conta no corpo a corpo) */
        esq: valor,
        ref: 6,
        mov: movTco,
        tco: movTco, // REF abaixo de 8: não se esquiva de balas
        armas: armas.map(([n, tp, dano, cap]) => ({ n, tp, dano, base: valor, cdt: 1, cap, mun: cap })),
        nota: 'Reforço policial: Valor de Combate ' + valor + ' para atacar e defender; não se esquiva de balas.',
        temp: 0,
        cond: [],
        pub: false
      }
    });
  }
  avisaNaMesa(total + (total === 1 ? ' token do reforço posto' : ' tokens do reforço postos') + ' no mapa.');
}

Object.assign(act, {
  cpReforco() {
    cpChamaReforco();
  },
  cpReforcoPoe(botao) {
    cpPoeReforco(+botao.dataset.v, +botao.dataset.n || 1);
  }
});
