# Frente: Importar ficha de PDF

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

- **Importar ficha de PDF**: lê folha oficial 2024 (completa, abreviada, impressa), D&D Beyond, Homebrewery/GM
Binder, blocos separados por fonte; compara os números com o cálculo da ficha. Pode receber mais formatos.
Polido em 21/12 com 4 fichas reais do dono (método: `roda.py` importa e grava JSON; um agente por ficha compara com o PDF):
folha brasileira 2014 (`rb*`/`res*`, `arma N`/`bonus N`/`danotipo N`, `turques`), bloco sem classe escrita (classe por "nível de X"),
armadura entre parênteses da CA, moedas em linha (`moLinha`), subclasse por nome e pelos nomes de 2014 em ficha de 2024.
Gestalt (25/12, `mod/importar/022`): `//` ou `||` entre os lados, a palavra gestalt, nível, proficiência, `7d10/7d6` ou, por último, os PV (em dourado).
Lê `SlotsTotal 19` a `27` e "1º círculo (4 espaços)", confere os espaços e descobre como a mesa os conta.
Ficou para depois: escolhas de classe (`f.esc`, ex. Ordem Divina → Taumaturgo) e ataque com atributo + bônus (`piAfina`).

## Ficha que é imagem (26/12/2026, conta 4)
- PDF sem campos e com menos de 12 textos (foto, escaneado, "Microsoft Print to PDF") passa por `mod/importar/030-ler-imagem.js`: o tesseract.js de `lib/ocr/` (~5,4 MB, só
  baixado nesse caso) lê as letras no aparelho da pessoa e devolve a mesma `folha.t` de um PDF comum. O resto do importador não sabe a diferença, fora `folha.imagem`.
- Duas passadas por página: 120 pontos por polegada acham as colunas, 250 leem cada coluna. O papel é limpo dividindo pela média em volta (o fundo do Homebrewery é manchado).
- **Negrito** sai da espessura do traço (`marcaNegrito`): dá os rótulos, onde cada característica começa e as magias preparadas (`negritoDizPreparada`).
- Cuidados: palavra solta na borda é sobra da arte; fileira de números e siglas nunca é título; a bolinha da lista vira "e" ou "o".
- `025-magias-descritas.js`: magia que só existe na mesa, descrita na ficha, entra com dado, tipo, alcance, área, salvaguarda e duração, pronta para o combate.
- Medido com uma ficha real de 9 páginas do dono: ~70 s, as 24 magias, 24 itens e números certos. Teste `testes/pdf_imagem.py` (ficha inventada, desenhada na hora).
- Falta: "3/3" pode sair "3/5" (hoje não muda nada na ficha); folha oficial escaneada (caixas soltas) não foi testada; espécie da mesa entra como a espécie base e fica nas Anotações.

## Ficha .json do sw5e.com (25/12/2026, conta 3)
- Módulo `src/mod/importar-sw5e/`: `010` nomes em inglês → chaves, `020` monta a ficha (`fichaDoSw5e(arquivo)` → `{ ficha, avisos, contas }`), `030` tela "Confira a ficha".
  `importaDeOutroSite(texto)` (`80-importar/010`) reconhece o arquivo ao escolher ou colar; o resto segue o caminho de sempre.
- Formato oficial: `src/types/rawCharacterTypes.ts` do repositório público `sangheili868/StarWars5e.Site` (as contas ficam em `src/modules/CharacterEngine`). O arquivo guarda as escolhas e os
  ajustes à mão (`tweaks`: `override` troca, `bonus` soma), não os totais.
- **A chave do catálogo é o nome em inglês** (`chaveDoNome`): vale para espécies, antecedentes, talentos, poderes, armas, itens, opções e arquétipos. Conteúdo novo entra sem mexer no importador.
- Atributos do arquivo já são os finais: talento importado não soma atributo. PV segue os dados do arquivo (`pv.bonus` = diferença); CA mexida vira `caX` "Ajuste do sw5e.com".
- Característica escrita à mão com nome do catálogo vira a versão em português; o texto original vai para as Anotações. O que não existe entra como está.
- Falta: características de classe copiadas à mão em fichas antigas do site entram repetidas (em inglês); a imagem é só um endereço (fica nas Anotações); exaustão e condições só em texto.
- Teste: `testes/importar_sw5e.py`, com fichas inventadas. Não ponha ficha de jogador no repositório, que é público.
