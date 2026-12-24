"""Desfazer e refazer: ficha do jogador e objetos do mapa; e telas no celular. Uso: python testes/desfazer.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5},{'c':'mago','n':5}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3,(E(G,'MAPA.toks.size'),E(P,'MAPA.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()')); ok('ataques por acao = 2',E(P,'quantosAtaques(minhaFicha())')==2)
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()')); E(P,"MAPA.iniAb=true;desenhaIniciativa()"); E(G,"MAPA.iniAb=true;desenhaIniciativa()")
    ok('painel de acoes',P.locator('.ecob').count()==1 and G.locator('.ecob').count()==1)
    eco=lambda g,t:E(g,f"economiaDe(MAPA.toks.get('{t}'))");ult=lambda:E(P,"ultimaMudanca('fA')?textoDaMudanca(ultimaMudanca('fA')):''");n_=lambda g,t:E(g,f"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='{t}').length")
    bar=lambda g:g.locator('#undoBar.on').inner_text() if g.locator('#undoBar.on').count() else ''
    E(P,"idDaFichaAberta='fA';(()=>{const f=fichaAberta();f.slots={};f.res={};f.conc='';f.pv.atual=30;f.pv.temp=0;f.itens=[{n:'Poção',q:3}];f.magias=[{nome:'Invisibilidade',nv:2},{nome:'Bola de Fogo',nv:3}];salvaFicha(f);HISTORICO_DA_FICHA.L=[]})();vaiPara('ficha')");W(700)
    ok('sem mudanca, sem botao',P.locator('[data-a=fhvolta]').count()==0)
    E(P,"mudaFicha(f=>f.pv.atual-=7)");W(700);ok('botao diz o que desfaz',ult()=='−7 PV' and '−7 PV' in P.locator('[data-a=fhvolta]').inner_text(),ult());P.screenshot(path=os.path.join(SAIDA,'dz1.png'))
    P.click('[data-a=fhvolta]');W(300);ok('desfaz PV',E(P,"fichaAberta().pv.atual")==30 and 'Desfeito' in bar(P),bar(P));P.click('[data-a=undo]');W(300);ok('refaz PV',E(P,"fichaAberta().pv.atual")==23);P.click('[data-a=fhvolta]');W(600)
    E(P,"mudaFicha(f=>{f.itens[0].q=2})");W(700);E(P,"mudaFicha(f=>{f.slots[2]=1;f.conc='Invisibilidade'})");W(700);ok('descreve espaco e concentracao','espaço de 2º' in ult() and 'Invisibilidade' in ult(),ult());E(P,"desfazNaFicha('fA')");W(300);ok('um passo de cada vez',E(P,"[+fichaAberta().slots[2]||0,fichaAberta().conc,fichaAberta().itens[0].q].join('|')")=='0||2',E(P,"JSON.stringify([fichaAberta().slots,fichaAberta().conc,fichaAberta().itens])"));E(P,"desfazNaFicha('fA')");W(300);ok('item volta',E(P,"fichaAberta().itens[0].q")==3)
    W(600);E(P,"mudaFicha(f=>{f.pv.atual=20})");W(700);E(P,"mudaFicha(f=>{f.pv.atual=25})");W(700);E(P,"HISTORICO_DA_FICHA.L.splice(1,1);desfazNaFicha('fA')");W(300);ok('mudou depois: volta pela diferenca',E(P,"fichaAberta().pv.atual")==35,E(P,"fichaAberta().pv.atual"));E(P,"HISTORICO_DA_FICHA.L=[];mudaFicha(f=>{f.pv.atual=30});HISTORICO_DA_FICHA.L=[]");W(600)
    E(P,"mudaFicha(f=>{f.nome='Lia';f.notas='x'})");W(600);ok('texto da ficha nao entra',ult()=='')
    E(P,"mudaFicha(f=>{f.classes[0].n++;f.pv.atual=36})");W(600);ok('subir de nivel nao entra',ult()=='',ult());E(P,"mudaFicha(f=>{f.classes[0].n--;f.pv.atual=30});HISTORICO_DA_FICHA.L=[]");W(700)
    # na mesa: dano do mestre nao pode ser desfeito pelo jogador; acao volta junto com a magia
    E(P,"vaiPara('sessao');abaDaSessao='mapa';desenhaMesa()");W(900);E(G,"danoAplica('tA',6,'','Armadilha',false,true)");W(1200);E(P,"leRolagensPedidas().length&&reacaoResolve(-1)");W(600);ok('dano do mestre entrou e nao vira desfazer do jogador',E(P,"minhaFicha().pv.atual")==24 and ult()=='',(E(P,"minhaFicha().pv.atual"),ult()))
    E(G,"desfazerVolta(1)");W(900);ok('mestre desfaz e o jogador nao ganha passo',E(P,"minhaFicha().pv.atual")==30 and ult()=='',(E(P,"minhaFicha().pv.atual"),ult()))
    E(G,"act.iniini()");W(700);E(G,"(async()=>{for(let k=0;k<5&&!ehAVezDoToken(MAPA.toks.get('tA'));k++)await iniciativaAvanca(1)})()");W(1500);E(P,"fechaJanela();idDaFichaAberta='fA';menuDeConjurar(0)");W(300);P.locator("[data-a=docast][data-k=slot][data-l='2']").first.click();W(1200);ok('magia gastou espaco e acao',E(P,"+minhaFicha().slots[2]")==1 and eco(P,'tA').get('ac')==1,(E(P,"minhaFicha().slots"),eco(P,'tA')))
    E(P,"fechaJanela();document.activeElement&&document.activeElement.blur()");P.keyboard.press('Control+z');W(900);ok('Ctrl+Z do jogador devolve espaco e acao',not E(P,"+minhaFicha().slots[2]||0") and not eco(P,'tA').get('ac') and E(P,"minhaFicha().conc")=='',(E(P,"minhaFicha().slots"),eco(P,'tA'),E(P,"minhaFicha().conc")))
    # ===== objetos do mapa =====
    E(P,"anotaDesfazer('desenho',()=>gravaObjeto({id:'dsX',tipo:'des',dono:'ana',oculto:false,dados:{k:'seta',pts:[[100,100],[200,200]],cor:'#f00',w:4}}))");W(500);ok('desenho aparece no mestre',n_(G,'des')==1);E(P,"document.activeElement&&document.activeElement.blur()");P.keyboard.press('Control+z');W(700);ok('Ctrl+Z tira o desenho dos dois',n_(G,'des')==0 and n_(P,'des')==0);P.click('[data-a=undo]');W(700);ok('refaz o desenho',n_(G,'des')==1 and n_(P,'des')==1)
    E(P,"(()=>{MAPA.desAb=true;const b={dataset:{ok:1}};const o=$;if(!$('#mpAreaBox')){const d=document.createElement('div');d.id='mpAreaBox';document.body.appendChild(d)}act.deslimpa(b)})()");W(600);ok('apagar meus oferece desfazer',n_(G,'des')==0 and 'apagado' in bar(P),bar(P));P.click('[data-a=undo]');W(800);ok('desenho apagado volta',n_(G,'des')==1 and n_(P,'des')==1)
    E(G,"MAPA.murF='parede';MAPA.murAb=true;MAPA.wd={a:[100,100],b:[300,100]};muroSolta();MAPA.wd={a:[300,100],b:[300,300]};muroSolta()");W(500);ok('parede continuada',E(G,"muros()[0].dados.pts.length")==3);E(G,"desfazObjeto()");W(400);ok('desfaz so o ultimo trecho',E(G,"muros()[0].dados.pts.length")==2);E(G,"desfazObjeto()");W(400);ok('desfaz a parede',E(G,"muros().length")==0)
    E(G,"MAPA.wd={a:[100,100],b:[300,100]};muroSolta();MAPA.murF='luz';muroAperta({x:400,y:400});MAPA.murF='parede'");W(400);E(G,"if(!$('#mpAreaBox')){const d=document.createElement('div');d.id='mpAreaBox';document.body.appendChild(d)}act.murlimpa({dataset:{ok:1}})");W(600);ok('apagar tudo',E(G,"muros().length+luzes().length")==0 and '2 paredes' in bar(G),bar(G));G.click('[data-a=undo]');W(800);ok('apagar tudo tem volta, nos dois',E(G,"muros().length+luzes().length")==2 and E(P,"muros().length+luzes().length")==2)
    E(P,"passaObjetosDaMesa()");W(600);G.reload();W(1600);E(G,"abaDaSessao='mapa';desenhaMesa()");[W(400) for _ in range(20) if not E(G,'!!objetoDaIniciativa()')];ok('ficou gravado no banco',E(G,"muros().length+luzes().length")==2)
    E(G,"anotaDesfazer('área',()=>gravaObjeto({id:'arQ',tipo:'area',dono:'gm',dados:{f:'circ',a:{x:1,y:1},b:{x:80,y:1}}}))");W(300);E(G,"gravaObjeto({...OBJETOS_DA_MESA.m.get('arQ'),dados:{...OBJETOS_DA_MESA.m.get('arQ').dados,cor:'#000000'}})");W(300);E(G,"desfazObjeto()");W(400);ok('nao mexe no que mudou depois',E(G,"OBJETOS_DA_MESA.m.has('arQ')") and 'mudou depois' in bar(G),bar(G))
    E(G,"danoAplica('tO',5,'','x',false,true)");W(600);h1=E(G,"MAPA.toks.get('tO').dados.hp");E(G,"anotaDesfazer('luz',()=>gravaObjeto({id:'lzQ',tipo:'luz',oculto:false,dados:{x:1,y:1,r:6,r2:6}}))");W(300);E(G,"act.dsfvai()");W(400);ok('mestre: o mais recente primeiro',not E(G,"OBJETOS_DA_MESA.m.has('lzQ')") and E(G,"MAPA.toks.get('tO').dados.hp")==h1);E(G,"act.dsfvai()");W(500);ok('depois o dano',E(G,"MAPA.toks.get('tO').dados.hp")==h1+5,E(G,"MAPA.toks.get('tO').dados.hp"))
    # ===== celular =====
    for g in(G,P):g.set_viewport_size({'width':360,'height':740});E(g,"fechaJanela();MAPA.iniAb=false;MAPA.sel=null;desenhaMesa()")
    W(500);J="()=>{const r=q=>{const e=document.querySelector(q);return e&&e.getBoundingClientRect()},a=r('#mpIni'),b=r('.mpdock'),f=r('.fab');return{min:!!a,cobre:!!(a&&b&&a.top<b.bottom&&a.bottom>b.top&&a.left<b.right&&a.right>b.left),fab:!!(a&&f&&a.right>f.left&&a.bottom>f.top),larg:document.documentElement.scrollWidth}}"
    for g,n in((G,'mestre'),(P,'jogadora')):
        x=g.evaluate(J);ok('celular '+n+': aviso de turno visivel',x['min'] and not x['cobre'] and not x['fab'] and x['larg']<=360,x)
    E(G,"MAPA.sel='tG';MAPA.selH='';desenhaPainelDoToken()");W(300);x=G.evaluate("()=>{const r=document.querySelector('#mapaSel').getBoundingClientRect();return[r.left,r.right]}");ok('menu do token cabe na tela',x[0]>=0 and x[1]<=360,x)
    ok('sem erros de pagina',not errs,errs);b.close()
print(F)
sys.exit(1 if F[1] or F[0]<35 else 0)
