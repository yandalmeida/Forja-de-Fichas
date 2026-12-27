/* livros5.js */
/* Forja de Fichas — homebrews do Drive: Meio-Dragão, Círculo da Aranha e Poções Mágicas (Buck-A-Batch). Resumos curtos próprios. */
window.LIVROS5=(()=>{
const ESP={
 meiodragao:{n:'Meio-Dragão',m:9,a14:{for:1,con:1,car:1},pk:'md',nota:'Visão no escuro 18 m, ancestral dracônico (escolha o tipo de dragão), Aspecto Dracônico (ação: 1 minuto com PV temporários = nível + CON, resistência ao elemento e sopro) e alternar entre forma humana e meio-dragão à vontade'}
};
const TAL={
 md_aspecto:{n:'Aspecto Dracônico Aprimorado',cat:'racial',pk:'md',a:['for','con','car'],r:'Asas com voo de 9 m na transformação e resistência ao elemento mesmo fora dela.'},
 md_couro:{n:'Couro de Dragão',cat:'racial',pk:'md',a:['for','con','car'],r:'CA 13 + DES sem armadura e garras retráteis (1d4 + FOR cortante).'},
 md_percepcao:{n:'Percepção Dracônica',cat:'racial',pk:'md',a:['for','con','car'],r:'Proficiência em Percepção (ou dobro da proficiência) e vantagem com olfato e audição.'},
 md_rugido:{n:'Rugido Aterrador',cat:'racial',pk:'md',a:['for','con','car'],r:'Gasta o sopro para rugir: criaturas a 9 m fazem SAB (CD 8 + prof + CAR) ou ficam amedrontadas por 1 minuto.'}
};
const SUB={druida:{aranha:{n:'Círculo da Aranha',mag:{4:['Teia']},f:[[2,'Aracnofilia','Forma Selvagem e conjurar animais só para aracnídeos.'],[2,'Forma Selvagem de Combate','Forma Selvagem como ação bônus; na forma, ação bônus e um espaço de magia curam 1d8 por círculo.'],[2,'Formas do Círculo','Bestas de ND 1 (no 6º, nível ÷ 3).'],[4,'Favorecida de Lolth','Patas de Aranha permanente, Teia sempre preparada, sente e anda pelas teias.'],[6,'Ataque Primordial','Ataques na forma de besta contam como mágicos.'],[10,'Serva Devotada','Gasta dois usos de Forma Selvagem para virar um drider.'],[14,'Conjurações Maiores','Criaturas conjuradas e suas transformações ganham 30 PV temporários.'],[17,'Forma da Aranha Verdadeira','Olhos de aranha e dois pares de patas: +5 em Atletismo e Acrobacia.']]}}};
const R='raro',I='incomum',MR='muito raro';
const POC={
 arcovoltaico:{n:'Poção de Arco Voltaico',rar:R,r:'1 hora: acertos corpo a corpo causam +1d4 elétrico; aliados conjuradores podem lançar magias elétricas a partir de você.'},
 sangueacido:{n:'Poção de Sangue Ácido',rar:MR,r:'1 hora: resistência a ácido; quem o fere com corte ou perfuração a 1,5 m sofre metade em ácido (DES 14 reduz).'},
 saborruim:{n:'Poção do Sabor Ruim',rar:R,r:'1 hora: quem o morde faz CON 15 ou sofre 1d4 veneno e fica envenenado; quem o engole sofre 4d4 e o cospe.'},
 falacaotica:{n:'Poção da Fala Caótica',rar:I,r:'24 h: +2 em Carisma com caóticos; 2× ação bônus, grito de 4,5 m com 1d6 trovejante (+2d6 e surdez em leais, CON 13).'},
 falaleal:{n:'Poção do Discurso Leal',rar:I,r:'24 h: +2 em Carisma com leais; 2× ação bônus, grito de 4,5 m com 1d6 elétrico (+2d6 e surdez em caóticos, CON 13).'},
 falamal:{n:'Poção do Discurso Malevolente',rar:I,r:'24 h: +2 em Carisma com malignos; 2× grito com 1d6 elétrico (+2d6 e surdez em leais, CON 13).'},
 falajusta:{n:'Poção do Discurso Justo',rar:I,r:'24 h: +2 em Carisma com bondosos; 2× grito com 1d6 elétrico (+2d6 e surdez em malignos, CON 13).'},
 gavinhas:{n:'Poção de Gavinhas Negras',rar:R,r:'1 minuto: resistência a radiante e 4 ataques de gavinha (ação bônus, +6, 1d6+3 necrótico a 3 m).'},
 cocatriz:{n:'Poção de Sangue de Cocatriz',rar:R,r:'Fica latente e desfaz a próxima petrificação que sofrer.'},
 curaretardada:{n:'Poção de Cura Retardada',rar:MR,r:'Latente: ao cair abaixo da metade dos PV, recupera 1d6 por nível.'},
 adaptacao:{n:'Poção de Adaptação de Dano',rar:R,r:'Latente: no próximo dano recebido, ganha resistência àquele tipo por 1 hora.'},
 sangueanao:{n:'Poção de Sangue Anão',rar:R,r:'24 h: visão no escuro, resiliência e treinamento anão, idioma anão e +1 em Carisma com anões.'},
 sangueelfico:{n:'Poção de Sangue Élfico',rar:R,r:'24 h: visão no escuro, sentidos aguçados, ancestral feérico, transe, idioma élfico e +1 em Carisma com elfos.'},
 auraardente:{n:'Poção de Aura Ardente',rar:R,r:'1 hora: resistência a frio; ao causar dano corpo a corpo, criaturas a 1,5 m sofrem 1 de fogo.'},
 auraglacial:{n:'Poção de Aura Glacial',rar:R,r:'1 hora: resistência a fogo; ao causar dano corpo a corpo, criaturas a 1,5 m sofrem 1 de frio.'},
 aterramento:{n:'Poção de Aterramento',rar:R,r:'1 hora: resistência a elétrico para você e quem estiver a 3 m.'},
 luta:{n:'Poção de Luta Melhorada',rar:I,r:'1 hora: +1 nos ataques corpo a corpo e +2 em ataques de oportunidade.'},
 confusaomagica:{n:'Poção de Confusão Mágica',rar:R,r:'1 hora: ataques mágicos contra você sofrem −(1d4+1); +3 em salvaguardas contra magias.'},
 duplicacao:{n:'Poção de Duplicação',rar:MR,r:'Deixada 24 h ao lado de outra poção, vira uma cópia dela.'},
 aceleracao:{n:'Poção de Aceleração',rar:I,r:'Encerra Lentidão; ou por 1 minuto: deslocamento +50%, +1 CA e uma ação extra limitada a cada dois turnos.'},
 repulsao:{n:'Poção de Repulsão',rar:I,r:'1 minuto: quando o acertam corpo a corpo, quem está a 1,5 m faz CON 13 ou sofre 1d4 força e é empurrado 3 m.'},
 escudos:{n:'Poção de Escudos',rar:I,r:'Três escudos: escolha resistência contra três ataques (até 1 hora).'},
 armazenamento:{n:'Poção de Armazenamento de Magias',rar:MR,r:'Guarda uma magia de até 5º círculo; quem a bebe pode lançá-la dentro de 1 hora.'},
 estilhacos:{n:'Poção de Estilhaços',rar:I,r:'1 minuto: 3 dardos (ação bônus, 9 m): CON ou 1d4 veneno e envenenado.'},
 sustentacao:{n:'Poção de Sustentação',rar:I,r:'Dispensa comida e água por 3 dias.'}
};
return{ESP,TAL,SUB,POC};
})();

