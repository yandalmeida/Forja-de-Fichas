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
- ✅ (28/12) Ghosts of Saltmarsh, Acquisitions Incorporated, Strixhaven e Ravnica (24) conferidos nos livros do dono: equipamento, característica completa,
  ouro e escolhas. O Agente Dimir leva também o pacote da guilda em que está infiltrado (`infiltrado`, `pacoteDoAntecedente`).
- ✅ (28/12) Antropólogo e Arqueólogo (Tomb of Annihilation); o Arqueólogo escolhe entre ferramentas de cartógrafo e de navegador.
- **Falta o equipamento de 19 de 2014** (hoje "Roupas comuns" mais o ouro): Atleta (Theros), Sem Rosto (Descent into
  Avernus), Recompensado e Arruinado (Book of Many Things; o PDF que o dono mandou em 28/12 cita os dois, mas veio sem as fichas deles), os 2 de Bigby, os 2 de Ravenloft, os 2 de Witchlight, Agente de Casa (Eberron), os 2 de Dragonlance,
  os 2 de Planescape, os 2 de Wildemount e os 2 de Spelljammer. Precisa dos livros.
- Os 77 de 2024 foram conferidos pela soma (ferramenta + itens + dinheiro = 50 PO, 28/12). Fora da conta, à espera do livro: Iniciado do Fogo Mágico (dá 60: o foco deve ser um de 10 PO, não o orbe), Mente Fabricada (47), Passageiro Mutante (o romance de terror não tem preço).
- ✅ (28/12) Magias das 10 guildas de Ravnica e das 5 faculdades de Strixhaven entram na lista de quem conjura (`MAG14`, `mod/ficha/252`), no catálogo e nos
  pergaminhos. As seis magias desses livros que faltavam existem e funcionam na mesa (`testes/magias_de_strixhaven.py`); Codificar Pensamentos é só texto.

## 3. Raças e espécies (269 somando as duas edições; números já conferidos em 25 e 26/12)

✅ **Feitas em 27/12**, em `40-ficha/242` e `mod/ficha/242` (`testes/tracos_de_especie.py`), pelo nome do traço (`comTraco(nome)`), nas duas edições. Investida Vingativa, Desviar do Hadozee, Passo da Sorte, Trava de Emergência e
Sentido Incisivo já funcionavam. As armas naturais escritas como "Ataque desarmado de 1d6 + FOR..." entram sozinhas na lista de ataques (`armasDosTracos`); as do SW5e ainda não (frente da conta 3).

Continuam à mão, porque o site não tem o que elas mudam (terreno difícil, queda, objetos, conversa com o mestre): Máquina de Cura, Asas Planadoras, Planar (Simic), Andar na Mata, Pés Ligeiros do troll Lança Negra, Moldar-se, Movimento Imprevisível,
Criar Nulos, Faro para Encrenca, Mudança Instintiva. O +1d6 do Renascido sai no 🎲 do recurso; some ao teste.

## 4. Classes

As 12 oficiais e o Artífice estão feitos nas duas edições, fora sobras pequenas. Conferir nas oficiais: Mestre Tático (guerreiro 9º), Foco Elevado (monge 10º), Conhecimento Primitivo (bárbaro 3º), Maestria em Magia (mago 18º), Palavras da Criação (bardo 20º), Golpes Abençoados Aprimorados (clérigo 14º), Matador de Inimigos (patrulheiro 20º). Artífice: canhão que anda com o tiro, duração do canhão, Consertar no canhão e infusões que se ativam.

Classes de fãs e de prestígio:

✅ (28/12) O que tinha regra clara está em `40-ficha/260` e `mod/ficha/260` (`testes/classes_de_fas_poderes.py`); as defesas, imunidades e vantagens escritas no texto entram sozinhas.

Continuam à mão, com o motivo:

- **O texto não dá os números:** Colheita Vital (o benefício de cada tipo de criatura, Cozinheiro Amassador) e, por depender dela, Carne Vital; Golpe Potencializado e Postura da Fênix Mística (Fênix), Manifestação Devastadora e Meditação Espiritual (Espadachim), Vácuo do Sol Sombrio (Ninja do Sol Sombrio).
- **Falta um dado na ficha ou no mapa:** Lâmina Destrutiva (tendência do alvo), Ataque Certeiro, Quebrador de Magia e Assalto Impiedoso (Arma Escolhida do Arquilâmina),
  Escuridão Dentro da Luz, Arremesso Marcial, Contra-Postura, Maestria do Caminho Sublime.
- ✅ (28/12) `261`: o dragão do Cavaleiro ataca pelo botão do jogador (`dragoesDoCavaleiro`: token da própria pessoa com ficha de criatura), Corte Fresco e as cinco manobras do Acadêmico que curam, com o Cirurgião de Campo (`testes/dragao_e_curas.py`).
- **É narrativa:** Grande Salto, Sentido Espiritual, Ambição Lendária, Escudo Mental, Alma Ardente, Raízes da Alma, Viagem Emergencial, Refeição Reconfortante.

## 5. Subclasses

