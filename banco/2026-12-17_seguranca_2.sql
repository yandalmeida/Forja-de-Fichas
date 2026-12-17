-- Forja de Fichas: segunda rodada de segurança. Roda inteira ou não roda (transação).
-- Não apaga nem altera dados existentes. Pode ser rodada mais de uma vez.
begin;

-- 1) Visitante sem conta não toca em nenhuma tabela. Quem tem conta perde o que o site não usa.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke truncate, references, trigger on tables from authenticated;

-- 2) Funções: só com conta. A exceção é ficha_compartilhada, que abre o link público de uma ficha.
revoke execute on function public.eh_membro(text), public.eh_mestre(text), public.entrar_sessao(text, text, text),
  public.ficha_da_sessao(text, uuid), public.membros_sessao(text), public.obj_de_jogador(text, text) from public, anon;
grant execute on function public.eh_membro(text), public.eh_mestre(text), public.entrar_sessao(text, text, text),
  public.ficha_da_sessao(text, uuid), public.membros_sessao(text), public.obj_de_jogador(text, text) to authenticated;
do $$ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

-- 3) Colunas: ninguém muda uma linha de mesa, de dono de conta ou de identificador depois de criada.
--    Sem isto, só um detalhe do Postgres impedia trocar o código da mesa na própria linha de membro e entrar em outra mesa.
revoke insert, update on public.sessao_membros from authenticated;
grant update (nick, ficha_id) on public.sessao_membros to authenticated;
revoke update on public.sessoes from authenticated;
grant update (nome, tema, fundo, tema_v) on public.sessoes to authenticated;
revoke update on public.sessao_tokens from authenticated;
grant update (dono, membro, nome, cor, img, img2, x, y, tam, oculto, dados, atualizado) on public.sessao_tokens to authenticated;
revoke update on public.sessao_objs from authenticated;
grant update (dono, oculto, dados, grande, atualizado) on public.sessao_objs to authenticated;
revoke update on public.sessao_rolagens, public.sessao_chat from authenticated;

-- 4) Regras de acesso: só para quem tem conta. O "(select auth.uid())" é a mesma conta feita uma vez por consulta.
alter policy "ler os proprios" on public.registros to authenticated using ((select auth.uid()) = user_id);
alter policy "inserir os proprios" on public.registros to authenticated with check ((select auth.uid()) = user_id);
alter policy "alterar os proprios" on public.registros to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "apagar os proprios" on public.registros to authenticated using ((select auth.uid()) = user_id);

alter policy "ver sessao" on public.sessoes to authenticated using (mestre = (select auth.uid()) or public.eh_membro(id));
alter policy "criar sessao" on public.sessoes to authenticated with check (mestre = (select auth.uid()));
alter policy "alterar sessao" on public.sessoes to authenticated using (mestre = (select auth.uid())) with check (mestre = (select auth.uid()));
alter policy "encerrar sessao" on public.sessoes to authenticated using (mestre = (select auth.uid()));

alter policy "ver membros" on public.sessao_membros to authenticated;
alter policy "alterar o meu" on public.sessao_membros to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter policy "sair ou remover" on public.sessao_membros to authenticated using (user_id = (select auth.uid()) or public.eh_mestre(sessao));

alter policy "ver rolagens" on public.sessao_rolagens to authenticated using (public.eh_membro(sessao) and (not secreta or user_id = (select auth.uid()) or public.eh_mestre(sessao)));
alter policy "rolar" on public.sessao_rolagens to authenticated with check (user_id = (select auth.uid()) and public.eh_membro(sessao));
alter policy "limpar rolagens" on public.sessao_rolagens to authenticated;

alter policy "ler chat" on public.sessao_chat to authenticated;
alter policy "escrever" on public.sessao_chat to authenticated with check (user_id = (select auth.uid()) and public.eh_membro(sessao));
alter policy "apagar chat" on public.sessao_chat to authenticated using (user_id = (select auth.uid()) or public.eh_mestre(sessao));

