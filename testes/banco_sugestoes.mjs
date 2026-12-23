// Sugestões e relatos de bug (hub, etapa 2). Uso: node testes/banco_sugestoes.mjs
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
// 1 = dono (dev) · 2 e 3 = pessoas comuns
await banco.exec(`insert into auth.users values('${u(1)}','dono@forja.test'),('${u(2)}','a@x.test'),('${u(3)}','b@x.test')`);
const sql = fs.readFileSync(B + '2026-12-23_sugestoes.sql', 'utf8').replace("'EMAIL_DO_DONO'", "'dono@forja.test'");
for (let i = 0; i < 2; i++) await banco.exec(sql); // pode rodar duas vezes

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
const envia = (tipo, texto) => `insert into sugestoes(tipo,texto,contexto) values('${tipo}','${texto}','{"versao":"x"}') returning id`;

await confere('pessoa com conta envia sugestão', 2, envia('sugestao', 'Modo escuro no mapa'), true, true);
await confere('e relato de bug', 3, envia('bug', 'A ficha não salva'), true, true);
await confere('visitante sem conta NAO envia', 0, envia('bug', 'texto qualquer'), false);
await confere('NAO envia em nome de outra pessoa', 2, `insert into sugestoes(user_id,tipo,texto) values('${u(3)}','bug','em nome do outro')`, false);
await confere('NAO envia já marcada como feita', 2, `insert into sugestoes(tipo,texto,estado) values('bug','já feita','feita')`, false);
await confere('NAO envia com resposta pronta', 2, `insert into sugestoes(tipo,texto,resposta) values('bug','com resposta','ok')`, false);
await confere('NAO aceita tipo estranho', 2, `insert into sugestoes(tipo,texto) values('spam','texto qualquer')`, false);
await confere('NAO aceita texto vazio', 2, `insert into sugestoes(tipo,texto) values('bug','oi')`, false);
await confere('cada um lê a sua', 2, `select 1 from sugestoes where texto='Modo escuro no mapa'`, true);
await confere('NAO lê a de outra pessoa', 2, `select 1 from sugestoes where texto='A ficha não salva'`, false);
await confere('NAO responde a própria', 2, `update sugestoes set resposta='eu mesmo' where texto='Modo escuro no mapa'`, false);
await confere('NAO apaga', 2, `delete from sugestoes where texto='Modo escuro no mapa'`, false);
await confere('o dev é o dono', 1, 'select 1 where eh_dev()', true);
await confere('pessoa comum NAO é dev', 2, 'select 1 where eh_dev()', false);
await confere('NAO lê a lista de devs', 2, 'select 1 from devs', false);
await confere('NAO se põe como dev', 2, `insert into devs values('${u(2)}')`, false);
await confere('dev lê todas', 1, 'select count(*) as n from sugestoes having count(*) = 2', true);
await confere('dev responde', 1, `update sugestoes set resposta='Feito!',estado='feita',respondida=now() where texto='A ficha não salva'`, true, true);
await confere('quem enviou vê a resposta', 3, `select 1 from sugestoes where resposta='Feito!'`, true);
for (let i = 0; i < 9; i++) await roda(2, envia('sugestao', 'Ideia número ' + i)).then(() => banco.exec('commit'));
await confere('o 11º envio na mesma hora é recusado', 2, envia('sugestao', 'Mais uma ideia'), false);
await confere('outra pessoa continua enviando', 3, envia('sugestao', 'Ideia da outra pessoa'), true);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
