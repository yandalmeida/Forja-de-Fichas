# Frente: Cyberpunk RED (ficha, criação, Oficina, importar, mesa e combate)

Em andamento: ninguém

- **Cyberpunk RED, etapa 1 (ficha) entregue e completada com o livro** (2026.12.21-l): pacotes de perícias, armas, equipamento,
roupas e cyberware dos 10 papéis (Ratos de Rua e Edgerunners) em `ferramentas/cpr/pacotes.py`, catálogo de cyberware (`CPR.CYBER`),
lesões críticas completas 2d6 com reparo e tratamento. Conferidos no livro: 86 pontos de perícia e custos de PM (nível × 20, ×2
dobra; Habilidade do Papel × 60). "Tocar Instrumento" não é ×2 (estava errado). O livro todo está em texto em
`/home/claude/livro/core.txt` só na sessão que o recebeu; peça os PDFs ao dono se precisar de novo (o do Drive passa de 10 MB).
Fundo animado do modo (`CF`, `iniciaChuvaNeon`, chuva neon em `#cpfundo`) e reação ao d10 (`eventoDaChuvaNeon`, `body[data-d10]`).
**Pedido do dono (20/12): arrumar o visual em 3 etapas.** 1) ✅ ficha em abas (`CP_ABAS`, `abaDoCyberpunk`, `cpAbaHTML`) e perícias em
colunas sem buracos (2026.12.21-m). 2) ✅ aba Combate (`cpCombateHTML`, `cpRecebe` com armadura/cabeça/arma branca, `cpCritRola`,
`cpIni`, `cpBrigaDano`) (2026.12.21-n). 3) ✅ criação mais limpa: passos com nome (`.cpstep`, `cwIr`), cartões de método/papel,
Fluxovida em grupos, revisão completa (2026.12.21-o). As 3 etapas do pedido estão feitas.
**Segundo pedido (20/12), em 3 etapas:** 1) ✅ sessões bloqueadas no modo cpr (rota, botão "Voltar à mesa", chat), busca de
perícia (`CPB`, `cpBuscaAplica`), perícias em 3 colunas equilibradas (`cpColunas`) (2026.12.21-p). 2) ✅ aba do Papel (`cpPapelHTML`;
`CP_SOL`, `CP_ESP`, `CP_DROGAS`, `CP_FAIXAS`, `CP_PAPEL_REGRA`; dados em `f.cp.sol/esp/med/papelNt`), descrições (`CPB.desc`) (2026.12.21-q).
3) ✅ aba Personagem (`cpPersonagemHTML`, `f.cp.apar`, retrato em `f.foto`) e visual da ficha (`f.tema.cor/anel/cpf`, `CP_FUNDOS`,
`data-cpf` no `<html>`) (2026.12.21-r). As 3 etapas do segundo pedido estão feitas.
**Terceiro pedido (20/12):** polir ficha e criação inspirando-se no D&D, depois **Oficina e importar PDF de Cyberpunk**.
1) ✅ listas por papel (`CP_LISTA`, `f.cp.lista`) e histórico de PM (`f.cp.pmLog`, `cpPontosDeMelhoriaHTML`) (2026.12.21-s).
2) ✅ criação com resumo lateral (`.cpwres`), apelido e sortear nome (`cwNomeAle`) (2026.12.21-t). 3) ✅ Oficina de Cyberpunk
(`cpOficina`, `CPO_T`, criações em `HB` com tipo `cpr_arma/cpr_armd/cpr_cyber/cpr_item`, injetadas em `CPR.*` por `cpRegistraCriacoes`
com chave `hb_<id>`; `cpRegistraCriacoes` roda dentro de `registraCriacoes`, no carregamento: não use constantes da seção cpr nela) (2026.12.21-u). 4) ✅ importar PDF de Cyberpunk
(`cpPdfAbre`, `cpPdfEntende` com `CP_IMPORTA_AT`/`CP_IMPORTA_PERICIA`/`CP_IMPORTA_PAPEL` em inglês e português, tela `cpPdfTela`, `act.cpiCria`; JSON com
`sis:'cpr'` em `doimport`; teste `testes/cyberpunk_pdf.py`) (2026.12.21-v). As 4 etapas do terceiro pedido estão feitas.
**Fontes (livros) no Cyberpunk** (2026.12.21-w): `CPR.FONTES` (`core`, `cemk`), `CPR.SRC` marca chave → fonte; `f.cp.fontes`
(sempre com 'core'), `cw.fontes` na criação; `cpFok(fontes,k)` filtra catálogos. Conteúdo do Edgerunners Mission Kit em
`ferramentas/cpr/cemk.py` (armas, cyberware, itens em `CPR.ITENS0`, `QUICKHACKS`, `HUM_PERDA/GANHO`, `REL_CEMK`). Para um livro novo:
um arquivo como o cemk.py, a fonte em `FONTES` e as chaves em `SRC`. Na sua pasta do Drive só existem o livro básico e o kit.
**Quarto pedido (20/12), em 3 etapas:** 1) ✅ atalhos na mesma ordem nos dois modos; etiqueta EMK virou `.cpemk` (colidia com a
lista do pacote `.cpkit`); Neuroport grátis com o kit (`cw.neuro`, caixa no passo Equipamento, `cpCria` põe custo 0 e Hum. 0);
quickhacks trancados pelo nível de Interface (`cpNivelDoQuickhack`); `CP_KIT_PAPEL` com os ajustes dos papéis nos anos 2070 (2026.12.21-x).
2) ✅ quadro "Ganhar ou perder Humanidade" (`cpHumAj`, `cpHumZera`, saldo em `f.cp.humOutro`); quickhack na Oficina (tipo `cpr_qh`,
`dv`; `cpRegistraCriacoes` guarda a lista do livro em `CPR.QH0` e acrescenta `[nome ✦,dv,tx,'hb_id']`) (2026.12.21-y). 3) ✅ conta inteira da
rolagem (`cpConta(r,termos)` usada por `cpMostra`, `cpIni` e `cpDanoRola`) (2026.12.21-z).
**Importar PDF de Cyberpunk polido com duas fichas reais do dono** (2026.12.22-a): `cpPdfCampos(D)` lê pelos nomes dos campos a folha
preenchível brasileira (`CP_IMPORTA_PT_PERICIA`: NVL 1..72 na ordem da folha; cyberware por parte com DADOS 1..56; caixas "Caixa de seleção 1..8" = peça base;
equipamento 17..19 usa NOTAS EQUIPAMENTOS 19..21, e 17/18 são munição/dinheiro) e a oficial em inglês (`CP_IMPORTA_EN_PERICIA`: LVL<perícia>, LVL..LVL_8 = idiomas,
especialistas, ciências, instrumentos; nunca os campos Total). `cpiAcha` + `CPI_ALI` casam armas/armaduras/cyberware (nomes em inglês) com o catálogo;
Neuroport vale como Link Neural e entra com Hum. 0; Humanidade da folha vira o saldo `humOutro`; `cpImportaPapelFluxo` casa o parágrafo da Fluxovida do papel
com as tabelas frase a frase (só com folga). Avisos na conferência: `cpImportaAvisos`. Testes com folhas falsas de mesmos nomes em `testes/cyberpunk_pdf.py`.
**Aba Cyberware como a folha** (2026.12.22-b): `CP_SLOTS` (id, título, parte, lado, peça base), `cpCyberHTML` (4 colunas, esqueleto `cpEsqueleto`
no meio), `cpSlotDe`, `cpEhBase` (Neuroport vale como Link Neural), estado `CPY` (peça aberta, caixa adicionando), ações `cpCyAbre/cpCyNovo/cpCyBase`,
`select[data-cyadd]`. Peças têm `lado` ('esq'/'dir'/''); nova parte `Borgware`.
**Mesa de Cyberpunk** — desenho em `docs/superpowers/specs/2026-12-20-cyberpunk-mesa-design.md` (3 etapas). 1) ✅ mesa básica (2026.12.22-c):
`mesaEhCyberpunk(s)` (tema.sis==='cpr'); `mesaFichas` e a lista de mesas por sistema; `abreMesa`/`route` põem o site no sistema da mesa; `cpMesaCard`;
`fichaDoMembro` usa `cpCalcula` e põe o PB do corpo em `c.ca`; `cpIniciativaToken` (REF+1d10+Kerenzikov+Reação do Solo; PNJ usa `dados.ref`); `cpDanoNaFicha`;
escondidos no cpr: regras/almanaque, encontros, salvaguarda, SRD/HB, covil, concentração (`concentracaoMudou`) e `pedeSalvaguardaDeMorte`. Teste `testes/cyberpunk_mesa.py`.
Almanaque de Cyberpunk (2026.12.22-d): bloco `<script>/* almanaque_cpr.js */` com `window.ALMTX_CPR` (mesmo formato do almanaque.js); `almanaqueEhCyberpunk()` (modo cpr)
troca o texto em `leAlmanaque`, esconde 2024/2014; a aba Regras da mesa volta numa mesa de Cyberpunk.
2) ✅ combate automático (2026.12.22-e): `CP_DVT`/`CP_FAIXA` (tabela de DV por alcance), `CP_CC`, `CP_TIPO_K` + `cpArmaTipo`, `cpMetros` (quadrado = 2 m),
`cpJanelaDeAtaqueHTML`/`cpFazAtaque` (jogador: armas da ficha; mestre: PNJ selecionado com tipo/base/dano em `dados.atq/dano`), obj `cpa` (ataque) e `cpd`
(defesa, `-d` do defensor ou `-x` rolada pelo atacante após `CP_DEF_MS`=25 s), `cpDefPrompt`, `cpCombateResolve` (em moRender e moTick), `cpDanoMesa` →
`danoAplica(..., q={cp:{loc,meio,cr}})` → `cpDanoAtaqueFicha` / `cpDanoAtaqueToken` (`cpPassa`: PB, metade, desgaste, cabeça ×2; lesão com +5; mortal = lesão a cada
acerto). Resistência à Morte: `f.cp.morteN` (sobe a cada teste, zera com PV ≥ 1), `f.cp.morto`, `cpMorteVez` no começo do turno. Toast fica com `fica:true`.
Ajustes (2026.12.22-f), achados testando + auditoria da mesa: `cpDesenhaFicha` escreve no painel `#fichaRapB` quando aberto (FR) e os eventos cp usam
`:is(#v-ficha,#fichaRapB)`; `cabecalhoDaFichaRapida` com PV/PB; `cpEcoHTML` (Ação + Movimento MOV×2, Correr, Levantar), `deslocamentoDe` cpr, `pedeAcao` cpr, `cpGastaAtq` (CDT 2 =
dois ataques por ação); `cpatq` passa por `podeAgir` (combate ativo e na vez); guardas `mesaEhCyberpunk(SES)` em oaQuem/movReage/atkReage/desReage/conjReage/reacOpc/
auraPub/tokAuras/concMinha/zonaVigia; `inimeu` e `desfazerFicha0` com ramo cpr; painel do PNJ com `dados.ca/cab/ref/esq/mov`; config do combate filtrada.
3) Etapa 3 em levas. Leva 1 ✅ (2026.12.22-i): `window.CPR_INI` (bloco `cpr_inimigos.js` gerado por `ferramentas/cpr/inimigos.py` a partir de `inimigos.json`;
10 inimigos do livro, Oficial de Segurança com o −2 da armadura), chips no `mapaTokenJanelaHTML` (`act.cpInimigo`, `MP.tkIni`, `cpIniciativaDados`), armas no token
(`dados.armas`, `#cpq-w`, `act.cpPnjRec`), penalidade de ferimento do PNJ (`cpPnjMod`). Leva 2 ✅ (2026.12.22-j): `cpModos(a,tp)` (tags do catálogo/PNJ),
`#cpq-m`, `CP_DVA`/`cpDVA`, `cpArea`; `cpFazAtaque` com modo auto (perícia `automatica`, PNJ `dados.aut`, 10 balas, `arma.amax`), sup (sem alvo, publica
quem testa Concentração), exp (DV 13, vários alvos a 6 m) e área (5×5 quadrados em volta do alvo); grupo `d.g` com um dano só em `cpDanoMesa`.
Leva 3 ✅ (2026.12.22-k): `CP_CRITICO_EFEITO_VISUAL`/`cpCriticoModificadores` (lesões em `cpCalcula`: `c.lz`, `c.mod`, MOV; `semEsq` em `cpDefDe`), Solo `falha`
(`cpRolaDado(base,rnd,semImp)`), `defl` (`cpDanoAtaqueFicha`, `f.cp.deflR`), `fraco` (`cpDanoMesa`, `f.cp.fracoR`), `cpRodada()`; Estabilizar (`ecoac` 'estab').
Leva 4 ✅ (etapa 3 completa): **cobertura** = token com `dados.cob={m}`, `hp/max` (`045-cobertura-granadas.js`: `CP_COBERTURA_MAT`, `CP_COBERTURA_EXEMPLOS`, `cpCobEh`,
`cpCobEntre(src,t)` = cobertura viva colada no alvo e entre ele e quem ataca, ângulo ≤ 60°; `cpCoberturaDano`; modal `cpCoberturaJanelaHTML` no Novo token do mestre, `act.cpCobCria/cpCobPre`).
Tiro em quem está atrás vira tiro na cobertura (`cpFazAtaque`); explosão: `dados.cob={id,hp,n}` e `cpDanoGrupo` só fere se o dano ≥ PV da cobertura; supressão ignora quem está coberto;
aço não quebra no soco sem Cyberbraço/TCO 10 (`arma.forte`, `dados.tco`). **Granadas**: `CP_GRAN` (exp comum, ap, inc, bio, ven, sono, flash, gas, emp, fum), `f.cp.gran`, cartão `cpGranHTML`
na aba Combate, arremesso = tipo `arremesso` em `CP_DVT` (DES + Atletismo, 25 m) via `cpGranArmas` (índices −10…), `#cpq-g` no lança-granadas e no PNJ; `arma.efe` (efeito sem dano),
`arma.ap` (armadura −2, `cpPassa` devolve `abl` 1 ou 2); **desvio**: errou em área → ponto aleatório a até 2 quadrados (`cpPtQuad`), `dados.desv`, DV 0 (só esquiva salva).
**PNJ na Oficina**: tipo `cpr_pnj` (`CPO_NIV`, campos nivel/pv/pbc/pb/ref/mov/esq/aut, `armas` até 3), injetado em `CPR_INI` com chave `hb_<id>` por `cpRegistraCriacoes` (chip ✦ no Novo token).
Revisado por agente verificador (6 achados corrigidos). Falta: netrunning (programas, arquitetura da NET, ações de netrunner) e veículos.
**Mercado Noturno** (2026-12-21): `ferramentas/cpr/mercado.py` (lido pelo `gera.py`) gera `CPR.MERCADO` [k,nome,eb,cat,desc] e `CPR.MERCADO_CAT` (equipamento,
munição, acessórios, moda 10 estilos × 9 peças, drogas de rua, serviços, moradia/comida) e acrescenta 13 armas exóticas a `CPR.ARMAS` (`ARMAS_EX`; tipos em `CP_TIPO_K`).
Loja na aba Equipamento: `055-mercado-noturno.js` (`CMK` cesta, `mercadoItens`, `mercadoHTML` com as classes `.lj-*` da loja do D&D, `act.cmkAbre/cmkAdd/cmkQ/cmkOk`): desconta `f.cp.eb`
ou leva grátis; arma → `armas`, armadura → `armad` (corpo/cabeça; bodyweight nos dois), cyberware → `cyber` com Humanidade rolada (`mercadoHum`), granada → `gran`, resto → texto `equip`.
Falta do livro: programas de netrunning e veículos. Depois da mesa: netrunning e veículos.

