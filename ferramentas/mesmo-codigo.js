// Confere se formatar e cortar textos não mudou o que o código faz: compara a árvore de cada arquivo de src/app e src/mod com a
// de um commit. Espaços, parênteses, aspas e textos cortados em pedaços ('a' + 'b', ou `a${x}` virando `a` + x quando x é texto)
// contam como iguais; qualquer outra diferença aparece. Depois de renomear, passe o mapa: nome velho
// e nome novo contam como iguais, e à parte confere que cada uso global do velho virou o novo, sem encostar em variável local.
// Com --locais, o nome das variáveis locais não conta: o que se compara é para qual variável cada uso aponta.
// Uso: node ferramentas/mesmo-codigo.js [commit] [mapa.json] [--locais]   (padrão: origin/main)
'use strict';
const { execFileSync } = require('child_process');
const escopo = require('eslint-scope');
const fs = require('fs');
const path = require('path');
const { lerJs: ler } = require('./ler-js');
const { textoCerto, ehEmbrulho } = require('./texto-certo');

const RAIZ = path.join(__dirname, '..');
const argumentos = process.argv.slice(2).filter(x => x !== '--locais');
const LOCAIS = process.argv.includes('--locais');
const COMMIT = argumentos[0] || 'origin/main';
const MAPA = argumentos[1] ? JSON.parse(fs.readFileSync(argumentos[1], 'utf8')) : {};
const git = (...args) => execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 });
let nomesNovos = {}; // o mapa de nomes, quando há um
let naPonte = false;
/* nomes que os módulos exportavam: usados como propriedade (modulo.nome), mudam junto com o mapa */
const exportados = new Set();
for (const arquivo of git('grep', '-lE', '^export \\{', COMMIT, '--', 'src/mod').split('\n').filter(Boolean)) {
  for (const lista of git('show', arquivo).match(/^export \{[^}]*\}/gm)) for (const nome of lista.match(/[A-Za-z_$][\w$]*/g)) exportados.add(nome);
}
let donoDoUso = new Map(); // com --locais: posição de cada uso → número da variável local (alcance e ordem em que nasceu)
const SEM_VALOR = new Set(['start', 'end', 'raw', 'directive', 'shorthand']);

/* um texto (aspas, crase ou soma dos dois) vira uma lista de pedaços: { texto } ou { conta }; null se não for texto */
function pedacosDoTexto(no) {
  if (ehEmbrulho(no)) return pedacosDoTexto(no.callee.body);
  if (no.type === 'Literal' && typeof no.value === 'string')
    return [{ texto: naPonte && Object.hasOwn(nomesNovos, no.value) ? nomesNovos[no.value] : no.value }];
  if (no.type === 'TemplateLiteral') {
    return no.quasis.flatMap((q, i) => {
      const conta = no.expressions[i];
      return conta ? [{ texto: q.value.cooked }, ...pedacosDaConta(conta)] : [{ texto: q.value.cooked }];
    });
  }
  if (no.type === 'BinaryExpression' && no.operator === '+') {
    const esquerda = pedacosDoTexto(no.left);
    const direita = pedacosDoTexto(no.right);
    /* somado a um texto, qualquer valor vira texto: 'a' + x é o mesmo que `a${x}` */
    if (esquerda || direita) return [...(esquerda || [{ conta: resumo(no.left) }]), ...(direita || [{ conta: resumo(no.right) }])];
  }
  return textoCerto(no) ? [{ conta: miolo(no) }] : null;
}
/* o que está dentro de ${...}: se for texto, os pedaços dele entram na mesma lista */
function pedacosDaConta(no) {
  return pedacosDoTexto(no) || [{ conta: resumo(no) }];
}

function juntaVizinhos(pedacos) {
  const juntos = [];
  for (const p of pedacos) {
    const ultimo = juntos[juntos.length - 1];
    if ('texto' in p && ultimo && 'texto' in ultimo) ultimo.texto += p.texto;
    else juntos.push({ ...p });
  }
  return juntos.filter(p => p.texto !== '');
}

function resumo(no) {
  if (Array.isArray(no)) return no.filter(x => !(x && x.type === 'EmptyStatement')).map(resumo);
  if (no instanceof RegExp || typeof no === 'bigint') return String(no);
  if (!no || typeof no !== 'object') return no;
  if (no.type && ehEmbrulho(no)) return resumo(no.callee.body);
  const pedacos = no.type && pedacosDoTexto(no);
  if (pedacos) return { textoMontado: juntaVizinhos(pedacos) };
  return miolo(no);
}

