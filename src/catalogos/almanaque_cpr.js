/* almanaque_cpr.js */
/* Regras de Cyberpunk RED em texto próprio, no mesmo formato do almanaque.js */
window.ALMTX_CPR=`## O básico|d20
# Como funciona uma rolagem ~ teste d10 atributo pericia dv dificuldade base
Quase tudo em Cyberpunk RED é **atributo + perícia + 1d10** contra um número-alvo, a Dificuldade (**DV**). Para ter sucesso, o total precisa **passar** do DV.
- Atributo + perícia juntos formam a sua **Base** naquela perícia.
- Sem a perícia, role só **atributo + 1d10**.
- Num **teste resistido** (você contra outra pessoa), os dois rolam e o maior vence. **Empate: quem defende vence.**
> Dificuldade (DV); Sucesso e falha crítica; Modificadores
# Dificuldade (DV) ~ dv tabela dificil facil simples comum profissional heroico lendario
O mestre escolhe o DV conforme a tarefa.
| Dificuldade | DV |
| Simples | 9 |
| Comum | 13 |
| Difícil | 15 |
| Profissional | 17 |
| Heroico | 21 |
| Incrível | 24 |
| Lendário | 29 |
# Sucesso e falha crítica ~ explodir implodir 10 natural 1 natural critico
- **10 no d10:** sucesso crítico. Role mais 1d10 e **some**. Um segundo 10 não explode de novo.
- **1 no d10:** falha crítica. Role mais 1d10 e **subtraia**. Um segundo 1 não implode de novo.
Na iniciativa e nos dados de dano isso não acontece.
# Modificadores ~ penalidade bonus escuro bebado pressa ferramentas
O mestre pode tirar pontos do seu teste por causa das condições. Eles se somam.
| Condição | Modificador |
| Pouca luz ou noite | −1 |
| Nunca fez isso antes | −1 |
| Tarefa complexa | −2 |
| Sem as ferramentas certas | −2 |
| Dormiu mal / sob muita tensão | −2 |
| Exausto, muito bêbado ou sedado | −4 |
| Fazendo escondido | −4 |
| Fumaça, escuridão total | −4 |
- **Perícia complementar:** um bom resultado numa perícia ligada pode dar **+1** no teste seguinte (uma vez, não acumula).
- **Tempo extra:** levar quatro vezes mais tempo dá **+1**.
- **Tentar de novo:** só se algo melhorou (mais tempo, ferramenta melhor, ajuda).
# Sorte ~ luck sorte gastar pontos de sorte
Você tem pontos de Sorte iguais ao seu atributo **SOR**. **Antes de rolar**, gaste quantos quiser: cada um vale **+1** no teste. Eles voltam no começo de cada sessão de jogo.
# Atributos ~ int ref des tec cool fvo sor mov tco emp atributos stats
| Atributo | Para quê |
| INT (Inteligência) | Perceber, saber, raciocinar |
| REF (Reflexos) | Armas de fogo, iniciativa, pilotar |
| DES (Destreza) | Corpo a corpo, esquivar, atletismo |
| TEC (Técnica) | Consertar, fabricar, primeiros socorros |
| COOL (Frieza) | Intimidar, convencer, manter a calma |
| FVO (Força de Vontade) | Resistir, aguentar, concentrar |
| SOR (Sorte) | Pontos para gastar nos testes |
| MOV (Movimento) | Quanto você anda |
| TCO (Tipo Corporal) | Força, PV e Resistência à Morte |
| EMP (Empatia) | Lidar com pessoas; cai com a Humanidade |
- **PV:** 10 + 5 × a média de TCO e FVO (arredondada para cima).
- **Resistência à Morte:** igual à TCO.
## Turnos e ações|map
# Iniciativa ~ iniciativa ordem ref 1d10 turno rodada
No começo do combate, todos rolam **REF + 1d10**. A ordem vai do maior para o menor; empate se desfaz rolando de novo. Cada um faz o seu turno e, quando a fila acaba, começa uma nova rodada (uns 3 segundos).
- Kerenzikov e Sandevistan somam na iniciativa.
- A Consciência de Combate do Solo pode pôr pontos em Reação de Iniciativa.
# O seu turno ~ turno acao movimento uma acao
Em cada turno você tem **1 ação de movimento + 1 ação**.
- **Movimento:** até **MOV × 2 metros**, ou MOV quadrados no mapa (diagonal vale um quadrado).
- **Dividir:** dá para andar, agir e terminar de andar depois.
- **Correr:** gaste a sua ação para ter mais uma ação de movimento.
- Nadar, escalar e saltar custam o dobro do movimento.
# Ações ~ acoes lista atacar recarregar estabilizar agarrar levantar usar objeto
| Ação | O que faz |
| Atacar | Um ataque corpo a corpo ou a distância |
| Recarregar | Troca o pente inteiro por um tipo de munição |
| Correr | Mais uma ação de movimento |
| Estabilizar | Começa a cura de alguém (ou tira de Mortalmente Ferido) |
| Agarrar | Segura alguém ou toma um objeto da mão dele |
| Levantar | Sai do chão (caído, você não se move) |
| Usar perícia | Uma tarefa rápida; tarefas longas levam vários turnos |
| Usar objeto | Guardar uma arma, abrir algo, ativar um item |
| Ação mantida | Guarda a ação para um gatilho que você escolhe |
Sacar uma arma à mão ou largar uma arma no chão não gasta ação. Pegar ou largar escudo gasta.
# Cadência de tiro (CDT) ~ cdt dois ataques duas armas cadencia
A **CDT** diz quantos ataques uma arma faz com uma ação de ataque.
- **CDT 2:** dois ataques, que podem ser divididos com o movimento e até entre duas armas de CDT 2.
- **CDT 1:** um ataque, que ocupa a ação inteira.
- Nunca mais que **dois ataques por ação**, e nunca duas armas de CDT 1 na mesma ação.
## Ataques|target
# Ataque a distância ~ tiro distancia dv alcance arma de fogo pistola rifle
**REF + perícia da arma + 1d10** contra o **DV do alcance** (tabela abaixo). Passou do DV, acertou.
- Perícias: Armas Curtas (pistolas e submetralhadoras), Fuzil (espingardas e rifles), Arqueirismo, Armas Pesadas.
- O DV depende do tipo da arma e da distância até o alvo.
> DV por alcance; Esquivar de balas; Disparo concentrado
# DV por alcance ~ tabela alcance distancia metros dv pistola submetralhadora espingarda rifle sniper arco granada missil
| Arma | 0–6 m | 7–12 | 13–25 | 26–50 | 51–100 | 101–200 | 201–400 | 401–800 |
| Pistola | 13 | 15 | 20 | 25 | 30 | 30 | — | — |
| Submetralhadora | 15 | 13 | 15 | 20 | 25 | 25 | 30 | — |
| Espingarda (balote) | 13 | 15 | 20 | 25 | 30 | 35 | — | — |
| Rifle de assalto | 17 | 16 | 15 | 13 | 15 | 20 | 25 | 30 |
| Rifle de precisão | 30 | 25 | 25 | 20 | 15 | 16 | 17 | 20 |
| Arco e besta | 15 | 13 | 15 | 17 | 20 | 22 | — | — |
| Lança-granadas | 16 | 15 | 15 | 17 | 20 | 22 | 25 | — |
| Lança-mísseis | 17 | 16 | 15 | 15 | 20 | 20 | 25 | 30 |
No mapa, cada quadrado vale **2 metros**.
# Esquivar de balas ~ esquiva evasao ref 8 desviar tiro
Quem tem **REF 8 ou mais** pode trocar o DV do alcance por um teste de **DES + Evasão + 1d10**. O atacante precisa passar desse número. Vale também contra fogo automático, explosivos e objetos arremessados.
# Corpo a corpo ~ melee arma branca faca espada briga dex evasao
**DES + perícia + 1d10** contra **DES + Evasão + 1d10** do defensor (empate: o defensor vence).
- O alvo precisa estar ao alcance: **2 metros** (um quadrado ao lado).
- Quase todo ataque corpo a corpo é **CDT 2**; armas brancas muito pesadas são CDT 1.
- **Armas brancas e artes marciais ignoram metade do PB** do defensor (arredondado para cima). Briga não.
| Arma branca | Exemplos | Dano |
| Leve | Faca, machadinha | 1d6 |
| Média | Taco, pé de cabra, facão | 2d6 |
| Pesada | Espada, cano | 3d6 |
| Muito pesada | Motosserra, marreta | 4d6 |
Com **TCO 8 ou mais**, dá para usar com uma mão uma arma feita para duas.
# Briga e artes marciais ~ soco briga artes marciais desarmado dano tco
O dano desarmado depende da TCO.
| TCO | Dano |
| 4 ou menos | 1d6 |
| 5 a 6 | 2d6 |
| 7 a 10 | 3d6 |
| 11 ou mais | 4d6 |
- Com **cyberbraço**, a briga causa pelo menos **2d6**.
- Artes marciais exigem pelo menos 1 ponto na perícia, ignoram metade do PB e têm movimentos especiais.
# Disparo concentrado ~ mirar cabeca tiro mirado headshot perna item -8
Gaste a ação inteira num único ataque com **−8** e escolha um ponto:
| Alvo | Efeito se acertar |
| Cabeça | O dano que passa pelo PB da cabeça é **dobrado** |
| Item na mão | Se passar 1 ponto de dano, ele larga o item |
| Perna | Se passar 1 ponto de dano, sofre a lesão Perna Quebrada |
Não funciona com fogo automático nem com cartucho de espingarda.
# Disparo automático ~ rajada automatico autofire submetralhadora rifle de assalto
Custa uma ação e **10 balas**, e usa a perícia **Automática** (×2). O DV vem de uma tabela própria:
| Arma | 0–6 m | 7–12 | 13–25 | 26–50 | 51–100 |
| Submetralhadora | 20 | 17 | 20 | 25 | 30 |
| Rifle de assalto | 22 | 20 | 17 | 20 | 25 |
Se acertar, role **2d6** e multiplique por **quanto você passou do DV**, até **×3** (submetralhadora) ou **×4** (rifle de assalto). Dois 6 nos dados causam lesão crítica.
# Disparo supressivo ~ supressao cobertura fvo concentracao
Custa uma ação e 10 balas. Quem estiver a pé até **25 m**, fora de cobertura e na sua linha de visão rola **FVO + Concentração + 1d10** contra o seu **REF + Automática + 1d10**. Quem perder usa o próximo movimento (e, se não bastar, a ação) para buscar cobertura.
# Espingarda com cartucho ~ cartucho chumbo espingarda area 3d6
Um ataque contra **DV13**. Se acertar, todos à sua frente até **6 m** que você vê levam **3d6**. Não dá para mirar.
# Explosivos ~ granada explosao area missil
Explosivos atingem todos num quadrado de **10 m × 10 m** (5 × 5 quadrados) em volta do ponto mirado, com uma rolagem de dano só. Se errar o DV, o mestre decide onde caiu. Com REF 8 ou mais, dá para esquivar e sair da área.
# Agarrar e arremessar ~ agarrar estrangular derrubar arremessar jogar
- **Agarrar:** os dois rolam **DES + Briga + 1d10**. Quem agarra segura o outro ou toma um objeto. Os dois ficam com −2 em tudo.
- **Estrangular / derrubar:** quem segura causa dano igual à sua **TCO**, sem armadura.
- **Arremessar um objeto:** **DES + Atletismo + 1d10**, até 25 m, com a tabela do lança-granadas.
## Dano e armadura|sword
# Sofrendo dano ~ dano armadura pb ablacao desgaste reduzir
1. O atacante rola o dano.
2. Tire o **PB** da armadura do local (corpo, ou a cabeça num disparo concentrado na cabeça).
3. O que sobrar sai dos **PV**.
4. Se passou algum dano, o **PB daquele local cai 1** até ser consertado.
Fogo, veneno e algumas outras coisas ignoram a armadura.
# Armadura e PB ~ armadura pb poder de bloqueio penalidade kevlar armorjack
A armadura vai na **cabeça** e no **corpo**. Só a mais forte de cada local conta (não somam). A pior penalidade entre as peças vestidas tira de **REF, DES e MOV**.
| Armadura | PB | Penalidade |
| Couro | 4 | — |
| Kevlar | 7 | — |
| Armorjack leve | 11 | — |
| Traje Bodyweight | 11 | — |
| Armorjack médio | 12 | −2 |
| Armorjack pesado | 13 | −2 |
| Flak | 15 | −4 |
| Metalgear | 18 | −4 |
# Cobertura ~ cobertura parede proteger esconder pv da cobertura
Você está coberto se estiver atrás de algo que **para uma bala** e o atirador **não tem linha de visão**. Não existe meia cobertura. A cobertura tem PV; um pedaço de 2 × 2 m pode ser atacado e, a 0 PV, é destruído (o dano que sobra se perde).
| Material | Grossa | Fina |
| Aço | 50 | 25 |
| Pedra | 40 | 20 |
| Vidro blindado | 30 | 15 |
| Concreto | 25 | 10 |
| Madeira | 20 | 5 |
| Gesso, espuma, plástico | 15 | 0 |
# Escudos ~ escudo balistico escudo humano
Enquanto o escudo tiver PV, você está em cobertura. Contra um ataque que você vê, pode pôr o escudo na frente: ele leva o ataque inteiro (e você não esquiva). Escudo balístico: 10 PV.
## Ferimentos e morte|heart
# Estados de ferimento ~ gravemente ferido mortalmente ferido metade pv penalidade
| Estado | Quando | Efeito |
| Levemente ferido | Abaixo do PV máximo | Nenhum |
| Gravemente ferido | Abaixo da metade dos PV | −2 em todas as ações |
| Mortalmente ferido | Abaixo de 1 PV | −4 em tudo, −6 no MOV, Resistência à Morte a cada turno |
Mortalmente ferido, cada ataque que acerta causa uma lesão crítica.
# Resistência à Morte ~ teste contra a morte death save tco morrer
No começo de cada turno **mortalmente ferido**, role **1d10**: se der **menos que a sua TCO**, você continua vivo. **10 sempre falha.** Cada teste soma **+1** nos seguintes, até alguém estabilizar você. Algumas lesões críticas também somam +1. **Falhou uma vez, morreu.**
# Lesões críticas ~ critico lesao dois 6 +5 tabela
Quando **dois ou mais dados de dano caem 6** num ataque, o alvo sofre uma **lesão crítica**: role **2d6** na tabela do corpo (ou da cabeça, se foi um disparo concentrado na cabeça). Toda lesão crítica causa mais **5 de dano direto nos PV**, mesmo que nada passe pela armadura.
- Exemplos no corpo: braço quebrado, costelas quebradas, perna quebrada, objeto alojado.
- Exemplos na cabeça: concussão, olho danificado, maxilar quebrado.
A tabela completa está na aba Combate da ficha.
# Estabilizar ~ estabilizar primeiros socorros paramedico curar dv
Gaste uma ação e role **TEC + Primeiros Socorros** (ou **Paramédico**) **+ 1d10**:
| Estado do alvo | DV |
| Levemente ferido | 10 |
| Gravemente ferido | 13 |
| Mortalmente ferido | 15 |
Um alvo mortalmente ferido estabilizado volta para **1 PV**, desacordado.
# Cura natural ~ curar descanso recuperar pv por dia
Depois de estabilizado, você recupera **PV iguais à sua TCO por dia** inteiro de descanso.
# Fogo, veneno e queda ~ fogo veneno queda afogamento eletrocucao
- **Fogo:** 2, 4 ou 6 de dano direto por turno, conforme a intensidade.
- **Veneno:** teste de Resistir a Tortura/Drogas contra DV 11, 13 ou 15; falhou, 1d6, 2d6 ou 3d6 direto nos PV.
- **Queda:** de 10 m para cima, 2d6 a cada 10 m (a armadura absorve).
- **Afogamento:** dá para prender o ar TCO minutos; depois, TCO de dano por turno.
- **Eletrocução:** 6d6, que a armadura absorve.
## Humanidade e cyberware|bolt
# Humanidade ~ humanidade emp ciberpsicose perda cyberware
Você começa com **Humanidade = EMP × 10**. Cada cyberware tira um pouco (fixo na criação, rolado depois). A cada dezena perdida, o **EMP** também cai.
- Ao chegar a **0 ou menos**, o personagem entra em **ciberpsicose** e passa para o mestre.
# Terapia ~ terapia recuperar humanidade medtech
Uma semana de terapia com um Medtech (perícia Tecnologia Médica):
| Terapia | DV | Efeito |
| Perda padrão | 15 | Recupera 2d6 de Humanidade |
| Perda extrema | 17 | Recupera 4d6 de Humanidade |
| Dependência | 15 | Livra de um vício |
Cada peça de cyberware reduz o **máximo** de Humanidade que a terapia devolve em 2 (borgware, em 4).
## Personagem|user
# Pontos de Melhoria ~ pm melhorar pericia subir nivel custo
| O que | Custo |
| Subir uma perícia | Novo nível × 20 PM |
| Perícia (×2) | O dobro |
| Habilidade do Papel | Novo nível × 60 PM |`;
