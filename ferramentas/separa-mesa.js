// Separa a pasta src/app/20-mesa em duas partes:
//   - a BASE, que continua sendo carregada com a página (estado da mesa: SES, MP, MO, CB...; e as funções que a ficha, o núcleo
//     e as outras telas usam fora de uma mesa), em src/app/20-mesa/;
//   - o resto, que vira o módulo src/mod/mesa/ e só é baixado quando alguém entra numa mesa (carregaMesa, na ponte).
// Para o código que fica de fora continuar chamando as funções que foram para o módulo pelo mesmo nome, o script escreve
// src/app/20-mesa/000-ponte.js: uma função provisória por nome, que carrega o módulo e chama a de verdade; quando o módulo
// carrega, ele troca as provisórias pelas de verdade (window[nome] = ...), no fim do módulo (999-ponte.js).
//
// Uso:  node ferramentas/separa-mesa.js            mostra o que iria para cada lado (nada muda)
//       node ferramentas/separa-mesa.js --aplica   reescreve os arquivos
// O que fica na base sai de ferramentas/mesa-base.json ("ficam": nomes) + tudo de que eles precisam, e de todo nome que não é
// função e é usado fora da mesa (estado e tabelas).
'use strict';
const fs = require('fs'),
  path = require('path');
const acorn = require('acorn'),
  escope = require('eslint-scope');
const RAIZ = path.join(__dirname, '..');
const APP = path.join(RAIZ, 'src', 'app'),
  MOD = path.join(RAIZ, 'src', 'mod');
const PASTA = path.join(APP, '20-mesa'),
  DESTINO = path.join(MOD, 'mesa');
const aplica = process.argv.includes('--aplica');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'mesa-base.json'), 'utf8'));

const arquivosJs = d =>
  fs.existsSync(d)
    ? fs
        .readdirSync(d, { withFileTypes: true })
        .flatMap(e => (e.isDirectory() ? arquivosJs(path.join(d, e.name)) : [path.join(d, e.name)]))
        .filter(a => a.endsWith('.js'))
        .sort()
    : [];

// 1) a pasta inteira como um script, lembrando onde começa cada arquivo
const arquivos = arquivosJs(PASTA).filter(a => !/000-ponte\.js$/.test(a));
let texto = '';
const inicio = [];
for (const a of arquivos) {
  inicio.push({ a, ini: texto.length });
  texto += fs.readFileSync(a, 'utf8') + '\n';
}
const ast = acorn.parse(texto, { ecmaVersion: 'latest', sourceType: 'script', ranges: true });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
const global = sm.globalScope;
const arquivoDe = pos => inicio.filter(x => x.ini <= pos).pop().a;

// 2) cada instrução do topo: nomes que declara, se é função, e nomes da pasta que ela usa (em qualquer profundidade)
const declaradoEm = new Map(); // nome -> índice da instrução
const instr = ast.body.map((st, i) => {
  const nomes = [];
  let funcao = false;
  if (st.type === 'FunctionDeclaration') {
    nomes.push(st.id.name);
    funcao = true;
  } else if (st.type === 'VariableDeclaration') {
    for (const d of st.declarations) if (d.id.type === 'Identifier') nomes.push(d.id.name);
    funcao = st.declarations.every(d => d.init && /Function/.test(d.init.type));
  } else if (st.type === 'ClassDeclaration') nomes.push(st.id.name);
  nomes.forEach(n => declaradoEm.set(n, i));
  return { st, i, nomes, funcao, usa: new Set(), arq: arquivoDe(st.start) };
});
const topo = new Set(declaradoEm.keys());
// referências que resolvem para nomes do topo da pasta
for (const s of sm.scopes)
  for (const r of s.references) {
    const n = r.identifier.name;
    if (!topo.has(n)) continue;
    const v = r.resolved;
    if (v && v.scope !== global) continue;
    const pos = r.identifier.range[0];
    const k = instr.findIndex(x => x.st.range[0] <= pos && pos < x.st.range[1]);
    if (k >= 0 && !instr[k].nomes.includes(n)) instr[k].usa.add(n);
  }

