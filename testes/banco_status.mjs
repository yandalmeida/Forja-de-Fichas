// Status no perfil (online, ausente, invisível). Uso: node testes/banco_status.mjs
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
// 1 Yan, amigo de 2 (Ana, ativa agora), 3 (Bia, parada há 10 min) e 4 (Caio, parado há 1 h)
await banco.exec(`insert into perfis(user_id,nome,visto) values('${u(1)}','Yan',now()),('${u(2)}','Ana',now()),
  ('${u(3)}','Bia',now() - interval '10 minutes'),('${u(4)}','Caio',now() - interval '1 hour');
  insert into amizades(de,para,estado) values('${u(1)}','${u(2)}','aceito'),('${u(1)}','${u(3)}','aceito'),('${u(4)}','${u(1)}','aceito')`);
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-23_status.sql', 'utf8'));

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
const presenca = (quem, de) => `select 1 from meus_amigos() where user_id='${u(de)}' and presenca`;

await confere('quem está ativo aparece online', 1, presenca(1, 2) + "='online' and online", true);
await confere('parado há 10 minutos aparece ausente', 1, presenca(1, 3) + "='ausente'", true);
await confere('parado há 1 hora aparece offline', 1, presenca(1, 4) + "='offline'", true);
await confere('o próprio status começa online', 2, "select 1 where meu_status()='online'", true);
await confere('Ana escolhe ausente', 2, "update perfis set status='ausente' where user_id=auth.uid()", true, true);
await confere('…e aparece ausente mesmo ativa', 1, presenca(1, 2) + "='ausente' and not online", true);
await confere('Ana fica invisível', 2, "update perfis set status='invisivel' where user_id=auth.uid()", true, true);
await confere('…e aparece offline, sem "visto há"', 1, presenca(1, 2) + "='offline' and visto is null", true);
await confere('NAO aceita status estranho', 2, "update perfis set status='ocupado' where user_id=auth.uid()", false);
await confere('NAO muda o status de outra pessoa', 2, `update perfis set status='ausente' where user_id='${u(3)}'`, false);
await confere('NAO lê o status dos outros direto', 1, 'select status from perfis', false);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
