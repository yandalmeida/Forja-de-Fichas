// Tira um trecho de uma função comprida e faz dele uma função com nome, logo acima. Quem garante que nada muda é a análise de escopo:
// o que o trecho lê da função de fora vira parâmetro, o que ele cria e é usado depois vira o retorno, e a ferramenta se recusa quando
// não dá para ter certeza (variável que muda e está presa numa função interna, return no meio, break para fora, this...).
// Uso: node ferramentas/extrai-funcao.js plano.json [--so-conferir]
//   plano.json: { "src/app/x.js": [ { "de": 120, "ate": 180, "nome": "cartaoDeVida", "nota": "para o que serve" }, ... ] }
//   As linhas são as do arquivo como está agora. O trecho é uma ou mais instruções vizinhas inteiras, uma expressão inteira, ou
//   pedaços vizinhos de uma soma de textos. Com "assinatura": true só mostra os parâmetros e o retorno.
// Depois rode: npx prettier --write, node testes/sintaxe.js, node testes/lint.js, node testes/ordem.js e os testes da área.
'use strict';
const fs = require('fs');
const path = require('path');
const walk = require('acorn-walk');
const escopo = require('eslint-scope');
const { lerJs } = require('./ler-js');
const { textoCerto } = require('./texto-certo');

const RAIZ = path.join(__dirname, '..');
const ehFuncao = no => /Function/.test(no.type);
const dentroDe = (no, trecho) => no.start >= trecho.inicio && no.end <= trecho.fim;

/* os pedaços de a + b + c + d, na ordem (a soma é uma árvore torta para a esquerda) */
function pedacosDaSoma(no) {
  if (no.type === 'BinaryExpression' && no.operator === '+') return [...pedacosDaSoma(no.left), no.right];
  return [no];
}

/* acha o que as linhas de..ate cobrem: instruções vizinhas, uma expressão ou parte de uma soma de textos */
function achaTrecho(ast, de, ate) {
  let achado = null;
  const cobre = no => no.loc.start.line >= de && no.loc.end.line <= ate;
  walk.fullAncestor(ast, (no, _estado, pais) => {
    if (achado && achado.tipo === 'instrucoes') return;
    const lista = Array.isArray(no.body) ? no.body : no.type === 'SwitchCase' ? no.consequent : null;
    if (lista && no.type !== 'Program' && no.type !== 'ClassBody') {
      const dentro = lista.filter(cobre);
      if (dentro.length && dentro[0].loc.start.line === de && dentro[dentro.length - 1].loc.end.line === ate) {
        achado = { tipo: 'instrucoes', nos: dentro, lista, pais: [...pais] };
      }
    }
  });
  /* const x = <conta comprida>: o que sai é a conta */
  const unica = achado && achado.nos.length === 1 && achado.nos[0].type === 'VariableDeclaration' && achado.nos[0].declarations;
  if (unica && unica.length === 1 && unica[0].id.type === 'Identifier' && unica[0].init && !ehFuncao(unica[0].init)) {
    return { tipo: 'expressao', nos: [unica[0].init], pais: [...achado.pais, achado.nos[0]] };
  }
  /* const linha = item => { ... }: sai o corpo, e a função nova recebe também o que usava de fora */
  if (unica && unica.length === 1 && unica[0].init && unica[0].init.type === 'ArrowFunctionExpression') {
    const no = unica[0].init;
    const pais = [...achado.pais, achado.nos[0], no];
    if (no.body.type === 'BlockStatement') return { tipo: 'corpo', nos: no.body.body, lista: no.body.body, pais, troca: no.body };
    return { tipo: 'expressao', nos: [no.body], pais };
  }
  if (achado) {
    /* o return; do fim fica onde está: a função nova só faz o que vem antes */
    const ultimo = achado.nos[achado.nos.length - 1];
    if (achado.nos.length > 1 && ultimo.type === 'ReturnStatement' && !ultimo.argument) achado.nos.pop();
    return achado;
  }
  /* item => { ... }: o corpo da função passada para map, forEach... vira a função nova, que recebe também o que usava de fora */
  walk.fullAncestor(ast, (no, _estado, pais) => {
    if (no.type !== 'ArrowFunctionExpression' || no.loc.start.line !== de || no.loc.end.line !== ate) return;
    const instrucoes = no.body.type === 'BlockStatement';
    if (instrucoes) achado = { tipo: 'corpo', nos: no.body.body, lista: no.body.body, pais: [...pais], troca: no.body };
    else achado = { tipo: 'expressao', nos: [no.body], pais: [...pais] };
  });
  if (achado) return achado;
  walk.fullAncestor(ast, (no, _estado, pais) => {
    if (!/Expression$|Literal$/.test(no.type) || ehFuncao(no)) return;
    if (no.loc.start.line === de && no.loc.end.line === ate && (!achado || no.end - no.start > achado.inteira.end - achado.inteira.start)) {
      const pai = pais[pais.length - 2];
      if (pai && pai.type === 'Property' && pai.key === no) return;
      /* lista.map sem a chamada: sozinho, o método perde a lista */
      if (pai && pai.type === 'CallExpression' && pai.callee === no) return;
      /* x = <conta>: o que sai é a conta */
      const troca = no.type === 'AssignmentExpression' && no.operator === '=';
      achado = { tipo: 'expressao', nos: [troca ? no.right : no], pais: pais.slice(0, -1), inteira: no };
    }
  });
  if (achado) return achado;
  walk.fullAncestor(ast, (no, _estado, pais) => {
    if (no.type !== 'BinaryExpression' || no.operator !== '+') return;
    const pai = pais[pais.length - 2];
    if (pai && pai.type === 'BinaryExpression' && pai.operator === '+' && pai.left === no) return;
    const todos = pedacosDaSoma(no);
    const dentro = todos.filter(cobre);
    if (dentro.length < 2 || dentro[0].loc.start.line !== de || dentro[dentro.length - 1].loc.end.line !== ate) return;
    /* (a + b) + (c + d) só é igual a a + b + c + d se o começo de cada lado já é texto */
    if (!textoCerto(dentro[0]) || (todos[0] !== dentro[0] && !textoCerto(todos[0]))) return;
    achado = { tipo: 'expressao', nos: dentro, pais: [...pais], emParenteses: true };
  });
  return achado;
}

