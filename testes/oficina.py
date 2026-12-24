"""Compartilhar criações da Oficina, artes de token e aura de ficha privada. Uso: python testes/oficina.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'ladino','n':5,'sk':''}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Rapieira','dado':'1d8','tipo':'perfurante','flag':'f','attr':'auto'},{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Beto',455,315,dono='gm',dados={'hp':30,'max':30,'ca':12,'cond':[],'lado':'ali'})]}
    PAL='"><img src=x onerror=window.__x=1>'
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    W=lambda g,n=700:g.wait_for_timeout(n);E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A=novo('ana');A.goto('http://forja.test/?u=ana');W(A,1500)
    # ---- compartilhar
    E(A,"""(()=>{const p=h=>{CRIACOES[h.id]={...criacaoNova(h.tipo),...h,updatedAt:Date.now()};gravaCriacoes();enviaCriacao(h.id)};p({id:'esp1',tipo:'item',nome:'Espada da Aurora',r:'Brilha ao amanhecer.',ca:1});p({id:'mon1',tipo:'mon',...monstroVazio(),nome:'Lobo das Cinzas',tipoM:'Besta'});p({id:'tal1',tipo:'tal',nome:'Pulso Firme',r:'Forte.'});p({id:'bg1',tipo:'bg',nome:'Ferreiro Rúnico',tal:'hb_tal1',sk:['arca','hist'],a:['for','con','int']});registraCriacoes();tipoNaOficina='item';location.hash='oficina'})()""");W(A)
    A.click('[data-a=crshare]');W(A,900);l=A.input_value('#cr-l');ok('link da criacao',l.endswith('#criacao/ana/esp1'),l);ok('avisa a mesa','Mandar no chat de Mesa' in A.locator('#modalroot').inner_text());A.screenshot(path=os.path.join(SAIDA,'compartilhar.png'));A.click('[data-a=crmesa]');W(A,900)
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');W(G,1800);G.locator('[data-a=crver]').first.click();W(G,900);m=lambda g:g.locator('#modalroot').inner_text()
    ok('chat vira botao e abre a criacao','Espada da Aurora' in m(G) and 'Criação de ana' in m(G) and 'Brilha ao amanhecer' in m(G),m(G));G.click('[data-a=crguarda]');W(G,900)
    c=E(G,"Object.values(CRIACOES).filter(h=>h.nome==='Espada da Aurora').map(h=>[h.id!=='esp1',h.origem.u,!h.compartilhada,!!TALENTOS_E_ITENS.I['hb_'+h.id],+h.ca])");ok('copia propria, usavel nas fichas',c==[[True,'ana',True,True,1]],c);ok('copia vai para a conta',E(G,"JSON.parse(localStorage.DB).registros.some(r=>r.user_id==='gm'&&r.kind==='hb'&&r.data.nome==='Espada da Aurora')"))
    abre=lambda g,u,i:(E(g,"location.hash='criacao/%s/%s'"%(u,i)),W(g,1000))
    abre(G,'ana','esp1');ok('quem ja tem nao duplica sem querer','Você já tem' in m(G),m(G));E(A,"CRIACOES.esp1.r='Agora queima.';CRIACOES.esp1.updatedAt=Date.now()+5;gravaCriacoes();enviaCriacao('esp1')");W(A);abre(G,'ana','esp1');ok('oferece a versao nova','Atualizar a minha cópia' in m(G));G.click('[data-v=at]');W(G);ok('atualiza a mesma copia',E(G,"Object.values(CRIACOES).filter(h=>h.nome==='Espada da Aurora').map(h=>h.r).join()")=='Agora queima.')
    abre(G,'ana','mon1');ok('nao abre o que nao foi compartilhado','não encontrada' in m(G),m(G))
    # o compartilhamento é um módulo: carrega e deixa as funções à mão dos testes
    for pg in (A,G): pg.evaluate("()=>modulo('compartilhar').then(m=>Object.assign(window,m))")
    E(A,"marcaCriacao('bg1',true);marcaCriacao('mon1',true)");W(A,900);abre(G,'ana','mon1');ok('monstro abre com a ficha','Lobo das Cinzas' in m(G) and 'CA' in m(G));G.screenshot(path=os.path.join(SAIDA,'criacao_mon.png'));G.click('[data-a=crguarda]');W(G)
    abre(G,'ana','bg1');G.click('[data-a=crguarda]');W(G,1200);ok('talento do antecedente vai junto',E(G,"(()=>{const b=Object.values(CRIACOES).find(h=>h.nome==='Ferreiro Rúnico'),t=Object.values(CRIACOES).find(h=>h.nome==='Pulso Firme');return !!b&&!!t&&b.tal==='hb_'+t.id&&t.id!=='tal1'})()"))
    E(A,"marcaCriacao('esp1',false)");W(A);abre(G,'ana','esp1');ok('parar de compartilhar fecha o link','não encontrada' in m(G));E(G,"fechaJanela();tipoNaOficina='mon';desenhaOficina()");W(G,300);ok('cartao mostra de quem e','de ana' in G.locator('#v-oficina').inner_text());G.screenshot(path=os.path.join(SAIDA,'oficina_mon.png'))
    # ---- dados estragados ou maldosos de outra pessoa
    ruim=E(G,"""(()=>{const X='%s',out=[],antes=JSON.stringify(Object.keys(CRIACOES));const suja=(o,n)=>{for(const k in o){const v=o[k];if(k==='tipo')continue;if(Array.isArray(v))o[k]=n%%3===0?X:n%%3===1?[X,null,5,{n:X,t:X,nv:X,max:X,dado:X,tipo:X}]:{a:X};else if(v&&typeof v==='object')o[k]=n%%2?X:Object.fromEntries(Object.keys(v).map(q=>[q,X]));else o[k]=X}return o};
     for(const t in TIPOS)for(let n=0;n<6;n++){try{const b=suja({...(t==='mon'?monstroVazio():{}),...criacaoNova(t),r:'',img:'',cor:'',dado:'',ef:{cond:[]},dados:{mon:{}}},n);b.tipo=t;b.__proto__x=X;const h=limpaCriacaoRecebida(b);if(!h)continue;const id='z'+t+n;CRIACOES[id]={...h,id,origem:{u:'x',i:'y',v:1,n:X}};try{abreJanela(verCriacaoHTML(h))}catch(e){out.push('ver '+t+n+' '+e.message)}if(document.querySelector('img[onerror]'))out.push('INJ ver '+t+n);registraCriacoes();tipoNaOficina=t;try{desenhaOficina()}catch(e){out.push('lista '+t+n+' '+e.message)}if(document.querySelector('img[onerror]'))out.push('INJ lista '+t+n);try{act[t==='mon'?'monver':'hbedit']({dataset:{id}})}catch(e){out.push('abre '+t+n+' '+e.message)}if(document.querySelector('img[onerror]'))out.push('INJ abre '+t+n);delete CRIACOES[id]}catch(e){out.push('geral '+t+n+' '+e.message)}}fechaJanela();registraCriacoes();desenhaOficina();return out})()"""%PAL)
    ok('dados maldosos nao injetam nada',not [x for x in ruim if x.startswith('INJ')] and not G.evaluate('()=>window.__x'),ruim);ok('dados quebrados nao derrubam a Oficina',not [x for x in ruim if x.startswith(('lista','geral','ver'))],ruim)
    ok('link torto nao quebra',(abre(G,'a%27b','%E0%A4%A'),True)[1]);E(G,"fechaJanela()")
    # ---- artes de token
    E(G,"location.hash='sessao';abaDaSessao='mapa';desenhaMesa()");W(G,1200);E(G,"act.mptoknovo()");W(G,400);G.locator('#tk-gen summary').click();W(G,1500);ok('miniaturas desenhadas',G.locator('#tk-gl img[src^="data:image/"]').count()>=150 and G.locator('#tk-gl img[data-tka]').count()==0,G.locator('#tk-gl img[data-tka]').count());G.locator('#tk-gen').scroll_into_view_if_needed();G.screenshot(path=os.path.join(SAIDA,'tokens.png'))
    G.fill('#tk-gq','dragao');W(G,200);G.locator('#tk-gl .tkg:not([hidden]) [data-a=tkgcria]').first.click();W(G,900);ok('token entra no mapa com a arte',E(G,"[...MAPA.toks.values()].some(t=>t.nome==='Dragão'&&(MAPA.imgs[t.id]||'').length>9000)"),E(G,"[...MAPA.toks.values()].map(t=>[t.nome,(MAPA.imgs[t.id]||'').length])"))
    ok('monstros: nome, cor e tipo',E(G,"new Set(['Lobo','Dragão Vermelho Adulto','Dragão Azul Adulto','Balor'].map(n=>arteDoMonstro({nome:n,tipoM:n==='Balor'?'Corruptor':'Dragão'}))).size")==4)
    E(G,"act.tkarte({dataset:{v:'tG'}})");W(G,1200);G.fill('#tk-gq','goblin');W(G,200);G.locator('#tk-gl .tkg:not([hidden]) [data-a=tkarteg]').first.click();W(G,700);ok('trocar a arte de um token do mapa',len(E(G,"MAPA.imgs.tG||''"))>9000)
    # ---- aura de paladino com ficha privada
    E(A,"fechaJanela();abaDaSessao='mapa';location.hash='sessao';desenhaMesa()");W(A,1500)
    E(A,"(()=>{const f=minhaFicha();f.classes=[{c:'paladino',n:10,sk:''}];f.attr.car=18;salvaFicha(f);const m=membrosDaMesa.find(x=>x.user_id==='ana');m.privada=true;publicaAuras()})()");W(A,900);au=E(G,"(MAPA.toks.get('tA').dados||{}).aup");ok('aura vai no token sem a ficha',au and au[0]['sv']>=4 and au[0]['r']==3,au)
    r=E(G,"""(()=>{const t=MAPA.toks.get('tA'),b=MAPA.toks.get('tO');const m=membrosDaMesa.find(x=>x.user_id==='ana'),fi=m.ficha;m.ficha=null;m.privada=true;delete fichasEmCache.ana;b.x=t.x+tamanhoDaCelula();b.y=t.y;b.dono='outro';const v=auraSalvaguardaBonus(b).v,i=[aurasDoToken(t).length,infoDoToken(t).pv,infoDoToken(t).nome];m.ficha=fi;delete fichasEmCache.ana;return[v,...i]})()""");ok('colega soma a aura sem ver a ficha',r[0]>=4 and r[2] is None,r)
    E(A,"(()=>{membrosDaMesa.find(x=>x.user_id==='ana').privada=false;publicaAuras()})()");W(A,600);ok('abriu a ficha: some do token',not E(G,"(MAPA.toks.get('tA').dados||{}).aup"))
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
