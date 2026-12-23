-- A Forja: mesas públicas (hub, etapa 5).
-- Acrescenta colunas novas em sessoes (todas com valor padrão: as mesas que existem continuam privadas e iguais) e cria
-- pedidos_mesa. Pode ser rodado mais de uma vez. Precisa de 2026-12-23_perfis_amigos.sql (perfis, ha_bloqueio).
-- Regras:
-- - o mestre anuncia a mesa (publica, vagas, entrada por pedido ou livre, e o anúncio: dias, horário, fontes, nível,
--   iniciantes, texto), pela regra de alterar sessão que já existe (só o mestre);
-- - a lista pública (mesas_publicas) mostra o anúncio e as vagas, mas NÃO o código da mesa: quem não é membro só entra
--   por pedir_mesa, que respeita vagas, bloqueios e o modo de entrada;
-- - o mestre aceita ou recusa os pedidos (responder_pedido_mesa); quem pediu pode desistir.
begin;

alter table public.sessoes add column if not exists publica boolean not null default false;
alter table public.sessoes add column if not exists vagas smallint check (vagas is null or vagas between 1 and 12);
alter table public.sessoes add column if not exists entrada text not null default 'pedido' check (entrada in ('pedido', 'livre'));
alter table public.sessoes add column if not exists anuncio jsonb not null default '{}'::jsonb check (pg_column_size(anuncio) < 3000);
alter table public.sessoes add column if not exists anuncio_id uuid not null default gen_random_uuid();
create unique index if not exists sessoes_anuncio_id on public.sessoes (anuncio_id);
create index if not exists sessoes_publicas on public.sessoes (publica) where publica;
-- o mestre muda o anúncio pela regra de alterar sessão que já existe; o anuncio_id não se troca
grant update (publica, vagas, entrada, anuncio) on public.sessoes to authenticated;

create table if not exists public.pedidos_mesa (
  sessao text not null references public.sessoes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  mensagem text check (mensagem is null or char_length(mensagem) <= 300),
  estado text not null default 'pedido' check (estado in ('pedido', 'recusado')),
  criado timestamptz not null default now(),
  primary key (sessao, user_id)
);
alter table public.pedidos_mesa enable row level security;
revoke all on public.pedidos_mesa from anon, authenticated;
grant select, delete on public.pedidos_mesa to authenticated;
drop policy if exists "ver" on public.pedidos_mesa;
create policy "ver" on public.pedidos_mesa for select to authenticated
  using (user_id = (select auth.uid()) or public.eh_mestre(sessao));
drop policy if exists "desistir" on public.pedidos_mesa;
create policy "desistir" on public.pedidos_mesa for delete to authenticated
  using (user_id = (select auth.uid()) and estado = 'pedido');

-- quantos jogadores a mesa já tem (sem contar o mestre)
create or replace function public.jogadores_da_mesa(p_sessao text) returns integer
language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from public.sessao_membros m join public.sessoes s on s.id = m.sessao
  where m.sessao = p_sessao and m.user_id <> s.mestre
$$;
revoke execute on function public.jogadores_da_mesa(text) from public, anon, authenticated;

