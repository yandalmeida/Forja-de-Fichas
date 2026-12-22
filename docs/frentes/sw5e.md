# Frente: SW5e (Star Wars 5e)

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

Desenho: `docs/superpowers/specs/2026-12-21-sw5e-design.md`. SW5e usa o motor de D&D (regras de 2014) com outro conteúdo;
poderes de Força/Tecnologia pagos com pontos.

- **E0 ✅ (21/12, versão 2026.12.23-m)**: `SISTEMAS` em `10-nucleo/070-sistema-regras.js` (motor, ícone, próximo, `temaFixo`, fonte);
  `modoSis()` devolve `dnd|sw5e|cpr`; `ehSw(f)`, `mundoDe(f)`, `sesMundo(s)` (o `sesCpr` agora usa `sesMundo`). Trocadas as comparações
  "ficha/mesa do mesmo sistema" (abrir ficha, ficha só para ver, entrar/listar mesas, `sesFichas`, `sesMesaLista`, `sesDock`, rota da sessão).
  Mesa criada no modo SW5e: `tema={rg, sis:'sw5e'}`. Botão do cabeçalho (`#sisBt`) passa D&D → SW5e → Cyberpunk.
  Tela inicial: 3º botão no seletor, texto próprio, aviso "Em construção", atalhos (sessões, oficina, tomo, notícias), d20 holográfico
  (`#swholo`, `holoRola`, `act.d20sw`: 20 = âmbar + salto para o hiperespaço; 1 = falha do holograma), céu animado (`#swfundo`, `CEU`,
  `ceuIni/ceuPara/ceuSalta`, ligado por `brIni` como as brasas e a chuva), crédito no rodapé. Tema em `src/estilo/35-sw5e.css`
  (fundo #04060d, painéis azul-escuros, `--acc` âmbar #ffb627, `--sup` azul holograma #5ccfff, fonte Oxanium).
  Nova ficha, Oficina e Tomo no modo SW5e mostram "em construção" (`SW_OBRAS`, `swObrasHTML`, `swObrasModal` em `95-sw5e/010-tela-inicial.js`).
  Teste: `testes/sw5e.py` (26 verificações, grupo 3).
- **Próximo: E1 (personagem).** Gerador `ferramentas/sw5e/gera.py` + catálogos; trocar `swObrasModal('ficha')` pela criação de verdade
  (assistente do D&D com `f.mundo='sw5e'`, `f.sis='2014'`), filtrar classes/espécies/antecedentes/talentos pelo mundo da ficha.
  Grande e isolado: o leitor de dados pode nascer como módulo (`src/mod/sw5e/`), regra de modernização.
- Fonte de dados: sistema SW5e para Foundry VTT, github.com/JavaShipped/sw5e (GPL-3.0), `packs/src`: 10 classes, 136 arquétipos,
  141 espécies, 233 poderes de Força, 232 de Tecnologia, 162 talentos, 61 antecedentes, 272 monstros, 119 manobras, 20 formas de sabre.
  Clonar só para leitura: `git clone --depth 1 --filter=blob:none --sparse https://github.com/JavaShipped/sw5e && git sparse-checkout set packs`.
  Cada poder traz `system.level/school(lgt|drk|uni|tec)/activation/range/duration/damage.parts/save/components.concentration`.
