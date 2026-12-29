-- A Forja: aviso de doação ("Já doei").
-- Cria uma tabela e três funções novas; não mexe em nada que já existe. Pode ser rodado mais de uma vez.
-- - doacoes: quem tem conta avisa que fez um Pix e lê só os seus avisos; o dev lê todos. Ninguém muda um aviso direto na tabela.
-- - decide_doacao: só o dev. Confirmar marca o aviso e dá a medalha "apoiador", tudo junto.
begin;

create table if not exists public.doacoes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome_banco text not null check (char_length(btrim(nome_banco)) between 2 and 80),
  valor numeric(8,2) check (valor is null or valor > 0),
  estado text not null default 'nova' check (estado in ('nova', 'confirmada', 'recusada')),
  criada timestamptz not null default now(),
  decidida timestamptz
);
create index if not exists doacoes_quem on public.doacoes (user_id, criada desc);
create unique index if not exists doacoes_uma_esperando on public.doacoes (user_id) where estado = 'nova'; -- um aviso esperando por pessoa
alter table public.doacoes enable row level security;
revoke all on public.doacoes from anon, authenticated;
grant select, delete on public.doacoes to authenticated;
grant insert (nome_banco, valor) on public.doacoes to authenticated; -- a pessoa, o estado e a hora são do banco

drop policy if exists "ler as suas" on public.doacoes;
create policy "ler as suas" on public.doacoes for select to authenticated
  using (user_id = (select auth.uid()) or (select public.eh_dev()));
drop policy if exists "avisar" on public.doacoes;
create policy "avisar" on public.doacoes for insert to authenticated
  with check (user_id = (select auth.uid()) and estado = 'nova' and decidida is null);
drop policy if exists "desistir" on public.doacoes;
create policy "desistir" on public.doacoes for delete to authenticated
  using (user_id = (select auth.uid()) and estado = 'nova');

-- no máximo 5 avisos por dia por pessoa
create or replace function public.doacoes_limite() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if (select count(*) from public.doacoes where user_id = new.user_id and criada > now() - interval '1 day') >= 5 then
    raise exception 'Muitos avisos seguidos. Tente de novo amanhã.';
  end if;
  return new;
end
$$;
drop trigger if exists doacoes_limite on public.doacoes;
create trigger doacoes_limite before insert on public.doacoes for each row execute function public.doacoes_limite();
revoke execute on function public.doacoes_limite() from public, anon, authenticated;

create or replace function public.decide_doacao(p_id bigint, p_confirma boolean) returns void
language plpgsql volatile security definer set search_path to 'public' as $$
declare quem uuid;
begin
  if not public.eh_dev() then raise exception 'Só o dev confirma doações.'; end if;
  if p_confirma is null then raise exception 'Falta dizer se confirma ou não.'; end if;
  update public.doacoes set estado = case when p_confirma then 'confirmada' else 'recusada' end, decidida = now()
    where id = p_id and estado = 'nova' returning user_id into quem;
  if quem is null then raise exception 'Esse aviso já foi decidido ou não existe mais.'; end if;
  if p_confirma then
    insert into public.medalhas (user_id, chave) values (quem, 'apoiador') on conflict do nothing;
  end if;
end
$$;
revoke execute on function public.decide_doacao(bigint, boolean) from public, anon;
grant execute on function public.decide_doacao(bigint, boolean) to authenticated;

commit;
