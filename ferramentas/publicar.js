// Leva o branch atual ao main: rebase, testes do GitHub e publicação. Só repete os testes quando precisa.
// Uso:  node ferramentas/publicar.js              faz tudo; para e explica se houver conflito, teste vermelho ou aviso no quadro
//       node ferramentas/publicar.js --confere    só diz se este branch precisa testar de novo (não envia nada)
//       node ferramentas/publicar.js --dono-mandou  publica com menos de 5 entregas (só quando o dono mandar enviar)
//       node ferramentas/publicar.js --mesmo-assim  publica apesar de um pedido de vez no quadro (só com o ok do dono)
// Antes: tudo num commit, a versão do lote criada (ferramentas/versao.js) e a documentação feita.
//
// Quando não repete: a última execução verde deste branch testou exatamente o mesmo site. Entre ela e o que vai ao ar só mudou documentação,
// tempos.json ou ferramenta que nem o site nem os testes usam (naoMudaNada, abaixo). Na dúvida, testa.
// Também não repete se, desde o verde, entrou só conteúdo de outra conta (ehConteudo) em arquivos que este branch não toca: valem os testes
// rápidos daqui, e a bateria completa roda no main logo depois. Se ela ficar vermelha, este programa avisa.
// Entrega = um registro novo em docs/registro/. O lote sai com 5 ou quando o dono manda.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const CONFERIDORES = ['sintaxe', 'ordem', 'modulos', 'base_enxuta', 'medidas', 'lint'];
const ESPERA_MAXIMA = 25 * 60; // segundos
const ENTREGAS_POR_LOTE = 5;

const roda = (programa, ...args) => execFileSync(programa, args, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 }).trim();
const git = (...args) => roda('git', ...args);
const gh = (caminho, jq) => roda('gh', 'api', 'repos/{owner}/{repo}/' + caminho, '--jq', jq);
const espera = segundos => new Promise(pronto => setTimeout(pronto, segundos * 1000));
function para(motivo) {
  console.error('PAREI: ' + motivo);
  process.exit(1);
}

