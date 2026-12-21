/* psionica.js */
/* Forja de Fichas — Místico (Unearthed Arcana): disciplinas e talentos psiônicos.
   Resumos curtos próprios. Opção: [nome, custo (n ou [min,max]), tempo, concentração/duração, tipo, dano, resumo]
   tipo: ATQ | FOR DES CON INT SAB CAR (salvaguarda) | CURA | TEMP | AUTO | '' ; dano: 'x1d8' = por ponto, '6d6+1d6' = base + por ponto extra */
window.PSI=(()=>{
const D={
corpoadapt:{n:'Corpo Adaptativo',o:'imortal',foco:'Não precisa comer, respirar nem dormir; descansa com atividade leve.',op:[
 ['Adaptação Ambiental',2,'Ação','1 hora','','','Você ou quem tocar ignora calor e frio extremos.'],
 ['Escudo Adaptável',3,'Reação','até o próximo turno','','','Resistência ao tipo elemental do dano que está sofrendo.'],
 ['Adaptação de Energia',5,'Ação','C, 1 hora','','','Toque: resistência a ácido, frio, fogo, raio ou trovão.'],
 ['Imunidade de Energia',7,'Ação','C, 1 hora','','','Toque: imunidade a ácido, frio, fogo, raio ou trovão.']]},
visaoaura:{n:'Visão da Aura',o:'desperto',foco:'Vantagem em Intuição.',op:[
 ['Avaliar Inimigo',2,'Ação bônus','','','','Descobre PV atuais, imunidades, resistências e vulnerabilidades.'],
 ['Ler Humor',2,'Ação bônus','','','','Uma palavra sobre o humor de até 6 criaturas.'],
 ['Ver Aura',3,'Ação','C, 1 hora','','','Vê efeitos mágicos, PV e emoções do alvo; vantagem em Intuição e Carisma contra ele.'],
 ['Perceber o Invisível',5,'Ação bônus','C, 1 minuto','','','Vê criaturas escondidas e invisíveis em qualquer luz.']]},
bestial:{n:'Forma Bestial',o:'imortal',foco:'Vantagem em Adestrar Animais.',op:[
 ['Garras Bestiais',[1,7],'Ação','','ATQ','x1d10 cortante','Ataque corpo a corpo de garras.'],
 ['Transformação: Anfíbio',2,'Ação bônus','1 hora','','','Respira ar e água.'],
 ['Transformação: Escalada',2,'Ação bônus','1 hora','','','Escalada igual ao deslocamento.'],
 ['Transformação: Natação',2,'Ação bônus','1 hora','','','Natação igual ao deslocamento.'],
 ['Transformação: Sentidos Aguçados',2,'Ação bônus','1 hora','','','Vantagem em Percepção.'],
 ['Transformação: Pele Resistente',2,'Ação bônus','1 hora','','','+2 na CA.'],
 ['Transformação: Sentidos Perfeitos',3,'Ação bônus','1 hora','','','Percebe invisíveis a 3 m, mesmo cego.'],
 ['Transformação: Voo',5,'Ação bônus','1 hora','','','Asas: voo igual ao deslocamento.']]},
forcabruta:{n:'Força Bruta',o:'imortal',foco:'Vantagem em Atletismo.',op:[
 ['Ataque Bruto',[1,7],'Ação bônus','','AUTO','x1d6','Dano extra no próximo acerto corpo a corpo deste turno.'],
 ['Batida Traseira',[1,7],'Reação','','FOR','x1d6 concussão','Ao acertar, empurra 3 m por ponto; dano se bater em algo.'],
 ['Salto Poderoso',[1,7],'Movimento','','','','Salta 6 m por ponto.'],
 ['Proeza Física',2,'Ação bônus','até o próximo turno','','','+5 em testes de Força.']]},
celeridade:{n:'Celeridade',o:'imortal',foco:'+3 m de deslocamento.',op:[
 ['Passo Rápido',[1,7],'Ação bônus','turno','','','+3 m de deslocamento por ponto neste turno.'],
 ['Defesa Ágil',2,'Ação bônus','','','','Ação Esquivar.'],
 ['Borrão de Movimento',2,'Ação','turno','','','Invisível enquanto se move neste turno.'],
 ['Impulso de Velocidade',2,'Ação bônus','turno','','','Sem ataques de oportunidade e com escalada.'],
 ['Surto de Ação',5,'Ação bônus','','','','Disparada ou um ataque com arma.']]},
corrosivo:{n:'Metabolismo Corrosivo',o:'imortal',foco:'Resistência a ácido e veneno.',op:[
 ['Toque Corrosivo',[1,7],'Ação','','DES','x1d10 ácido','Toque ácido; metade no sucesso.'],
 ['Ataque Venenoso',[1,7],'Ação','','CON','x1d6 veneno','Jato a 9 m; envenena até seu próximo turno na falha.'],
 ['Espirro Ácido',2,'Reação','','AUTO','2d6 ácido','Ao sofrer corte ou perfuração, ácido em quem está a 1,5 m.'],
 ['Sopro do Dragão Negro',[5,7],'Ação','','CON','6d6+1d6 ácido','Linha de 18 m.'],
 ['Sopro do Dragão Verde',7,'Ação','','CON','10d6 veneno','Cone de 18 m.']]},
desespero:{n:'Coroa do Desespero',o:'avatar',foco:'Vantagem em Intimidação.',op:[
 ['Coroado da Dor',[1,7],'Ação','','CAR','x1d8 psíquico','Alvo a 18 m sem reações até seu turno; metade no sucesso.'],
 ['Chamado à Inação',2,'1 minuto','C, 10 minutos','SAB','','Após conversa, o alvo fica incapacitado pela apatia.'],
 ['Visões de Desespero',[3,7],'Ação','','CAR','3d6+1d6 psíquico','Deslocamento 0 até o fim do próximo turno.'],
 ['Memória Dolorosa',5,'Ação','C, 1 minuto','CAR','','Incapacitado e parado; repete a salvaguarda a cada turno.']]},
repugnancia:{n:'Coroa da Repugnância',o:'avatar',foco:'1,5 m ao seu redor é terreno difícil para inimigos.',op:[
 ['Olhar do Horror',[1,7],'Ação','','CAR','x1d6 psíquico','O alvo não consegue se aproximar de você.'],
 ['Parede de Repulsão',3,'Ação','C, 10 minutos','SAB','','Parede invisível que barra quem falha.'],
 ['Visões da Repugnância',5,'Ação','C, 1 minuto','SAB','5d6 psíquico','Depois sofre 1d6 por criatura adjacente a cada turno.'],
 ['Mundo do Horror',7,'Ação','C, 1 minuto','CAR','8d6 psíquico','Até 6 alvos amedrontados, parados e só atacando corpo a corpo.']]},
raiva:{n:'Coroa da Raiva',o:'avatar',foco:'Inimigos a 1,5 m têm desvantagem ao atacar outros que não você.',op:[
 ['Fúria Primal',[1,7],'Ação','','CAR','x1d6 psíquico','O alvo avança contra o inimigo mais próximo.'],
 ['Palavras de Combate',2,'1 minuto','C, 10 minutos','SAB','','Instiga o alvo a atacar alguém que você indicar.'],
 ['Mente sem Coragem',2,'Ação bônus','','SAB','','Só pode se mover em direção ao inimigo mais próximo.'],
 ['Fúria Devastadora',5,'Ação bônus','C, 1 minuto','SAB','','Quem está perto do alvo pode atacá-lo como reação quando ele ataca.']]},
diminuicao:{n:'Diminuição',o:'imortal',foco:'Vantagem em Furtividade.',op:[
 ['Forma em Miniatura',2,'Ação bônus','C, 10 minutos','','','Fica Miúdo: +5 em Furtividade e passa por frestas de 15 cm.'],
 ['Derrubada',2,'Ação bônus','','FOR','','Derruba uma criatura a 1,5 m.'],
 ['Mudança Repentina',5,'Reação','','','','Faz um ataque errar e recua 1,5 m.'],
 ['Forma Microscópica',7,'Ação bônus','C, 10 minutos','','','+10 em Furtividade e +5 na CA, sem atacar com armas.']]},
gigante:{n:'Crescimento Gigante',o:'imortal',foco:'+1,5 m de alcance.',op:[
 ['Forma de Ogro',2,'Ação bônus','C, 1 minuto','TEMP','10','10 PV temporários, +1d4 nos golpes e fica Grande.'],
 ['Forma Gigante',7,'Ação bônus','C, 1 minuto','TEMP','30','30 PV temporários, +2d6 nos golpes, +3 m de alcance e fica Enorme.']]},
fortaleza:{n:'Fortaleza do Intelecto',o:'desperto',foco:'Resistência a dano psíquico.',op:[
 ['Retrospectiva Psíquica',2,'Reação','','AUTO','2d10 psíquico','Desvantagem num ataque contra você; se ainda acertar, o atacante sofre o dano.'],
 ['Desvio Psíquico',[1,7],'Reação','','','','+1 por ponto numa salvaguarda de INT, SAB ou CAR.'],
 ['Redução Psíquica',5,'Ação','C, 10 minutos','','','Aliados a 9 m: resistência psíquica e vantagem em salvaguardas mentais.']]},
ferro:{n:'Durabilidade do Ferro',o:'imortal',foco:'+1 na CA.',op:[
 ['Esconder o Metal',[1,7],'Reação','até o próximo turno','','','+1 na CA por ponto, inclusive contra o ataque.'],
 ['Pele de Aço',2,'Ação bônus','até o próximo turno','','','Resistência a corte e perfuração.'],
 ['Resistência ao Ferro',7,'Ação','C, 1 hora','','','Resistência a concussão, corte ou perfuração.']]},
temor:{n:'Manto do Temor',o:'desperto',foco:'Bônus em Carisma igual a metade da INT (mínimo +1).',op:[
 ['Presença Encantadora',[1,7],'Ação','10 minutos','AUTO','x2d8','Encanta criaturas a 9 m até somar esse total de PV máximo.'],
 ['Centro de Atenção',2,'Ação','C, 1 minuto','CAR','','O alvo só enxerga você.'],
 ['Invocar Temor',7,'Ação','C, 10 minutos','INT','','Até 5 alvos encantados obedecem seus comandos.']]},
precog:{n:'Precognição',o:'desperto',foco:'Vantagem na iniciativa.',op:[
 ['Intuição Precognitiva',2,'Ação bônus','C, 1 minuto','','','+1d4 em ataques, salvaguardas e testes.'],
 ['Visão Geral',3,'Reação','','','','Desvantagem num ataque que acertaria você.'],
 ['Sentir o Perigo',5,'Ação','C, 8 horas','','','Não é surpreendido, ninguém tem vantagem contra você e +10 de iniciativa.'],
 ['Vitória Antes da Batalha',7,'Ao rolar iniciativa','','','','Você e até 5 criaturas ganham +10 na iniciativa.']]},
assalto:{n:'Assalto Psíquico',o:'desperto',foco:'+2 no dano psíquico dos talentos.',op:[
 ['Rajada Psiônica',[1,7],'Ação','','AUTO','x1d8 psíquico','Dano direto a um alvo a 18 m.'],
 ['Chicote do Ego',3,'Ação','','INT','3d8 psíquico','Na falha só pode Esquivar, Desengajar ou Esconder.'],
 ['Insinuação',5,'Ação','','INT','5d8 psíquico','Na falha só pode Esquivar ou Atacar.'],
 ['Explosão Psiônica',[6,7],'Ação','','INT','8d8+2d8 psíquico','Cone de 18 m.'],
 ['Quebra Psíquica',7,'Ação','','INT','8d8 psíquico','Cubo de 6 m; atordoa na falha.']]},
perturbacao:{n:'Perturbação Psíquica',o:'desperto',foco:'Vantagem em Enganação.',op:[
 ['Névoa de Distorção',[1,7],'Ação','C, 1 minuto','INT','x1d10 psíquico','O alvo não vê além de 3 m.'],
 ['Atordoar',3,'Ação','','INT','','Incapacitado até seu próximo turno ou até sofrer dano.'],
 ['Tempestade Mental',[5,7],'Ação','','SAB','6d8+1d6 psíquico','Esfera de 6 m; desvantagem em salvaguardas na falha.']]},
inquisicao:{n:'Inquisição Psíquica',o:'desperto',foco:'Sabe quando mentem por telepatia.',op:[
 ['Martelo da Inquisição',[1,7],'Ação','','INT','x1d10 psíquico','Desvantagem na próxima salvaguarda de SAB.'],
 ['Consulta Vigorosa',2,'Ação','','SAB','','Uma pergunta de sim ou não respondida com verdade.'],
 ['Sondar Mente',5,'1 hora','C, 1 hora','INT','','Três salvaguardas: lê memórias de até 48 horas.'],
 ['Ideia Fantasma',6,'1 hora','C, 1 hora','INT','','Planta uma ideia ou memória por até 48 horas.']]},
fantasmas:{n:'Fantasmas Psíquicos',o:'desperto',foco:'Vantagem em Enganação.',op:[
 ['Distração Fictícia',[1,7],'Ação','','INT','x1d10 psíquico','Sem reações; corpo a corpo contra o alvo com vantagem.'],
 ['Inimigo Fantasma',[3,7],'Ação','C, 1 minuto','INT','1d8+1d8 psíquico','Sem reações e sofre o dano a cada turno.'],
 ['Traição Fantasma',5,'Ação','C, 1 minuto','INT','','O alvo ataca os próprios aliados.'],
 ['Riqueza Fantasma',7,'Ação','C, 1 minuto','INT','','Você controla o movimento do alvo, que persegue um tesouro ilusório.']]},
telepatico:{n:'Contato Telepático',o:'desperto',foco:'Telepatia com até 6 criaturas ao mesmo tempo.',op:[
 ['Consulta Exata',2,'Ação','','INT','','Responde com verdade a uma pergunta telepática.'],
 ['Mente Fechada',2,'Ação','5 minutos','INT','','Aceita uma afirmação sua de até dez palavras.'],
 ['Vontade Quebrada',5,'Ação','','INT','','Você escolhe o movimento e a ação do alvo no próximo turno.'],
 ['Aperto Psíquico',6,'Ação','C, 1 minuto','INT','','Paralisado; você pode movê-lo com sua reação.'],
 ['Dominação Psíquica',7,'Ação','C, 1 minuto','INT','','Você controla as ações do alvo.']]},
terceiroolho:{n:'Terceiro Olho',o:'nomade',foco:'Visão no escuro de 18 m (ou +3 m).',op:[
 ['Tremor',2,'Ação bônus','C, 1 minuto','','','Sentido sísmico de 9 m.'],
 ['Olho Firme',2,'Ação bônus','1 minuto','','','Vantagem em testes de Sabedoria.'],
 ['Visão Penetrante',3,'Ação bônus','C, 1 minuto','','','Vê através de 30 cm de material a 9 m.'],
 ['Visão Verdadeira',5,'Ação bônus','C, 1 minuto','','','Visão verdadeira de 9 m.']]},
comando:{n:'Manto do Comando',o:'avatar',foco:'Se não se mover, a reação deixa um aliado andar metade do deslocamento.',op:[
 ['Movimento Coordenado',2,'Ação bônus','','','','Até 5 aliados andam metade do deslocamento.'],
 ['Visão do Comandante',2,'Ação','C, 1 rodada','','','Aliados têm vantagem contra o alvo.'],
 ['Comando para Atacar',3,'Ação','','','','Um aliado usa a reação para atacar.'],
 ['Mente Estratégica',5,'Ação','C, 1 minuto','','','Aliados ganham Disparada, Desengajar ou +1d4 no ataque como ação bônus.'],
 ['Ataque Esmagador',7,'Ação','','','','Até 5 aliados usam a reação para atacar.']]},
coragem:{n:'Manto da Coragem',o:'avatar',foco:'Você e aliados a 3 m têm vantagem contra medo.',op:[
 ['Incitar Coragem',2,'Ação bônus','','','','Encerra o amedrontado em até 6 criaturas.'],
 ['Aura de Vitória',[1,7],'Ação bônus','C, 10 minutos','','','Cada inimigo abatido dá 2 PV temporários por ponto ao grupo.'],
 ['Pilar de Confiança',6,'Ação','C, 1 rodada','','','Você e até 5 ganham uma ação extra limitada.']]},
medo:{n:'Manto do Medo',o:'avatar',foco:'Vantagem em Intimidação.',op:[
 ['Incitar o Medo',2,'Ação','C, 1 minuto','SAB','','Amedronta um alvo a 18 m.'],
 ['Aura Perturbadora',3,'Ação bônus','C, 1 hora','','','Inimigos gastam deslocamento extra para se aproximar.'],
 ['Incitar o Pânico',5,'Ação','C, 1 minuto','SAB','','Até 8 alvos fogem ou atacam aleatoriamente.']]},
furia:{n:'Manto da Fúria',o:'avatar',foco:'Em combate, você e aliados a 3 m ganham +1,5 m de deslocamento.',op:[
 ['Incitar Fúria',2,'Ação bônus','C, 1 minuto','','','Até 3 aliados somam 1d4 ao dano corpo a corpo.'],
 ['Carga Mental',2,'Ação bônus','','','','Até 3 aliados avançam com a reação.'],
 ['Aura Sanguinária',3,'Ação bônus','C, 1 minuto','','','Todos a 18 m têm vantagem corpo a corpo.'],
 ['Fúria Esmagadora',5,'Ação','C, 1 minuto','CAR','','O alvo só pode fazer ataques corpo a corpo.']]},
alegria:{n:'Manto da Alegria',o:'avatar',foco:'Vantagem em Persuasão.',op:[
 ['Presença Suavizante',[1,7],'Ação bônus','','TEMP','x3','Até 3 criaturas ganham 3 PV temporários por ponto.'],
 ['Aura Reconfortante',2,'Ação bônus','C, 1 minuto','','','Até 3 aliados somam 1d4 em salvaguardas.'],
 ['Aura de Jubilação',3,'Ação bônus','C, 1 minuto','','','Desvantagem em Percepção e Investigação a 18 m.'],
 ['Farol da Recuperação',5,'Ação bônus','','','','Você e até 5 aliados repetem salvaguardas contra efeitos.']]},
ar:{n:'Mestre do Ar',o:'wujen',foco:'Sem dano de queda e ignora terreno difícil.',op:[
 ['Passo de Vento',[1,7],'Movimento','','','','Voa 6 m por ponto.'],
 ['Corrente de Vento',[1,7],'Ação','','FOR','x1d8 concussão','Linha de 9 m; derruba na falha.'],
 ['Manto de Ar',3,'Ação bônus','C, 10 minutos','','','Ataques contra você com desvantagem e a reação força a repetir.'],
 ['Forma de Vento',5,'Ação bônus','C, 10 minutos','','','Voo de 18 m.'],
 ['Forma de Névoa',6,'Ação','C, 1 minuto','','','Resistência física, só pode usar Disparada.'],
 ['Animar o Ar',7,'Ação','C, 1 hora','','','Convoca um elemental do ar.']]},
fogo:{n:'Mestre do Fogo',o:'wujen',foco:'Resistência a fogo e +2 no dano de fogo.',op:[
 ['Combustão',[1,7],'Ação','C, 1 minuto','CON','x1d10 fogo','O alvo pega fogo (1d6 por turno).'],
 ['Chama Giratória',3,'Ação','C, 1 minuto','AUTO','5','Cubo de fogo de 6 m: 5 de dano.'],
 ['Detonação',5,'Ação','','DES','7d6 fogo','Esfera de 6 m; derruba na falha.'],
 ['Forma de Fogo',5,'Ação bônus','C, 1 minuto','AUTO','3d6 fogo','Quem termina o turno ao seu lado sofre o dano.'],
 ['Animar o Fogo',7,'Ação','C, 1 hora','','','Convoca um elemental do fogo.']]},
forca:{n:'Mestre da Força',o:'wujen',foco:'Vantagem em testes de Força.',op:[
 ['Empurrar',[1,7],'Ação','','FOR','x1d8 força','Empurra 1,5 m por ponto.'],
 ['Mover Objeto',[2,7],'Ação','','','','Move objeto a 18 m (de 10 a 450 kg conforme os pontos).'],
 ['Armadura Inercial',2,'Ação','8 horas','','','CA base 14 + DES e resistência a força.'],
 ['Barreira Telecinética',3,'Ação','C, 10 minutos','','','Parede de 12 m.'],
 ['Agarrar Telecinético',3,'Ação','C, 1 minuto','FOR','','Agarra a 18 m; depois esmaga (1d6 por ponto) ou move.']]},
gelo:{n:'Mestre do Gelo',o:'wujen',foco:'Resistência a frio.',op:[
 ['Lança de Gelo',[1,7],'Ação','','DES','x1d8 frio','Alvo a 36 m com deslocamento pela metade.'],
 ['Folha de Gelo',2,'Ação','10 minutos','DES','','Chão escorregadio num raio de 6 m.'],
 ['Santuário Congelado',3,'Ação bônus','','TEMP','20','20 PV temporários.'],
 ['Chuva de Granizo',[5,7],'Ação','C, 1 minuto','CON','6d6+1d6 frio','Esfera de 6 m; prende no lugar.'],
 ['Barreira de Gelo',6,'Ação','C, 10 minutos','','','Parede de gelo de 18 m.']]},
luzescuridao:{n:'Mestre da Luz e Escuridão',o:'wujen',foco:'A escuridão a 9 m não atrapalha sua visão.',op:[
 ['Escuridão',[1,7],'Ação','','','','Escuridão mágica de 3 m de raio por ponto.'],
 ['Luz',2,'Ação','C, 1 minuto','DES','','Ilumina objeto ou alvo; ataques contra ele com vantagem.'],
 ['Bestas da Sombra',3,'Ação','C, 1 minuto','','','Convoca duas sombras.'],
 ['Feixe Radiante',[5,7],'Ação','C, 1 minuto','DES','6d6+1d6 radiante','Cega na falha.']]},
agua:{n:'Mestre da Água',o:'wujen',foco:'Natação igual ao deslocamento e respira na água.',op:[
 ['Dessecar',[1,7],'Ação','','CON','x1d10 necrótico','Seca o alvo a 18 m.'],
 ['Agarrar com Água',[2,7],'Ação','','FOR','2d6+1d6 concussão','Onda de 6 m: derruba e puxa.'],
 ['Chicote de Água',[3,7],'Ação','','DES','3d6+1d6 concussão','Linha de 18 m; reposiciona os alvos.'],
 ['Respiração na Água',5,'Ação','24 horas','','','Você e até 10 respiram debaixo d’água.'],
 ['Esfera de Água',6,'Ação','C, 1 minuto','DES','','Prende o alvo numa bolha.'],
 ['Animar a Água',7,'Ação','C, 1 hora','','','Convoca um elemental da água.']]},
clima:{n:'Mestre do Clima',o:'wujen',foco:'Resistência a raio e trovão.',op:[
 ['Passos em Nuvem',[1,7],'Ação','C, 10 minutos','','','Escada de nuvens de 6 m por ponto.'],
 ['Relâmpago Faminto',[1,7],'Ação','','DES','x1d8 elétrico','Alvo a 18 m (desvantagem com armadura pesada).'],
 ['Parede de Nuvens',2,'Ação','C, 10 minutos','','','Parede que bloqueia a visão.'],
 ['Tornado',2,'Ação','','FOR','1d6 concussão','Esfera de 6 m que reposiciona.'],
 ['Tiro de Relâmpago',[5,7],'Ação','','DES','6d6+1d6 elétrico','Linha de 18 m; você se teleporta nela.'],
 ['Parede de Trovão',6,'Ação','C, 10 minutos','CON','6d6 trovejante','Parede que empurra e derruba.'],
 ['Estrondo do Trovão',7,'Ação','','CON','8d6 trovejante','Esfera de 6 m; atordoa na falha.']]},
madeiraterra:{n:'Mestre da Madeira e da Terra',o:'wujen',foco:'+1 na CA.',op:[
 ['Animar Arma',[1,7],'Ação','','ATQ','x1d10 força','Sua arma voa até 9 m e ataca (+ dano normal da arma).'],
 ['Entortar Arma',2,'Ação','','FOR','','A arma do alvo não ataca até o próximo turno.'],
 ['Entortar Armadura',3,'Ação','','CON','','CA do alvo vira 10 + DES até o próximo turno.'],
 ['Muralha de Madeira',3,'Ação','C, 1 hora','','','Parede de madeira de 18 m.'],
 ['Forma Armada',6,'Ação bônus','C, 1 minuto','','','Resistência física.'],
 ['Animar a Terra',7,'Ação','C, 1 hora','','','Convoca um elemental da terra.']]},
flecha:{n:'Flecha Nômade',o:'nomade',foco:'Ataques à distância ignoram desvantagem.',op:[
 ['Dardo Veloz',[1,7],'Ação bônus','','AUTO','x1d10 psíquico','Dano extra no próximo acerto à distância.'],
 ['Projétil Teleguiado',2,'Reação','','','','Repete uma rolagem de ataque à distância.'],
 ['Arco Fiel',5,'Ação bônus','C, 1 minuto','','','Um ataque extra no início de cada turno.']]},
camaleao:{n:'Camaleão Nômade',o:'nomade',foco:'Vantagem em Furtividade.',op:[
 ['Camaleão',2,'Ação','','','','Tenta se esconder mesmo sem cobertura.'],
 ['Passo da Vista',[3,7],'Ação bônus','C, 1 minuto','','','Invisível (+1 alvo por ponto extra) até atacar.'],
 ['Invisibilidade Duradoura',7,'Ação bônus','C, 1 minuto','','','Invisível mesmo atacando.']]},
mentenomade:{n:'Mente Nômade',o:'nomade',foco:'Proficiência numa perícia, ferramenta ou idioma.',op:[
 ['Mente Errante',[2,6],'10 minutos','C','','','Uma perícia a cada 2 pontos por 1 hora.'],
 ['Encontrar Criatura',2,'1 hora','C, 1 hora','','','Descobre a região ou o plano de uma criatura.'],
 ['Estudo de Item',3,'1 hora','C, 1 hora','','','Efeito de Identificação.'],
 ['Discurso Psíquico',5,'Ação','1 hora','','','Entende e é entendido em qualquer idioma.'],
 ['Olho Errante',6,'Ação','C, 1 hora','','','Sensor invisível que se move 9 m.'],
 ['Olho Fantasma',7,'Ação','C, 1 hora','','','Sensor que atravessa objetos.']]},
passonomade:{n:'Passo Nômade',o:'nomade',foco:'Após se teleportar, +3 m de deslocamento no turno.',op:[
 ['Andar de Uma Dúzia de Passos',[1,7],'Ação bônus','','','','Teleporta 6 m por ponto.'],
 ['Âncora Nômade',1,'Ação','8 horas','','','Âncora para onde pode se teleportar.'],
 ['Passo Defensivo',2,'Reação','','','','+4 na CA contra o ataque e teleporta 3 m.'],
 ['Lá e Outra Vez',2,'Ação bônus','turno','','','Teleporta 6 m e pode voltar no fim do turno.'],
 ['Transposição',3,'Ação bônus','','','','Troca de lugar com um aliado a 18 m.'],
 ['Transposição Desagradável',5,'Ação','','SAB','','Troca de lugar com um inimigo a 36 m.'],
 ['Caravana Fantasma',6,'Ação','','','','Você e até 6 se teleportam até 1,5 km.'],
 ['Portão do Nômade',7,'Ação','C, 1 hora','','','Portal entre dois cubos até 1,5 km.']]},
restauracao:{n:'Restauração Psiônica',o:'imortal',foco:'Ação bônus: estabiliza quem está com 0 PV.',op:[
 ['Remendar Feridas',[1,7],'Ação','','CURA','x1d8','Toque cura 1d8 por ponto.'],
 ['Restaurar Saúde',3,'Ação','','','','Remove cego, surdo, paralisado, envenenado ou uma doença.'],
 ['Restaurar Vida',5,'Ação','','','','Revive com 1 PV quem morreu há até 1 minuto.'],
 ['Restaurar Vigor',7,'Ação','','','','Remove redução de atributo ou de PV máximo, ou 1 de exaustão.']]},
armapsi:{n:'Arma Psiônica',o:'imortal',foco:'A arma escolhida causa dano psíquico mágico.',op:[
 ['Arma Etérea',1,'Ação bônus','','DES','','O próximo golpe vira salvaguarda de DES em vez de ataque.'],
 ['Ataque Letal',[1,7],'Ação bônus','','AUTO','x1d10 psíquico','Dano extra no próximo acerto.'],
 ['Arma Superior',5,'Ação bônus','C, 10 minutos','','','A arma vira +3.']]}
};
const ORD={avatar:'Avatar',desperto:'Desperto',imortal:'Imortal',nomade:'Nômade',wujen:'Wu Jen'};
/* talentos: [nome, tipo, dano(escala por patamar), resumo] */
const T={
farol:['Farol','','','Ação bônus: emite luz colorida de 6 m por 1 hora.'],
fundirlamina:['Fundir Lâmina','','','Ação bônus: a arma gruda na mão por 1 minuto.'],
pontocego:['Ponto Cego','SAB','','Ação: fica invisível para um alvo até o fim do próximo turno.'],
desilusao:['Desilusão','','','Ação: só o alvo percebe um som ou imagem ilusória por 1 minuto.'],
feixe:['Feixe de Energia','DES','1d8','Ação: dano elemental à sua escolha a 27 m.'],
passoleve:['Passo Leve','','','Ação bônus: +3 m e levanta sem gastar movimento.'],
fundirmente:['Fundir Mente','','','Ação bônus: telepatia rápida e uma memória do alvo.'],
batida:['Batida Mental','CON','1d6','Ação: dano de força a 18 m e derruba.'],
impulso:['Impulso Mental','INT','1d10','Ação: dano psíquico a 36 m.'],
encanto:['Encanto Místico','CAR','','Ação: encanta um humanoide até o fim do próximo turno.'],
mao:['Mão Mística','','','Ação: move um objeto de até 4,5 kg a 9 m.'],
martelo:['Martelo Psíquico','FOR','1d6','Ação: dano de força a 36 m e empurra 3 m.']
};
const PSI=[4,6,14,17,27,32,38,44,57,64,64,64,64,64,64,64,64,71,71,71],LIM=[2,2,3,3,5,5,6,6,7,7,7,7,7,7,7,7,7,7,7,7],
 NT=[1,1,2,2,2,2,2,2,2,3,3,3,3,3,3,3,4,4,4,4],ND=[1,1,2,2,3,3,4,4,5,5,5,6,6,6,7,7,7,8,8,8];
return{D,ORD,T,PSI,LIM,NT,ND};
})();

