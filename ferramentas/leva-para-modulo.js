// Leva para os módulos ficha e mesa o código novo que entrou na base (src/app) mas de que nada precisa antes de eles chegarem.
// O separa-pasta.js partiu cada pasta uma vez; este roda quantas vezes for preciso, depois que uma frente acrescenta arquivos à base.
//
// Uso:  node ferramentas/leva-para-modulo.js            mostra o que iria para cada módulo (nada muda)
//       node ferramentas/leva-para-modulo.js --aplica   move (depois: prettier nos arquivos mudados, lint.js, ordem.js e modulos.js)
//       node ferramentas/leva-para-modulo.js --confere  falha se passar de LIMITE_KB (é o que testes/base_enxuta.js roda no GitHub)
//
// Como decide: parte do que roda sem os módulos (a tela inicial, as contas da ficha, salvar, abrir e desenhar a ficha, os ouvintes) e segue tudo o
// que esse código cita. O que sobra só é usado por módulos: vai para a ficha ou, se só a mesa usa, para a mesa (que importa a ficha).
// Se um terceiro módulo também usa, só vai o que está em AVISOS: função que não devolve nada a quem chama ganha uma provisória na ponte.
'use strict';
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const escopo = require('eslint-scope');
const SRC = path.join(__dirname, '..', 'src');
const aplica = process.argv.includes('--aplica');
const LIMITE_KB = 3; // folga para uma função pequena não parar o trabalho de ninguém

const RAIZES = ['calcula', 'arrumaFicha', 'recursosDaFicha', 'salvaFicha', 'desenhaFicha', 'abreFicha', 'abreRota'];
const PASTAS = /^app\/(10-nucleo|20-mesa|40-ficha)\//;
const FICAM = /^app\/10-nucleo\/00|ponte\.js$/; // o começo do núcleo e as pontes não saem do lugar
const AVISOS = new Set(['depoisDoDanoDosLivros', 'aoEntrarEmFuria', 'bebePocao', 'aoLigarDanoDosLivros']);
const IMPORTA = { mesa: ['mesa', 'ficha'], ficha: ['ficha'] }; // de que módulos cada um pode usar os nomes

const arquivosJs = pasta =>
  fs
    .readdirSync(pasta, { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? arquivosJs(path.join(pasta, e.name)) : [path.join(pasta, e.name)]))
    .filter(a => a.endsWith('.js'))
    .sort();

/* cada comando do topo de um arquivo: os nomes que declara, se são funções e o que ele cita */
function comandosDe(arquivo) {
  const relativo = path.relative(SRC, arquivo).split(path.sep).join('/');
  const tipo = relativo.startsWith('mod/') ? 'module' : 'script';
  const texto = fs.readFileSync(arquivo, 'utf8');
  const arvore = acorn.parse(texto.replace(/^export \{[^}]*\};?$/gm, m => ' '.repeat(m.length)), { ecmaVersion: 'latest', sourceType: tipo, ranges: true });
  const comandos = arvore.body.map(no => {
    const nomes = no.id ? [no.id.name] : (no.declarations || []).map(d => d.id.name).filter(Boolean);
    const funcao = !!no.id || (nomes.length > 0 && no.declarations.every(d => d.init && /Function/.test(d.init.type)));
    const acoes = texto.startsWith('Object.assign(act,', no.start);
    return { arquivo, relativo, no, nomes, funcao, acoes, modulo: tipo === 'module' ? relativo.split('/')[1] : null, cita: new Set() };
  });
  for (const s of escopo.analyze(arvore, { ecmaVersion: 2022, sourceType: tipo }).scopes)
    for (const r of s.references) {
      if (r.resolved && !['global', 'module'].includes(r.resolved.scope.type)) continue;
      const dono = comandos.find(c => c.no.start <= r.identifier.range[0] && r.identifier.range[0] < c.no.end);
      if (dono) dono.cita.add(r.identifier.name);
    }
  return comandos;
}
const comandos = [...arquivosJs(path.join(SRC, 'app')), ...arquivosJs(path.join(SRC, 'mod'))].flatMap(comandosDe);
const daBase = new Map(comandos.filter(c => !c.modulo).flatMap(c => c.nomes.map(n => [n, c])));
const quemCita = new Map();
for (const c of comandos) for (const n of c.cita) quemCita.set(n, [...(quemCita.get(n) || []), c]);

/* fica na base tudo o que é alcançado sem os módulos */
function ficaNaBase(c) {
  if (c.modulo) return false;
  if (!PASTAS.test(c.relativo) || FICAM.test(c.relativo)) return true;
  if (c.acoes) return !c.relativo.startsWith('app/40-ficha/');
  return !c.nomes.length || c.nomes.some(n => RAIZES.includes(n));
}
const base = new Set();
function alcanca(fila) {
  while (fila.length) {
    const c = fila.pop();
    if (base.has(c)) continue;
    base.add(c);
    for (const n of c.cita) if (daBase.has(n)) fila.push(daBase.get(n));
  }
}
alcanca(comandos.filter(ficaNaBase));

/* para onde vai cada um dos outros; repete até ninguém mudar, porque o destino de um depende do destino de quem o cita */
const destino = new Map(comandos.filter(c => !c.modulo && !base.has(c)).map(c => [c, c.relativo.startsWith('app/40-ficha/') ? 'ficha' : 'mesa']));
const moduloDe = c => c.modulo || destino.get(c);
const servePara = (c, para) =>
  c.nomes.every(n =>
    (quemCita.get(n) || []).every(quem => quem === c || (IMPORTA[moduloDe(quem)] || []).includes(para) || (quem.modulo && AVISOS.has(n) && para === 'ficha'))
  );
