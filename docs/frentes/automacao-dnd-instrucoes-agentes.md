# Instruções comuns (leia antes de tudo)
Repositório: /home/claude/forja-de-fichas já está clonado, mas VOCÊ trabalha numa cópia isolada (worktree). Site em português (pt-BR) de fichas de D&D 5e 2014/2024 com mesa virtual. Leia CLAUDE.md (regras do projeto) e a seção do seu bloco em docs/frentes/automacao-dnd-levantamento.md. Os textos e comentários são em português, com palavras próprias (nunca copiar livros). Responda e comente em português.

Base: comece do branch `origin/claude/dnd-conta1` (`git fetch origin && git switch -c <seu-branch> origin/claude/dnd-conta1`). Seu branch: o nome que vem no seu pedido. NÃO mexa no `main`, no branch `coordenacao`, em `novidades/` (sem versão nova) nem em docs/frentes/automacao-dnd.md (a conta principal junta tudo). Pode criar docs/registro/2026-12-24-hhmm-<assunto>.md com uma linha.

Para evitar conflito com os outros agentes que estão trabalhando ao mesmo tempo:
- Ponha o código novo no SEU arquivo novo (indicado no pedido), em src/app/40-ficha/ (base, carrega sempre) ou src/mod/... quando o assunto for da mesa/ficha em módulo. Nos arquivos compartilhados (081-danos-extras, 080-compartilhar-ficha-somente, 20-mesa/080-dados-bonus-efeitos (reacaoFicha), 20-mesa/060-altura-alcance-areas (EFEITO_MAGIA), mod/mesa/060 (vantagemNoAtaque), 055-contas-da-ficha, 092-rolar-d20, 198-subclasses-de-2024, 192), mude o mínimo: UMA linha de chamada para uma função do seu arquivo, com `typeof nome === 'function' &&` quando o arquivo compartilhado carrega antes do seu. Entradas novas em tabelas (EFEITO_MAGIA, EFEITOS_DAS_ZONAS etc.) podem ir direto na tabela, mas agrupadas num bloco seu com um comentário de uma linha.
- Testes: crie o SEU arquivo de teste novo em testes/ (copie o cabeçalho de testes/apoio_itens.py para testes só de ficha, ou de testes/subclasses_mesa.py) e ponha o nome no grupo 4 de testes/grupo.sh (no fim da lista do grupo 4).
- Funções da mesa (mod/mesa) chamadas da ficha precisam de ponte em src/app/20-mesa/000-ponte.js; ações novas (data-a) de módulo entram na lista de 000-ponte da pasta. Veja como as existentes fazem.

Padrões já existentes para reaproveitar (grep): temSubclasse(f, classe, chave, nivel2014, nivel2024) e recursoPorNome em 40-ficha/192; botoesDaSubclasseNoRecurso, reacoesDaSubclasse, danoDaSubclasseNaMagia em 198; danosExtras (081) para dano extra com liga/desliga; extrasDoAtaque; pedeSalvaguarda; pedeCondicoes(ids, conds, nome, molde) com chaves de efeito (aa, ac, sm, ca, vel, vel0, da, ds, tk, tp, res, imu, emp/mt, n/q/anc para duração); aliadosPerto(m); aplicaDanoDe(src, alvo, valor, tipo, nome, cura); comecaTeleporte; avisaNaMesa/mostraAviso; vantagemNoAtaque/vantagemNoTeste; reacaoFicha (opções {n,d,fx,res,mag,cast,apos}); MAGIAS_DE_INVOCAR; MAGIA_DE_NOVO; EFEITO_MAGIA/MAGIAS_COM_ESCOLHA; EFEITOS_DAS_ZONAS/AREA_FIX.
- CUIDADO: subclasseDe tira o prefixo do livro (phb14_, xge14_, tce14_...), então chaves repetidas entre livros colidem (ex.: 'cavaleiro'). Quando houver colisão, confira a chave crua em f.classes[].sk (ver ehCavaleiroArcano em 192).

Antes de cada característica, confirme no código que ela REALMENTE falta (o levantamento pode ter falso positivo). Automatize o efeito de combate; quando a regra depende de decisão humana, faça o que dá e avise na mesa. Não invente regra: use o texto do catálogo do site e o SRD (src/catalogos/srd52.js) como referência.

Verificação obrigatória antes de cada commit:
  npm i --no-save acorn eslint @eslint/js globals prettier@3 (uma vez)
  npx prettier --write <arquivos js mexidos>
  node testes/sintaxe.js && node testes/ordem.js && node testes/modulos.js && node testes/medidas.js && node testes/lint.js
  node ferramentas/montar.js && python3 testes/<seu teste>.py && python3 testes/subclasses_mesa.py
  (pip install playwright && playwright install chromium se faltar). Todo emoji novo na interface precisa existir em ferramentas/icones.py (use os que já existem: ✨ ⚔ 🛡 🌀 🔥 🎲 ⚡ 👻 🌿).
Commits pequenos em português. No fim: `git push -u origin <seu-branch>` (não gasta publicação) e responda com: lista do que fez (característica · onde), o que conferiu que já existia, o que ficou de fora e por quê, e o nome do branch. Trabalhe até terminar o bloco inteiro ou por no máximo ~60 minutos; priorize o que mais aparece em jogo.
