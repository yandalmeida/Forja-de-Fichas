/* livros7.js */
/* Forja de Fichas — Tomo de Batalha: O Livro das Nove Espadas (classe Adepto Marcial e talentos). Resumos próprios. */
window.LIVROS7=(()=>{
const TAB={known:[5,6,7,7,8,9,10,11,12,12,13,14,15,16,17,17,18,19,20,21],slots:[2,2,2,2,2,2,3,3,3,3,3,3,3,3,4,4,4,4,5,5],pred:[0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2],post:[1,2,2,2,2,3,3,3,3,3,4,4,4,4,4,4,5,5,5,5]};
const CLASSES={adepto:{n:'Adepto Marcial',d:10,sv:['con'],k:2,sk:['acro','atle','hist','intu','inti','perc','reli','sobr'],pk:'tb',manobras:true,
 f:[[1,'Estilo de Luta','Armas grandes, duas armas, defesa ou duelismo.'],
  [1,'Iniciação','Manobras e posturas das disciplinas da sua trilha (aba Magias). Espaços voltam no descanso curto; prepara atributo-chave + metade do nível.'],
  [1,'Trilha Sublime','Cruzado, Lâmina de Guerra ou Sábio da Espada.'],
  [2,'Raciocínio de Batalha','Soma a proficiência à iniciativa (aplicado automaticamente).'],
  [3,'Disciplina Predileta','+2 manobras preparadas dela e um espaço extra só para ela (outra disciplina no 11º).'],
  [5,'Ataque Extra','Ataca duas vezes com a ação Atacar.'],
  [5,'Foco em Perícia Marcial','Dobro da proficiência na perícia-chave da disciplina predileta (a outra no 13º).'],
  [20,'Maestria do Caminho Sublime','Qualquer arma serve de foco; soma o atributo-chave aos ataques de golpes das disciplinas prediletas.']],
 sub:{
  cruzado:{n:'Cruzado',fx:{save:[1,'car'],chave:'car'},f:[[1,'Proficiência Adicional','Armaduras médias e pesadas, escudos e salvaguarda de CAR. Disciplinas: Coração de Ferro, Corvo Branco, Dragão de Pedra, Espírito Devotado e Mente Diamantina (CAR).'],[1,'Determinação Inabalável','O dano sofrido vai para um poço de retardo e só é descontado no fim do seu próximo turno, tenha sido usado ou não. O poço guarda 5 de dano, mais 5 no 4º, 8º, 12º, 16º e 20º nível; o que passar vai direto nos PV. A cura que sobra alivia o poço. Condições e outros efeitos do golpe valem na hora. Cada ponto do poço só serve uma vez para os seus poderes.'],[1,'Contra-Ataque Furioso','Reação ao ser ferido corpo a corpo: usa 5 do poço para atacar com +1d6 (+1d6 a cada 5, até 4d6).'],[6,'Surto Fervoroso','Reação: 10 do poço para salvaguarda com vantagem.'],[10,'Destruir Confiança','Ação bônus: 15 do poço para atacar com vantagem, +2d8 e desvantagem do alvo contra você.'],[14,'Duro de Matar','Reação: 20 do poço para ficar com 1 PV em vez de 0.'],[18,'Têmpera','Ao passar em salvaguarda de FOR, CON ou CAR contra dano, ignora os outros efeitos.']],
   rs:[{n:'Destruir Confiança',max:2,rest:'curto',nv:10},{n:'Duro de Matar',max:1,rest:'curto',nv:14}]},
  lamina:{n:'Lâmina de Guerra',fx:{save:[1,'int'],chave:'int'},f:[[1,'Proficiência Adicional','Armaduras médias e pesadas, escudos e salvaguarda de INT. Disciplinas: Coração de Ferro, Dragão de Pedra, Garra de Tigre, Mente Diamantina e Vento Desértico (INT).'],[1,'Clareza de Batalha','Reação: +1d4 numa salvaguarda de DES.'],[1,'Ardor de Batalha','+1d8 de dano ao acertar um ataque feito com desvantagem.'],[6,'Astúcia de Batalha','+1d8 de dano contra criatura surpresa.'],[10,'Perícia de Batalha','+INT para resistir a agarrar, empurrar, desarmar e derrubar.'],[14,'Maestria de Batalha','Ataques de oportunidade com vantagem e +1d10.'],[18,'Maestria de Postura','Duas posturas ativas ao mesmo tempo.']],
   rs:[{n:'Clareza de Batalha',max:1,rest:'curto',nv:1}]},
  sabio:{n:'Sábio da Espada',fx:{save:[1,'sab'],chave:'sab'},f:[[1,'Proficiência Adicional','Salvaguarda de SAB. Disciplinas: Garra de Tigre, Mão Sombria, Mente Diamantina, Sol Poente e Vento Desértico (SAB).'],[1,'Defesa Intuitiva','Sem armadura ou com armadura leve, e sem escudo, soma SAB à CA (aplicado automaticamente).'],[1,'Golpe Criterioso','+1d4 no ataque de um golpe de sábio (2 usos a partir do 10º).'],[6,'Postura Defensiva','Reação em postura: vantagem num teste ou salvaguarda de FOR ou DES.'],[10,'Sentir Magia','10 minutos: identifica armas e armaduras mágicas.'],[14,'Evasão','Salvaguarda de DES bem-sucedida não causa dano; falha causa metade.'],[18,'Incremento Duplo','3×/descanso longo: dois incrementos ao mesmo tempo.']],
   rs:[{n:'Golpe Criterioso',max:'tab:1=1,10=2',rest:'curto',nv:1},{n:'Postura Defensiva',max:1,rest:'curto',nv:6},{n:'Incremento Duplo',max:3,rest:'longo',nv:18}]}
 }}};
const TAL={
 tb_clareza:{n:'Clareza Perfeita do Corpo e Mente',pk:'tb',r:'Requer duas manobras da Mente Diamantina. Três opções táticas: disparada espiralada, mente esperta e manter pressão.'},
 tb_comandante:{n:'Comandante Esclarecido',pk:'tb',r:'Requer duas manobras do Corvo Branco. Táticas de grupo: provocar ataques de oportunidade, flanquear e atacar junto com aliados.'},
 tb_tempestade:{n:'Defensor da Tempestade',pk:'tb',r:'Requer duas manobras do Coração de Ferro. Canalizar a tempestade, ritmo de combate (dano dobrado) e lutar contra a horda.'},
 tb_adaptavel:{n:'Estilo Adaptável',pk:'tb',r:'Requer iniciar manobras. Troca uma manobra preparada como ação bônus e recupera uma manobra gasta com uma ação.'},
 tb_estudo:{n:'Estudo Marcial',pk:'tb',r:'Proficiência na perícia-chave de uma disciplina, duas manobras (1×/descanso para não adeptos, com CAR) e uma postura dela.'},
 tb_fe:{n:'Fé Inabalável',pk:'tb',r:'Requer duas manobras do Espírito Devotado. Continuar pressionando, levar pela equipe e um último golpe ao cair.'},
 tb_granito:{n:'Fragmento de Granito',pk:'tb',r:'Requer duas manobras do Dragão de Pedra. Com −5 no ataque ignora resistências ou ganha vantagem; acertar duas vezes remove desvantagens.'},
 tb_garras:{n:'Garras Cortantes',pk:'tb',r:'Requer duas manobras da Garra de Tigre. Táticas com duas armas: assalto focado, predador acuado e escudo de garras.'},
 tb_horizonte:{n:'Horizonte Distante',pk:'tb',r:'Requer duas manobras do Sol Poente. Empurrão contínuo, virar a mesa e ponto fraco duradouro.'},
 tb_laminasombras:{n:'Lâmina das Sombras',pk:'tb',r:'Requer duas manobras da Mão Sombria. Invisibilidade breve, inimigo tratado como surpreso e disparada sem ataques de oportunidade.'},
 tb_laminasombria:{n:'Lâmina Sombria',pk:'tb',a:['sab'],r:'Requer uma postura da Mão Sombria. +1 SAB; usa SAB no ataque e dano com as armas da disciplina em postura.'},
 tb_pedra:{n:'Poder da Pedra',pk:'tb',a:['con'],r:'Requer FOR 13 e uma manobra do Dragão de Pedra. +1 CON; com −5 no ataque ganha 10 PV temporários.'},
 tb_vento:{n:'Vento Ardente',pk:'tb',r:'Requer duas manobras do Vento Desértico. Atiçar as chamas, marca do fogo e dança das chamas.'}
};
window.SUBNV_X=Object.assign(window.SUBNV_X||{},{adepto:1});
return{CLASSES,TAL,TAB};
})();

