/* ---- invocações: Invocar Fera, Fada, Morto-Vivo, Elemental, Celestial, Aberração, Constructo, Corruptor e Gerado das Sombras.
   Conjurar na mesa cria o token do espírito ao lado de quem conjurou, com a ficha montada no formato dos monstros (dados.mon):
   CA, PV, ataques e ataques múltiplos escalam com o círculo usado. O espírito some quando a concentração acaba ou quando
   chega a 0 PV (cuidaDaMinhaConcentracao). Dados do token: invDe (ficha), invMag (magia), invSrc (token de quem conjurou), ts.
   Fichas tiradas dos textos próprios do site (magtxt.js). ---- */
const MAGIAS_DE_INVOCAR = {
  'invocar fera': {
    nv: 2,
    esp: 'Espírito Bestial',
    tam: 'Pequeno',
    tipoM: 'Fera',
    ca: 11,
    pv: 20,
    pvF: { Terra: 30, Água: 30 },
    por: 5,
    at: { for: 18, des: 11, con: 16, int: 4, sab: 14, car: 5 },
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    formas: {
      Ar: { desl: '9 m, Voo 18 m', tr: [['Voo Rasante', 'Não provoca Ataques de Oportunidade ao voar para fora do alcance de um inimigo.']] },
      Terra: {
        desl: '9 m, Escalada 9 m',
        tr: [['Táticas de Matilha', 'Vantagem no ataque se um aliado dele, não Incapacitado, estiver a até 1,5 m do alvo.']]
      },
      Água: {
        desl: '9 m, Natação 9 m',
        tr: [
          ['Táticas de Matilha', 'Vantagem no ataque se um aliado dele, não Incapacitado, estiver a até 1,5 m do alvo.'],
          ['Respirar na Água', 'Só respira debaixo d’água.']
        ]
      }
    },
    ac: [{ n: 'Dilacerar', d: '1d8', k: 4, td: 'Perfurante' }]
  },
  'invocar fada': {
    nv: 3,
    esp: 'Espírito Feérico',
    tam: 'Pequeno',
    tipoM: 'Fada',
    ca: 12,
    pv: 30,
    por: 10,
    at: { for: 13, des: 16, con: 14, int: 14, sab: 11, car: 16 },
    imuC: 'Enfeitiçado',
    sent: 'Visão no escuro 18 m',
    idi: 'Silvestre, entende os idiomas que você fala',
    desl: '9 m, Voo 9 m',
    formas: {
      Furioso: { bo: 'Teletransporta-se até 9 m e tem Vantagem no próximo ataque antes do fim do turno.' },
      Alegre: {
        bo: 'Teletransporta-se até 9 m; uma criatura a até 3 m faz SAB contra a CD das suas magias ' + 'ou fica Enfeitiçada por 1 minuto ou até sofrer dano.'
      },
      Travesso: { bo: 'Teletransporta-se até 9 m e enche de Escuridão mágica um cubo de 3 m a até 1,5 m ' + 'dele, até o fim do próximo turno dele.' }
    },
    ac: [{ n: 'Lâmina Feérica', d: '2d6', k: 3, td: 'Energia' }],
    boN: 'Passo Feérico'
  },
  'invocar morto-vivo': {
    nv: 3,
    esp: 'Espírito Morto-vivo',
    tam: 'Médio',
    tipoM: 'Morto-vivo',
    ca: 11,
    pv: 30,
    pvF: { Esquelético: 20 },
    por: 10,
    at: { for: 12, des: 16, con: 15, int: 4, sab: 10, car: 9 },
    imu: 'Necrótico, Veneno',
    imuC: 'Amedrontado, Envenenado, Exaustão, Paralisado',
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    desl: '9 m',
    formas: {
      Fantasmagórico: {
        desl: '9 m, Voo 12 m (pairando)',
        tr: [
          [
            'Passagem Incorpórea',
            'Atravessa criaturas e objetos como Terreno Difícil; se terminar o turno dentro de ' + 'um objeto, sai e sofre 1d10 de Energia a cada 1,5 m.'
          ]
        ],
        ac: [{ n: 'Toque Mortal', d: '1d8', k: 3, td: 'Necrótico', t: 'O alvo fica Amedrontado até o fim do próximo turno dele.' }]
      },
      Pútrido: {
        tr: [
          [
            'Aura Pestilenta',
            'Quem começa o turno a até 1,5 m dele (exceto você) faz CON contra a CD das suas magias ' + 'ou fica Envenenado até o início do próximo turno.'
          ]
        ],
        ac: [{ n: 'Garra Podre', d: '1d6', k: 3, td: 'Cortante', t: 'Se o alvo estiver Envenenado, fica Paralisado até o fim do próximo turno dele.' }]
      },
      Esquelético: { ac: [{ n: 'Raio Tumular', d: '2d4', k: 3, td: 'Necrótico', al: 'distância 45 m' }] }
    }
  },
  'invocar elemental': {
    nv: 4,
    esp: 'Espírito Elemental',
    tam: 'Médio',
    tipoM: 'Elemental',
    ca: 11,
    pv: 50,
    por: 10,
    at: { for: 18, des: 15, con: 17, int: 4, sab: 10, car: 16 },
    imu: 'Veneno',
    imuC: 'Envenenado, Exaustão, Paralisado, Petrificado',
    sent: 'Visão no escuro 18 m',
    idi: 'Primordial, entende os idiomas que você conhece',
    formas: {
      Ar: {
        desl: '12 m, Voo 12 m (pairando)',
        res: 'Elétrico, Trovejante',
        td: 'Elétrico',
        tr: [['Forma Amorfa', 'Passa por frestas de 2,5 cm sem contar como Terreno Difícil.']]
      },
      Terra: { desl: '12 m, Escavação 12 m', res: 'Cortante, Perfurante', td: 'Concussão' },
      Fogo: { desl: '12 m', imu: 'Fogo, Veneno', td: 'Fogo', tr: [['Forma Amorfa', 'Passa por frestas de 2,5 cm sem contar como Terreno Difícil.']] },
      Água: { desl: '12 m, Natação 12 m', res: 'Ácido', td: 'Frio', tr: [['Forma Amorfa', 'Passa por frestas de 2,5 cm sem contar como Terreno Difícil.']] }
    },
    ac: [{ n: 'Pancada', d: '1d10', k: 4, td: '*' }]
  },
  'invocar celestial': {
    nv: 5,
    esp: 'Espírito Celestial',
    tam: 'Grande',
    tipoM: 'Celestial',
    ca: 11,
    pv: 40,
    por: 10,
    at: { for: 16, des: 14, con: 16, int: 10, sab: 14, car: 16 },
    res: 'Radiante',
    imuC: 'Amedrontado, Enfeitiçado',
    sent: 'Visão no escuro 18 m',
    idi: 'Celestial, entende os idiomas que você conhece',
    desl: '9 m, Voo 12 m',
    tr: [['Toque Curativo (1/dia)', 'Toca outra criatura, que recupera 2d8 + nível da magia PV.']],
    formas: {
      Vingador: { ac: [{ n: 'Arco Radiante', d: '2d6', k: 2, td: 'Radiante', al: 'distância 180 m' }] },
      Defensor: {
        caX: 2,
        ac: [{ n: 'Maça Radiante', d: '1d10', k: 3, td: 'Radiante', t: 'Ele ou outra criatura que ele vê a até 3 m do alvo ganha 1d10 PV temporários.' }]
      }
    }
  },
  'invocar aberração': {
    nv: 4,
    esp: 'Espírito Aberrante',
    tam: 'Médio',
    tipoM: 'Aberração',
    ca: 11,
    pv: 40,
    por: 10,
    at: { for: 16, des: 10, con: 15, int: 16, sab: 10, car: 6 },
    imu: 'Psíquico',
    sent: 'Visão no escuro 18 m',
    idi: 'Dialeto Subterrâneo, entende os idiomas que você conhece',
    desl: '9 m',
    formas: {
      Observador: { desl: '9 m, Voo 9 m (pairando)', ac: [{ n: 'Raio Ocular', d: '1d8', k: 3, td: 'Psíquico', al: 'distância 45 m' }] },
      'Devorador de Mentes': {
        tr: [
          [
            'Aura Sussurrante',
            'No início do turno dele, se não estiver Incapacitado, cada criatura a até 1,5 m (exceto ' +
              'você) faz SAB contra a CD das suas magias ou sofre 2d6 psíquico.'
          ]
        ],
        ac: [{ n: 'Pancada Psíquica', d: '1d8', k: 3, td: 'Psíquico' }]
      },
      Slaad: {
        tr: [['Regeneração', 'Recupera 5 PV no início do turno dele se tiver ao menos 1.']],
        ac: [{ n: 'Garra', d: '1d10', k: 3, td: 'Cortante', t: 'O alvo não pode recuperar PV até o início do próximo turno do espírito.' }]
      }
    }
  },
  'invocar constructo': {
    nv: 4,
    esp: 'Espírito Constructo',
    tam: 'Médio',
    tipoM: 'Constructo',
    ca: 13,
    pv: 40,
    por: 15,
    at: { for: 18, des: 10, con: 18, int: 14, sab: 11, car: 5 },
    res: 'Veneno',
    imuC: 'Amedrontado, Enfeitiçado, Envenenado, Exaustão, Paralisado',
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você conhece',
    desl: '9 m',
    formas: {
      Barro: {
        re: [
          [
            'Revide Furioso',
            'Quando sofre dano de uma criatura, faz uma Pancada contra ela se puder; senão, anda ' +
              'até metade do deslocamento na direção dela sem provocar Ataques de Oportunidade.'
          ]
        ]
      },
      Metal: { tr: [['Corpo Aquecido', 'Quem acerta o espírito corpo a corpo, ou começa o turno agarrado com ele, sofre 1d10 de fogo.']] },
      Pedra: {
        tr: [
          [
            'Letargia Pétrea',
            'Quando uma criatura que ele vê começa o turno a até 3 m, pode exigir SAB contra a ' +
              'CD das suas magias: se falhar, até o próximo turno dela, sem Ataques de Oportunidade ' +
              'e com metade do deslocamento.'
          ]
        ]
      }
    },
    ac: [{ n: 'Pancada', d: '1d8', k: 4, td: 'Concussão' }]
  },
  'invocar corruptor': {
    nv: 6,
    esp: 'Espírito Corruptor',
    tam: 'Grande',
    tipoM: 'Corruptor',
    ca: 12,
    pv: 50,
    pvF: { Diabo: 40, Yugoloth: 60 },
    por: 15,
    at: { for: 13, des: 16, con: 15, int: 10, sab: 10, car: 16 },
    res: 'Fogo',
    imu: 'Veneno',
    imuC: 'Envenenado',
    sent: 'Visão no escuro 18 m',
    idi: 'Abissal, Infernal, telepatia 18 m',
    tr: [['Resistência à Magia', 'Vantagem nas salvaguardas contra magias e outros efeitos mágicos.']],
    formas: {
      Demônio: {
        desl: '12 m, Escalada 12 m',
        tr: [
          [
            'Estertor',
            'Ao chegar a 0 PV ou quando a magia acaba, explode: quem estiver a até 3 m faz DES ' +
              'contra a CD das suas magias, 2d10 + nível da magia de fogo (metade se passar).'
          ]
        ],
        ac: [{ n: 'Mordida', d: '1d12', k: 3, td: 'Necrótico' }]
      },
      Diabo: {
        desl: '12 m, Voo 18 m',
        tr: [['Visão do Diabo', 'Escuridão mágica não atrapalha a Visão no escuro dele.']],
        ac: [{ n: 'Lançar Chama', d: '2d6', k: 3, td: 'Fogo', al: 'distância 45 m' }]
      },
      Yugoloth: {
        desl: '12 m',
        ac: [{ n: 'Garras', d: '1d8', k: 3, td: 'Cortante', t: 'Depois do ataque, acertando ou não, pode se teletransportar até 9 m.' }]
      }
    }
  },
  'invocar gerado das sombras': {
    nv: 3,
    esp: 'Espírito das Sombras',
    tam: 'Médio',
    tipoM: 'Monstruosidade',
    ca: 11,
    pv: 35,
    por: 15,
    at: { for: 13, des: 16, con: 15, int: 4, sab: 10, car: 16 },
    res: 'Necrótico',
    imuC: 'Amedrontado',
    sent: 'Visão no escuro 36 m',
    idi: 'entende os idiomas que você fala',
    desl: '12 m',
    tr: [
      [
        'Grito Pavoroso (1/dia)',
        'Cada criatura a até 9 m faz SAB contra a CD das suas magias ou fica Amedrontada por ' + '1 minuto (repete no fim de cada turno).'
      ]
    ],
    formas: {
      Fúria: { tr: [['Frenesi de Terror', 'Vantagem nos ataques contra criaturas Amedrontadas.']] },
      Desespero: { tr: [['Peso da Mágoa', 'Quem começa o turno a até 1,5 m dele (exceto você) perde 6 m de deslocamento até o início do próximo turno.']] },
      Medo: { tr: [['Furtividade nas Sombras', 'Em penumbra ou escuridão, pode Esconder como ação bônus.']] }
    },
    ac: [{ n: 'Rasgo Gélido', d: '1d12', k: 3, td: 'Frio' }]
  },
  /* Invocar Dragão (SRD 5.2.1): a "forma" é o tipo de dano do sopro, entre as Resistências da família escolhida */
  'invocar dragão': {
    nv: 5,
    esp: 'Espírito Dracônico',
    sopro: true,
    tam: 'Grande',
    tipoM: 'Dragão',
    ca: 14,
    pv: 50,
    por: 10,
    at: { for: 19, des: 14, con: 17, int: 10, sab: 14, car: 14 },
    imuC: 'Amedrontado, Enfeitiçado, Envenenado',
    sent: 'Percepção às cegas 9 m, Visão no escuro 18 m',
    idi: 'Dracônico, entende os idiomas que você fala',
    desl: '9 m, Voo 18 m, Natação 9 m',
    tr: [['Resistências Compartilhadas', 'Você tem Resistência ao tipo de dano do sopro enquanto a magia durar.']],
    formas: Object.fromEntries(
      [
        ['Ácido', 'Cromático ou Metálico'],
        ['Elétrico', 'Cromático ou Metálico'],
        ['Fogo', 'Cromático ou Metálico'],
        ['Frio', 'Cromático ou Metálico'],
        ['Veneno', 'Cromático ou Metálico'],
        ['Energia', 'Gema'],
        ['Necrótico', 'Gema'],
        ['Psíquico', 'Gema'],
        ['Radiante', 'Gema'],
        ['Trovão', 'Gema']
      ].map(([tipo, familia]) => [
        tipo,
        {
          td: tipo,
          res: familia === 'Gema' ? 'Energia, Necrótico, Psíquico, Radiante, Trovão' : 'Ácido, Elétrico, Fogo, Frio, Veneno',
          ac: [
            { n: 'Dilacerar', d: '1d6', k: 4, td: 'Perfurante', al: 'alcance 3 m' },
            { n: 'Arma de Sopro', sv: 'des', d: '2d6', td: '*', t: 'Cone de 9 m; DES contra a CD das suas magias; metade no sucesso.' }
          ]
        }
      ])
    ),
    ac: [{ n: 'Dilacerar', d: '1d6', k: 4, td: 'Perfurante', al: 'alcance 3 m' }]
  }
};
const INVOCACOES_EM_INGLES = {
  'summon beast': 'invocar fera',
  'summon fey': 'invocar fada',
  'summon undead': 'invocar morto-vivo',
  'summon elemental': 'invocar elemental',
  'summon celestial': 'invocar celestial',
  'summon aberration': 'invocar aberração',
  'summon construct': 'invocar constructo',
  'summon fiend': 'invocar corruptor',
  'summon shadowspawn': 'invocar gerado das sombras',
  'summon dragon': 'invocar dragão',
  'invocar espírito dracônico': 'invocar dragão'
};
const invocacaoChave = n => {
  n = String(n || '')
    .trim()
    .toLowerCase();
  return MAGIAS_DE_INVOCAR[n] ? n : INVOCACOES_EM_INGLES[n] || null;
};
/* ficha do espírito no formato dos monstros (o mesmo de srdmon.js), para o card e os ataques do token funcionarem como os de um monstro */
