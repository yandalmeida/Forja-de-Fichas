# Veículos (livro básico, "Combate com Veículos", pp. 189-192). Números do livro, descrições próprias. Lido por gera.py (exec).
# [chave, nome, tipo (terra|mar|ar), PDE (pontos de dano estruturais), assentos, MOV em combate, velocidade máxima, preço em eb, descrição]
VEICULOS=[
 ['moto','Motocicleta de estrada','terra',35,2,20,'160 km/h',20000,'Moto comum a CHOOH2.'],
 ['superbike','Superbike','terra',35,2,60,'480 km/h',100000,'Moto esportiva de motor exótico, feita para velocidades extremas.'],
 ['carro','Carro compacto','terra',50,4,20,'160 km/h',30000,'Carro comum a CHOOH2.'],
 ['esportivo','Carro esportivo','terra',50,4,40,'320 km/h',50000,'Carro de alto desempenho.'],
 ['supercarro','Supercarro','terra',50,2,60,'480 km/h',100000,'Superesportivo de motor exótico.'],
 ['jetski','Jet ski','mar',35,2,20,'97 km/h',20000,'Embarcação pequena a CHOOH2.'],
 ['lancha','Lancha','mar',50,4,20,'97 km/h',30000,'Lancha comum a CHOOH2.'],
 ['lancha_cab','Lancha com cabine','mar',60,4,10,'24 km/h',60000,'Lancha de luxo com cabines (2 pessoas por cabine; preço por cabine, mínimo duas).'],
 ['iate','Iate','mar',100,8,10,'24 km/h',200000,'Embarcação de luxo para receber convidados (4 por cabine; preço por cabine, mínimo quatro).'],
 ['girocoptero','Girocóptero','ar',35,2,20,'160 km/h',20000,'Rotor pequeno de quem gosta de voar.'],
 ['helicoptero','Helicóptero','ar',60,4,40,'320 km/h',40000,'Helicóptero completo.'],
 ['av4','Aerodyne AV-4','ar',100,6,40,'320 km/h',50000,'Veículo voador de empuxo vertical, o "táxi" blindado das corporações.'],
 ['av9','Aerodyne AV-9','ar',60,2,60,'480 km/h',100000,'Aerodyne de motor exótico, para velocidades extremas.'],
 ['aerozep','Aerozep','ar',100,4,20,'160 km/h',60000,'Dirigível moderno de carga (2 por cabine; preço por cabine, mínimo duas).'],
]
# manobras: [nome, DV]; falhar = perder o controle do veículo
MANOBRAS=[['Desviar',13],['Curva fechada',13],['Parada de emergência',13],['Cavalo de pau',17],['Salto',17],['Pouso (aéreo)',13],['Acrobacia (aérea)',17]]
# Oficina da Família do Nômade (habilidade Moto): veículos que a família empresta por rank (mínimo de rank para escolher)
FAMILIA=[['carro',1],['girocoptero',1],['jetski',1],['moto',1],['helicoptero',5],['esportivo',5],['lancha',5],['av4',7],['lancha_cab',7],['superbike',7],
 ['aerozep',9],['av9',9],['supercarro',9],['iate',9]]
# melhorias dos Nômades: [chave, nome, rank mínimo, onde vale, efeito (texto próprio), pode repetir]
#   onde: todos | sem_peq (não moto, jet ski, girocóptero) | terramar | terra | terramar_sem_moto | motos | carros | aloj (aerozep, AV-4, lancha com cabine, carros, iate)
UPGRADES=[
 ['blindado','Chassis blindado',5,'todos','O veículo ganha PB 13 (o vidro continua sem proteção).',0],
 ['vidro','Vidro blindado',1,'todos','Os vidros viram cobertura fina de 15 PV (30 PV se pegar duas vezes); cada janela leva dano separada.',1],
 ['comunic','Central de comunicações',1,'todos','Painel com agente e equipamento removível: 6 rádios, 6 codificadores, scanner de rádio, rastreador com 6 marcadores e gravador.',0],
 ['nos','NOS',1,'todos','Uma vez por dia por tanque, gaste a Ação para ter mais uma Ação de Movimento dirigindo. Cada vez a mais, mais um tanque.',1],
 ['lancachamas','Lança-chamas instalado',1,'todos','Lança-chamas fixo por fora (frente, lado ou trás); o motorista dispara com a Ação. Não recarrega andando.',1],
 ['metralhadora','Metralhadora instalada',1,'todos','Fuzil de assalto fixo virado para frente, 30 tiros e fogo automático; o motorista dispara com a Ação. Não recarrega andando.',1],
 ['assentos','Mais assentos',1,'sem_peq','Mais dois lugares (pode ser um carro lateral); os assentos podem ser ejetáveis, lançando quem está neles 10 m para cima.',1],
 ['seguranca','Segurança',5,'todos','Fechaduras de DNA (DV 17 para abrir sem a chave; quem erra leva um choque de bastão atordoante a até 2 m) e camuflagem: parado, achar o veículo pede Percepção DV 17.',0],
 ['contrabando','Contrabando',1,'sem_peq','Dois coldres ocultos (motorista e um passageiro) e um compartimento secreto (Ocultar/Revelar Objeto DV 17 para achar).',1],
 ['pesado','Chassis pesado',1,'sem_peq','+20 PDE e reboca até 10 toneladas. Necessário para as melhorias pesadas.',0],
 ['foguetes','Lança-foguetes instalado',5,'sem_peq','Lança-foguetes de 3 foguetes fixo virado para frente; o motorista dispara com a Ação. Precisa de chassis pesado.',1],
 ['armapesada','Arma pesada montada',5,'sem_peq','Um assento vira suporte giratório para arma de duas mãos, usada por um passageiro. A primeira vem com um Helix, um Railgun EMG-86 ou um Cowboy U-56. Precisa de chassis pesado.',1],
 ['lamina','Arma branca instalada',1,'terramar','Arma branca muito pesada fixa por fora; o motorista ataca com a Ação.',1],
 ['hover','Hovercraft',5,'terra','Ventiladores na base: anda sobre a água na velocidade de uma lancha com cabine.',0],
 ['av4motor','Motor de AV-4',7,'terra','Voa como um AV-4 enquanto estiver no ar (pilotado com Pilotar Veículo Aéreo).',0],
 ['implemento','Implemento de combate',1,'terramar_sem_moto','Batendo com a frente, o veículo não leva dano e ninguém dentro sofre a lesão da batida; com NOS ligado, a batida dá +2d6.',0],
 ['plugmoto','Plugue de integração da moto',5,'motos','Pilotando por Plugues de Interface com REF 8 ou mais, você esquiva por você, pelo passageiro e pela moto, como a pé.',0],
 ['pregos','Tira de pregos',1,'carros','Com uma Ação, solta pregos: veículo com pneus testa Dirigir DV 17 ou leva 4d6 no ponto fraco (dano dobrado). Recarga 10 eb.',1],
 ['alojamento','Alojamento',1,'aloj','Carro ou AV-4 vira kombi (cama, banheiro, chuveiro e cozinha); embarcações e aerozep ganham mais uma cabine. Carro compacto e esportivo precisam de chassis pesado.',1],
]
