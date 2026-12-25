/* warcraft.js */
/* Forja de Fichas — World of Warcraft: magias, itens mágicos e invocações (pacote ww24). Regras em palavras próprias.
   Subclasses, espécies e talentos do mesmo livro estão em conteudo.js. O que cada magia faz na mesa: mod/ficha/222.
   Magia: [nome, nome em inglês, círculo, escola, classes, tempo, alcance, duração, C concentração, efeito, resumo, só da subclasse].
   Componentes e descrição ficam em magtxt.js, que o site baixa depois. */
window.WARCRAFT=(()=>{
const MORTE='ww24_ebano',DEMONIO='ww24_demonios';
const L=[
/* ---------- Cavaleiro da morte ---------- */
['Tempestade de Ossos','Bonestorm',5,'Abj','p','Ação','Pessoal','Instantânea','','CON 4d8 necrótico','Você recupera 4d6 PV e quem está a até 3 m faz CON: 4d8 necrótico, ou metade.',MORTE],
['Correntes de Gelo','Chains of Ice',1,'Evo','p','Ação','9 m','Instantânea','','DES 1d10 frio +1d10','DES: 1d10 de frio e deslocamento pela metade até o fim do próximo turno do alvo; metade do dano se passar.',MORTE],
['Morte e Decomposição','Death and Decay',2,'Nec','p','Ação','18 m','Instantânea','','SAB 2d6 necrótico','Esfera de 6 m: SAB ou 2d6 necrótico e fica amaldiçoado; seus acertos nele causam +1d6 necrótico até o fim do seu próximo turno.',MORTE],
['Garra da Morte','Death Grip',1,'Abj','p','Ação bônus','9 m','Instantânea','','FOR','FOR ou o alvo é puxado em linha reta até ficar a 1,5 m de você.',MORTE],
['Foice Gélida','Frostscythe',2,'Evo','p','Ação','Pessoal','Instantânea','','CON 3d8 frio +1d8','Cone de 6 m: CON ou 3d8 de frio e −3 m de deslocamento por 1 minuto; metade do dano se passar.',MORTE],
['Golpe Sanguessuga','Leeching Strike',3,'Nec','p','Ação bônus','Pessoal','Instantânea','','AUTO 3d8 necrótico +1d8','Logo após acertar corpo a corpo: +3d8 necrótico, e você recupera 3d4 PV.',MORTE],
['Inverno Implacável','Remorseless Winter',3,'Evo','p','Ação','Pessoal','Instantânea','','CON 6d6 frio +1d6','Criaturas escolhidas a até 9 m: CON, 6d6 de frio ou metade. Passando ou não, o deslocamento vira 3 m até o fim do próximo turno delas.',MORTE],
['Golpe da Runa','Rune Strike',1,'Evo','p','Ação bônus','Pessoal','Instantânea','','AUTO 2d8 necrótico +1d8','Logo após acertar corpo a corpo: +2d8 necrótico (+1d8 contra celestiais).',MORTE],
['Golpe do Flagelo','Scourge Strike',1,'Nec','p','Ação bônus','Pessoal','1 minuto','','AUTO 2d6 necrótico +1d6','Logo após acertar corpo a corpo: +2d6 necrótico, e CON ou envenenado por 1 minuto (repete no fim de cada turno).',MORTE],
['Sangue Vampírico','Vampiric Blood',1,'Nec','p','Ação','Pessoal','1 minuto','C','','Seu máximo de PV sobe 10, e toda cura que você recebe ganha +1d6.',MORTE],
/* ---------- Caçador de demônios ---------- */
['Nova do Caos','Chaos Nova',4,'Evo','r','Ação','Pessoal','Instantânea','','SAB 2d6 energia','Criaturas escolhidas a até 6 m sofrem 2d6 de energia, passando ou não, e fazem SAB ou ficam atordoadas até o fim do seu próximo turno.',DEMONIO],
['Estrela em Colapso','Collapsing Star',4,'Evo','r','Ação','18 m','Instantânea','','CON 4d12 energia','Esfera de 6 m: criaturas escolhidas fazem CON, 4d12 de energia ou metade.',DEMONIO],
['Consumir Alma','Consume Soul',1,'Nec','r','Ação','18 m','Instantânea','','CON 4d4 energia +1d4','CON: 4d4 de energia, e você ganha metade em PV temporários; metade do dano se passar.',DEMONIO],
['Espinhos Demoníacos','Demon Spikes',3,'Tra','r','Ação bônus','Pessoal','1 minuto','','','+2 na CA; quem acertar você corpo a corpo a até 1,5 m sofre 10 perfurante.',DEMONIO],
['Raio Ocular','Eye Beam',2,'Evo','r','Ação','Pessoal','1 minuto','C','DES 3d6 energia +1d6','Cone de 4,5 m: DES, 3d6 de energia ou metade. Repete com a ação nos turnos seguintes.',DEMONIO],
['Ímpeto Vil','Fel Rush',1,'Tra','r','Ação','Pessoal','Instantânea','','DES 2d6 fogo +1d6','Até o fim do turno, +9 m de deslocamento sem ataques de oportunidade; quem você passar a 1,5 m faz DES: 2d6 de fogo ou metade.',DEMONIO],
['Marca Ígnea','Fiery Brand',2,'Evo','r','Ação','9 m','1 minuto','','SAB 3d10 fogo','SAB: 3d10 de fogo e fica marcado; você resiste a todo dano dele. Metade se passar; repete no fim de cada turno.',DEMONIO],
['Golpe Infernal','Infernal Strike',1,'Evo','r','Ação','Pessoal','Instantânea','','DES 2d6 fogo +1d6','Salta até 9 m sem ataques de oportunidade; quem está a 3 m do pouso faz DES: 2d6 de fogo e desvantagem para atacar outros, ou metade.',DEMONIO],
['Metamorfose','Metamorphosis',3,'Tra','r','Ação bônus','Pessoal','1 minuto','','','Gasta um fragmento de alma. Devorador: 1 e 2 no dano de energia viram 3. Devastação: +1d6 de fogo corpo a corpo. Vingança: +2 na CA e +5 PV.',DEMONIO],
['Sigilo das Correntes','Sigil of Chains',5,'Con','r','Ação','27 m','1 rodada','','DES 5d6 energia','Esfera de 6 m: DES ou 5d6 de energia, puxado 3 m para o centro e contido até o fim do seu próximo turno. Se passar, metade e −3 m.',DEMONIO],
['Sigilo de Chamas','Sigil of Flame',2,'Evo','r','Ação','27 m','Instantânea','','CON 2d8 fogo +1d8','CON: 2d8 de fogo ou metade. No começo do próximo turno do alvo, ele e quem estiver a 3 m fazem CON ou sofrem 1d8.',DEMONIO],
['Ceifar Almas','Soul Reap',3,'Nec','r','Ação','18 m','Instantânea','','ATQ 6d6 energia +1d6','Ataque mágico que ignora meia cobertura e três quartos: 6d6 de energia; cada 6 rola mais um dado (até o seu modificador).',DEMONIO],
['Arremessar Glaive','Throw Glaive',1,'Evo','r','Ação','18 m','Instantânea','','ATQ 1d8+1d8 cortante e fogo','Ataque mágico: 1d8 cortante + 1d8 de fogo. Ricocheteia para outro alvo a 9 m, uma vez por círculo do espaço.',DEMONIO],
/* ---------- Druida ---------- */
['Caçada Feral','Feral Prowl',2,'Tra','d','Ação bônus','Pessoal','1 minuto','','','Assume a Forma Selvagem sem gastar uso e fica invisível; acaba ao atacar, causar dano, conjurar ou voltar à forma natural.'],
['Revigorar a Mana','Innervate',5,'Tra','d','Ação','9 m','Instantânea','','','Uma criatura ganha um espaço de 4º círculo até gastar ou até o descanso longo; você recupera um uso de Forma Selvagem.'],
['Fogo Lunar','Moonfire',1,'Evo','d','Ação bônus','18 m','1 rodada','','DES 2d8 radiante +1d8','DES ou 2d8 radiante, brilha, não fica invisível e sofre mais 1d8 no fim do próximo turno; metade se passar.'],
['Rebrotar','Regrowth',3,'Abj','d','Ação','36 m','1 minuto','C','CURA 3d8','Cura 3d8 e mais 1d8 no começo de cada turno seu, até somar 24 PV.'],
['Rugido de Ursoc','Roar of Ursoc',2,'Tra','d','Ação bônus','Pessoal','1 rodada','','','Assume a Forma Selvagem sem gastar uso; quem começa o turno a 1,5 m de você tem desvantagem para atacar outros até o seu próximo turno.'],
['Chuva de Estrelas','Starfall',4,'Evo','d','Ação','36 m','1 rodada','','DES 7d8 radiante','Cilindro de 9 m de raio: DES, 7d8 radiante ou metade. Até o seu próximo turno, quem entra ou termina o turno ali sofre o seu nível de druida.'],
['Tranquilidade','Tranquility',6,'Abj','d','Ação','Pessoal','1 minuto','C','','A até 18 m, criaturas escolhidas resistem a concussão, cortante e perfurante; com a ação bônus, cada aliado ali recupera 2d8 + modificador.'],
['Árvore da Vida','Tree of Life',8,'Tra','d','Ação bônus','Pessoal','1 minuto','','','Vira uma árvore Grande: +2 na CA, 10 PV temporários, imune a paralisado e contido, CD +1, vantagem nos ataques de magia de druida e +1d8 nas curas.'],
['Cólera','Wrath',0,'Evo','d','Ação','18 m','Instantânea','','ATQ 1d8 elétrico','Ataque mágico: 1d8 elétrico e −3 m de deslocamento até o fim do seu próximo turno.'],
/* ---------- Conjurador dracônico (feiticeiro) ---------- */
['Golpe Lazúli','Azure Strike',1,'Evo','f','Ação','18 m','1 rodada','','ATQ 2d6 energia +1d6','Até dois alvos a 9 m um do outro, um ataque para cada: 2d6 de energia e −3 m até o fim do próximo turno deles.'],
['Sopro das Eras','Breath of Eons',4,'Abj','f','Ação','Pessoal','1 minuto','C','','Voo de 18 m sem ataques de oportunidade; quem você passa a 1,5 m fica amaldiçoado: +1d10 de energia no próximo dano.'],
['Varredura Lazúli','Azure Sweep',6,'Evo','f','Ação','Pessoal','1 minuto','','CON 7d8 energia','Criaturas escolhidas a até 9 m: CON ou 7d8 de energia e −6 m de deslocamento pela duração; metade do dano se passar.'],
['Escamas Ardentes','Blistering Scales',3,'Tra','f','Ação bônus','9 m','1 minuto','C','','Cinco escamas numa criatura voluntária: +1 na CA; cada acerto corpo a corpo nela explode uma e causa 1d8 de fogo no atacante.'],
['Sopro Onírico','Dream Breath',2,'Abj','f','Ação','Pessoal','Instantânea','','CURA 2d6 +2d6','Cone de 4,5 m: cada criatura escolhida recupera 2d6 PV.'],
['Voo Onírico','Dream Flight',5,'Abj','f','Ação','Pessoal','1 minuto','C','','Voo de 18 m sem ataques de oportunidade; quem você passa a 1,5 m pode recuperar 5d4 PV, uma vez por turno cada.'],
['Poder de Ébano','Ebon Might',1,'Tra','f','Ação','Pessoal','Instantânea','','','Criaturas escolhidas a até 3 m causam +1d4 de energia nos acertos até o fim do seu próximo turno.'],
['Tempestade de Brasas','Emberstorm',4,'Evo','f','Ação','18 m','Instantânea','','CON 6d8 fogo +1d8','Esfera de 6 m: CON, 6d8 de fogo ou metade. Todos ali pegam fogo: 1d8 no começo de cada turno.'],
['Flor de Esmeralda','Emerald Blossom',3,'Con','f','Ação bônus','18 m','1 minuto','C','','Uma flor cura 5 PV dos aliados a até 3 m dela no fim de cada turno seu, até somar 20 PV.'],
['Erupção Flamejante','Eruption',2,'Evo','f','Ação','18 m','Instantânea','','DES 3d8 fogo +1d8','Esfera de 6 m: DES, 3d8 de fogo ou metade; o chão vira terreno difícil até o fim do seu próximo turno.'],
['Devastar','Lay Waste',7,'Evo','f','Ação','Pessoal','Instantânea','','DES 12d6 fogo','Linha de 36 m × 3 m: DES, 12d6 de fogo ou metade. Depois, você se teletransporta para o fim da linha.'],
['Chama Viva','Living Flame',1,'Evo','f','Ação','18 m','Instantânea','','ATQ 2d8 fogo','Escolha: curar 2d6 PV, ou ataque mágico de 2d8 de fogo. Mais um alvo a cada dois círculos acima do 1º.'],
['Resgate','Rescue',5,'Con','f','Ação bônus','36 m','Instantânea','','','Você se teletransporta até 36 m; uma criatura voluntária a 18 m de onde você saiu aparece a 1,5 m de você.'],
['Estrela Estilhaçante','Shattering Star',5,'Evo','f','Ação','27 m','Instantânea','','ATQ 10d8 energia +1d8','Ataque mágico: 10d8 de energia e −2 na CA até o começo do seu próximo turno.'],
['Dilatação Temporal','Time Dilation',4,'Abj','f','Reação','18 m','Instantânea','','','Reação quando você ou alguém a 18 m sofre dano: reduz 4d8; depois, o alvo perde 1d8 PV no fim de cada turno, até somar outros 4d8.'],
['Insurreição','Upheaval',4,'Evo','f','Ação','27 m','Instantânea','','DES 1d12+3d8 concussão e fogo +1d12','Cilindro de 6 m de raio e 3 m de altura: DES ou 1d12 de concussão + 3d8 de fogo, jogado para cima e cai; metade se passar. Terreno difícil.'],
/* ---------- Caçador (patrulheiro) ---------- */
['Armadilha Explosiva','Explosive Trap',5,'Evo','r','Ação','18 m','1 minuto','C','','Armadilha invisível: quando alguém chega a 1,5 m, explode em 6 m. DES ou 8d6 de fogo e empurrado 6 m.'],
['Armadilha Congelante','Freezing Trap',1,'Evo','r','Ação','18 m','1 minuto','C','','Armadilha invisível: quem chega a 1,5 m faz CON ou fica contido por 1 minuto, até sofrer dano.'],
['Picada da Serpente','Serpent Sting',3,'Nec','r','Ação bônus','Pessoal','1 minuto','','AUTO 4d6 veneno','Logo após acertar com arma: +4d6 de veneno e envenenado; no fim de cada turno, CON ou mais 2d6. Passar encerra.'],
/* ---------- Mago ---------- */
['Combustão','Combustion',6,'Evo','m','Ação','Pessoal','1 minuto','','','Em chamas: imune a fogo e vantagem nos ataques de magia; no fim de cada turno seu, criaturas escolhidas a 1,5 m sofrem 3d8 de fogo.'],
['Rajada de Estilhaços','Flurry',3,'Evo','m','Ação','36 m','Instantânea','','ATQ 3d6 frio','Três estilhaços de gelo, um ataque para cada: 3d6 de frio; um crítico deixa contido até o fim do seu próximo turno.'],
['Nova Congelante','Frost Nova',1,'Evo','m','Ação','Pessoal','Instantânea','','CON 2d6 frio +1d6','Criaturas escolhidas a até 4,5 m: CON ou 2d6 de frio e contidas até o fim do seu próximo turno; metade do dano se passar.'],
/* ---------- Paladino ---------- */
['Consagração','Consecration',2,'Evo','p','Ação','Pessoal','1 minuto','C','','A até 4,5 m, criaturas escolhidas sofrem 1d8 radiante ao começar o turno; terreno difícil para corruptores e mortos-vivos.'],
['Prece Guiada','Guided Prayer',3,'Evo','p','Reação','Pessoal','Instantânea','','CURA 8d4+mod','Reação ao ficar sangrando, ou ao sofrer dano sangrando: recupera 8d4 + modificador e tem vantagem no próximo ataque.'],
['Escudo Divino','Divine Shield',4,'Abj','p','Reação','Pessoal','1 rodada','','','Reação ao sofrer dano: imune a todo dano, inclusive esse, até o começo do seu próximo turno; nada o empurra nem o deixa lento.'],
/* ---------- Sacerdote (clérigo) ---------- */
['Apoteose','Apotheosis',9,'Tra','c','Ação bônus','Pessoal','1 minuto','','','Forma angelical: voo de 27 m, resistência a dano físico e radiante; curas e magias radiantes contam como 2 círculos acima.'],
['Nova Sagrada','Holy Nova',4,'Evo','c','Ação','Pessoal','Instantânea','','CON 5d6 radiante +1d6','A até 9 m: criaturas escolhidas fazem CON, 5d6 radiante ou metade; as outras recuperam 3d6 PV.'],
['Oração da Recomposição','Prayer of Mending',3,'Abj','c','Ação','18 m','1 minuto','','','Proteção numa criatura: ao sofrer dano, recupera 1d8 + modificador e a proteção pula para outro aliado a 9 m. Cinco curas ao todo.'],
['Horror Psíquico','Psychic Horror',4,'Enc','c','Ação','9 m','Instantânea','','SAB 2d10 psíquico +1d10','SAB ou 2d10 psíquico, amedrontado por 1 minuto e atordoado até o fim do seu próximo turno; metade do dano se passar.'],
['Palavra Sombria: Dor','Shadow Word: Pain',1,'Nec','c','Ação','18 m','1 minuto','','SAB 1d10+mod psíquico +1d10','SAB ou 1d10 + modificador psíquico e, por 1 minuto, 1d10 no começo de cada turno (repete no fim); metade se passar.'],
['Erupção do Vazio','Void Eruption',5,'Nec','c','Ação bônus','36 m','1 minuto','C','CON 5d6 necrótico','Esfera de 6 m: CON, 5d6 necrótico ou metade. Pela duração, ação bônus: raio de 2d6 + modificador a 18 m; invisível na penumbra ou no escuro.'],
/* ---------- Bruxo ---------- */
['Maldição da Agonia','Curse of Agony',2,'Nec','k','Ação','9 m','1 minuto','','CON 1d4 psíquico','CON: sofre 1d4 psíquico, passando ou não. Se falhar, continua e o dado cresce a cada falha (d6, d8, d10, d12).'],
['Mão de Gul’dan','Hand of Gul’dan',3,'Con','k','Ação','36 m','1 minuto','C','DES 2d8+2d8 fogo e necrótico','Esfera de 6 m: DES, 2d8 de fogo + 2d8 necrótico ou metade. Quem entra ou termina o turno ali: DES, 1d8 + 1d8 ou metade.'],
['Chuva de Fogo Vil','Rain of Fire',3,'Evo','k','Ação','36 m','1 minuto','C','DES 3d8 fogo +1d8','Cilindro de 6 m de raio, que você move 18 m com a ação: DES, 3d8 de fogo ou metade. Seus ataques mágicos em quem está ali têm vantagem e +1d6 necrótico.'],
];
/* itens mágicos (mesmo formato de LIVROS.ITM) */
const I2='incomum',RA='raro',MR='muito raro',LE='lendário',AR='artefato';
const sv=(id,n,s,max)=>({id,n,ac:'ac',ef:'sv',max,rest:'longo',sv:s});
const ITM={
 ww_crematoria:{n:'Crematória (Ashbringer)',rar:AR,sint:1,arma:3,r:'+3; +1d10 de fogo (3d10 contra mortos-vivos). Só para paladinos; espada grande. Estado verdadeiro: ao derrubar alguém, a explosão de cinzas cega (CON CD 18) quem você escolher a 3 m. Corrompido: ao derrubar alguém, 20 PV temporários.',pw:[sv('wwcinzas','Rastro de Cinzas',{at:'con',cd:18,cond:['cego'],n:1})]},
 ww_pena:{n:'Pena de Aviana',rar:LE,sint:1,fx:{voo:24},r:'Ação de Magia: asas de luz com voo de 24 m, até encerrar. Ataques de oportunidade contra você, ao sair voando, têm desvantagem; se cair, desce devagar.'},
 ww_coroa_ogro:{n:'Coroa do Rei Ogro',rar:MR,sint:1,pw:[{id:'wwarroto',n:'Arroto real',ac:'ac',ef:'sv',sv:{at:'for',cd:17,cond:['caido'],m:{emp:1,mt:6}}}],r:'Ação de Magia: cone de 6 m, FOR CD 17 ou empurrado 6 m e caído. Amaldiçoada: muita fome e nenhum modo à mesa, até Remover Maldição.'},
 ww_defias:{n:'Couro dos Défias',rar:RA,r:'Armadura de couro. Vantagem em Furtividade para se esconder atrás de pedra; conjura Mesclar-se às Rochas 1×/dia.'},
 ww_martelo:{n:'Martelo da Perdição (Doomhammer)',rar:AR,sint:1,arma:3,r:'+3; +1d8 elétrico. Só para bárbaros; martelo de guerra. Em fúria: deslocamento dobrado e mais um ataque por turno. Anda sobre lava sem dano. Reação: zera o dano elétrico de alguém a 18 m. Andar no Vento 1×/dia.'},
 ww_mochila_jato:{n:'Mochila a Jato Goblin Experimental',rar:RA,sint:1,fx:{voo:18},r:'Ação de Magia: voo de 18 m por 1 hora, ou até desligar. Depois, espera 1d12 horas para usar de novo.'},
 ww_pantera:{n:'Estatueta de Pantera de Joia',rar:RA,r:'Vira uma pantera Grande com voo de 9 m, que serve de montaria, por até 12 horas. De novo só depois de 2 dias.'},
 ww_frasco_titas:{n:'Frasco dos Titãs',rar:MR,uso:'30',r:'Por 1 hora, o máximo e os PV atuais sobem 30.'},
 ww_gelida:{n:'Gélida Lamento (Frostmourne)',rar:AR,sint:1,arma:3,r:'+3; +2d12 de frio; espada grande. Quem ela mata perde a alma e não volta à vida enquanto ela existir. Você vira morto-vivo, Neutro e Mau, e o Lich Rei vê por você. Paladino: aliados na aura são imunes a frio, e mortos-vivos escolhidos nela atacam e resistem com vantagem.'},
 ww_cabos:{n:'Cabos de Ligação Goblins',rar:I2,r:'Ação de Magia num morto há até 1 minuto: INT (Arcanismo) CD 15 com ferramentas de funileiro. Passou: volta com 1 PV. Falhou: você sofre 2d6 elétrico. 1×/dia.'},
 ww_pedra_lar:{n:'Pedra do Regresso',rar:I2,r:'Teletransporta você, em 1 minuto, para a estalagem que gravou nela. Pede sintonização, mas não conta no limite.'},
 ww_elmo:{n:'Elmo da Dominação',rar:AR,sint:1,cargas:8,r:'Ao sintonizar, CAR CD 18: quem falha é tomado pelo Lich Rei; quem passa sofre 10d6 psíquico. Visão verdadeira de 36 m e comando sobre a Praga (CD 20, 1×/dia). Cargas (CD 18): Animar Mortos 1, Falar com os Mortos 1, Clarividência 2, Sonho 4, Telepatia 5, Palavra de Retorno 5. Recupera 1d4 + 4 por dia.'},
 ww_julgamento:{n:'Armadura do Julgamento',rar:LE,r:'Armadura de placas. Detectar o Bem e o Mal e Proteção contra o Bem e o Mal sempre ativas, sem concentração. Paladino: a proteção vale para quem você escolher na sua aura.'},
 ww_cajado_teia:{n:'Cajado Vital do Covil da Teia',rar:LE,sint:1,cargas:8,pw:[{id:'wwseda',n:'Seda vampírica',ac:'bo',ef:'sv',sv:{at:'con',cd:18,dano:'4d10',tipo:'necrótico',metade:1}}],r:'Escala paredes e tetos e ignora teias. 1 carga: Teia (CD 18). Ação bônus e 1 carga: alguém na sua Teia faz CON CD 18 ou sofre 4d10 necrótico, metade se passar; você recupera metade do dano. Recupera 1d6 + 2 por dia.'},
 ww_noggen:{n:'Elixir de Noggenfogger',rar:RA,r:'Role 1d6. 1–2: aparência de esqueleto por 1d4 horas, sem precisar respirar. 3–4: fica Reduzido por 1d4 horas. 5–6: por 10 minutos, cai devagar e sem dano.'},
 ww_filosofal:{n:'Pedra Filosofal',rar:MR,sint:1,r:'Só serve ao alquimista que a criou. É foco de magia, transforma em 1 hora materiais de um tipo em outro do mesmo valor, deixa rolar duas vezes o efeito das poções que você bebe e dobra a duração delas.'},
 ww_mana1:{n:'Poção de Mana',rar:'comum',r:'Recupera um espaço de magia de 1º círculo.'},
 ww_mana3:{n:'Poção de Mana Maior',rar:I2,r:'Recupera um espaço de magia de até 3º círculo.'},
 ww_mana5:{n:'Poção de Mana Superior',rar:RA,r:'Recupera um espaço de magia de até 5º círculo.'},
 ww_rejuv1:{n:'Poção de Rejuvenescimento',rar:I2,uso:'3d4+3',r:'Recupera 3d4 + 3 PV e um espaço de 1º círculo.'},
 ww_rejuv3:{n:'Poção de Rejuvenescimento Maior',rar:RA,uso:'6d4+6',r:'Recupera 6d4 + 6 PV e um espaço de até 3º círculo.'},
 ww_rejuv5:{n:'Poção de Rejuvenescimento Superior',rar:MR,uso:'9d4+9',r:'Recupera 9d4 + 9 PV e um espaço de até 5º círculo.'},
 ww_sonambulo:{n:'Bastão do Sonâmbulo',rar:MR,r:'1×/dia: Dominar Monstro (CD 17) por até 8 horas. Quem não dorme ou é imune a exaustão passa sozinho, e o alvo não se lembra de nada depois.'},
 ww_presa:{n:'Presa Sombria (Shadowfang)',rar:RA,arma:1,r:'+1; espada longa. Sob o céu da noite, transforma-se e causa +2d6 necrótico.'},
 ww_shalamayne:{n:'Shalamayne',rar:AR,sint:1,arma:3,r:'+3; +2d12 de energia; espada grande. Usa as maestrias Arranhar e Drenar juntas. Ação de Magia: divide-se em duas espadas longas +3 com Acuidade e Leve, ou volta a ser uma.'},
 ww_cajado_luz:{n:'Cajado da Luz e da Sombra',rar:LE,sint:1,r:'Só para clérigos; troca de forma ao amanhecer. Anátema: resistência a necrótico e, ao gastar espaço de 1º a 5º em necromancia, 1d6 acima do círculo poupa o espaço. Bênção: resistência a radiante e curas contam como um círculo acima.'},
 ww_sulfuras:{n:'Sulfuras, a Mão de Ragnaros',rar:AR,sint:1,arma:3,r:'+3; malho; +1d10 de fogo, e o alvo queima (1d10 por turno). 1×/dia cada: ferver água a 1,5 km; Nuvem Incendiária (CD 18); erupção em cilindro de 3 m de raio, DES CD 18, 9d10 de fogo + 9d10 de concussão ou metade.',pw:[sv('wwerupcao','Erupção',{at:'des',cd:18,dano:'9d10+9d10',tipo:'fogo e concussão',metade:1},1)]},
 ww_azzinoth:{n:'Lâminas Gêmeas de Azzinoth',rar:AR,sint:1,arma:3,r:'+3; cimitarra; +2d8 psíquico contra corruptores, que ignora resistência e imunidade. Acertar o mesmo alvo com as duas no turno: SAB CD 18 ou atordoado até o fim do próximo turno dele. 1×/semana cada: vira um diabo de Invocar Corruptor por 1 minuto.',pw:[sv('wwvil','Sincronia vil',{at:'sab',cd:18,cond:['atordoado'],n:1})]},
 ww_troll2:{n:'Elixir de Sangue de Troll',rar:I2,uso:'2',r:'Recupera 2 PV agora e no começo de cada turno por 1 minuto, se tiver ao menos 1 PV.'},
 ww_troll4:{n:'Elixir de Sangue de Troll Maior',rar:RA,uso:'4',r:'Recupera 4 PV agora e no começo de cada turno por 1 minuto, se tiver ao menos 1 PV.'},
 ww_troll6:{n:'Elixir de Sangue de Troll Superior',rar:MR,uso:'6',r:'Recupera 6 PV agora e no começo de cada turno por 1 minuto, se tiver ao menos 1 PV.'},
 ww_troll8:{n:'Elixir de Sangue de Troll Supremo',rar:LE,uso:'8',r:'Recupera 8 PV agora e no começo de cada turno por 1 minuto, se tiver ao menos 1 PV.'},
 ww_vithrak:{n:'Vithrak, Olhar do Morto',rar:MR,cargas:3,r:'Anel. Ação de Magia e 1 carga: descobre resistências, vulnerabilidades e imunidades de alguém que você vê a até 36 m. Recupera 1d3 por dia.'}
};
for(const k in ITM)ITM[k].pk='ww24';
/* invocações místicas (mesmo formato de INV) */
const INVOCACOES={
 wwlegiao:{n:'Pacto da Legião',lv:1,r:'Conhece Encontrar Familiar e o conjura com a ação de Magia, sem espaço, chamando um Diabrete Vil. Na ação Atacar, pode trocar um ataque seu por um do familiar, com a reação dele.',fx:{mag:['Encontrar Familiar']}},
 wwvazio:{n:'Chamado do Vazio',lv:5,inv:'wwlegiao',r:'O familiar pode ser um Diabrete Vil ou um Andarilho do Vazio. Ação bônus: ele ataca, com o seu bônus de ataque mágico. Reação: o Andarilho resiste a um dano.'},
 wwcorrupcao:{n:'Maldição da Corrupção',lv:2,r:'Inimigo amaldiçoado por uma magia sua de bruxo (como Bruxaria) faz CAR no começo do turno ou sofre CAR de dano necrótico.'},
 wwlacaios:{n:'Lacaios Descartáveis',lv:9,r:'Quando o seu familiar ou uma criatura invocada sua morre, você ou alguém a 18 m recupera nível de bruxo + CAR PV.'},
 wwfunil:{n:'Funil de Vida',lv:2,r:'Ação bônus: gasta Dados de Vida, soma CAR a cada um, e o familiar ou outro corruptor seu ganha o total em PV temporários.'},
 wwinvocalegiao:{n:'Invocar a Legião',lv:9,inv:'wwlegiao',r:'1×/descanso longo: Aliança Planar sem espaço, chamando um Guarda Vil, um Cão Vil, um Íncubo ou uma Súcubo como alvo.'},
 wwdemonologo:{n:'Mestre Demonologista',lv:5,r:'Os corruptores que você comanda também causam o dano extra da sua Bruxaria no alvo dela.'}
};
/* entra nos catálogos comuns */
const EN={},SO={};
for(const [n,en,nv,esc,cl,t,a,dur,c,ef,res,so] of L){
 window.LIVROS.MAG.push([n,nv,esc,cl,t,a,dur,c,ef,res,'ww24']);
 EN[n]=en;if(so)SO[n]=so;
}
Object.assign(window.LIVROS.ITM,ITM);
for(const k in INVOCACOES)window.INV[k]={v:'24',pk:'ww24',...INVOCACOES[k]};
return{EN,SO};
})();
