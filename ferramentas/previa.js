/* Prévia local: monta o site como a Vercel monta (construir.js → publico/) e serve em http://localhost:8080.
   Uso: node ferramentas/previa.js [porta]   (ou npm run previa)
   Para ver um branch: git fetch && git switch <branch> e rode de novo. Sem dependências: só o Node.
   Com --auto (npm run previa-auto): a cada minuto busca o que foi enviado ao branch atual, baixa e monta de novo;
   aí basta dar F5 no navegador. */
const {execFileSync, execFile, exec} = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const PUBLICO = path.join(RAIZ, 'publico');
const ARGS = process.argv.slice(2);
const AUTO = ARGS.includes('--auto');
const PORTA = +ARGS.find(a => /^\d+$/.test(a)) || 8080;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};

console.log('Montando o site (construir.js)...');
execFileSync(process.execPath, [path.join(RAIZ, 'construir.js')], {cwd: RAIZ, stdio: 'inherit'});

/* --auto: confere o branch no GitHub a cada minuto; se chegou algo novo, baixa (só avança, nunca mistura) e monta de novo */
const git = args => new Promise(pronto => execFile('git', args, {cwd: RAIZ}, (erro, saida) => pronto(erro ? null : String(saida).trim())));
let atualizando = false;
async function atualiza() {
  if (atualizando) return;
  atualizando = true;
  try {
    if ((await git(['fetch', '--quiet'])) === null) return;
    const aqui = await git(['rev-parse', 'HEAD']);
    const la = await git(['rev-parse', '@{u}']);
    if (!aqui || !la || aqui === la) return;
    if ((await git(['merge', '--ff-only', '@{u}'])) === null) {
      console.log('Chegou atualização, mas não deu para baixar sozinho (há mudanças locais?). Rode git pull à mão.');
      return;
    }
    console.log('\n' + new Date().toLocaleTimeString('pt-BR') + ' · atualização recebida, montando de novo...');
    await new Promise(pronto => execFile(process.execPath, [path.join(RAIZ, 'construir.js')], {cwd: RAIZ}, pronto));
    console.log('Pronto: dê F5 no navegador.');
  } finally {
    atualizando = false;
  }
}
if (AUTO) setInterval(atualiza, 60000);

/* devolve o arquivo pedido de publico/; caminho desconhecido cai no index.html (as telas usam #) */
function responde(pedido, resposta) {
  const caminho = decodeURIComponent(pedido.url.split('?')[0]);
  let arquivo = path.normalize(path.join(PUBLICO, caminho));
  if (!arquivo.startsWith(PUBLICO)) {
    resposta.writeHead(403).end();
    return;
  }
  if (!fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) arquivo = path.join(PUBLICO, 'index.html');
  resposta.writeHead(200, {'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
  fs.createReadStream(arquivo).pipe(resposta);
}

http.createServer(responde).listen(PORTA, () => {
  const endereco = 'http://localhost:' + PORTA;
  console.log('\nPrévia pronta em ' + endereco + '  (Ctrl+C para parar)');
  if (AUTO) console.log('Modo automático: confere atualizações a cada minuto. Quando avisar, é só dar F5.');
  console.log('Atenção: com login, a prévia usa o banco de verdade (as mesmas fichas e mesas do site).');
  const abrir = process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  exec(abrir + ' ' + endereco, () => {});
});