function recusa(texto) {
  throw new Error(texto);
}

/* return, await, this e break que saem do trecho */
function confereSaidas(trecho, ast) {
  const saidas = { retorna: false, comValor: false, espera: false };
  const alcance = (no, dentroDeLaco, dentroDeSwitch) => {
    if (!no || typeof no !== 'object') return;
    if (Array.isArray(no)) return no.forEach(x => alcance(x, dentroDeLaco, dentroDeSwitch));
    if (!no.type) return;
    if (no.type === 'ThisExpression') recusa('usa this');
    if (no.type === 'Identifier' && no.name === 'arguments') recusa('usa arguments');
    if (ehFuncao(no) && no.type !== 'ArrowFunctionExpression') return;
    if (ehFuncao(no)) {
      const antes = { ...saidas };
      Object.values(no).forEach(x => alcance(x, true, true));
      Object.assign(saidas, antes);
      return;
    }
    if (no.type === 'ReturnStatement') saidas.retorna = true;
    if (no.type === 'ReturnStatement' && no.argument) saidas.comValor = true;
    if (no.type === 'AwaitExpression' || (no.type === 'ForOfStatement' && no.await)) saidas.espera = true;
    if (no.type === 'YieldExpression') recusa('usa yield');
    if (no.type === 'BreakStatement' && (no.label || !(dentroDeLaco || dentroDeSwitch))) recusa('tem break para fora');
    if (no.type === 'ContinueStatement' && (no.label || !dentroDeLaco)) recusa('tem continue para fora');
    const laco = dentroDeLaco || /^(For|While|DoWhile)/.test(no.type);
    const chave = dentroDeSwitch || no.type === 'SwitchStatement';
    for (const [campo, valor] of Object.entries(no)) if (campo !== 'loc' && campo !== 'range') alcance(valor, laco, chave);
  };
  alcance(trecho.nos, false, false);
  return saidas;
}

const nomesDoTopo = gerente => new Set(gerente.scopes.find(e => e.type === 'module').variables.map(v => v.name));
const listaDeParametros = (parametros, menos) =>
  [...parametros.values()]
    .filter(v => v.name !== menos)
    .sort((a, b) => a.defs[0].name.start - b.defs[0].name.start)
    .map(v => v.name);

/* o trecho só vai juntando texto no fim de uma variável (h += ...): a função nova junta no texto dela e devolve */
function soAcumula(mudados, criados, alcance, trecho) {
  if (mudados.size !== 1 || criados.size) return null;
  const v = [...mudados.values()][0];
  const usos = v.references.filter(r => dentroDe(r.identifier, alcance));
  const juntas = new Set();
  let temTexto = false;
  walk.full({ type: 'BlockStatement', body: trecho.nos }, no => {
    if (no.type !== 'AssignmentExpression' || no.operator !== '+=' || no.left.type !== 'Identifier') return;
    juntas.add(no.left.start);
    if (no.left.name === v.name && textoCerto(no.right)) temTexto = true;
  });
  return temTexto && usos.every(r => juntas.has(r.identifier.start)) ? v.name : null;
}

