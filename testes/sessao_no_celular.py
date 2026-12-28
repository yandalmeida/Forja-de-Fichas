"""A sessao inteira no celular, por toque, com internet lenta e caindo no meio (mod/mesa/038). Uso: python testes/sessao_no_celular.py"""
import os,sys,json,time,re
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
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':5}]; f['sis']='2024'
    f['slots']={};f['attr']={'for':18,'des':14,'con':14,'int':18,'sab':12,'car':10};f['armadura']='nenhuma';f['pv']['atual']=30; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Escudo Arcano',1),('Bola de Fogo',3),('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Ataques Múltiplos','t':'Faz dois ataques de Garra.'},{'n':'Garra','atk':'auto','a':'for','al':'alcance 1,5 m','dano':'1d6+mod','td':'cortante','t':''},{'n':'Arco curto','atk':'auto','a':'des','al':'distância 24/96 m','dano':'1d6+mod','td':'perfurante','t':''},{'n':'Olhar (Recarga 5–6)','atk':'','sv':'sab','cd':'13','dano':'2d6','td':'psíquico','t':'Uma criatura que o monstro vê. Metade do dano se passar.'},{'n':'Rugido','t':'Só assusta.'}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','classes':[{'c':'guerreiro','n':5}],'magias':[],'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,525,dono='ana',membro='ana'),T('tB','Bram',455,525,dono='beto',membro='beto')]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    cx.add_init_script('window.__lat=%s'%(os.environ.get('LENTO') or 1500))
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');B=novo('beto');B.goto('http://forja.test/?u=beto#sessao')
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    n=[0]
    def foto(g,nome):
        n[0]+=1
        if os.environ.get('FOTOS') or nome=='travou': g.screenshot(path=os.path.join(SAIDA,'cel%02d_%s.png'%(n[0],nome)))
    def espera(f_,ms=15000):
        fim=time.time()+ms/1000
        while time.time()<fim:
            try:
                if f_(): return True
            except Exception: pass
            W(200)
        return False
    def toca(g,sel,ms=12000):
        l=g.locator(sel) if isinstance(sel,str) else sel
        try: l.first.tap(timeout=ms);return True
        except Exception as e:
            foto(g,'travou');m=[x for x in str(e).split('\n') if 'intercepts' in x or 'not visible' in x or 'waiting for' in x];ok('tocar em '+str(sel)[:70],False,m[-1][:300] if m else str(e)[:200]);return False
    def arrasta(g,de,ate_):
        c=g.context.new_cdp_session(g);pt=lambda x,y:[{'x':x,'y':y,'id':1}]
        c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':pt(*de)});W(80)
        for k in range(1,9): c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':pt(de[0]+(ate_[0]-de[0])*k/8,de[1]+(ate_[1]-de[1])*k/8)});W(40)
        c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});W(400)
    modal=lambda g:E(g,"$('#modalroot').innerText");toast=lambda g:E(g,"$('#toast').innerText")
    pn=lambda g:g.evaluate("()=>[...document.querySelectorAll('.mpov')].map(x=>x.innerText).join(' ')")
    dado=lambda g,n:E(g,"window.__rv=window.__rv||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?(a[0]=%d,a):__rv(a);1"%(n-1))
    onde=lambda g,i:g.evaluate("i=>{const r=document.querySelector(`#mapaToks [data-tok=\"${i}\"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",i)
    vez=lambda g=None:E(g or G,"nomeDeQuemEstaNaVez()")
    hp=lambda i,g=None:E(g or G,"+(infoDoToken(MAPA.toks.get('%s')).pv||[0])[0]"%i)
    cai=lambda g,v:(E(g,"window.__cai=%d;window.dispatchEvent(new Event('%s'));1"%(v,'offline' if v else 'online')))
    aviso=lambda g:E(g,"($('#redeAviso')||{innerText:''}).innerText")
    ok('os tres entram',espera(lambda:all(E(g,"!!SESSAO") for g in(G,P,B)),30000))
    for g in(G,P,B): E(g,"abaDaSessao='mapa';desenhaMesa()")
    ok('tokens chegam nos tres',espera(lambda:all(E(g,"MAPA.toks.size")==2 for g in(G,P,B)),30000))
    dado(G,5);dado(P,18);dado(B,17)
    # encontro pelo menu do celular
    foto(G,'mapa');E(G,"act.mpini()") if not E(G,"!!MAPA.iniAb") else None;W(500);foto(G,'painel')
    E(G,"act.encabrir()");espera(lambda:G.locator('#enc-q').count()>0)
    for nome,q in(('Goblin Guerreiro',4),('Ogro',1)):
        G.fill('#enc-q',nome);W(400)
        for _ in range(q): toca(G,G.locator('.enci').filter(has_text=nome));W(80)
    foto(G,'encontro');toca(G,'[data-a=encmapa]');ok('criaturas postas',espera(lambda:E(G,"MAPA.toks.size")==7,25000));foto(G,'postas')
    toca(G,'.mpov [data-a=cbopt][data-v=grp]');espera(lambda:E(G,"regraMarcada('grp')"));toca(G,'.mpov [data-a=encomeca][data-v=todos]')
    ok('luta comeca nos tres',espera(lambda:all(E(g,"iniciativaLigada()") for g in(G,P,B)),40000),[vez(g) for g in(G,P,B)]);ok('quatro na ordem',espera(lambda:all(E(g,"entradasDaIniciativa().length")==4 for g in(G,P,B)),20000),[E(g,"entradasDaIniciativa().length") for g in(G,P,B)])
    ids=json.loads(E(G,"JSON.stringify([...MAPA.toks.values()].filter(t=>!t.membro).map(t=>t.id))"));ok('jogadores veem as 5 criaturas',espera(lambda:all(E(g,"MAPA.toks.size")==7 for g in(P,B))));
    passa=lambda:(toca(G,'.mpov [data-a=inipasso][data-v="1"]'),W(400))
    def ate(quem):
        for _ in range(6):
            if vez().startswith(quem): return espera(lambda:all(vez(g).startswith(quem) for g in(G,P,B)),20000)
            v=vez();passa();espera(lambda:vez()!=v,8000)
        return False
    # 1) Bram ataca pelo toque, com a internet dele caindo antes de aplicar o dano
    ok('vez do Bram chega nos tres',ate('Bram'));E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:3})"%ids[0]);
    # o mestre arrasta o goblin com o dedo; a conta do zoom deixa sobras muito menores que 1 px entre as telas
    perto=lambda a,b:all(abs(x-y)<1 for x,y in zip(a,b))
    E(G,"MAPA.iniAb=false;desenhaIniciativa()");W(500);foto(G,'mapa_livre');a=onde(G,ids[0]);z=E(G,"MAPA.vw.z");d=json.loads(E(G,"JSON.stringify((a=>(b=>[b.x-a.x,b.y-a.y])(MAPA.toks.get('tB')))(MAPA.toks.get('%s')))"%ids[0]))
    arrasta(G,a,(a[0]+(d[0]+70)*z,a[1]+d[1]*z));W(500);p_=lambda g:json.loads(E(g,"JSON.stringify((t=>[t.x,t.y])(MAPA.toks.get('%s')))"%ids[0]));ok('arrastar com o dedo leva o goblin ate o Bram',E(G,"metrosEntre(MAPA.toks.get('%s'),MAPA.toks.get('tB'))"%ids[0])<=1.6,p_(G));ok('os jogadores veem a mudanca',espera(lambda:perto(p_(B),p_(G)) and perto(p_(P),p_(G))),(p_(G),p_(B)));foto(G,'arrastou')
    foto(B,'vez_bram');toca(B,'.atks .atkb');W(600);foto(B,'mira');r=onde(B,ids[0]);B.touchscreen.tap(*r);ok('ataque sai',espera(lambda:'ACERTOU' in toast(B)),toast(B)+modal(B));foto(B,'acertou')
    cai(B,1);toca(B,'#toast [data-a=dano]');W(900);foto(B,'dano');W(2500);  # o dano vai direto para o alvo
    ok('avisa que esta sem internet','Sem internet' in aviso(B) and 'guardada' in aviso(B),aviso(B));foto(B,'sem_rede');ok('nada chegou ao mestre ainda',hp(ids[0])==3)
    cai(B,0);ok('quando volta, o dano chega',espera(lambda:hp(ids[0])==0),hp(ids[0]));ok('aviso some',espera(lambda:aviso(B)==''),aviso(B));foto(B,'voltou')
    # 2) o mestre passa a vez sem internet
    cai(G,1);v=vez();E(G,"MAPA.iniAb=true;desenhaIniciativa()");W(300);passa();W(2500);ok('mestre ve o aviso','Sem internet' in aviso(G),aviso(G));ok('para os outros a vez nao mudou',vez(B)==v);foto(G,'mestre_sem_rede');cai(G,0);ok('a vez chega quando volta',espera(lambda:vez(B)==vez(G)!=v and vez(P)==vez(G)),[vez(g) for g in(G,P,B)])
    # 3) grupo ataca o Bram e ele esta sem internet: o dano espera por ele
    dado(G,15);ok('vez dos goblins',ate('Goblin'));foto(G,'vez_goblins');b_=G.locator('.atks [data-a=mongrupo]');h0=hp('tB',B);cai(B,1)
    if toca(G,b_):
        ok('resultado do grupo aparece mesmo com o alvo sem internet',espera(lambda:'acertaram' in modal(G),60000),modal(G));foto(G,'grupo');toca(G,'[data-a=gruaplica]');W(3000);ok('dano ainda nao entrou',hp('tB',B)==h0);cai(B,0);ok('entra quando ele volta',espera(lambda:hp('tB',B)<h0),(h0,hp('tB',B)));ok('mestre ve a vida nova',espera(lambda:hp('tB')==hp('tB',B)),(hp('tB'),hp('tB',B)))

    E(G,"fechaJanela()")
    # 4) Ogro ataca a Lia: a reacao vai e volta com atraso; depois ela cai no meio da pergunta
    dado(G,8);ok('vez do Ogro',ate('Ogro'));E(G,"marcaAlvos(['tA'])");W(400);b_=G.locator('.atks [data-a=monacao]',has_text='Azagaia');toca(G,b_);ok('Lia recebe a pergunta',espera(lambda:P.locator('#reaRoot button').count()>0,20000));foto(P,'reacao');foto(G,'esperando');toca(P,'#reaRoot button');ok('o mestre recebe a resposta',espera(lambda:'ERROU' in toast(G),20000),toast(G));E(P,"fechaJanela()")
    # 5) o celular da Lia fecha a pagina e abre de novo no meio da luta
    ok('vez da Lia',ate('Lia'));P.reload();ok('volta para a mesa, no mapa e na vez',espera(lambda:E(P,"!!SESSAO&&iniciativaLigada()&&MAPA.toks.size==7&&ehMinhaVez()"),40000),E(P,"JSON.stringify([!!SESSAO,abaDaSessao,view,MAPA.toks.size])"));W(1500);foto(P,'recarregou');
    if E(P,"abaDaSessao")!='mapa': toca(P,P.get_by_text('Mapa',exact=True));W(1500)
    dado(P,18);dado(G,2);E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:5})"%ids[4])
    if not E(P,"!!MAPA.iniAb"): E(P,"act.mpini()");W(500)
    toca(P,'[data-a=magpainel]');W(400);foto(P,'magias');toca(P,P.locator('.atks button',has_text='Bola de Fogo'));espera(lambda:P.locator('#modalroot button',has_text='Espaço de 3').count()>0);foto(P,'circulo');toca(P,P.locator('#modalroot button',has_text='Espaço de 3'));W(1200);foto(P,'mira_area')
    # leva a vista ate os inimigos com o dedo e posiciona
    r=onde(P,ids[2]);
    caixa_=P.evaluate("()=>{const r=document.querySelector('#mpAoeBox').getBoundingClientRect();return [r.top,r.bottom,r.left,r.right]}");ok('a caixa da mira fica no pe e nao tapa o alvo',caixa_[0]>r[1]+20 and caixa_[1]<=844,(caixa_,r));ok('a area comeca nos inimigos, nao nos aliados',not re.search('Lia|Bram',E(P,"$('#mpAoeBox').innerText")),E(P,"$('#mpAoeBox').innerText"))
    z=E(P,'MAPA.vw.z');P.touchscreen.tap(r[0]-25*z,r[1]+15*z);W(800);foto(P,'posicionou');cai(P,1);toca(P,'#mpAoeBox [data-a=aoeok]');W(2500);foto(P,'bola_sem_rede');cai(P,0)
    ok('salvaguardas chegam quando a internet volta',espera(lambda:P.locator('[data-a=svdano]:visible').count()>0,25000));ok('todos rolam',espera(lambda:E(P,"(s=>s&&respostasDaSalvaguarda(s.id).length===s.dados.alvos.length)(salvaguardasPedidas()[0])"),20000));foto(P,'salvas');toca(P,'[data-a=svdano]');ok('resultado',espera(lambda:'Falharam' in modal(P),25000),modal(P));foto(P,'resultado');ok('inimigos no chao',espera(lambda:all(hp(i)==0 for i in ids),25000),[hp(i) for i in ids])
    # 6) fim, com o mestre caindo ao concluir
    E(P,'fechaJanela()');E(G,'fechaJanela()');W(500);toca(G,'.mpov [data-a=inifim]');W(700);toca(G,'.mpov [data-a=inifim]');ok('janela do fim',espera(lambda:'O que entregar' in modal(G),20000),modal(G)[:200]);foto(G,'fim')
    toca(G,'[data-fim=darXp]');W(300);toca(G,'[data-fim=darTesouro]');W(300);G.fill('#fim-ouro','31');cai(G,1);toca(G,'[data-a=fimconclui]');W(3000);foto(G,'fim_sem_rede');ok('avisa ao concluir sem internet','Sem internet' in aviso(G));cai(G,0)
    ok('XP e tesouro chegam uma vez so',espera(lambda:E(G,"JSON.stringify((SESSAO.tema||{}).xp||{})")=='{"ana":325,"beto":325}' and E(G,"saques().length")==2,40000),(E(G,"JSON.stringify((SESSAO.tema||{}).xp||{})"),E(G,"saques().length")));ok('caidos saem',espera(lambda:E(G,"MAPA.toks.size")==2,20000))
    for g,f_ in((P,'fA'),(B,'fB')):
        o0=E(g,"+fichas.%s.moedas.po||0"%f_);espera(lambda:g.locator('#modalroot [data-a=sqpega]').count()>0,25000);foto(g,'saque');toca(g,'#modalroot [data-a=sqpega]');ok('ouro '+f_,espera(lambda:E(g,"+fichas.%s.moedas.po||0"%f_)-o0 in(15,16)),E(g,"+fichas.%s.moedas.po||0"%f_)-o0)
    # 7) descanso, com o Bram fora da internet na hora do pedido
    E(G,'fechaJanela()');W(400);foto(G,'fora_da_luta');cai(B,1);toca(G,'.mpov [data-a=descabre]');W(400);toca(G,'[data-a=desctipo][data-v=longo]');W(300);toca(G,'#modalroot [data-a=grupodesc]');espera(lambda:'em andamento' in modal(G),20000);foto(G,'descanso')
    ok('Lia recebe',espera(lambda:P.locator('[data-a=grupodescaplica]').count()>0,20000));toca(P,'[data-a=grupodescaplica]');cai(B,0);ok('Bram recebe quando volta',espera(lambda:B.locator('[data-a=grupodescaplica]').count()>0,30000));foto(B,'descanso_bram');toca(B,'[data-a=grupodescaplica]');ok('todos descansaram',espera(lambda:'Todos descansaram' in modal(G) and '32/32' in modal(G) and '44/44' in modal(G),30000),modal(G));foto(G,'descanso_fim')
    ok('ninguem fica com aviso preso',all(aviso(g)=='' for g in(G,P,B)),[aviso(g) for g in(G,P,B)]);ok('as tres telas terminam iguais',espera(lambda:len({E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>[t.id,t.x,t.y,infoDoToken(t).pv]).sort())") for g in(G,P,B)})==1,25000),[E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>[t.id,t.x,t.y,infoDoToken(t).pv]).sort())") for g in(G,P,B)])
    # 8) a gravacao chega e a resposta se perde: nada duplica
    E(G,"fechaJanela();window.__unico=1;window.__perde=1;gravaObjeto({id:'nt1',tipo:'nota',dados:{t:'a'}});gravaVariosObjetos([{id:'nt2',tipo:'nota',dados:{t:'b'}}]);novoToken({nome:'Urso',tam:1,x:105,y:105});1");W(3500);ok('espera confirmar','3 mudanças' in aviso(G),aviso(G));E(G,"window.__perde=0;1")
    conta=lambda t,f_:G.evaluate("([t,f])=>JSON.parse(localStorage.getItem('DB'))[t].filter(new Function('r','return '+f)).length",[t,f_])
    ok('confirma sem repetir',espera(lambda:aviso(G)=='',30000) and conta('sessao_objs',"/^nt[12]$/.test(r.id)")==2 and conta('sessao_tokens',"r.nome==='Urso'")==1,(aviso(G),conta('sessao_objs',"/^nt/.test(r.id)"),conta('sessao_tokens',"r.nome==='Urso'")));ok('o urso esta no mapa',espera(lambda:E(G,"[...MAPA.toks.values()].filter(t=>t.nome==='Urso').length")==1))
    # 9) muda duas vezes sem internet: vale a ultima; apagado sem internet nao volta
    E(G,"window.__cai=1;(t=>{gravaColunasDoToken(t.id,{x:175});setTimeout(()=>gravaColunasDoToken(t.id,{x:245}),300)})([...MAPA.toks.values()].find(t=>t.nome==='Urso'));gravaObjeto({id:'nt3',tipo:'nota',dados:{t:'c'}});setTimeout(()=>apagaObjetos('nt3'),500);1");W(4000);E(G,"window.__cai=0;1");espera(lambda:aviso(G)=='',30000);ok('vale a ultima posicao',conta('sessao_tokens',"r.nome==='Urso'&&r.x===245")==1);ok('o que foi apagado nao volta',conta('sessao_objs',"r.id==='nt3'")==0)
    # 10) erro que nao e de internet volta na hora
    ok('permissao negada nao fica tentando',E(P,"gravaObjeto({id:'x1',tipo:'cfg',dados:{}}).then(r=>r===false)") and aviso(P)=='')
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
