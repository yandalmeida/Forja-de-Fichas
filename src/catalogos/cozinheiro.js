/* cozinheiro.js */
/* Forja de Fichas — homebrew O Cozinheiro (Sam Grierson). Mecânicas com resumos próprios. */
window.COZ=(()=>{
const ESC=[[1,1],[4,2],[7,3],[9,4],[13,5],[17,6],[20,7]];
const CLASSES={cozinheiro:{n:'Cozinheiro',d:8,sv:['con','car'],k:3,sk:['ades','arca','atle','medi','natu','atua','pers','pres','sobr'],pk:'cz',
 f:[[1,'Bolsa de Cozinheiro','Bolsa mágica que guarda petiscos e ingredientes; reabasteça a cada 30 dias (10 po ou 8 h coletando). Refazer custa 100 po e 8 h.'],
  [1,'Petiscos','Cozinha CON petiscos por descanso; ação para alimentar uma criatura que toque (mão livre). Um petisco ativo por criatura. CD = 8 + PB + CON; quem não tem boca resiste com vantagem.'],
  [1,'Temperos Aromáticos','Ação bônus: criatura enfeitiçada ou amedrontada que você toque repete a salvaguarda (atordoado no 7º, paralisado no 13º).'],
  [2,'Especialização','Dobra a proficiência em duas perícias (ou uma e utensílios de cozinheiro); mais duas no 9º.'],
  [3,'Arquétipo de Cozinheiro','Escolha do arquétipo.'],
  [4,'Incremento no Valor de Habilidade','+2 num atributo ou +1 em dois.'],
  [5,'Reflexão Rotunda','Reação ao ser acertado corpo a corpo por criatura Grande ou menor a 1,5 m: DES contra a CD de petisco ou deslocamento 0 e empurrada 3 m ou derrubada.'],
  [7,'Aceitando Pedidos','No descanso longo, cozinha CON petiscos extras sem pré-requisito (também no curto a partir do 11º).'],
  [9,'Estômago de Avestruz','Imune a venenos ingeridos e à condição envenenado.'],
  [15,'Alma da Comida','Criar Comida e Água saborosa 1×/descanso longo; conjura ingredientes que faltarem.'],
  [17,'Refeição Reconfortante','Dobra a duração do petisco em quem descansou com você.'],
  [20,'Sobras','Ao rolar iniciativa sem petiscos, um petisco conhecido aparece na bolsa.']],
 sub:{
  sous:{n:'Sous Chef',f:[[3,'Nós Entregamos','Alimenta aliado voluntário a até 18 m arremessando o petisco; ao tocar um aliado, pode alimentar com ação bônus.'],[6,'Molho Secreto','Aliado alimentado recupera PV igual ao seu mod. de CON.'],[10,'Suor Aromático','1×/descanso longo, ação: aliados a 9 m recuperam PV = nível de cozinheiro e podem fazer um ataque corpo a corpo com a reação.'],[14,'Refeição Magnífica','Banquete de Heróis 1×/descanso longo usando 500 po de comida fina.'],[18,'Petisco Lendário: Cérebro de Macaco','Um por descanso longo: nos 10 minutos seguintes, o alvo escolhe passar numa salvaguarda depois de rolar.']]},
  sargento:{n:'Sargento Alimentar',f:[[3,'Nunca Satisfeito','Come um petisco com ação bônus; +3 PV máximos e +1 por nível seguinte nesta classe.'],[6,'Arroto Sonoro','Ação, CON vezes por descanso longo: hostis num cone de 3 m fazem SAB ou têm desvantagem contra todos menos você até seu próximo turno.'],[10,'Estômago Robusto','Fica sob dois petiscos ao mesmo tempo.'],[14,'Dieta Estrita','+2 em FOR, DES ou CON (máximo 22).'],[18,'Petisco Lendário: Coração Cristalino','Por 10 min, testes de FOR/DES/CON abaixo do valor do atributo usam o valor.']]},
  mestrecuca:{n:'Mestre-Cuca',f:[[3,'Proficiências Bônus','Armas marciais.'],[3,'Entregamos a Morte','Alimenta inimigos a até 18 m arremessando o petisco na boca.'],[6,'Ataque Extra','Ataca duas vezes com a ação Atacar.'],[10,'Fedor Horroroso','Hostis a 3 m subtraem 1d4 das salvaguardas.'],[14,'Ataque Nocivo','1×/descanso curto: desvantagem na salvaguarda contra seu petisco.'],[18,'Petisco Lendário: Pílula Gasosa','CON ou envenenado e metade do deslocamento; se morrer em 1 h, explode (10d6 de força a 3 m, DES metade).']]},
  cervejeiro:{n:'Mestre Cervejeiro',f:[[3,'Petiscos Adulterados','Proficiência em suprimentos de cervejeiro. Dois petiscos adulterados se somam e intoxicam por 1 min (imune a enfeitiçado e amedrontado); depois, ressaca.'],[6,'Andar Cambaleante','Intoxicados ganham +3 m e ataques de oportunidade contra eles têm desvantagem.'],[10,'Rendimento Ébrio','Intoxicados resistem a concussão.'],[14,'Bravura Alcoólica','1×/turno intoxicados somam seu mod. de CON ao dano.'],[18,'Petisco Lendário: Criação do Mestre','Intoxica por 10 min sem ressaca.']]},
  amassador:{n:'Amassador de Monstros',f:[[3,'Colheita Vital','Colhe carne de criatura ND 1+ em 24 h; num descanso, 5 + CON criaturas comem e ganham um benefício pelo tipo (aberração, besta, corruptor, dragão, gigante, limo, monstruosidade, planta) por 24 h.'],[6,'Bolsa Autônoma','Cortes em monstros viram Corte Fresco (CON usos por descanso longo): aliado cura, inimigo sofre ácido (CON metade).'],[10,'Bolsa de Combate','A bolsa vira arma à distância mágica (1d12 concussão, 9/36 m) que dispara petiscos.'],[14,'Observância Vital','Observa uma criatura 1 min e descobre vulnerabilidades, resistências e imunidades (CON vezes por descanso longo).'],[18,'Petisco Lendário: Carne Vital','Um benefício da Colheita Vital por 1 minuto.']]}}}};
/* [nome, nível, arquétipo, efeito, rolagem(base, escala), salvaguarda] */
const PET=[
 ['Caçarola de Cenoura',1,'','Visão no escuro 18 m por 8 h (ou +18 m).'],
 ['Chá Verde',1,'','+1d4 em salvaguardas de CON e testes de INT e SAB por 1 h.','1d4'],
 ['Costeleta de Porco Defumada',1,'','Resistência a frio e imune a envenenado por 10 min.'],
 ['Cristais de Açúcar',1,'','+1,5 m de deslocamento por 10 min (3 m no 5º, 4,5 no 10º, 6 no 15º, 7,5 no 20º).'],
 ['Entranhas de Vaca',1,'','CON ou desvantagem em CAR e não enfeitiça ninguém por 10 min.',null,'con'],
 ['Gelo com Sabor',1,'','INT ou frio e desvantagem em concentração até seu próximo turno (metade no sucesso).','d6','int'],
 ['Leite de Amêndoas',1,'','CON ou adormece em 1 min por 10 min (acorda com dano ou sacudida).',null,'con'],
 ['Pão Duro',1,'','FOR ou concussão e desvantagem em ataques até seu próximo turno (metade no sucesso).','d6','for'],
 ['Pimenta Ardida',1,'','Resistência a fogo e imune a agarrado por 10 min.'],
 ['Proteína Concentrada',1,'','+dado em dano e testes de FOR por 1 min (d4; d6 no 10º, d8 no 15º, d10 no 20º).','prot'],
 ['Sucos Revigorantes',1,'','PV temporários por 1 min.','d8'],
 ['Faisão Assado',7,'','Queda lenta escolhida por 10 min, sem dano de queda.'],
 ['Lebre na Brasa',7,'','Efeito de Salto por 1 h.'],
 ['Mingau Encorpado',7,'','Efeito de Pele de Árvore por 10 min.'],
 ['Ovos de Aranha',7,'','Efeito de Patas de Aranha por 1 h.'],
 ['Truta Amanteigada',7,'','Respirar na Água e natação igual ao deslocamento por 1 h.'],
 ['Beterrabas Agridoce',11,'','Por 1 min, o primeiro ataque que acertar o alvo em cada turno causa +1d6.',null,''],
 ['Brotos Espectrais',11,'','Ver Invisibilidade por 1 min e ação para entrar ou sair do Etéreo.'],
 ['Chá de Camomila',11,'','Por 1 min, o alvo subtrai 1d6 do dano das armas.'],
 ['Folhas de Cânhamo',11,'','SAB ou fica indiferente a todos por 1 min (termina com dano).',null,'sab'],
 ['Sementes Estelares',11,'','Rola 1d4 e recupera espaços de magia somando até o resultado (usar em 1 min).','1d4'],
 ['Cerveja Forte',15,'','Resistência a dano físico de armas não mágicas por 1 min.'],
 ['Língua de Hidra',15,'','Segunda cabeça por 1 min: 1d10 PV temp por turno, regenera membros, reação extra para oportunidade e ação extra limitada.','1d10'],
 ['Torta Elemental',15,'','Resiste a ácido, elétrico, fogo, trovão e veneno; voo e natação iguais ao deslocamento por 1 min.'],
 ['Cauda de Dragão Cozida',7,'sous','+1 CA e cauda de fogo por 1 min: rugido amedrontador (SAB) ou ataque +8, 4d8 fogo.','4d8'],
 ['Peixe no Mel',13,'sous','Vantagem em testes de INT, SAB e CAR por 1 min.'],
 ['Purê de Pinhões',17,'sous','Todos a 3 m do alvo têm vantagem em salvaguardas por 1 min.'],
 ['Uvas Cristalizadas',1,'sous','+dado em dano e testes de DES por 1 min (d4; d6 no 10º, d8 no 15º, d10 no 20º).','prot'],
 ['Brotos Fedorentos',1,'sargento','Imune a amedrontado e enfeitiçado por 1 min.'],
 ['Feijões de Inchaço',7,'sargento','Médio ou menor dobra de tamanho por 1 min e tem vantagem em FOR.'],
 ['Café Tremulante',13,'sargento','Por 1 min, cair a 0 PV deixa com 1 PV (uma vez).'],
 ['Aveia Gorda',17,'sargento','Resistência a todo dano até o fim do seu próximo turno.'],
 ['Papa Gordurosa',1,'mestrecuca','CON ou ácido e impedido por 1 min (repete no fim do turno); metade no sucesso.','d6','con'],
 ['Sais de Fogo',7,'mestrecuca','Todos a 4,5 m do alvo fazem DES ou sofrem fogo (metade no sucesso).','fogo','des'],
 ['Atum no Alho',13,'mestrecuca','CON ou hostis a 3 m (e o alvo) têm desvantagem em salvaguardas por 1 min.',null,'con'],
 ['Cebola Rançosa',17,'mestrecuca','Hostis a 9 m fazem CON ou ficam paralisados até seu turno e cegos por 1 min.',null,'con'],
 ['Gole do Subterrâneo',1,'cervejeiro','O alvo vomita escuridão mágica numa esfera de 3 m por 1 min; aliados veem através.'],
 ['Raspadinha de Vodka',7,'cervejeiro','Neve em 4,5 m: terreno difícil para hostis, que fazem FOR ou são arrastados para fora.',null,'for'],
 ['Whisky de Fogo Infernal',13,'cervejeiro','Chamas em 3 m por 1 min: hostis que entram fazem CON ou ganham exaustão.',null,'con'],
 ['Beijo de Anjo',17,'cervejeiro','Luz de 9 m por 1 min: hostis que começam nela fazem CON ou ficam cegos.',null,'con']];
const KNOWN=[3,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,14,15,15,15];
function roll(p,n){const k=ESC.filter(x=>n>=x[0]).pop()[1];
 if(p==='d6')return k+'d6';if(p==='d8')return k+'d8';if(p==='prot')return '1d'+(n>=20?10:n>=15?8:n>=10?6:4);
 if(p==='fogo')return (n>=20?8:n>=17?7:n>=13?6:n>=9?5:4)+'d6';return p}
return{CLASSES,PET,KNOWN,roll}})();

