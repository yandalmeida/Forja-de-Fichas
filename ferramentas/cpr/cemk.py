# Conteúdo do Cyberpunk: Edgerunners Mission Kit (2024), resumido em português. Lido por gera.py com exec().
# Acrescenta armas, cyberware e itens aos catálogos e marca cada chave com a fonte em SRC (chave -> 'cemk').
# Também define as regras próprias do kit: quickhacks, incidentes de Humanidade e as tabelas de amigos/inimigos.
FONTES={'core':'Livro básico','cemk':'Edgerunners Mission Kit'}
SRC={}
# armas: [chave, nome, dano, munição, CDT, mãos, oculta, custo, perícia, especial]
CEMK_ARMAS=[
 ['yukimura','Arasaka HJKE-11 Yukimura','3d6','30 (Pistola M)',1,1,1,500,'armas_curtas','Arma inteligente (+1 no ataque com Munição Inteligente Melhorada). Gasta 3 balas por tiro; com menos de 3, causa 2d6.'],
 ['masamune','Arasaka HJSH-18 Masamune','5d6','24 (Fuzil)',1,2,0,500,'fuzil','Arma de potência: lesão crítica +5 de dano bônus e ricochete (−4). Gasta 3 balas por tiro; fogo automático (4) com 10 balas.'],
 ['shingen','Arasaka TKI-20 Shingen','3d6','30 (Pistola P)',1,2,0,1000,'armas_curtas','Arma inteligente; fogo automático (4). Gasta 3 balas por tiro; com menos de 3, causa 2d6.'],
 ['carnage','Budget Arms Carnage','5d6','5 (Projétil)',1,2,0,100,'fuzil','Arma de potência, qualidade ruim (emperra no 1). Sem TCO 10, quem atira sofre a lesão Músculo Rompido.'],
 ['unity','Constitutional Arms Unity','3d6','12 (Pistola P)',2,1,1,500,'armas_curtas','Arma de potência. No Tiro Mirado causa 4d6.'],
 ['zhuo','Kang Tao L-69 Zhuo','4d6','32 (Cartucho)',1,2,0,1000,'fuzil','Arma inteligente; só aceita cartucho inteligente melhorado e gasta 8 por disparo. Atinge a área à frente (DV13).'],
 ['crusher','Militech Crusher','3d6','12 (Cartucho)',1,1,0,1000,'armas_curtas','Arma de potência que só dispara cartuchos de escopeta (área de 6 m à frente).'],
 ['lexington','Militech M-10AF Lexington','3d6','21 (Pistola P)',2,1,1,1000,'armas_curtas','Arma de potência: lesão crítica +5 de dano bônus e ricochete (−4).'],
 ['omaha','Militech M-76e Omaha','3d6','9 (Pistola P)',2,1,1,500,'armas_curtas','Arma tecnológica: carregada, atravessa cobertura fina, ignora metade da PB e continua com CDT 2 (gasta 3 balas).'],
 ['satara','Rostović DB-2 Satara','5d6','2 (Projétil)',1,2,0,500,'fuzil','Arma tecnológica de dois canos, cada um com uma munição. Aceita munição não básica.'],
 ['burya','Techtronika RT-46 Burya','4d6','4 (Pistola MP)',1,1,0,1000,'armas_curtas','Arma tecnológica que carrega sem Ação de Movimento. Sem Cyberbraço ou Enxerto Muscular, quem atira sofre Braço Quebrado.'],
 ['grad','Techtronika SPT32 Grad','5d6','4 (Fuzil)',1,2,0,500,'fuzil','Fuzil de precisão de qualidade excelente (+1) e potência. Precisa de uma Ação para recarregar a câmara entre tiros.'],
 ['nekomata','Tsunami Arms Nekomata','5d6','4 (Fuzil)',1,2,0,1000,'fuzil','Fuzil de precisão tecnológico: carregado, vê silhuetas e atira através de cobertura fina e grossa.'],
 ['mantis','Lâminas Louva-a-Deus (Mantis Blades)','3d6','',2,1,1,500,'armas_brancas','Arma branca pesada de qualidade excelente (+1) no Cyberbraço; escondida e sacada sem Ação.'],
 ['gorila','Braços de Gorila (Gorilla Arms)','3d6','',2,1,1,1000,'armas_brancas','Punho reforçado: arma branca pesada de qualidade excelente (+1) no Cyberbraço.'],
 ['monofio','Monofio (Monowire)','3d6','',2,1,1,1000,'armas_brancas','Chicote monofilamento: arma branca pesada exótica que ataca a até 6 m.']]
