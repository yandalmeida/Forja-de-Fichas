/* ================= SW5e: ESCOLHAS DENTRO DE ESCOLHAS =================
   Muita coisa do SW5e manda escolher outra: a estratégia Estrategista de Maestria dá uma maestria, um voto do monge dá um estilo de luta,
   o Humano dá uma perícia. Cada linha de SW_ESCOLHAS_DE_DENTRO vira um grupo das "Escolhas" da ficha (window.ESC.G), que só aparece
   enquanto a ficha tem a fonte dele. Quem monta a lista completa é swRegistraOpcoesDeCombate (026-sw5e-opcoes.js).
   Uma opção pode trazer `apl: [o quê, chave]`: a perícia, ferramenta, idioma, arma ou poder entra de verdade na ficha
   (aplicaEscolhas, 40-ficha/130) e sai se a escolha for desfeita. */

/* ---- de onde vem a escolha: cada fonte devolve { vezes, nivel } ---- */
/* o grupo ainda vale para esta ficha? (a classe, o talento ou a escolha que o abria continua lá) */
function swGrupoVale(ficha, id) {
  const grupo = ESC.G.find(g => g.id === id);
  if (!grupo) return false;
  if (grupo.quantas) return grupo.quantas(ficha) > 0;
  if (grupo.feat) return (ficha.tl || []).some(t => t.k === grupo.feat);
  return (ficha.classes || []).some(c => c.c === grupo.cls && (!grupo.sub || grupo.sub.test(c.sk || '')));
}
/* quantas vezes a ficha escolheu esta opção, em qualquer grupo que valha */
function swVezesEscolhida(ficha, opcao) {
  let vezes = 0;
  for (const [id, lista] of Object.entries(ficha.esc || {}))
    if (Array.isArray(lista) && lista.includes(opcao) && swGrupoVale(ficha, id)) vezes += lista.filter(k => k === opcao).length;
  return vezes;
}
const daOpcao = chave => ficha => ({ vezes: swVezesEscolhida(ficha, chave), nivel: nivelDaFicha(ficha) });
const doTalentoSw = chave => ficha => ({ vezes: swVezesDoTalento(ficha, 'sw5e_' + chave), nivel: nivelDaFicha(ficha) });
const daEspecieSw = chave => ficha => ({ vezes: ficha.especie === chave ? 1 : 0, nivel: nivelDaFicha(ficha) });
/* do arquétipo (ou da classe, sem arquétipo) a partir de um nível */
const daClasseSw = (classe, arquetipo, nivelMinimo) => ficha => {
  const minha = (ficha.classes || []).find(c => c.c === classe && (!arquetipo || swChaveDoArquetipo(c.sk).replace(/_companion$/, '') === arquetipo));
  return { vezes: minha && +minha.n >= nivelMinimo ? 1 : 0, nivel: minha ? +minha.n : 0 };
};
/* quantidade que cresce com o nível: porNivel([[3, 2], [7, 3]]) → 2 do 3º ao 6º, 3 do 7º em diante */
const porNivel = tabela => nivel => tabela.reduce((total, [aPartirDe, n]) => (nivel >= aPartirDe ? n : total), 0);

/* ---- as opções: [chave, nome, nível, texto, efeito, pacote] ---- */
const SW_PERICIAS_POR_ATRIBUTO = {
  for: ['atle'],
  des: ['acro', 'furt', 'pres'],
  int: ['inve', 'natu', 'arca', 'hist', 'reli'],
  sab: ['ades', 'intu', 'medi', 'perc', 'sobr'],
  car: ['atua', 'enga', 'inti', 'pers']
};
const SW_TODAS_AS_PERICIAS = Object.values(SW_PERICIAS_POR_ATRIBUTO).flat();
const SW_PERICIAS_MENTAIS = ['int', 'sab', 'car'].flatMap(atributo => SW_PERICIAS_POR_ATRIBUTO[atributo]);
/* as três perícias que trocam de nome no SW5e (SW_PERICIAS, em 070, ainda não existe quando este arquivo roda) */
const SW_NOME_DA_PERICIA = { arca: 'Tecnologia', hist: 'Saber', reli: 'Pilotagem' };
const opcaoPericia = (...chaves) =>
  (chaves.length ? chaves : SW_TODAS_AS_PERICIAS)
    .map(k => {
      const nome = SW_NOME_DA_PERICIA[k] || PERICIAS.find(p => p[0] === k)[1];
      const impede = ficha => (ficha.skills[k] ? 'já é proficiente' : '');
      return ['sk:' + k, nome, 1, 'Perícia: você ganha proficiência.', { apl: ['pericia', k], impede }];
    })
    .sort((a, b) => a[1].localeCompare(b[1], 'pt'));
/* grupos do catálogo: 'kit', 'implemento' (ferramentas de artesão), 'instrumento' e 'jogo' */
const SW_TIPO_DE_FERRAMENTA = { kit: 'Kit', implemento: 'Ferramenta', instrumento: 'Instrumento', jogo: 'Jogo' };
const opcaoFerramenta = (grupos, soEstas) =>
  Object.values(SW5E.EQUIP.ITENS)
    .filter(item => grupos.includes(item.grupo) && (!soEstas || soEstas.test(item.n)))
    .map(item => [
      'fer:' + item.n,
      item.n,
      1,
      SW_TIPO_DE_FERRAMENTA[item.grupo] + ': você ganha proficiência.',
      { apl: ['ferramenta', item.n], impede: ficha => ((ficha.ferr || {})[item.n] ? 'já é proficiente' : '') },
      item.pk ? pacoteSw(item) : null
    ])
    .sort((a, b) => a[1].localeCompare(b[1], 'pt'));
const SW_FERRAMENTAS = ['kit', 'implemento', 'instrumento', 'jogo'];
const opcaoIdioma = () =>
  [...new Set([...Object.values(SW5E.RACAS).flatMap(e => e.idi || []), ...SW_IDIOMAS.raros])]
    .sort((a, b) => a.localeCompare(b, 'pt'))
    .map(n => ['idi:' + n, n, 1, 'Idioma.', { apl: ['idioma', n], impede: ficha => ((ficha.idiomas || []).includes(n) ? 'já conhece' : '') }]);
