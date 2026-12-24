// Dá nome às variáveis locais de uma ou duas letras quando dá para saber o que elas guardam: const c = calcula(f) vira
// const contas = calcula(ficha). De onde vem a certeza: a conta que criou a variável, a propriedade lida (o.dados), a lista
// percorrida (f.armas.forEach) e, para parâmetros, o que as chamadas passam e para quem o valor é passado adiante.
// Só mexe em variáveis que atravessam pelo menos MINIMO linhas; as de uma linha só (x => x.nome) já se leem bem.
// Uso: node ferramentas/nomes-locais.js [--so-conferir] [pasta ou arquivo de src ...]
// Depois: npx prettier --write, node ferramentas/mesmo-codigo.js HEAD --locais (prova que só nomes locais mudaram), testes/*.js.
'use strict';
const fs = require('fs');
const path = require('path');
const walk = require('acorn-walk');
const escopo = require('eslint-scope');
const { lerJs } = require('./ler-js');

const RAIZ = path.join(__dirname, '..');
const MINIMO = 4;
const curto = nome => nome.length <= 2 && !['id', 'el', 'ok', 'pv', 'ca', 'cd', 'de', 'nv', 'eu', 'on', 'uid', '$'].includes(nome);

/* o que cada função devolve */
const DEVOLVE = {
  ficha: 'fichaAberta minhaFicha arrumaFicha cpArrumaFicha clonaFicha fichaPorId',
  contas: 'calcula cpCalcula',
  info: 'infoDoToken',
  celula: 'tamanhoDaCelula',
  grade: 'gradeDoMapa',
  largura: 'larguraDoMapa',
  altura: 'alturaDoMapa',
  iniciativa: 'objetoDaIniciativa',
  economia: 'economiaDe',
  config: 'configDoCombate configDaLuz',
  masmorra: 'masmorraDe',
  especie: 'especieDe',
  antecedente: 'antecedenteDe',
  sistema: 'sistemaAtual',
  tipos: 'tiposDe',
  psionico: 'contaDoPsionico',
  recursos: 'recursosDaFicha',
  dadosDoMembro: 'fichaDoMembro',
  busca: 'tiraAcentos',
  geometria: 'geometriaDaArea',
  edicao: 'edicaoDoTomo edicaoDoAlmanaque',
  disputa: 'rolaDisputa',
  transformacao: 'transformacaoAtiva',
  arma: 'dadosDaArma',
  token: 'meuTokenNaCena tokenDaFichaAberta',
  elemento: '$',
  regras: 'regrasDaMesa',
  montaria: 'montariaDe',
  rolagem: 'rolaExpressao cpRolaDado',
  opcoes: 'opcoesDeFeitico escOpcoes escGrupos situacaoOpcoes',
  usos: 'usosDoMonstro',
  limite: 'limiteDeMovimento',
  manobra: 'manobraInfo',
  petiscos: 'contaDosPetiscos',
  ataque: 'contaDoAtaque',
  entradas: 'entradasDaIniciativa',
  magiaDoLivro: 'magiaDoCatalogo',
  conta: 'contaDaMagia',
  pericia: 'cpPericiaDe',
  ponto: 'pontoNoMapa',
  condicoes: 'condicoesDe',
  veiculo: 'veiculoDoCatalogo',
  efeitos: 'efeitosDoToken',
  estado: 'estadoDo',
  almanaque: 'leAlmanaque',
  pedacos: 'rotaDoTomo',
  extras: 'extrasDoAtaque',
  tracos: 'tracosDe'
};
const FUNCAO = new Map(Object.entries(DEVOLVE).flatMap(([papel, nomes]) => nomes.split(' ').map(n => [n, papel])));