# cyberware: mesmo formato de CYBER (cy() de pacotes.py)
CEMK_CYBER=[
 cy('berserk','Implante Berserk','Neural','Clínica',1000,H7,'Com uma Ação, ignora os efeitos de Gravemente e Mortalmente Ferido por 60 segundos (a Resistência à Morte continua). Recarrega em 1 hora.'),
 cy('sandevistan_david','Sandevistan Experimental do David','Neural','Hospital',250000,H14,'Speedware e borgware, ocupa 2 encaixes neurais. Ativar não gasta Ação e custa 2d6 de Humanidade: vai para o topo da Iniciativa e ganha uma Ação ou Ação de Movimento extra. Com Humanidade negativa, a perda vira dano direto.'),
 cy('exdisk','Ex-Disk','Neural','Hospital',1000,H3,'Requer Porta de Cyberdeck no Neuroport. Cada instalação dá um encaixe só de hardware de cyberdeck.'),
 cy('neuroport','Neuroport','Neural','Hospital',1000,H7,'Pacote com Link Neural (5 encaixes livres), holofone, biomonitor, Virtuality, HUD, dois encaixes de chip e Plugue de Interface.'),
 cy('neuroport_deck','Porta de Cyberdeck no Neuroport','Neural','Hospital',100,H3,'Requer Neuroport. Liga o cyberdeck na nuca: alcance de 20 m para arquiteturas e 50 m para Neuroports.'),
 cy('self_ice','Self-ICE','Neural','Hospital',500,H3,'Cada instalação (até 3) põe uma Barreira no seu Neuroport e sobe o DV delas: 6, 8 e 10.'),
 cy('gorilla','Braços de Gorila','Ciberbraço','Hospital',1000,H14,'Ocupa 2 encaixes. Punho de qualidade excelente que serve de arma branca pesada; com TCO 4 ou menos, a briga causa 2d6.'),
 cy('mantis_blades','Lâminas Louva-a-Deus','Ciberbraço','Hospital',500,H14,'Ocupa 2 encaixes. Arma branca pesada de qualidade excelente, escondida e sacada sem Ação.'),
 cy('monowire','Monofio','Ciberbraço','Clínica',1000,H7,'Chicote monofilamento escondido: arma branca pesada exótica com alcance de 6 m.'),
 cy('lancador','Sistema de Lançamento de Projéteis','Ciberbraço','Clínica',1000,H14,'Borgware, ocupa 2 encaixes. Lança um foguete ou granada da palma da mão; escondido e sacado sem Ação.')]
# itens: [chave, nome, custo, descrição]
CEMK_ITENS=[
 ['imunobloq','Imunobloqueador (dose)',100,'Droga contra a ciberpsicose: recupera 2d6 de Humanidade por um mês. Efeito colateral (DV21): perde o que ganhou e −2 em tudo por 60 segundos.'],
 ['rebuild_pot','Reconstrução de Potência',1000,'Acessório de 2 encaixes que transforma uma arma de fogo em arma de potência: lesão crítica +5 de dano bônus e tiros em ricochete (−4).'],
 ['rebuild_int','Reconstrução Inteligente',1000,'Acessório de 2 encaixes que transforma uma arma de fogo em arma inteligente (precisa de Plugue de Interface ou Empunhadura Subdérmica).'],
 ['rebuild_tec','Reconstrução Tecnológica',1000,'Acessório de 2 encaixes que transforma uma arma de fogo em arma tecnológica: carregada com a Ação de Movimento, atravessa cobertura fina e ignora metade da PB.'],
 ['smart_ammo','Munição Inteligente Melhorada (10)',50,'Só em armas inteligentes: ignora penalidades de visão e, ao errar por 5 ou menos, tenta de novo com 14 + 1d10.'],
 ['smart_gran','Granada ou Foguete Inteligente Melhorado',500,'Só em armas inteligentes; mesmas regras da munição inteligente melhorada.'],
 ['holofone','Holofone',100,'Telefone controlado pelo pensamento, com acesso limitado à CitiNet. Vem no Neuroport.']]
