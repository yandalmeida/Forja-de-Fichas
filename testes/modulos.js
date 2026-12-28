// Confere os módulos com ponte (src/mod/mesa, ficha, núcleo...), que são publicados em pedaços e usam os nomes uns dos outros pelo window
// (pedacosDoModulo, ferramentas/montar.js). Uso: node testes/modulos.js  (precisa de: npm i --no-save acorn eslint globals)
// O que daria errado sem ninguém notar:
//   - declaração que o montador não acha (duas numa linha só, ou recuada): o nome não chega aos outros pedaços;
//   - nome igual ao de uma variável do site ou do navegador (status, name...): um pedaço leria a outra coisa;
//   - código que, ao carregar, usa um nome de um pedaço que vem depois;
//   - código que, ao carregar, usa um const ou let declarado mais abaixo no mesmo pedaço;
//   - função do módulo trocada com `nome = ...`: a troca não chegaria ao pedaço em que ela nasceu.
'use strict';
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const escopos = require('eslint-scope');
const globals = require('globals');
const { modulos, modulosPublicados, arquivos, SRC } = require('../ferramentas/montar');

const erros = [];
const arvore = cod => acorn.parse(cod, { ecmaVersion: 'latest', sourceType: 'module', ranges: true });
const ehFuncao = no => /Function/.test(no.type);

/* nomes declarados no topo: nome → 'let', 'const' ou 'function' */
function nomesDeTopo(corpo) {
  const nomes = new Map();
  for (const parte of corpo) {
    if (parte.id) nomes.set(parte.id.name, 'function');
    for (const d of parte.declarations || []) nomes.set(d.id.name || '(desestruturado)', parte.kind);
  }
  return nomes;
}

/* nomes que não são funções da base do site: um nome igual num módulo com ponte taparia (ou seria tapado por) ele */
const doSite = new Map();
/* funções de verdade da base (as das pontes são provisórias e o módulo as troca de propósito): nome repetido num módulo trocaria a da base */
const funcoesDaBase = new Map();
for (const arquivo of arquivos(path.join(SRC, 'app'))) {
  for (const [nome, tipo] of nomesDeTopo(arvore(fs.readFileSync(arquivo, 'utf8')).body)) {
    if (tipo !== 'function') doSite.set(nome, path.relative(SRC, arquivo));
    else if (!/ponte/.test(path.basename(arquivo))) funcoesDaBase.set(nome, path.relative(SRC, arquivo));
  }
}

/* O que o código usa já no carregamento: `lidos` são os nomes fora de funções (o valor é pego na hora, mesmo que só para guardar num ouvinte);
   `chamados`, os que rodam na hora. Função dentro de addEventListener, setTimeout ou guardada roda depois: não conta. */
const RODAM_NA_HORA = /^(map|forEach|filter|some|every|find|findIndex|flatMap|reduce|sort)$/;
function usadosAgora(no, sai) {
  if (!no || typeof no.type !== 'string' || ehFuncao(no)) return;
  if (no.type === 'Identifier') sai.lidos.add(no.name);
  if (no.type === 'CallExpression' || no.type === 'NewExpression') {
    const metodo = no.callee.property && no.callee.property.name;
    const rodam = [no.callee, ...(RODAM_NA_HORA.test(metodo) ? no.arguments : [])];
    for (const f of rodam) {
      if (f.type === 'Identifier') sai.chamados.add(f.name);
      else if (ehFuncao(f)) usadosAgora(f.body, sai);
    }
  }
  for (const chave in no) {
    if ((chave === 'property' || chave === 'key') && !no.computed) continue;
    for (const filho of [no[chave]].flat()) usadosAgora(filho, sai);
  }
}

const publicados = modulosPublicados();
/* Dois módulos com o mesmo nome: vale o que carregar por último, e a função do outro some. Foi assim que a magia da Oficina
   apagou a conta de "magia pronta" da mesa (26/12/2026). */
