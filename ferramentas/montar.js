// Monta o site a partir da pasta src/. Uso:
//   node ferramentas/montar.js            grava index.html na raiz (para testes e para abrir no navegador)
//   node ferramentas/montar.js --conferir só confere se o index.html da raiz está igual ao que src/ monta
//
// Como funciona: src/pagina.html é a página com o HTML; cada marcador nela vira um bloco:
//   <!--@style estilo/30-inicio.css-->  →  <style>conteúdo do arquivo</style>
//   <!--@script catalogos/magias.js-->  →  <script>conteúdo do arquivo</script>
//   <!--@app app-->                     →  um <script>/* app:10-nucleo */ ...</script> por pasta de src/app/, em ordem,
//                                          e no fim um <script> que abre a primeira tela e roda o que esperava em aoIniciar
// Um caminho que é pasta junta todos os arquivos dela (e das subpastas) em ordem alfabética do caminho,
// por isso os nomes começam com números (10-, 20-...). Cada pasta do aplicativo é um <script> próprio (na versão
// publicada, um arquivo próprio, que o navegador só baixa de novo quando muda). As constantes de nível de topo
// valem em todos os scripts seguintes, como se fosse um arquivo só; mas uma função de uma pasta só existe depois
// que o script dela rodou: código que roda ao carregar só pode chamar funções da própria pasta ou das anteriores.
// O index.html montado não fica no repositório (.gitignore): src/ é a fonte. Não edite o index.html.
// Novidades: cada versão é um arquivo novidades/AAAA.MM.DD-letra.json ({data, titulo, novo, melhor, corrigido}).
// Daqui saem novidades.json (todas, da mais nova para a mais antiga), versao.json ({v, t} da mais nova) e o
// APP_VER, que entra num <script>/* app:00-versao */ próprio (publicar uma versão nova não muda o resto do app).
'use strict';
const fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'..'),SRC=path.join(RAIZ,'src'),NOV=path.join(RAIZ,'novidades');
const VER_RE=/^(\d{4}\.\d{2}\.\d{2}-[a-z])\.json$/;
function novidades(dir=NOV){                              // [{v,data,titulo,...}] da mais nova para a mais antiga
  const L=fs.readdirSync(dir).filter(n=>!n.startsWith('.')).map(n=>{const m=n.match(VER_RE);if(!m)throw new Error(`novidades/${n}: o nome precisa ser AAAA.MM.DD-letra.json`);
    let o;try{o=JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'))}catch(e){throw new Error(`novidades/${n}: JSON inválido (${e.message})`)}return {v:m[1],...o}});
  return L.sort((a,b)=>a.v<b.v?1:-1);
}
const MARCA=/<!--@(style|script|app) ([^\s>]+)-->/g;

function arquivos(abs){                                   // arquivos de uma pasta, em ordem do caminho
  const st=fs.statSync(abs);if(st.isFile())return [abs];
  return fs.readdirSync(abs).filter(n=>!n.startsWith('.')).sort().flatMap(n=>arquivos(path.join(abs,n)));
}

// Devolve {html, partes:[{arq,ini,fim}]}; partes diz de que arquivo veio cada trecho do html (para mensagens de erro).
const ROTA='\n{\nsetTimeout(()=>{for(const f of INICIO.splice(0))f()},0);\nroute();\n}\n';   // última peça: abre a primeira tela e solta o que esperava em aoIniciar
function montar(src=SRC,op={}){
  const pag=fs.readFileSync(path.join(src,'pagina.html'),'utf8');
  let html='',ult=0,m;const partes=[];
  const poe=(txt,arq)=>{partes.push({arq,ini:html.length,fim:html.length+txt.length});html+=txt};
  MARCA.lastIndex=0;
  while((m=MARCA.exec(pag))){
    poe(pag.slice(ult,m.index),'pagina.html');ult=MARCA.lastIndex;
    const [,tipo,rel]=m,abs=path.join(src,rel);
    if(!fs.existsSync(abs))throw new Error(`src/pagina.html pede ${rel}, que não existe`);
    const lista=arquivos(abs);if(!lista.length)throw new Error(`a pasta src/${rel} está vazia`);
    const tag=tipo==='style'?'style':'script';
    if(tipo==='app'&&op.umBloco){                        // formato antigo (um bloco só), usado por dividir.js para conferir
      poe('<script>\n{\n','pagina.html');for(const a of lista)poe(fs.readFileSync(a,'utf8'),path.relative(src,a));poe('route();\n}\n</script>','pagina.html');continue;
    }
    if(tipo==='app'){
      const nv=novidades();if(!nv.length)throw new Error('a pasta novidades/ está vazia');
      poe(`<script>/* app:00-versao */\nconst APP_VER=${JSON.stringify(nv[0].v)};\n</script>\n`,'novidades/');
      const pastas=fs.readdirSync(abs,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort();
      if(lista.some(a=>path.dirname(a)===abs))throw new Error(`src/${rel}: todo arquivo do aplicativo fica numa pasta (10-nucleo, 20-mesa...)`);
      pastas.forEach((d,i)=>{poe(`<script>/* app:${d} */\n`,'pagina.html');for(const a of arquivos(path.join(abs,d)))poe(fs.readFileSync(a,'utf8'),path.relative(src,a));poe('</script>\n','pagina.html')});
      poe('<script>'+ROTA+'</script>','pagina.html');continue;
    }
    poe(`<${tag}>`,'pagina.html');
    for(const a of lista)poe(fs.readFileSync(a,'utf8'),path.relative(src,a));
    poe(`</${tag}>`,'pagina.html');
  }
  poe(pag.slice(ult),'pagina.html');
  return {html,partes};
}

// Diz em que arquivo de src/ (e em que linha dele) fica a posição pos do html montado.
function onde(r,pos){
  const p=r.partes.find(x=>pos>=x.ini&&pos<x.fim)||r.partes[r.partes.length-1];
  const linha=r.html.slice(p.ini,pos).split('\n').length;
  return `src/${p.arq}:${linha}`;
}

// grava index.html, novidades.json e versao.json na raiz (pasta dest), como o site publicado os serve
function grava(dest=RAIZ){const r=montar(),nv=novidades();
  fs.writeFileSync(path.join(dest,'index.html'),r.html);
  fs.writeFileSync(path.join(dest,'novidades.json'),JSON.stringify(nv,null,1)+'\n');
  fs.writeFileSync(path.join(dest,'versao.json'),JSON.stringify({v:nv[0].v,t:nv[0].titulo})+'\n');
  return {r,nv}}
module.exports={montar,onde,novidades,grava,SRC,RAIZ};

if(require.main===module){
  const r=montar(),alvo=path.join(RAIZ,'index.html');
  if(process.argv.includes('--conferir')){
    const atual=fs.existsSync(alvo)?fs.readFileSync(alvo,'utf8'):'';
    if(atual!==r.html){console.error('index.html desatualizado: rode  node ferramentas/montar.js');process.exit(1)}
    console.log('index.html em dia com src/');
  }else{
    const {nv}=grava();
    console.log(`index.html montado: ${r.partes.filter(p=>p.arq!=='pagina.html'&&p.arq!=='novidades/').length} arquivos, ${Math.round(r.html.length/1024)} KB; versão ${nv[0].v}`);
  }
}
