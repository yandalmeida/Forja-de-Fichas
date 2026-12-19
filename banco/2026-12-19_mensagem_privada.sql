-- A Forja: mensagem privada no chat da sessão.
-- Só acrescenta uma coluna vazia e aperta a leitura: mensagem com destinatário só aparece para quem mandou e para quem recebeu.
-- As mensagens que já existem continuam públicas. Pode ser rodado mais de uma vez.
begin;
-- se a conta de quem recebe for apagada, a mensagem some junto; ela nunca vira pública
alter table public.sessao_chat add column if not exists para uuid references auth.users(id) on delete cascade;
create index if not exists sessao_chat_para on public.sessao_chat (para) where para is not null;
alter policy "ler chat" on public.sessao_chat to authenticated
  using (public.eh_membro(sessao) and (para is null or user_id = (select auth.uid()) or para = (select auth.uid())));
alter policy "escrever" on public.sessao_chat to authenticated
  with check (user_id = (select auth.uid()) and public.eh_membro(sessao)
    and (para is null or (para <> user_id and exists (select 1 from public.sessao_membros m where m.sessao = sessao_chat.sessao and m.user_id = sessao_chat.para))));
commit;
