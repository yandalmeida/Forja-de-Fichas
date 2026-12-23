// Ajustes de segurança do hub (banco/2026-12-23_hub_ajustes.sql). Uso: node testes/banco_hub_ajustes.mjs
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
for (const x of ['2026-12-23_perfis_amigos', '2026-12-23_mensagens', '2026-12-23_mesas_publicas'])
  await banco.exec(fs.readFileSync(B + x + '.sql', 'utf8'));
await banco.exec(`insert into perfis(user_id,nome) values('${u(1)}','Yan'),('${u(2)}','Ana'),('${u(3)}','Bia'),('${u(4)}','Caio');
  insert into sessoes(id,nome,mestre,tema,publica,vagas,entrada) values('PUB001','Tumba','${u(1)}','{}',true,1,'pedido');
  insert into sessao_membros(sessao,user_id) values('PUB001','${u(1)}')`);
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-23_hub_ajustes.sql', 'utf8'));
const [{ a: PUB }] = (await banco.query(`select anuncio_id as a from sessoes where id='PUB001'`)).rows;
const [{ c: COD3 }] = (await banco.query(`select codigo as c from perfis where user_id='${u(3)}'`)).rows;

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

// 1. pedido não entrega o código da mesa
await confere('pede para entrar', 2, `select pedir_mesa('${PUB}')`, true, true);
await confere('quem pediu NAO lê a tabela de pedidos (nem o código da mesa)', 2, 'select sessao from pedidos_mesa', false);
await confere('o estado do pedido vem pela vitrine', 2, "select 1 from mesas_publicas() where meu_pedido='pedido'", true);
await confere('desiste pela função', 2, `select desistir_mesa('${PUB}')`, true, true);
await confere('o mestre continua vendo os pedidos pela função', 3, `select pedir_mesa('${PUB}')`, true, true);
await confere('…e o mestre vê', 1, 'select 1 from pedidos_das_minhas_mesas()', true);
// 2. códigos
await confere('NAO lista o código de amizade dos outros', 2, 'select codigo from perfis', false);
await confere('lê o próprio código por meu_codigo()', 2, "select 1 where meu_codigo() ~ '^FORJA-'", true);
await confere('continua lendo nome e frase dos perfis', 2, "select nome from perfis where nome='Bia'", true);
await confere('pedir amizade pelo código continua funcionando', 2, `select pedir_amizade('${COD3}')`, true);
await confere('pessoa comum NAO dá medalha pelo código', 2, `select dar_medalha('${COD3}','achou_bug')`, false);
await confere('o dev dá medalha pelo código', 1, `select dar_medalha('${COD3}','achou_bug') as nome`, true, true);
await confere('a medalha está lá', 3, `select 1 from medalhas_de('${u(3)}') where chave='achou_bug'`, true);
// 3. hora de envio
await confere('"criada" mandada pelo cliente é trocada pela hora do banco', 2,
  "insert into sugestoes(tipo,texto,criada) values('bug','teste de hora','2000-01-01') returning (criada > now() - interval '1 minute') as agora", true, true);
await confere('…e conta no limite', 2, "select 1 from sugestoes where texto='teste de hora' and criada > now() - interval '1 hour'", true);
// 4. formato do anúncio
await confere('NAO aceita "dias" que não é lista', 1, `update sessoes set anuncio='{"dias":"x"}' where id='PUB001'`, false);
await confere('aceita anúncio com lista de dias', 1, `update sessoes set anuncio='{"dias":["sab"],"horario":"20h"}' where id='PUB001'`, true, true);
// 6. bloqueios
await confere('ha_bloqueio NAO é chamada de fora', 2, `select ha_bloqueio('${u(3)}','${u(4)}')`, false);
await banco.exec(`insert into bloqueios(quem,bloqueado) values('${u(3)}','${u(4)}')`);
await confere('quem foi bloqueado NAO vê as medalhas de quem bloqueou', 4, `select 1 from medalhas_de('${u(3)}')`, false);
await confere('os outros continuam vendo', 2, `select 1 from medalhas_de('${u(3)}')`, true);
await confere('bloqueio continua impedindo mensagem (pode_mandar usa ha_bloqueio por dentro)', 4, `insert into mensagens(para,texto) values('${u(3)}','oi')`, false);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
