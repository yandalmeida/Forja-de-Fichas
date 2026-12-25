# Quem está em qual frente

Este branch só guarda a marcação das frentes. O `vercel.json` daqui desliga a Vercel neste branch (sem ele, cada envio gastava uma publicação). Regras no CLAUDE.md, seção "Duas contas ao mesmo tempo".
Ao começar: troque `livre` por `<conta> · <branch> · <data hora>` e envie (`git push origin coordenacao`). Ao terminar: volte para `livre`.

| Frente | Situação |
|---|---|
| automacao-dnd | conta 1 junta os blocos dnd-* abaixo e publica. Divisão e regras: DND-BLOCOS.md (neste branch) |
| dnd-A-itens | conta 1 · claude/dnd-conta1 · 24/12 18:40 |
| dnd-B-talentos | conta 1 (agente) · claude/dnd-talentos · 24/12 18:45 |
| dnd-C-classes-altas | conta 1 (agente) · claude/dnd-classes-altas · 24/12 18:45 |
| dnd-D-magias | conta 1 (agente) · claude/dnd-magias-altas · 24/12 18:45 |
| dnd-E-sub14-a | conta 1 (agente) · claude/dnd-sub14-a · 24/12 18:45 |
| dnd-F-sub14-b | conta 1 (agente) · claude/dnd-sub14-b · 24/12 18:45 |
| dnd-G-artifice | publicado na 2026.12.27-q (conta 5, a pedido do dono), sem os blocos A a F. Conta 1: junte pelo `main`, não pelo claude/dnd-artifice; o seu 2026.12.27-p e a -q já existem no main (`versao.js --renumera`); em `it.desl`/`it.skv` fique com as suas linhas |
| dnd-H-homebrew-1 | conta 1 (agente) · claude/dnd-homebrew1 · 24/12 20:50 |
| dnd-I-homebrew-2 | conta 1 (agente) · claude/dnd-homebrew2 · 24/12 20:50 |
| dnd-J-warcraft | conta 1 (agente) · claude/dnd-warcraft · 24/12 20:50 |
| dnd-K-livros | pronto, partes 1 (já juntada) e 2 (claude/dnd-livros, em cima do dnd-conta1 230e133). Ao juntar com o main: `novidades/2026.12.27-p.json` existe nos dois (`versao.js --renumera`) |
| dnd-L-conferencia | conta 2 · claude/dnd-conferencia · 24/12 18:58 |
| conteudo-2014 | livre |
| cyberpunk | pausada (decisão do dono, 24/12): só revisão e regras opcionais, retomar depois do D&D. Último: 2026.12.26-l |
| ficha | conta 4 · claude/transformacao-ligada · 25/12 (transformação ligada; vai ao main com os blocos B e K) |
| importar-pdf | livre |
| organizacao | livre (publicado até 2026.12.27-e). Aviso às contas 2 e 3: `mod/mesa/900-acoes.js` e `mod/ficha/900-acoes.js` agora são 900 a 903, por assunto; a `999-ponte.js` não tem mais lista de nomes; rode também `node testes/modulos.js` |
| sw5e | conta 3 · claude/sw5e-expandido · 2026-12-24 18:50 (automação: classes e poderes) |
| hub | livre (ajustes publicados até 2026.12.26-m) |
| design | livre (publicado até 2026.12.27-j). CSS com escala de medidas: `docs/guia-visual.md` e `node testes/medidas.js` |
| modernizacao | livre |