const opcaoArma = serve =>
  Object.values(SW5E.EQUIP.ARMAS)
    .filter(serve)
    .map(arma => [
      'arma:' + arma.n,
      arma.n,
      1,
      `${arma.cat[0].toUpperCase() + arma.cat.slice(1)}: você ganha proficiência.`,
      { apl: ['arma', arma.n], impede: ficha => (swProficiente(ficha, arma) ? 'já é proficiente' : '') },
      arma.pk ? pacoteSw(arma) : null
    ])
    .sort((a, b) => a[1].localeCompare(b[1], 'pt'));
const ehVibro = arma => arma.grupo === 'vibro' && arma.cat !== 'exótica';
const ehBlaster = arma => arma.grupo === 'blaster' && arma.cat !== 'exótica';
const ehVibroOuBlaster = arma => ehVibro(arma) || ehBlaster(arma);
const opcaoResistencia = (...tipos) => tipos.map(t => ['res:' + t, t[0].toUpperCase() + t.slice(1), 1, 'Resistência a dano ' + t + '.', { res: t }]);
/* poderes de um tipo ('forca' ou 'tec') entre dois círculos; o 7º campo é o círculo, para os limites que mudam com o nível */
const opcaoPoder = (tipo, deCirculo, ateCirculo, serve) =>
  // da lista registrada, e não do catálogo: ali o poder já tem o nome com que a ficha o acha (o que repete nome ganha um sufixo)
  MAGIAS_DND.lista
    .filter(p => p.swTipo === tipo && p.nv >= deCirculo && p.nv <= ateCirculo && (!serve || serve(p)))
    .map(p => [
      'pod:' + p.n,
      p.n,
      1,
      `${p.nv ? p.nv + 'º círculo' : 'À vontade'} · ${p.esc}. ${p.res}`,
      { apl: ['poder', p.n], impede: ficha => ((ficha.magias || []).some(m => m.nome === p.n) ? 'já está nos seus poderes' : '') },
      p.pk === 'sw5e' ? null : p.pk,
      p.nv
    ])
    .sort((a, b) => a[6] - b[6] || a[1].localeCompare(b[1], 'pt'));
/* opção de texto: [chave, nome, texto] */
const opcaoTexto = (...linhas) => linhas.map(([chave, nome, texto, efeito]) => [chave, nome, 1, texto, efeito || null]);
/* habilidades de um arquétipo que são, na verdade, as alternativas de um "escolhe uma" */
function opcaoHabilidade(classe, arquetipo, ...nomes) {
  const achado = ((SW5E.CLASSES[classe] || {}).sub || {})[arquetipo];
  const habilidades = achado ? achado.f : [];
  return nomes.map(nome => ['hab:' + nome, nome, 1, (habilidades.find(h => h[1] === nome) || [])[2] || '', null]);
}

/* ---- limites que dependem do que já foi escolhido ---- */
/* "uma perícia e uma ferramenta, ou duas ferramentas": no máximo uma perícia por vez que a fonte foi escolhida */
const umaPericiaPorVez = fonte => (ficha, opcao, escolhidas) =>
  opcao[0].startsWith('sk:') && escolhidas.filter(k => k.startsWith('sk:')).length >= fonte(ficha).vezes ? 'o resto tem de ser ferramenta' : '';
const ateOCirculo = circuloPorNivel => (ficha, opcao) => (opcao[6] > circuloPorNivel(ficha) ? opcao[6] + 'º círculo: ainda não' : '');
const soManobraConhecida = (ficha, opcao) =>
  ESC.G.some(g => g.familia === 'manobras' && ((ficha.esc || {})[g.id] || []).includes(opcao[0]) && swGrupoVale(ficha, g.id)) ? '' : 'você ainda não conhece';

/* quantas formas de sabre a ficha tem fora deste grupo (Maestria das Formas e Iniciado nas Formas dão mais a quem já conhece).
   Os dois olham um para o outro só pelo que está escolhido, sem perguntar se o outro vale, para a conta não dar a volta */
