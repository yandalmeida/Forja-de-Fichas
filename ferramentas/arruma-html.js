// Arruma o HTML montado por texto dentro do código, sem mudar o que é montado: junta as somas aninhadas a + (b + c) numa lista só,
// tira de dentro de ${...} as contas compridas (condição, lista com .join) e corta de novo os pedaços onde começa um elemento
// (<div...>), para cada linha do código dizer uma parte da tela. Quebras de linha do HTML ficam escritas como \n.
// Depois rode o Prettier e confira com node ferramentas/mesmo-codigo.js HEAD, que tem de dar "nenhum".
// Uso: node ferramentas/arruma-html.js <arquivo.js> [...]
'use strict';
const fs = require('fs');
const walk = require('acorn-walk');
const { lerJs } = require('./ler-js');
const { textoCerto, ehEmbrulho } = require('./texto-certo');

const LINHA = 118; // tamanho de um pedaço de HTML
const CONTA_CURTA = 60; // até aqui a conta fica dentro de ${...}
const MINIMO = 25; // não deixa um pedacinho sozinho por causa de um atributo ou espaço
const BLOCO = /^<(?:div|h\d|p|label|section|ul|ol|li|table|tr|t[dh]|details|summary|button|select|input|textarea|optgroup|option|aside|header|a|svg)\b/;

/* (() => conta)() é só a conta */
const semEmbrulho = no => (ehEmbrulho(no) ? semEmbrulho(no.callee.body) : no);
const ehSoma = no => no.type === 'BinaryExpression' && no.operator === '+';
/* as parcelas de uma soma de textos; um grupo (x + y) em que nenhum dos dois primeiros é texto fica inteiro, porque pode ser conta */
function parcelas(embrulhado) {
  const no = semEmbrulho(embrulhado);
  if (!ehSoma(no) || !textoCerto(no)) return [no];
  const direita = parcelas(no.right);
  const direitaEhTexto = direita.length === 1 || direita.slice(0, 2).some(textoCerto);
  const esquerda = parcelas(no.left);
  /* a esquerda só pode ser aberta se ela própria for texto; senão a primeira soma dela é uma conta */
  return [...(ehSoma(no.left) && !textoCerto(no.left) ? [no.left] : esquerda), ...(direitaEhTexto ? direita : [no.right])];
}
const temHtml = texto => /<\/?[a-z]/i.test(texto);