**Netrunning na ficha** (leva B, 21/12): primeiro código do Cyberpunk como **módulo** (`src/mod/net/010-netrunning.js`, estilo novo).
Dados em `ferramentas/cpr/net.py` → `CPR.PROGS` [k,nome,classe,ATK,DEF,REZ,efeito,eb,dano,PER,VEL], `CPR.HW` [k,nome,espaços,eb,efeito], `CPR.DEMONIOS`.
`f.cp.deck={q,progs:[{k,rez,on}],hw:[k]}` (normalizado no `cpArrumaFicha`). Aba Papel do netrunner: `cpNetCaixa`/`cpNetPinta` (020) carregam `modulo('net')` e
desenham `netHTML(f)`: Habilidades de Interface com bônus dos boosters (Worm/Eraser/See Ya), Zap 1d6, chips de espaços (5/7/9, +1 bodyweight ou deck no braço),
Ações na NET (2/3/4/5) e Velocidade; programas com ligar/REZ/atacar/dano; hardware. Ações `act.net*` vivem no módulo. Mercado Noturno ganhou a categoria
"Programas e hardware" (`p:`/`h:` vão para o deck; comprar um cyberdeck preenche a qualidade).
**NET na mesa** (leva C, 21/12): `src/mod/net/020-net-na-mesa.js`. Arquitetura = objeto da mesa tipo `net` do mestre
(`dados={nome,dif,andares:[{t:'arquivo'|'senha'|'no'|'ice'|'vazio',dv,ice:[k],n}]}`), gerada por `gerarAndares(dif)` com as tabelas do livro (3d6 andares,
saguão 1d6 nos dois primeiros, tabela por dificuldade nos outros; um ramo só). Progresso de cada netrunner no **próprio token**: `dados.net={a,andar,vis,passou,arq,ctl,ice,fora}`
(sem migração no banco). Cartão "⚡ NET" na aba Mesa (`cpNetMesaCard`, `act.cpNetMesa` → `mesaAbre`); repinta pelo `cpCombateResolve` (`mesaRepinta`, só se mudou e não
apaga quem digita). Netrunner: conectar, descer (senha bloqueia), Backdoor/Eye-Dee/Control/Slide/Pathfinder (`act.netRoda`), corrida de Velocidade ao abrir andar com
Black ICE (`netDesce`, `iceAcerta`: dano no cérebro direto nos PV via `danoAplica`, Armor tira 4), atacar ICE com Sword/Banhammer/Zap (`netContraIce`), turno do ICE
(`netIceAtaca`). Mestre: nome, dificuldade, rolar andares, editar cada andar (tipo, DV ou ICE, nota), ver quem está em que andar.
**Falta do netrunning:** ramos da arquitetura, demônios e defesas (nós de controle ligados a torretas/drones no mapa), vírus, netrunner inimigo (PNJ).
**Veículos** (21/12): `ferramentas/cpr/veiculos.py` → `CPR.VEICULOS` [k,nome,tipo,PDE,assentos,MOV,vel.,eb,desc] e `CPR.MANOBRAS`; `src/app/90-cyberpunk/060-veiculos.js`
(estilo novo): `f.cp.veic=[{k,n,pde,max,nt}]`, cartão na aba Equipamento (`cpVeiculoHTML`: PDE, manobra REF + Dirigir/Pilotar contra DV, controle DV 10 se REF + perícia ≤ 9),
Mercado Noturno (categoria Veículos), token de veículo no Novo token (`cpVeiculoJanelaHTML`: `dados.veic`, `cob:{m:'aco'}`, hp/max = PDE: serve de cobertura, não esquiva),
ponto fraco = tiro mirado dobra o dano (`cpCoberturaDano`), batida 6d6 em todos e lesão crítica (`cpVeiculoBater`, botão no ataque de um veículo do mestre).
**Token de Cyberpunk** (21/12, pedido do dono): `src/app/90-cyberpunk/065-token-cyberpunk.js` (estilo novo). Mesmo modelo do token do D&D (`f.tokImg`,
`f.tokAnel{e,w,g,c2}`, cor em `f.tema.anel`), então a mesa já desenha igual; molduras próprias `CP_MOLDURAS` (neon, hex, hud, circuito, glitch, cromo, scan,
solido, sem) viram as classes `.tkr.an-<estilo>` (estilo injetado pelo script). Editor `cpTokenEditorHTML`/`cpTokenAbre` (moldura neon por padrão) na Oficina de Cyberpunk
(aba Tokens, `CPO.t==='cpr_tok'`, `cpTokenListaHTML`) e no botão "Estilizar token" da aba Personagem; reaproveita `ftokan`/`ftokrm`/`data-ftok`/`data-ftokcor*`,
e `mudaTokenDaFicha` (50-oficina) repinta `#cpTokEd`.
Leva 2 do token (22/12): etapas de vida (`cpTokenVidaHTML`, atalhos `act.cpTokEtapa` 50% e 1%; `tokenPvEstilo` usa `cpCalcula` em ficha de Cyberpunk), tamanho no mapa
(`data-ftoktam`) e imagem "dirigindo" (`f.tokImgMont`, `cpTokenVeiculoHTML`). **Entrar em veículo** usa o vínculo de montaria da mesa: `podeMontar` só aceita veículo
(`dados.veic`) no Cyberpunk e sem limite de tamanho, `montariaCusto` 0, `montariaPainel` → `cpVeiculoPainel` (Entrar/Sair), `deslocamentoDe` dá MOV do veículo × 2 a quem dirige.
Jogador põe na mesa os veículos da própria ficha (Novo token, `data-f`), com os PDE atuais.
**NET, leva 2** (22/12, `src/mod/net/020-net-na-mesa.js`): andar `demonio` (`CPR.DEMONIOS` imp/efreet/balron, Zap do netrunner `netContraDemonio`, chave de estado
`'<andar>-d'`, Zap do demônio `netDemonioZap`); andar `no` pode ligar a um token do mapa (`tok`): "Atacar com X" (`netUsaNo`) põe `MP.cpFonte` e abre o ataque
como se fosse o token (`cpAtqFonte` respeita `MP.cpFonte`; sem gastar a ação do token e sem gravar munição em token alheio); vírus no último andar (`netVirus`).
**Oficina da Família do Nômade** (22/12, `060-veiculos.js`, estilo novo): `CPR.FAMILIA` (veículo e nível mínimo de Moto) e `CPR.UPGRADES` [k,nome,nível,onde,efeito,repete]
em `ferramentas/cpr/veiculos.py`. Cartão na aba Papel (`cpNomadeHTML`): pega veículo da família (`f.cp.veic[i].fam`) e põe melhorias (`f.cp.veic[i].up`), contador
escolhas/nível; `melhoriaServe` filtra por tipo de veículo; chassis pesado soma 20 PDE; chassis blindado dá `dados.pb:13` ao token (o PB sai antes do ponto fraco
dobrar, `cpCoberturaDano`); "Mais assentos" soma 2 lugares no cartão. Moto soma nos testes de veículo (`cpVeiculoTeste`).
**Ficha no desenho da de D&D** (22/12, pedido do dono): `src/app/90-cyberpunk/012-ficha-lateral.js` (estilo novo) e `src/estilo/36-cpr-ficha.css`.
Barra lateral `cpLadoHTML` (reaproveita `.flay/.flado/.fl-b/.fl-st/.fl-rs` do D&D): PV com barra e Dano/Cura por local (`act.cpLadoPv`, que usa
`cpAplicaDano`, a mesma conta do "Receber dano" da aba Combate), Inic./Evasão/MOV/PB/Humanidade, 10 atributos para rolar, Sorte, Habilidade do Papel, PM e eb.
Em tela < 1180 px some e abre no quadro "☰ Resumo" (`act.cpLadoAbre`); no largo, o cartão de PV do cabeçalho some (`.cphead-lado`). Cartões das abas recolhem
pelo título (`cpCartoesRecolhem`, classe `.cprcl`, guardado em `forja.cpCardMin`, separado do D&D). Perícias em 2 colunas com a barra (`cpColunasDePericia`).
**Armas instaladas** (22/12): o token do veículo da ficha leva `dados.arm` [{k,cap,mun}] (`armasInstaladasDe`, tabela `ARMAS_INSTALADAS`); quem dirige vê no ataque
"<arma> do veículo" (`cpArmasDoVeiculo`, índices −30−j; `gasta` → `cpVeiculoGastaMunicao` grava no token do veículo); "↻ Recarregar" no painel só com o veículo parado
(`act.cpVeicRecarrega`). Só um veículo da família no mapa por jogador (`dados.fam`, `cpFamiliaNaMesa`).
**Aba Cyberware repaginada** (22/12, pedido do dono: manter o esqueleto e deixá-lo anatômico): `017-cyberware-corpo.js` (estilo novo; saíram de 010
`CP_SLOTS`, `CPY`, `cpSlotDe`, `cpEhBase`, `cpEsqueleto`, `cpCyberHTML`). Esqueleto em vista de frente (viewBox 240×520, cabeça ~1/7 da altura): crânio,
órbitas, mandíbula com dentes, vértebras, 10 pares de costelas (`cpCostelas`), esterno, clavículas, pelve, ossos longos com epífises (`cpOssoLongo`), mãos e pés
com falanges (`cpDedos`); o lado direito é o esquerdo espelhado. Grupos `.cpsk-<slot>` acendem (`.on`), brilham com o mouse na caixa (`.foco`) e, tocados,
abrem a escolha daquela parte (`data-a=cpCyNovo`). Layout: caixas dos lados alinhadas à altura do corpo e as gerais (interno, externo, moda, borgware) embaixo.
**Equipamento e Fluxovida em cartões** (`018-abas-equipamento-fluxovida.js`): `cpEquipHTML`; Fluxovida em grupos `CP_FLUXO_GRUPOS` + "Do papel",
`cpFluxoSorteia` (saiu do `act.cpFluxo` antigo) e "🎲 Rolar os vazios" por cartão (`act.cpFluxoVazios`).
**Perseguição e Encarada** (22/12, `070-perseguicao-encarada.js`, estilo novo): `cpTesteContraDV` (rola e diz se passou; superar o DV),
`cpBaseConducao` (REF + perícia do tipo de veículo + Moto). Quem dirige vê no painel do token (`cpPerseguicaoHTML`, dentro de `cpVeiculoPainel`)
"Manter o controle (DV 10)" quando a base é até 9 e as manobras (`act.cpManobraMesa`); errar avisa "perdeu o controle". `cpVeiculoTeste` da ficha
usa a mesma conta. Encarada (`act.cpEncarada`): FRI + Reputação + 1d10; com um PNJ do catálogo marcado na mesa, rola os dois lados e diz quem perdeu.
Botões na aba Combate (Turno) e no quadro de ataque da mesa.
**NET, leva 3** (22/12, `src/mod/net/020-net-na-mesa.js`): ramos na arquitetura. Cada andar pode guardar `p` (o andar acima; sem `p`, o anterior
da lista): `acimaDe`, `abaixoDe`, `ordemDeLeitura` (Pathfinder revela por nível), `ultimoAndar` (ponta mais funda: só lá cabe o vírus), `andarJaVisto`
(estado `vt` = andares visitados; estados antigos continuam valendo). `gerarAndares` ramifica pelo livro (`ramificar`: 1d10 ≥ 7 por ramo, só depois do
2º andar, principal mais longo). Mestre escolhe "Abaixo do N" em cada andar; tirar um andar remapeia os ramos. Netrunner: "Descer para o andar N (ramo)",
`act.netSobe`. Netrunner inimigo: andar `runner` (Interface no campo DV, PV 25, nome na nota), usa o mesmo combate do demônio (`inimigoDoAndar`).
**Revisão com agente verificador** (22/12): 7 achados corrigidos. Encarada lia `at.fri` (na ficha a chave é `cool`; `fri` é só do catálogo de
inimigos); CDT das armas instaladas vinha da coluna de mãos (`CPR.ARMAS[4]` é o CDT); netrunner inimigo agora leva Hellbolt/Vrizzbolt ou Zap
(Sword e Banhammer só contra programas); `ramificar` garante ramo mais curto que o principal (raiz ≤ principal − porRamo − 2); cartão do veículo usa
`cpBaseConducao` (com Moto); melhorias pesadas exigem chassis pesado (`precisaDeChassisPesado`, e não deixa tirar o chassis com dependentes); tirar o
1º andar não cria segunda entrada (`p:-1` vira 0). Também: arquitetura vazia não mostra vírus, trocar o tipo do andar volta o DV ao padrão, `N` global
do esqueleto virou `cpUmaCasa`. Ficou como está (conferido no livro): arma branca ignora metade da PB arredondando para cima (`Math.ceil(PB/2)`).
**NET no mapa e regras automáticas** (22/12, pedido do dono). Ponto de acesso = token com `dados.netp` (mestre: "📍 Ponto de acesso no mapa",
`act.netPontoNovo`); conectar só a até 6 m (`motivoParaNaoConectar`, `noAlcance`), pelo painel do próprio token no mapa (`cpNetPainelHTML` em
`075-net-no-mapa.js`, `act.cpNetConectaMapa` abre o quadro) ou pelo quadro; só netrunner com Interface e cyberdeck; uma arquitetura por vez.
Sair do alcance conectado = desconexão insegura (`vigiarDistancia` via `cpNetVigia` no `cpNetMesaRepinta`; sofre o efeito do ICE atrás). Regras do turno
em `src/mod/net/030-regras-acesso.js`: `usarAcao` (Ações na NET por Interface; em combate só na vez e por rodada; fora, "⟳ Novo turno";
cada programa e cada nó uma vez por turno; Slide uma vez), `estado.ac`. Conectar, desconectar, cada habilidade, ataque, Slide, vírus, operar nó e ligar
programa conectado gastam 1 Ação; andar não. Black ICE encontrado persegue (`estado.perse`, painel "atrás de você" com escolha Zap/programa) até ser
derrubado ou despistado (Slide tira da perseguição). REZ de ICE e inimigos compartilhado (`rezCompartilhado` = menor entre os netrunners). Turno dos
inimigos é do mestre ("Vez dos inimigos": `netMestreIce`, `netMestreZap`, com a ficha do jogador por `fichaDoMembro`); os botões do jogador para isso saíram.
Nó de controle: "Atacar com X" gasta Ação, uma vez por turno, e o ataque usa as perícias do netrunner (`cpPelaNet`, `cpRedeArmasHTML`, `cpRedeResolve`;
munição gasta fica em `estado.mun`); abrir outro ataque desfaz o atirador pela NET. Mestre não muda nem apaga andares com alguém dentro. Quadro carrega
os tokens se aberto antes do mapa; repintura não fecha listas. Testes: parte "NET na mesa" do `testes/cyberpunk_mesa.py` (reescrita).
**NET como combate** (22/12, pedido do dono; `src/mod/net/040-net-combate.js`, agora o último arquivo do módulo e dono do `export`).
Botão ⚡ na barra do mapa (`cpNetBotaoDoMapa` em `075-net-no-mapa.js`, chamado por `020-mapa-sessao.js`) abre o quadro da NET com fundo animado
(símbolos subindo, `fundoDaNet`; para com "menos movimento" ou efeitos desligados). Ponto de acesso posto tocando no mapa (`act.netPontoPoe` →
`cpNetComecaAPor`, toque capturado no `pointerdown`), com ícone de terminal em PNG (`cpNetIcone`; pontos antigos trocam sozinhos no app do mestre)
e opção "Escondido" com DV (`dados.peOc`/`peDv` na arquitetura, `dados.netdv` no token). Scanner (Ação Carnal) no painel do próprio token
(`act.cpNetScanner` grava `dados.scan`; o app do mestre revela os pontos com DV abaixo do resultado em `revelarPeloScanner`). Anel ⚡ no token conectado
(classe `netlig`, uma linha em `030-invisibilidade-enxerga.js`). Parede entre o netrunner e o ponto bloqueia conectar (`cpNetParedeEntre` com `cruzaMuro`);
Range Upgrade dá 8 m (`alcanceDe`). Deck acima dos espaços não conecta.
Iniciativa: Black ICE que persegue e demônio de arquitetura com alguém conectado entram sozinhos no topo da fila (`sincronizarIniciativa`, entradas
`ie-net-<arquitetura>-<chave>` com `dados.net = {a, k}`; netrunner inimigo entra quando alguém chega no andar); saem quando derrubados ou sem ninguém dentro.
Na vez deles o mestre vê o painel `#netvez` com "Atacar X" (ICE ataca e passa a vez; demônio dá até as Ações na NET dele). O ataque do mestre grava um
aviso `neta` para o alvo; o app do netrunner mostra o cartão `#netgolpecard` e o flash, e aplica o efeito na própria ficha (`efeitoDoIce`: Asp destrói
programa, Giant derruba sem segurança (KRASH Barrier segura), Hellhound põe fogo (Fiação Isolada evita; 2 por turno até a Ação Carnal de apagar),
Kraken trava descer e sair com segurança até o fim do próximo turno (`estado.trava`), Liche e Scorpion baixam atributos por 1 hora (`ficha.cp.efx`,
aplicado em `cpCalcula` e mostrado na barra lateral), Raven desliga um defensor, Skunk dá −2 no Slide enquanto vivo (`estado.sk`), Wisp tira 1 Ação no
próximo turno (`estado.menos`)); antiprograma mira um programa ativo ao acaso (DEF + 1d10; Backup Drive guarda o destruído). Dano no cérebro: só os ICE
com dano (`DANO_NO_CEREBRO`; antes Liche e Scorpion davam dano por engano). Ação Carnal ou Ações na NET: atirar (`cpGastaAtq`), Scanner e apagar fogo
marcam a rodada (`cpNetPodeCarnal`); com Ações na NET usadas, não cabe Ação Carnal, e vice-versa. Chave do turno inclui o id do combate.
Dificuldade "Simples" (2 a 4 andares, números da Básica) e tamanho crescente (Básica 3–8, Padrão 5–10, Incomum 6–14, Avançada 8–18; o livro sorteia
3d6 em todas). Arquitetura "Pública": quem não é netrunner acompanha ao vivo pelo ⚡ (`vistaPublicaHTML`); sem isso, só netrunners veem as arquiteturas.
Trocar o tipo do andar limpa ICE, demônio e token antigos. Ficha no painel ao lado do mapa: perícias e cyberware em uma coluna (o painel estreito
quebrava as letras). Testes: `testes/cyberpunk_mesa.py` (184).
**Módulos** (22/12): Mercado Noturno em `src/mod/cpr-mercado/` e abas Cyberware/Equipamento/Fluxovida em `src/mod/cpr-abas/` (ver
`organizacao.md`, leva M1). Testes chamam `mercadoTotal` por `modulo('cpr-mercado')`.
**Data Pool e Oficina temáticas** (22/12): a consulta do Cyberpunk virou o **Data Pool** (`src/mod/cpr-datapool/`: terminal com linhas de monitor,
título com glitch, linha de comando para buscar, diretórios com contagem, registros numerados `REG-0000` e "registro em destaque" do dia; no app ficam
`cpTomo` (carrega o módulo) e `cpDataPoolInvalida` (a Oficina pede para refazer os registros)). A Oficina ganhou o tema "bancada do Tech" (`.cpofi`:
faixa de perigo, gavetas, planta azul com cantos marcados) e pergunta antes de largar um formulário preenchido (`campoPodeLargar`).
**Revisão de fluxos** (22/12, com um agente revisor): "Pôr ponto de acesso" lê "Escondido" e o DV da tela; DV de um ponto já posto grava ao sair do
campo (sem "Gravar DV"); ponto oculto não chega ao app do jogador (a RLS esconde; agora o `banco_falso.js` imita), então o Scanner só avisa que o
mestre revela, e diz em 20 s se a mesa do mestre parece fechada; o app do mestre roda a vigia ao voltar para a aba; ataque na perseguição usa a arma
escolhida na linha certa (`.netpr`); fora de combate o texto diz que o mestre rola o ICE; o quadro da NET só fica parado por 3 s de digitação, espera o
clique terminar e guarda o texto do vírus; botão ⚡ acende na hora (`cpNetBotaoAtualiza`); escolher programa/hardware na lista já instala; campo da
ficha grava na hora e redesenha depois do clique (`cpRedesenhaDepois`: o primeiro toque num botão vale); manobra escolhida não volta para a primeira.
**Netrunner inimigo com programas** (22/12): o andar `runner` guarda `andar.progs` (chips no quadro do mestre; padrão Hellbolt, Vrizzbolt, Armor;
`PROGRAMAS_DE_RUNNER`); Ações na NET pela Interface dele. O mestre ataca com Zap ou com cada programa antipessoal (`atacarComZap(token, andar, programa)`:
Interface + ATK + 1d10; Flak do alvo zera o ATK, Shield segura o primeiro dano no cérebro e desliga, Armor −4). O efeito vai no aviso `neta` e o app do
alvo aplica (`MESMO_EFEITO`: Hellbolt = fogo, Vrizzbolt = −1 Ação, Nervescrub = atributos, DeckKRASH = derruba; Poison Flatline destrói programa comum;
Superglue trava por 1d6 rodadas). Contra o jogador, Armor e Flak do inimigo também valem.
**Revisão da Oficina e da criação** (22/12, agente revisor): assistente grava texto sem redesenhar no meio do clique (`cwRedesenhaDepois`,
`cpDepoisDoClique`); idioma nativo zera se a origem mudar ao rolar de novo; trocar papel/método com escolhas feitas pergunta antes; perícia com
especialização (Instrumento, Ciência, Artes Marciais) pede qual é; "Nova ficha" oferece continuar o rascunho; Oficina pergunta antes de largar um
formulário só se algo mudou (`CPO.foto`/`campoValores`), também ao tocar "Editar" em outro item; apagar o item aberto fecha o formulário.
Pendente da revisão: editor de token (porcentagem da etapa engole o toque seguinte: código em 50-oficina, da outra conta).
**Pacote Completo** (22/12): os 86 pontos compram até dois idiomas a mais e outro Especialista Local (`CW_EXTRA` idioma2, idioma3, local2;
`cwTemEsp` pede qual é; `cpCria` grava em `perE`).
**Módulos M2** (22/12): Oficina do Cyberpunk em `src/mod/cpr-oficina/` (tela, formulários e ações `cpo*`; no app ficam `cpRegistraCriacoes`, que roda ao
carregar, e `cpOficina`, que carrega o módulo) e importar PDF de Cyberpunk em `src/mod/cpr-importar/` (`CPI_*`, `cpPdfEntende`, `cpPdfTela`,
`act.cpiCria`; no app ficam `cpiN`, usado no combate, e `cpPdfAbre`, que carrega o módulo). Próximo módulo: o assistente de criação (050), que os
testes chamam por dentro (`cw*`, `cpCria`) e o resto do site usa (`cw`, `cwLinha`, `cwOpcNome`).
**Ação Carnal no painel do turno** (22/12): Correr, Estabilizar, Recarregar e Levantar passam por `cpNetPodeCarnal` (`075`: `act.ecoac` embrulhado
em `aoIniciar`, sem mexer em `20-mesa`; `CP_ACOES_CARNAIS_DO_TURNO`). **Falta da NET:** alcance do Scanner pela distância (o livro não dá um número;
hoje vale o mapa inteiro).
**Revisão dos inimigos** (22/12, verificador): `dados.pb0` guarda a PB inteira (`pbInteira`: pb0, modelo do livro ou a atual); a cópia do Duplicar volta
a ela e nasce sem `crit`, `efs`, `mont`, `net` e `forma` (leva `img2`); o editor mantém as etiquetas das armas e grava `pb0`; guardar na Oficina usa a
PB inteira, guarda `aut`, as 4 armas com etiquetas e tira o apelido do nome (`cpRegistraCriacoes` aceita 4 armas). "Voltar à mesa" aparece também para quem
não tem ficha no sistema (`desenhaContinuar`). O assistente de criação não desenha por cima de outro modo se o módulo chegar atrasado.
**Falta:** perseguição com distância entre veículos (o livro não tem subsistema; hoje é movimento no mapa); netrunner inimigo com programas próprios.

