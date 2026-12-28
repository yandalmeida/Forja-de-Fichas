# Experiência da mesa virtual

Pedido do dono (25/12/2026): deixar a mesa mais fácil e intuitiva, comparando com outras mesas virtuais. Etapas combinadas com ele.

## Etapa 1 (feita): o combate de quem joga
- **Dois toques só marcam o alvo.** `alvoDuplo` (`mod/mesa/030`) devolve o cartão que estava aberto antes (`voltaSelecaoDeAntes`). Um toque num token
  alheio espera 260 ms pelo segundo (`escolheToken`); no próprio token, e em todos para o mestre, o cartão abre na hora. Código em `mod/mesa/035-toque-e-vista.js`.
- **Aviso com o nome do alvo** (`alvoBarHTML`, `mod/mesa/130`); com vários, mostra quantos.
- **O mapa abre no personagem** (`enquadraNoComeco`): só para quem joga; mestre e TV veem o mapa inteiro. Se a pessoa já mexeu na vista, nada muda.
  Botão 🧍 "Ir ao meu token" (`act.mpmeu`) e tecla Home.
- **Armas no painel de Combate** (`mod/mesa/055-ataques-no-painel.js`, `ataquesNoPainelHTML`): na vez do jogador; usa o mesmo `act.atk` da ficha. O Cyberpunk segue com o seu painel.
- Teste: `testes/mesa_toque.py`.

## Etapa 2 (feita)
- **Mira** (`mod/mesa/055`): sem alvo marcado, tocar na arma liga `MAPA.mira`; `marcaDaMira` destaca quem está no alcance (`.miraSim`) e apaga o resto
  (`.miraNao`); o próximo toque ataca (`miraEscolhe`, chamada por `escolheToken`). Esc ou Cancelar sai. Com um alvo marcado, a arma avisa se ele está longe.
- **Magias no painel** (`magiasNoPainelHTML`): truques e preparadas; quem não prepara vê todas. O botão faz o mesmo que o da ficha (`act.cast`).
- **Mapa maior** (`#v-sessao.mapaAberto.topoCurto`, `60-telas.css`): largura toda, topo e abas em uma linha; no celular o topo do site some nesta aba.
  Ao arrastar, os painéis ficam a 25% (`paineisTransparentes`, `.mexendo`).
- **Cartão do token**: abre do lado que tapa menos tokens (`ladoLivreDoCartao`); números de PV/CA e altura no chão ficam em "Mais opções" (a lixeira é um ícone no canto dessa linha, `.mplixo`: sempre à vista, a pedido do dono); Enter aplica o dano.
- **Barra do mapa** com nomes (`.nm`); no celular fica recolhida (`act.mprail`, `MAPA.railAb`) e os botões têm 44 px.
- **Muito ferido** (`marcaDeFerido`): gota em quem tem metade dos PV ou menos. O mestre sempre vê; para os jogadores, opção `fer` dos ajustes do combate.

## Trocar de cena (feita, pedido do dono em 25/12)
- Janela ao carregar uma cena: quem vai (personagens, todos, escolher, nenhum) e onde aparece (lugar guardado, toque no mapa, centro). `mod/mesa/115-trocar-de-cena.js`.
- Personagem que não vai fica com `dados.fora` e mora em `MAPA.foraDeCena`, fora de `MAPA.toks` (`separaForaDeCena`, em `tokenRecebe` e no aviso `dd`): o resto do código nem o vê.
  Volta em outra troca de cena ou em Cenas → Fora de cena. Criatura que não vai é apagada, como antes.
- `chegaNaCena` roda por último, com as paredes da cena nova já no lugar. A vista de quem não mexeu no mapa acompanha o próprio token (`acompanhaChegada`).
- Teste: `testes/mesa_cenas.py`.