/* parâmetros, retorno e quem é a função de fora */
function assinatura(ast, trecho, fonte) {
  const gerente = escopo.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
  const alcance = { inicio: trecho.nos[0].start, fim: trecho.nos[trecho.nos.length - 1].end };
  /* o primeiro ou o último pedaço da soma pode estar entre parênteses, que não fazem parte do nó */
  if (trecho.emParenteses) {
    const primeiro = trecho.nos[0];
    const ultimo = trecho.nos[trecho.nos.length - 1];
    const abre = fonte.slice(0, primeiro.start).match(/\(\s*$/);
    if (abre && /^\s*\)/.test(fonte.slice(primeiro.end))) alcance.inicio -= abre[0].length;
    const fecha = fonte.slice(ultimo.end).match(/^\s*\)/);
    if (fecha && /\(\s*$/.test(fonte.slice(0, ultimo.start))) alcance.fim += fecha[0].length;
  }
  const funcoes = trecho.pais.filter(ehFuncao);
  if (!funcoes.length) recusa('não está dentro de uma função');
  const dona = funcoes[funcoes.length - 1];
  const topo = no => ast.body.find(x => x.start <= no.start && x.end >= no.end);
  const funcaoDe = e => {
    let atual = e;
    while (atual && atual.type !== 'function' && atual.type !== 'module') atual = atual.upper;
    return atual;
  };
  const parametros = new Map();
  const mudados = new Map();
  const criados = new Map();
  for (const e of gerente.scopes) {
    for (const r of e.references) {
      const v = r.resolved;
      if (!v || v.scope.type === 'module' || v.scope.type === 'global' || !v.defs.length) continue;
      const criadoDentro = v.defs.every(d => dentroDe(d.name, alcance));
      const usoDentro = dentroDe(r.identifier, alcance);
      if (usoDentro && !criadoDentro) (r.isWrite() ? mudados : parametros).set(v.name, v);
      if (usoDentro && !criadoDentro && r.isRead()) parametros.set(v.name, v);
      if (!usoDentro && criadoDentro) criados.set(v.name, v);
    }
  }
  const nestaFuncao = (r, v) => funcaoDe(r.from) === funcaoDe(v.scope);
  for (const [nome, v] of new Map([...parametros, ...mudados])) {
    const def = v.defs[0];
    if (def.type !== 'FunctionName' && def.name.start > alcance.fim) recusa(`${nome} é criada depois do trecho`);
    if (def.type === 'Variable' && def.node.start <= alcance.inicio && def.node.end >= alcance.fim) recusa(`${nome} ainda está sendo criada`);
    const escritas = v.references.filter(r => r.isWrite() && !r.init);
    const presa = v.references.some(r => !nestaFuncao(r, v) && dentroDe(r.identifier, alcance) && funcaoDe(r.from).block.start >= alcance.inicio);
    const mudaEmOutra = escritas.some(r => {
      const onde = funcaoDe(r.from).block;
      return onde !== dona && !(onde.start <= dona.start && onde.end >= dona.end);
    });
    if (mudaEmOutra) recusa(`${nome} é mudada por uma função interna`);
    if (presa && escritas.length) recusa(`${nome} muda e está presa numa função interna do trecho`);
    const lidaPorOutra = v.references.some(r => {
      const onde = funcaoDe(r.from).block;
      return onde !== dona && !(onde.start <= dona.start && onde.end >= dona.end);
    });
    if (mudados.has(nome) && lidaPorOutra) recusa(`${nome} muda no trecho e outra função interna a lê`);
    /* variável de uma função ainda mais de fora: pode mudar por fora enquanto o trecho roda */
    if (funcaoDe(v.scope).block !== dona && mudados.has(nome)) recusa(`${nome} é de uma função mais de fora e muda aqui`);
  }
  for (const [nome, v] of criados) {
    const escritas = v.references.filter(r => r.isWrite() && !r.init);
    const presa = v.references.some(r => !nestaFuncao(r, v));
    if (escritas.length && presa) recusa(`${nome} nasce no trecho, muda e está presa numa função interna`);
    if (v.defs[0].type === 'FunctionName') recusa(`a função ${nome} nasce no trecho e é usada fora`);
  }
  const acumula = soAcumula(mudados, criados, alcance, trecho);
  if (acumula)
    return { alcance, dona, topo: topo(dona), acumula, parametros: listaDeParametros(parametros, acumula), devolve: [], nomesDoTopo: nomesDoTopo(gerente) };
  if (mudados.size && criados.size) recusa(`muda (${[...mudados.keys()]}) e cria (${[...criados.keys()]}) coisas usadas depois`);
  const usadaDepois = v =>
    v.references.some(
      r => !dentroDe(r.identifier, alcance) && r.isRead() && (r.identifier.start > alcance.fim || trecho.pais.some(p => /^(For|While|DoWhile)/.test(p.type)))
    );
  const devolveMudados = [...mudados].filter(([, v]) => usadaDepois(v)).map(([nome]) => nome);
  for (const [nome, v] of mudados) {
    /* precisa do valor de antes: pode ser que o trecho só mude às vezes */
    if (v.defs[0].type !== 'FunctionName') parametros.set(nome, v);
  }
  return {
    alcance,
    dona,
    topo: topo(dona),
    parametros: listaDeParametros(parametros),
    devolve: criados.size ? [...criados.keys()] : devolveMudados,
    criados: criados.size > 0,
    muda: mudados.size > 0,
    usosDoDevolvido: devolveMudados.length === 1 && mudados.get(devolveMudados[0]).references.filter(r => dentroDe(r.identifier, alcance)).length,
    reatribuidos: [...criados.values()].some(v => v.references.some(r => r.isWrite() && !r.init && !dentroDe(r.identifier, alcance))),
    nomesDoTopo: nomesDoTopo(gerente)
  };
}

