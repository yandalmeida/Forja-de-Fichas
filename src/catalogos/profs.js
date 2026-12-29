/* profs.js */
/* Forja de Fichas — idiomas, ferramentas e maestria em armas (2024). Resumos próprios. */
window.PROFS=(()=>{
const IDI={comuns:['Comum','Língua de Sinais Comum','Anão','Dracônico','Élfico','Gigante','Gnômico','Goblin','Halfling','Orc'],raros:['Abissal','Celestial','Dialeto Subterrâneo','Druídico','Gíria de Ladrão','Infernal','Primordial','Silvestre']};
/* [chave, nome, atributo sugerido, grupo] */
const FER=[['ladrao','Ferramentas de ladrão','des','Outras'],['disfarce','Kit de disfarce','car','Kits'],['falsificacao','Kit de falsificação','des','Kits'],['herbalismo','Kit de herbalismo','int','Kits'],['venenos','Kit de venenos','int','Kits'],['navegador','Ferramentas de navegador','sab','Outras'],
 ['alquimista','Suprimentos de alquimista','int','Artesão'],['cervejeiro','Suprimentos de cervejeiro','int','Artesão'],['caligrafo','Suprimentos de calígrafo','des','Artesão'],['carpinteiro','Ferramentas de carpinteiro','for','Artesão'],['cartografo','Ferramentas de cartógrafo','sab','Artesão'],['sapateiro','Ferramentas de sapateiro','des','Artesão'],['cozinheiro','Utensílios de cozinheiro','sab','Artesão'],['vidreiro','Ferramentas de vidreiro','int','Artesão'],['joalheiro','Ferramentas de joalheiro','int','Artesão'],['coureiro','Ferramentas de coureiro','des','Artesão'],['pedreiro','Ferramentas de pedreiro','for','Artesão'],['pintor','Suprimentos de pintor','sab','Artesão'],['oleiro','Ferramentas de oleiro','int','Artesão'],['ferreiro','Ferramentas de ferreiro','for','Artesão'],['funileiro','Ferramentas de funileiro','des','Artesão'],['tecelao','Ferramentas de tecelão','des','Artesão'],['entalhador','Ferramentas de entalhador','des','Artesão'],
 ['dados','Jogo de dados','sab','Jogos'],['cartas','Baralho','sab','Jogos'],['xadrez','Xadrez de dragão','int','Jogos'],['tres','Três Dragões','sab','Jogos'],
 ['alaude','Alaúde','car','Instrumentos'],['flauta','Flauta','car','Instrumentos'],['flautapa','Flauta de pã','car','Instrumentos'],['gaita','Gaita de foles','car','Instrumentos'],['lira','Lira','car','Instrumentos'],['tambor','Tambor','car','Instrumentos'],['trompa','Trompa','car','Instrumentos'],['xilofone','Saltério','car','Instrumentos'],['charamela','Charamela','car','Instrumentos'],['viola','Viola','car','Instrumentos'],
 ['vterrestre','Veículos terrestres','sab','Veículos'],['vaquatico','Veículos aquáticos','sab','Veículos']];
const FN=Object.fromEntries(FER.map(x=>[x[0],x]));
/* Ferramentas e idiomas que a classe dá ou deixa escolher na criação */
const CLS={ladino:{fixo:['ladrao'],idi:['Gíria de Ladrão'],idiQ:1},druida:{fixo:['herbalismo'],idi:['Druídico']},artifice:{fixo:['ladrao','funileiro'],q:1,de:'Artesão'},bardo:{q:3,de:'Instrumentos'},monge:{q:1,de:'Artesão|Instrumentos'},cozinheiro:{fixo:['cozinheiro']},academico:{q:2,de:'Artesão|Instrumentos|Jogos|Kits|Outras|Veículos'},patrulheiro:{}};
/* Maestria em armas (2024): [nome da arma, propriedade] */
const MPROP={trespassar:['Trespassar','Ao acertar, faz um segundo ataque contra outra criatura a 1,5 m do alvo e ao seu alcance; esse dano não soma o modificador (1×/turno).'],raspao:['Raspão','Ao errar, causa dano igual ao modificador de atributo usado.'],talho:['Talho','O ataque extra da arma leve faz parte da ação de Ataque, não da ação bônus (1×/turno).'],empurrao:['Empurrão','Ao acertar, empurra o alvo Grande ou menor até 3 m.'],enfraquecer:['Enfraquecer','Ao acertar, o alvo tem desvantagem no próximo ataque antes do seu próximo turno.'],lentidao:['Lentidão','Ao acertar e causar dano, reduz o deslocamento do alvo em 3 m até seu próximo turno.'],derrubar:['Derrubar','Ao acertar, o alvo faz CON (CD 8 + mod + PB) ou cai.'],afligir:['Afligir','Ao acertar e causar dano, você tem vantagem no próximo ataque contra o alvo antes do fim do seu próximo turno.']};
const MAEST={'Adaga':'talho','Azagaia':'lentidao','Bordão':'derrubar','Clava':'lentidao','Clava grande':'empurrao','Foice curta':'talho','Lança':'enfraquecer','Maça':'enfraquecer','Machadinha':'afligir','Martelo leve':'talho','Dardo':'afligir','Besta leve':'lentidao','Arco curto':'afligir','Funda':'lentidao',
 'Alabarda':'trespassar','Chicote':'lentidao','Cimitarra':'talho','Espada curta':'afligir','Espada longa':'enfraquecer','Espada grande':'raspao','Glaive':'raspao','Machado de batalha':'derrubar','Machado grande':'trespassar','Malho':'derrubar','Mangual':'enfraquecer','Martelo de guerra':'empurrao','Maça estrela':'enfraquecer','Picareta de guerra':'enfraquecer','Rapieira':'afligir','Tridente':'derrubar','Arco longo':'lentidao','Besta de mão':'afligir','Besta pesada':'empurrao','Lança de montaria':'derrubar','Pique':'empurrao','Zarabatana':'afligir','Mosquete':'lentidao','Pistola':'afligir'};
const SIMPLES=['Adaga','Azagaia','Bordão','Clava','Clava grande','Foice curta','Lança','Maça','Machadinha','Martelo leve','Dardo','Besta leve','Arco curto','Funda'];
const opM=(filt)=>Object.keys(MAEST).filter(filt).map(n=>['w:'+n,n+' — '+MPROP[MAEST[n]][0],1,MPROP[MAEST[n]][1]]);
const corpo=n=>!/Arco|Besta|Funda|Dardo|Zarabatana|Mosquete|Pistola/.test(n);
const GRUPOS=[
 {id:'maestB',n:'Maestria em Armas',cls:'barbaro',v:'24',qtd:[[1,2],[4,3],[10,4]],dica:'Você usa a propriedade de maestria dessas armas. Pode trocar uma escolha a cada descanso longo.',o:opM(corpo)},
 {id:'maestG',n:'Maestria em Armas',cls:'guerreiro',v:'24',qtd:[[1,3],[4,4],[10,5],[16,6]],dica:'Você usa a propriedade de maestria dessas armas. Pode trocar uma escolha a cada descanso longo.',o:opM(()=>true)},
 {id:'maestP',n:'Maestria em Armas',cls:'paladino',v:'24',qtd:[[1,2]],dica:'Pode trocar uma escolha a cada descanso longo.',o:opM(()=>true)},
 {id:'maestR',n:'Maestria em Armas',cls:'patrulheiro',v:'24',qtd:[[1,2]],dica:'Pode trocar uma escolha a cada descanso longo.',o:opM(()=>true)},
 {id:'maestL',n:'Maestria em Armas',cls:'ladino',v:'24',qtd:[[1,2]],dica:'Armas simples, ou marciais com acuidade ou leves. Pode trocar a cada descanso longo.',o:opM(n=>SIMPLES.includes(n)||['Chicote','Cimitarra','Espada curta','Rapieira','Besta de mão'].includes(n))},
 {id:'ordemD',n:'Ordem Divina',cls:'clerigo',v:'24',qtd:[[1,1]],o:[['protetor','Protetor',1,'Proficiência em armas marciais e armaduras pesadas.',{nota:'Ordem Divina (Protetor): armas marciais e armaduras pesadas'}],['taumaturgo','Taumaturgo',1,'Um truque de clérigo extra e soma SAB (mín. +1) aos testes de Arcanismo e Religião.',{skAdd:{arca:'sab',reli:'sab'},nota:'Ordem Divina (Taumaturgo): +1 truque; +SAB em Arcanismo e Religião'}]]},
 {id:'ordemP',n:'Ordem Primal',cls:'druida',v:'24',qtd:[[1,1]],o:[['mago','Mago',1,'Um truque de druida extra e soma SAB (mín. +1) aos testes de Arcanismo e Natureza.',{skAdd:{arca:'sab',natu:'sab'},nota:'Ordem Primal (Mago): +1 truque; +SAB em Arcanismo e Natureza'}],['guardiao','Guardião',1,'Proficiência em armas marciais e armaduras médias.',{nota:'Ordem Primal (Guardião): armas marciais e armaduras médias'}]]}];
return{IDI,FER,FN,CLS,MPROP,MAEST,GRUPOS}})();
window.PROFS.GRUPOS.push({id:'maestT',n:'Maestria (Mestre de Armas)',feat:'mestrearmas',v:'*',max:1,dica:'O talento Mestre de Armas dá a maestria de mais um tipo de arma com que você tenha proficiência. Pode trocar a cada descanso longo.',o:window.PROFS.GRUPOS[1].o});
if(window.ESC)window.ESC.G.push(...window.PROFS.GRUPOS);
/* Antecedentes: ferramentas, idiomas (2014) e equipamento inicial. Itens: [nome, qtd, kg] ou chave do catálogo; armas: nomes da lista de armas. */
window.PROFS.BGX={
 '2024':{
  acolito:{fixo:['caligrafo'],it:[['Livro de orações',1,2.5],['Pergaminho (10 folhas)',1,0],['Robe',1,2],'simbolo'],po:8},
  andarilho:{fixo:['ladrao'],armas:['Adaga'],it:[['Adaga (extra)',1,.5],['Kit de jogos (dados ou cartas)',1,0],['Saco de dormir',1,3.5],['Bolsa',2,.5],['Roupas de viajante',1,2]],po:16},
  artesao:{esc:{q:1,de:'Artesão'},it:[['Bolsa',2,.5],['Roupas de viajante',1,2]],po:32},
  artista:{esc:{q:1,de:'Instrumentos'},it:[['Fantasia',2,2],['Espelho',1,.25],['Perfume',1,0],['Roupas de viajante',1,2]],po:11},
  charlatao:{fixo:['falsificacao'],it:[['Fantasia',1,2],['Roupas finas',1,3]],po:15},
  criminoso:{fixo:['ladrao'],armas:['Adaga'],it:[['Adaga (extra)',1,.5],'pecabra',['Bolsa',2,.5],['Roupas de viajante',1,2]],po:16},
  eremita:{fixo:['herbalismo'],armas:['Bordão'],it:[['Saco de dormir',1,3.5],['Livro (filosofia)',1,2.5],['Lampião',1,1],['Frasco de óleo',3,.5],['Roupas de viajante',1,2]],po:16},
  escriba:{fixo:['caligrafo'],it:[['Roupas finas',1,3],['Lampião',1,1],['Frasco de óleo',3,.5],['Pergaminho (12 folhas)',1,0]],po:23},
  fazendeiro:{fixo:['carpinteiro'],armas:['Foice curta'],it:['kitcura',['Panela de ferro',1,5],['Pá',1,2.5],['Roupas de viajante',1,2]],po:30},
  guarda:{esc:{q:1,de:'Jogos'},armas:['Lança','Besta leve'],it:['virotes','lanterna','algemas',['Aljava',1,.5],['Roupas de viajante',1,2]],po:12},
  guia:{fixo:['cartografo'],armas:['Arco curto'],it:['flechas',['Saco de dormir',1,3.5],['Aljava',1,.5],'barraca',['Roupas de viajante',1,2]],po:3},
  marinheiro:{fixo:['navegador'],armas:['Adaga'],it:['corda',['Roupas de viajante',1,2]],po:20},
  mercador:{fixo:['navegador'],it:[['Bolsa',2,.5],['Roupas de viajante',1,2]],po:22},
  nobre:{esc:{q:1,de:'Jogos'},it:[['Roupas finas',1,3],['Perfume',1,0]],po:29},
  sabio:{fixo:['caligrafo'],armas:['Bordão'],it:[['Livro (história)',1,2.5],['Pergaminho (8 folhas)',1,0],['Robe',1,2]],po:8},
  soldado:{esc:{q:1,de:'Jogos'},armas:['Lança','Arco curto'],it:['flechas','kitcura',['Aljava',1,.5],['Roupas de viajante',1,2]],po:14}},
 '2014':{
  acolito:{idi:2,it:['simbolo',['Livro de orações',1,2.5],['Incenso',5,0],['Vestes cerimoniais',1,2],['Roupas comuns',1,1.5]],po:15},
  artesao:{idi:1,esc:{q:1,de:'Artesão'},it:[['Carta de apresentação da guilda',1,0],['Roupas de viajante',1,2]],po:15},
  artista:{fixo:['disfarce'],esc:{q:1,de:'Instrumentos'},it:[['Favor de um admirador',1,0],['Fantasia',1,2]],po:15},
  charlatao:{fixo:['disfarce','falsificacao'],it:[['Roupas finas',1,3],['Ferramentas de trapaça',1,0]],po:15},
  criminoso:{fixo:['ladrao'],esc:{q:1,de:'Jogos'},it:['pecabra',['Roupas escuras com capuz',1,2]],po:15},
  eremita:{idi:1,fixo:['herbalismo'],it:[['Estojo de pergaminhos',1,0.5],['Cobertor',1,1.5],['Roupas comuns',1,1.5]],po:5},
  forasteiro:{idi:1,esc:{q:1,de:'Instrumentos'},armas:['Bordão'],it:[['Armadilha de caça',1,12.5],['Troféu de animal',1,0],['Roupas de viajante',1,2]],po:10},
  heroi:{fixo:['vterrestre'],esc:{q:1,de:'Artesão'},it:[['Pá',1,2.5],['Panela de ferro',1,5],['Roupas comuns',1,1.5]],po:10},
  marinheiro:{fixo:['navegador','vaquatico'],armas:['Clava'],it:[['Corda de seda (15 m)',1,2.5],['Amuleto da sorte',1,0],['Roupas comuns',1,1.5]],po:10},
  nobre:{idi:1,esc:{q:1,de:'Jogos'},it:[['Roupas finas',1,3],['Anel de sinete',1,0],['Pergaminho de linhagem',1,0]],po:25},
  orfao:{fixo:['disfarce','ladrao'],it:[['Faca pequena',1,.5],['Mapa da cidade natal',1,0],['Rato de estimação',1,0],['Lembrança dos pais',1,0],['Roupas comuns',1,1.5]],po:10},
  sabio:{idi:2,it:[['Tinta e pena',1,0],['Faca pequena',1,.5],['Carta de um colega',1,0],['Roupas comuns',1,1.5]],po:10},
  soldado:{fixo:['vterrestre'],esc:{q:1,de:'Jogos'},it:[['Insígnia de patente',1,0],['Troféu de inimigo',1,0],['Dados ou baralho',1,0],['Roupas comuns',1,1.5]],po:10}}};
window.PROFS.bgx=(sis,bg)=>(window.PROFS.BGX[sis==='2014'?'2014':'2024']||{})[bg]||null;