## Revisão depois das mudanças (25/12, pedido do dono)
Mesmo roteiro na versão de antes (`a1dbfac`) e na atual: mestre e jogadora, sete tamanhos de tela, todos os menus, cartões, abas e imersivo, nos três sistemas.
Corrigido: topo do site escondido depois de sair da mesa no celular; cartão do token em cima da barra; ferramentas cortadas em tela baixa; painéis e nome da
mesa apertados perto de 900 px; Esc na mira saía do imersivo; toque de chegada armado sem a faixa; armas fora do estilo no imersivo; "muito ferido" na TV
ignorava a opção; cartão pulava de lado ao arrastar o tamanho do token. **TV que às vezes não abria** (já existia): `modulo()` agora espera o site carregar (`siteCarregado`, `10-nucleo/006-modulos.js`).
Teste: `testes/mesa_telas.py`.

## Seleção (submenu próprio, pedido do dono em 25/12)
- Botão "Seleção" (antes "Vários"): `act.mpseltool` liga a última forma usada (`localStorage.selForma`) e abre o submenu (`menuDaSelecaoHTML`, `mod/mesa/105-selecao.js`).
- Formas: retângulo, círculo, laço, um por um. Modo: nova, somar, tirar (`MAPA.selModo`). O que pega: tudo, tokens, desenhos (`MAPA.selPega`).
- Escolhas prontas (`chavesProntas`): todos, personagens, inimigos, feridos, iguais, desenhos, inverter, limpar. Só o que a pessoa vê no mapa.
- As ações dos escolhidos (`selecaoCaixaHTML`, em 100) são uma barra no pé do mapa; no celular, abaixo da linha da seleção.
- Esc limpa os escolhidos; de novo, larga a ferramenta. Trocar de ferramenta guarda os escolhidos.
- `#mpFly` tem a largura do que mostra: antes bloqueava uma faixa invisível do mapa ao lado dos submenus. Teste: `testes/mesa_selecao.py`.

## Token igual para todos (25/12)
Com ficha privada, os outros recebem só nome, foto e PV (`membros_sessao`), e o token aparecia com a foto crua e o anel padrão. O dono publica no token o que já se vê no
mapa (`mod/mesa/036-aparencia-do-token.js`): imagem na coluna `img` e `dados.vis` {im, cor, anel, pos, mont}. O mestre só preenche se ainda não houver. Quem tem a ficha
usa a ficha; quem não tem, `dados.vis` (`infoDoToken`). Campo visual novo na ficha: acrescente em `aparenciaDaFicha`. Teste: `testes/mesa_aparencia.py`.

## Quem pode mover o quê (25/12/2026)
- O banco (RLS de `sessao_tokens`) só deixa o dono do token ou o mestre mudar e apagar. O app segue a mesma regra: `gravaMovimento` não faz nada
  em token que `podeMexerNoToken` recusa.
- `empurra` num alvo de outra pessoa vira um pedido a quem o controla (`pedeCondicoes` com `{ src, emp: 1, mt }`). Antes, Investida e Esmagador
  moviam o alvo só na tela do atacante e ele voltava. Quem controla o alvo e está
  fora recebe o empurrão quando voltar à mesa (o pedido vale 24 h).
- **Avisos ao vivo são provisórios** (`mod/mesa/037-confere-avisos.js`): `mv` e `dd` passam por `aceitaAviso`; sem a gravação no banco em ~3 s
  (15 s se os avisos não param), `confereAvisos` busca a linha, volta ao que está no banco e ignora novos avisos daquele token até uma gravação de verdade
  (`avisoConfirmado`). O que sobra: um aviso forjado ainda aparece por alguns segundos. Acabar com isso de vez pede mudança no banco (canal por pessoa).
- `testes/banco_falso.js` agora recusa, como o banco, mudar ou apagar token alheio (`podeToken`). Teste: `testes/mesa_permissoes.py`.

## Reforma do mapa (25/12, depois da comparação com Roll20, Foundry, Owlbear, D&D Beyond Maps, Fantasy Grounds e Alchemy)
- **Conversa e rolagens no mapa** (`mod/mesa/116-conversa-no-mapa.js`, `#mpConv`, `#mpAvisos`): antes, com o mapa aberto, mensagem e rolagem de outra pessoa
  não avisavam nada. `chegouMensagem`/`chegouRolagem` mostram até três avisos (7 s) e o contador no botão; em outra aba da mesa usam o aviso comum. No celular é gaveta.
