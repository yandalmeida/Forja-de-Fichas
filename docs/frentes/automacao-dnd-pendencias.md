# D&D: o que ainda é só texto

Levantamento de 27/12/2026 (conta 2), feito pelo código e pelos documentos. **Só leitura: nada foi mudado.**
Conta como "falta" a característica que mexe no combate ou nos números e cujo nome, classe e nível não aparecem no código, nem é lida do texto (resistência, imunidade).
**É uma lista de suspeitos:** a amostra conferida à mão teve alguns itens já feitos com outro nome. Antes de fazer cada um, `grep`. Riscar aqui o que for feito.

## 1. Regras que a ficha promete e não aplica (vale para várias subclasses de uma vez)

- **Deslocamento vindo de classe ou subclasse** (voo, natação, escalada): `movimentoDe` (40-ficha/090) só lê espécie, talento, item e transformação. Ficam sem: Ladrão, Coração Selvagem (Pantera, Salmão), Círculo do Mar, Insondável, Alma Bestial, Domínio da Tempestade 2014, Alma do Vento, Fúria dos Deuses, Forma Estrelada (Dragão), Revelação na Carne, Juramento do Mar Aberto (Tal'Dorei), Kraken e Profundezas, Domínio do Ar, Guerreiro Urso. Também o Voo da Gema (draconato) e a natação do meio-elfo aquático.
- **Visão no escuro vinda de subclasse:** `visaoNoEscuro` (mod/mesa/120) só lê espécie e transformação. Ficam sem: Vigia Sombrio e Perseguidor Obscuro (Visão Umbral), Feitiçaria das Sombras, Domínio do Crepúsculo, Ceifador (Espadachim Espiritual), Coruja do Coração Selvagem, O Terceiro Olho.
- **Vantagem em salvaguarda contra condição:** `SALVAGUARDA_CONDICAO` (mod/mesa/130) não conhece atordoado, surdo nem inconsciente (Vontade do Leviatã, Fortitude Psiônica).

## 2. Antecedentes (nunca revisados: 77 de 2024 e 76 de 2014)

2024: perícias, atributos, talento, ferramentas, itens e ouro entram sozinhos nos 77. Falta conferir os números com o livro.

2014:
- **15 dão talento e a ficha não põe:** Recompensado, Arruinado, Criado por Gigantes, Entalhador de Runas, Cavaleiro de Solâmnia, Mago da Alta Feitiçaria, Guardião de Portal, Filósofo Planar, os 5 de Strixhaven, À Deriva no Astral, Navegante do Espaço (`BGTAL` só vale para 2024; `talentoDeOrigem` devolve nulo em 2014).
- **13 do Livro do Jogador estão sem a característica** (Acólito, Artesão de Guilda, Artista, Charlatão, Criminoso, Eremita, Forasteiro, Herói do Povo, Marinheiro, Nobre, Órfão, Sábio, Soldado).
- **Nos outros 63 a característica é só o nome ou uma frase, e o equipamento é sempre "Roupas comuns"** mais o ouro (`BG14`, 10-nucleo/020).
- A característica aparece ao criar a ficha e no Tomo, mas **não na ficha pronta**.
- Perícia à escolha não funciona em Erudito Enclausurado, Herdeiro, Cavaleiro da Ordem e Agente de Facção (a segunda vem fixa).
- Magias das guildas de Ravnica (10 antecedentes) não entram na lista do conjurador.

## 3. Raças e espécies (269 somando as duas edições; números já conferidos em 25 e 26/12)

Traços de combate só em texto:

- **Autognomo:** Feito para o Sucesso; Máquina de Cura.
- **Aven (cabeça de falcão):** Olhos de Falcão.
- **Bugbear:** Membros Longos.
- **Draconato Draconblood:** Presença Vigorosa.
- **Draconato Metálico:** Sopro Metálico.
- **Draconato Ravenita:** Investida Vingativa.
- **Draconato de Gema:** Voo da Gema.
- **Dracthyr:** Asas Planadoras.
- **Draenei:** Presença Heroica.
- **Draenei: Forjado pela Luz:** Presença Heroica.
- **Draenei: Krokul:** Presença Heroica.
- **Draenei: Man'ari:** Presença Heroica.
- **Duskling:** Magia Interior.
- **Elfo Astral:** Passo Estelar.
- **Elfo Pálido:** Sentido Incisivo.
- **Giff:** Centelha Astral; Maestria em Armas de Fogo.
- **Glitchling:** Equilibrar o Caos.
- **Gnomo das Profundezas:** Camuflagem Svirfneblin.
- **Hadozee:** Desviar do Hadozee.
- **Halfling de Lotusden:** Andar na Mata.
- **Harengon:** Passo da Sorte; Salto do Coelho.
- **Humano:** Engenhoso.
- **Humano de Kessig:** Ataque em Movimento.
- **Híbrido Simic:** Adaptação Animal (1º); Adaptação Animal (5º).
- **Khenra:** Gêmeos Khenra.
- **Khoravar:** Resiliência à Letargia.
- **Leonino:** Rugido Assustador.
- **Locathah:** Vontade do Leviatã.
- **Lupino:** Bote Feral.
- **Mecagnomo:** Feito para o Sucesso; Trava de Emergência.
- **Metamorfo de Lorwyn:** Movimento Imprevisível.
- **Minotauro:** Chifres Marteladores; Investida Chifruda.
- **Pandaren:** Palma Trêmula.
- **Plasmoide:** Moldar-se.
- **Renascido:** Conhecimento de Vidas Passadas; Saber de Outra Vida.
- **Renegado (Forsaken):** Toque do Túmulo.
- **Revenant (draconato):** Natureza Implacável.
- **Revenant (humano):** Natureza Implacável.
- **Tauren Taunka:** Chifres Martelantes; Corrida Perfurante.
- **Tauren de Alta Montanha:** Chifres Martelantes; Corrida Perfurante; Investida da Montanha.
- **Tauren de Mulgore:** Chifres Martelantes; Corrida Perfurante; Pisão de Guerra.
- **Terrano (Earthen):** Surto de Azerita.
- **Tiefling Abissal:** Arcana Abissal.
- **Tortle:** Defesa do Casco.
- **Troll Amani:** Vigor Amani.
- **Troll Lança Negra:** Pés Ligeiros.
- **Troll Zandalari:** Favor dos Loa.
- **Vampiro (Zendikar):** Criar Nulos.
- **Vulpera:** Faro para Encrenca.
- **Worgen:** Mudança Instintiva.

## 4. Classes

As 12 oficiais e o Artífice estão feitos nas duas edições, fora sobras pequenas. Conferir nas oficiais: Mestre Tático (guerreiro 9º), Foco Elevado (monge 10º), Conhecimento Primitivo (bárbaro 3º), Maestria em Magia (mago 18º), Palavras da Criação (bardo 20º), Golpes Abençoados Aprimorados (clérigo 14º), Matador de Inimigos (patrulheiro 20º). Artífice: canhão que anda com o tiro, duração do canhão, Consertar no canhão e infusões que se ativam.

Classes de fãs e de prestígio:

- **Caçador de Sangue:** Perdição do Caçador (1º), Alma Endurecida (14º)
- **Ninja:** Grande Salto (2º)
- **Místico:** Força da Mente (4º), Consumo de Energia (10º), Maestria Psiônica (11º), Corpo Psiônico (20º)
- **Xamã:** Sentido Espiritual (1º), Defesa Espiritual (10º)
- **Pirata:** Macaco Escalador (2º), Seguir o Inimigo (6º), Mestre da Bebida (7º), Ambição Lendária (13º), Mestre da Esgrima (15º)
- **Cavaleiro do Dragão:** Direção do Senhor (2º), Ataque de Sopro (3º), Sentidos de Dragão (6º), Assalto do Dragão (14º)
- **Espadachim Espiritual:** Meditação Espiritual (11º), Manifestação Devastadora (14º), Marca da Morte (20º)
- **Adepto Marcial:** Maestria do Caminho Sublime (20º)
- **Cavaleiro Protetor do Rubi:** Armadura Discreta (3º)
- **Lâmina da Tempestade Sanguinária:** Ataque de Retorno (1º), Arremesso Marcial (2º), Arremesso Estremecedor (3º)
- **Lâmina Eterna:** Ataque Guiado (2º), Conhecimento Eterno (5º), Ilha Temporal (10º)
- **Mago da Fênix de Jade:** Postura da Fênix Mística (2º), Golpe Potencializado (3º), Golpe Acelerado (9º)
- **Mestre da Garra Sangrenta:** Duas Armas Superior (2º)
- **Mestre dos Nove:** Forma Perfeita (2º), Contra-Postura (3º)
- **Ninja do Sol Sombrio:** Escuridão Dentro da Luz (5º), Vácuo do Sol Sombrio (7º)
- **Acólito da Corrupção:** Resistência Mágica (2º), Escudo Mental (2º), Pele da Danação (3º)
- **Arquilâmina:** Quebrador de Magia (1º), Ataque Certeiro (2º), Assalto Impiedoso (3º)
- **Escolhido:** Lâmina Destrutiva (2º)
- **Viajante Estranho:** Alma Ardente (1º), Raízes da Alma (2º), Viagem Emergencial (2º)
- **Cozinheiro:** Estômago de Avestruz (9º), Refeição Reconfortante (17º)
- **Acadêmico:** Superioridade Acadêmica (1º), Defesas Calculadas (14º), Execução Relâmpago (18º)

## 5. Subclasses

### Livros oficiais: 216 características em 206 subclasses

**Livro do Jogador 2024**

- Bárbaro, Caminho do Coração Selvagem: Aspecto do Selvagem (6º)
- Bárbaro, Caminho do Fanático: Fúria dos Deuses (14º)
- Bardo, Colégio da Dança: Passos em Conjunto (6º)
- Bardo, Colégio do Glamour: Manto de Majestade (6º)
- Bardo, Colégio do Conhecimento: Perícia Inigualável (14º)
- Bruxo, Patrono Arquifada: Defesas Sedutoras (10º)
- Bruxo, Patrono Corruptor: Resiliência Infernal (10º)
- Bruxo, Patrono Grande Antigo: Mente Desperta (3º), Maldição Mística (10º), Escudo de Pensamentos (10º)
- Druida, Círculo da Lua: Formas do Círculo Aprimoradas (6º)
- Druida, Círculo do Mar: Afinidade Aquática (6º), Nascido da Tempestade (10º)
- Druida, Círculo das Estrelas: Mapa Estelar (3º)
- Feiticeiro, Feitiçaria Aberrante: Fala Telepática (3º)
- Feiticeiro, Feitiçaria Mecânica: Cavalgada Mecânica (18º)
- Guerreiro, Mestre de Batalha: Conheça seu Inimigo (7º)
- Guerreiro, Campeão: Guerreiro Heroico (10º)
- Guerreiro, Cavaleiro Arcano: Vínculo de Guerra (3º)
- Guerreiro, Guerreiro Psiônico: Mestre Telecinético (18º)
- Ladino, Trapaceiro Arcano: Prestidigitação da Mão Mágica (3º), Emboscada Mágica (9º)
- Ladino, Assassino: Envenenar Armas (13º)
- Ladino, Ladrão: Mãos Rápidas (3º), Trabalho de Andar Superior (3º), Furtividade Suprema (9º), Reflexos de Ladrão (17º)
- Mago, Abjurador: Quebra-Feitiços (10º)
- Mago, Adivinho: Adivinhação Especializada (6º), O Terceiro Olho (10º)
- Mago, Ilusionista: Ilusões Aprimoradas (3º), Criaturas Fantasmagóricas (6º)
- Monge, Guerreiro dos Elementos: Sintonia Elemental (3º), Passada dos Elementos (11º), Epítome Elemental (17º)
- Paladino, Juramento de Devoção: Destruição Protetora (15º)
- Paladino, Juramento dos Anciões: Aura de Proteção Natural (7º)
- Patrulheiro, Mestre das Feras: Treinamento Excepcional (7º)
- Patrulheiro, Andarilho Feérico: Reforços Feéricos (11º)
- Patrulheiro, Vigia Sombrio: Visão Umbral (3º)
- Patrulheiro, Caçador: Saber do Caçador (3º)

**Livro do Jogador 2014**

- Bárbaro, Caminho do Guerreiro Totêmico: Aspecto da Besta (6º)
- Bardo, Colégio do Conhecimento: Palavras de Interrupção (3º), Perícia Inigualável (14º)
- Bruxo, A Arquifada: Defesas Sedutoras (10º)
- Bruxo, O Corruptor: Bênção do Obscuro (1º), Sorte do Próprio Obscuro (6º), Resistência Demoníaca (10º)
- Bruxo, O Grande Antigo: Escudo de Pensamentos (10º)
- Clérigo, Domínio do Conhecimento: Canalizar: Conhecimento das Eras (2º), Canalizar: Ler Pensamentos (6º), Visões do Passado (17º)
- Clérigo, Domínio da Natureza: Senhor da Natureza (17º)
- Clérigo, Domínio da Tempestade: Filho da Tempestade (17º)
- Clérigo, Domínio da Guerra: Canalizar: Ataque Dirigido (2º)
- Druida, Círculo da Terra: Caminho da Floresta (6º), Proteção Natural (10º), Santuário Natural (14º)
- Druida, Círculo da Lua: Ataque Primitivo (6º)
- Feiticeiro, Magia Selvagem: Bombardeio de Magia (18º)
- Guerreiro, Mestre de Batalha: Conheça Seu Inimigo (7º)
- Guerreiro, Cavaleiro Arcano: Vínculo com Arma (3º)
- Ladino, Ladrão: Mãos Rápidas (3º), Furtividade Suprema (9º), Reflexos de Ladrão (17º)
- Ladino, Trapaceiro Arcano: Mãos Mágicas Malabaristas (3º), Emboscada Mágica (9º), Ladrão de Magia (17º)
- Mago, Escola de Adivinhação: O Terceiro Olho (10º)
- Mago, Escola de Encantamento: Alterar Memórias (14º)
- Mago, Escola de Ilusão: Ilusões Maleáveis (6º)
- Mago, Escola de Transmutação: Alquimia Menor (2º), Pedra de Transmutação (6º)
- Monge, Caminho da Sombra: Artes Sombrias (3º)
- Paladino, Juramento dos Anciões: Aura de Proteção Natural (7º)
- Paladino, Juramento de Vingança: Alma de Vingança (15º)
- Patrulheiro, Mestre das Feras: Companheiro do Patrulheiro (3º), Treinamento Excepcional (7º)

**Caldeirão de Tasha**

- Bardo, Colégio da Criação: Performance da Criação (3º), Crescendo Criativo (14º)
- Bardo, Colégio da Eloquência: Inspiração Infalível (6º), Discurso Universal (6º)
- Bruxo, Patrono Gênio: Recipiente do Gênio (3º), Santuário Compartilhado (10º), Desejo Limitado (14º)
- Bruxo, Patrono Insondável: Dádiva do Mar (3º), Alma Oceânica (6º), Mergulho Insondável (14º)
- Clérigo, Domínio da Ordem: Encarnação da Lei (6º)
- Clérigo, Domínio da Paz: Vínculo Expansivo (17º)
- Druida, Círculo do Fogo Selvagem: Invocar Espírito do Fogo Selvagem (3º)
- Druida, Círculo das Estrelas: Mapa Estelar (2º), Forma Estelar (2º), Cheio de Estrelas (14º)
- Feiticeiro, Mente Aberrante: Magias Psiônicas (1º), Fala Telepática (1º)
- Feiticeiro, Alma Mecânica: Cavalgada Mecânica (18º)
- Guerreiro, Cavaleiro Rúnico: Grande Estatura (10º), Gigante Rúnico (18º)
- Guerreiro, Guerreiro Psiônico: Mestre Telecinético (18º)
- Ladino, Fantasma: Lembranças dos Mortos (9º)
- Mago, Ordem dos Escribas: Pena Mágica (3º), Grimório Desperto (3º), Mestre Escriba (10º)
- Patrulheiro, Guardião do Enxame: Enxame Poderoso (11º), Dispersão do Enxame (15º)
- Patrulheiro, Andarilho Feérico: Golpes Terríveis (3º), Dádivas Feéricas (3º), Reforços Feéricos (11º)
- Artífice, Armeiro: Modelo de Armadura (3º), Armadura Aperfeiçoada (15º)
- Artífice, Ferreiro de Batalha: Defensor Aprimorado (15º)

**Guia de Xanathar**

- Bardo, Colégio dos Sussurros: Manto dos Sussurros (6º)
- Bruxo, Lâmina Maldita: Guerreiro Maldito (3º), Mestre das Maldições (14º)
- Clérigo, Domínio da Forja: Santo da Forja e Fogo (17º)
- Druida, Círculo dos Sonhos: Caminhante dos Sonhos (14º)
- Druida, Círculo do Pastor: Invocador Poderoso (6º), Chamado de Fidelidade (14º)
- Feiticeiro, Alma Favorecida: Magia Divina (3º), Cura Fortalecida (6º)
- Feiticeiro, Feiticeiro da Tempestade: Guia da Tempestade (6º), Alma do Vento (18º)
- Guerreiro, Arqueiro Arcano: Disparo Arcano Aprimorado (18º)
- Guerreiro, Cavaleiro (Cavalier): Nascido para a Sela (3º)
- Ladino, Inquiridor: Olhar do Detalhe (3º), Olhar Constante (9º), Olhar Inflexível (13º)
- Ladino, Mentor (Mastermind): Alma do Enganador (17º)
- Ladino, Espadachim: Jogo de Pés Elegante (3º), Manobra Elegante (13º)
- Monge, Estilo do Mestre Bêbado: Sorte do Bêbado (11º), Frenesi do Bêbado (17º)
- Monge, Estilo do Kensei: Caminho do Kensei (3º), Uno com a Lâmina (6º)
- Patrulheiro, Perseguidor Obscuro: Visão Umbral (3º)
- Patrulheiro, Andarilho do Horizonte: Detectar Portais (3º), Passo Etéreo (7º), Defesa Espectral (15º)

**Costa da Espada**

- Bruxo, Patrono Imortal: Entre os Mortos (3º), Natureza Imortal (10º)
- Clérigo, Domínio Arcano: Quebrar Magia (6º)
- Guerreiro, Cavaleiro Dragão Púrpura: Diplomata Real (7º)

**Guia do Mestre 2014**

- Clérigo, Domínio da Morte: Destruição Inescapável (6º)

**Guia de Wildemount**

- Guerreiro, Cavaleiro do Eco: Avatar do Eco (7º), Legião de Um (18º)
- Mago, Magia de Cronurgia: Suspensão Arcana (10º)

**Ravenloft**

- Bruxo, Patrono Morto-Vivo: Tocado pelo Túmulo (6º), Projeção Espiritual (14º)

**Tesouro dos Dragões de Fizban**

- Patrulheiro, Guardião Dracônico: Laço de Presa e Escama (7º), Vínculo Aperfeiçoado (15º)

**Glória dos Gigantes**

- Bárbaro, Caminho do Gigante: Devastação do Gigante (3º), Colosso Demiúrgico (14º)

**Dragonlance**

- Feiticeiro, Feitiçaria Lunar: Dádivas Lunares (6º), Crescer e Minguar (6º), Fortalecimento Lunar (14º)

**Plane Shift: Amonkhet**

- Clérigo, Domínio da Solidariedade: Ação Solidária (3º)
- Clérigo, Domínio da Força: Canalizar: Bênção de Rhonas (6º)

**Unearthed Arcana**

- Clérigo, Domínio do Destino: Visões do Futuro (17º)
- Druida, Círculo Primevo: Condutor Pré-Histórico (6º), Flagelo dos Antigos (14º)

**Heróis de Faerûn**

- Bardo, Colégio da Lua: Bênção do Luar (6º), Esplendor do Entardecer (14º)
- Clérigo, Domínio do Conhecimento: Mente Livre (6º)
- Feiticeiro, Feitiçaria do Fogo Mágico: Absorver Magias (6º), Fogo Mágico Afiado (14º)
- Guerreiro, Porta-Estandarte: Resiliência Compartilhada (15º), Comandante Inspirador (18º)
- Ladino, Herdeiro dos Três: Encarnação do Terror (17º)
- Mago, Lâmina Cantante (2024): Treino em Guerra e Canção (3º), Canção de Defesa (10º)

**Arcana Unleashed**

- Bruxo, Patrono Vestígio: Poder do Vestígio (6º), Recuperação do Vestígio (10º), Semelhança de Vida (14º)
- Clérigo, Domínio Arcano (2024): Recuperação Dissipadora (6º)
- Guerreiro, Arqueiro Arcano (2024): Tiro Curvo (7º), Munição Mágica (7º), Tiro Sempre Pronto (10º), Teleporte Indomável (15º), Tiros Magistrais (18º)
- Mago, Conjurador (2024): Invocações Divididas (14º)
- Mago, Encantador (2024): Alterar Memórias (14º)
- Mago, Necromante (2024): Grimório da Necromancia (3º), Poder da Sepultura (6º)
- Mago, Transmutador (2024): Pedra do Transmutador (3º), Alteração Maravilhosa (3º), Transmutação Fortalecida (6º), Pedra Potente (10º)
- Monge, Guerreiro das Artes Místicas: Golpe Focado (11º), Estilo de Luta Místico Aprimorado (17º)

**Ravenloft: Os Horrores Interiores**

- Bruxo, Patrono Morto-Vivo (2024): Tocado pela Morte (6º)
- Feiticeiro, Feitiçaria das Sombras (2024): Feras de Mau Agouro (6º)
- Ladino, Fantasma (2024): Lembranças dos Falecidos (9º)
- Patrulheiro, Guardião Oco: Aura Ameaçadora (11º), Raízes Estranguladoras (11º)
- Artífice, Reanimador: Modificações Estranhas (5º), Reanimação Aprimorada (9º), Reanimação Superior (15º)

**Eberron: Forja do Artífice**

- Artífice, Cartógrafo: Movimento Engenhoso (9º), Atlas Superior (15º)

**D&D Beyond Drops**

- Druida, Círculo das Pragas: Companheiros Daninhos (3º), Enxame Fortalecido (6º), Domínio Daninho (14º)
- Guerreiro, Cavaleiro do Pesar: Golpes Perturbadores (10º), Constituição Sombria (15º)

**World of Warcraft**

- Bárbaro, Caminho do Guardião Espiritual: Fúria dos Espíritos (14º)
- Clérigo, Domínio da Disciplina: Penitência Suprema (17º)
- Ladino, Espadachim (Warcraft): Jogo de Pés Elegante (3º)
- Monge, Guerreiro das Cervejas Místicas: Técnica do Bêbado (3º), Cervejeiro Sábio (11º), Frenesi Embriagado (17º)
- Paladino, Juramento da Lâmina de Ébano: Aspecto dos Cavaleiros (20º)
- Paladino, Juramento do Sagrado: Aura do Portador da Luz (7º), Infusão de Luz (15º), Libertação Sagrada (20º)
- Patrulheiro, Caçador de Demônios: Estilhaçar Almas (15º)

### Livros de fãs: 87 características em 61 subclasses

**Tal'Dorei Renascida (homebrew)**

- Clérigo, Domínio da Lua: Canalizar: Mente de Duas Luas (6º)
- Feiticeiro, Filho das Runas: Aprimoramento Sigílico (6º), Inscrições Manifestas (6º)
- Mago, Magia de Sangue: Canalização de Sangue (3º), Mais Denso que Água (14º)
- Paladino, Juramento do Mar Aberto: Aura de Libertação (7º)

**Runeterra e DMs Guild (homebrew)**

- Guerreiro, Renegado: Tiro Astuto (7º)
- Monge, Caminho da Faca da Alma: Visão da Aura (6º)
- Artífice, Mestre Criador (Mastermaker): Apoteose do Construto (15º)

**Explorando Eberron (homebrew)**

- Bardo, Cantor de Endechas: Voz de Comando (6º)
- Clérigo, Domínio da Mente (Eberron): Âncora Gestalt (6º)
- Druida, Círculo dos Forjados: Couro Adamantino (10º), Perfeição Construída (14º)
- Monge, Caminho da Arma Viva: Forma Perfeita (17º)
- Artífice, Adepto da Forja: Ghaal'shaarat (3º), Arma Perfeita (15º)
- Artífice, Inovador (Maverick): Prodígio dos Truques (5º), Trabalho em Andamento (9º)

**A Bruxa-Rainha (homebrew)**

- Bruxo, A Bruxa-Rainha: Infusão da Bruxa (3º), Terrível e Bela (10º), Invocações da Bruxa-Rainha (3º)

**Círculo da Aranha (homebrew)**

- Druida, Círculo da Aranha: Forma Selvagem de Combate (3º), Ataque Primordial (6º), Conjurações Maiores (14º)

**Lâmina Wuju (homebrew)**

- Guerreiro, Lâmina Wuju: Highlander (15º), Mente e Corpo (18º)

**Pistoleiro (homebrew)**

- Guerreiro, Pistoleiro: Reparo Rápido (10º), Recarga Relâmpago (15º), Intenção Cruel (18º), Crítico Hemorrágico (18º)

**Caçador de Sangue (homebrew)**

- Caçador de Sangue, Ordem do Caçador de Espectros: Visão da Sepultura (15º), Espírito Vingativo (18º)
- Caçador de Sangue, Ordem do Licantropo: Proeza do Perseguidor (7º), Vontade de Ferro (15º)
- Caçador de Sangue, Ordem do Mutante: Metabolismo Estranho (11º)
- Caçador de Sangue, Ordem da Alma Profana: Frenesi Místico (7º), Canalização Diabólica (11º), Sifão de Almas (18º)

**Ninja (homebrew)**

- Ninja, Caminho Fantasma: Visão Fantasmagórica (17º), Caminho Fantasma (20º)
- Ninja, Lobo Solitário: Kôgeki ni Katto (14º), Totsugeki (17º)
- Ninja, Shinobi: Reflexo da Lâmina (6º), Brilho da Lâmina (14º), Encantar Lâmina (20º)

**Místico (UA)**

- Místico, Ordem do Avatar: Avatar da Velocidade (14º)
- Místico, Ordem dos Despertos: Talento Desperto (1º), Onda Psiônica (6º)
- Místico, Ordem do Nômade: Conhecimento Ampliado (1º)
- Místico, Ordem da Lâmina Mental: Lâmina Fantasma (14º)
- Místico, Ordem do Wu Jen: Atenuação Elementar (3º)

**Xamã (homebrew)**

- Xamã, Vidente do Perdão: Espírito de Sacrifício (6º), Palavras Ecoadas (14º)
- Xamã, Vidente da Vingança: Investida Espiritual (6º)

**Pirata (homebrew)**

- Pirata, Pirata Temível: Figura Aterrorizante (9º), Homens Mortos Contam Histórias (14º), Aura Terrível (20º)
- Pirata, Pirata Astuto: Mestre em Explosivos (14º)

**Cavaleiro do Dragão (homebrew)**

- Cavaleiro do Dragão, Matador de Dragões: Expulsão Dracônica (7º), Intensidade Inigualável (10º), Interferência Lendária (15º)
- Cavaleiro do Dragão, Dragoon: Armadura de Outrora (10º), Canalizar o Poder do Dragão (15º)

**Espadachim Espiritual (homebrew)**

- Espadachim Espiritual, Ceifeiro de Almas: Caminhante das Sombras (10º)
- Espadachim Espiritual, Conjurador Espiritual: Espírito Mágico (7º), Magia Concentrada (10º), Impulsão Arcana (15º), Espírito Mágico Superior (18º)
- Espadachim Espiritual, Lâmina Elemental: Manifestação Devastadora Elemental (15º), Poder sem Limites (18º)

**Tomo de Batalha (homebrew)**

- Adepto Marcial, Cruzado: Determinação Inabalável (1º), Contra-Ataque Furioso (1º), Surto Fervoroso (6º), Destruir Confiança (10º), Duro de Matar (14º), Têmpera (18º)

**Cozinheiro (homebrew)**

- Cozinheiro, Sous Chef: Nós Entregamos (3º), Petisco Lendário: Cérebro de Macaco (18º)
- Cozinheiro, Sargento Alimentar: Nunca Satisfeito (3º)
- Cozinheiro, Mestre-Cuca: Ataque Nocivo (14º), Petisco Lendário: Pílula Gasosa (18º)
- Cozinheiro, Mestre Cervejeiro: Andar Cambaleante (6º), Bravura Alcoólica (14º)
- Cozinheiro, Amassador de Monstros: Colheita Vital (3º), Bolsa Autônoma (6º)

**Acadêmico (homebrew)**

- Acadêmico, Médico: Cirurgião de Campo (6º)
- Acadêmico, Político: Presença Sedutora (11º)

### Novos Arquétipos: precisa do texto do livro (o catálogo só tem um resumo, muitas vezes sem dado, CD ou duração; não inventar): 102 características em 61 subclasses

**Novos Arquétipos (homebrew)**

- Bárbaro, Caminho das Cicatrizes Rúnicas: Magia Furiosa (3º), Ritual de Misticismo (6º), Magia Instintiva (10º), Cicatriz Ritualística (14º)
- Bárbaro, Caminho do Desistente: Aversão à Magia (3º), Supersticioso Revoltado (10º), Fúria Absorvente (14º)
- Bárbaro, Caminho do Furioso Imortal: Guerreiro do Fogo e Gelo (6º), Fortitude Instintiva (14º)
- Bárbaro, Caminho do Protetor Tribal: Ligação com a Terra Natal (6º), Defensor da Tribo (10º)
- Bárbaro, Caminho do Raivoso Elemental: Trilha Primordial (6º), Ira Primitiva (10º)
- Bardo, Colégio da Busca da Canção: Canções de Desbravador (3º), Refrão de Desbravador (6º), Combinar Canções (14º)
- Bardo, Colégio da Comédia: Satirizar (3º), Faça-os Rir (6º), A Piada Mortal (14º)
- Bardo, Colégio da Fortuna: Manipular a Sorte (6º), Roda do Infortúnio (14º)
- Bardo, Colégio da Quietude: Inspiração Subconsciente (3º), Magia Imperceptível (6º)
- Bardo, Colégio do Pavor: Melodia Lamuriante (3º), Canção Assustadora (6º), Música Mística Atormentadora (14º)
- Bardo, Colégio do Virtuosismo: Personalidade Forte (3º), Acorde Distrativo (6º), Música de Revelação (14º)
- Bruxo, Patrono: A Morte: Cria da Não-Vida (3º), Dança da Morte (14º)
- Bruxo, Patrono: O Arcanjo Vingador: Servo dos Anjos (3º), Virtudes Celestiais (10º)
- Bruxo, Patrono: O Espírito Heroico: Retaliação Resoluta (3º), Salvaguarda Heroica (10º), Avatar Espiritual (14º)
- Bruxo, Patrono: O Supragênio: Forma Prodigiosa (10º)
- Bruxo, Patrono: O Titã Caído: Manipulação de Energia (3º), Incentivo Titânico (6º), Bênção do Empíreo (10º), Pseudo-Titã (14º)
- Bruxo, Patrono: O Vazio: Proteção do Vácuo (6º), Manto do Esquecimento (10º)
- Clérigo, Domínio da Água: Água Revigorante (6º), Chuva Ácida (17º)
- Clérigo, Domínio da Criação: Corpo de Adamante (17º)
- Clérigo, Domínio da Mente: Surto Psíquico (3º)
- Clérigo, Domínio da Terra: Deslizar na Terra (17º)
- Clérigo, Domínio do Ar: Andar no Ar (17º)
- Clérigo, Domínio do Tempo: Surto Temporal (3º), Voltar no Tempo (17º)
- Druida, Círculo das Fadas: Personalidade Feérica (3º)
- Druida, Círculo das Feras: Chamado Selvagem (3º), Vínculo Selvagem (6º)
- Druida, Círculo dos Mundos: Eremita dos Planos (3º)
- Druida, Círculo Verdejante: Aspecto de Árvore (3º), Crescimento Virente (10º), Chamado do Senhor Verdejante (14º)
- Feiticeiro, Feitiçaria da Espada: Estilo Místico de Batalha (6º)
- Feiticeiro, Feitiçaria do Sangue: Energia Revigorante (6º)
- Feiticeiro, Origem Aberrante: Olhar Enlouquecedor (6º)
- Feiticeiro, Origem Abissal: Influência Abissal (3º), Aura de Fogo (6º), Passo Dimensional (14º), Resistência Demoníaca (18º)
- Feiticeiro, Origem Mutável: Pele Reflexiva (6º), Metabolismo Resistente (14º), Mutação Sobrevivente (18º)
- Guerreiro, Atirador Inigualável: Tiro Certeiro (10º), Pontaria Aguçada (15º)
- Guerreiro, Cavaleiro Implacável: Investida Implacável (10º)
- Guerreiro, Kensai: Mestre do Iaijutsu (3º), Meditação Perfeita (18º)
- Ladino, Caçador de Tesouros: Invasor Profissional (3º), Sentir Armadilha (3º)
- Ladino, Dançarino das Sombras: Camuflagem Sombria (3º), Projeção Sombria (9º), Forma de Sombra (17º)
- Ladino, Face Fantasmagórica: Ataque Apavorante (3º), Inversão do Medo (13º), Pavor Atormentador (17º)
- Ladino, Lâmina Invisível: Mão Invisível (3º), Lâmina Veloz (3º)
- Ladino, Larápio de Almas: Furto de Vida (3º), Drenar Energia Mística (13º)
- Mago, Arquearia Arcana: Flecha Encantada (10º)
- Mago, Iniciação em Demonologia: Conhecimento Obscuro (3º), Ludibriar Corruptor (3º)
- Mago, Maestria dos Autômatos: Reconstrução Mística (6º), Reforçar Autômato (10º)
- Mago, Navegação Planar: Afinidade Planar (3º), Viajante dos Planos (14º)
- Monge, Caminho do Mestre Bêbado: Sempre Bêbado (17º)
- Monge, Caminho do Monge Tatuado: Tatuagem Mística (3º), Desencarnar Tatuagem (17º)
- Monge, Caminho do Ninjútsu: Técnicas de Ninjútsu (6º), Mestre do Ocultismo (11º)
- Monge, Caminho do Punho Sagrado: Energia Divina Interior (3º), Punho de Chamas Divinas (6º), Rajada de Chamas Divinas (11º)
- Monge, Caminho do Sadhaka: Akasha Interior (6º), Concentração Inabalável (11º)

## Ordem de ataque sugerida

1. Seção 1 (deslocamento, visão, salvaguardas): três consertos que valem para dezenas de subclasses.
2. Antecedentes.
3. Raças.
4. Subclasses do Livro do Jogador, 2024 e 2014.
5. Tasha e Xanathar; depois os outros oficiais.
6. Classes e subclasses de fãs; Novos Arquétipos quando o dono mandar o livro.