**Inimigos rápidos e editáveis** (22/12, pedido do dono): módulo `src/mod/cpr-inimigos/`. No Novo token (mestre) o botão "🎲 Gerar inimigos
rápido…" (`cpGeradorBotaoHTML`, posto pelo `cpCoberturaJanelaHTML`) abre o gerador: nível, tipo ou sortear, quantos e escondidos; os tokens nascem em
fileiras com os números dos inimigos do livro ou dos PNJs da Oficina (`dadosDoModelo`) e um apelido. No painel de qualquer token sem jogador,
"✏️ Editar inimigo" (`cpInimigoPainelHTML`, via `cpVeiculoPainel`) muda nome, PV, PB, REF, Evasão, MOV, TCO, até 4 armas e nota; "Salvar e guardar
na Oficina" cria um PNJ `cpr_pnj` que volta no gerador com ✦. Entradas globais em `90-cyberpunk/080-inimigos-rapidos.js`.
**Voltar à mesa** na tela inicial do Cyberpunk (a condição de `desenhaContinuar` em `30-telas/050-inicio.js` agora compara `mundoDaMesa(SES)` com `modoDoSite()`).
**Duplicar inimigo** (22/12): botão "➕ Duplicar" ao lado de "Editar inimigo" (`act.cpInimigoDuplica` → `duplicar(id)` do módulo
`cpr-inimigos`): copia os dados do token (com as mudanças do editor) para um token ao lado, PV e munição cheios, sem condições, outro apelido.
**Assistente de criação em módulo** (22/12): `src/mod/cpr-criacao/010-criacao.js` tem os passos, as contas, `cpCria` e as ações `cw*`; no app
(`050`) ficam o rascunho `cw`, `cpNovoRascunho`, as linhas de perícia (`cwLinha`, `cwOpcNome`, usadas pela ficha) e `cpDesenhaCriacao`, que baixa o
módulo e chama `cpDesenhaPassoDaCriacao`. O módulo não troca `cw` direto: chama `cpRascunhoLimpa()`. Os testes fazem `Object.assign(window,cpCriacaoMod)`.
**Editor de token** (porcentagem da vida): mudar a % só grava, sem redesenhar a janela (o redesenho engolia o toque seguinte em Pronto).
**Ataque em módulo** (22/12): `src/mod/cpr-ataque/010-ataque.js` tem `cpJanelaDeAtaqueHTML` e `cpFazAtaque` (com `cpTemSup`). No app (`040`) ficam stubs com os
mesmos nomes: `cpJanelaDeAtaqueHTML` devolve "Abrindo o ataque…" e troca pela janela quando o módulo chega; `cpFazAtaque` espera o módulo. A mesa de Cyberpunk
já baixa o módulo ao desenhar a barra do mapa (`cpNetBotaoDoMapa` chama `cpAtaqueCarrega`). Quem chama de fora (20-mesa, mod/net) não mudou.
**Revisão de sessão completa** (22/12, verificador com mestre e jogadora no Playwright): netrunner do assistente nasce com o cyberdeck e os programas
do kit (`deckDoKit` no `cpr-criacao`); Mercado troca a qualidade do deck ao comprar outro; rótulos das armas iguais aos do Mercado (Escopeta, Fuzil
de assalto/precisão em `CP_DVT`); `cpAtqFonte` do mestre usa o PNJ da vez na iniciativa quando a seleção foi para o alvo; bandeja de dados no
Cyberpunk sem Vantagem/Desvantagem e 4d6↓, d10 em destaque e rolado com `cpRolaDado` (`085-bandeja-de-dados.js` embrulha `act.dado`); botão Saques
escondido na mesa de Cyberpunk (CSS em `36-cpr-ficha.css`). 
**Saque do Cyberpunk** (22/12): botão 🎁 do mestre no mapa (`cpSaqueBotaoHTML`, posto ao lado do ⚡ por `cpNetBotaoDoMapa`; `087-saque.js`) abre
`src/mod/cpr-saque/`: nome, para (qualquer um, grupo com eb divididos, um jogador), eurodólares e itens com busca no catálogo do Mercado. Usa os
objetos `saque`/`sqok` da mesa com `dados.sis='cpr'`; os eb vão como item `{n:'300 eb', eb:300}`. O jogador aceita na janela do D&D: `act.sqpega`
embrulhado manda fichas de Cyberpunk para `pegar` (eb em `cp.eb`, itens do Mercado pela `entregar` exportada do `cpr-mercado`, que o `cmkOk` também
usa; nomes soltos viram linhas de `cp.equip`).
**Abas Papel, Personagem e Notas em módulo** (22/12): `src/mod/cpr-abas/030-papel-personagem.js` tem `cpPapelHTML` (faixas, regras, kit,
quickhacks), `cpPersonagemHTML` (com a lista do papel e o SVG do fundo Skyline, que entra quando o módulo carrega) e `cpPontosDeMelhoriaHTML`; o `export` do módulo
passou para esse arquivo. No app (`020`) ficaram as tabelas que o combate usa e o cartão da NET; `010` chama tudo por `cpAbaDoModulo`.
**Celular** (22/12, verificador a 360/390 px): lesões sem quebrar a palavra (`.cpcrit`), área de toque de 36 px no esqueleto (`.cpbase`,
`.cpslp`), caixas de marcar de 20 px, seletores de cor de 36 px, degradê na faixa de categorias do Mercado, abas fora do botão de dados, passos
da criação só com o número (o atual com o nome), ↻ trocado por ↺ e ⋯ por … (fora da fonte de ícones). Esses estilos e os da bandeja e do Saques
entram por `90-cyberpunk/086-estilo-cyberpunk.js` (a página inicial passava de 200 KB).
**Dados 3D no Cyberpunk** (22/12): `cpConta` e `cpDanoRolaTexto` acrescentam uma marca invisível `<span hidden>1d10[6,3]</span>` (`cpDadosMarca`
em `010`), que o `dados3dMostra` do núcleo lê: toda rolagem do Cyberpunk (perícias, ataques, dano, bandeja) aparece com os dados 3D, também para
quem vê pela mesa. A tela não mostra a marca; o resumo da mesa (texto) mostra no fim, como no D&D. Atalhos da tela inicial (Sessões, Oficina, Tomo,
Importar) empilham ícone e nome até 1020 px, para não quebrar as palavras em tablet (`30-inicio.css`, vale nos três modos).
**Data Pool completo** (22/12, B7 e C10 da análise): /equip passa a ter tudo o que o Mercado Noturno vende (195 itens com categoria e preço) mais os
itens do kit que não estão no Mercado; diretórios novos /net (programas, Black ICE com PER e VEL, hardware, demônios, quickhacks), /veiculos
(veículos, melhorias do Nômade, manobras) e /inimigos (`CPR_INI`, com os PNJ da Oficina). Funções `netrunning`, `veiculos`, `inimigos` no
`cpr-datapool`. "Espingarda" virou "Escopeta" nos inimigos (`ferramentas/cpr/inimigos.json`).
**Bancada do Tech** (22/12, C6): na aba Papel do Tech, `bancadaHTML` (em `cpr-abas/030`) escolhe trabalho (Upgrade, Fabricação, Invenção),
perícia técnica, item (com o preço tirado do catálogo: Mercado, armas, armaduras, cyberware, programas, veículos) e mostra DV, tempo e material
(Fabricação: o preço da categoria abaixo). `act.tecRola` rola TEC + perícia + especialidade + 1d10 contra o DV e, se passar, põe o trabalho na lista
de Projetos. **Correção:** a Evasão automática do PNJ mostrava a marca dos dados 3D ("1d10[6]") no texto do resultado (`040`, a marca sai antes de
tirar o HTML). **Falta da leva 6 que depende de decisão:** Mercado aleatório (precisa das tabelas do livro) e alcance do Scanner (número a escolher).
**Gerador do Mercado Noturno** (23/12, C11–C20): tabelas do livro em `ferramentas/cpr/noturno.py` (`NOTURNO_CAT`, `NOTURNO` 20×6, `NOTURNO_MEIANOITE`,
geradas em `CPR` pelo `gera.py`); diretório /noturno do Data Pool com `sortearMercado` (1d6 duas vezes sem repetir, 1d10 tipos, d100 por tipo sem
repetir a linha) e `geradorHTML`. **Alcance do Scanner:** o livro (p. 198) deixa a distância com o mestre ("quanto mais alto o teste, mais longe"),
que é o que o DV do ponto escondido já faz; fica como está. Livro básico traduzido e CEMK enviados pelo dono em 23/12 (PDFs no upload da sessão).
**Efeitos do cyberware** (23/12, C1): `90-cyberpunk/019-cyberware-efeitos.js` liga o nome do item à chave do catálogo (`cpCyberChaveDoNome`,
`cpCyberContagem`). Efeitos: TCO com Enxerto Muscular (+2 cada, até 10) e Frame Linear Sigma/Beta (12/14, com os requisitos), usada em PV,
Gravemente Ferido, Resistência à Morte e dano de briga (`cpCalcula`, `cpBrigaDano`); bônus de perícia (`CP_CYBER_PERICIAS`: Imagem Aprimorada,
Analisador de Estresse, Aglutinador, Medscanner, Techscanner, Supercromo; Pigmentação + Techcabelo; 3 Tatuagens Luminosas; Chip de Perícia pela
anotação), o maior de cada perícia, na base mostrada (⚡) e na rolagem; Editor de Dor sem penalidade de Gravemente Ferido; Malha e Armadura
Subdérmica como armadura escolhível (`CP_ARMADURA_SUB`, `cpArmaduraDe` olha as duas listas); armas embutidas (`CP_CYBER_ARMAS`) viram arma da ficha.
Item novo nasce com `fx:0` (`cpCyberItem`) e o `cpArrumaFicha` aplica uma vez (`cpCyberAplicaNovos`); item antigo ou importado vale como já aplicado.
Smartgun Link é acessório de arma, não cyberware: fica com "qualidade de arma e acessórios" (C11–C20).
**Tipos de munição** (23/12, C2): `armas[].mt` (vazio = básica; `ap`, `exp`, `inc`, `borracha`, `smart`, e só no arco `ven`, `bio`, `sono`), escolhida no
cartão de Ataques (`cpMunicaoSelectHTML`, em `019`; escopeta não aceita anti-blindagem). `cpEfeitoDaMunicao` põe as marcas no ataque (cpr-ataque) e
`cpMarcasDaMunicao` leva ao dano (`040`): anti-blindagem gasta 2 de PB; borracha não gasta PB, não dá lesão e para em 1 PV; incendiária (também a granada
incendiária) põe fogo na ficha atingida (`efx` fogo, que a NET já faz queimar 2 por turno) e avisa no PNJ; expansiva sorteia outra lesão quando cai
Objeto Estranho. Inteligente e as de flecha mostram o efeito.
**Saúde e mente** (23/12, C7–C9): cartão na aba Combate (`cpr-abas/025-saude-mente.js`, `cpSaudeHTML`): Humanidade e máximo com terapia (EMP × 10,
−2 por peça que tirou Humanidade, −4 borgware), aviso de ciberpsicose abaixo de zero, terapias (Padrão 2d6, Extrema 4d6, Dependência tira um vício;
o ganho sai de `humOutro`), um dia de descanso (TCO de PV com 1 PV ou mais; Anticorpos dobram; antibiótico +2 por 7 dias; subdérmica +1 PB), drogas
de rua (`CP_DROGAS_RUA` em `019`: efeito primário em `efx` até "Acabou o efeito", que rola VON + Resistência à Tortura/Drogas contra o DV; falhou,
`cp.vicio`; Black Lace perde 2d6 de Humanidade que volta se não viciar) e fármacos do Medtech (Speedheal, Stim, Surge, Rapidetox, Antibiótico).
`cpCalcula` aplica o vício nos atributos (`cpVicioAtributos`); `cpPericiaExtras` junta cyberware, drogas e vícios na perícia (base e rolagem); Stim e
Black Lace usam `semGrave` (como o Editor de Dor). O tempo do jogo não é o do relógio: os efeitos ficam até o jogador encerrar.
**Qualidade e acessórios das armas** (23/12, C11–C20; livro p. 342-344): `90-cyberpunk/021-armas-qualidade.js`. `armas[].q` ('', 'ruim', 'exc'):
excelente +1 no ataque; ruim encrava no 1 do d10 (`armas[].enc`, botão "Encravada: desencravar" no cartão de Ataques; o ataque recusa até
desencravar). `armas[].ac` (acessórios do Mercado `aces_*`, 3 espaços; Link Inteligente e acoplados ocupam 2; um carregador só): estendido e
tambor trocam a capacidade pela `CP_PENTES` do livro; Link Inteligente +1 com Plugues de Interface, Empunhadura Subdérmica ou Neuroport; Luneta
telescópica +1 a 51 m ou mais fora de rajada (não soma com a Lente de Aumento). `cpArmaExtrasAtaque` e `cpArmaEncrava` são chamados no `cpr-ataque`.
**Estilo de vida** (23/12): moradia e comida com a lista do Mercado (`vida_*`) mostram o custo do mês e "Pagar o mês" tira do dinheiro
(`custoDoMesHTML`, `act.cpPagaMes` em `cpr-abas/020`). **Falta:** escudos, habilidades de Rockerboy/Mídia/Executivo/Fixer, mais inimigos.
**Passagem para a conta 1 (23/12/2026, 02:05).** O que a conta 2 deixou sem publicar:
- `claude/cpr-armas-qualidade` (versão `2026.12.25-o`, pronta e testada no computador: 290 ok no `cyberpunk.py`, 203 no `cyberpunk_mesa.py`):
  qualidade e acessórios das armas e custo do mês. Os testes do GitHub estavam rodando; falta conferir, fazer rebase no `main` (a versão
  `2026.12.25-o` também existe no `claude/leva2b`: quem publicar depois renumera) e juntar.
