# D&D: blocos para dividir entre as contas (24/12/2026)

Objetivo do dono: terminar hoje a automação do D&D. A lista do que falta saiu de um levantamento com 6 agentes:
`docs/frentes/automacao-dnd-levantamento.md` (branch `claude/dnd-conta1`; leia com `git show origin/claude/dnd-conta1:docs/frentes/automacao-dnd-levantamento.md`).

## Quem está em qual bloco
A marcação de cada bloco fica no `ANDAMENTO.md` deste branch, numa linha `dnd-<bloco>`. Pegue um bloco `livre`, troque por
`<conta> · <branch> · <hora>` e envie o `coordenacao` antes de começar. Terminou: `pronto (<branch>)`.

| Bloco | O que é | Arquivo novo do bloco | Teste novo | Branch |
|---|---|---|---|---|
| A · itens | itens mágicos (seção 6) | `40-ficha/197` (já existe) | `testes/apoio_itens.py` | `claude/dnd-conta1` |
| B · talentos | talentos e traços de espécie (seção 5) | `40-ficha/199-talentos-e-especies.js` | `testes/talentos_especies.py` | `claude/dnd-talentos` |
| C · classes-altas | classes de 2024, níveis 12 a 20 e restos da leva 3 (seção 1) | `40-ficha/201-classes-de-2024-altas.js` | `testes/classes_altas.py` | `claude/dnd-classes-altas` |
| D · magias | magias de 1º a 9º círculo (seção 3) | `20-mesa/061-magias-que-faltavam.js` (+ `mod/ficha/168-...`) | `testes/magias_faltavam.py` | `claude/dnd-magias-altas` |
| E · sub14-a | subclasses de 2014: Bárbaro, Bardo, Bruxo, Clérigo, Druida, Feiticeiro (seção 2) | `40-ficha/202-subclasses-de-2014-a.js` | `testes/subclasses14_a.py` | `claude/dnd-sub14-a` |
| F · sub14-b | subclasses de 2014: Guerreiro, Ladino, Mago, Monge, Paladino, Patrulheiro (seção 2) | `40-ficha/203-subclasses-de-2014-b.js` | `testes/subclasses14_b.py` | `claude/dnd-sub14-b` |
| G · artifice | Artífice (Canhão Místico, Descarga Arcana, Defensor de Aço, Arma de Fogo Arcana, Elixir: os dados já rolam, falta aplicar o efeito na mesa) | `40-ficha/204-artifice.js` | `testes/artifice.py` | `claude/dnd-artifice` |
| H · homebrew-1 | Caçador de Sangue, Ninja, Xamã, Pirata (seção 4) | `40-ficha/205-homebrew-1.js` | `testes/homebrew1.py` | `claude/dnd-homebrew1` |
| I · homebrew-2 | Cavaleiro do Dragão, Espadachim Espiritual, Acadêmico, Místico (seção 4) | `40-ficha/206-homebrew-2.js` | `testes/homebrew2.py` | `claude/dnd-homebrew2` |
| J · livros-1 | mapear e automatizar Warcraft (dentro de `catalogos/conteudo.js`) | `40-ficha/207-warcraft.js` | `testes/warcraft.py` | `claude/dnd-warcraft` |
| K · livros-2 | mapear e automatizar Volo, Mordenkainen, Costa da Espada e `livros6.js` (Novos Arquétipos) | `40-ficha/208-livros-extras.js` | `testes/livros_extras.py` | `claude/dnd-livros` |
| L · conferência | jogar de verdade numa mesa simulada (2 abas, como `testes/magias_mesa.py`) as automações das levas de hoje e apontar erros; corrigir só o que for pequeno e avisar o resto ao dono do bloco | só testes | `testes/dnd_conferencia.py` | `claude/dnd-conferencia` |