-- a vitrine: mesas públicas, sem o código
create or replace function public.mesas_publicas()
returns table (anuncio_id uuid, nome text, sistema text, mestre uuid, mestre_nome text, vagas smallint, jogadores integer,
               entrada text, anuncio jsonb, sou_membro boolean, meu_pedido text, criada timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select s.anuncio_id, s.nome,
         case when s.tema->>'sis' in ('sw5e', 'cpr') then s.tema->>'sis' else 'dnd' end,
         s.mestre, coalesce(p.nome, 'Mestre'), s.vagas, public.jogadores_da_mesa(s.id), s.entrada, s.anuncio,
         s.mestre = auth.uid() or exists (select 1 from public.sessao_membros m where m.sessao = s.id and m.user_id = auth.uid()),
         (select estado from public.pedidos_mesa q where q.sessao = s.id and q.user_id = auth.uid()),
         s.criada
  from public.sessoes s left join public.perfis p on p.user_id = s.mestre
  where s.publica and auth.uid() is not null
    and not public.ha_bloqueio(auth.uid(), s.mestre)
    and not exists (select 1 from public.sessao_bloqueios b where b.sessao = s.id and b.user_id = auth.uid())
  order by (s.vagas is null or public.jogadores_da_mesa(s.id) < s.vagas) desc, s.criada desc
  limit 200
$$;

-- entra no membro da mesa com o nome do perfil (privada como padrão, igual a entrar_sessao)
create or replace function public.poe_na_mesa(p_sessao text, p_user uuid) returns void
language sql volatile security definer set search_path to 'public' as $$
  insert into public.sessao_membros (sessao, user_id, nick)
  values (p_sessao, p_user, left(coalesce((select nome from public.perfis where user_id = p_user), 'Jogador'), 30))
  on conflict (sessao, user_id) do nothing
$$;
revoke execute on function public.poe_na_mesa(text, uuid) from public, anon, authenticated;

-- pedir para entrar. Devolve {estado:'entrou', id} (entrada livre, ou já era membro) ou {estado:'pedido'}.
create or replace function public.pedir_mesa(p_anuncio uuid, p_mensagem text default null) returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $$
declare
  eu uuid := auth.uid();
  s public.sessoes%rowtype;
  antes text;
begin
  if eu is null then raise exception 'Entre na sua conta.'; end if;
  select * into s from public.sessoes where anuncio_id = p_anuncio and publica;
  if s.id is null then raise exception 'Essa mesa não está mais aberta.'; end if;
  if s.mestre = eu or exists (select 1 from public.sessao_membros where sessao = s.id and user_id = eu) then
    return jsonb_build_object('estado', 'entrou', 'id', s.id);
  end if;
  if public.ha_bloqueio(eu, s.mestre) or exists (select 1 from public.sessao_bloqueios where sessao = s.id and user_id = eu) then
    raise exception 'Não dá para entrar nesta mesa.';
  end if;
  select estado into antes from public.pedidos_mesa where sessao = s.id and user_id = eu;
  if antes = 'recusado' then raise exception 'O mestre recusou o seu pedido para esta mesa.'; end if;
  if s.vagas is not null and public.jogadores_da_mesa(s.id) >= s.vagas then raise exception 'A mesa está cheia.'; end if;
  if s.entrada = 'livre' then
    perform public.poe_na_mesa(s.id, eu);
    delete from public.pedidos_mesa where sessao = s.id and user_id = eu;
    return jsonb_build_object('estado', 'entrou', 'id', s.id);
  end if;
  if antes is null and (select count(*) from public.pedidos_mesa where user_id = eu and estado = 'pedido') >= 20 then
    raise exception 'Você tem pedidos demais esperando resposta.';
  end if;
  insert into public.pedidos_mesa (sessao, user_id, mensagem) values (s.id, eu, nullif(left(btrim(coalesce(p_mensagem, '')), 300), ''))
  on conflict (sessao, user_id) do update set mensagem = excluded.mensagem, criado = now();
  return jsonb_build_object('estado', 'pedido');
end
$$;

-- o mestre aceita (põe na mesa, se houver vaga) ou recusa
create or replace function public.responder_pedido_mesa(p_sessao text, p_user uuid, p_aceita boolean) returns void
language plpgsql volatile security definer set search_path to 'public' as $$
declare s public.sessoes%rowtype;
begin
  select * into s from public.sessoes where id = p_sessao;
  if s.id is null or s.mestre <> auth.uid() then raise exception 'Só o mestre da mesa responde aos pedidos.'; end if;
  if not exists (select 1 from public.pedidos_mesa where sessao = p_sessao and user_id = p_user and estado = 'pedido') then return; end if;
  if p_aceita then
    if s.vagas is not null and public.jogadores_da_mesa(s.id) >= s.vagas then raise exception 'A mesa está cheia.'; end if;
    perform public.poe_na_mesa(s.id, p_user);
    delete from public.pedidos_mesa where sessao = p_sessao and user_id = p_user;
  else
    update public.pedidos_mesa set estado = 'recusado' where sessao = p_sessao and user_id = p_user;
  end if;
end
$$;

-- quem pediu desiste (só conhece o anuncio_id, não o código da mesa)
create or replace function public.desistir_mesa(p_anuncio uuid) returns void
language sql volatile security definer set search_path to 'public' as $$
  delete from public.pedidos_mesa q using public.sessoes s
  where q.sessao = s.id and s.anuncio_id = p_anuncio and q.user_id = auth.uid() and q.estado = 'pedido'
$$;

-- os pedidos esperando resposta nas mesas que eu mestro, com o perfil de quem pediu
create or replace function public.pedidos_das_minhas_mesas()
returns table (sessao text, mesa text, user_id uuid, nome text, mensagem text, criado timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select q.sessao, s.nome, q.user_id, coalesce(p.nome, 'Jogador'), q.mensagem, q.criado
  from public.pedidos_mesa q join public.sessoes s on s.id = q.sessao left join public.perfis p on p.user_id = q.user_id
  where s.mestre = auth.uid() and q.estado = 'pedido'
  order by q.criado
$$;

do $$
declare f text;
begin
  foreach f in array array['mesas_publicas()', 'pedir_mesa(uuid, text)', 'responder_pedido_mesa(text, uuid, boolean)', 'pedidos_das_minhas_mesas()', 'desistir_mesa(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;

commit;
