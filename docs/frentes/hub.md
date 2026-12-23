# Frente: hub (página principal universal)

Desenho: `docs/superpowers/specs/2026-12-23-hub-design.md` · plano da etapa 1: `docs/superpowers/plans/2026-12-23-hub-etapa1.md`.
Branch `claude/hub`; **vai ao ar só completo** (decisão do dono, 23/12/2026). O dono acompanha por `npm run previa-auto`.

## Feito
- Etapa 1: `#entrada` (apresentação, conteúdo em `pagina.html`, brasas) e `#hub` (página principal, módulo `src/mod/hub/`,
  fundo `#hubFundo` com três luzes, fonte Bricolage Grotesque). Base: `src/app/30-telas/015-hub.js` (rota, `renderHub`,
  `act.forjar`, `act.hubsis`). Visitante novo sem conta vê `#entrada`; logado sem hash vai a `#hub`; logo aponta para `#hub`.
- Etapa 2: "Fale com a Forja" (`src/mod/hub/020-fale-com-a-forja.js`): sugestão/bug com contexto, "O que eu enviei",
  Painel do dev (`eh_dev()`). Banco: `banco/2026-12-23_sugestoes.sql` (**aplicado em 23/12/2026** com o e-mail do dono;
  o arquivo guarda `EMAIL_DO_DONO`), teste `testes/banco_sugestoes.mjs`.
- Estilos já prontos para amigos, mesas abertas e Pix (`25-hub.css`).
- Prévia local automática: `npm run previa-auto` (`ferramentas/previa.js --auto`). Para não quebrar o `--ff-only` dela,
  o `main` entra no `claude/hub` por **merge**, não por rebase.

## Falta
- ~~Pix~~ feito (`src/mod/hub/030-apoie.js`: BR Code estático + QR em SVG gerado com segno; testes conferem).
- Etapa 3: perfil, código de amizade, amigos, medalhas (fundador: contas até 23/12/2026; "O Dev"), bloquear/denunciar.
- Etapa 4: mensagem direta. Etapa 5: mesas públicas.