- **Fila do combate** (`117-fila-do-combate.js`, `#mpFila`): começa em quem está na vez; `R2` marca a virada. Substitui no computador a barrinha recolhida, o
  "Vez de" do alto e o aviso do canto. `acomodaFila` põe a fila ao lado do zoom ou, sem espaço, embaixo, e publica `--sobFila` (o que fica abaixo dela usa essa altura).
  Quem joga não vê o retrato de quem não enxerga (`retratoLiberado`).
- **"Sua vez"**: a faixa `faixaSuaVez` vale em todas as telas; o cartão grande só aparece fora do mapa.
- **Barra de quem joga** (`barraDeFerramentasHTML`): Ficha, Notas, Conversa, Combate, Medir e "Mais" (`localStorage.mapaBarraInteira`). "Tokens" volta para a frente
  se a pessoa não tem token no mapa ou tem saque esperando. A do mestre mostra tudo.
- **Mesa nova** (`118-guia-da-mesa-nova.js`, `#mpGuia`): três passos para o mestre, no lugar da dica de uma linha. Fecha sozinho ou no × (`localStorage['guiaMesa.<mesa>']`).
- **Vista que acompanha a tela** (`vistaAcompanhaTamanho`, 035): girar o celular ou abrir a ficha mantém o centro. Celular deitado: topo em uma linha e mapa na altura toda.
- Testes: `mesa_conversa.py`, `mesa_fila.py`, `mesa_nova.py`.
- **Segunda leva:** feita (26/12, abaixo).

## Segunda leva da mesa (26/12/2026, conta 3)
- **Copiar, colar e duplicar tokens** (`mod/mesa/106-copiar-tokens.js`): Ctrl+C, Ctrl+V, Ctrl+D; botões no cartão da seleção e em "Mais opções" do cartão do token; "Colar" no grupo Tokens.
  A cópia nasce com PV cheios e sem `ESTADO_DO_ORIGINAL` nem chaves terminadas em `De`/`Src` (**estado novo de token entra nessa lista**). Personagem não é copiado; quem joga só copia o que é seu.
  Cola sob o mouse ou no meio da tela, mantém a formação, não cai em cima de ninguém e serve entre cenas, andares e mesas do mesmo sistema (`copiados` fica na memória da página).
  Ctrl+Z logo depois tira as cópias (`copiaParaDesfazer`, usada por `horizonteUltimo`).
- **Escolhidos andam juntos** ao arrastar um deles, mesmo com a ferramenta Seleção desligada (`MAPA.gd.abre`: clicar sem arrastar ainda abre o cartão).
- **Caminho ao arrastar** (`107-caminho-do-token.js`; as curvas já existiam, mas nada na tela contava): a linha aparece sempre, com a distância que o turno vai cobrar e, na vez, quanto resta.
  Parar um instante ou Q prende uma curva; voltar sobre ela ou Backspace solta; Esc cancela o movimento. A dica some depois de três curvas (`localStorage.curvasFeitas`). Vários tokens juntos seguem sem curva.
- **Topo mais baixo** a partir de 601 px: de 148 para 103 px (duas linhas: 151 px). Nenhum botão saiu.
- **Barra:** o grupo "Mesa" virou "Extras" (a aba já se chama Mesa). A bolinha amarela só acende para o que está em uso agora, e a dica do botão diz o quê (`emUsoNoGrupo`; preferências como a grade imantada não contam).
- Cartão da seleção: sem largura, os botões secundários ficam só com o ícone, e os avisos de baixo sobem, para o "Remover" continuar à vista.
- **Sem faixa embaixo do mapa** (pedido do dono): com o mapa aberto a página não guarda o espaço do dado flutuante (96 px no `body`) e não rola.
- **Ativar modo combate** (`ativarCombateHTML`, 040): no alto do painel de combate, na largura toda; saiu do rodapé, onde quebrava em três linhas. No preparo, o botão do rodapé diz só "Começar".
- **Encerrar combate** (`encerrarCombateHTML`, 040): largura toda, fora da parte que rola, acima do "Próximo turno"; o segundo toque confirma (`MAPA.pediuFim`, 6 s, resiste a redesenhos). No celular em pé aparece com "Mais"; em tela baixa (até 560 px) o painel rola inteiro e ele fica no fim.
- Teste: `mesa_copiar.py`.

