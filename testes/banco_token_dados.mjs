import {PGlite} from '@electric-sql/pglite';import fs from 'fs';
const d=new PGlite();const R=new URL('../banco/',import.meta.url).pathname;
await d.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.u',true),'')::uuid$$;grant usage on schema auth,public to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;
create table public.sessoes(id text primary key,mestre uuid);create table public.sessao_membros(sessao text,user_id uuid);
create function public.eh_mestre(s text) returns boolean language sql stable security definer as $$select exists(select 1 from public.sessoes where id=s and mestre=auth.uid())$$;create function public.eh_membro(s text) returns boolean language sql stable security definer as $$select public.eh_mestre(s) or exists(select 1 from public.sessao_membros where sessao=s and user_id=auth.uid())$$;
create table public.sessao_tokens(id text primary key,sessao text,dono uuid,membro uuid,oculto boolean not null default false,atualizado timestamptz not null default now(),dados jsonb not null default '{}');alter table public.sessao_tokens enable row level security;grant select,insert,update,delete on public.sessao_tokens to authenticated;`);
const pol=fs.readFileSync(R+'estrutura.sql','utf8').split('\n').filter(l=>/^create policy .* on public\.sessao_tokens/.test(l)).join('\n');await d.exec(pol);
await d.exec(fs.readFileSync(R+'2026-12-16_token_dados.sql','utf8'));
const G='00000000-0000-0000-0000-000000000001',A='00000000-0000-0000-0000-000000000002',X='00000000-0000-0000-0000-000000000003';
await d.exec(`insert into auth.users values('${G}'),('${A}'),('${X}');insert into sessoes values('S','${G}');insert into sessao_membros values('S','${A}');insert into sessao_tokens(id,sessao,dono,dados) values('t','S','${A}','{"hp":5,"eco":1}'),('m','S','${G}','{"hp":9}')`);
const q=async(u,role,sql,p)=>{await d.exec(`set role ${role};select set_config('app.u','${u}',false)`);let r;try{r=await d.query(sql,p);r='ok'}catch(e){r='ERRO '+e.message}await d.exec('reset role');return r};
const v=async i=>JSON.stringify((await d.query('select dados from sessao_tokens where id=$1',[i])).rows[0].dados);const F='select public.token_dados($1,$2,$3)';let ok=0,f=0;const t=(n,c,x)=>{c?ok++:f++;console.log(c?'ok   ':'FALHA',n,c?'':x)};
await q(A,'authenticated',F,['t','{"eco":2}',[]]);await q(G,'authenticated',F,['t','{"efs":[1]}',[]]);t('dono e mestre somam',await v('t')==='{"hp":5,"eco":2,"efs":[1]}',await v('t'));
await q(G,'authenticated',F,['t','{}',['efs','eco']]);t('tira chaves',await v('t')==='{"hp":5}',await v('t'));
await q(A,'authenticated',F,['m','{"hp":0}',[]]);t('jogador nao mexe em token do mestre',await v('m')==='{"hp":9}',await v('m'));
await q(X,'authenticated',F,['t','{"hp":0}',[]]);t('estranho nao mexe',await v('t')==='{"hp":5}',await v('t'));
const r=await q('','anon',F,['t','{"hp":0}',[]]);t('sem login: negado',/permission denied/.test(r),r);
t('sem lista de tirar',(await q(A,'authenticated','select public.token_dados($1,$2)',['t','{"a":1}']))==='ok'&&await v('t')==='{"a":1,"hp":5}',await v('t'));console.log([ok,f]);
process.exit(f?1:0)
