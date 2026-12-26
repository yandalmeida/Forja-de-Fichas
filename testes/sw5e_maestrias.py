"""SW5e: contadores de uso, maestrias e escolhas no combate, fora da mesa e na mesa. Uso: python testes/sw5e_maestrias.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

FICHA="""exemplo();const f=Object.values(fichas)[0];Object.assign(f,{id:'sw',nome:'Kira',sis:'2014',mundo:'sw5e',packs:['sw5e','sw5e_ec','sw5e_wh'],
  especie:'human',re:[],bg:'',feats:[],tl:[],magias:[],inv:[],classes:[{c:'sw_guerreiro',n:5,sk:''}],attr:{for:16,des:14,con:12,int:10,sab:10,car:10},
  itens:[],armas:[],defesa:[],defArm:'',defEsc:'',armadura:'nenhuma',escudo:false});fichas={sw:f};arrumaFicha(f);idDaFichaAberta='sw';"""

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':900}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    g.click('.sisSel [data-v=sw5e]'); W(500); E(FICHA+"0")


    E("window.__f=(classe,n,sk,mais)=>{const f=clone(fichas.sw);Object.assign(f,{id:'t',classes:[{c:classe,n,sk:sk||''}],nivel:n,especie:'nautolan',esc:{},tl:[],armas:[],res:{},dmgX:{},skills:{},defesa:[],escudo:0,defEsc:'',armadura:'nenhuma',attr:{for:16,des:14,con:14,int:16,sab:14,car:16}},mais||{});return fichas.t=arrumaFicha(f)}")
    J=lambda s:json.loads(E('JSON.stringify('+s+')'))
    usos=lambda *a:{x[0]:x[1:] for x in J("(f=>recursosDaFicha(f,calcula(f)).map(r=>[r.n,r.max,r.rest]))(__f(%s))"%','.join(json.dumps(x,ensure_ascii=False) for x in a))}

    # ---------- contadores: lidos do texto ----------
    r=usos('sw_guerreiro',9); ok('guerreiro 9: Fôlego, Surto e Indomável',r.get('Retomar o Fôlego')==[1,'curto'] and r.get('Surto de Ação')==[1,'curto'] and r.get('Indomável')==[1,'longo'],r)
    r=usos('sw_guerreiro',17); ok('guerreiro 17: dois Surtos e três Indomáveis',r['Surto de Ação'][0]==2 and r['Indomável'][0]==3,r)
    for c,n,nome,q in [('sw_guardiao',1,'Canalizar a Força',[2,'curto']),('sw_guardiao',13,'Canalizar a Força',[5,'curto']),('sw_consular',5,'Escudo da Força',[3,'longo']),('sw_engenheiro',9,'Aptidão Potente',[4,'curto']),
                       ('sw_erudito',14,'Calmo e Controlado',[5,'longo']),('sw_erudito',17,'Calmo e Controlado',[6,'longo']),('sw_erudito',13,'Conselho Sábio',[1,'curto']),('sw_sentinela',9,'Manifestar Ideais',[3,'longo']),('sw_operativo',3,'Mau Pressentimento',[1,'longo'])]:
        r=usos(c,n); ok(f'{nome}, nível {n}',r.get(nome)==q,r)
    r=usos('sw_consular',13,'sw5e_way_of_lightning'); ok('arquétipo: vale o número do nível alto, sem repetir a linha',r['Repreensão Escaldante']==[5,'longo'] and r['Afinidade Chocante']==[5,'curto'] and len([k for k in r if 'Repreensão' in k])==1,r)
    r=usos('sw_consular',18,'sw5e_way_of_technology'); ok('limite de círculo não vira contador',not any('Nível Máximo' in k or 'Conjuração' in k for k in r),r)
    r=usos('sw_monge',11,'sw5e_ec_kro_var_order'); ok('usos iguais à proficiência e à metade dela',r['Adepto Elemental'][0]==4 and r['Mestre Elemental'][0]==2,r)
    r=usos('sw_guerreiro',5,'',{'especie':'zabrak','tl':[{'k':'sw5e_lucky'},{'k':'sw5e_quick_witted'}]}); ok('espécie e talentos',r.get('Segundo Coração')==[1,'longo'] and r.get('Pontos de Sorte')==[3,'longo'] and r.get('Raciocínio Rápido')==[3,'longo'],r)
    r=usos('sw_berserker',10,'sw5e_ec_armored_approach'); ok('melhoria não escolhida não conta',not {'Campo Defensivo','Sonar Integrado'}&set(r),r)
    r=usos('sw_berserker',10,'sw5e_ec_armored_approach',{'esc':{'sw_d_personalizada':['hab:Campo Defensivo']}}); ok('a escolhida conta','Campo Defensivo' in r and 'Sonar Integrado' not in r,r)
    ids=J("(f=>recursosDaFicha(f,calcula(f)).map(r=>r.id))(__f('sw_guerreiro',20,'sw5e_praetorian_specialist'))"); ok('ids sem repetição',len(ids)==len(set(ids)),ids)
    E("__f('sw_guerreiro',2);idDaFichaAberta='t';abaDaFicha='combate';location.hash='#ficha'"); W(600)
    E("fichas.t.pv.atual=3;desenhaFicha()"); W(300); g.locator('#v-ficha [data-a=resroll][data-r=folego]').first.click(); W(500)
    ok('Retomar o Fôlego cura e gasta o uso',E("fichas.t.pv.atual")>3 and E("fichas.t.res.folego")==1,E("[fichas.t.pv,fichas.t.res]"))
    E("act.curto({dataset:{}})"); W(300); ok('o descanso curto devolve',E("+fichas.t.res.folego||0")==0)

    # ---------- maestrias fora da mesa ----------
    M="{esc:{sw_estG:[],sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']},armas:['%s'].map(k=>swArmaDaFicha(SW_ARMAS[k],fichas.sw))}"
    extra=lambda m,arma:J("(f=>{const c=calcula(f),a={...f.armas[0],prof:true};return danosExtras(f,c).filter(d=>/^mae_/.test(d.id)&&(!d.w||d.w(dadosDaArma(a,contaDoAtaque(f,a,c))))).map(d=>[d.id,d.hit||0,d.e])})(__f('sw_guerreiro',9,'',%s))"%(M%(m,arma)))
    x=extra('great_weapon_mastery','great_saber'); ok('Arma Grande: −4 no ataque e +8 no dano com arma de duas mãos',x==[['mae_grande',-4,'8']] and extra('great_weapon_mastery','blaster_rifle')==[],x)
    ok('Atirador de Elite só com blaster',extra('sharpshooter_mastery','blaster_rifle')==[['mae_elite',-4,'8']] and extra('sharpshooter_mastery','lightsaber')==[],extra('sharpshooter_mastery','blaster_rifle'))
    ok('sem a maestria, nada muda',extra('assisting_mastery','blaster_rifle')==[])
    sv=lambda m:E("(f=>{const antes=calcula(f).sv.des;swEscudoDaFicha(f,Object.values(SW_ESCUDOS)[0]);atualizaDefesas(f);const c=calcula(f);return [c.sv.des-antes,!!f.escudo]})(__f('sw_guerreiro',9,'',{esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']}}))"%m)
    ok('Escudo: soma o bônus do escudo na salvaguarda de DES',sv('shield_mastery')[0]>0 and sv('assisting_mastery')==[0,True],[sv('shield_mastery'),sv('assisting_mastery')])
    reacao=lambda m,t,**k:J("(f=>reacaoFicha(f,calcula(f),null,10,'cinético',{t:%d,n:12,ca:15,c:%s}).map(o=>o.n))(__f('%s',%d,'%s',%s))"%(t,'false' if k.get('longe') else 'true',k.get('c','sw_guerreiro'),k.get('n',9),k.get('sk',''),k.get('mais') or "{esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']}}"%m))
    ok('Duelista: reação só quando faz errar',reacao('duelist_mastery',17)==['Maestria de Duelista'] and reacao('duelist_mastery',19)==[],[reacao('duelist_mastery',17),reacao('duelist_mastery',19)])
    ok('Duelista não vale à distância; Equilíbrio vale',reacao('duelist_mastery',17,longe=1)==[] and reacao('equilibrium_mastery',17,longe=1)==['Maestria de Equilíbrio'])
    ok('Escudo da Força e Deflexão',reacao('',16,c='sw_consular',n=5,mais='{}')==['Escudo da Força'] and reacao('',16,c='sw_sentinela',n=5,mais='{}')==['Deflexão'],[reacao('',16,c='sw_consular',n=5,mais='{}'),reacao('',16,c='sw_sentinela',n=5,mais='{}')])
    H="{esc:{sw_d_superior:['hab:%s'],sw_d_personalizada:['hab:%s']}}"
    a=reacao('',19,c='sw_batedor',n=15,sk='sw5e_hunter_technique',mais=H%('Esquiva Sobrenatural','x')); b_=reacao('',19,c='sw_batedor',n=15,sk='sw5e_hunter_technique',mais=H%('Evasão','x'))
    ok('Caçador: Esquiva Sobrenatural só para quem escolheu','Esquiva Sobrenatural' in a and 'Esquiva Sobrenatural' not in b_,[a,b_])
    ca=lambda x:E("calcula(__f('sw_berserker',10,'sw5e_ec_armored_approach',%s)).ca"%(H%('x',x))); ok('Camada Defletora: +1 na CA',ca('Camada Defletora')==ca('Campo Defensivo')+1)
    im=lambda x:J("condicaoImunidadeFicha(Object.assign(__f('sw_berserker',10,'sw5e_ec_armored_approach',%s),{id:'%s'}))"%(H%('x',x),x)); ok('Interface Neural: imune só para quem escolheu','amedrontado' in im('Interface Neural') and 'amedrontado' not in im('Campo Defensivo'),[im('Interface Neural'),im('Campo Defensivo')])
    ok('Adepto de Poderes ignora a resistência do tipo escolhido',E("defesasIgnoradas(__f('sw_consular',4,'',{tl:[{k:'sw5e_power_adept'}],esc:{sw_d_adepto:['adepto:fogo']}}),{mag:1})")=='!fogo,^fogo',E("defesasIgnoradas(fichas.t,{mag:1})"))
    E("__f('sw_guerreiro',9,'',{esc:{sw_cl_guerreiro:['mastery_strategist']}});idDaFichaAberta='t';desenhaFicha();act.escpick({dataset:{g:'sw_d_mae_estrategista'}})"); W(700)
    t=g.inner_text('#modalroot'); ok('a janela diz o que é automático e o que é só texto','No combate: botão no ataque' in t and 'Só texto' in t,t[:400]); g.screenshot(path=os.path.join(SAIDA,'sw5e_maestrias.png')); E("fechaJanela()")
    r=J("(f=>{f.dmgX={furia:true};const d=defesasDaFicha(f).filter(x=>x.tp==='res'&&x.on!==false);return ['cinético','energia','fogo'].map(t=>danoDepoisDasDefesas(d,t,10).v)})(__f('sw_berserker',3))"); ok('Fúria: metade do dano cinético e de energia',r==[5,5,10],r)
    ok('texto com resistência a cinético, íon e sônico é entendido',J("tiposDe('Resistência a dano cinético, de íon e sônico')")==['cinético','íon','sônico'])
    ok('ficha de D&D não ganha contador nem maestria',J("(f=>[swRecursosDeCombate(f),reacoesDoSw5e(f,calcula(f),{t:16,n:10},5)])({...clone(fichas.t),mundo:undefined})")==[[],[]])
    ok('nenhum erro na página',not erros,erros[:3])
    F1=E("(f=>{f.pv.atual=40;return JSON.stringify(f)})(__f('sw_guerreiro',9,'',{esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['guerrilla_mastery']},especie:'zabrak',armas:['blaster_rifle','lightsaber'].map(k=>({...swArmaDaFicha(SW_ARMAS[k],fichas.sw),prof:true}))}))")
    b.close()

    # ================= na mesa (mestre e jogadora) =================
    h2=h
    h2=h2.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
    h2=h2.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h2,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(F1); f.update({'dono':'ana','id':'fA','nome':'Lia'})
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':{'sis':'sw5e'},'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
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
    ok('mesa aberta com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    muda=lambda js:(E(P,"mudaFicha(f=>{%s})"%js),W(500))
    maes=lambda m:muda("f.esc={sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']}"%m)
    E(P,"idDaFichaAberta='fA'"); W(300)
    vant=lambda a,b_,alc:E(P,"(r=>[r.d,r.cob])(vantagemNoAtaque(MAPA.toks.get('%s'),MAPA.toks.get('%s'),false,%s))"%(a,b_,alc))
    LONGE="{t:'dist',r:[6,60],n:1.5}"
    a=vant('tA','tG',LONGE); maes('sharpshooter_mastery'); b_=vant('tA','tG',LONGE)
    ok('Atirador de Elite: longo alcance sem desvantagem','longo alcance' in a[0] and 'longo alcance' not in b_[0],[a,b_])
    maes('sentinel_mastery'); ok('Sentinela: vale contra quem Desengaja',E(P,"maestriaDeSentinela(MAPA.toks.get('tA'))") is True and E(P,"maestriaDeSentinela(MAPA.toks.get('tO'))") is False)
    maes('defense_mastery'); muda("f.defesa=[{id:'a',t:'armadura',n:'Pesada',k:Object.keys(ARMADURAS).find(k=>/^sw_/.test(k)&&ARMADURAS[k][2]==='p')}];f.defArm='a';atualizaDefesas(f)")
    r=E(P,"(f=>[danoQuePassa(MAPA.toks.get('tA'),f,calcula(f),10,'cinético').v,danoQuePassa(MAPA.toks.get('tA'),f,calcula(f),10,'fogo').v])(fichas.fA)"); ok('Defesa: −4 no dano de arma, nada no fogo',r==[6,10],[r,E(P,'[fichas.fA.armadura,fichas.fA.defesa]')])
    maes('berserk_mastery'); ok('Berserker: vantagem contra ficar amedrontado',E(P,"[vantagemDosLivrosNaSalvaguarda(MAPA.toks.get('tA'),'car',['amedrontado']),vantagemDosLivrosNaSalvaguarda(MAPA.toks.get('tA'),'car',['caido'])]")==['Maestria Berserker',''])
    r=E(P,"(f=>{const q=quedaSegura(f,calcula(f));return [q,f.res]})(clone(fichas.fA))"); ok('Segundo Coração: fica com 1 PV e gasta o uso',r[0]['hp']==1 and 'Segundo Coração' in r[0]['tx'] and r[1].get('swu_segundo_coracao')==1,r)
    # vez da jogadora, com iniciativa: a pergunta do dano extra
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok}}))"); W(500)
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W(700)
    maes('onslaught_mastery'); op=lambda:[o['id'] for o in json.loads(E(P,"JSON.stringify(situacaoOpcoes(fichas.fA,fichas.fA.armas[1],MAPA.toks.get('tA'),['tO'],()=>0))"))]
    ok('Investida: pergunta o dano ao acertar',op()==['mae_investida'],op()); maes('guerrilla_mastery'); ok('Guerrilha: só com um aliado colado no alvo',op()==[],op())
    maes('covert_mastery'); ok('Furtiva: só com vantagem',op()==[] and 'mae_furtiva' in [o['id'] for o in json.loads(E(P,"JSON.stringify(situacaoOpcoes(fichas.fA,fichas.fA.armas[1],MAPA.toks.get('tA'),['tO'],()=>1))"))])
    # botões: Causar Dano, técnica elemental e Aptidão Potente
    svs=lambda:E(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>[o.dados.nome,o.dados.at,o.dados.cd,o.dados.alvos,o.dados.dano&&o.dados.dano.expr])")
    limpa=lambda:(E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.id))"),W(400),E(P,"idDaFichaAberta='fA';gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:0,atq:0})"),W(300))
    E(P,"marcaAlvos(['tO'])"); limpa()
    muda("f.classes=[{c:'sw_guardiao',n:5,sk:''}];f.nivel=5;f.res={};f.esc={sw_d_canalizar:['hab:Causar Dano']}"); A_(P,'livroacao',v='causardano'); W(800); x=svs()
    ok('Causar Dano: CON, nível + CAR, gasta um uso',len(x)==1 and x[0][1]=='con' and x[0][4]=='8' and E(P,"fichas.fA.res.swu_canalizar_a_forca")==1,[x,E(P,"fichas.fA.res")])
    limpa(); muda("f.classes=[{c:'sw_monge',n:6,sk:'sw5e_ec_kro_var_order'}];f.nivel=6;f.res={};f.esc={sw_d_adepto_elem:['hab:Chama do Filhote']}"); A_(P,'livroacao',v='el_chama'); W(800); x=svs()
    ok('Chama do Filhote: DES contra a CD de foco, 3d8',len(x)==1 and x[0][1:3]==['des',14] and x[0][4]=='3d8' and E(P,"fichas.fA.res.swu_adepto_elemental")==1,[x,E(P,"fichas.fA.res")])
    ok('nenhum erro na mesa',not errs,errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
