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
  95-sw5e/           modo SW5e: tela inicial (céu, d20 holográfico), poderes e equipamento na ficha, tokens na Oficina
mod/                 módulos de verdade (import/export), baixados só quando o código pede
  importar/          leitor de PDF de D&D (também usado pelo de Cyberpunk)
  tomo/              Tomo das Brasas (enciclopédia), baixado na primeira visita
  net/               netrunning do Cyberpunk
```

## Regras que valem para o aplicativo

- **Cada pasta de `app/` é um `<script>`** (na versão publicada, um arquivo próprio: uma versão nova só faz o aparelho
  baixar de novo as pastas que mudaram). Dentro da pasta, os arquivos entram em ordem alfabética do caminho. As
  constantes de topo valem em todas as pastas seguintes, e um arquivo não precisa "importar" nada. Corte só entre
  comandos inteiros (nunca no meio de uma função ou de um objeto).
- **Ordem de carregamento:** uma função só existe depois que a pasta dela carregou. O que roda ao carregar (fora de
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
  antes de rodar os testes de navegador (o `testes/grupo.sh` já monta sozinho).

## Módulos (`mod/<nome>/`)

O caminho para modernizar o código é ir passando as pastas para módulos, de fora para dentro (veja "Modernização" no CLAUDE.md).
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
