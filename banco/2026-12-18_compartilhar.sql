-- A Forja: ficha privada como padrão e criações da Oficina por link.
-- Não altera dados existentes: quem já está numa mesa continua como escolheu. Pode ser rodado mais de uma vez.
begin;
alter table public.sessao_membros alter column privada set default true;

-- Só devolve o que o dono marcou como compartilhado, e só para quem tem conta.
create or replace function public.criacao_compartilhada(p_user uuid, p_id text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select data from public.registros
  where user_id = p_user and kind = 'hb' and id = p_id
    and data->>'compartilhada' = 'true' and coalesce(data->>'deleted', '') <> 'true'
  limit 1
$$;
revoke execute on function public.criacao_compartilhada(uuid, text) from public, anon;
grant execute on function public.criacao_compartilhada(uuid, text) to authenticated;
commit;
