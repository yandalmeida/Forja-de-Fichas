# Frente: Automação das classes de D&D na mesa

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

**Lista do que ainda é só texto (27/12): `automacao-dnd-pendencias.md`.**

- **Automação das classes de D&D na mesa** (pente fino pedido pelo dono, 21/12): feito em 2026.12.22-o a -x (paladino, clérigo, druida, bárbaro,
guerreiro, monge, ladino, bardo, feiticeiro, patrulheiro, bruxo, mago; Maestria em Armas). Crítico Brutal, Sentido Divino e Vínculo Vital ✅ (2026.12.23-f); depois **subclasses e magias mais usadas** (invocar criaturas, buffs/debuffs com duração, controle de área).

**2026.12.23-f — pendências de classe fechadas:**
- Dado "só no crítico": `1d12c` no `parse`/`rolaExpressao` (`soCrit`: só entra com crit, sem dobrar; fora do `norm`). Serve para qualquer dado extra de crítico.
- Crítico Brutal (bárbaro 2014: 1/2/3 dados no 9º/13º/17º) + Ataques Selvagens (meio-orc 2014, `f.especie` termina em `meio_orc`): `extrasDoAtaque` põe `o.cx`
  (corpo a corpo), `act.atk` soma em `expr` e na primeira parte de `partes`. O botão de dano solto (`act.dmg`) não tem crítico.
- Sentido Divino: `act.sentido` (2014: recurso `sentido`, ação; 2024: `canal_p`, ação bônus, paladino 3º+). Na mesa lista tokens com `dados.mon.tipoM`
  celestial/corruptor/morto-vivo a até 18 m (`metrosEntre`) e pisca cada um (`mostraPing`, só local). Cobertura total fica com o mestre. Botões em `recursosHTML`.
- Vínculo Vital: `MP.dnPend.nv` (círculo da magia de cura, em `conjuraMagia`); `act.aplicadano` chama `vinculoVital` (20-mesa/050): corcel de 2024
  (`dados.corTipo`, `corcelDe` = ficha do alvo) a até 1,5 m recupera o mesmo.
- Testes em `testes/montaria.py`.

**2026.12.23-g — invocações (pedido: "invocar criaturas"):** `src/app/20-mesa/150-invocacoes.js`. `MAGIAS_DE_INVOCAR` (9 magias de 2024, fichas dos textos próprios
de `magtxt.js`; `INVOCACOES_EM_INGLES` para nomes em inglês; `invocacaoChave`), `monstroInvocado` (ficha no formato de `srdmon.js` em `dados.mon`: CA/PV/dano escalam com o círculo, ataque com
`contaDaMagia().atk` de quem conjurou, "Ataques Múltiplos" = metade do círculo), `invocacaoFormaHTML` + `act.invforma` (escolha da forma), `criaInvocacao` (token ao lado; conjurar
de novo troca o espírito), `invocacaoVigia` em `cuidaDaMinhaConcentracao` (some sem a concentração ou com 0 PV). Gancho em `conjuraMagia` junto do `corcelCria`. Testes em `montaria.py`.
Ainda não: pôr o espírito na iniciativa logo depois de quem conjurou (hoje é pelo botão "Pôr na iniciativa"); Toque Curativo/Grito Pavoroso (1/dia) só em texto;
Invocar Dragão (SRD) e Animar Objetos.

**Lacunas que sobraram nas magias com duração (levantamento de 21/12):** quase todas as de combate já têm efeito (`EFEITO_MAGIA`, `MAGIAS_COM_ESCOLHA`, `ZON`, `DMGX`).
Sem automação: Orientação, Escuridão (zona de visão), Piscar, Passo Distante, Aljava Veloz, Círculo de Poder, Muralha de Força/Pedra, Animar Objetos.
Subclasses: ainda não auditadas na mesa (próximo passo da frente).

**Auditoria das 48 subclasses de 2024 (21/12, agente auditor):** ~22 características de combate (níveis 3–11) automatizadas, ~25 parciais, ~60 não.
Achado geral: quase todos os recursos `sb_*`/`luzcura`/`deuses`/`sacerdote` só rolam o dado; gastar e aplicar só acontece para ids em `RECURSOS_DE_USAR`.
**2026.12.23-i ✅:** Golpes Temíveis (`temiveis` no DMGX + `SIT`), Golpe Terrível 2024 com `gasta:'sb_terr'`, Radiância da Aurora (`act.radiancia`, botão no `canal_c`),
Ira da Natureza (`act.iranat`, botão no `canal_p`), Discípulo da Vida e Curandeiro Abençoado (`conjuraMagia` soma 2+círculo; `MP.dnPend.cv` → `act.aplicadano`), Integridade do Corpo
(`RECURSOS_DE_USAR.sb_int`), invocação na iniciativa (`iniciativaDaInvocacao`), Assassinar (`rodada1`/`naoAgiu` em 060-altura + `vantagemNoAtaque`; Furtivo +nível na 1ª rodada no DMGX),
Técnica da Mão Aberta (`maoab` em `economiaClasseHTML`/`economiaClasse` + `act.maoab`; Empurrar não move o token sozinho). Testes em `montaria.py`.
**2026.12.23-j ✅:** manobras com salvaguarda do Mestre de Batalha: `MANOBRAS_COM_SALVAGUARDA` (derrubar, empurrar, ameacar, provocar, desarme; filtradas por `f.esc.manobras`),
`o.mn`/`o.cdm` em `situacaoOpcoes`, chips `sitman` em `situacaoDesenha` (`act.sitman`), `pedeSalvaguarda` em `situacaoAplica` (Grande ou menor para derrubar/empurrar; empurrar não move sozinho).
**2026.12.24-s ✅ (`src/app/40-ficha/190-subclasses-mesa.js`, teste `testes/subclasses_mesa.py`):**
- Guerreiro da Misericórdia (2024 e Tasha): Mão do Dano no DMGX (`maodano`, dado de Artes Marciais `dadoArtesMarciais` + SAB, gasta foco/ki
  `pontoDoMonge`; no 6º `medico` → `situacaoAplica` põe envenenado até o fim do próximo turno de quem bateu); Mão da Cura (`act.maocura`, botão no recurso
  de foco/ki via `botoesDeSubclasseHTML`, cura o token marcado ou a si; no 6º `tiraCondicaoDoMedico` tira atordoado/cego/envenenado/paralisado/surdo).
- Luz Curativa e Guerreiro dos Deuses: `RESERVAS_DE_CURA` + `act.dadoscura`/`dadoscurafaz` (modal para escolher quantos dados; Luz Curativa até CAR
  por vez e em quem estiver marcado; Deuses só em si).
- Proteção Arcana: `protecaoArcanaAoConjurar` (em `conjuraMagia`, abjuração com espaço cria `f.protArc` cheia ou recupera 2 × círculo) e
  `protecaoArcanaAbsorve` (em `danoNaFicha` e no botão Dano da ficha, antes dos PV temporários); some no descanso longo.
- Sacerdote da Guerra: o ataque bônus gasta o uso (`RECURSOS_DO_ATAQUE_BONUS` em 20-mesa/050).
- Magias grátis de subclasse: `RECURSO_MAGIA` aceita lista e `recursoDaMagiaGratis` (Passo Nebuloso por Passos Feéricos/Andarilho Nebuloso/Passo do Luar,
  Raio Guiador, Invocar Dragão, Telecinésia, Invocar Fada/Fera).
**2026.12.24-w ✅ (mesmos arquivos + `testes/subclasses_mesa.py`):**
- Rajada do Perseguidor (Vigia Sombrio 2024, 11º): `efx:'rajada'` no Golpe Terrível do DMGX; `EFEITOS_EXTRAS` + `efeitoExtraHTML` (chips `sitefx`)
  e `efeitoExtraAplica` (Golpe Súbito avisa; Medo em Massa pede SAB a quem estiver a até 3 m do alvo, amedrontado até o começo do seu turno).
- Clarão Protetor Aprimorado (Luz 2024, 6º): na reação (`opcoesDeAjuda`, 20-mesa/090), o alvo ganha 2d6 + SAB PV temporários.
- Forma Estrelada: botão na Forma Selvagem (`CONSTELACOES`, `poeConstelacao`, ações `estrela`/`estrelaliga`/`estreladesliga`). Arqueiro vira arma
  temporária (attr SAB, radiante, `w.estrela`); Cálice em `conjuraMagia` (`calice`); Dragão só como lembrete; troca no 10º; some no descanso longo.
- Bárbaros 2024 (`aoEntrarEmFuria`, chamado em `dxtog` ao ligar a Fúria): Árvore do Mundo ganha PV temporários = nível e botão Força Vital
  (`forcaVital`, d6 × bônus de fúria em quem estiver marcado a até 3 m); Coração Selvagem escolhe Águia/Lobo/Urso (`f.feraFuria`; Urso nas
  resistências de `defesasDaFicha` com a fúria ligada).
- Companheiro Primitivo (Mestre das Feras 2024): `COMPANHEIROS`, `companheiroMonstro`, `companheiroCria` em 20-mesa/150 (token com `dados.mon`,
  `compSrc`); botão na linha da Marca do Caçador.
