-- A Forja: status no perfil (online, ausente, invisível) — hub, bloco de amigos.
-- Acrescenta uma coluna com valor padrão (ninguém muda de comportamento) e refaz meus_amigos() com a presença de cada amigo.
-- Pode ser rodado mais de uma vez. Precisa das migrações do hub de 23/12/2026.
-- - status: escolhido pela própria pessoa ('online' padrão, 'ausente', 'invisivel'); só ela lê o próprio (meu_status()).
-- - presença que os amigos veem: 'online' (ativo nos últimos 3 minutos e status online), 'ausente' (escolheu ausente, ou ficou
--   parado de 3 a 15 minutos), 'offline' (mais tempo parado, ou invisível). Para quem está invisível, o "visto há" também some.
begin;

alter table public.perfis add column if not exists status text not null default 'online'
  check (status in ('online', 'ausente', 'invisivel'));
grant update (status) on public.perfis to authenticated;

create or replace function public.meu_status() returns text
language sql stable security definer set search_path to 'public' as $$
  select status from public.perfis where user_id = (select auth.uid())
$$;

drop function if exists public.meus_amigos();
create function public.meus_amigos()
returns table (user_id uuid, nome text, foto text, frase text, sistemas text[], papel text, codigo text,
               estado text, eu_pedi boolean, online boolean, presenca text, visto timestamptz)
language sql stable security definer set search_path to 'public' as $$
  with base as (
    select p.*, a.estado as amizade, a.de = auth.uid() as eu_pedi,
           case
             when a.estado <> 'aceito' or p.status = 'invisivel' then 'offline'
             when p.visto > now() - interval '3 minutes' and p.status = 'online' then 'online'
             when p.visto > now() - interval '15 minutes' then 'ausente'
             else 'offline'
           end as presenca
    from public.amizades a
    join public.perfis p on p.user_id = case when a.de = auth.uid() then a.para else a.de end
    where a.de = auth.uid() or a.para = auth.uid()
  )
  select user_id, nome, foto, frase, sistemas, papel, codigo, amizade, eu_pedi, presenca = 'online', presenca,
         case when amizade = 'aceito' and status <> 'invisivel' then visto end
  from base
$$;

do $$
declare f text;
begin
  foreach f in array array['meu_status()', 'meus_amigos()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;

commit;