/* abreviações que o código usa sempre com o mesmo sentido */
const ABREVIACOES = { tx: 'texto', nm: 'nome', tk: 'token', tp: 'tipo', mx: 'maximo', lv: 'nivel', ed: 'edicao', tt: 'titulo', qt: 'quantidade' };
/* L que nasce como lista, h que nasce como texto de HTML */
function peloJeito(v) {
  if (Object.hasOwn(ABREVIACOES, v.name)) return ABREVIACOES[v.name];
  const def = v.defs[0];
  const inicio = def.type === 'Variable' && semCadeia(def.node.init);
  if (!inicio) return null;
  const metodo = inicio.type === 'CallExpression' && inicio.callee.type === 'MemberExpression' && inicio.callee.property.name;
  if (v.name === 'L' && (inicio.type === 'ArrayExpression' || /^(filter|map|flatMap|slice|sort|concat|entries|values|keys)$/.test(metodo))) return 'lista';
  const textoDeTela = inicio.type === 'TemplateLiteral' || inicio.type === 'BinaryExpression' || inicio.value === '';
  return v.name === 'h' && textoDeTela && v.references.some(r => r.isWrite() && !r.init) ? 'html' : null;
}

/* um elemento de cada lista (f.armas[i], f.armas.find(...), MAPA.toks.values()) */
const UM_DE = {
  armas: 'arma',
  itens: 'item',
  magias: 'magia',
  classes: 'classe',
  defesa: 'defesa',
  toks: 'token',
  notas: 'nota',
  recursos: 'recurso',
  companheiros: 'companheiro',
  invocacoes: 'invocacao',
  fichas: 'ficha',
  CRIACOES: 'criacao',
  membrosDaMesa: 'membro',
  alvos: 'alvo',
  periciasEscolhidas: 'pericia',
  transformacoes: 'transformacao',
  grupos: 'grupo',
  cyber: 'implante',
  veic: 'veiculo',
  tl: 'talento',
  feats: 'caracteristica',
  L: null
};
const OBJETOS = 'OBJETOS_DA_MESA';
const PROPRIEDADES_QUE_NOMEIAM =
  /^(dados|dataset|dono|membro|tipo|nome|nivel|classe|classes|especie|alvos|souMestre|mestre|target|value|armas|itens|magias|defesa|rascunho|passo|tema|cor|lado|largura|altura|papel|metodo|estado|regras|texto|titulo|length)$/;
const OUTRO_NOME = { target: 'elemento', value: 'valor', length: 'quantos', dataset: 'dadosDoBotao' };

function arquivosJs(alvo) {
  if (fs.statSync(alvo).isFile()) return [alvo];
  return fs.readdirSync(alvo).flatMap(n => (fs.statSync(path.join(alvo, n)).isDirectory() || n.endsWith('.js') ? arquivosJs(path.join(alvo, n)) : []));
}
const ehFuncao = no => no && /Function/.test(no.type);
const semCadeia = no => (no && no.type === 'ChainExpression' ? no.expression : no);

/* a lista por baixo de [...x.values()].filter(...): devolve o nome da lista */
function listaDe(no) {
  no = semCadeia(no);
  if (!no) return null;
  if (no.type === 'Identifier') return no.name;
  if (no.type === 'LogicalExpression') return listaDe(no.operator === '||' ? no.left : no.right);
  if (no.type === 'ArrayExpression' && no.elements.length === 1 && no.elements[0] && no.elements[0].type === 'SpreadElement')
    return listaDe(no.elements[0].argument);
  if (no.type === 'CallExpression' && no.callee.type === 'MemberExpression' && !no.callee.computed) {
    const metodo = no.callee.property.name;
    if (/^(filter|slice|values|sort|reverse|concat)$/.test(metodo)) {
      if (no.callee.object.name === 'Object') return listaDe(no.arguments[0]);
      return listaDe(no.callee.object);
    }
    return null;
  }
  if (no.type === 'MemberExpression' && !no.computed) {
    if (no.object.name === OBJETOS && no.property.name === 'm') return OBJETOS;
    return no.property.name;
  }
  return null;
}
const umDe = lista => (lista === OBJETOS ? 'objeto' : Object.hasOwn(UM_DE, lista || '') ? UM_DE[lista] : null);

