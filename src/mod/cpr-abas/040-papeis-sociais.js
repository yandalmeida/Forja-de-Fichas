/* ================= HABILIDADES DOS PAPÉIS SOCIAIS (Rockerboy, Mídia, Fixer, Executivo) =================
   Antes eram só texto na aba Papel. Aqui viram rolagens e tabelas que acompanham o nível do papel:
   - Rockerboy: Impacto Carismático contra DV 8, 10 ou 12, conforme o tamanho do público.
   - Mídia: teste de credibilidade (1d10 contra a chance do nível, com bônus por provas) e rumor ativo.
   - Fixer: pechincha (FRI + Negociação + nível + 1d10, resistida) e o alcance de compra do nível.
   - Executivo: equipe com Lealdade, pedidos fora do comum (1d6 contra a Lealdade) e benefícios da corporação.
   Os textos são resumos próprios. Faz parte do módulo cpr-abas: a aba Papel (030) chama cpPapelSocialHTML(f, c).
   A normalização da equipe (cpArrumaEquipe) fica no app, em 90-cyberpunk/088, porque o cpArrumaFicha roda sem o módulo. */

/* público do Rockerboy: [chave, nome, DV] */
const CP_ROCK_PUBLICO = [
  ['um', 'Um fã', 8],
  ['grupo', 'Grupo pequeno (até 6)', 10],
  ['multidao', 'Multidão', 12]
];

/* Mídia: chance de o público acreditar (em 10) pela faixa de nível */
function cpMidiaChance(nivel) {
  if (nivel >= 10) return 7;
  if (nivel >= 9) return 6;
  if (nivel >= 7) return 5;
  if (nivel >= 5) return 4;
  if (nivel >= 3) return 3;
  return 2;
}
/* provas: [chave, nome, bônus]. O total de bônus para em +3. */
const CP_MIDIA_PROVAS = [
  ['nenhuma', 'Sem provas', 0],
  ['uma', 'Uma prova que se confere', 1],
  ['muitas', 'Mais de 4 provas sólidas', 2],
  ['ambas', 'As duas coisas', 3]
];
/* DV para descobrir um rumor de propósito (rumor ativo) e de forma passiva (o mestre rola) */
const CP_MIDIA_RUMOR = [
  ['Vago', 13, 7],
  ['Comum', 15, 9],
  ['Consistente', 17, 11],
  ['Detalhado', 21, 13]
];

/* Fixer: [nível mínimo, o que consegue achar, o que ganha na pechincha e na rede] */
const CP_FIXER_FAIXAS = [
  [1, 'Itens Baratos e Quotidianos.', 'Pechincha: 10% a mais ou a menos no preço.'],
  [3, 'Até itens Caros.', 'Comprando 5 ou mais do mesmo item, leva mais 1 de graça. Ganha contato com mais uma cultura (idioma no nível 4).'],
  [5, 'Itens Super Luxuosos, só no Mercado Noturno (uma vez por mês).', 'Trabalhos que você arranja pagam 20% a mais por pessoa. Mais duas culturas.'],
  [7, 'Itens Muito Caros.', 'Paga metade agora e metade em um mês nos itens Luxuosos e Super Luxuosos. Mais três culturas.'],
  [9, 'Itens Luxuosos; acesso ao Mercado da Meia-Noite.', 'Pechincha: 20% a mais ou a menos no preço.'],
  [10, 'Itens Super Luxuosos.', 'Trabalho perigoso que você arranja paga o dobro por pessoa.']
];

