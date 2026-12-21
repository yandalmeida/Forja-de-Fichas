// Confere a sintaxe de todos os <script> do site (montado de src/). Uso: node testes/sintaxe.js
// O erro aponta o arquivo de src/ e a linha dentro dele.
const vm=require('vm'),{montar,onde}=require('../ferramentas/montar');
const r=montar(),h=r.html,re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m,n=0,b=0;
while((m=re.exec(h))){
  if(/src=/.test(m[1])||/json/.test(m[1]))continue;n++;
  const ini=m.index+m[0].indexOf('>')+1;
  try{new vm.Script(m[2])}catch(e){b++;const l=(e.stack.match(/evalmachine\.<anonymous>:(\d+)/)||[])[1];
    const pos=l?ini+m[2].split('\n').slice(0,l-1).join('\n').length+1:ini;console.log(onde(r,pos),e.message)}
}
console.log(n,'scripts',b,'erros');process.exit(b||!n?1:0)
