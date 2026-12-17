-- Muda só algumas chaves de sessao_tokens.dados, sem regravar o conjunto todo.
-- Assim o mestre e um jogador podem mexer no mesmo token ao mesmo tempo sem um apagar a mudança do outro.
-- security invoker: valem as mesmas regras (RLS) de quem chama; ninguém ganha acesso novo.
create or replace function public.token_dados(p_id text, p_patch jsonb, p_tira text[] default '{}') returns void
language sql security invoker set search_path to '' as $$
  update public.sessao_tokens
     set dados = (coalesce(dados, '{}'::jsonb) || coalesce(p_patch, '{}'::jsonb)) - coalesce(p_tira, '{}'::text[]),
         atualizado = now()
   where id = p_id;
$$;
revoke all on function public.token_dados(text, jsonb, text[]) from public, anon;
grant execute on function public.token_dados(text, jsonb, text[]) to authenticated;
