// Divide um index.html de arquivo único em src/ (o formato que ferramentas/montar.js monta de volta).
// Uso: node ferramentas/dividir.js [arquivo.html] [pasta-destino]   (padrão: index.html → src/)
//
// Foi usado uma vez para criar src/. Continua aqui para quem tiver um branch antigo, feito quando o site
// era um index.html só: rode `node ferramentas/dividir.js index-do-branch.html /tmp/src-velho` e compare
// /tmp/src-velho com src/ para levar as mudanças para o arquivo certo.
// Só grava se o resultado montar de volta exatamente o mesmo html, byte a byte.
// Precisa do acorn (npm i --no-save acorn) para cortar o aplicativo só entre comandos inteiros.
'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const {montar}=require('./montar');
let acorn;try{acorn=require('acorn')}catch(e){console.error('Falta o acorn: npm i --no-save --no-package-lock acorn');process.exit(1)}

const RAIZ=path.join(__dirname,'..');
const ENT=path.resolve(process.argv[2]||path.join(RAIZ,'index.html')),DEST=path.resolve(process.argv[3]||path.join(RAIZ,'src'));
const html=fs.readFileSync(ENT,'utf8');

const SEM_ACENTO=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const VAZIAS=new Set('de da do das dos e a o os as que pelas pelos pela pelo para com no na nos nas em um uma ou the of roda app conta vindos quem tudo fica ficam so'.split(' '));
const slug=(t,max=4)=>SEM_ACENTO(t).toLowerCase().replace(/&/g,' e ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w&&!VAZIAS.has(w)).slice(0,max).join('-')||'parte';
const num=i=>String((i+1)*10).padStart(2,'0');

// ---------- estilo: os blocos <style> na ordem da página ----------
const CSS_NOMES=['base','cabecalho','inicio','assistente','ficha','telas'];
// ---------- aplicativo: em que pasta fica cada seção (pelo título /* ===== TÍTULO ===== */) ----------
const PASTAS=[['10-nucleo',['inicio-app','dados-regras','utilidades','armazenamento-sincronizacao','calculos-automaticos','perfil-preferencias','sistema-regras','compartilhar-ficha-somente-leitura','dados']],
  ['20-mesa',['sessao','mapa-sessao','combate-automatico']],
  ['30-telas',['roteamento','d20-acompanha-cursor','d20-toque-rola','brasas-tela-principal','inicio','assistente-criacao']],
  ['40-ficha',['ficha','ficha-barra-lateral-cartoes','recursos-classe','subir-nivel','descer-nivel','talentos','forma-selvagem','pv-temporarios','transformacoes-livres','tracos-especie','manobras','cozinheiro-petiscos','escolhas-classe','invocacoes-misticas','masmorras-crueis','magias','itens','loja-inventario']],
  ['50-oficina',['homebrew']],['60-acoes',['modais','acoes']],['70-tomo',['tomo-brasas']],['80-importar',['importar-ficha-pdf']],['90-cyberpunk',['cyberpunk-red']]];
const PASTA_DE=new Map(PASTAS.flatMap(([p,l])=>l.map(s=>[s,p])));
const GRANDE=70*1024,PEDACO=30*1024;   // seções maiores que GRANDE viram vários arquivos de ~PEDACO, cortados nos subtítulos

const T=new Map();                     // caminho relativo → conteúdo
const poe=(rel,txt)=>{if(T.has(rel))throw new Error('nome repetido: '+rel);T.set(rel,txt)};

// ---------- acha os blocos ----------
const re=/<(style|script)>([\s\S]*?)<\/\1>/g;let m,pag='',ult=0,nCss=0;
const app=[];
while((m=re.exec(html))){
  const [tudo,tag,corpo]=m;pag+=html.slice(ult,m.index);ult=re.lastIndex;
  if(tag==='style'){
    const nome=`estilo/${num(nCss)}-${CSS_NOMES[nCss]||'estilo-'+(nCss+1)}`;nCss++;
    const fimIc=corpo.indexOf('/*fim-ic*/\n');
    if(fimIc>=0){const c=fimIc+'/*fim-ic*/\n'.length;poe(nome+'/10-icones.css',corpo.slice(0,c));poe(nome+'/20-'+nome.split('-').pop()+'.css',corpo.slice(c));pag+=`<!--@style ${nome}-->`}
    else{poe(nome+'.css',corpo);pag+=`<!--@style ${nome}.css-->`}
    continue;
  }
  const nm=(corpo.match(/^\/\* ([\w.]+) \*\//)||[])[1];
  if(nm){poe('catalogos/'+nm,corpo);pag+=`<!--@script catalogos/${nm}-->`;continue}
  if(/^\n\{\n/.test(corpo)&&/\nroute\(\);\n\}\n$/.test(corpo)){pag+='<!--@app app-->';app.push(corpo);continue}
  throw new Error('script sem nome na linha '+html.slice(0,m.index).split('\n').length+': ponha /* nome.js */ na primeira linha');
}
pag+=html.slice(ult);
if(app.length!==1)throw new Error('esperava um aplicativo só, achei '+app.length);

// ---------- corta o aplicativo ----------
const corpoApp=app[0].slice(3,-2);                                    // sem o "\n{\n" do começo e o "}\n" do fim
const prog=acorn.parse(app[0],{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});
const cmds=prog.body[0].body.map(s=>[s.start-3,s.end-3]);             // posições dentro de corpoApp
const livre=p=>!cmds.some(([a,b])=>a<p&&p<b);                         // p não cai no meio de um comando
const linhas=[];{let p=0;for(const l of corpoApp.split('\n')){linhas.push([p,l]);p+=l.length+1}}
const titulo=l=>{const t=l.match(/^\/\* =+ (.+?)(?: =+.*)?$/);return t&&t[1].replace(/\s*=+\s*\*\/\s*$/,'')};
const sub=l=>{const t=l.match(/^\/\* -{3,} (.+?)(?: -{3,}.*)?$/);return t&&t[1].replace(/\s*-+\s*\*\/\s*$/,'')};
const secs=[{ini:0,t:'início do app'}];
for(const [p,l] of linhas){const t=titulo(l);if(t&&p>0&&livre(p))secs.push({ini:p,t})}
secs.forEach((s,i)=>{s.fim=i+1<secs.length?secs[i+1].ini:corpoApp.length});
let pasta='10-nucleo',ordemP=PASTAS.map(x=>x[0]);const cont={};
for(const s of secs){
  const t0=s.t.split('(')[0],antes=t0.split(':')[0];          // "FICHA: barra lateral" → ficha-barra-lateral; "TOMO DAS BRASAS: ..." → tomo-brasas
  const sl=s.ini===0?'inicio-app':slug(slug(antes).includes('-')?antes:t0);
  const p=PASTA_DE.get(sl);if(p&&ordemP.indexOf(p)>=ordemP.indexOf(pasta))pasta=p;   // seção nova sem pasta fica com a de antes
  // pedaços: seções grandes são cortadas nos subtítulos /* ---- ... */
  const cortes=[s.ini];
  if(s.fim-s.ini>GRANDE){let base=s.ini;
    for(const [p,l] of linhas){if(p<=s.ini||p>=s.fim)continue;const t=sub(l);
      if(t&&p-base>=PEDACO&&s.fim-p>=PEDACO/2&&livre(p)){cortes.push(p);base=p}}}
  cortes.forEach((c,i)=>{
    const f=i+1<cortes.length?cortes[i+1]:s.fim;cont[pasta]=(cont[pasta]||0)+1;
    const nomeP=i===0?sl:slug(sub(corpoApp.slice(c,corpoApp.indexOf('\n',c)))||'parte',3);
    const n=String(cont[pasta]*10).padStart(3,'0');
    poe(`app/${pasta}/${n}-${nomeP}.js`,corpoApp.slice(c,f));
  });
}
{const ult=[...T.keys()].filter(k=>k.startsWith('app/')).sort().pop();T.set(ult,T.get(ult).replace(/route\(\);\n$/,''))}   // o montador põe route() no fim
poe('pagina.html',pag);

// ---------- grava numa pasta temporária, confere a ida e a volta e só então troca ----------
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'forja-src-'));
for(const [rel,txt] of T){const a=path.join(tmp,rel);fs.mkdirSync(path.dirname(a),{recursive:true});fs.writeFileSync(a,txt)}
const volta=montar(tmp,{umBloco:true}).html;
if(volta!==html){let i=0;while(volta[i]===html[i])i++;console.error('A volta não deu o mesmo html; primeira diferença no caractere',i);process.exit(1)}
fs.rmSync(DEST,{recursive:true,force:true});fs.mkdirSync(path.dirname(DEST),{recursive:true});fs.cpSync(tmp,DEST,{recursive:true});fs.rmSync(tmp,{recursive:true,force:true});
const kb=n=>Math.round(n/1024)+' KB';
console.log(`${path.relative(process.cwd(),DEST)||'.'}: ${T.size} arquivos; volta idêntica ao original (${kb(html.length)})`);
const maior=[...T].sort((a,b)=>b[1].length-a[1].length).slice(0,5).map(([r,t])=>`${r} ${kb(t.length)}`);console.log('maiores:',maior.join(' · '));
