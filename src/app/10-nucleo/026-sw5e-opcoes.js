/* ================= SW5e: OPÇÕES DE COMBATE =================
   Manobras, formas de sabre de luz, estilos e maestrias de luta do SW5e (window.SW5E.OPCOES, gerado por ferramentas/sw5e/gera.py)
   entram como grupos das "Escolhas de classe" do D&D (window.ESC.G, ver 40-ficha/130-escolhas-classe.js). Cada grupo é
   preso a uma classe do SW5e (cls 'sw_...') ou a um talento 'sw5e_...', então nunca aparece numa ficha de D&D; o Tomo do D&D
   pula os grupos marcados com sw:true.
   Os dados de superioridade seguem a conta do sistema SW5e para Foundry (actor.mjs, _prepareBaseSuperiority): o guerreiro
   progride pela metade, o erudito e o especialista tático por inteiro; com duas classes as quantidades se somam. */

/* tabelas do SW5e por "nível de superioridade" (índice 0 = sem superioridade) */
const SW_SUPERIORIDADE = {
  manobrasConhecidas: [0, 1, 2, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24],
  quantidadeDeDados: [0, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12],
  tamanhoDoDado: ['', 'd4', 'd4', 'd4', 'd4', 'd6', 'd6', 'd6', 'd6', 'd8', 'd8', 'd8', 'd8', 'd10', 'd10', 'd10', 'd10', 'd12', 'd12', 'd12', 'd12']
};

const SW_COM_SUPERIORIDADE = /(champion_approach|maverick_practice|deadeye_technique)$/;

/* quanto da progressão de superioridade uma classe da ficha dá: 1 (inteira), 0,5 (metade) ou 0 */
function swProgressaoDeSuperioridade(classe) {
  if (classe.c === 'sw_erudito') return 1;
  // arquétipos do conteúdo expandido que dão superioridade a outras classes (metade, a partir do 3º nível)
  if (SW_COM_SUPERIORIDADE.test(classe.sk || '')) return +classe.n >= 3 ? 0.5 : 0;
  if (classe.c !== 'sw_guerreiro') return 0;
  if (+classe.n < 2) return 0; // a Superioridade em Combate do guerreiro chega no 2º nível
  const especialistaTatico = /(tactical|fireteam)_specialist(_companion)?$/.test(classe.sk || '') && +classe.n >= 3;
  return especialistaTatico ? 1 : 0.5;
}

function swManobrasConhecidas(classe) {
  const nivel = Math.min(20, +classe.n || 0);
  return SW_SUPERIORIDADE.manobrasConhecidas[Math.round(nivel * swProgressaoDeSuperioridade(classe))] || 0;
}