// 3) quem usa os nomes da pasta de fora (pastas do app e módulos)
function nomesUsadosEm(arqs, modulo) {
  const t = arqs.map(a => fs.readFileSync(a, 'utf8')).join('\n');
  const a = acorn.parse(t, { ecmaVersion: 'latest', sourceType: modulo ? 'module' : 'script', ranges: true });
  const s = escope.analyze(a, { ecmaVersion: 2022, sourceType: modulo ? 'module' : 'script' });
  const out = new Set();
  for (const sc of s.scopes) for (const r of sc.through) out.add(r.identifier.name);
  // num script, um nome declarado no próprio topo não vem de fora
  if (!modulo) for (const v of s.globalScope.variables) if (v.defs.length) out.delete(v.name);
  return out;
}
const fora = new Map(); // nome -> [onde]
for (const d of fs.readdirSync(APP).sort()) {
  if (d === '20-mesa' || !fs.statSync(path.join(APP, d)).isDirectory()) continue;
  for (const n of nomesUsadosEm(arquivosJs(path.join(APP, d)), false)) if (topo.has(n)) fora.set(n, [...(fora.get(n) || []), d]);
}
for (const d of fs.readdirSync(MOD).sort()) {
  if (d === 'mesa' || !fs.statSync(path.join(MOD, d)).isDirectory()) continue;
  for (const n of nomesUsadosEm(arquivosJs(path.join(MOD, d)), true)) if (topo.has(n)) fora.set(n, [...(fora.get(n) || []), 'mod/' + d]);
}

// 4) a base: o que o arquivo de configuração pede + valores (não funções) usados fora + tudo de que eles precisam
const base = new Set();
const pede = [...cfg.ficam, ...[...fora.keys()].filter(n => !instr[declaradoEm.get(n)].funcao)];
const fila = pede.filter(n => topo.has(n)).map(n => declaradoEm.get(n));
const falta = pede.filter(n => !topo.has(n));
if (falta.length) console.log('Aviso: não estão na pasta:', falta.join(', '));
while (fila.length) {
  const i = fila.pop();
  if (base.has(i)) continue;
  base.add(i);
  for (const n of instr[i].usa) {
    const j = declaradoEm.get(n);
    // funções da base podem chamar funções do módulo pela ponte, menos as que cfg.ponte não deixa
    if (instr[j].funcao && instr[i].funcao && !(cfg.puxa || []).includes(n) && cfg.pontePermitida) continue;
    fila.push(j);
  }
}
// instruções sem nome (ouvintes, Object.assign(act...)) ficam no módulo, menos as que cfg.semNomeNaBase aponta (pelo arquivo)
for (const x of instr) if (!x.nomes.length && (cfg.semNomeNaBase || []).some(f => x.arq.endsWith(f))) base.add(x.i);
// instruções sem nome que precisam rodar com a página (cfg.instrucoesNaBase: o texto exato, ex.: "mpReset();")
for (const x of instr)
  if (!x.nomes.length && (cfg.instrucoesNaBase || []).includes(texto.slice(x.st.range[0], x.st.range[1]).trim())) {
    base.add(x.i);
    for (const n of x.usa) fila.push(declaradoEm.get(n));
  }
while (fila.length) {
  const i = fila.pop();
  if (base.has(i)) continue;
  base.add(i);
  for (const n of instr[i].usa) {
    const j = declaradoEm.get(n);
    if (instr[j].funcao && instr[i].funcao && !(cfg.puxa || []).includes(n) && cfg.pontePermitida) continue;
    fila.push(j);
  }
}

// 5) o que o módulo precisa mostrar para fora: nomes dele usados fora da pasta ou pela base
const doModulo = new Set(instr.filter(x => !base.has(x.i)).flatMap(x => x.nomes));
const usadoPelaBase = new Set([...base].flatMap(i => [...instr[i].usa]));
const ponte = [...doModulo].filter(n => fora.has(n) || usadoPelaBase.has(n)).sort();
const naoFuncao = ponte.filter(n => !instr[declaradoEm.get(n)].funcao);
const ehConst = n => {
  const st = instr[declaradoEm.get(n)].st;
  return st.type === 'VariableDeclaration' && st.kind === 'const';
};
const bytes = set => [...set].reduce((a, i) => a + (instr[i].st.range[1] - instr[i].st.range[0]), 0);
const todos = new Set(instr.map(x => x.i));
const noModulo = new Set([...todos].filter(i => !base.has(i)));
console.log(`base: ${base.size} instruções, ${Math.round(bytes(base) / 1024)} KB · módulo: ${noModulo.size} instruções, ${Math.round(bytes(noModulo) / 1024)} KB`);
console.log(`ponte: ${ponte.length} funções do módulo usadas de fora`);
if (naoFuncao.length) {
  console.log('ERRO: valores (não funções) do módulo usados de fora; ponha em "ficam":', naoFuncao.join(', '));
  process.exit(1);
}
if (process.argv.includes('--base')) console.log([...base].flatMap(i => instr[i].nomes).sort().join(' '));
if (process.argv.includes('--chamadas'))
  for (const i of base) {
    const L = [...instr[i].usa].filter(n => doModulo.has(n));
    if (L.length) console.log(instr[i].nomes.join(',') + ' → ' + L.join(', '));
  }
if (!aplica) process.exit(0);

