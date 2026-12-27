-- A Forja: passo 2 das fotos dos tokens (28/12/2026).
-- NÃO APLICADA. Rode só depois de:
--   1. banco/2026-12-27_fotos-dos-tokens.sql aplicado;
--   2. o app novo publicado e a mesa não gravar mais imagem em sessao_tokens;
--   3. conferir que toda linha com imagem tem a foto em sessao_fotos (ver a consulta abaixo).
-- Efeito: a linha do token deixa de carregar a imagem, e o aviso em tempo real fica leve.
-- Consulta de conferência antes de rodar (tem que dar 0):
--   select count(*) from public.sessao_tokens t where (t.img is not null or t.img2 is not null)
--     and not exists (select 1 from public.sessao_fotos f where f.id = t.id);
begin;
update public.sessao_tokens set img = null, img2 = null where img is not null or img2 is not null;
commit;
