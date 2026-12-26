"""Importar a ficha .json do criador do sw5e.com (src/mod/importar-sw5e), com fichas inventadas no mesmo formato. Uso: python testes/importar_sw5e.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
def ficha(**k):
    f={'name':'Teste','builderVersion':'0.7.6','image':'','user':'','experiencePoints':0,'species':{'name':'Human','abilityScoreImprovementSelectedOption':0,'abilityScoreImprovement':{}},'classes':[],
      'baseAbilityScores':{a:10 for a in('Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma')},'background':{'name':'Agent','feat':{'name':'','type':'Feat'},'feature':''},'characteristics':{'alignment':''},
      'credits':0,'equipment':[],'currentStats':{'hitPointsLost':0,'temporaryHitPoints':0,'techPointsUsed':0,'forcePointsUsed':0,'superiorityDiceUsed':0,'hitDiceUsed':{},'deathSaves':{'successes':0,'failures':0},'hasInspiration':False,'conditions':[],'exhaustion':0},
      'tweaks':{},'customProficiencies':[],'customLanguages':[],'customFeatures':[],'customFeats':[],'customTechPowers':[],'customForcePowers':[],'customEquipment':[],'settings':{'isFixedHitPoints':False},'notes':''}
    f.update(k);return f
eq=lambda n,q=1,**k:{'name':n,'quantity':q,'category':'Equipment',**k}
GUERREIRA=ficha(name='Vesh Orrin',experiencePoints=7000,credits=1250,species={'name':'Taung','abilityScoreImprovementSelectedOption':0,'abilityScoreImprovement':{}},
  classes=[{'name':'Fighter','levels':5,'hitPoints':[8,3,10,6],'abilityScoreImprovements':[{'type':'Ability Score Improvement','abilitiesIncreased':[{'name':'Strength','value':2}]}],'maneuvers':['Parry','Riposte (Improved)'],'archetype':{'name':'Assault Specialist'}}],
  baseAbilityScores={'Strength':15,'Dexterity':14,'Constitution':13,'Intelligence':10,'Wisdom':12,'Charisma':8},background={'name':'Mandalorian','feat':{'name':'Weapon Expert','type':'Feat','abilityScoreImprovements':{'Constitution':1}},'skills':['Athletics']},
  characteristics={'alignment':'Chaotic Light','Eyes':'cinza','Backstory':'Saiu de casa cedo.'},notes='Deve um favor.',
  equipment=[eq('Jagged vibroblade',equipped=True,tweaks={'damage':{'bonus':2,'override':None},'toHit':{'bonus':1,'override':None}}),eq('Blaster rifle','2',equipped=False),eq('Battle armor',equipped=True),eq('Power cell'),eq('Power cell',2),eq('Backpack'),eq('Bugiganga de Kessel',3)],
  tweaks={'abilityScores':{'Dexterity':{'score':{'override':16,'bonus':None},'skills':{'Stealth':{'proficiency':'Expertise'},'Piloting':{'proficiency':'Proficient'}}},'Wisdom':{'savingThrowModifier':{'proficiency':'Proficient'},'skills':{'Perception':{'bonus':3,'override':None,'proficiency':'Proficient'}}}},'hitPoints':{'maximum':{'bonus':5,'override':None}},'armorClass':{'bonus':None,'override':18},'unarmed':{'damage':{'bonus':1,'override':None},'damageDice':{'dieSize':4}},'initiative':{'bonus':2,'override':None}},
  customFeatures=[{'name':'Lucky','content':'texto da mesa'},{'name':'Weapon Supremacist','content':'Blade Supremacy: ...'},{'name':'Defense Style','content':'x'},{'name':'Defense Mastery','content':'y'},{'name':'Maneuver','content':'Parry: z\nLunging Attack\nw'},{'name':'Marca do Clã','content':'<b>só</b> dela'}],
  customEquipment=[{'name':'Mandalorian Helmet','quantity':1,'equipmentCategory':'Gear','cost':'2000','description':'d','weight':1},{'name':'Lança da avó','quantity':1,'equipmentCategory':'Weapon','cost':1,'description':'velha','weight':3,'damageType':'Energy','damageNumberOfDice':2,'equipped':True,'tweaks':{'damageDice':{'dieSize':6},'toHit':{'override':9,'bonus':None}}}])
GUERREIRA['currentStats'].update(hitPointsLost=7,temporaryHitPoints=4,superiorityDiceUsed=1,hitDiceUsed={'d10':2},hasInspiration=True,exhaustion=2)
CONJURADOR=ficha(name='Tarn',species={'name':'Human','abilityScoreImprovementSelectedOption':0,'abilityScoreImprovement':{'Charisma':2,'Wisdom':1},'language':'Huttese'},
  classes=[{'name':'Consular','levels':3,'hitPoints':[4,4],'abilityScoreImprovements':[],'archetype':{'name':'Way of Telekinetics'},'forcePowers':['Force Push/Pull','Slow','Poder Inventado']},{'name':'Engineer','levels':2,'hitPoints':[5],'abilityScoreImprovements':[],'techPowers':['Homing Rockets']}],
  background={'name':'Pescador de Kamino','feat':{'name':'','type':'Feat'}},customLanguages=['Shyriiwook'],equipment=[{'name':"Mandalorian Beskar'gam",'quantity':1,'category':'EnhancedItem','attuned':True}])
CONJURADOR['currentStats'].update(forcePointsUsed=3,techPointsUsed=1)
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1200,'height':860});erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page();g.on('pageerror',lambda e:erros.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s);J=lambda s:json.loads(E('JSON.stringify('+s+')'));W=lambda n=300:g.wait_for_timeout(n)
    def arquivo(o):
        E('act.importar()');W(200);g.set_input_files('#impf',{'name':'f.json','mimeType':'application/json','buffer':(o if isinstance(o,str) else json.dumps(o)).encode()});W(900)
    arquivo(GUERREIRA);tx=g.inner_text('#modalroot');ok('escolher o arquivo já mostra a conferência','Confira a ficha' in tx and 'Vesh Orrin' in tx and 'Taung' in tx and 'Especialista de Assalto' in tx,tx[:200]);ok('nada é gravado antes de confirmar',E('Object.values(fichas).filter(f=>!f.deleted).length')==0)
    ok('avisa o que pede atenção',all(x in tx for x in('CA está fixada em 18','iniciativa','Bugiganga de Kessel')) and 'Ataque' in tx,tx);g.click('[data-a=swimpcria]');W(900)
    f=J('fichaAberta()');c=J("(c=>({pv:c.pv,ca:c.ca,sv:c.sv,sk:c.sk}))(calcula(fichaAberta()))");ok('abre a ficha no modo SW5e',E('modoDoSite()')=='sw5e' and f['mundo']=='sw5e' and f['sis']=='2014')
    ok('classe, arquétipo, espécie, antecedente e tendência',f['classes']==[{'c':'sw_guerreiro','n':5,'sk':'sw5e_assault_specialist','sub':'Especialista de Assalto'}] and f['especie']=='taung' and f['bg']=='mandalorian' and f['alinhamento']=='Caótico e da Luz',(f['classes'],f['bg'],f['alinhamento']))
    ok('atributos: base + espécie + aumento + talento, e o ajuste manda',f['attr']=={'for':18,'des':16,'con':16,'int':10,'sab':12,'car':8},f['attr'])
    ok('PV: 10 + dados do arquivo + CON + ajuste = 57, menos os perdidos',c['pv']==57 and f['pv']['atual']==50 and f['pv']['temp']==4,(c['pv'],f['pv']));ok('CA fixada no arquivo',c['ca']==18,c['ca'])
    ok('perícias e salvaguardas',f['skills']=={'atle':1,'furt':2,'reli':1,'perc':1} and c['sk']['furt']==9 and c['sk']['perc']==7 and c['sv']['sab']==4 and c['sv']['for']==7 and c['sv']['con']==6,(f['skills'],c['sk'],c['sv']))
    ok('talentos pelo nome, até os escritos à mão',[t['k'] for t in f['tl']]==['sw5e_weapon_expert','sw5e_lucky','sw5e_weapon_supremacist_blade'],f['tl']);ok('estilo e manobras nas escolhas da classe',f['esc']=={'sw_estG':['defense_style'],'sw_manG':['parry','riposte_improved']},f['esc'])
    ft={x['n']:x['t'] for x in f['feats']};ok('maestria sem o talento vira característica em português; a da mesa entra como está','Marca do Clã' in ft and 'Defense Mastery' not in ft and any('Defesa' in n for n in ft),list(ft));ok('texto da mesa não vira HTML',g.evaluate("()=>{act.aba&&0;return !document.querySelector('#v-ficha b')||![...document.querySelectorAll('#v-ficha b')].some(b=>b.textContent==='só')}"))
    A=J("fichaAberta().armas.map(a=>{const k=contaDoAtaque(fichaAberta(),a,calcula(fichaAberta()));return [a.nome,a.ativa,k.hit,k.dmg,k.crit]})");ok('armas: acerto e dano ajustados, crítico do arquétipo somado ao da arma afiada',A[0][1:]==[True,8,'2d4+6',18],A[0]);ok('arma guardada fica desligada e diz quantas são',A[1][1] is False and f['armas'][1]['obs'].startswith('Tem 2.'),A[1])
    ok('arma própria: dado, tipo e acerto fixado',A[2][0]=='Lança da avó' and A[2][2]==9 and A[2][3].startswith('2d6') and f['armas'][2]['tipo']=='energia',A[2]);ok('golpe sem arma mexido no site',A[3][0]=='Ataque desarmado' and A[3][3]=='1d4+5',A[3])
    it={x['n']:x for x in f['itens']};ok('itens: soma repetidos, catálogo, aprimorado e desconhecido',it['Célula de energia']['q']==3 and it['Bugiganga de Kessel']['q']==3 and any(x['k'].startswith('sw5e_ap_mandalorian_helmet') for x in f['itens']),list(it));ok('créditos e XP',f['moedas']['po']==1250 and f['xp']==7000)
    ok('pacotes que a ficha usa',set(f['packs'])=={'sw5e','sw5e_ec','sw5e_wh'},f['packs']);ok('gastos: dado de vida, superioridade, inspiração',f['hd']=={'0':2} and f['res'].get('sw_superioridade')==1 and f['insp'] is True,(f['hd'],f['res']))
    n={x['t']:x['x'] for gr in f['grupos'] for x in gr['notas']};ok('anotações: notas, descrição, exaustão e texto original',n.get('Anotações')=='Deve um favor.' and 'Olhos: cinza' in n.get('Descrição','') and 'Exaustão: 2' in n.get('Estado no sw5e.com','') and 'texto da mesa' in n.get('Texto original do que trocamos pelo catálogo',''),n)
    k0=json.dumps(f,sort_keys=True);g.reload();W(1200);ok('continua igual depois de recarregar',{**J("fichas['%s']"%f['id']),'updatedAt':0}=={**f,'updatedAt':0})
    # conjurador com duas classes
    arquivo(CONJURADOR);tx=g.inner_text('#modalroot');ok('avisa poder e antecedente desconhecidos','Poder Inventado' in tx and 'Pescador de Kamino' in tx,tx);g.click('[data-a=swimpcria]');W(700);f=J('fichaAberta()');sw=J('calcula(fichaAberta()).swp')
    ok('multiclasse com arquétipo do expandido',[(x['c'],x['n']) for x in f['classes']]==[('sw_consular',3),('sw_engenheiro',2)] and f['classes'][0]['sk']=='sw5e_ec_way_of_telekinetics',f['classes']);ok('poderes na classe certa',[m['cls'] for m in f['magias']]==['sw_consular','sw_consular','sw_engenheiro'],f['magias']);ok('pontos de Força e Tecnologia gastos',sw['forca']['usados']==3 and sw['tec']['usados']==1,sw)
    ok('escolha de atributo da espécie',f['attr']['car']==12 and f['attr']['sab']==11,f['attr']);ok('idiomas',all(x in f['idiomas'] for x in('Básico Galáctico','Huttês','Shyriiwook')),f['idiomas']);ok('antecedente próprio',f['bg']=='custom' and f['bgc']['n']=='Pescador de Kamino');ok('item sintonizado entra sintonizado',f['itens'][0]['sint'] is True)
    # colar o texto; ficha sem classe; arquivo quebrado; a exportação da Forja continua entrando
    E('act.importar()');W(200);g.evaluate("t=>{document.querySelector('#imp').value=t}",json.dumps(GUERREIRA));g.click('[data-a=doimport]');W(800);ok('colar o texto também funciona','Vesh Orrin' in g.inner_text('#modalroot'));E('fechaJanela()')
    arquivo(ficha());ok('sem classe: explica','ainda não tem classe' in g.inner_text('#modalroot'),g.inner_text('#modalroot'));E('fechaJanela()')
    arquivo('{"baseAbilityScores":');g.click('[data-a=doimport]');W(300);ok('arquivo quebrado: explica','Não consegui ler' in g.inner_text('#imperr'));E('fechaJanela()')
    n0=E('Object.values(fichas).length');arquivo(E("JSON.stringify(fichaAberta())"));g.click('[data-a=doimport]');W(700);ok('o .json da Forja continua entrando',E('Object.values(fichas).length')==n0+1)
    ok('nenhum erro na página',not erros,erros[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
