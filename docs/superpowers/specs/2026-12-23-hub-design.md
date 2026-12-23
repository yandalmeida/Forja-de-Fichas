# Hub da Forja — desenho

Data: 23/12/2026 · Conta 2 · Frente `hub` (branch `claude/hub`)

## Intenção

A Forja deixa de ser só "fazedor de ficha + mesa virtual" e vira um ponto de encontro: um lugar onde as pessoas
se apresentam, fazem amigos, conversam e acham mesas para jogar, nos três sistemas (D&D, SW5e, Cyberpunk RED).
Hoje a primeira coisa que alguém vê já é a tela de um sistema; o hub põe uma camada **universal** antes disso.

Sucesso, para o dono: quem chega pela primeira vez entende em segundos o que é a Forja e quer entrar; quem já
joga encontra numa tela só as mesas de que participa, os amigos e o caminho para cada sistema; quem procura grupo
acha uma mesa pública que combina com ele.

## Metas, não-metas, antimetas

- **Metas:** apresentação chamativa; página principal universal; amigos com código de amizade; mensagem direta;
  mesas públicas com anúncio e vagas; perfil com medalhas; sugestões e relato de bugs; doação para o dev.
- **Não-metas (por agora):** versão em inglês (o campo idioma entra junto com ela), aplicativo de celular,
  pagamento dentro do site, fórum ou feed de publicações.
- **Antimetas:** a apresentação virar obstáculo para quem joga toda semana; estranhos conseguirem incomodar
  (mensagem sem limite, sem bloquear/denunciar); a primeira tela ficar pesada de novo (limite: página principal
  abaixo de 200 KB, primeira tela no 4G lento não pior que hoje, ~4,8 s); dados de alguém aparecerem para quem não
  deve (toda tabela nova com RLS e teste de banco).

## Restrições

- Banco: Supabase plano gratuito (limite de conexões em tempo real). **Toda tabela nova só com o ok do dono**,
  com arquivo `banco/AAAA-MM-DD_assunto.sql` e teste `testes/banco_assunto.mjs`.
- Textos em português, palavras próprias. Emojis só os que existem em `ferramentas/icones.py`.
- Duas contas: o hub é da conta 2 (parte comum). O que for do Cyberpunk dentro do hub (ex.: como uma mesa de
  Cyberpunk aparece no anúncio) se combina pelos "Pedidos entre contas" do plano.
- Código novo e isolado nasce como módulo (`src/mod/hub/`), baixado sob demanda; na base só o mínimo para a rota.

## Abordagens consideradas

1. **Hub como telas novas dentro do site atual** (rotas `#entrada` e `#hub`, base mínima em `30-telas`, o resto no
   módulo `src/mod/hub/`). Reaproveita login, banco, tema, mesas e o carregamento sob demanda. Conflito: mexe na rota
   e na `pagina.html`, que já são da conta 2. **Escolhida.**
2. **Página separada (`/hub.html`)** com código próprio. Isola, mas duplica login, sincronização e lista de mesas,
   e cada troca de página recarrega tudo. Descartada.
3. **Só reformar a tela inicial de cada sistema.** Barato, mas não resolve o "universal" (mesas dos três sistemas
   juntas, amigos fora de um sistema). Descartada.

## Como fica para quem usa

### Rotas e quem vê o quê

- **`#entrada` — Apresentação.** Para quem não tem conta (ou nunca entrou). Tela cheia, identidade própria da Forja
  (fogo de forja, metal, brasas; animação leve que respeita "menos movimento"), frase forte, texto curto, botão
  **"Começar a forjar"** e, abaixo, as três "portas" dos sistemas e o que dá para fazer (fichas, mesa virtual,
  consulta, encontrar mesas). "Começar a forjar" leva à página principal (sem conta: convite para entrar ou criar
  conta, ou seguir sem conta como hoje).
- **`#hub` — Página principal universal.** Quem tem conta cai direto aqui. O logo da Forja, em qualquer tela, volta
  para cá. Blocos:
  - **Minhas mesas** — todas de que participa ou mestra, dos três sistemas, com o ícone do sistema, próxima sessão
    (se o anúncio tiver dia e hora) e botão entrar.
  - **Sistemas** — D&D, SW5e, Cyberpunk: cada um abre a tela atual daquele sistema (`#inicio` com `poeModo`), com as
    fichas e mesas dele.
  - **Criar mesa** — nome, sistema, **privada ou pública**; na pública, **número de vagas** e o anúncio (abaixo).
  - **Procurar mesas** — lista de mesas públicas com filtros pelos campos do anúncio e vagas restantes.
  - **Amigos e mensagens** — lista de amigos (online quando possível), pedidos, conversa direta.
  - **Sugestões e bugs** — formulário curto; o relato de bug leva sozinho versão, tela e aparelho.
  - **Apoiar a Forja** — doação por link externo (Pix com QR code e um serviço de apoio). O site não lida com dinheiro.
  - **Novidades** — a última versão (já existe).
- **`#inicio`** continua sendo a tela de cada sistema (selo, dado-símbolo, fichas). Ganha um caminho de volta ao hub.

### Anúncio da mesa pública