**2026.12.24-x ✅:** Dragão da Forma Estrelada (`minimoDoDragao` → `extra.min` em `rolaD20`, d20 mínimo 10 em testes de INT/SAB, ferramentas e na
concentração de `concTeste`, 20-mesa/130); Rajada de Cura e Dano (botão Mão da Cura na linha `sb_raj`, sem Foco); Orientação (`EFEITO_MAGIA['orientação']`
com `dk:'1d4'`, novo campo de efeito lido por `vantagemNoTeste` nos testes); Escuridão, Muralha de Força e Muralha de Pedra como zonas (`ZON`; a Escuridão
já entra na regra de visão por `MAGIAS_QUE_TAPAM`).
**2026.12.24-z ✅:** Galhos da Árvore (bárbaro da Árvore do Mundo 6º, botão em fúria → `galhosDaArvore`: reação, alvo marcado a até 9 m, FOR
CD 8+FOR+prof, quem falha fica com `vel0` até o fim do turno; o puxão é à mão); Passo Distante (`botaoDaMagiaAtivaHTML` na faixa "Concentrando em",
`passoDistante` gasta a ação bônus e avisa); Aljava Veloz (`ataquesPorAcao` ganha o ataque bônus de 2 com arco/besta enquanto concentra; a chave do
cache `ATQI` agora inclui `f.conc`).
**Dados 3D (2026.12.25-b) ✅:** `lib/dados3d.js` = @3d-dice/dice-box-threejs 0.0.12 minificado (three.js + cannon-es, MIT;
licenças em `lib/LICENCAS-dados3d.txt`), publicado com hash por `construir.js` (`window.DADOS3D_URL`) e baixado só na primeira rolagem.
`src/mod/dados3d/`: `gruposDoDetalhe(det)` lê o detalhe da rolagem ("2d20[14,7]"), `notacao` monta "2d20+3d8@14,7,..." (resultado fixo:
o sorteio continua sendo o `rnd()` do site; só d4–d20, até 20 dados), `rolar` põe na fila, cor = `--acc`/`--accInk` resolvidas.
`10-nucleo/095-dados-3d.js`: `dados3dMostra(det)` chamado em `show()` e em `puxaRolagens` (rolagens dos outros na mesa, menos as secretas);
liga/desliga em `PF.ef.dados3d` (perfil → Efeitos, ligado por padrão) e respeita "menos movimento". Teste `testes/dados3d.py` (SwiftShader).
Cyberpunk ainda não: o detalhe das rolagens dele não tem o formato `NdX[...]` (fica para a conta do Cyberpunk, se quiser).
**Leva seguinte ✅:** comandar o Companheiro Primitivo (`companheiroComanda`, botão Comandar na linha da Marca: gasta a ação bônus e abre o Golpe
da fera por `abreAtaqueDoToken`); Fúria Bestial (11º: "Ataques Múltiplos" nos traços da fera; `ataquesDoMonstro` agora lê também `mon.tr`, o que conserta
o número de ataques das invocações); Animar Objetos 2024 (`OBJETOS_ANIMADOS`, `objetoAnimadoMonstro`, `animarObjetosHTML` ao conjurar na mesa,
`act.objanima` → `animarObjetosCria`, tokens com `invMag` somem com a concentração; botão "Comandar objetos" em `botaoDaMagiaAtivaHTML`);
Círculo de Poder (`ZON['círculo de poder']` com `em`+`cp`, `circuloDePoderProtege(t)`: vantagem em `ajusteDaSalvaguarda` contra magia e `cp` no resultado,
que zera o dano em `danoDaSalvaguarda` quando passa numa salvaguarda de meio dano). Animar Objetos de 2014 (tabela antiga) ainda sem automação.
**2026.12.25-g ✅ (leva 1 do plano de padronização):** `40-ficha/195-fim-de-combate.js`: `fimDeCombateNaFicha` (recursos `rest:'combate'` voltam;
`dmgX` furia/armasag/votoini desligam), chamada por `combateAcabouNaMinhaFicha` (de `desenhaIniciativa`, quando a iniciativa some) e no descanso longo;
o descanso curto também zera `rest:'combate'`; `exaustaoAposDescansoLongo` tira 1 nível do token. `conjuradorDeGuerra` (vantagem em `semConcentracaoRola` e
`rolaConcentracao`); Atirador de Elite e Atirador Mágico ignoram três quartos de cobertura (`cobertura`, 20-mesa/080).
**Fila:** Animar Objetos de 2014, outras magias de duração sem automação (ver auditoria), subclasses restantes da auditoria.
**Leva 4, parte 1 (2026.12.25-p, publicada pela conta 2):** dano extra preso à concentração (Marca do Caçador, Bruxaria e Favor Divino de 2014:
`o.conc` em `DMGX` + `dxOn`, 10-nucleo/080; `conjuraMagia` limpa o desligado ao conjurar); Bênção fora do `DMGX` na mesa (o efeito do token já soma);
empurrões automáticos (Mão Aberta e manobra Empurrão `ef:{emp,mt:4.5}`; Explosão Repulsiva `explosaoRepulsiva` em 40-ficha/160; Onda Trovejante
em `EFEITO_MAGIA` com `emp`/`mt` em `efeitoMolde` e `efeitoTemNumero`); aviso de `empurra` com a distância certa. Testes em `testes/subclasses_mesa.py`.
Junto, na mesma versão: **A6** Sortudo e Matador de Magos de 2024 (`salvaguardaOpcoes`: Sortudo nas duas edições, `Mente Protegida` com `passa`; `feridoPorMatadorDeMagos`
→ `after.matador` → `semConcentracaoRola(dc, matador)` com desvantagem); **A7** Destruições em magia (`40-ficha/165-destruicoes.js`: `DESTRUICOES`, `destruicoesNoAcerto`
entra no fim de `situacaoOpcoes` com ids `dm_*`, `destruicaoAplica` pede a salvaguarda e prende à concentração, `destruicaoConjurada` guarda `f.destPend` e o acerto
usa a opção `v:'j'` sem gastar espaço); **A10** Golpe Atordoante de 2024 (`efOk` no `pedeSalvaguarda`, aplicado por `efeitoDeQuemPassou` em `svcond`/`svdano`;
moldes com `rot` para não se substituírem), `criticoDoAssassino` (2014), Metamagia Elevada (`CB.metaElevada` → `dados.elev` → `ajusteDaSalvaguarda`) e Estendida de
2024 (`f.concEstendida` → `conjuradorDeGuerra`). Testes em `testes/subclasses_mesa.py` (62); `montaria.py` concentra na Marca antes de testar.
**Leva 4, parte 2 (2026.12.25-r):** **A11** "Usar de novo" (`40-ficha/166-magia-de-novo.js`: `MAGIA_DE_NOVO` com a ação por edição e o que muda,
`botaoMagiaDeNovoHTML` na faixa de concentração via `botaoDaMagiaAtivaHTML`, `usarMagiaDeNovo` → `pedeAcao` → `conjuraMagia(i,'free',f.concNv)` com `CB.deNovo`;
doCast com `deNovo` não chama `conjuracaoReage`, não invoca, não cria zona, não recomeça a concentração; `f.concNv` guarda o círculo). **A12** truques em `EFEITO_MAGIA`
(Toque Chocante `sr` → `temReacaoLivre`; Raio de Gelo `vp:-3`; Toque Arrepiante `scura` → `danoAplica` recusa cura; Chicote `emp` com `mt:-3`: `empurra` com metros
negativos puxa, sem passar de quem puxou; Lasca Mental `ds:'-1d4'`). **A13** em parte: `40-ficha/167-dissipar-reviver.js` (`dissiparMagia`: efeitos com nome de
magia do catálogo, até o círculo do espaço saem, acima teste contra 10 + círculo; `revivificar`: cura 1 com o nome da magia, que passa por `curaMorto`);
Liberdade de Movimento e Recuo Acelerado em `EFEITO_MAGIA` (texto no token).
**Leva 4, parte 3 (2026.12.25-s):** **A16** em parte: `40-ficha/065-talentos-de-golpe.js` (`TALENTOS_DE_GOLPE`, `talentosDeGolpe` no fim de `situacaoOpcoes`,
`talentoDeGolpeAplica` em `situacaoAplica`; `tipoDaArma` lê `w.tipo` ou a tabela `WP`): Atacante Selvagem (`p.selvagem` → `melhorDeDuas` em `act.dano`, rola o dano
inteiro duas vezes), Esmagador (empurra 1,5 m; crítico `ac:1`; sem conferir o tamanho), Perfurador (só o dado a mais no crítico; a rerrolagem de um dado não),
Retalhador (`vp:-3`; crítico `aa:-1`), Mestre de Escudo (derrubar ou empurrar, `pedeSalvaguarda` FOR). Combate com Armas Grandes de 2024: `minimoDaArma` → `after.minArma`
(090-dados) → `rolaPartes(..., minArma)` só na primeira parte. O de 2014 (rerrolar 1 e 2) ainda não.
**Leva 4, parte 4 (2026.12.25-u):** Investida (`investida`/`investidaemp`, grupo por turno em `TALENTOS_DE_GOLPE`), Agarrador (`vantagemNoAtaque`: vantagem contra
quem tem efeito `agarrado` com `src` = você), Curandeiro (piso 2 no `rolaExpressao` da cura em doCast), Líder Inspirador (`liderInspirador` no fim de
`curto`/`longo`: `aplicaDanoDe(..., 'temp')` para até 6 aliados a 9 m). **A17** em parte: `40-ficha/175-varinhas-cajados.js` (`MAGIAS_DE_ITEM` por chave do
catálogo, `magiasDosItens` em `norm` e `desenhaFicha` cria magias `tag:'item'` com `def.carga`/`def.custo`/`def.cd`; `custoDaCarga` no doCast, no estorno e
no menu). Falta: poções com efeito e armas especiais (Espada Flamejante, Ladra de Vidas), mais cajados (Poder, Magos, Florestas).
**A18** em parte, na mesma versão: `veFonteDoMedo` (060: amedrontado só dá desvantagem com a fonte à vista: mesmo andar, sem parede, invisível só com
visão do invisível); `efeitosPassamTempo` (060, chamado por `relmais` e pelo descanso do grupo: desconta 10 rodadas por minuto de `e.rest` e tira os
vencidos); descanso do grupo (`descansoDoGrupo` em 120 grava `dados.desc` no objeto `rel` do relógio, sem tipo novo no banco; `descansoDoGrupoConfere` em
`atualizaCalendario` mostra o pedido uma vez por id, guardado em `localStorage`; `act.grupodescaplica` roda `act.curto`/`act.longo` na ficha da mesa).
**Fila da leva 4:** Combatente Montado; Auxílio (precisa de PV máximo extra), Globo de Invulnerabilidade e Campo Antimagia (zonas), subclasses (A14, A15), talentos de 2024 (A16),
varinhas e poções (A17), regras gerais (A18); Metamagia Cuidadosa, Potencializada e Duplicada ainda só em texto.
**Leva 4, parte 5 (2026.12.25-x): subclasses mais jogadas (A14/A15, em parte).** `40-ficha/192-subclasses-mais-jogadas.js` (base):
`temSubclasse(f, classe, chave, nível2014, nível2024)`, `recursoPorNome` (em 2014 vários recursos vêm do texto da subclasse com id `sub_<classe>_<chave>_N`).
Esculpir Magias (`esculpirMagias` no começo de `pedeSalvaguarda`: até 1 + círculo aliados saem da salvaguarda de evocação); Presságio/Prodígio
(`pressagioRola` no `act.longo`, `f.pressagio`; opção no `salvaguardaOpcoes`, aplicada com `o.pressagio`; recurso `pressagio` em 2024 com os valores);
Preservar a Vida e Santuário Crepuscular (botões no Canalizar Divindade); Manto de Inspiração (botão na Inspiração de Bardo);
Espírito Guerreiro do Samurai (efeito `aa:1` + PV temporários); Ira do Mar (2024, botão na Forma Selvagem: CON, SAB d6 de frio, empurra 4,5 m);
Surto de Magia Selvagem (`surtoSelvagem` depois de conjurar com espaço: d20, e d100 no surto); Ira da Tempestade (reação ao dano em
`reacaoFicha` com `apos`, que `reacaoResolve` chama depois do dano; recurso `iratemp` em 2024). Botões: `botoesExtrasDoRecurso` em `recursosHTML`.
Falta: Totêmico (o animal não fica guardado na ficha), Cavaleiro, Pastor, Inspiração em Combate, Ajuda da Terra, Afinidade Elemental (falta
escolher o tipo de dragão), tabela do Surto (só mostra o d100) e Presságio para rolagens dos outros.


- Parte 5b: escolhas `totem` e `dragao` (`escolhas.js`); `escolhaDe(f,grupo)`, `afinidadeElemental` (no `dm` de `160-magias`) e `totemDoLoboAjuda` (em `vantagemNoAtaque`), em `40-ficha/192`. `totemDaAguiaProtege` (desvantagem em oportunidade). Falta: Urso (resistências já vêm do texto?), Alce, Tigre.
- Parte 6 (2026.12.25-z): Totem do Urso em `defesasDaFicha` (`totem.urso`); Inspiração em Combate: `inspiracaoEmCombate` + botão `bidano` no `show` (soma ao `MP.dnPend`, `tipoSomaPrimeiro`) e `inspiracaoDefesaOpcao` em `reacaoFicha`; `ajudaDaTerra` (forma, 2024) e `espiritoDoUrso` (Pastor 2014, sk `xge14_pastor`). Falta: Sintonia Totêmica (14º), Falcão/Unicórnio do Pastor, Cavaleiro Arcano, tabela da Magia Selvagem.
- Parte 7a: Sintonia Totêmica (bárbaro Totêmico de 2014, 14º, escolha `totem14`: `urso14`/`aguia14`/`lobo14`) em `40-ficha/192`:
  `sintoniaTotemica(f, animal)`; Urso → `sintoniaDoUrsoAtrapalha` (desvantagem em `vantagemNoAtaque` de quem ataca outro estando a 1,5 m do bárbaro);
  Águia → `sintoniaDaAguiaVoa` (voo = deslocamento em `movimentoDe`); Lobo → `sintoniaDoLoboAlvos` + botão "Derrubar (ação bônus)" no `show`
  do dano (`act.loboderruba`: `pedeCondicoes` caído e gasta a ação bônus). Ícone 🐺 (`paw`).
- Parte 7b: Pastor (2014) `espiritoDoPastor('falcao'|'unicornio')` (botões no Espírito Totêmico; `f.dmgX.falcao/unicornio`, desligam no
  fim do combate) e `curaDoUnicornio(f, jaCurados)` (chamada junto do Cálice no `conjuraMagia`: nível de druida para aliados feridos a 9 m).
  Falcão só avisa (a reação do druida para dar vantagem fica com quem joga). Cavaleiro Arcano: `golpeMisticoMarca` (na rolagem de
  ataque com arma, 090-dados) põe efeito `gm` (novo no `efeitoMonta`) até o fim do próximo turno; `golpeMisticoVale` em `ajusteDaSalvaguarda` dá
  desvantagem contra magia (`mg`) de quem marcou (não some na primeira salvaguarda, só no fim do prazo). Tabela `SURTO_SELVAGEM`
  (50 faixas, palavras nossas) e `efeitoDoSurto(d100)` no aviso do surto.
  Magia de Guerra (2014: `magiaDeGuerra(f, círculo)` no doCast) e Investida Arcana (`investidaArcana(f)` no Surto de Ação) só avisam.
  Presságio em outros (2026.12.26-q): `pressagioEmOutro(valor)` (botões 🔮 no recurso, alvo marcado) põe efeito `pres` (novo no `efeitoMonta`);
  `pressagioDoToken(t)` troca o d20 da próxima salvaguarda em `salvaguardaRolaMonstro` (criaturas do mestre) e na salvaguarda do jogador (mod/mesa/900) e tira o efeito.
  Falta: Presságio em ataques e testes de outras criaturas (só salvaguardas por enquanto).
- Parte 8 (2026.12.26-t): Presságio também no ataque (`pressagioDoToken(src)` em `rolaD20`, 090-dados; testes testes/mesa.py).
  Ira do Gênio: escolha `genio` (dao/djinni/efreeti/marid) em escolhas.js e entrada `genio` no `DMGX` (+ proficiência, `tp` do gênio,
  1×/turno em `SIT`); só ataques com arma (magias de ataque ficam de fora por enquanto). Lamentos do Túmulo (ladino Fantasma):
  `lamentoMarca` em `situacaoAplica` quando o Furtivo entra, `lamentoPode`/`lamentoDoTumulo` + botão 👻 no dano (outra criatura marcada a até
  9 m do primeiro alvo, metade dos dados do Furtivo, necrótico, gasta o recurso).
  Falta: Ira do Gênio em ataques mágicos; Amigo da Morte (17º); Vingador Implacável (aviso); testes de atributo com Presságio.
