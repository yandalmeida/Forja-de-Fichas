// Separa uma pasta de src/app (a mesa, a ficha...) em duas partes:
//   - a BASE, que continua sendo carregada com a página (estado e as funções que o resto do site usa fora dali), em src/app/<pasta>/;
//   - o resto, que vira o módulo src/mod/<modulo>/ e só é baixado quando precisa (carrega<Nome>, na ponte).
// Para o código de fora continuar chamando as funções que foram para o módulo pelo mesmo nome, o script escreve
// src/app/<pasta>/000-ponte.js: uma função provisória por nome, que carrega o módulo e chama a de verdade; quando o módulo
// carrega, ele troca as provisórias pelas de verdade (window[nome] = ...), no fim do módulo (999-ponte.js).
//
// Uso:  node ferramentas/separa-pasta.js mesa            mostra o que iria para cada lado (nada muda)
//       node ferramentas/separa-pasta.js mesa --aplica   reescreve os arquivos
//       --chamadas: funções da base que chamam funções do módulo (cada uma é um ponto em que, fora de uso, a provisória responde)
// A configuração fica em ferramentas/separa/<modulo>.json: "pasta", "modulo", "nome" (para os nomes gerados), "condicao" (quando
// a provisória carrega e chama a de verdade, além das de "carregamSempre"), "ficam" (nomes que ficam na base, com tudo de que
// precisam), "instrucoesNaBase" (instruções sem nome que rodam com a página) e "carregamSempre".
'use strict';
const fs = require('fs'),
  path = require('path');
const acorn = require('acorn'),
  escope = require('eslint-scope');
const RAIZ = path.join(__dirname, '..');
const APP = path.join(RAIZ, 'src', 'app'),
  MOD = path.join(RAIZ, 'src', 'mod');
const qual = process.argv[2];
if (!qual || qual.startsWith('--')) {
  console.error('Uso: node ferramentas/separa-pasta.js <mesa|ficha|...> [--aplica] [--chamadas]');
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'separa', qual + '.json'), 'utf8'));
const PASTA = path.join(APP, cfg.pasta),
  DESTINO = path.join(MOD, cfg.modulo);
const aplica = process.argv.includes('--aplica');
const N = cfg.nome; // Mesa → carregaMesa, mesaChama, MESA_SEMPRE...
const n = N[0].toLowerCase() + N.slice(1);
const NM = N.toUpperCase();

const arquivosJs = d =>
  fs.existsSync(d)
    ? fs
        .readdirSync(d, { withFileTypes: true })
        .flatMap(e => (e.isDirectory() ? arquivosJs(path.join(d, e.name)) : [path.join(d, e.name)]))
        .filter(a => a.endsWith('.js'))
        .sort()
    : [];

// 1) a pasta inteira como um script, lembrando onde começa cada arquivo
const PONTE = cfg.arquivoPonte || '000-ponte.js'; // o núcleo usa 007: precisa de act (005) e modulo (006) antes
const arquivos = arquivosJs(PASTA).filter(a => !a.endsWith(path.sep + PONTE));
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
  if (d === cfg.pasta || !fs.statSync(path.join(APP, d)).isDirectory()) continue;
  for (const n of nomesUsadosEm(arquivosJs(path.join(APP, d)), false)) if (topo.has(n)) fora.set(n, [...(fora.get(n) || []), d]);
}
for (const d of fs.readdirSync(MOD).sort()) {
  if (d === cfg.modulo || !fs.statSync(path.join(MOD, d)).isDirectory()) continue;
  for (const n of nomesUsadosEm(arquivosJs(path.join(MOD, d)), true)) if (topo.has(n)) fora.set(n, [...(fora.get(n) || []), 'mod/' + d]);
}

// 4) a base: o que o arquivo de configuração pede + valores (não funções) usados fora + tudo de que eles precisam
const base = new Set();
// "ficamTodosUsadosFora": tudo que alguém de fora usa fica na base (para pastas de que todo o site depende, como o núcleo)
const pede = [...cfg.ficam, ...[...fora.keys()].filter(n => cfg.ficamTodosUsadosFora || !instr[declaradoEm.get(n)].funcao)];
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
for (const x of instr)
  if (!x.nomes.length && (cfg.semNomeNaBase || []).some(f => x.arq.endsWith(f))) {
    base.add(x.i);
    for (const n of x.usa) fila.push(declaradoEm.get(n));
  }
