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
  botões da Naga em `ACOES_DOS_LIVROS` (40-ficha/208) e `PASSOS_DOS_LIVROS` (mod/ficha/208). Faltam as outras espécies de Plane Shift (aven, khenra, aetherborn...).
