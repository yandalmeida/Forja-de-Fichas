-- A Forja: sugestões e relatos de bug (hub, etapa 2).
-- Cria duas tabelas novas e não mexe em nada que já existe. Pode ser rodado mais de uma vez.
-- - devs: quem administra o site (o dono). Ninguém lê nem escreve nela pelo site; só por SQL no painel.
-- - sugestoes: cada pessoa com conta envia e lê as suas; o dev lê todas, responde e muda o estado.
begin;

create table if not exists public.devs (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.devs enable row level security; -- sem políticas: invisível pela API

create or replace function public.eh_dev() returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.devs where user_id = (select auth.uid()))
$$;
revoke execute on function public.eh_dev() from public, anon;
grant execute on function public.eh_dev() to authenticated;

create table if not exists public.sugestoes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('sugestao', 'bug')),
  texto text not null check (char_length(texto) between 5 and 4000),
  contexto jsonb not null default '{}'::jsonb check (pg_column_size(contexto) < 4000),
  estado text not null default 'nova' check (estado in ('nova', 'lida', 'feita', 'recusada')),
  resposta text check (resposta is null or char_length(resposta) <= 4000),
  criada timestamptz not null default now(),
  respondida timestamptz
);
create index if not exists sugestoes_quem on public.sugestoes (user_id, criada desc);
alter table public.sugestoes enable row level security;

drop policy if exists "ler as suas" on public.sugestoes;
create policy "ler as suas" on public.sugestoes for select to authenticated
  using (user_id = (select auth.uid()) or public.eh_dev());
drop policy if exists "enviar" on public.sugestoes;
create policy "enviar" on public.sugestoes for insert to authenticated
  with check (user_id = (select auth.uid()) and estado = 'nova' and resposta is null and respondida is null);
drop policy if exists "dev responde" on public.sugestoes;
create policy "dev responde" on public.sugestoes for update to authenticated
  using (public.eh_dev()) with check (public.eh_dev());
drop policy if exists "dev apaga" on public.sugestoes;
create policy "dev apaga" on public.sugestoes for delete to authenticated
  using (public.eh_dev());

-- no máximo 10 envios por hora por pessoa (evita enxurrada por engano ou de propósito)
create or replace function public.sugestoes_limite() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if (select count(*) from public.sugestoes where user_id = new.user_id and criada > now() - interval '1 hour') >= 10 then
    raise exception 'Muitos envios seguidos. Tente de novo daqui a pouco.';
  end if;
  return new;
end
$$;
drop trigger if exists sugestoes_limite on public.sugestoes;
create trigger sugestoes_limite before insert on public.sugestoes for each row execute function public.sugestoes_limite();
revoke execute on function public.sugestoes_limite() from public, anon, authenticated; -- só o gatilho usa

-- o dono do site (troque o e-mail antes de rodar, se for outro)
insert into public.devs (user_id) select id from auth.users where email = 'EMAIL_DO_DONO' on conflict do nothing;

commit;
