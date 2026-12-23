-- A Forja: perfil público, código de amizade, amigos, bloqueios, denúncias e medalhas (hub, etapa 3).
-- Só cria coisas novas; não mexe em nada que já existe. Pode ser rodado mais de uma vez. Precisa de 2026-12-23_sugestoes.sql (eh_dev).
-- Regras:
-- - perfis: quem tem conta lê os perfis (menos o de quem te bloqueou) e mexe só no seu. O código de amizade nasce sozinho e não muda.
--   "visto" (última vez online) não é lido direto: só os amigos veem, por meus_amigos().
-- - amizades: lidas pelos dois lados; criadas, aceitas e desfeitas só pelas funções (pedir_amizade, responder_amizade, desfazer_amizade).
-- - bloqueios: cada um vê e mexe só nos seus; bloquear desfaz a amizade e os pedidos.
-- - denuncias: qualquer conta denuncia; só quem denunciou e o dev leem; só o dev muda o estado.
-- - medalhas: as especiais são dadas pelo dev; as conquistas são contadas por medalhas_de().
begin;

-- ---------- código de amizade ----------
-- 6 letras e números sem os que se confundem (0/O, 1/I/L): FORJA-7K2QXM
create or replace function public.gera_codigo_amizade() returns text
language sql volatile set search_path to 'public' as $$
  select 'FORJA-' || string_agg(substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, 6)
$$;

-- ---------- perfis ----------
create table if not exists public.perfis (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 40),
  foto text check (foto is null or (char_length(foto) <= 400 and foto ~ '^https://')),
  frase text check (frase is null or char_length(frase) <= 160),
  sistemas text[] not null default '{}' check (sistemas <@ array['dnd', 'sw5e', 'cpr']::text[]),
  papel text check (papel is null or papel in ('mestre', 'jogador', 'ambos')),
  codigo text not null unique default public.gera_codigo_amizade(),
  msg_de text not null default 'amigos' check (msg_de in ('amigos', 'todos')),
  criado timestamptz not null default now(),
  visto timestamptz not null default now()
);
alter table public.perfis enable row level security;

create table if not exists public.bloqueios (
  quem uuid not null default auth.uid() references auth.users(id) on delete cascade,
  bloqueado uuid not null references auth.users(id) on delete cascade,
  criado timestamptz not null default now(),
  primary key (quem, bloqueado),
  check (quem <> bloqueado)
);
alter table public.bloqueios enable row level security;

-- alguém bloqueou o outro (em qualquer direção)?
create or replace function public.ha_bloqueio(a uuid, b uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.bloqueios where (quem = a and bloqueado = b) or (quem = b and bloqueado = a))
$$;
revoke execute on function public.ha_bloqueio(uuid, uuid) from public, anon;
grant execute on function public.ha_bloqueio(uuid, uuid) to authenticated;

-- quem é dono do perfil p bloqueou quem está olhando? (a tabela de bloqueios é invisível para o bloqueado)
create or replace function public.me_bloqueou(p uuid) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.bloqueios where quem = p and bloqueado = (select auth.uid()))
$$;
revoke execute on function public.me_bloqueou(uuid) from public, anon;
grant execute on function public.me_bloqueou(uuid) to authenticated;

-- colunas: "visto" e o código não são escritos à mão; "visto" não é lido direto
revoke all on public.perfis from anon, authenticated;
grant select (user_id, nome, foto, frase, sistemas, papel, codigo, msg_de, criado) on public.perfis to authenticated;
grant insert (nome, foto, frase, sistemas, papel, msg_de) on public.perfis to authenticated;
grant update (nome, foto, frase, sistemas, papel, msg_de) on public.perfis to authenticated;
grant delete on public.perfis to authenticated;

drop policy if exists "ler perfis" on public.perfis;
create policy "ler perfis" on public.perfis for select to authenticated
  using (user_id = (select auth.uid()) or not public.me_bloqueou(user_id));
drop policy if exists "criar o seu" on public.perfis;
create policy "criar o seu" on public.perfis for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "mudar o seu" on public.perfis;
create policy "mudar o seu" on public.perfis for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "apagar o seu" on public.perfis;
create policy "apagar o seu" on public.perfis for delete to authenticated using (user_id = (select auth.uid()));

-- "estou online": a página chama de tempos em tempos
create or replace function public.marca_visto() returns void
language sql volatile security definer set search_path to 'public' as $$
  update public.perfis set visto = now() where user_id = (select auth.uid())
$$;
revoke execute on function public.marca_visto() from public, anon;
grant execute on function public.marca_visto() to authenticated;

