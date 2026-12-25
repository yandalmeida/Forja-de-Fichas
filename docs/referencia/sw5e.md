# SW5e: referência

Como o modo funciona no código. Leia antes de mexer nele. O que está feito e o que falta fica em `docs/frentes/sw5e.md`.

- Desenho: `docs/superpowers/specs/2026-12-21-sw5e-design.md`; estado: `docs/frentes/sw5e.md`.
- `SISTEMAS` (`10-nucleo/070-sistema-regras.js`) lista os modos (`dnd`, `sw5e`, `cpr`) com motor, ícone, próximo e fonte.
  `modoDoSite()` devolve um dos três. Ficha de SW5e: `f.sis='2014'` + `f.mundo='sw5e'` (passa pelos cálculos do D&D).
  `mundoDe(f)` e `mundoDaMesa(s)` dizem a que modo pertence uma ficha ou mesa (`tema.sis='sw5e'`); a lista, a mesa e o
  "continuar com" comparam com `modoDoSite()`. `modoDoSite()==='cpr'` continua sendo o teste do motor do Cyberpunk.
- **Cada modo novo precisa da sua tela temática** no padrão das que existem: selo, título e texto próprios, um dado-símbolo
  animado que reage ao 20 e ao 1, paleta e fonte em `:root[data-sis=...]`, fundo animado (liga com o botão de efeitos e
  respeita "menos movimento") e crédito no rodapé. Classes `.so-<modo>` mostram um elemento só naquele modo.
- Conteúdo: `src/catalogos/sw5e.js` (`window.SW5E`) é gerado por `python3 ferramentas/sw5e/gera.py` a partir de
  `ferramentas/sw5e/dados/base.json` (números e nomes, extraídos por `extrai.py` do sistema SW5e para Foundry, GPL-3.0) e dos textos em
  português de `ferramentas/sw5e/pt/*.json` (palavras próprias; o gerador falha se faltar texto). Nunca edite o `sw5e.js` à mão.
- O conteúdo entra no motor do D&D como pacote `pk:'sw5e'` (`10-nucleo/025-sw5e-conteudo.js`): classes `sw_<classe>`, arquétipos,
  espécies, antecedentes, talentos `sw5e_<k>`, poderes (pontos de Força/tecnologia em vez de espaços), armas `SW_ARMAS`, armaduras
  `ARM['sw_<k>']`, escudos `SW_ESCUDOS` e itens `TL.I['sw5e_<k>']`. `ehSw(f)` diz se a ficha é de SW5e; listas do D&D precisam deixar
  o SW5e de fora (`allowedDnd`, `ehPacoteSw(pk)`, `armaduraDoModo(f)`). Dinheiro em créditos, guardado em `f.moedas.po`.
- Tema, tela inicial e o que só o SW5e tem (poderes, equipamento): `src/estilo/35-sw5e.css` e `src/app/95-sw5e/`. Teste: `testes/sw5e.py`.
