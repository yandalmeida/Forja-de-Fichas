# Netrunning (livro básico, "Trilhando a Rede", pp. 197-214, e hardware na p. 368). Números do livro, textos próprios.
# Lido por gera.py (exec).
# Programas: [chave, nome, classe, ATK, DEF, REZ, efeito, preço, dano, PER, VEL]
#   classe: booster | defensor | ataque_prog (antiprograma) | ataque_pes (antipessoal) | bice_pes | bice_prog (Black ICE, ocupa 2 espaços)
#   dano: dados do efeito (REZ num programa ou direto no cérebro, que tira PV). PER e VEL só valem para Black ICE.
PROGS=[
 ['eraser','Eraser','booster',0,0,7,'+2 nos testes de Cloak enquanto estiver ativo.',20,'',0,0],
 ['seeya','See Ya','booster',0,0,7,'+2 nos testes de Pathfinder enquanto estiver ativo.',20,'',0,0],
 ['speedy','Speedy Gonzalvez','booster',0,0,7,'+2 na Velocidade enquanto estiver ativo.',100,'',0,0],
 ['worm','Worm','booster',0,0,7,'+2 nos testes de Backdoor enquanto estiver ativo.',50,'',0,0],
 ['armor','Armor','defensor',0,0,7,'Tira 4 de todo dano no cérebro enquanto estiver ativo. Só uma cópia ativa; cada cópia serve uma vez por invasão.',50,'',0,0],
 ['flak','Flak','defensor',0,0,7,'Programas de ataque comuns (não Black ICE) usados contra você ficam com ATK 0. Só uma cópia ativa; uma vez por invasão.',50,'',0,0],
 ['shield','Shield','defensor',0,0,7,'Segura o primeiro dano no cérebro de um programa comum e então se desliga. Só uma cópia ativa; uma vez por invasão.',20,'',0,0],
 ['banhammer','Banhammer','ataque_prog',1,0,0,'Tira 3d6 de REZ de um programa comum ou 2d6 de um Black ICE.',50,'3d6',0,0],
 ['sword','Sword','ataque_prog',1,0,0,'Tira 3d6 de REZ de um Black ICE ou 2d6 de um programa comum.',50,'3d6',0,0],
 ['deckkrash','DeckKRASH','ataque_pes',0,0,0,'Derruba o netrunner inimigo da arquitetura sem segurança: ele sofre o efeito de todo Black ICE ativo que encontrou.',100,'',0,0],
 ['hellbolt','Hellbolt','ataque_pes',2,0,0,'2d6 direto no cérebro; sem isolamento, o deck e a roupa pegam fogo (2 de dano nos PV no fim de cada turno até gastar uma Ação para se apagar).',100,'2d6',0,0],
 ['nervescrub','Nervescrub','ataque_pes',0,0,0,'INT, REF e DES do netrunner inimigo caem 1d6 cada por 1 hora (mínimo 1). Efeito psicológico, sem sequela.',100,'1d6',0,0],
 ['poisonflatline','Poison Flatline','ataque_pes',0,0,0,'Destrói um programa comum ao acaso no deck do netrunner inimigo.',100,'',0,0],
 ['superglue','Superglue','ataque_pes',2,0,0,'Por 1d6 rodadas o netrunner inimigo não desce na arquitetura nem desconecta com segurança. Uma vez por invasão.',100,'1d6',0,0],
 ['vrizzbolt','Vrizzbolt','ataque_pes',1,0,0,'1d6 direto no cérebro e −1 Ação na NET no próximo turno do inimigo (mínimo 2).',50,'1d6',0,0],
 ['asp','Asp','bice_pes',2,2,15,'Destrói um programa ao acaso no deck do netrunner inimigo.',100,'',4,6],
 ['giant','Giant','bice_pes',8,4,25,'3d6 direto no cérebro e derruba o netrunner sem segurança (sofre os outros Black ICE ativos que encontrou).',1000,'3d6',2,2],
 ['hellhound','Hellhound','bice_pes',6,2,20,'2d6 direto no cérebro; sem isolamento, deck e roupa pegam fogo (2 por turno até gastar uma Ação para se apagar).',500,'2d6',6,6],
 ['kraken','Kraken','bice_pes',8,4,30,'3d6 direto no cérebro; até o fim do próximo turno do netrunner, ele não desce nem desconecta com segurança.',1000,'3d6',6,2],
 ['liche','Liche','bice_pes',6,2,25,'INT, REF e DES do netrunner inimigo caem 1d6 cada por 1 hora (mínimo 1).',500,'1d6',8,2],
 ['raven','Raven','bice_pes',4,2,15,'Desliga um defensor ativo do netrunner ao acaso e dá 1d6 direto no cérebro.',50,'1d6',6,4],
 ['scorpion','Scorpion','bice_pes',2,2,15,'MOV do netrunner inimigo cai 1d6 por 1 hora (mínimo 1).',100,'1d6',2,6],
 ['skunk','Skunk','bice_pes',4,2,10,'Até ser desativado, o netrunner atingido faz Slide com −2. Vários Skunks somam.',500,'',2,4],
 ['wisp','Wisp','bice_pes',4,2,15,'1d6 direto no cérebro e −1 Ação na NET no próximo turno (mínimo 2).',50,'1d6',4,4],
 ['dragon','Dragon','bice_prog',6,6,30,'6d6 de REZ num programa; se o zerar, o programa é destruído.',1000,'6d6',6,4],
 ['killer','Killer','bice_prog',6,2,20,'4d6 de REZ num programa; se o zerar, o programa é destruído.',500,'4d6',4,8],
 ['sabertooth','Sabertooth','bice_prog',6,2,25,'6d6 de REZ num programa; se o zerar, o programa é destruído.',1000,'6d6',8,6],
]
# Hardware do cyberdeck: [chave, nome, espaços, preço, efeito]
HW=[
 ['backup','Backup Drive',2,100,'Salva programas comuns que seriam destruídos; com uma Ação Carnal, reinstala os salvos.'],
 ['dnalock','DNA Lock',2,100,'O deck só abre com a chave biométrica do dono (ou Eletrônica/Tec. de Segurança DV 17).'],
 ['hardened','Circuitos Blindados',1,100,'O deck não é desligado, travado nem destruído por pulsos EMP ou efeitos de programas comuns.'],
 ['insulated','Fiação Isolada',1,100,'O deck não pega fogo nem põe fogo na roupa por efeito de programa.'],
 ['krash','KRASH Barrier',2,100,'Imune a efeitos de programa que forçam a desconectar, com ou sem segurança.'],
 ['range','Range Upgrade',1,100,'Conecta a um ponto de acesso a até 8 m (em vez de 6 m).'],
]
# Demônios (para a NET da mesa): [chave, nome, REZ, Interface, Ações na NET, valor de combate]
DEMONIOS=[['imp','Imp',15,3,2,14],['efreet','Efreet',25,4,3,14],['balron','Balron',30,7,4,14]]
