// Verificador de código (ESLint) que só barra o que é NOVO. Uso:
//   node testes/lint.js              confere: falha se algum arquivo de src/ ganhou avisos de uma regra
//   node testes/lint.js --lista      mostra todos os avisos atuais (arquivo:linha regra mensagem)
//   node testes/lint.js --atualiza   regrava testes/lint_base.json (rode depois de CORRIGIR avisos, para travar o ganho)
// Precisa de: npm i --no-save eslint @eslint/js globals
//
// Os módulos (src/mod/<nome>/) são lidos à parte, como módulos (import/export), com os nomes globais do site disponíveis.
// Como funciona: o site é um espaço global só (cada pasta do app é um <script>, e os nomes valem em todos os seguintes).
// Por isso o ESLint lê todos os <script> da página montada como se fossem um arquivo só, na ordem em que o navegador
// roda; assim "nome não definido" e "variável nunca usada" valem para o site inteiro. Os avisos voltam para src/arquivo:linha.
// O código antigo tem avisos; eles ficam contados em testes/lint_base.json (por arquivo e por regra). O teste só falha
// quando uma contagem SOBE, ou seja, quando um trabalho novo trouxe um problema novo. Corrigiu avisos? rode --atualiza.
'use strict';
const fs=require('fs'),path=require('path');
const {Linter}=require('eslint'),js=require('@eslint/js'),globals=require('globals');
const {montar,onde,modulos}=require('../ferramentas/montar');
const BASE=path.join(__dirname,'lint_base.json');

// regras: as recomendadas do ESLint, menos as que só falam de estilo ou geram ruído neste código
const REGRAS={...js.configs.recommended.rules,
  'no-empty':'off',              // catch(e){} vazio é usado de propósito (localStorage, JSON)
  'no-useless-escape':'off',     // só estilo
  'no-prototype-builtins':'off', // só estilo
  'no-cond-assign':'off',        // while((m=re.exec(s))) é o jeito usual de percorrer regex
  'no-misleading-character-class':'off',
  'no-unused-vars':['warn',{vars:'all',args:'none',caughtErrors:'none',ignoreRestSiblings:true}],
};

// junta todos os <script> de código da página, lembrando de onde veio cada trecho
const r=montar(),re=/<script([^>]*)>([\s\S]*?)<\/script>/g,trechos=[];let m,cod='';
while((m=re.exec(r.html))){
  if(/src=|json|module|importmap/.test(m[1]))continue;
  const ini=m.index+m[0].indexOf('>')+1;
  trechos.push({c:cod.length,h:ini,n:m[2].length});cod+=m[2]+'\n';
}
const linIni=[0];for(let i=0;i<cod.length;i++)if(cod[i]==='\n')linIni.push(i+1);
function local(msg){                                     // linha/coluna do código junto → src/arquivo:linha
  const off=linIni[msg.line-1]+(msg.column||1)-1;
  const t=trechos.find(x=>off>=x.c&&off<=x.c+x.n)||trechos[trechos.length-1];
  return onde(r,t.h+(off-t.c));
}
// nomes criados com window.NOME=... (os catálogos fazem assim) contam como definidos
const doWindow=Object.fromEntries([...cod.matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)].map(x=>[x[1],'writable']));
const CONFIG=[{languageOptions:{ecmaVersion:'latest',sourceType:'script',
  globals:{...globals.browser,...doWindow,supabase:'readonly',pdfjsLib:'readonly',claude:'readonly',YT:'readonly'}},rules:REGRAS}];
