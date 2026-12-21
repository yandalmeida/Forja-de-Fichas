# Registro de sessões até 21/12/2026 (mais novo primeiro)

Daqui em diante cada sessão grava um arquivo próprio nesta pasta (ver CLAUDE.md). Este fica como está.

- 2026-12-21 — Versão 2026.12.23-d (organização, leva 2): `src/estilo/10-base/` em 8 arquivos; `act` nasce em `10-nucleo/005-act.js` e cada área tem `900-acoes.js`
  (corte feito por script com acorn, votando pela pasta dos `data-a`; ficam em 60-acoes as chaves repetidas, não-funções e as que outro arquivo muda); Cyberpunk
  carrega só `tokarte` (`dadosUm` guarda cada URL; teste em `construcao.py`); `cyberpunk_mesa!` tenta de novo no grupo 1.

- 2026-12-21 — Código dividido em `src/` (sem versão nova: nada muda para o jogador). `ferramentas/montar.js` (src → index.html, também usado por
  `construir.js` e `testes/sintaxe.js`, que agora aponta arquivo e linha), `ferramentas/dividir.js` (index.html antigo → src, confere ida e volta),
  `index.html` no `.gitignore`, `grupo.sh` monta antes dos testes, geradores (`cpr/gera.py`, `cpr/inimigos.py`, `icones.py`) gravam em `src/`, `src/README.md`, `package.json`.

- 2026-12-21 — Versão 2026.12.23-c: fundos da ficha cpr refeitos (`CP_FUNDOS`: grade padrão, chuva, cidade (SVG de skyline em data URI), circuito, crt, hex, liso; os antigos neon/corp/sangue caem na grade);
  PM: `act.cpPmTira` (registra valor negativo 'PM tirados').

- 2026-12-21 — Versão 2026.12.23-b: segunda leva da repaginada. `CDEF` (combate|Pontos de Vida, geral|Atributos) recolhidos por padrão quando `largo()` (≥1180), `CABRE` guarda os abertos à mão, `cardRes` põe resumo `.cres` no título;
  Geral em uma coluna (`.cols1`, `display:contents`, perícias em 2 colunas; `equilibra` ignora `.cols1`); Características: `f.semDesc!==false` = resumo de 1 linha (toque no texto abre), busca `#ft-q`/`ftFiltra`;
  Magias: `#mg-q` + chips `mgk` (`MGF`, `mgFiltra`).

- 2026-12-21 — Versão 2026.12.23-a: ficha repaginada (pedido do dono). `fladoHTML` (barra lateral: PV + `act.flhp` via `HPV_OV`/`hpvLe`, números, atributos/salv., recursos, descansos) entra em
  `.flay>.flado` + `.flmain` no fim do `renderFicha` (não no painel rápido da mesa); ≥1180px fica fixa e esconde `.stats`; menor: botão ☰ Resumo (`act.flabre`, modal re-renderizado);
  cartões recolhem pelo título (`cardsMin`, `CMIN` em localStorage `forja.cardMin`); textos de ajuda com classe `.dica`, visíveis com `PF.dicas` (`act.dicas`, classe `dicas` no html).
  Seletores `#v-ficha>.tabs` também valem para `#v-ficha .flmain>.tabs`.

- 2026-12-21 — Versão 2026.12.22-z: pastas na Oficina (pedido do dono). `h.pasta` = caminho 'Grupo/Pasta' em cada criação; pastas vazias em `PF.ofP[tipo]` (vão para a conta com o perfil);
  `ofPastas`, `ofArvoreHTML`/`ofPastaHTML`/`ofCardHTML`, `ofMove`, arrastar e soltar (`data-ofid`/`data-ofdrop`), fechadas em `localStorage forja.ofFecha`; ações `ofpto/ofpnova/ofpren/ofpdel/ofmover`;
  filtro `#tk-mp` (`tkMonFiltra`) nos monstros da mesa. Teste `testes/pastas.py` (grupo 3). Próxima versão depois de -z: subir a data (2026.12.23-a).

- 2026-12-21 — Versão 2026.12.22-y: Loja do inventário (pedido do dono; pausa no pente fino das classes). Bloco `LOJA DO INVENTÁRIO` antes de `addItem`: preços `LJ_WP/LJ_AR/LJ_EQ/LJ_RAR`,
  `ljItens` (WP, ARM, escudo, TL.I), estado `LJ` (cat, q, rar, cesta, pagar, ab), `ljHTML/ljGradeHTML/ljCestaHTML`, `ljPaga` (troco PO/PP/PC), `ljLeva`; ações `ljabre/ljcat/ljrar/ljadd/ljq/ljdel/ljpag/ljver/ljok`;
  CSS `.loja`/`.lj-*`; teste `testes/loja.py` (grupo 4). Próximo, quando o dono pedir: voltar ao pente fino (subclasses e magias).

