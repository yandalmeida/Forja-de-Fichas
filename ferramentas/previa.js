/* Prévia local: monta o site como a Vercel monta (construir.js → publico/) e serve em http://localhost:8080.
   Uso: node ferramentas/previa.js [porta]   (ou npm run previa)
   Para ver um branch: git fetch && git switch <branch> e rode de novo. Sem dependências: só o Node. */
const {execFileSync, exec} = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const PUBLICO = path.join(RAIZ, 'publico');
const PORTA = +process.argv[2] || 8080;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};

console.log('Montando o site (construir.js)...');
execFileSync(process.execPath, [path.join(RAIZ, 'construir.js')], {cwd: RAIZ, stdio: 'inherit'});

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
  console.log('Atenção: com login, a prévia usa o banco de verdade (as mesmas fichas e mesas do site).');
  const abrir = process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  exec(abrir + ' ' + endereco, () => {});
});
