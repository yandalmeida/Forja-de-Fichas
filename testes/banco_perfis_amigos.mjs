// Perfil, código de amizade, amigos, bloqueios, denúncias e medalhas (hub, etapa 3). Uso: node testes/banco_perfis_amigos.mjs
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
// 1 = dono (dev, conta antiga) · 2 Ana · 3 Bia · 4 Caio (conta nova, depois do corte do fundador)
await banco.exec(`insert into auth.users values('${u(1)}','dono@forja.test','2026-12-01'),('${u(2)}','ana@x.test','2026-12-20'),
  ('${u(3)}','bia@x.test','2026-12-23 20:00-03'),('${u(4)}','caio@x.test','2026-12-25')`);
await banco.exec(fs.readFileSync(B + '2026-12-23_sugestoes.sql', 'utf8').replace("'EMAIL_DO_DONO'", "'dono@forja.test'"));
for (let i = 0; i < 2; i++) await banco.exec(fs.readFileSync(B + '2026-12-23_perfis_amigos.sql', 'utf8'));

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

// perfis
for (const [n, nome] of [[1, 'Yan'], [2, 'Ana'], [3, 'Bia'], [4, 'Caio']])
  await confere('cria o próprio perfil (' + nome + ')', n, `insert into perfis(nome,sistemas,papel) values('${nome}','{dnd,cpr}','ambos') returning codigo`, true, true);
const [cod2] = await confere('código nasce sozinho no formato FORJA-XXXXXX', 2, "select codigo from perfis where user_id=auth.uid() and codigo ~ '^FORJA-[2-9A-HJKMNP-Z]{6}$'", true);
const codigo = n => `(select codigo from perfis where user_id='${u(n)}')`;
await confere('NAO cria perfil para outra pessoa', 2, `insert into perfis(user_id,nome) values('${u(3)}','x')`, false);
await confere('visitante sem conta NAO lê perfis', 0, 'select 1 from perfis', false);
await confere('lê o perfil dos outros', 2, `select nome from perfis where user_id='${u(3)}'`, true);
await confere('NAO lê a hora em que o outro esteve online', 2, `select visto from perfis where user_id='${u(3)}'`, false);
await confere('NAO troca o próprio código', 2, `update perfis set codigo='FORJA-AAAAAA' where user_id=auth.uid()`, false);
await confere('NAO mexe no perfil do outro', 2, `update perfis set nome='hackeado' where user_id='${u(3)}'`, false);
await confere('muda o próprio perfil', 2, `update perfis set frase='Mestre de terça' where user_id=auth.uid()`, true, true);
await confere('NAO aceita sistema estranho', 2, `update perfis set sistemas='{xyz}' where user_id=auth.uid()`, false);
await confere('NAO aceita foto sem https', 2, `update perfis set foto='javascript:alert(1)' where user_id=auth.uid()`, false);

// amizades
await confere('NAO cria amizade direto na tabela', 2, `insert into amizades(de,para,estado) values(auth.uid(),'${u(3)}','aceito')`, false);
const [p1] = await confere('pede amizade pelo código', 2, `select pedir_amizade(${codigo(3)}) as r`, true, true);
igual('fica como pedido', p1 && p1.r, 'pedido');
const [p2] = await confere('pedir de novo não duplica', 2, `select pedir_amizade(${codigo(3)}) as r`, true, true);
igual('responde "já pedido"', p2 && p2.r, 'ja_pedido');
await confere('código com espaço e minúscula também acha', 4, `select pedir_amizade(lower(' '||${codigo(2)}||' '))`, true, true);
await confere('NAO adiciona a si mesmo', 2, `select pedir_amizade(${codigo(2)})`, false);
await confere('código inexistente avisa', 2, "select pedir_amizade('FORJA-ZZZZZZ')", false);
await confere('quem recebeu vê o pedido', 3, `select 1 from meus_amigos() where user_id='${u(2)}' and estado='pedido' and not eu_pedi`, true);
await confere('terceiro NAO vê a amizade dos outros', 1, `select 1 from amizades where para='${u(3)}'`, false);
await confere('quem pediu tenta aceitar o próprio pedido', 2, `select responder_amizade('${u(2)}',true)`, true, true);
await confere('NAO vira amizade sem quem recebeu aceitar', 3, `select 1 from amizades where de='${u(2)}' and estado='aceito'`, false);
await confere('quem recebeu aceita', 3, `select responder_amizade('${u(2)}',true)`, true, true);
await confere('agora são amigos dos dois lados', 2, `select 1 from meus_amigos() where user_id='${u(3)}' and estado='aceito'`, true);
await confere('amigo vê se o outro está online', 2, `select 1 from meus_amigos() where user_id='${u(3)}' and online`, true);
const [p3] = await confere('quando os dois pedem, vira amizade', 2, `select pedir_amizade(${codigo(4)}) as r`, true, true);
igual('responde "aceito"', p3 && p3.r, 'aceito');
await confere('recusar apaga o pedido', 1, `select pedir_amizade(${codigo(3)})`, true, true);
await confere('Bia recusa o pedido do Yan', 3, `select responder_amizade('${u(1)}',false)`, true, true);
await confere('pedido recusado sumiu', 1, `select 1 from amizades where de=auth.uid()`, false);
await confere('desfaz a amizade', 4, `select desfazer_amizade('${u(2)}')`, true, true);
await confere('amizade desfeita some dos dois lados', 2, `select 1 from meus_amigos() where user_id='${u(4)}'`, false);

