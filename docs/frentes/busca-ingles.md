# Busca em inglês

O que acha pelo nome em inglês (25/12/2026, conta 2):
- **Tomo**: classes, subclasses, espécies, antecedentes, talentos, itens, armas e armaduras (já achava magias, criaturas e regras).
  O nome em inglês aparece embaixo do título do verbete. O nome exato em inglês vem antes de quem só começa igual ("wizard" antes de "Hat of Wizardry").
- **Lista de fichas** (início): classe, subclasse, espécie e antecedente em inglês (`fichaEmIngles`, 30-telas/050).
- **Escolher talento**: `talentoAchado` (40-ficha/060). **Características da ficha**: os talentos têm `data-tk`.
- **Magias da ficha**: `data-en` com `MAGIA_EM_INGLES`. **Catálogo de itens** (sem a loja): `data-en` com `nomeEmIngles`.
- **Mesa**: tokens genéricos acham pelo nome do desenho (horse, chest); monstros da Oficina pelo `en`.
- Já achavam antes: escolher magia, loja, bestiário da Oficina e da mesa.

Onde ficam os nomes: `src/mod/ingles/` (tabelas "inglês = chave" que eram do leitor de PDF; o `mod/importar` agora importa daqui).
A base chega neles por `nomeEmInglesNaBusca(tipo, chave, refaz)` (10-nucleo/031): baixa o módulo na primeira busca e repete a busca quando chega.
Teste: `testes/busca_ingles.py`.

Características, traços, manobras, invocações, metamagia, estilos de luta e condições (26/12): `src/mod/ingles/030-caracteristicas.js`,
uma linha "nome no site=nome oficial" (só conteúdo oficial; homebrew e Warcraft ficam de fora). `nomeDaCaracteristica(nome)` entende
"(2014)", "(6º)" e "Canalizar: ...". No Tomo, as opções ganham `en` e os nomes em inglês das características entram no texto do verbete
(`caracteristicasEmIngles`: "rage" acha o Bárbaro); as regras ganham o nome da condição ("grappled"). Na ficha, a busca de características
compara o nome em negrito de cada linha.

Características novas precisam de uma linha em 030.

**Regra (26/12, dono):** conteúdo novo entra com o nome em português e o original em inglês, inclusive o de livros de fãs (CLAUDE.md, "Onde fica cada coisa").

Ficha e Holocron (26/12):
- Aba Características da ficha: o nome oficial em inglês aparece embaixo de cada característica, traço e talento (`mostraNomesEmIngles`,
  40-ficha/020, chama `poeNomesEmInglesNaFicha` de mod/ingles). Só onde há nome oficial e ele é diferente do português.
- Holocron (SW5e): as chaves do catálogo já são o nome original ("affect_mind", "bounty_hunter"); `chaveEmIngles` as transforma em palavras
  e a busca compara com elas. As classes, de chave em português, têm `CLASSES_SW_EM_INGLES`.

Magias da ficha, Holocron e raças (26/12, conta 2):
- Magias da ficha: o nome em inglês aparece embaixo do nome (`emIngles` em `magiasDoCirculoHTML`, 40-ficha/020).
- Holocron: `ferramentas/sw5e/gera.py` grava `en` (o nome do livro, de `dados/base.json`) em classes, arquétipos, espécies, antecedentes,
  talentos, poderes, opções de combate e equipamento, quando é diferente do português. O verbete mostra o `en` embaixo do título (`.hc-en`).
- Raças conferidas em 25/12: `ESPECIES_SO_DA_BUSCA` (mod/ingles/020), só para a busca, para não mudar o leitor de PDF (versões de 2024 com o
  mesmo nome em inglês e variantes como "half-elf" roubariam o nome da principal na tabela do PDF).

**Raças e traços (26/12, conta 5):** o nome principal vem de `011`/`012`; `ESPECIES_SO_DA_BUSCA` (020) ficou como apelidos. `011-racas.js` (raças que só a busca usa; as de 010 servem também ao leitor de PDF) e `012-especies-sw5e.js` (espécies e traços do
SW5e, GERADO por `ferramentas/sw5e/gera.py`). O teste falha se uma raça ficar sem nome. Sem nome de propósito: Meio-Dragão (homebrew) e 20 traços cujo
original não foi confirmado: Magia do Fogo Frio, Imitador Encantador, Marrada, Instintos de Andarilho, Magia Interior, Pisão de Guerra, Investida da Montanha,
Couro do Inverno, Vigor Amani, Favor dos Loa, Sombras da Noite, Vida Breve, Caminhos do Povo do Mar (3), Criar Nulos, Corpo Esguio, Tribo, Nascido no Gelo, Herança Élfica.

Inventário, loja, Warcraft e Lorwyn (26/12, conta 2):
- Inventário e loja: `nomeEmInglesNoInventario(ingles, nome)` (10-nucleo/050) põe o nome em inglês embaixo de itens, armaduras e armas, no mesmo
  visual das magias; a loja passou a usar o mesmo.
- Lorwyn (Lorwyn: First Light): Faerie (Lorwyn e Shadowmoor) e Lorwyn Changeling em `ESPECIES_SO_DA_BUSCA`; Boggart, Flamekin e Rimekin já têm o mesmo nome.
- Warcraft: só os traços que são habilidades raciais conhecidas do jogo (War Stomp, Shadowmeld, Will of the Forsaken, Darkflight...). O PDF do livro
  (164 MB no Drive) não abre pelo conector; os outros traços (Vigor Amani, Cura Troll, Frenesi Sangrento, Asas Planadoras...) esperam o texto do livro.

**Cyberpunk, livros oficiais e de fãs (26/12, conta 5):**
- Cyberpunk: `src/mod/cpr-ingles/010-nomes.js` ("nome no site=nome do livro"; `inglesDoCp` para buscar, `inglesNaTelaCp` para mostrar). Usado no Data Pool
  (busca e embaixo do título), no Mercado Noturno e na busca de perícias da ficha.
- D&D: `src/mod/ingles/013-subclasses-talentos-antecedentes.js`. `nomesDaChave` (020) tira a marca do livro e da edição (`xge14_arauto`, `alerta14`): antes disso
  as subclasses de Xanathar, Tasha e do livro de 2014 não eram achadas em inglês. O teste falha se um livro oficial ganhar conteúdo sem nome.
- **Sem original confirmado** (a lista `CONFIRMAR` do teste): 2 subclasses do Warcraft, 2 do D&D Beyond Drops, 2 dons de Ravenloft, 9 antecedentes, 14 itens do Warcraft,
  no Cyberpunk 4 quickhacks (Atrair, Lentidão, Marionete, Ejetar Chip) e os itens de reconstrução do kit, e as características de algumas subclasses.
- **Livros de fãs sem nome** (não se sabe o original, ou nasceram em português): Novos Arquétipos, Cozinheiro, Ninja, Xamã, Pirata, Cavaleiro do Dragão, Espadachim
  Espiritual, Acadêmico, Bruxa-Rainha, Aranha, Wuju, Alquimista, Poções Mágicas, Meio-Dragão e os talentos do Tomo de Batalha.
