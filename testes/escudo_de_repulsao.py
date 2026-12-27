"""Escudo de Repulsão (40-ficha/214 e mod/ficha/227): a reação que joga o atacante para longe, as cargas e o botão da ficha.
Uso: python testes/escudo_de_repulsao.py"""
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
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e,str(e.stack)[:260].replace(chr(10),' ')))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5}]; f['sis']='2014'; f['tl']=[]; f['itens']=[]; f['defM']=[]
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bento',315,385,dados={'hp':10,'max':40,'ca':12,'cond':[],'lado':'ali'}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))

    J = lambda x: json.loads(E(P, 'JSON.stringify(' + x + ')'))
    orc = lambda: E(G, "MAPA.toks.get('tO').x")
    pv = lambda: E(P, 'minhaFicha().pv.atual')
    gastas = lambda: E(P, "+(minhaFicha().res||{}).ip_repulsao||0")
    perguntou = lambda: P.locator('#rcm').count() and 'Escudo de Repulsão' in P.locator('#rcm').inner_text()

    def prepara(x=385, tam=1, cargas=0):
        """orc de volta ao lado da jogadora, PV cheios e reação livre"""
        E(P, "idDaFichaAberta='fA';mudaFicha(f=>{f.pv.atual=40;f.res={ip_repulsao:%d}});gravaEconomia(MAPA.toks.get('tA'),{re:undefined});fechaReacao();MAPA.alvos.clear()" % cargas)
        E(G, "(()=>{const t=MAPA.toks.get('tO');t.x=%d;t.y=315;gravaMovimento(t);return SUPABASE.from('sessao_tokens').update({tam:%s}).eq('id','tO').then(()=>1)})()" % (x, tam)); W(900)

    def bate(corpo_a_corpo=True):
        E(G, "danoAplica('tA',7,'cortante','Garra',false,true,0,{t:23,n:15,ca:22,s:'tO',c:%s})" % json.dumps(corpo_a_corpo)); W(900)

    E(P, "idDaFichaAberta='fA';mudaFicha(f=>{f.armadura='nenhuma';f.defesa=[];f.defArm='';f.defEsc='';f.escudo=false})"); W()
    ca = E(P, 'calcula(fichaAberta()).ca')
    E(P, "mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_ef_escudo_repulsao');f.defEsc=f.defesa.find(d=>d.t==='escudo').id;f.escudo=true})"); W()
    ok('do catálogo para a ficha: +3 na CA, sem sintonia', E(P, 'calcula(fichaAberta()).ca') == ca + 3 and not E(P, 'fichaAberta().defesa[0].sintReq'))
    r = J("recursosDosPoderesDoItem(fichaAberta())"); ok('4 cargas nos recursos, com a recarga certa', len(r) == 1 and r[0]['max'] == 4 and r[0]['rest'] == 'longo1d4', r)

    prepara(); bate(); ok('acertada de perto: a mesa pergunta', perguntou(), M2(P))
    P.locator('#rcm [data-a=reacusa]', has_text='Escudo de Repulsão').click(); W(1600)
    ok('o dano entra', pv() == 33, pv())
    ok('o orc vai 4,5 m para longe, nas duas telas', orc() == 595 and E(P, "MAPA.toks.get('tO').x") == 595, orc())
    ok('gasta 1 carga e a reação', gastas() == 1 and E(P, "!!economiaDe(MAPA.toks.get('tA')).re"), gastas())
    E(P, 'fechaReacao()'); E(G, "(()=>{const t=MAPA.toks.get('tO');t.x=385;gravaMovimento(t)})()"); W(700); bate(); ok('reação já usada: não pergunta', not perguntou())

    prepara(); bate(False); ok('ataque à distância: não pergunta', not perguntou())
    prepara(x=525); bate(); ok('de longe (3 m): não pergunta', not perguntou())
    prepara(tam=3); bate(); ok('Enorme: não pergunta', E(P, "MAPA.toks.get('tO').tam") == 3 and not perguntou(), E(P, "MAPA.toks.get('tO').tam"))
    prepara(x=420, tam=2); bate(); ok('Grande: pergunta', perguntou(), E(P, "MAPA.toks.get('tO').tam"))
    prepara(cargas=4); bate(); ok('sem cargas: não pergunta', not perguntou())
    E(P, "mudaFicha(f=>{f.defEsc='';f.escudo=false})"); W(1500); prepara(); sem_escudo = E(P, "!reacoesDeItens(fichaDoMembro('ana').f,null,{s:'tO',c:true}).length"); bate(); ok('escudo guardado: não pergunta', sem_escudo and not perguntou(), sem_escudo)
    E(P, "mudaFicha(f=>{f.defEsc=f.defesa[0].id;f.escudo=true})"); W(1500)

    prepara(); E(G, "gravaObjeto({id:'par1',tipo:'muro',dados:{pts:[[560,200],[560,450]]}})"); W(700); bate()
    P.locator('#rcm [data-a=reacusa]', has_text='Escudo de Repulsão').click(); W(1600)
    ok('com parede no caminho, vai até onde dá', orc() == 525, orc())
    E(G, "apagaObjetos(['par1'])"); W()

    prepara(); E(P, "usaPoder('repulsao')"); W(400); ok('botão da ficha sem alvo: avisa e não gasta', gastas() == 0 and orc() == 385)
    E(P, "MAPA.alvos.add('tO');usaPoder('repulsao')"); W(1600); ok('botão da ficha com o alvo marcado: empurra e gasta', gastas() == 1 and orc() == 595, [gastas(), orc()])

    sobras = [E(P, "gastosDepoisDoDescanso({rest:'longo1d4'},4)") for _ in range(60)]; ok('descanso longo devolve 1d4 cargas', set(sobras) == {0, 1, 2, 3}, set(sobras))
    prepara(cargas=4); E(P, 'act.longo()'); W(700); ok('e o botão do descanso usa essa conta', gastas() in (0, 1, 2, 3), gastas())
    E(P, "fichaAberta().defesa[0].pw=[]"); ok('escudo editado à mão continua com a habilidade', E(P, "poderesDosItens(fichaAberta()).some(o=>o.p.id==='repulsao')"))
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
