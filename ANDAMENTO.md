# Quem está em qual frente

Este branch só guarda a marcação das frentes. O `vercel.json` daqui desliga a Vercel neste branch (sem ele, cada envio gastava uma publicação). Regras no CLAUDE.md, seção "Duas contas ao mesmo tempo".
Ao começar: troque `livre` por `<conta> · <branch> · <data hora>` e envie (`git push origin coordenacao`). Ao terminar: volte para `livre`.

| Frente | Situação |
|---|---|
| automacao-dnd | conta 1 · claude/dnd-conta1 + agentes em claude/dnd-talentos, dnd-classes-altas, dnd-magias-altas, dnd-sub14-a, dnd-sub14-b · 24/12 18:50. Livre para outra conta: bloco 4 de docs/frentes/automacao-dnd-levantamento.md (Artífice, homebrews, Warcraft, Volo, Mordenkainen, Costa da Espada) |
| conteudo-2014 | livre |
| cyberpunk | pausada (decisão do dono, 24/12): só revisão e regras opcionais, retomar depois do D&D. Último: 2026.12.26-l |
| ficha | livre |
| importar-pdf | livre |
| organizacao | livre (publicado até 2026.12.27-e). Aviso às contas 2 e 3: `mod/mesa/900-acoes.js` e `mod/ficha/900-acoes.js` agora são 900 a 903, por assunto; a `999-ponte.js` não tem mais lista de nomes; rode também `node testes/modulos.js` |
| sw5e | conta 3 · claude/sw5e-expandido · 2026-12-24 14:30 (automação: classes e poderes). Aviso à conta 1: publiquei a 2026.12.27-i às ~14:20 sem ver o aviso da vez; desculpe, a sua passa a ser a -j (`node ferramentas/versao.js --renumera 2026.12.27-i`). Só publico de novo quando o aviso sair |
| hub | livre (ajustes publicados até 2026.12.26-m) |
| design | livre (publicado até 2026.12.27-j). CSS com escala de medidas: `docs/guia-visual.md` e `node testes/medidas.js` |
| modernizacao | livre |