revoke all on public.bloqueios from anon, authenticated;
grant select, delete on public.bloqueios to authenticated;
drop policy if exists "ver os seus" on public.bloqueios;
create policy "ver os seus" on public.bloqueios for select to authenticated using (quem = (select auth.uid()));
drop policy if exists "desbloquear" on public.bloqueios;
create policy "desbloquear" on public.bloqueios for delete to authenticated using (quem = (select auth.uid()));

-- ---------- amizades ----------
create table if not exists public.amizades (
  de uuid not null references auth.users(id) on delete cascade,
  para uuid not null references auth.users(id) on delete cascade,
  estado text not null default 'pedido' check (estado in ('pedido', 'aceito')),
  criada timestamptz not null default now(),
  aceita timestamptz,
  primary key (de, para),
  check (de <> para)
);
create index if not exists amizades_para on public.amizades (para);
alter table public.amizades enable row level security;
revoke all on public.amizades from anon, authenticated;
grant select on public.amizades to authenticated;
drop policy if exists "ver as suas" on public.amizades;
create policy "ver as suas" on public.amizades for select to authenticated
  using (de = (select auth.uid()) or para = (select auth.uid()));

-- pede amizade pelo código. Devolve: 'pedido' | 'aceito' (o outro já tinha pedido) | 'ja_amigos' | 'ja_pedido'.
create or replace function public.pedir_amizade(p_codigo text) returns text
language plpgsql volatile security definer set search_path to 'public' as $$
declare
  eu uuid := auth.uid();
  outro uuid;
begin
  if eu is null then raise exception 'Entre na sua conta.'; end if;
  select user_id into outro from public.perfis where codigo = upper(btrim(p_codigo));
  if outro is null then raise exception 'Nenhum perfil com esse código.'; end if;
  if outro = eu then raise exception 'Esse é o seu próprio código.'; end if;
  if public.ha_bloqueio(eu, outro) then raise exception 'Não dá para adicionar esse perfil.'; end if;
  if exists (select 1 from public.amizades where estado = 'aceito' and ((de = eu and para = outro) or (de = outro and para = eu))) then
    return 'ja_amigos';
  end if;
  if exists (select 1 from public.amizades where de = outro and para = eu) then
    update public.amizades set estado = 'aceito', aceita = now() where de = outro and para = eu;
    return 'aceito';
  end if;
  if exists (select 1 from public.amizades where de = eu and para = outro) then return 'ja_pedido'; end if;
  if (select count(*) from public.amizades where de = eu and estado = 'pedido') >= 30 then
    raise exception 'Você tem pedidos demais esperando resposta.';
  end if;
  insert into public.amizades (de, para) values (eu, outro);
  return 'pedido';
end
$$;

-- quem recebeu aceita (true) ou recusa (false)
create or replace function public.responder_amizade(p_de uuid, p_aceita boolean) returns void
language plpgsql volatile security definer set search_path to 'public' as $$
begin
  if p_aceita then
    update public.amizades set estado = 'aceito', aceita = now()
      where de = p_de and para = auth.uid() and estado = 'pedido';
  else
    delete from public.amizades where de = p_de and para = auth.uid() and estado = 'pedido';
  end if;
end
$$;

-- desfaz a amizade ou cancela o pedido, de qualquer lado
create or replace function public.desfazer_amizade(p_outro uuid) returns void
language sql volatile security definer set search_path to 'public' as $$
  delete from public.amizades
  where (de = auth.uid() and para = p_outro) or (de = p_outro and para = auth.uid())
$$;

-- bloquear: guarda o bloqueio e desfaz amizade e pedidos
create or replace function public.bloquear(p_outro uuid) returns void
language plpgsql volatile security definer set search_path to 'public' as $$
begin
  if auth.uid() is null or p_outro = auth.uid() then return; end if;
  insert into public.bloqueios (quem, bloqueado) values (auth.uid(), p_outro) on conflict do nothing;
  delete from public.amizades where (de = auth.uid() and para = p_outro) or (de = p_outro and para = auth.uid());
end
$$;

-- amigos e pedidos, com o perfil e se está online (visto nos últimos 3 minutos)
create or replace function public.meus_amigos()
returns table (user_id uuid, nome text, foto text, frase text, sistemas text[], papel text, codigo text,
               estado text, eu_pedi boolean, online boolean, visto timestamptz)
language sql stable security definer set search_path to 'public' as $$
  select p.user_id, p.nome, p.foto, p.frase, p.sistemas, p.papel, p.codigo, a.estado, a.de = auth.uid(),
         a.estado = 'aceito' and p.visto > now() - interval '3 minutes',
         case when a.estado = 'aceito' then p.visto end
  from public.amizades a
  join public.perfis p on p.user_id = case when a.de = auth.uid() then a.para else a.de end
  where a.de = auth.uid() or a.para = auth.uid()
