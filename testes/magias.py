"""Confere as descrições completas das magias: nome existe, formato aparece certo, nas duas edições. Uso: python testes/magias.py"""
import os,sys
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
JS=r"""(()=>{const F14={sis:'2014'},F24={sis:'2024'},r=[],ok=(n,c,x)=>r.push([n,!!c,x===undefined?'':String(x).slice(0,300)]);
const X=window.MAGTX,ns=Object.keys(X),nomes=new Set(MG.lista.map(s=>s.n));
ok('toda descrição é de uma magia do catálogo',ns.every(n=>nomes.has(n)),ns.filter(n=>!nomes.has(n)));
ok('nenhuma repete magia que já tem texto do SRD',ns.every(n=>!SRD52.t[n]),ns.filter(n=>SRD52.t[n]));
const marca=ns.filter(n=>[F14,F24].some(f=>{const t=document.createElement('div');t.innerHTML=magTxtHTML(f,n);return /\*\*|(^|\s)_|\|/.test(t.textContent)||t.querySelector('p:empty')}));ok('sem marcação sobrando na tela',!marca.length,marca);
ok('componentes em todas',ns.every(n=>/^[VSM]/.test(X[n].c||'')),ns.filter(n=>!/^[VSM]/.test(X[n].c||'')));
const dif=ns.filter(n=>{if(n==='Vigor Arcano')return false;const s=MG.lista.find(y=>y.n===n),d=String(s.dado||'').match(/^\d*d\d+/);return d&&!X[n].t.includes(d[0])});ok('dado da descrição bate com o que o site rola',!dif.length,dif);
const so=X['Raio de Bruxa'];ok('ficha de 2014 mostra a diferença',magTxtHTML(F14,'Raio de Bruxa').includes('Nas regras de 2014')&&!magTxtHTML(F24,'Raio de Bruxa').includes('Nas regras de 2014'));
ok('SRD continua com a atribuição',magTxtHTML(F24,'Bola de Fogo').includes('CC-BY-4.0')&&!magTxtHTML(F24,'Geada').includes('CC-BY'));
const met=MG.lista.filter(s=>s.nv>0&&s.nv<=NVMAX&&SVN[s.kind]&&s.dado).filter(s=>{const t=SRD52.t[s.n]||(X[s.n]||{}).t;return t&&s.n!=='Prisão Mental'&&/metade/i.test(t)===semMetade(s.n)}).map(s=>s.n);ok('metade do dano ao passar bate com a descrição',!met.length,met);
ok('quem passa sofre nada, metade ou tudo, conforme a magia',svParte({metade:metadeDe(6,'Desintegrar')},21)===0&&svParte({metade:metadeDe(3,'Bola de Fogo')},21)===10&&svParte({metade:metadeDe(6,'Prisão Mental')},21)===21&&metadeDe(0,'Geada')===false);
ok('avisos de 2014 são de magias do SRD',Object.keys(MAG14).every(n=>SRD52.t[n]),Object.keys(MAG14).filter(n=>!SRD52.t[n]));
const s14=MG.lista.filter(s=>s.pk!=='nj'&&!magTxt(F14,s.n)).map(s=>s.n);ok('fichas de 2014 têm descrição completa',!s14.length,s14);
const m14=Object.keys(MAG14).filter(n=>{const t=document.createElement('div');t.innerHTML=magTxtHTML(F14,n);return /\*\*|(^|\s)_|§|\|/.test(t.textContent)});ok('avisos de 2014 sem marcação sobrando',!m14.length,m14);
ok('texto inteiro de 2014 não mistura o de 2024',/SRD 5\.1 /.test(magTxtHTML(F14,'Sono'))&&!/Nas regras de 2014/.test(magTxtHTML(F14,'Sono'))&&!/SRD 5\.1 /.test(magTxtHTML(F24,'Sono')));
const x=(v,n)=>spDef({sis:v},n);ok('dados de cada edição',x('2014','Infligir Ferimentos').dado==='3d10'&&x('2024','Infligir Ferimentos').dado==='2d10'&&x('2014','Forma Animal').conc===true&&!x('2024','Forma Animal').conc&&x('2014','Conjurar Fada').kind===''&&x('2024','Oração Curativa').t==='10 minutos'&&x('2024','Sono').a==='18 m'&&metadeDe(8,'Debilitar Mente',x('2014','Debilitar Mente'))===2&&metadeDe(8,'Debilitar Mente',x('2024','Debilitar Mente'))===true);
const falta=MG.lista.filter(s=>s.nv<=NVMAX&&s.pk!=='nj'&&!magTxt(F24,s.n)).map(s=>s.n);ok('todas até o '+NVMAX+'º círculo têm descrição completa',!falta.length,falta);
return r})()""".replace('NVMAX',str(9))
ruim=0
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url=='http://forja.test/' else r.abort());pg.goto('http://forja.test/');pg.wait_for_timeout(800)
    for n,c,x in pg.evaluate('s=>window.__ev(s)',JS)+[['sem erros de página',not er,str(er[:3])]]:
        print('ok   ' if c else 'FALHA',n,'' if c else x);ruim+=not c
    b.close()
sys.exit(1 if ruim else 0)
