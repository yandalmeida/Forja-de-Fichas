// Foto do perfil visível para as outras contas (perfis.avatar). Uso: node testes/banco_foto_do_perfil.mjs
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
// 1 Yan · 2 Ana · 3 Bia (bloqueou a Ana)
await banco.exec(`insert into perfis(user_id,nome,frase) values('${u(1)}','Yan','Sou o dev'),('${u(2)}','Ana',null),('${u(3)}','Bia',null);
  insert into bloqueios(quem,bloqueado) values('${u(3)}','${u(2)}');insert into amizades(de,para,estado) values('${u(1)}','${u(2)}','aceito')`);
await banco.exec(fs.readFileSync(B + '2026-12-23_status.sql', 'utf8'));
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-27_foto-do-perfil.sql', 'utf8'));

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
  const [ok, resultado, linhas] = await roda(quem, consulta);
  await banco.exec(guarda && ok ? 'commit' : 'rollback');
  total++;
  if (ok !== espera) falhas++;
  console.log(ok === espera ? 'ok   ' : 'FALHA', nome, '|', String(resultado).slice(0, 100));
  return linhas;
}
const igual = (nome, valor, esperado) => {
  total++;
  const ok = JSON.stringify(valor) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(ok ? 'ok   ' : 'FALHA', nome, '|', JSON.stringify(valor).slice(0, 100));
};

const FOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
const grava = valor => `update perfis set avatar=${valor === null ? 'null' : `'${valor}'`} where user_id=auth.uid()`;
await confere('põe a própria foto', 1, grava(FOTO), true, true);
await confere('a Bia também', 3, grava(FOTO), true, true);
igual('outra conta vê a foto', (await confere('lê o perfil do Yan', 2, `select avatar from perfis where user_id='${u(1)}'`, true))[0]?.avatar, FOTO);
await confere('quem foi bloqueado NAO vê', 2, `select avatar from perfis where user_id='${u(3)}'`, false);
await confere('visitante sem conta NAO vê', 0, `select avatar from perfis`, false);
await confere('NAO troca a foto dos outros', 2, `update perfis set avatar='${FOTO}' where user_id='${u(1)}'`, false);
await confere('NAO aceita link', 1, grava('https://x.test/a.png'), false);
await confere('NAO aceita desenho com código (svg)', 1, grava('data:image/svg+xml;base64,PHN2Zz4='), false);
await confere('NAO aceita aspas no meio', 1, grava('data:image/png;base64,AAAA"onerror="x'), false);
await confere('NAO aceita foto enorme', 1, grava('data:image/png;base64,' + 'A'.repeat(60001)), false);
await confere('o código e o "visto" seguem fechados', 2, `select codigo from perfis`, false);
await confere('a lista de amigos continua funcionando', 2, `select nome,frase from meus_amigos()`, true);
await confere('tira a própria foto', 1, grava(null), true, true);
igual('e some para os outros', (await confere('lê de novo', 2, `select avatar from perfis where user_id='${u(1)}'`, true))[0]?.avatar, null);

console.log(`${total - falhas} ok, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
