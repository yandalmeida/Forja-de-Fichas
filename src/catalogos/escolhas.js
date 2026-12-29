/* escolhas.js */
/* Forja de Fichas — escolhas de classe parecidas com invocações (manobras, metamagia, estilos, disciplinas, tiros, runas, maldições...). Resumos próprios.
 Grupo: id, n, cls, sub (regex na subclasse), v '14'|'24'|'*', pk (livro exigido), qtd [[nível,total]], umPor (uma opção por patamar), o [chave,nome,nível,resumo,fx,pk] */
window.ESC=(()=>{
const N=t=>({nota:t});
const MAN=[['emboscada','Emboscada',3,'Soma o dado a um teste de Furtividade ou de iniciativa (se não estiver incapacitado).',null,'tce'],
 ['isca','Isca e Troca',3,'No seu turno, gastando 1,5 m de movimento, troca de lugar com alguém voluntário a até 1,5 m, sem provocar ataques de oportunidade. Você ou essa pessoa soma o dado à CA até o começo do seu próximo turno.',null,'tce'],
 ['apoio','Apoio',3,'Reação quando uma criatura que você veja entra no alcance da sua arma corpo a corpo: ataca com ela e soma o dado ao dano.',null,'tce'],
 ['comandante','Golpe do Comandante',3,'Na ação Atacar, abre mão de um ataque e usa a ação bônus: um aliado que veja ou ouça você usa a reação para atacar com arma e soma o dado ao dano.'],
 ['presenca','Presença Imponente',3,'Soma o dado a um teste de Intimidação, Atuação ou Persuasão.',null,'tce'],
 ['desarme','Ataque Desarmante',3,'Soma o dado ao dano; o alvo faz FOR ou larga aos pés dele um item à sua escolha.'],
 ['distrair','Golpe Distrativo',3,'Soma o dado ao dano; o próximo ataque de outra pessoa contra o alvo, antes do seu próximo turno, tem vantagem.'],
 ['esquiva','Manobra Evasiva',3,'Ao se mover, soma o dado à CA até parar.'],
 ['finta','Ataque Fintado',3,'Ação bônus: vantagem no seu próximo ataque deste turno contra uma criatura a até 1,5 m. Se acertar, soma o dado ao dano.'],
 ['provocar','Ataque Provocante',3,'Soma o dado ao dano; o alvo faz SAB ou tem desvantagem para atacar quem não seja você até o fim do seu próximo turno.'],
 ['agarrar','Golpe Agarrador',3,'Logo depois de acertar corpo a corpo no seu turno, ação bônus para agarrar o alvo, somando o dado ao teste de Atletismo.',null,'tce'],
 ['estocada','Ataque Estendido',3,'No seu turno, aumenta em 1,5 m o alcance de um ataque corpo a corpo. Se acertar, soma o dado ao dano.'],
 ['manobrar','Ataque Manobrado',3,'Soma o dado ao dano; um aliado que veja ou ouça você usa a reação para andar até metade do deslocamento dele, sem provocar ataque de oportunidade do alvo.'],
 ['ameacar','Ataque Ameaçador',3,'Soma o dado ao dano; o alvo faz SAB ou fica amedrontado até o fim do seu próximo turno.'],
 ['aparar','Aparar',3,'Reação ao ser atingido corpo a corpo: reduz o dano em dado + DES.'],
 ['precisao','Ataque Preciso',3,'Soma o dado à rolagem de ataque, antes ou depois de rolar, mas antes do efeito.'],
 ['empurrar','Ataque Empurrão',3,'Soma o dado ao dano; alvo Grande ou menor faz FOR ou é empurrado 4,5 m.'],
 ['arremesso','Arremesso Rápido',3,'Ação bônus: ataca à distância com uma arma de arremesso, que pode sacar na hora, e soma o dado ao dano.',null,'tce'],
 ['reunir','Reunir',3,'Ação bônus: um aliado que veja ou ouça você ganha PV temporários iguais ao dado + CAR.'],
 ['riposte','Contra-ataque',3,'Reação quando alguém erra você corpo a corpo: ataque somando o dado ao dano.'],
 ['varrer','Ataque Amplo',3,'Ao acertar corpo a corpo, outra criatura a 1,5 m do alvo e ao seu alcance sofre o valor do dado, do mesmo tipo de dano, se a rolagem também a acertaria.'],
 ['avaliacao','Avaliação Tática',3,'Soma o dado a um teste de Investigação, História ou Intuição.',null,'tce'],
 ['derrubar','Ataque Derrubador',3,'Soma o dado ao dano; alvo Grande ou menor faz FOR ou cai.']];
/* nas regras de 2024 algumas manobras mudaram; as que saíram continuam no fim da lista para quem já usa */
const MAN24=(()=>{const X={esquiva:'Ação bônus: Desengajar e soma o dado à CA até o começo do seu próximo turno.',estocada:'Ação bônus: Disparada. Se andar 1,5 m em linha reta logo antes de acertar corpo a corpo neste turno, soma o dado ao dano.',aparar:'Reação ao sofrer dano corpo a corpo: reduz o dano em dado + FOR ou DES.',precisao:'Ao errar um ataque, soma o dado à rolagem.',reunir:'Ação bônus: um aliado a até 9 m que veja ou ouça você ganha PV temporários iguais ao dado + metade do nível de guerreiro.',isca:'No seu turno, gastando 1,5 m de movimento, troca de lugar com alguém voluntário a 1,5 m sem provocar ataques de oportunidade; você ou essa pessoa soma o dado à CA até o começo do seu próximo turno.',distrair:'Soma o dado ao dano; o próximo ataque de outra pessoa contra o alvo, antes do seu próximo turno, tem vantagem.',provocar:'Soma o dado ao dano; o alvo faz SAB ou tem desvantagem para atacar outros até o fim do seu próximo turno.',presenca:'Soma o dado a um teste de Atuação, Intimidação ou Persuasão.'},V=['apoio','agarrar','arremesso'];
 return[...MAN.filter(x=>!V.includes(x[0])).map(x=>{const y=x.slice(0,4);y[3]=X[x[0]]||x[3];return y}),
 ['gritobatalha','Grito de Batalha',3,'Ação bônus: até o começo do seu próximo turno, aliados a 9 m que ouçam você somam o dado ao dano do próximo acerto corpo a corpo.',null,'ww24'],['gritodesmor','Grito Desmoralizante',3,'Ação bônus: até o fim do seu próximo turno, inimigos a 9 m que ouçam você subtraem o dado do dano do próximo acerto corpo a corpo em outros alvos.',null,'ww24'],['saltoheroico','Salto Heroico',3,'Ação bônus: salta até 30 cm por ponto de Força. Quem estiver a 1,5 m do pouso faz FOR ou sofre o dado de concussão, metade se passar.',null,'ww24'],['golpemortal','Golpe Mortal',3,'Soma o dado ao dano; o alvo não recupera PV até o fim do seu próximo turno.',null,'ww24'],['protetora','Manobra Protetora',3,'Reação com arma corpo a corpo ou escudo, quando você ou alguém a 1,5 m é acertado: soma o dado à CA contra o ataque. Se ainda acertar, o alvo tem resistência ao dano.',null,'ww24'],
 ...MAN.filter(x=>V.includes(x[0])).map(x=>{const y=x.slice();y[1]+=' (2014)';return y})]})();
const META=[['cuidadosa','Magia Cuidadosa',1,'1 ponto: até CAR criaturas passam automaticamente na salvaguarda (2024: e não sofrem dano em sucesso parcial).'],
 ['distante','Magia Distante',1,'1 ponto: dobra o alcance (ou toque vira 9 m).'],['potencializada','Magia Potencializada',1,'1 ponto: rerrola até CAR dados de dano.'],
 ['estendida','Magia Estendida',1,'1 ponto: dobra a duração até 24 h (2024: vantagem para manter concentração).'],
 ['elevada','Magia Elevada',1,'3 pontos (2 no 2024): um alvo tem desvantagem na primeira salvaguarda.'],['acelerada','Magia Acelerada',1,'2 pontos: ação vira ação bônus.'],
 ['buscadora','Magia Buscadora',1,'2 pontos (1 no 2024): rerrola um ataque mágico que errou.',null,'tce'],['sutil','Magia Sutil',1,'1 ponto: sem componentes verbais e somáticos.'],
 ['transmutada','Magia Transmutada',1,'1 ponto: troca o tipo de dano entre ácido, frio, fogo, elétrico, veneno e trovão.',null,'tce'],
 ['duplicada','Magia Duplicada',1,'Pontos iguais ao círculo (1 no 2024): um segundo alvo para magia de alvo único.']];
const EST=[['arquearia','Arquearia',1,'+2 nos ataques à distância.',{atkDist:2}],['defesa','Defesa',1,'+1 na CA usando armadura.',{caArm:1}],['duelo','Duelismo',1,'+2 no dano com arma de uma mão e nenhuma outra.',{duelo:2}],
 ['grandes','Combate com Armas Grandes',1,'Rerrola 1 e 2 no dano de armas de duas mãos ou versáteis.',N('Armas Grandes: rerrola 1 e 2 no dano')],['protecao','Proteção',1,'Com escudo, reação para impor desvantagem num ataque contra aliado a 1,5 m.'],
 ['duasarmas','Combate com Duas Armas',1,'Soma o modificador ao dano do ataque da mão inábil.',N('Duas Armas: soma o modificador no ataque bônus')],
 ['cegas','Luta às Cegas',1,'Percepção às cegas de 3 m.',{sent:'Percepção às cegas 3 m'},'tce'],['intercep','Interceptação',1,'Reação: reduz em 1d10 + PB o dano de um aliado a 1,5 m.',null,'tce'],
 ['arremessoE','Combate com Arremesso',1,'Saca armas de arremesso no ataque e +2 no dano delas.',N('Arremesso: +2 no dano de armas de arremesso'),'tce'],
 ['desarmado','Combate Desarmado',1,'Golpes desarmados 1d6 (1d8 com as mãos livres); 1d4 em quem você agarra.',N('Combate Desarmado: golpe 1d6 / 1d8'),'tce'],
 ['tecnica','Técnica Superior',1,'Uma manobra e um dado de superioridade d6 por descanso curto.',{rs:{n:'Técnica Superior (d6)',max:1,rest:'curto',roll:'1d6'}},'tce'],
 ['abencoado','Guerreiro Abençoado',1,'Dois truques de clérigo (usa CAR).',null,'tce'],['druidico','Guerreiro Druídico',1,'Dois truques de druida (usa SAB).',null,'tce']];
const estDe=ks=>EST.filter(o=>ks.includes(o[0]));
const G=[
 {id:'manobras',n:'Manobras',cls:'guerreiro',sub:/(^|_)mestre$/,v:'*',qtd:[[3,3],[7,5],[10,7],[15,9]],dica:'Gastam um Dado de Superioridade (veja Recursos).',o:MAN,o24:MAN24},
 {id:'metamagia',n:'Metamagia',cls:'feiticeiro',v:'14',qtd:[[3,2],[10,3],[17,4]],dica:'Gastam Pontos de Feitiçaria; só uma opção por magia (exceto Potencializada).',o:META},
 {id:'metamagia24',n:'Metamagia',cls:'feiticeiro',v:'24',qtd:[[2,2],[10,4],[17,6]],dica:'Gastam Pontos de Feitiçaria; só uma opção por magia (exceto Potencializada e Buscadora).',o:META.map(x=>[x[0],x[1],x[2],x[3]])},
 {id:'estG',n:'Estilo de Luta',cls:'guerreiro',v:'14',qtd:[[1,1]],qtdSub:{re:/(^|_)campeao$/,lv:10},dica:'Os bônus de Arquearia, Defesa e Duelismo entram sozinhos na ficha.',o:EST.filter(o=>!['abencoado','druidico'].includes(o[0]))},
 {id:'estP',n:'Estilo de Luta',cls:'paladino',v:'14',qtd:[[2,1]],dica:'Os bônus entram sozinhos na ficha.',o:estDe(['defesa','duelo','grandes','protecao','cegas','intercep','abencoado'])},
 {id:'estR',n:'Estilo de Luta',cls:'patrulheiro',v:'14',qtd:[[2,1]],dica:'Os bônus entram sozinhos na ficha.',o:estDe(['arquearia','defesa','duelo','duasarmas','cegas','arremessoE','druidico'])},
 {id:'estB',n:'Estilo de Luta',cls:'cacador',v:'*',qtd:[[2,1]],dica:'Os bônus entram sozinhos na ficha.',o:estDe(['arquearia','duelo','grandes','duasarmas'])},
 {id:'cacador14',n:'Táticas do Caçador',cls:'patrulheiro',sub:/(^|_)cacador$/,v:'14',qtd:[[3,1],[7,2],[11,3],[15,4]],umPor:true,o:[
  ['colossos','Matador de Colossos',3,'1×/turno +1d8 contra alvo abaixo do PV máximo.',{nota:'Matador de Colossos: +1d8 1×/turno em alvo ferido'}],['gigantes','Matador de Gigantes',3,'Reação para atacar uma criatura Grande ou maior que ataque você.'],['hordas','Destruidor de Hordas',3,'1×/turno, ataque extra contra outra criatura a 1,5 m do alvo.'],
  ['escapar','Escapar da Horda',7,'Ataques de oportunidade contra você têm desvantagem.'],['multi','Defesa contra Ataques Múltiplos',7,'Após ser atingido, +4 na CA contra os ataques seguintes daquela criatura no turno.'],['aco','Vontade de Aço',7,'Vantagem contra ficar amedrontado.'],
  ['rajada','Rajada',11,'Ação: ataque à distância contra todos a 3 m de um ponto.'],['giro','Ataque Giratório',11,'Ação: ataque corpo a corpo contra todos ao seu alcance.'],
  ['evasao','Evasão',15,'Salvaguarda de DES: nenhum dano no sucesso, metade na falha.'],['mare','Resistir à Maré',15,'Quando alguém erra você corpo a corpo, reação para fazê-lo atacar outra criatura.'],['esquivasob','Esquiva Sobrenatural',15,'Reação: metade do dano de um ataque que você vê.']]},
 {id:'cacador24',n:'Táticas do Caçador',cls:'patrulheiro',sub:/^cacador$/,v:'24',qtd:[[3,1],[7,2]],umPor:true,dica:'No 2024 você pode trocar a escolha a cada descanso curto ou longo.',o:[
  ['colossos','Matador de Colossos',3,'1×/turno +1d8 contra alvo abaixo do PV máximo.',{nota:'Matador de Colossos: +1d8 1×/turno em alvo ferido'}],['hordas','Destruidor de Hordas',3,'1×/turno, ataque extra contra outra criatura a 1,5 m do alvo.'],
  ['escapar','Escapar da Horda',7,'Ataques de oportunidade contra você têm desvantagem.'],['multi','Defesa contra Ataques Múltiplos',7,'Após ser atingido, os ataques seguintes daquela criatura no turno têm desvantagem.']]},
 {id:'totem14',n:'Espíritos Totêmicos',cls:'barbaro',sub:/(^|_)totemico$/,v:'14',qtd:[[3,1],[6,2],[14,3]],umPor:true,o:[
  ['urso3','Urso (Espírito)',3,'Em fúria, resistência a todo dano exceto psíquico.',N('Totem do Urso: em fúria, resiste a tudo exceto psíquico')],['aguia3','Águia (Espírito)',3,'Em fúria e sem armadura pesada, oportunidade contra você tem desvantagem e Disparada como ação bônus.'],['lobo3','Lobo (Espírito)',3,'Em fúria, aliados têm vantagem contra inimigos a 1,5 m de você.'],
  ['alce3','Alce (Espírito)',3,'Em fúria e sem armadura pesada, +4,5 m de deslocamento.'],['tigre3','Tigre (Espírito)',3,'Em fúria, +3 m no salto em distância e +90 cm no salto em altura.'],
  ['urso6','Urso (Aspecto)',6,'Carga dobrada e vantagem em testes de FOR para empurrar, levantar ou quebrar.'],['aguia6','Águia (Aspecto)',6,'Enxerga até 1,6 km com clareza; penumbra não atrapalha a Percepção.'],['lobo6','Lobo (Aspecto)',6,'Rastreia em ritmo rápido e se move furtivamente em ritmo normal.'],
  ['alce6','Alce (Aspecto)',6,'Dobro do ritmo de viagem, para você e até dez companheiros a 18 m.'],['tigre6','Tigre (Aspecto)',6,'Proficiência em duas entre Acrobacia, Atletismo, Furtividade e Sobrevivência.'],
  ['urso14','Urso (Sintonia)',14,'Em fúria, inimigos a 1,5 m têm desvantagem para atacar outros que não você.'],['aguia14','Águia (Sintonia)',14,'Em fúria, voa no seu deslocamento (cai no fim do turno).'],['lobo14','Lobo (Sintonia)',14,'Em fúria, ao acertar, ação bônus para derrubar alvo Grande ou menor.'],
  ['alce14','Alce (Sintonia)',14,'Em fúria, ação bônus para atravessar alguém Grande ou menor: FOR ou cai e sofre 1d12 + FOR de concussão.'],['tigre14','Tigre (Sintonia)',14,'Em fúria, depois de andar 6 m em linha reta, ação bônus para mais um ataque corpo a corpo.']]},
 {id:'totem24',n:'Coração Selvagem',cls:'barbaro',sub:/^coracao$/,v:'24',qtd:[[3,1],[6,2],[14,3]],umPor:true,dica:'A Fúria da Natureza pode ser trocada a cada fúria; os outros ao subir de nível.',o:[
  ['urso','Urso (Fúria)',3,'Em fúria, resistência a todo dano exceto força, necrótico, psíquico e radiante.',N('Fúria do Urso: resiste a quase todo dano em fúria')],['aguia','Águia (Fúria)',3,'Ao entrar em fúria e como ação bônus, Disparada e Desengajar.'],['lobo','Lobo (Fúria)',3,'Em fúria, aliados têm vantagem contra inimigos a 1,5 m de você.'],
  ['coruja','Coruja (Aspecto)',6,'Visão no escuro de 18 m (ou +18 m).',{sent:'Aspecto da Coruja: visão no escuro +18 m'}],['pantera','Pantera (Aspecto)',6,'Deslocamento de escalada igual ao normal.'],['salmao','Salmão (Aspecto)',6,'Deslocamento de natação igual ao normal.'],
  ['falcao','Falcão (Poder)',14,'Em fúria, voa no seu deslocamento.'],['leao','Leão (Poder)',14,'Em fúria, inimigos a 1,5 m têm desvantagem para atacar outros que não você.'],['carneiro','Carneiro (Poder)',14,'Em fúria, ao acertar corpo a corpo, derruba alvo Grande ou menor.']]},
 {id:'disciplinas',n:'Disciplinas Elementais',cls:'monge',sub:/(^|_)elementos$/,v:'14',qtd:[[3,1],[6,2],[11,3],[17,4]],dica:'Você também conhece Sintonia Elemental de graça. Disciplinas gastam ki.',o:[
  ['presas','Presas da Serpente de Fogo',3,'1 ki: alcance +3 m nos golpes, dano de fogo; +1 ki por +1d10 de fogo.'],['punho4','Punho dos Quatro Trovões',3,'2 ki: Onda Trovejante.'],['punhoar','Punho do Ar Contínuo',3,'Ação e 2 ki: alguém a até 9 m faz FOR; se falhar, 3d10 de concussão (+1d10 por ki a mais), empurrado até 6 m e caído; se passar, metade, sem ser empurrado.',{roll:'3d10'}],
  ['rajadaV','Corrida dos Espíritos do Vendaval',3,'2 ki: Lufada de Vento.'],['rio','Moldar o Rio Corrente',3,'1 ki: molda água e gelo num cubo de 9 m.'],['cinza','Golpe de Cinzas Varredor',3,'2 ki: Mãos Flamejantes.'],['chicote','Chicote d\'Água',3,'Ação e 2 ki: alguém que veja a até 9 m faz DES; se falhar, 3d10 de concussão (+1d10 por ki a mais) e você o derruba ou o puxa até 7,5 m; se passar, metade, sem puxar nem derrubar.',{roll:'3d10'}],
  ['ventonorte','Aperto do Vento Norte',6,'3 ki: Imobilizar Pessoa.'],['gongo','Gongo do Cume',6,'3 ki: Despedaçar.'],
  ['montanha','Defesa da Montanha Eterna',17,'5 ki: Pele de Pedra em você.'],['fenix','Chamas da Fênix',11,'4 ki: Bola de Fogo.'],['nevoaE','Postura da Névoa',11,'4 ki: Forma Gasosa em você.'],['ventoE','Cavalgar o Vento',11,'4 ki: Voo em você.'],
  ['inverno','Sopro do Inverno',17,'6 ki: Cone de Frio.'],['chamaF','Rio de Chama Faminta',17,'5 ki: Muralha de Fogo.'],['terra','Onda de Terra Revolta',17,'6 ki: Muralha de Pedra.']]},
 {id:'tiros',n:'Tiros Arcanos',cls:'guerreiro',sub:/(^|_)arqueiro$/,v:'*',qtd:[[3,2],[7,3],[10,4],[15,5],[18,6]],dica:'Dois usos por descanso curto, um por turno. Dano extra aumenta no 18º.',o:[
  ['banir','Flecha Banidora',3,'CAR ou é banido para a Agrestia das Fadas até o fim do seu próximo turno (+2d6 de energia no 18º).'],['seduzir','Flecha Sedutora',3,'+2d6 psíquico (4d6 no 18º); SAB ou fica enfeitiçado por um aliado.',{roll:'2d6'}],
  ['explosiva','Flecha Explosiva',3,'Explode: 2d6 de energia (4d6 no 18º) em todos a 3 m.',{roll:'2d6'}],['debil','Flecha Debilitante',3,'+2d6 necrótico (4d6); CON ou causa metade do dano com armas.',{roll:'2d6'}],
  ['agarr','Flecha Agarradora',3,'+2d6 veneno (4d6); espinhos reduzem o deslocamento e ferem quem se move.',{roll:'2d6'}],['perfur','Flecha Perfurante',3,'Atravessa uma linha de 9 m: 1d6 perfurante extra (2d6) em cada um (DES metade).',{roll:'1d6'}],
  ['busca','Flecha Buscadora',3,'Acerta uma criatura que você viu no último minuto, desviando de cobertura: +1d6 de energia (2d6) (DES metade).',{roll:'1d6'}],['sombria','Flecha Sombria',3,'+2d6 psíquico (4d6); SAB ou fica sem ver além de 1,5 m.',{roll:'2d6'}]]},
 {id:'runas',n:'Runas',cls:'guerreiro',sub:/(^|_)runico$/,v:'*',qtd:[[3,2],[7,3],[10,4],[15,5]],dica:'Cada runa invocada volta num descanso curto ou longo (duas vezes por descanso no 15º).',o:[
  ['nuvem','Runa da Nuvem',3,'Vantagem em Prestidigitação e Enganação. Invocar: reação quando você ou alguém que veja a até 9 m é acertado por um ataque; outra criatura a até 9 m, menos o atacante, vira o alvo, com a mesma rolagem.',{rs:{n:'Runa da Nuvem',max:1,rest:'curto'}}],
  ['fogo','Runa do Fogo',3,'Proficiência dobrada com ferramentas. Invocar: ao acertar com arma, +2d6 de fogo, e o alvo faz FOR ou fica impedido por 1 minuto, sofrendo 2d6 de fogo no começo de cada turno; repete no fim do turno.',{rs:{n:'Runa do Fogo',max:1,rest:'curto',roll:'2d6'}}],
  ['gelo','Runa do Gelo',3,'Vantagem em Adestrar Animais e Intimidação. Invocar: ação bônus, +2 em testes e salvaguardas de FOR e CON por 10 minutos.',{rs:{n:'Runa do Gelo',max:1,rest:'curto'}}],
  ['pedra','Runa da Pedra',3,'Vantagem em Intuição e visão no escuro de 36 m. Invocar: reação quando alguém que veja termina o turno a até 9 m; faz SAB ou fica enfeitiçado por 1 minuto, incapacitado e com deslocamento 0; repete no fim de cada turno.',{sent:'Runa da Pedra: visão no escuro 36 m',rs:{n:'Runa da Pedra',max:1,rest:'curto'}}],
  ['colina','Runa da Colina',7,'Vantagem em salvaguardas contra envenenado e resistência a veneno. Invocar: ação bônus, resistência a dano contundente, cortante e perfurante por 1 minuto.',{nota:'Runa da Colina: resistência a veneno',rs:{n:'Runa da Colina',max:1,rest:'curto'}}],
  ['tempestade','Runa da Tempestade',7,'Vantagem em Arcanismo e não é surpreendido, a não ser incapacitado. Invocar: ação bônus, por 1 minuto, reação para dar vantagem ou desvantagem a um ataque, teste ou salvaguarda seu ou de alguém que veja a até 18 m.',{rs:{n:'Runa da Tempestade',max:1,rest:'curto'}}]]},
 {id:'rituais',n:'Rituais Vermelhos',cls:'cacador',v:'*',qtd:[[1,1],[6,2],[11,3],[14,4]],dica:'Primais no 1º, 6º e 11º; um esotérico a partir do 14º.',o:[
  ['chamas','Ritual das Chamas',1,'Dano do ritual é de fogo.'],['gelo','Ritual do Congelamento',1,'Dano do ritual é de frio.'],['tempestade','Ritual da Tempestade',1,'Dano do ritual é elétrico.'],
  ['rugido','Ritual do Rugido (esotérico)',14,'Dano do ritual é trovejante.'],['eter','Ritual do Éter (esotérico)',14,'Dano do ritual é psíquico.'],['morto','Ritual do Morto (esotérico)',14,'Dano do ritual é necrótico.']]},
 {id:'maldicoes',n:'Maldições de Sangue',cls:'cacador',v:'*',qtd:[[2,1],[5,2],[9,3],[13,4],[16,5],[20,6]],dica:'Gastam um uso de Sangue Maldito. Amplificar custa um dado do ritual em dano.',o:[
  ['amarracao','Maldição da Amarração',2,'Ação bônus: alvo maior que você a 6 m faz FOR ou fica com deslocamento 0. Amplificada: qualquer tamanho e dura até passar.'],
  ['semolhos','Maldição do Sem Olhos',2,'Ação bônus: o próximo ataque de uma criatura a 18 m sofre −SAB. Amplificada: todos os ataques até seu turno.'],
  ['fantoche','Maldição do Fantoche Caído',2,'Reação quando alguém cai a 9 m: ele faz um último ataque. Amplificada: +SAB no ataque e no dano.'],
  ['desvio','Maldição do Desvio',2,'Reação quando um inimigo conjura: +SAB na sua salvaguarda. Amplificada: aliados a 1,5 m também.'],
  ['marcado','Maldição do Marcado',2,'Ação bônus: o dano do ritual no alvo dobra até o fim do turno. Amplificada: tira a resistência dele ao tipo do ritual.'],
  ['mutuo','Maldição do Sofrimento Mútuo',2,'Ação bônus: quem acertar você sofre metade como necrótico por SAB rodadas. Amplificada: 1 minuto e ignora resistência.'],
  ['quebra','Maldição do Quebrador de Feitiços',2,'Reação: desvantagem num ataque mágico contra você. Amplificada: teste de SAB (CD 10 + círculo) para anular a magia.'],
  ['purgacao','Maldição da Purgação',2,'Ação bônus: uma criatura a 18 m repete a salvaguarda contra envenenado. Amplificada: também cego, surdo ou paralisado.']]},
 {id:'mutagenicos',n:'Fórmulas Mutagênicas',cls:'cacador',sub:/(^|_)mutante$/,v:'*',qtd:[[3,3],[7,4],[11,5],[15,6],[18,7]],dica:'Nível de mutação = nível ÷ 4 (arredondado para cima). Os efeitos valem enquanto o mutagênico estiver ativo.',o:[
  ['celeridade','Celeridade',3,'+mutação em DES (e no máximo). Colateral: −mutação em SAB.'],['familiar','Familiarizado',3,'Vantagem em testes de INT. Colateral: desvantagem em testes de CAR.'],
  ['impermeavel','Impermeável',3,'Resistência a perfurante. Colateral: vulnerável a cortante.'],['mobilidade','Mobilidade',3,'Imune a agarrado e impedido (paralisado no 11º). Colateral: −2 × mutação na iniciativa.'],
  ['noturna','Visão Noturna',3,'Visão no escuro 18 m (ou +18 m). Colateral: sensibilidade à luz solar.'],['potencia','Potência',3,'+mutação em FOR (e no máximo). Colateral: −mutação em DES.'],
  ['rapidez','Rapidez',3,'+4,5 m de deslocamento (6 m no 15º). Colateral: desvantagem em testes de DES.'],['sagacidade','Sagacidade',3,'+mutação em SAB (e no máximo). Colateral: −mutação na CA.'],
  ['protegido','Protegido',3,'Resistência a cortante. Colateral: vulnerável a concussão.'],['inquebravel','Inquebrável',3,'Resistência a concussão. Colateral: vulnerável a perfurante.'],
  ['cautela','Cautela',3,'+2 × mutação na iniciativa. Colateral: desvantagem em Percepção.'],['reconstrucao','Reconstrução',7,'Em combate, regenera 2 × mutação PV por turno. Colateral: −3 m de deslocamento.'],
  ['eterM','Éter',11,'Voo de 6 m. Colateral: desvantagem em testes de FOR e DES.'],['crueldade','Crueldade',11,'Ação bônus de ataque com arma. Colateral: desvantagem em salvaguardas.'],
  ['precisaoM','Precisão',11,'Crítico com 19–20 (18–20 a partir do 12º). Colateral: curas recebidas pela metade.']]},
 {id:'opc_barbaro',n:'Características opcionais',cls:'barbaro',v:'14',opc:true,qtd:[[3,1],[7,2]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['conhprim','Conhecimento Primitivo',3,'Proficiência em uma perícia da lista inicial do bárbaro, e em mais uma no 10º. Marque-as em Perícias.',null,'tce'],
  ['bote','Bote Instintivo',7,'Ao entrar em fúria, pode andar até metade do seu deslocamento na mesma ação bônus.',null,'tce']]},
 {id:'opc_bardo',n:'Características opcionais',cls:'bardo',v:'14',opc:true,qtd:[[2,1],[4,2]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['inspmag','Inspiração Mágica',2,'Quem tem um dado da sua Inspiração de Bardo pode gastá-lo ao conjurar uma magia que cure ou cause dano: rola o dado e soma o resultado à cura ou ao dano de um dos alvos.',null,'tce'],
  ['versbardo','Versatilidade de Bardo',4,'A cada Aumento de Atributo, pode trocar uma perícia da sua Aptidão por outra em que seja proficiente, ou um truque de bardo por outro da lista.',null,'tce']]},
 {id:'opc_bruxo',n:'Características opcionais',cls:'bruxo',v:'14',opc:true,qtd:[[4,1]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['versmist','Versatilidade Mística',4,'A cada Aumento de Atributo, pode trocar um truque de bruxo, a Dádiva do Pacto ou, a partir do 12º, uma magia da Arcana Mística por outra do mesmo círculo. Invocações cujos requisitos deixar de cumprir também são trocadas.',null,'tce']]},
 {id:'opc_clerigo',n:'Características opcionais',cls:'clerigo',v:'14',opc:true,qtd:[[2,1],[4,2],[8,3]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['poderdiv','Aproveitar Poder Divino',2,'Ação bônus: gasta um uso de Canalizar Divindade e recupera um espaço de magia gasto, de círculo até metade da proficiência (arredondada para cima). 1 uso por descanso longo, 2 no 6º e 3 no 18º.',{rs:{n:'Aproveitar Poder Divino',rest:'longo',max:(c,n)=>n>=18?3:n>=6?2:1}},'tce'],
  ['verstruque','Versatilidade em Truques',4,'A cada Aumento de Atributo, pode trocar um truque de clérigo que conheça por outro da lista da classe.',null,'tce'],
  ['golpesabenc','Golpes Abençoados',8,'Ao causar dano com um truque ou ataque com arma, causa mais 1d8 radiante. 1×/turno. Substitui Golpe Divino ou Conjuração Potente.',{tira:/^(golpe divino|conjuração (potente|poderosa))$/i},'tce']]},
 {id:'opc_druida',n:'Características opcionais',cls:'druida',v:'14',opc:true,qtd:[[2,1],[4,2]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['compselv','Companheiro Selvagem',2,'Ação: gasta um uso de Forma Selvagem para conjurar Encontrar Familiar sem componentes materiais. O familiar é uma fada e some depois de metade do seu nível de druida em horas.',null,'tce'],
  ['verstruque','Versatilidade em Truques',4,'A cada Aumento de Atributo, pode trocar um truque de druida que conheça por outro da lista da classe.',null,'tce']]},
 {id:'opc_feiticeiro',n:'Características opcionais',cls:'feiticeiro',v:'14',opc:true,qtd:[[4,1],[5,2]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['versfeit','Versatilidade de Feiticeiro',4,'A cada Aumento de Atributo, pode trocar uma opção de Metamágica ou um truque de feiticeiro por outro.',null,'tce'],
  ['orientmag','Orientação Mágica',5,'Ao falhar num teste de atributo, gasta 1 Ponto de Feitiçaria para rolar o d20 de novo. Fica com o novo resultado.',null,'tce']]},
 {id:'opc_guerreiro',n:'Características opcionais',cls:'guerreiro',v:'14',opc:true,qtd:[[4,1]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['versmarcial','Versatilidade Marcial',4,'A cada Aumento de Atributo, pode trocar um estilo de luta que conheça por outro da classe. Se conhecer manobras do Mestre de Batalha, também pode trocar uma.',null,'tce']]},
 {id:'opc_ladino',n:'Características opcionais',cls:'ladino',v:'14',opc:true,qtd:[[3,1]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['mirafirme','Mira Firme',3,'Ação bônus, se ainda não se moveu no turno: vantagem no seu próximo ataque deste turno. Depois, o seu deslocamento fica 0 até o fim do turno.',null,'tce']]},
 {id:'opc_mago',n:'Características opcionais',cls:'mago',v:'14',opc:true,qtd:[[3,1]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['formtruque','Fórmulas de Truques',3,'Ao terminar um descanso longo, consulta o grimório e pode trocar um truque de mago que conheça por outro da lista.',null,'tce']]},
 {id:'opc_monge',n:'Características opcionais',cls:'monge',v:'14',opc:true,qtd:[[2,1],[3,2],[4,3],[5,4]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['armaded','Arma Dedicada',2,'Ao terminar um descanso curto ou longo, toca uma arma simples ou marcial em que seja proficiente e que não seja Pesada nem Especial. Ela vira arma de monge até você usar isto de novo.',null,'tce'],
  ['atqki','Ataque Alimentado por Ki',3,'Se gastar 1 ou mais pontos de ki como parte da sua ação, pode fazer um ataque desarmado ou com arma de monge como ação bônus no mesmo turno.',null,'tce'],
  ['curaacel','Cura Acelerada',4,'Ação e 2 pontos de ki: rola o dado de Artes Marciais e recupera esse valor + proficiência em PV.',null,'tce'],
  ['mirafocada','Mira Focada',5,'Ao errar um ataque, gasta de 1 a 3 pontos de ki e soma 2 à rolagem por ponto. No combate automático, o site oferece o primeiro ponto (+2).',null,'tce']]},
 {id:'opc_paladino',n:'Características opcionais',cls:'paladino',v:'14',opc:true,qtd:[[3,1],[4,2]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['poderdiv','Aproveitar Poder Divino',3,'Ação bônus: gasta um uso de Canalizar Divindade e recupera um espaço de magia gasto, de círculo até metade da proficiência (arredondada para cima). 1 uso por descanso longo, 2 no 7º e 3 no 15º.',{rs:{n:'Aproveitar Poder Divino',rest:'longo',max:(c,n)=>n>=15?3:n>=7?2:1}},'tce'],
  ['versmarcial','Versatilidade Marcial',4,'A cada Aumento de Atributo, pode trocar um estilo de luta que conheça por outro da classe.',null,'tce']]},
 {id:'opc_patrulheiro',n:'Características opcionais',cls:'patrulheiro',v:'14',opc:true,qtd:[[1,2],[2,3],[3,4],[4,5],[10,6]],dica:'Do Caldeirão de Tasha, se o mestre permitir. As que substituem uma característica tiram a antiga da ficha.',o:[
  ['inimfav','Inimigo Favorecido',1,'Ao acertar um ataque, pode marcar o alvo por 1 minuto, com concentração. Na primeira vez em cada turno que acertar e causar dano a ele, inclusive ao marcar, causa mais 1d4 (1d6 no 6º, 1d8 no 14º). Usos iguais à proficiência por descanso longo. Conta para Matador de Inimigos. Substitui Inimigo Favorito.',{tira:/^inimigo favorito$/i,rs:{n:'Inimigo Favorecido',max:'pb',rest:'longo'}},'tce'],
  ['explhabil','Explorador Hábil',1,'Sagaz: dobra a proficiência em uma perícia em que já seja proficiente e aprende 2 idiomas. Andarilho (6º): +1,5 m de deslocamento, e escala e nada com o mesmo deslocamento. Incansável (10º): com uma ação, ganha 1d8 + SAB PV temporários (mínimo 1), usos iguais à proficiência por descanso longo; e cada descanso curto tira 1 nível de exaustão. Substitui Explorador Natural.',{tira:/^explorador natural$/i,rs:{n:'Incansável',rest:'longo',roll:'sab8',max:(c,n)=>n>=10?c.pb:-1}},'tce'],
  ['focodruid','Foco Druídico',2,'Pode usar um foco druídico para conjurar as magias de patrulheiro.',null,'tce'],
  ['consprimal','Consciência Primal',3,'Aprende Falar com Animais (3º nível), Sentido das Feras (5º), Falar com Plantas (9º), Localizar Criatura (13º) e Comunhão com a Natureza (17º), fora do limite. Conjura cada uma 1×/descanso longo sem gastar espaço. Substitui Consciência Primitiva.',{tira:/^consciência primitiva$/i,rs:{n:'Consciência Primal (uma vez cada magia)',rest:'longo',max:(c,n)=>n>=17?5:n>=13?4:n>=9?3:n>=5?2:1}},'tce'],
  ['versmarcial','Versatilidade Marcial',4,'A cada Aumento de Atributo, pode trocar um estilo de luta que conheça por outro da classe.',null,'tce'],
  ['veunat','Véu da Natureza',10,'Ação bônus: você e o que veste e carrega ficam invisíveis até o começo do seu próximo turno. Usos iguais à proficiência por descanso longo. Substitui Mimetismo.',{tira:/^mimetismo$/i,rs:{n:'Véu da Natureza',max:'pb',rest:'longo'}},'tce']]}
,
 {id:'dragao',n:'Ancestral Dracônico',cls:'feiticeiro',sub:/(^|_)draconica$/,v:'*',qtd:[[1,1]],dica:'Define o tipo de dano da Afinidade Elemental (no 6º nível): somar o CAR ao dano das magias desse tipo.',o:[
  ['acido','Ácido (preto ou cobre)',1,'Afinidade Elemental com dano ácido.'],
  ['eletrico','Elétrico (azul ou bronze)',1,'Afinidade Elemental com dano elétrico.'],
  ['fogo','Fogo (latão, ouro ou vermelho)',1,'Afinidade Elemental com dano de fogo.'],
  ['veneno','Veneno (verde)',1,'Afinidade Elemental com dano de veneno.'],
  ['frio','Frio (prata ou branco)',1,'Afinidade Elemental com dano de frio.']]},
 {id:'genio',n:'Tipo de Gênio',cls:'bruxo',sub:/(^|_)genio$/,v:'*',qtd:[[1,1]],dica:'Define o dano da Ira do Gênio (1× por turno, ao acertar: + bônus de proficiência) e as magias extras.',o:[
  ['dao','Dao (terra)',1,'Ira do Gênio com dano de concussão.'],
  ['djinni','Djinni (ar)',1,'Ira do Gênio com dano trovejante.'],
  ['efreeti','Efreeti (fogo)',1,'Ira do Gênio com dano de fogo.'],
  ['marid','Marid (água)',1,'Ira do Gênio com dano de frio.']]}
];
const qtdDe=(g,n,sk)=>{if(typeof g.qtd==='function')return g.qtd(n,sk);let r=0;g.qtd.forEach(([l,v])=>{if(n>=l)r=v});if(g.qtdSub&&g.qtdSub.re.test(sk||'')&&n>=g.qtdSub.lv)r++;return r};
return{G,qtdDe}})();

