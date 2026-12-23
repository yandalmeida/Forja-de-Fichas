// Mesas públicas (hub, etapa 5). Uso: node testes/banco_mesas_publicas.mjs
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
for (const x of ['2026-12-16_seguranca', '2026-12-17_seguranca_2', '2026-12-18_ficha_privada', '2026-12-18_compartilhar', '2026-12-23_sugestoes', '2026-12-23_perfis_amigos'])
  await banco.exec(fs.readFileSync(B + x + '.sql', 'utf8'));
// 1 mestre · 2 Ana · 3 Bia · 4 Caio (bloqueado pelo mestre) · 5 Duda
await banco.exec(`insert into auth.users(id,email) values('${u(1)}','m@x'),('${u(2)}','a@x'),('${u(3)}','b@x'),('${u(4)}','c@x'),('${u(5)}','d@x');
  insert into sessoes(id,nome,mestre,tema) values('PUB001','Tumba','${u(1)}','{}'),('LIV001','Watson','${u(1)}','{"sis":"cpr"}'),('PRI001','Secreta','${u(1)}','{}');
  insert into sessao_membros(sessao,user_id) values('PUB001','${u(1)}'),('LIV001','${u(1)}'),('PRI001','${u(1)}');
  insert into perfis(user_id,nome) values('${u(1)}','Mestre Yan'),('${u(2)}','Ana'),('${u(3)}','Bia'),('${u(4)}','Caio'),('${u(5)}','Duda');
  insert into bloqueios(quem,bloqueado) values('${u(1)}','${u(4)}')`);
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-23_mesas_publicas.sql', 'utf8'));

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
  console.log(ok === espera ? 'ok   ' : 'FALHA', nome, '|', String(resultado).slice(0, 110));
  return linhas;
}
const anuncio = id => `(select anuncio_id from sessoes where id='${id}')`;
const [{ a: PUB }] = (await banco.query(`select anuncio_id as a from sessoes where id='PUB001'`)).rows;
const [{ a: LIV }] = (await banco.query(`select anuncio_id as a from sessoes where id='LIV001'`)).rows;
const [{ a: PRI }] = (await banco.query(`select anuncio_id as a from sessoes where id='PRI001'`)).rows;

await confere('mesas antigas continuam privadas', 2, 'select 1 from mesas_publicas()', false);
await confere('NAO anuncia a mesa dos outros', 2, "update sessoes set publica=true where id='PUB001'", false);
await confere('o mestre anuncia por pedido, 2 vagas', 1,
  `update sessoes set publica=true,vagas=2,entrada='pedido',anuncio='{"dias":["sab"],"horario":"20h","nivel":"5","iniciantes":true}' where id='PUB001'`, true, true);
await confere('o mestre anuncia outra com entrada livre, 1 vaga', 1, "update sessoes set publica=true,vagas=1,entrada='livre' where id='LIV001'", true, true);
const vitrine = await confere('a vitrine mostra as duas públicas', 2, 'select nome,sistema,mestre_nome,vagas,jogadores,entrada from mesas_publicas()', true);
total++;
const nomes = vitrine.map(m => m.nome).sort().join();
if (nomes !== 'Tumba,Watson') falhas++, console.log('FALHA só as públicas, com o sistema', JSON.stringify(vitrine));
else console.log('ok    só as públicas, com o sistema e o nome do mestre |', JSON.stringify(vitrine).slice(0, 110));
await confere('a vitrine NAO entrega o código da mesa', 2, "select 1 from mesas_publicas() m where to_jsonb(m)::text like '%PUB001%'", false);
await confere('visitante sem conta NAO vê a vitrine', 0, 'select 1 from mesas_publicas()', false);
await confere('bloqueado pelo mestre NAO vê as mesas dele', 4, 'select 1 from mesas_publicas()', false);
await confere('bloqueado NAO pede para entrar', 4, `select pedir_mesa('${PUB}')`, false);
await confere('mesa privada NAO aceita pedido', 2, `select pedir_mesa('${PRI}')`, false);

const [p1] = await confere('pede para entrar (por pedido)', 2, `select pedir_mesa('${PUB}','Jogo há 2 anos') as r`, true, true);
total++;
if (!p1 || p1.r.estado !== 'pedido') falhas++, console.log('FALHA fica esperando', JSON.stringify(p1));
else console.log('ok    fica esperando o mestre');
await confere('ainda NAO é membro', 2, "select 1 from sessao_membros where sessao='PUB001' and user_id=auth.uid()", false);
await confere('o mestre vê o pedido com o nome e a mensagem', 1, "select 1 from pedidos_das_minhas_mesas() where nome='Ana' and mensagem='Jogo há 2 anos'", true);
await confere('outra pessoa NAO vê o pedido da Ana', 3, `select 1 from pedidos_mesa where user_id='${u(2)}'`, false);
await confere('NAO aceita o próprio pedido', 2, `select responder_pedido_mesa('PUB001','${u(2)}',true)`, false);
await confere('NAO cria pedido direto na tabela', 3, `insert into pedidos_mesa(sessao,user_id) values('PUB001','${u(3)}')`, false);
await confere('o mestre aceita', 1, `select responder_pedido_mesa('PUB001','${u(2)}',true)`, true, true);
await confere('Ana virou membro (privada, como quem entra pelo código)', 2, "select 1 from sessao_membros where sessao='PUB001' and user_id=auth.uid() and privada", true);
await confere('o pedido saiu da lista', 1, 'select 1 from pedidos_das_minhas_mesas()', false);
await confere('Bia pede', 3, `select pedir_mesa('${PUB}')`, true, true);
await confere('o mestre recusa', 1, `select responder_pedido_mesa('PUB001','${u(3)}',false)`, true, true);
await confere('recusada NAO pede de novo', 3, `select pedir_mesa('${PUB}')`, false);
await confere('Duda pede', 5, `select pedir_mesa('${PUB}')`, true, true);
await confere('Duda desiste', 5, `select desistir_mesa('${PUB}')`, true, true);
await confere('o pedido da Duda sumiu', 1, "select 1 from pedidos_das_minhas_mesas() where nome='Duda'", false);

const [l1] = await confere('entrada livre: entra na hora', 3, `select pedir_mesa('${LIV}') as r`, true, true);
total++;
if (!l1 || l1.r.estado !== 'entrou' || l1.r.id !== 'LIV001') falhas++, console.log('FALHA devolve o código para abrir', JSON.stringify(l1));
else console.log('ok    devolve o código para abrir a mesa');
await confere('mesa cheia NAO aceita mais ninguém', 5, `select pedir_mesa('${LIV}')`, false);
await confere('a vitrine mostra a vaga ocupada', 2, "select 1 from mesas_publicas() where nome='Watson' and jogadores=1 and vagas=1", true);
await confere('membro vê a própria mesa marcada', 3, "select 1 from mesas_publicas() where nome='Watson' and sou_membro", true);
await confere('o mestre tira a mesa da vitrine', 1, "update sessoes set publica=false where id='LIV001'", true, true);
await confere('saiu da vitrine', 2, "select 1 from mesas_publicas() where nome='Watson'", false);
await confere('quem já entrou continua na mesa', 3, "select 1 from sessao_membros where sessao='LIV001' and user_id=auth.uid()", true);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
