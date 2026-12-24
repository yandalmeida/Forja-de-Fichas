"""Um jogador mal-intencionado põe código em cada campo que grava. Nada pode virar elemento na tela dos outros. Uso: python testes/injecao.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5},{'c':'mago','n':5}]; f['sis']='2024'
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
    JS=r"""async()=>{const E=s=>window.__ev(s),B=p=>`"'><img src=x class=INJ data-p=${p.replace(/[^\w.]/g,'_')}>`,acha=new Map(),quebra=new Map();
    const copia=x=>JSON.parse(JSON.stringify(x)),folhas=(o,p=[],r=[])=>{if(o&&typeof o==='object'){for(const k in o)folhas(o[k],[...p,k],r)}else r.push(p);return r},poe=(o,p,v)=>{let x=o;for(const k of p.slice(0,-1))x=x[k];x[p[p.length-1]]=v};
    const ve=(nm,p)=>{document.querySelectorAll('.INJ').forEach(e=>{acha.set(nm+':'+p.join('.'),(e.closest('[id]')||{}).id||'?');e.remove()})};
    const TELAS=[`abaDaSessao='mapa';desenhaMesa()`,`desenhaMapaTokens()`,`MAPA.iniAb=true;desenhaIniciativa()`,`MAPA.iniTab='ordem';desenhaIniciativa()`,`MAPA.sel='tA';MAPA.selH='';desenhaPainelDoToken()`,`MAPA.sel='tA';MAPA.selMais=true;MAPA.selH='';desenhaPainelDoToken()`,`act.mpmonver({dataset:{v:'tA'}})`,`fechaJanela();MAPA.sel=null;desenhaPainelDoToken()`,`economiaHTML&&0`,`abaDaSessao='mesa';desenhaMesa()`,`abaDaSessao='imagens';desenhaMesa()`];
    const roda=(nm,p,ext=[])=>{for(const t of[...TELAS,...ext]){try{E(t)}catch(e){quebra.set(nm+':'+p.join('.')+' '+t.slice(0,30),String(e).slice(0,90))}ve(nm,p)}try{E('fechaJanela()')}catch(e){}};
    const testa=(nm,base,aplica,ext)=>{for(const p of folhas(base)){for(const tipo of['mais','so']){const o=copia(base);let x=o;for(const k of p)x=x[k];poe(o,p,tipo==='mais'?String(x??'')+B(p.join('.')):B(p.join('.')));E('seguro')(o);try{aplica(o)}catch(e){quebra.set(nm+':'+p.join('.')+' aplica',String(e).slice(0,90))}roda(nm,p,ext)}}try{aplica(copia(base))}catch(e){}};
    const n0={};
    // token do jogador: colunas e dados
    const tk={id:'tA',sessao:'S',dono:'ana',membro:null,nome:'Lia',cor:'#ff0000',img:'data:image/png;base64,AA',img2:'data:image/png;base64,AA',x:315,y:315,tam:1,oculto:false,dados:{hp:10,max:20,temp:3,ca:'15',res:'fogo',imu:'frio',vul:'ácido',lado:'ali',nota:'x',cond:['caido','exaustao'],exa:2,alt:3,ex:1,per:{a:1},luz:{r:3,r2:6,cor:'#fff'},auras:[{n:'Aura',r:3,cor:'#00ff00',sv:1,res:'frio'}],efs:[{id:'e1',n:'Bênção',src:'tO',cond:['cego'],n_:1,r:2,q:'fim',anc:'tO',conc:1,mag:'Bênção',ca:1,ac:1,sv:1,per:{v:'1d6',tp:'fogo',q:'ini'},dd:{ac:'1d4',sv:'1d4'},tx:'t'}],eco:{k:'x',ac:1,bo:0,re:0,mv:3,atq:1,rcs:['Pistola']},mu:{dia:{'re.0':1},lend:1,rec:{'ac.0':1}},mon:{nome:'M',tipo:'fera',tam:'médio',al:'neutro',desl:'9 m',pv:'20 (3d8)',ca:'12',nd:'1',sens:'visão',idi:'comum',per:'x',sv:'des +2',res:'fogo',imu:'frio',vul:'ácido',imuC:'Envenenado',at:{for:16,des:10,con:10,int:8,sab:8,car:8},tr:[{n:'Traço (1/dia)',t:'texto'}],ac:[{n:'Garra',atk:'5',a:'for',dano:'1d6',td:'cortante',dano2:'1d4',td2:'fogo',t:'texto',al:'1,5 m',sv:'des',cd:'12'},{n:'Conjuração',t:'CD de salvaguarda 12: — À vontade: Luz, Raio — 1/dia cada: Bola de Fogo'}],bo:[{n:'B',t:'t'}],re:[{n:'R',t:'t'}],le:[{n:'L',t:'t'}]}}};
    testa('token',tk,o=>{E('window.__o=0');window.__t=o;E(`(()=>{const o=window.__t;MAPA.toks.set('tA',o)})()`)},[`abreJanela(mapaTokenJanelaHTML(MAPA.toks.get('tA')))`]);
    E(`MAPA.toks.set('tA',{...window.__t,membro:'ana',dados:{}})`);
    // objetos que um jogador pode criar
    const O=(id,tipo,dados)=>({id,sessao:'S',tipo,dono:'ana',oculto:false,dados});
    for(const o of[O('ie-S-ana','ie',{n:'Lia',v:20,d:2,tok:'tA',u:'ana',gn:'x',toks:['tA']}),O('ar1','area',{f:'circ',n:'Bola',cor:'#ff0000',a:{x:100,y:100},b:{x:200,y:100},larg:2,z:{n:'Z',src:'tA',mag:'Bola',cond:['cego'],rest:2,cor:'#0f0',tr:[{q:'ent',sv:'des',cd:12,cond:['cego'],dano:{expr:'1d6',tipo:'fogo'}}]}}),O('ds1','des',{k:'texto',t:'oi',cor:'#ff0000',w:4,pts:[[1,1],[50,50]]}),O('ds2','des',{k:'livre',cor:'#ff0000',w:4,pts:[[1,1],[50,50]]}),O('nt1','nota',{t:'oi',x:100,y:100,cor:'#f00',ic:'📌'}),O('sv1','sv',{at:'des',cd:12,nome:'Bola',alvos:['tA','tO'],cond:['cego'],dano:{expr:'1d6',tipo:'fogo',metade:true},de:'Lia',src:'tA',ts:Date.now()}),O('svr1','svr',{sv:'sv1',tok:'tA',v:12,n:10,ok:true,det:'d20',nm:'Lia'}),O('cn1','cnd',{tok:'tO',add:['cego'],tira:[],de:'Lia',ts:Date.now(),oa:{id:'x',n:'Lia',w:'Espada',alvo:'tA'}}),O('dn1','dano',{tok:'tO',v:3,tp:'fogo',de:'Lia',nm:'x',ts:Date.now()})]){window.__b=o;testa(o.tipo+' '+o.id,o,x=>{window.__t=x;E(`OBJETOS_DA_MESA.m.set(window.__b.id,window.__t)`);try{E(`desenhaObjetos&&desenhaObjetos()`)}catch(e){}},[`typeof desenhaSalvaguardas==='function'&&desenhaSalvaguardas()`]);E(`OBJETOS_DA_MESA.m.delete(window.__b.id)`)}
    // chat, rolagens, imagens e membros
    const ses=(nm,v,o,ext)=>testa(nm,o,x=>{window.__t=x;E(`${v}=[window.__t]`)},ext);
    ses('rolagem','rolagensDaMesa',{id:5,sessao:'S',user_id:'ana',nick:'ana',personagem:'Lia',label:'Ataque',total:'18',det:'d20',nat:20,secreta:false,criada:new Date().toISOString()},[`typeof renderRols==='function'&&renderRols()`]);
    ses('imagem','imagensDaMesa',{id:5,sessao:'S',user_id:'ana',nick:'ana',legenda:'l',titulo:'t',mini:'data:image/png;base64,AA',criada:new Date().toISOString()},[`abreImagem(5)`]);
    ses('chat','mensagensDaMesa',{id:5,sessao:'S',user_id:'ana',nick:'ana',personagem:'Lia',texto:'oi **a**',criada:new Date().toISOString()},[`typeof renderChat==='function'&&renderChat()`,`act.chatdock&&act.chatdock({dataset:{}})`]);
    // mensagens do canal ao vivo, sem passar pelo banco
    const fala=(ev,fn,o)=>testa('aviso '+ev,o,x=>{window.__t=x;E(fn)});
    fala('rp','(()=>{try{ouveReacoesPedidas(window.__t)}catch(e){}})()',{k:'q',id:'x1',tp:'cm',e:'tO',u:'gm',de:'ana',ds:{a:'tA',n:'Bola',nv:3,raiz:'tA'}});E('REACOES_PEDIDAS.fila=[];REACOES_PEDIDAS.ped.forEach(s=>s.fim(null))');
    fala('rs','resumoPoe(window.__t)',{tok:'tO',v:3,s:'tA',ko:1});fala('rsm','abreJanela(resumoHTML(window.__t,false))',{L:[['Lia',1,2,3,4]],r:2,min:3});
    fala('fxa','mostraEfeitoVisual(window.__t,true)',{u:'ana',t:'a',k:'fogo',de:'tA',para:['tO'],a:{x:1,y:1},b:{x:5,y:5},tx:'3',cor:'#f00'});fala('ping','mostraPing(window.__t)',{x:10,y:10,n:'Lia',cor:'#f00',u:'ana'});fala('alvo',`(()=>{const p=window.__t;MAPA.alvosOut[p.u]=p;desenhaMapaTokens()})()`,{u:'ana',n:'Lia',cor:'#f00',ids:['tO'],ts:Date.now()});fala('abate','abateRecebe(window.__t)',{id:'tO',n:'Orc',por:'Lia',x:1,y:1,cor:'#f00'});fala('rg',`(()=>{const p=window.__t;MAPA.rgOut[p.u]=p;try{mpRgRender()}catch(e){}})()`,{u:'ana',a:{x:1,y:1},b:{x:9,y:9},n:'Lia',cor:'#f00',t:Date.now()});
    // o que o mestre manda para os jogadores
    testa('mesa',{id:'S',nome:'Mesa',mestre:'gm',souMestre:true,tema:{cor:'#ff0000',esc:1},tema_v:1,fundo:'data:image/png;base64,AA'},o=>{window.__t=o;E('Object.assign(SESSAO,window.__t);mesaAplica()')},[`abreJanela(mesaModalHTML())`]);E(`SESSAO.fundo=null`);
    testa('mapa',{w:1500,h:1050,grade:{on:true,cel:70,ox:0,oy:0,m:1.5,cor:'escura'},fog:''},o=>{window.__t=o;E('MAPA.meta&&Object.assign(MAPA.meta,window.__t)')});E(`MAPA.meta&&Object.assign(MAPA.meta,window.__t)`);
    return{acha:[...acha],quebra:[...quebra].slice(0,400)}}"""
    E(G,"clearInterval(relogioDaMesa);puxaMembros=async()=>{};puxaRolagens=async()=>{};carregaTokens=async()=>{}") if E(G,"typeof relogioDaMesa!=='undefined'") else None
    R=G.evaluate(JS);print(len(R['acha']),'pontos de injeção');[print('  ',a,'em',o) for a,o in R['acha'][:80]];print(len(R['quebra']),'quebras');[print('  ',a,o) for a,o in R['quebra'][:25]]
    ok('nenhum campo do banco ou do canal vira elemento',not R['acha'],R['acha'][:5])
    # ponta a ponta, sem chamar a limpeza à mão: banco e canal
    G.reload();G.wait_for_timeout(1500);E(G,"abaDaSessao='mapa';desenhaMesa()");W(1200);BAD="1\\\"'><img src=x class=INJ onerror=window.__x=1>"
    E(P,"SUPABASE.from('sessao_objs').insert({id:'arZ',sessao:'S',tipo:'area',dono:'ana',oculto:false,dados:{f:'circ',cor:'#f00',a:{x:\""+BAD+"\",y:5},b:{x:50,y:5}}}).then(()=>{})");E(P,"mandaParaMesa('obj',{o:{id:'dsZ',sessao:'S',tipo:'des',dono:'ana',oculto:false,dados:{k:'livre',cor:'#f00',w:4,pts:[[\""+BAD+"\",1],[2,3]]}}})");W(600);E(G,"carregaObjetosDaMesa()");W(900)
    ok('gravado no banco e mandado pelo canal: chega limpo',E(G,"OBJETOS_DA_MESA.m.has('arZ')&&OBJETOS_DA_MESA.m.has('dsZ')") and G.locator('.INJ').count()==0 and not G.evaluate('window.__x'),E(G,"JSON.stringify([...OBJETOS_DA_MESA.m.keys()])"))
    ok('textos com aspas e sinais continuam iguais',E(G,"JSON.stringify(seguro({n:\"D'Artagnan <3\",t:'a \"b\"',tr:[{n:\"Olho d'água\",t:'x < y'}]}))")==json.dumps({'n':"D'Artagnan <3",'t':'a "b"','tr':[{'n':"Olho d'água",'t':'x < y'}]},ensure_ascii=False,separators=(',',':')))
    ok('ficha comum passa pela limpeza sem mudar',E(P,"(()=>{const f=clone(minhaFicha()),a=JSON.stringify(f);return JSON.stringify(seguro(f))===a})()"))
    # a ficha de outro jogador, aberta pelo mestre, em todas as abas
    JF=r"""async f=>{const E=s=>window.__ev(s),acha=new Map();let q=0,n=0;f.tl=[{k:'elemental'},{k:'alerta'}];f.ignE=['fogo'];f.dfx=f.dfx||[];f.tfAtiva='';f.notas='n';f.foto='data:image/png;base64,AA';f.tema={cor:'#ff0000'};f.itens=[{n:'Anel',q:1,p:1,eq:1,sint:1,k:'',obs:'Resistência a fogo',cg:1,cgm:3,pw:[{n:'P',t:'t',u:1,max:2,r:'dia'}],fx:{ca:1}},...(f.itens||[]).slice(0,1)];f.fe=[{n:'Extra',t:'t',u:1,l:1,c:'guerreiro'}];f.armas[0].obs='o';f.magias=[{nome:'Bola de Fogo',nv:3,obs:'o',usos:{u:0,max:1}},{nome:'Caseira',nv:1,def:{d:'t',dado:'1d6',kind:'DES',tipo:'fogo'}}];
    const fo=(o,p=[],r=[])=>{if(o&&typeof o==='object'){for(const k in o)fo(o[k],[...p,k],r)}else r.push(p);return r},L=fo(f);E(`view='ficha';['inicio','nova','oficina','sessao','novidades'].forEach(v=>$('#v-'+v).hidden=true);$('#v-ficha').hidden=false`);
    for(const p of L){for(const so of[0,1]){const o=JSON.parse(JSON.stringify(f));let x=o;for(const k of p.slice(0,-1))x=x[k];const k=p[p.length-1];x[k]=(so?'':String(x[k]??''))+`"'><img src=x class=INJ>`;E('seguro')(o);window.__t=o;n++;let r=0;for(const t of['geral','combate','carac','magias','inv','notas','perso']){try{E(`(()=>{const f=arrumaFicha(clone(window.__t));f.id='zz';fichas.zz=f;idDaFichaAberta='zz';abaDaFicha='${t}';desenhaFicha()})()`)}catch(e){r=1}if(document.querySelector('.INJ')){acha.set(p.join('.')+(so?' so':''),t);document.querySelectorAll('.INJ').forEach(e=>e.remove())}}q+=r;
      try{E(`(()=>{const m=membrosDaMesa.find(x=>x.user_id==='ana');m.ficha=window.__t;m.ficha.updatedAt=Math.random();delete fichasEmCache.ana;$('#v-ficha').insertAdjacentHTML('beforeend',abaMesaHTML()+iniFake())})()`)}catch(e){try{E(`$('#v-ficha').insertAdjacentHTML('beforeend',abaMesaHTML())`)}catch(e){}}if(document.querySelector('.INJ')){acha.set(p.join('.')+(so?' so':''),'mesa');document.querySelectorAll('.INJ').forEach(e=>e.remove())}}}
    return{acha:[...acha],q,n}}"""
    G.evaluate("s=>window.__ev(s)","fechaJanela()");fx=json.loads(E(G,"JSON.stringify(membrosDaMesa.find(x=>x.user_id==='ana').ficha)"));R2=G.evaluate(JF,fx);print('ficha:',R2['n'],'variações,',len(R2['acha']),'pontos,',R2['q'],'quebras');[print('  ',a,'em',o) for a,o in R2['acha'][:80]]
    ok('nenhum campo da ficha vira elemento',not R2['acha'],R2['acha'][:5]);b.close()
print(F);sys.exit(1 if F[1] else 0)