Os blocos A a F estão com a conta 1 (ela e agentes dela). Os blocos G a L estão livres.
Se uma conta terminar o seu, pode pegar outro livre. A conta 1 junta os blocos e publica (ver "Juntar e publicar").

## Como trabalhar sem conflito
1. Comece do `origin/claude/dnd-conta1` (tem o levantamento e as funções novas de hoje):
   `git fetch origin && git switch -c <branch do bloco> origin/claude/dnd-conta1`.
2. Leia o CLAUDE.md e `docs/frentes/automacao-dnd-instrucoes-agentes.md` (padrões, funções para reaproveitar, verificação).
3. **Código novo só no arquivo novo do seu bloco** (tabela acima). Nos arquivos que todos usam, mude o mínimo:
   - uma linha que chama uma função do seu arquivo, com `typeof nome === 'function' &&` quando o arquivo compartilhado carrega
     antes do seu (pastas `10-nucleo`, `20-mesa`, `30-telas` vêm antes de `40-ficha`);
   - entradas novas em tabelas (`EFEITO_MAGIA`, `EFEITOS_DAS_ZONAS`, `MAGIAS_DE_INVOCAR`, `RECURSO_MAGIA`...) num bloco seu,
     com uma linha de comentário com o nome do bloco, no FIM da tabela;
   - não reformate nem reordene nada que não é seu (rode o Prettier só nos arquivos que você mexeu).
   Arquivos compartilhados mais disputados: `10-nucleo/081-danos-extras.js`, `10-nucleo/080-compartilhar-ficha-somente.js`,
   `10-nucleo/055-contas-da-ficha.js`, `10-nucleo/092-rolar-d20.js`, `20-mesa/060` e `20-mesa/080`, `mod/mesa/060`,
   `40-ficha/192` e `198`, `src/catalogos/*.js`. Nos catálogos, mude só as linhas do conteúdo do seu bloco.
4. **Testes no seu arquivo de teste novo**, e o nome dele no fim do grupo 4 de `testes/grupo.sh` (uma linha muda, mas é no fim:
   o conflito, se houver, é trivial).
5. **Sem versão nova** (`novidades/`), sem mexer em `docs/frentes/automacao-dnd.md` e sem enviar ao `main`: quem junta é a conta 1.
   Escreva o que fez em `docs/registro/2026-12-24-hhmm-dnd-<bloco>.md` (arquivo seu, uma ou duas linhas) e, se quiser, uma seção
   no fim do seu arquivo de código explicando os nomes.
6. Antes de cada envio: `node testes/sintaxe.js`, `ordem.js`, `modulos.js`, `medidas.js`, `lint.js`, `node ferramentas/montar.js`,
   o seu teste e `python3 testes/subclasses_mesa.py`. Envie o branch (`git push -u origin <branch>`): roda os testes do GitHub e não
   gasta publicação.
7. Ao terminar: marque `pronto (<branch>)` no `ANDAMENTO.md` e avise o dono com a lista do que fez e do que ficou de fora.

## Regras do conteúdo
- Antes de cada item, confirme no código que ele falta mesmo (o levantamento pode ter falso positivo).
- Textos em português e com palavras próprias; regra pelo texto do catálogo do site e pelo SRD (`catalogos/srd52.js`).
- Chaves de subclasse repetidas entre livros colidem (`subclasseDe` tira o prefixo `phb14_`, `xge14_`...): confira `f.classes[].sk`
  quando houver duas subclasses com a mesma chave (exemplo: `ehCavaleiroArcano` em `40-ficha/192`).
- Todo emoji novo precisa estar em `ferramentas/icones.py` (use os que já existem).

## Juntar e publicar (conta 1)
A conta 1 junta os branches prontos no `claude/dnd-conta1` (merge, um por vez, rodando os testes da área), cria uma versão só para o
lote e publica no `main` quando os testes do GitHub passarem. Se você está com um bloco grande, envie o branch a cada parte pronta:
a conta 1 pode juntar em pedaços.
