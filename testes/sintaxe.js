// Confere a sintaxe de todos os <script> do site (montado de src/). Uso: node testes/sintaxe.js
// O erro aponta o arquivo de src/ e a linha dentro dele.
const vm=require('vm'),{montar,onde}=require('../ferramentas/montar');
const r=montar(),h=r.html,re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,n=0,b=0;
while((m=re.exec(h))){
  if(/src=|json|importmap/.test(m[1]))continue;n++;
  const ini=m.index+m[0].indexOf('>')+1;
  try{new vm.Script(m[2])}catch(e){b++;const l=(e.stack.match(/evalmachine\.<anonymous>:(\d+)/)||[])[1];
    const pos=l?ini+m[2].split('\n').slice(0,l-1).join('\n').length+1:ini;console.log(onde(r,pos),e.message)}
}
// módulos (src/mod/): o node confere a sintaxe de módulo (import/export) e diz a linha
const cp=require('child_process'),os=require('os'),fs=require('fs'),path=require('path'),{modulos}=require('../ferramentas/montar');
for(const M of modulos()){n++;const tmp=path.join(os.tmpdir(),'forja-mod-'+M.nome+'.mjs');fs.writeFileSync(tmp,M.cod);
  try{cp.execFileSync(process.execPath,['--check',tmp],{stdio:'pipe'})}catch(e){b++;const t=String(e.stderr),l=+((t.match(/\.mjs:(\d+)/)||[])[1]||1);
    const pos=M.cod.split('\n').slice(0,l-1).join('\n').length+1,p=M.partes.find(x=>pos>=x.ini&&pos<x.fim)||M.partes[0];
    console.log(`src/${p.arq}:${M.cod.slice(p.ini,pos).split('\n').length}`,(t.match(/SyntaxError: .*/)||[t.split('\n')[0]])[0])}
  fs.rmSync(tmp,{force:true})}
console.log(n,'scripts',b,'erros');process.exit(b||!n?1:0)
