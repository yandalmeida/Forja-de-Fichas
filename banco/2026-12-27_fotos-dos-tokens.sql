-- A Forja: fotos dos tokens numa tabela própria (27/12/2026). Passo 1 de 2.
-- Motivo: a imagem do token (até 200 mil letras) ia dentro da linha de sessao_tokens. Cada movimento
-- mandava a linha inteira, com a foto, para todos da mesa.
-- Este arquivo cria sessao_fotos, copia as imagens e liga o tempo real da tabela. A linha do token continua
-- com a imagem, então o app antigo segue funcionando (o novo lê sessao_fotos e, se faltar, a linha do token).
-- Passo 2 (banco/2026-12-28_fotos-tira-da-linha.sql): tira a imagem da linha, depois do app novo publicado.
-- Pode ser rodado mais de uma vez. Teste: testes/banco_fotos_dos_tokens.mjs
begin;

create table if not exists public.sessao_fotos (
  id text primary key references public.sessao_tokens(id) on delete cascade,
  sessao text not null references public.sessoes(id) on delete cascade,
  img text check (img is null or char_length(img) <= 200000),
  img2 text check (img2 is null or char_length(img2) <= 200000)
);
create index if not exists sessao_fotos_sessao on public.sessao_fotos (sessao);
alter table public.sessao_fotos enable row level security;
revoke all on public.sessao_fotos from anon;

-- quem vê o token vê a foto (a mesma regra de "ver tokens")
drop policy if exists "ver fotos" on public.sessao_fotos;
create policy "ver fotos" on public.sessao_fotos for select to authenticated using (
  exists (select 1 from public.sessao_tokens t
          where t.id = sessao_fotos.id and public.eh_membro(t.sessao) and (not t.oculto or public.eh_mestre(t.sessao)))
);
-- quem pode mexer no token (o mestre, ou o dono que ainda é da mesa) grava a foto; a mesa da foto é a do token
drop policy if exists "gravar fotos" on public.sessao_fotos;
create policy "gravar fotos" on public.sessao_fotos for all to authenticated using (
  exists (select 1 from public.sessao_tokens t
          where t.id = sessao_fotos.id
            and (public.eh_mestre(t.sessao) or (public.eh_membro(t.sessao) and t.dono = (select auth.uid()))))
) with check (
  exists (select 1 from public.sessao_tokens t
          where t.id = sessao_fotos.id and t.sessao = sessao_fotos.sessao
            and (public.eh_mestre(t.sessao) or (public.eh_membro(t.sessao) and t.dono = (select auth.uid()))))
);

-- cópia das imagens que já existem (quem roda é o dono do banco, então a RLS não atrapalha)
insert into public.sessao_fotos (id, sessao, img, img2)
select id, sessao, img, img2
from public.sessao_tokens
where img is not null or img2 is not null
on conflict (id) do nothing;

-- tempo real: a mesa ouve quando alguém troca a foto (a RLS acima vale também aqui)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'sessao_fotos') then
    alter publication supabase_realtime add table public.sessao_fotos;
  end if;
end
$$;

commit;