## Cuidado
- **Nome de ação (`act.nome`) é único no site inteiro**: repetido, vale o que carregar por último. `testes/modulos.js` recusa.

## Ideias que sobraram
- Conferir num celular de verdade. Armas dos monstros do mestre com a mesma mira.

## Sentir sem ver (feito, pedido do dono em 26/12)
- `mod/mesa/225-sentir-sem-ver.js`. Três graus: enxergar o invisível (`veInvisivel`), saber onde está (`presencaSentida`) e nada. No segundo, só quem sente vê
  uma marca no lugar (`desenhaPresencas`); a criatura continua invisível e o ataque continua com desvantagem. Tocar na marca escolhe o alvo.
- Efeito em quem sente: `sn { m, q, cob, tipo, chao }` (`q` em `SENTE_QUEM`). No alvo: `loc { m, so }`. Enxergar: `vi` (metros) e `vo` (vê o invisível).
- Usam: Sentido Divino, Olhos da Sepultura, Marcar o Cheiro, Detectar o Bem e o Mal, Detectar Pensamentos, Detectar Vida, Ponta Mental; no SW5e, Visão da Força,
  Visão Verdadeira e Detectar Invisibilidade.
- `sentidosDaFicha` lê do texto das habilidades o que vale o tempo todo: percepção às cegas, visão verdadeira, sentido sísmico, Sentido Cego, Sentidos Selvagens.
  A frase precisa começar pelo sentido; o que depende de ligar (fúria, ação, minutos) fica de fora.
- Monstros: `monstroPercebe` usa os mesmos sentidos (linha Sentidos do monstro).
- `#mapaSinais` é a camada do ping e dos números que sobem; `#mapaFx` é só a tela dos efeitos de magia (os dois tinham o mesmo nome e nada aparecia).
- Falta: Localizar Criatura e Sentir a Força (só a direção), percepção às cegas dada por talentos e por habilidades que se ligam (fúria do SW5e, Tremor psiônico).
- Teste: `testes/sentir_sem_ver.py`.

## Criatura oculta e os sentidos (feito, pedido do dono em 26/12)
- "Ocultar dos jogadores" não é regra do jogo: o banco nem entrega o token a eles, então nenhum sentido do jogador o acha. Quem confere é o aparelho do mestre:
  `mod/mesa/226-ocultos-e-sentidos.js` (`ocultosSentidos`, `sentidoQueAcha`) mostra um cartão só para ele em `#mpSvBox`, com ou sem iniciativa.
  - **Deixar sentir / Deixar ver** (`ocultosente`): tira o `oculto` e põe a condição Invisível. O efeito se chama "Escondido" quando só sentem, "Fora de vista" quando veriam.
  - **Não contar** (`ocultocala`): guarda a chave do uso em `dados.calado`; usar o sentido de novo pergunta de novo.
- Ocultar com a mesa aberta avisa os outros na hora (`tkoc`). Antes a tela do jogador ficava com uma cópia velha, e o Sentido Divino falava de quem já não estava lá.
- Escondido × Ver o Invisível (`veInvisivel`): em 2024 acha, em 2014 não.
- Teste: `testes/ocultos_e_sentidos.py`.

## Atraso entre as telas (26/12/2026, conta 4)
- **O banco (jsonb) devolve as chaves em outra ordem.** Comparar dado do banco com `JSON.stringify` acusa mudança que não existe. Use sempre `iguaisEmJson`
  (040-nevoa-fog-war), que não liga para a ordem. Era o que fazia um token com foto enquadrada e anel ser regravado a cada 3 s, sem fim, em toda tela aberta
  do dono: 4.900 gravações e 10.000 leituras num dia, cada uma redesenhando o mapa de todos. A aura (`publicaAuras`) tinha o mesmo erro.
