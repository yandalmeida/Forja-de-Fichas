# Banco (Supabase): estado das migrações

Mudança no banco só com o ok do dono, sempre com o arquivo SQL em `banco/` e o teste em `testes/banco_*.mjs`.

- Banco (Supabase, projeto "Forja de Fichas", id `erokmoennpnvsniqxpzz`, região sa-east-1): **todas as migrações da pasta
  `banco/` estão aplicadas**, até `2026-12-23_codigo_do_amigo.sql` (as do hub, 23/12/2026: `sugestoes`, `perfis_amigos`, `mensagens`, `mesas_publicas`, `status` e
  `hub_ajustes`, aplicadas pelo conector com o ok do dono; a de sugestões leva o e-mail do dono no lugar de `EMAIL_DO_DONO`. Antes, em 21/12/2026: `objs_cyberpunk` libera `cpa`/`cpd`;
  `pv_publico` põe `card.pv` = `data.pvPub` {a,m,t,ca} na `membros_sessao` para fichas privadas; `salvaFicha(f)` grava `pvPub`, `infoDoToken` usa `cd_.pv`).
  Quando a sessão tem o conector do Supabase, dá para conferir objetos com consultas só de leitura
  (`execute_sql`). Mudanças no banco: só com o ok do dono, e sempre com o arquivo SQL e o teste no repositório.
- 27/12/2026 (conta 1, com o ok do dono): `2026-12-27_fotos-dos-tokens.sql` aplicada pelo conector (`sessao_fotos`, 8 fotos copiadas, 0 faltando,
  no tempo real). `2026-12-28_fotos-tira-da-linha.sql` também aplicada, depois da publicação da 2026.12.30-y (conferência deu 0; 0 linhas com imagem, 8 fotos).
- 27/12/2026 (conta 2, com o ok do dono): `2026-12-27_foto-do-perfil.sql` aplicada pelo conector. Só acrescenta `perfis.avatar`.
- **FALTA APLICAR** (conta 2, liberada pelo dono em 29/12/2026): `2026-12-29_doacoes.sql`. Sem ela, não publicar o branch `claude/ja-doei`. Tabela nova `doacoes` e `decide_doacao()` ("Já doei").
