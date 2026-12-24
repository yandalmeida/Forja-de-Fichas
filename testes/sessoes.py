"""Lista de sessões: entrar, trocar de mesa, voltar e convite por link. Uso: python testes/sessoes.py"""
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
    db['sessoes']+=[{'id':'ABC234','nome':'Campanha da Glu','mestre':'ana','tema':None,'tema_v':0,'criada':'2026-12-02'},{'id':'XYZ999','nome':'Mesa alheia','mestre':'beto','tema':None,'tema_v':0,'criada':'2026-12-03'}]
    db['sessao_membros']+=[{'user_id':'ana','nick':'ana','ficha_id':None,'sessao':'ABC234'}]
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    P=novo('ana');P.goto('http://forja.test/?u=ana');P.wait_for_timeout(1500);W=lambda n=900:P.wait_for_timeout(n);E=lambda x:P.evaluate('s=>window.__ev(s)',x)
    L=P.locator('#v-sessoes');nomes=lambda:L.locator('.sesit b').all_inner_texts()
    ok('ja esta conectada na mesa',E("SESSAO&&SESSAO.id")=='S');P.click('.atalhos a[href="#sessoes"]');W(1200)
    ok('sessoes abre a lista, nao a mesa',L.is_visible() and not P.locator('#v-sessao').is_visible());ok('so as mesas dela, a aberta primeiro',nomes()==['Mesa','Campanha da Glu'],nomes())
    ok('mostra personagem e papel','Lia' in L.inner_text() and 'Você é o mestre' in L.inner_text(),L.inner_text());ok('continua na mesa enquanto ve a lista',E("SESSAO&&SESSAO.id")=='S')
    P.fill('#ses-n','Nome pela metade');E("mesaListaPuxa()");W();ok('lista atualiza sem apagar o que foi digitado',P.input_value('#ses-n')=='Nome pela metade')
    P.screenshot(path=os.path.join(SAIDA,'sessoes.png'));P.set_viewport_size({'width':390,'height':844});W(300);P.screenshot(path=os.path.join(SAIDA,'sessoes_cel.png'));ok('cabe no celular',E("document.documentElement.scrollWidth<=innerWidth"));P.set_viewport_size({'width':1400,'height':900})
    P.click('.sesib[data-v=S]');W();ok('voltar a mesa aberta',P.locator('#v-sessao').is_visible() and E("SESSAO.id")=='S');P.click('#v-sessao a[href="#sessoes"]');W();ok('a seta da mesa volta para a lista',L.is_visible())
    P.click('.sesib[data-v=ABC234]');W(1500);ok('troca direto para outra mesa',P.locator('#v-sessao').is_visible() and E("SESSAO.id")=='ABC234' and E("SESSAO.souMestre"),E("SESSAO&&SESSAO.id"));P.go_back();W();ok('voltar do navegador mostra a lista',L.is_visible())
    E("location.hash='sessao';1");W();P.locator('[data-a=sessair]').first.click();W(1200);ok('sair leva para a lista',L.is_visible() and E("SESSAO")is None and len(nomes())==2,nomes())
    P.goto('http://forja.test/?u=ana#sessao/xyz999');W(1500);ok('convite abre com o codigo preenchido',P.input_value('#ses-c')=='XYZ999');ok('campo de codigo unico',P.locator('#ses-c').count()==1)
    P.reload();W(300);E("location.hash='sessao';1");W();ok('sem mesa aberta, o endereco antigo mostra a lista',P.locator('#v-sessao #sesLst').is_visible() and P.locator('#ses-c').count()==1)
    # ---- mesa com mestre, Ana e Beto: ficha privada e regras
    def painel(u,h='sessoes'):
        g=novo(u);g.goto('http://forja.test/?u=%s#%s'%(u,h));g.wait_for_timeout(1500);return g
    E2=lambda g,x:g.evaluate('s=>window.__ev(s)',x);P.close()
    G=painel('gm');G.fill('#ses-n','Mesa de sexta');G.click('[data-a=sescriar]');G.wait_for_timeout(300);G.screenshot(path=os.path.join(SAIDA,'regras_criar.png'))
    ok('criar pede as regras',G.locator('#rg-sis').count()==1 and G.locator('#rg-prog').count()==1);G.select_option('#rg-prog','xp');G.select_option('#rg-pv','rolar');G.select_option('#rg-atr','compra');G.select_option('#rg-nv','3');G.select_option('#rg-hb','nao');G.fill('#rg-txt','Poção <b>bônus</b>');G.click('[data-a=rgcria]');G.wait_for_timeout(1800)
    sid=E2(G,"SESSAO&&SESSAO.id");t=G.locator('#sesRg').inner_text();ok('mesa criada com as regras',sid and 'Por XP, a partir do 3' in t and 'Compra de pontos' in t and 'Poção <b>bônus</b>' in t,t)
    def entra(u,f,pv):
        g=painel(u);g.fill('#ses-c',sid)
        if f:g.select_option('#ses-f',f)
        if not pv:g.check('#ses-pv')
        g.locator('[data-a=sesentrar]').click();g.wait_for_timeout(1800);return g
    A=entra('ana','fA',True);B=entra('beto','',False);E2(G,"puxaMembros()");G.wait_for_timeout(700)
    mesa=lambda g:g.locator('#sesMesa').inner_text()
    ok('privada e o padrao de quem entra',E2(A,"membrosDaMesa.find(m=>m.user_id==='ana').privada")is True and E2(B,"membrosDaMesa.find(m=>m.user_id==='beto').privada")is False);ok('privada: mestre ve',E2(G,"!!membrosDaMesa.find(m=>m.user_id==='ana').ficha") and 'Ver ficha' in mesa(G),mesa(G));ok('privada: colega ve so o nome',not E2(B,"!!membrosDaMesa.find(m=>m.user_id==='ana').ficha") and 'Lia' in mesa(B) and 'Ficha privada' in mesa(B) and 'Ver ficha' not in mesa(B),mesa(B));ok('privada: a dona ve a propria','só você e o mestre veem' in mesa(A),mesa(A))
    B.evaluate("()=>{window.__pv=0;const c=new BroadcastChannel('rt');c.onmessage=e=>{if(e.data.event==='pvf')window.__pv++}}");E2(A,"MAPA.rt=true;MAPA.ch=MAPA.ch||SUPABASE.channel('x');salvaFicha(fichas.fA)");A.wait_for_timeout(1500);ok('PV da privada nao vai para os colegas',B.evaluate('()=>window.__pv')==0)
    E2(A,"mudaFicha(f=>{f.pv.atual=11})") if E2(A,"!!fichaAberta()") else E2(A,"(()=>{const f=fichas.fA;f.pv.atual=11;salvaFicha(f)})()");A.wait_for_timeout(2500);ok('mestre ve os PV da privada na hora',E2(G,"+membrosDaMesa.find(m=>m.user_id==='ana').ficha.pv.atual")==11 and 'PV 11/' in mesa(G),mesa(G));ok('colega segue sem a ficha',not E2(B,"!!membrosDaMesa.find(m=>m.user_id==='ana').ficha"))
    A.click('[data-a=sespriv]');A.wait_for_timeout(700);E2(B,"puxaMembros()");B.wait_for_timeout(700);ok('abrir de novo: colega volta a ver','Ver ficha' in mesa(B),mesa(B));A.click('[data-a=sespriv]');A.wait_for_timeout(500)
    ok('avisos de ficha fora da regra so para o mestre e a dona','nível 5, a mesa está no 3' in mesa(G) and 'a mesa está no' not in mesa(B),mesa(G))
    G.click('[data-a=rgxp]');G.fill('#rgx-v','12000');G.click('[data-a=rgxpok]');G.wait_for_timeout(900);E2(A,"mesaTemaMarca()");A.wait_for_timeout(700)
    ok('XP dividido entre os jogadores',E2(G,"xpDe('ana')")==6900 and E2(G,"xpDe('beto')")==6900,E2(G,"SESSAO.tema"));ok('jogadora recebe o aviso','6.000 XP' in E2(A,"$('#sesAv').textContent") and 'nível 5' in E2(A,"$('#sesAv').textContent"),E2(A,"$('#sesAv').textContent"))
    G.screenshot(path=os.path.join(SAIDA,'regras_mesa.png'),full_page=True);E2(G,"gravaRegras({xp:{ana:14000}})");G.wait_for_timeout(500);E2(A,"mesaTemaMarca()");A.wait_for_timeout(500);E2(A,"abreFicha('fA')");A.wait_for_timeout(500);ok('ficha mostra o nivel liberado','Subir para o nível 6' in A.locator('#v-ficha').inner_text());E2(A,"act.lvl()");ok('PV ao subir segue a mesa',E2(A,"subidaDeNivel.hp")=='rolar');E2(A,"fechaJanela()")
    B.locator('[data-a=rgficha]').click();B.wait_for_timeout(500);ok('personagem ja nasce com as regras',E2(B,"[rascunho.sis,rascunho.nivel,rascunho.metodo,rascunho.mesa].join()")=='2024,3,compra,'+sid,E2(B,"[rascunho.sis,rascunho.nivel,rascunho.metodo,rascunho.mesa].join()"))
    E2(G,"act.mesaperso()");G.wait_for_timeout(200);E2(G,"act.mtsalva()");G.wait_for_timeout(900);ok('mudar a cor nao apaga regras nem XP',E2(G,"SESSAO.tema.rg.prog==='xp'&&SESSAO.tema.xp.ana===14000"))
    E2(G,"act.rgedita()");G.select_option('#rg-prog','marcos');G.click('[data-a=rgsalva]');G.wait_for_timeout(900);nv=G.locator('[data-a=rgnivel]');nv.click();nv.click();G.wait_for_timeout(900);ok('marcos: mestre libera o nivel',E2(G,"nivelLiberado('ana')")==4 and 'por marcos' in G.locator('#sesRg').inner_text(),G.locator('#sesRg').inner_text())
    G.set_viewport_size({'width':390,'height':844});G.wait_for_timeout(300);ok('mesa cabe no celular',E2(G,"document.documentElement.scrollWidth<=innerWidth"));G.screenshot(path=os.path.join(SAIDA,'regras_cel.png'))
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