- `claude/cpr-escudo-wip` (em cima do anterior): escudo balístico (`cpEscudoHTML`, `cpEscudoLevaDano`, `cpEscudoAtivo` em `021`; `cpDefDe` sem
  esquiva com o escudo erguido; `cpDanoAtaqueFicha` manda o ataque para o escudo; teste novo em `cyberpunk.py`). Os testes ainda não rodaram.
- Falta da leva 6: habilidades de Rockerboy, Mídia, Executivo e Fixer; mais inimigos; Escudo Embutido do cyberware usar o mesmo escudo; os pedidos
  da conta 1 no plano (ficha no celular B6, "Anotações", quadros no lugar de `confirm()`, botões de Saque e Montar encontro).

**Conta 1 (23/12/2026, versão 2026.12.25-q):** publicado o que a conta 2 deixou (qualidade e acessórios das armas, custo do mês, escudo balístico `cpEscudoHTML`/`cpEscudoLevaDano`/
`cpEscudoAtivo` em 021) e os pedidos de padronização: barra do pé no celular (`013-barra-pe.js`), `cpConfirma` (`005-confirma.js`) no lugar dos
`confirm()`, aba "Anotações", Saque só em Tokens → Saques. Falta da leva 6: habilidades de Rockerboy, Mídia, Executivo e Fixer (C5), Upgrade/Fabricação
do Tech além da Bancada, ciberpsicose (C7), mais inimigos, escudo só para quem tem o escudo no equipamento.