/* o trecho termina em x = <conta> e só ali usa x: a função nova devolve a conta */
function contaFinal(trecho, nome, usos) {
  const ultimo = trecho.nos[trecho.nos.length - 1];
  const troca = trecho.tipo === 'instrucoes' && ultimo.type === 'ExpressionStatement' && ultimo.expression;
  if (!troca || troca.type !== 'AssignmentExpression' || troca.operator !== '=' || troca.left.name !== nome) return null;
  return usos === 1 ? troca.right : null;
}

/* { novaFuncao, chamada, posicao }: o texto da função nova e o que fica no lugar do trecho */
function extrai(fonte, ast, pedido) {
  const trecho = achaTrecho(ast, pedido.de, pedido.ate);
  if (!trecho) recusa('as linhas não cobrem instruções nem uma expressão inteiras');
  const a = assinatura(ast, trecho, fonte);
  if (a.nomesDoTopo.has(pedido.nome)) recusa('já existe esse nome no arquivo');
  const saidas = confereSaidas(trecho, ast);
  const corpoDaDona = a.dona.body.body || [];
  const noFim = trecho.tipo !== 'expressao' && trecho.lista === corpoDaDona && trecho.nos[trecho.nos.length - 1] === corpoDaDona[corpoDaDona.length - 1];
  /* logo depois do trecho vem um return sem valor: sair antes dá no mesmo */
  const seguinte = trecho.lista && trecho.lista[trecho.lista.indexOf(trecho.nos[trecho.nos.length - 1]) + 1];
  const saiEmSeguida = seguinte && seguinte.type === 'ReturnStatement' && !seguinte.argument && !saidas.comValor && !a.devolve.length;
  if (saidas.retorna && !noFim && !saiEmSeguida) recusa('tem return no meio da função');
  const texto = fonte.slice(a.alcance.inicio, a.alcance.fim);
  const args = a.parametros.join(', ');
  const chamada = `${saidas.espera ? 'await ' : ''}${pedido.nome}(${args})`;
  const cabeca = `${pedido.nota ? `/* ${pedido.nota} */\n` : ''}${saidas.espera ? 'async ' : ''}function ${pedido.nome}(${args}) {\n`;
  if (trecho.tipo === 'expressao' && a.muda) recusa('a expressão muda uma variável de fora');
  if (trecho.tipo === 'expressao') {
    /* o que vier entre parênteses em volta do trecho fica de fora */
    return { ...a, novaFuncao: `${cabeca}return (${texto});\n}\n`, chamada };
  }
  const conta = !a.criados && a.devolve.length === 1 && contaFinal(trecho, a.devolve[0], a.usosDoDevolvido);
  if (conta) {
    const antes = fonte.slice(a.alcance.inicio, trecho.nos[trecho.nos.length - 1].start);
    const semAlvo = lista => lista.filter(x => x !== a.devolve[0]).join(', ');
    const nova = cabeca.replace(`(${args})`, `(${semAlvo(a.parametros)})`);
    const chamadaNova = chamada.replace(`(${args})`, `(${semAlvo(a.parametros)})`);
    return { ...a, novaFuncao: `${nova}${antes}return (${fonte.slice(conta.start, conta.end)});\n}\n`, chamada: `${a.devolve[0]} = ${chamadaNova};` };
  }
  if (trecho.tipo === 'corpo') {
    a.alcance = { inicio: trecho.troca.start, fim: trecho.troca.end };
    return { ...a, novaFuncao: `${cabeca}${texto}\n}\n`, chamada };
  }
  if (a.acumula) {
    const v = a.acumula;
    return { ...a, novaFuncao: `${cabeca}let ${v} = '';\n${texto}\nreturn ${v};\n}\n`, chamada: `${v} += ${chamada};` };
  }
  if (saidas.retorna && !saiEmSeguida) return { ...a, novaFuncao: `${cabeca}${texto}\n}\n`, chamada: `return ${chamada};` };
  if (!a.devolve.length) return { ...a, novaFuncao: `${cabeca}${texto}\n}\n`, chamada: `${chamada};` };
  const unico = a.devolve.length === 1;
  const lista = unico ? a.devolve[0] : `{ ${a.devolve.join(', ')} }`;
  const recebe = a.criados ? `${a.reatribuidos ? 'let' : 'const'} ${lista} = ${chamada};` : unico ? `${lista} = ${chamada};` : `(${lista} = ${chamada});`;
  return { ...a, novaFuncao: `${cabeca}${texto}\nreturn ${lista};\n}\n`, chamada: recebe };
}