const linter=new Linter({configType:'flat'});
const msgs=linter.verify(cod,CONFIG).map(x=>({...x,ond:local(x)}));
// os módulos (src/mod/) são lidos como módulos: enxergam os nomes globais do site, mas os seus não vazam
// let/var do site podem ser mudados pelos módulos (a mesa, em src/mod/mesa, muda SES, sesAba...); const e funções ficam só de leitura
const globaisSite=Object.fromEntries(linter.getSourceCode().scopeManager.globalScope.variables.map(v=>[v.name,v.defs.some(d=>d.parent&&d.parent.kind!=='const')?'writable':'readonly']));
const usadosPorModulos=new Set();
// módulo com ponte que importa outro (a mesa importa a ficha) também enxerga os nomes do outro, que ficam no window
const nomesDoModulo=nome=>[...(modulos().find(x=>x.nome===nome)||{cod:''}).cod.matchAll(/^(?:(?:async )?function\*? ?|class |const |let )([\w$]+)/gm)].map(x=>x[1]);
const doImportado=M=>Object.fromEntries([...M.cod.matchAll(/^import 'mod\/([\w-]+)';/gm)].flatMap(x=>nomesDoModulo(x[1])).map(n=>[n,'readonly']));
for(const M of modulos()){
  const cfg=[{...CONFIG[0],languageOptions:{...CONFIG[0].languageOptions,sourceType:'module',globals:{...CONFIG[0].languageOptions.globals,...globaisSite,...doImportado(M)}}}];
  const ml=[0];for(let i=0;i<M.cod.length;i++)if(M.cod[i]==='\n')ml.push(i+1);
  const res=linter.verify(M.cod,cfg);
  {const g=linter.getSourceCode().scopeManager.globalScope;for(const r of g.through)usadosPorModulos.add(r.identifier.name);for(const v of g.variables)if(v.references.length)usadosPorModulos.add(v.name)}
  for(const x of res){const off=ml[x.line-1]+(x.column||1)-1,p=M.partes.find(q=>off>=q.ini&&off<q.fim)||M.partes[M.partes.length-1];
    msgs.push({...x,ond:`src/${p.arq}:${M.cod.slice(p.ini,off).split('\n').length}`})}
}
// um nome do site que só os módulos usam (a mesa, em src/mod/mesa) não está "sem uso"
for(let i=msgs.length-1;i>=0;i--){const x=msgs[i],n=x.ruleId==='no-unused-vars'&&(x.message.match(/^'([^']+)' is (defined|assigned)/)||[])[1];if(n&&usadosPorModulos.has(n))msgs.splice(i,1)}
const fatal=msgs.filter(x=>x.fatal);
if(fatal.length){for(const x of fatal)console.log(x.ond,x.message);process.exit(1)}

const atual={},lista=[];
for(const x of msgs){const ond=x.ond,arq=ond.replace(/:\d+$/,''),k=x.ruleId;
  ((atual[arq]=atual[arq]||{})[k]=(atual[arq][k]||0)+1);lista.push({ond,arq,k,txt:x.message})}
const total=lista.length;

if(process.argv.includes('--lista')){
  for(const x of lista.sort((a,b)=>a.ond.localeCompare(b.ond,undefined,{numeric:true})))console.log(x.ond,x.k,x.txt);
  console.log(total,'avisos');process.exit(0);
}
if(process.argv.includes('--atualiza')){
  const ord={};for(const a of Object.keys(atual).sort())ord[a]=Object.fromEntries(Object.entries(atual[a]).sort());
  fs.writeFileSync(BASE,JSON.stringify(ord,null,1)+'\n');console.log('lint_base.json regravado:',total,'avisos');process.exit(0);
}
const base=fs.existsSync(BASE)?JSON.parse(fs.readFileSync(BASE,'utf8')):{};
let novos=0,menos=0;
for(const [arq,porRegra] of Object.entries(atual))for(const [k,n] of Object.entries(porRegra)){
  const b=(base[arq]||{})[k]||0;
  if(n>b){novos+=n-b;console.log(`\n${arq}: ${k} subiu de ${b} para ${n}. Avisos desta regra no arquivo:`);
    for(const x of lista)if(x.arq===arq&&x.k===k)console.log('  ',x.ond,x.txt)}
}
for(const [arq,porRegra] of Object.entries(base))for(const [k,b] of Object.entries(porRegra))menos+=Math.max(0,b-((atual[arq]||{})[k]||0));
console.log(`\n${total} avisos no código (${novos} novos, ${menos} a menos que a base)`);
if(menos&&!novos)console.log('Avisos foram corrigidos: rode  node testes/lint.js --atualiza  para travar o ganho.');
if(novos){console.log('Corrija os avisos novos acima (o código antigo pode ficar como está).');process.exit(1)}
