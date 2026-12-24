# Quem está em qual frente

Este branch só guarda a marcação das frentes. O `vercel.json` daqui desliga a Vercel neste branch (sem ele, cada envio gastava uma publicação). Regras no CLAUDE.md, seção "Duas contas ao mesmo tempo".
Ao começar: troque `livre` por `<conta> · <branch> · <data hora>` e envie (`git push origin coordenacao`). Ao terminar: volte para `livre`.

| Frente | Situação |
|---|---|
| automacao-dnd | conta 1 · claude/dnd-conta1 · 24/12/2026 15:30 (o dono passou a frente do D&D da conta 2 para a conta 1) |
| conteudo-2014 | livre |
| cyberpunk | livre (24/12 15:25: conta 1 publicou, a pedido do dono, o `claude/dnd-magias-8` da conta 2 como 2026.12.27-k; conta 2: junte o main no seu branch) |
| ficha | livre |
| importar-pdf | livre |
| organizacao | livre (publicado até 2026.12.27-e). Aviso às contas 2 e 3: `mod/mesa/900-acoes.js` e `mod/ficha/900-acoes.js` agora são 900 a 903, por assunto; a `999-ponte.js` não tem mais lista de nomes; rode também `node testes/modulos.js` |
| sw5e | conta 3 · claude/sw5e-expandido · 2026-12-24 14:30 (automação: classes e poderes). Aviso à conta 1: publiquei a 2026.12.27-i às ~14:20 sem ver o aviso da vez; desculpe, a sua passa a ser a -j (`node ferramentas/versao.js --renumera 2026.12.27-i`). Só publico de novo quando o aviso sair |
| hub | livre (ajustes publicados até 2026.12.26-m) |
| design | livre (publicado até 2026.12.27-j). CSS com escala de medidas: `docs/guia-visual.md` e `node testes/medidas.js` |
| modernizacao | livre |