- Parte 9 (magias mais usadas, 2026.12.26-v): levantamento de ~80 magias populares (script de auditoria: MG.porNome + EF_MAG, ZON, MAG_OP,
  INV_MAG, MAGIA_DE_NOVO, DESTRUICOES, RES_MAG). Quase todas já estavam cobertas. Novas em `40-ficha/196-magias-mais-usadas.js`:
  Auxílio (`auxilioAoConjurar` no doCast; `f.pv.auxilio` somado em calc e tirado no descanso longo; `aux` no efeito → `auxilioNoToken`
  no aparelho dono, em `poeEfeito`). Guardião da Fé: `ZON` (`ent ini`, só inimigos) + `AREA_FIX` 3 m; o limite de 60 de dano fica com o mestre.
  Falta: conferir no uso real (mesa com mestre e jogador) as de efeito: Bênção, Velocidade, Lentidão, Padrão Hipnótico, Polimorfia, Banimento.
- Parte 9b: `testes/magias_mesa.py` (grupo 2): mestre e jogadora numa mesa simulada, em combate. Conjura Bênção, Velocidade (derruba a
  concentração anterior), Lentidão, Padrão Hipnótico e Medo (área posta em cima do alvo), Banimento, Polimorfia e Auxílio; confere o efeito
  ou a condição em quem falhou. Todas passaram sem mudar o código. 24/12: + Escudo da Fé, Imobilizar Monstro, Sono, Fogo das Fadas e
  Raio Guiador (com CA 1 para acertar; o efeito chega ao mestre em até ~2 s, o teste espera). Os nomes seguem a renomeação da leva 11.
- Parte 9c (2026.12.27-c): magias_mesa com Arma Espiritual e Esfera Flamejante achou dois erros. Arma Espiritual de 2014 (sem
  concentração) nunca mostrava "Usar de novo": agora `ficha.magiaAtiva`/`magiaAtivaNv` (`ficaAtivaSemConcentrar`, 40-ficha/166, marcada no
  `preparaEfeitoDaMagia`), faixa "Magia ativa" na ficha (`fimmagiaativa`), e o fim do combate tira. Esfera Flamejante movida não feria:
  `moveZona` usa o gatilho `mov` quando a zona tem `z.mov`, e `zonaGatilho` aceita qualquer gatilho com `mov`.
- Parte 9d (2026.12.27-h): `extrasDoAtaqueMagico(ficha, contas)` (10-nucleo/081) devolve as partes de Bruxaria, Marca do Caçador (só 2024),
  Maldição da Lâmina e Ira do Gênio; `danoDoAtaqueMagico` (mod/ficha/161) soma ao `after` do ataque mágico (com `partes` por tipo).
  Antes, só ataques com arma somavam (extrasDoAtaque). magias_mesa: + Escuridão (tapa a visão), Convocar Relâmpagos e Rajada com Bruxaria.
  A Ira do Gênio em magia não marca o 1×/turno (fica com quem joga, o nome diz "1×/turno").
- Parte 9e (2026.12.27-k): Ira do Gênio em magia marca o 1×/turno (`umaVez`/`umaVezDe` no `after`, marcados em `rolaDanoNosAlvos`;
  `extrasDoAtaqueMagico(ficha, contas, token)` pula se `situacaoUsou`). Presságio em testes e salvaguardas rolados na ficha:
  `comVantagem` passa `presDe` (chk e sv) e `rolaD20` usa o Presságio de quem rola. Teste novo na mesa: Repreensão Infernal
  (oferecida ao sofrer dano, abre a magia mirando o atacante, pede a salvaguarda dele).

**24/12/2026 — a frente passou para a conta 1 (pedido do dono).** Levantamento novo das pendências (agente auditor): a maior parte
da lista acima já estava feita. Fila em 4 levas: (1) itens e magias de apoio; (2) magias (Lufada de Vento empurra, Porta Dimensional,
Aprimorar Atributo, Animar Mortos e Invocar Dragão como token); (3) ~15 características de subclasse de 2024 que ainda são só texto
(Alma Cortante, Sombra, Elementos, Evocador, Celestial, Lua, Glória, Anciões, Mecânico, Enganação, Dança, Caçador 7/11, Fanático 10,
Árvore do Mundo 10, Arquifada/Grande Antigo/Selvagem 6); (4) o resto (Combate com Armas Grandes de 2014, metamagias Cuidadosa/
Potencializada/Duplicada, cajados do Poder/Magos/Florestas/Trovão/Defesa, Animar Objetos de 2014, Alce e Tigre, Combatente Montado,
Globo de Invulnerabilidade, Campo Antimagia, Toque Curativo e Grito Pavoroso das invocações, Galhos da Árvore e Esmagador).
- Leva 1 (2026.12.27-l): Vingador Implacável (`vingadorImplacavel`, 40-ficha/192, chamado em `efeitosDeTerAtacado` quando um ataque
  de oportunidade acerta: aviso de meio deslocamento; em 2024 o alvo fica com `vel0`). Amigo da Morte (Fantasma 17º: `lamentoDoTumulo`
  fere as duas criaturas). Arma Mágica (`armaMagicaAoConjurar`/`armaMagicaBonus`, 40-ficha/196; `ficha.armaMagica {nome,b,semConc}`,
  somada em `contaDoAtaque`; 2014 só com concentração, 2024 até o descanso longo). Restauração Menor/Maior (`restauracao`,
  `restauraCondicao`, `semCondicao`, mod/ficha/167; objeto `cnd` ganhou `rmc` = condições a tirar; exausto desce um nível).
  Reviver os Mortos, Ressurreição e Ressurreição Verdadeira (`MAGIAS_DE_REVIVER`). Novo `40-ficha/197-pocoes-e-armas-especiais.js`:
  `POCOES_COM_EFEITO` (Força de Gigante soma em `fontesFx` por `ficha.pocoes`; Voo em `movimentoDe`; Heroísmo, Invisibilidade,
  Velocidade, Resistência, Crescimento, Vitalidade e Veneno no token via `pedeCondicoes`), `bebePocao` (chamada por `act.itusar`
  quando o item não tem `uso`), faixa "Efeito ativo" (`faixaDosEfeitosAtivosHTML`, `act.fimpocao`/`fimarmamagica`).
  `ARMAS_ESPECIAIS` (Espada Flamejante com `arma.acesa` e `act.acendearma`; Ladra de Vidas e Espada Afiada com dados só no crítico;
  Matadoras contra o `tipoM` de todos os alvos marcados) em `extrasDaArmaEspecial` (fim de `extrasDoAtaque`); `ganhaArmaMagica` guarda
  `arma.mk`. As chaves dos itens mágicos vêm com `m_` (`semPrefixo`). Testes: `testes/apoio_itens.py` (grupo 4), magias_mesa
  (Restauração Menor no token do mestre, Poção de Velocidade) e subclasses_mesa.
- Leva 2 (mesma versão 2026.12.27-l): Lufada de Vento (`EFEITO_MAGIA` com `emp`/`mt` 4,5 e `MAGIA_DE_NOVO` com ação bônus);
  Aprimorar Atributo (`MAGIAS_COM_ESCOLHA` com a chave nova `tk` = vantagem só nos testes do atributo; `tk` entra em `efeitoMolde`,
  `efeitoMonta`, `vantagemNoTeste` e na descrição do efeito). Teleporte: novo `mod/mesa/155-teleporte.js` (`comecaTeleporte`,
  `teleporteNoToque`; `MAPA.tele` atendido no começo de `ferramentaAperta`), `MAGIAS_DE_TELEPORTE`/`teleporteDaMagia` em mod/ficha/161
  (Passo Nebuloso 9 m, Passo Trovejante 27 m e Porta Dimensional 150 m levando um aliado marcado a até 1,5 m, Passo Distante 18 m;
  o Passo Distante de novo, mod/ficha/190, também usa o toque). Invocar Dragão em `MAGIAS_DE_INVOCAR` (formas = tipo do sopro; ataque com
  `sv` vira entrada de salvaguarda com `conta.dc` em `monstroInvocado`; `ataqueDoInvocado` separado). Animar Mortos: `mortosAnimadosHTML`/
  `mortosAnimadosCria` (mod/mesa/150; SRDMON `srd_skeleton`/`srd_zombie`, 1 + 2 por círculo acima do 3º, tokens com `animDe`/`animSrc`,
  sem concentração) e `act.animamortos`. Testes em magias_mesa.
- Leva 3 (2026.12.27-m): novo `40-ficha/198-subclasses-de-2024.js`. `danoDaSubclasseNaMagia` (substitui a chamada de `afinidadeElemental`
  no `dm` de mod/ficha/161 e a chama dentro): Evocação Fortalecida (+INT em evocação de mago, 10º) e Alma Radiante (+CAR em radiante
  ou fogo, Celestial 6º; o 1×/turno de 2024 fica com quem joga). `truquePotente` em `danoComSalvaguarda` (metade no sucesso de truque;
  o meio dano no erro de truque de ataque de 2024 ainda não). `caDasFormasDoCirculo` em `caDaForma` (055: CA da fera no mínimo 13 + SAB,
  Lua 2024). Lâminas Psíquicas (Lâmina da Alma, chave `alma`): `laminasPsiquicas`/`sincronizaLaminasPsiquicas` (chamada em
  `desenhaFicha`) põem duas armas `psi: 1` em `ficha.armas` (1d6 e 1d4 psíquico, acuidade e arremesso). Passo das Sombras (`passoDasSombras`,
  botão no recurso `ki`: ação bônus, `comecaTeleporte` 18 m e efeito `aa`/`uma`). Artes das Sombras: Escuridão na lista da Sombra
  de 2024 (regras.js) e `RECURSO_MAGIA.escuridao = 'ki'`. Destruição Inspiradora (`destruicaoInspiradora`, botão no `canal_p` da Glória de
  2024: 2d8 + nível divididos por igual entre aliados a até 9 m). Presença Zelosa (`presencaZelosa`, recurso `sb_zel`: até 10 aliados a 18 m
  com `aa` e `sm` até o seu próximo turno). Resiliência Celestial (`resilienciaCelestial`, no fim de `act.curto`/`act.longo`).
  Botões: `botoesDaSubclasseNoRecurso`, chamada no fim de `botoesExtrasDoRecurso` (192). A Aura de Proteção Natural dos Anciões já
  funcionava pelo texto (`publicaAuras` + `defesasNoTexto`). Testes em subclasses_mesa.
  Escapar da Horda (Caçador 7º): `escaparDaHorda` em `vantagemNoAtaque` (mod/mesa/060), lido de `ficha.esc.cacador14/cacador24`.
- Leva 3, parte 2 (2026.12.27-n): `reacoesDaSubclasse` (40-ficha/198, no fim de `reacaoFicha`): Fuga Nebulosa (Arquifada 6º,
  Passo Nebuloso como reação com `mag`/`cast`, o toque vem de `teleporteDaMagia`) e Campo Protetor (Psíquico 3º, só em você; gasta `psi`,
  reduz dado + INT). Explosão Elemental (Elementos 2024, 6º: `explosaoElemental`, 2 Focos, escolha do tipo, `pedeSalvaguarda` nos inimigos
  marcados). Leva 4 adiantada: Combate com Armas Grandes de 2014 (`minimoDaArma` devolve -2 com a escolha `grandes`; `sorteiaComPiso` em
  090-dados rerrola uma vez o que sair até 2; `rolaPartes` passa o negativo) e Magia Cuidadosa (`COMBATE.metaCuidadosa` em `metaGasta`,
  `magiaCuidadosa` em `pedeSalvaguarda`: até CAR aliados saem; em 2014 avisa a metade do dano).
  Ainda da leva 3: Campo Protetor em aliados, Sintonia Elemental (Elementos), Restaurar Equilíbrio e
  Bastião da Lei (Mecânico), Invocar Duplicidade (Enganação), Dança, Táticas Defensivas e Presa Superior (Caçador), Raízes Golpeadoras
  (Árvore do Mundo), Fuga Nebulosa (Arquifada), Combatente Clarividente (Grande Antigo), Dobrar a Sorte (Selvagem).
- Leva 4 (no branch, para a próxima versão): cajados em `MAGIAS_DE_ITEM` (Cajado do Poder, dos Magos e das Florestas; custo 0 = à vontade,
  `custoDaCarga` aceita 0 e o botão mostra "À vontade"). Animar Objetos de 2014 (`OBJETOS_ANIMADOS_2014`, `objetoAnimado2014`,
  `tabelaDosObjetos`, `limiteDosObjetos`: 10 + 2 por círculo acima do 5º; Grande vale 2, Enorme 4). Globo de Invulnerabilidade e Campo
  Antimagia: zonas (`AREA_FIX` 3 m, emanação; `EFEITOS_DAS_ZONAS` com `gi: 5` e `am: 1`), `barreiraContraMagia` (mod/mesa/080) e
  `foraDasBarreiras` em `pedeSalvaguarda` (só magias com salvaguarda; ataques mágicos ainda não). Combatente Montado (`combatenteMontado`
  em `vantagemNoAtaque`). Magia Potencializada (`COMBATE.metaPotencializada`, `magiaPotencializada` põe `rr` no dano; `rolaPartes` e
  `rolaExpressao` ganharam o contador `rerola`, `rerolaOsMenores` em 090-dados).
  Falta da leva 4: Magia Duplicada, Alce e Tigre (Totêmico de 2014, não estão nas escolhas), Toque Curativo e Grito Pavoroso das
  invocações, Esmagador (tamanho à mão), Cajado do Trovão e Relâmpago. Galhos da Árvore agora puxa sozinho (`emp`/`mt: -9` no efeito;
  em `poeEfeito`, o empurrão com `vel0` não para o efeito).


