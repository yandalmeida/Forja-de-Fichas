-- A Forja: foto do perfil visível para as outras contas (27/12/2026).
-- Motivo: a foto da conta (um quadrado de 192 px, uns 10 KB) fica nos dados particulares da pessoa, e perfis.foto só aceita link https:
-- por isso os amigos viam só as iniciais.
-- Só acrescenta a coluna perfis.avatar e as permissões dela. meus_amigos() não devolve a coluna, de propósito: ela roda a cada minuto,
-- e a foto é pedida uma vez só por visita (select em perfis).
-- Quem lê: as mesmas contas que já leem nome e frase (política "ler perfis": todos com conta, menos quem a pessoa bloqueou).
-- Quem grava: só o dono do perfil (política "mudar o seu").
-- Pode ser rodado mais de uma vez. Teste: testes/banco_foto_do_perfil.mjs
begin;

alter table public.perfis add column if not exists avatar text;
alter table public.perfis drop constraint if exists perfis_avatar_check;
alter table public.perfis add constraint perfis_avatar_check
  check (avatar is null or (char_length(avatar) <= 60000 and avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'));

grant select (avatar), insert (avatar), update (avatar) on public.perfis to authenticated;

commit;
