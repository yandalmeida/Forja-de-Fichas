# Cyberpunk RED: referência

Como o modo funciona no código. Leia antes de mexer nele. O que está feito e o que falta fica em `docs/frentes/cyberpunk.md`.

- Design: `docs/superpowers/specs/2026-12-19-cyberpunk-red-design.md`; plano da etapa 1:
  `docs/superpowers/plans/2026-12-19-cyberpunk-red-etapa1.md`.
- Modo: `PF.sis` (`'dnd'` padrão ou `'cpr'`), lido por `modoDoSite()`, trocado por `poeModo(m)`; vira
  `data-sis` no `<html>`. CSS do tema em `:root[data-sis=cpr]`; elementos com `.so-dnd` / `.so-cpr` aparecem só num modo.
- Estado e histórico da frente: `docs/frentes/cyberpunk.md`.
- Fichas de Cyberpunk têm `sis:'cpr'` e os dados em `f.cp` (ver o comentário no começo da seção
  `/* ================= CYBERPUNK RED ================= */`, perto do fim do aplicativo). **`ehCpr(f)` protege o D&D**:
  `arrumaFicha` desvia para `cpArrumaFicha`, `desenhaFicha` para `cpDesenhaFicha`, `desenhaAssistente` para `cpDesenhaCriacao`, `desenhaTomo` para
  `cpTomo`; a lista, o "continuar com", a mesa (`mesaFichas`, `ftokMeus`) e o menu da ficha filtram por sistema.
  Qualquer código novo do D&D que percorra `fichas` precisa filtrar `!ehCpr(f)` (ou usar `fichasDoModo`).
- Catálogo: `src/catalogos/cpr.js` gerado por `python ferramentas/cpr/gera.py` (edite os dados no `gera.py` e rode
  o script; ele reescreve o arquivo). `src/catalogos/cpr_inimigos.js` vem de `ferramentas/cpr/inimigos.py`. O código do modo fica em `src/app/90-cyberpunk/` e, aos poucos, em módulos (`src/mod/net`, `src/mod/cpr-mercado`, `src/mod/cpr-abas`, `src/mod/cpr-datapool`: a consulta, chamada Data Pool; `src/mod/cpr-oficina`; `src/mod/cpr-importar`: PDF). `ferramentas/cpr/modelos.json` tem os modelos de atributos lidos do livro.
- Testes: `testes/cyberpunk.py` (modo, convivência com o D&D, tema, catálogo, ficha, criação, Tomo, Oficina) e
  `testes/cyberpunk_pdf.py` (importar PDF e JSON).
- Fontes: https://cyberpunkred.wikidot.com (perícias, papéis, armas, armaduras), livro básico traduzido no Drive (pasta
  "Cyberpunk", PDF de 27 MB: o conector só lê até a página ~79 e não baixa arquivos acima de 10 MB) e o kit
  "Edgerunners Mission Kit" (lesões críticas, limiares de ferimento). Termos da ficha preenchível em português.
