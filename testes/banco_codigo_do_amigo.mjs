// Código de amizade de um amigo no perfil dele. Uso: node testes/banco_codigo_do_amigo.mjs
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';
const B = new URL('../banco/', import.meta.url).pathname;
const banco = new PGlite();
const u = n => `00000000-0000-0000-0000-00000000000${n}`;
let falhas = 0, total = 0;
await banco.exec(`create role anon;create role authenticated;create schema auth;
  create table auth.users(id uuid primary key, email text, created_at timestamptz not null default now());
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.u',true),'')::uuid$$;
  grant usage on schema auth to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated;
  alter default privileges in schema public grant all on sequences to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;
  create publication supabase_realtime;create schema realtime;create table realtime.messages(topic text,extension text,payload jsonb);
  alter table realtime.messages enable row level security;grant usage on schema realtime to anon,authenticated;grant select,insert on realtime.messages to anon,authenticated;
  create function realtime.topic() returns text language sql stable as $$select nullif(current_setting('realtime.topic',true),'')$$;`);
await banco.exec(fs.readFileSync(B + 'estrutura.sql', 'utf8'));
await banco.exec(`insert into auth.users(id,email) values('${u(1)}','dono@forja.test'),('${u(2)}','a@x'),('${u(3)}','b@x'),('${u(4)}','c@x')`);
for (const x of ['2026-12-16_seguranca', '2026-12-17_seguranca_2', '2026-12-18_ficha_privada', '2026-12-18_compartilhar'])
  await banco.exec(fs.readFileSync(B + x + '.sql', 'utf8'));
await banco.exec(fs.readFileSync(B + '2026-12-23_sugestoes.sql', 'utf8').replace("'EMAIL_DO_DONO'", "'dono@forja.test'"));
for (const x of ['2026-12-23_perfis_amigos', '2026-12-23_mensagens', '2026-12-23_mesas_publicas', '2026-12-23_hub_ajustes'])
  await banco.exec(fs.readFileSync(B + x + '.sql', 'utf8'));
// 1 Yan: amigo de 2 (Ana, pedido dele) e 4 (Caio, pedido do Caio); pedido para 3 (Bia) ainda sem resposta
await banco.exec(`insert into perfis(user_id,nome,visto) values('${u(1)}','Yan',now()),('${u(2)}','Ana',now()),
  ('${u(3)}','Bia',now() - interval '10 minutes'),('${u(4)}','Caio',now() - interval '1 hour');
  insert into amizades(de,para,estado) values('${u(1)}','${u(2)}','aceito'),('${u(4)}','${u(1)}','aceito'),('${u(1)}','${u(3)}','pedido')`);
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-23_codigo_do_amigo.sql', 'utf8'));

async function roda(quem, consulta) {
  await banco.exec(`begin;set local role ${quem ? 'authenticated' : 'anon'};select set_config('app.u','${quem ? u(quem) : ''}',true)`);
  try {
    const r = await banco.query(consulta);
    return [(r.rows.length || r.affectedRows || 0) > 0, r.rows.length ? JSON.stringify(r.rows) : r.affectedRows, r.rows];
  } catch (e) {
    return [false, e.message, []];
  }
}
async function confere(nome, quem, consulta, espera, guarda) {
  const [ok, resultado] = await roda(quem, consulta);
  await banco.exec(guarda && ok ? 'commit' : 'rollback');
  total++;
  if (ok !== espera) falhas++;
  console.log(ok === espera ? 'ok   ' : 'FALHA', nome, '|', String(resultado).slice(0, 110));
}
const codigo = (quem, de) => `select 1 where codigo_do_amigo('${u(de)}') like 'FORJA-%'`;
await confere('vê o código de quem ele adicionou', 1, codigo(1, 2), true);
await confere('vê o código de quem o adicionou', 1, codigo(1, 4), true);
await confere('o amigo também vê o dele', 2, codigo(2, 1), true);
await confere('NAO vê o código com pedido ainda sem resposta', 1, `select 1 where codigo_do_amigo('${u(3)}') is not null`, false);
await confere('NAO vê o código de quem não é amigo', 2, `select 1 where codigo_do_amigo('${u(4)}') is not null`, false);
await confere('NAO funciona sem conta', 0, `select codigo_do_amigo('${u(2)}')`, false);
await confere('os códigos continuam fora da tabela', 1, 'select codigo from perfis', false);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