/* recurso "Dados de Superioridade" da ficha (entra em recursosDaFicha, 40-ficha/060-talentos.js) */
function swRecursosDeCombate(ficha, contas) {
  if (!ehSw(ficha)) return [];
  let dados = 0,
    niveis = 0;
  for (const classe of ficha.classes || []) {
    const progressao = swProgressaoDeSuperioridade(classe);
    if (!progressao) continue;
    const nivel = Math.min(20, +classe.n || 0);
    niveis += nivel;
    dados += Math.round(SW_SUPERIORIDADE.quantidadeDeDados[nivel] * progressao);
  }
  const recursos = [];
  if (dados) {
    const dado = SW_SUPERIORIDADE.tamanhoDoDado[Math.min(20, niveis)];
    recursos.push({ id: 'sw_superioridade', n: 'Dados de Superioridade (' + dado + ')', max: dados, rest: 'curto', roll: '1' + dado });
  }
  // o Estilo e a Maestria de Superioridade dão dados à parte, que crescem com o nível do personagem
  const extras = swVezesEscolhida(ficha, 'superiority_style') + swVezesEscolhida(ficha, 'superiority_mastery') * (dados ? 2 : 1);
  if (extras) {
    const nivel = nivelDaFicha(ficha);
    const dado = nivel >= 17 ? 'd12' : nivel >= 13 ? 'd10' : nivel >= 9 ? 'd8' : nivel >= 5 ? 'd6' : 'd4';
    recursos.push({ id: 'sw_superioridade_extra', n: 'Superioridade do estilo (' + dado + ')', max: extras, rest: 'curto', roll: '1' + dado });
  }
  // pontos de foco: o nível de monge, a partir do 2º; o Voto da Serenidade soma metade de SAB ou CAR
  const monge = nivelNaClasse(ficha, 'sw_monge');
  if (monge >= 2) {
    const melhor = Math.max(modDoValor(+ficha.attr.sab || 10), modDoValor(+ficha.attr.car || 10));
    const serenidade = swVezesEscolhida(ficha, 'vow_of_serenity') ? Math.max(1, Math.floor(melhor / 2)) : 0;
    recursos.push({ id: 'sw_foco', n: 'Pontos de Foco', max: monge + serenidade, rest: 'curto' });
  }
  const berserker = nivelNaClasse(ficha, 'sw_berserker');
  if (berserker)
    recursos.push({
      id: 'furia',
      n: 'Fúria',
      max: porNivel([
        [1, 2],
        [3, 3],
        [6, 4],
        [12, 5],
        [17, 6],
        [20, 99]
      ])(berserker),
      rest: 'longo'
    });
  if (swVezesDoTalento(ficha, 'sw5e_splashclass_improvement_fighter')) {
    const proficiencia = Math.min(6, Math.ceil((nivelDaFicha(ficha) || 1) / 4) + 1);
    recursos.push({ id: 'sw_superioridade_toque', n: 'Superioridade do talento (d4)', max: proficiencia, rest: 'longo', roll: '1d4' });
  }
  return [...recursos, ...swContadoresDeUso(ficha, contas)]; // 029-sw5e-usos.js
}

/* texto curto de uma opção na lista de escolha: "Física · reação. <resumo> Requer: ..." */
function swResumoDaOpcao(opcao) {
  const tipo = opcao.tipo ? opcao.tipo[0].toUpperCase() + opcao.tipo.slice(1) : '';
  // a ativação só entra no começo se o resumo já não fala dela ("Ação bônus no seu turno...")
  const ativacao = opcao.ativ && !opcao.r.toLowerCase().includes(opcao.ativ) ? opcao.ativ : '';
  const cabeca = [tipo, ativacao].filter(Boolean).join(' · ');
  return (cabeca ? cabeca + '. ' : '') + opcao.r + (opcao.req ? ' Requer: ' + opcao.req + '.' : '');
}

function swOpcoesDoGrupo(grupo) {
  const itens = (window.SW5E && SW5E.OPCOES && SW5E.OPCOES[grupo]) || {};
  return Object.entries(itens)
    .map(([chave, opcao]) => [chave, opcao.n, 1, swResumoDaOpcao(opcao), null, opcao.pk ? pacoteSw(opcao) : null])
    .sort((a, b) => a[1].localeCompare(b[1], 'pt'));
}

/* opções de cada classe (no Foundry, "invocations"): quantas a classe conhece por nível (tabelas das classes do SW5e).
   As modificações do engenheiro dependem do arquétipo (armadura, arma ou arnês modificado). */