**Conta 1 (23/12/2026, versão 2026.12.25-t):** C5 feito para os papéis sociais, conferido no livro básico traduzido (p. 154-161) que o dono
mandou. `src/app/90-cyberpunk/088-papeis-sociais.js` tem as tabelas (`CP_ROCK_PUBLICO`, `cpMidiaChance`, `CP_MIDIA_PROVAS`, `CP_MIDIA_RUMOR`,
`CP_FIXER_FAIXAS`, `CP_EXEC_BENEFICIOS`, `CP_EXEC_LEALDADE`), os cartões (`cpPapelSocialHTML`, chamado pela aba Papel em `cpr-abas/030`) e as ações
`cpRockImpacto`, `cpMidiaCredito`, `cpMidiaPassivo`, `cpFixerPechincha`, `cpExecAdd/Tira/Leal/Pedido`. Equipe do Executivo em `f.cp.equipe`
[{n,cargo,oculto,leal}] (`cpArrumaEquipe` no `cpArrumaFicha`; fichas antigas levam os nomes da lista com cargo de equipe para lá uma vez). A lista do
Executivo virou "Contatos na corporação". Escudo: `cpTemEscudo(f)` (equipamento com "escudo", Escudo Embutido ou escudo já erguido) esconde o
controle e bloqueia `act.cpEscudo` e `cpEscudoAtivo`. Falta da leva 6: Upgrade/Fabricação do Tech além da Bancada, ciberpsicose (C7), mais
inimigos, tabelas de status dos membros da equipe do Executivo (o livro tem 5 cargos com 6 linhas cada), C3/C4 opcionais.

