// Confere se o CSS de src/estilo/ usa só as medidas combinadas (docs/guia-visual.md, "Medidas"). Uso: node testes/medidas.js
// Antes da escala havia 50 tamanhos de letra, 30 cantos e 62 sombras, e telas parecidas pareciam de sites diferentes.
// Precisou mesmo de um valor fora da escala? Ponha /* medida: motivo */ dentro da regra.
'use strict';
const fs = require('fs');
const path = require('path');
const { arquivos, SRC } = require('../ferramentas/montar');

const LETRAS = [0, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 34, 40, 48, 56];
const CANTOS = [0, 1, 4, 8, 10, 14, 18, 999];
const ESPACOS_QUE_NAO = [3, 5, 7, 9, 11];
const GERADOS = /10-icones\.css|05-letras\.css/;

const erros = [];
const pixels = texto => [...texto.matchAll(/(?<![\w.#-])(\d+(?:\.\d+)?)px/g)].map(m => +m[1]);
for (const arquivo of arquivos(path.join(SRC, 'estilo'))) {
  if (GERADOS.test(arquivo)) continue;
  const css = fs.readFileSync(arquivo, 'utf8');
  for (const [regra] of css.matchAll(/\{[^{}]*\}/g)) {
    if (/\/\* medida:/.test(regra)) continue;
    const inicio = css.indexOf(regra);
    const acusa = (tipo, valor) => erros.push(`${path.relative(path.join(SRC, '..'), arquivo)}:${css.slice(0, inicio).split('\n').length}: ${tipo} ${valor}px`);
    for (const [, propriedade, valor] of regra.matchAll(/(?<=[{;\s])(font-size|font|border-radius|gap|(?:padding|margin)(?:-\w+)?):([^;}]+)/g)) {
      if (propriedade.startsWith('font') && valor.includes('clamp(')) continue; // título que cresce com a tela
      const letra = propriedade === 'font' ? pixels(valor.split('/')[0]) : pixels(valor);
      if (propriedade.startsWith('font')) letra.filter(n => !LETRAS.includes(n)).forEach(n => acusa('letra', n));
      else if (propriedade === 'border-radius') pixels(valor).filter(n => !CANTOS.includes(n)).forEach(n => acusa('canto', n));
      else pixels(valor).filter(n => ESPACOS_QUE_NAO.includes(n)).forEach(n => acusa('espaço', n));
    }
  }
}
erros.forEach(e => console.log('FALHA ' + e));
console.log(erros.length ? `${erros.length} medida(s) fora da escala (docs/guia-visual.md)` : 'medidas do CSS ok');
process.exit(erros.length ? 1 : 0);
