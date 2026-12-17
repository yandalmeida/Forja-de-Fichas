# Testes da Forja de Fichas

Rodam sozinhos no GitHub (aba **Actions**) a cada envio para a `main` ou para um branch `claude/...`. Nada aqui vai para o site: a pasta está no `.vercelignore`.

| Arquivo | O que confere |
|---|---|
| `sintaxe.js` | Se todos os scripts do `index.html` abrem sem erro |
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
python testes/mesa.py
```

## Como o site é montado

Edite sempre o `index.html`. A cada publicação, a Vercel roda `construir.js`, que divide o arquivo em partes com nome próprio (pasta `publico/`, que não fica no repositório). O navegador guarda essas partes e só baixa de novo as que mudaram.

## Ao publicar

1. Mude `APP_VER` no `index.html`.
2. Acrescente a atualização no topo de `novidades.json`: versão, data, título e pelo menos um item em `novo`, `melhor` ou `corrigido`. Escreva para quem joga, sem termos técnicos.
3. Ponha a mesma versão e o mesmo título em `versao.json`. É isso que mostra o aviso para quem está com a página aberta.

O teste `catalogo.py` falha se algum desses passos faltar.