const SW_OPCOES_DE_CLASSE = [
  [
    'sw_berserker',
    'Instintos de Berserker',
    [
      [2, 2],
      [7, 3],
      [13, 4],
      [17, 5]
    ]
  ],
  [
    'sw_consular',
    'Conjuração Fortalecida',
    [
      [2, 2],
      [9, 3],
      [17, 4]
    ]
  ],
  [
    'sw_engenheiro',
    'Modificações',
    [
      [3, 4],
      [5, 5],
      [9, 6],
      [11, 7],
      [13, 8],
      [17, 9]
    ],
    /(armormech|armstech|gadgeteer|artificer|astrotech|audiotech|biochem|biotech|cybertech)_engineering(_companion)?$/
  ],
  [
    'sw_guerreiro',
    'Estratégias de Guerreiro',
    [
      [3, 1],
      [7, 2],
      [13, 3],
      [17, 4]
    ]
  ],
  [
    'sw_guardiao',
    'Auras do Guardião',
    [
      [3, 1],
      [10, 2],
      [18, 3]
    ]
  ],
  [
    'sw_monge',
    'Votos Monásticos',
    [
      [2, 2],
      [7, 3],
      [13, 4],
      [17, 5]
    ]
  ],
  [
    'sw_operativo',
    'Truques de Operativo',
    [
      [2, 2],
      [7, 3],
      [13, 4],
      [17, 5]
    ]
  ],
  [
    'sw_erudito',
    'Descobertas',
    [
      [2, 2],
      [3, 4],
      [5, 5],
      [9, 6],
      [11, 7],
      [13, 8],
      [17, 9]
    ]
  ],
  [
    'sw_batedor',
    'Rotinas de Batedor',
    [
      [3, 1],
      [7, 2],
      [15, 3]
    ]
  ],
  [
    'sw_sentinela',
    'Ideais do Sentinela',
    [
      [2, 2],
      [6, 3],
      [11, 4]
    ]
  ]
];
/* arquétipos do guerreiro (expandido) com uma lista só deles, à parte das Estratégias */
const SW_LISTAS_DO_ARQUETIPO = [
  {
    arq: 'enhancement_specialist',
    n: 'Aprimoramentos de Munição',
    qtd: [
      [3, 2],
      [7, 3],
      [10, 4],
      [15, 5],
      [18, 6]
    ]
  },
  {
    arq: 'totem_specialist',
    n: 'Totens',
    qtd: [
      [3, 2],
      [10, 3]
    ]
  }
];
function listasDeArquetipoSw() {
  const todas = Object.entries((window.SW5E && SW5E.OPCOES && SW5E.OPCOES.classe) || {});
  return SW_LISTAS_DO_ARQUETIPO.map(({ arq, n, qtd }) => {
    const opcoes = todas
      .filter(([, o]) => o.arq === arq)
      .map(([chave, o]) => [chave, o.n, o.nv || 1, o.r, null, o.pk ? pacoteSw(o) : null])
      .sort((a, b) => a[1].localeCompare(b[1], 'pt'));
    return { id: 'sw_' + arq, n, cls: 'sw_guerreiro', sub: new RegExp(arq + '$'), qtd, o: opcoes };
  });
}
function opcoesDeClasseSw() {
  const todas = Object.entries((window.SW5E && SW5E.OPCOES && SW5E.OPCOES.classe) || {});
  return SW_OPCOES_DE_CLASSE.map(([classe, nome, qtd, sub]) => {
    const opcoes = todas
      .filter(([, o]) => o.cls === classe && !SW_LISTAS_DO_ARQUETIPO.some(l => l.arq === o.arq))
      .map(([chave, o]) => {
        // a opção que pede um arquétipo só aparece para ele (escolhaServe lê fx.cls e fx.sub)
        const vezes = /Pode ser escolhid[ao] (várias|duas)/.exec(o.r);
        const fx =
          o.arq || vezes
            ? {
                ...(o.arq ? { cls: classe, sub: new RegExp('(^|_)' + o.arq + '(_companion)?$') } : {}),
                ...(vezes ? { repete: vezes[1] === 'duas' ? 2 : 99 } : {})
              }
            : null;
        const resumo = o.r + (o.req ? ' Requer: ' + o.req + '.' : '');
        return [chave, o.n, o.nv || 1, resumo, fx, o.pk ? pacoteSw(o) : null];
      })
      .sort((a, b) => a[2] - b[2] || a[1].localeCompare(b[1], 'pt'));
    return { id: 'sw_cl_' + classe.slice(3), n: nome, cls: classe, ...(sub ? { sub } : {}), qtd, o: opcoes };
  });
}

/* quantas vezes a ficha tem um talento (alguns do SW5e podem ser escolhidos várias vezes) */
const swVezesDoTalento = (f, chave) => (f.tl || []).filter(t => t.k === chave).length;

