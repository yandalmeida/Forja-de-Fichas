# D&D: o que ainda é só texto

Levantamento de 27/12/2026 (conta 2), feito pelo código e pelos documentos. 
Conta como "falta" a característica que mexe no combate ou nos números e cujo nome, classe e nível não aparecem no código, nem é lida do texto (resistência, imunidade).
**É uma lista de suspeitos:** a amostra conferida à mão teve alguns itens já feitos com outro nome. Antes de fazer cada um, `grep`. Riscar aqui o que for feito.

## 1. O que a ficha lê do texto ✅ (27/12)

`src/app/40-ficha/229-movimento-e-visao.js`: voo, natação, escalada, visão no escuro e vantagem em salvaguarda contra condição, veneno ou magia saem do próprio
texto da classe, subclasse, traço, talento, invocação ou escolha (`movimentoNoTexto`, `visaoNoTexto`, `vantagensNoTexto`). Só o que é permanente. "Igual ao
deslocamento" usa o deslocamento da ficha. O voo vale também no mapa (`deslocamentoDe`).
Botões novos: Fúria dos Deuses, Voo da Gema e, na Ira do Mar, Nascido da Tempestade.
`testes/movimento_e_visao.py` confere o catálogo inteiro e guarda a lista `AINDA_SO_TEXTO` (Alma Bestial, O Terceiro Olho, Pedra do Transmutador, Passada dos
Elementos, Forma Corrompida...).

## 2. Antecedentes

- ✅ (27/12) 2014: os 15 que dão talento abrem a janela com os certos (`talentos`), ao criar e ao trocar na ficha; os 13 do Livro do Jogador têm a
  característica; ela aparece na aba Características, com o nome em inglês; oito têm perícia à escolha (`skQ` e `skFixa`). Teste: `testes/antecedentes.py`.
- ✅ (27/12) Costa da Espada (13) conferida no livro do dono: equipamento, ferramentas à escolha e característica completa (`EQ14`, em `conteudo.js`); as 5
  variantes do Livro do Jogador levam o pacote do antecedente de origem.
- **Falta o equipamento de 45 de 2014** (hoje "Roupas comuns" mais o ouro) e completar a característica de quem só tem o nome. O wikidot recusou a leitura;
  o resumo de uma página de fã veio com número que não bate (Cortesão): conferir cada um em duas fontes ou no livro.
- Falta conferir com o livro os números dos 77 de 2024 (o que entra sozinho está completo nos 77).
- Magias das guildas de Ravnica (10 antecedentes) não entram na lista do conjurador.

## 3. Raças e espécies (269 somando as duas edições; números já conferidos em 25 e 26/12)

Traços de combate só em texto:

- **Autognomo:** Feito para o Sucesso; Máquina de Cura.
- **Aven (cabeça de falcão):** Olhos de Falcão.
- **Bugbear:** Membros Longos.
- **Draconato Draconblood:** Presença Vigorosa.
- **Draconato Metálico:** Sopro Metálico.
- **Draconato Ravenita:** Investida Vingativa.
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

- Bardo, Colégio da Dança: Passos em Conjunto (6º)
- Bardo, Colégio do Glamour: Manto de Majestade (6º)
- Bardo, Colégio do Conhecimento: Perícia Inigualável (14º)
- Bruxo, Patrono Arquifada: Defesas Sedutoras (10º)
- Bruxo, Patrono Corruptor: Resiliência Infernal (10º)
- Bruxo, Patrono Grande Antigo: Mente Desperta (3º), Maldição Mística (10º), Escudo de Pensamentos (10º)
- Druida, Círculo da Lua: Formas do Círculo Aprimoradas (6º)
- Druida, Círculo das Estrelas: Mapa Estelar (3º)
- Feiticeiro, Feitiçaria Aberrante: Fala Telepática (3º)
- Feiticeiro, Feitiçaria Mecânica: Cavalgada Mecânica (18º)
- Guerreiro, Mestre de Batalha: Conheça seu Inimigo (7º)
- Guerreiro, Campeão: Guerreiro Heroico (10º)
- Guerreiro, Cavaleiro Arcano: Vínculo de Guerra (3º)
- Guerreiro, Guerreiro Psiônico: Mestre Telecinético (18º)
- Ladino, Trapaceiro Arcano: Prestidigitação da Mão Mágica (3º), Emboscada Mágica (9º)
- Ladino, Assassino: Envenenar Armas (13º)
- Ladino, Ladrão: Mãos Rápidas (3º), Furtividade Suprema (9º), Reflexos de Ladrão (17º)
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
- Bruxo, Patrono Insondável: Alma Oceânica (6º), Mergulho Insondável (14º)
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
- Feiticeiro, Feiticeiro da Tempestade: Guia da Tempestade (6º)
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

### Novos Arquétipos (o dono mandou o PDF em 27/12)

Uma classe por vez: conferir o texto do catálogo (`livros6.js`) com o livro, escrever com palavras próprias (dado, CD, duração) e automatizar em `40-ficha/230` e
`mod/ficha/230`, com teste em `testes/novos_arquetipos.py`. Páginas do PDF: bárbaro 6-12, bardo 14-20, bruxo 22-27, clérigo 29-34, druida 36-41, feiticeiro 43-48,
guerreiro 50-55, ladino 57-62, mago 64-70, monge 72-78, paladino 80-85, patrulheiro 87-92.

- ✅ **Bárbaro (6)**, 27/12. À mão: cura mágica pela metade e desligar item mágico (Desistente), truque da Magia Instintiva, tamanho Grande do urso no 11º, ficar no
  espaço do aliado e protegê-lo da área (Defensor da Tribo), o círculo a mais da Cicatriz.
