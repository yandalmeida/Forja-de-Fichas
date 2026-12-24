// Quebra textos longos em pedaços ligados por "+", para o código caber em linhas de até 160 caracteres sem mudar nada no que é
// montado (juntar pedaços dá exatamente o mesmo texto):
//   - textos com crase (HTML): `<a>..</a><b>..</b>` vira (`<a>..</a>` + `<b>..</b>`); corta de preferência entre uma tag que fecha (>)
//     e outra que abre (<) e, se não houver, num espaço. Um ${...} comprido que com certeza é texto (condição com textos dos dois
//     lados, lista com .join) vira um pedaço próprio, que o Prettier sabe quebrar. Crases com etiqueta (tag`...`) ficam de fora.
//   - textos com aspas compridos (frases): cortados nos espaços. Ficam de fora os que não podem virar conta: chaves de objeto,
//     nomes em import/export e diretivas como 'use strict'.
// Depois rode o Prettier para arrumar a indentação. Uso: node ferramentas/quebra-html.js <arquivo.js> [...]
'use strict';
const fs = require('fs');
const acorn = require('acorn');
const walk = require('acorn-walk');
const { textoCerto } = require('./texto-certo');

const LIMITE = 160; // só mexe em textos que passam disso
const PEDACO = 100; // tamanho a partir do qual um pedaço pode ser cortado no próximo "><"
const PEDACO_ESPACO = 130; // sem "><" por perto, corta num espaço a partir deste tamanho
const CONTA = 60; // ${...} a partir deste tamanho vira um pedaço próprio
const FRASE = 110; // textos com aspas maiores que isto são cortados nos espaços

/* lê o arquivo; num módulo de várias partes, o "export {a, b}" cita nomes de outro arquivo: troca por "void  {a, b}" (mesmo
   tamanho) só para ler */
function ler(fonte) {
  const legivel = fonte.replace(/^export \{/gm, 'void   {');
  return acorn.parse(legivel, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
}

/* o que pode ser cortado: textos com crase sem etiqueta e longos; textos com aspas longos que não sejam chave, import/export
   ou diretiva. Os pais de cada nó são anotados para saber onde ele está. */
function achaCortaveis(fonte) {
  const ast = ler(fonte);
  const emLinhaLonga = no => {
    const inicio = fonte.lastIndexOf('\n', no.start) + 1;
    const fim = fonte.indexOf('\n', no.end);
    const linhas = fonte.slice(inicio, fim < 0 ? fonte.length : fim).split('\n');
    return linhas.some(l => l.length > LIMITE);
  };
  const naoPode = new Set();
  const achados = [];
  walk.fullAncestor(ast, (no, _estado, pais) => {
    const pai = pais[pais.length - 2];
    if (no.type === 'TaggedTemplateExpression') naoPode.add(no.quasi);
    if (no.type === 'Property' && !no.computed) naoPode.add(no.key);
    if (no.type === 'MethodDefinition' || no.type === 'PropertyDefinition') naoPode.add(no.key);
    if (/^(Import|Export)/.test(no.type) && no.source) naoPode.add(no.source);
    if (no.type === 'ImportSpecifier' || no.type === 'ExportSpecifier') {
      naoPode.add(no.imported);
      naoPode.add(no.exported);
      naoPode.add(no.local);
    }
    if (no.type === 'ExpressionStatement' && no.directive) naoPode.add(no.expression);
    if (no.type === 'TemplateLiteral' && no.end - no.start > LIMITE) achados.push(no);
    if (no.type === 'Literal' && typeof no.value === 'string' && no.end - no.start > FRASE) achados.push(no);
    void pai;
  });
  return achados.filter(no => !naoPode.has(no) && emLinhaLonga(no));
}

/* corta um texto com crase; devolve o código novo ou null se não houver onde cortar */
function cortarCrase(fonte, no) {
  const pedacos = [];
  let atual = '';
  const fechaPedaco = () => {
    if (atual) pedacos.push('`' + atual + '`');
    atual = '';
  };
  no.quasis.forEach((q, i) => {
    const cru = fonte.slice(q.start, q.end);
    let inicio = 0;
    for (let k = 1; k < cru.length; k++) {
      const escapado = cru[k - 2] === '\\';
      const entreTags = cru[k - 1] === '>' && cru[k] === '<' && !escapado;
      const noEspaco = cru[k] === ' ' && cru[k - 1] !== '\\' && cru[k - 1] !== ' ';
      const tamanho = atual.length + (k - inicio);
      if ((entreTags && tamanho > PEDACO) || (noEspaco && tamanho > PEDACO_ESPACO)) {
        atual += cru.slice(inicio, k);
        fechaPedaco();
        inicio = k;
      }
    }
    atual += cru.slice(inicio);
    const conta = no.expressions[i];
    if (!conta) return;
    const codigo = fonte.slice(conta.start, conta.end);
    if (codigo.length > CONTA && textoCerto(conta)) {
      fechaPedaco();
      pedacos.push('(' + codigo + ')');
      return;
    }
    if (atual.length + codigo.length > PEDACO_ESPACO) fechaPedaco();
    atual += '${' + codigo + '}';
  });
  fechaPedaco();
  return pedacos.length < 2 ? null : '(' + pedacos.join(' + ') + ')';
}

/* corta um texto com aspas nos espaços (o espaço fica no fim do pedaço de cima) */
function cortarAspas(fonte, no) {
  const bruto = fonte.slice(no.start, no.end);
  const aspa = bruto[0];
  const miolo = bruto.slice(1, -1);
  const pedacos = [];
  let inicio = 0;
  for (let k = 1; k < miolo.length; k++) {
    const noEspaco = miolo[k - 1] === ' ' && miolo[k] !== ' ' && miolo[k - 2] !== '\\';
    if (noEspaco && k - inicio > FRASE - 30) {
      pedacos.push(miolo.slice(inicio, k));
      inicio = k;
    }
  }
  pedacos.push(miolo.slice(inicio));
  if (pedacos.length < 2) return null;
  return '(' + pedacos.map(p => aspa + p + aspa).join(' + ') + ')';
}

function quebrarArquivo(caminho) {
  let fonte = fs.readFileSync(caminho, 'utf8');
  let mudou = 0;
  for (let passada = 0; passada < 12; passada++) {
    const nos = achaCortaveis(fonte).sort((a, b) => b.start - a.start);
    let feitos = 0;
    let fimAnterior = Infinity;
    for (const no of nos) {
      if (no.end > fimAnterior) continue; // um texto dentro de outro já cortado nesta passada fica para a próxima
      const novo = no.type === 'TemplateLiteral' ? cortarCrase(fonte, no) : cortarAspas(fonte, no);
      if (!novo) continue;
      fonte = fonte.slice(0, no.start) + novo + fonte.slice(no.end);
      fimAnterior = no.start;
      feitos++;
    }
    mudou += feitos;
    if (!feitos) break;
  }
  if (mudou) {
    ler(fonte); // se o resultado não fosse JavaScript válido, para aqui sem gravar
    fs.writeFileSync(caminho, fonte);
  }
  return mudou;
}

if (require.main === module) {
  let total = 0;
  for (const arq of process.argv.slice(2)) {
    const n = quebrarArquivo(arq);
    if (n) console.log(n.toString().padStart(4), arq);
    total += n;
  }
  console.log(total + ' textos cortados');
}
module.exports = { quebrarArquivo };
