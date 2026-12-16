-- Forja de Fichas: segurança da mesa. Roda inteira ou não roda (transação).
-- Não apaga nem altera dados existentes. Pode ser rodada mais de uma vez.
begin;

-- 1) Canal ao vivo: só quem é da mesa escuta e envia.
drop policy if exists "mesa: ouvir" on realtime.messages;
create policy "mesa: ouvir" on realtime.messages for select to authenticated
using (extension = 'broadcast' and realtime.topic() like 'mesa-%'
  and (public.eh_membro(substr(realtime.topic(), 6)) or public.eh_mestre(substr(realtime.topic(), 6))));
drop policy if exists "mesa: enviar" on realtime.messages;
create policy "mesa: enviar" on realtime.messages for insert to authenticated
with check (extension = 'broadcast' and realtime.topic() like 'mesa-%'
  and (public.eh_membro(substr(realtime.topic(), 6)) or public.eh_mestre(substr(realtime.topic(), 6))));

-- 2) Objetos da mesa: jogador só cria e altera os tipos que são de jogador.
create or replace function public.obj_de_jogador(p_id text, p_tipo text) returns boolean
language sql immutable set search_path to '' as $$
  select p_tipo in ('ie','fimt','dano','cnd','sv','svr','sqok','area','des','nota')
     and p_id !~ '^(ini|cfg|din|som|rel|clima)-'
$$;
drop policy if exists "criar objs" on public.sessao_objs;
create policy "criar objs" on public.sessao_objs for insert
with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = auth.uid() and public.obj_de_jogador(id, tipo)));
drop policy if exists "alterar objs" on public.sessao_objs;
create policy "alterar objs" on public.sessao_objs for update
using (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = auth.uid()))
with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = auth.uid() and public.obj_de_jogador(id, tipo)));

-- 3) Quem o mestre remove não volta com o código até ser liberado.
create table if not exists public.sessao_bloqueios (
  sessao text not null references public.sessoes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nick text,
  criado timestamptz not null default now(),
  primary key (sessao, user_id)
);
alter table public.sessao_bloqueios enable row level security;
revoke all on public.sessao_bloqueios from anon, authenticated;
grant select, insert, delete on public.sessao_bloqueios to authenticated;
drop policy if exists "mestre ve bloqueios" on public.sessao_bloqueios;
create policy "mestre ve bloqueios" on public.sessao_bloqueios for select to authenticated using (public.eh_mestre(sessao));
drop policy if exists "mestre bloqueia" on public.sessao_bloqueios;
create policy "mestre bloqueia" on public.sessao_bloqueios for insert to authenticated with check (public.eh_mestre(sessao) and user_id <> auth.uid());
drop policy if exists "mestre libera" on public.sessao_bloqueios;
create policy "mestre libera" on public.sessao_bloqueios for delete to authenticated using (public.eh_mestre(sessao));

create or replace function public.entrar_sessao(p_sessao text, p_nick text, p_ficha text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare s public.sessoes%rowtype;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta primeiro'; end if;
  select * into s from sessoes where id = upper(trim(p_sessao));
  if s.id is null then raise exception 'Sessão não encontrada. Confira o código.'; end if;
  if s.mestre <> auth.uid() and exists (select 1 from sessao_bloqueios b where b.sessao = s.id and b.user_id = auth.uid()) then
    raise exception 'O mestre removeu você desta mesa. Peça a ele para liberar a sua volta.';
  end if;
  insert into sessao_membros (sessao, user_id, nick, ficha_id)
  values (s.id, auth.uid(), left(coalesce(p_nick, ''), 30), nullif(p_ficha, ''))
  on conflict (sessao, user_id) do update
    set nick = excluded.nick,
        ficha_id = coalesce(excluded.ficha_id, sessao_membros.ficha_id);
  return jsonb_build_object('id', s.id, 'nome', s.nome, 'mestre', s.mestre);
end $$;

commit;