/* o nó campo a campo */
function miolo(no) {
  if (no.type === 'Identifier' && donoDoUso.has(no.start)) return { type: 'Identifier', name: donoDoUso.get(no.start) };
  if (no.type === 'Identifier') return { type: 'Identifier', name: Object.hasOwn(nomesNovos, no.name) ? nomesNovos[no.name] : no.name };
  const igual = {};
  for (const [chave, valor] of Object.entries(no)) if (!SEM_VALOR.has(chave)) igual[chave] = resumo(valor);
  /* { 'a': 1 } e { a: 1 } são a mesma chave */
  if (no.type === 'Property' && !no.computed) {
    const nome = String(no.key.name ?? no.key.value);
    igual.key = (naPonte || (no.shorthand && exportados.has(nome))) && Object.hasOwn(nomesNovos, nome) ? nomesNovos[nome] : nome;
  }
  /* a lista do export (lida como void { ... }, ver ler()): os nomes exportados mudam junto */
  if (no.type === 'UnaryExpression' && no.operator === 'void' && no.argument.type === 'ObjectExpression') {
    igual.argument = no.argument.properties.map(p => (Object.hasOwn(nomesNovos, p.key.name) ? nomesNovos[p.key.name] : p.key.name));
  }
  /* depois do ponto é propriedade: o nome não muda */
  if (no.type === 'MemberExpression' && !no.computed) {
    const nome = no.property.name;
    igual.property =
      (no.object.name === 'window' || (exportados.has(nome) && !/^[A-Z][a-z]/.test(no.object.name))) && Object.hasOwn(nomesNovos, nome)
        ? nomesNovos[nome]
        : nome;
  }
  return igual;
}

/* quantas vezes cada nome do mapa (velho e novo) é usado como nome global, e se algum nome novo virou variável local */
function usosGlobais(fonte) {
  const gerente = escopo.analyze(ler(fonte, { ranges: true }), { ecmaVersion: 2022, sourceType: 'module' });
  const novos = new Set(Object.values(MAPA));
  const conta = {};
  const locais = [];
  for (const e of gerente.scopes) {
    const doTopo = e.type === 'global' || e.type === 'module';
    for (const r of e.references) {
      const global = !r.resolved || ['global', 'module'].includes(r.resolved.scope.type);
      if (global) conta[r.identifier.name] = (conta[r.identifier.name] || 0) + 1;
    }
    if (!doTopo) locais.push(...e.variables.map(v => v.name).filter(n => novos.has(n)));
  }
  return { conta, locais };
}
function problemasDoMapa(antes, depois) {
  const a = usosGlobais(antes);
  const d = usosGlobais(depois);
  const errados = Object.entries(MAPA).filter(([velho, novo]) => (a.conta[velho] || 0) !== (d.conta[novo] || 0) || d.conta[velho]);
  return [...errados.map(([velho]) => velho), ...d.locais.map(n => n + ' (local)')];
}

function usosLocais(fonte) {
  const usos = new Map();
  const gerente = escopo.analyze(ler(fonte, { ranges: true }), { ecmaVersion: 2022, sourceType: 'module' });
  const numero = new Map();
  gerente.scopes.forEach((e, i) => {
    if (e.type === 'global' || e.type === 'module') return;
    e.variables.filter(v => v.identifiers.length).forEach((v, j) => numero.set(v, `local ${i}.${j}`));
  });
  for (const [v, nome] of numero) for (const uso of [...v.identifiers, ...v.references.map(r => r.identifier)]) usos.set(uso.start, nome);
  return usos;
}
function resumoDoArquivo(fonte) {
  donoDoUso = LOCAIS ? usosLocais(fonte) : new Map();
  return JSON.stringify(resumo(ler(fonte)));
}

const mudados = git('diff', '--name-only', '--diff-filter=M', COMMIT, '--', 'src/app', 'src/mod')
  .split('\n')
  .filter(f => f.endsWith('.js'));
const pontes = mudados.filter(arq => /-ponte\.js$/.test(arq)); // citam os nomes em textos: comparadas trocando os textos também
nomesNovos = MAPA;
const diferentes = [];
for (const arq of mudados) {
  const antes = git('show', COMMIT + ':' + arq);
  const depois = fs.readFileSync(path.join(RAIZ, arq), 'utf8');
  naPonte = pontes.includes(arq);
  if (resumoDoArquivo(antes) !== resumoDoArquivo(depois)) diferentes.push(arq);
  else if (argumentos[1] && !naPonte) {
    const problemas = problemasDoMapa(antes, depois);
    if (problemas.length) diferentes.push(arq + ': ' + problemas.join(', '));
  }
}
console.log(`${mudados.length} arquivos mudados; com código diferente: ${diferentes.length ? '\n  ' + diferentes.join('\n  ') : 'nenhum'}`);
if (diferentes.length) process.exit(1);