**24/12/2026 (noite) — levantamento completo e blocos.** Lista em `automacao-dnd-levantamento.md`, divisão em `automacao-dnd-blocos.md`
(cópia do `DND-BLOCOS.md` do `coordenacao`). Juntados no `claude/dnd-conta1` (versão 2026.12.27-p):
- A · itens (conta 1): fx de item com `desl`, `deslMin`, `voo`/`nado`/`escal` (`it.mov`, lido em `movimentoDe`), `skv` (vantagem em perícia,
  em `act.skr`) e `iniVant`; tipo da Armadura/Anel de Resistência (`botaoDoTipoDeResistenciaHTML`, `act.itrestipo`, no `obs`); Braçadeiras
  do Arqueiro, Marca do Gelo, Espada do Ferimento (`armaEspecialNoAcerto`), Armadura de Adamante (`criticoViraNormal`) e de Mitral
  (`armaduraDeMitral`); poder de item `ef: 'mesa'` (Botas da Velocidade, Capa do Deslocamento) e Anel da Regeneração; magias de item à
  vontade (custo 0) e 1×/dia (custo `'dia'`, vira `usos`); Colar de Bolas de Fogo.
- B · talentos e espécies (agente): `40-ficha/199-talentos-e-especies.js`, teste `talentos_especies.py`.
- C · classes de 2024 em níveis altos (agente): `40-ficha/201-classes-de-2024-altas.js`, teste `classes_altas.py`.
- D · magias (agente): `20-mesa/061-magias-que-faltavam.js`, entradas em `EFEITO_MAGIA`/`MAGIA_DE_NOVO`, teste `magias_faltavam.py` e casos
  novos em `magias_mesa.py`; corrigiu `efeitoMolde` (sr, scura, vel0, dk não chegavam ao token).
- E e F · subclasses de 2014 (agentes): `40-ficha/202-subclasses-de-2014-a.js` (`temSub14a`) e `203-subclasses-de-2014-b.js` (`temSub14`,
  confere a chave crua com o prefixo do livro), testes `subclasses14_a.py` e `subclasses14_b.py`.
- K · livros extras (outra conta): `40-ficha/208-livros-extras.js`, teste `livros_extras.py`.
- Corrigido na junção: a Explosão Elemental e a Escuridão do monge da Sombra usavam o recurso `ki` (de 2014); o de 2024 é `foco`.
  O que cada bloco deixou de fora está no fim do relatório de cada um (registros de 24/12 20:00) e segue para a próxima rodada.
- Bloco L (conferência, conta 2, branch `claude/dnd-conferencia`): `testes/dnd_conferencia.py` joga numa mesa simulada (mestre e jogadora)
  Globo de Invulnerabilidade, Campo Antimagia, Fuga Nebulosa, Campo Protetor, Magia Potencializada e Cuidadosa, Explosão Elemental,
  Galhos da Árvore, Vingador Implacável, poções (Velocidade, Heroísmo, Resistência) e Botas da Velocidade. Corrigido: a área do Globo e do
  Campo Antimagia não guardava `gi`/`am` (`zonaMolde`, 20-mesa/080; o Globo num círculo maior sobe em `miraAreaDaMagia`); os dois barram
  também dano direto e efeito sem salvaguarda (filtro em `conjuraMagia`, depois do ataque, que já tem `ataqueMagicoBarrado`);
  `deslocamentoDe` não multiplica dois "dobra o deslocamento" (vale o maior que acelera e o maior que freia).

**25/12/2026 (tarde) — a conta 4 assumiu a frente (a conta 1 parou).** Blocos H, I e J: `40-ficha/209-homebrew-1.js`, `210-homebrew-2.js` e
`211-warcraft.js`, com os passos dos botões em `mod/ficha/` de mesmo número. Os três acrescentam ações a `ACOES_DOS_LIVROS` e `PASSOS_DOS_LIVROS`
(208), que ganharam: `escolhas(situacao)` (pergunta antes de gastar; a resposta vem em `situacao.escolha`), `custo(situacao)` (gasta mais de um
ponto), `eco` como função e recurso com `max: 0` = sem limite. `somaDosItens` ganhou `ini`, e `mais` negativo agora baixa o atributo.
- **Subclasses do Livro do Jogador (212):** `daBase(classe, chave, nivel2014, nivel2024)` confere a subclasse sem confundir com livro extra
  (`NUNCA` = não existe naquela edição); `reserva: { id, nome, n }` paga com outro recurso quando acabam os usos; `ficha.maximiza`
  (`danoMaximoDaMagia`, em `preparaEfeitoDaMagia`) para Sobrecanalizar e Ira Destrutiva; reações novas em `reacoesDaBase` e `REGRAS_DE_AJUDA`.
- **O levantamento por nome tem falso positivo:** já existiam com outro nome Ataque Dirigido (Golpe Guiado), Presságio Maior, Bênção do Obscuro e
  Constelações Cintilantes. Confira antes de escrever.
- **Tasha e Xanathar (213):** `deSuplemento(classe, chave, nivel)` (2014 no nível do livro, 2024 a partir do 3º) e `doXanathar` (quando a de 2024 tem o
  mesmo nome); `acao.numero` pergunta um valor que só a mesa sabe; `devolveDanoDoJuramento` (sofre de volta sem reação);
  `recuperaDisparoOuEspirito` (na iniciativa).
- **Classes e itens (214):** `pisoDaPericia` (d20 mínimo em perícia), `cargasDaArma`/`tiraCargas` (cargas por chave do catálogo),
  `salvaguardaDoItem` (pw com `ef: 'sv'`), `anelDaEvasao`, `escudoApanhaFlechas`.
- **Outros livros oficiais (215):** Faerûn, Ravenloft, Arcana Unleashed, Eberron 2024, Drops, Wildemount, Fizban, Gigantes, Guia do Mestre de 2014 e
  Dragonlance. Reedições de 2024 reaproveitam a versão antiga: `ehCantante`/`cantanteDe2024` (203), `ehFantasma` (192), `forcaDoTumulo24`, `quedaDosOficiais`.
  Criaturas: `ecoDe`, `dracoDe`, `vestDe`, `reanDe` (marca no token = id do dono). Teste: `testes/livros_oficiais.py`.
  À mão: usar o dano da reação do draco, Pedra do Transmutador, ligação do teleporte à penumbra, rerrolar o d20 do Deslocamento Temporal (só avisa).
- **Livros de fãs (216):** Tal'Dorei, Explorando Eberron, Runeterra/DMs Guild, Planeshift, Bruxa-Rainha, Pistoleiro, UA e o que está completo dos Novos
  Arquétipos. Teste: `testes/livros_de_fas.py` (também acusa id de botão repetido em `ACOES_DOS_LIVROS`).
  À mão: crítico de 18 a 20 contra um alvo (Conto da Arrogância, Nimbo), Explosão Sanguínea, Elo Carmesim, Âncora Gestalt, Fúria Elemental dos Forjados,
  Reviravolta do Destino, Arma Perfeita, tiros Perfurante e Violento, Crítico Hemorrágico. A CD do Fogo Neles não está no catálogo: usa 8 + proficiência + DES.
- **Novos Arquétipos sem regra completa:** o catálogo (`livros6.js`) só tem um resumo de ~45 das 61 subclasses, sem dado, CD ou duração. Precisa do texto da
  regra (com o dono) antes de automatizar. Não inventar.
- `embrulhaAcao` só guarda bem um embrulho por ação do módulo: para `longo`, ponha a chamada dentro de `act.longo` (mod/ficha/900).
- **Prestígio e cozinha (217):** 12 das 14 classes de prestígio (Mestre dos Nove e Viajante Estranho são só texto), petiscos que agem em quem recebe (`PETISCOS_NA_MESA`, mod/ficha/217),
  Lâmina de Guerra e Sábio da Espada, sobras do Místico. `comLimite(id, maximo, passo)` conta usos de habilidade sem contador no catálogo (`ficha.res.up_<id>`).
  Teste: `testes/prestigio.py`. À mão: poço de retardo do Cruzado (o catálogo não diz o tamanho), transformações de 2 pontos do Guerramorfo, Lâmina Fantasma do Místico.
- **Manobras do Adepto:** `manobras.js` só tem a regra das do Coração de Ferro; as outras oito disciplinas têm só o nome. Precisa do texto (com o dono).
- **Relógios da ficha (mod/ficha/218):** marca nova em `ficha.dmgX` que dura um tempo entra em `RELOGIOS_DAS_MARCAS` ([nome do efeito, rodadas]). O efeito no token conta o tempo;
  quando some, a marca desliga. Os tokens só são baixados com o mapa aberto: depois de recarregar, o relógio se acerta ao abrir o mapa. Sem mesa o tempo não passa: sai no descanso ou no botão.
- **Fechamento (25/12, noite, conta 4).** Últimas magias (`mod/ficha/219`): linhas novas em `EFEITO_MAGIA`, `MAGIAS_COM_ESCOLHA` (a opção pode trazer `d`, que muda a própria magia)
  e `EFEITOS_DAS_ZONAS` (`sv`, `fica`, `camadas`); `CRIATURAS_DO_BESTIARIO` põe monstros do SRD no mapa (`poeVariasCriaturas`, mod/mesa/150); `CONTAS_DAS_MAGIAS`; `drenaVida`.
  Efeitos novos no token: `adist` (desvantagem de arma à distância contra ele), `semres` (perde a resistência), `crt` (crítico a partir de). Em `MAGIA_DE_NOVO`: `ef` e `pergunta`.
  Pergaminhos, Bastão da Absorção, Vorpal e Broche Escudo (`220`, `item.magia`). Subclasses que estavam à mão (`221`): o botão aparece por `temHabilidade(ficha, nome)`, que
  vale para a versão de qualquer livro. Testes: `magias_finais.py`, `sobras_de_classe.py`, `homebrew_na_ficha.py`.
- **Fica como texto, de propósito:** ~100 magias sem efeito de combate (Consertar, Sonho, Mansão Magnífica...), Desejo, Aliança Planar, Gaiola de Almas, Bosque Druídico e outras que
  dependem do mestre; o +2d6 da Ruína Elemental e a cegueira perto da Muralha Prismática; a ilusão da Duplicidade no mapa; Majestade Inquebrável (o atacante faz CAR: só avisa).
- **Só com o texto do dono:** ~45 Novos Arquétipos, oito disciplinas do Adepto, Guia Espiritual do Xamã, Aura Terrível, Desabilitar o Fraco, Lâmina Fantasma,
  poço do Cruzado, transformações de 2 pontos do Guerramorfo, tiros Perfurante e Violento, Elo Carmesim: o catálogo não traz a regra completa. Não inventar.
- **Livro de World of Warcraft (222, conta 4, 25/12 à noite), com o PDF do dono:** `catalogos/warcraft.js` traz as 66 magias, 34 itens e 7 invocações (`WARCRAFT.SO`: magia só de uma
  subclasse, `magiaServeNaSubclasse`). O que cada uma faz está em `mod/ficha/222`. Novo nas tabelas: `ok` num efeito (o que sofre quem passa), `mais` (segundo efeito, com outra
  duração), `dura` numa zona (chão que fica depois de magia instantânea), `rcp` (cura ao ser ferido), `rep.dn.cresce`, `ATAQUES_DA_MAGIA`; em `DESTRUICOES`: `cura`, `repete`, `veneno`.
  Botões: totens, Runa e Poder do Sangue, Glaive com fragmento, Funil de Vida, Lacaios Descartáveis. Teste: `testes/warcraft_magias.py`.
  À mão: 24 PV ao todo do Rebrotar (4 turnos, em média), arrastar o token no Devastar e no Golpe Infernal, Marca do Worgen e Azzinoth (ligar no acerto), dano do gelo na Sobrecarga
  (rolado à parte).
- **Monstros de World of Warcraft (conta 4, 25/12 à noite):** `catalogos/warcraftmon.js` (`MONSTROS_WARCRAFT`, 84 fichas: chefes das masmorras e bestiário), baixado depois da primeira
  tela com os do SRD (`DEPOIS`, em `construir.js`). `monstrosDoLivro()` (50-oficina/080) junta os dois; quem só pode usar os do SRD (Conjurar, Animar Mortos) segue em `SRDMON`.
  `fonte` aparece na lista e serve de busca ("warcraft"). Dois números do livro não fechavam com os dados e valeram os PV impressos: Dragão da Revoada Verde (12d20+96 = 222) e Dissipar do
  Dragão da Revoada Azul (5d6 = 17). As fases e o dano contínuo vieram depois (Chefes, abaixo). Teste: `testes/warcraft_monstros.py`.