- `testes/banco_falso.js` agora embaralha as chaves como o banco de verdade: erro desse tipo aparece nos testes.
- Trocar de personagem passa por `escolhePersonagemDaMesa` (040-armazenamento-sincronizacao): espera a ficha subir, grava e manda o sinal `mb`. Sem o sinal, os
  outros só viam a troca na conferência de 60 s. Entrar na mesa e remover alguém também mandam `mb`.
- `fm` (ficha mudou): quem pode ler busca só aquela ficha, em 250 ms (`buscaFichaDoMembro`); antes buscava todas, com espera de até 3 s. Colega de ficha privada
  busca o cartão, no máximo a cada 3 s (antes esperava os 60 s).
- As abas do mesmo aparelho se avisam (`outrasAbas`, BroadcastChannel) quando uma ficha sobe, e `mesaFichasAtualiza` renova também a lista do alto da mesa.
- Teste: `testes/mesa_ao_vivo.py`. Para medir de novo no banco: contar `token_dados` por 15 minutos nos registros do Supabase; com a mesa parada deve dar zero.

## Terceira leva: mesa mais lisa (26/12/2026, conta 4)
- **Tokens deslizam** (`src/estilo/60-telas.css`, `.tok`): 0,12 s ao mudar de lugar, para quem vê o token de outro jogador andar. Não desliza o token
  arrastado (`.tok.arr`) nem o que nasce (`.tok.nasce`, tirado no quadro seguinte em `posicionaToken`). Movimento reduzido do sistema desliga tudo (regra de `20-fundamentos.css`), de propósito.
- **Sinal ao vivo** (`mod/mesa/047-sinal-ao-vivo.js`, `#mpVivo`): "● ao vivo" ou "● atualizando a cada 3 s", no canto de baixo do mapa. Atualiza junto com `mapaPassa`.
- Medido antes, sem mudar: redesenhar todos os tokens leva ~1 ms com 40 a 80 tokens; movimento entre jogadores chega na hora; com 4 s de atraso no banco, o token não volta atrás.
- **Ainda não feito** (depende de ver se o atraso reaparece): espaçar a busca completa de tokens a cada 10 s quando o canal está ligado; esticar a espera de 3 s dos avisos
  (`ESPERA_DA_CONFIRMACAO`, `037`) quando a internet é lenta.
- Teste: `testes/mesa_suave.py`.

## Revisão da mesa (26/12/2026, conta 4)
- **Token que volta ao ser segurado** (corrigido): quem arrasta manda `mv` com `s: 1` a cada segundo (`comecaCoracaoDoArrasto`, `030`). O aviso não envelhece
  enquanto esse sinal chega (`seguraAgora`, `037`). Medido antes: o token voltava em ~5 s parado.
- **Redesenhos sem mudança** (corrigido): `carregaTokens` e `carregaObjetosDaMesa` comparam a lista com a da consulta anterior (`MAPA.ultimaLista`, `OBJETOS_DA_MESA.ultimaLista`);
  `puxaMembros` refaz a mesa só se a lista de membros mudou. Ao sair da mesa a comparação é zerada (`limpaMapa`).
- Teste: `testes/mesa_suave.py` (mesa parada refaz o mapa no máximo uma vez em 12 s; token segurado não volta).
- **Ainda pendente:** imagem do token dentro da linha do banco (precisa do ok do dono); espaçar a busca no modo sem canal; esticar a espera de confirmação; dividir arquivos por assunto (etapa 1).

## Reorganização (26/12/2026, conta 4)
- `030-invisibilidade-enxerga.js` foi dividido em cinco arquivos, por assunto:
  - `030-andares.js`: andares (troca de andar, imagem por andar, janela de andares).
  - `031-auras-e-efeitos.js`: auras dos tokens, efeitos de magia e ataque e a animação deles (`EFEITOS_VISUAIS`).
  - `032-desenho-dos-tokens.js`: cada token no mapa, anéis, barra de vida, condições, régua e `desenhaMapaTokens`.
  - `033-painel-do-token.js`: o cartão do token (HTML e posicionamento).
  - `034-gestos-do-mapa.js`: toque, pinça, arrastar o mapa e os tokens, ferramentas de desenho e medição, `alvoDuplo`, o sinal de arrasto (`comecaCoracaoDoArrasto`).
  Nomes antigos nas docs: `030-invisibilidade-enxerga` vira o arquivo do assunto correspondente acima.
