// Falha quando entra na base (src/app, que carrega junto com o site) código que só é usado depois, pelos módulos ficha e mesa.
// Uso: node testes/base_enxuta.js  (precisa de: npm i --no-save acorn eslint). A regra e o conserto estão em ferramentas/leva-para-modulo.js.
'use strict';
process.argv.push('--confere');
require('../ferramentas/leva-para-modulo');