/* Executivo: benefícios da corporação por nível */
const CP_EXEC_BENEFICIOS = [
  [1, 'Roupas de negócios completas (paletó, camisa, calça e sapatos) além do equipamento inicial.'],
  [2, 'Moradia num apartamento da corporação, sem aluguel enquanto ficar nela (o estilo de vida ainda é por sua conta).'],
  [3, 'Primeiro membro da equipe.'],
  [5, 'Segundo membro da equipe.'],
  [6, 'Plano Prata do Trauma Team, pago todo mês pela corporação.'],
  [7, 'A moradia vira um apartamento em Beaverville, na Zona Executiva.'],
  [8, 'O Trauma Team passa ao plano Executivo.'],
  [9, 'Terceiro membro da equipe (o máximo).'],
  [10, 'A moradia vira uma mansão em Beaverville ou uma cobertura de luxo na Zona Corporativa.']
];
/* o que muda a Lealdade de um membro: [texto, quanto] */
const CP_EXEC_LEALDADE = [
  ['Elogiar o trabalho (repetir demais na semana para de contar)', 1],
  ['Dar um bônus ou regalia de 200 eb ou mais', 4],
  ['Defender a pessoa diante da diretoria', 4],
  ['Dar 20% do que você ganhou num trabalho', 6],
  ['Dar folga paga por uma sessão inteira', 6],
  ['Correr risco físico por ela', 8],
  ['Uma sessão inteira sem ganhar Lealdade', -1],
  ['Dar bronca pelo trabalho', -2],
  ['Ignorar o que ela fez num trabalho', -4],
  ['Esquecer o aniversário', -4],
  ['Prometer bônus e não cumprir', -6],
  ['Jogar a culpa nela diante da diretoria', -6],
  ['Abandoná-la sob fogo', -8]
];

/* quantos membros a corporação dá no nível */
function cpExecVagas(nivel) {
  if (nivel >= 9) return 3;
  if (nivel >= 5) return 2;
  if (nivel >= 3) return 1;
  return 0;
}

/* Equipe do Executivo pelo livro (p. 155-157): cada cargo tem 6 linhas de atributos (rola 1d6), perícias, cyberware e equipamento
   que a empresa dá. Atributos na ordem do app: int, ref, des, tec, cool, fvo, mov, tco, emp. Perícias resumidas por nível. */