alter policy "ver imagens" on public.sessao_imagens to authenticated;
alter policy "enviar imagem" on public.sessao_imagens to authenticated with check (user_id = (select auth.uid()) and public.eh_membro(sessao));
alter policy "editar imagem" on public.sessao_imagens to authenticated using (user_id = (select auth.uid()) or public.eh_mestre(sessao)) with check (user_id = (select auth.uid()) or public.eh_mestre(sessao));
alter policy "apagar imagem" on public.sessao_imagens to authenticated using (user_id = (select auth.uid()) or public.eh_mestre(sessao));

alter policy "ver mapa" on public.sessao_mapa to authenticated;
alter policy "criar mapa" on public.sessao_mapa to authenticated;
alter policy "alterar mapa" on public.sessao_mapa to authenticated using (public.eh_mestre(sessao)) with check (public.eh_mestre(sessao));
alter policy "apagar mapa" on public.sessao_mapa to authenticated;

alter policy "ver tokens" on public.sessao_tokens to authenticated;
alter policy "criar token" on public.sessao_tokens to authenticated
  with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid()) and (membro is null or membro = (select auth.uid())) and not oculto));
-- quem saiu ou foi removido não mexe mais no token que deixou; e ninguém passa o token para outra pessoa
alter policy "mover token" on public.sessao_tokens to authenticated
  using (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid())))
  with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid()) and (membro is null or membro = (select auth.uid())) and not oculto));
alter policy "remover token" on public.sessao_tokens to authenticated using (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid())));

alter policy "ver objs" on public.sessao_objs to authenticated using (public.eh_membro(sessao) and (not oculto or dono = (select auth.uid()) or public.eh_mestre(sessao)));
-- os identificadores fixos (iniciativa, ajustes, som...) só valem com o código da própria mesa
alter policy "criar objs" on public.sessao_objs to authenticated
  with check ((public.eh_mestre(sessao) and (id !~ '^(ini|cfg|din|som|rel|clima)-' or id = split_part(id, '-', 1) || '-' || sessao))
    or (public.eh_membro(sessao) and dono = (select auth.uid()) and public.obj_de_jogador(id, tipo)));
alter policy "alterar objs" on public.sessao_objs to authenticated
  using (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid())))
  with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid()) and public.obj_de_jogador(id, tipo)));
alter policy "apagar objs" on public.sessao_objs to authenticated using (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = (select auth.uid())));
alter policy "mestre bloqueia" on public.sessao_bloqueios with check (public.eh_mestre(sessao) and user_id <> (select auth.uid()));

-- 5) Tamanhos máximos, com folga sobre o que o site grava hoje.
do $$
declare r record;
begin
  for r in select * from (values
    ('registros', 'registros_tam', 'octet_length(data::text) <= 4000000 and char_length(id) <= 100 and char_length(kind) <= 20'),
    ('sessoes', 'sessoes_tam', 'char_length(id) <= 20 and char_length(nome) <= 200 and octet_length(tema::text) <= 20000 and coalesce(char_length(fundo), 0) <= 4500000'),
    ('sessao_membros', 'sessao_membros_tam', 'coalesce(char_length(nick), 0) <= 60 and coalesce(char_length(ficha_id), 0) <= 100'),
    ('sessao_rolagens', 'sessao_rolagens_tam', 'coalesce(char_length(nick), 0) <= 60 and coalesce(char_length(personagem), 0) <= 1000 and coalesce(char_length(label), 0) <= 300 and coalesce(char_length(total), 0) <= 300 and coalesce(char_length(det), 0) <= 2000'),
    ('sessao_chat', 'sessao_chat_tam', 'coalesce(char_length(nick), 0) <= 60 and coalesce(char_length(personagem), 0) <= 1000'),
    ('sessao_imagens', 'sessao_imagens_tam', 'coalesce(char_length(nick), 0) <= 60 and coalesce(char_length(titulo), 0) <= 300'),
    ('sessao_mapa', 'sessao_mapa_tam', 'octet_length(grade::text) <= 20000'),
    ('sessao_tokens', 'sessao_tokens_tam', 'char_length(id) <= 100 and coalesce(char_length(nome), 0) <= 1000 and coalesce(char_length(cor), 0) <= 100 and octet_length(dados::text) <= 1000000'),
    ('sessao_objs', 'sessao_objs_tam', 'char_length(id) <= 200 and char_length(tipo) <= 20'),
    ('sessao_bloqueios', 'sessao_bloqueios_tam', 'coalesce(char_length(nick), 0) <= 60')) v(t, c, x)
  loop
    if not exists (select 1 from pg_constraint where conname = r.c) then
      execute format('alter table public.%I add constraint %I check (%s)', r.t, r.c, r.x);
    end if;
  end loop;