function swRegistraOpcoesDeCombate() {
  if (!window.ESC || !window.SW5E || !SW5E.OPCOES) return;
  const manobras = swOpcoesDoGrupo('manobras'),
    estilos = swOpcoesDoGrupo('estilos'),
    formas = swOpcoesDoGrupo('formas'),
    maestrias = swOpcoesDoGrupo('maestrias');
  const dicaManobras =
    'Cada manobra gasta um Dado de Superioridade (veja Recursos). Físicas usam FOR, DES ou CON; mentais, INT, SAB ou CAR; ' +
    'gerais, qualquer atributo. CD = 8 + proficiência + esse atributo.';
  const dicaEstilo = 'Escolha a sua especialidade de combate.';
  const grupos = [
    {
      id: 'sw_estG',
      familia: 'estilos',
      n: 'Estilo de Luta',
      cls: 'sw_guerreiro',
      qtd: [[1, 1]],
      qtdSub: { re: /assault_specialist$/, lv: 10 },
      dica: dicaEstilo,
      o: estilos
    },
    { id: 'sw_estD', familia: 'estilos', n: 'Estilo de Luta', cls: 'sw_guardiao', qtd: [[2, 1]], dica: dicaEstilo, o: estilos },
    { id: 'sw_estB', familia: 'estilos', n: 'Estilo de Luta', cls: 'sw_batedor', qtd: [[2, 1]], dica: dicaEstilo, o: estilos },
    {
      id: 'sw_manG',
      familia: 'manobras',
      n: 'Manobras',
      cls: 'sw_guerreiro',
      qtd: (n, sk) => swManobrasConhecidas({ c: 'sw_guerreiro', n, sk }),
      dica: dicaManobras,
      o: manobras
    },
    {
      id: 'sw_manE',
      familia: 'manobras',
      n: 'Manobras',
      cls: 'sw_erudito',
      qtd: n => swManobrasConhecidas({ c: 'sw_erudito', n }),
      dica: dicaManobras,
      o: manobras
    },
    {
      id: 'sw_formas',
      familia: 'formas',
      n: 'Forma de Sabre de Luz',
      cls: 'sw_guardiao',
      sub: /_form(_companion)?$/,
      qtd: [[3, 1]],
      dica: 'A forma do seu arquétipo (ou outra, se já conhecer essa). Adotar uma forma costuma custar uma ação bônus.',
      o: formas
    },
    {
      id: 'sw_estT',
      familia: 'estilos',
      n: 'Estilo de Luta (Estilista de Combate)',
      feat: 'sw5e_fighting_stylist',
      max: f => swVezesDoTalento(f, 'sw5e_fighting_stylist'),
      o: estilos
    },
    {
      id: 'sw_formasT',
      familia: 'formas',
      n: 'Formas de Sabre (Iniciado nas Formas)',
      feat: 'sw5e_formfighting_dabbler',
      max: f => {
        const outras = formasDeOutros(f, 'sw_formasT');
        return outras >= 3 ? 7 : outras ? 3 : 1;
      },
      dica: 'Quem já conhece formas aprende mais com este talento (veja o texto do talento).',
      o: formas
    },
    {
      id: 'sw_maestrias',
      familia: 'maestrias',
      n: 'Maestrias de Combate',
      feat: 'sw5e_fighting_master',
      max: f => swVezesDoTalento(f, 'sw5e_fighting_master'),
      o: maestrias
    }
  ];
  /* arquétipos do expandido que aprendem manobras */
  for (const [cls, sub] of [
    ['sw_berserker', /champion_approach$/],
    ['sw_operativo', /maverick_practice$/],
    ['sw_batedor', /deadeye_technique$/]
  ])
    grupos.push({
      id: 'sw_man_' + cls.slice(3),
      familia: 'manobras',
      n: 'Manobras',
      cls,
      sub,
      qtd: (n, sk) => swManobrasConhecidas({ c: cls, n, sk }),
      dica: dicaManobras,
      o: manobras
    });
  const deClasse = opcoesDeClasseSw();
  grupos.push(...deClasse, ...listasDeArquetipoSw());
  // escolhas que nascem de outra escolha, de um talento, do arquétipo ou da espécie (026-sw5e-opcoes-dentro.js)
  const conjuracao = deClasse.find(g => g.id === 'sw_cl_consular').o;
  grupos.push(...gruposDeDentroSw({ estilos, maestrias, formas, manobras, conjuracao }));
  ESC.G = ESC.G.filter(g => !g.sw); // pode rodar de novo quando o conteúdo expandido chega
  for (const grupo of grupos) ESC.G.push({ v: '*', sw: true, ...grupo });
}
swRegistraOpcoesDeCombate();
