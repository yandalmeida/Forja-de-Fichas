// Mostra quais nomes de uma pasta do app são usados fora dela (para separar a pasta em módulo). Uso:
//   node ferramentas/dependencias.js 20-mesa            resumo: quantos nomes e de onde vêm os usos
//   node ferramentas/dependencias.js 20-mesa --lista    cada nome com as pastas que o usam
// Precisa de: npm i --no-save acorn eslint-scope (os dois já vêm com o eslint do testes/lint.js)
'use strict';
const fs = require('fs'),
  path = require('path');
const acorn = require('acorn'),
  escope = require('eslint-scope');
const RAIZ = path.join(__dirname, '..');
const APP = path.join(RAIZ, 'src', 'app'),
  MOD = path.join(RAIZ, 'src', 'mod');
const alvo = process.argv[2];
const lista = process.argv.includes('--lista');
if (!alvo) {
  console.error('Uso: node ferramentas/dependencias.js <pasta de src/app, ex.: 20-mesa>');
  process.exit(1);
}
const arquivos = d => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? arquivos(path.join(d, e.name)) : [path.join(d, e.name)])).filter(a => a.endsWith('.js')).sort() : []);

// cada pasta do app é um script; cada pasta de src/mod é um módulo
const unidades = [
  ...fs.readdirSync(APP).filter(d => fs.statSync(path.join(APP, d)).isDirectory()).sort().map(d => ({ nome: d, arqs: arquivos(path.join(APP, d)), mod: false })),
  ...fs.readdirSync(MOD).filter(d => fs.statSync(path.join(MOD, d)).isDirectory()).sort().map(d => ({ nome: 'mod/' + d, arqs: arquivos(path.join(MOD, d)), mod: true }))
];
function analisa(u) {
  const texto = u.arqs.map(a => fs.readFileSync(a, 'utf8')).join('\n');
  const ast = acorn.parse(texto, { ecmaVersion: 'latest', sourceType: u.mod ? 'module' : 'script', ranges: true });
  const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: u.mod ? 'module' : 'script' });
  const g = sm.globalScope;
  // nomes declarados no topo (no script, ficam globais; no módulo, ficam no escopo do módulo)
  const topo = u.mod ? sm.scopes.find(s => s.type === 'module') : g;
  const declarados = new Set(topo.variables.filter(v => v.defs.length).map(v => v.name));
  const tipo = {};
  for (const v of topo.variables)
    if (v.defs.length) {
      const d = v.defs[0];
      const init = d.node && d.node.init;
      tipo[v.name] = d.type === 'FunctionName' ? 'função' : init && /Function/.test(init.type) ? 'função' : d.parent && d.parent.kind === 'let' ? 'let' : d.parent && d.parent.kind === 'var' ? 'var' : 'const';
    }
  // nomes usados e não resolvidos aqui (vêm de outro script)
  const usados = new Set();
  for (const s of sm.scopes) for (const r of s.through) if (!declarados.has(r.identifier.name)) usados.add(r.identifier.name);
  return { declarados, usados, tipo };
}
const dados = unidades.map(u => ({ ...u, ...analisa(u) }));
const da = dados.find(u => u.nome === alvo);
if (!da) {
  console.error('Pasta não encontrada: ' + alvo);
  process.exit(1);
}
const porNome = new Map();
for (const u of dados) {
  if (u === da) continue;
  for (const n of u.usados) if (da.declarados.has(n)) porNome.set(n, [...(porNome.get(n) || []), u.nome]);
}
const porPasta = {};
for (const [, us] of porNome) for (const u of us) porPasta[u] = (porPasta[u] || 0) + 1;
console.log(`${alvo}: ${da.declarados.size} nomes no topo; ${porNome.size} usados fora dela.`);
for (const [u, q] of Object.entries(porPasta).sort((a, b) => b[1] - a[1])) console.log(`  ${u.padEnd(22)} ${q}`);
if (lista) for (const [n, us] of [...porNome].sort()) console.log(n + ' [' + da.tipo[n] + ']  ← ' + us.join(', '));
