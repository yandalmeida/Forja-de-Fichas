// Usado por quebra-html.js e mesmo-codigo.js: diz se uma expressão é com certeza um texto. Só essas podem sair de dentro de
// `${...}` e virar um pedaço ligado por "+" sem mudar o resultado (um número ou undefined somaria diferente).
'use strict';
const FUNCOES_QUE_DEVOLVEM_TEXTO = new Set(['esc', 'String']); // esc: 10-nucleo/030-utilidades.js

function textoCerto(no) {
  if (no.type === 'TemplateLiteral') return true;
  if (no.type === 'Literal') return typeof no.value === 'string';
  if (no.type === 'ConditionalExpression') return textoCerto(no.consequent) && textoCerto(no.alternate);
  if (no.type === 'LogicalExpression') return textoCerto(no.left) && textoCerto(no.right);
  if (no.type === 'BinaryExpression') return no.operator === '+' && (textoCerto(no.left) || textoCerto(no.right));
  if (no.type !== 'CallExpression' || no.optional) return false;
  const quem = no.callee;
  if (quem.type === 'Identifier') return FUNCOES_QUE_DEVOLVEM_TEXTO.has(quem.name);
  return quem.type === 'MemberExpression' && !quem.computed && !quem.optional && quem.property.name === 'join';
}
module.exports = { textoCerto };
