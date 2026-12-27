"""Rework das montarias (e imagem com armadura): itens na montaria (barda, ferraduras, sela), peso, personalizar no editor da Oficina, voltar ao original,
acrescentar criatura do bestiário ou criada do zero, tirar, token no mapa com a ficha pronta e PV indo e voltando entre ficha e mapa.
Uso: python testes/montarias_rework.py"""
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
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'paladino','n':5,'sk':''}],sis='2024',slots={},magias=[{'nome':'Encontrar Montaria','nv':2}],itens=[{'k':'srd_cavalo_guerra','n':'Cavalo de guerra','q':1,'kg':0},{'k':'srd_barda_placas','n':'Barda de placas','q':1,'kg':58.5},{'k':'srd_sela_militar','n':'Sela militar','q':1,'kg':13.5},{'k':'m_ferradura_veloz','n':'Ferraduras da Velocidade','q':1},{'k':'srd_sela_exotica','n':'Sela exótica','q':1,'kg':22.5}])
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
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900);E(P,"idDaFichaAberta=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))
    cor=lambda g:next((t for t in st(g) if t['d'].get('corcelDe')=='fA'),None)
    cartao=lambda:E(P,"(()=>{const d=document.createElement('div');d.innerHTML=montariaHTML(minhaFicha());document.body.append(d);const t=d.innerText;d.remove();return t})()")
    E(P,"dadosCarrega()");W(2500)
    c0=cartao();ok('cartão lista corcel e cavalo de guerra',('Corcel' in c0) and ('Cavalo de guerra' in c0) and ('+ Montaria' in c0),c0)
    peso0=E(P,"pesoDoInventario(minhaFicha())")
    # 1) itens na montaria
    E(P,"act.montitens({dataset:{m:'srd_cavalo_guerra'}})");W(400)
    jan=E(P,"document.querySelector('#modalroot').innerText")
    ok('janela de itens começa pelo que é de montaria',jan.index('Barda de placas')<jan.index('Corda') if 'Corda' in jan else 'Barda de placas' in jan,jan[:300])
    idx=lambda k:E(P,"minhaFicha().itens.findIndex(i=>i.k==='%s')"%k)
    for k in ['srd_barda_placas','srd_sela_militar','m_ferradura_veloz']:
        E(P,"act.montitem({dataset:{m:'srd_cavalo_guerra',v:'%d'}})"%idx(k));W(250)
    c1=cartao()
    ok('barda de placas: CA 18 no cavalo','CA 18 (barda de placas)' in c1,c1)
    ok('ferraduras da velocidade: 18 m vira 27 m','27 m' in c1,c1)
    ok('sela militar avisa a vantagem para não cair','não cair' in c1,c1)
    ok('o que vai na montaria não pesa para o personagem',abs(peso0-E(P,"pesoDoInventario(minhaFicha())")-72)<0.01,[peso0,E(P,"pesoDoInventario(minhaFicha())")])
    ok('carga da montaria: 72/270 kg','carga 72/270 kg' in c1,c1)
    E(P,"act.montitem({dataset:{m:'srd_cavalo_guerra',v:'%d'}})"%idx('m_ferradura_veloz'));W(250)
    ok('tirar as ferraduras volta a 18 m','· 18 m ·' in cartao().split('Cavalo de guerra')[1],cartao())
    E(P,"act.montitem({dataset:{m:'srd_cavalo_guerra',v:'%d'}})"%idx('m_ferradura_veloz'));W(250)
    # item mágico na montaria não vale para o personagem
    E(P,"mudaFicha(f=>{f.itens.push({k:'anel_protecao',n:'Anel de Proteção',q:1,eq:true,sint:true,fx:{ca:1,sv:1}})})");W(300)
    ca0=E(P,"calcula(minhaFicha()).ca")
    E(P,"mudaFicha(f=>{f.itens[f.itens.length-1].mont='srd_cavalo_guerra'})");W(300)
    ok('item mágico na montaria sai das contas do personagem e soma na montaria',E(P,"calcula(minhaFicha()).ca")==ca0-1 and 'CA 19' in cartao(),[ca0,E(P,"calcula(minhaFicha()).ca"),cartao()])
    E(P,"mudaFicha(f=>{f.itens.pop()})");W(300)
    # botão do inventário
    ok('inventário mostra o botão da montaria',E(P,"itemLinhaHTML(minhaFicha(),minhaFicha().itens[%d],%d).includes('♞ Na montaria')"%(idx('srd_barda_placas'),idx('srd_barda_placas'))))
    # 2) personalizar no editor da Oficina
    E(P,"act.montperso({dataset:{m:'srd_cavalo_guerra'}})");W(2500)
    ok('Personalizar abre o editor de criatura',P.locator('#modalroot #hb-nome').count()==1 and 'Personalizar montaria' in E(P,"document.querySelector('#modalroot h3').innerText"))
    E(P,"criacaoAberta.nome='Trovão';criacaoAberta.at.for=20;act.hbsave()");W(700)
    c2=cartao();ok('montaria personalizada com nome novo e marca','Trovão' in c2 and 'personalizada' in c2,c2)
    ok('FOR 20 aumenta a carga: 300 kg','/300 kg' in c2,c2)
    ok('personalização guardada na ficha',E(P,"minhaFicha().estabulo.srd_cavalo_guerra.mon.at.for")==20)
    E(P,"act.montficha({dataset:{m:'srd_cavalo_guerra'}})");W(800);jan=E(P,"document.querySelector('#modalroot').innerText")
    ok('ficha da montaria: nome, CA da barda e equipamento','Trovão' in jan and 'CA 18' in jan and 'Equipamento' in jan and 'Voltar ao original' in jan,jan[:400])
    os.makedirs(os.path.join(AQUI,'saida'),exist_ok=True);P.locator('#modalroot [role=dialog]').screenshot(path=os.path.join(AQUI,'saida','montarias_ficha.png'))
    E(P,"act.montoriginal({dataset:{m:'srd_cavalo_guerra'}})");W(800)
    ok('voltar ao original desfaz a personalização','Cavalo de guerra' in cartao() and 'Trovão' not in cartao() and not E(P,"!!(minhaFicha().estabulo||{}).srd_cavalo_guerra"))
    E(P,"fechaJanela()");W(200)
    # 3) acrescentar criatura do bestiário
    E(P,"act.montnova()");W(1500)
    ok('janela Nova montaria com busca e criar do zero',P.locator('#mont-q').count()==1 and P.locator('[data-a=montaddnova]').count()==1)
    P.fill('#mont-q','grifo');W(200)
    vis=E(P,"[...document.querySelectorAll('#mont-l .montc')].filter(r=>!r.hidden).map(r=>r.innerText.split('\\n')[0])")
    ok('busca acha o grifo',any('Grifo' in v for v in vis),vis[:5])
    P.locator('#mont-l .montc:not([hidden]) [data-a=montadd]').first.click();W(600)
    c3=cartao();ok('grifo entra nas montarias, com voo e aviso de sela exótica','Grifo' in c3 and 'Voo' in c3 and 'sela exótica' in c3,c3)
    gid=E(P,"Object.keys(minhaFicha().estabulo).find(k=>minhaFicha().estabulo[k].nome==='Grifo')")
    E(P,"act.montitem({dataset:{m:'%s',v:'%d'}})"%(gid,idx('srd_sela_exotica')));W(300)
    ok('com sela exótica o aviso some','sela exótica' not in cartao().split('Grifo')[1],cartao())
    # 4) criar do zero
    E(P,"fechaJanela();act.montaddnova()");W(2500)
    ok('criar do zero abre o editor de nova montaria','Nova montaria' in E(P,"document.querySelector('#modalroot h3').innerText"))
    E(P,"criacaoAberta.nome='Lobo das Neves';act.hbsave()");W(700)
    ok('montaria criada do zero aparece','Lobo das Neves' in cartao(),cartao())
    # 5) tirar das montarias devolve os itens
    E(P,"act.monttira({dataset:{m:'%s'}})"%gid);W(500)
    ok('tirar o grifo: some e a sela exótica volta para o personagem','Grifo' not in cartao() and not E(P,"minhaFicha().itens[%d].mont"%idx('srd_sela_exotica')))
    # 6) no mapa: o cavalo com barda vira token com a ficha pronta
    E(P,"montariaNoMapa(minhaFicha(),'srd_cavalo_guerra')");W(1500)
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))
    cav=next((t for t in st(P) if (t['d'].get('montDe') or {}).get('m')=='srd_cavalo_guerra'),None)
    ok('No mapa: cavalo ao lado da jogadora, Grande, CA 18, 19 PV, 27 m',cav and cav['tam']==2 and cav['dono']=='ana' and cav['d'].get('ca')==18 and cav['d'].get('max')==19 and cav['d'].get('desl')==27,cav)
    ok('o token leva a ficha com o equipamento',cav and any(t.get('n')=='Equipamento' for t in cav['d'].get('mon',{}).get('tr',[])))
    ok('mestre vê o cavalo',cav and any(t['id']==cav['id'] for t in st(G)))
    E(P,"montariaNoMapa(minhaFicha(),'srd_cavalo_guerra')");W(1200)
    ok('chamar de novo não duplica o token',len([t for t in st(P) if (t['d'].get('montDe') or {}).get('m')=='srd_cavalo_guerra'])==1)
    # 7) PV vai e volta
    E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:12})"%cav['id']);W(1800)
    ok('dano no mapa volta para o cartão: PV 12/19','PV 12/19' in cartao(),cartao())
    E(P,"(()=>{const d=document.createElement('div');d.innerHTML='<input id=montq-srd_cavalo_guerra value=5>';document.body.append(d);act.montcura({dataset:{m:'srd_cavalo_guerra'}});d.remove()})()");W(1500)
    ok('cura pelo cartão chega ao token: 17 PV',E(G,"MAPA.toks.get('%s').dados.hp"%cav['id'])==17,E(G,"MAPA.toks.get('%s').dados.hp"%cav['id']))
    # 7b) imagem normal e imagem com armadura: troca sozinha com a barda
    PNG2=PNG[:-4]+'BBB='
    E(P,"trocaImagemDaMontaria(minhaFicha(),'srd_cavalo_guerra','img',%s);trocaImagemDaMontaria(minhaFicha(),'srd_cavalo_guerra','imgArm',%s)"%(json.dumps(PNG),json.dumps(PNG2)));W(1200)
    ok('com barda, o token usa a imagem com armadura',E(G,"MAPA.imgs['%s']"%cav['id'])==PNG2,E(G,"(MAPA.imgs['%s']||'').slice(-12)"%cav['id']))
    ok('o cartão mostra a imagem com armadura',PNG2 in E(P,"montariaHTML(minhaFicha())"))
    E(P,"act.montficha({dataset:{m:'srd_cavalo_guerra'}})");W(600)
    ok('a ficha da montaria tem as quatro vagas de imagem',P.locator('#modalroot [data-montimg]').count()==4 and 'com armadura' in E(P,"document.querySelector('#modalroot').innerText"))
    P.locator('#modalroot [role=dialog]').screenshot(path=os.path.join(AQUI,'saida','montarias_imagens.png'));E(P,"fechaJanela()")
    E(P,"act.montitem({dataset:{m:'srd_cavalo_guerra',v:'%d'}})"%idx('srd_barda_placas'));W(1200)
    ok('sem barda, volta a imagem normal',E(G,"MAPA.imgs['%s']"%cav['id'])==PNG,E(G,"(MAPA.imgs['%s']||'').slice(-12)"%cav['id']))
    E(P,"act.montimgrm({dataset:{m:'srd_cavalo_guerra',k:'imgArm'}})");W(300)
    ok('tirar a imagem com armadura',not E(P,"!!minhaFicha().estabulo.srd_cavalo_guerra.imgArm"))
    # 7c) você montado: normal e com armadura, por montaria
    PNG3=PNG[:-4]+'CCC=';PNG4=PNG[:-4]+'DDD='
    E(P,"trocaImagemDaMontaria(minhaFicha(),'srd_cavalo_guerra','imgMont',%s);trocaImagemDaMontaria(minhaFicha(),'srd_cavalo_guerra','imgMontArm',%s)"%(json.dumps(PNG3),json.dumps(PNG4)));W(500)
    E(P,"act.montar({dataset:{v:'tA',m:'%s'}})"%cav['id']);W(1200)
    ok('montada sem barda: a imagem "você montado"',E(G,"infoDoToken(MAPA.toks.get('tA')).img")==PNG3,E(G,"infoDoToken(MAPA.toks.get('tA')).img.slice(-8)"))
    E(P,"act.montitem({dataset:{m:'srd_cavalo_guerra',v:'%d'}})"%idx('srd_barda_placas'));W(1200)
    ok('montada com barda: a imagem "você montado com armadura"',E(G,"infoDoToken(MAPA.toks.get('tA')).img")==PNG4,E(G,"infoDoToken(MAPA.toks.get('tA')).img.slice(-8)"))
    E(P,"act.desmontar({dataset:{v:'tA'}})");W(800)
    # 7d) imagens antigas do editor de token passam para as montarias
    E(P,"mudaFicha(f=>{f.tokImgMont=%s;f.tokImgCorcel=%s})"%(json.dumps(PNG),json.dumps(PNG2)));W(300)
    ok('imagem antiga "montado" aparece como a de cada montaria',E(P,"imagemAtualDaVaga(minhaFicha(),'corcel','imgMont')")==PNG and E(P,"imagemAtualDaVaga(minhaFicha(),'corcel','img')")==PNG2)
    E(P,"trocaImagemDaMontaria(minhaFicha(),'corcel','imgArm',%s)"%json.dumps(PNG3));W(300)
    ok('trocar uma imagem passa as antigas para as montarias',not E(P,"!!minhaFicha().tokImgMont") and E(P,"minhaFicha().estabulo.corcel.img")==PNG2 and E(P,"minhaFicha().estabulo.corcel.imgMont")==PNG)
    # 7e) pela Oficina: editor de token lista as montarias e abre a ficha delas fora da ficha aberta
    E(P,"abreJanela(tokenDaFichaEditorHTML('fA'))");W(300)
    ok('editor de token tem a seção Montarias',P.locator('#modalroot [data-a=montficha][data-f=fA]').count()>=2)
    E(P,"idDaFichaAberta=null");E(P,"act.montficha({dataset:{m:'srd_cavalo_guerra',f:'fA'}})");W(900)
    ok('a ficha da montaria abre pela Oficina com as quatro imagens',P.locator('#modalroot [data-montimg]').count()==4,E(P,"document.querySelector('#modalroot').innerText.slice(0,200)"))
    E(P,"act.montimgrm({dataset:{m:'srd_cavalo_guerra',f:'fA',k:'imgMontArm'}})");W(400)
    ok('mudar pela Oficina grava na ficha certa',not E(P,"!!fichas['fA'].estabulo.srd_cavalo_guerra.imgMontArm"))
    E(P,"fechaJanela();idDaFichaAberta=minhaFicha().id");W(300)
    # 8) corcel personalizado sai do jeito personalizado
    E(P,"mudaFicha(f=>{f.estabulo=f.estabulo||{};f.estabulo.corcel={mon:{...monstroVazio(),nome:'Aurora',tam:'Grande',ca:15,pv:40,desl:'24 m',at:{for:18,des:14,con:14,int:6,sab:12,car:8}},nome:'Aurora'}})");W(300)
    E(P,"corcelCria(minhaFicha(),2,'cel')");W(1500)
    cc=next((t for t in st(P) if t['d'].get('corcelDe')=='fA'),None)
    ok('corcel personalizado: CA 15, 40 PV, 24 m e nome na ficha',cc and cc['d'].get('ca')==15 and cc['d'].get('max')==40 and cc['d'].get('desl')==24 and cc['d']['mon']['nome']=='Aurora',cc and {k:cc['d'].get(k) for k in ['ca','max','desl']})
    print(len(errs),'erros de página');ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
