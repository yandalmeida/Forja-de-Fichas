# Frente: hub (página principal universal)

Desenho: `docs/superpowers/specs/2026-12-23-hub-design.md` · plano da etapa 1: `docs/superpowers/plans/2026-12-23-hub-etapa1.md`.
Branch `claude/hub`; **vai ao ar só completo** (decisão do dono, 23/12/2026). O dono acompanha por `npm run previa-auto`.

## Feito
- Etapa 1: `#entrada` (apresentação, conteúdo em `pagina.html`, brasas) e `#hub` (página principal, módulo `src/mod/hub/`,
  fundo `#hubFundo` com três luzes, fonte Bricolage Grotesque). Base: `src/app/30-telas/015-hub.js` (rota, `renderHub`,
  `act.forjar`, `act.hubsis`). Visitante novo sem conta vê `#entrada`; logado sem hash vai a `#hub`; logo aponta para `#hub`.
- Etapa 2: "Fale com a Forja" (`src/mod/hub/020-fale-com-a-forja.js`): sugestão/bug com contexto, "O que eu enviei",
  Painel do dev (`eh_dev()`). Banco: `banco/2026-12-23_sugestoes.sql` (**aplicado em 23/12/2026** com o e-mail do dono;
  o arquivo guarda `EMAIL_DO_DONO`), teste `testes/banco_sugestoes.mjs`.
- Estilos já prontos para amigos, mesas abertas e Pix (`25-hub.css`).
- Prévia local automática: `npm run previa-auto` (`ferramentas/previa.js --auto`). Para não quebrar o `--ff-only` dela,
  o `main` entra no `claude/hub` por **merge**, não por rebase.

- Etapa 3 (**SQL aplicado em 23/12/2026**; os gatilhos de limite tiveram o EXECUTE revogado, aviso do Supabase): `src/mod/hub/040-amigos-perfil.js` (perfil criado na 1ª visita, amigos com
  online por `marca_visto` a cada 2 min, pedir/aceitar/recusar/desfazer, perfil com medalhas, editar, bloquear, denunciar).
  Banco: `banco/2026-12-23_perfis_amigos.sql` + `testes/banco_perfis_amigos.mjs` (59 ok). Mundos viraram uma faixa abaixo da grade.
  `avisoHub()` no lugar do `mostraAviso` (que diz "Descanso").

- Painel do dev com abas: Sugestões, Denúncias (marcar vista/resolvida, ver perfil) e Medalhas (dar por código, tirar): `050-painel-dev.js`.
- Etapa 4 (**SQL aplicado em 23/12/2026**): `060-mensagens.js` (conversas, não lidas no botão, conversa com Enter
  para mandar, tempo real em `dm-<uid>`, "Mensagem" na lista de amigos e no perfil). Banco: `banco/2026-12-23_mensagens.sql`
  + `testes/banco_mensagens_diretas.mjs` (24 ok).

- Etapa 5 (**SQL aplicado em 23/12/2026**; as 6 mesas que existiam continuam privadas): `070-mesas-abertas.js` (vitrine na página, busca por sistema/dia/
  iniciantes/vaga, detalhes, pedir com mensagem, entrar direto se livre, desistir; "Anunciar" nas mesas do mestre; pedidos no topo).
  Banco: `banco/2026-12-23_mesas_publicas.sql` (colunas novas em `sessoes` com padrão privado, `pedidos_mesa`, funções; a vitrine
  não entrega o código da mesa: entra-se por `pedir_mesa(anuncio_id)`) + `testes/banco_mesas_publicas.mjs` (35 ok).

- Revisão independente (23/12): correções na página e `banco/2026-12-23_hub_ajustes.sql` (**aplicado**; teste
  `testes/banco_hub_ajustes.mjs`, 21 ok): pedidos sem leitura direta (o código da mesa vazava), `meu_codigo()`/`dar_medalha()`,
  `criada` pela hora do banco nos limites, formato do anúncio, `for update` nas vagas, `ha_bloqueio` fechada, `medalhas_de` respeita bloqueio.
  `testes/banco_falso.js` começa em `#inicio` quando não há endereço (os testes antigos esperam a tela do sistema).

- Ajustes pedidos pelo dono (23/12, depois da versão f): a caixa de entrar ficou no visual da apresentação, por cima dela
  (com ✕ para fechar); sair da conta volta a `#entrada`. Novidades e Conta abertas pelo hub ficam no visual do hub
  (`30-telas/016-visual-do-hub.js`: `marcaContextoDaForja`, `body[data-forja]`, `PF.temaHub` = {pal, fundo, fonte}, "Visual do hub"
  na Conta). Cartão do próprio perfil no bloco de amigos com status online/ausente/invisível (`banco/2026-12-23_status.sql`, **aplicado**,
  `meu_status()`, `meus_amigos().presenca`; teste `testes/banco_status.mjs`).

- Visitante (sem conta e sem "seguir sem conta"; `marcaVisitante`/`telaDoVisitante` em `015-hub.js`, ligado no arranque de
  `10-nucleo/040`): a rota só deixa abrir `#entrada`, `#novidades` e a lista de mesas de um convite; o topo esconde Tomo e troca
  de sistema; o logo aponta para `#entrada`; as portas dos sistemas pedem para entrar (guardam o sistema); "seguir sem conta"
  sai do modo visitante e abre o sistema escolhido. Novidades do visitante no visual da apresentação (`body[data-visitante]`).

