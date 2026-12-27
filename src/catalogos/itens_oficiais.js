/* itens_oficiais.js */
/* Itens mágicos oficiais que faltavam (levantamento em docs/frentes/itens-faltando.md), entrando bloco a bloco. Mesmo formato do ITM de livros.js e
   itens_srd.js: rar, sint, arma (bônus; escolhe a arma base), fixa (arma sempre igual), escudo (escudo mágico: bônus além do escudo), fx (efeito
   vestido), pw (o que o item faz: 'magia', 'invoca', 'sv', 'mesa', 'cura', 'temp', 'rola'), cargas, kg, pk. Resumos próprios em português;
   nomes em inglês em ferramentas/equipamento/en_magicos.json (chave m_ + a daqui). Imunidade/resistência escritas como "Imunidade a X"
   valem sozinhas (defesasNoTexto). Bloco 1: Guia do Mestre (2024 e 2014); bloco 2: Tasha e Xanathar; bloco 3: Fizban e Book of Many Things. */
Object.assign(window.LIVROS.ITM, {
  // ---------- Guia do Mestre: armas e armaduras ----------
  dm_faixas3:{n:'Faixas do Golpe Desarmado +3',rar:'muito raro',r:'+3 no ataque e no dano dos golpes desarmados, que podem causar energia em vez do tipo normal.'},
  dm_arma_adamante:{n:'Arma de Adamante',rar:'incomum',arma:0,r:'Arma ou munição de adamante: todo acerto contra um objeto é crítico.'},
  dm_arma_prata:{n:'Arma Prateada',rar:'comum',arma:0,r:'Prata ligada à arma por alquimia: no crítico contra uma criatura que mudou de forma, causa um dado de dano a mais.'},
  dm_arco_energia:{n:'Arco de Energia',rar:'muito raro',sint:1,arma:1,fixa:{base:'Arco longo',tipo:'energia'},r:'+1 no ataque e no dano. Não tem corda: a flecha surge de energia dourada, causa energia em vez de perfurante e ilumina 6 m. Pode prender o alvo em vez de causar dano, ou disparar uma flecha que vira escada ou ponte.'},
  dm_bordao_acrobata:{n:'Bordão do Acrobata',rar:'muito raro',sint:1,arma:2,fixa:{base:'Bordão'},r:'+2 no ataque e no dano. Ação bônus: emite luz verde fraca, vira bastão de 15 cm ou vara de 3 m. Pode servir para saltar até 6 m, e como reação dá +5 na CA contra um ataque à distância.'},
  dm_alaude_trovao:{n:'Alaúde do Trovão Retumbante',rar:'muito raro',arma:0,fixa:{base:'Clava'},r:'Serve de clava mágica que causa +2d8 trovejante a cada acerto. Um bardo pode atacar com Carisma enquanto canta. Ao tocar, emite uma onda de trovão.'},
  dm_clava_trovao:{n:'Clava Grande Trovejante',rar:'muito raro',sint:1,arma:0,fixa:{base:'Clava grande'},fx:{set:{for:20}},r:'Força 20 enquanto sintonizado. +1d8 trovejante a cada acerto (+3d8 em objetos soltos). Pode bater no chão para um trovão que ensurdece e derruba (CON CD 15).'},
  dm_machado_lenhador:{n:'Machado do Lenhador',rar:'raro',arma:1,fixa:{base:'Machado de batalha'},r:'+1 no ataque e no dano, +2d6 contra plantas e objetos de madeira. Corta árvores com facilidade.'},
  dm_espada_resposta:{n:'Espada da Resposta',rar:'lendário',sint:1,arma:3,fixa:{base:'Espada longa'},r:'+3 no ataque e no dano. Reação: ataca com vantagem quem causar dano a você ao alcance; esse dano ignora resistência e imunidade. Existem nove, cada uma com um nome e uma vontade.'},
  dm_espada_vinganca:{n:'Espada da Vingança',rar:'incomum',sint:1,arma:1,r:'+1 no ataque e no dano. Amaldiçoada: um espírito vingativo não larga você, dá desvantagem com outras armas e, ao sofrer dano em combate, pede SAB CD 15 ou você ataca quem o feriu até um dos dois cair.'},
  dm_garra_silvestre:{n:'Garra Silvestre',rar:'comum',sint:1,arma:0,pw:[{id:'dmgarra',n:'Mensagem',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:0}}],r:'Você entende a comunicação sem palavras das fadas e elas a sua. Uma vez por dia, conjura Mensagem.'},
  dm_bengala:{n:'Bengala do Veterano',rar:'comum',arma:0,fixa:{base:'Espada longa'},r:'Ação bônus: a bengala vira uma espada longa comum, ou volta a ser bengala.'},
  dm_municao_derruba:{n:'Munição Derrubadora',rar:'comum',r:'Quem é acertado por ela faz FOR CD 10 ou cai.'},
  dm_flecha_inquebravel:{n:'Flecha Inquebrável',rar:'comum',r:'Não quebra, a não ser no Plano Distante.'},
  dm_arma_encantada1:{n:'Arma Encantada (1º círculo)',rar:'incomum',sint:1,arma:0,cargas:6,pw:[{id:'dmenc1',n:'Conjurar a magia guardada',ac:'ac',ef:'',cg:1}],r:'Guarda uma magia de 1º círculo (conjuração, adivinhação, evocação, necromancia ou transmutação). 6 cargas, volta 1d6 por dia; cada uma conjura a magia com CD 13 e +5 no ataque. Existem versões de 2º a 8º círculo, mais raras.'},
  dm_armadura_encantada:{n:'Armadura Encantada',rar:'raro',sint:1,cargas:6,pw:[{id:'dmenca',n:'Conjurar a magia guardada',ac:'ac',ef:'',cg:1}],r:'Guarda uma magia de abjuração ou ilusão (2º círculo nesta; existem de 1º a 6º). 6 cargas, volta 1d6 por dia; cada uma conjura a magia (CD 13, +5).'},
  dm_cajado_encantado:{n:'Cajado Encantado',rar:'lendário',sint:1,arma:0,fixa:{base:'Bordão'},cargas:6,pw:[{id:'dmencc',n:'Conjurar a magia guardada',ac:'ac',ef:'',cg:1}],r:'Guarda uma magia de qualquer escola (7º círculo nesta; existem de truque a 8º). 6 cargas, volta 1d6 por dia; cada uma conjura a magia (CD 18, +10). Gastou a última: 1 no d20 e vira um bordão comum.'},
  dm_armadura_descartavel:{n:'Armadura Descartável',rar:'comum',r:'Dá para tirar a armadura com uma ação de magia.'},
  dm_armadura_fumegante:{n:'Armadura Fumegante',rar:'comum',r:'Solta fumaça inofensiva e sem cheiro enquanto vestida.'},
  dm_couro_glamour:{n:'Couro Batido Encantado',rar:'raro',fx:{ca:1},r:'+1 na CA. Ação bônus: muda a aparência para roupa comum ou outra roupa, sem mudar peso nem proteção.'},
  dm_armadura_marinheiro:{n:'Armadura do Marinheiro',rar:'incomum',r:'Nadar não custa deslocamento extra. Se começar o turno debaixo d\'água com 0 PV, sobe 18 m para a superfície.'},
  dm_cota_efreeti:{n:'Cota do Efreeti',rar:'lendário',sint:1,fx:{ca:3},r:'+3 na CA. Imunidade a fogo. Você entende primordial e anda sobre rocha derretida como se fosse chão.'},
  dm_escudo_expressao:{n:'Escudo da Expressão',rar:'comum',escudo:0,r:'A frente do escudo tem um rosto; com ação bônus, você muda a expressão dele.'},
  dm_escudo_cavaleiro:{n:'Escudo do Cavaleiro',rar:'muito raro',sint:1,escudo:2,pw:[{id:'dmesccav',n:'Muralha de energia',ac:'re',ef:'mesa',m:{ca:5,n:1},txt:'+5 na CA contra um ataque (reação)'}],r:'+2 na CA além do escudo. Num ataque da ação Atacar, pode bater com o escudo (FOR, 2d6 + 2 de energia e empurra 3 m). Reação: o escudo vira uma muralha de energia que protege você.'},
  dm_cajado_serpente:{n:'Cajado da Víbora',rar:'incomum',sint:1,arma:0,fixa:{base:'Bordão'},r:'Ação bônus: a ponta vira uma cabeça de cobra por 1 minuto. Num ataque da ação Atacar, ataca com ela (SAB, alcance 1,5 m): 1d6 perfurante e 3d6 veneno.'},
  // ---------- artefatos ----------
  dm_machado_senhores:{n:'Machado dos Senhores Anões',rar:'artefato',sint:1,arma:3,fixa:{base:'Machado de batalha'},r:'+3 no ataque e no dano. Um anão sintonizado ganha CON +2 (até 22), visão no escuro, vantagem com ferreiro e pode invocar um elemental da terra. Corta como a Espada Afiada. Amaldiçoado para quem não é anão.'},
  dm_espada_negra:{n:'Lâmina Negra (Blackrazor)',rar:'artefato',sint:1,arma:3,fixa:{base:'Espada grande'},r:'+3 no ataque e no dano. Imunidade a enfeitiçado e amedrontado, e percepção às cegas de 9 m. Ao zerar os PV de uma criatura, devora a alma dela e dá PV temporários. Contra mortos-vivos, você sofre 1d10 necrótico e o alvo se cura.'},
  dm_onda:{n:'Onda (Wave)',rar:'artefato',sint:1,arma:3,fixa:{base:'Tridente'},fx:{iniVant:1},r:'+3 no ataque e no dano; no 20 do ataque, +21 necrótico. Vantagem na iniciativa, respira e nada debaixo d\'água, e entende os seres do mar. Pode virar um cubo de força de água.'},
  dm_esmagadora:{n:'Esmagadora (Whelm)',rar:'artefato',sint:1,arma:3,fixa:{base:'Martelo de guerra',props:['arremesso']},r:'+3 no ataque e no dano. Arremessável (18/54 m) e volta para a mão; no arremesso causa +1d8 de energia (+4d8 em constructos, elementais e gigantes). Uma vez por dia, uma onda de choque atordoa (CON CD 15).'},
  dm_espada_kas:{n:'Espada de Kas',rar:'artefato',sint:1,arma:3,fixa:{base:'Espada longa'},r:'+3 no ataque e no dano; crítico com 19 ou 20, e +2d10 cortante contra mortos-vivos. +1d10 na iniciativa. Precisa provar sangue a cada minuto desembainhada. Odeia Vecna e o Olho e a Mão dele.'},
  dm_lamina_lua:{n:'Lâmina da Lua',rar:'lendário',sint:1,arma:1,r:'Arma élfica que escolhe o portador. +1 no ataque e no dano e um poder por geração da família (até +3, vantagem na iniciativa, luz, resistência a um dano, voo, e mais). Um elfo ou meio-elfo de má índole não consegue usá-la.'},
  dm_olho_vecna:{n:'Olho de Vecna',rar:'artefato',sint:1,r:'Arrancar o próprio olho e pôr este no lugar. Visão verdadeira, e magias por cargas: Clarividência, Coroa da Loucura, Desintegrar, Dominar Monstro e Mau-Olhado. Poderes aleatórios, bons e ruins, e vontade própria.'},
  dm_mao_vecna:{n:'Mão de Vecna',rar:'artefato',sint:1,fx:{set:{for:20}},r:'Cortar a própria mão e pôr esta no lugar. Força 20, toque que causa 2d8 de frio, e magias por cargas: Dedo da Morte, Sono, Lentidão e Teletransporte. Poderes aleatórios e vontade própria.'},
  dm_livro_feitos:{n:'Livro dos Feitos Exaltados',rar:'artefato',sint:1,r:'Só uma criatura boa se sintoniza. Lido por 80 horas: SAB +2 (até 24) e uma auréola de luz. Magias divinas com a CD +2. Mortos-vivos e corruptores sofrem dano ao tocar.'},
  dm_livro_trevas:{n:'Livro das Trevas Vis',rar:'artefato',sint:1,r:'Conhecimento maligno criado por Vecna. Ler muda a tendência para má e dá um aumento de atributo e um poder sombrio. Quem não é mau sofre dano ao ler.'},
  dm_demonomicon:{n:'Demonomicon de Iggwilv',rar:'artefato',sint:1,r:'Tratado de demonologia. Vantagem em testes sobre o Abismo e demônios, magias de prender e banir demônios, e um pedaço do Abismo preso nas páginas que tenta fugir.'},
  dm_tomo_lingua:{n:'Tomo da Língua Calada',rar:'lendário',sint:1,r:'Um mago sintonizado pode conjurar uma magia de cada vez sem falar, e uma vez por dia guarda uma magia nele. Vecna procura os cinco tomos.'},
  dm_varinha_orcus:{n:'Varinha de Orcus',rar:'artefato',sint:1,arma:3,fixa:{base:'Maça'},r:'+3 no ataque e no dano; +2d12 necrótico. Destrói água benta perto dela. Magias por cargas: Animar Mortos, Praga, Círculo da Morte, Dedo da Morte, Falar com os Mortos. Invoca mortos-vivos uma vez por dia. Sintonizar sem ser Orcus pede CON CD 17 ou morte.'},
  // ---------- itens maravilhosos ----------
  dm_jarra_alquimia:{n:'Jarra da Alquimia',rar:'incomum',kg:6,r:'Ação de magia: escolha um líquido da lista (ácido, cerveja, óleo, vinho, água doce ou salgada, mel, maionese, veneno de criatura...) e a jarra produz até o limite de cada um por dia.'},
  dm_aparato_kwalish:{n:'Aparato de Kwalish',rar:'lendário',kg:250,r:'Barril de ferro que vira uma lagosta mecânica (CA 20, 200 PV, anda e nada 9 m) para dois tripulantes, com pinças que atacam e prendem.'},
  dm_vassoura_dancante:{n:'Vassoura Dançante de Baba Yaga',rar:'incomum',sint:1,r:'Ação de magia: vira uma vassoura animada sob seu controle, que age logo depois de você.'},
  dm_conta_nutricao:{n:'Conta da Nutrição',rar:'comum',r:'Dissolve na língua e alimenta por um dia.'},
  dm_conta_refresco:{n:'Conta do Refresco',rar:'comum',r:'Dissolvida num líquido, transforma até meio litro em água fresca.'},
  dm_gorro_agua:{n:'Gorro de Respirar na Água',rar:'incomum',r:'Debaixo d\'água, cria uma bolha de ar em volta da cabeça: você respira normalmente.'},
  dm_caldeirao_renascer:{n:'Caldeirão do Renascimento',rar:'muito raro',sint:1,r:'Foco de druida ou bruxo e componente de Vidência. Depois de um descanso longo, cria uma Poção de Cura Maior que dura 24 horas. Cresce para caber alguém dentro e, com sal e ervas, pode trazer de volta um humanoide morto (Reviver os Mortos).'},
  dm_dado_charlatao:{n:'Dado do Charlatão',rar:'comum',sint:1,r:'Quando você rola este d6, escolhe o número que sai.'},
  dm_capa_ondulante:{n:'Capa Ondulante',rar:'comum',r:'Ação bônus: a capa ondula de forma dramática por 1 minuto.'},
  dm_capa_invisibilidade:{n:'Capa da Invisibilidade',rar:'lendário',sint:1,cargas:3,pw:[{id:'dmcapainv',n:'Ficar invisível (1 hora)',ac:'ac',ef:'mesa',cg:1,cond:['invisivel'],m:{n:600},txt:'invisível por 1 hora (acaba ao tirar o capuz)'}],r:'3 cargas, volta 1d3 por dia. Ação de magia: puxa o capuz e fica invisível por 1 hora.'},
  dm_roupa_remendo:{n:'Roupa que se Remenda',rar:'comum',r:'Conserta sozinha o desgaste do dia a dia.'},
  dm_cubo_invocacao:{n:'Cubo da Invocação',rar:'raro',pw:[{id:'dmcubo',n:'Girar a manivela',ac:'ac',ef:'rola',v:'1d4',max:1,rest:'longo'}],r:'Uma vez por dia, uma criatura salta da caixinha: role na tabela para a magia (invocações de 5º círculo, CD 17, +9), sem concentração.'},
  dm_amuleto_fragmento:{n:'Amuleto do Fragmento Sombrio',rar:'comum',sint:1,r:'Foco para magias de bruxo. Uma vez por descanso longo, tenta conjurar um truque de bruxo que não conhece (Arcanismo CD 10).'},
  dm_elmo_terror:{n:'Elmo do Pavor',rar:'comum',r:'Os seus olhos brilham vermelhos e o resto do rosto fica na sombra.'},
  dm_globo_flutuante:{n:'Globo Flutuante',rar:'incomum',pw:[{id:'dmglobo',n:'Luz do Dia',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}],r:'Brilha como Luz (à vontade) ou Luz do Dia (uma vez por dia) e flutua seguindo você a até 18 m.'},
  dm_corneta_ouvir:{n:'Corneta de Ouvir',rar:'comum',r:'Junto do ouvido, anula a condição surdo.'},
  dm_elixir_saude:{n:'Elixir da Saúde',rar:'raro',kg:0.25,r:'Cura doenças mágicas e encerra cego, surdo, paralisado e envenenado.'},
  dm_olho_falso:{n:'Olho Postiço',rar:'comum',r:'Substitui um olho perdido e enxerga como um olho de verdade.'},
  dm_olho_bruxa:{n:'Olho de Bruxa',rar:'incomum',cargas:3,pw:[{id:'dmolho0',n:'Visão no Escuro',ac:'ac',ef:'magia',cg:1,mg:{nv:2}},{id:'dmolho1',n:'Ver o Invisível',ac:'ac',ef:'magia',cg:1,mg:{nv:2}}],r:'3 cargas, voltam por dia: Visão no Escuro (só em você) ou Ver o Invisível. O círculo de bruxas que o fez enxerga através dele.'},
  dm_chapeu_magias:{n:'Chapéu de Muitas Magias',rar:'muito raro',sint:1,r:'Foco de mago. Tenta conjurar uma magia de mago que não conhece (Arcanismo CD 10 + círculo); falhou, sai outra magia aleatória do chapéu.'},
  dm_chapeu_bichos:{n:'Chapéu dos Bichos',rar:'comum',cargas:3,r:'3 cargas por dia: tira do chapéu um morcego, um sapo ou um rato, que foge de você.'},
  dm_bolsa_temperos:{n:'Bolsinha de Temperos de Heward',rar:'comum',cargas:10,r:'10 cargas: tira uma pitada de qualquer tempero comum. Volta 1d6 + 4 por dia.'},
  dm_trompa_alarme:{n:'Trompa do Alarme Silencioso',rar:'comum',cargas:4,r:'4 cargas: só a criatura que você escolher, a até 180 m, ouve o toque.'},
  dm_instr_ilusoes:{n:'Instrumento das Ilusões',rar:'comum',r:'Tocando, cria efeitos visuais ilusórios inofensivos a 1,5 m (4,5 m se for bardo).'},
  dm_instr_escrita:{n:'Instrumento da Escrita',rar:'comum',cargas:3,r:'3 cargas por dia: escreve uma mensagem mágica de seis palavras numa superfície a até 9 m.'},
  dm_instr_bardos:{n:'Instrumento dos Bardos',rar:'raro',sint:1,r:'Sete tipos (Fochlucan, Mac-Fuirmidh, Doss, Canaith, Cli, Anstruth e Ollamh), do incomum ao lendário. Cada um conjura uma lista de magias uma vez por dia cada, com a sua CD. Quem toca sem sintonia faz SAB CD 15 ou sofre 2d4 psíquico.'},
  dm_faixas_bilarro:{n:'Faixas de Ferro de Bilarro',rar:'raro',kg:0.5,pw:[{id:'dmbilarro',n:'Arremessar a esfera',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'for',cd:20,cond:['contido']}}],r:'Esfera arremessada (DES + proficiência no ataque, 18 m): vira faixas de metal que deixam o alvo contido. Escapar pede FOR CD 20. Uma vez por dia.'},
  dm_unguento_keoghtom:{n:'Unguento de Keoghtom',rar:'incomum',kg:0.25,cargas:5,pw:[{id:'dmunguento',n:'Uma dose',ac:'',ef:'cura',v:'2d8+2',cg:1}],r:'1d4 + 1 doses. Cada uma cura 2d8 + 2 PV e acaba com envenenado.'},
  dm_cadeado_truques:{n:'Cadeado das Artimanhas',rar:'comum',r:'Quem tenta abrir este cadeado sem a chave tem desvantagem.'},
  dm_manual_barro:{n:'Manual dos Golens de Barro',rar:'muito raro',kg:2.5,r:'Ensina a criar um golem de barro: 30 dias de trabalho e 65.000 po. Quem não pode usar sofre 6d6 psíquico ao ler.'},
  dm_manual_carne:{n:'Manual dos Golens de Carne',rar:'muito raro',kg:2.5,r:'Ensina a criar um golem de carne: 60 dias e 50.000 po.'},
  dm_manual_ferro:{n:'Manual dos Golens de Ferro',rar:'muito raro',kg:2.5,r:'Ensina a criar um golem de ferro: 120 dias e 100.000 po.'},
  dm_manual_pedra:{n:'Manual dos Golens de Pedra',rar:'muito raro',kg:2.5,r:'Ensina a criar um golem de pedra: 90 dias e 80.000 po.'},
  dm_chave_misterio:{n:'Chave do Mistério',rar:'comum',r:'5% de chance de abrir qualquer fechadura; depois de abrir, some.'},
  dm_orbe_direcao:{n:'Orbe da Direção',rar:'comum',kg:1.5,r:'Foco arcano que mostra onde fica o norte.'},
  dm_orbe_tempo:{n:'Orbe do Tempo',rar:'comum',kg:1.5,r:'Foco arcano que diz se é manhã, tarde, fim de tarde ou noite.'},
  dm_perfume:{n:'Perfume do Encanto',rar:'comum',r:'Uma aplicação: por 1 hora, vantagem em Enganação e Persuasão com quem está a 1,5 m.'},
  dm_cachimbo_fumaca:{n:'Cachimbo dos Monstros de Fumaça',rar:'comum',r:'Solta baforadas em forma de criaturas, que se desfazem em segundos.'},
  dm_vara_pesca:{n:'Vara de Pesca Mágica',rar:'comum',r:'Uma vara que vira vara de pesca com linha e molinete, e volta.'},
  dm_vara_dobravel:{n:'Vara Dobrável',rar:'comum',r:'Uma vara que encolhe para 30 cm e volta ao tamanho normal.'},
  dm_vaso_despertar:{n:'Vaso do Despertar',rar:'comum',r:'Um arbusto plantado nele por 30 dias vira um arbusto desperto amigo de você.'},
  dm_membro_protese:{n:'Prótese Mágica',rar:'comum',r:'Substitui uma mão, braço, pé ou perna e funciona como o membro original.'},
  dm_aljava_ehlonna:{n:'Aljava de Ehlonna',rar:'incomum',kg:1,r:'Três compartimentos: até 60 flechas ou virotes, 18 azagaias e 6 itens longos (arcos, bordões, lanças), sempre pesando 1 kg.'},
  dm_moeda_rival:{n:'Moeda dos Rivais',rar:'comum',r:'Uma vez por dia, jogue a moeda: cara ou coroa responde a uma dúvida.'},
  dm_corda_remendo:{n:'Corda que se Remenda',rar:'comum',r:'15 m de corda que, cortada, volta a se juntar.'},
  dm_sela_cavaleiro:{n:'Sela do Cavaleiro',rar:'incomum',r:'Montado nela, ataques contra a montaria têm desvantagem e ninguém o tira da sela contra a sua vontade.'},
  dm_tabuleiro_espiritos:{n:'Tabuleiro dos Espíritos',rar:'muito raro',cargas:3,r:'3 cargas: com 1 minuto, conjura Augúrio, Comunhão, Falar com os Mortos ou Contatar Outro Plano, sem componentes.'},
  dm_cajado_enfeite:{n:'Cajado do Enfeite',rar:'comum',kg:2,r:'Até três objetos pequenos flutuam e giram sobre a ponta.'},
  dm_cajado_passaros:{n:'Cajado dos Pássaros',rar:'comum',kg:2,cargas:10,r:'10 cargas: imita o canto de um pássaro, ouvido a 36 m.'},
  dm_cajado_flores:{n:'Cajado das Flores',rar:'comum',kg:2,cargas:10,r:'10 cargas: faz brotar uma flor.'},
  dm_boneca_falante:{n:'Boneca Falante',rar:'comum',sint:1,r:'Num descanso curto, você ensina até seis frases para ela falar em situações que escolher.'},
  dm_caneca_sobriedade:{n:'Caneca da Sobriedade',rar:'comum',r:'Nenhuma bebida alcoólica comum embriaga quem bebe nela.'},
  dm_bastao_tentaculos:{n:'Bastão de Tentáculos',rar:'raro',sint:1,kg:1,r:'Ação de magia: três tentáculos atacam (+9, 4,5 m, 1d6 psíquico cada). Acertou os três no mesmo alvo: DES CD 15 ou fica contido.'},
  dm_bastao_ressurreicao:{n:'Bastão da Ressurreição',rar:'lendário',sint:1,kg:1,cargas:5,pw:[{id:'dmress0',n:'Curar',ac:'ac',ef:'magia',cg:1,mg:{nv:6}},{id:'dmress1',n:'Ressurreição',ac:'ac',ef:'magia',cg:5,mg:{nv:7}}],r:'5 cargas, volta uma por dia: Curar (1 carga) ou Ressurreição (5). Gastou a última: 1 no d20 e some.'},
  dm_varinha_regencia:{n:'Varinha da Regência',rar:'comum',cargas:3,r:'3 cargas por dia: agitada, toca música de orquestra.'},
  dm_varinha_fogos:{n:'Varinha da Pirotecnia',rar:'comum',cargas:7,r:'7 cargas: um estouro colorido e barulhento a até 36 m.'},
  dm_pedras_mensageiras:{n:'Pedras Mensageiras',rar:'incomum',pw:[{id:'dmpedras',n:'Enviar Mensagem',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}],r:'Um par. Tocando uma, conjura Enviar Mensagem para quem está com a outra, uma vez por dia.'},
  dm_pergaminho_protecao:{n:'Pergaminho de Proteção',rar:'raro',r:'Escolha um tipo de criatura (aberrações, feras, celestiais, elementais, fadas, corruptores, plantas, mortos-vivos). Ler cria um cilindro de 1,5 m por 5 minutos que essas criaturas não atravessam.'},
  dm_pergaminho_tita:{n:'Pergaminho de Invocar Titã',rar:'lendário',r:'Ler invoca um titã (kraken, tarrasque, e outros), hostil a todos, que some ao chegar a 0 PV.'},
  // ---------- poções ----------
  dm_p_compreensao:{n:'Poção da Compreensão',rar:'comum',kg:0.25,r:'Compreender Idiomas por 1 hora.'},
  dm_p_sopro:{n:'Poção do Sopro de Fogo',rar:'incomum',kg:0.25,pw:[{id:'dmpsopro',n:'Soprar fogo',ac:'bo',ef:'sv',max:3,rest:'longo',sv:{at:'des',cd:13,dano:'4d6',tipo:'fogo',metade:1}}],r:'Por 1 hora, ação bônus: sopra fogo num alvo a 9 m (DES CD 13, 4d6 de fogo, metade se passar), até três vezes.'},
  dm_p_invulnerabilidade:{n:'Poção da Invulnerabilidade',rar:'raro',kg:0.25,r:'Por 1 minuto, resistência a todo dano.'},
  dm_p_longevidade:{n:'Poção da Longevidade',rar:'muito raro',kg:0.25,r:'Rejuvenesce 1d6 + 6 anos. Cada nova dose tem 10% acumulados de envelhecer em vez disso.'},
  // ---------- Bloco 2: Caldeirão de Tasha e Guia de Xanathar ----------
  tc_foice2:{n:'Foice Lunar +2',rar:'raro',sint:1,arma:2,fixa:{base:'Foice curta'},fx:{atkMag:2,cd:2},pk:'tce',r:'+2 em ataque, dano, ataques mágicos e CD de magia (druida e patrulheiro); curas com ela somam 1d4.'},
  tc_foice3:{n:'Foice Lunar +3',rar:'muito raro',sint:1,arma:3,fixa:{base:'Foice curta'},fx:{atkMag:3,cd:3},pk:'tce',r:'+3 em ataque, dano, ataques mágicos e CD de magia (druida e patrulheiro); curas com ela somam 1d4.'},
  tc_amuleto2:{n:'Amuleto do Devoto +2',rar:'raro',sint:1,fx:{atkMag:2,cd:2},pk:'tce',r:'+2 em ataques mágicos e CD (clérigo e paladino); Canalizar Divindade uma vez a mais por dia.'},
  tc_amuleto3:{n:'Amuleto do Devoto +3',rar:'muito raro',sint:1,fx:{atkMag:3,cd:3},pk:'tce',r:'+3 em ataques mágicos e CD (clérigo e paladino); Canalizar Divindade uma vez a mais por dia.'},
  tc_grimorio2:{n:'Grimório Arcano +2',rar:'raro',sint:1,fx:{atkMag:2,cd:2},pk:'tce',r:'+2 em ataques mágicos e CD (mago); serve de grimório e ajuda a Recuperação Arcana uma vez por dia.'},
  tc_grimorio3:{n:'Grimório Arcano +3',rar:'muito raro',sint:1,fx:{atkMag:3,cd:3},pk:'tce',r:'+3 em ataques mágicos e CD (mago); serve de grimório e ajuda a Recuperação Arcana uma vez por dia.'},
  tc_tambor2:{n:'Tambor do Ritmo +2',rar:'raro',sint:1,fx:{atkMag:2,cd:2},pk:'tce',r:'+2 em ataques mágicos e CD (bardo); recupera um uso de Inspiração de Bardo uma vez por dia.'},
  tc_tambor3:{n:'Tambor do Ritmo +3',rar:'muito raro',sint:1,fx:{atkMag:3,cd:3},pk:'tce',r:'+3 em ataques mágicos e CD (bardo); recupera um uso de Inspiração de Bardo uma vez por dia.'},
  tc_frasco2:{n:'Frasco de Sangue +2',rar:'raro',sint:1,fx:{atkMag:2,cd:2},pk:'tce',r:'+2 em ataques mágicos e CD (feiticeiro); ao rolar Dados de Vida, recupera 5 pontos de feitiçaria uma vez por dia.'},
  tc_frasco3:{n:'Frasco de Sangue +3',rar:'muito raro',sint:1,fx:{atkMag:3,cd:3},pk:'tce',r:'+3 em ataques mágicos e CD (feiticeiro); ao rolar Dados de Vida, recupera 5 pontos de feitiçaria uma vez por dia.'},
  tc_ferramenta1:{n:'Ferramenta Multiuso +1',rar:'incomum',sint:1,fx:{atkMag:1,cd:1},pk:'tce',r:'Chave de fenda que vira qualquer ferramenta de artesão, com proficiência. +1 em ataques mágicos e CD (artífice). Uma vez por dia, aprende um truque de qualquer lista até o próximo descanso longo.'},
  tc_ferramenta2:{n:'Ferramenta Multiuso +2',rar:'raro',sint:1,fx:{atkMag:2,cd:2},pk:'tce',r:'Vira qualquer ferramenta de artesão, com proficiência. +2 em ataques mágicos e CD (artífice). Uma vez por dia, aprende um truque de qualquer lista.'},
  tc_ferramenta3:{n:'Ferramenta Multiuso +3',rar:'muito raro',sint:1,fx:{atkMag:3,cd:3},pk:'tce',r:'Vira qualquer ferramenta de artesão, com proficiência. +3 em ataques mágicos e CD (artífice). Uma vez por dia, aprende um truque de qualquer lista.'},
  tc_compendio:{n:'Compêndio Alquímico',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório de mago com magias de transmutação e foco arcano. 3 cargas (volta 1d3 por dia): num descanso longo troca uma magia preparada por outra de transmutação do livro, ou gasta 1 carga para transformar um objeto não mágico em outro.'},
  tc_arquivo_astros:{n:'Arquivo da Astromancia',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Esfera armilar que serve de grimório (magias de adivinhação) e foco. 3 cargas: reação, gaste 1 quando você ou alguém a 9 m faz um teste, ataque ou salvaguarda, para rolar 1d4 e somar ou subtrair.'},
  tc_atlas:{n:'Atlas dos Horizontes Sem Fim',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório com magias de viagem e foco. 3 cargas: reação ao ser acertado, teletransporta até 3 m e o ataque erra; também troca uma magia preparada por uma de conjuração do livro.'},
  tc_manuscrito:{n:'Manuscrito Dissimulado',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Para os outros é um romance; para você, grimório de ilusões e foco. 3 cargas: ao conjurar uma ilusão, uma criatura que você escolher tem desvantagem na salvaguarda.'},
  tc_tratado:{n:'Tratado Fulminante',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório de evocação e foco. 3 cargas: ao causar dano com uma magia de evocação, gaste 1 para somar 2d6 de energia e empurrar o alvo 3 m.'},
  tc_cartilha:{n:'Cartilha do Tecelão de Corações',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório de encantamento e foco. 3 cargas: ao conjurar um encantamento, uma criatura tem desvantagem na primeira salvaguarda contra ele.'},
  tc_libram:{n:'Libram das Almas e da Carne',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório de necromancia e foco. 3 cargas: ganha aparência de morto-vivo por 10 minutos (vantagem para se passar por um, e eles ignoram você), ou troca uma magia preparada por uma de necromancia.'},
  tc_codex:{n:'Códice do Invocador de Planos',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório de conjuração e foco. 3 cargas: ao conjurar uma magia de invocar, a criatura ganha PV temporários.'},
  tc_versos:{n:'Versos Protetores',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Grimório de abjuração e foco, com uma fechadura mágica. 3 cargas: ao conjurar uma abjuração, você ou alguém a 9 m ganha PV temporários.'},
  tc_cronica:{n:'Crônica Cristalina',rar:'muito raro',sint:1,cargas:3,pk:'tce',r:'Esfera de cristal que serve de grimório (magias da mente) e foco. Telepatia de 18 m, Mão Mágica invisível e Mente Fortaleza. 3 cargas: conjura um truque de adivinhação ou encantamento sem componentes.'},
  tc_estilhaco_astral:{n:'Fragmento Astral',rar:'raro',sint:1,pk:'tce',r:'Foco de feiticeiro preso a um objeto. Ao usar Metamagia numa magia, logo depois você se teletransporta até 9 m para um lugar que veja.'},
  tc_estilhaco_elemental:{n:'Fragmento da Essência Elemental',rar:'raro',sint:1,pk:'tce',r:'Foco de feiticeiro (ar, terra, fogo ou água). Ao usar Metamagia: voo de 18 m até o fim do turno, resistência a um tipo de dano, +2d10 de fogo num alvo, ou PV temporários.'},
  tc_estilhaco_distante:{n:'Fragmento do Reino Distante',rar:'raro',sint:1,pk:'tce',r:'Foco de feiticeiro. Ao usar Metamagia, um tentáculo ataca um alvo a 9 m: CAR contra a sua CD ou 3d6 psíquico e amedrontado.'},
  tc_estilhaco_feerico:{n:'Fragmento Feérico',rar:'incomum',sint:1,pk:'tce',r:'Foco de feiticeiro. Ao usar Metamagia, rola na tabela de Surto de Magia Selvagem (ou escolhe o resultado, se for feiticeiro selvagem).'},
  tc_estilhaco_exterior:{n:'Fragmento da Essência Exterior',rar:'raro',sint:1,pk:'tce',r:'Foco de feiticeiro (lei, caos, bem ou mal). Ao usar Metamagia: dado extra, sem desvantagem, cura ou dano necrótico extra, conforme a essência.'},
  tc_estilhaco_sombrio:{n:'Fragmento da Umbra',rar:'raro',sint:1,pk:'tce',r:'Foco de feiticeiro. Ao usar Metamagia, um alvo da magia tem desvantagem num teste à sua escolha até o fim do seu próximo turno.'},
  tc_ramo_sinos:{n:'Ramo dos Sinos',rar:'raro',sint:1,cargas:3,pk:'tce',r:'Foco de druida ou bruxo. 3 cargas (volta 1d3): detecta aberrações, celestiais, corruptores e outros a 18 m (ação bônus), ou conjura Proteção contra o Bem e o Mal sem componentes.'},
  tc_emblema:{n:'Emblema Guardião',rar:'incomum',sint:1,cargas:3,pk:'tce',r:'Preso na armadura ou escudo de um clérigo ou paladino. 3 cargas: reação, quando você ou alguém a 9 m sofre um crítico, vira acerto normal.'},
  tc_lira:{n:'Lira da Construção',rar:'raro',sint:1,pk:'tce',r:'Conjura Consertar. Reação: uma estrutura a 90 m fica imune ao dano que sofreu até o seu próximo turno. Uma vez por dia, Fabricar, Mover Terra, Passagem pelas Rochas ou Invocar Constructo.'},
  tc_manto:{n:'Manto da Natureza',rar:'incomum',sint:1,pk:'tce',r:'Foco de druida ou patrulheiro. Em penumbra ou escuridão, ou com folhagem por perto, pode se Esconder como ação bônus mesmo sendo visto.'},
  tc_concertina:{n:'Concertina do Folião',rar:'raro',sint:1,fx:{cd:2},pk:'tce',r:'Foco de bardo: +2 na CD das magias de bardo.'},
  tc_tat_garra:{n:'Tatuagem da Garra Sobrenatural',rar:'incomum',sint:1,pk:'tce',r:'Golpes desarmados são mágicos e têm +1 no ataque e no dano. Uma vez por dia, ação bônus: por 1 minuto, alcance de 4,5 m nos golpes e +1d6 de energia.'},
  tc_tat_aperto:{n:'Tatuagem do Aperto Serpenteante',rar:'incomum',sint:1,pw:[{id:'tctataperto',n:'Tentáculos de tinta',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'for',cd:14,dano:'3d6',tipo:'energia',cond:['agarrado']}}],pk:'tce',r:'Uma vez por dia, tentáculos de tinta agarram alguém a 4,5 m: FOR CD 14 ou 3d6 de energia e agarrado.'},
  tc_tat_fantasma:{n:'Tatuagem do Passo Fantasma',rar:'muito raro',sint:1,cargas:3,pw:[{id:'tctatfant',n:'Virar fantasma',ac:'bo',ef:'mesa',cg:1,m:{res:'concussão, cortante, perfurante',n:1,nt:'atravessa criaturas e objetos'},txt:'até o fim do turno: resistência a concussão, cortante e perfurante, e atravessa criaturas e objetos'}],pk:'tce',r:'3 cargas por dia. Ação bônus: até o fim do turno fica imaterial (resistência a concussão, cortante e perfurante e atravessa obstáculos), e ataques de oportunidade contra você têm desvantagem.'},
  tc_tat_vida:{n:'Tatuagem do Poço de Vida',rar:'muito raro',sint:1,pw:[{id:'tctatvida',n:'Proteção contra a Morte',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}],pk:'tce',r:'Resistência a necrótico. Uma vez por dia, ao cair a 0 PV, fica com 1 (como Proteção contra a Morte).'},
  tc_tat_sombra:{n:'Tatuagem da Marca Sombria',rar:'raro',sint:1,pk:'tce',r:'Visão no escuro de 18 m e vantagem em Furtividade. Uma vez por dia, reação ao sofrer dano: o dano cai pela metade.'},
  tc_tat_iluminador:{n:'Tatuagem do Iluminador',rar:'comum',sint:1,pk:'tce',r:'Você escreve com o dedo como se fosse caneta, e pode deixar a escrita invisível até tocá-la de novo.'},
  tc_tat_mascara:{n:'Tatuagem do Disfarce',rar:'comum',sint:1,pk:'tce',r:'A tatuagem muda de forma, cor e lugar quando você quiser, ou some. Uma vez por dia, conjura Disfarçar-se.'},
  tc_almofariz:{n:'Pilão e Almofariz de Baba Yaga',rar:'artefato',sint:1,pk:'tce',r:'O almofariz voa (18 m) carregando você e quem caber, e viaja entre planos. O pilão vira bordão +3 com 12 cargas: cada carga num acerto dá +1d8 de energia. Pode moer quase qualquer coisa.'},
  tc_pilao:{n:'Pilão de Baba Yaga',rar:'artefato',sint:1,arma:3,fixa:{base:'Bordão'},cargas:12,pk:'tce',r:'Cresce até virar bordão +3. 12 cargas: num acerto corpo a corpo, gaste até 3 para +1d8 de energia cada. Cura 1d8 por carga em outra criatura, ou desfaz uma maldição.'},
  tc_cajado_rao:{n:'Cajado de Rao',rar:'artefato',sint:1,pk:'tce',r:'Artefato contra os Planos Inferiores: magias de proteção e banimento, e um ritual que expulsa corruptores de um plano inteiro.'},
  tc_tarokka:{n:'Tarô das Almas de Luba',rar:'artefato',sint:1,pk:'tce',r:'Baralho com almas presas. Tirar uma carta dá um efeito aleatório e pode libertar uma alma maligna.'},
  tc_servo_leuko:{n:'Servo Poderoso de Leuk-o',rar:'artefato',sint:1,pk:'tce',r:'Constructo gigante pilotado por dentro (CA 22, 310 PV), que carrega uma tonelada e ataca com punhos poderosos.'},
  tc_dentes:{n:'Dentes de Dahlver-Nar',rar:'artefato',sint:1,pk:'tce',r:'Bolsa de dentes lendários: tirar um dá um poder aleatório, e implantá-lo na boca dá um poder permanente.'},
  xg_varinha_careta:{n:'Varinha das Caretas',rar:'comum',cargas:3,pw:[{id:'xgcareta',n:'Forçar uma careta',ac:'ac',ef:'sv',cg:1,sv:{at:'car',cd:10}}],pk:'xge',r:'3 cargas por dia: um humanoide a 9 m faz CAR CD 10 ou fica de cara feia por 1 minuto.'},
  xg_varinha_sorriso:{n:'Varinha dos Sorrisos',rar:'comum',cargas:3,pw:[{id:'xgsorriso',n:'Forçar um sorriso',ac:'ac',ef:'sv',cg:1,sv:{at:'car',cd:10}}],pk:'xge',r:'3 cargas por dia: um humanoide a 9 m faz CAR CD 10 ou sorri por 1 minuto.'},
  xg_municao_adamante:{n:'Munição de Adamante',rar:'incomum',pk:'xge',r:'Cada acerto contra um objeto é crítico.'},
  // ---------- Bloco 3: Tesouro dos Dragões de Fizban e Book of Many Things ----------
  fz_foco1:{n:'Foco Tocado pelo Dragão Adormecido',rar:'incomum',sint:1,fx:{iniVant:1},pk:'ftd',r:'Foco de conjuração de qualquer classe; vantagem na iniciativa.'},
  fz_ornamento1:{n:'Ornamento Escamado Adormecido',rar:'incomum',sint:1,pk:'ftd',r:'Reação ao sofrer dano: o próximo ataque contra você tem desvantagem, uma vez por dia.'},
  fz_vaso1:{n:'Vaso do Dragão Adormecido',rar:'incomum',pk:'ftd',r:'Ação bônus, vazio: enche-se de cerveja, azeite, hidromel ou vinho.'},
  fz_foco2:{n:'Foco Tocado pelo Dragão Inquieto',rar:'raro',sint:1,fx:{iniVant:1},pk:'ftd',r:'Foco de conjuração de qualquer classe; vantagem na iniciativa. Conforme a linhagem do dragão, mais poderes: um tipo de dano das suas magias ignora resistência, ou magia extra de um círculo por dia.'},
  fz_ornamento2:{n:'Ornamento Escamado Inquieto',rar:'raro',sint:1,fx:{ca:1},pk:'ftd',r:'+1 na CA. Reação ao sofrer dano: dano reduzido e o próximo ataque contra você com desvantagem.'},
  fz_vaso2:{n:'Vaso do Dragão Inquieto',rar:'raro',pk:'ftd',r:'Ação bônus, vazio: enche-se de cerveja, azeite, hidromel ou vinho ou uma Poção de Cura, ou de um sopro: quem bebe pode soprar 3d6 (ou mais) do tipo do dragão.'},
  fz_foco3:{n:'Foco Tocado pelo Dragão Desperto',rar:'muito raro',sint:1,fx:{iniVant:1},pk:'ftd',r:'Foco de conjuração de qualquer classe; vantagem na iniciativa. Conforme a linhagem do dragão, mais poderes: um tipo de dano das suas magias ignora resistência, ou magia extra de um círculo por dia.'},
  fz_ornamento3:{n:'Ornamento Escamado Desperto',rar:'muito raro',sint:1,fx:{ca:2},pk:'ftd',r:'+2 na CA. Reação ao sofrer dano: dano reduzido e o próximo ataque contra você com desvantagem. Não pode ser enfeitiçado nem amedrontado, e uma aura de terror a 9 m.'},
  fz_vaso3:{n:'Vaso do Dragão Desperto',rar:'muito raro',pk:'ftd',r:'Ação bônus, vazio: enche-se de cerveja, azeite, hidromel ou vinho ou uma Poção de Cura Maior, uma vez por dia, ou de um sopro: quem bebe pode soprar 3d6 (ou mais) do tipo do dragão.'},
  fz_foco4:{n:'Foco Tocado pelo Dragão Ascendente',rar:'lendário',sint:1,fx:{iniVant:1},pk:'ftd',r:'Foco de conjuração de qualquer classe; vantagem na iniciativa. Conforme a linhagem do dragão, mais poderes: um tipo de dano das suas magias ignora resistência, ou magia extra de um círculo por dia. Uma vez por dia, conjura uma magia com o espaço sem gastá-lo.'},
  fz_ornamento4:{n:'Ornamento Escamado Ascendente',rar:'lendário',sint:1,fx:{ca:3},pk:'ftd',r:'+3 na CA. Reação ao sofrer dano: dano reduzido e o próximo ataque contra você com desvantagem. Não pode ser enfeitiçado nem amedrontado, e uma aura de terror a 9 m. Voo igual ao deslocamento e reduz um dano a zero uma vez por dia.'},
  fz_vaso4:{n:'Vaso do Dragão Ascendente',rar:'lendário',pk:'ftd',r:'Ação bônus, vazio: enche-se de cerveja, azeite, hidromel ou vinho ou uma Poção de Cura Superior ou de Sopro de Fogo, uma vez por dia, ou de um sopro: quem bebe pode soprar 3d6 (ou mais) do tipo do dragão.'},
  fz_cinturao1:{n:'Cinturão de Couro de Dragão +1',rar:'incomum',sint:1,pw:[{id:'fzcint1',n:'Recuperar foco (dado de Artes Marciais)',ac:'ac',ef:'rola',v:'1d8',max:1,rest:'longo'}],pk:'ftd',r:'+1 na CD das características de monge que usam foco. Uma vez por dia, ação: recupera pontos de foco iguais a um dado de Artes Marciais.'},
  fz_cinturao2:{n:'Cinturão de Couro de Dragão +2',rar:'raro',sint:1,pw:[{id:'fzcint2',n:'Recuperar foco (dado de Artes Marciais)',ac:'ac',ef:'rola',v:'1d8',max:1,rest:'longo'}],pk:'ftd',r:'+2 na CD das características de monge que usam foco. Uma vez por dia, ação: recupera pontos de foco iguais a um dado de Artes Marciais.'},
  fz_cinturao3:{n:'Cinturão de Couro de Dragão +3',rar:'muito raro',sint:1,pw:[{id:'fzcint3',n:'Recuperar foco (dado de Artes Marciais)',ac:'ac',ef:'rola',v:'1d8',max:1,rest:'longo'}],pk:'ftd',r:'+3 na CD das características de monge que usam foco. Uma vez por dia, ação: recupera pontos de foco iguais a um dado de Artes Marciais.'},
  fz_pedra_ametista:{n:'Magnetita de Ametista',rar:'muito raro',sint:1,cargas:6,pk:'ftd',r:'Vantagem em salvaguardas de FOR. 6 cargas (volta 1d6): voo de 9 m por 10 minutos, ou puxa/empurra criaturas e objetos com gravidade (FOR CD 15).'},

  fz_pena_esmeralda:{n:'Pena de Esmeralda',rar:'incomum',pw:[{id:'fzpena',n:'Escrita Ilusória',ac:'',ef:'magia',mg:{nv:1}}],pk:'ftd',r:'Escreve sem tinta e conjura Escrita Ilusória à vontade, sem componentes materiais.'},

  fz_lamina_cristal:{n:'Lâmina de Cristal',rar:'raro',sint:1,arma:0,cargas:3,pk:'ftd',r:'Espada de chifre de dragão de cristal: +1d8 radiante a cada acerto. 3 cargas: ao acertar, recupera PV iguais ao dano radiante; ou brilha como Luz do Dia.'},

  fz_arco_asa:{n:'Arco da Asa do Dragão',rar:'raro',sint:1,arma:0,pk:'ftd',r:'Arco infundido com o sopro de um dragão: +1d6 do tipo do sopro a cada acerto. Flechas sem munição surgem de energia.'},

  fz_lanca_dragao:{n:'Lança do Dragão',rar:'lendário',sint:1,arma:3,pk:'ftd',r:'+3 no ataque e no dano; +3d6 de energia contra dragões. Uma vez por dia, recebe a mesma magia de quem atingiu. Pique ou lança de montaria.'},

  fz_mangual_tiamat:{n:'Mangual de Tiamat',rar:'lendário',sint:1,arma:3,fixa:{base:'Mangual'},pk:'ftd',r:'+3 no ataque e no dano; +5d4 de ácido, frio, fogo, elétrico ou veneno (você escolhe) a cada acerto. Uma vez por dia, um cone de 27 m de energia dos cinco dragões (DES CD 18, 14d6).'},

  fz_estatueta_canario:{n:'Estatueta do Canário Dourado',rar:'lendário',pk:'ftd',r:'Jogada no chão, vira um dragão dourado jovem ou adulto aliado por algumas horas. Depois precisa descansar dias antes de ser usada de novo.'},

  fz_cachecol_platina:{n:'Cachecol de Platina',rar:'lendário',sint:1,pk:'ftd',r:'Ação: arranca uma escama. Cura 10d4 PV; ou +2 na CA por 1 hora; ou um escudo de energia que dá resistência a um tipo de dano a quem estiver perto.'},

  fz_p_majestade:{n:'Poção da Majestade Dracônica',rar:'lendário',kg:0.25,pk:'ftd',r:'Transforma você num dragão adulto da cor da escama por 1 hora, com a ficha dele, mantendo sua mente.'},

  fz_gema_rubi:{n:'Gema do Tecido de Rubi',rar:'lendário',sint:1,cargas:3,pk:'ftd',r:'Foco de conjuração. 3 cargas por dia: cada uma substitui até 500 po de componentes materiais de uma magia.'},

  fz_broquel_safira:{n:'Broquel de Safira',rar:'muito raro',sint:1,escudo:0,pk:'ftd',r:'Resistência a psíquico e trovejante. Reação ao sofrer dano de alguém a 1,5 m: a criatura brilha e fica sem esconder-se nem ficar invisível por 1 minuto.'},

  fz_aniquilador:{n:'Aniquilador de Topázio',rar:'lendário',sint:1,pk:'ftd',r:'Arma de fogo à distância (30/90 m, duas mãos) com uma escama de dragão de topázio: 2d6 necrótico, sem munição. Quem fica com 0 PV vira pó. Uma vez por dia, um raio que pede CON.'},

  bm_faixas1:{n:'Faixas da Destreza Desarmada +1',rar:'incomum',pk:'bmt',r:'Golpes desarmados mágicos, com +1 no ataque e no dano.'},

  bm_baralho_destino1:{n:'Baralho do Destino +1',rar:'raro',sint:1,fx:{atkMag:1,cd:1},pk:'bmt',r:'Foco de conjuração com +1 em ataques mágicos e CD. Tira uma carta para somar ou subtrair 1d4 num teste de alguém.'},

  bm_garra_funesta:{n:'Garra Funesta',rar:'muito raro',arma:1,fixa:{base:'Adaga'},pk:'bmt',r:'+1 no ataque e no dano. Com 19 ou 20 no ataque, o alvo faz CON CD 15: 6d6 necrótico, ou metade.'},

  bm_oculos:{n:'Óculos Explosivos',rar:'incomum',sint:1,cargas:3,pw:[{id:'bmoculos',n:'Raio de luz ardente',ac:'ac',ef:'sv',cg:1,sv:{at:'des',cd:15,dano:'3d6',tipo:'fogo'}}],pk:'bmt',r:'3 cargas (volta 1d3): raio de fogo num alvo a 36 m, DES CD 15 ou 3d6 de fogo.'},

  bm_machado_furia:{n:'Machado Grande da Fúria Sangrenta',rar:'incomum',arma:0,fixa:{base:'Machado grande'},pk:'bmt',r:'+2 no ataque e no dano enquanto você estiver com metade dos PV ou menos.'},

  bm_escudo_bumerangue:{n:'Escudo Bumerangue',rar:'incomum',sint:1,escudo:0,pk:'bmt',r:'Arremessável (6/18 m, FOR ou DES): 1d6 cortante e volta para a mão.'},

  bm_peitoral_equilibrio:{n:'Peitoral do Equilíbrio',rar:'raro',sint:1,cargas:4,pk:'bmt',r:'4 cargas: reação, tira a vantagem ou a desvantagem de uma rolagem de alguém a 18 m.'},

  bm_baralho_trapaceiro:{n:'Baralho do Trapaceiro',rar:'incomum',pk:'bmt',r:'Ação: arremessa uma carta espectral (DES, 36 m, 1d8 de energia), ou embaralha e escolhe a carta que quiser.'},

  bm_coroa_cometas:{n:'Coroa dos Cometas Giratórios',rar:'muito raro',sint:1,cargas:6,pk:'bmt',r:'6 cargas: voo de 9 m por 10 minutos (ação bônus) ou dispara cometas (2d6 de fogo cada).'},

  bm_baralho_dimensoes:{n:'Baralho das Dimensões',rar:'muito raro',sint:1,cargas:6,pk:'bmt',r:'6 cargas: põe uma carta no chão e se teletransporta até ela, leva aliados, ou abre um portal.'},

  bm_baralho_mais:{n:'Baralho de Muitas Mais Coisas',rar:'lendário',pk:'bmt',r:'Quarenta e quatro cartas novas para o Baralho das Muitas Coisas, cada uma com um efeito drástico, bom ou ruim.'},

  bm_baralho_miscelanea:{n:'Baralho de Miscelânea',rar:'incomum',pk:'bmt',r:'Trinta e duas cartas, cada uma vira um item comum de aventura ao ser jogada no chão.'},

  bm_baralho_oraculos:{n:'Baralho dos Oráculos',rar:'raro',sint:1,pk:'bmt',r:'Depois de um descanso longo, role um d20 e guarde: uma vez em 8 horas, troca o d20 de alguém a 18 m por ele.'},

  bm_baralho_selvagem:{n:'Baralho das Cartas Selvagens',rar:'muito raro',pk:'bmt',r:'Ação: tira uma carta ao acaso e a arremessa (DES, 18 m); o naipe define o efeito e o dano.'},

  bm_baralho_maravilhas:{n:'Baralho das Maravilhas',rar:'incomum',pk:'bmt',r:'Treze ou vinte e duas cartas com efeitos pequenos, bons e ruins, à imagem do Baralho das Muitas Coisas.'},

  bm_esfera_donjon:{n:'Esfera Fendedora de Donjon',rar:'raro',sint:1,arma:1,pk:'bmt',r:'Presa a uma arma corpo a corpo, ela vira arma +1 e, ao acertar, pode prender o alvo numa prisão extraplanar por um instante.'},

  bm_gema_fabulista:{n:'Gema do Fabulista',rar:'incomum',sint:1,pk:'bmt',r:'Cria moedas ilusórias (até 100 po), roupa ilusória e outras pequenas ilusões.'},

  bm_tesoura_destino:{n:'Tesoura do Destino',rar:'muito raro',sint:1,arma:0,fixa:{base:'Adaga'},pk:'bmt',r:'Adaga mágica: +1d6 de energia a cada acerto. Ao acertar, pode cortar o destino do alvo, que perde a próxima vantagem ou tem desvantagem.'},

  bm_egide_euriale:{n:'Égide de Euríale',rar:'lendário',sint:1,escudo:0,pk:'bmt',r:'Resistência a veneno e imune a petrificado. Ação bônus: o rosto da medusa petrifica quem olhar (CON CD 15).'},

  bm_chicote_agarra:{n:'Chicote Agarrador',rar:'raro',arma:1,fixa:{base:'Chicote'},pk:'bmt',r:'+1 no ataque e no dano. Ao acertar algo Grande ou menor, pode puxá-lo 1,5 m em vez de causar dano.'},

  bm_martelo_runico:{n:'Martelo do Foco Rúnico',rar:'muito raro',sint:1,arma:0,fixa:{base:'Martelo de guerra'},cargas:3,pk:'bmt',r:'3 cargas: ação bônus, um círculo de runas de 4,5 m; dentro dele, +3 no ataque e no dano com o martelo e resistência a um tipo de dano.'},

  bm_castelo_cartas:{n:'Castelo de Cartas',rar:'incomum',pk:'bmt',r:'As cartas viram um abrigo do tamanho que quiser (até 12 m), com CA e PV próprios.'},

  bm_mascara_bobo:{n:'Máscara do Bobo da Corte',rar:'lendário',sint:1,fx:{atkMag:3,cd:3},pk:'bmt',r:'Foco: +3 em ataques mágicos e CD de magias de Carisma. Reação ao ser acertado: a criatura ri e fica caída ou incapacitada.'},

  bm_anel_enigmas:{n:'Anel do Raciocínio Enigmático',rar:'incomum',cargas:3,pk:'bmt',r:'3 cargas: vantagem num teste de Inteligência.'},

  bm_bastao_infernal:{n:'Bastão das Chamas Infernais',rar:'muito raro',sint:1,pw:[{id:'bminfernal',n:'Repreensão Infernal',ac:'re',ef:'magia',max:1,rest:'longo',mg:{nv:4,cd:16}}],pk:'bmt',r:'Foco arcano. Resistência a fogo e necrótico. Uma vez por dia, Repreensão Infernal de 4º círculo (CD 16).'},

  bm_mangual_ruina:{n:'Mangual da Ruína',rar:'raro',sint:1,arma:1,fixa:{base:'Mangual'},pk:'bmt',r:'+1 no ataque e no dano, dano dobrado em objetos. Ao acertar, pode pedir CON CD 15: o alvo envelhece e perde PV máximos.'},

  bm_escudo_tartaruga:{n:'Escudo da Tartaruga',rar:'incomum',sint:1,escudo:1,pk:'bmt',r:'+1 na CA além do escudo. Amaldiçoado: você não larga o escudo e fica mais lento.'},

  bm_grevas:{n:'Grevas Uivantes',rar:'raro',sint:1,cargas:3,pk:'bmt',r:'3 cargas: ação bônus, +9 m de deslocamento e vantagem em salvaguardas de DES até o fim do turno.'},

  bm_elmo_caveira:{n:'Elmo da Caveira',rar:'muito raro',sint:1,pk:'bmt',r:'Resistência a frio, veneno e necrótico. Uma vez por dia, conjura Espírito da Morte sem componentes materiais.'},

  bm_funda_gigantes:{n:'Funda Derruba-Gigantes',rar:'incomum',arma:0,fixa:{base:'Funda'},pk:'bmt',r:'Ao acertar um gigante, ele faz CON CD 18 ou cai.'},

  bm_fuso_destino:{n:'Fuso do Destino',rar:'lendário',sint:1,cargas:6,pk:'bmt',r:'6 cargas: soma ou subtrai a proficiência da iniciativa; corta o fio do destino de alguém (salvaguarda ou desvantagem por 1 minuto); e mais.'},

  bm_picareta_pedra:{n:'Picareta do Pedreiro',rar:'muito raro',sint:1,arma:1,fixa:{base:'Picareta de guerra'},pw:[{id:'bmpicareta',n:'Mesclar-se às Rochas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}],pk:'bmt',r:'+1 no ataque e no dano. Uma vez por dia, Mesclar-se às Rochas. Cargas: no crítico, o alvo começa a virar pedra.'},

  bm_cajado_sol:{n:'Cajado Solar',rar:'raro',sint:1,arma:1,fixa:{base:'Bordão'},pk:'bmt',r:'+1 no ataque e no dano e +1d8 de fogo a cada acerto. Foco de conjuração; brilha como luz do sol.'},

  bm_telescopio:{n:'Telescópio Transportador',rar:'lendário',pk:'bmt',r:'Telescópio enorme: depois de 1 hora de calibragem, leva você e companheiros até o corpo celeste observado.'},

  bm_tridente_mares:{n:'Tridente Chama-Marés',rar:'muito raro',sint:1,arma:2,fixa:{base:'Tridente'},cargas:3,pw:[{id:'bmtridente0',n:'Controlar Água',ac:'ac',ef:'magia',cg:1,mg:{nv:4,cd:15}},{id:'bmtridente1',n:'Tsunami',ac:'ac',ef:'magia',cg:3,mg:{nv:8,cd:15}}],pk:'bmt',r:'+2 no ataque e no dano, vantagem debaixo d\'água. 3 cargas: Controlar Água (1) ou Tsunami (3), CD 15.'},

  bm_armadura_vazio:{n:'Armadura do Andarilho do Vazio',rar:'raro',sint:1,pk:'bmt',r:'Couro batido. Ação bônus: cria uma projeção sua a 9 m, imune a tudo, de onde você pode atacar e conjurar.'},

  bm_chave_guerreiro:{n:'Chave do Guerreiro',rar:'raro',sint:1,pw:[{id:'bmchave',n:'Arrombar',ac:'ac',ef:'magia',mg:{nv:2}}],pk:'bmt',r:'Conjura Arrombar. Ação bônus: vira uma espada longa +1, com proficiência.'},

  bm_armadura_antimagia:{n:'Armadura Antimagia',rar:'muito raro',sint:1,pw:[{id:'bmantimagia',n:'Campo Antimagia',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:8}}],pk:'bmt',r:'Reação, uma vez por dia: vantagem numa salvaguarda contra magia. Uma vez por dia, Campo Antimagia sem componentes.'},

  bm_armadura_esporos:{n:'Armadura dos Esporos Fúngicos',rar:'incomum',pw:[{id:'bmesporos',n:'Soltar esporos',ac:'bo',ef:'sv',max:1,rest:'longo',sv:{at:'con',cd:15,cond:['envenenado'],n:1}}],pk:'bmt',r:'Uma vez por dia, ação bônus: esporos numa esfera de 3 m; CON CD 15 ou envenenado até o fim do seu próximo turno.'},

  bm_armadura_caidos:{n:'Armadura dos Caídos',rar:'incomum',sint:1,pk:'bmt',r:'Uma vez por dia, conjura Falar com os Mortos ou Animar Mortos. Se você morrer sintonizado, ela se desfaz.'},

  bm_armadura_leveza:{n:'Armadura da Leveza',rar:'incomum',sint:1,cargas:5,pw:[{id:'bmleveza0',n:'Salto',ac:'bo',ef:'magia',cg:1,mg:{nv:1}},{id:'bmleveza1',n:'Levitação',ac:'bo',ef:'magia',cg:2,mg:{nv:2}}],pk:'bmt',r:'5 cargas (volta 1d4 + 1): Salto (1) ou Levitação (2), só em você.'},

  bm_municao_sangue:{n:'Munição Caça-Sangue',rar:'muito raro',pk:'bmt',r:'Ataques à distância com ela têm vantagem contra quem não está com todos os PV.'},

  bm_arco_conflagracao:{n:'Arco da Conflagração',rar:'raro',sint:1,arma:0,pk:'bmt',r:'+1d6 de fogo a cada acerto; objetos inflamáveis pegam fogo.'},

  bm_arco_melodias:{n:'Arco das Melodias',rar:'muito raro',sint:1,arma:0,pk:'bmt',r:'Antes do ataque, toque uma melodia: a flecha encanta, assusta, cura ou causa dano psíquico.'},

  bm_armadura_engrenagens:{n:'Armadura de Engrenagens',rar:'muito raro',sint:1,cargas:4,pk:'bmt',r:'4 cargas (volta 1d4): troca o número de um d20 seu por 10.'},

  bm_sanguessuga:{n:'Sanguessuga Seca',rar:'incomum',pk:'bmt',r:'Munição: ao acertar à distância, a sanguessuga morde e causa 1d4 perfurante no começo de cada turno do alvo.'},

  bm_armadura_feerica:{n:'Armadura Feérica',rar:'raro',sint:1,cargas:3,pk:'bmt',r:'Vantagem em salvaguardas contra enfeitiçado. 3 cargas: conjura Enfeitiçar Pessoa (ou outra magia de encantamento).'},

  bm_lamina_bobo:{n:'Lâmina do Tolo',rar:'muito raro',sint:1,arma:2,pk:'bmt',r:'+2 no ataque e no dano. Ação bônus: finta, e o próximo ataque tem vantagem; ilusões confundem quem você ataca.'},

  bm_arma_quebra_energia:{n:'Arma Quebra-Energia',rar:'muito raro',arma:2,pk:'bmt',r:'+2 no ataque e no dano. Destroi estruturas de energia mágica (Jaula de Energia, Muralha de Energia) num golpe.'},

  bm_arco_lua:{n:'Arco Lunar Cintilante',rar:'raro',sint:1,arma:1,pk:'bmt',r:'+1 no ataque e no dano e +1d6 radiante a cada acerto. Sem munição, cria flechas de luz.'},

  bm_armadura_sombria:{n:'Armadura Sombria',rar:'raro',sint:1,cargas:3,pk:'bmt',r:'Vantagem em salvaguardas contra amedrontado. 3 cargas: conjura Acalmar Emoções (ou outra magia de sombra).'},

  bm_besta_estelar:{n:'Besta Estelar',rar:'raro',sint:1,arma:0,pk:'bmt',r:'Ignora a recarga. Sem munição, cria um virote mágico de luz que causa radiante.'},

  bm_espada_planos:{n:'Espada dos Planos',rar:'lendário',sint:1,arma:3,pk:'bmt',r:'+3 no ataque e no dano. Ação: corta o tecido da realidade e abre uma fenda para outro plano por 1 minuto.'},

  bm_arma_trono:{n:'Arma do Comando do Trono',rar:'muito raro',sint:1,arma:2,cargas:5,pk:'bmt',r:'+2 no ataque e no dano. Proficiência em Intimidação e Persuasão. 5 cargas: conjura Comando, Imobilizar Pessoa e outras magias de liderança.'},

  bm_municao_alada:{n:'Munição Alada',rar:'incomum',pk:'bmt',r:'Ignora meia cobertura e três quartos de cobertura, e longa distância não dá desvantagem.'},

  bm_armadura_irmandade:{n:'Placas da Irmandade dos Cavaleiros',rar:'incomum',sint:1,pk:'bmt',r:'Ação bônus, uma vez por dia: invoca o espírito de um cavaleiro (ficha de cavaleiro) que luta ao seu lado por 1 minuto.'},
  bm_carta_equilibrio:{n:'Carta Equilíbrio',rar:'lendário',pw:[{id:'bmc_equil',n:'Drenar vida',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'con',cd:17,dano:'4d8',tipo:'necrótico'}}],pk:'bmt',r:'Drena a vida de alguém a 9 m (CON CD 17, 4d8 necrótico) e você cura o mesmo.'},
  bm_carta_cometa:{n:'Carta Cometa',rar:'lendário',pw:[{id:'bmc_cometa',n:'Chamar o meteoro',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'des',cd:17,dano:'6d6+6d6',tipo:'fogo',metade:1}}],pk:'bmt',r:'Meteoro numa esfera de 6 m a 36 m: DES CD 17, 6d6 de concussão e 6d6 de fogo (metade se passar).'},
  bm_carta_masmorra:{n:'Carta Masmorra',rar:'lendário',pw:[{id:'bmc_masmorra',n:'Aprisionar',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'car',cd:17}}],pk:'bmt',r:'Alguém a 9 m faz CAR CD 17 ou some numa prisão de outro plano por 1 minuto.'},
  bm_carta_euriale:{n:'Carta Euríale',rar:'lendário',pw:[{id:'bmc_euriale',n:'Petrificar',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'con',cd:17,cond:['contido']}}],pk:'bmt',r:'Alguém a 9 m faz CON CD 17 ou começa a virar pedra (contido; falhou de novo, petrificado).'},
  bm_carta_destinos:{n:'Carta Destinos',rar:'lendário',pk:'bmt',r:'Ação bônus: um aliado a 9 m tem vantagem em ataques, testes e salvaguardas até o seu próximo turno, e os outros desvantagem contra ele.'},
  bm_carta_chamas:{n:'Carta Chamas',rar:'lendário',pk:'bmt',r:'Invoca um diabo (ND 8 ou menos) ligado à carta, que pode não obedecer.'},
  bm_carta_tolo:{n:'Carta Tolo',rar:'lendário',pw:[{id:'bmc_tolo',n:'Confundir',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'sab',cd:17,n:10}}],pk:'bmt',r:'SAB CD 17: por 1 minuto o alvo não conjura nem usa itens mágicos, tem desvantagem nas salvaguardas e causa menos dano.'},
  bm_carta_gema:{n:'Carta Gema',rar:'lendário',pk:'bmt',r:'Guarda uma magia de 6º círculo escolhida pelo mestre, conjurada uma vez por dia (+9, CD 17).'},
  bm_carta_bufao:{n:'Carta Bufão',rar:'lendário',pw:[{id:'bmc_bufao',n:'Dança Irresistível',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:6,cd:17}}],pk:'bmt',r:'Uma vez por dia, Dança Irresistível (CD 17), com vantagem para manter a concentração.'},
  bm_carta_chave:{n:'Carta Chave',rar:'lendário',pw:[{id:'bmc_chave',n:'Arrombar',ac:'ac',ef:'magia',max:5,rest:'longo',mg:{nv:2}}],pk:'bmt',r:'Arrombar sem barulho, cinco vezes por dia.'},
  bm_carta_cavaleiro:{n:'Carta Cavaleiro',rar:'lendário',pk:'bmt',r:'Jogada no chão, vira um defensor do baralho que luta por você por 1 minuto.'},
  bm_carta_lua:{n:'Carta Lua',rar:'lendário',pw:[{id:'bmc_lua',n:'Virar lobisomem',ac:'ac',ef:'mesa',max:1,rest:'longo',m:{res:'concussão, cortante, perfurante',dm:'+1d6',n:10},txt:'1 minuto: resistência a concussão, cortante e perfurante e +1d6 de energia nos acertos'}],pk:'bmt',r:'Uma vez por dia, vira um bípede lupino por 1 minuto: resistência a concussão, cortante e perfurante e +1d6 de energia nos acertos.'},
  bm_carta_enigma:{n:'Carta Enigma',rar:'lendário',pk:'bmt',r:'Desarma todas as armadilhas a 18 m que não estejam atrás de cobertura.'},
  bm_carta_ladino:{n:'Carta Ladino',rar:'lendário',pk:'bmt',r:'Uma vez por dia, ao acertar com arma: +6d6 de energia.'},
  bm_carta_ruina:{n:'Carta Ruína',rar:'lendário',pw:[{id:'bmc_ruina',n:'Desintegrar',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:6,cd:17}}],pk:'bmt',r:'Uma vez por dia, Desintegrar (CD 17).'},
  bm_carta_sabio:{n:'Carta Sábio',rar:'lendário',pw:[{id:'bmc_sabio',n:'Contatar Outro Plano',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:5}}],pk:'bmt',r:'Uma vez por dia, Contatar Outro Plano; quem responde é a figura da carta.'},
  bm_carta_caveira:{n:'Carta Caveira',rar:'lendário',pk:'bmt',r:'Uma vez por dia, Espírito da Morte de 6º círculo (+9, CD 17).'},
  bm_carta_estrela:{n:'Carta Estrela',rar:'lendário',pw:[{id:'bmc_estrela',n:'Brilho da estrela',ac:'bo',ef:'mesa',max:1,rest:'longo',m:{sv:'v',n:100},txt:'vantagem em todas as salvaguardas por 10 minutos'}],pk:'bmt',r:'Uma vez por dia, ação bônus: vantagem em todas as salvaguardas por 10 minutos.'},
  bm_carta_sol:{n:'Carta Sol',rar:'lendário',pw:[{id:'bmc_sol',n:'Raio Solar',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:6,cd:17}}],pk:'bmt',r:'Uma vez por dia, Raio Solar (CD 17).'},
  bm_carta_garras:{n:'Carta Garras',rar:'lendário',pk:'bmt',r:'Suprime por 1 minuto as propriedades de um item mágico a 36 m que não seja artefato.'},
  bm_carta_trono:{n:'Carta Trono',rar:'lendário',pw:[{id:'bmc_trono',n:'Comando',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:1,cd:17}}],pk:'bmt',r:'Uma vez por dia: vantagem em Intimidação e Persuasão por 1 minuto e Comando (CD 17).'},
  bm_carta_vazio:{n:'Carta Vazio',rar:'lendário',pw:[{id:'bmc_vazio',n:'Banir',ac:'ac',ef:'sv',max:1,rest:'longo',sv:{at:'car',cd:17}}],pk:'bmt',r:'Até três criaturas de outro plano a 36 m fazem CAR CD 17 ou voltam para o plano delas.'},
  dm_p_pugilismo:{n:'Poção do Pugilismo',rar:'incomum',kg:0.25,r:'Por 10 minutos, golpes desarmados causam +1d6 de energia.'}
});
