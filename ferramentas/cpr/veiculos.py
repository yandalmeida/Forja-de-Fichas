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
