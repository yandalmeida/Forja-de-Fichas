-- A Forja: ver o código de amizade de um amigo no perfil dele.
-- Os códigos continuam fora da leitura direta da tabela perfis (ninguém lista os códigos dos outros):
-- codigo_do_amigo() só devolve o código de quem já é amigo aceito de quem pergunta. Para os outros, devolve null.
-- Pode rodar mais de uma vez.

create or replace function public.codigo_do_amigo(p_outro uuid) returns text
language sql stable security definer set search_path to 'public' as $$
  select p.codigo
  from public.perfis p
  where p.user_id = p_outro
    and p_outro <> (select auth.uid())
    and exists (
      select 1 from public.amizades a
      where a.estado = 'aceito'
        and ((a.de = (select auth.uid()) and a.para = p_outro) or (a.para = (select auth.uid()) and a.de = p_outro))
    )
$$;
revoke execute on function public.codigo_do_amigo(uuid) from public, anon;
grant execute on function public.codigo_do_amigo(uuid) to authenticated;
