// Confere se formatar e cortar textos não mudou o que o código faz: compara a árvore de cada arquivo de src/app e src/mod com a
// de um commit. Espaços, parênteses, aspas e textos cortados em pedaços ('a' + 'b', ou `a${x}` virando `a` + x quando x é texto)
// contam como iguais; qualquer outra diferença aparece. Depois de renomear, passe o mapa: a árvore antiga é lida com os nomes novos.
// Uso: node ferramentas/mesmo-codigo.js [commit] [mapa.json]   (padrão: origin/main)
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const { textoCerto } = require('./texto-certo');

const RAIZ = path.join(__dirname, '..');
const COMMIT = process.argv[2] || 'origin/main';
const MAPA = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
const git = (...args) => execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 });
let nomesNovos = {}; // o mapa, enquanto a árvore antiga é lida
const SEM_VALOR = new Set(['start', 'end', 'raw', 'directive', 'shorthand']);

/* num módulo de várias partes o "export {a}" cita nomes de outro arquivo: vira um bloco só para ler */
function ler(fonte) {
  return acorn.parse(fonte.replace(/^export \{/gm, 'void   {'), { ecmaVersion: 'latest', sourceType: 'module' });
}

/* um texto (aspas, crase ou soma dos dois) vira uma lista de pedaços: { texto } ou { conta }; null se não for texto */
function pedacosDoTexto(no) {
  if (no.type === 'Literal' && typeof no.value === 'string') return [{ texto: no.value }];
  if (no.type === 'TemplateLiteral') {
    return no.quasis.flatMap((q, i) => {
      const conta = no.expressions[i];
      return conta ? [{ texto: q.value.cooked }, ...pedacosDaConta(conta)] : [{ texto: q.value.cooked }];
    });
  }
  if (no.type === 'BinaryExpression' && no.operator === '+') {
    const esquerda = pedacosDoTexto(no.left);
    const direita = pedacosDoTexto(no.right);
    if (esquerda && direita) return [...esquerda, ...direita];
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
  const pedacos = no.type && pedacosDoTexto(no);
  if (pedacos) return { textoMontado: juntaVizinhos(pedacos) };
  return miolo(no);
}

/* o nó campo a campo */
function miolo(no) {
  if (no.type === 'Identifier') return { type: 'Identifier', name: Object.hasOwn(nomesNovos, no.name) ? nomesNovos[no.name] : no.name };
  const igual = {};
  for (const [chave, valor] of Object.entries(no)) if (!SEM_VALOR.has(chave)) igual[chave] = resumo(valor);
  /* { 'a': 1 } e { a: 1 } são a mesma chave */
  if (no.type === 'Property' && !no.computed) igual.key = String(no.key.name ?? no.key.value);
  /* a lista do export (lida como void { ... }, ver ler()): os nomes exportados mudam junto */
  if (no.type === 'UnaryExpression' && no.operator === 'void' && no.argument.type === 'ObjectExpression') {
    igual.argument = no.argument.properties.map(p => (Object.hasOwn(nomesNovos, p.key.name) ? nomesNovos[p.key.name] : p.key.name));
  }
  /* depois do ponto é propriedade: o nome não muda */
  if (no.type === 'MemberExpression' && !no.computed) igual.property = no.property.name;
  return igual;
}

const mudados = git('diff', '--name-only', '--diff-filter=M', COMMIT, '--', 'src/app', 'src/mod').split('\n').filter(f => f.endsWith('.js'));
const diferentes = mudados.filter(arq => {
  nomesNovos = MAPA;
  const antes = JSON.stringify(resumo(ler(git('show', COMMIT + ':' + arq))));
  nomesNovos = {};
  const depois = JSON.stringify(resumo(ler(fs.readFileSync(path.join(RAIZ, arq), 'utf8'))));
  return antes !== depois;
});
console.log(`${mudados.length} arquivos mudados; com código diferente: ${diferentes.length ? '\n  ' + diferentes.join('\n  ') : 'nenhum'}`);
if (diferentes.length) process.exit(1);
