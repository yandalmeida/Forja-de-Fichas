# Levantamento completo do que falta automatizar no D&D (24/12/2026, conta 1)

Feito por 6 agentes em paralelo (só leitura), cada um num bloco, comparando os nomes do catálogo com o código de `src/app` e `src/mod`.
Prioridade: o que aparece toda rodada numa mesa comum. "Onde": 081 = `10-nucleo/081-danos-extras.js`; 080R = `reacaoFicha`
(`20-mesa/080`); 198 = `40-ficha/198-subclasses-de-2024.js`; 192 = `40-ficha/192`; 190 = `mod/ficha/190`; 060 = `EFEITO_MAGIA`/
`vantagemNoAtaque`; zonas = `EFEITOS_DAS_ZONAS`; 150 = invocações; 166 = `MAGIA_DE_NOVO`; 055 = contas da ficha; fx = catálogo.
Pode haver falso positivo (nome que aparece no código com outra grafia); conferir antes de fazer.

Corrigido junto com o levantamento: Golpe Místico, Magia de Guerra e Investida Arcana valiam também para o Cavaleiro do Xanathar
(mesma chave `cavaleiro` depois de `subclasseDe` tirar o prefixo do livro): agora `ehCavaleiroArcano` (192). O mesmo risco existe
para outras chaves repetidas entre livros.

## 1. Classes de 2024 (base e subclasses), níveis 12 a 20 e o que ainda é texto
- Bárbaro: Golpe Brutal Aprimorado (13/17: Abalar/Romper e dois efeitos), Bote Instintivo (7), Fúria Persistente (15), Poder
  Indomável (18), Campeão Primitivo (20: +4 FOR/CON); 14º das subclasses (Presença Intimidante, Poder do Selvagem, Viagem pela Árvore,
  Fúria dos Deuses).
- Bardo: Inspiração Superior (18), Palavras da Criação (20); 14º (Evasão Coordenada, Majestade Inquebrável, Magia de Batalha).
- Bruxo: Mestre Sobrenatural (20); 14º (Magia Enfeitiçante, Vingança Abrasadora, Arremessar pelo Inferno, Criar Servo).
- Clérigo: Intervenção Divina Maior (20); 17º (Cura Suprema, Coroa de Luz, Duplicidade Aprimorada, Avatar da Batalha).
- Druida: Magias de Fera (18), Arquidruida (20); 14º (Santuário da Natureza, Forma Lunar, Dádiva Oceânica, Cheio de Estrelas).
- Feiticeiro: Feitiçaria Encarnada (7), Apoteose Arcana (20); 14º/18º das 4 subclasses.
- Guerreiro: Ataques Estudados (13); Superioridade Suprema, Sobrevivente (conferir), Magia de Guerra Aprimorada, Psíquico 15/18.
- Ladino: Golpe Ardiloso Aprimorado (11), Golpes Desonestos (14), Elusivo (18); 13º/17º das subclasses.
- Mago: Maestria em Magia (18), Magias Assinatura (20); 14º (Presságio Maior, Sobrecanalizar, Realidade Ilusória; Resistência a
  Magia do Abjurador a conferir).
- Monge: Golpes Fortalecidos (6), Desviar Energia (13), Foco Perfeito (15), Corpo e Mente (20); 17º das subclasses (Palma Vibrante...).
- Paladino: Abjurar Inimigos (9, conferir); 15º e 20º das 4 subclasses.
- Patrulheiro: Caçador Implacável (13), Véu da Natureza (14), Caçador Preciso (17), Sentidos Selvagens (18); 15º (Compartilhar
  Magias, Esquiva Sombria).
- Restos da leva 3: Restaurar Equilíbrio, Bastião da Lei, Dobrar a Sorte, Combatente Clarividente, Invocar Duplicidade, Dança,
  Presa Superior, Raízes Golpeadoras, Sintonia Elemental, Campo Protetor em aliados.

## 2. Subclasses de 2014 (PHB, Xanathar, Tasha): ~166 características de combate sem automação
As de mais uso: Guardião Ancestral (Protetor Ancestral), Arauto da Tempestade (Aura da Tempestade), Besta (Forma da Besta), Magia
Selvagem (Surto), Espadas (Floreio de Lâminas), Eloquência (Palavras Perturbadoras), Lâmina Maldita (Espectro, Armadura de Maldições),
Corruptor (Sorte do Próprio Obscuro, Resistência Demoníaca), Insondável (Tentáculo), Forja, Sepultura (Círculo da Mortalidade), Ordem
(Voz da Autoridade), Paz (Vínculo Encorajador), Guerra (Ataque Dirigido), Fogo Selvagem (espírito), Esporos (Halo de Esporos),
Alma Favorecida, Sombras (Cão do Mal Presságio), Tempestade (Magia Tempestuosa), Arqueiro Arcano (Disparo Arcano), Cavaleiro do
Xanathar (Marca Inabalável), Rúnico (Poder Gigante e runas), Samurai 15/18, Espadachim (Jogo de Pés), Inquiridor/Mentor/Batedor,
Guerra (Deflexão Arcana), Cantante (Canção da Lâmina), Necromancia, Encantamento, Bêbado, Kensei, Alma Solar, Astral, Conquista,
Redenção, Vigilantes, Perseguidor, Horizonte, Exterminador, Enxame, Caçador 11, Mestre das Feras de 2014. Lista detalhada no
relatório do agente (registro desta sessão); refazer por classe quando a leva chegar.