**Conta 1 (23/12/2026, versão 2026.12.25-y):** equipe do Executivo gerada pelo livro (p. 155-157): `CP_EXEC_CARGOS` (guarda, agente,
motorista, netrunner, tech: 6 linhas de atributos, perícias por nível, cyberware, equipamento), `cpExecFichaDoLivroHTML`, `act.cpExecGera`
(1d6 na linha, Lealdade 1d6+1); membros guardam `k` (cargo) e `l` (linha). Os cartões dos papéis sociais foram para o módulo
(`src/mod/cpr-abas/040-papeis-sociais.js`); no app ficou só `cpArrumaEquipe` (`90-cyberpunk/088-equipe-executivo.js`). Durante a leva 8b
(modularização pela conta 2) a conta 1 fica só nas pastas do Cyberpunk e deixa tiro mirado, agarrar e tokens de reforço para depois.

**Conta 1 (23/12/2026, depois da 2026.12.25-y):** catálogo do Cyberpunk preparado para vir sob demanda (Q2, sugestão da conta 2):
`90-cyberpunk/001-catalogo.js` com `carregaCpr`, `faltaCpr`, `cprEsperaCatalogo` e `moduloCpr` (todos os `modulo('cpr-*')`/`modulo('net')`
do `90-cyberpunk` passam por ele); `cpArrumaFicha` sai sem mexer enquanto falta o catálogo; `cpDesenhaFicha` espera. Sem `window.CPR_URL` nada muda:
o `construir.js` e a rota são da conta 2 (pedido no plano). Teste "sob demanda" no `testes/cyberpunk.py`.

