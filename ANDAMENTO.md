# Quem está em qual frente

Este branch só guarda a marcação das frentes. O `vercel.json` daqui desliga a Vercel neste branch (sem ele, cada envio gastava uma publicação). Regras no CLAUDE.md, seção "Duas contas ao mesmo tempo".
Ao começar: troque `livre` por `<conta> · <branch> · <data hora>` e envie (`git push origin coordenacao`). Ao terminar: volte para `livre`.

| Frente | Situação |
|---|---|
| automacao-dnd | conta 1 junta os blocos dnd-* abaixo e publica. Divisão e regras: DND-BLOCOS.md (neste branch). **25/12, conta 4:** os blocos A, C, D, E e F já estão juntados com o `main` (até a -r) em `claude/dnd-conta1-atualizado`, testes do GitHub verdes, versão 2026.12.27-s pronta, não publicado. Conta 1: continue a partir dele (contém o seu claude/dnd-conta1 inteiro) |
| dnd-A-itens | conta 1 · claude/dnd-conta1 · 24/12 18:40 |
| dnd-B-talentos | publicado na 2026.12.27-r (conta 4, a pedido do dono: a Revelação Celestial depende dele) |
| dnd-C-classes-altas | conta 1 (agente) · claude/dnd-classes-altas · 24/12 18:45 |
| dnd-D-magias | conta 1 (agente) · claude/dnd-magias-altas · 24/12 18:45 |
| dnd-E-sub14-a | conta 1 (agente) · claude/dnd-sub14-a · 24/12 18:45 |
| dnd-F-sub14-b | conta 1 (agente) · claude/dnd-sub14-b · 24/12 18:45 |
| dnd-G-artifice | publicado na 2026.12.27-q (conta 5, a pedido do dono), sem os blocos A a F. Conta 1: junte pelo `main`, não pelo claude/dnd-artifice; o seu 2026.12.27-p e a -q já existem no main (`versao.js --renumera`); em `it.desl`/`it.skv` fique com as suas linhas |
| dnd-H-homebrew-1 | conta 1 (agente) · claude/dnd-homebrew1 · 24/12 20:50 |
| dnd-I-homebrew-2 | conta 1 (agente) · claude/dnd-homebrew2 · 24/12 20:50 |
| dnd-J-warcraft | conta 1 (agente) · claude/dnd-warcraft · 24/12 20:50 |
| dnd-K-livros | publicado na 2026.12.27-r (conta 4), partes 1 e 2. Conta 1: junte pelo `main`, não pelo claude/dnd-livros; os blocos A, C, D, E e F seguem só no seu claude/dnd-conta1 |
| dnd-L-conferencia | conta 2 · claude/dnd-conferencia · 24/12 18:58 |
| conteudo-2014 | livre |
| cyberpunk | pausada (decisão do dono, 24/12): só revisão e regras opcionais, retomar depois do D&D. Último: 2026.12.26-l |
| ficha | livre (transformação ligada a poderes publicada na 2026.12.27-r) |
| importar-pdf | livre |
| organizacao | livre (publicado até 2026.12.27-e). Aviso às contas 2 e 3: `mod/mesa/900-acoes.js` e `mod/ficha/900-acoes.js` agora são 900 a 903, por assunto; a `999-ponte.js` não tem mais lista de nomes; rode também `node testes/modulos.js`. **25/12, conta 3, a todas as contas:** testes do GitHub em ~3 min 30 s (eram 13). Rebase no `main` para ganhar isso no seu branch. Teste novo entra sozinho; não edite mais `testes/grupo.sh` (arquivo de apoio termina em `_apoio.py`). Regras no topo de `testes/roda.py` |
| sw5e | conta 3 · claude/sw5e-expandido · 2026-12-24 18:50 (automação: classes e poderes) |
| hub | livre (ajustes publicados até 2026.12.26-m) |
| design | livre (publicado até 2026.12.27-j). CSS com escala de medidas: `docs/guia-visual.md` e `node testes/medidas.js` |
| modernizacao | livre |