## 3. Magias de 1º a 9º círculo: ~60 com efeito além do dano sem automação
1º: Braços de Hadar (sem reação), Sussurros Dissonantes (foge), Orbe Cromático e Raio do Caos (saltos), Faca de Gelo (explosão).
2º: Chicote Mental de Tasha, Prender à Terra, Levitação, Acalmar Emoções, Lâmina Sombria (166), Ponta Mental, Familiar de Batalha.
3º: Flecha Relâmpago, Terra em Erupção, Muralha de Vento, Transferência de Vida, Glifo de Proteção, Círculo Mágico.
4º: Vinha Agarradora, Tempestade de Gelo (terreno), Esfera Vitriólica (dano depois), Assassino Fantasmagórico, Controlar Água,
Inseto Gigante. 5º: Imolação, Estática Sináptica, Golpe do Vento de Aço, Mão Arcana, Concha Antivida, Dissipar o Bem e o Mal,
Despistar. 6º: Corrente de Relâmpagos, Ferir (PV máximo), Curar (tira condições), Conjurar Fada. 7º: Bola de Fogo Retardada,
Rajada Prismática, Palavra de Poder: Dor e Fortalecer, Encarceramento Instantâneo, Inverter a Gravidade, Espada Arcana, Dedo da
Morte, Regenerar. 8º: Debilitar Mente, Labirinto, Antipatia/Simpatia, Tsunami, Forma Animal. 9º: Palavra de Poder: Curar, Curar em
Massa, Esquecimento, Lâmina do Desastre, Tempestade da Vingança, Muralha Prismática, Aprisionamento, Parar o Tempo, Metamorfose
Verdadeira, Mudança de Forma. Também: ataques mágicos ainda passam pelo Globo de Invulnerabilidade e pelo Campo Antimagia.

## 4. Livros extras
- Artífice: Canhão Místico, Descarga Arcana, Defensor de Aço, Arma de Fogo Arcana, Elixir Experimental (os rolls 'canhao', 'elixir',
  'jolt' não têm tratador).
- Homebrews sem automação de combate: Caçador de Sangue (Ritual Vermelho, Sangue Maldito), Ninja, Xamã, Pirata, Cavaleiro do Dragão,
  Espadachim Espiritual, Acadêmico (Avaliação de Combate, Ataque Total, Panaceia); Místico a conferir; prestígio (Tomo de Batalha,
  épicas) só texto.
- Não mapeados no prazo: subclasses de Warcraft (conteudo.js), pacotes de livros.js (Volo, Mordenkainen, Costa da Espada) e livros6.

## 5. Talentos e traços de espécie
- Talentos: Duas Armas (2014 e 2024), Estilo Duas Armas, Luta Desarmada, Brigão de Taverna, Envenenador (dose), Telecinético
  (empurrão), Mestre de Armas, Mestre de Escudo 2014, Agarrador 2014, versões 2014 de Investida/Atacante Selvagem/Líder/Durável/
  Curandeiro/Móvel/Mestre em Armadura Pesada, Combatente Montado 2014 (hoje só 2024 confere a distância), Durável 2024 (dado de vida
  em ação bônus), Sortudo (desvantagem no ataque contra você), talentos raciais e de Tasha em livros2.js, épicos 2024 (Proeza,
  Dimensão, Energia, Noite, Recordar, Visão).
- Traços: Arma de Sopro (Dracônico; só gasta recurso), Voo Dracônico, Sorte do Halfling (rerrolar 1), Agilidade Halfling, Explosão de
  Adrenalina (Orc), Ancestral Gigante e Forma Grande (Golias), Revelação Celestial e Mãos Curativas (Aasimar), Passo Feérico,
  Fúria dos Pequenos, Resistência da Pedra.

## 6. Itens mágicos: 96 do catálogo sem efeito
Lacunas que resolvem vários de uma vez: (1) deslocamento/voo/natação no fx de item (8 itens: Botas Aladas, do Salto, Vassoura, Anel
da Natação...); (2) vantagem em perícia e iniciativa por item (7: Capa e Botas Élficas, Escudo Sentinela, Olhos de Águia, Arma de
Alerta, Pedra Ioun de Consciência); (3) escolher o tipo da Armadura/Anel de Resistência; (4) a ficha ler fx.res/fx.imu do catálogo;
(5) Munição +1 sem `arma`. Itens só de fx: Cinturão Anão e Pedra Ioun de Fortitude (+2 CON), Luvas de Natação (+5 Atletismo), Colar de
Bolas de Fogo, Corda de Enredar. Por código: Armadura de Adamante e de Mitral, Braçadeiras do Arqueiro, Capa do Deslocamento, Botas da
Velocidade, Escudo Apanha-Flechas, Espada do Ferimento, Marca do Gelo, Arco Juramentado, Anel da Regeneração, Óleo da Afiação,
Pergaminhos de Magia, itens com magias (Elmo da Telepatia, Botas da Levitação, Capa do Saltimbanco, Anel de Armazenar Magias).
