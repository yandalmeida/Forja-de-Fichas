// Renomeia nomes globais do código (funções, constantes, variáveis do topo dos arquivos) no site inteiro, sem tocar em textos,
// propriedades nem em variáveis locais que por acaso tenham o mesmo nome: quem diz o que é global é a análise de escopo.
// Uso: node ferramentas/renomear.js mapa.json [--so-conferir]      mapa.json: {"nomeVelho": "nomeNovo", ...}
// Muda src/app, src/mod e os testes (nos .py, só dentro dos textos, onde fica o código mandado para a página).
// Nome exportado que alguém usa como propriedade (modulo.nome) muda também ali. Para antes de mexer em qualquer coisa se: o nome
// novo já existe, o velho é de dois módulos diferentes, ou também é chave de algum objeto. Depois rode: npx prettier, node ferramentas/mesmo-codigo.js origin/main mapa.json,
// node testes/lint.js, node testes/ordem.js e python ferramentas/compara-telas.py. Anote os nomes em docs/nomes-antigos.md.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const walk = require('acorn-walk');
const escopo = require('eslint-scope');
const { lerJs } = require('./ler-js');

const ler = fonte => lerJs(fonte, { ranges: true });
const RAIZ = path.join(__dirname, '..');
const tem = (mapa, nome) => Object.hasOwn(mapa, nome);
const ehPonte = caminho => /\d-ponte\.js$/.test(caminho);

function arquivosJs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return arquivosJs(p);
    return e.name.endsWith('.js') ? [p] : [];
  });
}

/* nomes exportados por módulo que o resto do site usa como propriedade (modulo.nome): neles, a propriedade também muda */
let propriedades = new Set();
const DO_NAVEGADOR = /^[A-Z][a-z]/; // Math.PI, Object.keys...

/* os identificadores que apontam para o topo de um arquivo (deste ou de outro): [{ nome, inicio, fim }] */
function identificadoresGlobais(ast) {
  const gerente = escopo.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
  const doTopo = variavel => !variavel || variavel.scope.type === 'global' || variavel.scope.type === 'module';
  const achados = new Map();
  const guarda = no => achados.set(no.range[0], { nome: no.name, inicio: no.range[0], fim: no.range[1] });
  for (const e of gerente.scopes) {
    for (const r of e.references) if (doTopo(r.resolved)) guarda(r.identifier);
    if (e.type === 'global' || e.type === 'module') for (const v of e.variables) v.identifiers.forEach(guarda);
  }
  return achados;
}

/* devolve o código novo e quantas trocas foram feitas */
function renomearCodigo(fonte, mapa, ponte = false) {
  const ast = ler(fonte);
  const globais = identificadoresGlobais(ast);
  const trocas = new Map();
  const troca = (inicio, fim, texto) => trocas.set(inicio, [inicio, fim, texto]);
  for (const g of globais.values()) if (tem(mapa, g.nome)) troca(g.inicio, g.fim, mapa[g.nome]);

  const semChave = new Set(); // { nome } em que a chave também muda: listas de export e o que a ponte põe no window
  walk.full(ast, no => {
    if (no.type === 'UnaryExpression' && no.operator === 'void' && no.argument.type === 'ObjectExpression') semChave.add(no.argument);
    if (ponte && no.type === 'CallExpression' && no.arguments[0] && no.arguments[0].name === 'window' && no.arguments[1]) semChave.add(no.arguments[1]);
  });
  walk.full(ast, no => {
    if (no.type === 'ObjectExpression' || no.type === 'ObjectPattern') {
      for (const p of no.properties) {
        if (!p.shorthand || !trocas.has(p.start) || semChave.has(no) || propriedades.has(p.key.name)) continue;
        troca(p.key.start, p.key.end, p.key.name + ': ' + mapa[p.key.name]);
      }
    }
    if (no.type !== 'MemberExpression' || no.computed || !tem(mapa, no.property.name)) return;
    if (no.object.name === 'window' || (propriedades.has(no.property.name) && !DO_NAVEGADOR.test(no.object.name))) {
      troca(no.property.start, no.property.end, mapa[no.property.name]);
    }
  });
  if (ponte) trocaTextosDaPonte(ast, mapa, troca);
  trocaCodigoEmTexto(ast, fonte, mapa, troca);

  let novo = fonte;
  for (const [inicio, fim, texto] of [...trocas.values()].sort((a, b) => b[0] - a[0])) novo = novo.slice(0, inicio) + texto + novo.slice(fim);
  return { novo: trocaNosComentarios(novo, mapa), quantas: trocas.size };
}

