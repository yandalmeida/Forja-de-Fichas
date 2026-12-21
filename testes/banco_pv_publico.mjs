// Ficha privada: colegas recebem só o resumo de PV e CA (pvPub). Uso: node testes/banco_pv_publico.mjs
import{PGlite}from'@electric-sql/pglite';import fs from'fs';const B=new URL('../banco/',import.meta.url).pathname;
const d=new PGlite(),u=n=>`00000000-0000-0000-0000-00000000000${n}`;let f=0,n=0;
await d.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.u',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant all on sequences to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;create publication supabase_realtime;
create schema realtime;create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;grant usage on schema realtime to anon,authenticated;grant select,insert on realtime.messages to anon,authenticated;create function realtime.topic() returns text language sql stable as $$select nullif(current_setting('realtime.topic',true),'')$$;`);
await d.exec(fs.readFileSync(B+'estrutura.sql','utf8'));await d.exec(fs.readFileSync(B+'2026-12-16_seguranca.sql','utf8'));
// 1 = mestre da AAA · 2 = jogador da AAA · 3 = mestre da BBB · 4 = removido da AAA, membro da BBB
await d.exec(`insert into auth.users values('${u(1)}'),('${u(2)}'),('${u(3)}'),('${u(4)}');insert into sessoes(id,nome,mestre) values('AAA','a','${u(1)}'),('BBB','b','${u(3)}');insert into sessao_membros(sessao,user_id,ficha_id) values('AAA','${u(1)}',null),('AAA','${u(2)}','f2'),('BBB','${u(3)}',null),('BBB','${u(4)}','f4');insert into sessao_bloqueios(sessao,user_id) values('AAA','${u(4)}');
insert into registros(user_id,kind,id,data) values('${u(2)}','ficha','f2','{"nome":"Lia"}'),('${u(2)}','ficha','pub','{"nome":"Pub","compartilhada":true}');insert into sessao_tokens(id,sessao,dono,membro) values('t2','AAA','${u(2)}','${u(2)}'),('t4','AAA','${u(4)}','${u(4)}'),('b4','BBB','${u(4)}','${u(4)}'),('tm','AAA','${u(1)}',null);insert into sessao_mapa(sessao) values('AAA');insert into sessao_rolagens(sessao,user_id,label) values('AAA','${u(2)}','x');insert into sessao_chat(sessao,user_id,texto) values('AAA','${u(2)}','oi');`);
const roda=async(who,q)=>{await d.exec(`begin;set local role ${who?'authenticated':'anon'};select set_config('app.u','${who?u(who):''}',true)`);let ok,r;try{const x=await d.query(q);r=x.rows.length?JSON.stringify(x.rows):x.affectedRows;ok=(x.rows.length||x.affectedRows||0)>0}catch(e){ok=false;r=e.message}return[ok,r]};
const T=async(nm,who,q,quer,fica)=>{const[ok,r]=await roda(who,q);await d.exec(fica&&ok?'commit':'rollback');n++;if(ok!==quer)f++;console.log(ok===quer?'ok   ':'FALHA',nm,'|',String(r).slice(0,90))};
const ARQ=B+'2026-12-18_ficha_privada.sql',FI=`select 1 from jsonb_array_elements(membros_sessao('AAA')) e where e->>'user_id'='${u(2)}' and `;
await d.exec(fs.readFileSync(B+'2026-12-17_seguranca_2.sql','utf8'));
await d.exec(`insert into auth.users values('${u(5)}');insert into sessao_membros(sessao,user_id) values('AAA','${u(5)}');update registros set data='{"nome":"Lia","foto":"data:x","pv":{"atual":7},"hist":"segredo"}' where id='f2'`);
for(let i=0;i<2;i++)await d.exec(fs.readFileSync(ARQ,'utf8'));
await d.exec(`update registros set data='{"nome":"Lia","foto":"data:x","pvPub":{"a":7,"m":30,"t":0,"ca":14,"x":"vaza"},"pv":{"atual":7},"hist":"segredo"}' where id='f2'`);
await d.exec(`update sessao_membros set privada=true where sessao='AAA' and user_id='${u(2)}'`);
const P2=B+'2026-12-21_pv_publico.sql';for(let i=0;i<2;i++)await d.exec(fs.readFileSync(P2,'utf8'));
await T('colega recebe PV e CA da ficha privada',5,FI+"(e->'card'->'pv'->>'a')::int=7 and (e->'card'->'pv'->>'m')::int=30 and (e->'card'->'pv'->>'ca')::int=14",true);
await T('so os campos do resumo (nada a mais)',5,FI+"e->'card'->'pv' ? 'x'",false);
await T('o resto da ficha continua escondido',5,FI+"(e::text like '%segredo%' or e->'ficha' <> 'null'::jsonb)",false);
await T('quem nao e da mesa continua sem ver',3,FI+'true',false);
await T('mestre continua recebendo a ficha inteira',1,FI+"e->'ficha'->>'hist'='segredo'",true);
console.log('[',n-f,',',f,']');process.exit(f?1:0);
