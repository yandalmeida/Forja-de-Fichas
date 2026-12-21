// Monta o site a partir da pasta src/. Uso:
//   node ferramentas/montar.js            grava index.html na raiz (para testes e para abrir no navegador)
//   node ferramentas/montar.js --conferir só confere se o index.html da raiz está igual ao que src/ monta
//
// Como funciona: src/pagina.html é a página com o HTML; cada marcador nela vira um bloco:
//   <!--@style estilo/30-inicio.css-->  →  <style>conteúdo do arquivo</style>
//   <!--@script catalogos/magias.js-->  →  <script>conteúdo do arquivo</script>
//   <!--@app app-->                     →  <script>\n{\n arquivos de src/app/ em ordem }\n</script>
// Um caminho que é pasta junta todos os arquivos dela (e das subpastas) em ordem alfabética do caminho,
// por isso os nomes começam com números (10-, 20-...). O aplicativo inteiro fica dentro de um bloco { }
// para que as constantes não vazem para a página; o montador acrescenta esse bloco.
// O index.html montado não fica no repositório (.gitignore): src/ é a fonte. Não edite o index.html.
'use strict';
const fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'..'),SRC=path.join(RAIZ,'src');
const MARCA=/<!--@(style|script|app) ([^\s>]+)-->/g;

function arquivos(abs){                                   // arquivos de uma pasta, em ordem do caminho
  const st=fs.statSync(abs);if(st.isFile())return [abs];
  return fs.readdirSync(abs).filter(n=>!n.startsWith('.')).sort().flatMap(n=>arquivos(path.join(abs,n)));
}

// Devolve {html, partes:[{arq,ini,fim}]}; partes diz de que arquivo veio cada trecho do html (para mensagens de erro).
function montar(src=SRC){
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
    poe(`<${tag}>`+(tipo==='app'?'\n{\n':''),'pagina.html');
    for(const a of lista)poe(fs.readFileSync(a,'utf8'),path.relative(src,a));
    poe((tipo==='app'?'}\n':'')+`</${tag}>`,'pagina.html');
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

module.exports={montar,onde,SRC,RAIZ};

if(require.main===module){
  const r=montar(),alvo=path.join(RAIZ,'index.html');
  if(process.argv.includes('--conferir')){
    const atual=fs.existsSync(alvo)?fs.readFileSync(alvo,'utf8'):'';
    if(atual!==r.html){console.error('index.html desatualizado: rode  node ferramentas/montar.js');process.exit(1)}
    console.log('index.html em dia com src/');
  }else{
    fs.writeFileSync(alvo,r.html);
    console.log(`index.html montado: ${r.partes.filter(p=>p.arq!=='pagina.html').length} arquivos, ${Math.round(r.html.length/1024)} KB`);
  }
}
