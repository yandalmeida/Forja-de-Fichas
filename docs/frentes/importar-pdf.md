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
