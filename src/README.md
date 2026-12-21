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
  50-oficina/        homebrew
  60-acoes/          modais, ações gerais, o despachante de cliques (030-novidades.js) e novidades
  70-tomo/           Tomo das Brasas
  80-importar/       importar ficha de PDF
  90-cyberpunk/      tudo do modo Cyberpunk RED
```

## Regras que valem para o aplicativo

- Os arquivos de `app/` são **um script só**, cortado em pedaços: eles entram na página em ordem alfabética do
  caminho, dentro de um bloco `{ }`. Uma constante de um arquivo vale nos seguintes, e um arquivo não precisa
  "importar" nada. Corte só entre comandos inteiros (nunca no meio de uma função ou de um objeto).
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