$$;

do $$
declare f text;
begin
  foreach f in array array['pedir_amizade(text)', 'responder_amizade(uuid, boolean)', 'desfazer_amizade(uuid)', 'bloquear(uuid)', 'meus_amigos()'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;

-- ---------- denúncias ----------
create table if not exists public.denuncias (
  id bigint generated always as identity primary key,
  de uuid not null default auth.uid() references auth.users(id) on delete cascade,
  alvo uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('perfil', 'mensagem', 'mesa')),
  ref text check (ref is null or char_length(ref) <= 100),
  motivo text not null check (char_length(motivo) between 5 and 1000),
  estado text not null default 'nova' check (estado in ('nova', 'vista', 'resolvida')),
  criada timestamptz not null default now()
);
alter table public.denuncias enable row level security;
drop policy if exists "denunciar" on public.denuncias;
create policy "denunciar" on public.denuncias for insert to authenticated
  with check (de = (select auth.uid()) and alvo <> de and estado = 'nova');
drop policy if exists "ver as suas" on public.denuncias;
create policy "ver as suas" on public.denuncias for select to authenticated using (de = (select auth.uid()) or public.eh_dev());
drop policy if exists "dev cuida" on public.denuncias;
create policy "dev cuida" on public.denuncias for update to authenticated using (public.eh_dev()) with check (public.eh_dev());

create or replace function public.denuncias_limite() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if (select count(*) from public.denuncias where de = new.de and criada > now() - interval '1 hour') >= 10 then
    raise exception 'Muitas denúncias seguidas. Tente de novo daqui a pouco.';
  end if;
  return new;
end
$$;
drop trigger if exists denuncias_limite on public.denuncias;
create trigger denuncias_limite before insert on public.denuncias for each row execute function public.denuncias_limite();
revoke execute on function public.denuncias_limite() from public, anon, authenticated; -- só o gatilho usa

-- ---------- medalhas ----------
create table if not exists public.medalhas (
  user_id uuid not null references auth.users(id) on delete cascade,
  chave text not null check (chave ~ '^[a-z0-9_]{2,40}$'),
  dada timestamptz not null default now(),
  primary key (user_id, chave)
);
alter table public.medalhas enable row level security;
drop policy if exists "ler medalhas" on public.medalhas;
create policy "ler medalhas" on public.medalhas for select to authenticated using (true);
drop policy if exists "dev dá" on public.medalhas;
create policy "dev dá" on public.medalhas for insert to authenticated with check (public.eh_dev());
drop policy if exists "dev tira" on public.medalhas;
create policy "dev tira" on public.medalhas for delete to authenticated using (public.eh_dev());

-- todas as medalhas de alguém: as dadas pelo dev e as contadas a partir do que a pessoa fez.
-- fundador: conta criada até 23/12/2026 (decisão do dono). Os nomes e desenhos ficam na página (src/mod/hub).
create or replace function public.medalhas_de(p_user uuid) returns table (chave text, desde timestamptz)
language sql stable security definer set search_path to 'public' as $$
  with conta as (select created_at from auth.users where id = p_user),
       mesas as (select count(*) as n from public.sessoes where mestre = p_user),
       jogos as (select count(*) as n from public.sessao_membros m join public.sessoes s on s.id = m.sessao
                 where m.user_id = p_user and s.mestre <> p_user),
       fichas as (select count(*) as n from public.registros where user_id = p_user and kind = 'ficha'
                  and coalesce(data->>'deleted', '') <> 'true'),
       criacoes as (select count(*) as n from public.registros where user_id = p_user and kind = 'hb'
                    and data->>'compartilhada' = 'true' and coalesce(data->>'deleted', '') <> 'true')
  select m.chave, m.dada from public.medalhas m where m.user_id = p_user
  union all select 'dev', null from public.devs where user_id = p_user
  union all select 'fundador', (select created_at from conta)
    where (select created_at from conta) < timestamptz '2026-12-24 00:00:00-03'
  union all select k, null from mesas, lateral (values ('mestre_1', 1), ('mestre_5', 5), ('mestre_20', 20)) v(k, minimo) where mesas.n >= minimo
  union all select k, null from jogos, lateral (values ('jogador_3', 3), ('jogador_10', 10)) v(k, minimo) where jogos.n >= minimo
  union all select k, null from fichas, lateral (values ('fichas_5', 5), ('fichas_20', 20)) v(k, minimo) where fichas.n >= minimo
  union all select 'artesao', null from criacoes where criacoes.n >= 1
$$;
revoke execute on function public.medalhas_de(uuid) from public, anon;
grant execute on function public.medalhas_de(uuid) to authenticated;

commit;