- 2026-12-21 — Versão 2026.12.22-x: Metamagia (`METAL()` lê ESC.G metamagia, `META_CUSTO`, `metaHTML` no castMenu, `act.metasel`, `metaGasta` no `docast`; Acelerada troca `CB.mag.g.tp` para 'bo');
  Fonte de Magia (`act.fonte/fonteOk`; espaço criado = `f.slots[lv]` negativo, some no descanso longo). Falta da auditoria: Intervenção Divina, Crítico Brutal, Sentido Divino.

- 2026-12-21 — Versão 2026.12.22-w: Inspiração de Bardo (`act.bidar` → efeito `bi` no aliado via `condPede`; `biMeu`/`INSP_ULT`/`act.biusa` no `show` de d20);
  Marca do Caçador presa ao alvo (`f.marcaAlvo` em `dxtog`, filtro em `xtraDe`); Golpe Ardiloso (`ardil` em `ecoClasse`, `act.ardil`). Faltam Metamagia/Fonte de Magia, Intervenção Divina.

- 2026-12-21 — Versão 2026.12.22-v: Maestria em Armas na mesa (`mstDe` no `act.atk` como `extra.mst`; `mstAplica` no `depois` do ataque: svPedir/condPede;
  efeito novo `vx` = vantagem só para `src`, copiado em `efMonta`; `empurra(t,sid,mt)`); `ecoClasseHTML`/`ecoClasse` (mira, paci, vento) no painel do turno;
  Feitiçaria Inata (`f.inataOn`, `act.inata`, `spStats` dc+1 e `adv`). Faltam: Inspiração de Bardo para aliado, Metamagia/Fonte de Magia, Marca no alvo, Golpe Ardiloso, Intervenção Divina.

- 2026-12-21 — Versão 2026.12.22-u: Fúria com `liga:'furia'`, `descuid` no DMGX; `RES_USA` (botão de dado que gasta e aplica: `folego` cura, `incans` temp);
  `act.atordoar` (foco/ki, svPedir CON); `recDe`/`act.recupera/recuperaOk` (recup, Recuperação Natural, astucia). Auditoria das 12 classes por agente: próximas lacunas =
  Maestria em Armas na mesa, Inspiração de Bardo para aliado, Metamagia + Fonte de Magia, Marca do Caçador presa ao alvo + Inimigo Favorito no RES_MAG,
  Golpe Ardiloso/Mira Firme, Intervenção Divina, Feitiçaria Inata, Defesa Paciente/Passo do Vento, Crítico Brutal, Sentido Divino.

- 2026-12-21 — Versão 2026.12.22-t: rodada de automação de classes do D&D (pedido do dono: uma classe por rodada). Clérigo: `act.centelha/centelhaV/expulsar`
  (botões no recurso `canal_c`). Druida: `formaentrar` gasta `res.forma`, CA da fera em `calc`, `formaTok` (via `tfToken`), PV da fera de 2014 em `danoNaFicha`/`mpInfo`.

- 2026-12-21 — Versão 2026.12.22-s: revisão da mesa cpr por agente verificador: `pede` quando o atacante não vê a ficha (privada) e `cpDefPrompt` decide REF<8;
  área/supressão filtram `oculto` e andar; PNJ guarda `dados.crit` (`cpPnjMod` e `cpDefDe` usam `cpCritMods`; `act.cpPnjCura`); `montPainel` vazio no cpr.

- 2026-12-21 — Versão 2026.12.22-r: tipo do corcel 2024 (`COR_T`, `corcelTipoHTML`, `act.corceltipo`, `corcelCria(f,lv,tipo)`; dados `corTipo/corLv/corAtk/corCd/corUso/voo/aqr`);
  ação bônus do corcel (`corcelHTML` no `montPainel`, `corcelAcao`, `corcelFey` com `MP.feyStep`), descanso longo zera `corUso`. Falta o Vínculo Vital (cura de magia no paladino passar ao corcel).

- 2026-12-21 — Versão 2026.12.22-q: `mpErrTab` ignora recusa da RLS (antes um insert recusado em `sessao_tokens` ligava `MP.off` e o mapa mostrava "não ativado");
  `mpNovoTok` só manda `oculto` do mestre; `sesPuxaMembros` grava `pvPub` se faltar. Montado: arrastar o cavaleiro move a montaria (`MP.drag.o`).

