# Frente: Conferir o conteúdo de 2014

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

- **Conferir o conteúdo de 2014** e separar das versões de 2024. **Fonte de referência: https://dnd5e.wikidot.com**
(páginas `classe:subclasse`, ex. `bard:spirits`, `cleric:grave`; espécies em `lineage:nome`). Método: ler a
página, comparar com a entrada em `src/catalogos/` (níveis, números, alcances, ação, usos, recarga, magias do
domínio) e corrigir só o que difere ou falta, em texto próprio em português; criar `rs` (contador) quando a
característica tem usos. Uma classe por vez, na ordem do wikidot; uma versão nova por rodada, com um teste em
`testes/nivel.py` guardando o que mudou de mecânica.
- Achar a subclasse: `grep -rno "[a-z_0-9]*:{n:'Colégio[^']*'" src/catalogos/` (troque pelo prefixo da classe).
  A mesma subclasse pode existir em vários pacotes (phb14.js, PACKS_SUB em livros.js, xge.js, tce.js); a de
  2014 é a sem "(2024)". No jogo, as chaves ganham o prefixo do pacote: `vrgr14_espiritos`, `xge14_sepultura`.
- **Classe por classe (subclasses oficiais de 2014):** Bárbaro ✅ · Bardo ✅ · Clérigo ✅ · Druida ✅ ·
  Guerreiro ✅ · Monge ✅ · Paladino ✅ · Patrulheiro ✅ · Ladino ✅ · Feiticeiro ✅ · Bruxo ✅ · Mago ✅ · Artífice ✅.
  **Próximo: espécies de 2014** (`lineage:nome` no wikidot; já feitos genasi, githyanki, githzerai, firbolg,
  tritão, golias). Páginas que deram erro no wikidot e ficaram sem conferir: `rogue:thief`, `warlock:hexblade`.
- Antes desta passada pelo wikidot já tinham sido revisados: características das 12 classes, opcionais de Tasha,
  manobras, escolas do mago, linhagens e magias de espécie.
- **Espécies de Plane Shift (25/12, conta 5):** Naga (Amonkhet, `psa`) e Sirena/Siren (Ixalan, pacote novo `psx`) em `RACAS` (`src/catalogos/conteudo.js`), com os
  botões da Naga em `ACOES_DOS_LIVROS` (40-ficha/208) e `PASSOS_DOS_LIVROS` (mod/ficha/208).
- **Raças que faltavam ✅ (25/12, conta 5):** lista `lineage` do wikidot comparada inteira com a Forja. Entraram 54 opções em `RACAS_CONFERIDAS`
  (`src/catalogos/conteudo.js`): Plane Shift (pacotes novos `psk`, `psz`, `psi`, `psd`), as linhagens infernais de Mordenkainen, Wildemount, variantes da
  Costa da Espada, Aventuras com Muk (`muk`) e as de Unearthed Arcana que nunca saíram em livro. `ancestral14` = draconato cujo ancestral só define o sopro
  (`ancestralSoDoSopro`, 10-nucleo/020). Botões: `bebersangue` e `asasvestigiais` (208).
- **Ficou de fora de propósito:** rascunhos de UA de raças que já saíram em livro, Gavony (igual ao humano) e os orcs de Eberron e Wildemount (iguais ao de Volo).
- **Raças que já existiam, conferidas número por número ✅ (25/12, conta 5):** o site misturava as duas versões oficiais. Agora `TRACOS.x` é a de 2024
  (Mordenkainen Presents) e `TRACOS.x_14` a do livro original; deslocamento, perícias e atributos de cada uma ficam em `DUAS_VERSOES` (`src/catalogos/livros.js`,
  `[2014, 2024]`, aplicado em `10-nucleo/020`). Feitas: aarakocra, aasimar, gnomo profundo, duergar, eladrin, kenku, elfo marinho, shadar-kai, tabaxi,
  bugbear, goblin, hobgoblin, kobold, povo lagarto, yuan-ti, orc de Volo, dhampir, sangue de bruxo, renascido, transmorfos, metamorfo e centauro.
  `esc.ou21` = atributos flexíveis (+2/+1 ou +1 em três). Táticas de Matilha sai sozinha (`taticasDeMatilha`, mod/ficha/208).
- **Dúvida:** resistência a frio do elfo marinho de 2014 (o wikidot não traz; ficou).
- **Mais 15 raças conferidas ✅ (26/12, conta 5):** harengon, fada, tortle, sátiro, minotauro, kalashtar, forjado bélico, loxodonte, híbrido simic, vedalken, leonino,
  locathah, grung, verdan e plasmoide. Mudaram: tortle, sátiro e minotauro (versão de 2024 separada, campos `de24` e `t14` em `RACAS`, conteudo.js) e o cuspe
  ácido do híbrido simic (usos = CON por descanso longo; dano cresce no 11º e 17º). As outras já batiam.
- **Últimas seis ✅ (26/12):** owlin, kender, autognomo, giff, hadozee (planar corrigido) e thri-kreen. Todas as raças da lista do wikidot foram conferidas.