### Livros oficiais: 216 características em 206 subclasses

**Livro do Jogador 2024** ✅ (28/12), em `40-ficha/243` e `mod/ficha/243`, com as classes de 2024 que faltavam (Mestre Tático, Foco Elevado, Conhecimento Primitivo,
Conjuração Potente aprimorada). Ficam por conta de quem joga: devolver a Inspiração de Bardo se a Perícia Inigualável falhar num teste, conferir se está mesmo no
escuro (Visão Umbral), devolver o espaço quando Contramágica ou Dissipar Magia não impedir a magia (Quebra-Feitiços) e o minuto da fada sem concentração.

**Livro do Jogador 2014** ✅ (28/12), em `40-ficha/244` e `mod/ficha/244`. Ficam como texto, por serem só narrativa: Visões do Passado, Ilusões Maleáveis, Alquimia Menor e os
aspectos de Águia e Lobo. Caminho da Floresta dá a vantagem contra plantas; o terreno difícil do site vem sempre de magia, então o deslocamento não muda.

**Caldeirão de Tasha** ✅ (28/12), em `40-ficha/245` e `mod/ficha/245`. Ficam como texto, por serem só narrativa: Performance da Criação, Crescendo Criativo, Discurso Universal, Recipiente do Gênio,
Santuário Compartilhado, Mergulho Insondável, Dádivas Feéricas e Pena Mágica. O retorno do Desejo Limitado (1d4 descansos longos) é marcado à mão.

**Guia de Xanathar** ✅ (28/12), em `40-ficha/246` e `mod/ficha/246`. Ficam como texto, por serem só narrativa: Caminhante dos Sonhos, Magia Divina (a escolha das magias), Guia da Tempestade, Alma do Enganador e
Detectar Portais. O Conjurar Animais de 2014 ainda não põe as feras no mapa sozinho.

**Costa da Espada** ✅ (28/12), em `40-ficha/247` e `mod/ficha/247`. Ficam como texto: Natureza Imortal (só narrativa), Suspensão Arcana (a conta de magia passa de mão em mão), Condutor Pré-Histórico (a magia parte de outro token), ficar Enorme no Colosso Demiúrgico e o arremesso da Devastação do Gigante, a desvantagem no escuro da Lua Nova.

**Guia do Mestre 2014** ✅ (como o de cima).

**Guia de Wildemount** ✅ (como o de cima).

**Ravenloft** ✅ (como o de cima).

**Tesouro dos Dragões de Fizban** ✅ (como o de cima).

**Glória dos Gigantes** ✅ (como o de cima).

**Dragonlance** ✅ (como o de cima).

**Plane Shift: Amonkhet** ✅ (como o de cima).

**Unearthed Arcana** ✅ (como o de cima).

**Heróis de Faerûn** ✅ (28/12), em `40-ficha/248` e `mod/ficha/248`. À mão: Caminho Infalível (magia sem efeito de combate).

**Arcana Unleashed** ✅ (como o de cima).

**Ravenloft: Os Horrores Interiores** ✅ (como o de cima).

**Eberron: Forja do Artífice** ✅ (como o de cima).

**D&D Beyond Drops** ✅ (como o de cima).

**World of Warcraft** ✅ (28/12), em `40-ficha/249` e `mod/ficha/249`. O Cruzado (poço de retardo) e o resto da Lâmina Wuju (Ritmo, Golpe Alfa, Meditar, Cancelar, Estilo) estão em `40-ficha/251` e `mod/ficha/251`. À mão: Penitência Suprema, as invocações da Bruxa-Rainha, consertar e recarregar armas, Espírito Vingativo; sono e luz nas bombas do pirata.

**Tal'Dorei Renascida (homebrew)** ✅ (como o de cima).

**Runeterra e DMs Guild (homebrew)** ✅ (como o de cima).

**Explorando Eberron (homebrew)** ✅ (como o de cima).

**A Bruxa-Rainha (homebrew)** ✅ (como o de cima).

**Círculo da Aranha (homebrew)** ✅ (como o de cima).

**Lâmina Wuju (homebrew)** ✅ (como o de cima).

**Pistoleiro (homebrew)** ✅ (como o de cima).

**Caçador de Sangue (homebrew)** ✅ (como o de cima).

**Ninja (homebrew)** ✅ (como o de cima).

**Místico (UA)** ✅ (como o de cima).

**Xamã (homebrew)** ✅ (como o de cima).

**Pirata (homebrew)** ✅ (como o de cima).

**Cavaleiro do Dragão (homebrew)** ✅ (como o de cima).

**Espadachim Espiritual (homebrew)** ✅ (como o de cima).

**Tomo de Batalha (homebrew)** ✅ (como o de cima).

**Cozinheiro (homebrew)** ✅ (como o de cima).

**Acadêmico (homebrew)** ✅ (como o de cima).

## Ordem de ataque sugerida

1. ~~Seção 1~~ ✅
2. Antecedentes (falta o equipamento dos de 2014).
3. ~~Raças~~ ✅
4. ~~Subclasses do Livro do Jogador, 2024 e 2014~~ ✅
5. Tasha e Xanathar; depois os outros oficiais.
6. Classes e subclasses de fãs (~~Novos Arquétipos~~ ✅).

