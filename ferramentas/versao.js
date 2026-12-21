// Cria a versão nova do site: um arquivo novidades/AAAA.MM.DD-letra.json. APP_VER, versao.json e novidades.json
// saem dessa pasta (ferramentas/montar.js), então não há mais nada para mudar à mão.
//
//   node ferramentas/versao.js "Título curto" --novo "texto" --melhor "texto" --corrigido "texto"
//        (cada opção pode vir várias vezes; textos para quem joga, sem termos técnicos)
//   node ferramentas/versao.js --renumera 2026.12.23-e
//        passa a sua versão para o próximo número livre (quando a outra conta publicou o mesmo número antes)
//   node ferramentas/versao.js --proxima      só mostra qual seria o próximo número
//
// O próximo número olha a pasta novidades/ e também o main do GitHub (git fetch antes, se puder), para as duas contas
// não escolherem o mesmo. Depois de -z a data sobe um dia: 2026.12.23-z → 2026.12.24-a.
'use strict';
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const RAIZ=path.join(__dirname,'..'),NOV=path.join(RAIZ,'novidades'),RE=/^(\d{4})\.(\d{2})\.(\d{2})-([a-z])$/;
const sai=m=>{console.error(m);process.exit(1)};
const locais=()=>fs.readdirSync(NOV).map(n=>n.replace(/\.json$/,'')).filter(v=>RE.test(v));
function doMain(){try{execSync('git fetch -q --depth=50 origin main',{cwd:RAIZ,stdio:'ignore',timeout:60000})}catch(e){}
  try{return execSync('git ls-tree --name-only origin/main novidades/',{cwd:RAIZ,encoding:'utf8'}).split('\n').map(n=>path.basename(n).replace(/\.json$/,'')).filter(v=>RE.test(v))}catch(e){return[]}}
function depois(v){const [,a,m,d,l]=v.match(RE);if(l!=='z')return `${a}.${m}.${d}-${String.fromCharCode(l.charCodeAt(0)+1)}`;
  const t=new Date(Date.UTC(+a,+m-1,+d+1));return `${t.getUTCFullYear()}.${String(t.getUTCMonth()+1).padStart(2,'0')}.${String(t.getUTCDate()).padStart(2,'0')}-a`}
const proxima=(fora=null)=>{const todas=[...locais(),...doMain()].filter(v=>v!==fora).sort();return depois(todas[todas.length-1])};
module.exports={depois};if(require.main!==module)return;
const hoje=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
const a=process.argv.slice(2);
if(a[0]==='--proxima'){console.log(proxima());process.exit(0)}
if(a[0]==='--renumera'){const v=a[1];if(!v||!RE.test(v))sai('Uso: node ferramentas/versao.js --renumera AAAA.MM.DD-letra');
  const de=path.join(NOV,v+'.json');if(!fs.existsSync(de))sai(`não existe novidades/${v}.json`);
  const n=proxima(v);if(n===v){console.log(`${v} já é o próximo número livre; nada a mudar`);process.exit(0)}
  const o=JSON.parse(fs.readFileSync(de,'utf8'));o.data=hoje();
  fs.writeFileSync(path.join(NOV,n+'.json'),JSON.stringify(o,null,1)+'\n');fs.unlinkSync(de);
  console.log(`novidades/${v}.json → novidades/${n}.json`);process.exit(0)}
const titulo=a[0];if(!titulo||titulo.startsWith('--'))sai('Uso: node ferramentas/versao.js "Título curto" --novo "texto" [--melhor "texto"] [--corrigido "texto"]');
const o={data:hoje(),titulo};
for(let i=1;i<a.length;i+=2){const k=(a[i]||'').replace(/^--/,'');if(!['novo','melhor','corrigido'].includes(k)||!a[i+1])sai(`opção desconhecida ou sem texto: ${a[i]}`);(o[k]=o[k]||[]).push(a[i+1])}
if(!o.novo&&!o.melhor&&!o.corrigido)sai('Diga pelo menos uma mudança: --novo, --melhor ou --corrigido');
const v=proxima();fs.writeFileSync(path.join(NOV,v+'.json'),JSON.stringify(o,null,1)+'\n');
console.log(`novidades/${v}.json criada. Rode node ferramentas/montar.js para ver no site.`);