/* nos testes, código dentro de código: window.__ev(`...`) */
function trocaCodigoEmTexto(ast, fonte, mapa, troca) {
  walk.full(ast, no => {
    const texto = no.type === 'CallExpression' && no.callee.property && no.callee.property.name === '__ev' && no.arguments[0];
    if (!texto || !(texto.type === 'Literal' || (texto.type === 'TemplateLiteral' && !texto.expressions.length))) return;
    troca(texto.start + 1, texto.end - 1, renomearCodigo(fonte.slice(texto.start + 1, texto.end - 1), mapa).novo);
  });
}

/* a ponte cita as funções em textos: mesaChama('nome', a), new Set(['nome']), defineProperty(window, 'nome'). A lista de ações
   (for (const a of [...])) fica como está: são nomes de botões */
function trocaTextosDaPonte(ast, mapa, troca) {
  const deAcoes = new Set();
  walk.full(ast, no => {
    if (no.type === 'ForOfStatement' && no.right.type === 'ArrayExpression') no.right.elements.forEach(e => deAcoes.add(e));
  });
  walk.full(ast, no => {
    if (no.type !== 'Literal' || typeof no.value !== 'string' || !tem(mapa, no.value) || deAcoes.has(no)) return;
    troca(no.start + 1, no.end - 1, mapa[no.value]);
  });
}

/* nos comentários só mudam nomes que não se confundem com palavras (MP, cbOn; não base ou modo) */
const pareceCodigo = nome => /[a-z][A-Z]|^[A-Z][A-Z0-9_]+$|_/.test(nome) && nome.length > 1;
function trocaNosComentarios(fonte, mapa) {
  const comentarios = [];
  lerJs(fonte, { onComment: (_bloco, _texto, inicio, fim) => comentarios.push([inicio, fim]) });
  for (const [inicio, fim] of comentarios.reverse()) {
    const texto = fonte.slice(inicio, fim);
    const exportados = /^\/\* exported /.test(texto);
    const novo = texto.replace(/(?<![\w$.])[A-Za-z_$][\w$]*/g, nome => (tem(mapa, nome) && (exportados || pareceCodigo(nome)) ? mapa[nome] : nome));
    fonte = fonte.slice(0, inicio) + novo + fonte.slice(fim);
  }
  return fonte;
}

/* a que parte do site um arquivo pertence: o aplicativo é uma só; cada módulo tem os seus próprios nomes */
function parteDe(caminho) {
  const pedacos = path.relative(path.join(RAIZ, 'src'), caminho).split(path.sep);
  return pedacos[0] === 'app' ? 'app' : 'mod/' + pedacos[1];
}