/* o papel do valor que uma expressão dá; papelDaVariavel resolve as que já têm papel */
function papelDe(no, papelDaVariavel) {
  no = semCadeia(no);
  if (!no) return null;
  if (no.type === 'AwaitExpression') return papelDe(no.argument, papelDaVariavel) || (chamaBanco(no.argument) ? 'resposta' : null);
  if (no.type === 'Identifier') return papelDaVariavel(no);
  if (no.type === 'LogicalExpression') return papelDe(no.operator === '&&' ? no.right : no.left, papelDaVariavel);
  if (no.type === 'CallExpression') {
    if (no.callee.type === 'Identifier') return FUNCAO.get(no.callee.name) || null;
    if (no.callee.type !== 'MemberExpression' || no.callee.computed) return null;
    const metodo = no.callee.property.name;
    if (metodo === 'get' || metodo === 'find' || metodo === 'pop') return umDe(listaDe(no.callee.object));
    if (/^(querySelector|closest|getElementById|createElement)$/.test(metodo)) return 'elemento';
    return null;
  }
  if (no.type === 'MemberExpression') {
    if (no.computed) return umDe(listaDe(no.object));
    const nome = no.property.name;
    if (!PROPRIEDADES_QUE_NOMEIAM.test(nome)) return null;
    return OUTRO_NOME[nome] || nome;
  }
  return null;
}
function chamaBanco(no) {
  let tem = false;
  walk.simple(no, { Identifier: x => (tem = tem || x.name === 'SUPABASE') });
  return tem;
}

/* tudo o que se sabe de um arquivo: variáveis locais e onde cada identificador aponta */
function leArquivo(arquivo) {
  const fonte = fs.readFileSync(arquivo, 'utf8');
  const ast = lerJs(fonte, { ranges: true, locations: true });
  const gerente = escopo.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
  const variavelEm = new Map();
  for (const e of gerente.scopes) {
    for (const v of e.variables) for (const i of v.identifiers) variavelEm.set(i.start, v);
    for (const r of e.references) if (r.resolved) variavelEm.set(r.identifier.start, r.resolved);
  }
  const pais = new Map();
  walk.fullAncestor(ast, (no, _e, lista) => pais.set(no, lista[lista.length - 2]));
  return { arquivo, fonte, ast, gerente, variavelEm, pais };
}
const ehLocal = v => v && v.scope.type !== 'module' && v.scope.type !== 'global' && v.identifiers.length > 0;