end $$;

-- 6) Quantidades máximas, para uma conta sozinha não encher o banco.
create or replace function public.limite_linhas() returns trigger
language plpgsql security definer set search_path to '' as $$
declare n bigint; b bigint;
begin
  if tg_table_name = 'registros' then
    -- salvar por cima do que já existe nunca é barrado
    if exists (select 1 from public.registros r where r.user_id = new.user_id and r.kind = new.kind and r.id = new.id) then return new; end if;
    select count(*), coalesce(sum(pg_column_size(r.data)), 0) into n, b from public.registros r where r.user_id = new.user_id;
    if n >= 3000 or b > 60000000 then raise exception 'Sua conta chegou ao limite de espaço. Apague fichas ou imagens que não usa.'; end if;
  elsif tg_table_name = 'sessoes' then
    select count(*) into n from public.sessoes s where s.mestre = new.mestre;
    if n >= 40 then raise exception 'Você chegou ao limite de 40 mesas. Encerre uma para criar outra.'; end if;
  elsif tg_table_name = 'sessao_membros' then
    if exists (select 1 from public.sessao_membros m where m.sessao = new.sessao and m.user_id = new.user_id) then return new; end if;
    select count(*) into n from public.sessao_membros m where m.sessao = new.sessao;
    if n >= 40 then raise exception 'Esta mesa já tem 40 pessoas.'; end if;
  elsif tg_table_name = 'sessao_imagens' then
    select count(*) into n from public.sessao_imagens i where i.sessao = new.sessao;
    if n >= 300 then raise exception 'Esta mesa chegou ao limite de 300 imagens.'; end if;
  elsif tg_table_name = 'sessao_tokens' then
    select count(*) into n from public.sessao_tokens t where t.sessao = new.sessao;
    if n >= 2000 then raise exception 'Esta mesa chegou ao limite de tokens.'; end if;
  elsif tg_table_name = 'sessao_objs' then
    select count(*) into n from public.sessao_objs o where o.sessao = new.sessao;
    if n >= 10000 then raise exception 'Esta mesa chegou ao limite de objetos no mapa.'; end if;
  end if;
  return new;
end $$;
revoke execute on function public.limite_linhas() from public, anon, authenticated;
do $$
declare t text;
begin
  foreach t in array array['registros','sessoes','sessao_membros','sessao_imagens','sessao_tokens','sessao_objs'] loop
    execute format('drop trigger if exists limite on public.%I', t);
    execute format('create trigger limite before insert on public.%I for each row execute function public.limite_linhas()', t);
  end loop;
end $$;

-- 7) Índices das ligações com contas: apagar uma conta ou listar as mesas de alguém não varre tudo.
create index if not exists sessoes_mestre on public.sessoes (mestre);
create index if not exists sessao_membros_user on public.sessao_membros (user_id);
create index if not exists sessao_rolagens_user on public.sessao_rolagens (user_id);
create index if not exists sessao_chat_user on public.sessao_chat (user_id);
create index if not exists sessao_imagens_user on public.sessao_imagens (user_id);
create index if not exists sessao_tokens_dono on public.sessao_tokens (dono);
create index if not exists sessao_objs_dono on public.sessao_objs (dono);
create index if not exists sessao_bloqueios_user on public.sessao_bloqueios (user_id);
commit;