- `120-guardar-som-mestre.js`: `luzMask` reaproveita as duas telas (`telaDaLuz`) em vez de criar canvas a cada cálculo.
- Não mexido por ora (precisa de cuidado): `040-nevoa-fog-war.js` (ainda mistura névoa, gravação dos tokens e iniciativa), `110-notas-mapa.js`, `010-sessao.js`.

## Imagem do token fora da linha (27/12/2026, conta 4): em preparação, aguarda o ok do banco
- **Problema:** a foto do token (até 200 mil letras) vive em `sessao_tokens.img` e `img2`. Cada movimento ou troca de PV manda a linha inteira, com a foto,
  para todos (`postgres_changes`, `020-mapa-sessao.js` ~173-189).
- **Plano:** `sessao_fotos` (uma linha por token, mesma regra de acesso da linha do token). Passo 1 em `banco/2026-12-27_fotos-dos-tokens.sql` (cria e copia);
  passo 2 em `banco/2026-12-28_fotos-tira-da-linha.sql` (esvazia a coluna na linha, só depois do app novo).
- **Pontos do app que mudam junto** (o app grava a foto em `sessao_tokens` em todos eles):
  - `140-criar-salvar.js` (criar token: `img`, `img2`);
  - `106-copiar-tokens.js` (copiar: `img2`, `img`);
  - `110-notas-mapa.js` (importar mapa: insert com `img`/`img2`, ~342 e ~349);
  - `app/60-acoes/030-novidades.js` (insert, ~216);
  - `040-nevoa-fog-war.js` (`trocaImagemDoToken` ~193-199 e a segunda imagem ~305);
  - leitura: `020-mapa-sessao.js` (busca de imagens que faltam, ~537) passa a ler `sessao_fotos`, com volta à coluna antiga se a tabela não existir.
- **Ordem:** 1) ok do dono; 2) aplicar o passo 1; 3) publicar o app novo; 4) aplicar o passo 2 com a conferência (tem que dar 0).
- **Feito (27/12, conta 1, assumida da conta 4):** passo 1 aplicado no banco; app em `mod/mesa/108-fotos-dos-tokens.js`:
  - `fotosSeparadas()` pergunta uma vez por mesa se a tabela existe (sem ela, tudo como antes, na linha do token);
  - `insereTokensComFotos(linhas, insere)` (criar, colar/duplicar, cena, desfazer o apagar) e `gravaFotoDoToken(token, campo, valor)` (trocar a imagem,
    2ª forma), com volta à linha do token se a tabela recusar;
  - `buscaFotosDosTokens(ids)` lê `sessao_fotos` e, para o que não estiver lá, a linha do token (app velho);
  - `ouveFotoDoBanco`: tempo real de `sessao_fotos`, para quem perdeu o sinal ao vivo `dd`.
  - `ouveTokenDoBanco` (020): com as fotos fora da linha, a coluna `img` vazia do aviso não apaga a foto da tela (só imagem de verdade, de app antigo, entra).
  - Testes: `testes/mesa_fotos_tokens.py` (duas telas, inclusive banco sem a tabela: `window.__semFotos` no banco falso) e `testes/banco_fotos_dos_tokens.mjs`.
- **Passo 2 aplicado** (27/12, depois da 2026.12.30-y): nenhuma linha de token com imagem. App aberto antes da publicação ainda pode gravar a foto na linha até recarregar; a mesa nova lê assim mesmo.

## Filtro Ação, Bônus e Reação no painel de Combate (27/12/2026, conta 2)
- `mod/mesa/056-filtro-de-acoes.js`. Tocar em Ação, Bônus ou Reação (`act.ecofiltro`) mostra só o que gasta aquilo e dá para usar agora: armas, ataques bônus, magias que a ficha
  consegue pagar, habilidades com uso, poderes de item, poções e as ações comuns. Tocar de novo volta; o filtro (`MAPA.filtroAcao`) cai quando a vez muda. Antes o toque marcava a
  ação como usada: isso agora é o botão "Já usei"/"Devolver" (`act.ecotog`). Fora da vez, Ação e Bônus aparecem parados, para planejar.