function descobrePapeis(arquivos) {
  const provas = new Map(); // variável -> Set de papéis
  const papeis = new Map();
  const funcoes = new Map(); // nome global -> [{ parametros }]
  const anota = (v, papel) => {
    if (!ehLocal(v) || !papel) return;
    if (!provas.has(v)) provas.set(v, new Set());
    provas.get(v).add(papel);
  };
  for (const a of arquivos) {
    const poe = (nome, no) =>
      funcoes.set(nome, [
        ...(funcoes.get(nome) || []),
        no.params.map(p => (p.type === 'AssignmentPattern' ? p.left : p)).map(p => (p.type === 'Identifier' ? a.variavelEm.get(p.start) : null))
      ]);
    for (const no of a.ast.body) {
      if (no.type === 'FunctionDeclaration') poe(no.id.name, no);
      if (no.type === 'VariableDeclaration') for (const d of no.declarations) if (ehFuncao(d.init) && d.id.name) poe(d.id.name, d.init);
    }
  }
  /* uma variável tem papel quando todas as provas dizem o mesmo */
  const papelDaVariavel = v => papeis.get(v) || null;
  for (let rodada = 0; rodada < 6; rodada++) {
    for (const a of arquivos) {
      const daVariavel = no => papelDaVariavel(a.variavelEm.get(no.start));
      walk.full(a.ast, no => {
        if (no.type === 'VariableDeclarator' && no.init && no.id.type === 'Identifier') anota(a.variavelEm.get(no.id.start), papelDe(no.init, daVariavel));
        if (no.type === 'AssignmentExpression' && no.operator === '=' && no.left.type === 'Identifier') {
          anota(a.variavelEm.get(no.left.start), papelDe(no.right, daVariavel) || 'outro');
        }
        if (no.type === 'Property' && ehFuncao(no.value) && a.pais.get(a.pais.get(no)) && ehListaDeAcoes(a.pais.get(a.pais.get(no)))) {
          no.value.params.forEach((p, i) => p.type === 'Identifier' && i < 2 && anota(a.variavelEm.get(p.start), i ? 'evento' : 'botao'));
        }
        if (no.type === 'ForOfStatement' && no.left.type === 'VariableDeclaration' && no.left.declarations[0].id.type === 'Identifier') {
          anota(a.variavelEm.get(no.left.declarations[0].id.start), umDe(listaDe(no.right)));
        }
        if (no.type !== 'CallExpression') return;
        if (no.callee.type === 'MemberExpression' && !no.callee.computed) {
          const metodo = no.callee.property.name;
          const volta = no.arguments[0];
          const primeiro = ehFuncao(volta) && volta.params[0];
          if (primeiro && primeiro.type === 'Identifier' && /^(map|forEach|filter|find|some|every|flatMap|findIndex)$/.test(metodo)) {
            anota(a.variavelEm.get(primeiro.start), umDe(listaDe(no.callee.object)));
          }
        }
        const ouve = no.callee.name === 'addEventListener' || (no.callee.property && no.callee.property.name === 'addEventListener');
        if (ouve && ehFuncao(no.arguments[1]) && no.arguments[1].params[0] && no.arguments[1].params[0].type === 'Identifier') {
          anota(a.variavelEm.get(no.arguments[1].params[0].start), 'evento');
        }
        if (no.callee.type !== 'Identifier' || ehLocal(a.variavelEm.get(no.callee.start))) return;
        const donas = funcoes.get(no.callee.name);
        if (!donas) return;
        no.arguments.forEach((arg, i) => {
          for (const parametros of donas) {
            const parametro = parametros[i];
            if (!parametro) continue;
            anota(parametro, papelDe(arg, daVariavel));
            if (arg.type === 'Identifier') {
              const passada = a.variavelEm.get(arg.start);
              if (ehLocal(passada) && passada.defs[0].type === 'Parameter' && papeis.get(parametro)) anota(passada, papeis.get(parametro));
            }
          }
        });
      });
    }
    papeis.clear();
    for (const [v, lista] of provas) if (lista.size === 1 && !lista.has('outro')) papeis.set(v, [...lista][0]);
    for (const v of SEMENTES(funcoes)) if (!provas.has(v[0]) || provas.get(v[0]).size <= 1) papeis.set(v[0], v[1]);
  }
  return papeis;
}
/* funções que dizem o que recebem */
const SEMENTES = funcoes =>
  [
    ['calcula', 0, 'ficha'],
    ['salvaFicha', 0, 'ficha'],
    ['ehCpr', 0, 'ficha'],
    ['ehSw', 0, 'ficha'],
    ['cpCalcula', 0, 'ficha'],
    ['cpSalvaFicha', 0, 'ficha'],
    ['infoDoToken', 0, 'token'],
    ['salvaDadosDoToken', 0, 'token'],
    ['gravaEconomia', 0, 'token'],
    ['economiaDe', 0, 'token']
  ].flatMap(([nome, i, papel]) => (funcoes.get(nome) || []).map(p => [p[i], papel]).filter(p => ehLocal(p[0])));
const ehListaDeAcoes = no =>
  no &&
  no.type === 'CallExpression' &&
  no.callee.type === 'MemberExpression' &&
  no.callee.object.name === 'Object' &&
  no.arguments[0] &&
  no.arguments[0].name === 'act';

const ehPar = (alcance, nome) => (nome === 'a' || nome === 'b') && ['a', 'b'].every(n => alcance.variables.some(v => v.name === n));

