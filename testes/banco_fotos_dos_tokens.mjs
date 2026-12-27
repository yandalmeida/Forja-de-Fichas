// Fotos dos tokens em sessao_fotos: quem vê, quem grava, cópia das antigas e passo 2. Uso: node testes/banco_fotos_dos_tokens.mjs
import{PGlite}from'@electric-sql/pglite';import fs from'fs';const B=new URL('../banco/',import.meta.url).pathname;
const d=new PGlite(),u=n=>`00000000-0000-0000-0000-00000000000${n}`;let f=0,n=0;
await d.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.u',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant all on sequences to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;create publication supabase_realtime;
create schema realtime;create table realtime.messages(topic text,extension text,payload jsonb);alter table realtime.messages enable row level security;grant usage on schema realtime to anon,authenticated;grant select,insert on realtime.messages to anon,authenticated;create function realtime.topic() returns text language sql stable as $$select nullif(current_setting('realtime.topic',true),'')$$;`);
await d.exec(fs.readFileSync(B+'estrutura.sql','utf8'));await d.exec(fs.readFileSync(B+'2026-12-16_seguranca.sql','utf8'));await d.exec(fs.readFileSync(B+'2026-12-17_seguranca_2.sql','utf8'));
// 1 = mestre da AAA · 2 = jogador da AAA · 3 = mestre da BBB (de fora da AAA) · 4 = removido da AAA
await d.exec(`insert into auth.users values('${u(1)}'),('${u(2)}'),('${u(3)}'),('${u(4)}');insert into sessoes(id,nome,mestre) values('AAA','a','${u(1)}'),('BBB','b','${u(3)}');insert into sessao_membros(sessao,user_id,ficha_id) values('AAA','${u(1)}',null),('AAA','${u(2)}','f2'),('BBB','${u(3)}',null);insert into sessao_bloqueios(sessao,user_id) values('AAA','${u(4)}');
insert into sessao_tokens(id,sessao,dono,membro,img) values('t2','AAA','${u(2)}','${u(2)}','data:image/png;base64,AAA'),('tm','AAA','${u(1)}',null,null),('t4','AAA','${u(4)}',null,'data:image/png;base64,QQQ'),('b3','BBB','${u(3)}',null,null);insert into sessao_tokens(id,sessao,dono,oculto,img2) values('to','AAA','${u(1)}',true,'data:image/png;base64,OOO');`);
const roda=async(who,q)=>{await d.exec(`begin;set local role ${who?'authenticated':'anon'};select set_config('app.u','${who?u(who):''}',true)`);let ok,r;try{const x=await d.query(q);r=x.rows.length?JSON.stringify(x.rows):x.affectedRows;ok=(x.rows.length||x.affectedRows||0)>0}catch(e){ok=false;r=e.message}return[ok,r]};
const T=async(nm,who,q,quer,fica)=>{const[ok,r]=await roda(who,q);await d.exec(fica&&ok?'commit':'rollback');n++;if(ok!==quer)f++;console.log(ok===quer?'ok   ':'FALHA',nm,'|',String(r).slice(0,90))};
const P1=B+'2026-12-27_fotos-dos-tokens.sql';for(let i=0;i<2;i++)await d.exec(fs.readFileSync(P1,'utf8'));
const conta=async q=>+(await d.query(q)).rows[0].n;
n++;const copiadas=await conta(`select count(*)::int n from sessao_fotos`);if(copiadas!==3)f++;console.log(copiadas===3?'ok   ':'FALHA','as imagens antigas foram copiadas (3), sem repetir na segunda vez','|',copiadas);
n++;const pub=await conta(`select count(*)::int n from pg_publication_tables where pubname='supabase_realtime' and tablename='sessao_fotos'`);if(pub!==1)f++;console.log(pub===1?'ok   ':'FALHA','sessao_fotos está no tempo real','|',pub);
await T('jogador da mesa vê a foto do colega',2,`select 1 from sessao_fotos where id='t2'`,true);
await T('jogador não vê a foto de token oculto',2,`select 1 from sessao_fotos where id='to'`,false);
await T('mestre vê a foto de token oculto',1,`select 1 from sessao_fotos where id='to'`,true);
await T('quem não é da mesa não vê',3,`select 1 from sessao_fotos where id='t2'`,false);
await T('visitante sem conta não vê',0,`select 1 from sessao_fotos where id='t2'`,false);
await T('dono troca a foto do próprio token',2,`update sessao_fotos set img='data:image/png;base64,BBB' where id='t2'`,true,true);
await d.exec(`insert into sessao_tokens(id,sessao,dono) values('t2b','AAA','${u(2)}')`);
await T('dono põe foto num token próprio sem foto (upsert)',2,`insert into sessao_fotos(id,sessao,img) values('t2b','AAA','data:x') on conflict (id) do update set img=excluded.img returning 1`,true);
await T('jogador não troca a foto do token do mestre',2,`insert into sessao_fotos(id,sessao,img) values('tm','AAA','data:x') returning 1`,false);
await T('mestre troca a foto de qualquer token da mesa',1,`insert into sessao_fotos(id,sessao,img) values('tm','AAA','data:x') on conflict (id) do update set img=excluded.img returning 1`,true,true);
await T('a mesa da foto tem que ser a do token',3,`insert into sessao_fotos(id,sessao,img) values('b3','AAA','data:x') returning 1`,false);
await T('removido da mesa não grava mais',4,`update sessao_fotos set img='data:x' where id='t4' returning 1`,false);
await T('foto grande demais é recusada',1,`update sessao_fotos set img=repeat('a',200001) where id='tm' returning 1`,false);
await T('foto do tamanho máximo entra',1,`update sessao_fotos set img=repeat('a',200000) where id='tm' returning 1`,true);
await d.exec(`delete from sessao_tokens where id='t2'`);
n++;const apagada=await conta(`select count(*)::int n from sessao_fotos where id='t2'`);if(apagada)f++;console.log(!apagada?'ok   ':'FALHA','apagar o token apaga a foto','|',apagada);
// passo 2: esvazia a imagem na linha do token
const P2=B+'2026-12-28_fotos-tira-da-linha.sql';await d.exec(fs.readFileSync(P2,'utf8'));
n++;const sobra=await conta(`select count(*)::int n from sessao_tokens where img is not null or img2 is not null`);if(sobra)f++;console.log(!sobra?'ok   ':'FALHA','passo 2: a linha do token fica sem imagem','|',sobra);
n++;const ficou=await conta(`select count(*)::int n from sessao_fotos where id in ('t4','to')`);if(ficou!==2)f++;console.log(ficou===2?'ok   ':'FALHA','passo 2: as fotos continuam em sessao_fotos','|',ficou);
console.log('[',n-f,',',f,']');process.exit(f?1:0);
