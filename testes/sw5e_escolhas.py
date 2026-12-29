"""SW5e: escolhas abertas por outra escolha, talento, arquétipo ou espécie. Uso: python testes/sw5e_escolhas.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:500]))

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1200,'height':900}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(600)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=250:g.wait_for_timeout(n)
    J=lambda s:json.loads(E('JSON.stringify('+s+')'))
    E("poeModo('sw5e')"); W(500)
    def ficha(classe,n,sk='',especie='nautolan',**mais):
        extra=json.dumps({'skills':{},'saves':{},'magias':[],'armas':[],'defesa':[],'inventario':[],'moedas':{},**mais},ensure_ascii=False)
        E("fichas={},fichas.t1=arrumaFicha({id:'t1',nome:'Teste',sis:'2014',mundo:'sw5e',packs:['sw5e','sw5e_ec'],especie:'%s',bg:'agent',classes:[{c:'%s',n:%d,sk:'%s'}],nivel:%d,attr:{for:14,des:14,con:14,int:10,sab:14,car:12},pv:{atual:10},...%s})"%(especie,classe,n,sk,n,extra))
        E("idDaFichaAberta='t1';location.hash='#ficha';abreRota();abaDaFicha='carac';desenhaFicha()"); W()
    grupos=lambda: J("escGrupos(fichaAberta()).map(x=>[x.g.n,x.max])")
    tem=lambda n: next((q for m,q in grupos() if m==n),0)
    gid=lambda n: E("(escGrupos(fichaAberta()).find(x=>x.g.n===%s)||{g:{}}).g.id"%json.dumps(n,ensure_ascii=False))
    # escolhe pela tela: botão do grupo, depois "Escolher" na janela
    def escolhe(grupo,chave,abre=True):
        if abre: g.locator('#v-ficha [data-a=escpick][data-g="%s"]'%gid(grupo)).click(); W()
        g.locator('#modal [data-a=escadd][data-v="%s"], [data-a=escadd][data-v="%s"]'%(chave,chave)).first.click(); W(350)
    tira=lambda grupo,chave: (E("act.escdel({dataset:{g:%s,v:%s}})"%(json.dumps(gid(grupo)),json.dumps(chave,ensure_ascii=False))),W())
    motivo=lambda grupo,chave: E("(()=>{const f=fichaAberta(),x=escGrupos(f).find(x=>x.g.id===%s);return modulo('ficha').then(()=>{act.escpick({dataset:{g:x.g.id}})}).then(()=>0)})()"%json.dumps(gid(grupo)))

    # ---------- a tabela inteira ----------
    r=J("ESC.G.filter(g=>g.quantas).map(g=>[g.id,g.n,g.o.length,g.o.filter(o=>!o[1]||!o[3]).length,new Set(g.o.map(o=>o[0])).size])")
    ok('mais de 100 grupos, todos com opções, texto e sem repetição',len(r)>100 and all(x[2]>0 and x[3]==0 and x[4]==x[2] for x in r),[x for x in r if x[2]==0 or x[3] or x[4]!=x[2]])
    ok('ids sem repetição',E("new Set(ESC.G.map(g=>g.id)).size===ESC.G.length"))
    r=J("ESC.G.filter(g=>g.quantas).flatMap(g=>g.o.filter(o=>o[4]&&o[4].apl&&o[4].apl[0]==='poder'&&!(MAGIAS_DND.porNome[o[4].apl[1].toLowerCase()]||{}).swTipo).map(o=>o[1]))")
    ok('todo poder da lista existe no catálogo',r==[],r[:8])
    poucas=J("(()=>{const f=fichas;return ESC.G.filter(g=>g.quantas&&!g.promessa&&g.o.length<3&&!/canalizar|interrupcao|esp_|_fer|estudioso|rancor|conjurador|astuto_forca|multiplo|precisao|totem|_(vicio|tutela|esquadrao|montado|shien|vonil|sucateiro|medico|chef|geneticista)$/.test(g.id)).map(g=>[g.id,g.o.length])})()")
    ok('nenhuma lista ficou curta por engano',poucas==[],poucas)

    # ---------- o caso do print: Estrategista de Maestria ----------
    ficha('sw_guerreiro',3)
    ok('sem a estratégia, a maestria não aparece',tem('Maestria de Combate (Estrategista de Maestria)')==0)
    escolhe('Estratégias de Guerreiro','mastery_strategist')
    ok('Estrategista de Maestria abre a lista de maestrias na hora','Maestria de Duelista' in g.inner_text('body'),grupos())
    escolhe('','dueling_mastery' if E("!!SW5E.OPCOES.maestrias.dueling_mastery") else E("Object.keys(SW5E.OPCOES.maestrias)[0]"),False)
    tx=g.inner_text('#v-ficha')
    ok('a maestria escolhida fica na ficha',tem('Maestria de Combate (Estrategista de Maestria)')==1 and len(J("fichaAberta().esc.sw_d_mae_estrategista"))==1 and 'Maestria de' in tx,J("fichaAberta().esc"))
    g.locator('#v-ficha h3',has_text='Escolhas').first.scroll_into_view_if_needed(); W(150); g.screenshot(path=os.path.join(SAIDA,'sw5e_escolhas.png'))
    tira('Estratégias de Guerreiro','mastery_strategist')
    ok('tirar a estratégia fecha a escolha de dentro',tem('Maestria de Combate (Estrategista de Maestria)')==0)

    # ---------- estilo repetido e escolha em cadeia ----------
    ficha('sw_guerreiro',7,esc={'sw_estG':['superiority_style'],'sw_cl_guerreiro':['style_strategist']})
    ok('segundo estilo de luta',tem('Estilo de Luta (Estrategista de Estilos)')==1,grupos())
    E("act.escpick({dataset:{g:'sw_d_est_style_strategist'}})"); W()
    ok('o mesmo estilo não vale duas vezes','já tem em Estilo de Luta' in g.inner_text('body') and g.locator('[data-a=escadd][data-v=superiority_style]').count()==0)
    escolhe('','formfighting_style',False)
    ok('escolha em cadeia: o estilo das Formas abre três formas',tem('Formas de Sabre (Estilo de Luta com Formas)')==3,grupos())
    E("fechaJanela()")
    r=J("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).filter(r=>/uperioridade/.test(r.n)).map(r=>[r.n,r.max])")
    ok('Estilo de Superioridade: uma manobra e um dado que cresce',tem('Manobra (Estilo de Superioridade)')==1 and ['Superioridade do estilo (d6)',1] in r,r)

    # ---------- perícia, ferramenta e idioma entram na ficha e saem ----------
    ficha('sw_guerreiro',3,esc={'sw_cl_guerreiro':['skilled_strategist']},skills={'atle':1})
    n='Proficiências (Estrategista Habilidoso)'
    escolhe(n,'sk:furt'); c=J("[fichaAberta().skills,calcula(fichaAberta()).sk.furt]")
    ok('perícia escolhida: proficiente de verdade',c[0].get('furt')==1 and c[1]==4,c)
    g.locator('#v-ficha [data-a=escpick][data-g="%s"]'%gid(n)).click(); W()
    r=[g.locator('[data-a=escadd][data-v^="%s:"]'%k).count() for k in ('sk','fer')]
    ok('uma perícia só: daí em diante, ferramenta',r[0]==0 and r[1]>20,r)
    escolhe('','fer:Kit de mecânico',False)
    ok('ferramenta do SW5e entra na ficha',J("fichaAberta().ferr").get('Kit de mecânico')==1,J("fichaAberta().ferr"))
    tira('Estratégias de Guerreiro','skilled_strategist')
    ok('desfazer tira o que veio da escolha e deixa o que a pessoa marcou',J("[fichaAberta().skills,fichaAberta().ferr]")==[{'atle':1},{}],J("[fichaAberta().skills,fichaAberta().ferr]"))
    ficha('sw_guerreiro',3,esc={'sw_cl_guerreiro':['skilled_strategist'],'sw_d_prof_skilled_strategist':['sk:atle']},skills={'atle':1})
    tira('Estratégias de Guerreiro','skilled_strategist')
    ok('perícia que a ficha já tinha não some junto',J("fichaAberta().skills")=={'atle':1})

    # ---------- espécie, arma e opção que se repete ----------
    ficha('sw_consular',3,especie='human')
    r=[x for x,_ in grupos()]
    ok('Humano: perícia, ferramenta e arma',sum('Versatilidade Humana' in x for x in r)==3,r)
    antes=J("swProficiente(fichaAberta(),Object.values(SW5E.EQUIP.ARMAS).find(a=>a.n==='Rifle blaster'))")
    escolhe('Versatilidade Humana: arma (Humano)','arma:Rifle blaster')
    ok('arma escolhida: passa a ser proficiente',not antes and E("swProficiente(fichaAberta(),Object.values(SW5E.EQUIP.ARMAS).find(a=>a.n==='Rifle blaster'))"))
    ok('Afinidade com a Força tem os três aspectos',tem('Afinidade com a Força')==1)
    p0=E("calcula(fichaAberta()).swp.forca.max"); escolhe('Afinidade com a Força','bendu'); p1=E("calcula(fichaAberta()).swp.forca.max")
    ok('Bendu soma SAB e CAR nos pontos de Força',p1-p0==1,[p0,p1])
    ficha('sw_operativo',7,esc={'sw_cl_operativo':['learner_s_exploit']})
    E("act.escpick({dataset:{g:'sw_cl_operativo'}})"); W()
    escolhe('','learner_s_exploit',False); E("fechaJanela()")
    ok('truque que pode repetir: duas vezes dá quatro proficiências',tem('Proficiências (Truque do Aprendiz)')==4,grupos())
    tira('Truques de Operativo','learner_s_exploit')
    ok('tirar uma vez deixa a outra',J("fichaAberta().esc.sw_cl_operativo")==['learner_s_exploit'])

    # ---------- resistência, em fúria ou sempre ----------
    ficha('sw_berserker',2,esc={'sw_cl_berserker':['dewback_s_instinct'],'sw_d_dewback':['res:fogo','res:frio','res:íon']})
    lig=lambda: J("defesasDaFicha(fichaAberta()).filter(d=>/Dewback/.test(d.n)).map(d=>[d.t[0],d.on])")
    a=lig(); r=J("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).map(r=>[r.id,r.max])")
    ok('Berserker: Fúria com 2 usos e +2 de dano para ligar',['furia',2] in r and J("danosExtras(fichaAberta(),calcula(fichaAberta())).filter(d=>d.id==='furia').map(d=>[d.e,d.liga])")==[['2','furia']],r)
    E("fichaAberta().dmgX={furia:true}"); d=lig()
    ok('em fúria: resistência a cinético e energia',J("defesasDaFicha(fichaAberta()).filter(d=>d.k==='sw.furia').map(d=>[d.t.join(),d.on])")==[['cinético,energia',True]])
    ok('Instinto do Dewback: três resistências, só em fúria',[x[1] for x in a]==[False]*3 and [x[1] for x in d]==[True]*3 and sorted(x[0] for x in d)==['fogo','frio','íon'],[a,d])

    # ---------- poder de fora da lista ----------
    ficha('sw_erudito',5,'',tl=[{'k':'sw5e_force_sensitive'}])
    ok('Sensível à Força, 5º nível: dois à vontade, um de 1º e um de 2º',[tem('Poderes à vontade (Sensível à Força)'),tem('Poder de 1º círculo (Sensível à Força)'),tem('Poder de 2º círculo (Sensível à Força)')]==[2,1,1],grupos())
    alvo=E("ESC.G.find(g=>g.id==='sw_d_pod_forca_0').o[0][0]"); escolhe('Poderes à vontade (Sensível à Força)',alvo)
    ok('o poder entra na lista de poderes',J("fichaAberta().magias.map(m=>['pod:'+m.nome,m.aExtra])")==[[alvo,1]],J("fichaAberta().magias"))
    E("fichaAberta().tl=[];desenhaFicha()"); W()
    ok('sem o talento, o poder sai',J("fichaAberta().magias")==[])

    # ---------- como cada poder é pago ----------
    ficha('sw_erudito',5,'',tl=[{'k':'sw5e_force_sensitive'}])
    alvo=E("ESC.G.find(g=>g.id==='sw_d_pod_forca_1').o[0][0]"); escolhe('Poder de 1º círculo (Sensível à Força)',alvo)
    m=J("fichaAberta().magias[0]"); r=J("contaDaMagia(fichaAberta(),calcula(fichaAberta()),fichaAberta().magias[0])")
    ok('poder de talento: uma vez por descanso longo, com CD própria',m['usos']=={'max':1,'u':0,'r':'longo'} and r['dc']==12 and r['ab']=='car',[m,r])
    ficha('sw_consular',6,'sw5e_way_of_technology')
    alvo=E("ESC.G.find(g=>g.id==='sw_d_pod_mechu').o[0][0]"); escolhe('Segredos da Conjuração Tecnológica',alvo)
    m=J("[fichaAberta().magias[0].swPaga,swTipoDoPoder(fichaAberta(),fichaAberta().magias[0])]"); r=E("swOpcoesPontos(fichaAberta(),calcula(fichaAberta()),0,1).length")
    ok('Mechu-deru: poder de tecnologia pago com pontos da Força',m==['forca','forca'] and r==3,[m,r])
    E("act.escpick({dataset:{g:'sw_d_pod_mechu'}})"); W()
    ok('círculo acima do permitido fica travado','2º círculo: ainda não' in g.inner_text('body') and g.locator('[data-a=escadd]').count()>5); E("fechaJanela()")
    ficha('sw_monge',3,esc={'sw_cl_monge':['vow_of_the_devoted']})
    alvo=E("ESC.G.find(g=>g.id==='sw_d_pod_devoto').o.find(o=>o[6]===1)[0]")
    E("act.escpick({dataset:{g:'sw_d_pod_devoto'}})"); W(); escolhe('',alvo,False)
    r=J("swOpcoesPontos(fichaAberta(),calcula(fichaAberta()),0,1)"); f=J("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).map(r=>[r.id,r.n,r.max])")
    ok('Voto do Devoto: pago com pontos de foco',len(r)==1 and '1 de foco, tem 3' in r[0] and f[0][2]==3,[r,f])
    ficha('sw_sentinela',3,skills={'furt':1},esc={'sw_cl_sentinela':['ideal_of_the_artisan']}); x=E("calcula(fichaAberta()).sk.furt")
    escolhe('Perícia do Ideal do Artesão','mais:furt'); ok('Ideal do Artesão soma metade do atributo na perícia',E("calcula(fichaAberta()).sk.furt")==x+1)
    ficha('sw_guardiao',12,esc={'sw_maestrias':[]},tl=[{'k':'sw5e_formfighting_dabbler'}])
    ok('Iniciado nas Formas: uma forma para quem não conhece nenhuma',tem('Formas de Sabre (Iniciado nas Formas)')==1)

    # ---------- manobra assinatura, conjuração, especialização, Resiliente ----------
    ficha('sw_guerreiro',3,'sw5e_tactical_specialist'); m=J("ESC.G.find(g=>g.id==='sw_manG').o.map(o=>o[0])")
    E("fichaAberta().esc={sw_manG:[%s]};desenhaFicha();act.escpick({dataset:{g:'sw_d_assinatura'}})"%json.dumps(m[0])); W()
    ok('Manobra Assinatura só oferece as conhecidas',g.locator('[data-a=escadd]').evaluate_all('L=>L.map(b=>b.dataset.v)')==[m[0]])
    E("fechaJanela()")
    ficha('sw_consular',4,'',tl=[{'k':'sw5e_casting_specialist'}]); cd=lambda: E("calcula(fichaAberta()).swp.forca.escolas.Luz.cd")
    x=cd(); escolhe('Especialista em Conjuração','conj_forca'); ok('Especialista em Conjuração: +1 na CD',cd()==x+1,[x,cd()])
    ok('Especialização do operativo, erudito e batedor aparece ao subir de nível',J("[['sw_operativo',6],['sw_erudito',3],['sw_batedor',6],['sw_guerreiro',6]].map(([c,n])=>periciasGanhas('2014',c,n,'',true).length)")==[1,1,1,0])
    ok('Resiliente deixa escolher o atributo',E("TALENTOS_E_ITENS.T.sw5e_resilient.a")=='todos')

    # ---------- armas que a subclasse, a espécie ou o talento treina (95-sw5e/080) ----------
    prof=lambda n: J("swProficiente(fichaAberta(),Object.values(SW_ARMAS).find(a=>a.n===%s))"%json.dumps(n,ensure_ascii=False))
    ficha('sw_engenheiro',3); x=[prof('Rifle blaster'),prof('Vibroespada')]; ficha('sw_engenheiro',3,'sw5e_armstech_engineering'); ok('Engenharia de Armas: blasters e vibroarmas marciais',x==[False,False] and prof('Rifle blaster') and prof('Vibroespada') and not prof('Sabre duplo'),x)
    ficha('sw_consular',3,'sw5e_ec_way_of_technology'); ok('Caminho da Tecnologia: só blasters simples',prof('Pistola blaster') and not prof('Rifle blaster'))
    ficha('sw_guardiao',3,'sw5e_ec_ysannanite_form'); ok('Ysannanite: marciais, menos as de duas mãos',prof('Pistola pesada') and not prof('Rifle blaster'))
    ficha('sw_consular',1,'','gungan'); ok('Gungan: Tecnobastão',prof('Tecnobastão')); ficha('sw_consular',1); ok('  outra espécie não',not prof('Tecnobastão'))
    ficha('sw_consular',4,'',tl=[{'k':'sw5e_weapon_expert'}]); ok('Especialista em Armas: todas, menos as exóticas',prof('Canhão de assalto') and prof('Sabre duplo') and not prof('Chicote neurônico'))
    acerto=lambda: J("(()=>{const f=fichaAberta();return contaDoAtaque(f,f.armas[0],calcula(f)).hit})()")
    ficha('sw_engenheiro',3); E("mudaFicha(f=>{f.armas=[swArmaDaFicha(Object.values(SW_ARMAS).find(a=>a.n==='Rifle blaster'),f)]})"); W(); x=acerto(); E("mudaFicha(f=>{f.classes[0].sk='sw5e_armstech_engineering'})"); W(); ok('arma que já estava na ficha passa a somar a proficiência',acerto()==x+2,[x,acerto()])
    r=J("[...Object.values(SW_ARMAS_DA_SUBCLASSE),...Object.values(SW_ARMAS_DA_ESPECIE)].map(t=>[String(t).slice(0,60),Object.values(SW_ARMAS).filter(a=>typeof t==='function'?t(a):t.some(x=>x.includes(':')?swRegraServe(x,a):x===a.n)).length,typeof t==='function'?1:t.filter(x=>!x.includes(':')).length])")
    ok('toda linha da tabela acha as armas dela',all(q>=max(1,m) for _,q,m in r),[x for x in r if x[1]<max(1,x[2])])
    r=J("[...Object.keys(SW_ARMAS_DA_SUBCLASSE).filter(k=>!Object.keys(REGRAS_DND.SUB).some(c=>/^sw_/.test(c)&&REGRAS_DND.SUB[c][k])),...Object.keys(SW_ARMAS_DA_ESPECIE).filter(k=>!PHB_2014.RACAS[k])]")
    ok('toda subclasse e espécie da tabela existe',r==[],r)

    # ---------- perícias e ferramentas fixas do arquétipo e da espécie (95-sw5e/090) ----------
    r=J("[...Object.values(SW_FIXAS_DO_ARQUETIPO),...Object.values(SW_FIXAS_DA_ESPECIE)].flat().filter(x=>{const [t,k]=x.split(':');return t==='pericia'?!NOME_DA_PERICIA[k]:!Object.values(SW5E.EQUIP.ITENS).some(i=>i.n===k)})"); ok('toda perícia e ferramenta fixa existe no catálogo',r==[],r)
    r=J("(()=>{const subs=Object.keys(REGRAS_DND.SUB).filter(c=>/^sw_/.test(c)).flatMap(c=>Object.keys(REGRAS_DND.SUB[c])).map(s=>swChaveDoArquetipo(s).replace(/_companion$/,''));return [...Object.keys(SW_FIXAS_DO_ARQUETIPO).filter(k=>!subs.includes(k)),...Object.keys(SW_FIXAS_DA_ESPECIE).filter(k=>!PHB_2014.RACAS[k])]})()"); ok('todo arquétipo e espécie da tabela existe',r==[],r)
    ficha('sw_engenheiro',3,'sw5e_ec_biochem_engineering'); W(); r=J("[fichaAberta().skills,fichaAberta().ferr]"); ok('Engenharia Bioquímica: Medicina e dois kits',r==[{'medi':1},{'Kit de bioquímico':1,'Kit de envenenador':1}],r)
    E("mudaFicha(f=>{f.classes[0].sk=''});desenhaFicha()"); W(); r=J("[fichaAberta().skills,fichaAberta().ferr]"); ok('  e saem ao trocar',r==[{},{}],r)
    ficha('sw_consular',1,'','rodian'); W(); r=J("fichaAberta().skills"); ok('Rodian: Sobrevivência e Furtividade',r=={'sobr':1,'furt':1},r)
    ficha('sw_erudito',3,'sw5e_physician_pursuit'); ok('Médico escolhe Medicina ou Natureza',tem('Perícia (Prática Médica)')==1)
    r=J(r'''(()=>{const Q=/(ferramentas? d|\bkits?\b|implementos|instrumento|Acrobacia|Atletismo|Atuação|Adestrar|Enganação|Furtividade|Saber|Intimidação|Intuição|Investigação|Medicina|Natureza|Percepção|Persuasão|Prestidigitação|Pilotagem|Tecnologia|Sobrevivência|perícia|idioma)/,R=/profici[êe]ncia (em|com|na|n?uma)|aprende um idioma/i,faltam=[];
      for(const c in REGRAS_DND.SUB)if(/^sw_/.test(c))for(const sk in REGRAS_DND.SUB[c])for(const x of REGRAS_DND.SUB[c][sk].f||[]){if(x[0]>20||!String(x[2]).split(/[.;]\s/).some(p=>R.test(p)&&Q.test(p)))continue;
        const f={sis:'2014',mundo:'sw5e',especie:'x',classes:[{c,n:20,sk}],tl:[],esc:{},packs:['sw5e','sw5e_ec']};
        if(!swProficienciasFixas(f).length&&!escGrupos(f).some(y=>y.g.o.some(z=>z[4]&&z[4].apl&&/pericia|ferramenta|idioma/.test(z[4].apl[0]))))faltam.push(sk)}
      return faltam})()'''); ok('nenhum arquétipo promete perícia ou ferramenta sem dar',r==[],r)

    # ---------- fichas de D&D não veem nada disto ----------
    E("poeModo('dnd');exemplo()"); W(400)
    ok('D&D: nenhum grupo do SW5e',J("Object.values(fichas).filter(f=>!ehSw(f)&&!ehCpr(f)).flatMap(f=>escGrupos(f)).filter(x=>x.g.sw).length")==0)
    ok('sem erros na página',not erros,erros[:3])
    b.close()
print('\n%d ok, %d falhas'%(F[0],F[1])); sys.exit(1 if F[1] else 0)
