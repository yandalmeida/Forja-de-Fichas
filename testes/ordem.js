// Confere a ordem de carregamento do aplicativo. Uso: node testes/ordem.js  (precisa de: npm i --no-save acorn)
// Cada pasta de src/app/ é um <script> próprio. Uma função só existe depois que o script da pasta dela rodou;
// então o código que roda no carregamento (fora de funções, e o que ele chama) não pode chamar uma função de uma
// pasta posterior. Para isso existe aoIniciar(fn) (src/app/10-nucleo/001-inicio.js), ou a guarda
// `if(typeof nome==='function')nome()` quando a pasta posterior refaz o trabalho ao carregar.
'use strict';
const fs=require('fs'),path=require('path');
let acorn;try{acorn=require('acorn')}catch(e){console.error('Falta o acorn: npm i --no-save --no-package-lock acorn');process.exit(1)}
const APP=path.join(__dirname,'..','src','app');
const pastas=fs.readdirSync(APP).filter(d=>fs.statSync(path.join(APP,d)).isDirectory()).sort();
const L=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?L(path.join(d,e.name)):[path.join(d,e.name)]).sort();
const progs=pastas.map(p=>{const arqs=L(path.join(APP,p));let t='',ini=[];for(const a of arqs){ini.push([t.length,a]);t+=fs.readFileSync(a,'utf8')}
  return {ast:acorn.parse(t,{ecmaVersion:'latest'}),ini,t}});
const onde=(i,pos)=>{const P=progs[i];let a=P.ini[0];for(const x of P.ini)if(x[0]<=pos)a=x;return path.relative(path.join(APP,'..','..'),a[1])+':'+P.t.slice(a[0],pos).split('\n').length};
const decl={};
progs.forEach((P,i)=>P.ast.body.forEach(st=>{
  if(st.type==='FunctionDeclaration')decl[st.id.name]={i,corpo:st.body};
  if(st.type==='VariableDeclaration')st.declarations.forEach(d=>{if(d.id.type==='Identifier'&&d.init&&/Function/.test(d.init.type))decl[d.id.name]={i,corpo:d.init.body}})}));
const FN=new Set(['FunctionExpression','ArrowFunctionExpression','FunctionDeclaration']);
function guardas(no,s=new Set()){ // nomes testados com typeof nome==='function'
  if(!no||typeof no.type!=='string')return s;
  if(no.type==='BinaryExpression'&&no.left.type==='UnaryExpression'&&no.left.operator==='typeof'&&no.left.argument.type==='Identifier')s.add(no.left.argument.name);
  for(const k in no){const v=no[k];if(Array.isArray(v))v.forEach(x=>guardas(x,s));else if(v&&typeof v.type==='string')guardas(v,s)}return s}
function chamadas(no,out){ // funções chamadas agora (sem entrar em funções, exceto as que são chamadas na hora)
  if(!no||typeof no.type!=='string')return;
  if(FN.has(no.type))return;
  if((no.type==='CallExpression'||no.type==='NewExpression')){if(no.callee.type==='Identifier')out.push([no.callee.name,no.start]);else if(FN.has(no.callee.type))chamadas(no.callee.body,out)}
  for(const k in no){if(k==='callee'&&no[k].type==='Identifier')continue;const v=no[k];if(Array.isArray(v))v.forEach(x=>chamadas(x,out));else if(v&&typeof v.type==='string')chamadas(v,out)}
}
const erros=[];
progs.forEach((P,i)=>{for(const st of P.ast.body){if(st.type==='FunctionDeclaration')continue;
  const vistos=new Set(),fila=[[st,'',guardas(st)]];
  while(fila.length){const [no,via,g]=fila.shift();const cs=[];
    if(no.type==='VariableDeclaration')no.declarations.forEach(d=>d.init&&!FN.has(d.init.type)&&chamadas(d.init,cs));else chamadas(no,cs);
    for(const [n] of cs){const d=decl[n];if(!d||vistos.has(n)||g.has(n))continue;vistos.add(n);
      if(d.i>i)erros.push(`${onde(i,st.start)}: no carregamento chama ${via}${n}() de ${pastas[d.i]}, que ainda não carregou`);
      else fila.push([d.corpo,via+n+'() → ',guardas(d.corpo)])}}
}});
erros.forEach(e=>console.log(e));
console.log(erros.length?`${erros.length} problema(s): use aoIniciar(fn) ou mova a função para uma pasta anterior`:`ordem de carregamento ok (${pastas.length} pastas)`);
process.exit(erros.length?1:0);
