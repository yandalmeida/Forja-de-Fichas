/* livros3.js */
/* Forja de Fichas — classes homebrew do Drive: Ninja e Xamã. Dados mecânicos e resumos curtos próprios. */
window.LIVROS3=(()=>{
const SHINOBI={3:[2],4:[3],5:[3],6:[3],7:[4,2],8:[4,2],9:[4,2],10:[4,3],11:[4,3],12:[4,3],13:[4,3,2],14:[4,3,2],15:[4,3,2],16:[4,3,3],17:[4,3,3],18:[4,3,3],19:[4,3,3,1],20:[4,3,3,1]};
const CLASSES={
 ninja:{n:'Ninja',d:8,sv:['des','int'],k:4,sk:['atle','acro','pres','furt','inve','intu','perc','enga'],pk:'nj',listaMag:true,
  f:[[1,'Símbolos de Clã','Linguagem secreta de gestos e ideogramas do seu clã.'],
   [1,'Esquiva Ninja','Sem armadura, soma INT à CA (CA = 10 + DES + INT). Aplicado automaticamente.'],
   [2,'Grande Salto','Salta sem corrida; distância e altura usam 2 × Força (3 × no 11º), limitadas ao deslocamento.'],
   [3,'Caminho do Ninja','Escolha do caminho.'],
   [5,'Golpe Preciso','Ataques com arma causam +1d4 (1d6 no 10º, 2d6 no 14º, 2d8 no 18º, 3d8 no 20º).'],
   [7,'Evasão','Salvaguarda de DES bem-sucedida não causa dano; falha causa metade.'],
   [11,'Grande Salto Aprimorado','Saltos usam 3 × Força.'],
   [15,'Sempre Alerta','Não pode ser surpreendido e tem vantagem contra quem ainda não agiu na primeira rodada.']],
  sub:{
   fantasma:{n:'Caminho Fantasma',f:[[3,'Energia Espectral','3 pontos (5 no 9º, 7 no 14º), voltam no descanso longo.'],[3,'Passo das Sombras','Ação bônus + 1 ponto: invisível até o fim do próximo turno (atacar ou conjurar encerra).'],[6,'Esquiva Fantasma','Ação bônus + 1 ponto: ação Esquivar.'],[9,'Passo Fantasma','O Passo das Sombras pode levá-lo ao Plano Etéreo.'],[14,'Golpe Fantasma','1 ponto: a arma atinge criaturas no Plano Etéreo.'],[17,'Visão Fantasmagórica','1 ponto: vê o invisível e o Etéreo por até 1 minuto (concentração).'],[20,'Caminho Fantasma','Passo das Sombras e Passo Fantasma duram 1 minuto (concentração).']],rs:[{n:'Energia Espectral',max:'tab:3=3,9=5,14=7',rest:'longo',nv:3}]},
   lobo:{n:'Lobo Solitário',f:[[3,'Treinamento do Lobo','Proficiência em armas marciais e armadura leve.'],[3,'Kuro Doku (Veneno Negro)','Fabrica venenos pela metade do custo; soma a proficiência à CD deles.'],[6,'Ataque Extra','Ataca duas vezes com a ação Atacar.'],[9,'Shirogane no Tsubasa','Em 7 dias e 500 po, torna uma arma +1 de prata (uma por vez).'],[14,'Kôgeki ni Katto','Ao acertar dois ataques no mesmo alvo, ataque extra como ação bônus.'],[17,'Totsugeki','Quando um inimigo erra você, faz um ataque de oportunidade contra ele.'],[20,'Hyaku Katto o Utsu','Os dados do Golpe Preciso viram d12.']]},
   shinobi:{n:'Shinobi',fx:{slotsTab:SHINOBI,slotsAttr:'int'},f:[[3,'Conjurador','Magias com INT: Amizade e Ilusão Menor, mais magias conhecidas de encantamento ou ilusão de mago ou da lista ninja. Espaços próprios (voltam no descanso longo) calculados automaticamente.'],[6,'Reflexo da Lâmina','Antes ou depois de um truque, faz um ataque com arma.'],[9,'Magia Silenciosa','Conjura sem componente verbal.'],[14,'Brilho da Lâmina','Antes ou depois de uma magia de até 2º, faz um ataque com arma.'],[17,'Duplicidade','Magia de alvo único atinge uma segunda criatura a até 9 m.'],[20,'Encantar Lâmina','Guarda uma magia de alvo único na lâmina; o próximo acerto a descarrega com vantagem ou desvantagem na salvaguarda.']]}
  }},
 mistico:{n:'Místico',d:8,sv:['int','sab'],k:2,sk:['arca','hist','intu','medi','natu','perc','reli'],pk:'mi',psi:true,
  f:[[1,'Psiônico','Talentos e disciplinas psiônicas com INT, pagas com pontos psi (aba Magias). Foco psíquico como ação bônus.'],
   [1,'Ordem Mística','Escolha da ordem.'],
   [2,'Recuperação Mística','Após gastar psi numa disciplina, ação bônus: recupera PV iguais aos pontos gastos.'],
   [2,'Telepatia','Fala telepaticamente com criaturas a 36 m.'],
   [4,'Força da Mente','Após cada descanso, troca a proficiência em salvaguarda de SAB por FOR, DES, CON ou CAR.'],
   [8,'Potência Psiônica','Uma vez por turno, +1d8 psíquico num acerto com arma (2d8 no 14º); soma INT ao dano dos talentos.'],
   [10,'Consumo de Energia','Uma vez por descanso longo, paga uma disciplina com PV (reduz também o máximo).'],
   [11,'Maestria Psiônica','Ação: 9 pontos psi especiais (11 no 15º) só para disciplinas de ação ou ação bônus.'],
   [20,'Corpo Psiônico','Resistência a corte e perfuração, imune a veneno e doença, não envelhece; ao morrer, 10+ no d20 o faz voltar.']],
  sub:{
   avatar:{n:'Ordem do Avatar',f:[[1,'Disciplinas Bônus','Duas disciplinas do Avatar a mais.'],[1,'Treinamento de Armadura','Armadura média e escudos.'],[3,'Avatar da Batalha','Aliados a 9 m: +2 na iniciativa.'],[6,'Avatar da Cura','Ao curar com disciplina, aliados a 9 m recuperam INT PV a mais.'],[14,'Avatar da Velocidade','Aliados a 9 m usam Disparada como ação bônus.']]},
   desperto:{n:'Ordem dos Despertos',f:[[1,'Disciplinas Bônus','Duas disciplinas dos Despertos a mais.'],[1,'Talento Desperto','Duas perícias entre Adestrar Animais, Enganação, Intuição, Intimidação, Investigação, Percepção e Persuasão.'],[3,'Investigação Psíquica','10 minutos segurando um objeto: vê quem o tocou e o que houve por perto; deixa um sensor por 24 h.'],[6,'Onda Psiônica','Gasta o foco: desvantagem na salvaguarda contra sua disciplina ou talento.'],[14,'Forma Espectral','Ação: 10 minutos com resistência a todo dano e atravessando objetos.']],rs:[{n:'Investigação Psíquica',max:1,rest:'curto',nv:3},{n:'Onda Psiônica',max:1,rest:'curto',nv:6},{n:'Forma Espectral',max:1,rest:'longo',nv:14}]},
   imortal:{n:'Ordem do Imortal',fx:{pv:[1],ca:'con',caNv:1},f:[[1,'Disciplinas Bônus','Duas disciplinas do Imortal a mais.'],[1,'Durabilidade Imortal','+1 PV por nível; sem armadura e escudo, CA = 10 + DES + CON (aplicado automaticamente).'],[3,'Resiliência Psiônica','No início do turno ganha PV temporários iguais à INT.'],[6,'Aumento de Saúde','Gasta o foco: reação para reduzir um dano à metade.'],[14,'Vontade Imortal','Com 0 PV no fim do turno, 5 psi para recuperar nível + CON.']],rs:[{n:'Aumento de Saúde',max:1,rest:'curto',nv:6}]},
   nomade:{n:'Ordem do Nômade',f:[[1,'Disciplinas Bônus','Duas disciplinas do Nômade a mais.'],[1,'Conhecimento Ampliado','A cada descanso longo, duas proficiências temporárias (perícias, ferramentas ou idiomas).'],[3,'Memória de Mil Passos','Reação ao ser atingido: volta para onde estava e o ataque erra.'],[6,'Teletransporte Superior','+3 m em teleportes psiônicos.'],[14,'Viagem sem Esforço','Uma vez por turno, troca até 9 m de movimento por teleporte.']],rs:[{n:'Memória de Mil Passos',max:1,rest:'curto',nv:3}]},
   lamina:{n:'Ordem da Lâmina Mental',semBonus:true,f:[[1,'Treinamento Marcial','Armadura média e armas marciais.'],[1,'Lâmina Mental','Ação bônus: lâminas psíquicas nos punhos (1d8 psíquico, leve e acuidade); ação bônus para +2 na CA.'],[3,'Aprimorar Lâmina','2/5/7 psi: +1/+2/+4 no ataque e dano das lâminas por 10 minutos.'],[6,'Lâmina Consumidora','Matar com a lâmina devolve 2 psi.'],[14,'Lâmina Fantasma','Ação: ataque com a lâmina tratando a CA do alvo como 10.']]},
   wujen:{n:'Ordem do Wu Jen',f:[[1,'Disciplinas Bônus','Duas disciplinas do Wu Jen a mais.'],[1,'Estudo do Eremita','Duas perícias entre Adestrar Animais, Arcanismo, História, Intuição, Medicina, Natureza, Percepção, Religião e Sobrevivência.'],[3,'Atenuação Elementar','1 psi: a disciplina ignora a resistência do alvo.'],[6,'Arcano Amador','Três magias de 1º a 3º; cria espaços com psi (2/3/5/6/7 por círculo).'],[14,'Domínio Elemental','2 psi, reação: imunidade a um tipo de dano a que resiste.']]}
  }},
 xama:{n:'Xamã',d:8,sv:['sab','car'],k:2,sk:['ades','intu','medi','natu','perc','reli','sobr'],pk:'xm',cast:'full',ca:'sab',
  f:[[1,'Conjuração','Magias de xamã usando Sabedoria (magias conhecidas), com foco druídico.'],
   [1,'Ritualista','Conjura magias de xamã como ritual.'],
   [1,'Sentido Espiritual','Ação: percebe mortos-vivos e elementais a 18 m e mortes recentes na área.'],
   [2,'Guia Espiritual','Convoca um espírito animal (urso, lobo, coiote, águia, coruja ou serpente) com bônus conforme a forma.'],
   [2,'Bênção Espiritual','O espírito recebe duas bênçãos (perspicaz, protetor, vigilante, guardião e outras).'],
   [3,'Chamado para o Vidente','Escolha do arquétipo.'],
   [7,'Bênção Espiritual Adicional','Mais uma bênção para o espírito (e outra no 15º).'],
   [10,'Defesa Espiritual','Vantagem contra encantado e amedrontado.'],
   [15,'Bênção Espiritual Adicional','Quarta bênção para o espírito.'],
   [17,'Um com os Espíritos','Você ganha os benefícios da forma do espírito animal.'],
   [20,'Visão Espiritual','Sempre sob o efeito de Visão da Verdade.']],
  sub:{
   perdao:{n:'Vidente do Perdão',f:[[3,'Truque Adicional','Mais um truque de xamã.'],[3,'Disparo de Vozes','Ação: um alvo a 18 m faz salvaguarda de SAB ou fica encantado ou amedrontado por 1 hora.'],[6,'Espírito de Sacrifício','Ao conjurar uma magia, cura uma criatura a 18 m em PV iguais ao círculo da magia.'],[14,'Palavras Ecoadas','Dispensa o espírito para distribuir cura igual aos PV máximos dele.']],rs:[{n:'Disparo de Vozes',max:'mod:sab',rest:'longo',nv:3},{n:'Palavras Ecoadas',max:1,rest:'longo',nv:14}]},
   vinganca:{n:'Vidente da Vingança',f:[[3,'Proficiência Bônus','Armas marciais.'],[3,'Raiva Espiritual','Ao acertar corpo a corpo, gasta um espaço: +1d8 psíquico (+1d8 por círculo acima do 1º, máx. 5d8).'],[6,'Investida Espiritual','Ataca duas vezes com a ação Atacar.'],[14,'Escudo Espiritual','Dispensa o espírito: por 1 minuto, cada acerto dá PV temporários (SAB + CON).']],rs:[{n:'Raiva Espiritual (1º)',max:0,roll:'1d8',nv:3}]}
  }}
};
const KNOWN={xama:[4,5,6,7,8,9,10,11,12,12,12,12,13,13,14,14,15,15,15,15],ninja:[0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13]};
/* Magias da lista ninja (Shinobi) */
const MAG=[
['Obscurecer Faces',1,'Ilu','n','Ação','Pessoal ou toque','1 hora','C','SAB','O rosto do alvo fica indistinto; só quem procura especificamente faz a salvaguarda. +2 alvos por círculo acima.','nj'],
['Rastros Falsos',1,'Ilu','n','Ação','Pessoal','Enquanto concentrar','C','','Seus rastros parecem de um animal comum à escolha. +1 pessoa por círculo acima.','nj'],
['Encontrar Direção',1,'Enc','n','Ação','Pessoal','1 hora','CR','','Sabe onde fica o norte e encerra efeitos de desorientação.','nj'],
['Distração',1,'Ilu','n','Ação','18 m','Instantânea','','INT','Ilusão rápida, visual ou sonora, que engana quem falhar.','nj'],
['Detectar Vida',1,'Ilu','n','Ação','Pessoal','10 minutos','C','','Sente criaturas vivas a 9 m através da maioria das barreiras.','nj'],
['Sombras Profundas',2,'Tra','n','10 minutos','Pessoal (18 m)','1 hora','CR','SAB','Escurece aos poucos o ambiente sem que percebam. +9 m por círculo acima do 2º.','nj'],
['Pés de Pluma',2,'Tra','n','Ação','Pessoal','1 minuto','C','','Vantagem em Furtividade, não deixa rastros nem ativa placas de pressão; no 4º anda sobre a água.','nj'],
['Envelhecer até Destruir',3,'Tra','n','10 minutos','Toque','Instantânea','R','','Envelhece 100 anos o interior de um objeto não mágico.','nj'],
['Forma de Sombras',4,'Con','n','1 hora','Pessoal ou toque','8 horas','C','','Cria uma cópia sua de sombras que você controla e que luta com as suas armas.','nj']
];
/* Lista de magias do xamã (nomes do catálogo) */
const XAMA=['Luzes Dançantes','Orientação','Luz','Mão Mágica','Consertar','Mensagem','Prestidigitação','Bordão Místico','Toque Arrepiante','Chicote de Espinhos',
 'Perdição','Bênção','Curar Ferimentos','Detectar Magia','Sussurros Dissonantes','Constrição','Bom Fruto','Raio Guiador','Palavra Curativa','Infligir Ferimentos','Falar com Animais','Riso Histérico','Onda Trovejante',
 'Augúrio','Aprimorar Atributo','Lufada de Vento','Imobilizar Pessoa','Restauração Menor','Arma Mágica','Ver o Invisível','Silêncio','Crescer Espinhos','Arma Espiritual',
 'Remover Maldição','Convocar Relâmpagos','Clarividência','Conjurar Animais','Dissipar Magia','Revivificar','Falar com os Mortos','Falar com Plantas','Guardiões Espirituais',
 'Banimento','Conjurar Seres da Floresta','Conjurar Elementais Menores','Adivinhação','Inseto Gigante','Vinha Agarradora','Invisibilidade Maior',
 'Despertar','Comunhão com a Natureza','Conjurar Elemental','Restauração Maior','Praga de Insetos','Lenda','Curar Ferimentos em Massa','Aliança Planar','Reviver os Mortos','Vidência',
 'Conjurar Fada','Proibição','Visão da Verdade','Muralha de Espinhos','Etereidade','Viagem Planar','Regenerar','Símbolo','Controlar o Clima','Terremoto','Explosão Solar','Tsunami','Presciência','Tempestade da Vingança','Ressurreição Verdadeira'];
window.SUBNV_X={mistico:1};
return{CLASSES,KNOWN,MAG,XAMA};
})();

