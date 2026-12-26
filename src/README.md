# src/ — o código do site

O site é uma página só, mas o código fica dividido aqui por assunto. `node ferramentas/montar.js` junta tudo
no `index.html` da raiz (que não vai para o repositório) e a Vercel monta a versão publicada com `node construir.js`.

```
pagina.html          o HTML da página; cada <!--@...--> vira um bloco <style> ou <script>
estilo/              CSS, na ordem em que entra na página
  10-base/           10-icones.css (gerado por ferramentas/icones.py), 20-fundamentos (variáveis, temas, botões, campos,
                     barra da ficha no celular), 30-oficina, 40-conta, 50-card-token, 60-ficha-rapida, 70-barra-mapa,
                     80-tela-pequena, 90-mapa-imersivo
  20-cabecalho.css   30-inicio.css   40-assistente.css   50-ficha.css   60-telas.css
abertura/            código mínimo que roda dentro da página antes do aplicativo (mostra a apresentação ao visitante)
catalogos/           dados do jogo, um arquivo por catálogo (window.MAGIAS, window.REGRAS...)
                     cpr.js e cpr_inimigos.js são gerados por ferramentas/cpr/*.py: edite o gerador
app/                 o aplicativo, em ordem
  10-nucleo/         dados de regras, armazenamento e sincronia, cálculos da ficha, perfil, sistema de regras
  20-mesa/           sessão, mapa, tokens, combate automático, reações, áreas, sons, resumo
  30-telas/          rotas, d20, tela inicial, assistente de criação
  40-ficha/          ficha, níveis, talentos, magias, itens, loja
  50-oficina/        homebrew: dados e catálogo (010), espécies (020), aparência dos tokens (030), tipos (040), compartilhar
                     criações (050), pastas e tela (060), tokens dos personagens (070), monstros (080), editores (090)
  60-acoes/          modais, ações gerais, o despachante de cliques (030-novidades.js) e novidades
  70-tomo/           Tomo das Brasas: só a entrada da tela e a ficha-modelo; o resto está em mod/tomo/
  80-importar/       importar ficha: só a escolha do arquivo; o leitor de PDF está em mod/importar/
  90-cyberpunk/      tudo do modo Cyberpunk RED
  95-sw5e/           modo SW5e: tela inicial (céu, d20 holográfico), poderes e equipamento na ficha, tokens na Oficina, conteúdo expandido
mod/                 módulos de verdade (import/export), baixados só quando o código pede
  importar/          leitor de PDF de D&D (também usado pelo de Cyberpunk); 030 lê a ficha que é imagem, com lib/ocr/
  tomo/              Tomo das Brasas (enciclopédia), baixado na primeira visita
  net/               netrunning do Cyberpunk
  cyberpunk/         ficha e ações do Cyberpunk (a base, usada pela mesa e pelo núcleo, está em app/90-cyberpunk/)
```

## Regras que valem para o aplicativo

- **Cada pasta de `app/` vira um ou mais `<script>`**, em pedaços de até 60 KB (`ferramentas/montar.js`; na versão publicada, um arquivo por pedaço: uma versão nova só faz o aparelho
  baixar de novo as pastas que mudaram). Dentro da pasta, os arquivos entram em ordem alfabética do caminho. As
  constantes de topo valem em todas as pastas seguintes, e um arquivo não precisa "importar" nada. Corte só entre
  comandos inteiros (nunca no meio de uma função ou de um objeto).
- **Ordem de carregamento:** uma função só existe depois que o pedaço dela carregou (vale também dentro da mesma pasta). O que roda ao carregar (fora de
  funções, e o que isso chama) só pode usar funções da própria pasta ou das anteriores. O que precisa do app inteiro
  entra em `aoIniciar(fn)` (`10-nucleo/001-inicio.js`), que roda logo depois da primeira tela. `node testes/ordem.js` confere.
- `APP_VER` não fica aqui: sai da versão mais nova de `../novidades/` (crie com `node ferramentas/versao.js`).
- Arquivo novo: escolha a pasta pelo assunto e um número que o ponha no lugar certo da ordem (ex.: entre
  `040-` e `050-`, use `045-`). Ele precisa vir depois de tudo o que usa ao carregar.
- **Ações (cliques)**: um botão `data-a="nome"` chama `act.nome(botao, evento)`. O objeto `act` nasce vazio em
  `10-nucleo/005-act.js` e cada área acrescenta as suas com `Object.assign(act,{...})` no arquivo `900-acoes.js` da
  pasta (as pastas depois de 60-acoes usam `Object.assign` no próprio arquivo do assunto). Ação nova: ponha junto
  da área onde fica o botão. Só funções entram fora de 60-acoes (um valor seria lido antes de existir).
- Catálogo novo: crie `catalogos/nome.js` começando com `/* nome.js */` e ponha `<!--@script catalogos/nome.js-->`
  no lugar certo de `pagina.html` (os catálogos carregam antes do aplicativo, na ordem da página).
