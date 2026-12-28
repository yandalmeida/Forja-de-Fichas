"""Mistico na mesa: disciplinas e talentos psionicos no combate automatico (mod/ficha/257). Uso: python testes/mistico_na_mesa.py"""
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
    f.update(classes=[{'c':'bruxo','n':5}],especie='humano',nome='Lia',res={},pactUsed=0,dmgX={},feats=[],tl=[],insp=False,conc='',itens=[],defesa=[],pv={'atual':60,'temp':0},attr={'for':10,'des':16,'con':14,'int':10,'sab':16,'car':18})
    f['armas']=[{'nome':'Arco longo','base':'Arco longo','dado':'1d8','tipo':'perfurante','flag':'r','attr':'auto','prof':True,'ativa':True},{'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','ativa':True}]
    MG={'bruxo':[('Rajada Mística',0),('Raio de Bruxa',1),('Bruxaria',1),('Banimento',4)],'mago':[('Bola de Fogo',3),('Orbe Cromático',1),('Alterar-se',2),('Imobilizar Pessoa',2)],'mistico':[],'monge':[],'cavdragao':[]}
    MG['cacador']=MG['bruxo'];MG['ninja']=MG['espadachim']=MG['mago']
    f['magias']=[{'nome':n,'nv':v,'cls':'bruxo','prep':True} for n,v in MG['bruxo']]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':200,'max':200,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',455,315,dados={'hp':200,'max':200,'ca':12,'cond':[]}),T('tK','Kobold',315,455,dados={'hp':200,'max':200,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W(700)
    E(P,"idDaFichaAberta='fA'")
    def tem(*ks): J(P,"(()=>{const f=fichas.fA;f.armas=[];f.itens=[];f.res={};f.defesa=[];f.defArm='';f.defEsc='';%s.forEach(k=>{ganhaItemDoCatalogo(f,k,17)});f.armas.forEach(a=>a.sint=true);f.defesa.forEach(d=>d.sint=true);f.itens.forEach(x=>{x.eq=true;x.sint=true});salvaFicha(f);return 1})()"%json.dumps(['m_'+k for k in ks]));E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})");W(450)
    def espera(f,t=6000):
        a=time.time()
        while time.time()-a<t/1000:
            if f(): return True
            W(150)
        return False
    tx=lambda:P.locator('#modalroot').inner_text()
    marca=lambda *a:(E(P,"MAPA.alvos.clear();%s.forEach(a=>MAPA.alvos.add(a));desenhaMapa()"%json.dumps(list(a))),W(200))
    eco=lambda:(E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})"),W(600))
    dado=lambda n,g=P:E(g,"window.__c=window.__c||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(!%d)return window.__c(a);a.fill(%d);return a};0"%(n,max(0,n-1)))
    hpm=lambda t='tO':J(G,"MAPA.toks.get('%s').dados.hp"%t)
    fic=lambda:J(P,"[fichas.fA.pv,fichas.fA.res,fichas.fA.slots,fichas.fA.dmgX]")
    toast=lambda g=P:g.locator('#toast').inner_text().replace(chr(10),' | ')
    ef=lambda t,n:[e for e in J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%t) if e['n']==n]
    svs=lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados)")
    aviso=lambda:toast()+' '+P.locator('#sesAv').inner_text()
    def nova(cl,nv,sis,sk='',**k):
        E(P,"MAPA.aoe=null;MAPA.tele=null;fechaJanela()");E(G,"OBJETOS_DA_MESA.m.forEach((o,k)=>{if(['sv','area','zona','svr'].includes(o.tipo))apagaObjetos([k])});['tO','tG','tK','tA'].forEach(t=>salvaDadosDoToken(MAPA.toks.get(t),{hp:t==='tA'?undefined:200,cond:[],efs:[],eco:undefined}));lugar={tA:[315,315],tO:[385,315],tG:[455,315],tK:[315,455]}".replace('lugar={','window.__l={')+";Object.entries(window.__l).forEach(([t,[x,y]])=>{const o=MAPA.toks.get(t);o.x=x;o.y=y;gravaMovimento(o)});1")
        J(P,"(Object.assign(fichas.fA,%s),['contaCinzenta','magiaNaArma','formaAlterada'].filter(c=>!(%s).includes(c)).forEach(c=>delete fichas.fA[c]),COMBATE.us={},COMBATE.atacou=null,salvaFicha(fichas.fA),1)"%(json.dumps({'sis':sis,'classes':[{'c':cl,'n':nv,'sk':sk}],'magias':[{'nome':n,'nv':v,'cls':cl,'prep':True} for n,v in MG[cl]],'slots':{},'pactUsed':0,'conc':'','inv':[],'esc':{},'pacto':'','dmgX':{},'res':{},**k}),json.dumps(list(k))));W(1100)
    vai=lambda t,x,y:(E(G,"(()=>{const o=MAPA.toks.get('%s');o.x=%d;o.y=%d;gravaMovimento(o)})()"%(t,x,y)),W(600))
    conta=lambda i:J(P,"(c=>[c.hit,c.dmg])(contaDoAtaque(fichas.fA,fichas.fA.armas[%d],calcula(fichas.fA)))"%i)
    lança=lambda i,m='livre',nv=0:(E(P,"conjuraMagia(%d,'%s',%d)"%(i,m,nv)),W(1500))
    conc=lambda:J(P,"conjuradorDeGuerra(fichas.fA,{v:[],d:[]}).v")
    usa=lambda k,e='':(E(P,"usaAcaoDoLivro('%s',0,%s)"%(k,json.dumps(e,ensure_ascii=False) if e else 'undefined')),W(1300))
    F_=lambda c:J(P,"fichas.fA.%s||null"%c)
    tem_=lambda k:J(P,"!!ACOES_DOS_LIVROS.find(a=>a.id==='%s'&&a.quando(fichas.fA))"%k)
    ESP={'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','prof':True,'ativa':True}
    ecoP=lambda k:J(P,"economiaDe(MAPA.toks.get('tA')).%s||0"%k)
    DISC={}
    ops=J(P,"Object.entries(PSIONICA_DND.D).flatMap(([k,d])=>d.op.map((o,j)=>[o[0],k,j]))")
    for n_,k_,j_ in ops: DISC[n_]=(k_,j_)
    psi=lambda n,custo=None:(E(P,"(()=>{document.querySelectorAll('[id^=psc-]').forEach(e=>e.remove());%s;usaPsionico('%s',%d)})()"%(("const e=document.createElement('input');e.id='psc-%s-%d';e.value=%d;document.body.append(e)"%(*DISC[n],custo)) if custo else '',*DISC[n])),W(1300))
    gasto=lambda:(F_('res') or {}).get('psi',0)
    A=lambda n:(ef('tA',n) or [{}])[0]
    O=lambda n:(ef('tO',n) or [{}])[0]
    m=lambda n=9,sk='mi_wujen',**k:(marca(),nova)[1]('mistico',n,'2014',sk,**{'psi':{'disc':[],'tal':[],'foco':''},**k})
    ouve=lambda:E(P,"window.__pd=[];1")
    # os nomes da tabela existem no catalogo
    r=J(P,"(()=>{const n=new Set([...Object.values(PSIONICA_DND.D).flatMap(d=>d.op.map(o=>o[0])),...Object.values(PSIONICA_DND.T).map(t=>t[0])]);return Object.keys(EFEITO_PSIONICO).filter(k=>!n.has(k))})()");ok('todo nome da tabela existe no catalogo',r==[],r)
    # ---- salvaguarda
    m();psi('Relâmpago Faminto',3);ok('sem alvo: avisa e nao gasta','marque' in aviso() and gasto()==0 and ecoP('ac')==0,[aviso(),gasto()])
    marca('tG');dado(0);psi('Relâmpago Faminto',3);s_=svs();ok('Relampago Faminto: DES, 3d8 eletrico, metade',len(s_)==1 and s_[0]['at']=='des' and s_[0]['dano']['expr']=='3d8' and s_[0]['dano']['tipo']=='elétrico' and s_[0]['dano']['metade'],[s_,aviso()]);ok('  gasta 3 psi e a acao',gasto()==3 and ecoP('ac')==1,[gasto(),ecoP('ac')])
    m();vai('tG',315+70*20,315);marca('tG');psi('Relâmpago Faminto',1);ok('longe demais: nao gasta',gasto()==0 and '18 m' in aviso(),aviso())
    m();psi('Detonação');ok('area sem alvo: abre a mira',J(P,"!!MAPA.aoe") and gasto()==0,aviso())
    # ---- Atenuacao Elementar
    m();ok('Atenuacao: botao',tem_('atenuacao'));usa('atenuacao');marca('tG');psi('Combustão',2);s_=svs();ok('  ignora resistencia por 1 psi a mais',len(s_)==1 and s_[0]['dano'].get('ig')=='!*' and gasto()==3 and not F_('atenuacao'),[s_,gasto()])
    ok('  concentra e queima a cada turno',F_('conc')=='Combustão' and s_[0]['ef']['per']=={'q':'ini','e':'1d6','tp':'fogo'} and s_[0]['ef'].get('conc')==1,[F_('conc'),s_])
    r=J(P,"danoDepoisDasDefesas([{tp:'res',t:['fogo'],on:true}],'fogo;!*',10).v");ok('  dano inteiro em quem resiste',r==10,r)
    m();usa('atenuacao');marca('tO');psi('Rajada Psiônica',1);ok('  psiquico nao gasta a Atenuacao',gasto()==1 and F_('atenuacao')==1,[gasto(),F_('atenuacao')])
    nova('mistico',9,'2014','mi_lamina');ok('  so do Wu Jen',not tem_('atenuacao'))
    # ---- dano direto, cura, temporarios, ataque
    m();marca('tO');a=hpm();psi('Rajada Psiônica',3);ok('Rajada Psionica: dano direto',3<=a-hpm()<=24,[a,hpm()])
    m();E(P,"mudaFicha(f=>{f.pv.atual=20})");W(500);psi('Remendar Feridas',2);ok('Remendar Feridas: cura sem marcar ninguem',(F_('pv') or {}).get('atual',0)>20,F_('pv'))
    m();E(P,"mudaFicha(f=>{f.pv.temp=0})");psi('Forma de Ogro');ok('Forma de Ogro: 10 temporarios e +1d4',(F_('pv') or {}).get('temp')==10 and A('Forma de Ogro').get('dm')=='+1d4' and ecoP('bo')==1,[F_('pv'),A('Forma de Ogro')])
    m();marca('tO');dado(19);a=hpm();psi('Garras Bestiais',2);dado(0);W(600);ok('Garras Bestiais: ataque e dano',hpm()<a or 'Dano' in P.locator('body').inner_text(),[a,hpm(),aviso()])
    # ---- efeitos em voce
    m();a=J(P,"infoDoToken(MAPA.toks.get('tA')).ca");psi('Transformação: Pele Resistente');ok('Pele Resistente: +2 na CA',J(P,"infoDoToken(MAPA.toks.get('tA')).ca")==a+2)
    m();psi('Adaptação de Energia');ok('Adaptacao: pergunta o tipo','trovejante' in tx() and gasto()==0,tx()[:80]);E(P,"act.psiescolhe({dataset:{v:'frio'}})");W(1300);ok('  resistencia a frio',A('Adaptação de Energia').get('res')=='frio' and gasto()==5,[A('Adaptação de Energia'),gasto()])
    m();a=J(P,"deslocamentoDe(MAPA.toks.get('tA')).v");psi('Passo Rápido',3);ok('Passo Rapido: +3 m por ponto',J(P,"deslocamentoDe(MAPA.toks.get('tA')).v")==a+9)
    m();psi('Defesa Ágil');ok('Defesa Agil: esquiva',ecoP('esq')==1 and ecoP('bo')==1)
    m();psi('Andar de Uma Dúzia de Passos',2);ok('Duzia de Passos: teleporte de 12 m',J(P,"(MAPA.tele||{}).alcance")==12)
    # ---- dano extra no proximo acerto, com tipo proprio
    m();psi('Ataque Letal',2);ok('Ataque Letal: guardado para o proximo acerto',A('Ataque Letal').get('dm')=='+2d10' and A('Ataque Letal').get('dmt')=='psíquico',A('Ataque Letal'))
    r=J(P,"(()=>{const p={alvos:['tO'],atq:{tO:{s:'tA'}},expr:'1d8',tipo:'cortante',label:'x'};efeitoDanoMuda(p);return p.partes})()");W(700);ok('  entra como psiquico e some',r==[['1d8','cortante'],['2d10','psíquico']] and not ef('tA','Ataque Letal'),[r,ef('tA','Ataque Letal')])
    # ---- so texto, talentos
    m();psi('Avaliar Inimigo');ok('so texto: gasta e avisa',gasto()==2 and ecoP('bo')==1 and 'Avaliar' in aviso(),aviso())
    m();marca('tG');E(P,"psionicoTalento('batida')");W(1300);s_=svs();ok('Batida Mental: 2d6+INT de energia, sem metade, e derruba',len(s_)==1 and s_[0]['dano']['tipo']=='energia' and s_[0]['dano']['expr'].startswith('2d6') and not s_[0]['dano']['metade'] and s_[0]['cond']==['caido'] and gasto()==0,s_)
    m();marca('tG');E(P,"psionicoTalento('feixe')");W(500);ok('Feixe: pergunta o tipo','fogo' in tx());E(P,"act.psiescolhe({dataset:{v:'fogo'}})");W(1300);s_=svs();ok('  fogo',len(s_)==1 and s_[0]['dano']['tipo']=='fogo',s_)
    # todas as opcoes rodam sem erro
    m(20,psi={'disc':[],'tal':[],'foco':''})
    r=J(P,"(()=>{const ruim=[];MAPA.alvos=new Set(['tG']);Object.entries(PSIONICA_DND.D).forEach(([k,d])=>d.op.forEach((o,j)=>{try{const f=fichaAberta();f.res={};COMBATE.us={};gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:0,re:0});usaPsionico(k,j);if((EFEITO_PSIONICO[o[0]]||{}).escolhe)act.psiescolhe({dataset:{v:EFEITO_PSIONICO[o[0]].escolhe[0][0]}})}catch(e){ruim.push(o[0]+': '+e)}}));return ruim})()");W(2500);ok('as 180 opcoes rodam sem erro',r==[],r)
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