**Conta 1 (23/12/2026, versão 2026.12.26-a):** C3 e C4 (livro p. 169 e 177). Tiro mirado: a caixa "Mirar na cabeça" virou o seletor
`#cpq-mira` (`cpMiraSelectHTML`, `CP_MIRA_TERMO` no `cpr-ataque`), com cabeça, item na mão e perna (−8, só tiro único, 1 por Ação; veículo
continua com a caixa do ponto fraco). O ataque leva `mira` até o dano (`q.cp.mira`); `cpMiraEfeito` (040) aplica: mão = aviso de que largou o
item; perna = Perna Quebrada com +5 se passar 1 de dano da armadura do corpo (e ainda houver perna inteira), na ficha e no PNJ.
Agarramento (`070-perseguicao-encarada.js`): `cpAgarrar` (DES + Briga + 1d10; o outro lado rola e quem venceu toca "Ganhei"), `MP.cpAgarra`
{alvo, rodadas} no aparelho de quem agarra, efeito "Agarrando" com `mod:-2` (o `cpCalcula` agora soma `efx.mod`), `cpAgarraGolpe`
(Estrangular/Derrubar: TCO pelo `danoAplica` com `q.cp.direto`, que zera a armadura e não dá lesão; `cpAgarraNoDano` deixa com 1 PV quem
cai de mais de 1 para menos de 0 estrangulado, avisa o desmaio na 3ª rodada e o "caído" do Derrubar). Botões na janela de ataque
(`cpAgarraBotoesHTML`). Falta: arrastar o agarrado junto no movimento e o −2 automático em quem é agarrado (precisam da mesa, conta 2).

**Conta 1 (23/12/2026, versão 2026.12.26-c):** inimigos do catálogo com `briga` (base do livro; `ferramentas/cpr/inimigos.py`), mostrada no
`cpIniciativaResumo`; `cpAgarrar` rola o lado do inimigo pronto sozinho e começa o agarramento se ganhar. Data Pool com página por registro
(`#tomo/<diretório>/<nome>`, `verbeteDaRota`), favoritos no aparelho (`forja.datapool.fav`, `act.cptFav`, lista no início) e `act.cptLink`,
como no Tomo das Brasas e no Holocron (C10/P12). Os livros de que dispomos (básico e kit) não têm mais inimigos prontos além dos 10.