function formasDeOutros(ficha, id) {
  return ESC.G.filter(g => g.familia === 'formas' && g.id !== id).reduce((total, g) => total + ((ficha.esc || {})[g.id] || []).length, 0);
}
/* listas: { estilos, maestrias, formas, manobras, conjuracao } já no formato das opções */
function gruposDeDentroSw(listas) {
  const { estilos, maestrias, formas, manobras, conjuracao } = listas;
  const grupos = [];
  /* n: quantidade fixa ou função do nível; mais: { dica, familia, impede, furia } */
  const grupo = (id, nome, fonte, n, opcoes, mais) =>
    grupos.push({
      id: 'sw_d_' + id,
      n: nome,
      quantas: ficha => {
        const { vezes, nivel } = fonte(ficha);
        return vezes ? vezes * (typeof n === 'function' ? n(nivel, ficha) : n) : 0;
      },
      o: opcoes,
      ...mais
    });
  const doEstilo = { familia: 'estilos' };
  const daForma = { familia: 'formas' };
  const daManobra = { familia: 'manobras' };

  /* ---- estilos, maestrias, formas e manobras ---- */
  for (const [opcao, nome] of [
    ['fighter_s_instinct', 'Instinto do Lutador'],
    ['vow_of_the_fighter', 'Voto do Lutador'],
    ['fighter_s_exploit', 'Truque do Lutador'],
    ['fighting_style', 'Tático'],
    ['ideal_of_the_fighter', 'Ideal do Lutador'],
    ['style_strategist', 'Estrategista de Estilos']
  ])
    grupo('est_' + opcao, `Estilo de Luta (${nome})`, daOpcao(opcao), 1, estilos, doEstilo);
  grupo('mae_estrategista', 'Maestria de Combate (Estrategista de Maestria)', daOpcao('mastery_strategist'), 1, maestrias, { familia: 'maestrias' });
  grupo('for_estrategista', 'Forma de Sabre (Estrategista de Armas de Luz)', daOpcao('lightweapon_strategist'), 1, formas, daForma);
  grupo('for_estilo', 'Formas de Sabre (Estilo de Luta com Formas)', daOpcao('formfighting_style'), 3, formas, daForma);
  // três formas, ou sete para quem já conhecia três por outro caminho
  grupo(
    'for_maestria',
    'Formas de Sabre (Maestria das Formas)',
    daOpcao('formfighting_mastery'),
    (_, ficha) => (formasDeOutros(ficha, 'sw_d_for_maestria') >= 3 ? 7 : 3),
    formas,
    daForma
  );
  grupo('for_arqueologo', 'Forma de Sabre (Saber de Combate da Força)', daOpcao('force_combat_knowledge'), 1, formas, daForma);
  grupo('for_ferro', 'Forma de Sabre (Treino em Formas de Combate)', daClasseSw('sw_sentinela', 'path_of_iron', 3), 1, formas, daForma);
  grupo('man_estrategista', 'Manobras (Estrategista de Manobras)', daOpcao('maneuver_strategist'), 2, manobras, daManobra);
  grupo('man_maleaveis', 'Manobras (Manobras Maleáveis)', daOpcao('malleable_maneuvering'), 2, manobras, daManobra);
  grupo('man_estilo', 'Manobra (Estilo de Superioridade)', daOpcao('superiority_style'), 1, manobras, daManobra);
  grupo(
    'man_maestria',
    'Manobras (Maestria de Superioridade)',
    daOpcao('superiority_mastery'),
    (_, ficha) => (swTemSuperioridade(ficha) ? 3 : 1),
    manobras,
    daManobra
  );
  grupo(
    'man_toque',
    'Manobras (Toque de Classe: Guerreiro)',
    doTalentoSw('splashclass_improvement_fighter'),
    porNivel([
      [1, 1],
      [11, 2]
    ]),
    manobras,
    daManobra
  );
  grupo(
    'conj_toque',
    'Conjuração Fortalecida (Toque de Classe: Consular)',
    doTalentoSw('splashclass_improvement_consular'),
    porNivel([
      [1, 1],
      [11, 2]
    ]),
    conjuracao
  );
  grupo(
    'assinatura',
    'Manobra Assinatura',
    daClasseSw('sw_guerreiro', 'tactical_specialist', 3),
    porNivel([
      [3, 1],
      [10, 2]
    ]),
    manobras,
    {
      impede: soManobraConhecida,
      dica: 'Uma vez por rodada, usa a manobra assinatura sem gastar dado de superioridade.'
    }
  );
  for (const [id, nome, fonte] of [
    ['geral_tatico', 'Versatilidade de Manobras', daClasseSw('sw_guerreiro', 'tactical_specialist', 3)],
    ['geral_erudito', 'Manobras Versáteis', daOpcao('versatile_maneuvers')]
  ])
    grupo(
      id,
      nome,
      fonte,
      porNivel([
        [1, 2],
        [5, 3],
        [9, 4],
        [13, 5],
        [17, 6]
      ]),
      manobras,
      { impede: soManobraConhecida, dica: 'Estas manobras contam como gerais: usam qualquer atributo.' }
    );

  /* ---- "escolhe uma" entre alternativas escritas ---- */
  grupo(
    'astuto',
    'Ações bônus do Estrategista Astuto',
    daOpcao('cunning_strategist'),
    2,
    opcaoTexto(
      ['veneno', 'Aplicar veneno', 'Ação bônus.'],
      ['disparada', 'Disparada', 'Ação bônus.'],
      ['desengajar', 'Desengajar', 'Ação bônus.'],
      ['guarda', 'Guarda', 'Ação bônus.'],
      ['ajudar', 'Ajudar', 'Ação bônus.'],
      ['esconder', 'Esconder', 'Ação bônus.'],
      ['procurar', 'Procurar', 'Ação bônus.'],
      ['granadas', 'Granadas e minas', 'Ação bônus: arremessar uma granada ou armar uma mina.'],
      ['montaria', 'Comandar a montaria', 'Ação bônus: a fera que você monta faz um ataque corpo a corpo.'],
      ['veiculo', 'Ação do veículo', 'Ação bônus: uma ação do veículo em que você está, sem repetir a mesma no turno.']
    )
  );
  grupo(
    'interrupcao',
    'Poderes que a Maestria de Interrupção vigia',
    daOpcao('disruption_mastery'),
    1,
    opcaoTexto(
      ['interrompe_forca', 'Poderes da Força', 'Quem conjurar um deles a até 9 m provoca um ataque de oportunidade seu.'],
      ['interrompe_tec', 'Poderes de tecnologia', 'Quem conjurar um deles a até 9 m provoca um ataque de oportunidade seu.']
    )
  );
  grupo(
    'canalizar',
    'Canalizar a Força: primeiro efeito',
    daClasseSw('sw_guardiao', '', 1),
    1,
    opcaoTexto(
      ['hab:Causar Dano', 'Causar Dano', 'Ação: inimigo a até 18 m faz CON; sofre dano necrótico igual ao nível de guardião + CAR, metade se passar.'],
      ['hab:Prestar Auxílio', 'Prestar Auxílio', 'Ação bônus: quem você tocar recupera PV iguais ao nível de guardião + SAB.']
    )
  );
  grupo(
    'afinidade',
    'Afinidade com a Força',
    daClasseSw('sw_consular', '', 3),
    1,
    opcaoTexto(
      ['ashla', 'Ashla', 'Poderes da luz dão PV máximos e atuais iguais ao círculo do poder por 1 minuto.'],
      ['bendu', 'Bendu', 'Soma SAB e CAR aos pontos de Força. Já entra na conta.'],
      ['bogan', 'Bogan', 'O dano dos poderes da sombra tem rolagem mínima.']
    )
  );
  grupo(
    'concentrado',
    'Atributo do Voto do Concentrado',
    daOpcao('vow_of_the_focused'),
    1,
    opcaoTexto(
      ['foco_for', 'Força', 'Substitui SAB ou CAR nos seus recursos de monge.'],
      ['foco_con', 'Constituição', 'Substitui SAB ou CAR nos seus recursos de monge.'],
      ['foco_int', 'Inteligência', 'Substitui SAB ou CAR nos seus recursos de monge.']
    )
  );
  grupo(
    'rancor',
    'Atributo da Disciplina do Rancor',
    daOpcao('rancor_s_discipline'),
    1,
    opcaoTexto(
      ['rancor_sab', 'Sabedoria', 'Substitui INT nos seus recursos de erudito.'],
      ['rancor_car', 'Carisma', 'Substitui INT nos seus recursos de erudito.']
    )
  );
  grupo(
    'conjurador',
    'Especialista em Conjuração',
    doTalentoSw('casting_specialist'),
    1,
    opcaoTexto(
      ['conj_forca', 'Poderes da Força', '+1 na CD e no ataque dos poderes da Força. Já entra na conta.'],
      ['conj_tec', 'Poderes de tecnologia', '+1 na CD e no ataque dos poderes de tecnologia. Já entra na conta.']
    )
  );
  grupo(
    'astuto_forca',
    'Conjurador da Força Astuto: INT no lugar de',
    doTalentoSw('cunning_forcecaster'),
    1,
    opcaoTexto(
      ['int_sab', 'Sabedoria', 'INT vale no lugar de SAB nos poderes e pontos de Força, quando for maior.'],
      ['int_car', 'Carisma', 'INT vale no lugar de CAR nos poderes e pontos de Força, quando for maior.']
    )
  );
  grupo(
    'adepto',
    'Adepto de Poderes',
    doTalentoSw('power_adept'),
    1,
    ['ácido', 'frio', 'fogo', 'força', 'elétrico', 'necrótico'].map(t => [
      'adepto:' + t,
      t[0].toUpperCase() + t.slice(1),
      1,
      'Seus poderes ignoram resistência a este dano, e cada 1 nos dados vira 2.',
      null
    ])
  );
  const daHabilidade = (id, nome, classe, arquetipo, nivel, n, ...nomes) =>
    grupo(id, nome, daClasseSw(classe, arquetipo, nivel), n, opcaoHabilidade(classe, arquetipo, ...nomes));
  daHabilidade('presa', 'Presa do Caçador', 'sw_batedor', 'hunter_technique', 3, 1, 'Matador de Colossos', 'Matador de Gigantes', 'Quebra-Hordas');
  daHabilidade(
    'defensivas',
    'Táticas Defensivas',
    'sw_batedor',
    'hunter_technique',
    7,
    1,
    'Escapar da Horda',
    'Defesa contra Ataques Múltiplos',
    'Vontade de Aço'
  );
  daHabilidade('multiplo', 'Ataque Múltiplo', 'sw_batedor', 'hunter_technique', 11, 1, 'Saraivada', 'Ataque Giratório');
  daHabilidade('superior', 'Defesa Superior do Caçador', 'sw_batedor', 'hunter_technique', 15, 1, 'Evasão', 'Resistir à Maré', 'Esquiva Sobrenatural');
  daHabilidade(
    'personalizada',
    'Armadura Personalizada',
    'sw_berserker',
    'armored_approach',
    10,
    1,
    'Campo Defensivo',
    'Camada Defletora',
    'Cabo de Captura',
    'Sonar Integrado',
    'Interface Neural'
  );
  daHabilidade(
    'adepto_elem',
    'Adepto Elemental',
    'sw_monge',
    'kro_var_order',
    6,
    porNivel([
      [6, 2],
      [11, 3],
      [17, 4]
    ]),
    'Floreio da Brasa Ardente',
    'Cortina de Vento Implacável',
    'Mão Esmagadora da Montanha',
    'Chama do Filhote',
    'Bantha Paciente Escuta',
    'Investida do Shyrack',
    'Moldar a Nuvem de Chuva',
    'Enxame de Coelhos de Gelo'
  );
  daHabilidade(
    'mestre_elem',
    'Mestre Elemental',
    'sw_monge',
    'kro_var_order',
    11,
    porNivel([
      [11, 1],
      [17, 2]
    ]),
    'Terra que Alcança o Céu',
    'Cavalgar o Vento',
    'Rio de Chama Faminta',
    'Moldar o Rio Corrente'
  );
  daHabilidade(
    'paradigma',
    'Paradigma Elemental',
    'sw_monge',
    'kro_var_order',
    17,
    1,
    'Arquétipo do Ar',
    'Figura de Chama',
    'Ícone do Gelo',
    'Encarnação da Terra'
  );

  /* ---- resistência a um tipo de dano ---- */
  grupo(
    'dewback',
    'Resistências em fúria (Instinto do Dewback)',
    daOpcao('dewback_s_instinct'),
    3,
    opcaoResistencia('ácido', 'cinético', 'elétrico', 'energia', 'fogo', 'força', 'frio', 'íon', 'necrótico', 'psíquico', 'sônico', 'veneno'),
    { furia: true }
  );
  grupo('res_armadura', 'Resistência da armadura modificada', daOpcao('resistance'), 1, opcaoResistencia('ácido', 'elétrico', 'fogo', 'frio', 'íon', 'sônico'));
  grupo(
    'res_quimico',
    'Resistência (Contra-agentes Químicos)',
    daOpcao('chemical_counteragents'),
    1,
    opcaoResistencia('ácido', 'elétrico', 'fogo', 'frio', 'veneno')
  );
  grupo(
    'blindagem',
    'Blindagem Ambiental',
    daClasseSw('sw_berserker', 'armored_approach', 6),
    1,
    opcaoResistencia('ácido', 'elétrico', 'fogo', 'frio', 'sônico')
  );

  /* ---- perícias, ferramentas, idiomas e armas ---- */
  for (const [opcao, nome] of [
    ['skilled_strategist', 'Estrategista Habilidoso'],
    ['learner_s_exploit', 'Truque do Aprendiz'],
    ['lifelong_learning', 'Aprendizado Constante']
  ])
    grupo('prof_' + opcao, `Proficiências (${nome})`, daOpcao(opcao), 2, [...opcaoPericia(), ...opcaoFerramenta(SW_FERRAMENTAS)], {
      dica: 'Uma perícia e uma ferramenta, ou duas ferramentas.',
      impede: umaPericiaPorVez(daOpcao(opcao))
    });
  grupo('mente_aberta', 'Perícia (Voto da Mente Aberta)', daOpcao('vow_of_the_open_mind'), 1, opcaoPericia());
  // metade de SAB ou CAR numa perícia em que já é proficiente (periciasNaConta, 10-nucleo/055)
  const periciaTreinada = efeito =>
    opcaoPericia().map(([chave, nome]) => {
      const k = chave.slice(3);
      const impede = ficha => (ficha.skills[k] ? '' : 'precisa ser proficiente');
      return [
        'mais:' + k,
        nome,
        1,
        'Soma metade do modificador de SAB ou CAR (mínimo 1).' + (efeito ? '' : ' Você decide quando usar.'),
        { impede, ...(efeito ? { skMeio: k } : {}) }
      ];
    });
  grupo('artesao_ideal', 'Perícia do Ideal do Artesão', daOpcao('ideal_of_the_artisan'), 1, periciaTreinada(true));
  grupo('orientacao', 'Perícia da Orientação da Força', doTalentoSw('force_guidance'), 1, periciaTreinada(false));
  grupo('embaixador', 'Idiomas (Embaixador)', daOpcao('ambassador'), 3, opcaoIdioma());
  grupo(
    'mestre_armas',
    'Armas (Truque do Mestre de Armas)',
    daOpcao('weaponmaster_s_exploit'),
    3,
    opcaoArma(a => ehVibroOuBlaster(a) && !(a.pp || []).some(p => ['hvy', 'str'].includes(p)))
  );
  grupo('experiente', 'Proficiências (Experiente)', doTalentoSw('practiced'), 2, [...opcaoPericia(), ...opcaoFerramenta(SW_FERRAMENTAS)]);
  grupo('linguista', 'Idiomas (Linguista)', doTalentoSw('linguist'), 3, opcaoIdioma());
  grupo('competidor', 'Jogo (Competidor)', doTalentoSw('competitor'), 1, opcaoFerramenta(['jogo']));
  grupo('artesao', 'Ferramenta (Artesão)', doTalentoSw('crafter'), 1, opcaoFerramenta(['implemento']));
  grupo('artista', 'Instrumento (Artista)', doTalentoSw('entertainer'), 1, opcaoFerramenta(['instrumento']));
  grupo('especialista', 'Kit (Especialista)', doTalentoSw('specialist'), 1, opcaoFerramenta(['kit']));
  grupo(
    'exoticas',
    'Armas exóticas',
    doTalentoSw('exotic_weapon_training'),
    3,
    opcaoArma(a => a.cat === 'exótica')
  );
  const doArquetipo = (id, nome, classe, arquetipo, n, opcoes) => grupo(id, nome, daClasseSw(classe, arquetipo, 3), n, opcoes);
  doArquetipo('precisao', 'Perícia (Passos Cuidadosos)', 'sw_berserker', 'precision_approach', 1, opcaoPericia('acro', 'furt'));
  doArquetipo('diplomata', 'Diplomata Selvagem', 'sw_berserker', 'warchief_approach', 1, [...opcaoPericia('pers', 'inti'), ...opcaoIdioma()]);
  doArquetipo('estudioso', 'Perícia (Atirador Estudioso)', 'sw_guerreiro', 'enhancement_specialist', 1, opcaoPericia('hist', 'arca'));
  doArquetipo('exibicao', 'Perícia (Proficiências Adicionais)', 'sw_guerreiro', 'exhibition_specialist', 1, opcaoPericia(...SW_PERICIAS_POR_ATRIBUTO.car));
  doArquetipo('pretoriano', 'Proficiência Adicional', 'sw_guerreiro', 'praetorian_specialist', 1, [
    ...opcaoPericia('intu', 'hist', 'atua', 'pers'),
    ...opcaoIdioma()
  ]);
  doArquetipo('tatico_fer', 'Ferramenta (Proficiências Adicionais)', 'sw_guerreiro', 'tactical_specialist', 1, opcaoFerramenta(['implemento']));
  doArquetipo('totem_fer', 'Ferramenta (Proficiências Adicionais)', 'sw_guerreiro', 'totem_specialist', 1, opcaoFerramenta(['implemento'], /artista|joalhe/i));
  doArquetipo('instavel', 'Ferramenta (Proficiências Adicionais)', 'sw_engenheiro', 'unstable_engineering', 1, opcaoFerramenta(['implemento']));
  doArquetipo(
    'jal_shey',
    'Perícia (Erudição Mística)',
    'sw_monge',
    'jal_shey_order',
    porNivel([
      [3, 1],
      [11, 2]
    ]),
    opcaoPericia('hist', 'medi', 'natu', 'arca')
  );
  doArquetipo(
    'jal_shey_idi',
    'Idioma (Erudição Mística)',
    'sw_monge',
    'jal_shey_order',
    porNivel([
      [3, 1],
      [11, 2]
    ]),
    opcaoIdioma()
  );
  doArquetipo('echani_vibro', 'Vibroarmas Echani', 'sw_monge', 'echani_order', 1, opcaoArma(ehVibro));
  doArquetipo('echani_blaster', 'Blaster Echani', 'sw_monge', 'echani_order', 1, opcaoArma(ehBlaster));
  grupo(
    'echani_mais',
    'Mais armas Echani',
    daClasseSw('sw_monge', 'echani_order', 6),
    porNivel([
      [6, 1],
      [11, 2],
      [17, 3]
    ]),
    opcaoArma(ehVibroOuBlaster)
  );
  doArquetipo('apostador', 'Perícia (Aptidão de Apostador)', 'sw_erudito', 'gambler_pursuit', 1, opcaoPericia('intu', 'enga', 'pers', 'pres'));
  doArquetipo('apostador_jogo', 'Jogo (Aptidão de Apostador)', 'sw_erudito', 'gambler_pursuit', 1, opcaoFerramenta(['jogo']));
  doArquetipo('politico', 'Perícia (Língua de Prata)', 'sw_erudito', 'politician_pursuit', 1, opcaoPericia(...SW_PERICIAS_POR_ATRIBUTO.car));
  doArquetipo('politico_idi', 'Idiomas (Língua de Prata)', 'sw_erudito', 'politician_pursuit', 2, opcaoIdioma());
  doArquetipo('navegador', 'Perícias (Navegador Focado)', 'sw_erudito', 'explorer_pursuit', 2, opcaoPericia('perc', 'reli', 'sobr', 'acro'));
  doArquetipo('sintese', 'Compreensão Sintética', 'sw_sentinela', 'path_of_synthesis', 1, [...opcaoPericia('arca'), ...opcaoFerramenta(SW_FERRAMENTAS)]);

  const persOuInti = opcaoPericia('pers', 'inti');
  doArquetipo('vicio', 'Kit (Malandragem de Traficante)', 'sw_berserker', 'addicted_approach', 1, opcaoFerramenta(['kit'], /cervejeiro|especiarias/i));
  doArquetipo('tutela', 'Perícia (Caminho da Tutela)', 'sw_consular', 'way_of_tutelage', 1, persOuInti);
  doArquetipo('audio', 'Instrumentos (Engenharia de Áudio)', 'sw_engenheiro', 'audiotech_engineering', 3, opcaoFerramenta(['instrumento']));
  doArquetipo('esquadrao', 'Perícia (Especialista de Esquadrão)', 'sw_guerreiro', 'fireteam_specialist', 1, persOuInti);
  doArquetipo('montado', 'Perícia (Especialista Montado)', 'sw_guerreiro', 'mounted_specialist', 1, opcaoPericia('ades', 'reli'));
  grupo('shien', 'Perícia (Forma Shien/Djem So)', daClasseSw('sw_guardiao', 'shien_djem_so_form', 7), 1, persOuInti);
  doArquetipo('vonil', 'Perícia (Forma Vonil/Ishu)', 'sw_guardiao', 'vonil_ishu_form', 1, persOuInti);
  doArquetipo('musico', 'Instrumento (Dançarino Artístico)', 'sw_operativo', 'performance_practice', 1, opcaoFerramenta(['instrumento']));
  grupo('sucateiro', 'Perícia (Negociações Hostis)', daClasseSw('sw_operativo', 'scrapper_practice', 13), 1, persOuInti);
  doArquetipo(
    'atirador',
    'Blasters (Assumir Posição)',
    'sw_operativo',
    'sharpshooter_practice',
    2,
    opcaoArma(a => ehBlaster(a) && a.cat === 'marcial')
  );
  doArquetipo('medico', 'Perícia (Prática Médica)', 'sw_erudito', 'physician_pursuit', 1, opcaoPericia('medi', 'natu'));
  doArquetipo('chef', 'Perícia (Conhecimento Culinário)', 'sw_erudito', 'chef_pursuit', 1, opcaoPericia('natu', 'sobr'));
  doArquetipo('geneticista', 'Perícia (Métodos de Manipulação Genética)', 'sw_erudito', 'geneticist_pursuit', 1, opcaoPericia('medi', 'sobr'));
  doArquetipo('corsario', 'Blasters (Armas do Corsário)', 'sw_sentinela', 'path_of_the_corsair', 3, opcaoArma(ehBlaster));

  /* ---- poderes que vêm de fora da lista da classe (não contam nos conhecidos) ---- */
  // paga: 'uso' = uma vez por descanso longo, sem pontos; 'forca'/'tec' = com os pontos do outro tipo; 'foco' = pontos de foco do monge
  const poder = (id, nome, fonte, n, opcoes, { circulo, paga } = {}) =>
    grupo('pod_' + id, nome, fonte, n, opcoes, { ...(circulo ? { impede: ateOCirculo(circulo) } : {}), ...(paga ? { paga } : {}) });
  const doisPorPatamar = porNivel([
    [3, 2],
    [7, 4],
    [13, 6],
    [17, 8]
  ]);
  const circuloPorPatamar = (classe, tabela) => ficha => porNivel(tabela)(+((ficha.classes || []).find(c => c.c === classe) || {}).n || 0);
  const QUATRO_PATAMARES = [
    [1, 1],
    [7, 2],
    [13, 3],
    [17, 4]
  ];
  poder('tecnologo', 'Poder (Truque do Tecnólogo)', daOpcao('technologist_s_exploit'), 1, opcaoPoder('tec', 1, 1), { paga: 'uso' });
  poder('amador', 'Poder (Amador em Tecnologia)', daOpcao('tech_amateur'), 1, opcaoPoder('tec', 1, 1), { paga: 'uso' });
  poder('arquivos', 'Poderes (Pesquisa em Arquivos)', daOpcao('archive_research'), 3, opcaoPoder('forca', 0, 0));
  poder(
    'devoto',
    'Poderes (Voto do Devoto)',
    daOpcao('vow_of_the_devoted'),
    porNivel([
      [1, 2],
      [3, 3],
      [5, 4],
      [7, 5],
      [9, 6],
      [11, 7],
      [13, 8],
      [15, 9],
      [17, 10]
    ]),
    opcaoPoder('forca', 0, 4, p => p.esc === 'Universal'),
    { circulo: circuloPorPatamar('sw_monge', QUATRO_PATAMARES), paga: 'foco' }
  );
  poder('mechu', 'Segredos da Conjuração Tecnológica', daClasseSw('sw_consular', 'way_of_technology', 6), doisPorPatamar, opcaoPoder('tec', 1, 4), {
    circulo: circuloPorPatamar('sw_consular', QUATRO_PATAMARES),
    paga: 'forca'
  });
  poder('mechu5', 'Poder da Maestria do Mechu-deru', daClasseSw('sw_consular', 'way_of_technology', 18), 1, opcaoPoder('tec', 5, 5), { paga: 'uso' });
  poder('artifice', 'Segredos da Força', daClasseSw('sw_engenheiro', 'artificer_engineering', 6), doisPorPatamar, opcaoPoder('forca', 1, 4), {
    circulo: circuloPorPatamar('sw_engenheiro', QUATRO_PATAMARES),
    paga: 'tec'
  });
  poder('sintese', 'Segredos da Conjuração Tecnológica', daClasseSw('sw_sentinela', 'path_of_synthesis', 3), doisPorPatamar, opcaoPoder('tec', 0, 4), {
    circulo: circuloPorPatamar('sw_sentinela', QUATRO_PATAMARES),
    paga: 'forca'
  });
  const circuloDaMetade = classe => ficha => SW_PODER.circuloMaximo.half[Math.min(20, +((ficha.classes || []).find(c => c.c === classe) || {}).n || 0)];
  const doisACadaQuatro = porNivel([
    [3, 2],
    [5, 4],
    [9, 6],
    [13, 8],
    [17, 10]
  ]);
  poder('inquisidor', 'Segredos da Força', daClasseSw('sw_batedor', 'inquisitor_technique', 3), doisACadaQuatro, opcaoPoder('forca', 0, 5), {
    circulo: circuloDaMetade('sw_batedor'),
    paga: 'tec'
  });
  poder('aqinos', 'Segredos da Conjuração Tecnológica', daClasseSw('sw_guardiao', 'aqinos_form', 3), doisACadaQuatro, opcaoPoder('tec', 0, 5), {
    circulo: circuloDaMetade('sw_guardiao'),
    paga: 'forca'
  });
  poder('rakatan', 'Domínio Tecnológico', daClasseSw('sw_monge', 'rakatan_order', 17), 1, opcaoPoder('tec', 5, 5), { paga: 'uso' });
  poder(
    'estudioso',
    'Poder (Atirador Estudioso)',
    daClasseSw('sw_guerreiro', 'enhancement_specialist', 3),
    1,
    opcaoPoder('tec', 0, 1, p => /^(Mensagem Criptografada|Holograma Menor)$/i.test(p.n))
  );
  for (const [tipo, basico, sufixo, nome] of [
    ['forca', 'force_sensitive', 'force_sensitive', 'Sensível à Força'],
    ['tec', 'tech_dabbler', 'tech_dabbler', 'Curioso em Tecnologia']
  ]) {
    poder(tipo + '_0', `Poderes à vontade (${nome})`, doTalentoSw(basico), 2, opcaoPoder(tipo, 0, 0));
    poder(tipo + '_1', `Poder de 1º círculo (${nome})`, doTalentoSw(basico), porNivel([[3, 1]]), opcaoPoder(tipo, 1, 1), { paga: 'uso' });
    poder(tipo + '_2', `Poder de 2º círculo (${nome})`, doTalentoSw(basico), porNivel([[5, 1]]), opcaoPoder(tipo, 2, 2), { paga: 'uso' });
    [
      ['improved_', 'Aprimorado', 3],
      ['greater_', 'Maior', 4],
      ['master_', 'Supremo', 5]
    ].forEach(([prefixo, grau, circulo]) => {
      poder(prefixo + tipo + '_0', `Poder à vontade (${nome} ${grau})`, doTalentoSw(prefixo + sufixo), 1, opcaoPoder(tipo, 0, 0));
      poder(prefixo + tipo, `Poder de ${circulo}º círculo (${nome} ${grau})`, doTalentoSw(prefixo + sufixo), 1, opcaoPoder(tipo, circulo, circulo), {
        paga: 'uso'
      });
    });
  }
  const aVontade = serve => [...opcaoPoder('forca', 0, 0, serve), ...opcaoPoder('tec', 0, 0, serve)];
  const pedeAtaque = p => p.kind === 'ATQ';
  const comSalvaguarda = p => ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'].includes(p.kind);
  poder('curta', 'Poder (Conjurador de Curta Distância)', doTalentoSw('close_quarters_caster'), 1, aVontade(pedeAtaque));
  poder('precisao', 'Poder (Conjurador de Precisão)', doTalentoSw('sniping_caster'), 1, aVontade(pedeAtaque));
  poder('combate', 'Poder (Conjurador de Combate)', doTalentoSw('combat_caster'), 1, aVontade(comSalvaguarda));

  /* ---- espécies: [espécie, traço, quantas, opções] ---- */
  const artesao = () => opcaoFerramenta(['implemento']);
  const ferramenta = () => opcaoFerramenta(SW_FERRAMENTAS);
  const instrumento = () => opcaoFerramenta(['instrumento']);
  const kit = () => opcaoFerramenta(['kit']);
  const porEspecie = [
    ['bith', 'Músico', 1, instrumento()],
    ['cerean', 'Instinto Natural', 1, opcaoPericia('natu', 'perc')],
    ['devaronian', 'Curiosidade', 1, opcaoPericia('sobr', 'inve')],
    ['devaronian', 'Língua de Prata', 1, opcaoPericia('enga', 'pers')],
    ['droid_class_i', 'Protocolo de Conhecimento', 2, opcaoPericia(...SW_PERICIAS_MENTAIS)],
    ['droid_class_ii', 'Engenharia Integrada', 1, kit()],
    ['droid_class_ii', 'Protocolo de Perícias', 2, opcaoPericia()],
    ['droid_class_iv', 'Protocolo Marcial', 2, opcaoArma(ehVibroOuBlaster)],
    ['droid_class_v', 'Trabalhador Braçal', 1, artesao()],
    ['ewok', 'Cultura Musical', 1, instrumento()],
    ['human', 'Versatilidade Humana: perícia', 1, opcaoPericia()],
    ['human', 'Versatilidade Humana: ferramenta', 1, ferramenta()],
    ['human', 'Versatilidade Humana: arma', 1, opcaoArma(a => a.cat !== 'exótica')],
    ['mon_calamari', 'Musical', 1, instrumento()],
    ['twi_lek', 'Carismático', 1, opcaoPericia('enga', 'pers')],
    ['weequay', 'Treino com Armas', 2, opcaoArma(ehVibroOuBlaster)],
    ['zabrak', 'Coercivo', 1, opcaoPericia('pers', 'inti')],
    ['zabrak', 'Artesãos', 1, artesao()],
    ['anzellan', 'Artesãos', 1, ferramenta()],
    ['arcona', 'Esperto', 1, opcaoPericia(...SW_PERICIAS_POR_ATRIBUTO.int)],
    ['arkanian', 'Artesãos', 1, ferramenta()],
    ['clawdite', 'Instinto de Mutante', 2, opcaoPericia('enga', 'inti', 'intu', 'pers')],
    ['echani', 'Criação Marcial', 2, opcaoArma(a => ehVibro(a) && a.cat === 'marcial')],
    ['esh_kha', 'Versatilidade', 1, opcaoPericia()],
    ['esh_kha', 'Treino com Armas', 2, opcaoArma(ehVibroOuBlaster)],
    ['gank', 'Treino Gank', 2, opcaoArma(ehVibroOuBlaster)],
    ['gank', 'Especialização Mercenária', 1, opcaoPericia('inti', 'pers', 'furt', 'perc')],
    ['geonosian', 'Artesão', 1, artesao()],
    ['gormak', 'Afinidade Tecnológica: vibroarma', 1, opcaoArma(ehVibro)],
    ['gormak', 'Afinidade Tecnológica: blaster', 1, opcaoArma(ehBlaster)],
    ['ho_din', 'Especialista em Biologia', 1, opcaoPericia('medi', 'sobr')],
    ['ho_din', 'Artesãos', 1, artesao()],
    ['hutt_adolescent', 'Jeito Astuto', 2, opcaoPericia(...SW_PERICIAS_MENTAIS)],
    ['kiffar', 'Guerreiro Tribal', 2, opcaoArma(ehVibro)],
    ['klatooinian', 'Treino com Armas', 2, opcaoArma(a => ehVibro(a) && a.cat === 'marcial')],
    ['kubaz', 'Mão Leve', 1, opcaoPericia('enga', 'pres', 'furt')],
    ['mikkian', 'Burocrata', 1, opcaoPericia('pers', 'inti')],
    ['ortolan', 'Musical', 1, instrumento()],
    ['pantoran', 'Astúcia Política', 1, opcaoPericia('pers', 'enga')],
    ['patrolian', 'Ardiloso', 1, opcaoPericia('enga', 'furt')],
    ['patrolian', 'Especialista', 1, kit()],
    ['pau_an', 'Autoritário', 1, opcaoPericia('pers', 'inti')],
    ['pyke', 'Mercantil', 1, opcaoPericia('enga', 'pers', 'inti')],
    ['quermian', 'Diplomático', 1, opcaoPericia('intu', 'pers')],
    ['ryn', 'Trapaceiro', 1, opcaoFerramenta(['jogo'])],
    ['ryn', 'Nômade Eterno', 1, opcaoPericia('hist', 'sobr')],
    ['ryn', 'Musical', 1, instrumento()],
    ['taung', 'Armas Taung: vibroarma', 1, opcaoArma(ehVibro)],
    ['taung', 'Armas Taung: blaster', 1, opcaoArma(ehBlaster)],
    ['theelin', 'Expressivo', 1, [...opcaoFerramenta(['kit', 'implemento'], /disfarce|artista|costura/i), ...instrumento()]],
    ['theelin', 'Versatilidade', 1, opcaoPericia()],
    ['tiss_shar', 'Talento Predatório', 1, opcaoPericia('acro', 'pres', 'furt', 'arca')],
    ['tognath', 'Artesãos', 1, artesao()],
    ['toydarian', 'Jeito Astuto', 2, opcaoPericia(...SW_PERICIAS_MENTAIS)],
    ['ugnaught', 'Artesãos', 1, ferramenta()],
    ['ugor', 'Catador Galáctico', 1, opcaoFerramenta(['kit'], /mecânico|sucateiro/i)],
    ['umbaran', 'Especialização Umbarana', 1, opcaoPericia('intu', 'arca', 'enga', 'perc')],
    ['verpine', 'Artesãos', 1, ferramenta()],
    ['xexto', 'Destro', 1, opcaoPericia('acro', 'reli', 'pres')],
    ['zeltron', 'Carismático', 1, opcaoPericia('enga', 'pers')]
  ];
  // "mais um idioma à escolha" no traço Idiomas
  for (const [especie, { tr }] of Object.entries(SW5E.RACAS))
    if (tr.some(([nome, texto]) => nome === 'Idiomas' && /um idioma à escolha/.test(texto))) porEspecie.push([especie, 'Idioma', 1, opcaoIdioma()]);
  porEspecie.forEach(([especie, traco, n, opcoes], i) => {
    const daMesma = porEspecie.slice(0, i).filter(linha => linha[0] === especie).length;
    if (SW5E.RACAS[especie]) grupo('esp_' + especie + '_' + daMesma, traco + ' (' + SW5E.RACAS[especie].n + ')', daEspecieSw(especie), n, opcoes);
  });
  return grupos;
}
/* a ficha já tem dados de superioridade por uma classe? */
const swTemSuperioridade = ficha => (ficha.classes || []).some(c => swProgressaoDeSuperioridade(c) > 0);
/* resistências que o jogador escolheu (entram em defesasDaFicha, 20-mesa/120); em fúria, só com ela ligada */
function defesasDasEscolhas(ficha) {
  if (!ehSw(ficha)) return [];
  const emFuria = !!(ficha.dmgX || {}).furia;
  const daClasse = nivelNaClasse(ficha, 'sw_berserker') ? [{ k: 'sw.furia', n: 'Fúria', tp: 'res', t: ['cinético', 'energia'], fur: emFuria }] : [];
  const escolhidas = escOpcoes(ficha)
    .filter(([opcao]) => opcao[4] && opcao[4].res)
    .map(([opcao, grupo]) => ({ k: 'esc.' + grupo.id + opcao[0], n: grupo.n, tp: 'res', t: [opcao[4].res], ...(grupo.furia ? { fur: emFuria } : {}) }));
  return [...daClasse, ...escolhidas];
}