- 2026-12-21 — Versão 2026.12.22-p: Abjurar Inimigos (`act.abjurar`, botão no recurso `canal_p` da aba Combate, `svPedir` SAB + amedrontado 1 min);
  Cura pelas Mãos tira condições a 5 pontos (`data-maosc`; Toque Restaurador no 14º de 2024); imagem própria do corcel (`f.tokImgCorcel`, `data-ftokc`, usada em `corcelCria`).

- 2026-12-21 — Versão 2026.12.22-o: paladino: Destruição Divina grátis (`RES_MAG`, `resLivre`, opção 'g' em `sitOpcoes`/`xtraDe`/`dxHTML`, `docast` k='res'),
  Cura pelas Mãos (`maosUsar`/`maosCura`); montaria (agente: `montDe/cavDe/montSync/montar/desmontar/montVigia/corcelCria`, `dados.mont` só no cavaleiro,
  `f.tokImgMont`, `testes/montaria.py` no grupo 4); PV de ficha privada (`pvPub`, migração `pv_publico`); "só a barra" no PNJ cpr.

- 2026-12-21 — Versão 2026.12.22-n: enquadramento do retrato (`f.fotoPos`, `fotoEst`/`fotoBgEst`/`fotoAjHTML`, `act.fotoaj`); `defItens(f)` (escudo/armadura mágica
  equipada no inventário vira defesa, roda em todo `migDef`/`norm`); aviso de tiro sem esquiva e de pedido de defesa bloqueado por janela (cpr).

- 2026-12-21 — Versão 2026.12.22-m: importador de PDF de D&D polido com 4 fichas reais (Jake, Dyffros, Bhaskara, Eldrin), um agente por ficha.

- 2026-12-21 — Versão 2026.12.22-l: `moErro` não desliga a mesa (MO.off) em recusa de RLS; tokens sem `will-change` (borravam no zoom);
  migração `2026-12-21_objs_cyberpunk.sql`; banco falso com RLS de objs; testes em 4 grupos paralelos (`testes/grupo.sh`).

- 2026-12-20 — Versão 2026.12.22-k: lesões críticas nas rolagens, habilidades do Solo, Estabilizar; correções dos disparos achadas pelo verificador.

- 2026-12-20 — Versão 2026.12.22-j: modos de disparo no Cyberpunk (fogo automático, supressão, cápsula expansiva, explosivos em área).

- 2026-12-20 — Versão 2026.12.22-i: inimigos prontos do livro na mesa de Cyberpunk, armas guardadas no PNJ, penalidade de ferimento do PNJ, etiqueta "ligado" legível.

- 2026-12-20 — Versão 2026.12.22-h: bônus próprio nas perícias do D&D (`f.skX={k:{a,b}}`, `skXTx`, quadro `atrtest` com `#skx-*`/`#skb-*`); combate cpr: defesa sem DV null, `cpDanoLe`/`cpDanoRolaTx`, Sorte (`#cpq-s`), Recarregar (`cpRecArma`, `ecoac` 'rec'), `morteVez`, quadrado de 2 m em `mpG` no cpr, visual novo (`.cpeco`, `.cpres`, `.cpalvo`, `.cpmcs`). Trabalho dividido com agentes (verificador, melhorias, design).

- 2026-12-20 — Versão 2026.12.22-g (patch de emergência): classe homebrew Acadêmico (The Scholar v4.5) no bloco `academico.js` (`window.ACAD`, pacote `sc`; buscas `sc_medico/politico/tatico`; manobras e descobertas como grupos `manAcad`/`descAcad` em `ESC.G`, filtradas por busca via `fx.sub` em `escOk`).

- 2026-12-20 — Versão 2026.12.22-f: ficha lateral de Cyberpunk na mesa, painel de turno próprio, PNJ com REF/Evasão/MOV/PB, mesa sem regras do D&D.
- 2026-12-20 — Versão 2026.12.22-e: combate automático no Cyberpunk (DV por alcance, esquiva, PB e desgaste, cabeça, lesões, Resistência à Morte).
- 2026-12-20 — Versão 2026.12.22-d: Almanaque de regras de Cyberpunk RED (na mesa e na aba Regras).
- 2026-12-20 — Versão 2026.12.22-c: mesa de Cyberpunk, etapa 1 (sessões por sistema, cartão, tokens, iniciativa, dano e cura).
- 2026-12-20 — Versão 2026.12.22-b: aba Cyberware em forma de esqueleto, como a folha; lado de cada peça; Borgware.
- 2026-12-20 — Versão 2026.12.22-a: importar PDF de Cyberpunk completo (folha brasileira e oficial em inglês), conferido com duas fichas reais.
- 2026-12-20 — Versões 2026.12.21-x, -y e -z: Neuroport grátis do kit, quickhacks por Interface, menu igual nos dois modos, criação legível;
  ganhar/perder Humanidade com confirmar, quickhacks na Oficina; rolagens com a conta inteira.