const CP_EXEC_ATRIBUTOS = ['int', 'ref', 'des', 'tec', 'cool', 'fvo', 'mov', 'tco', 'emp'];
const CP_EXEC_CARGOS = {
  guarda: {
    n: 'Guarda-costas',
    fachada: 'Acompanhante, personal trainer',
    funcao: 'Proteger você quando a coisa fica perigosa.',
    linhas: [
      [3, 7, 7, 4, 7, 6, 4, 8, 4],
      [5, 8, 6, 2, 7, 8, 4, 8, 2],
      [4, 8, 5, 3, 7, 8, 6, 6, 3],
      [4, 7, 8, 4, 7, 7, 4, 7, 2],
      [3, 8, 5, 2, 8, 7, 4, 6, 7],
      [5, 7, 7, 2, 7, 6, 5, 7, 4]
    ],
    pericias: [
      [6, 'Armas Curtas, Briga'],
      [4, 'Atletismo, Evasão, Interrogatório, Percepção, Resistência à Tortura/Drogas, Estratégia'],
      [2, 'Concentração, Conversação, Educação, Primeiros Socorros, Percepção Humana, Idioma (Gíria), Especialista Local, Persuasão, Furtividade']
    ],
    cyber: 'Anticorpos melhorados, armadura subdérmica (PB 11), Kit de Ciberáudio, Agente interno, rastreador',
    equip: 'Agente, Blindagem Leve (PB 11), Pistola Muito Pesada, 50 balas básicas de Pistola Muito Pesada'
  },
  agente: {
    n: 'Agente secreto',
    fachada: 'Assistente pessoal, estilista',
    funcao: 'Fazer o trabalho sujo para você não sujar as mãos.',
    linhas: [
      [4, 8, 5, 4, 6, 8, 5, 7, 3],
      [3, 8, 6, 2, 8, 6, 6, 6, 5],
      [6, 7, 5, 5, 7, 6, 3, 7, 4],
      [5, 6, 5, 3, 6, 8, 7, 6, 4],
      [3, 8, 4, 4, 8, 7, 4, 8, 4],
      [5, 8, 3, 7, 7, 8, 3, 6, 3]
    ],
    pericias: [
      [6, 'Armas Curtas, Furtividade'],
      [4, 'Suborno, Burocracia, Negócios, Evasão, Percepção Humana, Arrombamento, Malandragem, Negociação, Roupa e Estilo'],
      [2, 'Atletismo, Briga, Concentração, Conversação, Educação, Primeiros Socorros, Idioma (Gíria), Especialista Local, Percepção, Persuasão']
    ],
    cyber: 'Par de Ciberópticos (pouca luz/infravermelho/UV), Cor que muda, Ciberbraço com Mão-Gancho e arma embutida (Pistola Muito Pesada), Pele Realskinn',
    equip: 'Agente, Blindagem Leve (PB 11), Pistola Muito Pesada, 50 balas básicas de Pistola Muito Pesada'
  },
  motorista: {
    n: 'Motorista',
    fachada: 'Manobrista, chofer',
    funcao: 'Dirigir, pilotar e cuidar dos veículos da equipe.',
    linhas: [
      [5, 8, 6, 4, 6, 5, 6, 5, 5],
      [5, 7, 7, 5, 5, 7, 4, 7, 3],
      [6, 8, 8, 4, 7, 4, 5, 6, 2],
      [8, 7, 4, 5, 4, 7, 5, 6, 4],
      [7, 8, 3, 5, 7, 6, 4, 6, 4],
      [6, 8, 6, 6, 8, 5, 3, 5, 3]
    ],
    pericias: [
      [6, 'Dirigir Veículo Terrestre, Armas Curtas'],
      [
        4,
        'Briga, Resistência, Evasão, Tecnologia de Veículo Terrestre, Pilotar Veículo Aéreo, ' +
          'Pilotar Veículo Marítimo, Tecnologia de Veículo Marítimo, Furtividade, Rastrear'
      ],
      [2, 'Atletismo, Concentração, Conversação, Educação, Primeiros Socorros, Percepção Humana, Idioma (Gíria), Especialista Local, Percepção, Persuasão']
    ],
    cyber: 'Radar/Sonar implantado, Kit de Ciberáudio, Agente interno, rastreador, Detector de radar',
    equip: 'Blindagem Leve (PB 11), carro compacto com assento melhorado, Pistola Muito Pesada, 50 balas básicas de Pistola Muito Pesada'
  },
  netrunner: {
    n: 'Netrunner',
    fachada: 'Engenheiro de TI, pesquisador',
    funcao: 'Entrar na NET e colher informação.',
    linhas: [
      [6, 7, 8, 7, 5, 4, 5, 5, 3],
      [7, 8, 4, 6, 8, 3, 4, 6, 4],
      [5, 6, 8, 8, 6, 6, 4, 4, 3],
      [7, 8, 5, 6, 4, 4, 6, 5, 5],
      [5, 8, 8, 5, 5, 3, 6, 4, 6],
      [8, 7, 6, 6, 4, 7, 4, 4, 4]
    ],
    pericias: [
      [
        4,
        'Tecnologia Básica, Criptografia, Cibertecnologia, Educação, Eletrônica/Tec. de Segurança ' +
          '(×2), Falsificação, Pesquisa em Biblioteca, Armas Curtas, Furtividade'
      ],
      [
        2,
        'Interface, Atletismo, Briga, Concentração, Conversação, Evasão, Primeiros Socorros, ' +
          'Percepção Humana, Idioma (Gíria), Especialista Local, Percepção, Persuasão'
      ]
    ],
    cyber: 'Neural Link, Soquete de Chip, Editor de Dor, Plugues de Interface, Ciberópticos com Virtualidade',
    equip: 'Agente, Blindagem Leve (PB 11), cyberdeck de 7 espaços (Espada ×2, Assassino, Verme ×2, Armadura), Pistola Muito Pesada, 50 balas básicas'
  },
  tech: {
    n: 'Tech',
    fachada: 'Engenheiro de TI, estagiário',
    funcao: 'Consertar o equipamento e as armas da equipe.',
    linhas: [
      [8, 8, 5, 7, 3, 4, 4, 5, 6],
      [8, 7, 6, 8, 3, 5, 5, 4, 4],
      [8, 6, 5, 8, 4, 3, 3, 7, 6],
      [8, 8, 5, 7, 4, 4, 4, 5, 5],
      [7, 7, 3, 7, 5, 3, 6, 6, 3],
      [7, 8, 5, 8, 6, 3, 3, 5, 5]
    ],
    pericias: [
      [6, 'Tecnologia Básica, Cibertecnologia, Eletrônica/Tec. de Segurança (×2)'],
      [4, 'Educação, Armas Curtas, Tecnologia de Armas (×2)'],
      [
        2,
        'Atletismo, Briga, Concentração, Conversação, Evasão, Primeiros Socorros, Percepção ' +
          'Humana, Idioma (Gíria), Especialista Local, Percepção, Persuasão, Furtividade'
      ]
    ],
    cyber: 'Ferramentas embutidas, Kit de Ciberáudio, Agente interno, Detector de escuta, Gravador de áudio',
    equip: 'Blindagem Leve (PB 11), Pistola Muito Pesada, 50 balas básicas de Pistola Muito Pesada'
  }
};