O mestre preenche o que quiser; cada campo aceita **"livre"**: dias da sessão, horário, sistema (vem da mesa),
fontes (só oficiais / todas, incluindo Oficina), nível dos personagens, aceita iniciantes, quem é o mestre (vem do
perfil), vagas, texto curto. Entrada: **pedido que o mestre aceita** ou **livre até lotar** (proposta; o mestre
escolhe). Idioma fica para a versão em inglês.

### Perfil

Nome comum (não precisa ser único) + **código de amizade** (ex.: `FORJA-7K2Q`) para ser adicionado. Mostra foto,
frase, sistemas que joga, se é mais mestre ou jogador, mesas públicas em que está e **medalhas**:
- **Especiais, dadas à mão:** "Estava desde o começo da Forja" (contas criadas até uma data que o dono escolhe),
  "O Dev" (só o dono), outras no futuro ("Achou um bug importante").
- **Conquistas contadas pelo site:** mestrou 1/10/50 sessões, jogou 10 sessões, criou 5 personagens, publicou na
  Oficina, manteve uma mesa por três meses. (Lista final na etapa 3.)

### Convivência

Bloquear e denunciar em perfil, mensagem e mesa. Cada pessoa escolhe se recebe mensagem de qualquer um ou só de
amigos (padrão: só de amigos). Quem foi bloqueado não manda mensagem, não vê o perfil completo nem pede para entrar
nas mesas de quem bloqueou. Denúncias chegam ao painel do dev.

## Banco (rascunho — cada etapa traz o SQL para o ok do dono)

- `perfis` (user_id pk, nome, foto, frase, sistemas text[], papel, codigo unique, msg_de 'amigos'|'todos', criado) —
  leitura por quem tem conta (menos para quem foi bloqueado), escrita só do dono.
- `amizades` (de, para, estado 'pedido'|'aceito', criado; pk de+para) — cada lado vê as suas; aceitar só quem recebeu.
- `bloqueios` (quem, bloqueado) — só quem bloqueou vê.
- `mensagens` (id, de, para, texto, criada, lida) — só os dois leem; enviar respeita `msg_de` e bloqueios; tempo real
  numa só assinatura por pessoa (cabe no plano gratuito).
- `denuncias` (id, de, alvo, tipo, motivo, criada) — inserir qualquer um; ler só o dev.
- Mesas públicas: colunas novas em `sessoes` (`publica`, `vagas`, `entrada`, `anuncio jsonb`) e `pedidos_mesa`
  (sessao, user_id, estado). A lista pública sai por uma função (`mesas_publicas()`) que devolve só o anúncio e as
  vagas, sem abrir a tabela `sessoes` para todos.
- `sugestoes` (id, user_id, tipo 'sugestao'|'bug', texto, contexto jsonb, estado, resposta, criada) — cada um vê as
  suas; o dev vê todas e responde.
- `medalhas` (user_id, chave, dada_em) só para as especiais (escrita só do dev); as conquistas são contadas por uma
  função a partir dos dados que já existem. "Dev" = função `eh_dev()` com o id do dono.

## Etapas

Decisão do dono (23/12): o hub vai ao ar **só completo**, numa versão única. Até lá fica no branch `claude/hub`
(rebase frequente no `main`), e o dono acompanha pela prévia local. As etapas abaixo são a ordem de trabalho.


1. **Apresentação + página principal universal** — sem banco novo. Minhas mesas dos três sistemas (com os dados que
   já existem), portas dos sistemas, criar mesa privada escolhendo o sistema, Apoiar (link), Novidades, volta ao hub
   pelo logo. Blocos que dependem de banco ainda não aparecem.
2. **Sugestões e bugs + painel do dev** — tabela `sugestoes`, `eh_dev()`.
3. **Perfil, código de amizade, amigos e medalhas** — `perfis`, `amizades`, `bloqueios`, `medalhas`, `denuncias`.
4. **Mensagem direta** — `mensagens`, tempo real, avisos de mensagem nova.
5. **Mesas públicas** — anúncio, procurar com filtros, pedir para entrar, vagas.

## Decididas pelo dono (nesta conversa)

Apresentação chamativa só como introdução, que leva à página principal; quem tem conta entra direto na principal;
mesas de todos os sistemas juntas; escolher sistema para fichas e mesas dele; mensagem para amigos; mesa pública ou
privada com vagas definidas pelo mestre; anúncio com dias, horário, sistema, fontes, nível, iniciantes e mestre,
cada um podendo ficar livre; idioma depois; perfil como proposto; nome comum + código de amizade; medalhas especiais
e conquistas; lugar para sugestões e bugs; forma de doação.

## Chamadas minhas (o dono pode corrigir)

Rotas `#entrada`/`#hub` no site atual com módulo `src/mod/hub/`; quem já escolheu sistema antes também cai no hub;
identidade visual neutra da Forja; doação só por link externo; bug leva contexto automático; padrão de mensagem
"só amigos"; entrada na mesa pública por pedido ou livre (o mestre escolhe); ordem das etapas acima.

## Fica com quem constrói

Layout fino de cada bloco, animações, textos da interface, formato do código de amizade, lista final de conquistas,
nomes de funções e arquivos.

## Pendências do dono

- Chave Pix, nome de quem recebe e cidade (etapa 1 mostra o bloco só quando houver; QR e "copia e cola" gerados no site).
- ~~Data de corte da medalha "Estava desde o começo"~~ → contas criadas até 23/12/2026 (decidido pelo dono).