- ✅ **Bardo (6)**, 27/12, em `40-ficha/231` e `mod/ficha/231` (`testes/novos_arquetipos_bardo.py`). À mão: levar os aliados na Ária, a imunidade de 24 h e o fim do riso
  ao sofrer dano (Faça-os Rir), o d6 do último azar da Roda, a troca de perícia repetida (Proficiência Adicional).
- ✅ **Bruxo (6)**, 27/12, em `40-ficha/232` e `mod/ficha/232` (`testes/novos_arquetipos_bruxo.py`). À mão: ordens aos zumbis, o ataque extra na ação bônus do Avatar
  Espiritual, a espera de 7 dias do Desejo, o tamanho Grande e o fim do Pseudo-Titã (botão), quem está bem no espaço da Esfera (4d6 sem salvaguarda) e ser sugado por ela.
- ✅ **Clérigo (6)**, 27/12, em `40-ficha/233` e `mod/ficha/233` (`testes/novos_arquetipos_clerigo.py`), com as magias de domínio sempre preparadas. À mão: devolver o efeito na Deflexão Mental, desfazer o turno no Voltar no Tempo, tirar a Pedra Encantada depois de 1 minuto (botão).
- ✅ **Druida (6)**, 27/12, em `40-ficha/234` e `mod/ficha/234` (`testes/novos_arquetipos_druida.py`). As criaturas chamadas saem do bestiário do SRD
  (`criaturasAte` e `poeCriaturaDoLivro`, que servem para outras subclasses). **Falta:** plantas na lista da Forma Selvagem (Forma de Planta) e nativas de outro plano na
  Metamorfose (Forma Nativa). À mão: as fichas dos infectados e do pixie (não estão no SRD), a magia dividida do Vínculo Selvagem, a penalidade da Renovação do Ciclo,
  sair da Aura Antinatural ao se afastar.
- ✅ **Feiticeiro (6)**, 27/12, em `40-ficha/235` e `mod/ficha/235` (`testes/novos_arquetipos_feiticeiro.py`). À mão: metade do dano em quem é imune (Energia Penetrante), a
  ficha do elemental (Corpo Elemental), arremessar a Lâmina Encantada, a tabela de loucura do Olhar Enlouquecedor (sai um d100 no aviso).
- ✅ **Guerreiro (6)**, 27/12, em `40-ficha/236` e `mod/ficha/236` (`testes/novos_arquetipos_guerreiro.py`). A Montaria Fiel entra no cartão de montarias. À mão: metade da proficiência nas
  ferramentas (Kensai), dado maior da versátil arremessada, desvantagem nas oportunidades contra a montaria que atropela e quem é maior que ela, fim da provocação quando um aliado ataca.
- ✅ **Ladino (6)**, 27/12, em `40-ficha/237` e `mod/ficha/237` (`testes/novos_arquetipos_ladino.py`). A luz do lugar é dita no botão "Onde estou". À mão: usar de fato a habilidade
  copiada (Mimetizador), o espaço que o alvo perdeu (Larápio), a fome de vida do dia, a desvantagem em Persuasão, para quem exatamente o ladino some (Lâmina Invisível).
- ✅ **Mago (6)**, 27/12, em `40-ficha/238` e `mod/ficha/238` (`testes/novos_arquetipos_mago.py`). Autômatos, corruptores e homúnculo saem do bestiário do SRD. À mão: criação de itens, fórmulas,
  poções e pedra filosofal (custos e dias), negociar com o corruptor sem nome, a asfixia da bomba fumegante, a segunda DES da bomba ácida, resistência só contra os nativos do plano (Viajante dos Planos).
- ✅ **Monge (6)**, 27/12, em `40-ficha/239` e `mod/ficha/239` (`testes/novos_arquetipos_monge.py`). À mão: abrir mão dos ataques extras no Punho de Ferro, a desvantagem em Percepção do bêbado,
  a escalada do Macaco e do ninja no mapa, sair da fumaça, as magias dos dois domínios (Punho Sagrado) e o fim do mantra ao descansar.
- ✅ **Paladino (6)**, 27/12, em `40-ficha/240` e `mod/ficha/240` (`testes/novos_arquetipos_paladino.py`), com as magias de juramento sempre preparadas. Cinco dos seis juramentos nem existiam no site. À mão: sair do
  alcance do Sacrifício Glorioso, magias e ataques barrados da Proibição (calado e quieto), parar de verdade na Aura de Integridade, Teletransporte e Viagem Planar (sai um aviso), terreno difícil do Espírito Livre.
- ✅ **Patrulheiro (6)**, 27/12, em `40-ficha/241` e `mod/ficha/241` (`testes/novos_arquetipos_patrulheiro.py`). Os seis arquétipos não existiam no site; com eles, o livro está completo. À mão: a trilha e o sinal da Tática
  de Batedor, quem procura o arqueiro escondido (desvantagem), magias em si que valem também para a besta, as perícias e salvaguardas dela com a sua proficiência, o idioma do Flagelo.

**Novos Arquétipos (homebrew)**


## Ordem de ataque sugerida

1. ~~Seção 1~~ ✅
2. Antecedentes (falta o equipamento dos de 2014).
3. Raças.
4. Subclasses do Livro do Jogador, 2024 e 2014.
5. Tasha e Xanathar; depois os outros oficiais.
6. Classes e subclasses de fãs; Novos Arquétipos (em andamento).
