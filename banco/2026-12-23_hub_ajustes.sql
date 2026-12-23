-- A Forja: ajustes de segurança do hub, achados na revisão (rodar depois das quatro migrações do hub de 23/12/2026).
-- Pode ser rodado mais de uma vez.
-- 1. pedidos_mesa: quem pediu lia a própria linha, com o código da mesa, e podia entrar pelo código sem o mestre aceitar.
--    Agora ninguém lê a tabela direto: o estado do pedido vem em mesas_publicas(), o mestre usa pedidos_das_minhas_mesas()
--    e desistir é desistir_mesa().
-- 2. perfis: o código de amizade dos outros não é mais listável; cada um lê o seu por meu_codigo().
--    O dev dá medalha pelo código com dar_medalha().
-- 3. Os limites por hora contam pela hora do banco (quem envia não escolhe "criada").
-- 4. O anúncio da mesa tem formato conferido (objeto; "dias" é lista).
-- 5. Pedir e aceitar vaga travam a mesa enquanto contam as vagas (duas pessoas ao mesmo tempo não passam do limite).
-- 6. ha_bloqueio só é usada por dentro; medalhas_de não mostra nada de quem bloqueou quem está olhando.
begin;

-- 1
revoke all on public.pedidos_mesa from anon, authenticated;
drop policy if exists "ver" on public.pedidos_mesa;
drop policy if exists "desistir" on public.pedidos_mesa;

-- 2
revoke select on public.perfis from authenticated;
grant select (user_id, nome, foto, frase, sistemas, papel, msg_de, criado) on public.perfis to authenticated;

create or replace function public.meu_codigo() returns text
language sql stable security definer set search_path to 'public' as $$
  select codigo from public.perfis where user_id = (select auth.uid())
$$;

create or replace function public.dar_medalha(p_codigo text, p_chave text) returns text
language plpgsql volatile security definer set search_path to 'public' as $$
declare alvo uuid; nome_alvo text;
begin
  if not public.eh_dev() then raise exception 'Só o dev dá medalhas.'; end if;
  select user_id, nome into alvo, nome_alvo from public.perfis where codigo = upper(btrim(p_codigo));
  if alvo is null then raise exception 'Nenhum perfil com esse código.'; end if;
  insert into public.medalhas (user_id, chave) values (alvo, p_chave) on conflict do nothing;
  return nome_alvo;
end
$$;

-- 3
create or replace function public.sugestoes_limite() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  new.criada := now();
  if (select count(*) from public.sugestoes where user_id = new.user_id and criada > now() - interval '1 hour') >= 10 then
    raise exception 'Muitos envios seguidos. Tente de novo daqui a pouco.';
  end if;
  return new;
end
$$;
create or replace function public.denuncias_limite() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  new.criada := now();
  if (select count(*) from public.denuncias where de = new.de and criada > now() - interval '1 hour') >= 10 then
    raise exception 'Muitas denúncias seguidas. Tente de novo daqui a pouco.';
  end if;
  return new;
end
$$;
revoke execute on function public.sugestoes_limite() from public, anon, authenticated;
revoke execute on function public.denuncias_limite() from public, anon, authenticated;

-- 4
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'sessoes_anuncio_formato') then
    alter table public.sessoes add constraint sessoes_anuncio_formato check (
      jsonb_typeof(anuncio) = 'object' and jsonb_typeof(coalesce(anuncio->'dias', '[]'::jsonb)) = 'array');
  end if;
end
$$;

-- 5
create or replace function public.pedir_mesa(p_anuncio uuid, p_mensagem text default null) returns jsonb
language plpgsql volatile security definer set search_path to 'public' as $$
declare
  eu uuid := auth.uid();
  s public.sessoes%rowtype;
  antes text;
begin
  if eu is null then raise exception 'Entre na sua conta.'; end if;
  select * into s from public.sessoes where anuncio_id = p_anuncio and publica for update;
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

create or replace function public.responder_pedido_mesa(p_sessao text, p_user uuid, p_aceita boolean) returns void
language plpgsql volatile security definer set search_path to 'public' as $$
declare s public.sessoes%rowtype;
begin
  select * into s from public.sessoes where id = p_sessao for update;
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

-- 6
revoke execute on function public.ha_bloqueio(uuid, uuid) from public, anon, authenticated;

create or replace function public.medalhas_de(p_user uuid) returns table (chave text, desde timestamptz)
language sql stable security definer set search_path to 'public' as $$
  with conta as (select created_at from auth.users where id = p_user),
       mesas as (select count(*) as n from public.sessoes where mestre = p_user),
       jogos as (select count(*) as n from public.sessao_membros m join public.sessoes s on s.id = m.sessao
                 where m.user_id = p_user and s.mestre <> p_user),
       fichas as (select count(*) as n from public.registros where user_id = p_user and kind = 'ficha'
                  and coalesce(data->>'deleted', '') <> 'true'),
       criacoes as (select count(*) as n from public.registros where user_id = p_user and kind = 'hb'
                    and data->>'compartilhada' = 'true' and coalesce(data->>'deleted', '') <> 'true'),
       todas as (
         select m.chave, m.dada as desde from public.medalhas m where m.user_id = p_user
         union all select 'dev', null from public.devs where user_id = p_user
         union all select 'fundador', (select created_at from conta)
           where (select created_at from conta) < timestamptz '2026-12-24 00:00:00-03'
         union all select k, null from mesas, lateral (values ('mestre_1', 1), ('mestre_5', 5), ('mestre_20', 20)) v(k, minimo) where mesas.n >= minimo
         union all select k, null from jogos, lateral (values ('jogador_3', 3), ('jogador_10', 10)) v(k, minimo) where jogos.n >= minimo
         union all select k, null from fichas, lateral (values ('fichas_5', 5), ('fichas_20', 20)) v(k, minimo) where fichas.n >= minimo
         union all select 'artesao', null from criacoes where criacoes.n >= 1)
  select chave, desde from todas where not public.me_bloqueou(p_user)
$$;

do $$
declare f text;
begin
  foreach f in array array['meu_codigo()', 'dar_medalha(text, text)', 'medalhas_de(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;

commit;