/* atributos de um membro gerado (ou null se não foi gerado pelo livro) */
function cpExecAtributosDe(membro) {
  const cargo = CP_EXEC_CARGOS[membro.k];
  const linha = cargo && cargo.linhas[membro.l - 1];
  if (!linha) return null;
  const atributos = {};
  CP_EXEC_ATRIBUTOS.forEach((chave, i) => (atributos[chave] = linha[i]));
  return atributos;
}
/* PV como os dos personagens: 10 + 5 × (TCO + FVO) / 2 arredondado para cima */
function cpExecPvDe(atributos) {
  return 10 + 5 * Math.ceil((atributos.tco + atributos.fvo) / 2);
}

function cpExecFichaDoLivroHTML(membro) {
  const cargo = CP_EXEC_CARGOS[membro.k];
  const atributos = cpExecAtributosDe(membro);
  if (!atributos) return '';
  const rotulos = CP_EXEC_ATRIBUTOS.map(chave => {
    const def = (CPR.AT || []).find(a => a[0] === chave);
    return `<span class="chip">${def ? def[1] : chave} <b>${atributos[chave]}</b></span>`;
  }).join('');
  const pv = cpExecPvDe(atributos);
  const pericias = cargo.pericias.map(([nivel, lista]) => `<li><span>${esc(lista)}</span><b>+${nivel}</b></li>`).join('');
  return (
    `<details class="cpexecliv">` +
    `<summary>${esc(cargo.n)} do livro · linha ${membro.l} · PV ${pv} (gravemente ferido em ${Math.ceil(pv / 2)})` +
    `</summary>\n  <p class="mute" style="margin:4px 0;font-size:13px">${esc(cargo.funcao)}</p>\n  ` +
    `<div class="row" style="gap:4px;flex-wrap:wrap">${rotulos}</div>\n  <ul class="cprevl">${pericias}</ul>\n  ` +
    `<p style="margin:4px 0;font-size:13px"><b>Cyberware:</b> ${esc(cargo.cyber)}</p>\n  ` +
    `<p style="margin:4px 0;font-size:13px"><b>Equipamento:</b> ${esc(cargo.equip)}</p></details>`
  );
}

function cpExecGerarHTML() {
  const opcoes = Object.entries(CP_EXEC_CARGOS)
    .map(([chave, cargo]) => `<option value="${chave}">${esc(cargo.n)}</option>`)
    .join('');
  return (
    `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">` +
    `<label class="mute" for="cpExecCargo" style="font-size:13px">Gerar pelo livro:</label>\n  ` +
    `<select id="cpExecCargo" aria-label="Cargo do novo membro">${opcoes}</select>` +
    cpBotaoHTML('cpExecGera', '🎲 Gerar membro', '', 'btn sm pri') +
    `</div>`
  );
}

/* a lista de faixas até o nível atual, marcando a mais nova */
function cpFaixasAteHTML(faixas, nivel, texto) {
  return (
    `<ul class="cprevl">` +
    faixas
      .map(faixa => {
        const liberada = faixa[0] <= Math.max(1, nivel);
        return `<li${liberada ? '' : ' class="mute"'}><span>${texto(faixa)}</span><b style="white-space:nowrap">${faixa[0]}</b></li>`;
      })
      .join('') +
    `</ul>`
  );
}

