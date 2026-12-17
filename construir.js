// Monta a versão publicada do site a partir do index.html. A Vercel roda este arquivo a cada publicação.
// O index.html continua sendo o único lugar para editar. Aqui ele é só dividido em arquivos com nome
// próprio para cada conteúdo, que o navegador guarda e só baixa de novo quando mudam.
// Uso: node construir.js   (o resultado vai para a pasta publico/)
const fs=require('fs'),path=require('path'),cripto=require('crypto');
const RAIZ=__dirname,SAI=path.join(RAIZ,'publico'),D=path.join(SAI,'d');
const DEPOIS={'srd52.js':1,'srdmon.js':1};           // chegam depois da primeira tela
const le=f=>fs.readFileSync(path.join(RAIZ,f),'utf8'),falha=m=>{console.error('ERRO: '+m);process.exit(1)};
fs.rmSync(SAI,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
const grava=(nome,txt)=>{const h=cripto.createHash('sha256').update(txt).digest('hex').slice(0,10),u='d/'+nome+'-'+h+'.js';fs.writeFileSync(path.join(SAI,u),txt);return u};
let html=le('index.html');const ini=html.indexOf('<script>/* tracos.js */');if(ini<0)falha('não achei o começo dos catálogos');
const antes=html.slice(0,ini);let resto=html.slice(ini);const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;
const L=[];let m,ult=0,fora='';while(m=re.exec(resto)){fora+=resto.slice(ult,m.index);ult=re.lastIndex;L.push({at:m[1],js:m[2].replace(/^\n/,''),nome:(m[2].match(/^\/\* ([\w.]+) \*\//)||[])[1]||''})}fora+=resto.slice(ult);
const app=L[L.length-1];if(!/\nroute\(\);\n\}\s*$/.test(app.js))falha('o último script não é o aplicativo');
const depois=L.filter(x=>DEPOIS[x.nome]);if(depois.length!==Object.keys(DEPOIS).length)falha('faltou um dos dados pesados');
const ext=L.filter(x=>/src=/.test(x.at)),cat=L.filter(x=>x!==app&&!DEPOIS[x.nome]&&!ext.includes(x));
// cada catálogo fica em seu próprio bloco de linhas; a ordem é a mesma do index.html
const uCat=grava('catalogos',cat.map(x=>x.js).join('\n;\n')),uApp=grava('app',app.js),uDep=depois.map(x=>grava(x.nome.replace(/\.js$/,''),x.js)),uSupa=grava('supabase',le('lib/supabase.js'));
const erro=` onerror="cargaErro()"`;
const cabeca=`<script>window.DADOS_URL=${JSON.stringify(uDep)};window.SUPA_URL=${JSON.stringify(uSupa)};function cargaErro(){if(document.getElementById('cargaE'))return;var d=document.createElement('div');d.id='cargaE';d.setAttribute('role','alert');d.style.cssText='position:fixed;inset:auto 16px 16px;z-index:99;padding:16px;border-radius:12px;background:#1c1917;color:#fff;font:16px system-ui';d.innerHTML='O site não carregou por completo. Confira sua conexão. <button onclick="location.reload()" style="font:inherit;padding:8px 14px;margin-left:8px">Tentar de novo</button>';(document.body||document.documentElement).appendChild(d)}</script>
<script src="config.js" defer></script>
<script src="${uCat}" defer${erro}></script>
<script src="${uApp}" defer${erro}></script>
<link rel="preload" as="script" fetchpriority="low" href="${uSupa}">`;
if(!antes.includes('<!--carga-->'))falha('não achei o lugar dos scripts');
fs.writeFileSync(path.join(SAI,'index.html'),antes.replace('<!--carga-->',()=>cabeca)+fora);
['config.js','versao.json','novidades.json'].forEach(f=>fs.copyFileSync(path.join(RAIZ,f),path.join(SAI,f)));
const kb=f=>Math.round(fs.statSync(path.join(SAI,f)).size/1024)+' KB';
console.log('publico/ pronto');['index.html',uCat,uApp,uSupa,...uDep].forEach(f=>console.log(' ',f,kb(f)));