function procuraProblemas(js, mapa) {
  const problemas = [];
  const novos = Object.values(mapa);
  const repetidos = novos.filter((n, i) => novos.indexOf(n) !== i);
  if (repetidos.length) problemas.push('dois nomes viram o mesmo: ' + repetidos.join(', '));
  const donos = {};
  const testes = fs
    .readdirSync(path.join(RAIZ, 'testes'))
    .map(n => path.join(RAIZ, 'testes', n))
    .filter(a => a.endsWith('.py'));
  for (const arq of js) {
    const fonte = fs.readFileSync(arq, 'utf8');
    const onde = path.relative(RAIZ, arq);
    const palavras = new Set(fonte.match(/[A-Za-z_$][\w$]*/g));
    if (![...novos, ...Object.keys(mapa)].some(nome => palavras.has(nome))) continue;
    const gerente = escopo.analyze(ler(fonte), { ecmaVersion: 2022, sourceType: 'module' });
    const usados = new Set(gerente.scopes.flatMap(e => [...e.variables.map(v => v.name), ...e.references.map(r => r.identifier.name)]));
    for (const novo of novos) if (usados.has(novo)) problemas.push(`${novo}: já existe (${onde})`);
    if (!ehPonte(arq)) {
      for (const e of gerente.scopes.filter(x => x.type === 'module')) {
        for (const v of e.variables) if (tem(mapa, v.name)) (donos[v.name] = donos[v.name] || new Set()).add(parteDe(arq));
      }
    }
    for (const lista of fonte.match(/^export \{[^}]*\}/gm) || []) {
      for (const nome of lista.match(/[A-Za-z_$][\w$]*/g)) {
        if (!tem(mapa, nome)) continue;
        const usado = [...js, ...testes].some(a => new RegExp('(?<!window)\\.' + nome.replace(/\$/g, '\\$') + '(?![\\w$])').test(fs.readFileSync(a, 'utf8')));
        if (usado) propriedades.add(nome);
      }
    }
  }
  for (const nome of propriedades) {
    const chave = new RegExp('(?<![\\w$?] )(?<![\\w$.])' + nome.replace(/\$/g, '\\$') + ':');
    for (const arq of js) if (chave.test(fs.readFileSync(arq, 'utf8'))) problemas.push(`${nome}: também é chave de objeto (${path.relative(RAIZ, arq)})`);
  }
  for (const velho of Object.keys(mapa)) {
    if (!donos[velho]) problemas.push(`${velho}: não achei onde é declarado`);
    else if (donos[velho].size > 1 && !propriedades.has(velho)) problemas.push(`${velho}: declarado em mais de uma parte (${[...donos[velho]].join(', ')})`);
  }
  return problemas;
}

/* função chamada pelo nome num texto (cpAbaDoModulo('nome')) não dá para trocar com certeza: pode ser nome de botão. Mostra para conferir */
function avisaNomesEmTexto(arq, mapa) {
  const fonte = fs.readFileSync(arq, 'utf8');
  walk.full(ler(fonte), no => {
    if (no.type !== 'Literal' || typeof no.value !== 'string' || !tem(mapa, no.value) || !pareceCodigo(no.value)) return;
    console.log(`  confira ${path.relative(RAIZ, arq)}: ${fonte.slice(Math.max(0, no.start - 40), no.end).replace(/\s+/g, ' ')}`);
  });
}

if (require.main === module) {
  const mapa = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const js = [...arquivosJs(path.join(RAIZ, 'src/app')), ...arquivosJs(path.join(RAIZ, 'src/mod'))].filter(a => !a.includes('bestiario-sw5e'));
  const problemas = procuraProblemas(js, mapa);
  if (problemas.length) {
    console.error('PARADO:\n  ' + problemas.join('\n  '));
    process.exit(1);
  }
  if (process.argv.includes('--so-conferir')) process.exit(0);
  let total = 0;
  for (const arq of js) {
    const { novo, quantas } = renomearCodigo(fs.readFileSync(arq, 'utf8'), mapa, ehPonte(arq));
    ler(novo);
    fs.writeFileSync(arq, novo);
    total += quantas;
  }
  const daPagina = fs.readdirSync(path.join(RAIZ, 'testes')).filter(n => /^catalogo_.*\.js$/.test(n)); // testes que rodam dentro da página
  for (const nome of daPagina) {
    const arq = path.join(RAIZ, 'testes', nome);
    fs.writeFileSync(arq, renomearCodigo(fs.readFileSync(arq, 'utf8'), mapa).novo);
  }
  for (const arq of js.filter(a => !ehPonte(a))) avisaNomesEmTexto(arq, mapa);
  console.log(`${total} trocas em src/`);
  execFileSync('python3', [path.join(__dirname, 'renomear-testes.py'), process.argv[2], ...propriedades], { stdio: 'inherit' });
  execFileSync('python3', [path.join(__dirname, 'renomear-docs.py'), process.argv[2]], { stdio: 'inherit' });
}
module.exports = { renomearCodigo };
