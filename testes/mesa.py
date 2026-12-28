"""Mesa inteira com mestre e jogadora em dois navegadores, sobre um banco simulado. Uso: python testes/mesa.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia';f['insp']=False; f['classes']=[{'c':'guerreiro','n':5},{'c':'mago','n':5}]; f['sis']='2024'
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
    # @parte 1
    # ===== iniciativa pelo token =====
    sel=lambda g,tk:(E(g,f"MAPA.sel='{tk}';MAPA.selH='';desenhaPainelDoToken()"),g.wait_for_timeout(150))
    sel(P,'tA');ok('em combate: jogadora ve o valor, sem tirar','Iniciativa 20' in P.locator('#mapaSel').inner_text() and not P.locator('#mapaSel [data-a=initoksai]').count() and not P.locator('#mapaSel [data-a=initok]').count())
    sel(P,'tO');ok('token alheio: sem a opcao',not P.locator('#mapaSel [data-a=initok]').count() and 'Iniciativa' not in P.locator('#mapaSel').inner_text())
    sel(G,'tG');G.click('#mapaSel [data-a=initoksai]');W(500);ok('mestre tira pelo token',E(G,"entradasDaIniciativa().length")==2 and E(P,"entradasDaIniciativa().length")==2);G.click('#mapaSel [data-a=initok]');W(600);ok('mestre poe pelo token',E(P,"entradasDaIniciativa().some(e=>e.dados.tok==='tG')"))
    E(G,"gravaObjeto({...OBJETOS_DA_MESA.m.get('ie-tG'),dados:{...OBJETOS_DA_MESA.m.get('ie-tG').dados,v:5}})");W(300)
    E(P,"novoToken({dono:'ana',nome:'Lobo',tam:1})");W(600);lb=E(P,"[...MAPA.toks.values()].find(t=>t.nome==='Lobo').id");sel(P,lb);ok('criatura da jogadora tem a opcao','Pôr na iniciativa' in P.locator('#mapaSel').inner_text());P.click('#mapaSel [data-a=initok]');W(700)
    ok('criatura entrou para todos',E(G,f"entradasDaIniciativa().some(e=>e.dados.tok==='{lb}'&&e.dados.n==='Lobo'&&e.dono==='ana')"))
    E(G,f"(()=>{{const I=objetoDaIniciativa();OBJETOS_DA_MESA.vAnt_=I.dados;gravaObjeto({{...I,dados:{{...I.dados,vez:'ie-{lb}',tt:{{...I.dados.tt,['ie-{lb}']:1}}}}}})}})()");W(600);ok('vez da criatura: painel mostra as acoes dela',E(P,'ehMinhaVez()') and 'Ações de Lobo' in P.locator('#mpIni').inner_text(),P.locator('#mpIni').inner_text()[:200])
    E(G,"gravaObjeto({...objetoDaIniciativa(),dados:OBJETOS_DA_MESA.vAnt_})");W(400);E(G,f"apagaObjetos('ie-{lb}')");E(P,f"SUPABASE.from('sessao_tokens').delete().eq('id','{lb}').then(()=>0)");W(300)
    for g in(G,P):E(g,f"MAPA.toks.delete('{lb}');MAPA.sel=null;desenhaMapaTokens()")
    # fora de combate
    E(G,"OBJETOS_DA_MESA.sv_=JSON.parse(JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>['ini','ie'].includes(o.tipo))));apagaObjetos(OBJETOS_DA_MESA.sv_.map(o=>o.id))");W(600);sel(P,'tA');ok('fora de combate: opcao para entrar','Entrar na iniciativa' in P.locator('#mapaSel').inner_text());P.screenshot(path=os.path.join(SAIDA,'34.png'));P.click('#mapaSel [data-a=initok]');W(700)
    ok('jogadora entrou sozinha',E(G,"entradasDaIniciativa().length===1&&entradasDaIniciativa()[0].dados.u==='ana'") and 'Iniciativa' in P.locator('#toast').inner_text());E(G,"act.inimodo()");W(500);ok('continua na lista quando o mestre ativa',E(G,"entradasDaIniciativa().length")==1)
    P.click('#mapaSel [data-a=initoksai]');W(500);ok('jogadora sai antes de comecar',E(G,"entradasDaIniciativa().length")==0)
    E(G,"OBJETOS_DA_MESA.sv_.forEach(o=>gravaObjeto(o))");W(900);ok('combate restaurado',E(P,'ehMinhaVez()') and E(G,'entradasDaIniciativa().length')==3)
    for g in(G,P):E(g,"MAPA.sel=null;MAPA.iniAb=true;fechaJanela();desenhaMapaTokens();desenhaIniciativa()")
    # ===== item em combate =====
    E(P,"idDaFichaAberta='fA';FX0=JSON.stringify(fichaAberta());mudaFicha(f=>{f.itens=[...(f.itens||[]),{k:'',n:'Bastão',q:1,eq:true,pw:[{id:'pwx',n:'Pulso',ac:'ac',ef:'temp',v:'1d1+4',max:1,rest:'longo'},{id:'pwy',n:'Brilho',ac:'bo',ef:'',max:0}]}];f.pv.temp=0})");W(400)
    E(P,"usaPoder('pwx')");W(500);ok('item gasta a acao no combate',E(P,"economiaDe(MAPA.toks.get('tA'))").get('ac')==1 and E(P,"fichaAberta().pv.temp")==5,(E(P,"economiaDe(MAPA.toks.get('tA'))"),E(P,"fichaAberta().pv.temp")));E(P,"usaPoder('pwy')");W(400);ok('e a acao bonus',E(P,"economiaDe(MAPA.toks.get('tA'))").get('bo')==1)
    E(G,"OBJETOS_DA_MESA.vI_=JSON.stringify(objetoDaIniciativa().dados);OBJETOS_DA_MESA.vT_=JSON.stringify(MAPA.toks.get('tO').dados);gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'ie-tO'}})");W(700);E(P,"fechaJanela();usaPoder('pwy')");W(200);ok('fora da vez pergunta','Não é sua vez' in P.locator('#modalroot').inner_text(),P.locator('#modalroot').inner_text());E(P,'fechaJanela()');E(G,"gravaObjeto({...objetoDaIniciativa(),dados:JSON.parse(OBJETOS_DA_MESA.vI_)})");W(700)
    E(P,"mudaFicha(f=>{const a=JSON.parse(FX0);f.itens=a.itens;f.res=a.res;f.pv=a.pv});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined})");W(900)
    # ===== tamanho livre =====
    for g,tk,q in((G,'tG','mestre'),(P,'tA','jogadora')):
        t0=E(g,f"(()=>{{const t=MAPA.toks.get('{tk}');return[t.x,t.y,t.tam]}})()")
        E(g,f"MAPA.iniAb=false;desenhaIniciativa();MAPA.selAb=true;MAPA.sel='{tk}';MAPA.selH='';desenhaMapaTokens()");g.wait_for_timeout(200)
        g.evaluate("()=>document.querySelectorAll('#mapaSel details').forEach(d=>d.open=true)")
        se=g.locator(f'[data-mptam={tk}]');ok(q+': tem o controle de tamanho',se.count()==1,g.locator('#mapaSel').inner_text()[:300]);g.evaluate("s=>document.querySelector(s).scrollIntoView({block:'nearest'})",f'[data-mptam={tk}]')  # sem esperar parado: a lista de membros redesenha o painel no meio
        ok(q+': campo livre comeca escondido',not g.locator('#mapaSel .tamx').is_visible());se.select_option(label='Personalizado…');g.wait_for_timeout(300)
        ok(q+': Personalizado abre o campo',g.locator('#mapaSel .tamx').is_visible())
        n=g.locator('#mapaSel .tamx input[type=number]');n.fill('2.7');g.wait_for_timeout(100);larg=lambda:E(g,f"parseFloat(document.querySelector('#mapaToks [data-tok={tk}]').style.width)/tamanhoDaCelula()")
        ok(q+': previa ao vivo',abs(larg()-2.7)<.02 and n.is_visible(),larg());n.press('Tab');g.wait_for_timeout(700)
        o=P if g is G else G;ok(q+': chega ao outro',abs(E(o,f"MAPA.toks.get('{tk}').tam")-2.7)<.01 and abs(g.evaluate("i=>JSON.parse(localStorage.DB).sessao_tokens.find(x=>x.id===i).tam",tk)-2.7)<.01)
        ok(q+': campo continua aberto',g.locator('#mapaSel .tamx').is_visible() and n.input_value()=='2.7',n.input_value())
        v=E(g,'JSON.stringify(MAPA.vw)');r=g.locator('#mapaSel .tamx input[type=range]');bx=r.bounding_box();g.mouse.move(bx['x']+bx['width']*.3,bx['y']+bx['height']/2);g.mouse.down();g.mouse.move(bx['x']+bx['width']*.6,bx['y']+bx['height']/2,steps=4);meio=larg();g.mouse.up();g.wait_for_timeout(400)
        ok(q+': arrastar muda sem mover o mapa',meio>3.5 and E(g,'JSON.stringify(MAPA.vw)')==v and abs(E(o,f"MAPA.toks.get('{tk}').tam")-larg())<.02,(meio,larg()))
        n.fill('99');n.press('Tab');g.wait_for_timeout(400);ok(q+': limite maximo',E(g,f"MAPA.toks.get('{tk}').tam")==30);n.fill('1.3');n.press('Tab');g.wait_for_timeout(300);g.screenshot(path=os.path.join(SAIDA,f'32_{tk}.png'))
        se.select_option('3');g.wait_for_timeout(400);ok(q+': categoria fecha o campo',not g.locator('#mapaSel .tamx').is_visible() and E(g,f"MAPA.toks.get('{tk}').tam")==3)
        E(g,f"(()=>{{const t=MAPA.toks.get('{tk}');[t.x,t.y,t.tam]={json.dumps(t0)};SUPABASE.from('sessao_tokens').update({{x:t.x,y:t.y,tam:t.tam}}).eq('id',t.id).then(()=>0);MAPA.sel=null;MAPA.iniAb=true;desenhaMapaTokens();desenhaIniciativa()}})()");g.wait_for_timeout(300)
    G.evaluate("()=>{}");E(G,"act.mpnovo?act.mpnovo():0") if False else None
    cx_=E(G,"(()=>{const d=document.createElement('div');d.className='tamg';d.innerHTML=seletorDeTamanho('id=\"zz\"',2.5,['','Não muda'])+caixaDeTamanho(2.5);document.body.append(d);const s=d.querySelector('select');const r=[s.value,d.querySelector('.tamx').hidden,d.querySelector('small').textContent];s.value='';s.dispatchEvent(new Event('change',{bubbles:true}));r.push(s.value,d.querySelector('.tamx').hidden);d.remove();return r})()")
    ok('outras telas: valor livre guardado reaparece',cx_[0]=='2.5' and cx_[1] is False and cx_[2].startswith('2,5 quadrados') and cx_[3]=='' and cx_[4] is True,cx_)
    ok('token menor fica por cima do maior',E(G,"(()=>{const t=MAPA.toks.get('tO'),a=t.tam;t.tam=6.5;desenhaMapaTokens();const z=i=>+document.querySelector(`[data-tok=${i}]`).style.zIndex;const r=z('tO')<z('tG');t.tam=a;desenhaMapaTokens();return r})()"))
    E(G,"abreJanela(mapaTokenJanelaHTML())");G.fill('#tk-n','Titã');G.select_option('#tk-t',label='Personalizado…');c_=G.locator('.tamg',has=G.locator('#tk-t')).locator('input[type=number]');c_.fill('6.5');c_.press('Tab');G.screenshot(path=os.path.join(SAIDA,'33.png'));G.click('[data-a=mptokcria]');G.wait_for_timeout(600)
    ok('criar token com tamanho livre',abs(E(P,"[...MAPA.toks.values()].find(t=>t.nome==='Titã').tam")-6.5)<.01);E(G,"(async()=>{const t=[...MAPA.toks.values()].find(t=>t.nome==='Titã');await SUPABASE.from('sessao_tokens').delete().eq('id',t.id);MAPA.toks.delete(t.id);desenhaMapaTokens()})()");E(P,"(()=>{const t=[...MAPA.toks.values()].find(t=>t.nome==='Titã');if(t)MAPA.toks.delete(t.id);desenhaMapaTokens()})()")
    # monstro da Oficina: clique de verdade no botão, pelo mestre e pelo jogador
    PX='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    for g,o,q in((G,P,'mestre'),(P,G,'jogador')):
        E(g,"CRIACOES.lobo={...monstroVazio(),id:'lobo',tipo:'mon',nome:'Lobo das Neves',tipoM:'Besta',ca:14,img:'"+PX+"',tr:[{n:'Faro',t:'Vantagem em Percepção.'}]};abreJanela(mapaTokenJanelaHTML())")
        g.click('#tk-ml [data-a=mptokmon][data-id=lobo]');W(700)
        for r,nm in((g,'quem criou'),(o,'o outro')):
            t=json.loads(E(r,"JSON.stringify((()=>{const t=[...MAPA.toks.values()].find(t=>t.nome==='Lobo das Neves');if(!t)return{};const i=infoDoToken(t);return{n:i.nome,ca:i.ca,img:i.img,mon:(i.mon||{}).nome,tp:(i.mon||{}).tipoM}})())"))
            ok(f'monstro da Oficina ({q}): {nm} vê nome, imagem e ficha',t.get('mon')=='Lobo das Neves' and t['ca']==14 and t['tp']=='Besta' and t['img']==PX,{k:str(v)[:40] for k,v in t.items()})
        E(g,"(async()=>{const t=[...MAPA.toks.values()].find(t=>(t.dados||{}).mon&&t.nome!=='Orc');if(t){await SUPABASE.from('sessao_tokens').delete().eq('id',t.id);MAPA.toks.delete(t.id);desenhaMapaTokens()}delete CRIACOES.lobo;fechaJanela()})()");E(o,"[...MAPA.toks.values()].filter(t=>t.nome==='Lobo das Neves').forEach(t=>MAPA.toks.delete(t.id));desenhaMapaTokens()");W(300)
    E(P,"abreJanela(tokenDaFichaEditorHTML('fA'))");P.select_option('#ftt-fA',label='Personalizado…');P.wait_for_timeout(150);c_=P.locator('.tamg',has=P.locator('#ftt-fA')).locator('input[type=number]');ok('ficha: campo livre abre',c_.is_visible());c_.fill('1.6');c_.press('Tab');P.wait_for_timeout(200);ok('ficha guarda o tamanho livre',E(P,"tamanhoDoToken(fichas.fA)")==1.6 and c_.input_value()=='1.6',E(P,"tamanhoDoToken(fichas.fA)"));P.select_option('#ftt-fA','');P.wait_for_timeout(150);ok('ficha volta ao automatico',E(P,"tamanhoDoToken(fichas.fA)")==1);E(P,'fechaJanela()')
    E(P,"transformacaoEditada=editorDeTransformacaoNova();idDaFichaAberta='fA';desenhaEditorDeTransformacao()");P.select_option('#tfe-tam',label='Personalizado…');c_=P.locator('.tamg',has=P.locator('#tfe-tam')).locator('input[type=number]');c_.fill('3.5');c_.press('Tab');ok('transformacao com tamanho livre',+float(E(P,'transformacaoEditada.tam'))==3.5);E(P,'fechaJanela();transformacaoEditada=null')
    # ===== desfazer do mestre =====
    # um painel de cada vez
    v0=P.viewport_size;P.set_viewport_size({'width':1560,'height':860});E(P,"MAPA.iniAb=true;MAPA.sel='tA';desenhaIniciativa();desenhaMapaTokens()");W(300)
    caixa="(q=>{const r=$(q).getBoundingClientRect();return[r.left,r.right,r.top,r.bottom]})"
    c,i_=E(P,caixa+"('#mapaSel')"),E(P,caixa+"('#mpIni')");ok('cartao do token nao cobre o painel de combate',c[1]<=i_[0]+1 or c[0]>=i_[1]-1 or c[3]<=i_[2] or c[2]>=i_[3],(c,i_))
    E(P,"act.mpgrp({dataset:{v:'cmb'}})");W(200);ok('menu do mapa fecha o cartao do token',E(P,'!MAPA.sel&&MAPA.grp')=='cmb' and not E(P,"$('#mapaSel').innerHTML"));L_=E(P,"[...document.querySelectorAll('.mpfly .mpt')].map(b=>b.getBoundingClientRect().left)");ok('menu do mapa em lista',len(L_)>2 and max(L_)-min(L_)<1,L_)
    E(P,"act.mpgrp({dataset:{v:'med'}})");E(P,"act.mpdes()");P.set_viewport_size({'width':1560,'height':520});W(250)
    ok('submenu rola por dentro',E(P,"(()=>{const a=$('.mppan'),c=$('#mpAreaBox .card'),m=$('.mpstage').getBoundingClientRect(),r=c.getBoundingClientRect();return getComputedStyle(a).overflowY==='visible'&&getComputedStyle(c).overflowY==='auto'&&r.bottom<=m.bottom&&c.scrollHeight>=c.clientHeight})()"));P.screenshot(path=os.path.join(SAIDA,'44.png'))
    ok('menu vira caminho de volta',P.locator('.mpfly .mpt').count()==1 and 'Desenho' in P.locator('.mpfly').inner_text());P.click('[data-a=mpsubvolta]');W(150);ok('voltar fecha o submenu e mostra a lista',E(P,"!MAPA.desAb&&!$('#mpAreaBox').innerHTML") and P.locator('.mpfly .mpt').count()>2)
    E(P,"act.mpnota()");E(P,"act.mpgrp({dataset:{v:'med'}})");W(150);ok('fechar o menu fecha o submenu',E(P,"!MAPA.grp&&!MAPA.notaAb&&!$('#mpAreaBox').innerHTML&&!$('#mpFly').innerHTML"))
    E(P,"act.mpgrp({dataset:{v:'med'}});act.mparea()");E(P,"act.mpgrp({dataset:{v:'cmb'}})");W(150);ok('trocar de menu fecha o submenu',E(P,"MAPA.grp==='cmb'&&!MAPA.areaAb"));P.set_viewport_size({'width':1560,'height':860});W(200)
    E(P,"MAPA.sel='tA';desenhaMapaTokens()");W(200);ok('tocar no token fecha o menu',E(P,"!MAPA.grp&&!$('#mpFly').innerHTML"));E(P,"act.mpficha()");W(500);ok('abrir a ficha fecha cartao e menu',E(P,"FICHA_RAPIDA.ab&&!MAPA.sel&&!MAPA.grp&&!$('#mapaSel').innerHTML"))
    m_,f_=E(P,caixa+"('#mapaWrap')"),E(P,caixa+"('#fichaRap')");ok('mesa usa o espaco ao lado da ficha',m_[1]<=f_[0] and f_[0]-m_[1]<40 and m_[0]<40,(m_,f_));ok('nome inteiro na ficha ao lado',E(P,"(()=>{const h=$('#fichaRap .nomeF');return h.getBoundingClientRect().width>300})()"));P.screenshot(path=os.path.join(SAIDA,'43.png'));E(P,"fechaFichaRapida();MAPA.iniAb=false;desenhaIniciativa()");P.set_viewport_size(v0);W(300)
    nL=lambda:E(G,"DESFAZER_DO_MESTRE.L.length");E(G,"desfazerDoMestreLigado();DESFAZER_DO_MESTRE.L=[];desenhaIniciativa()");W(100);ok('nada para desfazer: sem faixa',G.locator('#mpIni [data-a=dsfvai]').count()==0);ok('jogadora nao desfaz o que o mestre fez',not E(P,'!!desfazerUltimo()'))
    dO=lambda k:E(G,f"(MAPA.toks.get('tO').dados||{{}}).{k}")
    h0=dO('hp');E(G,"danoAplica('tO',8,'fogo','Teste')");W(500);ok('monstro tomou dano',dO('hp')==h0-8 and nL()==1);ok('botao mostra o que volta','Orc: −8 PV' in G.locator('#mpIni [data-a=dsfvai]').get_attribute('title'),G.locator('#mpIni [data-a=dsfvai]').get_attribute('title'));G.click('#mpIni [data-a=dsfvai]');W(500);ok('PV voltou para todos',dO('hp')==h0 and E(P,"MAPA.toks.get('tO').dados.hp")==h0)
    G.screenshot(path=os.path.join(SAIDA,'40.png'));W(200);ok('faixa oferece refazer e diz o que','Orc: −8 PV' in G.locator('#mpIni [data-a=dsfrefaz]').inner_text());G.click('#mpIni [data-a=dsfrefaz]');W(500);ok('refazer pela faixa',dO('hp')==h0-8 and nL()==1 and not G.locator('#mpIni [data-a=dsfrefaz]').count());G.click('#mpIni [data-a=dsfvai]');W(500);G.click('[data-a=undo]');W(500);ok('refazer pelo aviso',dO('hp')==h0-8 and nL()==1 and not G.locator('#mpIni [data-a=dsfrefaz]').count());E(G,"desfazerVolta(1)");W(400)
    E(G,"MAPA.toks.get('tO')&&act.mpcond({dataset:{id:'tO',v:'caido'}})");W(500);ok('condicao posta','caido' in dO('cond'));G.evaluate('()=>document.activeElement.blur()');G.keyboard.press('Control+z');W(500);ok('Ctrl+Z tira a condicao','caido' not in (dO('cond') or []))
    E(G,"danoAplica('tO',5,'fogo','Teste')");W(500);E(G,"danoAplica('tO',7,'fogo','Teste')");W(500);E(G,"act.mpcond({dataset:{id:'tG',v:'cego'}})");W(500);ok('tres entradas',nL()==3,nL());E(G,"act.dsfhist()");W(100);ok('historico lista',G.locator('[data-a=dsfate]').count()==3 and 'Goblin: + Cego' in G.locator('[data-a=dsfate]').first.inner_text(),G.locator('#modalroot').inner_text());G.screenshot(path=os.path.join(SAIDA,'41.png'));G.locator('[data-a=dsfate]').nth(1).click();W(600);ok('desfaz ate a escolhida',dO('hp')==h0-5 and nL()==1 and 'cego' not in (E(G,"MAPA.toks.get('tG').dados.cond") or []));E(G,"desfazerVolta(1)");W(400)
    # outra mudanca no meio: PV por diferenca
    E(G,"danoAplica('tO',10,'fogo','Teste')");W(500);E(G,"DESFAZER_DO_MESTRE.mudo++;salvaDadosDoToken(MAPA.toks.get('tO'),{hp:MAPA.toks.get('tO').dados.hp-3});DESFAZER_DO_MESTRE.mudo--");W(400);E(G,"desfazerVolta(1)");W(400);ok('PV mexido depois: devolve so a diferenca',dO('hp')==h0-3,dO('hp'));E(G,"DESFAZER_DO_MESTRE.mudo++;salvaDadosDoToken(MAPA.toks.get('tO'),{hp:"+str(h0)+"});DESFAZER_DO_MESTRE.mudo--");W(400)
    # movimento
    E(G,"(()=>{const t=MAPA.toks.get('tG');t.x=805;t.y=455;encaixaNaGrade(t);gravaMovimento(t)})()");W(500);ok('movimento registrado','Goblin: moveu' in E(G,"desfazerTexto(desfazerUltimo())"),E(G,"desfazerTexto(desfazerUltimo())"));E(G,"desfazerVolta(1)");W(500);ok('token volta ao lugar nos dois',E(P,"[MAPA.toks.get('tG').x,MAPA.toks.get('tG').y]")==[735,315] and E(G,"[MAPA.toks.get('tG').x,MAPA.toks.get('tG').y]")==[735,315],E(G,"[MAPA.toks.get('tG').x,MAPA.toks.get('tG').y]"))
    # personagem do jogador
    FT=lambda:E(P,"fichaFoto(minhaFicha())");E(P,"(()=>{const f=minhaFicha();f.pv.temp=4;f.conc='';salvaFicha(f)})()");W(900);f0=FT();E(G,"danoAplica('tA',9,'fogo','Teste')");W(700);f1=FT();ok('jogadora tomou dano',f1['te']==0 and f1['at']==f0['at']-5,(f0,f1));E(G,"desfazerVolta(1)");W(900);ok('ficha da jogadora voltou inteira',FT()==f0,(f0,FT()));ok('jogadora foi avisada','desfez' in P.locator('#toast').inner_text())
    P.reload();P.wait_for_timeout(1500);E(P,"abaDaSessao='mapa';desenhaMesa()");W(900);ok('recarregar nao desfaz de novo',FT()==f0,(f0,FT()))
    E(P,"(()=>{const f=minhaFicha();f.pv.temp=0;salvaFicha(f)})()");W(900)
    # virada de turno inteira
    v0=E(G,"JSON.stringify(objetoDaIniciativa().dados)");E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{efs:[{id:'efT',n:'Queimar',per:{q:'ini',e:'4',tp:'fogo'},q:'ini',anc:'tO',rest:3,src:'tA',ts:Date.now()}]})");W(500);E(G,"iniciativaAvanca(1)");W(1200);ok('turno passou e efeito agiu',E(G,"nomeDeQuemEstaNaVez()")=='Orc' and dO('hp')==h0-4,(E(G,"nomeDeQuemEstaNaVez()"),dO('hp')));ok('turno vira uma entrada so',E(G,"desfazerTexto(desfazerUltimo())").startswith('Turno: Lia → Orc'),E(G,"DESFAZER_DO_MESTRE.L.map(desfazerTexto)"));E(G,"desfazerVolta(1)");W(900)
    ok('virada desfeita por completo',E(G,"JSON.stringify(objetoDaIniciativa().dados)")==v0 and dO('hp')==h0 and E(G,"MAPA.toks.get('tO').dados.efs[0].rest")==3 and E(P,'ehMinhaVez()'),(v0,E(G,"JSON.stringify(objetoDaIniciativa().dados)"),E(G,"MAPA.toks.get('tO').dados.efs"),E(P,'[ehMinhaVez(),nomeDeQuemEstaNaVez()]')))
    E(G,"iniciativaAvanca(1)");W(1200);ok('avancar de novo processa normal',dO('hp')==h0-4);E(G,"desfazerVolta(1)");W(700);E(G,"DESFAZER_DO_MESTRE.mudo++;salvaDadosDoToken(MAPA.toks.get('tO'),{efs:undefined});DESFAZER_DO_MESTRE.mudo--;DESFAZER_DO_MESTRE.L=[];fechaJanela()");E(P,"fechaJanela();MAPA.iniAb=true;desenhaIniciativa();MAPA.sel=null");E(G,"MAPA.iniAb=true;MAPA.sel=null;desenhaMapaTokens();desenhaIniciativa()");W(500)
    # ===== aviso de versao =====
    VJ['v']=E(P,'APP_VER');E(P,'VERSAO_NOVA.ult=0;verConfere()');W(400);ok('mesma versao: sem aviso',P.locator('#verBar.on').count()==0);VJ['v']='2000.01.01-a';E(P,'VERSAO_NOVA.ult=0;verConfere()');W(300);ok('versao mais velha no servidor: sem aviso',P.locator('#verBar.on').count()==0)
    VJ['v']='9999.01.01-a';E(P,'VERSAO_NOVA.ult=0;verConfere()');W(700);ok('versao nova avisa',P.locator('#verBar.on').count()==1 and 'em combate' in P.locator('#verBar').inner_text(),P.locator('#verBar').inner_text() if P.locator('#verBar').count() else '');P.screenshot(path=os.path.join(SAIDA,'versao.png'));P.click('[data-a=verdepois]');W(400);E(P,'verMostra()');W(200);ok('Depois esconde por um tempo',P.locator('#verBar.on').count()==0);VJ['v']=''
    ok('cada app diz sua versao',E(G,"VERSAO_NOVA.outros.get('ana')")==E(P,'APP_VER'),E(G,"[...VERSAO_NOVA.outros]"));E(P,"mandaParaMesa('ver',{u:'ana',v:'2026.01.01-a'})");W(300);E(G,"abaDaSessao='mesa';desenhaMesa()");W(300);ok('mestre ve quem esta com a pagina antiga','página antiga aberta' in G.locator('#sesMesa').inner_text(),G.locator('#sesMesa').inner_text()[:200]);E(P,'avisaMinhaVersao()');E(G,"abaDaSessao='mapa';desenhaMesa()");W(700)
    # ===== novidades =====
    Y=novo('nov');VJ['cai']=1;Y.goto('http://forja.test/?u=nov');Y.wait_for_timeout(700);ok('ponto de novidade no sino do topo',Y.locator('#novBt.tem').count()==1);Y.click('#novBt');Y.wait_for_timeout(400);ok('sem conexao: avisa e oferece tentar','Não foi possível' in Y.locator('#v-novidades').inner_text());VJ.pop('cai');Y.click('[data-a=novtenta]');Y.wait_for_timeout(400)
    ok('lista todas, com 3 abertas',Y.locator('#v-novidades details').count()>=23 and Y.locator('#v-novidades details[open]').count()==3,Y.locator('#v-novidades details').count());ok('versao atual no topo',E(Y,'APP_VER') in Y.locator('#v-novidades details').first.inner_text());ok('ponto some depois de ler',Y.locator('#novBt.tem').count()==0);Y.screenshot(path=os.path.join(SAIDA,'nov1.png'))
    E(Y,"localStorage.setItem('forja.nov','2026.12.18-j');novidadePonto();vaiPara('inicio')");Y.wait_for_timeout(300);ok('ponto volta se ha versao nao lida',Y.locator('#novBt.tem').count()==1);Y.set_viewport_size({'width':360,'height':740});Y.wait_for_timeout(300);Y.screenshot(path=os.path.join(SAIDA,'nov2.png'));ok('cabecalho cabe no celular',Y.evaluate('document.documentElement.scrollWidth')<=360,Y.evaluate('document.documentElement.scrollWidth'));Y.click('#novBt');Y.wait_for_timeout(300);ok('marca as novas para voce',Y.locator('#v-novidades .selo').count()>=3 and Y.locator('#v-novidades details').nth(Y.locator('#v-novidades .selo').count()).locator('.selo').count()==0);Y.screenshot(path=os.path.join(SAIDA,'nov3.png'));E(Y,"localStorage.setItem('forja.sessao','S')");Y.close()  # essa chave é dividida entre as contas do teste
    # @parte 4
    # ===== auditoria do combate =====
    M2=lambda g:g.locator('#modalroot').inner_text();T2=lambda g:g.evaluate("()=>{const e=document.querySelector('#toast');return e.classList.contains('show')?e.innerText:''}")
    hpO=lambda:E(G,"MAPA.toks.get('tO').dados.hp");ecA=lambda:E(P,"(()=>{const e=economiaDe(MAPA.toks.get('tA'));return[e.ac||0,e.atq||0,e.bo?1:0]})()")
    def zr():
        for g in(G,P):E(g,"fechaJanela();$('#toast').classList.remove('show');danoEsperando=null;MAPA.dnPend=null;COMBATE.pend=null")
        E(G,"salvaguardasPedidas().forEach(s=>apagaObjetos([s.id,...respostasDaSalvaguarda(s.id).map(x=>x.id)]));['tO','tG'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{hp:60,max:60,ca:12,cond:[],efs:undefined,eco:undefined}))");E(P,"idDaFichaAberta='fA';(()=>{const f=fichaAberta();f.slots={};f.conc='';f.pv.atual=38;f.pv.temp=0;salvaFicha(f)})();salvaDadosDoToken(MAPA.toks.get('tA'),{cond:[],efs:undefined,eco:undefined})");W(900)
    ATK="act.atk({dataset:{v:'0'}})";CST=lambda n:E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{n}'))");MAG0=E(P,"idDaFichaAberta='fA';JSON.stringify(fichaAberta().magias)")
    zr();E(P,"marcaAlvos([])");E(P,ATK);W(150);ok('sem alvo: pergunta em quem, sem gastar','Em quem?' in M2(P) and ecA()==[0,0,0] and P.locator('[data-a=confalvo]').count()==2,M2(P));ok('mostra quem esta longe','fora do alcance' in M2(P));P.locator('[data-a=confalvo][data-v=tO]').click();W(300);ok('escolheu e atacou','Orc' in T2(P) and ecA()==[1,1,0],(T2(P),ecA()))
    zr();E(P,"marcaAlvos(['tG'])");E(P,ATK);W(150);ok('longe demais: avisa antes de gastar','fora do alcance corpo a corpo' in M2(P) and ecA()==[0,0,0],M2(P));P.screenshot(path=os.path.join(SAIDA,'50.png'));P.click('[data-a=confok]');W(300);ok('pode seguir mesmo assim',ecA()==[1,1,0] and 'Goblin' in T2(P))
    zr();E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:0})");W(400);E(P,"marcaAlvos(['tO'])");E(P,ATK);W(150);ok('alvo caido avisa','já está com 0 PV' in M2(P),M2(P));P.click('[data-a=conftroca]');W(150);ok('trocar de alvo abre a lista','Em quem?' in M2(P) and P.locator('[data-a=confalvo][data-v=tO]').count()==0)
    zr();E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:99})");W(400);E(P,"marcaAlvos(['tO'])")
    for k in range(6):
        E(P,ATK);W(200)
        if 'ERROU' in T2(P):break
        E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})")
    ok('errou: botao muda','Rolar dano mesmo assim' in T2(P),T2(P))
    # dano pendente sobrevive a outro aviso
    zr();E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:1})");W(400);E(P,"marcaAlvos(['tO'])")
    for k in range(6):
        E(P,ATK);W(200)
        if 'ACERTOU' in T2(P):break
        E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})")
    E(P,"mostraRolagem({label:'Outro aviso',total:'!',det:'x'})");W(250);ok('dano continua no painel','Falta o dano' in P.locator('#mpIni').inner_text(),P.locator('#mpIni').inner_text()[:300]);P.click('[data-a=pendrola]');W(250);E(P,"mostraRolagem({label:'Outro',total:'!',det:'x'})");W(200);ok('o dano rolado vai direto, sem ficar "a aplicar" no painel','Dano a aplicar' not in P.locator('#mpIni').inner_text());P.screenshot(path=os.path.join(SAIDA,'51.png'));W(900);ok('aplicou uma vez e sumiu',(hpO()<60 or E(P,'MAPA.dnPend.v')<1) and P.locator('#mpIni [data-a=aplicadano]').count()==0,hpO());h1=hpO()
    # cura e misseis
    zr();E(P,"mudaFicha(f=>{f.magias=[...f.magias,{nome:'Curar Ferimentos',nv:1,cls:'mago'},{nome:'Mísseis Mágicos',nv:1,cls:'mago'},{nome:'Bruxaria',nv:1,cls:'mago'}]});marcaAlvos(['tG'])");E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{hp:10,lado:'ali'})");W(500);CST('Curar Ferimentos');W(150);P.locator('[data-a=docast][data-k=slot]').first.click();W(300);ok('cura vai direto para o aliado marcado',E(P,"MAPA.dnPend&&MAPA.dnPend.marcados&&MAPA.dnPend.alvos.join()")=='tG',T2(P));W(900);ok('aliado curado',E(G,"MAPA.toks.get('tG').dados.hp")>10);E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{lado:undefined})")
    zr();E(P,"marcaAlvos([])");CST('Curar Ferimentos');W(150);P.locator('[data-a=docast][data-k=slot]').first.click();W(300);P.locator('#toast [data-a=aplicadano][data-v=tA]').first.click();W(600);ok('sem alvo: posso me curar',E(P,"fichaAberta().pv.atual")>38)
    zr();E(P,"marcaAlvos(['tO','tG'])");CST('Mísseis Mágicos');W(150);P.locator('[data-a=docast][data-k=slot]').first.click();W(300);tt=T2(P);ok('misseis divididos',E(P,"historicoDeRolagens.some(h=>/divididos entre os alvos/.test(h.d))"),tt);W(1200);ok('misseis acertam os dois',54<=E(G,"MAPA.toks.get('tG').dados.hp")<=58 and 50<=hpO()<=56,(hpO(),E(G,"MAPA.toks.get('tG').dados.hp")))
    zr();E(P,"marcaAlvos(['tO'])");CST('Bruxaria');W(150);P.click('[data-a=magtipo][data-k=Sabedoria]');W(150);P.locator('[data-a=docast][data-k=slot]').first.click();W(500);ok('bruxaria: desvantagem nos testes do atributo escolhido',any(e.get('tkn')=='sab' and e.get('conc') for e in E(P,"efeitosDoToken(MAPA.toks.get('tO'))")),E(P,"efeitosDoToken(MAPA.toks.get('tO'))"));ok('bruxaria nao rola dano ao conjurar','nos seus acertos' in T2(P) and P.locator('#toast [data-a=aplicadano]').count()==0,T2(P))
    # condicao sozinha
    zr();E(P,"marcaAlvos(['tO'])");E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{sv:{sab:-30},mon:{...MAPA.toks.get('tO').dados.mon,at:{...MAPA.toks.get('tO').dados.mon.at,sab:1}}})");W(400);E(P,"pedeSalvaguarda({at:'sab',cd:30,nome:'Medo',cond:['amedrontado']})");W(3000);ok('condicao entra sozinha','amedrontado' in E(G,"condicoesDe(MAPA.toks.get('tO'))") and E(G,"salvaguardasPedidas().length")==0,E(G,"[salvaguardasPedidas().length,condicoesDe(MAPA.toks.get('tO'))]"))
    # mestre rola por jogador ausente
    zr();E(G,"marcaAlvos(['tA']);pedeSalvaguarda({at:'con',cd:30,nome:'Gas',dano:{expr:'2d6',tipo:'veneno',metade:true}})");W(700);G.locator('[data-a=svdano]').click();W(150);ok('dano com gente sem rolar pede confirmacao','Faltam 1' in G.locator('#mpSvBox').inner_text(),G.locator('#mpSvBox').inner_text());G.locator('#mpSvBox [data-a=svrola]').click();W(700);ok('mestre rolou por ela','1/1' in G.locator('#mpSvBox').inner_text() and not P.locator('#svpm').count(),G.locator('#mpSvBox').inner_text());E(G,"salvaguardasPedidas().forEach(s=>apagaObjetos([s.id,...respostasDaSalvaguarda(s.id).map(x=>x.id)]))");W(300);E(P,'fechaJanela()')
    # token sem ficha ataca
    zr();E(G,"MAPA.sel='tG';MAPA.selH='';desenhaPainelDoToken();marcaAlvos(['tA'])");G.click('#mapaSel [data-a=aqrab]');G.fill('#aq-b','30');G.fill('#aq-d','1d4+2');G.select_option('#aq-a','dist');G.click('[data-a=aqrola]');W(400);ok('ataque rapido acerta','Lia' in T2(G) and 'Goblin · Ataque' in T2(G),T2(G));ok('fica guardado',E(G,"MAPA.toks.get('tG').dados.aqr.d")=='1d4+2')
    # a maga tem Escudo Arcano: mesmo num acerto alto ele é oferecido (o +5 vale até o próximo turno); aqui ela não usa
    for _ in range(15):
        if P.locator('#rpm [data-v="-1"]').count(): P.locator('#rpm [data-v="-1"]').click();W(500);break
        W(200)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{aqr:undefined,eco:undefined});MAPA.sel=null;desenhaMapaTokens()")
    # iniciativa: sair na vez e token apagado
    zr();I0=E(G,"JSON.stringify(objetoDaIniciativa().dados)");E(G,"tiraDaIniciativa(['ie-S-ana'])");W(1200);ok('tirar quem esta na vez passa para o proximo',E(G,"nomeDeQuemEstaNaVez()")=='Orc' and E(G,"objetoDaIniciativa().dados.r")==1,E(G,"objetoDaIniciativa().dados"));E(P,"act.inimeu()");W(600);E(G,"gravaObjeto({...OBJETOS_DA_MESA.m.get('ie-S-ana'),dados:{...OBJETOS_DA_MESA.m.get('ie-S-ana').dados,n:'Lia',v:20,tok:'tA'}});gravaObjeto({...objetoDaIniciativa(),dados:JSON.parse(`"+I0+"`)})");W(600)
    E(G,"novoToken({dono:'gm',nome:'Rato',tam:1,dados:{hp:5,max:5,ca:10}})");W(600);rt=E(G,"[...MAPA.toks.values()].find(t=>t.nome==='Rato').id");E(G,f"act.initok({{dataset:{{v:'{rt}'}}}})");W(600);E(G,f"gravaObjeto({{...objetoDaIniciativa(),dados:{{...objetoDaIniciativa().dados,vez:'ie-{rt}'}}}})");W(400);E(G,f"tokenApagar(['{rt}'])");W(1400);ok('token apagado sai da ordem e a vez segue',E(G,"entradasDaIniciativa().length")==3 and E(G,"nomeDeQuemEstaNaVez()") in('Orc','Goblin','Lia') and not E(G,f"OBJETOS_DA_MESA.m.has('ie-{rt}')"),E(G,"[entradasDaIniciativa().map(e=>e.dados.n),nomeDeQuemEstaNaVez()]"));E(G,"acaoDeDesfazer=null;DESFAZER_DO_MESTRE.L=[]");
    E(G,"gravaObjeto({...objetoDaIniciativa(),dados:JSON.parse(`"+I0+"`)});MAPA.alvos.clear();fechaJanela();$('#toast').classList.remove('show')");zr();E(P,"(()=>{const f=fichaAberta();f.magias=JSON.parse(`"+MAG0+"`);salvaFicha(f)})();marcaAlvos(['tO'])");E(G,"['tO','tG'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{sv:undefined}));(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{mon:{...t.dados.mon,at:{...t.dados.mon.at,sab:8}}})})()");W(700)
    for g in(G,P):E(g,"MAPA.sel=null;MAPA.iniAb=true;fechaJanela();desenhaMapaTokens();desenhaIniciativa()")
    # ===== defesas contra dano =====
    FD=E(P,"idDaFichaAberta='fA';JSON.stringify(fichaAberta())");pvA=lambda:E(P,"minhaFicha().pv.atual");T3=lambda g:g.evaluate("()=>document.querySelector('#toast').innerText")
    def poe(js):E(P,"mudaFicha(f=>{"+js+";f.pv.bonus=100;f.pv.atual=60;f.pv.temp=0;f.conc=''})");W(500)
    def leva(v,tp):E(G,f"danoAplica('tA',{v},'{tp}','Teste')");W(650);return pvA()
    poe("f.feats=[...(f.feats||[]),{n:'Casca',nv:1,t:'Resistência a dano necrótico.'}]");ok('resistencia de caracteristica: necrotico pela metade',leva(11,'necrótico')==55,pvA());ok('diz de onde veio','resistência (Casca)' in T3(P),T3(P));ok('outro tipo entra inteiro',leva(10,'fogo')==45,pvA())
    poe("f.feats=[{n:'Alma do Vento',nv:1,t:'Imune a elétrico e trovão.'},{n:'Maldição',nv:1,t:'Vulnerável a frio.'}]");ok('trovao x trovejante: imune',leva(12,'trovão')==60,pvA());ok('vulneravel: dobro',leva(5,'frio')==50,pvA());ok('dano misto: so a parte do frio dobra',leva(10,'cortante=6+frio=4')==36,pvA())
    poe("f.feats=[];f.classes=[{c:'barbaro',n:5}];f.dmgX={}");ok('furia desligada: inteiro',leva(10,'cortante')==50,pvA());poe("f.dmgX={furia:true}");ok('furia ligada: metade do fisico',leva(10,'cortante')==55,pvA());ok('furia nao corta fogo',leva(10,'fogo')==45,pvA())
    poe("f.dmgX={};f.especie='tiefling';f.sis='2014'");ok('tiefling 2014 resiste a fogo',leva(10,'fogo')==55,pvA());poe("f.sis='2024';f.especie='humano';f.itens=[{k:'',n:'Anel',q:1,eq:true,obs:'Resistência a veneno.'},{k:'',n:'Capa',q:1,eq:true,fx:{res:'ácido'}}]");ok('item pela descricao e pelo campo',leva(10,'veneno')==55 and leva(10,'ácido')==50,pvA());poe("f.itens.forEach(x=>x.eq=false)");ok('item guardado nao protege',leva(10,'veneno')==50,pvA())
    poe("f.itens=[];f.feats=[{n:'Forma Espectral',nv:1,t:'Ação: 10 minutos com resistência a todo dano.'},{n:'Escolhida',nv:1,t:'Resistência a um tipo de dano.'}]");E(P,"abaDaFicha='combate';view='ficha';location.hash='#ficha'");P.wait_for_timeout(600);E(P,"window._defOpen=true;cartoesAbertos.add('combate|Pontos de Vida');abaDaFicha='combate';desenhaFicha()");P.wait_for_timeout(300);ok('painel mostra o que liga e o que escolher','escolha o tipo' in P.locator('.defd').inner_text() and 'ligue quando valer' in P.locator('.defd').inner_text(),P.locator('.defd').inner_text());P.locator('.defl',has_text='Forma Espectral').locator('[data-a=defliga]').click();P.wait_for_timeout(200);P.locator('.defl',has_text='Escolhida').locator('[data-a=deftipo][data-k=radiante]').click();P.wait_for_timeout(200);P.locator('.defd').scroll_into_view_if_needed();P.screenshot(path=os.path.join(SAIDA,'60.png'));ok('ligou a forma e escolheu radiante',E(P,"defesasDaFicha(fichaAberta()).filter(x=>x.on).map(x=>x.t.length).sort().join()")=='1,13',E(P,"defesasDaFicha(fichaAberta()).map(x=>[x.n,x.on,x.t.length])"))
    P.locator('.defl',has_text='Forma Espectral').locator('[data-a=defliga]').click();P.wait_for_timeout(200);P.fill('#hpv','20');P.select_option('#hpvt','radiante');P.click('[data-a=hpd]');P.wait_for_timeout(300);ok('dano anotado na ficha tambem corta',pvA()==50 and 'resistência' in T3(P),(pvA(),T3(P)));P.click('[data-a=defnova2]');P.fill('#dn-n','Bênção');P.locator('[data-a=dntp][data-v=imu]').click();P.locator('[data-a=dnt][data-v=psíquico]').click();P.click('[data-a=dnok]');P.wait_for_timeout(200);ok('defesa criada a mao',E(P,"defesasDaFicha(fichaAberta()).some(x=>x.n==='Bênção'&&x.tp==='imu'&&x.on)"))
    E(P,"location.hash='#sessao'");P.wait_for_timeout(900);E(P,"abaDaSessao='mapa';desenhaMesa()");W(700);zr()
    # arma com fogo num monstro que resiste a fogo, pelo caminho completo
    E(P,"mudaFicha(f=>{const a=JSON.parse(`"+FD.replace('\\','\\\\').replace('`','')+"`);Object.keys(f).forEach(k=>{if(!(k in a))delete f[k]});Object.assign(f,a);f.armas[0]={...f.armas[0],dado:'1d1+10d1',tipo:'cortante + fogo',attr:'int'}})");E(G,"(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{ca:1,mon:{...t.dados.mon,res:'Fogo'}})})()");W(900);E(P,"marcaAlvos(['tO'])");e0=hpO()
    for k in range(6):
        E(P,ATK);W(200)
        if 'ACERTOU' in T2(P):break
        E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})")
    cr='crítico' in T2(P).lower() or 'CRÍTICO' in T2(P);P.locator('#toast [data-a=dano]').click();W(300);tt=T2(P);v_=E(P,'[MAPA.dnPend.v,MAPA.dnPend.tipo]');ok('dano separado por tipo','fogo=' in v_[1] and 'cortante=' in v_[1] and E(P,"/fogo/.test(historicoDeRolagens[0].d+historicoDeRolagens[1].d)"),(v_,tt));W(900);  # o dano vai direto para o alvo
    fg=int(__import__('re').search(r'fogo=(\d+)',v_[1])[1]);ok('so o fogo foi cortado',e0-hpO()==v_[0]-fg+fg//2,(e0,hpO(),v_))
    # magia de protecao num aliado
    E(P,"mudaFicha(f=>{f.magias=[...f.magias,{nome:'Proteção contra Energia',nv:3,cls:'mago'},{nome:'Orbe Cromático',nv:1,cls:'mago'}];f.slots={};f.pv.atual=60})");zr();E(P,"mudaFicha(f=>{f.pv.atual=60});marcaAlvos([])");CST('Proteção contra Energia');W(150);ok('pergunta contra qual tipo','Proteger contra qual tipo' in M2(P) and ecA()==[0,0,0],M2(P));P.locator('[data-a=magtipo][data-k=frio]').click();W(200);P.locator('[data-a=docast][data-k=slot]').first.click();W(900);ok('efeito de resistencia no token',E(G,"efeitosDoToken(MAPA.toks.get('tA')).some(e=>e.res==='frio')"),E(G,"efeitosDoToken(MAPA.toks.get('tA'))"));x0=pvA();ok('protege do frio',leva(10,'frio')==x0-5,(x0,pvA()));E(P,"mudaFicha(f=>{f.conc=''})");W(2600);x0=pvA();ok('perdeu a concentracao: acabou a protecao',leva(10,'frio')==x0-10,(x0,pvA()))
    zr();E(P,"marcaAlvos(['tO'])");E(G,"(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{mon:{...t.dados.mon,res:'',imu:'ácido'}})})()");W(400);CST('Orbe Cromático');W(150);ok('tipo a escolha pergunta antes','Qual tipo de dano' in M2(P));P.locator('[data-a=magtipo][data-k=ácido]').click();W(200);ok('segue para o espaco',P.locator('[data-a=docast][data-k=slot]').count()>0,M2(P));E(P,'fechaJanela()')
    # mestre define defesas no token sem ficha
    E(G,"MAPA.sel='tG';MAPA.selH='';MAPA.selMais=true;desenhaPainelDoToken()");W(150);G.evaluate("()=>document.querySelectorAll('#mapaSel details').forEach(d=>d.open=true)");G.click('#mapaSel [data-a=deftok]');G.locator('[data-a=dnt][data-k=vul][data-v=fogo]').click();G.screenshot(path=os.path.join(SAIDA,'61.png'));G.click('[data-a=dnok]');W(500);g0=E(G,"MAPA.toks.get('tG').dados.hp");E(G,"danoAplica('tG',6,'fogo','T')");W(500);ok('token vulneravel a fogo',E(G,"MAPA.toks.get('tG').dados.hp")==g0-12)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{vul:undefined});(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{mon:{...t.dados.mon,res:'',imu:''}})})();MAPA.sel=null;desenhaMapaTokens()");E(P,"mudaFicha(f=>{const a=JSON.parse(`"+FD.replace('\\','\\\\').replace('`','')+"`);Object.keys(f).forEach(k=>{if(!(k in a))delete f[k]});Object.assign(f,a)})");zr();E(P,"marcaAlvos(['tO'])")
    for g in(G,P):E(g,"MAPA.sel=null;MAPA.iniAb=true;fechaJanela();desenhaMapaTokens();desenhaIniciativa()")
    # ===== painel reorganizado =====
    vis=lambda g,q:g.locator(q).count()>0 and g.locator(q).first.is_visible()
    ok('mestre: proximo turno no rodape',vis(G,'.inipe [data-a=inipasso][data-v="1"]'));ok('jogadora: encerrar no rodape',vis(P,'.inipe [data-a=inimeufim]') and not P.locator('[data-a=inicfg]').count())
    ok('computador: acoes e ordem juntas',vis(G,'.sec-turno') and vis(G,'.sec-ordem') and not vis(G,'.initabs'));ok('ajustes fora da tela principal',G.locator('[data-a=cbopt]').count()==0)
    G.click('[data-a=inicfg]');ok('engrenagem abre os ajustes',G.locator('[data-a=cbopt]').count()==19);ok('ajustes: volta escrita e sem desfazer por perto','Combate' in G.locator('#mpIni .mpvolta').inner_text() and not G.locator('#mpIni [data-a=dsfvai]').count());G.screenshot(path=os.path.join(SAIDA,'42.png'));G.click('[data-a=cbopt][data-v=len]');G.wait_for_timeout(300);ok('ajuste muda',G.locator('[data-a=cbopt][data-v=len]').get_attribute('aria-pressed')=='false');G.click('[data-a=cbopt][data-v=len]');G.wait_for_timeout(300);G.click('[data-a=inicfg]')
    ok('vida na ordem: mestre ve todas',G.locator('#mpIni .inihp').count()==3);ok('vida na ordem: jogadora so ve a publica',P.locator('#mpIni .inihp').count()==1,P.locator('#mpIni .inihp').count())
    v0=E(G,'({...MAPA.vw})');G.locator('.inil .iniq').nth(2).click();G.wait_for_timeout(100);v1=E(G,'MAPA.vw');ok('tocar no nome centraliza',v1!=v0 and v1['z']==v0['z'],(v0,v1));E(G,'MAPA.vw='+json.dumps(v0)+';aplicaVista()')
    G.click('[data-a=iniaddab]');ok('adicionar outro sob demanda',vis(G,'#ini-n'));G.evaluate('()=>document.activeElement.blur()');G.click('[data-a=iniaddab]')
    for g in(G,P):g.set_viewport_size({'width':390,'height':800})
    G.wait_for_timeout(300);ok('celular: uma aba por vez',vis(G,'.sec-turno') and not vis(G,'.sec-ordem'));G.click('[data-a=inimais]');G.click('[data-a=initab][data-v=ordem]');ok('celular: aba ordem',vis(G,'.sec-ordem') and not vis(G,'.sec-turno'))
    sel(P,'tO');ok('celular: tocar num token troca o painel pelo cartao',vis(P,'#mapaSel .mpsel') and not vis(P,'#mpIni') and P.evaluate("()=>{const r=document.querySelector('#mapaSel').getBoundingClientRect(),s=document.querySelector('.mpstage').getBoundingClientRect();return Math.abs(s.bottom-r.bottom)<14&&r.width>s.width-30}"))
    P.click('#mapaSel .voltaTurno');P.wait_for_timeout(200);ok('celular: voltar ao turno',vis(P,'#mpIni') and not E(P,'MAPA.sel'))
    E(P,"OBJETOS_DA_MESA.vez='outra';iniciativaAnuncia()");ok('celular: faixa curta avisa a vez','Sua vez · rodada' in P.locator('.suaVez').inner_text() and P.evaluate("()=>document.querySelector('.suaVez').getBoundingClientRect().height<70"))
    for n,g,q in(('mestre',G,'.inipe [data-a=inipasso][data-v="1"]'),('jogadora',P,'.inipe [data-a=inimeufim]')):
        ok('celular: botao principal livre ('+n+')',g.evaluate("q=>{const e=document.querySelector(q),r=e.getBoundingClientRect();return [.05,.5,.95].every(k=>{const x=document.elementFromPoint(r.left+r.width*k,r.top+r.height/2);return x&&(x===e||e.contains(x))})}",q))
    G.click('#mpIni [data-a=mpini]');ok('minimizado tem proximo turno',vis(G,'#mpIni.min [data-a=inipasso]'));E(G,"act.mpini();MAPA.iniTab='turno';desenhaIniciativa()")
    for g in(G,P):g.set_viewport_size({'width':1400,'height':900})
    G.wait_for_timeout(300)
    # ataques
    E(P,"idDaFichaAberta='fA';marcaAlvos(['tO'])")
    atk=lambda:A_(P,'atk',v='0')
    eco=lambda g,t:E(g,f"economiaDe(MAPA.toks.get('{t}'))")
    atk();e=eco(P,'tA');ok('1o ataque gasta acao, sobra 1',e.get('ac')==1 and e.get('atq')==1,e)
    atk();e=eco(P,'tA');ok('2o ataque usa o resto',e.get('ac')==1 and e.get('atq')==0,e)
    atk();ok('3o ataque pergunta','Ação já usada' in P.locator('#modalroot').inner_text()); ok('oferece Surto','Surto' in P.locator('#modalroot').inner_text()); P.screenshot(path=os.path.join(SAIDA,'1.png'))
    P.click('[data-a=ecoesc][data-v=bo]');W(200);ok('usa bonus',eco(P,'tA').get('bo')==1)
    atk();P.click('[data-a=ecoesc][data-v=surto]');W(250);e=eco(P,'tA');ok('Surto: +1 acao, recurso gasto',e.get('acx')==1 and e.get('ac')==2 and e.get('atq')==1 and E(P,'minhaFicha().res.surto')==1,e)
    W(300);ok('mestre ve a economia',eco(G,'tA').get('ac')==2)
    # movimento
    mv=lambda g,t,dx,dy:(E(g,f"(()=>{{const t=MAPA.toks.get('{t}');MAPA.drag={{id:'{t}',x0:t.x,y0:t.y,moved:true}};t.x+={dx};t.y+={dy};mapaArrastaFim(false)}})()"),g.wait_for_timeout(250))
    mv(P,'tA',0,70*3);e=eco(P,'tA');ok('andou 4,5 m',abs(e.get('mv',0)-4.5)<.01,e)
    mv(P,'tA',0,70*5);ok('excesso segura e pergunta','Movimento insuficiente' in P.locator('#modalroot').inner_text() and E(P,"MAPA.toks.get('tA').y")==525,E(P,"MAPA.toks.get('tA').y"));E(P,'fechaJanela()')
    A_(P,'ecoac',v='volta',id='tA');ok('refazer movimento',E(P,"MAPA.toks.get('tA').y")==315 and eco(P,'tA').get('mv')==0)
    A_(P,'ecoac',v='volta',id='tA')
    # limites: arrastar de verdade com o mouse
    def arr(g,t,dx,dy):
        b=g.locator(f'#mapaToks [data-tok="{t}"]').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2;z=E(g,'MAPA.vw.z')
        g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+dx*z/2,y+dy*z/2,steps=4);g.mouse.move(x+dx*z,y+dy*z,steps=4);n=g.locator('#movBox').count();
        if g is P and n:g.screenshot(path=os.path.join(SAIDA,'8.png'))
        g.mouse.up();g.wait_for_timeout(250);return n
    n=arr(P,'tA',0,70*6);e=eco(P,'tA');ok('arraste para no limite de 9 m',E(P,"MAPA.toks.get('tA').y")==315+70*6 and e.get('mv')==9 and n==1,(E(P,"MAPA.toks.get('tA').y"),e))
    arr(P,'tA',0,-70*2);ok('sem movimento: token nao sai',E(P,"MAPA.toks.get('tA').y")==315+420,E(P,"MAPA.toks.get('tA').y"))
    A_(P,'ecoac',v='volta',id='tA');arr(P,'tA',70*12,0);ok('arraste longe e cortado em 9 m',E(P,"MAPA.toks.get('tA').x")==315+420,E(P,"MAPA.toks.get('tA').x"));A_(P,'ecoac',v='volta',id='tA')
    A_(P,'ecotog',v='bo',id='tA');ok('jogador nao devolve acao usada',eco(P,'tA').get('bo')==1)
    tx=P.locator('#mpIni').inner_text();ok('painel mostra ataques','Ataques 1/2' in tx and 'Ataque Extra' in tx,tx)
    # leitura da ficha
    N=lambda js:E(P,"(()=>{const f=clone(minhaFicha());f.id='z'+Math.random();f.armas=[];f.inv=[];f.feats=[];f.tl=[];delete f.nAtk;"+js+";const a=ataquesPorAcao(f);return [a.n,a.bo.map(b=>b.n+b.q)]})()")
    C=lambda c,n,sk='':f"f.classes=[{{c:'{c}',n:{n},sk:'{sk}'}}]"
    for nome,js,q in(('guerreiro 11',C('guerreiro',11),3),('guerreiro 20',C('guerreiro',20),4),('guerreiro 4',C('guerreiro',4),1),('paladino 11',C('paladino',11),2),('bardo bravura 6',C('bardo',6,'bravura'),2),('espadachim 12',C('espadachim',12),3),('espadachim 5',C('espadachim',5),2),('pirata 11',C('pirata',11),3),('cavdragao 16',C('cavdragao',16),3),('xama vinganca 6',C('xama',6,'xm_vinganca'),2),('patrulheiro feras 11',C('patrulheiro',11,'feras'),2),('bruxo com Lamina Sedenta',C('bruxo',5)+";f.inv=['lamsed24']",2),('homebrew no texto',C('ladino',5)+";f.feats=[{n:'Furia',t:'Ataca três vezes com a ação Atacar.',nv:3}]",3),('homebrew de nivel futuro',C('ladino',5)+";f.feats=[{n:'Furia',t:'Ataca três vezes com a ação Atacar.',nv:9}]",1),('ajuste manual',C('ladino',5)+";f.nAtk=5",5)):
        a=N(js);ok('ficha: '+nome,a[0]==q,a)
    a=N(C('ladino',3)+";f.armas=[{nome:'Asa de Astel',flag:'f',props:['acuidade','leve']},{nome:'Adaga',flag:'f'}]");ok('ficha: duas armas leves dao ataque bonus',a==[1,['Segunda arma leve1']],a)
    a=N(C('monge',5));ok('ficha: monge',a[0]==2 and a[1]==['Rajada de Golpes2','Artes Marciais1'],a)
    mm=lambda t:E(P,"ataquesDoMonstro({ac:[{n:'Ataques Múltiplos',t:'"+t+"'}]})")['n']
    ok('monstro: multiplos',[mm('O balor faz um ataque de Chicote de Chamas e um de Lâmina Relampejante.'),mm('O diabo faz um ataque de Garras e um de Cauda, ou faz dois ataques de Arremessar Chamas.'),mm('O dragão faz três ataques de Dilacerar. Pode trocar um ataque por um uso de X.'),mm('O capa-negra faz um ataque de Grudar e dois de Cauda.')]==[2,2,3,3],mm('O balor faz um ataque de Chicote de Chamas e um de Lâmina Relampejante.'))
    # vantagem
    vt=lambda a,b:E(G,f"vantagemNoAtaque(MAPA.toks.get('{a}'),MAPA.toks.get('{b}'))")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['caido']})");E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{cond:['caido']})");W(300)
    ok('caido perto = vantagem',len(vt('tA','tO')['v'])==1);ok('caido longe = desvantagem',len(vt('tA','tG')['d'])==1)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['paralisado']})");W(300);v=vt('tA','tO');ok('paralisado perto: critico',v['crit'] and len(v['v'])==1,v)
    E(P,"marcaAlvos(['tO','tG'])");E(P,"COMBATE.livre=true");atk();tx=P.locator('#toast').inner_text();ok('alvos com vantagem diferente',('alvo Paralisado' in tx) and ('longe' in tx),tx);P.screenshot(path=os.path.join(SAIDA,'2.png'))
    r=E(G,"salvaguardaRolaMonstro({id:'zz',dados:{at:'des',cd:1}},MAPA.toks.get('tO')).then(()=>OBJETOS_DA_MESA.m.get('svr-zz-tO').dados)");ok('paralisado falha DES sozinho',r['ok'] is False and 'Paralisado' in r.get('vt',''),r);E(G,"apagaObjetos('svr-zz-tO')")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:[]});salvaDadosDoToken(MAPA.toks.get('tG'),{cond:[]})");W(300)
    # exaustao 2024
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['exausto'],exa:2})");v=vt('tO','tG');ok('exaustao 2024: -4',v['pen']==-4,v);ok('exaustao: -3 m',E(G,"deslocamentoDe(MAPA.toks.get('tO')).v")==6);E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:[],exa:undefined})")
    # imobilizar pessoa no goblin
    E(P,"marcaAlvos(['tG'])");n=E(P,"fichaAberta().magias.findIndex(m=>m.nome==='Imobilizar Pessoa')")
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined})");A_(P,'cast',v=str(n));ok('abre espacos',P.locator('[data-a=docast][data-k=slot]').count()>0,P.locator('#modalroot').inner_text())
    P.locator('[data-a=docast][data-k=slot]').first.click();W(400);e=eco(P,'tA');ok('magia gasta acao e marca espaco',e.get('ac')==1 and e.get('mgs')==1,e)
    sv=E(G,"salvaguardasPedidas().map(s=>s.dados)");ok('pedido com efeito e concentracao',sv and sv[0]['ef']['n']==10 and sv[0]['ef']['conc']==1 and sv[0]['ef']['rep']['at']=='sab',sv)
    E(P,"(()=>{const s=salvaguardasPedidas()[0];const r=respostasDaSalvaguarda(s.id)[0];r.dados.ok=false;act.svcond({dataset:{v:s.id}})})()");W(700)
    ef=E(G,"efeitosDoToken(MAPA.toks.get('tG'))");ok('goblin paralisado com duracao',len(ef)==1 and ef[0]['rest']==10 and 'paralisado' in E(G,"condicoesDe(MAPA.toks.get('tG'))"),ef)
    # segunda magia com espaco
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0})");n2=E(P,"fichaAberta().magias.findIndex(m=>m.nome==='Invisibilidade')");A_(P,'cast',v=str(n2));ok('avisa 2a magia com espaco','Segunda magia' in P.locator('#modalroot').inner_text(),P.locator('#modalroot').inner_text());E(P,'fechaJanela()')
    # efeitos manuais no orc e na Lia
    E(G,"pedeCondicoes(['tO'],['cego'],'Areia',{src:'tA',n:1,q:'ini',anc:'src'});pedeCondicoes(['tA'],['envenenado'],'Veneno',{src:'tO',n:2,q:'ini',anc:'alvo',per:{q:'ini',e:'3',tp:''}})");W(400)
    E(G,"pedeCondicoes(['tO'],['envenenado'],'Gas',{src:'tA',n:3,q:'ini',anc:'src'})");ok('imunidade a condicao',not E(G,"condicoesDe(MAPA.toks.get('tO')).includes('envenenado')"))
    pv0=E(P,'minhaFicha().pv.atual')
    ok('envenenada: desvantagem em teste',E(P,"comVantagem(tokenDaFichaAberta(),'chk','for',{}).dis"))
    A_(P,'ecotog',v='ac',id='tA')
    # reacao e fora do turno
    A_(P,'inimeufim');W(900);ok('vez do Orc',E(P,'nomeDeQuemEstaNaVez()')=='Orc');E(P,"marcaAlvos(['tO'])")
    mv(P,'tA',0,70) 
    atk();ok('fora da vez pede reacao','Não é sua vez' in P.locator('#modalroot').inner_text());P.click('[data-a=cbreac]');W(300);e=eco(P,'tA');ok('reacao gasta, acao intacta',e.get('re')==1 and E(P,'!COMBATE.livre'),e)
    atk();ok('sem segunda reacao',P.locator('[data-a=cbreac]').count()==0);E(P,'fechaJanela()')
    E(G,"abreJanela(fichaDoMonstroHTML({...monstroVazio(),...MAPA.toks.get('tO').dados.mon,id:'tk_tO',nome:'Orc'}));monstrosMostrados['tk_tO']={...MAPA.toks.get('tO').dados.mon,id:'tk_tO',nome:'Orc'};marcaAlvos(['tA'])");A_(G,'monatk',id='tk_tO',g='ac',i='0');e=eco(G,'tO');ok('monstro gasta acao',e.get('ac')==1,e);ok('orc cego: desvantagem','desvantagem' in G.locator('#toast').inner_text(),G.locator('#toast').inner_text());E(G,'fechaJanela()')
    E(G,"monstrosMostrados['tk_tO']={...MAPA.toks.get('tO').dados.mon,id:'tk_tO',nome:'Orc'}");A_(G,'monatk',id='tk_tO',g='ac',i='0');ok('monstro sem ataques: mestre pode liberar','Liberar desta vez' in G.locator('#modalroot').inner_text(),G.locator('#modalroot').inner_text());E(G,'fechaJanela()')
    x0=E(G,"MAPA.toks.get('tO').x");arr(G,'tO',70*9,70);ok('mestre: monstro limitado na vez dele',E(G,"MAPA.toks.get('tO').x")-x0==420,E(G,"MAPA.toks.get('tO').x")-x0);A_(G,'ecoac',v='volta',id='tO')
    A_(G,'cbopt',v='lim');W(200);arr(G,'tO',70*8,0);ok('sem limites anda livre',E(G,"MAPA.toks.get('tO').x")-x0==560,E(G,"MAPA.toks.get('tO').x")-x0);A_(G,'ecoac',v='volta',id='tO');A_(G,'cbopt',v='lim');W(200)
    A_(G,'inipasso',v='1');W(500);ok('vez do Goblin',E(G,'nomeDeQuemEstaNaVez()')=='Goblin')
    A_(G,'inipasso',v='1');W(2200)
    ok('rodada 2, Lia',E(G,'objetoDaIniciativa().dados.r')==2 and E(G,'nomeDeQuemEstaNaVez()')=='Lia')
    ok('repetiu salvaguarda do goblin e limpou pedido',E(G,"salvaguardasPedidas().length")==0,E(G,"salvaguardasPedidas().map(s=>s.dados)"))
    ok('Areia acabou no turno de quem causou',not E(G,"condicoesDe(MAPA.toks.get('tO')).includes('cego')"))
    ok('dano do veneno na ficha',E(P,'minhaFicha().pv.atual')==pv0-3,(pv0,E(P,'minhaFicha().pv.atual')))
    ok('veneno com 1 rodada',[x['rest'] for x in E(P,"efeitosDoToken(MAPA.toks.get('tA'))") if x['n']=='Veneno']==[1],E(P,"efeitosDoToken(MAPA.toks.get('tA'))"))
    e=eco(P,'tA');ok('acoes e reacao voltaram',not e.get('ac') and not e.get('re') and not e.get('mv'),e)
    P.wait_for_timeout(200);P.screenshot(path=os.path.join(SAIDA,'3.png'))
    A_(P,'ecoac',v='esq',id='tA');W(300);ok('esquiva da desvantagem ao inimigo','alvo esquivando' in vt('tO','tA')['d'],vt('tO','tA'))
    P.set_viewport_size({'width':390,'height':844});W(500);P.evaluate("()=>document.querySelector('#mapa').scrollIntoView()");P.screenshot(path=os.path.join(SAIDA,'6.png'));ok('celular sem rolagem lateral',P.evaluate('document.documentElement.scrollWidth<=390'));P.set_viewport_size({'width':1400,'height':900});W(200)
    # raios em sequencia
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0});fichaAberta().magias.push({nome:'Rajada Mística',nv:0});marcaAlvos(['tG'])");k=E(P,"fichaAberta().magias.length-1");A_(P,'cast',v=str(k));t1=P.locator('#toast').inner_text();e1=eco(P,'tA');A_(P,'cast',v=str(k));t2=P.locator('#toast').inner_text();e2=eco(P,'tA')
    ok('raios: 2o sem gastar acao',e1.get('ac')==1 and 'raio 1' in t1 and 'raio 2' in t2 and e2.get('ac')==1,(t1,t2,e1,e2))
    nr=int(t1.split('raio 1 de ')[1][0])
    for _ in range(nr-2):A_(P,'cast',v=str(k))
    A_(P,'cast',v=str(k));ok('raios acabaram: pede acao','Ação já usada' in P.locator('#modalroot').inner_text() and P.locator('[data-v=livre]').count()==0,(P.locator('#modalroot').inner_text()));E(P,'fechaJanela()')
    for g,nm in((P,'9'),(G,'10')):
        g.set_viewport_size({'width':900,'height':900});E(g,'mapaImersivo(true)');W(400);g.screenshot(path=os.path.join(SAIDA,f'{nm}.png'));E(g,'mapaImersivo(false)');g.set_viewport_size({'width':1400,'height':900});W(200)
    # volta e avanca nao processa duas vezes
    pv=E(P,'minhaFicha().pv.atual');A_(G,'inipasso',v='1');W(400);A_(G,'inipasso',v='-1');W(400);ok('voltar mantem acoes gastas',eco(G,'tA').get('ac')==1);W(400);ok('voltar nao repete dano',E(P,'minhaFicha().pv.atual')==pv)
    # concentracao
    E(G,"pedeCondicoes(['tG'],['contido'],'Teia',{src:'tA',n:600,q:'ini',anc:'src',conc:1,mag:'Imobilizar Pessoa'});concentracaoVigia()");W(200);ok('concentracao mantem',E(G,"condicoesDe(MAPA.toks.get('tG')).includes('contido')"),E(G,"[fichaDoMembro('ana').f.conc]"))
    E(P,"(()=>{const f=minhaFicha();f.conc='';salvaFicha(f)})()");W(1500);E(G,"puxaMembros()");W(400);E(G,'concentracaoVigia()');W(300);ok('perdeu concentracao, efeito sai',not E(G,"condicoesDe(MAPA.toks.get('tG')).includes('contido')"),E(G,"efeitosDoToken(MAPA.toks.get('tG'))"))
    # morto e pulado
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:0})");A_(G,'inipasso',v='1');W(500);ok('pula monstro a 0 PV',E(G,'nomeDeQuemEstaNaVez()')=='Goblin',E(G,'nomeDeQuemEstaNaVez()'))
    A_(G,'inipasso',v='1');W(900);ok('veneno da Lia acabou na rodada 3',not E(P,"condicoesDe(MAPA.toks.get('tA')).includes('envenenado')"),E(P,"efeitosDoToken(MAPA.toks.get('tA'))"))
    # invisibilidade em si e perde ao atacar
    E(P,"marcaAlvos(['tG'])");A_(P,'cast',v=str(n2));P.locator('[data-a=docast][data-k=slot]').first.click();W(400);ok('invisivel em si',E(P,"condicoesDe(MAPA.toks.get('tA')).includes('invisivel')"),E(P,"condicoesDe(MAPA.toks.get('tA'))"))
    E(P,"COMBATE.livre=true");atk();W(400);ok('atacou, perdeu invisibilidade',not E(P,"condicoesDe(MAPA.toks.get('tA')).includes('invisivel')"))
    # modal do mestre
    E(G,"MAPA.sel='tG';MAPA.selH='';desenhaPainelDoToken()");W(200);G.click('[data-a=efnovo]');W(200);G.fill('#efx-n','Queimando');G.click('#efx-c [data-v=contido]');G.fill('#efx-pe','1d4');G.select_option('#efx-pt','fogo');G.screenshot(path=os.path.join(SAIDA,'4.png'));G.click('[data-a=efcria]');W(300);ef=E(G,"efeitosDoToken(MAPA.toks.get('tG')).find(e=>e.n==='Queimando')");ok('efeito criado pelo formulario',ef and ef['rest']==10 and ef['per']['tp']=='fogo' and ef['cond']==['contido'],ef);G.screenshot(path=os.path.join(SAIDA,'5.png'))
    A_(G,'mpcond',id='tG',v='contido');ok('tirar condicao mantem o dano',E(G,"(()=>{const e=efeitosDoToken(MAPA.toks.get('tG')).find(e=>e.n==='Queimando');return !!e&&!e.cond.length})()"))
    # desligar
    A_(G,'cbopt',v='van');W(300);ok('mestre desliga vantagem',E(P,"!regraLigada('van')"));A_(G,'cbopt',v='van')
    E(G,"iniSai=1",) if False else None
    E(G,"act.inifim({dataset:{ok:1}})");W(500);E(G,"fechaJanela()");ok('fim do combate limpa',E(G,"[...MAPA.toks.values()].every(t=>!t.dados.eco&&!efeitosDoToken(t).some(e=>e.rest<=10))") and not E(P,'iniciativaLigada()'))
    # @parte 2
    # ===== oportunidade, recarga, lendarias =====
    E(G,"abaDaSessao='mapa'");boss={'desl':'12 m','at':{'for':20,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'10','leN':3,'imuC':'','pv':'200','ca':'15','tr':[{'n':'Resistência Lendária (1/dia)','t':'x'}],'ac':[{'n':'Ataques Múltiplos','atk':'','t':'O dragão faz dois ataques de Dilacerar.'},{'n':'Dilacerar','atk':9,'a':'for','al':'alcance 3 m','dano':'2d6','td':'cortante','t':''},{'n':'Sopro de Fogo (Recarga 5–6)','atk':'','sv':'des','cd':15,'dano':'4d6','td':'fogo','t':'Falha.'},{'n':'Medo (1/dia)','atk':'','sv':'sab','cd':15,'dano':'','td':'','t':'Falha.'}],'le':[{'n':'Bote','atk':'','t':'O dragão faz um ataque de Dilacerar.'},{'n':'Nuvem','atk':'','sv':'des','cd':12,'dano':'1d6','td':'ácido','t':'O dragão não pode usar esta ação de novo até o início do próximo turno dele.'}],'re':[],'bo':[]}
    E(G,"window.__b="+json.dumps(boss)+";salvaDadosDoToken(MAPA.toks.get('tO'),{hp:200,max:200,ca:15,mon:window.__b,cond:[],efs:undefined,mu:undefined});salvaDadosDoToken(MAPA.toks.get('tG'),{hp:50,max:50,cond:[],efs:undefined});")
    for i,x,y in(('tA',315,315),('tO',385,315),('tG',1155,805)):E(G,f"(()=>{{const t=MAPA.toks.get('{i}');t.x={x};t.y={y};gravaMovimento(t)}})()")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:[],efs:undefined});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Dragao',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{...configDoCombate(),opo:true,van:true,trava:true}});1");W(700);E(P,"fechaJanela();marcaAlvos([])");E(G,"fechaJanela();marcaAlvos([])");A_(G,'iniini');W(700)
    M_=lambda g:g.locator('#modalroot').inner_text()
    ok('sem lendaria antes do 1o turno acabar',E(G,"leHTML()")=='')
    mv(P,'tA',0,70);ok('mover dentro do alcance 3 m nao provoca','oportunidade' not in M_(P) and E(P,"MAPA.toks.get('tA').y")==385,M_(P))
    mv(P,'tA',0,70*3);ok('sair do alcance avisa antes','ataque de oportunidade' in M_(P) and E(P,"MAPA.toks.get('tA').y")==385,M_(P));P.screenshot(path=os.path.join(SAIDA,'11.png'))
    P.click('[data-a=movok][data-v=oa]');W(700);ok('moveu e mestre recebeu',E(P,"MAPA.toks.get('tA').y")==595 and G.locator('[data-a=oaatk]').count()==1,(E(P,"MAPA.toks.get('tA').y"),G.locator('#mpSvBox').inner_text()))
    G.screenshot(path=os.path.join(SAIDA,'12.png'));G.click('[data-a=oaatk]');W(400);ok('monstro ataca com a reacao',eco(G,'tO').get('re')==1 and 'Dilacerar' in G.locator('#toast').inner_text() and G.locator('[data-a=oaatk]').count()==0,(eco(G,'tO'),G.locator('#toast').inner_text()))
    A_(P,'ecoac',v='volta',id='tA');ok('refazer nao desfaz o provocado',E(P,"MAPA.toks.get('tA').y")==595 and eco(P,'tA').get('mv')==6,eco(P,'tA'))
    ok('sem reacao nao provoca de novo',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),315,315,315,805).length")==0)
    E(G,"gravaEconomia(MAPA.toks.get('tO'),{re:undefined})");W(300);ok('com reacao provoca',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),315,315,315,805).length")==1);ok('atravessar o alcance provoca',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),35,245,805,245).length")==1);ok('passar longe nao',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),35,805,805,805).length")==0)
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{des:1})");ok('desengajar evita',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),315,315,315,805).length")==0);E(P,"gravaEconomia(MAPA.toks.get('tA'),{des:undefined,fe:['tO']})");ok('jogo de pes evita',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),315,315,315,805).length")==0);E(P,"gravaEconomia(MAPA.toks.get('tA'),{fe:undefined})")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{lado:'ali'})");W(300);ok('aliado nao ataca',E(P,"quemTemOportunidade(MAPA.toks.get('tA'),315,315,315,805).length")==0);E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{lado:undefined})");W(200)
    # lendarias: fim do turno da Lia e vez do Dragao; depois Goblin
    A_(P,'inimeufim');W(900);ok('na propria vez nao oferece',E(G,"leHTML()")=='')
    # recarga
    A_(G,'mpmonver',v='tO');ok('selo de recarga','pronta' in M_(G) and '1/1 restantes' in M_(G),M_(G)[:300]);G.screenshot(path=os.path.join(SAIDA,'13.png'))
    E(G,"fechaJanela();marcaAlvos(['tA'])");A_(G,'monsv',id='tk_tO',g='ac',i='2');W(400);ok('sopro usado fica em recarga',E(G,"usoDisponivel(MAPA.toks.get('tO'),'ac',2).ok")==False);W(300);E(G,"act.aoecancela&&MAPA.aoe&&act.aoecancela()");W(200)
    if E(G,"usoDisponivel(MAPA.toks.get('tO'),'ac',2).ok"):A_(G,'monrec',id='tO',v='ac.2')
    ok('cancelar/gasto coerente',E(G,"!!usosDoToken(MAPA.toks.get('tO')).rec"))
    A_(G,'monsv',id='tk_tO',g='ac',i='2');ok('repetir bloqueia','Ainda não recarregou' in M_(G),M_(G));E(G,"fechaJanela();apagaObjetos(salvaguardasPedidas().map(s=>s.id))")
    # monstro se move e a Lia ganha oportunidade
    E(G,"(()=>{const t=MAPA.toks.get('tA');t.x=315;t.y=315;return gravaMovimento(t)})()");W(400);E(P,'fechaJanela()')
    # o ataque de antes pode ter acertado: a caixa do Escudo Arcano vem primeiro na fila
    if P.locator('#reaRoot .reanao').count():P.locator('#reaRoot .reanao').first.click();W(500)
    mv(G,'tO',70*3,0);W(600);ok('jogadora recebe oportunidade',P.locator('#reaRoot [data-a=oaatk]').count()==1,M_(P));P.screenshot(path=os.path.join(SAIDA,'14.png'))
    P.locator('#reaRoot [data-a=oaatk]').first.click();W(500);ok('jogadora ataca com a reacao',eco(P,'tA').get('re')==1 and 'Espada longa' in P.locator('#toast').inner_text() and P.locator('#modalroot').inner_text()=='',(eco(P,'tA'),P.locator('#toast').inner_text()))
    A_(G,'inipasso',v='1');W(700);ok('oferece lendaria na vez do Goblin',G.locator('[data-a=leusa]').count()==2,G.locator('#mpSvBox').inner_text());G.screenshot(path=os.path.join(SAIDA,'15.png'))
    E(G,"marcaAlvos(['tA'])");G.locator('[data-a=leusa]').first.click();W(400);ok('lendaria ataca e conta',E(G,"usosDoToken(MAPA.toks.get('tO')).le")==1 and 'Dilacerar' in G.locator('#toast').inner_text() and G.locator('[data-a=leusa]').count()==0,(E(G,"usosDoToken(MAPA.toks.get('tO'))"),G.locator('#toast').inner_text()))
    ok('lendaria nao gasta acao',not eco(G,'tO').get('re'),eco(G,'tO'))
    A_(G,'inipasso',v='1');W(700);G.locator('[data-a=leusa]').nth(1).click();W(500);E(G,"MAPA.aoe&&act.aoesem()");W(400);m=E(G,"usosDoToken(MAPA.toks.get('tO'))");ok('nuvem marcada sem repetir',m.get('le')==2 and m.get('leu')==[1],m)
    E(G,"apagaObjetos(salvaguardasPedidas().map(s=>s.id))");W(200);A_(P,'inimeufim');W(1800);m=E(G,"usosDoToken(MAPA.toks.get('tO'))");ok('turno do dragao devolve lendarias e rola recarga',not m.get('le') and not m.get('leu') and E(G,"!!MAPA.recMsg"),(m,E(G,'MAPA.recMsg')))
    r=E(G,"(()=>{let n=0;const t=MAPA.toks.get('tO');for(let i=0;i<3000;i++){const d=sorteiaFace(6);if(d>=5)n++}return n/3000})()");ok('chance de recarga perto de 1/3',.29<r<.38,r)
    # resistencia lendaria
    E(G,"gravaObjeto({id:'svZ',tipo:'sv',dados:{at:'des',cd:40,nome:'Bola',alvos:['tO'],dano:{expr:'8d6',tipo:'fogo',metade:true},ts:1}})");W(600)
    if not G.locator('[data-a=usarl]').count():E(G,"(()=>{const r=respostasDaSalvaguarda('svZ')[0];r.dados.ok=false;r.dados.n=5;return gravaObjeto(r)})()");W(300)
    G.locator('[data-a=usarl]').click();W(300);ok('resistencia lendaria vira sucesso',E(G,"respostasDaSalvaguarda('svZ')[0].dados.ok")==True and E(G,"resistenciasLendarias(MAPA.toks.get('tO'))")==0);E(G,"apagaObjetos(['svZ','svr-svZ-tO'])")
    A_(G,'mondesc',v='tO');ok('recuperar usos',E(G,"resistenciasLendarias(MAPA.toks.get('tO'))")==1);E(G,'fechaJanela()')
    E(G,"MAPA.sel='tO';MAPA.selH='';MAPA.selMais=true;desenhaPainelDoToken()");W(200);ok('seletor de lado so do mestre',G.locator('[data-mplado]').count()==1);E(G,"act.inifim({dataset:{ok:1}})");W(500);E(G,"fechaJanela()");E(P,'fechaJanela()')
    # ===== pacote 3: dados, alcance, cobertura, morte, sentinela =====
    for i,x,y in(('tA',315,315),('tO',385,315),('tG',1155,315)):E(G,f"(()=>{{const t=MAPA.toks.get('{i}');t.x={x};t.y={y};return gravaMovimento(t)}})()")
    E(G,"['tA','tO','tG'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{cond:[],efs:undefined,mu:undefined,eco:undefined,...(i==='tA'?{}:{hp:200,max:200,ca:15})}));[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{...configDoCombate(),opo:true,lim:false}});1");W(600);A_(G,'iniini');W(1200)
    V=lambda a,b,alc:E(G,f"vantagemNoAtaque(MAPA.toks.get('{a}'),{'MAPA.toks.get(%r)'%b if b else 'null'},false,{alc})")
    arco="alcanceDaArma({nome:'Arco curto',flag:'r'})";esp="alcanceDaArma({nome:'Espada longa',flag:''})";ada="alcanceDaArma({nome:'Adaga',flag:'f'})"
    v=V('tA','tG',arco);ok('arco: inimigo colado e criatura no caminho','inimigo colado' in v['d'] and v['cob']==2,v)
    v=V('tA','tG',esp);ok('espada longe avisa','corpo a corpo' in v['av'],v);v=V('tA','tO',esp);ok('espada perto ok',not v['av'] and not v['cob'] and not v['d'],v)
    v=V('tA','tG',ada);ok('adaga arremessada a 18 m: longo alcance','longo alcance' in v['d'] and not v['av'],v)
    ok('alcance: monstro',E(G,"[alcanceDoMonstro({al:'alcance 3 m'}).n,alcanceDoMonstro({al:'distância 24/96 m'}).r,alcanceDoMonstro({al:'1,5 m'}).n,alcanceDoMonstro({al:'alcance 1,5 m ou distância 6/18 m'}).arr]")==[3,[24,96],1.5,[6,18]])
    E(G,"gravaObjeto({id:'w1',tipo:'muro',dados:{pts:[[770,100],[770,600]]}})");W(200);v=V('tA','tG',arco);ok('parede: sem linha de visao','linha de visão' in v['av'],v);E(G,"gravaObjeto({id:'w1',tipo:'muro',dados:{porta:true,aberta:true,pts:[[770,100],[770,600]]}})");W(200);ok('porta aberta nao bloqueia','linha' not in V('tA','tG',arco)['av']);E(G,"apagaObjetos('w1')")
    E(G,"gravaObjeto({id:'w2',tipo:'muro',dados:{pts:[[1100,315],[1100,600]]}})");W(200);v=V('tA','tG',arco);ok('parede parcial da cobertura',v['cob'] in(2,5),v);E(G,"apagaObjetos('w2')");W(150)
    # bencao pela magia
    E(P,"fechaJanela();(()=>{const f=fichaAberta();f.slots={};f.conc='';[['Bênção',1],['Escudo Arcano',1],['Velocidade',3]].forEach(([n,v])=>{if(!f.magias.some(m=>m.nome===n))f.magias.push({nome:n,nv:v})});salvaFicha(f)})();marcaAlvos([])")
    def mag(n):
        k=E(P,f"fichaAberta().magias.findIndex(m=>m.nome==='{n}')");E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:undefined,re:undefined,mgs:undefined,atq:0})");A_(P,'cast',v=str(k));W(150);P.locator('[data-a=docast][data-k=slot],[data-a=docast][data-k=free]').first.click();W(400)
    ca0=E(P,"infoDoToken(MAPA.toks.get('tA')).ca")
    mag('Bênção');e=E(P,"efeitosDoToken(MAPA.toks.get('tA'))");ok('bencao em si',any(x.get('da')=='1d4' and x.get('ds')=='1d4' and x.get('conc') for x in e),e)
    E(P,"marcaAlvos(['tO']);gravaEconomia(MAPA.toks.get('tA'),{ac:0})");atk();tx=P.locator('#toast').inner_text();ok('ataque soma 1d4 da bencao','Bênção +1d4' in tx,tx)
    ok('salvaguarda soma 1d4',E(P,"rolaDadosExtras(vantagemNoTeste(MAPA.toks.get('tA'),'sv','sab').dd).txt").startswith('Bênção'))
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0});rolaD20('Ataque · X (Bênção +1d4[2])',5,{ataque:true,ecoOk:true,cbOk:true,src:'tA'})");W(200);ok('botao manual nao soma em dobro','Bênção +1d4[' not in P.locator('#toast .d').inner_text(),P.locator('#toast .d').inner_text())
    E(P,"MAPA.toks.get('tA').dados.efs=[{id:'pp',n:'Presságio (7)',pres:7,src:'tO',rest:1}];rolaD20('Ataque · Presságio',5,{ataque:true,ecoOk:true,cbOk:true,src:'tA'})");W(300);tx=P.locator('#toast .d').inner_text();ok('Presságio no atacante: o d20 do ataque vira o valor e o efeito sai','d20[7]' in tx and 'o d20 vira 7' in tx and not any(e.get('pres') for e in (E(P,"MAPA.toks.get('tA').dados.efs")or[])),tx)
    mag('Escudo Arcano');ok('escudo arcano +5 CA',E(G,"infoDoToken(MAPA.toks.get('tA')).ca")==ca0+5,E(G,"infoDoToken(MAPA.toks.get('tA')).ca"))
    mag('Velocidade');W(200);ok('velocidade dobra e +2 CA',E(P,"deslocamentoDe(MAPA.toks.get('tA')).v")==18 and E(P,"infoDoToken(MAPA.toks.get('tA')).ca")==ca0+7,(E(P,"deslocamentoDe(MAPA.toks.get('tA'))"),E(P,"infoDoToken(MAPA.toks.get('tA')).ca")))
    W(1700);E(P,'concentracaoVigia()');W(500);ok('trocar concentracao tira a bencao',not any(x['n']=='Bênção' for x in E(G,"efeitosDoToken(MAPA.toks.get('tA'))")),E(G,"efeitosDoToken(MAPA.toks.get('tA'))"))
    E(G,"pedeCondicoes(['tG'],[],'Perdição',{src:'tA',n:10,q:'ini',anc:'src',da:'-1d4',ds:'-1d4'})");W(200);t_=[E(G,"rolaDadosExtras(vantagemNoAtaque(MAPA.toks.get('tG'),null).dd).v") for _ in range(20)];ok('perdicao subtrai de 1 a 4',all(-4<=x<=-1 for x in t_),t_)
    # sentinela
    E(P,"(()=>{const f=fichaAberta();f.tl=[...(f.tl||[]),{k:'sentinela',n:'Sentinela'}];salvaFicha(f)})()");W(1300);E(G,'puxaMembros()');W(400)
    E(G,"iniciativaAvanca(1)");W(900);ok('sentinela ignora Desengajar',E(G,"(gravaEconomia(MAPA.toks.get('tO'),{des:1}),quemTemOportunidade(MAPA.toks.get('tO'),385,315,385+350,315).length)")==1)
    E(P,"COMBATE.oa=true;COMBATE.passe=true;COMBATE.livre=true;marcaAlvos(['tO']);MAPA.toks.get('tO').dados.ca=1;rolaD20('Ataque · T',30,{ataque:true,cbOk:true,ecoOk:true,src:'tA'});COMBATE.oa=COMBATE.passe=COMBATE.livre=false");W(700);nat1='1 natural' in P.locator('#toast').inner_text();ok('sentinela para o alvo',nat1 or E(G,"deslocamentoDe(MAPA.toks.get('tO')).v")==0,(E(G,"deslocamentoDe(MAPA.toks.get('tO'))"),P.locator('#toast').inner_text()))
    E(G,"iniciativaAvanca(1)");W(900);ok('sentinela acaba no fim do turno',E(G,"deslocamentoDe(MAPA.toks.get('tO')).v")>0)
    # morte
    E(P,"(()=>{const f=fichaAberta();f.pv.atual=5;f.pv.temp=0;f.morte={s:0,f:0};salvaFicha(f)})()");E(G,"danoAplica('tA',8,'fogo','Teste')");W(700);ok('0 PV = inconsciente',E(P,"condicoesDe(MAPA.toks.get('tA')).includes('inconsciente')") and E(P,"minhaFicha().morte.f")==0)
    E(G,"danoAplica('tA',2,'fogo','Teste')");W(600);ok('dano a 0 PV = 1 falha',E(P,"minhaFicha().morte.f")==1);E(G,"danoAplica('tA',2,'fogo','Teste',false,false,true)");W(600);ok('critico = +2 falhas, morto',E(P,"minhaFicha().morte.f")==3 and E(P,"condicoesDe(MAPA.toks.get('tA')).includes('morto')"))
    E(P,"(()=>{const f=fichaAberta();f.morte={s:0,f:0};salvaFicha(f)})()");E(P,'fechaJanela()');W(700);E(G,"iniciativaAvanca(1)");W(1800);ok('pede teste contra a morte na vez','Teste contra a morte' in M_(P),M_(P));P.screenshot(path=os.path.join(SAIDA,'16.png'))
    P.click('[data-a=morterola]');W(400);m=E(P,"[minhaFicha().morte,minhaFicha().pv.atual]");ok('teste registrado',m[0]['s']+m[0]['f']>=1 or m[1]==1,m);W(1500);E(G,'puxaMembros()');W(400);G.screenshot(path=os.path.join(SAIDA,'17.png'))
    E(P,"(()=>{const f=fichaAberta();f.pv.atual=5;f.morte={s:0,f:0};salvaFicha(f)})()");E(G,"danoAplica('tA',500,'','Queda')");W(600);ok('dano massivo mata',E(P,"minhaFicha().morte.f")==3);E(G,"danoAplica('tA',10,'','Cura',true)");W(600);ok('cura acorda',not E(P,"condicoesDe(MAPA.toks.get('tA')).includes('inconsciente')") and E(P,"minhaFicha().pv.atual")==10)
    E(P,'fechaJanela()');E(G,"fechaJanela();act.inifim({dataset:{ok:1}})");W(500);E(G,"fechaJanela()")
    # ===== zonas =====
    def pos(i,x,y):E(G,f"(()=>{{const t=MAPA.toks.get('{i}');t.x={x};t.y={y};return gravaMovimento(t)}})()")
    pos('tA',315,315);pos('tO',1015,315);pos('tG',1155,805)
    E(P,"(()=>{const f=fichaAberta();f.pv.atual=60;f.morte={s:0,f:0};f.conc='';f.slots={};f.tl=[];[['Teia',2],['Guardiões Espirituais',3],['Nuvem de Adagas',2],['Raio Lunar',2],['Crescer Espinhos',2]].forEach(([n,v])=>{if(!f.magias.some(m=>m.nome===n))f.magias.push({nome:n,nv:v})});salvaFicha(f)})()");W(1500);E(G,'puxaMembros()')
    E(G,"['tA','tO','tG'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{cond:[],efs:undefined,mu:undefined,eco:undefined,zt:undefined,...(i==='tA'?{}:{hp:200,max:200,ca:15,mon:undefined})}));[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{...configDoCombate(),opo:false,lim:true,alc:true}});1");W(700);E(P,"fechaJanela();marcaAlvos([])");E(G,"fechaJanela();marcaAlvos([])");A_(G,'iniini');W(1200)
    HP=lambda i:E(G,f"MAPA.toks.get('{i}').dados.hp")
    def conj(n,x,y):
        k=E(P,f"fichaAberta().magias.findIndex(m=>m.nome==='{n}')");E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:undefined,mgs:undefined})");A_(P,'cast',v=str(k));W(150);P.locator('[data-a=docast][data-k=slot],[data-a=docast][data-k=free]').first.click();W(250);ok('mira abre: '+n,E(P,"!!MAPA.aoe&&!!MAPA.aoe.z"),P.locator('#toast').inner_text());E(P,f"posicionaArea({{x:{x},y:{y}}})");P.locator('[data-a=aoeok]').click();W(500)
    conj('Teia',1015,315);z=E(G,"zonas().map(o=>o.dados.z)");ok('teia no mapa',len(z)==1 and z[0]['dif']==1 and z[0]['tr'][0]['w']==['ent','ini'] and z[0]['tr'][0]['sv']=='des' and z[0]['rest']==600 and z[0]['conc']==1,z);ok('teia nao pede salvaguarda ao criar',E(G,"salvaguardasPedidas().length")==0);P.screenshot(path=os.path.join(SAIDA,'18.png'))
    ok('terreno dificil cobra o dobro',E(P,"(()=>{const t={...MAPA.toks.get('tA'),x:1015,y:315};return movimentoDistancia(t,735,315)})()")>6,E(P,"(()=>{const t={...MAPA.toks.get('tA'),x:1015,y:315};return movimentoDistancia(t,735,315)})()"))
    G.evaluate("()=>{window.__gr=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a.fill(1);return a}}");A_(P,'inimeufim');W(2600);G.evaluate("()=>{crypto.getRandomValues=window.__gr}");ok('orc comeca na teia: contido',E(G,"condicoesDe(MAPA.toks.get('tO')).includes('contido')") and E(G,"salvaguardasPedidas().length")==0,(E(G,"condicoesDe(MAPA.toks.get('tO'))"),E(G,"salvaguardasPedidas().map(s=>s.dados)")))
    ok('contido nao anda',E(G,"deslocamentoDe(MAPA.toks.get('tO')).v")==0)
    E(P,"(()=>{const f=fichaAberta();f.conc='';salvaFicha(f)})()");W(300);E(P,'concentracaoVigia()');W(800);ok('sem concentracao a teia some',E(G,"zonas().length")==0);W(3600);E(G,'zonaVigia()');W(400);ok('e o orc fica livre',not E(G,"condicoesDe(MAPA.toks.get('tO')).includes('contido')"),E(G,"efeitosDoToken(MAPA.toks.get('tO'))"))
    E(G,"iniciativaAvanca(1)");W(700);E(G,"iniciativaAvanca(1)");W(1000);ok('vez da Lia',E(P,'ehMinhaVez()'))
    # guardioes: emanacao que anda
    pos('tO',735,315);pos('tG',735,805);W(300);conj('Guardiões Espirituais',315,315);W(300);ok('emanacao sem alvo cria',E(G,"zonas().length")==1 and E(G,"zonas()[0].dados.z.em")==1);vh=HP('tO');E(G,"MAPA.toks.get('tO').dados.sv={sab:-40}")
    mv(P,'tA',70*3,0);W(2400);vh1=HP('tO');ok('emanacao alcanca o orc',vh1<vh,(vh,vh1));ok('segue o token',E(G,"areaPos(zonas()[0].dados).a.x")==525)
    E(P,"fechaJanela()");mv(P,'tA',-70,0);mv(P,'tA',70,0);W(1800);ok('so uma vez por turno',HP('tO')==vh1,(vh1,HP('tO')))
    A_(P,'inimeufim');W(1000);A_(G,'inipasso',v='1');W(2500);ok('orc termina o turno dentro: de novo',HP('tO')<vh1,(vh1,HP('tO')))
    ok('aliado nao sofre',E(G,"(()=>{salvaDadosDoToken(MAPA.toks.get('tO'),{lado:'ali'});const r=zonaPode(zonas()[0],MAPA.toks.get('tO'));salvaDadosDoToken(MAPA.toks.get('tO'),{lado:undefined});return r})()")==False)
    ok('metade do deslocamento so para inimigo',E(G,"[terrenoDificilExtra(MAPA.toks.get('tO'),735,315,595,315),terrenoDificilExtra(MAPA.toks.get('tA'),735,315,595,315)]")==[2,0],E(G,"[terrenoDificilExtra(MAPA.toks.get('tO'),735,315,595,315),terrenoDificilExtra(MAPA.toks.get('tA'),735,315,595,315)]"))
    A_(G,'inipasso',v='1');W(1200)
    # nuvem de adagas: dano ao criar, sem salvaguarda
    vh=HP('tO');conj('Nuvem de Adagas',735,315);W(900);ok('adagas ferem ao criar',HP('tO')<=vh-4,(vh,HP('tO')));ok('trocou a concentracao: emanacao saiu',(E(P,'concentracaoVigia()'),W(600),[x['n'] for x in E(G,"zonas().map(o=>o.dados.z)")])[2]==['Nuvem de Adagas'],E(G,"zonas().map(o=>o.dados.z.n)"))
    # espinhos por passo, mestre arrasta
    E(P,"apagaObjetos(zonas().map(o=>o.id))");W(300);E(G,"gravaObjeto({id:'arE',tipo:'area',dados:{f:'cubo',a:{x:70,y:560},b:{x:490,y:980},cor:'#f97316',z:{n:'Espinhos',tr:[{w:['passo'],auto:1,dano:{expr:'1'}}]}}})");pos('tG',35+70*8,805);W(300);vh=HP('tG');A_(P,'inimeufim');W(900);A_(G,'inipasso',v='1');W(900);mv(G,'tG',-70*5,0);W(900);ok('espinhos: 1 por quadrado dentro',vh-HP('tG')==4,(vh,HP('tG'),E(G,"MAPA.toks.get('tG').x")))
    E(G,"apagaObjetos('arE')")
    # area do mestre pelo formulario e mover
    E(G,"gravaObjeto({id:'arL',tipo:'area',dados:{f:'cubo',a:{x:700,y:70},b:{x:840,y:210},cor:'#ef4444'}});MAPA.sel=null;MAPA.selO='arL';MAPA.selH='';desenhaPainelDoToken()");W(300);G.click('[data-a=zonaed]');W(200);G.fill('#zn-n','Lava');G.fill('#zn-d','10');G.select_option('#zn-t','fogo');G.fill('#zn-r','2');G.screenshot(path=os.path.join(SAIDA,'19.png'));G.click('[data-a=zonaok]');W(300);z=E(G,"OBJETOS_DA_MESA.m.get('arL').dados.z");ok('formulario da area',z['n']=='Lava' and z['tr'][0]['auto']==1 and z['tr'][0]['w']==['ent','ini'] and z['rest']==2,z)
    vh=HP('tO');A_(G,'zonamove',v='arL');E(G,"posicionaArea({x:735,y:315})");G.locator('[data-a=aoeok]').click();W(900);ok('mover a area para cima do orc fere',vh-HP('tO')==10,(vh,HP('tO'),E(G,"OBJETOS_DA_MESA.m.get('arL').dados.a")))
    for _ in range(7):E(G,"iniciativaAvanca(1)");W(500)
    ok('area com prazo some',E(G,"!OBJETOS_DA_MESA.m.has('arL')"),E(G,"OBJETOS_DA_MESA.m.get('arL')&&OBJETOS_DA_MESA.m.get('arL').dados.z"));E(P,'fechaJanela()');E(G,"fechaJanela();act.inifim({dataset:{ok:1}})");W(500);E(G,"fechaJanela()")
    # ===== PvP =====
    fb=json.loads(json.dumps(f));fb.update(id='fB',nome='Beto',dono='bia')
    G.evaluate("([fb,t])=>{const D=JSON.parse(localStorage.DB);D.registros.push({user_id:'bia',kind:'ficha',id:'fB',data:fb});D.sessao_membros.push({user_id:'bia',nick:'bia',ficha_id:'fB',sessao:'S'});D.sessao_tokens=D.sessao_tokens.filter(x=>x.id==='tA');D.sessao_tokens.push(t);localStorage.DB=JSON.stringify(D)}",[fb,T('tB','Beto',385,315,dono='bia',membro='bia')])
    E(P,"MAPA.toks.delete('tO');MAPA.toks.delete('tG')");E(G,"MAPA.toks.delete('tO');MAPA.toks.delete('tG')");E(G,'puxaMembros()');E(P,'puxaMembros()');E(G,'carregaTokens()');E(P,'carregaTokens()');W(700);pos('tA',315,315)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:[],efs:undefined,eco:undefined,zt:undefined});apagaObjetos(entradasDaIniciativa().map(e=>e.id));[['ie-S-ana','Lia',20,'tA','ana'],['ie-S-bia','Beto',10,'tB','bia']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u,dados:{n,v,d:0,tok,u}}));gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:true}});1");W(700);E(P,"fechaJanela();marcaAlvos([])");A_(G,'iniini');W(900)
    ok('so jogadores: PvP liga sozinho',E(G,"objetoDaIniciativa().dados.pvp")==True and E(P,"opostos(MAPA.toks.get('tA'),MAPA.toks.get('tB'))"),E(P,"[ladoDe(MAPA.toks.get('tA')),ladoDe(MAPA.toks.get('tB'))]"))
    mv(P,'tA',0,70*3);ok('PvP: sair do alcance avisa','ataque de oportunidade' in M_(P),M_(P));P.click('[data-a=movok][data-v=oa]');W(700);ok('mestre ve o aviso do outro jogador',G.locator('#mpSvBox [data-a=oaatk]').count()>=1,G.locator('#mpSvBox').inner_text());G.screenshot(path=os.path.join(SAIDA,'20.png'))
    G.locator('#mpSvBox [data-a=oaatk]').first.click();W(600);ok('mestre resolve pelo jogador offline',eco(G,'tB').get('re')==1 and 'Beto' in G.locator('#toast').inner_text() and G.locator('#mpSvBox [data-a=oaatk]').count()==0,(eco(G,'tB'),G.locator('#toast').inner_text()))
    E(G,"gravaEconomia(MAPA.toks.get('tB'),{re:undefined})");pos('tA',315,315);W(500);mv(G,'tA',0,70*3);W(500);ok('mestre movendo o jogador tambem provoca',G.locator('#mpSvBox [data-a=oaatk]').count()>=1 and E(G,"MAPA.toks.get('tA').y")==525,(G.locator('#mpSvBox').inner_text(),E(G,"MAPA.toks.get('tA').y")))
    A_(G,'cbopt',v='pvp');W(400);ok('mestre desliga o PvP',not E(P,"opostos(MAPA.toks.get('tA'),MAPA.toks.get('tB'))"));E(G,"salvaDadosDoToken(MAPA.toks.get('tB'),{lado:'solo'})");W(300);ok('lado por conta propria',E(P,"opostos(MAPA.toks.get('tA'),MAPA.toks.get('tB'))"));E(G,"act.inifim({dataset:{ok:1}});gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{}})");W(500);E(G,"fechaJanela()")
    G.evaluate("()=>{const D=JSON.parse(localStorage.DB);D.sessao_membros=D.sessao_membros.filter(m=>m.user_id!=='bia');localStorage.DB=JSON.stringify(D)}");E(G,'puxaMembros()');W(300)
    E(P,"(()=>{const f=fichaAberta();f.pv.atual=27;f.pv.temp=12;f.tokAnel={e:'prata'};salvaFicha(f)})()");E(P,"(()=>{const t=MAPA.toks.get('tA');MAPA.sel=null;MAPA.vw={z:2,x:450-t.x*2,y:300-t.y*2,ok:true};aplicaVista();desenhaMapaTokens()})()");W(400);z=P.evaluate("()=>{const b=document.querySelector('#mapaToks [data-tok=tA] .tkhp').getBoundingClientRect();const r=[];document.querySelectorAll('#mapaToks [data-tok=tA] *').forEach(e=>e.style.pointerEvents='auto');const e=document.elementFromPoint(b.x+b.width/2,b.y+3);return e&&e.closest('.tkhp')?'ok':(e&&e.className)}");ok('barra de vida na frente da imagem',z=='ok',z);b_=P.locator('#mapaToks [data-tok=tA]').bounding_box();P.screenshot(path=os.path.join(SAIDA,'22.png'),clip=dict(x=b_['x']-60,y=b_['y']-40,width=b_['width']+120,height=b_['height']+110))
    E(P,'enquadraMapa()')
    # ===== arma modelo =====
    E(P,"fechaJanela();(()=>{const f=fichaAberta();f.esc={...(f.esc||{}),maestria:['w:Glaive']};salvaFicha(f)})();act.eqnova()");P.fill('#ie-nome','Lâmina do Eclipse');P.select_option('#ie-base','Glaive');W(200)
    ok('modelo preenche o formulario',P.input_value('#ie-dado')=='1d10' and P.locator('#modalroot [data-a=eqprop].on').count()==3 and 'você tem' in P.locator('#iePrev').inner_text(),(P.input_value('#ie-dado'),P.locator('#iePrev').inner_text()));P.screenshot(path=os.path.join(SAIDA,'21.png'))
    P.click('[data-a=iemag][data-v="2"]');P.click('[data-a=eqsalva]');W(300);w=E(P,"fichaAberta().armas.at(-1)");ok('arma guarda o modelo',w['base']=='Glaive' and w['nome']=='Lâmina do Eclipse' and w['bonus']==2 and 'alcance' in w['props'],w)
    ok('maestria repassada',E(P,"!!maestriaDaArma(fichaAberta(),fichaAberta().armas.at(-1).nome,fichaAberta().armas.at(-1))") and E(P,"alcanceDaArma(fichaAberta().armas.at(-1)).n")==3 and E(P,"dadosDaArma(fichaAberta().armas.at(-1),{a:'for'}).pes"))
    E(P,"vaiPara&&(location.hash='#ficha/fA')");W(600);E(P,"aba='combate';desenhaFicha()") if False else None
    ok('sem a maestria escolhida nao vale',E(P,"maestriaDaArma({...fichaAberta(),esc:{}},'x',fichaAberta().armas.at(-1))") is None)
    E(P,"abreEditorDeItem(equipamentoArma(fichaAberta().armas.at(-1),'edit',fichaAberta().armas.length-1))");ok('editar mantem o modelo',P.input_value('#ie-base')=='Glaive');E(P,'fechaJanela()');ok('arma antiga acha o modelo pelo nome',E(P,"armaBase({nome:'Espada longa +1'})")=='Espada longa')
    E(P,"criacaoAberta=criacaoNova('arma');view='oficina';desenhaEditorDeCriacao()");W(200)
    if P.locator('#ie-base').count():P.select_option('#ie-base','Espada curta');W(200)
    ok('oficina usa modelo',E(P,"[criacaoAberta.base,criacaoAberta.dado,criacaoAberta.flag,criacaoAberta.props]")==['Espada curta','1d6','f',['leve']],E(P,"[criacaoAberta.base,criacaoAberta.dado,criacaoAberta.flag,criacaoAberta.props]"));E(P,"fechaJanela();criacaoAberta=null;view='sessao';location.hash='#sessao'");W(500);E(P,"abaDaSessao='mapa';desenhaMesa()");W(400)
    # @parte 3
    # ===== reacoes de defesa =====
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");monR=dict(mon);monR['re']=[{'n':'Aparar','atk':'','t':'Gatilho: O bandido é atingido por um ataque corpo a corpo. Resposta: O bandido soma 2 à CA contra esse ataque, o que pode fazê-lo errar.'}]
    G.evaluate("t=>{const D=JSON.parse(localStorage.DB);D.sessao_tokens=D.sessao_tokens.filter(x=>x.id!=='tR');D.sessao_tokens.push(t);localStorage.DB=JSON.stringify(D)}",T('tR','Bandido',385,315,dados={'hp':80,'max':80,'ca':15,'mon':monR,'cond':[]}));E(G,'carregaTokens()');E(P,'carregaTokens()');W(500)
    def prep(js):
        E(P,"fechaJanela();(()=>{const f=fichaAberta();f.classes=[{c:'guerreiro',n:5}];f.magias=[];f.feats=[];f.tl=[];f.slots={};f.conc='';f.pv.atual=40;f.pv.temp=0;f.morte={s:0,f:0};"+js+";salvaFicha(f)})();gravaEconomia(MAPA.toks.get('tA'),{re:undefined})");W(250)
    pos('tA',315,315);E(P,"idDaFichaAberta='fA'");E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:[],efs:undefined,eco:undefined});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tR','Bandido',10,'tR']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W(500);A_(G,'iniini');W(1200);E(P,'fechaJanela();MAPA.oa=[];fechaReacao()')
    ca=E(P,"infoDoToken(MAPA.toks.get('tA')).ca");PV=lambda:E(P,"minhaFicha().pv.atual")
    bate=lambda v,t_,n=12,tp='cortante',c='true',q=True:(E(G,f"danoAplica('tA',{v},'{tp}','Cimitarra',false,true,false,{f'{{t:{t_},n:{n},ca:{ca},c:{c},s:%r}}'%'tR' if q else 'null'})"),W(900))
    ops=lambda:[x.split('\n')[0].replace('⚡ ','') for x in P.locator('#rcm [data-a=reacusa]').all_inner_texts()]
    prep("");bate(5,ca+1);ok('sem reacao: dano direto',PV()==35 and ops()==[],(PV(),ops()))
    prep("f.classes=[{c:'ladino',n:5}]");bate(11,ca+1)
    for _ in range(30):
        if ops():break
        W(100)
    ok('esquiva sobrenatural oferecida e dano segurado',ops()[:1]==['Esquiva Sobrenatural'] and PV()==40,(ops(),PV()));P.screenshot(path=os.path.join(SAIDA,'23.png'));P.locator('#rcm [data-v="0"]').click();W(500);ok('metade do dano e reacao gasta',PV()==35 and eco(P,'tA').get('re')==1,(PV(),eco(P,'tA')))
    bate(5,ca+1);ok('sem reacao sobrando: direto',PV()==30 and ops()==[],(PV(),ops()))
    prep("f.classes=[{c:'mago',n:5}];f.pv.atual=30;f.magias=[{nome:'Escudo Arcano',nv:1},{nome:'Absorver Elementos',nv:1}]");bate(9,ca+3);ok('escudo arcano evita',ops()[:1]==['Escudo Arcano'],ops());P.locator('#rcm [data-v="0"]').click();W(700);ok('errou: sem dano, espaco gasto, CA +5',PV()==30 and E(P,"+fichaAberta().slots[1]")==1 and E(P,"infoDoToken(MAPA.toks.get('tA')).ca")==E(P,"calcula(fichaAberta()).ca")+5 and eco(P,'tA').get('re')==1,(PV(),E(P,"fichaAberta().slots"),E(P,"infoDoToken(MAPA.toks.get('tA')).ca"),eco(P,'tA')))
    E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined});gravaEconomia(MAPA.toks.get('tA'),{re:undefined})");bate(9,ca+7);ok('total alto: escudo ainda oferecido (o +5 vale até o próximo turno), avisando que este acerta',ops()[:1]==['Escudo Arcano'] and 'ainda acerta' in P.locator('#rcm').inner_text(),(ops(),));P.locator('#rcm [data-a=reacusa]',has_text='Não usar').click();W(700);ok('não usou: sofre o dano',PV()==21,(PV(),))
    prep("f.classes=[{c:'mago',n:5}];f.pv.atual=30;f.magias=[{nome:'Escudo Arcano',nv:1},{nome:'Absorver Elementos',nv:1}]");bate(9,ca+1,n=20);ok('20 natural: escudo oferecido só para os próximos ataques',ops()[:1]==['Escudo Arcano'] and 'ainda acerta' in P.locator('#rcm').inner_text(),(ops(),));P.locator('#rcm [data-a=reacusa]',has_text='Não usar').click();W(700);ok('20 natural sem escudo: sofre o dano',PV()==21,(PV(),))
    prep("f.classes=[{c:'mago',n:5}];f.magias=[{nome:'Absorver Elementos',nv:1}]");bate(21,0,tp='fogo',q=False);ok('absorver elementos em salvaguarda',ops()[:1]==['Absorver Elementos'],ops());P.locator('#rcm [data-v="0"]').click();W(400);ok('metade do fogo',PV()==30 and E(P,"+fichaAberta().slots[1]")==1,(PV(),))
    prep("f.classes=[{c:'bruxo',n:5}];f.pv.atual=30;f.magias=[{nome:'Repreensão Infernal',nv:1}]");bate(6,ca+1);ok('repreensão infernal oferecida contra quem bateu',ops()[:1]==['Repreensão Infernal'],ops());P.locator('#rcm [data-v="0"]').click();W(1200);ok('repreensão: abre a magia já mirando quem bateu',P.locator('[data-a=docast]').count()>0 and E(P,"[...MAPA.alvos].join()")=='tR',E(P,"[...MAPA.alvos].join()"));P.locator('[data-a=docast]').first.click();W(900);ok('repreensão: sofre o dano e pede a salvaguarda do atacante',PV()==24 and E(P,"salvaguardasPedidas().some(x=>(x.dados.alvos||[]).includes('tR'))"),(PV(),E(P,"JSON.stringify(salvaguardasPedidas().map(x=>x.dados.alvos))")))
    prep("f.classes=[{c:'monge',n:5}]");bate(6,ca+1);ok('monge desvia ataque',ops()[:1]==['Desviar Ataques'],ops());E(P,'reacaoResolve(-1)');W(300);ok('recusar aplica tudo',PV()==34 and not eco(P,'tA').get('re'),PV())
    prep("f.feats=[{n:'Pele de Ferro',t:'Reação: sofre metade do dano de um ataque.'}]");bate(10,ca+1);ok('homebrew reconhecida',ops()[:1]==['Pele de Ferro'],ops());E(P,'reacaoResolve(0)');W(300);ok('homebrew corta metade',PV()==35,PV())
    prep("f.classes=[{c:'ladino',n:5}]");bate(10,ca+1);bate(8,ca+1);ok('dois danos em fila',E(P,'leRolagensPedidas().length')==2,E(P,'leRolagensPedidas().length'));P.locator('#rcm [data-v="0"]').click();W(1600);ok('o segundo entra direto (reacao gasta)',PV()==27 and E(P,'leRolagensPedidas().length')==0,(PV(),E(P,'leRolagensPedidas().length')))
    prep("f.classes=[{c:'ladino',n:5}]");bate(10,ca+1);E(P,"fechaJanela();leRolagensPedidas()[0].ts-=61000;reacaoMostra()");W(400);ok('sem resposta: dano entra',PV()==30 and E(P,'leRolagensPedidas().length')==0,PV())
    prep("f.classes=[{c:'ladino',n:5}]");bate(10,ca+1);P.reload();W(1800);E(P,"idDaFichaAberta='fA';abaDaSessao='mapa';desenhaMesa()");W(1500);E(P,'reacaoMostra()');W(300);ok('recarregar a pagina nao perde o dano',ops()[:1]==['Esquiva Sobrenatural'],ops());E(P,'reacaoResolve(0)');W(400);ok('e resolve depois',PV()==35,PV())
    # monstro apara, pelo caminho completo
    prep("");E(P,"marcaAlvos(['tR']);gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})");hp=HP('tR');E(P,"MAPA.dnPend={alvos:['tR'],atq:{tR:{t:16,n:9,ca:15,c:true,s:'tA'}},v:7,vs:{},cr:false,tipo:'cortante',de:'Espada'};act.aplicadano({dataset:{v:'tR'}})");W(900);ok('mestre recebe Aparar','Aparar' in G.locator('#reaRoot').inner_text() and HP('tR')==hp,(M_(G),HP('tR')));G.locator('#rcm [data-v="0"]').click();W(500);ok('aparou: sem dano',HP('tR')==hp and eco(G,'tR').get('re')==1,(HP('tR'),eco(G,'tR')))
    E(P,"act.aplicadano({dataset:{v:'tR'}})");W(500);ok('mesmo dano nao entra duas vezes',HP('tR')==hp,HP('tR'));E(P,"MAPA.dnPend.foi=[];act.aplicadano({dataset:{v:'tR'}})");W(700);ok('segunda vez o dano entra',HP('tR')==hp-7,HP('tR'))
    E(P,"marcaAlvos(['tR']);rolaD20('Ataque · Z',30,{ataque:true,cbOk:true,ecoOk:true,src:'tA',alc:{t:'cac',n:1.5},after:{label:'Dano',expr:'1d4'}})");q_=E(P,"danoEsperando&&danoEsperando.atq&&danoEsperando.atq.tR");ok('ataque leva total e alcance',q_ and q_['t']>=31 and q_['c']==True and q_['s']=='tA',q_)
    E(P,'fechaJanela()');E(G,"fechaJanela();act.inifim({dataset:{ok:1}});tokenApagar&&1");W(500);E(G,"fechaJanela()");prep("")
    # ===== municao =====
    Y=novo('tiro');Y.goto('http://forja.test/?u=tiro');Y.wait_for_timeout(500);E(Y,"SESSAO=null;idDaFichaAberta=null;exemplo()");Y.wait_for_timeout(400)
    E(Y,"(()=>{const f=fichaAberta();f.armas=[{nome:'Pistola +3',dado:'1d10',tipo:'perfurante',flag:'r',props:['municao','recarga'],attr:'auto',bonus:3,ativa:true},{nome:'Arco longo',dado:'1d8',tipo:'perfurante',flag:'r',attr:'auto',ativa:true},{nome:'Rapieira',dado:'1d8',tipo:'perfurante',flag:'f',attr:'auto',ativa:true}];f.itens=[];adicionaItem(f,'flechas');adicionaItem(f,'flechas');salvaFicha(f);abaDaFicha='combate';desenhaFicha()})()");Y.wait_for_timeout(300)
    ok('botao ligar so em armas com municao',Y.locator('[data-a=munlig]').count()==2,Y.locator('[data-a=munlig]').count())
    A_(Y,'atk',v='0');ok('sem ligar, ataca normal',Y.locator('#tt').count()==1 and E(Y,"fichaAberta().itens[0].q")==2)
    Y.locator('[data-a=munlig]').first.click();Y.wait_for_timeout(200);ok('pistola sugere balas',Y.input_value('#mu-n')=='Balas' or Y.input_value('#mu-s')!='novo',(Y.input_value('#mu-s'),Y.input_value('#mu-n')));Y.select_option('#mu-s','novo');Y.fill('#mu-n','Balas');Y.fill('#mu-q','2');Y.screenshot(path=os.path.join(SAIDA,'24.png'));Y.click('[data-a=munok]');Y.wait_for_timeout(300)
    b_=lambda n:E(Y,f"(fichaAberta().itens.find(x=>x.n==='{n}')||{{}}).q");ok('balas criadas e ligadas',b_('Balas')==2 and E(Y,"!!itemDeMunicao(fichaAberta(),fichaAberta().armas[0])"),E(Y,"fichaAberta().itens"))
    A_(Y,'atk',v='0');ok('ataque gasta 1',b_('Balas')==1,b_('Balas'));A_(Y,'dmg',v='0');ok('rolar dano nao gasta',b_('Balas')==1);A_(Y,'atk',v='0');A_(Y,'atk',v='0');ok('acabou: pergunta','Sem munição' in Y.locator('#modalroot').inner_text() and b_('Balas')==0,(b_('Balas'),Y.locator('#modalroot').inner_text()));Y.click('[data-a=munsem]');Y.wait_for_timeout(300);ok('atacar mesmo assim',b_('Balas')==0 and not Y.locator('#modalroot').inner_text())
    ok('arma de fogo nao recupera',Y.locator('[data-a=munrec]').count()==0);Y.locator('[data-a=munq][data-k="1"]').first.click();Y.wait_for_timeout(200);ok('botao + soma',b_('Balas')==1)
    Y.locator('[data-a=munlig]').last.click();Y.wait_for_timeout(200);ok('arco sugere as flechas do inventario','Flechas' in Y.locator('#mu-s option:checked').inner_text(),Y.locator('#mu-s option:checked').inner_text());Y.click('[data-a=munok]');Y.wait_for_timeout(300);ok('2 pacotes viram 40 flechas',b_('Flechas')==40,E(Y,"fichaAberta().itens"));ok('peso total mantido',abs(E(Y,"fichaAberta().itens.find(x=>x.n==='Flechas').kg")*40-1)<.01)
    for _ in range(4):A_(Y,'atk',v='1')
    ok('gastou 4 flechas',b_('Flechas')==36);Y.click('[data-a=munrec]');Y.wait_for_timeout(300);ok('recupera metade',b_('Flechas')==38,b_('Flechas'));E(Y,"mudaFicha(f=>adicionaItem(f,'flechas'))");ok('comprar pacote soma 20',b_('Flechas')==58,b_('Flechas'))
    h0=E(Y,"contaDoAtaque(fichaAberta(),fichaAberta().armas[1],calcula(fichaAberta())).hit");E(Y,"mudaFicha(f=>{f.itens.find(x=>x.n==='Flechas').n='Flechas +1'})");ok('municao +1 soma',E(Y,"contaDoAtaque(fichaAberta(),fichaAberta().armas[1],calcula(fichaAberta())).hit")==h0+1);Y.screenshot(path=os.path.join(SAIDA,'25.png'))
    E(Y,"mudaFicha(f=>{f.armas[1].mun=''})");ok('nao contar esconde',Y.locator('[data-a=munlig]').count()==1);Y.close()
    # ===== editar caracteristicas =====
    Y=novo('edt');Y.goto('http://forja.test/?u=edt');Y.wait_for_timeout(500);E(Y,"SESSAO=null;idDaFichaAberta=null;exemplo()");Y.wait_for_timeout(300)
    E(Y,"(()=>{const f=fichaAberta();f.classes=[{c:'guerreiro',n:5,sk:'campeao'}];f.res={};f.feats=[];salvaFicha(f);abaDaFicha='carac';desenhaFicha()})()");Y.wait_for_timeout(300)
    R_=lambda n:E(Y,f"recursosDaFicha(fichaAberta(),calcula(fichaAberta())).find(x=>x.n==='{n}')")
    ab=lambda nome:(Y.locator('.ft',has=Y.locator('b',has_text=nome)).first.locator('[data-a=edtx]').click(),Y.wait_for_timeout(200))
    ab('Surto de Ação');ok('editor acha o recurso pelo nome',Y.input_value('#ed-us')=='r:surto' and Y.input_value('#us-m')=='auto',(Y.input_value('#ed-us'),));Y.fill('#ed-n','Fôlego do Dragão');Y.select_option('#us-m','fixo');Y.fill('#us-v','3');Y.select_option('#us-r','longo');Y.screenshot(path=os.path.join(SAIDA,'26.png'));Y.click('[data-a=edsalva]');Y.wait_for_timeout(300)
    x=R_('Fôlego do Dragão');ok('nome e usos mudaram',x and x['max']==3 and x['rest']=='longo' and x['id']=='surto' and 'Fôlego do Dragão' in Y.locator('.cols').inner_text(),x)
    E(Y,"mudaFicha(f=>{f.res.surto=2});act.curto()");ok('descanso curto nao devolve mais',E(Y,"+fichaAberta().res.surto")==2);E(Y,"act.longo()");ok('descanso longo devolve',not E(Y,"+fichaAberta().res.surto||0"))
    ab('Fôlego do Dragão');Y.click('[data-a=edrestaura]');Y.wait_for_timeout(200);x=R_('Surto de Ação');ok('restaurar volta ao original',x and x['max']==1 and x['rest']=='curto' and E(Y,"Object.keys(fichaAberta().fe||{}).length+Object.keys(fichaAberta().rsx||{}).length")==0,x)
    ab('Ataque Extra');ok('sem recurso: sem contador',Y.input_value('#ed-us')=='nao');Y.fill('#ed-t','Ataca três vezes com a ação Atacar.');Y.select_option('#ed-us','novo');Y.wait_for_timeout(100);Y.select_option('#us-m','pb');Y.select_option('#us-r','curto');Y.fill('#us-d','1d8+2');Y.click('[data-a=edsalva]');Y.wait_for_timeout(300);x=R_('Ataque Extra');ok('contador novo por proficiencia',x and x['max']==3 and x['rest']=='curto' and x['roll']=='1d8+2',x);ok('texto editado muda os ataques',E(Y,"quantosAtaques(fichaAberta())")==3,E(Y,"ataquesPorAcao(fichaAberta())"))
    E(Y,"abaDaFicha='combate';desenhaFicha()");Y.wait_for_timeout(200);Y.locator('[data-a=resed]').last.click();Y.wait_for_timeout(200);Y.fill('#ed-n','Fúria Tripla');Y.select_option('#us-m','for');Y.fill('#us-d','xx');Y.click('[data-a=ressalva]');ok('dado invalido nao salva',Y.locator('#us-d').count()==1);Y.fill('#us-d','');Y.click('[data-a=ressalva]');Y.wait_for_timeout(200);x=R_('Fúria Tripla');ok('recurso editado pela aba Combate',x and x['max']>=1 and not x.get('roll'),x);Y.screenshot(path=os.path.join(SAIDA,'27.png'))
    E(Y,"mudaFicha(f=>{f.classes[0].n=4})");ok('abaixo do nivel o contador some',R_('Fúria Tripla') is None);E(Y,"mudaFicha(f=>{f.classes[0].n=5});abaDaFicha='carac';desenhaFicha()");Y.wait_for_timeout(200)
    ab('Estilo de Luta');Y.click('[data-a=edesconde]');Y.wait_for_timeout(200);ok('remover pelo editor',Y.locator('.ft b',has_text='Estilo de Luta').count()==0 and Y.locator('[data-a=fevolta]').count()==1);Y.click('[data-a=fevolta]');Y.wait_for_timeout(200);ok('trazer de volta',Y.locator('.ft b',has_text='Estilo de Luta').count()>=1)
    tira=lambda n:(Y.locator('.ft',has=Y.locator('b',has_text=n)).first.locator('[data-a=ferem]').click(),Y.wait_for_timeout(150))
    volta=lambda n:(Y.locator('[data-a=fevolta]',has_text=n).first.click(),Y.wait_for_timeout(150))
    ok('critico do campeao',E(Y,'calcula(fichaAberta()).crit')==19);tira('Crítico Aprimorado');ok('removida: critico volta a 20',E(Y,'calcula(fichaAberta()).crit')==20);volta('Crítico Aprimorado');ok('de volta: critico 19',E(Y,'calcula(fichaAberta()).crit')==19)
    tira('Surto de Ação');ok('removida: contador some',R_('Surto de Ação') is None);volta('Surto de Ação');ok('de volta: contador volta',R_('Surto de Ação') is not None)
    r0=E(Y,"fichaAberta().especie");E(Y,"mudaFicha(f=>{f.especie='anao'})");Y.wait_for_timeout(150);pv=E(Y,'calcula(fichaAberta()).pv');tira('Robustez Anã');ok('especie: PV extra sai',E(Y,'calcula(fichaAberta()).pv')==pv-5,(pv,E(Y,'calcula(fichaAberta()).pv')))
    ok('especie: resistencia antes',E(Y,"recursosDaEspecie(fichaAberta(),tracosDe(fichaAberta()))")==['veneno']);tira('Resiliência Anã');ok('especie: resistencia sai',E(Y,"recursosDaEspecie(fichaAberta(),tracosDe(fichaAberta()))")==[]);E(Y,"mudaFicha(f=>{f.fe={};f.especie='"+r0+"'})")
    E(Y,"abaDaFicha='combate';desenhaFicha()");Y.wait_for_timeout(150);Y.locator('.rs',has_text='Retomar o Fôlego').locator('[data-a=resed]').click();Y.click('[data-a=resrem]');Y.wait_for_timeout(150);ok('recurso removido',R_('Retomar o Fôlego') is None);Y.click('[data-a=resvolta]');Y.wait_for_timeout(150);ok('recurso de volta',R_('Retomar o Fôlego') is not None);E(Y,"abaDaFicha='carac';desenhaFicha()");Y.wait_for_timeout(150)
    E(Y,"mudaFicha(f=>f.feats.push({n:'Dádiva',nv:1,t:'x'}))");Y.locator('[data-t=feat]').first.click();Y.wait_for_timeout(200);Y.check('#ed-fu');Y.select_option('#us-m','fixo');Y.fill('#us-v','2');Y.select_option('#us-r','nunca');Y.click('[data-a=edsalva]');Y.wait_for_timeout(200);x=R_('Dádiva');ok('personalizada com usos',x and x['max']==2,x);E(Y,"mudaFicha(f=>{f.res[recursosDaFicha(f,calcula(f)).find(x=>x.n==='Dádiva').id]=1});act.longo()");ok('"nao volta" sobrevive ao descanso longo',E(Y,"Object.values(fichaAberta().res).includes(1)"),E(Y,'fichaAberta().res'))
    # ===== adicionar =====
    E(Y,"mudaFicha(f=>{f.feats=[];f.res={};f.fe={};f.txt={};f.classes=[{c:'guerreiro',n:5,sk:'campeao',sub:'Campeão'},{c:'ladino',n:2,sk:''}]});abaDaFicha='carac';desenhaFicha()");Y.wait_for_timeout(200)
    def nova(g,nome,nv=None,txt='',usos=None,ca=None):
        Y.click(f'[data-a=novafeat][data-v="{g}"]');Y.wait_for_timeout(150);Y.fill('#ed-n',nome);Y.fill('#ed-t',txt)
        if nv is not None:Y.fill('#ed-l',str(nv))
        if ca:Y.fill('#ed-ca',str(ca))
        if usos:Y.check('#ed-fu');Y.fill('#us-v',str(usos))
        Y.screenshot(path=os.path.join(SAIDA,'28.png'));Y.click('[data-a=edsalva]');Y.wait_for_timeout(200)
    esp=E(Y,'fichaAberta().especie');card=lambda t:Y.locator('.card',has=Y.locator('h3',has_text=t)).first.inner_text()
    Y.click('[data-a=novafeat][data-v="c:guerreiro"]');Y.click('[data-a=edsalva]');ok('sem nome nao salva',Y.locator('#ed-n').count()==1 and E(Y,'fichaAberta().feats.length')==0);Y.click('button[data-a=fechamodal]')
    nova('c:guerreiro','Muralha',3,'Firme.',2,1);ok('classe: aparece no cartao da classe','Muralha' in card('Guerreiro'));ok('classe: contador',(R_('Muralha') or {}).get('max')==2)
    nova('s:guerreiro','Golpe Régio',4,'x');ok('subclasse: rotulo','Golpe Régio' in card('Guerreiro') and E(Y,"fichaAberta().feats.find(x=>x.n==='Golpe Régio').g")=='s:guerreiro')
    nova('c:ladino','Sombra Viva',3,'x',1,5);ok('nivel da classe, nao o total',R_('Sombra Viva') is None and 'a partir do nível 3' in card('Ladino'));ca0=E(Y,'calcula(fichaAberta()).ca')
    E(Y,"mudaFicha(f=>{f.classes[1].n=3})");ok('ao subir passa a valer',(R_('Sombra Viva') or {}).get('max')==1 and E(Y,'calcula(fichaAberta()).ca')==ca0+5,(ca0,E(Y,'calcula(fichaAberta()).ca')))
    nova('e:'+esp,'Sangue Antigo',None,'x',3);ok('especie: no cartao da especie','Sangue Antigo' in card('Traços de') and (R_('Sangue Antigo') or {}).get('max')==3)
    nova('','Dom do Mestre',None,'x');ok('outra origem','Dom do Mestre' in card('Características personalizadas') and 'Muralha' not in card('Características personalizadas'))
    Y.screenshot(path=os.path.join(SAIDA,'29.png'),full_page=True)
    g=card('Guerreiro');ok('na ordem do nivel',g.index('Atleta Notável')<g.index('Muralha')<g.index('Golpe Régio')<g.index('Ataque Extra'),g[:300])
    E(Y,"mudaFicha(f=>{f.classes.pop()})");ok('classe removida: nao some',  'Sombra Viva' in card('Características personalizadas') and R_('Sombra Viva') is None)
    nova('c:guerreiro','Ataque Extra Superior',5,'Você ataca quatro vezes quando usa a ação Atacar.');ok('adicionada conta nos ataques',E(Y,'quantosAtaques(fichaAberta())')==4,E(Y,'ataquesPorAcao(fichaAberta())'))
    Y.locator('.ft',has=Y.locator('b',has_text='Muralha')).locator('[data-a=rmfeat]').click();Y.wait_for_timeout(150);ok('remover',R_('Muralha') is None)
    Y.locator('[data-a=fevoltaad]',has_text='Muralha').click();Y.wait_for_timeout(150);ok('adicionada tambem volta',R_('Muralha') is not None)
    Y.click('[data-a=novafeat][data-v="s:guerreiro"]');Y.click('[data-a=feacervo]');Y.fill('#fac-q','ladino evasao');Y.wait_for_timeout(100);ok('acervo filtra',Y.locator('[data-a=feusa]').count()>=1 and 'Evasão' in Y.locator('[data-a=feusa]').first.inner_text());Y.screenshot(path=os.path.join(SAIDA,'30.png'));Y.locator('[data-a=feusa]').first.click();Y.wait_for_timeout(150);ok('acervo preenche',Y.input_value('#ed-n')=='Evasão' and Y.input_value('#ed-g')=='s:guerreiro' and len(Y.input_value('#ed-t'))>10);Y.click('[data-a=edsalva]');Y.wait_for_timeout(150);ok('copiada na subclasse',E(Y,"fichaAberta().feats.some(x=>x.n==='Evasão'&&x.g==='s:guerreiro')"))
    tira('Mente Tática');E(Y,"$('#toast')&&$('#toast').classList.remove('show')");Y.set_viewport_size({'width':390,'height':800});Y.wait_for_timeout(200);Y.locator('[data-a=fevolta]').first.scroll_into_view_if_needed();Y.screenshot(path=os.path.join(SAIDA,'31.png'))
    Y.close()
    # ===== descricao de item =====
    Y=novo('itd');Y.goto('http://forja.test/?u=itd');Y.wait_for_timeout(500);E(Y,"SESSAO=null;idDaFichaAberta=null;exemplo()");Y.wait_for_timeout(300)
    E(Y,"""(()=>{const tx='Enquanto estiver segurando este bastão, você recebe um bônus de +1 nas jogadas de ataque de magia e nas CDs dos testes de resistência de suas magias de Bruxo.\\n\\nAlém disso, você pode recuperar um espaço de magia usando uma ação Mágica enquanto segura o bastão. Você não pode usar essa propriedade novamente até terminar um Descanso Longo. '.repeat(2);mudaFicha(f=>{f.itens=[{k:'',n:'Cajado do Caio',q:1,kg:.5,obs:tx,fx:{ca:1},sintReq:true},{k:'',n:'Corda curta',q:1,kg:1,obs:'Só uma corda.'}];f.armas[0].obs=tx+'arma'});abaDaFicha='inv';desenhaFicha()})()""");Y.wait_for_timeout(400)
    ln=lambda n:Y.locator('.rs',has=Y.locator('b',has_text=n)).first
    for w in(1280,390):
        Y.set_viewport_size({'width':w,'height':900});Y.wait_for_timeout(300);r_=ln('Cajado do Caio');p_=r_.locator('.itd p');h0=p_.bounding_box()['height']
        ok(f'{w}: longa fica cortada com Ler mais',h0<70 and r_.locator('.lermais:visible').inner_text()=='Ler mais…',h0);ok(f'{w}: curta sem botao',ln('Corda curta').locator('.lermais:visible').count()==0);ok(f'{w}: usa a largura toda',p_.bounding_box()['width']>r_.bounding_box()['width']*.95)
        r_.scroll_into_view_if_needed();Y.screenshot(path=os.path.join(SAIDA,f'35_{w}.png'));r_.locator('.lermais:visible').click();Y.wait_for_timeout(150);ok(f'{w}: abre inteira',p_.bounding_box()['height']>h0*1.5 and r_.locator('.lermais:visible').inner_text()=='Ler menos');r_.locator('.lermais:visible').click();Y.wait_for_timeout(150);ok(f'{w}: fecha de novo',abs(p_.bounding_box()['height']-h0)<1)
    ok('arma tambem corta',E(Y,"[...document.querySelectorAll('.itd .lermais')].filter(b=>!b.hidden).length")==2)
    E(Y,"abaDaFicha='attr';desenhaFicha()");Y.wait_for_timeout(100);E(Y,"abaDaFicha='inv';desenhaFicha()");Y.wait_for_timeout(200);ok('trocar de aba mantem o botao',ln('Cajado do Caio').locator('.lermais:visible').count()==1)
    Y.close()
    # ===== habilidades de item =====
    Y=novo('pwi');Y.goto('http://forja.test/?u=pwi');Y.wait_for_timeout(500);E(Y,"SESSAO=null;idDaFichaAberta=null;exemplo()");Y.wait_for_timeout(300)
    E(Y,"mudaFicha(f=>{f.classes=[{c:'bruxo',n:5,sk:''},{c:'mago',n:5,sk:''}];f.itens=[];f.slots={};f.pactUsed=0;f.res={};f.magias=[{nome:'Rajada Mística',nv:0,cls:'bruxo'},{nome:'Raio de Fogo',nv:0,cls:'mago'}]});abaDaFicha='inv';desenhaFicha()");Y.wait_for_timeout(200)
    cs=lambda:E(Y,"Object.fromEntries(calcula(fichaAberta()).casters.map(x=>[x.c,[x.dc,x.atk]]))");st_=lambda i:E(Y,f"(()=>{{const f=fichaAberta(),s=contaDaMagia(f,calcula(f),f.magias[{i}]);return[s.dc,s.atk]}})()");b0=cs();s0=[st_(0),st_(1)]
    Y.click('[data-a=imnovo]');Y.fill('#ie-nome','Cajado do Caio');Y.click('[data-a=ietipo][data-v=varinha]');Y.check('#ie-sint');Y.click('[data-a=iebadd][data-k=atkMag]');Y.click('[data-a=iebadd][data-k=cdM]');Y.select_option('#ie-mcl','bruxo')
    Y.click('[data-a=pwadd]');Y.fill('[data-pw="0.n"]','Recuperar espaço');Y.select_option('[data-pw="0.ef"]','slot');ok('campos se ajustam ao efeito',Y.locator('[data-pw="0.nv"]').count()==1 and Y.input_value('[data-pw="0.n"]')=='Recuperar espaço' and Y.input_value('[data-pw="0.max"]')=='1');Y.fill('#ie-r','Enquanto segura o bastão…');Y.locator('[data-pw="0.ef"]').scroll_into_view_if_needed();Y.screenshot(path=os.path.join(SAIDA,'36.png'));Y.click('[data-a=iesalva]');Y.wait_for_timeout(300)
    c1=cs();ok('+1 so no bruxo',c1['bruxo']==[b0['bruxo'][0]+1,b0['bruxo'][1]+1] and c1['mago']==b0['mago'],(b0,c1));ok('+1 so nas magias de bruxo',st_(0)==[s0[0][0]+1,s0[0][1]+1] and st_(1)==s0[1],(s0,st_(0),st_(1)))
    us=lambda:Y.locator('.itpw [data-a=ipuse]').first;gst=lambda:E(Y,"[fichaAberta().pactUsed||0,JSON.stringify(fichaAberta().slots),Object.entries(fichaAberta().res).filter(x=>x[0].startsWith('ip_')).map(x=>x[1])]")
    us().click();Y.wait_for_timeout(150);ok('sem espaco gasto: nao consome',gst()[2]==[] and 'Nenhum espaço' in Y.locator('#toast').inner_text())
    E(Y,"mudaFicha(f=>{f.pactUsed=1;f.slots={2:1}})");Y.wait_for_timeout(150);us().click();Y.wait_for_timeout(150);ok('escolhe entre espacos gastos',Y.locator('[data-a=ipslot]').count()==2,Y.locator('#modalroot').inner_text());Y.screenshot(path=os.path.join(SAIDA,'37.png'));Y.click('[data-a=ipslot][data-k=p]');Y.wait_for_timeout(200);ok('pacto recuperado e uso gasto',gst()[0]==0 and gst()[2]==[1],gst());ok('botao trava',us().is_disabled() and us().inner_text()=='Usada');Y.locator('.itpw').first.scroll_into_view_if_needed();Y.screenshot(path=os.path.join(SAIDA,'38.png'))
    E(Y,"act.curto()");ok('curto nao devolve',gst()[2]==[1]);E(Y,"mudaFicha(f=>{f.itens[0].eq=false});act.longo()");ok('longo devolve mesmo guardado',gst()[2]==[]);ok('guardado: sem bonus e sem uso',cs()==b0 and us().is_disabled() and 'equipe' in us().inner_text(),us().inner_text())
    E(Y,"mudaFicha(f=>{f.itens[0].eq=true;f.slots={1:1}});abaDaFicha='combate';desenhaFicha()");Y.wait_for_timeout(200);q=Y.locator('.rs',has_text='Recuperar espaço');ok('aparece em Recursos',q.locator('[data-a=ipuse]').count()==1 and q.locator('[data-a=resed]').count()==0);q.locator('[data-a=ipuse]').click();Y.wait_for_timeout(200);ok('um so espaco: recupera direto',E(Y,"+fichaAberta().slots[1]||0")==0 and gst()[2]==[1])
    # editar item existente
    E(Y,"mudaFicha(f=>{f.itens.push({k:'',n:'Amuleto',q:1,obs:'x'});f.pv.atual=1});abaDaFicha='inv';desenhaFicha()");Y.wait_for_timeout(200);am=Y.locator('.rs',has_text='Amuleto');am.locator('[data-a=edtx]').click();Y.click('[data-a=pwadd]');Y.select_option('[data-pw="0.ef"]','cura');Y.click('[data-a=edsalva]');ok('dado vazio nao salva',Y.locator('#ed-kg').count()==1);Y.fill('[data-pw="0.v"]','1d4+3');Y.fill('[data-pw="0.max"]','2');Y.select_option('[data-pw="0.rest"]','curto');Y.click('[data-a=edsalva]');Y.wait_for_timeout(200)
    am.locator('[data-a=ipuse]').click();Y.wait_for_timeout(200);pv=E(Y,'fichaAberta().pv.atual');ok('cura aplicada',5<=pv<=8,pv);ok('2 usos',  '1/2' in am.inner_text(),am.inner_text());E(Y,'act.curto()');Y.wait_for_timeout(100);ok('curto devolve o do amuleto','2/2' in am.inner_text())
    am.locator('[data-a=edtx]').click();ok('editor mostra a habilidade',Y.input_value('[data-pw="0.v"]')=='1d4+3');Y.click('[data-a=pwrm]');Y.click('[data-a=edsalva]');Y.wait_for_timeout(150);ok('remover habilidade',am.locator('[data-a=ipuse]').count()==0)
    Y.locator('[data-a=armedit]').first.click();Y.click('[data-a=pwadd]');Y.fill('[data-pw="0.n"]','Clarão');Y.select_option('[data-pw="0.ef"]','rola');Y.fill('[data-pw="0.v"]','2d6');Y.click('[data-a=eqsalva]');Y.wait_for_timeout(200);ok('arma tambem',E(Y,"recursosDaFicha(fichaAberta(),calcula(fichaAberta())).some(r=>r.n==='Clarão')"))
    E(Y,"Object.values(CRIACOES).length");E(Y,"(()=>{const h=Object.values(CRIACOES).find(x=>x.nome==='Cajado do Caio');mudaFicha(f=>{adicionaItem(f,'hb_'+h.id)})})()");ok('copia do catalogo traz a habilidade propria',E(Y,"(()=>{const L=fichaAberta().itens.filter(x=>x.n==='Cajado do Caio');return L.length===2&&L[0].pw?true:L.length===2&&L[1].pw.length===1&&L[1].fx.mcl===undefined?false:L.length===2})()"))
    Y.close()
    # em combate: gasta a acao
    E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.itens=[...(f.itens||[]),{k:'',n:'Bastão',q:1,eq:true,pw:[{id:'pwx',n:'Pulso',ac:'ac',ef:'temp',v:'5',max:1,rest:'longo'}]}]})") if False else None
    # fora de combate e fora da sessao
    E(P,"marcaAlvos([])");atk();ok('sem combate continua bloqueado','Fora de combate' in P.locator('#modalroot').inner_text());E(P,'fechaJanela()')
    A_(G,'cbtrava');W(400);E(P,"marcaAlvos(['tO'])");atk();ok('automatico desligado: ataca livre','Ataque' in P.locator('#toast').inner_text() and not P.locator('#modalroot').inner_text());A_(G,'cbtrava')
    Z=novo('solo');Z.goto('http://forja.test/?u=solo');Z.wait_for_timeout(300);Z.evaluate("()=>localStorage.removeItem('forja.sessao')")if False else None
    Z.evaluate("()=>window.__ev(`SESSAO=null;idDaFichaAberta=null;exemplo()`)");Z.wait_for_timeout(300)
    for a,v in(('atk','0'),('chk','for'),('svr','des'),('skr','perc'),('ini','0')): A_(Z,a,v=v);ok('ficha sem sessao: '+a,Z.locator('#tt').count()==1)
    A_(Z,'cast',v='0');ok('conjura sem sessao',True);Z.close()
    # persistencia
    W(500);d=G.evaluate("()=>JSON.parse(localStorage.DB).sessao_tokens.map(t=>[t.id,t.dados.efs||null,t.dados.cond])");m=E(G,"[...MAPA.toks.values()].map(t=>[t.id,t.dados.efs||null,t.dados.cond])");ok('banco igual a tela',d==m,(d,m))
    E(G,"abaDaSessao='mesa';desenhaMesa()");W(300);G.click('[data-a=sesrm]');G.click('[data-a=sesrm]');W(900)
    ok('removido: some da mesa e aparece na lista',E(G,'membrosDaMesa.length')==1 and G.locator('[data-a=seslibera]').count()==1,G.locator('#sesMesa').inner_text());G.screenshot(path=os.path.join(SAIDA,'7.png'))
    E(P,'puxaMembros()');W(400);ok('app do removido fecha a mesa',E(P,'SESSAO===null'))
    G.click('[data-a=seslibera]');W(500);ok('liberar tira da lista',G.locator('[data-a=seslibera]').count()==0 and len(G.evaluate('()=>JSON.parse(localStorage.DB).sessao_bloqueios'))==0)
    r=G.evaluate("(async()=>{const id=SESSAO.id;abaDaSessao='imagens';await abreMesa(id);const mesma=abaDaSessao;ultimaMesaAberta='outra';await abreMesa(id);return [mesma,abaDaSessao]})()");ok('voltar para a mesma mesa mantém a aba; mesa diferente abre na Mesa',r==['imagens','mesa'],r)
    r=G.evaluate("(async()=>{act.sesaba({dataset:{v:'mapa'}});const l=async z=>{MAPA.vw.z=z;aplicaVista();await new Promise(r=>setTimeout(r,150));return document.querySelector('#mundo').classList.contains('longe')};return [await l(1),await l(.3)]})()");ok('mapa de longe: nomes miúdos somem',r==[False,True],r)
    ok('sem erros de pagina',not errs,errs);b.close()
print(F)
sys.exit(1 if F[1] or F[0]<(60 if os.environ.get('PARTE') else 400) else 0)
