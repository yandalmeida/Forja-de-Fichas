"""Efeitos sonoros do mestre: sons prontos, biblioteca própria e o que a mesa ouve. Uso: python testes/sons.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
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
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=norm(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'ladino','n':5,'sk':''}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Rapieira','dado':'1d8','tipo':'perfurante','flag':'f','attr':'auto'},{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Beto',455,315,dono='gm',dados={'hp':30,'max':30,'ca':12,'cond':[],'lado':'ali'})]}
    db['registros'].append({'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Beto','classes':[{'c':'guerreiro','n':9,'sk':''}],'magias':[],'updatedAt':1}})
    db['sessao_membros'].append({'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S','privada':True});db['sessao_membros'][1]['privada']=True
    db['sessao_tokens']=[t for t in db['sessao_tokens'] if t['id']!='tB']+[T('tB','Beto',315,385,dono='beto',membro='beto')]
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');P.wait_for_timeout(1500)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=700:P.wait_for_timeout(n)
    for g in(G,P,B):E(g,"sesAba='mapa';renderSessao()")
    W(1200);E(G,"moSalva({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG'],['ie-S-beto','Beto',3,'tB','beto']].forEach(([id,n,v,tok,u])=>moSalva({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    RR=[1]
    for g in(G,P,B):E(g,"window._fila=[]");g.evaluate("()=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    def ficha(g,x,fid):E(g,"(()=>{const f=fichas['%s'];f.slots={};f.res={};f.rx={};f.reaM={};f.esc={};f.tl=[];f.insp=false;f.dmgX={};f.conc='';f.magias=[];f.sis='2024';%s;f.pv={atual:20,temp:0};f.pv.bonus=60;save(f)})()"%(fid,x));W(1600)
    def rodada(vez='ie-tO'):
        RR[0]+=1
        for g in(G,P,B):E(g,"closeModal();reaFecha();CB.pend=null;pendingDmg=null;MP.dnPend=null;MP.oa=[];RP.fila=[];window._fila=[]")
        E(G,"moSalva({id:'ini-S',tipo:'ini',dados:{on:true,r:%d,vez:'%s',cid:'c1',tt:{'ie-S-ana':%d,'ie-tO':%d,'ie-tG':%d,'ie-S-beto':%d}}});['tO','tG'].forEach(i=>mpDadosSalva(MP.toks.get(i),{hp:60,cond:[],efs:undefined}));['tA','tB'].forEach(i=>mpDadosSalva(MP.toks.get(i),{cond:[],efs:undefined}))"%(RR[0],vez,*[RR[0]]*4));W(800)
    def orc(d20,alvo='tA',bonus=5,extra=''):E(G,"alvoSet(['%s']);window._fila=[%d];rollD20('Orc · Ataque · Garra',%d,{ataque:true,cbOk:true,ecoOk:true,src:'tO',tipo:'cortante',alc:{t:'cac',n:1.5},after:{label:'Dano · Garra',expr:'1d8+3',tipo:'cortante'}%s})"%(alvo,d20,bonus,extra));W(700)
    cx=lambda g:g.locator('#reaRoot').inner_text() if g.locator('#reaRoot').count() else '';bt=lambda g,n:(g.locator('#reaRoot .reao .btn:has-text("%s")'%n).first.click(timeout=4000),W(1200));nao=lambda g:(g.locator('#reaRoot .reanao').click(timeout=4000),W(1200));toast=lambda g:g.locator('#toast').inner_text()
    import math,struct,tempfile
    # todos os sons prontos: têm som, não estouram e acabam no silêncio
    r=E(G,"""(async()=>{const o=[];for(const k in SFXB){const b=await sfxDesenha(k),y=b.getChannelData(0);let p=0,s=0,bad=0;for(const v of y){if(!isFinite(v))bad++;p=Math.max(p,Math.abs(v));s+=v*v}let f=0;for(let i=y.length-320;i<y.length;i++)f=Math.max(f,Math.abs(y[i]));let em=Math.abs(y[0]-y[y.length-1]);o.push({k,g:SFXB[k][1],p,rms:Math.sqrt(s/y.length),bad,f,em,d:b.duration})}return o})()""")
    ok('sons prontos',len(r)>=38,len(r));ok('todos soam',all(x['p']>.4 and x['rms']>.008 and not x['bad'] for x in r),[(x['k'],x['p'],x['rms'],x['bad']) for x in r if not(x['p']>.4 and x['rms']>.008)]);ok('nenhum estoura',all(x['p']<=.86 for x in r));ok('terminam sem corte seco',all(x['f']<.06 for x in r if x['g']!='Contínuos'),[(x['k'],round(x['f'],3)) for x in r if x['g']!='Contínuos' and x['f']>=.06]);ok('continuos emendam',all(x['em']<.25 and x['d']==8 for x in r if x['g']=='Contínuos'),[(x['k'],x['em'],x['d']) for x in r if x['g']=='Contínuos'])
    for q in(G,P,B):E(q,"window.__soa=[];const _o=sfxSoa;sfxSoa=(k,v)=>{window.__soa.push([k,v]);return _o(k,v)};0")
    E(G,"0");soa=lambda g:E(g,"window.__soa");zera=lambda:[E(q,"window.__soa=[];0") for q in(G,P,B)]
    for q in(G,P,B):q.mouse.click(5,5)
    # painel
    ok('so o mestre tem o botao',G.locator('.mprail [data-a=sfxabre]').count()==1 and P.locator('[data-a=sfxabre]').count()==0);G.click('.mprail [data-a=sfxabre]');W(500);ok('abre nos favoritos',G.locator('#sfxP .sfxi').count()==6,G.locator('#sfxP .sfxi').count());G.screenshot(path=os.path.join(SAIDA,'sfx1.png'))
    G.locator('#sfxP .sfxi button',has_text='Trovão').click();W(500);ok('a mesa ouve',[x[0] for x in soa(P)]==['trovao'] and [x[0] for x in soa(B)]==['trovao'],(soa(P),soa(B)));ok('e toca de verdade',E(P,"SFX.cx.state")=='running' and E(P,"SFX.ativos.size")==1,(E(P,"SFX.cx&&SFX.cx.state"),E(P,"SFX.ativos.size")))
    G.click('#sfxP [data-a=sfxpara]');W(400);ok('parar silencia todos',E(P,"SFX.ativos.size")==0 and E(G,"SFX.ativos.size")==0);zera()
    G.check('#sfxP [data-a=sfxso]');G.locator('#sfxP .sfxi button',has_text='Rugido').click();W(400);ok('so eu ouco nao vai para a mesa',soa(P)==[] and [x[0] for x in soa(G)]==['rugido'],(soa(P),soa(G)));G.uncheck('#sfxP [data-a=sfxso]')
    G.fill('#sfx-q','dinheiro');W(150);ok('busca por sinonimo',G.locator('#sfxP .sfxi').all_inner_texts()[0].startswith('Moedas'),G.locator('#sfxP .sfxi').all_inner_texts());G.fill('#sfx-q','');W(100)
    # contínuos
    G.locator('#sfxP .sfxg button',has_text='Contínuos').click();W(100);G.locator('#sfxP .sfxi button',has_text='Chuva').click();W(900);ok('chuva na mesa toda',E(P,"[...SFX.loops.keys()].join()")=='chuva' and E(B,"SFX.loops.size")==1 and G.locator('#sfxP .sfxi.on').count()==1,(E(P,"[...SFX.loops.keys()]"),E(G,"sfxMesa()")))
    P.reload();W(2500);P.mouse.click(5,5);E(P,"0");W(900);ok('quem volta continua ouvindo',E(P,"[...SFX.loops.keys()].join()")=='chuva',E(P,"[[...SFX.loops.keys()],view,!!SES]"));E(P,"window.__soa=[];const _o=sfxSoa;sfxSoa=(k,v)=>{window.__soa.push([k,v]);return _o(k,v)};0")
    G.locator('#sfxP .sfxi button',has_text='Chuva').click();W(900);ok('desliga para todos',E(P,"SFX.loops.size")==0 and E(B,"SFX.loops.size")==0)
    G.locator('#sfxP .sfxi button',has_text='Mar').click();W(500);E(G,"act.somadd&&0");ok('nao mexe na musica',E(G,"JSON.stringify(ambO('som').dados)").find('"play":false')>0);G.click('#sfxP [data-a=sfxpara]');W(700);ok('parar tambem desliga os continuos',E(B,"SFX.loops.size")==0)
    # biblioteca própria
    def wav(seg,sr=22050):
        n=int(seg*sr);d=b''.join(struct.pack('<h',int(12000*math.sin(i*440*6.283/sr))) for i in range(n));f=tempfile.NamedTemporaryFile(suffix='.wav',delete=False);f.write(b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,sr,sr*2,2,16)+b'data'+struct.pack('<I',len(d))+d);f.close();return f.name
    G.click('[data-a=sfxnovo]');W(200);G.click('[data-a=sfxsalva]');W(150);ok('pede nome','Dê um nome' in G.locator('#modalroot').inner_text());G.fill('#sx-n','Grito do lich');G.click('[data-a=sfxsalva]');W(150);ok('pede arquivo ou link','Escolha um arquivo' in G.locator('#modalroot').inner_text())
    G.set_input_files('#sx-f',wav(2));W(700);ok('mantem o nome e mostra a duracao',G.input_value('#sx-n')=='Grito do lich' and 'guardado inteiro' in G.locator('#modalroot').inner_text(),G.locator('#modalroot').inner_text());G.fill('#sx-g','Campanha <b>X</b>');G.screenshot(path=os.path.join(SAIDA,'sfx2.png'));G.click('[data-a=sfxsalva]');W(700)
    ok('guarda e abre o grupo',G.locator('#sfxP .sfxi',has_text='Grito do lich').count()==1 and 'Campanha <b>X</b>' in G.locator('#sfxP .sfxg').inner_text() and G.locator('#sfxP .sfxg b').count()==0,G.locator('#sfxP').inner_text());zera();G.locator('#sfxP .sfxi button',has_text='Grito do lich').click();W(900);ok('jogador baixa e ouve',len(soa(P))==1 and soa(P)[0][0].startswith('u:') and E(P,"SFX.buf.size")>=1 and E(P,"(async()=>(await SFX.buf.get(window.__soa[0][0].slice(2))).duration)()")==2,soa(P))
    G.click('[data-a=sfxnovo]');W(200);G.set_input_files('#sx-f',wav(40));W(900);ok('arquivo longo vira trecho','até 10 s' in G.locator('#modalroot').inner_text());G.fill('#sx-i','5');G.fill('#sx-d','30');G.locator('#sx-n').click();W(300);ok('limita a 10 s',float(G.input_value('#sx-d'))==10 and float(G.input_value('#sx-i'))==5,(G.input_value('#sx-d'),G.input_value('#sx-i')));G.fill('#sx-n','Trecho');G.click('[data-a=sfxsalva]');W(1200);D=E(G,"JSON.parse(localStorage.DB).sons");t=[x for x in D if x['nome']=='Trecho'];ok('cabe no limite do banco',len(t)==1 and len(t[0]['dados'])<700000 and t[0]['dados'].startswith('data:audio/wav;base64,'),[len(x['dados']) for x in D]);ok('trecho decodifica',abs(E(G,"(async()=>(await sfxBaixa('%s')).duration)()"%t[0]['id'])-10)<.1)
    G.click('[data-a=sfxnovo]');W(200);G.fill('#sx-n','Video');G.fill('#sx-u','https://youtu.be/abcdefghijk');G.click('[data-a=sfxsalva]');W(200);ok('explica que YouTube e na musica','aba Música' in G.locator('#modalroot').inner_text());G.click('#modalroot button[data-a=fechamodal]');W(100)
    G.locator('#sfxP .sfxi',has_text='Trecho').locator('[data-a=sfxedita]').click();W(200);G.fill('#sx-n','Porta secreta');G.click('[data-a=sfxsalva]');W(600);ok('renomeia',G.locator('#sfxP').inner_text().count('Porta secreta')==1);G.locator('#sfxP .sfxi',has_text='Porta secreta').locator('[data-a=sfxedita]').click();W(200);G.click('[data-a=sfxapaga]');G.click('[data-a=sfxapaga]');W(600);ok('apaga','Porta secreta' not in G.locator('#sfxP').inner_text())
    # quem recebe se protege
    zera();E(P,"sfxOuve({k:'<img>'});sfxOuve({k:'constructor'});sfxOuve({k:'u:abc'});for(let i=0;i<40;i++)sfxOuve({k:'golpe'})");ok('ignora som invalido e limita rajada',len(soa(P))==12 and all(x[0]=='golpe' for x in soa(P)),len(soa(P)));E(G,"sfxOuve({k:'golpe'})");ok('mestre nao recebe de fora',soa(G)==[])
    P.evaluate("window.__ev(\"act.somver()\")");W(200);ok('jogador ajusta o volume dos efeitos',P.locator('#modalroot #sfx-v').count()==1);P.locator('#modalroot #sfx-v').fill('0');ok('volume zero cala',E(P,"SFX.g.gain.value")<.001,E(P,"SFX.g.gain.value"))
    G.set_viewport_size({'width':390,'height':844});E(G,"mpImersivo(true)");W(300);ok('cabe no celular e fica por cima do mapa',E(G,"(()=>{const e=document.querySelector('#sfxP'),r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+30,r.top+20);return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&e.contains(t)})()"));G.screenshot(path=os.path.join(SAIDA,'sfx3.png'));E(G,"mpImersivo(false);sesFechaLocal()");W(200);ok('sair da mesa fecha e cala',G.locator('#sfxP').count()==0 and E(G,"SFX.loops.size+SFX.ativos.size")==0)
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
