"""Diário da campanha, mensagem privada e montar encontro. Uso: python testes/diario.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'ladino','n':5,'sk':''}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Rapieira','dado':'1d8','tipo':'perfurante','flag':'f','attr':'auto'},{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Beto',455,315,dono='gm',dados={'hp':30,'max':30,'ca':12,'cond':[],'lado':'ali'})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4,(E(G,'MAPA.toks.size'),E(P,'MAPA.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()'))
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    W(700);E(G,"iniciativaAvanca&&gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,vez:'ie-S-ana',cid:'c1',tt:{'ie-S-ana':1}}})");W(900)
    # rolagens previsiveis: cada d20 sai de uma fila; o resto dos dados sai 3
    E(P,"window._fila=[];window._dado=crypto.getRandomValues.bind(crypto)");P.evaluate("()=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    def vez(u,r):E(P,"fechaJanela();COMBATE.pend=null;MAPA.dnPend=null;danoEsperando=null");E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:%d,vez:'%s',cid:'c1',tt:{'%s':%d},tf:%s}})"%(r,u,u,r,"{}" if r==1 else "{'ie-tO':1,'ie-S-ana':1,'ie-tG':1}"));W(500)
    pode=lambda g,x:E(g,'(()=>{try{return '+x+'}catch(e){return "ERRO "+e}})()')
    # dados do mestre tambem previsiveis
    G.evaluate("()=>{window._fila=[];crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    dados=lambda g,i,d:(E(g,"salvaDadosDoToken(MAPA.toks.get('%s'),%s)"%(i,json.dumps(d))),W(350))
    E(P,"idDaFichaAberta=minhaFicha().id")
    # diario
    for g in(G,P):E(g,"abaDaSessao='diario';desenhaMesa()")
    W(500);ok('aba vazia convida a escrever','Nenhuma página ainda' in P.locator('#dia').inner_text())
    G.click('[data-a=dianova]');G.fill('#dia-t','Sessão 1');G.fill('#dia-x','# Chegada\nO grupo conheceu **Beto**.\n- ponte\n- moinho <img src=x onerror=alert(1)>');G.click('[data-a=diasalva]');W(900)
    t=G.locator('.diatx').inner_html();ok('texto com titulo, lista e negrito','<h4>Chegada</h4>' in t and '<b>Beto</b>' in t and '<li>ponte</li>' in t,t);ok('html escrito vira texto','<img' not in t,t)
    W(600);ok('jogadora ve a pagina na lista','Sessão 1' in P.locator('#diaL').inner_text());P.click('#diaL [data-a=diaabre]');W(700);ok('jogadora le o texto','Chegada' in P.locator('.diatx').inner_text());ok('jogadora nao edita a do mestre',P.locator('[data-a=diaedita]').count()==0);P.screenshot(path=os.path.join(SAIDA,'diario.png'))
    G.click('[data-a=diaedita]');G.fill('#dia-x','Novo texto');G.click('[data-a=diasalva]');W(1300);ok('mudanca chega sem recarregar','Novo texto' in P.locator('.diatx').inner_text(),P.locator('.diatx').inner_text())
    G.click('[data-a=diaedita]');G.select_option('#dia-o','1');G.click('[data-a=diasalva]');W(900);ok('virou segredo: some da jogadora na hora',P.locator('#diaL [data-a=diaabre]').count()==0,P.locator('#diaL').inner_text());ok('mestre ve o selo','só o mestre' in G.locator('#diaL').inner_text())
    ok('fica marcada como oculta no banco',json.loads(G.evaluate("()=>localStorage.getItem('DB')"))['sessao_objs'][-1].get('oculto')==True or any(o['tipo']=='dia' and o['oculto'] for o in json.loads(G.evaluate("()=>localStorage.getItem('DB')"))['sessao_objs']))
    P.click('[data-a=dianova]');P.fill('#dia-t','Meu segredo');P.fill('#dia-x','rascunho');E(G,"gravaObjeto({id:'xx',tipo:'nota',dados:{t:'a',x:1,y:1}})");W(1500);ok('escrever nao e interrompido por novidades',P.input_value('#dia-x')=='rascunho');P.click('[data-a=diacancela]');ok('cancelar com texto pede confirmacao',P.locator('#dia-x').count()==1 and 'Descartar' in P.locator('[data-a=diacancela]').inner_text());P.click('[data-a=diacancela]');W(200);ok('descartou',P.locator('#dia-x').count()==0)
    G.fill('#dia-q','moinho');W(200);ok('busca sem resultado avisa','Nenhuma página com isso' in G.locator('#diaL').inner_text());G.fill('#dia-q','sessao');W(200);ok('busca acha sem acento',G.locator('#diaL [data-a=diaabre]').count()==1);G.fill('#dia-q','')
    G.click('[data-a=diaedita]');G.click('[data-a=diaapaga]');G.click('[data-a=diaapaga]');W(600);ok('apagar em dois toques',G.locator('#diaL [data-a=diaabre]').count()==0)
    # mensagem privada
    for g in(G,P):E(g,"abaDaSessao='mesa';desenhaMesa()")
    W(400);P.select_option('#v-sessao [data-chatpara]','gm');W(150);ok('campo avisa que e privada','privada para Mestre' in (P.locator('#v-sessao .chatf input').get_attribute('placeholder') or ''),P.locator('#v-sessao .chatf input').get_attribute('placeholder'));P.fill('#v-sessao .chatf input','eu roubei o anel');P.keyboard.press('Enter');W(600)
    m=[x for x in json.loads(P.evaluate("()=>localStorage.getItem('DB')"))['sessao_chat'] if x['texto']=='eu roubei o anel'];ok('vai com o destinatario',len(m)==1 and m[0].get('para')=='gm',m);ok('aparece marcada','privada para Mestre' in P.locator('#sesChatL').inner_text());P.screenshot(path=os.path.join(SAIDA,'chat.png'))
    E(G,"puxaChat()");W(500);ok('mestre ve o selo','só para você' in G.locator('#sesChatL').inner_text(),G.locator('#sesChatL').inner_text())
    P.select_option('#v-sessao [data-chatpara]','');P.fill('#v-sessao .chatf input','oi gente');P.keyboard.press('Enter');W(600);m=[x for x in json.loads(P.evaluate("()=>localStorage.getItem('DB')"))['sessao_chat'] if x['texto']=='oi gente'];ok('para todos vai sem destinatario',len(m)==1 and 'para' not in m[0],m)
    # encontros
    X=lambda s,p,l:json.loads(E(G,"JSON.stringify(encontroCalcula('%s',%s,%s))"%(s,p,json.dumps(l))))
    r=X('2014','[3,3,3,2]',[{'nd':'1/2','q':4}]);ok('2014: limites do exemplo do livro',r['lim']==[275,550,825,1400],r);ok('2014: 4 criaturas valem o dobro',r['xp']==400 and r['aj']==800 and r['nome']=='Média',r)
    r=X('2014','[5,5]',[{'nd':'5','q':1}]);ok('2014: grupo pequeno sobe o multiplicador',r['m']==1.5 and r['nome']=='Mortal',r);r=X('2014','[5,5,5,5,5,5]',[{'nd':'5','q':1}]);ok('2014: grupo grande desce',r['m']==.5 and r['aj']==900,r)
    r=X('2024','[5,5,5,5]',[{'nd':'5','q':1}]);ok('2024: sem multiplicador',r['aj']==1800 and r['lim']==[2000,3000,4400] and r['nome']=='Baixa',r);r=X('2024','[1,1,1,1]',[{'nd':'3','q':1}]);ok('2024: passa do orcamento',r['nome']=='Acima de alta',r)
    for g in(G,P):E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(600);E(G,"act.encabrir()");W(300);G.click('[data-a=encgrupo][data-v=niveis]');ok('pega o nivel do grupo',G.input_value('#enc-p')=='5',G.input_value('#enc-p'));G.fill('#enc-p','5, 5, 5, 5');G.fill('#enc-q','orc');W(200);G.locator('#encS [data-a=encmais]').first.click();G.locator('#encS [data-a=encmais]').first.click();W(200);ok('tocar duas vezes soma','2' in G.locator('.encx').inner_text());ok('nome que comeca igual vem primeiro','Orc' in G.locator('.encx').inner_text(),G.locator('.encx').inner_text());G.fill('#enc-q','nd 3');W(200);ok('busca por ND',all('ND 3 ' in x for x in G.locator('#encS small').all_inner_texts()) and G.locator('#encS small').count()>3);G.screenshot(path=os.path.join(SAIDA,'encontro.png'))
    G.fill('#enc-n','Ponte');G.click('[data-a=encguarda]');W(500);ok('guardado so para o mestre',pode(G,"[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='enc').oculto")==True and G.locator('[data-a=encabre]').count()==1)
    n0=pode(G,"MAPA.toks.size");G.click('[data-a=encmapa]');W(900);ok('vai para o mapa escondido',pode(G,"MAPA.toks.size")==n0+2 and pode(G,"[...MAPA.toks.values()].filter(t=>t.oculto&&t.dados.mon).length")==2,(n0,pode(G,"MAPA.toks.size")))
    P.set_viewport_size({'width':390,'height':844});E(P,"abaDaSessao='diario';desenhaMesa()");W(400);ok('celular: sem rolagem lateral',P.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),P.evaluate("()=>document.documentElement.scrollWidth"));ok('celular: abas numa linha so',P.evaluate("()=>new Set([...document.querySelectorAll('.sesabas button')].map(b=>b.offsetTop)).size")==1);P.screenshot(path=os.path.join(SAIDA,'diario-cel.png'))
    G.set_viewport_size({'width':390,'height':844});E(G,"act.encabrir()");W(400);ok('celular: encontro cabe',G.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"));G.screenshot(path=os.path.join(SAIDA,'encontro-cel.png'))
    ok('sem erros de script',not errs,errs);b.close()
print(F);sys.exit(1 if F[1] else 0)