// "soAcoesNoModulo": das instruções sem nome, só Object.assign(act, ...) vai para o módulo; ouvintes de eventos e o que roda ao
// carregar ficam na base (um campo da tela que já aparece não pode ficar sem quem o ouve)
if (cfg.soAcoesNoModulo)
  for (const x of instr)
    if (!x.nomes.length && !/^Object\.assign\(act,/.test(texto.slice(x.st.range[0], x.st.range[1]))) {
      base.add(x.i);
      for (const n of x.usa) fila.push(declaradoEm.get(n));
    }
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
    // o trecho da instrução termina no fim da linha dela: o que vem depois (linhas em branco e o comentário que explica a próxima)
    // vai junto com a próxima
    const proxima = k + 1 < doArq.length ? doArq[k + 1].st.range[0] : fim;
    const fimDaLinha = texto.indexOf('\n', x.st.range[1]) + 1;
    const ate = k + 1 < doArq.length ? Math.min(fimDaLinha || proxima, proxima) : fim;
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
const chama = ponte.length
  ? `function ${n}Chama(nome, args) {
  // as de entrada devolvem a promessa: quem chama pode esperar
  if (${NM}_SEMPRE.has(nome)) return carrega${N}().then(() => window[nome](...args));
  ${cfg.condicao === 'true' ? '' : `if (${cfg.condicao}) `}carrega${N}().then(() => window[nome](...args));
  return undefined;
}
`
  : '';
fs.writeFileSync(
  path.join(PASTA, PONTE),
  `/* Feito por ferramentas/separa-pasta.js ${qual} ao separar a pasta; depois disso é mantido à mão (o script só roda uma vez,
   sobre a pasta inteira): uma provisória por função do módulo que alguém de fora chama, no mesmo formato.
   ${cfg.explica}
   Estas funções provisórias têm o nome das funções do módulo que o resto do site chama: elas carregam o módulo e chamam a de verdade.
   Quando o módulo carrega, troca cada uma pela de verdade (fim do módulo). Fora de uso (${cfg.semSessao}), as que não estão em
   ${NM}_SEMPRE não fazem nada. */
${ponte.length ? `const ${NM}_SEMPRE = new Set(${JSON.stringify(SEMPRE)});\n` : ''}let ${n}Carregando = null;
function carrega${N}() {
  return ${n}Carregando || (${n}Carregando = modulo('${cfg.modulo}').catch(e => ((${n}Carregando = null), Promise.reject(e))));
}
/* ações (data-a) que vivem no módulo: até ele chegar, cada uma é provisória (carrega o módulo e chama a de verdade);
   o módulo, ao carregar, põe as de verdade no lugar (Object.assign(act, ...)) */
for (const a of ${JSON.stringify(acoes.sort())})
  act[a] = function provisoria(...args) {
    return carrega${N}().then(() => (act[a] !== provisoria ? act[a](...args) : undefined));
  };
// na página de teste (forja.test) o módulo já carrega junto, para os testes chamarem as funções dele direto; ?${cfg.modulo}=depois testa
// o carregamento sob demanda, como no site publicado
if (location.hostname === 'forja.test') {
  if (!/${cfg.modulo}=depois/.test(location.search)) carrega${N}();
}
// no site publicado o módulo não atrasa a primeira tela: é baixado com calma ${cfg.espera || 3} s depois (quando o navegador está livre),
// para que quase nunca uma função provisória seja chamada antes de a de verdade chegar
else
  aoIniciar(() =>
    setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(() => carrega${N}().catch(() => {})) : carrega${N}().catch(() => {})), ${(cfg.espera || 3) * 1000})
  );
${chama}${ponte.map(x => `function ${x}(...a) {\n  return ${n}Chama('${x}', a);\n}`).join('\n')}
/* exported carrega${N}, ${ponte.join(', ')} */
`
);
fs.writeFileSync(
  path.join(DESTINO, '999-ponte.js'),
  `${(cfg.importa || []).map(m => `import 'mod/${m}'; // precisa deste módulo carregado antes\n`).join('')}/* GERADO por ferramentas/separa-pasta.js ${qual}: troca as funções provisórias da ponte (src/app/${cfg.pasta}/000-ponte.js) pelas de verdade.
   As outras funções e constantes do módulo também ficam no window, com o mesmo nome, e as variáveis (let) podem ser lidas e trocadas:
   os testes e o console chamam qualquer uma (etapa de transição). */
Object.assign(window, { ${[...doModulo].filter(x => instr[declaradoEm.get(x)].funcao || ehConst(x)).sort().join(', ')} });
${[...doModulo]
  .filter(x => {
    const st = instr[declaradoEm.get(x)].st;
    return st.type === 'VariableDeclaration' && st.kind !== 'const' && !instr[declaradoEm.get(x)].funcao;
  })
  .sort()
  .map(x => `Object.defineProperty(window, '${x}', { get: () => ${x}, set: v => {\n    ${x} = v;\n  }, configurable: true });`)
  .join('\n')}
window.${n}Carregada = true;
export const pronta = true;
`
);
console.log('Arquivos reescritos. Ações no módulo:', acoes.length);
