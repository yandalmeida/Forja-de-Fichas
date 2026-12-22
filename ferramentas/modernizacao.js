// Mede quanto do código do site já foi modernizado (regras na seção "Modernização" do CLAUDE.md). Uso:
//   node ferramentas/modernizacao.js          mostra a porcentagem e de onde ela vem
//   node ferramentas/modernizacao.js --curto  só a linha do total (para colar no resumo de cada atualização)
// O número é sempre calculado do código, nunca estimado: qualquer conta que rodar no mesmo commit vê o mesmo valor.
// Conta só o aplicativo (src/app/ e src/mod/); catálogos, dados gerados ("GERADO por" no começo) e CSS ficam de fora (são dados e estilo, não lógica).
//
// Componentes e pesos (somam 100%):
//   Legibilidade 50%  parte do código (em bytes) que está em linhas de até 160 caracteres. O código antigo tem linhas de
//                     milhares de caracteres; cada função reescrita no padrão novo sobe este número.
//   Módulos      25%  parte do código (em bytes) que já está em src/mod/ (módulos de verdade, com import/export).
//   Avisos       15%  quantos dos 61 avisos do verificador que existiam no começo (21/12/2026) já foram corrigidos.
//   Testes       10%  verificações em testes/calculos.py, até a meta de 60 (contas da ficha protegidas antes de reescrever).
'use strict';
const fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'..');
const AVISOS_NO_COMECO=61,META_TESTES=60;

function arquivosJs(dir){
  if(!fs.existsSync(dir))return [];
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
    const p=path.join(dir,e.name);
    if(e.isDirectory())return arquivosJs(p);
    return e.name.endsWith('.js')?[p]:[];
  });
}
const pct=(parte,todo)=>todo?Math.min(100,parte/todo*100):0;

function medir(){
  const app=arquivosJs(path.join(RAIZ,'src','app')),mod=arquivosJs(path.join(RAIZ,'src','mod'));
  let total=0,legivel=0,emModulo=0;
  for(const arq of [...app,...mod]){
    const texto=fs.readFileSync(arq,'utf8');
    if(/GERADO por/.test(texto.slice(0,400)))continue; // dados gerados por um script (ex.: bestiário do SW5e) contam como catálogo
    for(const linha of texto.split('\n')){
      const bytes=Buffer.byteLength(linha)+1;
      total+=bytes;
      if(linha.length<=160)legivel+=bytes;
    }
    if(mod.includes(arq))emModulo+=Buffer.byteLength(texto);
  }
  const base=JSON.parse(fs.readFileSync(path.join(RAIZ,'testes','lint_base.json'),'utf8'));
  const avisos=Object.values(base).reduce((s,porRegra)=>s+Object.values(porRegra).reduce((a,b)=>a+b,0),0);
  const calculos=fs.readFileSync(path.join(RAIZ,'testes','calculos.py'),'utf8');
  /* conta as chamadas ok('...') escritas no arquivo (um ok dentro de um for conta uma vez): um número estável */
  const testes=(calculos.match(/\bok\(f?'/g)||[]).length;
  const partes=[
    {nome:'Legibilidade',peso:50,valor:pct(legivel,total),txt:`${Math.round(legivel/1024)} de ${Math.round(total/1024)} KB em linhas de até 160 caracteres`},
    {nome:'Módulos',     peso:25,valor:pct(emModulo,total),txt:`${Math.round(emModulo/1024)} KB em src/mod/`},
    {nome:'Avisos',      peso:15,valor:pct(AVISOS_NO_COMECO-avisos,AVISOS_NO_COMECO),txt:`${avisos} de ${AVISOS_NO_COMECO} avisos antigos ainda abertos`},
    {nome:'Testes',      peso:10,valor:pct(testes,META_TESTES),txt:`${testes} de ${META_TESTES} verificações em testes/calculos.py`},
  ];
  const totalPct=partes.reduce((s,p)=>s+p.valor*p.peso/100,0);
  return {total:totalPct,partes};
}
module.exports={medir};

if(require.main===module){
  const r=medir();
  if(process.argv.includes('--curto')){console.log(`Modernização do código: ${r.total.toFixed(1)}%`);process.exit(0)}
  console.log(`Modernização do código: ${r.total.toFixed(1)}%\n`);
  for(const p of r.partes)console.log(`  ${p.nome.padEnd(13)} ${p.valor.toFixed(1).padStart(5)}%  (peso ${p.peso}%)  ${p.txt}`);
}
