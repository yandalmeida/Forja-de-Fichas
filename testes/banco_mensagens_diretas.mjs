// Mensagem direta (hub, etapa 4). Uso: node testes/banco_mensagens_diretas.mjs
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
  create publication supabase_realtime;create schema realtime;create table realtime.messages(topic text,extension text,payload jsonb);`);
await banco.exec(fs.readFileSync(B + 'estrutura.sql', 'utf8'));
// 1 Yan · 2 Ana (amiga do Yan) · 3 Bia (estranha, aceita de todos) · 4 Caio (estranho, só amigos)
await banco.exec(`insert into auth.users(id,email) values('${u(1)}','dono@forja.test'),('${u(2)}','a@x'),('${u(3)}','b@x'),('${u(4)}','c@x')`);
await banco.exec(fs.readFileSync(B + '2026-12-23_sugestoes.sql', 'utf8'));
await banco.exec(fs.readFileSync(B + '2026-12-23_perfis_amigos.sql', 'utf8'));
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-23_mensagens.sql', 'utf8'));
await banco.exec(`insert into perfis(user_id,nome,msg_de) values('${u(1)}','Yan','amigos'),('${u(2)}','Ana','amigos'),('${u(3)}','Bia','todos'),('${u(4)}','Caio','amigos');
  insert into amizades(de,para,estado) values('${u(1)}','${u(2)}','aceito')`);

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
const manda = (para, texto) => `insert into mensagens(para,texto) values('${u(para)}','${texto}') returning id`;

await confere('manda para um amigo', 1, manda(2, 'Oi, Ana! Sessão sexta?'), true, true);
await confere('amigo responde', 2, manda(1, 'Bora!'), true, true);
await confere('manda para quem aceita de todos', 4, manda(3, 'Vi sua mesa aberta'), true, true);
await confere('NAO manda para estranho que só aceita de amigos', 3, manda(4, 'Oi estranho'), false);
await confere('NAO manda em nome de outra pessoa', 1, `insert into mensagens(de,para,texto) values('${u(2)}','${u(1)}','falso')`, false);
await confere('NAO manda para si mesmo', 1, manda(1, 'eu comigo'), false);
await confere('NAO manda mensagem vazia', 1, manda(2, '   '), false);
await confere('visitante sem conta NAO manda', 0, manda(2, 'oi'), false);
await confere('quem recebeu lê', 2, "select 1 from mensagens where texto='Oi, Ana! Sessão sexta?'", true);
await confere('terceiro NAO lê a conversa dos outros', 3, "select 1 from mensagens where texto='Oi, Ana! Sessão sexta?'", false);
await confere('NAO edita a mensagem', 1, "update mensagens set texto='mudei' where de=auth.uid()", false);
await confere('NAO marca como lida direto', 2, 'update mensagens set lida=now()', false);
const [conv] = await confere('conversas com não lidas', 2, "select nome,nao_lidas from minhas_conversas() where nome='Yan'", true);
total++;
if (!conv || +conv.nao_lidas !== 1) falhas++, console.log('FALHA uma não lida', JSON.stringify(conv));
else console.log('ok    uma não lida');
await confere('quem recebeu marca como lidas', 2, `select marca_lidas('${u(1)}')`, true, true);
await confere('depois de ler, zero não lidas', 2, "select 1 from minhas_conversas() where nome='Yan' and nao_lidas=0", true);
await banco.exec(`insert into mensagens(de,para,texto) values('${u(2)}','${u(1)}','nova da Ana')`);
await confere('marcar lidas de outra pessoa NAO mexe nas que eu recebi', 3, `select marca_lidas('${u(2)}')`, true, true);
await confere('a nova da Ana para o Yan continua não lida', 1, "select 1 from mensagens where texto='nova da Ana' and lida is null", true);
await confere('quem mandou apaga a sua', 2, "delete from mensagens where texto='Bora!'", true, true);
await confere('NAO apaga a do outro', 2, "delete from mensagens where texto='Oi, Ana! Sessão sexta?'", false);
await banco.exec(`insert into bloqueios(quem,bloqueado) values('${u(3)}','${u(4)}')`);
await confere('bloqueio impede mandar (mesmo com "todos")', 4, manda(3, 'Ainda aí?'), false);
await confere('e para o outro lado também', 3, manda(4, 'tchau'), false);
for (let i = 0; i < 59; i++) await roda(1, manda(2, 'msg ' + i)).then(() => banco.exec('commit'));
await confere('a 61ª mensagem em 10 minutos é recusada', 1, manda(2, 'mais uma'), false);
await confere('a tabela está no tempo real', 1, "select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='mensagens'", true);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
