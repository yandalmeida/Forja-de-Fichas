/* invoc.js */
/* Forja de Fichas — Invocações Místicas (PHB 2014/2024, Xanathar, Tasha, Bruxa-Rainha). Resumos próprios.
 Campos: n nome, lv nível mínimo de bruxo, v '14'|'24'|'*', pk livro, pacto exigido, inv invocação exigida, rq texto extra,
 r resumo, rep pode repetir (2024), fx efeitos automáticos. */
window.INV=(()=>{const I={};const a=(k,o)=>I[k]=o;
const L1=(n)=>({rs:{n,max:1,rest:'longo'}});
/* ---------- PHB 2024 ---------- */
a('agon24',{n:'Explosão Agonizante',lv:2,v:'24',pk:'phb',rep:true,r:'Escolha um truque de bruxo que cause dano: some seu mod. de CAR ao dano dele. Pode pegar de novo para outro truque.',fx:{agon:true}});
a('armsomb24',{n:'Armadura das Sombras',lv:1,v:'24',pk:'phb',r:'Armadura Arcana em você à vontade, sem gastar espaço.',fx:{ca13:true,mag:['Armadura Arcana']}});
a('passoasc24',{n:'Passo Ascendente',lv:5,v:'24',pk:'phb',r:'Levitação em você à vontade, sem espaço.',fx:{mag:['Levitação']}});
a('visdiabo24',{n:'Visão do Diabo',lv:2,v:'24',pk:'phb',r:'Enxerga normalmente em escuridão, mágica ou não, até 36 m.',fx:{sent:'Visão do Diabo 36 m'}});
a('lamdevor24',{n:'Lâmina Devoradora',lv:12,v:'24',pk:'phb',inv:'lamsed24',r:'Ataca três vezes com a arma do pacto na ação de Ataque, em vez das duas da Lâmina Sedenta.',fx:{nota:'Lâmina Devoradora: 3 ataques com a arma do pacto'}});
a('mente24',{n:'Mente Sobrenatural',lv:1,v:'24',pk:'phb',r:'Vantagem nas salvaguardas de CON para manter concentração.',fx:{nota:'Mente Sobrenatural: vantagem para manter concentração'}});
a('golpe24',{n:'Golpe Sobrenatural',lv:5,v:'24',pk:'phb',pacto:'lamina',r:'Ao acertar com a arma do pacto, gaste um espaço de pacto: +1d8 de energia por círculo e pode derrubar o alvo Enorme ou menor.',fx:{roll:{n:'Golpe Sobrenatural',dado:'pacto'}}});
a('lanca24',{n:'Lança Sobrenatural',lv:2,v:'24',pk:'phb',rep:true,r:'Um truque de bruxo com alcance de 3 m ou mais ganha 9 m de alcance por nível de bruxo.'});
a('vigor24',{n:'Vigor Demoníaco',lv:2,v:'24',pk:'phb',r:'Vitalidade Falsa (False Life) em você à vontade, sem espaço; o dado vira o máximo.',fx:{mag:['Vitalidade Falsa'],magMax:true}});
a('olhar24',{n:'Olhar de Duas Mentes',lv:5,v:'24',pk:'phb',r:'Ação bônus: toque um voluntário e use os sentidos dele até o fim do seu próximo turno, prolongável; conjura de onde ele está.'});
a('dadivaprof24',{n:'Dádiva das Profundezas',lv:5,v:'24',pk:'phb',r:'Respira na água e nada no seu deslocamento; Respirar na Água 1×/descanso longo sem espaço.',fx:L1('Respirar na Água (invocação)')});
a('dadivaprot24',{n:'Dádiva dos Protetores',lv:9,v:'24',pk:'phb',pacto:'tomo',r:'Nomes escritos no Livro das Sombras ficam com 1 PV em vez de cair a 0, uma vez por descanso longo.',fx:L1('Dádiva dos Protetores')});
a('investcorr24',{n:'Investidura do Mestre das Correntes',lv:5,v:'24',pk:'phb',pacto:'corrente',r:'Familiar ganha voo ou natação de 12 m, ataca com sua ação bônus, causa necrótico ou radiante, usa sua CD e você pode dar resistência a ele.'});
a('licoes24',{n:'Lições dos Primeiros',lv:2,v:'24',pk:'phb',rep:true,r:'Ganha um talento de Origem à sua escolha (adicione na aba Talentos).'});
a('bebvida24',{n:'Bebedor de Vida',lv:9,v:'24',pk:'phb',pacto:'lamina',r:'Acertos com a arma do pacto causam +1d6 necrótico, psíquico ou radiante; você pode gastar um Dado de Vida para se curar uma vez por turno.',fx:{nota:'Bebedor de Vida: +1d6 no dano da arma do pacto'}});
a('mascara24',{n:'Máscara das Muitas Faces',lv:2,v:'24',pk:'phb',r:'Disfarçar-se à vontade, sem espaço.',fx:{mag:['Disfarçar-se']}});
a('miriad24',{n:'Mestre das Miríades Formas',lv:5,v:'24',pk:'phb',r:'Alterar-se à vontade, sem espaço.',fx:{mag:['Alterar-se']}});
a('nevoa24',{n:'Visões Nebulosas',lv:2,v:'24',pk:'phb',r:'Imagem Silenciosa à vontade, sem espaço.',fx:{mag:['Imagem Silenciosa']}});
a('sombras24',{n:'Um com as Sombras',lv:5,v:'24',pk:'phb',r:'Em penumbra ou escuridão, Invisibilidade em você sem espaço.',fx:{mag:['Invisibilidade (só você)']}});
a('salto24',{n:'Salto Sobrenatural',lv:2,v:'24',pk:'phb',r:'Salto em você à vontade, sem espaço.',fx:{mag:['Salto']}});
a('pactolam24',{n:'Pacto da Lâmina',lv:1,v:'24',pk:'phb',pacto0:'lamina',r:'Ação bônus: invoca ou vincula uma arma corpo a corpo; você é proficiente, ela é mágica, usa CAR no ataque e no dano e pode causar necrótico, psíquico ou radiante.'});
a('pactocorr24',{n:'Pacto da Corrente',lv:1,v:'24',pk:'phb',pacto0:'corrente',r:'Encontrar Familiar sem espaço, com formas especiais (diabrete, pseudodragão, quasit, esqueleto, sprite, serpente voadora...); o familiar pode atacar com sua reação.',fx:{mag:['Encontrar Familiar']}});
a('pactotomo24',{n:'Pacto do Tomo',lv:1,v:'24',pk:'phb',pacto0:'tomo',r:'Livro das Sombras com 3 truques e 2 rituais de 1º círculo de qualquer classe sempre preparados; serve de foco.'});
a('repuls24',{n:'Explosão Repulsiva',lv:2,v:'24',pk:'phb',rep:true,r:'Um truque de bruxo com ataque que acertar empurra o alvo Grande ou menor 3 m.'});
a('lamsed24',{n:'Lâmina Sedenta',lv:5,v:'24',pk:'phb',pacto:'lamina',r:'Ataca duas vezes com a arma do pacto na ação de Ataque.',fx:{nota:'Lâmina Sedenta: 2 ataques com a arma do pacto'}});
a('reinos24',{n:'Visões de Reinos Distantes',lv:9,v:'24',pk:'phb',r:'Olho Arcano à vontade, sem espaço.',fx:{mag:['Olho Arcano']}});
a('sussur24',{n:'Sussurros do Túmulo',lv:7,v:'24',pk:'phb',r:'Falar com os Mortos à vontade, sem espaço.',fx:{mag:['Falar com os Mortos']}});
a('bruxavis24',{n:'Visão de Bruxa',lv:15,v:'24',pk:'phb',r:'Visão verdadeira até 9 m.',fx:{sent:'Visão verdadeira 9 m'}});
/* ---------- PHB 2014 ---------- */
a('agon',{n:'Explosão Agonizante',lv:2,v:'14',pk:'phb',rq:'Truque Rajada Mística',r:'Some seu mod. de CAR ao dano de cada raio da Rajada Mística.',fx:{agon:true}});
a('armsomb',{n:'Armadura das Sombras',lv:2,v:'14',pk:'phb',r:'Armadura Arcana em você à vontade, sem espaço nem componentes.',fx:{ca13:true,mag:['Armadura Arcana']}});
a('passoasc',{n:'Passo Ascendente',lv:9,v:'14',pk:'phb',r:'Levitação em você à vontade.',fx:{mag:['Levitação']}});
a('falabest',{n:'Fala das Bestas',lv:2,v:'14',pk:'phb',r:'Falar com Animais à vontade.',fx:{mag:['Falar com Animais']}});
a('influencia',{n:'Influência Enganadora',lv:2,v:'14',pk:'phb',r:'Proficiência em Enganação e Persuasão.',fx:{sk:['enga','pers']}});
a('sussurros',{n:'Sussurros Enfeitiçantes',lv:7,v:'14',pk:'phb',r:'Compulsão 1×/descanso longo com um espaço de pacto.',fx:L1('Compulsão (invocação)')});
a('livrosegr',{n:'Livro dos Segredos Antigos',lv:3,v:'14',pk:'phb',pacto:'tomo',r:'Copia 2 rituais de 1º círculo no Livro das Sombras e pode acrescentar outros que encontrar.'});
a('correntes',{n:'Correntes de Carceri',lv:15,v:'14',pk:'phb',pacto:'corrente',r:'Imobilizar Monstro à vontade contra celestial, corruptor ou elemental (1×/descanso longo por criatura).',fx:{mag:['Imobilizar Monstro (celestial, corruptor, elemental)']}});
a('visdiabo',{n:'Visão do Diabo',lv:2,v:'14',pk:'phb',r:'Enxerga em escuridão, mágica ou não, até 36 m.',fx:{sent:'Visão do Diabo 36 m'}});
a('palavra',{n:'Palavra Terrível',lv:7,v:'14',pk:'phb',r:'Confusão 1×/descanso longo com um espaço de pacto.',fx:L1('Confusão (invocação)')});
a('vismist',{n:'Visão Mística',lv:2,v:'14',pk:'phb',r:'Detectar Magia à vontade.',fx:{mag:['Detectar Magia']}});
a('lanca',{n:'Lança Mística',lv:2,v:'14',pk:'phb',rq:'Truque Rajada Mística',r:'Rajada Mística alcança 90 m.'});
a('runas',{n:'Olhos do Guardião das Runas',lv:2,v:'14',pk:'phb',r:'Lê qualquer escrita.'});
a('vigor',{n:'Vigor Demoníaco',lv:2,v:'14',pk:'phb',r:'Vitalidade Falsa (False Life) em você à vontade como magia de 1º círculo.',fx:{mag:['Vitalidade Falsa']}});
a('olhar',{n:'Olhar de Duas Mentes',lv:2,v:'14',pk:'phb',r:'Ação: toque um humanoide voluntário e use os sentidos dele até o fim do seu próximo turno, prolongável.'});
a('bebvida',{n:'Bebedor de Vida',lv:12,v:'14',pk:'phb',pacto:'lamina',r:'Acertos com a arma do pacto causam necrótico extra igual ao seu mod. de CAR.',fx:{nota:'Bebedor de Vida: +CAR necrótico na arma do pacto'}});
a('mascara',{n:'Máscara das Muitas Faces',lv:2,v:'14',pk:'phb',r:'Disfarçar-se à vontade.',fx:{mag:['Disfarçar-se']}});
a('miriad',{n:'Mestre das Miríades Formas',lv:15,v:'14',pk:'phb',r:'Alterar-se à vontade.',fx:{mag:['Alterar-se']}});
a('lacaios',{n:'Lacaios do Caos',lv:9,v:'14',pk:'phb',r:'Conjurar Elemental 1×/descanso longo com um espaço de pacto.',fx:L1('Conjurar Elemental (invocação)')});
a('mente',{n:'Mente Lamacenta',lv:5,v:'14',pk:'phb',r:'Lentidão 1×/descanso longo com um espaço de pacto.',fx:L1('Lentidão (invocação)')});
a('nevoa',{n:'Visões Nebulosas',lv:2,v:'14',pk:'phb',r:'Imagem Silenciosa à vontade.',fx:{mag:['Imagem Silenciosa']}});
a('sombras',{n:'Um com as Sombras',lv:5,v:'14',pk:'phb',r:'Em penumbra ou escuridão, ação para ficar invisível até se mover ou agir.'});
a('salto',{n:'Salto Sobrenatural',lv:9,v:'14',pk:'phb',r:'Salto em você à vontade.',fx:{mag:['Salto']}});
a('repuls',{n:'Explosão Repulsiva',lv:2,v:'14',pk:'phb',rq:'Truque Rajada Mística',r:'Cada raio da Rajada Mística que acertar empurra 3 m.'});
a('escultor',{n:'Escultor da Carne',lv:7,v:'14',pk:'phb',r:'Metamorfose 1×/descanso longo com um espaço de pacto.',fx:L1('Metamorfose (invocação)')});
a('agouro',{n:'Sinal de Mau Agouro',lv:5,v:'14',pk:'phb',r:'Rogar Maldição 1×/descanso longo com um espaço de pacto.',fx:L1('Rogar Maldição (invocação)')});
a('ladrao',{n:'Ladrão dos Cinco Destinos',lv:2,v:'14',pk:'phb',r:'Perdição 1×/descanso longo com um espaço de pacto.',fx:L1('Perdição (invocação)')});
a('lamsed',{n:'Lâmina Sedenta',lv:5,v:'14',pk:'phb',pacto:'lamina',r:'Ataca duas vezes com a arma do pacto na ação de Ataque.',fx:{nota:'Lâmina Sedenta: 2 ataques com a arma do pacto'}});
a('reinos',{n:'Visões de Reinos Distantes',lv:15,v:'14',pk:'phb',r:'Olho Arcano à vontade.',fx:{mag:['Olho Arcano']}});
a('vozmestre',{n:'Voz do Mestre das Correntes',lv:2,v:'14',pk:'phb',pacto:'corrente',r:'Comunica-se telepaticamente com o familiar e usa os sentidos dele a qualquer distância no mesmo plano; fala pela voz dele.'});
a('sussturb',{n:'Sussurros do Túmulo',lv:9,v:'14',pk:'phb',r:'Falar com os Mortos à vontade.',fx:{mag:['Falar com os Mortos']}});
a('bruxavis',{n:'Visão de Bruxa',lv:15,v:'14',pk:'phb',r:'Vê a forma verdadeira de transmorfos e ilusões a até 9 m.',fx:{sent:'Visão de Bruxa 9 m'}});
/* ---------- Xanathar (2014) ---------- */
a('lua',{n:'Aspecto da Lua',lv:2,v:'14',pk:'xge',pacto:'tomo',r:'Não precisa dormir nem pode ser posto para dormir por magia; descansa com atividades leves.'});
a('moscas',{n:'Manto de Moscas',lv:5,v:'14',pk:'xge',r:'Ação bônus: aura de 1,5 m com vantagem em Intimidação, desvantagem nos outros testes de CAR e CAR veneno em quem começar nela. 1×/descanso curto.',fx:{rs:{n:'Manto de Moscas',max:1,rest:'curto'}}});
a('golpe',{n:'Golpe Sobrenatural',lv:5,v:'14',pk:'xge',pacto:'lamina',r:'Ao acertar com a arma do pacto, gaste um espaço de pacto: +1d8 + 1d8 por círculo de energia e derruba o alvo Enorme ou menor.'});
a('fantasma',{n:'Olhar Fantasmagórico',lv:7,v:'14',pk:'xge',r:'Ação: enxerga através de objetos sólidos até 9 m por 1 minuto (concentração). 1×/descanso curto.',fx:{rs:{n:'Olhar Fantasmagórico',max:1,rest:'curto'}}});
a('prof',{n:'Dádiva das Profundezas',lv:5,v:'14',pk:'xge',r:'Respira na água, nada no seu deslocamento e conjura Respirar na Água 1×/descanso longo.',fx:L1('Respirar na Água (invocação)')});
a('eternos',{n:'Dádiva dos Sempre-Vivos',lv:2,v:'14',pk:'xge',pacto:'corrente',r:'Com o familiar a até 30 m, dados de cura que você rola dão o valor máximo.'});
a('hadar',{n:'Garra de Hadar',lv:2,v:'14',pk:'xge',rq:'Truque Rajada Mística',r:'1×/turno, um raio da Rajada que acertar puxa o alvo 3 m em sua direção.'});
a('armapacto',{n:'Arma do Pacto Aprimorada',lv:2,v:'14',pk:'xge',pacto:'lamina',r:'Arma do pacto pode ser arco ou besta, serve de foco e ganha +1 no ataque e no dano se não for mágica.'});
a('letargia',{n:'Lança da Letargia',lv:2,v:'14',pk:'xge',rq:'Truque Rajada Mística',r:'1×/turno, um raio que acertar reduz o deslocamento do alvo em 3 m até o fim do seu próximo turno.'});
a('enlouq',{n:'Maleficio Enlouquecedor',lv:5,v:'14',pk:'xge',rq:'Bruxaria ou recurso que amaldiçoe',r:'Ação bônus: dano psíquico igual ao seu mod. de CAR no alvo amaldiçoado e em quem escolher a 1,5 m dele.'});
a('implacavel',{n:'Maleficio Implacável',lv:7,v:'14',pk:'xge',rq:'Bruxaria ou recurso que amaldiçoe',r:'Ação bônus: teletransporta até 9 m para perto do alvo amaldiçoado.'});
a('mortalha',{n:'Mortalha das Sombras',lv:15,v:'14',pk:'xge',r:'Invisibilidade à vontade.',fx:{mag:['Invisibilidade']}});
a('levistus',{n:'Tumba de Levistus',lv:5,v:'14',pk:'xge',r:'Reação ao sofrer dano: fica preso em gelo, ganha 10 PV temp por nível de bruxo e fica incapacitado até o fim do próximo turno. 1×/descanso curto.',fx:{rs:{n:'Tumba de Levistus',max:1,rest:'curto',roll:'tumba'}}});
a('trapaceiro',{n:'Fuga do Trapaceiro',lv:7,v:'14',pk:'xge',r:'Liberdade de Movimento em você 1×/descanso longo sem espaço.',fx:L1('Liberdade de Movimento (invocação)')});
/* ---------- Tasha (2014) ---------- */
a('vinctal',{n:'Vínculo do Talismã',lv:12,v:'14',pk:'tce',pacto:'talisma',r:'Ação: teletransporta-se para perto de quem usa seu talismã (ou ele para você). PB vezes por descanso longo.',fx:{rs:{n:'Vínculo do Talismã',max:'pb',rest:'longo'}}});
a('mentetce',{n:'Mente Sobrenatural',lv:2,v:'14',pk:'tce',r:'Vantagem nas salvaguardas de CON para manter concentração.',fx:{nota:'Mente Sobrenatural: vantagem para manter concentração'}});
a('escriba',{n:'Escriba Distante',lv:5,v:'14',pk:'tce',pacto:'tomo',r:'Até PB nomes no livro: Enviar Mensagem para eles sem espaço nem componentes.',fx:{mag:['Enviar Mensagem (nomes do livro)']}});
a('protetores',{n:'Dádiva dos Protetores',lv:9,v:'14',pk:'tce',pacto:'tomo',r:'Até PB nomes no livro: o primeiro que cair a 0 PV fica com 1 PV. 1×/descanso longo.',fx:L1('Dádiva dos Protetores')});
a('investcorr',{n:'Investidura do Mestre das Correntes',lv:2,v:'14',pk:'tce',pacto:'corrente',r:'Familiar ganha voo ou natação de 12 m, ataca com sua ação bônus, ataques mágicos, usa sua CD e você pode dar resistência a ele com a reação.'});
a('protal',{n:'Proteção do Talismã',lv:7,v:'14',pk:'tce',pacto:'talisma',r:'Quem usa o talismã soma 1d4 a uma salvaguarda falha. PB vezes por descanso longo.',fx:{rs:{n:'Proteção do Talismã',max:'pb',rest:'longo',roll:'1d4'}}});
a('reprtal',{n:'Repreensão do Talismã',lv:2,v:'14',pk:'tce',pacto:'talisma',r:'Reação quando quem usa o talismã é atacado a 9 m: PB de dano psíquico no atacante e empurra 3 m.'});
a('servidao',{n:'Servidão Imortal',lv:5,v:'14',pk:'tce',r:'Animar Mortos 1×/descanso longo sem espaço.',fx:L1('Animar Mortos (invocação)')});
/* ---------- A Bruxa-Rainha (homebrew) ---------- */
const BR={pat:'rainha'};
a('br_lobos',{n:'Os Lobos que Hecate Alimentou',lv:3,v:'*',pk:'br',...BR,pacto:'corrente',r:'Seu familiar é um cão negro de olhos amarelos com as estatísticas de Cão Infernal.'});
a('br_vassoura',{n:'Vassoura de Bruxa',lv:2,v:'*',pk:'br',...BR,r:'Vassoura que trabalha como Serviçal Invisível (sem ficar invisível); a partir do 5º, voa como Vassoura Voadora por 1 h, 1×/descanso longo.',fx:L1('Vassoura Voadora')});
a('br_olho',{n:'Olho Maligno',lv:2,v:'*',pk:'br',...BR,r:'Maldições que causam dano têm efeito extra pela face: Donzela dá desvantagem em ataques de oportunidade; Progenitora dá PV temp a um aliado igual ao dano; Velha dá desvantagem em salvaguardas contra magias.'});
a('br_sabedoria',{n:'Sabedoria Anciã',lv:3,v:'*',pk:'br',...BR,pacto:'tomo',r:'Proficiência conforme a face: Percepção (Donzela), Medicina (Progenitora) ou Intimidação (Velha).',fx:{skFace:{donzela:'perc',progenitora:'medi',velha:'inti'}}});
a('br_athame',{n:'Athame',lv:5,v:'*',pk:'br',...BR,pacto:'lamina',r:'Arma do pacto vira um punhal rúnico que serve de foco, causa +1d4 necrótico e marca o alvo; ao errar o marcado, ação bônus para 1d4 necrótico.',fx:{nota:'Athame: +1d4 necrótico na arma do pacto'}});
a('br_cova',{n:'Um Pé na Cova',lv:5,v:'*',pk:'br',...BR,r:'Animar Mortos 1×/descanso longo sem espaço, no círculo do pacto.',fx:L1('Animar Mortos (Um Pé na Cova)')});
return I})();
window.PACTOS={lamina:'Pacto da Lâmina',corrente:'Pacto da Corrente',tomo:'Pacto do Tomo',talisma:'Pacto do Talismã'};
/* quantidade de invocações por nível de bruxo */
window.INV_N=(sis,n)=>{const t=sis==='2014'?[[2,2],[5,3],[7,4],[9,5],[12,6],[15,7],[18,8]]:[[1,1],[2,3],[5,5],[7,6],[9,7],[12,8],[15,9],[18,10]];let r=0;t.forEach(([l,v])=>{if(n>=l)r=v});return r};

