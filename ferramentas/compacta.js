// Compacta o código e o CSS da versão publicada: tira comentários e espaços e encurta nomes de variáveis que só existem dentro de uma função.
// Nomes de topo, propriedades e textos ficam iguais (o site inteiro se fala por eles). src/ e o index.html de teste não passam por aqui.
// O terser vem no repositório (ferramentas/terceiros/) para a publicação não depender de baixar nada.
const { minify_sync: compactaCodigo } = require('./terceiros/terser.cjs');

const CREDITO = /licen[çc]|licens|\bGPL\b|\bCC BY\b|©/i; // créditos obrigatórios continuam no arquivo

function compactaJs(codigo) {
  const opcoes = {
    compress: false, // não reescreve a lógica
    mangle: { toplevel: false },
    // sem ponto e vírgula, cada comando fica numa linha: mesmo peso, e a linha de um erro ainda diz algo
    format: { comments: CREDITO, semicolons: false }
  };
  return compactaCodigo(codigo, opcoes).code;
}

// textos entre aspas e url(...) passam intactos: podem ter "/*" ou espaços que valem
const TRECHO_DE_CSS = /"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|url\([^)"']*\)|\/\*[\s\S]*?\*\/|\s*\n\s*/g;
function compactaCss(css) {
  return css
    .replace(TRECHO_DE_CSS, trecho => {
      if (trecho.startsWith('/*')) return CREDITO.test(trecho) ? trecho : '';
      return /^\s/.test(trecho) ? '\n' : trecho;
    })
    .replace(/\n{2,}/g, '\n');
}

module.exports = { compactaJs, compactaCss };
