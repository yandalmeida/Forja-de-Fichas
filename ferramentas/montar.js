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
// Módulos: cada pasta src/mod/<nome>/ é um módulo de JavaScript (com import/export; os arquivos dela são juntados em ordem).
// Eles não entram como <script>: antes do app vai um <script type="importmap"> que diz onde está cada 'mod/<nome>'.
// Aqui (index.html de teste) o módulo vai dentro do próprio mapa, como endereço data:; o construir.js grava um arquivo
// com hash por módulo (os grandes, em pedaços: pedacosDoModulo). O site baixa o módulo só quando o código chama modulo('<nome>') (src/app/10-nucleo/006-modulos.js).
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

// módulos de src/mod/: [{nome, cod, partes:[{arq,ini,fim}]}] (partes diz de que arquivo veio cada trecho de cod)
function modulos(src=SRC){
  const dir=path.join(src,'mod');if(!fs.existsSync(dir))return [];
  return fs.readdirSync(dir,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort().map(nome=>{
    let cod='';const partes=[];
    for(const a of arquivos(path.join(dir,nome))){const t=fs.readFileSync(a,'utf8');partes.push({arq:path.relative(src,a),ini:cod.length,fim:cod.length+t.length});cod+=t}
    if(!cod)throw new Error(`a pasta src/mod/${nome} está vazia`);
    if(!/^[a-z0-9-]+$/.test(nome))throw new Error(`src/mod/${nome}: use só letras minúsculas, números e hífen no nome do módulo`);
    const temPonte=/999-ponte\.js$/.test(partes[partes.length-1].arq);
    if(temPonte)cod+=poeNoWindow(cod.slice(0,partes[partes.length-1].ini));
    return {nome,cod,partes,temPonte}});
}
// mapa de módulos: {"imports":{"mod/nome": endereço}}; url(m) diz o endereço de cada um
const mapaModulos=(ms,url)=>JSON.stringify({imports:Object.fromEntries(ms.map(m=>['mod/'+m.nome,url(m)]))});
const dataUrl=m=>'data:text/javascript;base64,'+Buffer.from(m.cod+'\n//# sourceURL=mod/'+m.nome+'.js\n').toString('base64');

// Pedaços: os arquivos de uma pasta do aplicativo (ou os estilos) em grupos de até 60 KB, na ordem. Cada grupo vira um arquivo publicado, e
// uma versão nova só faz baixar de novo os grupos que mudaram (medido em 24/12/2026 nas 18 versões anteriores: de 182 KB para 77 KB por versão).
// Arquivo maior que o limite fica sozinho.
const LIMITE_DO_PEDACO=60000;
function pedacos(itens,tamanho=a=>fs.statSync(a).size){
  const grupos=[];let atual=[],soma=0;
  for(const item of itens){const t=tamanho(item);if(atual.length&&soma+t>LIMITE_DO_PEDACO){grupos.push(atual);atual=[];soma=0}atual.push(item);soma+=t}
  if(atual.length)grupos.push(atual);
  return grupos}

// Pastas partidas em base + módulo (as que têm 999-ponte.js: mesa, ficha, núcleo...): os nomes do módulo vão para o window, onde o resto do site
// (e os outros pedaços do mesmo módulo) os acha. Funções e constantes são copiadas; variáveis (let) podem ser lidas e trocadas dos dois lados.
// O código está no formato do Prettier: declaração de topo começa na primeira coluna, uma por linha (testes/modulos.js confere).
const DECLARACAO_DE_TOPO=/^(?:(?:async )?function\*? ?|class |(const|let) )([\w$]+)/gm;
function poeNoWindow(cod){
  const fixos=[],variaveis=[];for(const [,tipo,nome] of cod.matchAll(DECLARACAO_DE_TOPO))(tipo==='let'?variaveis:fixos).push(nome);
  return `/* os nomes daqui no window (ferramentas/montar.js) */\nObject.assign(window,{${fixos.join(',')}});\n`+
    variaveis.map(n=>`Object.defineProperty(window,'${n}',{get:()=>${n},set:v=>{${n}=v},configurable:true});\n`).join('')}

// O que é publicado: módulo grande com ponte sai em pedaços (mod/mesa-p1, mod/mesa-p2...), cada um com os arquivos seguidos que cabem em 60 KB.
// O principal (mod/mesa) só importa os pedaços, em ordem. O navegador baixa todos antes de rodar o primeiro: nunca fica pela metade.
function pedacosDoModulo(M){
  if(!M.temPonte||M.cod.length<=LIMITE_DO_PEDACO)return [M];
  const codigo=p=>M.cod.slice(p.ini,p.fim),ponte=M.partes[M.partes.length-1],fimDaPonte=codigo(ponte);
  const filhos=pedacos(M.partes.slice(0,-1),p=>Buffer.byteLength(codigo(p))).map((grupo,i)=>{
    const cod=grupo.map(codigo).join('');return {nome:`${M.nome}-p${i+1}`,cod:cod+poeNoWindow(cod),partes:grupo,de:M.nome}});
  const importa=/^import .*\n/gm;
  return [...filhos,{nome:M.nome,cod:(fimDaPonte.match(importa)||[]).join('')+filhos.map(f=>`import 'mod/${f.nome}';\n`).join('')+fimDaPonte.replace(importa,''),
    partes:[ponte],pedacos:filhos.map(f=>f.nome)}]}
const modulosPublicados=(src=SRC)=>modulos(src).flatMap(pedacosDoModulo);

// Devolve {html, partes:[{arq,ini,fim}]}; partes diz de que arquivo veio cada trecho do html (para mensagens de erro).
const ROTA='\n{\nsetTimeout(()=>{for(const f of INICIO.splice(0))f()},0);\nabreRota();\n}\n';   // última peça: abre a primeira tela e solta o que esperava em aoIniciar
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
      poe('<script>\n{\n','pagina.html');for(const a of lista)poe(fs.readFileSync(a,'utf8'),path.relative(src,a));poe('abreRota();\n}\n</script>','pagina.html');continue;
    }
    if(tipo==='app'){
      const nv=novidades();if(!nv.length)throw new Error('a pasta novidades/ está vazia');
      const ms=modulosPublicados(src);if(ms.length)poe(`<script type="importmap">${mapaModulos(ms,dataUrl)}</script>\n`,'src/mod/');
      poe(`<script>/* app:00-versao */\nconst APP_VER=${JSON.stringify(nv[0].v)};\n</script>\n`,'novidades/');
      const pastas=fs.readdirSync(abs,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort();
      if(lista.some(a=>path.dirname(a)===abs))throw new Error(`src/${rel}: todo arquivo do aplicativo fica numa pasta (10-nucleo, 20-mesa...)`);
      pastas.forEach(d=>pedacos(arquivos(path.join(abs,d))).forEach((grupo,i)=>{
        poe(`<script>/* app:${d}${i?'-p'+(i+1):''} */\n`,'pagina.html');for(const a of grupo)poe(fs.readFileSync(a,'utf8'),path.relative(src,a));poe('</script>\n','pagina.html')}));
      poe('<script>'+ROTA+'</script>','pagina.html');continue;
    }
    // cada arquivo de estilo num bloco: o construir.js junta os blocos em pedaços
    for(const grupo of tipo==='style'?lista.map(a=>[a]):[lista]){
      poe(`<${tag}>`,'pagina.html');
      for(const a of grupo)poe(fs.readFileSync(a,'utf8'),path.relative(src,a));
      poe(`</${tag}>`,'pagina.html');
    }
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
  // PROVA (só neste branch): os testes rodam contra o código compactado
  const {compactaJs,compactaCss}=require('./compacta');
  r.html=r.html.replace(/<script>([\s\S]*?)<\/script>/g,(t,c)=>c.trim()?'<script>'+compactaJs(c).replace(/abreRota\(\);?\s*\}\s*$/,'\nabreRota();\n}').replace(/\n+abreRota\(\);\n\}$/,'\nabreRota();\n}')+'\n</script>':t).replace(/<style>([\s\S]*?)<\/style>/g,(_,c)=>'<style>'+compactaCss(c)+'</style>');

  fs.writeFileSync(path.join(dest,'index.html'),r.html);
  fs.writeFileSync(path.join(dest,'novidades.json'),JSON.stringify(nv,null,1)+'\n');
  fs.writeFileSync(path.join(dest,'versao.json'),JSON.stringify({v:nv[0].v,t:nv[0].titulo})+'\n');
  return {r,nv}}
module.exports={montar,onde,novidades,grava,modulos,modulosPublicados,pedacos,arquivos,mapaModulos,SRC,RAIZ};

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
