# Testes da Forja de Fichas

Rodam sozinhos no GitHub (aba **Actions**) a cada envio para a `main` ou para um branch `claude/...`. Nada aqui vai para o site: a pasta está no `.vercelignore`.

| Arquivo | O que confere |
|---|---|
| `ordem.js` | Ordem de carregamento das pastas do app (veja abaixo) |
| `sintaxe.js` | Se todos os scripts do site abrem sem erro (aponta o arquivo de `src/` e a linha) |
| `catalogo.py` | Todas as classes, subclasses, defesas e ataques de monstro; e se `versao.json` bate com `APP_VER` |
| `mesa.py` | Uma mesa inteira, com mestre e jogadora em dois navegadores |
| `reacoes.py` | Contramágica, reações que protegem aliados e magias de monstro |
| `desfazer.py` | Desfazer e refazer na ficha e no mapa, e telas no celular |
| `construcao.py` | A versão publicada, montada pelo `construir.js` |
| `injecao.py` | Nenhum campo gravado por outra pessoa pode virar código na tela |
| `sincronia.py` | Duas pessoas mexendo no mesmo token, com atraso na rede |
| `banco_*.mjs` | As regras de acesso do Supabase, em um Postgres local |

`banco_falso.js` imita o Supabase. Nenhum teste toca no banco de verdade.

## Rodar no computador

```
pip install playwright && playwright install chromium
node ferramentas/montar.js      # os testes abrem o index.html montado de src/
python testes/mesa.py
```

## Como o site é montado

O código fica em `src/` (veja `src/README.md`). `node ferramentas/montar.js` junta tudo no `index.html` da raiz, que os testes abrem e que não vai para o repositório. A cada publicação, a Vercel roda `construir.js`, que monta `src/` e divide o resultado em partes com nome próprio (pasta `publico/`, que não fica no repositório). O navegador guarda essas partes e só baixa de novo as que mudaram.

## Ao publicar

Crie a versão com `node ferramentas/versao.js "Título" --novo "..."` (ou `--melhor`, `--corrigido`). Ela vira um arquivo em `novidades/`, e o
`APP_VER`, o `versao.json` e o `novidades.json` saem dali sozinhos (`node ferramentas/montar.js`). Escreva para quem joga, sem termos técnicos.

| Arquivo | O que confere |
|---|---|
| `ordem.js` | Que nada roda no carregamento chamando uma função de uma pasta do app que ainda não carregou (precisa de `npm i --no-save acorn`) |
