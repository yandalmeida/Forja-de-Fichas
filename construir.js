// Monta a versão publicada do site a partir de src/. A Vercel roda este arquivo a cada publicação.
// src/ é a fonte (veja ferramentas/montar.js). Aqui a página montada é dividida em arquivos com nome
// próprio para cada conteúdo, que o navegador guarda e só baixa de novo quando mudam.
// Uso: node construir.js   (o resultado vai para a pasta publico/)
const fs=require('fs'),path=require('path'),cripto=require('crypto');
const RAIZ=__dirname,SAI=path.join(RAIZ,'publico'),D=path.join(SAI,'d');
const DEPOIS={'srd52.js':1,'magtxt.js':1,'srdmon.js':1,'warcraftmon.js':1,'tokarte.js':1};           // chegam depois da primeira tela
const le=f=>fs.readFileSync(path.join(RAIZ,f),'utf8'),falha=m=>{console.error('ERRO: '+m);process.exit(1)};
fs.rmSync(SAI,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
const grava=(nome,txt)=>{const h=cripto.createHash('sha256').update(txt).digest('hex').slice(0,10),u='d/'+nome+'-'+h+'.js';fs.writeFileSync(path.join(SAI,u),txt);return u};
// nosso código sai compactado; as bibliotecas de lib/ já vêm assim
// (SEM_COMPACTAR=1 deixa como em src/: testes/construcao.py confere assim que nenhum script ficou de fora)
const {compactaJs,compactaCss}=process.env.SEM_COMPACTAR?{compactaJs:t=>t,compactaCss:t=>t}:require('./ferramentas/compacta'),gravaCodigo=(nome,txt)=>grava(nome,compactaJs(txt));
const MONTA=require('./ferramentas/montar'),NOVS=MONTA.novidades();let html=MONTA.montar().html;const ini=html.indexOf('<script>/* tracos.js */');if(ini<0)falha('não achei o começo dos catálogos');
const antes=html.slice(0,ini);let resto=html.slice(ini);const re=/<script([^>]*)>([\s\S]*?)<\/script>/g;
const L=[];let m,ult=0,fora='';while(m=re.exec(resto)){fora+=resto.slice(ult,m.index);ult=re.lastIndex;L.push({at:m[1],js:m[2].replace(/^\n/,''),nome:(m[2].match(/^\/\* ([\w.]+) \*\//)||[])[1]||''})}fora+=resto.slice(ult);
const rota=L[L.length-1];if(!/\nabreRota\(\);\n\}\s*$/.test(rota.js))falha('o último script não é o que abre a primeira tela');
const partes=L.filter(x=>/^\/\* app:[\w-]+ \*\//.test(x.js));if(!partes.length)falha('não achei as pastas do aplicativo (/* app:... */)');
const depois=L.filter(x=>DEPOIS[x.nome]);if(depois.length!==Object.keys(DEPOIS).length)falha('faltou um dos dados pesados');
const mapaTeste=L.filter(x=>/importmap/.test(x.at));   // o mapa de módulos do index.html de teste (endereços data:) é trocado abaixo
// os três catálogos do Cyberpunk (~130 KB) também viram um arquivo à parte: carregaCpr() (src/app/90-cyberpunk/001) baixa
const CPR_CAT={'cpr.js':1,'cpr_inimigos.js':1,'almanaque_cpr.js':1};
const ext=L.filter(x=>/src=/.test(x.at)),cat=L.filter(x=>x!==rota&&!partes.includes(x)&&!DEPOIS[x.nome]&&!ext.includes(x)&&!mapaTeste.includes(x)&&x.nome!=='sw5e.js'&&x.nome!=='sw5e_ec.js'&&!CPR_CAT[x.nome]);
// o catálogo do SW5e (528 KB) vira um arquivo à parte: a página só o baixa junto se o perfil já está no modo SW5e; senão,
// carregaSw5e() (src/app/95-sw5e/030) baixa quando alguém troca para o SW5e ou abre uma ficha de SW5e
const sw=L.find(x=>x.nome==='sw5e.js');if(!sw)falha('não achei o catálogo do SW5e (sw5e.js)');
// o conteúdo expandido do SW5e é outro arquivo: baixado por quem tem ficha que o usa ou depois da primeira tela (95-sw5e/050)
const swEc=L.find(x=>x.nome==='sw5e_ec.js');if(!swEc)falha('não achei o conteúdo expandido do SW5e (sw5e_ec.js)');
const cpr=L.filter(x=>CPR_CAT[x.nome]);if(cpr.length!==3)falha('não achei os três catálogos do Cyberpunk');
// módulos (src/mod/<nome>/): um arquivo com hash por módulo; o mapa de módulos diz ao navegador onde está cada um
const MODS=MONTA.modulosPublicados(),uMod={};for(const M of MODS)uMod[M.nome]=gravaCodigo('mod-'+M.nome,M.cod);
if(MODS.length!==mapaTeste.length&&!(MODS.length&&mapaTeste.length===1))falha('o mapa de módulos não bate com src/mod/');
const mapa=MODS.length?MONTA.mapaModulos(MODS,M=>'./'+uMod[M.nome]):'';
// módulo em pedaços: modulo('mesa') pede todos os arquivos de uma vez (os dele e os dos módulos que ele importa), em vez de descobrir um depois do outro
const MOD_POR_NOME=Object.fromEntries(MODS.map(M=>[M.nome,M]));
const arquivosDoModulo=nome=>[nome,...[...MOD_POR_NOME[nome].cod.matchAll(/^import (?:.* from )?'mod\/([\w-]+)';/gm)].flatMap(x=>arquivosDoModulo(x[1]))];
const juntos=Object.fromEntries(MODS.filter(M=>M.pedacos).map(M=>[M.nome,arquivosDoModulo(M.nome).map(n=>uMod[n])]));
// cada catálogo fica em seu próprio bloco de linhas; a ordem é a mesma do index.html
// cada pasta do aplicativo vira um arquivo: numa versão nova, o navegador só baixa de novo as pastas que mudaram
const uApp=partes.map((x,i)=>gravaCodigo('app-'+x.js.match(/^\/\* app:([\w-]+)/)[1],x.js+(i===partes.length-1?'\n'+rota.js:'')));
const uSw=gravaCodigo('sw5e',sw.js),uSwEc=gravaCodigo('expandido-sw5e',swEc.js),uCpr=gravaCodigo('cpr',cpr.map(x=>x.js).join('\n;\n')),uCat=gravaCodigo('catalogos',cat.map(x=>x.js).join('\n;\n')),uDep=depois.map(x=>gravaCodigo(x.nome.replace(/\.js$/,''),x.js)),uSupa=grava('supabase',le('lib/supabase.js'));
// leitor de PDF: só é baixado por quem importa uma ficha em PDF
const uPdf=[grava('pdf',le('lib/pdf.min.js')),grava('pdfleitor',le('lib/pdf.worker.min.js'))];
// leitor de imagem (ficha em PDF que é foto ou impressão): só é baixado nesse caso
const uOcr={};for(const f of ['tesseract.esm.min.js','worker.min.js','tesseract-core-simd-lstm.wasm.js','por.traineddata.gz']){const b=fs.readFileSync(path.join(RAIZ,'lib/ocr',f)),h=cripto.createHash('sha256').update(b).digest('hex').slice(0,10);uOcr[f]='d/ocr/'+h+'/'+f;fs.mkdirSync(path.join(SAI,'d/ocr',h),{recursive:true});fs.writeFileSync(path.join(SAI,uOcr[f]),b)}
// montador de PDF da ficha (pdf-lib): só é baixado por quem exporta a ficha em PDF
const uPdfMontar=grava('pdfmontar',le('lib/pdf-lib.esm.min.js'));

// dados 3D (três.js + física): só é baixado por quem rola com os dados 3D ligados
const uD3=grava('dados3d',le('lib/dados3d.js'));
// único código dentro da página; o navegador só aceita este, pela impressão digital na CSP
const dentro=`window.OCR_URL=${JSON.stringify(uOcr)};window.MODULOS_JUNTOS=${JSON.stringify(juntos)};window.SW5E_URL=${JSON.stringify(uSw)};window.SW5E_EC_URL=${JSON.stringify(uSwEc)};window.CPR_URL=${JSON.stringify(uCpr)};window.DADOS_URL=${JSON.stringify(uDep)};window.SUPA_URL=${JSON.stringify(uSupa)};window.PDF_URL=${JSON.stringify(uPdf)};window.PDFLIB_URL=${JSON.stringify(uPdfMontar)};window.DADOS3D_URL=${JSON.stringify(uD3)};(function(){window.addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='SCRIPT'||!/(app-[a-z0-9-]+|catalogos)-[0-9a-f]+[.]js/.test(t.src)||document.getElementById('cargaE'))return;var d=document.createElement('div'),b=document.createElement('button');d.id='cargaE';d.setAttribute('role','alert');d.style.cssText='position:fixed;inset:auto 16px 16px;z-index:99;padding:16px;border-radius:12px;background:#1c1917;color:#fff;font:16px system-ui';d.textContent='O site não carregou por completo. Confira sua conexão. ';b.textContent='Tentar de novo';b.style.cssText='font:inherit;padding:8px 14px;margin-left:8px';b.onclick=function(){location.reload()};d.appendChild(b);(document.body||document.documentElement).appendChild(d)},true)})()`;
try{new Function(dentro)}catch(e){falha('código da página: '+e.message)}
const banco=(le('config.js').match(/https:\/\/[\w.-]+/)||[])[0];if(!banco)falha('não achei o endereço do banco no config.js');
// Carga do código, em dois jeitos:
// - quem já tem conta ou fichas (quase sempre com tudo guardado no aparelho): na hora, em <script defer>, como sempre foi;
// - visitante: só depois dos estilos. Este trecho fica no fim da página, e o navegador só o roda com os estilos prontos. Baixando tudo junto, o
//   código disputava a rede com eles, e no celular com 4G lento (HTTP/2) a apresentação esperava ~3,8 s; assim aparece em ~1 s.
// Quem está logado já abre a conexão com o banco enquanto o código chega (preconnect): a primeira consulta sai sem esperar o aperto de mão.
// O catálogo do SW5e ou do Cyberpunk vem na frente quando o perfil já está nele. A ordem é sempre a da lista.
const lista=JSON.stringify(['config.js',uCat,...uApp]);
const comeca=`window.CARGA=${lista};(function(){var jogador=true;try{var s=(JSON.parse(localStorage.getItem('forja.perfil')||'{}')||{}).sis,u=s==='sw5e'?window.SW5E_URL:s==='cpr'?window.CPR_URL:'';if(u)CARGA.unshift(u);var logado=Object.keys(localStorage).some(function(k){return/^sb-.+-auth-token/.test(k)});jogador=!!localStorage.getItem('forja.semconta')||logado;if(logado)document.write('<link rel="preconnect" href="${banco}" crossorigin>')}catch(e){}if(jogador){CARGA.forEach(function(u){document.write('<script src="'+u+'" defer><\\/script>')});CARGA=[]}})()`;
const carrega=`CARGA.forEach(function(u){var s=document.createElement('script');s.src=u;s.async=false;document.head.appendChild(s)})`;
for(const c of [comeca,carrega])try{new Function(c)}catch(e){falha('código de carga: '+e.message)}
const hashCsp=t=>`'sha256-${cripto.createHash('sha256').update(t).digest('base64')}'`;
// src/abertura: o pequeno código que mostra a apresentação antes de o aplicativo baixar também fica dentro da página
const abertura=[...antes.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);if(abertura.length!==1)falha('esperava só o código de src/abertura antes dos catálogos');
const csp=["default-src 'self'",`script-src 'self' ${hashCsp(dentro)} ${hashCsp(abertura[0])} ${hashCsp(comeca)} ${hashCsp(carrega)}${mapa?' '+hashCsp(mapa):''} https://www.youtube.com`,"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com","font-src 'self' data: https://fonts.gstatic.com","img-src 'self' data: blob: https:","media-src 'self' data: blob: https:",`connect-src 'self' ${banco} ${banco.replace('https:','wss:')}`,"frame-src https://www.youtube.com https://www.youtube-nocookie.com","object-src 'none'","base-uri 'none'","form-action 'self'"].join('; ');
const cabeca=`${mapa?`<script type="importmap">${mapa}</script>\n`:''}<script>${dentro}</script>
<script>${comeca}</script>`;
if(!antes.includes('<!--carga-->'))falha('não achei o lugar dos scripts');
// CSS: os <style> da página (os três sistemas, ~180 KB) viram um arquivo com hash, guardado pelo navegador entre versões.
// A ordem dos blocos é mantida (a cascata fica igual); o <link> entra no lugar do primeiro bloco, ainda no <head>.
const blocos=[];let primeiro=true;const tiraCss=t=>t.replace(/<style>([\s\S]*?)<\/style>/g,(_,c)=>{blocos.push(c+'\n');if(primeiro){primeiro=false;return '<!--css-->'}return ''});
const antesSemCss=tiraCss(antes),foraSemCss=tiraCss(fora);
if(!blocos.length||!antesSemCss.includes('<!--css-->'))falha('não achei o CSS da página no <head>');
// letras do site: cada url(letras/x.woff2) do CSS vira o arquivo com hash, na mesma pasta do estilo
const uLetras={};const comLetras=css=>css.replace(/url\(letras\/([\w-]+)\.woff2\)/g,(_,n)=>{
  if(!uLetras[n]){const b=fs.readFileSync(path.join(RAIZ,'letras',n+'.woff2'));uLetras[n]=`letra-${n}-${cripto.createHash('sha256').update(b).digest('hex').slice(0,10)}.woff2`;fs.writeFileSync(path.join(D,uLetras[n]),b)}
  return `url(${uLetras[n]})`});
const uCss=MONTA.pedacos(blocos,c=>Buffer.byteLength(c)).map((g,i)=>{const c=compactaCss(comLetras(g.join(''))),h=cripto.createHash('sha256').update(c).digest('hex').slice(0,10),u=`d/estilo${i?'-p'+(i+1):''}-${h}.css`;fs.writeFileSync(path.join(SAI,u),c);return u});
fs.writeFileSync(path.join(SAI,'index.html'),antesSemCss.replace('<!--css-->',()=>uCss.map(u=>`<link rel="stylesheet" href="${u}">`).join('\n')).replace(/(<meta charset[^>]*>)/i,(_,m)=>m+`\n<meta http-equiv="Content-Security-Policy" content="${csp}">`).replace('<!--carga-->',()=>cabeca)+foraSemCss.replace('</body>',()=>`<script>${carrega}</script>\n</body>`));
if(!fs.readFileSync(path.join(SAI,'index.html'),'utf8').includes(carrega))falha('o código de carga não entrou na página');
fs.copyFileSync(path.join(RAIZ,'config.js'),path.join(SAI,'config.js'));
fs.cpSync(path.join(RAIZ,'imagens'),path.join(SAI,'imagens'),{recursive:true}); // fichas de verdade na apresentação (pagina.html)
fs.writeFileSync(path.join(SAI,'novidades.json'),JSON.stringify(NOVS));fs.writeFileSync(path.join(SAI,'versao.json'),JSON.stringify({v:NOVS[0].v,t:NOVS[0].titulo}));
if(!/Content-Security-Policy/.test(fs.readFileSync(path.join(SAI,'index.html'),'utf8')))falha('a regra de segurança não entrou na página');
const kb=f=>Math.round(fs.statSync(path.join(SAI,f)).size/1024)+' KB';
console.log('publico/ pronto');['index.html',...uCss,uCat,uSw,uCpr,...uApp,...Object.values(uMod),uSupa,...uDep].forEach(f=>console.log(' ',f,kb(f)));
