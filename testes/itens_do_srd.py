"""Itens magicos do SRD: catalogo inteiro conferido e os itens agindo na mesa (catalogos/itens_srd.js, 40-ficha/227). Uso: python testes/itens_do_srd.py"""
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
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W(700)
    E(P,"idDaFichaAberta='fA'")
    r=J(P,"""(()=>{const ruins=[],conds=new Set([...CONDICOES.map(c=>c[0])]),fxOk=new Set(['ca','sv','caSem','chk','atkMag','cd','sk','desl','deslMin','voo','nado','escal','skv','iniVant','ini','pb','set','mais','res','imu','pvNivel','rm','dmag','imgd','sent','ic']);let n=0,semEn=[],ids={};
      for(const k in TALENTOS_E_ITENS.I){const v=TALENTOS_E_ITENS.I[k];if(!k.startsWith('m_'))continue;n++;if(!/^m_(pm|ww)_/.test(k)&&!nomeEmIngles('item',k))semEn.push(k);if(/^m_(pm|ww)_/.test(k))continue;
        Object.keys(v.fx||{}).forEach(x=>fxOk.has(x)||ruins.push(k+' fx '+x));[].concat((v.fx||{}).ic||[]).forEach(c=>conds.has(c)||ruins.push(k+' ic '+c));if(v.fixa&&!ARMAS_DND.some(a=>a[0]===v.fixa.base))ruins.push(k+' base '+v.fixa.base);
        (v.pw||[]).forEach(p=>{if(ids[p.id])ruins.push('id repetido '+p.id);ids[p.id]=1;if(+p.cg&&!v.cargas)ruins.push(k+' gasta carga sem ter');
          if(p.ef==='magia'&&!(p.mg||{}).guarda){const m=MAGIAS_DND.porNome[p.n.toLowerCase()];if(!m)ruins.push(k+' magia '+p.n);else if(p.mg.nv<m.nv)ruins.push(k+' circulo '+p.n+' '+m.nv)}
          if(p.ef==='invoca')p.inv.ids.forEach(i=>SRDMON.some(m=>m.id===i)||ruins.push(k+' criatura '+i));
          if(p.ef==='sv'){(p.sv.cond||[]).forEach(c=>conds.has(c)||ruins.push(k+' cond '+c));if(p.sv.dano&&!TIPOS_DE_DANO.includes(p.sv.tipo)&&p.sv.tipo!=='sopro')/* 'sopro' = o tipo escolhido na arma (Arma da Fúria do Dragão) */ruins.push(k+' tipo '+p.sv.tipo)}})}
      const nomes={};itensDaLoja().forEach(x=>{if(x.k&&String(x.k).startsWith('m_'))(nomes[x.n]=nomes[x.n]||[]).push(x.k)});Object.entries(nomes).forEach(([a,b])=>b.length>1&&ruins.push('nome repetido '+a));
      return {n,ruins,semEn}})()""")
    ok('catalogo inteiro aponta para magias, criaturas e condicoes que existem',r['ruins']==[],r['ruins']);ok('todos com nome em ingles',r['semEn']==[],r['semEn']);print('itens magicos:',r['n'])
    srd=['Berserker Axe','Dagger of Venom','Dancing Sword','Dwarven Thrower','Javelin of Lightning','Luck Blade','Mace of Disruption','Mace of Smiting','Mace of Terror','Nine Lives Stealer','Scimitar of Speed','Trident of Fish Command','Vicious Weapon','Arrow of Slaying','Bag of Devouring','Bag of Holding','Pearl of Power','Wand of Fear','Iron Flask','Robe of Stars']
    r=J(P,"%s.filter(n=>!itensDaLoja().some(x=>(x.en||'').includes(n)))"%json.dumps(srd));ok('a loja acha os 14 e outros pelo nome em ingles',r==[],r)
    ok('Bag of Holding tem o nome certo',J(P,"itensDaLoja().filter(x=>/Bag of (Holding|Devouring)/.test(x.en)&&String(x.k).startsWith('m_')).map(x=>x.en+'='+x.n).sort()")==['Bag of Devouring=Bolsa Devoradora','Bag of Holding=Bolsa de Carga'])
    def tem(*ks): J(P,"(()=>{const f=fichas.fA;f.armas=[];f.itens=[];f.res={};f.defesa=[];f.defArm='';f.defEsc='';%s.forEach(k=>{ganhaItemDoCatalogo(f,k,17)});f.armas.forEach(a=>a.sint=true);f.defesa.forEach(d=>d.sint=true);f.itens.forEach(x=>{x.eq=true;x.sint=true});salvaFicha(f);return 1})()"%json.dumps(['m_'+k for k in ks]));E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})");W(450)
    def tipo(t,**d): E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{...%s,mon:{...MAPA.toks.get('tO').dados.mon,tipoM:%s}})"%(json.dumps(d),json.dumps(t)));W(600);E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO')")
    X="(f=>{const x=extrasDoAtaque(f,calcula(f),f.armas[0],{a:'for',dmg:'1d8'});return [x.e,x.et,x.hit]})(fichas.fA)"
    # armas
    tem('arma_cruel');r=J(P,X);ok('Arma Cruel 2024: +2d6 do tipo da arma',r[0]==['2d6'] and r[1]==['cortante'],r);J(P,"(fichas.fA.sis='2014',1)");r=J(P,X);ok('Arma Cruel 2014: 7 so no critico',r[0]==['7d1c'],r);J(P,"(fichas.fA.sis='2024',1)")
    r=J(P,"[rolaExpressao('1d8+7d1c').total<=8,rolaExpressao('1d8+7d1c',true).total>=9]");ok('o 7 fixo so conta no critico',r==[True,True],r)
    tem('maca_golpe');tipo('Constructo');r=J(P,X);ok('Maca do Impacto: +2 a mais contra constructo',r[0]==['2','14d1c'] and r[2]==2,r);tipo('Besta');r=J(P,X);ok('e so o critico contra outros',r[0]==['7d1c'] and r[2]==0,r)
    tem('maca_ruptura');tipo('Corruptor (Diabo)');r=J(P,X);ok('Maca da Ruptura: 2d6 radiante em corruptor',r[0]==['2d6'] and r[1]==['radiante'],r)
    tem('martelo_anao');tipo('Gigante');r=J(P,X);ok('Martelo Anao de perto: nada a mais',r[0]==[],r);w=J(P,"[alcanceDaArma(fichas.fA.armas[0]),fichas.fA.armas[0].bonus]");ok('e pode ser arremessado a 6/18 m',w[0]['arr']==[6,18] and w[1]==3,w)
    E(P,"MAPA.alvos.clear();MAPA.alvos.add('tG')");r=J(P,X);ok('arremessado: +1d8 de energia',r[0]==['1d8'] and r[1]==['energia'],r)
    tem('cimitarra_veloz');r=J(P,"ataquesPorAcao(fichas.fA).bo.map(b=>b.n)");ok('Cimitarra da Velocidade: ataque com a acao bonus','Cimitarra da Velocidade' in r,r)
    pv=J(P,"calcula(fichas.fA).pv");tem('machado_furia');r=J(P,"calcula(fichas.fA).pv");ok('Machado do Berserker: +1 PV por nivel',r==pv+9,(pv,r));w=J(P,"fichas.fA.armas[0].nome");ok('o nome diz qual arma magica e',w.startswith('Machado do Berserker ('),w)
    # poderes: salvaguarda, magia, criatura, efeito, cargas
    ped=lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>[o.dados.nome,o.dados.at,o.dados.cd,o.dados.cond])")
    def espera(f,t=6000):
        a=time.time()
        while time.time()-a<t/1000:
            if f(): return True
            W(150)
        return False
    tem('azagaia_raio');E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO');MAPA.alvos.add('tG');usaPoder(poderesDosItens(fichas.fA)[0].p.id)");W(900);E(P,"act.aoeok({disabled:false,dataset:{}})");W(900);ok('Azagaia: abre a linha e pede DES 13',espera(lambda:any('relâmpago' in x[0] and x[1:3]==['des',13] for x in ped())),ped());ok('e gasta o uso',J(P,"Object.values(fichas.fA.res)")==[1])
    tem('nove_vidas');tipo('Besta',hp=40,max=60);E(P,"ladraDeNoveVidas(tokenDaFichaAberta()||MAPA.toks.get('tA'),['tO'])");ok('Ladra de Nove Vidas: CON 15 com menos de 100 PV',espera(lambda:any(x[0]=='Ladra de Nove Vidas' and x[3]==['morto'] for x in ped())),ped())
    J(G,"(apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.id)),1)");W(500);tipo('Constructo',hp=40);E(P,"ladraDeNoveVidas(MAPA.toks.get('tA'),['tO'])");W(700);ok('mas nao em constructo',not any(x[0]=='Ladra de Nove Vidas' for x in ped()),ped())
    J(P,"(fichas.fA.classes=[{c:'guerreiro',n:9}],salvaFicha(fichas.fA),1)");tem('var_medo');c0=J(P,"fichas.fA.itens[0].cg");E(P,"fechaJanela();MAPA.alvos.clear();MAPA.alvos.add('tO');usaPoder(poderesDosItens(fichas.fA)[1].p.id)");ok('Varinha do Medo: um guerreiro mira o cone no mapa',espera(lambda:P.locator('#mpAoeBox').count()>0 and 'Medo' in P.locator('#mpAoeBox').inner_text()),P.locator('body').inner_text()[-300:]);P.locator('#mpAoeBox [data-a=aoeok]').first.click();ok('e a salvaguarda sai com a CD 15 da varinha',espera(lambda:any('Medo' in x[0] and x[1:3]==['sab',15] for x in ped())),ped());r=J(P,"[fichas.fA.itens[0].cg,fichas.fA.slots]");ok('gasta 3 cargas e nenhum espaco',r[0]==c0-3 and not any((r[1] or {}).values()),(c0,r))
    J(P,"(fichas.fA.itens[0].cg=2,1)");n=len(ped());E(P,"usaPoder(poderesDosItens(fichas.fA)[1].p.id)");W(600);ok('sem carga nao conjura',J(P,"fichas.fA.itens[0].cg")==2 and len(ped())==n);ok('e o botao diz',J(P,"poderLinhas(fichas.fA,fichas.fA.itens[0]).includes('Sem carga')"))
    n=E(P,"MAPA.toks.size");tem('tigela_agua');E(P,"usaPoder(poderesDosItens(fichas.fA)[0].p.id)");ok('Tigela: elemental da agua no mapa',espera(lambda:E(P,"[...MAPA.toks.values()].some(t=>/^Elemental da Água/i.test(t.nome||'')&&t.dados.mon)")),J(P,"[...MAPA.toks.values()].map(t=>t.nome)"));ok('so uma vez por dia',(E(P,"usaPoder(poderesDosItens(fichas.fA)[0].p.id)"),W(900),E(P,"MAPA.toks.size"))[2]==n+1)
    tem('gema_elemental');E(P,"usaPoder(poderesDosItens(fichas.fA)[0].p.id)");W(400);ok('Gema: pergunta qual elemental',P.locator('#modalroot [data-a=itpoder]').count()==4);P.screenshot(path=os.path.join(SAIDA,'itens_srd_gema.png'));P.locator('#modalroot [data-a=itpoder]').nth(2).click();ok('e chama o escolhido',espera(lambda:E(P,"[...MAPA.toks.values()].some(t=>/^Elemental do Fogo/i.test(t.nome||''))")))
    tem('asas_voo');E(P,"usaPoder(poderesDosItens(fichas.fA)[0].p.id)");ok('Asas: voo no token',espera(lambda:J(G,"efeitosDoToken(MAPA.toks.get('tA')).some(e=>e.vv===18)")))
    tem('manto_resiste','escudo_guarda');r=J(G,"itemResisteAMagia(MAPA.toks.get('tA'))") or espera(lambda:J(G,"itemResisteAMagia(MAPA.toks.get('tA'))"));v=J(G,"(()=>{const v={v:[],d:[]};ajusteDaSalvaguarda(v,MAPA.toks.get('tA'),{dados:{at:'sab',mg:1}});const n={v:[],d:[]};ajusteDaSalvaguarda(n,MAPA.toks.get('tA'),{dados:{at:'sab'}});return [v.v,n.v,vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA'),null,{t:'dist',r:[36,36],mag:1}).d]})()");ok('vantagem contra magia, so contra magia','Item contra magia' in v[0] and 'Item contra magia' not in v[1],v);ok('Escudo Guarda-Magia: ataque magico com desvantagem','Escudo Guarda-Magia' in v[2],v)
    J(P,"(fichas.fA.pocoes=[],1)");tem('p_forca_tempestade');E(P,"bebePocao(fichas.fA,0)");W(500);ok('Pocao da Tempestade: Forca 29',J(P,"calcula(fichas.fA).at.for")==29)
    a0=J(P,"fichas.fA.attr.con");tem('manual_con');ok('Manual: +2 em Constituicao',J(P,"calcula(fichas.fA).at.con")==a0+2)
    E(P,"location.hash='ficha/fA'");W(900);E(P,"LOJA.cat='pocoes';LOJA.q='gigante';desenhaLoja()");W(500);ok('pocoes ficam na aba Pocoes',P.locator('#lj-grade .lj-it').count()>=5,P.locator('#lj-grade').inner_text()[:200]);E(P,"LOJA.cat='magicos';LOJA.q='';LOJA.rar='lendário';desenhaLoja()");W(500);P.screenshot(path=os.path.join(SAIDA,'itens_srd_loja.png'))
    E(P,"fechaJanela()");tem('var_medo','estatueta','perola_poder');E(P,"idDaFichaAberta='fA';abaDaFicha='inv';location.hash='#ficha';abreRota()");W(1500);b1=P.locator('.itpw').first;ok('na ficha, cada poder tem botao e diz a CD e as cargas','CD 15' in P.locator('body').inner_text() and '3 cargas' in P.locator('body').inner_text(),P.locator('body').inner_text()[:300]);b1.scroll_into_view_if_needed();W(3500);P.screenshot(path=os.path.join(SAIDA,'itens_srd_ficha.png'))
    ok('sem erro de pagina',not errs,errs[:3]);b.close()
print('%d ok, %d falhas'%(F[0],F[1]));sys.exit(1 if F[1] else 0)