- **Chefes (conta 4, 25/12 à noite):** formato em `50-oficina/085-chefes.js`: `monstro.fases` (`quando`: zero, metade ou manual), `acao.fase` ('1' a partir da 1ª virada, '1s' só nela),
  `monstro.covil` e `acao.cont*` (dano por turno: sangrar, queimar, veneno). Na mesa, `mod/mesa/160`: o token guarda em `mon.guarda` as ações das próximas fases, `faseQueVira` roda no
  dano (danoNoToken e mpdano) e `viraFase` troca PV, CA, tamanho, ações e usos. `efeito.fch` = ferida que uma cura fecha. Criador e editor em `mod/oficina/085`: os números (vida, dados,
  CD) são sugestão do site. Têm fases: Aku'mai, Alzzin, Tortheldrin, Doan, Ashbury, Whitemane e Illidan (manual). Teste: `testes/chefes.py`.
  À mão: Whitemane reerguer o Mograine, a imunidade da bolha do Doan até o turno dele, queimar por chão. Token que já estava no mapa antes não ganha fases: ponha de novo.
- **Condições dos monstros (conta 4, 25/12 à noite):** `mod/mesa/161` lê o texto da ação (`leAcaoDoMonstro`) e devolve o molde de `poeEfeito`: 240 ações do bestiário com condição, fuga,
  prazo, repetição, segunda falha, empurrão, deslocamento, reações, exaustão e dano por turno. Vale para monstro da Oficina escrito igual ("Falha: ..., e o alvo fica com a condição Caído").
  Entra no ataque (`condicoesNoAtaque`) e no pedido de salvaguarda (`condicoesNaSalvaguarda`). `contE` (chefes) tem prioridade. Novo no molde: `tmx` (tamanho máximo), `exa`, `mais` em
  cadeia (`rot`); em `rep`: `falhaRep`, `falhaDur`. O que depende da cena (engolir, possuir, grudar) volta em `confere` e vira aviso. Investida: só com o movimento contado no combate.
  À mão: o dano extra da investida (o aviso lembra), "falha por 5 ou mais", auras (traços). Teste: `testes/condicoes_dos_monstros.py`.
- **Imagem por fase (conta 4, 25/12 à noite):** `fase.img` (enviada, 256 px) ou `fase.arte` (nome em `TOKENS_GENERICOS`). A imagem não entra em `dados.mon` do token, que viaja inteiro a cada
  mudança: ao virar, `imagemNovaDoToken` (mod/mesa/160) busca na criação da Oficina do mestre pelo id. Se a criação foi apagada, avisa e fica a arte pronta.
- **Auras e engolir (conta 4, 25/12 à noite):** `mod/mesa/162`. `leAura(traço)` lê 19 auras do bestiário e `aurasNoTurno` (em `efeitosNoTurno`, no app do mestre) cobra no turno certo: fim do turno
  do monstro, ou de quem começa/termina o próprio ali. Salvaguarda com `auto: 1` entra sozinha; quem passa ganha o efeito "<aura>: imune". Círculo no mapa por `circulosDoMonstro`.
  `leEngolir` (Behir, Kraken, Remorhaz, Tarrasque, Verme Púrpura): `efeito.eng` no engolido, dano por turno, `dados.engD` soma o dano de dentro e o monstro faz CON no fim do turno.
  À mão: arrastar o engolido junto do monstro, sapos gigantes, Cubo Gelatinoso, Balbucio, terreno difícil de aura. Teste: `testes/auras_dos_monstros.py`.
