# Frente: Organização do código

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

- **Organização do código** (pedido do dono, 21/12): leva 1 ✅ o `index.html` virou `src/` (106 arquivos, ver acima); a versão publicada
ficou byte a byte igual (mesmos hashes em `publico/d/`). Leva 2 ✅ (2026.12.23-d): CSS base em 8 arquivos por assunto; `act` cortado por área
(725 entradas do literal distribuídas pelos `900-acoes.js` conforme a pasta dos botões `data-a`; conferido no navegador: as mesmas 811 ações com o
mesmo código); modo Cyberpunk não baixa srd52/magtxt/srdmon (`dadosInicio`, `dadosMesa` só tokarte; `poeModo('dnd')` chama `dadosCarrega`).
Ficou de fora, de propósito: adiar os catálogos de Cyberpunk para quem joga D&D (~25 KB comprimidos; `cpHbInject`/`cpNorm` usam `CPR` no carregamento)
e tirar os catálogos de D&D do Cyberpunk (o app lê `window.REGRAS` etc. ao carregar; seria uma reescrita grande). Próximo possível: `20-mesa/900-acoes.js`
(81 KB) por assunto da mesa.

**Leva 3 ✅ (2026.12.23-e): desempenho e terreno para duas contas.**
- Medição (`python ferramentas/medir.py`, celular com 4G lento e CPU 4× mais lenta, primeira visita): ~1 MB e ~6 s até a primeira tela,
  quase tudo rede (o app comprimido tem ~580 KB; catálogos ~315 KB). Minificar daria só ~15 KB sem renomear (~44 KB renomeando, arriscado): não feito.
- App em um script por pasta: quem volta depois de uma versão nova baixa só a página (~55 KB) + a pasta que mudou (17–226 KB comprimidos)
  em vez de ~640 KB. `APP_VER` em `app:00-versao` (gerado de `novidades/`), para que trocar de versão não mude o núcleo.
- Fase de início `aoIniciar`; `testes/ordem.js` no GitHub; `novidades/` + `ferramentas/versao.js`; CLAUDE.md enxuto, `docs/frentes/`, `docs/registro/`.

**Próximos passos possíveis (ganho na primeira visita):**
- Carregar `20-mesa` (226 KB comprimidos, o maior pedaço) só ao entrar numa mesa. Precisa: nenhuma pasta posterior chamar função da mesa
  no carregamento (rode `testes/ordem.js` com a mesa no fim para ver) e guardas onde a ficha/oficina chamam funções da mesa fora dela.
- O mesmo para `80-importar` (37 KB) e `90-cyberpunk` (65 KB) para quem joga D&D.
- Catálogos de D&D (~315 KB) para quem joga Cyberpunk: o app lê `window.REGRAS` etc. ao carregar; seria uma reescrita grande.
