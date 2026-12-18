-- Forja de Fichas: cópia da estrutura do banco (Supabase), lida em 16/12/2026.
-- Serve de referência e para recriar o banco do zero. Não contém dados de ninguém.
-- NÃO rode no projeto que já está em uso: as tabelas e regras já existem lá.
-- Para recriar do zero, rode este arquivo e depois, em ordem, 2026-12-16_seguranca.sql, 2026-12-17_seguranca_2.sql, 2026-12-18_ficha_privada.sql e 2026-12-18_compartilhar.sql.
-- Todos já foram aplicados no projeto em uso.

-- ---------- tabelas ----------
create table public.registros (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);
create table public.sessoes (
  id text primary key,
  nome text not null,
  mestre uuid not null default auth.uid() references auth.users(id) on delete cascade,
  criada timestamptz not null default now(),
  tema jsonb not null default '{}'::jsonb,
  fundo text,
  tema_v bigint not null default 0
);
create table public.sessao_membros (
  sessao text not null references public.sessoes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text,
  ficha_id text,
  entrou timestamptz not null default now(),
  primary key (sessao, user_id)
);
create table public.sessao_rolagens (
  id bigserial primary key,
  sessao text not null references public.sessoes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text, personagem text, label text, total text, det text,
  nat smallint,
  secreta boolean not null default false,
  criada timestamptz not null default now()
);
create table public.sessao_chat (
  id bigserial primary key,
  sessao text not null references public.sessoes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text, personagem text,
  texto text not null check (char_length(texto) between 1 and 1000),
  criada timestamptz not null default now()
);
create table public.sessao_imagens (
  id bigserial primary key,
  sessao text not null references public.sessoes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text,
  legenda text check (legenda is null or char_length(legenda) <= 300),
  mini text not null check (char_length(mini) <= 200000),
  img text not null check (char_length(img) <= 2500000),
  criada timestamptz not null default now(),
  titulo text
);
create table public.sessao_mapa (
  sessao text primary key references public.sessoes(id) on delete cascade,
  img text check (img is null or char_length(img) <= 3500000),
  w integer not null default 1500,
  h integer not null default 1050,
  grade jsonb not null default '{"m": 1.5, "on": true, "ox": 0, "oy": 0, "cel": 70, "cor": "escura"}'::jsonb,
  v bigint not null default 0,
  iv bigint not null default 0,
  fog text check (fog is null or char_length(fog) <= 200000)
);
create table public.sessao_tokens (
  id text primary key,
  sessao text not null references public.sessoes(id) on delete cascade,
  dono uuid references auth.users(id) on delete set null,
  membro uuid,
  nome text, cor text,
  img text check (img is null or char_length(img) <= 200000),
  x double precision not null default 0,
  y double precision not null default 0,
  tam real not null default 1,
  oculto boolean not null default false,
  atualizado timestamptz not null default now(),
  dados jsonb not null default '{}'::jsonb,
  img2 text check (img2 is null or char_length(img2) <= 200000)
);
create table public.sessao_objs (
  id text primary key,
  sessao text not null references public.sessoes(id) on delete cascade,
  tipo text not null,
  dono uuid default auth.uid() references auth.users(id) on delete set null,
  oculto boolean not null default false,
  dados jsonb not null default '{}'::jsonb check (char_length(dados::text) <= 600000),
  atualizado timestamptz not null default now(),
  grande text check (grande is null or char_length(grande) <= 4500000)
);
create index sessao_rolagens_sessao_id on public.sessao_rolagens (sessao, id);
create index sessao_chat_sessao_id on public.sessao_chat (sessao, id);
create index sessao_imagens_sessao_id on public.sessao_imagens (sessao, id);
create index sessao_tokens_sessao on public.sessao_tokens (sessao);
create index sessao_objs_sessao on public.sessao_objs (sessao, tipo);

