// Ataque e defesa de Cyberpunk na mesa (cpa/cpd). Uso: node testes/banco_objs_cyberpunk.mjs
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
for(const x of['2026-12-17_seguranca_2','2026-12-18_ficha_privada','2026-12-19_mensagem_privada'])await d.exec(fs.readFileSync(B+x+'.sql','utf8'));
const O=(who,id,tipo)=>`insert into sessao_objs(id,sessao,tipo,dono,dados) values('${id}','AAA','${tipo}','${u(who)}','{}') returning id`;
await T('antes: jogador nao cria ataque de Cyberpunk',2,O(2,'cpa1','cpa'),false);
for(let i=0;i<2;i++)await d.exec(fs.readFileSync(B+'2026-12-21_objs_cyberpunk.sql','utf8'));
await T('jogador cria ataque de Cyberpunk',2,O(2,'cpa1','cpa'),true,true);
await T('jogador cria a propria defesa',2,O(2,'cpd-cpa9-d','cpd'),true,true);
await T('jogador altera o proprio ataque',2,"update sessao_objs set dados='{\"res\":1}' where id='cpa1' returning id",true);
await T('outro jogador nao altera o ataque alheio',5,"update sessao_objs set dados='{}' where id='cpa1' returning id",false);
await T('jogador continua sem criar tipo de mestre',2,O(2,'x1','tok'),false);
await T('jogador continua sem criar objeto ini-',2,O(2,'ini-AAA','cpa'),false);
await T('tipos antigos seguem valendo',2,O(2,'d1','dano'),true);
await T('quem esta fora da sessao nao cria',3,O(3,'cpa2','cpa'),false);
await T('mestre cria qualquer tipo',1,O(1,'cpa3','cpa'),true);
console.log(`${n-f}/${n} ok`);if(f)process.exit(1);