- **Magias lançadas por monstros (conta 4, 26/12):** `mod/mesa/163` (saiu de `mod/mesa/090`). Duas entradas, um caminho: `monstroConjura` (lista "Conjuração") e `lancaMagiaDaAcao`, para as ~50
  ações que dizem "lança Medo" (`magiasDaAcao` lê o texto: magias, nível, CD, "em si", "duas vezes"). `lancaMagiaDoMonstro` pergunta a escolha (Comando...), gasta uso e ação e passa pela
  Contramágica; `monstroMagiaVai` resolve com as tabelas dos jogadores. `dados.concMag` = em que magia o monstro se concentra (nova apaga efeitos e áreas da antiga; Esquentar Metal vira "↻
  usar de novo"). `COMBATE.repeteMagia` = raios ou vezes que faltam. `MAGIAS_COM_OUTRO_NOME` (20-mesa/090): nome da ficha de monstro → nome do catálogo.
  À mão: invocações e Animar Mortos, o dano extra do Dissipar da Revoada Azul, prazos diferentes dos da magia (o encanto de 24 h do vampiro). Teste: `testes/magias_dos_monstros.py`.
- **Criação que funciona no combate (conta 4, 26/12):** regra nova no CLAUDE.md. `mod/oficina/081` transforma os campos de escolha de uma ação (`acao.k`: atk, sv, mg, ata, aura, zona, tx) no
  texto regrado que a mesa já lê (161, 162, 163): um leitor só para bestiário e Oficina. `monstroPronto` roda ao salvar; `leituraDoCombate` = linha "No combate:" de cada cartão;
  `faltaNoMonstro` barra o que está pela metade. Ação de livro (sem `k`) fica como texto, com o botão "Trocar o texto por campos" (`textoViraCampos`). Telas em `082`; magia em `095`
  (alcance, área, tempo, duração; grava `ar`). Listas novas: `monstro.mags` (vira a ação Conjuração, `conj: 1`) e `monstro.cov` (vira `covil`).
  Na mesa: `areaDaAcao` (161), `soInimigos` na área, `resolveAcaoDeCovil` (160: salvaguarda, área, escuridão e terreno difícil). Os 8 temas de chefe foram refeitos por campos.
  Corrigido: "Também causa X de dano" (158 ataques do bestiário) não somava no acerto (`danosExtrasDoTexto`, 50-oficina/080).
  À mão: Reposicionar e Reforços do chefe; reações com gatilho; arma com tipo "outro". Teste: `testes/criacao_automatica.py`.
- **Encontro pronto e tabelas no mapa (conta 4, 26/12):** o Montar encontro saiu de `mod/mesa/040` e `902` para `164-encontro.js`. `165`: `sorteiaEncontro({ sis, pcs, dificuldade, jeito, familia })`
  (chefe, líder, bando ou sozinho) devolve as linhas; `linha.chefe` = pedido de `montaChefe`, feito só ao pôr no mapa (`poeEncontroNoMapa`). O peso do chefe na conta (vida ×1,5 a ×3) e os
  tetos de ND são escolhas do site; a recompensa usa o XP normal. `166`: tabela com `[2d4 Lobo, 1 Ogro]` ou `[encontro 2]` põe criaturas escondidas quando o mestre rola; o editor
  (`mod/oficina/096`) escreve os colchetes e mostra a leitura. `tokenDeMonstro` (140) serve às duas portas. Corrigido: chefe com fases posto pelo encontro perdia as fases.
  Fica com o mestre: posicionar no mapa e pôr na iniciativa. Teste: `testes/encontro_pronto.py`.
- **Criaturas chamadas por monstros (conta 4, 26/12):** `mod/mesa/167`. `leInvocacao(acao)` lê a tabela `ACOES_QUE_CHAMAM` (Espectro Sombrio, Springvale, Troll, Immol'thar, Doan, totens) ou o texto da
  Oficina ("Aparecem 2d4 Lobo a até 9 m do monstro", jeito `inv` em 081/082); `criaturasDaMagiaDoMonstro` usa as tabelas dos jogadores (Animar Mortos, `CRIATURAS_DO_BESTIARIO`,
  `MAGIAS_DE_INVOCAR`). `chamaCriaturas` põe do lado de quem chamou, escondidas se ele estiver, e na iniciativa logo depois. Somem por `vigiaCriaturasChamadas` (`invMag`: concentração;
  `invVida`: dono caiu). `divideCriatura` (Pudim Negro, Geleia Ocre) é oferecida por `danoNoToken`. Reforços do covil de chefe já saem com um capanga da família.
  À mão: quem se ergue horas depois (Sombra, Aparição, Vampiro), o olhar dos Olhos, a cura do Totem, os 15 de dano cortante do Troll.
- **Começar com um toque (conta 4, 26/12):** `mod/mesa/168`. Token de encontro nasce com `dados.enc = 1`; `encomeca` mostra todos, rola a iniciativa (`inimapa` com `MAPA._iniSo`) e começa, ou espera
  os jogadores rolarem. Teste das duas: `testes/invocacoes_dos_monstros.py`.
- **Fim do combate (conta 4, 26/12):** `mod/mesa/169`, embaixo do resumo (`resumoHTML`, 130) quando o combate acabou; só o mestre vê e nada sai sem "Concluir". `FIM_DO_COMBATE` guarda as escolhas
  por combate (`cid`): XP e tesouro com caixinha e destinatários próprios (`quemXp`, `quemTesouro`), item para um só ou livre, e a limpeza dos caídos (`tokenApagar`, com desfazer). XP vai pelo
  tema da sessão; tesouro vira `saque` (o livre leva `so: [quem pode pegar]`). `sorteiaTesouro` usa contas do site pelo ND (sem tabela de livro) e só itens oficiais; créditos no SW5e. O
  resumo guarda `nd`, `tp` e `chefe` de quem caiu. `resumoDoCombate.ent` marca o já entregue. Cyberpunk segue só com o resumo. Teste: `testes/fim_do_combate.py`.
- **Turno do monstro no painel (conta 4, 26/12):** `mod/mesa/170`, chamado por `economiaHTML` (050). `turnoDoMonstroHTML` mostra ataques, salvaguardas, invocações e magias da criatura da vez;
  `monacao` faz o mesmo que a ficha (`monatk`, `monsv`, `chamaPelaAcao`, `lancaMagiaDaAcao`). `alvosSugeridos` ordena por distância (fora: 0 PV, escondido, aliado; no fim: atrás de parede ou
  invisível). Alvo marcado à mão manda; o que o painel marca (`ALVO_DO_PAINEL`) vale só para aquela criatura e aquele turno. Aparece também para o jogador que controla uma criatura.
  À mão: andar até o alvo (o painel só diz quanto falta) e ação que é só texto. Teste: `testes/turno_do_monstro.py`.
- **Ataque em grupo (conta 4, 26/12):** `mod/mesa/171`, botão embaixo de cada ataque no painel do monstro (170), só para o mestre. `grupoQueAtaca` junta quem está na mesma vez da iniciativa, tem o
  mesmo ataque, ainda pode atacar e alcança o alvo. Cada toque é **um** ataque de cada um, rolado em sequência por `rolaDados20` + `ataqueNosAlvos`, esperando a reação do alvo (`espera.grupo`
  em `esperaReacaoDeCa`, 090): o Escudo Arcano já vale para os golpes seguintes. `aplicaGolpesDoGrupo` aplica golpe a golpe e para quando o alvo cai. Alvo em Santuário ou mais de um alvo: um
  por vez. O dono dispensou o botão de andar até o alvo. Teste: `testes/ataque_em_grupo.py`.
- **Resultado da salvaguarda em grupo (conta 4, 26/12):** `mod/mesa/172`, chamado no fim de `svdano` e `svcond` (903). Com dois ou mais alvos, uma janela separa quem falhou de quem passou, com o dano
  já com as resistências, a condição e a vida das criaturas (só para o mestre). Não abre com um alvo só, por cima de outra janela, nem na condição que entra sozinha. Teste: `testes/salvaguarda_em_grupo.py`.
- **Perigo do encontro (conta 4, 26/12):** `mod/mesa/173`. `perigoDoEncontro` parte da faixa de XP (`encontroCalcula`) e sobe quando o grupo está com menos de metade da vida ou quando um golpe médio
  derruba metade dele; diz os motivos. Aparece ao montar o encontro (164) e no painel enquanto se prepara o combate (168). São estimativas do site. Teste: `testes/perigo_do_encontro.py`.
- **Descanso do grupo (conta 4, 26/12):** `mod/mesa/174` (o que já existia no relógio, 120 e 903, veio para cá). O mestre escolhe curto ou longo e quem descansa (`rel.dados.desc.para`); as criaturas
  aliadas dele recuperam junto. O jogador termina o descanso na própria ficha, gastando dados de vida na janela, e responde com um objeto `sqok` (`dados.desc`), tipo que o banco já aceita; o
  mestre vê quem falta e pode avisar de novo (`desc.rv`). O pedido vale 24 h. Entradas: painel de combate parado, Extras e relógio. Teste: `testes/descanso_do_grupo.py`.
- **Sessão inteira simulada (conta 4, 26/12):** `testes/sessao_inteira.py` joga uma noite com mestre e dois jogadores pelos botões (encontro, luta, reação, Bola de Fogo, fim, saque e descanso). Consertos
  que saíram dela: o painel já aberto oferece começar a luta (164); "Monstros iguais agem na mesma vez" aparece no cartão do encontro (168, mesma regra `grp` dos ajustes; sem ela o ataque em grupo
  não aparece); o guia da mesa nova sai da frente (118); alvo que cai ou some é desmarcado e o fim da luta limpa os alvos (`cuidaDosAlvosMarcados`, 055); aviso de reação com o nome da arma do monstro
  (092); vida atualizada e aviso de 0 PV no descanso (174); inconsciente não vê botões de ataque (055 e 170).
- **Sessão no celular com internet ruim (conta 4, 26/12):** `mod/mesa/038`: toda gravação da mesa passa por `insisteNaRede` (ou `insereInsistindo`, para linha nova) e é repetida até conseguir, com o
  valor de agora; `#redeAviso` diz quantas mudanças faltam, e `redeVoltou` busca o que se perdeu. **Gravação nova na mesa usa essas funções**, nunca `await SUPABASE...insert/update` solto. No celular,
  mirar uma área leva a caixa para o pé e enquadra a área (`enquadraAreaNaGaveta`, 045); a aba aberta volta depois de recarregar (010); "Encerrar combate" aparece quando não sobra inimigo de pé (169).
  Teste: `testes/sessao_no_celular.py` (toque, atraso de até 1,5 s; `FOTOS=1` guarda as telas). O `banco_falso.js` ganhou `__cai` (sem internet), `__perde` (resposta perdida) e `__unico`.

**Sugestões do encontro pelo grupo (26/12, `mod/mesa/175`).** Sem busca, a lista de Montar encontro mostra só o que dá a dificuldade escolhida para o número e os níveis dos personagens, separado por quantidade (`encaixeNoGrupo`, `encaixesDoGrupo`); segue também o tipo de criatura. A busca acha qualquer uma e diz se é forte demais ou fraca. Limite do site: `desafioMaximo` (nível + 2 até o nível 4, depois + 4), usado também no aviso de perigo (173). Teste: `sugestoes_do_encontro`.

**O grupo do encontro vem da mesa, e a lista completa a luta (26/12, `mod/mesa/176` e `175`).** Montar encontro abre com quem está na mesa (`personagensDaMesa`); dá para tirar quem não vai lutar (`GRUPO_DO_ENCONTRO.fora`) ou escrever os níveis. Cada um conta por `forcaDoPersonagem`: nível + ajuste de -2 a +3 pelo acerto, dano por rodada, CA, vida e gestalt fora do `NORMAL_DO_NIVEL` (estimativa do site; dá para desligar). O perigo (173) e as tabelas (166) usam o mesmo grupo. Com criaturas já escolhidas, a lista mostra só o que ainda cabe até a dificuldade (`encaixeNoGrupo` com `fixas`), primeiro as da mesma família, e o botão "+N" põe todas de uma vez. Teste: `grupo_do_encontro`.

**Dano contra um tipo de criatura e Lâmina Solar (26/12, `40-ficha/226`).** `arma.contra = [{ d, t, q }]` (dado, tipo do dano, criatura) vem do criador de itens, do editor de armas e de `ARMAS_ESPECIAIS` (197). Na mesa vale quando o alvo marcado é daquele tipo (`alvosDoTipo`, que agora recebe o nome do tipo); fora dela há um botão na ficha (`arma.alvoTipo`). Arma do catálogo que é sempre a mesma usa `fixa: { base, tipo, flag, profComo }` e a loja não pergunta a base. Arma da Oficina comprada na loja vira ataque; arma mágica pelo Inventário usa `ganhaArmaMagica`, como a loja, e guarda `mk`. Teste: `criacao_automatica`.

**Itens mágicos do SRD completos (26/12, `catalogos/itens_srd.js`, `40-ficha/227`, `mod/ficha/227`).** 144 itens que faltavam, comparados com as listas de 2014 e 2024 (5e-bits/5e-database). Poder de item (`pw`) ganhou `ef: 'magia'` (`mg: { nv, cd, atk }`, conjura com a CD do item, sem espaço), `ef: 'invoca'` (`inv: { ids, q }`, criaturas do SRDMON) e `cg` (cargas por uso); varinhas e cajados antigos passaram a conjurar. `fx.rm` = vantagem contra magia, `fx.dmag` = ataque mágico contra você com desvantagem, `fx.pvNivel` = PV por nível. Arma do catálogo pode ter `contra` e `fixa`. Ficam só como texto: maldições, prazos longos (7 dias, um século), sorteios do mestre e itens de exploração. Teste: `itens_do_srd` (confere o catálogo inteiro).
**Dano contra um tipo de criatura e Lâmina Solar (26/12, `40-ficha/226`).** `arma.contra = [{ d, t, q }]` (dado, tipo do dano, criatura) vem do criador de itens, do editor de armas e de `ARMAS_ESPECIAIS` (197). Na mesa vale quando o alvo marcado é daquele tipo (`alvosDoTipo`, que agora recebe o nome do tipo); fora dela há um botão na ficha (`arma.alvoTipo`). Arma do catálogo que é sempre a mesma usa `fixa: { base, tipo, flag, profComo }` e a loja não pergunta a base. Arma da Oficina comprada na loja vira ataque; arma mágica pelo Inventário usa `ganhaArmaMagica`, como a loja, e guarda `mk`. Faltam no catálogo, das armas do SRD: Berserker Axe, Dagger of Venom, Dancing Sword, Dwarven Thrower, Javelin of Lightning, Luck Blade, Mace of Disruption, Mace of Smiting, Mace of Terror, Nine Lives Stealer, Scimitar of Speed, Trident of Fish Command, Vicious Weapon e Arrow of Slaying. Teste: `criacao_automatica`.
- Ficha da montaria (26/12, conta 2): `corcelMonstro(ficha, nivel, tipo)` (mod/ficha/197) monta a ficha de criatura do corcel de Encontrar Montaria
  (2024: Corcel Sobrenatural do círculo usado, com Vínculo Vital, Investida e a ação bônus do tipo; 2014: cavalo de guerra). O token do corcel leva
  essa ficha em `dados.mon` (`corcelCria`, mod/mesa/050) e o círculo fica em `ficha.corcelLv`. Na aba Combate, o cartão Montaria (`montariaHTML`,
  40-ficha/194, onde agora mora `TIPOS_DE_CORCEL`) mostra o corcel e abre a ficha (`act.corcelficha`), com a troca de tipo (`act.corcelescolhe`).
  O Sentido Divino não lista o próprio corcel. Teste: `testes/montaria.py`.
- Montarias (26/12, conta 2): o cartão da aba Combate virou "Montarias" (`montariasDaFicha`, 40-ficha/194): o corcel e as montarias compradas na
  loja (`MONTARIAS_DA_LOJA`: item → criatura do SRD, como `srd_cavalo_guerra` → `srd_warhorse`). Cada linha tem PV (o dano fica em
  `ficha.montarias[id].dano`), Dano/Cura, a ação bônus do corcel (`ficha.montarias.corcel.uso`) e "Ver a ficha" (`abreFichaDaMontaria`,
  mod/ficha/197). O descanso longo apaga `ficha.montarias`; chamar o corcel de novo zera o dano dele.

- Rework das montarias (26/12, conta 1): tudo na própria ficha, sem mudança no banco.
  - `ficha.estabulo[id] = { mon, nome, extra, fonte }`: `mon` é a ficha de criatura personalizada (ou a da montaria acrescentada, com `extra`).
    `ficha.montarias[id]` continua só com dano e uso (o descanso longo zera). `item.mont = id`: o item vai na montaria.
  - Contas e cartão (40-ficha/194): `montariasDaFicha`, `montariaComItens` (barda pela tabela `BARDAS`: leve +DES, média +DES até 2, pesada fixa,
    vale a maior entre ela e a CA natural; `fx.ca`/`fx.desl` de item mágico; Ferraduras da Velocidade +9 m; carga FOR × 7,5 kg × tamanho),
    `itemNaMontaria` (tira o item do peso e das contas do personagem: `pesoDoInventario`, `fontesFx`), `botaoDaMontariaNoItemHTML` (inventário).
  - Botões (mod/ficha/197): `fichaDaMontariaPronta` (personalização + itens), `personalizaMontaria` (abre o editor de criatura da Oficina com
    `criacaoAberta.paraMontaria`; o Salvar chama `guardaMontariaPersonalizada`), `escolheMontariaNova` (bestiário, Oficina ou do zero),
    `itensDaMontariaHTML`, `tiraMontaria`, `voltaMontariaAoOriginal`.
  - Mapa (mod/mesa/156): `montariaNoMapa` põe o token ao lado do seu, com `dados.montDe = {f, m}`; `montariaDevolvePv` (dano no mapa → cartão)
    e `montariaMandaPvAoToken` (cartão → token). O corcel continua em `corcelCria`, que agora lê a ficha pronta.
  - O cartão aparece sempre no D&D (com "+ Montaria"); no SW5e só com montaria. Teste: `testes/montarias_rework.py`.
  - Imagens (26/12, conta 1): `ficha.estabulo[id].img` (normal) e `.imgArm` (com armadura). `imagemDaMontaria` (40-ficha/194) escolhe a com
    armadura quando ela leva uma barda; a normal cai para a do corcel na Oficina (`tokImgCorcel`) ou a da criatura. Vagas na ficha da montaria
    (`imagensDaMontariaHTML`, `trocaImagemDaMontaria`, mod/ficha/197); o token troca sozinho ao pôr ou tirar a barda (`montariaMandaPvAoToken`, mod/mesa/156).
  - Imagens do cavaleiro e Oficina (26/12, conta 1): quatro vagas por montaria (`VAGAS_DE_IMAGEM_DA_MONTARIA`: img, imgArm, imgMont, imgMontArm).
    O token montado usa `imagemMontadoDe` (20-mesa/020): a da montaria em que está (com armadura se ela leva barda), senão a antiga `tokImgMont`.
    As antigas (`tokImgCorcel`, `tokImgMont`) saíram do editor de token e passam para as montarias na primeira troca (`passaImagensAntigas`).
    O editor de token da Oficina lista as montarias (`montariasDoTokenHTML`) e abre a ficha delas fora da ficha aberta: os botões levam `data-f`
    (`fichaDoBotao`) e as mudanças passam por `mudaFichaDaMontaria`.- Dados em perícias (27/12, conta 1): `fx.skd = { perícia: '1d4' }` em talentos (Marcas do Dragão e parecidos). `dadosNaPericia` (mod/ficha/214) monta
  `extra.dd` do `rolaD20` no `act.skr`; o resultado mostra "Marca da Sentinela +1d4[n]". Teste: `testes/dados_nas_pericias.py`.
  - Depois do hotfix: o mecanismo foi para a base (`40-ficha/218-dados-nos-testes.js`: `dadosNaPericia`, `dadosNaFerramenta`, `dadosNaLinhaHTML`).
    `fx.fd = { ferramenta: '1d4' }` ('artesao' = qualquer ferramenta de artesão). Espécies: `t.skd`/`t.fd` (as 12 marcas de 2014, tirados do texto
    da marca em `conteudo.js`) e `t.skdEx` (vedalken: na perícia escolhida em `ficha.skE`). Com dado: as 12 marcas de 2024, Eloquência Arcana,
    Coveiro Arcano. A linha da perícia e da ferramenta mostra "+1d4"; as disputas da mesa (`rolaDisputa`, mod/mesa/060) somam o dado.
  - Fica de fora (dependem de situação): "ao usar Procurar" (Vigias, Ravenloft), Mestre Comandante (dado para aliados), a ferramenta do vedalken
    (não há escolha guardada), e os do SW5e (frente da conta 3). Talento criado na Oficina ainda não tem campo para o dado.

## Arremesso na mesa (27/12/2026, conta 2)
- `arma.arremessadas` = quantas estão no chão (`quantasNoChao`, `quantasNaMao`, `noChaoHTML` em `10-nucleo/052`; ações em `mod/ficha/228`).
- `arremessaArma` roda em `act.atk`, só com a iniciativa ligada, quando o alvo está além do alcance corpo a corpo (dardo e rede contam sempre).
  Arma que diz "volta para a mão" e as postas por característica não contam (`voltaSozinha`).
- Sem nenhuma na mão, `temArmaNaMao` oferece "Pegar uma e atacar". Na luta pega-se uma por vez; no fim, `ofereceRecolher` pergunta se recolhe tudo.
  O − do inventário, com armas no chão, tira uma das perdidas. Não medimos onde a arma caiu: quem joga decide se dá para pegar.
- Teste: `testes/arremesso.py`.
- Itens de dragão (27/12, conta 1): Arma da Fúria do Dragão (Fizban, `m_furia_dragao_1..4`: +0/+1/+2/+3, +0/1d6/2d6/3d6 do tipo do sopro,
  20 no ataque = 5 de dano nos inimigos a 1,5 m do alvo `furiaDoDragaoNo20`, cone 1×/dia nas duas últimas com `sv.tipo:'sopro'`). O tipo fica em
  `arma.sopro` (botão "🔥 Sopro" ao lado do ataque, `act.soproescolhe`). Escudo do Dragão de Prata (CoS, `m_escudo_dragao_prata`): item com
  `escudo: 2` entra nas defesas como escudo com `fx` (ini +2) — `ganhaItemDoCatalogo` (mod/ficha/180). Teste: `testes/itens_dragao.py`.

## Três coisas que ficavam com o mestre (27/12/2026, conta 2)
- **Dano da corrida** (`danoDaCorrida`, `mod/mesa/161`): Chifrada, Aríete, Cascos... somam sozinhos o dano a mais quando o combate conta o movimento e o monstro andou o
  bastante no turno, se o tamanho do alvo permite. O do cavalo-marinho entra no lugar do normal. `danoComCorrida` (50-oficina/080) junta nas partes: dobra no crítico e
  respeita resistência. O site mede quanto andou, não se foi em linha reta: como no tombo, que já era assim. Sem contagem de movimento, segue o lembrete.
- **Engolido anda junto** (`levaEngolidos`, `mod/mesa/162`): a cada movimento do monstro e no começo do turno dele.
- **Majestade Inquebrável:** 2024 = `efeito.maj` (CD), testada no primeiro acerto do turno (`majestadeDesvia`, 20-mesa/080); 2014 = `efeito.san` com `sanA` (atributo) e `sanN` (nome),
  pelo caminho do Santuário. `rolaSalvaguardaNaHora` serve para qualquer salvaguarda sem pedido. **Campo novo de efeito** entra em duas listas: `efeitoTemNumero` (mod/ficha/060) e a
  dos campos guardados (mod/mesa/060); fora delas, some.
- "Falha por 5 ou mais" só existe em 2 dos 414 monstros (homúnculo e pseudodragão): fica como texto.
- À mão: o ataque extra do alossauro depois de derrubar; a desvantagem nas salvaguardas de quem passa na Majestade de 2014.
- Testes: `condicoes_dos_monstros.py`, `auras_dos_monstros.py`.

## Montaria na vez do dono e magia com uso grátis (27/12/2026, conta 2)
- `quemLevaNaVez(token)` (20-mesa/040): a montaria joga na vez do dono (`montDe.f` ou `corcelDe`), montada ou não, ou na de quem está em cima. `entradaTemToken` já considera isso;
  `entradaPropria` olha só o que está escrito na linha. Linha antiga da montaria some da fila (`soDeMontaria`); `todasAsEntradas` traz também as escondidas (limpar a
  iniciativa usa essa). Criatura do mestre que leva outra e já tem linha própria continua com a dela. Cyberpunk (veículos) fica de fora.
- Antes, na vez do cavaleiro o site achava que não era a vez da montaria e não contava o movimento. Agora ela anda até o deslocamento dela; no painel, Disparada, Desengajar e
  Refazer são da montaria, e a ação do cavaleiro fica livre. O mestre continua movendo sem limite a montaria de um jogador (`deOutroJogador`, mod/mesa/050).
- `pagamentosDaMagia` (20-mesa/080): todas as formas de pagar, da mais barata para a mais cara; `magiaMaisBarata` é a primeira. `recursoDaMagiaGratis` (10-nucleo/080) acha também o
  recurso chamado "<magia> grátis" (marcas do dragão, pactos, runas...): vale na janela de conjurar e nas reações. O Escudo Arcano oferece as duas opções.
- Corrigido: reação paga com uso próprio da magia não descontava o uso (`pagaSemEspaco`, mod/mesa/080).
- Teste: `testes/montado_na_luta.py`.

## Escudo de Repulsão (27/12/2026, conta 3)
- Poder de item novo: `pw` com `ef: 'repele'` (catálogo `itens_oficiais.js`). Escudo do catálogo agora usa as habilidades dele pelo `mk` (`poderesDosItens`, 10-nucleo/050), como as armas.
- Na mesa: `reacaoDoEscudoDeRepulsao` (40-ficha/214) entra em `reacoesDeItens`. Acertado corpo a corpo por alguém Grande ou menor a até 1,5 m, com carga: o dano entra e `empurra` joga
  o atacante a 4,5 m. Sem pergunta da mesa: botão "Usar" na ficha com o atacante marcado (`repeleMarcado`, mod/ficha/227).
- Recarga nova para qualquer item, inclusive na Oficina: `rest: 'longo1d4'` (volta 1d4 no descanso longo, `gastosDepoisDoDescanso`, mod/ficha/227).
- `empurra` (mod/mesa/060) vai até onde a parede ou a borda deixa; antes, com parede no caminho, o alvo nem saía do lugar. Vale para todo empurrão.
- Teste: `testes/escudo_de_repulsao.py`.
## Marca da Sentinela: Guardião Vigilante (27/12/2026, conta 2)
- Regra em `REGRAS_DE_AJUDA` (20-mesa/091), para o talento de 2024 (proficiência por descanso longo) e a espécie de 2014 (1 uso). Aliado a até 1,5 m acertado por um ataque: quem tem
  a marca pode trocar de lugar e sofrer o golpe, com o tipo do dano e o crítico (`troca: 1` em `ajudaUsa`, mod/mesa/090). O aliado é movido pelo app que aplica o dano (`vaiParaAVaga`).
- A troca é oferecida já no acerto, antes do dano (`ac: 1`): `acaoUm` devolve `{ para }`, `esperaReacaoDeCa` passa `trocas` e `mudaAlvosDoAtaque` (10-nucleo/092) troca o alvo do
  golpe inteiro, com veneno, condição e crítico. Dano mandado sem jogada de ataque pelo site ainda usa a etapa do dano.
- Montado: a sela faz parte do lugar. Quem estava montado cede a montaria a quem troca com ele (`ocupaLugar`); se ela não for maior que quem chega, ele fica ao lado. É leitura
  literal de "trocar de lugar": os livros não detalham esse caso. Teste: `testes/reacoes.py`.

## Alcance de quem está montado (27/12/2026, conta 2)
- Regra: o cavaleiro vale em qualquer quadrado que a montaria ocupa (Jeremy Crawford, 08/11/2017). O site media do centro da montaria, como se ele tivesse 1 quadrado: sobrava meio
  quadrado, que arredondava para "fora do alcance". `corpoDe(token)` (20-mesa/060) devolve a montaria de quem está montado, e `quadradosEntre`, `metrosEntre` e `alturaDe` usam isso.
  Vale nos dois sentidos: quem alcança a montaria alcança o cavaleiro. Cyberpunk (veículos) fica de fora.
- Mesma causa, corrigido junto: auras e resistências por perto, flanco, altura de montaria voadora (o cavaleiro contava como no chão), cone e linha que começavam dentro da montaria,
  criaturas invocadas que nasciam em cima dela, desmontar no ar e o botão Cair.
- **Conta nova de distância ou tamanho na mesa: use `metrosEntre` ou `corpoDe(token).tam`**, nunca `token.tam` direto. Área que pega o cavaleiro continua pelo lugar da miniatura dele.
- Teste: `testes/montado_na_luta.py`.

## Itens que agem na reação (27/12/2026, conta 3)
- Poder de item com `reage`: `'critico'` (Emblema Guardião), `'dano'` (Bastão da Retribuição) ou `'concentracao'` (Afiador de Mente). `itemQueReage(ficha, quando)` (40-ficha/214) acha o item
  em uso, sintonizado e com carga. As cargas são os usos do poder (`max`/`rest`), porque `cargas` do item não volta sozinha no descanso.
- Emblema: regra em `REGRAS_DE_AJUDA` (20-mesa/091), para si e aliados a 9 m. Afiador: `salvaguardaOpcoes`, só no teste marcado com `concentracao`. Bastão: `reacoesDeItens`, revide em `apos`.
- `opcao.reacao: 1` numa opção de salvaguarda gasta a reação (`salvaguardaResgata`). O Anel da Evasão não gastava: corrigido.
- Mesma causa, corrigido junto: Sentinela na Porta da Morte (domínio da Sepultura) não era oferecida quando o crítico era na própria pessoa. `foiCritico(s)` olha a conta do dano, não a marca `cr`.
- `pwFixo: 1` no catálogo: o item já copiado para a ficha passa a usar o poder corrigido. O bastão causava "energia" (o certo é elétrico) e a carga nunca voltava.
- Revide a qualquer dano, não só de ataque: `quemCausouODano` (20-mesa/080) usa o atacante ou a fonte do dano (`it.s`), a até 18 m. Vale para o Bastão, a Repreensão Infernal e o golias da
  Tempestade. Reação que a regra só dá a quem é acertado por um ataque continua olhando `ataque`.
- Queda e armadilha usam `SEM_AUTOR` (mod/mesa/130): antes, a culpa ia para o monstro da vez, inclusive no resumo do combate. Teste: `testes/itens_que_reagem.py`.
## Lança de montaria (27/12, conta 1)
- Já existia: 1d10 perfurante (1d12 na 2014), pesada, alcance, duas mãos, maestria Derrubar, nome em inglês Lance.
- Novo: montado, a lança conta como arma de uma mão (`lancaComUmaMao`/`fichaEstaMontada`, 20-mesa/020): o estilo Duelo soma, o de Armas Grandes
  não (`contaDoAtaque`, 10-nucleo/080; `minimoDaArma`, 40-ficha/065). Na 2014, atacar alguém a até 1,5 m tem desvantagem (`lancaDeMontariaColada`,
  mod/mesa/080; o alcance da arma agora leva `base`). Teste: `testes/lanca_de_montaria.py`.
- **Efeitos novos (conta 2, 27/12):** `sbo` (sem ações bônus), `tkn` ('int sab': desvantagem só nos testes), `uds` (sai depois da próxima salvaguarda, `gastaNaSalvaguarda`),
  `hxq` (dano extra de qualquer ataque que acerte), `dve` (visão no escuro em metros), `fere`/`zera` (dano ao pôr o efeito). `res`, `imu` e `vul` de um efeito aceitam
  "não mágico" e "dano de magias" (`defesaLista`, mod/ficha/120).
- **Mais para o motor (bruxo dos Novos Arquétipos):** `COMBATE.conversao` + `magiaConvertida` (mod/ficha/232) trocam o tipo da próxima magia e somam um dado; `rep.des`
  (repete com desvantagem), `semimu` (com `semres`), `sarma` (`aa` só com arma), `hxt: '='` (`hx` com o tipo do ataque), `poupa` na zona (não fere esse token).
- **E do clérigo:** `semcrit` (crítico vira acerto comum), `volta` (devolve o token ao começo do turno), Escavação lida do texto (40-ficha/229), Sopro Defletor em
  `REGRAS_DE_AJUDA` (só ataque à distância com arma), `ataqueDoBotao` sem `dano` só diz se acertou.

## Reações de talento, espécie e item (27/12/2026, conta 3)
- Causa: `reacaoDeCaracteristica` (20-mesa/080) só lê o texto do que vem da classe. Reação de talento, traço de espécie ou item sem `reage` nunca era oferecida.
- Tabelas em `40-ficha/232`: `REACOES_AO_DANO` (sofreu dano ou foi acertado), `AJUDAS_QUE_FALTAVAM` + `REGRAS_DE_AJUDA` (para si ou aliado), `RESGATES_QUE_FALTAVAM`
  (salvaguarda que falhou) e `REVIDES_QUE_FALTAVAM` (ataque de resposta). Reação nova: uma linha na tabela certa e um caso no teste.
- `uso`: o recurso da ficha ou o nome do poder do item (`usoDaReacao`). `paga(ficha)`: outro custo (dado de vida, carga, espaço). `apos`: efeito em `DEPOIS_DA_REACAO` (mod/ficha/232).
- mod/mesa/232: revides, Alvo Evanescente (erraram você) e Surto Vingativo (passou na salvaguarda). `mot.van` dá vantagem no revide e `mot.mk` limita à arma do item.
- Defesas Sedutoras de 2024: faltava o atacante fazer SAB ou sofrer o mesmo dano em psíquico.
- Desvanecer e Segunda Chance não tinham contador: agora 1×/descanso curto.
- Falta: reações do fim do turno de um inimigo ao lado (Escaramuça, Diplomata do Elísio, Voo Sombrio, Transformação do transmorfo), a Cauda Chicoteante do viashino,
  Tocado por Mythal (tabela de d20), Fúria Orc, Sorte Farta, Dádiva do Bebedor de Almas e Dádiva do Terror, Pedra Ioun da Absorção, Tiros Magistrais, e as de subclasses de fãs.
  Ornamentos Escamados, Escudo de Ruídio e Máscara do Bobo ficaram de fora porque o nosso texto não diz o valor ou a CD.
- Espada da Resposta: o dano que ignora resistência e imunidade ainda é ajustado à mão. Teste: `testes/reacoes_que_faltavam.py`.
- **E do feiticeiro:** `ficha.laminaEnc` (benefício da Lâmina Encantada, vale enquanto houver concentração), `circuloComSangue` (a próxima magia conta como de círculo
  maior), `dadosMg` (área com dado por círculo), `elementoQuePenetra` e `mutacaoSobrevivente`. `testes/modulos.js` acusa dois botões com o mesmo id.
- **E do guerreiro:** `golpeDeArma` (mod/ficha/236: um ataque inteiro contra um alvo, para botões que atacam todos em volta), `golpeComArma` aceita `maisDano`,
  `alcanceDoGolpe` vale também na mira e na oportunidade, `bonusDoCavaleiro` (CA e salvaguardas da montaria). Efeito com `uma` e `aa`/`da`, posto em quem ataca, sai
  depois do primeiro ataque (`valeUmAtaque`, 20-mesa/060); antes durava o turno todo.
- **E do ladino:** `testaPericia` (mod/ficha/237: teste de perícia de um botão, com CD), `PERICIAS_DOS_ARQUETIPOS` (40-ficha/230: perícia que a subclasse treina),
  `golpeComArma` com `semRevelar` e `comOportunidades`, efeito com `fura` (condição que passa pela imunidade), `senteArmadilha` nos gatilhos do mapa, `dados.umbra` (volta do
  Plano das Sombras no começo do turno). Um const que o módulo usa ao carregar fica no topo do arquivo: `leva-para-modulo.js` põe no fim.
- **E do mago:** treino de arma e armadura por subclasse de `na_` (`TREINO[edição].sub`, 40-ficha/238), `flechaDeEnergia` (ataque sem munição), `contaNoLimite` em `MAGIAS_A_ESCOLHER`
  (escolhe de outra lista, mas prepara como as próprias), `liberaProximaConjuracao`, `demonologiaNaSalvaguarda`, `golpeDeArma` com `semLonge`.
- **E do monge:** `critMeu` (margem de crítico de um golpe só), `pocoDoSadhaka` (muda o máximo de pontos, 40-ficha/060), `mongeDeFerro` (CA e deslocamento de armadura),
  `tatuagemNaSalvaguarda`, `disputaEDerruba`, `golpeDesarmado`. `testes/modulos.js` acusa nome de módulo igual ao de um
  catálogo do window. As defesas de `defesasDosLivros` agora levam `nm` (só não mágico) e `sp` (só de magias).
- **E do paladino (27/12)**, em `mod/ficha/240`: `auraDoJuramento(token, chave)` acha o paladino cuja aura alcança o token; `rep.longe` (só repete a salvaguarda longe da fonte); campos de efeito
  `seCond` (vel0 só com a condição), `armaTp` (tipo do dano da arma) e `semMatar`; `emDuelo`/`dueloReduz` (metade do dano fora do duelo).
- **E do patrulheiro (27/12)**, em `40-ficha/241` e `mod/ficha/241`: `ehInimigoFavorito(ficha, token)` (`ficha.inimFav`), `emTerrenoFavorito`/`naCidade` (chaves em `dmgX`), `noGrito`, `minhaBesta(eu)` e `bestaTreinada`
  (qualquer besta do SRD com a proficiência somada), `ataqueDoPatrulheiro` (depois de cada ataque, com acertos) e `it.pas` (Percepção passiva vinda de `fontesFx`).
- **Traços de espécie (27/12)**, em `40-ficha/242`: `comTraco(nome)(ficha)`, `usosDoTraco(ficha, nome)`, `resgatesDosTracos` (salvaguardas que falharam, sem reação), `caosNoErro`, `saiSemRevide`, `dmgX.testeArmado` (vantagem num teste só) e
  a marca de turno `acertoudeperto` (botões que pedem um acerto corpo a corpo antes).
- **Livro do Jogador 2024 (28/12)**, em `40-ficha/243` e `mod/ficha/243`: `tempoDaSubclasse` (magia que passa a ser ação bônus), `alcanceDaIlusao`, `maestriaTrocada`, `contaAsDefesas(titulo, alvo)` (mostra imunidades,
  resistências e vulnerabilidades), `devolveOPensamento`, `defesaDesligada` (defesa do texto que só vale com algo ligado), `guerreiroHeroico` (começo do turno no aparelho do dono), `segundosTurnos` (linha da iniciativa com
  `dados.seg` e id terminado em `-seg`, só na primeira rodada) e o recado `inimais` (o mestre soma na iniciativa dos outros).
- **Livro do Jogador 2014 (28/12)**, em `40-ficha/244` e `mod/ficha/244`: `santuarioNatural` (santuário sem efeito no token, com `dia`: não testa de novo), `foraDaProtecaoNatural` (tira alvos de uma salvaguarda),
  `matadorNoErro` (ajuda no erro sem recurso: `marca` em vez de `gastaAtk`), `OPORTUNIDADES_DE_DANO.x.favorito` e `temInimigoFavorito` (vale também para o patrulheiro 20 de 2014).
- **Tasha (28/12)**, em `40-ficha/245` e `mod/ficha/245`: `defesaPelaSituacao` (defesa do texto que só vale numa situação), `depoisDaReacaoDoTexto` (o que vem junto de uma reação lida do texto), `sofreNoLugar`, `temAmuleto`,
  `conjuraODesejo` (conjura qualquer magia, com tag para sair depois), `leiPronta` e os campos de efeito `bif` (dado que volta) e `hxu` (`hxq` só no próximo acerto).
- **Xanathar (28/12)**, em `40-ficha/246` e `mod/ficha/246`: `atributoDaArmaEscolhida`, `dadoDoKensei` e `treinoDaArmaEscolhida` (armas escolhidas pela subclasse), `ficaComDesvantagem` (a próxima rolagem sem desvantagem), `invocadorPoderoso`, `andouPouco`,
  `voltaDoPassoEtereo` e `ligaNoCampo(campo, valor)`.
- **Outros livros oficiais mais antigos (28/12)**, em `40-ficha/247` e `mod/ficha/247` (botões, fase da lua, eco duplo, alcance e tamanho do Gigante). `tiposIgnoradosNoTexto` (20-mesa/120) lê frase por frase o que ignora resistência.
- **Livros oficiais novos (28/12)**, em `40-ficha/248` e `mod/ficha/248` (vestígio, pedra, amuletos, modificações do companheiro, enxame). `9d6m3` em `leExpressao` = piso no dado; `magiaDeQuemMarcou` = desvantagem contra as magias de alguém.
- **Livros de fãs (28/12)**, em `40-ficha/249` e `mod/ficha/249` (golpes a mais numa tabela só, Ghaal'shaarat, Highlander, doses da Bruxa). `ehArmaDeFogo` (40-ficha/242) reconhece a arma inteira.
- **Cruzado e Lâmina Wuju (28/12)**, em `40-ficha/251` e `mod/ficha/251`. O dano do Cruzado em combate fica em `ficha.poco` (`guardaNoPoco`, chamado por `danoNosPv`) e sai no fim do turno dele, no aparelho do dono (`pocoNoFimDoTurno`). Regra acertada com o dono em 28/12, com o livro de 3.5: o poço tem limite (`limiteDoPoco`: 5, +5 no 4º, 8º, 12º, 16º e 20º), o excesso vai direto nos PV e o dano usado
  continua a ser sofrido (`pocoGasto` só conta o combustível). A cura que sobra alivia o poço: toda cura de D&D passa por `ganhaPv` (`40-ficha/251`), use-a em cura nova. O Ritmo é o recurso, contado para cima.
- **Golpes a mais (28/12):** `golpeComArma` (mod/ficha/221) soma o que está ligado na ficha, como o ataque comum; `marcaDaArma` diz se o dano é mágico e o que ignora.

**Imagem deslocada automática (28/12, `mod/mesa/238`).** `fx.imgd` no item = ataques contra quem usa têm desvantagem até sofrer dano. `imagemDeslocadaDo` entra em
`vantagemNoAtaque` (mod/mesa/060) e `apagaImagemDeslocada` em `danoNaFicha` (mod/mesa/131): põe o efeito `IMAGEM_APAGADA`, que vence no turno de quem usa (Imitador do SW5e: 10
rodadas). Fora da iniciativa ela não se apaga. Arma com `esp.semCura`: o alvo não recupera PV até o fim do próximo turno dele. `sv.sempre` num poder de item: o dano entra passando
ou não. Falta: criatura do bestiário que use a capa (só fichas de jogador têm itens) e a morte na hora da Lâmina Suga-Vida (só texto).

**Luta de teste com um paladino (28/12, 2ª leva).** `mod/ficha/253`: `AREA_DO_ITEM` (chave do item → área) abre a mira antes de gastar o uso; item novo com área entra ali. No mesmo arquivo,
`danoNoFimDoMeuTurno` (Brilho Interior, Consumo Radiante). `mod/ficha/254`: `ficha.marcaAlvo` e `ficha.bruxAlvo` são o alvo da Marca do Caçador e da Bruxaria; `CAMPO_DO_ALVO_UNICO` (10-nucleo/080)
lista os danos presos a um alvo. `mostraRolagem` manda aviso que só informa (`informa`, `mudo`) para o canto quando há um ataque esperando o dano.
`mod/mesa/240`: cada golpe guarda o seu teste de concentração no painel até ser rolado.

**Voto de Inimizade com alvo (28/12, `mod/ficha/250` e `mod/mesa/239`).** `ficha.votoAlvo` é o token jurado: o marcado ao ligar, ou o primeiro atacado no alcance. A vantagem entra em
`vantagemNoAtaque`; sem alvo marcado no mapa, o botão vale como antes. Caiu: em 2024 passa a outro a até 9 m (pergunta se houver mais de um), em 2014 acaba. O Arco Juramentado usa `ficha.juraAlvo`.

**Itens do Arcana Unleashed (28/12).** O texto de vários não batia com o livro. Conferidos (dnd2024.wikidot, uma página por item): lâmina, amuleto, ceifador, espada de Thay, crânios,
flores, ondas, fechaduras, dissuasor, runa, diamante, égide, fole, dentes, colares e as armaduras de energia e tramontana. Segunda leva (28/12): ídolos, bestiário, anéis,
varinhas do sono e do encantamento, algema, quebra-mago, agulha, túnica, grimório, bracelete, troféu, incensário, cajado dos perdidos, bola de cristal, destruidor, sopro e munição provocadora.
Terceira leva (28/12): chaveiro, tecelã, diadema,
boneco, programa, dedal, pantógrafo, rouxinol, orbes, poção da disposição, munição dissipadora e pé da sorte. Poderes novos de item: `ef:'feiticaria'` (devolve pontos) e `ef:'dissipa'`
(acaba magias até o círculo `v`), em mod/ficha/227.
**Sem página para conferir:** varinhas da proeza celestial, bastões da mente afiada, anel da franqueza, olhos do engano, bracelete do atirador e arma de truque.
Só texto: trocar a base das adagas, tipo do dano da Runa, 1 que vale 2 na armadura de energia, transformação do familiar e desvantagem só de mortos-vivos na Égide.

**Luta de teste com bruxo e patrulheiro (28/12)**, em 40-ficha/255 e mod/ficha/255: invocações, arma do pacto (`armaPacto`, `tipoPacto`), malefícios, táticas do Caçador das duas edições
(`temTatica`, `usaTatica`; em 2014 dividem o código com o SW5e) e magias do patrulheiro. Efeitos novos: `skm:{furt:10}` (bônus numa perícia só) e `desvDe` (desvantagem só para quem pôs).
Enquanto a pessoa não escolhe a arma do pacto, os danos do bruxo valem em qualquer arma, como antes.

- Feitiçaria Inata (28/12): o +1 na CD entra também no cartão do conjurador (`conjuradoresNaConta`, campo `inata`, base 10-nucleo/055), e o botão
  "Ataque mágico" rola com vantagem (`data-adv`). `cdDeMagiaDa` (características da classe) e o PDF exportado ficam sem o +1, porque a regra vale só
  para magias de feiticeiro. Teste: `testes/feiticaria_inata.py` (ficha e mesa) e um caso em `testes/calculos.py`.
- Feitiçaria Inata dura 1 minuto: usa os relógios da ficha (`RELOGIOS_DE_CAMPOS.inataOn`, mod/ficha/218), que põem o efeito no token com
  10 rodadas e desligam a ficha quando ele some; também acaba no fim do combate (`fimDeCombateNaFicha`, mod/ficha/195).

**Luta de teste com monge e druida (28/12)**, em 40-ficha/256 e mod/ficha/256. Monge: `ehArmaDeMonge`, `golpeDesarmadoDaFicha`, `ficha.golpeForca`, `COMBATE.desviou`. Druida: `feraAtual`,
`comCorpoDaFera` (FOR, DES e CON da fera em `calcula`), `armasDaFera` (arma com `fera: acerto`), `armaServeNaForma`, `formaImpedeMagia`, `gastaComAForma`. Alcance próprio de magia: `ALCANCE_DO_ATAQUE_MAGICO`.
Só simplificado: o ataque a mais da Rajada de Golpes aceita qualquer arma; o urso faz 2 ataques sem conferir se foi uma mordida e uma garra; peixe fora da água anda 9 m.
