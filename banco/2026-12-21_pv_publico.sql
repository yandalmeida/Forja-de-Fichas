-- Ficha privada na mesa: os colegas recebem, além de nome e foto, só o resumo de vida e defesa
-- que o próprio app grava em data.pvPub = {a: PV atual, m: PV máximo, t: PV temporários, ca: CA ou PB}.
-- O resto da ficha continua só para o dono e o mestre. Pode rodar mais de uma vez.
begin;
create or replace function public.membros_sessao(p_sessao text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('user_id', m.user_id, 'nick', m.nick, 'ficha_id', m.ficha_id, 'privada', m.privada)
    || case when not m.privada or m.user_id = (select auth.uid()) or (select public.eh_mestre(p_sessao))
         then jsonb_build_object('ficha', r.data)
         else jsonb_build_object('ficha', null, 'card', case when r.data is null or r.data->>'deleted' = 'true' then null
                else jsonb_build_object('nome', r.data->'nome', 'foto', r.data->'foto',
                  'pv', case when jsonb_typeof(r.data->'pvPub') = 'object' then jsonb_build_object(
                    'a', r.data->'pvPub'->'a', 'm', r.data->'pvPub'->'m', 't', r.data->'pvPub'->'t', 'ca', r.data->'pvPub'->'ca') end) end) end
    order by m.entrou), '[]'::jsonb)
  from sessao_membros m
  left join registros r on r.user_id = m.user_id and r.kind = 'ficha' and r.id = m.ficha_id
  where m.sessao = p_sessao and public.eh_membro(p_sessao)
$$;
revoke execute on function public.membros_sessao(text) from public, anon;
grant execute on function public.membros_sessao(text) to authenticated;
commit;