**Conta 1 (23/12/2026, versão 2026.12.26-d, pedido do dono):** visual próprio do Cyberpunk e do SW5e na Conta
(`src/app/10-nucleo/068-visual-dos-modos.js`): `PALETAS_DOS_MODOS`, `FONTES_DOS_MODOS`, `FUNDOS_DO_SW5E` (CSS `data-swf` em `35-sw5e.css`),
`visualDoModoHTML` (no lugar do aviso em `temaFixoNaConta`), `aplicaVisualDoModo` (chamado por `aplicaTema`; cor e fundo da ficha vencem),
`act.pfsis`/`pfsisreset`. Escolhas em `PF.temaSis[modo]` = {pal, fundo, fonte}. Cartões das paletas em `40-conta.css` (`.vm-cpr`, `.vm-sw5e`).
Fichas (2026.12.26-e): `visualDaFichaHTML(f)` (068) é a "Aparência da ficha" do Cyberpunk (`cpPersonagemHTML`, cpr-abas/030) e do SW5e (`temaHTML`,
070): paleta `f.tema.pal`, fundo `cpf`/céu `swf`, letras `fsis`, cor própria e contorno. `aplicaVisualDoModo(raiz, estilo, temaDaFicha)` junta
Conta e ficha (`visualEmVigor`); a cor própria da ficha vence a paleta.

**Conta 1 (23/12/2026, versão 2026.12.26-h, decisões do dono):** inimigos criados pela Forja em `ferramentas/cpr/inimigos_forja.json` (7, `forja:true`,
lidos pelo `inimigos.py`; etiqueta FORJA no Data Pool, ◆ no gerador). Encontros prontos no gerador (`ENCONTROS`, `encontrosHTML`, `gerarEncontro`,
`porNoMapa` em `cpr-inimigos`). Visibilidade no ataque (`cpVisibilidadeSelectHTML`, `CP_VISIBILIDADE` no `cpr-ataque`): −1 pouca luz, −4 escuro/
fumaça/névoa, `luz_baixa` ignora (livro, modificadores). Escuridão do mapa e surpresa ficaram de fora: o Cyberpunk RED não tem rodada de surpresa,
e a escuridão do mapa é da mesa comum. Alcance do Scanner: `ALCANCE_PADRAO_DO_SCANNER` = 20 m, `alcanceDoScanner(arq)` com `dados.scanM` da
arquitetura (campo "Alcance do Scanner" no painel de pontos do mestre); `revelarPeloScanner` só acha pontos dentro do alcance.
Pendências antigas conferidas: Mercado Noturno aleatório já existe (Data Pool), ciberpsicose feita (C7), Escudo Embutido usa o mesmo escudo.

**Conta 1 (23/12/2026, versão 2026.12.26-k):** reforço do Policial pelo livro (p. 159), em `90-cyberpunk/089-reforco-policial.js`: `CP_REFORCOS` (6 faixas),
`cpChamaReforco` (d10 até o nível; d6 rodadas; 6 = faixa de cima, ou dois grupos no 10), botão do mestre no registro (`act.cpReforcoPoe`, `cpPoeReforco`
põe os tokens com Valor de Combate em ataque e defesa, REF 6 para não esquivar balas) e `cpReforcoTabelaHTML` na aba Papel. O `cpReforco` antigo
(040) tinha a regra errada (faixa de cima quando o d10 era igual ao nível) e saiu. Fonte nova do dono: Cyberpunk Neon (Homebrewery), guia do jogador
que resume o livro básico; os dois livros, a wiki e esse guia são todas as fontes do Cyberpunk.

**Conta 1 (23/12/2026, versão 2026.12.26-l, pedido do dono para fechar os dois pedidos à conta 2):** descanso do grupo por sistema (`botoesDeDescansoDoGrupo`,
`NOME_DO_DESCANSO`, `MINUTOS_DO_DESCANSO` em `src/mod/mesa/120`; `grupodescaplica` em `mesa/900` chama `cpsDescanso` do `cpr-abas` para ficha de
Cyberpunk e recusa curto/longo nela). Agarramento: o token de quem agarra guarda `dados.agarra` (`cpMarcaAgarraNoToken`), `deslocamentoDe` (20-mesa/050)
zera o Movimento do agarrado, `cpAgarraVigia` (070, chamado pelo `cpCombateResolve`) faz o app do mestre arrastar o agarrado com o mesmo deslocamento,
e `cpAgarrandoQuem` recupera o agarramento depois de recarregar.

**Conta 3 (23/12/2026, versão 2026.12.26-n, revisão visual):** atributos com botão "Editar" (`cpEditandoAtributos`, `act.cpEditaAt`), abas numa linha, texto da
habilidade só na aba Papel e dado na barra do pé. Detalhes em `design.md`.

**Nomes novos (24/12/2026, conta 4):** o texto acima usa os nomes antigos. Trocados nas pastas do Cyberpunk:
`cpBtn` → `cpBotaoHTML`, `cpIn` → `cpCampoHTML`, `cpN` → `cpNumeroEntre`, `cpS` → `cpTextoCurto`, `cpO` → `cpObjetoOuVazio`, `cpA` →
`cpListaDeObjetos`, `CF` → `chuvaNeon`, `CMK` → `telaDoMercado`, `CPO` → `telaDaOficina`, `CPY` → `telaDoCyberware`, `CPB` → `buscaDePericias`, `CPI`
→ `telaDeImportar`, `CP_CC` → `CP_CORPO_A_CORPO`, `cpiN` → `cpNomeSimples`, `cpDanoLe` → `cpLeDano`, `cpFok` → `cpFonteLiberada`, `CP_AT` →
`CP_ATRIBUTOS`, `cpCustoHab` → `cpCustoDaHabilidade`, `cpCustoPer` → `cpCustoDaPericia`, `cpCobEh` → `cpEhCobertura`, `cpCobEntre` →
`cpCoberturaEntre`, `cpBase` → `cpBaseDaPericia`, `CP_GRAN` → `CP_GRANADAS`, `CP_DVT` → `CP_DV_POR_ALCANCE`, `cpDV` → `cpDvDoAlcance`, `cpDVA` →
`cpDvDaRajada`, `CP_DVA` → `CP_DV_DA_RAJADA`, `cpGastaAtq` → `cpGastaAtaque`, `cpModos` → `cpModosDeDisparo`, `cpAtqFonte` → `cpQuemAtaca`, `cpArea` →
`cpEhArmaDeArea`, `cpGranArmas` → `cpGranadasComoArmas`, `cpPtQuad` → `cpQuadradosAte`, `cpDefDe` → `cpDefesaDe`, `cpSolGasto` →
`cpPontosGastosDoSolo`, `cpAtqs` → `cpAtaquesNaMesa`, `cpDefs` → `cpDefesasDoAtaque`, `cpDefGrava` → `cpGravaDefesa`, `cpDefPrompt` → `cpPedeDefesa`,
`cpMostra` → `cpMostraRolagem`, `cwPac` → `cwPacoteDoPapel`, `cwTemEsp` → `cwPedeEspecialidade`, `cwOpcNome` → `cwNomeDaOpcao`, `cwMin` →
`cwNivelMinimo`, `cwLinhas` → `cwLinhasDePericia`, `cwLinha` → `cwLinhaDaPericia`, `cmkEb` → `precoEmEb`, `CW_MET` → `CW_METODOS`, `CP_TIPO_K` →
`CP_TIPO_DA_ARMA`, `CP_DEF_MS` → `CP_TEMPO_PARA_DEFENDER`, `CPI_ALI` → `CP_IMPORTA_APELIDOS`, `cpiAcha` → `cpImportaAchaNoCatalogo`, `CPO_NIV` → `CAMPO_NIVEIS`,
`CPO_T` → `CAMPO_TIPOS`, `CP_APAR` → `CP_APARENCIA`, `CP_SOL` → `CP_HABILIDADES_DO_SOLO`, `CP_ESP` → `CP_ESPECIALIDADES`, `CP_SLOTS` →
`CP_CAIXAS_DO_CORPO`, `cpSlotDe` → `cpCaixaDaPeca`, `cpEhBase` → `cpEhPecaBase`, `cpTemSup` → `cpTemSupressao`, `cpMunDe` → `cpTipoDeMunicao`,
`cwVerba` → `cwDinheiroInicial`, `cpHoje` → `cpDataDeHoje`, `cpColunas` → `cpDivideEmColunas`.
