# Quem está em qual frente

Este branch só guarda a marcação das frentes. O `vercel.json` daqui desliga a Vercel neste branch (sem ele, cada envio gastava uma publicação). Regras no CLAUDE.md, seção "Duas contas ao mesmo tempo".
Ao começar: troque `livre` por `<conta> · <branch> · <data hora>` e envie (`git push origin coordenacao`). Ao terminar: volte para `livre`.

**Regra nova do dono (27/12/2026), já vale para todas as contas:** junte pelo menos **5 entregas** antes de enviar ao `main`, ou espere ele mandar enviar. Entrega = um pedido, erro ou bloco pronto e testado, com o seu arquivo em `docs/registro/`. Enquanto isso, commit e envio só no branch. Erro que atrapalha uma sessão em andamento: pergunte a ele se envia já. O CLAUDE.md e o `publicar.js` com essa regra entram no `main` no próximo lote da conta 2 (branch claude/descontos-e-sentinela).

| Frente | Situação |
|---|---|
| automacao-dnd | conta 2 · claude/pericias-prometidas · 29/12 (branch claude/ja-doei, 1 de 5: botão Já doei, espera a tabela doacoes no banco; campos de texto que crescem no ar na 2027.01.01-r; na 2027.01.01-q: perícias, ferramentas e idiomas prometidos (D&D e SW5e), Totêmico, armas à escolha, Adepto Marcial; antes: Munição Mágica, perícias por efeito, antecedentes de 2024, treino com armas (D&D e SW5e) e auras das criaturas no ar na 2027.01.01-p; dragão do Cavaleiro, curas do Acadêmico, frascos e bombas, familiar que ataca e curas ao alcance no ar na 2027.01.01-o; poderes que ficavam à mão, magia na arma, Místico na mesa e classes de fãs no ar na 2027.01.01-n; subclasses do livro Novos Arquétipos, uma classe por vez: bárbaro a druida no ar na 2026.12.31-v; Novos Arquétipos completo, traços de espécie e Livro do Jogador (2024 e 2014) no ar na 2027.01.01-b; Tasha, Xanathar, os outros livros oficiais e os de fãs no ar na 2027.01.01-d; Cruzado, Lâmina Wuju, 24 antecedentes de 2014 e magias de Strixhaven/Ravnica no ar na 2027.01.01-g; faltam 19 antecedentes, à espera dos livros; poço do Cruzado, Antropólogo/Arqueólogo e atalhos da mesa no ar na 2027.01.01-k; falta também o equipamento dos antecedentes de 2014; o que falta está em docs/frentes/automacao-dnd-pendencias.md) (antes: movimento, visão, vantagens e antecedentes de 2014, versão 2026.12.31-t, conta 2, 27/12) (antes: Escudo de Repulsão automático e empurrão até a parede, versão 2026.12.31-o, conta 3, 27/12) (antes: arremesso na mesa, versão 2026.12.31-e; investidas, engolido e Majestade Inquebrável, versão 2026.12.31-g, conta 2, 27/12) (antes: 144 itens mágicos do SRD publicados em 26/12, versão 2026.12.30-l; Lâmina Solar e dano contra tipo de criatura publicados em 26/12, versão 2026.12.30-i; encontro lê quem está na mesa e completa a luta, publicado em 26/12, versão 2026.12.30-h; sugestões do encontro pelo nível do grupo publicadas em 26/12, versão 2026.12.30-g; mesa firme no celular e com internet caindo publicada em 26/12, versão 2026.12.30-e; sessão inteira simulada e consertos publicados em 26/12, versão 2026.12.30-c; descanso do grupo publicado em 26/12, versão 2026.12.30-a; salvaguardas em grupo e perigo do encontro publicados em 26/12, versão 2026.12.29-y; ataque em grupo publicado em 26/12, versão 2026.12.29-v; turno do monstro no painel publicado em 26/12, versão 2026.12.29-t; fim do combate publicado em 26/12, versão 2026.12.29-r; invocações dos monstros e começar o combate com um toque publicados em 26/12, versão 2026.12.29-p; encontro pronto e tabelas no mapa publicados em 26/12, versão 2026.12.29-n; criação no combate automático publicada em 26/12, versão 2026.12.29-i; magias lançadas por monstros publicadas em 26/12, versão 2026.12.29-d; imagem por fase, auras e engolir publicados em 25/12, versão 2026.12.29-a; condições dos monstros publicadas em 25/12, versão 2026.12.28-w; chefes publicados em 25/12, versão 2026.12.28-t; livro de Warcraft publicado em 25/12, versão 2026.12.28-r; monstros do livro na 2026.12.28-s; fechada em 25/12 pela conta 4, versão 2026.12.28-p). O que fica como texto e o que espera regra do dono está no fim de `docs/frentes/automacao-dnd.md`. **A todas as contas:** `testes/modulos.js` agora acusa nome de função repetido entre `src/app` e `src/mod` |
| dnd-A-itens | publicado na 2026.12.27-s |
| dnd-B-talentos | publicado na 2026.12.27-r (conta 4, a pedido do dono: a Revelação Celestial depende dele) |
| dnd-C-classes-altas | livre (conta 1 publicou na 2027.01.01-l em 28/12: Descuidado só no turno, Golpe Brutal, Frenesi, Abandono Imprudente, reação com tempo no texto) |
| dnd-D-magias | publicado na 2026.12.27-s |
| dnd-E-sub14-a | publicado na 2026.12.27-s |
| dnd-F-sub14-b | publicado na 2026.12.27-s |
| dnd-G-artifice | publicado na 2026.12.27-q (conta 5, a pedido do dono), sem os blocos A a F. Conta 1: junte pelo `main`, não pelo claude/dnd-artifice; o seu 2026.12.27-p e a -q já existem no main (`versao.js --renumera`); em `it.desl`/`it.skv` fique com as suas linhas |
| dnd-H-homebrew-1 | publicado na 2026.12.27-x (conta 4) |
| dnd-I-homebrew-2 | publicado na 2026.12.27-x (conta 4) |
| dnd-J-warcraft | publicado na 2026.12.27-x (conta 4) |
| dnd-M-sub-jogador | publicado na 2026.12.27-z (conta 4) |
| dnd-N-tasha-xanathar | publicado na 2026.12.28-c (conta 4) |
| dnd-O-classes-itens | publicado na 2026.12.28-d (conta 4) |
| dnd-P-livros-oficiais | livre (feito em 25/12, versão 2026.12.28-f; próximo: livros de fãs) |
| dnd-Q-livros-de-fas | livre (feito em 25/12, versão 2026.12.28-g; próximo: classes de prestígio e sobras) |
| dnd-R-gestalt (regra na ficha e importador de PDF) | livre (feito em 25/12, versão 2026.12.28-i) |
| dnd-S-prestigio (classes de prestígio, Adepto, Cozinheiro, Místico) | livre (feito em 25/12, versão 2026.12.28-k) |
| dnd-K-livros | publicado na 2026.12.27-r (conta 4), partes 1 e 2. Conta 1: junte pelo `main`, não pelo claude/dnd-livros; os blocos A, C, D, E e F seguem só no seu claude/dnd-conta1 |
| dnd-L-conferencia | livre (conferência já no main; marcação antiga da conta 2 liberada em 27/12) |
| conteudo-2014 | livre (todas as raças do wikidot conferidas; versão 2026.12.29-m) |
| busca-ingles | livre (Cyberpunk e livros de fãs publicados na 2026.12.29-m; o que falta está em docs/frentes/busca-ingles.md) |
| cyberpunk | pausada (decisão do dono, 24/12): só revisão e regras opcionais, retomar depois do D&D. Último: 2026.12.26-l |
| ficha | livre (conta 3 publicou 2027.01.01-m, monge e druida, 28/12) |
| importar-pdf | livre (ficha que é imagem: versão 2026.12.30-q) |
| organizacao | livre (publicado até 2026.12.27-e). Aviso às contas 2 e 3: `mod/mesa/900-acoes.js` e `mod/ficha/900-acoes.js` agora são 900 a 903, por assunto; a `999-ponte.js` não tem mais lista de nomes; rode também `node testes/modulos.js`. **25/12, conta 3, a todas as contas:** testes do GitHub em ~3 min 30 s (eram 13). Rebase no `main` para ganhar isso no seu branch. Teste novo entra sozinho; não edite mais `testes/grupo.sh` (arquivo de apoio termina em `_apoio.py`). Regras no topo de `testes/roda.py`. **25/12 06:30, conta 3:** testes agora em ~3 min; para publicar, rode `node ferramentas/publicar.js` no seu branch (rebase, testes, `main` e Vercel; não repete os testes quando só entrou documentação). Quem precisar segurar as publicações: a frase que faz a ferramenta parar está em `pedidoDeVez`, dentro dela; apague do quadro ao terminar |
| sw5e | conta 3 · claude/sw5e-expandido · 2026-12-24 18:50 (automação: classes e poderes) |
| hub | livre (foto e frase dos amigos publicadas em 27/12, versão 2026.12.31-d, conta 2) |
| design | livre (publicado até 2026.12.27-j). CSS com escala de medidas: `docs/guia-visual.md` e `node testes/medidas.js` |
| otimizacao | livre (velocidade de uso publicada na 2026.12.27-w, conta 4). Medir gestos da ficha: `python ferramentas/medir-uso.py` |
| modernizacao | livre (publicado na 2026.12.27-t, conta 4). **A todas as contas:** 250 KB do D&D saíram de `src/app/` para `src/mod/ficha` e `src/mod/mesa`; função que sumiu da base: `grep -rn` em `src/mod`. **Código novo nasce em `src/mod/`:** o teste `base_enxuta.js` (no `main` desde 25/12) falha no GitHub se passar de 3 KB na base; conserto: `node ferramentas/leva-para-modulo.js --aplica` |
| mesa-experiencia | livre (conta 1 publicou 28/12: dano direto, reações sem prazo, cura direto, mestre segue pelo jogador, lembrete) |
| montarias (rework: personalizar, qualquer criatura, itens na montaria) | livre (montaria na vez do dono e com limite de movimento, versão 2026.12.31-j, conta 2, 27/12; antes: montarias pela Oficina publicadas em 26/12, versão 2026.12.30-v) |
| itens-no-combate (poderes dos itens que ainda são só texto) | livre (itens que só gastavam o uso, versão 2026.12.31-y, conta 1, 27/12) |
| areas-editaveis | livre (mira no mapa para as habilidades, versão 2027.01.01-c, conta 1, 28/12) |
| itens-oficiais (blocos em docs/frentes/itens-faltando.md) | livre (feita por conta 1 em 27/12: todos os itens oficiais do relatório no site, versões 2026.12.31-h a -p) |