function cpRockerboyHTML(f) {
  const nivel = f.cp.hab;
  const botoes = CP_ROCK_PUBLICO.map(([chave, nome, dv]) =>
    cpBotaoHTML('cpRockImpacto', `🎲 ${nome} · DV${dv}`, `data-k="${chave}"`, 'btn sm' + (chave === 'um' ? ' pri' : ''))
  ).join('');
  return (
    `<div class="card cpbox" id="cprock"><h3>Impacto Carismático</h3>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">Rola o nível (${nivel}) + 1d10 contra o tamanho do público. Só` +
    ` funciona com fãs; gente nova vira fã fora de combate, e nunca quem já não gosta de você. Se o favor não cabe no seu` +
    ` nível, falha sozinho. Se falhar, esses fãs não fazem o mesmo favor por uma semana.</p>\n  ` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${botoes}</div></div>`
  );
}

function cpMidiaHTML(ficha, c) {
  const nivel = ficha.cp.hab;
  const chance = cpMidiaChance(nivel);
  const provas = CP_MIDIA_PROVAS.map(([chave, nome, bonus]) =>
    cpBotaoHTML('cpMidiaCredito', `🎲 ${nome}${bonus ? ' (+' + bonus + ')' : ''}`, `data-k="${chave}"`, 'btn sm' + (chave === 'nenhuma' ? ' pri' : ''))
  ).join('');
  const rumorAtivo = cpBaseDaPericia(ficha, 'percepcao', c);
  const linhasRumor = CP_MIDIA_RUMOR.map(([nome, dvAtivo, dvPassivo]) => `<tr><td>${nome}</td><td>${dvAtivo}</td><td>${dvPassivo}</td></tr>`).join('');
  return (
    `<div class="card cpbox" id="cpmidia"><div class="row" style="justify-content:space-between;align-items:center">` +
    `<h3>Credibilidade</h3><span class="chip">${chance} em 10 acreditam</span></div>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">Ao publicar, role 1d10: tirando ${chance} ou menos (mais o bônus das` +
    ` provas, até +3), o público acredita. Sorte não vale aqui.</p>\n  ` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${provas}</div></div>\n  <div class="card cpbox"><h3>Rumores</h3>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">Duas vezes por semana o mestre rola Credibilidade + 1d10 para ver se` +
    ` um rumor chega a você sozinho. Para ir atrás de um, role atributo + perícia (como Percepção ou Conversação) contra o` +
    ` DV ativo.</p>\n  <table class="cptab"><tr><th>Rumor</th><th>DV ativo</th>` +
    `<th>DV passivo</th></tr>${linhasRumor}</table>\n  <div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpMidiaPassivo', '🎲 Rumor passivo (' + nivel + ' + 1d10)', '', 'btn sm') +
    (rumorAtivo ? cpBotaoHTML('cpRola', '🎲 Percepção (' + rumorAtivo + ')', 'data-k="percepcao"', 'btn sm') : '') +
    `</div></div>`
  );
}

function cpFixerHTML(f, c) {
  const nivel = f.cp.hab;
  const base = cpFixerBase(f, c);
  return (
    `<div class="card cpbox" id="cpfixer"><h3>Pechincha</h3>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">FRI + Negociação + nível do papel + 1d10, contra a mesma rolagem do` +
    ` outro lado (que só soma o nível se também for Fixer). Ganhando, fecha um negócio do seu nível ou abaixo.</p>\n  ` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">` +
    cpBotaoHTML('cpFixerPechincha', '🎲 Pechinchar (' + base + ')', '', 'btn pri') +
    `</div></div>\n  <div class="card cpbox"><h3>Alcance da rede</h3>` +
    cpFaixasAteHTML(CP_FIXER_FAIXAS, nivel, faixa => `<b>${esc(faixa[1])}</b> ${esc(faixa[2])}`) +
    `</div>`
  );
}

function cpFixerBase(f, c) {
  return cpBaseDaPericia(f, 'negociacao', c) + f.cp.hab;
}