/* antes da função de fora vem, colado, o comentário dela: a função nova entra antes dele */
function antesDoComentario(fonte, posicao, comentarios) {
  let inicio = posicao;
  for (const c of [...comentarios].reverse()) if (c.fim <= inicio && /^[ \t]*\n?[ \t]*$/.test(fonte.slice(c.fim, inicio))) inicio = c.inicio;
  return inicio;
}

function extraiDoArquivo(arquivo, pedidos, soConferir) {
  let fonte = fs.readFileSync(arquivo, 'utf8');
  let falhas = 0;
  for (const pedido of [...pedidos].sort((x, y) => y.de - x.de || x.ate - y.ate)) {
    const comentarios = [];
    const ast = lerJs(fonte, { ranges: true, locations: true, onComment: (_b, _t, inicio, fim) => comentarios.push({ inicio, fim }) });
    try {
      const r = extrai(fonte, ast, pedido);
      console.log(`${pedido.nome}(${r.parametros.join(', ')})${r.devolve.length ? ' → ' + r.devolve.join(', ') : ''}  [${pedido.de}-${pedido.ate}]`);
      if (soConferir) continue;
      const topo = antesDoComentario(fonte, r.topo.start, comentarios);
      fonte =
        fonte.slice(0, topo) +
        r.novaFuncao +
        fonte.slice(topo, r.alcance.inicio) +
        r.chamada +
        fonte.slice(r.alcance.fim).replace(/^;/, /;$/.test(r.chamada) ? '' : ';');
      lerJs(fonte);
      /* os pedidos que faltam: o trecho virou uma linha, e a função nova entrou acima da de fora */
      const somadas = r.novaFuncao.split('\n').length - 1;
      const linhaDoTopo = fonte.slice(0, topo).split('\n').length;
      for (const p of pedidos) {
        if (p.feito || p === pedido) continue;
        if (p.de <= pedido.de && p.ate >= pedido.ate) p.ate -= pedido.ate - pedido.de;
        if (p.de >= linhaDoTopo) {
          p.de += somadas;
          p.ate += somadas;
        }
      }
      pedido.feito = true;
    } catch (erro) {
      falhas++;
      console.log(`RECUSADO ${pedido.nome} [${pedido.de}-${pedido.ate}]: ${erro.message}`);
    }
  }
  if (!soConferir) fs.writeFileSync(arquivo, fonte);
  return falhas;
}

if (require.main === module) {
  const plano = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  let falhas = 0;
  for (const [arquivo, pedidos] of Object.entries(plano)) {
    console.log(arquivo);
    falhas += extraiDoArquivo(path.join(RAIZ, arquivo), pedidos, process.argv.includes('--so-conferir'));
  }
  process.exit(falhas ? 1 : 0);
}
module.exports = { extrai, achaTrecho };
