"""Confere as descrições completas das magias: nome existe, formato aparece certo, nas duas edições. Uso: python testes/magias.py"""
import os,sys
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
JS=r"""(()=>{const F14={sis:'2014'},F24={sis:'2024'},r=[],ok=(n,c,x)=>r.push([n,!!c,x===undefined?'':String(x).slice(0,300)]);
const X=window.MAGTX,ns=Object.keys(X),nomes=new Set(MAGIAS_DND.lista.map(s=>s.n));
ok('toda descrição é de uma magia do catálogo',ns.every(n=>nomes.has(n)),ns.filter(n=>!nomes.has(n)));
ok('nenhuma repete magia que já tem texto do SRD',ns.every(n=>!SRD52.t[n]),ns.filter(n=>SRD52.t[n]));
const marca=ns.filter(n=>[F14,F24].some(f=>{const t=document.createElement('div');t.innerHTML=magiaTextoHTML(f,n);return /\*\*|(^|\s)_|\|/.test(t.textContent)||t.querySelector('p:empty')}));ok('sem marcação sobrando na tela',!marca.length,marca);
ok('componentes em todas',ns.every(n=>/^[VSM]/.test(X[n].c||'')),ns.filter(n=>!/^[VSM]/.test(X[n].c||'')));
const dif=ns.filter(n=>{if(n==='Vigor Arcano')return false;const s=MAGIAS_DND.lista.find(y=>y.n===n),d=String(s.dado||'').match(/^\d*d\d+/);return d&&!X[n].t.includes(d[0])});ok('dado da descrição bate com o que o site rola',!dif.length,dif);
const so=X['Raio de Bruxa'];ok('ficha de 2014 mostra a diferença',magiaTextoHTML(F14,'Raio de Bruxa').includes('Nas regras de 2014')&&!magiaTextoHTML(F24,'Raio de Bruxa').includes('Nas regras de 2014'));
ok('SRD continua com a atribuição',magiaTextoHTML(F24,'Bola de Fogo').includes('CC-BY-4.0')&&!magiaTextoHTML(F24,'Geada').includes('CC-BY'));
const met=MAGIAS_DND.lista.filter(s=>s.nv>0&&s.nv<=NVMAX&&ATRIBUTO_DA_SIGLA[s.kind]&&s.dado).filter(s=>{const t=SRD52.t[s.n]||(X[s.n]||{}).t;return t&&s.n!=='Prisão Mental'&&s.n!=='Garra Terrestre de Maximilian'&&/metade/i.test(t)===semMetade(s.n)}).map(s=>s.n);ok('metade do dano ao passar bate com a descrição',!met.length,met);
ok('quem passa sofre nada, metade ou tudo, conforme a magia',salvaguardaParte({metade:metadeNoSucesso(6,'Desintegrar')},21)===0&&salvaguardaParte({metade:metadeNoSucesso(3,'Bola de Fogo')},21)===10&&salvaguardaParte({metade:metadeNoSucesso(6,'Prisão Mental')},21)===21&&metadeNoSucesso(0,'Geada')===false);
ok('avisos de 2014 são de magias do SRD',Object.keys(MAG14).every(n=>SRD52.t[n]),Object.keys(MAG14).filter(n=>!SRD52.t[n]));
// os poderes do SW5e (pk sw5e) têm só o resumo próprio: ficam de fora desta conferência das magias de D&D
const s14=MAGIAS_DND.lista.filter(s=>s.pk!=='nj'&&!/^sw5e/.test(s.pk||'')&&!textoDaMagia(F14,s.n)).map(s=>s.n);ok('fichas de 2014 têm descrição completa',!s14.length,s14);
const m14=Object.keys(MAG14).filter(n=>{const t=document.createElement('div');t.innerHTML=magiaTextoHTML(F14,n);return /\*\*|(^|\s)_|§|\|/.test(t.textContent)});ok('avisos de 2014 sem marcação sobrando',!m14.length,m14);
ok('texto inteiro de 2014 não mistura o de 2024',/SRD 5\.1 /.test(magiaTextoHTML(F14,'Sono'))&&!/Nas regras de 2014/.test(magiaTextoHTML(F14,'Sono'))&&!/SRD 5\.1 /.test(magiaTextoHTML(F24,'Sono')));
const x=(v,n)=>magiaDoCatalogo({sis:v},n);ok('dados de cada edição',x('2014','Infligir Ferimentos').dado==='3d10'&&x('2024','Infligir Ferimentos').dado==='2d10'&&x('2014','Forma Animal').conc===true&&!x('2024','Forma Animal').conc&&x('2014','Conjurar Fada').kind===''&&x('2024','Oração Curativa').t==='10 minutos'&&x('2024','Sono').a==='18 m'&&metadeNoSucesso(8,'Debilitar Mente',x('2014','Debilitar Mente'))===2&&metadeNoSucesso(8,'Debilitar Mente',x('2024','Debilitar Mente'))===true);
const falta=MAGIAS_DND.lista.filter(s=>s.nv<=NVMAX&&s.pk!=='nj'&&!/^sw5e/.test(s.pk||'')&&!textoDaMagia(F24,s.n)).map(s=>s.n);ok('todas até o '+NVMAX+'º círculo têm descrição completa',!falta.length,falta);
const med=d=>{let t=0;String(d).replace(/\s/g,'').replace(/([+-]?)(\d*)d(\d+)|([+-]?\d+)/g,(m,sg,q,f,n)=>{if(f)t+=(sg==='-'?-1:1)*(+q||1)*(+f+1)/2;else t+=+n;return''});return Math.floor(t)},md=x=>Math.floor((x-10)/2),PB=m=>{const c={'1/8':.125,'1/4':.25,'1/2':.5}[m.nd]??+m.nd;return Math.max(2,2+Math.floor((c-1)/4))};
const pv=SRDMON.filter(m=>med(m.pvD)!==+m.pv).map(m=>m.nome);ok('PV dos monstros bate com os dados',!pv.length,pv);
const at=SRDMON.flatMap(m=>[...(m.ac||[]),...(m.bo||[]),...(m.re||[]),...(m.le||[])].filter(a=>a.atk!==''&&a.atk!=null&&!Object.values(m.at).some(v=>md(v)+PB(m)===+a.atk)).map(a=>m.nome+' '+a.n));ok('bonus de ataque dos monstros bate com atributo e ND',!at.length,at);
const md2=SRDMON.flatMap(m=>[...(m.tr||[]),...(m.ac||[]),...(m.bo||[]),...(m.re||[]),...(m.le||[])].flatMap(a=>[...String(a.t||'').matchAll(/(\d+) \((\d+d\d+[\d\s+d-]*)\)/g)].filter(x=>med(x[2])!==+x[1]).map(x=>m.nome+' '+x[0])));ok('media de dano dos monstros bate com os dados',!md2.length,md2);
const difd=MAGIAS_DND.lista.filter(s=>SRD52.t[s.n]&&s.dado&&!['Mísseis Mágicos'].includes(s.n)).filter(s=>{const d=String(s.dado).match(/\d+d\d+/);return d&&!SRD52.t[s.n].includes(d[0])}).map(s=>s.n);ok('dano das magias bate com o texto do SRD',!difd.length,difd);
const SV={DES:'Destreza',SAB:'Sabedoria',CON:'Constituição',FOR:'Força',INT:'Inteligência',CAR:'Carisma'},dsv=MAGIAS_DND.lista.filter(s=>SRD52.t[s.n]&&SV[s.kind]&&!new RegExp('salvaguardas? de [^.]{0,40}'+SV[s.kind]).test(SRD52.t[s.n].replace(/\n/g,' '))).map(s=>s.n);ok('salvaguarda das magias bate com o texto do SRD',!dsv.length,dsv);
ok('armas de 2014 com o dado certo',danoBaseDaArma(ARMAS_DND.find(x=>x[0]==='Tridente'),'2014')==='1d6'&&danoBaseDaArma(ARMAS_DND.find(x=>x[0]==='Tridente'),'2024')==='1d8');
return r})()""".replace('NVMAX',str(9))
ruim=0
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url=='http://forja.test/' else r.abort());pg.goto('http://forja.test/');pg.wait_for_timeout(800)
    for n,c,x in pg.evaluate('s=>window.__ev(s)',JS)+[['sem erros de página',not er,str(er[:3])]]:
        print('ok   ' if c else 'FALHA',n,'' if c else x);ruim+=not c
    b.close()
sys.exit(1 if ruim else 0)