// 6) reescreve: cada arquivo da pasta fica só com as instruções da base; as outras vão para o mesmo nome em src/mod/mesa/.
//    Comentários entre instruções vão junto com a instrução seguinte.
fs.mkdirSync(DESTINO, { recursive: true });
for (const { a, ini } of inicio) {
  const fim = ini + fs.readFileSync(a, 'utf8').length;
  const doArq = instr.filter(x => x.st.range[0] >= ini && x.st.range[0] < fim);
  let fica = '',
    vai = '',
    cursor = ini;
  doArq.forEach((x, k) => {
    const ate = k + 1 < doArq.length ? doArq[k + 1].st.range[0] : fim;
    // o trecho da instrução vai do fim da anterior até o começo da próxima (leva comentários e linhas em branco)
    const pedaco = texto.slice(cursor, ate);
    cursor = ate;
    if (base.has(x.i)) fica += pedaco;
    else vai += pedaco;
  });
  if (cursor < fim) fica += texto.slice(cursor, fim);
  const nome = path.basename(a);
  if (fica.trim()) fs.writeFileSync(a, fica.trimEnd() + '\n');
  else fs.unlinkSync(a);
  if (vai.trim()) fs.writeFileSync(path.join(DESTINO, nome), vai.trimStart().trimEnd() + '\n');
}
// as ações da mesa (Object.assign(act, ...) no módulo): o despachante carrega a mesa quando falta uma delas
const acoes = [];
for (const x of instr)
  if (!base.has(x.i) && !x.nomes.length) {
    const t = texto.slice(x.st.range[0], x.st.range[1]);
    if (/^Object\.assign\(act,/.test(t)) {
      const e = x.st.expression.arguments[1];
      for (const p of e.properties || []) if (p.key && (p.key.name || p.key.value)) acoes.push(p.key.name || p.key.value);
    }
  }
const SEMPRE = cfg.carregamSempre || [];
fs.writeFileSync(
  path.join(PASTA, '000-ponte.js'),
  `/* GERADO por ferramentas/separa-mesa.js: não edite à mão.
   A maior parte da mesa virtual é o módulo src/mod/mesa, baixado só quando alguém entra numa mesa. Estas funções provisórias
   têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade. Quando o módulo
   carrega, troca cada uma pela de verdade (fim do módulo). Fora de uma mesa (sem SES), as que não estão em MESA_SEMPRE não
   fazem nada: não há mesa para mexer. */
const MESA_SEMPRE = new Set(${JSON.stringify(SEMPRE)});
/* ações (data-a) que vivem no módulo da mesa: o despachante de cliques carrega a mesa antes de chamar */
const ACOES_DA_MESA = new Set(${JSON.stringify(acoes.sort())});
let mesaCarregando = null;
function carregaMesa() {
  return mesaCarregando || (mesaCarregando = modulo('mesa').catch(e => ((mesaCarregando = null), Promise.reject(e))));
}
// na página de teste (forja.test) a mesa já carrega junto, para os testes chamarem as funções dela direto; ?mesa=depois testa o
// carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/mesa=depois/.test(location.search)) carregaMesa();
}
// no site publicado a mesa não atrasa a primeira tela: é baixada com calma alguns segundos depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else
  aoIniciar(() =>
    setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(() => carregaMesa().catch(() => {})) : carregaMesa().catch(() => {})), 3000)
  );
function mesaChama(nome, args) {
  // as de entrada (abrir a lista de mesas, entrar numa mesa) devolvem a promessa: quem chama pode esperar
  if (MESA_SEMPRE.has(nome)) return carregaMesa().then(() => window[nome](...args));
  if (SES || TV) carregaMesa().then(() => window[nome](...args));
  return undefined;
}
${ponte.map(n => `function ${n}(...a) {\n  return mesaChama('${n}', a);\n}`).join('\n')}
/* exported carregaMesa, ACOES_DA_MESA, ${ponte.join(', ')} */
`
);
fs.writeFileSync(
  path.join(DESTINO, '999-ponte.js'),
  `/* GERADO por ferramentas/separa-mesa.js: troca as funções provisórias da ponte (src/app/20-mesa/000-ponte.js) pelas de verdade.
   As outras funções do módulo também ficam no window, com o mesmo nome: os testes e o console chamam qualquer uma (etapa de transição). */
Object.assign(window, { ${[...doModulo].filter(n => instr[declaradoEm.get(n)].funcao || ehConst(n)).sort().join(', ')} });
${[...doModulo].filter(n => { const st = instr[declaradoEm.get(n)].st; return st.type === 'VariableDeclaration' && st.kind !== 'const' && !instr[declaradoEm.get(n)].funcao; }).sort().map(n => `Object.defineProperty(window, '${n}', { get: () => ${n}, configurable: true });`).join('\n')}
window.mesaCarregada = true;
export const pronta = true;
`
);
console.log('Arquivos reescritos. Ações da mesa no módulo:', acoes.length);