const moduloDoNome = new Map();
for (const modulo of modulos().filter(m => m.temPonte)) {
  const pedacos = publicados.filter(p => p.de === modulo.nome);
  if (!pedacos.length) pedacos.push(publicados.find(p => p.nome === modulo.nome));
  const lidos = pedacos.map(p => ({ ...p, ast: arvore(p.cod) }));
  const dono = new Map(); // nome → { pedaço, tipo, corpo }
  lidos.forEach((p, i) => {
    const postos = new Set([...p.cod.matchAll(/^Object\.assign\(window,\{(.*)\}\);$/gm)].flatMap(m => m[1].split(',').filter(Boolean)));
    for (const m of p.cod.matchAll(/^Object\.defineProperty\(window,'([^']+)',\{get:/gm)) postos.add(m[1]);
    const topo = nomesDeTopo(p.ast.body);
    for (const [nome, tipo] of topo) {
      if (!postos.has(nome)) erros.push(`${p.nome}: ${nome} não chega ao window (declare um nome por linha, na primeira coluna)`);
      if (dono.has(nome)) erros.push(`${p.nome}: ${nome} também é declarado em ${lidos[dono.get(nome).i].nome}`);
      if (doSite.has(nome)) erros.push(`${p.nome}: ${nome} é também uma variável de src/${doSite.get(nome)}`);
      if (nome in globals.browser) erros.push(`${p.nome}: ${nome} já é um nome do navegador (window.${nome})`);
      dono.set(nome, { i, tipo });
    }
    for (const nome of postos) if (!topo.has(nome)) erros.push(`${p.nome}: o montador achou ${nome}, que não é uma declaração (texto na primeira coluna?)`);
    for (const parte of p.ast.body) {
      if (parte.id) dono.get(parte.id.name).corpo = parte.body;
      for (const d of parte.declarations || []) if (dono.has(d.id.name)) dono.get(d.id.name).pos = d.start;
      for (const d of parte.declarations || []) if (d.init && ehFuncao(d.init)) dono.get(d.id.name).corpo = d.init.body;
    }
  });
  lidos.forEach((p, i) => {
    for (const parte of p.ast.body) {
      if (ehFuncao(parte)) continue;
      const fila = [[parte, '']];
      const vistos = new Set();
      while (fila.length) {
        const [no, caminho] = fila.shift();
        const usados = { lidos: new Set(), chamados: new Set() };
        usadosAgora(no, usados);
        for (const nome of new Set([...usados.lidos, ...usados.chamados])) {
          const alvo = dono.get(nome);
          if (!alvo || vistos.has(nome)) continue;
          vistos.add(nome);
          if (alvo.i > i) erros.push(`${p.nome}: ao carregar, usa ${caminho}${nome}, que só chega em ${lidos[alvo.i].nome}`);
          else if (alvo.i === i && alvo.tipo !== 'function' && alvo.pos >= parte.end)
            erros.push(`${p.nome}: ao carregar, usa ${caminho}${nome}, declarado mais abaixo (linha ${p.cod.slice(0, alvo.pos).split('\n').length} do pedaço)`);
          else if (alvo.corpo && usados.chamados.has(nome)) fila.push([alvo.corpo, `${caminho}${nome} → `]);
        }
      }
    }
    const alcances = escopos.analyze(p.ast, { ecmaVersion: 2022, sourceType: 'module' });
    const doModulo = alcances.globalScope.childScopes[0];
    const trocas = [...alcances.globalScope.through, ...doModulo.variables.flatMap(v => v.references.filter(r => !r.init))].filter(r => r.isWrite());
    for (const { identifier } of trocas) {
      const alvo = dono.get(identifier.name);
      if (alvo && alvo.tipo !== 'let') erros.push(`${p.nome}: troca ${identifier.name}, que não é let (linha ${p.cod.slice(0, identifier.start).split('\n').length})`);
    }
  });
  for (const nome of dono.keys()) {
    if (moduloDoNome.has(nome)) erros.push(`${modulo.nome}: ${nome} também existe no módulo ${moduloDoNome.get(nome)}: dê outro nome a um deles`);
    moduloDoNome.set(nome, modulo.nome);
  }
  for (const nome of dono.keys())
    if (funcoesDaBase.has(nome)) erros.push(`${modulo.nome}: ${nome} já é uma função da base (${funcoesDaBase.get(nome)}): dê outro nome`);
  console.log(`${modulo.nome}: ${lidos.length} pedaço(s), ${dono.size} nomes no window`);
}
/* Ações (act.nome) de todas as pastas dividem um objeto só: com o mesmo nome em dois arquivos, vale a que carregar por último.
   Foi assim que "Ir ao meu token" passou a criar tokens (2026.12.27-y). */
const PROVISORIAS = new Set(['cmkAbre']); // na base ela só baixa o módulo, que traz a de verdade
const arquivosJs = pasta =>
  fs.readdirSync(pasta, { withFileTypes: true }).flatMap(x => (x.isDirectory() ? arquivosJs(path.join(pasta, x.name)) : x.name.endsWith('.js') ? [path.join(pasta, x.name)] : []));
const donosDasAcoes = new Map();
for (const arquivo of [...arquivosJs(path.join(__dirname, '../src/app')), ...arquivosJs(path.join(__dirname, '../src/mod'))]) {
  const texto = fs.readFileSync(arquivo, 'utf8');
  const nomes = [...texto.matchAll(/^act\.([A-Za-z_]\w*) = /gm)].map(m => m[1]);
  for (const bloco of texto.matchAll(/Object\.assign\(act, \{\n([\s\S]*?)\n\}\);/g))
    nomes.push(...[...bloco[1].matchAll(/^ {2}(?:async )?([A-Za-z_]\w*)(?:\(|:)/gm)].map(m => m[1]));
  for (const nome of new Set(nomes)) donosDasAcoes.set(nome, [...(donosDasAcoes.get(nome) || []), path.relative(path.join(__dirname, '..'), arquivo)]);
}
for (const [nome, donos] of donosDasAcoes) if (donos.length > 1 && !PROVISORIAS.has(nome)) erros.push(`a ação act.${nome} existe em ${donos.join(' e ')}: dê outro nome a uma delas`);
/* Os catálogos guardam os dados deles no window (window.MANOBRAS = ...), e os nomes dos módulos também vão para lá: igual, o módulo apaga o catálogo.
   Foi assim que as manobras do Mestre das Correntes (Novos Arquétipos) quebraram a busca do Tomo. */
const donosDoWindow = new Map();
for (const arquivo of arquivosJs(path.join(__dirname, '../src/catalogos')))
  for (const [, nome] of fs.readFileSync(arquivo, 'utf8').matchAll(/(?:^|[;{}\s(])window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) donosDoWindow.set(nome, path.basename(arquivo));
if (donosDoWindow.size < 10) erros.push(`só achei ${donosDoWindow.size} catálogos no window; a leitura deste teste quebrou`);
for (const [nome, modulo] of moduloDoNome) if (donosDoWindow.has(nome)) erros.push(`${modulo}: ${nome} apaga o catálogo window.${nome} (${donosDoWindow.get(nome)}): dê outro nome`);
/* Botões das características (ACOES_DOS_LIVROS) e o que eles fazem (PASSOS_DOS_LIVROS) também dividem um objeto só: com o mesmo id em dois livros,
   um botão passa a fazer o do outro. Foi assim que a Dádiva Elemental do feiticeiro (Novos Arquétipos) quase trocou a do Tasha. */
const donosDosBotoes = { ACOES_DOS_LIVROS: new Map(), PASSOS_DOS_LIVROS: new Map() };
const anotaDono = (lista, nome, arquivo) => donosDosBotoes[lista].set(nome, [...(donosDosBotoes[lista].get(nome) || []), path.relative(path.join(__dirname, '..'), arquivo)]);
const semNulos = lista => (lista || []).filter(Boolean);
function anotaBotoes(valor, arquivo) {
  for (const botao of semNulos(valor && valor.elements)) {
    const id = semNulos(botao.properties).find(p => p.key && p.key.name === 'id');
    if (id) anotaDono('ACOES_DOS_LIVROS', id.value.value, arquivo);
  }
}
function anotaPassos(valor, arquivo) {
  for (const p of semNulos(valor && valor.properties)) if (p.key) anotaDono('PASSOS_DOS_LIVROS', p.key.name || p.key.value, arquivo);
}
for (const arquivo of [...arquivosJs(path.join(__dirname, '../src/app')), ...arquivosJs(path.join(__dirname, '../src/mod'))]) {
  const texto = fs.readFileSync(arquivo, 'utf8');
  if (!/ACOES_DOS_LIVROS|PASSOS_DOS_LIVROS/.test(texto)) continue;
  for (const parte of arvore(texto).body) {
    for (const d of parte.declarations || []) {
      if (d.id.name === 'ACOES_DOS_LIVROS') anotaBotoes(d.init, arquivo);
      if (d.id.name === 'PASSOS_DOS_LIVROS') anotaPassos(d.init, arquivo);
    }
    const chamada = parte.expression;
    if (!chamada || chamada.type !== 'CallExpression' || !chamada.callee.property) continue;
    const [primeiro, ...resto] = chamada.arguments;
    if (chamada.callee.property.name === 'push' && chamada.callee.object.name === 'ACOES_DOS_LIVROS') anotaBotoes({ elements: chamada.arguments }, arquivo);
    if (chamada.callee.property.name === 'assign' && primeiro && primeiro.name === 'PASSOS_DOS_LIVROS') resto.forEach(r => anotaPassos(r, arquivo));
  }
}
for (const [lista, donos] of Object.entries(donosDosBotoes)) {
  if (donos.size < 300) erros.push(`${lista}: só achei ${donos.size} nomes; a leitura deste teste quebrou`);
  for (const [nome, onde] of donos) if (onde.length > 1) erros.push(`${lista}: "${nome}" existe em ${onde.join(' e ')}: dê outro id a um deles`);
}
erros.forEach(e => console.log('FALHA ' + e));
console.log(erros.length ? `${erros.length} problema(s)` : 'módulos em pedaços ok');
process.exit(erros.length ? 1 : 0);
