"""SW5e, conteúdo expandido: pacote opcional por ficha, listas da criação, ficha pronta e Holocron. Uso: python testes/sw5e_expandido.py"""
import os,sys
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':860}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    opcoes=lambda sel:g.locator(sel+' option').evaluate_all("L=>L.map(o=>o.value)")
    grupos=lambda sel:g.locator(sel+' optgroup').evaluate_all("L=>L.map(o=>o.label)")
    chave='[data-a=wpack][data-v=sw5e_ec]'

    # ---------- o catálogo ----------
    ok('catálogo: 111 espécies e 41 antecedentes do conteúdo expandido',E("[Object.values(SW5E.RACAS).filter(e=>e.pk==='ec').length,Object.values(SW5E.BGS).filter(e=>e.pk==='ec').length]")==[111,41])
    ok('todo traço tem nome e texto',E("Object.values(SW5E.RACAS).every(e=>e.bio&&e.nota&&e.tr.length>1&&e.tr.every(([n,t])=>n&&t))"))
    ok('todo antecedente tem característica, resumo e equipamento',E("Object.values(SW5E.BGS).every(b=>b.r&&b.caract&&b.caract_txt&&b.equip)"))
    ingles=E(r"[...Object.values(SW5E.RACAS).flatMap(e=>[e.bio,...e.tr.map(t=>t.join(' '))]),...Object.values(SW5E.BGS).map(b=>b.r+' '+b.caract_txt+' '+b.equip)].filter(t=>/\b(you|your|the|with|damage|saving)\b/i.test(t))")
    ok('nenhum texto ficou em inglês',not ingles,ingles[:3])

    # ---------- criação ----------
    g.click('.sisSel [data-v=sw5e]'); W(500); E("w=swNovoRascunho();location.hash='#nova'"); W(500)
    ok('desligado por padrão: só as 30 espécies do livro básico, sem grupos',len(opcoes('#w-sp'))==30 and not grupos('#w-sp') and g.get_attribute(chave,'aria-pressed')=='false',[len(opcoes('#w-sp')),grupos('#w-sp')])
    g.click(chave); W(300)
    ok('ligado: 141 espécies em dois grupos',len(opcoes('#w-sp'))==141 and grupos('#w-sp')==['Livro básico e suas criações','Conteúdo expandido'],[len(opcoes('#w-sp')),grupos('#w-sp')])
    ok('os livros de D&D não aparecem',g.locator('.packs').count()==0 and 'elfo_alto' not in opcoes('#w-sp'))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_expandido_criacao.png'))
    g.select_option('#w-sp','kaleesh'); W(200)
    ok('a espécie mostra o resumo dos traços','Kaleesh: deslocamento 9 m' in g.inner_text('#v-nova') and 'rastreador' in g.inner_text('#v-nova'),g.locator('#v-nova .info').all_inner_texts())
    g.select_option('#w-sp','half_human'); W(200); E("w.step=1;renderWz()"); W(200)
    ok('meio-humano: +2 no primeiro atributo e +1 no segundo','+2 no 1º' in g.inner_text('#v-nova') and '+1 no 2º' in g.inner_text('#v-nova'))
    g.click('[data-a=wre][data-v=for]'); g.click('[data-a=wre][data-v=car]'); W(200)
    ok('meio-humano: os dois aumentos entram na conta','+2 FOR' in g.inner_text('#v-nova') and '+1 CAR' in g.inner_text('#v-nova'))
    ok('antecedentes: 61, em dois grupos',len([v for v in opcoes('#w-bg') if v!='custom'])==61 and len(grupos('#w-bg'))==2,[len(opcoes('#w-bg')),grupos('#w-bg')])
    E("w.step=0;renderWz()"); W(200); g.select_option('#w-sp','kaleesh'); g.click(chave); W(300)
    ok('desligar mantém a escolha já feita e esconde o resto',len(opcoes('#w-sp'))==31 and g.input_value('#w-sp')=='kaleesh',len(opcoes('#w-sp')))

    # ---------- ficha pronta ----------
    E("fichas.ec1=(norm({id:'ec1',nome:'Rukh',sis:'2014',mundo:'sw5e',packs:['sw5e','sw5e_ec'],especie:'noghri',bg:'bodyguard',classes:[{c:'sw_operativo',n:1,sk:''}],nivel:1,attr:{for:10,des:14,con:10,int:10,sab:10,car:10},skills:{},saves:{},pv:{max:'',atual:8,temp:0},magias:[],armas:[],defesa:[],inventario:[],moedas:{}}));cur='ec1';location.hash='#ficha'"); W(600)
    tx=g.inner_text('#v-ficha')
    ok('ficha: espécie e antecedente do expandido no cabeçalho','Noghri' in tx and 'Guarda-costas' in tx,tx[:300])
    g.click('#v-ficha [data-a=tab][data-v=carac]'); W(300)
    ok('ficha: traços em português','Salto Poderoso' in g.inner_text('#v-ficha'))
    g.click('#v-ficha [data-a=tab][data-v=perso]'); W(300)
    bt=g.locator('[data-a=fpack][data-v=sw5e_ec]')
    ok('ficha: o interruptor fica no cartão Regras, ligado',bt.count()==1 and bt.get_attribute('aria-pressed')=='true')
    bt.click(); W(300)
    ok('ficha: desligar tira o pacote e não apaga a espécie',E("fichas.ec1.packs.includes('sw5e_ec')")==False and E("spOf(fichas.ec1).n")=='Noghri')
    ok('ficha de D&D nunca vê o conteúdo expandido',not E("Object.values(P14.RACAS).some(v=>v.pk==='sw5e_ec'&&spOk({sis:'2014',packs:['sw5e_ec']},v))"))

    # ---------- Holocron ----------
    g.evaluate("location.hash='#tomo/especies'"); W(900)
    ok('Holocron: 141 espécies, com filtro de livro','141 verbetes' in g.inner_text('#v-tomo') and g.locator('#hc-liv').count()==1)
    g.select_option('#hc-liv','ec'); W(200)
    ok('Holocron: filtra o conteúdo expandido','111 verbetes' in g.inner_text('#v-tomo'))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_expandido_holocron.png'))
    g.evaluate("location.hash='#tomo/especies/miraluka'"); W(400)
    ok('Holocron: verbete com história, livro e traços',all(t in g.inner_text('#v-tomo') for t in ['Conteúdo expandido','Visão da Força','enxergam pela Força']))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_expandido_verbete.png'))
    g.evaluate("location.hash='#tomo/antecedentes/clone_trooper'"); W(400)
    ok('Holocron: antecedente do expandido','Patente da República' in g.inner_text('#v-tomo'))

    # ---------- leva 2: talentos, poderes e manobras ----------
    ok('catálogo: talentos 70 (EC) e 22 (WH), 66 poderes e 19 manobras',E("[['TALENTOS','ec'],['TALENTOS','wh'],['PODERES','ec']].map(([t,l])=>Object.values(SW5E[t]).filter(x=>x.pk===l).length).concat(Object.values(SW5E.OPCOES.manobras).filter(x=>x.pk==='ec').length)")==[70,22,66,19],E("Object.values(SW5E.TALENTOS).filter(x=>x.pk==='ec').length"))
    ok('talentos, poderes e manobras novos têm nome e texto em português',E(r"[...Object.values(SW5E.TALENTOS),...Object.values(SW5E.PODERES).map(p=>({...p,r:p.res})),...Object.values(SW5E.OPCOES.manobras)].filter(x=>x.pk).every(x=>x.n&&x.r&&x.r.length>30&&!/\\b(you|your|the|with|damage|saving)\\b/i.test(x.n+' '+x.r))"))
    ok('nenhum poder repete o nome de outro',E("(L=>new Set(L).size===L.length)(MG.lista.filter(m=>/^sw5e/.test(m.pk)).map(m=>m.n.toLowerCase()))"),E("(L=>L.filter((n,i)=>L.indexOf(n)!==i))(MG.lista.filter(m=>/^sw5e/.test(m.pk)).map(m=>m.n.toLowerCase()))"))
    pode=lambda packs,tab,ch:E(f"okPk({{sis:'2014',mundo:'sw5e',packs:{packs}}},{tab}['{ch}'],1)")
    ok('talento do Submundo só com o pacote dele',pode(['sw5e','sw5e_wh'],'TL.T','sw5e_weapon_focused_blade') and not pode(['sw5e','sw5e_ec'],'TL.T','sw5e_weapon_focused_blade'))
    ok('poder do expandido só com o pacote ligado',pode(['sw5e','sw5e_ec'],'MG.byId','sw_pyrokinesis') and not pode(['sw5e'],'MG.byId','sw_pyrokinesis'))
    ok('manobra do expandido só com o pacote ligado',E("[['sw5e'],['sw5e','sw5e_ec']].map(p=>ESC.G.find(g=>g.id==='sw_manG').o.filter(o=>escOk({sis:'2014',mundo:'sw5e',packs:p,classes:[]},o)).length)")==[100,119])
    ok('poder de ataque rola ataque (também no livro básico)',E("['sw_stinger','sw_shock'].map(k=>MG.byId[k].kind)")==['ATQ','ATQ'])
    E("fichas.ec1.packs=['sw5e','sw5e_ec','sw5e_wh'];fichas.ec1.classes=[{c:'sw_consular',n:4,sk:''}];cur='ec1';location.hash='#ficha'"); W(400)
    g.click('#v-ficha [data-a=tab][data-v=magias]'); W(300); g.click('#v-ficha [data-a=catmag]'); W(300); g.fill('#cmq','Pirocinese'); W(300)
    ok('catálogo de poderes da ficha mostra a Pirocinese','Pirocinese' in g.inner_text('#cmres'),g.inner_text('#cmres')[:200])
    g.locator('#cmres [data-a=cmadd]').first.click(); W(300); E("closeModal()"); W(200)
    ok('o poder entra na ficha',E("fichas.ec1.magias.length")==1)
    g.evaluate("location.hash='#tomo/poderes'"); W(400); g.select_option('#hc-liv','ec'); W(200)
    ok('Holocron: poderes filtrados por livro, com os outros filtros junto','66 verbetes' in g.inner_text('#v-tomo') and g.locator('#hc-esc').count()==1)
    g.select_option('#hc-esc','Tecnologia'); W(200); ok('Holocron: os filtros se somam','33 verbetes' in g.inner_text('#v-tomo'))
    g.screenshot(path=os.path.join(SAIDA,'sw5e_expandido_poderes.png')); g.select_option('#hc-esc',''); g.select_option('#hc-liv','')
    g.evaluate("location.hash='#tomo/talentos/weapon_supremacist_rifle'"); W(300)
    ok('Holocron: talento do Submundo','Supremacia em Rifles' in g.inner_text('#v-tomo') and 'Submundo' in g.inner_text('#v-tomo'))

    # ---------- leva 3: arquétipos e opções de classe ----------
    subs=lambda packs,cl:E(f"Object.entries(R.SUB['{cl}']).filter(([,a])=>okPk({{sis:'2014',mundo:'sw5e',packs:{packs}}},a)).length")
    ok('arquétipos: 4 por classe no livro básico e 95 a mais com o pacote',sum(subs(['sw5e'],c) for c in E("Object.keys(SW5E.CLASSES)"))==40 and sum(subs(['sw5e','sw5e_ec'],c) for c in E("Object.keys(SW5E.CLASSES)"))==135)
    ok('arquétipos: todos com resumo e habilidades em português',E(r"Object.values(SW5E.CLASSES).flatMap(c=>Object.values(c.sub)).filter(a=>a.pk).every(a=>a.n&&a.r&&a.f.length>3&&a.f.every(([nv,n,t])=>nv>=3&&n&&t.length>12&&!/\b(you|your|the|with|damage|saving)\b/i.test(n+' '+t)))"))
    grupo=lambda cl,sk,n,gid,packs="['sw5e','sw5e_ec']":E(f"(f=>{{const g=escGrupos(f).find(x=>x.g.id==='{gid}');return g?[g.max,g.g.o.filter(o=>escOk(f,o)&&o[2]<={n}).length]:null}})({{sis:'2014',mundo:'sw5e',packs:{packs},classes:[{{c:'{cl}',n:{n},sk:'{sk}'}}],tl:[]}})")
    x=grupo('sw_engenheiro','sw5e_ec_biotech_engineering',5,'sw_cl_engenheiro'); ok('engenheiro do expandido escolhe as modificações do arquétipo dele',x and x[0]==5 and x[1]>5,x)
    x=grupo('sw_guerreiro','sw5e_ec_totem_specialist',10,'sw_totem_specialist'); ok('Especialista em Totens: 3 totens no 10º nível, entre 6',x==[3,6],x)
    x=grupo('sw_guerreiro','sw5e_ec_enhancement_specialist',7,'sw_enhancement_specialist'); ok('aprimoramentos de munição: 3 no 7º nível, entre 7',x==[3,7],x)
    x=grupo('sw_berserker','sw5e_ec_champion_approach',5,'sw_man_berserker'); ok('Campeão (berserker) aprende 4 manobras no 5º nível',x and x[0]==4,x)
    ok('Campeão: 3 dados de superioridade d6 no 5º nível',E("(r=>[r.max,r.roll])(swRecursosDeCombate({mundo:'sw5e',sis:'2014',classes:[{c:'sw_berserker',n:5,sk:'sw5e_ec_champion_approach'}]})[0])")==[3,'1d6'])
    ok('Especialista de Esquadrão: manobras no ritmo inteiro',E("swManobrasConhecidas({c:'sw_guerreiro',n:10,sk:'sw5e_ec_fireteam_specialist'})")==12)
    ok('arquétipo que conjura (Abordagem Industrial) ganha pontos de tecnologia',E("swProgressao({c:'sw_berserker',n:3,sk:'sw5e_ec_industrial_approach'},'tec')")=='arch')
    ok('forma com companheiro também escolhe forma de sabre',grupo('sw_guardiao','sw5e_ec_vonil_ishu_form_companion',3,'sw_formas') is not None)
    E("w={...swNovoRascunho(),packs:['sw5e','sw5e_ec'],nivel:3,classe:'sw_guardiao'};location.hash='#nova';renderWz()"); W(500)
    gr=g.locator('#v-nova optgroup[label="Conteúdo expandido"] option[value="sw5e_ec_ataru_form"]').count(); ok('criação: arquétipo do expandido na lista, em grupo próprio',gr==1,gr)
    E("fichas.ec1.classes=[{c:'sw_guardiao',n:7,sk:'sw5e_ec_ataru_form'}];cur='ec1';tab='carac';location.hash='#ficha'"); W(500)
    ok('ficha: habilidades do arquétipo novo','Salto em Recuo' in g.inner_text('#v-ficha') and 'Ataru' in g.inner_text('#v-ficha'),g.inner_text('#v-ficha')[:200])
    g.evaluate("location.hash='#tomo/classes/sw_guardiao'"); W(400); ok('Holocron: 14 arquétipos no Guardião, com o livro marcado',g.locator('.hc-arq').count()==14 and 'Conteúdo expandido' in g.inner_text('.hc-arqs'))
    g.locator('.hc-arq').nth(5).locator('summary').click(); g.screenshot(path=os.path.join(SAIDA,'sw5e_expandido_arquetipos.png'),full_page=True)

    # ---------- celular ----------
    g.set_viewport_size({'width':390,'height':800}); E("w=swNovoRascunho();location.hash='#nova'"); W(500); g.click(chave); W(300)
    ok('celular: o interruptor cabe na tela',g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    g.locator('#v-nova .swPacotes').scroll_into_view_if_needed(); g.screenshot(path=os.path.join(SAIDA,'sw5e_expandido_celular.png'))
    ok('nenhum erro na página',not erros,erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