- O tempo de cada botão da ficha vem do começo da explicação dele ("Ação bônus: ..."), do `eco` da ação de livro ou de `TEMPO_DO_BOTAO`. **Botão novo na ficha: comece o `title` pelo
  tempo** e ele entra no filtro sozinho. `PAINEL_DESCONTA`: botões que não gastam a ação por conta própria; o painel desconta se o uso aconteceu.
- Habilidade sem botão aparece em "Também na ficha, para ler". Reações automáticas ficam em "O site pergunta na hora certa".
- O mestre filtra o monstro do mesmo jeito (`turnoDoMonstroHTML(token, filtro)`). Cyberpunk segue com o painel dele.
- Corrigido: `gastaAcao('bo', token)`, com texto, não gastava nada (Expulsar, Sentido Divino, Retomar o Fôlego, Radiância...). Cura pelas Mãos também passou a gastar.
- Teste: `testes/filtro_de_acoes.py`.
- **Habilidades com janela (27/12):** `usaGastando(tempo, usa)` (mod/ficha/050) gasta a ação só quando a escolha é confirmada; se a ação já foi, o site avisa antes. Usam: Fonte de Magia
  (criar espaço; em 2014, também virar ponto), Forma Estrelada, Mão da Cura (a da Rajada não gasta), Luz Curativa e parecidas, Cura pelas Mãos. Habilidade nova com janela: use essa função.
- **Botões tocados na própria ficha (27/12):** `gastaPelaFicha` (mod/mesa/056), chamada pelo clique geral (60-acoes/030), desconta a ação dos botões de `PAINEL_DESCONTA` quando o
  jogador toca neles pela ficha durante a luta. Só desconta se o uso aconteceu, e avisa antes se a ação já foi. Desligar Fúria ou Feitiçaria Inata é livre.
  Itens (`gastoDoItem`): em 2014, a ação; em 2024, poção e veneno são ação bônus, e frasco de arremesso troca um dos ataques. Botão novo que não desconta sozinho: entre em `PAINEL_DESCONTA`.

## Dano sem perguntar e reações sem prazo (28/12, conta 1, pedido do dono)
- Dano rolado com alvos vai direto (`aplicaDanoSozinho`, mod/nucleo/900, chamado em `mostraRolagem`); o aviso diz "✓ Aplicado em ...".
  As reações do alvo aparecem para ele na hora do dano e as reduções entram sozinhas (`danoAplica`). A cura continua pelo botão.
- "Ignorar resistência" e "Não letal" se marcam antes de rolar, no aviso do ataque (`COMBATE.igProx`, `COMBATE.nlProx`; valem para um dano).
- Reações sem prazo: `reacaoEscolhe` (mod/mesa/090) só fecha com resposta; pedido a outro aparelho (`TEMPO_DO_PEDIDO = Infinity`)
  só sai se o aparelho não responder em 3 s (fora do ar); se demorar, o mestre segue sem esperar (`rpsegue`, "Seguir sem esperar").
  Teste: `testes/dano_automatico.py`; mesa.py, reacoes.py e as sessões inteiras ajustadas.
- Cura: vai direto quando quem recebe foi marcado antes de conjurar (`dnPend.marcados`, `rolaCuraDaMagia` em mod/ficha/161); sem marca,
  continua pelo botão. O aviso diz "✓ Cura aplicada em ...".
- Mestre segue por um jogador: quem pede reação avisa o mestre (`k:'espm'`/`'fimm'`, `REACOES_PEDIDAS.alheias`); o painel do combate do
  mestre mostra "⏳ Esperando a reação" com "Seguir sem esperar" (`esperasNoPainelHTML`, mod/mesa/080; `act.rppula` manda `k:'pula'`).
  As esperas do próprio mestre também aparecem no painel (`rpsegue`).