function arrumaFonte(fonte) {
  const comentarios = [];
  const ast = lerJs(fonte, { onComment: comentarios });
  const etiquetadas = new Set();
  walk.full(ast, no => no.type === 'TaggedTemplateExpression' && etiquetadas.add(no.quasi));

  const comEscape = texto => texto.replace(/[\\`]|\$\{/g, '\\$&').replace(/\n/g, '\\n');
  /* a parcela vira peças: { texto } (como se escreve entre crases) ou { no } (uma conta) */
  function pecasDaParcela(no) {
    if (no.type === 'Literal' && typeof no.value === 'string') return [{ texto: comEscape(no.value) }];
    if (no.type !== 'TemplateLiteral') return [{ no }];
    return no.quasis.flatMap((q, i) => {
      const texto = { texto: fonte.slice(q.start, q.end).replace(/\n/g, '\\n') };
      const conta = no.expressions[i];
      return conta ? [texto, ...(textoCerto(conta) ? parcelas(conta).flatMap(pecasDaParcela) : [{ no: semEmbrulho(conta) }])] : [texto];
    });
  }

  function monta(no) {
    const pecas = parcelas(no).flatMap(pecasDaParcela);
    const linhas = [];
    let atual = '';
    let cortes = []; // [posição, preferência]
    const guarda = () => {
      if (atual) linhas.push('`' + atual + '`');
      atual = '';
      cortes = [];
    };
    const cortaSePassou = () => {
      while (atual.length > LINHA) {
        const servem = cortes.filter(([onde, peso]) => onde > (peso > 2 ? 0 : MINIMO) && onde < atual.length);
        if (!servem.length) return;
        const melhor = Math.max(...servem.map(c => c[1]));
        const onde = Math.max(...servem.filter(c => c[1] === melhor).map(c => c[0]));
        linhas.push('`' + atual.slice(0, onde) + '`');
        atual = atual.slice(onde);
        cortes = cortes.filter(c => c[0] > onde).map(([p, peso]) => [p - onde, peso]);
      }
    };
    const poeTexto = texto => {
      for (const parte of texto.split(/(?=<[a-z])|(?=<\/)|(?<=\\n *)(?=\S)|(?= )/i)) {
        const antes = atual.slice(-1);
        const abreVazio = /<(?:div|td|tr|li|label|p|ul)>$/.test(atual); // <div><label...: melhor levar o <div> junto
        const abre = /^<[a-z]/i.test(parte);
        const peso = abre && abreVazio ? 2.5 : BLOCO.test(parte) ? 4 : abre ? (/[>n ]/.test(antes || '>') ? 3 : 1.2) : /^<\//.test(parte) ? (antes === '>' ? 1.5 : 0.5) : /^ [\w-]+=/.test(parte) ? 1 : 0;
        if (atual && antes !== '\\') cortes.push([atual.length, peso]);
        atual += parte;
        cortaSePassou();
      }
    };
    pecas.forEach((peca, i) => {
      if (peca.texto !== undefined) {
        if (peca.texto) poeTexto(peca.texto);
        return;
      }
      const codigo = rende(peca.no);
      const curta = codigo.length <= CONTA_CURTA && !codigo.includes('\n');
      const semTextoAntes = !atual && !linhas.length;
      const proxima = pecas[i + 1];
      const precisaFicarDentro = semTextoAntes && !textoCerto(peca.no) && !(proxima && proxima.texto);
      if (curta || precisaFicarDentro) {
        atual += '${' + codigo + '}';
        cortaSePassou();
        return;
      }
      guarda();
      linhas.push('(' + codigo + ')');
    });
    guarda();
    linhas.forEach((linha, i) => {
      const soUmaConta = i && /^`\$\{[^{}`]+\}`$/.test(linha);
      if (soUmaConta) linhas[i] = '(' + linha.slice(3, -2) + ')';
    });
    /* cabe numa linha só: não precisa do corte */
    const inteira = '`' + linhas.map(l => l.slice(1, -1)).join('') + '`';
    if (linhas.length > 1 && linhas.every(l => l[0] === '`') && inteira.length <= LINHA + 24) return inteira;
    if (linhas.length === 1 && linhas[0][0] === '(') return '`${' + linhas[0].slice(1, -1) + '}`';
    return linhas.length ? '(' + linhas.join(' +\n') + ')' : '``';
  }

  /* 'frase ' + 'curta' que cabe numa linha volta a ser uma frase só */
  const juntaFrase = no => {
    const partes = ehSoma(no) ? parcelas(no) : [];
    const cruas = partes.map(p => fonte.slice(p.start, p.end));
    const mesmasAspas = partes.length > 1 && partes.every(p => p.type === 'Literal') && cruas.every(c => c[0] === cruas[0][0]);
    const texto = cruas.map(c => c.slice(1, -1)).join('');
    const cabe = mesmasAspas && texto.length <= LINHA && !comentarios.some(c => c.start >= no.start && c.end <= no.end);
    return cabe ? cruas[0][0] + texto + cruas[0][0] : null;
  };

  const mereceArrumar = no => {
    if (!textoCerto(no) || !(ehSoma(no) || no.type === 'TemplateLiteral') || etiquetadas.has(no)) return false;
    const partes = parcelas(no);
    const soltos = comentarios.some(c => c.start >= no.start && c.end <= no.end && !partes.some(p => c.start >= p.start && c.end <= p.end));
    if (soltos) return false;
    const textos = partes.flatMap(pecasDaParcela).filter(p => p.texto !== undefined);
    if (!temHtml(textos.map(p => p.texto).join('§'))) return false;
    return no.end - no.start > LINHA + 20 || partes.length > 2;
  };
  /* o código de um nó, com os textos de HTML de dentro dele arrumados */
  function rende(no) {
    const trocas = [];
    const desce = n => {
      if (!n || typeof n.type !== 'string') return;
      const frase = juntaFrase(n);
      if (frase) {
        trocas.push([n.start, n.end, frase]);
        return;
      }
      if (mereceArrumar(n)) {
        trocas.push([n.start, n.end, monta(n)]);
        return;
      }
      for (const valor of Object.values(n)) {
        if (Array.isArray(valor)) valor.forEach(desce);
        else if (valor && typeof valor === 'object' && valor.type) desce(valor);
      }
    };
    desce(no);
    let codigo = '';
    let onde = no.start;
    for (const [inicio, fim, novo] of trocas.sort((a, b) => a[0] - b[0])) {
      codigo += fonte.slice(onde, inicio) + novo;
      onde = fim;
    }
    return codigo + fonte.slice(onde, no.end);
  }
  return rende({ ...ast, start: 0, end: fonte.length });
}

if (require.main === module) {
  for (const arquivo of process.argv.slice(2)) {
    const fonte = fs.readFileSync(arquivo, 'utf8');
    const novo = arrumaFonte(fonte);
    if (novo === fonte) continue;
    lerJs(novo); // se o resultado não fosse JavaScript válido, para aqui sem gravar
    fs.writeFileSync(arquivo, novo);
    console.log('arrumado', arquivo);
  }
}