- Depois de editar: `node testes/sintaxe.js` (diz o arquivo e a linha do erro) e `node ferramentas/montar.js`
  antes de rodar os testes de navegador (o `testes/roda.py` já monta sozinho).

## Módulos (`mod/<nome>/`)

O caminho para modernizar o código é ir passando as pastas para módulos, de fora para dentro (veja `docs/referencia/modernizacao.md`).
- Um módulo é uma pasta `mod/<nome>/`; os arquivos dela são juntados em ordem, como numa pasta do app, e formam **um** módulo
  de JavaScript: modo estrito, nomes que não vazam para o resto do site, `import`/`export`.
- O módulo **enxerga os nomes globais** do site (`act`, `fichas`, `calc`, `$`...). Pode acrescentar ações com
  `Object.assign(act,{...})`: elas passam a valer quando o módulo carrega (bom para botões que só o módulo desenha).
- O código antigo **só alcança o módulo por `modulo('<nome>')`** (`10-nucleo/006-modulos.js`), que baixa o arquivo na primeira vez
  e devolve uma promessa com o que ele exporta: `modulo('importar').then(M=>M.pdfAbre(arq))`. Exporte só o que outros usam
  (`export {a,b}` no fim do último arquivo). O verificador (`node testes/lint.js`) acusa se o código antigo usar um nome que foi para um módulo.
- Um módulo usa outro com `import {x} from 'mod/outro'` (o mapa de módulos da página diz onde está cada um).
- Por ser baixado depois, o que roda ao carregar a página (rotas, `aoIniciar`, ouvintes de eventos da tela inicial) fica no app;
  o módulo guarda o trabalho pesado.

### Pastas separadas em base + módulo (mesa, ficha, núcleo, Oficina, telas, ações, Cyberpunk)

Desde a leva 8b, seis pastas do app foram partidas por `node ferramentas/separa-pasta.js <modulo> --aplica` (configuração em
`ferramentas/separa/<modulo>.json`):
- `src/app/<pasta>/` ficou só com a **base**: o estado (`SES`, `MP`, `CB`...), as funções que o resto do site usa e o que roda ao carregar;
- `src/mod/<modulo>/` (`mesa`, `ficha`, `nucleo`, `oficina`, `telas`, `acoes`) tem o resto, baixado sob demanda: a mesa ao entrar numa
  mesa, a Oficina ao editar, os outros logo depois da primeira tela (`carregaMesa()`, `carregaFicha()`...);
- `src/app/<pasta>/000-ponte.js` (no núcleo, `007-ponte.js`) e `src/mod/<modulo>/999-ponte.js` são **gerados**: funções e ações (`act.x`)
  provisórias com o nome das de verdade, que carregam o módulo e chamam; ao carregar, o módulo põe as de verdade no `window` e no `act`.
  Todas as funções e constantes do módulo ficam no `window` com o mesmo nome (os testes e o Cyberpunk chamam direto); `let` do módulo
  podem ser lidas e trocadas pelo `window`.
- **Editar:** mexa no arquivo de `src/app/<pasta>/` ou `src/mod/<modulo>/` onde a função está (`grep -rn` acha). Uma função nova da
  base que chama algo do módulo funciona pela ponte, mas fora de uso (sem mesa, por exemplo) a provisória não devolve nada: se a
  base precisa da resposta, a função chamada também tem de ficar na base. Novo nome do módulo usado de fora: a provisória falta;
  rode `node testes/lint.js` (acusa o nome sem definição) e acrescente-o à `000-ponte.js` da base, no mesmo formato. A `999-ponte.js` não tem mais lista:
  o montador põe no `window` tudo o que o módulo declara (`poeNoWindow`).
- **Módulo grande sai em pedaços** (`pedacosDoModulo`, `ferramentas/montar.js`): `mod-mesa-p1`, `p2`..., com os arquivos seguidos que cabem em 60 KB; uma versão nova só faz
  baixar de novo os pedaços que mudaram. Um pedaço usa os nomes do outro pelo `window`. Por isso, nesses módulos: **um nome por `const`/`let`**, na primeira
  coluna; nada de nome igual ao do navegador (`status`, `name`); e código que roda ao carregar só usa nomes de arquivos anteriores.
  `node testes/modulos.js` confere tudo isso.
- **Código novo que entrou na base sem precisar:** `node testes/base_enxuta.js` (roda no GitHub) falha acima de 3 KB. `node ferramentas/leva-para-modulo.js` mostra o que nada usa antes de os módulos chegarem;
  `--aplica` move para `mod/ficha` ou `mod/mesa` e completa a ponte (depois: Prettier, `lint.js`, `ordem.js`, `modulos.js`). `testes/mesa_preguicosa.py`
  compara a ficha desenhada antes e depois de o módulo chegar, em todas as subclasses e espécies.
- Na página de teste (`forja.test`) os módulos carregam junto; `?mesa=depois&ficha=depois...` testa o carregamento sob demanda
  (`testes/mesa_preguicosa.py`). Para os testes simularem um aparelho fora do ar: `CB.foraDoAr = true`.