/* troca os nomes de um arquivo, sem deixar um nome novo esconder outro */
function trocaNoArquivo(a, papeis) {
  const nomeNovo = new Map();
  const nomeDe = v => nomeNovo.get(v) || v.name;
  const linhas = v => {
    const L = [...v.identifiers, ...v.references.map(r => r.identifier)].map(i => i.loc.start.line);
    return Math.max(...L) - Math.min(...L) + 1;
  };
  const dentro = (e, dono) => {
    for (let x = e; x; x = x.upper) if (x === dono) return true;
    return false;
  };
  const cabe = (v, nome) => {
    if (v.scope.variables.some(o => o !== v && nomeDe(o) === nome)) return false;
    /* quem usa esse nome aqui dentro apontando para fora passaria a ver a variável nova */
    for (const e of a.gerente.scopes) {
      if (!dentro(e, v.scope)) continue;
      for (const r of e.references) {
        if (r.resolved === v) continue;
        const nomeUsado = r.resolved ? nomeDe(r.resolved) : r.identifier.name;
        if (nomeUsado === nome && !(r.resolved && dentro(r.resolved.scope, v.scope))) return false;
      }
    }
    /* quem usa a variável de dentro de um bloco que já tem outra com esse nome passaria a ver a outra */
    for (const r of v.references) {
      for (let e = r.from; e && e !== v.scope; e = e.upper) if (e.variables.some(o => nomeDe(o) === nome)) return false;
    }
    return true;
  };
  for (const e of a.gerente.scopes) {
    for (const v of e.variables) {
      if (!ehLocal(v) || !curto(v.name) || linhas(v) < MINIMO) continue;
      const nome = papeis.get(v) || peloJeito(v);
      if (!nome) continue;
      if (ehPar(e, v.name)) continue; // (a, b): dar nome a um só confunde
      if (nome !== v.name && cabe(v, nome)) nomeNovo.set(v, nome);
    }
  }
  const trocas = new Map();
  for (const [v, nome] of nomeNovo) for (const i of [...v.identifiers, ...v.references.map(r => r.identifier)]) trocas.set(i.start, [i.start, i.end, nome]);
  walk.full(a.ast, no => {
    if (no.type !== 'ObjectExpression' && no.type !== 'ObjectPattern') return;
    for (const p of no.properties)
      if (p.shorthand && trocas.has(p.start)) trocas.set(p.start, [p.key.start, p.key.end, `${p.key.name}: ${trocas.get(p.start)[2]}`]);
  });
  let novo = a.fonte;
  for (const [inicio, fim, texto] of [...trocas.values()].sort((x, y) => y[0] - x[0])) novo = novo.slice(0, inicio) + texto + novo.slice(fim);
  lerJs(novo);
  return { novo, quantas: nomeNovo.size, nomes: [...nomeNovo.values()] };
}

if (require.main === module) {
  const opcoes = process.argv.slice(2);
  const alvos = opcoes.filter(x => !x.startsWith('--')).map(x => path.resolve(x));
  const todos = [...arquivosJs(path.join(RAIZ, 'src/app')), ...arquivosJs(path.join(RAIZ, 'src/mod'))]
    .filter(x => !/bestiario-sw5e|\d-ponte\.js$/.test(x))
    .map(leArquivo);
  const papeis = descobrePapeis(todos);
  const conta = {};
  let total = 0;
  for (const a of todos) {
    if (alvos.length && !alvos.some(x => a.arquivo.startsWith(x))) continue;
    const { novo, quantas, nomes } = trocaNoArquivo(a, papeis);
    total += quantas;
    for (const n of nomes) conta[n] = (conta[n] || 0) + 1;
    if (!opcoes.includes('--so-conferir') && quantas) fs.writeFileSync(a.arquivo, novo);
  }
  const resumo = Object.entries(conta).sort((x, y) => y[1] - x[1]);
  console.log(`${total} variáveis locais com nome novo: ${resumo.map(x => x.join(' ')).join(', ')}`);
}