function cpExecHTML(f) {
  const nivel = f.cp.hab;
  const equipe = f.cp.equipe;
  const vagas = cpExecVagas(nivel);
  const membros = equipe
    .map((membro, i) => {
      const traiu = membro.leal <= 0;
      return (
        `<div class="cplis cpexec"><div class="cplisl">` +
        cpCampoHTML('equipe.' + i + '.n', membro.n, { ph: 'Nome', lab: 'Nome' }) +
        cpCampoHTML('equipe.' + i + '.cargo', membro.cargo, { ph: 'Trabalho de fachada (assistente, manobrista…)', lab: 'Trabalho de fachada' }) +
        cpCampoHTML('equipe.' + i + '.oculto', membro.oculto, { ph: 'Trabalho de verdade (guarda-costas, netrunner…)', lab: 'Trabalho de verdade' }) +
        `</div>\n      ` +
        `<div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">` +
        `<span class="chip${traiu ? ' cpruim' : ''}">Lealdade <b>${membro.leal}</b></span>` +
        cpBotaoHTML('cpExecLeal', '−', 'data-i="' + i + '" data-v="-1" aria-label="Tirar Lealdade"', 'btn sm ghost') +
        cpBotaoHTML('cpExecLeal', '+', 'data-i="' + i + '" data-v="1" aria-label="Dar Lealdade"', 'btn sm ghost') +
        cpBotaoHTML('cpExecPedido', '🎲 Pedido fora do comum', 'data-i="' + i + '"', 'btn sm') +
        cpBotaoHTML('cpExecTira', '✕', 'data-i="' + i + '" aria-label="Tirar da equipe"', 'btn sm ghost') +
        `</div>\n      ` +
        (traiu ? '<p class="cpruim" style="margin:0;font-size:13px">Com Lealdade 0 ou menos, essa pessoa trabalha contra você.</p>' : '') +
        `${cpExecFichaDoLivroHTML(membro)}</div>`
      );
    })
    .join('');
  const podeContratar = equipe.length < CP_EXEC_MAX_EQUIPE;
  const tabelaLeal = CP_EXEC_LEALDADE.map(([texto, valor]) => `<tr><td>${esc(texto)}</td><td>${valor > 0 ? '+' + valor : valor}</td></tr>`).join('');
  return (
    `<div class="card cpbox" id="cpexec">` +
    `<div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">` +
    `<h3>Equipe</h3><span class="chip">${equipe.length} de ${vagas} da corporação</span></div>\n  ` +
    `<p class="mute" style="margin:0;font-size:13px">Gere pelo livro (escolha o cargo; os atributos saem de 1d6 na tabela` +
    ` dele) ou crie em branco. O mestre controla a equipe; ninguém ganha Pontos de Melhoria nem usa armadura além da` +
    ` Blindagem Leve. A Lealdade inicial é 1d6+1. Quem substitui um membro perdido começa com 1 e custa 200 eb ao RH. Entre` +
    ` sessões a Lealdade vai até 10; abaixo de 0 no fim da sessão, a pessoa vai embora.</p>\n  ` +
    (membros || '<p class="mute" style="margin:0">Ninguém na equipe ainda.</p>') +
    `\n  ${podeContratar && !soLeitura ? cpExecGerarHTML() : ''}\n  ` +
    (podeContratar
      ? `<div class="row" style="gap:6px;flex-wrap:wrap">` +
        cpBotaoHTML('cpExecAdd', '+ Membro em branco (1d6+1)', '', 'btn sm ghost') +
        cpBotaoHTML('cpExecAdd', '+ Substituto (Lealdade 1)', 'data-v="1"', 'btn sm ghost') +
        `</div>`
      : '') +
    `</div>\n  <div class="card cpbox"><h3>O que muda a Lealdade</h3><table class="cptab"><tr><th>Atitude</th>` +
    `<th>Lealdade</th></tr>${tabelaLeal}</table></div>\n  <div class="card cpbox"><h3>Benefícios da corporação</h3>` +
    cpFaixasAteHTML(CP_EXEC_BENEFICIOS, nivel, faixa => esc(faixa[1])) +
    `</div>`
  );
}

/* chamado pela aba Papel: devolve os cartões do papel, ou '' se o papel não é um destes */
function cpPapelSocialHTML(ficha, c) {
  const papel = ficha.cp.papel;
  if (papel === 'rockerboy') return cpRockerboyHTML(ficha);
  if (papel === 'midia') return cpMidiaHTML(ficha, c);
  if (papel === 'fixer') return cpFixerHTML(ficha, c);
  if (papel === 'executivo') return cpExecHTML(ficha);
  return '';
}

/* mostra uma rolagem d10 contra um DV, com a conta por extenso */
function cpMostraContraDV(rotulo, base, partes, dv) {
  const rolagem = cpRolaDado(base);
  const passou = rolagem.total >= dv;
  mostraRolagem({
    label: rotulo + ' · DV' + dv,
    total: rolagem.total,
    det: `${cpConta(rolagem, partes)}<br><b>${passou ? 'Conseguiu' : 'Falhou'}</b>`,
    isCrit: rolagem.explode,
    critTxt: rolagem.explode ? 'explodiu' : '',
    nat: rolagem.implode ? 1 : undefined
  });
  return passou;
}

function cpFichaQueMudaPapel() {
  const f = fichaAberta();
  if (!f || !ehCpr(f) || soLeitura) return null;
  return f;
}

