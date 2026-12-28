/* ================= NOVOS ARQUÉTIPOS: PALADINO =================
   Contas e botões dos seis juramentos, conferidos no livro. O que cada botão faz, e as auras, estão em mod/ficha/240. */
const doJuramento = (chave, nivel) => doNovoArquetipo('paladino', chave, nivel);

/* Destruição Igualitária (Equilíbrio 15º): 3d8 a 6d8 de energia (danosDoPaladino, 10-nucleo/081) */
const destruicaoIgual = ficha => doJuramento('equilibrio', 15)(ficha);
/* Golpes Longínquos (Pureza): a arma corpo a corpo alcança 9 m (alcanceDoGolpe, mod/ficha/221) */
const golpesDeLonge = ficha => doJuramento('pureza', 3)(ficha) && !!efeitoNoTokenDaFicha(ficha, 'Golpes Longínquos');

ACOES_DOS_LIVROS.push(
  {
    id: 'laminamaldicao',
    n: 'Lâmina Amaldiçoada',
    dica: 'Ação, 1 minuto: quem a arma acertar tem −1d6 nos ataques e no dano com arma até o fim do seu próximo turno',
    quando: doJuramento('danacao', 3),
    recurso: 'canal_p'
  },
  {
    id: 'medoparalisa',
    n: 'Medo Paralisante',
    dica: 'Ação: o alvo marcado, a até 3 m, faz SAB ou fica com medo e parado por 1 minuto',
    quando: doJuramento('danacao', 3),
    recurso: 'canal_p'
  },
  {
    id: 'pesadelo',
    n: 'Usar',
    dica: 'Ação: o alvo marcado, a até 18 m, faz SAB ou sofre 4d10 psíquico e passa a ter medo de um aliado dele',
    quando: doJuramento('danacao', 15),
    recurso: 'Pesadelo Interior'
  },
  {
    id: 'medorecorre',
    n: 'Usar',
    dica: 'Ação bônus, 1 minuto: quem tem medo de você, e quem você marcar (🎯) porque já teve, fica com desvantagem em ataques e testes',
    quando: doJuramento('danacao', 20),
    recurso: 'Medo Recorrente'
  },
  {
    id: 'combsingular',
    n: 'Combate Singular',
    dica: 'Ação, 1 minuto: vantagem entre você e o marcado; metade do dano entre vocês e os outros',
    quando: doJuramento('equilibrio', 3),
    recurso: 'canal_p'
  },
  {
    id: 'sacrifglorioso',
    n: 'Sacrifício Glorioso',
    dica: 'Ação, 1 minuto: no fim do turno, você perde 1d4 PV e os aliados a até 9 m recuperam 2',
    quando: doJuramento('equilibrio', 3),
    recurso: 'canal_p'
  },
  {
    id: 'trazequilibrio',
    n: 'Usar',
    dica: 'Ação, com menos da metade dos PV: ataque mágico; se acertar, você volta à metade, e o alvo faz CON',
    quando: doJuramento('equilibrio', 20),
    recurso: 'Trazer o Equilíbrio'
  },
  {
    id: 'mantoanarquico',
    n: 'Manto Anárquico',
    dica: 'Ação, 1 minuto: 1d6 no começo de cada turno; ímpar soma na CA, par nos ataques corpo a corpo',
    quando: doJuramento('liberdade', 3),
    recurso: 'canal_p'
  },
  {
    id: 'toquelivre',
    n: 'Toque Libertador',
    dica: 'Ação: tira uma condição do aliado marcado, ou de você, e a impede por 1 minuto',
    quando: doJuramento('liberdade', 3),
    recurso: 'canal_p'
  },
  {
    id: 'viajamundos',
    n: 'Usar',
    dica: 'Ação e um espaço de 5º círculo: Teletransporte, Viagem Planar ou uma criatura de outro plano por 1 minuto',
    quando: doJuramento('liberdade', 20),
    recurso: 'Viajar pelos Mundos'
  },
  {
    id: 'atqmisericord',
    n: 'Ataque Misericordioso',
    dica: 'Ação, 1 minuto: as suas armas e as dos aliados a até 9 m causam dano radiante e não matam; +1d6 em mortos-vivos',
    quando: doJuramento('misericordia', 3),
    recurso: 'canal_p'
  },
  {
    id: 'guardiaovida',
    n: 'Guardião da Vida',
    dica: 'Ação, 1 minuto: resistência física ao aliado marcado, e você perde os mesmos PV; ou deixa um morto-vivo vulnerável',
    quando: doJuramento('misericordia', 3),
    recurso: 'canal_p'
  },
  {
    id: 'virtudevida',
    n: 'Conjurar Curar',
    dica: 'Ação: 70 PV em você ou no aliado marcado a até 18 m, e tira cegueira e surdez',
    quando: doJuramento('misericordia', 15),
    recurso: 'Virtude da Vida'
  },
  {
    id: 'martir',
    n: 'Usar',
    dica: 'Ação: aliados a até 9 m recuperam 10d8, você sofre 10d8; corruptores e mortos-vivos fazem DES',
    quando: doJuramento('misericordia', 20),
    recurso: 'Sacrifício do Mártir'
  },
  {
    id: 'incentivagrupo',
    n: 'Incentivar o Grupo',
    dica: 'Ação, 1 minuto: os aliados a até 9 m somam o seu CAR ao dano com arma',
    quando: doJuramento('ordenacao', 3),
    recurso: 'canal_p'
  },
  {
    id: 'proibicao',
    n: 'Proibição Imperiosa',
    dica: 'Ação: o alvo marcado, a até 18 m, faz CAR ou fica calado, parado ou quieto por 1 minuto',
    quando: doJuramento('ordenacao', 3),
    recurso: 'canal_p'
  },
  {
    id: 'sentencamorte',
    n: 'Usar',
    dica: 'Ação: um criminoso marcado, a até 18 m e com até 100 PV, faz CAR ou cai a 0 PV',
    quando: doJuramento('ordenacao', 20),
    recurso: 'Sentença de Morte'
  },
  {
    id: 'golpelonge',
    n: 'Golpes Longínquos',
    dica: 'Ação, 1 minuto: as armas corpo a corpo alcançam 9 m e causam energia; no 15º, voo de 15 m',
    quando: doJuramento('pureza', 3),
    recurso: 'canal_p'
  },
  {
    id: 'mantempureza',
    n: 'Manter a Pureza',
    dica: 'Ação, 1 minuto: magias benéficas de toque e Cura pelas Mãos a até 9 m',
    quando: doJuramento('pureza', 3),
    recurso: 'canal_p'
  },
  {
    id: 'curapureza',
    n: 'Pureza: curar',
    dica: 'Depois de conjurar em você ou no aliado marcado: ele recupera o seu CAR em PV',
    quando: ficha => doJuramento('pureza', 6)(ficha) && !!efeitoNoTokenDaFicha(ficha, 'Manter a Pureza')
  },
  {
    id: 'barraimpuro',
    n: 'Aura de Integridade',
    dica: 'O marcado tenta chegar perto pela primeira vez no turno: CAR ou não passa',
    quando: doJuramento('pureza', 7)
  },
  {
    id: 'flechaassassina',
    n: 'Usar',
    dica: 'Ação, com arco ou besta: se acertar, CON ou 0 PV; se passar, +6d10 radiante (8d10 em corruptor ou morto-vivo)',
    quando: doJuramento('pureza', 20),
    recurso: 'Flecha Assassina'
  }
);

/* exported destruicaoIgual, golpesDeLonge */