ARMAS+=CEMK_ARMAS;CYBER+=CEMK_CYBER;ITENS0=list(CEMK_ITENS)
for r in CEMK_ARMAS+CEMK_CYBER+CEMK_ITENS:SRC[r[0]]='cemk'
# quickhacks: [nome, DV, efeito]
QUICKHACKS=[['Prejudicar Movimento',6,'−1 em MOV por 60 segundos. Com MOV 0, não faz Ação de Movimento.'],['Choque Sônico',6,'O alvo sofre a lesão Ouvido Danificado (sem o dano bônus) por 60 segundos.'],
 ['Superaquecer',8,'O alvo pega fogo: 4 de dano direto nos PV no fim de cada turno dele, até apagar.'],['Curto-Circuito',8,'O mestre escolhe 3 peças de cyberware (fora membros, olhos, áudio e Neuroport) que param por 60 segundos.'],
 ['Defeito no Cyberware',10,'Você escolhe uma peça de cyberware do alvo (fora o Neuroport) que para por 60 segundos.'],['Atrair',10,'No próximo turno, o alvo faz uma Ação de Movimento controlada por você. Só se ele não souber do netrunner.'],
 ['Lentidão',10,'−1d6 em MOV por 60 segundos.'],['Queima de Sinapse',10,'3d6 de dano direto nos PV, ignorando a armadura.'],
 ['Marionete',12,'Você controla a Ação e a Ação de Movimento do alvo no próximo turno dele.'],['Ejetar Chip',12,'Arranca e ejeta um chip do alvo para um quadrado vizinho.'],['Reiniciar Sistema',12,'O alvo cai inconsciente e no chão por 60 segundos, ou até tomar dano.']]
QH_REGRA=('Com um Neuroport, o netrunner faz até 3 Ações na NET por turno contra alvos a até 50 m: Conectar (Interface + 1d10 contra FVO + 1d10 do alvo; '
 'se falhar, conecta mas o alvo percebe), Romper (Breach) cada Barreira (Interface + 1d10 contra o DV dela) e só então um Quickhack por alvo por turno (Interface + 1d10 contra o DV). '
 'Um alvo que percebe pode tentar expulsar o netrunner com FVO + Concentração + 1d10. Ligado direto pelo Plugue de Interface, ganha 1 Ação na NET a mais e passa pelas Barreiras (não pelo Black ICE).')
# incidentes de Humanidade: [dado, exemplos]
HUM_PERDA=[['1d6','Ver ou participar de tortura, ser torturado, receber a primeira ameaça de morte séria, ser injustiçado pela justiça, ser roubado.'],
 ['2d6','Ver uma morte especialmente brutal, matar pela primeira vez, trauma físico ou mental extremo, perder alguém querido longe de você.'],
 ['3d6','Participar do assassinato de um inocente, ver a morte violenta de alguém que você ama.']]
HUM_GANHO=[['1d6','Derrotar um inimigo odiado que te fez mal, uma vitória simbólica, fazer as pazes com a família, fazer um amigo de verdade.'],
 ['2d6','Salvar uma vida; uma vez por semana, um dia inteiro de festa com até dez amigos gastando pelo menos 1.000 eb.'],
 ['3d6','Um grande momento da vida: noivado, casamento, adoção, nascimento de um filho ou realizar um sonho.']]
HUM_REGRA=('No começo de cada mês, depois de pagar o estilo de vida, some as perdas e os ganhos do mês. Perdas: viver de Kibble, cápsulas de hotel, trabalhar para uma corporação, '
 'ser preso, passar fome, viver numa zona de guerra. Ganhos: ter um amigo de verdade, ver a família, tirar uma semana de folga, viver fora das grandes cidades, comer comida fresca. '
 'A Humanidade ganha não passa do máximo permitido pela terapia.')
# Fluxovida do kit: amigos, inimigos e amor trágico
REL_CEMK={'amigo':['Um ex-amor com quem você se dá bem.','Alguém com quem você cresceu.','Um mentor ou figura paterna/materna.','Um ex-chefe que lembra de você com carinho.','Um velho inimigo ou rival com quem você fez as pazes.','Alguém que divide um hobby com você.'],
 'inimigo':['Um ex-amigo ou ex-amor.','Um inimigo de infância.','Um ex-chefe que te traiu.','Um parente seu.','Um ex-parceiro ou colega de trabalho.','Uma figura misteriosa (você nem sabe que existe).'],
 'papel':['Nenhum','Fixer','Medtech','Tech','Nenhum','Nômade','Rockerboy','Solo','Netrunner','Nenhum'],
 'circulo':['Morador de zona de combate','Alpinista corporativo','Equipe de edgerunners','Socorrista ou pessoal médico','Membro de gangue','Funcionário do governo','Funcionário da NCPD','Profissional de notícias e entretenimento','Membro de clã nômade','Funcionário do comércio'],
 'amor':['Seu amor morreu, por acidente ou assassinato.','Seu amor sumiu sem explicação.','Um objetivo ou vingança ficou entre vocês.','Seu amor foi preso ou exilado.','Seu amor te trocou por outra pessoa.','Você não teve um amor.']}
