# Frente: SW5e (Star Wars 5e)

Em andamento: ninguém

Desenho: `docs/superpowers/specs/2026-12-21-sw5e-design.md`. SW5e usa o motor de D&D (regras de 2014) com outro conteúdo;
poderes de Força/Tecnologia pagos com pontos.

- **E0 ✅ (21/12, versão 2026.12.23-m)**: `SISTEMAS` em `10-nucleo/070-sistema-regras.js` (motor, ícone, próximo, `temaFixo`, fonte);
  `modoDoSite()` devolve `dnd|sw5e|cpr`; `ehSw(f)`, `mundoDe(f)`, `mundoDaMesa(s)` (o `mesaEhCyberpunk` agora usa `mundoDaMesa`). Trocadas as comparações
  "ficha/mesa do mesmo sistema" (abrir ficha, ficha só para ver, entrar/listar mesas, `mesaFichas`, `listaDaAbaMesa`, `desenhaBotaoDaMesa`, rota da sessão).
  Mesa criada no modo SW5e: `tema={rg, sis:'sw5e'}`. Botão do cabeçalho (`#sisBt`) passa D&D → SW5e → Cyberpunk.
  Tela inicial: 3º botão no seletor, texto próprio, aviso "Em construção", atalhos (sessões, oficina, tomo, notícias), d20 holográfico
  (`#swholo`, `holoRola`, `act.d20sw`: 20 = âmbar + salto para o hiperespaço; 1 = falha do holograma), céu animado (`#swfundo`, `CEU`,
  `iniciaCeu/ceuPara/ceuSalta`, ligado por `iniciaFundo` como as brasas e a chuva), crédito no rodapé. Tema em `src/estilo/35-sw5e.css`
  (fundo #04060d, painéis azul-escuros, `--acc` âmbar #ffb627, `--sup` azul holograma #5ccfff, fonte Oxanium).
  Nova ficha, Oficina e Tomo no modo SW5e mostram "em construção" (`SW_OBRAS`, `swObrasHTML`, `swObrasModal` em `95-sw5e/010-tela-inicial.js`).
  Teste: `testes/sw5e.py` (26 verificações, grupo 3).
- **E1a ✅ (21/12, versão 2026.12.23-q): criação de personagem com o livro básico (PHB) do SW5e.**
  - Dados: `ferramentas/sw5e/extrai.py <clone>/packs/src` grava `ferramentas/sw5e/dados/base.json` (só números e nomes: dado, salvaguardas,
    perícias, níveis de aumento, habilidades por nível, arquétipos, espécies com atributos/deslocamento/perícias/idiomas, antecedentes) e o texto
    em inglês só em /tmp (referência). Textos em português, com palavras próprias, em `ferramentas/sw5e/pt/*.json` (escritos por agentes com
    o guia de estilo e glossário que está no fim deste arquivo). `ferramentas/sw5e/gera.py` junta os dois e grava `src/catalogos/sw5e.js`
    (window.SW5E: CLASSES, RACAS, BGS; 10 classes/214 habilidades, 40 arquétipos/341, 30 espécies/218 traços, 20 antecedentes; ~160 KB).
    O gerador falha se faltar texto em português (`--rascunho` gera mesmo assim).
  - Motor: `10-nucleo/025-sw5e-conteudo.js` (`swRegistraConteudo`) põe o catálogo nas tabelas do D&D 2014 como pacote `pk:'sw5e'`
    (CL, R.FEAT/P14.FEAT, P14.ASI, P14.SUBNV=3, loadPack → R.SUB[classe]['sw5e_<arq>'], P14.RACAS, TRACOS, P14.BGS, PROFS.BGX). Chaves das
    classes: sw_berserker, sw_consular, sw_engenheiro, sw_guerreiro, sw_guardiao, sw_monge, sw_operativo, sw_erudito, sw_batedor, sw_sentinela.
  - Filtro por mundo: `pacotesDaFicha`, `okPk` (010) e `spOk` (020): ficha de SW5e só vê pacotes `sw5e*`; ficha de D&D nunca vê. `opcoesComSelo` sem
    grupos nem nome de livro e `seloHTML` sem selo para o SW5e.
  - Perícias: `SW_PERICIAS` (070): Arcanismo→Tecnologia, História→Saber, Religião→Pilotagem (INT); `periciasDoModo()` troca os nomes (e a lista de
    idiomas, `SW_IDIOMAS` em 025) no modo SW5e; `calc` usa o atributo do SW5e quando `ehSw(f)`.
  - Assistente (060): `swNovoRascunho()` (95-sw5e) cria o rascunho com `mundo:'sw5e'`, `sis:'2014'`, `packs:['sw5e']`; sem escolha de edição nem
    de livros; "Espécie e antecedente"; escolha de atributo restrita (`esc.de`, ex. droides "SAB ou CAR"); antecedente com escolha de perícias
    (`skQ`, `periciasDoAntecedente(d)`, `act.wbgsk`; não avança sem escolher); idiomas sem o Comum. `fichaDoRascunho`/`criar` gravam `f.mundo`.
  - Ficha: o padrão da de D&D; aba Magias escondida nas fichas de SW5e (poderes na E2).
  - Testes: `testes/sw5e.py` (40), `testes/calculos.py` (+6 contas do SW5e).
- **E1b ✅ (22/12): talentos e traços de espécie.**
  - 65 talentos do livro básico (`ferramentas/sw5e/pt/talentos.json`, chave de topo "talentos") em `TL.T['sw5e_<chave>']`, categoria geral,
    com o +1 de atributo dos meios talentos (`a`) e efeitos automáticos só onde o texto do SW5e bate com o motor (`FX_TAL` em gera.py:
    Durável +2 PV/nível, Observador +5 passiva, Móvel +3 m, Resiliente salvaguarda). Atenção: no SW5e o Alerta dá proficiência em
    iniciativa (não +5) e o Robusto não dá PV; não copie efeitos do D&D pelo nome.
  - Antecedentes oferecem 8 talentos (`P14.BGS[k].talentos`); ao terminar a criação de SW5e abre `abreEscolhaDeTalento({src, so})` com a lista
    (`so` filtra por chave; sem filtro de categoria nem nome de livro na ficha de SW5e).
  - Espécies: visão no escuro (`dv`) e resistências (`res`) vão para `TRACOS` (o cálculo e a mesa já usam).
- **E1c ✅ (22/12):** armadura natural (`caBase`: Wookiee e Weequay 13, Nautolano e Trandoshano 12) e armas naturais (`nat`: garras,
  Lutador Desarmado) extraídas das espécies (`extrai.py`, nomes em PT pela ordem `ordem_tr`); Alerta do SW5e = `fx.ini:'pb'`;
  créditos: a ficha de SW5e mostra um campo só, "Créditos (cr)", guardado em `moedas.po`.
- **E2 ✅ (22/12): poderes da Força e de Tecnologia.**
  - 399 poderes do livro básico (200 da Força, 199 de Tecnologia) com textos próprios (`ferramentas/sw5e/pt/poderes1..5.json`, chave
    "poderes"); mecânica da fonte (círculo, escola luz/sombra/universal/tecnologia, tempo, alcance, duração, concentração, salvaguarda,
    dano, aumento por círculo). Entram em `MG.lista` com `pk:'sw5e'` e `swTipo` (forca/tec); nome igual a magia de D&D ganha sufixo
    "(Força)"/"(Tecnologia)" (ex.: Curar (Força)).
  - Regras: `SW_PODER` e `swPoderesCalcula` em `10-nucleo/025` (tabelas de `module/config.mjs` do SW5e para Foundry: conhecidos, pontos por
    nível full 4 / 3/4 3 / half 2 / arch 1, círculo máximo, limite de uma vez por descanso longo; multiclasse como `actor.mjs`: pontos
    somam, Tecnologia pela metade, círculo pelo nível de conjurador combinado). `calc(f).swp` = {forca, tec}: max, usados, resta,
    conhecidos, circuloMax, limite, escolas (CD/ataque por escola), altos. Arquétipos que conjuram (`sub[..].pc`): Saqueador, Enganador,
    Especialista em Escudo.
  - Ficha (`95-sw5e/020-poderes.js` + ganchos): aba "Poderes" com o quadro de pontos (`swPontosHTML`, ajuste −/+ `act.swpts`, atributo dos
    universais `f.swUni` e dos pontos `f.swAtr`); conjurar = um botão por círculo até o máximo, custo círculo + 1 (`swOpcoesPontos`,
    `conjuraMagia` modo `pontos` → `swGastaPontos`); CD/ataque pela escola (`contaDaMagia` → `swAtributos`); descanso longo devolve tudo, o curto os de
    Tecnologia (`swDescanso`); catálogo abre filtrado na classe conjuradora (`swClasseConjuradora`). Na ficha: `f.swPts`, `f.swAlto`.
  - Testes: `testes/calculos.py` (+8 contas de pontos), `testes/sw5e.py` (aba, catálogo, conjurar, descanso).
- **Falta nos poderes:** opções que mexem nos poderes (Conjuração Fortalecida do Consular etc.) só como texto; pré-requisitos não são
  conferidos; o limite de poderes conhecidos é só informado (como no D&D).
- **E3 equipamento ✅ (2026.12.23-z):** 63 armas, 8 armaduras, 6 escudos e 78 itens do livro básico.
  - Dados: `extrai.py` → `base.json['equipamento']`; textos em `pt/equipamento.json`; `gera.py` → `SW5E.EQUIP` {ARMAS, ARMADURAS, ITENS}
    (props com rótulo em português `ptxt` e no motor `props`: leve, pesada, duas, versatil, alcance, arremesso, municao, recarga).
  - Motor (`10-nucleo/025`, `swRegistraEquipamento`): armaduras em `ARM['sw_<k>']` (a CA usa o cálculo de sempre); escudos em
    `SW_ESCUDOS` (+1/+2/+3); armas em `SW_ARMAS`; itens em `TL.I['sw5e_<k>']`. `armaduraDoModo(f)` separa as armaduras de D&D e do SW5e
    (Tomo, Oficina e armadura mágica usam); `ehArmaduraSw(k)`.
  - Ficha (`95-sw5e/030-equipamento.js`): "Adicionar" do inventário com Blasters / Vibroarmas / Sabres de luz / Armaduras / Escudos
    (`swEquipAdicionaHTML`, valores `s<k>` arma e `S<k>` escudo → `swEquipamentoAdiciona`); loja em créditos (`swLojaItens`, `swLojaLeva`, `swCreditos`;
    `ljItens`/`ljLeva`/`ljPo`/`ljHTML` desviam para a ficha de SW5e; dinheiro em `f.moedas.po`); assistente: armadura, escudo,
    armas (sem exóticas) e créditos iniciais (`swWizardEquipHTML`, `act.swwarma`, `swCriarEquip`), sem o pacote de antecedente do D&D.
  - Testes: `sw5e.py` (+10: assistente, adicionar, escudo, D&D sem armaduras do SW5e, loja) e `calculos.py` (+3 CA com armadura).
- **Proficiência com armas ✅ (2026.12.24-h):** regras por classe em `gera.py` (`PROF_ARMAS`, "grupo:categoria[:condição]", conferidas na
  API do sw5e.com) → `CL[k].armasProf`; cada arma guarda `pc` (fin, dex, hvy, spc, two, str). `swProficiente(f, a)` (95-sw5e/030) usa a
  classe inicial; a arma entra com `prof` certo (adicionar, loja, assistente) e a lista e o assistente marcam "sem proficiência".
  Multiclasse e arquétipos que dão armas (ex.: Tático do Erudito) ainda não somam: marca-se na arma.
- **Falta no equipamento:** propriedades especiais do SW5e
  (oculta, luminosa, queima...) só como texto; não há riqueza inicial no livro, então os créditos iniciais são combinados com o mestre.
- **Holocron ✅ (2026.12.24-h):** o Tomo do modo SW5e, módulo `src/mod/holocron/` (renderTomo em 70-tomo carrega no SW5e). Seções
  classes (com arquétipos e regras de armas em texto, `armaRegraTexto`), espécies, antecedentes, talentos, poderes (filtros por tipo e
  círculo) e equipamento (ids `a_`/`d_`/`i_` para arma/armadura/item). Endereços `#tomo/<seção>/<chave>`; busca por nome e texto.
  Estilo `.hc-*` em `35-sw5e.css`. Testes em `sw5e.py`. Falta: links entre verbetes nos textos, inimigos.
- **Opções de combate ✅ (2026.12.24-j):** 100 manobras, 20 formas de sabre, 32 estilos e 32 maestrias de luta do livro básico
  (`extrai.py` → `base.json` `opcoes`; textos em `pt/manobras1|2.json`, `pt/formas_estilos.json`, `pt/maestrias.json`; catálogo
  `SW5E.OPCOES`). `10-nucleo/026-sw5e-opcoes.js` registra grupos `sw:true` nas Escolhas de classe (`ESC.G`): estilo (guerreiro 1º,
  +1 no Especialista de Assalto 10º; guardião e batedor 2º), manobras (`swManobrasConhecidas`: guerreiro pela metade a partir do 2º,
  erudito e especialista tático inteiros, tabelas `SW_SUPERIORIDADE` do actor.mjs), forma (guardião de arquétipo `_form`, 3º) e os
  talentos Estilista de Combate, Iniciado nas Formas e Mestre de Combate (`max` por quantas vezes o talento foi pego). Recurso
  "Dados de Superioridade (dX)" em `swRecursosDeCombate` (entra em allRes). `ESC.qtdDe` aceita `qtd` função; `escGrupos` aceita `max`
  função. O Tomo do D&D pula `g.sw`. Holocron ganhou a seção Combate (ids `m_`/`f_`/`e_`/`x_`).
  Falta: filtro por tipo na lista de manobras, efeitos automáticos (só texto), Iniciado nas Formas com mais de uma forma.
- **Tema do Holocron ✅ (2026.12.24-l):** capa com o holocron (cubo 3D de luz girando, anel em órbita, feixe e projetor: `CUBO`
  em `src/mod/holocron/`), arquivos como cristais de memória (cantos de mira, varredura, contagem "N registros", entrada em cascata
  por `--i`), mesa holográfica em perspectiva no fundo (`.hc::before`), linhas de registro com barra de luz e verbetes que se
  materializam. Variáveis `--holo`/`--holoA` em `.hc`; poderes do lado sombrio (`ladoDe`) trocam para vermelho (`data-lado=sombra`).
  "Menos movimento" e prefers-reduced-motion desligam as animações. O CSS fica no módulo (`020-estilo.js`, `poeEstiloDoHolocron`), fora da página inicial (o teste `construcao.py` limita a página a 200 KB).
- **Bestiário (E4, parte 1) ✅ (2026.12.24-m):** 272 inimigos do SW5e (`extrai.py` → `base.json` `inimigos`: números de CA, PV,
  atributos, ND, salvaguardas, perícias, sentidos, resistências e itens com ataque/dano/CD/recarga; textos em `pt/inimigos1..7.json`).
  `gera.py` monta no formato dos monstros do SRD (SRDMON) e grava o **módulo** `src/mod/bestiario-sw5e/` (325 KB, fora da página
  e do `sw5e.js`); a "Conjuração Inata" ganha os nomes dos poderes em português. `srdm()` (50-oficina/080) devolve o bestiário do modo
  (`carregaBestiarioSw`, baixado ao entrar no SW5e por `poeModo` e `aoIniciar`); `nomeDoBestiario`/`creditoDoBestiario` trocam título e
  crédito. Na mesa de SW5e o "Novo token" lista os inimigos e cria o token como os do SRD (ataques e salvaguardas automáticos). Holocron
  ganhou a seção Bestiário (`fichaDoMonstroHTML`). Teste em `mesa_sistemas.py` e `sw5e.py`.
  Falta: Oficina do SW5e (monstros próprios e cópia do bestiário), tipos de dano do SW5e nas resistências dos personagens, poderes dos
  inimigos clicáveis na mesa.
- **Oficina do SW5e ✅ (2026.12.24-q):** a Oficina do D&D serve os dois modos. Criação feita no modo SW5e ganha `mundo:'sw5e'`
  (`criacaoNova` + `swNovoCriacao` em 95-sw5e/040) e entra nos catálogos com `pk:'sw5e_hb'` (`pkHb` em `registraCriacoes`), que só as fichas de SW5e
  aceitam (`pacotesDaFicha` inclui `sw5e_hb`; `okHb` continua só para o `hb` do D&D). Arma, escudo e armadura vão para `SW_ARMAS`,
  `SW_ESCUDOS` e `ARM['sw_hb_...']` (`equipamentoCriacaoSw`), aparecem em Adicionar ("Da Oficina") e na loja. `criacaoDoModo(h)` filtra a lista
  da Oficina, os inimigos da mesa e as armas homebrew da ficha de D&D; tokens e tabelas valem nos dois modos. `tiposDoModo()` troca
  nomes e textos (Arquétipo, Poder, Inimigo...); editor de poder com tipo (universal/luz/sombra/tecnologia) e classes do SW5e;
  espécie e antecedente sempre de 2014. "Copiar" do bestiário cria inimigo do SW5e. As telas "em construção" do SW5e saíram.
  Teste: `sw5e_oficina.py` (grupo 2).
- **Opções de classe ✅ (2026.12.24-q):** as 220 "invocations" do livro básico (`extrai.py` → `opcoes.classe`, com classe, arquétipo
  exigido e nível do requisito "Classe (Arquétipo) nível, item"; textos em `pt/opcoes_classe1|2.json`). `opcoesDeClasseSw()` em
  `10-nucleo/026` cria um grupo por classe (`SW_OPCOES_DE_CLASSE`, quantidades das tabelas do Foundry); as do engenheiro só para
  Armormecânico, Armeiro e Engenhoqueiro (`sub`), e cada opção de arquétipo só para ele (`fx.sub`, via `escolhaServe`). Holocron: entram em
  Combate (ids `c_`, "Quem usa" pela classe/arquétipo/nível). Itens que faltavam do livro básico (explosivos, jogos, implementos,
  instrumentos: 24, `pt/equipamento2.json`).
- **Conteúdo do livro básico completo.** Fora do livro básico (fica para "conteúdo expandido", se um dia): Expanded Content (EC),
  Wretched Hives (itens aprimorados, modificações), Starships (naves). Automação da mesa do SW5e não é prioridade (pedido do dono).
- **Conteúdo expandido, leva 1 ✅ (23/12, conta 3): 111 espécies e 41 antecedentes** (livro "EC" da fonte).
  - Pacote opcional por ficha: `f.packs` com `sw5e_ec`. `SW_PACOTES` e `pkSw(x)` em `10-nucleo/025`; no catálogo a entrada leva `pk:'ec'`
    (livro novo = mais uma linha em `SW_PACOTES`). Desligado por padrão. O interruptor é `swPacotesHTML(packs, 'wpack'|'fpack')`
    (`95-sw5e/050-conteudo-expandido.js`), no passo 1 da criação e no cartão Regras da aba Personagem. Desligar não apaga o que a ficha usa.
    Com ele ligado, `opcoesComSelo` separa a lista em "Livro básico e suas criações" e "Conteúdo expandido".
  - `extrai.py`: `EXPANDIDO` diz que livros entram em cada tipo; `marca_livro` guarda `livro`. Só no expandido, `pericias_fixas` e
    `idiomas_do_texto` leem frases mais variadas. Textos em `pt/especies_ec.json` e `pt/antecedentes_ec.json`.
  - Três traços vêm cortados na fonte (Adaptação do nikto, Herança Kiffar, Mutação do theelin): as opções foram conferidas no EC 02 do GM Binder.
  - Novo no motor: Robustez (`pv` por nível, também em Zabrak e Gamorreano), CA fixa (`caFixa`, colicoid), escolha com valores diferentes
    (`esc.vs`, meio-humano +2/+1), tamanho Miúdo. Resistências que o livro básico perdia: veneno (Twi'lek, Devaroniano) e frio (Mon Calamari).
  - Holocron: filtro por livro nas seções que misturam os dois. Testes: `sw5e_expandido.py` (grupo 3) e +3 em `calculos.py`.
  - Só como texto (fica para a automação): poderes que a espécie dá, escolhas de perícia/ferramenta dos traços, linhagens do nikto, +1 na CA
    de Pequeno e Ágil, teto de DES de Lento e Pesado, aumentos da outra espécie do meio-humano.
- **Conteúdo expandido, leva 2 ✅ (24/12, conta 3): 92 talentos, 66 poderes e 19 manobras.**
  - Segundo pacote opcional: `sw5e_wh` (Wretched Hives, "Submundo"), hoje com 22 talentos. `swResumoDoPacote(pk)` conta o que cada pacote traz.
  - Talentos com opções (Melhoria de Classe, Melhoria Multiclasse, Toque de Classe, Foco e Supremacia em armas): cada opção é um talento,
    com chave `<pai>_<opção>` (`PAI_TAL` em `extrai.py`); o talento-pai, que só apresenta a lista, não entra. A Melhoria Multiclasse dá duas
    opções: marcam-se as duas. Os antecedentes continuam oferecendo só talentos do livro básico.
  - Poderes e manobras levam o `pk` do pacote (`MG.lista`, 5º campo das opções em `ESC`). Textos: `pt/talentos_ec.json`, `poderes_ec.json`, `manobras_ec.json`.
  - Corrigido na extração, também no livro básico: 29 poderes com jogada de ataque (`rpak`/`mpak`, ex.: Choque) não rolavam ataque, e 77
    poderes de toque estavam sem alcance. `AJUSTE_POD` guarda os poucos poderes em que os campos da fonte não batem com o texto.
  - Só como texto: pré-requisitos, efeitos dos talentos, regras de companheiro, os ajustes "+1 a cada dois círculos".
- **Conteúdo expandido, leva 3 ✅ (24/12, conta 3): 95 arquétipos (698 habilidades) e 234 opções de classe.**
  - A fonte repete a mesma habilidade em cada nível em que ela cresce; `extrai.py` guarda só a primeira (o texto traz a escala). Ficou de fora
    a versão antiga da Engenharia Cibertécnica ("depreciated"). Textos em `pt/arquetipos_ec_<classe>.json` e `pt/opcoes_ec_<classe>.json`.
  - Chave na ficha: `sw5e_ec_<arquétipo>` (`swRegistraArquetipos`, `swChaveDoArquetipo` em `10-nucleo/025`).
  - `10-nucleo/026`: Abordagem do Campeão, Prática do Imprevisível e Técnica do Olho Certeiro (`SW_COM_SUPERIORIDADE`) ganham manobras e dados pela metade; Especialista de Esquadrão, inteiros; Totens e
    Aprimoramentos de Munição têm lista própria (`SW_LISTAS_DO_ARQUETIPO`); modificações valem para os engenheiros novos.
  - **Expandido num arquivo à parte:** o gerador grava `catalogos/sw5e.js` (básico) e `catalogos/sw5e_ec.js` (tudo com `pk`, `window.SW5E_EC`).
    No site, quem tem ficha que usa o pacote espera o arquivo antes da tela (`swEsperaCatalogo`, `faltaSw5e`); para os outros ele chega 3 s
    depois da primeira tela (`emSegundoPlano`, em `10-nucleo/001`), ou na hora em que ligam o pacote ou abrem o Holocron. `swJuntaExpandido` junta as tabelas e
    `swRegistraTudo` pode rodar de novo sem repetir nada. As contagens do interruptor vêm de `SW5E.EXTRAS`. Teste em `construcao.py`.
  - Só como texto: efeitos das habilidades, companheiros, droides e espíritos (fichas em texto corrido).
- **Falta (conteúdo):** leva 4, equipamento EC/WH, itens aprimorados e modificações. Depois a automação; a mesa do SW5e por último
  (pedido do dono).
**Guia dos textos em português** (o mesmo dado aos agentes; use para escrever textos novos): palavras próprias, nunca tradução frase a frase;
mecânica completa (números, dados, alcances, escala por nível); 1 a 3 frases; medidas métricas (5 pés = 1,5 m); atributos em sigla
(FOR, DES...) e "a Força" para a energia mística; termos: poder da Força, poder de tecnologia, pontos de Força/tecnologia, dados de
superioridade, manobra, sabre de luz, blaster, vibroarma, créditos, droide, dano cinético/energia/íon/sônico, Saber, Tecnologia, Pilotagem.
- **Conteúdo expandido, leva 4a ✅ (24/12, conta 3): 143 armas, 12 armaduras e escudos e 162 itens** (80 armas e 39 itens do EC; o resto é do Submundo).
  - Textos em `pt/equipamento_ec.json`; nome e explicação de cada propriedade de arma e armadura em `pt/propriedades.json` (vira `SW5E.PROPS`; o Holocron mostra).
  - `extrai.py`: arma que só existe na fonte como modo "(Burst)"/"(Rapid)" entra com o nome sem o modo (dado do Rapid pela metade); `completa_props` busca no texto
    os números que o campo traz só como "sim". O alcance das armas de projéteis do livro básico, que vinha pela metade, foi corrigido do mesmo jeito.
  - Arma modular (`modos`: bo-rifle, IWS, bastão-sabre) entra na ficha com uma linha por modo (`swArmasDaFicha`). Arma sem dado usa o dano da munição (`swDanoTxt`).
  - Listas por pacote: `swDoPacote`, `swArmasDe(f)`, `swEscudosDe(f)` e `armaduraDoModo(f)` (`10-nucleo/025`); a loja refaz a lista quando os pacotes mudam (`SW_LOJA_DE`).
  - Lacunas da fonte: trajes especiais e torpedos não têm números ("combine com o mestre");
    agarra-homens, boleadeira e blaster de ombro não dizem a FOR/DES mínima.
  - Só como texto: efeitos das propriedades (salvaguardas ao acertar, brutal, afiada...), das munições e dos consumíveis.
- **Conteúdo expandido, leva 4b ✅ (24/12, conta 3): 203 itens aprimorados, em 790 graus** (munição, explosivos, consumíveis, vestimentas, armaduras, armas, equipamento).
  - A fonte repete o mesmo item em cada grau; `familias()` (`extrai.py`) junta tudo numa família com a lista de graus (`EQUIP.APRIMORADOS[k].v = [[nome do grau, raridade 0 a 5]]`).
    No texto (`pt/aprimorados.json`), `{a|b|c}` é o valor de cada grau; o gerador recusa se a quantidade de valores não bater. Nomes dos graus: chave `graus` do mesmo arquivo.
  - `swRegistraAprimorados` (`10-nucleo/025`) cria um item da ficha por grau: `sw5e_ap_<família>_<raridade>`, `cat:'Aprimorado'`. `SW_RARIDADES` dá os nomes; `swTextoDoGrau(texto, grau)` escolhe o valor.
  - Já contam na ficha (`fx`): mantos Jedi, cintos de força, cardiorregulador, armadura e escudo aprimorados, armaduras Jensaarai e Beskar'gam (só o +1 inicial; os bônus de conjunto são texto).
    Bônus de armas são texto: a pessoa põe na própria arma.
  - Loja: categoria Aprimorados com filtro de raridade; sem preço (a fonte não traz). Holocron: um verbete por família (`aprimoradoHTML`).
- **Conteúdo expandido, leva 4c ✅ (24/12, conta 3): 391 modificações, em 1.108 graus. Fecha o equipamento do conteúdo expandido.**
  - Mesmo formato das famílias da 4b: `EQUIP.MODIFICACOES`, itens `sw5e_mod_<família>_<raridade>`, `cat:'Modificação'` (`swRegistraFamilias`, no lugar de `swRegistraAprimorados`).
    `grupo` diz onde a modificação vai (blaster, vibroarma, implante cibernético, droide...). Textos: chave `modificacoes` de `pt/aprimorados.json`.
  - `pp: [[tabela, propriedade]]` liga a modificação à explicação em `SW5E.PROPS`; `PROPS.FOCO` é nova (21 propriedades de geradores de foco e wristpads). Os textos das propriedades
    vieram do `lang/en.json` da fonte, que também tinha a regra de "imprudente" que faltava na 4a.
  - Loja: categoria Modificações. Holocron: filtro por tipo de equipamento (`#hc-tipo`).
  - Por enquanto é tudo texto: instalar numa arma ou armadura (espaços do chassi, limite de raridade) e somar os números fica para a automação.
- **Automação, leva 1 ✅ (24/12, conta 3): modificações instaladas entram na conta.**
  - Conta em `10-nucleo/027-sw5e-modificacoes.js`, tela em `95-sw5e/060-modificacoes.js`, teste `testes/sw5e_modificacoes.py` (grupo 3).
  - A peça guarda `mods: ['sw5e_mod_<família>_<raridade>']`. Instalar tira da mochila; tirar, ou remover a peça, devolve. `SW_ESPACOS_DA_PECA` = 4 (aprimoramentos à parte);
    passar disso só avisa, porque o Engenheiro ganha mais espaços. Raridade máxima do chassi não é cobrada.
  - Efeitos no catálogo: `ef` (vale instalada: `p`, `com`, `sem`, `at`, `dn`, `dd`, `al`, `fx`) e `fx` (implantes, valem na mochila). 88 famílias com `ef` e 14 com `fx`; as outras são texto.
    `fx.mais = {for:[quanto, quanto sobe o máximo]}` é novo no motor (`somaDosItens`, `atributosNaConta`).
  - `contaDoAtaque` agora devolve também `rola` (expressão dos dados), `crit` (margem da arma) e `notas`. Quem rola dano deve usar `rola`; `dmg` é só para mostrar.
  - Dados: `1d8v2` soma 2 a cada dado que sair no máximo (viciosa); `1d8c` só entra no crítico (brutal).
  - Já contam também sem modificação: brutal, afiada, viciosa, pesada (metade do mod. de FOR) e potente (FOR ou DES).
  - `swk` = chave da arma no catálogo (fichas antigas são reconhecidas pelo nome). Corrigiu "Pistola blaster" tratada como a Pistola do D&D: perdia proficiência e usava alcance errado na mesa.
  - Próxima leva: propriedades com escolha (cruel, perfurante, defensiva, imprudente), as que pedem salvaguarda ao acertar (chocante, sonora, neural...), rajada e disparo rápido, FOR/DES mínima.
- **Automação, leva 2 ✅ (24/12, conta 3): propriedades com escolha, com salvaguarda e com exigência.**
  - Regras em `10-nucleo/028-sw5e-propriedades.js`; botões na linha do ataque em `95-sw5e/070-propriedades.js` (`swmodo`, `swtiro`).
  - `arma.swm` guarda o que está ligado: cruel, perfurante, penetrante e "com as duas mãos" (até desligar); defensiva e imprudente mexem na CA
    (`swCaDosModos`, em `bonusDeCaProprios`) e, com iniciativa na mesa, ficam presas ao turno (`{ t, k }`) e acabam sozinhas no próximo.
  - Ao acertar (`extra.swAcerto` → `swAoAcertar`): chocante, sonora e neural pedem a salvaguarda; desarmante, no crítico.
  - No lugar do ataque (`swNoLugarDoAtaque`): rajada, disparo rápido, mordente, radiante e corruptora. CD 8 + ataque (`contaDoAtaque().cd`),
    munição certa, vantagem do alvo no alcance longo (`pedido.van` em `pedeSalvaguarda`).
  - FOR ou DES mínima: desvantagem com o motivo; sem a FOR, rajada e disparo rápido ficam travados. Arma inteligente usa a DES e a proficiência dela.
  - Modificações novas na conta: Amortecedor de recuo, estabilizadores, Núcleos de rajada, rápido e semiautomático, Interface inteligente e os
    cristais que trocam o tipo de dano. Teste: `testes/sw5e_propriedades.py`.
  - Falta: os modos usam sempre o número inteiro (a regra diz "até"); desintegrante, disruptiva e silenciosa; contar os disparos até recarregar; a
    queimadura do segundo turno (radiante) e o bloqueio de cura (corruptora) são só aviso; resistência a dano sônico e cinético na mesa.
  - Próxima: habilidades de classe e poderes mais usados.
- **Importar do sw5e.com ✅ (25/12, conta 3):** ver `importar-pdf.md`. Junto: a perícia que aparecia como "Piedade (SAB)" é **Pilotagem (INT)**, como no livro e no sw5e.com (chave `reli`), e o
  Crítico Aprimorado do Especialista de Assalto entra na conta (`swMargemDoArquetipo`, soma com arma afiada). Só como texto: a margem e o +1 de ataque da Supremacia em armas, o dano da Força Bruta.
- **Escolhas dentro de escolhas ✅ (26/12, conta 5).** Tudo o que diz "escolha uma maestria, um estilo, uma perícia..." abre a lista na ficha.
  - Tabela única em `10-nucleo/026-sw5e-opcoes-dentro.js` (`gruposDeDentroSw`): cada linha é um grupo `sw_d_*` com a fonte (`daOpcao`, `doTalentoSw`, `daEspecieSw`, `daClasseSw`),
    a quantidade (número ou `porNivel`) e as opções. O grupo tem `quantas(ficha)`; `escGrupos` só o mostra quando dá mais que zero. Para incluir outra, basta uma linha.
  - `apl: [pericia|ferramenta|idioma|arma|poder, chave]` entra de verdade na ficha (`aplicaEscolhas`, 40-ficha/130) e sai se a escolha for desfeita; `ficha.escAp` guarda só o que entrou por aí.
    `res` vira resistência (`defesasDasEscolhas`); `impede` diz por que não dá para escolher; `familia` impede repetir entre grupos; `repete` deixa pegar de novo.
  - Poder de fora da classe: `aExtra` (não conta nos conhecidos) e `paga`: `uso` (uma vez por descanso longo), `forca`/`tec` (pontos do outro tipo), `foco` (pontos de foco).
  - Entraram junto: Pontos de Foco do monge e Fúria do berserker (usos, dano e resistências pela tabela do sw5e.com), Especialização de operativo, erudito e batedor, atributo do Resiliente.
  - Teste: `testes/sw5e_escolhas.py`.
- **Contadores de uso ✅ (26/12, conta 5).** `10-nucleo/029-sw5e-usos.js` lê do texto da habilidade ("2 usos (+1 no 5º, 9º...) por descanso longo") e cria o contador nos Recursos.
  - Vale para classe, arquétipo, opção escolhida, talento e espécie. Conteúdo novo ganha o seu se a frase seguir esse formato. O nome do contador é o da habilidade: as reações da mesa o acham por ele.
  - `SW_CONTADORES_FEITOS`: os que não saem do texto. Fôlego, Surto e Aptidão Potente usam os ids do D&D (`folego`, `surto`, `insp`) e por isso já curam, liberam a ação e dão o dado ao aliado.
  - Ficam de fora (`SW_SEM_CONTADOR` ou frase com "tabela"/"coluna"): usos por criatura ou por efeito (Análise Crítica, Criação de Totens, Presença Sutil) e os da tabela do engenheiro (Droide, Estrutura Portátil).
- **Maestrias e escolhas no combate ✅ (26/12, conta 5).** Contas em `40-ficha/223-sw5e-maestrias.js`, botões e a lista do que é automático em `mod/ficha/223` (`NO_COMBATE_SW`).
  - 26 das 32 maestrias fazem algo sozinhas, às vezes só uma parte do texto. A janela de escolha diz "No combate: ..." ou "Só texto".
  - Também: Matador de Colossos, Escapar da Horda, Vontade de Aço, Evasão e Esquiva Sobrenatural (só a escolhida vale), Armadura Personalizada, seis técnicas elementais, Adepto de Poderes,
    Causar Dano e Prestar Auxílio, Escudo da Força, Deflexão, Calmo e Controlado, Segundo Coração e parecidos.
  - A mesa agora entende cinético, íon e sônico no texto das defesas (`TIPOS_DE_DANO_NO_TEXTO`).
  - Falta: usos do Droide Companheiro e da Estrutura Portátil.
  - Teste: `testes/sw5e_maestrias.py`.
- **Contra-ataques, golpes extras e linhagens ✅ (26/12, conta 5).**
  - Revides em `mod/mesa/223-sw5e-contra-ataques.js`: usam a caixa do ataque de oportunidade, com `mot.pen` (tira a proficiência, `COMBATE.pena`), `mot.dado` (soma no dano), `mot.blaster` e `mot.todas`
    (que armas aparecem). Gatilhos: erraram ou feriram (`respostaAoErro`, `respostaAoFerimento`), erraram um aliado, caiu ou se levantou (`quedaReageSw`), chegou a 9 m, conjurou a até 9 m.
  - Golpes extras: botões `mg_*` em "Ações da subclasse e da espécie" (`golpeSw`, mod/ficha/223), sem a proficiência e, quando a regra manda, uma vez por turno.
  - Nikto e Theelin: `SW_LINHAGENS` (025) no seletor que já existia (`espEsc`). `mais` leva `van`, `nat`, `movL` e `skL` para `tracosDe`. Sentido Apurado e a audição do Nikto da Montanha são só texto.
  - "Mais um idioma à escolha": abre a lista em todas as espécies que têm essa frase.
  - Teste: `testes/sw5e_contra_ataques.py`.
- **Vários alvos, afinidade e explosivos ✅ (26/12, conta 5).** Teste: `testes/sw5e_area_e_explosivos.py`.
  - `mod/ficha/224-sw5e-explosivos.js`: `lerExplosivo(chave)` transforma o texto do item em salvaguarda, dano, condição, área e duração (vale para os
    itens comuns e os aprimorados; o teste confere todos, então **item novo segue as mesmas frases**). `contaDoExplosivo` aplica as maestrias de
    Explosivos, Venenos e Área. Mina: `item.armadas`; cartucho de três disparos: `item.disparos`; veneno na arma: `arma.veneno`.
  - Munição ligada à arma: `municaoNaArma` dá o dado do lançador e troca o tipo; `explosivosDoAtaque` leva as salvaguardas (`extra.swMunicao`).
  - `mod/ficha/225-sw5e-afinidade.js`: Bogan é a marca `~` (`marcasDaMagia` → `rolaPartes` → `LIMIAR_DO_DADO`); Ashla fica em `ficha.pv.ashla`;
    Saraivada e Ataque Giratório usam `umPorAlvo` em `rolaD20` (um d20 por alvo, dano rolado uma vez).
  - `comecaArea` aceita `paga(area, continua)` (o preço só sai ao confirmar o lugar), `depois(alvos)` e `naSalvaguarda(ids)`.
  - Só texto: desintegração e carbonita ao cair a 0 PV (aviso na mesa), torpedos, laço, calibradores e colimadores; as maestrias de Assistência, Luta às
    Cegas e Observação.
- **Chocado, batedor e sentinela ✅ (26/12, conta 5).** Teste: `testes/sw5e_chocado_e_classes.py`. Condições conferidas em sw5e.com/rules/phb/conditions.
  - Chocado: sem reações (nem ataque de oportunidade) e só ação ou só ação bônus (`chocadoImpede`, 20-mesa/050); o deslocamento não muda.
    1 nível de lento tira 4,5 m (2: 7,5 m; 3: 9 m; 4: parado). Exaustão na mesa de SW5e: 2 a 4 vale 1 nível de lento, 5 para.
  - Defesa contra Ataques Múltiplos: efeito `dcs` no alvo (−4 só nos ataques de quem pôs). Resistir à Maré: `mot.mare` escolhe o novo alvo e o mestre
    recebe uma oportunidade com `mot.gratis` (não gasta reação).
  - Maestria de Sentinela: Postura defensiva é `eco.opx` (ataques de oportunidade a mais); ao Esquivar, a 1ª reação vira `eco.rx2` (`gravaEconomia`).
  - Sentinela: Golpe Duplo (`golpeduplo`, gasta `swforca`), de graça com 1d4 pelo Fluxo Focado, e Tempo Lento. Uma vez por rodada: `usouNaRodada`.
  - No caçador do D&D de 2014, as mesmas escolhas (`cacador14`) ainda são só texto: dá para reusar estas funções.