## O que saiu do "à mão" em 28/12 (conta 2)

- `259` (app e mod): Suspensão Arcana, Lâmina Fantasma, Frenesi Embriagado, Armadura de Outrora, Alterar-se (três formas) e Alteração Maravilhosa; magia guardada na arma (Canalização Diabólica, Encantar Lâmina, Magia Concentrada).
- `mod/ficha/257`: as disciplinas e os talentos do Místico na mesa. O efeito de cada opção é uma linha de `EFEITO_PSIONICO`; opção fora da tabela e sem dano só avisa a mesa. Atenuação Elementar.
- `258` (app e mod): Infusão de Luz, Poder sem Limites, Expulsão Dracônica, Intensidade Inigualável, Transmutação Fortalecida, Constituição Sombria, Monge Cambaleante, Palavras Ecoadas, Avatar da Velocidade, imunidade do Tiro Astuto.
- Limites: a conta da Suspensão Arcana só é solta por quem a fez (um aliado soltando fica com o mestre). A Infusão de Luz é automática quando o paladino aplica o dano; se o mestre aplicar, há o botão com o número.
- Sem regra bastante no texto para automatizar: Penitência Suprema (alcance do teletransporte e quantos raios) e Espírito Vingativo.
- Familiar que ataca no lugar de um ataque seu (Grimório da Necromancia, Pacto da Corrente e Pacto da Legião), Rajada do Tocado pela Fera (3 ataques com vantagem) e bônus da Arma Perfeita na CA: `40-ficha/263` e `mod/ficha/263`, teste `familiar_e_guarda.py`. A Rajada em curso fica em `eco.rjf`.
- Cura ou ajuda no aliado marcado que está longe (ou com um inimigo marcado) avisa e não gasta; antes caía em quem usou. Tabela `ALCANCE_DA_AJUDA` (`mod/ficha/264`), conferida pelo motor dos botões (208): **botão novo com `aliadoOuEu` entra nela**. Teste `ajuda_ao_alcance.py`.
- Perícias e atributos por efeito: `vpe`/`dpe` (perícias com vantagem/desvantagem) e `tp`, `tps`, `tn`, `tk`, `tkn` aceitam vários atributos ('for des'). Valem na ficha, na disputa, no Esconder, na Percepção passiva e na rolagem do monstro; vantagem ou desvantagem em DES pesa na iniciativa. Não escreva "vantagem em Furtividade" em `nt`: use a chave.
- `zona.skm`: penalidade numa perícia para quem está dentro da área (Escurecer, da Munição Mágica). Teste `pericias_por_efeito.py`.
- Treino com armas e armaduras: as tabelas que faltavam (19 subclasses, 6 espécies, 3 talentos de 2014, Caçador de Sangue) estão em `40-ficha/264`; `testes/treino_das_fontes.py` passa um pente-fino e falha se uma subclasse nova prometer treino no texto sem dar na ficha. Classe sem dados de treino (`treino.auto` falso) não perde a proficiência nas armas. No SW5e, o que subclasse, espécie e talento treinam está em `95-sw5e/080` (`swTreinaPorFora`).
- Auras de criatura invocada: `poeAuraNaCriatura` (`mod/ficha/265`), com `zona.vivo` (some com a criatura). Usada no companheiro Esquelético e no enxame daninho. `aoRecuperarEspacos` é o gancho da Recuperação Arcana. Teste `auras_das_criaturas.py`.
- Perícias, ferramentas e idiomas prometidos por subclasse, classe, espécie e talento (29/12): tabelas em `40-ficha/266`, aplicadas por `aplicaEscolhas` (130), a mesma do SW5e. Fixas entram sozinhas; as à escolha viram grupo `pm_...` no cartão Escolhas. Tipos novos: `dobra` (proficiência ou especialização), `mestria` (as duas) e `especializa`. **Subclasse nova que dê proficiência entra na tabela**: `testes/proficiencias_prometidas.py` falha se faltar. Idiomas das espécies de 2014 entram no assistente (`IDIOMAS_DAS_ESPECIES`).
- Totêmico de 2014: uma pergunta só (`totem14`), com os cinco animais nos três níveis; `esc.totem` das fichas antigas é juntado por `juntaTotens` (40-ficha/192).
- Armas à escolha (Transe de 2024, Githyanki, Elfo Astral, Lâmina Cantante e Mestre de Armas de 2014, Feitiçaria da Espada): lista `arma:` em 40-ficha/266; o treino sai de `escAp` (treinoDe).
- O mesmo no SW5e: o que é fixo está em `95-sw5e/090`, o que é à escolha em `gruposDeDentroSw` (10-nucleo/026). Pente-fino em `testes/sw5e_escolhas.py`.
- Manobras fora do Mestre de Batalha (talento Adepto Marcial de 2014, que estava com o texto do Mestre de Armas, e estilo Técnica Superior): 40-ficha/267.
