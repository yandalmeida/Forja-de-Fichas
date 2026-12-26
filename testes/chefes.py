"""Chefes: criador na Oficina, troca de fase na mesa, covil e dano contínuo dos monstros (50-oficina/085, mod/mesa/160). Uso: python testes/chefes.py"""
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
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':9}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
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
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))
    def lancar(nome, alvos):
        E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela()")
        E(P,"marcaAlvos(%s)"%json.dumps(alvos));W(150)
        E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{nome}'))");W(250)
        bt=P.locator('[data-a=docast][data-k=slot]')
        if not bt.count(): return 'sem botão: '+M2(P)[:200]
        bt.first.click();W(700)
        if E(P,"!!MAPA.aoe"):
            # magia de área: põe a área em cima do orc e confirma (os alvos dentro dela recebem a salvaguarda)
            E(P,"posicionaArea({x:385,y:315})");W(200)
            ok_bt=P.locator('[data-a=aoeok]')
            if not ok_bt.count(): return 'área sem botão de confirmar'
            ok_bt.first.click();W(800)
        return ''
    efs=lambda g,t:E(g,f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    def falha(alvo):
        # a salvaguarda pedida mais nova: o mestre rola pelo monstro; a jogadora aplica como falha
        sid=None
        for _ in range(15):  # o pedido chega ao banco simulado com algum atraso
            W(200)
            sid=E(P,"(salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('%s')).slice(-1)[0]||{}).id"%alvo)
            if sid: break
        if not sid: return 'sem pedido de salvaguarda: '+str(E(P,"JSON.stringify([salvaguardasPedidas().length,MAPA.aoe?1:0,document.querySelector('#modalroot').innerText.slice(0,150)])"))
        E(P,f"(()=>{{const r=respostasDaSalvaguarda('{sid}').find(x=>x.dados.tok==='{alvo}');if(r)r.dados.ok=false;act.svcond({{dataset:{{v:'{sid}'}}}})}})()");W(900)
        return sid
    def limpa(t):
        E(G,f"(()=>{{const t=MAPA.toks.get('{t}');salvaDadosDoToken(t,{{efs:undefined,cond:[],hp:60}})}})()");W(400)
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
    nomes=lambda i,g:[a['n'] for a in tok(i)['d']['mon'][g]]

    # ---- fases dos chefes do livro
    a=poe('ww_alzzin_the_wildshaper')
    ok('na fase 1 as ações das outras fases ficam guardadas',not any('Mardum' in n or 'Xoroth' in n for n in nomes(a,'le')) and len(tok(a)['d']['mon']['guarda'])==2,nomes(a,'le'))
    E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{mu:{rl:3,rec:{},dia:{}}})"%a);W(300)
    E(G,"danoAplica('%s',9999,'','teste')"%a);W(1000);t=tok(a)
    ok('cairia a 0: vira urso Enorme com 200 PV',t['d']['hp']==200 and t['d']['max']==200 and t['d']['fase']==1 and t['tam']==3,(t['d'].get('hp'),t['d'].get('fase'),t['tam']))
    ok('Alzzin vira urso também na imagem',E(G,"MAPA.imgs['%s']===imagemGenerica(tokenGenericoN('Urso'))"%a))
    ok('ganha a ação da fase e recupera a Resistência Lendária',any('Mardum' in n for n in nomes(a,'le')) and t['d']['mu']['rl']==0,(nomes(a,'le'),t['d']['mu']))
    E(G,"danoAplica('%s',50,'','teste')"%a);W(500);ok('dano comum continua normal',tok(a)['d']['hp']==150)
    E(G,"act.mpmonver({dataset:{v:'%s'}})"%a);W(300);tx=M2(G);ok('ficha no mapa mostra a fase e o botão',('fase 2 de 3' in tx) and 'Virar agora' in tx,tx[:200])
    G.screenshot(path=os.path.join(SAIDA,'chefe_mesa.png'))
    E(G,"act.chefefasevira({dataset:{v:'%s'}})"%a);W(900);n=nomes(a,'le');ok('o mestre vira na mão: lobo, e a ação só do urso sai',tok(a)['d']['fase']==2 and any('Xoroth' in x for x in n) and not any('Mardum' in x for x in n),n)
    E(G,"MAPA.sel='%s';desenhaPainelDoToken()"%a);W(300)
    E(G,"(()=>{const q=document.createElement('input');q.id='mp-q';q.value=9999;document.body.prepend(q);act.mpdano({dataset:{v:'%s'}});q.remove()})()"%a);W(700);ok('sem mais fases, cai de verdade',tok(a)['d']['hp']==0,tok(a)['d'].get('hp'))
    ok('a mesa toda fica sabendo da fase',J(G,"historicoDeRolagens.some(r=>/fase 2/.test(r.l||r.label||''))"),J(G,"historicoDeRolagens.slice(0,4)"))

    # ---- dano contínuo
    v=poe('ww_edwin_vancleef')
    E(G,"pedeSalvaguardaDaFerida(continuoDoAtaque(MAPA.toks.get('%s').dados.mon.ac.find(a=>a.contE),'%s').feridaNoAcerto,['tG'])"%(v,v));W(800)
    x=J(G,"salvaguardasPedidas().map(o=>o.dados)");x=x and x[-1];ok('Cimitarra do VanCleef: depois do acerto pede CON 15',x and x['at']=='con' and x['cd']==15 and x['ef']['per']['e']=='2d6',x)
    E(G,"pedeCondicoes(['tG'],[],'Ferida aberta',salvaguardasPedidas().slice(-1)[0].dados.ef)");W(600)
    n0=J(G,"salvaguardasPedidas().length");E(G,"pedeSalvaguardaDaFerida(continuoDoAtaque(MAPA.toks.get('%s').dados.mon.ac.find(a=>a.contE),'%s').feridaNoAcerto,['tG'])"%(v,v));W(500)
    ok('quem já tem a ferida não ganha outra',J(G,"salvaguardasPedidas().length")==n0)
    ok('a ferida fica no alvo por 1 minuto',any(e['n']=='Ferida aberta' and e.get('fch') and e['rest']==10 for e in efs('tG')),efs('tG'))
    E(G,"danoAplica('tG',1,'','Curar',true)");W(700);ok('uma cura fecha a ferida',not efs('tG'),efs('tG'))
    # o ataque de verdade, com 20 no dado: o efeito cai no alvo sem ninguém marcar nada
    f_=poe('ww_lord_godfrey');E(G,"window.__s=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++)a[i]=4294967294;return a};marcaAlvos(['tG'])")
    E(G,"act.mpmonver({dataset:{v:'%s'}});act.monatk_({dataset:{id:'tk_%s',g:'ac',i:String(MAPA.toks.get('%s').dados.mon.ac.findIndex(a=>a.contE))}})"%(f_,f_,f_));W(1500);E(G,"crypto.getRandomValues=window.__s;fechaJanela()")
    ok('acerto da Bala Amaldiçoada deixa o alvo envenenado, com dano por turno',any(e['n']=='Bala Amaldiçoada' and e['per']['e']=='1d10' and 'envenenado' in e['cond'] for e in efs('tG')),efs('tG'))
    g=J(G,"continuoDoAtaque(MONSTROS_WARCRAFT.find(m=>m.id==='ww_lord_godfrey').ac.find(a=>a.contE),'tO')");ok('Bala Amaldiçoada: envenena direto e repete CON 15',g['cond']==['envenenado'] and g['ef']['rep']=={'at':'con','cd':15,'q':'fim'},g)
    ok('ataque comum não leva nada',J(G,"continuoDoAtaque({n:'Garra',atk:5},'tO')")=={})
    ok('diabos do SRD também ferem',J(G,"SRDMON.filter(m=>m.ac.some(a=>a.contE)).length")==3)

    # ---- criador de chefe
    E(P,"location.hash='#oficina'");W(700);E(P,"act.oftipo({dataset:{v:'mon'}})");W(300)
    ok('botão na Oficina',P.locator('[data-a=chefenovo]').count()==1);P.locator('[data-a=chefenovo]').click();W(400)
    P.locator('#of-sq').fill('ogro');W(200);P.locator('#of-sl .srdl:not([hidden]) [data-a=chefebase]').first.click();W(400)
    ok('abre as escolhas','vira chefe' in M2(P),M2(P)[:200])
    for k,v_ in(('tema','fogo'),('vida','2'),('fases','2'),('resistencias','3'),('covil','1')): P.locator('[data-a=chefeset][data-k=%s][data-v="%s"]'%(k,v_)).click();W(120)
    ok('a janela não pula para o topo a cada toque',P.evaluate("document.querySelector('#modalroot .modal>div').scrollTop")>0)
    P.locator('#chefe-n').fill('Brasa, o Devorador');P.screenshot(path=os.path.join(SAIDA,'chefe_criador.png'))
    P.set_viewport_size({'width':390,'height':844});W(300);P.screenshot(path=os.path.join(SAIDA,'chefe_criador_celular.png'));P.set_viewport_size({'width':1400,'height':900});P.locator('[data-a=chefecria]').click();W(500);P.locator('[data-a=chefefase]').scroll_into_view_if_needed();P.screenshot(path=os.path.join(SAIDA,'chefe_editor.png'))
    c=J(P,"criacaoAberta");ok('três fases, lendárias, covil e explosão maior',len(c['fases'])==2 and len(c['le'])==3 and c['leN']==3 and c['covil'].count('\n')==2 and any(a.get('fase')=='1' for a in c['ac']) and c['tr'][0]['n']=='Resistência Lendária (3/dia)',c)
    ok('a vida total é dividida entre as fases',c['pv']==int(c['fases'][0]['pv'])==int(c['fases'][1]['pv']),(c['pv'],c['fases']))
    ok('o editor mostra fases, covil e dano contínuo',all(t in P.locator('#modalroot').inner_text() for t in('Fases de chefe','Ações de covil','Dano contínuo')))
    P.locator('[data-hbl="ac.0.contE"]').first.evaluate("e=>{e.closest('details').open=true}");P.locator('[data-hbl="ac.0.contE"]').fill('1d4');P.locator('[data-a=chefefase]').click();W(200);P.locator('[data-a=hbrm][data-k=fases]').last.click();W(200)
    P.locator('[data-a=hbsave]').click();W(900)
    s_=J(P,"Object.values(CRIACOES).find(c=>c.nome==='Brasa, o Devorador')");ok('salva na Oficina com tudo',s_ and len(s_['fases'])==2 and s_['ac'][0]['contE']=='1d4',s_ and s_['fases'])
    r=J(P,"limpaCriacaoRecebida(CRIACOES['%s'])"%s_['id']) if E(P,"typeof limpaCriacaoRecebida")=='function' else {'fases':s_['fases']}
    ok('compartilhar leva as fases',len(r['fases'])==2)

    # chefe do livro como base: as fases dele não se misturam com as novas
    m=J(P,"montaChefe({base:monstroDoSrd('ww_akumai'),tema:'gelo',vida:1,fases:0,lendarias:3,resistencias:1,covil:0,nome:''})")
    ok('base que já era chefe não deixa ação presa em fase que saiu',m['fases']==[] and not any(a.get('fase') for g in('ac','le','tr') for a in m[g]) and len(m['le'])==4,[a.get('fase') for a in m['le']])

    # ---- imagem da fase: uma enviada, outra das prontas
    E(P,"act.hbedit({dataset:{id:'%s'}})"%s_['id']);W(400)
    import base64;PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8Dwn4GIwDiqkL4KAcT9GO0U4BxoAAAAAElFTkSuQmCC')
    P.locator('[data-faseimg="0"]').set_input_files({'name':'a.png','mimeType':'image/png','buffer':PNG});W(700)
    P.locator('[data-hbl="fases.1.arte"]').select_option('Demônio');W(300);ok('o editor mostra os dois retratos',P.locator('#modalroot .card img').count()==2,P.locator('#modalroot .card img').count())
    P.locator('[data-hbl="fases.1.arte"]').scroll_into_view_if_needed();P.screenshot(path=os.path.join(SAIDA,'chefe_imagem.png'));P.locator('[data-a=hbsave]').click();W(900)
    s_=J(P,"CRIACOES['%s']"%s_['id']);ok('a imagem fica salva na fase',s_['fases'][0]['img'].startswith('data:image/') and s_['fases'][1]['arte']=='Demônio',s_['fases'][0].get('img','')[:40])

    # ---- o chefe criado na mesa
    E(G,"window.__c=%s;CRIACOES[__c.id]=__c;act.mptokmon({dataset:{id:__c.id}})"%json.dumps(s_));W(1200)
    b_=J(G,"[...MAPA.toks.values()].filter(t=>t.nome==='Brasa, o Devorador').map(t=>t.id)")[0]
    ok('o token no mapa não carrega a imagem dentro dos dados','data:image' not in json.dumps(tok(b_)['d']))
    img=lambda g:E(g,"MAPA.imgs['%s']||''"%b_)
    antes=img(G);E(G,"danoAplica('%s',9999,'','teste')"%b_);W(900);ok('ao virar a fase o token troca de imagem',img(G)==s_['fases'][0]['img']!=antes,img(G)[:40])
    W(1500);ok('e o jogador vê a mesma',img(P)==img(G),img(P)[:40])
    E(G,"danoAplica('%s',9999,'','teste')"%b_);W(900);ok('na outra fase, a arte pronta',img(G)==E(G,"imagemGenerica(tokenGenericoN('Demônio'))"))
    t=tok(b_);ok('na última fase causa dano a mais e resiste ao tema',t['d']['fase']==2 and any(e.get('dm')=='+1d6' for e in t['d']['efs']) and 'fogo' in t['d']['mon']['res'].lower() and t['d']['hp']==s_['pv'],(t['d'].get('fase'),t['d'].get('efs'),t['d']['mon']['res']))
    E(G,"act.chefecovil({dataset:{v:'%s'}})"%b_);W(900);ok('covil entra na iniciativa 20 com as três ações',J(G,"[objetoDoCovil().dados.L.length,entradasDaIniciativa().find(e=>e.id===idDoCovil()).dados.v]")==[3,20])
    ok('nenhum erro nas páginas',not errs,errs[:4]);b.close()
print(f'\n{F[0]} ok, {F[1]} falhas');sys.exit(1 if F[1] else 0)