- 2026-12-20 — Versão 2026.12.21-w: Edgerunners Mission Kit como fonte opcional (armas, cyberware, itens, quickhacks, Humanidade, Fluxovida).
- 2026-12-20 — Versão 2026.12.21-v: importar ficha de Cyberpunk de PDF (campos ou texto, inglês ou português) e de JSON.
- 2026-12-20 — Versão 2026.12.21-u: Oficina de Cyberpunk (armas, armaduras, cyberware, equipamentos próprios).
- 2026-12-20 — Versão 2026.12.21-t: criação de Cyberpunk com resumo lateral, apelido e sortear nome.
- 2026-12-20 — Versão 2026.12.21-s: listas por papel na aba Papel (equipe, veículos, contatos…) e histórico de PM.
- 2026-12-20 — Versão 2026.12.21-r: aba Personagem no Cyberpunk (retrato, aparência) e visual por ficha (cor, contorno, fundo).
- 2026-12-20 — Versão 2026.12.21-q: aba Papel (Consciência de Combate do Solo, especialidades de Tech e Medtech, Interface, reforço), descrições das perícias.
- 2026-12-20 — Versão 2026.12.21-p: Cyberpunk bloqueia a mesa de D&D; busca de perícia na ficha; colunas de perícias equilibradas.
- 2026-12-20 — Versão 2026.12.21-o: criação de Cyberpunk redesenhada (passos com nome, cartões, Fluxovida em grupos, revisão).
- 2026-12-20 — Versão 2026.12.21-n: aba Combate na ficha de Cyberpunk (dano pela armadura, iniciativa, briga, lesões roladas).
- 2026-12-20 — Versão 2026.12.21-m: ficha de Cyberpunk em abas; perícias em colunas; cartões de arma e cyberware mais compactos.
- 2026-12-20 — Versão 2026.12.21-l: chuva neon na tela inicial do Cyberpunk, reação ao 10/1 do d10, pacotes dos papéis e cyberware
  do livro na criação e na ficha, lesões críticas completas; Tocar Instrumento deixou de ser ×2.
- 2026-12-19 — Versão 2026.12.21-k: Cyberpunk RED, etapa 1. Seletor de sistema na tela inicial, tema neon, fichas
  separadas por sistema, criação pelos três métodos, ficha jogável, Tomo. D&D intacto (suíte inteira passando).

- 2026-12-19 — Versão 2026.12.21-j: patrulheiro, ladino, feiticeiro, bruxo, mago e artífice de 2014 conferidos.
  Patrono Morto-Vivo reescrito; vários detalhes de regra corrigidos (ver novidades.json).
- 2026-12-19 — Versão 2026.12.21-i: paladinos de 2014 conferidos; só detalhes de texto.
- 2026-12-19 — Versão 2026.12.21-h: monges de 2014 conferidos, com as disciplinas elementais (Montanha Eterna era
  17º, Punho do Ar é salvaguarda).
- 2026-12-19 — Versão 2026.12.21-g: guerreiros de 2014 conferidos (Mestre de Batalha já tinha sido); Eco, Arqueiro
  Arcano e Cavalier com ajustes.
- 2026-12-19 — Versão 2026.12.21-f: os 7 círculos de druida de 2014 conferidos; só faltavam detalhes de texto.
- 2026-12-19 — Versão 2026.12.21-e: bardos e os 14 domínios de clérigo de 2014 conferidos no wikidot. Espíritos
  reescrito (tabela de contos, d6 do foco só no 6º, Sessão Espiritual com contador); ajustes em Glamour, Forja e Sepultura.
- 2026-12-19 — Conferido pelo conector do Supabase que todas as migrações de `banco/` estão aplicadas.
- 2026-12-19 — Criado este CLAUDE.md para manter a memória do projeto entre contas e sessões.
- 2026-12-16 a 2026-12-19 — Projeto construído em ~60 commits e 92 versões (veja `novidades.json` e `git log`
  para o detalhe): fichas, Oficina, mesa e combate automático, sons, diário, mapa com andares, Tomo das Brasas,
  conteúdo completo de 2024 e de 2014, importar PDF.