- Lembrete: a reação parada há mais de 1 minuto vibra uma vez e mostra "⏰ A mesa está esperando a sua resposta" (`lembraDaReacaoParada`).
- Cura de monstro (mestre) em alvo marcado também vai direto (`marcados` em `rolaMagiaDoMonstro`, mod/mesa/163).
- Duelista Defensivo (28/12): em 2024 aparece em todo acerto corpo a corpo (com arma de acuidade) e põe o efeito `cac` (+PB na CA só contra corpo a corpo,
  até o começo do próximo turno; somado em `resultadoNoAlvo`, 10-nucleo/092). Em 2014 continua só quando faz este ataque errar (`duelistaDefensivo`, 20-mesa/080).
  Escudo Arcano (jogador e monstro) também aparece num acerto que ele não desfaz (até 20 natural), avisando "este ataque ainda acerta":
  o +5 vale contra os próximos ataques. `fx(y)` devolve o próprio y quando o ataque segue (janela do acerto recebe 1; a do dano, o dano).
  Teste: `testes/duelista_defensivo.py`.
- Medalha da Tartaruga-Horizonte (+5 até o próximo turno): marca `dura` em `REACOES_AO_DANO` (40-ficha/232) faz aparecer em todo acerto, não só quando faz errar.
- Ataque Descuidado (bárbaro): atacando com a vantagem dele, o token ganha o efeito "Ataque Descuidado" (ac 1 = ataques contra ele têm vantagem)
  até o começo do próximo turno (`descuidadoAbreGuarda`, mod/mesa/080, chamada em 092). Fora do próprio turno não vale.
- Relógios da ficha (mod/ficha/218): Combatente Perspicaz ganhou relógio; os relógios de campo (Arma Mórfica, Pássaro de Fogo, Feitiçaria Inata)
  agora saem do token quando desligados no botão (`nomesDosRelogios`). Solo Profanado acaba com o combate.


## Atalhos das ferramentas (28/12, conta 2, pedido do dono)
- `mod/mesa/119-atalhos.js`: janela "Atalhos" (tecla ? ou Extras → Atalhos). Cada ferramenta pode ter uma tecla e um botão fixado na barra (até 5).
- A lista sai de `mapaGrupos()`: ferramenta nova do mapa já aparece, sem tecla. Tecla de fábrica: `TECLAS_PADRAO`; nome para a barra: `NOME_CURTO`. Não ponha tecla de fábrica
  em nada que mude a mesa para os outros (combate automático, próximo turno).
- Guardado em `PERFIL.atalhos` (vai com a conta, sem mudança no banco). Só o que difere do padrão é gravado.
- Não vale digitando, com janela ou reação aberta, com Ctrl/Alt, fora da aba Mapa nem na TV. Dá para desligar as teclas.
- A Régua não acendia a bolinha do grupo ao ligar: `act.mpregua` agora redesenha a barra. Teste: `testes/mesa_atalhos.py`.
- Ataque Descuidado só no próprio turno (28/12): marca `soNoTurno` no dano extra (10-nucleo/081); `extrasDoAtaque` (10-nucleo/080) o deixa de fora
  quando há combate e não é a vez do token (ataque de oportunidade, reação).
- Reação escrita à mão com "+N na CA" (`reacaoDeCaracteristica`, 20-mesa/080): se o texto diz "até o começo do seu próximo turno", aparece em todo
  acerto e deixa o bônus num efeito no token (5º argumento `fica` do `add`); sem isso, só quando faz errar, como antes.
- Golpe Brutal (bárbaro 9º, 2024): ligado na ficha antes de atacar, o Ataque Descuidado deixa de dar vantagem naquele ataque (`golpeBrutalLigado`,
  10-nucleo/080) e a guarda abre do mesmo jeito; na janela do acerto só aparece com o Descuidado ligado e ataque sem vantagem (`semVan`).
- Frenesi (Furioso 2024): regra `descuid` em OPORTUNIDADES_DE_DANO (10-nucleo/080) no lugar de `van`.
- Abandono Imprudente (Furioso de Batalha 6º): também dispara quando a guarda abre (`descuidadoAbreGuarda`, mod/mesa/080), a cada turno em que o Descuidado é usado em fúria.