for (let mudou = true; mudou; ) {
  mudou = false;
  for (const [c, para] of destino) {
    if (servePara(c, para)) continue;
    mudou = true;
    if (para === 'mesa' && servePara(c, 'ficha')) destino.set(c, 'ficha');
    else {
      destino.delete(c);
      alcanca([c]);
      for (const outro of destino.keys()) if (base.has(outro)) destino.delete(outro);
    }
  }
}

const porArquivo = new Map();
for (const [c, para] of destino) porArquivo.set(c.arquivo, [...(porArquivo.get(c.arquivo) || []), { c, para }]);
const kb = lista => (lista.reduce((soma, { c }) => soma + c.no.end - c.no.start, 0) / 1024).toFixed(1);
for (const [arquivo, lista] of porArquivo)
  for (const para of ['ficha', 'mesa']) {
    const vao = lista.filter(x => x.para === para);
    if (vao.length) console.log(`${kb(vao).padStart(6)} KB  ${path.relative(SRC, arquivo)} → mod/${para}`);
  }
console.log(`${kb([...porArquivo.values()].flat())} KB em ${destino.size} declarações`);
if (process.argv.includes('--confere')) {
  const sobra = +kb([...porArquivo.values()].flat());
  if (sobra <= LIMITE_KB) {
    console.log('a base só tem o que precisa carregar com o site');
    process.exit(0);
  }
  console.log(`FALHA: ${sobra} KB carregam com o site sem precisar (o limite é ${LIMITE_KB} KB). Quase sempre é código novo que caiu em src/app/.`);
  console.log('Para mover: node ferramentas/leva-para-modulo.js --aplica, npx prettier --write nos arquivos mudados, node testes/modulos.js e node testes/lint.js.');
  process.exit(1);
}
if (!aplica) process.exit(0);

/* reescreve: o comentário acima de uma declaração vai com ela; o que abre o arquivo fica nos dois lados */
const provisorias = [...destino.keys()].flatMap(c => c.nomes.filter(n => AVISOS.has(n) && (quemCita.get(n) || []).some(q => q.modulo && !IMPORTA[q.modulo])));
const acoesNovas = [];
for (const [arquivo, lista] of porArquivo) {
  const texto = fs.readFileSync(arquivo, 'utf8');
  const vai = new Map(lista.map(x => [x.c.no.start, x]));
  const partes = { base: '', ficha: '', mesa: '' };
  const doArquivo = comandos.filter(c => c.arquivo === arquivo);
  const abertura = (/^\/\*[\s\S]*?\*\/\n\n/.exec(texto) || [''])[0];
  let cursor = abertura.length;
  doArquivo.forEach((c, i) => {
    const fimDaLinha = texto.indexOf('\n', c.no.end) + 1 || texto.length;
    const ate = i + 1 < doArquivo.length ? Math.min(fimDaLinha, doArquivo[i + 1].no.start) : fimDaLinha;
    const x = vai.get(c.no.start);
    partes[x ? x.para : 'base'] += texto.slice(cursor, ate);
    cursor = ate;
    if (x && c.acoes) for (const p of c.no.expression.arguments[1].properties) acoesNovas.push(p.key.name || p.key.value);
  });
  // "exported" avisa o lint do que outra pasta usa: só os nomes que ficaram
  const foram = new Set(lista.flatMap(x => x.c.nomes));
  const resto = texto.slice(cursor).replace(/\/\* exported ([^*]*)\*\//g, (_, nomes) => {
    const ficaram = nomes.split(',').map(n => n.trim()).filter(n => n && !foram.has(n));
    return ficaram.length ? `/* exported ${ficaram.join(', ')} */` : '';
  });
  if (partes.base.trim()) fs.writeFileSync(arquivo, (abertura + partes.base.trim() + '\n' + resto).trimEnd() + '\n');
  else fs.unlinkSync(arquivo);
  for (const para of ['ficha', 'mesa']) {
    if (!partes[para].trim()) continue;
    const alvo = path.join(SRC, 'mod', para, path.basename(arquivo));
    const ja = fs.existsSync(alvo) ? fs.readFileSync(alvo, 'utf8').trimEnd() + '\n\n' : abertura;
    fs.writeFileSync(alvo, ja + partes[para].trim() + '\n');
  }
}
/* a ponte da ficha ganha as ações e as provisórias */
const PONTE = path.join(SRC, 'app/40-ficha/000-ponte.js');
let ponte = fs.readFileSync(PONTE, 'utf8');
const acoes = acoesNovas.filter(a => !ponte.includes(`  '${a}',\n`));
ponte = ponte.replace('for (const a of [\n', `for (const a of [\n${acoes.map(a => `  '${a}',\n`).join('')}`);
for (const n of new Set(provisorias))
  if (!ponte.includes(`function ${n}(`))
    ponte = ponte.replace('/* exported ', `function ${n}(...a) {\n  return fichaChama('${n}', a);\n}\n/* exported ${n}, `);
fs.writeFileSync(PONTE, ponte);
console.log(`ponte: ${acoes.length} ações e ${new Set(provisorias).size} funções provisórias a mais`);
