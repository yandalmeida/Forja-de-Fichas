// Lê um arquivo de src/ como JavaScript, para as ferramentas de formatar, renomear e conferir. Num módulo de várias partes, o
// "export {a, b as c}" cita nomes que estão em outro arquivo, e o leitor recusaria: ele é lido como "void   {a, b ,  c}", que tem o
// mesmo tamanho (as posições continuam valendo).
'use strict';
const acorn = require('acorn');

const semExport = fonte => fonte.replace(/^export \{[^}]*\}/gm, lista => lista.replace('export ', 'void   ').replace(/ as /g, ' ,  '));
const lerJs = (fonte, opcoes = {}) => acorn.parse(semExport(fonte), { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true, ...opcoes });
module.exports = { lerJs };
