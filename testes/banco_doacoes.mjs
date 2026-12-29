// Aviso de doação ("Já doei"). Uso: node testes/banco_doacoes.mjs
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';
const B = new URL('../banco/', import.meta.url).pathname;
const banco = new PGlite();
const u = n => `00000000-0000-0000-0000-00000000000${n}`;
let falhas = 0, total = 0;
await banco.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.u',true),'')::uuid$$;
  grant usage on schema auth to anon,authenticated;alter default privileges in schema public grant all on tables to anon,authenticated;
  alter default privileges in schema public grant all on sequences to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;`);
// 1 = dono (dev) · 2, 3 e 4 = pessoas comuns
await banco.exec(`insert into auth.users values('${u(1)}','dono@forja.test'),('${u(2)}','a@x.test'),('${u(3)}','b@x.test'),('${u(4)}','c@x.test')`);
const sql = fs.readFileSync(B + '2026-12-23_sugestoes.sql', 'utf8').replace("'EMAIL_DO_DONO'", "'dono@forja.test'");
await banco.exec(sql);
await banco.exec(`create table public.medalhas(user_id uuid not null references auth.users(id), chave text not null, dada timestamptz not null default now(), primary key(user_id,chave));
  alter table public.medalhas enable row level security;create policy "ler medalhas" on public.medalhas for select to authenticated using (true)`);
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-29_doacoes.sql', 'utf8')); // pode rodar duas vezes

async function roda(quem, consulta) {
  await banco.exec(`begin;set local role ${quem ? 'authenticated' : 'anon'};select set_config('app.u','${quem ? u(quem) : ''}',true)`);
  try {
    const r = await banco.query(consulta);
    return [(r.rows.length || r.affectedRows || 0) > 0, r.rows.length ? JSON.stringify(r.rows) : r.affectedRows];
  } catch (e) {
    return [false, e.message];
  }
}
async function confere(nome, quem, consulta, espera, guarda) {
  const [ok, resultado] = await roda(quem, consulta);
  await banco.exec(guarda && ok ? 'commit' : 'rollback');
  total++;
  if (ok !== espera) falhas++;
  console.log(ok === espera ? 'ok   ' : 'FALHA', nome, '|', String(resultado).slice(0, 90));
}
const avisa = (nome, valor = 20) => `insert into doacoes(nome_banco,valor) values('${nome}',${valor}) returning id`;
const decide = (id, confirma) => `select decide_doacao(${id},${confirma})`;
const medalha = quem => `select 1 from medalhas where user_id='${u(quem)}' and chave='apoiador'`;

await confere('visitante sem conta NAO avisa', 0, avisa('Fulano'), false);
await confere('pessoa com conta avisa', 2, avisa('Ana Souza'), true, true);
await confere('o valor não é obrigatório', 3, avisa('Bruno Lima', 'null'), true, true);
await confere('NAO avisa de novo com um aviso esperando', 2, avisa('Ana Souza'), false);
await confere('NAO avisa em nome de outra pessoa', 2, `insert into doacoes(user_id,nome_banco) values('${u(3)}','Outro')`, false);
await confere('NAO avisa já confirmada', 2, `insert into doacoes(nome_banco,estado) values('Ana','confirmada')`, false);
await confere('NAO aceita nome vazio', 4, avisa('  '), false);
await confere('NAO aceita valor negativo', 4, avisa('Caio', -5), false);
await confere('cada um lê o seu', 2, `select 1 from doacoes where nome_banco='Ana Souza'`, true);
await confere('NAO lê o de outra pessoa', 2, `select 1 from doacoes where nome_banco='Bruno Lima'`, false);
await confere('visitante NAO lê', 0, 'select 1 from doacoes', false);
await confere('NAO confirma a própria', 2, decide(1, true), false);
await confere('NAO muda direto na tabela', 2, `update doacoes set estado='confirmada'`, false);
await confere('nem ganha a medalha', 2, medalha(2), false);
await confere('NAO apaga o de outra pessoa', 2, `delete from doacoes where nome_banco='Bruno Lima'`, false);
await confere('dev lê todos', 1, 'select 1 from doacoes having count(*) = 2', true);
await confere('dev NAO decide sem dizer o quê', 1, decide(1, 'null'), false);
await confere('dev confirma', 1, decide(1, true), true, true);
await confere('  e a medalha sai junto', 2, medalha(2), true);
await confere('  quem avisou vê', 2, `select 1 from doacoes where estado='confirmada' and decidida is not null`, true);
await confere('NAO confirma duas vezes', 1, decide(1, true), false);
await confere('NAO apaga depois de decidido', 2, `delete from doacoes`, false);
await confere('quem já tem a medalha pode avisar outra', 2, avisa('Ana Souza', 50), true, true);
await confere('  e confirmar de novo não dá erro', 1, `select decide_doacao(max(id),true) from doacoes where user_id='${u(2)}'`, true, true);
await confere('dev não acha o Pix', 1, `select decide_doacao(max(id),false) from doacoes where user_id='${u(3)}'`, true, true);
await confere('  e a medalha não sai', 3, medalha(3), false);
await confere('pode avisar de novo depois disso', 3, avisa('Bruno Lima'), true, true);
await confere('pode desistir enquanto espera', 3, `delete from doacoes where estado='nova'`, true, true);
for (let i = 0; i < 4; i++) {
  await roda(3, avisa('Bruno Lima'));
  await banco.exec('commit');
  await roda(1, `select decide_doacao(max(id),false) from doacoes where user_id='${u(3)}'`);
  await banco.exec('commit');
}
await confere('o 6º aviso no mesmo dia é recusado', 3, avisa('Bruno Lima'), false);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