Object.assign(act, {
  cpRockImpacto(b) {
    const f = fichaAberta();
    const publico = CP_ROCK_PUBLICO.find(p => p[0] === b.dataset.k) || CP_ROCK_PUBLICO[0];
    cpMostraContraDV('Impacto Carismático: ' + publico[1], f.cp.hab, [['nível', f.cp.hab]], publico[2]);
  },
  cpMidiaCredito(b) {
    const ficha = fichaAberta();
    const prova = CP_MIDIA_PROVAS.find(p => p[0] === b.dataset.k) || CP_MIDIA_PROVAS[0];
    const chance = Math.min(10, cpMidiaChance(ficha.cp.hab) + prova[2]);
    const dado = 1 + Math.floor(Math.random() * 10);
    const acreditam = dado <= chance;
    mostraRolagem({
      label: 'Credibilidade',
      total: acreditam ? 'Acreditam' : 'Não colou',
      det: esc('d10 ' + dado + ' contra ' + chance + ' ou menos (nível ' + ficha.cp.hab + (prova[2] ? ', provas +' + prova[2] : '') + ')')
    });
  },
  cpMidiaPassivo() {
    const f = fichaAberta();
    cpMostraRolagem('Rumor passivo', f.cp.hab, 0, [['Credibilidade', f.cp.hab]]);
  },
  cpFixerPechincha() {
    const ficha = fichaAberta();
    const c = cpCalcula(ficha);
    const negociacao = cpBaseDaPericia(ficha, 'negociacao', c);
    cpMostraRolagem('Pechincha', negociacao + ficha.cp.hab, c.mod, [
      ['FRI + Negociação', negociacao],
      ['Operador', ficha.cp.hab]
    ]);
  },
  cpExecAdd(botao) {
    const f = cpFichaQueMudaPapel();
    if (!f || f.cp.equipe.length >= CP_EXEC_MAX_EQUIPE) return;
    /* membro novo: 1d6+1 de Lealdade; substituto de quem se perdeu: 1 */
    const lealdade = +botao.dataset.v || 2 + Math.floor(Math.random() * 6);
    f.cp.equipe.push({ n: '', cargo: '', oculto: '', leal: lealdade });
    salvaFicha(f);
    desenhaFicha();
  },
  cpExecGera() {
    const f = cpFichaQueMudaPapel();
    if (!f || f.cp.equipe.length >= CP_EXEC_MAX_EQUIPE) return;
    const seletor = document.getElementById('cpExecCargo');
    const chave = seletor && CP_EXEC_CARGOS[seletor.value] ? seletor.value : 'guarda';
    const cargo = CP_EXEC_CARGOS[chave];
    const linha = 1 + Math.floor(Math.random() * 6);
    const lealdade = 2 + Math.floor(Math.random() * 6);
    f.cp.equipe.push({ n: '', cargo: cargo.fachada.split(',')[0], oculto: cargo.n, leal: lealdade, k: chave, l: linha });
    salvaFicha(f);
    desenhaFicha();
  },
  cpExecTira(botao) {
    const f = cpFichaQueMudaPapel();
    if (!f) return;
    const i = +botao.dataset.i;
    const nome = (f.cp.equipe[i] && f.cp.equipe[i].n) || 'este membro';
    cpConfirma(
      'Tirar ' + nome + ' da equipe?',
      () => {
        f.cp.equipe.splice(i, 1);
        salvaFicha(f);
        desenhaFicha();
      },
      'Tirar'
    );
  },
  cpExecLeal(botao) {
    const f = cpFichaQueMudaPapel();
    const membro = f && f.cp.equipe[+botao.dataset.i];
    if (!membro) return;
    membro.leal = Math.max(-20, Math.min(30, membro.leal + (+botao.dataset.v || 0)));
    salvaFicha(f);
    desenhaFicha();
  },
  cpExecPedido(b) {
    const f = fichaAberta();
    const membro = f.cp.equipe[+b.dataset.i];
    if (!membro) return;
    const dado = 1 + Math.floor(Math.random() * 6);
    const topa = dado <= membro.leal;
    mostraRolagem({
      label: 'Pedido a ' + (membro.n || 'membro da equipe'),
      total: topa ? 'Topa' : 'Recusa',
      det: esc('d6 ' + dado + ' contra Lealdade ' + membro.leal + ' (o mestre pode somar ou tirar conforme o pedido)')
    });
  }
});
