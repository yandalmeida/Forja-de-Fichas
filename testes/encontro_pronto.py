"""Encontro pronto para o nível do grupo e tabelas que põem criaturas no mapa (mod/mesa/164 a 166, mod/oficina/096). Uso: python testes/encontro_pronto.py"""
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
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))



    for g in (G,P): g.evaluate("()=>Promise.all([modulo('oficina'),modulo('mesa')])")
    W()
    # ---- o sorteio respeita a dificuldade, em todos os jeitos, níveis e edições
    r=J(G,"""(()=>{const ruins=[],vazios=[];let n=0;const vistos=new Set;for(const sis of ['2014','2024'])for(const pcs of [[1,1,1,1],[3,3,3],[5,5,5,5],[8,8,8,8,8],[12,12,12,12],[17,17,17,17]])for(let d=0;d<ENCONTRO_XP[sis].n.length;d++)for(const jeito in JEITOS_DE_ENCONTRO)for(let i=0;i<2;i++){n++;
      const L=sorteiaEncontro({sis,pcs,dificuldade:d,jeito,familia:''});if(!L){vazios.push([sis,pcs[0],d,jeito]);continue}
      const c=encontroCalcula(sis,pcs,linhasParaConta(L));if(c.d!==d)ruins.push(['dificuldade',sis,pcs[0],d,jeito,c.nome]);vistos.add(JSON.stringify(L));
      const ms=L.map(x=>monstroDoEncontro(x.k)),nv=pcs[0];
      if(ms.some(m=>desafioEmNumero(m.nd)>nv+2))ruins.push(['forte demais',ms.map(m=>m.nd)]);
      if(jeito==='sozinho'&&(L.length!==1||L[0].q!==1))ruins.push(['sozinho',L]);if(jeito==='bando'&&(L.length!==1||L[0].q<3))ruins.push(['bando',L]);
      if(['chefe','lider'].includes(jeito)&&(L.length!==2||L[0].q!==1||L[1].q<2||familiaDaCriatura(ms[0])!==familiaDaCriatura(ms[1])||desafioEmNumero(ms[1].nd)>desafioEmNumero(ms[0].nd)/2))ruins.push([jeito,L]);
      if(jeito==='chefe'&&!L[0].chefe&&!jaEhChefe(ms[0]))ruins.push(['sem chefe',L])}
      return {n,ruins:ruins.slice(0,5),nr:ruins.length,vazios,vistos:vistos.size}})()""")
    ok('os %d sorteios saem na dificuldade pedida'%r['n'],r['nr']==0,r['ruins']);ok('quase todo pedido tem resposta',len(r['vazios'])<=r['n']*0.12,[len(r['vazios']),r['vazios'][:12]]);ok('e os encontros variam',r['vistos']>r['n']*0.6,r['vistos'])
    r=J(G,"['Morto-vivo','Dragão','Fada','Besta'].map(f=>{const L=sorteiaEncontro({sis:'2024',pcs:[8,8,8,8],dificuldade:1,jeito:'bando',familia:f});return L&&familiaDaCriatura(monstroDoEncontro(L[0].k))===f})");ok('a família pedida é respeitada',all(x is not False for x in r) and sum(map(bool,r))>=3,r)
    ok('o tema do chefe segue o dano da criatura',J(G,"['Dragão Vermelho Jovem','Dragão Branco Jovem','Ogro'].map(n=>temaDaCriatura(monstrosDoLivro().find(m=>m.nome===n)))")==['fogo','gelo','bruto'],J(G,"['Dragão Vermelho Jovem','Dragão Branco Jovem','Ogro'].map(n=>{const m=monstrosDoLivro().find(m=>m.nome===n);return m&&temaDaCriatura(m)})"))

    # ---- na janela
    E(G,"act.encabrir()");W(400);m=G.locator('#modalroot');G.click('[data-a=encgrupo][data-v=niveis]');G.fill('#enc-p','5, 5, 5, 5')
    m.locator('[data-encp=jeito]').select_option('chefe');m.locator('[data-encp=dificuldade]').select_option('1');m.locator('[data-a=encsorteia]').click();W(500)
    ok('sortear enche o encontro na dificuldade certa',m.locator('.encx').count()==2 and 'Moderada' in m.locator('.encd').inner_text(),m.locator('#encM').inner_text())
    if not J(G,"!!ENCONTRO.L[0].chefe"):  # saiu uma criatura que já é chefe: troca por uma comum
        E(G,"ENCONTRO.L=[{k:'s:'+monstrosDoLivro().find(m=>m.nome==='Ogro').id,q:1,chefe:chefeParaOGrupo(monstrosDoLivro().find(m=>m.nome==='Ogro'),4)},{k:'s:'+monstrosDoLivro().find(m=>m.nome==='Lobo').id,q:2}];desenhaEncontro()");W(200)
    ok('a linha diz como é o chefe','chefe de' in m.locator('.encx').first.inner_text() and '2 fases' in m.locator('.encx').first.inner_text(),m.locator('.encx').first.inner_text())
    G.screenshot(path=os.path.join(SAIDA,'encontro_pronto.png'))
    x1=J(G,"encontroCalcula('2024',[5,5,5,5],linhasParaConta(ENCONTRO.L)).xp");m.locator('[data-a=encchefe]').first.click();W(200);x2=J(G,"encontroCalcula('2024',[5,5,5,5],linhasParaConta(ENCONTRO.L)).xp");ok('tirar a coroa baixa a dificuldade',x2<x1,[x1,x2]);m.locator('[data-a=encchefe]').first.click();W(200)
    G.set_viewport_size({'width':390,'height':840});W(300);ok('cabe no celular',G.evaluate("()=>{const b=document.querySelector('#modalroot .modal>div');return b.scrollWidth<=b.clientWidth+1}"));G.screenshot(path=os.path.join(SAIDA,'encontro_pronto_celular.png'));G.set_viewport_size({'width':1400,'height':900});W(200)
    G.fill('#enc-n','Covil do Ogro');m.locator('[data-a=encguarda]').click();W(600);ok('guarda com o chefe',J(G,"[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='enc').dados.L[0].chefe.fases")==1)
    q=J(G,"ENCONTRO.L.reduce((a,x)=>a+x.q,0)");n0=E(G,'MAPA.toks.size');m.locator('[data-a=encmapa]').click();W(1500)
    novos=J(G,"[...MAPA.toks.values()].slice(%d).map(t=>({n:t.nome,o:t.oculto,max:t.dados.max,f:(t.dados.mon.fases||[]).length,g:!!t.dados.mon.guarda,le:(t.dados.mon.le||[]).length,img:!!t.dados.mon.img}))"%n0)
    ok('tudo no mapa, escondido',len(novos)==q and all(t['o'] and not t['img'] for t in novos),novos);ok('o chefe entra com as fases e as ações lendárias',any(t['f']==1 and t['g'] and t['le']>=2 for t in novos),novos)
    # o jogador não vê nada disso
    W(700);ok('o jogador não vê as criaturas escondidas',E(P,"document.querySelectorAll('#mapaToks .tok').length")==3,E(P,"document.querySelectorAll('#mapaToks .tok').length"))

    # ---- tabela que põe criaturas
    E(G,"tokenApagar([...MAPA.toks.keys()].slice(%d))"%n0);W(700);E(G,"tipoNaOficina='tab';location.hash='oficina'");W(700);A_(G,'hbnovo');W(600)
    m.locator('#hb-nome').fill('Trilha');G.fill('#hb-linhas','3x Lobos famintos\nChuva forte');W(150);ok('mostra a chance de cada linha','75%' in m.locator('#leitura-tab').inner_text() and '25%' in m.locator('#leitura-tab').inner_text(),m.locator('#leitura-tab').inner_text())
    G.evaluate("()=>document.querySelector('#hb-linhas').setSelectionRange(5,5)");G.fill('#tab-q','2d4');G.fill('#tab-c','wolf');m.locator('[data-a=tabpoe]').first.click();W(200)
    ok('o botão escreve na linha do cursor, achando também em inglês',G.input_value('#hb-linhas').split('\n')==['3x Lobos famintos [2d4 Lobo]','Chuva forte'],G.input_value('#hb-linhas'))
    G.fill('#tab-q','1');G.fill('#tab-c','Lobo Atroz');m.locator('[data-a=tabpoe]').first.click();W(200);ok('e soma na mesma linha','[2d4 Lobo, 1 Lobo Atroz]' in G.input_value('#hb-linhas'),G.input_value('#hb-linhas'))
    G.fill('#tab-c','Bicho Inventado');m.locator('[data-a=tabpoe]').first.click();W(150);ok('criatura que não existe não entra','Escolha uma criatura' in m.locator('#tab-erro').inner_text() and 'Inventado' not in G.input_value('#hb-linhas'))
    G.screenshot(path=os.path.join(SAIDA,'tabela_com_criaturas.png'))
    txt=G.input_value('#hb-linhas');G.fill('#hb-linhas',txt+'\nErro [2 Bicho]');W(150);m.locator('[data-a=hbsave]').click();W(200);ok('nome errado escrito à mão é avisado e não salva','Bicho' in m.locator('#hberr').inner_text() and '⚠' in m.locator('#leitura-tab').inner_text())
    G.fill('#hb-linhas',txt.split('\n')[0]);W(100);m.locator('[data-a=hbsave]').click();W(700);t=J(G,"Object.values(CRIACOES).find(x=>x.nome==='Trilha').id")
    E(G,"location.hash='sessao';abaDaSessao='mapa';desenhaMesa()");W(1300);n0=E(G,'MAPA.toks.size')
    E(G,"act.mptab()");W(200);ok('a lista avisa que ela põe criaturas','põe criaturas no mapa' in m.inner_text());E(G,"act.tabrola({dataset:{id:'%s'}})"%t);W(1500)
    novos=J(G,"[...MAPA.toks.values()].slice(%d).map(t=>[t.nome,t.oculto,t.dados.hp])"%n0);lob=[x for x in novos if x[0].startswith('Lobo Atroz')];ok('rolar põe os lobos no mapa, escondidos',3<=len(novos)<=9 and len(lob)==1 and all(x[1] for x in novos),novos)
    W(500);c=json.dumps(E(P,"JSON.stringify(rolagensDaMesa||[])") if E(P,"typeof rolagensDaMesa!=='undefined'") else P.locator('body').inner_text());ok('o jogador lê só a frase','2d4 Lobo' not in c,c[:200])
    ok('o aviso do mestre diz o que entrou','Lobo Atroz' in G.locator('#toast').inner_text(),G.locator('#toast').inner_text());G.locator('#toast [data-a=tabtira]').click();W(900);ok('e dá para tirar tudo com um toque',E(G,'MAPA.toks.size')==n0,E(G,'MAPA.toks.size'))
    E(G,"CRIACOES['%s'].linhas='Emboscada [encontro 2]';act.tabrola({dataset:{id:'%s'}})"%(t,t));W(1800);ok('a tabela também sorteia um encontro pronto',E(G,'MAPA.toks.size')>n0,E(G,'MAPA.toks.size'));n1=E(G,'MAPA.toks.size')
    E(G,"CRIACOES['%s'].linhas='Só texto';act.tabrola({dataset:{id:'%s'}})"%(t,t));W(700);ok('tabela sem criaturas continua como era',E(G,'MAPA.toks.size')==n1 and 'Só texto' in G.locator('#toast').inner_text())
    E(P,"CRIACOES.tj={id:'tj',tipo:'tab',nome:'J',linhas:'Lobos [2 Lobo]'};act.tabrola({dataset:{id:'tj'}})");W(900);ok('tabela rolada por jogador não mexe no mapa',E(G,'MAPA.toks.size')==n1)
    E(G,"avisaNaMesa('🎯 '+esc(\"Cho'Rush\"))");ok('aviso mostra apóstrofo direito',"Cho'Rush" in E(G,"elementoDoAviso().textContent"))
    ok('sem erro de página',not errs,errs[:3]);b.close()
print('%d ok, %d falhas'%(F[0],F[1]));sys.exit(1 if F[1] else 0)