// bloqueios
await confere('NAO cria bloqueio direto na tabela', 2, `insert into bloqueios(quem,bloqueado) values(auth.uid(),'${u(4)}')`, false);
await confere('Bia bloqueia a Ana', 3, `select bloquear('${u(2)}')`, true, true);
await confere('o bloqueio desfaz a amizade', 2, `select 1 from amizades where de=auth.uid() and para='${u(3)}'`, false);
await confere('quem foi bloqueado NAO vê o perfil', 2, `select 1 from perfis where user_id='${u(3)}'`, false);
await confere('quem foi bloqueado NAO consegue pedir amizade', 2, `select pedir_amizade(${codigo(3)})`, false);
await confere('quem bloqueou continua vendo o perfil', 3, `select 1 from perfis where user_id='${u(2)}'`, true);
await confere('cada um vê só os próprios bloqueios', 2, 'select 1 from bloqueios', false);
await confere('desbloqueia', 3, `delete from bloqueios where bloqueado='${u(2)}'`, true, true);
await confere('depois de desbloquear, o perfil volta', 2, `select 1 from perfis where user_id='${u(3)}'`, true);

// denúncias
await confere('denuncia um perfil', 2, `insert into denuncias(alvo,tipo,motivo) values('${u(4)}','perfil','Nome ofensivo')`, true, true);
await confere('NAO denuncia a si mesmo', 2, `insert into denuncias(alvo,tipo,motivo) values(auth.uid(),'perfil','teste qualquer')`, false);
await confere('NAO denuncia em nome de outra pessoa', 2, `insert into denuncias(de,alvo,tipo,motivo) values('${u(3)}','${u(4)}','perfil','Nome ofensivo')`, false);
await confere('o denunciado NAO vê a denúncia', 4, 'select 1 from denuncias', false);
await confere('o dev vê', 1, 'select 1 from denuncias', true);
await confere('o dev marca como resolvida', 1, "update denuncias set estado='resolvida'", true, true);
await confere('quem denunciou NAO muda o estado', 2, "update denuncias set estado='nova'", false);

// medalhas
const chaves = async n => (await roda(n, `select chave from medalhas_de('${u(n)}') order by chave`))[2].map(x => x.chave);
await banco.exec('rollback');
igual('o dono tem "dev" e "fundador"', await chaves(1).then(c => (banco.exec('rollback'), c)), ['dev', 'fundador']);
igual('conta de 23/12 à noite ainda é fundadora', await chaves(3).then(c => (banco.exec('rollback'), c)), ['fundador']);
igual('conta de depois do corte não é fundadora', await chaves(4).then(c => (banco.exec('rollback'), c)), []);
await banco.exec(`insert into sessoes(id,nome,mestre) values('M1','a','${u(4)}');insert into registros(user_id,kind,id,data) values
  ('${u(4)}','ficha','f1','{}'),('${u(4)}','ficha','f2','{}'),('${u(4)}','ficha','f3','{}'),('${u(4)}','ficha','f4','{}'),('${u(4)}','ficha','f5','{}'),
  ('${u(4)}','ficha','f6','{"deleted":true}'),('${u(4)}','hb','h1','{"compartilhada":true}')`);
igual('conquistas contadas: mestrou 1 mesa, 5 fichas, uma criação compartilhada', await chaves(4).then(c => (banco.exec('rollback'), c)), ['artesao', 'fichas_5', 'mestre_1']);
await confere('pessoa comum NAO dá medalha', 2, `insert into medalhas(user_id,chave) values(auth.uid(),'lenda')`, false);
await confere('o dev dá medalha especial', 1, `insert into medalhas(user_id,chave) values('${u(2)}','achou_bug')`, true, true);
igual('a medalha aparece', await chaves(2).then(c => (banco.exec('rollback'), c)), ['achou_bug', 'fundador']);

console.log('[', total - falhas, ',', falhas, ']');
process.exit(falhas ? 1 : 0);