/* as ferramentas que entram na montagem do site ou nos testes: qualquer uma citada por eles */
function ferramentasUsadas() {
  // testes/publicar.js cita outras ferramentas só como exemplo
  const nosTestes = fs.readdirSync(path.join(RAIZ, 'testes')).filter(nome => /\.(js|mjs|py)$/.test(nome) && nome !== 'publicar.js');
  const workflows = fs.readdirSync(path.join(RAIZ, '.github/workflows'));
  const quemUsa = ['construir.js', 'package.json', ...nosTestes.map(nome => 'testes/' + nome), ...workflows.map(nome => '.github/workflows/' + nome)];
  const usadas = new Set(['publicar', 'terceiros']);
  const cita = (texto, padrao) => [...texto.matchAll(padrao)].map(achado => achado[1]);
  const le = arquivo => fs.readFileSync(path.join(RAIZ, arquivo), 'utf8');
  // caminho escrito direto (ferramentas/montar) ou em pedaços (os.path.join(RAIZ, 'ferramentas', 'montar.js'))
  for (const arquivo of quemUsa) cita(le(arquivo), /ferramentas['"]?\s*[/,]\s*['"]?([\w-]+)/g).forEach(nome => usadas.add(nome));
  // e o que elas mesmas carregam
  for (const nome of usadas) {
    const arquivo = path.join('ferramentas', nome + '.js');
    if (fs.existsSync(path.join(RAIZ, arquivo))) cita(le(arquivo), /require\(['"]\.\/([\w-]+)/g).forEach(outro => usadas.add(outro));
  }
  return usadas;
}
/* este arquivo pode mudar sem mudar nem o site nem o resultado dos testes? */
function naoMudaNada(arquivo, usadas = ferramentasUsadas()) {
  if (/^docs\//.test(arquivo) || /^[^/]*\.md$/.test(arquivo) || arquivo === 'src/README.md') return true;
  if (arquivo === 'testes/tempos.json' || arquivo === '.git-blame-ignore-revs') return true;
  const ferramenta = arquivo.match(/^ferramentas\/([\w-]+)/);
  return !!ferramenta && !usadas.has(ferramenta[1]);
}

/* só dados que uma conta acrescenta: itens, magias, monstros, nomes em inglês, textos de versão e os testes disso */
const ehConteudo = arquivo =>
  /^src\/(catalogos|mod\/ingles|mod\/bestiario[\w-]*)\/[^/]+\.js$/.test(arquivo) || /^novidades\/[^/]+\.json$/.test(arquivo) || (/^testes\/\w+\.py$/.test(arquivo) && !/roda\.py$|_?apoio/.test(arquivo));
/* o que mudou desde o verde veio de outra conta e é só conteúdo? meus: arquivos que este branch muda. A versão pode ser minha: ela só troca de número */
const soConteudoDosOutros = (mudou, meus, usadas = ferramentasUsadas()) =>
  mudou.every(arquivo => naoMudaNada(arquivo, usadas) || (ehConteudo(arquivo) && (!meus.includes(arquivo) || /^novidades\//.test(arquivo))));

/* a última execução verde deste branch que ainda vale para o site de agora, ou null. noMain: falta a bateria completa, que roda no main */
function jaTestado(branch) {
  const verdes = gh(`actions/runs?branch=${encodeURIComponent(branch)}&status=success&per_page=5`, '.workflow_runs[].head_sha').split('\n').filter(Boolean);
  const usadas = ferramentasUsadas();
  const meus = git('diff', '--no-renames', '--name-only', 'origin/main...HEAD').split('\n').filter(Boolean);
  for (const commit of verdes) {
    let mudou;
    try {
      // --no-renames: um arquivo movido para docs/ conta também como apagado de onde estava
      mudou = git('diff', '--no-renames', '--name-only', commit, 'HEAD').split('\n').filter(Boolean);
    } catch (e) {
      continue; // commit que esta cópia não tem
    }
    if (mudou.every(arquivo => naoMudaNada(arquivo, usadas))) return { commit, mudou };
    if (soConteudoDosOutros(mudou, meus, usadas)) return { commit, mudou, noMain: true };
  }
  return null;
}

function atualiza() {
  git('fetch', '-q', 'origin');
  const novos = git('log', '--format=  %h %s', 'HEAD..origin/main');
  if (!novos) return;
  console.log('entrou no main:\n  ' + novos);
  try {
    git('rebase', 'origin/main');
  } catch (e) {
    para('conflito no rebase. Resolva, termine com "git rebase --continue" e rode de novo:\n' + git('status', '--short'));
  }
}
function confereAqui() {
  roda('node', 'ferramentas/montar.js');
  for (const nome of CONFERIDORES) {
    try {
      roda('node', `testes/${nome}.js`);
    } catch (e) {
      para(`testes/${nome}.js:\n${e.stdout || ''}${e.stderr || ''}`);
    }
  }
}
async function testaNoGitHub(branch) {
  git('push', '-q', '--force-with-lease', 'origin', 'HEAD:refs/heads/' + branch);
  const commit = git('rev-parse', 'HEAD');
  const comeco = Date.now();
  console.log(`testes do GitHub para ${commit.slice(0, 7)}...`);
  while ((Date.now() - comeco) / 1000 < ESPERA_MAXIMA) {
    await espera(10);
    let linha = '';
    try {
      linha = gh(`actions/runs?head_sha=${commit}&branch=${encodeURIComponent(branch)}&per_page=1`, '.workflow_runs[0]|"\\(.status) \\(.conclusion) \\(.html_url)"');
    } catch (e) {
      continue; // falha passageira da rede
    }
    const [estado, resultado, endereco] = linha.split(' ');
    if (estado !== 'completed') continue;
    if (resultado !== 'success') para(`testes: ${resultado}. ${endereco}`);
    console.log(`passaram em ${Math.round((Date.now() - comeco) / 1000)} s`);
    return;
  }
  para('os testes não terminaram a tempo');
}
/* depois de publicar com os testes rápidos: a bateria completa do main */
async function confereMain() {
  const commit = git('rev-parse', 'HEAD');
  console.log('no ar. Esperando a bateria completa do main...');
  for (let i = 0; i < ESPERA_MAXIMA / 10; i++) {
    await espera(10);
    let linha = '';
    try {
      linha = gh(`actions/runs?head_sha=${commit}&branch=main&per_page=1`, '.workflow_runs[0]|"\\(.status) \\(.conclusion) \\(.html_url)"');
    } catch (e) {
      continue; // falha passageira da rede
    }
    const [estado, resultado, endereco] = linha.split(' ');
    if (estado !== 'completed') continue;
    if (resultado === 'success') return console.log('main: tudo verde');
    if (resultado === 'cancelled') return console.log('main: outra publicação entrou na frente; a bateria dela confere as duas');
    para(`JÁ ESTÁ NO AR e o main ficou vermelho: conserte agora. ${endereco}`);
  }
  para('já está no ar, mas a bateria do main não terminou a tempo: confira');
}
/* registros novos deste branch: um por entrega */
const entregasDoLote = () => git('diff', '--diff-filter=A', '--name-only', 'origin/main...HEAD', '--', 'docs/registro').split('\n').filter(Boolean);
/* alguém pediu a vez de publicar no quadro? */
function pedidoDeVez() {
  git('fetch', '-q', 'origin', 'coordenacao');
  return git('show', 'FETCH_HEAD:ANDAMENTO.md')
    .split('\n')
    .filter(linha => /vez de publicar|não publi(que|quem)/i.test(linha))
    .join('\n');
}
async function esperaVercel() {
  const commit = git('rev-parse', 'HEAD');
  for (let i = 0; i < 18; i++) {
    await espera(10);
    const estado = gh(`commits/${commit}/status`, '[.statuses[]|"\\(.state): \\(.description)"]|join("; ")');
    if (/success|failure|error/.test(estado)) return estado;
  }
  return 'ainda sem resposta; confira depois';
}

async function principal(opcoes) {
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
  if (branch === 'main' || branch === 'HEAD') para('rode no branch da sua frente');
  if (git('status', '--short')) para('há mudanças sem commit:\n' + git('status', '--short'));
  if (opcoes.includes('--confere')) {
    const testado = jaTestado(branch);
    console.log(testado ? `não precisa: ${testado.commit.slice(0, 7)} já testou este site${testado.noMain ? ' (falta só conteúdo de outra conta)' : ''}` : 'precisa testar');
    console.log(`lote: ${entregasDoLote().length} de ${ENTREGAS_POR_LOTE} entregas`);
    return;
  }
  git('fetch', '-q', 'origin', 'main');
  const entregas = entregasDoLote();
  if (entregas.length < ENTREGAS_POR_LOTE && !opcoes.includes('--dono-mandou'))
    para(`o lote tem ${entregas.length} de ${ENTREGAS_POR_LOTE} entregas. Siga juntando no branch, ou use --dono-mandou se o dono mandou enviar`);
  const pedido = pedidoDeVez();
  if (pedido && !opcoes.includes('--mesmo-assim')) para('há um pedido de vez no quadro:\n' + pedido);
  for (let volta = 1; volta <= 5; volta++) {
    atualiza();
    confereAqui();
    const testado = jaTestado(branch);
    if (testado) console.log(`sem repetir os testes: ${testado.commit.slice(0, 7)} já testou este site; desde então só mudou ${testado.mudou.join(', ') || 'nada'}`);
    else await testaNoGitHub(branch);
    git('fetch', '-q', 'origin');
    if (git('log', '--format=%h', 'HEAD..origin/main')) continue; // o main andou enquanto isso
    try {
      git('push', 'origin', 'HEAD:main');
    } catch (e) {
      continue; // alguém publicou neste instante
    }
    console.log('no main. Vercel: ' + (await esperaVercel()));
    if (testado && testado.noMain) await confereMain();
    return;
  }
  para('o main andou cinco vezes seguidas; combine a vez no quadro');
}

module.exports = { naoMudaNada, ferramentasUsadas, soConteudoDosOutros };
if (require.main === module) principal(process.argv.slice(2)).catch(erro => para(erro.stderr || erro.message));
