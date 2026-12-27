"""Visão na mesa: visão no escuro da espécie, das habilidades, das invocações e dos itens; Visão do Diabo; ver o invisível; percepção às cegas. Uso: python testes/visao_na_mesa.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??0)')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    cx.route('**/*',lambda r:r.fulfill(body='{"v":""}',content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(s.evaluate('''()=>window.__ev(`exemplo();JSON.stringify(arrumaFicha(clone(Object.values(fichas)[0])))`)'''))
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'guerreiro','n':5,'sk':''}],sis='2024',especie='humano',itens=[],inv=[])
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=k.get('tam',1),oculto=False,dados=k.get('dados',{}))
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tU','Goblin',315+70*8,315,tam=1,dados={'hp':30,'max':30,'ca':11,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{window.__ev("act")[a]({dataset:d})}',[a,d]),W(400))
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900);E(P,"idDaFichaAberta=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))

    # ficha: muda e devolve o que a mesa vê
    def ficha(js):
        E(P,"mudaFicha(f=>{%s})"%js);W(150)
    VE="visaoNoEscuro(MAPA.toks.get('tA'))"
    item=lambda k,n,**o:"{k:'m_%s',n:'%s',q:1,eq:%s,sint:%s,max:0,cg:0}"%(k,n,'true' if o.get('eq',True) else 'false','true' if o.get('sint',True) else 'false')
    ficha("f.especie='humano';f.itens=[];f.inv=[]")
    ok('humano sem nada não enxerga no escuro',E(P,VE)==0,E(P,VE))
    ficha("f.itens=[%s]"%item('oculos_noite','Óculos da Noite'))
    ok('Óculos da Noite: visão no escuro de 18 m',E(P,VE)==18,E(P,VE))
    ok('a linha do item aparece em "Aplicado automaticamente"','Visão no escuro 18 m (ou +18 m)' in E(P,"calcula(minhaFicha()).auto.join('|')"),E(P,"calcula(minhaFicha()).auto.join('|')"))
    ficha("f.especie='elfo'")
    ok('elfo com os Óculos: 18 + 18 = 36 m',E(P,VE)==36,E(P,VE))
    ficha("f.itens[0].eq=false")
    ok('Óculos guardados não valem: elfo volta a 18 m',E(P,VE)==18,E(P,VE))
    ficha("f.especie='humano';f.itens=[%s]"%item('eg_coroa_prisma','Coroa do Prisma',sint=False))
    ok('item que pede sintonia, sem sintonia, não dá visão',E(P,VE)==0,E(P,VE))
    ficha("f.itens[0].sint=true")
    ok('com sintonia, a Coroa do Prisma dá 18 m',E(P,VE)==18,E(P,VE))
    ficha("f.itens=[%s]"%item('cint_anao','Cinturão Anão'))
    ok('Cinturão Anão dá visão no escuro',E(P,VE)==18,E(P,VE))
    ficha("f.itens=[];f.classes=[{c:'patrulheiro',n:3,sk:'sombrio'}]")
    ok('Vigia Sombrio (Visão Umbral): humano ganha 18 m',E(P,VE)==18,E(P,VE))
    ficha("f.especie='elfo'")
    ok('Vigia Sombrio élfico: 18 + 18 = 36 m',E(P,VE)==36,E(P,VE))
    ficha("f.especie='humano';f.classes=[{c:'bruxo',n:2,sk:''}];f.inv=['visdiabo24']")
    ok('Visão do Diabo vale como visão no escuro de 36 m (névoa da luz)',E(P,VE)==36,E(P,VE))
    # luz: escuro no mapa, alvo a 12 m
    E(G,"gravaObjeto({id:'din-S',tipo:'din',dados:{on:true,amb:'escuro'}})");W(500)
    MOT="motivoDeNaoVer(MAPA.toks.get('tA'),MAPA.toks.get('tU'))"
    ok('com Visão do Diabo, enxerga o alvo no escuro',E(P,MOT)=='',E(P,MOT))
    E(G,"gravaObjeto({id:'esc1',tipo:'area',dados:{n:'Escuridão',f:'circ',a:{x:875,y:315},b:{x:945,y:315}}})");W(500)
    ok('com Visão do Diabo, enxerga dentro da Escuridão mágica',E(P,MOT)=='',E(P,MOT))
    ficha("f.inv=[];f.classes=[{c:'guerreiro',n:5,sk:''}]")
    ok('sem a invocação, a Escuridão tapa',E(P,MOT)=='escuridão mágica',E(P,MOT))
    E(G,"apagaObjetos('esc1')");W(400)
    ok('humano sem visão no escuro não enxerga no escuro',E(P,MOT)=='escuro',E(P,MOT))
    ficha("f.itens=[%s]"%item('oculos_noite','Óculos da Noite'))
    ok('com os Óculos da Noite, enxerga a 12 m no escuro',E(P,MOT)=='',E(P,MOT))
    E(G,"gravaObjeto({id:'din-S',tipo:'din',dados:{on:false,amb:'escuro'}})");W(400)
    # invisível
    E(P,"MAPA.toks.get('tU').dados.cond=['invisivel']");W(100)
    INV="veInvisivel(MAPA.toks.get('tA'),MAPA.toks.get('tU'))"
    ok('sem nada, não vê o invisível',E(P,INV)==False,E(P,INV))
    ficha("f.itens=[%s]"%item('manto_olhos','Manto dos Olhos'))
    ok('Manto dos Olhos: vê o invisível a 12 m',E(P,INV)==True,E(P,INV))
    ok('Manto dos Olhos: visão no escuro de 36 m',E(P,VE)==36,E(P,VE))
    E(P,"MAPA.toks.get('tU').x=315+70*30");W(100)
    ok('Manto dos Olhos: a 45 m, não vê mais',E(P,INV)==False,E(P,INV))
    E(P,"MAPA.toks.get('tU').x=315+70*4");W(100)
    ficha("f.itens=[%s]"%item('dm_espada_negra','Espada Negra'))
    ok('Espada Negra: percepção às cegas de 9 m acha o invisível a 6 m',E(P,INV)==True and E(P,"visaoEspecie(MAPA.toks.get('tA'))")==9,[E(P,INV),E(P,"visaoEspecie(MAPA.toks.get('tA'))")])
    # Gema da Visão: ligada pelo botão do item, dá visão verdadeira de 36 m por 10 minutos e gasta 1 carga
    ficha("f.itens=[{k:'m_gema_visao',n:'Gema da Visão',q:1,eq:true,sint:true,max:3,cg:3,pw:[{id:'srd_gema_visao',n:'Olhar pela gema',ac:'',ef:'mesa',cg:1,m:{vi:36,n:100,nt:'visão verdadeira de 36 m'}}]}]")
    E(P,"MAPA.toks.get('tU').x=315+70*4");W(100)
    ok('antes de olhar pela gema, não acha o invisível',E(P,INV)==False,E(P,INV))
    E(P,"usaPoder('srd_gema_visao')");W(900)
    ok('olhando pela gema: visão verdadeira de 36 m no token',E(P,"visaoEspecie(MAPA.toks.get('tA'))")==36,E(P,"visaoEspecie(MAPA.toks.get('tA'))"))
    ok('olhando pela gema, acha o invisível',E(P,INV)==True,E(P,INV))
    ok('a gema gastou 1 carga',E(P,"minhaFicha().itens[0].cg")==2,E(P,"minhaFicha().itens[0].cg"))
    # Olho de Vecna: visão verdadeira de 72 m e Olhar Penetrante com CD 18
    ficha("f.itens=[%s]"%item('dm_olho_vecna','Olho de Vecna'))
    E(P,"MAPA.toks.get('tU').x=315+70*40");W(100)
    ok('Olho de Vecna: visão verdadeira de 72 m',E(P,"visaoEspecie(MAPA.toks.get('tA'))")==72,E(P,"visaoEspecie(MAPA.toks.get('tA'))"))
    ok('Olho de Vecna: Olhar Penetrante com CD 18',E(P,"JSON.stringify(poderesDosItens(minhaFicha()).map(o=>o.p).find(p=>p.n==='Olhar Penetrante'))").find('"cd":18')>=0)
    # textos
    T_=lambda xs:json.loads(E(P,"JSON.stringify(sentidosDosTextos(%s))"%json.dumps(xs)))
    s=T_(['Visão Umbral: Visão no escuro de 18 m (ou +9 m). No escuro, fica invisível.'])
    ok('texto de habilidade: 18 m, ou +9 m para quem já tem',s['escuro']==18 and s['escuroMais']==9,s)
    s=T_(['Ação: visão no escuro de 18 m por 1 hora'])
    ok('o que depende de ligar fica de fora',s['escuro']==0,s)
    s=T_(['Visão no escuro 36 m','Visão do Diabo 36 m','Vê o invisível 9 m','Visão verdadeira 9 m'])
    ok('linhas de item: escuro, diabo, invisível e visão verdadeira',[s['escuro'],s['diabo'],s['vinv'],s['ve']]==[36,36,9,9],s)
    ok('monstro: visão no escuro lida da linha Sentidos',E(P,"visaoNoEscuro({dados:{},id:'x'})")==0)
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