- Selo da apresentação: as linhas do dado ficam dentro do núcleo (`clipPath #hubMiolo`) e param atrás do triângulo (`mask #hubForaDoTriangulo`); a borda de metal é desenhada por cima; a luz do núcleo respira (`.hubSeloRespira`, para em "menos movimento").
- Virada do lançamento (`viradaDoHub`, `VIRADA_DO_HUB = '2026.12.26-f'` em `015-hub.js`, chamada em `iniciaSupabase` antes do
  `getSession`): uma vez por aparelho sai da conta só ali (`signOut({scope:'local'})`, fichas ficam), esquece o "sem conta" e a mesa
  aberta e mostra `#entrada`. Não roda em file:, forja.test, 127.0.0.1 nem com link de senha nova. Para repetir numa versão futura, troque a constante.

## Falta
- ~~Pix~~ feito (`src/mod/hub/030-apoie.js`: BR Code estático + QR em SVG gerado com segno; testes conferem).
- Publicar (versão 2026.12.26-f pronta). Depois: notificações fora do hub (mensagem nova, pedido de mesa), foto no perfil, idioma quando houver a versão em inglês.

## Ajustes depois do lançamento (2026.12.26-g)
- Mundos saíram do pé da página para o topo (`section.hubMundosTopo` em `desenhaHub`, antes da `.hubGrade`), com cartões maiores na cor
  do sistema e um "Abrir" (`::before`); no celular ficam compactos. Contagem passou a dizer "personagens".
- `avatarHTML(pessoa, presenca, foto)`: o meu cartão e o meu perfil usam `minhaFoto()` (a foto da conta, a mesma do topo); amigos seguem com iniciais.
- Grupos de amigos (`src/mod/hub/045-grupos-amigos.js`): `PF.gruposAmigos=[{id,nome,membros,fechado}]` (vai para a conta com o perfil,
  sem banco); `PF.outrosFechado` para "Outros amigos". `listaAgrupadaHTML` monta os blocos; caixa "Grupos" (`gruposorganiza`) cria,
  renomeia, apaga e escolhe o grupo de cada amigo (um grupo por amigo, até 12 grupos).
- Botão do inseto no topo (`#bugBt`, `act.relatar` na base `015-hub.js`): carrega o módulo do hub e abre `falenova` em "bug"; escondido para visitantes. Ícone 🐛 → `bug` em `ferramentas/icones.py`.
- Medalhas (2026.12.26-i): catálogo `MEDALHAS` em `040-amigos-perfil.js` com 22 especiais (dadas pelo dev) e as 8 automáticas (`auto:true`,
  com `como`); `NIVEIS` ordena. O Painel mostra uma grade por nível (`medalhaescolhe` → `#md-chave`), sem banco novo: `dar_medalha` aceita
  qualquer chave. Meu cartão mostra até 4 (`minhasMedalhasCartaoHTML`, de `amigos.minhasMedalhas` = `medalhas_de(eu)`), e "Ver todas"
  (`medalhasminhas`) abre as ganhas com a data e as automáticas que faltam. Medalha nova = uma linha em `MEDALHAS` (ícone de `icones.py`).
- Velocidade (2026.12.26-j): `mesaListaPuxa` saiu do módulo da mesa para a base (`src/app/20-mesa/010-sessao.js`), e o hub não chama mais
  `carregaMesa()` só para listar as mesas (eram ~750 KB de código). As mesas mestradas e as de membro são pedidas juntas. `carregaPerfil`
  pede perfil, código, status, medalhas, amigos, conversas e mesas abertas num `Promise.all` (antes eram 7 pedidos em fila).
  Medido com 4G lento e banco a 150 ms: amigos de 1,1 s para 0,2 s; "Suas mesas" de ~12 s (servidor sem compressão) para 0,2 s.
- 2026.12.26-m: perfil de amigo mostra o código dele (`codigo_do_amigo(p_outro)`, `banco/2026-12-23_codigo_do_amigo.sql`, teste
  `testes/banco_codigo_do_amigo.mjs`: só amigo aceito); `codigocopia` aceita `data-v`. Medalhas lendárias `gluglu` (🐟) e `critico` (🖌, ícone `brush` novo).

## Revisão visual (conta 3, 2026.12.26-n)
- A mesa em destaque vem antes dos mundos, com um só botão laranja, e o fundo tem uma luz na cor do sistema dela. Vale sobre o que está dito acima
  sobre ordem, três luzes e cartões da apresentação. Detalhes em `design.md`.

## Foto e frase dos amigos (27/12/2026, conta 2)
- A lista de amigos mostra a frase (`.hubFrase`) embaixo da presença; antes ela só aparecia ao abrir o perfil.
- Foto: `perfis.avatar` (`banco/2026-12-27_foto-do-perfil.sql`, aplicada em 27/12 com o ok do dono), cópia da foto da conta (`PERFIL.foto`, 192 px).
  `publicaMinhaFoto` (`10-nucleo/070`) manda ao trocar ou tirar; `PERFIL.semFoto` marca que a pessoa tirou de propósito.
- `src/mod/hub/042-fotos-dos-perfis.js`: pede cada foto uma vez por visita (`meus_amigos()` roda a cada minuto e não a devolve, de propósito) e, se a do
  banco for diferente da minha, manda a certa: quem já tinha foto a publica ao abrir o hub. Sem a coluna no banco, ficam as iniciais, sem erro.
- `avatarHTML(pessoa)` já busca a foto sozinho: vale em amigos, perfil, mensagens, grupos e pedidos de mesa.
- "Já doei" (29/12/2026): `mod/hub/035-ja-doei.js` + tabela `doacoes`. Quem doou avisa o nome do Pix; o dev confirma na aba Doações do Painel e
  `decide_doacao` dá a medalha `apoiador`. O botão do Painel mostra quantas esperam.
