"""Montaria na mesa: Encontrar Montaria cria o corcel, montar, mover junto, imagem montado, desmontar e queda a 0 PV. Uso: python testes/montaria.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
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
    f=json.loads(s.evaluate('''()=>window.__ev(`exemplo();JSON.stringify(norm(clone(Object.values(fichas)[0])))`)'''))
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'paladino','n':5,'sk':''}],sis='2024',slots={},magias=[{'nome':'Encontrar Montaria','nv':2}])
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=k.get('tam',1),oculto=False,dados=k.get('dados',{}))
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tU','Urso',700,700,tam=2,dados={'hp':30,'max':30,'ca':11,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{window.__ev("act")[a]({dataset:d})}',[a,d]),W(400))
    for g in(G,P): E(g,"sesAba='mapa';renderSessao()")
    W(900);E(P,"cur=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MP.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))
    cor=lambda g:next((t for t in st(g) if t['d'].get('corcelDe')=='fA'),None)
    # 1) Encontrar Montaria cria o corcel
    E(P,"doCast(0,'slot',2)");W(600)
    ok('2024: pergunta o tipo do corcel',P.locator('[data-a=corceltipo]').count()==3)
    E(P,"act.corceltipo({dataset:{v:'cel',l:'2'}})");W(1200)
    c=cor(P);ok('conjurar cria o corcel',c is not None,st(P))
    if c: ok('corcel grande, da jogadora, CA 12 e 25 PV (2024, 2º)',c['tam']==2 and c['dono']=='ana' and c['d'].get('ca')==12 and c['d'].get('max')==25 and c['nome']=='Corcel Celestial de Lia',c)
    ok('mestre vê o corcel',cor(G) is not None)
    ok('deslocamento do corcel 18 m',E(P,"velDe(MP.toks.get('%s')).v"%c['id'])==18)
    E(P,"doCast(0,'slot',3)");W(500);E(P,"act.corceltipo({dataset:{v:'cel',l:'3'}})");W(900);ok('conjurar de novo renova o mesmo corcel (3º: CA 13, 35 PV)',len([t for t in st(P) if t['d'].get('corcelDe')=='fA'])==1 and cor(P)['d'].get('ca')==13 and cor(P)['d'].get('max')==35,cor(P))
    cid=c['id']
    # 2) montar
    E(P,"MP.sel='tA';mpToksRender()");W(300)
    ok('botão Montar no painel',P.locator('[data-a=montar][data-m="%s"]'%cid).count()==1)
    ok('urso do mestre longe não aparece',P.locator('[data-a=montar][data-m="tU"]').count()==0)
    A_(P,'montar',v='tA',m=cid);W(600)
    a=next(t for t in st(P) if t['id']=='tA');c=cor(P)
    ok('montada: posição do cavaleiro = montaria',a['d'].get('mont')==cid and (a['x'],a['y'])==(c['x'],c['y']),(a,c))
    ok('mestre vê montado',E(G,"mpInfo(MP.toks.get('tA')).mont")==cid and E(G,"mpInfo(MP.toks.get('%s')).cav"%cid)=='tA')
    ok('selo de montado no token',P.locator('[data-tok=tA] .tkmont').count()==1)
    ok('iniciativa mostra montado',"montado em" in E(G,"iniInfo({dados:{tok:'tA'}}).re"))
    # 3) mover a montaria leva o cavaleiro
    E(P,"(()=>{const t=MP.toks.get('%s');t.x=700;t.y=490;return movGrava(t)})()"%cid);W(1200)
    a=next(t for t in st(P) if t['id']=='tA');ok('mover a montaria leva o cavaleiro',(a['x'],a['y'])==(700,490),a)
    dbx=E(P,"JSON.parse(localStorage.getItem('DB')).sessao_tokens.find(t=>t.id==='tA')");ok('posição do cavaleiro gravada',(dbx['x'],dbx['y'])==(700,490),dbx)
    ok('mestre vê o cavaleiro junto',json.loads(E(G,"JSON.stringify([MP.toks.get('tA').x,MP.toks.get('tA').y])"))==[700,490])
    # arrastar o cavaleiro é recusado
    E(P,"(()=>{const t=MP.toks.get('tA');MP.drag={id:'tA',x0:t.x,y0:t.y,moved:true};t.x=315;t.y=315;return mpDragFim()})()");W(500)
    a=next(t for t in st(P) if t['id']=='tA');ok('arrastar o cavaleiro não separa da montaria',(a['x'],a['y'])==(700,490) and E(P,'MP.sel')==cid,a)
    # arrastar o cavaleiro com o mouse move a montaria e ele junto
    bx=P.locator('[data-tok=tA]').bounding_box();P.mouse.move(bx['x']+bx['width']/2,bx['y']+bx['height']/2);P.mouse.down();P.mouse.move(bx['x']+bx['width']/2+80,bx['y']+bx['height']/2,steps=8);P.mouse.up();W(900)
    a=next(t for t in st(P) if t['id']=='tA');m_=next(t for t in st(P) if t['id']==cid);ok('arrastar o cavaleiro leva a montaria',(a['x'],a['y'])==(m_['x'],m_['y']) and m_['x']!=700,(a,m_))
    # 4) imagem montado
    E(P,"ftokSet('fA',f=>{f.tokImgMont='%s'})"%PNG);E(P,"mpToksRender()");W(700)
    ok('imagem montado no cavaleiro',E(P,"mpInfo(MP.toks.get('tA')).imgMont")==True and PNG[:40] in E(P,"document.querySelector('[data-tok=tA] .tki').style.backgroundImage"))
    ok('cavaleiro do tamanho da montaria e montaria escondida',E(P,"document.querySelector('[data-tok=tA]').style.width")==E(P,"document.querySelector('[data-tok=\"%s\"]').style.width"%cid) and E(P,"document.querySelector('[data-tok=\"%s\"]').classList.contains('montH')"%cid))
    E(P,"MP.sel='tA';mpToksRender()");W(300);A_(P,'montsel',v=cid);ok('selecionar montaria pelo painel',E(P,'MP.sel')==cid)
    # 5) desmontar
    A_(P,'desmontar',v='tA');W(600)
    a=next(t for t in st(P) if t['id']=='tA');c=cor(P)
    ok('desmontou ao lado',not a['d'].get('mont') and (a['x'],a['y'])!=(c['x'],c['y']) and max(abs(a['x']-c['x']),abs(a['y']-c['y']))<=106,(a,c))
    ok('montaria aparece de novo',not E(P,"document.querySelector('[data-tok=\"%s\"]').classList.contains('montH')"%cid))
    # 6) montaria a 0 PV derruba
    A_(P,'montar',v='tA',m=cid);W(500);ok('montou de novo',E(P,"MP.toks.get('tA').dados.mont")==cid)
    E(G,"mpDadosSalva(MP.toks.get('%s'),{hp:0})"%cid);W(1500)
    a=next(t for t in st(P) if t['id']=='tA')
    ok('montaria a 0 PV: cavaleiro cai',not a['d'].get('mont') and 'caido' in (a['d'].get('cond') or []),a)
    ok('aviso com cair de pé',P.locator('#toast [data-a=montpe]').count()==1)
    A_(P,'montpe',v='tA');W(500);ok('cair de pé tira o Caído','caido' not in (E(P,"MP.toks.get('tA').dados.cond") or []))
    # 7) montaria removida desfaz o vínculo
    E(G,"mpDadosSalva(MP.toks.get('%s'),{hp:20})"%cid);W(600);A_(P,'montar',v='tA',m=cid);W(500)
    E(P,"tokApagar(['%s'])"%cid);W(1200);ok('montaria removida: cavaleiro desmonta',not E(P,"(MP.toks.get('tA').dados||{}).mont"))
    # 8) 2014 e Oficina
    E(P,"minhaFicha().sis='2014';doCast(0,'slot',2)");W(1000);c=cor(P);ok('2014: corcel de cavalo de guerra (CA 11, 19 PV)',c and c['d'].get('ca')==11 and c['d'].get('max')==19,c)
    E(P,"modal(ftokEdHTML('fA'))");W(300);ok('Oficina: botão de imagem montado',P.locator('[data-ftokm]').count()==1 and P.locator('[data-k=tokImgMont]').count()==1)
    ok('Oficina: botão de imagem da montaria',P.locator('[data-ftokc]').count()==1)
    E(P,"closeModal&&closeModal();const f=minhaFicha();f.tokImgCorcel=%s;save(f);doCast(0,'slot',2)"%json.dumps(PNG));W(1200);c=cor(P)
    ok('montaria com a imagem escolhida',c and E(P,"MP.imgs['%s']"%c['id'])==PNG,c and E(P,"(MP.imgs['%s']||'').slice(0,40)"%c['id']))
    # combate: montar custa metade do deslocamento no turno
    E(G,"moSalva({id:'ie-S-ana',tipo:'ie',dono:'ana',dados:{n:'Lia',v:20,d:0,tok:'tA',u:'ana'}});moSalva({id:'ini-S',tipo:'ini',dados:{on:true,r:1,vez:'ie-S-ana',cid:'c1',tt:{'ie-S-ana':1}}})");W(900)
    c=cor(P)
    A_(P,'montar',v='tA',m=c['id']);W(600);ok('no turno, montar gasta metade do deslocamento',E(P,"MP.toks.get('tA').dados.mont")==c['id'] and abs(E(P,"+ecoDe(MP.toks.get('tA')).mv")-E(P,"velDe(MP.toks.get('tA')).v/2"))<.01,E(P,"[ecoLig(MP.toks.get('tA')),ecoDe(MP.toks.get('tA')),velDe(MP.toks.get('tA'))]"))
    E(P,"ecoSet(MP.toks.get('tA'),{mv:velDe(MP.toks.get('tA')).v-1})");W(400);A_(P,'desmontar',v='tA');W(400);ok('sem deslocamento: não desmonta',E(P,"MP.toks.get('tA').dados.mont")==c['id'])
    # tipos do corcel (2024): Toque Curativo do celestial; Olhar Funesto do infernal
    E(P,"const f=minhaFicha();f.sis='2024';save(f)");W(300);E(P,"corcelCria(minhaFicha(),3,'cel')");W(1000)
    c=cor(P);ok('corcel celestial: ataque radiante 1d8+3',c['d'].get('corTipo')=='cel' and c['d'].get('aqr',{}).get('tp')=='radiante' and c['d']['aqr']['d']=='1d8+3',c['d'])
    E(P,"MP.alvos=new Set();const t=MP.toks.get('tA');t.dados={...(t.dados||{}),hp:1};mpDadosSalva(t,{hp:1})");W(300)
    E(P,"const f=minhaFicha();f.pv.atual=1;save(f)");W(300);A_(P,'coracao',v=c['id']);W(700)
    ok('Toque Curativo cura o cavaleiro e gasta o uso',E(P,"minhaFicha().pv.atual")>1 and E(P,"MP.toks.get('%s').dados.corUso"%c['id'])==1,[E(P,"minhaFicha().pv.atual"),E(P,"MP.toks.get('%s').dados.corUso"%c['id'])])
    ok('painel mostra o Toque Curativo usado',E(P,"corcelHTML(MP.toks.get('%s'),true).includes('usado')"%c['id']))
    E(P,"act.longo()");W(700);ok('descanso longo devolve o Toque Curativo',not E(P,"MP.toks.get('%s').dados.corUso"%c['id']))
    E(P,"corcelCria(minhaFicha(),2,'dem')");W(1000);c=cor(P);E(P,"const u=MP.toks.get('tU'),m=MP.toks.get('%s');u.x=m.x+210;u.y=m.y;MP.alvos=new Set(['tU'])"%c['id']);A_(P,'coracao',v=c['id']);W(800)
    sv=E(P,"JSON.stringify([...MO.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome==='Olhar Funesto').map(o=>o.dados))")
    ok('corcel infernal: Olhar Funesto pede SAB e gasta o uso',c['d'].get('corTipo')=='dem' and 'amedrontado' in sv and E(P,"MP.toks.get('%s').dados.corUso"%c['id'])==1,sv[:200])
    E(P,"MO.m.forEach((o,k)=>{if(o.tipo==='sv')MO.m.delete(k)})")
    # Abjurar Inimigos (9º, 2024): alvo longe recusa; perto pede SAB e gasta Canalizar Divindade
    E(P,"const f=minhaFicha();f.sis='2024';f.classes=[{c:'paladino',n:9,sk:''}];f.res={};save(f)");W(300)
    E(P,"const t=MP.toks.get('tU');t.x=1400;t.y=1000;const a=MP.toks.get('tA');a.x=70;a.y=70");E(P,"MP.alvos=new Set(['tU']);act.abjurar()");W(500);ok('Abjurar: alvo a mais de 18 m recusado',E(P,"+(F().res.canal_p||0)")==0,E(P,"JSON.stringify([F().res,F().classes,minhaFicha()===F(),tokQuad(MP.toks.get('tA'),MP.toks.get('tU')),MP.toks.get('tA').x,MP.toks.get('tA').y])"))
    E(P,"const t=MP.toks.get('tU'),a=MP.toks.get('tA');t.x=a.x+140;t.y=a.y");W(300)
    E(P,"MP.alvos=new Set(['tU']);act.abjurar()");W(900)
    sv=E(P,"JSON.stringify([...MO.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados))")
    ok('Abjurar: pede salvaguarda de SAB e gasta Canalizar',E(P,"+(F().res.canal_p||0)")==1 and '"at":"sab"' in sv and '"cd":%d'%E(P,"(c=>8+c.pb+c.m.car)(calc(F()))") in sv and 'amedrontado' in sv,sv[:300])
    # Sentido Divino (2024: ação bônus, 1 Canalizar Divindade): acha mortos-vivos a até 18 m
    W(1500);E(P,"MO.m.forEach((o,k)=>{if(o.tipo==='sv')MO.m.delete(k)})");E(P,"const t=MP.toks.get('tU'),a=MP.toks.get('tA');t.x=a.x+280;t.y=a.y;t.dados={...t.dados,mon:{tipoM:'Morto-vivo'}};const f=minhaFicha();f.res={};save(f)");W(300)
    E(P,"act.sentido()");W(150);tx=P.locator('#toast').inner_text()
    ok('Sentido Divino: acha o morto-vivo perto e gasta Canalizar',E(P,"+(F().res.canal_p||0)")==1 and 'Urso' in tx and 'morto-vivo' in tx,[E(P,"JSON.stringify(F().res)"),tx[:200]])
    E(P,"const t=MP.toks.get('tU'),a=MP.toks.get('tA');t.x=a.x+1400");W(200);E(P,"act.sentido()");W(500);tx=P.locator('#toast').inner_text()
    ok('Sentido Divino: nada além de 18 m',E(P,"+(F().res.canal_p||0)")==2 and 'Nenhum' in tx,tx[:200])
    ok('Sentido Divino: botão no Canalizar Divindade (2024)',E(P,"(f=>recursosHTML(f,calc(f)).includes('Sentido Divino</button>'))(minhaFicha())"))
    # Vínculo Vital: cura de magia de 1º+ no cavaleiro também cura o corcel ao lado
    E(P,"corcelCria(minhaFicha(),2,'cel')");W(1200);c=cor(P)
    E(P,"const m=MP.toks.get('%s'),a=MP.toks.get('tA');m.x=a.x+70;m.y=a.y;mpDadosSalva(m,{hp:2})"%c['id']);W(500)
    E(P,"MP.dnPend={alvos:['tA'],v:4,cura:1,tipo:'',de:'Curar Ferimentos',nv:1};act.aplicadano({dataset:{v:'todos'},disabled:false,textContent:''})");W(1200)
    ok('Vínculo Vital: corcel a 1,5 m recupera o mesmo',E(P,"MP.toks.get('%s').dados.hp"%c['id'])==6,E(P,"JSON.stringify(MP.toks.get('%s').dados)"%c['id'])[:200])
    E(P,"MP.dnPend={alvos:['tA'],v:3,cura:1,tipo:'',de:'Palavra',nv:0};act.aplicadano({dataset:{v:'todos'},disabled:false,textContent:''})");W(1000)
    ok('Vínculo Vital: truque não conta',E(P,"MP.toks.get('%s').dados.hp"%c['id'])==6)
    # Crítico Brutal (bárbaro 2014) e dado só no crítico
    ok('dado só no crítico: fora do crítico não entra',all(E(P,"rollExpr('1d12c',false).total")==0 for _ in range(3)))
    ok('dado só no crítico: no crítico entra sem dobrar',E(P,"(r=>/2d6\\[/.test(r.det)&&/1d6\\[/.test(r.det)&&!/2d6.*2d6/.test(r.det))(rollExpr('1d6+1d6c',true))"),E(P,"rollExpr('1d6+1d6c',true).det"))
    ok('Crítico Brutal: 2 dados da arma no 13º (corpo a corpo)',E(P,"(()=>{const f=clone(minhaFicha());f.sis='2014';f.classes=[{c:'barbaro',n:13,sk:''}];const x={nome:'Machado grande',base:'Machado grande',tipo:'cortante',dado:'1d12'};const c=calc(f),k=atkOf(f,x,c);return xtraDe(f,c,x,k).cx||String(k.dmg)})()")=='2d12c')
    ok('Crítico Brutal: não vale à distância',E(P,"(()=>{const f=clone(minhaFicha());f.sis='2014';f.classes=[{c:'barbaro',n:13,sk:''}];const x={nome:'Arco longo',base:'Arco longo',tipo:'perfurante',dado:'1d8',flag:'r'};const c=calc(f),k=atkOf(f,x,c);return xtraDe(f,c,x,k).cx||''})()")=='')
    # Invocar Fera: escolhe a forma, cria o espírito com a ficha do círculo e some quando a concentração acaba
    E(P,"MO.m.forEach((o,k)=>{if(o.tipo==='sv')MO.m.delete(k)});const f=minhaFicha();f.magias=[...(f.magias||[]),{nome:'Invocar Fera',nv:2}];f.conc='Invocar Fera';save(f)");W(300)
    E(P,"invCria(minhaFicha(),3,'invocar fera',null,'Invocar Fera')");W(500)
    ok('Invocar Fera: pergunta a forma (Ar, Terra, Água)',P.locator('[data-a=invforma]').count()==3)
    P.locator('[data-a=invforma][data-v=Terra]').click();W(1500)
    inv=E(P,"JSON.stringify([...MP.toks.values()].filter(t=>t.dados&&t.dados.invMag).map(t=>({id:t.id,d:t.dados})))")
    iv=json.loads(inv)
    ok('Invocar Fera (3º): espírito com CA 14, 35 PV e Dilacerar 1d8+7',len(iv)==1 and iv[0]['d']['ca']==14 and iv[0]['d']['hp']==35 and iv[0]['d']['mon']['ac'][0]['dano']=='1d8+7',inv[:300])
    ok('Invocar Fera: ataque com o bônus de magia de quem conjurou',iv and iv[0]['d']['mon']['ac'][0]['atk']==E(P,"spStats(minhaFicha(),calc(minhaFicha()),{}).atk"))
    E(G,"moSalva({id:'ini-'+SES.id,tipo:'ini',dados:{on:true,vez:'',r:1}})");E(P,"moSalva({id:'ie-'+SES.id+'-ana',tipo:'ie',dono:'ana',dados:{n:'Lia',v:20,d:2,tok:'tA',u:'ana'}})");W(1200)
    E(P,"invCria(minhaFicha(),3,'invocar fera','Ar','Invocar Fera')");W(1200)
    ie=E(P,"JSON.stringify(iniEnts().map(e=>[e.dados.n,e.dados.v,e.dados.tok]))")
    ok('em combate, o espírito entra na iniciativa logo depois de quem conjurou',(lambda L:len(L)>=2 and L[0][2]=='tA' and str(L[1][0]).startswith('Espírito'))(json.loads(ie)),ie)
    ok('conjurar de novo troca o espírito em vez de criar outro',len(json.loads(E(P,"JSON.stringify([...MP.toks.values()].filter(t=>t.dados&&t.dados.invMag).map(t=>t.id))")))==1 and E(P,"[...MP.toks.values()].find(t=>t.dados&&t.dados.invMag).dados.hp")==25)
    E(P,"const t=[...MP.toks.values()].find(t=>t.dados&&t.dados.invMag);mpDadosSalva(t,{ts:0});const f=minhaFicha();f.conc='';save(f)");W(400);E(P,"concMinha()");W(1500)
    ok('espírito some quando a concentração acaba',len(json.loads(E(P,"JSON.stringify([...MP.toks.values()].filter(t=>t.dados&&t.dados.invMag).map(t=>t.id))")))==0)
    ok('as 9 invocações montam uma ficha válida em todas as formas',E(P,"Object.keys(INV_MAG).every(k=>Object.keys(INV_MAG[k].formas).every(fm=>{const m=invMon(k,fm,9,{atk:7});return m.ca>10&&m.pv>0&&m.ac.length&&m.ac.every(a=>/^\\d+d\\d+\\+\\d+$/.test(a.dano)&&a.td&&a.td!=='*')}))"))
    # Maestria em Armas (2024) na mesa
    E(P,"const u=MP.toks.get('tU'),a=MP.toks.get('tA');u.x=a.x+70;u.y=a.y");W(300)
    E(P,"mstAplica({k:'lentidao',n:'Lentidão',mod:3,cd:13,tp:'cortante'},MP.toks.get('tA'),[MP.toks.get('tU')],['tU'])");W(1500)
    ok('Lentidão: alvo com −3 m de deslocamento',E(G,"efsDe(MP.toks.get('tU')).some(e=>+e.vp===-3)"),E(G,"JSON.stringify(efsDe(MP.toks.get('tU')))"))
    E(P,"mstAplica({k:'afligir',n:'Afligir',mod:3,cd:13,tp:'cortante'},MP.toks.get('tA'),[MP.toks.get('tU')],['tU'])");W(1500)
    ok('Afligir: vantagem só para quem acertou',E(G,"efsDe(MP.toks.get('tU')).some(e=>e.vx&&e.src==='tA')") and E(G,"vanAtk(MP.toks.get('tA'),MP.toks.get('tU')).v.includes('Afligir')"),[E(G,"JSON.stringify(efsDe(MP.toks.get('tU')).map(e=>[e.n,e.vx,e.src]))"),E(G,"JSON.stringify(vanAtk(MP.toks.get('tA'),MP.toks.get('tU')))")])
    hp0=E(G,"MP.toks.get('tU').dados.hp")
    E(P,"mstAplica({k:'raspao',n:'Raspão',mod:3,cd:13,tp:'cortante'},MP.toks.get('tA'),[MP.toks.get('tU')],[])");W(1500)
    ok('Raspão: erro ainda causa o modificador',E(G,"MP.toks.get('tU').dados.hp")==hp0-3,[hp0,E(G,"MP.toks.get('tU').dados.hp")])
    ok('mstDe acha a maestria da arma (2024)',E(P,"(()=>{const f=clone(minhaFicha());f.sis='2024';f.classes=[{c:'guerreiro',n:1,sk:''}];f.esc={maestG:['w:Machado de batalha']};const x={nome:'Machado de batalha',base:'Machado de batalha',tipo:'cortante'};const c=calc(f);const k=atkOf(f,x,c);const m=mstDe(f,x,k,c);return m&&m.k})()")=='derrubar',E(P,"Object.keys(ESC.G).filter(k=>/maest/.test(k)).join()"))
    # ações bônus de classe no painel do turno
    E(P,"const f=minhaFicha();f.sis='2024';f.classes=[{c:'monge',n:2,sk:''}];f.res={};save(f)");W(400)
    ok('painel do turno mostra Defesa Paciente e Passo do Vento',E(P,"(()=>{const b=(v,n)=>v;return ecoClasseHTML(MP.toks.get('tA'),b)})()")=='pacivento')
    E(P,"ecoClasse(MP.toks.get('tA'),'paci')");W(700)
    ok('Defesa Paciente gasta 1 foco',E(P,"+(minhaFicha().res.foco||0)")==1,E(P,"JSON.stringify(minhaFicha().res)"))
    # Inspiração de Bardo: dar a um aliado e somar depois do d20
    E(P,"const f=minhaFicha();f.classes=[{c:'bardo',n:1,sk:''}];f.res={};save(f)");W(400)
    E(P,"const u=MP.toks.get('tU'),a=MP.toks.get('tA');u.x=a.x+140;u.y=a.y;if(ecoK(a))ecoSet(a,{bo:0});MP.alvos=new Set(['tU']);act.bidar()");W(1500)
    ok('Inspiração dada: efeito no aliado e uso gasto',E(G,"efsDe(MP.toks.get('tU')).some(e=>e.bi==='d6')") and E(P,"+(minhaFicha().res.insp||0)")==1,[E(G,"JSON.stringify(efsDe(MP.toks.get('tU')).map(e=>e.n))"),E(P,"+(minhaFicha().res.insp||0)"),E(P,"JSON.stringify(ecoK(MP.toks.get('tA'))&&ecoDe(MP.toks.get('tA')))"),P.locator('#toast').inner_text()[:100]])
    E(P,"efPoe(MP.toks.get('tA'),[],'Inspiração de Bardo',{src:'tU',bi:'d6',n:10,q:'ini'})");W(800)
    E(P,"show({label:'Teste',total:10,nat:9,det:''})");W(300)
    ok('botão de somar aparece depois do d20',P.locator('[data-a=biusa]').count()==1)
    P.locator('[data-a=biusa]').click();W(800)
    tt=int(P.locator('#tt').inner_text() or 0)
    ok('somou o dado e gastou a inspiração',11<=tt<=16 and not E(P,"!!biMeu()"),tt)
    # Marca do Caçador presa ao alvo
    E(P,"const f=minhaFicha();f.classes=[{c:'patrulheiro',n:2,sk:''}];f.dmgX={};f.marcaAlvo=null;f.armas=[{nome:'Espada longa',dado:'1d8',tipo:'cortante'}];save(f);cur=f.id");W(400)
    E(P,"MP.alvos=new Set(['tU']);act.dxtog({dataset:{v:'marca'}})");W(600)
    ok('marca guarda o alvo',E(P,"minhaFicha().marcaAlvo")=='tU')
    X="(()=>{const f=F(),c=calc(f),x=f.armas[0];return xtraDe(f,c,x,atkOf(f,x,c)).labs.join()})()"
    com=E(P,X);E(P,"MP.alvos=new Set(['tA'])");sem=E(P,X)
    ok('dado da marca só contra o alvo marcado','Marca' in com and 'Marca' not in sem,[com,sem])
    E(P,"const f=minhaFicha();f.classes=[{c:'ladino',n:5,sk:''}];save(f)");W(400)
    ok('Golpe Ardiloso no painel do ladino 5',E(P,"ecoClasseHTML(MP.toks.get('tA'),(v)=>v+' ')").startswith('ardil'))
    E(P,"MO.m.forEach((o,k)=>{if(o.tipo==='sv')MO.m.delete(k)});MP.alvos=new Set(['tU']);act.ardil({dataset:{id:'tA',v:'ven'}})");W(900)
    sv=E(P,"JSON.stringify([...MO.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados))")
    ok('Golpe Ardiloso (Veneno) pede CON e envenena',"envenenado" in sv and '"at":"con"' in sv,sv[:200])
    ok('sem erros de página',not errs,errs[:3])
    b.close()
print('\n%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
