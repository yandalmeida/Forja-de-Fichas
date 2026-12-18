-- A Forja: biblioteca de efeitos sonoros do mestre.
-- Só cria coisas novas; não altera nenhuma tabela existente. Pode ser rodado mais de uma vez.
begin;
create table if not exists public.sons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 40),
  grupo text not null default '' check (char_length(grupo) <= 30),
  vol smallint not null default 100 check (vol between 0 and 100),
  dados text not null,
  criada timestamptz not null default now(),
  constraint sons_dados check (char_length(dados) <= 700000 and (left(dados, 60) ~ '^data:audio/[a-z0-9.+-]+;base64,' or (char_length(dados) <= 500 and dados ~ '^https://[^[:space:]]+$')))
);
create index if not exists sons_user on public.sons (user_id);
alter table public.sons enable row level security;
revoke all on public.sons from anon, public;
revoke all on public.sons from authenticated;
grant select, insert, delete on public.sons to authenticated;
grant update (nome, grupo, vol) on public.sons to authenticated;

drop policy if exists "ver os meus sons" on public.sons;
create policy "ver os meus sons" on public.sons for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "guardar som" on public.sons;
create policy "guardar som" on public.sons for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "editar som" on public.sons;
create policy "editar som" on public.sons for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "apagar som" on public.sons;
create policy "apagar som" on public.sons for delete to authenticated using (user_id = (select auth.uid()));

-- até 30 sons por conta (cerca de 20 MB no pior caso); a trava evita passar do limite com envios ao mesmo tempo
create or replace function public.sons_limite() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  perform pg_advisory_xact_lock(hashtext('sons' || new.user_id::text));
  if (select count(*) from public.sons where user_id = new.user_id) >= 30 then
    raise exception 'limite de 30 sons' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke execute on function public.sons_limite() from public, anon, authenticated;
drop trigger if exists sons_limite on public.sons;
create trigger sons_limite before insert on public.sons for each row execute function public.sons_limite();

-- quem está na mesa recebe um som do mestre daquela mesa, um de cada vez, pelo id que o mestre tocou
create or replace function public.som_da_sessao(p_sessao text, p_id uuid) returns text
language sql stable security definer set search_path to 'public' as $$
  select s.dados from public.sons s join public.sessoes x on x.mestre = s.user_id
  where s.id = p_id and x.id = p_sessao and (x.mestre = auth.uid() or public.eh_membro(p_sessao))
$$;
revoke execute on function public.som_da_sessao(text, uuid) from public, anon;
grant execute on function public.som_da_sessao(text, uuid) to authenticated;
commit;
