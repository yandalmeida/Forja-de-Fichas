// Renomeia nomes do código (funções, constantes, variáveis) em todo o site de uma vez, sem tocar em textos nem em propriedades:
// troca só os identificadores de verdade (lidos pelo leitor de JavaScript), nunca "obj.nome" nem chaves de objeto { nome: 1 }.
// Nos testes em Python (que mandam código como texto para a página) troca a palavra inteira.
// Uso: node ferramentas/renomear.js mapa.json   (mapa.json: {"nomeVelho": "nomeNovo", ...})
// O site tem duas áreas: a comum e a do Cyberpunk (90-cyberpunk, mod/cyberpunk, mod/cpr-*, mod/net). Cada mapa mexe numa só: sem
// opção, na comum; com --cyberpunk, na dele. A ferramenta para se um nome velho aparece na outra área, se o nome novo já existe ou
// se o nome é usado como propriedade (obj.nome, window.nome), que ela não troca. Depois: npx prettier, node testes/lint.js,
// node ferramentas/mesmo-codigo.js origin/main mapa.json e python ferramentas/compara-telas.py.
'use strict';
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const walk = require('acorn-walk');

const RAIZ = path.join(__dirname, '..');
const AREA_DO_CYBERPUNK = /src\/(app\/90-cyberpunk|mod\/(cyberpunk|cpr-[a-z]+|net))\//;

function arquivos(dir, fim) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return arquivos(p, fim);
    return e.name.endsWith(fim) ? [p] : [];
  });
}

function ler(fonte) {
  const legivel = fonte.replace(/^export \{/gm, 'void   {'); // módulo de várias partes: o export cita nomes de outro arquivo
  return acorn.parse(legivel, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
}

/* posições dos identificadores a trocar: tudo que é Identifier, menos propriedade depois de ponto e chave de objeto/classe */
function posicoes(fonte, mapa) {
  const ast = ler(fonte);
  const naoE = new Set();
  walk.full(ast, no => {
    if (no.type === 'MemberExpression' && !no.computed) naoE.add(no.property);
    if ((no.type === 'Property' || no.type === 'MethodDefinition' || no.type === 'PropertyDefinition') && !no.computed && !no.shorthand) naoE.add(no.key);
  });
  const achados = [];
  walk.full(ast, no => {
    if (no.type === 'Identifier' && !naoE.has(no) && Object.hasOwn(mapa, no.name)) achados.push(no);
  });
  // { nome } abreviado: vira { nome: novoNome } para a chave continuar a mesma
  const abreviados = [];
  walk.full(ast, no => {
    if (no.type === 'Property' && no.shorthand && Object.hasOwn(mapa, no.key.name)) abreviados.push(no);
  });
  return { achados, abreviados };
}

/* as pontes dizem os nomes em textos e no objeto que vai para o window: ali a palavra inteira muda */
const ehPonte = caminho => /\d-ponte\.js$/.test(caminho);

function renomearJs(caminho, mapa) {
  if (ehPonte(caminho)) return renomearTexto(caminho, mapa);
  let fonte = fs.readFileSync(caminho, 'utf8');
  const { achados, abreviados } = posicoes(fonte, mapa);
  const trocas = [];
  const vistos = new Set();
  for (const p of abreviados) {
    trocas.push([p.start, p.end, p.key.name + ': ' + mapa[p.key.name]]);
    vistos.add(p.value.start);
  }
  for (const no of achados) if (!vistos.has(no.start)) trocas.push([no.start, no.end, mapa[no.name]]);
  trocas.sort((a, b) => b[0] - a[0]);
  for (const [i, f, novo] of trocas) fonte = fonte.slice(0, i) + novo + fonte.slice(f);
  // no "export { ... }" (lido como objeto, ver ler()) o nome exportado muda junto: "velho: novo" vira só "novo"
  fonte = fonte.replace(/^export \{[^}]*\}/gm, linha => linha.replace(/\b([\w$]+): ([\w$]+)/g, (tudo, velho, novo) => (mapa[velho] === novo ? novo : tudo)));
  // o comentário que lista os nomes usados só por módulos
  fonte = fonte.replace(/\/\* exported [^*]*\*\//g, lista => lista.replace(/[\w$]+/g, nome => (Object.hasOwn(mapa, nome) ? mapa[nome] : nome)));
  if (trocas.length) {
    ler(fonte);
    fs.writeFileSync(caminho, fonte);
  }
  return trocas.length;
}

function renomearTexto(caminho, mapa) {
  let fonte = fs.readFileSync(caminho, 'utf8');
  let n = 0;
  for (const [velho, novo] of Object.entries(mapa)) {
    const re = new RegExp('(?<![\\w$.])' + velho.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
    fonte = fonte.replace(re, () => (n++, novo));
  }
  if (n) fs.writeFileSync(caminho, fonte);
  return n;
}

if (require.main === module) {
  const mapa = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const js = [...arquivos(path.join(RAIZ, 'src/app'), '.js'), ...arquivos(path.join(RAIZ, 'src/mod'), '.js')];
  const doCyberpunk = process.argv.includes('--cyberpunk');
  const minha = arq => AREA_DO_CYBERPUNK.test(arq.split(path.sep).join('/')) === doCyberpunk;
  const testes = arquivos(path.join(RAIZ, 'testes'), '.py');
  const usa = (texto, nome, antes = '') => new RegExp('(?<![\\w$])' + antes + nome.replace(/\$/g, '\\$') + '(?![\\w$])').test(texto);
  const problemas = [];
  for (const arq of [...js, ...testes]) {
    const texto = fs.readFileSync(arq, 'utf8');
    const onde = path.relative(RAIZ, arq);
    for (const [velho, novo] of Object.entries(mapa)) {
      if (js.includes(arq) && !minha(arq) && usa(texto, velho)) problemas.push(`${velho}: usado na outra área (${onde})`);
      if (usa(texto, novo)) problemas.push(`${novo}: já existe (${onde})`);
      if (new RegExp('[\\w)\\]]\\??\\.' + velho.replace(/\$/g, '\\$') + '(?![\\w$])').test(texto)) problemas.push(`${velho}: usado como propriedade (${onde})`);
    }
  }
  if (problemas.length) {
    console.error('PARADO:\n  ' + problemas.join('\n  '));
    process.exit(1);
  }
  let total = 0;
  for (const arq of js.filter(minha)) {
    const n = renomearJs(arq, mapa);
    if (n) console.log(String(n).padStart(4), path.relative(RAIZ, arq));
    total += n;
  }
  for (const arq of arquivos(path.join(RAIZ, 'testes'), '.py')) {
    const n = renomearTexto(arq, mapa);
    if (n) console.log(String(n).padStart(4), path.relative(RAIZ, arq), '(texto)');
    total += n;
  }
  console.log(total + ' trocas');
}
