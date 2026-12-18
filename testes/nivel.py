"""Subir e descer de nível: a volta precisa deixar a ficha igual. Também confere os atributos no celular. Uso: python testes/nivel.py"""
import os,sys
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SAIDA=os.environ.get('SAIDA','');F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:700]))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':400,'height':850});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('#')[0]=='http://forja.test/' else r.abort());g.goto('http://forja.test/');g.wait_for_timeout(900)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s);W=lambda t=150:g.wait_for_timeout(t)
    g.click('[data-a=exemplo]');W(400)
    # tudo que a subida altera, sem a data de gravação
    FOTO="(()=>{const f=F(),c=calc(f);return JSON.stringify([f.classes,f.attr,f.skills,f.saves,f.ferr||{},(f.tl||[]).map(t=>t.k+t.src),+f.pv.bonus||0,c.pv,c.pb,c.slots,(f.nvh||[]).length])})()"
    def ficha(cls,attr="{for:14,des:14,con:14,int:12,sab:12,car:12}",sis='2024',mais=''):
        E("(()=>{const f=F();f.sis='%s';f.classes=%s;f.attr=%s;f.tl=[];f.nvh=[];f.ferr={};f.skills={atletismo:1,percepcao:1};f.saves={for:1,con:1};f.magias=[];f.slots={};f.res={};f.hd={};f.pv={atual:999,temp:0,bonus:0};f.pv.atual=calc(f).pv;%s;save(f);renderFicha()})()"%(sis,cls,attr,mais));W()
    def sobe(js='',rola=None):
        E('act.lvl()');
        if js:E(js+';renderLu()')
        E('aplicaLu()');W()
    # atributos no celular
    for w in(320,360,400,1200):
        g.set_viewport_size({'width':w,'height':850});ficha("[{c:'mago',n:9,sk:''}]","{for:8,des:17,con:14,int:20,sab:30,car:16}");
        r=E("[...document.querySelectorAll('.at .sc')].map(d=>{const s=d.querySelector('span').getBoundingClientRect(),a=d.closest('.at').getBoundingClientRect(),q=[...d.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return[s.height<30,q.every(x=>x.left>=a.left&&x.right<=a.right&&Math.abs(x.width-x.height)<1.5&&x.width>=23),Math.abs((q[0].top+q[0].height/2)-(s.top+s.height/2))<3]})")
        ok(f'atributos em uma linha com {w} px',all(all(x) for x in r),r);ok(f'sem rolagem lateral com {w} px',E("document.documentElement.scrollWidth<=innerWidth+1"))
    # letra larga, como a de um celular com fonte trocada
    g.set_viewport_size({'width':320,'height':850});g.add_style_tag(content='.at .sc,.at .sc *{font-family:Verdana,"DejaVu Sans",sans-serif!important}');W();r=E("[...document.querySelectorAll('.at .sc')].map(d=>{const s=d.querySelector('span').getBoundingClientRect(),a=d.closest('.at').getBoundingClientRect(),q=[...d.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return[Math.round(s.height),Math.round(s.width),Math.round(a.width),Math.round(q[0].width),s.height<30&&q.every(x=>x.left>=a.left-.5&&x.right<=a.right+.5)]})");ok('letra larga em 320 px',all(x[4] for x in r),r)
    g.set_viewport_size({'width':400,'height':850});W();SAIDA and g.screenshot(path=os.path.join(SAIDA,'atr.png'),full_page=True)
    ok('botoes redondos com o icone no centro',E("[...document.querySelectorAll('.x')].filter(b=>b.offsetParent).every(b=>getComputedStyle(b).paddingLeft==='0px')"))
    # ida e volta com +2, +1+1 e dado rolado
    ficha("[{c:'guerreiro',n:3,sk:'campeao'}]");a=E(FOTO);sobe("lu.asi='2';lu.a1='for';lu.hp='rolar';lu.roll=2");ok('subiu',E("F().classes[0].n")==4 and E("F().attr.for")==16);E('act.lvldesce()');W();t=g.locator('#modalroot').inner_text();ok('a janela mostra o que sai','Força: 16 → 14' in t and 'nível 3' in t,t);SAIDA and g.screenshot(path=os.path.join(SAIDA,'desce.png'));g.click('[data-a=ldok]');W();ok('volta igual (+2 e dado rolado)',E(FOTO)==a,(a,E(FOTO)));ok('PV atual acompanha',E("F().pv.atual===calc(F()).pv"))
    E("document.querySelector('#undoBar button')?.click()");W();ok('desfazer devolve o nivel',E("F().classes[0].n")==4 and E("F().attr.for")==16,E(FOTO))
    ficha("[{c:'guerreiro',n:5,sk:'campeao'}]","{for:19,des:14,con:14,int:12,sab:12,car:12}");a=E(FOTO);sobe("lu.asi='11';lu.a1='for';lu.a2='con'");E('act.lvldesce()');g.click('[data-a=ldok]');W();ok('volta igual (+1 em dois)',E(FOTO)==a,(a,E(FOTO)))
    # perto do teto de 20 só desconta o que somou
    ficha("[{c:'guerreiro',n:5,sk:'campeao'}]","{for:19,des:14,con:14,int:12,sab:12,car:12}");a=E(FOTO);sobe("lu.asi='2';lu.a1='for'");ok('teto de 20',E("F().attr.for")==20);E('act.lvldesce()');g.click('[data-a=ldok]');W();ok('volta de 20 para 19',E(FOTO)==a)
    # talento
    ficha("[{c:'guerreiro',n:3,sk:'campeao'}]");a=E(FOTO);sobe("lu.asi='tal'");E("(()=>{const f=F();addFeat(f,'sentinela',{src:'Nível 4',a:'for'});save(f);closeModal();renderFicha()})()");ok('talento somou 1',E("F().attr.for")==15);E('act.lvldesce()');W();ok('talento aparece para sair','Sentinela' in g.locator('#modalroot').inner_text());g.click('[data-a=ldok]');W();ok('volta igual (talento)',E(FOTO)==a,(a,E(FOTO)))
    # especialização do ladino
    ficha("[{c:'ladino',n:5,sk:'ladrao'}]");a=E(FOTO);sobe();E("(()=>{perp.sel={0:['atletismo','percepcao']};act.perpok({dataset:{v:'1'}})})()");W();ok('especialista',E("F().skills.atletismo")==2,E("JSON.stringify(F().skills)"));E("closeModal();act.lvldesce()");g.click('[data-a=ldok]');W();ok('volta igual (pericias)',E(FOTO)==a,(a,E(FOTO)))
    # subclasse e classe nova
    ficha("[{c:'mago',n:2,sk:''}]");a=E(FOTO);sobe("lu.sk='evocacao'");ok('ganhou subclasse',bool(E("F().classes[0].sk")));E("closeModal();act.lvldesce()");g.click('[data-a=ldok]');W();ok('perde a subclasse',E("JSON.stringify(F().classes)").find('evocacao')<0 and E("F().classes[0].n")==2,E("JSON.stringify(F().classes)"))
    ficha("[{c:'mago',n:5,sk:'evocacao'}]");a=E(FOTO);sobe("lu.ci=-1;lu.nc='guerreiro'");ok('multiclasse',E("F().classes.length")==2);E("closeModal();act.lvldesce()");W();ok('sugere a ultima classe',E("ld.ci")==1);g.click('[data-a=ldok]');W();ok('a classe nova sai',E(FOTO)==a,(a,E(FOTO)))
    # ficha antiga, sem registro
    ficha("[{c:'guerreiro',n:4,sk:'campeao'}]");E('act.lvldesce()');W();ok('sem registro: pergunta o que o nivel deu',g.locator('#ld-as').count()==1);g.select_option('#ld-as','11');g.select_option('[data-ld=a1]','for');g.select_option('[data-ld=a2]','con');ok('mostra a conta','Constituição: 14 → 13' in g.locator('#modalroot').inner_text(),g.locator('#modalroot').inner_text());g.click('[data-a=ldok]');W();ok('desconta o escolhido',E("F().attr.for")==13 and E("F().attr.con")==13 and E("F().classes[0].n")==3)
    # magias acima do círculo e espaços gastos
    ficha("[{c:'mago',n:5,sk:'evocacao'}]",mais="f.magias=[{nome:'Bola de Fogo',nv:3},{nome:'Raio de Gelo',nv:0},{nome:'Invisibilidade',nv:2}];f.slots={1:4,3:2};f.hd={0:5}");E('act.lvldesce()');W();ok('avisa das magias','Bola de Fogo' in g.locator('#modalroot').inner_text());g.click('[data-a=ldok]');W();r=E("[F().magias.map(m=>m.nome).join(),+F().slots[3]||0,+F().slots[1],F().hd[0]]");ok('tira magia, espaco e dado de vida que sobraram',r==['Raio de Gelo,Invisibilidade',0,4,4],r)
    ficha("[{c:'barbaro',n:20,sk:'berserker'}]","{for:24,des:14,con:20,int:8,sab:12,car:12}");E('act.lvldesce()');g.click('[data-a=ldok]');W();ok('20 de barbaro devolve os +4',E("F().attr.for")==20 and E("F().attr.con")==16)
    ficha("[{c:'mago',n:1,sk:''}]");ok('nivel 1 nao desce',g.locator('[data-a=lvldesce]').count()==0);E('act.lvldesce()');ok('nem pelo comando',g.locator('#modalroot .lu').count()==0)
    # todas as classes, do 20 ao 1, sem quebrar
    r=E("""(()=>{const ruim=[];for(const s of['2014','2024'])for(const k in CL){if(CL[k].prest||CL[k].max)continue;const f=JSON.parse(JSON.stringify(F()));f.sis=s;f.classes=[{c:k,n:20,sk:Object.keys(R.SUB[k]||{})[0]||''}];f.attr={for:20,des:20,con:20,int:20,sab:20,car:20};f.tl=[];f.nvh=[];try{for(let n=20;n>1;n--){const c=ldAplica(f,{ci:0,fica:[],mag:true});if(c.lvl!==n-1||!(c.pv>0)||f.pv.atual>c.pv)ruim.push(k+s+n)}if(f.classes[0].sk&&R.subNv(k,s)>1)ruim.push(k+' subclasse')}catch(e){ruim.push(k+s+e)}}return ruim})()""");ok('todas as classes descem do 20 ao 1',not r,r)
    # espécies de 2024: abrem em todas as abas e aplicam os traços automáticos
    import json
    r=json.loads(E(r"""(()=>{const f=F();f.espEsc='';f.classes=[{c:'guerreiro',n:5,sk:''}];f.pv.bonus=0;const r=[];
for(const k of Object.keys(SP).filter(k=>['lw24','rv24','dd24','ww24'].includes(SP[k].pk))){f.sis='2024';f.especie=k;f.espEsc='';try{for(const tb of['geral','combate','carac','magias','perso']){tab=tb;renderFicha()}const c=calc(f);if(!c.desl)r.push(k);tab='carac';renderFicha();const h=$('#v-ficha').innerText;if(/undefined|NaN/.test(h))r.push(k+' undefined');if(!h.includes('Traços de '+SP[k].n))r.push(k+' sem traços')}catch(e){r.push(k+' '+e)}}
f.especie='tauren_taunka';const ca1=calc(f).ca;f.especie='worgen';const ca2=calc(f).ca;
f.especie='troll_amani';f.hd={};f.pv.atual=1;act.hd({dataset:{v:0}});const d=CL[f.classes[0].c].d;
f.especie='renascido24';f.espEsc='frio';const V=moVan(f,{v:[],d:[]}).v;
return JSON.stringify([r,ca1-ca2,F().pv.atual-1,Math.min(calc(f).pv-1,d+calc(f).m.con),V,resEsp(f,trOf(f)),calc({...f,especie:'dhampir24'}).desl])})()"""));ok('especies novas abrem sem erro',not r[0],r[0]);ok('Taunka soma 1 na CA',r[1]==1,r);ok('Troll cura o maximo do dado',r[2]==r[3],r);ok('Renascido tem vantagem contra a morte e resistencia escolhida',r[4]==['Renascido'] and r[5]==['frio'],r);ok('Dhampir anda 10,5 m',r[6]==10.5,r)
    r=json.loads(E("(()=>{const f=F(),o=[];f.especie='pandaren';f.hd={};f.pv.atual=1;const R0=rollExpr;act.hd({dataset:{v:0}});const t=$('#toast').innerText;f.especie='terrano';renderFicha();const faltam=Object.keys(TRACOS).filter(k=>(TRACOS[k].mag||[]).some(m=>!MG.porNome[m.n.toLowerCase()]));return JSON.stringify([t,faltam,SP.elfo_ww_noturno.skF,Object.keys(SP).filter(k=>SP[k].pk==='ww24').length])})()"));ok('Pandaren cura 1 a mais por dado','+1 Pandaren' in r[0],r[0]);ok('toda magia de especie existe no catalogo',not r[1],r[1]);ok('Elfo Noturno traz Furtividade',r[2]==['furt']);ok('especies de Warcraft',r[3]>=25,r[3])
    # subclasses: magias sempre preparadas existem e entram de uma vez; terreno troca a lista
    r=json.loads(E(r"""(()=>{const f=F(),r=[],o={};f.sis='2024';f.tl=[];f.itens=[];f.attr={for:16,des:16,con:16,int:16,sab:16,car:16};
for(const c of ['bardo','bruxo','clerigo','druida','feiticeiro','barbaro'])for(const k of Object.keys(R.SUB[c]).filter(k=>!R.SUB[c][k].pk)){f.classes=[{c,n:20,sk:k,sub:R.SUB[c][k].n}];f.magias=[];for(const t of['carac','magias','combate']){tab=t;renderFicha()}tab='magias';renderFicha();const b=$('[data-a=artmagt]');const S=R.subDe(f.classes[0]);const ms=S.mag?Object.values(S.mag).flat():[];ms.forEach(m=>{if(!MG.porNome[m.toLowerCase()])r.push(k+' '+m)});if(b)act.artmagt(b);o[k]=[ms.length,F().magias.length,R.recursos(f,calc(f)).filter(x=>/^sb_|clarao/.test(x.id)).map(x=>x.n+' '+x.max+x.rest).join(', ')]}
f.classes=[{c:'druida',n:9,sk:'terra'}];f.magias=[];renderFicha();act.artmagt($('[data-a=artmagt]'));const a=F().magias.map(m=>m.nome).join();act.setterr({dataset:{v:'Polar'}});const b=F().magias.length;act.artmagt($('[data-a=artmagt]'));
const x=calc(F()).casters[0];return JSON.stringify([r,o,a,b,F().magias.map(m=>m.nome).join()],null,0)})()"""));ok('magias de subclasse existem no catalogo',not r[0],r[0]);ok('adicionar todas',all(v[0]==v[1] for k,v in r[1].items() if k!='terra') and r[1]['luz'][0]==10,r[1]);ok('terreno troca as magias','Bola de Fogo' in r[2] and r[3]==0 and 'Cone de Frio' in r[4],r[2:])
    r=json.loads(E(r"""(()=>{const f=F(),r=[],o={};f.sis='2024';f.especie='humano';f.tl=[];f.itens=[];f.attr={for:16,des:16,con:16,int:16,sab:16,car:16};f.skills={};f.saves={for:1,des:1};f.armadura='nenhuma';
for(const c of ['guerreiro','monge','paladino','patrulheiro'])for(const k of Object.keys(R.SUB[c]).filter(k=>!R.SUB[c][k].pk)){f.classes=[{c,n:20,sk:k,sub:R.SUB[c][k].n}];f.magias=[];for(const t of['carac','magias','combate']){tab=t;renderFicha()}tab='magias';renderFicha();const b=$('[data-a=artmagt]');const S=R.subDe(f.classes[0]);const ms=S.mag?Object.values(S.mag).flat():[];ms.forEach(m=>{if(!MG.porNome[m.toLowerCase()])r.push(k+' '+m)});if(b)act.artmagt(b);o[k]=[ms.length,F().magias.length,R.recursos(f,calc(f)).filter(x=>/^sb_/.test(x.id)).map(x=>x.n+' '+x.max+x.rest).join(', ')]}
const Q=(c,n,sk)=>{f.classes=[{c,n,sk}];const k=calc(f);return[k.ini,k.iniVant,k.svP.sab?1:0,k.desl,k.sk.pers,k.sk.furt]};
f.classes=[{c:'guerreiro',n:3,sk:'mestre'}];const g=escGrupos(f)[0],m=escGrupos(f).find(x=>x.g.id==='manobras');f.sis='2014';const m14=escGrupos(f).find(x=>x.g.id==='manobras');f.sis='2024';
return JSON.stringify([r,o,Q('patrulheiro',7,'sombrio'),Q('patrulheiro',7,'feerico'),Q('patrulheiro',7,'cacador'),Q('paladino',7,'gloria'),Q('paladino',7,'devocao'),Q('barbaro',7,''),Q('guerreiro',3,'campeao'),m.g.o.length,m14.g.o.length,m.g.o.map(x=>x[1]).slice(-9)])})()"""));ok('subclasses marciais: magias existem e entram',not r[0] and all(v[0]==v[1] for v in r[1].values()),r[:2]);ok('iniciativa e salvaguarda do Vigia Sombrio',r[2][0]==6 and r[2][2]==1,r[2]);ok('Andarilho Feerico soma SAB em Carisma',r[3][4]==6 and r[3][5]==3,r[3]);ok('Aura de Rapidez',r[5][3]==r[6][3]+3,r[5:7]);ok('vantagem na iniciativa',r[7][1] and r[8][1] and not r[4][1],r[7:9]);ok('manobras por edicao',r[9]==28 and r[10]==23,r[9:11])
    # ladino, mago e talentos
    r=json.loads(E(r"""(()=>{const f=F(),r=[],o={};f.sis='2024';f.especie='humano';f.tl=[];f.itens=[];f.attr={for:16,des:16,con:16,int:16,sab:16,car:16};
for(const c of ['ladino','mago'])for(const k of Object.keys(R.SUB[c]).filter(k=>!R.SUB[c][k].pk)){f.classes=[{c,n:20,sk:k,sub:R.SUB[c][k].n}];f.magias=[];for(const t of['carac','magias','combate']){tab=t;renderFicha()}tab='magias';renderFicha();const b=$('[data-a=artmagt]');const S=R.subDe(f.classes[0]);const ms=S.mag?Object.values(S.mag).flat():[];ms.forEach(m=>{if(!MG.porNome[m.toLowerCase()])r.push(k+' '+m)});if(b)act.artmagt(b);o[k]=[ms.length,F().magias.length,R.recursos(f,calc(f)).filter(x=>/^sb_/.test(x.id)).map(x=>x.n).length]}
f.classes=[{c:'ladino',n:3,sk:'assassino'}];const a=!!calc(f).iniVant;f.classes[0].sk='ladrao';const b=!!calc(f).iniVant;
const tal={};f.classes=[{c:'mago',n:20,sk:''}];f.magias=[];for(const k of Object.keys(TL.T)){const d=TL.T[k];if(!d.mag)continue;(d.mag[1]||[]).forEach(m=>{if(!MG.porNome[m.toLowerCase()])r.push(k+' '+m)})}
f.tl=[{k:'fadas',a:'car'},{k:'e_recuperacao',a:'con'},{k:'chef',a:'sab'}];tab='carac';renderFicha();const n0=document.querySelectorAll('[data-a=talmag]').length;$('[data-a=talmag]').click();const m=F().magias[0],n1=document.querySelectorAll('[data-a=talmag]').length;
const rs=allRes(F(),calc(F())).filter(x=>/^ft_/.test(x.id)).map(x=>[x.n,x.max,x.roll||'']);
return JSON.stringify([r,o,a,b,n0,n1,m&&[m.nome,m.ab],rs,!!MG.porNome['caldeirão borbulhante']&&!!MAGTX['Caldeirão Borbulhante']])})()"""));ok('ladino e mago: magias existem e entram',not r[0] and all(v[0]==v[1] for v in r[1].values()),r[:2]);ok('Assassino tem vantagem na iniciativa',r[2] and not r[3],r[2:4]);ok('magia do talento entra com um toque',r[4]==1 and r[5]==0 and r[6]==['Passo Nebuloso','car'],r[4:7]);ok('contadores dos talentos',['Reserva de d10 (Recuperação)',10,'1d10'] in r[7] and ['Petiscos (Chef)',6,''] in r[7],r[7]);ok('caldeirao com texto',r[8])
    ok('sem erros de pagina',not er,er);print(F);b.close()
sys.exit(1 if F[1] else 0)
