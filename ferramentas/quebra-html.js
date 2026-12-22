// Quebra textos longos de HTML (template literals com crase) em pedaços ligados por "+", para o código caber em linhas de até
// 160 caracteres sem mudar nada no que é montado: `<a>..</a><b>..</b>` vira (`<a>..</a>` + `<b>..</b>`), cortando só entre uma
// tag que fecha (>) e outra que abre (<). Nada dentro dos ${...} muda; crases com etiqueta (tag`...`) ficam de fora.
// Depois rode o Prettier para arrumar a indentação. Uso: node ferramentas/quebra-html.js <arquivo.js> [...]
'use strict';
const fs = require('fs');
const acorn = require('acorn');
const walk = require('acorn-walk');

const LIMITE = 160; // só mexe em textos que passam disso
const PEDACO = 100; // tamanho a partir do qual um pedaço pode ser cortado no próximo "><"

/* os textos com crase longos e sem etiqueta, do mais de dentro para o mais de fora não importa: uma passada corta os de fora,
   a próxima encontra os de dentro (que viraram pedaços menores) */
function textosLongos(fonte) {
  // num módulo de várias partes, o "export {a, b}" cita nomes de outro arquivo: troca por "void  {a, b}" (mesmo tamanho) só para ler
  const legivel = fonte.replace(/^export \{/gm, 'void   {');
  const ast = acorn.parse(legivel, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
  const comEtiqueta = new Set();
  const achados = [];
  walk.full(ast, no => {
    if (no.type === 'TaggedTemplateExpression') comEtiqueta.add(no.quasi);
  });
  walk.full(ast, no => {
    if (no.type === 'TemplateLiteral' && !comEtiqueta.has(no) && no.end - no.start > LIMITE) achados.push(no);
  });
  return achados;
}

/* devolve o código novo para um texto com crase, ou null se não houver onde cortar */
function cortar(fonte, no) {
  const pedacos = [];
  let atual = '';
  no.quasis.forEach((q, i) => {
    const cru = fonte.slice(q.start, q.end);
    let inicio = 0;
    for (let k = 1; k < cru.length; k++) {
      const podeCortar = cru[k - 1] === '>' && cru[k] === '<' && cru[k - 2] !== '\\';
      if (podeCortar && atual.length + (k - inicio) > PEDACO) {
        pedacos.push(atual + cru.slice(inicio, k));
        atual = '';
        inicio = k;
      }
    }
    atual += cru.slice(inicio);
    if (i < no.expressions.length) {
      const ex = no.expressions[i];
      atual += '${' + fonte.slice(ex.start, ex.end) + '}';
    }
  });
  pedacos.push(atual);
  if (pedacos.filter(p => p !== '').length < 2) return null;
  return '(' + pedacos.filter(p => p !== '').map(p => '`' + p + '`').join(' + ') + ')';
}

/* o texto de uma expressão ${...} precisa ser exatamente o de antes: confere pegando o texto entre ${ e } na fonte */
function quebrarArquivo(caminho) {
  let fonte = fs.readFileSync(caminho, 'utf8');
  let mudou = 0;
  for (let passada = 0; passada < 12; passada++) {
    const nos = textosLongos(fonte).sort((a, b) => b.start - a.start);
    let feitos = 0;
    let fimAnterior = Infinity;
    for (const no of nos) {
      if (no.end > fimAnterior) continue; // um texto dentro de outro já cortado nesta passada fica para a próxima
      const novo = cortar(fonte, no);
      if (!novo) continue;
      fonte = fonte.slice(0, no.start) + novo + fonte.slice(no.end);
      fimAnterior = no.start;
      feitos++;
    }
    mudou += feitos;
    if (!feitos) break;
  }
  if (mudou) fs.writeFileSync(caminho, fonte);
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
