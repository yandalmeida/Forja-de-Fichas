-- A Forja: fotos dos tokens numa tabela própria (27/12/2026).
-- NÃO APLICADA: precisa do ok do dono antes de rodar no Supabase.
-- Motivo: a imagem do token (até 200 mil letras) ia dentro da linha de sessao_tokens. Cada movimento
-- mandava a linha inteira, com a foto, para todos da mesa.
-- Este arquivo (passo 1): cria sessao_fotos e copia as imagens. A linha do token continua com a imagem,
-- então o app antigo segue funcionando.
-- Passo 2 (banco/2026-12-28_fotos-tira-da-linha.sql): tira a imagem da linha. Só depois que o app novo
-- estiver publicado e a mesa não gravar mais imagem em sessao_tokens.
-- Pode ser rodado mais de uma vez.
begin;

create table if not exists public.sessao_fotos (
  id text primary key references public.sessao_tokens(id) on delete cascade,
  sessao text not null references public.sessoes(id) on delete cascade,
  img text check (img is null or char_length(img) <= 200000),
  img2 text check (img2 is null or char_length(img2) <= 200000)
);
create index if not exists sessao_fotos_sessao on public.sessao_fotos (sessao);
alter table public.sessao_fotos enable row level security;

-- quem vê o token vê a foto; quem pode mover o token (dono ou mestre) grava a foto
drop policy if exists "ver fotos" on public.sessao_fotos;
create policy "ver fotos" on public.sessao_fotos for select using (
  exists (select 1 from public.sessao_tokens t
          where t.id = sessao_fotos.id and public.eh_membro(t.sessao) and (not t.oculto or public.eh_mestre(t.sessao)))
);
drop policy if exists "gravar fotos" on public.sessao_fotos;
create policy "gravar fotos" on public.sessao_fotos for all using (
  exists (select 1 from public.sessao_tokens t
          where t.id = sessao_fotos.id and (public.eh_mestre(t.sessao) or t.dono = auth.uid()))
) with check (
  exists (select 1 from public.sessao_tokens t
          where t.id = sessao_fotos.id and (public.eh_mestre(t.sessao) or t.dono = auth.uid()))
);

-- cópia das imagens que já existem (quem roda é o dono do banco, então a RLS não atrapalha)
insert into public.sessao_fotos (id, sessao, img, img2)
select id, sessao, img, img2
from public.sessao_tokens
where img is not null or img2 is not null
on conflict (id) do nothing;

commit;
