-- A Forja: ficha privada na mesa. O jogador escolhe; só ele e o mestre recebem a ficha.
-- Não apaga nem altera dados existentes (todas continuam abertas). Pode ser rodado mais de uma vez.
begin;
alter table public.sessao_membros add column if not exists privada boolean not null default false;
grant update (privada) on public.sessao_membros to authenticated;

create or replace function public.ficha_da_sessao(p_sessao text, p_user uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select r.data from sessao_membros m
  join registros r on r.user_id = m.user_id and r.kind = 'ficha' and r.id = m.ficha_id
  where m.sessao = p_sessao and m.user_id = p_user and public.eh_membro(p_sessao)
    and (not m.privada or m.user_id = (select auth.uid()) or (select public.eh_mestre(p_sessao)))
  limit 1
$$;

-- Ficha privada: os outros jogadores recebem só o nome e a foto, que o token já mostra no mapa.
create or replace function public.membros_sessao(p_sessao text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('user_id', m.user_id, 'nick', m.nick, 'ficha_id', m.ficha_id, 'privada', m.privada)
    || case when not m.privada or m.user_id = (select auth.uid()) or (select public.eh_mestre(p_sessao))
         then jsonb_build_object('ficha', r.data)
         else jsonb_build_object('ficha', null, 'card', case when r.data is null or r.data->>'deleted' = 'true' then null
                else jsonb_build_object('nome', r.data->'nome', 'foto', r.data->'foto') end) end
    order by m.entrou), '[]'::jsonb)
  from sessao_membros m
  left join registros r on r.user_id = m.user_id and r.kind = 'ficha' and r.id = m.ficha_id
  where m.sessao = p_sessao and public.eh_membro(p_sessao)
$$;
revoke execute on function public.membros_sessao(text), public.ficha_da_sessao(text, uuid) from public, anon;
grant execute on function public.membros_sessao(text), public.ficha_da_sessao(text, uuid) to authenticated;
commit;