-- ---------- funções ----------
create or replace function public.eh_membro(p_sessao text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from sessao_membros where sessao = p_sessao and user_id = auth.uid())
$$;
create or replace function public.eh_mestre(p_sessao text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from sessoes where id = p_sessao and mestre = auth.uid())
$$;
create or replace function public.entrar_sessao(p_sessao text, p_nick text, p_ficha text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare s public.sessoes%rowtype;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta primeiro'; end if;
  select * into s from sessoes where id = upper(trim(p_sessao));
  if s.id is null then raise exception 'Sessão não encontrada. Confira o código.'; end if;
  insert into sessao_membros (sessao, user_id, nick, ficha_id)
  values (s.id, auth.uid(), left(coalesce(p_nick, ''), 30), nullif(p_ficha, ''))
  on conflict (sessao, user_id) do update
    set nick = excluded.nick,
        ficha_id = coalesce(excluded.ficha_id, sessao_membros.ficha_id);
  return jsonb_build_object('id', s.id, 'nome', s.nome, 'mestre', s.mestre);
end $$;
create or replace function public.ficha_compartilhada(p_user uuid, p_id text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select data from public.registros
  where user_id = p_user and kind = 'ficha' and id = p_id
    and coalesce((data->>'compartilhada')::boolean, false)
  limit 1
$$;
create or replace function public.ficha_da_sessao(p_sessao text, p_user uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select r.data from sessao_membros m
  join registros r on r.user_id = m.user_id and r.kind = 'ficha' and r.id = m.ficha_id
  where m.sessao = p_sessao and m.user_id = p_user and public.eh_membro(p_sessao)
  limit 1
$$;
create or replace function public.membros_sessao(p_sessao text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'user_id', m.user_id, 'nick', m.nick, 'ficha_id', m.ficha_id,
           'ficha', (select r.data from registros r
                     where r.user_id = m.user_id and r.kind = 'ficha' and r.id = m.ficha_id))
         order by m.entrou), '[]'::jsonb)
  from sessao_membros m
  where m.sessao = p_sessao and public.eh_membro(p_sessao)
$$;
-- O projeto também tem public.rls_auto_enable(), função que liga o RLS em tabelas novas; não é usada pelo app.

-- ---------- regras de acesso (RLS) ----------
alter table public.registros enable row level security;
alter table public.sessoes enable row level security;
alter table public.sessao_membros enable row level security;
alter table public.sessao_rolagens enable row level security;
alter table public.sessao_chat enable row level security;
alter table public.sessao_imagens enable row level security;
alter table public.sessao_mapa enable row level security;
alter table public.sessao_tokens enable row level security;
alter table public.sessao_objs enable row level security;

create policy "ler os proprios" on public.registros for select using (auth.uid() = user_id);
create policy "inserir os proprios" on public.registros for insert with check (auth.uid() = user_id);
create policy "alterar os proprios" on public.registros for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "apagar os proprios" on public.registros for delete using (auth.uid() = user_id);

create policy "ver sessao" on public.sessoes for select using (mestre = auth.uid() or public.eh_membro(id));
create policy "criar sessao" on public.sessoes for insert with check (mestre = auth.uid());
create policy "alterar sessao" on public.sessoes for update using (mestre = auth.uid());
create policy "encerrar sessao" on public.sessoes for delete using (mestre = auth.uid());

create policy "ver membros" on public.sessao_membros for select using (public.eh_membro(sessao) or public.eh_mestre(sessao));
create policy "alterar o meu" on public.sessao_membros for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "sair ou remover" on public.sessao_membros for delete using (user_id = auth.uid() or public.eh_mestre(sessao));

create policy "ver rolagens" on public.sessao_rolagens for select using (public.eh_membro(sessao) and (not secreta or user_id = auth.uid() or public.eh_mestre(sessao)));
create policy "rolar" on public.sessao_rolagens for insert with check (user_id = auth.uid() and public.eh_membro(sessao));
create policy "limpar rolagens" on public.sessao_rolagens for delete using (public.eh_mestre(sessao));

create policy "ler chat" on public.sessao_chat for select using (public.eh_membro(sessao));
create policy "escrever" on public.sessao_chat for insert with check (user_id = auth.uid() and public.eh_membro(sessao));
create policy "apagar chat" on public.sessao_chat for delete using (user_id = auth.uid() or public.eh_mestre(sessao));

create policy "ver imagens" on public.sessao_imagens for select using (public.eh_membro(sessao));
create policy "enviar imagem" on public.sessao_imagens for insert with check (user_id = auth.uid() and public.eh_membro(sessao));
create policy "editar imagem" on public.sessao_imagens for update using (user_id = auth.uid() or public.eh_mestre(sessao)) with check (user_id = auth.uid() or public.eh_mestre(sessao));
create policy "apagar imagem" on public.sessao_imagens for delete using (user_id = auth.uid() or public.eh_mestre(sessao));

create policy "ver mapa" on public.sessao_mapa for select using (public.eh_membro(sessao));
create policy "criar mapa" on public.sessao_mapa for insert with check (public.eh_mestre(sessao));
create policy "alterar mapa" on public.sessao_mapa for update using (public.eh_mestre(sessao));
create policy "apagar mapa" on public.sessao_mapa for delete using (public.eh_mestre(sessao));

create policy "ver tokens" on public.sessao_tokens for select using (public.eh_membro(sessao) and (not oculto or public.eh_mestre(sessao)));
create policy "criar token" on public.sessao_tokens for insert with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = auth.uid() and (membro is null or membro = auth.uid()) and not oculto));
create policy "mover token" on public.sessao_tokens for update using (public.eh_mestre(sessao) or dono = auth.uid()) with check (public.eh_mestre(sessao) or (dono = auth.uid() and not oculto));
create policy "remover token" on public.sessao_tokens for delete using (public.eh_mestre(sessao) or dono = auth.uid());

create policy "ver objs" on public.sessao_objs for select using (public.eh_membro(sessao) and (not oculto or dono = auth.uid() or public.eh_mestre(sessao)));
create policy "criar objs" on public.sessao_objs for insert with check (public.eh_mestre(sessao) or (public.eh_membro(sessao) and dono = auth.uid()));
create policy "alterar objs" on public.sessao_objs for update using (public.eh_mestre(sessao) or dono = auth.uid()) with check (public.eh_mestre(sessao) or dono = auth.uid());
create policy "apagar objs" on public.sessao_objs for delete using (public.eh_mestre(sessao) or dono = auth.uid());

-- ---------- permissões e tempo real ----------
-- Quem está logado só altera título e legenda das imagens.
revoke update on public.sessao_imagens from authenticated;
grant update (titulo, legenda) on public.sessao_imagens to authenticated;
-- Visitantes sem conta não leem fichas direto da tabela.
revoke select on public.registros from anon;
alter publication supabase_realtime add table public.sessao_tokens, public.sessao_objs;

-- Grava só as chaves mudadas de um token (ver banco/2026-12-16_token_dados.sql)
create or replace function public.token_dados(p_id text, p_patch jsonb, p_tira text[] default '{}') returns void
language sql security invoker set search_path to '' as $$
  update public.sessao_tokens
     set dados = (coalesce(dados, '{}'::jsonb) || coalesce(p_patch, '{}'::jsonb)) - coalesce(p_tira, '{}'::text[]),
         atualizado = now()
   where id = p_id;
$$;
revoke all on function public.token_dados(text, jsonb, text[]) from public, anon;
grant execute on function public.token_dados(text, jsonb, text[]) to authenticated;
