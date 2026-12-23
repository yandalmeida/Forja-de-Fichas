-- A Forja: mensagem direta entre pessoas (hub, etapa 4).
-- Só cria coisas novas. Pode ser rodado mais de uma vez. Precisa de 2026-12-23_perfis_amigos.sql.
-- Regras:
-- - só quem mandou e quem recebeu leem a mensagem;
-- - manda quem é amigo, ou para quem aceita mensagem de qualquer um (perfis.msg_de = 'todos'); nunca com bloqueio no meio;
-- - "lida" só é marcada por quem recebeu (marca_lidas); ninguém edita o texto; quem mandou pode apagar a sua;
-- - no máximo 60 mensagens a cada 10 minutos por pessoa;
-- - entra no tempo real do Supabase (a página escuta as que chegam para ela).
begin;

create table if not exists public.mensagens (
  id bigint generated always as identity primary key,
  de uuid not null default auth.uid() references auth.users(id) on delete cascade,
  para uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 2000),
  criada timestamptz not null default now(),
  lida timestamptz,
  check (de <> para)
);
create index if not exists mensagens_para on public.mensagens (para, criada desc);
create index if not exists mensagens_de on public.mensagens (de, criada desc);
alter table public.mensagens enable row level security;

-- quem está olhando pode mandar mensagem para p?
create or replace function public.pode_mandar(p uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select (select auth.uid()) is not null and p <> (select auth.uid())
    and not public.ha_bloqueio((select auth.uid()), p)
    and (exists (select 1 from public.amizades where estado = 'aceito'
                 and ((de = (select auth.uid()) and para = p) or (de = p and para = (select auth.uid()))))
         or exists (select 1 from public.perfis where user_id = p and msg_de = 'todos'))
$$;
revoke execute on function public.pode_mandar(uuid) from public, anon;
grant execute on function public.pode_mandar(uuid) to authenticated;

revoke all on public.mensagens from anon, authenticated;
grant select, delete on public.mensagens to authenticated;
grant insert (para, texto) on public.mensagens to authenticated;
drop policy if exists "ler as suas" on public.mensagens;
create policy "ler as suas" on public.mensagens for select to authenticated
  using (de = (select auth.uid()) or para = (select auth.uid()));
drop policy if exists "mandar" on public.mensagens;
create policy "mandar" on public.mensagens for insert to authenticated
  with check (de = (select auth.uid()) and public.pode_mandar(para));
drop policy if exists "apagar a sua" on public.mensagens;
create policy "apagar a sua" on public.mensagens for delete to authenticated using (de = (select auth.uid()));

create or replace function public.mensagens_limite() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if (select count(*) from public.mensagens where de = new.de and criada > now() - interval '10 minutes') >= 60 then
    raise exception 'Muitas mensagens seguidas. Espere um pouco.';
  end if;
  return new;
end
$$;
drop trigger if exists mensagens_limite on public.mensagens;
create trigger mensagens_limite before insert on public.mensagens for each row execute function public.mensagens_limite();
revoke execute on function public.mensagens_limite() from public, anon, authenticated; -- só o gatilho usa

-- quem recebeu marca como lidas as que vieram de p_de
create or replace function public.marca_lidas(p_de uuid) returns void
language sql volatile security definer set search_path to 'public' as $$
  update public.mensagens set lida = now() where para = (select auth.uid()) and de = p_de and lida is null
$$;

-- as conversas: com quem, a última mensagem, quantas não lidas
create or replace function public.minhas_conversas()
returns table (user_id uuid, nome text, ultima text, quando timestamptz, minha boolean, nao_lidas bigint)
language sql stable security definer set search_path to 'public' as $$
  with minhas as (
    select case when de = (select auth.uid()) then para else de end as outro, texto, criada, de = (select auth.uid()) as minha, lida, para
    from public.mensagens where de = (select auth.uid()) or para = (select auth.uid())
  ), ultima as (
    select distinct on (outro) outro, texto, criada, minha from minhas order by outro, criada desc
  )
  select u.outro, coalesce(p.nome, 'Perfil apagado'), u.texto, u.criada, u.minha,
         (select count(*) from minhas m where m.outro = u.outro and m.para = (select auth.uid()) and m.lida is null)
  from ultima u left join public.perfis p on p.user_id = u.outro
  order by u.criada desc
$$;

do $$
declare f text;
begin
  foreach f in array array['marca_lidas(uuid)', 'minhas_conversas()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;

-- tempo real: a página escuta as mensagens que chegam (a RLS acima vale também aqui)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'mensagens') then
    alter publication supabase_realtime add table public.mensagens;
  end if;
end
$$;

commit;
