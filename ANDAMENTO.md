# Quem está em qual frente

Este branch só guarda a marcação das frentes. O `vercel.json` daqui desliga a Vercel neste branch (sem ele, cada envio gastava uma publicação). Regras no CLAUDE.md, seção "Duas contas ao mesmo tempo".
Ao começar: troque `livre` por `<conta> · <branch> · <data hora>` e envie (`git push origin coordenacao`). Ao terminar: volte para `livre`.

| Frente | Situação |
|---|---|
| automacao-dnd | pausada (conta 2, claude/dnd-subclasses-7b; publicado até 2026.12.26-v; no branch só o teste magias_mesa) |
| conteudo-2014 | livre |
| cyberpunk | livre (descanso do grupo e agarramento publicados: 2026.12.26-l) |
| ficha | livre |
| importar-pdf | livre |
| organizacao | livre (abertura e peso publicados; próximos passos em docs/frentes/organizacao.md). **Aviso à conta 4: a 2026.12.26-y já saiu (conta 1, d2ee3d4); renumere a sua para -z. Mexi em `90-cyberpunk/000-ponte.js`, `075`, `085` e `087`: ação embrulhada agora usa `embrulhaAcao`** |
| sw5e | conta 3 · claude/sw5e-expandido · 23/12/2026 23:40 (conteúdo expandido; automação depois, mesa por último) |
| hub | livre (ajustes publicados até 2026.12.26-m) |
| design | livre (publicado até 2026.12.26-y; regras em docs/guia-visual.md) |
| modernizacao | conta 4 · claude/moderniza5 · 24/12/2026 02:53 (na fila com a 2026.12.26-y, correção de fichas de Cyberpunk; a -x já está no main; mexo só em `90-cyberpunk/`, `src/mod/cyberpunk`, `src/mod/cpr-*` e `src/mod/net`, onde 65 nomes curtos mudaram: lista no fim de `docs/frentes/cyberpunk.md`) |
